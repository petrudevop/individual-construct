<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Url;
use Drupal\ic_crm\Service\CrmTrackerService;

/**
 * GET filter toolbar form for /admin/crm.
 */
final class CrmFilterForm extends FormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'ic_crm_filter_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, array $filters = []): array {
    $dashboardUrl = Url::fromRoute('ic_crm.dashboard')->toString();
    $exportUrl = Url::fromRoute('ic_crm.export', [], ['query' => array_filter($filters)]);

    $form['#method'] = 'get';
    $form['#action'] = $dashboardUrl;
    $form['#attributes']['class'][] = 'ic-crm-filters';
    $form['#after_build'][] = [self::class, 'cleanGetForm'];

    $form['q'] = [
      '#type' => 'textfield',
      '#title' => 'Căutare',
      '#title_display' => 'invisible',
      '#default_value' => (string) ($filters['q'] ?? ''),
      '#attributes' => [
        'placeholder' => 'Caută ID (IC-...), UTM, referrer, acțiune...',
      ],
      '#size' => 30,
    ];

    $form['status'] = [
      '#type' => 'select',
      '#title' => 'Status CRM',
      '#title_display' => 'invisible',
      '#options' => ['' => 'Toate statusurile'] + CrmTrackerService::ALLOWED_STATUSES,
      '#default_value' => (string) ($filters['status'] ?? ''),
    ];

    $channels = ['Google Ads', 'Facebook / Instagram', 'TikTok', 'Google Organic', 'Referral', 'Direct'];
    $channelOptions = ['' => 'Toate sursele'];
    foreach ($channels as $ch) {
      $channelOptions[$ch] = $ch;
    }
    $form['channel'] = [
      '#type' => 'select',
      '#title' => 'Sursă',
      '#title_display' => 'invisible',
      '#options' => $channelOptions,
      '#default_value' => (string) ($filters['channel'] ?? ''),
    ];

    $form['lang'] = [
      '#type' => 'select',
      '#title' => 'Limbă',
      '#title_display' => 'invisible',
      '#options' => [
        '' => 'RO + RU',
        'ro' => 'RO',
        'ru' => 'RU',
      ],
      '#default_value' => (string) ($filters['lang'] ?? ''),
    ];

    $form['only_calls'] = [
      '#type' => 'checkbox',
      '#title' => 'Doar cu apeluri',
      '#return_value' => '1',
      '#default_value' => !empty($filters['only_calls']) ? 1 : 0,
      '#wrapper_attributes' => ['class' => ['ic-crm-check']],
    ];

    $form['submit'] = [
      '#type' => 'submit',
      '#value' => 'Filtrează',
      '#name' => '',
      '#attributes' => ['class' => ['button', 'button--primary']],
    ];

    $form['reset'] = [
      '#type' => 'link',
      '#title' => 'Resetează',
      '#url' => Url::fromRoute('ic_crm.dashboard'),
      '#attributes' => ['class' => ['button']],
    ];

    $form['export'] = [
      '#type' => 'link',
      '#title' => 'Export CSV',
      '#url' => $exportUrl,
      '#attributes' => ['class' => ['button', 'ic-crm-export-btn']],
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
