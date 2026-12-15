/* CONTI: piu conti, selettore in Home, giroconto, saldi per conto */
(function(){
var LS=localStorage;
var cn;
try{cn=JSON.parse(LS.getItem('conti')||'null');}catch(_){cn=null;}
if(!cn||!cn.lista||!cn.lista.length)cn={lista:[{id:'c1',nome:'Principale'}],base:{},att:'t'};
if(!cn.base)cn.base={};
function salvaCn(){LS.setItem('conti',JSON.stringify(cn));}
function multi(){return cn.lista.length>1;}
function att(){
  if(!multi())return 'c1';
  if(cn.att==='t')return 't';
  return cn.lista.some(function(c){return c.id===cn.att;})?cn.att:'t';
}
function cid(v){return v.conto||'c1';}
function nomeC(id){var c=cn.lista.filter(function(x){return x.id===id;})[0];return c?c.nome:'Principale';}
function baseDi(a,b1){
  if(a==='c1')return b1;
  if(a==='t'){var s=b1;cn.lista.forEach(function(c){if(c.id!=='c1')s+=(+cn.base[c.id]||0);});return s;}
  return +cn.base[a]||0;
}

var st=document.createElement('style');
st.textContent='#cnSel{display:flex;gap:6px;align-items:center;margin:0 0 10px;overflow-x:auto}'+
'#cnSel button{flex:none;border-radius:20px;padding:7px 14px;font-size:13px;border:1px solid var(--bordo);background:transparent;color:var(--testo)}'+
'#cnSel button.on{background:#22c55e;color:#06210f;border-color:#22c55e;font-weight:600}'+
'#cnSel .gr{margin-left:auto}'+
'.cnTag{font-size:10px;padding:1px 6px;border-radius:8px;background:rgba(120,160,140,.25);margin-left:6px;white-space:nowrap}'+
'.cnRiga{display:flex;gap:8px;align-items:center;margin-top:8px}.cnRiga input{min-width:0;padding:8px;font-size:15px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo);box-sizing:border-box}'+
'.cnBtn{padding:8px 12px;border-radius:10px;border:1px solid var(--bordo);background:transparent;color:var(--testo);font-size:13px}';
document.head.appendChild(st);

/* selettore in Home */
var hero=document.getElementById('hero');
var sel=document.createElement('div');sel.id='cnSel';
if(hero&&hero.parentNode)hero.parentNode.insertBefore(sel,hero);
function disegnaSel(){
  if(!multi()){sel.style.display='none';return;}
  sel.style.display='flex';
  var a=att(),h='<button data-k="t" class="'+(a==='t'?'on':'')+'">Tutti</button>';
  cn.lista.forEach(function(c){h+='<button data-k="'+c.id+'" class="'+(a===c.id?'on':'')+'">'+esc(c.nome)+'</button>';});
  h+='<button class="gr" data-k="giro">Giroconto</button>';
  sel.innerHTML=h;
}
sel.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  var k=b.getAttribute('data-k');
  if(k==='giro'){apriGiro();return;}
  cn.att=k;salvaCn();disegna();
});

/* REGOLA UNICA: quali voci si guardano, secondo il conto scelto in Home.
   Prima era scritta in tre posti (qui, numeri.js e per niente nel grafico dei
   7 giorni), e i numeri non tornavano fra loro. Ora sta solo qui.
   extra = le entrate dei giroconti fissi, che servono al saldo di partenza. */
function filtraConto(all,a){
  var extra=0;
  var f=a==='t'?all.filter(function(v){
    if(!v.giro)return true;                              /* voce normale: dentro */
    var gf=v.chiaveFissa&&String(v.chiaveFissa).indexOf('gf-')===0;
    if(gf&&v.tipo==='e'){extra+=(+v.imp||0);return false;}/* entrata del giroconto fisso: fuori */
    return gf;                                           /* giroconti normali: fuori */
  }):all.filter(function(v){return cid(v)===a;});
  return {voci:f,extra:extra};
}
/* La usano numeri.js e il grafico dei 7 giorni. Si puo' chiamare anche su una
   lista gia' filtrata: rifiltrare non cambia il risultato. */
window.vociConto=function(lista){
  var all=lista||voci;
  if(!multi())return all;
  return filtraConto(all,att()).voci;
};

