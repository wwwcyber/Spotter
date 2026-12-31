/* ---------- posture (Plumb Line) ---------- */
const CAT={rp:['Ribs + pelvis','#ff6b3d'],ri:['Ribs','#ff8a9a'],pv:['Pelvis','#f2a65a'],nk:['Neck','#ffc23d'],ub:['Upper back','#4cc3ff'],sh:['Shoulders','#7f8cff'],sq:['Squat','#ff5fa2'],vo:['Voice','#c08bff'],ey:['Eyes','#3fe0cf']};
const PE={
hl:{n:'90/90 hip lift, full exhales',t:'5 slow breaths × 2 sets',s:150,g:'rp',c:['On your back, feet on the wall, hips and knees at 90°.','Press heels down, curl the tailbone just off the floor.','Exhale fully through the mouth until the lower ribs sink down and in; pause 3 s empty.','Keep the ribs down on the next inhale.']},
db:{n:'Dead bug with exhale',t:'2 × 8 each side',s:180,g:'rp',c:['Low back gently flat, ribs down before you start.','Exhale as the opposite arm and leg reach out; go only as far as the back stays down.','3 s out, 3 s back.']},
br:{n:'Glute bridge, tucked pelvis',t:'2 × 10, 3 s hold at top',s:110,g:'rp',c:['Tuck the pelvis first, then lift.','Stop when hips are level with the thighs — no arching higher.','Glutes, not low back or hamstrings.']},
ct:{n:'Chin tucks',t:'2 × 10, 5 s hold',s:130,g:'nk',v:'Quiet "mm" hum through each hold. Keep the tuck a light nod; if the throat feels squeezed, hum on the release instead.',c:['Lying on your back.','Glide the head straight back into a double chin; don\'t tip it down.','Back of the neck lengthens.']},
ctd:{n:'Chin tucks, seated',t:'10, 3 s hold',s:45,g:'nk',v:'Quiet "mm" hum on each hold.',c:['Sit tall, eyes level.','Glide the head straight back into a double chin, light nod, no tipping down.']},
tx:{n:'Thoracic extension over roller',t:'60 s, slow',s:60,g:'ub',v:'Lip trills, gliding low to high on each arch.',c:['Roller under the shoulder blades, hands behind the head.','Exhale and arch over it at the upper back only.','If the low back arches, shift the roller up.']},
jw:{n:'Jaw and tongue release',t:'≈60 s',s:60,g:'vo',c:['Jaw hangs loose; slow small circles on the jaw muscles in front of the ears.','Tongue tip behind the lower teeth, roll the tongue body forward out of the mouth, 5 s × 5.']},
bk:{n:'Complete blinks, far focus',t:'10 blinks',s:45,g:'ey',c:['Look at something 6 m or more away.','Close gently until the lids fully meet, pause 2 s, squeeze 2 s, open.']},
hf:{n:'Half-kneeling hip flexor stretch',t:'45 s each side',s:90,side:1,g:'pv',v:'Straw phonation: 2 sustained "oo" sounds, then slow low-high-low glides.',c:['Back knee on a pad; tuck the pelvis and squeeze the back-leg glute.','Shift forward only a few cm — stretch at the front of the hip.','Ribs down.']},
wa:{n:'Wall angels, ribs down',t:'2 × 8',s:90,g:'ub',c:['Back and head on the wall, knees soft, low back gently flat.','Slide the arms up only as far as ribs and back stay put.']},
pc:{n:'Doorway pec stretch',t:'30 s each side',s:60,side:1,g:'sh',v:'Yawn-sighs: start an easy yawn, sigh down on "ah" from high to low.',c:['Forearm on the frame, elbow at shoulder height.','Step through until the chest stretches.','Chin tucked, ribs down.']},
yr:{n:'Prone Y raise or band pull-aparts',t:'2 × 12',s:90,g:'sh',c:['Face down, arms in a Y, thumbs up.','Lift by drawing the shoulder blades down and back, no shrug.','Stay silent: bracing is when the throat clamps.']},
kw:{n:'Knee-to-wall ankle rocks',t:'12 each side',s:80,side:1,g:'sq',v:'Lip trills, one glide per rock.',c:['Heel down the whole time.','Drive the knee over the 2nd–3rd toe to touch the wall.','Inch the foot back as it gets easy.']},
ad:{n:'Adductor rock-back',t:'10 each side',s:80,side:1,g:'sq',v:'Sigh down on "ah" as you rock back.',c:['On hands and knees, one leg straight out to the side.','Rock the hips back toward the bent leg\'s heel.']},
hs:{n:'90/90 hip switches',t:'60 s, slow',s:60,g:'sq',c:['Both knees bent at 90°, one in front, one to the side.','Rotate both knees to the other side, hands-free if you can.']},
gs:{n:'Heel-elevated goblet squat',t:'2 × 8, 2 s pause at the bottom',s:100,g:'sq',c:['Heels on a plate or book, weight at the chest.','Sit straight down, knees forward; sink a little more in each pause.']},
sq:{n:'Supported deep squat hold',t:'90 s',s:90,g:'sq',v:'Resonant "mm-hmm" at speaking pitch, easy and buzzy, repeated.',c:['Hold a doorframe or post at your ladder level.','Let the hips sink, shift around, breathe.']},
cb:{n:'Counterweight squat hold',t:'60 s',s:60,g:'sq',v:'Straw or lip-trill glides.',c:['Hold 2–5 kg out in front, arms straight.','Heels flat; the weight lets you sit back without tipping.']},
st:{n:'Standing exhale, ribs down',t:'5 slow breaths',s:40,g:'ri',c:['Knees soft, light glute squeeze.','Long exhale: ribs drop toward the pelvis; keep them there as you inhale.']},
sx:{n:'Seated thoracic extension',t:'30 s',s:30,g:'ub',v:'Lip trills, gliding up and down.',c:['Hands behind the head, chair back at the shoulder blades.','Exhale and arch over it, ribs down.']},
sh:{n:'Deep squat hold',t:'60 s',s:60,g:'sq',v:'Straw hum or "mm-hmm" at speaking pitch.',c:['Any supported version. Small daily doses add up.']}
};
for(const k in PE)delete PE[k].v;
Object.assign(PE,{
hl5:{n:'90/90 hip lift, full exhales',t:'5 slow breaths',s:70,g:'rp',c:PE.hl.c},
hf5:{n:'Half-kneeling hip flexor stretch',t:'30 s each side',s:60,side:1,g:'pv',c:PE.hf.c},
db5:{n:'Dead bug with exhale',t:'6 each side',s:60,g:'rp',c:PE.db.c},
pc5:{n:'Doorway pec stretch, both arms',t:'30 s',s:30,g:'sh',c:['Forearms on both sides of the frame, elbows at shoulder height.','Step one foot through and lean in until both sides of the chest stretch.','Chin tucked, ribs down.']},
hl3:{n:'90/90 hip lift, full exhales',t:'4 slow breaths',s:60,g:'rp',c:PE.hl.c},
hf3:{n:'Half-kneeling hip flexor stretch',t:'25 s each side',s:50,side:1,g:'pv',c:PE.hf.c},
wa3:{n:'Wall angels, ribs down',t:'6 reps',s:35,g:'ub',c:PE.wa.c},
ct3:{n:'Chin tucks',t:'8, 3 s hold',s:35,g:'nk',c:['Sit or stand tall, eyes level.','Glide the head straight back into a double chin; don\'t tip it down.']},
wa5:{n:'Wall angels, ribs down',t:'8 reps',s:45,g:'ub',c:PE.wa.c},
ct5:{n:'Chin tucks',t:'10, 3 s hold',s:40,g:'nk',c:['Sit or stand tall, eyes level.','Glide the head straight back into a double chin; don\'t tip it down.','Back of the neck lengthens.']},
kw5:{n:'Knee-to-wall ankle rocks',t:'8 each side',s:40,side:1,g:'sq',c:PE.kw.c},
sq5:{n:'Supported deep squat hold',t:'45 s at your ladder level',s:45,g:'sq',c:PE.sq.c},
v_mct:{n:'Circumlaryngeal self-massage',t:'≈90 s, light pressure',s:90,g:'vo',c:['Small slow circles along the sides of the hyoid and voice box.','Finish by easing the voice box down gently while humming quietly.','Tap How to for the full technique.']},
sqh:{n:'Supported deep squat hold',t:'90 s at your ladder level',s:90,g:'sq',c:['Hold a doorframe or post at your ladder level.','Let the hips sink, shift around, breathe.']},
v_yawn:{n:'Yawn-sighs',t:'6 sighs',s:45,g:'vo',c:['Start an easy yawn so the throat opens.','Sigh down on "ah" from high to low, no push.','Jaw stays loose.']},
v_trill:{n:'Lip trills, gliding',t:'60 s',s:60,g:'vo',c:['Lips loose, buzz them on steady air. Fingers at the cheeks help if they stall.','Glide low to high and back on each trill.','Keep the volume easy.']},
v_straw:{n:'Straw phonation',t:'2 sustained "oo", then glides',s:90,g:'vo',c:['Lips sealed around a straw.','Two long, steady "oo" sounds.','Then slow low-high-low glides, no strain at the top.']},
v_res:{n:'Resonant "mm-hmm"',t:'Repeated, at speaking pitch',s:45,g:'vo',c:['"Mm-hmm" at your normal speaking pitch, easy and buzzy.','Feel the buzz at the lips and nose, not the throat.']},
e_mask:{n:'Heat mask',t:'10 min, eyes closed',s:600,g:'ey',c:['Warm the mask as its directions say, then rest with eyes closed.','Keep it on the full 10 minutes.','The voice routine works fine with the mask on.']}});
const PR={daily:{n:'Daily · 5 min',tab:'p',ids:['hl5','db5','hf5','wa5','ct5','pc5']},quick:{n:'Rushed · 3 min',tab:'p',ids:['hl3','hf3','wa3','ct3']},desk:{n:'Desk reset',tab:'p',ids:['ctd','sx','st']},sqb:{n:'Squat block',tab:'squat',ids:['kw','sqh','sqh','sqh']},voice:{n:'Voice',tab:'voice',ids:['v_mct','v_trill','v_straw','v_res']},eyes:{n:'Eyes',tab:'eyes',ids:['e_mask','bk']}};
let XT='posture';
const LAD=[['Heels raised, holding a doorframe','Heels on a 2–3 cm book or plate. Pass: 60 s continuous, comfortable. Accumulate 3 min a day.'],['Heels flat, holding a doorframe','Pass: 60 s continuous, heels down the whole time.'],['Heels flat, counterweight','2–5 kg held out in front. Pass: 60 s continuous.'],['Hands free, arms forward','Pass: 30 s continuous.'],['Hands free, 2 minutes','Pass: 2 min continuous without shifting out.'],['Live there','5–10 min accumulated daily: floor tasks, calls, waiting.']];
let PT='session',PL={rk:'daily',steps:[],i:0,left:0,run:false,end:0,done:''},ac=null;
const dstr=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function posStreak(){const ds=new Set(S.pos.sess.map(x=>x.d));let c=0,d=new Date();if(!ds.has(dstr(d)))d.setDate(d.getDate()-1);while(ds.has(dstr(d))){c++;d.setDate(d.getDate()-1)}return c}
function plBuild(){PL.steps=[];PR[PL.rk].ids.forEach((id,k)=>{const e=PE[id],m=PR[PL.rk].mask&&k<PR[PL.rk].mask;if(e.side){const h=Math.round(e.s/2);PL.steps.push({e,id,s:h,sd:'Left',m},{e,id,s:h,sd:'Right',m})}else PL.steps.push({e,id,s:e.s,sd:'',m})});PL.i=0;PL.run=false;PL.left=PL.steps[0].s;PL.done=''}
plBuild();
function beep(f,ms){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+ms/1000);o.start();o.stop(ac.currentTime+ms/1000)}catch(e){}}
function plHTML(){const st=PL.steps[PL.i],e=st.e,pm=PL.i>0&&PL.steps[PL.i-1].m&&!st.m;
 return `<div class="chips"><span class="pchip" style="background:${CAT[e.g][1]};color:#24091f">${CAT[e.g][0]}</span>${st.m?'<span class="pchip" style="background:#3fe0cf;color:#24091f">Eye mask on</span>':''}${pm?'<span class="pchip">Mask off</span>':''}${st.sd?`<span class="pchip">${st.sd} side</span>`:''}<span class="pchip">${PL.i+1} / ${PL.steps.length}</span></div>
 <div class="pgrid"><div><h2>${esc(e.n)}</h2>${INFO[IMAP[st.id]]?`<button class="howbtn" data-a="info" data-k="${IMAP[st.id]}">How to ⓘ</button>`:''}${vidA(VIDP[IMAP[st.id]],'howbtn','▶ Video')}<div class="ptgt">${esc(e.t)}</div><ul class="pcues">${e.c.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${e.v?`<div class="pvo"><b>Voice, at the same time</b>${esc(e.v)}</div>`:''}</div>
 <div class="dial"><svg viewBox="0 0 100 100"><defs><linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2834a"/><stop offset="1" stop-color="#a24a8e"/></linearGradient></defs><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="8"/><circle cx="50" cy="50" r="44" fill="none" stroke="url(#gr)" stroke-width="8" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="${(276.5*(1-PL.left/st.s)).toFixed(1)}"/></svg><div class="dnum">${clock(PL.left)}<small>${PL.run?'running':'paused'}</small></div></div></div>
 <div class="pseg">${PL.steps.map((x,k)=>`<i class="${k<PL.i?'p':k===PL.i?'c':''}" style="flex:${x.s};background:${CAT[x.e.g][1]}"></i>`).join('')}</div>
 <div class="pnx">${PL.i<PL.steps.length-1?'Next: '+esc(PL.steps[PL.i+1].e.n)+(PL.steps[PL.i+1].sd?' ('+PL.steps[PL.i+1].sd+')':''):'Last one.'}</div>
 <div class="pctl"><button data-a="plPrev">Back</button><button class="go" data-a="plGo">${PL.run?'Pause':PL.left<st.s?'Resume':'Start'}</button><button data-a="plNext">Next</button></div>
 ${PL.done?`<div class="pdone"><b>Session logged.</b> ${esc(PL.done)}</div>`:''}`}
