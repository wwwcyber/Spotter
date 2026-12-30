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
const hm=h=>{let H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0}return M?`${H}h ${M}m`:`${H}h`};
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
  if(S.nut.chol){const lim=sfTgt()*sfPct()/100/9*7,e=final?7:idx+1,used=T.reduce((a,t,i)=>a+(i<e&&keys[i]<today&&!t.n&&!t.z?lim/7:t.sf),0);M.push({id:'sf',v:used,lim,st:stDn(used,lim*e/7)})}
  if(!calOn()){const bs=bankState(final?keys[6]:today),e=final?7:bs.idx+1,used=bs.eff.slice(0,e).reduce((a,b)=>a+b,0);M.push({id:'bk',v:used,B:bs.B,sp:bs.sp,st:stDn(used,bs.B*e/7)})}}
 const on=M.filter(m=>m.st!=='b').length;
 const any=keys.some(k=>(nl[k]||[]).length||nZero(k)||R[k])||S.workouts.some(w=>keys.includes(dk(w.start)));
 return{keys,idx,M,on,Y:M.length,any}}

/* weeks in a row with at most one meter behind (completed weeks only) */
function wkStreak(){const sun=sunOf(dk(Date.now()));let n=0,s=dkAdd(sun,-7);for(let i=0;i<104;i++){const E=wkEval(s,true);if(!E.any||!E.Y||E.on<E.Y-(E.Y>1?1:0))break;n++;s=dkAdd(s,-7)}
 return n}
function wkPerfects(){const sun=sunOf(dk(Date.now()));let n=0,s=dkAdd(sun,-7);for(let i=0;i<104;i++){const E=wkEval(s,true);if(!E.any)break;if(E.Y&&E.on===E.Y)n++;s=dkAdd(s,-7)}return n}

/* the little top-bar score */
function wkBadge(){const b=$('#wkb');if(!b)return;const E=wkEval(sunOf(dk(Date.now())),false);b.hidden=!E.Y;b.querySelector('b').textContent=`${E.on}/${E.Y}`;b.classList.toggle('on',V==='week')}

/* ---------- drawing ----------
   One card per section. Every meter shares the same Sunday–Saturday row of cells, so the days line up down the page.
   Cell states: h = goal met, m = logged but missed, n = past day with nothing logged, u = still to come. t = today.
   A small dot in a cell means last week met the goal on that day. */
const STL={a:['Ahead'],o:['On pace'],b:['Behind']};
const pill=st=>`<span class="wkst wk-${st}">${STL[st][0]}</span>`;
const hmS=h=>{let H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0}return M?`${H}h${String(M).padStart(2,'0')}`:`${H}h`};
const t12s=s=>{if(!s)return'';const[h,m]=s.split(':').map(Number);return `${(h%12)||12}:${String(m).padStart(2,'0')}`};
/* cells: one entry per day {st,txt,g} */
const cells=(E,list)=>`<div class="wkdays">${list.map((c,i)=>`<div class="wkc ${i>E.idx&&E.idx>=0?'u':c.st}${i===E.idx?' t':''}">${i>E.idx&&E.idx>=0?'':c.txt}${c.g?'<span class="g"></span>':''}</div>`).join('')}</div>`;
const bar=(used,full,e)=>{const w=full?Math.min(1,used/full)*100:0,mk=e/7*100;return `<div class="wkbar"><i class="${used>full?'over':''}" style="width:${w}%"></i><s style="left:${mk}%"></s></div>`};

