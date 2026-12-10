<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Service;

use Drupal\Component\Datetime\TimeInterface;
use Drupal\Core\Database\Connection;

/**
 * Handles visitor identity persistence, attribution, event recording, and CRM queries.
 */
final class CrmTrackerService {

  public const ALLOWED_EVENTS = [
    'page_view',
    'call_click',
    'phone_copy',
    'story_open',
    'nav_click',
    'cta_click',
    'lang_switch',
    'filter_click',
    'maps_click',
  ];

  public const ALLOWED_STATUSES = [
    'new' => 'Nou',
    'hot_call' => 'Apel (Hot)',
    'contacted' => 'Contactat',
    'client' => 'Client',
    'archived' => 'Arhivat',
  ];

  public function __construct(
    private readonly Connection $database,
    private readonly TimeInterface $time,
  ) {}

  /**
   * Records a visitor event and upserts the visitor profile with first-touch attribution.
   */
  public function recordEvent(array $payload, string $ipAddress, string $userAgent): array {
    $visitorId = trim((string) ($payload['visitor_id'] ?? ''));
    if (!preg_match('/^[A-Za-z0-9_-]{6,64}$/', $visitorId)) {
      throw new \InvalidArgumentException('Invalid visitor_id');
    }

    $eventType = trim((string) ($payload['event_type'] ?? 'page_view'));
    if (!in_array($eventType, self::ALLOWED_EVENTS, TRUE)) {
      throw new \InvalidArgumentException('Unsupported event_type');
    }

    $now = $this->time->getRequestTime();
    $lang = ($payload['language'] ?? 'ro') === 'ru' ? 'ru' : 'ro';
    $pagePath = $this->truncate((string) ($payload['page_path'] ?? '/'), 512);
    $referrer = $this->truncate((string) ($payload['referrer'] ?? ''), 512);
    $utmSource = $this->truncate((string) ($payload['utm_source'] ?? ''), 128);
    $utmMedium = $this->truncate((string) ($payload['utm_medium'] ?? ''), 128);
    $utmCampaign = $this->truncate((string) ($payload['utm_campaign'] ?? ''), 128);
    $utmTerm = $this->truncate((string) ($payload['utm_term'] ?? ''), 128);
    $utmContent = $this->truncate((string) ($payload['utm_content'] ?? ''), 128);
    $gclid = $this->truncate((string) ($payload['gclid'] ?? ''), 128);
    $fbclid = $this->truncate((string) ($payload['fbclid'] ?? ''), 128);

    $elementId = $this->truncate((string) ($payload['element_id'] ?? ''), 128);
    $elementLabel = $this->truncate((string) ($payload['element_label'] ?? ''), 255);
    $targetHref = $this->truncate((string) ($payload['target_href'] ?? ''), 512);

    $channel = $this->detectChannel($utmSource, $utmMedium, $gclid, $fbclid, $referrer);
    $deviceType = $this->detectDeviceType($userAgent);
    $lastAction = $this->formatLastAction($eventType, $elementId, $elementLabel, $pagePath);

    $isPageView = $eventType === 'page_view';
    $isCallClick = $eventType === 'call_click';

    $existing = $this->database->select('ic_crm_visitors', 'v')
      ->fields('v')
      ->condition('visitor_id', $visitorId)
      ->range(0, 1)
      ->execute()
      ->fetchAssoc();

    if ($existing) {
      $newStatus = (string) $existing['crm_status'];
      if ($isCallClick && $newStatus === 'new') {
        $newStatus = 'hot_call';
      }

      $fields = [
        'last_seen' => $now,
        'language' => $lang,
        'device_type' => $deviceType,
        'user_agent' => $this->truncate($userAgent, 512),
        'ip_address' => $this->truncate($ipAddress, 64),
        'page_views' => ((int) $existing['page_views']) + ($isPageView ? 1 : 0),
        'actions_count' => ((int) $existing['actions_count']) + ($isPageView ? 0 : 1),
        'call_clicks' => ((int) $existing['call_clicks']) + ($isCallClick ? 1 : 0),
        'last_action' => $lastAction,
        'crm_status' => $newStatus,
      ];

      // Enrich missing attribution if the initial hit had none.
      if (empty($existing['first_referrer']) && $referrer !== '') {
        $fields['first_referrer'] = $referrer;
      }
      if (empty($existing['utm_source']) && $utmSource !== '') {
        $fields['utm_source'] = $utmSource;
        $fields['utm_medium'] = $utmMedium;
        $fields['utm_campaign'] = $utmCampaign;
        $fields['utm_term'] = $utmTerm;
        $fields['utm_content'] = $utmContent;
      }
      if (empty($existing['gclid']) && $gclid !== '') {
        $fields['gclid'] = $gclid;
      }
      if (empty($existing['fbclid']) && $fbclid !== '') {
        $fields['fbclid'] = $fbclid;
      }
      if (($existing['channel'] ?? 'Direct') === 'Direct' && $channel !== 'Direct') {
        $fields['channel'] = $channel;
      }

      $this->database->update('ic_crm_visitors')
        ->fields($fields)
        ->condition('visitor_id', $visitorId)
        ->execute();
    }
    else {
      $this->database->insert('ic_crm_visitors')
        ->fields([
          'visitor_id' => $visitorId,
          'first_seen' => $now,
          'last_seen' => $now,
          'first_referrer' => $referrer,
          'landing_page' => $pagePath,
          'channel' => $channel,
          'utm_source' => $utmSource,
          'utm_medium' => $utmMedium,
          'utm_campaign' => $utmCampaign,
          'utm_term' => $utmTerm,
          'utm_content' => $utmContent,
          'gclid' => $gclid,
          'fbclid' => $fbclid,
          'language' => $lang,
          'device_type' => $deviceType,
          'user_agent' => $this->truncate($userAgent, 512),
          'ip_address' => $this->truncate($ipAddress, 64),
          'page_views' => $isPageView ? 1 : 0,
          'actions_count' => $isPageView ? 0 : 1,
          'call_clicks' => $isCallClick ? 1 : 0,
          'last_action' => $lastAction,
          'crm_status' => $isCallClick ? 'hot_call' : 'new',
          'crm_note' => '',
        ])
        ->execute();
    }

    $this->database->insert('ic_crm_events')
      ->fields([
        'visitor_id' => $visitorId,
        'event_type' => $eventType,
        'element_id' => $elementId,
        'element_label' => $elementLabel,
        'target_href' => $targetHref,
        'page_path' => $pagePath,
        'referrer' => $referrer,
        'utm_source' => $utmSource,
        'utm_campaign' => $utmCampaign,
        'language' => $lang,
        'created' => $now,
      ])
      ->execute();

    return [
      'visitor_id' => $visitorId,
      'channel' => $channel,
      'event_type' => $eventType,
    ];
  }