function plListHTML(){const tot=PL.steps.reduce((a,b)=>a+b.s,0),mt=PL.steps.filter(x=>x.m).reduce((a,b)=>a+b.s,0);
 return `<h2 style="margin-top:0">${PR[PL.rk].n}${/min/.test(PR[PL.rk].n)?'':' · about '+Math.round(tot/60)+' min'}</h2><ol class="slist">${PL.steps.map((x,k)=>`<li class="${k<PL.i?'done':k===PL.i?'cur':''}"><button data-a="plJump" data-k="${k}"><i class="dot" style="background:${CAT[x.e.g][1]}"></i><span class="nm">${esc(x.e.n)}${x.sd?' ('+x.sd+')':''}</span>${x.m?'<span class="tag" style="color:#1aa597">mask</span>':''}${x.e.v?'<span class="tag" style="color:#8b5cf6">+ voice</span>':''}<span class="tm">${clock(x.s)}</span></button>${INFO[IMAP[x.id]]?`<button class="ib infob" data-a="info" data-k="${IMAP[x.id]}" aria-label="How to">ⓘ</button>`:''}</li>`).join('')}</ol>
 <p class="mute">Rep targets are timed as a guide; the beeps carry you through.${PR[PL.rk].mask?' Mask = eyes-covered floor block, '+clock(mt)+'.':''}</p>`}
