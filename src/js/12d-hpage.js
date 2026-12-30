/* ---------- Health page (native Android app only) ----------
   Daily and weekly views of what Health Connect holds, to stand in for Google Health. Opened from the heart pill in the
   top bar (#hpb, added only in the app). Weight stays with weigh-ins and nutrition stays on the Food tab; scores
   (sleep score, readiness, cardio load) are left for later.
   Cache: localStorage LSK+'.hc' = {d:{'YYYY-MM-DD':day},bf:days backfilled,at}. Not in cloud sync or the backup file,
   since Health Connect stays the source; it only lets the page draw at once and keeps older weeks after a short read.
   day: st steps, di meters, fl floors, hr [avg,min,max] bpm, rhr bpm, hrv ms (RMSSD), sp [avg,min] %,
        bp [[hh:mm,sys,dia]], gl {a,lo,hi,n,r:[[hh:mm,mg/dL]]} (r kept when 30 readings or fewer), mi mindful minutes,
        sl {min,bed,wake,from,stg:{dp,lt,rm,aw,as}} keyed by the wake-up morning, from the same pick as the sleep log.
   Reads: the last 8 days each time the app comes to the front (with the other Health Connect reads), 120 days the
   first time when older history is allowed (else 30), and a year on "Load a year". Floors and mindfulness have no
   Health Connect totals, so each day takes the app with the most (two apps writing the same walk would double it). */
