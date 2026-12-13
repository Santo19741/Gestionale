/* numeri.js — sezione "Numeri": i numeri chiave del mese, le spese piu' grandi
   e le spese per categoria. Non tocca la Home.
   Caricato da amici.js dopo condivisi.js e chat.js (con s.async=false).
   Riusa le funzioni dell'app: voci, mese, anno, euro, perCategoria, torta (che da'
   grafica.js disegna barre), iconaCat, coloreCat, colOk, esc, mostra. */
(function(){
if(document.getElementById('numeri'))return;

/* Quali voci guardare: se ci sono piu' conti, solo quelle del conto scelto.
   Stessa regola di conti.js, letta da localStorage come fa grafica.js:
   cosi' non serve toccare conti.js. */
function vociConto(){
  var c=null;try{c=JSON.parse(localStorage.getItem('conti')||'null');}catch(e){c=null;}
  if(!c||!c.lista||c.lista.length<2)return voci;
  var a=c.att==='t'?'t':(c.lista.some(function(x){return x.id===c.att;})?c.att:'t');
  if(a==='t')return voci.filter(function(v){
    if(!v.giro)return true;
    var gf=v.chiaveFissa&&String(v.chiaveFissa).indexOf('gf-')===0;
    if(gf&&v.tipo==='e')return false;
    return gf;
  });
  return voci.filter(function(v){return (v.conto||'c1')===a;});
}
function spesa(v){return v.tipo==='u'||v.tipo==='a';}
function delMese(){
  var p=anno+'-'+String(mese+1).padStart(2,'0');
  return vociConto().filter(function(v){return String(v.data||'').indexOf(p)===0;});
}
function nome(v){return typeof nomeConSub==='function'?nomeConSub(v):esc(v.cat);}
function gg(d){var p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]:'';}

var CSS='#numeri .nuC{margin:10px 12px;background:var(--card);border:1px solid var(--bordo);border-radius:16px;'+
 'padding:14px;box-shadow:var(--ombra)}'+
 '#numeri .nuT{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}'+
 '#numeri .nuT h4{margin:0;font-size:16px}#numeri .nuT small{color:var(--sub);font-size:12px}'+
 '#numeri .nuQ{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
 '#numeri .nuQ>div{border-radius:12px;padding:11px 12px;min-width:0}'+
 '#numeri .nuQ .e{font-size:11.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#numeri .nuQ .n{font-size:19px;font-weight:700;margin-top:5px;color:var(--testo);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#numeri .nuQ .p{font-size:10.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#numeri .q1{background:rgba(34,197,94,.14)}#numeri .q1 .e,#numeri .q1 .p{color:#2fa86a}'+
 '#numeri .q2{background:rgba(239,68,68,.14)}#numeri .q2 .e,#numeri .q2 .p{color:#e0604f}'+
 '#numeri .q3{background:rgba(245,158,11,.16)}#numeri .q3 .e,#numeri .q3 .p{color:#d79224}'+
 '#numeri .q4{background:rgba(59,130,246,.14)}#numeri .q4 .e,#numeri .q4 .p{color:#5b9bf0}'+
 '#numeri .nuR{display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid var(--bordo)}'+
 '#numeri .nuR:last-child{border:0}'+
 '#numeri .nuR .i{width:22px;height:22px;border-radius:50%;background:rgba(239,68,68,.16);color:#e0604f;'+
 'font-size:11px;display:flex;align-items:center;justify-content:center;flex:none}'+
 '#numeri .nuR .ic{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;'+
 'justify-content:center;flex:none;font-size:15px}'+
 '#numeri .nuR .tx{flex:1;min-width:0}'+
 '#numeri .nuR .tx b{display:block;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#numeri .nuR .tx small{display:block;color:var(--sub);font-size:11.5px}'+
 '#numeri .nuR .im{color:var(--rosso);font-weight:600;font-size:14px;flex:none}';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

var sec=document.createElement('section');
sec.className='pagina';sec.id='numeri';
sec.innerHTML='<div class="mese"><button onclick="cambiaMese(-1)">&lsaquo;</button>'+
 '<span class="meseNome"></span><button onclick="cambiaMese(1)">&rsaquo;</button></div>'+
 '<div class="nuC"><div class="nuT"><h4>Numeri chiave</h4><small id="nuQuando"></small></div>'+
 '<div class="nuQ" id="nuQ"></div></div>'+
 '<div class="nuC"><div class="nuT"><h4>Le spese pi&ugrave; grandi</h4><small>tocca per aprire</small></div>'+
 '<div id="nuTop"></div></div>'+
 '<div class="nuC"><div class="nuT"><h4>Dove sono finiti</h4><small>per categoria</small></div>'+
 '<div id="nuCat"></div></div>'+
 '<div style="height:30px"></div>';
var hm=document.getElementById('home');
if(hm&&hm.parentNode)hm.parentNode.appendChild(sec);

function quadro(cl,etichetta,numero,sotto){
  return '<div class="'+cl+'"><span class="e">'+etichetta+'</span><span class="n">'+numero+'</span>'+
    '<span class="p">'+(sotto||'')+'</span></div>';
}
function disegnaNumeri(){
  var del=delMese(),sp=del.filter(spesa),en=del.filter(function(v){return v.tipo==='e';});
  var tot=sp.reduce(function(s,v){return s+(+v.imp||0);},0);
  var q=document.getElementById('nuQ'),top=document.getElementById('nuTop');
  var quando=document.getElementById('nuQuando');
  var oggi=new Date(),corrente=(oggi.getFullYear()===anno&&oggi.getMonth()===mese);
  var giorni=corrente?oggi.getDate():new Date(anno,mese+1,0).getDate();
  if(quando)quando.textContent=corrente?'mese in corso':'mese finito';

  if(!del.length){
    q.innerHTML='<div class="vuoto" style="grid-column:1/3">Nessun movimento in questo mese</div>';
    top.innerHTML='<div class="vuoto">Nessuna spesa</div>';
    if(typeof torta==='function')torta('nuCat',[]);
    return;
  }

  /* 1 media al giorno */
  var media=euro(tot/(giorni||1));
  /* 2 spesa piu' alta */
  var alta=null;sp.forEach(function(v){if(!alta||(+v.imp||0)>(+alta.imp||0))alta=v;});
  /* 3 giorno della settimana piu' caro */
  var GN=['Domenica','Luned&igrave;','Marted&igrave;','Mercoled&igrave;','Gioved&igrave;','Venerd&igrave;','Sabato'],perG=[0,0,0,0,0,0,0];
  sp.forEach(function(v){
    var p=String(v.data||'').split('-');
    if(p.length!==3)return;
    var d=new Date(+p[0],+p[1]-1,+p[2]);
    if(!isNaN(d))perG[d.getDay()]+=(+v.imp||0);
  });
  var gi=0;for(var k=1;k<7;k++)if(perG[k]>perG[gi])gi=k;

  q.innerHTML=
    quadro('q1','Media al giorno',media,'su '+giorni+(giorni===1?' giorno':' giorni'))+
    quadro('q2','Spesa pi&ugrave; alta',alta?euro(+alta.imp||0):'&mdash;',alta?nome(alta):'nessuna spesa')+
    quadro('q3','Giorno pi&ugrave; caro',perG[gi]?GN[gi]:'&mdash;',perG[gi]?euro(perG[gi]):'nessuna spesa')+
    quadro('q4','Movimenti',String(del.length),sp.length+(sp.length===1?' spesa':' spese')+' &middot; '+en.length+(en.length===1?' entrata':' entrate'));

  /* le spese piu' grandi */
  var cinque=sp.slice().sort(function(a,b){return (+b.imp||0)-(+a.imp||0);}).slice(0,5);
  top.innerHTML=cinque.length?cinque.map(function(v,i){
    var col=colOk(coloreCat(v.cat));
    return '<div class="nuR" onclick="mostra('+(+v.id)+')">'+
      '<span class="i">'+(i+1)+'</span>'+
      '<span class="ic" style="background:'+col+'33">'+iconaCat(v.cat)+'</span>'+
      '<span class="tx"><b>'+nome(v)+'</b><small>'+esc(v.cat)+' &middot; '+gg(v.data)+'</small></span>'+
      '<span class="im">'+euro(+v.imp||0)+'</span></div>';
  }).join(''):'<div class="vuoto">Nessuna spesa</div>';

  /* per categoria: barre, le stesse del Riepilogo */
  if(typeof torta==='function')torta('nuCat',perCategoria(del));
}

var oDis=window.disegna;
window.disegna=function(){
  var r=oDis.apply(this,arguments);
  try{if(pagina==='numeri')disegnaNumeri();}catch(e){}
  return r;
};
var oVai=window.vai;
window.vai=function(p){
  var r=oVai.apply(this,arguments);
  if(p==='numeri'){var t=document.getElementById('titolo');if(t)t.textContent='Numeri';}
  return r;
};

/* voce nel menu, prima della Guida */
var menu=document.getElementById('menu');
if(menu){
  var it=document.createElement('div');it.setAttribute('onclick',"vai('numeri')");it.className='conIc';it.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/><path d="M3 22h18"/></svg>Numeri';
  var g=[].slice.call(menu.children).filter(function(c){return c.textContent.indexOf('Guida')>=0;})[0];
  if(g)menu.insertBefore(it,g);else menu.appendChild(it);
}

/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>27. Numeri</summary><div><p>La pagina <b>Numeri</b> racconta il mese in un colpo d\'occhio, senza toccare la Home. Le frecce in alto cambiano mese.</p><p>I quattro riquadri sono: la <b>media al giorno</b> (le spese divise per i giorni passati, se il mese &egrave; in corso, o per tutti i giorni se &egrave; finito), la <b>spesa pi&ugrave; alta</b>, il <b>giorno della settimana</b> in cui spendi di pi&ugrave; e quanti <b>movimenti</b> hai registrato.</p><p>Sotto trovi <b>le cinque spese pi&ugrave; grandi</b> del mese: toccane una per aprirla. In fondo le <b>barre per categoria</b>, le stesse del Riepilogo.</p><p>Se hai pi&ugrave; conti, i numeri sono quelli del <b>conto scelto</b> in Home.</p></div></details>');
})();

window.__numeri={disegna:disegnaNumeri};
})();
