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
cs.textContent='#amici .amRiga{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 0;border-bottom:1px solid var(--bordo)}#amici .amRiga:last-child{border-bottom:0}'+
'#amici .amAv{position:relative;flex:none;width:40px;height:40px;border-radius:50%;background:rgba(120,160,140,.16);display:flex;align-items:center;justify-content:center;font-weight:500;font-size:16px;color:var(--testo)}'+
'#amici .amAv i{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;border:2px solid var(--sup,#161a18);box-sizing:border-box}'+
'#amici .amTx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#amici .amTx b{font-weight:500;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#amici .amTx small{color:var(--sub);font-size:13px;font-variant-numeric:tabular-nums}'+
'#amici .amIc,#syTagBox .amIc{flex:none;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0;transition:background-color .15s,color .15s}'+
'#amici .amIc:active,#syTagBox .amIc:active{transform:scale(.96)}#amici .amIc.si{color:var(--verde,#3ccf7e)}#amici .amIc svg,#syTagBox .amIc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}'+
'#amici .amB{flex:none;border:0;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:500;background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c)}#amici .amB.q{background:transparent;color:var(--sub);font-weight:400;padding:8px}'+
'#amici .amSez{font-size:13px;color:var(--sub);margin:20px 0 4px}#amici .amSez:first-child{margin-top:0}'+
'#amici .amCerca{position:relative;display:flex}#amici .amCerca svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:18px;height:18px;fill:none;stroke:var(--sub);stroke-width:1.5;stroke-linecap:round;pointer-events:none}'+
'#amici .amTop{margin:8px 12px 12px}#amici .amTop .amMsg{padding:0 4px}#amici .amTop .amTrov{margin-top:8px;padding:0 14px;border:1px solid var(--bordo);border-radius:14px;background:var(--card)}'+
'#amici .amCerca input::-webkit-search-cancel-button{-webkit-appearance:none;display:none}#amici .amCerca input:focus{outline:none;border-color:var(--acc,#3ccf7e)}#amici .amCerca .amIc{position:absolute;right:4px;top:4px}#amici .amCerca .amIc[hidden]{display:none}'+
'#amici .amN{margin-left:6px;color:var(--sub);opacity:.7;font-variant-numeric:tabular-nums}'+
'#amici .amCerca input{flex:1;min-width:0;box-sizing:border-box;height:44px;padding:0 44px 0 40px;border-radius:12px;border:1px solid var(--bordo);background:var(--input);color:var(--testo);font-size:16px}'+
'#amici .amMsg{font-size:13px;margin-top:8px}#amici .amMsg:empty{display:none}#amici .amMsg.eNo{color:var(--rosso,#e5534b)}#amici .amMsg.eSi{color:var(--sub)}#amici .amVuoto{color:var(--sub);font-size:14px;padding:12px 0 4px}'+
'#amici .amSr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'+
'#syTagBox{margin-top:8px}#syTagBox .tagR{display:flex;align-items:center;gap:4px;height:36px;border:1px solid var(--bordo);border-radius:10px;padding:0 4px 0 12px;background:var(--input)}'+
'#syTagBox .tagR span{color:var(--sub);font-size:15px}#syTagBox input{flex:1;min-width:0;border:0;background:transparent;color:var(--testo);font-size:15px;padding:0;outline:none}'+
'#syTagBox .amIc{width:28px;height:28px;color:var(--verde,#3ccf7e)}#syTagBox .tagN{font-size:12px;color:var(--sub);margin-top:4px}#syTagBox .tagN.eNo{color:var(--rosso,#e5534b)}';
document.head.appendChild(cs);
var IC={cerca:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',si:'<path d="M20 6 9 17l-5-5"/>',no:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',togli:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 11h-6"/>'};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}
var COL={on:'#3ccf7e',via:'#f2b33d',dnd:'#ef5350',off:'#8a8f8c'},NOMI={on:'Online',via:'Assente',dnd:'Non disturbare',off:'Non in linea'};

var sec=document.createElement('section');sec.className='pagina';sec.id='amici';
sec.innerHTML='<div class="card" id="amTag"></div><div class="card" id="amCard"></div>';
var hm=document.getElementById('home');if(hm&&hm.parentNode)hm.parentNode.appendChild(sec);
var menu=document.getElementById('menu');
if(menu){var it=document.createElement('div');it.setAttribute('onclick',"vai('amici')");it.className='conIc';
  it.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Amici';
  var imp=[].slice.call(menu.children).filter(function(c){return c.textContent.indexOf('Impostazioni')>=0||c.textContent.indexOf('Guida')>=0;})[0];
  if(imp)menu.insertBefore(it,imp);else menu.appendChild(it);}

var st={io:null,elenco:[],trovato:null,msg:'',tipo:'',occ:false,caricato:false};
function iniz(n,t){var s=String(n||t||'?').trim();return esc(s.charAt(0).toUpperCase());}
function riga(p,azioni){
  var amico=p.relazione==='amico',stn=NOMI[p.stato]||NOMI.off;
  return '<div class="amRiga"'+(amico?' title="'+stn+'"':'')+'><div class="amAv">'+iniz(p.nome,p.tag)+(amico?'<i style="background:'+(COL[p.stato]||COL.off)+'"></i>':'')+'</div>'+
    '<div class="amTx"><b>'+esc(p.nome||p.tag)+'</b><small>#'+esc(p.tag)+(amico?'<span class="amSr"> · '+stn+'</span>':'')+'</small></div>'+azioni+'</div>';
}
function bt(az,u,t){return '<button class="amB" data-az="'+az+'" data-u="'+esc(u)+'">'+t+'</button>';}
function btq(az,u,t){return '<button class="amB q" data-az="'+az+'" data-u="'+esc(u)+'">'+t+'</button>';}
function ic(az,u,n,etichetta,cl){return '<button class="amIc '+(cl||'')+'" data-az="'+az+'" data-u="'+esc(u)+'" aria-label="'+etichetta+'" title="'+etichetta+'">'+svg(n)+'</button>';}
function msg(t,tipo){st.msg=t||'';st.tipo=tipo||'';}
function disegna(){
  var tg=document.getElementById('amTag'),cd=document.getElementById('amCard');if(!tg||!cd)return;
  disegnaTag();
  tg.className='card';if(!sess()){tg.innerHTML='<div class="amVuoto">Accedi per usare gli amici</div>';cd.style.display='none';return;}
  tg.className='card';if(!st.caricato){tg.innerHTML='<div class="amVuoto">Caricamento…</div>';cd.style.display='none';return;}
  if(!st.io){tg.className='card';
    tg.innerHTML='<div class="amVuoto" style="padding-top:0">Per farti trovare scegli il tuo #tag</div><button class="amB" data-az="vaiTag" style="margin-top:12px">Scegli il tag</button>';
    cd.style.display='none';collega();return;}
  tg.className='amTop';
  tg.innerHTML='<div class="amCerca">'+svg('cerca')+'<input id="amCercaIn" type="search" placeholder="#tag di un amico" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21" aria-label="Cerca un amico per tag">'+'<button class="amIc" id="amSvuota" aria-label="Svuota" title="Svuota"'+(st.cercato?'':' hidden')+'>'+svg('x')+'</button>'+'</div>'+
    (st.trovato?'<div class="amTrov">'+riga(st.trovato,bt('chiedi',st.trovato.utente,'Aggiungi'))+'</div>':'')+
    '<div class="amMsg '+st.tipo+'">'+esc(st.msg)+'</div>';
  var ric=st.elenco.filter(function(p){return p.relazione==='ricevuta';}),inv=st.elenco.filter(function(p){return p.relazione==='inviata';}),am=st.elenco.filter(function(p){return p.relazione==='amico';});
  var h='';
  if(ric.length)h+='<div class="amSez">Richieste<span class="amN">'+ric.length+'</span></div>'+ric.map(function(p){return riga(p,ic('accetta',p.utente,'si','Accetta','si')+ic('rifiuta',p.utente,'no','Rifiuta'));}).join('');
  if(inv.length)h+='<div class="amSez">In attesa<span class="amN">'+inv.length+'</span></div>'+inv.map(function(p){return riga(p,btq('annulla',p.utente,'Annulla'));}).join('');
  h+='<div class="amSez">Amici'+(am.length?'<span class="amN">'+am.length+'</span>':'')+'</div>'+(am.length?am.map(function(p){return riga(p,ic('togli',p.utente,'togli','Togli dagli amici'));}).join(''):'<div class="amVuoto">Nessuno, per ora</div>');
  cd.innerHTML=h;cd.style.display='';
  collega();
}
function disegnaTag(){
  var ps=document.getElementById('pfStato');if(!ps)return;
  var box=document.getElementById('syTagBox');
  if(!sess()||!st.caricato){if(box)box.style.display='none';return;}
  if(!box){box=document.createElement('div');box.id='syTagBox';ps.parentNode.insertBefore(box,ps);
    box.innerHTML='<label class="tagR"><span>#</span><input id="syTagIn" placeholder="il-tuo-tag" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" enterkeyhint="done" aria-label="Il tuo tag"><button class="amIc" id="syTagOk" aria-label="Salva il tag" title="Salva il tag" hidden>'+svg('si')+'</button></label><div class="tagN" id="syTagN"></div>';
    var inp=box.querySelector('input'),ok=box.querySelector('#syTagOk');
    var agg=function(){var v=inp.value.trim().toLowerCase().replace(/^#/,'');ok.hidden=!v||(st.io&&v===st.io.tag);};
    inp.oninput=function(){st.tagMsg='';st.tagErr=false;document.getElementById('syTagN').className='tagN';document.getElementById('syTagN').textContent='Visibile solo agli amici';agg();};
    var salva=function(){if(st.occ)return;st.occ=true;Promise.resolve(AZ.salvaTag()).then(function(){st.occ=false;if(st.io&&!st.tagErr)inp.value=st.io.tag;disegnaTag();disegna();});};
    ok.onclick=function(e){e.preventDefault();salva();};
    inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();salva();}};
    box.__agg=agg;}
  box.style.display='';
  var inp=box.querySelector('input');if(document.activeElement!==inp)inp.value=st.io?st.io.tag:'';
  var n=box.querySelector('#syTagN');n.textContent=st.tagMsg||(st.io?'Visibile solo agli amici':'Scegli un #tag per farti trovare dagli amici');n.className='tagN'+(st.tagErr?' eNo':'');
  box.__agg();
}
function occupato(fn){return function(){if(st.occ)return;st.occ=true;var b=this;b.disabled=true;
  Promise.resolve().then(fn.bind(b)).then(function(){st.occ=false;disegna();},function(e){st.occ=false;msg(e&&e.message||String(e),'eNo');disegna();});};}
function collega(){
  var root=document.getElementById('amici');
  root.querySelectorAll('button[data-az]').forEach(function(b){b.onclick=occupato(function(){var az=b.getAttribute('data-az'),u=b.getAttribute('data-u');return AZ[az](u);});});
  var sv=document.getElementById('amSvuota');if(sv)sv.onclick=function(){st.cercato='';st.trovato=null;msg('');disegna();var c=document.getElementById('amCercaIn');if(c)c.focus();};
  var ci=document.getElementById('amCercaIn');if(ci){ci.value=st.cercato||'';ci.oninput=function(){st.cercato=ci.value;if(sv)sv.hidden=!ci.value;clearTimeout(st.tc);var v=ci.value.trim().toLowerCase().replace(/^#/,'');if(st.trovato&&st.trovato.tag!==v){st.trovato=null;}if(TAG_OK.test(v))st.tc=setTimeout(function(){if(st.occ)return;st.occ=true;Promise.resolve(AZ.cerca()).then(function(){st.occ=false;disegna();var c=document.getElementById('amCercaIn');if(c){c.focus();c.setSelectionRange(c.value.length,c.value.length);}},function(er){st.occ=false;msg(er.message,'eNo');disegna();});},700);};ci.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();if(st.occ)return;st.occ=true;Promise.resolve(AZ.cerca()).then(function(){st.occ=false;disegna();var c=document.getElementById('amCercaIn');if(c)c.focus();},function(er){st.occ=false;msg(er.message,'eNo');disegna();});}};}
}
function pulisciNome(n){return String(n||'').replace(/[<>]/g,'').slice(0,24);}
var AZ={
  salvaTag:function(){var el=document.getElementById('syTagIn');var v=(el&&el.value||'').trim().toLowerCase().replace(/^#/,'');
    if(!TAG_OK.test(v)){st.tagMsg='Da 3 a 20 caratteri: lettere minuscole, numeri, punto e _';st.tagErr=true;return;}
    if(st.io&&v===st.io.tag)return;
    var p=mioProf(),q=st.io?api('/rest/v1/profili?utente=eq.'+encodeURIComponent(st.io.utente),{method:'PATCH',headers:{Prefer:'return=representation'},body:{tag:v}})
      :api('/rest/v1/profili',{method:'POST',headers:{Prefer:'return=representation'},body:{tag:v,nome:pulisciNome(p.nome),stato:p.stato||'on'}});
    return q.then(function(r){st.io=r&&r[0]||st.io;st.tagMsg='Salvato';st.tagErr=false;clearTimeout(st.tS);st.tS=setTimeout(function(){if(st.tagMsg==='Salvato'){st.tagMsg='';disegnaTag();}},2500);return carica();},function(e){st.tagMsg=e.message;st.tagErr=true;});},
  vaiTag:function(){vai('impostazioni');setTimeout(function(){var e=document.getElementById('syTagIn');if(e){e.scrollIntoView({block:'center'});e.focus();}},250);},
  cerca:function(){var v=(document.getElementById('amCercaIn').value||'').trim().toLowerCase().replace(/^#/,'');st.cercato=v;st.trovato=null;
    if(!TAG_OK.test(v)){msg('Scrivi il tag completo','eNo');return;}
    if(v===st.io.tag){msg('È il tuo tag','eSi');return;}
    var gia=st.elenco.filter(function(p){return p.tag===v;})[0];if(gia){msg(gia.relazione==='amico'?'È già tuo amico':'Richiesta già presente','eSi');return;}
    return api('/rest/v1/rpc/cerca_tag',{method:'POST',body:{t:v}}).then(function(r){if(r&&r[0]){st.trovato=r[0];msg('');}else msg('Nessuno con questo tag','eNo');});},
  chiedi:function(u){return api('/rest/v1/amicizie',{method:'POST',headers:{Prefer:'return=minimal'},body:{a:u}}).then(function(){st.trovato=null;st.cercato='';msg('Richiesta inviata','eSi');return carica();});},
  annulla:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(st.io.utente)+'&a=eq.'+encodeURIComponent(u),{method:'DELETE'}).then(function(){msg('');return carica();});},
  accetta:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(u)+'&a=eq.'+encodeURIComponent(st.io.utente),{method:'PATCH',headers:{Prefer:'return=representation'},body:{stato:'ok'}}).then(function(r){if(!r||!r.length)throw new Error('Richiesta non più valida');msg('');return carica();});},
  rifiuta:function(u){return api('/rest/v1/amicizie?da=eq.'+encodeURIComponent(u)+'&a=eq.'+encodeURIComponent(st.io.utente),{method:'DELETE'}).then(function(){msg('');return carica();});},
  togli:function(u){var p=st.elenco.filter(function(x){return x.utente===u;})[0];if(!confirm('Togliere '+(p?(p.nome||p.tag):'questo amico')+' dagli amici?'))return;
    var me=encodeURIComponent(st.io.utente),lui=encodeURIComponent(u);
    return api('/rest/v1/amicizie?or=(and(da.eq.'+me+',a.eq.'+lui+'),and(da.eq.'+lui+',a.eq.'+me+'))',{method:'DELETE'}).then(function(){msg('');return carica();});}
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
window.vai=function(p){oVai.apply(this,arguments);if(p==='impostazioni')disegnaTag();if(p==='amici'){var t=document.getElementById('titolo');if(t)t.textContent='Amici';msg('');st.trovato=null;disegna();carica();}};
/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>24. Amici</summary><div><p>In <b>Impostazioni</b>, sotto il nome, scegli il tuo <b>#tag</b>: da 3 a 20 caratteri, lettere minuscole, numeri, punto e trattino basso. Lo vedono solo gli amici, la tua email resta privata.</p><p>Nella pagina <b>Amici</b> scrivi il tag completo di qualcuno e tocca <b>Aggiungi</b>. Finché non accetta la trovi sotto <b>In attesa</b>, con <b>Annulla</b>. Le richieste che ricevi stanno sotto <b>Richieste</b>: ✓ per accettare, ✕ per rifiutare.</p><p>Gli amici vedono solo <b>tag, nome e pallino</b>: mai spese, conti o investimenti. Verde online, giallo assente, rosso non disturbare, grigio non in linea (anche con Invisibile o con l\'app chiusa da più di 5 minuti). L\'icona accanto a un amico lo toglie dagli amici, per tutti e due.</p></div></details>');
})();
carica().then(function(){battito(true);});
window.__amici={stato:function(){return {io:st.io,elenco:st.elenco};}};
/* conti condivisi, Numeri e barra in basso: si caricano dopo gli amici */
(function(){['condivisi.js?v=4','numeri.js?v=3','barra.js?v=4','controllo.js?v=1','investimenti.js?v=1','tema.js?v=1'].forEach(function(f){var s=document.createElement('script');s.async=false;/* async=false: cosi' partono in ordine, prima condivisi.js (che crea le chiavi), poi numeri.js, barra.js e controllo.js */
  s.src=f;document.body.appendChild(s);});})();
})();