const HPK=LSK+'.hc';let HP=null,HPV='day',HPD=null,HPW=null,HPBG=null,HPBUSY=false;
const hpLoad=()=>{if(!HP){try{HP=JSON.parse(localStorage.getItem(HPK)||'null')}catch(e){}if(!HP||!HP.d)HP={d:{},bf:0,at:0}}return HP};
const hpSave=()=>{const h=hpLoad(),cut=dkAdd(dk(Date.now()),-400);for(const k in h.d)if(k<cut)delete h.d[k];try{localStorage.setItem(HPK,JSON.stringify(h))}catch(e){}};
const hpBgP=()=>isNative&&NCAP.Plugins?NCAP.Plugins.HealthBg:null;
const hpMid=d=>{const t=new Date(d);return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
/* raw samples in 15-day chunks (a glucose sensor writes about 288 a day) */
async function hpRead(type,from,to){const P=hcP(),out=[];
 for(let a=from.getTime();a<to.getTime();a+=15*864e5){const b=Math.min(a+15*864e5,to.getTime());
  const r=await P.readSamples({dataType:type,startDate:new Date(a).toISOString(),endDate:new Date(b).toISOString(),limit:0,ascending:true});
  for(const x of (r&&r.samples)||[])out.push(x)}
 return out}
/* daily totals or averages that Health Connect works out itself (it removes double counting between apps) */
async function hpAgg(type,agg,from,to){const r=await hcP().queryAggregated({dataType:type,startDate:from.toISOString(),endDate:to.toISOString(),bucket:'day',aggregation:agg});
 const o={};for(const x of (r&&r.samples)||[])o[dk(new Date(new Date(x.startDate).getTime()+432e5))]=x;return o}
const hpTm=s=>hcHM(new Date(s));
/* per day, per app sums; keep the app with the most that day */
const hpBest=(sm,f)=>{const D={};for(const x of sm){const k=dk(new Date(x.startDate)),a=x.sourceId||'';const o=D[k]||(D[k]={});o[a]=(o[a]||0)+f(x)}
 const out={};for(const k in D)out[k]=Math.max(...Object.values(D[k]));return out};
async function hpSync(auto,days){if(!hcP()||HPBUSY||!(HCS&&HCS.ok))return;HPBUSY=true;
 try{const h=hpLoad(),now=new Date();let n=auto?8:Math.max(days||8,8);
  if(!h.bf){n=Math.max(n,HCS.hist?120:30);h.bf=n}else if(n>h.bf)h.bf=n;
  const from=hpMid(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(n-1))),k0=dk(from),D=h.d;
  const day=k=>D[k]||(D[k]={});
  const clear=f=>{for(const k in D)if(k>=k0)delete D[k][f]};
  const job=async(t,f,fn)=>{if(!hcG(t))return;try{const v=await fn();clear(f);for(const k in v)if(v[k]!=null)day(k)[f]=v[k]}catch(e){}};
  await job('steps','st',async()=>{const a=await hpAgg('steps','sum',from,now),o={};for(const k in a)o[k]=Math.round(+a[k].value||0);return o});
  await job('distance','di',async()=>{const a=await hpAgg('distance','sum',from,now),o={};for(const k in a)o[k]=Math.round(+a[k].value||0);return o});
  await job('heartRate','hr',async()=>{const a=await hpAgg('heartRate',['average','min','max'],from,now),o={};for(const k in a){const v=a[k].values||{};if(v.average)o[k]=[Math.round(v.average),Math.round(v.min||v.average),Math.round(v.max||v.average)]}return o});
  await job('restingHeartRate','rhr',async()=>{const o={};for(const x of await hpRead('restingHeartRate',from,now)){const v=+x.value;if(v>25&&v<200)o[dk(new Date(x.startDate))]=Math.round(v)}return o});
  await job('flightsClimbed','fl',async()=>{const o=hpBest(await hpRead('flightsClimbed',from,now),x=>+x.value||0);for(const k in o)o[k]=Math.round(o[k]);return o});
  await job('mindfulness','mi',async()=>{const o=hpBest(await hpRead('mindfulness',from,now),x=>+x.value||0);for(const k in o)o[k]=Math.round(o[k]);return o});
  await job('heartRateVariability','hrv',async()=>{const S0={};for(const x of await hpRead('heartRateVariability',from,now)){const v=+x.value;if(!(v>1&&v<400))continue;const k=dk(new Date(x.startDate));(S0[k]||(S0[k]=[])).push(v)}
   const o={};for(const k in S0)o[k]=Math.round(S0[k].reduce((a,b)=>a+b,0)/S0[k].length);return o});
  await job('oxygenSaturation','sp',async()=>{const S0={};for(const x of await hpRead('oxygenSaturation',from,now)){const v=+x.value;if(!(v>50&&v<=100))continue;const k=dk(new Date(x.startDate));(S0[k]||(S0[k]=[])).push(v)}
   const o={};for(const k in S0){const a=S0[k];o[k]=[r1(a.reduce((x,y)=>x+y,0)/a.length),r1(Math.min(...a))]}return o});
  await job('bloodPressure','bp',async()=>{const o={},seen={};for(const x of await hpRead('bloodPressure',from,now)){const sy=Math.round(+x.systolic||+x.value),di=Math.round(+x.diastolic);if(!(sy>50&&sy<260&&di>30&&di<160))continue;
    const k=dk(new Date(x.startDate)),t=hpTm(x.startDate),id=k+t+sy+'/'+di;if(seen[id])continue;seen[id]=1;(o[k]||(o[k]=[])).push([t,sy,di])}return o});
  await job('bloodGlucose','gl',async()=>{const S0={};for(const x of await hpRead('bloodGlucose',from,now)){const v=+x.value;if(!(v>10&&v<700))continue;const k=dk(new Date(x.startDate));(S0[k]||(S0[k]=[])).push([hpTm(x.startDate),Math.round(v)])}
   const o={};for(const k in S0){const a=S0[k],vs=a.map(x=>x[1]);o[k]=Object.assign({a:Math.round(vs.reduce((x,y)=>x+y,0)/vs.length),lo:Math.min(...vs),hi:Math.max(...vs),n:vs.length},a.length<=30?{r:a}:{})}return o});
  if(hcG('sleep')&&HCNF){for(const k in D)if(k>=HCNF)delete D[k].sl;for(const k in HCN){const x=HCN[k];day(k).sl=Object.assign({min:Math.round(x.min),bed:x.bed,wake:x.wake,from:x.from},x.stg?{stg:Object.fromEntries(Object.entries(x.stg).map(([a,b])=>[a,Math.round(b)]))}:{})}}
  for(const k in D)if(!Object.keys(D[k]).length)delete D[k];
  h.at=Date.now();hpSave()}
 finally{HPBUSY=false}}

/* background reads: a permission of its own (READ_HEALTH_DATA_IN_BACKGROUND), asked through the app's HealthBg plugin
   (native/android/.../HealthBgPlugin.java), since the health plugin can't ask for it */
