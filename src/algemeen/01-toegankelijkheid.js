window.addEventListener('unhandledrejection',function(e){console.error('[SM-debug] '+(e.reason&&e.reason.stack||e.reason))});
/*
 * Lettergrootte-detectie en jaartal in de footer
 * Herkomst: code embed (globaal component)
 */
(function () {
  try {
  // ---- Detect default and mark default font size increase (for accessibility) ----
  (function() {
    function detectFontSizeIncrease() {
      // Get the root font size in pixels
      const rootFontSize = parseFloat(
        getComputedStyle(document.documentElement).fontSize
      );
      // Default is typically 16px
      const defaultSize = 16;
      const multiplier = rootFontSize / defaultSize;
      // Add or remove class based on multiplier
      if (multiplier >= 2) {
        document.body.classList.add('font-size-increased');
      } else {
        document.body.classList.remove('font-size-increased');
      }
    }
    // Run on load
    detectFontSizeIncrease();
    // Watch for changes (when user adjusts font size)
    const observer = new ResizeObserver(() => {
      detectFontSizeIncrease();
    });
    observer.observe(document.documentElement);
  })();

  // ---- Update foot year to current year ----
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('[data-footer-year]').forEach(el => {
      el.textContent = new Date().getFullYear();
    });
  });
  } catch (e) {
    console.error('[StekMatch] Lettergrootte-detectie en jaartal in de footer', e);
  }
})();
