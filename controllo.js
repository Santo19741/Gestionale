/* controllo.js (15 dicembre 2026) - "Controlla i numeri".
   Card in Impostazioni con un bottone. Fa due cose, e non cambia niente:
   1) confronta i numeri SCRITTI sullo schermo con quelli ricalcolati qui dalle
      voci vere: se un pezzo dell'app calcola in modo diverso dagli altri, i due
      numeri non coincidono e si vede subito (e' il caso del grafico dei 7
      giorni, che il 15 dicembre contava anche i giroconti);
   2) controlla i dati: id doppi, date storte, importi strani, tipi sconosciuti,
      conti che non esistono piu'.
   Per leggere la Home serve che la Home sia disegnata (app.js la disegna solo
   quando e' la pagina aperta): il controllo passa un attimo in Home e torna
   indietro da solo. Aspetta 900 ms perche' animazioni.js fa correre i numeri
   del riquadro verde: letti troppo presto sarebbero valori di passaggio. */
(function(){
if(window.__controllo)return;

var css=document.createElement('style');css.textContent=[
'#ctrCard .cNota{font-size:13px;color:var(--sub);line-height:1.45;margin:0 0 12px}',
'#ctrCard .cCap{display:block;margin:14px 0 6px;font-size:12px;color:var(--muto);text-transform:uppercase;letter-spacing:.5px}',
'#ctrCard .cRiga{display:flex;gap:9px;align-items:flex-start;padding:7px 0;border-top:1px solid var(--bordo)}',
'#ctrCard .cRiga:first-of-type{border-top:0}',
'#ctrCard .cSeg{flex:none;width:18px;text-align:center;font-weight:700;line-height:1.35}',
'#ctrCard .cSi{color:#2ea36b}#ctrCard .cNo{color:#d9534f}',
'#ctrCard .cTx{flex:1;min-width:0;font-size:14px;line-height:1.35}',
'#ctrCard .cTx small{display:block;color:var(--sub);font-size:12.5px;margin-top:2px;line-height:1.45}',
'#ctrCard .cSum{border-radius:12px;padding:11px 13px;font-size:14px;font-weight:500;margin:4px 0 2px}',
'#ctrCard .cSumSi{background:rgba(46,163,107,.12);color:#2ea36b}',
'#ctrCard .cSumNo{background:rgba(217,83,79,.12);color:#d9534f}',
'#ctrCard .cCopia{margin-top:12px;font-size:13px}'
].join('\n');document.head.appendChild(css);

/* ---------- strumenti ---------- */
/* da "-1.234,56 €" (anche con il meno lungo di grafica.js) al numero */
function n(t){
  var s=String(t==null?'':t);
  var neg=/[-\u2212]/.test(s);
  s=s.replace(/[^\d,.]/g,'').replace(/\./g,'').replace(',','.');
  if(s==='')return null;
  var v=parseFloat(s);
  if(isNaN(v))return null;
  return neg?-v:v;
}
function eu(x){try{return euro(x);}catch(e){return (Math.round(x*100)/100)+' \u20ac';}}
function es(t){try{return esc(String(t));}catch(e){return String(t).replace(/[<>&"]/g,'');}}
/* le voci da guardare: la regola unica di conti.js */
function vc(){return window.vociConto?window.vociConto(voci):voci;}
function spesa(v){return v.tipo==='u'||v.tipo==='a';}
function pari(a,b){return Math.abs((a||0)-(b||0))<0.005;}
function gg(x){return x<10?'0'+x:''+x;}

var esiti=null,stato='',quando='';

/* ---------- 1. i numeri sullo schermo (Home) ---------- */
function controlliSchermo(){
  var r=[],i;
  function v(nome,atteso,letto,extra){
    var ok=letto!=null&&pari(atteso,letto);
    r.push({t:nome,ok:ok,nota:ok?(extra||eu(atteso)):(letto==null?'Non sono riuscito a leggere il numero sullo schermo.':'Sullo schermo c\'\u00e8 '+eu(letto)+', dalle voci risulta '+eu(atteso)+'.')});
  }
  var pref=anno+'-'+gg(mese+1);
  var m=vc().filter(function(x){return String(x.data||'').indexOf(pref)===0;});
  var ent=0,usc=0,acc=0;
  m.forEach(function(x){var im=+x.imp||0;if(x.tipo==='e')ent+=im;else{usc+=im;if(x.tipo==='a')acc+=im;}});

  function txt(id){var e=document.getElementById(id);return e?e.textContent:null;}
  v('Entrate del mese',ent,n(txt('totE')));
  v('Spese del mese',usc,Math.abs(n(txt('totU'))||0));
  v('Ti rimane',ent-usc,n(txt('saldo')));
  v('Riquadro grande in alto',ent-usc,n(txt('hrBig')));
  v('Entrate nel riquadro verde',ent,n(txt('hrE')));
  v('Spese nel riquadro verde',usc,Math.abs(n(txt('hrU'))||0));
  v('Accumulo nel riquadro verde',acc,Math.abs(n(txt('hrA'))||0));

  /* la lista: intestazioni di giorno e righe */
  var lista=document.getElementById('lista');
  var cap=lista?lista.querySelectorAll('.apG'):[];
  if(!cap.length){
    r.push({t:'Elenco per giorni',ok:true,nota:'Nessun giorno da controllare in questo mese.'});
  }else{
    /* somma di tutte le intestazioni = spese del mese */
    var somG=0;for(i=0;i<cap.length;i++){var sp=cap[i].querySelector('span');somG+=Math.abs(n(sp?sp.textContent:'')||0);}
    v('Somma dei giorni nell\'elenco',usc,somG,'I giorni sommati fanno '+eu(usc)+', come le spese del mese.');
    /* ogni intestazione = somma delle righe sotto, e = somma delle voci di quel giorno */
    var storti=[],scollegati=[];
    for(i=0;i<cap.length;i++){
      var c=cap[i],k=c.getAttribute('data-g'),spn=c.querySelector('span'),mostrato=Math.abs(n(spn?spn.textContent:'')||0);
      var righe=0,x=c.nextElementSibling;
      while(x&&!x.classList.contains('apG')){
        if(x.classList.contains('riga')){var im=n((x.querySelector('.imp')||{}).textContent);if(im!=null&&im<0)righe+=Math.abs(im);}
        x=x.nextElementSibling;
      }
      if(!pari(mostrato,righe))storti.push({k:k,a:mostrato,b:righe});
      if(k){
        var dalle=vc().filter(function(y){return y.data===k&&spesa(y);}).reduce(function(s,y){return s+(+y.imp||0);},0);
        if(!pari(mostrato,dalle))scollegati.push({k:k,a:mostrato,b:dalle});
      }
    }
    r.push({t:'Totale del giorno = righe di quel giorno',ok:!storti.length,
      nota:storti.length?storti.map(function(z){return es(z.k||'?')+': scritto '+eu(z.a)+', le righe sotto fanno '+eu(z.b);}).join(' \u00b7 '):cap.length+(cap.length===1?' giorno controllato.':' giorni controllati.')});
    r.push({t:'Totale del giorno = voci di quel giorno',ok:!scollegati.length,
      nota:scollegati.length?scollegati.map(function(z){return es(z.k||'?')+': scritto '+eu(z.a)+', dalle voci '+eu(z.b);}).join(' \u00b7 '):'I numeri scritti combaciano con le voci.'});
  }

  /* il grafico dei 7 giorni: ogni barra deve dare lo stesso numero
     dell'intestazione di quel giorno nell'elenco qui sotto */
  var oggi=new Date(),mc=oggi.getFullYear()+'-'+gg(oggi.getMonth()+1);
  if(pref!==mc){
    r.push({t:'Grafico degli ultimi 7 giorni',ok:true,nota:'Si controlla solo nel mese corrente: qui stai guardando un altro mese.'});
  }else{
    var diversi=[],visti=0;
    for(i=6;i>=0;i--){
      var d=new Date();d.setDate(oggi.getDate()-i);
      var k2=d.getFullYear()+'-'+gg(d.getMonth()+1)+'-'+gg(d.getDate());
      if(k2.indexOf(pref)!==0)continue;
      var barra=vc().filter(function(y){return y.data===k2&&spesa(y);}).reduce(function(s,y){return s+(+y.imp||0);},0);
      var c2=lista?lista.querySelector('.apG[data-g="'+k2+'"]'):null;
      var s2=c2?Math.abs(n((c2.querySelector('span')||{}).textContent)||0):0;
      visti++;
      if(!pari(barra,s2))diversi.push(k2+': barra '+eu(barra)+', elenco '+eu(s2));
    }
    r.push({t:'Grafico degli ultimi 7 giorni',ok:!diversi.length,
      nota:diversi.length?diversi.map(es).join(' \u00b7 '):visti+(visti===1?' giorno:':' giorni:')+' la barra e l\'elenco dicono la stessa cifra.'});
  }

  /* quante righe */
  var nr=lista?lista.querySelectorAll('.riga').length:0;
  r.push({t:'Numero di righe nell\'elenco',ok:nr===m.length,
    nota:nr===m.length?m.length+(m.length===1?' voce in questo mese.':' voci in questo mese.'):'Nell\'elenco ci sono '+nr+' righe, le voci del mese sono '+m.length+'.'});
  return r;
}

/* ---------- 2. i dati ---------- */
function controlliDati(){
  var r=[],tutte=voci||[],i,v2;
  var visti={},doppi=[];
  for(i=0;i<tutte.length;i++){var id=String(tutte[i].id);if(visti[id])doppi.push(id);else visti[id]=1;}
  r.push({t:'Voci doppie',ok:!doppi.length,
    nota:doppi.length?doppi.length+(doppi.length===1?' voce ripetuta':' voci ripetute')+' (numero '+es(doppi.slice(0,6).join(', '))+'). Una voce ripetuta viene contata due volte.':'Nessuna voce ripetuta fra '+tutte.length+'.'});

  var date=[];
  for(i=0;i<tutte.length;i++){
    var s=String(tutte[i].data||'');
    var p=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s),bene=false;
    if(p){var dd=new Date(+p[1],+p[2]-1,+p[3]);bene=dd.getFullYear()===+p[1]&&dd.getMonth()===+p[2]-1&&dd.getDate()===+p[3];}
    if(!bene)date.push(s||'(vuota)');
  }
  r.push({t:'Date',ok:!date.length,nota:date.length?date.length+' con la data storta: '+es(date.slice(0,6).join(', ')):'Tutte le date sono scritte bene.'});

  var imp=[];
  for(i=0;i<tutte.length;i++){v2=tutte[i];var im2=+v2.imp;if(typeof v2.imp!=='number'||isNaN(im2)||im2<0)imp.push(String(v2.data||'?')+' '+es(v2.cat||''));}
  r.push({t:'Importi',ok:!imp.length,nota:imp.length?imp.length+' con un importo strano (non un numero, oppure negativo): '+es(imp.slice(0,4).join(' \u00b7 ')):'Tutti gli importi sono numeri a posto.'});

  var tip=[];
  for(i=0;i<tutte.length;i++){var t2=tutte[i].tipo;if(t2!=='e'&&t2!=='u'&&t2!=='a')tip.push(String(t2));}
  r.push({t:'Tipo di voce',ok:!tip.length,nota:tip.length?tip.length+' con un tipo sconosciuto: '+es(tip.slice(0,6).join(', ')):'Entrate, spese e accumuli: nessun tipo strano.'});

  var elenco=null;try{var cc=JSON.parse(localStorage.getItem('conti'));if(cc&&cc.lista&&cc.lista.length>1)elenco=cc.lista;}catch(e){}
  if(!elenco){
    r.push({t:'Conti',ok:true,nota:'C\'\u00e8 un conto solo: niente da controllare.'});
  }else{
    var ids={};elenco.forEach(function(c){ids[c.id]=1;});
    var orfane=[];
    for(i=0;i<tutte.length;i++){var ci=tutte[i].conto||'c1';if(!ids[ci])orfane.push(String(ci));}
    r.push({t:'Conti',ok:!orfane.length,
      nota:orfane.length?orfane.length+' voci su un conto che non esiste piu\' ('+es(orfane.slice(0,4).join(', '))+'): non si vedono da nessuna parte, ma restano nel backup.':'Tutte le voci stanno su uno dei '+elenco.length+' conti.'});
  }
  return r;
}

/* ---------- la card ---------- */
function testo(){
  var t='Controlla i numeri \u2014 '+quando+'\n';
  (esiti||[]).forEach(function(x){t+=(x.ok?'OK  ':'!!  ')+x.t+': '+x.nota+'\n';});
  return t;
}
function disegnaCtr(){
  var c=document.getElementById('ctrCard');if(!c)return;
  var h='<h4>Controlla i numeri</h4><p class="cNota">Confronta i numeri scritti nelle schermate con quelli ricalcolati dalle tue voci, e guarda se i dati sono in ordine. Non cambia niente: legge e basta. Durante il controllo l\'app passa un attimo in Home e torna qui da sola.</p>';
  h+='<button class="btnpieno" id="ctrGo"'+(stato?' disabled':'')+'>'+(stato?stato:'Controlla')+'</button>';
  if(esiti){
    var no=esiti.filter(function(x){return !x.ok;});
    h+='<div class="cSum '+(no.length?'cSumNo':'cSumSi')+'">'+(no.length?(no.length===1?'1 cosa non torna':no.length+' cose non tornano'):'Tutto torna \u00b7 '+esiti.length+' controlli')+'</div>';
    h+='<span class="cCap">Controllato il '+es(quando)+'</span>';
    esiti.forEach(function(x){
      h+='<div class="cRiga"><span class="cSeg '+(x.ok?'cSi':'cNo')+'">'+(x.ok?'\u2713':'!')+'</span><span class="cTx">'+es(x.t)+'<small>'+x.nota+'</small></span></div>';
    });
    h+='<button class="btnvuoto cCopia" id="ctrCopia">Copia il risultato</button>';
  }
  c.innerHTML=h;
  var g=document.getElementById('ctrGo');if(g)g.onclick=avvia;
  var cp=document.getElementById('ctrCopia');
  if(cp)cp.onclick=function(){
    var t=testo();
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){cp.textContent='Copiato';},function(){cp.textContent='Non riesco a copiare';});
    else cp.textContent='Non riesco a copiare';
  };
}

function avvia(){
  var torna=typeof pagina==='string'?pagina:'impostazioni';
  var cerca=document.getElementById('cerca');
  if(cerca&&cerca.classList.contains('on')){
    esiti=controlliDati();
    esiti.unshift({t:'Numeri sullo schermo',ok:false,nota:'La ricerca in Home \u00e8 accesa: con la ricerca aperta l\'elenco mostra i risultati e non i giorni. Chiudila e premi di nuovo Controlla.'});
    quando=new Date().toLocaleString('it-IT');
    disegnaCtr();return;
  }
  stato='Sto controllando\u2026';esiti=null;disegnaCtr();
  try{vai('home');}catch(e){}
  setTimeout(function(){
    var r=[];
    try{r=r.concat(controlliSchermo());}catch(e){r.push({t:'Numeri sullo schermo',ok:false,nota:'Si \u00e8 fermato con un errore: '+es(e&&e.message||e)});}
    try{r=r.concat(controlliDati());}catch(e){r.push({t:'Dati',ok:false,nota:'Si \u00e8 fermato con un errore: '+es(e&&e.message||e)});}
    esiti=r;stato='';quando=new Date().toLocaleString('it-IT');
    try{vai(torna);}catch(e){}
    setTimeout(disegnaCtr,60);
  },900);
}

/* guida */
(function(){var g=document.querySelector('#guida .guida');if(!g)return;
  g.insertAdjacentHTML('beforeend',"<details class='gd'><summary>27. Controlla i numeri</summary><div><p>In <b>Impostazioni</b>, in fondo, c'&egrave; <b>Controlla i numeri</b>. Serve a essere sicuri che le cifre scritte nelle schermate siano quelle giuste.</p><p>Premendo <b>Controlla</b>, l'app rif&agrave; i conti per conto suo e li confronta con i numeri che vedi: entrate, spese, quanto ti rimane, i totali di ogni giorno e le barre degli <b>ultimi 7 giorni</b>. Poi guarda anche i dati: voci doppie, date storte, importi strani, conti spariti.</p><p>Durante il controllo l'app passa un attimo in <b>Home</b> e torna indietro da sola: &egrave; normale. Non cambia e non cancella niente, legge e basta.</p><p>Se qualcosa non torna, il bottone <b>Copia il risultato</b> mette tutto negli appunti, cos&igrave; lo puoi incollare dove vuoi.</p></div></details>");
})();

(function aspetta(k){
  var imp=document.getElementById('impostazioni');
  if(!imp){if(k<80)setTimeout(function(){aspetta(k+1);},100);return;}
  if(document.getElementById('ctrCard'))return;
  var c=document.createElement('div');c.className='card';c.id='ctrCard';
  imp.appendChild(c);
  disegnaCtr();
})(0);

window.__controllo={avvia:avvia,testo:testo,schermo:controlliSchermo,dati:controlliDati};
})();
