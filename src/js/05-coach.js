/* ---------- coach (mesocycle + autoregulation) ---------- */
const SORE=[['never','Never got sore'],['early','Healed a while ago'],['ontime','Healed just in time'],['still','Still sore']];
const PUMP=[['low','Low'],['mod','Moderate'],['great','Great']];
const PAIN=[['none','None'],['mild','Mild'],['mod','Moderate'],['bad','Severe']];
const RIRS=['0','1','2','3','4+'];
if(!S.meso){S.meso={on:true,len:5,id:uid(),start:Date.now()};saveLocal()}
const stepW=()=>S.units==='kg'?2.5:5;
const rnd=w=>Math.max(0,Math.round(w/stepW())*stepW());
const rndS=w=>Math.round(w/stepW())*stepW();
/* body weight in the workout unit, 0 when unknown */
function bwNow(){const k=knownBw();if(!k)return 0;const v=n(k[0]);return k[1]===S.units?v:k[1]==='kg'?v/0.45359237:v*0.45359237}
/* Pull-up or chin-up with assistance (W<0) or added weight (W>0) past the top of its rep range: one step less assistance (never past bodyweight) or more added weight.
   Reps come from the Epley estimate on body weight + W when a body weight is known, else 3 under the top of the range [guess]. */
function sgnUp(W,R,a,rirT,RH){const st=stepW(),top=W<0?0:Infinity,bw=bwNow();let w=Math.min(top,rndS(W+st)),r;
 if(!(bw>0))return[w,Math.max(MINR,RH-3)];
 const e=(bw+W)*(1+(R+a)/30);for(let k=0;k<40;k++){r=Math.round(30*(e/(bw+w)-1)-rirT);if(r<=RH||w>=top)break;w=Math.min(top,w+st)}
 return[w,Math.max(MINR,Math.min(RH,r))]}
const rirFor=(wk,len)=>{const A=len-1;if(wk>=len)return 4;if(A<=1)return 2;return Math.round(3-3*(wk-1)/(A-1))};
const rirNum=v=>v==='4+'?4:+v;
/* Mesocycles are optional (2026-12-31, Seth: "have the mesocycle thing be a thing you can turn on in settings but by default is off"). S.meso.on is the coach itself; S.meso.cyc turns on mesocycles. A workout planned in a cycle has mw>0; mw 0 means steady mode. */
const cycOn=()=>!!(S.meso&&S.meso.cyc),D7=7*864e5,GAPD=28*864e5;
/* Training run: starts at the first workout after the last gap of 4+ weeks (or the first workout ever, or today with no history). */
function runStart(){const now=Date.now(),ws=S.workouts.map(w=>w.start).filter(Boolean).sort((a,b)=>b-a);let st=now,prev=now;for(const t of ws){if(prev-t>=GAPD)break;st=t;prev=t}return st}
const runWeek=()=>Math.floor((Date.now()-runStart())/D7)+1;
/* RIR without mesocycles (2026-12-31, Seth asked for higher RIR for new or returning lifters, then a steady 2-0, with 0 on to-failure lifts like lateral raises and calves).
   Steady: 2 on heavy barbell compounds, 1 on everything else, 0 on to-failure lifts (lateral raises, calves).
   Easing in, weeks 1-2 of a training run: 3 (2 on to-failure lifts); weeks 3-4: 2 (1 on to-failure lifts). */
const TOF=new Set('latraisem latraise cablelat'.split(' ')),toF=ex=>TOF.has(ex.id)||ex.m==='Calves';
const rirBase=ex=>toF(ex)?0:HVY.has(ex.id)?2:1;
const rirRamp=(ex,w)=>w<=2?(toF(ex)?2:3):w<=4?(toF(ex)?1:2):0;
/* Deloads come only when the last few weeks' workouts matched the stated weekly goal (S.freq); one missed workout is allowed. */
function dlEarned(){const W=Math.max(3,(S.meso.len||5)-1),c=S.workouts.filter(w=>w.start>=Date.now()-W*D7).length,f=+S.freq||3;return{ok:c>=f*W-1,avg:Math.round(c/W*10)/10,f,W}}
/* Target RIR the last session of this lift was planned at (rt, saved since 2026-12-31; older workouts fall back to their mesocycle week, or the steady target, or 3 without a coach). */
const lastRirT=L=>L.it.rt!=null?L.it.rt:L.w.mw?rirFor(L.w.mw,S.meso.len):L.w.mid?rirBase(exBy(L.it.ex)):3;
function mesoWeek(name){const ws=S.workouts.filter(w=>w.mid===S.meso.id&&w.name===name);return Math.max(0,...ws.map(w=>w.mw||0))+1}
function lastOf(ex,grow){for(const w of sorted()){const it=w.items.find(i=>i.ex===ex&&(!grow||i.mode!=='s'));if(it)return{w,it}}return null}
const ISO=new Set('latraisem latraise cablelat facepull reardelt dbreverse frontraise uprow pushdown skull ohtri dbohtri trikick jmpress curl bbcurl hammer preacher ezcurl cablecurl inclinecurl conccurl spidercurl fly cablefly dbfly pullover sapd shrug bbshrug legext legcurl lyingcurl kickback abduct adduct calf seatcalf lpcalf slcalf wristcurl revcurl crunch pallof'.split(' ')),HVY=new Set('bench incbench smithbench ohp pushpress cgbench bbrow pendlay deadlift trapdl sumodl rackpull goodmorning rdl traprdl sldl squat frontsquat smithsquat hipthrust glutebridge powerclean'.split(' '));
/* Rep range per exercise (2026-12-17, Seth: "There is an ideal rep range for each one, and some are better being loaded heavier faster whereas other muscles benefit from more reps").
   Heavy barbell compounds 6-10, small muscles that do well with high reps 12-25, other isolations 10-20, everything else 8-15.
   When the coach's pick passes the top of the range it adds weight and resets reps from the Epley estimate instead.
   No suggestion is ever below MINR reps (2026-12-18, Seth: "Make sure minimum reps per set don't go below 6 period"): below that, the weight drops to the Epley equivalent at MINR reps. */
