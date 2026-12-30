const ALG=[['n','Peanut'],['t','Tree nut'],['s','Shellfish'],['f','Fish'],['e','Egg'],['y','Soy'],['z','Sesame']];
const BL={m:'meat',f:'fish',s:'shellfish',e:'egg',d:'dairy',H:'honey',g:'gluten',n:'peanut',t:'tree nut',y:'soy',z:'sesame'};
const FLL=[['m','Meat or poultry'],['r','Red meat'],['x','Processed meat'],['f','Fish'],['s','Shellfish'],['e','Egg'],['d','Dairy'],['g','Gluten'],['n','Peanut'],['t','Tree nut'],['y','Soy'],['z','Sesame'],['F','Fried or breaded'],['v','Vegetable serving'],['u','Fruit serving'],['w','Protein powder or shake']];
const NPR={rda:[.36,.45],gen:[.45,.55],low:[.7,.8],std:[.8,1],cut:[1,1.2]};
const prOpts=()=>wOn()?[['low','0.7–0.8 g/lb'],['std','0.8–1 g/lb (default)'],['cut','1–1.2 g/lb, eating in a deficit']]:[['rda','0.36–0.45 g/lb, the minimum'],['gen','0.45–0.55 g/lb (default)'],['low','0.7–0.8 g/lb, if you lift or train hard']];
const prKey=()=>{const o=prOpts().map(x=>x[0]);return o.includes(S.nut.pr)?S.nut.pr:wOn()?'std':'gen'};
let ND=null,NV='day',NF=null,NB=null,NA=null,NM={q:'',f:'c'},NAMT=1;
const nutOn=()=>!!(S.nut&&S.nut.on)&&S.mode!=='w';
const wOn=()=>S.mode!=='n';
const nBase=()=>({on:0,set:0,diet:'omni',gf:0,df:0,chol:0,alg:[],bw:S.bw||'',bwu:S.bwu||S.units,pr:'',plan:isBeta?'cal':'seth',cal:{},lists:{},sq:{},bank:35,ws:0,recw:8,swig:{h:[]},custom:[]});
const fAll=()=>FD.concat((S.nut&&S.nut.custom)||[]);
const shakeF=g=>({id:'pshk-'+g,n:`Protein shake, ${g} g`,s:'1 shake',g:'pro',p:g,k:Math.round(g*5.3),sf:.5,fs:0,fl:'dw'});
const shakeG=()=>Math.max(1,n((S.nut||{}).shakeG)||30);
const fBy=id=>fAll().find(f=>f.id===id)||(/^pshk-\d+$/.test(id)?shakeF(+id.slice(5)):null)||{id,n:'Unknown food',s:'',g:'oth',p:0,k:0,sf:0,fs:0,fl:''};
const has=(f,c)=>f.fl.includes(c);
const meatEater=()=>!['pesc','veg','vegan'].includes(S.nut.diet);
function nBlock(f){const N=S.nut,d=N.diet||'omni',x=[];if(d==='vegan')x.push('m','f','s','e','d','H');else if(d==='veg')x.push('m','f','s');else if(d==='pesc')x.push('m');if(N.gf)x.push('g');if(N.df)x.push('d');(N.alg||[]).forEach(a=>x.push(a));return x.find(c=>has(f,c))||''}
const allowed=f=>!nBlock(f);
const r1=x=>Math.round(x*10)/10;
const half=x=>Math.round(x*2)/2;
const fmtSq=x=>{const q=Math.round(Math.abs(x)*4)/4,w=Math.floor(q),fr=['','¼','½','¾'][Math.round((q-w)*4)];return(x<0&&q?'−':'')+(w||!fr?String(w):'')+fr};
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dkAdd=(k,m)=>{const[y,mo,d]=k.split('-').map(Number);return dk(new Date(y,mo-1,d+m))};
const wkKeys=k=>{const[y,mo,d]=k.split('-').map(Number),ws=(S.nut&&S.nut.ws)||0,s=-((new Date(y,mo-1,d).getDay()-ws+7)%7);return Array.from({length:7},(_,i)=>dkAdd(k,s+i))};
const saveNut=()=>put('nut',{n:S.nut});
/* a past day marked as eaten nothing (S.nut.zero); a blank unmarked day is unknown, not zero */
const nZero=k=>!!((S.nut||{}).zero||{})[k]&&!((S.nlog||{})[k]||[]).length;
const zeroBox=k=>k<dk(Date.now())?(nZero(k)?`<p class="mute" style="margin:0 0 4px">Marked as a day you ate nothing.</p><div class="opt" style="margin-top:6px"><button class="chip" data-a="nZero" data-v="0">Undo</button></div>`:`<p class="mute" style="margin:0 0 4px">Nothing logged. A blank day counts as not tracked.</p><div class="opt" style="margin-top:6px"><button class="chip" data-a="nZero" data-v="1">I ate nothing this day</button></div>`):'<p class="mute" style="margin:0 0 4px">Nothing logged.</p>';
function saveNL(k){const m=k.slice(0,7),d={};for(const x in S.nlog||{})if(x.startsWith(m))d[x]=S.nlog[x];put('nl-'+m,Object.keys(d).length?{d}:null)}

/* free and counted lists */
const FREE0=new Set(['almond','walnut','pumps','nuts','clem','milk1','strc','blueb','strawb','raspb','blackb','melon','kiwi','grapef','lemon','lime','ospray']);
/* Seth's own Free foods (dev only; beta users decide their own) */
const FREE_SETH=new Set(['chkter','steak','jbstrip','ccsoup']);
const SQ0={pinec:1,canfr:1,dfruit:.5,pumix:.25,pumega:.5,ojuice:1,ajuice:1,cjuice:1,gjuice:1.5,lindor:.75,dchoc:1,avotoast:3,gbread:2,mozz:1,olive:1.2,lent:2,bbean:2,kbean:2,chick:2.5,edam:1,lupini:.5,hummus:1,rchick:1.5,refried:1,cashew:2,peanut:2,smartb:.75,odrz:.5,butpat:.25,outsh:.75,seaw:.25,pb:2,icecr:3,quesa:4,tamale:3,ramen:4,shin:5,gcookie:3,gcookie4:4,cookie:1};
const LEG=new Set(['lent','bbean','kbean','chick','edam','lupini']);
function defList(f){if(has(f,'x'))return'c';if(LEG.has(f.id))return['veg','vegan'].includes(S.nut&&S.nut.diet)?'f':'c';if(FREE0.has(f.id)||(!isBeta&&FREE_SETH.has(f.id)))return'f';if(f.id in SQ0||f.g==='out'||has(f,'F'))return'c';
 if(f.g==='fruit'&&has(f,'u'))return'f';
 if(f.g==='veg'||f.g==='oth')return'f';
 if(f.g==='drink'&&f.k<=5)return'f';
 return freeRule(f)?'f':'c'}
/* Seth's plan rule for foods not decided by the user or a default: at least 7.5 g protein per 100 calories and at most 3 g saturated fat per serving */
const freeRule=f=>f.k>0&&f.p*100/f.k>=7.5&&(f.sf||0)<=3;
const HIDE0=new Set(['okra','tempeh','eggp','bokc','sard','mack','trout','wfish','shrimp','ffish','fshrimp','lamb','saus','csaus','turk','grturk','whey','casein','eggpw','soypw','blendpw','peapw','ricepw','gcookie4']);
const hidden=f=>{if(f.id==='vegany'&&wwOn())return true;const h=(S.nut&&S.nut.hide)||{};return f.id in h?!!h[f.id]:(S.nut.plan||'seth')==='seth'&&!isBeta&&HIDE0.has(f.id)};
const listOf=f=>wwOn()?(((S.nut.wl)||{})[f.id]||(wwZero(f)?'f':'c')):has(f,'x')?'c':((S.nut&&S.nut.lists)||{})[f.id]||defList(f);
const sqOf=f=>wwOn()?wwBase(f):sethSq(f);
const wwBase=f=>{const w=(S.nut.wp||{})[f.id];return w!=null?w:wwPts(f)};
const sethSq=f=>{const o=((S.nut&&S.nut.sq)||{})[f.id];return o!=null?o:f.sq!=null?f.sq:SQ0[f.id]!=null?SQ0[f.id]:Math.round((f.k||0)/25)/4};
const kcalOf=f=>f.k||(f.sq?f.sq*100:0);
const dens=f=>{const k=kcalOf(f);if(k<10)return'g';const d=f.p/k*100;return d>=8?'g':d>=4?'y':'r'};
const ddot=f=>`<span class="dd ${dens(f)}" title="${r1(f.p/Math.max(1,kcalOf(f))*100)} g protein per 100 kcal"></span>`;
const outFrac=(e,f)=>e.sq!=null?e.sq/(sethSq(f)||1):e.wp!=null?e.wp/(wwBase(f)||1):1;
const eSq=e=>{const f=fBy(e.f);if(wwOn()){if(e.qa)return wwPts({id:'',k:e.qa.k,p:e.qa.p||0,sf:0,fl:''})*e.q;return listOf(f)==='c'?(e.wp!=null?e.wp:f.g==='out'?Math.round(wwBase(f)*outFrac(e,f)):sqOf(f)*e.q):0}return listOf(f)==='c'?(e.sq!=null?e.sq:f.g==='out'?half(sethSq(f)*outFrac(e,f)):sqOf(f)*e.q):0};
const listTag=f=>{const l=listOf(f);return l==='f'?LBF():l==='c'?fmtSq(sqOf(f))+' '+US():'Sort on first log'};

