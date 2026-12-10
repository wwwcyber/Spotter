/* ---------- sleep + Week page ----------
   Sleep: S.sleep={recs:{'YYYY-MM-DD':{bed:'23:15',len:7.5,src:'manual'|'imported',at}},cfg:{on,sl,b0,b1,dg}}.
   A record is keyed by the morning you woke up; bed is the bedtime the night before.
   src lets an automatic import be added later without changing the model.
   Week page: Sunday–Saturday scoreboard. Each meter: label, 7-day strip, status (ahead / on pace / behind). */
const SLD={on:1,sl:8,b0:'22:30',b1:'23:30',dg:6};
const slCfg=()=>Object.assign({},SLD,(S.sleep&&S.sleep.cfg)||{});
const slRecs=()=>(S.sleep&&S.sleep.recs)||{};
const saveSleep=()=>put('sleep',{s:S.sleep});
function slEnsure(){if(!S.sleep)S.sleep={recs:{},cfg:{}};if(!S.sleep.recs)S.sleep.recs={};if(!S.sleep.cfg)S.sleep.cfg={};return S.sleep}
/* bedtime as minutes after noon, so 22:00 → 600 and 01:00 → 780 */
const bedM=s=>{if(!s)return null;const[h,m]=s.split(':').map(Number);if(isNaN(h))return null;let t=h*60+(m||0);if(t<720)t+=1440;return t-720};
const bedHit=(s,c)=>{const t=bedM(s),a=bedM(c.b0),b=bedM(c.b1);return t!=null&&t>=a&&t<=b};
const hm=h=>{const H=Math.floor(h),M=Math.round((h-H)*60);return M?`${H}h ${M}m`:`${H}h`};
const t12=s=>{if(!s)return'';const[h,m]=s.split(':').map(Number);return `${(h%12)||12}:${String(m).padStart(2,'0')}${h<12?'am':'pm'}`};
/* the coach's read: 0 fine, 1 short, 2 very short */
function sleepFlag(){const c=slCfg();if(!c.on)return 0;const r=slRecs()[dk(Date.now())];if(!r||!(r.len>0))return 0;return r.len<5?2:(r.len<6||r.len<=c.sl-1.5)?1:0}

/* week keys, always Sunday–Saturday */
const sunOf=k=>{const[y,mo,d]=k.split('-').map(Number);return dkAdd(k,-new Date(y,mo-1,d).getDay())};
const wKeys=sun=>Array.from({length:7},(_,i)=>dkAdd(sun,i));
const DN7=['S','M','T','W','T','F','S'];
const FVD=8; /* 5 vegetable + 3 fruit servings a day */

/* status: higher is better */
const stUp=(v,pace)=>{const p=Math.round(pace);return v>p?'a':v>=p?'o':'b'};
/* lower is better (a budget): used against the allowance so far */
const stDn=(used,allow)=>used<=allow*.85&&allow>0?'a':used<=allow+1e-9?'o':'b';