/* disegna sulla vista del conto scelto */
var sw=null;
var oSalvaTutto=window.salvaTutto;
window.salvaTutto=function(){
  if(sw){
    var ids={};sw.forEach(function(v){ids[v.id]=1;});
    voci.forEach(function(v){if(!ids[v.id])sw.push(v);});
    var vv=voci;voci=sw;try{oSalvaTutto.apply(this,arguments);}finally{voci=vv;}
    return;
  }
  return oSalvaTutto.apply(this,arguments);
};
var oDis=window.disegna;
window.disegna=function(){
  if(!multi()){var r=oDis.apply(this,arguments);decora();disegnaSel();return r;}
  var all=voci,b=conto.base,a=att();
  var r0=filtraConto(all,a),f=r0.voci,extra=r0.extra;
  f.some=function(fn,t){return Array.prototype.some.call(all,fn,t);};
  sw=all;voci=f;conto.base=baseDi(a,b)+extra;
  try{oDis.apply(this,arguments);}
  finally{voci=all;conto.base=b;sw=null;}
  decora();disegnaSel();
};
function decora(){
  var a0=att();
  if(multi()&&a0!=='t'&&a0!=='c1'){
    ['accInv','accPen','accAss','pInv','pPen','pAss'].forEach(function(i){var e=document.getElementById(i);if(e)e.textContent=euro(0);});
    [].forEach.call(document.querySelectorAll('#lista .riga[onclick^="peVaiRiga"]'),function(r){r.remove();});
    var ah=document.getElementById('azHome');if(ah){ah.style.display='none';ah.innerHTML='';}
  }
  if(multi())[].forEach.call(document.querySelectorAll('.fissa[data-i]'),function(r){
    var fs=r.querySelector('.fs');if(!fs||fs.querySelector('.cnTag'))return;
    var f=fisse[+r.getAttribute('data-i')];if(f)fs.insertAdjacentHTML('beforeend','<span class="cnTag">'+esc(nomeC(f.conto||'c1'))+'</span>');
  });
  if(!multi()||att()!=='t')return;
  [].forEach.call(document.querySelectorAll('.riga[onclick^="mostra("]'),function(r){
    if(r.querySelector('.cnTag'))return;
    var id=+r.getAttribute('onclick').replace(/\D/g,'');
    var v=voci.filter(function(x){return x.id===id;})[0];if(!v)return;
    var sp=r.children[1];if(!sp)return;
    sp.insertAdjacentHTML('beforeend','<span class="cnTag">'+esc(nomeC(cid(v)))+'</span>');
  });
}

/* correzione saldo dal riquadro conto */
var oMod=window.modificaConto;
window.modificaConto=function(){
  if(!multi()&&oMod)return oMod.apply(this,arguments);
  var a=att();
  if(a==='t'){alert('Scegli un conto in alto per correggere il suo saldo');return;}
  var mov=voci.filter(function(v){return cid(v)===a;}).reduce(function(s,v){return v.tipo==='e'?s+v.imp:s-v.imp;},0);
  var b=a==='c1'?conto.base:(+cn.base[a]||0),ora=b+mov;
  var r=prompt('Saldo di '+nomeC(a)+' (adesso '+euro(ora)+'). Scrivi il saldo giusto. Entrate e spese future si sommano da qui.',String(Math.round(ora*100)/100).replace('.',','));
  if(r===null)return;
  var n=parseFloat(String(r).replace(',','.'));
  if(isNaN(n)){alert('Inserisci un importo valido');return;}
  if(a==='c1'){conto.base=n-mov;salvaConto();}else{cn.base[a]=n-mov;salvaCn();}
  disegna();
};

