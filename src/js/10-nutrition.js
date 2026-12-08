const ALG=[['n','Peanut'],['t','Tree nut'],['s','Shellfish'],['f','Fish'],['e','Egg'],['y','Soy'],['z','Sesame']];
const BL={m:'meat',f:'fish',s:'shellfish',e:'egg',d:'dairy',H:'honey',g:'gluten',n:'peanut',t:'tree nut',y:'soy',z:'sesame'};
const FLL=[['m','Meat or poultry'],['r','Red meat'],['x','Processed meat'],['f','Fish'],['s','Shellfish'],['e','Egg'],['d','Dairy'],['g','Gluten'],['n','Peanut'],['t','Tree nut'],['y','Soy'],['z','Sesame'],['F','Fried'],['k','Simple carb or sweet'],['a','Added sugar'],['v','Vegetable serving'],['u','Fruit serving'],['l','Leafy green'],['o','Omega-3 source'],['w','Protein powder']];
const NPR={rda:[.36,.45],gen:[.45,.55],low:[.7,.8],std:[.8,1],cut:[1,1.2]};
const prOpts=()=>wOn()?[['low','0.7–0.8 g/lb'],['std','0.8–1 g/lb (default)'],['cut','1–1.2 g/lb, eating in a deficit']]:[['rda','0.36–0.45 g/lb, the minimum'],['gen','0.45–0.55 g/lb (default)'],['low','0.7–0.8 g/lb, if you lift or train hard']];
const prKey=()=>{const o=prOpts().map(x=>x[0]);return o.includes(S.nut.pr)?S.nut.pr:wOn()?'std':'gen'};
let ND=null,NV='day',NF=null,NB=null;
const nutOn=()=>!!(S.nut&&S.nut.on)&&S.mode!=='w';
const wOn=()=>S.mode!=='n';
const nBase=()=>({on:0,set:0,diet:'omni',gf:0,df:0,chol:0,alg:[],bw:S.bw||'',bwu:S.bwu||S.units,pr:'',like:{},lim:{},kb:null,sfc:13,custom:[]});
const fAll=()=>FD.concat((S.nut&&S.nut.custom)||[]);
const fBy=id=>fAll().find(f=>f.id===id)||{id,n:'Unknown food',s:'',g:'oth',p:0,k:0,sf:0,fs:0,fl:''};
const has=(f,c)=>f.fl.includes(c);
const tierOf=f=>has(f,'F')||has(f,'a')?'c':f.g==='pro'?'p':f.g==='veg'||f.g==='fruit'||f.g==='oth'?'u':f.g==='dairy'?'d':f.g==='drink'&&f.k<=5?'u':'c';
const TIERL={u:'Unlimited',p:'Protein',d:'Dairy',c:'Counted'};
const meatEater=()=>!['pesc','veg','vegan'].includes(S.nut.diet);
function nBlock(f){const N=S.nut,d=N.diet||'omni',x=[];if(d==='vegan')x.push('m','f','s','e','d','H');else if(d==='veg')x.push('m','f','s');else if(d==='pesc')x.push('m');if(N.gf)x.push('g');if(N.df)x.push('d');(N.alg||[]).forEach(a=>x.push(a));return x.find(c=>has(f,c))||''}
const allowed=f=>!nBlock(f);
const limCat=f=>has(f,'k')?'k':has(f,'x')?'x':has(f,'F')?'F':'';
const liked=f=>!limCat(f)||!!(S.nut.like||{})[f.id];
const r1=x=>Math.round(x*10)/10;
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dkAdd=(k,m)=>{const[y,mo,d]=k.split('-').map(Number);return dk(new Date(y,mo-1,d+m))};
const wkKeys=k=>{const[y,mo,d]=k.split('-').map(Number),s=-new Date(y,mo-1,d).getDay();return Array.from({length:7},(_,i)=>dkAdd(k,s+i))};
const saveNut=()=>put('nut',{n:S.nut});
function saveNL(k){const m=k.slice(0,7),d={};for(const x in S.nlog||{})if(x.startsWith(m))d[x]=S.nlog[x];put('nl-'+m,Object.keys(d).length?{d}:null)}
function nLog(k,id,dq){const NL=S.nlog||(S.nlog={}),L=NL[k]||(NL[k]=[]),e=L.find(x=>x.f===id);
 if(e){e.q=Math.max(0,Math.round((e.q+dq)*2)/2);if(!e.q)L.splice(L.indexOf(e),1)}else if(dq>0)L.push({f:id,q:dq,t:Date.now()});
 if(!L.length)delete NL[k];saveNL(k)}