async function hpBgStat(){const P=hpBgP();if(!P){HPBG=null;return null}try{const r=await P.status();HPBG=!!(r&&r.granted)}catch(e){HPBG=null}return HPBG}
async function hpBgAsk(quiet){const P=hpBgP();if(!P)return false;try{const r=await P.request();HPBG=!!(r&&r.granted);if(!quiet)toast(HPBG?'Background reads allowed':'Background reads weren\'t allowed');return HPBG}catch(e){if(!quiet)toast('Health Connect: '+String((e&&e.message)||e).slice(0,80));return false}}

/* ---------- formatting ---------- */
const hpKm=()=>S.units==='kg';
const hpDist=m=>hpKm()?`${r1(m/1e3)} km`:`${r1(m/1609.34)} mi`;
const hpDistS=m=>hpKm()?r1(m/1e3)+'':r1(m/1609.34)+'';
const hpK=v=>v>=1e4?Math.round(v/1e3)+'k':v>=1e3?r1(v/1e3)+'k':String(v);
const hpMin=m=>{const H=Math.floor(m/60),M=Math.round(m%60);return H?(M?`${H}h ${M}m`:`${H}h`):`${M}m`};
const hpDayL=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
/* time asleep for a morning: the sleep log first (it keeps nights entered by hand), then Health Connect */
const hpSl=k=>{const r=slRecs()[k],c=(hpLoad().d[k]||{}).sl;if(r&&r.len>0)return{min:r.len*60,bed:r.bed,wake:c&&c.bed===r.bed?c.wake:'',from:r.src==='imported'?r.from:'',hand:r.src!=='imported',stg:c&&c.bed===r.bed?c.stg:null};return c?Object.assign({hand:false},c):null};
/* one metric: id, label, permission, per-day value (null = none), cell text, week summary */
const avgOf=a=>{const v=a.filter(x=>x!=null);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null};
const sumOf=a=>{const v=a.filter(x=>x!=null);return v.length?v.reduce((x,y)=>x+y,0):null};
const HPM=[
 {id:'sl',lb:'Sleep',t:'sleep',v:k=>{const s=hpSl(k);return s?s.min:null},c:v=>hmS(v/60),w:a=>{const m=avgOf(a);return m==null?'':`${hm(m/60)} a night`}},
 {id:'dp',lb:'Deep sleep',t:'sleep',v:k=>{const s=hpSl(k);return s&&s.stg?s.stg.dp:null},c:v=>hpMin(v),w:a=>{const m=avgOf(a);return m==null?'':`${hpMin(m)} a night`}},
 {id:'rm',lb:'REM sleep',t:'sleep',v:k=>{const s=hpSl(k);return s&&s.stg?s.stg.rm:null},c:v=>hpMin(v),w:a=>{const m=avgOf(a);return m==null?'':`${hpMin(m)} a night`}},
 {id:'st',lb:'Steps',t:'steps',v:k=>(hpLoad().d[k]||{}).st??null,c:hpK,w:a=>{const m=avgOf(a),t=sumOf(a);return m==null?'':`${Math.round(t).toLocaleString()} · ${Math.round(m).toLocaleString()} a day`}},
 {id:'di',lb:'Distance',t:'distance',v:k=>(hpLoad().d[k]||{}).di??null,c:hpDistS,w:a=>{const t=sumOf(a),m=avgOf(a);return t==null?'':`${hpDist(t)} · ${hpDist(m)} a day`}},
 {id:'fl',lb:'Floors',t:'flightsClimbed',v:k=>(hpLoad().d[k]||{}).fl??null,c:v=>String(v),w:a=>{const t=sumOf(a),m=avgOf(a);return t==null?'':`${t} · ${r1(m)} a day`}},
 {id:'rhr',lb:'Resting heart rate',t:'restingHeartRate',v:k=>(hpLoad().d[k]||{}).rhr??null,c:v=>String(v),w:a=>{const m=avgOf(a);return m==null?'':`${Math.round(m)} bpm average`}},
 {id:'hr',lb:'Heart rate',t:'heartRate',v:k=>{const x=(hpLoad().d[k]||{}).hr;return x?x[0]:null},c:v=>String(v),w:a=>{const m=avgOf(a);return m==null?'':`${Math.round(m)} bpm average`}},
 {id:'hrv',lb:'HRV',t:'heartRateVariability',v:k=>(hpLoad().d[k]||{}).hrv??null,c:v=>String(v),w:a=>{const m=avgOf(a);return m==null?'':`${Math.round(m)} ms average`}},
 {id:'sp',lb:'Blood oxygen',t:'oxygenSaturation',v:k=>{const x=(hpLoad().d[k]||{}).sp;return x?x[0]:null},c:v=>Math.round(v)+'%',w:a=>{const m=avgOf(a);return m==null?'':`${r1(m)}% average`}},
 {id:'bp',lb:'Blood pressure',t:'bloodPressure',v:k=>{const x=(hpLoad().d[k]||{}).bp;return x&&x.length?[Math.round(avgOf(x.map(y=>y[1]))),Math.round(avgOf(x.map(y=>y[2])))]:null},c:v=>v[0]+'/'+v[1],
  w:a=>{const v=a.filter(Boolean);return v.length?`${Math.round(avgOf(v.map(x=>x[0])))}/${Math.round(avgOf(v.map(x=>x[1])))} average`:''}},
 {id:'gl',lb:'Glucose',t:'bloodGlucose',v:k=>{const x=(hpLoad().d[k]||{}).gl;return x?x.a:null},c:v=>String(v),w:a=>{const m=avgOf(a);return m==null?'':`${Math.round(m)} mg/dL average`}},
 {id:'mi',lb:'Mindfulness',t:'mindfulness',v:k=>(hpLoad().d[k]||{}).mi??null,c:v=>v+'m',w:a=>{const t=sumOf(a);return t==null?'':`${hpMin(t)} this week`}}];

