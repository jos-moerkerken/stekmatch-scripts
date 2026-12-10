/*
 * StekMatch conversie (was stekmatchconversie-1.0.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var L=localStorage,dl=window.dataLayer=window.dataLayer||[],H=36e5;
  function g(k){try{return +L.getItem(k)||0}catch(x){return 0}}
  function s(k,v){try{v?L.setItem(k,String(v)):L.removeItem(k)}catch(x){}}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ms-modal="signup"],[data-ms-price\\:add],[data-ms-price\\:update]');if(!t)return;
  if(t.matches('[data-ms-modal="signup"]'))s('smSignup',Date.now());
  if(t.matches('[data-ms-price\\:add],[data-ms-price\\:update]'))s('smCheckout',Date.now());},true);
  function run(ms){ms.getCurrentMember().then(function(r){var m=r&&r.data;if(!m)return;var now=Date.now(),a=g('smSignup'),c=g('smCheckout');
  if(a){s('smSignup');if(now-a<H)dl.push({event:'sign_up',method:'memberstack'});}
  var act=(m.planConnections||[]).some(function(p){return /ACTIVE|TRIALING/.test(p.status)});
  if(c&&act){s('smCheckout');if(now-c<24*H){dl.push({ecommerce:null});dl.push({event:'purchase',ecommerce:{transaction_id:m.id+'-'+c,value:19.95,currency:'EUR',items:[{item_id:'jaarlijks',item_name:'StekMatch jaarabonnement',price:19.95,quantity:1}]}});}}
  }).catch(function(){});}
  var n=0;(function w(){var ms=window.$memberstackDom;if(ms){run(ms);if(ms.onAuthChange)ms.onAuthChange(function(){run(ms)});}else if(n++<40)setTimeout(w,250);})();})();
  } catch (e) {
    console.error('[StekMatch] StekMatch conversie (was stekmatchconversie-1.0.0)', e);
  }
})();