function recent(days){const out=[],seen=new Set(),cut=dkAdd(dk(Date.now()),-days);Object.keys(S.nlog||{}).filter(k=>k>=cut).sort().reverse().forEach(k=>S.nlog[k].slice().reverse().forEach(e=>{if(!seen.has(e.f)){seen.add(e.f);out.push(e.f)}}));return out}
function dTot(k){const o={p:0,kc:0,sf:0,fs:0,v:0,u:0,st:0};((S.nlog||{})[k]||[]).forEach(e=>{const f=fBy(e.f),q=e.q,t=tierOf(f);o.p+=f.p*q;o.sf+=f.sf*q;o.fs+=f.fs*q;if(has(f,'v'))o.v+=q;if(has(f,'u'))o.u+=q;if(has(f,'S'))o.st+=q;if(t==='c'||t==='d')o.kc+=f.k*q});return o}
const isPlant=f=>!/[mfsedHFkaw]/.test(f.fl)&&(['veg','fruit','grain','fat'].includes(f.g)||f.g==='pro')&&!['olive','coco'].includes(f.id);
function wTally(k){const o={r:0,x:0,F:0,k:0,l:0,o:0,pl:new Set()};wkKeys(k).forEach(d=>((S.nlog||{})[d]||[]).forEach(e=>{const f=fBy(e.f),q=e.q;if(has(f,'x'))o.x+=q;else if(has(f,'r'))o.r+=q;if(has(f,'F'))o.F+=q;if(has(f,'k'))o.k+=q;if(has(f,'l'))o.l+=q;if(has(f,'o'))o.o+=q;if(isPlant(f))o.pl.add(f.id)}));return o}
const limDef=()=>S.nut.chol?{r:2,x:1,F:1,k:null}:{r:3,x:2,F:2,k:null};
const lims=()=>Object.assign(limDef(),S.nut.lim||{});
function pTgt(){const N=S.nut,own=n(N.bw),b=own||n(S.bw);if(!b)return null;const lb=((own?N.bwu:S.bwu)||S.units)==='kg'?b*2.2046:b,r=NPR[prKey()];return[Math.round(lb*r[0]),Math.round(lb*r[1])]}
const ptxt=()=>{const t=pTgt();return t?`Target: <b>${t[0]}–${t[1]} g</b> protein a day`:'Add body weight to get a target'};
function noteOf(f){if(has(f,'w'))return(['peapw','ricepw'].includes(f.id)?'On its own it runs low in some essential amino acids; a blend or soy covers the full set. ':'')+'Pick one that is third-party tested (NSF Certified for Sport or Informed Choice). Flavored powders can carry added sugar.';
 if(f.id==='grapef')return'Raises blood levels of some statins (simvastatin, lovastatin, atorvastatin). Check with a pharmacist if you take one.';
 if(f.id==='oats')return'Regular oats are often cross-contaminated with wheat.';return''}
function powPick(){const N=S.nut,o=N.diet==='vegan'||N.df?['soypw','blendpw','peapw','ricepw']:['whey','casein','soypw','blendpw','eggpw','peapw'];return o.map(fBy).filter(allowed)}
function proFoods(){return FD.filter(f=>allowed(f)&&!/[rxFwa]/.test(f.fl)&&(f.g==='pro'||(f.g==='dairy'&&f.p>=15))).sort((a,b)=>b.p-a.p)}
const nRedraw=()=>NB?nbDraw():render();

/* setup sections, shared by the first-run sheet and settings */
function secDiet(){const N=S.nut,b=(a,v,l,on)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${v}">${l}</button>`;
 return `<p class="mute" style="margin:0">Pick what applies. All optional, all changeable later.</p><div class="opt">${[['omni','Eat everything'],['pesc','Pescatarian'],['veg','Vegetarian'],['vegan','Vegan']].map(([v,l])=>b('nDietB',v,l,N.diet===v)).join('')}</div><div class="opt">${[['gf','Gluten-free'],['df','Dairy-free'],['chol','High cholesterol']].map(([v,l])=>b('nTog',v,l,N[v])).join('')}</div>
 <p class="mute" style="margin:14px 0 0"><b>Allergies</b></p><div class="opt">${ALG.map(([v,l])=>b('nAlg',v,l,N.alg.includes(v))).join('')}</div><p class="mute" style="margin:10px 0 0">Filtering is only as good as the food tags here and the ones you add. It doesn't replace reading labels.</p>`}
