/* protezione: l'app non si lascia aprire dentro la pagina di un altro sito (clickjacking) */
if(window.top!==window.self){try{window.top.location.replace(window.self.location.href);}catch(e){}document.documentElement.style.display='none';}
/* memoria dell'app piena: il telefono rifiuta il salvataggio. Si avvisa sempre (prima falliva in silenzio e la modifica si perdeva alla chiusura) */
function memoriaPiena(e){return e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014||/quota/i.test(e.message||''));}
(function(){
  const oSet=Storage.prototype.setItem;let ultimo=0;
  Storage.prototype.setItem=function(k,v){
    try{return oSet.apply(this,arguments);}
    catch(e){
      if(this===localStorage&&memoriaPiena(e)&&Date.now()-ultimo>5000){ultimo=Date.now();
        setTimeout(function(){alert('Memoria dell\'app piena: l\'ultima modifica NON è stata salvata.\nFai subito un backup (menu Backup → Esporta backup).');},0);}
      throw e;
    }
  };
})();
const COLORI=['#c0392b','#e67e22','#f1c40f','#8e44ad','#2980b9','#16a085','#d35400','#7f8c8d','#e84393','#34495e'];
let voci=JSON.parse(localStorage.getItem('voci')||'[]');
const CAT_DEFAULT={
  u:[['Spesa alimentare',COLORI[0]],['Bar e ristoranti',COLORI[1]],['Trasporti',COLORI[2]],['Viaggi',COLORI[3]],['Bollette',COLORI[4]],['Casa',COLORI[5]],['Salute',COLORI[6]],['Svago',COLORI[7]],['Abbigliamento',COLORI[8]],['Altro',COLORI[9]]].map(c=>({nome:c[0],colore:c[1]})),
  e:[{nome:'Stipendio',colore:'#1e8a4c'},{nome:'Altre entrate',colore:'#16a085'}]
};
const ICONE={'Spesa alimentare':'🍔','Bar e ristoranti':'☕','Trasporti':'🚌','Viaggi':'✈️','Bollette':'💡','Casa':'🏠','Salute':'💊','Svago':'🎬','Abbigliamento':'👕','Altro':'📦','Banca':'💶','Investimenti':'📈','Fondo pensione':'🏦','TFR':'💼','Investimenti assicurativi':'🛡️','Stipendio':'💰','Altre entrate':'💶'};
let iconeUtente=JSON.parse(localStorage.getItem('iconeUtente')||'{}');
/* icone e colori arrivano anche da un backup: si ripuliscono sempre prima di finire nella pagina */
function iconaCat(nome){return esc(iconeUtente[nome]||ICONE[nome]||'🏷️');}
function colOk(c){return /^#[0-9a-fA-F]{3,8}$/.test(String(c))?c:'#7f8c8d';}
const SCELTA_ICONE=['🍔','🍕','🍎','🥖','🥩','🐟','🥗','☕','🍺','🍷','🛒','🚌','🚗','⛽','🚲','✈️','🚆','🏖️','💡','💧','🔥','📱','🌐','🏠','🛋️','🔧','🧹','💊','🩺','🦷','🏋️','🎬','🎮','🎵','📚','🎁','👕','👟','💇','🐶','🐱','👶','🎓','💼','💶','💰','🏦','📈','🧾','📦','🏷️','❤️','⭐'];
let catIcona=null;
function apriIcone(t,i){
  catIcona={t:t,i:i};
  const nome=categorie[t][i].nome;
  document.getElementById('icoTit').textContent='Icona per '+nome;
  document.getElementById('icoGriglia').innerHTML=SCELTA_ICONE.map(e=>'<button class="icoBtn" onclick="scegliIcona(\''+e+'\')">'+e+'</button>').join('');
  document.getElementById('icoLibera').value='';
  document.getElementById('ovIcone').classList.add('on');
}
function scegliIcona(e){
  if(!catIcona)return;
  const nome=categorie[catIcona.t][catIcona.i].nome;
  iconeUtente[nome]=e;
  localStorage.setItem('iconeUtente',JSON.stringify(iconeUtente));
  chiudi('ovIcone');
  disegnaCat();disegna();
}
function iconaLibera(){
  const v=document.getElementById('icoLibera').value.trim();
  if(!v)return;
  scegliIcona(Array.from(v)[0]);
}
function iconaDefault(){
  if(!catIcona)return;
  const nome=categorie[catIcona.t][catIcona.i].nome;
  delete iconeUtente[nome];
  localStorage.setItem('iconeUtente',JSON.stringify(iconeUtente));
  chiudi('ovIcone');
  disegnaCat();disegna();
}
let categorie=JSON.parse(localStorage.getItem('categorie')||'null')||CAT_DEFAULT;
if(!categorie.u.some(c=>c.nome==='Banca')){categorie.u.push({nome:'Banca',colore:'#2c7a7b'});localStorage.setItem('categorie',JSON.stringify(categorie));}
if(!categorie.u.some(c=>c.nome==='Investimenti')){categorie.u.push({nome:'Investimenti',colore:'#2e86c1'});localStorage.setItem('categorie',JSON.stringify(categorie));}
if(!categorie.u.some(c=>c.nome==='Fondo pensione')){categorie.u.push({nome:'Fondo pensione',colore:'#8e6bbf'});localStorage.setItem('categorie',JSON.stringify(categorie));}
if(categorie.e.some(c=>c.nome==='TFR')){categorie.e=categorie.e.filter(c=>c.nome!=='TFR');localStorage.setItem('categorie',JSON.stringify(categorie));}
if(!categorie.u.some(c=>c.nome==='Investimenti assicurativi')){categorie.u.push({nome:'Investimenti assicurativi',colore:'#e0913a'});localStorage.setItem('categorie',JSON.stringify(categorie));}
let accu=JSON.parse(localStorage.getItem('accu')||'null')||{inv:{nome:'Investimenti',base:0},pen:{nome:'Fondo pensione',base:0}};
if(!accu.ass)accu.ass={nome:'Investimenti assicurativi',base:0};
const ACCU_CHIAVI=['inv','pen','ass'];
function salvaAccu(){localStorage.setItem('accu',JSON.stringify(accu));}
let conto=JSON.parse(localStorage.getItem('conto')||'null')||{base:0};
function salvaConto(){localStorage.setItem('conto',JSON.stringify(conto));}
function movConto(){
  return voci.reduce((s,v)=>v.tipo==='e'?s+v.imp:s-v.imp,0);
}
function totConto(){return conto.base+movConto();}
function disegnaConto(){
  const el=document.getElementById('contoSaldo');
  const t=totConto();
  el.textContent=euro(t);
  el.classList.toggle('neg',t<0);
}
function modificaConto(){
  const att=totConto();
  const r=prompt('Saldo del conto (adesso '+euro(att)+'). Scrivi il saldo giusto. Entrate e spese future si sommano da qui.',String(Math.round(att*100)/100).replace('.',','));
  if(r===null)return;
  const n=parseFloat(String(r).replace(',','.'));
  if(isNaN(n)){alert('Inserisci un importo valido');return;}
  conto.base=n-movConto();
  salvaConto();disegnaConto();
}
function versAccu(k){
  return voci.filter(v=>(v.tipo==='u'||v.tipo==='a')&&v.cat===accu[k].nome).reduce((s,v)=>s+v.imp,0);
}
function totAccu(k){
  return accu[k].base+versAccu(k);
}
function disegnaAccu(){
  document.getElementById('accInv').textContent=euro(totAccu('inv'));
  document.getElementById('accPen').textContent=euro(totAccu('pen'));
  document.getElementById('accAss').textContent=euro(totAccu('ass'));
}
function disegnaPaginaAccu(){
  document.getElementById('accAnno').textContent=anno;
  document.getElementById('pInv').textContent=euro(totAccu('inv'));
  document.getElementById('pPen').textContent=euro(totAccu('pen'));
  document.getElementById('pAss').textContent=euro(totAccu('ass'));
  const nomi=['G','F','M','A','M','G','L','A','S','O','N','D'];
  const I=[],P=[],A=[];
  for(let m=0;m<12;m++){
    const pref=anno+'-'+String(m+1).padStart(2,'0');
    const del=voci.filter(v=>(v.tipo==='u'||v.tipo==='a')&&v.data.startsWith(pref));
    I.push(del.filter(v=>v.cat===accu.inv.nome).reduce((s,v)=>s+v.imp,0));
    P.push(del.filter(v=>v.cat===accu.pen.nome).reduce((s,v)=>s+v.imp,0));
    A.push(del.filter(v=>v.cat===accu.ass.nome).reduce((s,v)=>s+v.imp,0));
  }
  const max=Math.max(1,...I,...P,...A);
  const W=320,H=190,base=160,bw=7;
  let s='<svg width="100%" viewBox="0 0 '+W+' '+H+'">';
  for(let m=0;m<12;m++){
    const x=10+m*25.5;
    const hi=I[m]/max*140, hp=P[m]/max*140, ha=A[m]/max*140;
    s+='<rect x="'+x+'" y="'+(base-hi)+'" width="'+bw+'" height="'+hi+'" rx="2" fill="#2e86c1"/>';
    s+='<rect x="'+(x+bw+1)+'" y="'+(base-hp)+'" width="'+bw+'" height="'+hp+'" rx="2" fill="#8e6bbf"/>';
    s+='<rect x="'+(x+2*bw+2)+'" y="'+(base-ha)+'" width="'+bw+'" height="'+ha+'" rx="2" fill="#e0913a"/>';
    s+='<text x="'+(x+bw)+'" y="178" font-size="10" text-anchor="middle">'+nomi[m]+'</text>';
  }
  s+='<line x1="5" y1="'+base+'" x2="'+(W-5)+'" y2="'+base+'" stroke="#888"/></svg>';
  s+='<div class="leg"><i style="background:#2e86c1"></i><span>Investimenti</span></div>';
  s+='<div class="leg"><i style="background:#8e6bbf"></i><span>Fondo pensione</span></div>';
  s+='<div class="leg"><i style="background:#e0913a"></i><span>Investimenti assicurativi</span></div>';
  document.getElementById('barreAccu').innerHTML=s;
  const sI=I.reduce((a,b)=>a+b,0), sP=P.reduce((a,b)=>a+b,0), sA=A.reduce((a,b)=>a+b,0);
  document.getElementById('riepAccu').innerHTML=
    '<div class="leg"><i style="background:#2e86c1"></i><span>Investimenti versati nel '+anno+'</span><span>'+euro(sI)+'</span></div>'+
    '<div class="leg"><i style="background:#8e6bbf"></i><span>Fondo pensione versato nel '+anno+'</span><span>'+euro(sP)+'</span></div>'+
    '<div class="leg"><i style="background:#e0913a"></i><span>Inv. assicurativi versati nel '+anno+'</span><span>'+euro(sA)+'</span></div>'+
    '<div class="leg"><i style="background:var(--verde)"></i><span>Totale versato nel '+anno+'</span><span>'+euro(sI+sP+sA)+'</span></div>';
  const elenco=voci.filter(v=>(v.tipo==='u'||v.tipo==='a')&&(v.cat===accu.inv.nome||v.cat===accu.pen.nome||v.cat===accu.ass.nome)).sort((a,b)=>b.data.localeCompare(a.data)).slice(0,30);
  document.getElementById('listaAccu').innerHTML=elenco.length?elenco.map(v=>{
    const [y,m,d]=v.data.split('-');
    return '<div class="riga u" onclick="mostra('+v.id+')"><span>'+d+'/'+m+'/'+y.slice(2)+'</span><span>'+esc(v.cat)+(v.tipo==='a'?' (accumulo)':'')+'</span><span class="imp">-'+euro(v.imp)+'</span></div>';
  }).join(''):'<div class="vuoto">Nessun versamento ancora</div>';
}
function modificaAccu(k){
  const dalleVoci=versAccu(k);
  const att=totAccu(k);
  const r=prompt('Totale di "'+accu[k].nome+'" (adesso '+euro(att)+'). Scrivi il nuovo totale. Le spese future si sommeranno da qui.',String(att).replace('.',','));
  if(r===null)return;
  const n=parseFloat(String(r).replace(',','.'));
  if(isNaN(n)||n<0){alert('Inserisci un importo valido');return;}
  accu[k].base=n-dalleVoci;
  salvaAccu();disegnaAccu();disegna();
}
let fisse=JSON.parse(localStorage.getItem('fisse')||'[]');
let fissaIdx=-1;
let oggi=new Date();
let anno=oggi.getFullYear(), mese=oggi.getMonth();
let tipo='u', selId=null, pagina='home';

function salvaCat(){localStorage.setItem('categorie',JSON.stringify(categorie));}
function salvaTutto(){
  try{localStorage.setItem('voci',JSON.stringify(voci));}
  catch(e){
    /* non salvata: l'elenco torna come nel telefono, così non mostra voci che non esistono.
       L'errore prosegue: chi ha chiamato si ferma (il riquadro resta aperto con quello che hai scritto) */
    if(memoriaPiena(e)){const s=JSON.parse(localStorage.getItem('voci')||'[]');voci.length=0;s.forEach(x=>voci.push(x));try{disegna();}catch(_){}}
    throw e;
  }
}
function euro(n){return n.toLocaleString('it-IT',{style:'currency',currency:'EUR'});}
function chiudi(id){document.getElementById(id).classList.remove('on');}
function toggleMenu(){document.getElementById('menu').classList.toggle('on');}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function coloreCat(nome){
  const c=categorie.u.concat(categorie.e).find(x=>x.nome===nome);
  return c?colOk(c.colore):'#7f8c8d';
}

/* ALLEGATI */
let allForm=[],allNuovi=[],allRimossi=[],dbA=null,allUrl=null;
function dbOp(modo,fn){
  return new Promise((ok,ko)=>{
    const go=db=>{
      const tx=db.transaction('f',modo),rq=fn(tx.objectStore('f'));
      tx.oncomplete=()=>ok(rq&&rq.result);
      tx.onerror=()=>ko(tx.error);
    };
    if(dbA)return go(dbA);
    const r=indexedDB.open('gestionale-allegati',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});
    r.onsuccess=()=>{dbA=r.result;go(dbA);};
    r.onerror=()=>ko(r.error);
  });
}
const salvaFile=r=>dbOp('readwrite',s=>s.put(r));
const leggiFile=id=>dbOp('readonly',s=>s.get(id));
const eliminaFile=id=>dbOp('readwrite',s=>s.delete(id)).catch(()=>{});
const tuttiFile=()=>dbOp('readonly',s=>s.getAll());
function riduciImg(f){
  return new Promise(ok=>{
    if(!f.type.startsWith('image/'))return ok(f);
    const img=new Image(),u=URL.createObjectURL(f);
    img.onload=()=>{
      const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(u);
      c.toBlob(b=>ok(b||f),'image/jpeg',.8);
    };
    img.onerror=()=>{URL.revokeObjectURL(u);ok(f);};
    img.src=u;
  });
}
async function aggiungiAllegati(inp){
  const fs=Array.from(inp.files);
  inp.value='';
  for(const f of fs){
    if(f.size>15*1024*1024){alert('"'+f.name+'" è troppo grande (massimo 15 MB)');continue;}
    try{
      const b=await riduciImg(f),id='a'+Date.now()+Math.random().toString(36).slice(2,6);
      let nome=f.name||'allegato';
      if(b!==f)nome=nome.replace(/\.[^.]*$/,'')+'.jpg';
      await salvaFile({id,nome,tipo:b.type||f.type||'',blob:b});
      allForm.push({id,nome,tipo:b.type||f.type||''});allNuovi.push(id);
    }catch(e){alert('Non sono riuscito a salvare "'+(f.name||'il file')+'"');}
  }
  disegnaAllForm();
}
function disegnaAllForm(){
  document.getElementById('allLista').innerHTML=allForm.map((a,i)=>`<div class="allRiga"><button class="allBtn" onclick="apriAllegato('${a.id}')">📎 ${esc(a.nome)}</button><button class="allX" onclick="rimuoviAllForm(${i})">✕</button></div>`).join('');
}
function rimuoviAllForm(i){
  const a=allForm.splice(i,1)[0];
  if(!a)return;
  const k=allNuovi.indexOf(a.id);
  if(k>=0){allNuovi.splice(k,1);eliminaFile(a.id);}else allRimossi.push(a.id);
  disegnaAllForm();
}
function annullaVoce(){allNuovi.forEach(id=>eliminaFile(id));allNuovi=[];allRimossi=[];chiudi('ovNuovo');}
function disegnaAllDett(v){
  const a=v.all||[];
  document.getElementById('dAll').innerHTML=a.length?'<label>Allegati 📎</label>'+a.map(x=>`<div class="allRiga"><button class="allBtn" onclick="apriAllegato('${x.id}')">📎 ${esc(x.nome)}</button><button class="allBtn sc" onclick="scaricaAllegato('${x.id}')">⬇ Scarica</button></div>`).join(''):'';
}
function apriAllegato(id){
  leggiFile(id).then(r=>{
    if(!r){alert('Allegato non trovato su questo telefono');return;}
    const u=URL.createObjectURL(r.blob);
    if((r.tipo||'').startsWith('image/')){
      allUrl=u;
      document.getElementById('allImg').src=u;
      document.getElementById('ovAll').classList.add('on');
    }else{
      const a=document.createElement('a');
      a.href=u;a.download=r.nome||'allegato';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(u),60000);
    }
  });
}
function chiudiAll(){
  chiudi('ovAll');
  document.getElementById('allImg').removeAttribute('src');
  if(allUrl){URL.revokeObjectURL(allUrl);allUrl=null;}
}
function blobDataURL(b){return new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(r.error);r.readAsDataURL(b);});}
async function esportaAllegati(){
  try{
    const out=[];
    for(const r of await tuttiFile())out.push({id:r.id,nome:r.nome,tipo:r.tipo,dati:await blobDataURL(r.blob)});
    return out;
  }catch(e){return [];}
}

