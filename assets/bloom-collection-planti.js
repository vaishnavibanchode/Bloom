/**
 * Bloom Planti Collection Page Animations
 * - Staggered scroll-reveal cascade on collection header, switcher pills,
 *   product cards, promo banner, and collection showcase cards
 * - Re-observes dynamically replaced nodes after AJAX filter/sort updates
 */
(function () {
  'use strict';

  function revealElements(root) {
    const scope = root || document;
    const targets = Array.from(
      scope.querySelectorAll(
        '.bloom-collection-heading .heading-content > *, .bloom-collection-switcher__pill, .bloom-collection-planti #product-grid > .grid__item, .bloom-cp-collections-showcase__card, .sec__collections-list .collection-item, .bloom-cp-anim'
      )
    );

    if (!targets.length) return;

    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    targets.forEach(function (el, idx) {
      if (el.dataset.bloomAnimated === 'true') return;
      el.classList.add('bloom-cp-reveal');
      el.style.setProperty('--cp-delay', (idx % 6) * 55 + 'ms');

      if (reduceMotion || !('IntersectionObserver' in window)) {
        el.classList.add('is-revealed');
        el.dataset.bloomAnimated = 'true';
      }
    });

    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            entry.target.dataset.bloomAnimated = 'true';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );

    targets.forEach(function (el) {
      if (el.dataset.bloomAnimated !== 'true') {
        observer.observe(el);
      }
    });
  }

  function initCollectionAnimations() {
    revealElements(document);

    // Watch AJAX facet/sort updates in Shopify collection grid
    const gridContainer = document.getElementById('productgridcontainer');
    if (gridContainer && 'MutationObserver' in window) {
      const mo = new MutationObserver(function () {
        revealElements(gridContainer);
      });
      mo.observe(gridContainer, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCollectionAnimations);
  } else {
    initCollectionAnimations();
  }

  document.addEventListener('shopify:section:load', function (e) {
    revealElements(e.target);
  });
})();
