/*
 * StekMatch vergunning (was stekmatchvergunning-1.2.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var r=document.querySelector('[data-sm-app]');if(!r)return;
  var D={'05':'Hautes-Alpes','07':'Ardèche','39':'Jura','48':'Lozère','73':'Savoie','74':'Haute-Savoie'},T='Interfederale vispas geldt hier niet';

  function nr(t){var m=/\(([0-9][0-9AB])\)/.exec(t||'');return m&&D[m[1]]?m[1]:null}
  function put(h,ref,t){if(!h||h.querySelector('.sm-ivw'))return;var n=nr(t);if(!n)return;var e=document.createElement('div');e.className='sm-ivw';e.setAttribute('role','note');e.innerHTML='<i>⚠</i><div><b>'+T+'</b>'+D[n]+' ('+n+') doet niet mee aan de réciprocité. Je hebt een vispas van dit departement of van de plaatselijke AAPPMA nodig.</div>';h.insertBefore(e,ref?ref.nextSibling:h.firstChild)}
  function run(){r.querySelectorAll('.sm-pill').forEach(function(p){var c=p.closest('.sm-photo'),b=c&&c.parentNode.querySelector('.sm-body');put(b,b&&b.querySelector('.sm-intro'),p.textContent)});
  r.querySelectorAll('.sm-tile').forEach(function(t){var d=t.querySelector('dl'),p=t.querySelector('.sm-tpill');put(p?t.querySelector('.sm-tbody'):t,d,p?p.textContent:d&&d.querySelector('dd').textContent)});
  r.querySelectorAll('.sm-table tbody tr').forEach(function(tr){var h=tr.querySelector('th');if(!h||h.textContent!=='Departement')return;tr.querySelectorAll('td').forEach(function(td){if(!td.querySelector('.sm-ivt')&&nr(td.textContent)){var x=document.createElement('span');x.className='sm-ivt';x.textContent='⚠ '+T;td.appendChild(x)}})});
  document.querySelectorAll('.sm-sheet-in').forEach(function(i){var p=i.querySelector('h3+p');put(i,p,p&&p.textContent)})}
  run();new MutationObserver(run).observe(r,{childList:true,subtree:true});new MutationObserver(run).observe(document.body,{childList:true})})();
  } catch (e) {
    console.error('[StekMatch] StekMatch vergunning (was stekmatchvergunning-1.2.0)', e);
  }
})();
