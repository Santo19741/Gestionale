/* AZIONI - investimenti a riquadri (fondi o titoli), tutto in euro e con inserimento manuale */
(function(){
'use strict';
var K_F='azioniFondi',K_V='azioniVisti';
var fondi=[],visti=[];
var editF=null,editR=null,nettoMan=false,nqMan=false,idc=0;

/* Alla prima apertura nascono due riquadri vuoti coi nomi dei tuoi investimenti */
var SEED_NOME='Morgan Stanley Investment Funds - Global Opportunity Fund A';
var SEED2_NOME='BlackRock Global Funds - World Technology Fund E2';
var SEED=[];

function $(id){return document.getElementById(id);}
function nid(){idc++;return Date.now()*100+(idc%100);}
function num(s){
  var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));
  return isNaN(n)?NaN:n;
}
function r2(n){return Math.round(n*100)/100;}
function r3(n){return Math.round(n*1000)/1000;}
function fmtN(n,d){return n.toLocaleString('it-IT',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?3:d});}
function eu(n){return euro(n);}
function perc(n){return (n>0?'+':'')+n.toLocaleString('it-IT',{maximumFractionDigits:1})+'%';}
function segno(n){return n>=0?'+':'-';}
function colG(n){return n==null?'':(n>=0?'var(--verde)':'var(--rosso)');}
function oggiIso(){
  var d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function dataBreve(iso){
  var p=String(iso||'').split('-');
  return p.length===3?p[2]+'/'+p[1]+'/'+p[0].slice(2):'';
}
function inpVal(n){return n==null||isNaN(n)?'':String(n).replace('.',',');}

function carica(){
  var f=null,v=null;
  try{f=JSON.parse(localStorage.getItem(K_F));}catch(e){f=null;}
  try{v=JSON.parse(localStorage.getItem(K_V));}catch(e){v=null;}
  if(!Array.isArray(f)){
    f=[{id:nid(),nome:SEED_NOME,vq:null,vqData:'',righe:SEED.map(function(s){
      return {id:nid(),data:s[0],vers:s[1],comm:s[2],vq:s[3],nq:s[4],netto:s[5]};
    })},{id:nid(),nome:SEED2_NOME,vq:null,vqData:'',righe:[]}];
  }
  fondi=f;
  fondi.forEach(function(x){if(!Array.isArray(x.righe))x.righe=[];});
  if(!Array.isArray(v)){
    v=voci.filter(function(x){return (x.tipo==='u'||x.tipo==='a')&&x.cat===accu.inv.nome;}).map(function(x){return x.id;});
  }
  visti=v;
  sincronizza();
  salva();
}
function sincronizza(){
  var ch=false;
  voci.forEach(function(v){
    if(!v.fondo||!(v.tipo==='u'||v.tipo==='a')||v.cat!==accu.inv.nome)return;
    var f=trova(v.fondo);if(!f)return;
    var found=null,fo=null;
    fondi.forEach(function(x){x.righe.forEach(function(r){if(r.voce===v.id){found=r;fo=x;}});});
    if(found){
      if(fo.id!==f.id&&found.auto){fo.righe=fo.righe.filter(function(r){return r!==found;});f.righe.push(found);ch=true;}
      if(found.auto&&found.vq==null&&found.comm==null&&(found.vers!==v.imp||found.data!==v.data)){found.vers=v.imp;found.data=v.data;ch=true;}
    }else{
      f.righe.push({id:nid(),data:v.data,vers:v.imp,comm:null,vq:null,nq:null,netto:null,voce:v.id,auto:true});ch=true;
    }
    if(visti.indexOf(v.id)<0){visti.push(v.id);ch=true;}
  });
  fondi.forEach(function(x){
    var n=x.righe.length;
    x.righe=x.righe.filter(function(r){return !(r.auto&&r.vq==null&&r.comm==null&&!voci.some(function(v){return v.id===r.voce;}));});
    if(x.righe.length!==n)ch=true;
  });
  if(ch)salva();
}
function salva(){
  localStorage.setItem(K_F,JSON.stringify(fondi));
  localStorage.setItem(K_V,JSON.stringify(visti));
}
function trova(id){return fondi.find(function(f){return f.id===id;})||null;}

function stat(f){
  var s={vers:0,comm:0,quote:0,incompl:0,vq:0,vqData:'',valore:null,guad:null,perc:null};
  var ult=null;
  f.righe.forEach(function(r){
    s.vers+=r.vers||0;s.comm+=r.comm||0;s.quote+=r.nq||0;
    if(r.nq==null||r.vq==null)s.incompl++;
    if(r.vq>0&&(!ult||r.data>=ult.data))ult=r;
  });
  s.vers=r2(s.vers);s.comm=r2(s.comm);
  if(f.vq>0){s.vq=f.vq;s.vqData=f.vqData||'';}
  else if(ult){s.vq=ult.vq;s.vqData=ult.data;}
  if(s.vq>0&&s.quote>0){
    s.valore=r2(s.quote*s.vq);
    s.guad=r2(s.valore-s.vers);
    s.perc=s.vers>0?s.guad/s.vers*100:null;
  }
  return s;
}
function totaliTutti(){
  var t={vers:0,valore:0,guad:0,conValore:false};
  fondi.forEach(function(f){
    var s=stat(f);t.vers+=s.vers;
    if(s.valore!=null){t.valore+=s.valore;t.guad+=s.guad;t.conValore=true;}
  });
  return t;
}
function daAssegnare(){
  return voci.filter(function(v){
    return (v.tipo==='u'||v.tipo==='a')&&v.cat===accu.inv.nome&&visti.indexOf(v.id)<0&&
      !fondi.some(function(f){return f.righe.some(function(r){return r.voce===v.id;});});
  }).sort(function(a,b){return a.data<b.data?1:-1;});
}

function disegnaAz(){
  if(!$('azioni'))return;
  var d=daAssegnare(),h='';
  if(d.length){
    var opz=fondi.map(function(f){return '<option value="'+f.id+'">'+esc(f.nome)+'</option>';}).join('')+'<option value="new">+ Nuovo investimento...</option>';
    h='<div class="card"><h4>Nuovi investimenti da assegnare</h4><div class="azn">Scegli a quale investimento appartengono. Poi completi tu gli altri dati.</div>'+
      d.map(function(v){
        return '<div class="azs"><div><b>'+dataBreve(v.data)+'</b> · '+eu(v.imp)+(v.nota?'<br><span class="azn">'+esc(v.nota)+'</span>':'')+'</div>'+
          '<select id="azs'+v.id+'">'+opz+'</select>'+
          '<div class="azb"><button onclick="azAssegna('+v.id+')">Aggiungi</button><button class="no" onclick="azIgnora('+v.id+')">Ignora</button></div></div>';
      }).join('')+'</div>';
  }
  $('azDa').innerHTML=h;

  if(!fondi.length){
    $('azFondi').innerHTML='<div class="azn" style="text-align:center">Nessun investimento. Tocca <b>+ Aggiungi investimento</b> e scrivi il nome.</div>';
  }else{
    $('azFondi').innerHTML=fondi.map(function(f){
      var s=stat(f);
      var rr=f.righe.slice().sort(function(a,b){return a.data<b.data?1:(a.data>b.data?-1:0);});
      var t='<div class="tot"><div><small>Versato</small><b>'+eu(s.vers)+'</b></div>'+
        '<div><small>Valore</small><b>'+(s.valore!=null?eu(s.valore):'–')+'</b></div>'+
        '<div><small>Guadagno</small><b style="color:'+colG(s.guad)+'">'+(s.guad==null?'–':segno(s.guad)+eu(Math.abs(s.guad)))+'</b></div></div>';
      var k='<div class="azk"><b>'+fmtN(s.quote,3)+'</b> quote · commissioni <b>'+eu(s.comm)+'</b>'+
        (s.vq>0?'<br>valore quota <b>'+fmtN(s.vq,2)+' €</b>'+(s.vqData?' del '+dataBreve(s.vqData):''):'')+
        (s.perc!=null?' · <b style="color:'+colG(s.guad)+'">'+perc(s.perc)+'</b>':'')+
        (s.incompl?'<br><span style="color:var(--rosso)">'+s.incompl+(s.incompl===1?' movimento da completare':' movimenti da completare')+'</span>':'')+'</div>';
      var vq='<div class="azp"><span>Valore quota oggi (€)</span><input type="text" inputmode="decimal" id="azq'+f.id+'" value="'+(f.vq>0?inpVal(f.vq):'')+'" placeholder="es. 141,52">'+
        '<button onclick="azVq('+f.id+')">Salva</button></div>';
      var righe=rr.map(function(r){
        var mid=(r.nq!=null&&r.vq!=null)?fmtN(r.nq,3)+' q. a '+fmtN(r.vq,2)+' €':'<span style="color:var(--rosso)">da completare</span>';
        return '<div class="riga u" onclick="azApriRiga('+f.id+','+r.id+')"><span>'+dataBreve(r.data)+'</span><span>'+mid+
          (r.comm!=null&&r.comm>0?'<br><small class="azn">comm. '+eu(r.comm)+'</small>':'')+'</span><span class="imp">'+eu(r.vers)+'</span></div>';
      }).join('');
      return '<div class="azt"><div class="azth"><b>'+esc(f.nome)+'</b></div>'+t+k+vq+
        '<button class="btnpieno azmini" onclick="azApriRiga('+f.id+')">+ Aggiungi movimento</button>'+righe+
        '<div class="azb" style="margin-top:8px"><button class="no" onclick="azRinomina('+f.id+')">Cambia nome</button><button class="no" onclick="azElimFondo('+f.id+')">Elimina investimento</button></div></div>';
    }).join('');
  }
}

function disegnaHome(){
  var w=$('azHome');
  if(!w)return;
  if(!fondi.length){w.style.display='none';return;}
  var t=totaliTutti(),n=daAssegnare().length;
  w.style.display='block';
  w.innerHTML='<div class="accu" onclick="vai(\'azioni\')" style="cursor:pointer">'+
    '<div class="ac"><small>Fondi versato</small><b>'+eu(t.vers)+'</b></div>'+
    '<div class="ac"><small>Fondi valore</small><b>'+(t.conValore?eu(t.valore):'–')+'</b></div>'+
    '<div class="ac"><small>Guadagno</small><b style="color:'+(t.conValore?colG(t.guad):'inherit')+'">'+(t.conValore?segno(t.guad)+eu(Math.abs(t.guad)):'–')+'</b></div></div>'+
    (n?'<div class="avviso" onclick="vai(\'azioni\')" style="display:block">'+n+(n===1?' investimento da assegnare':' investimenti da assegnare')+' · tocca qui</div>':'');
}

/* investimenti */
function chiediNome(vecchio){
  var n=prompt('Nome dell\'investimento',vecchio||'');
  if(n==null)return null;
  n=n.trim();
  return n?n:null;
}
function azAggiungiFondo(){
  var n=chiediNome('');
  if(!n)return;
  fondi.push({id:nid(),nome:n,vq:null,vqData:'',righe:[]});
  salva();disegna();
}
function azRinomina(id){
  var f=trova(id);if(!f)return;
  var n=chiediNome(f.nome);
  if(!n)return;
  f.nome=n;salva();disegna();
}
function azElimFondo(id){
  var f=trova(id);if(!f)return;
  if(!confirm('Eliminare "'+f.nome+'" con tutti i suoi '+f.righe.length+' movimenti? Le spese nel gestionale restano.'))return;
  fondi=fondi.filter(function(x){return x.id!==id;});
  salva();disegna();
}
function azVq(id){
  var f=trova(id),el=$('azq'+id);
  if(!f||!el)return;
  var v=num(el.value);
  if(el.value.trim()===''){f.vq=null;f.vqData='';}
  else if(v>0){f.vq=v;f.vqData=oggiIso();}
  else{alert('Scrivi un valore quota valido, in euro');return;}
  salva();disegna();
}

/* da assegnare */
function azAssegna(vid){
  var v=voci.find(function(x){return x.id===vid;}),sel=$('azs'+vid);
  if(!v||!sel)return;
  var f;
  if(sel.value==='new'){
    var n=chiediNome('');
    if(!n)return;
    f={id:nid(),nome:n,vq:null,vqData:'',righe:[]};
    fondi.push(f);
  }else f=trova(+sel.value);
  if(!f)return;
  f.righe.push({id:nid(),data:v.data,vers:v.imp,comm:null,vq:null,nq:null,netto:null,voce:v.id});
  visti.push(v.id);
  salva();disegna();
}
function azIgnora(vid){
  visti.push(vid);
  salva();disegna();
}

/* movimento */
function azApriRiga(fid,rid){
  var f=trova(fid);if(!f)return;
  var r=rid!=null?f.righe.find(function(x){return x.id===rid;})||null:null;
  editF=fid;editR=r?r.id:null;
  $('azTit').textContent=(r?'Modifica movimento':'Nuovo movimento')+' - '+f.nome;
  $('azData').value=r?r.data:oggiIso();
  $('azVers').value=r?inpVal(r.vers):'';
  $('azComm').value=r?inpVal(r.comm):'';
  $('azNetto').value=r?inpVal(r.netto):'';
  $('azVq').value=r?inpVal(r.vq):'';
  $('azNq').value=r?inpVal(r.nq):'';
  nettoMan=false;nqMan=false;
  if(r){
    var cn=(r.vers>0)?r2(r.vers-(r.comm||0)):null;
    nettoMan=r.netto!=null&&r.netto!==cn;
    var nn=(r.netto>0&&r.vq>0)?r3(r.netto/r.vq):null;
    nqMan=r.nq!=null&&r.nq!==nn;
  }
  $('azInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  $('azDel').style.display=r?'block':'none';
  $('ovAz').classList.add('on');
}
function azCalc(campo){
  if(campo==='netto')nettoMan=true;
  if(campo==='nq')nqMan=true;
  if(!nettoMan){
    var v=num($('azVers').value),c=num($('azComm').value);
    if(v>0)$('azNetto').value=inpVal(r2(v-(isNaN(c)?0:c)));
    else $('azNetto').value='';
  }
  if(!nqMan){
    var n=num($('azNetto').value),q=num($('azVq').value);
    $('azNq').value=(n>0&&q>0)?inpVal(r3(n/q)):'';
  }
  if(nettoMan||nqMan)$('azInfo').innerHTML='Valori scritti a mano. <a href="#" onclick="azRicalcola();return false">Ricalcola</a>';
}
function azRicalcola(){
  nettoMan=false;nqMan=false;
  $('azInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  azCalc('');
}
function opz(id){
  var s=$(id).value.trim();
  if(s==='')return null;
  var n=num(s);
  return isNaN(n)?NaN:n;
}
function azSalvaRiga(){
  var f=trova(editF);if(!f)return;
  var data=$('azData').value,vers=num($('azVers').value);
  var comm=opz('azComm'),netto=opz('azNetto'),vq=opz('azVq'),nq=opz('azNq');
  if(!data){alert('Scegli la data');return;}
  if(!(vers>0)){alert('Scrivi il versamento in euro');return;}
  if([comm,netto,vq,nq].some(function(x){return x!=null&&isNaN(x);})){alert('Controlla i numeri: uno non è valido');return;}
  var r=editR!=null?f.righe.find(function(x){return x.id===editR;}):null;
  if(r){
    r.data=data;r.vers=vers;r.comm=comm;r.netto=netto;r.vq=vq;r.nq=nq;
  }else{
    f.righe.push({id:nid(),data:data,vers:vers,comm:comm,netto:netto,vq:vq,nq:nq});
  }
  salva();chiudi('ovAz');disegna();
}
function azEliminaRiga(){
  var f=trova(editF);if(!f||editR==null)return;
  if(!confirm('Eliminare questo movimento?'))return;
  var id=editR;
  f.righe=f.righe.filter(function(x){return x.id!==id;});
  salva();chiudi('ovAz');disegna();
}
function azRicarica(){carica();disegnaHome();if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();}

var CSS='.azn{color:var(--sub);font-size:13px;margin:6px 0;line-height:1.4}'+
'.azt{background:var(--card);backdrop-filter:blur(6px);border:1px solid var(--bordo);border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:var(--ombra)}'+
'.azth{font-size:17px;margin-bottom:6px;line-height:1.3}'+
'.azk{color:var(--sub);font-size:13px;margin:6px 0 8px;line-height:1.6;text-align:center}'+
'.azk b{color:var(--testo)}'+
'.azp{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px;color:var(--sub)}'+
'.azp span{flex:0 0 auto;max-width:42%}'+
'.azp input,.azs select{flex:1;min-width:0;padding:10px;font-size:16px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)}'+
'.azp button,.azb button{border:0;border-radius:10px;padding:10px 14px;background:var(--accento);color:#fff;font-size:14px}'+
'.azb{display:flex;gap:8px}'+
'.azb button.no{background:var(--bordo);color:var(--testo);flex:1}'+
'.azs{border-top:1px solid var(--bordo);padding:10px 0;display:flex;flex-direction:column;gap:8px}'+
'.azmini{margin:6px 0 10px}'+
'.azt .riga{grid-template-columns:78px 1fr auto;margin-bottom:6px;box-shadow:none}'+
'#azHome{margin-top:0}';

var HTML='<section class="pagina" id="azioni">'+
'<div id="azDa"></div><div id="azFondi"></div>'+
'<button class="btnpieno" onclick="azAggiungiFondo()">+ Aggiungi investimento</button>'+
'<div style="height:30px"></div></section>';

var OV='<div class="overlay" id="ovAz"><div class="modal"><h3 id="azTit">Nuovo movimento</h3>'+
'<label>Data</label><input type="date" id="azData">'+
'<label>Versamento (€)</label><input type="text" inputmode="decimal" id="azVers" oninput="azCalc(\'vers\')">'+
'<label>Commissioni (€)</label><input type="text" inputmode="decimal" id="azComm" oninput="azCalc(\'comm\')">'+
'<label>Importo netto operato (€)</label><input type="text" inputmode="decimal" id="azNetto" oninput="azCalc(\'netto\')">'+
'<label>Valore quota (€)</label><input type="text" inputmode="decimal" id="azVq" oninput="azCalc(\'vq\')">'+
'<label>Numero quote</label><input type="text" inputmode="decimal" id="azNq" oninput="azCalc(\'nq\')">'+
'<div class="azn" id="azInfo"></div>'+
'<div class="azioni"><button class="del" id="azDel" onclick="azEliminaRiga()">Elimina</button><button class="no" onclick="chiudi(\'ovAz\')">Annulla</button><button class="ok" onclick="azSalvaRiga()">Salva</button></div>'+
'</div></div>';

var GUIDA='<details class="gd"><summary>16. Azioni 📈</summary><div>'+
'<p>Nel menu <b>Azioni</b> ogni investimento ha il suo riquadro. Tocca <b>+ Aggiungi investimento</b>, scrivi il nome e il riquadro nasce da solo. Puoi averne quanti vuoi.</p>'+
'<p>In ogni riquadro tocca <b>+ Aggiungi movimento</b> e scrivi data, versamento, commissioni, valore quota e numero quote. Il netto e le quote si calcolano da soli, ma puoi correggerli. Per modificare un movimento, toccalo.</p>'+
'<p>Quando inserisci una spesa, anche fissa, nella categoria Investimenti, compare in alto in Azioni: scegli a quale investimento appartiene e poi completi i dati mancanti. Non cambia i totali del gestionale.</p>'+
'<p>Il valore si calcola con il valore quota dell\'ultimo movimento, oppure con quello che scrivi in <b>Valore quota oggi</b>. Nella Home trovi la somma di tutti i riquadri.</p>'+
'</div></details>';

function init(){
  carica();
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend',HTML+OV);
  var voceMenu=Array.prototype.slice.call(document.querySelectorAll('#menu div')).filter(function(d){return d.textContent.trim()==='Investimenti e pensione';})[0];
  var it=document.createElement('div');it.textContent='Azioni';it.setAttribute('onclick',"vai('azioni')");
  if(voceMenu)voceMenu.parentNode.insertBefore(it,voceMenu.nextSibling);
  else if($('menu'))$('menu').appendChild(it);
  var acc=document.querySelector('#home .accu');
  var hw=document.createElement('div');hw.id='azHome';hw.style.display='none';
  if(acc)acc.parentNode.insertBefore(hw,acc.nextSibling);
  var gc=document.querySelector('#guida .guida');
  if(gc)gc.insertAdjacentHTML('beforeend',GUIDA);

  var vai0=window.vai,disegna0=window.disegna;
  if(typeof vai0==='function')window.vai=function(p){
    vai0(p);
    if(p==='azioni'&&$('titolo'))$('titolo').textContent='Azioni';
  };
  if(typeof disegna0==='function')window.disegna=function(){
    sincronizza();
    disegna0();
    disegnaHome();
    if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();
  };
  window.azAggiungiFondo=azAggiungiFondo;window.azRinomina=azRinomina;window.azElimFondo=azElimFondo;
  window.azVq=azVq;window.azAssegna=azAssegna;window.azIgnora=azIgnora;
  window.azApriRiga=azApriRiga;window.azCalc=azCalc;window.azRicalcola=azRicalcola;
  window.azSalvaRiga=azSalvaRiga;window.azEliminaRiga=azEliminaRiga;window.azRicarica=azRicarica;
  disegnaHome();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();