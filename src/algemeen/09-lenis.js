/*
 * Lenis smooth scroll
 * Herkomst: Site settings > Footer code
 */
(function () {
  try {
  // Lenis
  const lenis = new Lenis({
    autoRaf: true,
  });
  } catch (e) {
    console.error('[StekMatch] Lenis smooth scroll', e);
  }
})();
