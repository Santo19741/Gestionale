/* AMICI: il tuo #tag, ricerca per tag esatto, richieste (invia, annulla, accetta, rifiuta), elenco con pallino di stato.
   Gli amici vedono solo tag, nome e stato. Le regole stanno sul server (Supabase): qui c'e' solo l'aspetto. */
(function(){
var URLS='https://vjwyzemxnayvobjffypo.supabase.co',CHIAVE_PUB='sb_publishable_lyp3JHvia3lIBfPivMBWpw_xGoATZiN',LS=localStorage;
var TAG_OK=/^[a-z0-9][a-z0-9._]{2,19}$/;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function sess(){try{return JSON.parse(LS.getItem('syncSessione')||'null');}catch(e){return null;}}
function mioProf(){try{return JSON.parse(LS.getItem('profilo')||'{}')||{};}catch(e){return {};}}
/* il token lo rinnova sync.js (un solo rinnovo alla volta): se e' scaduto gli chiedo di sincronizzare e lo rileggo */
function token(){
  var s=sess();if(!s||!s.at)return Promise.reject(new Error('Fai prima l\'accesso.'));
  if(Date.now()<s.exp)return Promise.resolve(s.at);
  var sy=window.__sync;return (sy?sy.sincronizza():Promise.resolve()).then(function(){var n=sess();if(!n||Date.now()>=n.exp)throw new Error('Sessione scaduta: accedi di nuovo.');return n.at;});
}
function api(path,o){o=o||{};
  return token().then(function(t){
    var h={apikey:CHIAVE_PUB,Authorization:'Bearer '+t,'Content-Type':'application/json'};for(var k in (o.headers||{}))h[k]=o.headers[k];
    return fetch(URLS+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined}).catch(function(){throw new Error('Nessuna connessione.');});
  }).then(function(r){return r.text().then(function(x){var j=null;try{j=x?JSON.parse(x):null;}catch(e){}
    if(!r.ok){var m=(j&&(j.message||j.msg))||('errore '+r.status);
      if(j&&j.code==='23505')m=/tag/.test(m)?'Questo tag e\' gia\' usato: scegline un altro.':'C\'e\' gia\' una richiesta tra voi due.';
      else if(j&&j.code==='23514')m='Valore non valido.';
      throw new Error(m);}
    return j;});});
}

/* ---------- aspetto ---------- */
var cs=document.createElement('style');
cs.textContent='#amici .amRiga{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bordo)}#amici .amRiga:last-child{border-bottom:0}'+
'#amici .amAv{position:relative;flex:none;width:38px;height:38px;border-radius:50%;background:rgba(120,160,140,.22);display:flex;align-items:center;justify-content:center;font-weight:600;color:var(--testo)}'+
'#amici .amAv i{position:absolute;right:-2px;bottom:-2px;width:12px;height:12px;border-radius:50%;border:2px solid var(--sup,#161a18)}'+
'#amici .amTx{flex:1;min-width:0}#amici .amTx b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#amici .amTx small{color:var(--sub);font-size:12px}'+
'#amici .amB{flex:none;border:1px solid var(--bordo);background:transparent;color:var(--testo);border-radius:10px;padding:7px 10px;font-size:13px}#amici .amB.pieno{background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c);border:0;font-weight:600}#amici .amB.rosso{color:var(--rosso,#e5534b)}'+
'#amici .amSez{font-size:12px;color:var(--sub);margin:14px 0 2px}#amici .amCerca{display:flex;gap:8px;margin-top:8px}#amici .amCerca input,#amici .amTagIn{flex:1;min-width:0;box-sizing:border-box;padding:11px 10px;border-radius:10px;border:1px solid var(--bordo);background:var(--input);color:var(--testo);font-size:16px}'+
'#amici .amMsg{font-size:13px;margin-top:8px;min-height:18px}#amici .amMsg.eNo{color:var(--rosso,#e5534b)}#amici .amMsg.eSi{color:var(--verde,#3ccf7e)}#amici .amVuoto{color:var(--sub);font-size:13px;padding:8px 0}';
document.head.appendChild(cs);
var COL={on:'#3ccf7e',via:'#f2b33d',dnd:'#ef5350',off:'#8a8f8c'},NOMI={on:'Online',via:'Assente',dnd:'Non disturbare',off:'Non in linea'};

var sec=document.createElement('section');sec.className='pagina';sec.id='amici';
sec.innerHTML='<div class="card" id="amTag"></div><div class="card" id="amCard"></div>';
var hm=document.getElementById('home');if(hm&&hm.parentNode)hm.parentNode.appendChild(sec);
var menu=document.getElementById('menu');
if(menu){var it=document.createElement('div');it.textContent='👥 Amici';it.setAttribute('onclick',"vai('amici')");
  var imp=[].slice.call(menu.children).filter(function(c){return c.textContent.indexOf('Impostazioni')>=0||c.textContent.indexOf('Guida')>=0;})[0];
  if(imp)menu.insertBefore(it,imp);else menu.appendChild(it);}

var st={io:null,elenco:[],trovato:null,msg:'',tipo:'',occ:false,caricato:false};
function iniz(n,t){var s=String(n||t||'?').trim();return esc(s.charAt(0).toUpperCase());}
function riga(p,azioni,sotto){
  return '<div class="amRiga"><div class="amAv">'+iniz(p.nome,p.tag)+(p.relazione==='amico'?'<i style="background:'+(COL[p.stato]||COL.off)+'"></i>':'')+'</div>'+
    '<div class="amTx"><b>'+esc(p.nome||p.tag)+'</b><small>#'+esc(p.tag)+(sotto?' · '+sotto:'')+'</small></div>'+azioni+'</div>';
}
function bt(az,u,t,cl){return '<button class="amB '+(cl||'')+'" data-az="'+az+'" data-u="'+esc(u)+'">'+t+'</button>';}
function msg(t,tipo){st.msg=t||'';st.tipo=tipo||'';}
function disegna(){
  var tg=document.getElementById('amTag'),cd=document.getElementById('amCard');if(!tg||!cd)return;
  var s=sess();
  if(!s){tg.innerHTML='<h4>Amici</h4><div class="amVuoto">Accedi al tuo account per usare gli amici.</div>';cd.style.display='none';return;}
  if(!st.caricato){tg.innerHTML='<h4>Amici</h4><div class="amVuoto">Caricamento…</div>';cd.style.display='none';return;}
  if(!st.io){
    tg.innerHTML='<h4>Scegli il tuo #tag</h4><div class="imSub">È il nome con cui gli amici ti trovano. Da 3 a 20 caratteri: lettere minuscole, numeri, punto e trattino basso.</div>'+
      '<div class="amCerca"><input class="amTagIn" id="amTagIn" placeholder="andrea26" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20">'+bt('salvaTag','','Salva','pieno')+'</div>'+
      '<div class="amMsg '+st.tipo+'">'+esc(st.msg)+'</div>';
    cd.style.display='none';collega();return;}
  tg.innerHTML='<h4>Amici</h4><div class="imSub">Il tuo tag: <b>#'+esc(st.io.tag)+'</b> · gli amici vedono solo tag, nome e stato.</div>'+
    '<div class="amCerca"><input id="amCercaIn" placeholder="#tag di un amico" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21">'+bt('cerca','','Cerca')+'</div>'+
    (st.trovato?riga(st.trovato,bt('chiedi',st.trovato.utente,'Invia richiesta','pieno')):'')+
    '<div class="amMsg '+st.tipo+'">'+esc(st.msg)+'</div>';
  var ric=st.elenco.filter(function(p){return p.relazione==='ricevuta';}),inv=st.elenco.filter(function(p){return p.relazione==='inviata';}),am=st.elenco.filter(function(p){return p.relazione==='amico';});
  var h='';
  if(ric.length)h+='<div class="amSez">Richieste ricevute</div>'+ric.map(function(p){return riga(p,bt('accetta',p.utente,'Accetta','pieno')+bt('rifiuta',p.utente,'Rifiuta'));}).join('');
  if(inv.length)h+='<div class="amSez">Richieste inviate</div>'+inv.map(function(p){return riga(p,bt('annulla',p.utente,'Annulla richiesta'),'in attesa');}).join('');
  h+='<div class="amSez">I tuoi amici</div>'+(am.length?am.map(function(p){return riga(p,bt('togli',p.utente,'Togli','rosso'),NOMI[p.stato]||NOMI.off);}).join(''):'<div class="amVuoto">Nessun amico ancora: cerca il #tag di qualcuno qui sopra.</div>');
  cd.innerHTML=h;cd.style.display='';
  collega();
}
function occupato(fn){return function(){if(st.occ)return;st.occ=true;var b=this;b.disabled=true;
  Promise.resolve().then(fn.bind(b)).then(function(){st.occ=false;disegna();},function(e){st.occ=false;msg(e&&e.message||String(e),'eNo');disegna();});};}
function collega(){
  var root=document.getElementById('amici');
  root.querySelectorAll('button[data-az]').forEach(function(b){b.onclick=occupato(function(){var az=b.getAttribute('data-az'),u=b.getAttribute('data-u');return AZ[az](u);});});
  var ti=document.getElementById('amTagIn');if(ti)ti.onkeydown=function(e){if(e.key==='Enter'){var b=document.querySelector('#amici [data-az=salvaTag]');if(b)b.click();}};
  var ci=document.getElementById('amCercaIn');if(ci){ci.value=st.cercato||'';ci.oninput=function(){st.cercato=ci.value;};ci.onkeydown=function(e){if(e.key==='Enter'){var b=document.querySelector('#amici [data-az=cerca]');if(b)b.click();}};}
}
function pulisciNome(n){return String(n||'').replace(/[<>]/g,'').slice(0,24);}
var AZ={
  salvaTag:function(){var v=(document.getElementById('amTagIn').value||'').trim().toLowerCase().replace(/^#/,'');
    if(!TAG_OK.test(v)){msg('Tag non valido: da 3 a 20 caratteri, solo lettere minuscole, numeri, punto e _ (inizia con lettera o numero).','eNo');return;}
    var p=mioProf();return api('/rest/v1/profili',{method:'POST',headers:{Prefer:'return=representation'},body:{tag:v,nome:pulisciNome(p.nome),stato:p.stato||'on'}}).then(function(r){st.io=r&&r[0];msg('Tag salvato.','eSi');return carica();});},
  cerca:function(){var v=(document.getElementById('amCercaIn').value||'').trim().toLowerCase().replace(/^#/,'');st.cercato=v;st.trovato=null;
    if(!TAG_OK.test(v)){msg('Scrivi il tag completo, per esempio marco.b','eNo');return;}
    if(v===st.io.tag){msg('Questo è il tuo tag.','eNo');return;}
    var gia=st.elenco.filter(function(p){return p.tag===v;})[0];if(gia){msg(gia.relazione==='amico'?'È già tuo amico.':'C\'è già una richiesta tra voi due: guarda qui sotto.','eNo');return;}
    return api('/rest/v1/rpc/cerca_tag',{method:'POST',body:{t:v}}).then(function(r){if(r&&r[0]){st.trovato=r[0];msg('');}else msg('Nessuno ha questo tag. Controlla di averlo scritto giusto.','eNo');});},
  chiedi:function(u){return api('/rest/v1/amicizie',{method:'POST',headers:{Prefer:'return=minimal'},body:{a:u}}).then(function(){st.trovato=null;st.cercato='';msg('Richiesta inviata.','eSi');return carica();});},
  annulla:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(st.io.utente)+'&a=eq.'+encodeURIComponent(u),{method:'DELETE'}).then(function(){msg('Richiesta annullata.','eSi');return carica();});},
  accetta:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(u)+'&a=eq.'+encodeURIComponent(st.io.utente),{method:'PATCH',headers:{Prefer:'return=representation'},body:{stato:'ok'}}).then(function(r){if(!r||!r.length)throw new Error('Richiesta non più valida.');msg('Ora siete amici.','eSi');return carica();});},
  rifiuta:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(u)+'&a=eq.'+encodeURIComponent(st.io.utente),{method:'DELETE'}).then(function(){msg('Richiesta rifiutata.','eSi');return carica();});},
  togli:function(u){var p=st.elenco.filter(function(x){return x.utente===u;})[0];if(!confirm('Togliere '+(p?(p.nome||p.tag):'questo amico')+' dagli amici? Non vedrete più lo stato l\'uno dell\'altro.'))return;
    var me=encodeURIComponent(st.io.utente),lui=encodeURIComponent(u);
    return api('/rest/v1/amicizie?or=(and(da.eq.'+me+',a.eq.'+lui+'),and(da.eq.'+lui+',a.eq.'+me+'))',{method:'DELETE'}).then(function(){msg('Amico tolto.','eSi');return carica();});}
};
function carica(){
  if(!sess()){st.caricato=true;disegna();return Promise.resolve();}
  return api('/rest/v1/profili?select=utente,tag,nome,stato').then(function(r){st.io=r&&r[0]||null;st.caricato=true;
    if(!st.io)return;return api('/rest/v1/rpc/amici_elenco',{method:'POST',body:{}}).then(function(e){st.elenco=Array.isArray(e)?e:[];});
  }).then(disegna,function(e){st.caricato=true;msg(e.message,'eNo');disegna();});
}
/* "ci sono": aggiorna nome e stato sul server; l'ora la mette il server. Ogni 2 minuti mentre l'app e' aperta */
var ultimoBattito=0;
function battito(forza){
  if(!st.io||!sess()||document.hidden||!navigator.onLine)return;
  if(!forza&&Date.now()-ultimoBattito<110000)return;ultimoBattito=Date.now();
  var p=mioProf(),stato={on:1,via:1,dnd:1,inv:1}[p.stato]?p.stato:'on';
  api('/rest/v1/profili?utente=eq.'+encodeURIComponent(st.io.utente),{method:'PATCH',headers:{Prefer:'return=minimal'},body:{nome:pulisciNome(p.nome),stato:stato}}).catch(function(){});
}
setInterval(function(){battito(false);if(pagina==='amici')carica();},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)battito(true);});
window.addEventListener('statoSync',function(){if(sess())carica().then(function(){battito(true);});else{st.io=null;st.elenco=[];st.caricato=true;disegna();}});
/* quando cambi stato o nome nel profilo, gli amici lo vedono subito */
var oSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k){var r=oSet.apply(this,arguments);if(this===LS&&k==='profilo')setTimeout(function(){battito(true);},500);return r;};

