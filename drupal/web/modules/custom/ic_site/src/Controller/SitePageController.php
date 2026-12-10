<?php

declare(strict_types=1);

namespace Drupal\ic_site\Controller;

use Drupal\Core\Cache\CacheableMetadata;
use Drupal\Core\Controller\ControllerBase;
use Drupal\ic_site\Service\SiteDataProvider;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\Request;

/**
 * Serves the bilingual (RO / RU) call-first pages for Individual Construct.
 */
final class SitePageController extends ControllerBase {

  public function __construct(
    private readonly SiteDataProvider $dataProvider,
  ) {}

  /**
   * {@inheritdoc}
   */
  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('ic_site.data_provider'),
    );
  }

  /**
   * Dynamic translated page title callback.
   */
  public function getTitle(Request $request): string {
    $pageKey = (string) $request->attributes->get('_page_key', 'home');
    $meta = $this->dataProvider->getPageMeta($pageKey);
    return $meta['title'];
  }

  /**
   * Homepage (/acasa -> / or /ru/acasa -> /ru).
   */
  public function home(): array {
    $lang = $this->dataProvider->getCurrentLang();
    $media = $this->dataProvider->getMediaBaseUrl();
    $meta = $this->dataProvider->getPageMeta('home', $lang);

    $build = [
      '#theme' => 'ic_home_page',
      '#lang' => $lang,
      '#ui' => $this->dataProvider->getUiStrings($lang),
      '#contact' => $this->dataProvider->getContactSettings($lang),
      '#hero_image' => $media . '/lucrari/lucrare-08.jpg',
      '#about_image' => $media . '/lucrari/lucrare-08.jpg',
      '#stats' => $this->dataProvider->getStats($lang),
      '#stories' => $this->dataProvider->getStories($lang),
      '#services' => $this->dataProvider->getServices($lang),
      '#promises' => $this->dataProvider->getPromises($lang),
      '#client_types' => $this->dataProvider->getClientTypes($lang),
      '#areas' => $this->dataProvider->getAreas($lang),
      '#projects' => $this->dataProvider->getProjects($lang),
      '#packages' => $this->dataProvider->getPackages($lang),
      '#differentiators' => $this->dataProvider->getDifferentiators($lang),
      '#process' => $this->dataProvider->getProcess($lang),
      '#attached' => [
        'library' => ['individual_construct/stories'],
        'html_head' => [
          [
            [
              '#tag' => 'meta',
              '#attributes' => [
                'name' => 'description',
                'content' => $meta['description'],
              ],
            ],
            'ic_meta_description',
          ],
        ],
      ],
    ];

    $this->applyCacheMetadata($build);
    return $build;
  }

  /**
   * Dedicated Services page (/servicii or /ru/servicii).
   */
  public function servicii(): array {
    $lang = $this->dataProvider->getCurrentLang();
    $meta = $this->dataProvider->getPageMeta('servicii', $lang);

    $build = [
      '#theme' => 'ic_servicii_page',
      '#lang' => $lang,
      '#ui' => $this->dataProvider->getUiStrings($lang),
      '#contact' => $this->dataProvider->getContactSettings($lang),
      '#services' => $this->dataProvider->getServices($lang),
      '#attached' => [
        'html_head' => [
          [
            [
              '#tag' => 'meta',
              '#attributes' => [
                'name' => 'description',
                'content' => $meta['description'],
              ],
            ],
            'ic_meta_description',
          ],
        ],
      ],
    ];

    $this->applyCacheMetadata($build);
    return $build;
  }

  /**
   * Dedicated About Us page (/despre or /ru/despre).
   */
  public function despre(): array {
    $lang = $this->dataProvider->getCurrentLang();
    $media = $this->dataProvider->getMediaBaseUrl();
    $meta = $this->dataProvider->getPageMeta('despre', $lang);
    $isRu = $lang === 'ru';

    $build = [
      '#theme' => 'ic_despre_page',
      '#lang' => $lang,
      '#ui' => $this->dataProvider->getUiStrings($lang),
      '#contact' => $this->dataProvider->getContactSettings($lang),
      '#about_image' => $media . '/lucrari/lucrare-08.jpg',
      '#core_values' => $this->dataProvider->getCoreValues($lang),
      '#fleet_photos' => [
        [
          'src' => $media . '/lucrari/lucrare-02.jpg',
          'alt' => $isRu ? 'Экскаватор на объекте' : 'Excavator șantier',
        ],
        [
          'src' => $media . '/lucrari/lucrare-06.jpg',
          'alt' => $isRu ? 'Механический демонтаж' : 'Demolare mecanică',
        ],
        [
          'src' => $media . '/lucrari/lucrare-07.jpg',
          'alt' => $isRu ? 'Монтаж канализационных труб' : 'Montaj conductă canalizare',
        ],
        [
          'src' => $media . '/lucrari/lucrare-11.jpg',
          'alt' => $isRu ? 'Асфальтированная площадка' : 'Platformă asfaltată',
        ],
      ],
      '#attached' => [
        'html_head' => [
          [
            [
              '#tag' => 'meta',
              '#attributes' => [
                'name' => 'description',
                'content' => $meta['description'],
              ],
            ],
            'ic_meta_description',
          ],
        ],
      ],
    ];

    $this->applyCacheMetadata($build);
    return $build;
  }

  /**
   * Dedicated Media / Reels page (/media or /ru/media).
   */
  public function media(): array {
    $lang = $this->dataProvider->getCurrentLang();
    $meta = $this->dataProvider->getPageMeta('media', $lang);

    $build = [
      '#theme' => 'ic_media_page',
      '#lang' => $lang,
      '#ui' => $this->dataProvider->getUiStrings($lang),
      '#contact' => $this->dataProvider->getContactSettings($lang),
      '#stories' => $this->dataProvider->getStories($lang),
      '#categories' => $this->dataProvider->getMediaCategories($lang),
      '#attached' => [
        'library' => [
          'individual_construct/stories',
          'individual_construct/media-filter',
        ],
        'html_head' => [
          [
            [
              '#tag' => 'meta',
              '#attributes' => [
                'name' => 'description',
                'content' => $meta['description'],
              ],
            ],
            'ic_meta_description',
          ],
        ],
      ],
    ];

    $this->applyCacheMetadata($build);
    return $build;
  }

  /**
   * Applies cache tags and contexts including interface language.
   */
  private function applyCacheMetadata(array &$build): void {
    $cache = new CacheableMetadata();
    $cache->addCacheTags(['config:ic_site.settings']);
    $cache->addCacheContexts(['url.path', 'languages:language_interface']);
    $cache->applyTo($build);
  }

}
