<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Controller;

use Drupal\Component\Utility\Html;
use Drupal\Core\Controller\ControllerBase;
use Drupal\Core\Datetime\DateFormatterInterface;
use Drupal\Core\Form\FormBuilderInterface;
use Drupal\Core\Link;
use Drupal\Core\Url;
use Drupal\ic_crm\Form\VisitorNoteForm;
use Drupal\ic_crm\Service\CrmTrackerService;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * Drupal Admin UI for inspecting visitor IDs, traffic sources, and clicked buttons.
 */
final class CrmAdminController extends ControllerBase {

  public function __construct(
    private readonly CrmTrackerService $tracker,
    private readonly DateFormatterInterface $dateFormatter,
    private readonly FormBuilderInterface $icFormBuilder,
  ) {}

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('ic_crm.tracker'),
      $container->get('date.formatter'),
      $container->get('form_builder'),
    );
  }

  /**
   * Main CRM Dashboard (/admin/crm) listing all visitor IDs and their attribution.
   */
  public function dashboard(Request $request): array {
    $filters = [
      'q' => trim((string) $request->query->get('q', '')),
      'status' => trim((string) $request->query->get('status', '')),
      'channel' => trim((string) $request->query->get('channel', '')),
      'only_calls' => $request->query->get('only_calls', '') === '1',
      'lang' => trim((string) $request->query->get('lang', '')),
    ];

    $stats = $this->tracker->getSummaryStats();
    $limit = 50;
    $page = max(0, (int) $request->query->get('page', 0));
    $result = $this->tracker->getVisitors($filters, $limit, $page * $limit);

    $build = [
      '#attached' => ['library' => ['ic_crm/admin']],
      '#cache' => ['max-age' => 0],
    ];

    // KPI Cards.
    $build['kpis'] = [
      '#markup' => sprintf(
        '<div class="ic-crm-kpis">
          <div class="ic-crm-kpi"><span class="ic-crm-kpi__lbl">Total Vizitatori (ID-uri)</span><strong class="ic-crm-kpi__val">%d</strong></div>
          <div class="ic-crm-kpi ic-crm-kpi--hot"><span class="ic-crm-kpi__lbl">ID-uri cu Apel Telefonic</span><strong class="ic-crm-kpi__val">%d</strong></div>
          <div class="ic-crm-kpi"><span class="ic-crm-kpi__lbl">Total Click-uri Apel</span><strong class="ic-crm-kpi__val">%d</strong></div>
          <div class="ic-crm-kpi"><span class="ic-crm-kpi__lbl">Total Acțiuni / Vizite</span><strong class="ic-crm-kpi__val">%d</strong></div>
          <div class="ic-crm-kpi"><span class="ic-crm-kpi__lbl">Activi Ultimele 24h</span><strong class="ic-crm-kpi__val">%d</strong></div>
        </div>',
        $stats['total_visitors'],
        $stats['call_visitors'],
        $stats['total_call_clicks'],
        $stats['total_events'],
        $stats['last_24h_visitors']
      ),
    ];

    // Filter Toolbar + Export CSV link.
    $exportUrl = Url::fromRoute('ic_crm.export', [], ['query' => array_filter($filters)])->toString();
    $resetUrl = Url::fromRoute('ic_crm.dashboard')->toString();

    $statusOptions = '<option value="">Toate statusurile</option>';
    foreach (CrmTrackerService::ALLOWED_STATUSES as $k => $label) {
      $sel = $filters['status'] === $k ? ' selected' : '';
      $statusOptions .= '<option value="' . Html::escape($k) . '"' . $sel . '>' . Html::escape($label) . '</option>';
    }

    $channels = ['Google Ads', 'Facebook / Instagram', 'TikTok', 'Google Organic', 'Referral', 'Direct'];
    $channelOptions = '<option value="">Toate sursele</option>';
    foreach ($channels as $ch) {
      $sel = $filters['channel'] === $ch ? ' selected' : '';
      $channelOptions .= '<option value="' . Html::escape($ch) . '"' . $sel . '>' . Html::escape($ch) . '</option>';
    }

    $langOptions = '<option value="">RO + RU</option>'
      . '<option value="ro"' . ($filters['lang'] === 'ro' ? ' selected' : '') . '>RO</option>'
      . '<option value="ru"' . ($filters['lang'] === 'ru' ? ' selected' : '') . '>RU</option>';

    $onlyCallsChecked = $filters['only_calls'] ? ' checked' : '';

    $build['filters'] = [
      '#markup' => sprintf(
        '<form method="get" class="ic-crm-filters">
          <input type="text" name="q" value="%s" placeholder="Caută ID (IC-...), UTM, referrer, acțiune..." class="form-text" />
          <select name="status" class="form-select">%s</select>
          <select name="channel" class="form-select">%s</select>
          <select name="lang" class="form-select">%s</select>
          <label class="ic-crm-check"><input type="checkbox" name="only_calls" value="1"%s /> Doar cu apeluri</label>
          <button type="submit" class="button button--primary">Filtrează</button>
          <a href="%s" class="button">Resetează</a>
          <a href="%s" class="button ic-crm-export-btn">Export CSV</a>
        </form>',
        Html::escape($filters['q']),
        $statusOptions,
        $channelOptions,
        $langOptions,
        $onlyCallsChecked,
        Html::escape($resetUrl),
        Html::escape($exportUrl)
      ),
    ];

    // Visitors Table.
    $rows = [];
    foreach ($result['rows'] as $row) {
      $vid = (string) $row['visitor_id'];
      $detailLink = Link::createFromRoute(
        $vid,
        'ic_crm.visitor_detail',
        ['visitor_id' => $vid],
        ['attributes' => ['class' => ['ic-crm-vid-link']]]
      );

      $utmParts = [];
      if (!empty($row['utm_source'])) {
        $utmParts[] = 'src: ' . $row['utm_source'];
      }
      if (!empty($row['utm_campaign'])) {
        $utmParts[] = 'cmp: ' . $row['utm_campaign'];
      }
      if (!empty($row['gclid'])) {
        $utmParts[] = 'gclid';
      }
      if (!empty($row['fbclid'])) {
        $utmParts[] = 'fbclid';
      }
      $sourceMeta = $utmParts !== []
        ? implode(' · ', $utmParts)
        : (!empty($row['first_referrer']) ? $row['first_referrer'] : 'Acces direct');

      $statusKey = (string) ($row['crm_status'] ?? 'new');
      $statusLabel = CrmTrackerService::ALLOWED_STATUSES[$statusKey] ?? $statusKey;

      $rows[] = [
        ['data' => $detailLink],
        [
          'data' => [
            '#markup' => sprintf(
              '<span class="ic-crm-badge ic-crm-badge--%s">%s</span>',
              Html::cleanCssIdentifier($statusKey),
              Html::escape($statusLabel)
            ),
          ],
        ],
        [
          'data' => [
            '#markup' => sprintf(
              '<strong>%s</strong><br><small class="ic-crm-muted">%s</small>',
              Html::escape((string) $row['channel']),
              Html::escape($this->truncate($sourceMeta, 72))
            ),
          ],
        ],
        ['data' => ['#plain_text' => (string) ($row['landing_page'] ?: '/')]],
        ['data' => ['#plain_text' => strtoupper((string) $row['language']) . ' · ' . (string) $row['device_type']]],
        [
          'data' => [
            '#markup' => sprintf(
              '<span class="ic-crm-calls %s">%d apeluri</span><br><small class="ic-crm-muted">%d acțiuni · %d pagini</small>',
              ((int) $row['call_clicks']) > 0 ? 'has-calls' : '',
              (int) $row['call_clicks'],
              (int) $row['actions_count'],
              (int) $row['page_views']
            ),
          ],
        ],
        ['data' => ['#plain_text' => $this->truncate((string) ($row['last_action'] ?? ''), 70)]],
        [
          'data' => [
            '#plain_text' => $this->dateFormatter->format((int) $row['last_seen'], 'short'),
          ],
        ],
        [
          'data' => Link::createFromRoute('Vezi parcurs →', 'ic_crm.visitor_detail', ['visitor_id' => $vid]),
        ],
      ];
    }

    $build['table'] = [
      '#type' => 'table',
      '#header' => [
        'ID Vizitator',
        'Status CRM',
        'De unde a venit (Sursă / UTM)',
        'Landing Page',
        'Limbă / Device',
        'Conversii Apel',
        'Ultima Acțiune (Ce a apăsat)',
        'Ultima activitate',
        'Detalii',
      ],
      '#rows' => $rows,
      '#empty' => $this->t('Încă nu există vizitatori înregistrați pentru criteriile selectate. Navighează pe site și apasă pe un buton pentru a vedea ID-ul înregistrat în timp real.'),
      '#attributes' => ['class' => ['ic-crm-table']],
    ];

    // Simple pagination controls.
    $totalPages = max(1, (int) ceil($result['total'] / $limit));
    if ($totalPages > 1) {
      $pagerLinks = [];
      if ($page > 0) {
        $pagerLinks[] = Link::createFromRoute('← Anterior', 'ic_crm.dashboard', [], ['query' => array_merge(array_filter($filters), ['page' => $page - 1])])->toString();
      }
      $pagerLinks[] = sprintf('Pagina %d din %d (%d vizitatori)', $page + 1, $totalPages, $result['total']);
      if (($page + 1) < $totalPages) {
        $pagerLinks[] = Link::createFromRoute('Următor →', 'ic_crm.dashboard', [], ['query' => array_merge(array_filter($filters), ['page' => $page + 1])])->toString();
      }
      $build['pager'] = ['#markup' => '<div class="ic-crm-pager">' . implode(' &nbsp;|&nbsp; ', $pagerLinks) . '</div>'];
    }

    return $build;
  }

  /**
   * Detailed Visitor Profile + Chronological Event Timeline (/admin/crm/visitor/{visitor_id}).
   */
  public function visitorDetail(string $visitor_id): array {
    $detail = $this->tracker->getVisitorDetail($visitor_id);
    if (!$detail) {
      throw new NotFoundHttpException();
    }

    $v = $detail['visitor'];
    $events = $detail['events'];
    $backUrl = Url::fromRoute('ic_crm.dashboard')->toString();

    $build = [
      '#attached' => ['library' => ['ic_crm/admin']],
      '#cache' => ['max-age' => 0],
    ];

    $build['back'] = [
      '#markup' => '<p><a href="' . Html::escape($backUrl) . '" class="button">← Înapoi la lista de ID-uri</a></p>',
    ];

    $build['profile'] = [
      '#markup' => sprintf(
        '<div class="ic-crm-profile-grid">
          <div class="ic-crm-panel">
            <h2>Profil Vizitator: <code>%s</code></h2>
            <dl class="ic-crm-dl">
              <dt>Canal trafic</dt><dd><strong>%s</strong></dd>
              <dt>Prima pagină (Landing)</dt><dd><code>%s</code></dd>
              <dt>Referrer inițial</dt><dd>%s</dd>
              <dt>UTM Source / Medium / Campaign</dt><dd>%s / %s / %s</dd>
              <dt>UTM Term / Content</dt><dd>%s / %s</dd>
              <dt>Click ID (gclid / fbclid)</dt><dd>%s / %s</dd>
              <dt>Limbă &amp; Dispozitiv</dt><dd>%s · %s</dd>
              <dt>Prima vizită</dt><dd>%s</dd>
              <dt>Ultima activitate</dt><dd>%s</dd>
              <dt>Statistici</dt><dd><strong>%d click-uri apel</strong> · %d acțiuni · %d pagini</dd>
            </dl>
          </div>
          <div class="ic-crm-panel" id="ic-crm-note-box">
            <h2>Status &amp; Notițe CRM</h2>',
        Html::escape((string) $v['visitor_id']),
        Html::escape((string) $v['channel']),
        Html::escape((string) ($v['landing_page'] ?: '/')),
        Html::escape((string) ($v['first_referrer'] ?: 'Direct (fără referrer)')),
        Html::escape((string) ($v['utm_source'] ?: '—')),
        Html::escape((string) ($v['utm_medium'] ?: '—')),
        Html::escape((string) ($v['utm_campaign'] ?: '—')),
        Html::escape((string) ($v['utm_term'] ?: '—')),
        Html::escape((string) ($v['utm_content'] ?: '—')),
        Html::escape((string) ($v['gclid'] ?: '—')),
        Html::escape((string) ($v['fbclid'] ?: '—')),
        Html::escape(strtoupper((string) $v['language'])),
        Html::escape((string) $v['device_type']),
        Html::escape($this->dateFormatter->format((int) $v['first_seen'], 'medium')),
        Html::escape($this->dateFormatter->format((int) $v['last_seen'], 'medium')),
        (int) $v['call_clicks'],
        (int) $v['actions_count'],
        (int) $v['page_views']
      ),
    ];

    $build['note_form'] = $this->icFormBuilder->getForm(VisitorNoteForm::class, $v);
    $build['profile_close'] = ['#markup' => '</div></div>'];

    $eventRows = [];
    foreach ($events as $ev) {
      $evType = (string) $ev['event_type'];
      $eventRows[] = [
        ['data' => ['#plain_text' => $this->dateFormatter->format((int) $ev['created'], 'short')]],
        [
          'data' => [
            '#markup' => sprintf(
              '<span class="ic-crm-event-type ic-crm-event-type--%s">%s</span>',
              Html::cleanCssIdentifier($evType),
              Html::escape($evType)
            ),
          ],
        ],
        ['data' => ['#plain_text' => (string) ($ev['element_id'] ?: '—')]],
        ['data' => ['#plain_text' => (string) ($ev['element_label'] ?: '—')]],
        ['data' => ['#plain_text' => (string) ($ev['target_href'] ?: '—')]],
        ['data' => ['#plain_text' => (string) ($ev['page_path'] ?: '/')]],
        ['data' => ['#plain_text' => strtoupper((string) $ev['language'])]],
      ];
    }

    $build['timeline_title'] = [
      '#markup' => '<h2 class="ic-crm-section-title">Cronologia acțiunilor acestui ID (' . count($events) . ')</h2>',
    ];

    $build['timeline'] = [
      '#type' => 'table',
      '#header' => ['Data & Ora', 'Tip Acțiune', 'ID Element / Zonă', 'Text Buton / Etichetă', 'Țintă (tel:/URL)', 'Pagină', 'Limbă'],
      '#rows' => $eventRows,
      '#empty' => $this->t('Nu există evenimente înregistrate.'),
      '#attributes' => ['class' => ['ic-crm-table']],
    ];

    return $build;
  }

  /**
   * Chronological Events Stream (/admin/crm/events).
   */
  public function eventsLog(Request $request): array {
    $eventType = trim((string) $request->query->get('event_type', ''));
    $result = $this->tracker->getEvents(['event_type' => $eventType], 100, 0);

    $build = [
      '#attached' => ['library' => ['ic_crm/admin']],
      '#cache' => ['max-age' => 0],
    ];

    $typeOptions = '<option value="">Toate acțiunile</option>';
    foreach (CrmTrackerService::ALLOWED_EVENTS as $evName) {
      $sel = $eventType === $evName ? ' selected' : '';
      $typeOptions .= '<option value="' . Html::escape($evName) . '"' . $sel . '>' . Html::escape($evName) . '</option>';
    }

    $resetUrl = Url::fromRoute('ic_crm.events')->toString();
    $build['filters'] = [
      '#markup' => sprintf(
        '<form method="get" class="ic-crm-filters">
          <select name="event_type" class="form-select">%s</select>
          <button type="submit" class="button button--primary">Filtrează acțiuni</button>
          <a href="%s" class="button">Toate</a>
        </form>',
        $typeOptions,
        Html::escape($resetUrl)
      ),
    ];

    $rows = [];
    foreach ($result['rows'] as $ev) {
      $vid = (string) $ev['visitor_id'];
      $evType = (string) $ev['event_type'];
      $rows[] = [
        ['data' => ['#plain_text' => $this->dateFormatter->format((int) $ev['created'], 'short')]],
        ['data' => Link::createFromRoute($vid, 'ic_crm.visitor_detail', ['visitor_id' => $vid])],
        [
          'data' => [
            '#markup' => sprintf(
              '<span class="ic-crm-event-type ic-crm-event-type--%s">%s</span>',
              Html::cleanCssIdentifier($evType),
              Html::escape($evType)
            ),
          ],
        ],
        ['data' => ['#plain_text' => (string) ($ev['element_id'] ?: '—')]],
        ['data' => ['#plain_text' => $this->truncate((string) ($ev['element_label'] ?: '—'), 60)]],
        ['data' => ['#plain_text' => (string) ($ev['page_path'] ?: '/')]],
        ['data' => ['#plain_text' => (string) ($ev['utm_source'] ?: ($ev['referrer'] ?: 'Direct'))]],
        ['data' => ['#plain_text' => strtoupper((string) $ev['language'])]],
      ];
    }

    $build['table'] = [
      '#type' => 'table',
      '#header' => ['Data & Ora', 'ID Vizitator', 'Acțiune', 'Zonă / Element ID', 'Ce a apăsat', 'Pagină', 'Sursă / Referrer', 'Limbă'],
      '#rows' => $rows,
      '#empty' => $this->t('Încă nu există acțiuni înregistrate.'),
      '#attributes' => ['class' => ['ic-crm-table']],
    ];

    return $build;
  }

  /**
   * Exports visitors list as UTF-8 BOM CSV with formula-injection protection.
   */
  public function exportCsv(Request $request): Response {
    $filters = [
      'q' => trim((string) $request->query->get('q', '')),
      'status' => trim((string) $request->query->get('status', '')),
      'channel' => trim((string) $request->query->get('channel', '')),
      'only_calls' => $request->query->get('only_calls', '') === '1',
      'lang' => trim((string) $request->query->get('lang', '')),
    ];

    $rows = $this->tracker->getVisitorsForExport($filters);
    $fh = fopen('php://temp', 'r+');
    fwrite($fh, "\xEF\xBB\xBF");

    fputcsv($fh, [
      'ID Vizitator',
      'Status CRM',
      'Canal',
      'Referrer Initial',
      'Landing Page',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'GCLID',
      'FBCLID',
      'Limba',
      'Dispozitiv',
      'Click-uri Apel',
      'Actiuni',
      'Pagini Vizitate',
      'Ultima Actiune',
      'Prima Vizita',
      'Ultima Activitate',
      'Nota CRM',
    ]);

    foreach ($rows as $r) {
      fputcsv($fh, [
        $this->csvSafe((string) $r['visitor_id']),
        $this->csvSafe((string) (CrmTrackerService::ALLOWED_STATUSES[$r['crm_status']] ?? $r['crm_status'])),
        $this->csvSafe((string) $r['channel']),
        $this->csvSafe((string) $r['first_referrer']),
        $this->csvSafe((string) $r['landing_page']),
        $this->csvSafe((string) $r['utm_source']),
        $this->csvSafe((string) $r['utm_medium']),
        $this->csvSafe((string) $r['utm_campaign']),
        $this->csvSafe((string) $r['gclid']),
        $this->csvSafe((string) $r['fbclid']),
        $this->csvSafe((string) $r['language']),
        $this->csvSafe((string) $r['device_type']),
        (string) $r['call_clicks'],
        (string) $r['actions_count'],
        (string) $r['page_views'],
        $this->csvSafe((string) $r['last_action']),
        date('Y-m-d H:i:s', (int) $r['first_seen']),
        date('Y-m-d H:i:s', (int) $r['last_seen']),
        $this->csvSafe((string) ($r['crm_note'] ?? '')),
      ]);
    }

    rewind($fh);
    $csv = stream_get_contents($fh) ?: '';
    fclose($fh);

    return new Response($csv, 200, [
      'Content-Type' => 'text/csv; charset=utf-8',
      'Content-Disposition' => 'attachment; filename="ic-crm-visitors.csv"',
      'Cache-Control' => 'no-store',
    ]);
  }

  private function csvSafe(string $val): string {
    if ($val !== '' && in_array($val[0], ['=', '+', '-', '@', "\t", "\r"], TRUE)) {
      return "'" . $val;
    }
    return $val;
  }

  private function truncate(string $value, int $max): string {
    return mb_strlen($value) > $max ? mb_substr($value, 0, $max) . '…' : $value;
  }

}
