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
  for(i=6;i>=0;i--){
    var d=new Date();d.setDate(d.getDate()-shift-i);
    var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    gg.push(d);
    tot.push(voci.filter(function(v){return v.data===k&&(v.tipo==='u'||v.tipo==='a');}).reduce(function(s,v){return s+(+v.imp||0);},0));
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
