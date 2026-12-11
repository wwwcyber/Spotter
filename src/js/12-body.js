/* ---------- body scans (DEXA) ---------- */
let SCANS=null,BMK=null,BCAL=null,BKEY=null,BF=null,BPW=false,DR=null,BME=null;
const calNew=()=>({from:null,adj:[],seen:{}});
const BFIELDS=[['wt','Weight'],['bf','Body fat','%'],['fat','Fat mass'],['lean','Lean mass'],['bmc','Bone mineral content'],['vat','Visceral fat (VAT) mass'],['bmd','Bone density, total','g/cm²'],['z','Bone density Z-score',''],['ra','Right arm lean'],['la','Left arm lean'],['rl','Right leg lean'],['ll','Left leg lean'],['tr','Trunk lean']];
function bodyInit(){if(!S.body)S.body={scans:[]};if(!S.body.enc&&!SCANS){SCANS=S.body.scans||(S.body.scans=[]);BMK=S.body.marks||(S.body.marks=[]);BCAL=S.body.cal||(S.body.cal=calNew())}}
const bLocked=()=>{bodyInit();return !!S.body.enc&&!SCANS};
const b64=a=>{let s='';new Uint8Array(a).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function bDerive(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function saveBody(){if(!SCANS)return;SCANS.sort((a,b)=>a.d<b.d?-1:1);
 if(BKEY){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},BKEY.k,new TextEncoder().encode(JSON.stringify({scans:SCANS,marks:BMK,cal:BCAL})));S.body={enc:{s:BKEY.s,i:b64(iv),c:b64(ct)}}}
 else S.body={scans:SCANS,marks:BMK,cal:BCAL};put('body',{b:S.body})}
