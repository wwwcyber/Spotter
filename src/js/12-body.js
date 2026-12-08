/* ---------- body scans (DEXA) ---------- */
let SCANS=null,BKEY=null,BF=null,BPW=false;
const BFIELDS=[['wt','Weight'],['bf','Body fat','%'],['fat','Fat mass'],['lean','Lean mass'],['bmc','Bone mineral content'],['vat','Visceral fat (VAT) mass'],['bmd','Bone density, total','g/cm²'],['z','Bone density Z-score',''],['ra','Right arm lean'],['la','Left arm lean'],['rl','Right leg lean'],['ll','Left leg lean'],['tr','Trunk lean']];
function bodyInit(){if(!S.body)S.body={scans:[]};if(!S.body.enc&&!SCANS)SCANS=S.body.scans||(S.body.scans=[])}
const bLocked=()=>{bodyInit();return !!S.body.enc&&!SCANS};
const b64=a=>{let s='';new Uint8Array(a).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function bDerive(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function saveBody(){if(!SCANS)return;SCANS.sort((a,b)=>a.d<b.d?-1:1);
 if(BKEY){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},BKEY.k,new TextEncoder().encode(JSON.stringify(SCANS)));S.body={enc:{s:BKEY.s,i:b64(iv),c:b64(ct)}}}
 else S.body={scans:SCANS};put('body',{b:S.body})}
