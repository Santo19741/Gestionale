/* Animazioni con Anime.js (MIT, Julian Garnier): cifre che scorrono, voci nuove, riquadri, grafici del Riepilogo */
(function(){
/* copia esatta del file pubblicato dall'autore su GitHub (versione v4.5.0); l'impronta blocca qualunque versione alterata */
var CDN='https://cdn.jsdelivr.net/gh/juliangarnier/anime@v4.5.0/dist/bundles/anime.umd.min.js';
var IMPRONTA='sha384-InMmvD3VoYcY7hGjSC80aLb2bNNE4CzpX+Eq6FVDlmB0IKgDvmfPw4UY8L/M++iG';
function ridotte(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
function A(){return window.anime&&window.anime.animate?window.anime:null;}
/* "1.604,30 €" / "-208,80 €" -> numero */
function num(t){
  var s=String(t||'').replace(/−/g,'-').replace(/[^0-9,.\-]/g,'');
  if(!/\d/.test(s))return null;
  s=s.replace(/\./g,'').replace(',','.');
  var n=parseFloat(s);return isNaN(n)?null:n;
}
function fmt(n){return typeof euro==='function'?euro(n):n.toFixed(2)+' €';}

/* cifre che scorrono fino al valore nuovo */
var corse={};
function scorri(el,da,a,finale,durata){
  var an=A();if(!an||!el)return;
  var c=corse[el.id];
  if(c&&c.verso===a){c.finale=finale;return;}
  if(c){c.pause();delete corse[el.id];}
  if(da===a||ridotte()){return;}
  var o={v:da};
  /* il testo può essere riscritto dall'app durante la corsa: si scrive sempre sul nodo attuale */
  function scrivi(x){var n=el.firstChild;if(n&&n.nodeType===3)n.nodeValue=x;}
  if(!(el.firstChild&&el.firstChild.nodeType===3))return;
  corse[el.id]=an.animate(o,{v:a,duration:durata||700,ease:'outExpo',
    onUpdate:function(){scrivi(fmt(o.v));},
    onComplete:function(){var k=corse[el.id];scrivi(k&&k.finale||finale);delete corse[el.id];}});
  corse[el.id].verso=a;corse[el.id].finale=finale;
}
var prec={},visti=null;
/* id della voce: prima data-id, poi l'onclick per le righe dei moduli vecchi */
function idsLista(){return [].map.call(document.querySelectorAll('#lista .riga'),function(x){
  var d=x.getAttribute('data-id');if(d)return d;
  var m=/mostra\((\d+)\)/.exec(x.getAttribute('onclick')||'');return m?m[1]:'';});}
function collega(){
['hrBig','hrE','hrU','hrA'].forEach(function(id){var e=document.getElementById(id),v=e&&num(e.textContent);if(v!==null&&v!==undefined&&e)prec[id]=v;});
visti=idsLista();
var oHero=window.disegnaHero;
if(oHero)window.disegnaHero=function(){
  var r=oHero.apply(this,arguments);
  ['hrBig','hrE','hrU','hrA'].forEach(function(id){
    var el=document.getElementById(id);if(!el)return;
    var t=el.textContent,v=num(t);if(v===null)return;
    var c=corse[id],da=c?c.verso:(id in prec?prec[id]:0);
    if(c&&c.verso!==v){/* riparte dal punto in cui era */}
    prec[id]=v;
    if(da!==v){if(el.firstChild&&el.firstChild.nodeType===3&&!c)el.firstChild.nodeValue=fmt(da);scorri(el,da,v,t,id==='hrBig'?900:650);}
    else if(c)c.finale=t;
  });
  return r;
};

/* saldo nella schermata di sblocco: conta da zero */
var oApri=window.apriConEffetto;
if(oApri)window.apriConEffetto=function(){
  var r=oApri.apply(this,arguments);
  var el=document.getElementById('bkSaldo');
  if(el&&el.firstChild&&el.firstChild.nodeType===3){
    var t=el.firstChild.nodeValue,v=num(t);
    if(v!==null){el.firstChild.nodeValue=fmt(0);scorri(el,0,v,t,1300);}
  }
  /* dopo l'apertura le cifre della Home ripartono da zero */
  setTimeout(function(){['hrBig','hrE','hrU','hrA'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var t=e.textContent,v=num(t);if(v!==null){if(e.firstChild&&e.firstChild.nodeType===3)e.firstChild.nodeValue=fmt(0);scorri(e,0,v,t,id==='hrBig'?1000:700);}});},2200);
  return r;
};

/* voci nuove nell'elenco: entrano morbide; niente animazione mentre si cerca */
function cerca(){var q=document.getElementById('q');return !!(q&&q.value.trim());}
var oDis=window.disegna;
if(oDis)window.disegna=function(){
  var r=oDis.apply(this,arguments);
  clearTimeout(tR);tR=setTimeout(righeNuove,0);
  return r;
};
var tR=0;
function righeNuove(){
  var r;
  var an=A(),righe=[].slice.call(document.querySelectorAll('#lista .riga'));
  var ids=righe.map(function(x){var m=/mostra\((\d+)\)/.exec(x.getAttribute('onclick')||'');return m?m[1]:'';});
  var nuovi=visti?righe.filter(function(x,i){return visti.indexOf(ids[i])<0;}):[];
  var prima=visti;visti=ids;
  if(!an||ridotte()||cerca()||!prima||!nuovi.length)return r;
  if(nuovi.length<=3){
    an.animate(nuovi,{opacity:[0,1],translateX:[-16,0],duration:450,ease:'outCubic'});
    nuovi.forEach(function(x){x.classList.add('animNuova');setTimeout(function(){x.classList.remove('animNuova');},1600);});
  }else{
    an.animate(righe.slice(0,10),{opacity:[0,1],translateY:[8,0],duration:320,ease:'outCubic',delay:an.stagger(25)});
  }
}
}

/* riquadri (nuova voce, dettaglio, ecc.): si aprono salendo */
function guardaOverlay(o){
  if(o.__anim)return;o.__anim=1;
  new MutationObserver(function(){
    var on=o.classList.contains('on');
    if(on&&!o.__aperto){
      o.__aperto=1;var an=A();if(!an||ridotte())return;
      var m=o.querySelector('.modal');
      an.animate(o,{opacity:[0,1],duration:180,ease:'linear'});
      if(m)an.animate(m,{opacity:[0,1],translateY:[24,0],scale:[.98,1],duration:300,ease:'outCubic'});
    }else if(!on)o.__aperto=0;
  }).observe(o,{attributes:true,attributeFilter:['class']});
}
function tuttiOverlay(){document.querySelectorAll('.overlay').forEach(guardaOverlay);}

/* grafici: barre che crescono dal basso, fette che si aprono */
function grafici(radice){
  var an=A();if(!an||ridotte())return;
  radice.querySelectorAll('svg:not([data-anim])').forEach(function(s){
    if(!s.getBoundingClientRect().width)return;
    s.setAttribute('data-anim','1');
    var barre=[].slice.call(s.querySelectorAll('rect')).filter(function(r){return +r.getAttribute('height')>0;});
    var fette=[].slice.call(s.querySelectorAll('path[d^="M0 0"]'));
    if(barre.length){
      barre.forEach(function(r){r.style.transformBox='fill-box';r.style.transformOrigin='50% 100%';});
      an.animate(barre,{scaleY:[0,1],duration:600,ease:'outCubic',delay:an.stagger(18)});
    }
    if(fette.length){
      fette.forEach(function(p){p.style.transformOrigin='0px 0px';});
      an.animate(fette,{scale:[.4,1],opacity:[0,1],duration:550,ease:'outBack(1.4)',delay:an.stagger(60)});
    }
    var anelli=s.querySelectorAll('circle[stroke-dasharray]');
    if(anelli.length)an.animate(anelli,{opacity:[0,1],duration:500,ease:'outCubic'});
  });
}
var attG=false;
function osservaGrafici(){
  ['riepilogo','perCat'].forEach(function(id){
    var p=document.getElementById(id);if(!p||p.__animG)return;p.__animG=1;
    new MutationObserver(function(){
      if(attG)return;attG=true;
      requestAnimationFrame(function(){attG=false;grafici(p);});
    }).observe(p,{childList:true,subtree:true});
  });
}

/* si collega dopo conti.js (ultimo file caricato), così le animazioni stanno sopra a tutto */
var collegato=false,tent=0;
function prova(){if(collegato)return;if(document.getElementById('cnCard')||++tent>40){collegato=true;collega();}else setTimeout(prova,100);}
function avvia(){prova();tuttiOverlay();osservaGrafici();setTimeout(tuttiOverlay,1500);}
if(A())avvia();
else{
  var s=document.createElement('script');s.src=CDN;s.async=true;s.crossOrigin='anonymous';s.integrity=IMPRONTA;
  s.onload=avvia;
  document.head.appendChild(s);
}
var st=document.createElement('style');
st.textContent='.riga.animNuova{box-shadow:inset 3px 0 0 var(--accento)!important;transition:box-shadow 1.2s ease}';
document.head.appendChild(st);
})();