const bU=s=>s.u||'lb',b1=x=>x===''||x==null||isNaN(x)?'–':String(Math.abs(x)<10?Math.round(x*100)/100:Math.round(x*10)/10),bOK=x=>x!==''&&x!=null&&!isNaN(x);
const bDate=d=>{const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
function bDelta(a,b,k,goodDown){if(!b||!bOK(a[k])||!bOK(b[k]))return'';const d=a[k]-b[k];if(Math.abs(d)<.05)return'<span class="mute">±0</span>';const good=goodDown?d<0:d>0;return `<span style="color:${goodDown==null?'var(--mute)':good?'var(--prt,var(--pri))':'var(--acc)'}">${d>0?'+':'−'}${b1(Math.abs(d))}</span>`}
function bMkPos(v,sc){const T=d=>Date.parse(d),n=v.length;return(BMK||[]).map(m=>{let fi;
 if(m.date){if(m.date<v[0].d)fi=-.35;else if(m.date>=v[n-1].d)fi=n-1+.35;else{let i=0;while(v[i+1].d<=m.date)i++;fi=i+(T(m.date)-T(v[i].d))/Math.max(1,T(v[i+1].d)-T(v[i].d))}}
 else{const g=gapOf(m,sc);fi=g<=0?-.35:g>=sc.length?n-1+.35:v.filter(s=>s.d<=sc[g-1].d).length-.5}
 return{fi:Math.max(-.35,Math.min(n-1+.35,fi)),name:m.name,d:m.date}})}
function bSpark(vals,rec,mk){const W=300,H=60,mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1,pts=vals.map((v,i)=>[6+i/(vals.length-1)*(W-12),H-8-(v-mn)/r*(H-16)]);
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true">${[0,1,2,3].map(j=>{const y=(8+j*(H-16)/3).toFixed(1);return `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`}).join('')}<polyline points="${pts.map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${(mk||[]).map(k=>{const x=(6+(k.fi/(vals.length-1))*(W-12)).toFixed(1);return `<g><title>${esc(k.name)}${k.d?' · '+bDate(k.d):''}</title><line x1="${x}" y1="9" x2="${x}" y2="${H}" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M${x} 0v8M${(x-4).toFixed(1)} 4h8" stroke="var(--acc)" stroke-width="2"/></g>`}).join('')}${pts.map((p,i)=>rec&&rec[i]?`<rect x="${(p[0]-9).toFixed(1)}" y="0" width="18" height="${H}" fill="var(--mute)" opacity=".15" rx="4"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="var(--card)" stroke="var(--mute)" stroke-width="2"/>`:`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="var(--pri)"/>`).join('')}</svg>`}
function vBody(){bodyInit();
 if(bLocked())return `<div class="card"><b>Body data is locked</b><p class="mute" style="margin:4px 0 10px">Enter your passcode to view your scans.</p><input class="f" id="bpass" type="password" autocomplete="current-password" placeholder="Passcode"><button class="btn pri wide" style="margin-top:10px" data-a="bUnlock">Unlock</button></div>`;
 const sc=SCANS.slice().sort((a,b)=>a.d<b.d?-1:1),L=sc[sc.length-1],P=sc[sc.length-2];
 const addRow=`<div class="row" style="margin:${sc.length?'4px':'0'} 0 12px"><label class="btn ${sc.length?'sm':'pri'} sp" style="cursor:pointer">Import DEXA<input type="file" accept="application/pdf,.pdf" id="bodyPdf" hidden></label><button class="btn ${sc.length?'sm':''} sp" data-a="bAdd">Enter manually</button></div>`;
 const sec=`<h2>Privacy</h2><div class="card" style="display:grid;gap:10px"><p class="mute" style="margin:0">Only the numbers are kept, never the PDF. ${col?'They save to your Claude account, which only your login can read, and to this device.':'They save on this device only, and go into your backup file.'}${BKEY?' Your passcode encrypts them on this phone before saving, so the stored copy is unreadable without it.':''}</p>
 ${BKEY?`<div class="row"><button class="btn sm" data-a="bLock">Lock now</button><button class="btn sm" data-a="bPwOpen">Change passcode</button><button class="btn sm danger" data-a="bRmPass">Remove passcode</button></div>`:'<button class="btn sm" data-a="bPwOpen" style="justify-self:start">Add a passcode</button>'}
 ${BPW?`<div style="display:grid;gap:8px"><input class="f" id="bnew1" type="password" autocomplete="new-password" placeholder="New passcode"><input class="f" id="bnew2" type="password" autocomplete="new-password" placeholder="Repeat it"><p class="mute" style="margin:0">If you forget it, the scans can't be recovered. Nobody can reset it.</p><div class="row"><button class="btn sm sp" data-a="bPwCancel">Cancel</button><button class="btn sm pri sp" data-a="bSetPass">Save passcode</button></div></div>`:''}</div>`;
 if(!L)return `<div class="card"><b>Add your first scan</b><p class="mute" style="margin:4px 0 12px">Import a BodySpec PDF and the numbers are read on this phone, or type them in from any DEXA (dual-energy X-ray absorptiometry) report.</p>${addRow}</div>`+sec;
 const u=bU(L),tile=(l,v,un,dl)=>`<div class="tile"><span class="mute">${l}</span><span class="num">${v}</span><span class="mute">${un}${dl?' · '+dl:''}</span></div>`;
 const trend=(k,l,un,down)=>{const v=sc.filter(s=>bOK(s[k]));if(v.length<2)return'';const a=v[0],z=v[v.length-1];return `<div class="btr"><div class="row" style="font-size:14px"><span class="sp">${l}</span><b>${b1(z[k])} ${un}</b><span class="mute" style="font-size:13px">since ${bDate(a.d)}: ${bDelta(z,a,k,down)}</span></div>${bSpark(v.map(s=>+s[k]),v.map(s=>!!recOf(s,sc)),bMkPos(v,sc))}</div>`};
 const bal=(r,l,name)=>{if(!bOK(L[r])||!bOK(L[l]))return'';const R=+L[r],Lf=+L[l],d=(R-Lf)/((R+Lf)/2)*100;return `<div class="row btr" style="font-size:15px"><span class="sp">${name}</span><span>R ${b1(R)} · L ${b1(Lf)} ${u}</span><b style="min-width:62px;text-align:right">${Math.abs(d)<.5?'even':(d>0?'R':'L')+' +'+r1(Math.abs(d))+'%'}</b></div>`};
 const tr=[trend('bf','Body fat','%',1),trend('lean','Lean mass',u,0),trend('fat','Fat mass',u,1),trend('vat','Visceral fat',u,1),trend('wt','Weight',u,null)].join('');
 return `<p class="mute" style="margin:0 0 8px">Latest scan · ${bDate(L.d)}${P?' · changes since '+bDate(P.d):''}</p>
 <div class="tiles">${tile('Body fat',b1(L.bf),'%',bDelta(L,P,'bf',1))}${tile('Lean mass',b1(L.lean),u,bDelta(L,P,'lean',0))}${tile('Fat mass',b1(L.fat),u,bDelta(L,P,'fat',1))}${bOK(L.vat)?tile('Visceral fat',b1(L.vat),u,bDelta(L,P,'vat',1)):''}${tile('Weight',b1(L.wt),u,'')}${bOK(L.bmd)?tile('Bone density',esc(L.bmd),'g/cm²',bOK(L.z)?'Z '+esc(L.z):''):''}</div>
 ${addRow}
 ${tr?`<h2>Trends</h2><div class="card bgr">${tr}${(BMK||[]).length?`<p class="mute" style="margin:8px 0 0;font-size:12px"><span style="color:var(--acc)">✚ dashed line</span>: injury or surgery${(BMK||[]).some(m=>!m.date)?'. Markers without a date sit halfway between scans':''}. Hollow dots: scans inside a recovery window.</p>`:''}</div>`:''}
 ${bOK(L.ra)||bOK(L.rl)?`<h2>Left and right</h2><div class="card bgr">${bal('ra','la','Arms')}${bal('rl','ll','Legs')}<p class="mute" style="margin:8px 0 0">Lean mass by side on your latest scan. Watch whether the gap shrinks or grows between scans.</p></div>`:''}
 ${tr&&sc.some(x=>recOf(x,sc))?'<p class="mute" style="margin:-6px 0 12px;font-size:13px">Hollow, shaded points are recovery scans.</p>':''}${bTimeline(sc)}${isBeta?'':bCalCard()}`+sec}
function bfOpen(s,note){BF={s:Object.assign({id:uid(),d:dk(Date.now()),u:S.units},s||{}),note:note||'',extra:[]};bfDraw()}
function bfDraw(){const s=BF.s,u=s.u,old=SCANS.some(x=>x.id===s.id);$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>${old?'Edit scan':'New scan'}</h2>${BF.note?`<p class="mute" style="margin-top:-4px">${BF.note}</p>`:''}
 <div style="display:grid;gap:10px"><label class="row"><span class="sp">Scan date</span><input class="f" style="width:auto" type="date" id="bf_d" value="${esc(s.d)}"></label><div class="row"><span class="sp">Units</span>${['lb','kg'].map(x=>`<button class="chip ${u===x?'on':''}" data-a="bfUnit" data-v="${x}">${x}</button>`).join('')}</div>
 ${BFIELDS.map(([k,l,un])=>`<label class="row"><span class="sp">${l}</span><input class="f" style="width:110px;text-align:right" inputmode="decimal" id="bf_${k}" value="${bOK(s[k])?s[k]:''}"><span class="mute" style="width:42px">${un===undefined?u:un}</span></label>`).join('')}</div>
 <div class="row" style="margin-top:16px">${old?'<button class="btn danger" data-a="bDel">Delete</button>':''}<button class="btn sp" data-a="bfCancel">Cancel</button><button class="btn pri sp" data-a="bfSave">Save</button></div></div></div>`}
function bfRead(){const s=BF.s;s.d=$('#bf_d').value||s.d;BFIELDS.forEach(([k])=>{const v=$('#bf_'+k).value.trim();s[k]=v===''||isNaN(+v)?'':+v});return s}
let pdfLib=null;
const loadJs=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(new Error('load'));document.head.appendChild(e)});
async function pdfText(file){const C='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
 if(!pdfLib){await loadJs(C+'pdf.worker.min.js');await loadJs(C+'pdf.min.js');pdfLib=window.pdfjsLib;pdfLib.GlobalWorkerOptions.workerSrc=C+'pdf.worker.min.js'}
 const doc=await pdfLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let t='';
 for(let i=1;i<=doc.numPages;i++){const c=await(await doc.getPage(i)).getTextContent();t+=pdfRows(c.items)+'\n'}return t}
