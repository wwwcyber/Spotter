/* ---------- workout view ---------- */
function newSet(tw='',tr='',t='n'){return{w:'',r:'',tw,tr,t,done:false}}
function startFrom(name,items,ubf){S.active={id:uid(),name,start:Date.now(),items,ubf:!!ubf};saveActive();V='workout';render();window.scrollTo(0,0)}
function startRoutine(r){startFrom(r.name,r.items.map(i=>({ex:i.ex,base:i.ex,alts:(i.alts||[]).length?[i.ex].concat(i.alts):[],rest:i.rest??S.rest,note:'',sets:norm(JSON.parse(JSON.stringify(i))).sets.map(s=>newSet(s.w||'',s.r||'',s.t||'n'))})).map(it=>(carryF(it),it)),r.ubf);coachStart(r.name)}
function ph(it,j,f){const c=it.sets[j];if(f==='w'&&c.cw!=null&&c.cw!=='')return c.cw;if(f==='r'&&c.cr!=null&&c.cr!=='')return c.cr;const p=(lastMap()[it.ex]||[])[j];const s=it.sets[j],u=it.sets[j-1];if(f==='w')return(p&&p.w)||s.tw||(u&&(u.w||u.tw))||'';return s.tr||(p&&p.r)||(u&&(u.r||u.tr))||''}
function lastRoutineTxt(){
 const w=S.workouts.reduce((a,x)=>(!a||x.start>a.start)?x:a,null);if(!w)return'';
 const d=Math.round((new Date().setHours(0,0,0,0)-new Date(w.start).setHours(0,0,0,0))/864e5);
 const when=d<=0?'today':d===1?'yesterday':d+' days ago';
 return `<div class="card" style="padding:10px 14px;margin-bottom:10px"><span class="mute">Last workout</span> <b>${esc(w.name||'Workout')}</b> <span class="mute">· ${when}</span></div>`}
function vWorkout(){
 if(S.active)return vActive();
 const rs=S.routines.map(r=>`<div class="card"><div class="row"><b class="sp" style="font-size:18px">${esc(r.name)}</b><button class="btn sm" data-a="editR" data-id="${r.id}">Edit</button></div><p class="mute" style="margin:6px 0 12px">${esc(r.items.map(i=>exBy(i.ex).name).join(', '))||'No exercises yet'}</p><button class="btn pri wide" data-a="startR" data-id="${r.id}">Start ${esc(r.name)}</button></div>`).join('');
 return bkNag()+lastRoutineTxt()+`<button class="btn pri wide" data-a="startEmpty" style="min-height:52px;font-size:17px">Start empty workout</button>
 <div class="row" style="margin-top:8px"><h2 class="sp">Routines</h2><button class="btn sm" data-a="newR">New routine</button></div>
 ${rs||`<div class="card empty"><p>No routines yet.</p><button class="btn pri" data-a="obOpen">Set up routines for me</button><p class="mute">Answer a few questions and get routines with starting weights, or make your own with New routine.</p></div>`}`}
