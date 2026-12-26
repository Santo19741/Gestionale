/* AZIONI - investimenti a riquadri (fondi o titoli), tutto in euro e con inserimento manuale */
(function(){
'use strict';
var K_F='azioniFondi',K_V='azioniVisti';
var fondi=[],visti=[];
var editF=null,editR=null,nettoMan=false,nqMan=false,idc=0;

/* Alla prima apertura nascono due riquadri vuoti coi nomi dei tuoi investimenti */
var SEED_NOME='Morgan Stanley Investment Funds - Global Opportunity Fund A';
var SEED2_NOME='BlackRock Global Funds - World Technology Fund E2';
var SEED=[];

function $(id){return document.getElementById(id);}
function nid(){idc++;return Date.now()*100+(idc%100);}
function num(s){
  var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));
  return isNaN(n)?NaN:n;
}
function r2(n){return Math.round(n*100)/100;}
function r3(n){return Math.round(n*1000)/1000;}
function fmtN(n,d){return n.toLocaleString('it-IT',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?3:d});}
function eu(n){return euro(n);}
function perc(n){return (n>0?'+':'')+n.toLocaleString('it-IT',{maximumFractionDigits:1})+'%';}
function segno(n){return n>=0?'+':'-';}
function colG(n){return n==null?'':(n>=0?'var(--verde)':'var(--rosso)');}
function oggiIso(){
  var d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function dataBreve(iso){
  var p=String(iso||'').split('-');
  return p.length===3?p[2]+'/'+p[1]+'/'+p[0].slice(2):'';
}
function inpVal(n){return n==null||isNaN(n)?'':String(n).replace('.',',');}

function carica(){
  var f=null,v=null;
  try{f=JSON.parse(localStorage.getItem(K_F));}catch(e){f=null;}
  try{v=JSON.parse(localStorage.getItem(K_V));}catch(e){v=null;}
  if(!Array.isArray(f)){
    f=[{id:nid(),nome:SEED_NOME,vq:null,vqData:'',righe:SEED.map(function(s){
      return {id:nid(),data:s[0],vers:s[1],comm:s[2],vq:s[3],nq:s[4],netto:s[5]};
    })},{id:nid(),nome:SEED2_NOME,vq:null,vqData:'',righe:[]}];
  }
  fondi=f;
  fondi.forEach(function(x){if(!Array.isArray(x.righe))x.righe=[];if(!x.breve)x.breve=breveAuto(x.nome);
    if(!x.valuta)x.valuta=(x.vqUsd>0)?'USD':'EUR';});
  if(!Array.isArray(v)){
    v=voci.filter(function(x){return (x.tipo==='u'||x.tipo==='a')&&x.cat===accu.inv.nome;}).map(function(x){return x.id;});
  }
  visti=v;
  sincronizza();
  salva();
}
function sincronizza(){
  var ch=false;
  voci.forEach(function(v){
    if(!v.fondo||!(v.tipo==='u'||v.tipo==='a')||v.cat!==accu.inv.nome)return;
    var f=trova(v.fondo);if(!f)return;
    var found=null,fo=null;
    fondi.forEach(function(x){x.righe.forEach(function(r){if(r.voce===v.id){found=r;fo=x;}});});
    if(found){
      if(fo.id!==f.id&&found.auto){fo.righe=fo.righe.filter(function(r){return r!==found;});f.righe.push(found);ch=true;}
      if(found.auto&&found.vq==null&&found.comm==null&&(found.vers!==v.imp||found.data!==v.data)){found.vers=v.imp;found.data=v.data;ch=true;}
    }else{
      f.righe.push({id:nid(),data:v.data,vers:v.imp,comm:null,vq:null,nq:null,netto:null,voce:v.id,auto:true});ch=true;
    }
    if(visti.indexOf(v.id)<0){visti.push(v.id);ch=true;}
  });
  fondi.forEach(function(x){
    var n=x.righe.length;
    x.righe=x.righe.filter(function(r){return !(r.auto&&r.vq==null&&r.comm==null&&!voci.some(function(v){return v.id===r.voce;}));});
    if(x.righe.length!==n)ch=true;
  });
  if(ch)salva();
}
function salva(){
  localStorage.setItem(K_F,JSON.stringify(fondi));
  localStorage.setItem(K_V,JSON.stringify(visti));
}
var sel=localStorage.getItem('azioniSel')||'tot';
function breveAuto(n){
  var w=String(n).split(' - ')[0].trim().split(/\s+/),g=['Global','Investment','Funds','Fund','SICAV','ETF','Group'];
  var b=(w.length>1&&g.indexOf(w[1])<0)?w[0]+' '+w[1]:w[0];
  return b.slice(0,18);
}
function nomeB(f){return f.breve||breveAuto(f.nome);}
function azSel(s){sel=String(s);localStorage.setItem('azioniSel',sel);disegna();}
function trova(id){return fondi.find(function(f){return f.id===id;})||null;}

var K_C='azioniCambio';
function cambioGet(){try{var c=JSON.parse(localStorage.getItem(K_C));return (c&&c.r>0)?c:null;}catch(e){return null;}}
function cambioR(){var c=cambioGet();return c?c.r:0;}
function cambioSalva(r,auto){localStorage.setItem(K_C,JSON.stringify({r:r,data:oggiIso(),auto:!!auto}));}
/* Il cambio euro/dollaro si scrive a mano (azCambio): la richiesta automatica a api.frankfurter.app era bloccata
   dal browser (CORS) e non ha mai funzionato. Toglierla leva un errore a ogni avvio e una chiamata fuori dall'app. */
function azCambio(){
  var c=cambioGet();
  var n=prompt('Quanti dollari valgono 1 euro? (es. 1,08)',c?String(c.r).replace('.',','):'');
  if(n==null)return;
  var v=num(n);
  if(!(v>0)){alert('Scrivi un numero valido, per esempio 1,08');return;}
  cambioSalva(v,false);disegna();
}
function stat(f){
  var s={vers:0,versC:0,comm:0,quote:0,incompl:0,vq:0,vqData:'',valore:null,guad:null,perc:null};
  var ult=null;
  f.righe.forEach(function(r){
    s.vers+=r.vers||0;s.comm+=r.comm||0;s.quote+=r.nq||0;
    if(r.nq==null||r.vq==null)s.incompl++;else s.versC+=r.vers||0;
    if(r.vq>0&&(!ult||r.data>=ult.data))ult=r;
  });
  s.vers=r2(s.vers);s.versC=r2(s.versC);s.comm=r2(s.comm);
  var cb=cambioR();
  if(f.valuta==='USD'&&f.vqUsd>0&&cb>0){s.vq=f.vqUsd/cb;s.vqData=f.vqData||'';s.usd=f.vqUsd;}
  else if(f.vq>0){s.vq=f.vq;s.vqData=f.vqData||'';}
  else if(ult){s.vq=ult.vq;s.vqData=ult.data;}
  if(s.vq>0&&s.quote>0){
    s.valore=r2(s.quote*s.vq);
    s.guad=r2(s.valore-s.versC);
    s.perc=s.versC>0?s.guad/s.versC*100:null;
  }
  return s;
}
function totaliTutti(){
  var t={vers:0,versC:0,valore:0,guad:0,conValore:false};
  fondi.forEach(function(f){
    var s=stat(f);t.vers+=s.vers;
    if(s.valore!=null){t.valore+=s.valore;t.guad+=s.guad;t.versC+=s.versC;t.conValore=true;}
  });
  return t;
}
function daAssegnare(){
  return voci.filter(function(v){
    return (v.tipo==='u'||v.tipo==='a')&&v.cat===accu.inv.nome&&visti.indexOf(v.id)<0&&
      !fondi.some(function(f){return f.righe.some(function(r){return r.voce===v.id;});});
  }).sort(function(a,b){return a.data<b.data?1:-1;});
}

/* ---------- fisarmonica per anno (24 dicembre) ----------
   Gli elenchi dei movimenti di Azioni e del Fondo pensione erano una lista
   lunga senza fine. Andrea li voleva divisi per anno, chiusi, e si aprono
   premendo l'anno. Quali anni sono aperti sta qui in memoria (fsApe), non in
   localStorage: deve durare finche' l'app e' aperta, non per sempre.
   La usa anche pensione.js, tramite window.__fisa. */
var fsApe={};
function fisa(chiave,rr,fnRiga){
  if(!rr.length)return '';
  var anni=[],per={};
  rr.forEach(function(r){
    var y=String(r.data||'').slice(0,4)||'—';
    if(!per[y]){per[y]=[];anni.push(y);}
    per[y].push(r);
  });
  return anni.map(function(y,i){
    var k=chiave+'|'+y;
    /* la prima volta e' aperto solo l'anno piu' recente */
    var ap=(k in fsApe)?fsApe[k]:(i===0);
    var somma=per[y].reduce(function(s,r){return s+(+r.vers||0);},0);
    var n=per[y].length;
    return '<div class="fsY'+(ap?' ap':'')+'" data-k="'+esc(k)+'">'+
      '<button type="button" class="fsH" onclick="fsTog(this)" aria-expanded="'+(ap?'true':'false')+'">'+
      '<b>'+esc(y)+'</b><small>'+n+(n===1?' movimento':' movimenti')+'</small>'+
      '<span class="fsN">'+eu(somma)+'</span><i class="fsF">\u203a</i></button>'+
      '<div class="fsB"><div>'+per[y].map(fnRiga).join('')+'</div></div></div>';
  }).join('');
}
window.fsTog=function(b){
  var y=b.parentNode;
  var ap=!y.classList.contains('ap');
  y.classList.toggle('ap',ap);
  b.setAttribute('aria-expanded',ap?'true':'false');
  var k=y.getAttribute('data-k');if(k)fsApe[k]=ap;
};
window.__fisa=fisa;

/* ---------- andamento: versato e valore nel tempo (26 dicembre) ----------
   Andrea ha scelto questo fra tre modelli: la linea verde e' quanto vale
   l'investimento, quella tratteggiata quanto ci ha messo, e lo spazio verde
   fra le due e' il guadagno. I numeri si leggono SOTTO il disegno passando il
   dito sopra: un fumetto attaccato al dito coprirebbe il punto che si guarda,
   e il 19 dicembre Andrea l'aveva gia' bocciato in Investimenti.
   Mese per mese: versato = somma dei versamenti fino a quel mese; valore =
   quote possedute per l'ultimo valore quota conosciuto fino a quel mese. */
var MNB=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio',
         'agosto','settembre','ottobre','novembre','dicembre'];
