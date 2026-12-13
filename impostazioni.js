/* IMPOSTAZIONI: tema (chiaro, orario, scuro), vibrazione, ricerca avanzata, previsione di fine mese */
(function(){
var LS=localStorage,ZW=String.fromCharCode(8203);
var st=document.createElement('style');
st.textContent='.seg3{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(120,160,140,.18);margin-top:8px}'+
'.seg3 button{flex:1;border:0;border-radius:11px;padding:10px 0;background:transparent;color:var(--testo);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:3px}'+
'.seg3 button b{font-size:22px;font-weight:400}.seg3 button.on{background:#22c55e;color:#06210f;font-weight:600}'+
'.imRiga{display:flex;justify-content:space-between;align-items:center;gap:12px}.imSub{font-size:12px;color:var(--sub);margin-top:4px}'+
'.tgl{flex:none;width:50px;height:28px;border-radius:14px;border:0;background:#667;position:relative;transition:background .2s}'+
'.tgl::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s}'+
'.tgl.on{background:#22c55e}.tgl.on::after{left:25px}'+
'.qEx{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.qEx label{font-size:11px;color:var(--sub);display:block}'+
'.qEx input{width:100%;box-sizing:border-box;min-width:0;padding:8px!important;font-size:14px!important}'+
'.pfFoto{position:relative;cursor:pointer;flex:none;width:72px;height:72px;border-radius:50%;background:rgba(120,160,140,.22) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600;color:var(--testo);-webkit-tap-highlight-color:transparent}'+
'.pfEd{position:absolute;inset:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10px;font-weight:600}'+
'.pfFoto.ed .pfEd{display:flex}'+
'.pfDel{position:absolute;left:-6px;bottom:-6px;width:28px;height:28px;border-radius:50%;border:3px solid var(--sup,#161a18);background:var(--rosso,#e5534b);color:#fff;display:none;align-items:center;justify-content:center;padding:0}'+
'.pfFoto.ed.haFoto .pfDel{display:flex}'+
'.stDot{position:absolute;right:-1px;bottom:-1px;width:20px;height:20px;border-radius:50%;border:3px solid var(--sup,#161a18);padding:0;box-sizing:border-box;cursor:pointer}'+
'.s-on{background:#3ccf7e}.s-via{background:#f2b33d}.s-dnd{background:#ef5350}.s-off{background:#8a8f8c}.s-inv{background:var(--sup,#161a18);box-shadow:inset 0 0 0 3px #8a8f8c}'+
'.stPill{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:4px 10px;border-radius:20px;border:1px solid var(--bordo);font-size:12px;color:var(--sub);background:transparent;cursor:pointer}'+
'.stPill i{width:8px;height:8px;border-radius:50%;display:inline-block}'+
'#stMenu{display:none;margin-top:12px;border:1px solid var(--bordo);border-radius:12px;overflow:hidden}#stMenu.on{display:block}'+
'#stMenu button{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;border-bottom:1px solid var(--bordo);background:transparent;color:var(--testo);font-size:14px;text-align:left}'+
'#stMenu button i{width:12px;height:12px;border-radius:50%;flex:none}#stMenu button.sel{font-weight:600}#stMenu .stNota{font-size:11px;color:var(--sub);padding:8px 12px}'+
'.pfBtn{padding:8px 12px;border-radius:10px;border:1px solid var(--bordo);background:transparent;color:var(--testo);font-size:13px}'+
'#hero{position:relative}#hrAv{position:absolute;top:14px;right:14px;width:46px;height:46px;box-sizing:border-box;border-radius:50%;background:rgba(255,255,255,.12) center/cover no-repeat;border:2px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:600;color:var(--testo)}'+
'#hrAv .stDot{width:15px;height:15px;border-width:2px;right:-3px;bottom:-3px;cursor:default}'+
'#hrPrev{margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.15)}'+
'#hrPrev .pl{font-size:12px;color:#7aa898}#hrPrev .pv{font-size:24px;font-weight:700;margin:2px 0}'+
'#hrPrev .ps{font-size:12px;color:#9fd8c3}#hrPrev .pm{font-size:13px;margin-top:6px}';
document.head.appendChild(st);

/* tema */
function modo(){var m=LS.getItem('temaModo');if(m==='l'||m==='a'||m==='d')return m;return LS.getItem('tema')==='chiaro'?'l':'d';}
function eff(m){if(m==='l')return 'chiaro';if(m==='d')return 'scuro';var h=new Date().getHours();return(h>=19||h<7)?'scuro':'chiaro';}
function ricalcolaTema(){
  var t=eff(modo());
  if(document.documentElement.getAttribute('data-tema')!==t){applicaTema(t);disegna();}
}
var oCambia=window.cambiaTema;
window.cambiaTema=function(){
  var nuovo=document.documentElement.getAttribute('data-tema')==='scuro'?'chiaro':'scuro';
  LS.setItem('temaModo',nuovo==='scuro'?'d':'l');LS.setItem('tema',nuovo);
  applicaTema(nuovo);disegna();
};

/* vibrazione */
var ovib=navigator.vibrate;
function vibOn(){return LS.getItem('vib')!=='0';}
function vib(ms){if(vibOn()&&ovib)try{ovib.call(navigator,ms);}catch(_){}}
try{if(ovib)navigator.vibrate=function(p){return vibOn()?ovib.call(navigator,p):false;};}catch(_){}
var oSalva=window.salva;
if(oSalva)window.salva=function(){var n=voci.length;var r=oSalva.apply(this,arguments);if(voci.length>n)vib(25);return r;};
var oApri=window.apriConEffetto;
if(oApri)window.apriConEffetto=function(){vib(30);return oApri.apply(this,arguments);};

/* profilo (solo su questo telefono) */
/* la foto deve essere un'immagine vera (data:image/...): niente testo che possa diventare codice */
function fotoOk(f){return typeof f==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(f);}
function prof(){var p;try{p=JSON.parse(LS.getItem('profilo')||'{}')||{};}catch(_){p={};}if(p.foto&&!fotoOk(p.foto))delete p.foto;if(p.stato&&!{on:1,via:1,dnd:1,inv:1}[p.stato])delete p.stato;return p;}
/* utente nuovo: telefono senza voci, senza profilo e senza account. Parte pulito: niente fondi di esempio, niente nome di prova */
if(LS.getItem('voci')===null&&LS.getItem('profilo')===null&&LS.getItem('syncSessione')===null&&!LS.getItem('nuovoUtente'))LS.setItem('nuovoUtente','1');
function pulisciSeme(){if(!LS.getItem('nuovoUtente'))return;try{var af=JSON.parse(LS.getItem('azioniFondi')||'null');
  if(Array.isArray(af)&&af.length&&af.every(function(x){return (!x.righe||!x.righe.length)&&/^(Morgan Stanley|BlackRock) /.test(x.nome||'');})){LS.setItem('azioniFondi','[]');if(typeof azRicarica==='function')azRicarica();}}catch(_){}}
pulisciSeme();if(document.readyState==='complete')setTimeout(pulisciSeme,0);else window.addEventListener('load',pulisciSeme);
function nomeU(){return (prof().nome||'').trim()||(LS.getItem('nuovoUtente')?'':'Andrea');}
function saluto(){var h=new Date().getHours(),n=nomeU();return (h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera')+(n?' '+n:'');}
window.bkSaluto=function(){var e=document.getElementById('bkSub');if(e)e.textContent=saluto();};
/* stato (pallino): scelto da te, ma grigio se non hai l'account collegato o sei senza rete */
var STATI={on:['s-on','Online'],via:['s-via','Assente'],dnd:['s-dnd','Non disturbare'],inv:['s-inv','Invisibile']};
function statoEff(){var s=window.__sync&&window.__sync.stato();if(!s||!s.accesso)return ['s-off','Senza account'];if(!s.chiave)return ['s-off','Account da sbloccare'];if(!navigator.onLine)return ['s-off','Offline'];return STATI[prof().stato]||STATI.on;}
function iniziale(){var n=nomeU();return n?n.charAt(0).toUpperCase():'';}
var SVU='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
function salvaProf(p){try{LS.setItem('profilo',JSON.stringify(p));}catch(_){alert('Foto troppo grande per la memoria del telefono');}}
function aggSaluti(){window.bkSaluto();}

/* pagina impostazioni */
var sec=document.createElement('section');sec.className='pagina';sec.id='impostazioni';
sec.innerHTML='<div class="card"><h4>Profilo</h4><div class="imRiga" style="justify-content:flex-start;gap:16px"><div class="pfFoto" id="pfFoto" role="button" aria-label="Foto profilo"><span id="pfIn"></span><span class="pfEd"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>modifica</span><button class="pfDel" id="pfDel" aria-label="Togli la foto"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg></button><button class="stDot" id="pfDot" aria-label="Cambia stato"></button></div><div style="flex:1;min-width:0"><input type="text" id="pfNome" maxlength="24" placeholder="Il tuo nome" style="width:100%;box-sizing:border-box;padding:10px;font-size:16px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)"><button class="stPill" id="pfStato"><i></i><span></span></button></div></div><div id="stMenu"></div><input type="file" accept="image/*" id="pfFile" hidden></div>'+
 '<div class="card"><h4>Tema</h4><div class="seg3" id="imTema">'+
 '<button data-m="l"><b>☀️</b>Chiaro</button><button data-m="a"><b>🕐</b>Orario</button><button data-m="d"><b>🌙</b>Scuro</button></div>'+
 '<div class="imSub" id="imTemaDesc"></div></div>'+
 '<div class="card"><div class="imRiga"><div><h4 style="margin:0">Vibrazione</h4><div class="imSub">Un tocco leggero quando salvi una voce o sblocchi l\'app</div></div><button class="tgl" id="imVib" aria-label="Vibrazione"></button></div></div>';
var hm=document.getElementById('home');
if(hm&&hm.parentNode)hm.parentNode.appendChild(sec);
var menu=document.getElementById('menu');
if(menu){
  var it=document.createElement('div');it.textContent='⚙️ Impostazioni';it.setAttribute('onclick',"vai('impostazioni')");
  var g=[].slice.call(menu.children).filter(function(c){return c.textContent.indexOf('Guida')>=0;})[0];
  if(g)menu.insertBefore(it,g);else menu.appendChild(it);
}
function disegnaImp(){
  var m=modo();
  [].forEach.call(document.querySelectorAll('#imTema button'),function(b){b.classList.toggle('on',b.getAttribute('data-m')===m);});
  document.getElementById('imTemaDesc').textContent=m==='l'?'Sempre chiaro':(m==='d'?'Sempre scuro':'Automatico: chiaro di giorno, scuro dalle 19 alle 7');
  document.getElementById('imVib').classList.toggle('on',vibOn());
  var p=prof(),n=document.getElementById('pfNome');
  if(document.activeElement!==n)n.value=p.nome||'';
  var f=document.getElementById('pfFoto');
  f.style.backgroundImage=p.foto?'url('+p.foto+')':'';f.classList.toggle('haFoto',!!p.foto);
  var pi=document.getElementById('pfIn');if(p.foto)pi.innerHTML='';else if(iniziale())pi.textContent=iniziale();else pi.innerHTML=SVU;
  var se=statoEff();document.getElementById('pfDot').className='stDot '+se[0];
  var sp=document.getElementById('pfStato');sp.querySelector('i').className=se[0];sp.querySelector('span').textContent=se[1];
  disegnaMenuStato();
}
document.getElementById('imTema').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  var m=b.getAttribute('data-m');LS.setItem('temaModo',m);
  if(m!=='a')LS.setItem('tema',eff(m));
  vib(15);ricalcolaTema();disegnaImp();
});
document.getElementById('imVib').addEventListener('click',function(){
  LS.setItem('vib',vibOn()?'0':'1');disegnaImp();vib(30);
});
document.getElementById('pfNome').addEventListener('input',function(){
  var p=prof();p.nome=this.value;salvaProf(p);aggSaluti();disegnaImp();disegna();
});
function pfEdit(on){document.getElementById('pfFoto').classList.toggle('ed',on);}
function disegnaMenuStato(){
  var m=document.getElementById('stMenu');if(!m)return;var cur=prof().stato||'on',h='';
  Object.keys(STATI).forEach(function(k){h+='<button data-s="'+k+'" class="'+(k===cur?'sel':'')+'"><i class="'+STATI[k][0]+'"></i>'+STATI[k][1]+'</button>';});
  var se=statoEff();
  h+='<div class="stNota">'+(se[0]==='s-off'?'Ora sei grigio: '+se[1].toLowerCase()+'. ':'')+'Lo stato lo vedranno i tuoi amici quando attiveremo la sezione Amici.</div>';
  m.innerHTML=h;
}
function apriStato(e){e.stopPropagation();pfEdit(false);document.getElementById('stMenu').classList.toggle('on');}
document.getElementById('pfDot').addEventListener('click',apriStato);
document.getElementById('pfStato').addEventListener('click',apriStato);
document.getElementById('stMenu').addEventListener('click',function(e){
  e.stopPropagation();var b=e.target.closest('button[data-s]');if(!b)return;
  var p=prof();p.stato=b.getAttribute('data-s');salvaProf(p);this.classList.remove('on');vib(15);disegnaImp();disegna();
});
/* primo tocco: compare "modifica"; secondo tocco su "modifica": si apre la galleria; tocco fuori: annulla */
document.getElementById('pfFoto').addEventListener('click',function(e){
  e.stopPropagation();document.getElementById('stMenu').classList.remove('on');
  if(e.target.closest('#pfDel')){if(confirm('Togliere la foto? Resterà l\'iniziale del nome.')){var p=prof();delete p.foto;salvaProf(p);}pfEdit(false);disegnaImp();disegna();return;}
  if(this.classList.contains('ed')){pfEdit(false);document.getElementById('pfFile').click();}else{pfEdit(true);vib(10);}
});
document.addEventListener('click',function(e){
  var f=document.getElementById('pfFoto');if(f&&f.classList.contains('ed')&&!f.contains(e.target))pfEdit(false);
  var m=document.getElementById('stMenu');if(m&&m.classList.contains('on')&&!m.contains(e.target))m.classList.remove('on');
});
window.addEventListener('statoSync',function(){if(document.getElementById('pfFoto'))disegnaImp();if(typeof disegna==='function')disegna();});
window.addEventListener('online',function(){disegnaImp();disegna();});
window.addEventListener('offline',function(){disegnaImp();disegna();});
document.getElementById('pfFile').addEventListener('change',function(){
  var fl=this.files&&this.files[0];if(!fl)return;
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas'),S=256;c.width=S;c.height=S;
      var m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;
      c.getContext('2d').drawImage(im,sx,sy,m,m,0,0,S,S);
      var p=prof();p.foto=c.toDataURL('image/jpeg',0.82);salvaProf(p);disegnaImp();disegna();
    };
    im.src=r.result;
  };
  r.readAsDataURL(fl);
  this.value='';
});
var oVai=window.vai;
window.vai=function(p){
  oVai.apply(this,arguments);
  if(p==='impostazioni'){document.getElementById('titolo').textContent='Impostazioni';disegnaImp();}
};

