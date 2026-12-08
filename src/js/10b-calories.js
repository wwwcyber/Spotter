/* ---------- calorie tracking (the alternative to Seth's plan) ---------- */
const calOn=()=>!!(S.nut&&S.nut.plan==='cal');
const ACT=[[1.2,'Mostly sitting'],[1.375,'Light · 1–3 workouts/wk'],[1.55,'Moderate · 3–5/wk'],[1.725,'Very active · 6–7/wk']];
const GOAL=[[-500,'Lose ~1 lb/wk'],[-250,'Lose ~½ lb/wk'],[0,'Maintain'],[250,'Gain ~½ lb/wk']];
const saveW=()=>put('wlog',{w:S.wlog||{}});
function calBW(){const own=n(S.nut.bw),w=own||n(S.bw);if(!w)return null;return((own?S.nut.bwu:S.bwu)||S.units)==='kg'?w:w/2.2046}
function calBMR(){const c=S.nut.cal||{},kg=calBW();if(!kg||!n(c.age)||!n(c.ht)||!c.sex)return null;const cm=c.htu==='cm'?n(c.ht):n(c.ht)*2.54;return 10*kg+6.25*cm-5*n(c.age)+(c.sex==='m'?5:-161)}
function calTarget(){const c=S.nut.cal||{};if(n(c.custom))return n(c.custom);const b=calBMR();if(!b)return null;return Math.max(c.sex==='f'?1200:1500,Math.round((b*(c.act||1.375)+(c.goal??-250))/10)*10)}
const calTxt=()=>{const t=calTarget();if(wwOn())return wwTxt();return t?`Daily target: <b>${t.toLocaleString()} kcal</b>${n((S.nut.cal||{}).custom)?' (set by you)':''}`:'Fill in the fields above to get a target'};
function secCal(){const c=S.nut.cal||(S.nut.cal={}),kg=S.units==='kg',inch=n(c.ht);
 return `<p class="mute" style="margin:0 0 10px">Estimated with the Mifflin-St Jeor equation (a standard formula for resting energy use) times your activity level, plus your goal.</p><div style="display:grid;gap:10px">
 ${n(S.nut.bw)||n(S.bw)?'':`<input class="f" inputmode="decimal" data-f="nbw" placeholder="Body weight (${S.units})">`}
 <div class="row"><span class="sp">Sex</span>${[['m','Male'],['f','Female']].map(([v,l])=>`<button class="chip ${c.sex===v?'on':''}" data-a="calSex" data-v="${v}">${l}</button>`).join('')}</div>
 <label class="row"><span class="sp">Age</span><input class="f" style="width:90px" inputmode="numeric" data-f="calage" value="${esc(c.age||'')}"></label>
 ${kg?`<label class="row"><span class="sp">Height (cm)</span><input class="f" style="width:90px" inputmode="decimal" data-f="calcm" value="${c.htu==='cm'?esc(c.ht||''):''}"></label>`:`<div class="row"><span class="sp">Height</span><input class="f" style="width:70px" inputmode="numeric" data-f="calft" placeholder="ft" value="${inch&&c.htu!=='cm'?Math.floor(inch/12):''}"><input class="f" style="width:70px" inputmode="decimal" data-f="calin" placeholder="in" value="${inch&&c.htu!=='cm'?r1(inch%12):''}"></div>`}
 <label class="row"><span class="sp">Activity</span><select class="f" style="width:auto;max-width:60%" data-f="calact">${ACT.map(([v,l])=>`<option value="${v}" ${(c.act||1.375)==v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="row"><span class="sp">Goal</span><select class="f" style="width:auto" data-f="calgoal">${GOAL.map(([v,l])=>`<option value="${v}" ${(c.goal??-250)==v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="row"><span class="sp">Or set your own target</span><input class="f" style="width:110px" inputmode="numeric" data-f="calcus" placeholder="kcal" value="${esc(c.custom||'')}"></label>
 <p id="calt" style="margin:0">${calTxt()}</p></div>`}
const calRefresh=()=>{saveNut();const e=$('#calt');if(e)e.innerHTML=calTxt()};
/* weigh-ins: a smoothed trend, so daily water swings don't drive decisions */
function wTrend(){const ks=Object.keys(S.wlog||{}).sort();let t=null;return ks.map(k=>{const w=+S.wlog[k];t=t==null?w:t+.1*(w-t);return{d:k,w,t}})}
function wRate(tr){if(tr.length<2)return null;const z=tr[tr.length-1],a=tr.find(x=>x.d>=dkAdd(z.d,-21))||tr[0],days=(new Date(z.d)-new Date(a.d))/864e5;return days>=7?(z.t-a.t)/days*7:null}
function calSuggest(){const tr=wTrend();if(tr.length<8)return null;const z=tr[tr.length-1],from=dkAdd(z.d,-21),a=tr.find(x=>x.d>=from);if(!a||(new Date(z.d)-new Date(a.d))/864e5<18)return null;
 const days=[];for(let d=from;d<=z.d;d=dkAdd(d,1)){const L=(S.nlog||{})[d];if(L&&L.length)days.push(dTot(d).k)}if(days.length<14)return null;
 const avg=days.reduce((x,y)=>x+y,0)/days.length,perDay=(z.t-a.t)/((new Date(z.d)-new Date(a.d))/864e5),kcalPer=S.units==='kg'?7700:3500,tdee=avg-perDay*kcalPer,c=S.nut.cal||{},sug=Math.round((tdee+(c.goal??-250))/10)*10,t=calTarget();
 return t&&Math.abs(sug-t)>=100?{tdee:Math.round(tdee/10)*10,sug:Math.max(c.sex==='f'?1200:1500,sug)}:null}
function calRow(e){const f=fBy(e.f),qa=e.qa,out=f.g==='out',k=qa?qa.k*e.q:out?(e.sq!=null?e.sq:sqOf(f))*100:kcalOf(f)*e.q,p=qa?(qa.p||0)*e.q:f.p*(out?1:e.q);
 return `<div class="nrow"><div class="sp"><div style="font-weight:500">${esc(qa?(qa.n||'Quick add'):f.n)}</div><div class="mute" style="font-size:13px">${qa?'':e.sw?`Swig · ${r1(e.q*8)} fl oz · `:out?'':`${r1(e.q)} × ${esc(f.s)} · `}${Math.round(k)} kcal${p?' · '+r1(p)+' g protein':''}</div></div><button class="ib" data-a="nAdj" data-i="${e.i}" data-d="-1" aria-label="Less">−</button><button class="ib" data-a="nAdj" data-i="${e.i}" data-d="1" aria-label="More">+</button></div>`}
function vKcal(){if(NV==='set')return vCalSet();if(NV==='wt')return vWeight();
 const today=dk(Date.now());if(!ND||ND>today)ND=today;const k=ND,T=dTot(k),tg=calTarget(),pt=pTgt(),E=nList(k),left=tg?tg-T.k:null,sug=k===today?calSuggest():null,tr=wTrend(),last=tr[tr.length-1],rate=wRate(tr);
 const lbl=k===today?'Today':k===dkAdd(today,-1)?'Yesterday':(()=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})})();
 return nNav()+`<div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="nDay" data-d="-1" aria-label="Previous day">‹</button><b class="sp" style="text-align:center">${lbl}</b><button class="btn sm" data-a="nDay" data-d="1" ${k>=today?'disabled style="opacity:.35"':''} aria-label="Next day">›</button></div>
 <div class="npanel">${tg?`<div class="row" style="align-items:flex-end"><div class="sp"><span class="pnx" style="display:block">${left>=0?'Left':'Over'}</span><b class="bkh">${Math.abs(Math.round(left)).toLocaleString()}</b><span class="pnx" style="margin-left:6px">kcal</span></div><span class="pnx" style="text-align:right">${Math.round(T.k).toLocaleString()} eaten<br>of ${tg.toLocaleString()}</span></div><div class="ndots" style="margin-top:12px"><i class="${left<0?'ov':'f'}" style="flex:none;width:${Math.min(100,T.k/tg*100)}%"></i></div>`:'<p class="pnx" style="margin:0">Set up your calorie target under Settings.</p>'}
 <p class="pnx" style="margin:12px 0 0">${Math.round(T.p)} g protein${pt?' of '+pt[0]+'–'+pt[1]+' g':''}</p></div>
 ${k===today?(S.wlog||{})[today]?`<div class="card"><div class="row" style="font-size:15px"><span class="sp">Weighed in: <b>${S.wlog[today]} ${S.units}</b></span><span class="mute">trend ${r1(last.t)}${rate!=null?` · ${rate>0?'+':'−'}${r1(Math.abs(rate))} ${S.units}/wk`:''}</span></div></div>`:`<div class="card"><div class="row"><input class="f sp" id="wIn" inputmode="decimal" placeholder="Today's weight (${S.units})" style="width:0"><button class="btn pri" data-a="wLog">Weigh in</button></div></div>`:''}
 ${sug?`<div class="card nsug"><b>Suggested target: ${sug.sug.toLocaleString()} kcal</b><p class="mute" style="margin:4px 0 10px">From your last 3 weeks of logging and weight trend, your maintenance looks like about ${sug.tdee.toLocaleString()} kcal a day.</p><button class="btn sm pri" data-a="calUse" data-v="${sug.sug}">Use ${sug.sug.toLocaleString()}</button></div>`:''}
 <div class="card">${E.length?E.map(calRow).join(''):'<p class="mute" style="margin:0 0 4px">Nothing logged.</p>'}<div class="row" style="margin-top:10px"><button class="btn pri sp" data-a="nAddOpen">Add food</button><button class="btn sp" data-a="qaOpen">Quick add</button></div></div>`}
