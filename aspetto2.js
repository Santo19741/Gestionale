/* Aspetto 2: font Manrope, testi corti, etichette con icona */
(function(){
var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Manrope:wght@300..600&display=swap';document.head.appendChild(fl);
var Q={
casa:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
trend:'<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
linea:'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
banca:'<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>',
ripeti:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
torta:'<path d="M21 12c.55 0 1-.45.95-1A10 10 0 0 0 13 2.05c-.55-.05-1 .4-1 .95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>',
barre:'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
etichetta:'<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
archivio:'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
regola:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
libro:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
entra:'<path d="M17 7 7 17M17 17H7V7"/>',
esce:'<path d="M7 7h10v10M7 17 17 7"/>',
salvadanaio:'<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>',
scudo:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
portafoglio:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
scambio:'<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4"/>',
campana:'<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
allerta:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
ok:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
sx:'<path d="m15 18-6-6 6-6"/>',dx:'<path d="m9 18 6-6-6-6"/>'
};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+Q[n]+'</svg>';}
function metti(el,n){if(!el||el.querySelector('svg.ic'))return;el.insertAdjacentHTML('afterbegin',ic(n));el.classList.add('conIc');}
var MENU={home:'casa',accumulo:'trend',azioni:'linea',pensione:'banca',fisse:'ripeti',perCat:'torta',riepilogo:'barre',categorie:'etichetta',backup:'archivio',impostazioni:'regola',guida:'libro'};
var ETI={'Entrate':'entra','Spese':'esce','Accumulo':'salvadanaio','Investimenti':'trend','Fondo pensione':'banca','Inv. assicurativi':'scudo'};
/* testi: [da, a]; a=null nasconde */
var T=[
[/^Hai speso il (\d+)% di quello che hai incassato$/,'Speso il $1% delle entrate'],
[/^Spesa media di (.+?) al giorno per altri (\d+) giorn[oi]( \+ spese fisse ancora da pagare \((.+)\))?$/,function(m,a,b,c,d){return 'Media '+a+'/giorno · mancano '+b+(b==='1'?' giorno':' giorni')+(c?' · fisse '+d:'');}],
['Sei in linea: finirai il mese in positivo','In positivo'],
['Attenzione: di questo passo finirai il mese in negativo','In negativo'],
['Tra qualche giorno avrò abbastanza dati per una stima affidabile','Stima disponibile tra qualche giorno'],
['Non hai ancora fatto un backup. Tocca qui per salvarlo.','Nessun backup salvato · tocca per farlo'],
[/^Ultimo backup (\d+) giorni fa\. Tocca qui per rifarlo\.$/,'Ultimo backup $1 giorni fa · tocca per rifarlo'],
['Per vedere valore e guadagno inserisci il valore quota','Inserisci il valore quota per vedere il guadagno'],
['Crea un file di backup con tutte le voci, le categorie e le spese fisse. Lo trovi nella cartella Download del telefono. Il file non ha password: tienilo al sicuro.','Tutti i dati in un file, nella cartella Download. Senza password: tienilo al sicuro.'],
['Scegli un file di backup. Attenzione: i dati attuali verranno sostituiti.','Sostituisce i dati attuali.'],
['Crea una tabella con tutte le voci, ordinate per mese, che puoi aprire con Excel o Fogli Google per fare i tuoi grafici.','Tabella da aprire con Excel o Fogli Google.'],
["Quando è attivo, l'app chiede impronta o PIN del telefono ogni volta che la apri. Utile se presti il telefono.",'Chiede impronta o PIN a ogni apertura.'],
["Periodo da confrontare (lascia vuoto per tutto l'anno)",'Periodo'],
[/^Metti solo la prima data per vedere un giorno solo/,null],
["Ogni volta che apri l'app, le spese fisse del mese corrente mancanti vengono inserite da sole.",null],
[/^Soldi che ogni mese passano da un conto a un altro/,null],
['Nome e foto restano solo su questo telefono.',null],
["Un tocco leggero quando salvi una voce o sblocchi l'app",null],
['Con piu di un conto, in Home compare il selettore.',null],
[/^Il numero a destra è il saldo di partenza del conto[\s\S]*$/,'Il numero è il saldo di partenza del conto'],
['Tocca il cerchio per aggiungere una foto','Tocca per la foto'],
[/^Non conta come entrata né come spesa/,null],
['Saldo conto (tocca per modificare)','Saldo conto']
];
var DOVE2='.hero div,#avvisoBk,.azk,.confr,.imSub,.bk p,#pcRange div,#ovGiro div,.conto small,.pfHint';
function testi(){
  var l=document.querySelectorAll(DOVE2);
  for(var i=0;i<l.length;i++){
    var el=l[i];if(el.children.length&&!(el.children.length===1&&el.firstElementChild.tagName==='svg'))continue;
    var s=el.textContent;if(!s)continue;
    for(var k=0;k<T.length;k++){
      var d=T[k][0],a=T[k][1],ok=typeof d==='string'?s===d:d.test(s);
      if(!ok)continue;
      if(a===null){el.style.display='none';break;}
      var n=typeof d==='string'?a:s.replace(d,a);
      if(n!==s)el.textContent=n;
      break;
    }
  }
}
function icone(){
  document.querySelectorAll('.menu div[onclick]').forEach(function(d){var m=/vai\('(\w+)'\)/.exec(d.getAttribute('onclick')||'');if(m&&MENU[m[1]])metti(d,MENU[m[1]]);});
  document.querySelectorAll('.hr-chips small,.accu .ac small').forEach(function(s){var t=s.textContent.trim();if(ETI[t])metti(s,ETI[t]);});
  metti(document.querySelector('.conto small'),'portafoglio');
  var g=document.querySelector('#cnSel .gr');if(g)metti(g,'scambio');
  var pm=document.querySelector('#hrPrev .pm');
  if(pm&&!pm.querySelector('svg')){var ng=/negativo/.test(pm.textContent);pm.classList.add('pill',ng?'neg':'pos');metti(pm,ng?'allerta':'ok');}
  document.querySelectorAll('button').forEach(function(b){if(b.children.length)return;var t=b.textContent.trim();if(t==='‹'||t==='<'){b.innerHTML=ic('sx');b.setAttribute('aria-label','Precedente');}else if(t==='›'||t==='>'){b.innerHTML=ic('dx');b.setAttribute('aria-label','Successivo');}});
}
/* avvisi: una campanella in alto al posto dei riquadri arancioni */
var bA=null,pA=null;
function avvisi(){
  var h=document.querySelector('header');if(!h)return;
  if(!bA){
    bA=document.createElement('button');bA.id='btnAvv';bA.setAttribute('aria-label','Avvisi');bA.innerHTML=ic('campana')+'<span class="avN"></span>';
    var t=document.getElementById('btnTema');h.insertBefore(bA,t||null);
    pA=document.createElement('div');pA.id='avvPan';h.appendChild(pA);
    bA.addEventListener('click',function(e){e.stopPropagation();pA.classList.toggle('on');});
    document.addEventListener('click',function(e){if(pA.classList.contains('on')&&!pA.contains(e.target))pA.classList.remove('on');});
  }
  var l=[].filter.call(document.querySelectorAll('#home .avviso'),function(a){var p=a.parentElement;return a.textContent.trim()&&a.style.display!=='none'&&!(p&&p.style.display==='none');});
  var pm=document.querySelector('#hrPrev .pm.neg'),pv=document.querySelector('#hrPrev .pv'),hp=document.getElementById('hrPrev');
  if(pm&&hp&&hp.style.display!=='none'){var x={textContent:'Chiuderai il mese in negativo'+(pv?' ('+pv.textContent.replace(/\s+/g,' ').trim()+')':''),style:{},parentElement:null,click:function(){if(typeof vai==='function')vai('home');var h2=document.getElementById('hero');if(h2)h2.scrollIntoView({behavior:'smooth',block:'start'});},neg:true};l.unshift(x);}
  var k=l.map(function(a){return a.textContent.trim();}).join('|');
  if(bA.dataset.k===k)return;bA.dataset.k=k;
  bA.style.display=l.length?'':'none';bA.querySelector('.avN').textContent=l.length;
  if(!l.length)pA.classList.remove('on');
  pA.innerHTML='';
  l.forEach(function(a){
    var d=document.createElement('div');d.className='avR'+(a.neg?' neg':'');if(a.neg)d.innerHTML=ic('allerta');
    d.appendChild(document.createTextNode(a.textContent.trim().replace(/\s*·\s*tocca[^·]*$/i,'').replace(/\.\s*Tocca qui.*$/,'')));
    d.addEventListener('click',function(){pA.classList.remove('on');a.click();});
    pA.appendChild(d);
  });
}
function tutto(){testi();icone();avvisi();}
var att=false;
new MutationObserver(function(){if(att)return;att=true;requestAnimationFrame(function(){att=false;tutto();});}).observe(document.body,{childList:true,subtree:true,characterData:true});
var lk=document.createElement('link');lk.rel='stylesheet';lk.href='aspetto2.css?v=1';document.head.appendChild(lk);
function ultimo(){document.head.appendChild(lk);}
window.addEventListener('load',function(){ultimo();setTimeout(ultimo,800);});
setTimeout(ultimo,1600);
tutto();
})();
