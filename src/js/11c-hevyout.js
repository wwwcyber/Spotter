/* ---------- export for Hevy (Strong CSV format, the only format Hevy imports) ---------- */
let HVO={inc:false};
const hvoQ=v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const hvoP=x=>String(x).padStart(2,'0');
const hvoDate=t=>{const d=new Date(t);return `${d.getFullYear()}-${hvoP(d.getMonth()+1)}-${hvoP(d.getDate())} ${hvoP(d.getHours())}:${hvoP(d.getMinutes())}:${hvoP(d.getSeconds())}`};
const hvoDur=ms=>{const m=Math.max(1,Math.round(ms/6e4)),h=Math.floor(m/60);return h?`${h}h ${m%60}m`:`${m}m`};
const hvoSecs=v=>{v=String(v||'').trim();if(!v)return 0;const p=v.split(':').map(Number);if(p.some(isNaN))return 0;return p.reduce((a,x)=>a*60+x,0)};
function hvoList(){return S.workouts.filter(w=>(HVO.inc||!w.hv)&&w.items&&w.items.some(it=>it.sets.length)).sort((a,b)=>a.start-b.start)}
function hvoCsv(){const rev={};Object.entries(S.hvmap||{}).forEach(([h,id])=>{if(id&&!(id in rev))rev[id]=h});
 const rows=[['Date','Workout Name','Duration','Exercise Name','Set Order','Weight','Reps','Distance','Seconds','Notes','Workout Notes','RPE']];
 hvoList().forEach(w=>{const D=hvoDate(w.start),du=hvoDur((w.end||w.start)-w.start);w.items.forEach(it=>{const ex=exBy(it.ex),nm=rev[it.ex]||ex.name;let k=0;
  it.sets.forEach(s=>{if(!(s.w||s.r))return;k++;const t=ex.k==='t';rows.push([D,w.name||'Workout',du,nm,k,t?0:(n(s.w)||0),t?0:(Math.round(n(s.r))||0),t?(Math.round((n(s.r)||0)/(S.units==='kg'?1000:1609.344)*100)/100):0,t?hvoSecs(s.w):0,it.note||'',w.desc||'',s.rpe||''])})})});
 return rows.map(r=>r.map(hvoQ).join(',')).join('\n')+'\n'}
function hvoOpen(){HVO={inc:false};hvoDraw()}
function hvoDraw(){const L=hvoList(),nh=S.workouts.filter(w=>w.hv).length;$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Export for Hevy</h2>
<p style="margin:0 0 10px">Hevy only imports files from the Strong app, so this saves your workouts in Strong's CSV format.</p>
<p class="mute" style="margin:0 0 10px;font-size:14px">In Hevy: <b>Profile → Settings → Export &amp; Import Data → Import Data → Import Strong CSV</b>, then pick this file. Hevy allows <b>one import per account</b> (it can be reverted), so export everything you want in a single file. Weights are in ${S.units} and distances in ${S.units==='kg'?'km':'miles'}; set Hevy to the same units before importing. Exercises Hevy doesn't recognize become custom exercises there. Warm-up, drop and failure sets import as normal sets.</p>
${nh?`<label class="row" style="margin:0 0 10px"><span class="sp">Include the ${nh} workout${nh>1?'s':''} that came from Hevy<span class="mute" style="display:block;font-size:13px">Leave off if they're still in Hevy, or they'll be duplicated</span></span><button class="chip ${HVO.inc?'on':''}" data-a="hvoInc">${HVO.inc?'On':'Off'}</button></label>`:''}
<p style="margin:0 0 12px"><b>${L.length}</b> workout${L.length===1?'':'s'} will be exported.</p>
<div class="row"><button class="btn sp" data-a="closeM">Cancel</button><button class="btn pri sp" data-a="hvoGo" ${L.length?'':'disabled'}>Download CSV</button></div></div></div>`}
function hvoGo(){const t=hvoCsv(),d=new Date(),name=`spotter-for-hevy-${d.getFullYear()}-${hvoP(d.getMonth()+1)}-${hvoP(d.getDate())}.csv`;
 const u=URL.createObjectURL(new Blob([t],{type:'text/csv'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);closeM();toast('Hevy file downloaded')}
function hvoClick(a,b){if(a==='hvoOpen'){hvoOpen();return true}if(a==='hvoInc'){HVO.inc=!HVO.inc;hvoDraw();return true}if(a==='hvoGo'){hvoGo();return true}return false}