function secPro(){const N=S.nut;return `<p class="mute" style="margin:0 0 10px">${wOn()?`The default is 0.8–1 g per lb of body weight (about 1.8–2.2 g/kg). In the largest meta-analysis of protein and lifting (Morton 2018, 49 trials) gains leveled off near 0.7 g/lb, with the upper estimate at 1 g/lb. Going higher matters most when eating in a calorie deficit.`:`Without lifting, the default is 0.45–0.55 g per lb of body weight (1.0–1.2 g/kg), the range expert groups such as PROT-AGE suggest for adults as they age. The RDA (Recommended Dietary Allowance, the amount that prevents deficiency) is 0.36 g/lb (0.8 g/kg).`}</p>
 <input class="f" inputmode="decimal" data-f="nbw" value="${esc(N.bw)}" placeholder="Body weight (${N.bwu||S.units})"><div class="opt">${prOpts().map(([v,l])=>`<button class="chip ${prKey()===v?'on':''}" data-a="nPr" data-v="${v}">${l}</button>`).join('')}</div><p id="nbwt" style="margin:10px 0 0">${ptxt()}</p>`}
const LG={k:[['Breads and starches',['wrice','wbread','pasta','bagel','ftort','crack','pretz','pizza']],['Sweets',['candy','dchoc','mchoc','cookie','cake','pastry','donut','muffin','icecr']],['Sweet drinks',['soda','ojuice','sport','lattes']],['Breakfast and sweeteners',['cereal','granola','gbar','fyog','honey']]],x:[['Processed meats',['bacon','saus','hotdog','ham','delit','salami','jerky','csaus','nugg']]],F:[['Fried foods',['fchk','ffish','fshrimp','fries','orings','mozzs','chips','tchips','falafel']]]};
function secLikes(c){const groups=LG[c].map(([t,ids])=>[t,ids.map(fBy).filter(f=>limCat(f)===c&&allowed(f))]),seen=new Set(LG[c].flatMap(g=>g[1])),rest=FD.filter(f=>limCat(f)===c&&allowed(f)&&!seen.has(f.id));if(rest.length)groups.push(['Other',rest]);
 const G=groups.filter(g=>g[1].length),one=G.length===1;return G.map(([t,fs])=>`<p class="mute" style="margin:${one?6:14}px 0 0">${one?'':`<b>${t}</b> · `}${fs.filter(liked).length} of ${fs.length}${one?' liked':''}</p><div class="opt">${fs.map(f=>`<button class="chip ${liked(f)?'on':''}" data-a="nLike" data-id="${f.id}">${esc(f.n)}</button>`).join('')}</div>`).join('')}