  /**
   * Returns KPI summary numbers for the CRM dashboard.
   */
  public function getSummaryStats(): array {
    $totalVisitors = (int) $this->database->select('ic_crm_visitors', 'v')
      ->countQuery()
      ->execute()
      ->fetchField();

    $callVisitors = (int) $this->database->select('ic_crm_visitors', 'v')
      ->condition('call_clicks', 0, '>')
      ->countQuery()
      ->execute()
      ->fetchField();

    $totalCallClicks = (int) $this->database->select('ic_crm_events', 'e')
      ->condition('event_type', 'call_click')
      ->countQuery()
      ->execute()
      ->fetchField();

    $totalEvents = (int) $this->database->select('ic_crm_events', 'e')
      ->countQuery()
      ->execute()
      ->fetchField();

    $since24h = $this->time->getRequestTime() - 86400;
    $last24hVisitors = (int) $this->database->select('ic_crm_visitors', 'v')
      ->condition('last_seen', $since24h, '>=')
      ->countQuery()
      ->execute()
      ->fetchField();

    return [
      'total_visitors' => $totalVisitors,
      'call_visitors' => $callVisitors,
      'total_call_clicks' => $totalCallClicks,
      'total_events' => $totalEvents,
      'last_24h_visitors' => $last24hVisitors,
    ];
  }

  /**
   * Lists visitors with optional search, channel, status, and call filters.
   */
  public function getVisitors(array $filters = [], int $limit = 50, int $offset = 0): array {
    $query = $this->buildVisitorQuery($filters);
    $total = (int) $query->countQuery()->execute()->fetchField();

    $rows = $this->buildVisitorQuery($filters)
      ->orderBy('last_seen', 'DESC')
      ->range($offset, $limit)
      ->execute()
      ->fetchAll(\PDO::FETCH_ASSOC);

    return [
      'total' => $total,
      'rows' => $rows,
    ];
  }

  /**
   * Exports matching visitors without pagination limit.
   */
  public function getVisitorsForExport(array $filters = []): array {
    return $this->buildVisitorQuery($filters)
      ->orderBy('last_seen', 'DESC')
      ->range(0, 5000)
      ->execute()
      ->fetchAll(\PDO::FETCH_ASSOC);
  }

  /**
   * Fetches full visitor profile + chronological timeline of events.
   */
  public function getVisitorDetail(string $visitorId): ?array {
    $visitor = $this->database->select('ic_crm_visitors', 'v')
      ->fields('v')
      ->condition('visitor_id', $visitorId)
      ->range(0, 1)
      ->execute()
      ->fetchAssoc();

    if (!$visitor) {
      return NULL;
    }

    $events = $this->database->select('ic_crm_events', 'e')
      ->fields('e')
      ->condition('visitor_id', $visitorId)
      ->orderBy('created', 'DESC')
      ->orderBy('id', 'DESC')
      ->range(0, 500)
      ->execute()
      ->fetchAll(\PDO::FETCH_ASSOC);

    return [
      'visitor' => $visitor,
      'events' => $events,
    ];
  }

  /**
   * Updates CRM status and internal manager note for a visitor ID.
   */
  public function updateVisitor(string $visitorId, string $status, string $note): void {
    if (!array_key_exists($status, self::ALLOWED_STATUSES)) {
      $status = 'new';
    }
    $this->database->update('ic_crm_visitors')
      ->fields([
        'crm_status' => $status,
        'crm_note' => $note,
      ])
      ->condition('visitor_id', $visitorId)
      ->execute();
  }