/* ricerca avanzata: importo e date */
var cerca=document.getElementById('cerca'),info=document.getElementById('qInfo');
if(cerca&&info){
  var ex=document.createElement('div');ex.className='qEx';
  ex.innerHTML='<div><label>Importo da (€)</label><input type="number" inputmode="decimal" id="qMin"></div><div><label>Importo fino a (€)</label><input type="number" inputmode="decimal" id="qMax"></div>'+
   '<div><label>Dal giorno</label><input type="date" id="qDa"></div><div><label>Al giorno</label><input type="date" id="qA"></div>';
  cerca.insertBefore(ex,info);
  ex.addEventListener('input',sync);ex.addEventListener('change',sync);
}
function filtri(){
  return{min:parseFloat((document.getElementById('qMin')||{}).value),max:parseFloat((document.getElementById('qMax')||{}).value),da:(document.getElementById('qDa')||{}).value||'',a:(document.getElementById('qA')||{}).value||''};
}
function attivi(){var f=filtri();return !isNaN(f.min)||!isNaN(f.max)||!!f.da||!!f.a;}
function sync(){
  var q=document.getElementById('q');
  if(attivi()&&q.value.trim()===''&&q.value.indexOf(ZW)<0)q.value=ZW;
  if(!attivi()&&q.value===ZW)q.value='';
  disegna();
}
var oCor=window.corrisponde;
window.corrisponde=function(v,q){
  q=String(q).split(ZW).join('');
  if(!oCor.call(this,v,q))return false;
  var c=document.getElementById('cerca');
  if(!c||!c.classList.contains('on'))return true;
  var f=filtri();
  if(!isNaN(f.min)&&v.imp<f.min)return false;
  if(!isNaN(f.max)&&v.imp>f.max)return false;
  if(f.da&&v.data<f.da)return false;
  if(f.a&&v.data>f.a)return false;
  return true;
};
var oTog=window.toggleCerca;
window.toggleCerca=function(){
  oTog.apply(this,arguments);
  var c=document.getElementById('cerca');
  if(!c.classList.contains('on')){['qMin','qMax','qDa','qA'].forEach(function(i){var e=document.getElementById(i);if(e)e.value='';});}
};

