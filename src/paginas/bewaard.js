/*
 * Pagina /bewaard (1/3)
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  (function () {
  var PIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.7a6 6 0 0 0-6 6c0 4.5 6 10.6 6 10.6s6-6.1 6-10.6a6 6 0 0 0-6-6zm0 8.4a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8z"/></svg>';
  var DL = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M9.2 2.5h1.6v8.3l3-3 1.1 1.1L10 13.8 5.1 8.9l1.1-1.1 3 3V2.5zM3.3 15.8h13.4v1.7H3.3z"/></svg>';
  function X() { return window.SMX; }
  function gmUrl(w) {
    var q = w.exact ? w.lat.toFixed(6) + ',' + w.lng.toFixed(6) : [w.naam.split(/\s+[–-]\s+/)[0].replace(/\(.*?\)/g, '').trim(), w.plaats, 'France'].filter(Boolean).join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }
  function night(w) { var x = X(), m = w.maanden; if (w.nacht === false) return 'Geen nacht' + (x.seasonText && x.seasonText(w) ? ' · ' + x.esc(x.seasonText(w).replace('Visseizoen: ', '')) : ''); return !m.length ? '<span class="dim">Nacht onbekend</span>' : m.length === 12 ? 'Nacht: hele jaar' : 'Nacht: ' + x.esc(x.monthsText(m)); }
  function size(w) { var x = X(); return (w.type === 'kanaal' || w.type === 'rivier') ? 'Stromend water' : w.ha != null ? x.fmt(w.ha) + ' ha' : '<span class="dim">Opp. onbekend</span>'; }
  function tile(w) {
    var x = X(), e = x.esc, IC = x.IC;
    var a = document.createElement('article');
    a.className = 'sm-tile sm-tile2';
    var f = [
      ['Type water', IC.water, e(x.TYPE_LABEL[w.type] || w.type || 'Water')],
      ['Afstand', IC.car, w.km != null ? '≈ ' + Math.round(w.km) + ' km' : '<span class="dim">Afstand onbekend</span>'],
      ['Oppervlak', IC.size, size(w)],
      ['Nachtvissen', IC.moon, night(w)]
    ].map(function (r) { return '<div><dt>' + r[1] + '<span class="sm-sr">' + r[0] + '</span></dt><dd>' + r[2] + '</dd></div>'; }).join('');
    a.innerHTML =
      '<div class="sm-tph" style="background:' + x.topo(w.id) + '"><div class="sm-timgs"></div>' +
      '<span class="sm-tpill">' + e(w.dep) + ' (' + e(w.nr) + ')</span>' +
      '<button type="button" class="sm-tdel" data-act="remove" data-id="' + e(w.id) + '" aria-label="' + e(w.naam) + ' verwijderen uit bewaard" title="Verwijderen uit bewaard">' + IC.heart + '</button>' +
      '<button type="button" class="sm-tnav prev" aria-label="Vorige foto" hidden>' + IC.chevL + '</button><button type="button" class="sm-tnav next" aria-label="Volgende foto" hidden>' + IC.chevR + '</button>' +
      '<div class="sm-tdots"></div><a class="sm-tcredit" target="_blank" rel="noopener" hidden></a></div>' +
      '<div class="sm-tbody"><h3>' + e(w.naam) + '</h3><dl class="sm-tf">' + f + '</dl>' +
      '<div class="sm-tile-actions" style="margin-top:auto"><button type="button" class="sm-more" data-act="more" data-id="' + e(w.id) + '">Meer info</button>' +
      '<a class="sm-tgo" href="' + gmUrl(w) + '" target="_blank" rel="noopener" title="' + (w.exact ? 'Open de ligging in Google Maps en tik op Opslaan' : 'Ligging niet exact bekend: Google Maps zoekt op naam en plaats') + '">' + PIN + 'Google Maps</a></div></div>';
    return a;
  }
  function photos(a, w) {
    var x = X(), box = a.querySelector('.sm-timgs'), dots = a.querySelector('.sm-tdots'), cr = a.querySelector('.sm-tcredit'), cur = 0, list = [];
    function show(i) {
      if (!list.length) return;
      cur = (i + list.length) % list.length;
      var p = list[cur], img = box.children[cur];
      if (p.src && !img.src) img.src = p.src;
      [].forEach.call(box.children, function (m, k) { m.classList.toggle('on', k === cur); });
      [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
      cr.hidden = !(p.author || p.aerial); cr.textContent = p.aerial ? '© IGN – luchtfoto' + (w.approx ? ' · ligging bij benadering' : '') : (p.author ? '© ' + p.author : ''); cr.href = p.link || '#';
    }
    a.querySelector('.prev').addEventListener('click', function () { show(cur - 1); });
    a.querySelector('.next').addEventListener('click', function () { show(cur + 1); });
    x.getPhotos(w).then(function (ph) {
      list = ph || [];
      list.forEach(function (p, i) {
        if (p.sfeer) { box.appendChild(x.noPhoto()); return; }
        var img = document.createElement('img'); img.alt = i === 0 ? 'Foto bij ' + w.naam : ''; img.decoding = 'async';
        img.onerror = function () { img.remove(); list.splice(list.indexOf(p), 1); if (cur >= list.length) cur = 0; dots.innerHTML = list.length > 1 ? list.map(function () { return '<i></i>'; }).join('') : ''; if (!list.length) { box.appendChild(x.noPhoto()); list.push({ sfeer: true }); cr.hidden = true; } show(cur); };
        box.appendChild(img);
      });
      if (list.length > 1) { dots.innerHTML = list.map(function () { return '<i></i>'; }).join(''); a.querySelectorAll('.sm-tnav').forEach(function (b) { b.hidden = false; }); }
      show(0);
    });
  }
  function kml(list) {
    var x = X(), e = x.esc;
    var cd = function (s) { return String(s).replace(/]]>/g, ']]&gt;'); };
    var pm = list.map(function (w) {
      var d = [e(w.dep) + ' (' + e(w.nr) + ') · ' + e(x.TYPE_LABEL[w.type] || w.type || ''), w.ha != null ? x.fmt(w.ha) + ' ha' : '', w.nacht === false ? 'Geen nachtvissen (alleen overdag)' : w.maanden.length ? 'Nachtvissen: ' + e(x.monthsText(w.maanden)) : '', w.exact ? '' : 'Let op: ligging bij benadering (centrum van ' + e(w.plaats || 'de plaats') + ').', w.federatie ? '<a href="' + e(w.federatie) + '">Federatie</a>' : ''].filter(Boolean).join('<br>');
      return '<Placemark><name>' + e(w.naam) + '</name><description><![CDATA[' + cd(d) + ']]></description><Point><coordinates>' + w.lng.toFixed(6) + ',' + w.lat.toFixed(6) + ',0</coordinates></Point></Placemark>';
    }).join('');
    var xml = '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>StekMatch – bewaarde stekken</name>' + pm + '</Document></kml>';
    var u = URL.createObjectURL(new Blob([xml], { type: 'application/vnd.google-earth.kml+xml' }));
    var l = document.createElement('a'); l.href = u; l.download = 'StekMatch-bewaarde-stekken.kml'; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  }
  window.SMTiles = function (list) {
    var out = document.createElement('div');
    out.style.cssText = 'display:flex;flex-direction:column;gap:16px';
    var bar = document.createElement('div');
    bar.className = 'sm-mapsbar';
    bar.innerHTML = '<details class="sm-mapshelp"><summary>Je stekken in Google Maps zetten</summary><ol>' +
      '<li><b>Eén water:</b> klik op een kaart op <b>Google Maps</b> en tik daar op <b>Opslaan</b> om het aan een eigen lijst toe te voegen (bijv. "StekMatch").</li>' +
      '<li><b>Alles tegelijk:</b> download het bestand hieronder, ga naar <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener">Google My Maps</a>, kies <b>Nieuwe kaart maken</b> → <b>Importeren</b> en selecteer het bestand. De kaart staat daarna ook in de Google Maps-app bij je opgeslagen kaarten.</li>' +
      '<li>Wateren zonder exacte ligging krijgen de pin in het centrum van de plaats; dat staat er dan bij.</li></ol>' +
      '<button type="button" class="sm-mapsbtn">' + DL + 'Download ' + list.length + (list.length === 1 ? ' water' : ' wateren') + ' (KML)</button></details>';
    bar.querySelector('.sm-mapsbtn').addEventListener('click', function () { kml(list); });
    var grid = document.createElement('div');
    grid.className = 'sm-grid sm-grid2';
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (t) { if (t.isIntersecting) { io.unobserve(t.target); photos(t.target, t.target._w); } });
    }, { rootMargin: '300px' }) : null;
    list.forEach(function (w) { var a = tile(w); a._w = w; grid.appendChild(a); if (io) io.observe(a); else photos(a, w); });
    out.appendChild(bar); out.appendChild(grid);
    return out;
  };
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (1/3)', e);
  }
})();

/*
 * Pagina /bewaard (2/3)
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  (function () {
  var TY = { vangst: 'Vangst', drone: 'Dronebeelden', wedstrijd: 'Wedstrijd', nieuws: 'Nieuws', uitzetting: 'Uitzetting', verslag: 'Verslag' };
  var Y = new Date().getFullYear();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function yt(u) { var m = /(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})/.exec(u); return m ? m[1] : null; }
  function host(u) { try { var h = new URL(u).hostname.replace(/^www\./, ''); return /youtube\.com$|youtu\.be$/.test(h) ? 'YouTube' : h; } catch (e) { return ''; } }
  function isNews(a) { return a.t === 'nieuws' && a.j && a.j >= Y - 2; }
  // Max. 3: recent nieuws bovenaan, dan nieuwste eerst; ouder dan 8 jaar alleen als er niets anders is.
  function pick(id) {
    var x = window.SMM && window.SMM[id];
    if (!x || !x.m.length) return [];
    var all = x.m.slice().sort(function (a, b) { return (isNews(b) - isNews(a)) || (b.j - a.j); });
    var fresh = all.filter(function (a) { return !a.j || a.j >= Y - 8; });
    return (fresh.length ? fresh : all).slice(0, 3);
  }
  function label(list) {
    var v = list.filter(function (a) { return yt(a.u); }).length;
    if (v) return '<b>▶</b>' + v + (v === 1 ? ' video' : " video's");
    return list.length + (list.length === 1 ? ' verslag' : ' verslagen');
  }
  function deco(a) {
    var w = a._w; if (!w || a.querySelector('.sm-tvid')) return;
    var list = pick(w.id); if (!list.length) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sm-tvid'; b.setAttribute('data-act', 'more'); b.setAttribute('data-id', w.id);
    b.title = 'Bekijk beelden en verslagen in Meer info';
    b.innerHTML = label(list);
    var ph = a.querySelector('.sm-tph'); if (ph) ph.appendChild(b);
  }
  function decoAll() { [].forEach.call(document.querySelectorAll('.sm-tile2'), deco); }
  function block(id) {
    var list = pick(id); if (!list.length) return null;
    var d = document.createElement('div');
    d.className = 'sm-media';
    d.innerHTML = '<p class="sm-lbl">Beelden &amp; verslagen</p>' + list.map(function (a) {
      var v = yt(a.u), n = isNews(a), t = (n ? '⚠ ' : '') + (TY[a.t] || 'Video') + (a.j ? ' · ' + a.j : '');
      var sub = host(a.u) + (n ? ' · actueel bericht over dit water' : '');
      var th = v ? '<span class="th" style="background-image:url(https://i.ytimg.com/vi/' + v + '/mqdefault.jpg)"><i>▶</i></span>' : '<span class="th">' + esc(host(a.u) || 'Link') + '</span>';
      return '<a class="sm-mi' + (n ? ' is-news' : '') + '" href="' + esc(a.u) + '" target="_blank" rel="noopener">' + th + '<span><strong>' + esc(t) + '</strong><small>' + esc(sub) + ' ↗</small></span></a>';
    }).join('') + '<p class="sm-mnote">Gevonden op YouTube en andere sites; niet gemaakt door StekMatch. Jaartal bij benadering.</p>';
    return d;
  }
  var lastId = null;
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-act="more"]'); if (t) lastId = t.getAttribute('data-id'); }, true);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
      if (n.nodeType !== 1 || !n.classList.contains('sm-sheet') || !lastId) return;
      var inner = n.querySelector('.sm-sheet-in'), b = inner && block(lastId); if (!b) return;
      var lbl = inner.querySelector('.sm-lbl'), at = lbl ? lbl.parentNode : null;
      inner.insertBefore(b, at && at.parentNode === inner ? at : inner.querySelector('.sm-btn'));
    }); });
  }).observe(document.body, { childList: true });
  var root = document.querySelector('[data-sm-app="bewaard"]');
  if (root) new MutationObserver(decoAll).observe(root, { childList: true, subtree: true });
  document.addEventListener('smm', decoAll);
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (2/3)', e);
  }
})();

/*
 * Pagina /bewaard (3/3)
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  (function () {
  if (!document.querySelector('[data-sm-app="bewaard"]')) return;
  var XI = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5.3 4.1 10 8.8l4.7-4.7 1.2 1.2-4.7 4.7 4.7 4.7-1.2 1.2-4.7-4.7-4.7 4.7-1.2-1.2 4.7-4.7-4.7-4.7z"/></svg>';
  function layout(inner) {
    if (inner.getAttribute('data-l')) return;
    inner.setAttribute('data-l', '1');
    var h = inner.querySelector('h3'), meta = h && h.nextElementSibling;
    var grid = document.createElement('div'), L = document.createElement('div'), R = document.createElement('div'), links = document.createElement('div');
    grid.className = 'sm-dgrid'; L.className = R.className = 'sm-dcol'; links.className = 'sm-dlinks';
    var note = null;
    [].slice.call(inner.children).forEach(function (c) {
      if (c === h || c === meta || c.classList.contains('sm-ivw')) return;
      if (c.tagName === 'BUTTON') { c.classList.add('sm-dx'); c.innerHTML = XI; c.setAttribute('aria-label', 'Sluiten'); c.title = 'Sluiten'; return; }
      if (c.classList.contains('sm-media')) { R.insertBefore(c, R.firstChild); return; }
      if (c.tagName === 'A') { links.appendChild(c); return; }
      if (c.tagName === 'P' && c.querySelector('strong') && /^\s*⚠/.test(c.textContent)) { c.className = 'sm-dwarn'; L.appendChild(c); return; }
      if (c.tagName === 'P' && /arrêté|Regels veranderen/.test(c.textContent)) { note = c; c.className = 'sm-dnote'; c.removeAttribute('style'); return; }
      if (c.tagName === 'DIV' && c.querySelector('.sm-lbl')) c.classList.add('sm-dsec');
      L.appendChild(c);
    });
    if (links.children.length) R.appendChild(links);
    if (note) R.appendChild(note);
    grid.appendChild(L); grid.appendChild(R);
    inner.appendChild(grid);
    inner.scrollTop = 0;
    var x = inner.querySelector('.sm-dx'); if (x) x.focus({ preventScroll: true });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
      if (n.nodeType === 1 && n.classList.contains('sm-sheet')) { var i = n.querySelector('.sm-sheet-in'); if (i) layout(i); }
    }); });
  }).observe(document.body, { childList: true });
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (3/3)', e);
  }
})();


/*
 * Pagina /bewaard (4) – filters (modal), sorteren en compacte tegels (11-12-2026)
 * Wordt aangeroepen vanuit renderSaved() in swipe-app.js via window.SMFilter.
 */
