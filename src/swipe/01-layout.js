/*
 * StekMatch layout (was stekmatchlayout-1.0.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var R=document.querySelector('[data-sm-app=swipe]');if(!R)return;
  var s=document.createElement('style');s.textContent='.sm-app{--barh:72px}.sm-app .sm-bar{padding:12px 20px}.sm-hint{display:none}.sm-app .sm-bar-in{justify-content:flex-start}.sm-bar .sm-links{flex-wrap:nowrap}.sm-swipe>.sm-actions{align-self:center}@media (max-width:859px){.sm-app{--barh:64px}.sm-app .sm-bar{padding:8px 16px}.sm-bar .sm-links{gap:8px}}';document.head.appendChild(s);
  function fix(){var w=R.querySelector('.sm-swipe'),b=R.querySelector('.sm-bar-in');if(!w||!b)return;var a=b.querySelector('.sm-actions'),st=w.querySelector('.sm-stage'),l=w.querySelector('.sm-links');if(a&&st)st.after(a);if(l&&!l.closest('.sm-empty')){var p=l.parentNode;b.appendChild(l);if(p!==w&&!p.children.length)p.remove()}}
  fix();new MutationObserver(fix).observe(R,{childList:true})})();
  } catch (e) {
    console.error('[StekMatch] StekMatch layout (was stekmatchlayout-1.0.0)', e);
  }
})();