const bU=s=>s.u||'lb',b1=x=>x===''||x==null||isNaN(x)?'–':String(Math.abs(x)<10?Math.round(x*100)/100:Math.round(x*10)/10),bOK=x=>x!==''&&x!=null&&!isNaN(x);
const bDate=d=>{const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
function bDelta(a,b,k,goodDown){if(!b||!bOK(a[k])||!bOK(b[k]))return'';const d=a[k]-b[k];if(Math.abs(d)<.05)return'<span class="mute">±0</span>';const good=goodDown?d<0:d>0;return `<span style="color:${goodDown==null?'var(--mute)':good?'var(--pri)':'var(--acc)'}">${d>0?'+':'−'}${b1(Math.abs(d))}</span>`}
function bSpark(vals){const W=300,H=60,mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1,pts=vals.map((v,i)=>[6+i/(vals.length-1)*(W-12),H-8-(v-mn)/r*(H-16)]);
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true"><polyline points="${pts.map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="var(--pri)"/>`).join('')}</svg>`}
function vBody(){bodyInit();
 if(bLocked())return `<div class="card"><b>Body data is locked</b><p class="mute" style="margin:4px 0 10px">Enter your passcode to view your scans.</p><input class="f" id="bpass" type="password" autocomplete="current-password" placeholder="Passcode"><button class="btn pri wide" style="margin-top:10px" data-a="bUnlock">Unlock</button></div>`;
 const sc=SCANS.slice().sort((a,b)=>a.d<b.d?-1:1),L=sc[sc.length-1],P=sc[sc.length-2];
 const addRow=`<div class="row" style="margin:${sc.length?'4px':'0'} 0 12px"><label class="btn ${sc.length?'sm':'pri'} sp" style="cursor:pointer">Import BodySpec PDF<input type="file" accept="application/pdf,.pdf" id="bodyPdf" hidden></label><button class="btn ${sc.length?'sm':''} sp" data-a="bAdd">Enter manually</button></div>`;
 const sec=`<h2>Privacy</h2><div class="card" style="display:grid;gap:10px"><p class="mute" style="margin:0">Only the numbers are kept, never the PDF. ${col?'They save to your Claude account, which only your login can read, and to this device.':'They save on this device only, and go into your backup file.'}${BKEY?' Your passcode encrypts them on this phone before saving, so the stored copy is unreadable without it.':''}</p>
 ${BKEY?`<div class="row"><button class="btn sm" data-a="bLock">Lock now</button><button class="btn sm" data-a="bPwOpen">Change passcode</button><button class="btn sm danger" data-a="bRmPass">Remove passcode</button></div>`:'<button class="btn sm" data-a="bPwOpen" style="justify-self:start">Add a passcode</button>'}
 ${BPW?`<div style="display:grid;gap:8px"><input class="f" id="bnew1" type="password" autocomplete="new-password" placeholder="New passcode"><input class="f" id="bnew2" type="password" autocomplete="new-password" placeholder="Repeat it"><p class="mute" style="margin:0">If you forget it, the scans can't be recovered. Nobody can reset it.</p><div class="row"><button class="btn sm sp" data-a="bPwCancel">Cancel</button><button class="btn sm pri sp" data-a="bSetPass">Save passcode</button></div></div>`:''}</div>`;
 if(!L)return `<div class="card"><b>Add your first scan</b><p class="mute" style="margin:4px 0 12px">Import a BodySpec PDF report and the numbers are read on this phone, or type them in from any DEXA (dual-energy X-ray absorptiometry) report.</p>${addRow}</div>`+sec;
 const u=bU(L),tile=(l,v,un,dl)=>`<div class="tile"><span class="mute">${l}</span><span class="num">${v}</span><span class="mute">${un}${dl?' · '+dl:''}</span></div>`;
 const trend=(k,l,un,down)=>{const v=sc.filter(s=>bOK(s[k]));if(v.length<2)return'';const a=v[0],z=v[v.length-1];return `<div class="btr"><div class="row" style="font-size:14px"><span class="sp">${l}</span><b>${b1(z[k])} ${un}</b><span class="mute" style="font-size:13px">since ${bDate(a.d)}: ${bDelta(z,a,k,down)}</span></div>${bSpark(v.map(s=>+s[k]))}</div>`};
 const bal=(r,l,name)=>{if(!bOK(L[r])||!bOK(L[l]))return'';const R=+L[r],Lf=+L[l],d=(R-Lf)/((R+Lf)/2)*100;return `<div class="row btr" style="font-size:15px"><span class="sp">${name}</span><span>R ${b1(R)} · L ${b1(Lf)} ${u}</span><b style="min-width:62px;text-align:right">${Math.abs(d)<.5?'even':(d>0?'R':'L')+' +'+b1(Math.abs(d))+'%'}</b></div>`};
 const tr=[trend('bf','Body fat','%',1),trend('lean','Lean mass',u,0),trend('fat','Fat mass',u,1),trend('vat','Visceral fat',u,1),trend('wt','Weight',u,null)].join('');
 return `<p class="mute" style="margin:0 0 8px">Latest scan · ${bDate(L.d)}${P?' · changes since '+bDate(P.d):''}</p>
 <div class="tiles">${tile('Body fat',b1(L.bf),'%',bDelta(L,P,'bf',1))}${tile('Lean mass',b1(L.lean),u,bDelta(L,P,'lean',0))}${tile('Fat mass',b1(L.fat),u,bDelta(L,P,'fat',1))}${bOK(L.vat)?tile('Visceral fat',b1(L.vat),u,bDelta(L,P,'vat',1)):''}${tile('Weight',b1(L.wt),u,'')}${bOK(L.bmd)?tile('Bone density',esc(L.bmd),'g/cm²',bOK(L.z)?'Z '+esc(L.z):''):''}</div>
 ${addRow}
 ${tr?`<h2>Trends</h2><div class="card bgr">${tr}</div>`:''}
 ${bOK(L.ra)||bOK(L.rl)?`<h2>Left and right</h2><div class="card bgr">${bal('ra','la','Arms')}${bal('rl','ll','Legs')}<p class="mute" style="margin:8px 0 0">Lean mass by side on your latest scan. Watch whether the gap shrinks or grows between scans.</p></div>`:''}
 <h2>Scans</h2><div class="card bgr">${sc.slice().reverse().map(s=>`<div class="row btr"><span class="sp">${bDate(s.d)}<span class="mute" style="display:block;font-size:13px">${b1(s.bf)}% fat · ${b1(s.lean)} ${bU(s)} lean${s.part?' · summary only':''}</span></span><button class="btn sm" data-a="bEdit" data-id="${s.id}">Edit</button></div>`).join('')}</div>`+sec}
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
 for(let i=1;i<=doc.numPages;i++){const c=await(await doc.getPage(i)).getTextContent();t+=c.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('')+'\n'}return t}
const mdy=s=>{const[m,d,y]=s.split('/');return y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')};
function parseDexa(raw){const t=raw.replace(/\s+/g,' '),N='(\\d+(?:\\.\\d+)?)',hist=[],seen=new Set();let m;
 const re=new RegExp('(\\d{1,2}/\\d{1,2}/\\d{4}) '+N+' ?% '+N+' '+N+' '+N+' '+N,'g');
 while((m=re.exec(t))){if(seen.has(m[1]))continue;seen.add(m[1]);hist.push({d:mdy(m[1]),bf:+m[2],wt:+m[3],fat:+m[4],lean:+m[5],bmc:+m[6],u:'lb'})}
 const reg=nm=>{const r=new RegExp(nm+' '+N+' ?% '+N+' '+N+' '+N,'i').exec(t);return r?+r[4]:''};
 const x={ra:reg('Right Arm'),la:reg('Left Arm'),rl:reg('Right Leg'),ll:reg('Left Leg'),tr:reg('Trunk')};
 const vi=t.search(/VAT|Visceral/i),vat={};if(vi>=0){const vr=/(\d{1,2}\/\d{1,2}\/\d{4}) (\d+\.\d+) (\d+\.\d+)(?! ?%)/g,seg=t.slice(vi);let v;while((v=vr.exec(seg))){const d=mdy(v[1]);if(!(d in vat))vat[d]=+v[2]}}
 const b=/Total (\d\.\d{3}) (-?\d+(?:\.\d)?|-) (-?\d+(?:\.\d)?|-)/.exec(t);if(b){x.bmd=+b[1];x.z=b[3]==='-'?'':+b[3]}
 hist.forEach(h=>{if(h.d in vat)h.vat=vat[h.d]});return{hist,x}}
async function bImport(file){toast('Reading the report…');let txt;try{txt=await pdfText(file)}catch(e){bfOpen({},'That PDF couldn\'t be read here. Enter the numbers from the report.');return}
 const r=parseDexa(txt);if(!r.hist.length){bfOpen({},'No BodySpec summary table was found in that PDF. Enter the numbers from the report.');return}
 const h=r.hist.slice().sort((a,b)=>a.d<b.d?-1:1),last=h[h.length-1],ex=SCANS.find(s=>s.d===last.d);
 bfOpen(Object.assign({},ex||{},last,r.x,ex?{id:ex.id}:{}),`Read from the report. Check the numbers against it before saving.${h.length>1?` It also lists ${h.length-1} earlier scan${h.length>2?'s':''}, which will be added with their summary numbers.`:''}`);BF.extra=h.slice(0,-1)}
async function bodyClick(a,b){
 if(a==='bAdd'){bfOpen();return true}
 if(a==='bEdit'){bfOpen(JSON.parse(JSON.stringify(SCANS.find(s=>s.id===b.dataset.id))));return true}
 if(a==='bfUnit'){bfRead();BF.s.u=b.dataset.v;bfDraw();return true}
 if(a==='bfCancel'){BF=null;closeM();return true}
 if(a==='bfSave'){const s=bfRead();if(!/^\d{4}-\d{2}-\d{2}$/.test(s.d)){toast('Pick the scan date');return true}
  BF.extra.forEach(e=>{if(!SCANS.some(y=>y.d===e.d))SCANS.push(Object.assign({id:uid(),part:1},e))});
  const k=SCANS.findIndex(y=>y.id===s.id||y.d===s.d);if(k<0)SCANS.push(s);else SCANS[k]=Object.assign({},s,{id:SCANS[k].id});
  const sv=SCANS.find(y=>y.d===s.d);if(sv)delete sv.part;
  await saveBody();BF=null;closeM();render();toast('Scan saved');return true}
 if(a==='bDel'){const id=BF.s.id;if(await ask('Delete this scan?','Delete',true)){SCANS=SCANS.filter(x=>x.id!==id);await saveBody();BF=null;render()}else bfDraw();return true}
 if(a==='bUnlock'){const p=$('#bpass').value;if(!p)return true;try{const salt=ub64(S.body.enc.s),k=await bDerive(p,salt),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(S.body.enc.i)},k,ub64(S.body.enc.c));SCANS=JSON.parse(new TextDecoder().decode(pt));BKEY={k,s:S.body.enc.s};render()}catch(e){toast('Wrong passcode')}return true}
 if(a==='bLock'){if(BKEY){SCANS=null;BKEY=null;BPW=false;render()}return true}
 if(a==='bPwOpen'){BPW=true;render();return true}
 if(a==='bPwCancel'){BPW=false;render();return true}
 if(a==='bSetPass'){const p1=$('#bnew1').value,p2=$('#bnew2').value;if(p1.length<4){toast('Use at least 4 characters');return true}if(p1!==p2){toast('Those don\'t match');return true}
  if(!(window.crypto&&crypto.subtle)){toast('Encryption isn\'t available in this browser');return true}
  const salt=crypto.getRandomValues(new Uint8Array(16));BKEY={k:await bDerive(p1,salt),s:b64(salt)};BPW=false;await saveBody();render();toast('Passcode set');return true}
 if(a==='bRmPass'){if(await ask('Remove the passcode? Scans will be stored unencrypted.','Remove',true)){BKEY=null;await saveBody();render()}return true}
 return false}
document.addEventListener('change',e=>{if(e.target.id==='bodyPdf'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';bImport(f)}});

