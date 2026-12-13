import {audioPercent,onAudioLevels} from './audio-levels.js';
import {button,profileCard,colorPortraits,esc} from './krillion-ui.js';
import {gdText} from './gd-text.js';

const tools={
 scan:['Blue scan','See the next color privately. The charge stays in the core.'],
 amp:['Amplify','Fuse the black orb with the core. Your next red pulse deals 2 HP. Yellow spends the boost.'],
 drink:['Heliopolis','Discard and reveal one charge. Keep your turn.'],
 cuffs:['Cuffs','Select a rival first. That AI cube skips its next turn. Solo only.'],
 heal:['Recovery','Restore 1 HP. Works at 2 or 3 HP in stage 2.']
};
export const orbGuide=`<details class="kr-help"><summary>How to play &amp; rewards</summary>
 <p>Pick your own cube or a rival, then tap Pulse. Red costs the target 1 HP. Yellow is safe. A yellow on yourself gives you another turn. The timer plays for you if it runs out.</p>
 <p>Tap a pad to use it before your pulse. Start with no items. Draw two on the second load and four on every load from stage 3. You keep unused items, including duplicates, up to eight. Recovery shuts down in stage 3. After five loads, every charge is red.</p>
 ${Object.values(tools).map(([name,info])=>`<p><b>${name}</b> · ${info}</p>`).join('')}
 <p>Win 1 Demon Key solo or 2 with players, up to 5 a day. Only multiplayer rooms can wager cards. The last cube standing takes the pot.</p>
 <details><summary>Model credits</summary>
 <p>Optimized and recolored for GD Kingdom under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p>
 <p><a href="https://sketchfab.com/3d-models/geometry-dash-orbs-fecfc3e4e815408f832fc4029b56e894" target="_blank" rel="noopener">Geometry Dash Orbs by Khalfanel</a> ·
 <a href="https://sketchfab.com/3d-models/handcuffs-a208763e2eba4de4ace12977843313e4" target="_blank" rel="noopener">Handcuffs by polarb</a> ·
 <a href="https://sketchfab.com/3d-models/cigarette-low-poly-502485ef22814166b395211895036b5f" target="_blank" rel="noopener">Cigarette Low Poly by pixelAlp</a></p></details></details>`;