function vActive(){
 const A=S.active,lm=lastMap();
 const cards=A.items.map((it,i)=>{const ex=exBy(it.ex),h=heads(ex.k,ex);let c=0;
  const rows=it.sets.map((s,j)=>{const lab=s.t==='n'?++c:s.t.toUpperCase();const p=(lm[it.ex]||[])[j],pr=livePR(it,j).length>0;
   return `<div class="grid set ${s.done?'done':''}"><button class="sn ${s.t}" data-a="stype" data-i="${i}" data-j="${j}" aria-label="Set type">${pr?'<span style="color:var(--acc)" title="Personal record">🏆</span>':lab}</button><span class="prev">${p?esc(sTxt(ex.k,p)):'–'}</span><input inputmode="${ex.k==='t'?'text':'decimal'}" aria-label="${h[0]}" data-f="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}" placeholder="${esc(ph(it,j,'w'))}"><input inputmode="${ex.k==='t'?'decimal':'numeric'}" aria-label="${h[1]}" data-f="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${esc(ph(it,j,'r'))}"><button class="chk" data-a="check" data-i="${i}" data-j="${j}" aria-label="Complete set">✓</button></div>`}).join('');
  return `<section class="card dcard"><div class="exh"><button class="ib grip" data-drag="active" data-i="${i}" aria-label="Drag to reorder">≡</button><button class="exname" data-a="openEx" data-ex="${esc(it.ex)}">${esc(ex.name)}</button><button class="ib" data-a="up" data-i="${i}" aria-label="Move up">↑</button><button class="ib" data-a="down" data-i="${i}" aria-label="Move down">↓</button><button class="ib" data-a="rmEx" data-i="${i}" aria-label="Remove exercise">×</button></div>${(()=>{const main=it.base||it.ex,al=(it.alts||[]).filter(x=>x!==main),tgt=it.ex!==main?main:al[0];return tgt?`<button class="chip swapb" data-a="swapTo" data-ex="${esc(tgt)}" data-lp="swapEx" data-i="${i}">⇄ ${it.ex!==main?'Swap back to':'Swap to'} ${esc(exBy(tgt).name)}</button>`:`<button class="chip swapb" data-a="swapEx" data-lp="swapEx" data-i="${i}">⇄ Swap for today</button>`})()}${plOk(ex)?`<button class="chip swapb plchip" data-a="plOpen" data-i="${i}">Plate calculator</button>${plPR(it.ex)}`:''}
  ${A.mid&&ex.k!=='t'?`<div class="coach"><span class="sp">${it.coach?esc(it.coach.why):'Added mid-workout: no plan'}</span>${it.coach&&it.coach.sug&&!it.coach.applied?`<button data-a="coachApply" data-i="${i}">${it.coach.sug==='half'?'Halve':it.coach.sug==='+1'?'Add set':'Drop set'}</button>`:''}<button data-a="fbOpen" data-i="${i}">${it.fb&&!it.fb.skip?'Rated ✓':'Rate'}</button></div>`:''}
  ${ex.k==='w'?`<div class="seg" role="group" aria-label="Goal for today"><button class="${it.mode==='s'?'':'on'}" data-a="mode" data-m="h" data-i="${i}">Growth</button><button class="${it.mode==='s'?'on':''}" data-a="mode" data-m="s" data-i="${i}">Strength</button></div>${it.mode==='s'?`<div class="coach"><span class="sp">${(()=>{const q=it.smode||{R:6,N:5,rir:2,rest:180};return (q.iso?'Heavy: ':'Strength: ')+(q.none?`no history yet. Pick a weight you could lift about ${q.R+q.rir} times, do ${q.R}.`:`${q.N} sets of ${q.R}, stop about ${q.rir} short of failure, rest ${q.rest/60} min.`)+(q.iso?' Isolation lifts have no real strength version, so this is just a heavier rep range.':'')})()}</span></div>`:''}`:''}
  <input class="note" data-f="note" data-i="${i}" value="${esc(it.note)}" placeholder="Add a note">
  <div class="grid gh"><span>SET</span><span style="text-align:center">PREVIOUS</span><span style="text-align:center">${h[0]}</span><span style="text-align:center">${h[1]}</span><span></span></div>${rows}
  <div class="row" style="margin-top:8px"><button class="btn sm" data-a="addSet" data-i="${i}">+ Add set</button><button class="btn sm" data-a="rmSet" data-i="${i}">− Set</button><span class="sp"></span><select class="restsel" data-f="rest" data-i="${i}" aria-label="Rest timer">${[0,30,45,60,90,120,150,180,240,300].map(v=>`<option value="${v}" ${v==it.rest?'selected':''}>${v?'Rest '+clock(v):'No rest timer'}</option>`).join('')}</select></div></section>`}).join('');
 return `<div class="wkhead"><input class="wname" data-f="wname" value="${esc(A.name)}" aria-label="Workout name"><button class="btn pri" data-a="finish">Finish</button></div>
 <div class="row" style="gap:14px;margin-bottom:12px;align-items:center"><div style="display:grid;grid-template-columns:auto auto;gap:2px 16px"><span class="stat">Duration <b id="elapsed">${clock((Date.now()-A.start)/1000)}</b></span><span class="stat">Volume <b>${fmt(wVol({items:A.items.map(it=>({ex:it.ex,sets:it.sets.filter(s=>s.done)}))}))} ${S.units}</b></span><span class="stat">Sets <b>${A.items.reduce((a,it)=>a+it.sets.filter(s=>s.done).length,0)}</b></span></div><span class="sp"></span>${bodyMap(A.items,84,true)}</div>
 ${A.mid?`<div class="coachbar"><b>Week ${A.mw} of ${S.meso.len}</b> · ${A.mw>=S.meso.len?'Deload: recover, keep it easy':'Aim to leave '+rirFor(A.mw,S.meso.len)+' reps in reserve on each set'}. Gray numbers are the coach's picks; check to accept.</div>`:''}
 ${cards||'<div class="card empty">Add your first exercise.</div>'}
 <button class="btn pri wide" data-a="pick" data-t="active">+ Add exercise</button>
 <button class="btn wide danger" data-a="discard" style="margin-top:10px">Discard workout</button>`}

/* ---------- picker ---------- */
function openPicker(t){P={t,sel:[],q:'',m:'All',e:'All',y:true};$('#modal').innerHTML=`<div class="ov"><div class="sheet"><div class="row"><h2 class="sp">Add exercises</h2><button class="btn sm" data-a="closeM">Close</button></div>
 <input class="f" id="pq" data-f="pq" placeholder="Search exercises" autocomplete="off"><div id="pchips"></div><div id="plist"></div>
 <details style="margin:14px 0"><summary class="mute" style="min-height:40px;padding-top:8px">Create a custom exercise</summary><div style="display:grid;gap:8px;margin-top:8px"><input class="f" id="cxn" placeholder="Exercise name"><select class="f" id="cxm">${MUS.map(m=>`<option>${m}</option>`).join('')}</select><select class="f" id="cxe">${EQ.map(m=>`<option>${m}</option>`).join('')}</select><select class="f" id="cxk"><option value="w">Weight × reps</option><option value="r">Bodyweight reps</option><option value="t">Duration and distance</option></select><button class="btn" data-a="cxSave">Create</button></div></details>
 <div style="position:sticky;bottom:0;background:var(--bg);padding-top:8px"><button class="btn pri wide" id="padd" data-a="pickAdd">Add</button></div></div></div>`;pList()}
function pList(){$('#pchips').innerHTML=fbar(P,'p');
 const l=filt(P);
 $('#plist').innerHTML=l.map(e=>`<button class="pl ${P.sel.includes(e.id)?'on':''}" data-a="ptog" data-ex="${esc(e.id)}"><span class="box"></span><span class="sp">${esc(e.name)}<br><span class="mute">${sublab(e)}</span></span></button>`).join('')||'<p class="empty">No match. Try All exercises, or create it below.</p>';
 $('#padd').textContent=P.sel.length?`Add ${P.sel.length} exercise${P.sel.length>1?'s':''}`:'Add'}

/* ---------- routine editor ---------- */
function vRoutine(){return `<div class="row"><button class="btn sm" data-a="rCancel">Cancel</button><span class="sp"></span><button class="btn pri sm" data-a="rSave">Save routine</button></div>
 <input class="f" style="margin:14px 0;font:700 22px 'Barlow Condensed',sans-serif" data-f="rname" value="${esc(D.name)}" placeholder="Routine name">
 <label class="row mute" style="margin:-4px 0 14px;min-height:44px"><input type="checkbox" data-f="rubf" ${D.ubf?'checked':''} style="width:22px;height:22px;accent-color:var(--pri)"> Upper body before lower body (new exercises slot in automatically)</label>
 <p class="mute" style="margin:-8px 0 12px">Drag ≡ or use the arrows to reorder.</p>
 ${D.items.map((it,i)=>{const ex=exBy(it.ex),h=heads(ex.k,ex);return `<div class="card dcard"><div class="exh"><button class="ib grip" data-drag="routine" data-i="${i}" aria-label="Drag to reorder">≡</button><b class="sp">${esc(ex.name)}</b><button class="ib" data-a="rUp" data-i="${i}" aria-label="Move up">↑</button><button class="ib" data-a="rDown" data-i="${i}" aria-label="Move down">↓</button><button class="ib" data-a="rRm" data-i="${i}" aria-label="Remove">×</button></div>
 <div class="row" style="gap:6px;margin:4px 0 6px"><span class="mute" style="font-size:13px">Alternatives:</span>${(it.alts||[]).map((a,j)=>`<button class="chip" data-a="altRm" data-i="${i}" data-j="${j}">${esc(exBy(a).name)} ×</button>`).join('')}<button class="chip" data-a="pick" data-t="alt" data-i="${i}">+ Add</button>${(it.alts||[]).length?'':suggestRepl(it.ex,[]).slice(0,2).map(id=>`<button class="chip" style="opacity:.75" data-a="altAdd" data-i="${i}" data-ex="${id}">+ ${esc(exBy(id).name)}</button>`).join('')}</div>
 <div class="grid gh" style="grid-template-columns:38px minmax(0,1fr) minmax(0,1fr)"><span>SET</span><span style="text-align:center">${h[0]}</span><span style="text-align:center">${h[1]}</span></div>
 ${(()=>{let c=0;return it.sets.map((st,j)=>`<div class="grid set" style="grid-template-columns:38px minmax(0,1fr) minmax(0,1fr)"><button class="sn ${st.t}" data-a="rStype" data-i="${i}" data-j="${j}" aria-label="Set type">${st.t==='n'?++c:st.t.toUpperCase()}</button><input inputmode="${ex.k==='t'?'text':'decimal'}" data-f="rsw" data-i="${i}" data-j="${j}" value="${esc(st.w)}" placeholder="–"><input inputmode="numeric" data-f="rsr" data-i="${i}" data-j="${j}" value="${esc(st.r)}" placeholder="–"></div>`).join('')})()}
 <div class="row" style="margin-top:8px"><button class="btn sm" data-a="rAddSet" data-i="${i}">+ Add set</button><button class="btn sm" data-a="rRmSet" data-i="${i}">− Set</button><span class="sp"></span><select class="restsel" data-f="rrest" data-i="${i}" aria-label="Rest timer">${[0,30,45,60,90,120,150,180,240,300].map(v=>`<option value="${v}" ${v==(it.rest??S.rest)?'selected':''}>${v?'Rest '+clock(v):'Rest off'}</option>`).join('')}</select></div></div>`}).join('')||'<div class="card empty">No exercises yet.</div>'}
 <button class="btn pri wide" data-a="pick" data-t="routine">+ Add exercise</button>
 ${S.routines.some(r=>r.id===D.id)?'<button class="btn wide danger" data-a="rDel" style="margin-top:10px">Delete routine</button>':''}`}

/* ---------- history ---------- */
/* Total weight moved as a real-world heavy thing. kg are typical adult or listed figures (sources in docs/status.md). */
const HVOBJ=[[30,'golden retriever','golden retrievers'],[164,'sumo wrestler','sumo wrestlers'],[480,'concert grand piano','concert grand pianos'],[500,'polar bear','polar bears'],[885,'Clydesdale','Clydesdales'],[1190,'giraffe','giraffes'],[1305,'Honda Civic','Honda Civics'],[1480,'hippo','hippos'],[2150,'white rhino','white rhinos'],[2240,'Ford F-150','Ford F-150s'],[4100,'Apollo 11 command module','Apollo 11 command modules'],[5700,'school bus','school buses'],[6000,'African bull elephant','African bull elephants'],[7000,'T. rex','T. rexes'],[7985,'40-foot sailing yacht','40-foot sailing yachts'],[12200,'Hubble Space Telescope','Hubble Space Telescopes'],[41400,'empty Boeing 737','empty Boeing 737s'],[66800,'Abrams tank','Abrams tanks'],[419700,'International Space Station','International Space Stations']];
function heavyOf(w){const kg=wVol(w)*(S.units==='kg'?1:0.45359237);if(kg<=0)return'';
 const near=m=>HVOBJ.filter(o=>kg/o[0]>=1&&kg/o[0]<m),fit=near(5.5).length?near(5.5):near(10);let h=0;for(const ch of String(w.id||w.start||''))h=(h*31+ch.charCodeAt(0))>>>0;
 const o=fit.length?fit[h%fit.length]:(kg<HVOBJ[0][0]?HVOBJ[0]:HVOBJ[HVOBJ.length-1]),c=kg/o[0],t=c<10?String(Math.round(c*10)/10):fmt(c);
 return '≈ '+t+' '+(t==='1'?o[1]:o[2])}
function vHistory(){const ws=sorted();if(!ws.length)return vCal()+'<div class="card empty"><p>Finished workouts land here.</p></div>';
 return vCal()+ws.map(w=>`<button class="card" style="display:block;width:100%;text-align:left" data-a="openW" data-id="${w.id}"><div class="row"><b class="sp" style="font-size:18px">${esc(w.name)}</b><span class="mute">${day(w.end)}</span></div>
 <div class="row" style="gap:16px;margin:6px 0 8px;align-items:center"><span class="stat">Time <b>${dur(w.end-w.start)}</b></span><span class="stat">Volume <b>${fmt(wVol(w))}</b></span>${w.prs?`<span class="pr">${w.prs} PR${w.prs>1?'s':''}</span>`:''}<span class="sp"></span>${bodyMap(w.items,52)}</div>
 ${heavyOf(w)?`<div class="mute" style="margin:-2px 0 6px">${heavyOf(w)}</div>`:''}
 ${w.items.map(it=>`<div class="mute">${it.sets.filter(work).length} × ${esc(exBy(it.ex).name)}</div>`).join('')}</button>`).join('')}
function vWorkoutDetail(){const w=S.workouts.find(x=>x.id===sub);if(!w)return'';
 return `<button class="btn sm" data-a="back" data-v="history">← History</button><h2>${esc(w.name)}</h2><p class="mute" style="margin-top:-6px">${day(w.end)} · ${dur(w.end-w.start)} · ${fmt(wVol(w))} ${S.units}</p>${heavyOf(w)?`<p style="margin:-4px 0 10px;color:var(--acc)"><b>${heavyOf(w)}</b></p>`:''}
 <div class="card" style="display:flex;align-items:center;gap:16px">${bodyMap(w.items,150)}<div class="mute">${Object.entries(muscleLoad(w.items)).sort((a,b)=>b[1]-a[1]).map(([m,v])=>`<div>${esc(m)} <b style="color:var(--ink)">${Math.round(v*2)/2}</b></div>`).join('')}<div style="margin-top:6px;font-size:12px">sets · half credit for helper muscles</div></div></div>
 ${w.items.map(it=>{const ex=exBy(it.ex);let c=0;return `<div class="card"><button class="exname" data-a="openEx" data-ex="${esc(it.ex)}">${esc(ex.name)}</button>${it.note?`<p class="mute" style="margin:2px 0 6px">${esc(it.note)}</p>`:''}${it.sets.map(s=>`<div class="row" style="padding:3px 0"><span class="num" style="width:28px;color:var(--mute)">${s.t==='n'?++c:s.t.toUpperCase()}</span><span class="sp">${esc(sTxt(ex.k,s)+rpeTxt(s))}</span>${prTag(s)}</div>`).join('')}</div>`}).join('')}
 ${vNotes()}
 <div style="display:grid;gap:8px"><button class="btn pri" data-a="wRepeat">Repeat this workout</button><button class="btn" data-a="wSaveR">Save as routine</button><button class="btn danger" data-a="wDel">Delete workout</button></div>`}

/* ---------- exercises ---------- */
function exStats(id){const ex=exBy(id);const ss=[];for(const w of S.workouts.slice().sort((a,b)=>a.end-b.end)){const it=w.items.find(i=>i.ex===id);if(!it)continue;const sets=it.sets.filter(work);
 const best=ex.k==='t'?Math.max(0,...sets.map(s=>tsec(s.w))):ex.k==='r'?Math.max(0,...sets.map(s=>n(s.r))):Math.max(0,...sets.map(s=>e1(n(s.w),n(s.r))));
 ss.push({w,it,best,heavy:Math.max(0,...sets.map(s=>n(s.w))),vol:sets.reduce((a,s)=>a+setVol(ex,s),0)})}return ss}
function vExercises(){const cnt={};S.workouts.forEach(w=>w.items.forEach(i=>cnt[i.ex]=(cnt[i.ex]||0)+1));
 const l=filt(X).sort((a,b)=>(b.m===X.m)-(a.m===X.m)||(cnt[b.id]||0)-(cnt[a.id]||0));
 return `<input class="f" data-f="xq" value="${esc(X.q)}" placeholder="Search exercises">${fbar(X,'x')}
 <div id="xlist">${l.map(e=>`<button class="pl" data-a="openEx" data-ex="${esc(e.id)}"><span class="sp">${esc(e.name)}<br><span class="mute">${sublab(e)}</span></span><span class="mute">${cnt[e.id]?cnt[e.id]+' logged':''}</span></button>`).join('')||'<p class="empty">No match.</p>'}</div>`}
function exMuscles(ex){const D=[ex.m].filter(m=>m!=='Cardio'&&m!=='Other'),I=secOf(ex).filter(m=>!D.includes(m));if(!D.length&&!I.length)return'';
 const L={},ST={};D.forEach(m=>{L[m]=6;ST[m]='in'});I.forEach(m=>{L[m]=1;ST[m]='any'});
 const nm=m=>mNm(m,ex);
 return `<div class="card" style="display:flex;align-items:center;gap:16px">${bodyMap([],120,false,L,[3,6],ST)}<div class="mute" style="font-size:14px"><div><b style="color:var(--ink)">Direct</b></div><div style="margin-bottom:8px">${D.map(nm).join(', ')||'–'}</div><div><b style="color:var(--ink)">Indirect</b> <span style="font-size:12px">(½ set each)</span></div><div>${I.map(nm).join(', ')||'–'}</div></div></div>`}
function vExDetail(){const ex=exBy(sub),ss=exStats(sub),k=ex.k;
 const bestSet=(()=>{let b=null,bv=-1;ss.forEach(x=>x.it.sets.filter(work).forEach(s=>{const v=k==='t'?tsec(s.w):k==='r'?n(s.r):e1(n(s.w),n(s.r));if(v>bv){bv=v;b=s}}));return b})();
 const tiles=k==='w'?[['Best est. 1RM',fmt(Math.max(0,...ss.map(x=>x.best)))+' '+S.units],['Heaviest',fmt(Math.max(0,...ss.map(x=>x.heavy)))+' '+S.units],['Best set',bestSet?sTxt(k,bestSet):'–'],['Sessions',ss.length]]:[[k==='t'?'Longest':'Most reps',bestSet?sTxt(k,bestSet):'–'],...(k==='r'&&ss.some(x=>x.it.sets.some(s=>work(s)&&n(s.w)<0))?[['Least assistance',ldTxt(Math.max(...ss.flatMap(x=>x.it.sets.filter(s=>work(s)&&n(s.r)>0).map(s=>n(s.w)))))]]:[]),['Sessions',ss.length]];
 chartPts=ss.map(x=>({t:x.w.end,v:x.best}));
 return `<button class="btn sm" data-a="back" data-v="${sub2||'exercises'}">← Back</button><h2>${esc(ex.name)}</h2><p class="mute" style="margin-top:-6px">${sublab(ex)}</p>
 ${exMuscles(ex)}
 ${ss.length?`<div class="tiles">${tiles.map(t=>`<div class="tile"><span class="mute">${t[0]}</span><span class="num" ${String(t[1]).length>6?'style="font-size:clamp(18px,5.4vw,24px)"':''}>${esc(t[1])}</span></div>`).join('')}</div>
 <h2>${k==='w'?'Estimated 1RM':k==='t'?'Minutes':'Top reps'} over time</h2><div class="card"><div class="fig" id="fig"><svg id="chart"></svg></div></div>
 <h2>Sessions</h2>${ss.slice().reverse().map(x=>`<div class="card"><div class="row"><b class="sp">${esc(x.w.name)}</b><span class="mute">${day(x.w.end)}</span></div>${x.it.sets.map(s=>`<div class="mute">${s.t!=='n'?s.t.toUpperCase()+' · ':''}${esc(sTxt(k,s)+rpeTxt(s))} ${prTag(s)}</div>`).join('')}</div>`).join('')}`
 :'<div class="card empty">Not logged yet. History and charts appear after the first session.</div>'}`}
let chartPts=[],sub2=null,backW=null;
function drawChart(){const s=$('#chart');if(!s||!chartPts.length)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
 const p={l:44,r:14,t:14,b:28},vs=chartPts.map(x=>x.v);let lo=Math.min(...vs),hi=Math.max(...vs);if(hi===lo){lo-=5;hi+=5}const pad=(hi-lo)*.1;lo-=pad;hi+=pad;
 const t0=chartPts[0].t,t1=chartPts[chartPts.length-1].t||t0+1;const X1=t=>p.l+(t1===t0?(W-p.l-p.r)/2:(t-t0)/(t1-t0)*(W-p.l-p.r)),Y=v=>p.t+(hi-v)/(hi-lo)*(H-p.t-p.b);
 const d=chartPts.map((x,i)=>(i?'L':'M')+X1(x.t).toFixed(1)+' '+Y(x.v).toFixed(1)).join('');
 const g=[lo+pad,(lo+hi)/2,hi-pad].map(v=>`<line x1="${p.l}" x2="${W-p.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${p.l-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${fmt(v)}</text>`).join('');
 const sd=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
 s.innerHTML=g+`<path d="${d}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round"/>`+chartPts.map(x=>`<circle cx="${X1(x.t)}" cy="${Y(x.v)}" r="4" fill="var(--card)" stroke="var(--pri)" stroke-width="2"/>`).join('')+
 `<text x="${p.l}" y="${H-8}" font-size="12" fill="var(--mute)">${sd(t0)}</text>`+(chartPts.length>1?`<text x="${W-p.r}" y="${H-8}" text-anchor="end" font-size="12" fill="var(--mute)">${sd(t1)}</text>`:'')}