function scaricaAllegato(id){
  leggiFile(id).then(r=>{
    if(!r){alert('Allegato non trovato su questo telefono');return;}
    const u=URL.createObjectURL(r.blob),a=document.createElement('a');
    a.href=u;a.download=r.nome||'allegato';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
  });
}

/* CONFRONTO ANNI */
const MESI_L=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
let confImp=JSON.parse(localStorage.getItem('confImp')||'null'),cfTemp=null;
function annoMin(){return voci.reduce((m,v)=>Math.min(m,+v.data.slice(0,4)),oggi.getFullYear());}
function confPred(){
  const a=oggi.getFullYear();
  return {anni:[a,a-1],da:0,a:11,auto:12};
}
function confAtt(){
  const c=confImp||confPred();
  return {anni:(c.anni||[]).slice().sort((x,y)=>y-x),da:c.da,a:c.a,auto:c.auto};
}
function apriConf(){
  const c=confAtt();
  cfTemp={anni:c.anni.slice(),auto:c.auto};
  const opz=MESI_L.map((m,i)=>'<option value="'+i+'">'+m+'</option>').join('');
  document.getElementById('cfDa').innerHTML=opz;document.getElementById('cfA').innerHTML=opz;
  if(c.auto){const f=new Date(anno,mese,1),i=new Date(anno,mese-c.auto+1,1);document.getElementById('cfDa').value=i.getMonth();document.getElementById('cfA').value=f.getMonth();}
  else{document.getElementById('cfDa').value=c.da;document.getElementById('cfA').value=c.a;}
  disegnaChipAnni();
  document.getElementById('ovConf').classList.add('on');
}
function disegnaChipAnni(){
  const a1=oggi.getFullYear(),a0=Math.min(annoMin(),a1-1),r=[];
  for(let y=a1;y>=a0;y--)r.push(y);
  document.getElementById('cfAnni').innerHTML=r.map(y=>'<button class="chip'+(cfTemp.anni.includes(y)?' on':'')+'" onclick="toggleAnnoConf('+y+')">'+y+'</button>').join('');
  document.getElementById('cfNota').textContent=cfTemp.anni.length<2?'Scegli almeno due anni.':'';
}
function toggleAnnoConf(y){
  const i=cfTemp.anni.indexOf(y);
  if(i>=0)cfTemp.anni.splice(i,1);else if(cfTemp.anni.length<4)cfTemp.anni.push(y);
  disegnaChipAnni();
}
function rapidoConf(n){
  cfTemp.auto=n;
  if(n===0){document.getElementById('cfDa').value=0;document.getElementById('cfA').value=11;}
  else{const f=new Date(anno,mese,1),i=new Date(anno,mese-n+1,1);document.getElementById('cfDa').value=i.getMonth();document.getElementById('cfA').value=f.getMonth();}
}
function applicaConf(){
  if(cfTemp.anni.length<2){document.getElementById('cfNota').textContent='Scegli almeno due anni.';return;}
  const da=+document.getElementById('cfDa').value,a=+document.getElementById('cfA').value;
  confImp={anni:cfTemp.anni.slice().sort((x,y)=>y-x),da:da,a:a,auto:0};
  localStorage.setItem('confImp',JSON.stringify(confImp));
  chiudi('ovConf');disegna();
}
function disegnaConfronto(){
  const c=confAtt(),anni=c.anni;
  let mesi=[];
  if(c.auto){for(let i=c.auto-1;i>=0;i--)mesi.push(new Date(anno,mese-i,1).getMonth());}
  else{let m=c.da;mesi.push(m);while(m!==c.a&&mesi.length<12){m=(m+1)%12;mesi.push(m);}}
  const CL=['#2e86c1','#e0913a','#8e6bbf','#16a085'],colA=anni.map((y,i)=>i===0?colV('--accento'):CL[(i-1)%CL.length]);
  const nM=mesi.length,pf=(y,m)=>y+'-'+String(m+1).padStart(2,'0');
  const V=anni.map(y=>voci.filter(v=>mesi.some(m=>v.data.slice(0,7)===pf(y,m))));
  const periodo=nM===12?'tutto l\'anno':MESI_L[mesi[0]]+(nM>1?' – '+MESI_L[mesi[nM-1]]:'');
  document.getElementById('cfLabel').innerHTML='<b>'+periodo+'</b> · anni '+anni.join(', ');
  const e=V.map(v=>somma(v,'e')),u=V.map(v=>somma(v,'u'));
  const dif=(a,b,buono)=>{
    if(b<=0)return '–';
    const p=Math.round((a-b)/b*100);
    if(p===0)return '0%';
    return '<span class="'+((p>0)===buono?'giu':'su')+'">'+(p>0?'+':'')+p+'%</span>';
  };
  const ult=anni.length-1,righe=[['Entrate',e,true],['Spese',u,false],['Rimasti',e.map((x,i)=>x-u[i]),true]];
  document.getElementById('cfTot').innerHTML='<div class="tabCf"><div class="rCf h"><span></span>'+anni.map(y=>'<span>'+y+'</span>').join('')+'<span>Diff.</span></div>'+righe.map(r=>'<div class="rCf"><b>'+r[0]+'</b>'+r[1].map(x=>'<span>'+euro(x)+'</span>').join('')+'<span>'+dif(r[1][0],r[1][ult],r[2])+'</span></div>').join('')+'</div><div class="confr" style="padding:6px 0 0">Differenza: '+anni[0]+' rispetto a '+anni[ult]+'</div>';
  const T=anni.map((y,k)=>mesi.map(m=>somma(V[k].filter(v=>v.data.startsWith(pf(y,m))),'u')));
  const max=Math.max(1,...T.flat()),gw=300/nM,bw=Math.max(2,Math.min(14,gw/anni.length-1.5));
  let s='<svg width="100%" viewBox="0 0 320 190">';
  for(let i=0;i<nM;i++){
    const x=10+i*gw;
    for(let k=0;k<anni.length;k++){const h=T[k][i]/max*140;s+='<rect x="'+(x+k*(bw+1))+'" y="'+(160-h)+'" width="'+bw+'" height="'+h+'" rx="2" fill="'+colA[k]+'"/>';}
    s+='<text x="'+(x+bw*anni.length/2)+'" y="178" font-size="10" text-anchor="middle">'+'GFMAMGLASOND'[mesi[i]]+'</text>';
  }
  document.getElementById('cfBarre').innerHTML=s+'<line x1="5" y1="160" x2="315" y2="160" stroke="#888"/></svg>'+anni.map((y,k)=>'<div class="leg"><i style="background:'+colA[k]+'"></i><span>'+y+'</span><span>'+euro(u[k])+'</span></div>').join('');
  const C=V.map(v=>Object.fromEntries(perCategoria(v)));
  const nomi=[...new Set(C.flatMap(o=>Object.keys(o)))];
  const R=nomi.map(n=>[n,(C[0][n]||0)-(C[ult][n]||0)]).filter(r=>Math.abs(r[1])>=0.01).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6);
  document.getElementById('cfCat').innerHTML=R.length?R.map(r=>'<div class="leg"><span>'+iconaCat(r[0])+' '+esc(r[0])+'</span><span class="'+(r[1]>0?'su':'giu')+'">'+(r[1]>0?'+':'-')+euro(Math.abs(r[1]))+'</span></div>').join(''):'<div class="vuoto">Nessun dato da confrontare</div>';
}
function disegnaConfrontoVecchio(){
  const confN=12,P=[[],[]],V=[[],[]],lab=()=>'';
  const dif=(a,b,buono)=>{
    if(b<=0)return '–';
    const p=Math.round((a-b)/b*100);
    if(p===0)return '0%';
    return '<span class="'+((p>0)===buono?'giu':'su')+'">'+(p>0?'+':'')+p+'%</span>';
  };
  const e=V.map(v=>somma(v,'e')),u=V.map(v=>somma(v,'u'));
  document.getElementById('cfTot').innerHTML='<span></span><span class="h">Ora</span><span class="h">Anno prima</span><span class="h">Diff.</span>'+
    [['Entrate',e,true],['Spese',u,false],['Rimasti',[e[0]-u[0],e[1]-u[1]],true]].map(r=>'<b>'+r[0]+'</b><span>'+euro(r[1][0])+'</span><span>'+euro(r[1][1])+'</span><span>'+dif(r[1][0],r[1][1],r[2])+'</span>').join('');
  const T=P.map((p,k)=>p.map(m=>somma(V[k].filter(v=>v.data.startsWith(m)),'u')));
  const max=Math.max(1,...T[0],...T[1]),gw=300/confN,bw=Math.max(3,gw/2-1.5);
  let s='<svg width="100%" viewBox="0 0 320 190">';
  for(let i=0;i<confN;i++){
    const x=10+i*gw,h0=T[0][i]/max*140,h1=T[1][i]/max*140;
    s+='<rect x="'+x+'" y="'+(160-h1)+'" width="'+bw+'" height="'+h1+'" rx="2" fill="'+colV('--sub')+'"/><rect x="'+(x+bw+1)+'" y="'+(160-h0)+'" width="'+bw+'" height="'+h0+'" rx="2" fill="'+colV('--accento')+'"/>';
    s+='<text x="'+(x+bw)+'" y="178" font-size="10" text-anchor="middle">'+'GFMAMGLASOND'[+P[0][i].slice(5)-1]+'</text>';
  }
  document.getElementById('cfBarre').innerHTML=s+'<line x1="5" y1="160" x2="315" y2="160" stroke="#888"/></svg><div class="leg"><i style="background:var(--accento)"></i><span>'+lab(P[0])+'</span></div><div class="leg"><i style="background:var(--sub)"></i><span>'+lab(P[1])+'</span></div>';
  const C=V.map(v=>Object.fromEntries(perCategoria(v)));
  const nomi=[...new Set(Object.keys(C[0]).concat(Object.keys(C[1])))];
  const R=nomi.map(n=>[n,(C[0][n]||0)-(C[1][n]||0)]).filter(r=>Math.abs(r[1])>=0.01).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6);
  document.getElementById('cfCat').innerHTML=R.length?R.map(r=>'<div class="leg"><span>'+iconaCat(r[0])+' '+esc(r[0])+'</span><span class="'+(r[1]>0?'su':'giu')+'">'+(r[1]>0?'+':'-')+euro(Math.abs(r[1]))+'</span></div>').join(''):'<div class="vuoto">Nessun dato da confrontare</div>';
}