  /**
   * Lists chronological event feed across all visitors.
   */
  public function getEvents(array $filters = [], int $limit = 80, int $offset = 0): array {
    $query = $this->database->select('ic_crm_events', 'e')->fields('e');
    if (!empty($filters['event_type'])) {
      $query->condition('e.event_type', (string) $filters['event_type']);
    }
    if (!empty($filters['visitor_id'])) {
      $query->condition('e.visitor_id', (string) $filters['visitor_id']);
    }

    $total = (int) $query->countQuery()->execute()->fetchField();
    $rows = $query
      ->orderBy('e.created', 'DESC')
      ->orderBy('e.id', 'DESC')
      ->range($offset, $limit)
      ->execute()
      ->fetchAll(\PDO::FETCH_ASSOC);

    return [
      'total' => $total,
      'rows' => $rows,
    ];
  }

  /**
   * Shared query builder for visitor listing and CSV export.
   */
  private function buildVisitorQuery(array $filters) {
    $query = $this->database->select('ic_crm_visitors', 'v')->fields('v');

    if (!empty($filters['status']) && array_key_exists((string) $filters['status'], self::ALLOWED_STATUSES)) {
      $query->condition('v.crm_status', (string) $filters['status']);
    }
    if (!empty($filters['channel'])) {
      $query->condition('v.channel', (string) $filters['channel']);
    }
    if (!empty($filters['only_calls'])) {
      $query->condition('v.call_clicks', 0, '>');
    }
    if (!empty($filters['lang']) && in_array($filters['lang'], ['ro', 'ru'], TRUE)) {
      $query->condition('v.language', (string) $filters['lang']);
    }
    if (!empty($filters['q'])) {
      $term = '%' . $this->database->escapeLike(trim((string) $filters['q'])) . '%';
      $or = $query->orConditionGroup()
        ->condition('v.visitor_id', $term, 'LIKE')
        ->condition('v.utm_source', $term, 'LIKE')
        ->condition('v.utm_campaign', $term, 'LIKE')
        ->condition('v.first_referrer', $term, 'LIKE')
        ->condition('v.last_action', $term, 'LIKE')
        ->condition('v.crm_note', $term, 'LIKE');
      $query->condition($or);
    }

    return $query;
  }

  /**
   * Derives marketing channel from UTM parameters, click IDs, and HTTP referrer.
   */
  private function detectChannel(string $utmSource, string $utmMedium, string $gclid, string $fbclid, string $referrer): string {
    $src = strtolower($utmSource);
    $med = strtolower($utmMedium);
    $ref = strtolower($referrer);

    if ($gclid !== '' || str_contains($src, 'google') && ($med === 'cpc' || $med === 'ppc' || str_contains($med, 'ads')) || str_contains($src, 'adwords')) {
      return 'Google Ads';
    }
    if ($fbclid !== '' || str_contains($src, 'facebook') || str_contains($src, 'fb') || str_contains($src, 'instagram') || str_contains($src, 'ig') || str_contains($src, 'meta')) {
      return 'Facebook / Instagram';
    }
    if (str_contains($src, 'tiktok')) {
      return 'TikTok';
    }
    if ($utmSource !== '') {
      return 'Campanie: ' . $this->truncate($utmSource, 32);
    }
    if ($ref !== '') {
      if (str_contains($ref, 'google.')) {
        return 'Google Organic';
      }
      if (str_contains($ref, 'facebook.') || str_contains($ref, 'instagram.') || str_contains($ref, 'l.instagram.') || str_contains($ref, 'm.facebook.')) {
        return 'Facebook / Instagram';
      }
      if (str_contains($ref, 'tiktok.')) {
        return 'TikTok';
      }
      return 'Referral';
    }

    return 'Direct';
  }

  /**
   * Infers coarse device type from User-Agent.
   */
  private function detectDeviceType(string $userAgent): string {
    $ua = strtolower($userAgent);
    if (str_contains($ua, 'ipad') || str_contains($ua, 'tablet')) {
      return 'tablet';
    }
    if (str_contains($ua, 'mobile') || str_contains($ua, 'iphone') || str_contains($ua, 'android')) {
      return 'mobile';
    }
    return 'desktop';
  }

  /**
   * Formats human-readable summary of last visitor action.
   */
  private function formatLastAction(string $eventType, string $elementId, string $elementLabel, string $pagePath): string {
    if ($eventType === 'page_view') {
      return 'Vizită: ' . $pagePath;
    }
    $parts = [$eventType];
    if ($elementId !== '') {
      $parts[] = $elementId;
    }
    if ($elementLabel !== '') {
      $parts[] = $elementLabel;
    }
    return $this->truncate(implode(' · ', $parts), 255);
  }

  /**
   * Multibyte-safe string truncation.
   */
  private function truncate(string $value, int $max): string {
    $clean = trim($value);
    if (mb_strlen($clean) <= $max) {
      return $clean;
    }
    return mb_substr($clean, 0, $max);
  }

}
