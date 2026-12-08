/* ---------- WW style (dev only): points weighted by calories, sugar, saturated fat and protein; zero-point foods; weigh-ins ---------- */
const wwOn=()=>!!(S.nut&&S.nut.plan==='ww');
const WWOK=!/\/beta\//.test(location.pathname);
/* sugar per serving, g, for foods where it moves the points; fruit and vegetables are zero-point anyway */
const SUG={soda:39,ojuice:21,ajuice:24,cjuice:9,gjuice:36,sport:34,lattes:35,wine:1,candy:20,dchoc:5,mchoc:15,lindor:6,icecr:28,cake:35,pastry:15,muffin:30,donut:12,gbar:8,honey:17,cookie:9,gcookie:20,gcookie4:30,cereal:12,granola:12,fyog:20,pbar:5,outsh:15,dfruit:12,pinec:30,milk1:12,skim:12,milk2:12,milkw:12,kefir:12,gyog2:8,cott:8,oatm:7,soym:1,premier:1,oikos:1,myp:1,quesa:3,avotoast:2,gbread:2,pizza:4,shin:4,bagel:6,wbread:3,wwbread:4,crack:1,pretz:1,ketch:4,hummus:0,pb:3,granb:12,sweetp:6,corn:6,o_pz2:8,o_pxg:20,o_pxp:30,o_cfs:6,o_cff:7,o_bur:5,o_cal:6,o_mon:8,o_caf:6,o_pzw:30,out_l:10,out_s:20,out_b:35};
const sugOf=f=>SUG[f.id]!=null?SUG[f.id]:has(f,'a')?Math.round((f.k||0)*.5/4):0;
/* zero-point foods, modeled on WW's published list: fruit, non-starchy vegetables, corn and peas, eggs, skinless chicken and turkey breast, fish and shellfish, beans and lentils, tofu, tempeh, edamame, plain nonfat Greek yogurt */
const WWZ=new Set(['chk','turk','egg','eggw','salmon','tuna','sard','mack','trout','wfish','shrimp','tofu','tempeh','edam','lent','bbean','kbean','chick','gyog','corn','peas','vegany','pickle','ctom']);
const wwZero=f=>WWZ.has(f.id)||(f.g==='veg'&&has(f,'v'))||(f.g==='fruit'&&!['dfruit','pinec'].includes(f.id));
const wwPts=f=>Math.max(0,Math.round((f.k||0)*.0305+(f.sf||0)*.275+sugOf(f)*.12-(f.p||0)*.098));
const wwFromK=k=>Math.max(23,Math.round((k-700)*.0305));
const wwCalc=()=>{const t=calTarget();return t?wwFromK(t):null};
const wwDay=()=>n((S.nut.ww||{}).daily)||wwCalc()||30;
const UN=()=>wwOn()?'points':'squares',US=()=>wwOn()?'pt':'sq',LBF=()=>wwOn()?'Zero':'Free',LBC=()=>wwOn()?'Points':'Counted';
const wwTxt=()=>{const c=wwCalc(),own=n((S.nut.ww||{}).daily);return c||own?`<b>${wwDay()} points a day</b>, ${wwDay()*7} a week${own?' (set by you)':c?` · from about ${calTarget().toLocaleString()} kcal`:''}`:'Fill in the fields above to get your daily points'};
/* Today: weigh-in and suggestion */
function wwToday(k){const today=dk(Date.now());if(k!==today)return'';const tr=wTrend(),last=tr[tr.length-1],rate=wRate(tr),sug=calSuggest(),sp=sug?wwFromK(sug.sug):null;
 return ((S.wlog||{})[today]?`<div class="card"><div class="row" style="font-size:15px"><span class="sp">Weighed in: <b>${S.wlog[today]} ${S.units}</b></span><span class="mute">trend ${r1(last.t)}${rate!=null?` · ${rate>0?'+':'−'}${r1(Math.abs(rate))} ${S.units}/wk`:''}</span></div></div>`:`<div class="card"><div class="row"><input class="f sp" id="wIn" inputmode="decimal" placeholder="Today's weight (${S.units})" style="width:0"><button class="btn pri" data-a="wLog">Weigh in</button></div></div>`)
 +(sp&&sp!==wwDay()?`<div class="card nsug"><b>Suggested: ${sp} points a day</b><p class="mute" style="margin:4px 0 10px">From 3 weeks of logging and your weight trend, maintenance looks like about ${sug.tdee.toLocaleString()} kcal a day.</p><button class="btn sm pri" data-a="wwUse" data-v="${sp}">Use ${sp}</button></div>`:'')}