/* campo Conto nel modulo nuova voce */
var fd=document.getElementById('fData');
var box=document.createElement('div');box.id='fContoBox';box.style.display='none';
box.innerHTML='<label>Conto</label><select id="fConto"></select>';
if(fd){var lab=fd.previousElementSibling;fd.parentNode.insertBefore(box,lab&&lab.tagName==='LABEL'?lab:fd);}
function riempiConti(sel,escl){
  var h='';cn.lista.forEach(function(c){if(c.id!==escl)h+='<option value="'+c.id+'">'+esc(c.nome)+'</option>';});
  sel.innerHTML=h;
}
var ov=document.getElementById('ovNuovo');
if(ov)new MutationObserver(function(){
  if(!ov.classList.contains('on'))return;
  box.style.display=multi()?'block':'none';
  var s=document.getElementById('fConto');riempiConti(s);
  var v=(typeof modId!=='undefined'&&modId!==null)?voci.filter(function(x){return x.id===modId;})[0]:null;
  s.value=v?cid(v):(att()==='t'?'c1':att());
}).observe(ov,{attributes:true,attributeFilter:['class']});
var oSalva=window.salva;
window.salva=function(){
  var n=voci.length,mid=(typeof modId!=='undefined')?modId:null,s=document.getElementById('fConto');
  var c=(s&&multi()&&s.value)?s.value:null;
  var r=oSalva.apply(this,arguments);
  if(c){
    if(mid!==null){var v=voci.filter(function(x){return x.id===mid;})[0];if(v){v.conto=c;oSalvaTutto();}}
    else if(voci.length>n){voci[voci.length-1].conto=c;oSalvaTutto();}
    disegna();
  }
  return r;
};

/* spese fisse: scelta del conto */
var fxi=document.getElementById('fxImp');
var fbox=document.createElement('div');fbox.id='fxContoBox';fbox.style.display='none';
fbox.innerHTML='<label>Conto</label><select id="fxConto"></select>';
if(fxi){var fl=fxi.previousElementSibling;fxi.parentNode.insertBefore(fbox,fl&&fl.tagName==='LABEL'?fl:fxi);}
var oApF=window.apriFissa;
if(oApF)window.apriFissa=function(i){
  var r=oApF.apply(this,arguments);
  fbox.style.display=multi()?'block':'none';
  var s=document.getElementById('fxConto');riempiConti(s);
  var f=(typeof i==='number')?fisse[i]:null;
  s.value=f?(f.conto||'c1'):(att()==='t'?'c1':att());
  return r;
};
var pendC=null;
var oSalvaF=window.salvaFissa;
if(oSalvaF)window.salvaFissa=function(){
  var s=document.getElementById('fxConto');
  pendC=(s&&multi()&&s.value)?s.value:null;
  try{return oSalvaF.apply(this,arguments);}finally{pendC=null;}
};
var oSalvaFi=window.salvaFisse;
if(oSalvaFi)window.salvaFisse=function(){
  if(pendC){
    var f=(typeof fissaIdx!=='undefined'&&fissaIdx>=0)?fisse[fissaIdx]:fisse[fisse.length-1];
    if(f)f.conto=pendC;
  }
  return oSalvaFi.apply(this,arguments);
};
function assegnaFisse(){
  var n=new Date(),pref=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0'),mod=false;
  voci.forEach(function(v){
    if(!v.chiaveFissa||v.conto||v.data.slice(0,7)!==pref)return;
    var id=v.chiaveFissa.split('-')[1];
    var f=fisse.filter(function(x){return String(x.id)===id;})[0];
    if(f&&f.conto&&f.conto!=='c1'){v.conto=f.conto;mod=true;}
  });
  if(mod)oSalvaTutto();
}
var oApplF=window.applicaFisse;
if(oApplF)window.applicaFisse=function(){var r=oApplF.apply(this,arguments);assegnaFisse();return r;};
var oHr=window.disegnaHero;
if(oHr)window.disegnaHero=function(){
  if(!multi())return oHr.apply(this,arguments);
  var a=att(),all=fisse;
  var extraF=(cn.gf||[]).filter(function(g){return a==='t'||g.da===a;}).map(function(g){return {giorno:g.giorno,imp:g.imp,ogni:g.ogni,inizio:g.inizio};});
  fisse=(a==='t'?all:all.filter(function(f){return (f.conto||'c1')===a;})).concat(extraF);
  try{return oHr.apply(this,arguments);}finally{fisse=all;}
};
assegnaFisse();

