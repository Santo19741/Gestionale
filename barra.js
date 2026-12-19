/* barra.js — barra di navigazione in basso: Home, Numeri, +, Amici, Altro.
   Caricato per ultimo da amici.js (con s.async=false), cosi' le pagine di tutti
   i moduli esistono gia' e l'avvolgimento di vai() e' l'ultimo della catena.
   Non tocca la Home: aggiunge solo la barra e lo spazio sotto al contenuto. */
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
 'body.bbOn{padding-bottom:calc(80px + env(safe-area-inset-bottom))}'+
 'body.bbOn .fab{display:none}';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

var IC={
 home:'<path d="M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
 numeri:'<path d="M5 20V10M12 20V4M19 20v-7"/><path d="M3 22h18"/>',
 amici:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
 altro:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 piu:'<path d="M12 5v14M5 12h14"/>'
};
function svg(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}
function voce(pag,nome,ic){
  return '<button class="v" type="button" data-p="'+pag+'" aria-label="'+nome+'">'+svg(ic)+
    '<span>'+nome+'</span></button>';
}

var bar=document.createElement('nav');
bar.id='bbar';
bar.setAttribute('aria-label','Navigazione');
bar.innerHTML=
  voce('home','Home','home')+
  voce('numeri','Numeri','numeri')+
  '<button class="piu" type="button" aria-label="Aggiungi una voce">'+svg('piu')+'</button>'+
  voce('amici','Amici','amici')+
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
    /* app.js chiude il menu a ogni click che non sia sul menu o sull'hamburger:
       lo stesso click che lo apriva qui lo richiudeva subito dopo, e il tasto
       Altro sembrava non funzionare (19 dicembre). Si guarda com'era PRIMA e si
       decide dopo, quando il click ha finito il suo giro. */
    var m=document.getElementById('menu');
    if(m){var era=m.classList.contains('on');setTimeout(function(){m.classList.toggle('on',!era);},0);}
    return;
  }
  var m2=document.getElementById('menu');if(m2)m2.classList.remove('on');
  if(typeof vai==='function')vai(p);
});

/* quale voce e' accesa */
function aggiorna(){
  var on=document.querySelector('.pagina.on'),p=on?on.id:null;
  [].forEach.call(bar.querySelectorAll('.v'),function(b){
    b.classList.toggle('on',b.getAttribute('data-p')===p);
  });
}
var oVai=window.vai;
window.vai=function(){var r=oVai.apply(this,arguments);aggiorna();return r;};
aggiorna();

window.__barra={aggiorna:aggiorna};
})();