function pdfRows(items){const it=items.filter(x=>x.str&&x.str.trim()).map(x=>({s:x.str.trim(),x:x.transform[4],y:x.transform[5],h:Math.abs(x.transform[3])||8})).sort((a,b)=>b.y-a.y||a.x-b.x),rows=[];
 it.forEach(o=>{const r=rows.find(r=>Math.abs(r.y-o.y)<=Math.max(2,Math.min(r.h,o.h)*.45));if(r)r.c.push(o);else rows.push({y:o.y,h:o.h,c:[o]})});
 return rows.sort((a,b)=>b.y-a.y).map(r=>r.c.sort((a,b)=>a.x-b.x).map(o=>o.s).join(' ')).join('\n')}
const mdy=s=>{const[m,d,y]=s.split('/');return y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')};
function parseDexa(raw){const t=raw.replace(/\s+/g,' '),lines=raw.split('\n').map(l=>l.replace(/\s+/g,' ').trim()),N='(\\d+(?:\\.\\d+)?)',hist=[],seen=new Set();let m;
 const re=new RegExp('(\\d{1,2}/\\d{1,2}/\\d{4}) '+N+' ?% '+N+' '+N+' '+N+' '+N,'g');
 while((m=re.exec(t))){if(seen.has(m[1]))continue;seen.add(m[1]);hist.push({d:mdy(m[1]),bf:+m[2],wt:+m[3],fat:+m[4],lean:+m[5],bmc:+m[6],u:'lb'})}
 const mb=t.search(/MUSCLE BALANCE/i),tm=mb>=0?t.slice(mb):t;
 const reg=nm=>{const r=new RegExp('(?:'+nm+') '+N+' ?%? '+N+' '+N+' '+N+'(?![\\d/])','i').exec(nm==='Trunk'?t:tm)||new RegExp('(?:'+nm+') '+N+' ?%? '+N+' '+N+' '+N+'(?![\\d/])','i').exec(t);return r?+r[4]:''};
 const x={ra:reg('Right Arms?|Arms? Right|R\\.? Arm'),la:reg('Left Arms?|Arms? Left|L\\.? Arm'),rl:reg('Right Legs?|Legs? Right|R\\.? Leg'),ll:reg('Left Legs?|Legs? Left|L\\.? Leg'),tr:reg('Trunk')};
 const vat={},newest=[...hist].sort((a,b)=>a.d<b.d?1:-1),mi=lines.findIndex(l=>/^(?:VAT )?Mass \((lbs?|kg)\) \d+\.\d+/i.test(l));
 if(mi>=0){const vs=[+/\) (\d+\.\d+)/.exec(lines[mi])[1]];for(let j=mi+1;j<lines.length&&j<mi+12&&vs.length<Math.max(1,newest.length);j++){if(/^Volume|MUSCLE/i.test(lines[j]))break;const m2=/^(\d+\.\d{2})(?: |$)/.exec(lines[j]);if(m2)vs.push(+m2[1])}
  if(newest.length)vs.forEach((v,j)=>{if(newest[j])vat[newest[j].d]=v});else x.vat=vs[0]}
 const vi=mi>=0?-1:t.search(/VAT|Visceral/i);if(vi>=0){const vr=/(\d{1,2}\/\d{1,2}\/\d{4}) (\d+(?:\.\d+)?)(?: (?:lbs?|kg))? (\d+(?:\.\d+)?)(?![\d.]| ?%)/g,seg=t.slice(vi);let v;while((v=vr.exec(seg))){const d=mdy(v[1]);if(!(d in vat))vat[d]=+v[2]}
  if(!Object.keys(vat).length){const f=/(?:VAT|Visceral (?:Fat|Adipose Tissue))(?: Mass)?(?: \((?:lbs?|kg)\))?:? (\d+(?:\.\d+)?)(?! ?%)/i.exec(t);if(f)x.vat=+f[1]}}
 const b=/Total (\d\.\d{3}) (-?\d+(?:\.\d)?|-) (-?\d+(?:\.\d)?|-)/.exec(t);if(b){x.bmd=+b[1];x.z=b[3]==='-'?'':+b[3]}
 hist.forEach(h=>{if(h.d in vat)h.vat=vat[h.d]});return{hist,x}}