/* giroconto */
var og=document.createElement('div');og.className='overlay';og.id='ovGiro';
og.innerHTML='<div class="modal"><h3>Giroconto</h3><label>Da</label><select id="gDa"></select><label>A</label><select id="gA"></select><label>Importo (€)</label><input type="number" id="gImp" inputmode="decimal" step="0.01"><label>Data</label><input type="date" id="gData"><div class="azioni"><button class="no" onclick="chiudi(\'ovGiro\')">Annulla</button><button class="ok" id="gOk">Sposta i soldi</button></div><div style="font-size:12px;color:var(--sub);margin-top:8px">Non conta come entrata né come spesa nel totale di tutti i conti.</div></div>';
document.body.appendChild(og);
function oggi(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function apriGiro(){
  riempiConti(document.getElementById('gDa'));riempiConti(document.getElementById('gA'));
  var a=att();if(a!=='t')document.getElementById('gDa').value=a;
  var altri=cn.lista.filter(function(c){return c.id!==document.getElementById('gDa').value;});
  if(altri.length)document.getElementById('gA').value=altri[0].id;
  document.getElementById('gImp').value='';document.getElementById('gData').value=oggi();
  og.classList.add('on');
}
document.getElementById('gDa').addEventListener('change',function(){
  var da=this.value,A=document.getElementById('gA');
  if(A.value===da){var o=cn.lista.filter(function(c){return c.id!==da;})[0];if(o)A.value=o.id;}
});
document.getElementById('gOk').addEventListener('click',function(){
  var da=document.getElementById('gDa').value,a=document.getElementById('gA').value;
  var imp=parseFloat(document.getElementById('gImp').value),data=document.getElementById('gData').value;
  if(da===a){alert('Scegli due conti diversi');return;}
  if(!data||isNaN(imp)||imp<=0){alert('Inserisci data e importo valido');return;}
  ['u','e'].forEach(function(t){
    if(!categorie[t].some(function(c){return c.nome==='Giroconto';}))categorie[t].push({nome:'Giroconto',colore:'#8899aa'});
  });
  LS.setItem('categorie',JSON.stringify(categorie));
  var id=Date.now();
  voci.push({id:id,tipo:'u',data:data,cat:'Giroconto',imp:imp,nota:'Giroconto verso '+nomeC(a),all:[],conto:da,giro:true});
  voci.push({id:id+1,tipo:'e',data:data,cat:'Giroconto',imp:imp,nota:'Giroconto da '+nomeC(da),all:[],conto:a,giro:true});
  oSalvaTutto();chiudi('ovGiro');
  var p=data.split('-');anno=+p[0];mese=+p[1]-1;
  disegna();
});

/* giroconti fissi (ogni mese da un conto a un altro) */
if(!cn.gf)cn.gf=[];
var gfSec=document.getElementById('fisse');
var gfCard=document.createElement('div');gfCard.className='card';gfCard.id='gfCard';gfCard.style.marginTop='14px';
if(gfSec)gfSec.appendChild(gfCard);
function descGF(g){return esc(nomeC(g.da))+' → '+esc(nomeC(g.a))+' · '+euro(g.imp)+' · il '+g.giorno+' '+((g.ogni||1)>1?'ogni '+g.ogni+' mesi':'di ogni mese');}
function disegnaGF(){
  if(!multi()){gfCard.style.display='none';return;}
  gfCard.style.display='block';
  var h='<h4>Giroconti fissi</h4><div class="imSub">Soldi che ogni mese passano da un conto a un altro, per esempio dal Principale al cointestato.</div>';
  cn.gf.forEach(function(g,i){
    h+='<div class="cnRiga" style="justify-content:space-between"><div style="font-size:14px">'+descGF(g)+'</div><div style="display:flex;gap:6px;flex:none"><button class="cnBtn" data-gm="'+i+'">Modifica</button><button class="cnBtn" data-gx="'+i+'">Rimuovi</button></div></div>';
  });
  h+='<div style="margin-top:10px"><button class="cnBtn" id="gfAdd">+ Aggiungi giroconto fisso</button></div>';
  gfCard.innerHTML=h;
}
var gfOv=document.createElement('div');gfOv.className='overlay';gfOv.id='ovGF';
gfOv.innerHTML='<div class="modal"><h3 id="gfTit">Giroconto fisso</h3><label>Da</label><select id="gfDa"></select><label>A</label><select id="gfA"></select><label>Importo (€)</label><input type="number" id="gfImp" inputmode="decimal" step="0.01"><label>Giorno del mese (1-28)</label><input type="number" id="gfGiorno" inputmode="numeric" min="1" max="28" value="1"><label>Si ripete</label><select id="gfOgni"><option value="1">Ogni mese</option><option value="2">Ogni 2 mesi</option><option value="3">Ogni 3 mesi</option><option value="6">Ogni 6 mesi</option><option value="12">Ogni anno</option></select><div class="azioni"><button class="no" onclick="chiudi(\'ovGF\')">Annulla</button><button class="ok" id="gfOk">Salva</button></div></div>';
document.body.appendChild(gfOv);
var gfIdx=-1;
function apriGF(i){
  gfIdx=i;var g=i>=0?cn.gf[i]:null;
  riempiConti(document.getElementById('gfDa'));riempiConti(document.getElementById('gfA'));
  document.getElementById('gfTit').textContent=g?'Modifica giroconto fisso':'Nuovo giroconto fisso';
  document.getElementById('gfDa').value=g?g.da:'c1';
  var altro=cn.lista.filter(function(c){return c.id!==document.getElementById('gfDa').value;})[0];
  document.getElementById('gfA').value=g?g.a:(altro?altro.id:'c1');
  document.getElementById('gfImp').value=g?g.imp:'';
  document.getElementById('gfGiorno').value=g?g.giorno:1;
  document.getElementById('gfOgni').value=g?String(g.ogni||1):'1';
  gfOv.classList.add('on');
}
document.getElementById('gfDa').addEventListener('change',function(){
  var A=document.getElementById('gfA');
  if(A.value===this.value){var o=cn.lista.filter(function(c){return c.id!==A.value;})[0];if(o)A.value=o.id;}
});
document.getElementById('gfOk').addEventListener('click',function(){
  var da=document.getElementById('gfDa').value,a=document.getElementById('gfA').value;
  var imp=parseFloat(document.getElementById('gfImp').value),gi=parseInt(document.getElementById('gfGiorno').value,10);
  if(da===a){alert('Scegli due conti diversi');return;}
  if(isNaN(imp)||imp<=0){alert('Inserisci un importo valido');return;}
  if(isNaN(gi)||gi<1)gi=1;if(gi>28)gi=28;
  var og=parseInt(document.getElementById('gfOgni').value,10)||1,n=new Date();
  var ini=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');
  var g={id:gfIdx>=0?cn.gf[gfIdx].id:Date.now(),da:da,a:a,imp:imp,giorno:gi,ogni:og,inizio:(gfIdx>=0&&cn.gf[gfIdx].ogni===og)?cn.gf[gfIdx].inizio:ini};
  if(gfIdx>=0)cn.gf[gfIdx]=g;else cn.gf.push(g);
  salvaCn();chiudi('ovGF');generaGF();disegna();
});
gfCard.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.id==='gfAdd'){apriGF(-1);return;}
  if(b.hasAttribute('data-gm')){apriGF(+b.getAttribute('data-gm'));return;}
  if(b.hasAttribute('data-gx')){
    if(!confirm('Rimuovere questo giroconto fisso? I giroconti già fatti restano.'))return;
    cn.gf.splice(+b.getAttribute('data-gx'),1);salvaCn();disegna();
  }
});
function generaGF(){
  var n=new Date(),pref=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0'),add=0;
  cn.gf.forEach(function(g){
    if(g.giorno>n.getDate())return;
    var og=g.ogni||1;
    if(og>1&&g.inizio){var p=g.inizio.split('-').map(Number);var d=(n.getFullYear()-p[0])*12+(n.getMonth()+1-p[1]);if(d<0||d%og!==0)return;}
    var k='gf-'+g.id+'-'+pref;
    if(voci.some(function(v){return v.chiaveFissa===k||v.chiaveFissa===k+'-e';}))return;
    ['u','e'].forEach(function(t){
      if(!categorie[t].some(function(c){return c.nome==='Giroconto';}))categorie[t].push({nome:'Giroconto',colore:'#8899aa'});
    });
    LS.setItem('categorie',JSON.stringify(categorie));
    var data=pref+'-'+String(g.giorno).padStart(2,'0');
    voci.push({id:Date.now()+add,tipo:'u',data:data,cat:'Giroconto',imp:g.imp,nota:'Giroconto verso '+nomeC(g.a)+' (fisso)',all:[],conto:g.da,giro:true,chiaveFissa:k});
    voci.push({id:Date.now()+add+1,tipo:'e',data:data,cat:'Giroconto',imp:g.imp,nota:'Giroconto da '+nomeC(g.da)+' (fisso)',all:[],conto:g.a,giro:true,chiaveFissa:k+'-e'});
    add+=2;
  });
  if(add)oSalvaTutto();
}
generaGF();
var oDis2=window.disegna;
window.disegna=function(){var r=oDis2.apply(this,arguments);disegnaGF();return r;};

