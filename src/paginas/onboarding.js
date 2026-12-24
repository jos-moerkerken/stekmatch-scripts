/*
 * Onboarding: beeldvlak
 * Herkomst: code embed op /onboarding
 */
(function () {
  try {
  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('onboarding');
    var vis = document.querySelector('[data-ob="visual"]');
    if (!root || !vis) return;
    vis.classList.add('is-live');
    var imgs = Array.prototype.slice.call(vis.querySelectorAll('[data-ob-img]'));
    var steps = Array.prototype.slice.call(root.querySelectorAll('.ob-step'));
    var intro = root.querySelector('[data-ob="intro"]');
    var sum = document.createElement('div');
    sum.className = 'ob-vsum';
    vis.appendChild(sum);

    var L = {
      nachtvissen: { eis: 'Nachtvissen is een eis', fijn: 'Nachtvissen is fijn' },
      boot: { geen: 'Zonder boot', rubberboot: 'Met rubberboot', voerboot: 'Met voerboot', beide: 'Met rubber- en voerboot' },
      watertypes: { kanaal: 'kanaal', 'groot-water': 'groot water', rivier: 'rivier', meer: 'meer', 'kleine-plassen': 'kleine plassen' }
    };
    function q(s) { return root.querySelector(s); }
    function radio(name) { var el = q('[data-field="' + name + '"]:checked'); return el ? el.getAttribute('data-value') : ''; }
    function group(name) { return Array.prototype.slice.call(root.querySelectorAll('[data-group="' + name + '"]:checked')).map(function (el) { return el.getAttribute('data-value'); }); }
    function val(name) {
      var el = q('[data-field="' + name + '"]');
      if (!el) return '';
      if (el.type === 'radio') return radio(name);
      if (el.type === 'checkbox') return el.checked ? 'ja' : 'nee';
      return (el.value || '').trim();
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function stepKey() {
      var eigen = root.querySelectorAll('[data-ob="naam"],[data-ob="klaar"],[data-ob="intro"]');
      for (var s = 0; s < eigen.length; s++) if (eigen[s].style.display !== 'none') return 'intro';
      for (var i = 0; i < steps.length; i++) if (steps[i].style.display === 'flex') return String(i + 1);
      return '1';
    }

    // data-ob-when="boot=voerboot" of "watertypes=rivier": toon dit beeld i.p.v. het standaardbeeld van de stap.
    function matches(img) {
      var w = img.getAttribute('data-ob-when');
      if (!w) return false;
      var p = w.split('='), name = (p[0] || '').trim(), want = (p[1] || '').trim();
      if (root.querySelector('[data-group="' + name + '"]')) return group(name).indexOf(want) > -1;
      return val(name) === want;
    }

    function lines(upto) {
      var out = [];
      var gbBox = q('.ob-gb');
      if (gbBox && gbBox.classList.contains('is-dep')) {
        var c = gbBox.querySelector('[data-gb-count]');
        var t = c ? c.textContent.trim() : '';
        if (t && !/^(Kies|Je hebt)/.test(t)) out.push(t);
      } else {
        var w = val('woonplaats'), km = val('max-km'), off = val('geen-max-km') === 'ja';
        if (w) out.push('Vanaf ' + w + (off ? ' · geen max. afstand' : km ? ' · max. ' + km + ' km' : ''));
      }
      if (upto >= 2 && L.nachtvissen[radio('nachtvissen')]) out.push(L.nachtvissen[radio('nachtvissen')]);
      if (upto >= 3 && L.boot[radio('boot')]) out.push(L.boot[radio('boot')]);
      if (upto >= 4) {
        var m = group('maanden');
        if (m.length) out.push('Vissen in ' + (m.length <= 4 ? m.join(', ') : m[0] + ' t/m ' + m[m.length - 1]));
      }
      if (upto >= 5) {
        var t2 = group('watertypes').map(function (v) { return L.watertypes[v] || v; });
        if (t2.length) out.push(cap(t2.join(', ')));
      }
      return out;
    }


    // ---- Desktop: voortgang + knop in een vaste balk onderaan ----
    var section = vis.parentElement;
    var topEl = q('.ob-top'), bottomEl = q('.ob-bottom');
    var back = q('[data-ob="back"]'), prog = q('.ob-progress'), count = q('[data-ob="count"]');
    var err = q('[data-ob="error"]'), next = q('[data-ob="next"]');
    var dbar = document.createElement('div');
    dbar.className = 'ob-dbar';
    dbar.innerHTML = '<div class="ob-dbar-l"></div><div class="ob-dbar-r"></div>';
    root.appendChild(dbar);
    var mq = window.matchMedia('(min-width: 992px)');
    function place() {
      if (!topEl || !bottomEl || !next) return;
      var l = dbar.firstChild, r = dbar.lastChild;
      if (mq.matches) { [back, count, prog].forEach(function (el) { if (el) l.appendChild(el); }); [err, next].forEach(function (el) { if (el) r.appendChild(el); }); }
      else { [back, prog, count].forEach(function (el) { if (el) topEl.appendChild(el); }); [err, next].forEach(function (el) { if (el) bottomEl.appendChild(el); }); }
    }
    if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
    place();

    // Extra eisen bovenop de bestaande: woonplaats bij stap 1, minstens één maand bij stap 4.
    function extraMsg(key) {
      if (key === '1' && !val('woonplaats')) return 'Vul je woonplaats in';
      if (key === '4' && !group('maanden').length) return 'Kies minstens één maand';
      return '';
    }
    if (next) next.addEventListener('click', function (e) {
      if (extraMsg(stepKey())) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    var lastHtml = '';
    function update() {
      var key = stepKey(), pick = null;
      imgs.forEach(function (img) { if (!pick && img.getAttribute('data-ob-img') === key && matches(img)) pick = img; });
      if (!pick) imgs.forEach(function (img) { if (!pick && img.getAttribute('data-ob-img') === key && !img.getAttribute('data-ob-when')) pick = img; });
      if (pick) imgs.forEach(function (img) { img.classList.toggle('is-active', img === pick); });


      section.classList.toggle('ob-is-intro', key === 'intro');
      dbar.classList.toggle('is-on', key !== 'intro');
      var msg = extraMsg(key);
      if (msg && next) {
        next.classList.add('is-disabled');
        next.setAttribute('aria-disabled', 'true');
        if (next.textContent !== msg) next.textContent = msg;
      }

      var ls = key === 'intro' ? [] : lines(+key);
      var html = ls.length ? '<p class="ob-vsum-t">Jouw trip</p><ul>' + ls.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '';
      if (html !== lastHtml) { if (html) sum.innerHTML = html; lastHtml = html; }
      sum.classList.toggle('is-on', !!html);
    }

    var raf = 0;
    function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }
    new MutationObserver(schedule).observe(root, { subtree: true, attributes: true, attributeFilter: ['style', 'class'], childList: true, characterData: true });
    root.addEventListener('change', schedule);
    root.addEventListener('input', schedule);
    root.addEventListener('click', schedule);
    update();
    // Het juiste scherm staat klaar: toon de pagina (verborgen door de head code van /onboarding).
    document.documentElement.classList.remove('sm-ob-wacht');
  });
  } catch (e) {
    console.error('[StekMatch] Onboarding: beeldvlak', e);
  }
})();

/*
 * Pagina /onboarding
 * Herkomst: Page settings > Footer code
 */
