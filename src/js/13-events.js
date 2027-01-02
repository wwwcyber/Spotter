document.addEventListener('click',e=>{const ov=e.target;if(!ov.classList||!ov.classList.contains('ov')||ov.classList.contains('setup'))return;
 const no=ov.querySelector('[data-a=askNo]');if(no){no.click();return}
 const typed=[...ov.querySelectorAll('input,textarea')].some(x=>x.id!=='nfq'&&x.type!=='file'&&x.value&&x.value!==x.defaultValue);if(typed)return;
 if(ov.querySelector('#bf_d,#bm_n,#cfn'))return;closeM();if(V==='food'||V==='body')render()});
/* ---------- events ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i,j=+b.dataset.j,A=S.active;
 if(a==='askYes'||a==='askNo'){closeM();const r=askRes;askRes=null;r&&r(a==='askYes');return}
 if(a==='tab'){const v=b.dataset.v;if(OB||NB)closeM();if(v==='food'){ND=null;NV='day'}go(v);if(v==='workout'&&OB)obDraw();if(v==='food'&&!(S.nut&&S.nut.set))nbOpen();return}
 if(posClick(a,b))return;
 if(await nutClick(a,b))return;
 if(await bodyClick(a,b))return;
 if(wkClick(a,b))return;if(plClick(a,b))return;if(await hcClick(a,b))return;if(await hpClick(a,b))return;if(hvClick(a,b))return;if(hvoClick(a,b))return;
 if(a==='ptab'){go(b.dataset.v);return}
 if(a==='modeSet'){modeSet(b.dataset.v);return}
 if(a==='palSet'){palSet(b.dataset.t,b.dataset.v);return}
 if(a==='resetAll'){await resetAll();return}
 if(a==='nGoSet'){V='food';NV='set';nbFill();render();window.scrollTo(0,0);return}
 if(coachClick(a,b))return;
 if(a==='noteX'){S.dismissed=Object.assign({},S.dismissed,{[b.dataset.k]:Date.now()});saveMeta();return render()}
 if(a==='calMove'){CAL.m+=+b.dataset.d;if(CAL.m<0){CAL.m=11;CAL.y--}if(CAL.m>11){CAL.m=0;CAL.y++}return render()}
 if(a==='calDay')return go('wk',b.dataset.id);
 if(a==='back')return go(b.dataset.v,b.dataset.v==='wk'?backW:null);
 if(a==='closeM')return closeM();
 if(a==='startEmpty')return startFrom('Workout',[]);
 if(a==='startR'){const r=S.routines.find(x=>x.id===b.dataset.id);if(r)startRoutine(r);return}
 if(a==='starter'){putR(PUSH);putR(PULL);saveMeta();return render()}
 if(a==='newR'){D={id:uid(),name:'',items:[]};return go('routine')}
 if(a==='editR'){D=JSON.parse(JSON.stringify(S.routines.find(x=>x.id===b.dataset.id)));D.items.forEach(norm);return go('routine')}
 if(a==='rCancel')return go('workout');
 if(a==='rSave'){D.name=D.name.trim()||'Routine';const k=S.routines.findIndex(r=>r.id===D.id);k<0?S.routines.push(D):S.routines[k]=D;saveMeta();toast('Routine saved');return go('workout')}
 if(a==='rDel'){if(await ask('Delete this routine?','Delete',true)){S.routines=S.routines.filter(r=>r.id!==D.id);saveMeta();go('workout')}return}
 if(a==='rAddSet'){const ss=D.items[i].sets,l=ss[ss.length-1]||{w:'',r:'',t:'n'};ss.push({w:l.w,r:l.r,t:l.t==='w'?'n':l.t});return render()}
 if(a==='rRmSet'){const ss=D.items[i].sets;if(ss.length>1){ss.pop();render()}return}
 if(a==='rStype'){const st=D.items[i].sets[j],o=['n','w','d','f'];st.t=o[(o.indexOf(st.t)+1)%4];return render()}
 if(a==='rUp'||a==='rDown'||a==='up'||a==='down'){const arr=a[0]==='r'?D.items:A.items,k=i+(a.endsWith('own')?1:-1);if(k<0||k>=arr.length)return;[arr[i],arr[k]]=[arr[k],arr[i]];if(arr===A.items)saveActive();return render()}
 if(a==='rRm'){D.items.splice(i,1);return render()}
 if(a==='pick'){openPicker(b.dataset.t);P.i=i;return}
 if(a==='py'){P.y=b.dataset.y==='1';return pList()}
 if(a==='ptog'){const id=b.dataset.ex,k=P.sel.indexOf(id);k<0?P.sel.push(id):P.sel.splice(k,1);return pList()}
 if(a==='cxSave'){const nm=$('#cxn').value.trim();if(!nm)return toast('Name it first');const ex={id:'c-'+uid(),name:nm,m:$('#cxm').value,e:$('#cxe').value,k:$('#cxk').value};S.custom.push(ex);saveMeta();P.sel.push(ex.id);P.q='';$('#pq').value='';$('#cxn').value='';return pList()}
 if(a==='pickAdd'){if(!P.sel.length)return closeM();if(P.t==='swap'){doSwap(P.i,P.sel[P.sel.length-1]);closeM();return render()}if(P.t==='alt'){const it=D.items[P.i];it.alts=[...new Set((it.alts||[]).concat(P.sel.filter(x=>x!==it.ex)))];closeM();return render()}if(P.t==='active'){P.sel.forEach(id=>{const k=exBy(id).k,c=defSets(id);ins(A.items,{ex:id,note:'',rest:k==='t'?0:S.rest,sets:Array.from({length:c},()=>newSet())},A.ubf)});saveActive()}else P.sel.forEach(id=>ins(D.items,norm({ex:id,n:defSets(id),r:'',w:'',rest:exBy(id).k==='t'?0:S.rest}),D.ubf));closeM();return render()}
 if(a==='stype'){const s=A.items[i].sets[j],o=['n','w','d','f'];s.t=o[(o.indexOf(s.t)+1)%4];saveActive();return render()}
 if(a==='check'){const it=A.items[i],s=it.sets[j];if(!s.done){if(s.w==='')s.w=ph(it,j,'w');if(s.r==='')s.r=ph(it,j,'r');s.done=true;if(it.rest>0){restTot=it.rest;restEnd=Date.now()+it.rest*1000}}else s.done=false;saveActive();render();if(s.done){const L=livePR(it,j);if(L.length)toast('🏆 PR · '+exBy(it.ex).name+': '+L.map(prLab).join(', '))}if(s.done&&A.mid&&S.meso.on&&exBy(it.ex).k!=='t'&&!it.fb&&it.sets.every(x=>x.done))openFb(i);return}
 if(a==='addSet'){const ss=A.items[i].sets,l=ss[ss.length-1];ss.push(newSet(l?l.w||l.tw:'',l?l.r||l.tr:'',l&&l.t==='w'?'n':l?l.t:'n'));saveActive();return render()}
 if(a==='rmSet'){const ss=A.items[i].sets;if(ss.length>1){ss.pop();saveActive();render()}return}
 if(a==='rmEx'){if(await ask('Remove '+exBy(A.items[i].ex).name+' from this workout?','Remove',true)){A.items.splice(i,1);saveActive();render()}return}
 if(a==='finish')return finish();
 if(a==='discard'){if(await ask('Discard this workout? Logged sets will be lost.','Discard',true)){S.active=null;restEnd=0;clearTimeout(at);put('active',null);render()}return}
 if(a==='restMinus'){restEnd-=15000;return}
 if(a==='restPlus'){restEnd+=15000;restTot+=15;return}
 if(a==='restSkip'){restEnd=0;return}
 if(a==='openW')return go('wk',b.dataset.id);
 if(a==='openEx')return go('ex',b.dataset.ex,V==='ex'?sub2:V);
 if(a==='xy'){X.y=b.dataset.y==='1';return render()}
 if(a==='wDel'){if(await ask('Delete this workout from history?','Delete',true)){S.workouts=S.workouts.filter(w=>w.id!==sub);PRDIRTY=true;put('w-'+sub,null);go('history')}return}
 if(a==='wRepeat'||a==='wSaveR'){const w=S.workouts.find(x=>x.id===sub);
  if(a==='wRepeat'){if(A)return toast('Finish or discard the current workout first');return startFrom(w.name,w.items.map(it=>({ex:it.ex,note:'',rest:exBy(it.ex).k==='t'?0:S.rest,sets:it.sets.map(s=>newSet(s.w,s.r,s.t))})))}
  const r={id:uid(),name:w.name,items:w.items.map(it=>{const ws=it.sets.filter(work);const f=ws[0]||it.sets[0];return{ex:it.ex,rest:S.rest,sets:it.sets.map(s=>({w:s.w||'',r:s.r||'',t:s.t||'n'}))}})};S.routines.push(r);saveMeta();return toast('Saved as routine "'+w.name+'"')}
 if(a==='units'){S.units=b.dataset.u;saveMeta();return render()}
 if(a==='obOpen'){obOpen();return}
 if(a==='sethLow'){sethLowAdd();return}
 if(a==='sethLowX'){S.dismissed=Object.assign({},S.dismissed,{sethLow:Date.now()});saveMeta();return render()}
 if(a==='obSkip'){S.ob=1;S.nu=1;saveMeta();OB=null;closeM();render();nAfterOb();return}
 if(a==='obSet'){const k=b.dataset.k;OB[k]=k==='days'?+b.dataset.v:b.dataset.v;if(k==='units'){S.units=b.dataset.v}obDraw();return}
 if(a==='obBack'){OB.step=Math.max(0,OB.step-1);obDraw();return}
 if(a==='obNext'){const m=obCheck();if(m){toast(m);return}OB.step++;obDraw();return}
 if(a==='obDone'){obApply();return}
 if(a==='bkSave'){await saveBackup();return}
 if(a==='bkShare'){await saveBackup(true);return}
 if(a==='export'){const t=JSON.stringify(buildBackup());S.lastBackup=Date.now();saveLocal();try{await navigator.clipboard.writeText(t);toast('Backup copied')}catch(err){$('#io').innerHTML='<p class="mute">Copy this text:</p><textarea class="f" rows="5" readonly></textarea>';$('#io textarea').value=t}return}
 if(a==='import'){$('#io').innerHTML='<textarea class="f" rows="5" placeholder="Paste a backup here"></textarea><button class="btn pri sm" style="margin-top:8px" data-a="importGo">Restore</button>';return}
 if(a==='importGo'){restoreFrom($('#io textarea').value);return}
 if(a==='bkMerge'){await bkMerge();return}
 if(a==='bkReplace'){await bkReplace();return}
});
function onField(e){const t=e.target,f=t.dataset.f;if(!f)return;if(f==='obbw'){OB.bw=t.value;return}if(wkField(f,t))return;if(plField(f,t))return;if(nutField(f,t))return;const v=t.value,i=+t.dataset.i,j=+t.dataset.j,A=S.active;
 if(f==='wname'){A.name=v;saveActive()}
 else if(f==='w'||f==='r'){A.items[i].sets[j][f]=v;saveActive()}
 else if(f==='note'){A.items[i].note=v;saveActive()}
 else if(f==='rest'){A.items[i].rest=+v;saveActive()}
 else if(f==='rname')D.name=v;
 else if(f==='rsw'||f==='rsr')D.items[i].sets[j][f==='rsw'?'w':'r']=v;
 else if(f==='rrest')D.items[i].rest=+v;
 else if(f==='rubf'){D.ubf=t.checked;if(D.ubf){D.items=D.items.map((x,k)=>[x,k]).sort((a,b)=>rank(a[0].ex)-rank(b[0].ex)||a[1]-b[1]).map(x=>x[0])}render()}
 else if(f==='rw')D.items[i].w=v;
 else if(f==='pq'){P.q=v;pList()}
 else if(f==='pm'||f==='pe'){P[f[1]]=v;pList()}
 else if(f==='xm'||f==='xe'){X[f[1]]=v;render()}
 else if(f==='xq'){X.q=v;const pos=t.selectionStart;render();const x=$('[data-f=xq]');x.focus();try{x.setSelectionRange(pos,pos)}catch(err){}}
 else if(f==='defrest'){S.rest=+v;saveMeta()}
 else if(f==='freq'){S.freq=+v;saveMeta();render()}
 else if(f==='mesoLen'){S.meso.len=+v;saveMeta();render()}}
document.addEventListener('input',onField);
let lpT=null,lpFired=false;
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-lp]');if(!b)return;const ia=e.target.closest('[data-a]');if(ia&&ia!==b&&b.contains(ia))return;lpFired=false;clearTimeout(lpT);lpT=setTimeout(()=>{lpFired=true;try{navigator.vibrate&&navigator.vibrate(20)}catch(x){}const f=document.createElement('button');f.dataset.a=b.dataset.lp;f.dataset.i=b.dataset.i;f.style.display='none';document.body.appendChild(f);f.click();f.remove()},500)});
['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>clearTimeout(lpT)));
document.addEventListener('click',e=>{if(lpFired&&e.target.closest('[data-lp]')){lpFired=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-lp]'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h)return;e.preventDefault();
 const cards=[...document.querySelectorAll('.dcard')],from=+h.dataset.i,el=cards[from];if(!el)return;
 const sy=()=>window.scrollY,y0=e.clientY+sy(),R=cards.map(c=>{const r=c.getBoundingClientRect();return{t:r.top+sy(),h:r.height}}),gap=12;let to=from;
 el.classList.add('dragging');
 const mv=ev=>{if(ev.clientY<70)window.scrollBy(0,-12);else if(ev.clientY>innerHeight-110)window.scrollBy(0,12);
  const dy=ev.clientY+sy()-y0,mid=R[from].t+R[from].h/2+dy;el.style.transform=`translateY(${dy}px)`;
  to=0;R.forEach((r,k)=>{if(k!==from&&mid>r.t+r.h/2)to++});
  cards.forEach((c,k)=>{if(k===from)return;let d=0;if(from<to&&k>from&&k<=to)d=-(R[from].h+gap);if(from>to&&k>=to&&k<from)d=R[from].h+gap;c.style.transform=d?`translateY(${d}px)`:''})};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
  cards.forEach(c=>c.style.transform='');el.classList.remove('dragging');
  if(to!==from){const arr=h.dataset.drag==='active'?S.active.items:D.items;const[x]=arr.splice(from,1);arr.splice(to,0,x);if(h.dataset.drag==='active')saveActive()}render()};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});

setInterval(()=>{plTick();const el=$('#elapsed');if(el&&S.active)el.textContent=clock((Date.now()-S.active.start)/1000);
 const r=$('#rest');if(restEnd&&S.active){const left=(restEnd-Date.now())/1000;r.classList.add('on');$('#restt').textContent=left>0?'Rest '+clock(left):'Rest over';$('#restin').classList.toggle('end',left<=0);$('#restfill').style.width=Math.max(0,Math.min(100,left/restTot*100))+'%';if(left<=-20)restEnd=0;
  if(left<=0&&left>-0.3){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(err){}}}else r.classList.remove('on')},250);

render();