/* saldo del conto nell'animazione di apertura */
function etSaldo(){return multi()?(att()==='t'?'Saldo di tutti i conti':'Saldo '+nomeC(att())):'Saldo del conto';}
var oApriE=window.apriConEffetto;
if(oApriE)window.apriConEffetto=function(){
  var r=oApriE.apply(this,arguments);
  var b=document.getElementById('bkSaldo'),cs=document.getElementById('contoSaldo');
  if(b&&cs){b.textContent=cs.textContent;b.insertAdjacentHTML('beforeend','<div style="font-size:13px;font-weight:400;opacity:.7;margin-top:2px">'+esc(etSaldo())+'</div>');}
  return r;
};

/* impostazioni: card Conti */
var imp=document.getElementById('impostazioni');
var cc=document.createElement('div');cc.className='card';cc.id='cnCard';
if(imp)imp.appendChild(cc);
function disegnaCard(){
  var h='<h4>Conti</h4><div class="imSub">Con piu di un conto, in Home compare il selettore.</div>';
  cn.lista.forEach(function(c,i){
    h+='<div class="cnRiga"><input type="text" maxlength="16" data-n="'+c.id+'" value="'+esc(c.nome)+'" style="flex:1">';
    if(c.id!=='c1')h+='<input type="number" inputmode="decimal" step="0.01" data-b="'+c.id+'" value="'+(+cn.base[c.id]||0)+'" style="width:92px" title="Saldo iniziale"><button class="cnBtn" data-x="'+c.id+'">Elimina</button>';
    h+='</div>';
  });
  if(multi())h+='<div class="imSub">Il numero a destra è il saldo di partenza del conto, prima delle voci. Per correggere il saldo di oggi scegli il conto in Home e tocca il riquadro del saldo.</div>';
  if(cn.lista.length<4)h+='<div style="margin-top:10px"><button class="cnBtn" id="cnAdd">Aggiungi conto</button></div>';
  cc.innerHTML=h;
}
cc.addEventListener('input',function(e){
  var t=e.target;
  if(t.hasAttribute('data-n')){
    var c=cn.lista.filter(function(x){return x.id===t.getAttribute('data-n');})[0];
    if(c){c.nome=t.value.trim()||c.nome;salvaCn();disegnaSel();}
  }else if(t.hasAttribute('data-b')){
    cn.base[t.getAttribute('data-b')]=parseFloat(t.value)||0;salvaCn();
  }
});
cc.addEventListener('change',function(e){if(e.target.hasAttribute('data-b'))disegna();});
cc.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.id==='cnAdd'){
    var id='c'+(Date.now()%100000);
    cn.lista.push({id:id,nome:'Conto '+(cn.lista.length+1)});
    salvaCn();disegnaCard();disegna();return;
  }
  var x=b.getAttribute('data-x');if(!x)return;
  var n=voci.filter(function(v){return cid(v)===x;}).length;
  if(n>0){alert('Questo conto ha '+n+' voci. Per eliminarlo devi prima toglierle o spostarle.');return;}
  if(!confirm('Eliminare il conto '+nomeC(x)+'?'))return;
  cn.lista=cn.lista.filter(function(c){return c.id!==x;});delete cn.base[x];
  if(cn.att===x)cn.att='t';
  salvaCn();disegnaCard();disegna();
});
var oVai=window.vai;
window.vai=function(p){oVai.apply(this,arguments);if(p==='impostazioni')disegnaCard();};
/* conti condivisi (condivisi.js): rilegge l'elenco dei conti dopo che e' cambiato */
window.__contiRicarica=function(){try{var x=JSON.parse(LS.getItem('conti')||'null');if(x&&x.lista&&x.lista.length){cn=x;if(!cn.base)cn.base={};if(!cn.gf)cn.gf=[];}}catch(e){}disegnaCard();disegnaSel();};

