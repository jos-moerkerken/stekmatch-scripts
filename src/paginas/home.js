/*
 * Pagina /home
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  /* StekMatch home: lid zonder actief plan.
     - Terug van Stripe (checkout afgebroken/mislukt) -> /abonnement
     - Anders: balk onderin met 'Abonnement afronden' */
  (function(){
    var tries=0;
    function go(){
      var ms=window.$memberstackDom;
      if(!ms){ if(tries++<50) setTimeout(go,100); return; }
      ms.getCurrentMember().then(function(r){
        var m=r&&r.data; if(!m) return;
        var ok=(m.planConnections||[]).some(function(p){
          var s=String(p.status||'').toUpperCase();
          return p.active!==false && (s==='ACTIVE'||s==='TRIALING');
        });
        if(ok) return;
        if(/stripe\.com/i.test(document.referrer||'')){ location.replace('/abonnement'); return; }
        var b=document.createElement('div');
        b.setAttribute('role','status');
        b.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:9000;max-width:640px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:14px 18px;border-radius:20px;background:#1D1A16;border:1px solid #4E4A43;color:#FAF6F1;font-size:15px;line-height:1.4;box-shadow:0 12px 32px rgba(0,0,0,.35)';
        b.innerHTML='<span>Je abonnement is nog niet actief.</span><a href="/abonnement" style="display:inline-flex;align-items:center;height:44px;padding:0 22px;border-radius:999px;background:#BD3F12;color:#fff;font-weight:600;text-decoration:none">Abonnement afronden</a>';
        document.body.appendChild(b);
      }).catch(function(){});
    }
    go();
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /home', e);
  }
})();