function secLims(){const L=lims(),opts=[['off','No limit'],[0,'None'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[7,'7'],[10,'10'],[14,'14']];
 const row=(k,l)=>`<label class="row"><span class="sp">${l}</span><select class="f" style="width:auto" data-f="nlim" data-k="${k}">${opts.map(([v,t])=>`<option value="${v}" ${String(L[k]??'off')===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return `<p class="mute" style="margin:0">Servings per week, Sunday to Saturday.${S.nut.chol?' Defaults are tighter with high cholesterol.':''}</p><div style="display:grid;gap:8px;margin-top:8px">${meatEater()?row('r','Red meat (beef, pork, lamb)')+row('x','Processed meat'):''}${row('F','Fried food')}${row('k','Simple carbs and treats')}</div>`}
function secKcal(){const kb=S.nut.kb;return `<label class="row"><span class="sp">Daily budget for counted calories<span class="mute" style="display:block">Dairy, starches, sweets, fats and fried food only</span></span><select class="f" style="width:auto" data-f="nkb">${[['','None'],[300],[500],[750],[1000],[1250],[1500],[2000]].map(([v,t])=>`<option value="${v}" ${String(kb??'')===String(v)?'selected':''}>${t||v}</option>`).join('')}</select></label>`}
function secChol(){return `<label class="row"><span class="sp">Daily saturated fat cap<span class="mute" style="display:block">The American Heart Association suggests 5–6% of calories, about 11–13 g on 2,000 kcal</span></span><select class="f" style="width:auto" data-f="nsfc">${[10,11,13,16,20].map(v=>`<option ${v==S.nut.sfc?'selected':''}>${v}</option>`).join('')}</select></label>`}
function conflicts(){const N=S.nut,ids=new Set([...Object.keys(N.like||{}).filter(i=>N.like[i]),...(N.custom||[]).map(f=>f.id),...recent(60)]);const c=[...ids].map(fBy).filter(f=>nBlock(f));if(!c.length)return'';
 return `<div class="card"><b>Hidden by your diet settings</b><p class="mute" style="margin:4px 0 6px">Kept, not deleted. They come back if you change the setting.</p>${c.map(f=>`<div style="font-size:15px">${esc(f.n)} <span class="mute">· ${BL[nBlock(f)]}</span></div>`).join('')}</div>`}

function nbOpen(){if(NB){nbDraw();return}if(!S.nut)S.nut=nBase();if(!n(S.nut.bw)&&n(S.bw)){S.nut.bw=S.bw;S.nut.bwu=S.bwu||S.units}NB={step:0};nbDraw()}
function nbDraw(){const s=NB.step,N=S.nut;let body='';
 if(s===0)body=`<h2>Your diet</h2>`+secDiet();
 if(s===1)body=`<h2>Protein target</h2>`+secPro();
 $('#modal').innerHTML=`<div class="ov setup"><div class="sheet nutsh"><p class="mute" style="margin:0 0 -6px">Nutrition setup · ${s+1} of 2</p>${body}<div class="row" style="margin-top:16px">${s?'<button class="btn sp" data-a="nbBack">Back</button>':'<button class="btn sp" data-a="nbSkip">Not now</button>'}${s===1?'<button class="btn pri sp" data-a="nbDone">Start tracking</button>':'<button class="btn pri sp" data-a="nbNext">Next</button>'}</div></div></div>`}

/* food picker */
function nfOpen(){NF={q:'',g:'all',cx:false,fl:''};nfDraw()}
function nfDraw(){$('#modal').innerHTML=`<div class="ov"><div class="sheet nutsh"><div class="row"><h2 class="sp" style="margin:0">Add food</h2><button class="btn sm pri" data-a="closeM">Done</button></div><input class="f" id="nfq" data-f="nfq" value="${esc(NF.q)}" placeholder="Search foods" autocomplete="off" style="margin-top:10px"><div class="chips">${[['all','All']].concat(NG).map(([v,l])=>`<button class="chip ${NF.g===v?'on':''}" data-a="nG" data-v="${v}">${l}</button>`).join('')}</div><div id="nfl"></div></div></div>`;nfList()}
function nfItem(f,cnt){const t=tierOf(f),c=t==='c'||t==='d',bd=[],N=S.nut;
 if(has(f,'r')&&!has(f,'x'))bd.push(['Less',N.chol]);if(limCat(f))bd.push([liked(f)?'Limit':'Not on your list',N.chol&&limCat(f)!=='k']);if(N.chol&&f.sf>=4)bd.push(['High sat fat',1]);const nt=noteOf(f);
 return `<button class="pl nfi" data-a="nAdd" data-id="${f.id}"><span class="tdot t${t}" style="margin-top:7px"></span><span class="sp"><span style="display:block;font-weight:500">${esc(f.n)}${bd.map(([l,h])=>` <span class="nbadge ${h?'hi':''}">${l}</span>`).join('')}</span><span class="mute" style="font-size:13px">${esc(f.s)} · ${r1(f.p)} g protein${c?' · '+f.k+' kcal':''}${N.chol&&f.sf?' · '+f.sf+' g sat fat':''}</span>${nt?`<span class="mute" style="display:block;font-size:12px;line-height:1.35">${nt}</span>`:''}</span><span class="nq">${cnt[f.id]?'×'+cnt[f.id]:'+'}</span></button>`}
function nfList(){const el=$('#nfl');if(!el)return;if(NF.cx){el.innerHTML=cxForm();return}
 const q=NF.q.trim().toLowerCase(),g=NF.g,cnt={};((S.nlog||{})[ND]||[]).forEach(e=>cnt[e.f]=e.q);
 let fs=fAll().filter(f=>allowed(f)&&(q||g==='all'||f.g===g)&&(!q||f.n.toLowerCase().includes(q)));if(!q)fs=fs.filter(liked);
 fs=fs.map((f,i)=>[f,i]).sort((a,b)=>(liked(b[0])-liked(a[0]))||(has(a[0],'r')-has(b[0],'r'))||a[1]-b[1]).map(x=>x[0]);
 let rec='';if(!q&&g==='all'){const r=recent(30).map(fBy).filter(f=>allowed(f)&&f.n!=='Unknown food').slice(0,8);if(r.length)rec=`<p class="mute" style="margin:8px 0 0"><b>Recent</b></p>${r.map(f=>nfItem(f,cnt)).join('')}<p class="mute" style="margin:14px 0 0"><b>All foods</b></p>`}
 el.innerHTML=rec+(fs.map(f=>nfItem(f,cnt)).join('')||'<p class="empty">No match. Add it as a custom food.</p>')+`<button class="btn wide" style="margin-top:12px" data-a="nfCx">+ Custom food</button>`}
function cxForm(){return `<div class="card" style="margin-top:10px;display:grid;gap:8px"><b>Custom food</b><input class="f" id="cfn" placeholder="Name" value="${esc(NF.q)}"><input class="f" id="cfs" placeholder="Serving, e.g. 1 cup"><select class="f" id="cfg">${NG.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><div class="row"><input class="f sp" id="cfp" inputmode="decimal" placeholder="Protein g" style="width:0"><input class="f sp" id="cfk" inputmode="decimal" placeholder="Calories" style="width:0"></div><div class="row"><input class="f sp" id="cfsf" inputmode="decimal" placeholder="Sat fat g" style="width:0"><input class="f sp" id="cffs" inputmode="decimal" placeholder="Soluble fiber g" style="width:0"></div>
 <p class="mute" style="margin:4px 0 0">Tag what's in it so diet and allergy filters work</p><div class="opt">${FLL.map(([c,l])=>`<button class="chip ${NF.fl.includes(c)?'on':''}" data-a="cfFl" data-c="${c}">${l}</button>`).join('')}</div><div class="row"><button class="btn sp" data-a="nfCxNo">Cancel</button><button class="btn pri sp" data-a="cfSave">Save and log</button></div></div>`}

/* screens */
function nOffer(){if(S.nut||S.active||!(S.ob||S.routines.length||S.workouts.length))return'';
 return `<div class="card" style="margin-bottom:10px"><b>Nutrition tracking</b><p class="mute" style="margin:4px 0 10px">Protein-first food log with diet and allergy filters. Optional, and you can turn it off later.</p><div class="row"><button class="btn sm" data-a="nNo">No thanks</button><button class="btn sm pri" data-a="nSetup">Set up</button></div></div>`}
const ndots=(v,mx,c)=>Array.from({length:mx},(_,i)=>`<i class="${v>=i+1?c:''}"></i>`).join('');
const nbar=(v,mx,over)=>`<div class="nbar"><i class="${over?'over':''}" style="width:${mx?Math.min(100,v/mx*100):0}%"></i></div>`;
function nSugg(k,T,tg){const N=S.nut,out=[],today=k===dk(Date.now()),plant=!meatEater();
 if(tg&&today){const gap=tg[0]-T.p;let short=false;if(!plant){let c=0;for(let i=1;i<=3;i++){const d=dkAdd(k,-i),L=(S.nlog||{})[d];if(L&&L.length&&dTot(d).p<tg[0])c++}short=c===3}
  if(gap>(wOn()?25:20)&&(plant||short)){const pw=wOn()?powPick()[0]:null,fd=proFoods().filter(f=>!pw||f.id!==pw.id).slice(0,3);
   out.push(`<div class="card nsug"><b>${Math.round(gap)} g protein to go</b><p class="mute" style="margin:4px 0 8px">${plant?'Meat-free days often run short.':'Short of your target three days running.'}${pw?' A scoop of powder is the cheapest way to close the gap.':''}</p><div class="opt">${[pw,...fd].filter(Boolean).map(f=>`<button class="chip" data-a="nQuick" data-id="${f.id}">+ ${esc(f.n)} · ${f.p} g</button>`).join('')}</div></div>`)}}
 const L=((S.nlog||{})[k]||[]).map(e=>fBy(e.f)),bad=L.filter(f=>/[rxF]/.test(f.fl)),lm=lims(),W=wTally(k),NM={r:'red meat',x:'processed meat',F:'fried food'},over=['r','x','F'].filter(c=>lm[c]!=null&&W[c]>lm[c]);
 if(bad.length&&(N.chol||over.length)){const sw=['chk','salmon','turk','wfish','tofu','lent','bbean','tempeh'].map(fBy).filter(allowed).slice(0,4);
  out.push(`<div class="card nsug"><b>Swap ideas</b><p class="mute" style="margin:4px 0 8px">${over.length?'Over your weekly limit for '+over.map(c=>NM[c]).join(' and ')+'. ':''}${N.chol?'With high cholesterol, red meat, processed meat and fried food are the first to trade out. ':''}Next time, try:</p><div class="opt">${sw.map(f=>`<span class="nbadge" style="font-size:13px;padding:3px 10px">${esc(f.n)}</span>`).join('')}</div></div>`)}
 return out.join('')}
function nTips(){const N=S.nut,t=[];
 if(N.diet==='vegan')t.push('<b>Vitamin B12</b> has no reliable plant source. Take a supplement or eat fortified foods.');
 if(N.diet==='vegan'||N.df)t.push('<b>Calcium and vitamin D</b>: fortified plant milk, calcium-set tofu, kale and bok choy for calcium; vitamin D mostly comes from fortified foods or a supplement.');
 if(N.diet==='veg'||N.diet==='vegan')t.push('<b>Iron</b> from plants absorbs less well. Pair beans, lentils, tofu and greens with vitamin C (peppers, citrus, berries).');
 if(N.gf)t.push('<b>Gluten</b> tags cover main ingredients. Sauces, soy sauce, oats and packaged foods can carry hidden gluten; with celiac disease, read every label.');
 if(N.alg.length)t.push('<b>Allergies</b>: filtering depends on these tags. Read labels.');
 if(N.chol)t.push('<b>High cholesterol</b>: saturated fat is the main dietary lever on LDL (the "bad" cholesterol). Soluble fiber at 5–10 g a day lowers LDL about 3–5%, and 2 g of plant sterols a day about 8–10%.');
 return t.length?`<h2>Notes for your diet</h2><div class="card" style="display:grid;gap:8px;font-size:15px">${t.map(x=>`<div>${x}</div>`).join('')}</div>`:''}
function vFood(){if(!(S.nut&&S.nut.set))return `<div class="card"><b>Set up nutrition</b><p class="mute" style="margin:4px 0 10px">Two quick steps: your diet and a protein target. Limits are under Diet & settings.</p><button class="btn pri" data-a="nSetup">Set up</button></div>`;if(!nutOn())return `<div class="card"><b>Nutrition tracking is off</b><p class="mute" style="margin:4px 0 10px">Turn it on to log food and see protein, produce and weekly limits.</p><button class="btn pri" data-a="nOnOff" data-v="on">Turn on</button></div>`;
 if(NV==='set')return vNutSet();if(NV==='likes')return vNutLikes();
 const today=dk(Date.now());if(!ND||ND>today)ND=today;const k=ND,N=S.nut,T=dTot(k),W=wTally(k),tg=pTgt(),L=lims(),E=(S.nlog||{})[k]||[];
 const lbl=k===today?'Today':k===dkAdd(today,-1)?'Yesterday':(()=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})})();
 const C=351.86,pct=tg?Math.min(1,T.p/tg[0]):0,inr=tg&&T.p>=tg[0];
 const st=!tg?'Add body weight in nutrition settings to get a target':T.p>=tg[1]?'Top of your range':inr?'In range':Math.round(tg[0]-T.p)+' g to the low end of '+tg[0]+'–'+tg[1]+' g';
 const kc=Math.round(T.kc);
 const lrows=[...(meatEater()?[['r','Red meat'],['x','Processed meat']]:[]),['F','Fried food'],['k','Simple carbs and treats']];
 return nNav()+(S.nut.seen?'':`<div class="card nsug"><b>Pick the foods you actually like</b><p class="mute" style="margin:4px 0 10px">Simple carbs, sweets, processed meat and fried food stay off your list until you choose the ones you'd miss.</p><button class="btn sm pri" data-a="nView" data-v="likes">Choose foods</button></div>`)+`<div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="nDay" data-d="-1" aria-label="Previous day">‹</button><b class="sp" style="text-align:center">${lbl}</b><button class="btn sm" data-a="nDay" data-d="1" ${k>=today?'disabled style="opacity:.35"':''} aria-label="Next day">›</button></div>
 <div class="npanel"><div style="display:flex;gap:16px;align-items:center"><div class="nring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="12"/><circle cx="66" cy="66" r="56" fill="none" stroke="${inr?'#7fe0a6':'#a9b4ff'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg><div class="c"><b>${Math.round(T.p)}</b><small>g protein</small></div></div>
 <div class="nstat"><div><div class="row" style="font-size:14px"><span class="sp">Vegetables</span><b>${r1(T.v)} / 5</b></div><div class="ndots">${ndots(T.v,5,'f')}</div></div><div><div class="row" style="font-size:14px"><span class="sp">Fruit</span><b>${r1(T.u)} / 2</b></div><div class="ndots">${ndots(T.u,2,'fu')}</div></div>
 <div style="font-size:14px"><div class="row"><span class="sp">Counted kcal</span><b>${kc}${N.kb?' / '+N.kb:''}</b></div>${N.kb?`<div class="ndots"><i class="${kc>N.kb?'ov':'f'}" style="flex:none;width:${Math.min(100,kc/N.kb*100)}%"></i></div>`:''}</div></div></div>
 <p class="pnx" style="margin:12px 0 0">${st}</p></div>
 ${nSugg(k,T,tg)}
 <div class="card">${E.length?E.map(e=>{const f=fBy(e.f),t=tierOf(f);return `<div class="nrow"><span class="tdot t${t}"></span><div class="sp"><div style="font-weight:500">${esc(f.n)}</div><div class="mute" style="font-size:13px">${e.q} × ${esc(f.s)} · ${r1(f.p*e.q)} g protein${t==='c'||t==='d'?' · '+Math.round(f.k*e.q)+' kcal':''}</div></div><button class="ib" data-a="nDec" data-id="${f.id}" aria-label="Less">−</button><button class="ib" data-a="nInc" data-id="${f.id}" aria-label="More">+</button></div>`}).join(''):'<p class="mute" style="margin:0 0 4px">Nothing logged.</p>'}<button class="btn pri wide" style="margin-top:10px" data-a="nAddOpen">Add food</button></div>
 ${N.chol?`<h2>Cholesterol</h2><div class="card" style="display:grid;gap:10px"><div><div class="row" style="font-size:14px"><span class="sp">Saturated fat</span><b>${r1(T.sf)} / ${N.sfc} g cap</b></div>${nbar(T.sf,N.sfc,T.sf>N.sfc)}</div><div><div class="row" style="font-size:14px"><span class="sp">Soluble fiber (oats, barley, beans, psyllium, fruit)</span><b>${r1(T.fs)} / 10 g</b></div>${nbar(T.fs,10)}</div><div><div class="row" style="font-size:14px"><span class="sp">Plant sterols</span><b>${r1(T.st)} / 2 g</b></div>${nbar(T.st,2)}</div></div>`:''}
 <h2>This week <span class="mute" style="font:400 14px Inter,sans-serif">Sun–Sat</span></h2><div class="card" style="display:grid;gap:10px">${lrows.map(([c,l])=>{const v=W[c],m=L[c],ov=m!=null&&v>m;return `<div><div class="row" style="font-size:14px"><span class="sp">${l}${c==='r'?' <span class="nbadge">lean toward less</span>':''}</span><b ${ov?'style="color:var(--acc)"':''}>${r1(v)}${m!=null?' / '+m:''}</b></div>${m!=null?nbar(v,m||1,ov||(m===0&&v>0)):''}</div>`}).join('')}</div>
 <h2>Performance extras</h2><div class="card" style="display:grid;gap:10px"><p class="mute" style="margin:0">This week. The evidence here is weak and mostly observational, so treat these as nudges.</p>
 <div><div class="row" style="font-size:14px"><span class="sp">Different plant foods</span><b>${W.pl.size} / 30</b></div>${nbar(W.pl.size,30)}<div class="mute" style="font-size:12px">American Gut Project (2018): 30+ plant types a week went with more varied gut bacteria</div></div>
 <div><div class="row" style="font-size:14px"><span class="sp">Leafy greens</span><b>${r1(W.l)} / 6</b></div>${nbar(W.l,6)}<div class="mute" style="font-size:12px">MIND diet (a brain-health eating pattern) target; its 2023 trial found no cognitive benefit over a control diet</div></div>
 <div><div class="row" style="font-size:14px"><span class="sp">Omega-3 servings</span><b>${r1(W.o)} / 2</b></div>${nbar(W.o,2)}<div class="mute" style="font-size:12px">${allowed(fBy('salmon'))?'Fatty fish twice a week, the American Heart Association target':'Flax, chia, walnuts or algae oil; algae oil is the only plant source of the long-chain forms found in fish'}</div></div></div>
 ${nTips()}`}