/* COLORI */
let colori=JSON.parse(localStorage.getItem('colori')||'{}');
function colV(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function mixHex(h,t,f){
  const n=parseInt(h.slice(1),16);
  return '#'+[n>>16&255,n>>8&255,n&255].map(c=>Math.round(c+(t-c)*f).toString(16).padStart(2,'0')).join('');
}
function rgbDa(h){const n=parseInt(h.slice(1),16);return (n>>16&255)+','+(n>>8&255)+','+(n&255);}
function applicaColori(t){
  const st=document.documentElement.style,c=colori[t]||{},sc=t==='scuro';
  ['--accento','--head','--head2','--g1','--g2','--bg1','--bg2','--verde','--rosso','--t1','--t2'].forEach(k=>st.removeProperty(k));
  if(c.p){
    st.setProperty('--accento',c.p);
    st.setProperty('--head',sc?mixHex(c.p,0,.7):c.p);
    st.setProperty('--head2',sc?mixHex(c.p,0,.5):mixHex(c.p,255,.15));
    st.setProperty('--g1',c.p);
    st.setProperty('--g2',mixHex(c.p,0,.35));
    st.setProperty('--t1',rgbDa(c.p));
  }
  if(c.s){
    st.setProperty('--bg2',c.s);
    st.setProperty('--bg1',sc?mixHex(c.s,0,.55):mixHex(c.s,255,.55));
  }
  if(c.e)st.setProperty('--verde',c.e);
  if(c.r){st.setProperty('--rosso',c.r);st.setProperty('--t2',rgbDa(c.r));}
}
function apriColori(){
  const t=document.documentElement.getAttribute('data-tema'),c=colori[t]||{};
  document.getElementById('colTit').textContent='Colori del tema '+(t==='scuro'?'scuro':'chiaro');
  document.getElementById('cPrinc').value=c.p||colV('--accento');
  document.getElementById('cSfondo').value=c.s||colV('--bg2');
  document.getElementById('cEntr').value=c.e||colV('--verde');
  document.getElementById('cSpese').value=c.r||colV('--rosso');
  document.getElementById('ovColori').classList.add('on');
}
function cambiaColore(){
  const t=document.documentElement.getAttribute('data-tema');
  colori[t]={p:document.getElementById('cPrinc').value,s:document.getElementById('cSfondo').value,e:document.getElementById('cEntr').value,r:document.getElementById('cSpese').value};
  localStorage.setItem('colori',JSON.stringify(colori));
  applicaColori(t);
  disegna();
}
function ripristinaColori(){
  const t=document.documentElement.getAttribute('data-tema');
  delete colori[t];
  localStorage.setItem('colori',JSON.stringify(colori));
  applicaColori(t);
  disegna();
  apriColori();
}

/* TEMA */
function applicaTema(t){
  document.documentElement.setAttribute('data-tema',t);
  applicaColori(t);
  document.getElementById('btnTema').textContent=t==='scuro'?'☀️':'🌙';
  const m=document.querySelector('meta[name=theme-color]');
  if(m)m.setAttribute('content',t==='scuro'?'#0c1f19':'#14634f');
}
function cambiaTema(){
  const nuovo=document.documentElement.getAttribute('data-tema')==='scuro'?'chiaro':'scuro';
  localStorage.setItem('tema',nuovo);
  applicaTema(nuovo);
  disegna();
}
applicaTema(localStorage.getItem('tema')||'scuro');

/* CATEGORIE */
function disegnaCat(){
  ['u','e'].forEach(t=>{
    document.getElementById('listaCat'+t.toUpperCase()).innerHTML=categorie[t].map((c,i)=>
      `<div class="catriga" data-i="${i}"><span class="ico" data-trasc="1" onclick="apriIcone('${t}',${i})" style="background:${colOk(c.colore)}33">${iconaCat(c.nome)}</span><input type="color" value="${colOk(c.colore)}" onchange="cambiaColoreCat('${t}',${i},this.value)"><span class="cn">${esc(c.nome)}</span><button class="ren" onclick="rinominaCat('${t}',${i})">Rinomina</button><button class="rm" onclick="eliminaCat('${t}',${i})">Elimina</button><div class="subc">${(c.sub||[]).map((s,j)=>`<span class="subChip"><button class="subN" onclick="rinominaSub('${t}',${i},${j})">${esc(s)}</button><button class="subX" aria-label="Elimina sottocategoria" onclick="eliminaSub('${t}',${i},${j})">×</button></span>`).join('')}<button class="subAdd" onclick="nuovaSub('${t}',${i})">+ Sottocategoria</button></div></div>`
    ).join('')||'<div class="vuoto">Nessuna categoria</div>';
    abilitaTrascina(document.getElementById('listaCat'+t.toUpperCase()),'.catriga',function(o){riordinaCat(t,o);});
  });
}
function aggiungiCat(t){
  const campo=document.getElementById('nuova'+t.toUpperCase());
  const nome=campo.value.trim();
  if(!nome)return;
  if(categorie[t].some(c=>c.nome.toLowerCase()===nome.toLowerCase())){alert('Esiste già una categoria con questo nome');return;}
  categorie[t].push({nome,colore:document.getElementById('col'+t.toUpperCase()).value});
  campo.value='';
  salvaCat();disegnaCat();
}
function cambiaColoreCat(t,i,col){categorie[t][i].colore=col;salvaCat();}
function rinominaCat(t,i){
  const vecchio=categorie[t][i].nome;
  const nuovo=(prompt('Nuovo nome della categoria',vecchio)||'').trim();
  if(!nuovo||nuovo===vecchio)return;
  if(categorie[t].some(c=>c.nome.toLowerCase()===nuovo.toLowerCase())){alert('Esiste già una categoria con questo nome');return;}
  categorie[t][i].nome=nuovo;
  if(iconeUtente[vecchio]){iconeUtente[nuovo]=iconeUtente[vecchio];delete iconeUtente[vecchio];localStorage.setItem('iconeUtente',JSON.stringify(iconeUtente));}
  voci.forEach(v=>{if((v.tipo===t||(t==='u'&&v.tipo==='a'))&&v.cat===vecchio)v.cat=nuovo;});
  if(t==='u'){ACCU_CHIAVI.forEach(k=>{if(accu[k].nome===vecchio)accu[k].nome=nuovo;});salvaAccu();}
  salvaTutto();salvaCat();disegnaCat();
}
function eliminaCat(t,i){
  const c=categorie[t][i];
  const usate=voci.filter(v=>v.tipo===t&&v.cat===c.nome).length;
  const msg=usate?`Eliminare "${c.nome}"? Le ${usate} voci già inserite restano com'erano.`:`Eliminare "${c.nome}"?`;
  if(!confirm(msg))return;
  categorie[t].splice(i,1);
  salvaCat();disegnaCat();
}
/* SOTTOCATEGORIE: elenco di nomi dentro la categoria (c.sub). La voce ricorda la sua in v.sub. Sono facoltative. */
function chiedeNomeSub(msg,val){
  const n=(prompt(msg,val||'')||'').trim().slice(0,40);
  return n;
}
function nuovaSub(t,i){
  const c=categorie[t][i],n=chiedeNomeSub('Nome della sottocategoria di "'+c.nome+'"');
  if(!n)return;
  if((c.sub||[]).some(s=>s.toLowerCase()===n.toLowerCase())){alert('Esiste già questa sottocategoria');return;}
  (c.sub=c.sub||[]).push(n);
  salvaCat();disegnaCat();
}
function rinominaSub(t,i,j){
  const c=categorie[t][i],vecchio=c.sub[j],n=chiedeNomeSub('Nuovo nome della sottocategoria',vecchio);
  if(!n||n===vecchio)return;
  if(c.sub.some((s,k)=>k!==j&&s.toLowerCase()===n.toLowerCase())){alert('Esiste già questa sottocategoria');return;}
  c.sub[j]=n;
  voci.forEach(v=>{if((v.tipo===t||(t==='u'&&v.tipo==='a'))&&v.cat===c.nome&&v.sub===vecchio)v.sub=n;});
  salvaTutto();salvaCat();disegnaCat();
}
function eliminaSub(t,i,j){
  const c=categorie[t][i],s=c.sub[j];
  const usate=voci.filter(v=>v.cat===c.nome&&v.sub===s).length;
  if(!confirm(usate?`Eliminare la sottocategoria "${s}"? Le ${usate} voci restano in "${c.nome}" senza sottocategoria.`:`Eliminare la sottocategoria "${s}"?`))return;
  c.sub.splice(j,1);if(!c.sub.length)delete c.sub;
  voci.forEach(v=>{if(v.cat===c.nome&&v.sub===s)delete v.sub;});
  salvaTutto();salvaCat();disegnaCat();
}
function subDi(cat,t){
  const c=(categorie[t==='e'?'e':'u']||[]).find(x=>x.nome===cat);
  return c&&Array.isArray(c.sub)?c.sub:[];
}
function aggSub(cur){
  const box=document.getElementById('fSubBox'),sel=document.getElementById('fSub');
  if(!box)return;
  const lista=tipo==='a'?[]:subDi(document.getElementById('fCat').value,tipo).slice();
  if(cur&&!lista.includes(cur))lista.push(cur);
  if(!lista.length){box.style.display='none';sel.innerHTML='';return;}
  const prima=cur!==undefined?cur:sel.value;
  sel.innerHTML='<option value="">Nessuna</option>'+lista.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('');
  sel.value=lista.includes(prima)?prima:'';
  box.style.display='block';
}
function nomeConSub(v){return esc(v.cat)+(v.sub?' · '+esc(v.sub):'');}

/* SPESE FISSE */
function salvaFisse(){localStorage.setItem('fisse',JSON.stringify(fisse));}
/* TRASCINAMENTO: tocca l'icona o il nome e trascina su/giu */
function abilitaTrascina(contenitore,selRiga,callback){
  let rigaT=null,startY=0,attivo=false,timer=null;
  contenitore.onpointerdown=function(ev){
    const h=ev.target.closest('[data-trasc]');
    if(!h)return;
    const riga=h.closest(selRiga);
    if(!riga)return;
    startY=ev.clientY;
    timer=setTimeout(function(){
      attivo=true;rigaT=riga;riga.classList.add('trasc');
      if(navigator.vibrate)navigator.vibrate(20);
    },250);
    try{contenitore.setPointerCapture(ev.pointerId);}catch(e){}
  };
  contenitore.onpointermove=function(ev){
    if(!attivo){
      if(timer&&Math.abs(ev.clientY-startY)>8){clearTimeout(timer);timer=null;}
      return;
    }
    ev.preventDefault();
    const altre=Array.from(contenitore.querySelectorAll(selRiga)).filter(r=>r!==rigaT);
    for(const r of altre){
      const b=r.getBoundingClientRect();
      if(ev.clientY>b.top&&ev.clientY<b.bottom){
        if(ev.clientY<b.top+b.height/2)contenitore.insertBefore(rigaT,r);
        else contenitore.insertBefore(rigaT,r.nextSibling);
        break;
      }
    }
  };
  const fine=function(){
    if(timer){clearTimeout(timer);timer=null;}
    if(attivo){
      attivo=false;
      rigaT.classList.remove('trasc');
      const ordine=Array.from(contenitore.querySelectorAll(selRiga)).map(r=>parseInt(r.getAttribute('data-i'),10));
      rigaT=null;
      callback(ordine);
    }
  };
  contenitore.onpointerup=fine;
  contenitore.onpointercancel=fine;
}
function riordinaCat(t,ordine){
  categorie[t]=ordine.map(i=>categorie[t][i]);
  salvaCat();disegnaCat();
}
function riordinaFisse(ordine){
  fisse=ordine.map(i=>fisse[i]);
  salvaFisse();disegnaFisse();
}
function disegnaFisse(){
  const l=document.getElementById('listaFisse');
  const mensile=fisse.reduce((s,f)=>s+f.imp/(f.ogni||1),0);
  document.getElementById('fisseTot').innerHTML=`<div><small>Al mese</small><b>${euro(mensile)}</b></div><div><small>All'anno</small><b>${euro(mensile*12)}</b></div><div><small>Voci</small><b>${fisse.length}</b></div>`;
  l.innerHTML=fisse.length?fisse.map((f,i)=>
    `<div class="fissa" data-i="${i}"><div><div class="fn" data-trasc="1">${iconaCat(f.cat)} ${esc(f.nome)}</div><div class="fs">${esc(f.cat)}${f.fondo&&(listaFondi().find(x=>x.id===f.fondo)||null)?' → '+esc(listaFondi().find(x=>x.id===f.fondo).nome):''} · il ${f.giorno} ${(f.ogni||1)>1?'ogni '+f.ogni+' mesi':'di ogni mese'}</div></div><div class="fi">-${euro(f.imp)}</div><div></div><div class="fb"><button class="ren" onclick="apriFissa(${i})">Modifica</button><button class="rm" onclick="eliminaFissa(${i})">Rimuovi</button></div></div>`
  ).join(''):'<div class="vuoto">Nessuna spesa fissa</div>';
  abilitaTrascina(l,'.fissa',riordinaFisse);
}
function tipoFissa(f){return f.tipo||([accu.inv.nome,accu.pen.nome,accu.ass.nome].includes(f.cat)?'a':'u');}
function riempiFxCat(tp,cur){
  const nomiA=[accu.inv.nome,accu.pen.nome,accu.ass.nome];
  const lista=tp==='a'?nomiA:categorie.u.map(c=>c.nome).filter(n=>!nomiA.includes(n));
  const sel=document.getElementById('fxCat');
  sel.innerHTML=lista.map(n=>`<option value="${esc(n)}">${iconaCat(n)} ${esc(n)}</option>`).join('');
  if(cur&&lista.includes(cur))sel.value=cur;
}
function aggFxTipo(){riempiFxCat(document.getElementById('fxTipo').value);aggFondoFx();}
function apriFissa(i){
  fissaIdx=(typeof i==='number')?i:-1;
  const f=fissaIdx>=0?fisse[fissaIdx]:null;
  document.getElementById('fxTipo').value=f?tipoFissa(f):'u';
  riempiFxCat(document.getElementById('fxTipo').value,f?f.cat:'');
  document.getElementById('fxTit').textContent=f?'Modifica spesa fissa':'Nuova spesa fissa';
  document.getElementById('fxNome').value=f?f.nome:'';
  document.getElementById('fxImp').value=f?f.imp:'';
  document.getElementById('fxGiorno').value=f?f.giorno:1;
  aggFondoFx(f?(f.fondo||''):'');
  document.getElementById('fxOgni').value=f?String(f.ogni||1):'1';
  document.getElementById('ovFissa').classList.add('on');
}
function salvaFissa(){
  const nome=document.getElementById('fxNome').value.trim();
  const imp=parseFloat(document.getElementById('fxImp').value);
  let giorno=parseInt(document.getElementById('fxGiorno').value,10);
  if(!nome||isNaN(imp)||imp<=0){alert('Inserisci nome e importo valido');return;}
  if(isNaN(giorno)||giorno<1)giorno=1;
  if(giorno>28)giorno=28;
  const ogni=parseInt(document.getElementById('fxOgni').value,10)||1;
  const prec=fissaIdx>=0?fisse[fissaIdx]:null;
  const n0=new Date();
  const mCorr=n0.getFullYear()+'-'+String(n0.getMonth()+1).padStart(2,'0');
  const inizio=(prec&&prec.inizio&&(prec.ogni||1)===ogni)?prec.inizio:mCorr;
  const f={id:fissaIdx>=0?fisse[fissaIdx].id:Date.now(),nome,cat:document.getElementById('fxCat').value,tipo:document.getElementById('fxTipo').value,imp,giorno,ogni,inizio};
  const fx=(document.getElementById('fxFondoBox').style.display!=='none'&&f.cat===accu.inv.nome)?(parseInt(document.getElementById('fxFondo').value,10)||null):null;
  if(fx)f.fondo=fx;
  if(fissaIdx>=0)fisse[fissaIdx]=f;else fisse.push(f);
  salvaFisse();chiudi('ovFissa');
  applicaFisse();
  disegna();
}
function eliminaFissa(i){
  if(!confirm('Rimuovere "'+fisse[i].nome+'" dalle spese fisse? Le voci già inserite restano.'))return;
  fisse.splice(i,1);
  salvaFisse();disegnaFisse();
}
function applicaFisse(){
  const n=new Date();
  const pref=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');
  let aggiunte=0;
  fisse.forEach(f=>{
    if(f.giorno>n.getDate())return;
    const og=f.ogni||1;
    if(og>1&&f.inizio){
      const ini=f.inizio.split('-').map(Number);
      const diff=(n.getFullYear()-ini[0])*12+(n.getMonth()+1-ini[1]);
      if(diff<0||diff%og!==0)return;
    }
    const chiaveF='fissa-'+f.id+'-'+pref;
    if(voci.some(v=>v.chiaveFissa===chiaveF))return;
    const nv={id:Date.now()+aggiunte,tipo:tipoFissa(f),data:pref+'-'+String(f.giorno).padStart(2,'0'),cat:f.cat,imp:f.imp,nota:f.nome+' (fissa)',chiaveFissa:chiaveF};
    if(f.fondo)nv.fondo=f.fondo;
    voci.push(nv);
    aggiunte++;
  });
  if(aggiunte)salvaTutto();
}

/* BLOCCO CON IMPRONTA */
function bufDaStr(s){return new TextEncoder().encode(s);}
async function sbloccaWebAuthn(){
  const id=localStorage.getItem('credBlocco');
  if(!id)return true;
  const cred=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(id),transports:['internal']}],userVerification:'required',timeout:60000}});
  return !!cred;
}
function bkSaluto(){
  const h=new Date().getHours(),e=document.getElementById('bkSub');
  if(e)e.textContent=(h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera')+' Andrea';
}
function cascata(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let i=0;
  document.querySelectorAll('.pagina.on > *').forEach(c=>{
    if(!c.offsetParent||i>11)return;
    c.style.setProperty('--i',i++);
    c.classList.remove('entra');void c.offsetWidth;c.classList.add('entra');
    setTimeout(()=>c.classList.remove('entra'),1800);
  });
}
function apriConEffetto(){
  const b=document.getElementById('blocco');
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){b.classList.remove('on');return;}
  const s=document.getElementById('saldo');
  document.getElementById('bkSaldo').textContent=s?s.textContent:'';
  b.classList.add('apre');
  setTimeout(()=>{b.classList.remove('on','apre');cascata();},2150);
}
async function sblocca(){
  const err=document.getElementById('bloccoErr');
  err.textContent='';
  try{
    const ok=await sbloccaWebAuthn();
    if(ok)apriConEffetto();
  }catch(e){err.textContent='Sblocco non riuscito, riprova';}
}
function aggiornaBloccoUI(){
  const att=!!localStorage.getItem('credBlocco');
  document.getElementById('bloccoTesto').textContent=att?'Blocco attivo':'Blocco disattivato';
  document.getElementById('bloccoBtn').textContent=att?'Disattiva':'Attiva';
}
async function toggleBlocco(){
  if(localStorage.getItem('credBlocco')){
    try{
      const ok=await sbloccaWebAuthn();
      if(!ok)return;
      localStorage.removeItem('credBlocco');
      aggiornaBloccoUI();
      statoBk('Blocco disattivato',true);
    }catch(e){statoBk('Operazione annullata',false);}
    return;
  }
  if(!window.PublicKeyCredential||!navigator.credentials){statoBk('Questo telefono o browser non supporta il blocco con impronta',false);return;}
  try{
    const disp=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if(!disp){statoBk('Nessun blocco schermo o impronta disponibile su questo telefono',false);return;}
    const cred=await navigator.credentials.create({publicKey:{
      challenge:crypto.getRandomValues(new Uint8Array(32)),
      rp:{name:'Gestionale'},
      user:{id:bufDaStr('utente-gestionale'),name:'utente',displayName:'Utente'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},
      timeout:60000
    }});
    localStorage.setItem('credBlocco',b64(cred.rawId));
    aggiornaBloccoUI();
    statoBk('Blocco attivato: alla prossima apertura servirà impronta o PIN',true);
  }catch(e){statoBk('Attivazione annullata o non riuscita',false);}
}

