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
    weak_password:'Password troppo debole: segui le regole indicate.',otp_expired:'Codice sbagliato o scaduto.',otp_disabled:'Codice non attivo: usa il link nell\'email.',mfa_verification_failed:'Codice sbagliato o scaduto.',refresh_token_not_found:'Sessione scaduta: accedi di nuovo.'};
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
/* pacchetti grandi (molti anni di voci): compressi prima di cifrare, per stare sotto il limite di 5 MB del server.
   Sotto la soglia non cambia niente, così i dispositivi non ancora aggiornati continuano a leggere tutto. */
var SOGLIA_GZ=1500000;
function comprimi(t){
  if(t.length<=SOGLIA_GZ||typeof CompressionStream==='undefined')return Promise.resolve(t);
  return new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function(b){return 'gz1:'+b64(new Uint8Array(b));});
}
function espandi(t){
  if(t.indexOf('gz1:')!==0)return Promise.resolve(t);
  if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('Aggiorna il browser per leggere i dati online.'));
  return new Response(new Blob([deb64(t.slice(4))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
function leggiSrv(c){return decifra(c).then(espandi);}
function applica(k,v){applico=true;try{if(v==null)LS.removeItem(k);else LS.setItem(k,v);}finally{applico=false;}}
function copiaSicurezza(){var c={quando:new Date().toISOString()};SYNC.forEach(function(k){c[k]=LS.getItem(k);});return idbPut('copia-prima-sync',c);}
function invia(k,v){return comprimi(v).then(cifra).then(function(enc){return api('/rest/v1/dati?on_conflict=utente,chiave',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:[{utente:S.uid,chiave:k,contenuto:enc}]});}).then(function(r){meta[k]={h:impronta(v),t:r[0].aggiornato};});}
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
      return leggiSrv(R.contenuto).then(function(V){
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
  },function(e){inCorso=null;
    /* "OperationError" = un dato online non si apre con la chiave di questo telefono */
    st.err=e&&e.name==='OperationError'?'Un dato online non si apre: forse la frase segreta è stata cambiata su un altro dispositivo, o il dato è danneggiato. Quelli sul telefono sono intatti.':(e.message||String(e));
    disegnaCard();avviso();return false;});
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
var SV='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var OCCHIO=SV+'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
var OCCHIO_NO=SV+'<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>';
var GIU=SV+'<path d="m6 9 6 6 6-6"/></svg>';
/* regole della password: le stesse vanno impostate anche su Supabase, altrimenti si aggirano chiamando il server a mano */
var REGOLE=[[/^.{8,}$/,'Almeno 8 caratteri'],[/[A-ZÀ-Ý]/,'Una lettera maiuscola'],[/[a-zß-ÿ]/,'Una lettera minuscola'],[/[0-9]/,'Un numero'],[/[^A-Za-zÀ-ÿ0-9\s]/,'Un segno speciale (! ? @ # …)']];
function pwOk(p){return REGOLE.every(function(r){return r[0].test(p);});}
var cssS=document.createElement('style');
cssS.textContent='.syTab{display:flex;gap:4px;padding:4px;border-radius:12px;background:rgba(120,160,140,.15);margin:10px 0 6px}'+
'.syTab button{flex:1;border:0;border-radius:9px;padding:9px 0;background:transparent;color:var(--sub);font-size:14px}.syTab button.on{background:var(--sup,#161a18);color:var(--testo);font-weight:600}'+
'.syPwBox{position:relative}.syPwBox input{padding-right:46px!important}'+
'.syOcchio{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:40px;height:40px;border:0;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0}'+
'.syRegole{list-style:none;margin:6px 0 4px;padding:0;display:none;flex-direction:column;gap:5px;font-size:13px;color:var(--sub)}.syRegole.on{display:flex}'+
'.syRegole li{display:flex;align-items:center;gap:8px;transition:color .2s}.syRegole li i{width:16px;height:16px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box;flex:none;position:relative;transition:all .2s}'+
'.syRegole li.si{color:var(--verde,#3ccf7e)}.syRegole li.si i{background:currentColor}.syRegole li.si i::after{content:"";position:absolute;left:4px;top:1px;width:4px;height:7px;border:solid var(--sup,#161a18);border-width:0 2px 2px 0;transform:rotate(45deg)}'+
'.syRiga{display:flex;align-items:center;gap:12px;width:100%;margin-top:6px;padding:10px 0 2px;border:0;background:transparent;color:var(--testo);text-align:left}'+
'.syRiga .syPt{width:10px;height:10px;border-radius:50%;flex:none}.syRiga span{flex:1;min-width:0;display:flex;flex-direction:column}.syRiga small{font-size:12px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.syRiga svg{color:var(--sub);transition:transform .2s}.syRiga.on svg{transform:rotate(180deg)}'+
'#syBenv{position:fixed;inset:0;z-index:9000;background:var(--bg1,#0e1110);overflow:auto;padding:max(40px,env(safe-area-inset-top)) 20px 30px;box-sizing:border-box}'+
'#syBenv .bvT{font-size:26px;font-weight:600;margin:24px 0 6px}#syBenv .bvS{color:var(--sub);font-size:14px;line-height:1.5;margin-bottom:26px}'+
'#syBenv .bvB{display:block;width:100%;padding:15px;border-radius:14px;font-size:16px;margin-bottom:10px;border:1px solid var(--bordo);background:transparent;color:var(--testo)}'+
'#syBenv .bvB.pieno{background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c);border:0;font-weight:600}'+
'#syBenv .bvL{display:block;margin:18px auto 0;border:0;background:transparent;color:var(--sub);font-size:14px;text-decoration:underline}'+
'#syBenv .card{margin:0}'+
'#syOtpM{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.62);display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}#syOtpM.on{display:flex}'+
'#syOtpM .otpBox{position:relative;width:100%;max-width:380px;background:var(--sup,#161a18);color:var(--testo);border:1px solid var(--bordo);border-radius:20px;padding:26px 20px 18px;box-sizing:border-box;text-align:center}'+
'#syOtpM .otpX{position:absolute;top:8px;right:8px;width:40px;height:40px;border:0;background:transparent;color:var(--sub);font-size:24px;line-height:1}'+
'#syOtpM .otpI{width:46px;height:46px;margin:0 auto 10px;border-radius:50%;background:rgba(60,207,126,.14);color:var(--acc,#3ccf7e);display:flex;align-items:center;justify-content:center}'+
'#syOtpM .otpT{font-size:19px;font-weight:600}#syOtpM .otpS{font-size:13px;color:var(--sub);line-height:1.5;margin:6px 0 18px;word-break:break-word}'+
'#syOtpM .otpC{display:flex;gap:8px;justify-content:center}'+
'#syOtpM .otpC input{width:44px;height:56px;padding:0;box-sizing:border-box;text-align:center;font-size:24px;font-weight:600;border-radius:12px;border:1.5px solid var(--bordo);background:var(--input);color:var(--testo);caret-color:var(--acc,#3ccf7e);outline:none;transition:border-color .15s}'+
'#syOtpM .otpC input:focus{border-color:var(--acc,#3ccf7e)}#syOtpM .otpC input.pieno{border-color:rgba(60,207,126,.55)}'+
'#syOtpM.err .otpC input{border-color:var(--rosso,#e5534b)}#syOtpM.err .otpC{animation:otpScuoti .35s}'+
'@keyframes otpScuoti{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'+
'#syOtpM .otpE{min-height:18px;font-size:13px;margin:12px 0 4px}#syOtpM .otpE.eNo{color:var(--rosso,#e5534b)}#syOtpM .otpE.eSi{color:var(--verde,#3ccf7e)}'+
'#syOtpM .otpOk{width:100%;padding:13px;border-radius:12px;border:0;font-size:16px;font-weight:600;background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c)}#syOtpM .otpOk:disabled{opacity:.5}'+
'#syOtpM .otpL{display:flex;justify-content:space-between;margin-top:12px}#syOtpM .otpL button{border:0;background:transparent;color:var(--sub);font-size:13px;padding:8px 4px;text-decoration:underline}'+
'@media (prefers-reduced-motion:reduce){#syOtpM.err .otpC{animation:none}}';
document.head.appendChild(cssS);
function campo(id,tipo,ph,ac,extra){return '<input id="'+id+'" type="'+tipo+'" placeholder="'+ph+'" autocomplete="'+(ac||'off')+'" '+(extra||'')+' style="width:100%;box-sizing:border-box;margin:4px 0;padding:11px 10px;border-radius:10px;border:1px solid var(--bordo);background:var(--input);color:var(--testo);font-size:16px">';}
function campoPw(id,ph,ac){return '<div class="syPwBox">'+campo(id,'password',ph,ac)+'<button type="button" class="syOcchio" data-per="'+id+'" aria-label="Mostra password" aria-pressed="false">'+OCCHIO+'</button></div>';}
function bottone(id,t,pieno){return '<button id="'+id+'" class="'+(pieno?'ok':'no')+'" style="margin:8px 6px 0 0;padding:11px 16px;border-radius:10px;border:0;font-size:15px">'+t+'</button>';}
function ora(t){var d=new Date(t);return d.toLocaleDateString('it-IT')+' '+d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});}
function attesa(){var a=leggi('syncAttesa');if(a&&a.email&&Date.now()-(a.t||0)<86400000)return a;if(a)LS.removeItem('syncAttesa');return null;}
var ultimoStato='';
function avvisaStato(){var k=(S?1:0)+'|'+(CK?1:0);if(k!==ultimoStato){ultimoStato=k;try{window.dispatchEvent(new Event('statoSync'));}catch(e){}}}
function disegnaCard(){
  if(!card)return;
  var h='<h4>Account</h4>',at=attesa();
  if(!S&&at){
    h+='<div style="margin-top:4px">Codice di conferma inviato a <b>'+esc(at.email)+'</b>.</div>'+
      '<div class="imSub">Se invece del codice ti arriva un link, aprilo da questo telefono: entri lo stesso.</div>'+
      bottone('syOtpApri','Inserisci il codice',1)+bottone('syOtpNo','Cambia email');
  }else if(!S){
    var crea=st.modo==='crea';
    h+='<div class="syTab"><button data-modo="accedi" class="'+(crea?'':'on')+'">Accedi</button><button data-modo="crea" class="'+(crea?'on':'')+'">Crea account</button></div>'+
      '<div class="imSub" style="margin:0 0 4px">'+(crea?'I dati partono cifrati: senza la tua frase segreta nessuno può leggerli.':'Hai già un account? Entra con email e password.')+'</div>'+
      campo('syEmail','email','nome@esempio.it','username','inputmode="email"')+
      campoPw('syPw','Password',crea?'new-password':'current-password')+
      (crea?'<ul class="syRegole" id="syRegole">'+REGOLE.map(function(r){return '<li><i></i>'+r[1]+'</li>';}).join('')+'</ul>':'')+
      bottone(crea?'syReg':'syAccedi',crea?'Crea account':'Accedi',1);
  }else if(st.serveCodice){
    h+='<div class="imSub">'+esc(S.email)+'</div><div style="margin-top:6px">Inserisci il codice a 6 cifre di Google Authenticator.</div>'+
      campo('syCod','text','123456','one-time-code','inputmode="numeric" maxlength="6"')+bottone('syCodOk','Conferma',1)+bottone('syEsci','Esci');
  }else if(st.mfa){
    h+='<div class="imSub">Inquadra il codice con Google Authenticator (o scrivi la chiave), poi inserisci le 6 cifre.</div>'+
      '<div style="background:#fff;border-radius:12px;padding:8px;width:180px;margin:8px 0"><img alt="Codice QR" src="'+esc(st.mfa.qr)+'" style="width:164px;height:164px;display:block"></div>'+
      '<div style="font:12px monospace;word-break:break-all;color:var(--sub)">'+esc(st.mfa.segreto)+'</div>'+
      campo('syCod','text','123456','one-time-code','inputmode="numeric" maxlength="6"')+bottone('syMfaOk','Attiva',1)+bottone('syMfaNo','Annulla');
  }else if(st.serveFrase){
    h+='<div class="imSub">'+esc(S.email)+'</div>'+
      (st.nuovaFrase?'<div style="margin-top:6px">Scegli la <b>frase segreta</b> che cifra i dati. Almeno 4 parole. <b>Se la perdi, i dati online non si recuperano</b>: scrivila in un posto sicuro.</div>'+campoPw('syFr','Frase segreta','new-password')+campoPw('syFr2','Ripeti la frase segreta','new-password')+bottone('syFrOk','Salva frase',1)
       :'<div style="margin-top:6px">Inserisci la tua frase segreta per aprire i dati su questo dispositivo.</div>'+campoPw('syFr','Frase segreta','current-password')+bottone('syFrOk','Apri',1))+bottone('syEsci','Esci');
  }else if(!CK){
    h+='<div class="imSub">'+esc(S.email)+'</div><div style="margin-top:6px">'+(st.caricando?'Collegamento in corso…</div>':'Non riesco ad aprire i dati online.</div>'+bottone('syRiprova','Riprova',1))+bottone('syEsci','Esci');
  }else{
    /* collegato: una riga sola, i comandi si aprono solo se servono */
    var mf=verificati().length,on=navigator.onLine;
    h+='<button class="syRiga'+(st.aperto?' on':'')+'" id="syApri"><i class="syPt" style="background:'+(on?'#3ccf7e':'#8a8f8c')+'"></i><span><b>'+(on?'Collegato':'Offline: sincronizzo appena torna la rete')+'</b><small>'+esc(S.email)+(st.ultima?' · '+ora(st.ultima):'')+'</small></span>'+GIU+'</button>';
    if(st.aperto)h+='<div class="imSub">Dati cifrati sul telefono'+(mf?' · codice a 6 cifre attivo':'')+'</div>'+
      bottone('sySync','Sincronizza ora',1)+(mf?'':bottone('syMfa','Attiva codice a 6 cifre'))+bottone('syEsci','Esci');
  }
  if(st.msg)h+='<div style="margin-top:8px;color:var(--verde);font-size:13px">'+esc(st.msg)+'</div>';
  if(st.err)h+='<div id="syErr" style="margin-top:8px;color:var(--rosso);font-size:13px">'+esc(st.err)+'</div>';
  if(st.occupato)h+='<div style="margin-top:8px;color:var(--sub);font-size:13px">Un momento…</div>';
  card.innerHTML=h;
  var em=document.getElementById('syEmail');if(em&&campi.syEmail)em.value=campi.syEmail;
  collega();avviso();avvisaStato();
  if(serveBenvenuto()&&!benv&&avviato)benvenuto();
  if(benv&&!st.caricando){var bi2=benv.querySelector('.bvIndietro');if(bi2)bi2.style.display=S?'none':'';if(S&&benv.querySelector('#bvScelta').style.display!=='none')mostraForm();}
  benvenutoAgg();
  if(!S&&at){if(!otpChiuso)apriOtp();}else chiudiOtp();
}
/* i campi si leggono PRIMA di ridisegnare la scheda, altrimenti risulterebbero vuoti */
var campi={};
function val(id){return String(campi[id]||'').trim();}
function grezzo(id){return String(campi[id]||'');}
function fai(fn){return function(){if(st.occupato)return;campi={};if(card)card.querySelectorAll('input').forEach(function(i){campi[i.id]=i.value;});st.occupato=true;st.err='';st.msg='';disegnaCard();
  Promise.resolve().then(fn).then(function(){st.occupato=false;disegnaCard();},function(e){st.occupato=false;st.err=e&&e.message||String(e);disegnaCard();});};}
