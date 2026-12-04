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