async function bImport(file){toast('Reading the report…');let txt;try{txt=await pdfText(file)}catch(e){bfOpen({},'That PDF couldn\'t be read here. Enter the numbers from the report.');return}
 const r=parseDexa(txt);if(!r.hist.length){bfOpen({},'No BodySpec summary table was found in that PDF. Enter the numbers from the report.');return}
 const h=r.hist.slice().sort((a,b)=>a.d<b.d?-1:1),last=h[h.length-1],ex=SCANS.find(s=>s.d===last.d);
 bfOpen(Object.assign({},ex||{},last,r.x,ex?{id:ex.id}:{}),`Read from the report. Check the numbers against it before saving.${h.length>1?` It also lists ${h.length-1} earlier scan${h.length>2?'s':''}, which will be added with their summary numbers.`:''}`);BF.extra=h.slice(0,-1)}
/* calibration and surgery markers */
const recW=m=>m.win||(S.nut&&S.nut.recw)||8;
function gapOf(m,sc){if(m.date)return sc.filter(s=>s.d<=m.date).length;if(!m.after)return 0;const i=sc.findIndex(s=>s.id===m.after);return i<0?0:i+1}
function recOf(s,sc,ign){if(s.ok&&!ign)return'';for(const m of BMK||[]){if(m.date){if(s.d>m.date&&s.d<=dkAdd(m.date,recW(m)*7))return m.name}else{const g=gapOf(m,sc);if(sc[g]&&sc[g].id===s.id)return m.name}}return''}
function bTimeline(sc){const N=sc.length,mk=g=>(BMK||[]).filter(m=>gapOf(m,sc)===g);
 const gap=g=>`<div class="bgap" data-gap="${g}">${mk(g).map(m=>`<div class="bmark"><span class="bdrag" data-drag="${m.id}" aria-label="Drag to move">⋮⋮</span><button class="sp bmk" data-a="bmEdit" data-id="${m.id}"><b>✚ ${esc(m.name)}</b><span class="mute" style="display:block;font-size:13px">${m.date?bDate(m.date)+' · '+recW(m)+'-week recovery':'No date · next scan counts as recovery'}</span></button></div>`).join('')}<button class="bgadd" data-a="bmAdd" data-g="${g}">+ Injury/surgery/break ${g===N?'after the latest scan':g===0?'before the first scan':'between these scans'}</button></div>`;
 let h=gap(N);for(let i=N-1;i>=0;i--){const s=sc[i],r=recOf(s,sc),raw=recOf(s,sc,1),base=BCAL&&BCAL.from&&s.d<=BCAL.from;
  h+=`<div class="row btr bscan ${r?'rec':''}"><span class="sp">${bDate(s.d)}<span class="mute" style="display:block;font-size:13px">${b1(s.bf)}% fat · ${b1(s.lean)} ${bU(s)} lean${s.part?' · summary only':''}</span>${r?`<button class="nbadge hi bsb" data-a="bRec" data-id="${s.id}">Recovery · ${esc(r)} · tap if recovered</button>`:raw?`<button class="nbadge bsb" data-a="bRec" data-id="${s.id}">Marked recovered · tap to undo</button>`:''}${base?'<span class="nbadge bsb">Baseline</span>':''}</span><button class="btn sm" data-a="bEdit" data-id="${s.id}">Edit</button></div>`+gap(i)}
 return `<h2>Scans, injuries and surgeries</h2><p class="mute" style="margin:-4px 0 8px;font-size:13px">Newest first. Drag an injury or surgery by its handle to move it between scans.</p><div class="card bgr">${h}</div>`}
