// Testkopie van de functie sfeerbeeld(w) uit src/swipe/swipe-app.js.
// Gebruik: node test/sfeerbeeld.js  → schrijft test/out/<type>-<n>.svg
function sfeerbeeld(w) {
  var h = 0, id = String(w.id || w.naam || 'x');
  for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  function r(n) { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % n; }
  var W = 980, H = 700, t = w.type, Y = t === 'groot-water' ? 330 : t === 'kanaal' || t === 'rivier' ? 300 : 350;
  var mx = 140 + r(700), my = 70 + r(90), flip = r(2), s = [];
  s.push('<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16130F"/><stop offset=".5" stop-color="#2B2520"/><stop offset="1" stop-color="#6A5A48"/></linearGradient>' +
    '<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E463C"/><stop offset="1" stop-color="#26221D"/></linearGradient>' +
    '<radialGradient id="c"><stop offset="0" stop-color="#FAF6F1" stop-opacity=".35"/><stop offset="1" stop-color="#FAF6F1" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="d"><stop offset="0" stop-color="#E0603A" stop-opacity=".55"/><stop offset="1" stop-color="#E0603A" stop-opacity="0"/></radialGradient></defs>');
  s.push('<rect width="' + W + '" height="' + H + '" fill="url(#a)"/>');
  for (i = 0; i < 26; i++) s.push('<circle cx="' + r(W) + '" cy="' + r(Y - 60) + '" r="' + (1 + r(2)) / 1.4 + '" fill="#E4DBCF" opacity="' + (.25 + r(5) / 10) + '"/>');
  s.push('<circle cx="' + mx + '" cy="' + my + '" r="90" fill="url(#c)"/><circle cx="' + mx + '" cy="' + my + '" r="26" fill="#FAF6F1" opacity=".92"/>');
  function ridge(y0, amp, step, col) {
    var p = 'M0 ' + H + ' L0 ' + y0;
    for (var x = 0; x <= W; x += step) p += ' L' + x + ' ' + (y0 - r(amp));
    s.push('<path d="' + p + ' L' + W + ' ' + H + 'Z" fill="' + col + '"/>');
  }
  function trees(y0, n, size, col) {
    var p = '';
    for (var k = 0; k < n; k++) { var x = r(W), hh = size * (.6 + r(5) / 10); p += 'M' + (x - hh * .35) + ' ' + y0 + ' Q' + x + ' ' + (y0 - hh * 1.6) + ' ' + (x + hh * .35) + ' ' + y0 + 'Z'; }
    s.push('<path d="' + p + '" fill="' + col + '"/>');
  }
  function glints(x0, y0, y1, wd) {
    for (var y = y0; y < y1; y += 14 + r(10)) { var l = wd * (.3 + r(7) / 10) * (1 + (y - y0) / (y1 - y0)); s.push('<rect x="' + (x0 - l / 2 + r(20) - 10) + '" y="' + y + '" width="' + l + '" height="2" rx="1" fill="#E4DBCF" opacity="' + (.18 + r(3) / 10) + '"/>'); }
  }
  // achtergrond: heuvels en boomrand
  ridge(Y - 40, 40, 70, '#2A251F');
  ridge(Y - 6, 18, 24, '#1F1B17');
  if (t === 'rivier' || t === 'kanaal') {
    var vx = W / 2 + (r(160) - 80);
    s.push('<rect y="' + Y + '" width="' + W + '" height="' + (H - Y) + '" fill="#211D18"/>');
    if (t === 'kanaal') {
      var wp = 'M' + (vx - 6) + ' ' + Y + ' L' + (vx + 6) + ' ' + Y + ' L' + (W * .82) + ' ' + H + ' L' + (W * .18) + ' ' + H + 'Z';
      s.push('<clipPath id="w"><path d="' + wp + '"/></clipPath><path d="' + wp + '" fill="url(#b)"/>');
      s.push('<path d="M' + (vx + 6) + ' ' + Y + ' L' + (vx + 14) + ' ' + Y + ' L' + W + ' ' + (H - 20) + ' L' + W + ' ' + H + ' L' + (W * .82) + ' ' + H + 'Z" fill="#5A4F42" opacity=".55"/>');
      for (i = 0; i < 9; i++) { var f = Math.pow(i / 8, 1.6), px = vx - 20 - f * (W * .42), py = Y + f * (H - Y) * .78, ph = 22 + f * 300; s.push('<ellipse cx="' + px + '" cy="' + (py - ph / 2) + '" rx="' + (4 + f * 34) + '" ry="' + ph / 2 + '" fill="#15120F"/>'); }
      s.push('<g clip-path="url(#w)">'); glints(vx + (mx - vx) * .3, Y + 20, H - 40, 90); s.push('</g>');
    } else {
      var c1 = r(2) ? 1 : -1;
      var rp = 'M' + (vx - 4) + ' ' + Y + ' C' + (vx + c1 * 220) + ' ' + (Y + 90) + ' ' + (vx - c1 * 320) + ' ' + (Y + 220) + ' ' + (W * .08) + ' ' + H + ' L' + (W * .95) + ' ' + H + ' C' + (vx - c1 * 120) + ' ' + (Y + 240) + ' ' + (vx + c1 * 300) + ' ' + (Y + 100) + ' ' + (vx + 6) + ' ' + Y + 'Z';
      s.push('<clipPath id="w"><path d="' + rp + '"/></clipPath><path d="' + rp + '" fill="url(#b)"/>');
      trees(Y + 4, 14, 40, '#15120F');
      s.push('<g clip-path="url(#w)">'); glints(W / 2, Y + 30, H - 30, 520); s.push('</g>');
    }
  } else {
    s.push('<rect y="' + Y + '" width="' + W + '" height="' + (H - Y) + '" fill="url(#b)"/>');
    if (t === 'kleine-plassen') {
      trees(Y + 8, 10, 70, '#15120F');
      s.push('<path d="M0 ' + (Y - 30) + ' Q120 ' + (Y + 40) + ' 160 ' + H + ' L0 ' + H + 'Z M' + W + ' ' + (Y - 50) + ' Q' + (W - 150) + ' ' + (Y + 60) + ' ' + (W - 190) + ' ' + H + ' L' + W + ' ' + H + 'Z" fill="#15120F"/>');
    } else if (t !== 'groot-water') trees(Y + 3, 18, 26, '#1A1612');
    glints(mx, Y + 14, H - 70, t === 'kleine-plassen' ? 70 : 120);
  }
  // voorgrond: oever met riet, tentje en hengels
  var bx = flip ? W - 230 : 60, by = H - 54;
  s.push('<path d="M0 ' + H + ' L0 ' + (H - 70) + ' Q' + W * .25 + ' ' + (H - 95) + ' ' + W * .5 + ' ' + (H - 62) + ' T' + W + ' ' + (H - 80) + ' L' + W + ' ' + H + 'Z" fill="#110F0C"/>');
  var reed = '';
  for (i = 0; i < 22; i++) { var rx = flip ? r(W * .45) : W * .55 + r(W * .45), rh = 30 + r(50); reed += 'M' + rx + ' ' + (H - 60) + ' q' + (r(10) - 5) + ' ' + (-rh / 2) + ' ' + (r(16) - 8) + ' ' + (-rh); }
  s.push('<path d="' + reed + '" stroke="#110F0C" stroke-width="3" fill="none" stroke-linecap="round"/>');
  s.push('<ellipse cx="' + (bx + 70) + '" cy="' + (by - 10) + '" rx="130" ry="60" fill="url(#d)"/>');
  s.push('<path d="M' + bx + ' ' + by + ' Q' + (bx + 70) + ' ' + (by - 95) + ' ' + (bx + 140) + ' ' + by + 'Z" fill="#1D1A16"/>');
  s.push('<path d="M' + (bx + 52) + ' ' + by + ' Q' + (bx + 70) + ' ' + (by - 40) + ' ' + (bx + 88) + ' ' + by + 'Z" fill="#E0603A" opacity=".85"/>');
  var rx0 = flip ? bx - 40 : bx + 180;
  for (i = 0; i < 2; i++) {
    var x0 = rx0 + i * 34;
    s.push('<path d="M' + x0 + ' ' + (by + 6) + ' L' + (x0 + 70) + ' ' + (by - 120) + '" stroke="#110F0C" stroke-width="3"/><path d="M' + (x0 + 70) + ' ' + (by - 120) + ' L' + (x0 + 210) + ' ' + (by - 60 - r(30)) + '" stroke="#ACA79E" stroke-width=".8" opacity=".35"/><circle cx="' + (x0 + 46) + '" cy="' + (by - 76) + '" r="3.2" fill="#E0603A"/>');
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' + s.join('') + '</svg>';
}
if (typeof module !== 'undefined' && require.main === module) {
  var fs = require('fs'); fs.mkdirSync(__dirname + '/out', { recursive: true });
  ['meer', 'groot-water', 'kleine-plassen', 'rivier', 'kanaal'].forEach(function (t) {
    [1, 2, 3].forEach(function (n) { fs.writeFileSync(__dirname + '/out/' + t + '-' + n + '.svg', sfeerbeeld({ id: t + '-voorbeeld-' + n * 13, type: t })); });
  });
}
module.exports = sfeerbeeld;
