/*
 * Splash screen bij eerste bezoek (GSAP CustomEase)
 * Herkomst: code embed (globaal component)
 */
(function () {
  try {
  // Splash screen alleen bij de eerste keer landen in deze sessie (tabblad).
  // Terug navigeren naar de homepage in hetzelfde tabblad → geen splash. Nieuw tabblad → wel.
  (function () {
    try {
      if (sessionStorage.getItem('sm-splash-seen')) document.documentElement.classList.add('sm-splash-skip');
    } catch (e) {}
  })();

  gsap.registerPlugin(CustomEase);
  CustomEase.create("osmo", "M0,0 C0.625,0.05 0,1 1,1");

  function initDroppingCardsLoadingAnimation() {
    const container = document.querySelector("[data-loading-container]");
    if (!container) return;

    // Al gezien in deze sessie: splash direct weghalen en niet afspelen.
    if (document.documentElement.classList.contains("sm-splash-skip")) {
      container.style.display = "none";
      return;
    }
    try { sessionStorage.setItem("sm-splash-seen", "1"); } catch (e) {}

    const cardsList = gsap.utils.toArray(container.querySelectorAll("[data-loading-cards-list]"));
    const cards = gsap.utils.toArray(container.querySelectorAll("[data-loading-card]"));
    const background = container.querySelectorAll("[data-loading-background]");
    const logo = container.querySelectorAll("[data-loading-logo]");
    const header = document.querySelectorAll("[data-loading-header]");

    const scaleDecrease = 0.1;
    const yOffset = -7.5;
    const totalFallStagger = 1.5;
    const deckMoveDuration = 1;
    const rotationPattern = [-10, 10, -15, 10, 20];
    const xPattern = [-5, 7.5, 10, 5, -10];

    const has = (items) => items.length;
    const patternValue = (pattern, index) => pattern[index % pattern.length];

    function getStack(index, total) {
      const reverseIndex = total - 1 - index;
      return {
        scale: 1 - (reverseIndex * scaleDecrease),
        yPercent: reverseIndex * yOffset
      };
    }

    function stackProp(prop, total) {
      return (index) => getStack(index, total)[prop];
    }

    function getFallY(card) {
      const containerRect = container.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      return (containerRect.bottom - cardRect.top) + cardRect.height;
    }

    // Als de animatie klaar is: container weghalen, zodat hij geen klikken meer blokkeert.
    const tl = gsap.timeline({
      onComplete: () => { container.style.display = "none"; }
    });

    if (has(cardsList)) {
      tl.fromTo(cardsList, {
        opacity: 0
      }, {
        opacity: 1,
        duration: 0.3,
      }, 0.5);
    }

    if (has(cards)) {
      tl.fromTo(cards, {
        rotate: 0.001,
        scale: 0.5,
        yPercent: 0,
      }, {
        rotate: 0.001,
        scale: stackProp("scale", cards.length),
        yPercent: stackProp("yPercent", cards.length),
        stagger: -0.05,
        duration: 1.5,
        ease: "elastic.out(1,0.7)",
      }, "<");

      const fallCards = cards.slice().reverse();
      const fallStagger = totalFallStagger / Math.max(cards.length - 1, 1);
      const fallStart = tl.duration();

      fallCards.forEach((card, fallIndex) => {
        const remainingCards = cards.slice(0, cards.indexOf(card));
        const fallTime = fallStart + (fallIndex * fallStagger);

        if (has(remainingCards)) {
          tl.to(remainingCards, {
            scale: stackProp("scale", remainingCards.length),
            yPercent: stackProp("yPercent", remainingCards.length),
            duration: deckMoveDuration,
            ease: "sine.inOut",
          }, fallTime);
        }

        tl.to(card, {
          y: () => getFallY(card),
          xPercent: patternValue(xPattern, fallIndex),
          rotate: patternValue(rotationPattern, fallIndex),
          duration: 0.4,
          ease: "power4.in"
        }, fallTime);
      });
    }

    if (has(background)) {
      tl.to(background, {
        rotate: 0.001,
        yPercent: 100,
        duration: 1.2,
        ease: "osmo",
      }, "-=0.6");
    }

    if (has(header)) {
      tl.from(header, {
        rotate: 0.001,
        yPercent: -25,
        scale: 1.1,
        duration: 1.2,
        ease: "osmo",
      }, "<");
    }

    if (has(logo)) {
      tl.to(logo, {
        rotate: 0.001,
        yPercent: 100,
        opacity: 0,
        duration: 0.8,
        ease: "power4.in"
      }, "<-=1.5");
    }
  }

  // Initialize Dropping Cards Loading Animation
  document.addEventListener('DOMContentLoaded', () => {
    initDroppingCardsLoadingAnimation();
  });

  } catch (e) {
    console.error('[StekMatch] Splash screen bij eerste bezoek (GSAP CustomEase)', e);
  }
})();