/* log */
function nList(k){const L=(S.nlog||{})[k]||[];L.forEach(e=>{if(!e.i)e.i=uid()});return L}
function nAdd(k,fid,q,extra){if(S.nut&&S.nut.zero&&S.nut.zero[k]){delete S.nut.zero[k];saveNut()}const NL=S.nlog||(S.nlog={}),L=NL[k]||(NL[k]=[]),f=fBy(fid),sep=(extra&&(extra.sw||extra.sq!=null))||f.g==='out';
 let e=sep?null:L.find(x=>x.f===fid&&!x.sw&&x.sq==null);if(e){if(!e.i)e.i=uid();e.q=Math.round((e.q+q)*1000)/1000}else{e=Object.assign({i:uid(),f:fid,q,t:Date.now()},extra||{});L.push(e)}saveNL(k);return e}
function nAdj(k,i,dir){const NL=S.nlog||{},L=NL[k]||[],e=L.find(x=>x.i===i);if(!e)return;const f=fBy(e.f);
 if(f.g==='out'&&wwOn()){e.wp=Math.max(0,Math.round(eSq(e)+dir));delete e.sq;if(!e.wp)L.splice(L.indexOf(e),1)}
 else if(f.g==='out'){e.sq=Math.max(0,half(eSq(e)+dir*.5));delete e.wp;if(!e.sq)L.splice(L.indexOf(e),1)}
 else{const st=e.sw?.125:f.id==='milk1'?.25:.5;e.q=Math.max(0,Math.round((e.q+dir*st)*1000)/1000);
  if(e.sw&&e.swi!=null&&S.nut.swig&&e.q>0){S.nut.swig.h[e.swi]=e.q;saveNut()}if(!e.q)L.splice(L.indexOf(e),1)}
 if(!L.length)delete NL[k];saveNL(k)}
const swigSize=()=>{const h=((S.nut.swig||{}).h||[]).filter(x=>x>0);return h.length?Math.max(.125,Math.round(h.reduce((a,b)=>a+b,0)/h.length*8)/8):.5};
function logSwig(){const sw=S.nut.swig||(S.nut.swig={h:[]}),q=swigSize(),ex={sw:1};if(sw.h.length<5){ex.swi=sw.h.length;sw.h.push(q);saveNut()}nAdd(ND,'milk1',q,ex)}
function recent(days){const out=[],seen=new Set(),cut=dkAdd(dk(Date.now()),-days);Object.keys(S.nlog||{}).filter(k=>k>=cut).sort().reverse().forEach(k=>S.nlog[k].slice().reverse().forEach(e=>{if(!seen.has(e.f)){seen.add(e.f);out.push(e.f)}}));return out}
function dTot(k){const o={p:0,sf:0,v:0,u:0,sq:0,n:0,k:0,z:nZero(k)?1:0};((S.nlog||{})[k]||[]).forEach(e=>{const f=fBy(e.f),q=e.q;o.n++;if(e.qa){o.p+=(e.qa.p||0)*q;o.k+=e.qa.k*q;return}o.k+=f.g==='out'?sethSq(f)*outFrac(e,f)*100:kcalOf(f)*q;o.p+=f.p*(f.g==='out'?outFrac(e,f):q);o.sf+=f.sf*(f.g==='out'?outFrac(e,f):q);if(has(f,'v'))o.v+=q;if(has(f,'u'))o.u+=q;o.sq+=eSq(e)});return o}
function pTgt(){const N=S.nut,own=n(N.bw),b=own||n(S.bw);if(!b)return null;const lb=((own?N.bwu:S.bwu)||S.units)==='kg'?b*2.2046:b,r=NPR[prKey()];return[Math.round(lb*r[0]),Math.round(lb*r[1])]}
const ptxt=()=>{const t=pTgt();return t?`Target: <b>${t[0]}–${t[1]} g</b> protein a day`:'Add body weight to get a target'};
function noteOf(f){if(has(f,'w'))return(['peapw','ricepw'].includes(f.id)?'On its own it runs low in some essential amino acids; a blend or soy covers the full set. ':'')+'Pick one that is third-party tested (NSF Certified for Sport or Informed Choice).';
 if(f.id==='grapef')return'Raises blood levels of some statins (simvastatin, lovastatin, atorvastatin). Check with a pharmacist if you take one.';
 if(f.id==='oats')return'Regular oats are often cross-contaminated with wheat.';
 if(has(f,'x'))return'Processed meat is always counted.';
 if(['almond','walnut','pumps','nuts'].includes(f.id)&&S.nut.plan==='seth')return'Free up to a handful.';
 if(f.id==='fchk'||f.id==='nugg'||f.id==='ffish'||f.id==='fshrimp')return'Fried or breaded protein counts in full.';return''}
function powPick(){const N=S.nut,o=N.diet==='vegan'||N.df?['soypw','blendpw','peapw','ricepw']:['premier','oikos','myp','p2o20','p2o15','whey','casein','soypw','blendpw','eggpw','peapw'];return o.map(fBy).filter(f=>allowed(f)&&!hidden(f))}
function proFoods(){return FD.filter(f=>allowed(f)&&!hidden(f)&&listOf(f)==='f'&&f.g==='pro'&&!has(f,'w')).sort((a,b)=>b.p-a.p)}
const nRedraw=()=>NB?nbDraw():render();

/* weekly bank */
const sethBank=()=>Math.max(1,n(S.nut.bank)||35);
const bankSize=()=>wwOn()?Math.max(7,wwDay()*7):sethBank();
function bankState(k){const keys=wkKeys(k),full=bankSize(),st=S.nut.start&&S.nut.start>keys[0]?keys.indexOf(S.nut.start):0,si=st<0?7:st,B=Math.round(full*(7-Math.min(si,6))/7*100)/100,idx=keys.indexOf(k),per=full/7,now=dk(Date.now()),T=keys.map((d,i)=>i<si?null:dTot(d)),sp=T.map(t=>t?t.sq:0),
  /* uk: a past day with nothing logged and not marked as eaten nothing; it keeps its usual share, so nothing rolls forward from it */
  uk=keys.map((d,i)=>!!T[i]&&d<now&&!T[i].n&&!T[i].z),eff=sp.map((s,i)=>uk[i]?per:s),nu=uk.slice(0,Math.max(idx,0)).filter(Boolean).length,held=nu*per,before=eff.slice(0,idx).reduce((a,b)=>a+b,0),nd=7-Math.max(idx,0),share=(B-before)/nd,today=sp[idx];
 return{keys,B,per,idx,sp,uk,eff,nu,held,si,share,today,left:share-today,over:Math.max(0,today-Math.max(0,share)),nd,used:before-held+today}}
function bankStrip(bs){if(wwOn())return wwStrip(bs);const ws=S.nut.ws||0,DN=['S','M','T','W','T','F','S'],MAX=12;
 /* pack amounts bottom-up into whole cells; a half square fills half of one cell, and only the top cell can be short */
 const cells=arr=>{const sg=arr.map(([v,c])=>[Math.round(Math.max(0,v)*100)/100,c]).filter(x=>x[0]>0),tot=sg.reduce((a,x)=>a+x[0],0),nc=Math.ceil(tot-1e-9);let out=[],si=0,rem=sg.length?sg[0][0]:0;
  for(let k=0;k<nc;k++){const cap=Math.min(1,tot-k),parts=[];let need=cap;while(need>1e-9&&si<sg.length){const t=Math.min(need,rem);parts.push([t,sg[si][1]]);need-=t;rem-=t;if(rem<=1e-9){si++;rem=si<sg.length?sg[si][0]:0}}out.push({cap,parts})}
  const extra=out.length-MAX;if(extra>0)out=out.slice(0,MAX);
  return out.map(({cap,parts})=>{const top=parts[parts.length-1][1];let acc=0;const inner=parts.slice(0,-1).map(([t,c])=>{const s=`<b class="${c}" style="bottom:${acc/cap*100}%;height:${t/cap*100}%"></b>`;acc+=t;return s}).join('');return `<i class="${top}${cap<1?' h':''}">${inner}</i>`}).join('')+(extra>0?`<em>+${extra}</em>`:'')};
 const futGrey=bs.nd>1?bs.over/(bs.nd-1):0,sh=Math.max(0,bs.share);
 return `<div class="bk">${bs.keys.map((d,i)=>{let c;
  if(i<bs.si){c='<i class="n"></i>'}
  else if(i<bs.idx&&bs.uk[i]){c=cells([[bs.per,'n']])}
  else if(i<bs.idx){const s=bs.sp[i],base=bs.per;c=cells([[Math.min(s,base),'f'],[s-base,'o'],[base-s,'e']])}
  else if(i===bs.idx){const fill=Math.min(bs.today,sh);c=cells([[fill,'f'],[bs.nd===1?bs.today-sh:0,'o'],[sh-fill,'e']])}
  else{const g=Math.min(sh,futGrey);c=cells([[g,'x'],[sh-g,'e']])}
  return `<div class="bkc ${i===bs.idx?'t':''}"><span class="bkd">${DN[(ws+i)%7]}</span>${c}</div>`}).join('')}</div>`}

