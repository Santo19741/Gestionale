/* CHAT: messaggi fra amici, cifrati da capo a fondo.
   - La chiave nasce dalle stesse chiavi ECDH dei conti condivisi (le crea e le custodisce condivisi.js),
     ma con un'altra "info" nella derivazione: la chiave della chat e' diversa da quella dei conti.
   - Il server conserva solo testo illeggibile, piu' chi scrive a chi e quando.
   - Si scrive solo a un amico; le regole stanno sul server (Supabase). Qui c'e' solo l'aspetto.
   - I messaggi non restano sul telefono: si rileggono dal server ogni volta che apri la conversazione. */
(function(){
var URLS='https://vjwyzemxnayvobjffypo.supabase.co',CHIAVE_PUB='sb_publishable_lyp3JHvia3lIBfPivMBWpw_xGoATZiN',LS=localStorage;
var LIMITE=200,MAXLEN=2000;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function sess(){try{return JSON.parse(LS.getItem('syncSessione')||'null');}catch(e){return null;}}
function mioId(){var s=sess();return s&&s.uid;}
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

/* ---------- cifratura ---------- */
function b64(u8){var s='';for(var i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s);}
function deb64(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
var TE=new TextEncoder(),TD=new TextDecoder(),CS=crypto.subtle,EC={name:'ECDH',namedCurve:'P-256'};
function cifraT(t,k){var iv=crypto.getRandomValues(new Uint8Array(12));
  return CS.encrypt({name:'AES-GCM',iv:iv},k,TE.encode(t)).then(function(c){var u=new Uint8Array(12+c.byteLength);u.set(iv,0);u.set(new Uint8Array(c),12);return b64(u);});}
function decifraT(t,k){var u=deb64(t);
  return CS.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12)).then(function(p){return TD.decode(p);});}
/* chiave fra me e un altro: ECDH + HKDF -> AES-GCM. L'info 'chat' la tiene separata da quella dei conti */
var cacheK={};
function tra(pubS){
  if(!pubS)return Promise.reject(new Error('manca la chiave pubblica'));
  if(cacheK[pubS])return Promise.resolve(cacheK[pubS]);
  var j;try{j=JSON.parse(pubS);}catch(e){return Promise.reject(new Error('chiave pubblica non valida'));}
  return CS.importKey('jwk',{crv:'P-256',kty:'EC',x:j.x,y:j.y,ext:true},EC,false,[]).then(function(pk){
    return CS.deriveBits({name:'ECDH',public:pk},mio.priv,256);
  }).then(function(bits){return CS.importKey('raw',bits,'HKDF',false,['deriveKey']);}).then(function(h){
    return CS.deriveKey({name:'HKDF',hash:'SHA-256',salt:TE.encode('gestionale'),info:TE.encode('chat')},h,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }).then(function(k){cacheK[pubS]=k;return k;});
}
/* le mie chiavi le crea condivisi.js: qui le rileggo soltanto dal telefono */
var mio={priv:null,pub:null,uid:null};
function idb(){return new Promise(function(ok,ko){var r=indexedDB.open('gestionale-cond',1);r.onupgradeneeded=function(){try{r.result.createObjectStore('k');}catch(e){}};r.onsuccess=function(){ok(r.result);};r.onerror=function(){ko(r.error);};});}
function idbGet(k){return idb().then(function(db){return new Promise(function(ok){var q=db.transaction('k','readonly').objectStore('k').get(k);q.onsuccess=function(){ok(q.result);};q.onerror=function(){ok(null);};});}).catch(function(){return null;});}
function chiaviMie(){
  var u=mioId();if(!u)return Promise.reject(new Error('Fai prima l\'accesso'));
  if(mio.priv&&mio.uid===u)return Promise.resolve();
  mio={priv:null,pub:null,uid:u};cacheK={};
  return idbGet('ecdh-'+u).then(function(x){
    if(x&&x.priv&&x.pub){mio.priv=x.priv;mio.pub=x.pub;return;}
    /* non ci sono ancora: le prepara condivisi.js, glielo chiedo e riprovo */
    return (window.__condivisi?window.__condivisi.sinc():Promise.resolve()).then(function(){return idbGet('ecdh-'+u);}).then(function(y){
      if(!y||!y.priv)throw new Error('Chiavi non ancora pronte: serve la frase segreta');
      mio.priv=y.priv;mio.pub=y.pub;});
  });
}

/* ---------- aspetto ---------- */
var cs=document.createElement('style');
cs.textContent='#chat{padding-bottom:84px}'+
'#chat .chTop{display:flex;align-items:center;gap:10px;margin:8px 12px 4px}'+
'#chat .chTop .chAv{position:relative;flex:none;width:36px;height:36px;border-radius:50%;background:rgba(120,160,140,.16);display:flex;align-items:center;justify-content:center;font-weight:500;font-size:15px;color:var(--testo)}'+
'#chat .chTop .chAv i{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;border:2px solid var(--sup,#161a18);box-sizing:border-box}'+
'#chat .chTop .chTx{flex:1;min-width:0;display:flex;flex-direction:column}#chat .chTop b{font-weight:500;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#chat .chTop small{color:var(--sub);font-size:12px}'+
'#chat .chIc{flex:none;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0}'+
'#chat .chIc:active{transform:scale(.96)}#chat .chIc svg,#amici .chIc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}'+
'#chat .chLista{display:flex;flex-direction:column;gap:6px;padding:8px 12px 4px}'+
'#chat .chB{max-width:78%;padding:8px 12px;border-radius:14px;background:var(--card);border:1px solid var(--bordo);align-self:flex-start;font-size:15px;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere}'+
'#chat .chB.io{align-self:flex-end;background:rgba(60,207,126,.14);border-color:rgba(60,207,126,.35)}'+
'#chat .chB.ko{color:var(--sub);font-style:italic}'+
'#chat .chOra{display:block;margin-top:4px;font-size:11px;color:var(--sub);font-variant-numeric:tabular-nums;text-align:right}'+
'#chat .chGiorno{align-self:center;font-size:12px;color:var(--sub);margin:8px 0 2px}'+
'#chat .chVuoto{color:var(--sub);font-size:14px;padding:16px 12px;text-align:center}'+
'#chat .chMsg{font-size:13px;margin:0 16px;color:var(--rosso,#e5534b)}#chat .chMsg:empty{display:none}'+
'#chat .chScrivi{position:fixed;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--card,#161a18);border-top:1px solid var(--bordo)}'+
'#chat .chScrivi textarea{flex:1;min-width:0;box-sizing:border-box;min-height:44px;max-height:120px;padding:11px 14px;border-radius:14px;border:1px solid var(--bordo);background:var(--input);color:var(--testo);font-size:16px;font-family:inherit;resize:none;line-height:1.3}'+
'#chat .chScrivi textarea:focus{outline:none;border-color:var(--acc,#3ccf7e)}'+
'#chat .chInvia{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c);display:flex;align-items:center;justify-content:center;padding:0}'+
'#chat .chInvia:disabled{opacity:.45}#chat .chInvia svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'#amici .chIc{flex:none;position:relative;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--sub);display:flex;align-items:center;justify-content:center;padding:0}'+
'#amici .chIc .chN{position:absolute;top:1px;right:1px;min-width:16px;height:16px;border-radius:8px;background:var(--acc,#3ccf7e);color:var(--suAcc,#06140c);font-size:10px;line-height:16px;font-weight:600;padding:0 3px;box-sizing:border-box}';
document.head.appendChild(cs);
var IC={chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  invia:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
  sx:'<path d="m15 18-6-6 6-6"/>',
  cestino:'<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}
var COL={on:'#3ccf7e',via:'#f2b33d',dnd:'#ef5350',off:'#8a8f8c'},NOMI={on:'Online',via:'Assente',dnd:'Non disturbare',off:'Non in linea'};

var sec=document.createElement('section');sec.className='pagina';sec.id='chat';
sec.innerHTML='<div class="chTop" id="chTop"></div><div class="chMsg" id="chErr"></div><div class="chLista" id="chLista"></div>'+
  '<div class="chScrivi"><textarea id="chIn" rows="1" maxlength="'+MAXLEN+'" placeholder="Scrivi un messaggio" aria-label="Scrivi un messaggio" enterkeyhint="enter"></textarea>'+
  '<button class="chInvia" id="chGo" aria-label="Invia" title="Invia" disabled>'+svg('invia')+'</button></div>';
var hm=document.getElementById('home');if(hm&&hm.parentNode)hm.parentNode.appendChild(sec);

var st={con:null,amico:null,msg:[],nuovi:{},err:'',occ:false,caricato:false};

/* ---------- elenco amici (lo tiene amici.js; se non c'e' lo chiedo io) ---------- */
function amici(){
  var a=window.__amici&&window.__amici.stato().elenco;
  if(a&&a.length)return Promise.resolve(a.filter(function(p){return p.relazione==='amico';}));
  return api('/rest/v1/rpc/amici_elenco',{method:'POST',body:{}}).then(function(e){
    return (Array.isArray(e)?e:[]).filter(function(p){return p.relazione==='amico';});
  },function(){return [];});
}
function cerca(u){return amici().then(function(l){return l.filter(function(p){return p.utente===u;})[0]||null;});}

/* ---------- messaggi ---------- */
function orario(t){var d=new Date(t);return (''+d.getHours()).padStart(2,'0')+':'+(''+d.getMinutes()).padStart(2,'0');}
function giorno(t){var d=new Date(t),o=new Date(),i=new Date(o.getTime()-86400000);
  if(d.toDateString()===o.toDateString())return 'Oggi';
  if(d.toDateString()===i.toDateString())return 'Ieri';
  return d.toLocaleDateString('it-IT',{day:'numeric',month:'long'});}
function coppia(u){var me=encodeURIComponent(mioId()),lui=encodeURIComponent(u);
  return 'or=(and(da.eq.'+me+',a.eq.'+lui+'),and(da.eq.'+lui+',a.eq.'+me+'))';}
var inCorso=null;
function carica(zitto){
  var u=st.con;if(!u)return Promise.resolve();
  if(inCorso)return inCorso;
  inCorso=chiaviMie().then(function(){return st.amico&&st.amico.chiave_pub?st.amico:cerca(u).then(function(p){st.amico=p||st.amico;return st.amico;});}).then(function(p){
    if(!p)throw new Error('Non è più tuo amico');
    if(!p.chiave_pub)throw new Error('L’amico non ha ancora aperto l’app con la frase segreta');
    return api('/rest/v1/messaggi?select=id,da,testo,da_pub,inviato,letto&'+coppia(u)+'&order=id.desc&limit='+LIMITE);
  }).then(function(r){
    var righe=(Array.isArray(r)?r:[]).slice().reverse(),me=mioId();
    return Promise.all(righe.map(function(m){
      var pub=m.da===me?st.amico.chiave_pub:(m.da_pub||st.amico.chiave_pub);
      return tra(pub).then(function(k){return decifraT(m.testo,k);}).then(function(t){
        return {id:m.id,io:m.da===me,testo:t,inviato:m.inviato,letto:m.letto};
      },function(){return {id:m.id,io:m.da===me,testo:'Messaggio non leggibile',ko:true,inviato:m.inviato,letto:m.letto};});
    }));
  }).then(function(l){
    if(st.con!==u)return;
    var cambiato=l.length!==st.msg.length||(l.length&&st.msg.length&&l[l.length-1].id!==st.msg[st.msg.length-1].id);
    st.msg=l;st.caricato=true;st.err='';
    disegnaChat(cambiato);
    return segnaLetti();
  },function(e){st.caricato=true;if(!zitto)st.err=e&&e.message||String(e);disegnaChat(false);}).then(function(){inCorso=null;},function(){inCorso=null;});
  return inCorso;
}
function segnaLetti(){
  var u=st.con;if(!u)return Promise.resolve();
  if(!st.msg.some(function(m){return !m.io&&!m.letto;}))return Promise.resolve();
  return api('/rest/v1/messaggi?a=eq.'+encodeURIComponent(mioId())+'&da=eq.'+encodeURIComponent(u)+'&letto=is.null',
    {method:'PATCH',headers:{Prefer:'return=minimal'},body:{letto:new Date().toISOString()}})
    .then(function(){st.msg.forEach(function(m){if(!m.io)m.letto=m.letto||new Date().toISOString();});
      if(st.nuovi[u]){delete st.nuovi[u];decoraAmici();avviso();}},function(){});
}
function disegnaChat(giuDiTutto){
  if(st.con===null)return;
  var top=document.getElementById('chTop'),li=document.getElementById('chLista'),er=document.getElementById('chErr');
  if(!top||!li)return;
  var p=st.amico||{},stn=NOMI[p.stato]||NOMI.off;
  top.innerHTML='<button class="chIc" id="chIndietro" aria-label="Torna agli amici" title="Torna agli amici">'+svg('sx')+'</button>'+
    '<div class="chAv">'+esc(String(p.nome||p.tag||'?').trim().charAt(0).toUpperCase())+'<i style="background:'+(COL[p.stato]||COL.off)+'"></i></div>'+
    '<div class="chTx"><b>'+esc(p.nome||p.tag||'')+'</b><small>'+esc(stn)+'</small></div>'+
    '<button class="chIc" id="chSvuota" aria-label="Svuota la conversazione" title="Svuota la conversazione">'+svg('cestino')+'</button>';
  er.textContent=st.err||'';
  if(document.getElementById('chat').classList.contains('on')){var ti=document.getElementById('titolo');if(ti)ti.textContent=(p.nome||p.tag)||'Messaggi';}
  if(!st.caricato)li.innerHTML='<div class="chVuoto">Caricamento…</div>';
  else if(!st.msg.length)li.innerHTML='<div class="chVuoto">Nessun messaggio. Scrivi tu il primo.</div>';
  else{
    var h='',ug='';
    st.msg.forEach(function(m){
      var g=giorno(m.inviato);if(g!==ug){ug=g;h+='<div class="chGiorno">'+esc(g)+'</div>';}
      h+='<div class="chB'+(m.io?' io':'')+(m.ko?' ko':'')+'">'+esc(m.testo)+
        '<span class="chOra">'+esc(orario(m.inviato))+(m.io?(m.letto?' · letto':' · inviato'):'')+'</span></div>';
    });
    li.innerHTML=h;
  }
  document.getElementById('chIndietro').onclick=function(){if(typeof vai==='function')vai('amici');};
  document.getElementById('chSvuota').onclick=function(){AZ.svuota();};
  if(giuDiTutto)setTimeout(function(){if(document.getElementById('chat').classList.contains('on'))window.scrollTo(0,document.body.scrollHeight);},30);
}
var AZ={
  apri:function(u){
    st.con=u;st.msg=[];st.caricato=false;st.err='';st.amico=null;
    if(typeof vai==='function')vai('chat');
    cerca(u).then(function(p){st.amico=p;disegnaChat(false);});
    disegnaChat(false);
    carica(false);
  },
  invia:function(){
    var i=document.getElementById('chIn'),t=(i&&i.value||'').trim();
    if(!t||st.occ||!st.con)return Promise.resolve();
    if(t.length>MAXLEN)t=t.slice(0,MAXLEN);
    st.occ=true;bottone();
    return chiaviMie().then(function(){return st.amico&&st.amico.chiave_pub?st.amico:cerca(st.con).then(function(p){st.amico=p||st.amico;return st.amico;});}).then(function(p){
      if(!p)throw new Error('Non è più tuo amico');
      if(!p.chiave_pub)throw new Error('L’amico non ha ancora aperto l’app con la frase segreta');
      return tra(p.chiave_pub);}).then(function(k){return cifraT(t,k);}).then(function(enc){
      return api('/rest/v1/messaggi',{method:'POST',headers:{Prefer:'return=minimal'},body:{a:st.con,testo:enc,da_pub:mio.pub}});
    }).then(function(){i.value='';i.style.height='';st.occ=false;bottone();return carica(true);},
      function(e){st.occ=false;bottone();st.err=e&&e.message||String(e);disegnaChat(false);});
  },
  svuota:function(){
    var u=st.con;if(!u)return;
    if(!confirm('Svuotare la conversazione? I messaggi spariscono per tutti e due e non si recuperano.'))return;
    st.occ=true;
    api('/rest/v1/messaggi?'+coppia(u),{method:'DELETE',headers:{Prefer:'return=minimal'}}).then(function(){
      st.occ=false;st.msg=[];st.err='';disegnaChat(false);},
      function(e){st.occ=false;st.err=e&&e.message||String(e);disegnaChat(false);});
  }
};
function bottone(){var b=document.getElementById('chGo'),i=document.getElementById('chIn');
  if(b&&i)b.disabled=st.occ||!i.value.trim();}

/* ---------- pallini: quanti messaggi nuovi e da chi ---------- */
function conta(){
  if(!sess()||!navigator.onLine)return Promise.resolve();
  return api('/rest/v1/rpc/chat_nuovi',{method:'POST',body:{}}).then(function(r){
    var n={};(Array.isArray(r)?r:[]).forEach(function(x){if(x&&x.chi)n[x.chi]=x.nuovi;});
    if(st.con&&n[st.con]){delete n[st.con];}
    st.nuovi=n;decoraAmici();avviso();
  },function(){});
}
/* un bottone per ogni amico nella pagina Amici (amici.js ridisegna spesso: guardo e rimetto) */
var obsT=null;
function decoraAmici(){
  var card=document.getElementById('amCard');if(!card)return;
  [].slice.call(card.querySelectorAll('.amRiga')).forEach(function(r){
    var t=r.querySelector('button[data-az="togli"]');if(!t)return;
    var u=t.getAttribute('data-u'),b=r.querySelector('.chIc');
    if(!b){b=document.createElement('button');b.className='chIc';b.setAttribute('aria-label','Scrivi un messaggio');b.title='Scrivi un messaggio';
      b.innerHTML=svg('chat')+'<span class="chN" hidden></span>';
      b.onclick=function(e){e.preventDefault();e.stopPropagation();AZ.apri(u);};
      r.insertBefore(b,t);}
    var n=b.querySelector('.chN'),q=st.nuovi[u]||0;
    n.textContent=q>99?'99+':String(q);n.hidden=!q;
  });
}
var osservato=false;
function osserva(){if(osservato)return;var card=document.getElementById('amCard');if(!card)return;osservato=true;
  new MutationObserver(function(){clearTimeout(obsT);obsT=setTimeout(decoraAmici,0);}).observe(card,{childList:true});
  decoraAmici();}
/* l'avviso finisce nella campanella in alto (aspetto2.js raccoglie i .avviso di Home) */
function avviso(){
  var h=document.getElementById('home'),a=document.getElementById('chAvv');
  if(h&&!a){a=document.createElement('div');a.id='chAvv';a.className='avviso';a.style.display='none';
    a.onclick=function(){var k=Object.keys(st.nuovi);if(k.length===1)AZ.apri(k[0]);else if(typeof vai==='function')vai('amici');};
    h.insertBefore(a,h.firstChild);}
  if(!a)return;
  var k=Object.keys(st.nuovi),tot=0;k.forEach(function(x){tot+=st.nuovi[x];});
  var t='';
  if(tot===1)t='1 messaggio nuovo';else if(tot>1)t=tot+' messaggi nuovi'+(k.length>1?' da '+k.length+' amici':'');
  if(a.textContent!==t){a.textContent=t;a.style.display=t?'':'none';}
}

/* ---------- avvio ---------- */
var inp=document.getElementById('chIn'),go=document.getElementById('chGo');
if(inp){inp.addEventListener('input',function(){bottone();inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,120)+'px';});}
if(go)go.onclick=function(){AZ.invia();};

var oVai=window.vai;
window.vai=function(p){
  var r=oVai.apply(this,arguments);
  if(p==='chat'){var t=document.getElementById('titolo');if(t)t.textContent=(st.amico&&(st.amico.nome||st.amico.tag))||'Messaggi';}
  else if(st.con){st.con=null;st.msg=[];}
  if(p==='amici'){setTimeout(decoraAmici,0);conta();}
  return r;
};
setInterval(function(){
  if(document.hidden||!sess())return;
  if(st.con&&document.getElementById('chat').classList.contains('on'))carica(true);
},5000);
setInterval(function(){if(!document.hidden)conta();},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden){conta();if(st.con)carica(true);}});
window.addEventListener('statoSync',function(){mio={priv:null,pub:null,uid:null};cacheK={};st.nuovi={};st.con=null;osserva();conta();});
function parti(n){if(sess()&&SY()&&SY().pronto()){osserva();conta();return;}if(n<60)setTimeout(function(){parti(n+1);},2000);}
parti(0);