(function () {
  try {
  var KEY = 'sm-bewaard-filters';
  var F = { q: '', deps: [], nacht: 'alle', ha: 'alle', sort: 'afstand' };
  try { var st = JSON.parse(localStorage.getItem(KEY) || 'null'); if (st) for (var k in F) if (st[k] != null) F[k] = st[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) {} }
  var ALL = [], modal = null, lastFocus = null;
  var SORTS = [['afstand', 'Afstand'], ['grootte', 'Grootte'], ['recent', 'Laatst bewaard'], ['az', 'Naam (A–Z)']];
  var SIZES = [['alle', 'Alle groottes'], ['klein', 'Kleiner dan 20 ha'], ['middel', '20 tot 250 ha'], ['groot', 'Groter dan 250 ha']];
  var FILT = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M2.5 4.2h15v1.7h-15zm3 5h9v1.7h-9zm3 5h3v1.7h-3z"/></svg>';
  var css = document.createElement('style');
  css.textContent =
    /* tegelkleur Primary/300 (11-12-2026); .sm-app voor voorrang op de CSS in Page settings */
    '.sm-app .sm-tile.sm-tile2{background:var(--_color---primary--300,#CFCAC2)}' +
    '.sm-app .sm-tile.sm-tile2:hover{border-color:var(--_color---primary--500,#8B857C)}' +
    /* compacte tegels */
    '.sm-grid.sm-grid2{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}' +
    '.sm-tile2 .sm-tph{aspect-ratio:16/9}' +
    '.sm-tile2 .sm-tbody{padding:14px;gap:10px}' +
    '.sm-tile2 .sm-tbody h3{font-size:18px}' +
    '.sm-tile2 .sm-tf{gap:7px 12px}.sm-tile2 .sm-tf dd{font-size:13px}.sm-tile2 .sm-tf dt svg{width:18px;height:18px}.sm-tile2 .sm-tf dt{flex-basis:18px}' +
    '.sm-tile2 .sm-tile-actions>*{height:38px;font-size:13px}' +
    '.sm-tile2 .sm-ivw,.sm-tile2 .sm-tnote{display:none}' +
    /* balk */
    '.sm-frow{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:-4px 0 2px}' +
    '.sm-frow p{margin:0;font-size:14px;color:var(--muted)}' +
    '.sm-fctl{display:flex;gap:8px;align-items:center}' +
    '.sm-fbtn,.sm-fsort{height:40px;border-radius:999px;border:1px solid var(--line);background:rgba(250,246,241,.06);color:var(--cream);font:inherit;font-size:14px;font-weight:600;padding:0 16px;cursor:pointer}' +
    '.sm-fbtn{display:inline-flex;align-items:center;gap:8px}.sm-fbtn svg{width:18px;height:18px}' +
    '.sm-fbtn.is-on{background:var(--cream);color:#302D28;border-color:var(--cream)}' +
    '.sm-fbtn b{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:999px;background:var(--accent);color:#FAF6F1;font-size:12px;padding:0 5px}' +
    '.sm-fsort{appearance:auto;padding-right:10px}.sm-fsort option{color:#302D28}' +
    '.sm-mapshelp .sm-mapsbtn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:rgba(250,246,241,.06);color:var(--cream);font:inherit;font-size:14px;font-weight:600;cursor:pointer;margin:4px 0 8px}' +
    '.sm-mapshelp .sm-mapsbtn svg{width:18px;height:18px}' +
    /* modal */
    '.sm-fm{position:fixed;inset:0;z-index:2147480000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,13,11,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);font-family:inherit}' +
    '.sm-fm[hidden]{display:none}' +
    '.sm-fmp{width:100%;max-width:460px;max-height:88vh;overflow:auto;background:#FAF6F1;color:#302D28;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.4);display:flex;flex-direction:column}' +
    '.sm-fmh{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 6px}' +
    '.sm-fmh h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em;color:#302D28}' +
    '.sm-fmx{width:36px;height:36px;border-radius:50%;border:1px solid rgba(48,45,40,.25);background:transparent;font-size:18px;line-height:1;cursor:pointer;color:#302D28}' +
    '.sm-fmb{padding:8px 20px 4px;display:flex;flex-direction:column;gap:16px}' +
    '.sm-fmf{display:flex;flex-direction:column;gap:6px}' +
    '.sm-fmf>span,.sm-fmf>label{font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#64594B}' +
    '.sm-fmi,.sm-fms,.sm-fdd>summary{height:44px;border-radius:12px;border:1px solid rgba(48,45,40,.25);background:#fff;color:#302D28;font:inherit;font-size:15px;padding:0 12px;width:100%;box-sizing:border-box}' +
    '.sm-fdd{position:relative}.sm-fdd>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer}' +
    '.sm-fdd>summary::-webkit-details-marker{display:none}.sm-fdd>summary span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
    '.sm-fdl{margin-top:6px;max-height:220px;overflow:auto;border:1px solid rgba(48,45,40,.2);border-radius:12px;background:#fff;padding:6px}' +
    '.sm-fdl label{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px;font-size:14px;cursor:pointer}' +
    '.sm-fdl label:hover{background:#F1EBE3}.sm-fdl input{-webkit-appearance:none;appearance:none;flex:0 0 18px;width:18px;height:18px;margin:0;border:1.5px solid #8A7F72;border-radius:5px;background:#fff;cursor:pointer}' +
    '.sm-fdl input:checked{background:#BD3F12 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M3.5 8.5l3 3 6-7%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272.2%27/%3E%3C/svg%3E") center/14px no-repeat;border-color:#BD3F12}' +
    '.sm-fdl input:focus-visible{outline:2px solid #302D28;outline-offset:2px}.sm-fdl em{font-style:normal;color:#64594B;margin-left:auto}' +
    '.sm-fchips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.sm-fchips button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:999px;border:none;background:#302D28;color:#FAF6F1;font:inherit;font-size:13px;font-weight:600;cursor:pointer}' +
    '.sm-fseg{display:flex;gap:6px;flex-wrap:wrap}' +
    '.sm-fseg button{flex:1;height:40px;padding:0 12px;border-radius:999px;border:1px solid rgba(48,45,40,.25);background:transparent;color:#302D28;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}' +
    '.sm-fseg button[aria-pressed=true]{background:#302D28;color:#FAF6F1;border-color:#302D28}' +
    '.sm-fmfoot{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px 18px;background:#FAF6F1;border-top:1px solid rgba(48,45,40,.12);margin-top:12px}' +
    '.sm-fmclr{background:none;border:none;color:#302D28;text-decoration:underline;font:inherit;font-size:14px;cursor:pointer;padding:0}' +
    '.sm-fmgo{height:44px;padding:0 20px;border-radius:999px;border:none;background:#BD3F12;color:#FAF6F1;font:inherit;font-size:15px;font-weight:700;cursor:pointer}' +
    '.sm-fmgo:hover{background:#9E340E}' +
    '.sm-fall{background:none;border:none;padding:0;margin-left:10px;color:var(--muted);font:inherit;font-size:14px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.sm-fall:hover{color:var(--cream)}' +
    '.sm-fmp.sm-cfp{max-width:420px}.sm-cfp p{margin:0;font-size:15px;line-height:1.5;color:#4A443C}' +
    '.sm-cff{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:20px}' +
    '.sm-cfno{height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(48,45,40,.3);background:transparent;color:#302D28;font:inherit;font-size:15px;font-weight:600;cursor:pointer}' +
    '@media (max-width:560px){.sm-fctl{flex:1 1 100%;min-width:0}.sm-fsort{flex:1 1 0;width:0;min-width:0}.sm-fm{align-items:flex-end;padding:0}.sm-fmp{max-width:none;border-radius:24px 24px 0 0;max-height:92vh}}';
  document.head.appendChild(css);
  function active() { return (F.q ? 1 : 0) + (F.deps.length ? 1 : 0) + (F.nacht !== 'alle' ? 1 : 0) + (F.ha !== 'alle' ? 1 : 0); }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function filter(all) {
    var q = norm(F.q).trim();
    return all.filter(function (w) {
      if (q && norm(w.naam + ' ' + (w.plaats || '')).indexOf(q) < 0) return false;
      if (F.deps.length && F.deps.indexOf(w.nr) < 0) return false;
      if (F.nacht === 'nacht' && w.nacht === false) return false;
      if (F.nacht === 'dag' && w.nacht !== false) return false;
      if (F.ha !== 'alle') {
        if (w.ha == null) return false;
        if (F.ha === 'klein' && w.ha >= 20) return false;
        if (F.ha === 'middel' && (w.ha < 20 || w.ha >= 250)) return false;
        if (F.ha === 'groot' && w.ha < 250) return false;
      }
      return true;
    });
  }
  function apply(all) {
    ALL = all;
    var saved = window.SMX ? window.SMX.state.saved : [];
    var by = {
      afstand: function (a, b) { return (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km); },
      grootte: function (a, b) { return (b.ha == null ? -1 : b.ha) - (a.ha == null ? -1 : a.ha); },
      recent: function (a, b) { return saved.indexOf(b.id) - saved.indexOf(a.id); },
      az: function (a, b) { return String(a.naam).localeCompare(String(b.naam), 'nl', { sensitivity: 'base' }); }
    };
    return filter(all).sort(by[F.sort] || by.afstand);
  }
  function deps() {
    var d = {};
    ALL.forEach(function (w) { if (!d[w.nr]) d[w.nr] = { naam: w.dep, n: 0 }; d[w.nr].n++; });
    return d;
  }
  function bar(all, list) {
    var e = window.SMX.esc, n = active();
    var row = document.createElement('div');
    row.className = 'sm-frow';
    row.innerHTML = '<p>' + (n ? list.length + ' van ' + all.length + ' bewaarde wateren' : all.length + (all.length === 1 ? ' bewaard water' : ' bewaarde wateren')) +
      '<button type="button" class="sm-fall" data-smf="clearall" aria-haspopup="dialog">Alles verwijderen</button></p>' +
      '<div class="sm-fctl"><button type="button" class="sm-fbtn' + (n ? ' is-on' : '') + '" data-smf="open" aria-haspopup="dialog">' + FILT + 'Filters' + (n ? ' <b>' + n + '</b>' : '') + '</button>' +
      '<label class="sm-sr" for="sm-fsort">Sorteren</label><select id="sm-fsort" class="sm-fsort" data-smf="sort" aria-label="Sorteren">' +
      SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>Sorteren: ' + e(o[1]) + '</option>'; }).join('') + '</select></div>';
    return row;
  }
  function rerender() { save(); if (window.SMX && window.SMX.renderSaved) window.SMX.renderSaved(); if (modal && !modal.hidden) fillCount(); }
  function depSummary(d) {
    if (!F.deps.length) return 'Alle departementen';
    return F.deps.map(function (k) { return d[k] ? d[k].naam : k; }).join(', ');
  }
  function fillDeps() {
    var e = window.SMX.esc, d = deps();
    F.deps = F.deps.filter(function (k) { return d[k]; });
    modal.querySelector('.sm-fdd>summary span').textContent = depSummary(d);
    modal.querySelector('.sm-fchips').innerHTML = F.deps.map(function (k) { return '<button type="button" data-smf="undep" data-v="' + e(k) + '" aria-label="' + e(d[k].naam) + ' weghalen">' + e(d[k].naam) + ' (' + e(k) + ') ✕</button>'; }).join('');
    var keys = Object.keys(d).sort(function (a, b) { return d[a].naam.localeCompare(d[b].naam, 'fr'); });
    modal.querySelector('.sm-fdl').innerHTML = keys.map(function (k) { return '<label><input type="checkbox" data-smf="dep" value="' + e(k) + '"' + (F.deps.indexOf(k) > -1 ? ' checked' : '') + '>' + e(d[k].naam) + ' (' + e(k) + ')<em>' + d[k].n + '</em></label>'; }).join('');
  }
  function fillCount() {
    var n = filter(ALL).length;
    modal.querySelector('.sm-fmgo').textContent = 'Toon ' + n + (n === 1 ? ' water' : ' wateren');
    modal.querySelector('.sm-fmclr').hidden = !active();
  }
  function fillSeg() { [].forEach.call(modal.querySelectorAll('.sm-fseg button'), function (b) { b.setAttribute('aria-pressed', String(F.nacht === b.getAttribute('data-v'))); }); }
  function build() {
    modal = document.createElement('div');
    modal.className = 'sm-fm';
    modal.hidden = true;
    modal.innerHTML = '<div class="sm-fmp" role="dialog" aria-modal="true" aria-labelledby="sm-fmt">' +
      '<div class="sm-fmh"><h2 id="sm-fmt">Filters</h2><button type="button" class="sm-fmx" data-smf="close" aria-label="Sluiten">✕</button></div>' +
      '<div class="sm-fmb">' +
      '<div class="sm-fmf"><label for="sm-fq">Zoeken</label><input id="sm-fq" class="sm-fmi" type="search" placeholder="Naam van het water of plaats" data-smf="q" autocomplete="off"></div>' +
      '<div class="sm-fmf"><span>Departement</span><details class="sm-fdd"><summary><span></span> ▾</summary><div class="sm-fdl"></div></details><div class="sm-fchips"></div></div>' +
      '<div class="sm-fmf"><span>Nachtvissen</span><div class="sm-fseg" role="group" aria-label="Nachtvissen"><button type="button" data-smf="nacht" data-v="alle">Alle</button><button type="button" data-smf="nacht" data-v="nacht">Nachtvissen</button><button type="button" data-smf="nacht" data-v="dag">Alleen overdag</button></div></div>' +
      '<div class="sm-fmf"><label for="sm-fha">Grootte</label><select id="sm-fha" class="sm-fms" data-smf="ha">' + SIZES.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '</div><div class="sm-fmfoot"><button type="button" class="sm-fmclr" data-smf="reset">Filters wissen</button><button type="button" class="sm-fmgo" data-smf="close"></button></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (ev) { if (ev.target === modal) close(); });
    modal.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
      if (ev.key !== 'Tab') return;
      var f = [].filter.call(modal.querySelectorAll('button,input,select,summary'), function (x) { return x.offsetParent !== null && !x.hidden; });
      if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    });
  }
  function openM() {
    if (!modal) build();
    lastFocus = document.activeElement;
    modal.querySelector('#sm-fq').value = F.q;
    modal.querySelector('#sm-fha').value = F.ha;
    modal.querySelector('.sm-fdd').open = false;
    fillDeps(); fillSeg(); fillCount();
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { modal.querySelector('#sm-fq').focus(); }, 30);
  }
  function close() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    var b = document.querySelector('.sm-fbtn');
    (b || lastFocus || document.body).focus && (b || lastFocus).focus();
  }
  // ---- Alles verwijderen (met bevestiging) ----
  var cf = null, cfLast = null;
  function openConfirm() {
    var n = window.SMX ? window.SMX.state.saved.length : 0;
    if (!n) return;
    if (!cf) {
      cf = document.createElement('div');
      cf.className = 'sm-fm';
      cf.hidden = true;
      cf.innerHTML = '<div class="sm-fmp sm-cfp" role="alertdialog" aria-modal="true" aria-labelledby="sm-cft" aria-describedby="sm-cfd">' +
        '<div class="sm-fmh"><h2 id="sm-cft">Weet je het zeker?</h2><button type="button" class="sm-fmx" data-smf="cfno" aria-label="Sluiten">✕</button></div>' +
        '<div class="sm-fmb"><p id="sm-cfd"></p></div>' +
        '<div class="sm-cff"><button type="button" class="sm-cfno" data-smf="cfno">Annuleren</button><button type="button" class="sm-fmgo" data-smf="cfyes">Ja, alles verwijderen</button></div></div>';
      document.body.appendChild(cf);
      cf.addEventListener('click', function (ev) { if (ev.target === cf) closeConfirm(); });
      cf.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); closeConfirm(); return; }
        if (ev.key !== 'Tab') return;
        var f = [].slice.call(cf.querySelectorAll('button'));
        if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
      });
    }
    cf.querySelector('#sm-cfd').textContent = 'Je ' + (n === 1 ? 'bewaarde water wordt' : n + ' bewaarde wateren worden') + ' verwijderd uit je favorieten. Dit kun je niet ongedaan maken.';
    cfLast = document.activeElement;
    cf.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { cf.querySelector('.sm-cfno').focus(); }, 30);
  }
  function closeConfirm() {
    if (!cf || cf.hidden) return;
    cf.hidden = true;
    document.documentElement.style.overflow = '';
    if (cfLast && document.contains(cfLast) && cfLast.focus) cfLast.focus();
  }
  function clearAll() {
    var X = window.SMX;
    if (!X) return;
    X.state.saved = [];
    if (X.saveJSON) X.saveJSON();
    closeConfirm();
    X.renderSaved();
    var h = document.querySelector('[data-sm-app] h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('button[data-smf]');
    if (!t) return;
    var k = t.getAttribute('data-smf');
    if (k === 'open') openM();
    else if (k === 'clearall') openConfirm();
    else if (k === 'cfno') closeConfirm();
    else if (k === 'cfyes') clearAll();
    else if (k === 'close') close();
    else if (k === 'reset') {
      F.q = ''; F.deps = []; F.nacht = 'alle'; F.ha = 'alle';
      if (modal) { modal.querySelector('#sm-fq').value = ''; modal.querySelector('#sm-fha').value = 'alle'; fillDeps(); fillSeg(); }
      rerender();
    } else if (k === 'nacht') { F.nacht = t.getAttribute('data-v'); fillSeg(); rerender(); }
    else if (k === 'undep') { var v = t.getAttribute('data-v'); F.deps = F.deps.filter(function (x) { return x !== v; }); fillDeps(); rerender(); }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-smf');
    if (k === 'dep') { F.deps = [].slice.call(modal.querySelectorAll('input[data-smf="dep"]:checked')).map(function (x) { return x.value; }); var d = deps(); modal.querySelector('.sm-fdd>summary span').textContent = depSummary(d); var e = window.SMX.esc; modal.querySelector('.sm-fchips').innerHTML = F.deps.map(function (x) { return '<button type="button" data-smf="undep" data-v="' + e(x) + '" aria-label="' + e(d[x].naam) + ' weghalen">' + e(d[x].naam) + ' (' + e(x) + ') ✕</button>'; }).join(''); rerender(); }
    else if (k === 'ha') { F.ha = t.value; rerender(); }
    else if (k === 'sort') { F.sort = t.value; rerender(); var s = document.querySelector('.sm-fsort'); if (s) s.focus(); }
  });
  var qt;
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t.getAttribute || t.getAttribute('data-smf') !== 'q') return;
    clearTimeout(qt);
    qt = setTimeout(function () { F.q = t.value; rerender(); }, 200);
  });
  window.SMFilter = { apply: apply, bar: bar };
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (4) filters', e);
  }
})();
