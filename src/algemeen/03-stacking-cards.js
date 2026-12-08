/*
 * Stacking sticky cards (GSAP ScrollTrigger)
 * Herkomst: code embed (globaal component)
 */
(function () {
  try {
  gsap.registerPlugin(ScrollTrigger);

  function initStackingStickyCardsBounce() {
    const sections = document.querySelectorAll('[data-stacking-cards-init]');
    if (!sections.length) return;

    const tier = getCurrentViewportTier();
    window.viewportTier = tier;

    ScrollTrigger.getAll().forEach((trigger) => {
      if (trigger.vars?.id?.startsWith('stacking-')) trigger.kill();
    });

    sections.forEach((section) => {
      section.querySelectorAll('[data-stacking-card-target]').forEach((target) => {
        gsap.killTweensOf(target);
        gsap.set(target, { clearProps: 'all' });
      });
    });

    sections.forEach((section, sectionIndex) => {
      const breakpoint = tier === 'desktop' ? 'desktop' : tier === 'tablet' ? 'tablet' : 'mobile';
      const enabledKey = `stackingCards${breakpoint.charAt(0).toUpperCase() + breakpoint.slice(1)}`;

      if (section.dataset[enabledKey] !== 'true') return;

      const cards = Array.from(section.querySelectorAll('[data-stacking-card]'));
      if (!cards.length) return;

      const stickyTop = parseFloat(getComputedStyle(cards[0]).top) || 0;
      const attrBase = `data-stacking-cards-${breakpoint}`;

      const rotateValues = parseValues(section, `${attrBase}-rotate`, [0, 4, -4], true);
      const xValues = parseValues(section, `${attrBase}-x`, ['0em']);
      const yValues = parseValues(section, `${attrBase}-y`, ['0em']);

      cards.forEach((card, index) => {
        const target = card.querySelector('[data-stacking-card-target]');
        if (!target) return;

        gsap.set(target, {
          rotate: 0,
          x: 0,
          y: 0,
          scale: 1,
          zIndex: cards.length - index
        });

        gsap.to(target, {
          rotate: rotateValues[index % rotateValues.length],
          x: xValues[index % xValues.length],
          y: yValues[index % yValues.length],
          ease: 'power1.in',
          overwrite: 'auto',
          scrollTrigger: {
            id: `stacking-rotate-${sectionIndex}-${index}`,
            trigger: card,
            start: 'top 75%',
            end: `top-=${stickyTop} top`,
            scrub: true
          }
        });

        ScrollTrigger.create({
          id: `stacking-bounce-${sectionIndex}-${index}`,
          trigger: card,
          start: `top-=${stickyTop} top`,
          onEnter: () => pulseElement(target)
        });
      });
    });

    ScrollTrigger.refresh();

    if (!window._hasStackingResizeListener) {
      let lastTier = tier;

      window.addEventListener('resize', debounceOnWidthChange(() => {
        const nextTier = getCurrentViewportTier();

        if (lastTier !== nextTier) initStackingStickyCardsBounce();

        lastTier = nextTier;
        window.viewportTier = nextTier;
      }, 250));

      window._hasStackingResizeListener = true;
    }

    function parseValues(section, attr, fallback, numbers = false) {
      const raw = section.getAttribute(attr);
      if (!raw) return fallback;

      const values = raw
        .split(',')
        .map((value) => {
          value = value.trim();
          return numbers ? parseFloat(value) : value;
        })
        .filter((value) => numbers ? !isNaN(value) : value);

      return values.length ? values : fallback;
    }

    // Helper: Get Current Viewport Tier
    function getCurrentViewportTier() {
      const width = window.innerWidth;

      if (width <= 479) return 'mobile-portrait';
      if (width <= 767) return 'mobile-landscape';
      if (width <= 991) return 'tablet';
      return 'desktop';
    }

    // Helper: Pulse pulse (Bounce Animation)
    function pulseElement(target) {
      const width = target.offsetWidth;
      const height = target.offsetHeight;
      const stretchPx = 1.5 * parseFloat(getComputedStyle(target).fontSize);

      gsap.timeline()
        .to(target, {
          scaleX: (width + stretchPx) / width,
          scaleY: (height - stretchPx * 0.33) / height,
          duration: 0.1,
          ease: 'power1.out'
        })
        .to(target, {
          scaleX: 1,
          scaleY: 1,
          duration: 1,
          ease: 'elastic.out(1, 0.3)'
        });
    }
  }

  // Debouncer: For resizing the window
  function debounceOnWidthChange(fn, ms) {
    let last = innerWidth;
    let timer;

    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (innerWidth !== last) {
          last = innerWidth;
          fn.apply(this, args);
        }
      }, ms);
    };
  }

  // Initialize Stacking Sticky Cards (Bounce)
  document.addEventListener('DOMContentLoaded', function () {
    initStackingStickyCardsBounce();
  });

  } catch (e) {
    console.error('[StekMatch] Stacking sticky cards (GSAP ScrollTrigger)', e);
  }
})();
