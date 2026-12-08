/*
 * StekMatch gebied (was stekmatchgebied-1.0.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){if(!document.querySelector('[data-sm-app="swipe"]'))return;var F=window.fetch;
  function P(t){var R=[],w=[],f='',q=0;for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=0}else f+=c}else if(c=='"')q=1;else if(c==','){w.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;w.push(f);R.push(w);w=[];f=''}else f+=c}if(f!==''||w.length){w.push(f);R.push(w)}return R}
  function S(R){return R.map(function(w){return w.map(function(v){return'"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\n')}
  window.fetch=function(u){var p=F.apply(this,arguments);if(typeof u!='string'||!/sheet=Wateren/.test(u))return p;var m=window.$memberstackDom;
  var g=m?m.getMemberJSON().then(function(j){return j&&j.data&&j.data.gebied}).catch(function(){}):Promise.resolve();
  return Promise.all([p,g]).then(function(a){var r=a[0],z=a[1];if(!r.ok||!z||(z.modus!='alleen'&&z.modus!='behalve'))return r;var d=(z.deps||[]).map(String);
  return r.text().then(function(t){var R=P(t),h=R[0].map(function(x){return x.trim()}),n=h.indexOf('nr'),k=h.indexOf('id');
  var o=[R[0]].concat(R.slice(1).filter(function(w){var v=String((n>-1?w[n]:'')||(w[k]||'').slice(0,2)).trim();if(v.length==1)v='0'+v;var s=d.indexOf(v)>-1;return z.modus=='alleen'?s:!s}));
  return new Response(S(o),{status:200,headers:{'Content-Type':'text/csv'}})})})};})();
  } catch (e) {
    console.error('[StekMatch] StekMatch gebied (was stekmatchgebied-1.0.0)', e);
  }
})();
