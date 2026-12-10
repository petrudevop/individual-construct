<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Controller;

use Drupal\Core\Controller\ControllerBase;
use Drupal\ic_crm\Service\CrmTrackerService;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Public API endpoint receiving visitor page views and button clicks.
 */
final class TrackingApiController extends ControllerBase {

  public function __construct(
    private readonly CrmTrackerService $tracker,
  ) {}

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('ic_crm.tracker'),
    );
  }

  /**
   * Handles POST /api/ic-crm/track (fetch keepalive & navigator.sendBeacon).
   */
  public function track(Request $request): JsonResponse {
    $raw = (string) $request->getContent();
    if ($raw === '' || strlen($raw) > 8192) {
      return new JsonResponse(['ok' => FALSE, 'error' => 'Invalid payload size'], 400);
    }

    $data = json_decode($raw, TRUE);
    if (!is_array($data)) {
      return new JsonResponse(['ok' => FALSE, 'error' => 'Invalid JSON'], 400);
    }

    $ip = (string) ($request->getClientIp() ?? '');
    $userAgent = (string) ($request->headers->get('User-Agent') ?? '');

    try {
      $result = $this->tracker->recordEvent($data, $ip, $userAgent);
      return new JsonResponse(
        ['ok' => TRUE] + $result,
        200,
        ['Cache-Control' => 'no-store, private']
      );
    }
    catch (\InvalidArgumentException $e) {
      return new JsonResponse(['ok' => FALSE, 'error' => $e->getMessage()], 400);
    }
    catch (\Throwable $e) {
      $this->getLogger('ic_crm')->error('CRM tracking failure: @msg', ['@msg' => $e->getMessage()]);
      return new JsonResponse(['ok' => FALSE, 'error' => 'Tracking error'], 500);
    }
  }

}