const LBL={wo:'Workouts',sl:'Sleep length',bt:'Bedtime',pr:'Protein',fv:'Fruits & vegetables',sf:'Saturated fat',bk:'Square bank'};
function meterHtml(m,g,E,c){const idx=E.idx,e=Math.max(1,idx+1),R=slRecs(),T=E.T;let body='',val='',was='';
 if(g&&!E.G)g=null;const gh=i=>!!(g&&g.hit&&g.hit[i]);
 if(m.id==='wo'){val=`${m.v} of ${m.N}`;body=cells(E,m.per.map((n,i)=>({st:n?'h':'n',txt:n>1?'×'+n:n?'✓':'',g:g&&g.per[i]>0})));if(g)was=`${g.v}`}
 else if(m.id==='sl'){val=`${m.v} of ${c.dg} nights ≥ ${hm(c.sl)}`;body=cells(E,m.len.map((l,i)=>({st:l==null?'n':m.hit[i]?'h':'m',txt:l==null?'–':hmS(l),g:gh(i)})));if(g)was=`${g.v}`}
 else if(m.id==='bt'){val=`${m.v} of ${c.dg} nights, ${t12(c.b0)}–${t12(c.b1)}`;body=cells(E,m.bed.map((b,i)=>({st:!b?'n':m.hit[i]?'h':'m',txt:b?t12s(b):'–',g:gh(i)})));if(g)was=`${g.v}`}
 else if(m.id==='pr'){val=`${m.v} of ${c.dg} days ≥ ${pTgt()[0]} g`;body=cells(E,T.map((t,i)=>({st:!(t.n||t.z)?'n':m.hit[i]?'h':'m',txt:t.n||t.z?Math.round(t.p)+'g':'–',g:gh(i)})));if(g)was=`${g.v}`}
 else if(m.id==='fv'){val=`${r1(m.v)} of ${m.W} servings`+(m.v>m.W?` · ${r1(m.v-m.W)} bonus`:'');body=cells(E,m.per.map((v,i)=>({st:!(T[i].n||T[i].z)?'n':v>=FVD?'h':'m',txt:T[i].n||T[i].z?r1(v):'–',g:g&&g.per[i]>=FVD})))+bar(m.v,m.W,e);if(g)was=`${r1(g.v)}`}
 else if(m.id==='sf'){const d=m.lim/7;val=`${r1(Math.max(0,m.lim-m.v))} g of ${Math.round(m.lim)} g left`;body=cells(E,T.map((t,i)=>({st:!(t.n||t.z)?'n':t.sf<=d?'h':'m',txt:t.n||t.z?r1(t.sf)+'g':'–'})))+bar(m.v,m.lim,e);if(g)was=`${r1(g.v)} g`}
 else if(m.id==='bk'){const d=m.B/7;val=`${fmtSq(Math.max(0,m.B-m.v))} of ${fmtSq(m.B)} ${UN()} left`;body=cells(E,m.sp.map((x,i)=>({st:!(T[i].n||T[i].z)?'n':x<=d?'h':'m',txt:T[i].n||T[i].z?fmtSq(x):'–'})))+bar(m.v,m.B,e);if(g)was=fmtSq(g.v)}
 const lb=m.id==='bk'&&wwOn()?'Points bank':LBL[m.id];
 return `<div class="wkm"><div class="wkmh"><b>${lb}</b>${pill(m.st)}<span class="wkv">${val}${was?`<br>last week ${was}`:''}</span></div>${body}</div>`}

let SE=null; /* which morning's sleep is being edited */
function sleepCard(E,c){const today=dk(Date.now());if(!SE||SE>today||SE<E.keys[0])SE=today;const r=slRecs()[SE]||{};
 const days=E.keys.filter(k=>k<=today),H=r.len>0?Math.floor(r.len+1/120):'',M=r.len>0?Math.round((r.len-H)*60):'';
 return `<div class="card"><div class="row"><b class="sp">Log sleep</b><span class="mute" style="font-size:13px">${SE===today?'Last night':'Night before '+new Date(SE+'T12:00').toLocaleDateString(undefined,{weekday:'short'})+' '+(+SE.slice(8))}</span></div>
 <div class="chips slday">${days.map(k=>{const has=slRecs()[k];return `<button class="chip ${k===SE?'on':''}" data-a="slDay" data-v="${k}">${DN7[E.keys.indexOf(k)]}${has?' ✓':''}</button>`}).join('')}</div>
 <div class="slgrid"><div><label for="slBed">Bedtime</label><input class="f" id="slBed" type="time" data-f="slBed" value="${r.bed||''}"></div>
 <div><span class="sll">Slept</span><div class="slhm"><input class="f" type="number" inputmode="numeric" min="0" max="16" step="1" data-f="slLenH" value="${H}" placeholder="7" aria-label="Hours slept"><span>h</span><input class="f" type="number" inputmode="numeric" min="0" max="59" step="5" data-f="slLenM" value="${M}" placeholder="30" aria-label="Minutes slept"><span>m</span></div></div></div>
 ${r.bed||r.len?`<div class="slft"><span>${r.src==='imported'?'Imported'+(r.from&&typeof hcApp==='function'?' from '+esc(hcApp(r.from)):''):'Entered by hand'}</span><button class="btn sm" data-a="slClear">Clear</button></div>`:''}${hcNightNote(SE,r.bed||r.len?r:null)}</div>`}