function bCalCard(){const ns=S.nut&&S.nut.set;let h;
 if(!BCAL.from)h=`<p class="mute" style="margin:0 0 10px">Upload all your past scans first. They're charted but change nothing. Then tap below: every scan after that can adjust your weekly bank of squares.</p><button class="btn sm pri" data-a="bCalStart">All past scans uploaded</button>`;
 else h=`<p class="mute" style="margin:0">Baseline set ${bDate(BCAL.from)}. ${wwOn()?'In Seth\'s plan, later':'Later'} scans adjust the weekly bank${ns?` (now ${sethBank()} squares)`:' once nutrition is set up'}.</p>${BCAL.adj.length?BCAL.adj.slice().reverse().map(a=>`<div class="btr" style="font-size:14px"><b>${bDate(a.d)}</b> · ${a.delta?`bank ${a.delta>0?'+':'−'}${Math.abs(a.delta)} → ${a.to}`:'no change'}<span class="mute" style="display:block;font-size:13px">${esc(a.why)}</span></div>`).join(''):'<p class="mute" style="margin:6px 0 0">No scans since the baseline yet.</p>'}`;
 return `<h2>Bank calibration</h2><div class="card">${h}</div>`}
function bWeeks(a,b){const W={};let d=dkAdd(a,1);while(d<=b){const w=wkKeys(d)[0];W[w]=W[w]||0;if(((S.nlog||{})[d]||[]).length)W[w]++;d=dkAdd(d,1)}const all=Object.keys(W);return{all:all.length,ok:all.filter(w=>W[w]>=4).length}}
function bCal(){if(!BCAL||!BCAL.from||!SCANS)return[];const sc=SCANS.slice().sort((a,b)=>a.d<b.d?-1:1),out=[];
 for(const s of sc){if(s.d<=BCAL.from||BCAL.seen[s.id]||recOf(s,sc))continue;const prev=sc.filter(x=>x.d<s.d&&!recOf(x,sc)).pop();if(!prev)continue;BCAL.seen[s.id]=1;
  if(![s.fat,prev.fat,s.lean,prev.lean].every(bOK)){out.push({d:s.d,delta:0,why:'Fat or lean mass is missing on one of the two scans.'});continue}
  const lb=(v,x)=>bU(x)==='kg'?v*2.2046:+v,dF=lb(s.fat,s)-lb(prev.fat,prev),dL=lb(s.lean,s)-lb(prev.lean,prev),w=bWeeks(prev.d,s.d);
  const ch=`Fat ${dF>=0?'+':'−'}${b1(Math.abs(dF))} lb, lean ${dL>=0?'+':'−'}${b1(Math.abs(dL))} lb since ${bDate(prev.d)}.`;let delta=0,why;
  if(!(S.nut&&S.nut.set))why=ch+' Nutrition isn\'t set up, so the bank wasn\'t changed.';
  else if(w.ok<2||w.ok<w.all/2)why=ch+` Food was logged on 4+ days in only ${w.ok} of ${w.all} weeks, so this comparison wasn't used.`;
  else if(dF>=1){delta=-5;why=ch+' Fat mass went up.'}
  else if(dL<=-1&&dF<=-1){delta=5;why=ch+' Lean mass dropped while fat dropped.'}
  else why=ch+(dL>=1?' Fat steady or down, lean up.':' Within the steady range.');
  if(delta)S.nut.bank=Math.max(7,sethBank()+delta);out.push({d:s.d,delta,why,to:S.nut&&S.nut.set?sethBank():null})}
 BCAL.adj.push(...out);if(out.some(x=>x.delta))saveNut();return out}