function serie(fs){
  var rr=[];
  fs.forEach(function(f){f.righe.forEach(function(r){if(r.data)rr.push({f:f,r:r});});});
  if(!rr.length)return null;
  rr.sort(function(a,b){return a.r.data<b.r.data?-1:(a.r.data>b.r.data?1:0);});
  var primo=rr[0].r.data.slice(0,7),fine=oggiIso().slice(0,7);
  if(primo>fine)fine=primo;
  var ms=[],y=+primo.slice(0,4),mo=+primo.slice(5,7);
  while(ms.length<720){
    var k=y+'-'+(mo<10?'0':'')+mo;
    ms.push(k);
    if(k>=fine)break;
    mo++;if(mo>12){mo=1;y++;}
  }
  var per={};fs.forEach(function(f){per[f.id]={q:0,vq:0};});
  var vers=[],val=[],i=0,cum=0;
  ms.forEach(function(k){
    while(i<rr.length&&rr[i].r.data.slice(0,7)<=k){
      var x=rr[i];
      cum+=(+x.r.vers||0);
      if(x.r.nq!=null)per[x.f.id].q+=(+x.r.nq||0);
      if(x.r.vq>0)per[x.f.id].vq=+x.r.vq;
      i++;
    }
    vers.push(r2(cum));
    var v=0;
    fs.forEach(function(f){var p=per[f.id];if(p.q>0&&p.vq>0)v+=p.q*p.vq;});
    val.push(r2(v));
  });
  /* l'ultimo punto usa il valore quota di oggi, che e' piu' aggiornato di
     quello dell'ultimo movimento (ed e' gia' convertito, se il fondo e' in $) */
  var oggi=0,c=false;
  fs.forEach(function(f){var s=stat(f);if(s.valore!=null){oggi+=s.valore;c=true;}});
  if(c)val[val.length-1]=r2(oggi);
  return {ms:ms,vers:vers,val:val};
}

