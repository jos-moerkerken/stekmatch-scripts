/*
 * StekMatch beetstijl (was stekmatchbeetstijl-1.0.1)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){if(!document.querySelector('[data-sm-app]'))return;
  var c='.sm-hold{opacity:0;visibility:hidden}.sm-swipe{transition:opacity .35s}.sm-btn-round.is-like{position:relative}.sm-beep{animation:smB .075s 4 alternate}@keyframes smB{to{background:#FF6A2B;transform:scale(1.08)}}.sm-beep:before,.sm-beep:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #FF6A2B;pointer-events:none;animation:smW .3s ease-out both}.sm-beep:after{animation-delay:.1s}@keyframes smW{from{opacity:1}to{opacity:0;transform:scale(1.9)}}.sm-bite{position:fixed;left:50%;top:50%;z-index:9999;background:#FAF6F1;color:#302D28;padding:22px 32px;border-radius:20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35);pointer-events:none;animation:smP 1.5s cubic-bezier(.2,.8,.2,1) forwards}.sm-bite strong{display:block;font-size:30px;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:#BD3F12}.sm-bite span{display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:13px;color:#6A655D}.sm-bite svg{width:14px;height:14px;color:#2F7D4F}@keyframes smP{0%{opacity:0;transform:translate(-50%,-42%) scale(.85)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}20%{transform:translate(-50%,-50%)}80%{opacity:1;transform:translate(-50%,-50%)}to{opacity:0;transform:translate(-50%,-56%)}}@keyframes smF{0%,to{opacity:0}10%,85%{opacity:1}}@media (prefers-reduced-motion:reduce){.sm-beep,.sm-beep:before,.sm-beep:after{animation:none}.sm-bite{transform:translate(-50%,-50%);animation:smF 1.5s forwards}}';
  var s=document.createElement('style');s.textContent=c;document.head.appendChild(s)})();
  } catch (e) {
    console.error('[StekMatch] StekMatch beetstijl (was stekmatchbeetstijl-1.0.1)', e);
  }
})();
