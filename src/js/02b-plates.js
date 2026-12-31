/* ---------- barbell plate calculator (active workout) ---------- */
/* Opened from the Plates chip on barbell, trap bar, Smith machine and plate-loaded hip thrust machine exercises during a workout (machine hip thrust's base defaults to 15 lb / 7 kg).
   S.plates (saved locally and in cloud meta) keeps, per unit: the plates on hand (have) and a bar weight remembered per exercise (bx).
   Plates load heaviest first, with as many pairs of each ticked size as needed. */
const PLS={lb:[55,45,35,25,15,10,5,2.5,1.25],kg:[25,20,15,10,5,2.5,2,1.25,1,0.5]};
const PLS0={lb:[45,35,25,10,5,2.5],kg:[25,20,15,10,5,2.5,1.25]};
const PBARS={lb:[45,35,25,15],kg:[20,15,10]};
let PCAL=null;const PLMAX=12;
const pln=x=>String(+(+x).toFixed(2));
const plHT=ex=>ex.e==='Machine'&&/hip thrust/i.test(ex.name);
const plOk=ex=>!!ex&&ex.k==='w'&&(ex.e==='Barbell'||ex.e==='Trap bar'||/smith/i.test(ex.name)||plHT(ex));
/* the lift's PR above Growth/Strength on every exercise in an active workout (2026-12-31, Seth). Today's checked sets count.
   Weighted lifts: heaviest working set, most reps at that weight. Reps-only lifts: hardest load (least assistance or most added weight), most reps there. Timed: longest. */
function exPR(ex){let b=null;const k=ex.k,ck=s=>{if(!work(s))return;const w=n(s.w),r=n(s.r);
  if(k==='t'){const t=tsec(s.w);if(t>0&&(!b||t>tsec(b.w)))b=s;return}
  if(r>0&&(k==='r'||w>0)&&(!b||w>n(b.w)||(w===n(b.w)&&r>n(b.r))))b=s};
 for(const w of S.workouts)for(const it of w.items)if(it.ex===ex.id)it.sets.forEach(ck);
 if(S.active)for(const it of S.active.items)if(it.ex===ex.id)it.sets.forEach(s=>{if(s.done)ck(s)});return b}
function prLine(ex){const b=exPR(ex);if(!b)return'';const w=n(b.w),r=n(b.r),u=S.units;
 const t=ex.k==='t'?sTxt('t',b):ex.k==='r'?(w>0?'+'+pln(w)+' '+u+' × '+r:w<0?pln(-w)+' '+u+' assist × '+r:r+' reps'):pln(w)+' '+u+' × '+r;
 return `<div class="prl">PR <b>${esc(t)}</b></div>`}
function plSt(){const p=S.plates||(S.plates={}),u=S.units;p.have=p.have||{};p.bx=p.bx||{};if(!p.have[u])p.have[u]=PLS0[u].slice();if(!p.bx[u])p.bx[u]={};return p}
function plBar(ex){const p=plSt(),u=S.units,v=p.bx[u][ex.id];if(v!=null)return v;const kg=u==='kg';
 return plHT(ex)?(kg?7:15):ex.e==='Trap bar'?(kg?25:60):/smith|\bEZ\b/i.test(ex.name)?(kg?10:25):(kg?20:45)}
function plCalc(t,bar,have){const ps=have.slice().sort((a,b)=>b-a),out=[];let side=Math.round((t-bar)/2*1000)/1000;
 if(side>0)for(const p of ps)while(side+1e-9>=p){out.push(p);side=Math.round((side-p)*1000)/1000}
 const load=Math.round((bar+2*out.reduce((a,b)=>a+b,0))*100)/100;return {out,load,left:Math.round((t-load)*100)/100}}
function plOpen(i){const it=S.active.items[i],s=it.sets.find(x=>!x.done)||it.sets[it.sets.length-1],k=s?it.sets.indexOf(s):0;
 const t=parseFloat(s&&(s.w||ph(it,k,'w')));PCAL={i,t:t>0?t:''};plSheet()}
function plViz(out,u){if(!out.length)return '<p class="mute" style="margin:6px 0">Just the bar.</p>';const mx=Math.max(...PLS[u]),mid=u==='kg'?5:10;
 return `<div class="plviz" aria-hidden="true"><i class="plsh"></i><i class="plcol"></i>${out.map(p=>{const r=Math.sqrt(p/mx),h=Math.round(30+74*r),w=Math.round(12+12*r);
  return `<b class="plp ${p>=mx/2?'pa':p>=mid?'pb':'pc'}" style="height:${h}px;width:${w}px">${pln(p)}</b>`}).join('')}<i class="plend"></i></div><p class="mute" style="margin:2px 0 0;font-size:13px">One side, from the collar out.</p>`}