const HIREP=new Set('latraisem latraise cablelat facepull reardelt dbreverse abduct adduct'.split(' ')),GLUTEC=new Set(['hipthrust','glutebridge']);
const MINR=6;
const repR=ex=>HVY.has(ex.id)&&!GLUTEC.has(ex.id)?[6,10]:HIREP.has(ex.id)||ex.m==='Calves'||ex.m==='Forearms'?[12,25]:ISO.has(ex.id)?[10,20]:[8,15];
function repCap(w0,e,rir,hi){const st=stepW();let w=rnd(w0),r=1;for(let k=0;k<40;k++){r=Math.max(1,Math.round(30*(e/w-1)-rir));if(r<=hi||w<=0)break;w+=st}if(r<MINR&&w-st>0){w-=st;r=hi}return [w,r]}
/* Raise a suggestion below MINR reps to MINR, lowering the weight to the same Epley estimate. */
function minR(s,ex){const r=n(s.cr);if(!s.cr||r>=MINR)return;const W=n(s.cw);if(ex.k==='w'&&W>0)s.cw=String(rnd(W*(1+r/30)/(1+MINR/30)));s.cr=String(MINR)}
const sRx=ex=>HVY.has(ex.id)?{N:5,R:MINR,rest:180}:ISO.has(ex.id)?{N:0,R:8,rest:120}:{N:4,R:6,rest:150};
function setMode(it,mode){const A=S.active,ex=exBy(it.ex);if(ex.k!=='w'||it.mode===mode)return;
 if(it.hrest==null)it.hrest=it.rest;it.mode=mode;const L=lastOf(it.ex),fb=(L&&L.it.fb)||{},undone=it.sets.filter(s=>s.t!=='w'&&!s.done);
 if(mode==='s'){const lw=L?L.it.sets.filter(work):[];let e=0;lw.forEach(s=>{const a=fb.rir!=null&&!fb.skip?rirNum(fb.rir):(s.t==='f'?0:2);e=Math.max(e,n(s.w)*(1+(n(s.r)+a)/30))});
  const X=sRx(ex),R=X.R,rir=A&&A.mw>0&&A.mw>=S.meso.len?4:2,w=e?rnd(e/(1+(R+rir)/30)):0;
  const wk0=it.sets.filter(s=>s.t!=='w');it.hcount=wk0.length;const N=Math.max(X.N,wk0.length);for(let k=wk0.length;k<N;k++){const ns=newSet('',String(R),'n');it.sets.push(ns);undone.push(ns)}
  undone.forEach(s=>{if(s.t==='f')s.t='n';s.cw=ex.k==='r'?(s.cw||''):(w?String(w):'');s.cr=String(R)});
  it.rest=Math.max(it.hrest||0,X.rest);it.smode={rir,w,none:!e,R,N,rest:X.rest,iso:ISO.has(ex.id)}}
 else{it.rest=it.hrest??it.rest;delete it.smode;if(it.hcount!=null){let extra=it.sets.filter(s=>s.t!=='w').length-it.hcount;for(let k=it.sets.length-1;k>=0&&extra>0;k--)if(it.sets[k].t!=='w'&&!it.sets[k].done){it.sets.splice(k,1);extra--}delete it.hcount}const tmp=JSON.parse(JSON.stringify(it));tmp.sets=tmp.sets.map(s=>Object.assign({},s,{done:false}));
  if(A&&A.mid&&S.meso.on){plan(tmp,A.mw,(A.sore||{})[ex.m]);const tw=tmp.sets.filter(s=>s.t!=='w');let k=0;it.sets.forEach(s=>{if(s.t==='w')return;const t=tw[k++];if(!s.done&&t){s.cw=t.cw;s.cr=t.cr;s.t=t.t}});it.coach=tmp.coach}
  else undone.forEach(s=>{delete s.cw;delete s.cr})}
 saveActive()}
function carryF(it){if(exBy(it.ex).k==='t')return;const L=lastOf(it.ex,1);if(!L)return;const lw=L.it.sets.filter(work);if(!lw.some(s=>s.t==='f'))return;
 const all=lw.every(s=>s.t==='f');let k=0;it.sets.forEach(s=>{if(s.t==='w')return;const l=lw[k++];if(s.t==='n'&&(all||(l&&l.t==='f')))s.t='f'})}
const GAP=3;
function plan(it,wk,sore){const ex=exBy(it.ex);if(ex.k==='t')return;
 const warm=it.sets.filter(s=>s.t==='w'),tpl=it.sets.filter(s=>s.t!=='w'),allF=tpl.length>0&&tpl.every(s=>s.t==='f');
 const len=S.meso.len,cyc=wk>0,deload=cyc&&wk>=len,tw=runWeek(),L=lastOf(it.ex,1),inMeso=L&&(cyc?L.w.mid===S.meso.id:Date.now()-L.w.end<GAPD),fb=(L&&L.it.fb)||{};
 const rirT=allF?0:deload?4:cyc?(toF(ex)?rirRamp(ex,tw):Math.max(rirFor(wk,len),rirRamp(ex,tw))):Math.max(rirBase(ex),rirRamp(ex,tw));
 const lw=L?L.it.sets.filter(work):[],lastF=lw.length>0&&lw[lw.length-1].t==='f';
 const base=tpl.length||1;
 let d=0,why='';const pain=fb.pain==='mod'||fb.pain==='bad';
 const tooHard=fb.rir!=null&&!fb.skip&&!lastF&&inMeso&&rirNum(fb.rir)<lastRirT(L)-1;
 const slp=sleepFlag(),slr=slp?slRecs()[dk(Date.now())]:null;
 if(!deload&&(!cyc||wk>1)&&inMeso){
  if(pain){d=-1;why='joint pain last time'}
  else if(sore==='still'){d=-1;why='still sore'}
  else if((sore==='never'||sore==='early')&&fb.pump!=='great'&&!tooHard){d=1;why=(sore==='never'?'no soreness':'recovered early')+(fb.pump==='low'?', low pump':'')}
  else if(sore==='ontime')why='recovered just in time';
  else if(tooHard)why='last session ran harder than planned';
  else if(fb.pump==='great')why='great pump last time';}
 if(slp&&!deload){const up=d>0;if(up)d=0;if(slp===2)d=-1;why=`short sleep last night (${hm(slr.len)}), so no increases today`+(why&&!up?'; '+why:'')}
 const nS=base;
 const rirA=fb.rir!=null&&!fb.skip&&!lastF?rirNum(fb.rir):(inMeso?lastRirT(L):3),gap=rirT-rirA,aE=gap>0&&gap<GAP?rirT:rirA;
 const out=[],[RL,RH]=repR(ex);let capped=0;const sgW=sgn(ex)&&lw.some(s=>n(s.w));
 for(let k=0;k<nS;k++){const t=tpl[k]||tpl[tpl.length-1]||{t:'n',tw:'',tr:''},ls=lw[k]||lw[lw.length-1],s=newSet(t.tw||'',t.tr||'',t.t==='w'?'n':t.t);
  if(ls&&n(ls.r)>0){const R=n(ls.r),W=n(ls.w);
   if(s.t==='f'){s.cw=ls.w;s.cr=String(R+1);if(pain&&W){s.cw=String(W<0?rndS(W*1.1):rnd(W*0.9));s.cr=String(R)}
    else if(W&&ex.k==='w'&&R+1>RH){const[w3,r3]=repCap(W+stepW(),W*(1+R/30),0,RH);s.cw=String(w3);s.cr=String(r3);capped=1}
    else if(W&&sgn(ex)&&R+1>RH&&!slp){const[w3,r3]=sgnUp(W,R,0,0,RH);s.cw=String(w3);s.cr=String(r3);capped=W<0?2:3}}
   else if(deload){s.cw=ls.w;s.cr=String(Math.max(1,Math.ceil(R/2)))}
   else if(ex.k==='r'||!W){const r=R+(pain?-1:aE>=rirT?(rirA>=rirT?Math.max(1,rirA-rirT):0):aE-rirT);s.cw=ls.w||'';s.cr=String(Math.max(1,r));
    if(W&&sgn(ex)&&!pain&&!slp&&r>RH){const[w3,r3]=sgnUp(W,R,aE,rirT,RH);s.cw=String(w3);s.cr=String(r3);capped=W<0?2:3}}
   else{let wt=W*(1+(R+aE)/30)/(1+(R+rirT)/30)*(pain?0.9:1);wt=Math.min(W*1.1,Math.max(W*0.85,wt));let w2=rnd(wt),r=R;
    if(w2===W&&!pain&&rirA>=rirT)r=R+Math.max(1,rirA-rirT);
    if(w2>W&&rirA<=rirT)w2=W,r=R+1;
    if(!pain&&r>RH){[w2,r]=repCap(Math.max(w2,W+stepW()),W*(1+(R+aE)/30),rirT,RH);capped=1}
    if(slp){w2=Math.min(w2,W);r=Math.min(r,R)}
    s.cw=String(w2);s.cr=String(r)}
   if(slp&&!deload&&n(s.cr)>R)s.cr=String(R)}
  minR(s,ex);out.push(s)}
 it.sets=warm.concat(out);
 const sug=deload?'half':d>0?'+1':d<0?'-1':'';
 const rng=(ex.k==='w'||sgW)&&!deload&&L?(capped?` Past the top of the ${RL}–${RH} rep range, so ${capped===2?'the assistance drops':capped===3?'the added weight goes up':'the weight goes up'}.`:` Rep range ${RL}–${RH}.`):'';
 it.coach={wk,rirT,deload,sug,why:deload?(allF?'Deload week: these sets stay to failure. Suggests half the sets.':'Deload week: half the reps, same weight. Suggests half the sets.'):!L?(allF?'New lift: pick a weight you can take to failure':'New lift: pick a weight that leaves '+rirT+' reps in the tank'):d>0?'Suggests +1 set today: '+why:d<0?'Suggests −1 set today: '+why:(why?why+'. ':'')+(allF?'Every set to failure. ':'')+'Sets as in your routine.'}
 if(rng)it.coach.why=it.coach.why.replace(/\.?$/,'.')+rng}