const nNav=()=>`<div class="chips" style="padding-top:0">${[['day','Today'],['likes','My foods'],['set','Diet & settings']].map(([v,l])=>`<button class="chip ${NV===v?'on':''}" data-a="nView" data-v="${v}">${l}</button>`).join('')}</div>`;
function vNutLikes(){const N=S.nut;return nNav()+`<p class="mute" style="margin:4px 0 12px">Tap only what you actually like. Anything left untapped drops off your food list, so you aren't rationing food you don't even want. Searching by name still finds it. Liked ones stay, with a weekly count.</p><div class="card"><b>Simple carbs and sweets</b>${secLikes('k')}</div>${meatEater()?`<div class="card"><b>Processed meat</b>${N.chol?'<span class="mute"> · tighter limit with high cholesterol</span>':''}${secLikes('x')}</div>`:''}<div class="card"><b>Fried food</b>${N.chol?'<span class="mute"> · tighter limit with high cholesterol</span>':''}${secLikes('F')}</div>`}
function vNutSet(){return nNav()+`<h2 style="margin-top:6px">Diet and allergies</h2><div class="card">${secDiet()}</div>${conflicts()}<h2>Protein</h2><div class="card">${secPro()}</div>
 <h2>Limits and calories</h2><div class="card" style="display:grid;gap:12px">${secLims()}${secKcal()}${S.nut.chol?secChol():''}</div><button class="btn wide danger" data-a="nOff" style="margin-top:8px">Turn off nutrition tracking</button>`}