function plRes(){const ex=exBy(S.active.items[PCAL.i].ex),u=S.units,bar=plBar(ex),have=plSt().have[u],t=parseFloat(PCAL.t);
 if(!(t>0))return '<p class="mute">Type a target weight.</p>';
 if(t<bar)return `<p><b>${pln(t)} ${u}</b> is less than the ${pln(bar)} ${u} bar.</p>`;
 const r=plCalc(t,bar,have);if(r.out.length>PLMAX)return `<p><b>${pln(t)} ${u}</b> needs more than ${PLMAX} plates a side with these plates.</p>`;
 return `<div class="plbig">${r.out.length?r.out.map(pln).join(' + '):'Empty bar'}<span class="mute"> per side</span></div>${plViz(r.out,u)}
  <p style="margin:8px 0 0">${r.left>0?`Closest you can load: <b>${pln(r.load)} ${u}</b>, ${pln(r.left)} ${u} short of ${pln(t)}. <button class="chip" data-a="plUse" data-v="${r.load}" style="min-height:30px">Use ${pln(r.load)}</button>`:`Loads <b>${pln(r.load)} ${u}</b> with the ${pln(bar)} ${u} bar.`}</p>`}
function plSheet(){const ex=exBy(S.active.items[PCAL.i].ex),u=S.units,bar=plBar(ex),have=plSt().have[u],std=PBARS[u].includes(bar);
 $('#modal').innerHTML=`<div class="ov"><div class="sheet"><div class="row"><h2 class="sp" style="margin:0">Plate calculator</h2><button class="btn sm" data-a="closeM">Done</button></div>
 <p class="mute" style="margin:2px 0 10px">${esc(ex.name)}</p>
 <div style="margin-bottom:12px"><b>Bar</b><span class="mute" style="font-size:13px"> · remembered for this exercise</span><div class="opt">${PBARS[u].map(v=>`<button class="chip ${bar===v?'on':''}" data-a="plBar" data-v="${v}">${pln(v)}</button>`).join('')}<input class="f" style="width:96px;min-height:36px" inputmode="decimal" data-f="plbar" value="${std?'':esc(pln(bar))}" placeholder="Other" aria-label="Other bar weight"></div></div>
 <label class="row" style="gap:10px"><span>Target</span><input class="f" style="flex:1" inputmode="decimal" data-f="plt" value="${parseFloat(PCAL.t)>0?esc(pln(PCAL.t)):''}" placeholder="Total weight" aria-label="Target weight"><span class="mute">${u}</span></label>
 <div id="plres" style="margin-top:10px">${plRes()}</div>
 <div style="margin-top:12px"><b>Plates you have</b><div class="opt">${PLS[u].map(v=>`<button class="chip ${have.includes(v)?'on':''}" data-a="plHave" data-v="${v}">${pln(v)}</button>`).join('')}</div></div>
 </div></div>`}
function plRedo(){const r=$('#plres');if(r)r.innerHTML=plRes()}
function plClick(a,b){if(!a.startsWith('pl'))return false;
 if(a==='plOpen'){plOpen(+b.dataset.i);return true}
 if(!PCAL||!S.active)return false;const ex=exBy(S.active.items[PCAL.i].ex),p=plSt(),u=S.units,v=+b.dataset.v;
 if(a==='plUse'){PCAL.t=v;plSheet();return true}
 if(a==='plBar'){p.bx[u][ex.id]=v;saveMeta();plSheet();return true}
 if(a==='plHave'){const h=p.have[u],k=h.indexOf(v);k<0?h.push(v):h.splice(k,1);saveMeta();plSheet();return true}
 return false}
function plField(f,t){if(f!=='plt'&&f!=='plbar')return false;t.defaultValue=t.value;if(!PCAL)return true;
 if(f==='plt'){PCAL.t=t.value;plRedo();return true}
 const v=parseFloat(t.value),ex=exBy(S.active.items[PCAL.i].ex),p=plSt();if(v>=0){p.bx[S.units][ex.id]=v;saveMeta();plRedo();document.querySelectorAll('[data-a=plBar]').forEach(x=>x.classList.toggle('on',+x.dataset.v===v))}return true}
