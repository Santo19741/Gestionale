/* CONTI CONDIVISI: un conto visto da due (o piu') amici.
   - Ogni utente ha una coppia di chiavi ECDH: la pubblica nel profilo (la vedono gli amici), la privata cifrata con la frase segreta.
   - Ogni conto condiviso ha una sua chiave AES: il creatore la consegna a ogni membro cifrandola per lui.
   - Le voci viaggiano cifrate: il server non legge importi, categorie o note.
   - L'amico entra solo accettando l'invito; il creatore annulla l'invito o lo allontana (e la chiave viene rinnovata). */
(function(){
var URLS='https://vjwyzemxnayvobjffypo.supabase.co',CHIAVE_PUB='sb_publishable_lyp3JHvia3lIBfPivMBWpw_xGoATZiN',LS=localStorage;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function leggi(k,d){try{var v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}}
function sess(){return leggi('syncSessione',null);}
function SY(){return window.__sync;}
function token(){
  var s=sess();if(!s||!s.at)return Promise.reject(new Error('Fai prima l\'accesso'));
  if(Date.now()<s.exp)return Promise.resolve(s.at);
  return (SY()?SY().sincronizza():Promise.resolve()).then(function(){var n=sess();if(!n||Date.now()>=n.exp)throw new Error('Sessione scaduta: accedi di nuovo');return n.at;});
}
function api(path,o){o=o||{};
  return token().then(function(t){
    var h={apikey:CHIAVE_PUB,Authorization:'Bearer '+t,'Content-Type':'application/json'};for(var k in (o.headers||{}))h[k]=o.headers[k];
    return fetch(URLS+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined}).catch(function(){throw new Error('Nessuna connessione');});
  }).then(function(r){return r.text().then(function(x){var j=null;try{j=x?JSON.parse(x):null;}catch(e){}
    if(!r.ok)throw new Error((j&&(j.message||j.msg))||('errore '+r.status));return j;});});
}
function mioId(){var s=sess();return s&&s.uid;}

/* ---------- cifratura ---------- */
function b64(u8){var s='';for(var i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s);}
function deb64(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
var TE=new TextEncoder(),TD=new TextDecoder(),CS=crypto.subtle,EC={name:'ECDH',namedCurve:'P-256'};
function cifraB(u8,k){var iv=crypto.getRandomValues(new Uint8Array(12));return CS.encrypt({name:'AES-GCM',iv:iv},k,u8).then(function(c){var u=new Uint8Array(12+c.byteLength);u.set(iv,0);u.set(new Uint8Array(c),12);return b64(u);});}
function decifraB(t,k){var u=deb64(t);return CS.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12)).then(function(p){return new Uint8Array(p);});}
function cifraT(t,k){return cifraB(TE.encode(t),k);}
function decifraT(t,k){return decifraB(t,k).then(function(u){return TD.decode(u);});}
function aes(raw){return CS.importKey('raw',deb64(raw),{name:'AES-GCM'},false,['encrypt','decrypt']);}
function pubStr(j){return JSON.stringify({crv:j.crv,kty:j.kty,x:j.x,y:j.y});}
function pubOk(s){return typeof s==='string'&&s.length<=300&&/^[A-Za-z0-9_",:{}-]+$/.test(s);}
/* chiave tra me e un altro: ECDH + HKDF -> AES-GCM */
var cacheK={};
function tra(pubS){
  if(cacheK[pubS])return Promise.resolve(cacheK[pubS]);
  var j=JSON.parse(pubS);
  return CS.importKey('jwk',{crv:'P-256',kty:'EC',x:j.x,y:j.y,ext:true},EC,false,[]).then(function(pk){
    return CS.deriveBits({name:'ECDH',public:pk},mio.priv,256);
  }).then(function(bits){return CS.importKey('raw',bits,'HKDF',false,['deriveKey']);}).then(function(h){
    return CS.deriveKey({name:'HKDF',hash:'SHA-256',salt:TE.encode('gestionale'),info:TE.encode('conto-condiviso')},h,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }).then(function(k){cacheK[pubS]=k;return k;});
}

/* ---------- le mie chiavi (parte 2) ---------- */
var mio={priv:null,pub:null};
function idb(){return new Promise(function(ok,ko){var r=indexedDB.open('gestionale-cond',1);r.onupgradeneeded=function(){r.result.createObjectStore('k');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){ko(r.error);};});}
function idbGet(k){return idb().then(function(db){return new Promise(function(ok){var q=db.transaction('k','readonly').objectStore('k').get(k);q.onsuccess=function(){ok(q.result);};q.onerror=function(){ok(null);};});}).catch(function(){return null;});}
function idbPut(k,v){return idb().then(function(db){return new Promise(function(ok){var t=db.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=function(){ok();};t.onerror=function(){ok();};});}).catch(function(){});}
function importaPriv(jwk){return CS.importKey('jwk',jwk,EC,false,['deriveBits']).then(function(p){mio.priv=p;mio.pub=pubStr(jwk);
  return idbPut('ecdh-'+mioId(),{priv:p,pub:mio.pub});});}
function chiaviMie(){
  if(mio.priv&&mio.uid===mioId())return pubblica();
  mio={priv:null,pub:null,uid:mioId()};
  return idbGet('ecdh-'+mioId()).then(function(x){
    if(x&&x.priv&&x.pub){mio.priv=x.priv;mio.pub=x.pub;return;}
    return api('/rest/v1/dati?select=contenuto&chiave=eq._ecdh').then(function(r){
      if(r&&r[0])return SY().decifra(r[0].contenuto).then(function(t){return importaPriv(JSON.parse(t));});
      /* prima volta: nuova coppia di chiavi; la privata va sul server cifrata con la frase segreta */
      var jp;
      return CS.generateKey(EC,true,['deriveBits']).then(function(kp){return CS.exportKey('jwk',kp.privateKey);}).then(function(j){jp=j;return SY().cifra(JSON.stringify(j));})
        .then(function(enc){return api('/rest/v1/dati?on_conflict=utente,chiave',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:[{utente:mioId(),chiave:'_ecdh',contenuto:enc}]});})
        .then(function(){return api('/rest/v1/dati?select=contenuto&chiave=eq._ecdh');})
        .then(function(r2){/* se un altro telefono l'ha creata un attimo prima, vince quella sul server */
          return r2&&r2[0]?SY().decifra(r2[0].contenuto).then(function(t){return importaPriv(JSON.parse(t));}):importaPriv(jp);});
    });
  }).then(pubblica);
}
/* la chiave pubblica va nel profilo (serve il #tag): riprovo finche' non c'e' */
function pubblica(){
  if(mio.pubblicata===mio.pub)return Promise.resolve();
  return api('/rest/v1/profili?select=chiave_pub').then(function(r){
    if(!r||!r[0])return;
    if(r[0].chiave_pub===mio.pub){mio.pubblicata=mio.pub;return;}
    return api('/rest/v1/profili?utente=eq.'+mioId(),{method:'PATCH',headers:{Prefer:'return=minimal'},body:{chiave_pub:mio.pub}}).then(function(){mio.pubblicata=mio.pub;});
  });
}

/* ---------- stato sul telefono ---------- */
function cnL(){var c=leggi('conti',null);if(!c||!c.lista||!c.lista.length)c={lista:[{id:'c1',nome:'Principale'}],base:{},att:'t'};if(!c.base)c.base={};return c;}
/* dopo ogni modifica avviso conti.js, che tiene l'elenco in memoria e altrimenti lo riscriverebbe vecchio */
function cnS(c){LS.setItem('conti',JSON.stringify(c));try{if(typeof window.__contiRicarica==='function')window.__contiRicarica();}catch(e){}}
/* condivisi: per ogni conto (uuid) le chiavi, l'ultimo aggiornamento letto e l'impronta di ogni voce inviata */
var cs=leggi('condivisi',{});if(cs.uid&&cs.uid!==mioId())cs={};
function csS(){cs.uid=mioId();LS.setItem('condivisi',JSON.stringify(cs));}
var st={inviti:[],amici:[],persone:{},occ:false,err:'',pronto:false};
function voceN(v){var o={},k=Object.keys(v).filter(function(x){return x!=='all'&&x!=='conto'&&x!=='autore';}).sort();k.forEach(function(x){o[x]=v[x];});return JSON.stringify(o);}
function impronta(s){var h1=0xdeadbeef,h2=0x41c6ce57;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (h2>>>0).toString(36)+(h1>>>0).toString(36);}
function contoDi(uuid){return cnL().lista.filter(function(c){return c.cond===uuid;})[0];}
function chiaveDi(uuid,ver){var c=cs[uuid];var raw=c&&c.chiavi&&c.chiavi[ver];return raw?aes(raw):Promise.reject(new Error('chiave mancante'));}
function vociG(){try{return voci;}catch(e){return [];}}
function salvaVoci(){try{if(typeof salvaTutto==='function')salvaTutto();else LS.setItem('voci',JSON.stringify(voci));}catch(e){}}
function ridisegna(){try{if(typeof disegna==='function')disegna();}catch(e){}}

/* ---------- sincronizzazione ---------- */
var inCorso=null,ancora=false;
function sinc(){
  if(!SY()||!SY().pronto()||!sess())return Promise.resolve();
  if(inCorso){ancora=true;return inCorso;}
  inCorso=chiaviMie().then(function(){
    return Promise.all([
      api('/rest/v1/conti_membri?select=conto,utente,stato,chiave,da_pub,versione&utente=eq.'+mioId()),
      api('/rest/v1/conti_cond?select=id,creatore,nome,versione'),
      api('/rest/v1/rpc/amici_elenco',{method:'POST',body:{}}).catch(function(){return [];})
    ]);
  }).then(function(r){
    var mie=r[0]||[],conti=r[1]||[];st.amici=(r[2]||[]).filter(function(a){return a.relazione==='amico';});
    var perId={};conti.forEach(function(c){perId[c.id]=c;});
    var p=Promise.resolve(),inviti=[],ok=[];
    mie.forEach(function(m){var c=perId[m.conto];if(!c)return;
      p=p.then(function(){return tra(m.da_pub).then(function(k){return decifraB(m.chiave,k);}).then(function(raw){
        var x=cs[m.conto]||(cs[m.conto]={h:{},chiavi:{}});x.chiavi[m.versione]=b64(raw);x.ruolo=c.creatore===mioId()?'c':'m';
        return aes(b64(raw)).then(function(k){return decifraT(c.nome,k);}).then(function(n){
          if(m.stato==='invito')inviti.push({conto:m.conto,nome:n,creatore:c.creatore});
          else ok.push({id:m.conto,nome:n,ver:c.versione,creatore:c.creatore});
        });
      }).catch(function(){/* chiave illeggibile: invito rovinato o vecchio, lo ignoro */});});
    });
    return p.then(function(){st.inviti=inviti;return allinea(ok);});
  }).then(function(){st.err='';st.pronto=true;csS();disegnaTutto();},function(e){st.err=e.message||String(e);disegnaTutto();})
  .then(function(){inCorso=null;if(ancora){ancora=false;return sinc();}});
  return inCorso;
}
/* allinea l'elenco dei conti del telefono con i conti condivisi di cui faccio parte */
function allinea(ok){
  var c=cnL(),cambiato=false,vv=vociG(),tolte=false;
  var ids={};ok.forEach(function(o){ids[o.id]=1;});
  /* conti da cui sono uscito (allontanato, amicizia finita, conto cancellato) */
  c.lista.slice().forEach(function(x){
    if(!x.cond||ids[x.cond])return;
    delete cs[x.cond];
    if(x.ospite){
      for(var i=vv.length-1;i>=0;i--)if(vv[i].conto===x.id){vv.splice(i,1);tolte=true;}
      c.lista=c.lista.filter(function(y){return y!==x;});delete c.base[x.id];if(c.att===x.id)c.att='t';
    }else{delete x.cond;}
    cambiato=true;
  });
  /* conti nuovi (appena accettati, o un altro telefono) */
  ok.forEach(function(o){
    var x=c.lista.filter(function(y){return y.cond===o.id;})[0];
    if(!x){x={id:'s'+o.id.replace(/-/g,'').slice(0,10),nome:o.nome.slice(0,16),cond:o.id};if(o.creatore!==mioId())x.ospite=true;c.lista.push(x);cambiato=true;}
    cs[o.id].ver=o.ver;cs[o.id].lid=x.id;
  });
  if(cambiato)cnS(c);
  if(tolte)salvaVoci();
  var p=Promise.resolve();
  ok.forEach(function(o){p=p.then(function(){return sincConto(o);});});
  return p.then(function(){if(cambiato||tolte)ridisegnaConti();});
}
function ridisegnaConti(){
  /* conti.js tiene il suo elenco in memoria: lo ricarico dalla pagina, senza perdere voci */
  try{if(typeof window.__contiRicarica==='function')window.__contiRicarica();}catch(e){}
  ridisegna();
}
function sincConto(o){
  var x=cs[o.id],lid=x.lid,uid=mioId(),cambiate=false,K;
  return chiaveDi(o.id,o.ver).then(function(k){K=k;
    /* persone del conto (nomi per le iniziali e per la gestione) */
    return api('/rest/v1/rpc/cc_persone',{method:'POST',body:{c:o.id}}).then(function(pp){st.persone[o.id]=pp||[];},function(){});
  }).then(function(){
    var q='/rest/v1/conti_voci?select=id,contenuto,versione,autore,aggiornato&conto=eq.'+o.id+'&order=aggiornato.asc';
    if(x.ultimo)q+='&aggiornato=gte.'+encodeURIComponent(x.ultimo);
    return api(q);
  }).then(function(righe){
    var vv=vociG(),p=Promise.resolve();
    (righe||[]).forEach(function(r){p=p.then(function(){
      if(!x.ultimo||r.aggiornato>x.ultimo)x.ultimo=r.aggiornato;
      if(r.id==='_info'){
        if(!r.contenuto||x.ruolo==='c')return;
        return chiaveDi(o.id,r.versione).then(function(k){return decifraT(r.contenuto,k);}).then(function(t){
          var inf=JSON.parse(t),c=cnL(),e=c.lista.filter(function(y){return y.id===lid;})[0];if(!e)return;
          var nome=String(inf.nome||e.nome).slice(0,16),base=+inf.base||0;
          if(e.nome!==nome||(+c.base[lid]||0)!==base){e.nome=nome;c.base[lid]=base;cnS(c);cambiate=true;}
        }).catch(function(){});
      }
      var i=-1;for(var j=0;j<vv.length;j++)if(String(vv[j].id)===r.id){i=j;break;}
      if(!r.contenuto){if(i>=0&&vv[i].conto===lid){vv.splice(i,1);cambiate=true;}x.h[r.id]='-';return;}
      return chiaveDi(o.id,r.versione).then(function(k){return decifraT(r.contenuto,k);}).then(function(t){
        var v=JSON.parse(t);
        /* la voce arriva da un altro telefono: la controllo come un backup (niente codice nascosto nei campi) */
        if(!v||typeof v!=='object'||Array.isArray(v)||String(v.id)!==r.id||!/^\d{1,16}$/.test(r.id))return;
        if(typeof backupSicuro==='function'&&backupSicuro({voci:[v]}))return;
        if(['e','u','a'].indexOf(v.tipo)<0||!/^\d{4}-\d{2}-\d{2}$/.test(String(v.data||'')))return;
        v.id=Number(r.id);
        if(i>=0&&vv[i].conto!==lid)return;/* stesso numero in un altro conto: non tocco */
        var hh=impronta(voceN(v));x.h[r.id]=hh;
        var vecchia=i>=0?vv[i]:null;
        if(vecchia&&impronta(voceN(vecchia))===hh&&vecchia.autore===r.autore)return;
        v.conto=lid;v.autore=r.autore;v.all=vecchia&&vecchia.all||[];
        if(typeof v.imp!=='number')v.imp=+v.imp||0;
        if(i>=0)vv[i]=v;else vv.push(v);cambiate=true;
      }).catch(function(){});
    });});
    return p;
  }).then(function(){
    /* invio le mie modifiche */
    var vv=vociG(),righe=[],presenti={},p=Promise.resolve();
    vv.forEach(function(v){if(v.conto!==lid)return;var id=String(v.id);presenti[id]=1;
      if(!/^[A-Za-z0-9_.-]{1,40}$/.test(id))return;
      var n=voceN(v),hh=impronta(n);
      if(x.h[id]!==hh)p=p.then(function(){return cifraT(n,K).then(function(enc){righe.push({conto:o.id,id:id,contenuto:enc,versione:o.ver,_h:hh});});});
      if(!v.autore){v.autore=uid;}
    });
    Object.keys(x.h).forEach(function(id){if(id!=='_info'&&x.h[id]!=='-'&&!presenti[id])righe.push({conto:o.id,id:id,contenuto:null,versione:o.ver,_h:'-'});});
    if(x.ruolo==='c'){var c=cnL(),e=c.lista.filter(function(y){return y.id===lid;})[0];
      if(e){var inf=JSON.stringify({nome:e.nome,base:+c.base[lid]||0}),hi=impronta(inf);
        if(x.h._info!==hi)p=p.then(function(){return cifraT(inf,K).then(function(enc){righe.push({conto:o.id,id:'_info',contenuto:enc,versione:o.ver,_h:hi});});});}}
    return p.then(function(){
      if(!righe.length)return;
      var corpo=righe.map(function(r){return {conto:r.conto,id:r.id,contenuto:r.contenuto,versione:r.versione};});
      return api('/rest/v1/conti_voci?on_conflict=conto,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:corpo})
        .then(function(){righe.forEach(function(r){x.h[r.id]=r._h;});});
    });
  }).then(function(){
    if(cambiate){salvaVoci();ridisegna();}
    if(x.ruolo==='c')return controllaMembri(o);
  });
}
/* il creatore: se qualcuno e' uscito (allontanato o non piu' amico) la chiave del conto si rinnova */
function controllaMembri(o){
  var x=cs[o.id],ora=(st.persone[o.id]||[]).map(function(p){return p.utente;}).sort();
  if(!x.membri){x.membri=ora;return;}
  var uscito=x.membri.some(function(u){return ora.indexOf(u)<0;});
  x.membri=ora;
  if(uscito)return rinnova(o.id);
}
function rinnova(uuid){
  var x=cs[uuid],nuova,raw,ver;
  return api('/rest/v1/conti_cond?select=versione,nome&id=eq.'+uuid).then(function(r){
    ver=(r[0].versione||1)+1;
    return CS.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
  }).then(function(k){return CS.exportKey('raw',k);}).then(function(rb){raw=b64(new Uint8Array(rb));return aes(raw);}).then(function(k){nuova=k;
    var e=contoDi(uuid);return cifraT(e?e.nome:'Conto',nuova);
  }).then(function(nomeEnc){return api('/rest/v1/conti_cond?id=eq.'+uuid,{method:'PATCH',headers:{Prefer:'return=minimal'},body:{versione:ver,nome:nomeEnc}});
  }).then(function(){x.chiavi[ver]=raw;x.ver=ver;
    return api('/rest/v1/conti_membri?select=utente,stato&conto=eq.'+uuid);
  }).then(function(mm){
    /* nuova chiave per chi resta (anche gli invitati) */
    var pubs={};st.amici.forEach(function(a){pubs[a.utente]=a.chiave_pub;});pubs[mioId()]=mio.pub;
    var p=Promise.resolve();
    (mm||[]).forEach(function(m){var pk=pubs[m.utente];
      p=p.then(function(){
        if(!pubOk(pk))return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+m.utente,{method:'DELETE'});
        return tra(pk).then(function(k){return cifraB(deb64(raw),k);}).then(function(enc){
          return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+m.utente,{method:'PATCH',headers:{Prefer:'return=minimal'},body:{chiave:enc,da_pub:mio.pub,versione:ver}});});
      });});
    return p;
  }).then(function(){
    /* riscrivo tutte le voci con la nuova chiave */
    return api('/rest/v1/conti_voci?select=id,contenuto,versione&conto=eq.'+uuid);
  }).then(function(righe){
    var p=Promise.resolve(),nuove=[];
    (righe||[]).forEach(function(r){p=p.then(function(){
      if(!r.contenuto){nuove.push({conto:uuid,id:r.id,contenuto:null,versione:ver});return;}
      return chiaveDi(uuid,r.versione).then(function(k){return decifraT(r.contenuto,k);}).then(function(t){return cifraT(t,nuova);})
        .then(function(enc){nuove.push({conto:uuid,id:r.id,contenuto:enc,versione:ver});},function(){});
    });});
    return p.then(function(){
      var q=Promise.resolve();
      for(var i=0;i<nuove.length;i+=200)(function(b){q=q.then(function(){return api('/rest/v1/conti_voci?on_conflict=conto,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:b});});})(nuove.slice(i,i+200));
      return q;
    });
  }).then(function(){Object.keys(x.chiavi).forEach(function(v){if(+v!==ver)delete x.chiavi[v];});x.ultimo=null;csS();});
}

/* ---------- azioni ---------- */
var AZ={
  /* condividi un conto (la prima volta crea il conto condiviso) e invita un amico */
  invita:function(lid,amico){
    var c=cnL(),e=c.lista.filter(function(y){return y.id===lid;})[0];if(!e)throw new Error('Conto non trovato');
    if(!pubOk(amico.chiave_pub))throw new Error(amico.nome+' deve prima aprire l\'app aggiornata');
    var uuid=e.cond,p=chiaviMie();
    if(!uuid){
      var raw,K;uuid=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,function(n){return (n^crypto.getRandomValues(new Uint8Array(1))[0]&15>>n/4).toString(16);});
      p=p.then(function(){return CS.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);})
        .then(function(k){return CS.exportKey('raw',k);}).then(function(rb){raw=b64(new Uint8Array(rb));return aes(raw);})
        .then(function(k){K=k;return cifraT(e.nome,K);})
        .then(function(n){return api('/rest/v1/conti_cond',{method:'POST',headers:{Prefer:'return=minimal'},body:{id:uuid,nome:n}});})
        .then(function(){return tra(mio.pub);}).then(function(k){return cifraB(deb64(raw),k);})
        .then(function(enc){return api('/rest/v1/conti_membri',{method:'POST',headers:{Prefer:'return=minimal'},body:{conto:uuid,utente:mioId(),chiave:enc,da_pub:mio.pub,versione:1}});})
        .then(function(){var c2=cnL(),e2=c2.lista.filter(function(y){return y.id===lid;})[0];if(e2){e2.cond=uuid;delete e2.ospite;cnS(c2);}
          cs[uuid]={h:{},chiavi:{1:raw},ver:1,lid:lid,ruolo:'c'};csS();ridisegnaConti();});
    }
    return p.then(function(){
      var x=cs[uuid];if(!x||!x.chiavi[x.ver])return sinc().then(function(){x=cs[uuid];if(!x||!x.chiavi[x.ver])throw new Error('Chiave del conto non disponibile');return x;});return x;
    }).then(function(x){return tra(amico.chiave_pub).then(function(k){return cifraB(deb64(x.chiavi[x.ver]),k);}).then(function(enc){
      return api('/rest/v1/conti_membri',{method:'POST',headers:{Prefer:'return=minimal'},body:{conto:uuid,utente:amico.utente,chiave:enc,da_pub:mio.pub,versione:x.ver}});});
    }).then(function(){return sinc();});
  },
  annulla:function(uuid,u){return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+u,{method:'DELETE'}).then(function(){return sinc();});},
  allontana:function(uuid,u,nome){
    if(!confirm('Allontanare '+nome+' dal conto? Non vedrà più le voci nuove'))return;
    return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+u,{method:'DELETE'}).then(function(){return rinnova(uuid);}).then(function(){
      var x=cs[uuid];if(x)x.membri=null;return sinc();});
  },
  accetta:function(uuid){return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+mioId(),{method:'PATCH',headers:{Prefer:'return=representation'},body:{stato:'ok'}})
    .then(function(r){if(!r||!r.length)throw new Error('Invito non più valido');return sinc();});},
  rifiuta:function(uuid){return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+mioId(),{method:'DELETE'}).then(function(){return sinc();});},
  esci:function(uuid,nome){
    if(!confirm('Uscire dal conto '+nome+'? Le sue voci spariranno da questo telefono'))return;
    return api('/rest/v1/conti_membri?conto=eq.'+uuid+'&utente=eq.'+mioId(),{method:'DELETE'}).then(function(){return sinc();});
  },
  smetti:function(uuid,nome){
    if(!confirm('Smettere di condividere '+nome+'? Il conto resta a te, solo sul tuo account'))return;
    return api('/rest/v1/conti_cond?id=eq.'+uuid,{method:'DELETE'}).then(function(){
      var c=cnL();c.lista.forEach(function(y){if(y.cond===uuid)delete y.cond;});cnS(c);delete cs[uuid];csS();ridisegnaConti();chiudi();return sinc();});
  }
};