/* evaluate one week. final = the week is over (pace = full target) */
function wkEval(sun,final){const c=slCfg(),keys=wKeys(sun),today=dk(Date.now()),idx=final?7:keys.indexOf(today),M=[],R=slRecs(),nl=S.nlog||{};
 const el=done=>final?7:idx+(done?1:0);
 if(wOn()){const N=Math.max(1,+S.freq||3),per=keys.map(k=>S.workouts.filter(w=>dk(w.start)===k).length),v=per.reduce((a,b)=>a+b,0);
  M.push({id:'wo',v,N,per,st:stUp(Math.min(v,N),N*el(per[idx]>0)/7)})}
 if(c.on){const len=keys.map(k=>R[k]&&R[k].len>0?R[k].len:null),hit=len.map(l=>l!=null&&l>=c.sl),h=hit.filter(Boolean).length;
  M.push({id:'sl',len,hit,v:h,st:stUp(h,c.dg*el(hit[idx])/7)});
  const bed=keys.map(k=>R[k]&&R[k].bed||null),bh=bed.map(b=>bedHit(b,c)),bv=bh.filter(Boolean).length;
  M.push({id:'bt',bed,hit:bh,v:bv,st:stUp(bv,c.dg*el(bh[idx])/7)})}
 if(nutOn()){const T=keys.map(k=>dTot(k)),tg=pTgt();
  if(tg){const hit=T.map(t=>t.p>=tg[0]),v=hit.filter(Boolean).length;M.push({id:'pr',hit,v,st:stUp(v,c.dg*el(hit[idx])/7)})}
  const fv=T.map(t=>t.v+t.u),tot=fv.reduce((a,b)=>a+b,0),W=FVD*7;M.push({id:'fv',per:fv,v:tot,W,st:stUp(Math.floor(tot),W*el(fv[idx]>=FVD)/7)});
  if(S.nut.chol){const lim=sfTgt()*sfPct()/100/9*7,used=T.reduce((a,t)=>a+t.sf,0),e=final?7:idx+1;M.push({id:'sf',v:used,lim,st:stDn(used,lim*e/7)})}
  if(!calOn()){const bs=bankState(final?keys[6]:today),e=final?7:bs.idx+1,used=bs.sp.reduce((a,b)=>a+b,0);M.push({id:'bk',v:used,B:bs.B,st:stDn(used,bs.B*e/7)})}}
 const on=M.filter(m=>m.st!=='b').length;
 const any=keys.some(k=>(nl[k]||[]).length||R[k])||S.workouts.some(w=>keys.includes(dk(w.start)));
 return{keys,idx,M,on,Y:M.length,any}}

/* weeks in a row with at most one meter behind (completed weeks only) */
function wkStreak(){const sun=sunOf(dk(Date.now()));let n=0,s=dkAdd(sun,-7);for(let i=0;i<104;i++){const E=wkEval(s,true);if(!E.any||!E.Y||E.on<E.Y-(E.Y>1?1:0))break;n++;s=dkAdd(s,-7)}
 return n}
function wkPerfects(){const sun=sunOf(dk(Date.now()));let n=0,s=dkAdd(sun,-7);for(let i=0;i<104;i++){const E=wkEval(s,true);if(!E.any)break;if(E.Y&&E.on===E.Y)n++;s=dkAdd(s,-7)}return n}

/* the little top-bar score */
function wkBadge(){const b=$('#wkb');if(!b)return;const E=wkEval(sunOf(dk(Date.now())),false);b.hidden=!E.Y;b.querySelector('b').textContent=`${E.on}/${E.Y}`;b.classList.toggle('on',V==='week')}

/* ---------- drawing ---------- */
const STL={a:['Ahead','var(--ok, #3d9e6a)'],o:['On pace','var(--acc)'],b:['Behind','var(--mute)']};
const pill=st=>`<span class="wkst wk-${st}">${STL[st][0]}</span>`;
const dayRow=(idx)=>DN7.map((d,i)=>`<text x="${20+i*40}" y="__Y__" text-anchor="middle" class="wkd${i===idx?' wkt':''}">${d}</text>`).join('');
const svg=(h,body,idx)=>`<svg viewBox="0 0 280 ${h+16}" class="wksv" preserveAspectRatio="xMidYMid meet">${body}${dayRow(idx).replace(/__Y__/g,h+13)}</svg>`;
function rowWo(m,g,idx){const N=m.N,gv=g?g.v:0,r=Math.min(14,Math.floor(120/N));let s='';
 for(let i=0;i<Math.max(N,m.v);i++){const x=r+2+i*(2*r+8),y=r+4,f=i<m.v,gh=!f&&i<gv;s+=`<circle cx="${x}" cy="${y}" r="${r}" class="${f?(i>=N?'wkbn':'wkf'):gh?'wkg':'wke'}"/><circle cx="${x}" cy="${y}" r="${r*.28}" class="wkhole"/>`}
 return `<svg viewBox="0 0 280 ${2*r+8}" class="wksv">${s}</svg>`}