/* setup sections */
/* saturated fat: share of logged calories (sat fat g x 9 / kcal), limit as % of calories; calories are never shown */
const sfTgt=()=>{const t=typeof calTarget==='function'?calTarget():null;return t||2000};
const sfGt=pct=>Math.round(sfTgt()*pct/100/9);
function sfPct(){const N=S.nut,m=N.sfm||'6';return m==='c'&&n(N.sfp)>0?n(N.sfp):m==='10'?10:6}
function sfSection(){const N=S.nut;if(!N.chol)return'';const m=N.sfm||'6',b=(a,v,l,on)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${v}">${l}</button>`;
 return `<p class="mute" style="margin:14px 0 0"><b>Sat fat limit</b></p><p class="mute" style="margin:4px 0 0;font-size:13px">Measured as a share of the calories you log. The bar is information only.</p>
 <div class="opt">${b('nSfm','6',`6% of calories (AHA, about ${sfGt(6)} g/day)`,m==='6')}${b('nSfm','10',`10% of calories (federal Dietary Guidelines, about ${sfGt(10)} g/day)`,m==='10')}${b('nSfm','c','Custom %',m==='c')}</div>
 ${m==='c'?`<input class="f" inputmode="decimal" data-f="nsfp" value="${esc(N.sfp||'')}" placeholder="Percent of calories" style="margin-top:8px"><p class="mute" style="margin:4px 0 0;font-size:13px">${n(N.sfp)>0?`About ${sfGt(n(N.sfp))} g/day at your calorie target.`:''}</p>`:''}
 <p class="mute" style="margin:12px 0 0"><b>Show as</b></p><div class="opt">${b('nSfs','d','Daily',(N.sfs||'d')==='d')}${b('nSfs','w','Weekly',N.sfs==='w')}</div>
 <p class="mute" style="margin:4px 0 0;font-size:13px">Weekly pools the 7 days ending on the day you're viewing: all the saturated fat over all the calories, not an average of daily percentages. When you've logged under about 80% of your calorie target, the bar shows grams against the limit instead of a percentage, since a half-logged day makes a percentage misleading.</p>`}
function sfCard(k,T){const N=S.nut,pc=sfPct(),wk=N.sfs==='w',tg=sfTgt();let sf=T.sf,kc=T.k,days=1,lbl='Saturated fat';
 if(wk){sf=0;kc=0;days=0;for(let i=0;i<7;i++){const d=dkAdd(k,-i);if(((S.nlog||{})[d]||[]).length||nZero(d)){const t=dTot(d);sf+=t.sf;kc+=t.k;days++}}lbl='Saturated fat · 7 days'}
 const when=wk?(days?`Pooled over the ${days} day${days>1?'s':''} you logged in the 7 days ending ${k===dk(Date.now())?'today':'that day'}.`:'Nothing logged in the last 7 days.'):'';
 if(!days||!kc)return `<div class="card"><div class="row" style="font-size:14px"><span class="sp">${lbl}</span><b>${r1(sf)} g</b></div>${nbar(0,1)}<p class="mute" style="margin:6px 0 0;font-size:13px">${wk?when:'Log food to see how saturated fat compares with your limit.'} Limit: ${pc}% of calories.</p></div>`;
 const low=kc<.8*tg*days;
 if(low){const lim=Math.round(tg*pc/100/9*days);return `<div class="card"><div class="row" style="font-size:14px"><span class="sp">${lbl}</span><b>${r1(sf)} / ${lim} g</b></div>${nbar(sf,lim)}<p class="mute" style="margin:6px 0 0;font-size:13px">Less than about 80% of your calorie target is logged, so this compares grams with the limit (${pc}% of calories${days>1?', for '+days+' days':''}) rather than showing a percentage. ${when}</p></div>`}
 const act=sf*9/kc*100;
 return `<div class="card"><div class="row" style="font-size:14px"><span class="sp">${lbl}</span><b>${r1(act)}% · ${r1(sf)} g</b></div>${nbar(act,pc)}<p class="mute" style="margin:6px 0 0;font-size:13px">Limit: ${pc}% of calories. ${when}</p></div>`}
function secDiet(){const N=S.nut,b=(a,v,l,on)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${v}">${l}</button>`;
 return `<p class="mute" style="margin:0">Pick what applies. All optional, all changeable later.</p><div class="opt">${[['omni','Eat everything'],['pesc','Pescatarian'],['veg','Vegetarian'],['vegan','Vegan']].map(([v,l])=>b('nDietB',v,l,N.diet===v)).join('')}</div><div class="opt">${[['gf','Gluten-free'],['df','Dairy-free'],['chol','High cholesterol']].map(([v,l])=>b('nTog',v,l,N[v])).join('')}</div>
 <p class="mute" style="margin:14px 0 0"><b>Allergies</b></p><div class="opt">${ALG.map(([v,l])=>b('nAlg',v,l,N.alg.includes(v))).join('')}</div><p class="mute" style="margin:10px 0 0">Filtering is only as good as the food tags here and the ones you add. It doesn't replace reading labels.</p>${sfSection()}`}
function secPro(){const N=S.nut;return `<p class="mute" style="margin:0 0 10px">${wOn()?`The default is 0.8–1 g per lb of body weight (about 1.8–2.2 g/kg). In the largest meta-analysis of protein and lifting (Morton 2018, 49 trials) gains leveled off near 0.7 g/lb, with the upper estimate at 1 g/lb. Going higher matters most when eating in a deficit.`:`Without lifting, the default is 0.45–0.55 g per lb of body weight (1.0–1.2 g/kg), the range expert groups such as PROT-AGE suggest for adults as they age. The RDA (Recommended Dietary Allowance, the amount that prevents deficiency) is 0.36 g/lb (0.8 g/kg).`}</p>
 <input class="f" inputmode="decimal" data-f="nbw" value="${esc(N.bw)}" placeholder="Body weight (${N.bwu||S.units})"><div class="opt">${prOpts().map(([v,l])=>`<button class="chip ${prKey()===v?'on':''}" data-a="nPr" data-v="${v}">${l}</button>`).join('')}</div><p id="nbwt" style="margin:10px 0 0">${ptxt()}</p>`}
function conflicts(){const N=S.nut,ids=new Set([...Object.keys(N.lists||{}),...(N.custom||[]).map(f=>f.id),...recent(60)]);const c=[...ids].map(fBy).filter(f=>f.n!=='Unknown food'&&nBlock(f));if(!c.length)return'';
 return `<div class="card"><b>Hidden by your diet settings</b><p class="mute" style="margin:4px 0 6px">Kept, not deleted. They come back if you change the setting.</p>${c.map(f=>`<div style="font-size:15px">${esc(f.n)} <span class="mute">· ${BL[nBlock(f)]}</span></div>`).join('')}</div>`}
function nTips(){const N=S.nut,t=[];
 if(N.diet==='vegan')t.push('<b>Vitamin B12</b> has no reliable plant source. Take a supplement or eat fortified foods.');
 if(N.diet==='vegan'||N.df)t.push('<b>Calcium and vitamin D</b>: fortified plant milk, calcium-set tofu, kale and bok choy for calcium; vitamin D mostly comes from fortified foods or a supplement.');
 if(N.diet==='veg'||N.diet==='vegan')t.push('<b>Iron</b> from plants absorbs less well. Pair beans, lentils, tofu and greens with vitamin C (peppers, citrus, berries).');
 if(N.gf)t.push('<b>Gluten</b> tags cover main ingredients. Sauces, soy sauce, oats and packaged foods can carry hidden gluten; with celiac disease, read every label.');
 if(N.alg.length)t.push('<b>Allergies</b>: filtering depends on these tags. Read labels.');
 if(N.chol)t.push('<b>High cholesterol</b>: saturated fat is the main dietary lever on LDL (the "bad" cholesterol). Soluble fiber at 5–10 g a day lowers LDL about 3–5%, and 2 g of plant sterols a day about 8–10%.');
 return t.length?`<h2>Notes for your diet</h2><div class="card" style="display:grid;gap:8px;font-size:15px">${t.map(x=>`<div>${x}</div>`).join('')}</div>`:''}

/* a body weight Spotter already holds: latest weigh-in (hand or Health Connect), the workout setup's saved weight, or one typed in an unfinished workout setup */
const bwOk=(v,u)=>{const b=n(v);return u==='kg'?b>=27&&b<=230:b>=60&&b<=500};
function knownBw(){const W=S.wlog||{},ks=Object.keys(W).filter(k=>n(W[k])).sort();if(ks.length)return[String(W[ks[ks.length-1]]),S.units];
 if(n(S.bw))return[String(S.bw),S.bwu||S.units];if(OB&&bwOk(OB.bw,OB.units))return[String(OB.bw),OB.units];return null}
/* fill nutrition's body weight and sex from what workout setup or weigh-ins already gave, never overwriting what's there */
function nbFill(){const N=S.nut;if(!N)return;let ch=0;if(!n(N.bw)){const k=knownBw();if(k){N.bw=k[0];N.bwu=k[1];ch=1}}
 const sx=S.sex||(OB&&OB.sex),c=N.cal||(N.cal={});if(!c.sex&&(sx==='m'||sx==='f')){c.sex=sx;ch=1}if(ch&&N.set)saveNut()}
