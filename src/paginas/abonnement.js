/*
 * Pagina /abonnement
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  /* StekMatch /abonnement: leden met een actief plan door naar swipen.
     Lusbeveiliging: geeft hun plan geen toegang (Memberstack stuurt terug), dan blijven ze hier. */
  (function(){
    var K='sm-abo-redirect', tries=0;
    function go(){
      var ms=window.$memberstackDom;
      if(!ms){ if(tries++<50) setTimeout(go,100); return; }
      ms.getCurrentMember().then(function(r){
        var m=r&&r.data; if(!m) return;
        var ok=(m.planConnections||[]).some(function(p){
          var s=String(p.status||'').toUpperCase();
          return p.active!==false && (s==='ACTIVE'||s==='TRIALING');
        });
        if(!ok) return;
        var last=0; try{ last=+sessionStorage.getItem(K)||0; }catch(e){}
        if(Date.now()-last<15000) return;
        try{ sessionStorage.setItem(K,String(Date.now())); }catch(e){}
        location.replace('/vind-een-stek');
      }).catch(function(){});
    }
    go();
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /abonnement', e);
  }
})();
