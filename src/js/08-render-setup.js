/* ---------- render ---------- */
const pNav=()=>`<div class="chips">${[['stats','Progress'],['history','History'],['exercises','Exercises']].map(([v,l])=>`<button class="chip ${V===v?'on':''}" data-a="ptab" data-v="${v}">${l}</button>`).join('')}</div>`;
const TITLES={body:'Body',settings:'Settings',food:'Food',extras:'Extras',posture:'Posture',workout:'Workout',history:'Progress',exercises:'Progress',stats:'Progress',routine:'Routine',wk:'Workout',ex:'Exercise'};
function render(){const m=$('#main');ro.disconnect();const wk=wOn();['workout','history','exercises','stats'].forEach(v=>{const t=document.querySelector('.tab[data-v='+v+']');if(t)t.hidden=!wk});if(!wk&&['workout','history','exercises','stats','routine','wk','ex'].includes(V))V='food';
 m.innerHTML=(['stats','history','exercises'].includes(V)?pNav():'')+(V==='body'?vBody():V==='settings'?vSettings():V==='food'?vFood():V==='extras'?vExtras():V==='posture'?vPosture():V==='workout'?vWorkout():V==='history'?vHistory():V==='exercises'?vExercises():V==='stats'?vStats():V==='routine'?vRoutine():V==='wk'?vWorkoutDetail():vExDetail());
 document.documentElement.classList.toggle('pos',V==='posture');document.documentElement.classList.toggle('ext',V==='extras');document.documentElement.classList.toggle('nut',V==='food');$('#nutTab').hidden=!nutTab();$('#tabs').classList.toggle('t7',[...document.querySelectorAll('.tab')].filter(t=>!t.hidden).length>6);$('#title').textContent=V==='workout'&&S.active?'Logging':TITLES[V];
 const tv={routine:'workout',history:'stats',exercises:'stats',wk:'stats',ex:sub2==='workout'?'workout':'stats'}[V]||V;
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.v===tv));
 const f=$('#fig');if(f){ro.observe(f);drawChart()}}
function go(v,s,from){if(v==='ex'&&from==='wk')backW=sub;V=v;sub=s??null;if(v==='ex')sub2=from||null;render();window.scrollTo(0,0)}

