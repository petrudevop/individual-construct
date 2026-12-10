<?php

declare(strict_types=1);

namespace Drupal\ic_site\Service;

use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Extension\ThemeExtensionList;
use Drupal\Core\Language\LanguageManagerInterface;

/**
 * Provides bilingual (RO / RU) structured content and call-first settings.
 */
final class SiteDataProvider {

  public function __construct(
    private readonly ConfigFactoryInterface $configFactory,
    private readonly ThemeExtensionList $themeExtensionList,
    private readonly LanguageManagerInterface $languageManager,
  ) {}

  /**
   * Resolves active interface language ('ro' or 'ru').
   */
  public function getCurrentLang(): string {
    $id = $this->languageManager->getCurrentLanguage()->getId();
    return $id === 'ru' ? 'ru' : 'ro';
  }

  /**
   * Returns base web path to the custom theme's media assets.
   */
  public function getMediaBaseUrl(): string {
    try {
      $themePath = $this->themeExtensionList->getPath('individual_construct');
    }
    catch (\Throwable) {
      $themePath = 'themes/custom/individual_construct';
    }
    return '/' . trim($themePath, '/') . '/assets/media';
  }

  /**
   * Returns editable call, GTM, and contact settings localized by language.
   */
  public function getContactSettings(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    $isRu = $lang === 'ru';
    $config = $this->configFactory->get('ic_site.settings');

    $phoneE164 = (string) ($config->get('phone_e164') ?: '+37379010026');
    $phoneDisplay = (string) ($config->get('phone_display') ?: '0790 10 026');
    $gtmId = strtoupper(trim((string) ($config->get('gtm_id') ?? 'GTM-5NT8BVCZ')));
    if ($gtmId !== '' && !preg_match('/^GTM-[A-Z0-9]+$/', $gtmId)) {
      $gtmId = '';
    }

    return [
      'phone_e164' => $phoneE164,
      'phone_display' => $phoneDisplay,
      'phone_href' => 'tel:' . $phoneE164,
      'gtm_id' => $gtmId,
      'email' => (string) ($config->get('email') ?: 'office@individualconstruct.md'),
      'address_street' => $isRu
        ? 'ул. Мештерул Маноле 1'
        : (string) ($config->get('address_street') ?: 'Strada Meșterul Manole 1'),
      'address_city' => $isRu
        ? 'Кишинёв, Республика Молдова'
        : (string) ($config->get('address_city') ?: 'Chișinău, Republica Moldova'),
      'address_postal' => (string) ($config->get('address_postal') ?: 'MD-2044'),
      'maps_url' => (string) ($config->get('maps_url') ?: 'https://share.google/hcZPsfIVdV8TSW0g4'),
      'schedule' => $isRu
        ? 'Пн – Сб, 08:00 – 19:00'
        : (string) ($config->get('schedule') ?: 'Luni – Sâmbătă, 08:00 – 19:00'),
      'service_radius' => $isRu
        ? 'Кишинёв и радиус 40 км'
        : (string) ($config->get('service_radius') ?: 'Chișinău & rază de 40 km'),
    ];
  }

  /**
   * Localized SEO page titles and meta descriptions.
   */
  public function getPageMeta(string $pageKey, ?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    $isRu = $lang === 'ru';

    $map = [
      'home' => [
        'ro' => [
          'title' => 'Individual Construct — Terasament, săpături, pavaje și asfaltare în Chișinău',
          'description' => 'Săpături pentru fundații și cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău și împrejurimi (rază 40 km). Utilaje proprii. Sună acum: 0790 10 026.',
        ],
        'ru' => [
          'title' => 'Individual Construct — Земляные работы, рытьё котлованов, тротуарная плитка и асфальтирование в Кишинёве',
          'description' => 'Рытьё фундаментов и котлованов, планировка участка, снос зданий, канализация, водопровод, укладка плитки и асфальтирование в Кишинёве (радиус 40 км). Собственная спецтехника. Звоните: 0790 10 026.',
        ],
      ],
      'servicii' => [
        'ro' => [
          'title' => 'Servicii Lucrări de Teren, Terasament & Săpături Chișinău | Individual Construct',
          'description' => 'Servicii complete de terasament, săpături fundații, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău. Sună direct: 0790 10 026.',
        ],
        'ru' => [
          'title' => 'Услуги: земляные работы, котлованы, демонтаж и благоустройство в Кишинёве | Individual Construct',
          'description' => 'Полный спектр земляных работ, рытьё котлованов, снос, прокладка канализации и водопровода, плитка и асфальт в Кишинёве. Звоните: 0790 10 026.',
        ],
      ],
      'despre' => [
        'ro' => [
          'title' => 'Despre Noi · Individual Construct Chișinău | Echipă & Utilaje Proprii',
          'description' => 'Află mai multe despre Individual Construct — echipă specializată în terasamente, săpături fundații, demolări și amenajări exterioare în Chișinău. Utilaje proprii, peste 10 ani de experiență.',
        ],
        'ru' => [
          'title' => 'О компании · Individual Construct Кишинёв | Собственная спецтехника и бригада',
          'description' => 'Узнайте больше об Individual Construct — опытная команда по земляным работам, рытью фундаментов, сносу и благоустройству в Кишинёве. Более 10 лет опыта.',
        ],
      ],
      'media' => [
        'ro' => [
          'title' => 'Media & Video Șantier · Individual Construct Chișinău',
          'description' => 'Filmări video reale din șantierele Individual Construct: terasament, săpături de cotlovan, demolări mecanizate și amenajări exterioare în Chișinău.',
        ],
        'ru' => [
          'title' => 'Медиа и видео со стройплощадок · Individual Construct Кишинёв',
          'description' => 'Реальные видео с наших объектов: планировка участков, рытьё котлованов, демонтаж и укладка тротуарной плитки в Кишинёве.',
        ],
      ],
    ];

    $locale = $isRu ? 'ru' : 'ro';
    return $map[$pageKey][$locale] ?? $map['home'][$locale];
  }

