/* Sicurezza (8 dicembre 2026): sblocco con volto o impronta.
   - card "Sicurezza" in Impostazioni con un interruttore (usa toggleBlocco di app.js: per accendere o spegnere serve volto, impronta o PIN);
   - "Richiedi di nuovo quando torni nell'app dopo": Subito / 1 minuto / 5 minuti / Mai (solo all'apertura);
   - il blocco vero resta quello di app.js (credBlocco, sblocca, #blocco). Questo file aggiunge solo il blocco al ritorno.
   La preferenza 'bloccoDopo' resta su questo telefono: non è nell'elenco SYNC di sync.js. */
(function(){
var LS=localStorage;
var SCELTE=[['0','Subito'],['1','1 minuto'],['5','5 minuti'],['a','Mai']];
function attivo(){return !!LS.getItem('credBlocco');}
/* chi aveva già il blocco prima di oggi resta com'era (solo all'apertura) */
function dopo(){var v=LS.getItem('bloccoDopo');return v==null?'a':v;}

var css=document.createElement('style');css.textContent=[
'#sicCard .sRiga{display:flex;align-items:center;gap:12px;padding:6px 0}',
'#sicCard .sTx{flex:1;min-width:0}',
'#sicCard .sTx b{display:block;font-weight:500;font-size:15px}',
'#sicCard .sTx small{display:block;color:var(--sub);font-size:13px;margin-top:2px;line-height:1.4}',
'#sicCard .sIco{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--sup2);color:var(--accento);flex:none}',
'#sicCard .sIco svg{margin:0!important}',
'#sicCard .sSw{position:relative;width:50px;height:30px;min-height:0;border-radius:15px;background:var(--sup2);border:1px solid var(--bordo);flex:none;transition:background .2s;padding:0;margin:0}',
'#sicCard .sSw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}',
'#sicCard .sSw.on{background:var(--accento);border-color:transparent}#sicCard .sSw.on::after{transform:translateX(20px)}',
'#sicCard .sSw:disabled{opacity:.5}',
'#sicCard .sDopo{margin-top:10px;padding-top:12px;border-top:1px solid var(--bordo)}',
'#sicCard .sDopo h5{margin:0 0 8px;font-size:13px;font-weight:500;color:var(--sub)}',
'#sicCard .sSeg{display:flex;gap:2px;padding:3px;border-radius:12px;background:var(--sup2)}',
'#sicCard .sSeg button{flex:1;border:0;border-radius:9px;padding:8px 2px;margin:0;min-height:0;background:transparent;color:var(--sub);font-size:13px;white-space:nowrap}',
'#sicCard .sSeg button.on{background:var(--sup);color:var(--testo);box-shadow:0 1px 2px rgba(0,0,0,.18)}',
'#sicCard .sNota{font-size:12px;color:var(--muto);margin-top:10px;line-height:1.45}',
'#sicCard .sMsg{font-size:13px;margin-top:8px}'
].join('\n');document.head.appendChild(css);

var VOLTO='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9v4h-1M9.5 15.5s1 1 2.5 1 2.5-1 2.5-1"/></svg>';
var msg='',msgOk=true,occupato=false;

/* ---------- card in Impostazioni ---------- */
function disegnaSic(){
  var c=document.getElementById('sicCard');if(!c)return;
  var on=attivo(),d=dopo();
  c.innerHTML='<h4>Sicurezza</h4><div class="sRiga"><span class="sIco">'+VOLTO+'</span><span class="sTx"><b>Sblocco con volto o impronta</b><small>'+(on?'Attivo: per aprire l\'app serve il volto, l\'impronta o il PIN del telefono.':'Spento: l\'app si apre senza chiedere niente.')+'</small></span><button class="sSw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Sblocco con volto o impronta"'+(occupato?' disabled':'')+'></button></div>'+
    (on?'<div class="sDopo"><h5>Richiedi di nuovo quando torni nell\'app dopo</h5><div class="sSeg">'+SCELTE.map(function(s){return '<button data-k="'+s[0]+'" class="'+(d===s[0]?'on':'')+'">'+s[1]+'</button>';}).join('')+'</div></div>':'')+
    '<div class="sNota">Usa lo sblocco del telefono: volto, impronta o, se non vanno, il PIN. I dati online restano protetti dalla frase segreta, come prima.</div>'+
    (msg?'<div class="sMsg" style="color:'+(msgOk?'var(--verde)':'var(--rosso)')+'">'+esc(msg)+'</div>':'');
  c.querySelector('.sSw').onclick=cambia;
  c.querySelectorAll('.sSeg button').forEach(function(b){b.onclick=function(){LS.setItem('bloccoDopo',b.getAttribute('data-k'));msg='';disegnaSic();};});
}
async function cambia(){
  if(occupato||typeof toggleBlocco!=='function')return;
  var prima=attivo();occupato=true;msg='';disegnaSic();
  try{await toggleBlocco();}catch(e){}
  occupato=false;
  var ora=attivo(),st=document.getElementById('bkStato');
  if(ora&&!prima&&LS.getItem('bloccoDopo')==null)LS.setItem('bloccoDopo','1');
  if(!ora)LS.removeItem('bloccoDopo');
  msg=st?st.textContent:'';msgOk=ora!==prima;
  if(ora!==prima)msg=ora?'Sblocco attivato.':'Sblocco spento.';
  disegnaSic();
}
(function aspetta(n){
  var imp=document.getElementById('impostazioni');
  if(!imp){if(n<80)setTimeout(function(){aspetta(n+1);},100);return;}
  if(document.getElementById('sicCard'))return;
  var c=document.createElement('div');c.className='card';c.id='sicCard';
  var primo=imp.querySelector('.card');imp.insertBefore(c,primo||null);
  disegnaSic();
})(0);
/* la card si aggiorna anche se il blocco cambia da Backup o dal benvenuto */
if(typeof aggiornaBloccoUI==='function'){var oAgg=aggiornaBloccoUI;window.aggiornaBloccoUI=function(){var r=oAgg.apply(this,arguments);try{disegnaSic();}catch(e){}return r;};}

/* ---------- blocco al ritorno nell'app ---------- */
var via=0,inSblocco=false,fineSblocco=0;
/* la finestra di volto/impronta di Android può nascondere la pagina: quei momenti non contano */
if(typeof sbloccaWebAuthn==='function'){var oSw=sbloccaWebAuthn;window.sbloccaWebAuthn=async function(){inSblocco=true;try{return await oSw.apply(this,arguments);}finally{inSblocco=false;fineSblocco=Date.now();}};}
if(typeof toggleBlocco==='function'){var oTg=window.toggleBlocco;window.toggleBlocco=async function(){inSblocco=true;try{return await oTg.apply(this,arguments);}finally{inSblocco=false;fineSblocco=Date.now();}};}
document.addEventListener('visibilitychange',function(){
  if(document.hidden){if(!inSblocco&&Date.now()-fineSblocco>2000)via=Date.now();return;}
  var t=via;via=0;
  if(!t||!attivo()||inSblocco)return;
  var d=dopo();if(d==='a')return;
  if(Date.now()-t<(+d)*60000)return;
  var b=document.getElementById('blocco');if(!b||b.classList.contains('on'))return;
  if(typeof bkSaluto==='function')bkSaluto();
  b.classList.remove('apre');b.classList.add('on');
  if(typeof sblocca==='function')sblocca();
});
})();