let SO=null,FB=null;
function coachStart(name){if(!S.meso.on)return;const A=S.active,cyc=cycOn();let wk=0;
 if(cyc){wk=mesoWeek(name);
  if(wk>S.meso.len){S.meso={on:true,cyc:true,len:S.meso.len,id:uid(),start:Date.now()};saveMeta();wk=1;toast('Mesocycle done. New one started.')}
  if(wk>=S.meso.len){const e=dlEarned();if(!e.ok){wk=S.meso.len-1;A.held=e}}}
 A.mw=wk;A.mid=S.meso.id;
 const ms=[...new Set(A.items.filter(it=>exBy(it.ex).k!=='t'&&(()=>{const L=lastOf(it.ex);return L&&(cyc?L.w.mid===S.meso.id:Date.now()-L.w.end<GAPD)})()).map(it=>exBy(it.ex).m))];
 if((cyc&&(wk===1||wk>=S.meso.len))||!ms.length){A.items.forEach(it=>plan(it,wk,null));saveActive();return render()}
 SO={};ms.forEach(m=>SO[m]=null);soreSheet()}
function chips(name,opts,cur,extra=''){return `<div class="opt">${opts.map(([v,l])=>`<button class="chip ${cur===v?'on':''}" data-a="${name}" data-v="${v}" ${extra}>${l}</button>`).join('')}</div>`}
function soreSheet(){$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>How did these recover?</h2><p class="mute" style="margin-top:-6px">Soreness since you last trained each one. The coach adds or cuts sets from this.</p>
 ${Object.keys(SO).map(m=>`<div style="margin:12px 0"><b>${esc(m)}</b>${chips('soreSet',SORE,SO[m],`data-m="${esc(m)}"`)}</div>`).join('')}
 <div class="row" style="margin-top:14px"><button class="btn sp" data-a="coachSkip">Skip</button><button class="btn pri sp" data-a="coachGo">Plan workout</button></div></div></div>`}
function fbSheet(){const it=S.active.items[FB.i],ex=exBy(it.ex);$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>${esc(ex.name)}</h2>
 <b>Reps left in the tank on your last set</b><p class="mute" style="margin:2px 0 0">RIR (reps in reserve): how many more clean reps you could have done.${it.coach?' Target today: '+it.coach.rirT+'.':''}</p>${chips('fbRir',RIRS.map(x=>[x,x]),FB.rir)}
 <div style="margin-top:12px"><b>Pump</b>${chips('fbPump',PUMP,FB.pump)}</div>
 <div style="margin-top:12px"><b>Joint pain</b>${chips('fbPain',PAIN,FB.pain)}</div>
 <div class="row" style="margin-top:16px"><button class="btn sp" data-a="fbSkip">Skip</button><button class="btn pri sp" data-a="fbSave">Save</button></div></div></div>`}
function openFb(i){const f=S.active.items[i].fb||{};FB={i,rir:f.rir??null,pump:f.pump??null,pain:f.pain??'none'};fbSheet()}
function coachClick(a,b){const A=S.active;
 if(a==='soreSet'){SO[b.dataset.m]=b.dataset.v;soreSheet();return true}
 if(a==='coachGo'||a==='coachSkip'){if(a==='coachSkip')Object.keys(SO).forEach(m=>SO[m]=null);A.sore=SO;A.items.forEach(it=>plan(it,A.mw,SO[exBy(it.ex).m]));SO=null;closeM();saveActive();render();return true}
 if(a==='fbRir'||a==='fbPump'||a==='fbPain'){FB[a.slice(2).toLowerCase()]=b.dataset.v;fbSheet();return true}
 if(a==='fbSave'||a==='fbSkip'){const it=A.items[FB.i];it.fb=a==='fbSkip'?{skip:1}:{rir:FB.rir,pump:FB.pump,pain:FB.pain};FB=null;closeM();saveActive();render();return true}
 if(a==='mode'){setMode(A.items[+b.dataset.i],b.dataset.m);render();return true}
 if(a==='coachApply'){const it=A.items[+b.dataset.i],c=it.coach,wk=it.sets.filter(x=>x.t!=='w');if(c.sug==='+1'){const l=wk[wk.length-1]||newSet();const ns=newSet(l.tw,l.tr,l.t);ns.cw=l.cw;ns.cr=l.cr;it.sets.push(ns)}else{const keep=c.sug==='half'?Math.max(1,Math.ceil(wk.length/2)):Math.max(1,wk.length-1);let drop=wk.length-keep;for(let k=it.sets.length-1;k>=0&&drop>0;k--)if(it.sets[k].t!=='w'&&!it.sets[k].done){it.sets.splice(k,1);drop--}}c.applied=1;saveActive();render();return true}
 if(a==='fbOpen'){openFb(+b.dataset.i);return true}
 if(a==='mesoOn'){S.meso.on=!S.meso.on;saveMeta();render();return true}
 if(a==='cycOn'){S.meso.cyc=!S.meso.cyc;if(S.meso.cyc){S.meso.id=uid();S.meso.start=Date.now()}saveMeta();render();return true}
 if(a==='mesoNew'){ask('Start a new mesocycle? Week counts reset to 1.','Start').then(y=>{if(y){S.meso={on:true,cyc:true,len:S.meso.len,id:uid(),start:Date.now()};saveMeta();render()}});return true}
 return false}
function vCoach(){const len=S.meso.len,names=[...new Set(S.routines.map(r=>r.name))];
 return `<h2>Coach</h2><div class="card" style="display:grid;gap:12px">
 <div class="row"><span class="sp">Suggest weights, reps and sets</span><button class="chip ${S.meso.on?'on':''}" data-a="mesoOn">${S.meso.on?'On':'Off'}</button></div>
 <label class="row"><span class="sp">Workouts per week (for notes until there's 2 weeks of history)</span><select class="f" style="width:auto" data-f="freq">${[2,3,4,5,6].map(v=>`<option ${v==(S.freq||3)?'selected':''}>${v}</option>`).join('')}</select></label>
 <div class="row"><span class="sp">Mesocycles (planned hard weeks, then a deload week)</span><button class="chip ${cycOn()?'on':''}" data-a="cycOn">${cycOn()?'On':'Off'}</button></div>
 ${cycOn()?`<label class="row"><span class="sp">Mesocycle length, deload week included</span><select class="f" style="width:auto" data-f="mesoLen">${[4,5,6,7].map(v=>`<option value="${v}" ${v==len?'selected':''}>${v} weeks</option>`).join('')}</select></label>
 <div class="mute">Started ${day(S.meso.start)}. Effort targets by week: ${Array.from({length:len},(_,k)=>k+1<len?'RIR '+rirFor(k+1,len):'deload').join(' → ')}. The deload week comes only when you've averaged your ${+S.freq||3} workouts a week over the last ${Math.max(3,len-1)} weeks (one miss allowed); until then the cycle stays at its last hard week. Lateral raises and calves stay at RIR 0 outside the deload.</div>
 ${names.map(nm=>{const wk=Math.min(mesoWeek(nm),len+1);return `<div class="row"><span class="sp">${esc(nm)}</span><b>${wk>len?'Done, next session starts a new cycle':'Next: week '+wk+(wk===len?' (deload)':'')}</b></div>`}).join('')}
 <button class="btn sm" data-a="mesoNew">Start a new mesocycle</button>`:`<div class="mute">Steady effort: RIR 1 on most lifts, 2 on heavy barbell lifts, 0 on lateral raises and calves. No planned deloads.</div>`}
 <div class="mute">Easing in: when you're new, or back after 4+ weeks off, weeks 1–2 aim for RIR 3 (2 on lateral raises and calves) and weeks 3–4 for RIR 2 (1). ${(()=>{const w=runWeek();return w<=4?'You are in week '+w+' of easing in.':'You are past easing in.'})()}</div></div>`}
