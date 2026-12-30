/* ---------- mode, settings, reset ---------- */
const fresh=()=>!S.ob&&!S.workouts.length&&!S.routines.length;
function modeOpen(){const f=fresh();$('#modal').innerHTML=`<div class="ov"><div class="sheet"><h2>${f?'Welcome to Spotter':'What do you use Spotter for?'}</h2><p class="mute" style="margin-top:-4px">${f?'What do you want to use it for? ':''}You can change this any time in Settings.</p><div style="display:grid;gap:10px;margin-top:12px">${[['w','Workouts','Routines, logging, a coach and progress'],['n','Nutrition','A food log built around vegetables, fruit and protein'],['b','Both','Everything']].map(([v,t,d])=>`<button class="btn wide" style="min-height:66px;flex-direction:column;align-items:flex-start;gap:0;padding:10px 16px;text-align:left" data-a="modeSet" data-v="${v}"><span style="font-size:17px">${t}</span><span class="mute" style="font-weight:400">${d}</span></button>`).join('')}</div></div></div>`}
function nAfterOb(){}
const nutTab=()=>S.mode==='n'||S.mode==='b'||nutOn();
function modeSet(v){const f=fresh();S.mode=v;closeM();
 if(v==='w'){saveMeta();render();if(f)obOpen();return}
 if(v==='n'){if(f){S.ob=1;S.nu=1}saveMeta();V='food';ND=null;NV='day';if(S.nut&&S.nut.set){S.nut.on=1;saveNut()}render();return}
 saveMeta();if(S.nut&&S.nut.set){S.nut.on=1;saveNut()}render();if(f)obOpen();else nAfterOb()}
function vSettings(){return `<div class="card" style="display:grid;gap:12px"><div><span>Use Spotter for</span><div class="opt">${[['w','Workouts'],['n','Nutrition'],['b','Both']].map(([v,l])=>`<button class="chip ${(S.mode||'w')===v?'on':''}" data-a="modeSet" data-v="${v}">${l}</button>`).join('')}</div></div>${nutOn()?'<button class="btn sm" data-a="nGoSet" style="justify-self:start">Nutrition settings</button>':''}
<div class="row"><span class="sp">Weight unit</span>${['lb','kg'].map(u=>`<button class="chip ${S.units===u?'on':''}" data-a="units" data-u="${u}">${u}</button>`).join('')}</div>
 ${wOn()?`<label class="row"><span class="sp">Default rest timer</span><select class="f" style="width:auto" data-f="defrest">${[0,60,90,120,180].map(v=>`<option value="${v}" ${v==S.rest?'selected':''}>${v?clock(v):'Off'}</option>`).join('')}</select></label>`:''}
  <p class="mute" style="margin:0">${esc(syncMsg)}. Changing units relabels; it does not convert logged numbers.</p>
 <div class="row">${col?'':isNative?'<button class="btn sm" data-a="bkSave">Save to phone</button><button class="btn sm" data-a="bkShare">Share backup</button>':'<button class="btn sm" data-a="bkSave">Save backup file</button>'}<label class="btn sm" style="cursor:pointer">Restore from file<input type="file" accept=".json,application/json" id="bkFile" hidden></label></div>${col?'<p class="mute" style="margin:0">Everything here saves to your Claude account automatically. To keep a copy elsewhere, use Copy as text.</p>':`<p class="mute" style="margin:0">${S.lastBackup?'Last backup: '+new Date(S.lastBackup).toLocaleDateString():'No backup saved yet'}</p>`}
 ${HVOK&&wOn()?'<div class="row"><button class="btn sm" data-a="hvOpen">Import from Hevy (CSV)</button><button class="btn sm" data-a="hvoOpen">Export for Hevy</button></div>':''}
 <div class="row"><button class="btn sm" data-a="export">Copy as text</button><button class="btn sm" data-a="import">Paste backup</button></div><div id="io"></div></div>
 ${vPalettes()}<h2>Reset</h2><div class="card"><p class="mute" style="margin:0 0 10px">Deletes all workouts, routines, food logs, posture and extras history, and settings${col?', here and in your Claude account':''}, then starts setup again.${col?'':' Save a backup first if you might want any of it back.'}</p><button class="btn wide danger" data-a="resetAll">Reset Spotter</button></div>`}
