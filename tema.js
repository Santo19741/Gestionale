/* tema.js — carica tema.css per ultimo.
   Lo chiama amici.js in fondo alla sua lista (con s.async=false): cosi' il foglio
   arriva dopo aspetto.css, aspetto2.css e gli stili scritti dai moduli, e le sue
   regole vincono senza dover alzare la specificita'. */
(function(){
  if(document.getElementById('temaCss'))return;
  var l=document.createElement('link');
  l.id='temaCss';l.rel='stylesheet';l.href='tema.css?v=1';
  document.head.appendChild(l);
})();
