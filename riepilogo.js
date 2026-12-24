/* RIEPILOGO - confronto tra anni nelle spese fisse */
let rfModo=localStorage.getItem('rfModo')||'periodo';
let rfAnni=JSON.parse(localStorage.getItem('rfAnni')||'null');
const COL_ANNI=['#22c55e','#3b82f6','#f59e0b','#ec4899','#8b5cf6','#14b8a6','#ef4444','#64748b'];
function rfSetModo(m){rfModo=m;localStorage.setItem('rfModo',m);disegna();}
function rfToggleAnno(y){
  const s=new Set(rfAnniSel());
  if(s.has(y)){if(s.size>1)s.delete(y);}else s.add(y);
  rfAnni=[...s].sort();localStorage.setItem('rfAnni',JSON.stringify(rfAnni));disegna();
}
function rfAnniDisp(){
  const a=oggi.getFullYear(),set=new Set([a]);
  voci.forEach(v=>{if(v.chiaveFissa)set.add(+v.data.slice(0,4));});
  return [...set].sort((x,y)=>x-y);
}
function rfAnniSel(){
  const disp=rfAnniDisp();
  let s=Array.isArray(rfAnni)?rfAnni.filter(y=>disp.includes(y)):[];
  if(!s.length)s=disp.slice(-2);
  return s.sort((x,y)=>x-y);
}
function disegnaRfAnni(){
  const disp=rfAnniDisp(),sel=rfAnniSel(),cur=oggi.getFullYear();
  document.getElementById('rfAnniChips').innerHTML=disp.map(y=>'<button class="chip'+(sel.includes(y)?' on':'')+'" onclick="rfToggleAnno('+y+')">'+y+'</button>').join('');
  document.getElementById('rfAnniInfo').innerHTML='Tocca gli anni per aggiungerli o toglierli.'+(sel.includes(cur)?'<br>Il '+cur+' è ancora in corso: conta solo fino a oggi.':'');
  const col=y=>COL_ANNI[disp.indexOf(y)%COL_ANNI.length];
  const T={},U={};
  sel.forEach(y=>{T[y]=0;U[y]=0;});
  const G={};
  voci.forEach(v=>{
    if(!(v.tipo==='u'||v.tipo==='a'))return;
    const y=+v.data.slice(0,4);
    if(!(y in T))return;
    U[y]+=v.imp;
    if(!v.chiaveFissa)return;
    T[y]+=v.imp;
    const m=/^fissa-(.+)-(\d{4}-\d{2})$/.exec(v.chiaveFissa),id=m?m[1]:v.chiaveFissa;
    const f=fisse.find(x=>String(x.id)===id);
    const nome=f?f.nome:String(v.nota||'Spesa fissa').replace(/ \(fissa\)$/,'');
    const g=G[id]||(G[id]={nome:nome,cat:f?f.cat:v.cat,per:{}});
    g.per[y]=(g.per[y]||0)+v.imp;
  });
  const mx=Math.max(1,...sel.map(y=>T[y]));
  const delta=(a,b)=>{
    if(!(b>0))return '';
    const p=Math.round((a-b)/b*100);
    if(p===0)return '<span class="rdl">=</span>';
    return '<span class="rdl '+(p>0?'su':'giu')+'">'+(p>0?'+':'')+p+'%</span>';
  };
  document.getElementById('rfAnniTot').innerHTML=sel.map((y,i)=>
    '<div class="ryr"><span class="ya">'+y+'</span><span class="yb"><i style="width:'+Math.max(2,T[y]/mx*100)+'%;background:'+col(y)+'"></i></span><span class="yv"><b>'+euro(T[y])+'</b>'+(i>0?delta(T[y],T[sel[i-1]]):'')+'</span></div>'+
    '<div class="confr" style="margin:0 0 6px 50px">'+(U[y]>0?Math.round(T[y]/U[y]*100)+'% delle spese di quell\'anno ('+euro(U[y])+')':'nessuna spesa registrata')+'</div>'
  ).join('')+(sel.length>1?'<div class="confr">Le percentuali colorate confrontano ogni anno con quello prima (rosso = più spesa, verde = meno).</div>':'');
  const R=Object.values(G).sort((a,b)=>sel.reduce((s,y)=>s+(b.per[y]||0),0)-sel.reduce((s,y)=>s+(a.per[y]||0),0));
  const mx2=Math.max(1,...R.map(g=>Math.max(...sel.map(y=>g.per[y]||0))));
  document.getElementById('rfAnniDett').innerHTML=R.length?R.map(g=>
    '<div class="rfrow"><div class="rft"><span>'+iconaCat(g.cat)+' '+esc(g.nome)+'</span></div>'+
    sel.map((y,i)=>{const v=g.per[y]||0;return '<div class="ryr"><span class="ya">'+y+'</span><span class="yb"><i style="width:'+(v?Math.max(3,v/mx2*100):0)+'%;background:'+col(y)+'"></i></span><span class="yv">'+(v?euro(v):'–')+(i>0&&v&&g.per[sel[i-1]]?delta(v,g.per[sel[i-1]]):'')+'</span></div>';}).join('')+'</div>').join(''):
    '<div class="vuoto">Nessuna spesa fissa registrata negli anni scelti</div>';
}
(function(){
var orig=window.disegnaRiepFisse;
window.disegnaRiepFisse=function(){
  document.getElementById('rfModo').innerHTML=
    '<button class="chip'+(rfModo==='periodo'?' on':'')+'" onclick="rfSetModo(\'periodo\')">Per periodo</button>'+
    '<button class="chip'+(rfModo==='anni'?' on':'')+'" onclick="rfSetModo(\'anni\')">Confronta anni</button>';
  document.getElementById('rfPeriodo').style.display=rfModo==='periodo'?'block':'none';
  document.getElementById('rfAnniBox').style.display=rfModo==='anni'?'block':'none';
  if(rfModo==='anni')disegnaRfAnni();else orig();
};
})();