var GR=null;   /* i dati del grafico disegnato ora, per la lettura col dito */
function grafico(fs,chiave){
  var d=serie(fs);
  if(!d)return '';
  var k='gr|'+chiave;
  var ap=(k in fsApe)?fsApe[k]:false;
  var testa='<div class="fsY'+(ap?' ap':'')+'" data-k="'+esc(k)+'">'+
    '<button type="button" class="fsH" onclick="fsTog(this)" aria-expanded="'+(ap?'true':'false')+'">'+
    '<b>Andamento</b><small>versato e valore nel tempo</small><i class="fsF">\u203a</i></button>';
  if(d.ms.length<2)
    return testa+'<div class="fsB"><div><div class="azGv" style="padding:8px 4px">'+
      'Serve pi\u00f9 di un mese di movimenti per vedere un andamento.</div></div></div></div>';

  var W=330,H=168,y0=130,x0=10,passo=(W-x0-12)/(d.ms.length-1);
  var max=1;d.vers.forEach(function(v){if(v>max)max=v;});d.val.forEach(function(v){if(v>max)max=v;});
  max*=1.06;
  d.W=W;d.x0=x0;d.passo=passo;d.y0=y0;d.max=max;
  GR=d;
  function py(v){return (y0-v/max*110).toFixed(1);}
  function px(i){return (x0+i*passo).toFixed(1);}
  var pV=d.ms.map(function(_,i){return px(i)+','+py(d.vers[i]);}).join(' ');
  var pL=d.ms.map(function(_,i){return px(i)+','+py(d.val[i]);}).join(' ');
  var area=pL+' '+d.ms.map(function(_,i){var j=d.ms.length-1-i;return px(j)+','+py(d.vers[j]);}).join(' ');
  var anni='';
  d.ms.forEach(function(kk,i){
    if(kk.slice(5)!=='01'&&i!==0)return;
    var x=x0+i*passo,anc='middle';
    if(x<22){x=x0;anc='start';}
    else if(x>W-26){x=W-10;anc='end';}
    anni+='<text x="'+x.toFixed(1)+'" y="'+(y0+15)+'" font-size="10" fill="var(--muto,#8ea09a)" text-anchor="'+anc+'">'+kk.slice(0,4)+'</text>';
  });
  return testa+'<div class="fsB"><div><div class="azG">'+
    '<div class="azGl"><span><i style="background:var(--verde)"></i>Valore</span>'+
    '<span><i style="background:var(--muto,#8ea09a)"></i>Versato</span></div>'+
    '<svg id="azGs" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Andamento del versato e del valore nel tempo">'+
    '<defs><linearGradient id="azGg" x1="0" y1="0" x2="0" y2="1">'+
    '<stop offset="0%" stop-color="var(--verde)" stop-opacity=".30"/>'+
    '<stop offset="100%" stop-color="var(--verde)" stop-opacity=".04"/></linearGradient></defs>'+
    '<line x1="'+x0+'" y1="'+y0+'" x2="'+(W-10)+'" y2="'+y0+'" stroke="var(--bordo)"/>'+
    '<polygon points="'+area+'" fill="url(#azGg)"/>'+
    '<polyline points="'+pV+'" fill="none" stroke="var(--muto,#8ea09a)" stroke-width="2" stroke-dasharray="4 4" stroke-linejoin="round"/>'+
    '<polyline points="'+pL+'" fill="none" stroke="var(--verde)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'+
    anni+
    '<line id="azGd" x1="0" y1="8" x2="0" y2="'+y0+'" stroke="var(--muto,#8ea09a)" stroke-dasharray="3 3" opacity="0"/>'+
    '<circle id="azGpa" r="3.6" fill="var(--muto,#8ea09a)" opacity="0"/>'+
    '<circle id="azGpb" r="3.8" fill="var(--verde)" opacity="0"/></svg>'+
    '<div class="azGv" id="azGv">Passa il dito sul grafico.</div>'+
    '</div></div></div></div>';
}