function nbOpen(){if(!S.nut)S.nut=nBase();nbFill();if(NB){nbDraw();return}if(!S.nut.plan)S.nut.plan=isBeta?'cal':'seth';NB={step:0};nbDraw()}
const nbSteps=()=>NB.only?NB.only:['plan',...(calOn()?['cal','pro']:wwOn()?['cal','diet','pro']:['diet','pro'])];
function nbDraw(){const st=nbSteps(),s=st[NB.step],last=NB.step===st.length-1;let body='';
 if(s==='plan')body=`<h2>How do you want to track food?</h2>`+planPick();
 if(s==='diet')body=`<h2>Your diet</h2>`+secDiet();
 if(s==='cal')body=`<h2>${wwOn()?'Your daily points':'Calorie target'}</h2>`+secCal();
 if(s==='pro')body=`<h2>Protein target</h2>`+secPro();
 $('#modal').innerHTML=`<div class="ov setup"><div class="sheet nutsh"><p class="mute" style="margin:0 0 -6px">${NB.only?(wwOn()?'WW style':'Calorie tracking'):'Nutrition setup · '+(NB.step+1)+' of '+st.length}</p>${body}<div class="row" style="margin-top:16px">${NB.step?'<button class="btn sp" data-a="nbBack">Back</button>':'<button class="btn sp" data-a="nbSkip">'+(NB.only?'Cancel':'Not now')+'</button>'}${last?`<button class="btn pri sp" data-a="nbDone">${NB.only?'Done':'Start tracking'}</button>`:s==='plan'?'':'<button class="btn pri sp" data-a="nbNext">Next</button>'}</div></div></div>`}

/* food picker */
const OUTX=`<div class="card" style="margin:10px 0 4px;font-size:14px;line-height:1.5"><b>What the sizes look like</b><div style="margin-top:6px"><b>Light, 4–6 squares:</b> 2 slices of pepperoni pizza · Panda orange chicken with super greens · a Chick-fil-A chicken sandwich. Grilled nuggets with a side salad are lighter still, 1–2.</div><div style="margin-top:6px"><b>Standard, 8–10:</b> a Panda plate with chow mein or fried rice · Chick-fil-A sandwich and medium fries · a regular burrito with rice, beans and cheese.</div><div style="margin-top:6px"><b>Big, 11–20:</b> a California burrito · a monster or super burrito · carne asada fries · a whole medium pepperoni pizza.</div><div class="mute" style="margin-top:6px">Only grilled, unbreaded protein is free. Fried or breaded protein counts in full, with bread, rice, fries, cheese and sauce. Adjust the squares after logging.</div></div>`;
document.documentElement.classList.toggle('devth',!isBeta);{const t=document.getElementById('devtag');if(t){t.textContent=isAlpha?'ALPHA':'DEV';if(isAlpha)t.style.background='#6fa8ff';t.hidden=isBeta&&!isAlpha}}
const qbSlots=()=>{const q=S.nut.qb;return[0,1].map(i=>q&&q[i]!==undefined?q[i]:(isBeta?null:['swig','strc'][i]))};
const qbBtn=(id,i)=>!id?`<button class="btn" data-a="qbTap" data-i="${i}" data-lp="qbSet">+ Add favorite<small>hold to set</small></button>`:`<button class="btn" data-a="qbTap" data-i="${i}" data-lp="qbSet">+ ${id==='swig'?'Swig of 1% milk':esc(fBy(id).n)}<small>hold to change</small></button>`;
function qbOpen(i){NF={q:'',g:'all',cx:false,fl:'',cl:'c',csq:1,pick:i};nfDraw()}
function nfOpen(){NAMT=1;NF={q:'',g:'all',cx:false,fl:'',cl:'c',csq:1};nfDraw()}
function nfDraw(){$('#modal').innerHTML=`<div class="ov"><div class="sheet nutsh nfsh"><div class="row"><h2 class="sp" style="margin:0">${NF.pick!=null?'Pick a food for this button':'Add food'}</h2><button class="btn sm pri" data-a="closeM">${NF.pick!=null?'Cancel':'Done'}</button></div>${NF.pick!=null?`<div class="opt" style="margin-top:8px">${isBeta?'':'<button class="chip" data-a="qbPick" data-id="swig">Swig of 1% milk</button>'}<button class="chip" data-a="qbPick" data-id="">Empty this button</button></div>`:''}${NF.pick==null?`<div class="opt" style="margin-top:8px">${[[1,'Whole'],[.5,'Half']].map(([v,l])=>`<button class="chip ${NAMT===v?'on':''}" data-a="nAmt" data-v="${v}">${l}</button>`).join('')}</div>`:''}<input class="f" id="nfq" data-f="nfq" value="${esc(NF.q)}" placeholder="Search foods" autocomplete="off" style="margin-top:10px"><div class="chips">${[['all','All']].concat(NG).map(([v,l])=>`<button class="chip ${NF.g===v?'on':''}" data-a="nG" data-v="${v}">${l}</button>`).join('')}</div><div id="nfl"></div></div></div>`;nfList()}
function nfItem(f,cnt){const N=S.nut,nt=noteOf(f),l=listOf(f);
 if(calOn())return `<button class="pl nfi" data-a="nAdd" data-id="${f.id}"><span class="sp"><span style="display:block;font-weight:500">${esc(f.n)}${S.nut.chol&&f.sf>=4?' <span class="nbadge hi">High sat fat</span>':''}</span><span class="mute" style="font-size:13px">${esc(f.s)} · ${Math.round(kcalOf(f))} kcal${f.p?' · '+r1(f.p)+' g protein':''}</span></span><span class="nq">${cnt[f.id]?'×'+r1(cnt[f.id]):'+'}</span></button>`;
 return `<button class="pl nfi" data-a="nAdd" data-id="${f.id}">${ddot(f).replace('class="dd','style="margin-top:7px" class="dd')}<span class="sp"><span style="display:block;font-weight:500">${esc(f.n)} <span class="nbadge ${l==='c'?'hi':''}">${listTag(f)}</span>${N.chol&&f.sf>=4?' <span class="nbadge hi">High sat fat</span>':''}</span><span class="mute" style="font-size:13px">${esc(f.s)}${f.p?' · '+r1(f.p)+' g protein':''}${N.chol&&f.sf?' · '+f.sf+' g sat fat':''}</span>${nt?`<span class="mute" style="display:block;font-size:12px;line-height:1.35">${nt}</span>`:''}</span><span class="nq">${cnt[f.id]?'×'+r1(cnt[f.id]):'+'}</span></button>`}
function nfList(){const el=$('#nfl');if(!el)return;if(NF.cx){el.innerHTML=cxForm();return}
 const q=NF.q.trim().toLowerCase(),g=NF.g,cnt={};nList(ND).forEach(e=>cnt[e.f]=(cnt[e.f]||0)+(fBy(e.f).g==='out'?1:e.q));
 const fs=fAll().filter(f=>allowed(f)&&!hidden(f)&&(q||g==='all'||f.g===g)&&(!q||f.n.toLowerCase().includes(q))&&!(g==='all'&&!q&&(f.g==='out'||f.id==='vegany')));
 let rec='';if(!q&&g==='all'){const r=recent(30).map(fBy).filter(f=>allowed(f)&&!hidden(f)&&f.n!=='Unknown food'),rp=r.filter(f=>f.g==='pro'&&listOf(f)==='f').slice(0,6),ro=r.filter(f=>!rp.includes(f)).slice(0,6);
  const gv=fBy('vegany');if(allowed(gv)&&!hidden(gv))rec+=nfItem(gv,cnt);
  if(rp.length)rec+=`<p class="mute" style="margin:8px 0 0"><b>Recent protein</b></p>${rp.map(f=>nfItem(f,cnt)).join('')}`;if(ro.length)rec+=`<p class="mute" style="margin:14px 0 0"><b>Recent</b></p>${ro.map(f=>nfItem(f,cnt)).join('')}`;if(rec)rec+=`<p class="mute" style="margin:14px 0 0"><b>All foods</b></p>`}
 el.innerHTML=(g==='out'&&!q&&(S.nut.plan||'seth')==='seth'?OUTX:'')+rec+(fs.map(f=>nfItem(f,cnt)).join('')||'<p class="empty">No match. Add it as a custom food.</p>')+`<button class="btn wide" style="margin-top:12px" data-a="nfCx">+ Custom food</button>`}
function cxForm(){return `<div class="card" style="margin-top:10px;display:grid;gap:8px"><b>Custom food</b><input class="f" id="cfn" placeholder="Name" value="${esc(NF.q)}"><input class="f" id="cfs" placeholder="Serving, e.g. 1 cup"><select class="f" id="cfg">${NG.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><div class="row"><input class="f sp" id="cfp" inputmode="decimal" placeholder="Protein g" style="width:0"><input class="f sp" id="cfsf" inputmode="decimal" placeholder="Sat fat g (optional)" style="width:0"></div>
 <div class="row"><span class="sp">List</span>${[['f',LBF()],['c',LBC()]].map(([v,l])=>`<button class="chip ${NF.cl===v?'on':''}" data-a="cfList" data-v="${v}">${l}</button>`).join('')}</div>${NF.cl==='c'?`<div class="row"><span class="sp">${wwOn()?'Points':'Squares'} per serving</span><button class="ib" data-a="cfSq" data-d="-1">−</button><b style="min-width:40px;text-align:center">${NF.csq}</b><button class="ib" data-a="cfSq" data-d="1">+</button></div>`:''}
 <p class="mute" style="margin:4px 0 0">Tag what's in it so diet and allergy filters work</p><div class="opt">${FLL.map(([c,l])=>`<button class="chip ${NF.fl.includes(c)?'on':''}" data-a="cfFl" data-c="${c}">${l}</button>`).join('')}</div><div class="row"><button class="btn sp" data-a="nfCxNo">Cancel</button><button class="btn pri sp" data-a="cfSave">Save and log</button></div></div>`}
