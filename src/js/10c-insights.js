/* ---------- vegetables and trends (Seth's plan) ---------- */
/* Vegetable subgroups follow the Dietary Guidelines for Americans 2020–2025 (DGA). Weekly amounts are its 2,000-calorie pattern, in cups. */
const VGRP=[['dg','Dark green',1.5,['spin','kale','greens','bokc','broc']],['ro','Red and orange',5.5,['carr','pepp','tom','ctom','sweetp','cjuice','tjuice']],['bp','Beans, peas, lentils',1.5,['lent','bbean','kbean','chick','edam','lupini','rchick','refried','hummus']],['st','Starchy',5,['potato','corn','peas']],['ot','Other',4,['brus','caul','cabb','cuke','zuc','gbean','asp','mush','onion','okra','eggp','pickle','bpickle']]];
const vgOf=id=>{for(const g of VGRP)if(g[3].includes(id))return g[0];return''};
const WGR=['oats','oatsgf','brice','quin','barley','wwbread','wwpasta','ctort','popc'];
const isPlant=f=>f.id!=='vegany'&&f.g!=='out'&&!/^cf-/.test(f.id)&&(f.g==='veg'||f.g==='fruit'||!!vgOf(f.id)||WGR.includes(f.id)||(f.g==='fat'&&has(f,'t'))||['pumps','chia','flax','avo','peanut','tofu','tempeh'].includes(f.id))&&f.id!=='pickle'&&f.id!=='bpickle';
const lnm=f=>esc(f.n.replace(/\s*\([^)]*\)/g,'').toLowerCase());
const eQ=e=>fBy(e.f).g==='out'?1:e.q;
function nDays(n){const t=dk(Date.now());return Array.from({length:n},(_,i)=>dkAdd(t,i-n+1))}

/* Today: vegetable tracker */
function vegCard(k,T){const E=nList(k),kinds=[...new Set(E.map(e=>e.f))].map(fBy).filter(f=>has(f,'v')&&f.id!=='vegany');
 const rec=recent(45).map(fBy).filter(f=>has(f,'v')&&f.id!=='vegany'&&allowed(f)&&!hidden(f)).slice(0,4);
 const wk=new Set();nDays(7).forEach(d=>nList(d).forEach(e=>{const f=fBy(e.f);if(has(f,'v')&&f.id!=='vegany')wk.add(f.id)}));
 return `<div class="card"><div class="row"><b class="sp">Vegetables</b><b>${r1(T.v)}<span class="mute" style="font-weight:400"> of 5 servings</span></b></div>${nbar(T.v,5)}
 <p class="mute" style="margin:6px 0 8px;font-size:13px">${kinds.length?esc(kinds.map(f=>f.n).join(' · ')):'None logged by name yet'} · ${wk.size} kind${wk.size===1?'':'s'} this week</p>
 <div class="opt">${wwOn()?'':'<button class="chip on" data-a="nQuick" data-id="vegany">+ Any vegetable</button>'}${rec.map(f=>`<button class="chip" data-a="nQuick" data-id="${f.id}">+ ${esc(f.n)}</button>`).join('')}</div></div>`}