/* previsione di fine mese */
function prev(del,e,u){
  var hero=document.getElementById('hero');if(!hero)return;
  var box=document.getElementById('hrPrev');
  if(!box){box=document.createElement('div');box.id='hrPrev';hero.appendChild(box);}
  var oggi=new Date();
  if(!(anno===oggi.getFullYear()&&mese===oggi.getMonth())){box.style.display='none';return;}
  box.style.display='block';
  var g=oggi.getDate(),tot=new Date(anno,mese+1,0).getDate(),rim=tot-g;
  var variabili=del.filter(function(v){return(v.tipo==='u'||v.tipo==='a')&&!v.chiaveFissa;}).reduce(function(s,v){return s+(+v.imp||0);},0);
  var fx=0;
  fisse.forEach(function(f){
    if(f.giorno<=g)return;
    var og=f.ogni||1;
    if(og>1&&f.inizio){var ini=f.inizio.split('-').map(Number);var diff=(oggi.getFullYear()-ini[0])*12+(oggi.getMonth()+1-ini[1]);if(diff<0||diff%og!==0)return;}
    fx+=(+f.imp||0);
  });
  var media=variabili/g,p=(e-u)-media*rim-fx;
  var h='<div class="pl">Previsione a fine mese</div><div class="pv" style="color:'+(p<0?'#ff8a7a':'#e8f1ed')+'">≈ '+euro(p)+'</div>';
  if(g<3){h+='<div class="ps">Tra qualche giorno avrò abbastanza dati per una stima affidabile</div>';}
  else{
    h+='<div class="ps">Spesa media di '+euro(media)+' al giorno per altri '+rim+(rim===1?' giorno':' giorni')+(fx>0?' + spese fisse ancora da pagare ('+euro(fx)+')':'')+'</div>';
    h+='<div class="pm" style="color:'+(p<0?'#ff8a7a':'#7fe0a8')+'">'+(p<0?'Attenzione: di questo passo finirai il mese in negativo':'Sei in linea: finirai il mese in positivo')+'</div>';
  }
  box.innerHTML=h;
}
var oHero=window.disegnaHero;
window.disegnaHero=function(del,e,u){
  if(oHero)oHero(del,e,u);
  prev(del,e,u);
  var hi=document.getElementById('hrHi');if(hi)hi.textContent=saluto();
  var hero=document.getElementById('hero'),p=prof(),av=document.getElementById('hrAv');
  if(hero){
    if(p.foto||iniziale()){
      if(!av){av=document.createElement('div');av.id='hrAv';hero.appendChild(av);}
      var bg=p.foto?'url("'+p.foto+'")':'';if(av.style.backgroundImage!==bg)av.style.backgroundImage=bg;
      av.textContent=p.foto?'':iniziale();
      var d=document.createElement('span');d.className='stDot '+statoEff()[0];av.appendChild(d);
    }else if(av)av.remove();
  }
  /* chi parte da zero non vede i riquadri investimenti finché sono vuoti */
  setTimeout(function(){var ac=document.querySelector('#home .accu');if(!ac)return;
    var vuoto=LS.getItem('nuovoUtente')&&['accInv','accPen','accAss'].every(function(id){var e=document.getElementById(id);return !e||!/[1-9]/.test(e.textContent);});
    ac.style.display=vuoto?'none':'';},0);
};

