const MUS=['Chest','Shoulders','Front Delts','Triceps','Biceps','Upper Back','Lats','Lower Back','Glutes','Quadriceps','Hamstrings','Adductors','Calves','Abs','Forearms','Cardio'];
const EQ=['Barbell','Dumbbell','Machine','Cable','Trap bar','Bodyweight','Other'];
const EX=[
['bench','Bench Press (Barbell)','Chest','Barbell'],['dbbench','Bench Press (Dumbbell)','Chest','Dumbbell'],['incbench','Incline Bench Press (Barbell)','Chest','Barbell'],['inclinedb','Incline Bench Press (Dumbbell)','Chest','Dumbbell'],['declinedb','Decline Bench Press (Dumbbell)','Chest','Dumbbell'],['fly','Chest Fly (Machine)','Chest','Machine'],['chestpress','Chest Press (Machine)','Chest','Machine'],['cablefly','Cable Fly Crossovers','Chest','Cable'],['pushup','Push Up','Chest','Bodyweight','r'],['dip','Chest Dip','Chest','Bodyweight','r'],
['latraisem','Lateral Raise (Machine)','Shoulders','Machine'],['latraise','Lateral Raise (Dumbbell)','Shoulders','Dumbbell'],['cablelat','Lateral Raise (Cable)','Shoulders','Cable'],['facepull','Face Pull','Upper Back','Cable'],['ohp','Overhead Press (Barbell)','Front Delts','Barbell'],['dbohp','Shoulder Press (Dumbbell)','Front Delts','Dumbbell'],['reardelt','Rear Delt Reverse Fly (Machine)','Upper Back','Machine'],
['pushdown','Triceps Pushdown','Triceps','Cable'],['skull','Skullcrusher (Barbell)','Triceps','Barbell'],['ohtri','Overhead Triceps Extension (Cable)','Triceps','Cable'],
['curl','Bicep Curl (Dumbbell)','Biceps','Dumbbell'],['bbcurl','Bicep Curl (Barbell)','Biceps','Barbell'],['hammer','Hammer Curl (Dumbbell)','Biceps','Dumbbell'],['preacher','Preacher Curl (Machine)','Biceps','Machine'],
['cablerow','Seated Cable Row - V Grip (Cable)','Upper Back','Cable'],['bbrow','Bent Over Row (Barbell)','Upper Back','Barbell'],['dbrow','Dumbbell Row','Upper Back','Dumbbell'],['tbar','T Bar Row','Upper Back','Machine'],['shrug','Shrug (Dumbbell)','Upper Back','Dumbbell'],
['latpd','Lat Pulldown (Cable)','Lats','Cable'],['pullup','Pull Up','Lats','Bodyweight','r'],
['deadlift','Deadlift (Barbell)','Lower Back','Barbell'],['backext','Back Extension','Lower Back','Bodyweight','r'],
['trapdl','Deadlift (Trap bar)','Glutes','Trap bar'],['hipthrustm','Hip Thrust (Machine)','Glutes','Machine'],['hipthrust','Hip Thrust (Barbell)','Glutes','Barbell'],['revhyper','Reverse Hyperextension','Glutes','Machine'],
['rdl','Romanian Deadlift (Barbell)','Hamstrings','Barbell'],['traprdl','Romanian Deadlift (Trap bar)','Hamstrings','Trap bar'],['legcurl','Seated Leg Curl (Machine)','Hamstrings','Machine'],['ghr','Glute Ham Raise','Hamstrings','Bodyweight','r'],['nordic','Nordic Hamstring Curl','Hamstrings','Bodyweight','r'],
['squat','Squat (Barbell)','Quadriceps','Barbell'],['legpress','Leg Press (Machine)','Quadriceps','Machine'],['hack','Hack Squat (Machine)','Quadriceps','Machine'],['legext','Leg Extension (Machine)','Quadriceps','Machine'],['lunge','Walking Lunge (Dumbbell)','Quadriceps','Dumbbell'],['bss','Bulgarian Split Squat','Quadriceps','Dumbbell'],
['calf','Standing Calf Raise (Machine)','Calves','Machine'],['seatcalf','Seated Calf Raise (Machine)','Calves','Machine'],
['plank','Plank','Abs','Bodyweight','t'],['crunch','Cable Crunch','Abs','Cable'],['hlr','Hanging Leg Raise','Abs','Bodyweight','r'],
['row','Rowing Machine','Cardio','Machine','t'],['bike','Stationary Bike','Cardio','Machine','t'],['tread','Treadmill','Cardio','Machine','t'],
['smithbench','Bench Press (Smith Machine)','Chest','Machine'],['inclinepress','Incline Chest Press (Machine)','Chest','Machine'],['dbfly','Chest Fly (Dumbbell)','Chest','Dumbbell'],['pullover','Pullover (Dumbbell)','Lats','Dumbbell'],
['arnold','Arnold Press (Dumbbell)','Front Delts','Dumbbell'],['mshoulder','Shoulder Press (Machine)','Front Delts','Machine'],['pushpress','Push Press','Front Delts','Barbell'],['uprow','Upright Row (Cable)','Shoulders','Cable'],['frontraise','Front Raise (Dumbbell)','Front Delts','Dumbbell'],['dbreverse','Reverse Fly (Dumbbell)','Upper Back','Dumbbell'],
['pendlay','Pendlay Row (Barbell)','Upper Back','Barbell'],['mrow','Seated Row (Machine)','Upper Back','Machine'],['csrow','Chest-Supported Row (Dumbbell)','Upper Back','Dumbbell'],['invrow','Inverted Row','Upper Back','Bodyweight','r'],['bbshrug','Shrug (Barbell)','Upper Back','Barbell'],
['chinup','Chin Up','Lats','Bodyweight','r'],['apullup','Assisted Pull Up (Machine)','Lats','Machine'],['sapd','Straight-Arm Pulldown (Cable)','Lats','Cable'],['salpd','Single-Arm Lat Pulldown (Cable)','Lats','Cable'],
['rackpull','Rack Pull','Lower Back','Barbell'],['goodmorning','Good Morning (Barbell)','Lower Back','Barbell'],['sumodl','Sumo Deadlift','Glutes','Barbell'],['sldl','Stiff-Leg Deadlift (Barbell)','Hamstrings','Barbell'],['dbrdl','Romanian Deadlift (Dumbbell)','Hamstrings','Dumbbell'],['lyingcurl','Lying Leg Curl (Machine)','Hamstrings','Machine'],
['powerclean','Power Clean','Glutes','Barbell'],['kbswing','Kettlebell Swing','Glutes','Other'],['glutebridge','Glute Bridge (Barbell)','Glutes','Barbell'],['kickback','Glute Kickback (Cable)','Glutes','Cable'],['abduct','Hip Abduction (Machine)','Glutes','Machine'],['adduct','Hip Adduction (Machine)','Adductors','Machine'],
['frontsquat','Front Squat (Barbell)','Quadriceps','Barbell'],['goblet','Goblet Squat','Quadriceps','Dumbbell'],['smithsquat','Squat (Smith Machine)','Quadriceps','Machine'],['beltsquat','Belt Squat (Machine)','Quadriceps','Machine'],['pendsquat','Pendulum Squat (Machine)','Quadriceps','Machine'],['stepup','Step Up (Dumbbell)','Quadriceps','Dumbbell'],['revlunge','Reverse Lunge (Dumbbell)','Quadriceps','Dumbbell'],['sissy','Sissy Squat','Quadriceps','Bodyweight','r'],
['lpcalf','Calf Press (Leg Press)','Calves','Machine'],['slcalf','Single-Leg Calf Raise (Dumbbell)','Calves','Dumbbell'],
['ezcurl','EZ Bar Curl','Biceps','Barbell'],['cablecurl','Bicep Curl (Cable)','Biceps','Cable'],['inclinecurl','Incline Curl (Dumbbell)','Biceps','Dumbbell'],['conccurl','Concentration Curl','Biceps','Dumbbell'],['spidercurl','Spider Curl (Dumbbell)','Biceps','Dumbbell'],
['cgbench','Close-Grip Bench Press','Triceps','Barbell'],['tridip','Triceps Dip','Triceps','Bodyweight','r'],['dbohtri','Overhead Triceps Extension (Dumbbell)','Triceps','Dumbbell'],['trikick','Triceps Kickback (Dumbbell)','Triceps','Dumbbell'],['jmpress','JM Press','Triceps','Barbell'],
['wristcurl','Wrist Curl (Dumbbell)','Forearms','Dumbbell'],['revcurl','Reverse Curl (Barbell)','Forearms','Barbell'],['farmer','Farmer\'s Carry','Forearms','Dumbbell','t'],['suitcase','Suitcase Carry','Abs','Dumbbell','t'],
['abwheel','Ab Wheel Rollout','Abs','Other','r'],['crunch2','Crunch','Abs','Bodyweight','r'],['declinesit','Decline Sit Up','Abs','Bodyweight','r'],['knee','Hanging Knee Raise','Abs','Bodyweight','r'],['pallof','Pallof Press (Cable)','Abs','Cable'],['sideplank','Side Plank','Abs','Bodyweight','t'],['deadbug','Dead Bug','Abs','Bodyweight','r'],
['ellip','Elliptical','Cardio','Machine','t'],['stair','Stair Climber','Cardio','Machine','t'],['rope','Jump Rope','Cardio','Other','t'],['run','Running','Cardio','Other','t'],['cycle','Cycling','Cardio','Other','t'],['walk','Walking','Cardio','Other','t']
].map(([id,name,m,e,k])=>({id,name,m,e,k:k||'w'}));
const defSets=id=>{const e=exBy(id);return e.k==='t'?1:(e.m==='Calves'||['latraisem','latraise','cablelat'].includes(id))?4:3};
const MINE=['declinedb','rdl','ghr','bench','dbbench','hipthrustm','cablerow','latpd','curl','squat','latraisem','calf','trapdl','row','facepull','pushdown','revhyper','legpress'];
const TPL=[['Push day',[['bench',3,'10'],['dbbench',3,'10'],['pushdown',3,'10'],['legpress',3,'10'],['hipthrustm',3,'10'],['latraisem',4,'12'],['calf',4,''],['row',1,'']]]];
const ss_=(a,t='n')=>a.map(([w,r])=>({w:String(w),r:String(r),t}));
const PUSH={name:'Push day',ubf:true,items:[
{ex:'bench',rest:0,sets:ss_([[120,10],[125,10],[130,10],[135,8]])},
{ex:'declinedb',rest:0,sets:ss_([[80,10],[80,10],[80,10]])},
{ex:'latraisem',rest:0,sets:ss_([[80,21],[80,15],[80,13],[70,14]],'f')},
{ex:'pushdown',rest:0,sets:ss_([[100,10],[100,10],[100,10]])},
{ex:'squat',rest:0,sets:ss_([[135,10],[145,10],[155,10]])},
{ex:'hipthrustm',rest:0,sets:ss_([[105,10],[125,10],[135,10]])},
{ex:'calf',rest:0,sets:ss_([[130,18],[130,20],[130,23],[130,23]],'f')},
{ex:'row',rest:0,sets:ss_([['20:00',3000]])}]};
const rr_=(n,r,t='n')=>Array.from({length:n},()=>({w:'',r:String(r),t}));
const STARTERS=[{name:'Push day (starter)',ubf:true,items:[{ex:'bench',rest:90,sets:rr_(3,10)},{ex:'declinedb',rest:90,sets:rr_(3,10)},{ex:'pushdown',rest:90,sets:rr_(3,10)},{ex:'latraisem',rest:60,sets:rr_(4,12,'f')},{ex:'legpress',rest:90,sets:rr_(3,10)},{ex:'hipthrustm',rest:90,sets:rr_(3,10)},{ex:'calf',rest:60,sets:rr_(4,'','f')},{ex:'row',rest:0,sets:[{w:'10:00',r:'',t:'n'}]}]},
{name:'Pull day (starter)',items:[{ex:'cablerow',rest:90,sets:rr_(3,10)},{ex:'latpd',rest:90,sets:rr_(3,10)},{ex:'facepull',rest:60,sets:rr_(3,15)},{ex:'latraisem',rest:60,sets:rr_(4,12,'f')},{ex:'curl',rest:60,sets:rr_(3,10)},{ex:'revhyper',rest:90,sets:rr_(3,10)},{ex:'traprdl',rest:90,sets:rr_(3,10)},{ex:'calf',rest:60,sets:rr_(4,'','f')},{ex:'row',rest:0,sets:[{w:'10:00',r:'',t:'n'}]}]}];
const LOWERM=['Glutes','Quadriceps','Hamstrings','Calves','Lower Back'];
const rank=id=>{const m=exBy(id).m;return m==='Cardio'?3:m==='Abs'?2:LOWERM.includes(m)?1:0};
function ins(arr,item,ubf){if(!ubf){arr.push(item);return}const r=rank(item.ex);let k=arr.length;while(k>0&&rank(arr[k-1].ex)>r)k--;arr.splice(k,0,item)}
const cp=o=>JSON.parse(JSON.stringify(o));
function putR(t){const k=S.routines.findIndex(r=>r.name===t.name);if(k<0)S.routines.push(Object.assign({id:uid()},cp(t)));else{S.routines[k].items=cp(t.items);if(t.ubf)S.routines[k].ubf=true}}
const PULL={name:'Pull day',items:[
{ex:'cablerow',rest:0,sets:ss_([[100,12],[110,12],[110,12]])},
{ex:'latpd',rest:120,sets:ss_([[90,12],[100,10],[100,10]])},
{ex:'curl',rest:120,sets:ss_([[25,10],[25,12],[25,12]])},
{ex:'rdl',rest:0,sets:ss_([['',10],['',10],['',10]])},
{ex:'latraisem',rest:0,sets:ss_([[80,18],[80,16],[70,16],[60,16]],'f')},
{ex:'facepull',rest:0,sets:ss_([[30,20],[30,15],[30,15]])},
{ex:'calf',rest:0,sets:ss_([[130,18],[130,20],[130,23],[130,23]],'f')},
{ex:'ghr',rest:0,sets:ss_([['',6],['',6],['',6]])},
{ex:'legpress',alts:['legext'],rest:0,sets:ss_([['',10],['',10],['',10]])},
{ex:'row',rest:0,sets:ss_([['20:22',1997]])}]};
const norm=i=>{if(!i.sets)i.sets=Array.from({length:Math.max(1,i.n||1)},()=>({w:i.w||'',r:i.r||'',t:'n'}));return i};
const tsec=v=>{v=String(v??'');if(v.includes(':')){const[a,b]=v.split(':');return n(a)+n(b)/60}return n(v)};