/* Coach bar text at the top of an active workout. */
function coachBar(A){const len=S.meso.len;
 if(A.mw>0){if(A.held)return `<b>Week ${len} of ${len}</b> · Deload held: you averaged ${A.held.avg} workouts a week over the last ${A.held.W} weeks, under your goal of ${A.held.f}, so this is another hard week at RIR ${rirFor(A.mw,len)}.`;
  return `<b>Week ${A.mw} of ${len}</b> · ${A.mw>=len?'Deload: recover, keep it easy':'Aim to leave '+Math.max(rirFor(A.mw,len),rirRamp({},runWeek()))+' reps in reserve on each set'}.`}
 const w=runWeek();return w<=4?`<b>Easing in · week ${w} of 4</b> · Aim to leave ${w<=2?3:2} reps in reserve (${w<=2?2:1} on lateral raises and calves).`:`<b>Steady effort</b> · Leave 1 rep in reserve, 2 on heavy barbell lifts, 0 on lateral raises and calves.`}

/* ---------- body map ---------- */
const SEC={'Front Delts':['Shoulders','Triceps'],Chest:['Triceps','Front Delts'],'Upper Back':['Biceps'],Lats:['Biceps'],Quadriceps:['Glutes'],Hamstrings:['Glutes'],Glutes:['Hamstrings'],'Lower Back':['Glutes','Hamstrings']};
const SECO={fly:[],cablefly:[],dbfly:[],frontraise:[],shrug:[],bbshrug:[],facepull:[],reardelt:[],dbreverse:[],sapd:[],pullover:['Chest'],legext:[],sissy:[],legcurl:[],lyingcurl:[],nordic:[],hipthrust:[],hipthrustm:[],glutebridge:[],kickback:[],abduct:[],uprow:['Upper Back'],cgbench:['Chest','Front Delts'],tridip:['Chest','Front Delts'],jmpress:[],revcurl:['Biceps'],trapdl:['Quadriceps','Hamstrings','Lower Back'],sumodl:['Hamstrings','Quadriceps','Lower Back'],powerclean:['Hamstrings','Quadriceps','Lower Back'],kbswing:['Hamstrings','Lower Back'],rackpull:['Glutes','Upper Back']};
const mNm=(m,ex)=>m==='Shoulders'?'Side delts':m==='Front Delts'?'Front delts':m==='Quadriceps'?'Quads':m==='Lower Back'?'Lower back':m==='Upper Back'?(ex&&/^(facepull|reardelt|dbreverse)$/.test(ex.id)?'Rear delts':'Upper back'):m;
const secOf=ex=>SECO[ex.id]||[...new Set([...(SEC[ex.m]||[]),...(EXSEC[ex.id]||[])])];
const EXSEC={rdl:['Lower Back'],dbrdl:['Lower Back'],sldl:['Lower Back'],traprdl:['Lower Back'],trapdl:['Lower Back'],sumodl:['Lower Back'],squat:['Lower Back'],frontsquat:['Lower Back'],bbrow:['Lower Back'],pendlay:['Lower Back'],powerclean:['Lower Back'],kbswing:['Lower Back'],hammer:['Forearms'],suitcase:['Forearms']};
function muscleLoad(items,doneOnly){const m={};items.forEach(it=>{const ex=exBy(it.ex);if(ex.m==='Cardio')return;const k=it.sets.filter(s=>work(s)&&(!doneOnly||s.done)).length;if(!k)return;m[ex.m]=(m[ex.m]||0)+k;secOf(ex).forEach(x=>m[x]=(m[x]||0)+k/2)});return m}
const smoothP=p=>{const n=p.length,f=v=>v.toFixed(2);let d=`M${f(p[0][0])} ${f(p[0][1])}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];d+=` C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return d+'Z'};
const HALF=[[30,16.5],[33,17],[33.6,20],[38,21.8],[42.5,23.5],[45.6,26.5],[47,32],[47.8,40],[48.6,47],[49.4,55],[49.2,61],[49.8,65.5],[47.6,68],[45.6,64],[44.9,56],[43.6,47],[42.2,38],[40.4,33],[39.8,40],[38.4,48],[38.2,55],[39.8,61],[40.6,70],[39.8,82],[38.6,91],[39.8,99],[38.6,108],[36.8,117],[38.8,122.5],[36,124.5],[32.6,123.6],[32.4,117],[32.2,107],[32.4,99],[31.7,91],[31.7,80],[31.2,70],[30,66]];
const SIL=smoothP(HALF.concat(HALF.slice(1,-1).reverse().map(([x,y])=>[60-x,y])));
const pp=a=>smoothP(a);
const BODY={front:[['Shoulders','e',42.2,27.5,4.4,5.2,-25],['Chest','p',pp([[30.6,24.6],[36,23.8],[39.6,26.4],[40,30.6],[37,34.6],[33,35.2],[30.6,34]])],['Biceps','e',45.2,37.5,2.5,6,-7],['Forearms','e',47.2,53,2.2,5.6,-6],
 ['Abs','r',30.6,37,3.6,4.4],['Abs','r',30.6,42.2,3.6,4.4],['Abs','r',30.6,47.4,3.4,5],['Quadriceps','p',pp([[31.6,65],[35.5,62.6],[39,65],[39.2,74],[37.2,84],[34.6,88.5],[32.6,85],[31.8,76]])],['Calves','e',35.6,99,2.4,6.5,4]],
 back:[['Upper Back','p',pp([[30,18],[34.5,20.4],[39.5,23.8],[38,28],[33.5,31],[30,38.5]])],['Shoulders','e',42.2,27.5,4.4,5.2,-25],['Triceps','e',45.4,37.2,2.6,6.2,-7],['Forearms','e',47.2,53,2.2,5.6,-6],['Lats','p',pp([[31,32],[36,29.6],[39.4,32],[39,40],[35.6,47.6],[32,51],[31,44]])],
 ['Lower Back','p',pp([[30.4,47],[32.8,45.6],[34.2,50],[33.6,56],[30.4,57]])],['Glutes','p',pp([[30.4,58.4],[35,57],[39.4,60],[39.6,66.4],[35.6,69.6],[31,68.2]])],['Hamstrings','p',pp([[31.8,71],[35.6,70.4],[39,73],[38.6,82],[36.2,89],[33.6,88],[32.2,80]])],['Calves','p',pp([[32.6,93],[36.4,92],[39.2,97],[38.2,104],[35.4,108],[33,104]])]]};
