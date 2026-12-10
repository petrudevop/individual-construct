<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\ic_crm\Service\CrmTrackerService;

/**
 * GET filter toolbar form for /admin/crm/events.
 */
final class CrmEventsFilterForm extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'ic_crm_events_filter_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, string $eventType = ''): array {
    $eventsUrl = Url::fromRoute('ic_crm.events')->toString();

    $form['#method'] = 'get';
    $form['#action'] = $eventsUrl;
    $form['#attributes']['class'][] = 'ic-crm-filters';
    $form['#after_build'][] = [self::class, 'cleanGetForm'];

    $typeOptions = ['' => 'Toate acțiunile'];
    foreach (CrmTrackerService::ALLOWED_EVENTS as $evName) {
      $typeOptions[$evName] = $evName;
    }

    $form['event_type'] = [
      '#type' => 'select',
      '#title' => 'Tip acțiune',
      '#title_display' => 'invisible',
      '#options' => $typeOptions,
      '#default_value' => $eventType,
    ];

    $form['submit'] = [
      '#type' => 'submit',
      '#value' => 'Filtrează acțiuni',
      '#name' => '',
      '#attributes' => ['class' => ['button', 'button--primary']],
    ];

    $form['reset'] = [
      '#type' => 'link',
      '#title' => 'Toate',
      '#url' => Url::fromRoute('ic_crm.events'),
      '#attributes' => ['class' => ['button']],
    ];

    return $form;
  }

  /**
   * Hides internal Drupal form metadata fields from GET filter URLs.
   */
  public static function cleanGetForm(array $form, FormStateInterface $form_state): array {
    unset($form['form_build_id'], $form['form_token'], $form['form_id']);
    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state): void {
    // Handled via GET query parameters.
  }

}