function bmOpen(m,isNew){BME={m:Object.assign({},m),isNew};bmDraw()}
function bmDraw(){const m=BME.m;$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>${BME.isNew?'Add injury or surgery':'Edit injury or surgery'}</h2><div style="display:grid;gap:10px"><input class="f" id="bm_n" placeholder="Name" value="${esc(m.name||'')}"><label class="row"><span class="sp">Date (optional)</span><input class="f" style="width:auto" type="date" id="bm_d" value="${esc(m.date||'')}"></label><label class="row"><span class="sp">Recovery window</span><select class="f" style="width:auto" id="bm_w">${[2,4,6,8,10,12,16,24].map(w=>`<option value="${w}" ${recW(m)===w?'selected':''}>${w} weeks</option>`).join('')}</select></label><p class="mute" style="margin:0">With a date, scans inside the window after it count as recovery, and the marker sits where the date falls. Without a date, it stays where you put it and the next scan counts as recovery until you mark it recovered.</p></div><div class="row" style="margin-top:16px">${BME.isNew?'':'<button class="btn danger" data-a="bmDel">Delete</button>'}<button class="btn sp" data-a="bmCancel">Cancel</button><button class="btn pri sp" data-a="bmSave">Save</button></div></div></div>`}
const bScSorted=()=>SCANS.slice().sort((a,b)=>a.d<b.d?-1:1);
function bNearGap(y){let best=null,bd=1e9;document.querySelectorAll('.bgap').forEach(x=>{const r=x.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-y);if(d<bd){bd=d;best=x}});return best}
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-drag]');if(!h)return;e.preventDefault();const el=h.closest('.bmark');DR={id:h.dataset.drag,el,y0:e.clientY};el.classList.add('drag');try{h.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener('pointermove',e=>{if(!DR)return;DR.el.style.transform=`translateY(${e.clientY-DR.y0}px)`;const g=bNearGap(e.clientY);document.querySelectorAll('.bgap').forEach(x=>x.classList.toggle('hot',x===g))});
async function bDrop(e){if(!DR)return;const d=DR;DR=null;const g=e.type==='pointerup'?bNearGap(e.clientY):null;const m=(BMK||[]).find(x=>x.id===d.id);
 if(g&&m){const gi=+g.dataset.gap,sc=bScSorted();if(gapOf(m,sc)!==gi){m.after=gi?sc[gi-1].id:null;if(m.date){delete m.date;toast('Date cleared to match the new spot')}bCal();await saveBody()}}render()}
document.addEventListener('pointerup',bDrop);document.addEventListener('pointercancel',bDrop);
async function bodyClick(a,b){
 if(a==='bAdd'){bfOpen();return true}
 if(a==='bCalStart'){const sc=bScSorted(),from=sc.length?sc[sc.length-1].d:dk(Date.now());if(await ask(`Use your ${sc.length} uploaded scan${sc.length===1?'':'s'} as the baseline? Scans dated after ${bDate(from)} will adjust your weekly bank.`,'Set baseline')){BCAL.from=from;await saveBody()}render();return true}
 if(a==='bRec'){const s=SCANS.find(x=>x.id===b.dataset.id);if(s){if(s.ok)delete s.ok;else s.ok=1;const ch=bCal();await saveBody();render();if(ch.some(x=>x.delta))toast('Weekly bank adjusted from this scan')}return true}
 if(a==='bmAdd'){const g=+b.dataset.g,sc=bScSorted();bmOpen({id:uid(),name:'',after:g?sc[g-1].id:null,win:(S.nut&&S.nut.recw)||8},true);return true}
 if(a==='bmEdit'){const m=BMK.find(x=>x.id===b.dataset.id);if(m)bmOpen(m,false);return true}
 if(a==='bmCancel'){BME=null;closeM();return true}
 if(a==='bmSave'){const nm=$('#bm_n').value.trim();if(!nm){toast('Give it a name');return true}const m=BME.m;m.name=nm;const d=$('#bm_d').value;if(d)m.date=d;else delete m.date;m.win=+$('#bm_w').value;
  const k=BMK.findIndex(x=>x.id===m.id);if(k<0)BMK.push(m);else BMK[k]=m;BME=null;const ch=bCal();await saveBody();closeM();render();if(ch.some(x=>x.delta))toast('Weekly bank adjusted');return true}
 if(a==='bmDel'){const id=BME.m.id;if(await ask('Delete this injury or surgery marker?','Delete',true)){BMK=BMK.filter(x=>x.id!==id);BME=null;bCal();await saveBody();render()}else bmDraw();return true}
 if(a==='bEdit'){bfOpen(JSON.parse(JSON.stringify(SCANS.find(s=>s.id===b.dataset.id))));return true}
 if(a==='bfUnit'){bfRead();BF.s.u=b.dataset.v;bfDraw();return true}
 if(a==='bfCancel'){BF=null;closeM();return true}
 if(a==='bfSave'){const s=bfRead();if(!/^\d{4}-\d{2}-\d{2}$/.test(s.d)){toast('Pick the scan date');return true}
  BF.extra.forEach(e=>{const y=SCANS.find(y=>y.d===e.d);if(!y)SCANS.push(Object.assign({id:uid(),part:1},e));else if(bOK(e.vat))y.vat=e.vat});
  const k=SCANS.findIndex(y=>y.id===s.id||y.d===s.d);if(k<0)SCANS.push(s);else SCANS[k]=Object.assign({},s,{id:SCANS[k].id});
  const sv=SCANS.find(y=>y.d===s.d);if(sv)delete sv.part;
  const ch=bCal();await saveBody();BF=null;closeM();render();const dd=ch.filter(x=>x.delta);toast(dd.length?`Scan saved · weekly bank ${dd[dd.length-1].delta>0?'+':'−'}5 → ${dd[dd.length-1].to} squares`:'Scan saved');return true}
 if(a==='bDel'){const id=BF.s.id;if(await ask('Delete this scan?','Delete',true)){SCANS=SCANS.filter(x=>x.id!==id);await saveBody();BF=null;render()}else bfDraw();return true}
 if(a==='bUnlock'){const p=$('#bpass').value;if(!p)return true;try{const salt=ub64(S.body.enc.s),k=await bDerive(p,salt),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(S.body.enc.i)},k,ub64(S.body.enc.c));{const x=JSON.parse(new TextDecoder().decode(pt));if(Array.isArray(x)){SCANS=x;BMK=[];BCAL=calNew()}else{SCANS=x.scans||[];BMK=x.marks||[];BCAL=x.cal||calNew()}}BKEY={k,s:S.body.enc.s};render()}catch(e){toast('Wrong passcode')}return true}
 if(a==='bLock'){if(BKEY){SCANS=null;BMK=null;BCAL=null;BKEY=null;BPW=false;render()}return true}
 if(a==='bPwOpen'){BPW=true;render();return true}
 if(a==='bPwCancel'){BPW=false;render();return true}
 if(a==='bSetPass'){const p1=$('#bnew1').value,p2=$('#bnew2').value;if(p1.length<4){toast('Use at least 4 characters');return true}if(p1!==p2){toast('Those don\'t match');return true}
  if(!(window.crypto&&crypto.subtle)){toast('Encryption isn\'t available in this browser');return true}
  const salt=crypto.getRandomValues(new Uint8Array(16));BKEY={k:await bDerive(p1,salt),s:b64(salt)};BPW=false;await saveBody();render();toast('Passcode set');return true}
 if(a==='bRmPass'){if(await ask('Remove the passcode? Scans will be stored unencrypted.','Remove',true)){BKEY=null;await saveBody();render()}return true}
 return false}
document.addEventListener('change',e=>{if(e.target.id==='bodyPdf'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';bImport(f)}});

