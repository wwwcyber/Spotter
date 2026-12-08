/* ---------- Hevy import (dev only): Hevy's "Export Workouts" CSV → Spotter history ---------- */
const HVOK=!/\/beta\//.test(location.pathname);
let HV=null;
function csvParse(t){t=t.replace(/^﻿/,'');const rows=[];let row=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);f='';if(row.length>1||row[0]!=='')rows.push(row);row=[]}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}return rows}
const HMON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function hvTime(s){s=String(s||'').trim();let m=s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);
 if(m&&HMON[m[2].toLowerCase()]!=null)return new Date(+m[3],HMON[m[2].toLowerCase()],+m[1],+m[4],+m[5]).getTime();
 m=s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);if(m)return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)).getTime();
 const d=Date.parse(s);return isFinite(d)?d:null}
const hvNorm=s=>String(s||'').toLowerCase().replace(/[–—]/g,'-').replace(/[^a-z0-9()]+/g,' ').replace(/\s+/g,' ').trim();
const HVALIAS={'cycling':'bike','stationary bike':'bike','rowing machine':'row','running':'tread','treadmill':'tread','incline bench press (dumbbell)':'inclinedb','shoulder press (dumbbell)':'dbohp','overhead press (dumbbell)':'dbohp','overhead press (barbell)':'ohp','dumbbell row':'dbrow','bent over row (dumbbell)':'dbrow','bent over row (barbell)':'bbrow','face pull':'facepull','face pull (cable)':'facepull','triceps pushdown (cable)':'pushdown','triceps rope pushdown':'pushdown','lat pulldown (machine)':'latpd','pull up (assisted)':'apullup','chin up':'chinup','push up':'pushup','bulgarian split squat (dumbbell)':'bss','hammer curl (dumbbell)':'hammer','bicep curl (cable)':'','romanian deadlift (dumbbell)':''};
function hvMatch(name){const m=(S.hvmap||{})[name];if(m!=null)return m;const k=hvNorm(name);if(HVALIAS[k])return HVALIAS[k];
 const e=exAll().find(x=>hvNorm(x.name)===k);return e?e.id:null}
function hvSuggest(name){const tk=new Set(hvNorm(name).replace(/[()]/g,' ').split(' ').filter(w=>w.length>2));let best=null,bs=0;
 exAll().forEach(e=>{const et=hvNorm(e.name).replace(/[()]/g,' ').split(' ').filter(w=>w.length>2);const hit=et.filter(w=>tk.has(w)).length,sc=hit/Math.max(tk.size,et.length);if(sc>bs){bs=sc;best=e.id}});return bs>.5?best:''}
function hvGuessM(name){const s=hvNorm(name);const R=[['calf','Calves'],['curl','Biceps'],['tricep','Triceps'],['pushdown','Triceps'],['skull','Triceps'],['lateral','Shoulders'],['raise','Shoulders'],['press','Chest'],['fly','Chest'],['bench','Chest'],['pulldown','Lats'],['pull up','Lats'],['row','Upper Back'],['shrug','Upper Back'],['face pull','Upper Back'],['deadlift','Hamstrings'],['leg curl','Hamstrings'],['squat','Quadriceps'],['lunge','Quadriceps'],['leg press','Quadriceps'],['extension','Quadriceps'],['hip','Glutes'],['glute','Glutes'],['crunch','Abs'],['plank','Abs'],['ab','Abs'],['run','Cardio'],['bike','Cardio'],['cycl','Cardio']];
 if(/leg curl/.test(s))return'Hamstrings';if(/leg extension/.test(s))return'Quadriceps';if(/shoulder press|overhead press/.test(s))return'Front Delts';for(const[k,m]of R)if(s.includes(k))return m;return'Chest'}
