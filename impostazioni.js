/* IMPOSTAZIONI: tema (chiaro, orario, scuro), vibrazione, ricerca avanzata, previsione di fine mese */
(function(){
var LS=localStorage;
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

/* pagina impostazioni */
var sec=document.createElement('section');sec.className='pagina';sec.id='impostazioni';
sec.innerHTML='<div class="card"><h4>Tema</h4><div class="seg3" id="imTema">'+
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
  if(attivi()&&q.value.trim()===''&&q.value.indexOf('​')<0)q.value='​';
  if(!attivi()&&q.value==='​')q.value='';
  disegna();
}
var oCor=window.corrisponde;
window.corrisponde=function(v,q){
  q=String(q).replace(/​/g,'');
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
};

ricalcolaTema();
document.addEventListener('visibilitychange',function(){if(!document.hidden)ricalcolaTema();});
setInterval(ricalcolaTema,60000);
disegna();
})();