/* ---------- finish ---------- */
async function finish(){const A=S.active;const undone=A.items.some(it=>it.sets.some(s=>!s.done&&(s.w||s.r)));
 if(!await ask(undone?'Finish? Unchecked sets will be dropped.':'Finish this workout?','Finish'))return;
 const items=A.items.map(it=>({ex:it.ex,note:it.note,fb:it.fb||null,...(it.mode==='s'?{mode:'s'}:{}),sets:it.sets.filter(s=>s.done).map(s=>({w:s.w,r:s.r,t:s.t}))})).filter(it=>it.sets.length);
 if(!items.length){if(await ask('No completed sets. Discard this workout?','Discard',true)){S.active=null;saveActive();render()}return}
 let prs=[];for(const it of items){const ex=exBy(it.ex);if(ex.k!=='w')continue;const prior=exStats(it.ex);if(!prior.length)continue;let best=Math.max(...prior.map(x=>x.best));
  for(const s of it.sets.filter(work)){const v=e1(n(s.w),n(s.r));if(v>best){best=v;s.pr=1;prs.push(ex.name+': '+sTxt('w',s))}}}
 const w={id:A.id,name:A.name||'Workout',start:A.start,end:Date.now(),items,prs:prs.length,mw:A.mw||null,mid:A.mid||null};
 S.workouts.push(w);put('w-'+w.id,{w});S.active=null;clearTimeout(at);put('active',null);restEnd=0;
 V='history';render();
 $('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Workout saved</h2><div style="display:flex;justify-content:center;margin:-4px 0 10px">${bodyMap(w.items,140)}</div><div class="tiles"><div class="tile"><span class="mute">Time</span><span class="num">${dur(w.end-w.start)}</span></div><div class="tile"><span class="mute">Volume</span><span class="num">${fmt(wVol(w))}</span></div><div class="tile"><span class="mute">Sets</span><span class="num">${items.reduce((a,i)=>a+i.sets.length,0)}</span></div></div>
 ${prs.length?`<h2 style="color:var(--acc)">New records</h2>${prs.map(p=>`<p style="margin:4px 0">${esc(p)}</p>`).join('')}`:''}${col?'':`<div class="card" style="margin-top:14px"><b>Save a backup</b><p class="mute" style="margin:4px 0 10px">Your data lives only on this phone. Save a copy to Files or iCloud Drive.</p><button class="btn pri wide" data-a="bkSave">Save backup</button></div>`}<button class="btn ${col?'pri':''} wide" style="margin-top:16px" data-a="closeM">Done</button></div></div>`}


/* ---------- backup ---------- */
const buildBackup=()=>({app:'spotter',v:2,at:Date.now(),units:S.units,rest:S.rest,custom:S.custom,routines:S.routines,workouts:S.workouts,pos:S.pos,body:S.body||null,meso:S.meso,freq:S.freq,dismissed:S.dismissed||{},ob:S.ob||0,nu:S.nu||0,mode:S.mode||'',bw:S.bw||'',bwu:S.bwu||'',nut:S.nut||null,nlog:S.nlog||{},wlog:S.wlog||{}});
async function saveBackup(){const t=JSON.stringify(buildBackup()),name='spotter-backup-'+new Date().toISOString().slice(0,10)+'.json';
 let f=null;try{f=new File([t],name,{type:'application/json'})}catch(e){}
 try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Spotter backup'});S.lastBackup=Date.now();saveLocal();toast('Backup saved');return}}catch(err){if(err&&err.name==='AbortError')return}
 const u=URL.createObjectURL(new Blob([t],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);S.lastBackup=Date.now();saveLocal();toast('Backup downloaded')}
async function restoreFrom(text){try{const j=JSON.parse(text);if(!Array.isArray(j.workouts))throw 0;
 if(!await ask('Replace routines, custom exercises and history with this backup?','Restore',true))return;
 for(const w of S.workouts)put('w-'+w.id,null);S.units=j.units||'lb';S.rest=j.rest??90;S.custom=j.custom||[];S.routines=j.routines||[];S.workouts=j.workouts;
 if(j.pos)S.pos=j.pos;if(j.body){S.body=j.body;SCANS=null;BKEY=null;put('body',{b:S.body})}if(j.meso)S.meso=j.meso;if(j.freq)S.freq=j.freq;if(j.dismissed)S.dismissed=j.dismissed;S.ob=j.ob||1;S.nu=j.nu||0;if(j.mode)S.mode=j.mode;if(j.bw){S.bw=j.bw;S.bwu=j.bwu}
 if(j.nut){S.nut=j.nut;saveNut()}if(j.wlog){S.wlog=j.wlog;put('wlog',{w:S.wlog})}if(j.nlog){const mo=new Set(Object.keys(S.nlog||{}).concat(Object.keys(j.nlog)).map(d=>d.slice(0,7)));S.nlog=j.nlog;mo.forEach(m=>saveNL(m+'-01'))}
 for(const w of S.workouts)put('w-'+w.id,{w});saveMeta();savePos();saveLocal();toast('Backup restored');render()}catch(err){toast('That backup could not be read')}}
document.addEventListener('change',async e=>{if(e.target.id==='bkFile'&&e.target.files[0]){const t=await e.target.files[0].text();e.target.value='';restoreFrom(t)}});
function bkNag(){if(col||!S.workouts.length)return'';const d=S.lastBackup?Math.floor((Date.now()-S.lastBackup)/864e5):null;if(d!==null&&d<7)return'';
 return `<div class="card" style="margin-bottom:10px"><b>${d===null?'No backup yet':'Last backup '+d+' days ago'}</b><p class="mute" style="margin:4px 0 10px">Your data is stored only on this phone.</p><button class="btn sm pri" data-a="bkSave">Save backup</button></div>`}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- first-run setup ---------- */
const RAT={bench:[.5,'u'],squat:[.5,'l'],declinedb:[.15,'u'],rdl:[.5,'l'],facepull:[.15,'u'],latraisem:[.2,'u'],ohtri:[.15,'u'],csrow:[.18,'u'],pullover:[.12,'u'],reardelt:[.15,'u'],legpress:[.9,'l'],chestpress:[.45,'u'],latpd:[.5,'u'],mshoulder:[.3,'u'],cablerow:[.45,'u'],legcurl:[.3,'l'],legext:[.35,'l'],pushdown:[.25,'u'],curl:[.08,'u'],goblet:[.25,'l'],dbbench:[.16,'u'],dbrow:[.2,'u'],dbohp:[.11,'u'],dbrdl:[.2,'l'],latraise:[.04,'u'],dbreverse:[.035,'u'],hammer:[.08,'u'],trikick:[.05,'u'],dbohtri:[.15,'u'],revlunge:[.12,'l'],stepup:[.12,'l'],inclinedb:[.13,'u'],hipthrustm:[.6,'l'],calf:[.8,'l'],slcalf:[.15,'l']};
const SEXF={m:{u:1,l:1},f:{u:.55,l:.75},na:{u:.78,l:.88}},EXPF={new:.6,some:1,adv:1.35};
const CMP=new Set(['bench','squat','declinedb','rdl','csrow','legpress','chestpress','latpd','mshoulder','cablerow','goblet','dbbench','dbrow','dbohp','dbrdl','revlunge','stepup','inclinedb','hipthrustm']);
const OBT={gym:{full:[['Full body',['legpress','chestpress','latpd','mshoulder','cablerow','legcurl','latraise','pushdown','curl']]],
 ul:[['Upper',['chestpress','latpd','mshoulder','cablerow','curl','pushdown','latraise']],['Lower',['legpress','dbrdl','legcurl','legext','hipthrustm','calf']]],
 ppl:[['Push',['chestpress','inclinedb','mshoulder','latraise','pushdown','ohtri']],['Pull',['latpd','cablerow','reardelt','facepull','curl','hammer']],['Legs',['legpress','dbrdl','legcurl','legext','hipthrustm','calf']]]},
 db:{full:[['Full body',['goblet','dbbench','dbrow','dbohp','dbrdl','latraise','curl','dbohtri']]],
 ul:[['Upper',['dbbench','dbrow','dbohp','inclinedb','latraise','curl','dbohtri']],['Lower',['goblet','dbrdl','revlunge','stepup','slcalf']]],
 ppl:[['Push',['dbbench','inclinedb','dbohp','latraise','dbohtri','trikick']],['Pull',['dbrow','csrow','pullover','dbreverse','curl','hammer']],['Legs',['goblet','dbrdl','revlunge','stepup','slcalf']]]}};
const SETHT=[['Push day',['bench','declinedb','latraisem','pushdown','squat','hipthrustm','calf','row']],['Pull day',['cablerow','latpd','curl','rdl','latraisem','facepull','calf','ghr','legpress','row']]];
const DBSUB={bench:'dbbench',latraisem:'latraise',pushdown:'dbohtri',squat:'goblet',hipthrustm:'stepup',calf:'slcalf',row:null,cablerow:'dbrow',latpd:'pullover',rdl:'dbrdl',facepull:'dbreverse',ghr:null,legpress:'revlunge'};
function obRoutines(o){if(o.seth)return SETHT.map(([nm,ids])=>[nm,[...new Set(o.eq==='db'?ids.map(x=>x in DBSUB?DBSUB[x]:x).filter(Boolean):ids)]]);const T=OBT[o.eq],d=o.days;return d<=1?T.full:d===3||d>=6?T.ppl:d===5?T.ul.concat(T.ppl):T.ul}
function obNote(o){if(o.seth)return'Alternate Push day and Pull day. Legs are split across both, so every session is full-body-ish.';const d=o.days;return d<=1?'One full-body session a week.':d===3?'Push, Pull, Legs, in order.':d===5?'Upper, Lower, then Push, Pull, Legs: most muscles get trained twice a week.':d>=6?'Push, Pull, Legs, twice through each week.':'Alternate Upper and Lower.'}
function startW(id,o){const r=RAT[id],bw=n(o.bw);if(!r||!bw)return'';const kg=o.units==='kg',st=kg?2.5:5;let w=bw*r[0]*SEXF[o.sex||'na'][r[1]]*EXPF[o.exp||'new'];w=Math.max(st,Math.round(w/st)*st);if(exBy(id).e==='Barbell')w=Math.max(w,kg?20:45);return String(w)}
function obPlan(o){const set=obRoutines(o);return set.map(([name,ids])=>({id:uid(),name,items:ids.map(id=>{const c=CMP.has(id),reps=/calf/.test(id)?15:o.goal==='strength'?(c?(o.exp==='new'?8:6):10):(c?10:12),w=startW(id,o),k=defSets(id);
 if(exBy(id).k==='t')return{ex:id,rest:0,sets:[{w:'10:00',r:'',t:'n'}]};
 return{ex:id,rest:c?(o.goal==='strength'?150:120):75,sets:Array.from({length:k},()=>({w,r:String(reps),t:'n'}))}})}))}
function obOpen(){if(OB){obDraw();return}OB={step:0,bw:'',sex:'',exp:'',goal:'muscle',days:3,eq:'gym',units:S.units};obDraw()}
function maybeOnboard(){if(!ready||OB||NB||S.mode||S.active)return;modeOpen()}
function obCheck(){const o=OB;if(o.step===0&&o.bw!==''){const b=n(o.bw),lo=o.units==='kg'?27:60,hi=o.units==='kg'?230:500;if(!(b>=lo&&b<=hi))return'Enter your body weight in '+o.units+', or clear it to skip'}
 if(o.step===1&&!o.sex)return'Pick one';if(o.step===2&&!o.exp)return'Pick one';return''}
function obDraw(){const o=OB,ch=(k,v,l)=>`<button class="chip ${String(o[k])===String(v)?'on':''}" data-a="obSet" data-k="${k}" data-v="${v}">${l}</button>`,last=o.step===5;let body='';
 if(o.step===0)body=`<h2>Welcome to Spotter</h2><p class="mute">A few quick questions to build your first routines and suggest starting weights. Takes about a minute.</p><div class="row" style="margin:12px 0"><span class="sp">Weight unit</span>${ch('units','lb','lb')}${ch('units','kg','kg')}</div><input class="f" inputmode="decimal" data-f="obbw" value="${esc(o.bw)}" placeholder="Your body weight (${o.units})"><p class="mute" style="margin:6px 0 0">Used only to size starting weights. Leave blank to skip and leave weights empty.</p>`;
 if(o.step===1)body=`<h2>Sex</h2><p class="mute">Only used to scale starting weights, since average strength differs. Pick the closest. You can change any weight afterward.</p><div class="chips">${ch('sex','m','Male')}${ch('sex','f','Female')}${ch('sex','na','Prefer not to say')}</div>`;
 if(o.step===2)body=`<h2>Training experience</h2><div class="chips" style="flex-direction:column;align-items:stretch">${ch('exp','new','Brand new, or coming back after a long break')}${ch('exp','some','Some, under a year of regular lifting')}${ch('exp','adv','A year or more of regular lifting')}</div>`;
 if(o.step===3)body=`<h2>Goal and schedule</h2><p class="mute">Main goal</p><div class="chips">${ch('goal','muscle','Build muscle')}${ch('goal','strength','Get stronger')}</div><div class="row" style="margin-top:14px"><span class="mute sp">Days per week you can train</span><button class="obseth ${o.seth?'on':''}" data-a="obSet" data-k="seth" data-v="${o.seth?'':'1'}"><span class="box"></span>Use Seth's split?</button></div><div class="chips">${[1,2,3,4,5,6].map(d=>ch('days',d,d)).join('')}</div><p class="mute" style="margin:4px 0 0">${obNote(o)}</p>`;
 if(o.step===4)body=`<h2>Where do you train?</h2><div class="chips" style="flex-direction:column;align-items:stretch">${ch('eq','gym','A gym with machines, cables and dumbbells')}${ch('eq','db','Dumbbells only (home)')}</div>`;
 if(o.step===5){const R=obPlan(o);body=`<h2>Your routines</h2><p class="mute">${obNote(o)} Starting weights are conservative guesses for about 10 reps with a few left in the tank. Machines vary, so change any weight that feels off. After your first workout the coach works from what you actually lifted.</p>${R.map(r=>`<div class="card"><b>${esc(r.name)}</b>${r.items.map(i=>`<div class="mute" style="font-size:14px;margin-top:4px">${esc(exBy(i.ex).name)} · ${exBy(i.ex).k==='t'?'10 min':i.sets.length+' × '+i.sets[0].r+(i.sets[0].w?' @ '+i.sets[0].w+' '+o.units:'')}</div>`).join('')}</div>`).join('')}`}
 $('#modal').innerHTML=`<div class="ov setup"><div class="sheet">${body}<div class="row" style="margin-top:16px">${o.step?'<button class="btn sp" data-a="obBack">Back</button>':'<button class="btn sp" data-a="obSkip">Skip setup</button>'}${last?'<button class="btn pri sp" data-a="obDone">Create routines</button>':'<button class="btn pri sp" data-a="obNext">Next</button>'}</div></div></div>`}
function obApply(){const o=OB;if(n(o.bw)){S.bw=o.bw;S.bwu=o.units;if(S.nut&&!n(S.nut.bw)){S.nut.bw=o.bw;S.nut.bwu=o.units;saveNut()}}S.routines=obPlan(o);S.units=o.units;S.freq=o.days;S.ob=1;S.nu=1;saveMeta();OB=null;closeM();V='workout';render();toast('Routines created');nAfterOb()}
if('serviceWorker' in navigator)window.addEventListener('load',()=>{try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}});