function click(id,fn){var b=document.getElementById(id);if(b)b.onclick=fai(fn);}
function dopoAccesso(){
  return utente().then(function(u){
    if(u&&u.id){S.uid=u.id;S.email=u.email||S.email;scrivi('syncSessione',S);}
    st.serveCodice=verificati().length>0&&aal()!=='aal2';
    if(st.serveCodice)return;
    return idbGet('aes').then(function(k){
      if(k){CK=k;st.serveFrase=false;return sincronizza();}
      return leggiSale().then(function(s){st.serveFrase=true;st.nuovaFrase=!s;});
    });
  });
}
function verificaOtp(email,codice){
  return api('/auth/v1/verify',{method:'POST',auth:false,body:{type:'signup',email:email,token:codice}}).then(function(j){
    if(!j||!j.access_token)throw new Error('Codice sbagliato o scaduto.');
    salvaSess(j);LS.removeItem('syncAttesa');return dopoAccesso();});
}
function collega(){
  /* occhio: mostra o nasconde quello che scrivi */
  card.querySelectorAll('.syOcchio').forEach(function(b){b.onclick=function(){
    var i=document.getElementById(b.getAttribute('data-per')),vedi=i.type==='password';
    i.type=vedi?'text':'password';b.innerHTML=vedi?OCCHIO_NO:OCCHIO;b.setAttribute('aria-pressed',vedi?'true':'false');b.setAttribute('aria-label',vedi?'Nascondi password':'Mostra password');i.focus();};});
  /* elenco regole: compare quando tocchi la password, ogni regola diventa verde quando è rispettata */
  var pw=document.getElementById('syPw'),rg=document.getElementById('syRegole');
  if(pw&&rg){var agg=function(){var v=pw.value;[].forEach.call(rg.children,function(li,i){li.classList.toggle('si',REGOLE[i][0].test(v));});};
    pw.addEventListener('focus',function(){rg.classList.add('on');});pw.addEventListener('input',function(){rg.classList.add('on');agg();var er=document.getElementById('syErr');if(er)er.remove();st.err='';});agg();}
  card.querySelectorAll('.syTab button').forEach(function(b){b.onclick=function(){var e=document.getElementById('syEmail');campi={syEmail:e?e.value:''};st.modo=b.getAttribute('data-modo');st.err='';st.msg='';disegnaCard();};});
  var ap=document.getElementById('syApri');if(ap)ap.onclick=function(){st.aperto=!st.aperto;st.msg='';disegnaCard();};
  click('syAccedi',function(){var e=val('syEmail'),p=grezzo('syPw');if(!e||!p)throw new Error('Scrivi email e password.');
    return api('/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email:e,password:p}}).then(function(j){salvaSess(j);return dopoAccesso();},function(err){
      if(err.code==='email_not_confirmed'){scrivi('syncAttesa',{email:e,t:Date.now()});otpChiuso=false;return api('/auth/v1/resend',{method:'POST',auth:false,body:{type:'signup',email:e}}).catch(function(){}).then(function(){st.msg='Devi ancora confermare l\'email: ti ho rimandato il codice.';});}
      throw err;});});
  click('syReg',function(){var e=val('syEmail'),p=grezzo('syPw');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))throw new Error('Email non valida.');
    if(!pwOk(p))throw new Error('La password non rispetta ancora tutte le regole (vedi elenco).');
    return api('/auth/v1/signup?redirect_to='+encodeURIComponent(sito()),{method:'POST',auth:false,body:{email:e,password:p}}).then(function(j){
      if(j&&j.access_token){salvaSess(j);return dopoAccesso();}/* se la conferma email fosse spenta */
      /* email già registrata: Supabase risponde "ok" ma non manda niente (per non svelare chi è iscritto). Lo si capisce da "identities" vuoto */
      var u=j&&(j.user||j);if(u&&Array.isArray(u.identities)&&!u.identities.length){st.modo='accedi';campi={syEmail:e};throw new Error('Questa email ha già un account: usa Accedi.');}
      scrivi('syncAttesa',{email:e,t:Date.now()});otpChiuso=false;});});
  var oa=document.getElementById('syOtpApri');if(oa)oa.onclick=function(){otpChiuso=false;apriOtp();};
  click('syOtpNo',function(){var a=attesa();LS.removeItem('syncAttesa');chiudiOtp();campi={syEmail:a?a.email:''};st.modo='crea';});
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
    S=null;CK=null;meta={};st.serveCodice=st.serveFrase=false;st.mfa=null;st.aperto=false;['syncSessione','syncMeta','syncUltima','syncLocale'].forEach(function(k){oRem.call(LS,k);});return idbDel('aes');}).then(function(){st.msg='Sei uscito. I dati restano su questo telefono.';});});
}