let WKSO=false; /* week settings open */
function wkSettings(c){const opt=(a,v,l)=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${l}</option>`;
 return `<details class="card wkset" data-wkset ${WKSO?'open':''}><summary>Week settings</summary>
 ${wOn()?`<label class="row"><span class="sp">Workouts per week</span><select class="f" style="width:auto" data-f="freq">${[1,2,3,4,5,6,7].map(v=>opt(v,S.freq||3,v)).join('')}</select></label>`:''}
 <label class="row"><span class="sp">Track sleep</span><select class="f" style="width:auto" data-f="slOn">${opt(1,c.on?1:0,'On')}${opt(0,c.on?1:0,'Off')}</select></label>
 ${c.on?`<label class="row"><span class="sp">Sleep target</span><select class="f" style="width:auto" data-f="slT">${[6,6.5,7,7.5,8,8.5,9,9.5,10].map(v=>opt(v,c.sl,hm(v))).join('')}</select></label>
 <div class="row slrow"><span class="sp">Bedtime window</span><input class="f" type="time" style="width:120px" data-f="slB0" value="${c.b0}"><span>–</span><input class="f" type="time" style="width:120px" data-f="slB1" value="${c.b1}"></div>`:''}
 <label class="row"><span class="sp">Days a week for daily goals</span><select class="f" style="width:auto" data-f="slDg">${[4,5,6,7].map(v=>opt(v,c.dg,v+' of 7')).join('')}</select></label>
 <p class="mute" style="margin:6px 0 0;font-size:13px">Daily goals are sleep length, bedtime and protein. Weeks run Sunday to Saturday and everything here resets on Sunday. "On pace" means where you'd be by now if the week's target were spread evenly across 7 days. A week keeps your streak going if no more than one meter ends it behind.</p></details>`}

function vWeek(){const c=slCfg(),today=dk(Date.now()),sun=sunOf(today),E=wkEval(sun,false),G=wkEval(dkAdd(sun,-7),true),gm={};G.M.forEach(m=>gm[m.id]=m);
 E.T=E.keys.map(k=>dTot(k));E.G=G.any;
 const streak=wkStreak(),perf=wkPerfects(),all=E.Y&&E.on===E.Y,fin=E.idx===6;
 const head=`<div class="card wkh"><div class="wkht"><b class="wkbig">${E.on}/${E.Y}</b><span class="mute">${[['a','ahead'],['o','on pace'],['b','behind']].map(([k,l])=>{const n=E.M.filter(m=>m.st===k).length;return n?n+' '+l:''}).filter(Boolean).join(' · ')}</span><span class="wkdt">${bDateS(sun)} – ${bDateS(dkAdd(sun,6))}</span></div>
 ${E.Y?`<div class="wkseg">${E.M.map(m=>`<i class="wk-${m.st}" title="${LBL[m.id]}"></i>`).join('')}</div>`:''}
 <div class="wkrw">${all?`<span class="wkbadge">★ Perfect week${fin?'':' so far'}</span>`:''}<span class="wkchip">${streak} week${streak===1?'':'s'} in a row</span>${perf?`<span class="wkchip">${perf} perfect week${perf===1?'':'s'}</span>`:''}${G.any?`<span class="wkchip">Last week ${G.on}/${G.Y}</span>`:''}</div></div>`;
 if(!E.Y)return head+`<div class="card"><p class="mute" style="margin:0">Turn on workouts, nutrition or sleep to see meters here.</p></div>`+wkSettings(c);
 const dl=`<div class="wkdays">${DN7.map((d,i)=>`<div class="wkdl${i===E.idx?' t':''}">${d}</div>`).join('')}</div>`;
 return head+(c.on?sleepCard(E,c)+hcCard():'')+`<div class="card">${dl}${E.M.map(m=>meterHtml(m,gm[m.id],E,c)).join('')}${hcRows(E)}${G.any?'<p class="wknote">A dot in a day means last week hit the goal that day.</p>':''}</div>`+wkSettings(c)}
const bDateS=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});

/* ---------- events ---------- */
function wkClick(a,b){
 if(a==='slDay'){SE=b.dataset.v;render();return true}
 if(a==='slClear'){const s=slEnsure();delete s.recs[SE];saveSleep();render();toast('Cleared');return true}
 return false}
function wkField(f,t){if(!f.startsWith('sl'))return false;const s=slEnsure(),v=t.value;
 if(f==='slBed'||f==='slLenH'||f==='slLenM'){const k=SE||dk(Date.now()),r=Object.assign({},s.recs[k]||{});if(f==='slBed')r.bed=v||undefined;else{
   /* hours and minutes are two boxes, saved as one decimal-hours number (len) so older records read the same */
   const box=t.closest('.slhm'),hv=box.querySelector('[data-f=slLenH]').value,mv=box.querySelector('[data-f=slLenM]').value,h=parseInt(hv,10),m=parseInt(mv,10);
   const x=(h>0?Math.min(h,16):0)+(m>0?Math.min(m,59)/60:0);r.len=hv===''&&mv===''?undefined:x>0&&x<=16?Math.round(x*1e4)/1e4:undefined}
  if(!r.bed&&!r.len)delete s.recs[k];else{r.src='manual';r.at=Date.now();s.recs[k]=r}saveSleep();return true}
 if(f==='slOn'){s.cfg.on=+v;saveSleep();render();return true}
 if(f==='slT'){s.cfg.sl=+v;saveSleep();render();return true}
 if(f==='slB0'||f==='slB1'){if(v){s.cfg[f==='slB0'?'b0':'b1']=v;saveSleep()}return true}
 if(f==='slDg'){s.cfg.dg=+v;saveSleep();render();return true}
 return false}
/* redraw the meters once a sleep field is finished, not on every keystroke.
   The entry boxes redraw when focus leaves all three of them, so moving from hours to minutes keeps the keyboard up. */
const SLF=['slBed','slLenH','slLenM'];
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(V==='week'&&f&&['slB0','slB1'].includes(f))render()});
document.addEventListener('focusout',e=>{const f=e.target.dataset&&e.target.dataset.f;if(V!=='week'||!SLF.includes(f))return;const n=e.relatedTarget,nf=n&&n.dataset&&n.dataset.f;if(SLF.includes(nf))return;setTimeout(()=>{if(V==='week'&&!SLF.includes(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.f))render()},0)});
document.addEventListener('toggle',e=>{if(e.target.dataset&&'wkset' in e.target.dataset)WKSO=e.target.open},true);
