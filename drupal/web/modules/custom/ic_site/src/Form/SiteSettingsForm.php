<?php

declare(strict_types=1);

namespace Drupal\ic_site\Form;

use Drupal\Core\Form\ConfigFormBase;
use Drupal\Core\Form\FormStateInterface;

/**
 * Back-office configuration form for call numbers, GTM, and contact details.
 */
final class SiteSettingsForm extends ConfigFormBase {

  /**
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'ic_site_settings_form';
  }

  /**
   * {@inheritdoc}
   */
  protected function getEditableConfigNames(): array {
    return ['ic_site.settings'];
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state): array {
    $config = $this->config('ic_site.settings');

    $form['call_section'] = [
      '#type' => 'details',
      '#title' => $this->t('Setări Apeluri Telefonice (CTA Principal)'),
      '#open' => TRUE,
    ];

    $form['call_section']['phone_display'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Telefon afișat pe site'),
      '#default_value' => $config->get('phone_display') ?: '0790 10 026',
      '#required' => TRUE,
      '#description' => $this->t('Format lizibil pentru vizitatori, ex: 0790 10 026.'),
    ];

    $form['call_section']['phone_e164'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Telefon E.164 pentru link-ul tel:'),
      '#default_value' => $config->get('phone_e164') ?: '+37379010026',
      '#required' => TRUE,
      '#description' => $this->t('Format internațional fără spații pentru apelare directă, ex: +37379010026.'),
    ];

    $form['call_section']['schedule'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Program preluare apeluri (RO)'),
      '#default_value' => $config->get('schedule') ?: 'Luni – Sâmbătă, 08:00 – 19:00',
      '#required' => TRUE,
    ];

    $form['analytics_section'] = [
      '#type' => 'details',
      '#title' => $this->t('Google Tag Manager & Tracking'),
      '#open' => TRUE,
    ];

    $form['analytics_section']['gtm_id'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Google Tag Manager Container ID (GTM)'),
      '#default_value' => $config->get('gtm_id') ?? 'GTM-5NT8BVCZ',
      '#placeholder' => 'GTM-5NT8BVCZ',
      '#description' => $this->t('Exemplu: GTM-5NT8BVCZ. Lăsați gol pentru a dezactiva eticheta GTM.'),
    ];

    $form['company_section'] = [
      '#type' => 'details',
      '#title' => $this->t('Date firmă & Adresă'),
      '#open' => TRUE,
    ];

    $form['company_section']['email'] = [
      '#type' => 'email',
      '#title' => $this->t('Email'),
      '#default_value' => $config->get('email') ?: 'office@individualconstruct.md',
    ];

    $form['company_section']['address_street'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Stradă'),
      '#default_value' => $config->get('address_street') ?: 'Strada Meșterul Manole 1',
    ];

    $form['company_section']['address_city'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Oraș & Țară'),
      '#default_value' => $config->get('address_city') ?: 'Chișinău, Republica Moldova',
    ];

    $form['company_section']['address_postal'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Cod poștal'),
      '#default_value' => $config->get('address_postal') ?: 'MD-2044',
    ];

    $form['company_section']['service_radius'] = [
      '#type' => 'textfield',
      '#title' => $this->t('Rază de acoperire'),
      '#default_value' => $config->get('service_radius') ?: 'Chișinău & rază de 40 km',
    ];

    $form['company_section']['maps_url'] = [
      '#type' => 'url',
      '#title' => $this->t('Link Google Maps'),
      '#default_value' => $config->get('maps_url') ?: 'https://share.google/hcZPsfIVdV8TSW0g4',
    ];

    return parent::buildForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function validateForm(array &$form, FormStateInterface $form_state): void {
    $gtmId = strtoupper(trim((string) $form_state->getValue('gtm_id')));
    if ($gtmId !== '' && !preg_match('/^GTM-[A-Z0-9]+$/', $gtmId)) {
      $form_state->setErrorByName('gtm_id', $this->t('ID-ul GTM trebuie să fie în formatul GTM-XXXXXXX (ex: GTM-5NT8BVCZ).'));
    }
    parent::validateForm($form, $form_state);
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state): void {
    $this->config('ic_site.settings')
      ->set('phone_display', trim((string) $form_state->getValue('phone_display')))
      ->set('phone_e164', preg_replace('/\s+/', '', (string) $form_state->getValue('phone_e164')))
      ->set('schedule', trim((string) $form_state->getValue('schedule')))
      ->set('gtm_id', strtoupper(trim((string) $form_state->getValue('gtm_id'))))
      ->set('email', trim((string) $form_state->getValue('email')))
      ->set('address_street', trim((string) $form_state->getValue('address_street')))
      ->set('address_city', trim((string) $form_state->getValue('address_city')))
      ->set('address_postal', trim((string) $form_state->getValue('address_postal')))
      ->set('service_radius', trim((string) $form_state->getValue('service_radius')))
      ->set('maps_url', trim((string) $form_state->getValue('maps_url')))
      ->save();

    parent::submitForm($form, $form_state);
  }

}
