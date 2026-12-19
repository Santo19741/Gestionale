/* Grafica (8 dicembre 2026): le 6 migliorie scelte da Andrea dopo le anteprime.
   1 Categorie a righe pulite + foglio azioni dal basso   2 Schede del Riepilogo su una riga
   3 Home raggruppata per giorno                           4 Grafici a barre al posto delle torte
   5 Schermata d'accesso con logo                          6 Grigi piccoli più leggibili
   Caricato da index.html dopo gli altri file: avvolge disegnaCat, torta, tortaEU, barre, disegna (senza rinominarle). */
(function(){
function SVG(p){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';}
var FRECCIA='<path d="m9 18 6-6-6-6"/>';

/* ---------- stile ---------- */
var css=document.createElement('style');css.textContent=[
/* 6. leggibilità: contrasto almeno 4,5 su sfondo e card */
'html:root{--muto:#66706b}',
'html[data-tema=scuro]{--muto:#8a938e}',
'#amici .amB:not(.q){background:var(--accento)!important;color:var(--suAcc)!important}',
'#syBenv .bvB.pieno,#syOtpM .otpOk{background:var(--accento)!important;color:var(--suAcc)!important}',

/* 2. schede del Riepilogo: una riga sola */
'html body .rptabs{display:flex!important;gap:2px!important;margin:10px 12px 12px!important;padding:3px;border-radius:12px;background:var(--sup2)}',
'html body .rptabs button{flex:1;min-height:0!important;padding:8px 2px!important;flex-direction:row!important;gap:5px!important;border:0!important;border-radius:9px!important;background:transparent!important;font-size:13px!important;color:var(--sub)!important;white-space:nowrap}',
'html body .rptabs button svg,.rptabs button span{display:none!important}',
'html body .rptabs button.on{background:var(--sup)!important;color:var(--testo)!important;box-shadow:0 1px 2px rgba(0,0,0,.18)!important}',

/* 1. categorie */
'html body .catriga.apCat{display:flex!important;align-items:center;gap:12px;padding:10px 12px!important;margin-bottom:6px!important;cursor:pointer}',
'.apCat .ico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}',
'.apCat .cn{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px}',
'.apCat .cn small{display:block;font-size:12px;color:var(--sub);overflow:hidden;text-overflow:ellipsis}',
'.apCat .pt{width:10px;height:10px;border-radius:50%;flex:none}',
'.apCat>.ic{color:var(--muto);width:18px;height:18px;flex:none}',
'#apSheet .modal{position:fixed;left:0;right:0;bottom:0;margin:0!important;max-width:none!important;max-height:85vh;overflow:auto;border-radius:20px 20px 0 0!important;padding:8px 8px max(16px,env(safe-area-inset-bottom))!important;box-sizing:border-box}',
'#apSheet .apMan{width:36px;height:4px;border-radius:2px;background:var(--bordo);margin:4px auto 2px}',
'#apSheet .apT{display:flex;align-items:center;gap:12px;padding:12px 12px 10px;font-weight:500;font-size:16px;min-width:0}',
'#apSheet .apT .ico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}',
'#apSheet .apA{display:flex;align-items:center;gap:14px;width:100%;border:0;background:transparent;color:var(--testo);font-size:15px;padding:14px 12px;border-radius:12px;text-align:left}',
'#apSheet label.apA{position:relative;margin:0!important;font-weight:400!important;box-sizing:border-box}',
'#apSheet .apA .ic{width:20px;height:20px;flex:none;margin:0!important;color:var(--sub)}',
'#apSheet .apA:active{background:var(--sup2)}',
'#apSheet .apA.del,#apSheet .apA.del .ic{color:var(--rosso)}',
'#apSheet .apSub{padding:4px 12px 10px}',
'#apSheet .apSub h5{margin:0 0 8px;font-size:12px;font-weight:500;color:var(--sub)}',
'#apSheet .apSub .subc{display:flex;flex-wrap:wrap;gap:6px}',
'#apSheet .subChip{display:inline-flex;align-items:center;border:1px solid var(--bordo);border-radius:999px;overflow:hidden}',
'#apSheet .subChip button{background:transparent;color:var(--testo);border:0;padding:7px 4px 7px 12px;font-size:13px}',
'#apSheet .subChip .subX{padding:7px 12px 7px 6px;color:var(--sub);font-size:16px;line-height:1}',
'#apSheet .subAdd{background:transparent;color:var(--sub);border:1px dashed var(--bordo);border-radius:999px;padding:7px 12px;font-size:13px}',

/* 3. Home per giorno */
'.apG{display:flex;justify-content:space-between;align-items:baseline;padding:14px 4px 6px;font-size:13px;color:var(--sub)}',
'.apG b{font-weight:500;color:var(--testo)}',
'.apG span:last-child{font-variant-numeric:tabular-nums}',
'#lista .riga.apR{display:flex!important;align-items:center;gap:12px;padding:10px 12px!important;margin-bottom:4px!important}',
'.apR .ico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}',
'.apR .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
'.apR .tx b{font-weight:500;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.apR .tx small{font-size:12px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.apR .imp{flex:none}',

/* 4. grafici */
'.apCl{display:flex;flex-direction:column;gap:12px}',
'.apCl .r{display:grid;grid-template-columns:32px 1fr auto;gap:4px 10px;align-items:center}',
'.apCl .ico{grid-row:span 2;width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:16px}',
'.apCl .n{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.apCl .v{font-size:14px;font-weight:500;text-align:right;font-variant-numeric:tabular-nums}',
'.apCl .b{grid-column:2/4;height:6px;border-radius:3px;background:var(--sup2);overflow:hidden}',
'.apCl .b i{display:block;height:100%;border-radius:3px}',
'.apCl .p{color:var(--sub);font-weight:400;font-size:12px;margin-left:6px}',
'.apEU .bar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--sup2);margin:10px 0 12px}',
'.apEU .bar i{display:block;height:100%}',
'.apEU .t{display:flex;justify-content:space-between;font-size:14px}',
'.apEU .t small{display:block;color:var(--sub);font-size:12px}',
'.apEU .big{font-size:26px;font-weight:400;letter-spacing:-.5px}',
'.apEU .q{display:inline-block;width:8px;height:8px;border-radius:2px}',
'.apMesi{display:flex;align-items:flex-end;gap:4px;height:150px;padding-top:8px}',
'.apMesi .m{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;border-radius:8px;padding:4px 0;cursor:pointer}',
'.apMesi .m.sel{background:var(--sup2)}',
'.apMesi .cc{display:flex;gap:2px;align-items:flex-end;flex:1;width:100%;justify-content:center}',
'.apMesi .cc i{width:7px;border-radius:3px 3px 0 0;min-height:2px}',
'.apMesi small{font-size:11px;color:var(--muto)}',
'.apMesi .m.sel small{color:var(--testo);font-weight:600}',
'.apInf{display:flex;justify-content:space-between;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--bordo);font-size:13px;color:var(--sub)}',
'.apInf b{color:var(--testo);font-weight:500}',
'.apLeg{display:flex;gap:16px;font-size:12px;color:var(--sub);margin-bottom:6px}',
'.apLeg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px}',

/* 5. schermata d'accesso: solo finché si sceglie (Accedi / Crea), non nel modulo */
'#syBenv.apScelta{display:flex;flex-direction:column;padding:max(56px,env(safe-area-inset-top)) 24px max(28px,env(safe-area-inset-bottom))!important}',
'#syBenv .apLogo{display:none;flex-direction:column;align-items:center;text-align:center;margin:auto 0}',
'#syBenv.apScelta .apLogo{display:flex}',
'#syBenv .apLogo .cer{width:88px;height:88px;border-radius:26px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--accento) 12%,transparent);border:1px solid color-mix(in srgb,var(--accento) 35%,transparent);margin-bottom:22px}',
'#syBenv .apLogo .nm{font-size:30px;font-weight:600;letter-spacing:-.5px;margin-bottom:8px}',
'#syBenv.apScelta .bvT{display:none}',
'#syBenv.apScelta .apLogo .bvS{margin:0 auto;max-width:300px;text-align:center}',
'#syBenv.apScelta #bvScelta{margin-top:auto}',
'#syBenv.apScelta .bvB{padding:16px!important}',
'#syBenv .apNota{display:none;text-align:center;font-size:12px;color:var(--muto);margin-top:8px}',
'#syBenv.apScelta .apNota{display:block}'
].join('\n');
document.head.appendChild(css);

/* ---------- Giroconto: le frecce come icona (se l'utente ne ha scelta una, resta la sua) ---------- */
try{if(typeof ICONE==='object'&&!ICONE['Giroconto'])ICONE['Giroconto']='🔄';if(Array.isArray(SCELTA_ICONE)&&SCELTA_ICONE.indexOf('🔄')<0)SCELTA_ICONE.push('🔄');}catch(e){}

/* ---------- utilità ---------- */
function chiaveG(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function etichettaGiorno(k){
  var o=new Date(),ieri=new Date();ieri.setDate(o.getDate()-1);
  if(k===chiaveG(o))return 'Oggi';if(k===chiaveG(ieri))return 'Ieri';
  var p=String(k).split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);
  if(isNaN(d))return esc(k);
  var s=d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1);
}
function contiInfo(){try{var c=JSON.parse(localStorage.getItem('conti'));return c&&c.lista&&c.lista.length>1?c:null;}catch(e){return null;}}
function nomeConto(c,id){var x=c.lista.filter(function(z){return z.id===(id||'c1');})[0];return x?x.nome:'';}
function nomeVoce(v){return typeof nomeConSub==='function'?nomeConSub(v):esc(v.cat);}

/* ---------- 1. categorie ---------- */
var oCat=window.disegnaCat;
window.disegnaCat=function(){
  var r=oCat.apply(this,arguments);
  ['u','e'].forEach(function(t){
    var box=document.getElementById('listaCat'+t.toUpperCase());if(!box)return;
    box.querySelectorAll('.catriga').forEach(function(riga){
      var i=parseInt(riga.getAttribute('data-i'),10),c=categorie[t][i];if(!c)return;
      var col=colOk(c.colore),sub=(c.sub||[]);
      riga.classList.add('apCat');
      riga.innerHTML='<span class="ico" data-trasc="1" style="background:'+col+'33">'+iconaCat(c.nome)+'</span><span class="cn">'+esc(c.nome)+(sub.length?'<small>'+sub.map(esc).join(' · ')+'</small>':'')+'</span><i class="pt" style="background:'+col+'"></i>'+SVG(FRECCIA);
      riga.onclick=function(){foglio(t,i);};
    });
    /* l'icona serve anche a trascinare (tieni premuto): un tocco breve apre comunque il foglio */
    if(!box.__apTocco){box.__apTocco=1;var giu=null;
      box.addEventListener('pointerdown',function(e){var h=e.target.closest('[data-trasc]');giu=h?{r:h.closest('.catriga'),t:Date.now(),y:e.clientY}:null;},true);
      box.addEventListener('pointerup',function(e){if(giu&&giu.r&&Date.now()-giu.t<240&&Math.abs(e.clientY-giu.y)<8){var i=parseInt(giu.r.getAttribute('data-i'),10);if(categorie[t][i])foglio(t,i);}giu=null;});
    }
  });
  return r;
};
var sh=document.createElement('div');sh.className='overlay';sh.id='apSheet';sh.innerHTML='<div class="modal"></div>';document.body.appendChild(sh);
sh.addEventListener('click',function(e){if(e.target===sh)sh.classList.remove('on');});
function foglio(t,i){
  var c=categorie[t][i],col=colOk(c.colore),m=sh.querySelector('.modal');
  m.innerHTML='<div class="apMan"></div><div class="apT"><span class="ico" style="background:'+col+'33">'+iconaCat(c.nome)+'</span>'+esc(c.nome)+'</div>'+
   '<button class="apA" data-a="ren">'+SVG('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')+'Rinomina</button>'+
   '<button class="apA" data-a="ico">'+SVG('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>')+'Cambia icona</button>'+
   '<label class="apA">'+SVG('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>')+'Cambia colore<i style="margin-left:auto;width:18px;height:18px;border-radius:50%;background:'+col+'"></i><input type="color" value="'+col+'" style="position:absolute;inset:0;opacity:0"></label>'+
   (typeof nuovaSub==='function'?'<div class="apSub"><h5>Sottocategorie</h5><div class="subc">'+(c.sub||[]).map(function(s,j){return '<span class="subChip"><button class="subN" data-j="'+j+'">'+esc(s)+'</button><button class="subX" data-j="'+j+'" aria-label="Elimina sottocategoria">×</button></span>';}).join('')+'<button class="subAdd">+ Sottocategoria</button></div></div>':'')+
   '<button class="apA del" data-a="rm">'+SVG('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>')+'Elimina</button>';
  function chiudi(){sh.classList.remove('on');}
  m.querySelector('[data-a=ren]').onclick=function(){chiudi();rinominaCat(t,i);};
  m.querySelector('[data-a=ico]').onclick=function(){chiudi();apriIcone(t,i);};
  m.querySelector('[data-a=rm]').onclick=function(){chiudi();eliminaCat(t,i);};
  m.querySelector('input[type=color]').onchange=function(){cambiaColoreCat(t,i,this.value);chiudi();};
  m.querySelectorAll('.subN').forEach(function(b){b.onclick=function(){chiudi();rinominaSub(t,i,+b.getAttribute('data-j'));};});
  m.querySelectorAll('.subX').forEach(function(b){b.onclick=function(){chiudi();eliminaSub(t,i,+b.getAttribute('data-j'));};});
  var ad=m.querySelector('.subAdd');if(ad)ad.onclick=function(){chiudi();nuovaSub(t,i);};
  sh.classList.add('on');
}

/* ---------- 4. grafici ---------- */
window.torta=function(el,dati){
  var box=document.getElementById(el);if(!box)return;
  var tot=dati.reduce(function(s,d){return s+d[1];},0);
  if(!tot){box.innerHTML='<div class="vuoto">Nessuna spesa</div>';return;}
  var max=Math.max.apply(null,dati.map(function(d){return d[1];}));
  box.innerHTML='<div class="apCl">'+dati.map(function(d){var col=colOk(coloreCat(d[0]));
    return '<div class="r"><span class="ico" style="background:'+col+'33">'+iconaCat(d[0])+'</span><span class="n">'+esc(d[0])+'</span><span class="v">'+euro(d[1])+'<span class="p">'+Math.round(d[1]/tot*100)+'%</span></span><div class="b"><i style="width:'+(d[1]/max*100)+'%;background:'+col+'"></i></div></div>';}).join('')+'</div>';
};
window.tortaEU=function(el,e,u){
  var box=document.getElementById(el);if(!box)return;
  if(!e&&!u){box.innerHTML='<div class="vuoto">Nessun dato</div>';return;}
  var p=e>0?Math.round(u/e*100):100,r=e-u;
  box.innerHTML='<div class="apEU"><div class="t"><div><small>Rimasti</small><span class="big" style="color:'+(r<0?'var(--rosso)':'var(--testo)')+'">'+euro(r)+'</span></div><div style="text-align:right"><small>Spese / entrate</small><span class="big">'+p+'%</span></div></div>'+
   '<div class="bar"><i style="width:'+Math.min(p,100)+'%;background:var(--rosso)"></i><i style="flex:1;background:var(--verde);opacity:.85"></i></div>'+
   '<div class="t"><span><i class="q" style="background:var(--rosso);margin-right:6px"></i>Spese '+euro(u)+'</span><span>Entrate '+euro(e)+'<i class="q" style="background:var(--verde);margin-left:6px"></i></span></div></div>';
};
var meseSel=null,annoSel=null;
window.barre=function(){
  var box=document.getElementById('barre');if(!box)return;
  var nomi=['G','F','M','A','M','G','L','A','S','O','N','D'],E=[],U=[];
  for(var m=0;m<12;m++){var pref=anno+'-'+String(m+1).padStart(2,'0');var del=voci.filter(function(v){return v.data.indexOf(pref)===0;});E.push(somma(del,'e'));U.push(somma(del,'u'));}
  var max=Math.max.apply(null,[1].concat(E,U));
  if(annoSel!==anno||meseSel==null||(!E[meseSel]&&!U[meseSel])){annoSel=anno;meseSel=null;for(var k=11;k>=0;k--)if(E[k]||U[k]){meseSel=k;break;}}
  var h='<div class="apLeg"><span><i style="background:var(--verde)"></i>Entrate</span><span><i style="background:var(--rosso)"></i>Spese</span></div><div class="apMesi">';
  for(m=0;m<12;m++)h+='<div class="m'+(m===meseSel?' sel':'')+'" data-m="'+m+'"><div class="cc"><i style="height:'+(E[m]/max*100)+'%;background:var(--verde)"></i><i style="height:'+(U[m]/max*100)+'%;background:var(--rosso)"></i></div><small>'+nomi[m]+'</small></div>';
  h+='</div>';
  if(meseSel!=null){var nm=new Date(anno,meseSel,1).toLocaleDateString('it-IT',{month:'long'});
    h+='<div class="apInf"><span><b>'+nm.charAt(0).toUpperCase()+nm.slice(1)+'</b></span><span>Entrate <b>'+euro(E[meseSel])+'</b></span><span>Spese <b>'+euro(U[meseSel])+'</b></span></div>';}
  else h+='<div class="apInf">Nessun movimento in quest\'anno</div>';
  box.innerHTML=h;
  box.querySelectorAll('.m').forEach(function(x){x.onclick=function(){meseSel=+x.getAttribute('data-m');window.barre();};});
};

/* ---------- 3. Home per giorno: collegato per ultimo, sopra a conti.js e agli altri ---------- */
function collegaHome(){
  var oDis=window.disegna;
  window.disegna=function(){
    var r=oDis.apply(this,arguments);
    try{
      if(pagina!=='home')return r;
      var q=document.getElementById('q'),qc=document.getElementById('qCat'),ce=document.getElementById('cerca');
      if(ce&&ce.classList.contains('on')&&(((q&&q.value)||'').trim()||(qc&&qc.value)))return r;
      var l=document.getElementById('lista');
      /* id della voce: prima l'attributo data-id, che e' quello giusto; la
         lettura dall'onclick resta solo per le righe scritte da moduli vecchi */
      var ids=[].map.call(l.querySelectorAll('.riga'),function(x){
        var d=x.getAttribute('data-id');if(d)return +d;
        var m=/mostra\((\d+)\)/.exec(x.getAttribute('onclick')||'');return m?+m[1]:null;
      }).filter(function(x){return x!=null;});
      if(!ids.length)return r;
      var per={};voci.forEach(function(v){per[v.id]=v;});
      var cn=contiInfo(),att=cn?cn.att:'t';
      var gruppi=[],cur=null;
      ids.forEach(function(id){var v=per[id];if(!v)return;if(!cur||cur.k!==v.data){cur={k:v.data,v:[]};gruppi.push(cur);}cur.v.push(v);});
      if(!gruppi.length)return r;
      l.innerHTML=gruppi.map(function(g){
        var sp=g.v.reduce(function(s,v){return s+(v.tipo==='e'?0:(+v.imp||0));},0);
        /* data-g = il giorno in cifre: serve a controllo.js per collegare
           l'intestazione al giorno senza dover interpretare la scritta */
        return '<div class="apG" data-g="'+esc(g.k)+'"><b>'+etichettaGiorno(g.k)+'</b><span>'+(sp?'−'+euro(sp):'')+'</span></div>'+g.v.map(function(v){
          var col=colOk(coloreCat(v.cat)),sotto=[];
          if(v.nota)sotto.push(esc(v.nota));
          if(cn&&(att==='t'||!att))sotto.push(esc(nomeConto(cn,v.conto)));
          return '<div class="riga apR '+(v.tipo==='e'?'e':'u')+'" data-id="'+(+v.id)+'" onclick="mostra('+(+v.id)+')"><span class="ico" style="background:'+col+'33">'+iconaCat(v.cat)+'</span><span class="tx"><b>'+nomeVoce(v)+(v.tipo==='a'?' (accumulo)':'')+(v.all&&v.all.length?' 📎':'')+'</b>'+(sotto.length?'<small>'+sotto.join(' · ')+'</small>':'')+'</span><span class="imp">'+(v.tipo==='e'?'+':'−')+euro(+v.imp||0)+'</span></div>';
        }).join('');
      }).join('');
    }catch(e){}
    return r;
  };
}
var tent=0;(function prova(){if(document.getElementById('cnCard')||++tent>80){setTimeout(function(){collegaHome();try{disegna();}catch(e){}},300);}else setTimeout(prova,100);})();

/* ---------- 5. schermata d'accesso: aggiunge il logo a quella vera di sync.js ---------- */
var LOGO='<div class="cer"><svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="var(--accento)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 22h32a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6h26"/><path d="M52 31H42a6 6 0 0 0 0 12h10" stroke-linecap="butt"/><circle cx="43" cy="37" r="2.8" fill="var(--accento)" stroke="none"/></svg></div><div class="nm">Gestionale</div>';
function sistemaAccesso(){
  var b=document.getElementById('syBenv');if(!b)return;
  var sc=b.querySelector('#bvScelta');if(!sc)return;
  if(!b.querySelector('.apLogo')){
    var lg=document.createElement('div');lg.className='apLogo';lg.innerHTML=LOGO;b.insertBefore(lg,b.firstChild);
    var nt=document.createElement('div');nt.className='apNota';nt.textContent='I dati partono cifrati: senza la tua frase segreta nessuno può leggerli.';sc.appendChild(nt);
  }
  var lg2=b.querySelector('.apLogo'),bs=b.querySelector(':scope>.bvS');
  var scelta=sc.style.display!=='none';
  b.classList.toggle('apScelta',scelta);
  /* il testo sotto il titolo va sotto al logo nella scelta, torna al suo posto nel modulo */
  if(scelta&&bs)lg2.appendChild(bs);
  else if(!scelta){var s2=lg2.querySelector('.bvS');if(s2)b.insertBefore(s2,sc);}
}
var osservato=null,ossB=new MutationObserver(sistemaAccesso);
function guardaBenv(){
  var b=document.getElementById('syBenv');
  if(b&&b!==osservato){osservato=b;ossB.disconnect();ossB.observe(b,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});}
  sistemaAccesso();
}
new MutationObserver(guardaBenv).observe(document.body,{childList:true});
guardaBenv();

try{if(pagina==='categorie')disegnaCat();}catch(e){}
})();
