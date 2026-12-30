/* ---------- persistence ---------- */
/* Mode comes from the page path, so one built file serves every link. dev = everything (personal build). alpha and beta = the shared build; isBeta is true for both and switches off the dev-only features. alpha is where new work is tried first. */
/* The native Android app (Capacitor, native/) serves the page from its own address, so it names its channel in window.SPOTTER_CH instead (native/prep.py writes it). */
const NCAP=window.Capacitor,isNative=!!(NCAP&&NCAP.isNativePlatform&&NCAP.isNativePlatform()),NCH=isNative&&['alpha','dev','beta'].includes(window.SPOTTER_CH)?window.SPOTTER_CH:'';
const CHP=NCH?'/'+NCH+'/':location.pathname;
const isAlpha=/\/alpha\//.test(CHP),isBeta=isAlpha||/\/beta\//.test(CHP);
const LSK=isAlpha?'spotter.alpha':/\/dev\//.test(CHP)?'spotter.dev':isBeta?'spotter.beta':'plates.v1';
let lt;function saveLocal(){clearTimeout(lt);lt=setTimeout(()=>{try{localStorage.setItem(LSK,JSON.stringify(S))}catch(e){}},300)}
try{const j=JSON.parse(localStorage.getItem(LSK)||'null');if(j)S=Object.assign(S,j)}catch(e){}
if(!S.pos)S.pos={sess:[],level:0,holds:[],checks:[]};migrate();
const Q={};
function put(k,data){saveLocal();if(!col)return;const e=Q[k]||(Q[k]={busy:false,has:false,d:null});e.d=data;e.has=true;if(!e.busy)flush(k)}
async function flush(k){const e=Q[k];e.busy=true;while(e.has){const d=e.d;e.has=false;try{d===null?await col.doc(k).delete():await col.doc(k).set(d)}catch(err){syncMsg=err&&err.code==='quota_exceeded'?'Cloud storage is full; saving on this device only':'Last cloud save failed; kept on this device'}}e.busy=false}
const saveMeta=()=>put('meta',{units:S.units,rest:S.rest,custom:S.custom,routines:S.routines,mv:S.mv,meso:S.meso,dismissed:S.dismissed||{},freq:S.freq||3,h9cloud:S.h9cloud||0,ob:S.ob||0,nu:S.nu||0,mode:S.mode||'',bw:S.bw||'',bwu:S.bwu||'',sex:S.sex||'',hvmap:S.hvmap||{},pal:S.pal||{},plates:S.plates||{}});
const savePos=()=>put('posture',{p:S.pos});
let at;const saveActive=()=>{saveLocal();clearTimeout(at);at=setTimeout(()=>put('active',S.active?{w:S.active}:null),700)};
(async()=>{try{
 const db=await claude.use('db'),u=await claude.use('user');const id=u&&await u.id();if(!db||!id)return;
 const c=db.collection('data/users/'+id);
 const to=setTimeout(()=>{syncMsg='Cloud sync not reachable yet; saving on this device';if(V==='stats')render()},10000);
 const snap=await c.get();clearTimeout(to);col=c;
 const got={};snap.docs.forEach(d=>{if(d.exists)got[d.id]=JSON.parse(JSON.stringify(d.data()))});
 if(got.meta){S.units=got.meta.units||'lb';S.rest=got.meta.rest??90;S.custom=got.meta.custom||[];S.routines=got.meta.routines||[];S.mv=got.meta.mv||0;if(got.meta.meso)S.meso=got.meta.meso;S.dismissed=got.meta.dismissed||S.dismissed||{};S.freq=got.meta.freq||S.freq||3;S.h9cloud=got.meta.h9cloud||0;S.ob=got.meta.ob||1;S.nu=got.meta.nu||0;if(got.meta.mode)S.mode=got.meta.mode;if(got.meta.pal)S.pal=got.meta.pal;if(got.meta.plates)S.plates=got.meta.plates;if(got.meta.bw){S.bw=got.meta.bw;S.bwu=got.meta.bwu}if(got.meta.sex)S.sex=got.meta.sex;S.hvmap=got.meta.hvmap||S.hvmap||{};const mg=migrate();if(mg||!got.meta.meso)saveMeta()}else saveMeta();
 if(got.body&&got.body.b){S.body=got.body.b;SCANS=null;BKEY=null}else if(S.body&&(S.body.enc||(S.body.scans||[]).length))put('body',{b:S.body});
 if(got.posture&&got.posture.p)S.pos=got.posture.p;else if(S.pos.sess.length||S.pos.checks.length||S.pos.holds.length||S.pos.level)savePos();
 if(got.nut&&got.nut.n)S.nut=got.nut.n;else if(S.nut)saveNut();
 if(got.sleep&&got.sleep.s)S.sleep=got.sleep.s;else if(S.sleep&&Object.keys(S.sleep.recs||{}).length)put('sleep',{s:S.sleep});
 if(got.wlog&&got.wlog.w)S.wlog=got.wlog.w;else if(S.wlog&&Object.keys(S.wlog).length)put('wlog',{w:S.wlog});
 {const nl={},mo=new Set(),loc=S.nlog||{};for(const k in got)if(k.startsWith('nl-')&&got[k].d)Object.assign(nl,got[k].d);for(const d in loc)if(!nl[d]){nl[d]=loc[d];mo.add(d)}S.nlog=nl;mo.forEach(saveNL)}
 const ids=new Set();const cloud=[];for(const k in got)if(k.startsWith('w-')&&got[k].w){cloud.push(got[k].w);ids.add(got[k].w.id)}
 for(const w of S.workouts)if(!ids.has(w.id)){cloud.push(w);put('w-'+w.id,{w})}
 S.workouts=cloud;PRDIRTY=true;if(S.mv>=9&&!S.h9cloud){S.h9=0;remapH();S.h9cloud=1;saveMeta()}
 if(got.active&&got.active.w)S.active=got.active.w;else if(S.active)put('active',{w:S.active});
 syncMsg='Synced to your Claude account';saveLocal();render();
}catch(e){syncMsg=typeof claude==='undefined'?'Saved on this device. Use Save backup file to keep a copy':'Cloud sync unavailable; saving on this device'}finally{ready=true;setTimeout(maybeOnboard,0)}})();

/* ---------- UI helpers ---------- */
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
let askRes=null;
function ask(msg,ok='OK',danger){return new Promise(r=>{askRes=r;$('#modal').innerHTML=`<div class="ov"><div class="sheet"><p style="font-size:17px;margin:4px 0 16px">${esc(msg)}</p><div class="row"><button class="btn sp" data-a="askNo">Cancel</button><button class="btn sp ${danger?'danger':'pri'}" data-a="askYes">${esc(ok)}</button></div></div></div>`})}
const closeM=()=>{$('#modal').innerHTML=''};

