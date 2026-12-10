(function (Drupal, once) {
  'use strict';

  Drupal.behaviors.icStoriesViewer = {
    attach: function (context) {
      once('ic-stories', '[data-ic-stories-root]', context).forEach(function (root) {
        var track = root.querySelector('[data-ic-stories-track]');
        var modal = root.querySelector('[data-ic-story-modal]');
        var triggers = Array.prototype.slice.call(root.querySelectorAll('[data-ic-story-trigger]'));

        if (!modal || triggers.length === 0) return;

        // Portal modal directly to body so fixed positioning works independently of parent overflow.
        if (modal.parentElement !== document.body) {
          document.body.appendChild(modal);
        }

        // Horizontal carousel controls (when carousel track is present on homepage).
        if (track) {
          root.querySelectorAll('[data-ic-scroll]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var dir = btn.getAttribute('data-ic-scroll') === 'left' ? -320 : 320;
              track.scrollBy({ left: dir, behavior: 'smooth' });
            });
          });
        }

        var stories = triggers.map(function (el) {
          return {
            id: el.getAttribute('data-story-id') || '',
            title: el.getAttribute('data-story-title') || '',
            category: el.getAttribute('data-story-category') || '',
            videoUrl: el.getAttribute('data-story-video') || '',
          };
        });

        var video = modal.querySelector('[data-ic-viewer-video]');
        var titleEl = modal.querySelector('[data-ic-viewer-title]');
        var catEl = modal.querySelector('[data-ic-viewer-category]');
        var muteBtn = modal.querySelector('[data-ic-story-mute]');
        var iconSoundOn = modal.querySelector('.ic-icon-sound-on');
        var iconSoundOff = modal.querySelector('.ic-icon-sound-off');
        var bars = Array.prototype.slice.call(modal.querySelectorAll('[data-ic-bar-index]'));
        var viewerCard = modal.querySelector('[data-ic-story-card]');
        var currentIndex = 0;
        var isMuted = false;

        function updateBars(progressPct) {
          bars.forEach(function (bar, idx) {
            if (idx < currentIndex) {
              bar.style.width = '100%';
            } else if (idx === currentIndex) {
              bar.style.width = progressPct + '%';
            } else {
              bar.style.width = '0%';
            }
          });
        }

        function syncMuteIcons() {
          if (video) video.muted = isMuted;
          if (iconSoundOn) iconSoundOn.hidden = isMuted;
          if (iconSoundOff) iconSoundOff.hidden = !isMuted;
        }

        function loadStory(index) {
          if (index < 0) index = 0;
          if (index >= stories.length) {
            closeModal();
            return;
          }
          currentIndex = index;
          var item = stories[currentIndex];
          if (titleEl) titleEl.textContent = item.title;
          if (catEl) catEl.textContent = item.category;
          updateBars(0);
          if (video) {
            video.src = item.videoUrl;
            video.currentTime = 0;
            syncMuteIcons();
            var playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(function () {
                // Autoplay fallback: mute and retry if browser blocked unmuted playback.
                isMuted = true;
                syncMuteIcons();
                video.play().catch(function () {});
              });
            }
          }
        }

        function openModal(index) {
          modal.hidden = false;
          modal.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
          loadStory(index);
        }

        function closeModal() {
          if (modal.hidden) return;
          modal.hidden = true;
          modal.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
          if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
          }
        }

        triggers.forEach(function (el) {
          var idx = parseInt(el.getAttribute('data-ic-story-trigger') || '0', 10);
          el.addEventListener('click', function () {
            openModal(idx);
          });
          el.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openModal(idx);
            }
          });
        });

        modal.querySelectorAll('[data-ic-story-close]').forEach(function (el) {
          el.addEventListener('click', closeModal);
        });

        modal.querySelectorAll('[data-ic-story-prev]').forEach(function (el) {
          el.addEventListener('click', function (e) {
            e.stopPropagation();
            if (currentIndex > 0) loadStory(currentIndex - 1);
          });
        });

        modal.querySelectorAll('[data-ic-story-next]').forEach(function (el) {
          el.addEventListener('click', function (e) {
            e.stopPropagation();
            loadStory(currentIndex + 1);
          });
        });

        if (muteBtn) {
          muteBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            isMuted = !isMuted;
            syncMuteIcons();
          });
        }

        if (video) {
          video.addEventListener('timeupdate', function () {
            if (video.duration) {
              updateBars((video.currentTime / video.duration) * 100);
            }
          });
          video.addEventListener('ended', function () {
            loadStory(currentIndex + 1);
          });
        }

        if (viewerCard && video) {
          viewerCard.addEventListener('mousedown', function () { video.pause(); });
          viewerCard.addEventListener('mouseup', function () { video.play().catch(function () {}); });
          viewerCard.addEventListener('touchstart', function () { video.pause(); }, { passive: true });
          viewerCard.addEventListener('touchend', function () { video.play().catch(function () {}); }, { passive: true });
        }

        document.addEventListener('keydown', function (e) {
          if (modal.hidden) return;
          if (e.key === 'Escape') closeModal();
          if (e.key === 'ArrowRight') loadStory(currentIndex + 1);
          if (e.key === 'ArrowLeft' && currentIndex > 0) loadStory(currentIndex - 1);
        });
      });
    },
  };
})(Drupal, once);