var oVai=window.vai;
window.vai=function(p){oVai.apply(this,arguments);if(p==='amici'){var t=document.getElementById('titolo');if(t)t.textContent='Amici';msg('');st.trovato=null;disegna();carica();}};
/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>21. Amici</summary><div><p>Dal menu apri <b>Amici</b>. La prima volta scegli il tuo <b>#tag</b>: da 3 a 20 caratteri, lettere minuscole, numeri, punto e trattino basso. È il nome con cui gli altri ti trovano: la tua email resta privata.</p><p>Per aggiungere qualcuno scrivi il suo tag <b>completo</b> e tocca <b>Cerca</b>, poi <b>Invia richiesta</b>. Finché non accetta puoi ritirarla con <b>Annulla richiesta</b>. Le richieste che ricevi le trovi in alto: <b>Accetta</b> o <b>Rifiuta</b>.</p><p>Gli amici vedono solo <b>tag, nome e pallino di stato</b>: mai le tue spese, i conti o gli investimenti. Il pallino è quello che scegli nel Profilo; con <b>Invisibile</b>, o se l\'app è chiusa da più di 5 minuti, risulti \"Non in linea\". <b>Togli</b> chiude l\'amicizia per tutti e due.</p></div></details>');
})();
carica().then(function(){battito(true);});
window.__amici={stato:function(){return {io:st.io,elenco:st.elenco};}};
})();
