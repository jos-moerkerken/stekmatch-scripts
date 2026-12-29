/*
 * Pagina /bewaard (1/3)
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  (function () {
  var PIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.7a6 6 0 0 0-6 6c0 4.5 6 10.6 6 10.6s6-6.1 6-10.6a6 6 0 0 0-6-6zm0 8.4a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8z"/></svg>';
  function X() { return window.SMX; }
  function gmUrl(w) {
    var q = w.exact ? w.lat.toFixed(6) + ',' + w.lng.toFixed(6) : [w.naam.split(/\s+[–-]\s+/)[0].replace(/\(.*?\)/g, '').trim(), w.plaats, 'France'].filter(Boolean).join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }
  function night(w) { var x = X(), m = w.maanden; if (w.nacht === false) return 'Geen nacht' + (x.seasonText && x.seasonText(w) ? ' · ' + x.esc(x.seasonText(w).replace('Visseizoen: ', '')) : ''); return !m.length ? 'Nacht onbekend' : m.length === 12 ? 'Nacht: hele jaar' : 'Nacht: ' + x.esc(x.monthsText(m)); }
  function size(w) { var x = X(); return (w.type === 'kanaal' || w.type === 'rivier') ? 'Stromend water' : w.ha != null ? x.fmt(w.ha) + ' ha' : ''; }
  function tile(w) {
    var x = X(), e = x.esc, IC = x.IC;
    var a = document.createElement('article');
    a.className = 'sm-tile sm-tile2';
    var meta = [e(x.TYPE_LABEL[w.type] || w.type || 'Water'), e(w.dep) + ' (' + e(w.nr) + ')', w.km != null ? '≈ ' + Math.round(w.km) + ' km' : ''].filter(Boolean).join(' · ');
    var meta2 = [size(w), night(w)].filter(Boolean).join(' · ');
    a.innerHTML =
      '<div class="sm-tph" style="background:' + x.topo(w.id) + '"><div class="sm-timgs"></div>' +
      '<button type="button" class="sm-tdel" data-act="remove" data-id="' + e(w.id) + '" aria-label="' + e(w.naam) + ' verwijderen uit bewaard" title="Verwijderen uit bewaard">' + IC.heart + '</button>' +
      '<button type="button" class="sm-tnav prev" aria-label="Vorige foto" hidden>' + IC.chevL + '</button><button type="button" class="sm-tnav next" aria-label="Volgende foto" hidden>' + IC.chevR + '</button>' +
      '<div class="sm-tdots"></div><a class="sm-tcredit" target="_blank" rel="noopener" hidden></a></div>' +
      '<div class="sm-tbody"><h3><button type="button" class="sm-topen" data-act="more" data-id="' + e(w.id) + '" aria-haspopup="dialog">' + e(w.naam) + '</button></h3>' +
      '<p class="sm-tmeta">' + meta + '</p><p class="sm-tmeta2">' + meta2 + '</p>' +
      (w.status ? '<p class="sm-tstatus">⚠ ' + e(w.status) + '</p>' : '') +
      '<div class="sm-tfoot"><a class="sm-tgo" href="' + gmUrl(w) + '" target="_blank" rel="noopener" aria-label="' + e(w.naam) + ' in Google Maps" title="' + (w.exact ? 'Open de ligging in Google Maps en tik op Opslaan' : 'Ligging niet exact bekend: Google Maps zoekt op naam en plaats') + '">' + PIN + 'Maps</a></div></div>';
    return a;
  }
  function photos(a, w) {
    var x = X(), box = a.querySelector('.sm-timgs'), dots = a.querySelector('.sm-tdots'), cr = a.querySelector('.sm-tcredit'), cur = 0, list = [];
    function show(i) {
      if (!list.length) return;
      cur = (i + list.length) % list.length;
      var p = list[cur], img = box.children[cur];
      if (p.src && img && !img.src) img.src = p.src;
      [].forEach.call(box.children, function (m, k) { m.classList.toggle('on', k === cur); });
      [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
      cr.hidden = !(p.author || p.aerial); cr.textContent = p.aerial ? '© IGN' + (w.approx ? ' · ligging bij benadering' : '') : (p.author ? '© ' + p.author : ''); cr.href = p.link || '#';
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
  window.SMKml = function (list) {
    kml(list);
    var last = document.querySelector('.sm-mbtn');
    var d = document.createElement('dialog');
    d.className = 'sm-hdlg'; d.setAttribute('aria-labelledby', 'sm-ht'); d.setAttribute('data-lenis-prevent', '');
    d.innerHTML = '<h2 id="sm-ht">Bestand gedownload</h2><ol><li>Ga naar <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener">Google My Maps</a> en kies <b>Nieuwe kaart maken</b>.</li>' +
      '<li>Kies <b>Importeren</b> en selecteer <b>StekMatch-bewaarde-stekken.kml</b>.</li><li>De kaart staat daarna ook in de Google Maps-app bij je opgeslagen kaarten.</li></ol>' +
      '<p>Wateren zonder exacte ligging krijgen de pin in het centrum van de plaats.</p><button type="button">Sluiten</button>';
    document.body.appendChild(d);
    d.querySelector('button').addEventListener('click', function () { d.close(); });
    d.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
    d.addEventListener('close', function () { d.remove(); if (last && document.contains(last)) last.focus(); });
    d.showModal();
  };
  window.SMTiles = function (list) {
    var out = document.createElement('div');
    out.style.cssText = 'display:flex;flex-direction:column;gap:24px';
    var grid = document.createElement('div');
    grid.className = 'sm-grid sm-grid2';
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (t) { if (t.isIntersecting) { io.unobserve(t.target); photos(t.target, t.target._w); } });
    }, { rootMargin: '300px' }) : null;
    list.forEach(function (w) { var a = tile(w); a._w = w; grid.appendChild(a); if (io) io.observe(a); else photos(a, w); });
    out.appendChild(grid);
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
    if (v) return v + (v === 1 ? ' video' : " video's");
    return list.length + (list.length === 1 ? ' verslag' : ' verslagen');
  }
  function deco(a) {
    var w = a._w, m = a.querySelector('.sm-tmeta2'); if (!w || !m || m.querySelector('.sm-tvtxt')) return;
    var list = pick(w.id); if (!list.length) return;
    var b = document.createElement('span');
    b.className = 'sm-tvtxt';
    b.textContent = (m.textContent ? ' · ' : '') + label(list);
    m.appendChild(b);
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
    /* 29-12-2026: rustiger ontwerp (Figma "Bewaard – redesign voorstel") */
    '.sm-app .sm-wide{max-width:1168px;gap:20px}' +
    '.sm-app .sm-head{align-items:flex-end;margin-bottom:12px}.sm-app .sm-h1{font-size:40px}.sm-sub{margin:8px 0 0;font-size:16px;color:#D3C8BC}' +
    '.sm-headact{display:flex;align-items:center;gap:16px;flex-wrap:wrap}' +
    '.sm-back{display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:600;color:var(--cream);text-decoration:none}.sm-back:hover{color:var(--cream);text-decoration:underline}' +
    '.sm-app .sm-toggle{gap:0;padding:3px;border:1px solid #8B857C;border-radius:999px}.sm-app .sm-toggle button{border:0;height:38px}' +
    '.sm-app .sm-grid.sm-grid2{grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:40px 24px}' +
    '.sm-app .sm-grid2 .sm-tile.sm-tile2{position:relative;background:transparent;border:0;border-radius:0;padding:0;gap:12px;overflow:visible;transform:none;box-shadow:none;color:var(--cream)}' +
    '.sm-app .sm-grid2 .sm-tile2:hover{transform:none;box-shadow:none}' +
    '.sm-app .sm-tile2 .sm-tph{aspect-ratio:16/10;border-radius:16px;overflow:hidden}' +
    '.sm-app .sm-tile2 .sm-tph:after{height:30%}' +
    '.sm-app .sm-tile2:hover .sm-tph{box-shadow:0 0 0 2px #8B857C}' +
    '.sm-app .sm-tile2 .sm-tbody{padding:0;gap:4px}' +
    '.sm-app .sm-tile2 .sm-tbody h3{font-size:18px;font-family:"Plus Jakarta Sans",sans-serif;color:#FAF6F1}' +
    '.sm-topen{display:block;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-align:left;cursor:pointer}' +
    '.sm-topen:after{content:"";position:absolute;inset:0;border-radius:16px;z-index:1}' +
    '.sm-topen:focus-visible{outline:none}.sm-topen:focus-visible:after{outline:2px solid #FAF6F1;outline-offset:4px}' +
    '.sm-app .sm-tile2 .sm-tmeta,.sm-app .sm-tile2 .sm-tmeta2,.sm-app .sm-tile2 .sm-tstatus{margin:0;font-size:14px;line-height:1.5;color:#D3C8BC}' +
    '.sm-app .sm-tile2 .sm-tstatus{color:#F3C9B8}' +
    '.sm-app .sm-tfoot{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;min-height:44px;margin-top:auto;padding-top:4px}' +
    '.sm-app .sm-tfoot .sm-kacts,.sm-app .sm-tfoot .sm-tgo{position:relative;z-index:2}' +
    '.sm-app .sm-tile2 .sm-tgo{border:0;background:none;padding:0;display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-left:auto;font-size:14px;font-weight:600;color:#D3C8BC;text-decoration:none}.sm-app .sm-tile2 .sm-tgo:hover{color:var(--cream);text-decoration:underline}' +
    '.sm-app .sm-tgo:focus-visible,.sm-app .sm-tdel:focus-visible,.sm-app .sm-tnav:focus-visible,.sm-app .sm-tcredit:focus-visible,.sm-app .sm-back:focus-visible,.sm-app .sm-toggle button:focus-visible,.sm-fbtn:focus-visible,.sm-fsort:focus-visible,.sm-mbtn:focus-visible,.sm-menu button:focus-visible{outline:2px solid #FAF6F1;outline-offset:2px}' +
    '.sm-app .sm-tile2 .sm-tdel{width:44px;height:44px;background:rgba(29,28,26,.8);box-shadow:none;z-index:3}.sm-app .sm-tile2 .sm-tdel:hover{background:#1D1C1A}' +
    '.sm-app .sm-tile2 .sm-tdel svg{width:22px;height:22px}.sm-app .sm-tile2 .sm-tdel svg path{fill:#FF7A45}' +
    '.sm-app .sm-tile2 .sm-tnav,.sm-app .sm-tile2 .sm-tcredit{z-index:3}.sm-app .sm-tile2 .sm-tdots{z-index:2;pointer-events:none}' +
    '.sm-app .sm-tile2 .sm-tcredit{right:8px;bottom:8px;max-width:60%;padding:2px 8px;border-radius:999px;background:rgba(29,28,26,.75);font-size:11px;color:#FAF6F1}' +
    '.sm-app .sm-tile2 .sm-ivw,.sm-app .sm-tile2 .sm-tnote,.sm-app .sm-tile2 .sm-tpill{display:none}' +
    /* balk */
    '.sm-frow{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}' +
    '.sm-fctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.sm-fbtn,.sm-fsort{height:44px;border-radius:999px;border:1px solid #8B857C;background:transparent;color:var(--cream);font:inherit;font-size:14px;font-weight:600;padding:0 18px;margin:0;cursor:pointer}' +
    '.sm-fbtn{display:inline-flex;align-items:center;gap:8px}.sm-fbtn svg{width:18px;height:18px}' +
    '.sm-fbtn.is-on{background:var(--cream);color:#302D28;border-color:var(--cream)}' +
    '.sm-fbtn b{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:999px;background:var(--accent);color:#FAF6F1;font-size:12px;padding:0 5px}' +
    '.sm-fsort{appearance:auto;width:auto;padding-right:10px}.sm-fsort option{color:#302D28}' +
    '.sm-mwrap{position:relative;margin-left:auto}' +
    '.sm-mbtn{width:44px;height:44px;border-radius:50%;border:1px solid #8B857C;background:transparent;color:var(--cream);font-size:20px;line-height:1;cursor:pointer;padding:0}' +
    '.sm-menu{position:absolute;right:0;top:52px;z-index:20;min-width:280px;max-width:calc(100vw - 32px);display:flex;flex-direction:column;padding:8px;border-radius:16px;background:#262421;border:1px solid #4E4A43;box-shadow:0 16px 40px rgba(0,0,0,.4)}.sm-menu[hidden]{display:none}' +
    '.sm-menu button{min-height:44px;padding:8px 12px;border:0;border-radius:10px;background:none;color:var(--cream);font:inherit;font-size:14px;font-weight:600;text-align:left;cursor:pointer}.sm-menu button:hover{background:rgba(250,246,241,.08)}.sm-menu button.is-danger{color:#FF9A7A}' +
    '.sm-hdlg{box-sizing:border-box;border:0;border-radius:24px;padding:24px;width:min(440px,calc(100vw - 24px));background:#FAF6F1;color:#302D28;font-family:inherit}.sm-hdlg::backdrop{background:rgba(15,13,11,.55)}' +
    '.sm-hdlg h2{margin:0 0 12px;font-size:22px;font-weight:800;color:#302D28}.sm-hdlg ol{padding-left:20px;margin:0 0 12px;line-height:1.6;font-size:14px}.sm-hdlg p{font-size:14px;line-height:1.5}.sm-hdlg a{color:#302D28;text-decoration:underline}' +
    '.sm-hdlg button{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#BD3F12;color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
    '@media (max-width:560px){.sm-frow{flex-wrap:nowrap}.sm-fctl{flex:1 1 auto;min-width:0;flex-wrap:nowrap}.sm-fsort{flex:1 1 0;width:0;min-width:0}.sm-app .sm-h1{font-size:32px}.sm-headact{width:100%;justify-content:space-between}}' +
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
    '.sm-fmp.sm-cfp{max-width:420px}.sm-cfp p{margin:0;font-size:15px;line-height:1.5;color:#4A443C}' +
    '.sm-cff{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:20px}' +
    '.sm-cfno{height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(48,45,40,.3);background:transparent;color:#302D28;font:inherit;font-size:15px;font-weight:600;cursor:pointer}' +
    '@media (max-width:560px){.sm-fm{align-items:flex-end;padding:0}.sm-fmp{max-width:none;border-radius:24px 24px 0 0;max-height:92vh}}';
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
    var count = list.length + (list.length === 1 ? ' water' : ' wateren');
    row.innerHTML = '<div class="sm-fctl"><button type="button" class="sm-fbtn' + (n ? ' is-on' : '') + '" data-smf="open" aria-haspopup="dialog">' + FILT + 'Filters' + (n ? ' <b>' + n + '</b>' : '') + '</button>' +
      '<select id="sm-fsort" class="sm-fsort" data-smf="sort" aria-label="Sorteren">' +
      SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>Sorteren: ' + e(o[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="sm-mwrap"><button type="button" class="sm-mbtn" data-smf="menu" aria-label="Meer acties" aria-expanded="false" aria-controls="sm-menu">⋯</button>' +
      '<div class="sm-menu" id="sm-menu" hidden>' + (list.length ? '<button type="button" data-smf="kml">Zet in Google Maps (KML, ' + count + ')</button>' : '') +
      '<button type="button" class="is-danger" data-smf="clearall" aria-haspopup="dialog">Alles verwijderen…</button></div></div>';
    row._list = list;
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
    if (X.saveJSON) X.saveJSON().catch(function () {});
    closeConfirm();
    X.renderSaved();
    var h = document.querySelector('[data-sm-app] h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('button[data-smf]');
    if (!t) return;
    var k = t.getAttribute('data-smf');
    if (k === 'menu') { menu(t.getAttribute('aria-expanded') !== 'true'); return; }
    if (k === 'kml') { var r = t.closest('.sm-frow'); menu(false); if (window.SMKml && r) window.SMKml(r._list); return; }
    if (k === 'clearall') menu(false);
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
  // Menu "Meer acties": sluit bij Escape of een klik erbuiten.
  function menu(open) {
    var b = document.querySelector('.sm-mbtn'), m = document.getElementById('sm-menu');
    if (!b || !m) return;
    b.setAttribute('aria-expanded', String(open)); m.hidden = !open;
    if (open) { var f = m.querySelector('button'); if (f) f.focus(); }
  }
  document.addEventListener('click', function (ev) { if (ev.target.closest && !ev.target.closest('.sm-mwrap')) menu(false); });
  document.addEventListener('keydown', function (ev) {
    var m = document.getElementById('sm-menu');
    if (ev.key === 'Escape' && m && !m.hidden) { menu(false); document.querySelector('.sm-mbtn').focus(); }
  });
  document.addEventListener('focusin', function (ev) { if (ev.target.closest && !ev.target.closest('.sm-mwrap')) menu(false); });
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

/*
 * Pagina /bewaard (5) – extra info in "Meer info": weer, rivierstand, route en wateren in de buurt (24-12-2026)
 * Weer: MET Norway (CC BY 4.0, ook commercieel gebruik). Alleen "simple" requests, max. 4 decimalen,
 * en niet opnieuw ophalen vóór de Expires-tijd. Bij veel verkeer is een eigen caching proxy nodig.
 * Rivierstand: Hub'Eau (open data van de Franse overheid), alleen voor type rivier.
 */
(function () {
  try {
  if (!document.querySelector('[data-sm-app="bewaard"]')) return;
  var MET = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';
  var HUB = 'https://hubeau.eaufrance.fr/api/v2/hydrometrie/';
  var TZ = 'Europe/Paris';

  var css = document.createElement('style');
  css.textContent =
    '.sm-xtra{display:flex;flex-direction:column;gap:12px;margin-top:4px;color:#302D28;text-align:left}' +
    '.sm-xbox{background:rgba(48,45,40,.05);border-radius:16px;padding:14px 16px;min-width:0}' +
    '.sm-xbox h4{margin:0 0 8px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:700;color:#64594B}' +
    '.sm-xbox p{margin:0;font-size:14px;line-height:1.55;color:#302D28}' +
    '.sm-xbox p.sm-xmeta{font-size:12px;color:#64594B;margin-top:8px}.sm-xmeta a{color:inherit;text-decoration:underline}' +
    '.sm-xbig{font-size:18px!important;font-weight:800}' +
    '.sm-xdays{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0 0;padding:0;list-style:none}' +
    '.sm-xdays li{background:#fff;border-radius:12px;padding:10px;font-size:13px;line-height:1.5}.sm-xdays b{display:block}' +
    '.sm-xrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}' +
    '.sm-xlinks{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.sm-xbtn{display:inline-flex;align-items:center;height:42px;padding:0 18px;border-radius:999px;border:1px solid #CFC7BC;background:transparent;color:#302D28;font:inherit;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer}' +
    '.sm-xbtn:hover{background:rgba(48,45,40,.08)}' +
    '.sm-xnear{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}' +
    '.sm-xnear button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 14px;border:0;border-radius:12px;background:#fff;color:#302D28;font:inherit;font-size:14px;text-align:left;cursor:pointer}' +
    '.sm-xnear button:hover{background:#F1EBE3}.sm-xnear small{display:block;font-size:12px;color:#64594B}' +
    '.sm-xbtn:focus-visible,.sm-xnear button:focus-visible{outline:2px solid #302D28;outline-offset:2px}' +
    '@media (max-width:560px){.sm-xdays{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(css);

  function X() { return window.SMX; }
  function esc(s) { return X().esc(s); }
  function getJSON(url) {
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var t = ctl && setTimeout(function () { ctl.abort(); }, 8000);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var exp = Date.parse(r.headers.get('Expires') || '');
      return r.json().then(function (j) { clearTimeout(t); return { data: j, expires: exp }; });
    });
  }
  function km(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }
  function fmtKm(n) { return n < 1 ? '< 1 km' : Math.round(n) + ' km'; }
  function time(d) { return d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: TZ }); }
  function dayKey(d) { return d.toLocaleDateString('en-CA', { timeZone: TZ }); }
  function hour(d) { return +d.toLocaleTimeString('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: TZ }).slice(0, 2); }

  /* Laden / fout / opnieuw proberen, per blok los van de rest van de pop-up */
  function load(box, title, run) {
    function go() {
      box.innerHTML = '<h4>' + title + '</h4><p role="status">Laden…</p>';
      run().then(function (html) { box.innerHTML = '<h4>' + title + '</h4>' + html; }).catch(function () {
        var off = navigator.onLine === false;
        box.innerHTML = '<h4>' + title + '</h4><p role="status">' + (off ? 'Je bent offline.' : 'Ophalen lukte niet.') + '</p><div class="sm-xlinks"><button type="button" class="sm-xbtn">Opnieuw proberen</button></div>';
        box.querySelector('button').addEventListener('click', go);
      });
    }
    go();
  }

  /* Zon (NOAA-benadering) en maan, lokaal berekend */
  function sun(lat, lng, date, rise) {
    var r = Math.PI / 180;
    var n = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(dec)) - Math.tan(lat * r) * Math.tan(dec)) / r;
    var min = 720 - 4 * (lng + (rise ? ha : -ha)) - eq;
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) + min * 6e4);
  }
  function moon(date) {
    var age = (((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588 + 29.530588) % 29.530588;
    var names = ['Nieuwe maan', 'Wassende sikkel', 'Eerste kwartier', 'Wassende maan', 'Volle maan', 'Afnemende maan', 'Laatste kwartier', 'Afnemende sikkel'];
    return { naam: names[Math.round(age / 29.530588 * 8) % 8], pct: Math.round((1 - Math.cos(2 * Math.PI * age / 29.530588)) / 2 * 100) };
  }

  /* Weer */
  var cache = {};
  function forecast(w) {
    var url = MET + '?lat=' + w.lat.toFixed(4) + '&lon=' + w.lng.toFixed(4);
    var c = cache[url];
    if (!c) { try { c = JSON.parse(sessionStorage.getItem('sm-met:' + url) || 'null'); } catch (e) {} }
    if (c && c.expires > Date.now()) return Promise.resolve(c);
    return getJSON(url).then(function (res) {
      var v = { expires: res.expires || Date.now() + 18e5, at: Date.now(), ts: res.data.properties.timeseries.map(function (t) {
        var d = t.data.instant.details, n1 = t.data.next_1_hours, n6 = t.data.next_6_hours;
        return { t: t.time, temp: d.air_temperature, p: d.air_pressure_at_sea_level, ws: d.wind_speed, wd: d.wind_from_direction,
          rain: n1 ? n1.details.precipitation_amount : n6 ? n6.details.precipitation_amount : 0 };
      }) };
      cache[url] = v;
      try { sessionStorage.setItem('sm-met:' + url, JSON.stringify(v)); } catch (e) {}
      return v;
    });
  }
  function bft(ms) { var lim = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7], i = 0; while (i < 12 && ms >= lim[i]) i++; return i; }
  function dir(deg) { return ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'][Math.round(deg / 45) % 8]; }
  function weather(w) {
    return forecast(w).then(function (f) {
      var now = Date.now();
      var ts = f.ts.filter(function (t) { return Date.parse(t.t) > now - 36e5; });
      if (!ts.length) throw new Error('leeg');
      var cur = ts[0];
      var later = ts.filter(function (t) { return Date.parse(t.t) >= Date.parse(cur.t) + 12 * 36e5; })[0];
      var diff = later ? later.p - cur.p : 0;
      var trend = !later ? '' : diff > 2 ? 'stijgend' : diff < -2 ? 'dalend' : 'stabiel';
      var days = [], by = {};
      ts.forEach(function (t) {
        var d = new Date(t.t), k = dayKey(d);
        if (!by[k]) { by[k] = { d: d, min: 99, max: -99, rain: 0, noon: null, gap: 99 }; days.push(by[k]); }
        var x = by[k], gap = Math.abs(hour(d) - 14);
        x.min = Math.min(x.min, t.temp); x.max = Math.max(x.max, t.temp); x.rain += t.rain;
        if (gap < x.gap) { x.gap = gap; x.noon = t; }
      });
      var list = days.slice(0, 4).map(function (x, i) {
        var name = i === 0 && dayKey(x.d) === dayKey(new Date()) ? 'Vandaag' : x.d.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', timeZone: TZ });
        return '<li><b>' + name + '</b>' + Math.round(x.min) + '° / ' + Math.round(x.max) + '°<br>' + dir(x.noon.wd) + ' ' + bft(x.noon.ws) + ' Bft<br>' +
          (x.rain < 0.05 ? 'Droog' : x.rain.toFixed(1).replace('.', ',') + ' mm') + '<br>' + Math.round(x.noon.p) + ' hPa</li>';
      }).join('');
      var today = new Date(), m = moon(today);
      return '<p class="sm-xbig">' + Math.round(cur.temp) + '° · wind ' + dir(cur.wd) + ' ' + bft(cur.ws) + ' Bft</p>' +
        '<p>Luchtdruk ' + Math.round(cur.p) + ' hPa' + (trend ? ', ' + trend + ' (komende 12 uur)' : '') + '<br>Zon op ' + time(sun(w.lat, w.lng, today, true)) + ', onder ' + time(sun(w.lat, w.lng, today, false)) +
        '<br>' + m.naam + ' (' + m.pct + '% verlicht)</p><ul class="sm-xdays">' + list + '</ul>' +
        '<p class="sm-xmeta">' + (w.exact ? 'Verwachting voor de ligging van het water' + (w.approx ? ' (bij benadering)' : '') : 'Verwachting voor ' + esc(w.plaats || 'de plaats') + ' (ligging bij benadering)') +
        ' · opgehaald ' + time(new Date(f.at)) + ' · <a href="https://api.met.no/doc/License" target="_blank" rel="noopener">MET Norway, CC BY 4.0</a>, samengevat</p>';
    });
  }

  /* Rivierstand */
  function norm(t) { return ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
  function riverPos(water, station) {
    var r = norm(station.libelle_cours_eau).replace(/^ (le|la|les|l) /, ' ');
    return r.trim().length < 3 ? -1 : norm(water).indexOf(r);
  }
  function river(w) {
    var none = '<p>Geen meetstation met actuele gegevens gevonden voor deze rivier.</p>';
    return getJSON(HUB + 'referentiel/stations?latitude=' + w.lat.toFixed(4) + '&longitude=' + w.lng.toFixed(4) + '&distance=30&size=200&en_service=true').then(function (res) {
      var hits = (res.data.data || []).map(function (s) {
        return { s: s, pos: riverPos(w.naam, s), km: km(w, { lat: s.latitude_station, lng: s.longitude_station }) };
      }).filter(function (h) { return h.pos > -1; });
      if (!hits.length) return none;
      var first = Math.min.apply(null, hits.map(function (h) { return h.pos; }));
      hits = hits.filter(function (h) { return h.pos === first; }).sort(function (a, b) { return a.km - b.km; }).slice(0, 6);
      var from = new Date(Date.now() - 48 * 36e5).toISOString().slice(0, 19);
      return getJSON(HUB + 'observations_tr?code_entite=' + hits.map(function (h) { return h.s.code_station; }).join(',') + '&date_debut_obs=' + from + '&sort=desc&size=10000').then(function (o) {
        var obs = o.data.data || [];
        for (var i = 0; i < hits.length; i++) {
          var mine = obs.filter(function (x) { return x.code_station === hits[i].s.code_station && x.resultat_obs != null; });
          if (!mine.length) continue;
          var out = [series(mine, 'H'), series(mine, 'Q')].filter(Boolean);
          if (!out.length) continue;
          return out.join('') + '<p class="sm-xmeta">Meetstation ' + esc(hits[i].s.libelle_station) + ', ' + fmtKm(hits[i].km) + ' hemelsbreed · onbewerkte meting van <a href="https://hubeau.eaufrance.fr" target="_blank" rel="noopener">Hub’Eau</a></p>';
        }
        return none;
      });
    });
  }
  function series(obs, kind) {
    var a = obs.filter(function (x) { return x.grandeur_hydro === kind; }).sort(function (p, q) { return Date.parse(q.date_obs) - Date.parse(p.date_obs); });
    if (!a.length || Date.now() - Date.parse(a[0].date_obs) > 24 * 36e5) return '';
    var t = Date.parse(a[0].date_obs) - 24 * 36e5;
    var old = a.filter(function (x) { return Date.parse(x.date_obs) <= t; })[0];
    if (old && t - Date.parse(old.date_obs) > 6 * 36e5) old = null;
    var when = new Date(a[0].date_obs).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: TZ });
    var txt;
    if (kind === 'H') {
      if (!old) return '';
      var cm = Math.round((a[0].resultat_obs - old.resultat_obs) / 10);
      txt = 'Waterpeil: ' + (Math.abs(cm) < 3 ? 'stabiel' : (cm > 0 ? '↑ ' : '↓ ') + Math.abs(cm) + ' cm ' + (cm > 0 ? 'gestegen' : 'gezakt')) + ' in 24 uur';
    } else {
      var q = a[0].resultat_obs / 1000, pct = old && old.resultat_obs > 0 ? Math.round((a[0].resultat_obs / old.resultat_obs - 1) * 100) : null;
      txt = 'Afvoer: ' + (q < 10 ? q.toFixed(1).replace('.', ',') : Math.round(q)) + ' m³/s' + (pct == null ? '' : ' (' + (pct > 0 ? '+' : '') + pct + '% in 24 uur)');
    }
    return '<p>' + txt + ' <small>· ' + when + '</small></p>';
  }

  /* Bereikbaarheid */
  function route(w) {
    var q = [w.naam.split(/\s+[–-]\s+/)[0].replace(/\(.*?\)/g, '').trim(), w.plaats, 'France'].filter(Boolean).join(', ');
    var ll = w.lat.toFixed(6) + ',' + w.lng.toFixed(6);
    var g = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(w.exact ? ll : q);
    var z = 'https://waze.com/ul?' + (w.exact ? 'll=' + ll : 'q=' + encodeURIComponent(q)) + '&navigate=yes';
    var min = w.km != null ? Math.round(w.km / 88 * 12) * 5 : 0;
    return '<h4>Bereikbaarheid</h4><p>' + (w.km != null ? '≈ ' + Math.round(w.km) + ' km rijden' + (min ? ', ongeveer ' + (min >= 60 ? Math.floor(min / 60) + ' u ' + (min % 60 ? min % 60 + ' min' : '') : min + ' min') : '') : 'Afstand onbekend') +
      (w.exact ? (w.approx ? '<br>Ligging bij benadering: controleer de plek voor je vertrekt.' : '') : '<br>Exacte ligging onbekend: de kaart zoekt op naam en plaats.') + '</p>' +
      '<div class="sm-xlinks"><a class="sm-xbtn" href="' + g + '" target="_blank" rel="noopener">Google Maps ↗</a><a class="sm-xbtn" href="' + z + '" target="_blank" rel="noopener">Waze ↗</a></div>';
  }

  /* In de buurt */
  function nearby(w) {
    return X().state.waters.filter(function (o) { return o.id !== w.id && o.actief; })
      .map(function (o) { return { w: o, km: km(w, o) }; })
      .filter(function (o) { return o.km <= 50; })
      .sort(function (a, b) { return a.km - b.km; }).slice(0, 3);
  }
  function near(w) {
    var list = nearby(w), x = X(), saved = x.state.saved || [];
    return '<h4>In de buurt</h4>' + (list.length ? '<ul class="sm-xnear">' + list.map(function (o) {
      var n = o.w;
      return '<li><button type="button" data-act="more" data-id="' + esc(n.id) + '"><span><b>' + esc(n.naam) + '</b><small>' + esc(x.TYPE_LABEL[n.type] || n.type) + ' · ' + (n.nacht ? 'nachtvissen' : 'alleen overdag') + (saved.indexOf(n.id) > -1 ? ' · ♥ bewaard' : '') + '</small></span><span>' + (w.exact && n.exact && !w.approx && !n.approx ? '' : '≈ ') + fmtKm(o.km) + '</span></button></li>';
    }).join('') + '</ul><p class="sm-xmeta">Afstanden hemelsbreed.</p>' : '<p>Geen andere wateren binnen 50 km.</p>');
  }

  function add(sheet, w) {
    var inner = sheet.querySelector('.sm-sheet-in');
    if (!inner || inner.querySelector('.sm-xtra')) return;
    var d = document.createElement('div');
    d.className = 'sm-xtra';
    d.innerHTML = '<section class="sm-xbox" data-x="weer"></section>' + (w.type === 'rivier' ? '<section class="sm-xbox" data-x="rivier"></section>' : '') +
      '<div class="sm-xrow"><section class="sm-xbox">' + route(w) + '</section><section class="sm-xbox">' + near(w) + '</section></div>';
    inner.appendChild(d);
    /* de oude kaartlink is nu dubbel */
    [].forEach.call(inner.querySelectorAll('.sm-dlinks a[href^="https://www.google.com/maps"]'), function (a) { a.remove(); });
    [].forEach.call(d.querySelectorAll('.sm-xnear button'), function (b) {
      b.addEventListener('click', function () {
        var next = X().state.waters.filter(function (o) { return o.id === b.getAttribute('data-id'); })[0];
        if (!next) return;
        var close = inner.querySelector('.sm-dx') || inner.querySelector('.sm-btn');
        if (close) close.click();
        X().openDetail(next);
      });
    });
    load(d.querySelector('[data-x="weer"]'), 'Omstandigheden', function () { return weather(w); });
    if (w.type === 'rivier') load(d.querySelector('[data-x="rivier"]'), 'Rivierstand', function () { return river(w); });
  }

  /* Grote fotoslider bovenin het venster (29-12-2026). Vegen, knoppen of pijltjestoetsen. */
  function gallery(sheet, w) {
    var inner = sheet.querySelector('.sm-sheet-in'), x = X();
    if (!inner || !x || inner.querySelector('.sm-gal')) return;
    if (!document.getElementById('sm-galcss')) {
      var st = document.createElement('style'); st.id = 'sm-galcss';
      st.textContent = '.sm-gal{position:relative;flex:0 0 auto;width:100%;margin:4px 0 12px;aspect-ratio:16/9;max-height:56vh;border-radius:16px;overflow:hidden;background:#2D2A26}' +
        '.sm-gal-track{display:flex;width:100%;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.sm-gal-track::-webkit-scrollbar{display:none}' +
        '.sm-gal-slide{flex:0 0 100%;width:100%;height:100%;margin:0;scroll-snap-align:start}.sm-gal-slide img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}' +
        '.sm-gal button{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(29,28,26,.8);color:#FAF6F1;display:grid;place-items:center;cursor:pointer}.sm-gal button[hidden]{display:none}.sm-gal button svg{width:20px;height:20px}' +
        '.sm-gal-prev{left:12px}.sm-gal-next{right:12px}.sm-gal button:focus-visible,.sm-gal a:focus-visible,.sm-gal-track:focus-visible{outline:2px solid #FAF6F1;outline-offset:-4px}' +
        '.sm-gal-n,.sm-gal a{position:absolute;bottom:10px;padding:3px 10px;border-radius:999px;background:rgba(29,28,26,.75);color:#FAF6F1;font-size:12px;line-height:1.5}.sm-gal-n{left:10px}.sm-gal a{right:10px;max-width:65%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-decoration:none}.sm-gal-n[hidden],.sm-gal a[hidden]{display:none}' +
        '.sm-gal-load{position:absolute;inset:0;display:grid;place-items:center;margin:0;color:#D3C8BC;font-size:14px}' +
        '@media (max-width:760px){.sm-gal{aspect-ratio:4/3}}';
      document.head.appendChild(st);
    }
    var g = document.createElement('div');
    g.className = 'sm-gal';
    g.setAttribute('role', 'group'); g.setAttribute('aria-roledescription', 'carrousel'); g.setAttribute('aria-label', 'Foto’s van ' + w.naam);
    g.innerHTML = '<div class="sm-gal-track" tabindex="0"></div><p class="sm-gal-load">Foto’s laden…</p>' +
      '<button type="button" class="sm-gal-prev" aria-label="Vorige foto" hidden>' + x.IC.chevL + '</button><button type="button" class="sm-gal-next" aria-label="Volgende foto" hidden>' + x.IC.chevR + '</button>' +
      '<span class="sm-gal-n" aria-live="polite" hidden></span><a target="_blank" rel="noopener" hidden></a>';
    inner.insertBefore(g, inner.querySelector('.sm-dgrid'));
    var track = g.querySelector('.sm-gal-track'), prev = g.querySelector('.sm-gal-prev'), next = g.querySelector('.sm-gal-next'), count = g.querySelector('.sm-gal-n'), credit = g.querySelector('a');
    var list = [], cur = 0;
    function load1(i) { var s = track.children[i], img = s && s.firstChild; if (img && !img.getAttribute('src')) img.src = img.getAttribute('data-src'); }
    function paint() {
      var p = list[cur]; if (!p) return;
      load1(cur); load1(cur + 1); load1(cur - 1);
      var meer = list.length > 1;
      prev.hidden = next.hidden = count.hidden = !meer;
      var txt = (cur + 1) + ' / ' + list.length; if (count.textContent !== txt) count.textContent = txt;
      credit.hidden = !(p.aerial || p.author);
      credit.textContent = p.aerial ? 'Luchtfoto © IGN' + (w.approx ? ' · ligging bij benadering' : '') : 'Foto: ' + [p.author, p.license].filter(Boolean).join(' · ');
      credit.href = p.link || '#';
    }
    function go(i) {
      cur = (i + list.length) % list.length; paint();
      var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: cur * track.clientWidth, behavior: still ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    g.addEventListener('keydown', function (e) {
      if (list.length < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    });
    var t;
    track.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { var i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i !== cur && list[i]) { cur = i; paint(); } }, 100);
    });
    function weg() { g.remove(); }
    x.getPhotos(w).then(function (ph) {
      list = (ph || []).filter(function (p) { return !p.sfeer && p.src; }).slice();
      if (!list.length) return weg();
      list.forEach(function (p, i) {
        var f = document.createElement('figure'), img = document.createElement('img');
        f.className = 'sm-gal-slide';
        img.alt = (p.aerial ? 'Luchtfoto van ' : 'Foto ' + (i + 1) + ' bij ') + w.naam;
        /* de luchtfoto is hier groter nodig dan op de tegel */
        img.setAttribute('data-src', p.aerial ? p.src.replace('WIDTH=980&HEIGHT=700', 'WIDTH=1680&HEIGHT=1200') : p.src);
        img.onload = function () { var l = g.querySelector('.sm-gal-load'); if (l) l.remove(); };
        img.onerror = function () {
          var k = list.indexOf(p); if (k < 0) return;
          list.splice(k, 1); f.remove();
          if (!list.length) return weg();
          if (cur >= list.length) cur = 0;
          paint();
        };
        f.appendChild(img); track.appendChild(f);
      });
      paint();
    }).catch(weg);
  }

  var lastId = null;
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-act="more"]'); if (t) lastId = t.getAttribute('data-id'); }, true);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
      if (n.nodeType !== 1 || !n.classList.contains('sm-sheet') || !lastId || !X()) return;
      var w = X().state.waters.filter(function (o) { return o.id === lastId; })[0];
      if (w) { gallery(n, w); add(n, w); }
    }); });
  }).observe(document.body, { childList: true });
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (5)', e);
  }
})();