/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend','<details class="gd"><summary>26. Messaggi</summary><div><p>Nella pagina <b>Amici</b>, accanto a ogni amico, c\'è l\'icona del <b>fumetto</b>: toccala e si apre la conversazione. Scrivi in basso e tocca la freccia per inviare.</p><p>I messaggi sono <b>cifrati sul telefono</b> con una chiave che nasce dalle vostre due chiavi: sul server restano illeggibili. Nessuno, nemmeno chi tiene il server, può leggerli. La prima volta serve che tutti e due abbiate aperto l\'app con la <b>frase segreta</b>, altrimenti la chiave non c\'è ancora.</p><p>Sotto ogni tuo messaggio c\'è scritto <b>inviato</b> oppure <b>letto</b>. Il numero sul fumetto, e la campanella in alto, dicono quanti messaggi nuovi hai.</p><p>Il <b>cestino</b> in alto svuota la conversazione: i messaggi spariscono <b>per tutti e due</b> e non si recuperano. I messaggi si cancellano da soli dopo <b>90 giorni</b>, e di ogni conversazione restano gli ultimi 2000. Se togli qualcuno dagli amici, i messaggi fra voi spariscono.</p><p>I messaggi <b>non restano sul telefono</b>: si rileggono dal server ogni volta, quindi senza connessione non si vedono. Quando l\'app è chiusa non arriva nessuna notifica: li trovi all\'apertura.</p></div></details>');
})();
window.__chat={stato:function(){return {con:st.con,nuovi:st.nuovi,msg:st.msg.length,err:st.err};},azioni:AZ,conta:conta};
})();
