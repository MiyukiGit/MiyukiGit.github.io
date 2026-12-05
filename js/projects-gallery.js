(function () {
  'use strict';

  function initProjectsGallery() {
    var section = document.getElementById('projects');
    var pin = section ? section.querySelector('.projects-pin') : null;
    var track = document.getElementById('projects-track');
    var viewport = document.getElementById('projects-viewport');

    if (!section || !pin || !track || !viewport) return;
    // If GSAP isn't available, keep the native horizontal scroll fallback.
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      viewport.style.overflowX = 'auto';
      return;
    }

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobileQuery = window.matchMedia('(max-width: 768px)');

    gsap.registerPlugin(ScrollTrigger);

    var st = null;

    function getDistance() {
      // Total horizontal overflow to travel
      return Math.max(0, track.scrollWidth - viewport.clientWidth);
    }

    function clearPin() {
      if (st) {
        st.kill();
        st = null;
      }
      gsap.set(track, { clearProps: 'transform' });
    }

    function shouldEnable() {
      if (reduceMotion) return false;
      if (mobileQuery.matches) return false; // mobile uses vertical stacked layout
      return getDistance() > 10;
    }

    function build() {
      clearPin();

      if (!shouldEnable()) {
        // Native layout/scroll fallback (mobile, reduced motion, or no overflow)
        ScrollTrigger.refresh();
        return;
      }

      var distance = getDistance();
      var tween = gsap.to(track, {
        x: -distance,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: pin,
          start: 'top top',
          end: function () { return '+=' + getDistance(); },
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      st = tween.scrollTrigger;
    }

    function safeInit(attempt) {
      attempt = attempt || 0;

      // Safety check: wait for layout widths to settle before pin math.
      // (Mirrors the requested useLayoutEffect delay/safety-check pattern.)
      if (!mobileQuery.matches && !reduceMotion && getDistance() < 10 && attempt < 12) {
        setTimeout(function () {
          safeInit(attempt + 1);
        }, 60);
        return;
      }

      build();
      requestAnimationFrame(function () {
        ScrollTrigger.refresh();
      });
    }

    // Initial init: DOM ready + double-rAF + delay for stable measurements.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        setTimeout(function () {
          safeInit(0);
        }, 80);
      });
    });

    // Recalculate after all assets (images/fonts) finish loading.
    window.addEventListener('load', function () {
      setTimeout(function () {
        build();
        ScrollTrigger.refresh();
      }, 120);
    });

    // Refresh on resize (debounced). Rebuild so mobile/desktop switches cleanly.
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        build();
        ScrollTrigger.refresh();
      }, 150);
    });

    // Also react to breakpoint changes directly.
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', function () {
        build();
        ScrollTrigger.refresh();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectsGallery);
  } else {
    initProjectsGallery();
  }
})();
