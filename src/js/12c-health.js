/* ---------- Health Connect (native Android app only) ----------
   Reads from Health Connect through the @capgo/capacitor-health plugin:
   - sleep (last 30 days, or 90 on first connect): one record per wake-up morning, bed = session start, len = hours asleep (awake stages left out),
     src:'imported', from = the app that wrote it. Nights entered by hand are never overwritten; the sleep card
     shows what Health Connect has for such a night and offers to use it. S.sleep.hcl = last import.
     S.sleep.cfg.hrole = {package: 'first'|'backup'|'off'}: for each morning the night comes from a 'first' app, else a
     'backup' app (longest wins within a tier); 'off' apps are never used and their imported nights are removed.
     Default: Google Health first, every other app backup.
   - weight: fills weigh-in days that have none (the earliest reading of the day), in the app's units.
   - steps and resting heart rate: read fresh each time (HCD), shown as rows on the Week page; not stored.
   - everything else (distance, floors, heart rate, HRV, SpO2, blood pressure, glucose, mindfulness, sleep stages) is
     read by hpSync in 12d-hpage.js for the Health page.
   On the web build none of this shows: hcCard() returns '' and nothing runs. */
const hcP=()=>isNative&&NCAP.Plugins?NCAP.Plugins.Health:null;
const HCT=['sleep','weight','steps','restingHeartRate','distance','flightsClimbed','heartRate','heartRateVariability','oxygenSaturation','bloodPressure','bloodGlucose','mindfulness'];
const HCNM={sleep:'sleep',weight:'weight',steps:'steps',restingHeartRate:'resting heart rate',distance:'distance',flightsClimbed:'floors',heartRate:'heart rate',heartRateVariability:'HRV',oxygenSaturation:'blood oxygen',bloodPressure:'blood pressure',bloodGlucose:'glucose',mindfulness:'mindfulness'};
const HCAPP={'com.urbandroid.sleep':'Sleep as Android','com.google.android.apps.healthdata':'Health Connect','com.sec.android.app.shealth':'Samsung Health','com.ouraring.oura':'Oura','com.withings.wiscale2':'Withings','com.google.android.apps.adm':'Pixel','com.google.android.apps.wellbeing':'Digital Wellbeing'};
const hcIsGH=p=>/fitbit|^com\.google\.android\.apps\.(fitness|health(?!data))/i.test(p||'');
const hcRole=p=>(((S.sleep||{}).cfg||{}).hrole||{})[p]||(hcIsGH(p)?'first':'backup');
const hcApp=p=>hcIsGH(p)?'Google Health':HCAPP[p]||(p?String(p).split('.').filter(x=>!/^(com|org|net|io|app|android|apps|google|mobile)$/i.test(x)).pop()||p:'another app');
let HCS=null,HCBUSY=false,HCN={},HCNF='',HCSRC=null,HCD={st:{},rhr:{}}; /* HCS: {ok, why, g: granted types, hist: older history allowed}; HCN: what Health Connect holds per morning (from HCNF on); HCSRC: sleep nights per app */
const hcG=t=>!!(HCS&&HCS.g&&HCS.g.includes(t));
const hcHM=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
/* one record per wake-up morning: the longest session ending that day (naps lose to the night's sleep).
   src limits it to one app's sessions. Stage minutes (Health page): dp deep, lt light, rm REM, aw awake, as asleep with no stage named. */
function hcNights(samples,src){const out={};
 for(const x of samples||[]){if(src&&x.sourceId!==src)continue;const st=new Date(x.startDate),en=new Date(x.endDate);if(isNaN(st)||isNaN(en)||en<=st)continue;
  const sg=Array.isArray(x.stages)&&x.stages.length?x.stages:null,G={dp:0,lt:0,rm:0,aw:0,as:0},SM={deep:'dp',light:'lt',rem:'rm',awake:'aw',inBed:'aw',asleep:'as'};
  if(sg)for(const g of sg){const f=SM[g.stage];if(f)G[f]+=+g.durationMinutes||0}
  const asleep=sg?sg.filter(g=>g.stage!=='awake'&&g.stage!=='inBed').reduce((a,g)=>a+(+g.durationMinutes||0),0):(en-st)/6e4;
  if(!(asleep>=30)||asleep>960)continue;const k=dk(en),o=out[k];if(!o||asleep>o.min)out[k]=Object.assign({min:asleep,bed:hcHM(st),wake:hcHM(en),from:x.sourceId||''},sg?{stg:G}:{})}
 return out}
