/*
 * StekMatch beetactie (was stekmatchbeetactie-1.0.1)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var R=document.querySelector('[data-sm-app]');if(!R)return;var A,W=0;
  function beep(){try{A=A||new(window.AudioContext||window.webkitAudioContext)();if(A.state=='suspended')A.resume();var n=A.currentTime;[0,.12,.24].forEach(function(t){var o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=2250;g.gain.setValueAtTime(0,n+t);g.gain.linearRampToValueAtTime(.12,n+t+.008);g.gain.setValueAtTime(.12,n+t+.07);g.gain.linearRampToValueAtTime(0,n+t+.085);o.connect(g);g.connect(A.destination);o.start(n+t);o.stop(n+t+.09)})}catch(e){}}
  function bite(){W=Date.now()+1500;var b=document.querySelector('.sm-btn-round.is-like');if(b){b.classList.remove('sm-beep');void b.offsetWidth;b.classList.add('sm-beep')}beep();if(navigator.vibrate)navigator.vibrate([40,50,40,50,40]);
  var t=document.createElement('div');t.className='sm-bite';t.setAttribute('role','status');t.innerHTML='<strong>We hebben beet!</strong><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>Opgeslagen bij favorieten</span>';document.body.appendChild(t);setTimeout(function(){t.remove()},1500)}
  function busy(e){if(Date.now()<W&&(e.type=='click'?e.target.closest('[data-act=like],[data-act=nope]'):/^Arrow(Left|Right)$/.test(e.key))){e.preventDefault();e.stopPropagation()}}
  document.addEventListener('click',busy,true);document.addEventListener('keydown',busy,true);
  new MutationObserver(function(m){m.forEach(function(r){r.addedNodes.forEach(function(n){var d=W-Date.now();if(d>0&&n.classList&&n.classList.contains('sm-wrap')){n.classList.add('sm-hold');setTimeout(function(){n.classList.remove('sm-hold')},d)}})})}).observe(R,{childList:true});
  new MutationObserver(function(m){m.forEach(function(r){r.addedNodes.forEach(function(n){if(n.classList&&n.classList.contains('sm-toast')&&/ bewaard$/.test(n.textContent)){n.remove();bite()}})})}).observe(document.body,{childList:true})})();
  } catch (e) {
    console.error('[StekMatch] StekMatch beetactie (was stekmatchbeetactie-1.0.1)', e);
  }
})();