/* gli eventi vanno riattaccati a ogni disegno: disegnaAz rifa' tutto l'HTML */
function agganciaGrafico(){
  var sv=document.getElementById('azGs');
  if(!sv||!GR)return;
  var d=GR,V=document.getElementById('azGv'),
      L=document.getElementById('azGd'),
      pa=document.getElementById('azGpa'),pb=document.getElementById('azGpb');
  function py(v){return (d.y0-v/d.max*110).toFixed(1);}
  function leggi(e){
    e.preventDefault();
    var r=sv.getBoundingClientRect();
    var i=Math.round(((e.clientX-r.left)/r.width*d.W-d.x0)/d.passo);
    i=Math.max(0,Math.min(d.ms.length-1,i));
    var x=(d.x0+i*d.passo).toFixed(1);
    L.setAttribute('x1',x);L.setAttribute('x2',x);L.setAttribute('opacity','1');
    pa.setAttribute('cx',x);pa.setAttribute('cy',py(d.vers[i]));pa.setAttribute('opacity','1');
    pb.setAttribute('cx',x);pb.setAttribute('cy',py(d.val[i]));pb.setAttribute('opacity','1');
    var g=r2(d.val[i]-d.vers[i]),col=g>=0?'var(--verde)':'var(--rosso)';
    V.innerHTML='<b class="m">'+MNB[parseInt(d.ms[i].slice(5),10)-1]+' '+d.ms[i].slice(0,4)+'</b>'+
      '<div class="azGr"><i style="background:var(--verde)"></i><span class="n">Valore</span><b>'+eu(d.val[i])+'</b></div>'+
      '<div class="azGr"><i style="background:var(--muto,#8ea09a)"></i><span class="n">Versato</span><b>'+eu(d.vers[i])+'</b></div>'+
      '<div class="azGr"><i style="background:'+col+'"></i><span class="n">'+(g>=0?'Guadagno':'Perdita')+
      '</span><b style="color:'+col+'">'+(g>=0?'+':'\u2212')+eu(Math.abs(g))+'</b></div>';
  }
  function via(){
    L.setAttribute('opacity','0');
    pa.setAttribute('opacity','0');pb.setAttribute('opacity','0');
    V.textContent='Passa il dito sul grafico.';
  }
  sv.addEventListener('pointerdown',leggi);
  sv.addEventListener('pointermove',leggi);
  sv.addEventListener('pointerup',via);
  sv.addEventListener('pointerleave',via);
}


