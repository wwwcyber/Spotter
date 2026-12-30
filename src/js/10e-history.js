/* ---------- food history: the last 7 days' calories and charts of past eating (every tracking style) ---------- */
let HR=30;
const HRS=[[30,'30 days'],[90,'90 days'],[365,'1 year'],[0,'All']];
const hDate=d=>{const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd)};
const hLbl=(d,o)=>hDate(d).toLocaleDateString(undefined,o||{month:'short',day:'numeric'});
const hK=v=>Math.round(v).toLocaleString();
function hFirst(){const L=S.nlog||{},ks=Object.keys(L).filter(k=>(L[k]||[]).length).sort();return ks[0]||null}
/* one row per day; none:1 when nothing was logged, so unlogged days never count as zero */
function hDay(d){const L=(S.nlog||{})[d]||[];if(!L.length)return nZero(d)?Object.assign(dTot(d),{d,out:false}):{d,none:1};const t=dTot(d);t.d=d;t.out=L.some(e=>!e.qa&&fBy(e.f).g==='out');return t}
/* buckets: daily up to 92 days, then weekly, then monthly; a bucket's value is the average of its logged days */
function hBuckets(rows){const n=rows.length,sz=n<=92?1:n<=740?7:30,out=[];
 for(let e=n;e>0;e-=sz){const ch=rows.slice(Math.max(0,e-sz),e),lg=ch.filter(r=>!r.none),av=f=>lg.length?lg.reduce((a,r)=>a+f(r),0)/lg.length:null;
  out.unshift({d:ch[0].d,d2:ch[ch.length-1].d,n:lg.length,k:av(r=>r.k),p:av(r=>r.p),sf:av(r=>r.sf),v:av(r=>r.v),u:av(r=>r.u),sq:av(r=>r.sq)})}
 return{b:out,sz}}
const hNice=v=>{if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return([1,1.2,1.5,2,2.5,3,4,5,6,8,10].find(x=>m<=x+1e-9))*p};
const hTick=v=>v>=1000?String(Math.round(v/10)/100)+'k':String(Math.round(v*100)/100);
/* bar chart; o: key, key2 (stacked on top), lim (limit: bars over it use the accent), min (minimum: bars under it are faded), roll (7-point average line) */
function hChart(B,sz,o){const W=320,H=150,L=30,R=6,T=10,Bm=20,pw=W-L-R,ph=H-T-Bm,n=B.length,val=b=>b[o.key]==null?null:b[o.key]+(o.key2?b[o.key2]||0:0);
 const vs=B.map(val).filter(v=>v!=null);if(!vs.length)return '<p class="mute" style="margin:6px 0 0;font-size:13px">Nothing logged in this range.</p>';
 const tg=o.lim||o.min||0,mx=hNice(Math.max(...vs,tg)*1.08),Y=v=>T+ph-(v/mx)*ph,slot=pw/n,bw=Math.max(.8,slot*(n>60?.8:.66)),X=i=>L+i*slot+(slot-bw)/2;
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(o.lbl||'')}">`;
 [0,.5,1].forEach(f=>{const y=Y(mx*f).toFixed(1);s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/><text x="${L-4}" y="${(+y+3).toFixed(1)}" text-anchor="end" font-size="9" fill="var(--mute)">${hTick(mx*f)}</text>`});
 B.forEach((b,i)=>{const v=b[o.key];if(v==null)return;const x=X(i).toFixed(1),tot=val(b),c=o.lim&&tot>o.lim?'var(--acc)':'var(--pri)',op=o.min&&tot<o.min?' fill-opacity=".45"':'';
  s+=`<rect x="${x}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,ph+T-Y(v)).toFixed(1)}" fill="${c}"${op} rx="${bw>4?1.5:0}"><title>${hLbl(b.d)}${sz>1?' – '+hLbl(b.d2):''}: ${o.fmt(tot)}</title></rect>`;
  if(o.key2&&b[o.key2])s+=`<rect x="${x}" y="${Y(tot).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(v)-Y(tot)).toFixed(1)}" fill="var(--acc)" rx="${bw>4?1.5:0}"/>`});
 if(tg){const y=Y(tg).toFixed(1);s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--ink)" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="4 3"/>`}
 if(o.roll&&sz===1&&n>=14){const pts=[];B.forEach((b,i)=>{const w=B.slice(Math.max(0,i-6),i+1).map(val).filter(v=>v!=null);if(w.length>=3&&val(b)!=null)pts.push(`${(X(i)+bw/2).toFixed(1)},${Y(w.reduce((a,c)=>a+c,0)/w.length).toFixed(1)}`)});
  if(pts.length>1)s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`}
 const xl=[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i),fmt=sz>=30?{month:'short',year:'2-digit'}:{month:'short',day:'numeric'};
 xl.forEach((i,j)=>{s+=`<text x="${(X(i)+bw/2).toFixed(1)}" y="${H-5}" text-anchor="${j===0?'start':j===xl.length-1?'end':'middle'}" font-size="9" fill="var(--mute)">${hLbl(B[i].d,fmt)}</text>`});
 return s+'</svg>'}
/* the last 7 days, one labeled bar a day */
function hWeekBars(rows,tg){const W=320,H=120,T=16,Bm=18,ph=H-T-Bm,slot=W/7,bw=slot*.6,vs=rows.filter(r=>!r.none).map(r=>r.k),mx=hNice(Math.max(1,...vs,tg||0)*1.05),Y=v=>T+ph-(v/mx)*ph,today=dk(Date.now());
 let s=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;margin-top:10px" role="img" aria-label="Calories each day, last 7 days"><line x1="0" x2="${W}" y1="${T+ph}" y2="${T+ph}" stroke="currentColor" stroke-opacity=".25"/>`;
 if(tg){const y=Y(tg).toFixed(1);s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="4 3"/>`}
 rows.forEach((r,i)=>{const cx=i*slot+slot/2,x=(cx-bw/2).toFixed(1),dl=r.d===today?'Today':hLbl(r.d,{weekday:'short'});
  s+=`<text x="${cx.toFixed(1)}" y="${H-4}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="${r.d===today?1:.7}"${r.d===today?' font-weight="600"':''}>${dl}</text>`;
  if(r.none){s+=`<text x="${cx.toFixed(1)}" y="${(T+ph-4).toFixed(1)}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity=".6">–</text>`;return}
  const y=Y(r.k);s+=`<rect x="${x}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(T+ph-y).toFixed(1)}" rx="3" fill="${tg&&r.k>tg?'var(--lc)':'currentColor'}" fill-opacity="${tg&&r.k>tg?1:.82}"/><text x="${cx.toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor">${hK(r.k)}</text>`});
 return s+'</svg>'}