/* ---------- page ---------- */
function vHealth(){const today=dk(Date.now());if(!hcP())return `<div class="card"><p class="mute" style="margin:0">The Health page reads Health Connect, so it's only in the Android app.</p></div>`;
 if(HPBG===null&&hpBgP())hpBgStat().then(()=>{if(V==='health')render()});
 const conn=HCS&&HCS.ok&&HCS.g.length;
 const tabs=`<div class="row" style="gap:6px;margin-bottom:12px">${[['day','Day'],['week','Week']].map(([v,l])=>`<button class="chip ${HPV===v?'on':''}" data-a="hpView" data-v="${v}">${l}</button>`).join('')}<span class="sp"></span>${conn?'<button class="btn sm" data-a="hcNow">Refresh</button>':''}</div>`;
 if(!conn)return tabs+hcCard()+hpPerm();
 return tabs+(HPV==='week'?hpWeek(today):hpDay(today))+hpPerm()+hcCard()}
function hpNav(lbl,a,can){return `<div class="row" style="gap:8px;margin-bottom:12px"><button class="btn sm" data-a="${a}" data-v="-1" aria-label="Earlier">‹</button><b class="sp" style="text-align:center">${lbl}</b><button class="btn sm" data-a="${a}" data-v="1" aria-label="Later" ${can?'':'disabled'}>›</button></div>`}
const hpTile=(l,v,sub)=>`<div class="tile"><span class="mute">${l}</span><span class="num">${v}</span>${sub?`<span class="mute" style="font-size:12px">${sub}</span>`:''}</div>`;
const hpNo=t=>hcG(t)?'':`<p class="mute" style="margin:6px 0 0;font-size:13px">Not allowed yet. Tap Allow below.</p>`;
function hpDay(today){const k=HPD&&HPD<=today?HPD:today,d=hpLoad().d[k]||{},out=[];
 out.push(hpNav(k===today?'Today':hpDayL(k),'hpDayN',k<today));
 /* sleep, with the stage split */
 const s=hpSl(k);let sb='';
 if(s){const g=s.stg,tot=g?g.dp+g.lt+g.rm+g.aw+g.as:0;
  sb=`<div class="tiles">${hpTile('Asleep',hpm(s.min))}${hpTile('Bedtime',s.bed?t12(s.bed):'–',s.wake?'up '+t12(s.wake):'')}</div>`;
  if(g&&tot){const P=[['dp','Deep','var(--pri)'],['lt','Light','var(--acc)'],['rm','REM','var(--ink)'],['aw','Awake','var(--line)'],['as','Asleep','var(--mute)']].filter(x=>g[x[0]]>0);
   sb+=`<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;margin-top:12px">${P.map(([f,,c])=>`<i style="flex:${g[f]};background:${c}"></i>`).join('')}</div>`+
    `<div style="margin-top:8px">${P.map(([f,l,c])=>`<div class="row" style="gap:8px;margin-top:4px;font-size:14px"><i style="width:10px;height:10px;border-radius:3px;background:${c};display:inline-block"></i><span class="sp">${l}</span><span>${hpMin(g[f])}</span><span class="mute" style="width:3em;text-align:right">${Math.round(g[f]/tot*100)}%</span></div>`).join('')}</div>`}
  else sb+=`<p class="mute" style="margin:8px 0 0;font-size:13px">${s.hand?'You entered this night by hand, so there are no stages.':(s.from?esc(hcApp(s.from)):'The app')+' saved no sleep stages for this night.'}</p>`;
  if(s.from)sb+=`<p class="mute" style="margin:6px 0 0;font-size:13px">From ${esc(hcApp(s.from))}</p>`}
 else sb=`<p class="mute" style="margin:6px 0 0">No sleep for the night before.</p>`;
 out.push(`<div class="card"><b>Sleep</b>${sb}${hpNo('sleep')}</div>`);
 /* activity */
 out.push(`<div class="card"><b>Activity</b><div class="tiles" style="margin-top:8px">${hpTile('Steps',d.st!=null?d.st.toLocaleString():'–')}${hpTile('Distance',d.di!=null?hpDist(d.di):'–')}${hpTile('Floors',d.fl!=null?d.fl:'–')}</div>${['steps','distance','flightsClimbed'].some(t=>!hcG(t))?`<p class="mute" style="margin:6px 0 0;font-size:13px">Not allowed yet: ${['steps','distance','flightsClimbed'].filter(t=>!hcG(t)).map(t=>HCNM[t]).join(', ')}</p>`:''}</div>`);
 /* heart */
 const hr=d.hr;out.push(`<div class="card"><b>Heart</b><div class="tiles" style="margin-top:8px">${hpTile('Resting',d.rhr!=null?d.rhr+' bpm':'–')}${hpTile('Average',hr?hr[0]+' bpm':'–',hr?`${hr[1]}–${hr[2]}`:'')}${hpTile('HRV',d.hrv!=null?d.hrv+' ms':'–')}</div>${['restingHeartRate','heartRate','heartRateVariability'].some(t=>!hcG(t))?`<p class="mute" style="margin:6px 0 0;font-size:13px">Not allowed yet: ${['restingHeartRate','heartRate','heartRateVariability'].filter(t=>!hcG(t)).map(t=>HCNM[t]).join(', ')}</p>`:''}</div>`);
 /* blood oxygen */
 out.push(`<div class="card"><b>Blood oxygen</b>${d.sp?`<div class="tiles" style="margin-top:8px">${hpTile('Average',d.sp[0]+'%')}${hpTile('Lowest',d.sp[1]+'%')}</div>`:'<p class="mute" style="margin:6px 0 0">No readings.</p>'}${hpNo('oxygenSaturation')}</div>`);
 /* blood pressure: every reading */
 const bp=d.bp||[];out.push(`<div class="card"><b>Blood pressure</b>${bp.length?bp.map(([t,a,b])=>`<div class="row" style="margin-top:6px"><span class="sp mute">${t12(t)}</span><b>${a}/${b}</b><span class="mute" style="margin-left:6px">mmHg</span></div>`).join(''):'<p class="mute" style="margin:6px 0 0">No readings.</p>'}${hpNo('bloodPressure')}</div>`);
 /* glucose */
 const gl=d.gl;out.push(`<div class="card"><b>Glucose</b>${gl?`<div class="tiles" style="margin-top:8px">${hpTile('Average',gl.a,'mg/dL')}${hpTile('Range',gl.lo+'–'+gl.hi)}${hpTile('Readings',gl.n)}</div>${gl.r?gl.r.map(([t,v])=>`<div class="row" style="margin-top:6px"><span class="sp mute">${t12(t)}</span><b>${v}</b><span class="mute" style="margin-left:6px">mg/dL</span></div>`).join(''):''}`:'<p class="mute" style="margin:6px 0 0">No readings.</p>'}${hpNo('bloodGlucose')}</div>`);
 /* mindfulness */
 out.push(`<div class="card"><b>Mindfulness</b><p style="margin:6px 0 0">${d.mi!=null?hpMin(d.mi):'<span class="mute">None logged.</span>'}</p>${hpNo('mindfulness')}</div>`);
 return out.join('')}