  /**
   * All localized UI strings used across layout, SDC, and pages.
   */
  public function getUiStrings(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        // Common / Nav / Footer / Call Bars
        'skip_to_content' => 'Перейти к основному содержанию',
        'nav_home' => 'Главная',
        'nav_servicii' => 'Услуги',
        'nav_despre' => 'О нас',
        'nav_media' => 'Медиа',
        'nav_lucrari' => 'Работы',
        'nav_contact' => 'Контакты',
        'nav_call_estimate' => 'Позвонить для расчёта',
        'open_menu' => 'Открыть меню',
        'close_menu' => 'Закрыть меню',
        'call_now' => 'Позвонить',
        'call_direct' => 'Позвонить напрямую',
        'mobile_sticky_label' => 'Позвонить сейчас',
        'footer_rights' => 'Individual Construct · Кишинёв, Молдова',

        // Hero
        'hero_live' => 'На линии для звонков',
        'hero_eyebrow' => 'Земляные работы · Котлованы · Демонтаж · Кишинёв',
        'hero_title_pre' => 'Земляные работы, фундаменты и',
        'hero_title_em' => 'благоустройство',
        'hero_title_post' => 'территории в Кишинёве.',
        'hero_subtitle' => 'Рытьё траншей и котлованов под фундамент, планировка участка, демонтаж, тротуарная плитка, асфальтирование и наружные сети в Кишинёве и пригородах. Собственная техника.',
        'hero_cta_sub' => 'Быстрая оценка напрямую с прорабом',
        'hero_secondary_btn' => 'Смотреть услуги',
        'hero_note' => 'Без сложных форм — отвечаем сразу по телефону и договариваемся о выезде на участок.',

        // Intro
        'intro_eyebrow' => '— Чем мы занимаемся',
        'intro_title_pre' => 'Готовим участок под строительство и выполняем',
        'intro_title_em' => 'наружные работы',
        'intro_title_post' => '.',
        'intro_text' => 'Individual Construct выполняет ключевые работы до и после возведения дома: рытьё котлованов и фундаментов, планировку земли, снос старых построек, монтаж канализации и водопровода, укладку плитки и асфальтирование. Работаем как с частными заказами, так и с крупными строительными объектами.',

        // Stories Carousel & Viewer
        'stories_badge' => 'Медиа & Видео',
        'stories_title_pre' => 'Видео со стройплощадок ·',
        'stories_title_em' => 'в работе',
        'stories_subtitle' => 'Посмотрите нашу технику и рабочий процесс вживую. Нажмите на любое видео для просмотра в полном экране.',
        'stories_page_link' => 'Перейти в раздел Медиа',
        'stories_kicker' => 'Видео с объекта',
        'stories_view' => 'Смотреть видео',
        'stories_watch' => 'Открыть →',
        'stories_prev' => 'Предыдущее',
        'stories_next' => 'Следующее',
        'stories_close' => 'Закрыть видео',
        'stories_mute' => 'Включить / выключить звук',

        // Services Home
        'services_eyebrow' => '— Услуги',
        'services_title_pre' => 'Работы, которые мы',
        'services_title_em' => 'выполняем',
        'services_all_link' => 'Подробнее об услугах',
        'services_call_prefix' => 'Узнать цену:',

        // Client Types
        'clients_eyebrow' => '— Для кого работаем',
        'clients_title_pre' => 'Частные клиенты и',
        'clients_title_em' => 'крупные',
        'clients_title_post' => 'объекты.',
        'clients_ind_label' => 'Частные заказчики',
        'clients_ind_title' => 'Для вашего дома и двора',
        'clients_ind_text' => 'Работаем с владельцами участков, которые строятся, делают ремонт или благоустраивают двор. Подбираем технику под узкий заезд, аккуратно и без лишней грязи.',
        'clients_big_label' => 'Бизнес и застройщики',
        'clients_big_title' => 'Для компаний и подрядчиков',
        'clients_big_text' => 'Выполняем крупные объёмы для застройщиков, генподрядчиков и промышленных площадок. Координируем несколько единиц техники и бригад одновременно.',

        // Areas
        'areas_eyebrow' => '— География работ',
        'areas_title_pre' => 'Работаем в Кишинёве и',
        'areas_title_em' => 'пригородах',
        'areas_title_post' => 'в радиусе 40 км.',
        'areas_text' => 'Выезжаем со своей техникой в пределах ~40 км от Кишинёва. Если ваш участок находится дальше — позвоните, почти всегда найдём решение.',

        // Projects Gallery
        'projects_eyebrow' => '— Выполненные объекты',
        'projects_title_pre' => 'Наши реальные работы ·',
        'projects_title_em' => 'на объектах',
        'projects_subtitle' => 'Реальные фотографии со строительных площадок с нашей собственной спецтехникой.',

        // Packages
        'packages_eyebrow' => '— Пакеты услуг',
        'packages_title_pre' => 'Три понятных формата — от',
        'packages_title_em' => 'идеи',
        'packages_title_post' => 'до готового двора.',
        'packages_subtitle' => 'Выберите этап, на котором вы сейчас находитесь. Позвоните нам — скомбинируем работы так, чтобы не переплачивать за лишнее.',
        'pkg_for_whom' => 'Для кого',
        'pkg_includes' => 'Что входит',
        'pkg_benefits' => 'Преимущества',

        // Differentiators
        'diff_eyebrow' => '— Почему мы',
        'diff_title_pre' => 'Почему выгодно работать с',
        'diff_title_em' => 'Individual Construct',

        // About Home
        'about_eyebrow' => '— О нас',
        'about_title_pre' => 'Готовим землю так, чтобы стройка',
        'about_title_em' => 'началась без проблем',
        'about_text' => 'Individual Construct — это команда со своей техникой, которая берёт на себя самые тяжёлые работы на участке: копает, демонтирует, прокладывает сети, укладывает плитку и асфальт. Подготовим котлован, при необходимости зальём бетон и сдадим готовый, чистый участок.',
        'about_stat1_label' => 'Профиль работ',
        'about_stat1_val' => 'Земля и инфраструктура',
        'about_stat2_label' => 'Зона выезда',
        'about_stat2_val' => 'Кишинёв и пригород',
        'about_more_btn' => 'Подробнее о компании',

        // Process
        'process_eyebrow' => '— Как мы работаем',
        'process_title_pre' => 'Четыре простых шага от звонка до',
        'process_title_em' => 'сдачи объекта',

        // Direct Call Section
        'contact_eyebrow' => '— Прямой контакт',
        'contact_title_pre' => 'Нужны земляные работы, демонтаж или',
        'contact_title_em' => 'благоустройство',
        'contact_title_post' => 'двора?',
        'contact_desc' => 'Не тратьте время на долгие анкеты и ожидание ответа. Позвоните напрямую — расскажите, где участок и что нужно сделать, а мы сразу сориентируем по цене и срокам.',
        'contact_phone_label' => 'Прямой телефон',
        'contact_addr_label' => 'База и офис',
        'contact_email_label' => 'Email (по желанию)',
        'call_card_live' => 'Отвечаем лично',
        'call_card_eyebrow' => 'Звоните прямо на участок',
        'call_card_desc' => 'Вы говорите напрямую с руководителем техники. Сразу подскажем подходящий экскаватор, свободные даты и ориентировочную стоимость.',
        'call_card_btn' => 'Позвонить сейчас',
        'call_card_copy' => 'Скопировать номер телефона',
        'call_card_copied' => 'Номер скопирован',
        'call_perk_1' => 'Оценка по телефону за 2 минуты без ожидания',
        'call_perk_2' => 'Собственная техника готова к выезду:',
        'call_perk_3' => 'Замеры на участке и понятная смета до старта работ',

        // Subpage: Servicii
        'srv_badge' => 'Полный спектр работ',
        'srv_h1_pre' => 'Земляные работы, котлованы и',
        'srv_h1_em' => 'благоустройство территории',
        'srv_lead' => 'Выполняем тяжёлые работы на участке собственной техникой в Кишинёве и радиусе 40 км. От расчистки земли и фундаментов до плитки и асфальта под ключ.',
        'srv_hero_cta' => 'Позвонить для консультации',
        'srv_trust_1' => 'Собственная техника (без посредников)',
        'srv_trust_2' => 'Гарантия на выполненные работы',
        'srv_trust_3' => 'Мгновенный ответ по телефону',
        'srv_num_label' => 'Услуга #',
        'srv_item_sublabel_prefix' => 'Быстрый расчёт: ',
        'srv_bottom_eyebrow' => 'Планируете работы на участке?',
        'srv_bottom_title_pre' => 'Позвоните нам — подберём',
        'srv_bottom_title_em' => 'оптимальное решение',
        'srv_bottom_desc' => 'Прораб отвечает лично. Выезжаем на объект для замеров и озвучиваем точную стоимость.',
        'srv_bottom_btn' => 'Позвонить',
        'srv_bottom_media' => 'Смотреть технику в работе →',

        // Subpage: Despre
        'despre_badge' => 'Ваш надёжный партнёр на стройке',
        'despre_h1_pre' => 'Готовим основание для',
        'despre_h1_em' => 'долговечного строительства',
        'despre_lead' => 'Мы — компания из Кишинёва, специализирующаяся на тяжёлых земляных работах. Со своей техникой и опытными операторами доводим любой сложный участок до полной готовности.',
        'despre_years_val' => '10+ лет',
        'despre_years_desc' => 'Опыт механизированных земляных работ в Кишинёве',
        'despre_story_eyebrow' => '— Кто мы',
        'despre_story_h2' => 'Без субподрядчиков и пустых обещаний — только прямая работа',
        'despre_story_p1' => 'Individual Construct появилась из реального запроса клиентов: найти ответственную команду, которая выполнит земляные работы и наружные сети правильно с первого раза.',
        'despre_story_p2' => 'Будь то котлован для частного дома, снос старого здания с вывозом мусора или укладка плитки и асфальта — к каждому объекту относимся одинаково ответственно.',
        'despre_stat1_val' => '500+',
        'despre_stat1_lbl' => 'Выполненных объектов',
        'despre_stat2_val' => 'Радиус 40 км',
        'despre_stat2_lbl' => 'Кишинёв и пригород',
        'despre_adv_eyebrow' => '— Наши преимущества',
        'despre_adv_h2' => 'Почему клиенты выбирают нас',
        'despre_fleet_eyebrow' => '— Наш автопарк и бригада',
        'despre_fleet_h2' => 'Реальные фото с наших строительных площадок',
        'despre_fleet_link' => 'Все услуги →',
        'despre_bottom_eyebrow' => 'Свяжитесь с нами по телефону',
        'despre_bottom_h2' => 'Нужна спецтехника или оценка стоимости для вашего участка?',
        'despre_bottom_desc' => 'Позвоните напрямую и договоритесь о выезде специалиста на участок сегодня или завтра.',

        // Subpage: Media
        'media_badge' => 'Reels и видео со строек',
        'media_h1_pre' => 'Видеогалерея со строек',
        'media_h1_em' => 'Individual Construct',
        'media_lead' => 'Смотрите нашу спецтехнику в действии: снятие плодородного слоя, рытьё котлованов, гидромолот, прокладка труб, плитка и асфальт в Кишинёве.',
        'media_count_suffix' => 'видео доступно',
        'media_bottom_eyebrow' => 'Нужна бригада со спецтехникой?',
        'media_bottom_h2_pre' => 'Выполняем земляные и дорожные работы в',
        'media_bottom_h2_em' => 'Кишинёве и пригородах',
        'media_bottom_desc' => 'Позвоните для выезда на замеры, расчёта объёмов и составления прозрачной сметы.',
      ];
    }

    return [
      'skip_to_content' => 'Sari la conținutul principal',
      'nav_home' => 'Acasă',
      'nav_servicii' => 'Servicii',
      'nav_despre' => 'Despre',
      'nav_media' => 'Media',
      'nav_lucrari' => 'Lucrări',
      'nav_contact' => 'Contact',
      'nav_call_estimate' => 'Sună pentru estimare',
      'open_menu' => 'Deschide meniul de navigare',
      'close_menu' => 'Închide meniul',
      'call_now' => 'Sună acum',
      'call_direct' => 'Sună direct',
      'mobile_sticky_label' => 'Sună acum',
      'footer_rights' => 'Individual Construct · Chișinău, Republica Moldova',

      'hero_live' => 'Disponibil pentru apeluri',
      'hero_eyebrow' => 'Terasament · Săpături · Demolări · Chișinău',
      'hero_title_pre' => 'Lucrări de terasament, fundații și amenajări',
      'hero_title_em' => 'exterioare',
      'hero_title_post' => 'în Chișinău.',
      'hero_subtitle' => 'Săpături pentru fundații, cotlovane, demolări, pavaje, asfaltare și utilități în Chișinău și suburbii. Utilaje proprii și execuție directă pe șantier.',
      'hero_cta_sub' => 'Estimare rapidă direct cu șeful de șantier',
      'hero_secondary_btn' => 'Vezi serviciile',
      'hero_note' => 'Fără formulare complicate — răspundem direct la telefon și stabilim vizita pe teren.',

      'intro_eyebrow' => '— Ce facem',
      'intro_title_pre' => 'Pregătim terenul pentru construcție și finalizăm',
      'intro_title_em' => 'lucrările exterioare',
      'intro_title_post' => '.',
      'intro_text' => 'Individual Construct execută lucrările esențiale înainte și după construcție: săpături pentru fundații, cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare. Lucrăm atât pentru clienți individuali, cât și pentru proiecte mai mari, unde este nevoie de utilaje, organizare și execuție corectă.',

      'stories_badge' => 'Media & Reels',
      'stories_title_pre' => 'Filmări din șantier ·',
      'stories_title_em' => 'în acțiune',
      'stories_subtitle' => 'Vezi utilajele noastre și procesul de lucru în timp real. Apasă pe oricare clip pentru experiența video completă.',
      'stories_page_link' => 'Vezi pagina Media',
      'stories_kicker' => 'Video șantier',
      'stories_view' => 'Vezi video',
      'stories_watch' => 'Urmărește →',
      'stories_prev' => 'Anterior',
      'stories_next' => 'Următor',
      'stories_close' => 'Închide Story',
      'stories_mute' => 'Comută sunetul',

      'services_eyebrow' => '— Servicii',
      'services_title_pre' => 'Lucrările pe care le',
      'services_title_em' => 'executăm',
      'services_all_link' => 'Vezi detalii servicii',
      'services_call_prefix' => 'Sună pentru',

      'clients_eyebrow' => '— Pentru cine lucrăm',
      'clients_title_pre' => 'Clienți individuali și',
      'clients_title_em' => 'proiecte',
      'clients_title_post' => 'mai mari.',
      'clients_ind_label' => 'Clienți individuali',
      'clients_ind_title' => 'Pentru casa și curtea ta',
      'clients_ind_text' => 'Lucrăm cu proprietari care construiesc, renovează sau își amenajează terenul. Venim cu utilaj potrivit pentru spații mici, fără să transformăm curtea în șantier inutil.',
      'clients_big_label' => 'Proiecte mai mari',
      'clients_big_title' => 'Pentru companii și antreprize',
      'clients_big_text' => 'Executăm volume mari pentru dezvoltatori, antreprize generale și proprietari de terenuri industriale. Coordonăm mai multe utilaje și echipe simultan.',

      'areas_eyebrow' => '— Aria de deservire',
      'areas_title_pre' => 'Lucrări în Chișinău și',
      'areas_title_em' => 'localitățile',
      'areas_title_post' => 'din apropiere.',
      'areas_text' => 'Ne deplasăm cu utilajele într-o rază de circa 40 km în jurul Chișinăului. Dacă terenul tău e mai departe, sună-ne — de obicei găsim o soluție.',

      'projects_eyebrow' => '— Lucrări & Galerie',
      'projects_title_pre' => 'Lucrări realizate ·',
      'projects_title_em' => 'în șantier',
      'projects_subtitle' => 'Fotografii reale din portofoliul nostru cu utilaje proprii și echipe specializate pe teren.',

      'packages_eyebrow' => '— Pachete de servicii',
      'packages_title_pre' => 'Trei pachete clare, de la',
      'packages_title_em' => 'idee',
      'packages_title_post' => 'la curte finalizată.',
      'packages_subtitle' => 'Alegi pachetul potrivit etapei în care te afli. Sună-ne și le combinăm la nevoie, ca să nu plătești pentru ce nu îți trebuie.',
      'pkg_for_whom' => 'Pentru cine',
      'pkg_includes' => 'Include',
      'pkg_benefits' => 'Beneficii',

      'diff_eyebrow' => '— De ce noi',
      'diff_title_pre' => 'De ce să lucrezi cu',
      'diff_title_em' => 'Individual Construct',

      'about_eyebrow' => '— Despre noi',
      'about_title_pre' => 'Lucrăm pământul ca să poată începe',
      'about_title_em' => 'construcția',
      'about_text' => 'Individual Construct e o echipă cu utilaje proprii care face partea grea de teren: sapă, demolează, montează rețele, pavează și asfaltează. Pregătim cotlovanul, putem turna betonul unde este cazul, apoi predăm zona finalizată — gata pentru următoarea etapă sau pentru a fi folosită direct.',
      'about_stat1_label' => 'Tip lucrări',
      'about_stat1_val' => 'Teren & infrastructură',
      'about_stat2_label' => 'Acoperire',
      'about_stat2_val' => 'Chișinău & împrejurimi',
      'about_more_btn' => 'Află mai multe despre noi',

      'process_eyebrow' => '— Cum lucrăm',
      'process_title_pre' => 'Patru pași simpli, de la apel la',
      'process_title_em' => 'finalizare',

      'contact_eyebrow' => '— Contact Direct',
      'contact_title_pre' => 'Ai nevoie de săpături, demolări sau',
      'contact_title_em' => 'amenajări',
      'contact_title_post' => 'exterioare?',
      'contact_desc' => 'Nu pierzi timp cu formulare și mesaje fără răspuns. Ne suni direct, ne spui unde se află terenul și ce ai de executat, iar noi îți dăm estimarea și programăm vizita pe șantier.',
      'contact_phone_label' => 'Telefon direct',
      'contact_addr_label' => 'Adresă & bază',
      'contact_email_label' => 'Email (opțional)',
      'call_card_live' => 'Răspundem direct',
      'call_card_eyebrow' => 'Sună direct pe șantier',
      'call_card_desc' => 'Discuți direct cu coordonatorul utilajelor. Îți spunem pe loc ce utilaj se potrivește, disponibilitatea și costul orientativ.',
      'call_card_btn' => 'Apelează acum',
      'call_card_copy' => 'Copiază numărul de telefon',
      'call_card_copied' => 'Număr copiat',
      'call_perk_1' => 'Evaluare telefonică în 2 minute fără așteptare',
      'call_perk_2' => 'Utilaje proprii gata de deplasare în',
      'call_perk_3' => 'Măsurători pe teren și deviz clar înainte de start',

      'srv_badge' => 'Gama completă de lucrări',
      'srv_h1_pre' => 'Servicii de terasament, săpături și',
      'srv_h1_em' => 'amenajări exterioare',
      'srv_lead' => 'Executăm lucrări grele de teren cu utilaje proprii și echipă experimentată în Chișinău și o rază de 40 km. De la decopertare și fundații până la pavaj și asfaltare la cheie.',
      'srv_hero_cta' => 'Sună pentru consultanță',
      'srv_trust_1' => 'Utilaje proprii (fără intermediari)',
      'srv_trust_2' => 'Garanție pe execuție',
      'srv_trust_3' => 'Răspuns imediat prin apel telefonic',
      'srv_num_label' => 'Serviciu #',
      'srv_item_sublabel_prefix' => 'Estimare rapidă pentru ',
      'srv_bottom_eyebrow' => 'Ai un proiect în plan?',
      'srv_bottom_title_pre' => 'Sună-ne acum și stabilim',
      'srv_bottom_title_em' => 'soluția optimă',
      'srv_bottom_desc' => 'Dispecerul și coordonatorul de șantier îți răspund direct. Ne deplasăm la teren pentru măsurători și oferim preț clar.',
      'srv_bottom_btn' => 'Apelează',
      'srv_bottom_media' => 'Vezi utilajele în acțiune →',

      'despre_badge' => 'Partenerul tău pe șantier',
      'despre_h1_pre' => 'Pregătim terenul temeinic pentru',
      'despre_h1_em' => 'construcții durabile',
      'despre_lead' => 'Suntem o companie din Chișinău dedicată lucrărilor grele de teren. Cu utilaje proprii și oameni calificați, aducem orice șantier brut la etapa în care se poate construi sau amenaja fără compromisuri.',
      'despre_years_val' => '10+ Ani',
      'despre_years_desc' => 'Experiență în lucrări mecanizate de teren în Chișinău',
      'despre_story_eyebrow' => '— Cine suntem',
      'despre_story_h2' => 'Fără subcontractări, fără promisiuni goale — doar execuție directă',
      'despre_story_p1' => 'Individual Construct a apărut din nevoia clienților de a găsi o echipă serioasă care să execute lucrările de pământ și infrastructură exterioară corect de la prima încercare.',
      'despre_story_p2' => 'Fie că este vorba despre săparea unui cotlovan pentru o casă individuală, demolarea unei structuri vechi cu evacuarea molozului sau amenajarea unei curți complete cu pavaj și asfalt, tratăm fiecare proiect cu aceeași responsabilitate.',
      'despre_stat1_val' => '500+',
      'despre_stat1_lbl' => 'Lucrări executate',
      'despre_stat2_val' => 'Rază 40 km',
      'despre_stat2_lbl' => 'Chișinău & Suburbii',
      'despre_adv_eyebrow' => '— Avantajele noastre',
      'despre_adv_h2' => 'De ce aleg clienții să lucreze cu noi',
      'despre_fleet_eyebrow' => '— Flota & Echipele noastre',
      'despre_fleet_h2' => 'Imagini reale de pe șantierele noastre',
      'despre_fleet_link' => 'Vezi toate serviciile →',
      'despre_bottom_eyebrow' => 'Contactează-ne telefonic',
      'despre_bottom_h2' => 'Ai nevoie de utilaje sau o estimare pentru terenul tău?',
      'despre_bottom_desc' => 'Sună-ne direct și stabilim o vizită pe șantier în aceeași zi sau a doua zi.',

      'media_badge' => 'Reels & Filmări Șantier',
      'media_h1_pre' => 'Galeria video din șantierele',
      'media_h1_em' => 'Individual Construct',
      'media_lead' => 'Urmărește utilajele noastre în acțiune: decopertări, săpături de fundație, spargeri cu picon, montaj conducte și așternere pavaj/asfalt în Chișinău.',
      'media_count_suffix' => 'clipuri video disponibile',
      'media_bottom_eyebrow' => 'Ai nevoie de echipă cu utilaje?',
      'media_bottom_h2_pre' => 'Executăm lucrări de pământ și infrastructură în',
      'media_bottom_h2_em' => 'Chișinău & suburbii',
      'media_bottom_desc' => 'Sună-ne pentru măsurători pe teren, estimare de volume și deviz clar fără costuri ascunse.',
    ];
  }

  /**
   * Hero highlight statistics.
   */
  public function getStats(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        ['value' => 'Котлованы', 'label' => 'фундаменты и траншеи'],
        ['value' => 'Демонтаж', 'label' => 'своей спецтехникой'],
        ['value' => 'Плитка и асфальт', 'label' => 'благоустройство дворов'],
        ['value' => 'Кишинёв+', 'label' => 'радиус до 40 км'],
      ];
    }
    return [
      ['value' => 'Săpături', 'label' => 'fundații & cotlovane'],
      ['value' => 'Demolări', 'label' => 'cu utilaje proprii'],
      ['value' => 'Pavaj & Asfalt', 'label' => 'amenajări exterioare'],
      ['value' => 'Chișinău+', 'label' => 'rază de 40 km'],
    ];
  }

  /**
   * Detailed services list with real work photos and technical features.
   */
  public function getServices(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    $media = $this->getMediaBaseUrl();

    if ($lang === 'ru') {
      return [
        [
          'id' => 'terasament',
          'slug' => 'lucrari-de-terasament',
          'number' => '01',
          'title' => 'Земляные работы и планировка',
          'subtitle' => 'Выравнивание, снятие грунта и формирование участка под любое строительство',
          'short_description' => 'Выравниваем и готовим участок: снятие плодородного слоя, выемка грунта, послойная трамбовка и планировка.',
          'description' => 'Готовим и стабилизируем неровный участок до проектных отметок. Выполняем снятие верхнего слоя земли, перемещение больших объёмов грунта, засыпку щебнем или ПГС и механическое уплотнение виброплитой и катком.',
          'img' => $media . '/lucrari/lucrare-02.jpg',
          'features' => [
            'Снятие плодородного слоя и вывоз лишнего грунта',
            'Лазерное нивелирование и вывод в уровень по проекту',
            'Послойное механическое уплотнение грунта',
            'Формирование откосов, жилых и промышленных площадок',
          ],
          'badge' => 'Планировка участка',
        ],
        [
          'id' => 'sapaturi',
          'slug' => 'sapaturi-fundatii-cotlovane',
          'number' => '02',
          'title' => 'Рытьё фундаментов и котлованов',
          'subtitle' => 'Механизированная разработка котлованов и траншей для домов, подвалов и зданий',
          'short_description' => 'Копаем траншеи под ленточные фундаменты и глубокие котлованы для подвалов — полностью готово к заливке бетона.',
          'description' => 'Выполняем точное рытьё под ленточные и столбчатые фундаменты, ростверки и глубокие котлованы. Используем гусеничные экскаваторы и мини-экскаваторы для стеснённых условий с немедленным вывозом земли.',
          'img' => $media . '/lucrari/lucrare-03.jpg',
          'features' => [
            'Котлованы для подвалов и подземных паркингов',
            'Траншеи для фундаментов частных домов',
            'Вывоз грунта собственными самосвалами',
            'Подготовка основания под гидроизоляцию и армирование',
          ],
          'badge' => 'Фундаменты',
        ],
        [
          'id' => 'demolari',
          'slug' => 'demolari',
          'number' => '03',
          'title' => 'Демонтаж и расчистка участка',
          'subtitle' => 'Контролируемый снос старых домов, заборов, бетонных площадок и вывоз мусора',
          'short_description' => 'Сносим старые дома, пристройки, заборы и промышленные объекты. Полностью очищаем участок и вывозим бой.',
          'description' => 'Безопасно демонтируем ветхие постройки, пристройки, стены и монолитные площадки. Техника оснащена гидромолотом для дробления бетона, оперативной погрузкой и вывозом строительного мусора.',
          'img' => $media . '/lucrari/lucrare-06.jpg',
          'features' => [
            'Полный или частичный снос зданий и пристроек',
            'Дробление железобетонных плит гидромолотом',
            'Механизированная погрузка и вывоз мусора',
            'Сдача чистого и выровненного участка',
          ],
          'badge' => 'Демонтаж и вывоз',
        ],
        [
          'id' => 'canalizare',
          'slug' => 'canalizare-apeduct',
          'number' => '04',
          'title' => 'Канализация и водопровод',
          'subtitle' => 'Рытьё траншей, укладка труб, колодцев и подключение наружных коммуникаций',
          'short_description' => 'Копаем траншеи, укладываем трубы канализации и водопровода, подключаем к сети и проверяем уклоны до засыпки.',
          'description' => 'Прокладываем наружные инженерные сети под ключ: разработка траншей, устройство песчаной подушки, монтаж труб и смотровых колодцев, врезка в магистрали и обратная засыпка с трамбовкой.',
          'img' => $media . '/lucrari/lucrare-07.jpg',
          'features' => [
            'Траншеи под водопровод, бытовую и ливневую канализацию',
            'Монтаж септиков, бетонных колец и жироуловителей',
            'Подключение к городским сетям Кишинёва',
            'Проверка герметичности и уплотнение траншей',
          ],
          'badge' => 'Наружные сети',
        ],
        [
          'id' => 'pavaje',
          'slug' => 'pavaje-amenajari-exterioare',
          'number' => '05',
          'title' => 'Тротуарная плитка и благоустройство',
          'subtitle' => 'Укладка вибропрессованной брусчатки, бордюров, дорожек и парковочных зон',
          'short_description' => 'Готовим подушку из щебня, выставляем бордюры и укладываем плитку для дворов, отмосток, дорожек и парковок.',
          'description' => 'Превращаем двор и прилегающую территорию в аккуратное и долговечное пространство. Формируем несущее основание из ПГС и отсева, фиксируем бордюры в бетон и укладываем плитку с правильными уклонами для отвода воды.',
          'img' => $media . '/lucrari/lucrare-09.jpg',
          'features' => [
            'Укладка плитки под пешеходную и автомобильную нагрузку',
            'Установка бордюров и водоотводных лотков',
            'Благоустройство въездов, террас и отмосток вокруг дома',
            'Уплотнённое основание с гарантией от проседания',
          ],
          'badge' => 'Дворы и дорожки',
        ],
        [
          'id' => 'asfaltare',
          'slug' => 'asfaltare',
          'number' => '06',
          'title' => 'Асфальтирование дорог и площадок',
          'subtitle' => 'Укладка горячего асфальта во дворах, на подъездных дорогах и парковках',
          'short_description' => 'Асфальтируем подъездные пути, дворы, парковки и промышленные площадки с правильным уплотнением основания.',
          'description' => 'Укладываем качественный горячий асфальтобетон для частных подъездных дорог, дворов, коммерческих парковок и складских зон. Выполняем тяжёлое укатывание собственными катками.',
          'img' => $media . '/lucrari/lucrare-11.jpg',
          'features' => [
            'Асфальтирование подъездных дорог и заездов во двор',
            'Промышленные площадки, склады и парковки',
            'Фрезерование и ямочный ремонт существующего покрытия',
            'Профессиональное уплотнение дорожным катком',
          ],
          'badge' => 'Асфальт и дороги',
        ],
      ];
    }

    return [
      [
        'id' => 'terasament',
        'slug' => 'lucrari-de-terasament',
        'number' => '01',
        'title' => 'Lucrări de terasament',
        'subtitle' => 'Nivelare, decopertare și modelare teren pentru orice tip de construcție',
        'short_description' => 'Nivelăm și pregătim terenul pentru construcție: decopertare, săpături de volum, compactare și formarea platformei.',
        'description' => 'Pregătim și stabilizăm terenul brut la cota cerută în proiect. Executăm decopertare de sol vegetal, săpături de volum, umpluturi cu piatră spartă sau balast și compactare în straturi succesive cu placă și cilindru compactor.',
        'img' => $media . '/lucrari/lucrare-02.jpg',
        'features' => [
          'Decopertare strat vegetal și evacuare pământ',
          'Nivelare cu laser și aducere la cotă conform proiect',
          'Compactare mecanică controlată pe straturi',
          'Modelare taluzuri și platforme rezidențiale sau industriale',
        ],
        'badge' => 'Pregătire Teren',
      ],
      [
        'id' => 'sapaturi',
        'slug' => 'sapaturi-fundatii-cotlovane',
        'number' => '02',
        'title' => 'Săpături fundații & cotlovane',
        'subtitle' => 'Săpătură mecanică și manuală pentru fundații de case, subsoluri și blocuri',
        'short_description' => 'Săpăm fundații pentru case și pregătim cotlovane pentru subsoluri și clădiri mai mari, gata de turnat betonul.',
        'description' => 'Executăm săpături precise pentru fundații continue, izolate, cuzineți și cotlovane de adâncime. Utilizăm excavatoare pe șenile și miniexcavatoare adaptate spațiilor înguste, asigurând pereți stabili și evacuare directă a pământului.',
        'img' => $media . '/lucrari/lucrare-03.jpg',
        'features' => [
          'Cotlovane pentru subsoluri și parcări subterane',
          'Săpături fundații continue pentru case particulare',
          'Evacuare pământ cu basculante proprii',
          'Teren pregătit direct pentru hidroizolație și armare',
        ],
        'badge' => 'Fundații & Adâncime',
      ],
      [
        'id' => 'demolari',
        'slug' => 'demolari',
        'number' => '03',
        'title' => 'Demolări & Curățare teren',
        'subtitle' => 'Demolare controlată de clădiri, garduri, platforme vechi și evacuare moloz',
        'short_description' => 'Demolăm case vechi, anexe, garduri și construcții industriale. Curățăm terenul și evacuăm molozul.',
        'description' => 'Demolăm în siguranță construcții civile sau industriale vechi, anexe, ziduri și platforme de beton. Echipate cu picon hidraulic și foarfecă de beton, utilajele noastre sparg, încarcă și evacuează toate deșeurile către depozite autorizate.',
        'img' => $media . '/lucrari/lucrare-06.jpg',
        'features' => [
          'Demolări integrale sau parțiale de clădiri și anexe',
          'Spargere platforme de beton armat cu picon',
          'Încărcare mecanizată și transport moloz',
          'Predare teren curat și nivelat',
        ],
        'badge' => 'Demolări & Moloz',
      ],
      [
        'id' => 'canalizare',
        'slug' => 'canalizare-apeduct',
        'number' => '04',
        'title' => 'Canalizare & apeduct',
        'subtitle' => 'Săpături tranșee, montaj conducte de apă, canalizare și racordare utilități',
        'short_description' => 'Săpăm tranșee, montăm țevi de canalizare și apeduct, racordăm la rețea și verificăm înainte de astupare.',
        'description' => 'Realizăm trasee complete pentru rețele edilitare exterioare: săpare șanțuri, așternere pat de nisip, montare tuburi și cămine de vizitare, racordare la magistrale și umplere compactată cu avertizoare de rețea.',
        'img' => $media . '/lucrari/lucrare-07.jpg',
        'features' => [
          'Tranșee pentru conducte apă și canalizare menajeră / pluvială',
          'Montaj fose septice, cămine și separatoare de grăsimi',
          'Racordări la rețeaua municipală din Chișinău',
          'Testare etanșeitate și compactare tranșee',
        ],
        'badge' => 'Rețele Edilitare',
      ],
      [
        'id' => 'pavaje',
        'slug' => 'pavaje-amenajari-exterioare',
        'number' => '05',
        'title' => 'Pavaje & amenajări exterioare',
        'subtitle' => 'Pavele decorative, borduri, alei pietonale, curți și parcări',
        'short_description' => 'Pregătim pătura, montăm bordurile și așezăm pavajul pentru curți, alei, parcări și platforme.',
        'description' => 'Transformăm curtea și zonele exterioare într-un spațiu estetic, durabil și funcțional. Pregătim infrastructura cu balast și criblură, montăm borduri fixate în beton și montăm pavajul cu pante corecte pentru scurgerea apelor.',
        'img' => $media . '/lucrari/lucrare-09.jpg',
        'features' => [
          'Montaj pavele vibropresate pentru trafic pietonal sau auto',
          'Bordurare perimetrală și rigole de colectare apă',
          'Amenajare căi de acces, terase și trotuare de protecție',
          'Strat suport compactat cu garanție împotriva tasării',
        ],
        'badge' => 'Curți & Alei',
      ],
      [
        'id' => 'asfaltare',
        'slug' => 'asfaltare',
        'number' => '06',
        'title' => 'Asfaltare drumuri & platforme',
        'subtitle' => 'Asfaltare curți private, drumuri de acces, parcări și zone comerciale',
        'short_description' => 'Asfaltăm drumuri de acces, curți, parcări și platforme industriale, cu compactare corectă a fundației.',
        'description' => 'Turnăm asfalt cald de calitate superioară (uzură și legătură) pentru drumuri de acces rezidențiale, curți, parcări și spații comerciale. Asigurăm compactare mecanică grea cu utilaje proprii pentru o suprafață plană și rezistentă.',
        'img' => $media . '/lucrari/lucrare-11.jpg',
        'features' => [
          'Asfaltare drumuri private de acces și alei auto',
          'Platforme industriale, depozite și parcări',
          'Frezare și reparații carosabil existent',
          'Compactare profesională cu cilindru compactor',
        ],
        'badge' => 'Infrastructură Drumuri',
      ],
    ];
  }

  /**
   * Promises strip.
   */
  public function getPromises(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        ['title' => 'Комплексные работы на участке', 'note' => 'от первого ковша до финишного покрытия'],
        ['title' => 'Собственная техника', 'note' => 'экскаваторы, бульдозеры, самосвалы'],
        ['title' => 'Частные дома и крупные объекты', 'note' => 'малые объёмы и большие площадки'],
        ['title' => 'Прямое исполнение', 'note' => 'без посредников и лишней волокиты'],
      ];
    }
    return [
      ['title' => 'Lucrări complete de teren', 'note' => 'de la săpat la finisaj exterior'],
      ['title' => 'Utilaje proprii', 'note' => 'excavatoare, buldozere, basculante'],
      ['title' => 'Case și proiecte mari', 'note' => 'volume mici și platforme întinse'],
      ['title' => 'Execuție directă', 'note' => 'fără complicații inutile'],
    ];
  }

  /**
   * Individual & commercial client breakdowns.
   */
  public function getClientTypes(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        'individual' => [
          'Фундаменты для домов',
          'Земляные работы во дворе',
          'Пристройки и гаражи',
          'Подъездные дороги',
          'Канализация и водопровод',
          'Укладка плитки во дворе',
          'Асфальтирование въезда',
        ],
        'larger' => [
          'Крупные земляные работы',
          'Глубокие котлованы',
          'Полный снос зданий',
          'Наружные коммуникации',
          'Промышленные площадки',
          'Комплексное благоустройство',
        ],
      ];
    }
    return [
      'individual' => [
        'Fundații pentru case',
        'Săpături în curte',
        'Anexe & garaje',
        'Drumuri de acces',
        'Canalizare & apeduct',
        'Pavaj curte',
        'Asfaltare alee',
      ],
      'larger' => [
        'Terasamente de volum',
        'Săpături mari',
        'Demolări complete',
        'Infrastructură utilitară',
        'Platforme industriale',
        'Amenajări exterioare',
      ],
    ];
  }

  /**
   * Served areas around Chișinău.
   */
  public function getAreas(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        'Кишинёв',
        'Дурлешты',
        'Ставчены',
        'Яловены',
        'Крикова',
        'Малые Милешты',
        'Ватра',
        'Сынжера',
        'Кожушна',
        'Чореску',
      ];
    }
    return [
      'Chișinău',
      'Durlești',
      'Stăuceni',
      'Ialoveni',
      'Cricova',
      'Mileștii Mici',
      'Vatra',
      'Sîngera',
      'Cojușna',
      'Ciorescu',
    ];
  }

  /**
   * 10 real site project photos.
   */
  public function getProjects(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    $media = $this->getMediaBaseUrl();

    if ($lang === 'ru') {
      return [
        [
          'id' => 'p-1',
          'title' => 'Рытьё котлована и планировка участка',
          'description' => 'Подготовка строительной площадки гусеничным экскаватором в Кишинёве.',
          'category' => 'Котлованы и планировка',
          'image_path' => $media . '/lucrari/lucrare-02.jpg',
        ],
        [
          'id' => 'p-2',
          'title' => 'Снятие слоя и профилирование',
          'description' => 'Земляные работы и вывоз растительного грунта с участка.',
          'category' => 'Земляные работы',
          'image_path' => $media . '/lucrari/lucrare-03.jpg',
        ],
        [
          'id' => 'p-3',
          'title' => 'Траншея под фундамент частного дома',
          'description' => 'Механизированное рытьё под ленточный фундамент и стаканы.',
          'category' => 'Фундаменты',
          'image_path' => $media . '/lucrari/lucrare-04.jpg',
        ],
        [
          'id' => 'p-4',
          'title' => 'Разработка глубокого котлована',
          'description' => 'Подготовка подвального этажа и инженерных трасс мощной техникой.',
          'category' => 'Земляные работы',
          'image_path' => $media . '/lucrari/lucrare-05.jpg',
        ],
        [
          'id' => 'p-5',
          'title' => 'Снос старого строения и вывоз боя',
          'description' => 'Контролируемый демонтаж гидромолотом с погрузкой в самосвалы.',
          'category' => 'Демонтаж',
          'image_path' => $media . '/lucrari/lucrare-06.jpg',
        ],
        [
          'id' => 'p-6',
          'title' => 'Планировка и трамбовка площадки',
          'description' => 'Укрепление несущего слоя и подготовка парковочной зоны.',
          'category' => 'Земляные работы',
          'image_path' => $media . '/lucrari/lucrare-07.jpg',
        ],
        [
          'id' => 'p-7',
          'title' => 'Благоустройство двора и укладка плитки',
          'description' => 'Монтаж бордюров и засыпка отсева под тротуарную плитку.',
          'category' => 'Плитка и благоустройство',
          'image_path' => $media . '/lucrari/lucrare-08.jpg',
        ],
        [
          'id' => 'p-8',
          'title' => 'Площадка во дворе и подъездная дорога',
          'description' => 'Устройство основания жилого двора с виброуплотнением.',
          'category' => 'Благоустройство',
          'image_path' => $media . '/lucrari/lucrare-09.jpg',
        ],
        [
          'id' => 'p-9',
          'title' => 'Траншеи под канализацию и воду',
          'description' => 'Аккуратная копка мини-экскаватором под прокладку трубопровода.',
          'category' => 'Канализация',
          'image_path' => $media . '/lucrari/lucrare-10.jpg',
        ],
        [
          'id' => 'p-10',
          'title' => 'Сдача объекта и вывоз мусора',
          'description' => 'Полная уборка стройплощадки и планировка в финальный уровень.',
          'category' => 'Финал работ',
          'image_path' => $media . '/lucrari/lucrare-11.jpg',
        ],
      ];
    }

    return [
      [
        'id' => 'p-1',
        'title' => 'Săpătură cotlovan și nivelare teren',
        'description' => 'Pregătire teren pentru construcție cu excavator șenilat în Chișinău.',
        'category' => 'Săpături & Terasament',
        'image_path' => $media . '/lucrari/lucrare-02.jpg',
      ],
      [
        'id' => 'p-2',
        'title' => 'Decopertare și profilare teren',
        'description' => 'Lucrări de terasament și evacuare pământ vegetal.',
        'category' => 'Terasament',
        'image_path' => $media . '/lucrari/lucrare-03.jpg',
      ],
      [
        'id' => 'p-3',
        'title' => 'Săpături fundație casă individuală',
        'description' => 'Săpătură mecanică pentru fundație continuă și cuzineți.',
        'category' => 'Fundații',
        'image_path' => $media . '/lucrari/lucrare-04.jpg',
      ],
      [
        'id' => 'p-4',
        'title' => 'Excavare de adâncime',
        'description' => 'Pregătire subsol și rețele edilitare cu utilaj de mare capacitate.',
        'category' => 'Excavări',
        'image_path' => $media . '/lucrari/lucrare-05.jpg',
      ],
      [
        'id' => 'p-5',
        'title' => 'Demolare construcție veche și evacuare',
        'description' => 'Demolare controlată cu picon și încărcare directă în basculantă.',
        'category' => 'Demolări',
        'image_path' => $media . '/lucrari/lucrare-06.jpg',
      ],
      [
        'id' => 'p-6',
        'title' => 'Modelare și compactare platformă',
        'description' => 'Stabilizare strat suport și pregătire zonă parcare.',
        'category' => 'Terasament',
        'image_path' => $media . '/lucrari/lucrare-07.jpg',
      ],
      [
        'id' => 'p-7',
        'title' => 'Amenajare exterioară și pavaj',
        'description' => 'Montare borduri și așternere strat criblură pentru pavaj.',
        'category' => 'Pavaje & Amenajări',
        'image_path' => $media . '/lucrari/lucrare-08.jpg',
      ],
      [
        'id' => 'p-8',
        'title' => 'Platformă curte și drum de acces',
        'description' => 'Amenajare curte rezidențială și compactare mecanică.',
        'category' => 'Amenajări',
        'image_path' => $media . '/lucrari/lucrare-09.jpg',
      ],
      [
        'id' => 'p-9',
        'title' => 'Canalizare și tranșee utilități',
        'description' => 'Săpături pentru conducte de apă și canalizare cu miniexcavator.',
        'category' => 'Canalizare',
        'image_path' => $media . '/lucrari/lucrare-10.jpg',
      ],
      [
        'id' => 'p-10',
        'title' => 'Finalizare șantier și evacuare moloz',
        'description' => 'Curățare completă a terenului și predare la cotă.',
        'category' => 'Finalizare',
        'image_path' => $media . '/lucrari/lucrare-11.jpg',
      ],
    ];
  }

  /**
   * 7 real video reels/stories from construction sites.
   */
  public function getStories(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    $media = $this->getMediaBaseUrl();

    if ($lang === 'ru') {
      return [
        [
          'id' => 'story-1',
          'title' => 'Рытьё котлована и планировка экскаватором',
          'category' => 'Земляные работы',
          'videoUrl' => $media . '/stories/story-01.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-01.jpg',
        ],
        [
          'id' => 'story-2',
          'title' => 'Подготовка участка и выравнивание',
          'category' => 'Планировка',
          'videoUrl' => $media . '/stories/story-02.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-02.jpg',
        ],
        [
          'id' => 'story-3',
          'title' => 'Рытьё фундаментов и котлованов',
          'category' => 'Фундаменты',
          'videoUrl' => $media . '/stories/story-03.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-03.jpg',
        ],
        [
          'id' => 'story-4',
          'title' => 'Выемка грунта на объекте',
          'category' => 'Экскавация',
          'videoUrl' => $media . '/stories/story-04.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-04.jpg',
        ],
        [
          'id' => 'story-5',
          'title' => 'Демонтаж и очистка участка',
          'category' => 'Демонтаж',
          'videoUrl' => $media . '/stories/story-05.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-06.jpg',
        ],
        [
          'id' => 'story-6',
          'title' => 'Благоустройство и укладка плитки',
          'category' => 'Плитка и дворы',
          'videoUrl' => $media . '/stories/story-06.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-08.jpg',
        ],
        [
          'id' => 'story-7',
          'title' => 'Завершение работ своей техникой',
          'category' => 'Объект',
          'videoUrl' => $media . '/stories/story-07.mp4',
          'thumbnailUrl' => $media . '/lucrari/lucrare-09.jpg',
        ],
      ];
    }

    return [
      [
        'id' => 'story-1',
        'title' => 'Săpături & Terasament cu Excavator',
        'category' => 'Terasament',
        'videoUrl' => $media . '/stories/story-01.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-01.jpg',
      ],
      [
        'id' => 'story-2',
        'title' => 'Pregătire Teren & Nivelare',
        'category' => 'Lucrări Teren',
        'videoUrl' => $media . '/stories/story-02.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-02.jpg',
      ],
      [
        'id' => 'story-3',
        'title' => 'Săpături Fundații & Cotlovane',
        'category' => 'Fundații',
        'videoUrl' => $media . '/stories/story-03.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-03.jpg',
      ],
      [
        'id' => 'story-4',
        'title' => 'Excavare de Volum în Șantier',
        'category' => 'Excavări',
        'videoUrl' => $media . '/stories/story-04.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-04.jpg',
      ],
      [
        'id' => 'story-5',
        'title' => 'Demolări & Curățare Teren',
        'category' => 'Demolări',
        'videoUrl' => $media . '/stories/story-05.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-06.jpg',
      ],
      [
        'id' => 'story-6',
        'title' => 'Amenajări Exterioare & Pavaj',
        'category' => 'Pavaje & Amenajări',
        'videoUrl' => $media . '/stories/story-06.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-08.jpg',
      ],
      [
        'id' => 'story-7',
        'title' => 'Finalizare Lucrare cu Utilaje Proprii',
        'category' => 'Șantier',
        'videoUrl' => $media . '/stories/story-07.mp4',
        'thumbnailUrl' => $media . '/lucrari/lucrare-09.jpg',
      ],
    ];
  }

  /**
   * 3 packages with phone-call CTAs (no forms).
   */
  public function getPackages(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        [
          'id' => 'proiectare',
          'eyebrow' => 'Пакет 01',
          'name' => 'Оценка и подготовка',
          'tagline' => 'Начинайте с чёткого плана, а не с сюрпризов на стройплощадке.',
          'ideal' => 'Для владельцев, начинающих с нуля: участок куплен, есть идея дома или двора, но без расчётов.',
          'includes' => [
            'Выезд на участок и замеры',
            'Оценка технических условий работы',
            'План котлована и планировки земли',
            'Расчёт объёмов (м³, м²) и необходимой техники',
            'Детальная смета по этапам',
            'Согласование с вашим архитектором / прорабом',
          ],
          'benefits' => [
            'Знаете реальный бюджет до первого ковша',
            'Избегаете дорогих переделок в процессе',
            'Понятный график заезда техники',
          ],
          'cta' => 'Позвонить по оценке',
          'featured' => FALSE,
        ],
        [
          'id' => 'executie',
          'eyebrow' => 'Пакет 02 · Самый популярный',
          'name' => 'Выполнение земляных работ',
          'tagline' => 'Готовим участок, фундамент и коммуникации — полностью готово к стройке.',
          'ideal' => 'Для тех, у кого есть проект и нужна бригада со своей техникой без субподрядчиков.',
          'includes' => [
            'Снятие верхнего слоя и выравнивание',
            'Рытьё фундаментов и котлованов',
            'Демонтаж существующих построек',
            'Уплотнение и формирование площадки',
            'Траншеи под канализацию и водопровод',
            'Вывоз мусора и уборка территории',
          ],
          'benefits' => [
            'Своя техника — без ожидания аренды',
            'Одна команда на весь период работ',
            'Чёткие сроки без простоев между этапами',
            'Сдача чистого участка под заливку бетона',
          ],
          'cta' => 'Позвонить по работам',
          'featured' => TRUE,
        ],
        [
          'id' => 'la-cheie',
          'eyebrow' => 'Пакет 03',
          'name' => 'Благоустройство двора под ключ',
          'tagline' => 'От чёрной земли до готового двора, не ища других мастеров.',
          'ideal' => 'Для владельцев, которым нужен готовый двор или площадка: плитка, асфальт, бордюры и заезды.',
          'includes' => [
            'Подготовка подушки и несущих слоёв',
            'Монтаж бордюров и усиление краёв',
            'Укладка декоративной плитки для двора и дорожек',
            'Асфальтирование подъездных путей и парковок',
            'Системы отвода дождевой воды',
            'Финишная уборка и сдача двора',
          ],
          'benefits' => [
            'Один подрядчик на всё благоустройство',
            'Гарантия на результат целиком',
            'Короткие сроки за счёт слаженных бригад',
            'Эстетичный и долговечный результат',
          ],
          'cta' => 'Позвонить по «под ключ»',
          'featured' => FALSE,
        ],
      ];
    }

    return [
      [
        'id' => 'proiectare',
        'eyebrow' => 'Pachet 01',
        'name' => 'Proiectare & pregătire',
        'tagline' => 'Începi cu un plan clar, nu cu surprize pe șantier.',
        'ideal' => 'Pentru proprietari care încep de la zero: teren cumpărat, idee de casă sau amenajare, dar fără documentație.',
        'includes' => [
          'Vizită pe teren și măsurători',
          'Studiu de fezabilitate al lucrării',
          'Plan de săpătură și terasament',
          'Estimare volume (m³, m²) și utilaje necesare',
          'Deviz detaliat pe etape',
          'Coordonare cu arhitectul / inginerul tău',
        ],
        'benefits' => [
          'Știi bugetul real înainte să sapi prima cupă',
          'Eviți modificările costisitoare la mijlocul lucrării',
          'Documentație gata pentru autorizații',
        ],
        'cta' => 'Sună pentru proiectare',
        'featured' => FALSE,
      ],
      [
        'id' => 'executie',
        'eyebrow' => 'Pachet 02 · Cel mai cerut',
        'name' => 'Execuție lucrări de teren',
        'tagline' => 'Pregătim terenul, fundațiile și utilitățile — gata de construit.',
        'ideal' => 'Pentru cei care au proiectul și caută o echipă cu utilaje proprii care să execute partea grea, fără subcontractări.',
        'includes' => [
          'Decopertare și nivelare teren',
          'Săpături fundații și cotlovane',
          'Demolări construcții existente',
          'Compactare și formarea platformei',
          'Tranșee canalizare și apeduct',
          'Evacuare moloz și curățarea zonei',
        ],
        'benefits' => [
          'Utilaje proprii — fără așteptare după chirie',
          'Aceeași echipă pe toată durata lucrării',
          'Termen ferm, fără pauze între etape',
          'Predare zonă curată, pregătită pentru beton',
        ],
        'cta' => 'Sună pentru execuție',
        'featured' => TRUE,
      ],
      [
        'id' => 'la-cheie',
        'eyebrow' => 'Pachet 03',
        'name' => 'Amenajări exterioare la cheie',
        'tagline' => 'De la pământ negru la curte finalizată, fără să cauți alți meșteri.',
        'ideal' => 'Pentru proprietari care vor o curte sau platformă gata de folosit: pavaj, asfalt, alei, parcări, drumuri de acces.',
        'includes' => [
          'Pregătire pătură și straturi de fundație',
          'Montaj borduri și ranforsări',
          'Pavaj decorativ pentru curte și alei',
          'Asfaltare drumuri de acces și parcări',
          'Sisteme de scurgere a apei pluviale',
          'Finisaje și curățare finală',
        ],
        'benefits' => [
          'Un singur antreprenor pentru tot exteriorul',
          'Garanție pe lucrare, nu pe etape separate',
          'Termene scurte — echipe coordonate',
          'Rezultat estetic, gata de fotografiat',
        ],
        'cta' => 'Sună pentru ofertă la cheie',
        'featured' => FALSE,
      ],
    ];
  }

  /**
   * 4 differentiators.
   */
  public function getDifferentiators(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        ['title' => 'Полный цикл на участке', 'note' => 'от первого котлована до укладки плитки и асфальта.'],
        ['title' => 'Техника для тяжёлых задач', 'note' => 'экскаваторы, бульдозеры, самосвалы, виброплиты.'],
        ['title' => 'Дома и большие объекты', 'note' => 'одна команда как для частного двора, так и для крупной стройки.'],
        ['title' => 'Чётко и без задержек', 'note' => 'согласовываем объём, сроки и цену — затем выполняем.'],
      ];
    }
    return [
      ['title' => 'Lucrări complete de teren', 'note' => 'de la primul săpat până la pavajul final.'],
      ['title' => 'Utilaje pentru lucrări grele', 'note' => 'excavatoare, buldozere, basculante, plăci compactoare.'],
      ['title' => 'Case și proiecte mari', 'note' => 'aceeași echipă, pentru o curte sau pentru un șantier întins.'],
      ['title' => 'Execuție clară, fără complicații', 'note' => 'stabilim ce facem, când și cum — apoi executăm.'],
    ];
  }

  /**
   * 4 work process steps.
   */
  public function getProcess(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        [
          'n' => '01',
          'title' => 'Обсуждаем по телефону',
          'text' => 'Вы звоните, описываете задачу, мы выезжаем на участок, делаем замеры и согласуем объём.',
        ],
        [
          'n' => '02',
          'title' => 'Готовим площадку',
          'text' => 'Доставляем собственную технику, организуем заезд, снимаем верхний слой и готовим зону работ.',
        ],
        [
          'n' => '03',
          'title' => 'Выполняем работы',
          'text' => 'Копаем, сносим, укладываем трубы, брусчатку или асфальт — строго по договорённости.',
        ],
        [
          'n' => '04',
          'title' => 'Сдаём участок',
          'text' => 'Уплотняем, выравниваем, вывозим мусор и оставляем площадку готовой к следующему этапу.',
        ],
      ];
    }
    return [
      [
        'n' => '01',
        'title' => 'Discutăm la telefon',
        'text' => 'Ne suni, ne spui ce lucrare ai, mergem pe teren, măsurăm și înțelegem exact ce trebuie făcut.',
      ],
      [
        'n' => '02',
        'title' => 'Pregătim terenul',
        'text' => 'Aducem utilajele proprii, organizăm accesul, decopertăm și pregătim zona de lucru.',
      ],
      [
        'n' => '03',
        'title' => 'Executăm lucrarea',
        'text' => 'Săpăm, demolăm, montăm țevi, așternem pavaj sau asfalt — exact ce s-a stabilit.',
      ],
      [
        'n' => '04',
        'title' => 'Finalizăm zona',
        'text' => 'Compactăm, nivelăm, evacuăm molozul și lăsăm terenul pregătit pentru următoarea etapă.',
      ],
    ];
  }

  /**
   * Core values for Despre noi page.
   */
  public function getCoreValues(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        [
          'icon' => 'truck',
          'badge' => 'Своя техника',
          'title' => 'Собственный автопарк',
          'desc' => 'Владеем экскаваторами, бульдозерами, самосвалами и виброоборудованием. Не зависим от аренды и посредников.',
        ],
        [
          'icon' => 'shield',
          'badge' => 'Гарантия',
          'title' => 'Гарантия и честная смета',
          'desc' => 'Фиксируем этапы, объёмы и справедливую цену с самого начала. Без скрытых доплат в процессе стройки.',
        ],
        [
          'icon' => 'hammer',
          'badge' => 'Лазерная точность',
          'title' => 'Работа по нивелиру',
          'desc' => 'Используем лазерное оборудование и контролируем трамбовку каждого слоя для прочности основания.',
        ],
        [
          'icon' => 'users',
          'badge' => 'Своя бригада',
          'title' => 'Прямая координация',
          'desc' => 'Одна и та же команда ведёт объект от первого котлована до укладки тротуарной плитки или асфальта.',
        ],
      ];
    }
    return [
      [
        'icon' => 'truck',
        'badge' => 'Utilaje proprii',
        'title' => 'Parc Propriu de Utilaje',
        'desc' => 'Deținem excavatoare, buldozere, basculante și echipamente de compactare. Nu depindem de chirii și nu subcontractăm.',
      ],
      [
        'icon' => 'shield',
        'badge' => 'Garanție',
        'title' => 'Garanție & Deviz Clar',
        'desc' => 'Stabilim de la început etapele, volumele și prețul corect. Fără costuri ascunse apărute pe parcursul șantierului.',
      ],
      [
        'icon' => 'hammer',
        'badge' => 'Precizie laser',
        'title' => 'Execuție la Cotă & Precizie',
        'desc' => 'Lucrăm cu echipamente laser de nivelare și controlăm compactarea la fiecare strat pentru a garanta stabilitatea fundațiilor.',
      ],
      [
        'icon' => 'users',
        'badge' => 'Echipă directă',
        'title' => 'Echipă Coordonată Direct',
        'desc' => 'Aceeași echipă se ocupă de lucrare de la primul săpat până la finisajul exterior cu pavaj sau asfalt.',
      ],
    ];
  }

  /**
   * Categories for Media page filter pills.
   */
  public function getMediaCategories(?string $lang = NULL): array {
    $lang = $lang ?? $this->getCurrentLang();
    if ($lang === 'ru') {
      return [
        'Все',
        'Земляные работы',
        'Планировка',
        'Фундаменты',
        'Экскавация',
        'Демонтаж',
        'Плитка и дворы',
        'Объект',
      ];
    }
    return [
      'Toate',
      'Terasament',
      'Lucrări Teren',
      'Fundații',
      'Excavări',
      'Demolări',
      'Pavaje & Amenajări',
      'Șantier',
    ];
  }

}