function vHist(){const N=S.nut,tg=calOn()||wwOn()?calTarget():null,pt=pTgt(),today=dk(Date.now()),first=hFirst();
 const R7=nDays(7).map(hDay),L7=R7.filter(r=>!r.none),k7=L7.reduce((a,r)=>a+r.k,0),p7=L7.reduce((a,r)=>a+r.p,0);
 const span=first?Math.round((hDate(today)-hDate(first))/864e5)+1:1,nd=HR?HR:Math.max(7,span),rows=nDays(nd).map(hDay),lg=rows.filter(r=>!r.none),{b:B,sz}=hBuckets(rows);
 const av=f=>lg.length?lg.reduce((a,r)=>a+f(r),0)/lg.length:0,sfL=N.chol?sfGt(sfPct()):null,share=!calOn()?(wwOn()?wwDay():bankSize()/7):null,est=[...rows,...R7].some(r=>r.out)&&!calOn();
 const card=(h,avg,chart,foot)=>`<div class="card"><div class="row" style="align-items:baseline"><b class="sp">${h}</b><span class="mute" style="font-size:14px">${avg}</span></div>${chart}${foot?`<p class="mute" style="margin:6px 0 0;font-size:13px">${foot}</p>`:''}</div>`;
 const per=sz===1?'Each bar is a day':sz===7?'Each bar is a week, averaged over the days you logged':'Each bar is a month, averaged over the days you logged';
 /* calendar weeks, newest first */
 const wks=[];let wk=wkKeys(today);for(let i=0;i<8;i++){const r=wk.filter(d=>d<=today).map(hDay).filter(x=>!x.none);if(r.length||i<4)wks.push({d:wk[0],n:r.length,k:r.reduce((a,x)=>a+x.k,0),p:r.reduce((a,x)=>a+x.p,0)});if(first&&wk[0]<=first)break;wk=wkKeys(dkAdd(wk[0],-1))}
 return nNav()+`<div class="npanel"><span class="pnx" style="display:block">Last 7 days</span><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><b class="bkh">${hK(k7)}</b><span class="pnx">kcal eaten</span></div>
 <p class="pnx" style="margin:6px 0 0">${L7.length?`${hK(k7/L7.length)} a day on average over ${L7.length} logged day${L7.length>1?'s':''}${L7.length<7?` (${7-L7.length} not logged)`:''} · ${Math.round(p7/L7.length)} g protein a day`:'Nothing logged in the last 7 days.'}</p>
 ${tg&&L7.length?`<p class="pnx" style="margin:2px 0 0;opacity:.85">Target ${hK(tg*L7.length)} for those days · ${k7>tg*L7.length?hK(k7-tg*L7.length)+' over':hK(tg*L7.length-k7)+' under'}</p>`:''}${hWeekBars(R7,tg)}</div>
 <div class="chips" style="padding-top:4px">${HRS.map(([v,l])=>`<button class="chip ${HR===v?'on':''}" data-a="hiR" data-v="${v}">${l}</button>`).join('')}</div>
 ${lg.length?`<p class="mute" style="margin:-4px 0 10px;font-size:13px">${lg.length} of ${nd} days logged${HR===0&&first?` since ${hLbl(first,{month:'short',day:'numeric',year:'numeric'})}`:''}. Averages count logged days only. ${per}.</p>`:`<div class="card"><p class="mute" style="margin:0">Nothing logged in this range yet.</p></div>`}
 ${lg.length?card('Calories',`${hK(av(r=>r.k))} kcal a day`,hChart(B,sz,{key:'k',lim:tg,roll:1,lbl:'Calories',fmt:v=>hK(v)+' kcal'}),`${tg?`Dashed line: your ${hK(tg)} kcal target; bars over it use the accent color. `:''}${sz===1&&nd>=14?'The solid line is the 7-day average. ':''}${est?'Meals out are estimated from their squares.':''}`)
 +card('Protein',`${Math.round(av(r=>r.p))} g a day`,hChart(B,sz,{key:'p',min:pt?pt[0]:0,roll:1,lbl:'Protein',fmt:v=>Math.round(v)+' g'}),pt?`Dashed line: the low end of your ${pt[0]}–${pt[1]} g range; faded bars fell short. Hit on ${lg.filter(r=>r.p>=pt[0]).length} of ${lg.length} logged days.`:'')
 +card('Saturated fat',`${r1(av(r=>r.sf))} g a day`,hChart(B,sz,{key:'sf',lim:sfL,lbl:'Saturated fat',fmt:v=>r1(v)+' g'}),sfL?`Dashed line: your limit of about ${sfL} g a day.`:'')
 +card('Vegetables and fruit',`${r1(av(r=>r.v))} veg · ${r1(av(r=>r.u))} fruit a day`,hChart(B,sz,{key:'v',key2:'u',min:5,lbl:'Vegetable and fruit servings',fmt:v=>r1(v)+' servings'}),'Servings a day: vegetables in the main color, fruit stacked on top in the accent. Dashed line: 5 servings.')
 +(share!=null?card(wwOn()?'Points':'Squares',`${fmtSq(av(r=>r.sq))} a day`,hChart(B,sz,{key:'sq',lim:share,lbl:UN(),fmt:v=>fmtSq(v)+' '+UN()}),`Dashed line: your average daily share of the weekly ${wwOn()?'budget':'bank'} (${fmtSq(share)}).`):'')
 +`<h2>By week</h2><div class="card tgrid">${wks.map(w=>`<div class="trow" style="grid-template-columns:60px 1fr 1fr 1fr"><span class="mute">${hLbl(w.d)}</span>${w.n?`<span><b>${hK(w.k)}</b><span class="mute"> kcal</span></span><span><b>${hK(w.k/w.n)}</b><span class="mute"> /day</span></span><span><b>${Math.round(w.p/w.n)}</b><span class="mute"> g · ${w.n}d</span></span>`:'<span class="mute" style="grid-column:2/5">not logged</span>'}</div>`).join('')}<p class="mute" style="margin:6px 0 0;font-size:13px">Weeks start on ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][N.ws||0]}. Total calories, average per logged day, average protein and days logged.</p></div>`:''}`}
function hiClick(a,b){if(a==='hiR'){HR=+b.dataset.v;render();return true}return false}
