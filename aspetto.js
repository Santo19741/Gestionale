/* Aspetto: icone a linea al posto delle emoji nell'interfaccia. Ispirato a unslop di Damir Sokolovsky (@heydamir), CC BY 4.0 */
(function(){
var P={
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
sole:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
luna:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
tavolozza:'<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/><circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/>',
cerca:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
piu:'<path d="M12 5v14M5 12h14"/>',
calendario:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
grafico:'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
bilancia:'<path d="M12 3v18M7 21h10M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>',
fisse:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 10h18M8 15h3"/>',
regola:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
tabella:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
graffetta:'<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
orologio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
function ic(n,s){return '<svg class="ic'+(s?' s':'')+'" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>';}
var VS='️';
/* emoji di interfaccia -> icona; null = togli e basta */
var MAPPA={'☰':'menu','🔍':'cerca','🎨':'tavolozza','☀':'sole','🌙':'luna',
'📅':'calendario','📊':'grafico','⚖':'bilancia','📌':'fisse','⚙':'regola',
'📎':'graffetta','🕐':'orologio','📖':null,'📈':null,'🏦':null};
/* solo dove le emoji sono interfaccia, mai sulle icone delle categorie */
var DOVE='header,.menu div,.rptabs button span,.btnpieno,.bkbtn,.modal label,.allBtn,.riga,.seg3 button b,.gd summary,#dAll label';
function sostituisci(el){
  for(var n=el.firstChild;n;n=n.nextSibling){
    if(n.nodeType!==3)continue;
    var t=n.nodeValue,trovato=null;
    for(var k in MAPPA){if(t.indexOf(k)>=0){trovato=k;break;}}
    if(!trovato)continue;
    var i=t.indexOf(trovato),fine=i+trovato.length;
    if(t.charAt(fine)===VS)fine++;
    var prima=t.slice(0,i),dopo=t.slice(fine);
    var nome=MAPPA[trovato];
    if(el.closest&&el.closest('.menu,.gd summary'))nome=null;
    if(nome===null){n.nodeValue=(prima+dopo).replace(/^\s+/,'').replace(/\s+$/,'');return true;}
    var piccola=el.classList&&el.classList.contains('riga')||el.closest&&el.closest('.riga');
    var sp=document.createElement('span');sp.innerHTML=ic(nome,piccola);var svg=sp.firstChild;
    n.nodeValue=prima.replace(/\s+$/,piccola?'':'');
    var d=document.createTextNode(dopo.replace(/^\s+/,''));
    el.insertBefore(svg,n.nextSibling);el.insertBefore(d,svg.nextSibling);
    return true;
  }
  for(var c=el.firstElementChild;c;c=c.nextElementSibling){if(c.tagName!=='svg'&&sostituisci(c))return true;}
  return false;
}
function pulisci(){
  var l=document.querySelectorAll(DOVE);
  for(var i=0;i<l.length;i++){var g=0;while(g++<6&&sostituisci(l[i])){}}
  var f=document.querySelector('.fab');if(f&&!f.querySelector('svg')){f.innerHTML=ic('piu');f.setAttribute('aria-label','Nuova voce');}
}
var att=false;
new MutationObserver(function(){if(att)return;att=true;requestAnimationFrame(function(){att=false;pulisci();});}).observe(document.body,{childList:true,subtree:true,characterData:true});
var oT=window.applicaTema;
if(oT)window.applicaTema=function(t){
  var r=oT.apply(this,arguments);
  var b=document.getElementById('btnTema');if(b)b.innerHTML=ic(t==='scuro'?'sole':'luna');
  var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t==='scuro'?'#0e1110':'#f5f6f5');
  return r;
};
var lk=document.createElement('link');lk.rel='stylesheet';lk.href='aspetto.css?v=3';document.head.appendChild(lk);
function ultimo(){document.head.appendChild(lk);}
window.addEventListener('load',function(){ultimo();setTimeout(ultimo,800);});
setTimeout(ultimo,1500);
var tm=document.documentElement.getAttribute('data-tema')||'scuro';
var b=document.getElementById('btnTema');if(b)b.innerHTML=ic(tm==='scuro'?'sole':'luna');
var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',tm==='scuro'?'#0e1110':'#f5f6f5');
pulisci();
})();
(function(){var s=document.createElement('script');s.async=false;s.src='aspetto2.js?v=3';document.body.appendChild(s);})();
(function(){var s=document.createElement('script');s.async=false;s.src='pulizia.js?v=3';document.body.appendChild(s);})();
(function(){var s=document.createElement('script');s.async=false;s.src='animazioni.js?v=3';document.body.appendChild(s);})();
(function(){var s=document.createElement('script');s.async=false;s.src='sync.js?v=4';document.body.appendChild(s);})();
(function(){var s=document.createElement('script');s.async=false;s.src='amici.js?v=11';document.body.appendChild(s);})();