function wChart(tr){if(tr.length<2)return'';const W=320,H=120,ws=tr.flatMap(x=>[x.w,x.t]),mn=Math.min(...ws),mx=Math.max(...ws),r=mx-mn||1,X=i=>8+i/(tr.length-1)*(W-16),Y=v=>H-10-(v-mn)/r*(H-20);
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true">${tr.map((x,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(x.w).toFixed(1)}" r="2.5" fill="var(--mute)"/>`).join('')}<polyline points="${tr.map((x,i)=>X(i).toFixed(1)+','+Y(x.t).toFixed(1)).join(' ')}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/></svg>`}
function vWeight(){const tr=wTrend(),last=tr[tr.length-1],rate=wRate(tr);
 return nNav()+`<div class="card"><div class="row"><input class="f sp" id="wIn" inputmode="decimal" placeholder="Weight (${S.units})" style="width:0"><input class="f" type="date" id="wDate" value="${dk(Date.now())}" style="width:auto"><button class="btn pri" data-a="wLog">Save</button></div></div>
 ${last?`<div class="card"><div class="row"><span class="sp">Trend <b>${r1(last.t)} ${S.units}</b></span><span class="mute">${rate!=null?`${rate>0?'+':'−'}${r1(Math.abs(rate))} ${S.units} a week`:'Needs a week of weigh-ins'}</span></div>${wChart(tr.slice(-60))}<p class="mute" style="margin:8px 0 0;font-size:13px">Dots are weigh-ins; the line is the smoothed trend, which ignores day-to-day water swings.</p></div>
 <div class="card bgr">${tr.slice().reverse().slice(0,30).map(x=>`<div class="row btr"><span class="sp">${bDate(x.d)}</span><b>${x.w} ${S.units}</b><button class="ib" data-a="wtDel" data-d="${x.d}" aria-label="Delete">×</button></div>`).join('')}</div>`:'<p class="mute">No weigh-ins yet.</p>'}`}
