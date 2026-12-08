/*
 * Mask text scroll reveal (GSAP SplitText)
 * Herkomst: code embed (globaal component)
 */
(function () {
  try {
  const splitConfig = {
    lines: { duration: 0.8, stagger: 0.08 },
    words: { duration: 0.6, stagger: 0.06 },
    chars: { duration: 0.4, stagger: 0.01 }
  }

  function initMaskTextScrollReveal() {
    document.querySelectorAll('[data-split="heading"]').forEach(heading => {
      // Find the split type, the default is 'lines'
      const type = heading.dataset.splitReveal || 'lines'
      const typesToSplit =
        type === 'lines' ? ['lines'] :
        type === 'words' ? ['lines','words'] :
        ['lines','words','chars']

      // Split the text
      SplitText.create(heading, {
        type: typesToSplit.join(', '), // split into required elements
        mask: 'lines', // wrap each line in an overflow:hidden div
        autoSplit: true,
        linesClass: 'line',
        wordsClass: 'word',
        charsClass: 'letter',
        onSplit: function(instance) {
          const targets = instance[type] // Register animation targets
          const config = splitConfig[type] // Find matching duration and stagger from our splitConfig

          return gsap.from(targets, {
            yPercent: 120,
            duration: config.duration,
            stagger: config.stagger,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: heading,
              start: 'clamp(top 80%)',
              once: true
            }
          });
        }
      })
    })

  }

  document.addEventListener('DOMContentLoaded', () => {
    initMaskTextScrollReveal()
  });

  } catch (e) {
    console.error('[StekMatch] Mask text scroll reveal (GSAP SplitText)', e);
  }
})();