function naOpen(id,ret){const f=fBy(id);NA={id,ret,sq:sqOf(f)};naDraw()}
function naDraw(){const f=fBy(NA.id);$('#modal').innerHTML=`<div class="ov"><div class="sheet nutsh"><h2>${esc(f.n)}</h2><p class="mute" style="margin-top:-4px">Which list does this belong in? You're asked once, and can move it later in My foods.</p>
 <div style="display:grid;gap:10px"><button class="btn wide" style="min-height:60px;flex-direction:column;align-items:flex-start;padding:10px 16px" data-a="naFree"><span style="font-size:17px">Free</span><span class="mute" style="font-weight:400">Logged for protein, never limited</span></button>
 <div class="card" style="display:grid;gap:10px;margin:0"><div><b style="font-size:17px">Counted</b><span class="mute" style="display:block">Costs squares from your weekly bank</span></div><div class="row"><span class="sp">Squares per ${esc(f.s||'serving')}</span><button class="ib" data-a="naSq" data-d="-1" aria-label="Fewer">−</button><b style="min-width:44px;text-align:center">${NA.sq}</b><button class="ib" data-a="naSq" data-d="1" aria-label="More">+</button></div><button class="btn pri" data-a="naCount">Counted</button></div></div>
 <button class="btn wide" style="margin-top:12px" data-a="naCancel">Cancel</button></div></div>`}
function nLogQ(fid){const f=fBy(fid);if(NAMT===1)return[1,null];return[NAMT,f.g==='out'?(wwOn()?{wp:Math.round(sqOf(f)*NAMT)}:{sq:half(sqOf(f)*NAMT)}):null]}
function nLogFood(fid,ret){const f=fBy(fid),[q,x]=nLogQ(fid);if(calOn()){nAdd(ND,fid,q,x);NAMT=1;render();if(ret==='nf'&&$('#nfl'))nfList();toast('Added '+f.n);return}if(!listOf(f)){naOpen(fid,ret);return}nAdd(ND,fid,q,x);NAMT=1;render();if(ret==='nf'&&$('#nfl'))nfList();toast('Added '+f.n+(listOf(f)==='c'?' · '+fmtSq(sqOf(f))+' '+US():''))}

/* protein shake amount (hold the shake button) */
let SHK=30;
function shakeOpen(g){SHK=g;$('#modal').innerHTML=`<div class="ov"><div class="sheet nutsh"><h2>Protein per shake</h2><div class="row" style="justify-content:center;gap:18px;margin:6px 0 12px"><button class="ib" data-a="shG" data-v="${g-1}" aria-label="1 g less">−</button><b class="bkh" style="color:inherit;min-width:90px;text-align:center">${g} g</b><button class="ib" data-a="shG" data-v="${g+1}" aria-label="1 g more">+</button></div><div class="opt" style="justify-content:center">${[15,20,25,30,40,50].map(v=>`<button class="chip ${v===g?'on':''}" data-a="shG" data-v="${v}">${v} g</button>`).join('')}</div><p class="mute" style="margin:10px 0 0;font-size:13px">The button keeps this amount until you change it. ${isBeta?'':'Protein shakes are free in Seth\'s plan.'}</p><div class="row" style="margin-top:14px"><button class="btn sp" data-a="shSave">Save</button><button class="btn pri sp" data-a="shLog">Save and add</button></div></div></div>`}

/* screens */
const nbar=(v,mx)=>`<div class="nbar"><i style="width:${mx?Math.min(100,v/mx*100):0}%"></i></div>`;
const ndots=(v,mx,c)=>Array.from({length:mx},(_,i)=>`<i class="${v>=i+1?c:''}"></i>`).join('');
function nSugg(k,T,tg){const out=[],today=k===dk(Date.now()),plant=!meatEater();
 if(tg&&today){const gap=tg[0]-T.p;let short=false;if(!plant){let c=0;for(let i=1;i<=3;i++){const d=dkAdd(k,-i),L=(S.nlog||{})[d];if(L&&L.length&&dTot(d).p<tg[0])c++}short=c===3}
  if(gap>(wOn()?25:20)&&(plant||short)){const pw=wOn()?powPick()[0]:null,fd=proFoods().filter(f=>!pw||f.id!==pw.id).slice(0,3);
   out.push(`<div class="card nsug"><b>${Math.round(gap)} g protein to go</b><p class="mute" style="margin:4px 0 8px">${plant?'Meat-free days often run short.':'Short of your target three days running.'}${pw?' A scoop of powder is the quickest way to close the gap.':''}</p><div class="opt">${[pw,...fd].filter(Boolean).map(f=>`<button class="chip" data-a="nQuick" data-id="${f.id}">+ ${esc(f.n)} · ${f.p} g</button>`).join('')}</div></div>`)}}
 return out.join('')}
const WHY=[['plan',"Seth's plan explained"],['cal','Why calories aren\'t shown'],['free','Why some foods are free'],['week','Why the bank is weekly'],['dens','What the colors mean'],['scan','How scans adjust the bank']];
function vFood(){if(!(S.nut&&S.nut.set))return `<div class="card"><b>Set up nutrition</b><p class="mute" style="margin:4px 0 10px">Two quick steps: your diet and a protein target.</p><button class="btn pri" data-a="nSetup">Set up</button></div>`;if(!nutOn())return `<div class="card"><b>Nutrition tracking is off</b><p class="mute" style="margin:4px 0 10px">Turn it on to log food, protein and your weekly bank.</p><button class="btn pri" data-a="nOnOff" data-v="on">Turn on</button></div>`;
 if(calOn())return vKcal();
 if(NV==='set')return vNutSet();if(NV==='lists')return vNutLists();if(NV==='tr')return vTrends();if(NV==='hist')return vHist();
 const today=dk(Date.now());if(!ND||ND>today)ND=today;const k=ND,N=S.nut,T=dTot(k),tg=pTgt(),E=nList(k),bs=bankState(k);
 const lbl=k===today?'Today':k===dkAdd(today,-1)?'Yesterday':(()=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})})();
 const C=351.86,pct=tg?Math.min(1,T.p/tg[0]):0,inr=tg&&T.p>=tg[0];
 const st=!tg?'Add body weight under Settings to get a target':T.p>=tg[1]?'Top of your range':inr?'In range':Math.round(tg[0]-T.p)+' g to the low end of '+tg[0]+'–'+tg[1]+' g';
 const dl=k===today?'today':'that day',spent=bs.share<=0,over=!spent&&bs.left<0;
 const bigTxt=spent?'Bank spent':fmtSq(over?-bs.left:bs.left),bigUn=spent?'':`${UN()} ${over?'over':'left '+dl}`,subTxt=spent?`${fmtSq(bs.used+bs.held-bs.B)} over for the week`:`${k===today?"Today's":"That day's"} share: ${fmtSq(bs.share)} ${UN()}${over?' · spills into the rest of the week':''}`;
 return nNav()+`<div class="row" style="margin-bottom:10px"><button class="btn sm" data-a="nDay" data-d="-1" aria-label="Previous day">‹</button><b class="sp" style="text-align:center">${lbl}</b><button class="btn sm" data-a="nDay" data-d="1" ${k>=today?'disabled style="opacity:.35"':''} aria-label="Next day">›</button></div>
 <div class="npanel"><div style="display:flex;gap:16px;align-items:center"><div class="nring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="12"/><circle cx="66" cy="66" r="56" fill="none" stroke="${inr?'#7fe0a6':'#a9b4ff'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg><div class="c"><b>${Math.round(T.p)}</b><small>g protein</small></div></div>
 <div class="nstat"><div><div class="row" style="font-size:14px"><span class="sp">Vegetables</span><b>${r1(T.v)}</b></div><div class="ndots">${ndots(T.v,5,'f')}</div></div><div><div class="row" style="font-size:14px"><span class="sp">Fruit</span><b>${r1(T.u)}</b></div><div class="ndots">${ndots(T.u,3,'fu')}</div></div></div></div>
 <p class="pnx" style="margin:12px 0 0">${st}${inr&&tg?` · goal ${tg[0]}–${tg[1]} g`:''}</p></div>
 <div class="npanel"><span class="pnx" style="display:block">${spent?(k===today?"Today's":"That day's")+' share':'Remaining'}</span><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><b class="bkh">${bigTxt}</b>${bigUn?`<span class="pnx">${bigUn}</span>`:''}</div><p class="pnx" style="margin:6px 0 0">${subTxt}</p><p class="pnx" style="margin:2px 0 0;opacity:.8">${fmtSq(bs.used)} of ${fmtSq(bs.B)} used this week${bs.si?' · first week, prorated':''}${bs.nu?` · ${fmtSq(bs.held)} kept for ${bs.nu} day${bs.nu>1?'s':''} not logged`:''}</p>${bankStrip(bs)}</div>
 ${wwOn()?wwToday(k):''}
 ${wwOn()?'':`<div class="qrow"><button class="btn" data-a="nQuick" data-id="pshk-${shakeG()}" data-lp="nShakeSet">+ ${shakeG()} g protein shake<small>hold to change</small></button>${qbSlots().map((id,i)=>qbBtn(id,i)).join('')}</div>`}
 ${N.chol?sfCard(k,T):''}
 ${nSugg(k,T,tg)}
 <div class="card">${E.length?E.map(e=>{const f=fBy(e.f),out=f.g==='out',sq=eSq(e);return `<div class="nrow" data-lp="nDel" data-i="${e.i}">${ddot(f)}<div class="sp"><div style="font-weight:500">${esc(f.n)}</div><div class="mute" style="font-size:13px">${e.sw?`Swig · ${r1(e.q*8)} fl oz`:out?(outFrac(e,f)<1?'Partial meal out':'Meal out'):`${r1(e.q)} × ${esc(f.s)}`}${f.p?' · '+r1(f.p*(out?outFrac(e,f):e.q))+' g protein':''} · ${listOf(f)==='c'?fmtSq(sq)+' '+US():listOf(f)==='f'?LBF():'Unsorted'}</div></div><button class="ib" data-a="nAdj" data-i="${e.i}" data-d="-1" aria-label="Less">−</button><button class="ib" data-a="nAdj" data-i="${e.i}" data-d="1" aria-label="More">+</button></div>`}).join(''):zeroBox(k)}${wwOn()?'':'<div class="opt" style="margin-top:10px"><button class="chip on" data-a="nQuick" data-id="vegany">+ Any vegetable</button></div>'}<button class="btn pri wide" style="margin-top:10px" data-a="nAddOpen">Add food</button></div>
 <h2>How this works</h2><div class="opt">${(wwOn()?WHYW:WHY).map(([v,l])=>`<button class="chip" data-a="why" data-v="${v}">${l}</button>`).join('')}</div>`}
