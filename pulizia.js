/* Pulizia scritte: toglie titoli e etichette inutili nei riquadri */
(function(){
var st=document.createElement('style');
st.textContent='.modal h3:empty{display:none}#ovNuovo .lbInutile,#ovNuovo label:has(+#allLista),#ovNuovo label:has(+#fNota){display:none}#fNota{margin-top:14px}#dAll label .ic{display:none}';
document.head.appendChild(st);

function nuovoTesto(t){
  if(t==='Nuova voce'||t==='Nuova spesa fissa')return '';
  if(t==='Modifica voce'||t==='Modifica spesa fissa')return 'Modifica';
  if(t==='Nuova voce (copia)')return 'Copia';
  if(t==='Nuovo giroconto fisso')return 'Giroconto fisso';
  var m=t.match(/^Nuovo movimento - (.+)$/);if(m)return m[1];
  m=t.match(/^Modifica movimento - (.+)$/);if(m)return 'Modifica · '+m[1];
  return null;
}
function sistema(h){
  var n=nuovoTesto(h.textContent.trim());
  if(n!==null&&n!==h.textContent)h.textContent=n;
}
function etichette(){
  var ov=document.getElementById('ovNuovo');if(!ov)return;
  ov.querySelectorAll('label').forEach(function(l){
    var t=l.textContent.trim();
    if(t==='Nota'||t.indexOf('Allegati')===0)l.classList.add('lbInutile');
  });
}
var visti=[];
function aggancia(){
  ['nvTit','fxTit','gfTit','peTit','azTit'].forEach(function(id){
    var h=document.getElementById(id);
    if(!h||visti.indexOf(h)>=0)return;
    visti.push(h);sistema(h);
    new MutationObserver(function(){sistema(h);}).observe(h,{childList:true,characterData:true,subtree:true});
  });
  etichette();
}
aggancia();
window.addEventListener('load',aggancia);
new MutationObserver(aggancia).observe(document.body,{childList:true});
})();