/* ---------- riquadro del codice di conferma: 6 caselle, una per cifra ---------- */
var otpM=null,otpChiuso=false,otpOcc=false,N_CIFRE=6;
function otpCaselle(){return otpM?[].slice.call(otpM.querySelectorAll('.otpC input')):[];}
function otpMsg(t,tipo){var e=otpM.querySelector('.otpE');e.textContent=t||'';e.className='otpE'+(tipo?' '+tipo:'');}
function otpRiempi(da,cifre){var c=otpCaselle(),i=da;
  for(var k=0;k<cifre.length&&i<c.length;k++,i++){c[i].value=cifre[k];c[i].classList.add('pieno');}
  otpM.classList.remove('err');otpMsg('');
  var vuota=c.filter(function(x){return !x.value;})[0];
  if(vuota)vuota.focus();else{c[c.length-1].focus();otpInvia();}}
function otpCostruisci(){
  otpM=document.createElement('div');otpM.id='syOtpM';
  var cas='';for(var i=0;i<N_CIFRE;i++)cas+='<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="'+N_CIFRE+'" autocomplete="'+(i?'off':'one-time-code')+'" aria-label="Cifra '+(i+1)+' di '+N_CIFRE+'">';
  otpM.innerHTML='<div class="otpBox" role="dialog" aria-modal="true" aria-labelledby="otpT"><button class="otpX" aria-label="Chiudi">×</button>'+
    '<div class="otpI">'+SV.replace('width="20" height="20"','width="22" height="22"')+'<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></div>'+
    '<div class="otpT" id="otpT">Codice di conferma email</div><div class="otpS"></div>'+
    '<div class="otpC">'+cas+'</div><div class="otpE" aria-live="polite"></div>'+
    '<button class="otpOk">Conferma</button><div class="otpL"><button class="otpRe">Rimanda il codice</button><button class="otpNo">Cambia email</button></div></div>';
  document.body.appendChild(otpM);
  otpCaselle().forEach(function(inp,i){
    inp.addEventListener('input',function(){var d=inp.value.replace(/\D/g,'');
      if(!d){inp.value='';inp.classList.remove('pieno');return;}
      inp.value='';otpRiempi(i,d.split(''));});
    inp.addEventListener('keydown',function(e){var c=otpCaselle();
      if(e.key==='Backspace'&&!inp.value&&i>0){e.preventDefault();c[i-1].value='';c[i-1].classList.remove('pieno');c[i-1].focus();}
      else if(e.key==='ArrowLeft'&&i>0){e.preventDefault();c[i-1].focus();}
      else if(e.key==='ArrowRight'&&i<c.length-1){e.preventDefault();c[i+1].focus();}
      else if(e.key==='Enter'){e.preventDefault();otpInvia();}});
    inp.addEventListener('paste',function(e){var t=((e.clipboardData||window.clipboardData).getData('text')||'').replace(/\D/g,'');if(!t)return;e.preventDefault();
      otpCaselle().forEach(function(x){x.value='';x.classList.remove('pieno');});otpRiempi(0,t.slice(0,N_CIFRE).split(''));});
    inp.addEventListener('focus',function(){inp.select();});
  });
  otpM.querySelector('.otpOk').onclick=otpInvia;
  otpM.querySelector('.otpX').onclick=function(){otpChiuso=true;chiudiOtp();};
  otpM.addEventListener('click',function(e){if(e.target===otpM){otpChiuso=true;chiudiOtp();}});
  otpM.querySelector('.otpRe').onclick=function(){var a=attesa();if(!a||otpOcc)return;otpOcc=true;otpMsg('Invio in corso…');
    api('/auth/v1/resend',{method:'POST',auth:false,body:{type:'signup',email:a.email}}).then(function(){a.t=Date.now();scrivi('syncAttesa',a);otpMsg('Codice rimandato. Può volerci un minuto.','eSi');},function(e){otpMsg(e.message,'eNo');}).then(function(){otpOcc=false;});};
  otpM.querySelector('.otpNo').onclick=function(){var a=attesa();LS.removeItem('syncAttesa');chiudiOtp();campi={syEmail:a?a.email:''};st.modo='crea';st.err='';st.msg='';disegnaCard();};
}
function apriOtp(){
  var a=attesa();if(!a||S)return chiudiOtp();
  if(!otpM)otpCostruisci();
  otpM.querySelector('.otpS').innerHTML='Inserisci le '+N_CIFRE+' cifre che abbiamo mandato a<br><b>'+esc(a.email)+'</b><br>Mittente: Gestionale (gestionale.app.26@gmail.com). Guarda anche nello spam.';
  if(!otpM.classList.contains('on')){otpM.classList.add('on');otpM.classList.remove('err');otpMsg('');
    setTimeout(function(){var c=otpCaselle(),v=c.filter(function(x){return !x.value;})[0]||c[0];if(v)v.focus();},60);}
}
function chiudiOtp(){if(otpM)otpM.classList.remove('on');}
function otpInvia(){
  var c=otpCaselle(),cod=c.map(function(x){return x.value;}).join(''),a=attesa();
  if(otpOcc)return;
  if(cod.length<N_CIFRE){otpMsg('Mancano '+(N_CIFRE-cod.length)+(N_CIFRE-cod.length===1?' cifra.':' cifre.'),'eNo');return;}
  if(!a){otpMsg('Richiesta scaduta: rifai la registrazione.','eNo');return;}
  otpOcc=true;otpM.querySelector('.otpOk').disabled=true;otpMsg('Controllo il codice…');
  verificaOtp(a.email,cod).then(function(){otpOcc=false;otpM.querySelector('.otpOk').disabled=false;chiudiOtp();st.msg='Email confermata.';disegnaCard();},
    function(e){otpOcc=false;otpM.querySelector('.otpOk').disabled=false;otpM.classList.add('err');otpMsg(e.message||'Codice sbagliato o scaduto.','eNo');
      c.forEach(function(x){x.value='';x.classList.remove('pieno');});c[0].focus();
      setTimeout(function(){if(otpM)otpM.classList.remove('err');},900);disegnaCard();});
}

