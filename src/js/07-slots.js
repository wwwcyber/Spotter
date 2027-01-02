/* ---------- weekly set slots ---------- */
function weekLoad(){const mon=(()=>{const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-x.getDay());return x.getTime()})(),L={};
 S.workouts.filter(w=>w.start>=mon).forEach(w=>{const l=muscleLoad(w.items);for(const k in l)L[k]=(L[k]||0)+l[k]});
 if(S.active){const l=muscleLoad(S.active.items,true);for(const k in l)L[k]=(L[k]||0)+l[k]}
 L.Back=(L['Upper Back']||0)+(L.Lats||0);return L}
function weekStatus(L){const st={};for(const m in LM){const[mev,lo,hi]=LM[m],v=L[m]||0;st[m]=v>0&&v>=lo&&v<=hi?'in':v>0&&v>=mev&&v<lo?'gr':v>=1?'any':''}st['Upper Back']=st.Lats=st.Back;return st}
function vSlots(){const L=weekLoad(),rows=['Shoulders','Chest','Back','Glutes','Calves','Biceps','Hamstrings','Quadriceps','Triceps','Abs','Lower Back','Forearms'];
 const lab={'Lower Back':'Lower back (estimate, not RP)',Shoulders:'Side delts',Quadriceps:'Quads'};
 return `<div class="card"><div class="row"><b class="sp">This week's sets vs RP landmarks</b><span class="mute" style="font-size:12px">Sun–Sat</span></div>
 ${rows.map(m=>{const[mev,mav]=LM[m],mrv=mrvOf(m),v=Math.round((L[m]||0)*2)/2;let h='';
  const[,mlo,mhi]=LM[m];for(let i=0;i<mrv;i++){const f=v>=i+1?1:v>i?.5:0,z=i<mev?'z0':i<mlo?'zg':i<mhi?'z1':'z2';h+=`<i class="sl ${z}${f===1?' f':f?' h':''}"></i>`}
  const over=v>mrv?`<span class="pr"> +${v-mrv}</span>`:'',st=v>0&&v>=mlo&&v<=mhi?'in':v>mhi?'hi':v>=mev&&v>0?'gr':'';
  return `<div class="slr ${st}"><div class="row" style="gap:6px"><span class="sp">${lab[m]||m}${st==='in'?' <span class="ideal">✓ ideal</span>':st==='hi'?' <span class="hiv">high</span>':st==='gr'?' <span class="grv">growing</span>':''}</span><b>${v}</b><span class="mute" style="font-size:12px">min ${mev} · ideal ${mlo}–${mhi} · max ${mrv}</span>${over}</div><div class="slots">${h}</div></div>`}).join('')}
 <div class="row mute" style="font-size:12px;gap:12px;margin-top:8px"><span><i class="sl z0 lgd"></i> below minimum</span><span><i class="sl zg lgd"></i> growing</span><span><i class="sl z1 lgd"></i> ideal</span><span><i class="sl z2 lgd"></i> up to max</span><span><i class="sl z1 f lgd"></i> done</span></div></div>`}

/* ---------- replacements ---------- */
const REPL={bench:['dbbench','chestpress','declinedb'],dbbench:['bench','chestpress','declinedb'],declinedb:['dbbench','chestpress','bench'],inclinedb:['incbench','chestpress'],chestpress:['dbbench','bench'],fly:['cablefly'],cablefly:['fly'],
latraisem:['cablelat','latraise'],latraise:['cablelat','latraisem'],cablelat:['latraise','latraisem'],facepull:['reardelt'],reardelt:['facepull'],ohp:['dbohp'],dbohp:['ohp'],
pushdown:['ohtri','skull'],ohtri:['pushdown','skull'],skull:['ohtri','pushdown'],curl:['bbcurl','hammer','preacher'],bbcurl:['curl','preacher'],hammer:['curl'],preacher:['curl','bbcurl'],
cablerow:['dbrow','tbar','bbrow'],dbrow:['cablerow','tbar'],tbar:['cablerow','dbrow'],bbrow:['tbar','cablerow'],latpd:['pullup','dbrow'],pullup:['latpd'],
squat:['hack','legpress','bss'],hack:['squat','legpress'],legpress:['hack','legext','squat'],legext:['legpress','hack'],bss:['lunge','legpress'],lunge:['bss'],
rdl:['traprdl','trapdl','legcurl'],traprdl:['rdl','trapdl'],trapdl:['rdl','deadlift'],deadlift:['trapdl','rdl'],ghr:['nordic','legcurl'],nordic:['ghr','legcurl'],legcurl:['ghr','nordic'],
hipthrustm:['hipthrust','bss'],hipthrust:['hipthrustm','bss'],revhyper:['backext','hipthrustm'],calf:['seatcalf'],seatcalf:['calf'],row:['bike','tread'],bike:['row','tread'],tread:['row','bike']};
function suggestRepl(id,skip){const ex=exBy(id),mine=yours(),out=[];(REPL[id]||[]).forEach(x=>out.push(x));
 exAll().filter(e=>e.m===ex.m&&e.k===ex.k).sort((a,b)=>(mine.has(b.id)?1:0)-(mine.has(a.id)?1:0)).forEach(e=>out.push(e.id));
 return [...new Set(out)].filter(x=>x!==id&&!(skip||[]).includes(x)).slice(0,3)}
function doSwap(i,id){const A=S.active,it=A.items[i];if(id===it.ex)return;if(!it.base)it.base=it.ex;it.ex=id;it.sets=it.sets.map(s=>s.done?s:newSet('',s.tr||'',s.t==='w'?'n':s.t));it.fb=null;const need=defSets(id),wk=it.sets.filter(x=>x.t!=='w');for(let k=wk.length;k<need;k++){const l=wk[wk.length-1]||newSet();it.sets.push(newSet('',l.tr||'',l.t==='w'?'n':l.t))}if(A.mid&&S.meso.on)plan(it,A.mw,null);saveActive()}