function bodyMap(items,h,doneOnly,LL,th,ST){const L=LL||muscleLoad(items,doneOnly),T=th||[3,6];
 const fill=m=>{const v=L[m]||0,st=ST&&ST[m];const ex=st==='in'?' filter="url(#mglow)" class="mgl"':st==='gr'?' filter="url(#mglow2)"':st==='any'?' filter="url(#mglow3)"':'';return (v?`fill="var(--mq,var(--pri))" fill-opacity="${v>=T[1]?1:v>=T[0]?.72:.42}"`:'fill="var(--mqu)"')+ex};
 const shape=([m,t,...q])=>t==='e'?`<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" transform="rotate(${q[4]||0} ${q[0]} ${q[1]})" ${fill(m)}/>`:t==='r'?`<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" rx="1.4" ${fill(m)}/>`:`<path d="${q[0]}" ${fill(m)}/>`;
 const side=a=>{const s=a.map(shape).join('');return s+`<g transform="matrix(-1 0 0 1 60 0)">${s}</g>`};
 const fig=(a,x)=>`<g transform="translate(${x} 1)"><ellipse cx="30" cy="9" rx="6" ry="7.2"  fill="var(--field)" stroke="var(--mqs)" stroke-width=".9"/><path d="${SIL}" fill="var(--field)" stroke="var(--mqs)" stroke-width=".9" stroke-linejoin="round"/><g stroke="var(--field)" stroke-width=".7">${side(a)}</g></g>`;
 const defs=ST?'<defs><filter id="mglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="mglow2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.2" result="b"/><feComponentTransfer in="b" result="c"><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="mglow3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="0.9" result="b"/><feComponentTransfer in="b" result="c"><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>':'';
 const names=Object.keys(L).sort((a,b)=>L[b]-L[a]);
 return `<svg class="bmap" viewBox="0 0 128 128" height="${h}" width="${h}" role="img" aria-label="Muscles worked: ${esc(names.join(', ')||'none yet')}">${defs}${fig(BODY.front,2)}${fig(BODY.back,66)}</svg>`}

/* ---------- calendar ---------- */
let CAL=(()=>{const d=new Date();return{y:d.getFullYear(),m:d.getMonth()}})();
function vCal(){const{y,m}=CAL,first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),off=first.getDay(),by={};
 S.workouts.forEach(w=>{const d=new Date(w.start);if(d.getFullYear()===y&&d.getMonth()===m)(by[d.getDate()]=by[d.getDate()]||[]).push(w)});
 const pos=new Set(S.pos.sess.map(x=>x.d)),today=dstr(),cnt=Object.values(by).reduce((a,b)=>a+b.length,0);
 let cells='';for(let i=0;i<off;i++)cells+='<span></span>';
 for(let d=1;d<=nd;d++){const k=dstr(new Date(y,m,d)),w=by[d],cl=(w?' w':'')+(k===today?' t':'');
  cells+=w?`<button class="cd${cl}" data-a="calDay" data-id="${w[w.length-1].id}" aria-label="${esc(w.map(x=>x.name).join(', '))} on ${d}">${d}${pos.has(k)?'<i class="pd"></i>':''}</button>`:`<span class="cd${cl}">${d}${pos.has(k)?'<i class="pd"></i>':''}</span>`}
 return `<div class="card"><div class="row" style="margin-bottom:8px"><button class="ib" data-a="calMove" data-d="-1" aria-label="Previous month">‹</button><b class="sp" style="text-align:center;font-size:17px">${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="ib" data-a="calMove" data-d="1" aria-label="Next month">›</button></div>
 <div class="cal">${['S','M','T','W','T','F','S'].map(x=>`<span class="mute" style="font-size:12px">${x}</span>`).join('')}${cells}</div>
 <div class="row mute" style="margin-top:10px;font-size:13px;gap:4px 14px;flex-wrap:wrap"><span><i class="lg" style="background:var(--pri)"></i> Workout · tap to open</span><span><i class="lg" style="background:#b0609e;border-radius:50%"></i> Posture session</span><span style="margin-left:auto;white-space:nowrap">${cnt} workout${cnt===1?'':'s'}</span></div></div>`}

/* ---------- routine notes ---------- */
/* RP (Renaissance Periodization) landmarks: [MEV, MAV top, MRV] sets/week. Back = upper back + lats. Lower back is not an RP landmark. */
const LM={Chest:[10,12,20,22],Back:[10,14,22,25],Shoulders:[8,16,22,26],Biceps:[8,14,20,26],Triceps:[6,10,14,18],Quadriceps:[8,12,18,20],Hamstrings:[6,10,16,20],Glutes:[0,4,12,16],Calves:[8,12,16,20],Abs:[0,16,20,25],'Lower Back':[0,3,8,12],Forearms:[2,4,12,15]};
const mrvOf=m=>m==='Shoulders'?((S.freq||3)>=5?35:(S.freq||3)>=4?30:26):LM[m][3];
const PICK={Chest:['inclinedb','cablefly'],Back:['tbar','pullup'],'Upper Back':['tbar','reardelt'],Lats:['pullup','latpd'],Shoulders:['latraise','reardelt'],Biceps:['preacher','hammer'],Triceps:['ohtri','skull'],Quadriceps:['legext','hack'],Hamstrings:['legcurl','rdl'],Glutes:['hipthrustm','bss'],Calves:['seatcalf','calf'],'Lower Back':['backext']};
function analyze(){const all=S.workouts,now=Date.now(),win=all.filter(w=>w.end>now-14*864e5);
 if(all.length<2)return{need:2-all.length};
 const span=win.length?(now-Math.min(...win.map(w=>w.start)))/864e5:0,perWk=span>=13?win.length/(span/7):(S.freq||3);
 const tot={};win.forEach(w=>{const l=muscleLoad(w.items);for(const k in l)tot[k]=(tot[k]||0)+l[k]});
 const wk={};for(const k of MUS.concat(['Lower Back']))wk[k]=win.length?(tot[k]||0)/win.length*perWk:0;const val=m=>m==='Back'?wk['Upper Back']+wk.Lats:(wk[m]||0);
 const inR=new Set(S.routines.flatMap(r=>r.items.map(i=>i.ex))),N=[];
 const sug=m=>(PICK[m]||[]).filter(id=>!inR.has(id)).slice(0,2);
 const r1=v=>Math.round(v),pl=m=>/s$/.test(m),be=m=>pl(m)?'are':'is',it_=m=>pl(m)?'they feel':'it feels';
 for(const m in LM){const[lo]=LM[m],mrv=mrvOf(m),v=val(m);
  if(m!=='Lower Back'&&m!=='Forearms'&&v<lo)N.push({k:'low:'+m,m,t:`${m} ${be(m)} getting about ${r1(v)} sets a week. RP's minimum for growth (MEV) is ${lo}.`,ex:sug(m)});
  else if(v>mrv)N.push({k:'high:'+m,m,t:`${m} ${be(m)} at about ${r1(v)} sets a week, past RP's typical recovery limit (MRV) of ${mrv}. If ${it_(m)} beat up or progress stalls, cut 4–6 sets.`,ex:[]})}
 const PUSHX=new Set(['ohp','dbohp']),PULLX=new Set(['facepull','reardelt']);let pu=0,pl_=0;win.forEach(w=>w.items.forEach(it=>{const e=exBy(it.ex),k=it.sets.filter(work).length;if(e.m==='Chest'||PUSHX.has(e.id))pu+=k;else if(e.m==='Upper Back'||e.m==='Lats'||PULLX.has(e.id))pl_+=k}));
 if(win.length){const pw=pu/win.length*perWk,pq=pl_/win.length*perWk;if(pw>8&&pw>1.5*Math.max(1,pq))N.push({k:'bal:push',m:'Upper Back',t:`About ${r1(pw)} pressing sets a week against ${r1(pq)} pulling sets (rows, pulldowns, face pulls). More pulling protects the shoulders and posture.`,ex:sug('Upper Back')})}
 if(wk.Quadriceps>8&&wk.Quadriceps>2*Math.max(1,wk.Hamstrings))N.push({k:'bal:legs',m:'Hamstrings',t:`Quads get about ${r1(wk.Quadriceps)} sets a week to ${r1(wk.Hamstrings)} for hamstrings. Closer to 1.5 to 1 is easier on the knees.`,ex:sug('Hamstrings')});
 const lastHit={};win.slice().sort((a,b)=>a.end-b.end).forEach(w=>w.items.forEach(i=>{const e=exBy(i.ex);[e.m].concat(secOf(e)).forEach(m=>(lastHit[m]=lastHit[m]||[]).push(w.end))}));
 for(const m in LM){if(m==='Back')continue;const v=val(m),days=new Set((lastHit[m]||[]).map(t=>dstr(new Date(t)))).size;if(span>=13&&v>=12&&days/(span/7)<1.3)N.push({k:'freq:'+m,m,t:`All ${r1(v)} weekly ${m.toLowerCase()} sets land on one day. Splitting them over two sessions gets more growth from the same sets.`,ex:[]})}
 const seen=new Set();for(const w of sorted())for(const it of w.items){if(seen.has(it.ex))continue;seen.add(it.ex);const ex=exBy(it.ex);if(ex.k!=='w')continue;
  const ss=exStats(it.ex);if(ss.length>=4){const l=ss.slice(-3).map(x=>x.best),prev=Math.max(...ss.slice(0,-3).map(x=>x.best));if(Math.max(...l)<=prev)N.push({k:'stall:'+it.ex,m:ex.m,t:`${ex.name} hasn't beaten its best in 3 sessions. Swap to a variation for a block, or ${cycOn()?'take the deload early':'take an easy week'}.`,ex:sug(ex.m).filter(x=>x!==it.ex)})}
  const fbs=S.workouts.filter(w=>w.items.some(i=>i.ex===it.ex)).sort((a,b)=>b.start-a.start).slice(0,2).map(w=>(w.items.find(i=>i.ex===it.ex).fb||{}).pain);
  if(fbs.length===2&&fbs.every(p=>p==='mod'||p==='bad'))N.push({k:'pain:'+it.ex,m:ex.m,t:`${ex.name} has caused joint pain two sessions running. Swap it for something that hits ${ex.m.toLowerCase()} without the pain.`,ex:sug(ex.m).filter(x=>x!==it.ex)})}
 const D=S.dismissed||{},cut=now-28*864e5,live=N.filter(x=>!(D[x.k]>cut));
 return{wk,perWk,n:win.length,proj:span<13,all:N,live}}