/* ---------- primo avvio: prima di tutto, hai un account? ---------- */
var benv=null;
/* senza account (e senza chiave aperta) l'app non si usa */
function serveBenvenuto(){return !(S&&CK);}
function chiudiBenvenuto(){
  if(serveBenvenuto())return;
  var imp=document.getElementById('impostazioni');if(card&&imp)imp.insertBefore(card,imp.firstChild);
  if(benv){benv.remove();benv=null;}
  st.msg='';disegnaCard();
}
function benvenuto(){
  if(!serveBenvenuto()||benv)return;
  benv=document.createElement('div');benv.id='syBenv';
  var nuovo=!!LS.getItem('nuovoUtente');
  benv.innerHTML='<div class="bvT">'+(nuovo?'Benvenuto':'Accedi al Gestionale')+'</div><div class="bvS">'+(nuovo?'Il Gestionale parte vuoto: entrate, spese, conti e investimenti li crei tu.<br>':'I dati di questo telefono restano: dopo l\'accesso vengono caricati sul tuo account, cifrati.<br>')+'Per usare l\'app serve un account: ritrovi i dati anche su altri dispositivi.</div>'+
    '<div id="bvScelta"><button class="bvB pieno" data-m="accedi">Ho già un account · Accedi</button><button class="bvB" data-m="crea">Crea un nuovo account</button></div>'+
    '<div id="bvForm" style="display:none"></div>';
  document.body.appendChild(benv);
  benv.querySelector('#bvScelta').addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;var m=b.getAttribute('data-m');
    st.modo=m;mostraForm();});
  if(S||attesa())mostraForm();
}
function mostraForm(){
  if(!benv)return;benv.querySelector('#bvScelta').style.display='none';
  var f=benv.querySelector('#bvForm');f.style.display='block';
  if(!f.querySelector('.bvIndietro')){var ind=document.createElement('button');ind.className='bvL bvIndietro';ind.textContent='Indietro';ind.onclick=function(){if(S)return;LS.removeItem('syncAttesa');f.style.display='none';benv.querySelector('#bvScelta').style.display='block';disegnaCard();};f.appendChild(ind);}
  var ind2=f.querySelector('.bvIndietro');if(ind2)ind2.style.display=S?'none':'';
  if(card&&card.parentNode!==f)f.insertBefore(card,f.firstChild);
  disegnaCard();
}
function benvenutoAgg(){
  if(!benv||!S||!CK)return;
  /* collegato: ultimo passo, l'impronta per i prossimi accessi */
  var f=benv.querySelector('#bvForm');if(f.querySelector('#bvFine'))return;
  var imp=!!LS.getItem('credBlocco'),fine=document.createElement('div');fine.id='bvFine';
  fine.innerHTML='<div class="bvT" style="font-size:20px">Sei dentro</div><div class="bvS">La sessione resta salvata su questo telefono: non dovrai riscrivere la password.'+(imp?'':' Con l\'impronta proteggi l\'app ogni volta che la apri.')+'</div>'+
    (imp?'':'<button class="bvB pieno" id="bvImp">Usa l\'impronta</button>')+'<button class="bvB'+(imp?' pieno':'')+'" id="bvEntra">'+(imp?'Entra':'Più tardi')+'</button>';
  f.innerHTML='';f.appendChild(fine);
  var bi=fine.querySelector('#bvImp');if(bi)bi.onclick=function(){if(typeof toggleBlocco==='function')Promise.resolve(toggleBlocco()).then(function(){if(LS.getItem('credBlocco'))chiudiBenvenuto();});};
  fine.querySelector('#bvEntra').onclick=chiudiBenvenuto;
}

