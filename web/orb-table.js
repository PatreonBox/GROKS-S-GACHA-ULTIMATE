import {button,profileCard,colorPortraits,esc} from './krillion-ui.js';
import {applyCubeFace} from './cube-appearance.js';
import {orbMaxHp,canRecover,mixMs,mixSamples,windupMs} from './orb-timing.js';
import {seatAngles,rivalsInOrder} from './orb-seats.js';
import {gdText} from './gd-text.js';

const tools={
 scan:['Blue scan','See the next color privately. The charge stays in the core.','Peek at next orb','/interface-art/arena/blue-orb.webp'],
 amp:['Amplify','Once per turn. Your next red pulse deals 2 HP. Yellow spends the boost.','Double damage','/interface-art/arena/pink-orb.webp'],
 drink:['Heliopolis','Discard and reveal one charge. Keep your turn.','Discard orb','/orb/bottle-icon.svg'],
 cuffs:['Cuffs','Select an AI rival to skip its next turn. Once per turn, solo only.','Skip AI turn','/orb/cuffs-icon.svg'],
 heal:['Recovery','Restore 1 HP. Works at 2–4 HP in stage 2.','Heal 1 HP','/orb/full.svg']
};
export function itemButton(k,i,active,o,me){
 if(!k||!Object.hasOwn(tools,k))return '';
 const [name,explanation,detail,art]=tools[k];
 const reason=k==='cuffs'&&o.usedCuffs?'Used this turn':k==='amp'&&(o.amp||o.usedAmp)?'Already active':
  k==='heal'&&!canRecover(me.hp,o.round)?(o.round>=3?'Recovery off':me.hp>=orbMaxHp?'Full HP':'Need 2 HP'):
  k==='scan'&&o.scan?'Scanned':'';
 return `<button type="button" data-pad="${i}" class="outline pad-${k}" ${!active||reason?'disabled':''}
  aria-label="Slot ${i+1}, ${name}, ${reason||detail}" title="${explanation}">
  <img src="${art}" alt=""><span><b>${name}</b><small>${reason||detail}</small></span><i>${i+1}</i></button>`;
}
export const orbGuide=`<details class="kr-help"><summary>How to play &amp; rewards</summary>
 <p>Every cube starts with ${orbMaxHp} HP. The mix shows the live and blank counts before each load. Pick a rival on the table or below it. Pulse self or pulse the highlighted rival. Red is live and costs the target 1 HP. Yellow is blank and safe. A blank on yourself keeps this turn. Use Cuffs and Amplify once each per turn. Other items can be used again when eligible. The timer plays for you if it runs out.</p>
 <p>Tap a pad to use it before your pulse. Start with no items. Draw two on the second load and four on every load from stage 3. You keep unused items, including duplicates, up to eight. Recovery shuts down in stage 3. After five loads, every charge is red.</p>
 ${Object.values(tools).map(([name,info])=>`<p><b>${name}</b> · ${info}</p>`).join('')}
 <p>Win 1 Demon Key solo or 2 with players, up to 5 a day. Only multiplayer rooms can wager cards. The last cube standing takes the pot.</p>
 <details><summary>Model credits</summary>
 <p>Optimized and recolored for GD Kingdom under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p>
 <p><a href="https://sketchfab.com/3d-models/geometry-dash-orbs-fecfc3e4e815408f832fc4029b56e894" target="_blank" rel="noopener">Geometry Dash Orbs by Khalfanel</a> ·
 <a href="https://sketchfab.com/3d-models/handcuffs-a208763e2eba4de4ace12977843313e4" target="_blank" rel="noopener">Handcuffs by polarb</a> ·
 <a href="https://sketchfab.com/3d-models/cigarette-low-poly-502485ef22814166b395211895036b5f" target="_blank" rel="noopener">Cigarette Low Poly by pixelAlp</a></p></details></details>`;

