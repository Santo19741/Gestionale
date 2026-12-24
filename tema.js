/* tema.js — carica tema.css e si tiene per ultimo.
   aspetto.js e aspetto2.js rimettono il proprio foglio in fondo alla testa della
   pagina al caricamento e dopo 1,5 secondi (la loro funzione "ultimo"). Se ci
   limitassimo ad aggiungere il nostro una volta sola, finirebbe prima dei loro e
   le sue regole perderebbero. Quindi lo rimettiamo in fondo anche noi, ma dopo
   di loro: a 2 e a 3 secondi, e a ogni cambio di tema. */
(function(){
  var l=document.getElementById('temaCss');
  if(!l){
    l=document.createElement('link');
    l.id='temaCss';l.rel='stylesheet';l.href='tema.css?v=3';
    document.head.appendChild(l);
  }
  function ultimo(){try{document.head.appendChild(l);}catch(e){}}
  window.addEventListener('load',function(){setTimeout(ultimo,1000);setTimeout(ultimo,2000);});
  setTimeout(ultimo,2000);setTimeout(ultimo,3000);
  /* applicaTema riscrive il colore della barra di sistema: dopo il cambio
     ci rimettiamo in fondo, cosi' il nuovo sfondo resta il nostro */
  var oT=window.applicaTema;
  if(oT)window.applicaTema=function(t){
    var r=oT.apply(this,arguments);
    setTimeout(ultimo,0);
    var m=document.querySelector('meta[name=theme-color]');
    if(m)m.setAttribute('content',t==='scuro'?'#0a2740':'#cfe4f7');
    return r;
  };
  var m=document.querySelector('meta[name=theme-color]');
  if(m)m.setAttribute('content',(document.documentElement.getAttribute('data-tema')==='scuro')?'#0a2740':'#cfe4f7');
})();