const ro=new ResizeObserver(()=>drawChart());

/* ---------- personal records: recomputed over all history in date order ---------- */
let PRDIRTY=true;
const PRL={e1:'est. 1RM',hw:'heaviest',sv:'best set',rp:'most reps',aw:'most added weight',la:'least assistance',tm:'longest',ds:'farthest'};
/* ra<w>: most reps at one assistance level (w is negative), so reps with more help don't beat reps with less */
const prLab=t=>PRL[t]||(t.startsWith('ra')?'most reps at '+String(+(-t.slice(2)).toFixed(2))+' assist':t);
function prMetrics(k,s){const w=n(s.w),r=n(s.r);
 if(k==='w')return w>0&&r>0?{e1:e1(w,r),hw:w,sv:w*r}:{};
 if(k==='r')return r>0?{...(w>=0?{rp:r}:{['ra'+w]:r}),...(w>0?{aw:w}:{}),la:Math.min(w,0)}:{};
 return{...(tsec(s.w)>0?{tm:tsec(s.w)}:{}),...(r>0?{ds:r}:{})}}
function prRecalc(){const best={},changed=[];
 for(const w of S.workouts.slice().sort((a,b)=>a.start-b.start)){let cnt=0;const was=JSON.stringify(w.items.map(i=>i.sets.map(s=>s.pr||0)))+w.prs;
  for(const it of w.items){const k=exBy(it.ex).k,B=best[it.ex],ws=it.sets.filter(work),top={};
   it.sets.forEach(s=>delete s.pr);
   ws.forEach(s=>{const m=prMetrics(k,s);for(const t in m)if(!top[t]||m[t]>top[t].v)top[t]={v:m[t],s}});
   if(B){const hit=new Map();for(const t in top)if(B[t]!=null&&top[t].v>B[t]+1e-9){const s=top[t].s;hit.set(s,(hit.get(s)||[]).concat(t))}
    hit.forEach((ts,s)=>{s.pr=ts.map(prLab).join(', ')});cnt+=hit.size}
   const nb=best[it.ex]||(best[it.ex]={});for(const t in top)if(nb[t]==null||top[t].v>nb[t])nb[t]=top[t].v}
  w.prs=cnt;if(JSON.stringify(w.items.map(i=>i.sets.map(s=>s.pr||0)))+w.prs!==was)changed.push(w)}
 return changed}