async function resetAll(){if(!await ask('Reset Spotter? Everything is deleted and this can\'t be undone.','Reset everything',true))return;
 try{if(col){const sn=await col.get();await Promise.all(sn.docs.map(d=>col.doc(d.id).delete().catch(()=>{})))}}catch(e){}
 try{localStorage.removeItem(LSK)}catch(e){}
 S={units:'lb',rest:90,custom:[],routines:[],workouts:[],active:null,mv:12,nu:1,pos:{sess:[],level:0,holds:[],checks:[]}};
 OB=null;NB=null;ND=null;NV='day';restEnd=0;V='workout';XT='posture';render();toast('Spotter reset');maybeOnboard()}
const PALS=[['olive','Garnet Grove','#a8222b','#8ea65a'],['burg','Bordeaux Frost','#9cc8ec','#d07a8c'],['copper','Dark Amber','#f08a4b','#c9a7ff'],['emer','Coral Jade','#5cc196','#f08a68'],['lime','Absinthe Night','#b4e62a','#d9c9b0'],['trop','Mango Abyss','#ff4d8d','#ff9f1c'],['dusk','Desert Sage','#81b29a','#e07a5f'],['rose','Santa Fe','#5b74ff','#ff8a3d']];
const PAL0=isBeta?{w:'olive',p:'burg',b:'olive',f:'copper',x:'olive',k:'olive'}:{w:'copper',p:'copper',b:'copper',f:'copper',x:'copper',k:'copper'};
const PTABS=[['w','Workout'],['p','Progress'],['b','Body'],['f','Food'],['x','Extras'],['k','Week']];
const PCH=isBeta&&!isAlpha?['Emerald Coast',{w:['#5cc196','#f08a68'],p:['#5cc196','#f08a68'],b:['#5cc196','#f08a68'],f:['#8b97ff','#f08a68'],x:['#25b5c4','#6fd6e2'],k:['#5cc196','#f08a68']}]:null;
function palOf(t){const v=(S.pal||{})[t];return PALS.some(p=>p[0]===v)?v:PCH?'':PAL0[t]}
function palTab(){return V==='stats'?'p':V==='body'?'b':V==='food'?'f':V==='extras'||V==='posture'?'x':V==='week'||V==='health'?'k':'w'}
function palApply(){const h=document.documentElement;h.classList.add('pp');const cur=palOf(palTab()),fd=palOf('f');PALS.forEach(([k])=>{h.classList.toggle('pv-'+k,k===cur);h.classList.toggle('pf-'+k,k===fd)})}
function palDup(t,k){const c=PCH&&PCH[1][t],p=PALS.find(x=>x[0]===k);return !!(c&&p&&c[0]===p[2]&&c[1]===p[3])}
function vPalettes(){const tabs=PTABS.filter(([t])=>t==='f'?nutTab():'wpb'.includes(t)?wOn():true);const ch=t=>PCH?`<button class="chip palc ${palOf(t)===''||palDup(t,palOf(t))?'on':''}" data-a="palSet" data-t="${t}" data-v=""><i style="background:${PCH[1][t][0]}"></i><i style="background:${PCH[1][t][1]}"></i>${PCH[0]}</button>`:'';
 return `<h2>Colors</h2><div class="card">${tabs.map(([t,l])=>`<div class="palrow"><span>${l}</span><div class="opt">${ch(t)}${PALS.filter(([k])=>!palDup(t,k)).map(([k,n,a,b])=>`<button class="chip palc ${palOf(t)===k?'on':''}" data-a="palSet" data-t="${t}" data-v="${k}" aria-label="${l}: ${n}"><i style="background:${a}"></i><i style="background:${b}"></i>${n}</button>`).join('')}</div></div>`).join('')}</div>`}
function palSet(t,v){S.pal=Object.assign({},S.pal||{},{[t]:v});saveMeta();render()}