const nNav=()=>`${!calOn()&&!wwOn()?'<p class="mute" style="margin:0 0 6px;font-size:12px">Seth\'s plan · experimental, work in progress</p>':''}<div class="chips" style="padding-top:0">${(calOn()?[['day','Today'],['hist','History'],['wt','Weight']]:[['day','Today'],['hist','History'],['lists','My foods'],['tr','Trends']]).map(([v,l])=>`<button class="chip ${NV===v?'on':''}" data-a="nView" data-v="${v}">${l}</button>`).join('')}</div>${NV==='set'?'<button class="btn sm" data-a="nView" data-v="day" style="margin:0 0 6px">Done</button>':'<button class="btn sm" data-a="nSet" style="margin:0 0 10px">Change tracking style</button>'}`;
function vNutLists(){const q=NM.q.trim().toLowerCase(),fs=fAll().filter(f=>allowed(f)&&(!q||f.n.toLowerCase().includes(q))),cat=f=>hidden(f)?'h':listOf(f)||'u',pick=fs.filter(f=>cat(f)===NM.f),cnt={f:0,c:0,u:0,h:0};fs.forEach(f=>cnt[cat(f)]++);
 return nNav()+`<p class="mute" style="margin:4px 0 10px">${wwOn()?'Zero-point foods are logged but never limited. Everything else costs points from your weekly budget.':'Free foods are logged for protein and never limited. Counted foods cost squares from your weekly bank.'} Hidden foods don't show up when you add food.</p><button class="btn sm ${NM.edit?'pri':''}" data-a="nmEdit" style="margin-bottom:10px">${NM.edit?'Done editing':'Edit lists'}</button>${NM.edit?'<p class="mute" style="margin:0 0 10px;font-size:13px">Move a food between lists, set ${UN()} with − and +, or × to hide it (custom foods are deleted).</p>':''}<input class="f" data-f="nmq" id="nmq" value="${esc(NM.q)}" placeholder="Search foods" autocomplete="off"><div class="chips">${[['c',LBC()],['f',wwOn()?'Zero points':'Free'],...(wwOn()?[]:[['u','Not sorted yet']]),['h','Hidden']].map(([v,l])=>`<button class="chip ${NM.f===v?'on':''}" data-a="nmF" data-v="${v}">${l} · ${cnt[v]}</button>`).join('')}</div>
 <div class="card" id="nml">${pick.map(f=>{const l=listOf(f);return `<div class="nrow">${ddot(f)}<div class="sp"><div style="font-weight:500">${esc(f.n)}</div><div class="mute" style="font-size:13px">${esc(f.s)}</div></div>${!NM.edit?`<span class="nbadge ${l==='c'?'hi':''}">${hidden(f)?'Hidden':listTag(f)}</span>`:`${l==='c'&&!hidden(f)?`<button class="ib" data-a="nmSq" data-id="${f.id}" data-d="-1" aria-label="Fewer squares">−</button><b style="min-width:34px;text-align:center">${sqOf(f)}</b><button class="ib" data-a="nmSq" data-id="${f.id}" data-d="1" aria-label="More squares">+</button>`:''}${hidden(f)?`<button class="btn sm" data-a="nmHide" data-id="${f.id}">Unhide</button>`:`${has(f,'x')&&!wwOn()?'<span class="mute" style="font-size:13px">Always counted</span>':`<button class="btn sm" data-a="nmMove" data-id="${f.id}">${l==='f'?'→ '+LBC():l==='c'?'→ '+LBF():'Free'}</button>`}${l?'':`<button class="btn sm" data-a="nmMove" data-id="${f.id}" data-v="c">Counted</button>`}<button class="ib" data-a="nmHide" data-id="${f.id}" aria-label="${f.id.startsWith('cf-')?'Delete':'Hide'} ${esc(f.n)}" title="${f.id.startsWith('cf-')?'Delete':'Hide'}">×</button>`}`}</div>`}).join('')||'<p class="mute" style="margin:0">Nothing here.</p>'}</div>`}
function vNutSet(){const N=S.nut,DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 if(wwOn())return nNav()+`<h2 style="margin-top:6px">Tracking style</h2><div class="card">${planPick()}</div><h2>Points</h2><div class="card" style="display:grid;gap:12px">${secWW()}<label class="row"><span class="sp">Week starts on</span><select class="f" style="width:auto" data-f="nws">${DN.map((d,i)=>`<option value="${i}" ${(N.ws||0)===i?'selected':''}>${d}</option>`).join('')}</select></label><button class="btn sm" data-a="nView" data-v="lists" style="justify-self:start">Edit zero-point foods and points</button></div>
 <h2>Your details</h2><div class="card">${secCal()}</div><h2>Diet and allergies</h2><div class="card">${secDiet()}</div>${conflicts()}<h2>Protein</h2><div class="card">${secPro()}</div>${nTips()}
 <button class="btn wide danger" data-a="nOff" style="margin-top:8px">Turn off nutrition tracking</button>`;
 return nNav()+`<h2 style="margin-top:6px">Tracking style</h2><div class="card">${planPick()}</div><h2>Weekly bank</h2><div class="card" style="display:grid;gap:12px"><div class="row"><span class="sp">Squares a week<span class="mute" style="display:block;font-size:13px">${r1(bankSize()/7)} a day on average</span></span><button class="ib" data-a="nBank" data-d="-1" aria-label="Fewer">−</button><b style="min-width:40px;text-align:center">${bankSize()}</b><button class="ib" data-a="nBank" data-d="1" aria-label="More">+</button></div>
 <label class="row"><span class="sp">Week starts on</span><select class="f" style="width:auto" data-f="nws">${DN.map((d,i)=>`<option value="${i}" ${(N.ws||0)===i?'selected':''}>${d}</option>`).join('')}</select></label>
 <label class="row"><span class="sp">Default injury or surgery recovery window<span class="mute" style="display:block;font-size:13px">Scans inside it are charted but don't change the bank</span></span><select class="f" style="width:auto" data-f="nrecw">${[2,4,6,8,10,12,16,24].map(w=>`<option value="${w}" ${(N.recw||8)===w?'selected':''}>${w} weeks</option>`).join('')}</select></label>
 <button class="btn sm" data-a="nView" data-v="lists" style="justify-self:start">Edit Free and Counted foods</button></div>
 <h2>Diet and allergies</h2><div class="card">${secDiet()}</div>${conflicts()}<h2>Protein</h2><div class="card">${secPro()}</div>${nTips()}
 <button class="btn wide danger" data-a="nOff" style="margin-top:8px">Turn off nutrition tracking</button>`}