let S={units:'lb',rest:90,custom:[],routines:[],workouts:[],active:null,mv:0,pos:{sess:[],level:0,holds:[],checks:[]}};
let V='workout',sub=null,P=null,X={q:'',m:'All',e:'All',y:true},D=null,syncMsg='Saved on this device only';
let col=null,restEnd=0,restTot=0,ready=false,OB=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const exAll=()=>EX.concat(S.custom);
const exBy=id=>exAll().find(e=>e.id===id)||{id,name:'Unknown exercise',m:'Other',e:'Other',k:'w'};
function yours(){const y=new Set(S.nu?[]:MINE);S.custom.forEach(e=>y.add(e.id));S.routines.forEach(r=>r.items.forEach(i=>y.add(i.ex)));S.workouts.forEach(w=>w.items.forEach(i=>y.add(i.ex)));return y}
function filt(f){const q=f.q.toLowerCase(),y=f.y?yours():null,l=exAll().filter(e=>(!y||y.has(e.id))&&(f.m==='All'||e.m===f.m||secOf(e).includes(f.m))&&(f.e==='All'||e.e===f.e)&&e.name.toLowerCase().includes(q));return f.m==='All'?l:l.filter(e=>e.m===f.m).concat(l.filter(e=>e.m!==f.m))}
const fbar=(f,p)=>`<div class="chips"><button class="chip ${f.y?'on':''}" data-a="${p}y" data-y="1">Yours</button><button class="chip ${f.y?'':'on'}" data-a="${p}y" data-y="0">All exercises</button></div><div class="row" style="margin-bottom:6px"><select class="f sp" style="width:auto" data-f="${p}e" aria-label="Equipment"><option value="All">All equipment</option>${EQ.map(x=>`<option ${x===f.e?'selected':''}>${x}</option>`).join('')}</select><select class="f sp" style="width:auto" data-f="${p}m" aria-label="Muscle"><option value="All">All muscles</option>${MUS.map(x=>`<option ${x===f.m?'selected':''}>${x}</option>`).join('')}</select></div>`;
const sublab=e=>{const x=e.m==='Cardio'||e.m==='Other'?[]:secOf(e).filter(m=>m!==e.m);return esc(e.m)+(x.length?' <span style="opacity:.8">+ '+x.map(m=>esc(mNm(m,e).toLowerCase())).join(', ')+'</span>':'')+(e.e?' · '+esc(e.e):'')};
function remapH(){if(S.h9)return;S.workouts.forEach(w=>{if(w.items.some(i=>i.ex==='dbbench')){w.items.forEach(i=>{if(i.ex==='dbbench')i.ex='declinedb'});put('w-'+w.id,{w})}});S.h9=1}
function migrate(){if(S.mv>=12)return false;if(S.mv===0&&!S.routines.length&&!S.workouts.length&&!S.ob){S.mv=12;S.nu=1;return true}const fix12=()=>S.routines.forEach(r=>r.items.forEach(i=>{norm(i);const need=defSets(i.ex),wk=i.sets.filter(x=>x.t!=='w');for(let k=wk.length;k<need;k++){const l=wk[wk.length-1]||{w:'',r:'',t:'n'};i.sets.push({w:l.w,r:l.r,t:l.t})}}));if(S.mv===11){fix12();S.mv=12;return true}const fix11=()=>{const r=S.routines.find(x=>x.name==='Pull day');if(r&&!r.items.some(i=>i.ex==='legpress')){const k=r.items.findIndex(i=>i.ex==='ghr');r.items.splice(k>=0?k+1:r.items.length,0,{ex:'legpress',alts:['legext'],rest:0,sets:ss_([['',10],['',10],['',10]])})}};if(S.mv===10){fix11();fix12();S.mv=12;return true}const fix10=()=>{const r=S.routines.find(x=>x.name==='Push day');if(r)r.items.forEach(i=>{if(i.ex==='squat'&&i.sets&&i.sets.map(x=>x.w).join()==='45,95,115')i.sets=ss_([[135,10],[145,10],[155,10]])})};if(S.mv===9){fix10();fix11();fix12();S.mv=12;return true}const fix9=()=>{S.freq=3;S.routines.forEach(r=>{if(r.name==='Push day')r.items.forEach(i=>{if(i.ex==='dbbench')i.ex='declinedb'});if(r.name==='Pull day')r.items.forEach(i=>{if(i.ex==='cablerow'&&i.sets&&i.sets.length>3)i.sets=i.sets.slice(0,3)})});remapH()};if(S.mv===8){fix9();fix10();fix11();fix12();S.mv=12;return true}const dropSt=()=>{S.routines=S.routines.filter(r=>!/\(starter\)$/.test(r.name))};if(S.mv===7){dropSt();fix9();fix10();fix11();fix12();S.mv=12;return true}const addSt=()=>{};if(S.mv===6){addSt();fix9();fix10();fix11();fix12();S.mv=12;return true}if(S.mv===5){addSt();const r=S.routines.find(x=>x.name==='Pull day');if(r)r.items.forEach(i=>{if(i.ex==='legcurl'){i.ex='ghr';i.sets=ss_([['',6],['',6],['',6]])}});fix9();fix10();fix11();fix12();S.mv=12;return true}if(S.mv<2)S.routines.forEach(r=>{if(/^(Push|Pull) day$/.test(r.name))r.items.forEach(i=>{if(i.ex==='declinedb')i.ex='dbbench';if(i.ex==='traprdl')i.ex='trapdl'})});putR(PULL);putR(PUSH);const k=S.routines.findIndex(r=>r.name==='Push day');if(k>0)S.routines.unshift(S.routines.splice(k,1)[0]);addSt();fix9();fix10();fix11();fix12();S.mv=12;return true}
const n=v=>{const x=parseFloat(v);return isFinite(x)?x:0};
const e1=(w,r)=>w>0&&r>0?(r===1?w:w*(1+r/30)):0;
const fmt=x=>Math.round(x).toLocaleString();
const clock=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dur=ms=>{const m=Math.round(ms/60000);return m>=60?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m':m+'m'};
const day=t=>new Date(t).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const work=s=>s.t!=='w';
/* Pull-ups and chin-ups (2026-12-31, Seth): a negative weight is assistance (band or machine), a positive one is added weight. Assistance adds no volume. */
const sgn=ex=>!!ex&&ex.k==='r'&&(ex.id==='pullup'||ex.id==='chinup'||/\b(pull|chin)[- ]?ups?\b/i.test(ex.name));
const ldTxt=v=>v>0?'+'+String(+v.toFixed(2))+' '+S.units:v<0?String(+(-v).toFixed(2))+' '+S.units+' assist':'Bodyweight';
const setVol=(ex,s)=>ex.k==='t'?0:ex.k==='r'?Math.max(0,n(s.w))*n(s.r):n(s.w)*n(s.r);
const wVol=w=>w.items.reduce((a,it)=>a+it.sets.filter(work).reduce((b,s)=>b+setVol(exBy(it.ex),s),0),0);
const heads=(k,ex)=>k==='t'?['TIME','M']:k==='r'?[(sgn(ex)?'±':'+')+S.units.toUpperCase(),'REPS']:[S.units.toUpperCase(),'REPS'];
const sTxt=(k,s)=>k==='t'?(s.w?s.w+(String(s.w).includes(':')?'':' min'):'')+(s.r?' · '+s.r+' m':''):k==='r'?(n(s.w)>0?'+'+s.w+' × ':n(s.w)<0?String(+(-n(s.w)).toFixed(2))+' assist × ':'')+(s.r||'–')+(n(s.w)?'':' reps'):(s.w||0)+' × '+(s.r||'–');
const rpeTxt=s=>s.rpe?' @ RPE '+s.rpe:'';
const sorted=()=>S.workouts.slice().sort((a,b)=>b.start-a.start);
function lastMap(){const m={};for(const w of sorted())for(const it of w.items)if(!m[it.ex])m[it.ex]=it.sets;return m}

