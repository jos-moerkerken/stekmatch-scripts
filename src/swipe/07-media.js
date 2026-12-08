/*
 * StekMatch media (was stekmatchmedia-1.0.0)
 * Herkomst: Webflow geregistreerd script
 */
(function () {
  try {
  (function(){var A=document.querySelector('[data-sm-app]');if(!A)return;var F=window.fetch,B=0,U=window.SM_SHEET_CSV_URL||'https://docs.google.com/spreadsheets/d/1VbS_PT6yy8WhqZC0PLIZh7SHLMIMAmqfeGNjqiCUC0U/gviz/tq?tqx=out:csv&sheet=Wateren';
  function P(t){var R=[],w=[],f='',q=0;for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=0}else f+=c}else if(c=='"')q=1;else if(c==','){w.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;w.push(f);R.push(w);w=[];f=''}else f+=c}if(f!==''||w.length){w.push(f);R.push(w)}return R}
  function L(s){return(s||'').split(';').map(function(x){var p=x.split('|').map(function(y){return y.trim()});return{u:p[0],t:(p[1]||'').toLowerCase(),z:(p[2]||'').toLowerCase(),j:parseInt(p[3],10)||0}}).filter(function(x){return/^https:\/\//.test(x.u)&&(x.z=='bevestigd'||x.z=='waarschijnlijk')})}
  function G(t){if(window.SMM)return;var R=P(t),h=R.shift().map(function(x){return x.trim()}),k=h.indexOf('id'),m=h.indexOf('media'),d=h.indexOf('drukte'),o={};if(k<0)return;R.forEach(function(w){var i=(w[k]||'').trim();if(i)o[i]={m:m<0?[]:L(w[m]),d:d<0?'':(w[d]||'').trim().toLowerCase()}});window.SMM=o;document.dispatchEvent(new Event('smm'))}
  window.fetch=function(u){var p=F.apply(this,arguments);if(!B&&typeof u=='string'&&/sheet=Wateren/.test(u)){B=1;p.then(function(r){if(r.ok)r.clone().text().then(G)}).catch(function(){})}return p};
  var o=new MutationObserver(function(){if(window.SMM)return o.disconnect();var X=window.SMX;if(!B&&X&&X.state.waters){B=1;o.disconnect();F(U).then(function(r){return r.text()}).then(G).catch(function(){})}});o.observe(A,{childList:true,subtree:true});})();
  } catch (e) {
    console.error('[StekMatch] StekMatch media (was stekmatchmedia-1.0.0)', e);
  }
})();
