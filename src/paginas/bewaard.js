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