/* Trends */
function nWin(n){const days=nDays(n),o={days,logged:[],ent:[]};days.forEach(d=>{const L=nList(d);if(L.length){o.logged.push(d);L.forEach(e=>o.ent.push({d,e,f:fBy(e.f)}))}});return o}
function nTipsHabit(W,W7){const N=S.nut,tg=pTgt(),tips=[],ld=W.logged.length,wks=Math.max(1,ld/7),x=(N.tipx||{});
 const add=(id,h,t)=>{if(!x[id])tips.push({id,h,t})};
 if(ld<4)return tips;
 /* protein */
 if(tg){const tot=W.logged.map(d=>dTot(d).p),hit=tot.filter(p=>p>=tg[0]).length;if(hit/ld<.6){const miss=tot.filter(p=>p<tg[0]),gap=Math.round(miss.reduce((a,p)=>a+tg[0]-p,0)/miss.length);
  const src={};W.ent.forEach(({e,f})=>{if(f.p>=12&&listOf(f)==='f')src[f.id]=(src[f.id]||0)+f.p*eQ(e)});const top=Object.keys(src).sort((a,b)=>src[b]-src[a]).slice(0,2).map(fBy);
  add('pro','Protein runs short',`Your target was reached on ${hit} of ${ld} logged days; on the others you finished about ${gap} g under. ${top.length?`One more ${lnm(top[0])} (${r1(top[0].p)} g)${top[1]?` or ${lnm(top[1])} (${r1(top[1].p)} g)`:''} on those days closes most of it.`:'A shake or a second portion of lean protein closes most of it.'}`)}}
 /* vegetables */
 const vtot=W.logged.reduce((a,d)=>a+dTot(d).v,0),vav=vtot/ld;
 if(vav<3)add('veg','Vegetables are low',`You average ${r1(vav)} servings a day. In Aune 2017, a meta-analysis of 95 studies, heart disease and early-death risk kept falling up to about 800 g of fruit and vegetables a day, roughly five servings of vegetables plus a few of fruit. One serving at lunch and two at dinner gets most days there, and they don't touch the bank.`);
 const gen=W.ent.filter(({f})=>f.id==='vegany').reduce((a,{e})=>a+e.q,0);
 if(vtot>=5&&gen/vtot>.5)add('gen','Most vegetables are logged as "any kind"',`That's fine for the daily count, but variety can't be scored. Naming the vegetable a couple of times a week is enough for the groups below to mean something.`);
 /* subgroups */
 const vg={};W.ent.forEach(({e,f})=>{const g=vgOf(f.id);if(g)vg[g]=(vg[g]||0)+eQ(e)});
 const sug=ids=>ids.map(fBy).filter(f=>allowed(f)&&!hidden(f)).slice(0,3).map(f=>f.n.replace(/\s*\([^)]*\)/g,'').toLowerCase()).join(', ');
 [['dg','Dark green vegetables'],['ro','Red and orange vegetables'],['bp','Beans, peas and lentils']].forEach(([g,l])=>{const G=VGRP.find(v=>v[0]===g);if(!(vg[g]||0)&&ld>=7){const s=sug(G[3]);if(s)add('vg'+g,`No ${l.toLowerCase()} in ${W.days.length} days`,`Each group brings different nutrients (${g==='dg'?'folate, vitamin K, magnesium':g==='ro'?'vitamin A as beta-carotene, vitamin C, potassium':'fiber, folate, iron, plant protein'}). Easy ones from your list: ${esc(s)}.`)}});
 /* plant variety */
 const pl=new Set(W7.ent.filter(({f})=>isPlant(f)).map(({f})=>f.id));
 if(W7.logged.length>=4&&pl.size<15)add('pl',`${pl.size} different plant foods this week`,`People eating 30 or more kinds of plants a week had more diverse gut bacteria than those eating 10 or fewer (McDonald 2018, the American Gut Project, an observational study of about 11,000 people). Variety counts more than amount here: a different berry, a mixed bag of frozen vegetables or a handful of a different nut each add one.`);
 /* fish */
 if(N.diet!=='veg'&&N.diet!=='vegan'){const fish=W.ent.filter(({f})=>has(f,'f')&&has(f,'o')).reduce((a,{e})=>a+eQ(e),0),oil=W.ent.some(({f})=>f.id==='fishoil'||f.id==='algae');
  if(!oil&&!N.o3&&fish/wks<1.5&&W.days.length>=14)add('fish','Fatty fish',`${r1(fish/wks)} servings a week of salmon or other fatty fish. The AHA (American Heart Association) suggests two a week, mainly for the omega-3 fats EPA and DHA.`)}
 /* processed meat */
 const pm=W.ent.filter(({f})=>has(f,'x')&&f.g==='pro').reduce((a,{e})=>a+eQ(e),0)/wks;
 if(pm>=2)add('pm','Processed meat',`About ${r1(pm)} servings a week. The IARC (International Agency for Research on Cancer, the WHO's cancer agency) classes processed meat as a cause of colorectal cancer; each 50 g a day, about two slices of ham, goes with roughly 18% higher risk.`);
 /* squares */
 if(!calOn()){const wkEnds=[0,7,14,21].map(i=>dkAdd(dk(Date.now()),-i)).map(k=>bankState(k)).filter(b=>b.used>0),over=wkEnds.filter(b=>b.used+b.held>b.B);
  const spend={};W.ent.forEach(({e,f})=>{const s=eSq(e);if(s>0)spend[f.id]=(spend[f.id]||0)+s});const top=Object.keys(spend).sort((a,b)=>spend[b]-spend[a]).slice(0,2).map(fBy);
  if(over.length>=2)add('bank','Over the bank',`Over in ${over.length} of the last ${wkEnds.length} weeks, by about ${fmtSq(over.reduce((a,b)=>a+b.used+b.held-b.B,0)/over.length)} ${UN()}.${top.length?` Most went to ${top.map(lnm).join(' and ')}.`:''}`);
  const byD=[0,0,0,0,0,0,0],cnt=[0,0,0,0,0,0,0];W.logged.forEach(d=>{const[y,m,dd]=d.split('-').map(Number),w=new Date(y,m-1,dd).getDay();byD[w]+=dTot(d).sq;cnt[w]++});
  const av=byD.map((s,i)=>cnt[i]?s/cnt[i]:null),hi=av.reduce((b,v,i)=>v!=null&&(b<0||v>av[b])?i:b,-1);
  if(hi>=0&&cnt[hi]>=2){const rest=av.filter((v,i)=>v!=null&&i!==hi),ra=rest.reduce((a,b)=>a+b,0)/Math.max(1,rest.length);if(av[hi]>=(wwOn()?24:6)&&av[hi]>ra*1.8)add('dow',`${['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][hi]} run heavy`,`They average ${fmtSq(av[hi])} ${UN()} against ${fmtSq(ra)} on other days. The weekly bank absorbs it; it's only worth changing if the rest of the week ends up squeezed.`)}}
 /* fruit */
 if(!calOn()){const fav=W.logged.reduce((a,d)=>a+dTot(d).u,0)/ld;if(fav<1)add('fruit','Fruit',`You average ${r1(fav)} servings a day. ${wwOn()?'Fresh fruit is zero points':'Fresh whole fruit is free'} and adds vitamin C and fiber.`)}
 /* cholesterol */
 if(N.chol){const sf=W.logged.reduce((a,d)=>a+dTot(d).sf,0)/ld,fib=W.ent.reduce((a,{e,f})=>a+(f.fs||0)*eQ(e),0)/ld;
  if(sf>13)add('sf','Saturated fat',`About ${r1(sf)} g a day. It's the main food lever on LDL (the "bad" cholesterol); ${(()=>{const s={};W.ent.forEach(({e,f})=>{if(f.sf)s[f.id]=(s[f.id]||0)+f.sf*eQ(e)});return Object.keys(s).sort((a,b)=>s[b]-s[a]).slice(0,2).map(fBy).map(lnm).join(' and ')})()} supply the most.`);
  if(fib<5)add('fib','Soluble fiber',`About ${r1(fib)} g a day from logged food. 5–10 g a day lowers LDL by about 3–5%. Oats, beans and psyllium husk (about 3.5 g per tablespoon) are the densest sources.`)}
 return tips}