async function nutClick(a,b){
 if(a==='nSetup'){nbOpen();return true}
 if(a==='nNo'){S.nut=nBase();saveNut();render();return true}
 if(a==='nbNext'){NB.step++;nbDraw();return true}
 if(a==='nbBack'){NB.step=Math.max(0,NB.step-1);nbDraw();return true}
 if(a==='nbSkip'){if(!S.nut.set)S.nut.on=0;saveNut();NB=null;closeM();render();return true}
 if(a==='nbDone'){S.nut.on=1;S.nut.set=1;saveNut();NB=null;closeM();ND=null;NV='day';go('food');return true}
 if(a==='nOnOff'){if(b.dataset.v==='on'){if(S.mode==='w'){S.mode='b';saveMeta()}if(!S.nut||!S.nut.set)nbOpen();else{S.nut.on=1;saveNut();render()}}else if(S.nut){S.nut.on=0;saveNut();render()}return true}
 if(a==='nOff'){if(await ask('Turn off nutrition tracking? Your food log and settings are kept.','Turn off')){S.nut.on=0;saveNut();if(S.mode!=='n'){S.mode='w';saveMeta()}NV='day';go('workout')}return true}
 if(a==='nSet'){NV='set';render();window.scrollTo(0,0);return true}
 if(a==='nView'){NV=b.dataset.v;if(NV==='likes'&&!S.nut.seen){S.nut.seen=1;saveNut()}render();window.scrollTo(0,0);return true}
 if(a==='nBackDay'){NV='day';render();window.scrollTo(0,0);return true}
 if(a==='nDay'){const t=dk(Date.now()),k=dkAdd(ND||t,+b.dataset.d);ND=k>t?t:k;render();return true}
 if(a==='nDietB'){S.nut.diet=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nTog'){const k=b.dataset.v;S.nut[k]=S.nut[k]?0:1;saveNut();nRedraw();return true}
 if(a==='nAlg'){const v=b.dataset.v,A=S.nut.alg,i=A.indexOf(v);i<0?A.push(v):A.splice(i,1);saveNut();nRedraw();return true}
 if(a==='nPr'){S.nut.pr=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nLike'){const L=S.nut.like||(S.nut.like={}),id=b.dataset.id;if(L[id])delete L[id];else L[id]=1;saveNut();nRedraw();return true}
 if(a==='nAddOpen'){nfOpen();return true}
 if(a==='nG'){NF.g=b.dataset.v;NF.cx=false;nfDraw();return true}
 if(a==='nAdd'||a==='nQuick'){const f=fBy(b.dataset.id);nLog(ND,f.id,1);render();if(a==='nAdd')nfList();
  const c=has(f,'x')?'x':has(f,'r')?'r':has(f,'F')?'F':'',lm=lims(),W=wTally(ND),NM={r:'red meat',x:'processed meat',F:'fried food'};
  toast(c&&lm[c]!=null&&W[c]>lm[c]?'Over your weekly '+NM[c]+' limit ('+r1(W[c])+' / '+lm[c]+')':'Added '+f.n);return true}
 if(a==='nInc'||a==='nDec'){nLog(ND,b.dataset.id,a==='nInc'?.5:-.5);render();return true}
 if(a==='nfCx'){NF.cx=true;NF.fl='';nfList();return true}
 if(a==='nfCxNo'){NF.cx=false;nfList();return true}
 if(a==='cfFl'){const c=b.dataset.c;NF.fl=NF.fl.includes(c)?NF.fl.replace(c,''):NF.fl+c;b.classList.toggle('on');return true}
 if(a==='cfSave'){const nm=$('#cfn').value.trim();if(!nm){toast('Name it first');return true}let fl=NF.fl;if(/[rx]/.test(fl)&&!fl.includes('m'))fl+='m';if(fl.includes('x')&&!fl.includes('r')&&/beef|pork|ham|bacon|salami|pepperoni/i.test(nm))fl+='r';
  const f={id:'cf-'+uid(),n:nm,s:$('#cfs').value.trim()||'1 serving',g:$('#cfg').value,p:n($('#cfp').value),k:n($('#cfk').value),sf:n($('#cfsf').value),fs:n($('#cffs').value),fl};
  (S.nut.custom||(S.nut.custom=[])).push(f);if(limCat(f))(S.nut.like||(S.nut.like={}))[f.id]=1;saveNut();NF.cx=false;NF.q='';
  if(!allowed(f)){toast('Saved, but hidden by your diet settings ('+BL[nBlock(f)]+')');nfDraw();return true}
  nLog(ND,f.id,1);render();nfDraw();toast('Saved and logged '+f.n);return true}
 return false}
function nutField(f,t){if(f==='nfq'){NF.q=t.value;nfList();return true}
 if(f==='nbw'){S.nut.bw=t.value;S.nut.bwu=S.units;S.bw=t.value;S.bwu=S.units;saveMeta();saveNut();const e=$('#nbwt');if(e)e.innerHTML=ptxt();return true}
 if(f==='nlim'){const L=S.nut.lim||(S.nut.lim={});L[t.dataset.k]=t.value==='off'?null:+t.value;saveNut();if(!NB)render();return true}
 if(f==='nkb'){S.nut.kb=t.value?+t.value:null;saveNut();if(!NB)render();return true}
 if(f==='nsfc'){S.nut.sfc=+t.value;saveNut();if(!NB)render();return true}
 return false}