/* backup */
var oEsp=window.esporta;
if(oEsp)window.esporta=function(){
  var js=JSON.stringify;
  JSON.stringify=function(o){
    if(o&&o.app==='gestionale'&&o.versione&&!o.conti)o.conti=cn;
    return js.apply(JSON,arguments);
  };
  var r;
  try{r=oEsp.apply(this,arguments);}catch(e){JSON.stringify=js;throw e;}
  return Promise.resolve(r).then(function(x){JSON.stringify=js;return x;},function(e){JSON.stringify=js;throw e;});
};
var oImp=window.importa;
if(oImp)window.importa=function(inp){
  var f=inp&&inp.files&&inp.files[0],tx=f?f.text():null;
  return Promise.resolve(oImp.apply(this,arguments)).then(function(){
    if(!tx)return;
    return tx.then(function(t){
      var j=JSON.parse(t),k=j&&j.conti;
      var s=document.getElementById('bkStato');
      if(!s||s.textContent.indexOf('Backup importato')!==0)return;
      cn=(k&&k.lista&&k.lista.length)?k:{lista:[{id:'c1',nome:'Principale'}],base:{},att:'t'};
      if(!cn.base)cn.base={};
      if(!cn.gf)cn.gf=[];
      salvaCn();disegna();
    });
  }).catch(function(){});
};

