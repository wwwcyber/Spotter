/* ---------- progress ---------- */
function vStats(){const now=new Date(),mon=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-x.getDay());return x.getTime()};
 const wk=mon(now),weeks=[];for(let i=9;i>=0;i--)weeks.push(wk-i*7*864e5);
 const wv=weeks.map(t=>S.workouts.filter(w=>mon(w.end)===t));const vols=wv.map(a=>a.reduce((s,w)=>s+wVol(w),0)),mx=Math.max(1,...vols);
 const cut=Date.now()-30*864e5,ms={};S.workouts.filter(w=>w.end>cut).forEach(w=>w.items.forEach(it=>{const m=exBy(it.ex).m;ms[m]=(ms[m]||0)+it.sets.filter(work).length}));const mm=Math.max(1,...Object.values(ms));
 const AN=analyze();
 return vSlots()+`<div class="card" style="display:flex;align-items:center;gap:16px">${(()=>{const WL=weekLoad(),ST=weekStatus(WL);return bodyMap([],150,false,WL,[6,12],ST)+`<div class="mute" style="font-size:14px"><b style="color:var(--ink)">This week</b><div style="margin:4px 0"><span class="lgdot" style="background:var(--pri);opacity:.45"></span> worked</div><div style="margin:4px 0"><span class="lgdot" style="background:var(--pri);box-shadow:0 0 3px var(--pri);opacity:.75"></span> growing</div><div><span class="lgdot glowdot"></span> ideal</div>${Object.entries(WL).filter(e=>e[1]>=.5&&e[0]!=='Back').sort((a,b)=>b[1]-a[1]).slice(0,6).map(([m,v])=>`<div>${esc(m==='Shoulders'?'Side delts':m)} <b style="color:var(--ink)">${Math.round(v*2)/2}</b></div>`).join('')}</div>`})()}</div>
 <div class="tiles"><div class="tile"><span class="mute">This week</span><span class="num">${wv[9].length}</span><span class="mute">workouts</span><span class="mute" style="font-size:12px">avg ${(S.workouts.filter(w=>w.end>cut).length/(30/7)).toFixed(1)}/wk past 30 days</span></div><div class="tile"><span class="mute">Week volume</span><span class="num">${fmt(vols[9])}</span><span class="mute">${S.units}</span></div><div class="tile"><span class="mute">Posture streak</span><span class="num">${posStreak()}</span><span class="mute">days</span></div><div class="tile"><span class="mute">All time</span><span class="num">${S.workouts.length}</span><span class="mute">workouts</span></div></div>
 <h2>Weekly volume</h2><div class="card">${weeks.map((t,i)=>`<div class="bar"><span class="mute">${new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span><span><i style="width:${vols[i]/mx*100}%"></i></span><span>${fmt(vols[i])} · ${wv[i].length}×</span></div>`).join('')}</div>
 <h2>Working sets by muscle, last 30 days</h2><div class="card">${Object.keys(ms).sort((a,b)=>ms[b]-ms[a]).map(m=>`<div class="bar"><span>${m}</span><span><i style="width:${ms[m]/mm*100}%;background:var(--acc)"></i></span><span>${ms[m]} sets</span></div>`).join('')||'<p class="mute">Nothing logged in the last 30 days.</p>'}</div>
${vCoach()}
${vNotes()}
`}