function hpWeek(today){const cur=sunOf(today),sun=HPW&&HPW<=cur?HPW:cur,keys=wKeys(sun),prev=wKeys(dkAdd(sun,-7)),idx=keys.indexOf(today);
 const head=hpNav(`${bDateS(sun)} – ${bDateS(dkAdd(sun,6))}`,'hpWkN',sun<cur);
 const dl=`<div class="wkdays">${DN7.map((d,i)=>`<div class="wkdl${i===idx?' t':''}">${d}</div>`).join('')}</div>`;
 const rows=HPM.filter(m=>hcG(m.t)).map(m=>{const v=keys.map(k=>k>today?null:m.v(k)),pv=prev.map(k=>m.v(k));
  if(v.every(x=>x==null)&&pv.every(x=>x==null))return '';
  const cl=`<div class="wkdays">${keys.map((k,i)=>`<div class="wkc ${k>today?'u':v[i]==null?'n':'m'}${k===today?' t':''}" data-a="hpDay" data-v="${k}">${k>today?'':v[i]==null?'–':m.c(v[i])}</div>`).join('')}</div>`;
  const was=m.w(pv);
  return `<div class="wkm"><div class="wkmh"><b>${m.lb}</b><span class="wkv">${m.w(v)||'–'}${was?`<br><span style="font-size:12px">last week ${was}</span>`:''}</span></div>${cl}</div>`}).join('');
 return head+`<div class="card">${dl}${rows||'<p class="mute" style="margin:10px 0 0">Nothing from Health Connect for this week.</p>'}<p class="wknote">Tap a day to see it.</p></div>`}