function plDraw(){const a=$('#plp');if(a)a.innerHTML=plHTML();const b=$('#pll');if(b)b.innerHTML=plListHTML()}
function plStop(){if(PL.run){PL.left=Math.max(0,Math.ceil((PL.end-Date.now())/1000));PL.run=false}}
function plNext(auto){if(PL.i>=PL.steps.length-1){plFinish();return}PL.i++;PL.left=PL.steps[PL.i].s;if(auto&&PL.run)PL.end=Date.now()+PL.left*1000;else PL.run=false;plDraw()}
function plFinish(){PL.run=false;PL.left=0;if(PR[PL.rk].tab==='mob'){(S.pos.mob=S.pos.mob||[]).push({d:dstr(),r:PL.rk,t:Date.now()});savePos();PL.done=PR[PL.rk].n+' done.';render();return}S.pos.sess.push({d:dstr(),r:PL.rk});savePos();PL.done=PR[PL.rk].n+' done. Streak: '+posStreak()+' day(s).';plDraw()}
function plTick(){if(!PL.run)return;const r=Math.ceil((PL.end-Date.now())/1000);if(r===PL.left)return;PL.left=r;if(r<=3&&r>0)beep(520,80);if(r<=0){beep(880,300);plNext(true)}else plDraw()}
function plBlock(tab){const ks=Object.keys(PR).filter(k=>PR[k].tab===tab),cats=[...new Set(PL.steps.map(x=>x.e.g))];
 return `${ks.length>1?`<div class="chips">${ks.map(k=>`<button class="chip ${PL.rk===k?'on':''}" data-a="prk" data-r="${k}">${PR[k].n}</button>`).join('')}</div>`:''}
 <div class="panel" id="plp">${plHTML()}</div><div class="card" id="pll">${plListHTML()}</div>
 <p class="mute">${cats.map(g=>`<span style="white-space:nowrap"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${CAT[g][1]}"></i> ${CAT[g][0]}</span>`).join(' &nbsp; ')}</p>`}
function ensureRk(tab){if(PR[PL.rk].tab!==tab){PL.run=false;PL.rk=Object.keys(PR).find(k=>PR[k].tab===tab);plBuild()}}
function vPosture(){const tabs=[['session','Session'],['levels','Levels'],['check','Check-ins'],['why','How it fits']];
 const head=`<div class="chips">${tabs.map(([k,l])=>`<button class="chip ${PT===k?'on':''}" data-a="pt" data-t="${k}">${l}</button>`).join('')}</div>`;
 if(PT==='session'){ensureRk('p');return head+plBlock('p')}
 if(PT==='levels')return head+ladderCard('ribs')+ladderCard('neck');
 if(PT==='check'){const H=['Date','Ankle L','Ankle R','Head','Gap','Ribs'],rows=S.pos.checks.slice().reverse();
  return head+`<div class="card"><b>Weekly check-in, 3 minutes</b><p style="margin:6px 0 0">Wall test: heels 5 cm from the wall, butt and upper back on it. Can the back of your head touch without the chin lifting? How many flat fingers fit in the low-back gap? With the low back gently flattened, do the lower ribs stay down? Knee-to-wall: big toe a set distance from the wall, heel down, knee touches the wall; find the farthest distance each side.</p></div>
 <div class="card" style="display:grid;gap:10px"><div class="row"><label class="sp mute">Knee-to-wall left (cm)<input class="f" id="cL" type="number" step="0.5" inputmode="decimal"></label><label class="sp mute">Knee-to-wall right (cm)<input class="f" id="cR" type="number" step="0.5" inputmode="decimal"></label></div>
 <div class="row"><label class="sp mute">Head to wall, chin level<select class="f" id="cH"><option>yes</option><option>no</option></select></label><label class="sp mute">Low-back gap (fingers)<input class="f" id="cG" type="number" min="0" inputmode="numeric"></label><label class="sp mute">Ribs stay down<select class="f" id="cRb"><option>yes</option><option>partly</option><option>no</option></select></label></div>
 <button class="btn pri" data-a="chkSave">Save check-in</button></div>
 <div class="card"><table class="ctab stack"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(c=>'<tr>'+[c.d,c.L+' cm',c.R+' cm',c.H,c.G,c.Rb].map((v,k)=>`<td data-l="${H[k]}">${esc(v)}</td>`).join('')+'</tr>').join(''):'<tr><td colspan="6" class="mute">No check-ins yet. Do one now as a baseline.</td></tr>'}</tbody></table></div>`}
 return head+`<div class="card" style="display:grid;grid-template-columns:90px minmax(0,1fr);gap:16px;align-items:center"><svg viewBox="0 0 120 260" aria-label="Side view of a body stacked on a plumb line"><line x1="60" y1="4" x2="60" y2="252" stroke="var(--acc)" stroke-width="2" stroke-dasharray="5 5"/><circle cx="60" cy="30" r="17" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="M60 48 C 52 80, 50 110, 58 135 C 64 150, 62 165, 58 180" fill="none" stroke="#4cc3ff" stroke-width="6" stroke-linecap="round"/><path d="M58 180 L 60 248 L 80 250" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g fill="var(--acc)"><circle cx="60" cy="32" r="4"/><circle cx="60" cy="118" r="4"/><circle cx="60" cy="178" r="4"/><circle cx="60" cy="246" r="4"/></g></svg>
 <p style="margin:0">Target: ear, rib cage, pelvis and ankle stacked on one vertical. Rib flare and a forward-tipped pelvis are one extension-biased pattern at two ends of the trunk; a forward head usually sits on a stiff, rounded upper back on top of it.</p></div>
 ${[['Rib flare + anterior pelvic tilt','The 90/90 hip lift\'s full exhales teach the ribs to drop and the pelvis to tuck together; the hip flexor stretch stops the pelvis being dragged forward. Your hip thrusts, squats and RDLs supply the glute and trunk strength. Squeezing the ribs down while still arching underneath doesn\'t transfer: the full exhale is what moves them.'],
 ['Tech neck','Chin tucks train the deep neck flexors that hold the head back; wall angels give the upper back extension and the shoulder position for it to sit on. Face pulls in your Pull day do the mid-back work. Screen at eye level; no routine beats eight hours of looking down.'],
 ['Timeline','REPLACE'],
 ['Dosing','Daily is the point: 5 minutes every day beats a long session twice a week. Desk reset every 1–2 hours of screen time. Stop anything that causes sharp or radiating pain, numbness or tingling.']].filter(x=>x[0]!=='Timeline').map(([h,t])=>`<div class="card"><b>${h}</b><p style="margin:6px 0 0">${t}</p></div>`).join('')}${tlCard(['rp','neck'])}`}
const XINTRO={posture:'A daily 3–5 minute routine for rib flare, a forward-tipped pelvis (anterior pelvic tilt) and tech neck. Lifting builds the strength; this retrains how your ribs, pelvis and head stack when you stand and sit.',
 squat:'A six-level ladder toward resting comfortably in a full deep squat, heels down. Short supported holds each day build the ankle, hip and knee range; log your best hold and move up when you pass a level.',
 mob:'Mobility for life: keeping the range you need to reach overhead, turn, get down to the floor and walk well. A 5-minute wake-up, a 12-minute daily routine, and a longer session once or twice a week.',
 voice:'Exercises for muscle tension dysphonia (MTD), a strained or hoarse voice from overworked throat muscles. Massage loosens the voice box, straw work and lip trills make voicing easier, and humming builds a resonant voice you practice holding.',
 eyes:'A warm-compress and blinking routine for meibomian gland dysfunction (MGD): dry, gritty eyes from clogged oil glands in the eyelids, usually worse after screen time.'};
function vExtras(){const tabs=[['posture','Posture'],['squat','Deep squat'],['mob','Mobility'],['voice','Voice'],...(isBeta?[]:[['eyes','Eyes']])];if(isBeta&&XT==='eyes')XT='posture';
 const head=`<div class="chips">${tabs.map(([k,l])=>`<button class="chip ${XT===k?'on':''}" data-a="xt" data-t="${k}">${l}</button>`).join('')}</div>`+`<p class="xintro">${XINTRO[XT]||''}</p>`;
 if(XT==='posture')return head+vPosture();
 ensureRk(XT);
 if(XT==='squat'){const P2=S.pos;return head+plBlock('squat')+`<div class="card"><h2 style="margin-top:0">Level ${P2.level+1} of 6</h2><div class="stairs">${LAD.map((l,k)=>`<div class="${k<P2.level?'ok':k===P2.level?'cur':''}" style="height:${25+k*15}%">${k+1}</div>`).join('')}</div>
 <ol class="lad">${LAD.map((l,k)=>`<li class="${k===P2.level?'cur':''}"><b>${k+1}. ${esc(l[0])}${k<P2.level?' ✓':''}</b><div class="mute">${esc(l[1])}</div>${k===P2.level?`<div class="row" style="margin-top:8px">${k<LAD.length-1?'<button class="btn pri sm" data-a="lv" data-d="1">Passed — move up</button>':''}${k>0?'<button class="btn sm" data-a="lv" data-d="-1">Step back</button>':''}</div>`:''}</li>`).join('')}</ol></div>
 <div class="card"><b>Log a hold</b><div class="row" style="margin-top:8px"><input class="f sp" id="holdIn" type="number" inputmode="numeric" min="0" placeholder="Best continuous hold today, seconds" style="width:auto"><button class="btn pri" data-a="holdSave">Log</button></div>
 ${P2.holds.slice(-8).reverse().map(h=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="sp">${esc(h.d)} · level ${esc(h.l)}</span><b>${esc(h.s)} s</b></div>`).join('')||'<p class="mute">No holds logged yet.</p>'}</div>
 <div class="card"><b>Setup for every level</b><p style="margin:6px 0 0">Feet shoulder-width or a bit wider, toes out 15–30°, knees track over the toes. Some low-back rounding at the bottom is fine for holds. Long thighbones relative to shins need more ankle range or a wider stance — widen before forcing it. Knee-to-wall under about 9 cm means ankles are the limiter, and level 1 is home for a while.</p></div>
 <div class="card"><b>How it works</b><p style="margin:6px 0 0">Time at the bottom is the main driver: aim for 3–5 minutes of supported holds a day, in one go or spread out. Ankle rocks stay in only while your knee-to-wall distance is under about 9–10 cm; once you pass that, skip them.</p></div>${tlCard(['squat'])}`}
 if(XT==='voice'){const lg=(S.pos.vlog||[]).slice(-7).reverse();return head+plBlock('voice')+ladderCard('voice')+`<div class="card"><b>Daily voice log</b><p class="mute" style="margin:4px 0 8px">Longest stretch you stayed in resonant voice today, and whether you woke up with it.</p>
 <div class="row"><input class="f sp" id="vlMin" type="number" inputmode="numeric" min="0" placeholder="Longest stretch, minutes" style="width:auto"><button class="chip" id="vlWake" data-a="vlWake" aria-pressed="false">Woke up with it</button><button class="btn pri sm" data-a="vlSave">Log</button></div>
 ${lg.map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="sp">${esc(x.d)}</span><b>${esc(x.m)} min</b><span class="mute" style="width:84px;text-align:right">${x.w?'woke with it':''}</span></div>`).join('')||'<p class="mute" style="margin:8px 0 0">Nothing logged yet.</p>'}</div>`+`<div class="card"><b>What it does</b><p style="margin:6px 0 0">Muscle tension dysphonia (MTD) is the muscles around the larynx doing work they shouldn't. Self-massage around the voice box (circumlaryngeal therapy) releases the muscles pulling it up and tight. Straw phonation and lip trills create back-pressure so the vocal folds vibrate with less effort, and resonant "mm-hmm" carries that easy closure into speech. In the weight room, hum or trill between sets, not during them: bracing is when the throat clamps down.</p></div>${tlCard(['voice'])}`}
 if(XT==='mob'){mobApply();return head+plBlock('mob')+mobCard()}
 return head+plBlock('eyes')+`<div class="card"><b>What it does</b><p style="margin:6px 0 0">For meibomian gland dysfunction (MGD): steady heat softens the oil in the eyelid glands so it can flow; complete blinks afterwards squeeze it out across the eye. Screens cut both how often and how fully you blink, so add 10 complete blinks whenever you look up from one.</p></div>${tlCard(['eyes'])}`}
