(function (Drupal, drupalSettings) {
  'use strict';

  if (window.__icCrmTrackerLoaded) {
    return;
  }
  window.__icCrmTrackerLoaded = true;

  var STORAGE_VID_KEY = 'ic_crm_vid';
  var STORAGE_ATTR_KEY = 'ic_crm_attr';
  var COOKIE_VID_NAME = 'ic_vid';

  function getCookie(name) {
    var parts = (document.cookie || '').split(';');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf(name + '=') === 0) {
        return decodeURIComponent(part.slice(name.length + 1));
      }
    }
    return '';
  }

  function setCookie(name, value, days) {
    var expires = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/; SameSite=Lax';
  }

  function generateVisitorId() {
    var hex = '';
    if (window.crypto && window.crypto.getRandomValues) {
      var arr = new Uint8Array(6);
      window.crypto.getRandomValues(arr);
      for (var i = 0; i < arr.length; i++) {
        hex += arr[i].toString(16).padStart(2, '0');
      }
    } else {
      hex = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    }
    return 'IC-' + hex.toUpperCase();
  }

  function getVisitorId() {
    var vid = '';
    try {
      vid = window.localStorage.getItem(STORAGE_VID_KEY) || '';
    } catch (e) {}
    if (!vid) {
      vid = getCookie(COOKIE_VID_NAME);
    }
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(vid)) {
      vid = generateVisitorId();
    }
    try {
      window.localStorage.setItem(STORAGE_VID_KEY, vid);
    } catch (e) {}
    setCookie(COOKIE_VID_NAME, vid, 365);
    return vid;
  }

  function collectAttribution() {
    var stored = {};
    try {
      var raw = window.localStorage.getItem(STORAGE_ATTR_KEY);
      if (raw) {
        stored = JSON.parse(raw) || {};
      }
    } catch (e) {}

    var params = new URLSearchParams(window.location.search);
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
    var updated = false;

    keys.forEach(function (k) {
      var v = params.get(k);
      if (v && !stored[k]) {
        stored[k] = v;
        updated = true;
      }
    });

    if (!stored.referrer && document.referrer) {
      try {
        var refUrl = new URL(document.referrer);
        if (refUrl.host !== window.location.host) {
          stored.referrer = document.referrer;
          updated = true;
        }
      } catch (e) {
        stored.referrer = document.referrer;
        updated = true;
      }
    }

    if (updated) {
      try {
        window.localStorage.setItem(STORAGE_ATTR_KEY, JSON.stringify(stored));
      } catch (e) {}
    }

    return stored;
  }

  function getEndpoint() {
    return (drupalSettings && drupalSettings.icCrm && drupalSettings.icCrm.endpoint) || '/api/ic-crm/track';
  }

  function getLang() {
    return (drupalSettings && drupalSettings.icCrm && drupalSettings.icCrm.lang) || 'ro';
  }

  function sendEvent(eventType, details) {
    var vid = getVisitorId();
    var attr = collectAttribution();
    var payload = {
      visitor_id: vid,
      event_type: eventType,
      element_id: (details && details.element_id) || '',
      element_label: (details && details.element_label) || '',
      target_href: (details && details.target_href) || '',
      page_path: window.location.pathname + window.location.search,
      referrer: attr.referrer || document.referrer || '',
      utm_source: attr.utm_source || '',
      utm_medium: attr.utm_medium || '',
      utm_campaign: attr.utm_campaign || '',
      utm_term: attr.utm_term || '',
      utm_content: attr.utm_content || '',
      gclid: attr.gclid || '',
      fbclid: attr.fbclid || '',
      language: getLang(),
    };

    // Push enriched event into GTM dataLayer so GTM tags also see visitor_id & source.
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'ic_' + eventType,
      ic_visitor_id: vid,
      ic_element_id: payload.element_id,
      ic_element_label: payload.element_label,
      ic_utm_source: payload.utm_source,
      ic_utm_campaign: payload.utm_campaign,
      ic_language: payload.language,
      ic_page_path: payload.page_path,
    });

    var json = JSON.stringify(payload);
    var endpoint = getEndpoint();

    if (navigator.sendBeacon) {
      try {
        var blob = new Blob([json], { type: 'application/json' });
        if (navigator.sendBeacon(endpoint, blob)) {
          return;
        }
      } catch (e) {}
    }

    if (window.fetch) {
      window.fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true,
      }).catch(function () {});
    }
  }

  function cleanLabel(el) {
    return (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  }

  // Record initial page_view as soon as tracker loads.
  sendEvent('page_view', {
    element_id: 'page_load',
    element_label: document.title.slice(0, 140),
  });

  // Global click delegation for all call CTAs, copy buttons, stories, language switches, and nav/CTAs.
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var telLink = target.closest('a[href^="tel:"]');
    if (telLink) {
      sendEvent('call_click', {
        element_id: telLink.getAttribute('data-ic-call-source') || 'tel_link',
        element_label: cleanLabel(telLink),
        target_href: telLink.getAttribute('href') || '',
      });
      return;
    }

    var copyBtn = target.closest('[data-ic-copy-phone]');
    if (copyBtn) {
      sendEvent('phone_copy', {
        element_id: 'contact_copy_phone',
        element_label: copyBtn.getAttribute('data-ic-copy-phone') || cleanLabel(copyBtn),
      });
      return;
    }

    var storyCard = target.closest('[data-ic-story-trigger]');
    if (storyCard) {
      sendEvent('story_open', {
        element_id: storyCard.getAttribute('data-story-id') || 'story',
        element_label: storyCard.getAttribute('data-story-title') || cleanLabel(storyCard),
        target_href: storyCard.getAttribute('data-story-video') || '',
      });
      return;
    }

    var langBtn = target.closest('[data-ic-lang-switch]');
    if (langBtn) {
      sendEvent('lang_switch', {
        element_id: 'lang_' + (langBtn.getAttribute('data-ic-lang-switch') || ''),
        element_label: cleanLabel(langBtn),
        target_href: langBtn.getAttribute('href') || '',
      });
      return;
    }

    var filterBtn = target.closest('[data-ic-filter]');
    if (filterBtn) {
      sendEvent('filter_click', {
        element_id: 'media_filter',
        element_label: filterBtn.getAttribute('data-ic-filter') || cleanLabel(filterBtn),
      });
      return;
    }

    var mapsLink = target.closest('[data-ic-maps-link]');
    if (mapsLink) {
      sendEvent('maps_click', {
        element_id: 'google_maps',
        element_label: cleanLabel(mapsLink),
        target_href: mapsLink.getAttribute('href') || '',
      });
      return;
    }

    var navOrCta = target.closest('.ic-nav-link, .ic-mobile-nav__link, .ic-btn-secondary, .ic-link-accent');
    if (navOrCta) {
      var isNav = navOrCta.classList.contains('ic-nav-link') || navOrCta.classList.contains('ic-mobile-nav__link');
      sendEvent(isNav ? 'nav_click' : 'cta_click', {
        element_id: isNav ? 'navbar' : 'secondary_cta',
        element_label: cleanLabel(navOrCta),
        target_href: navOrCta.getAttribute('href') || '',
      });
    }
  }, true);
})(Drupal, drupalSettings);