function rowSl(m,g,idx,c){const H=60,mx=11,y=h=>H-Math.min(h,mx)/mx*H;let s='';
 m.len.forEach((l,i)=>{const x=20+i*40,gl=g&&g.len[i];if(gl)s+=`<rect x="${x-13}" y="${y(gl)}" width="26" height="${H-y(gl)}" rx="3" class="wkg"/>`;if(l!=null)s+=`<rect x="${x-9}" y="${y(l)}" width="18" height="${H-y(l)}" rx="3" class="${m.hit[i]?'wkf':'wkm'}"/>`});
 s+=`<line x1="0" x2="280" y1="${y(c.sl)}" y2="${y(c.sl)}" class="wkln"/><text x="278" y="${y(c.sl)-3}" text-anchor="end" class="wklb">${hm(c.sl)}</text>`;
 return svg(H,s,idx)}
function rowBt(m,g,idx,c){const H=60,lo=bedM('20:00'),hi=bedM('03:00'),y=t=>Math.max(2,Math.min(H-2,(t-lo)/(hi-lo)*H)),a=bedM(c.b0),b=bedM(c.b1);
 let s=`<rect x="0" y="${y(a)}" width="280" height="${Math.max(3,y(b)-y(a))}" class="wkwin"/><text x="278" y="${y(a)-3}" text-anchor="end" class="wklb">${t12(c.b0)}–${t12(c.b1)}</text>`;
 m.bed.forEach((t,i)=>{const x=20+i*40,gt=g&&g.bed[i];if(gt)s+=`<circle cx="${x}" cy="${y(bedM(gt))}" r="6" class="wkg"/>`;if(t)s+=`<circle cx="${x}" cy="${y(bedM(t))}" r="5" class="${m.hit[i]?'wkf':'wkmo'}"/>`});
 return svg(H,s,idx)}