function disegnaAz(){

  if(!$('azioni'))return;
  var d=daAssegnare(),h='';
  if(d.length){
    var opz=fondi.map(function(f){return '<option value="'+f.id+'">'+esc(nomeB(f))+'</option>';}).join('')+'<option value="new">+ Nuovo investimento...</option>';
    h='<div class="card"><h4>Nuovi investimenti da assegnare</h4><div class="azn">Scegli a quale investimento appartengono. Poi completi tu gli altri dati.</div>'+
      d.map(function(v){
        return '<div class="azs"><div><b>'+dataBreve(v.data)+'</b> · '+eu(v.imp)+(v.nota?'<br><span class="azn">'+esc(v.nota)+'</span>':'')+'</div>'+
          '<select id="azs'+v.id+'">'+opz+'</select>'+
          '<div class="azb"><button onclick="azAssegna('+v.id+')">Aggiungi</button><button class="no" onclick="azIgnora('+v.id+')">Ignora</button></div></div>';
      }).join('')+'</div>';
  }
  $('azDa').innerHTML=h;

  if(sel!=='tot'&&!trova(+sel))sel='tot';
  var tt=totaliTutti();
  var T='<div class="azgrid"><div class="azti'+(sel==='tot'?' on':'')+'" onclick="azSel(\'tot\')"><b>Totale</b><small>'+eu(tt.vers)+'</small></div>';
  fondi.forEach(function(f){
    T+='<div class="azti'+(String(f.id)===sel?' on':'')+'" onclick="azSel('+f.id+')"><b>'+esc(nomeB(f))+'</b><small>'+eu(stat(f).vers)+'</small></div>';
  });
  T+='<div class="azti azplus" onclick="azAggiungiFondo()"><b>+</b><small>Aggiungi investimento</small></div></div>';
  $('azTiles').innerHTML=T;
  if(sel==='tot'){
    var g='<div class="azt azsum"><div class="azsl">Totale investimenti</div><div class="tot"><div><small>Versato</small><b>'+eu(tt.vers)+'</b></div>'+
      '<div><small>Valore</small><b>'+(tt.conValore?eu(tt.valore):'–')+'</b></div>'+
      '<div><small>Guadagno</small><b style="color:'+(tt.conValore?colG(tt.guad):'inherit')+'">'+(tt.conValore?segno(tt.guad)+eu(Math.abs(tt.guad)):'–')+'</b></div></div>'+
      '<div class="azk">'+(tt.conValore&&tt.versC>0?'<b style="color:'+colG(tt.guad)+'">'+perc(tt.guad/tt.versC*100)+'</b> sul versato':'Per vedere valore e guadagno inserisci il valore quota')+'</div></div>';
    if(fondi.length){
      g+='<div class="azt"><div class="azth"><b>Riepilogo per investimento</b></div>'+fondi.map(function(f){
        var s=stat(f);
        return '<div class="azr" onclick="azSel('+f.id+')"><div><b>'+esc(nomeB(f))+'</b><br><small class="azn">'+f.righe.length+(f.righe.length===1?' movimento':' movimenti')+' · '+fmtN(s.quote,3)+' quote</small></div>'+
          '<div class="azrv">'+eu(s.vers)+'<br><small class="azn">'+(s.valore!=null?'valore '+eu(s.valore):'valore –')+'</small>'+
          (s.guad!=null?'<br><small style="color:'+colG(s.guad)+'">'+segno(s.guad)+eu(Math.abs(s.guad))+'</small>':'')+'</div></div>';
      }).join('')+'</div>';
    }else g+='<div class="azn" style="text-align:center">Nessun investimento. Tocca <b>+</b> e scrivi il nome.</div>';
    $('azFondi').innerHTML=g+(fondi.length?'<div class="azt">'+grafico(fondi,'tot')+'</div>':'');
    agganciaGrafico();
  }else{
    var f=trova(+sel),s=stat(f);
    var rr=f.righe.slice().sort(function(a,b){return a.data<b.data?1:(a.data>b.data?-1:0);});
    var t='<div class="tot"><div><small>Versato</small><b>'+eu(s.vers)+'</b></div>'+
      '<div><small>Valore</small><b>'+(s.valore!=null?eu(s.valore):'–')+'</b></div>'+
      '<div><small>Guadagno</small><b style="color:'+colG(s.guad)+'">'+(s.guad==null?'–':segno(s.guad)+eu(Math.abs(s.guad)))+'</b></div></div>';
    var k='<div class="azk"><b>'+fmtN(s.quote,3)+'</b> quote · commissioni <b>'+eu(s.comm)+'</b>'+
      (s.vq>0?'<br>valore quota <b>'+(s.usd>0?'$ '+fmtN(s.usd,2)+' ≈ ':'')+fmtN(s.vq,2)+' €</b>'+(s.vqData?' del '+dataBreve(s.vqData):''):'')+
      (s.perc!=null?' · <b style="color:'+colG(s.guad)+'">'+perc(s.perc)+'</b>':'')+
      (s.incompl?'<br><span style="color:var(--rosso)">'+s.incompl+(s.incompl===1?' movimento da completare':' movimenti da completare')+'</span>':'')+'</div>';
    var usd=f.valuta==='USD',cbI=cambioGet();
    var chipV='<div class="azp"><span>Valuta del valore quota</span></div><div class="azb" style="margin:0 0 6px"><button class="'+(usd?'no':'')+'" onclick="azValuta('+f.id+',\'EUR\')">\u20ac Euro</button><button class="'+(usd?'':'no')+'" onclick="azValuta('+f.id+',\'USD\')">$ Dollari</button></div>';
    var vq=chipV+'<div class="azp"><span>Valore quota oggi ('+(usd?'$':'\u20ac')+')</span><input type="text" inputmode="decimal" id="azq'+f.id+'" value="'+(usd?(f.vqUsd>0?inpVal(f.vqUsd):''):(f.vq>0?inpVal(f.vq):''))+'" placeholder="es. 141,52">'+
      '<button onclick="azVq('+f.id+')">Salva</button></div>'+
      '<div class="azn" style="text-align:center">'+
      (usd&&!(f.vqUsd>0)&&s.vq>0?'uso il valore dell\'ultimo movimento ('+fmtN(s.vq,2)+' \u20ac): scrivi sopra quello di oggi in $ \u00b7 ':'')+
      (!usd&&!(f.vq>0)&&s.vq>0?'uso il valore dell\'ultimo movimento ('+fmtN(s.vq,2)+' \u20ac): scrivi sopra quello di oggi \u00b7 ':'')+
      (usd?(cbI?'cambio 1 \u20ac = '+fmtN(cbI.r,4)+' $ ('+dataBreve(cbI.data)+(cbI.auto?', automatico':', a mano')+')':'cambio non disponibile')+' \u00b7 <a href="#" onclick="azCambio();return false">cambia</a>':'')+'</div>';
    var righe=fisa('az'+f.id,rr,function(r){
      var mid=(r.nq!=null&&r.vq!=null)?fmtN(r.nq,3)+' q. a '+fmtN(r.vq,2)+' €':'<span style="color:var(--rosso)">da completare</span>';
      return '<div class="riga u" onclick="azApriRiga('+f.id+','+r.id+')"><span>'+dataBreve(r.data)+'</span><span>'+mid+
        (r.comm!=null&&r.comm>0?'<br><small class="azn">comm. '+eu(r.comm)+'</small>':'')+'</span><span class="imp">'+eu(r.vers)+'</span></div>';
    });
    var sm='<div class="azt azsum"><div class="azsl">'+esc(nomeB(f))+'</div>'+t+'<div class="azk">'+(s.perc!=null?'<b style="color:'+colG(s.guad)+'">'+perc(s.perc)+'</b> sul versato':'Per vedere valore e guadagno inserisci il valore quota')+'</div></div>';
    $('azFondi').innerHTML=sm+'<div class="azt"><div class="azth"><small class="azn" style="font-size:13px">'+esc(f.nome)+'</small></div>'+k+vq+
      '<button class="btnpieno azmini" onclick="azApriRiga('+f.id+')">+ Aggiungi movimento</button>'+
      (righe||'<div class="azn" style="text-align:center">Nessun movimento ancora.</div>')+
      (f.righe.some(function(r){return !r.voce;})?'<div class="azn" style="text-align:center"><a href="#" onclick="azPortaHome('+f.id+');return false">Mostra in Home i '+f.righe.filter(function(r){return !r.voce;}).length+' movimenti non ancora collegati</a></div>':'')+
      grafico([f],'f'+f.id)+
      '<div class="azb" style="margin-top:8px"><button class="no" onclick="azRinomina('+f.id+')">Cambia nome</button><button class="no" onclick="azElimFondo('+f.id+')">Elimina investimento</button></div></div>';
    agganciaGrafico();
  }
}

function disegnaHome(){
  var w=$('azHome');
  if(!w)return;
  var n=daAssegnare().length;
  if(!n){w.style.display='none';w.innerHTML='';return;}
  w.style.display='block';
  w.innerHTML='<div class="avviso" onclick="vai(\'azioni\')" style="display:block">'+n+(n===1?' investimento da assegnare':' investimenti da assegnare')+' \u00b7 tocca qui</div>';
}

