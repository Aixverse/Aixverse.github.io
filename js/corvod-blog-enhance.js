/* Corvod Blog Editorial Enhancements:
 * 1. Safe pjax.loadUrl fallback when PJAX is disabled (so card clicks never throw ReferenceError)
 * 2. Subtle mouse-following spotlight (--mx/--my) on magazine cards
 */
(function () {
  'use strict';

  if (!window.pjax) {
    window.pjax = {
      loadUrl: function (url) {
        if (url) window.location.href = url;
      },
      refresh: function () {}
    };
  }

  function bindCardSpotlight() {
    var root = document.getElementById('recent-posts');
    if (!root || root.dataset.cvSpotlight === '1') return;
    root.dataset.cvSpotlight = '1';
    root.addEventListener('pointermove', function (e) {
      var card = e.target.closest('.recent-post-item');
      if (!card) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCardSpotlight);
  } else {
    bindCardSpotlight();
  }
})();
