/*
 * StekMatch drukte (was stekmatchdrukte-1.0.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var A=document.querySelector('[data-sm-app="swipe"]');if(!A)return;
  var T={'zeer hoog':'Zeer populair bij karpervissers','hoog':'Populair bij karpervissers','middel':'Redelijk bekend bij karpervissers','laag':'Rustig, weinig bekend','zeer laag':'Rustig, nauwelijks bekend'};
  var I='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#BD3F12" d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>';
  function D(){var X=window.SMX,M=window.SMM;if(!X||!M)return;var s=X.state,w=s.deck&&s.deck[s.idx],u=A.querySelector('.sm-facts');if(!w||!u||u.querySelector('.sm-druk'))return;var x=M[w.id],t=x&&T[x.d];if(!t)return;
  var l=document.createElement('li');l.className='sm-druk';l.innerHTML=I+'<span>'+t+'</span>';u.insertBefore(l,u.children[3]||null)}
  document.addEventListener('smm',D);new MutationObserver(D).observe(A,{childList:true,subtree:true});})();
  } catch (e) {
    console.error('[StekMatch] StekMatch drukte (was stekmatchdrukte-1.0.0)', e);
  }
})();