/* HOME: grafico spese 7 giorni, scorrevole e con la spesa del giorno al tocco */
(function(){
var st=document.createElement('style');
st.textContent='.hr-sp{height:64px!important;gap:6px!important;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}'+
'.hr-sp i{transition:height .25s ease,background .2s}.hr-sp i.sel{background:#bbf7d0!important}.hr-sp:not(.anim) i{animation:none!important}'+
'.hr-dt{display:flex;gap:6px;margin-top:5px}.hr-dt span{flex:1;text-align:center;font-size:10px;color:#7aa898}'+
'.hr-dt span.oggi{color:#fde047;font-weight:700}.hr-dt span.sel{color:#bbf7d0}'+
'.hr-inf{font-size:13px;min-height:18px;text-align:center;color:#bbf7d0;margin-top:6px}';
document.head.appendChild(st);
var shift=0,sel=-1;
function dm(d){return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');}
function crea(){
  var box=document.getElementById('hrSp');if(!box)return false;
  if(!document.getElementById('hrDt')){
    var a=document.createElement('div');a.className='hr-dt';a.id='hrDt';
    var b=document.createElement('div');b.className='hr-inf';b.id='hrInf';
    box.insertAdjacentElement('afterend',b);box.insertAdjacentElement('afterend',a);
    var sx=0,mosso=false,giu=false;
    box.addEventListener('pointerdown',function(e){giu=true;mosso=false;sx=e.clientX;try{box.setPointerCapture(e.pointerId);}catch(_){}});
    box.addEventListener('pointermove',function(e){
      if(!giu)return;var dx=e.clientX-sx;
      if(Math.abs(dx)>6)mosso=true;
      var s=Math.trunc(dx/34);
      if(s!==0){var ns=Math.max(0,shift+s);if(ns!==shift){shift=ns;sel=-1;sx=e.clientX;disegnaSette(false);}}
    });
    box.addEventListener('pointerup',function(e){
      giu=false;
      if(!mosso){
        var r=box.getBoundingClientRect(),i=Math.min(6,Math.max(0,Math.floor((e.clientX-r.left)/r.width*7)));
        sel=sel===i?-1:i;disegnaSette(false);
      }
    });
    box.addEventListener('pointercancel',function(){giu=false;});
  }
  return true;
}
function disegnaSette(anim){
  if(!crea())return;
  var box=document.getElementById('hrSp'),gs=['dom','lun','mar','mer','gio','ven','sab'],gg=[],tot=[],i;
  /* Le voci del conto scelto, con la regola unica di conti.js. Serve perche'
     questa funzione gira anche al tocco e allo scorrimento, cioe' fuori da
     disegna: li' lo scambio di voci fatto da conti.js e' gia' rientrato e
     senza filtro finivano nel conto anche gli altri conti e i giroconti. */
  var vc=window.vociConto?window.vociConto(voci):voci;
  for(i=6;i>=0;i--){
    var d=new Date();d.setDate(d.getDate()-shift-i);
    var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    gg.push(d);
    tot.push(vc.filter(function(v){return v.data===k&&(v.tipo==='u'||v.tipo==='a');}).reduce(function(s,v){return s+(+v.imp||0);},0));
  }
  var mx=Math.max.apply(null,[1].concat(tot));
  box.className='hr-sp'+(anim?' anim':'');
  box.innerHTML=tot.map(function(t,i){return '<i class="'+(i===sel?'sel':'')+'" style="height:'+Math.max(6,Math.round(t/mx*100))+'%;animation-delay:'+(i*60)+'ms"></i>';}).join('');
  document.getElementById('hrDt').innerHTML=gg.map(function(d,i){return '<span class="'+(shift===0&&i===6?'oggi':(i===sel?'sel':''))+'">'+dm(d)+'</span>';}).join('');
  var spl=document.querySelector('.hr-spl');
  if(spl)spl.textContent=shift===0?'Spese ultimi 7 giorni':'Dal '+dm(gg[0])+' al '+dm(gg[6]);
  document.getElementById('hrInf').textContent=sel>=0?gs[gg[sel].getDay()]+' '+dm(gg[sel])+': spesi '+euro(tot[sel]):'';
}
var orig=window.disegnaHero;
window.disegnaHero=function(del,e,u){
  if(orig)orig(del,e,u);
  disegnaSette(true);
};
})();

/* PER CATEGORIA: scelta del periodo (dal giorno al giorno, anche un solo giorno o mese) */
(function(){
var IN='width:100%;min-width:0;box-sizing:border-box;padding:8px;font-size:15px;border:1px solid var(--bordo);border-radius:10px;background:var(--input);color:var(--testo)';
function ctrl(){
  if(document.getElementById('pcDa'))return;
  var sel=document.getElementById('pcSel');if(!sel)return;
  var card=sel.parentNode,d=document.createElement('div');
  d.className='card';d.id='pcRange';
  d.innerHTML='<div style="font-size:13px;margin-bottom:6px">Periodo da confrontare (lascia vuoto per tutto l\'anno)</div>'+
   '<div style="display:flex;gap:8px;align-items:center"><div style="flex:1;min-width:0"><small>Dal giorno</small><input type="date" id="pcDa" onchange="disegna()" style="'+IN+'"></div>'+
   '<div style="flex:1;min-width:0"><small>Al giorno</small><input type="date" id="pcA" onchange="disegna()" style="'+IN+'"></div></div>'+
   '<div style="font-size:12px;color:var(--sub);margin-top:6px">Metti solo la prima data per vedere un giorno solo. Per un mese intero scegli il primo e l\'ultimo giorno.</div>'+
   '<button id="pcReset" onclick="document.getElementById(\'pcDa\').value=\'\';document.getElementById(\'pcA\').value=\'\';disegna()" style="margin-top:8px;padding:8px 12px;border-radius:10px;border:1px solid var(--bordo);background:transparent;color:var(--testo)">Tutto l\'anno</button>';
  card.insertAdjacentElement('afterend',d);
}
function giorni(da,a){
  var r=[],d=new Date(da+'T12:00:00'),f=new Date(a+'T12:00:00');
  while(d<=f&&r.length<400){r.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'));d.setDate(d.getDate()+1);}
  return r;
}
window.disegnaPerCat=function(){
  ctrl();
  var sel=document.getElementById('pcSel'),att=sel.value,nomi=nomiCat();
  sel.innerHTML=nomi.map(function(n){return opzCat(n,1);}).join('');
  if(nomi.includes(att))sel.value=att;
  var cat=sel.value;
  var da=document.getElementById('pcDa').value,a=document.getElementById('pcA').value;
  if(da&&!a)a=da;if(!da&&a)da=a;
  if(da&&a&&da>a){var t=da;da=a;a=t;}
  var on=!!da,gg=on?giorni(da,a):[],daily=on&&gg.length<=31,keys=[],y,m;
  if(daily)keys=gg;
  else if(on){
    y=+da.slice(0,4);m=+da.slice(5,7);
    var ye=+a.slice(0,4),me=+a.slice(5,7);
    while((y<ye||(y===ye&&m<=me))&&keys.length<60){keys.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++;}}
  }else{
    for(m=1;m<=12;m++)keys.push(anno+'-'+String(m).padStart(2,'0'));
  }
  var fd=function(k){var p=k.split('-');return p[2]+'/'+p[1]+'/'+p[0].slice(2);};
  var nm=function(k){return new Date(+k.slice(0,4),+k.slice(5,7)-1,1);};
  var lab=function(k){return k.length===10?fd(k):nm(k).toLocaleDateString('it-IT',{month:'short',year:'2-digit'});};
  document.getElementById('pcAnno').textContent=on?(da===a?fd(da):fd(da)+' – '+fd(a)):anno;
  var isE=categorie.e.some(function(c){return c.nome===cat;})&&!categorie.u.some(function(c){return c.nome===cat;});
  var dell=voci.filter(function(v){return v.cat===cat&&(isE?v.tipo==='e':v.tipo!=='e')&&(on?(v.data>=da&&v.data<=a):v.data.startsWith(anno+'-'));});
  var T=keys.map(function(k){return dell.filter(function(v){return v.data.startsWith(k);}).reduce(function(s,v){return s+v.imp;},0);});
  var tot=T.reduce(function(p,q){return p+q;},0),ora=new Date(),mc;
  if(on)mc=keys.length;else mc=anno===ora.getFullYear()?ora.getMonth()+1:(anno<ora.getFullYear()?12:1);
  var iM=T.indexOf(Math.max.apply(null,T));
  var sm=document.querySelectorAll('#perCat .tot div small');
  if(sm.length>2){sm[0].textContent=on?'Totale periodo':'Totale anno';sm[1].textContent=daily?'Media al giorno':'Media al mese';sm[2].textContent=daily?'Giorno più alto':'Mese più alto';}
  document.getElementById('pcTot').textContent=euro(tot);
  document.getElementById('pcMed').textContent=euro(tot/mc);
  document.getElementById('pcMax').textContent=tot>0?(on?lab(keys[iM]):nm(keys[iM]).toLocaleDateString('it-IT',{month:'long'})):'-';
  var n=keys.length,max=Math.max.apply(null,[1].concat(T)),col=coloreCat(cat),ini='GFMAMGLASOND';
  var step=300/n,bw=Math.min(n===1?60:16,step*0.65);
  var s='<svg width="100%" viewBox="0 0 320 190">';
  for(var i=0;i<n;i++){
    var x=10+i*step+(step-bw)/2,h=T[i]/max*140,et;
    if(daily)et=(n<=10||i%Math.ceil(n/10)===0)?String(+keys[i].slice(8,10)):'';
    else{var mm=+keys[i].slice(5,7);et=n<=12?ini[mm-1]:(n<=24?String(mm):((i%3===0)?String(mm):''));}
    s+='<rect x="'+x+'" y="'+(160-h)+'" width="'+bw+'" height="'+h+'" rx="2" fill="'+col+'"/><text x="'+(x+bw/2)+'" y="178" font-size="'+(n>12?8:10)+'" text-anchor="middle">'+et+'</text>';
  }
  document.getElementById('pcBarre').innerHTML=s+'<line x1="5" y1="160" x2="315" y2="160" stroke="#888"/></svg>';
  if(typeof disegnaPcSub==='function')disegnaPcSub(dell,tot,col);
  var st=document.querySelector('#perCat .sottotit');if(st)st.textContent=on?'Voci del periodo':"Voci dell'anno";
  var ord=dell.slice().sort(function(p,q){return q.data.localeCompare(p.data);});
  document.getElementById('pcLista').innerHTML=ord.length?ord.map(function(v){
    return '<div class="riga '+(v.tipo==='e'?'e':'u')+'" onclick="mostra('+v.id+')"><span>'+fd(v.data)+'</span><span>'+esc(v.nota||v.sub||v.cat)+(v.tipo==='a'?' (accumulo)':'')+'</span><span class="imp">'+(v.tipo==='e'?'+':'-')+euro(v.imp)+'</span></div>';
  }).join(''):'<div class="vuoto">Nessuna voce in questo periodo</div>';
};
})();

/* carica impostazioni.js (tema, vibrazione, ricerca avanzata, previsione di fine mese) */
/* async=false: impostazioni.js e aspetto.js devono partire in quest'ordine */
(function(){var s=document.createElement('script');s.async=false;s.src='impostazioni.js?v=12';document.body.appendChild(s);var a=document.createElement('script');a.async=false;a.src='aspetto.js?v=10';document.body.appendChild(a);})();