export function orbEffects(sound){
 const warm=()=>{if(!document.hidden&&sound.enabled)sound.prepareOrb(true)};
 warm();
 document.addEventListener('gdlb-game-sound',warm);
 document.addEventListener('visibilitychange',warm);
 let localTarget=null;
 const play=(key,rate=1,delay=0)=>sound.playOrb(key,rate,delay);
 const charge=ms=>{
  if(!play('lights',ms>2200?.87:1))sound.playGame('portalBloop2',{level:.42,recordedOnly:true});
 };
 return {
  press(target,ms){
   if(localTarget!==null)return false;
   localTarget=target;charge(ms);return true;
  },
  release(){localTarget=null},
  begin(e,you){
   if(e.action==='pulse'){
    if(e.actor!==you||e.target!==localTarget)charge(e.endsAt-e.startedAt);
   }else if(e.action==='drink')play('sip');
   else if(e.action==='heal')play('inhale');
   else if(e.action==='scan'||e.action==='amp')play(e.action==='scan'?'scan':'merge');
   else if(e.action==='cuffs')play('lights',1.27);
  },
  impact(e){
   if(e.action==='pulse')play(e.damage?e.amp?'overload':'charge'+(1+Math.floor(Math.random()*3)):'blank');
   else if(e.action==='drink'){
    play('glass');
    if(e.burp)play('burp',.8+Math.random()*.5,.32);
   }else if(e.action==='heal')play('exhale');
  },
  destroy(){
   document.removeEventListener('gdlb-game-sound',warm);
   document.removeEventListener('visibilitychange',warm);
   sound.stopOrb();
  }
 };
}
const alive=p=>p&&!p.out&&p.hp>0;
const hearts=(n,round)=>`<span class="orb-hearts" aria-label="${n} of ${orbMaxHp} HP">${Array.from({length:orbMaxHp},(_,i)=>`<img src="/orb/${i<n?'full.svg':n<=1||round>=3?'empty.svg':'spent.png'}" alt="">`).join('')}</span>`;
const descriptions={scan:'scanned the core privately',amp:'charged a pink pulse',heal:'recovered 1 HP',skip:'skipped a turn'};
function line(e,name){
 const actor=name(e.actor),target=name(e.target);
 if(e.action==='pulse')return actor+' → '+target+' · '+(e.damage?'Red −'+e.damage+' HP':'Yellow · Safe'+(e.actor===e.target?' · Go again':''));
 if(e.action==='drink')return actor+' discarded '+e.color;
 if(e.action==='cuffs')return actor+' cuffed '+target;
 return actor+' '+descriptions[e.action];
}
export function mountOrb(root,{send,sound}){
 let packet,selected,scene,closed=false,lastSeq,view,cycle=0,ready=0;
 let passTimer,dealReady=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const dealRemaining=()=>Math.max(0,dealReady-performance.now());
 const remaining=()=>Math.max(0,ready-performance.now());
 const audio=orbEffects(sound);
 root.innerHTML=`<div class="orb-table"><canvas aria-label="Orb table. Tap a rival to select them or tap an item."></canvas>
   <div class="orb-flat"></div><div class="orb-impact"></div><div class="orb-mix" role="status" hidden></div></div>
  <div class="orb-top"><div class="orb-seats"></div><div class="orb-hud">
   <div class="orb-counts"></div><div class="orb-read" aria-live="polite"></div>
   <label class="orb-view">View <select aria-label="Camera view"></select></label></div></div>
  <div class="orb-deck"><div class="orb-turn"></div><div class="orb-buttons"></div>
   <div class="orb-tip" role="status"></div><div class="orb-command"></div></div>`;
 const get=s=>root.querySelector(s);
 // Account for wrapped controls, touch safe areas and changes after a win.
 const footer=root.closest('.kr-dialog')?.querySelector('.kr-extras');
 const layout=new ResizeObserver(()=>{get('.orb-deck').style.bottom=(footer.offsetHeight+7)+'px'});
 if(footer)layout.observe(footer);
 const seat=id=>packet.room.players.find(p=>p.id===id);
 const name=id=>esc(seat(id)?.name||'Cube');
 const canMove=()=>!packet.room.orb.pending&&!remaining()&&!packet.spectator&&packet.room.phase==='pulse'&&packet.room.orb.actor===packet.you;
 const tip=t=>get('.orb-tip').textContent=t;
 function hover(i){
  if(!canMove())return;
  const tool=tools[packet.room.orb.items?.[i]];
  tip(tool?tool[1]:'');
 }
 function choose(id){
  if(!canMove()||id===packet.you||!alive(seat(id)))return;
  selected=id;draw();scene?.select(id);
  if(root.matches(':focus-within'))[...root.querySelectorAll('.orb-targets button')].find(el=>el.dataset.aim===id)?.focus({preventScroll:true});
 }
 function use(i){
  if(!canMove())return;
  const o=packet.room.orb,key=o.items?.[i],me=seat(packet.you);
  if(!key)return;
  if(key==='cuffs'&&o.usedCuffs)return tip('Already cuffed a rival this turn.');
  if(key==='amp'&&o.usedAmp)return tip('Already amplified this turn.');
  if(key==='cuffs'&&(!seat(selected)?.bot||seat(selected)?.bound))return tip('Select an unbound rival cube first.');
  if(key==='heal'&&!canRecover(me.hp,o.round))return tip(tools.heal[1]);
  if(key==='amp'&&o.amp)return tip('The core is already pink.');
  if(key==='scan'&&o.scan)return tip('Your private scan is already visible.');
  send('use',{slot:i,target:selected});
 }
 import('/orb-world.js').then(async mod=>{
  if(closed)return;
  const world=await mod.orbWorld(get('canvas'),{choose,use,hover});
  if(closed){world.destroy();return}
  scene=world;scene.update(packet,null,selected,view,dealRemaining());get('.orb-table').classList.add('loaded');
 }).catch(e=>{if(!closed){get('.orb-table').classList.add('flat');flatTable();console.warn('Orb table in fallback mode',e)}});
 root.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el)return;
  if(el.hasAttribute('data-aim'))choose(el.dataset.aim);
  if(el.hasAttribute('data-pad'))use(Number(el.dataset.pad));
  if(el.hasAttribute('data-pulse')&&canMove()){
   const target=el.dataset.pulse==='self'?packet.you:selected;
   if(!alive(seat(target)))return;
   const o=packet.room.orb;
   // Match the public wind-up only. Color, damage and any outcome still
   // arrive in a new authoritative event and play with the impact flash.
   const ms=windupMs('pulse',seat(packet.you),seat(target),o.amp,o.counts[0]+o.counts[1]);
   if(audio.press(target,ms))send('pulse',{target}).finally(audio.release);
  }
 });
 for(const type of ['pointerover','focusin'])root.addEventListener(type,e=>{
  const pad=e.target.closest('[data-pad]');
  if(pad)hover(Number(pad.dataset.pad));
 });
 for(const type of ['pointerout','focusout'])root.addEventListener(type,e=>{
  if(e.target.closest('[data-pad]'))tip('');
 });
 const picker=get('.orb-view select');
 picker.onchange=()=>{view=picker.value;scene?.setView(view);flatTable()};
 function flatTable(){
  if(!packet||!get('.orb-table').classList.contains('flat'))return;
  const {room:r}=packet,angles=seatAngles(r.players.length);
  const angle=angles[r.players.findIndex(p=>p.id===view)]||0;
  get('.orb-flat').innerHTML=r.players.map((p,i)=>{
   if(!alive(p))return '';
   const a=angles[i]-angle;
   return `<button data-aim="${esc(p.id)}" style="left:${50+36*Math.sin(a)}%;top:${50+37*Math.cos(a)}%" class="${p.id===selected&&canMove()?'aimed':''}"><img src="${esc(p.cube.icon)}" alt="">${esc(p.name)}${p.id===r.orb.actor?'<i></i>':''}</button>`;
  }).join('');
 }
 function reveal(o,ms){
  const mix=get('.orb-mix'),[red,yellow]=o.counts;
  mix.hidden=true;mix.replaceChildren();
  dealReady=performance.now()+ms;
  if(!ms)return;
  const samples=mixSamples(o.counts);
  mix.innerHTML=`<div class="orb-deal"><div class="orb-load">${gdText('Load '+o.cycle,'gold')}</div>
   <div class="orb-samples" aria-hidden="true">${samples.map(dot=>'<i class="'+dot.kind+'"></i>').join('')}</div>
   <div class="orb-totals"><span>${red} live</span><span>${yellow} blank</span></div>
   <div class="orb-mixing">${gdText('Shuffling')}</div></div>`;
  mix.style.setProperty('--mix-time',mixMs+'ms');
  mix.style.setProperty('--mix-offset',(ms-mixMs)+'ms');
  mix.hidden=false;
  if(reduced.matches)return;
  // % translations follow the actual icon width, including on rotation.
  mix.querySelectorAll('.orb-samples i').forEach((dot,i)=>{
   const path=[],frame=(offset,slot,lift=0,scale=1,opacity=1,easing='ease-in-out')=>path.push({
    offset,opacity,transform:`translate(${(slot-i)*132}%,${lift}%) scale(${scale})`,easing
   });
   frame(0,i,32,.64,0);frame(.12,i);frame(.31,i,0,1,1,'linear');
   let from=i;
   samples[i].steps.forEach((to,n)=>{
    // Opposite halves of an ellipse keep the two rings apart at every frame.
    const dir=to-from;
    if(dir)for(let k=1;k<8;k++){
     const angle=Math.PI*k/8,lift=dir*Math.sin(angle);
     frame(.31+(n+k/8)*.1,from+dir*(1-Math.cos(angle))/2,lift*59,1+lift*(dir>0?.04:.14),1,'linear');
    }
    frame(.31+(n+1)*.1,to,0,1,1,'linear');
    from=to;
   });
   frame(.745,from);frame(.865,from,16,.56,0);frame(1,from,16,.56,0);
   dot.animate(path,{duration:mixMs,delay:ms-mixMs,fill:'both'});
  });
 }
 function commands(you,o,active){
  const rivals=rivalsInOrder(packet.room.players,you);
  const chips=rivals.map(p=>`<button type="button" data-aim="${esc(p.id)}" aria-pressed="${p.id===selected}" aria-label="Target ${esc(p.name)}" ${active?'':'disabled'}>
    <img src="${esc(p.cube.icon)}" alt=""><span>${esc(p.name)}</span>${p.id===selected?'<i>✓</i>':''}</button>`).join('');
  const disabled=active?'':'disabled',power=o.amp?' ×2':'';
  return `<div class="orb-targets" role="group" aria-label="Choose a rival"><strong>${rivals.length>1?'Choose target':'Target'}</strong>${chips}</div>
    <div class="orb-actions"><button type="button" class="outline" data-pulse="self" ${disabled}>${gdText('Pulse self')}${power}</button>
    <button type="button" class="primary" data-pulse="rival" ${disabled}>${gdText('Pulse')} <span>${name(selected)}</span>${power}</button></div>`;
 }
 function draw(){
  const {room:r,you,spectator}=packet,o=r.orb,finished=r.phase==='finished';
  const myTurn=o.actor===you&&!spectator,me=seat(you),active=canMove();
  const wind=o.pending,loading=dealRemaining()>0;
  const last=o.log.at(-1),label=finished?'Match complete':wind?wind.action==='pulse'?'Charging…':tools[wind.action][0]:loading?'Loading':remaining()?'':myTurn?'Your turn':name(o.actor)+'’s turn';
  get('.orb-seats').innerHTML=r.players.map(p=>`<article class="card-tone-${p.style||0} ${p.id===o.actor&&!finished?'current':''} ${selected===p.id&&active?'aimed':''} ${!alive(p)?'lost':''} ${wind?.target===p.id?'charging':''}">
   ${profileCard(p,p.id===you)}${hearts(p.hp,o.round)}
   ${r.wager&&!spectator?`<small>${esc(p.stake?.title)}${p.away?' · Away':''} · ${p.leaves} focus losses</small>`:''}
   ${!alive(p)?'<b>'+gdText(p.out?'Left':'Out')+'</b>':p.bound?'<b>Cuffed</b>':''}
  </article>`).join('');
  colorPortraits(get('.orb-seats'),r.players);
  get('.orb-counts').innerHTML=`<b>${o.counts[0]} live</b><b>${o.counts[1]} blank</b><b>Stage ${o.round} · ${o.items?.filter(Boolean).length??0}/8</b>`;
  get('.orb-read').innerHTML=(o.scan?`<b class="${o.scan}">Only you · ${o.scan}</b>`:'')+(o.amp?'<b>Pink · 2×</b>':'');
  const message=wind?name(wind.actor)+(wind.target?' → '+name(wind.target):''):last?line(last,name):myTurn&&!remaining()?'Blank on self keeps your turn.':'';
  const turn=get('.orb-turn');
  turn.innerHTML=`<strong>${label}</strong> ${message}`;
  turn.classList.toggle('winding',!!wind);
  if(wind){
   const duration=wind.endsAt-wind.startedAt;
   turn.style.setProperty('--wind',duration+'ms');
   turn.style.setProperty('--elapsed',Math.min(0,wind.startedAt-packet.now)+'ms');
  }
  get('.orb-buttons').innerHTML=finished||spectator?'':o.items.map((k,i)=>itemButton(k,i,active,o,me)).join('');
  tip('');
  flatTable();
  get('.orb-command').innerHTML=finished?`<div class="orb-result">
   <strong>${gdText(r.winner?you===r.winner?'You win!':'Last cube standing':'Match void','gold')}</strong>
   <p>${r.winner?name(r.winner)+(r.keys?' · +'+r.keys+' Demon Key'+(r.keys===1?'':'s'):'')+(r.wager?' · Won the '+r.players.length+'-card pot':''):esc(r.reason)}</p>
   ${r.solo?button('replay','Play again',true):''} ${button(spectator?'close':'leave','Return to Fun')}</div>`:
   myTurn&&alive(me)?commands(you,o,active):'';
  for(const chip of root.querySelectorAll('.orb-targets button')){
   const player=seat(chip.dataset.aim);
   if(player?.cube)applyCubeFace(chip.querySelector('img'),player.cube);
  }
 }
 return {
  update(data){
   const prior=packet;
   packet=data;
   const r=data.room,o=r.orb;
   if(!prior||prior.room.code!==r.code){
    view=data.spectator?'overhead':data.you;
    picker.innerHTML=r.players.map(p=>`<option value="${esc(p.id)}">${p.id===data.you?'My seat':esc(p.name)}</option>`).join('')+'<option value="overhead">Overhead</option>';
    picker.value=view;cycle=0;lastSeq=undefined;
   }
   if(!alive(seat(selected))||selected===data.you)selected=rivalsInOrder(r.players,data.you)[0]?.id;
   const latest=lastSeq!=null&&o.seq>lastSeq?[...o.log].reverse().find(e=>e.action!=='skip'&&e.seq>lastSeq):null;
   const move=latest?.action==='scan'&&latest.actor!==data.you?null:latest;
   lastSeq=o.seq;
   const ms=r.phase==='finished'?0:Math.max(0,(o.readyAt||0)-data.now);
   ready=performance.now()+ms;
   clearTimeout(passTimer);
   if(cycle!==o.cycle||r.phase==='finished'){
    cycle=o.cycle;reveal(o,o.shuffling===false?0:ms);
   }
   if(ms)passTimer=setTimeout(()=>{
    if(!closed){ready=0;get('.orb-mix').hidden=true;draw()}
   },ms+16);
   if(o.pending&&prior?.room.turn!==r.turn&&data.now-o.pending.startedAt<500)audio.begin(o.pending,data.you);
   if(move){
    if(move.action==='pulse'){
     const hit=move.damage>0,lethal=hit&&!alive(seat(move.target));
     const flash=get('.orb-impact');
     flash.style.setProperty('--flare',hit?'#ff1533':'#ffd529');
     if(!reduced.matches){
      flash.getAnimations().forEach(a=>a.cancel());
      flash.animate([{opacity:0},{opacity:hit?.9:.52,offset:.10},{opacity:0}],{duration:850});
     }
     sound.playGame('portalBloop2',{level:.5,recordedOnly:true});
     if(lethal)sound.playGame('battleDeath',{level:.82,recordedOnly:true});
    }
    audio.impact(move);
   }
   scene?.update(data,move,selected,view,dealRemaining());draw();
   if(move?.action==='pulse'&&r.phase==='finished'&&!reduced.matches){
    get('.orb-result')?.animate([{visibility:'hidden',opacity:0,transform:'translateY(12px)'},{visibility:'visible',opacity:1,transform:'none'}],{duration:340,delay:840,fill:'backwards'});
   }
  },
  destroy(){closed=true;layout.disconnect();clearTimeout(passTimer);scene?.destroy();audio.destroy()}
 };
}
