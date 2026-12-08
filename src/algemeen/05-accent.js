/*
 * *Accent*-markering in teksten
 * Herkomst: code embed (globaal component)
 */
(function () {
  try {
  (function () {
    if (window.__smAccent) return; window.__smAccent = true;
    var RE = /\*(?=\S)([^*\n]{0,300}?\S)\*/g;
    var SKIP = 'script,style,noscript,textarea,input,select,option,code,pre,svg,label,button,[contenteditable],[data-sm-app],#sm-loader,.w-embed,.w-form,[data-no-accent]';
    var BLOCK = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption,td,th,dt,dd,.w-richtext';
    function ok(t) { var p = t.parentElement; return p && !p.closest(SKIP) && !p.closest('.sm-accent'); }
    function blockOf(t) { return t.parentElement.closest(BLOCK) || t.parentElement; }
    function fixBlock(b) {
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nodes = [], str = '', n;
      while ((n = w.nextNode())) { if (!ok(n)) continue; nodes.push({ n: n, s: str.length }); str += n.nodeValue; }
      if (str.indexOf('*') < 0) return;
      var ms = [], m; RE.lastIndex = 0;
      while ((m = RE.exec(str))) ms.push([m.index, m.index + m[0].length - 1]);
      function at(pos) { for (var i = nodes.length - 1; i >= 0; i--) if (pos >= nodes[i].s) return i; return 0; }
      // Achterstevoren, zodat de posities van eerdere treffers kloppen.
      for (var k = ms.length - 1; k >= 0; k--) {
        var a = ms[k][0], z = ms[k][1], ia = at(a), iz = at(z);
        nodes[iz].n.deleteData(z - nodes[iz].s, 1);
        for (var i = iz; i >= ia; i--) {
          var nd = nodes[i], len = nd.n.nodeValue.length;
          var s = Math.max(a + 1 - nd.s, 0), e = Math.min(z - nd.s, len);
          if (s >= e) continue;
          if (e < len) nd.n.splitText(e);
          var mid = s > 0 ? nd.n.splitText(s) : nd.n;
          var sp = document.createElement('span'); sp.className = 'sm-accent';
          mid.parentNode.insertBefore(sp, mid); sp.appendChild(mid);
        }
        nodes[ia].n.deleteData(a - nodes[ia].s, 1);
      }
    }
    function run(root) {
      if (!root) return;
      if (root.nodeType === 3) root = root.parentElement;
      if (!root || root.nodeType !== 1 || root.closest(SKIP)) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), bs = [], n;
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('*') > -1 && ok(n)) { var b = blockOf(n); if (bs.indexOf(b) < 0) bs.push(b); }
      bs.forEach(fixBlock);
    }
    function start() {
      run(document.body);
      // Ook voor tekst die later op de pagina komt (CMS 'meer laden', tabs, modals).
      new MutationObserver(function (muts) {
        muts.forEach(function (mu) { mu.addedNodes.forEach(run); });
      }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  })();
  } catch (e) {
    console.error('[StekMatch] *Accent*-markering in teksten', e);
  }
})();