/* ESPORTA PER EXCEL (CSV, si apre con Excel e Fogli Google) */
function cella(v){
  const s=String(v==null?'':v);
  return /[";\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function esportaExcel(){
  try{
    const nomiMesi=['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
    const ordinate=voci.slice().sort((a,b)=>a.data.localeCompare(b.data));
    const righe=[['Mese','Data','Tipo','Categoria','Sottocategoria','Importo','Nota']];
    ordinate.forEach(v=>{
      const [y,m,d]=v.data.split('-');
      righe.push([nomiMesi[parseInt(m,10)-1]+' '+y,d+'/'+m+'/'+y,v.tipo==='u'?'Spesa':(v.tipo==='a'?'Accumulo':'Entrata'),v.cat,v.sub||'',String(v.imp).replace('.',','),v.nota||'']);
    });
    righe.push([]);
    righe.push(['RIEPILOGO PER MESE']);
    righe.push(['Mese','Entrate','Spese','Rimasti']);
    const perMese={};
    ordinate.forEach(v=>{
      const k=v.data.slice(0,7);
      if(!perMese[k])perMese[k]={e:0,u:0};
      if(v.tipo==='e')perMese[k].e+=v.imp;else perMese[k].u+=v.imp;
    });
    Object.keys(perMese).sort().forEach(k=>{
      const [y,m]=k.split('-');
      const o=perMese[k];
      righe.push([nomiMesi[parseInt(m,10)-1]+' '+y,o.e.toFixed(2).replace('.',','),o.u.toFixed(2).replace('.',','),(o.e-o.u).toFixed(2).replace('.',',')]);
    });
    righe.push([]);
    righe.push(['SPESE PER CATEGORIA (TUTTO IL PERIODO)']);
    righe.push(['Categoria','Totale']);
    perCategoria(voci).forEach(c=>righe.push([c[0],c[1].toFixed(2).replace('.',',')]));
    const testo='﻿sep=;\n'+righe.map(r=>r.map(cella).join(';')).join('\r\n');
    const blob=new Blob([testo],{type:'text/csv;charset=utf-8'});
    const d=new Date();
    const nome='gestionale-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.csv';
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=nome;
    document.body.appendChild(a);a.click();a.remove();
    statoBk('Tabella creata: '+nome,true);
  }catch(e){statoBk('Errore durante l\'esportazione',false);}
}

/* BACKUP */
function b64(buf){let s='';new Uint8Array(buf).forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
function unb64(s){const r=atob(s),a=new Uint8Array(r.length);for(let i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a;}
function statoBk(t,ok){const e=document.getElementById('bkStato');e.textContent=t;e.style.color=ok?'var(--verde)':'var(--rosso)';}
async function esporta(){
  try{
    const allegati=await esportaAllegati(),file=JSON.stringify({app:'gestionale',versione:6,voci,categorie,fisse,accu,allegati,iconeUtente,conto,colori,azFondi:JSON.parse(localStorage.getItem('azioniFondi')||'null'),azVisti:JSON.parse(localStorage.getItem('azioniVisti')||'null'),pensione:JSON.parse(localStorage.getItem('pensione')||'null')});
    const d=new Date();
    const nome='backup-gestionale-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';
    const blob=new Blob([file],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=nome;
    document.body.appendChild(a);a.click();a.remove();
    localStorage.setItem('ultimoBackup',String(Date.now()));
    if(typeof aggiornaAutoBkUI==='function')aggiornaAutoBkUI();
    statoBk('Backup creato: '+nome,true);
  }catch(e){statoBk('Errore durante l\'esportazione',false);}
}
/* controllo all'ingresso del backup: numeri devono essere numeri, codici e date solo lettere, cifre e pochi segni.
   Un backup modificato apposta per inserire codice nella pagina viene rifiutato. Torna il nome del campo sbagliato, o '' se va bene. */
const BK_NUM=['imp','vers','comm','vq','nq','netto','quote','base','giorno','ogni'],BK_ID=['id','voce','fondo'],BK_COD=['conto','da','a','att','chiaveFissa','tipo','valuta','inizio','data','vqData'];
function backupSicuro(o,via){
  via=via||'';
  if(Array.isArray(o)){for(let i=0;i<o.length;i++){const e=o[i];if(e&&typeof e==='object'){const r=backupSicuro(e,via+'.'+i);if(r)return r;}else if(/visti/i.test(via)&&!(typeof e==='number'||/^[\w-]{0,64}$/.test(String(e))))return via+'.'+i;}return '';}
  if(!o||typeof o!=='object')return '';
  for(const k of Object.keys(o)){
    const v=o[k],p=via+'.'+k;
    if(v===null||v===undefined)continue;
    if(BK_NUM.includes(k)){
      if(typeof v==='object'&&!Array.isArray(v)){for(const kk of Object.keys(v)){if(!/^[\w-]{1,64}$/.test(kk))return p;const n=typeof v[kk]==='string'?Number(v[kk].replace(',','.')):v[kk];if(typeof n!=='number'||!isFinite(n))return p+'.'+kk;v[kk]=n;}continue;}
      if(typeof v==='string'&&/^-?\d+([.,]\d+)?$/.test(v.trim())){o[k]=Number(v.trim().replace(',','.'));continue;}
      if(typeof v!=='number'||!isFinite(v))return p;
      continue;
    }
    if(BK_ID.includes(k)){if(!(typeof v==='number'&&isFinite(v))&&!(typeof v==='string'&&/^[\w-]{1,64}$/.test(v)))return p;continue;}
    if(BK_COD.includes(k)&&typeof v==='object'){const r=backupSicuro(v,p);if(r)return r;continue;}
    if(BK_COD.includes(k)){if(typeof v!=='string'||!/^[\w.:\/+-]{0,80}$/.test(v))return p;continue;}
    if(k==='colore'){o[k]=colOk(v);continue;}
    if(k==='dati'){if(typeof v!=='string'||!/^data:[\w.+\/-]*;base64,/.test(v))return p;continue;}
    if(typeof v==='object'){const r=backupSicuro(v,p);if(r)return r;}
  }
  return '';
}
async function importa(inp){
  const f=inp.files[0];
  inp.value='';
  if(!f)return;
  try{
    const j=JSON.parse(await f.text());
    if(j.app!=='gestionale')throw new Error('formato');
    const o=j;
    if(!Array.isArray(o.voci)||!o.categorie)throw new Error('formato');
    const sbagliato=backupSicuro(o);
    if(sbagliato){statoBk('File rifiutato: il campo '+sbagliato.slice(1)+' non è valido (backup danneggiato o modificato)',false);return;}
    if(!confirm('Trovate '+o.voci.length+' voci. Sostituire i dati attuali con il backup?'))return;
    voci=o.voci;categorie=o.categorie;
    if(Array.isArray(o.fisse)){fisse=o.fisse;salvaFisse();}
    if(o.accu&&o.accu.inv&&o.accu.pen){accu=o.accu;if(!accu.ass)accu.ass={nome:'Investimenti assicurativi',base:0};salvaAccu();}
    if(o.conto&&typeof o.conto.base==='number'){conto=o.conto;salvaConto();}
    if(o.colori){colori=o.colori;localStorage.setItem('colori',JSON.stringify(colori));applicaColori(document.documentElement.getAttribute('data-tema'));}
    try{await dbOp('readwrite',s=>s.clear());for(const r of (o.allegati||[])){const b=await(await fetch(r.dati)).blob();await salvaFile({id:r.id,nome:r.nome,tipo:r.tipo,blob:b});}}catch(e){}
    if(o.iconeUtente){iconeUtente=o.iconeUtente;localStorage.setItem('iconeUtente',JSON.stringify(iconeUtente));}
    if(o.azFondi){localStorage.setItem('azioniFondi',JSON.stringify(o.azFondi));localStorage.setItem('azioniVisti',JSON.stringify(o.azVisti||[]));}if(window.azRicarica)azRicarica();
    if(o.pensione){localStorage.setItem('pensione',JSON.stringify(o.pensione));}if(window.peRicarica)peRicarica();
    salvaTutto();salvaCat();
    statoBk('Backup importato: '+o.voci.length+' voci recuperate',true);
    disegna();
  }catch(e){statoBk('File non valido',false);}
}

/* RICERCA */
function toggleCerca(){
  const c=document.getElementById('cerca');
  c.classList.toggle('on');
  if(c.classList.contains('on')){
    vai('home');
    riempiQCat();
    document.getElementById('q').focus();
  }else{
    document.getElementById('q').value='';
    document.getElementById('qCat').value='';
    disegna();
  }
}
/* la ricerca parte quando smetti di scrivere per un attimo (con molte voci, cercare a ogni lettera rallentava) */
let tCerca=0,qMostra=200;
function cercaVoci(){qMostra=200;clearTimeout(tCerca);tCerca=setTimeout(disegna,250);}
function mostraAltri(){qMostra+=200;disegna();}
function nomiCat(){
  const n=[];
  categorie.u.concat(categorie.e).forEach(c=>{if(!n.includes(c.nome))n.push(c.nome);});
  voci.forEach(v=>{if(!n.includes(v.cat))n.push(v.cat);});
  return n;
}
function opzCat(n,ic){return '<option value="'+esc(n)+'">'+(ic?iconaCat(n)+' ':'')+esc(n)+'</option>';}
function riempiQCat(){
  const s=document.getElementById('qCat'),a=s.value;
  s.innerHTML='<option value="">Tutte le categorie</option>'+nomiCat().map(n=>opzCat(n)).join('');
  s.value=a;
}
function disegnaPerCat(){
  document.getElementById('pcAnno').textContent=anno;
  const sel=document.getElementById('pcSel'),att=sel.value,nomi=nomiCat();
  sel.innerHTML=nomi.map(n=>opzCat(n,1)).join('');
  if(nomi.includes(att))sel.value=att;
  const cat=sel.value;
  const isE=categorie.e.some(c=>c.nome===cat)&&!categorie.u.some(c=>c.nome===cat);
  const dell=voci.filter(v=>v.cat===cat&&(isE?v.tipo==='e':v.tipo!=='e')&&v.data.startsWith(anno+'-'));
  const T=[];
  for(let m=0;m<12;m++){const p=anno+'-'+String(m+1).padStart(2,'0');T.push(dell.filter(v=>v.data.startsWith(p)).reduce((s,v)=>s+v.imp,0));}
  const tot=T.reduce((a,b)=>a+b,0),ora=new Date();
  const mc=anno===ora.getFullYear()?ora.getMonth()+1:(anno<ora.getFullYear()?12:1);
  const iM=T.indexOf(Math.max(...T));
  document.getElementById('pcTot').textContent=euro(tot);
  document.getElementById('pcMed').textContent=euro(tot/mc);
  document.getElementById('pcMax').textContent=tot>0?new Date(2000,iM,1).toLocaleDateString('it-IT',{month:'long'}):'-';
  const max=Math.max(1,...T),col=coloreCat(cat),nm='GFMAMGLASOND';
  let s='<svg width="100%" viewBox="0 0 320 190">';
  for(let m=0;m<12;m++){
    const x=10+m*25.5,h=T[m]/max*140;
    s+='<rect x="'+x+'" y="'+(160-h)+'" width="16" height="'+h+'" rx="2" fill="'+col+'"/><text x="'+(x+8)+'" y="178" font-size="10" text-anchor="middle">'+nm[m]+'</text>';
  }
  document.getElementById('pcBarre').innerHTML=s+'<line x1="5" y1="160" x2="315" y2="160" stroke="#888"/></svg>';
  disegnaPcSub(dell,tot,col);
  const ord=dell.slice().sort((a,b)=>b.data.localeCompare(a.data));
  document.getElementById('pcLista').innerHTML=ord.length?ord.map(v=>{
    const [y,m,d]=v.data.split('-');
    return '<div class="riga '+(v.tipo==='e'?'e':'u')+'" onclick="mostra('+v.id+')"><span>'+d+'/'+m+'/'+y.slice(2)+'</span><span>'+esc(v.nota||v.sub||v.cat)+(v.tipo==='a'?' (accumulo)':'')+'</span><span class="imp">'+(v.tipo==='e'?'+':'-')+euro(v.imp)+'</span></div>';
  }).join(''):'<div class="vuoto">Nessuna voce in questo anno</div>';
}
/* totale per sottocategoria nella pagina Per categoria (usata anche da riepilogo.js) */
function disegnaPcSub(dell,tot,col){
  const perSub={};dell.forEach(v=>{const k=v.sub||'';perSub[k]=(perSub[k]||0)+v.imp;});
  const ks=Object.keys(perSub).sort((a,b)=>perSub[b]-perSub[a]);
  const sc=document.getElementById('pcSubCard');
  if(sc){
    if(ks.length&&!(ks.length===1&&ks[0]==='')){
      document.getElementById('pcSub').innerHTML=ks.map(k=>'<div class="subRiga"><div class="leg"><span>'+(k?esc(k):'Senza sottocategoria')+'</span><span>'+euro(perSub[k])+' <small>'+Math.round(perSub[k]/(tot||1)*100)+'%</small></span></div><div class="subBar"><i style="width:'+(perSub[k]/perSub[ks[0]]*100)+'%;background:'+col+'"></i></div></div>').join('');
      sc.style.display='';
    }else sc.style.display='none';
  }
}
function duplicaVoce(){
  const v=voci.find(x=>x.id===selId);
  if(!v)return;
  chiudi('ovDett');
  apriNuovo();
  setTipo(v.tipo);
  document.getElementById('fCat').value=v.cat;
  aggSub(v.sub||'');
  document.getElementById('fImp').value=v.imp;
  document.getElementById('fNota').value=v.nota||'';
  document.getElementById('nvTit').textContent='Nuova voce (copia)';
}
function disegnaAvvisoBk(){
  const el=document.getElementById('avvisoBk'),u=parseInt(localStorage.getItem('ultimoBackup')||'0',10);
  const g=u?Math.floor((Date.now()-u)/86400000):-1;
  const lim=localStorage.getItem('autoBk')==='0'?30:8;
  const t=!voci.length||(g>=0&&g<lim)?'':(g<0?'Non hai ancora fatto un backup. Tocca qui per salvarlo.':'Ultimo backup '+g+' giorni fa. Tocca qui per rifarlo.');
  el.textContent=t;el.style.display=t?'block':'none';
}
function corrisponde(v,q){
  const t=q.toLowerCase().trim().replace(',','.');
  if(!t)return true;
  const [y,m,d]=v.data.split('-');
  const campi=[v.nota,v.cat,v.sub||'',v.data,d+'/'+m+'/'+y,d+'/'+m,String(v.imp),v.imp.toFixed(2),v.tipo==='u'?'spesa':(v.tipo==='a'?'accumulo':'entrata')];
  return campi.some(c=>String(c).toLowerCase().includes(t));
}

/* RIEPILOGO E CONFRONTO */
let rpAttivo='mese';
let rfPer=JSON.parse(localStorage.getItem('rfPer')||'null')||{n:12,u:'m'};
const MESI3=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const RF_OPZ=[[1,'m','1 mese'],[2,'m','2 mesi'],[3,'m','3 mesi'],[6,'m','6 mesi'],[12,'m','1 anno'],[3,'a','3 anni'],[5,'a','5 anni'],[7,'a','7 anni']];
function rpTab(t){rpAttivo=t;disegna();}
function aggiornaTabRp(){
  const M={mese:'rpMese',anno:'rpAnno',conf:'rpConf',fisse:'rpFisse'};
  Object.keys(M).forEach(t=>{
    document.getElementById('rpt_'+t).classList.toggle('on',rpAttivo===t);
    document.getElementById(M[t]).style.display=rpAttivo===t?'block':'none';
  });
}
function rfMesi(){return rfPer.u==='a'?rfPer.n*12:rfPer.n;}
function rfSet(n,u){rfPer={n:n,u:u};localStorage.setItem('rfPer',JSON.stringify(rfPer));disegna();}
function rfCustom(){
  const n=parseInt(document.getElementById('rfN').value,10),u=document.getElementById('rfU').value;
  if(!(n>=1)||n>(u==='a'?30:360)){alert('Scrivi un numero valido, per esempio 4');return;}
  rfSet(n,u);
}
function fissaMensile(){return fisse.reduce((s,f)=>s+f.imp/(f.ogni||1),0);}
function disegnaRiepFisse(){
  const N=rfMesi(),oggiM=new Date();
  const preset=RF_OPZ.some(o=>o[0]===rfPer.n&&o[1]===rfPer.u);
  document.getElementById('rfChips').innerHTML=RF_OPZ.map(o=>'<button class="chip'+(o[0]===rfPer.n&&o[1]===rfPer.u?' on':'')+'" onclick="rfSet('+o[0]+',\''+o[1]+'\')">'+o[2]+'</button>').join('')+
    (preset?'':'<button class="chip on">'+rfPer.n+(rfPer.u==='a'?(rfPer.n===1?' anno':' anni'):(rfPer.n===1?' mese':' mesi'))+'</button>');
  const keys=[];
  for(let i=N-1;i>=0;i--){const d=new Date(oggiM.getFullYear(),oggiM.getMonth()-i,1);keys.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));}
  const set=new Set(keys);
  const nomeMese=k=>{const p=k.split('-');return MESI3[+p[1]-1]+' '+p[0].slice(2);};
  const inP=voci.filter(v=>(v.tipo==='u'||v.tipo==='a')&&set.has(v.data.slice(0,7)));
  const fx=inP.filter(v=>v.chiaveFissa);
  const totU=inP.reduce((s,v)=>s+v.imp,0),totF=fx.reduce((s,v)=>s+v.imp,0),altre=totU-totF;
  const stima=fissaMensile()*N;
  const pct=totU>0?totF/totU*100:0;
  let lab='<b>'+nomeMese(keys[0])+(N>1?' – '+nomeMese(keys[N-1]):'')+'</b> · '+N+(N===1?' mese':' mesi');
  const prima=voci.length?voci.reduce((m,v)=>v.data<m?v.data:m,voci[0].data).slice(0,7):null;
  if(prima&&prima>keys[0])lab+='<br>I tuoi dati partono da '+nomeMese(prima)+': prima di allora vale solo la stima.';
  document.getElementById('rfLabel').innerHTML=lab;
  document.getElementById('rfKpi').innerHTML=
    '<div><small>Speso in fisse</small><b>'+euro(totF)+'</b></div>'+
    '<div><small>Stima del periodo</small><b>'+euro(stima)+'</b></div>'+
    '<div><small>Peso sulle spese</small><b>'+(totU>0?Math.round(pct)+'%':'–')+'</b></div>'+
    '<p class="confr">Speso = spese fisse già inserite dall\'app nel periodo. Stima = '+euro(fissaMensile())+' al mese × '+N+' mesi.</p>';
  /* ciambella */
  const cA=colV('--accento')||'#22c55e',cB='#64748b';
  if(totU>0){
    const R=52,C=2*Math.PI*R,lf=C*pct/100;
    document.getElementById('rfTorta').innerHTML='<div class="rfdon"><svg viewBox="0 0 140 140" width="140" height="140"><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+cB+'" stroke-width="20"/>'+
      '<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+cA+'" stroke-width="20" stroke-dasharray="'+lf+' '+(C-lf)+'" transform="rotate(-90 70 70)"/>'+
      '<text x="70" y="76" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">'+Math.round(pct)+'%</text></svg>'+
      '<div><div class="leg"><i style="background:'+cA+'"></i><span>Spese fisse</span><span>'+euro(totF)+'</span></div>'+
      '<div class="leg"><i style="background:'+cB+'"></i><span>Altre spese</span><span>'+euro(altre)+'</span></div>'+
      '<div class="leg"><span><b>Totale spese</b></span><span><b>'+euro(totU)+'</b></span></div></div></div>';
  }else document.getElementById('rfTorta').innerHTML='<div class="vuoto">Nessuna spesa in questo periodo</div>';
  /* barre impilate */
  const nb=N<=12?N:Math.ceil(N/12),F=new Array(nb).fill(0),O=new Array(nb).fill(0),L=new Array(nb).fill('');
  keys.forEach((k,i)=>{
    const b=N<=12?i:nb-1-Math.floor((N-1-i)/12);
    const vv=inP.filter(v=>v.data.slice(0,7)===k);
    const f=vv.filter(v=>v.chiaveFissa).reduce((s,v)=>s+v.imp,0),t=vv.reduce((s,v)=>s+v.imp,0);
    F[b]+=f;O[b]+=t-f;
    if(N<=12)L[b]=MESI3[+k.slice(5)-1];else L[b]=nomeMese(k);
  });
  const mx=Math.max(1,...F.map((x,i)=>x+O[i])),gw=300/nb,bw=Math.max(6,Math.min(34,gw-8));
  let s='<svg width="100%" viewBox="0 0 320 190">';
  for(let i=0;i<nb;i++){
    const x=10+i*gw+(gw-bw)/2,hf=F[i]/mx*140,ho=O[i]/mx*140;
    s+='<rect x="'+x+'" y="'+(160-hf)+'" width="'+bw+'" height="'+hf+'" rx="3" fill="'+cA+'"/>';
    s+='<rect x="'+x+'" y="'+(160-hf-ho)+'" width="'+bw+'" height="'+ho+'" rx="3" fill="'+cB+'" opacity=".55"/>';
    s+='<text x="'+(x+bw/2)+'" y="178" font-size="'+(nb>8?8:10)+'" text-anchor="middle" fill="currentColor">'+L[i]+'</text>';
  }
  document.getElementById('rfBarre').innerHTML=s+'<line x1="5" y1="160" x2="315" y2="160" stroke="#888"/></svg>'+
    '<div class="leg"><i style="background:'+cA+'"></i><span>Spese fisse</span></div><div class="leg"><i style="background:'+cB+'"></i><span>Altre spese</span></div>'+
    (N>12?'<div class="confr">Ogni barra sono 12 mesi, il nome è l\'ultimo mese.</div>':'');
  /* classifica */
  const G={};
  fx.forEach(v=>{
    const m=/^fissa-(.+)-(\d{4}-\d{2})$/.exec(v.chiaveFissa),id=m?m[1]:v.chiaveFissa;
    const f=fisse.find(x=>String(x.id)===id);
    const nome=f?f.nome:String(v.nota||'Spesa fissa').replace(/ \(fissa\)$/,'');
    const g=G[id]||(G[id]={nome:nome,cat:f?f.cat:v.cat,tot:0});
    g.tot+=v.imp;
  });
  const R2=Object.values(G).sort((a,b)=>b.tot-a.tot),mx2=R2.length?R2[0].tot:1;
  document.getElementById('rfLista').innerHTML=R2.length?R2.map(g=>
    '<div class="rfrow"><div class="rft"><span>'+iconaCat(g.cat)+' '+esc(g.nome)+'</span><b>'+euro(g.tot)+'</b></div><div class="rfbar"><i style="width:'+Math.max(3,g.tot/mx2*100)+'%"></i></div></div>').join(''):
    '<div class="vuoto">Nessuna spesa fissa registrata in questo periodo</div>';
}

/* NAVIGAZIONE */
function vai(p){
  if(p==='grafMese'){rpAttivo='mese';p='riepilogo';}
  else if(p==='grafAnno'){rpAttivo='anno';p='riepilogo';}
  else if(p==='confronto'){rpAttivo='conf';p='riepilogo';}
  pagina=p;
  document.getElementById('menu').classList.remove('on');
  document.querySelectorAll('.pagina').forEach(s=>s.classList.toggle('on',s.id===p));
  document.getElementById('titolo').textContent={home:'Home',fisse:'Spese fisse',riepilogo:'Riepilogo e confronto',accumulo:'Investimenti e pensione',perCat:'Per categoria',guida:"Guida all'app",categorie:'Categorie',backup:'Backup'}[p];
  disegna();
}
function cambiaMese(d){
  mese+=d;
  if(mese<0){mese=11;anno--;}
  if(mese>11){mese=0;anno++;}
  disegna();
}
function cambiaAnno(d){anno+=d;disegna();}

/* NUOVA VOCE */
function riempiCat(){
  if(tipo==='a'){
    document.getElementById('fCat').innerHTML=[accu.inv.nome,accu.pen.nome,accu.ass.nome,'TFR'].map(n=>`<option value="${esc(n)}">${iconaCat(n)} ${esc(n)}</option>`).join('');
    return;
  }
  document.getElementById('fCat').innerHTML=categorie[tipo].filter(c=>tipo!=='u'||![accu.inv.nome,accu.pen.nome,accu.ass.nome].includes(c.nome)).map(c=>`<option value="${esc(c.nome)}">${iconaCat(c.nome)} ${esc(c.nome)}</option>`).join('');
}
function listaFondi(){try{const a=JSON.parse(localStorage.getItem('azioniFondi')||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function riempiFondi(selId,boxId,mostra,cur){
  const box=document.getElementById(boxId),sel=document.getElementById(selId),fl=listaFondi();
  if(!mostra||!fl.length){box.style.display='none';sel.value='';return;}
  const prima=(cur!==undefined&&cur!==null)?String(cur):sel.value;
  sel.innerHTML='<option value="">Scegli dopo (da assegnare)</option>'+fl.map(f=>`<option value="${f.id}">${esc(f.nome)}</option>`).join('');
  sel.value=prima;
  if(sel.value!==prima)sel.value='';
  box.style.display='block';
}
function aggFondoBox(cur){
  riempiFondi('fFondo','fFondoBox',(tipo==='u'||tipo==='a')&&document.getElementById('fCat').value===accu.inv.nome,cur);
}
function aggFondoFx(cur){
  riempiFondi('fxFondo','fxFondoBox',document.getElementById('fxCat').value===accu.inv.nome,cur);
}
function setTipo(t){
  tipo=t;
  document.getElementById('bU').classList.toggle('sel',t==='u');
  document.getElementById('bE').classList.toggle('sel',t==='e');
  document.getElementById('bA').classList.toggle('sel',t==='a');
  riempiCat();
  aggFondoBox('');
  aggSub('');
}
let modId=null;
function modificaVoce(){
  const v=voci.find(x=>x.id===selId);
  if(!v)return;
  chiudi('ovDett');
  modId=v.id;
  setTipo(v.tipo);
  const fc=document.getElementById('fCat');
  if(![...fc.options].some(o=>o.value===v.cat))fc.insertAdjacentHTML('beforeend','<option value="'+esc(v.cat)+'">'+iconaCat(v.cat)+' '+esc(v.cat)+'</option>');
  fc.value=v.cat;
  aggFondoBox(v.fondo||'');
  aggSub(v.sub||'');
  document.getElementById('fData').value=v.data;
  document.getElementById('fImp').value=v.imp;
  document.getElementById('fNota').value=v.nota||'';
  document.getElementById('nvTit').textContent='Modifica voce';
  allForm=(v.all||[]).slice();allNuovi=[];allRimossi=[];disegnaAllForm();
  document.getElementById('ovNuovo').classList.add('on');
}
function apriNuovo(){
  modId=null;
  document.getElementById('nvTit').textContent='Nuova voce';
  allForm=[];allNuovi=[];allRimossi=[];disegnaAllForm();
  setTipo('u');
  const d=new Date();
  const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  document.getElementById('fData').value=iso;
  document.getElementById('fImp').value='';
  document.getElementById('fNota').value='';
  document.getElementById('ovNuovo').classList.add('on');
}
function salva(){
  const data=document.getElementById('fData').value;
  const imp=parseFloat(document.getElementById('fImp').value);
  if(!data||isNaN(imp)||imp<=0){alert('Inserisci data e importo valido');return;}
  const cat=document.getElementById('fCat').value;
  const nota=document.getElementById('fNota').value.trim();
  const sub=document.getElementById('fSubBox').style.display!=='none'?document.getElementById('fSub').value:'';
  const fondoSel=(document.getElementById('fFondoBox').style.display!=='none'&&cat===accu.inv.nome)?(parseInt(document.getElementById('fFondo').value,10)||null):null;
  if(modId===null&&tipo==='a'&&cat==='TFR'&&window.pensioneTfr){
    window.pensioneTfr(data,imp,nota);chiudi('ovNuovo');allRimossi.forEach(id=>eliminaFile(id));allRimossi=[];allNuovi=[];disegna();return;
  }
  if(modId!==null){
    const v=voci.find(x=>x.id===modId);
    if(v){v.tipo=tipo;v.data=data;v.cat=cat;v.imp=imp;v.nota=nota;v.all=allForm.slice();if(fondoSel)v.fondo=fondoSel;else delete v.fondo;if(sub)v.sub=sub;else delete v.sub;}
    modId=null;
  }else{
    const nv={id:Date.now(),tipo,data,cat,imp,nota,all:allForm.slice()};
    if(fondoSel)nv.fondo=fondoSel;
    if(sub)nv.sub=sub;
    voci.push(nv);
  }
  salvaTutto();
  chiudi('ovNuovo');
  const [y,m]=data.split('-');
  anno=+y;mese=+m-1;
  allRimossi.forEach(id=>eliminaFile(id));allRimossi=[];allNuovi=[];
  disegna();
}
function mostra(id){
  const v=voci.find(x=>x.id===id);
  selId=id;
  document.getElementById('dTit').textContent=(v.tipo==='u'?'Spesa: ':(v.tipo==='a'?'Accumulo: ':'Entrata: '))+v.cat+(v.sub?' · '+v.sub:'');
  document.getElementById('dInfo').textContent=v.data.split('-').reverse().join('/')+' · '+euro(v.imp);
  document.getElementById('dNota').textContent=v.nota||'(nessuna nota)';
  disegnaAllDett(v);
  document.getElementById('ovDett').classList.add('on');
}
function elimina(){
  if(!confirm('Eliminare questa voce?'))return;
  const vv=voci.find(x=>x.id===selId);
  if(vv&&vv.all)vv.all.forEach(a=>eliminaFile(a.id));
  voci=voci.filter(x=>x.id!==selId);
  salvaTutto();chiudi('ovDett');disegna();
}

/* CALCOLI E GRAFICI */
function somma(arr,t){return arr.filter(v=>t==='u'?(v.tipo==='u'||v.tipo==='a'):v.tipo===t).reduce((s,v)=>s+v.imp,0);}
function perCategoria(arr){
  const m={};
  arr.filter(v=>v.tipo==='u'||v.tipo==='a').forEach(v=>m[v.cat]=(m[v.cat]||0)+v.imp);
  return Object.entries(m).sort((a,b)=>b[1]-a[1]);
}
function torta(el,dati){
  const box=document.getElementById(el);
  const tot=dati.reduce((s,d)=>s+d[1],0);
  if(!tot){box.innerHTML='<div class="vuoto">Nessuna spesa</div>';return;}
  let ang=-Math.PI/2, svg='<svg width="220" height="220" viewBox="-110 -110 220 220">';
  if(dati.length===1){
    svg+=`<circle r="100" fill="${coloreCat(dati[0][0])}"/>`;
  }else{
    dati.forEach(d=>{
      const a=d[1]/tot*Math.PI*2;
      const x1=100*Math.cos(ang),y1=100*Math.sin(ang);
      ang+=a;
      const x2=100*Math.cos(ang),y2=100*Math.sin(ang);
      svg+=`<path d="M0 0 L${x1} ${y1} A100 100 0 ${a>Math.PI?1:0} 1 ${x2} ${y2} Z" fill="${coloreCat(d[0])}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
    });
  }
  svg+='</svg>';
  const leg=dati.map(d=>`<div class="leg"><i style="background:${coloreCat(d[0])}"></i><span>${esc(d[0])}</span><span>${Math.round(d[1]/tot*100)}% · ${euro(d[1])}</span></div>`).join('');
  box.innerHTML=svg+'<div style="margin-top:12px">'+leg+'</div>';
}
function tortaEU(el,e,u){
  const box=document.getElementById(el);
  const tot=e+u;
  if(!tot){box.innerHTML='<div class="vuoto">Nessun dato</div>';return;}
  const dati=[['Spese',u,colV('--rosso')],['Entrate',e,colV('--verde')]].filter(d=>d[1]>0);
  let ang=-Math.PI/2, svg='<svg width="150" height="150" viewBox="-110 -110 220 220">';
  if(dati.length===1){
    svg+=`<circle r="100" fill="${dati[0][2]}"/>`;
  }else{
    dati.forEach(d=>{
      const a=d[1]/tot*Math.PI*2;
      const x1=100*Math.cos(ang),y1=100*Math.sin(ang);
      ang+=a;
      const x2=100*Math.cos(ang),y2=100*Math.sin(ang);
      svg+=`<path d="M0 0 L${x1} ${y1} A100 100 0 ${a>Math.PI?1:0} 1 ${x2} ${y2} Z" fill="${d[2]}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
    });
  }
  svg+='</svg>';
  const leg=[['Spese',u,colV('--rosso')],['Entrate',e,colV('--verde')]].map(d=>`<div class="leg"><i style="background:${d[2]}"></i><span>${d[0]}</span><span>${Math.round(d[1]/tot*100)}% · ${euro(d[1])}</span></div>`).join('');
  box.innerHTML=svg+'<div style="margin-top:12px">'+leg+'</div>';
}
function barre(){
  const box=document.getElementById('barre');
  const nomi=['G','F','M','A','M','G','L','A','S','O','N','D'];
  const E=[],U=[];
  for(let m=0;m<12;m++){
    const pref=anno+'-'+String(m+1).padStart(2,'0');
    const del=voci.filter(v=>v.data.startsWith(pref));
    E.push(somma(del,'e'));U.push(somma(del,'u'));
  }
  const max=Math.max(1,...E,...U);
  const W=320,H=190,base=160,bw=9;
  let s=`<svg width="100%" viewBox="0 0 ${W} ${H}">`;
  for(let m=0;m<12;m++){
    const x=10+m*25.5;
    const he=E[m]/max*140, hu=U[m]/max*140;
    s+=`<rect x="${x}" y="${base-he}" width="${bw}" height="${he}" rx="2" fill="${colV('--verde')}"/>`;
    s+=`<rect x="${x+bw+1}" y="${base-hu}" width="${bw}" height="${hu}" rx="2" fill="${colV('--rosso')}"/>`;
    s+=`<text x="${x+bw}" y="178" font-size="10" text-anchor="middle">${nomi[m]}</text>`;
  }
  s+=`<line x1="5" y1="${base}" x2="${W-5}" y2="${base}" stroke="#888"/></svg>`;
  s+='<div class="leg"><i style="background:var(--verde)"></i><span>Entrate</span></div><div class="leg"><i style="background:var(--rosso)"></i><span>Spese</span></div>';
  box.innerHTML=s;
}

/* RIQUADRO PRINCIPALE HOME */
function disegnaHero(del,e,u){
  const g=document.getElementById('hero');if(!g)return;
  const h=new Date().getHours();
  document.getElementById('hrHi').textContent=(h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera')+' Andrea';
  const r=e-u;
  const big=document.getElementById('hrBig');big.textContent=euro(r);big.style.color=r<0?'#ff8a7a':'#e8f1ed';
  const acc=del.filter(v=>v.tipo==='a').reduce((s,v)=>s+(+v.imp||0),0);
  document.getElementById('hrE').textContent=euro(e);
  document.getElementById('hrU').textContent=euro(u);
  document.getElementById('hrA').textContent=euro(acc);
  const p=e>0?Math.round(u/e*100):(u>0?100:0);
  const b=document.getElementById('hrBarra');
  b.className=p>100?'over':(p>=80?'alto':'');
  requestAnimationFrame(()=>{b.style.width=Math.min(p,100)+'%';});
  document.getElementById('hrBarl').textContent=e>0?'Hai speso il '+p+'% di quello che hai incassato':(u>0?'Spese senza entrate in questo mese':'Nessun movimento in questo mese');
  const oggi=new Date(),mm=oggi.getFullYear()===anno&&oggi.getMonth()===mese;
  document.getElementById('hrSub').textContent=mm?('Oggi è il '+oggi.getDate()+' del mese'):'';
  const giorni=[],tot=[];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    giorni.push(k);
    tot.push(voci.filter(v=>v.data===k&&(v.tipo==='u'||v.tipo==='a')).reduce((s,v)=>s+(+v.imp||0),0));
  }
  const mx=Math.max(1,...tot);
  document.getElementById('hrSp').innerHTML=tot.map((t,i)=>'<i class="'+(i===6?'oggi':'')+'" style="height:'+Math.max(6,Math.round(t/mx*100))+'%;animation-delay:'+(i*60)+'ms" title="'+euro(t)+'"></i>').join('');
}

/* DISEGNO PAGINA */
function disegna(){
  disegnaConto();
  const nomeMese=new Date(anno,mese,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'});
  document.querySelectorAll('.meseNome').forEach(e=>e.textContent=nomeMese);
  document.getElementById('oggiData').textContent=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const pref=anno+'-'+String(mese+1).padStart(2,'0');
  const del=voci.filter(v=>v.data.startsWith(pref)).sort((a,b)=>b.data.localeCompare(a.data));
  const e=somma(del,'e'), u=somma(del,'u');
  const q=document.getElementById('q').value;
  const qc=document.getElementById('qCat').value;
  const cercando=document.getElementById('cerca').classList.contains('on')&&(q.trim()!==''||qc!=='');

  if(pagina==='home'&&cercando){
    const ris=voci.filter(v=>corrisponde(v,q)&&(!qc||v.cat===qc)).sort((a,b)=>b.data.localeCompare(a.data));
    document.getElementById('qInfo').textContent=ris.length+' risultati · spese '+euro(somma(ris,'u'))+' · entrate '+euro(somma(ris,'e'));
    const l=document.getElementById('lista');
    /* nell'elenco solo i primi risultati (i totali sopra contano tutto): migliaia di righe rallentavano il telefono */
    l.innerHTML=ris.length?ris.slice(0,qMostra).map(v=>{
      const [y,m,d]=v.data.split('-');
      return `<div class="riga ${v.tipo==='e'?'e':'u'}" data-id="${v.id}" onclick="mostra(${v.id})"><span>${d}/${m}/${y.slice(2)}</span><span>${nomeConSub(v)}${v.tipo==='a'?' (accumulo)':''}${v.all&&v.all.length?' 📎':''}</span><span class="imp">${v.tipo==='e'?'+':'-'}${euro(v.imp)}</span></div>`;
    }).join('')+(ris.length>qMostra?'<button class="btnpieno" onclick="mostraAltri()">Mostra altri ('+(ris.length-qMostra)+')</button>':''):'<div class="vuoto">Nessun risultato</div>';
  }else if(pagina==='home'){
    document.getElementById('qInfo').textContent='';
    document.getElementById('totE').textContent=euro(e);
    document.getElementById('totU').textContent='-'+euro(u);
    document.getElementById('saldo').textContent=euro(e-u);
    disegnaHero(del,e,u);
    disegnaAvvisoBk();
    disegnaConto();
    disegnaAccu();
    const mp=new Date(anno,mese-1,1);
    const prefP=mp.getFullYear()+'-'+String(mp.getMonth()+1).padStart(2,'0');
    const uP=somma(voci.filter(v=>v.data.startsWith(prefP)),'u');
    const cf=document.getElementById('confr');
    const nomeP=mp.toLocaleDateString('it-IT',{month:'long'});
    if(uP>0){
      const diff=u-uP, perc=Math.round(Math.abs(diff)/uP*100);
      if(diff>0)cf.innerHTML='Spese: <b class="su">+'+perc+'%</b> rispetto a '+nomeP+' ('+euro(uP)+')';
      else if(diff<0)cf.innerHTML='Spese: <b class="giu">-'+perc+'%</b> rispetto a '+nomeP+' ('+euro(uP)+')';
      else cf.innerHTML='Spese uguali a '+nomeP;
    }else{cf.innerHTML='Nessuna spesa in '+nomeP+' da confrontare';}
    const l=document.getElementById('lista');
    if(!del.length){l.innerHTML='<div class="vuoto">Nessuna voce in questo mese</div>';}
    else l.innerHTML=del.map(v=>{
      const [y,m,d]=v.data.split('-');
      return `<div class="riga ${v.tipo==='e'?'e':'u'}" data-id="${v.id}" onclick="mostra(${v.id})"><span>${d}/${m}</span><span>${nomeConSub(v)}${v.tipo==='a'?' (accumulo)':''}${v.all&&v.all.length?' 📎':''}</span><span class="imp">${v.tipo==='e'?'+':'-'}${euro(v.imp)}</span></div>`;
    }).join('');
  }
  if(pagina==='accumulo') disegnaPaginaAccu();
  if(pagina==='categorie') disegnaCat();
  if(pagina==='fisse') disegnaFisse();
  if(pagina==='perCat') disegnaPerCat();
  if(pagina==='riepilogo'){aggiornaTabRp();if(rpAttivo==='conf')disegnaConfronto();if(rpAttivo==='fisse')disegnaRiepFisse();}
  if(pagina==='riepilogo'&&rpAttivo==='mese'){torta('tortaMese',perCategoria(del));tortaEU('tortaEU',e,u);}
  if(pagina==='riepilogo'&&rpAttivo==='anno'){
    document.getElementById('annoNome').textContent=anno;
    const tutto=voci.filter(v=>v.data.startsWith(anno+'-'));
    const ae=somma(tutto,'e'), au=somma(tutto,'u');
    document.getElementById('aE').textContent=euro(ae);
    document.getElementById('aU').textContent=euro(au);
    document.getElementById('aS').textContent=euro(ae-au);
    torta('tortaAnno',perCategoria(tutto));
    barre();
  }
}

if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js');}
applicaFisse();
aggiornaBloccoUI();
bkSaluto();
if(localStorage.getItem('credBlocco')){document.getElementById('blocco').classList.add('on');sblocca();}else{setTimeout(cascata,50);}
document.addEventListener('click',ev=>{
  if(!ev.target.closest('.menu')&&!ev.target.closest('.burger'))document.getElementById('menu').classList.remove('on');
});
disegna();

/* BACKUP AUTOMATICO: ogni 7 giorni, all'apertura (o al ritorno nell'app), salva da solo il file nella cartella Download.
   Aspetta che l'app sia sbloccata e che l'accesso sia fatto. Si spegne da Backup → Backup automatico. */
const AUTO_BK_GIORNI=7;
function aggiornaAutoBkUI(){
  const on=localStorage.getItem('autoBk')!=='0',t=document.getElementById('autoBkTesto'),b=document.getElementById('autoBkBtn');
  if(!t||!b)return;
  const u=parseInt(localStorage.getItem('ultimoBackup')||'0',10);
  let extra='';
  if(on&&u){const r=AUTO_BK_GIORNI-Math.floor((Date.now()-u)/86400000);extra=r>1?' · prossimo tra '+r+' giorni':(r===1?' · prossimo domani':' · alla prossima apertura');}
  t.textContent=(on?'Attivo':'Disattivato')+extra;b.textContent=on?'Disattiva':'Attiva';
}
function toggleAutoBk(){
  localStorage.setItem('autoBk',localStorage.getItem('autoBk')==='0'?'1':'0');
  aggiornaAutoBkUI();disegnaAvvisoBk();
}
let autoBkInCorso=false;
async function controllaAutoBk(){
  if(autoBkInCorso||localStorage.getItem('autoBk')==='0'||!voci.length||document.visibilityState!=='visible')return;
  const u=parseInt(localStorage.getItem('ultimoBackup')||'0',10);
  if(u&&Date.now()-u<AUTO_BK_GIORNI*86400000)return;
  if(document.getElementById('syBenv')||document.getElementById('blocco').classList.contains('on')){setTimeout(controllaAutoBk,5000);return;}
  autoBkInCorso=true;
  try{
    await window.esporta();
    if(parseInt(localStorage.getItem('ultimoBackup')||'0',10)>u){
      const el=document.getElementById('avvisoBk');
      el.textContent='Backup settimanale salvato nella cartella Download.';el.style.display='block';
      setTimeout(disegnaAvvisoBk,6000);
    }
  }catch(e){}
  autoBkInCorso=false;aggiornaAutoBkUI();
}
aggiornaAutoBkUI();
setTimeout(controllaAutoBk,4000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(controllaAutoBk,1500);});
