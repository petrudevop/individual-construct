<?php

declare(strict_types=1);

namespace Drupal\ic_crm\Form;

use Drupal\Core\Form\FormBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\ic_crm\Service\CrmTrackerService;
use Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Inline CRM status and manager note editor on a visitor profile page.
 */
final class VisitorNoteForm extends FormBase {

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
   * {@inheritdoc}
   */
  public function getFormId(): string {
    return 'ic_crm_visitor_note_form';
  }

  /**
   * {@inheritdoc}
   */
  public function buildForm(array $form, FormStateInterface $form_state, ?array $visitor = NULL): array {
    $visitor = $visitor ?? [];

    $form['visitor_id'] = [
      '#type' => 'hidden',
      '#value' => (string) ($visitor['visitor_id'] ?? ''),
    ];

    $form['crm_status'] = [
      '#type' => 'select',
      '#title' => $this->t('Status CRM'),
      '#options' => CrmTrackerService::ALLOWED_STATUSES,
      '#default_value' => (string) ($visitor['crm_status'] ?? 'new'),
    ];

    $form['crm_note'] = [
      '#type' => 'textarea',
      '#title' => $this->t('Notă internă (detalii apel, localitate, lucrare)'),
      '#rows' => 3,
      '#default_value' => (string) ($visitor['crm_note'] ?? ''),
      '#placeholder' => $this->t('Ex: A sunat de pe Hero pentru săpătură fundație în Durlești...'),
    ];

    $form['actions'] = ['#type' => 'actions'];
    $form['actions']['submit'] = [
      '#type' => 'submit',
      '#value' => $this->t('Salvează în CRM'),
      '#button_type' => 'primary',
    ];

    return $form;
  }

  /**
   * {@inheritdoc}
   */
  public function submitForm(array &$form, FormStateInterface $form_state): void {
    $visitorId = (string) $form_state->getValue('visitor_id');
    $status = (string) $form_state->getValue('crm_status');
    $note = trim((string) $form_state->getValue('crm_note'));

    if ($visitorId !== '') {
      $this->tracker->updateVisitor($visitorId, $status, $note);
      $this->messenger()->addStatus($this->t('Profilul vizitatorului @id a fost actualizat.', ['@id' => $visitorId]));
    }
  }

}
