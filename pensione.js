/* FONDO PENSIONE - un solo fondo, versamenti e TFR (il TFR non conta nelle entrate del mese) */
(function(){
'use strict';
var K='pensione';
var P={vq:null,vqData:'',righe:[],visti:[]};
var editR=null,nettoMan=false,nqMan=false,idc=0;

function $(id){return document.getElementById(id);}
function nid(){idc++;return Date.now()*100+(idc%100);}
function num(s){var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));return isNaN(n)?NaN:n;}
function r2(n){return Math.round(n*100)/100;}
function r3(n){return Math.round(n*1000)/1000;}
function fmtN(n,d){return n.toLocaleString('it-IT',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?3:d});}
function eu(n){return euro(n);}
function perc(n){return (n>0?'+':'')+n.toLocaleString('it-IT',{maximumFractionDigits:1})+'%';}
function segno(n){return n>=0?'+':'-';}
function colG(n){return n==null?'':(n>=0?'var(--verde)':'var(--rosso)');}
function oggiIso(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dataBreve(iso){var p=String(iso||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0].slice(2):'';}
function inpVal(n){return n==null||isNaN(n)?'':String(n).replace('.',',');}
function opz(id){var s=$(id).value.trim();if(s==='')return null;var n=num(s);return isNaN(n)?NaN:n;}

function carica(){
  var p=null;
  try{p=JSON.parse(localStorage.getItem(K));}catch(e){p=null;}
  if(!p||typeof p!=='object')p={};
  if(!Array.isArray(p.righe))p.righe=[];
  if(!Array.isArray(p.visti))p.visti=[];
  if(!(p.vq>0))p.vq=null;
  P=p;
  sincronizza();
}
function salva(){localStorage.setItem(K,JSON.stringify(P));}

/* ogni spesa o spesa fissa nella categoria Fondo pensione diventa un movimento in automatico */
function sincronizza(){
  var ch=false;
  voci.forEach(function(v){
    if(!(v.tipo==='u'||v.tipo==='a')||v.cat!==accu.pen.nome)return;
    var r=P.righe.find(function(x){return x.voce===v.id;});
    if(r){
      if(r.auto&&r.vq==null&&r.comm==null&&(r.vers!==v.imp||r.data!==v.data)){r.vers=v.imp;r.data=v.data;ch=true;}
    }else if(P.visti.indexOf(v.id)<0){
      P.righe.push({id:nid(),data:v.data,vers:v.imp,comm:null,vq:null,nq:null,netto:null,voce:v.id,auto:true,tipo:v.chiaveFissa?'fisso':'vers'});
      ch=true;
    }
  });
  var n=P.righe.length;
  P.righe=P.righe.filter(function(r){return !(r.voce&&r.auto&&r.vq==null&&r.comm==null&&!voci.some(function(v){return v.id===r.voce;}));});
  if(P.righe.length!==n)ch=true;
  if(ch)salva();
}

/* chiamata da app.js quando salvi una entrata nella categoria TFR: non diventa una entrata del mese */
function pensioneTfr(data,imp,nota){
  P.righe.push({id:nid(),data:data,vers:imp,comm:null,vq:null,nq:null,netto:null,tipo:'tfr',nota:nota||''});
  salva();
}

function stat(){
  var s={vers:0,versC:0,comm:0,quote:0,incompl:0,vq:0,vqData:'',valore:null,guad:null,perc:null};
  var ult=null;
  P.righe.forEach(function(r){
    s.vers+=r.vers||0;s.comm+=r.comm||0;s.quote+=r.nq||0;
    if(r.nq==null||r.vq==null)s.incompl++;else s.versC+=r.vers||0;
    if(r.vq>0&&(!ult||r.data>=ult.data))ult=r;
  });
  s.vers=r2(s.vers);s.versC=r2(s.versC);s.comm=r2(s.comm);
  if(P.vq>0){s.vq=P.vq;s.vqData=P.vqData||'';}
  else if(ult){s.vq=ult.vq;s.vqData=ult.data;}
  if(s.vq>0&&s.quote>0){
    s.valore=r2(s.quote*s.vq);
    s.guad=r2(s.valore-s.versC);
    s.perc=s.versC>0?s.guad/s.versC*100:null;
  }
  return s;
}

function disegnaPe(){
  if(!$('pensione'))return;
  var s=stat();
  var tot='<div class="tot"><div><small>Versato</small><b>'+eu(s.vers)+'</b></div>'+
    '<div><small>Valore</small><b>'+(s.valore!=null?eu(s.valore):'–')+'</b></div>'+
    '<div><small>Guadagno</small><b style="color:'+colG(s.guad)+'">'+(s.guad==null?'–':segno(s.guad)+eu(Math.abs(s.guad)))+'</b></div></div>';
  var sm='<div class="azt azsum"><div class="azsl">Fondo pensione</div>'+tot+'<div class="azk">'+
    (s.perc!=null?'<b style="color:'+colG(s.guad)+'">'+perc(s.perc)+'</b> sul versato':'Per vedere valore e guadagno inserisci il valore quota')+'</div></div>';
  var k='<div class="azk"><b>'+fmtN(s.quote,3)+'</b> quote · commissioni <b>'+eu(s.comm)+'</b>'+
    (s.vq>0?'<br>valore quota <b>'+fmtN(s.vq,2)+' €</b>'+(s.vqData?' del '+dataBreve(s.vqData):''):'')+
    (s.incompl?'<br><span style="color:var(--rosso)">'+s.incompl+(s.incompl===1?' movimento da completare':' movimenti da completare')+'</span>':'')+'</div>';
  var vq='<div class="azp"><span>Valore quota oggi (€)</span><input type="text" inputmode="decimal" id="peq" value="'+(P.vq>0?inpVal(P.vq):'')+'" placeholder="es. 24,35">'+
    '<button onclick="peVq()">Salva</button></div>';
  var rr=P.righe.slice().sort(function(a,b){return a.data<b.data?1:(a.data>b.data?-1:0);});
  var righe=rr.map(function(r){
    var mid=(r.nq!=null&&r.vq!=null)?fmtN(r.nq,3)+' q. a '+fmtN(r.vq,2)+' €':(r.tipo==='tfr'?'<span style="color:var(--sub)">non completo</span>':'<span style="color:var(--rosso)">da completare</span>');
    var tag=r.tipo==='tfr'?'TFR':(r.tipo==='extra'?'Extra':(r.tipo==='fisso'?'spesa fissa':''));
    return '<div class="riga '+(r.tipo==='tfr'?'e':'u')+'" onclick="peApriRiga('+r.id+')"><span>'+dataBreve(r.data)+'</span><span>'+mid+
      (tag?'<br><small class="azn">'+tag+(r.comm>0?' · comm. '+eu(r.comm):'')+'</small>':(r.comm>0?'<br><small class="azn">comm. '+eu(r.comm)+'</small>':''))+'</span><span class="imp">'+(r.tipo==='tfr'?'+':'')+eu(r.vers)+'</span></div>';
  }).join('');
  $('peBox').innerHTML=sm+'<div class="azt">'+k+vq+
    '<button class="btnpieno azmini" onclick="peApriRiga()">+ Aggiungi movimento</button>'+
    (righe||'<div class="azn" style="text-align:center">Nessun movimento ancora.</div>')+'</div>';
}

function disegnaHome(){
  var w=$('peHome');
  if(!w)return;
  var n=P.righe.filter(function(r){return r.nq==null||r.vq==null;}).length;
  if(!n){w.style.display='none';w.innerHTML='';return;}
  w.style.display='block';
  w.innerHTML='<div class="avviso" onclick="vai(\'pensione\')" style="display:block">Fondo pensione: '+n+(n===1?' movimento da completare':' movimenti da completare')+' · tocca qui</div>';
}

/* il TFR compare nell'elenco della Home come striscia verde, ma non conta in entrate del mese ne' nel saldo */
function stripsHome(){
  if(typeof pagina==='undefined'||pagina!=='home')return;
  var l=$('lista');if(!l)return;
  if(($('q')&&$('q').value.trim()!=='')||($('qCat')&&$('qCat').value!==''))return;
  var pref=anno+'-'+String(mese+1).padStart(2,'0');
  var t=P.righe.filter(function(r){return r.tipo==='tfr'&&String(r.data).indexOf(pref)===0;}).sort(function(a,b){return a.data<b.data?1:-1;});
  if(!t.length)return;
  if(l.querySelector('.vuoto'))l.innerHTML='';
  t.forEach(function(r){
    var d=document.createElement('div');
    d.className='riga e';
    d.setAttribute('onclick','peVaiRiga('+r.id+')');
    d.innerHTML='<span>'+r.data.slice(8,10)+'/'+r.data.slice(5,7)+'</span><span>TFR (accumulo)</span><span class="imp">+'+eu(r.vers)+'</span>';
    var rows=l.querySelectorAll('.riga'),ref=null,dd=+r.data.slice(8,10);
    for(var i=0;i<rows.length;i++){
      var sp=rows[i].querySelector('span');
      if(sp&&+String(sp.textContent).slice(0,2)<dd){ref=rows[i];break;}
    }
    if(ref)l.insertBefore(d,ref);else l.appendChild(d);
  });
}
function peVaiRiga(id){vai('pensione');peApriRiga(id);}

function peVq(){
  var el=$('peq');if(!el)return;
  var v=num(el.value);
  if(el.value.trim()===''){P.vq=null;P.vqData='';}
  else if(v>0){P.vq=v;P.vqData=oggiIso();}
  else{alert('Scrivi un valore quota valido, in euro');return;}
  salva();disegna();
}

function peApriRiga(rid){
  var r=rid!=null?P.righe.find(function(x){return x.id===rid;})||null:null;
  editR=r?r.id:null;
  $('peTit').textContent=(r?'Modifica movimento':'Nuovo movimento')+' - Fondo pensione';
  $('peTipo').value=r?(r.tipo==='tfr'?'tfr':(r.tipo==='extra'?'extra':'conto')):'conto';
  $('peTipo').disabled=!!(r&&r.voce);
  $('peData').value=r?r.data:oggiIso();
  $('peVers').value=r?inpVal(r.vers):'';
  $('peComm').value=r?inpVal(r.comm):'';
  $('peNetto').value=r?inpVal(r.netto):'';
  $('peVqm').value=r?inpVal(r.vq):'';
  $('peNq').value=r?inpVal(r.nq):'';
  nettoMan=false;nqMan=false;
  if(r){
    var cn=(r.vers>0)?r2(r.vers-(r.comm||0)):null;
    nettoMan=r.netto!=null&&r.netto!==cn;
    var nn=(r.netto>0&&r.vq>0)?r3(r.netto/r.vq):null;
    nqMan=r.nq!=null&&r.nq!==nn;
  }
  $('peInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  $('peDel').style.display=r?'block':'none';
  $('ovPe').classList.add('on');
}
function peCalc(campo){
  if(campo==='netto')nettoMan=true;
  if(campo==='nq')nqMan=true;
  if(!nettoMan){
    var v=num($('peVers').value),c=num($('peComm').value);
    if(v>0)$('peNetto').value=inpVal(r2(v-(isNaN(c)?0:c)));else $('peNetto').value='';
  }
  if(!nqMan){
    var n=num($('peNetto').value),q=num($('peVqm').value);
    $('peNq').value=(n>0&&q>0)?inpVal(r3(n/q)):'';
  }
  if(nettoMan||nqMan)$('peInfo').innerHTML='Valori scritti a mano. <a href="#" onclick="peRicalcola();return false">Ricalcola</a>';
}
function peRicalcola(){
  nettoMan=false;nqMan=false;
  $('peInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  peCalc('');
}
function peSalvaRiga(){
  var data=$('peData').value,vers=num($('peVers').value);
  var comm=opz('peComm'),netto=opz('peNetto'),vq=opz('peVqm'),nq=opz('peNq');
  if(!data){alert('Scegli la data');return;}
  if(!(vers>0)){alert('Scrivi il versamento in euro');return;}
  if([comm,netto,vq,nq].some(function(x){return x!=null&&isNaN(x);})){alert('Controlla i numeri: uno non è valido');return;}
  var r=editR!=null?P.righe.find(function(x){return x.id===editR;}):null;
  var tp=$('peTipo').value;
  if(r){
    r.data=data;r.vers=vers;r.comm=comm;r.netto=netto;r.vq=vq;r.nq=nq;
    if(!r.voce)r.tipo=tp==='tfr'?'tfr':(tp==='extra'?'extra':'vers');
    var vv=r.voce?voci.find(function(x){return x.id===r.voce;}):null;
    if(vv){vv.imp=vers;vv.data=data;salvaTutto();}
  }else{
    var nr={id:nid(),data:data,vers:vers,comm:comm,netto:netto,vq:vq,nq:nq,tipo:tp==='tfr'?'tfr':(tp==='extra'?'extra':'vers')};
    if(tp!=='tfr'){
      var nv={id:Date.now(),tipo:'a',data:data,cat:accu.pen.nome,imp:vers,nota:tp==='extra'?'Extra':'',all:[]};
      voci.push(nv);salvaTutto();nr.voce=nv.id;
    }
    P.righe.push(nr);
  }
  salva();chiudi('ovPe');disegna();
}
function peEliminaRiga(){
  if(editR==null)return;
  if(!confirm('Eliminare questo movimento? Le spese nel gestionale restano.'))return;
  var id=editR,r=P.righe.find(function(x){return x.id===id;});
  if(r&&r.voce&&P.visti.indexOf(r.voce)<0)P.visti.push(r.voce);
  P.righe=P.righe.filter(function(x){return x.id!==id;});
  salva();chiudi('ovPe');disegna();
}
function peRicarica(){carica();disegnaHome();if(typeof pagina!=='undefined'&&pagina==='pensione')disegnaPe();}

var HTML='<section class="pagina" id="pensione"><div id="peBox" style="margin:12px"></div><div style="height:30px"></div></section>';
var OV='<div class="overlay" id="ovPe"><div class="modal"><h3 id="peTit">Nuovo movimento</h3>'+
'<label>Che movimento è?</label><select id="peTipo"><option value="conto">Uscita dal conto (spesa)</option><option value="extra">Extra (esce dal conto, voce a parte)</option><option value="tfr">TFR (non esce dal conto)</option></select>'+
'<label>Data</label><input type="date" id="peData">'+
'<label>Versamento (€)</label><input type="text" inputmode="decimal" id="peVers" oninput="peCalc(\'vers\')">'+
'<label>Commissioni (€)</label><input type="text" inputmode="decimal" id="peComm" oninput="peCalc(\'comm\')">'+
'<label>Importo netto operato (€)</label><input type="text" inputmode="decimal" id="peNetto" oninput="peCalc(\'netto\')">'+
'<label>Valore quota (€)</label><input type="text" inputmode="decimal" id="peVqm" oninput="peCalc(\'vq\')">'+
'<label>Numero quote</label><input type="text" inputmode="decimal" id="peNq" oninput="peCalc(\'nq\')">'+
'<div class="azn" id="peInfo"></div>'+
'<div class="azioni"><button class="del" id="peDel" onclick="peEliminaRiga()">Elimina</button><button class="no" onclick="chiudi(\'ovPe\')">Annulla</button><button class="ok" onclick="peSalvaRiga()">Salva</button></div>'+
'</div></div>';
var GUIDA='<details class="gd"><summary>17. Fondo pensione 🏦</summary><div>'+
'<p>Il menu <b>Fondo pensione</b> funziona come Azioni, ma con un solo fondo. In alto vedi versato, valore e guadagno; sotto, il valore quota di oggi (in euro) e tutti i movimenti. Tocca <b>+ Aggiungi movimento</b> per inserirne uno, tocca un movimento per modificarlo.</p>'+
'<p>Ogni spesa o spesa fissa nella categoria <b>Fondo pensione</b> diventa da sola un movimento: tu completi solo valore quota e quote.</p>'+
'<p>Per il <b>TFR</b> fai una nuova voce di tipo <b>Accumulo</b> nella categoria TFR: non conta nelle entrate del mese e non cambia il saldo del conto, ma compare come movimento nel Fondo pensione, da completare. Nella Home, la voce Fondo pensione mostra il totale versato.</p>'+
'</div></details>';

function init(){
  carica();
  var st=document.createElement('style');
  st.textContent='#peHome{margin-top:0}';
  document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend',HTML+OV);
  var voceMenu=Array.prototype.slice.call(document.querySelectorAll('#menu div')).filter(function(d){return d.textContent.trim()==='Azioni';})[0]||
    Array.prototype.slice.call(document.querySelectorAll('#menu div')).filter(function(d){return d.textContent.trim()==='Investimenti e pensione';})[0];
  var it=document.createElement('div');it.textContent='Fondo pensione';it.setAttribute('onclick',"vai('pensione')");
  if(voceMenu)voceMenu.parentNode.insertBefore(it,voceMenu.nextSibling);
  else if($('menu'))$('menu').appendChild(it);
  var acc=document.querySelector('#home .accu');
  var hw=document.createElement('div');hw.id='peHome';hw.style.display='none';
  var prev=$('azHome')||acc;
  if(prev)prev.parentNode.insertBefore(hw,prev.nextSibling);
  var gc=document.querySelector('#guida .guida');
  if(gc)gc.insertAdjacentHTML('beforeend',GUIDA);

  var vai0=window.vai,disegna0=window.disegna;
  if(typeof vai0==='function')window.vai=function(p){
    vai0(p);
    if(p==='pensione'&&$('titolo'))$('titolo').textContent='Fondo pensione';
  };
  if(typeof disegna0==='function')window.disegna=function(){
    sincronizza();
    disegna0();
    disegnaHome();
    stripsHome();
    var s=stat(),e1=$('accPen'),e2=$('pPen');
    if(P.righe.length){if(e1)e1.textContent=euro(s.vers);if(e2)e2.textContent=euro(s.vers);}
    if(typeof pagina!=='undefined'&&pagina==='pensione')disegnaPe();
  };
  window.pensioneTfr=pensioneTfr;window.peVq=peVq;window.peApriRiga=peApriRiga;window.peCalc=peCalc;
  window.peRicalcola=peRicalcola;window.peSalvaRiga=peSalvaRiga;window.peEliminaRiga=peEliminaRiga;window.peRicarica=peRicarica;window.peVaiRiga=peVaiRiga;
  if(typeof window.disegna==='function')window.disegna();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