function vTrends(){const N=S.nut,tg=pTgt(),W=nWin(28),W7=nWin(7),T7=nDays(7);
 const tips=nTipsHabit(W,W7);
 const row=d=>{const t=dTot(d),[y,m,dd]=d.split('-').map(Number),lb=new Date(y,m-1,dd).toLocaleDateString(undefined,{weekday:'short'}),none=!nList(d).length;
  return `<div class="trow"><span class="mute">${lb}</span>${none?'<span class="mute" style="grid-column:2/5">not logged</span>':`<span><b>${Math.round(t.p)}</b><span class="mute"> g</span>${tg&&t.p>=tg[0]?' <span class="ok">✓</span>':''}</span><span><b>${r1(t.v)}</b><span class="mute"> veg</span></span><span><b>${fmtSq(t.sq)}</b><span class="mute"> sq</span></span>`}</div>`};
 const pl=[...new Set(W7.ent.filter(({f})=>isPlant(f)).map(({f})=>f.id))].map(fBy);
 const vg={};let vgen=0;W.ent.forEach(({e,f})=>{const g=vgOf(f.id);if(g)vg[g]=(vg[g]||0)+eQ(e);if(f.id==='vegany')vgen+=e.q});const wks=4;
 const spend={};let st=0;W.ent.forEach(({e,f})=>{const s=eSq(e);if(s>0){spend[f.id]=(spend[f.id]||0)+s;st+=s}});const top=Object.keys(spend).sort((a,b)=>spend[b]-spend[a]).slice(0,5);
 const pro={};let pt=0;W.ent.forEach(({e,f})=>{const p=f.p*eQ(e);if(p>0){pro[f.id]=(pro[f.id]||0)+p;pt+=p}});const ptop=Object.keys(pro).sort((a,b)=>pro[b]-pro[a]).slice(0,5);
 const ld=W.logged.length;
 return nNav()+(wwOn()&&!wwDx()?`<h2 style="margin-top:6px">Weight</h2>${wBody()}`:'')+`<h2 style="margin-top:6px">What to work on</h2>${ld<4?`<div class="card"><p class="mute" style="margin:0">Log at least four days and suggestions based on what you actually eat show up here. ${ld} logged so far in the last four weeks.</p></div>`:tips.length?tips.map(t=>`<div class="card tip"><div class="row" style="align-items:flex-start"><b class="sp">${t.h}</b><button class="ib" data-a="tipX" data-v="${t.id}" aria-label="Dismiss" title="Dismiss">×</button></div><p style="margin:4px 0 0;font-size:15px;line-height:1.45">${t.t}</p>${t.id==='fish'?'<button class="btn sm" style="margin-top:10px" data-a="tipO3">I take omega-3 supplements</button>':''}</div>`).join(''):`<div class="card"><p style="margin:0">Nothing stands out over the last four weeks: protein, vegetables, variety and the bank are all on track.</p></div>`}${Object.keys(N.tipx||{}).length?`<button class="btn sm" data-a="tipReset" style="margin:-4px 0 8px">Show dismissed notes</button>`:''}
 <h2>Last 7 days</h2><div class="card tgrid">${T7.map(row).join('')}</div>
 <h2>Plant variety this week</h2><div class="card"><div class="row"><b class="sp">${pl.length} kinds</b><span class="mute">goal 30</span></div>${nbar(pl.length,30)}<p class="mute" style="margin:8px 0 0;font-size:13px">${pl.length?esc(pl.map(f=>f.n).join(' · ')):'Vegetables, fruit, beans, nuts, seeds and whole grains each count once, however much you eat.'}</p></div>
 <h2>Vegetable groups, last 4 weeks</h2><div class="card" style="display:grid;gap:10px">${VGRP.map(([g,l,tgt])=>{const a=(vg[g]||0)/wks;return `<div><div class="row" style="font-size:14px"><span class="sp">${l}</span><b>${r1(a)}</b><span class="mute">&nbsp;/ ${tgt} a week</span></div>${nbar(a,tgt)}</div>`}).join('')}<p class="mute" style="margin:0;font-size:13px">Weekly amounts from the DGA (Dietary Guidelines for Americans), in cup-sized servings.${vgen?` ${r1(vgen)} servings logged as "any kind" aren't in a group.`:''}</p></div>
 ${!calOn()&&top.length?`<h2>Where your ${UN()} go</h2><div class="card">${top.map(id=>{const f=fBy(id);return `<div class="row" style="font-size:15px;padding:3px 0"><span class="sp">${esc(f.n)}</span><b>${fmtSq(spend[id])}</b><span class="mute" style="min-width:44px;text-align:right">${Math.round(spend[id]/st*100)}%</span></div>`}).join('')}<p class="mute" style="margin:6px 0 0;font-size:13px">${wwOn()?'Points':'Squares'} over the last 4 weeks.</p></div>`:''}
 ${ptop.length?`<h2>Where your protein comes from</h2><div class="card">${ptop.map(id=>{const f=fBy(id);return `<div class="row" style="font-size:15px;padding:3px 0">${ddot(f)}<span class="sp">${esc(f.n)}</span><span class="mute" style="min-width:44px;text-align:right">${Math.round(pro[id]/pt*100)}%</span></div>`}).join('')}<p class="mute" style="margin:6px 0 0;font-size:13px">${ld?`${Math.round(pt/ld)} g a day on average over ${ld} logged days.`:''}</p></div>`:''}`}
function trClick(a,b){if(a==='tipO3'){S.nut.o3=1;saveNut();render();toast('Noted: fish note off');return true}
 if(a==='tipX'){(S.nut.tipx||(S.nut.tipx={}))[b.dataset.v]=1;saveNut();render();return true}
 if(a==='tipReset'){S.nut.tipx={};S.nut.o3=0;saveNut();render();return true}return false}