/* ---------- avvio ---------- */
/* il link di conferma email riporta qui con dei parametri nell'indirizzo.
   Entro in automatico SOLO se la registrazione è partita da questo telefono con la stessa email:
   così nessuno può farti entrare nel SUO account mandandoti un link preparato. */
if(/access_token=|error_description=|type=signup/.test(location.hash)){
  var hp={};location.hash.slice(1).split('&').forEach(function(x){var i=x.indexOf('=');if(i>0)hp[decodeURIComponent(x.slice(0,i))]=decodeURIComponent(x.slice(i+1).replace(/\+/g,' '));});
  history.replaceState(null,'',location.pathname+location.search);
  var at0=attesa(),em0=null;try{em0=JSON.parse(atob(hp.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).email;}catch(e){}
  if(hp.access_token&&hp.refresh_token&&at0&&em0&&em0.toLowerCase()===at0.email.toLowerCase()){
    salvaSess({access_token:hp.access_token,refresh_token:hp.refresh_token,expires_in:+hp.expires_in||3600});LS.removeItem('syncAttesa');st.msg='Email confermata.';
  }else if(hp.error_description)st.err='Link non valido o scaduto: usa il codice o rifai la registrazione.';
  else if(/type=signup/.test(location.hash)||hp.type==='signup')st.msg='Email confermata. Ora accedi.';
}
var avviato=false;
function avvia(){
  var imp=document.getElementById('impostazioni');
  /* l'account è la prima scheda delle Impostazioni */
  if(imp&&!document.getElementById('syCard')){card=document.createElement('div');card.className='card';card.id='syCard';imp.insertBefore(card,imp.firstChild);}
  /* se sei già entrato su questo telefono, la chiave è qui: l'app si apre anche senza internet */
  (S?idbGet('aes').catch(function(){return null;}):Promise.resolve(null)).then(function(k){
    if(k&&S)CK=k;
    avviato=true;
    if(serveBenvenuto())benvenuto();
    disegnaCard();
    if(S){st.caricando=!CK;disegnaCard();dopoAccesso().then(function(){st.caricando=false;disegnaCard();},function(e){st.caricando=false;if(!CK)st.err=e.message;disegnaCard();});}
  });
}
if(document.readyState==='complete')setTimeout(avvia,300);else window.addEventListener('load',function(){setTimeout(avvia,300);});
/* per i conti condivisi (condivisi.js): cifrare la chiave privata con la frase segreta, senza esporre la chiave */
window.__sync={sincronizza:sincronizza,pronto:function(){return !!(S&&CK);},uid:function(){return S&&S.uid;},cifra:function(t){if(!CK)return Promise.reject(new Error('Chiave non aperta'));return cifra(t);},decifra:function(t){if(!CK)return Promise.reject(new Error('Chiave non aperta'));return decifra(t);},stato:function(){return {accesso:!!S,email:S&&S.email,chiave:!!CK,aal:S&&aal(),meta:meta,err:st.err};}};
})();
