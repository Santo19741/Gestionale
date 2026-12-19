/* investimenti.js — pagina "Investimenti e pensione" rifatta (19 dicembre 2026).
   Scelta di Andrea: in vista pochissimi dati, ogni cosa si apre premendo.
   La pagina mostra solo cinque righe; tutto il resto sta in finestre che si
   aprono sopra (la barra in basso resta usabile: la finestra sta sotto di lei).

   NON tocca app.js: i blocchi vecchi di #accumulo vengono nascosti dal CSS qui
   sotto, cosi' disegnaPaginaAccu() di app.js continua a girare senza errori
   (gli elementi esistono ancora) e questo file ci mette sopra la vista nuova.

   Le voci si prendono sempre da window.vociConto() di conti.js: e' la regola
   unica su quali voci guardare secondo il conto scelto, e vale anche fuori da
   disegna() (qui si disegna anche al tocco). */
(function(){
'use strict';
if(typeof accu==='undefined')return;

var TINTE={inv:'#2e86c1',pen:'#8e6bbf',ass:'#e0913a'};
function COL(k){return TINTE[k]||'#7a8580';}
/* le chiavi le tiene app.js (ACCU_CHIAVI): se un giorno ne aggiunge una arriva qui da sola */
var K=(typeof ACCU_CHIAVI!=='undefined'&&ACCU_CHIAVI.length)?ACCU_CHIAVI:['inv','pen','ass'];
var MI=['G','F','M','A','M','G','L','A','S','O','N','D'];
var MN=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];

/* ---------- stile ---------- */
var st=document.createElement('style');
st.textContent=
 '#accumulo .mese,#accumulo .accu,#accumulo .card,#accumulo .sottotit,#accumulo #listaAccu{display:none!important}'+
 '#ivHome{padding:6px 12px 20px}'+
 '.ivR{display:flex;align-items:center;gap:10px;background:var(--sup,var(--card));border:1px solid var(--bordo);'+
   'border-radius:12px;padding:14px 13px;margin-bottom:8px;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
 '.ivR:active{opacity:.6}'+
 '.ivR i.p{width:9px;height:9px;border-radius:2px;flex:none}'+
 '.ivR .n{flex:1;min-width:0}'+
 '.ivR .v{font-weight:600}'+
 '.ivR .f{color:var(--muto,var(--sub));font-size:14px}'+
 '.ivNota{color:var(--muto,var(--sub));font-size:12.5px;margin:12px 4px 0;line-height:1.5}'+
 '#invFin{position:fixed;inset:0;z-index:16;background:var(--bg1);overflow:auto;'+
   'padding:0 0 calc(26px + env(safe-area-inset-bottom));display:none}'+
 '#invFin.on{display:block}'+
 '.ivTop{position:sticky;top:0;z-index:2;background:var(--bg1);display:flex;align-items:center;gap:6px;'+
   'padding:calc(10px + env(safe-area-inset-top)) 12px 10px}'+
 '.ivTop button{background:none;border:0;color:var(--sub);font-size:26px;line-height:1;padding:0 8px 4px 0;cursor:pointer}'+
 '.ivTop b{font-weight:600;font-size:17px}'+
 '.ivBody{padding:0 12px}'+
 '.ivTot{background:var(--sup,var(--card));border:1px solid var(--bordo);border-radius:12px;padding:14px;margin-bottom:10px}'+
 '.ivTot small{color:var(--muto,var(--sub));font-size:12.5px}'+
 '.ivTot b{display:block;font-size:24px;font-weight:600;margin-top:2px}'+
 '.ivCard{background:var(--sup,var(--card));border:1px solid var(--bordo);border-radius:12px;padding:14px;margin-bottom:10px}'+
 '.ivTit{color:var(--muto,var(--sub));font-size:12.5px;margin:14px 4px 8px}'+
 '.ivLeg{display:flex;align-items:center;gap:8px;font-size:13.5px;margin-top:7px}'+
 '.ivLeg i{width:9px;height:9px;border-radius:2px;flex:none}'+
 '.ivLeg span.n{flex:1;color:var(--sub)}'+
 '.ivVal{font-size:13.5px;color:var(--sub);min-height:62px;margin-top:8px}'+
 '.ivVal b{color:var(--testo);font-weight:600}';
document.head.appendChild(st);

/* ---------- la finestra ---------- */
var fin=document.createElement('div');
fin.id='invFin';
fin.innerHTML='<div class="ivTop"><button type="button" aria-label="Indietro">&lsaquo;</button><b></b></div><div class="ivBody"></div>';
document.body.appendChild(fin);
var finT=fin.querySelector('.ivTop b'), finB=fin.querySelector('.ivBody');
fin.querySelector('.ivTop button').addEventListener('click',function(){chiudi();});
/* Il tasto Indietro di Android chiude la finestra invece di uscire dall'app:
   aprendola si aggiunge un passo alla cronologia, chiudendola lo si toglie.
   L'app non usava history da nessun'altra parte, percio' non da' fastidio. */
function apriFin(){
  if(fin.classList.contains('on'))return;
  fin.classList.add('on');
  try{history.pushState({iv:1},'');}catch(e){}
}
function chiudi(dalTasto){
  if(!fin.classList.contains('on')){finB.innerHTML='';return;}
  fin.classList.remove('on');finB.innerHTML='';
  if(!dalTasto){try{if(history.state&&history.state.iv)history.back();}catch(e){}}
}
window.addEventListener('popstate',function(){if(fin.classList.contains('on'))chiudi(true);});
/* cambiando pagina (barra in basso, menu) la finestra se ne va */
var vaiOld=window.vai;
window.vai=function(p){chiudi();return vaiOld.apply(this,arguments);};

/* ---------- i numeri ---------- */
function vc(){return window.vociConto?window.vociConto(voci):voci;}
function vers(k){
  var nome=accu[k].nome;
  return vc().filter(function(v){return (v.tipo==='u'||v.tipo==='a')&&v.cat===nome;});
}
function somma(a){return a.reduce(function(s,v){return s+v.imp;},0);}
function tot(k){return accu[k].base+somma(vers(k));}
function anni(k){
  var h={};
  vers(k).forEach(function(v){var y=v.data.slice(0,4);h[y]=(h[y]||0)+v.imp;});
  return Object.keys(h).sort().reverse().map(function(y){return [y,h[y]];});
}
function elencoMesi(){
  var tutte=[];K.forEach(function(k){tutte=tutte.concat(vers(k));});
  if(!tutte.length)return [];
  var da=tutte[0].data,a=tutte[0].data;
  tutte.forEach(function(v){if(v.data<da)da=v.data;if(v.data>a)a=v.data;});
  var o=new Date(),fine=o.getFullYear()+'-'+String(o.getMonth()+1).padStart(2,'0');
  if(a.slice(0,7)>fine)fine=a.slice(0,7);
  var out=[],y=parseInt(da.slice(0,4),10),m=parseInt(da.slice(5,7),10);
  for(var g=0;g<480;g++){
    var s=y+'-'+String(m).padStart(2,'0');
    out.push(s);
    if(s>=fine)break;
    m++;if(m>12){m=1;y++;}
  }
  return out;
}
function cumulata(k,ms){
  var per={};
  vers(k).forEach(function(v){var p=v.data.slice(0,7);per[p]=(per[p]||0)+v.imp;});
  var t=accu[k].base;
  return ms.map(function(p){t+=(per[p]||0);return t;});
}

/* ---------- pezzi di interfaccia ---------- */
function riga(dato,testo,destra,colore,piccolo){
  return '<div class="ivR" data-ap="'+esc(dato)+'">'+
    (colore?'<i class="p" style="background:'+colore+'"></i>':'')+
    '<span class="n'+(piccolo?' f':'')+'">'+esc(testo)+'</span>'+
    (destra?'<span class="v">'+destra+'</span>':'')+
    '<span class="f">&rsaquo;</span></div>';
}
function aggancia(dove){
  Array.prototype.forEach.call(dove.querySelectorAll('[data-ap]'),function(x){
    if(x.__ag)return;x.__ag=1;
    x.addEventListener('click',function(){apri(x.getAttribute('data-ap'));});
  });
}

/* ---------- la pagina: cinque righe ---------- */
function disegnaHomeInv(){
  var sez=document.getElementById('accumulo');if(!sez)return;
  var h=document.getElementById('ivHome');
  if(!h){h=document.createElement('div');h.id='ivHome';sez.appendChild(h);}
  var s='';
  K.forEach(function(k){s+=riga(k,accu[k].nome,euro(tot(k)),COL(k));});
  s+='<div style="height:6px"></div>';
  s+=riga('torta','Come sono divisi','');
  s+=riga('and','Andamento','');
  s+='<div class="ivNota">Premi una riga per aprirla.</div>';
  h.innerHTML=s;
  aggancia(h);
}

/* ---------- ciambella: nome e percentuale al centro ---------- */
function ciambella(){
  var dati=K.map(function(k){return {k:k,n:accu[k].nome,t:tot(k)};}).filter(function(d){return d.t>0;});
  var T=dati.reduce(function(s,d){return s+d.t;},0);
  if(!T){finB.innerHTML='<div class="ivCard">Non c\u2019&egrave; ancora niente da dividere.</div>';return;}
  var s='<div class="ivCard"><div style="display:flex;justify-content:center">'+
    '<svg id="ivCi" viewBox="0 0 160 160" width="210" height="210" role="img" aria-label="Come sono divisi gli investimenti"></svg></div><div id="ivCiL"></div></div>';
  finB.innerHTML=s;
  var sv=document.getElementById('ivCi'),ns='http://www.w3.org/2000/svg',a=-90,fette=[];
  dati.forEach(function(d,i){
    var q=d.t/T*360,r1=70,r0=44;
    if(q>359.9)q=359.9;
    var a1=a*Math.PI/180,a2=(a+q)*Math.PI/180;
    var p=document.createElementNS(ns,'path');
    p.setAttribute('d','M'+(80+r1*Math.cos(a1)).toFixed(1)+','+(80+r1*Math.sin(a1)).toFixed(1)+
      ' A'+r1+','+r1+' 0 '+(q>180?1:0)+',1 '+(80+r1*Math.cos(a2)).toFixed(1)+','+(80+r1*Math.sin(a2)).toFixed(1)+
      ' L'+(80+r0*Math.cos(a2)).toFixed(1)+','+(80+r0*Math.sin(a2)).toFixed(1)+
      ' A'+r0+','+r0+' 0 '+(q>180?1:0)+',0 '+(80+r0*Math.cos(a1)).toFixed(1)+','+(80+r0*Math.sin(a1)).toFixed(1)+' Z');
    p.setAttribute('fill',COL(d.k));
    p.style.stroke="var(--sup,#fff)";
    p.style.strokeWidth="1.5";
    p.setAttribute('data-i',i);
    sv.appendChild(p);
    fette.push({da:a,a:a+q,i:i});
    a+=q;
  });
  function testo(y,size,col,val){
    var t=document.createElementNS(ns,'text');
    t.setAttribute('x','80');t.setAttribute('y',y);t.setAttribute('text-anchor','middle');
    t.setAttribute('font-size',size);t.style.fill=col;t.setAttribute('pointer-events','none');
    t.textContent=val;sv.appendChild(t);return t;
  }
  var t1=testo('76','11','var(--muto,#888)','in tutto');
  var t2=testo('95','14','var(--testo)',euro(T));
  function seg(i){
    Array.prototype.forEach.call(sv.querySelectorAll('path'),function(p){
      p.setAttribute('opacity',i==null||parseInt(p.getAttribute('data-i'),10)===i?'1':'.28');
    });
    if(i==null){t1.textContent='in tutto';t1.style.fill='var(--muto,#888)';t2.textContent=euro(T);}
    else{t1.textContent=dati[i].n;t1.style.fill=COL(dati[i].k);t2.textContent=Math.round(dati[i].t/T*100)+'%';}
  }
  /* Quale fetta sta sotto il dito: si calcola l'angolo dal centro, non si
     chiede al browser "cosa c'e' sotto". Cosi' funziona anche se qualcosa sta
     davanti alla pagina (la schermata d'accesso, un avviso) e il dito non deve
     essere preciso: basta che sia nell'anello, con un po' di tolleranza. */
  function dito(e){
    e.preventDefault();
    var r=sv.getBoundingClientRect();
    if(!r.width)return;
    var x=(e.clientX-r.left)/r.width*160-80, y=(e.clientY-r.top)/r.height*160-80;
    var d=Math.sqrt(x*x+y*y);
    if(d<34||d>86){seg(null);return;}
    var ang=Math.atan2(y,x)*180/Math.PI;
    if(ang<-90)ang+=360;
    var q=null;
    fette.forEach(function(f){if(ang>=f.da&&ang<f.a)q=f.i;});
    seg(q);
  }
  sv.addEventListener('pointerdown',dito);
  sv.addEventListener('pointermove',dito);
  sv.addEventListener('pointerup',function(){seg(null);});
  sv.addEventListener('pointerleave',function(){seg(null);});
  sv.style.touchAction='none';
  document.getElementById('ivCiL').innerHTML=dati.map(function(d){
    return '<div class="ivLeg"><i style="background:'+COL(d.k)+'"></i><span class="n">'+esc(d.n)+'</span>'+
      '<span>'+Math.round(d.t/T*100)+'%</span></div>';
  }).join('');
}

/* ---------- andamento: linea nel tempo ---------- */
function andamento(quali){
  var ms=elencoMesi();
  if(ms.length<2){finB.innerHTML='<div class="ivCard">Servono almeno due mesi di versamenti per vedere un andamento.</div>';return;}
  var linee=quali.map(function(k){return {k:k,n:accu[k].nome,s:cumulata(k,ms)};});
  var max=1;linee.forEach(function(l){l.s.forEach(function(v){if(v>max)max=v;});});
  var W=320,H=160,y0=124,x0=8,passo=(W-x0-10)/Math.max(1,ms.length-1);
  var s='<div class="ivCard"><svg id="ivAn" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Andamento dei versamenti nel tempo" style="touch-action:none">';
  s+='<line x1="'+x0+'" y1="'+y0+'" x2="'+(W-10)+'" y2="'+y0+'" style="stroke:var(--bordo)"/>';
  linee.forEach(function(l){
    var p=l.s.map(function(v,i){return (x0+i*passo).toFixed(1)+','+(y0-v/max*100).toFixed(1);}).join(' ');
    s+='<polyline points="'+p+'" fill="none" stroke="'+COL(l.k)+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  });
  /* l'anno sotto l'asse: il primo e l'ultimo si appoggiano al bordo, se no
     meta' scritta finisce fuori dal disegno e si legge "025" */
  ms.forEach(function(p,i){
    if(p.slice(5)!=='01'&&i!==0)return;
    var x=x0+i*passo, anc='middle';
    if(x<22){x=x0;anc='start';}
    else if(x>W-26){x=W-10;anc='end';}
    s+='<text x="'+x.toFixed(1)+'" y="'+(y0+16)+'" font-size="10" style="fill:var(--muto,#888)" text-anchor="'+anc+'">'+p.slice(0,4)+'</text>';
  });
  s+='<line id="ivAnL" x1="0" y1="6" x2="0" y2="'+y0+'" style="stroke:var(--muto,#888)" stroke-dasharray="3 3" opacity="0"/>';
  linee.forEach(function(l,j){s+='<circle id="ivAnP'+j+'" r="3.5" fill="'+COL(l.k)+'" opacity="0"/>';});
  s+='</svg><div class="ivVal" id="ivAnV">Passa il dito sul grafico.</div></div>';
  finB.innerHTML=s;
  var sv=document.getElementById('ivAn'),L=document.getElementById('ivAnL'),V=document.getElementById('ivAnV');
  function leggi(e){
    e.preventDefault();
    var r=sv.getBoundingClientRect();
    var i=Math.round(((e.clientX-r.left)/r.width*W-x0)/passo);
    i=Math.max(0,Math.min(ms.length-1,i));
    var x=(x0+i*passo).toFixed(1);
    L.setAttribute('x1',x);L.setAttribute('x2',x);L.setAttribute('opacity','1');
    linee.forEach(function(l,j){
      var c=document.getElementById('ivAnP'+j);
      c.setAttribute('cx',x);c.setAttribute('cy',(y0-l.s[i]/max*100).toFixed(1));c.setAttribute('opacity','1');
    });
    V.innerHTML='<b>'+MN[parseInt(ms[i].slice(5),10)-1]+' '+ms[i].slice(0,4)+'</b>'+
      linee.map(function(l){
        return '<div class="ivLeg"><i style="background:'+COL(l.k)+'"></i><span class="n">'+esc(l.n)+'</span><b>'+euro(l.s[i])+'</b></div>';
      }).join('');
  }
  sv.addEventListener('pointerdown',leggi);
  sv.addEventListener('pointermove',leggi);
  function via(){
    L.setAttribute('opacity','0');
    linee.forEach(function(l,j){document.getElementById('ivAnP'+j).setAttribute('opacity','0');});
    V.textContent='Passa il dito sul grafico.';
  }
  sv.addEventListener('pointerup',via);
  sv.addEventListener('pointerleave',via);
}

/* ---------- finestra di una categoria ---------- */
function dettaglio(k){
  var el=anni(k);
  var s='<div class="ivTot"><small>Totale di sempre</small><b>'+euro(tot(k))+'</b></div>';
  s+=riga('and:'+k,'Andamento','');
  s+='<div class="ivTit">Versamenti per anno</div>';
  s+=el.length?el.map(function(y){return riga('anno:'+k+':'+y[0],y[0],euro(y[1]));}).join('')
              :'<div class="ivCard">Nessun versamento ancora.</div>';
  s+='<div class="ivTit">Altro</div>'+riga('mod:'+k,'Modifica il totale','');
  finB.innerHTML=s;
  aggancia(finB);
}

/* ---------- finestra di un anno ---------- */
function annoCat(k,y){
  var el=vers(k).filter(function(v){return v.data.slice(0,4)===y;})
                .sort(function(a,b){return b.data.localeCompare(a.data);});
  var s='<div class="ivTot"><small>Versato nel '+esc(y)+'</small><b>'+euro(somma(el))+'</b></div>';
  s+=el.length?el.map(function(v){
      var p=v.data.split('-');
      return '<div class="riga u" data-id="'+v.id+'" onclick="mostra('+v.id+')">'+
        '<span>'+p[2]+'/'+p[1]+'</span><span>'+esc(v.nota||v.sub||v.cat)+(v.tipo==='a'?' (accumulo)':'')+'</span>'+
        '<span class="imp">\u2212'+euro(v.imp)+'</span></div>';
    }).join(''):'<div class="ivCard">Nessun versamento in questo anno.</div>';
  finB.innerHTML=s;
}

/* ---------- apertura ---------- */
function apri(id){
  var p=id.split(':');
  if(p[0]==='mod'){
    if(typeof modificaAccu==='function')modificaAccu(p[1]);
    chiudi();disegnaHomeInv();
    return;
  }
  apriFin();fin.scrollTop=0;
  if(id==='torta'){finT.textContent='Come sono divisi';ciambella();return;}
  if(id==='and'){finT.textContent='Andamento';andamento(K);return;}
  if(p[0]==='and'){finT.textContent='Andamento \u00b7 '+accu[p[1]].nome;andamento([p[1]]);return;}
  if(p[0]==='anno'){finT.textContent=p[2]+' \u00b7 '+accu[p[1]].nome;annoCat(p[1],p[2]);return;}
  if(accu[id]){finT.textContent=accu[id].nome;dettaglio(id);return;}
  chiudi();
}

/* ---------- aggancio al disegno dell'app ---------- */
var old=window.disegnaPaginaAccu;
window.disegnaPaginaAccu=function(){
  var r=old?old.apply(this,arguments):undefined;
  try{disegnaHomeInv();}catch(e){}
  return r;
};
if(typeof pagina==='string'&&pagina==='accumulo'){try{disegnaHomeInv();}catch(e){}}

window.__investimenti={apri:apri,chiudi:chiudi,disegna:disegnaHomeInv};
})();