const hpm=m=>hm(m/60);
function hpPerm(){if(!(HCS&&HCS.ok))return'';const bgP=hpBgP(),h=hpLoad();
 const row=(l,on,a,sub)=>`<div class="row" style="margin-top:8px"><span class="sp" style="font-size:14px">${l}${sub?`<br><span class="mute" style="font-size:12px">${sub}</span>`:''}</span>${on?'<span class="mute" style="font-size:13px">Allowed</span>':`<button class="btn sm" data-a="${a}">Allow</button>`}</div>`;
 return `<div class="card"><b>Extra access</b>`+
  row('History older than 30 days',HCS.hist,'hcAsk','Lets Spotter read your past data, not just the last 30 days before you connected.')+
  (bgP?row('Background reads',HPBG,'hpBg','Lets Spotter read Health Connect while it isn\'t on screen.'):'')+
  (HCS.hist?`<div class="row" style="margin-top:8px"><span class="sp mute" style="font-size:13px">${h.bf>=365?'A year of history is loaded.':`Loaded the last ${h.bf||0} days.`}</span>${h.bf>=365?'':'<button class="btn sm" data-a="hpYear">Load a year</button>'}</div>`:'')+`</div>`}
async function hpClick(a,b){if(!a.startsWith('hp'))return false;
 if(a==='hpView'){HPV=b.dataset.v;render();return true}
 if(a==='hpDayN'){const t=dk(Date.now());HPD=dkAdd(HPD&&HPD<=t?HPD:t,+b.dataset.v);if(HPD>t)HPD=t;render();return true}
 if(a==='hpWkN'){const c=sunOf(dk(Date.now()));HPW=dkAdd(HPW&&HPW<=c?HPW:c,7*b.dataset.v);if(HPW>c)HPW=c;render();return true}
 if(a==='hpDay'){if(b.dataset.v>dk(Date.now()))return true;HPD=b.dataset.v;HPV='day';render();window.scrollTo(0,0);return true}
 if(a==='hpBg'){await hpBgAsk(false);render();return true}
 if(a==='hpYear'){toast('Loading a year…');await hcSync(false,365);render();return true}
 return true}
/* the heart pill in the top bar, before the Week pill: app only */
if(isNative&&hcP()){const w=document.getElementById('wkb');if(w&&!document.getElementById('hpb')){const n=document.createElement('button');n.id='hpb';n.className='wkb';n.dataset.a='tab';n.dataset.v='health';n.setAttribute('aria-label','Health');
 n.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
 w.before(n);const st=document.createElement('style');st.textContent='#hpb{padding:0 9px}#hpb+.wkb{margin-left:6px}#hpb~.brand{margin-left:8px!important}';document.head.appendChild(st)}}