/* backup: include profilo, tema e vibrazione */
function impAttuali(){return{profilo:prof(),temaModo:LS.getItem('temaModo'),tema:LS.getItem('tema'),vib:LS.getItem('vib')};}
var oEsp=window.esporta;
if(oEsp)window.esporta=function(){
  var js=JSON.stringify;
  JSON.stringify=function(o){
    if(o&&o.app==='gestionale'&&o.versione&&!o.impostazioni)o.impostazioni=impAttuali();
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
      var j=JSON.parse(t),i=j&&j.impostazioni;
      var st=document.getElementById('bkStato');
      if(!i||!st||st.textContent.indexOf('Backup importato')!==0)return;
      if(i.profilo)salvaProf(i.profilo);
      ['temaModo','tema','vib'].forEach(function(k){if(i[k]!=null)LS.setItem(k,i[k]);});
      aggSaluti();ricalcolaTema();disegna();
    });
  }).catch(function(){});
};

/* guida: nuove sezioni e note */
(function(){
  var g=document.querySelector('#guida .guida');if(!g)return;
  function nota(inizio,html){
    var d=[].slice.call(g.querySelectorAll('details.gd')).filter(function(x){return x.querySelector('summary').textContent.indexOf(inizio)===0;})[0];
    if(d)d.querySelector('div').insertAdjacentHTML('beforeend',html);
  }
  function sez(t,html){g.insertAdjacentHTML('beforeend','<details class="gd"><summary>'+t+'</summary><div>'+html+'</div></details>');}
  nota('6.','<p><b>Ricerca avanzata</b>: sotto la barra di ricerca ci sono anche <b>Importo da / fino a</b> e <b>Dal giorno / Al giorno</b>. Puoi usarli da soli o insieme alla parola e alla categoria.</p>');
  nota('9.','<p><b>Periodo a scelta</b>: sotto la categoria scegli <b>Dal giorno</b> e <b>Al giorno</b>. Con la sola prima data vedi un giorno solo; per un mese intero metti primo e ultimo giorno. Fino a 31 giorni il grafico mostra una barra per giorno, oltre per mese. <b>Tutto l\'anno</b> torna alla vista normale.</p>');
  nota('11.','<p>Il backup comprende anche <b>nome, foto, tema e vibrazione</b> del profilo, oltre a voci, categorie, spese fisse, azioni e fondo pensione.</p>');
  nota('12.','<p>Alla schermata di sblocco vedi il saluto con il tuo nome. Dopo l\'impronta compare il tuo \"Ti rimane\" con un\'animazione e poi si apre la Home. Se sul telefono hai attivato \"Rimuovi animazioni\", l\'effetto è ridotto.</p>');
  sez('18. Home: riquadro verde, previsione e grafico 7 giorni','<p>In alto trovi il riquadro con il saluto, <b>Ti rimane questo mese</b>, la barra di quanto hai speso rispetto a quanto hai incassato (verde, arancione sopra l\'80%, rossa sopra il 100%) e i totali di entrate, spese e accumulo.</p><p>In fondo c\'è la <b>Previsione a fine mese</b>: spesa media al giorno per i giorni che restano, più le spese fisse ancora da pagare. È una stima, non una cifra certa, e compare solo nel mese in corso.</p><p>Il grafico <b>Spese ultimi 7 giorni</b> si trascina con il dito: verso destra vai indietro, verso sinistra torni avanti. Il titolo diventa \"Dal ... al ...\". Tocca una barra per vedere quanto hai speso quel giorno. La data di oggi è gialla.</p>');
  sez('19. Impostazioni e profilo','<p>Dal menu apri <b>Impostazioni</b>. Nel <b>Profilo</b> scrivi il tuo nome e scegli una foto: il saluto e il riquadro della Home li usano. Sono inclusi nel backup e, se hai l\'account collegato, vanno online cifrati.</p><p>Per la foto <b>tocca il cerchio</b>: compare <b>modifica</b>; toccalo di nuovo per scegliere dalla galleria, oppure tocca il <b>cestino</b> per toglierla (resta l\'iniziale del nome). Un tocco fuori annulla.</p><p>Il <b>pallino</b> in basso a destra è il tuo stato: toccalo per scegliere Online, Assente, Non disturbare o Invisibile. È grigio se non sei collegato all\'account o sei senza rete.</p><p><b>Tema</b>: ☀️ sempre chiaro, 🕐 orario (chiaro di giorno, scuro dalle 19 alle 7), 🌙 sempre scuro. <b>Vibrazione</b>: accende o spegne il tocco leggero quando salvi una voce o sblocchi l\'app.</p>');
  sez('20. Azioni e valuta','<p>Nella pagina <b>Investimenti e pensione</b> ogni investimento (per esempio Morgan Stanley o BlackRock) ha i suoi movimenti. Dentro ognuno scegli con i pulsanti <b>€ Euro</b> o <b>$ Dollari</b> in che valuta scrivi il <b>valore quota di oggi</b>: in dollari viene convertito con il cambio del giorno, in euro non c\'è conversione. I prezzi dentro le righe dei movimenti restano in euro.</p><p>Ogni movimento che aggiungi crea anche la voce in Home (categoria Investimenti). Per i movimenti vecchi compare il link <b>Mostra in Home i movimenti non ancora collegati</b>: attenzione, il saldo del conto scende della loro somma.</p>');
  sez('21. Fondo pensione, TFR ed Extra','<p>La pagina del fondo pensione ha tre tipi di movimento: <b>Uscita dal conto</b> (i soldi escono dal conto e contano nelle spese del mese), <b>Extra</b> (funziona come l\'uscita dal conto ma è una voce a parte) e <b>TFR</b> (arriva dall\'azienda, non esce dal conto e non conta nelle entrate del mese né nel saldo: aumenta solo il fondo pensione).</p>');
  sez('22. Account, codice di conferma e frase segreta','<p>L\'<b>Account</b> è la prima scheda delle Impostazioni. Serve per avere i dati anche su altri dispositivi: partono <b>cifrati dal telefono</b>, sul server arriva solo testo illeggibile.</p><p><b>Accedi</b> se l\'account esiste già (email e password). <b>Crea account</b> solo la prima volta: la password deve avere almeno 8 caratteri, una maiuscola, una minuscola, un numero e un segno speciale; ogni regola diventa verde quando è rispettata. L\'occhio mostra o nasconde quello che scrivi.</p><p>Dopo <b>Crea account</b> arriva un\'email con un <b>codice di 6 cifre</b> (o un link): scrivilo nelle 6 caselle, oppure apri il link da questo telefono. Il mittente è <b>Gestionale</b> (gestionale.app.26@gmail.com): guarda anche nello spam.</p><p><b>Se compare "Codice di conferma inviato" ma l\'email non arriva</b>, di solito l\'account è <b>già confermato</b> da prima: Supabase non manda un secondo codice. Chiudi il riquadro con la X, tocca <b>Cambia email</b>, poi la linguetta <b>Accedi</b> ed entra con email e password. Se invece l\'account è nuovo, aspetta qualche minuto e usa <b>Rimanda il codice</b>.</p><p>Al primo accesso scegli la <b>frase segreta</b> (almeno 4 parole): è la chiave che cifra i dati. <b>Scrivila in un posto sicuro</b>: se la perdi, i dati online non si recuperano (restano quelli sul telefono e i backup). Sugli altri dispositivi ti verrà chiesta la stessa frase.</p><p>Da collegato la scheda diventa una riga con pallino, email e ultima sincronizzazione: toccala per <b>Sincronizza ora</b>, per attivare il codice di Google Authenticator o per <b>Esci</b>. Uscendo i dati restano sul telefono.</p>');
})();

var sc=document.createElement('script');sc.async=false;sc.src='conti.js?v=2';document.body.appendChild(sc);
aggSaluti();
ricalcolaTema();
document.addEventListener('visibilitychange',function(){if(!document.hidden)ricalcolaTema();});
setInterval(ricalcolaTema,60000);
disegna();
})();