/* guida */
(function(){
  var g=document.querySelector('#guida .guida');if(!g)return;
  var d=[].slice.call(g.querySelectorAll('details.gd')).filter(function(x){return x.querySelector('summary').textContent.indexOf('11.')===0;})[0];
  if(d)d.querySelector('div').insertAdjacentHTML('beforeend','<p>Il backup salva anche i <b>conti</b> (nomi, saldi iniziali) e a quale conto appartiene ogni voce.</p>');
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>23. Più conti e giroconto</summary><div><p>In <b>Impostazioni</b> trovi la scheda <b>Conti</b>: premi <b>Aggiungi conto</b>, scegli il nome e il saldo iniziale. Finché hai un solo conto non cambia niente.</p><p>Con più conti, in Home compare una riga con <b>Tutti</b> e i nomi dei conti. Toccandone uno, Home, grafici, ricerca e Per categoria mostrano solo quel conto. Con <b>Tutti</b> vedi il totale e, accanto a ogni voce, il nome del suo conto.</p><p>Quando aggiungi una voce c\'è il campo <b>Conto</b>. Le voci che avevi prima appartengono al Principale.</p><p>Anche nelle <b>spese fisse</b> scegli il conto: la spesa si addebita sempre su quello.</p><p>Nella pagina <b>Spese fisse</b>, sotto l\'elenco, c\'è <b>Giroconti fissi</b>: per esempio ogni mese una cifra dal Principale al cointestato. Ogni volta che apri l\'app, quello del mese corrente mancante viene inserito da solo, come per le spese fisse.</p><p>Investimenti, Fondo pensione e Inv. assicurativi appartengono al <b>Principale</b>: nei riquadri in basso si vedono solo con Principale o Tutti, negli altri conti mostrano zero.</p><p>Il <b>Giroconto fisso</b> si vede come <b>spesa del conto di partenza</b> (anche in Tutti), mentre il saldo totale non cambia perché i soldi restano tuoi.</p><p>Il <b>Giroconto</b> normale sposta soldi da un conto all\'altro: in <b>Tutti</b> non conta come entrata né come spesa. Dentro un singolo conto compare come uscita o entrata con categoria Giroconto.</p><p>Per correggere il saldo di un conto scegli il conto e tocca il riquadro del saldo: scrivi quanto c\'è davvero adesso. Un conto si elimina solo se non ha voci.</p></div></details>');
})();

(function(){
  var g=document.querySelector('#guida .guida');if(!g)return;
  var d=[].slice.call(g.querySelectorAll('details.gd')).filter(function(x){return x.querySelector('summary').textContent.indexOf('16.')===0;})[0];
  if(d)d.querySelector('div').insertAdjacentHTML('beforeend','<p><b>Aggiornamento</b>: nell\'animazione dopo lo sblocco vedi il <b>saldo del conto</b> scelto (o di tutti i conti). Nella Home il numero grande resta \"Ti rimane questo mese\".</p>');
})();

disegnaSel();
disegna();
})();