/* ---------- aspetto ---------- */
var cssT='#ccFoglio{position:fixed;inset:0;z-index:60;display:none}#ccFoglio.on{display:block}'+
'#ccFoglio .ov{position:absolute;inset:0;background:var(--overlay,rgba(0,0,0,.6))}'+
'#ccFoglio .fg{position:absolute;left:0;right:0;bottom:0;max-height:85vh;overflow:auto;background:var(--sup,#161a18);color:var(--testo);border-radius:20px 20px 0 0;border-top:1px solid var(--bordo);padding:8px 16px 24px;box-sizing:border-box}'+
'#ccFoglio .mani{width:36px;height:4px;border-radius:2px;background:var(--muto,#6f7873);opacity:.6;margin:0 auto 12px}'+
'#ccFoglio h3{margin:0 0 4px;font-size:17px;font-weight:500}.ccNota{font-size:13px;color:var(--sub);line-height:1.45;margin:0 0 12px}'+
'.ccRiga{display:flex;align-items:center;gap:12px;min-height:52px;border-bottom:1px solid var(--bordo)}.ccRiga:last-child{border-bottom:0}'+
'.ccTx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ccTx b{font-weight:500;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ccTx small{color:var(--sub);font-size:13px}'+
'.ccAv{position:relative;flex:none;width:40px;height:40px;border-radius:50%;background:rgba(120,160,140,.16);display:flex;align-items:center;justify-content:center;font-weight:500;font-size:16px;color:var(--testo)}'+
'.ccAv svg,.ccIc svg,.ccCond svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}'+
'.ccSez{font-size:13px;color:var(--sub);margin:16px 0 4px}.ccSez span{margin-left:6px;opacity:.7}'+
'.ccB{flex:none;border:0;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:500;background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c)}.ccB.q{background:transparent;color:var(--sub);font-weight:400;padding:8px}.ccB.r{background:transparent;color:var(--rosso,#f0675b);font-weight:400;padding:8px}'+
'.ccB:disabled{opacity:.5}.ccIc{flex:none;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0}.ccIc.si{color:var(--verde,#3ccf7e)}'+
'.ccMsg{font-size:13px;margin-top:8px;color:var(--rosso,#f0675b)}.ccMsg:empty{display:none}'+
'.ccCond{flex:none;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0}.ccCond.on{color:var(--verde,#3ccf7e)}'+
'#cnSel button .ccChip{width:14px;height:14px;margin-right:6px;vertical-align:-2px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}'+
'.ccAut{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:rgba(120,160,140,.16);font-size:11px;font-weight:500;margin-right:6px;color:var(--testo)}'+
'#ccInv{display:none}#ccInv.on{display:block}';
var cssE=document.createElement('style');cssE.textContent=cssT;document.head.appendChild(cssE);
var IC={persone:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  aggiungi:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  conto:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/>',si:'<path d="M20 6 9 17l-5-5"/>',no:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'};
function svg(n,cl){return '<svg '+(cl?'class="'+cl+'" ':'')+'viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}
function iniz(n){return esc(String(n||'?').trim().charAt(0).toUpperCase()||'?');}
function nomeDi(uuid,u){
  if(u===mioId()){var p=leggi('profilo',{});return (p&&p.nome)||'Tu';}
  var pp=(st.persone[uuid]||[]).filter(function(x){return x.utente===u;})[0];if(pp)return pp.nome||pp.tag;
  var a=st.amici.filter(function(x){return x.utente===u;})[0];return a?(a.nome||a.tag):'?';
}

/* foglio "Condividi" */
var fg=document.createElement('div');fg.id='ccFoglio';fg.innerHTML='<div class="ov"></div><div class="fg" role="dialog" aria-modal="true"></div>';document.body.appendChild(fg);
fg.querySelector('.ov').onclick=chiudi;
var aperto=null,msgF='';
function chiudi(){fg.classList.remove('on');aperto=null;msgF='';}
function apri(lid){aperto=lid;msgF='';fg.classList.add('on');disegnaFoglio();sinc();}
function disegnaFoglio(){
  if(!aperto)return;
  var c=cnL(),e=c.lista.filter(function(y){return y.id===aperto;})[0],box=fg.querySelector('.fg');
  if(!e){chiudi();return;}
  var uuid=e.cond,io=mioId(),h='<div class="mani"></div>';
  var pers=uuid?(st.persone[uuid]||[]):[];
  var dentro={};pers.forEach(function(p){dentro[p.utente]=p;});
  if(e.ospite){
    var cr=pers.filter(function(p){return p.creatore;})[0];
    h+='<h3>'+esc(e.nome)+'</h3><p class="ccNota">Condiviso da '+esc(cr?(cr.nome||cr.tag):'un amico')+'</p>';
    pers.forEach(function(p){if(p.stato!=='ok')return;h+='<div class="ccRiga"><div class="ccAv">'+iniz(p.utente===io?nomeDi(uuid,io):(p.nome||p.tag))+'</div><div class="ccTx"><b>'+esc(p.utente===io?'Tu':(p.nome||p.tag))+'</b><small>'+(p.creatore?'Ha creato il conto':'Vede e aggiunge voci')+'</small></div></div>';});
    h+='<div style="margin-top:16px"><button class="ccB r" data-cc="esci" data-c="'+esc(uuid)+'" data-n="'+esc(e.nome)+'" style="padding-left:0">Esci dal conto</button></div>';
  }else{
    var altri=pers.filter(function(p){return p.utente!==io;});
    h+='<h3>'+(uuid&&altri.length?esc(e.nome):'Condividi '+esc(e.nome))+'</h3>';
    h+='<p class="ccNota">'+(uuid&&altri.length?'Condiviso · creato da te':'Vedrà tutte le voci del conto, anche quelle passate. Gli altri conti restano tuoi')+'</p>';
    if(uuid&&altri.length){
      h+='<div class="ccRiga"><div class="ccAv">'+iniz(nomeDi(uuid,io))+'</div><div class="ccTx"><b>'+esc(nomeDi(uuid,io))+'</b><small>Tu</small></div></div>';
      altri.forEach(function(p){
        h+='<div class="ccRiga"><div class="ccAv">'+iniz(p.nome||p.tag)+'</div><div class="ccTx"><b>'+esc(p.nome||p.tag)+'</b><small>'+(p.stato==='ok'?'Vede e aggiunge voci':'In attesa')+'</small></div>'+
          (p.stato==='ok'?'<button class="ccB r" data-cc="allontana" data-c="'+esc(uuid)+'" data-u="'+esc(p.utente)+'" data-n="'+esc(p.nome||p.tag)+'">Allontana</button>'
                         :'<button class="ccB q" data-cc="annulla" data-c="'+esc(uuid)+'" data-u="'+esc(p.utente)+'">Annulla invito</button>')+'</div>';
      });
    }
    var liberi=st.amici.filter(function(a){return !dentro[a.utente];});
    h+='<div class="ccSez">Amici</div>';
    if(!st.pronto&&!st.amici.length)h+='<p class="ccNota">Caricamento…</p>';
    else if(!liberi.length)h+='<p class="ccNota">'+(st.amici.length?'Hai già invitato tutti i tuoi amici':'Aggiungi prima un amico dalla pagina Amici')+'</p>';
    liberi.forEach(function(a){var ok=pubOk(a.chiave_pub);
      h+='<div class="ccRiga"><div class="ccAv">'+iniz(a.nome||a.tag)+'</div><div class="ccTx"><b>'+esc(a.nome||a.tag)+'</b><small>'+(ok?'#'+esc(a.tag):'Deve aprire l\'app aggiornata')+'</small></div>'+
        '<button class="ccB" data-cc="invita" data-u="'+esc(a.utente)+'"'+(ok?'':' disabled')+'>Invita</button></div>';});
    if(uuid&&altri.length)h+='<p class="ccNota" style="margin-top:12px">Se allontani qualcuno o non siete più amici, il conto resta solo a te</p>';
    if(uuid&&!altri.length)h+='<div style="margin-top:12px"><button class="ccB q" data-cc="smetti" data-c="'+esc(uuid)+'" data-n="'+esc(e.nome)+'" style="padding-left:0">Smetti di condividere</button></div>';
  }
  h+='<div class="ccMsg">'+esc(msgF)+'</div>';
  box.innerHTML=h;
}
function fai(fn){return function(){if(st.occ)return;st.occ=true;msgF='';var b=this;b.disabled=true;
  Promise.resolve().then(fn).then(function(){st.occ=false;disegnaTutto();},function(e){st.occ=false;msgF=e&&e.message||String(e);disegnaTutto();});};}
fg.addEventListener('click',function(ev){
  var b=ev.target.closest('button[data-cc]');if(!b)return;
  var az=b.getAttribute('data-cc'),uuid=b.getAttribute('data-c'),u=b.getAttribute('data-u'),n=b.getAttribute('data-n');
  fai(function(){
    if(az==='invita'){var a=st.amici.filter(function(x){return x.utente===u;})[0];return AZ.invita(aperto,a);}
    if(az==='annulla')return AZ.annulla(uuid,u);
    if(az==='allontana')return AZ.allontana(uuid,u,n);
    if(az==='esci')return Promise.resolve(AZ.esci(uuid,n)).then(function(){if(!contoDi(uuid))chiudi();});
    if(az==='smetti')return AZ.smetti(uuid,n);
  }).call(b);
});

/* Impostazioni > Conti: icona per condividere, niente "Elimina" sui conti condivisi */
function decoraConti(){
  var card=document.getElementById('cnCard');if(!card)return;
  var c=cnL();
  card.querySelectorAll('.cnRiga').forEach(function(r){
    var inp=r.querySelector('input[data-n]');if(!inp)return;
    var id=inp.getAttribute('data-n'),e=c.lista.filter(function(y){return y.id===id;})[0];if(!e)return;
    var x=r.querySelector('[data-x]');if(x)x.style.display=e.cond?'none':'';
    if(e.ospite){inp.readOnly=true;var bi=r.querySelector('input[data-b]');if(bi)bi.readOnly=true;}
    var b=r.querySelector('.ccCond');
    if(!b){b=document.createElement('button');b.className='ccCond';b.type='button';r.appendChild(b);b.onclick=function(){apri(id);};}
    var cond=!!e.cond;var k=cond?'on':'off';if(b.dataset.k!==k){b.dataset.k=k;b.className='ccCond'+(cond?' on':'');b.innerHTML=svg(cond?'persone':'aggiungi');}
    b.setAttribute('aria-label',cond?'Conto condiviso':'Condividi');b.title=cond?'Conto condiviso':'Condividi';
  });
}
var obsT=0;
function osserva(){var card=document.getElementById('cnCard');if(!card)return;new MutationObserver(function(){clearTimeout(obsT);obsT=setTimeout(decoraConti,0);}).observe(card,{childList:true});decoraConti();}

/* Home: icona sui conti condivisi nel selettore, iniziale di chi ha scritto la voce */
function decoraHome(){
  var c=cnL(),cond={};c.lista.forEach(function(y){if(y.cond)cond[y.id]=y.cond;});
  document.querySelectorAll('#cnSel button[data-k]').forEach(function(b){var k=b.getAttribute('data-k');
    if(cond[k]&&!b.querySelector('.ccChip'))b.insertAdjacentHTML('afterbegin',svg('persone','ccChip'));});
  if(!Object.keys(cond).length)return;
  var perId={};vociG().forEach(function(v){if(cond[v.conto]&&v.autore)perId[String(v.id)]=v;});
  /* id della voce: prima data-id, poi l'onclick per le righe dei moduli vecchi */
  document.querySelectorAll('#lista .riga[data-id],#lista .riga[onclick^="mostra("]').forEach(function(r){
    if(r.querySelector('.ccAut'))return;
    var id=r.getAttribute('data-id');
    if(!id){var m=/mostra\((\d+)\)/.exec(r.getAttribute('onclick')||'');if(!m)return;id=m[1];}
    var v=perId[id];if(!v)return;var s=r.children[1];if(!s)return;
    var n=nomeDi(cond[v.conto],v.autore);
    s.insertAdjacentHTML('afterbegin','<span class="ccAut" title="'+esc(n)+'">'+iniz(n)+'</span>');
  });
}
var oDis=window.disegna;
if(typeof oDis==='function')window.disegna=function(){var r=oDis.apply(this,arguments);try{decoraHome();}catch(e){}return r;};

/* inviti: in Amici e nella campanella */
function disegnaInviti(){
  var am=document.getElementById('amici'),box=document.getElementById('ccInv');
  if(am&&!box){box=document.createElement('div');box.className='card';box.id='ccInv';var cd=document.getElementById('amCard');am.insertBefore(box,cd||null);
    box.addEventListener('click',function(ev){var b=ev.target.closest('button[data-cc]');if(!b)return;var az=b.getAttribute('data-cc'),u=b.getAttribute('data-c');
      fai(function(){return az==='accetta'?AZ.accetta(u):AZ.rifiuta(u);}).call(b);});}
  if(box){
    if(!st.inviti.length){box.classList.remove('on');box.innerHTML='';}
    else{box.classList.add('on');
      box.innerHTML='<div class="ccSez" style="margin-top:0">Inviti ai conti<span>'+st.inviti.length+'</span></div>'+st.inviti.map(function(i){
        var cr=st.amici.filter(function(a){return a.utente===i.creatore;})[0];
        return '<div class="ccRiga"><div class="ccAv">'+svg('conto')+'</div><div class="ccTx"><b>'+esc(i.nome)+'</b><small>da '+esc(cr?(cr.nome||cr.tag)+' · #'+cr.tag:'un amico')+'</small></div>'+
          '<button class="ccIc si" data-cc="accetta" data-c="'+esc(i.conto)+'" aria-label="Accetta" title="Accetta">'+svg('si')+'</button>'+
          '<button class="ccIc" data-cc="rifiuta" data-c="'+esc(i.conto)+'" aria-label="Rifiuta" title="Rifiuta">'+svg('no')+'</button></div>';}).join('')+
        '<div class="ccMsg">'+(aperto?'':esc(msgF))+'</div>';}
  }
  var h=document.getElementById('home'),a=document.getElementById('ccAvv');
  if(h&&!a){a=document.createElement('div');a.id='ccAvv';a.className='avviso';a.style.display='none';a.onclick=function(){if(typeof vai==='function')vai('amici');};h.insertBefore(a,h.firstChild);}
  if(a){var t=st.inviti.length?(st.inviti.length===1?'Invito al conto '+st.inviti[0].nome:st.inviti.length+' inviti a conti condivisi'):'';
    if(a.textContent!==t){a.textContent=t;a.style.display=t?'':'none';}}
}
function disegnaTutto(){disegnaInviti();disegnaFoglio();decoraConti();try{decoraHome();}catch(e){}}

/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>25. Conti condivisi</summary><div><p>In <b>Impostazioni → Conti</b> tocca l\'icona accanto a un conto e scegli <b>Invita</b> vicino a un amico. Finché non accetta lo vedi <b>In attesa</b>, con <b>Annulla invito</b>.</p><p>L\'amico trova l\'invito nella pagina <b>Amici</b> e nella campanella: con ✓ il conto compare anche a lui, con tutte le voci, anche quelle passate. Tutti e due potete aggiungere, modificare e cancellare voci; l\'iniziale accanto a una voce dice chi l\'ha scritta. Gli allegati restano solo sul telefono di chi li ha messi.</p><p>Chi ha creato il conto può <b>Allontanare</b> l\'altro quando vuole: da quel momento il conto ha una chiave nuova e l\'altro non vede più le voci. Se non siete più amici succede lo stesso. Il conto resta sempre a chi l\'ha creato. Chi è stato invitato può uscire con <b>Esci dal conto</b>.</p><p>Le voci viaggiano cifrate: il server non legge importi, categorie o note.</p></div></details>');
})();

/* avvio: appena la chiave del telefono e' aperta, poi ogni minuto e quando torni nell'app */
var tV=0;
var oSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(k){var r=oSet.apply(this,arguments);if(this===LS&&(k==='voci'||k==='conti')&&!inCorso){clearTimeout(tV);tV=setTimeout(sinc,3000);}return r;};
var oVai=window.vai;
if(typeof oVai==='function')window.vai=function(p){var r=oVai.apply(this,arguments);if(p==='impostazioni')setTimeout(decoraConti,0);if(p==='amici'){disegnaInviti();sinc();}return r;};
function parti(n){if(SY()&&SY().pronto()){sinc();return;}if(n<60)setTimeout(function(){parti(n+1);},2000);}
osserva();parti(0);
setInterval(function(){if(!document.hidden)sinc();},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)sinc();});
window.addEventListener('statoSync',function(){mio={priv:null,pub:null};sinc();});
window.__condivisi={sinc:sinc,stato:function(){return {inviti:st.inviti,amici:st.amici,persone:st.persone,cs:cs,err:st.err,mio:mio.pub};},azioni:AZ,apri:apri};
})();
