/* Sincronizzazione online (Supabase) con cifratura sul telefono.
   - Accesso: email + password, conferma via email, codice a 6 cifre (MFA) facoltativo.
   - Cifratura: frase segreta -> chiave AES-GCM 256 (PBKDF2, 600.000 giri). Sul server arriva solo testo illeggibile.
   - Il telefono resta la "casa" dei dati: senza rete o senza accesso l'app funziona come prima. */
(function(){
var URLS='https://vjwyzemxnayvobjffypo.supabase.co';
var CHIAVE_PUB='sb_publishable_lyp3JHvia3lIBfPivMBWpw_xGoATZiN';
/* cosa va online: solo i dati, non le preferenze di questo telefono (tema, blocco con impronta...) */
var SYNC=['voci','categorie','fisse','accu','conto','conti','iconeUtente','azioniFondi','azioniCambio','pensione','profilo','colori'];
var GIRI=600000;
var LS=localStorage;
function leggi(k){try{return JSON.parse(LS.getItem(k)||'null');}catch(e){return null;}}
function scrivi(k,v){LS.setItem(k,JSON.stringify(v));}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

/* ---------- base64 e impronta veloce ---------- */
function b64(u8){var s='';for(var i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s);}
function deb64(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function impronta(s){var h1=0xdeadbeef,h2=0x41c6ce57;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (h2>>>0).toString(36)+(h1>>>0).toString(36)+':'+s.length;}

/* ---------- archivio del telefono (IndexedDB) per la chiave e le copie di sicurezza ---------- */
function idb(){return new Promise(function(ok,ko){var r=indexedDB.open('gestionale-sync',1);r.onupgradeneeded=function(){r.result.createObjectStore('k');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){ko(r.error);};});}
function idbPut(k,v){return idb().then(function(db){return new Promise(function(ok,ko){var t=db.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=function(){ok();};t.onerror=function(){ko(t.error);};});});}
function idbGet(k){return idb().then(function(db){return new Promise(function(ok,ko){var t=db.transaction('k','readonly'),q=t.objectStore('k').get(k);q.onsuccess=function(){ok(q.result);};q.onerror=function(){ko(q.error);};});});}
function idbDel(k){return idb().then(function(db){return new Promise(function(ok){var t=db.transaction('k','readwrite');t.objectStore('k').delete(k);t.oncomplete=function(){ok();};t.onerror=function(){ok();};});});}

/* ---------- cifratura ---------- */
var CK=null;/* chiave AES in memoria, non esportabile */
function deriva(frase,sale){
  return crypto.subtle.importKey('raw',new TextEncoder().encode(frase),'PBKDF2',false,['deriveKey']).then(function(base){
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:sale,iterations:GIRI,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);});
}
function cifra(testo,k){var iv=crypto.getRandomValues(new Uint8Array(12));
  return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k||CK,new TextEncoder().encode(testo)).then(function(ct){var u=new Uint8Array(12+ct.byteLength);u.set(iv,0);u.set(new Uint8Array(ct),12);return b64(u);});}
function decifra(t,k){var u=deb64(t);return crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k||CK,u.subarray(12)).then(function(p){return new TextDecoder().decode(p);});}