/* investimenti */
function chiediNome(vecchio){
  var n=prompt('Nome dell\'investimento',vecchio||'');
  if(n==null)return null;
  n=n.trim();
  return n?n:null;
}
function chiediBreve(def){
  var b=prompt('Nome breve per il riquadro (basta una parte, es. Morgan Stanley)',def||'');
  if(b==null)return def;
  b=b.trim();
  return b?b.slice(0,18):def;
}
function azAggiungiFondo(){
  var n=chiediNome('');
  if(!n)return;
  var f={id:nid(),nome:n,breve:chiediBreve(breveAuto(n)),valuta:'EUR',vq:null,vqData:'',righe:[]};
  fondi.push(f);
  sel=String(f.id);localStorage.setItem('azioniSel',sel);
  salva();disegna();
}
function azRinomina(id){
  var f=trova(id);if(!f)return;
  var n=chiediNome(f.nome);
  if(!n)return;
  f.nome=n;f.breve=chiediBreve(nomeB(f));salva();disegna();
}
function azElimFondo(id){
  var f=trova(id);if(!f)return;
  if(!confirm('Eliminare "'+f.nome+'" con tutti i suoi '+f.righe.length+' movimenti? Le spese nel gestionale restano.'))return;
  fondi=fondi.filter(function(x){return x.id!==id;});
  sel='tot';localStorage.setItem('azioniSel',sel);
  salva();disegna();
}
function azVq(id){
  var f=trova(id),el=$('azq'+id);
  if(!f||!el)return;
  var v=num(el.value),usd=f.valuta==='USD';
  if(el.value.trim()===''){f.vq=null;f.vqUsd=null;f.vqData='';}
  else if(v>0){
    if(usd){
      if(!(cambioR()>0)){alert('Il cambio non \u00e8 disponibile. Tocca "cambia" sotto e scrivi quanti dollari valgono 1 euro.');return;}
      f.vqUsd=v;
    }else f.vq=v;
    f.vqData=oggiIso();
  }
  else{alert('Scrivi un valore quota valido, in '+(usd?'dollari':'euro'));return;}
  salva();disegna();
}
function azValuta(id,v){
  var f=trova(id);if(!f)return;
  f.valuta=v==='USD'?'USD':'EUR';
  salva();disegna();
}

/* da assegnare */
function azAssegna(vid){
  var v=voci.find(function(x){return x.id===vid;}),sel=$('azs'+vid);
  if(!v||!sel)return;
  var f;
  if(sel.value==='new'){
    var n=chiediNome('');
    if(!n)return;
    f={id:nid(),nome:n,breve:chiediBreve(breveAuto(n)),valuta:'EUR',vq:null,vqData:'',righe:[]};
    fondi.push(f);
  }else f=trova(+sel.value);
  if(!f)return;
  f.righe.push({id:nid(),data:v.data,vers:v.imp,comm:null,vq:null,nq:null,netto:null,voce:v.id});
  visti.push(v.id);
  salva();disegna();
}
function azIgnora(vid){
  visti.push(vid);
  salva();disegna();
}