async function hcStatus(){const P=hcP();if(!P)return null;
 try{const a=await P.isAvailable();HCS={ok:!!a.available,why:a.reason||'',g:[]};
  if(HCS.ok){const s=await P.checkAuthorization({read:HCT,requestHistoryAccess:true});HCS.g=s.readAuthorized||[];HCS.hist=!!s.historyAccessAuthorized}}
 catch(e){HCS={ok:false,why:String((e&&e.message)||e),g:[]}}
 return HCS}
const hcLen=m=>Math.round(m/60*1e4)/1e4;
/* reads the last `days` days (at least 30) and returns what happened; auto runs quietly */
async function hcSleep(auto,days){const P=hcP(),s=slEnsure(),now=Date.now(),R={n:0,seen:0,kept:[],from:{}};
 const from=now-Math.max(days||30,30)*864e5;
 const r=await P.readSamples({dataType:'sleep',startDate:new Date(from).toISOString(),endDate:new Date(now).toISOString(),limit:0,ascending:true});
 const sm=(r&&r.samples)||[],byApp={},N={},T={first:2,backup:1};HCSRC={};
 for(const x of sm){const k=x.sourceId||'';(byApp[k]||(byApp[k]=[])).push(x)}
 for(const a in byApp){const A=hcNights(byApp[a],a);HCSRC[a]=Object.keys(A).length;const t=T[hcRole(a)];if(!t)continue;
  for(const k in A){const o=N[k];if(!o||t>o.t||(t===o.t&&A[k].min>o.min))N[k]=Object.assign({t},A[k])}}
 HCN=N;HCNF=dk(from);R.seen=Object.keys(N).length;R.rm=0;
 for(const k in s.recs){const o=s.recs[k];if(o.src==='imported'&&o.from&&hcRole(o.from)==='off'&&!N[k]&&o.at&&k>=dk(from)){delete s.recs[k];R.rm++}}
 for(const k in N){const o=s.recs[k],len=hcLen(N[k].min);
  if(o&&o.src!=='imported'&&(o.bed||o.len)){if(Math.abs((o.len||0)-len)>.05||o.bed!==N[k].bed)R.kept.push(k);continue}
  if(o&&o.src==='imported'&&o.bed===N[k].bed&&o.len===len&&o.from===N[k].from)continue;
  s.recs[k]={bed:N[k].bed,len,src:'imported',from:N[k].from,at:now};R.n++;R.from[N[k].from]=1}
 s.hcl=now;saveSleep();return R}
/* weight: fill days with no weigh-in, earliest reading of the day, converted to the app's units */
async function hcWeight(days){const P=hcP(),now=Date.now();
 const r=await P.readSamples({dataType:'weight',startDate:new Date(now-days*864e5).toISOString(),endDate:new Date(now).toISOString(),limit:1000,ascending:true});
 const W=S.wlog||(S.wlog={}),day={};let n=0;
 for(const x of (r&&r.samples)||[]){const kg=+x.value;if(!(kg>20&&kg<400))continue;const k=dk(new Date(x.startDate));if(!day[k])day[k]=kg}
 for(const k in day){if(W[k])continue;W[k]=S.units==='kg'?r1(day[k]):r1(day[k]*2.20462);n++}
 if(n)saveW();return n}
/* steps (daily totals, Health Connect removes double counting between apps) and resting heart rate, last 8 days */
async function hcDaily(){const P=hcP(),now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()-7);
 if(hcG('steps'))try{const r=await P.queryAggregated({dataType:'steps',startDate:t0.toISOString(),endDate:now.toISOString(),bucket:'day',aggregation:'sum'});
  HCD.st={};for(const x of (r&&r.samples)||[])HCD.st[dk(new Date(new Date(x.startDate).getTime()+432e5))]=Math.round(+x.value||0)}catch(e){}
 if(hcG('restingHeartRate'))try{const r=await P.readSamples({dataType:'restingHeartRate',startDate:t0.toISOString(),endDate:now.toISOString(),limit:500,ascending:true});
  HCD.rhr={};for(const x of (r&&r.samples)||[]){const v=+x.value;if(v>25&&v<200)HCD.rhr[dk(new Date(x.startDate))]=Math.round(v)}}catch(e){}}
const hcDay=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'short'});
function hcSay(R,w){const parts=[];
 if(R){if(R.n)parts.push(`Imported ${R.n} night${R.n===1?'':'s'} of sleep from ${Object.keys(R.from).map(hcApp).join(' and ')}`);
  else if(!R.seen)parts.push(Object.keys(HCSRC||{}).length?'Every app with sleep in Health Connect is switched off':'Health Connect has no sleep from the last 30 days');
  else if(R.kept.length)parts.push(`Kept your own entry for ${R.kept.slice(-3).map(hcDay).join(', ')}; Health Connect differs. Tap that night to compare`);
  else if(!R.rm)parts.push('Sleep is up to date');
  if(R.rm)parts.push(`Removed ${R.rm} night${R.rm===1?'':'s'} from apps you switched off`)}
 if(w)parts.push(`${w} weigh-in${w===1?'':'s'} added`);
 return parts.join('. ')}