function effects(sound){
 const playing=new Set(),timers=[];
 const sync=()=>{for(const a of playing)a.volume=sound.enabled&&!document.hidden?audioPercent('sfx')*.0055:0};
 const stop=onAudioLevels(sync);
 document.addEventListener('visibilitychange',sync);
 function play(key,delay=0,pitch=1){
  timers.push(setTimeout(()=>{
   if(!sound.enabled||!audioPercent('sfx')||document.hidden)return;
   const a=new Audio('/orb/'+key+'.mp3');
   a.preservesPitch=false;a.playbackRate=pitch;
   playing.add(a);sync();a.onended=()=>playing.delete(a);
   a.play().catch(()=>playing.delete(a));
  },delay));
 }
 play('lights');
 return {
  event(e){
   if(e.action==='pulse'){
    play('lights');
    play(e.damage?e.amp?'overload':'charge'+(1+Math.floor(Math.random()*3)):'blank',280);
   }else if(e.action==='drink'){
    play('sip');play('glass',1050);
    if(e.burp)play('burp',1360,.8+Math.random()*.5);
   }else if(e.action==='heal'){play('inhale');play('exhale',900)}
   else if(e.action==='scan'||e.action==='amp')play(e.action==='scan'?'scan':'merge');
   else if(e.action==='cuffs')play('lights',0,1.27);
  },
  destroy(){stop();document.removeEventListener('visibilitychange',sync);timers.forEach(clearTimeout);for(const a of playing)a.pause();playing.clear()}
 };
}
const alive=p=>p&&!p.out&&p.hp>0;
const hearts=n=>`<span class="orb-hearts" aria-label="${n} of 4 HP">${[0,1,2,3].map(i=>`<img src="/orb/${i<n?'heart':'spent'}.png" alt="">`).join('')}</span>`;
const descriptions={scan:'scanned the core privately',amp:'charged a pink pulse',heal:'recovered 1 HP',skip:'skipped a turn'};
function line(e,name){
 const actor=name(e.actor),target=name(e.target);
 if(e.action==='pulse')return actor+' → '+target+' · '+(e.damage?'Red −'+e.damage+' HP':'Yellow · Safe'+(e.actor===e.target?' · Go again':''));
 if(e.action==='drink')return actor+' discarded '+e.color;
 if(e.action==='cuffs')return actor+' cuffed '+target;
 return actor+' '+descriptions[e.action];
}
export function mountOrb(root,{send,sound}){
 let packet,selected,scene,closed=false,lastSeq,locked=false,unlock;
 const audio=effects(sound);
 root.innerHTML=`<div class="orb-seats"></div>
  <div class="orb-table"><canvas aria-label="Orb table. Select a cube or an item."></canvas><div class="orb-counts"></div>
   <div class="orb-read" aria-live="polite"></div><div class="orb-turn"></div></div>
  <div class="orb-buttons"></div><div class="orb-tip" role="status"></div>
  <div class="orb-command"></div>`;
 const get=s=>root.querySelector(s);
 const seat=id=>packet.room.players.find(p=>p.id===id);
 const name=id=>esc(seat(id)?.name||'Cube');
 const canMove=()=>!locked&&!packet.spectator&&packet.room.phase==='pulse'&&packet.room.orb.actor===packet.you;
 const tip=t=>get('.orb-tip').textContent=t;
 function hover(i){
  const tool=tools[packet.room.orb.items?.[i]];
  if(tool)tip(tool[1]);
 }
 function choose(id){
  if(!canMove()||!alive(seat(id)))return;
  selected=id;draw();scene?.select(id);
 }
 function use(i){
  if(!canMove())return;
  const o=packet.room.orb,key=o.items?.[i],me=seat(packet.you);
  if(!key)return;
  if(key==='cuffs'&&(!seat(selected)?.bot||seat(selected)?.bound))return tip('Select an unbound rival cube first.');
  if(key==='heal'&&(me.hp<=1||me.hp>=4||o.round>=3))return tip(tools.heal[1]);
  if(key==='amp'&&o.amp)return tip('The core is already pink.');
  if(key==='scan'&&o.scan)return tip('Your private scan is already visible.');
  send('use',{slot:i,target:selected});
 }
 import('/orb-world.js').then(async mod=>{
  if(closed)return;
  const world=await mod.orbWorld(get('canvas'),{choose,use,hover});
  if(closed){world.destroy();return}
  scene=world;scene.update(packet,null,selected);get('.orb-table').classList.add('loaded');
 }).catch(e=>{if(!closed){get('.orb-table').classList.add('flat');console.warn('Orb table in fallback mode',e)}});
 root.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el)return;
  if(el.hasAttribute('data-aim'))choose(el.dataset.aim);
  if(el.hasAttribute('data-pad'))use(Number(el.dataset.pad));
  if(el.hasAttribute('data-pulse')&&canMove()&&alive(seat(selected)))send('pulse',{target:selected});
 });
 for(const type of ['pointerover','focusin'])root.addEventListener(type,e=>{
  const pad=e.target.closest('[data-pad]');
  if(pad)hover(Number(pad.dataset.pad));
 });
 function draw(){
  const {room:r,you,spectator}=packet,o=r.orb,finished=r.phase==='finished';
  const myTurn=o.actor===you&&!spectator,me=seat(you),active=canMove();
  const last=o.log.at(-1),label=finished?'Match complete':myTurn?'Your turn':name(o.actor)+'’s turn';
  get('.orb-seats').innerHTML=r.players.map(p=>`<article class="card-tone-${p.style||0} ${p.id===o.actor&&!finished?'current':''} ${selected===p.id&&active?'aimed':''} ${!alive(p)?'lost':''}">
   ${profileCard(p,p.id===you)}${hearts(p.hp)}
   ${r.wager&&!spectator?`<small>${esc(p.stake?.title)}${p.away?' · Away':''} · ${p.leaves} focus losses</small>`:''}
   ${!alive(p)?'<b>'+gdText(p.out?'Left':'Out')+'</b>':active?`<button data-aim="${esc(p.id)}" aria-pressed="${selected===p.id}" class="${selected===p.id?'primary':'outline'}">${gdText(selected===p.id?'Selected':p.id===you?'Self':'Target')}</button>`:p.bound?'<b>Cuffed</b>':''}
  </article>`).join('');
  colorPortraits(get('.orb-seats'),r.players);
  get('.orb-counts').innerHTML=`<b>${o.counts[0]} red</b><b>${o.counts[1]} yellow</b><b>Stage ${o.round} · ${o.items?.filter(Boolean).length??0}/8</b>`;
  get('.orb-read').innerHTML=(o.scan?`<b class="${o.scan}">Only you · ${o.scan}</b>`:'')+(o.amp?'<b>Pink · 2×</b>':'');
  get('.orb-turn').innerHTML=`<strong>${label}</strong> ${last?line(last,name):'Select a cube, then pulse.'}`;
  get('.orb-buttons').innerHTML=finished||spectator?'':o.items.map((k,i)=>!k?'':`<button data-pad="${i}" class="outline pad-${k}" ${!active||!k?'disabled':''} title="${tools[k]?.[1]||''}">${gdText(tools[k]?.[0]||'Used')}</button>`).join('');
  tip(finished?'':o.round===1?'Stage 1 · Count the charges. You’ll draw two items on the next load.':!alive(me)||spectator?'Watching the table':!myTurn?'Wait for your turn. Select a player card to open their profile.':'Use an item or pick a target. Yellow on yourself keeps the turn.');
  get('.orb-command').innerHTML=finished?`<div class="orb-result">
   <strong>${gdText(r.winner?you===r.winner?'You win!':'Last cube standing':'Match void','gold')}</strong>
   <p>${r.winner?name(r.winner)+(r.keys?' · +'+r.keys+' Demon Key'+(r.keys===1?'':'s'):'')+(r.wager?' · Won the '+r.players.length+'-card pot':''):esc(r.reason)}</p>
   ${r.solo?button('replay','Play again',true):''} ${button(spectator?'close':'leave','Return to Fun')}</div>`:
   active?`<button class="primary" data-pulse ${selected?'':'disabled'}>${gdText(o.amp?'Pulse ×2':'Pulse')} · ${selected===you?'Self':name(selected)}</button>`:'';
 }
 return {
  update(data){
   packet=data;
   const o=data.room.orb;
   if(!alive(seat(selected)))selected=data.room.players.find(p=>alive(p)&&p.id!==data.you)?.id||data.you;
   const latest=lastSeq!=null&&o.seq>lastSeq?[...o.log].reverse().find(e=>e.action!=='skip'&&e.seq>lastSeq):null;
   const move=latest?.action==='scan'&&latest.actor!==data.you?null:latest;
   lastSeq=o.seq;
   if(move){
    audio.event(move);locked=true;clearTimeout(unlock);
    unlock=setTimeout(()=>{locked=false;draw()},move.action==='drink'?1160:730);
   }
   scene?.update(data,move,selected);draw();
  },
  destroy(){closed=true;clearTimeout(unlock);scene?.destroy();audio.destroy()}
 };
}