/* ---------- dialogo con Supabase ---------- */
var S=leggi('syncSessione');
function salvaSess(j){S={at:j.access_token,rt:j.refresh_token,exp:Date.now()+((j.expires_in||3600)-60)*1000,uid:(j.user&&j.user.id)||(S&&S.uid),email:(j.user&&j.user.email)||(S&&S.email)};scrivi('syncSessione',S);}
function api(path,o){
  o=o||{};var h={'apikey':CHIAVE_PUB,'Content-Type':'application/json'};
  for(var x in (o.headers||{}))h[x]=o.headers[x];
  if(o.auth!==false&&S&&S.at)h.Authorization='Bearer '+S.at;
  return fetch(URLS+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined}).catch(function(){throw new Error('Nessuna connessione: riprovo appena torna internet.');}).then(function(r){
    return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null;}catch(e){}
      if(!r.ok){var cod=j&&(j.error_code||j.code);
        /* sessione chiusa dal server (password cambiata, uscita da un altro dispositivo...): la dimentico e si rientra */
        if(o.auth!==false&&S&&(cod==='session_not_found'||cod==='bad_jwt'||r.status===401)){S=null;LS.removeItem('syncSessione');CK=null;st.serveCodice=st.serveFrase=false;j={error_code:'refresh_token_not_found'};}
        var e=new Error(traduci((j&&(j.msg||j.message||j.error_description||j.error))||('errore '+r.status),j&&(j.error_code||j.code)));e.status=r.status;e.code=j&&(j.error_code||j.code);throw e;}
      return j;});});
}
function traduci(m,c){
  var t={email_not_confirmed:'Email non ancora confermata: apri il link che ti è arrivato.',invalid_credentials:'Email o password sbagliate.',user_already_exists:'Esiste già un account con questa email.',
    signup_disabled:'Le registrazioni sono chiuse.',over_email_send_rate_limit:'Troppe email in poco tempo: riprova tra un\'ora.',email_address_not_authorized:'Questa email non può ricevere la conferma.',
    weak_password:'Password troppo debole.',mfa_verification_failed:'Codice sbagliato o scaduto.',refresh_token_not_found:'Sessione scaduta: accedi di nuovo.'};
  return t[c]||m;
}
function aal(){try{return JSON.parse(atob(S.at.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal;}catch(e){return null;}}
function token(){
  if(!S)return Promise.reject(new Error('Non hai fatto l\'accesso'));
  if(Date.now()<S.exp)return Promise.resolve(S.at);
  return api('/auth/v1/token?grant_type=refresh_token',{method:'POST',auth:false,body:{refresh_token:S.rt}}).then(function(j){salvaSess(j);return S.at;},function(e){if(e.status===400||e.status===401){S=null;LS.removeItem('syncSessione');}throw e;});
}
function sito(){return location.origin+location.pathname.replace(/[^/]*$/,'');}

/* ---------- stato ---------- */
var st={fattori:[],mfa:null,serveCodice:false,serveFrase:false,nuovaFrase:false,msg:'',err:'',occupato:false,ultima:leggi('syncUltima')};
function utente(){return token().then(function(){return api('/auth/v1/user');}).then(function(u){st.fattori=(u.factors||[]).filter(function(f){return f.factor_type==='totp';});return u;});}
function verificati(){return st.fattori.filter(function(f){return f.status==='verified';});}

/* ---------- frase segreta ---------- */
function leggiSale(){return api('/rest/v1/dati?select=contenuto&chiave=eq._sale').then(function(r){return r&&r[0]?JSON.parse(r[0].contenuto):null;});}
function impostaFrase(frase){
  var sale=crypto.getRandomValues(new Uint8Array(16));
  return deriva(frase,sale).then(function(k){return cifra('gestionale-ok',k).then(function(prova){
    return api('/rest/v1/dati?on_conflict=utente,chiave',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:[{utente:S.uid,chiave:'_sale',contenuto:JSON.stringify({v:1,sale:b64(sale),giri:GIRI,prova:prova})}]}).then(function(){CK=k;return idbPut('aes',k);});});});
}
function apriConFrase(frase){
  return leggiSale().then(function(s){if(!s)throw new Error('Frase segreta non ancora creata');
    return deriva(frase,deb64(s.sale)).then(function(k){return decifra(s.prova,k).then(function(t){if(t!=='gestionale-ok')throw 0;CK=k;return idbPut('aes',k);},function(){throw new Error('Frase segreta sbagliata.');});});});
}

/* ---------- sincronizzazione ---------- */
var meta=leggi('syncMeta')||{},loc=leggi('syncLocale')||{},applico=false;
function unisci(a,b,tLoc,tSrv){
  var A,B;try{A=JSON.parse(a);B=JSON.parse(b);}catch(e){return (tLoc&&tLoc>Date.parse(tSrv))?a:b;}
  var conId=function(x){return Array.isArray(x)&&x.every(function(o){return o&&typeof o==='object'&&'id' in o;});};
  if(conId(A)&&conId(B)){/* elenchi con id (voci, spese fisse...): unione, a parità di id vince il telefono */
    var visti={},r=[];A.forEach(function(o){visti[o.id]=1;r.push(o);});B.forEach(function(o){if(!visti[o.id])r.push(o);});return JSON.stringify(r);}
  return (tLoc&&tLoc>Date.parse(tSrv))?a:b;
}
function applica(k,v){applico=true;try{if(v==null)LS.removeItem(k);else LS.setItem(k,v);}finally{applico=false;}}
function copiaSicurezza(){var c={quando:new Date().toISOString()};SYNC.forEach(function(k){c[k]=LS.getItem(k);});return idbPut('copia-prima-sync',c);}
function invia(k,v){return cifra(v).then(function(enc){return api('/rest/v1/dati?on_conflict=utente,chiave',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:[{utente:S.uid,chiave:k,contenuto:enc}]});}).then(function(r){meta[k]={h:impronta(v),t:r[0].aggiornato};});}
var inCorso=null,ancora=false;
function sincronizza(){
  if(!S||!CK)return Promise.resolve(false);
  if(inCorso){ancora=true;return inCorso;}
  st.err='';
  inCorso=token().then(function(){return api('/rest/v1/dati?select=chiave,contenuto,aggiornato');}).then(function(righe){
    var srv={};(righe||[]).forEach(function(r){srv[r.chiave]=r;});
    var primaVolta=!leggi('syncMeta'),cambiati=false,p=Promise.resolve();
    if(primaVolta)p=p.then(copiaSicurezza);
    SYNC.forEach(function(k){p=p.then(function(){
      var L=LS.getItem(k),m=meta[k]||{},R=srv[k];
      var locCh=(L==null?'':impronta(L))!==(m.h||''),srvCh=!!R&&R.aggiornato!==m.t;
      if(!R){return L!=null?invia(k,L):null;}
      if(!locCh&&!srvCh)return null;
      return decifra(R.contenuto).then(function(V){
        if(srvCh&&!locCh){applica(k,V);meta[k]={h:impronta(V),t:R.aggiornato};cambiati=true;return null;}
        if(locCh&&!srvCh)return invia(k,L);
        var U=L==null?V:unisci(L,V,loc[k],R.aggiornato);
        if(U!==L){applica(k,U);cambiati=true;}
        return U===V?(meta[k]={h:impronta(U),t:R.aggiornato},null):invia(k,U);
      });
    });});
    return p.then(function(){scrivi('syncMeta',meta);st.ultima=Date.now();scrivi('syncUltima',st.ultima);return cambiati;});
  }).then(function(cambiati){
    inCorso=null;disegnaCard();
    if(cambiati){var n=+(sessionStorage.getItem('syncRicarica')||0);if(n<2){sessionStorage.setItem('syncRicarica',n+1);location.reload();}}
    else sessionStorage.removeItem('syncRicarica');
    if(ancora){ancora=false;return sincronizza();}
    return cambiati;
  },function(e){inCorso=null;st.err=e.message||String(e);disegnaCard();avviso();return false;});
  return inCorso;
}
/* ogni modifica ai dati sul telefono parte da sola dopo qualche secondo */
var tInvio=0,oSet=Storage.prototype.setItem,oRem=Storage.prototype.removeItem;
function segna(k){if(this===LS&&!applico&&SYNC.indexOf(k)>=0){loc[k]=Date.now();oSet.call(LS,'syncLocale',JSON.stringify(loc));clearTimeout(tInvio);tInvio=setTimeout(sincronizza,4000);}}
Storage.prototype.setItem=function(k,v){var r=oSet.apply(this,arguments);segna.call(this,k);return r;};
Storage.prototype.removeItem=function(k){var r=oRem.apply(this,arguments);segna.call(this,k);return r;};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')sincronizza();});
window.addEventListener('online',function(){sincronizza();});