async function hcSync(auto,days){const P=hcP();if(!P||HCBUSY||!(HCS&&HCS.ok))return 0;HCBUSY=true;let R=null,w=0;
 try{if(hcG('sleep'))R=await hcSleep(auto,days);
  if(hcG('weight'))try{w=await hcWeight(auto?10:Math.max(days||30,30))}catch(e){}
  await hcDaily();
  try{await hpSync(auto,days)}catch(e){}
  if(!auto)toast(hcSay(R,w)||'Nothing allowed yet. Tap Permissions');
  if(V==='week'||(V==='body'&&BSUB==='health')||(w&&V==='food'))render()}
 catch(e){if(!auto)toast('Health Connect import failed: '+String((e&&e.message)||e).slice(0,80))}
 HCBUSY=false;return R?R.n:0}
function hcCard(){if(!hcP())return'';const s=S.sleep||{},cfg=s.cfg||{};const last=s.hcl?new Date(s.hcl).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'}):'';
 let line,btn,extra='';
 if(!HCS)line='Checking…',btn='';
 else if(!HCS.ok)line='Health Connect isn\'t available on this phone yet.',btn='<button class="btn sm" data-a="hcOpen">Open Health Connect</button>';
 else if(!HCS.g.length)line='Fill in sleep, weigh-ins, steps and resting heart rate from Health Connect, where Sleep as Android, Google Health and other apps save them, and see heart rate, HRV, blood oxygen, blood pressure, glucose, floors, distance and mindfulness on the Health page. Nights and weigh-ins you entered by hand are kept.',btn='<button class="btn pri sm" data-a="hcAsk">Connect</button>';
 else{const miss=HCT.filter(t=>!hcG(t)),nm=HCNM;
  const apps=Object.keys(HCSRC||{}).filter(k=>HCSRC[k]);
  line=(last?'Last import '+last+'. ':'')+(hcG('sleep')&&HCSRC?(apps.length?'Sleep in the last 30 days: '+apps.map(k=>`${hcApp(k)} ${HCSRC[k]} night${HCSRC[k]===1?'':'s'}`).join(', ')+'. ':'No app has saved sleep in Health Connect in the last 30 days. '):'')+'New data comes in each time you open the app. Anything you entered by hand is kept.';
  if(apps.length)extra=`<div style="margin-top:8px">${apps.sort((x,y)=>hcIsGH(y)-hcIsGH(x)).map(k=>`<div class="row" style="gap:6px;margin-top:6px"><span class="sp" style="font-size:14px">${esc(hcApp(k))}</span>${[['first','First'],['backup','Backup'],['off','Off']].map(([v,l])=>`<button class="chip ${hcRole(k)===v?'on':''}" data-a="hcRole" data-k="${esc(k)}" data-v="${v}">${l}</button>`).join('')}</div>`).join('')}${apps.some(hcIsGH)?'':'<p class="mute" style="margin:6px 0 0;font-size:13px">Google Health hasn\'t saved any sleep in Health Connect in the last 30 days.</p>'}<p class="mute" style="margin:6px 0 0;font-size:13px">Each night comes from a First app; a Backup app fills nights the First app missed. Off is never used.</p></div>`;
  if(miss.length)extra+=`<div class="row" style="margin-top:8px"><span class="sp mute" style="font-size:13px">Not allowed yet: ${miss.map(t=>nm[t]).join(', ')}</span><button class="btn sm" data-a="hcAsk">Allow</button></div>`;
  btn=`<button class="btn sm" data-a="hcNow">Import now</button><button class="btn sm" data-a="hcOpen">Permissions</button>`}
 return `<div class="card"><div class="row"><b class="sp">Health Connect</b>${btn}</div><p class="mute" style="margin:6px 0 0;font-size:13px">${line}</p>${extra}</div>`}
/* under the sleep card: where an imported night came from, or what Health Connect has for a night entered by hand */
function hcNightNote(k,r){if(!hcP()||!hcG('sleep'))return'';const h=HCN[k];
 if(r&&r.src==='imported')return'';
 if(!h)return'';const len=hcLen(h.min);if(r&&Math.abs((r.len||0)-len)<=.05&&r.bed===h.bed)return'';
 return `<div class="row" style="margin-top:8px"><span class="sp mute" style="font-size:13px">${esc(hcApp(h.from))} has ${hm(len)}, bedtime ${t12(h.bed)}</span><button class="btn sm" data-a="hcUse" data-v="${k}">Use it</button></div>`}