function prSync(){const ch=prRecalc();ch.forEach(w=>put('w-'+w.id,{w}));if(ch.length)saveLocal()}
const prTag=s=>s.pr?`<span class="pr" title="${esc(typeof s.pr==='string'?s.pr:'')}">PR${typeof s.pr==='string'?' · '+esc(s.pr):''}</span>`:'';
/* live PRs during a workout: a checked set that beats every earlier session and every earlier checked set today */
function prPrior(exId){const k=exBy(exId).k,B={};let any=false;for(const w of S.workouts)for(const it of w.items)if(it.ex===exId)for(const s of it.sets)if(work(s)){const m=prMetrics(k,s);for(const t in m){any=true;if(B[t]==null||m[t]>B[t])B[t]=m[t]}}return any?B:null}
function livePR(it,j){const s=it.sets[j];if(!s||!s.done||!work(s))return[];const k=exBy(it.ex).k,P=prPrior(it.ex);if(!P)return[];const B=Object.assign({},P);
 it.sets.forEach((x,q)=>{if(q<j&&x.done&&work(x)){const m=prMetrics(k,x);for(const t in m)if(B[t]==null||m[t]>B[t])B[t]=m[t]}});
 const m=prMetrics(k,s);return Object.keys(m).filter(t=>B[t]!=null&&m[t]>B[t]+1e-9)}