/* movimento */
function azApriRiga(fid,rid){
  var f=trova(fid);if(!f)return;
  var r=rid!=null?f.righe.find(function(x){return x.id===rid;})||null:null;
  editF=fid;editR=r?r.id:null;
  $('azTit').textContent=(r?'Modifica movimento':'Nuovo movimento')+' - '+f.nome;
  $('azData').value=r?r.data:oggiIso();
  $('azVers').value=r?inpVal(r.vers):'';
  $('azComm').value=r?inpVal(r.comm):'';
  $('azNetto').value=r?inpVal(r.netto):'';
  $('azVq').value=r?inpVal(r.vq):'';
  $('azNq').value=r?inpVal(r.nq):'';
  nettoMan=false;nqMan=false;
  if(r){
    var cn=(r.vers>0)?r2(r.vers-(r.comm||0)):null;
    nettoMan=r.netto!=null&&r.netto!==cn;
    var nn=(r.netto>0&&r.vq>0)?r3(r.netto/r.vq):null;
    nqMan=r.nq!=null&&r.nq!==nn;
  }
  $('azInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  $('azDel').style.display=r?'block':'none';
  $('ovAz').classList.add('on');
}
function azCalc(campo){
  if(campo==='netto')nettoMan=true;
  if(campo==='nq')nqMan=true;
  if(!nettoMan){
    var v=num($('azVers').value),c=num($('azComm').value);
    if(v>0)$('azNetto').value=inpVal(r2(v-(isNaN(c)?0:c)));
    else $('azNetto').value='';
  }
  if(!nqMan){
    var n=num($('azNetto').value),q=num($('azVq').value);
    $('azNq').value=(n>0&&q>0)?inpVal(r3(n/q)):'';
  }
  if(nettoMan||nqMan)$('azInfo').innerHTML='Valori scritti a mano. <a href="#" onclick="azRicalcola();return false">Ricalcola</a>';
}
function azRicalcola(){
  nettoMan=false;nqMan=false;
  $('azInfo').textContent='Netto e quote si calcolano da soli, ma puoi correggerli.';
  azCalc('');
}
function opz(id){
  var s=$(id).value.trim();
  if(s==='')return null;
  var n=num(s);
  return isNaN(n)?NaN:n;
}
function azSalvaRiga(){
  var f=trova(editF);if(!f)return;
  var data=$('azData').value,vers=num($('azVers').value);
  var comm=opz('azComm'),netto=opz('azNetto'),vq=opz('azVq'),nq=opz('azNq');
  if(!data){alert('Scegli la data');return;}
  if(!(vers>0)){alert('Scrivi il versamento in euro');return;}
  if([comm,netto,vq,nq].some(function(x){return x!=null&&isNaN(x);})){alert('Controlla i numeri: uno non è valido');return;}
  var r=editR!=null?f.righe.find(function(x){return x.id===editR;}):null;
  if(r){
    r.data=data;r.vers=vers;r.comm=comm;r.netto=netto;r.vq=vq;r.nq=nq;
  }else{
    var nr={id:nid(),data:data,vers:vers,comm:comm,netto:netto,vq:vq,nq:nq};
    var nv=creaVoce(f,data,vers);nr.voce=nv.id;
    f.righe.push(nr);
  }
  if(r&&r.voce){var vv=voci.find(function(x){return x.id===r.voce;});if(vv){vv.imp=vers;vv.data=data;salvaTutto();}}
  salva();chiudi('ovAz');disegna();
}
function creaVoce(f,data,vers){
  var nv={id:Date.now()+Math.floor(Math.random()*1000),tipo:'a',data:data,cat:accu.inv.nome,imp:vers,nota:nomeB(f),fondo:f.id,all:[]};
  voci.push(nv);visti.push(nv.id);salvaTutto();
  return nv;
}
function azPortaHome(id){
  var f=trova(id);if(!f)return;
  var m=f.righe.filter(function(r){return !r.voce;});
  if(!m.length){return;}
  if(!confirm('Metto in Home '+m.length+(m.length===1?' movimento':' movimenti')+' di '+nomeB(f)+' come uscite di Investimenti. Il saldo del conto scende di '+eu(m.reduce(function(a,r){return a+r.vers;},0))+'. Vuoi procedere?'))return;
  m.forEach(function(r){r.voce=creaVoce(f,r.data,r.vers).id;});
  salva();disegna();
}
function azEliminaRiga(){
  var f=trova(editF);if(!f||editR==null)return;
  if(!confirm('Eliminare questo movimento?'))return;
  var id=editR;
  var rr=f.righe.find(function(x){return x.id===id;});
  f.righe=f.righe.filter(function(x){return x.id!==id;});
  if(rr&&rr.voce&&!rr.auto&&confirm('Tolgo anche la voce in Home?')){voci=voci.filter(function(v){return v.id!==rr.voce;});salvaTutto();}
  salva();chiudi('ovAz');disegna();
}
function azRicarica(){carica();disegnaHome();if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();}

var CSS='.azn{color:var(--sub);font-size:13px;margin:6px 0;line-height:1.4}'+
/* fisarmonica: i movimenti raggruppati per anno, si apre premendo l'anno */
'.fsY{margin:6px 0}'+
'.fsH{width:100%;display:flex;align-items:center;gap:10px;background:transparent;border:0;color:var(--testo);font:inherit;font-size:15px;padding:11px 10px;border-radius:12px;text-align:left;-webkit-tap-highlight-color:transparent}'+
'.fsH:active{background:var(--sup2)}'+
'.fsH b{font-weight:600}'+
'.fsH small{color:var(--sub);font-size:12.5px;flex:1}'+
'.fsH .fsN{font-weight:600;font-size:14px}'+
'.fsF{font-style:normal;font-size:18px;color:var(--muto);display:inline-block;transition:transform .18s ease}'+
'.fsY.ap .fsF{transform:rotate(90deg)}'+
'.fsB{display:grid;grid-template-rows:0fr;transition:grid-template-rows .22s ease}'+
'.fsB>div{overflow:hidden;min-height:0}'+
'.fsY.ap .fsB{grid-template-rows:1fr}'+
/* grafico dell'andamento */
'.azG{padding:4px 2px 2px}'+
'.azG svg{display:block;width:100%;touch-action:none}'+
'.azGl{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--sub);margin:2px 0 6px;padding:0 4px}'+
'.azGl span{display:flex;align-items:center;gap:6px}'+
'.azGl i{width:14px;height:3px;border-radius:2px;display:inline-block}'+
'.azGv{min-height:44px;margin:4px 2px 0;font-size:13px;color:var(--sub)}'+
'.azGv b.m{display:block;color:var(--testo);margin-bottom:3px}'+
'.azGr{display:flex;align-items:center;gap:8px;line-height:1.7}'+
'.azGr i{width:10px;height:10px;border-radius:3px;flex:none}'+
'.azGr .n{flex:1}.azGr b{color:var(--testo)}'+
'.azt{background:var(--card);backdrop-filter:blur(6px);border:1px solid var(--bordo);border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:var(--ombra)}'+
'.azth{font-size:17px;margin-bottom:6px;line-height:1.3}'+
'.azk{color:var(--sub);font-size:13px;margin:6px 0 8px;line-height:1.6;text-align:center}'+
'.azk b{color:var(--testo)}'+
'.azp{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px;color:var(--sub)}'+
'.azp span{flex:0 0 auto;max-width:42%}'+
'.azp input,.azs select{flex:1;min-width:0;padding:10px;font-size:16px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)}'+
'.azp button,.azb button{border:0;border-radius:10px;padding:10px 14px;background:var(--accento);color:#fff;font-size:14px}'+
'.azb{display:flex;gap:8px}'+
'.azb button.no{background:var(--bordo);color:var(--testo);flex:1}'+
'.azs{border-top:1px solid var(--bordo);padding:10px 0;display:flex;flex-direction:column;gap:8px}'+
'.azmini{margin:6px 0 10px;width:100%}'+
'.azt .riga{grid-template-columns:78px 1fr auto;margin-bottom:6px;box-shadow:none}'+
'.azgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}'+
'.azti{background:var(--card);backdrop-filter:blur(6px);border:1px solid var(--bordo);border-radius:16px;padding:14px 8px;min-height:74px;text-align:center;box-shadow:var(--ombra);display:flex;flex-direction:column;justify-content:center;gap:4px;cursor:pointer}'+
'.azti b{font-size:16px;line-height:1.2}'+
'.azti small{color:var(--sub);font-size:13px}'+
'.azti.on{background:linear-gradient(135deg,var(--head2),var(--accento));color:#fff;border-color:transparent}'+
'.azti.on small{color:#e6fff3}'+
'.azplus{border-style:dashed;background:transparent;box-shadow:none}'+
'.azplus b{font-size:24px}'+
'.azsum{padding:16px 12px}'+
'.azsl{text-align:center;color:var(--sub);font-size:14px;font-weight:600;margin-bottom:8px}'+
'.azsum .tot b{font-size:20px;white-space:nowrap}'+
'.azr{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--bordo);cursor:pointer}'+
'.azrv{text-align:right;font-weight:700;white-space:nowrap}'+
'#azTiles,#azFondi{margin-left:12px;margin-right:12px}#azTiles{margin-top:12px}'+
'#azHome{margin-top:0}';

var HTML='<section class="pagina" id="azioni">'+
'<div id="azDa"></div><div id="azTiles"></div><div id="azFondi"></div>'+
'<div style="height:30px"></div></section>';

var OV='<div class="overlay" id="ovAz"><div class="modal"><h3 id="azTit">Nuovo movimento</h3>'+
'<label>Data</label><input type="date" id="azData">'+
'<label>Versamento (€)</label><input type="text" inputmode="decimal" id="azVers" oninput="azCalc(\'vers\')">'+
'<label>Commissioni (€)</label><input type="text" inputmode="decimal" id="azComm" oninput="azCalc(\'comm\')">'+
'<label>Importo netto operato (€)</label><input type="text" inputmode="decimal" id="azNetto" oninput="azCalc(\'netto\')">'+
'<label>Valore quota (€)</label><input type="text" inputmode="decimal" id="azVq" oninput="azCalc(\'vq\')">'+
'<label>Numero quote</label><input type="text" inputmode="decimal" id="azNq" oninput="azCalc(\'nq\')">'+
'<div class="azn" id="azInfo"></div>'+
'<div class="azioni"><button class="del" id="azDel" onclick="azEliminaRiga()">Elimina</button><button class="no" onclick="chiudi(\'ovAz\')">Annulla</button><button class="ok" onclick="azSalvaRiga()">Salva</button></div>'+
'</div></div>';

var GUIDA='<details class="gd"><summary>16. Azioni 📈</summary><div>'+
'<p>Nel menu <b>Azioni</b> in alto trovi i riquadri: <b>Totale</b> (tutto insieme) e uno per ogni investimento, con un nome breve. Tocca un riquadro per vedere solo quell\'investimento. Con il riquadro <b>+</b> ne crei altri: scrivi il nome intero e poi un nome breve. Puoi averne quanti vuoi.</p>'+
'<p>Dentro un investimento tocca <b>+ Aggiungi movimento</b> e scrivi data, versamento, commissioni, valore quota e numero quote. Il netto e le quote si calcolano da soli, ma puoi correggerli. Per modificare un movimento, toccalo.</p>'+
'<p>Quando inserisci una spesa, anche fissa, nella categoria Investimenti, compare in alto in Azioni: scegli a quale investimento appartiene e poi completi i dati mancanti. Non cambia i totali del gestionale.</p>'+
'<p>Il valore si calcola con il valore quota dell\'ultimo movimento, oppure con quello che scrivi in <b>Valore quota oggi</b>, in dollari: l\'app lo converte in euro col cambio del giorno (si aggiorna da solo quando sei online, oppure lo scrivi tu con <b>cambia</b>). La somma di tutti gli investimenti sta in alto nella pagina Azioni.</p>'+
'</div></details>';

function init(){
  carica();
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend',HTML+OV);
  var voceMenu=Array.prototype.slice.call(document.querySelectorAll('#menu div')).filter(function(d){return d.textContent.trim()==='Investimenti e pensione';})[0];
  var it=document.createElement('div');it.textContent='Azioni';it.setAttribute('onclick',"vai('azioni')");
  if(voceMenu)voceMenu.parentNode.insertBefore(it,voceMenu.nextSibling);
  else if($('menu'))$('menu').appendChild(it);
  var acc=document.querySelector('#home .accu');
  var hw=document.createElement('div');hw.id='azHome';hw.style.display='none';
  if(acc)acc.parentNode.insertBefore(hw,acc.nextSibling);
  var gc=document.querySelector('#guida .guida');
  if(gc)gc.insertAdjacentHTML('beforeend',GUIDA);

  var vai0=window.vai,disegna0=window.disegna;
  if(typeof vai0==='function')window.vai=function(p){
    vai0(p);
    if(p==='azioni'&&$('titolo'))$('titolo').textContent='Azioni';
  };
  if(typeof disegna0==='function')window.disegna=function(){
    sincronizza();
    disegna0();
    disegnaHome();
    var tv=totaliTutti().vers,e1=$('accInv'),e2=$('pInv');
    if(fondi.length){if(e1)e1.textContent=euro(tv);if(e2)e2.textContent=euro(tv);}
    if(typeof pagina!=='undefined'&&pagina==='azioni')disegnaAz();
  };
  window.azCambio=azCambio;
  if(typeof window.disegna==='function')window.disegna();
  window.azAggiungiFondo=azAggiungiFondo;window.azSel=azSel;window.azRinomina=azRinomina;window.azElimFondo=azElimFondo;
  window.azVq=azVq;window.azValuta=azValuta;window.azPortaHome=azPortaHome;window.azAssegna=azAssegna;window.azIgnora=azIgnora;
  window.azApriRiga=azApriRiga;window.azCalc=azCalc;window.azRicalcola=azRicalcola;
  window.azSalvaRiga=azSalvaRiga;window.azEliminaRiga=azEliminaRiga;window.azRicarica=azRicarica;
  disegnaHome();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