function posClick(a,b){const i=+b.dataset.i,j=+b.dataset.j,A=S.active;
 if(a==='pt'){PT=b.dataset.t;render();return true}
 if(a==='lvl'){const k=b.dataset.k;S.pos.lv=Object.assign({},S.pos.lv);S.pos.lv[k]=Math.max(0,Math.min(LADS[k].L.length-1,lvGet(k)+ +b.dataset.d));savePos();render();return true}
 if(a==='vlWake'){b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));return true}
 if(a==='vlSave'){const m=parseInt($('#vlMin').value,10);if(!(m>=0)){toast('Enter minutes first');return true}S.pos.vlog=(S.pos.vlog||[]).concat([{d:dstr(),m,w:$('#vlWake').classList.contains('on')}]);savePos();toast('Logged');render();return true}
 if(a==='altRm'){D.items[i].alts.splice(j,1);return render()}
 if(a==='swapEx'){const it=A.items[i],main=it.base||it.ex,alts=[main].concat((it.alts||[]).filter(x=>x!==main)),sug=suggestRepl(main,alts);
  const row=(id,tag)=>`<button class="pl ${id===it.ex?'on':''}" data-a="swapTo" data-i="${i}" data-ex="${esc(id)}"><span class="box"></span><span class="sp">${esc(exBy(id).name)}${tag?` <span class="mute">${tag}</span>`:''}<br><span class="mute">${sublab(exBy(id))}</span></span></button>`;
  $('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>Swap for today</h2><p class="mute" style="margin-top:-6px">Only today changes. Your routine stays as it is.</p>${alts.map((id,k)=>row(id,k===0?'(routine)':'(your alternative)')).join('')}
  <b style="display:block;margin-top:12px">Suggested replacements</b><p class="mute" style="margin:2px 0 4px">Same muscle and movement, different equipment where possible.</p>${sug.map(id=>row(id,'')).join('')}
  <div class="row" style="margin-top:12px"><button class="btn sp" data-a="closeM">Cancel</button><button class="btn sp" data-a="swapPick" data-i="${i}">Pick another…</button></div></div></div>`;return true}
 if(a==='swapTo'){doSwap(i,b.dataset.ex);closeM();render();return true}
 if(a==='swapPick'){const m=exBy(A.items[i].base||A.items[i].ex).m;openPicker('swap');P.i=i;P.y=false;P.m=m;pList();return true}
 if(a==='altAdd'){const it=D.items[i];it.alts=[...new Set((it.alts||[]).concat([b.dataset.ex]))];render();return true}
 if(a==='info'){infoSheet(b.dataset.k);return true}
 if(a==='xt'){XT=b.dataset.t;render();return true}
 if(a==='prk'){PL.rk=b.dataset.r;plBuild();render();return true}
 if(a==='plGo'){if(PL.run)plStop();else{if(PL.done){plBuild()}PL.run=true;PL.end=Date.now()+PL.left*1000;beep(660,120)}plDraw();return true}
 if(a==='plNext'){plStop();plNext(false);return true}
 if(a==='plPrev'){if(PL.i>0){PL.i--;PL.left=PL.steps[PL.i].s;PL.run=false;plDraw()}return true}
 if(a==='plJump'){PL.i=+b.dataset.k;PL.left=PL.steps[PL.i].s;PL.run=false;plDraw();window.scrollTo({top:0,behavior:'smooth'});return true}
 if(a==='lv'){S.pos.level=Math.max(0,Math.min(LAD.length-1,S.pos.level+ +b.dataset.d));savePos();render();return true}
 if(a==='holdSave'){const v=parseInt($('#holdIn').value,10);if(!(v>0)){toast('Enter your hold time in seconds');return true}S.pos.holds.push({d:dstr(),s:v,l:S.pos.level+1});savePos();render();return true}
 if(a==='chkSave'){S.pos.checks.push({d:dstr(),L:$('#cL').value||'–',R:$('#cR').value||'–',H:$('#cH').value,G:$('#cG').value||'–',Rb:$('#cRb').value});savePos();toast('Check-in saved');render();return true}
 return false}

