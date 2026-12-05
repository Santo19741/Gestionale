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
'.pfFoto{cursor:pointer;flex:none;width:72px;height:72px;border-radius:50%;background:rgba(120,160,140,.25) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700}'+
'.pfBtn{padding:8px 12px;border-radius:10px;border:1px solid var(--bordo);background:transparent;color:var(--testo);font-size:13px}'+
'#hero{position:relative}#hrAv{position:absolute;top:14px;right:14px;width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.3)}'+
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
function prof(){try{return JSON.parse(LS.getItem('profilo')||'{}')||{};}catch(_){return {};}}
function nomeU(){return (prof().nome||'').trim()||'Andrea';}
function salvaProf(p){try{LS.setItem('profilo',JSON.stringify(p));}catch(_){alert('Foto troppo grande per la memoria del telefono');}}
function aggSaluti(){
  var b=document.getElementById('bkSub');
  if(b)b.textContent=b.textContent.replace(/ \S+$/,' '+nomeU());
}

/* pagina impostazioni */
var sec=document.createElement('section');sec.className='pagina';sec.id='impostazioni';
sec.innerHTML='<div class="card"><h4>Profilo</h4><div class="imRiga" style="justify-content:flex-start;gap:14px"><div class="pfFoto" id="pfFoto"></div><div style="flex:1;min-width:0"><input type="text" id="pfNome" maxlength="24" placeholder="Il tuo nome" style="width:100%;box-sizing:border-box;padding:10px;font-size:16px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)"><div class="imSub" id="pfHint" style="margin-top:6px"></div><div id="pfMenu" style="display:none;gap:8px;margin-top:8px"><button class="pfBtn" id="pfMod">Modifica</button><button class="pfBtn" id="pfDel" style="color:#ff8a7a">Elimina</button><button class="pfBtn" id="pfAnn">Annulla</button></div></div></div><input type="file" accept="image/*" id="pfFile" hidden><div class="imSub">Nome e foto restano solo su questo telefono.</div></div>'+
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
  f.style.backgroundImage=p.foto?'url('+p.foto+')':'';
  f.textContent=p.foto?'':'📷';document.getElementById('pfHint').textContent=p.foto?'Tocca la foto per modificarla o eliminarla':'Tocca il cerchio per aggiungere una foto';if(!p.foto)pfMenu(false);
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
  var p=prof();p.nome=this.value;salvaProf(p);aggSaluti();disegna();
});
function pfMenu(on){document.getElementById('pfMenu').style.display=on?'flex':'none';}
document.getElementById('pfFoto').addEventListener('click',function(){
  if(prof().foto){pfMenu(true);}else{document.getElementById('pfFile').click();}
});
document.getElementById('pfMod').addEventListener('click',function(){pfMenu(false);document.getElementById('pfFile').click();});
document.getElementById('pfAnn').addEventListener('click',function(){pfMenu(false);});
document.getElementById('pfDel').addEventListener('click',function(){var p=prof();delete p.foto;salvaProf(p);pfMenu(false);disegnaImp();disegna();});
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
  var h=document.getElementById('hrHi'),n=nomeU();
  if(h&&n!=='Andrea')h.textContent=h.textContent.replace(/ Andrea$/,' '+n);
  var hero=document.getElementById('hero'),p=prof(),av=document.getElementById('hrAv');
  if(hero){
    if(p.foto){if(!av){av=document.createElement('img');av.id='hrAv';av.alt='';hero.appendChild(av);}if(av.getAttribute('src')!==p.foto)av.src=p.foto;}
    else if(av)av.remove();
  }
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
  sez('16. Home: riquadro verde, previsione e grafico 7 giorni','<p>In alto trovi il riquadro con il saluto, <b>Ti rimane questo mese</b>, la barra di quanto hai speso rispetto a quanto hai incassato (verde, arancione sopra l\'80%, rossa sopra il 100%) e i totali di entrate, spese e accumulo.</p><p>In fondo c\'è la <b>Previsione a fine mese</b>: spesa media al giorno per i giorni che restano, più le spese fisse ancora da pagare. È una stima, non una cifra certa, e compare solo nel mese in corso.</p><p>Il grafico <b>Spese ultimi 7 giorni</b> si trascina con il dito: verso destra vai indietro, verso sinistra torni avanti. Il titolo diventa \"Dal ... al ...\". Tocca una barra per vedere quanto hai speso quel giorno. La data di oggi è gialla.</p>');
  sez('17. Impostazioni e profilo','<p>Dal menu apri <b>Impostazioni</b>. Nel <b>Profilo</b> scrivi il tuo nome e scegli una foto: il saluto e il riquadro della Home li usano. Nome e foto restano solo sul telefono ma sono inclusi nel backup.</p><p>Per la foto <b>tocca il cerchio</b>: se non c\'è ancora si apre la galleria; se c\'è già puoi scegliere <b>Modifica</b> o <b>Elimina</b>.</p><p><b>Tema</b>: ☀️ sempre chiaro, 🕐 orario (chiaro di giorno, scuro dalle 19 alle 7), 🌙 sempre scuro. <b>Vibrazione</b>: accende o spegne il tocco leggero quando salvi una voce o sblocchi l\'app.</p>');
  sez('18. Azioni e valuta','<p>Nella pagina <b>Investimenti e pensione</b> ogni investimento (per esempio Morgan Stanley o BlackRock) ha i suoi movimenti. Dentro ognuno scegli con i pulsanti <b>€ Euro</b> o <b>$ Dollari</b> in che valuta scrivi il <b>valore quota di oggi</b>: in dollari viene convertito con il cambio del giorno, in euro non c\'è conversione. I prezzi dentro le righe dei movimenti restano in euro.</p><p>Ogni movimento che aggiungi crea anche la voce in Home (categoria Investimenti). Per i movimenti vecchi compare il link <b>Mostra in Home i movimenti non ancora collegati</b>: attenzione, il saldo del conto scende della loro somma.</p>');
  sez('19. Fondo pensione, TFR ed Extra','<p>La pagina del fondo pensione ha tre tipi di movimento: <b>Uscita dal conto</b> (i soldi escono dal conto e contano nelle spese del mese), <b>Extra</b> (funziona come l\'uscita dal conto ma è una voce a parte) e <b>TFR</b> (arriva dall\'azienda, non esce dal conto e non conta nelle entrate del mese né nel saldo: aumenta solo il fondo pensione).</p>');
})();

var sc=document.createElement('script');sc.src='conti.js?v=1';document.body.appendChild(sc);
aggSaluti();
ricalcolaTema();
document.addEventListener('visibilitychange',function(){if(!document.hidden)ricalcolaTema();});
setInterval(ricalcolaTema,60000);
disegna();
})();
