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
      (w.status ? '<p class="sm-tnote" title="' + e(w.status) + '">⚠ ' + e(w.status) + '</p>' : '') +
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
      if (!img.src) img.src = p.src;
      [].forEach.call(box.children, function (m, k) { m.classList.toggle('on', k === cur); });
      [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
      cr.hidden = !(p.author || p.aerial || p.sfeer); cr.textContent = p.aerial ? '© IGN – luchtfoto' : p.sfeer ? 'Illustratie · nog geen foto' : (p.author ? '© ' + p.author : ''); if (p.sfeer) cr.removeAttribute('href'); else cr.href = p.link || '#';
    }
    a.querySelector('.prev').addEventListener('click', function () { show(cur - 1); });
    a.querySelector('.next').addEventListener('click', function () { show(cur + 1); });
    x.getPhotos(w).then(function (ph) {
      list = ph || [];
      list.forEach(function (p, i) {
        var img = document.createElement('img'); img.alt = i === 0 ? 'Foto bij ' + w.naam : ''; img.decoding = 'async';
        img.onerror = function () { img.remove(); list.splice(list.indexOf(p), 1); if (cur >= list.length) cur = 0; dots.innerHTML = list.length > 1 ? list.map(function () { return '<i></i>'; }).join('') : ''; show(cur); };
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
    bar.innerHTML = '<p>' + list.length + (list.length === 1 ? ' bewaard water' : ' bewaarde wateren') + '</p>' +
      '<button type="button" class="sm-mapsbtn">' + DL + 'Alles naar Google Maps (KML)</button>' +
      '<details class="sm-mapshelp"><summary>Hoe zet ik mijn stekken in Google Maps?</summary><ol>' +
      '<li><b>Eén water:</b> klik op een kaart op <b>Google Maps</b> en tik daar op <b>Opslaan</b> om het aan een eigen lijst toe te voegen (bijv. "StekMatch").</li>' +
      '<li><b>Alles tegelijk:</b> klik op <b>Alles naar Google Maps (KML)</b>, ga naar <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener">Google My Maps</a>, kies <b>Nieuwe kaart maken</b> → <b>Importeren</b> en selecteer het bestand. De kaart staat daarna ook in de Google Maps-app bij je opgeslagen kaarten.</li>' +
      '<li>Wateren zonder exacte ligging krijgen de pin in het centrum van de plaats; dat staat er dan bij.</li></ol></details>';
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
 * Pagina /bewaard (4) – filters en sorteren (11-12-2026)
 * Wordt aangeroepen vanuit renderSaved() in swipe-app.js via window.SMFilter.
 */
(function () {
  try {
  var KEY = 'sm-bewaard-filters';
  var F = { q: '', deps: [], nacht: 'alle', ha: 'alle', sort: 'afstand' };
  try { var st = JSON.parse(localStorage.getItem(KEY) || 'null'); if (st) for (var k in F) if (st[k] != null) F[k] = st[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) {} }
  var open = null;
  var css = document.createElement('style');
  css.textContent =
    '.sm-fbox{margin:4px 0 8px;border:1px solid var(--line);border-radius:20px;background:rgba(250,246,241,.04)}' +
    '.sm-fbox>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;font-weight:700;font-size:15px}' +
    '.sm-fbox>summary::-webkit-details-marker{display:none}' +
    '.sm-fbox>summary small{font-weight:500;color:var(--muted);font-size:13px}' +
    '.sm-fbox[open]>summary{border-bottom:1px solid var(--line)}' +
    '.sm-fin{display:flex;flex-wrap:wrap;gap:14px 20px;padding:14px 16px 16px;align-items:flex-end}' +
    '.sm-fg{display:flex;flex-direction:column;gap:6px;min-width:0}' +
    '.sm-fg>span{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.sm-fseg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.sm-fseg button,.sm-fdep>summary{height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--cream);font:inherit;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}' +
    '.sm-fseg button[aria-pressed=true]{background:var(--cream);color:#302D28;border-color:var(--cream)}' +
    '.sm-fq,.sm-fsort{height:36px;border-radius:999px;border:1px solid var(--line);background:rgba(250,246,241,.06);color:var(--cream);font:inherit;font-size:14px;padding:0 14px;min-width:0}' +
    '.sm-fq{width:220px}.sm-fq::placeholder{color:var(--muted)}' +
    '.sm-fsort option{color:#302D28}' +
    '.sm-fdep{position:relative}.sm-fdep>summary{list-style:none}.sm-fdep>summary::-webkit-details-marker{display:none}' +
    '.sm-fdep[open]>summary,.sm-fdep.is-on>summary{background:var(--cream);color:#302D28;border-color:var(--cream)}' +
    '.sm-fdl{position:absolute;z-index:20;top:42px;left:0;min-width:240px;max-height:320px;overflow:auto;background:#1D1A16;border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:0 16px 32px rgba(0,0,0,.35)}' +
    '.sm-fdl label{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;font-size:14px;cursor:pointer}' +
    '.sm-fdl label:hover{background:rgba(250,246,241,.06)}.sm-fdl input{accent-color:var(--accent);width:16px;height:16px}' +
    '.sm-fdl em{font-style:normal;color:var(--muted);margin-left:auto}' +
    '.sm-fcount{font-size:14px;color:var(--muted);margin-left:auto;display:flex;gap:12px;align-items:center;align-self:center}' +
    '.sm-freset{background:none;border:none;color:var(--cream);text-decoration:underline;font:inherit;font-size:14px;cursor:pointer;padding:0}' +
    '@media (max-width:760px){.sm-fq{width:100%}.sm-fg.q{flex:1 1 100%}.sm-fcount{margin-left:0;flex:1 1 100%}.sm-fdl{min-width:220px}}';
  document.head.appendChild(css);
  function active() { return (F.q ? 1 : 0) + (F.deps.length ? 1 : 0) + (F.nacht !== 'alle' ? 1 : 0) + (F.ha !== 'alle' ? 1 : 0); }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function apply(all) {
    var X = window.SMX, saved = X ? X.state.saved : [];
    var q = norm(F.q).trim();
    var out = all.filter(function (w) {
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
    var by = {
      afstand: function (a, b) { return (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km); },
      grootte: function (a, b) { return (b.ha == null ? -1 : b.ha) - (a.ha == null ? -1 : a.ha); },
      recent: function (a, b) { return saved.indexOf(b.id) - saved.indexOf(a.id); },
      az: function (a, b) { return String(a.naam).localeCompare(String(b.naam), 'nl', { sensitivity: 'base' }); }
    };
    return out.sort(by[F.sort] || by.afstand);
  }
  function seg(name, opts) {
    return '<div class="sm-fseg" role="group">' + opts.map(function (o) { return '<button type="button" data-smf="' + name + '" data-v="' + o[0] + '" aria-pressed="' + (F[name] === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function bar(all, list) {
    var X = window.SMX, e = X.esc;
    var deps = {};
    all.forEach(function (w) { if (!deps[w.nr]) deps[w.nr] = { naam: w.dep, n: 0 }; deps[w.nr].n++; });
    F.deps = F.deps.filter(function (d) { return deps[d]; });
    var keys = Object.keys(deps).sort(function (a, b) { return deps[a].naam.localeCompare(deps[b].naam, 'fr'); });
    var n = active();
    var depLabel = !F.deps.length ? 'Alle departementen' : F.deps.length === 1 ? e(deps[F.deps[0]].naam) : F.deps.length + ' departementen';
    var box = document.createElement('details');
    box.className = 'sm-fbox';
    if (open === null) open = window.matchMedia('(min-width: 761px)').matches;
    box.open = open;
    box.addEventListener('toggle', function () { open = box.open; });
    box.innerHTML = '<summary><span>Filters en sorteren' + (n ? ' (' + n + ')' : '') + '</span><small>' + list.length + ' van ' + all.length + '</small></summary>' +
      '<div class="sm-fin">' +
      '<label class="sm-fg q"><span>Zoeken</span><input class="sm-fq" type="search" placeholder="Naam van het water" value="' + e(F.q) + '" data-smf="q"></label>' +
      '<div class="sm-fg"><span>Departement</span><details class="sm-fdep' + (F.deps.length ? ' is-on' : '') + '"><summary>' + depLabel + ' ▾</summary><div class="sm-fdl">' +
      keys.map(function (k) { return '<label><input type="checkbox" data-smf="dep" value="' + e(k) + '"' + (F.deps.indexOf(k) > -1 ? ' checked' : '') + '>' + e(deps[k].naam) + ' (' + e(k) + ')<em>' + deps[k].n + '</em></label>'; }).join('') +
      '</div></details></div>' +
      '<div class="sm-fg"><span>Nachtvissen</span>' + seg('nacht', [['alle', 'Alle'], ['nacht', 'Nachtvissen'], ['dag', 'Alleen overdag']]) + '</div>' +
      '<div class="sm-fg"><span>Grootte</span>' + seg('ha', [['alle', 'Alle'], ['klein', '&lt; 20 ha'], ['middel', '20–250 ha'], ['groot', '&gt; 250 ha']]) + '</div>' +
      '<label class="sm-fg"><span>Sorteren</span><select class="sm-fsort" data-smf="sort">' +
      [['afstand', 'Afstand'], ['grootte', 'Grootte'], ['recent', 'Laatst bewaard'], ['az', 'Naam (A–Z)']].map(function (o) { return '<option value="' + o[0] + '"' + (F.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select></label>' +
      '<div class="sm-fcount">' + list.length + ' van ' + all.length + ' wateren' + (n ? ' <button type="button" class="sm-freset" data-smf="reset">Filters wissen</button>' : '') + '</div>' +
      '</div>';
    return box;
  }
  var depOpen = false;
  function rerender(focusQ, caret) {
    save();
    if (!window.SMX || !window.SMX.renderSaved) return;
    window.SMX.renderSaved();
    if (depOpen) { var d = document.querySelector('.sm-fdep'); if (d) d.open = true; }
    if (focusQ) { var i = document.querySelector('.sm-fq'); if (i) { i.focus(); try { i.setSelectionRange(caret, caret); } catch (e) {} } }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('button[data-smf]');
    if (t) {
      var k = t.getAttribute('data-smf');
      if (k === 'reset') { F.q = ''; F.deps = []; F.nacht = 'alle'; F.ha = 'alle'; depOpen = false; }
      else F[k] = t.getAttribute('data-v');
      rerender();
      return;
    }
    var d = document.querySelector('.sm-fdep[open]');
    if (d && !d.contains(ev.target)) { d.open = false; depOpen = false; }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t.getAttribute) return;
    var k = t.getAttribute('data-smf');
    if (k === 'dep') {
      F.deps = [].slice.call(document.querySelectorAll('input[data-smf="dep"]:checked')).map(function (x) { return x.value; });
      depOpen = true; rerender();
    } else if (k === 'sort') { F.sort = t.value; rerender(); }
  });
  var qt;
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t.getAttribute || t.getAttribute('data-smf') !== 'q') return;
    clearTimeout(qt);
    qt = setTimeout(function () { F.q = t.value; rerender(true, t.selectionStart); }, 200);
  });
  window.SMFilter = { apply: apply, bar: bar };
  } catch (e) {
    console.error('[StekMatch] Pagina /bewaard (4) filters', e);
  }
})();