function hvGuessE(name){const s=hvNorm(name);return /barbell/.test(s)?'Barbell':/dumbbell/.test(s)?'Dumbbell':/cable/.test(s)?'Cable':/machine|smith/.test(s)?'Machine':/trap bar/.test(s)?'Trap bar':/bodyweight|pull up|chin up|push up|dip|plank/.test(s)?'Bodyweight':'Other'}
const hvFix=v=>{const x=Math.round(v*10)/10;return x?String(x):''};
const mmss=sec=>{sec=Math.round(sec);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
function hvRead(text){const R=csvParse(text);if(R.length<2)return'That file has no workout rows.';
 const h=R[0].map(x=>x.trim().toLowerCase()),ix=k=>h.indexOf(k),need=['title','start_time','exercise_title'];if(need.some(k=>ix(k)<0))return"That doesn't look like Hevy's workout export (no title, start_time or exercise_title column).";
 const wcol=['weight_lbs','weight_kg','weight'].find(k=>ix(k)>=0),dcol=['distance_miles','distance_km','distance_meters','distance'].find(k=>ix(k)>=0),ucol=['duration_seconds','duration'].find(k=>ix(k)>=0);
 const rows=R.slice(1).filter(r=>r.length>2).map(r=>{const g=k=>k&&ix(k)>=0?(r[ix(k)]||'').trim():'';return{title:g('title'),st:g('start_time'),et:g('end_time'),desc:g('description'),ex:g('exercise_title'),note:g('exercise_notes')||g('notes'),type:g('set_type').toLowerCase(),w:g(wcol),reps:g('reps'),dist:g(dcol),dur:g(ucol),rpe:g('rpe')}}).filter(r=>r.ex&&r.st);
 if(!rows.length)return'No sets found in that file.';
 const names={};rows.forEach(r=>{const o=names[r.ex]||(names[r.ex]={n:0,w:0,d:0});o.n++;if(n(r.w))o.w++;if(n(r.dur)||n(r.dist))o.d++});
 const un=Object.keys(names).filter(x=>hvMatch(x)==null).map(x=>{const o=names[x],sug=hvSuggest(x);return{name:x,sets:o.n,choice:sug||'new',k:o.d&&!o.w?'t':!o.w?'r':'w',m:hvGuessM(x),e:hvGuessE(x)}});
 return{rows,un,wunit:wcol==='weight_lbs'?'lb':wcol==='weight_kg'?'kg':null,dunit:dcol==='distance_miles'?'mi':dcol==='distance_km'?'km':dcol==='distance_meters'?'m':null,unit:S.units}}
function hvOpen(){$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Import from Hevy</h2><p style="margin:0 0 10px">In Hevy, go to <b>Profile → Settings → Export &amp; Import Data → Export Workouts</b> and save the CSV file. Then pick it here.</p><p class="mute" style="margin:0 0 12px;font-size:14px">Workouts already imported are skipped, so it's safe to import a newer export later.</p><label class="btn pri wide" style="cursor:pointer">Choose Hevy CSV<input type="file" accept=".csv,text/csv,text/comma-separated-values" id="hvFile" hidden></label><button class="btn wide" style="margin-top:10px" data-a="closeM">Cancel</button></div></div>`}
const hvOpts=sel=>`<option value="new" ${sel==='new'?'selected':''}>+ Create as a new exercise</option><option value="-" ${sel==='-'?'selected':''}>Skip this exercise</option><optgroup label="Spotter exercises">${exAll().slice().sort((a,b)=>a.name.localeCompare(b.name)).map(e=>`<option value="${esc(e.id)}" ${sel===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</optgroup>`;
function hvMapDraw(){const ambig=!HV.wunit;$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Match exercises</h2><p class="mute" style="margin:-4px 0 12px">${HV.un.length?`${HV.un.length} Hevy exercise${HV.un.length===1?'':'s'} didn't match Spotter's list. Pick the Spotter equivalent, create it, or skip it. Your choices are remembered for future imports.`:'Everything matched.'}</p>
 ${ambig?`<div class="row" style="margin-bottom:12px"><span class="sp">Weights in this file are in</span>${['lb','kg'].map(u=>`<button class="chip ${HV.unit===u?'on':''}" data-a="hvUnit" data-v="${u}">${u}</button>`).join('')}</div>`:''}
 <div style="display:grid;gap:10px;max-height:52vh;overflow:auto">${HV.un.map((u,i)=>`<div class="card" style="margin:0"><b>${esc(u.name)}</b><span class="mute" style="font-size:13px"> · ${u.sets} set${u.sets===1?'':'s'}</span><select class="f" data-hv="${i}" style="margin-top:8px">${hvOpts(u.choice)}</select>${u.choice==='new'?`<div class="row" style="margin-top:8px;gap:6px"><select class="f sp" style="width:0" data-hvm="${i}" aria-label="Muscle">${MUS.map(m=>`<option ${m===u.m?'selected':''}>${m}</option>`).join('')}</select><select class="f sp" style="width:0" data-hve="${i}" aria-label="Equipment">${EQ.map(x=>`<option ${x===u.e?'selected':''}>${x}</option>`).join('')}</select></div><select class="f" data-hvk="${i}" style="margin-top:6px" aria-label="Logged as">${[['w','Weight × reps'],['r','Bodyweight reps'],['t','Time and distance']].map(([v,l])=>`<option value="${v}" ${v===u.k?'selected':''}>${l}</option>`).join('')}</select>`:''}</div>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn sp" data-a="closeM">Cancel</button><button class="btn pri sp" data-a="hvGo">Import</button></div></div></div>`}
function hvConv(v,from,to){v=n(v);if(!v)return'';if(from===to||!from)return hvFix(v);return hvFix(from==='lb'?v*.45359237:v/.45359237)}
function hvDist(v,u,fallback){v=n(v);if(!v)return'';const unit=u||(fallback==='kg'?'km':'mi');return String(Math.round(unit==='mi'?v*1609.344:unit==='km'?v*1000:v))}
function hvApply(){const map=S.hvmap||(S.hvmap={});
 HV.un.forEach(u=>{if(u.choice==='new'){const ex={id:'c-'+uid(),name:u.name,m:u.m,e:u.e,k:u.k};S.custom.push(ex);map[u.name]=ex.id}else map[u.name]=u.choice});
 const T={normal:'n',warmup:'w',dropset:'d',failure:'f'},from=HV.wunit||HV.unit,have=new Set(S.workouts.map(w=>w.hv).filter(Boolean)),haveT=new Set(S.workouts.map(w=>Math.round(w.start/6e4)+'|'+w.name));
 const groups=new Map();HV.rows.forEach(r=>{const key=r.title+'|'+r.st;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)});
 let added=0,dup=0,sets=0,bad=0;const out=[];
 groups.forEach((rs,key)=>{const start=hvTime(rs[0].st);if(start==null){bad++;return}const end=hvTime(rs[0].et)||start;
  if(have.has(key)||haveT.has(Math.round(start/6e4)+'|'+rs[0].title)){dup++;return}
  const items=[];let cur=null;
  rs.forEach(r=>{const id=hvMatch(r.ex);if(!id||id==='-')return;if(!cur||cur.name!==r.ex){cur={name:r.ex,it:{ex:id,note:r.note||'',fb:null,sets:[]}};items.push(cur.it)}
   const ex=exBy(id),s={t:T[r.type]||'n'};
   if(ex.k==='t'){s.w=n(r.dur)?mmss(n(r.dur)):'';s.r=hvDist(r.dist,HV.dunit,from)}
   else{s.w=hvConv(r.w,from,S.units);s.r=r.reps?String(Math.round(n(r.reps))):(n(r.dur)?'':'')}
   if(n(r.rpe))s.rpe=n(r.rpe);if(s.w||s.r){cur.it.sets.push(s);sets++}});
  const its=items.filter(i=>i.sets.length);if(!its.length)return;
  const w={id:'hv-'+uid(),name:rs[0].title||'Workout',start,end:Math.max(end,start),items:its,prs:0,mw:null,mid:null,hv:key};if(rs[0].desc)w.desc=rs[0].desc;out.push(w);added++});
 out.forEach(w=>{S.workouts.push(w);put('w-'+w.id,{w})});saveMeta();HV=null;closeM();render();
 $('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Hevy import done</h2><p style="margin:0">${added?`Added <b>${added}</b> workout${added===1?'':'s'} (${sets} sets).`:'No new workouts to add.'}${dup?` Skipped ${dup} already in Spotter.`:''}${bad?` ${bad} had a date that couldn't be read.`:''}</p><button class="btn pri wide" style="margin-top:14px" data-a="closeM">Done</button></div></div>`}
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='hvFile'&&t.files[0]){const txt=await t.files[0].text();t.value='';const r=hvRead(txt);if(typeof r==='string'){toast(r);return}HV=r;if(!HV.un.length&&HV.wunit){hvApply();return}hvMapDraw();return}
 if(!HV)return;const i=+(t.dataset.hv??t.dataset.hvm??t.dataset.hve??t.dataset.hvk);if(!isFinite(i))return;const u=HV.un[i];
 if(t.dataset.hv!=null){u.choice=t.value;hvMapDraw()}else if(t.dataset.hvm!=null)u.m=t.value;else if(t.dataset.hve!=null)u.e=t.value;else u.k=t.value});
function hvClick(a,b){if(a==='hvOpen'){hvOpen();return true}if(a==='hvUnit'){HV.unit=b.dataset.v;hvMapDraw();return true}if(a==='hvGo'){hvApply();return true}return false}