/* ---------- avviso nella campanella ---------- */
function avviso(){
  var h=document.getElementById('home');if(!h)return;
  var a=document.getElementById('syAvv');
  if(!a){a=document.createElement('div');a.id='syAvv';a.className='avviso';a.style.display='none';a.onclick=function(){if(typeof vai==='function')vai('impostazioni');setTimeout(function(){var c=document.getElementById('syCard');if(c)c.scrollIntoView({behavior:'smooth'});},200);};h.insertBefore(a,h.firstChild);}
  var t=S&&st.serveCodice?'Online: inserisci il codice a 6 cifre':S&&st.serveFrase?'Online: inserisci la frase segreta':st.err?'Online: '+st.err:'';
  a.textContent=t;a.style.display=t?'':'none';
}

/* ---------- scheda nelle Impostazioni ---------- */
var card=null;
function campo(id,tipo,ph,ac){return '<input id="'+id+'" type="'+tipo+'" placeholder="'+ph+'" autocomplete="'+(ac||'off')+'" style="width:100%;box-sizing:border-box;margin:4px 0;padding:10px;border-radius:10px;border:1px solid var(--bordo);background:var(--input);color:var(--testo);font-size:15px">';}
function bottone(id,t,pieno){return '<button id="'+id+'" class="'+(pieno?'ok':'no')+'" style="margin:6px 6px 0 0;padding:10px 14px;border-radius:10px;border:0;font-size:14px">'+t+'</button>';}
function ora(t){var d=new Date(t);return d.toLocaleDateString('it-IT')+' '+d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
function disegnaCard(){
  if(!card)return;
  var h='<h4>Online e sincronizzazione</h4>';
  if(!S){
    h+='<div class="imSub">Accedi per usare i tuoi dati anche su altri dispositivi. I dati partono cifrati: senza la tua frase segreta nessuno può leggerli.</div>'+
      campo('syEmail','email','Email','username')+campo('syPw','password','Password (almeno 10 caratteri)','current-password')+
      bottone('syAccedi','Accedi',1)+bottone('syReg','Crea account');
  }else if(st.serveCodice){
    h+='<div class="imSub">Account: '+esc(S.email)+'</div><div style="margin-top:6px">Inserisci il codice a 6 cifre di Google Authenticator.</div>'+
      campo('syCod','text','123456','one-time-code')+bottone('syCodOk','Conferma',1)+bottone('syEsci','Esci');
  }else if(st.mfa){
    h+='<div class="imSub">Inquadra il codice con Google Authenticator (o scrivi la chiave), poi inserisci le 6 cifre.</div>'+
      '<div style="background:#fff;border-radius:12px;padding:8px;width:180px;margin:8px 0"><img alt="Codice QR" src="'+esc(st.mfa.qr)+'" style="width:164px;height:164px;display:block"></div>'+
      '<div style="font:12px monospace;word-break:break-all;color:var(--sub)">'+esc(st.mfa.segreto)+'</div>'+
      campo('syCod','text','123456','one-time-code')+bottone('syMfaOk','Attiva',1)+bottone('syMfaNo','Annulla');
  }else if(st.serveFrase){
    h+='<div class="imSub">Account: '+esc(S.email)+'</div>'+
      (st.nuovaFrase?'<div style="margin-top:6px">Scegli la <b>frase segreta</b> che cifra i dati. Almeno 4 parole. <b>Se la perdi, i dati online non si recuperano</b>: scrivila in un posto sicuro.</div>'+campo('syFr','password','Frase segreta','new-password')+campo('syFr2','password','Ripeti la frase segreta','new-password')+bottone('syFrOk','Salva frase',1)
       :'<div style="margin-top:6px">Inserisci la tua frase segreta per aprire i dati su questo dispositivo.</div>'+campo('syFr','password','Frase segreta','current-password')+bottone('syFrOk','Apri',1))+bottone('syEsci','Esci');
  }else if(!CK){
    h+='<div class="imSub">Account: '+esc(S.email)+'</div><div style="margin-top:6px">'+(st.caricando?'Collegamento in corso…</div>':'Non riesco ad aprire i dati online.</div>'+bottone('syRiprova','Riprova',1))+bottone('syEsci','Esci');
  }else{
    var mf=verificati().length;
    h+='<div class="imSub">Account: '+esc(S.email)+' · dati cifrati sul telefono'+(mf?' · codice a 6 cifre attivo':'')+'</div>'+
      '<div style="margin-top:6px">'+(st.ultima?'Ultima sincronizzazione: '+ora(st.ultima):'Mai sincronizzato')+'</div>'+
      bottone('sySync','Sincronizza ora',1)+(mf?'':bottone('syMfa','Attiva codice a 6 cifre'))+bottone('syEsci','Esci');
  }
  if(st.msg)h+='<div style="margin-top:8px;color:var(--verde);font-size:13px">'+esc(st.msg)+'</div>';
  if(st.err)h+='<div style="margin-top:8px;color:var(--rosso);font-size:13px">'+esc(st.err)+'</div>';
  if(st.occupato)h+='<div style="margin-top:8px;color:var(--sub);font-size:13px">Un momento…</div>';
  card.innerHTML=h;
  var em=document.getElementById('syEmail');if(em&&campi.syEmail)em.value=campi.syEmail;
  collega();avviso();
}
/* i campi si leggono PRIMA di ridisegnare la scheda, altrimenti risulterebbero vuoti */
var campi={};
function val(id){return String(campi[id]||'').trim();}
function grezzo(id){return String(campi[id]||'');}
function fai(fn){return function(){if(st.occupato)return;campi={};if(card)card.querySelectorAll('input').forEach(function(i){campi[i.id]=i.value;});st.occupato=true;st.err='';st.msg='';disegnaCard();
  Promise.resolve().then(fn).then(function(){st.occupato=false;disegnaCard();},function(e){st.occupato=false;st.err=e&&e.message||String(e);disegnaCard();});};}
function click(id,fn){var b=document.getElementById(id);if(b)b.onclick=fai(fn);}
function dopoAccesso(){
  return utente().then(function(){
    st.serveCodice=verificati().length>0&&aal()!=='aal2';
    if(st.serveCodice)return;
    return idbGet('aes').then(function(k){
      if(k){CK=k;st.serveFrase=false;return sincronizza();}
      return leggiSale().then(function(s){st.serveFrase=true;st.nuovaFrase=!s;});
    });
  });
}
function collega(){
  click('syAccedi',function(){var e=val('syEmail'),p=grezzo('syPw');if(!e||!p)throw new Error('Scrivi email e password.');
    return api('/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email:e,password:p}}).then(function(j){salvaSess(j);return dopoAccesso();});});
  click('syReg',function(){var e=val('syEmail'),p=grezzo('syPw');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))throw new Error('Email non valida.');
    if(p.length<10)throw new Error('La password deve avere almeno 10 caratteri.');
    return api('/auth/v1/signup?redirect_to='+encodeURIComponent(sito()),{method:'POST',auth:false,body:{email:e,password:p}}).then(function(){st.msg='Account creato. Apri l\'email che ti è arrivata, clicca il link di conferma, poi torna qui e premi Accedi.';});});
  click('syCodOk',function(){var c=val('syCod'),f=verificati()[0];if(!/^\d{6}$/.test(c))throw new Error('Il codice ha 6 cifre.');
    return api('/auth/v1/factors/'+f.id+'/challenge',{method:'POST',body:{}}).then(function(ch){return api('/auth/v1/factors/'+f.id+'/verify',{method:'POST',body:{challenge_id:ch.id,code:c}});}).then(function(j){salvaSess(j);st.serveCodice=false;return dopoAccesso();});});
  click('syMfa',function(){
    var vecchi=st.fattori.filter(function(f){return f.status!=='verified';});
    return Promise.all(vecchi.map(function(f){return api('/auth/v1/factors/'+f.id,{method:'DELETE'}).catch(function(){});})).then(function(){
      return api('/auth/v1/factors',{method:'POST',body:{factor_type:'totp',friendly_name:'Telefono '+Date.now()}});}).then(function(f){var q=f.totp.qr_code||'';/* Supabase manda il disegno SVG grezzo: lo trasformo in un'immagine */st.mfa={id:f.id,qr:q.indexOf('data:')===0?q:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q),segreto:f.totp.secret};});});
  click('syMfaNo',function(){var id=st.mfa&&st.mfa.id;st.mfa=null;if(id)return api('/auth/v1/factors/'+id,{method:'DELETE'}).catch(function(){});});
  click('syMfaOk',function(){var c=val('syCod');if(!/^\d{6}$/.test(c))throw new Error('Il codice ha 6 cifre.');
    var id=st.mfa.id;return api('/auth/v1/factors/'+id+'/challenge',{method:'POST',body:{}}).then(function(ch){return api('/auth/v1/factors/'+id+'/verify',{method:'POST',body:{challenge_id:ch.id,code:c}});}).then(function(j){salvaSess(j);st.mfa=null;st.msg='Codice a 6 cifre attivato. Da ora serve per accedere.';return utente();});});
  click('syFrOk',function(){var f=grezzo('syFr');
    if(st.nuovaFrase){var f2=grezzo('syFr2');if(f!==f2)throw new Error('Le due frasi non coincidono.');if(f.trim().split(/\s+/).length<4||f.length<16)throw new Error('Usa almeno 4 parole (16 caratteri).');
      return impostaFrase(f).then(function(){st.serveFrase=false;st.msg='Frase salvata. Primo invio dei dati in corso.';return sincronizza();});}
    return apriConFrase(f).then(function(){st.serveFrase=false;return sincronizza();});});
  click('syRiprova',function(){return dopoAccesso();});
  click('sySync',function(){return sincronizza().then(function(){st.msg=st.err?'':'Sincronizzato.';});});
  click('syEsci',function(){var at=S;return (at?token().then(function(){return api('/auth/v1/logout',{method:'POST'});}).catch(function(){}):Promise.resolve()).then(function(){
    S=null;CK=null;meta={};st.serveCodice=st.serveFrase=false;st.mfa=null;['syncSessione','syncMeta','syncUltima','syncLocale'].forEach(function(k){oRem.call(LS,k);});return idbDel('aes');}).then(function(){st.msg='Sei uscito. I dati restano su questo telefono.';});});
}

/* ---------- avvio ---------- */
/* il link di conferma email riporta qui con dei parametri nell'indirizzo: li tolgo */
if(/access_token=|error_description=|type=signup/.test(location.hash)){
  var conf=/type=signup/.test(location.hash)&&!/error/.test(location.hash);
  history.replaceState(null,'',location.pathname+location.search);
  if(conf)st.msg='Email confermata. Ora premi Accedi.';
}
function avvia(){
  var imp=document.getElementById('impostazioni');
  if(imp&&!document.getElementById('syCard')){card=document.createElement('div');card.className='card';card.id='syCard';imp.appendChild(card);}
  disegnaCard();
  if(S){st.caricando=true;disegnaCard();dopoAccesso().then(function(){st.caricando=false;disegnaCard();},function(e){st.caricando=false;st.err=e.message;disegnaCard();});}
}
if(document.readyState==='complete')setTimeout(avvia,300);else window.addEventListener('load',function(){setTimeout(avvia,300);});
window.__sync={sincronizza:sincronizza,stato:function(){return {accesso:!!S,email:S&&S.email,chiave:!!CK,aal:S&&aal(),meta:meta,err:st.err};}};
})();
