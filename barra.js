/* barra.js — barra di navigazione in basso: Home, Numeri, +, Amici, Altro.
   Caricato per ultimo da amici.js (con s.async=false), cosi' le pagine di tutti
   i moduli esistono gia' e l'avvolgimento di vai() e' l'ultimo della catena.
   Non tocca la Home: aggiunge solo la barra e lo spazio sotto al contenuto.
   Nella chat la barra sparisce, se no copre la casella per scrivere. */
(function(){
if(document.getElementById('bbar'))return;

var CSS=
 '#bbar{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:12;'+
 'display:flex;align-items:center;background:var(--card);backdrop-filter:blur(14px);'+
 'border:1px solid var(--bordo);border-radius:22px;box-shadow:0 6px 20px rgba(0,0,0,.35);padding:6px}'+
 '#bbar .v{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--sub);'+
 'font-size:11px;padding:5px 0;border-radius:14px;position:relative;background:transparent;border:0;'+
 'font-family:inherit;line-height:1.2}'+
 '#bbar .v.on{color:var(--accento)}'+
 '#bbar svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.7;'+
 'stroke-linecap:round;stroke-linejoin:round;display:block}'+
 '#bbar .piu{flex:0 0 52px;width:52px;height:52px;border-radius:50%;margin-top:-20px;border:0;'+
 'background:linear-gradient(135deg,var(--g1),var(--g2));color:#fff;display:flex;align-items:center;'+
 'justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.4)}'+
 '#bbar .piu svg{width:26px;height:26px;stroke-width:2.2}'+
 '#bbar .pal{position:absolute;top:2px;right:50%;margin-right:-15px;min-width:9px;height:9px;'+
 'border-radius:5px;background:var(--rosso);border:2px solid var(--card);display:none}'+
 '#bbar .pal.on{display:block}'+
 'body.bbOn{padding-bottom:calc(80px + env(safe-area-inset-bottom))}'+
 'body.bbOn .fab{display:none}'+
 'body.bbVia #bbar{display:none}';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

var IC={
 home:'<path d="M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
 numeri:'<path d="M5 20V10M12 20V4M19 20v-7"/><path d="M3 22h18"/>',
 amici:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
 altro:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 piu:'<path d="M12 5v14M5 12h14"/>'
};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}
function voce(pag,nome,ic,pallino){
  return '<button class="v" type="button" data-p="'+pag+'" aria-label="'+nome+'">'+svg(ic)+
    '<span>'+nome+'</span>'+(pallino?'<i class="pal" id="bbPal"></i>':'')+'</button>';
}

var bar=document.createElement('nav');
bar.id='bbar';
bar.setAttribute('aria-label','Navigazione');
bar.innerHTML=
  voce('home','Home','home')+
  voce('numeri','Numeri','numeri')+
  '<button class="piu" type="button" aria-label="Aggiungi una voce">'+svg('piu')+'</button>'+
  voce('amici','Amici','amici',true)+
  voce('altro','Altro','altro');
document.body.appendChild(bar);
document.body.classList.add('bbOn');

bar.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;
  if(b.classList.contains('piu')){
    if(typeof apriNuovo==='function')apriNuovo();
    return;
  }
  var p=b.getAttribute('data-p');
  if(p==='altro'){
    var m=document.getElementById('menu');
    if(m)m.classList.toggle('on');
    return;
  }
  var m2=document.getElementById('menu');if(m2)m2.classList.remove('on');
  if(typeof vai==='function')vai(p);
});

/* quale voce accesa, e barra via nella chat */
function aggiorna(){
  var p=null;
  var on=document.querySelector('.pagina.on');
  if(on)p=on.id;
  [].forEach.call(bar.querySelectorAll('.v'),function(b){
    b.classList.toggle('on',b.getAttribute('data-p')===p);
  });
  document.body.classList.toggle('bbVia',p==='chat');
  document.body.classList.toggle('bbOn',p!=='chat');
}
var oVai=window.vai;
window.vai=function(){var r=oVai.apply(this,arguments);aggiorna();return r;};
aggiorna();

/* il pallino dei messaggi nuovi, letto da chat.js */
function pallino(){
  var e=document.getElementById('bbPal');if(!e)return;
  var n=0;
  try{
    var s=window.__chat&&window.__chat.stato?window.__chat.stato():null;
    if(s&&s.nuovi)Object.keys(s.nuovi).forEach(function(k){n+=(+s.nuovi[k]||0);});
  }catch(err){n=0;}
  e.classList.toggle('on',n>0);
}
setInterval(pallino,4000);
window.addEventListener('statoSync',pallino);
pallino();

window.__barra={aggiorna:aggiorna,pallino:pallino};
})();