(function () {
  try {
  (function () {
    // Pas deze waarde aan als de swipe-pagina een andere URL krijgt.
    var REDIRECT = '/vind-een-stek';

    var root = document.getElementById('onboarding');
    if (!root) return;
    var form = root.querySelector('form');
    var steps = Array.prototype.slice.call(root.querySelectorAll('.ob-step'));
    var q = function (s) { return root.querySelector(s); };
    var bar = q('[data-ob="bar"]'), count = q('[data-ob="count"]');
    var next = q('[data-ob="next"]'), back = q('[data-ob="back"]'), err = q('[data-ob="error"]');
    var km = q('[data-field="max-km"]'), noKm = q('[data-field="geen-max-km"]');
    var kmLabel = q('[data-ob="km-label"]'), kmHint = q('[data-ob="km-hint"]'), kmCard = q('[data-ob="km-card"]');
    var haMin = q('[data-ob="ha-min"]'), haMax = q('[data-ob="ha-max"]'), haLabel = q('[data-ob="ha-label"]');
    var current = 0, saving = false;
    var intro = q('[data-ob="intro"]'), startBtn = q('[data-ob="start"]');
    var topEl = q('.ob-top'), formEl = q('.ob-form'), bottomEl = q('.ob-bottom');
    function showIntro(on) {
      if (!intro) return;
      intro.style.display = on ? 'flex' : 'none';
      [topEl, formEl, bottomEl].forEach(function (el) { if (el) el.style.display = on ? 'none' : ''; });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ---- Gebied: afstand of departementen (sinds 3-12-2026) ----
    var GB_CSV = window.SM_SHEET_CSV_URL || 'https://docs.google.com/spreadsheets/d/1VbS_PT6yy8WhqZC0PLIZh7SHLMIMAmqfeGNjqiCUC0U/gviz/tq?tqx=out:csv&sheet=Wateren';
    var GB_PATHS = {"01":"M382 290l-1 12 7 9 7 0 7 1 3-5 11 15 6-7 2-11 0-10 5-1 1-5 8-8-4-3-7 7-14 1-10-10-4-3-11-1z","02":"M353 103l-1-13 8-7 0-14-3-1-17-5-22 3-3 9 1 10-1 20-4 9 3 6 4 6 13 10 5-7 1-21 11-5z","03":"M312 255l-11 3-7 8-9 5-3 6 2 5 6 3 4 7 10-3 12 7 19 4 4 4 5-3-2-14 5-2 4-11-10-6-5-10-16 4z","04":"M418 400l-7 4 4 11 6 10 11 2 7-5 17 0 8-11-6-9 8-11-1-9 4-7-11 6-2 5-12-1-10 1-5 3-6 10z","05":"M441 349l-2 6 6 4 0 5-9 0-13 8-6 6-2 7 3 15 5-1 6-10 5-3 10-1 12 1 2-5 11-6 2-7-10-7 0-6-5-5-9 3z","06":"M466 391l-8 11 6 9-8 11 11 10 1 7 9-10 10-3 4-8 6-6 1-10-10 2-17-6z","07":"M370 343l-13 20-11 7 5 16 2 8 8 2 4-4 6 0 6 4 0-3 2-13 3-4-1-7 5-9-1-4-2-16-2-4z","08":"M360 69l0 14-8 7 1 13 8 1 8 6 20 3 6-9-1-7 13-7-18-11-6-10-5-2-9 4z","09":"M259 450l-8-1-11 9-6-1-3 7-7 5 2 5 8 2 4 4 6-1 5 7 4-3 10 4 15-5-7-11-2-13-8-3z","10":"M328 163l13 13 6 13 16 1 16-5 7-11-1-8-6-3-1-8-6 0-8-5-1-6-9 1-8 9-10 0-3-4-6 8z","11":"M259 450l2 5 8 3 2 13 7 11 8-3-2-6 17 0 5-4 7 4 0-6 8-14-14-6-5 4-7-2-1-7-12-2-10 1-5 1z","12":"M280 377l-15 8 2 7 4 11 4-3 15 8 4 11 4 6 11 2 5 0 0-7 6 1 5-6 4-5-3-9-8-4-1-10-7-11-5-12-5-4-6 11-5 5z","13":"M381 415l-4 3-2 10-4-1-4 8-7 5 12 0 3 5 7 1 6-5 5 6 10-2 3 6 12 4 0-12 3-17-6 3-22-7-3-4z","14":"M147 106l1 7 8 6-1 9-10 9 13 5 17-7 9 2 13-7 11 0 0-12-4-6-1-11-21 9-7-3z","15":"M292 330l-1 5-12 10-1 7-4 5 4 9 2 11 9-1 5-5 6-11 5 4 5 12 3-9 13-9-6-17-5-5-3 4-7-6z","16":"M187 302l0 7-12 6 0 5 6 7-1 11 7 2 5 5 5 0 4-10 11-10 5-9 12-13-5-10-14 4-11-2-9 2z","17":"M146 283l-2 5 5 12-3 11-4 6 16 11 5 10 11 2 2 7 9 4 5-1 2-5-5-5-7-2 1-11-6-7 0-5 12-6 0-7-7-6-13-3-6-10-10-3z","18":"M281 208l0 10-6 3 2 6-12 4 11 13-2 14 5 6-1 12 4 1 3-6 9-5 7-8 11-3 2-9-3-17-5-5 0-10-7 2-6-5z","19":"M267 317l-16 8-10 6-1 10 3 7 6 7 8 0 6 5 11-3 4-5 1-7 12-10 1-5-1-15-6 3-14-4z","21":"M363 190l1 10-8 15-1 9 4 11 21 13 8-3 13 0 5-6 6-13-6-17-15-5-4-14-8-5z","22":"M45 147l5 8-3 8 4 6-2 6 12 3 9-4 11 5 11-2 8 1 13-12 1-12-3-1-4-3-8-4-13 8-15-13-3-6-12 4-5-2z","23":"M278 276l-14 0-16 5 2 9 5 18 12 4 0 5 4-3 14 4 6-3-3-5 7-11-1-7-4-7-6-3-2-5z","24":"M217 316l-5 9-11 10-4 10-5 0-2 5 4 2-3 12 12 5 5 7 9-4 7 1 10 6 10-9 5-7 0-8-6-7-3-7 1-10-5-2-4-7-8 2z","25":"M463 211l-19 4-3 4-11 6-11 3 5 7-3 7 9 3 0 4 8 6-5 11 3 3 12-11 3-13 5-1 13-14 0-11z","26":"M383 340l2 16 1 4-5 9 1 7-3 4-2 13 7 5 9-4 13 6 5 4 7-4-3-15 2-7 6-6-13-4 1-12-13-5 0-9-7-5z","27":"M203 101l1 11 4 6 0 12 13 10 3 7 14-6 6 0 7-11 5-8 3-9 1-10-14-3-4 6-9 3-5-5-10-1-6-5-7 3z","28":"M224 147l6 8-1 7-6 4 0 9 2 5 7-2 8 10 12-1 4-5 10-1 5-12-3-10-3 1-11-15 1-9-4-6-7 11-6 0z","29":"M45 147l-6-2-21 1-17 9-1 7 13 10 4 7-3 8 4 7 15 0 5 4 12 2 1-5 2-6-7-2-3-9 6-3 2-6-4-6 3-8z","30":"M326 401l3 9-4 5 9 3 6-6 17 13-2 10 5 5 7-5 4-8 4 1 2-10 4-3 4-3-6-7-2-9-6-4-6 0-4 4-8-2-2-8-3 5 1 10-6 3-14 0z","31":"M230 422l5 8 0 6-4 7-9-1-6 6-3 12 4 7-7 4 1 10 8-1 1-8 6 2-2-5 7-5 3-7 6 1 11-9 8 1 8-8 5-1-5-4-12-16-1-6-14 8z","32":"M194 412l-10 5-2 16 6 0 8 4 3 8 17 3 6-6 9 1 4-7 0-6-5-8-9-15-6 0-12 4z","33":"M163 338l-13-10-5 2-2 34 2 6-4 15 7-3 10 6 4-2 14 9 10 3 6-7-1-8 7-6-1-5 6-3-12-5 3-12-4-2-5 1-9-4-2-7z","34":"M325 415l-5 6-6-1 0 7-5 0-13 7-2 8 1 7 7 2 5-4 14 6 11-3 6-6 9-7 8-2 2-10-17-13-6 6z","35":"M114 154l-1 12-13 12 2 8 6 5 0 16 5-3 12-1 11-7 6 3 0-2 3-9 6-2-4-15 3-4-1-11-8-1-9 2-3-8z","36":"M244 233l-3 9-8 3-2 12-5 1 1 7 10 7 1 7 10 2 16-5 14 0 1-12-5-6 2-14-11-13-10-3z","37":"M216 204l-9 7-6-2-1 6-5 12-1 7 9 9 1 5 15-3 7 13 5-1 2-12 8-3 3-9-8-10-3-14-12-5z","38":"M416 322l-11-15-3 5-7-1 1 6-13 7-2 7 0 5 2 4 8-3 7 5 0 9 13 5-1 12 13 4 13-8 9 0 0-5-6-4 2-6-5-6 2-9-8-5-9 3z","39":"M412 226l-6 13-5 6 8 19-6 11 10 10 14-1 7-7 2-8-3-3 5-11-8-6 0-4-9-3 3-7-5-7z","40":"M182 433l2-16 10-5 3-8-11-1 0-5-10-3-14-9-4 2-10-6-7 3-2 19-6 27-2 5 9 2 5-3 7 3 4-3 13 0 4-2z","41":"M225 180l0 9-9 15 5 0 12 5 3 14 8 10 11-5 10 3 12-4-2-6 6-3 0-10-2-3-18 1-8-7-1-12-12 1-8-10z","42":"M347 285l-5 2 2 14-5 3 1 8 4 9 6 8-3 7 10-1 8 1 5 7 11-7 0-5-5-7-10-5 0-9-4-12 5-10-15 3z","43":"M347 336l-5 1-17-4-10 3 5 5 6 17 5 8 10 0 5 4 11-7 13-20-5-7-8-1z","44":"M93 218l-2 9 9 3 12 12 6 6 12 4-1-9 12-4 5 3-1-9-5-9 13-2 0-7-7-7-4-9-6-3-11 7-12 1-5 3 0 6z","45":"M309 176l-16 2-6-11-16 2-5 12-10 1-4 5 1 12 8 7 18-1 2 3 12 3 6 5 7-2 4-3-5-11 7-3 4-9z","46":"M249 355l0 8-5 7-10 9-3 2 3 9 9 8 24-6-2-7 15-8-2-11-4-9-11 3-6-5z","47":"M203 369l-6 3 1 5-7 6 1 8-6 7 0 5 11 1-3 8 9-1 12-4 6 0 7-7 1-9 5-1-3-9 3-2-10-6-7-1-9 4z","48":"M326 358l-13 9-3 9 7 11 1 10 8 4 3 3 14 0 6-3-1-10 3-5-5-16-5-4-10 0z","49":"M142 199l4 9 7 7 0 7-13 2 5 9 1 9 10 3 11-1 2-4 13-2 5 2 7-6 1-7 5-12 1-6-17-3-8-6-9 1-15-1-10-3z","50":"M147 106l-8-11 3-4-7-6-8 3-10 0 2 17 4 3 6 19 0 22 3 8 9-2 8 1 8 1 4-8-3-7-13-5 10-9 1-9-8-6z","51":"M353 103l-5 0-11 5-1 21-5 7-2 11 4 3 3 4 10 0 8-9 9-1 1 6 8 5 6 0 9-10 4 1-4-8 5-8-3-17-20-3-8-6z","52":"M378 155l1 8 6 3 1 8-7 11 8 5 4 14 15 5 4-5 9 0 0-8 7-6-9-9 1-5-8-15-19-12 0-3-4-1z","53":"M149 156l1 11-3 4 4 15-6 2-3 9 10 3 15 1 9-1-2-4 6-8-1-5 7-9-1-8 4-2-4-10-11 2-13 4-4-3z","54":"M410 97l9 5 1 13 5 9-4 8-1 11 2 14 9 8 20-3 5-4 7 5 13-7-2-2-21-12-6-2-3-7-15-9 3-12-5-15-5-4z","55":"M389 113l3 17-5 8 4 8 0 3 19 12 12-4-2-14 1-11 4-8-5-9-1-13-9-5-3-7-13 7 1 7z","56":"M51 195l3 9 9 1 3 5 12-2 15 10 15-5 0-6 0-16-6-5-2-8-8-1-11 2-11-5-9 4-12-3-6 3 3 9 7 2z","57":"M427 97l5 15-3 12 15 9 3 7 6 2 21 12 7-3 2-10-9-6 1-11 9 6 10 0 2-6-7-8-12 4-9-6-8 3-7-15-12-6-11 4z","58":"M306 214l0 10 5 5 3 17-2 9 8 7 16-4 7 3 11-5-1-8 3-11 2-2 1 0-4-11-28-10-17-3z","59":"M274 5l7 14 10 9 12 2 9 7-1 6 7 11-3 10 3 2 22-3 17 5 3-5-7-17-15 0-3-9-9 0-9-18-10 5-10-7-4-17z","60":"M263 82l-3 2 0 19-1 10 8 4 7-2 16 4 5 3 15 1 4-3-3-6 4-9 1-20-8 0-14 6-14-6z","61":"M158 142l3 7-4 8 4 3 13-4 11-2 4 10 9-5 8 0 1 7 6 5 10 4 0-9 6-4 1-7-6-8-3-7-13-10-11 0-13 7-9-2z","62":"M274 5l-14 4-6 6 0 28 3 2 6 0 12 10 14-2 1 5 16 6 9 0 3-10-7-11 1-6-9-7-12-2-10-9z","63":"M294 292l1 7-7 11 3 5 1 15 13 4 7 6 3-4 10-3 17 4 5-1 3-7-6-8-4-9-1-8-4-4-19-4-12-7z","64":"M182 433l-9 0-4 2-13 0-4 3-7-3-5 3-9-2-5 7 1 8 9 0-2 11 5-1 15 6 7-1 9 10 9-3 2-10 12-17-4-5-1-8z","65":"M188 433l1 8 4 5-12 17-2 10 12 8 7-2 13 2-1-10 7-4-4-7 3-12-17-3-3-8z","66":"M278 482l-15 5 0 5 12 6 7-4 12 5 11-6 8 0 0-20-7-4-5 4-17 0 2 6z","67":"M496 124l-2 6-10 0-9-6-1 11 9 6-2 10-7 3 2 2 3 12 11 6 4 5 7-13 3-18 11-10 4-8-9-5z","68":"M479 168l-10 18-4 10 6 5 5 14 10 4 8-9-3-7 5-15-2-9-4-5z","69":"M367 288l-5 10 4 12 0 9 10 5 5 7 2-7 13-7-1-6-7 0-7-9 1-12-5-7-10 1z","70":"M426 190l-7 6 0 8-9 0-4 5 6 17 7 2 11-3 11-6 3-4 19-4-2-10 3-4-9-8-5 3-10-2-4-6z","71":"M356 237l-3 11 1 8-11 5-7-3 5 10 10 6-4 11 5 6 15-3 0-4 10-1 5 7 6-19 11 1 4 3 6-11-8-19-13 0-8 3-21-13-1 0z","72":"M189 164l-4 2 1 8-7 9 1 5-6 8 2 4 8 6 17 3 6 2 9-7 9-15 0-9-2-5-10-4-6-5-1-7-8 0z","73":"M463 313l-13-6-6 11-17-7-3-7-2 11-6 7 5 10 9-3 8 5-2 9 5 6 6 4 9-3 9-1 11-7 2-8-7-6 0-7z","74":"M463 313l10-8-10-12 2-9-5-7-18 4 0 7-13 5-5 1 0 10 3 7 17 7 6-11z","75":"M288 136l-4-3 1 5z","76":"M247 63l-15 9-18 4-15 9-5 10 2 4 9 2 7-3 6 5 10 1 5 5 9-3 4-6 14 3 0-19 3-2-5-10z","77":"M294 145l-3 10 1 7-5 5 6 11 16-2 4-11 15-2-1-5 6-8-4-3 2-11-13-10-4-6-4 3-15-1-2 4 2 12z","78":"M279 132l-15-9-8-1-5 8 4 6-1 9 11 15 3-1 4-11 8-8z","79":"M156 245l11 20 0 15-6 3 6 10 13 3 7 6 3-5 9-2-8-18-1-14 2-11-5-12-5-2-13 2-2 4z","80":"M247 63l11 9 5 10 17 3 14 6 14-6 8 0-1-10 3-9-3-2-9 0-16-6-1-5-14 2-12-10-6 0z","81":"M271 403l-13 1-4 11 1 6 12 16 5 4 10-1 12 2 2-8 13-7-11-2-4-6-4-11-15-8z","82":"M234 390l-5 1-1 9-7 7 9 15 10 1 14-8 4-11 13-1-4-11-24 6z","83":"M421 426l-3 17 0 12 6 7 7-3 20-2 7-3 2-11 8-4-1-7-11-10-17 0-7 5-11-2z","84":"M377 396l2 9 6 7-4 3 9 3 3 4 22 7 6-3 0-1-6-10-4-11-5-4-13-6-9 4-7-5z","85":"M146 242l-5-3-12 4 1 9-12-4-6-6-7 8 1 4 11 12 2 6 18 9 9 2 5-3 10 3 6-3 0-15-11-20z","86":"M187 240l5 12-2 11 1 14 8 18 11 2 14-4 3-9 11-5-1-7-10-7-1-7-7-13-15 3-1-5-9-9z","87":"M224 293l5 10-12 13 7 8 8-2 4 7 5 2 10-6 16-8 0-5-12-4-5-18-2-9-10-2-11 5z","88":"M410 161l8 15-1 5 9 9 10-6 4 6 10 2 5-3 9 8 1-1 4-10 10-18-3-12-13 7-7-5-5 4-20 3-9-8z","89":"M309 176l7 12-4 9-7 3 5 11 17 3 28 10 1-9 8-15-1-10-16-1-6-13-13-13-15 2z","90":"M464 197l-3 4 2 10 6 8 7-4-5-14-6-5z","91":"M280 140l-8 8-4 11 3 10 16-2 5-5-1-7 3-10-10-3z","92":"M283 130l-4 2 1 8 4 2 1-4-1-5z","93":"M293 126l-10 4 1 3 4 3 7 2z","94":"M285 138l-1 4 10 3 1-7-7-2z","95":"M295 122l-5-3-16-4-7 2-8-4-3 9 8 1 15 9 4-2 10-4z"};
    var GB_INSET = {"75":"M74 373l9 2 0 7-5 0-7-3-7 4-7-1-10-4-10-6 1-5 5-3 4 1 8-7 13 0 5 9z","92":"M50 343l6 2 2 4-3 4 0 5-8 7-4-1-5 3-1 5 10 6 10 4-2 9 1 2-3 7 2 2-1 6-9-9-7-2-1-3-4-6-4 0-1-5-5-1-1-5 1-11 3-6 6-4 13-12z","93":"M100 326l5 5-1 7 3 4 1 9-1 9-4 8 5 12 0 5-12-11-10-5-12 4-1-6-5-9-13 0 0-5 3-4-2-4-6-2 1-4 7 3 2-4 8-1 4 5 10 0 1-3 10-5 3-7z","94":"M57 382l7 1 7-4 7 3 5 0 0-7-9-2 12-4 10 5 12 11 2 10-4 9 0 5-3 5 1 5-4 1-4-3-3-9-3-2-9 4-8 1-8 0-3-6-7-3-2-2 3-7-1-2z"};
    var GB_NAMES = {"01":"Ain","02":"Aisne","03":"Allier","04":"Alpes-de-Haute-Provence","05":"Hautes-Alpes","06":"Alpes-Maritimes","07":"Ardèche","08":"Ardennes","09":"Ariège","10":"Aube","11":"Aude","12":"Aveyron","13":"Bouches-du-Rhône","14":"Calvados","15":"Cantal","16":"Charente","17":"Charente-Maritime","18":"Cher","19":"Corrèze","21":"Côte-d'Or","22":"Côtes-d'Armor","23":"Creuse","24":"Dordogne","25":"Doubs","26":"Drôme","27":"Eure","28":"Eure-et-Loir","29":"Finistère","30":"Gard","31":"Haute-Garonne","32":"Gers","33":"Gironde","34":"Hérault","35":"Ille-et-Vilaine","36":"Indre","37":"Indre-et-Loire","38":"Isère","39":"Jura","40":"Landes","41":"Loir-et-Cher","42":"Loire","43":"Haute-Loire","44":"Loire-Atlantique","45":"Loiret","46":"Lot","47":"Lot-et-Garonne","48":"Lozère","49":"Maine-et-Loire","50":"Manche","51":"Marne","52":"Haute-Marne","53":"Mayenne","54":"Meurthe-et-Moselle","55":"Meuse","56":"Morbihan","57":"Moselle","58":"Nièvre","59":"Nord","60":"Oise","61":"Orne","62":"Pas-de-Calais","63":"Puy-de-Dôme","64":"Pyrénées-Atlantiques","65":"Hautes-Pyrénées","66":"Pyrénées-Orientales","67":"Bas-Rhin","68":"Haut-Rhin","69":"Rhône","70":"Haute-Saône","71":"Saône-et-Loire","72":"Sarthe","73":"Savoie","74":"Haute-Savoie","75":"Paris","76":"Seine-Maritime","77":"Seine-et-Marne","78":"Yvelines","79":"Deux-Sèvres","80":"Somme","81":"Tarn","82":"Tarn-et-Garonne","83":"Var","84":"Vaucluse","85":"Vendée","86":"Vienne","87":"Haute-Vienne","88":"Vosges","89":"Yonne","90":"Territoire de Belfort","91":"Essonne","92":"Hauts-de-Seine","93":"Seine-Saint-Denis","94":"Val-de-Marne","95":"Val-d'Oise"};
    var GB_REGIONS = [
      ['Hauts-de-France', '02 59 60 62 80'], ['Grand Est', '08 10 51 52 54 55 57 67 68 88'], ['Normandie', '14 27 50 61 76'],
      ['Île-de-France', '75 77 78 91 92 93 94 95'], ['Bourgogne-Franche-Comté', '21 25 39 58 70 71 89 90'], ['Centre-Val de Loire', '18 28 36 37 41 45'],
      ['Bretagne', '22 29 35 56'], ['Pays de la Loire', '44 49 53 72 85'], ['Nouvelle-Aquitaine', '16 17 19 23 24 33 40 47 64 79 86 87'],
      ['Auvergne-Rhône-Alpes', '01 03 07 15 26 38 42 43 63 69 73 74'], ['Occitanie', '09 11 12 30 31 32 34 46 48 65 66 81 82'], ["Provence-Alpes-Côte d'Azur", '04 05 06 13 83 84']
    ];
    var GB_FALLBACK = '02 08 10 14 21 27 45 50 51 52 54 55 57 58 59 60 61 62 67 68 70 71 75 76 77 78 80 88 89 91 92 93 94 95';
    var gb = { modus: 'afstand', sub: 'alleen', deps: [], counts: null, kmUit: '' };
    var gbBox = null;
    var SVGNS = 'http://www.w3.org/2000/svg';

    function gbEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function gbName(nr) { return GB_NAMES[nr] || nr; }
    function gbAvail() { return gb.counts ? Object.keys(gb.counts) : GB_FALLBACK.split(' '); }
    function gbIn(nr) { var sel = gb.deps.indexOf(nr) > -1; return gb.sub === 'alleen' ? sel : !sel; }
    function gbMode() { return gb.modus === 'afstand' ? 'afstand' : gb.sub; }

    function gbBuild() {
      var step = root.querySelector('.ob-step');
      var anchor = kmCard;
      if (!step || !anchor) return;
      gbBox = document.createElement('div');
      gbBox.className = 'ob-gb';
      var map = '<svg viewBox="-4 -4 528 508" class="ob-gb-svg" role="img" aria-label="Kaart van Frankrijk met departementen">' +
        '<g class="ob-gb-main">' + Object.keys(GB_PATHS).map(function (nr) { return '<path data-dep="' + nr + '" d="' + GB_PATHS[nr] + '"><title>' + gbEsc(gbName(nr)) + ' (' + nr + ')</title></path>'; }).join('') + '</g>' +
        '<g class="ob-gb-inset"><rect x="2" y="296" width="128" height="130" rx="10"/><text x="12" y="316">Parijs e.o.</text>' +
        Object.keys(GB_INSET).map(function (nr) { return '<path data-dep="' + nr + '" d="' + GB_INSET[nr] + '"><title>' + gbEsc(gbName(nr)) + ' (' + nr + ')</title></path>'; }).join('') + '</g></svg>';
      gbBox.innerHTML =
        '<span class="ob-label">Hoe wil je zoeken?</span>' +
        '<div class="ob-seg" role="radiogroup" aria-label="Zoeken op">' +
        '<button type="button" role="radio" data-gb-modus="afstand">Afstand van huis</button>' +
        '<button type="button" role="radio" data-gb-modus="dep">Kies departementen</button></div>' +
        '<div class="ob-gb-dep">' +
        '<div class="ob-seg is-sub" role="radiogroup" aria-label="Selectie">' +
        '<button type="button" role="radio" data-gb-sub="alleen">Alleen deze</button>' +
        '<button type="button" role="radio" data-gb-sub="behalve">Overal behalve deze</button></div>' +
        '<p class="ob-hint" data-gb-help></p>' +
        '<div class="ob-gb-map">' + map + '</div>' +
        '<div class="ob-gb-legend"><span><i class="is-in"></i>Hier zoek je</span><span><i class="is-av"></i>Niet gekozen</span><span><i class="is-na"></i>Nog geen wateren</span></div>' +
        '<div class="ob-gb-count" aria-live="polite" data-gb-count></div>' +
        '<div class="ob-gb-tools"><button type="button" class="ob-gb-link" data-gb-all>Alles kiezen</button><button type="button" class="ob-gb-link" data-gb-none>Wissen</button></div>' +
        '<div class="ob-gb-list" data-gb-list></div></div>';
      anchor.parentNode.insertBefore(gbBox, anchor);
      var t = step.querySelector('.ob-title'); if (t) t.textContent = 'Waar vertrek je, en waar wil je vissen?';
      var eb = step.querySelector('.ob-eyebrow'); if (eb) eb.textContent = 'Stap 1 · Gebied';

      gbBox.addEventListener('click', function (e) {
        var b = e.target.closest('button, path[data-dep]');
        if (!b) return;
        e.preventDefault();
        if (b.hasAttribute('data-gb-modus')) gb.modus = b.getAttribute('data-gb-modus') === 'afstand' ? 'afstand' : 'dep';
        else if (b.hasAttribute('data-gb-sub')) { var s = b.getAttribute('data-gb-sub'); if (s !== gb.sub) { gb.sub = s; gb.deps = []; } }
        else if (b.hasAttribute('data-gb-all')) gb.deps = gb.sub === 'alleen' ? gbAvail().slice() : [];
        else if (b.hasAttribute('data-gb-none')) gb.deps = [];
        else if (b.hasAttribute('data-gb-region')) {
          var list = b.getAttribute('data-gb-region').split(' ');
          var all = list.every(function (nr) { return gb.deps.indexOf(nr) > -1; });
          gb.deps = gb.deps.filter(function (nr) { return list.indexOf(nr) < 0; });
          if (!all) gb.deps = gb.deps.concat(list);
        } else {
          var nr = b.getAttribute('data-dep');
          if (!nr || gbAvail().indexOf(nr) < 0) return;
          var i = gb.deps.indexOf(nr);
          if (i > -1) gb.deps.splice(i, 1); else gb.deps.push(nr);
        }
        refresh();
      });

      fetch(GB_CSV).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (txt) {
        var rows = gbParse(txt), head = rows.shift().map(function (h) { return h.trim().toLowerCase(); });
        var iNr = head.indexOf('nr'), iId = head.indexOf('id'), iAct = head.indexOf('actief');
        var c = {};
        rows.forEach(function (r) {
          if (!r.join('').trim()) return;
          if (iAct > -1 && (r[iAct] || '').trim().toLowerCase() === 'nee') return;
          var nr = String((iNr > -1 ? r[iNr] : '') || (r[iId] || '').slice(0, 2)).trim();
          if (nr.length === 1) nr = '0' + nr;
          if (/^\d\d$/.test(nr)) c[nr] = (c[nr] || 0) + 1;
        });
        if (Object.keys(c).length) gb.counts = c;
        refresh();
      }).catch(function () {});
    }

    function gbParse(text) {
      var rows = [], row = [], f = '', q = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
        else if (c === '"') q = true;
        else if (c === ',') { row.push(f); f = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
        else f += c;
      }
      if (f !== '' || row.length) { row.push(f); rows.push(row); }
      return rows;
    }

    function gbRender() {
      if (!gbBox) return;
      var dep = gb.modus !== 'afstand';
      gbBox.classList.toggle('is-dep', dep);
      gbBox.querySelectorAll('[data-gb-modus]').forEach(function (b) { var on = (b.getAttribute('data-gb-modus') === 'afstand') !== dep; b.setAttribute('aria-checked', on); b.classList.toggle('is-selected', on); });
      gbBox.querySelectorAll('[data-gb-sub]').forEach(function (b) { var on = b.getAttribute('data-gb-sub') === gb.sub; b.setAttribute('aria-checked', on); b.classList.toggle('is-selected', on); });
      if (kmCard) kmCard.style.display = dep ? 'none' : '';
      var sw = noKm && noKm.closest('.ob-switch'); if (sw) sw.style.display = dep ? 'none' : '';
      if (!dep) return;
      var avail = gbAvail();
      gbBox.querySelector('[data-gb-help]').textContent = gb.sub === 'alleen'
        ? 'Tik de departementen aan waar je wilt vissen. Nieuwe departementen komen er niet vanzelf bij.'
        : 'Tik de departementen aan waar je níet wilt vissen. Nieuwe departementen komen er vanzelf bij.';
      gbBox.querySelector('[data-gb-all]').textContent = gb.sub === 'alleen' ? 'Alles kiezen' : 'Niets uitsluiten';
      gbBox.querySelector('[data-gb-none]').style.display = gb.sub === 'alleen' ? '' : 'none';
      gbBox.querySelectorAll('path[data-dep]').forEach(function (p) {
        var nr = p.getAttribute('data-dep'), av = avail.indexOf(nr) > -1;
        p.setAttribute('class', !av ? 'is-na' : gbIn(nr) ? 'is-in' : 'is-av');
      });
      var inset = gbBox.querySelector('.ob-gb-inset');
      if (inset) inset.style.display = ['75', '92', '93', '94'].some(function (nr) { return avail.indexOf(nr) > -1; }) ? '' : 'none';
      var html = GB_REGIONS.map(function (rg) {
        var list = rg[1].split(' ').filter(function (nr) { return avail.indexOf(nr) > -1; });
        if (!list.length) return '';
        var all = list.every(function (nr) { return gb.deps.indexOf(nr) > -1; });
        return '<div class="ob-gb-reg"><div class="ob-gb-reghead"><span>' + gbEsc(rg[0]) + '</span>' +
          '<button type="button" class="ob-gb-link" data-gb-region="' + list.join(' ') + '">' + (all ? 'Regio wissen' : (gb.sub === 'alleen' ? 'Hele regio' : 'Hele regio uitsluiten')) + '</button></div>' +
          '<div class="ob-chips">' + list.map(function (nr) {
            var sel = gb.deps.indexOf(nr) > -1, n = gb.counts ? gb.counts[nr] : null;
            return '<button type="button" class="ob-chip ob-gb-chip' + (sel ? (gb.sub === 'alleen' ? ' is-selected' : ' is-excl') : '') + '" data-dep="' + nr + '" aria-pressed="' + sel + '">' +
              '<b>' + nr + '</b> ' + gbEsc(gbName(nr)) + (n != null ? ' <span>· ' + n + '</span>' : '') + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      var box = gbBox.querySelector('[data-gb-list]');
      if (box.getAttribute('data-html') !== html) {
        var f = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-dep');
        box.innerHTML = html; box.setAttribute('data-html', html);
        if (f) { var nb = box.querySelector('[data-dep="' + f + '"]'); if (nb) nb.focus(); }
      }
      var cnt = gbBox.querySelector('[data-gb-count]');
      var inDeps = avail.filter(gbIn);
      var total = gb.counts ? inDeps.reduce(function (s, nr) { return s + (gb.counts[nr] || 0); }, 0) : null;
      if (!inDeps.length) cnt.textContent = gb.sub === 'alleen' ? 'Kies minstens één departement.' : 'Je hebt alles uitgesloten.';
      else cnt.innerHTML = (total != null ? '<strong>' + total.toLocaleString('nl-NL') + ' wateren</strong> in ' : '') + inDeps.length + ' departement' + (inDeps.length === 1 ? '' : 'en') +
        (gb.sub === 'behalve' && gb.deps.length ? ' · ' + gb.deps.length + ' uitgesloten' : '');
    }

    function gbValid() { return gb.modus === 'afstand' || gbAvail().some(gbIn); }

    function gbSave(ms) {
      return ms.getMemberJSON().then(function (r) {
        var j = (r && r.data) || {};
        j.gebied = { modus: gbMode(), deps: gb.deps.slice().sort(), kmUit: gb.kmUit };
        return ms.updateMemberJSON({ json: j });
      });
    }

    function gbLoad(ms, f) {
      return ms.getMemberJSON().then(function (r) {
        var g = r && r.data && r.data.gebied;
        if (kd && !kdGewijzigd) { var kn = (r && r.data && r.data.kennis) || {}; kd.checked = kn.delen === true && kn.delenVersie === 2; kd.disabled = false; }
        if (!g || !g.modus) return;
        gb.modus = g.modus === 'afstand' ? 'afstand' : 'dep';
        if (g.modus === 'alleen' || g.modus === 'behalve') gb.sub = g.modus;
        gb.deps = (g.deps || []).map(String);
        gb.kmUit = g.kmUit || '';
        if (gb.modus !== 'afstand' && noKm) noKm.checked = gb.kmUit === 'ja';
        refresh();
      }).catch(function () {});
    }

    // ---- Eigen schermen (24-12-2026): eerst de voornaam, na de vragen 'Bijna klaar' met kennis delen. ----
    var LIVE = true, kd = null, kdGewijzigd = false, naamEl = null, kdNaam = null, klaarEl = null, klaarKnop = null, klaarFout = null;
    var introTitel = intro && intro.querySelector('.ob-title'), introTitelTekst = introTitel && introTitel.textContent.trim();
    function naamBuild() {
      if (!intro) return;
      var css = document.createElement('style');
      css.textContent =
        '.ob-section.ob-is-intro{justify-content:center}' +
        '.ob-section.ob-is-intro .ob-visual{display:none!important}' +
        '#onboarding [data-ob="naam"],#onboarding [data-ob="intro"],#onboarding [data-ob="klaar"]{text-align:center;align-items:center}' +
        '#onboarding [data-ob="naam"]>*,#onboarding [data-ob="intro"]>*,#onboarding [data-ob="klaar"]>*{max-width:32rem}' +
        '#onboarding [data-ob="naam"] h1,#onboarding [data-ob="intro"] h1,#onboarding [data-ob="klaar"] h1{overflow-wrap:anywhere;text-wrap:balance;font-size:clamp(2.5rem,6vw,4.5rem);line-height:1.05;max-width:56rem}' +
        '.ob-section.ob-is-intro .ob-wrap{flex-basis:56rem;max-width:56rem}' +
        '#onboarding [data-ob="naam"] h1:focus,#onboarding [data-ob="intro"] h1:focus,#onboarding [data-ob="klaar"] h1:focus{outline:none}' +
        '#onboarding [data-ob="naam"] input[type="text"]{width:100%;margin:0;text-align:center}' +
        '#onboarding [data-ob="naam"] label.ob-intro-text{font-weight:400}' +
        '#onboarding .ob-naam-kd{display:flex;flex-direction:column;gap:8px;width:100%;margin-top:8px;text-align:left}' +
        '#onboarding .ob-naam-fout{min-height:1.4em;margin:0;color:#FFB59A}' +
        '#onboarding .ob-klaar-lijst{margin:0;padding-left:1.2em;text-align:left;color:#D3C8BC;line-height:1.6;display:flex;flex-direction:column;gap:6px}' +
        '#onboarding [data-ob="naam"] .ob-start,#onboarding [data-ob="intro"] .ob-intro-actions,#onboarding [data-ob="klaar"] .ob-start{width:100%}';
      document.head.appendChild(css);
      naamEl = document.createElement('div');
      naamEl.className = 'ob-intro';
      naamEl.setAttribute('data-ob', 'naam');
      naamEl.innerHTML = '<h1 class="ob-title" tabindex="-1">Welkom bij StekMatch!</h1>' +
        '<label class="ob-intro-text" for="ob-naam">Voordat we beginnen, willen we graag weten hoe je heet.</label>' +
        '<input id="ob-naam" type="text" autocomplete="given-name" maxlength="40" placeholder="Je voornaam" aria-required="true" aria-describedby="ob-naam-fout">' +
        '<p class="ob-naam-fout" id="ob-naam-fout" role="alert"></p>' +
        '<a class="ob-start" href="#" role="button">Volgende</a>';
      intro.parentNode.insertBefore(naamEl, intro);
      kdNaam = naamEl.querySelector('#ob-naam');
      var voorbeeld = root.querySelector('[data-field="woonplaats"]');
      if (voorbeeld) kdNaam.className = voorbeeld.className;
      var fout = naamEl.querySelector('.ob-naam-fout'), verder = naamEl.querySelector('.ob-start');
      kdNaam.addEventListener('input', function () { fout.textContent = ''; kdNaam.removeAttribute('aria-invalid'); });
      kdNaam.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); verder.click(); } });
      var bezig = false;
      verder.addEventListener('click', function (e) {
        e.preventDefault();
        if (bezig) return;
        var naam = kdNaam.value.trim(), ms = window.$memberstackDom;
        if (!naam) { fout.textContent = 'Vul je voornaam in.'; kdNaam.setAttribute('aria-invalid', 'true'); kdNaam.focus(); return; }
        if (!ms) { fout.textContent = 'Er ging iets mis. Vernieuw de pagina en probeer het opnieuw.'; return; }
        bezig = true; fout.textContent = ''; verder.textContent = 'Opslaan…';
        // Meteen opslaan: ook wie de vragen niet afmaakt, houdt zijn naam.
        ms.updateMember({ customFields: { 'first-name': naam } })
          .then(function () { toon('intro', true); }, function () { fout.textContent = 'Opslaan lukte niet. Ben je ingelogd? Probeer het opnieuw.'; })
          .then(function () { bezig = false; verder.textContent = 'Volgende'; });
      });

      var terug = document.createElement('a');
      terug.className = 'ob-skip'; terug.href = '#'; terug.setAttribute('role', 'button'); terug.textContent = 'Terug';
      terug.addEventListener('click', function (e) { e.preventDefault(); toon('naam', true); });
      var overslaan = intro.querySelector('[data-ob="skip"]');
      if (overslaan) overslaan.parentNode.removeChild(overslaan); // vervallen (24-12-2026)
      var acties = intro.querySelector('.ob-intro-actions');
      if (acties) acties.appendChild(terug);
      var kop = intro.querySelector('.ob-eyebrow');
      if (kop) kop.style.display = 'none';
      if (introTitel) introTitel.setAttribute('tabindex', '-1');
    }

    // Laatste scherm, na de vijf vragen. Staat de functie uit, dan slaat de laatste vraag meteen op.
    function klaarBuild() {
      if (!intro || !(LIVE || /\.webflow\.io$/.test(location.hostname))) return;
      klaarEl = document.createElement('div');
      klaarEl.className = 'ob-intro';
      klaarEl.setAttribute('data-ob', 'klaar');
      klaarEl.style.display = 'none';
      klaarEl.innerHTML = '<h1 class="ob-title" tabindex="-1">Bijna klaar...</h1>' +
        '<p class="ob-intro-text">Wil je kennis delen met andere leden? Dat hoeft niet. Zo werkt het:</p>' +
        '<ul class="ob-klaar-lijst">' +
        '<li>Bij een water waar je bent geweest klik je op “Ik heb hier gevist”.</li>' +
        '<li>Leden die ook delen, zien daar je voornaam en e-mailadres en kunnen je mailen met een vraag.</li>' +
        '<li>Jij ziet dan ook wie daar gevist heeft, en kunt hen mailen.</li>' +
        '<li>Zet je dit niet aan, dan zie je alleen hoeveel leden ergens gevist hebben, niet wie.</li>' +
        '<li>Uitzetten of pauzeren kan altijd bij Bewaarde stekken.</li></ul>' +
        '<label class="ob-switch"><input type="checkbox"><span class="ob-switch-text">Leden mogen mijn voornaam en e-mailadres zien en mij mailen</span></label>' +
        '<p class="ob-naam-fout" role="alert"></p>' +
        '<a class="ob-start" href="#" role="button">Laat mijn wateren zien</a>' +
        '<a class="ob-skip" href="#" role="button">Terug</a>';
      intro.parentNode.insertBefore(klaarEl, intro.nextSibling);
      kd = klaarEl.querySelector('input');
      kd.disabled = true; // tot de huidige stand geladen is
      kd.addEventListener('change', function () { kdGewijzigd = true; });
      klaarFout = klaarEl.querySelector('.ob-naam-fout');
      klaarKnop = klaarEl.querySelector('.ob-start');
      klaarKnop.addEventListener('click', function (e) { e.preventDefault(); if (!saving) save(); });
      klaarEl.querySelector('.ob-skip').addEventListener('click', function (e) {
        e.preventDefault();
        if (!saving) { klaarFout.textContent = ''; toon(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      });
    }

    // Alleen schrijven als het lid de schakelaar zelf heeft omgezet.
    function kdSave(ms) {
      if (!kd || !kdGewijzigd) return Promise.resolve();
      return ms.getMemberJSON().then(function (r) {
        var j = (r && r.data) || {};
        j.kennis = Object.assign({}, j.kennis, { delen: kd.checked, gevraagd: true }, kd.checked ? { pauze: false, delenVersie: 2, delenSinds: new Date().toISOString() } : {});
        return ms.updateMemberJSON({ json: j });
      }).then(function () { kdGewijzigd = false; });
    }

    // Welk eigen scherm: 'naam', 'intro', 'klaar' of geen (de vragen zelf).
    function toon(scherm, focus) {
      showIntro(scherm === 'intro');
      if (!naamEl) return;
      naamEl.style.display = scherm === 'naam' ? 'flex' : 'none';
      if (klaarEl) klaarEl.style.display = scherm === 'klaar' ? 'flex' : 'none';
      if (scherm === 'naam' || scherm === 'klaar') [topEl, formEl, bottomEl].forEach(function (el) { if (el) el.style.display = 'none'; });
      if (scherm === 'intro' && introTitel) {
        var naam = kdNaam.value.trim();
        introTitel.textContent = naam ? introTitelTekst + ', ' + naam + '!' : introTitelTekst;
      }
      var h = focus && (scherm === 'naam' ? naamEl : scherm === 'klaar' ? klaarEl : intro).querySelector('h1');
      if (h) h.focus({ preventScroll: true });
    }

    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);

    // 'Maakt niet uit' bij nachtvissen weggehaald (11-12-2026): filtert hetzelfde als 'fijn'.
    root.querySelectorAll('[data-field="nachtvissen"][data-value="maakt-niet-uit"]').forEach(function (i) {
      var lab = i.closest('.ob-opt, label') || i; lab.parentNode.removeChild(lab);
    });
    root.querySelectorAll('input#radio, input#checkbox').forEach(function (i) { i.removeAttribute('id'); });
    root.querySelectorAll('.ob-opt, .ob-chip, .ob-switch').forEach(function (lab) {
      lab.removeAttribute('for');
      lab.addEventListener('click', function (e) {
        var i = lab.querySelector('input');
        if (!i || e.target === i) return;
        e.preventDefault();
        if (i.type === 'radio') i.checked = true; else i.checked = !i.checked;
        refresh();
      });
    });

    var LOGMAX = Math.log10(5000);
    var toHa = function (p) { return Math.round(Math.pow(10, p / 100 * LOGMAX)); };
    var toPos = function (ha) { return Math.round(Math.log10(Math.max(1, ha)) / LOGMAX * 100); };
    var fmt = function (n) { return Number(n).toLocaleString('nl-NL'); };

    function fieldEls(name) { return root.querySelectorAll('[data-field="' + name + '"]'); }
    function groupEls(name) { return root.querySelectorAll('[data-group="' + name + '"]'); }

    function readField(name) {
      var els = fieldEls(name);
      if (!els.length) return '';
      var el = els[0];
      if (el.type === 'radio') {
        for (var i = 0; i < els.length; i++) if (els[i].checked) return els[i].getAttribute('data-value');
        return '';
      }
      if (el.type === 'checkbox') return el.checked ? 'ja' : 'nee';
      return (el.value || '').trim();
    }
    function readGroup(name) {
      var out = [];
      groupEls(name).forEach(function (el) { if (el.checked) out.push(el.getAttribute('data-value')); });
      return out.join(',');
    }
    function writeField(name, value) {
      if (value === undefined || value === null || value === '') return;
      var els = fieldEls(name);
      els.forEach(function (el) {
        if (el.type === 'radio') el.checked = el.getAttribute('data-value') === value;
        else if (el.type === 'checkbox') el.checked = value === 'ja';
        else el.value = value;
      });
    }
    function writeGroup(name, value) {
      if (!value) return;
      var list = String(value).split(',');
      groupEls(name).forEach(function (el) { el.checked = list.indexOf(el.getAttribute('data-value')) > -1; });
    }

    function collect() {
      var min = toHa(+haMin.value), maxPos = +haMax.value;
      gb.kmUit = readField('geen-max-km');
      return {
        'woonplaats': readField('woonplaats'),
        'max-km': readField('max-km'),
        // Bij zoeken op departement telt de afstand niet als filter.
        'geen-max-km': gb.modus === 'afstand' ? readField('geen-max-km') : 'ja',
        'nachtvissen': readField('nachtvissen'),
        'boot': readField('boot'),
        'maanden': readGroup('maanden'),
        'watertypes': readGroup('watertypes'),
        'min-ha': String(min),
        'max-ha': maxPos >= 100 ? 'geen' : String(toHa(maxPos)),
        'onboarding-klaar': 'ja'
      };
    }

    function stepValid(i) {
      if (i === 0) return gbValid();
      if (i === 1) return !!readField('nachtvissen');
      if (i === 2) return !!readField('boot');
      if (i === 4) return !!readGroup('watertypes');
      return true;
    }

    function refresh() {
      root.querySelectorAll('.ob-opt, .ob-chip:not(.ob-gb-chip)').forEach(function (lab) {
        var input = lab.querySelector('input');
        lab.classList.toggle('is-selected', !!(input && input.checked));
      });
      var off = noKm && noKm.checked;
      if (km) {
        km.disabled = off;
        var h = km.value / 88, mins = Math.round((h % 1) * 60);
        kmLabel.textContent = off ? 'Geen max' : km.value + ' km';
        kmHint.textContent = '≈ ' + Math.floor(h) + 'u' + (mins < 10 ? '0' : '') + mins + ' rijden';
        kmCard.classList.toggle('is-off', !!off);
      }
      if (haMin && haMax) {
        if (+haMin.value > +haMax.value) haMax.value = haMin.value;
        var maxTxt = +haMax.value >= 100 ? 'geen max' : fmt(toHa(+haMax.value)) + ' ha';
        haLabel.textContent = fmt(toHa(+haMin.value)) + ' ha – ' + maxTxt;
      }
      gbRender();
      steps.forEach(function (s, i) { s.style.display = i === current ? 'flex' : 'none'; });
      bar.style.width = ((current + 1) / steps.length * 100) + '%';
      count.textContent = (current + 1) + '/' + steps.length;
      back.style.visibility = (current === 0 && !intro) ? 'hidden' : 'visible';
      var ok = stepValid(current);
      next.classList.toggle('is-disabled', !ok);
      next.setAttribute('aria-disabled', ok ? 'false' : 'true');
      if (!saving) next.textContent = !ok ? (current === 0 ? 'Kies een departement' : 'Kies een optie') : (current === steps.length - 1 && !klaarEl ? 'Laat mijn wateren zien' : 'Volgende');
    }

    function save() {
      var ms = window.$memberstackDom;
      var meld = klaarFout || err, knop = klaarKnop || next;
      if (!ms) { meld.textContent = 'Memberstack is niet geladen. Vernieuw de pagina en probeer het opnieuw.'; return; }
      saving = true; meld.textContent = ''; knop.textContent = 'Opslaan…';
      var fields = collect();
      gbSave(ms)
        .then(function () { return kdSave(ms); })
        .then(function () { return ms.updateMember({ customFields: fields }); })
        .then(function () { window.location.href = REDIRECT; })
        .catch(function () {
          saving = false; if (klaarKnop) klaarKnop.textContent = 'Laat mijn wateren zien'; else refresh();
          meld.textContent = 'Opslaan lukte niet. Ben je ingelogd? Probeer het opnieuw.';
        });
    }

    next.addEventListener('click', function (e) {
      e.preventDefault();
      if (saving || !stepValid(current)) return;
      if (current < steps.length - 1) { current++; refresh(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else if (klaarEl) { toon('klaar', true); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else save();
    });
    back.addEventListener('click', function (e) {
      e.preventDefault();
      if (current > 0) { current--; refresh(); } else { showIntro(true); }
    });
    root.addEventListener('change', refresh);
    root.addEventListener('input', refresh);

    var prefilled = false;
    function prefill() {
      var ms = window.$memberstackDom;
      if (!ms || !ms.getCurrentMember || prefilled) return;
      ms.getCurrentMember().then(function (res) {
        var f = res && res.data && res.data.customFields;
        if (!f || prefilled) return;
        prefilled = true;
        ['woonplaats', 'max-km', 'geen-max-km', 'nachtvissen', 'boot']
          .forEach(function (k) { writeField(k, k === 'nachtvissen' && f[k] === 'maakt-niet-uit' ? 'fijn' : f[k]); });
        if (kdNaam && !kdNaam.value) kdNaam.value = f['first-name'] || '';
        writeGroup('maanden', f['maanden']);
        writeGroup('watertypes', f['watertypes']);
        if (f['min-ha']) haMin.value = toPos(+f['min-ha']);
        if (f['max-ha']) haMax.value = f['max-ha'] === 'geen' ? 100 : toPos(+f['max-ha']);
        refresh();
        return gbLoad(ms);
      }).catch(function () {});
    }

    if (startBtn) startBtn.addEventListener('click', function (e) { e.preventDefault(); current = 0; refresh(); toon(''); });

    gbBuild();
    naamBuild();
    klaarBuild();
    refresh();
    toon(naamEl ? 'naam' : 'intro');
    if (window.$memberstackDom) prefill();
    else document.addEventListener('memberstack.ready', prefill);
    window.addEventListener('load', prefill);
  })();
  } catch (e) {
    console.error('[StekMatch] Pagina /onboarding', e);
  }
})();
