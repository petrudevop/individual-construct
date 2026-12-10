(function (Drupal, once) {
  'use strict';

  function pushDataLayer(eventName, detail) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName }, detail || {}));
  }

  Drupal.behaviors.icNavbar = {
    attach: function (context) {
      once('ic-navbar', '.ic-header', context).forEach(function (header) {
        if (header.classList.contains('ic-header--hero')) {
          var onScroll = function () {
            if (window.scrollY > 24) {
              header.classList.add('is-scrolled');
            } else {
              header.classList.remove('is-scrolled');
            }
          };
          onScroll();
          window.addEventListener('scroll', onScroll, { passive: true });
        }

        var burger = document.querySelector('[data-ic-burger]');
        var drawer = document.querySelector('[data-ic-mobile-drawer]');
        if (!burger || !drawer) return;

        // Portal drawer directly to document.body to prevent layout/scroll shift bugs.
        if (drawer.parentElement !== document.body) {
          document.body.appendChild(drawer);
        }

        var savedScrollY = 0;

        var openMenu = function () {
          savedScrollY = window.scrollY;
          drawer.hidden = false;
          burger.setAttribute('aria-expanded', 'true');
          document.body.style.position = 'fixed';
          document.body.style.top = '-' + savedScrollY + 'px';
          document.body.style.width = '100%';
          document.body.style.overflow = 'hidden';
          document.documentElement.style.overflow = 'hidden';
        };

        var closeMenu = function () {
          if (drawer.hidden) return;
          drawer.hidden = true;
          burger.setAttribute('aria-expanded', 'false');
          document.body.style.position = '';
          document.body.style.top = '';
          document.body.style.width = '';
          document.body.style.overflow = '';
          document.documentElement.style.overflow = '';
          window.scrollTo(0, savedScrollY);
        };

        burger.addEventListener('click', function () {
          if (drawer.hidden) {
            openMenu();
          } else {
            closeMenu();
          }
        });

        drawer.querySelectorAll('[data-ic-drawer-close], a').forEach(function (el) {
          el.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && !drawer.hidden) {
            closeMenu();
          }
        });
      });
    },
  };

  Drupal.behaviors.icFloatingCall = {
    attach: function (context) {
      once('ic-floating-call', '[data-ic-floating-call]', context).forEach(function (btn) {
        var mobileDock = document.querySelector('[data-ic-mobile-callbar]');
        var contactInView = false;

        var update = function () {
          var scrollY = window.scrollY;
          if (scrollY > 360 && !contactInView) {
            btn.classList.add('is-visible');
          } else {
            btn.classList.remove('is-visible');
          }
          if (mobileDock) {
            if (scrollY > 280 && !contactInView) {
              mobileDock.classList.add('is-visible');
            } else {
              mobileDock.classList.remove('is-visible');
            }
          }
        };

        update();
        window.addEventListener('scroll', update, { passive: true });

        var contactSection = document.getElementById('contact');
        if (contactSection && 'IntersectionObserver' in window) {
          var observer = new IntersectionObserver(
            function (entries) {
              contactInView = entries[0].isIntersecting;
              update();
            },
            { threshold: 0.15 }
          );
          observer.observe(contactSection);
        }
      });
    },
  };

  Drupal.behaviors.icCopyPhone = {
    attach: function (context) {
      once('ic-copy-phone', '[data-ic-copy-phone]', context).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var number = btn.getAttribute('data-ic-copy-phone') || '0790 10 026';
          var copiedPrefix = btn.getAttribute('data-ic-copied-label') || 'Număr copiat';
          var labelSpan = btn.querySelector('[data-ic-copy-label]');
          var originalText = labelSpan ? labelSpan.textContent : btn.textContent;

          var showCopied = function () {
            if (labelSpan) {
              labelSpan.textContent = copiedPrefix + ': ' + number;
              setTimeout(function () {
                labelSpan.textContent = originalText;
              }, 2400);
            }
          };

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(number).then(showCopied).catch(showCopied);
          } else {
            var tmp = document.createElement('input');
            tmp.value = number;
            document.body.appendChild(tmp);
            tmp.select();
            try { document.execCommand('copy'); } catch (err) {}
            document.body.removeChild(tmp);
            showCopied();
          }

          pushDataLayer('cta_phone_copy', { phone: number });
        });
      });
    },
  };

  Drupal.behaviors.icCallTracking = {
    attach: function (context) {
      once('ic-call-track', 'a[href^="tel:"]', context).forEach(function (link) {
        link.addEventListener('click', function () {
          pushDataLayer('cta_call_click', {
            phone: link.getAttribute('href'),
            source: link.getAttribute('data-ic-call-source') || 'unknown',
          });
        });
      });
    },
  };
})(Drupal, once);
