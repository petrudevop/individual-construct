(function (Drupal, once) {
  'use strict';

  Drupal.behaviors.icMediaFilter = {
    attach: function (context) {
      once('ic-media-filter', '[data-ic-media-page]', context).forEach(function (page) {
        var buttons = Array.prototype.slice.call(page.querySelectorAll('[data-ic-filter]'));
        var cards = Array.prototype.slice.call(page.querySelectorAll('[data-ic-story-trigger]'));
        var countEl = page.querySelector('[data-ic-media-count]');
        var suffix = countEl ? (countEl.getAttribute('data-ic-count-suffix') || 'clipuri video disponibile') : 'clipuri video disponibile';

        buttons.forEach(function (btn) {
          btn.addEventListener('click', function () {
            var cat = (btn.getAttribute('data-ic-filter') || 'Toate').toLowerCase();

            buttons.forEach(function (b) { b.classList.remove('is-active'); });
            btn.classList.add('is-active');

            var visible = 0;
            var showAll = cat === 'toate' || cat === 'все';
            cards.forEach(function (card) {
              var cardCat = (card.getAttribute('data-story-category') || '').toLowerCase();
              var matches = showAll || cardCat.indexOf(cat) !== -1;
              card.style.display = matches ? '' : 'none';
              if (matches) visible++;
            });

            if (countEl) {
              countEl.textContent = visible + ' ' + suffix;
            }
          });
        });
      });
    },
  };
})(Drupal, once);