/* weekly strip as bars with tick marks */
function wwStrip(bs){const ws=S.nut.ws||0,DN=['S','M','T','W','T','F','S'],H=84,sh=Math.max(0,bs.share),fut=bs.nd>1?bs.over/(bs.nd-1):0,M=Math.max(bs.per*1.35,sh*1.15,...bs.sp.map(v=>v*1.05),1),tk=M>90?10:5,px=v=>(Math.max(0,v)/M*H).toFixed(1);
 const seg=(from,v,c)=>v>0?`<b class="${c}" style="bottom:${px(from)}px;height:${px(v)}px"></b>`:'',line=v=>`<u style="bottom:${px(v)}px"></u>`;
 return `<div class="bk">${bs.keys.map((d,i)=>{let c='',cls='';
  if(i<bs.si)cls=' n';
  else if(i<bs.idx){const s=bs.sp[i];c=seg(0,Math.min(s,bs.per),'f')+seg(bs.per,s-bs.per,'o')+line(bs.per)}
  else if(i===bs.idx){const fill=Math.min(bs.today,sh);c=seg(0,fill,'f')+seg(fill,bs.today-fill,'o')+line(sh)}
  else{c=seg(0,Math.min(sh,fut),'x')+line(sh)}
  return `<div class="bkc ${i===bs.idx?'t':''}"><div class="wwt${cls}" style="height:${H}px;--t:${(tk/M*H).toFixed(2)}px">${c}</div><span class="bkd">${DN[(ws+i)%7]}</span></div>`}).join('')}</div><p class="pnx" style="margin:6px 0 0;font-size:12px;opacity:.8">Ticks every ${tk} points · white line is that day's share</p>`}
function wBody(){const tr=wTrend(),last=tr[tr.length-1],rate=wRate(tr);
 return `<div class="card"><div class="row"><input class="f sp" id="wIn" inputmode="decimal" placeholder="Weight (${S.units})" style="width:0"><input class="f" type="date" id="wDate" value="${dk(Date.now())}" style="width:auto"><button class="btn pri" data-a="wLog">Save</button></div></div>
 ${last?`<div class="card"><div class="row"><span class="sp">Trend <b>${r1(last.t)} ${S.units}</b></span><span class="mute">${rate!=null?`${rate>0?'+':'−'}${r1(Math.abs(rate))} ${S.units} a week`:'Needs a week of weigh-ins'}</span></div>${wChart(tr.slice(-60))}<p class="mute" style="margin:8px 0 0;font-size:13px">Dots are weigh-ins; the line is the smoothed trend, which ignores day-to-day water swings.</p></div>
 <div class="card bgr">${tr.slice().reverse().slice(0,30).map(x=>`<div class="row btr"><span class="sp">${bDate(x.d)}</span><b>${x.w} ${S.units}</b><button class="ib" data-a="wtDel" data-d="${x.d}" aria-label="Delete">×</button></div>`).join('')}</div>`:'<p class="mute">No weigh-ins yet.</p>'}`}
function secWW(){return `<div class="row"><span class="sp">Daily points<span class="mute" style="display:block;font-size:13px">${wwCalc()?`Calculated: ${wwCalc()}`:'Fill in your details below'}</span></span><button class="ib" data-a="wwAdj" data-d="-1" aria-label="Fewer">−</button><b style="min-width:40px;text-align:center">${wwDay()}</b><button class="ib" data-a="wwAdj" data-d="1" aria-label="More">+</button></div>${n((S.nut.ww||{}).daily)?'<button class="btn sm" data-a="wwReset" style="justify-self:start">Use the calculated amount</button>':''}`}
const WHYW=[['ww','WW style explained'],['dens','What the colours mean']];
const WWX=`<p><b>What it is.</b> A points system in the style of Weight Watchers (WW). It's an approximation built into Spotter, not WW's program or its official values.</p>
<p><b>How a food's points are set.</b> Points start from calories. Saturated fat and sugar push them up; protein pulls them down:</p><p style="font-size:14px">points ≈ calories × 0.0305 + sat fat (g) × 0.275 + sugar (g) × 0.12 − protein (g) × 0.098</p><p>The result is rounded and never goes below zero. These are the weightings from WW's 2015 SmartPoints system as published by people who reverse-engineered it. Two foods with the same calories can land far apart: a 160-calorie Premier shake is 2 points, a 150-calorie soda is 9.</p>
<p><b>Zero-point foods</b> are logged but not limited, modeled on WW's list:</p><p>• fruit and non-starchy vegetables, plus corn and peas</p><p>• eggs, skinless chicken and turkey breast</p><p>• fish and shellfish</p><p>• beans, lentils, tofu, tempeh and edamame</p><p>• plain nonfat Greek yogurt</p><p>You can move any food in My foods or change its points.</p>
<p><b>Your daily points</b> come from your calorie target: the Mifflin-St Jeor equation (a standard estimate of resting energy use), times your activity level, plus your goal. About 700 calories a day are set aside for zero-point foods. The rest converts at 0.0305 points per calorie, with a floor of 23. It's a starting estimate, which is what the weigh-ins are for.</p>
<p><b>Banked by the week.</b> Like Seth's plan, points work as a weekly budget. Going over spills into the coming days, and unused points spread across the days left.</p>
<p><b>Weigh-ins.</b> Daily weight swings 1–2 kg with water, salt and glycogen (stored carbohydrate), so the app follows a smoothed trend. After about 3 weeks of weigh-ins and 14 logged days, it compares what you ate with how the trend moved, estimates your real maintenance, and suggests a new daily points figure. You choose whether to use it. Scans on the Body tab are charted but don't change anything in this style.</p>`;
WHYT.ww=WWX;
function wwClick(a,b){
 if(a==='wwUse'){(S.nut.ww||(S.nut.ww={})).daily=+b.dataset.v;saveNut();render();toast('Daily points updated');return true}
 if(a==='wwAdj'){(S.nut.ww||(S.nut.ww={})).daily=Math.max(10,wwDay()+(+b.dataset.d));saveNut();render();return true}
 if(a==='wwReset'){if(S.nut.ww)delete S.nut.ww.daily;saveNut();render();return true}
 return false}