async function hcClick(a,b){if(!a.startsWith('hc'))return false;const P=hcP();if(!P)return true;
 try{
  if(a==='hcOpen'){await P.openHealthConnectSettings();return true}
  if(a==='hcAsk'){const had=HCS.g.length;const r=await P.requestAuthorization({read:HCT,requestHistoryAccess:true});HCS.g=r.readAuthorized||[];HCS.hist=!!r.historyAccessAuthorized;
   if(HCS.g.length&&!had)await hpBgAsk(true);
   if(HCS.g.length>had||HCS.g.length){await hcSync(false,r.historyAccessAuthorized?90:30)}else toast('Nothing was allowed. Tap Permissions to turn items on');render();return true}
  if(a==='hcNow'){toast('Importing…');await hcSync(false,30);render();return true}
  if(a==='hcRole'){const s=slEnsure(),k=b.dataset.k,v=b.dataset.v,R=s.cfg.hrole||(s.cfg.hrole={});
   if(v==='first')for(const o of Object.keys(HCSRC||{}))if(o!==k&&hcRole(o)==='first')R[o]='backup';
   R[k]=v;saveSleep();await hcSync(false,30);render();return true}
  if(a==='hcUse'){const k=b.dataset.v,h=HCN[k];if(h){const s=slEnsure();s.recs[k]={bed:h.bed,len:hcLen(h.min),src:'imported',from:h.from,at:Date.now()};saveSleep();toast('Using '+hcApp(h.from)+"'s night");render()}return true}
 }catch(e){toast('Health Connect: '+String((e&&e.message)||e).slice(0,80))}
 return true}
/* Week page rows: steps and resting heart rate for each day, when allowed and present */
function hcRows(E){if(!hcP())return'';const row=(lb,map,fmt,val)=>{if(!E.keys.some(k=>map[k]!=null))return'';
  return `<div class="wkm"><div class="wkmh"><b>${lb}</b><span class="wkv">${val}</span></div>${cells(E,E.keys.map(k=>({st:map[k]!=null?'m':'n',txt:map[k]!=null?fmt(map[k]):'–'})))}</div>`};
 const avg=(map)=>{const v=E.keys.map(k=>map[k]).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0};
 return row('Steps',HCD.st,v=>v>=1e4?Math.round(v/1e3)+'k':r1(v/1e3)+'k',`about ${avg(HCD.st).toLocaleString()} a day`)+row('Resting heart rate',HCD.rhr,v=>v,`about ${avg(HCD.rhr)} bpm`)}
/* on start, and each time the app comes back to the front (at most every 20 minutes) */
let HCLAST=0;
async function hcTick(){if(!hcP()||Date.now()-HCLAST<12e5)return;HCLAST=Date.now();await hcStatus();await hcSync(true);if(V==='week')render()}
if(hcP()){setTimeout(hcTick,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)hcTick()})}

/* Backup in the native app: the WebView has no file download or Web Share, so write the file to the app's
   cache with @capacitor/filesystem and hand it to the Android share sheet (Drive, Files, email…). */
async function natSaveBackup(t,name){const P=NCAP.Plugins;
 try{const w=await P.Filesystem.writeFile({path:name,data:t,directory:'CACHE',encoding:'utf8'});
  await P.Share.share({title:'Spotter backup',files:[w.uri],dialogTitle:'Save Spotter backup'});return true}
 catch(e){const m=String((e&&e.message)||e);if(!/cancel/i.test(m))toast('Backup failed: '+m.slice(0,80));return false}}

/* Save to phone: Android's own save dialog (pick a folder and name), through the app's SaveFile plugin
   (native/android/.../SaveFilePlugin.java). Falls back to the share sheet if the plugin isn't there. */
async function natSavePhone(t,name){const P=NCAP.Plugins.SaveFile;if(!P)return natSaveBackup(t,name);
 try{const r=await P.save({name,data:t});return !!(r&&r.saved)}
 catch(e){toast('Backup failed: '+String((e&&e.message)||e).slice(0,80));return false}}

/* Native-app mark: a small green APP tag beside the channel tag in the top bar, only inside the Android app. */
if(isNative){const t=document.getElementById('devtag');if(t&&!document.getElementById('nattag')){const n=document.createElement('span');n.id='nattag';n.textContent='APP';n.title='Android app';
 n.style.cssText='margin-left:4px;padding:0 4px;border:1.5px solid #3ddc84;border-radius:4px;font-size:9px;font-weight:700;letter-spacing:.08em;color:#3ddc84;line-height:1.4;white-space:nowrap';t.after(n)}}
