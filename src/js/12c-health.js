/* ---------- Health Connect sleep (native Android app only) ----------
   Reads sleep sessions that Health Connect holds (Fitbit and other apps write them there) through the
   @capgo/capacitor-health plugin, and turns each into a sleep record: keyed by the morning you woke,
   bed = when the session started, len = hours asleep (awake stages left out), src:'imported'.
   Nights entered by hand are never overwritten. S.sleep.hcl = when the last import ran.
   On the web build none of this shows: hcCard() returns '' and nothing runs. */
const hcP=()=>isNative&&NCAP.Plugins?NCAP.Plugins.Health:null;
let HCS=null,HCBUSY=false; /* HCS: {ok: Health Connect usable, why, granted} */
const hcHM=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
/* one record per wake-up morning: the longest session ending that day (naps lose to the night's sleep) */
function hcNights(samples){const out={};
 for(const x of samples||[]){const st=new Date(x.startDate),en=new Date(x.endDate);if(isNaN(st)||isNaN(en)||en<=st)continue;
  const asleep=Array.isArray(x.stages)&&x.stages.length?x.stages.filter(g=>g.stage!=='awake'&&g.stage!=='inBed').reduce((a,g)=>a+(+g.durationMinutes||0),0):(en-st)/6e4;
  if(!(asleep>=30)||asleep>960)continue;const k=dk(en),o=out[k];if(!o||asleep>o.min)out[k]={min:asleep,bed:hcHM(st),id:x.platformId||''}}
 return out}
async function hcStatus(){const P=hcP();if(!P)return null;
 try{const a=await P.isAvailable();HCS={ok:!!a.available,why:a.reason||''};
  if(HCS.ok){const s=await P.checkAuthorization({read:['sleep']});HCS.granted=(s.readAuthorized||[]).includes('sleep')}}
 catch(e){HCS={ok:false,why:String((e&&e.message)||e)}}
 return HCS}
/* auto: quiet catch-up from a little before the last import; otherwise the last `days` days */
async function hcSync(auto,days){const P=hcP();if(!P||HCBUSY||!(HCS&&HCS.ok&&HCS.granted))return 0;HCBUSY=true;
 const s=slEnsure(),now=Date.now(),from=auto&&s.hcl?Math.max(s.hcl-3*864e5,now-30*864e5):now-(days||30)*864e5;let n=0;
 try{const r=await P.readSamples({dataType:'sleep',startDate:new Date(from).toISOString(),endDate:new Date(now).toISOString(),limit:1000,ascending:true});
  const N=hcNights(r&&r.samples);
  for(const k in N){const o=s.recs[k];if(o&&o.src!=='imported'&&(o.bed||o.len))continue;
   const len=Math.round(N[k].min/60*1e4)/1e4;if(o&&o.src==='imported'&&o.bed===N[k].bed&&o.len===len)continue;
   s.recs[k]={bed:N[k].bed,len,src:'imported',at:now};n++}
  s.hcl=now;saveSleep();if(!auto)toast(n?`Imported ${n} night${n===1?'':'s'} of sleep`:'No new sleep in Health Connect');
  if(n&&V==='week')render()}
 catch(e){if(!auto)toast('Health Connect import failed: '+String((e&&e.message)||e).slice(0,80))}
 HCBUSY=false;return n}
function hcCard(){if(!hcP())return'';const s=S.sleep||{};const last=s.hcl?new Date(s.hcl).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'}):'';
 let line,btn;
 if(!HCS)line='Checking…',btn='';
 else if(!HCS.ok)line='Health Connect isn\'t available on this phone yet.',btn='<button class="btn sm" data-a="hcOpen">Open Health Connect</button>';
 else if(!HCS.granted)line='Fill in your sleep automatically from Health Connect, where Fitbit and other sleep apps save it. Nights you entered by hand are kept.',btn='<button class="btn pri sm" data-a="hcAsk">Connect</button>';
 else line=(last?'Last import '+last+'. ':'')+'New nights come in each time you open the app. Nights you entered by hand are kept.',btn=`<button class="btn sm" data-a="hcNow">Import now</button><button class="btn sm" data-a="hcOpen">Permissions</button>`;
 return `<div class="card"><div class="row"><b class="sp">Health Connect</b>${btn}</div><p class="mute" style="margin:6px 0 0;font-size:13px">${line}</p></div>`}
async function hcClick(a){if(!a.startsWith('hc'))return false;const P=hcP();if(!P)return true;
 try{
  if(a==='hcOpen'){await P.openHealthConnectSettings();return true}
  if(a==='hcAsk'){const r=await P.requestAuthorization({read:['sleep'],requestHistoryAccess:true});HCS.granted=(r.readAuthorized||[]).includes('sleep');
   if(HCS.granted)await hcSync(false,r.historyAccessAuthorized?90:30);else toast('Sleep access was not turned on');render();return true}
  if(a==='hcNow'){toast('Importing…');await hcSync(false,30);render();return true}
 }catch(e){toast('Health Connect: '+String((e&&e.message)||e).slice(0,80))}
 return true}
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

/* Native-app mark: a small green APP tag beside the channel tag in the top bar, only inside the Android app. */
if(isNative){const t=document.getElementById('devtag');if(t&&!document.getElementById('nattag')){const n=document.createElement('span');n.id='nattag';n.textContent='APP';n.title='Android app';
 n.style.cssText='margin-left:4px;padding:0 4px;border:1.5px solid #3ddc84;border-radius:4px;font-size:9px;font-weight:700;letter-spacing:.08em;color:#3ddc84;line-height:1.4;white-space:nowrap';t.after(n)}}