function rowPr(m,g,idx){let s='';m.hit.forEach((h,i)=>{const x=20+i*40;if(!h&&g&&g.hit[i])s+=`<circle cx="${x}" cy="10" r="8" class="wkg"/>`;s+=`<circle cx="${x}" cy="10" r="6" class="${h?'wkf':'wke'}"/>`});return svg(20,s,idx)}
function rowFv(m,g){const W=m.W,v=Math.floor(m.v),gv=g?Math.floor(g.v):0,per=28,sz=8,gap=2,n=Math.max(W,v);let s='';
 for(let i=0;i<n;i++){const x=(i%per)*(sz+gap),y=Math.floor(i/per)*(sz+gap);s+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" rx="1.5" class="${i<v?(i>=W?'wkbn':'wkf'):i<gv?'wkg':'wke'}"/>`}
 const rows=Math.ceil(n/per),ly=Math.ceil(W/per)*(sz+gap)-gap/2;
 s+=`<line x1="0" x2="${per*(sz+gap)-gap}" y1="${ly}" y2="${ly}" class="wkln"/>`;
 return `<svg viewBox="0 0 280 ${rows*(sz+gap)+2}" class="wksv">${s}</svg>`}
function rowBudget(used,full,e,ghostUsed,unit){const left=Math.max(0,full-used),w=full?left/full*280:0,mk=280*(1-e/7);let s=`<rect x="0" y="4" width="280" height="14" rx="7" class="wke"/>`;
 if(ghostUsed!=null&&full)s+=`<rect x="0" y="4" width="${Math.max(0,full-ghostUsed)/full*280}" height="14" rx="7" class="wkg"/>`;
 s+=`<rect x="0" y="4" width="${w}" height="14" rx="7" class="${used>full?'wkm':'wkf'}"/><line x1="${mk}" x2="${mk}" y1="0" y2="22" class="wkpace"/>`;
 return `<svg viewBox="0 0 280 24" class="wksv">${s}</svg>`}

const LBL={wo:'Workouts',sl:'Sleep length',bt:'Bedtime',pr:'Protein',fv:'Fruits & vegetables',sf:'Saturated fat',bk:'Square bank'};
function meterHtml(m,g,E,c){let viz='',val='';const idx=E.idx,e=Math.max(1,idx+1);
 if(m.id==='wo'){viz=rowWo(m,g,idx);val=`${m.v} of ${m.N}`}
 else if(m.id==='sl'){viz=rowSl(m,g,idx,c);val=`${m.v} of ${c.dg} nights ≥ ${hm(c.sl)}`}
 else if(m.id==='bt'){viz=rowBt(m,g,idx,c);val=`${m.v} of ${c.dg} nights in the window`}
 else if(m.id==='pr'){viz=rowPr(m,g,idx);val=`${m.v} of ${c.dg} days at target`}
 else if(m.id==='fv'){viz=rowFv(m,g);val=`${r1(m.v)} of ${m.W} servings`+(m.v>m.W?` · ${r1(m.v-m.W)} bonus`:'')}
 else if(m.id==='sf'){viz=rowBudget(m.v,m.lim,e,g&&g.v,'g');val=`${r1(Math.max(0,m.lim-m.v))} g of ${Math.round(m.lim)} g left`}
 else if(m.id==='bk'){viz=rowBudget(m.v,m.B,e,g&&g.v);val=`${fmtSq(Math.max(0,m.B-m.v))} of ${fmtSq(m.B)} ${UN()} left`}
 const lb=m.id==='bk'&&wwOn()?'Points bank':LBL[m.id];
 return `<div class="wkrow"><div class="row" style="gap:8px"><b class="sp">${lb}</b>${pill(m.st)}</div><div class="mute" style="font-size:13px;margin:2px 0 6px">${val}</div>${viz}</div>`}

let SE=null; /* which morning's sleep is being edited */
function sleepCard(E,c){const today=dk(Date.now());if(!SE||SE>today)SE=today;const r=slRecs()[SE]||{};
 const days=E.keys.filter(k=>k<=today);
 return `<div class="card"><div class="row"><b class="sp">Sleep</b><span class="mute" style="font-size:13px">${SE===today?'Last night':'Night before '+DN7[E.keys.indexOf(SE)]+' '+(+SE.slice(8))}</span></div>
 <div class="chips" style="padding:8px 0 4px">${days.map(k=>{const has=slRecs()[k];return `<button class="chip ${k===SE?'on':''}" data-a="slDay" data-v="${k}">${DN7[E.keys.indexOf(k)]}${has?' ✓':''}</button>`}).join('')}</div>
 <div class="row slrow"><span class="sp">Bedtime</span><input class="f" type="time" style="width:130px" data-f="slBed" value="${r.bed||''}"></div>
 <div class="row slrow"><span class="sp">Sleep length (hours)</span><input class="f" type="number" inputmode="decimal" step="0.25" min="0" max="16" style="width:90px" data-f="slLen" value="${r.len??''}" placeholder="7.5"></div>
 ${r.bed||r.len?`<div class="row slrow"><span class="mute sp" style="font-size:13px">${r.src==='imported'?'Imported':'Entered by hand'}</span><button class="btn sm" data-a="slClear">Clear</button></div>`:''}</div>`}

function wkSettings(c){const opt=(a,v,l)=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${l}</option>`;
 return `<h2>Week settings</h2><div class="card">
 ${wOn()?`<label class="row"><span class="sp">Workouts per week</span><select class="f" style="width:auto" data-f="freq">${[1,2,3,4,5,6,7].map(v=>opt(v,S.freq||3,v)).join('')}</select></label>`:''}
 <label class="row"><span class="sp">Track sleep</span><select class="f" style="width:auto" data-f="slOn">${opt(1,c.on?1:0,'On')}${opt(0,c.on?1:0,'Off')}</select></label>
 ${c.on?`<label class="row"><span class="sp">Sleep target</span><select class="f" style="width:auto" data-f="slT">${[6,6.5,7,7.5,8,8.5,9,9.5,10].map(v=>opt(v,c.sl,hm(v))).join('')}</select></label>
 <div class="row slrow"><span class="sp">Bedtime window</span><input class="f" type="time" style="width:130px" data-f="slB0" value="${c.b0}"><span>–</span><input class="f" type="time" style="width:130px" data-f="slB1" value="${c.b1}"></div>`:''}
 <label class="row"><span class="sp">Days a week for daily goals</span><select class="f" style="width:auto" data-f="slDg">${[4,5,6,7].map(v=>opt(v,c.dg,v+' of 7')).join('')}</select></label>
 <p class="mute" style="margin:6px 0 0;font-size:13px">Daily goals are sleep length, bedtime and protein. Weeks run Sunday to Saturday and everything here resets on Sunday. "On pace" means where you'd be by now if the week's target were spread evenly across 7 days. A week keeps your streak going if no more than one meter ends it behind.</p></div>`}

function vWeek(){const c=slCfg(),today=dk(Date.now()),sun=sunOf(today),E=wkEval(sun,false),G=wkEval(dkAdd(sun,-7),true),gm={};G.M.forEach(m=>gm[m.id]=m);
 const streak=wkStreak(),perf=wkPerfects(),all=E.Y&&E.on===E.Y,fin=E.idx===6;
 const head=`<div class="card wkhead"><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><b class="wkbig">${E.on}/${E.Y}</b><span class="mute">on pace</span><span class="mute" style="margin-left:auto;font-size:13px">${bDateS(sun)} – ${bDateS(dkAdd(sun,6))}</span></div>
 <div class="wkrw">${all?`<span class="wkbadge">★ Perfect week${fin?'':' so far'}</span>`:''}<span class="wkchip">${streak} week${streak===1?'':'s'} in a row</span>${perf?`<span class="wkchip">${perf} perfect week${perf===1?'':'s'}</span>`:''}${G.any?`<span class="wkchip">Last week ${G.on}/${G.Y}</span>`:''}</div>
 ${G.any?'<p class="mute" style="margin:8px 0 0;font-size:12px">Faded marks are last week.</p>':''}</div>`;
 if(!E.Y)return head+`<div class="card"><p class="mute" style="margin:0">Turn on workouts, nutrition or sleep to see meters here.</p></div>`+wkSettings(c);
 return head+(c.on?sleepCard(E,c):'')+`<div class="card">${E.M.map(m=>meterHtml(m,gm[m.id],E,c)).join('<hr class="wkhr">')}</div>`+wkSettings(c)}
const bDateS=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});

/* ---------- events ---------- */
function wkClick(a,b){
 if(a==='slDay'){SE=b.dataset.v;render();return true}
 if(a==='slClear'){const s=slEnsure();delete s.recs[SE];saveSleep();render();toast('Cleared');return true}
 return false}
function wkField(f,t){if(!f.startsWith('sl'))return false;const s=slEnsure(),v=t.value;
 if(f==='slBed'||f==='slLen'){const k=SE||dk(Date.now()),r=Object.assign({},s.recs[k]||{});if(f==='slBed')r.bed=v||undefined;else{const x=parseFloat(v);r.len=x>0&&x<=16?x:undefined}
  if(!r.bed&&!r.len)delete s.recs[k];else{r.src='manual';r.at=Date.now();s.recs[k]=r}saveSleep();return true}
 if(f==='slOn'){s.cfg.on=+v;saveSleep();render();return true}
 if(f==='slT'){s.cfg.sl=+v;saveSleep();render();return true}
 if(f==='slB0'||f==='slB1'){if(v){s.cfg[f==='slB0'?'b0':'b1']=v;saveSleep()}return true}
 if(f==='slDg'){s.cfg.dg=+v;saveSleep();render();return true}
 return false}
/* redraw the meters once a sleep field is finished, not on every keystroke */
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(V==='week'&&f&&['slBed','slLen','slB0','slB1'].includes(f))render()});
