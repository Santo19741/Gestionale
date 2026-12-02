/* AZIONI - portafoglio titoli con inserimento manuale */
(function(){
'use strict';
var K_POS='azioniPos',K_Q='azioniPrezzi';
var pos=[],quo={t:{}};
var editId=null,quoteMan=false;

function carica(){
  try{pos=JSON.parse(localStorage.getItem(K_POS)||'[]');}catch(e){pos=[];}
  if(!Array.isArray(pos))pos=[];
  try{quo=JSON.parse(localStorage.getItem(K_Q)||'null')||{t:{}};}catch(e){quo={t:{}};}
  if(!quo.t)quo.t={};
  quo.t=quo.t||{};
}
function salva(){
  localStorage.setItem(K_POS,JSON.stringify(pos));
  localStorage.setItem(K_Q,JSON.stringify(quo));
}
function num(s){
  var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));
  return isNaN(n)?NaN:n;
}
function fmtN(n,d){return n.toLocaleString('it-IT',{maximumFractionDigits:d==null?4:d});}
function eu2(n){return n.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';}
function perc(n){return (n>0?'+':'')+n.toLocaleString('it-IT',{maximumFractionDigits:1})+'%';}
function oggiIso(){
  var d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function dataBreve(iso){
  var p=String(iso||'').split('-');
  return p.length===3?p[2]+'/'+p[1]+'/'+p[0].slice(2):'';
}
function calcQuote(eur,prezzo){
  if(!(eur>0)||!(prezzo>0))return NaN;
  return Math.round(eur/prezzo*10000)/10000;
}
function $(id){return document.getElementById(id);}

function aggrega(){
  var m={},tot={costo:0,valore:0,costoPrezzo:0,mancano:0,titoli:0};
  pos.forEach(function(p){
    var g=m[p.sim]||(m[p.sim]={sim:p.sim,nome:'',quote:0,costo:0,acq:[]});
    g.quote+=p.quote;g.costo+=p.eur;g.acq.push(p);
    if(p.nome&&!g.nome)g.nome=p.nome;
  });
  var arr=Object.keys(m).sort().map(function(s){
    var g=m[s],q=quo.t[s],ok=!!(q&&q.p>0);
    g.prezzo=q?q.p:0;g.data=q?q.d:'';
    g.medio=g.quote>0?g.costo/g.quote:0;
    g.valore=ok?g.quote*q.p:null;
    g.guad=ok?g.valore-g.costo:null;
    g.perc=ok&&g.costo>0?g.guad/g.costo*100:null;
    g.acq.sort(function(a,b){return a.data>b.data?-1:(a.data<b.data?1:0);});
    tot.costo+=g.costo;tot.titoli++;
    if(ok){tot.valore+=g.valore;tot.costoPrezzo+=g.costo;}else tot.mancano++;
    return g;
  });
  tot.guad=tot.costoPrezzo>0?tot.valore-tot.costoPrezzo:null;
  tot.perc=tot.costoPrezzo>0?tot.guad/tot.costoPrezzo*100:null;
  return {titoli:arr,tot:tot};
}

function colGuad(n){return n==null?'':(n>=0?'var(--verde)':'var(--rosso)');}
function segno(n){return n>=0?'+':'-';}

function disegnaAz(){
  if(!$('azioni'))return;
  var r=aggrega(),t=r.tot,h='';
  if(!pos.length){
    h='<div class="azn">Nessun acquisto ancora. Tocca <b>+ Aggiungi acquisto</b>.</div>';
  }else{
    h='<div class="tot"><div><small>Investito</small><b>'+euro(t.costo)+'</b></div>'+
      '<div><small>Valore oggi</small><b>'+(t.costoPrezzo>0?euro(t.valore):'–')+'</b></div>'+
      '<div><small>Guadagno</small><b style="color:'+colGuad(t.guad)+'">'+(t.guad==null?'–':segno(t.guad)+euro(Math.abs(t.guad)))+'</b></div></div>';
    if(t.perc!=null)h+='<div class="azn" style="text-align:center">'+perc(t.perc)+' sui titoli con il prezzo di oggi</div>';
    
    if(t.mancano>0)h+='<div class="azn">Manca il prezzo di oggi per '+t.mancano+(t.mancano===1?' titolo':' titoli')+': scrivilo in Prezzi di oggi.</div>';
  }
  $('azRiep').innerHTML=h;

  
  

  $('azPrezzi').innerHTML=r.titoli.length?r.titoli.map(function(g){
    var q=quo.t[g.sim];
    return '<div class="azp"><b>'+esc(g.sim)+'</b><input type="text" inputmode="decimal" placeholder="€ oggi" value="'+(q?String(q.p).replace('.',','):'')+'">'+
      '<button data-s="'+esc(g.sim)+'" onclick="azPrezzo(this)">Salva</button></div>'+
      (q?'<div class="azn" style="margin:-2px 0 6px">aggiornato il '+dataBreve(q.d)+'</div>':'');
  }).join(''):'<div class="azn">Appena aggiungi un acquisto qui compare il titolo.</div>';

  $('azLista').innerHTML=r.titoli.map(function(g){
    var k='<b>'+fmtN(g.quote)+'</b> quote · investiti <b>'+euro(g.costo)+'</b><br>prezzo medio d\'acquisto <b>'+eu2(g.medio)+'</b>';
    if(g.prezzo>0)k+=' · oggi <b>'+eu2(g.prezzo)+'</b>';
    if(g.valore!=null)k+='<br>valore <b>'+euro(g.valore)+'</b> · guadagno <b style="color:'+colGuad(g.guad)+'">'+segno(g.guad)+euro(Math.abs(g.guad))+(g.perc!=null?' ('+perc(g.perc)+')':'')+'</b>';
    return '<div class="azt"><div class="azth"><b>'+esc(g.sim)+'</b><span>'+esc(g.nome)+'</span></div><div class="azk">'+k+'</div>'+
      g.acq.map(function(p){
        return '<div class="riga u" onclick="azApri('+p.id+')"><span>'+dataBreve(p.data)+'</span><span>'+fmtN(p.quote)+' a '+eu2(p.prezzo)+'</span><span class="imp">'+euro(p.eur)+'</span></div>';
      }).join('')+'</div>';
  }).join('');
}

function azRicalcola(force){
  if(force)quoteMan=false;
  if(quoteMan)return;
  var q=calcQuote(num($('azEur').value),num($('azPrezzo').value));
  $('azQuote').value=isNaN(q)?'':String(q).replace('.',',');
  $('azInfo').textContent=isNaN(q)?'Compila importo e prezzo: le quote si calcolano da sole.':'Quote calcolate da importo e prezzo. Puoi correggerle a mano.';
}
function azQuoteMan(){
  quoteMan=true;
  $('azInfo').innerHTML='Quote scritte a mano. <a href="#" onclick="azRicalcola(true);return false">Ricalcola</a>';
}
function azApri(id){
  var p=null;
  if(typeof id==='number')p=pos.find(function(x){return x.id===id;})||null;
  editId=p?p.id:null;
  quoteMan=!!p;
  $('azTit').textContent=p?'Modifica acquisto':'Nuovo acquisto';
  $('azSim').value=p?p.sim:'';
  $('azNome').value=p?(p.nome||''):'';
  $('azData').value=p?p.data:oggiIso();
  $('azEur').value=p?String(p.eur).replace('.',','):'';
  $('azPrezzo').value=p?String(p.prezzo).replace('.',','):'';
  
  
  
  $('azQuote').value=p?String(p.quote).replace('.',','):'';
  $('azInfo').textContent=p?'Se cambi importo o prezzo, usa Ricalcola per aggiornare le quote.':'Compila importo e prezzo: le quote si calcolano da sole.';
  if(p)$('azInfo').innerHTML='Se cambi importo o prezzo, <a href="#" onclick="azRicalcola(true);return false">ricalcola le quote</a>.';
  $('azDel').style.display=p?'block':'none';
  $('ovAz').classList.add('on');
}
function azSalva(){
  var sim=$('azSim').value.toUpperCase().replace(/\s+/g,'');
  var nome=$('azNome').value.trim();
  var data=$('azData').value;
  var eur=num($('azEur').value),prezzo=num($('azPrezzo').value),quote=num($('azQuote').value);
  if(!sim){alert('Scrivi il simbolo del titolo, per esempio AAPL');return;}
  if(!data){alert('Scegli la data di acquisto');return;}
  if(!(eur>0)){alert('Scrivi quanti euro hai speso');return;}
  if(!(prezzo>0)){alert('Scrivi il prezzo per azione in euro');return;}
  
  if(!(quote>0)){alert('Le quote non sono valide');return;}
  var nota='Acquisto '+fmtN(quote)+' '+sim;
  var p=editId!==null?pos.find(function(x){return x.id===editId;}):null;
  if(p){
    p.sim=sim;p.nome=nome;p.data=data;p.eur=eur;p.prezzo=prezzo;p.quote=quote;
  }else{
    p={id:Date.now(),sim:sim,nome:nome,data:data,eur:eur,prezzo:prezzo,quote:quote};
    pos.push(p);
  }
  var v=voci.find(function(x){return x.az===p.id;});
  if(v){v.data=data;v.imp=eur;v.nota=nota;v.cat=accu.inv.nome;v.tipo='a';}
  else voci.push({id:Date.now()+1,tipo:'a',data:data,cat:accu.inv.nome,imp:eur,nota:nota,az:p.id});
  salva();salvaTutto();
  chiudi('ovAz');
  disegna();
}
function azElimina(){
  if(editId===null)return;
  if(!confirm('Eliminare questo acquisto? Viene tolta anche la spesa collegata nel gestionale.'))return;
  var id=editId;
  pos=pos.filter(function(x){return x.id!==id;});
  var rest=voci.filter(function(x){return x.az!==id;});
  voci.length=0;rest.forEach(function(x){voci.push(x);});
  salva();salvaTutto();
  chiudi('ovAz');
  disegna();
}
function azPrezzo(btn){
  var sim=btn.getAttribute('data-s');
  var v=num(btn.previousElementSibling.value);
  if(!(v>0)){alert('Scrivi un prezzo valido in euro');return;}
  quo.t[sim]={p:v,d:oggiIso()};
  salva();disegnaAz();
}
function azCercaWeb(){
  var q=$('azCerca').value.trim();
  if(!q){alert('Scrivi il nome o il simbolo del titolo');return;}
  window.open('https://www.google.com/search?q='+encodeURIComponent(q+' prezzo azione euro'),'_blank','noopener');
}
function azRicarica(){carica();if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();}

var CSS='#azioni .azr,#azioni .azcerca{display:flex;gap:8px;margin:6px 0;align-items:center}'+
'#azioni .azr input,#azioni .azcerca input,.azp input{flex:1;min-width:0;padding:10px;font-size:16px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)}'+
'#azioni .azr button,#azioni .azcerca button,.azp button{border:0;border-radius:10px;padding:10px 14px;background:var(--accento);color:#fff;font-size:15px}'+
'.azl{display:block;color:var(--sub);font-size:13px;margin:4px 0}'+
'.azn{color:var(--sub);font-size:13px;margin:6px 0;line-height:1.4}'+
'.azt{background:var(--card);backdrop-filter:blur(6px);border:1px solid var(--bordo);border-radius:14px;padding:12px;margin-bottom:10px;box-shadow:var(--ombra)}'+
'.azth{display:flex;gap:8px;align-items:baseline;font-size:17px}'+
'.azth span{color:var(--sub);font-size:14px}'+
'.azk{color:var(--sub);font-size:13px;margin:4px 0 8px;line-height:1.6}'+
'.azk b{color:var(--testo)}'+
'.azp{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}'+
'.azp b{min-width:56px}'+
'.azt .riga{grid-template-columns:78px 1fr auto;margin-bottom:6px;box-shadow:none}';

var HTML='<section class="pagina" id="azioni">'+
'<div class="card"><h4>Il tuo portafoglio</h4><div id="azRiep"></div></div>'+
'<button class="btnpieno" onclick="azApri()">+ Aggiungi acquisto</button>'+
'<div class="card"><h4>Cerca un titolo sul web</h4><div class="azcerca"><input type="text" id="azCerca" placeholder="Es. Apple o AAPL"><button onclick="azCercaWeb()">Cerca</button></div>'+
'<div class="azn">Si apre una ricerca su Google: guarda il prezzo e poi scrivilo qui sotto.</div></div>'+
'<div class="card"><h4>Prezzi di oggi (€)</h4>'+

'<div id="azPrezzi"></div></div>'+
'<div class="sottotit">I tuoi titoli</div><div class="lista" id="azLista" style="padding-bottom:30px"></div></section>';

var OV='<div class="overlay" id="ovAz"><div class="modal"><h3 id="azTit">Nuovo acquisto</h3>'+
'<label>Simbolo del titolo</label><input type="text" id="azSim" placeholder="es. AAPL" autocapitalize="characters">'+
'<label>Nome (facoltativo)</label><input type="text" id="azNome" placeholder="es. Apple">'+
'<label>Data acquisto</label><input type="date" id="azData">'+
'<label>Importo speso (€)</label><input type="text" inputmode="decimal" id="azEur" oninput="azRicalcola(false)">'+
'<label>Prezzo per azione (€)</label><input type="text" inputmode="decimal" id="azPrezzo" oninput="azRicalcola(false)">'+

'<label>Quote (calcolate, puoi correggerle)</label><input type="text" inputmode="decimal" id="azQuote" oninput="azQuoteMan()">'+
'<div class="azn" id="azInfo"></div>'+
'<div class="azioni"><button class="del" id="azDel" onclick="azElimina()">Elimina</button><button class="no" onclick="chiudi(\'ovAz\')">Annulla</button><button class="ok" onclick="azSalva()">Salva</button></div>'+
'</div></div>';

var GUIDA='<details class="gd"><summary>16. Azioni 📈</summary><div>'+
'<p>Dal menu <b>Azioni</b> tieni il conto dei titoli che compri. Tocca <b>+ Aggiungi acquisto</b> e scrivi simbolo (per esempio AAPL), data, euro spesi e prezzo per azione in euro. Le quote si calcolano da sole e le puoi correggere.</p>'+
'<p>Ogni acquisto compare anche nel gestionale come <b>Accumulo</b> in Investimenti: i soldi escono dal conto e il totale investimenti sale.</p>'+
'<p>I prezzi non si aggiornano da soli: scrivi tu il prezzo di oggi in euro in <b>Prezzi di oggi</b> e l\'app calcola valore e guadagno. Il tasto Cerca apre una ricerca su Google per vedere il prezzo.</p>'+
'<p>Per cambiare o togliere un acquisto, toccalo nell\'elenco. Eliminandolo si toglie anche la spesa collegata.</p>'+
'</div></details>';

function init(){
  carica();
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend',HTML+OV);
  var voceMenu=Array.prototype.slice.call(document.querySelectorAll('#menu div')).filter(function(d){return d.textContent.trim()==='Investimenti e pensione';})[0];
  var it=document.createElement('div');it.textContent='Azioni';it.setAttribute('onclick',"vai('azioni')");
  if(voceMenu)voceMenu.parentNode.insertBefore(it,voceMenu.nextSibling);
  else if($('menu'))$('menu').appendChild(it);
  var gc=document.querySelector('#guida .guida');
  if(gc)gc.insertAdjacentHTML('beforeend',GUIDA);

  var vai0=window.vai,disegna0=window.disegna;
  if(typeof vai0==='function')window.vai=function(p){
    vai0(p);
    if(p==='azioni'&&$('titolo'))$('titolo').textContent='Azioni';
  };
  if(typeof disegna0==='function')window.disegna=function(){
    disegna0();
    if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();
  };
  window.azApri=azApri;window.azSalva=azSalva;window.azElimina=azElimina;
  window.azRicalcola=azRicalcola;window.azQuoteMan=azQuoteMan;
  window.azPrezzo=azPrezzo;
  window.azCercaWeb=azCercaWeb;window.azRicarica=azRicarica;
}
if(window.__AZTEST)window.__AZ={num:num,calcQuote:calcQuote,aggrega:aggrega,set:function(p,q){pos=p;quo=q;}};
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();