function vCalSet(){return nNav()+`<h2 style="margin-top:6px">Tracking style</h2><div class="card">${planPick()}</div><h2>Calorie target</h2><div class="card">${secCal()}</div><h2>Protein</h2><div class="card">${secPro()}</div><h2>Diet and allergies</h2><div class="card">${secDiet()}</div>
 <button class="btn wide danger" data-a="nOff" style="margin-top:8px">Turn off nutrition tracking</button>`}
const planPick=()=>`<div style="display:grid;gap:10px">${[['cal','Calorie tracking','Generic calorie tracking: a daily calorie target, food log and weigh-ins.'],['seth',"Seth's plan","Free and Counted foods, a weekly bank of squares. No calories, no weigh-ins; calibrated by DEXA scans."],...(WWOK?[['ww','WW style','Points weighted by calories, sugar and saturated fat, lowered by protein. Zero-point foods and weigh-ins.']]:[])].map(([v,t,d])=>`<button class="btn wide ${(S.nut.plan||'seth')===v?'pri':''}" style="min-height:62px;flex-direction:column;align-items:flex-start;gap:0;padding:10px 16px;text-align:left" data-a="nPlan" data-v="${v}"><span style="font-size:17px">${t}</span><span style="font-weight:400;opacity:.8">${d}</span></button>`).join('')}</div><div style="display:flex;flex-wrap:wrap;column-gap:18px"><button class="lnk" data-a="why" data-v="plan">ⓘ Seth's plan explained</button>${WWOK?'<button class="lnk" data-a="why" data-v="ww">ⓘ WW style explained</button>':''}</div><p class="mute" style="margin:8px 0 0">Switching keeps your food log. Settings for each style stay saved.</p>`;
function qaOpen(){$('#modal').innerHTML=`<div class="ov"><div class="sheet nutsh"><h2>Quick add</h2><div style="display:grid;gap:10px"><input class="f" id="qaN" placeholder="Name (optional)"><div class="row"><input class="f sp" id="qaK" inputmode="numeric" placeholder="Calories" style="width:0"><input class="f sp" id="qaP" inputmode="decimal" placeholder="Protein g (optional)" style="width:0"></div></div><div class="row" style="margin-top:16px"><button class="btn sp" data-a="closeM">Cancel</button><button class="btn pri sp" data-a="qaSave">Add</button></div></div></div>`}
async function calClick(a,b){
 if(a==='calSex'){(S.nut.cal||(S.nut.cal={})).sex=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='calUse'){(S.nut.cal||(S.nut.cal={})).custom=+b.dataset.v;saveNut();render();toast('Target updated');return true}
 if(a==='wLog'){const v=n($('#wIn').value);if(!v){toast('Enter a weight');return true}const d=($('#wDate')&&$('#wDate').value)||dk(Date.now());(S.wlog||(S.wlog={}))[d]=v;saveW();render();toast('Weight saved');return true}
 if(a==='wtDel'){if(S.wlog){delete S.wlog[b.dataset.d];saveW();render()}return true}
 if(a==='qaOpen'){qaOpen();return true}
 if(a==='qaSave'){const k=n($('#qaK').value);if(!k){toast('Enter calories');return true}nAdd(ND,'qa',1,{qa:{n:$('#qaN').value.trim(),k,p:n($('#qaP').value)},sq:0});closeM();render();return true}
 return false}
function calField(f,t){const c=S.nut.cal||(S.nut.cal={});
 if(f==='calage'){c.age=t.value;calRefresh();return true}
 if(f==='calcm'){c.ht=t.value;c.htu='cm';calRefresh();return true}
 if(f==='calft'||f==='calin'){const ft=n($('[data-f=calft]').value),i=n($('[data-f=calin]').value);c.ht=ft*12+i||'';c.htu='in';calRefresh();return true}
 if(f==='calact'){c.act=+t.value;calRefresh();return true}
 if(f==='calgoal'){c.goal=+t.value;calRefresh();return true}
 if(f==='calcus'){c.custom=t.value;calRefresh();return true}
 return false}