function vNotes(){const A=analyze();
 if(A.need)return `<div class="card notes"><b>Notes</b><p class="mute" style="margin:4px 0 0">Routine notes start after ${A.need} more workout${A.need>1?'s':''}.</p></div>`;
 const body=A.live.length?A.live.map(x=>`<div class="note1"><div class="sp"><div>${esc(x.t)}</div>${x.ex.length?`<div class="row" style="gap:6px;margin-top:6px">${x.ex.map(id=>`<button class="chip" data-a="openEx" data-ex="${esc(id)}">${esc(exBy(id).name)}</button>`).join('')}</div>`:''}</div><button class="ib" data-a="noteX" data-k="${esc(x.k)}" aria-label="Dismiss">×</button></div>`).join('')
  :`<p class="nonote">${A.all.length?'No further notes':'No notes'}</p>`;
 return `<div class="card notes"><div class="row"><b class="sp">Notes</b><span class="mute" style="font-size:12px">${A.proj?'projected at '+(S.freq||3)+' workouts/week':'last 2 weeks'}</span></div>${body}</div>`}

/* ---------- exercise how-to sheets ---------- */
const DG=(inner)=>`<svg viewBox="0 0 160 100" class="dg" role="img"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L9 5L1 9z" fill="var(--acc)"/></marker></defs><g fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
const AR=(d)=>`<path d="${d}" stroke="var(--acc)" stroke-width="2.2" marker-end="url(#ah)"/>`;
const FL=(y=88)=>`<line x1="6" y1="${y}" x2="154" y2="${y}" stroke="var(--line)" stroke-width="2"/>`;
const TX=(x,y,t)=>`<text x="${x}" y="${y}" fill="var(--acc)" stroke="none" font-size="9" font-family="Inter,sans-serif" font-weight="600">${t}</text>`;
const INFO={
hl:{t:'90/90 hip lift, full exhales',svg:DG(FL()+'<line x1="128" y1="20" x2="128" y2="88" stroke="var(--line)" stroke-width="2"/><circle cx="20" cy="78" r="7"/><path d="M27 81 L84 81 L88 52 L126 52"/><path d="M40 81 L62 84"/>'+AR('M84 94 Q96 90 92 80')+AR('M52 60 L52 72')+TX(56,62,'ribs down')+TX(64,98,'tailbone curls')),
 how:['Lie on your back with your feet flat on a wall, hips and knees both bent to 90°.','Press your heels lightly into the wall until you feel the backs of your thighs switch on.','Curl your tailbone just off the floor, a centimeter or two. Your low back should press into the floor.','Breathe in through your nose for about 4 s, then blow out through your mouth for 6–8 s until there is nothing left. The lower ribs should sink down and in.','Hold empty for 3 s, then take the next breath in without letting the ribs pop back up.'],
 avoid:['Lifting the hips high like a bridge: it is a small curl, not a lift.','Shrugging or tensing the neck to get the air out.','Feeling it mainly in your quads: press through the heels, not the toes.'],why:'The full exhale is what pulls the ribs down; the hamstrings and tailbone curl tip the pelvis back at the same time.'},
db:{t:'Dead bug with exhale',svg:DG(FL()+'<circle cx="20" cy="78" r="7"/><path d="M27 81 L84 81"/><path d="M44 81 L44 52"/><path d="M44 81 L12 64"/><path d="M84 81 L84 58 L104 58"/><path d="M84 81 L136 74"/>'+AR('M60 70 L60 78')+TX(40,98,'back stays flat')),
 how:['Lie on your back, arms pointing at the ceiling, knees bent at 90° over your hips.','Exhale fully so your ribs drop and your low back flattens gently into the floor.','Slowly reach one arm overhead and the opposite leg out, taking about 3 s.','Go only as far as your low back stays down; bring them back in 3 s and switch sides.'],
 avoid:['Letting the low back arch off the floor as the leg goes out.','Rushing: speed hides the arch.','Holding your breath; exhale as the limbs reach.'],why:'Trains the abs to hold the ribs and pelvis still while the limbs move, the same job they have when you stand and walk.'},
hf:{t:'Half-kneeling hip flexor stretch',svg:DG(FL()+'<circle cx="74" cy="14" r="7"/><path d="M74 21 L74 54"/><path d="M74 54 L56 86 L28 86"/><path d="M74 54 L104 56 L104 86"/><path d="M74 30 L86 44"/>'+AR('M60 46 Q64 60 74 62')+AR('M78 66 L94 66')+TX(10,48,'tuck pelvis')+TX(98,44,'shift forward')),
 how:['Kneel on one knee with a pad under it, the other foot flat in front, both knees at about 90°.','Tuck your pelvis under, as if pointing your belt buckle at your chin.','Squeeze the glute on the kneeling side hard.','Keeping the tuck, shift your hips forward a few centimeters until you feel a stretch at the front of the back hip.','Breathe slowly; keep the ribs down.'],
 avoid:['Leaning forward a long way and arching the low back: that stretches nothing useful.','Losing the glute squeeze.'],why:'Lengthens the hip flexors that pull the pelvis into a forward tip.'},
wa:{t:'Wall angels, ribs down',svg:DG('<rect x="30" y="4" width="100" height="90" rx="4" fill="var(--field)" stroke="none"/><circle cx="80" cy="18" r="7"/><path d="M80 25 L80 62 L70 92 M80 62 L90 92"/><path d="M70 34 L56 34 L56 18 M90 34 L104 34 L104 18"/><path d="M56 18 L50 6 M104 18 L110 6" stroke-dasharray="3 4" stroke-width="2"/>'+AR('M44 30 L44 12')+AR('M116 30 L116 12')),
 how:['Stand with your back against a wall, feet a little away from it, knees soft.','Exhale and gently flatten your low back toward the wall; head and upper back touch it too.','Put your arms in a goalpost shape: elbows at shoulder height, backs of the hands on the wall.','Slide the arms up the wall slowly, then back down, without the low back or ribs leaving their position.'],
 avoid:['Arching the low back to get the hands higher.','Forcing the hands to touch the wall if they cannot yet; go as high as the position allows.'],why:'Combines upper-back extension and shoulder-blade control while the ribs stay down.'},
ct:{t:'Chin tucks',svg:DG('<circle cx="70" cy="44" r="18" stroke-dasharray="4 4" stroke-width="2" stroke="var(--mute)"/><circle cx="60" cy="44" r="18"/><path d="M76 42 L82 46 L76 48"/><path d="M54 62 L54 92 M68 62 L66 92"/>'+AR('M104 30 L86 30')+TX(96,24,'straight back')),
 how:['Sit or stand tall, eyes level.','Glide your head straight back, as if making a double chin, without tipping your nose down.','You should feel the back of the neck lengthen and the front of the neck work gently.','Hold for the set time, then relax forward.'],
 avoid:['Nodding the head down instead of sliding it back.','Pushing so hard the throat feels squeezed.'],why:'Trains the deep neck flexors that hold the head back over the shoulders.'},
pc:{t:'Doorway pec stretch',svg:DG(FL()+'<path d="M56 6 L56 88" stroke="var(--line)" stroke-width="5"/><circle cx="82" cy="14" r="7"/><path d="M82 21 L82 58 L72 88 M82 58 L98 88"/><path d="M82 30 L58 30 L58 10"/>'+AR('M92 40 L110 40')+TX(96,34,'chest through')),
 how:['Stand in a doorway and put one forearm on the frame, elbow at shoulder height.','Step through with the same-side foot until you feel a stretch across the front of the chest and shoulder.','Keep your chin tucked and ribs down; do not let the low back arch.','Breathe; switch sides.'],
 avoid:['Pain at the front of the shoulder joint: lower the elbow a little.','Twisting the trunk away instead of stepping through.'],why:'Lengthens the chest muscles that pull the shoulders forward.'},
pc2:{t:'Doorway pec stretch, both arms',svg:DG(FL()+'<path d="M56 6 L56 88" stroke="var(--line)" stroke-width="5"/><circle cx="82" cy="14" r="7"/><path d="M82 21 L82 58 L72 88 M82 58 L98 88"/><path d="M82 30 L58 30 L58 10"/>'+AR('M92 40 L110 40')+TX(96,34,'chest through')),
 how:['Stand in a doorway and put both forearms on the frame, one on each side, elbows at shoulder height.','Step one foot through and lean your chest forward until you feel a stretch across both sides of the chest and the fronts of the shoulders.','Keep your chin tucked and ribs down; do not let the low back arch.','Breathe slowly and hold.'],
 avoid:['Pain at the front of the shoulder joint: lower the elbows a little.','Leaning so far that the low back arches; take a smaller step.'],why:'Lengthens both sides of the chest at once, the muscles that pull the shoulders forward.'},
sx:{t:'Seated thoracic extension',svg:DG('<path d="M60 88 L60 58 L104 58 M60 58 L60 30" stroke="var(--line)" stroke-width="4"/><path d="M104 58 L104 88" stroke="var(--line)" stroke-width="4"/><path d="M74 58 Q66 44 58 26"/><circle cx="54" cy="18" r="7"/><path d="M74 58 L100 58 L100 86"/>'+AR('M44 46 Q40 30 48 20')),
 how:['Sit tall with the top of the chair back at your shoulder blades.','Hands behind your head, elbows wide.','Exhale and arch your upper back over the chair back; keep the ribs from flaring.','Return slowly; repeat for the set time.'],avoid:['Arching from the low back instead of the upper back.'],why:'Restores the upper-back extension that sitting takes away.'},
st:{t:'Standing exhale, ribs down',svg:DG(FL()+'<circle cx="80" cy="14" r="7"/><path d="M80 21 L80 58 L74 88 M80 58 L86 88"/><path d="M80 30 L70 50 M80 30 L90 50"/>'+AR('M100 30 L100 46')+TX(104,40,'ribs drop')),
 how:['Stand with knees soft and a light glute squeeze.','Breathe out long and slow until the lower ribs drop toward the pelvis.','Breathe in through the nose while keeping them there.'],avoid:['Flattening by slumping the shoulders forward.'],why:'A quick reset of rib position during the day.'},
kw:{t:'Knee-to-wall ankle rocks',svg:DG(FL()+'<line x1="132" y1="10" x2="132" y2="88" stroke="var(--line)" stroke-width="4"/><path d="M98 88 L118 88"/><path d="M104 88 L128 58"/><path d="M128 58 L96 48"/><path d="M96 48 L92 16"/><circle cx="91" cy="10" r="6"/><path d="M96 48 L70 66 L60 88"/>'+AR('M112 50 L126 50')+TX(84,98,'heel stays down')),
 how:['Face a wall in a split stance, front toes a few centimeters from the wall.','Keeping the front heel flat, drive the knee forward over the 2nd–3rd toe until it touches the wall.','Rock back and repeat.','When it gets easy, inch the foot back. Track the farthest distance where the knee still reaches with the heel down.'],
 avoid:['The heel lifting.','The knee caving inward instead of tracking over the toes.'],why:'Ankle bend is usually the first thing that stops a deep squat.'},
sq:{t:'Supported deep squat hold',svg:DG(FL()+'<line x1="132" y1="10" x2="132" y2="88" stroke="var(--line)" stroke-width="5"/><path d="M78 88 L100 88"/><path d="M84 88 L104 62"/><path d="M104 62 L70 76"/><path d="M70 76 L86 38"/><circle cx="90" cy="30" r="7"/><path d="M84 44 L130 48"/>'),
 how:['Hold a doorframe, post or rack at your squat ladder level.','Feet shoulder-width or a bit wider, toes out 15–30°.','Sit straight down between your heels, letting the arms take as much weight as they need.','Stay at the bottom: shift side to side, breathe, let the hips sink.','Over the weeks, use the arms less.'],
 avoid:['Heels lifting (put a book under them instead; that is ladder level 1).','Knees caving in.'],why:'Time spent at the bottom is what builds the position; the support lets you get that time before the range is fully there.'},
mct:{t:'Circumlaryngeal self-massage',svg:DG('<circle cx="80" cy="18" r="14"/><path d="M68 32 L64 92 M92 32 L96 92"/><path d="M72 52 L80 62 L88 52 Z" fill="var(--field)"/><path d="M73 44 L87 44"/>'+'<circle cx="60" cy="50" r="7" stroke="var(--acc)" stroke-width="2" stroke-dasharray="3 3"/><circle cx="100" cy="50" r="7" stroke="var(--acc)" stroke-width="2" stroke-dasharray="3 3"/>'+AR('M80 68 L80 84')+TX(110,40,'circles')+TX(102,80,'ease down')),
 how:['Sit tall, jaw loose, lips together, teeth apart.','Find the hyoid bone (the small horseshoe-shaped bone just above the voice box, under the jaw) and the notch at the top of the voice box.','With thumb and middle finger either side, make small slow circles along the sides of the hyoid and into the soft space between it and the voice box. Light pressure: firm enough to move tissue, never painful.','Work down along the sides of the voice box.','Finish by gently easing the voice box downward a few millimeters and holding, while you hum quietly.'],
 avoid:['Pressing on the front of the throat or the pulse at the side of the neck.','Any pain, dizziness or coughing: stop.','Pushing hard: tight areas soften with time, not force.'],why:'Releases the muscles that pull the voice box up and tight in muscle tension dysphonia.'},
trill:{t:'Lip trills, gliding',svg:DG('<path d="M60 14 Q92 14 96 40 L104 50 L96 54 L98 62 Q96 66 92 66 L96 72 Q90 86 66 84"/><path d="M106 60 l6 -3 M108 64 l7 0 M106 68 l6 3" stroke="var(--acc)" stroke-width="2"/>'+AR('M118 80 Q130 60 142 40')+TX(124,94,'glide')),
 how:['Relax the lips and blow steady air so they buzz ("brrr").','If the lips stall, press lightly on your cheeks beside the corners of the mouth.','Add voice and glide from low to high and back on each breath.','Keep the volume easy; the buzz does the work.'],avoid:['Pushing harder air to keep the buzz going; relax the lips instead.'],why:'The partly closed lips create back-pressure, so the vocal folds vibrate with less effort.'},
straw:{t:'Straw phonation',svg:DG('<path d="M60 14 Q92 14 96 40 L104 50 L96 54 L98 62 Q96 66 92 66 L96 72 Q90 86 66 84"/><path d="M100 60 L146 64" stroke-width="4"/><path d="M118 74 q6 -6 12 0 t12 0" stroke="var(--acc)" stroke-width="2"/>'+TX(112,52,'"oo"')),
 how:['Hold a normal drinking straw between your lips, sealed around it, and breathe in through the nose.','Make a steady, comfortable "oo" through the straw for a full breath; repeat once.','Then glide slowly low to high to low.','Optional harder version: put the far end 2–5 cm under water in a glass and keep the bubbles steady.'],avoid:['Puffing the cheeks out.','Straining at the top of the glide.'],why:'The straw raises back-pressure so the folds close with less force: the most-studied home voice exercise.'},
mm:{t:'Resonant "mm-hmm"',svg:DG('<path d="M60 14 Q92 14 96 40 L104 50 L96 54 L98 62 Q96 66 92 66 L96 72 Q90 86 66 84"/><path d="M106 44 l6 -2 M106 62 l7 1" stroke="var(--acc)" stroke-width="2"/>'+TX(114,58,'buzz')),
 how:['Say "mm-hmm" the way you would agree with someone, at your normal speaking pitch.','Aim the buzz at your lips and the front of your face, not your throat.','Repeat it easily; then extend it into a short phrase on the same buzz ("mm-hmm, one, two").'],avoid:['Pushing the pitch down or getting louder to feel the buzz.'],why:'Resonant voice: easy fold closure with a strong front-of-face buzz, which carries into speech.'},
mask:{t:'Heat mask',svg:DG('<circle cx="80" cy="54" r="30"/><rect x="48" y="40" width="64" height="16" rx="8" fill="var(--field)"/><path d="M60 30 q4 -6 0 -12 M80 30 q4 -6 0 -12 M100 30 q4 -6 0 -12" stroke="var(--acc)" stroke-width="2"/>'),
 how:['Warm the mask exactly as its directions say; test on the inside of your wrist first.','Lie or sit back with your eyes closed and place it over both eyes.','Keep it on for the full 10 minutes: the oil in the glands needs sustained heat to soften.','Straight afterwards, do the blink exercise to clear the softened oil.'],avoid:['Overheating it: warm, never hot.','Stopping early; short heat does little.'],why:'Steady heat softens thickened oil in the eyelid glands so it can flow onto the eye.'},
bk:{t:'Complete blinks, far focus',svg:DG('<path d="M30 50 Q50 30 70 50 Q50 70 30 50 Z"/><circle cx="50" cy="50" r="7"/><path d="M90 50 Q110 60 130 50"/><path d="M90 50 Q110 40 130 50" stroke-dasharray="3 3" stroke-width="2"/>'+TX(36,80,'open')+TX(96,80,'fully closed')),
 how:['Look at something at least 6 m away.','Close your eyes gently until the lids fully meet.','Pause 2 s, then squeeze gently for 2 s, then open.','Repeat 10 times.'],avoid:['Half blinks: the lids must touch.','Squeezing hard enough to scrunch the face.'],why:'Screens cut both how often and how fully you blink; complete blinks push the oil out across the eye.'}};
const IMAP={hl:'hl',hl5:'hl',hl3:'hl',db:'db',db5:'db',hf:'hf',hf5:'hf',hf3:'hf',wa:'wa',wa5:'wa',wa3:'wa',ct:'ct',ct5:'ct',ct3:'ct',ctd:'ct',pc:'pc',pc5:'pc2',sx:'sx',st:'st',kw:'kw',kw5:'kw',sq:'sq',sq5:'sq',sqh:'sq',v_mct:'mct',v_trill:'trill',v_straw:'straw',v_res:'mm',e_mask:'mask',bk:'bk'};
function infoSheet(k){const I=INFO[k];if(!I)return;$('#modal').innerHTML=`<div class="ov"><div class="sheet"><div class="row"><h2 class="sp">${esc(I.t)}</h2><button class="btn sm" data-a="closeM">Close</button></div>
 ${vidA(VIDP[k],'btn sm','▶ Watch a demo video')}<div class="dgwrap">${I.svg}</div><b>How to</b><ol class="howl">${I.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><b>Avoid</b><ul class="howl">${I.avoid.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="mute" style="margin:10px 0 0">${esc(I.why)}</p></div></div>`}
const TL={rp:['Rib flare + pelvic tilt','2–4 weeks for the new rib and pelvis position to feel automatic; 6–12 weeks for a visible change in resting posture. This is a coaching estimate: there are no good trials on rib flare specifically.'],
 neck:['Forward head','Measurable change in about 4 weeks; larger changes after 8+ weeks. Average improvement in trials is about 3–4° of head angle. Based on meta-analyses of exercise programs, evidence rated low to moderate.'],
 squat:['Deep squat','Ankle range improves a few degrees over 3–6 weeks of daily work. Reaching an unsupported deep squat usually takes 2–6 months depending on your limiter. Ankle gains in trials are small, so the hip and time-at-bottom parts carry more of it. Coaching estimate.'],
 voice:['Voice (MTD)','Some change can show within one practice session. With a voice therapist, people average about 5–12 sessions over roughly 6–8 weeks. Practicing alone without feedback is usually slower, so plan on 8–12 weeks.'],
 eyes:['Eyes (MGD)','Symptoms often ease within 2–4 weeks of daily heat. Gland function and tear film take about 8–12 weeks. Results depend heavily on doing it every day.']};
const tlCard=ks=>`<div class="card"><b>Projected timeline</b>${ks.map(k=>`<div style="margin-top:8px"><b style="font-size:14px">${TL[k][0]}</b><p class="mute" style="margin:2px 0 0">${TL[k][1]}</p></div>`).join('')}</div>`;