const WHYT={
plan:`<p class="mute"><b>Experimental.</b> Seth's plan is a work in progress: the rules and numbers may change as it's tested.</p><p><b>The premise.</b> Eat mostly lean protein and vegetables and you'll end up in a calorie deficit without counting. Those foods fill you up long before they add up to much energy. Overeating comes from a small set of foods, so those are the only ones worth tracking.</p>
<p><b>Protein is free</b> for four reasons:</p><p>• <b>It fills you up.</b> Raising protein from 15% to 30% of calories cut intake by about 440 calories a day without anyone trying (Weigle 2005).</p><p>• <b>It costs energy to digest.</b> 20–30% of protein's calories go to digesting it, against 0–3% for fat.</p><p>• <b>You eat until your protein need is met.</b> Lowering protein from 15% to 10% of the diet raised total intake about 12% (Gosby 2011, "protein leverage").</p><p>• <b>With lifting, it builds lean mass.</b> In the largest meta-analysis (Morton 2018, 49 trials), gains kept rising up to about 0.7–1 g per lb of body weight.</p>
<p>Protein calories still count physically. When people were overfed by a fixed 1,000 calories a day, fat gain came out about the same whether the diet was 5%, 15% or 25% protein. The higher-protein groups also gained lean mass (Bray 2012, a controlled ward study). So "free" works because people almost never overeat lean protein on their own, not because protein can't be stored.</p>
<p><b>Vegetables and fresh fruit are free</b> because they're mostly water and fiber: a lot of food for little energy. Eating low-energy-density food first cuts how much people eat overall: a large, low-calorie salad before a pasta meal cut total intake about 12% (Rolls 2004, a controlled feeding study). All fresh whole fruit is free, and so is fruit canned in water. Dried fruit, juice, and fruit canned in juice or syrup are counted: drying and juicing take away the water and chewing that make whole fruit filling, so the same sugar goes down fast. Juice doesn't count toward your fruit and vegetable servings.</p>
<p><b>What's counted</b> is food that's easy to overeat and energy-dense:</p><p>• fat</p><p>• refined starch</p><p>• sweets</p><p>• fried or breaded food</p><p>• restaurant meals</p><p>Fat and starch together are the strongest driver. In Hall 2019, an NIH (National Institutes of Health) ward study where meals were controlled, people ate about 500 calories a day more on ultra-processed food than on unprocessed food with the same nutrients offered. Plain beans, lentils, chickpeas, edamame and lupini are counted for people who eat meat, since most of their energy is starch. For vegetarians and vegans they're a main protein source, so they're free. Hummus, roasted chickpeas and refried beans count for everyone. Processed meat is always counted. It's fattier, and the IARC (International Agency for Research on Cancer) classes it as a cause of colorectal cancer.</p>
<p><b>Why squares, not calories.</b> One square is roughly 100 calories. That's coarse on purpose, because the inputs are coarse too. Labels can legally be off by 20%. In studies that measure intake objectively, people under-report what they eat by 20% or more. A rough unit used consistently is as accurate as the data allows, and it's far less work.</p>
<p><b>Why a weekly bank.</b> Fat changes follow your balance over weeks. A weekly bank lets a pizza night borrow from the rest of the week instead of "breaking" a day. Flexible limits go with fewer overeating episodes than all-or-nothing rules (Westenhoefer 1999, observational). Overspending spills into the coming days. Unspent squares spread across the days left.</p>
<p><b>Why 35 squares.</b> 35 squares is about 3,500 calories a week of counted food, around 500 a day, on top of the free foods. It's a starting point, not a formula. Your DEXA scans tune it.</p>
<p><b>Why no weigh-ins.</b> With lifting, the scale mixes fat lost with muscle gained. Water and glycogen (stored carbohydrate) also swing it 1–2 kg day to day. A DEXA scan (dual-energy X-ray absorptiometry) measures fat and lean mass separately, so it answers the actual question.</p>
<p><b>How scans feed back.</b> The plan runs without scans. Scans only adjust the bank, and only when you logged consistently between them:</p><p>• fat up 1 lb or more: the bank drops 5 squares a week</p><p>• lean mass and fat both down 1 lb or more: the bank rises 5 squares a week</p><p>• anything else: no change</p><p>Scans taken inside an injury or surgery recovery window are charted but ignored.</p>
<p><b>What it assumes.</b> It assumes the free foods stay free in practice. That means grilled, steamed or raw, with oil, butter, cheese and sauces logged as counted. It also assumes "free" isn't read as "unlimited by design." If fat creeps up anyway, the scans shrink the bank. The free list stays as you set it.</p>`,
cal:`<p>Squares are energy underneath: one square is roughly 100 calories. You only ever see squares, and only for Counted food.</p><p>Free foods are the ones that are hard to overeat, so tracking their energy adds work without changing much. Exact calorie numbers also suggest more precision than exists. US labels are allowed to be off by 20% (the FDA, Food and Drug Administration, tolerance), and studies that measure real intake with doubly labeled water (a lab method that tracks energy use from isotopes in urine) find people under-report what they eat by 20% or more.</p><p>A coarse square, consistently used, is as accurate as the inputs allow.</p>`,
free:`<p><b>Protein</b> fills you up more than fat or carbs per calorie. In Weigle 2005, raising protein from 15% to 30% of calories led people to eat about 440 calories a day less without trying. Digesting protein also uses 20–30% of its calories, against a few percent for fat.</p><p><b>Protein leverage</b>: people tend to keep eating until their protein need is met. In Gosby 2011, cutting protein from 15% to 10% of calories raised total intake about 12%.</p><p><b>The rule.</b> A food you haven't placed yourself starts as Free when it has at least 7.5 g of protein per 100 calories and no more than 3 g of saturated fat per serving. Everything else starts as Counted, except vegetables, fresh fruit, and drinks with almost no calories. You can move any food either way.</p><p><b>Vegetables and fresh whole fruit</b> are mostly water and fiber: large volume, little energy.</p><p><b>What tends to get overeaten</b> is fat and refined starch, especially together. In Hall 2019 (an NIH ward study, meals controlled), people ate about 500 calories a day more on ultra-processed food than on minimally processed food with the same nutrients offered.</p><p>Free doesn't mean zero energy. It means these foods self-limit well enough not to need a budget. If a scan shows fat going up, the bank shrinks; the free list stays as you set it.</p>`,
week:`<p>Fat gain or loss follows your balance over weeks, not single days. A weekly bank lets a meal out or a treat night borrow from the rest of the week instead of breaking a rule.</p><p>Research on "flexible" versus "rigid" eating control (Westenhoefer 1999, observational) found all-or-nothing rules went with more overeating episodes, and flexible limits with less.</p><p>How it moves: every day starts with the same share. Spending over today's share spills into the following days, shown grayed out ahead of time. Squares you don't use spread across the days left. A past day with nothing logged keeps its usual share, so its squares stay put; if you really ate nothing that day, mark it on that day and its squares move to the days left. The big number is your share for today: squares left this week divided by the days left.</p>`,
dens:`<p>Each food's dot shows its protein density: grams of protein per 100 calories.</p><p><b>Green</b>, 8 g or more, means at least about a third of its energy is protein: chicken breast, tuna, whey, egg whites, nonfat Greek yogurt. <b>Yellow</b>, 4–8 g: whole eggs, fattier meat, cheese, lentils. <b>Red</b>, under 4 g: bread, rice, pasta, sweets, nuts, oils, and most fruit.</p><p>The color is only about protein. Free vegetables and fruit can show yellow or red and are still free.</p>`,
scan:`<p>Past scans you upload are charted but change nothing. Tapping <b>All past scans uploaded</b> on the Body tab makes them the baseline. Each later scan is compared with the previous usable one:</p><p>• Fat mass steady or down and lean mass up: bank unchanged.<br>• Fat mass up: bank −5 squares a week.<br>• Lean mass down while fat drops: bank +5 squares a week.<br>• Anything else: unchanged.</p><p>"Steady" means a change under 1 lb (0.45 kg), about the size of normal scan-to-scan variation.</p><p>A comparison only counts if logging was consistent between the two scans: at least half the weeks, and at least two, with food logged on 4 or more days. Sparse weeks are skipped, never read as low-square weeks.</p><p><b>Injury and surgery markers</b>: swelling and fluid read as lean mass on a DEXA scan, and recovery changes activity, so scans inside a recovery window are charted (shaded) but never used. The comparison jumps from the last scan before the injury or surgery to the first scan after recovery.</p>`};
function whyOpen(v){const t=WHY.concat(WHYW).find(x=>x[0]===v);$('#modal').innerHTML=`<div class="ov${NB?' setup':''}"><div class="sheet nutsh"><h2>${t?t[1]:''}</h2><div style="font-size:16px;line-height:1.55">${WHYT[v]||''}</div><button class="btn wide" style="margin-top:12px" data-a="whyClose">Close</button></div></div>`}

async function nutClick(a,b){
 if(await calClick(a,b))return true;
 if(wwClick(a,b))return true;
 if(a==='nPlan'){const v=b.dataset.v;S.nut.plan=v;saveNut();if(NB&&!NB.only){NB.step=1;nbDraw();return true}if((v==='cal'||v==='ww')&&!calTarget()){NB={step:0,only:['cal']};nbDraw();return true}NV='day';render();toast(v==='cal'?'Calorie tracking':v==='ww'?'WW style':"Seth's plan");return true}
 if(a==='why'){whyOpen(b.dataset.v);return true}
 if(a==='whyClose'){if(NB)nbDraw();else closeM();return true}
 if(a==='nSetup'){nbOpen();return true}
 if(a==='nNo'){S.nut=nBase();saveNut();render();return true}
 if(a==='nbNext'){NB.step++;nbDraw();return true}
 if(a==='nbBack'){NB.step=Math.max(0,NB.step-1);nbDraw();return true}
 if(a==='nbSkip'){if(NB.only){S.nut.plan='seth';saveNut();NB=null;closeM();render();return true}if(!S.nut.set)S.nut.on=0;saveNut();NB=null;closeM();render();return true}
 if(a==='nbDone'){if(NB.only){NB=null;closeM();NV='day';render();return true}S.nut.on=1;S.nut.set=1;if(!S.nut.start)S.nut.start=dk(Date.now());saveNut();NB=null;closeM();ND=null;NV='day';go('food');return true}
 if(a==='nOnOff'){if(b.dataset.v==='on'){if(S.mode==='w'){S.mode='b';saveMeta()}if(!S.nut||!S.nut.set)nbOpen();else{S.nut.on=1;saveNut();render()}}else if(S.nut){S.nut.on=0;saveNut();render()}return true}
 if(a==='nOff'){if(await ask('Turn off nutrition tracking? Your food log and settings are kept.','Turn off')){S.nut.on=0;saveNut();if(S.mode!=='n'){S.mode='w';saveMeta()}NV='day';go('workout')}return true}
 if(a==='nSet'){NV='set';nbFill();render();window.scrollTo(0,0);return true}
 if(a==='nView'){NM.edit=false;if(b.dataset.lf){NM.f=b.dataset.lf;closeM()}NV=b.dataset.v==='likes'?'lists':b.dataset.v;render();window.scrollTo(0,0);return true}
 if(a==='nBackDay'){NV='day';render();window.scrollTo(0,0);return true}
 if(a==='nDay'){const t=dk(Date.now()),k=dkAdd(ND||t,+b.dataset.d);ND=k>t?t:k;render();return true}
 if(a==='nDietB'){S.nut.diet=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nSfm'){S.nut.sfm=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nSfs'){S.nut.sfs=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nTog'){const k=b.dataset.v;S.nut[k]=S.nut[k]?0:1;saveNut();nRedraw();return true}
 if(a==='nAlg'){const v=b.dataset.v,A=S.nut.alg,i=A.indexOf(v);i<0?A.push(v):A.splice(i,1);saveNut();nRedraw();return true}
 if(a==='nPr'){S.nut.pr=b.dataset.v;saveNut();nRedraw();return true}
 if(a==='nBank'){S.nut.bank=Math.max(7,bankSize()+(+b.dataset.d));saveNut();render();return true}
 if(a==='nAddOpen'){nfOpen();return true}
 if(a==='nG'){NF.g=b.dataset.v;NF.cx=false;nfDraw();return true}
 if(a==='nAdd'&&NF&&NF.pick!=null){a='qbPick'}
 if(a==='qbPick'){const q=(S.nut.qb||(S.nut.qb=qbSlots())),id=b.dataset.id||null;q[NF.pick]=id;S.nut.qb=q.slice(0,2);saveNut();NF=null;closeM();render();toast(id?'Button set to '+(id==='swig'?'Swig of 1% milk':fBy(id).n):'Button cleared');return true}
 if(a==='qbSet'){qbOpen(+b.dataset.i);return true}
 if(a==='qbTap'){const i=+b.dataset.i,id=qbSlots()[i];if(!id){qbOpen(i);return true}if(id==='swig'){if(!S.nut.swig)S.nut.swig={h:[]};logSwig();render();toast(`Swig logged · ${r1(swigSize()*8)} fl oz`);return true}nLogFood(id,'');return true}
 if(a==='nAdd'){nLogFood(b.dataset.id,'nf');return true}
 if(a==='nAmt'){NAMT=+b.dataset.v;nfDraw();return true}
 if(a==='nQuick'){nLogFood(b.dataset.id,'');return true}
 if(trClick(a,b))return true;
 if(hiClick(a,b))return true;
 if(a==='nShakeSet'){shakeOpen(shakeG());return true}
 if(a==='shG'){shakeOpen(Math.max(1,Math.min(100,+b.dataset.v)));return true}
 if(a==='shSave'||a==='shLog'){S.nut.shakeG=SHK;saveNut();closeM();if(a==='shLog'){nLogFood('pshk-'+SHK,'');return true}render();toast(`Shake set to ${SHK} g`);return true}
 if(a==='nSwig'){if(!S.nut.swig)S.nut.swig={h:[]};logSwig();render();toast(`Swig logged · ${r1(swigSize()*8)} fl oz`);return true}
 if(a==='nDel'){const L=(S.nlog||{})[ND]||[],e=L.find(x=>x.i===b.dataset.i);if(!e)return true;const f=fBy(e.f),nm=e.qa?(e.qa.n||'Quick add'):f.n;if(await ask('Delete '+nm+' from this day?','Delete',true)){L.splice(L.indexOf(e),1);if(!L.length)delete S.nlog[ND];saveNL(ND);render();toast('Deleted '+nm)}return true}
 if(a==='nZero'){const z=S.nut.zero||(S.nut.zero={}),cut=dkAdd(dk(Date.now()),-400);for(const d in z)if(d<cut)delete z[d];if(b.dataset.v==='1'&&!((S.nlog||{})[ND]||[]).length)z[ND]=1;else delete z[ND];saveNut();render();return true}
 if(a==='nAdj'){nAdj(ND,b.dataset.i,+b.dataset.d);render();return true}
 if(a==='naSq'){NA.sq=Math.max(.25,Math.round((NA.sq+(+b.dataset.d)*.25)*100)/100);naDraw();return true}
 if(a==='naFree'||a==='naCount'){const L=S.nut.lists||(S.nut.lists={});L[NA.id]=a==='naFree'?'f':'c';if(a==='naCount'){(S.nut.sq||(S.nut.sq={}))[NA.id]=NA.sq}saveNut();const id=NA.id,ret=NA.ret;NA=null;
  if(ret==='nf'){nfDraw()}else closeM();nLogFood(id,ret);return true}
 if(a==='naCancel'){const ret=NA&&NA.ret;NA=null;if(ret==='nf')nfDraw();else closeM();return true}
 if(a==='nmF'){NM.f=b.dataset.v;render();return true}
 if(a==='nmEdit'){NM.edit=!NM.edit;render();return true}
 if(a==='nmHide'&&b.dataset.id.startsWith('cf-')){const f=fBy(b.dataset.id);if(await ask(`Delete ${f.n}? It's removed from your foods; past logs keep it as Unknown food.`,'Delete',true)){S.nut.custom=(S.nut.custom||[]).filter(x=>x.id!==f.id);saveNut()}render();return true}
 if(a==='nmHide'){const f=fBy(b.dataset.id),H=S.nut.hide||(S.nut.hide={});H[f.id]=!hidden(f);saveNut();render();toast(`${f.n} ${H[f.id]?'hidden':'back on your list'}`);return true}
 if(a==='nmMove'){const f=fBy(b.dataset.id),l=listOf(f),L=wwOn()?(S.nut.wl||(S.nut.wl={})):(S.nut.lists||(S.nut.lists={}));L[f.id]=b.dataset.v||(l==='f'?'c':l==='c'?'f':'f');saveNut();render();toast(`${f.n} → ${L[f.id]==='f'?LBF():LBC()}`);return true}
 if(a==='nmSq'){const f=fBy(b.dataset.id);if(wwOn()){const W=S.nut.wp||(S.nut.wp={});W[f.id]=Math.max(0,sqOf(f)+(+b.dataset.d));saveNut();render();return true}const Q=S.nut.sq||(S.nut.sq={});Q[f.id]=Math.max(.25,Math.round((sqOf(f)+(+b.dataset.d)*.25)*100)/100);saveNut();render();return true}
 if(a==='nfCx'){NF.cx=true;NF.fl='';NF.cl='c';NF.csq=1;nfList();return true}
 if(a==='nfCxNo'){NF.cx=false;nfList();return true}
 if(a==='cfFl'){const c=b.dataset.c;NF.fl=NF.fl.includes(c)?NF.fl.replace(c,''):NF.fl+c;b.classList.toggle('on');return true}
 if(a==='cfList'||a==='cfSq'){const keep={n:$('#cfn').value,s:$('#cfs').value,g:$('#cfg').value,p:$('#cfp').value,sf:$('#cfsf').value};if(a==='cfList')NF.cl=b.dataset.v;else NF.csq=wwOn()?Math.max(0,NF.csq+(+b.dataset.d)):Math.max(.25,Math.round((NF.csq+(+b.dataset.d)*.25)*100)/100);nfList();$('#cfn').value=keep.n;$('#cfs').value=keep.s;$('#cfg').value=keep.g;$('#cfp').value=keep.p;$('#cfsf').value=keep.sf;return true}
 if(a==='cfSave'){const nm=$('#cfn').value.trim();if(!nm){toast('Name it first');return true}let fl=NF.fl;if(/[rx]/.test(fl)&&!fl.includes('m'))fl+='m';
  const p=n($('#cfp').value),f={id:'cf-'+uid(),n:nm,s:$('#cfs').value.trim()||'1 serving',g:$('#cfg').value,p,k:NF.cl==='c'?NF.csq*100:Math.max(10,p*5),sf:n($('#cfsf').value),fs:0,fl};
  (S.nut.custom||(S.nut.custom=[])).push(f);if(wwOn()){(S.nut.wl||(S.nut.wl={}))[f.id]=NF.cl;if(NF.cl==='c')(S.nut.wp||(S.nut.wp={}))[f.id]=NF.csq}else{(S.nut.lists||(S.nut.lists={}))[f.id]=NF.cl;if(NF.cl==='c')(S.nut.sq||(S.nut.sq={}))[f.id]=NF.csq}saveNut();NF.cx=false;NF.q='';
  if(!allowed(f)){toast('Saved, but hidden by your diet settings ('+BL[nBlock(f)]+')');nfDraw();return true}
  nAdd(ND,f.id,1);render();nfDraw();toast('Saved and logged '+f.n);return true}
 return false}
function nutField(f,t){if(calField(f,t))return true;if(f==='nfq'){NF.q=t.value;nfList();return true}
 if(f==='nmq'){NM.q=t.value;const pos=t.selectionStart;render();const e=$('#nmq');if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch(x){}}return true}
 if(f==='nbw'){S.nut.bw=t.value;S.nut.bwu=S.units;S.bw=t.value;S.bwu=S.units;saveMeta();saveNut();const e=$('#nbwt');if(e)e.innerHTML=ptxt();return true}
 if(f==='nws'){S.nut.ws=+t.value;saveNut();render();return true}
 if(f==='nsfp'){S.nut.sfp=t.value;saveNut();return true}
 if(f==='nrecw'){S.nut.recw=+t.value;saveNut();render();return true}
 return false}
