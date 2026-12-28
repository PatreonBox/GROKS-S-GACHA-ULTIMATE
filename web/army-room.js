import {gameCommand,gameRead} from './game-client.js';
import {ico} from './icons.js';
import {playableCard} from './card-frame.js';
import {libraryButton,openSongs} from './music-picker.js';
import {laneAudio} from './lane-audio.js';
import {gdText} from './gd-text.js';
import {armySeries,findArmySeries,seriesCleared,seriesKeyPlan,seriesStageGems,seriesFinaleReward,seriesUnlocked,startArmyBattle} from './army-trilogy.js';
import {difficulties,readCollection,pool} from './pack-engine.js';
import {battleNavigation} from './battle-navigation.js';
import {playerProgress} from './player-progression.js';
import {cardFace} from './card-print.js';
import {cardRarities,cardRarity} from './card-rarity.js';
import {armyPrint,armyPrintIndex} from './squad-print.js';
import {armyTrialSlots,armyStyles,startCash,nextArmyStage,canOrder,cashLimit,cashPerSecond,flowCost,laneCard,laneGroups,laneHz,laneOrder,laneTier,laneTimeout,laneUnlocked,makeLane,recoverLane,stepLane} from './lane-battle.js';
import {createLaneField} from './lane-field.js';
import {finishCount} from './card-copies.js';

const starter=unit=>unit.flow===1&&unit.cost<=startCash();
const finishOrder=['antimatter','holo','standard'];
const variantName={standard:'Standard',holo:'Holo',antimatter:'Antimatter'};
const slotId=c=>c.id+'/'+c.variant;
const packSlot=c=>[c.id,c.variant];
const rosterVariants=c=>finishOrder.filter(f=>finishCount(c,f)>0).map(variant=>({...c,variant,quantity:finishCount(c,variant)}));
const strength=u=>Math.sqrt(u.hp*u.attack*laneHz/u.period)*(1+u.reach/1700)*(1+u.speed/55);
const checkpoint=id=>'gdk-lane:'+id;
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const save=(key,value)=>{try{if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value))}catch{}};
const face=tier=>`<img class="lane-face" src="${cardFace(difficulties[tier])}" alt="${difficulties[tier]}">`;
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const cardKey='gdk-lane-deck-v1';
const complete=(wallet,s)=>[0,1,2].filter(i=>seriesCleared(wallet,s.key,i)).length;
const sprite=name=>'<img class="lane-icon" src="/army-art/'+name+'.png" alt="">';
const commandIcon={select:sprite('trilogy'),equip:'<img class="lane-icon" src="/assets/ui/my-cards-backpack.webp" alt="">',start:ico('battle'),retreat:ico('exit')};
const money=(kind,n)=>{
 const image=kind==='coins'?ico('coin'):kind==='gems'?'<img src="/assets/packs/gem.png" alt="">':ico('demonKey');
 const label=kind==='demonKeys'?'key':kind==='coins'?'coin':'gem';
 return `<span class="lane-money" data-currency="${kind}" aria-label="${n} ${label}${n===1?'':'s'}">${image}${gdText(String(n),kind==='coins'?'gold':'white')}</span>`;
};
const camera=(name,label,image)=>`<button type="button" data-lane="${name}" aria-label="${label}" title="${label}">${image}</button>`;
const button=(action,label,classes='')=>`<button type="button" class="lane-btn ${classes}" data-lane="${action}">${commandIcon[action]||''}${gdText(label)}</button>`;

export function createArmyRoom({root,sound,coverSource,enc,getWallet,applyWallet,rewards,onBattleChange}){
 const $=selector=>root.querySelector(selector);
 const audio=laneAudio(sound);
 let countdown=0,lastNumber=0;
 const seconds=c=>(c.cooldown/laneHz).toFixed(1)+' s';
 const unitLabel=c=>enc(c.name)+(c.kit?' · '+enc(traits(c).sub):'')+' · Lv '+c.level+' · '+c.style+' · '+c.hp+' HP · '+c.attack+' ATK · '+c.cost+' GD · Respawn '+seconds(c)+
  ' · Flow '+c.flow+(c.boost?' · Army bonus +'+c.boost.hp+'% HP, +'+c.boost.attack+'% ATK':'')+
  ' · '+(c.period/laneHz).toFixed(2)+' s per attack'+(c.kit?' · '+enc(c.kit.signatureName)+' ('+c.kit.cooldown+' s) · '+enc(c.kit.detail||''):'');
 const printed=unit=>'<div class="lane-portrait" style="--lane-emblem:url('+cardFace(difficulties[Math.min(10,unit.tier)])+')">'+playableCard(unit,coverSource,{eager:true,artSize:'arena'})+'</div>';
 const set=(el,label)=>{if(el.textContent!==label)el.textContent=label};
 const syncAudio=()=>{
  const el=at('audio');if(!el)return;
  el.innerHTML=ico(sound.enabled?'audioOn':'audioOff');el.setAttribute('aria-pressed',String(sound.enabled));
  el.title=sound.enabled?'Mute sound':'Enable sound';
  if(sound.enabled)audio.prepare();
 };
 const at=name=>$('[data-lane="'+name+'"]');
 const wallet=()=>getWallet()||{};
 let open=false,busy=false,run=null,lane=null,field,observer,frame,prev=0,remainder=0,revision=0;
 let series=armySeries[0],chapter=0,roster=[],equipped=[],deck=[],row=0,loaded=false,selectionLoaded=false;
 let group=1,page=0,results=[],lastStamp='',lastWrite=0,previous=null,withdrawn=false;
 const tierOrder=c=>{const index=difficulties.indexOf(c.row[6]);return index<0?difficulties.length:index};
 const alive=id=>(wallet().injuries?.[id]||0)<=Date.now();
 const locked=()=>busy||!!run||!!previous;
 const art=id=>`<img class="lane-art" src="${enc(coverSource(id))}" loading="lazy" alt="">`;
 root.addEventListener('error',e=>{
  if(e.target.matches?.('img.lane-art:not([data-fallback])')){
   e.target.dataset.fallback='true';e.target.src='/assets/player-cube.png';
  }
 },true);
 function say(s){if(open)$('.lane-feedback').textContent=s}
 function paint(){
  if(open)field?.draw(lane,series,lane?.towerLevel||wallet().kingdom?.towerLevel||1,chapter,remainder*laneHz/1000);
 }
 function build(){
  root.innerHTML=`<div class="lane-shell">
   ${battleNavigation('army',playerProgress(wallet().playerXp).level)}
   <div class="lane-title"><h2>${gdText('Army Mode')}</h2><span class="lane-heading"></span>${libraryButton}</div>
   <div class="lane-stage">
    <div class="lane-hud">
     <div class="lane-bank"><div>${ico('coin')}<strong class="lane-cash"></strong></div><span class="lane-meter"><i></i></span><small class="lane-rate"></small></div>
     <div class="lane-time"></div>
     <div class="lane-wave">${face(1)}<span class="lane-foes"></span></div>
    </div>
    <canvas tabindex="0" aria-label="Army battlefield. Drag left or right or use A and D to pan."></canvas>
    <div class="army-prints lane-prints" aria-hidden="true"></div>
    <canvas class="lane-effects" aria-hidden="true"></canvas>
    <div class="lane-countdown" hidden></div>
    <div class="lane-callout" hidden></div>
   </div>
   <div class="lane-health">
    <div><b></b><span><i></i></span></div>
    <nav class="lane-pan" aria-label="Camera and sound">
     ${camera('left','Look left',sprite('pan'))}
     ${camera('follow','Follow army',sprite('follow'))}
     ${camera('wide','Full map',sprite('map'))}
     ${camera('right','Look right',sprite('pan'))}
     ${camera('audio','Game sound','')}
    </nav>
    <div><b></b><span><i></i></span></div>
   </div>
   <div class="lane-tray">
    <button class="lane-income" type="button" data-lane="income">${sprite('bank')}<b></b><small></small><span></span></button>
    <div class="lane-slots"></div>
    <button class="lane-switch" type="button" data-lane="swap">${sprite('upgrade')}<b>${gdText('Row')}</b><small></small></button>
   </div>
   <div class="lane-actions">${button('select','Select trilogy','lane-violet')}${button('equip','Equip army')}${button('start','Start battle','lane-go')}${button('retreat','Retreat','lane-red')}${button('retry','Retry save','lane-go')}</div>
   <p class="lane-feedback" role="status"></p>
   <div class="lane-progress"><strong></strong><span></span></div>
   <div class="lane-path" hidden></div>
   <div class="lane-chapters"></div>
   <p class="lane-guide">Break the rival tower to win. Defeat the boss to start its return timer. Clear all three stages to finish a trilogy.</p>
   <dialog class="player-dialog lane-dialog" aria-label="Army setup">
    <div class="player-dialog-head"><h2></h2><button data-lane="close" aria-label="Close" class="lane-x">${ico('x')}</button></div>
    <div class="lane-dialog-body"></div>
   </dialog>
  </div>`;
  syncAudio();
  field=createLaneField($('canvas'),coverSource,paint);
  observer=new ResizeObserver(paint);observer.observe($('canvas'));
 }
 function choose(s,i){
  series=s;chapter=i??s.stages.findIndex((_,n)=>!seriesCleared(wallet(),s.key,n));
  if(chapter<0)chapter=2;
  save('gdk-lane-stage',[series.key,chapter]);
  field?.autopan(true);
 }
 function routeName(next){
  return next.series.challenge.order+'-'+(next.chapter+1)+' · '+enc(next.series.stages[next.chapter].name);
 }
 function guide(next,report=false){
  if(!next)return '<b>Every trilogy cleared!</b> You can replay any stage.';
  const {tier,series:target}=next;
  const text=target===series?'Next stage':'Next · '+difficulties[tier];
  const steps=target===series?'Press Next stage to continue.':
   'Open Select trilogy, pick '+enc(target.name===target.stages[next.chapter].name?'the highlighted trilogy':target.name)+', then press Start battle.';
  return face(tier)+'<div><b>'+text+'</b><span>'+routeName(next)+'</span>'+
   (report?'<span>'+steps+'</span>':'')+'</div>';
 }
 function stage(){
  if(!open)return;
  const part=series.stages[chapter],number=series.challenge.order;
  $('.lane-heading').innerHTML=face(part.tier)+`<b>${number}-${chapter+1} · ${enc(part.name)}</b> <small>Boss · ${difficulties[part.tier]}</small>`;
  $('.lane-wave img').src=cardFace(difficulties[part.tier]);
  $('.lane-wave img').alt=difficulties[part.tier];
  const count=complete(wallet(),series),g=laneGroups(wallet())[laneTier(series)-1];
  const path=$('.lane-path'),next=nextArmyStage(wallet(),series);
  path.hidden=!!run||!!previous||count===0;
  at('select').classList.toggle('lane-point',count===3&&!!next);
  at('start').classList.toggle('lane-point',count>0&&next?.series===series&&next.chapter===chapter);
  if(!path.hidden)path.innerHTML=guide(next)+(next?.series!==series&&next?button('continue-series','Show me','lane-go'):
   next&&next.chapter!==chapter?button('pick-stage','Select','lane-go'):'');
  $('.lane-progress strong').textContent=series.name+' · '+count+'/3 stages cleared';
  $('.lane-progress span').textContent=!g.open?'Locked':g.tier===10?g.complete+' Extreme trilogies cleared':g.complete>=g.needed?difficulties[g.tier+1]+' unlocked':
   `Clear ${g.needed-g.complete} more ${difficulties[g.tier]} ${g.needed-g.complete===1?'trilogy':'trilogies'} to unlock ${difficulties[g.tier+1]}`;
  const keyPlan=seriesKeyPlan(wallet(),series);
  $('.lane-chapters').innerHTML=series.stages.map((s,i)=>{
   const won=seriesCleared(wallet(),series.key,i),available=seriesUnlocked(wallet(),series.key,i);
   const keys=keyPlan.stages[i]+(i===2?keyPlan.finale:0);
   const gems=seriesStageGems(series,i)+(i===2?seriesFinaleReward(series).gems:0);
   const prize=(keys?money('demonKeys',keys):'')+(gems?money('gems',gems):'');
   return `<button data-stage-lane="${i}" aria-pressed="${chapter===i}" ${available&&!locked()?'':'disabled'}>${art(s.row[0])}<span><b>${number}-${i+1} · ${enc(s.name)}</b><small>${won?ico('check')+' Cleared':available?'Boss · '+prize:'Clear '+number+'-'+i+' first'}</small></span>${face(s.tier)}</button>`;
  }).join('');
  for(const key of ['select','equip','start'])at(key).hidden=!!run||!!previous;
  at('retreat').hidden=!previous&&lane?.status!=='fighting';
  at('retry').hidden=!lane||lane.status==='fighting'||busy;
  at('start').disabled=busy||!deck.length||!loaded||!laneUnlocked(wallet(),series,chapter);
  at('equip').disabled=!loaded||busy;
  at('select').disabled=busy;
  at('retreat').disabled=busy;
  $('.lane-shell').classList.toggle('lane-playing',!!lane);
  $('.lane-chapters').hidden=$('.lane-progress').hidden=$('.lane-guide').hidden=!!lane;
  slots();paint();
 }
 function slots(){
  const cards=lane?.deck||deck;
  $('.lane-slots').innerHTML=Array.from({length:5},(_,i)=>{
   const n=row*5+i,c=cards[n];
   if(!c)return `<button type="button" class="lane-slot lane-vacant" data-slot="${n}" ${locked()?'disabled':''}>${sprite('add')}Slot ${n+1}</button>`;
   const need=c.flow;
   const description=unitLabel(c);
   return `<button type="button" class="lane-slot" title="${description}" aria-label="${description}" data-slot="${n}">
    ${printed(c)}<span class="lane-price">${ico('coin')}${ico('clock')}<strong></strong></span>
    ${need>1?`<span class="lane-required">${ico('lock')}Flow ${need}</span>`:''}<i class="lane-ready"></i></button>`;
  }).join('');
  at('swap').classList.toggle('lower',!!row);
  at('swap').querySelector('small').textContent=row?'6 – 10':'1 – 5';
  at('swap').setAttribute('aria-label',row?'Show slots 1 to 5':'Show slots 6 to 10');
  lastStamp='';hud();
 }
 function hud(){
  if(!open)return;
  const version=lane?.version,flow=lane?.flow??1,cash=Math.floor(lane?.cash??startCash(version));
  const seconds=lane?.version>=5?Math.floor(lane.tick/laneHz):Math.ceil((laneTimeout-(lane?.tick||0))/laneHz),cap=cashLimit(flow,version);
  const stamp=[flow,cash,seconds,lane?.kills,lane?.tick,lane?.status,lane?.orders.length,!!countdown].join('-');
  if(stamp===lastStamp)return;
  lastStamp=stamp;
  set($('.lane-cash'),cash.toLocaleString()+' GD');
  $('.lane-meter i').style.transform='scaleX('+cash/cap+')';
  set($('.lane-rate'),`+${cashPerSecond(flow,version)} / s · Cap ${cap}`);
  set($('.lane-time'),lane?clock(seconds):'Preview');
  let foes='Stage '+(chapter+1);
  if(lane){
   if(lane.version<5)foes=lane.kills+' / '+lane.enemies.length;
   else if(lane.nextBoss===null)foes='Boss active';
   else foes='Boss '+clock(Math.max(0,Math.ceil((lane.nextBoss-lane.tick)/laneHz)));
  }
  set($('.lane-foes'),foes);
  const level=lane?.towerLevel||wallet().kingdom?.towerLevel||1;
  const homes=[1700+550*(level-1),740+220*laneTier(series)+225*chapter];
  root.querySelectorAll('.lane-health>div').forEach((el,i)=>{
   const t=lane?.towers[i]||{hp:homes[i],maxHp:homes[i]};
   set(el.querySelector('b'),(i?'Rival':`Tower Lv ${level}`)+' · '+t.hp+' HP');
   el.querySelector('i').style.transform='scaleX('+t.hp/t.maxHp+')';
  });
  const inc=at('income');
  set(inc.querySelector('b'),'Flow '+flow+'/7');
  set(inc.querySelector('small'),flow===7?'MAX':flowCost(flow,version)+' GD');
  const delay=lane?.version>=5?Math.max(0,Math.ceil((lane.flowReady-lane.tick)/laneHz)):0;
  inc.classList.toggle('waiting',delay>0&&flow<7);
  set(inc.querySelector('span'),flow===7?'Max income':delay?'Wait '+delay+' s':version!==3?'Cap → '+cashLimit(flow+1,version):'+'+cashPerSecond(flow+1,version)+' / s');
  if(inc.dataset.flow!==String(flow)||inc.dataset.version!==String(version)){
   inc.dataset.flow=String(flow);inc.dataset.version=String(version);
   inc.title=flow===7?'Maximum Flow':`Upgrade to +${cashPerSecond(flow+1,version)} GD/s · Cap ${cashLimit(flow+1,version)} GD`;
  }
  const blocked=!!countdown||!lane||!canOrder(lane,10);
  if(inc.disabled!==blocked)inc.disabled=blocked;
  root.querySelectorAll('[data-slot]').forEach(el=>{
   const i=+el.dataset.slot,card=(lane?.deck||deck)[i];
   const disabled=lane?!!countdown||!canOrder(lane,i):locked()||!loaded;
   if(el.disabled!==disabled)el.disabled=disabled;
   if(!card)return;
   const cd=lane?Math.max(0,lane.ready[i]-lane.tick):0;
   el.querySelector('.lane-ready').style.transform='scaleX('+(cd/card.cooldown)+')';
   const chip=el.querySelector('.lane-required');
   if(chip&&chip.hidden!==(card.flow<=flow))chip.hidden=card.flow<=flow;
   el.classList.toggle('cap-locked',card.flow>flow);
   el.classList.toggle('cooling',cd>0);
   set(el.querySelector('.lane-price strong'),cd?(Math.ceil(cd*10/laneHz)/10).toFixed(1)+' s':card.cost+' GD');
  });
 }
 function updateDeck(){
  const seen=new Map();
  deck=equipped.map(card=>{
   const key=slotId(card),i=seen.get(key)||0;
   seen.set(key,i+1);
   return laneCard({row:card.row,...armyPrint(card,wallet(),armyPrintIndex(card,card.variant,i))});
  });
 }
 async function refreshCollection(){
  if(!open||locked())return;
  const q=++revision;printCache.clear();
  try{
   const records=await readCollection(),trials=armyTrialSlots(records,wallet(),Date.now());
   const easy=trials.length?await pool('Easy'):[];
   if(q!==revision||!open||locked())return;
   roster=records.concat(trials.map(id=>easy.find(r=>r[0]===id)).filter(Boolean).map(row=>({id:row[0],row,copies:1,trial:true})));
   roster=roster.filter(c=>c.copies>0).sort((a,b)=>tierOrder(a)-tierOrder(b)||a.row[1].localeCompare(b.row[1]));
   roster=roster.flatMap(rosterVariants);
   const ids=selectionLoaded?equipped.map(packSlot):read(cardKey);
   equipped=[];
   if(Array.isArray(ids))for(const entry of ids.slice(0,10)){
    const [id,variant]=Array.isArray(entry)?entry:[entry];
    const c=roster.find(a=>a.id===id&&(!variant||variant===a.variant)&&equipped.filter(e=>slotId(e)===slotId(a)).length<a.quantity);
    if(c&&alive(id))equipped.push(c);
   }
   if(!equipped.length){
    const healthy=roster.filter(c=>alive(c.id)).sort((a,b)=>candidate(b).power-candidate(a).power);
    // Keep the first row usable during the climb to elite Flow levels.
    const opening=[];
    for(const flow of [1,2,3]){
     const index=healthy.findIndex(c=>candidate(c).unit.flow===flow);
     if(index>=0)opening.push(...healthy.splice(index,1));
    }
    healthy.unshift(...opening);
    equipped=healthy.slice(0,10);
   }
   loaded=selectionLoaded=true;updateDeck();stage();
   if(!deck.length)say('All cards are recovering. Try again after they heal.');
   else if(!deck.some(starter))say('No starter equipped. Choose a Flow 1 card to deploy immediately.');
   else if(!$('.lane-feedback').textContent)say((equipped.some(c=>c.trial)?'Using a trial starter. ':'')+'Tap a slot to change your army. Start battle to deploy cards and upgrade Flow.');
  }catch(error){if(open&&q===revision)say(error.message)}
 }
 function dialog(title,html,report=false){
  const d=$('dialog');d.classList.toggle('lane-report',report);
  if(title!=='Equip army')printCache.clear();
  d.classList.toggle('lane-win',report&&title==='Stage Clear');
  d.classList.toggle('lane-collection',title==='Equip army');
  d.setAttribute('aria-label',title);
  d.querySelector('h2').innerHTML=d.classList.contains('lane-win')?
   '<span class="lane-clear"><img src="/army-art/stage-clear.png" alt="Stage Clear!"></span>':gdText(title,report?'gold':'white');
  $('.lane-dialog-body').innerHTML=html;$('.lane-dialog-body').scrollTop=0;
  if(!d.open)d.showModal();
 }
 function listSeries(guided=false){
  const next=nextArmyStage(wallet(),series);
  if(guided&&next)group=next.tier;
  const groups=laneGroups(wallet()),g=groups[group-1];
  const earlier=groups.find(s=>s.complete<s.needed);
  dialog('Select trilogy',`<p>${guided&&next?'Choose the highlighted trilogy to continue.':'Destroy the rival tower. Clear all three stages to count a trilogy toward the next difficulty.'}</p>
   <div class="lane-tiers">${groups.map(a=>`<button data-group="${a.tier}" aria-pressed="${a.tier===group}">${face(a.tier)}<span>${difficulties[a.tier]}<small>${a.open?a.complete+' / '+a.list.length:'Locked'}</small></span></button>`).join('')}</div>
   <p class="lane-hint">${!g.open?`${difficulties[earlier.tier]} · ${earlier.complete} of ${earlier.needed} required trilogies complete. Reach 30% to unlock ${difficulties[earlier.tier+1]}.`:
    group===10?'Last difficulty · '+g.complete+' cleared':`Clear ${g.needed} of ${g.list.length} trilogies (30%) to unlock ${difficulties[group+1]}. ${g.complete} cleared.`}</p>
   <div class="lane-series-list">${g.list.map(s=>`<button data-series="${s.challenge.order-1}" ${g.open?'':'disabled'} aria-pressed="${s===series}">${art(s.stages[2].row[0])}<span><b>${s.challenge.order}. ${enc(s.name)}</b><small>${complete(wallet(),s)} / 3 cleared</small></span></button>`).join('')}</div>`);
  seriesSearch(g);
  if(!next)return;
  $('[data-group="'+next.tier+'"]').classList.add('lane-point');
  if(group!==next.tier)return;
  const destination=$('[data-series="'+(next.series.challenge.order-1)+'"]');
  destination.classList.add('lane-point');
  destination.querySelector('small').innerHTML='Next · Stage '+next.series.challenge.order+'-'+(next.chapter+1);
  if(guided){
   $('.lane-hint').innerHTML='Select '+enc(next.series.name)+', then press Start battle.';
   destination.focus({preventScroll:true});
   destination.scrollIntoView({block:'nearest',behavior:'instant'});
  }
 }
// Each subclass describes the basic attack that actually fires in the lane.
// Signatures add secondary effects. A native signature replaces the usual school.
const schools={
 shatter:['Sunderer','Break','Shatters shields and hits shielded rivals harder.','#ffb06f','M14 2 4 13h7l-2 9 11-13h-8z'],
 lance:['Lancer','Exploit','Deals extra damage on a marked target. Pair with a Scout.','#7ee4ff','M3 21 14 10M10 7l11-4-4 11-3-4zM4 12l8 8'],
 siphon:['Field Medic','Heal','Converts damage into care for a wounded ally.','#ff9bbb','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
 chain:['Arclight','Splash','Lightning jumps to a second enemy.','#ffe771','M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 8v6l12-4v6'],
 ward:['Bulwark','Shield','Protects a hurt ally with a barrier.','#87ffd3','M12 2 3 5v6q0 6 9 11 9-5 9-11V5zM12 6v11'],
 rupture:['Scout','Mark','Marks an enemy to amplify the next direct hit.','#ff9286','M12 4a8 8 0 1 0 .01 0M12 1v6M12 17v6M1 12h6M17 12h6'],
 surge:['Vanguard','Opening hit','Deals more damage against enemies above 70% HP.','#92d8ff','M3 13l9-9 9 9M3 21l9-9 9 9'],
 vortex:['Hexer','Weaken','Weakens its target for the next attack.','#dfadff','M12 2 2 9l10 13L22 9zM2 9h20M7 5l5 4 5-4']
};
const glyph=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round"><path d="'+schools[k][4]+'"/></svg>';
const special={heal:'Heal',mend:'Heal',drain:'Drain',shield:'Shield',evade:'Dodge',fury:'ATK up',haste:'Recharge',stagger:'Stagger',purge:'Cleanse',mark:'Mark',weak:'Weaken',strip:'Break',steal:'Steal',lock:'Seal',charge:'Recharge'};
const riders={expose:['Mark'],watch:['Mark'],hive:['Weaken','Shield'],repair:['Heal'],blood:['Heal'],checkpoint:['Heal','Recharge'],barrier:['Shield'],ricochet:['Splash'],tidal:['Splash'],collapse:['Splash'],undertow:['Splash'],bloom:['Splash'],harvest:['Heal'],rings:['Multi-hit'],flurry:['Multi-hit'],refund:['Recharge'],key:['Recharge'],encore:['Recharge','Finisher'],green:['Pierce'],finisher:['Finisher']};
const traits=unit=>{
 const {basic,signature,native,rider}=unit.kit||{};
 const fx=new Set([schools[basic]?.[1]]);
 if(native&&!native.legacy){
  if(native.pierce)fx.add('Pierce');
  for(const [kind,target] of native.effects||[])fx.add(kind==='hit'?(['target','same','primary'].includes(target)?'Multi-hit':'Splash'):special[kind]);
  if(rider==='green')fx.add('Pierce');
  if(['finisher','encore'].includes(rider))fx.add('Finisher');
 }else{
  fx.add(schools[signature]?.[1]);
  for(const f of riders[rider]||[])fx.add(f);
 }
 fx.delete(undefined);
 return {sub:schools[basic]?.[0]||unit.role,effects:[...fx]};
};
const clean=v=>String(v).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const blanks=()=>({finish:[],sub:[],rarity:[],tier:[],style:[],role:[],effects:[],flow:[],ready:false,all:false,gap:false});
let filters=blanks();
function matching(f){
 const {query,stock}=Object.fromEntries(new FormData($('.lane-filters')));
 const words=clean(query).split(/\s+/).filter(Boolean);
 const taken=new Set(deck.map(c=>traits(c).sub));
 return roster.filter(c=>{
  if(f.tier.length&&!f.tier.includes(c.row[6]))return false;
  if(f.rarity.length&&!f.rarity.includes(cardRarity(c).label))return false;
  if(stock==='Main list'&&!(c.row[6]==='Extreme Demon'&&c.row[10]>0&&c.row[10]<=75))return false;
  if(!stock&&!words.length&&!f.ready&&!f.gap&&!['sub','effects','flow','role','style','finish'].some(k=>f[k].length))return true;
  const {unit,sub,used,text,effects}=candidate(c);
  if((f.ready||stock==='Available')&&(!alive(c.id)||used>=c.quantity))return false;
  if(stock==='Equipped'&&!used)return false;
  if(stock==='Starters'&&!starter(unit))return false;
  if((stock==='Holo'||stock==='Antimatter')&&unit.finish!==stock.toLowerCase())return false;
  if(f.finish.length&&!f.finish.includes(variantName[c.variant]))return false;
  if(f.gap&&taken.has(sub))return false;
  if(f.style.length&&!f.style.includes(unit.style)||f.role.length&&!f.role.includes(unit.role)||f.sub.length&&!f.sub.includes(sub))return false;
  if(f.flow.length&&!f.flow.includes(unit.flow===1?'1':unit.flow<5?'2–4':'5+'))return false;
  if(f.effects.length&&!f.effects[f.all?'every':'some'](fx=>effects.includes(fx)))return false;
  return words.every(word=>text.includes(word));
 });
}
function openFilters(){
 const base=$('dialog'),panel=document.createElement('dialog');
 const draft=structuredClone(filters);
 const list=roster.map(candidate);
 const sets=[['sub','Style',Object.values(armyStyles).map(s=>s[0])],['finish','Variant',['Standard','Holo','Antimatter']],['style','Range',['Melee','Ranged']],['role','Role',[...new Set(list.map(v=>v.unit.role).filter(Boolean))].sort()],['flow','Flow',['1','2–4','5+']],['effects','Effects',[...new Set(list.flatMap(v=>v.effects))].sort()],['tier','Difficulty',[...new Set(roster.map(c=>c.row[6]))].sort((a,b)=>difficulties.indexOf(a)-difficulties.indexOf(b))],['rarity','Rarity',cardRarities.filter(r=>list.some(c=>c.rarity===r.label)).map(r=>r.label)]];
 const subkey=v=>Object.keys(schools).find(k=>schools[k][0]===v);
 panel.className='af-modal';
 panel.setAttribute('aria-label','Army filters');
 panel.innerHTML='<header><h2>'+gdText('Filter army','gold')+'</h2><button data-af="cancel" aria-label="Close filters">'+ico('x')+'</button></header>'+
 '<div class="af-scroll"><p data-hint>Pick several in a row to match any. Each new row narrows the results.</p>'+
 sets.filter(s=>s[2].length).map(([k,label,opts])=>'<section data-row="'+k+'"><h3>'+label+(k==='effects'?'<button data-af="all"></button>':'')+'</h3><div>'+opts.map((v,i)=>{
 const id=k==='sub'&&subkey(v),hue=id?schools[id][3]:cardRarities.find(r=>r.label===v)?.color||'#d0edff';
 return '<button type="button" style="--hue:'+hue+'" data-key="'+k+'" data-idx="'+i+'" title="'+enc(id?schools[id][2]+' '+armyStyles[id][1]:v)+'">'+(id?glyph(id):'')+'<span>'+enc(v)+'</span></button>'
 }).join('')+'</div></section>').join('')+'</div>'+
 '<footer><div><button data-af="ready">Usable</button><button data-af="gap" title="Show subclasses missing from your current deck">Fill gaps</button></div><button data-af="apply"></button><button data-af="clear">Clear</button></footer>';
 document.body.append(panel);
 const close=()=>panel.close();
 base.addEventListener('close',close,{once:true});
 panel.onclose=()=>{base.removeEventListener('close',close);panel.remove()};
 const get=b=>sets.find(s=>s[0]===b.dataset.key)[2][+b.dataset.idx];
 function paint(){
  for(const b of panel.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',draft[b.dataset.key].includes(get(b)));
  for(const k of ['all','ready','gap'])panel.querySelector('[data-af='+k+']').setAttribute('aria-pressed',draft[k]);
  panel.querySelector('[data-af=all]').textContent=draft.all?'Match all':'Match any';
  const n=matching(draft).length;panel.querySelector('[data-af=apply]').textContent='Show '+n+' card'+(n===1?'':'s');
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {af,key}=b.dataset;
  let hint='Pick several in a row to match any. Each new row narrows the results.';
  if(af==='cancel')return close();
  if(af==='apply'){filters=draft;filterCards();return close()}
  if(af==='clear')Object.assign(draft,blanks());
  if(['all','ready','gap'].includes(af))draft[af]=!draft[af];
  if(af==='gap'&&draft.gap)hint='Only subclasses missing from your deck will appear.';
  if(af==='ready'&&draft.ready)hint='Only healthy cards with a spare copy will appear.';
  if(af==='all')hint=draft.all?'Each card must have all selected effects.':'A card needs just one of the selected effects.';
  if(key){
   const v=get(b),opts=draft[key],i=opts.indexOf(v);
   if(i===-1)opts.push(v);else opts.splice(i,1);
   if(key==='sub')hint=v+' · '+armyStyles[subkey(v)][1]+'. '+schools[subkey(v)][2];
  }
  panel.querySelector('[data-hint]').textContent=hint;paint();
 };
 paint();panel.showModal();
}
function seriesSearch(g){
 const bar=document.createElement('div');bar.className='af-find';
 bar.innerHTML='<input type="search" maxlength="80" aria-label="Search every trilogy" placeholder="Find a trilogy, level, creator or ID"><select aria-label="Trilogy progress"><option>All stages</option><option>Unlocked</option><option>Unfinished</option><option>Cleared</option></select><span role="status"></span>';
 const list=$('.lane-series-list'),initial=list.innerHTML,groups=laneGroups(wallet());
 list.before(bar);
 function find(){
  const words=clean(bar.querySelector('input').value).split(/\s+/).filter(Boolean),filter=bar.querySelector('select').selectedIndex;
  const rows=(words.length?groups:[g]).flatMap(group=>group.list.map(s=>({group,s}))).filter(({group,s})=>{
   const n=complete(wallet(),s);
   if(filter===1&&!group.open||filter===2&&(!group.open||n===3)||filter===3&&n!==3)return false;
   const index=clean([s.challenge.order,s.name,...s.stages.flatMap(st=>[st.name,...st.row.slice(0,3),st.ability?.name])].join(' '));
   return words.every(w=>index.includes(w))
  });
  bar.querySelector('span').textContent=rows.length+' found';
  list.innerHTML=!words.length&&!filter?initial:rows.map(({group,s})=>'<button data-series="'+(s.challenge.order-1)+'" '+(group.open?'':'disabled')+' aria-pressed="'+(s===series)+'">'+art(s.stages[2].row[0])+'<span><b>'+s.challenge.order+'. '+enc(s.name)+'</b><small>'+enc(difficulties[group.tier])+' · '+(group.open?complete(wallet(),s)+' / 3 cleared':'Locked')+'</small></span></button>').join('')||'<p>No matching trilogies.</p>';
 }
 bar.querySelector('input').oninput=bar.querySelector('select').onchange=find;
}

 const printCache=new Map();
 function candidate(c){
  const used=equipped.filter(e=>slotId(e)===slotId(c)).length;
  let item=printCache.get(c);
  if(item?.used!==used){
   const unit=laneCard({row:c.row,...armyPrint(c,wallet(),armyPrintIndex(c,c.variant,Math.min(used,c.quantity-1)))});
   const rarity=cardRarity(c).label;
   const {sub,effects}=traits(unit);
   const text=clean([c.id,c.row[1],c.row[2],c.row[6],rarity,unit.role,unit.style,unit.kit.basicName,unit.kit.signatureName,unit.kit.basic,unit.finish,sub,...effects].join(' '));
   item={used,unit,rarity,text,sub,effects,power:strength(unit)};
   printCache.set(c,item);
  }
  return item;
 }
 function equip(){
  printCache.clear();
  const select=(name,label,list)=>`<select aria-label="${label}" name="${name}"><option value="">${label}</option>${list.map(v=>`<option>${enc(v)}</option>`).join('')}</select>`;
  filters=blanks();
  dialog('Equip army',`<div class="lane-deck"></div><p class="lane-plan"></p>
    <form class="lane-filters" role="search">
     <input type="search" name="query" placeholder="Card, creator, ID, style or skill" aria-label="Search your collection" maxlength="80">
     <button class="lane-btn" type="button" data-lane="traits"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18M7 4v4M17 10v4M10 16v4"/></svg><span>Filters</span></button>
     ${select('stock','Stock',['Available','Equipped','Starters','Main list','Holo','Antimatter'])}
     ${select('sort','Best first',['GD cost','Level','Attack','HP','Fastest SPA','Respawn','Name','List rank'])}
     ${button('reset-filters','Reset')}
    </form>
    <div class="lane-roster"></div><div class="lane-pages">${button('prev','Prev')}<span></span>${button('next','Next')}${button('close','Done','lane-go')}</div>`);
  $('.lane-filters').onsubmit=e=>e.preventDefault();
  filterCards();
 }
 function filterCards(reset=true){
  const sort=$('.lane-filters [name=sort]').value;
  const total=Object.values(filters).reduce((x,v)=>x+(Array.isArray(v)?v.length:0),0)+Number(filters.ready)+Number(filters.gap);
  const label=$('[data-lane=traits]');
  label.setAttribute('aria-pressed',String(total>0));label.querySelector('span').textContent=total?'Filters ('+total+')':'Filters';
  results=matching(filters);
  if(!sort)results.sort((a,b)=>candidate(b).power-candidate(a).power||a.row[1].localeCompare(b.row[1]));
  else{
   const by={'GD cost':u=>u.cost,Level:u=>-u.level,Attack:u=>-u.attack,HP:u=>-u.hp,'Fastest SPA':u=>u.period,
    Respawn:u=>u.cooldown,'List rank':u=>Number(u.row[10])||Infinity}[sort];
   results.sort((a,b)=>(by?by(candidate(a).unit)-by(candidate(b).unit):0)||a.row[1].localeCompare(b.row[1]));
  }
  page=reset?0:Math.max(0,Math.min(page,Math.ceil(results.length/12)-1));
  showCards();
 }
 function showCards(){
  const price=c=>`<span class="lane-pair"><b>${ico('coin')}${c.cost}</b><span>${ico('clock')}${seconds(c)}</span></span>`;
  $('.lane-plan').textContent=deck.length+' / 10 equipped · '+results.length+' matches'+(deck.some(starter)?'':' · Bring a Flow 1 starter');
  $('.lane-deck').innerHTML=Array.from({length:10},(_,i)=>{
   const c=deck[i];
   if(!c)return `<span>${i+1}</span>`;
   return `<button type="button" data-finish="${c.finish}" data-drop="${i}" title="Remove ${unitLabel(c)}" aria-label="Remove ${unitLabel(c)}">
    <span class="lane-thumb">${art(c.id)}<b>${i+1} ×</b></span><strong>${enc(c.name)}</strong>
    <span>${c.finish==='standard'?'Lv '+c.level:variantName[c.finish]} · ${enc(traits(c).sub)}</span>${price(c)}</button>`;
  }).join('');
  $('.lane-roster').innerHTML=results.slice(page*12,page*12+12).map((c,i)=>{
   const {unit,used,sub,effects}=candidate(c),school=schools[unit.kit.basic];
   const swap=equipped.length===10&&equipped.some(e=>e.id===c.id&&e.variant!==c.variant);
   const available=alive(c.id)&&used<c.quantity&&(equipped.length<10||swap);
   return `<button type="button" data-add="${page*12+i}" data-variant="${c.variant}" data-strength="${strength(unit).toFixed(3)}" title="${variantName[c.variant]} · ${unitLabel(unit)} · ${enc(unit.stylePerk||'')} · ${enc(effects.join(' + '))}" ${available?'':'disabled'}>${printed(unit)}
    <span class="lane-stock">${price(unit)}
     ${school?`<small class="af-class" style="--hue:${school[3]}">${glyph(unit.kit.basic)} ${enc(sub)}</small>`:''}
     <small>Flow ${unit.flow} · ${unit.style} · ${(unit.period/laneHz).toFixed(2)} SPA</small>
     ${unit.boost?`<small class="lane-boost">+${unit.boost.hp}% HP · +${unit.boost.attack}% ATK included</small>`:''}
     <small class="lane-skill">${enc(unit.kit.signatureName)} · ${unit.kit.cooldown}s</small>
     <small>${alive(c.id)?(c.trial?'Trial · ':swap&&available?'Swap · ':used+'/'+c.quantity+' · ')+variantName[c.variant]:'Recovering'}</small></span></button>`;
  }).join('')||'<p>No matching cards.</p>';
  $('.lane-pages>span').textContent=(page+1)+' / '+Math.max(1,Math.ceil(results.length/12));
  at('prev').disabled=!page;at('next').disabled=page*12+12>=results.length;
 }
 function checkpointNow(){
  if(lane&&run)save(checkpoint(run.id),{tick:lane.tick,orders:lane.orders,withdrawn});
 }
 function countdownFrame(now){
  const number=Math.min(3,Math.ceil((countdown-now)/780));
  if(number===lastNumber)return;
  const el=$('.lane-countdown');
  if(number>0){
   el.hidden=false;el.innerHTML=gdText(String(number),'gold');audio.count(number);lastNumber=number;
  }else{
   countdown=lastNumber=0;el.hidden=true;prev=0;hud();sound.playGameStart({level:.56});
  }
 }
 function tick(now){
  if(!open||!lane||lane.status!=='fighting')return;
  if(countdown){
   countdownFrame(now);
   if(countdown){frame=requestAnimationFrame(tick);return}
  }
  if(prev)remainder+=Math.min(250,now-prev);
  prev=now;
  let changed=false;
  while(remainder>=1000/laneHz&&lane.status==='fighting'){
   remainder-=1000/laneHz;
   const next=lane.next;
   field.snapshot();stepLane(lane,true);audio.tick(lane);changed=true;
   if(lane.lastBoss===lane.tick||lane.next!==next&&lane.next===lane.enemies.length){
    const el=$('.lane-callout');
    el.dataset.end=String(lane.tick+48);el.hidden=false;el.innerHTML=gdText('Boss wave','gold')+' '+enc(lane.enemies.at(-1).name);
   }
   const signature=lane.effects.find(f=>f.at===lane.tick&&f.signature&&
    (f.boss||f.scene||f.visual));
   if(signature){
    const el=$('.lane-callout');
    el.hidden=false;el.innerHTML=gdText(signature.signature,'gold');
    el.dataset.end=String(lane.tick+30);
   }
   const callout=$('.lane-callout');
   if(lane.tick===Number(callout.dataset.end))callout.hidden=true;
  }
  if(changed)hud();
  paint();
  if(now-lastWrite>1500){checkpointNow();lastWrite=now}
  if(lane.status!=='fighting'){
   if(!lane.effects.length){finish();return}
   // Let the last strike land before replacing the field. No extra orders
   // or simulation frames are included in the server replay.
   checkpointNow();at('retreat').disabled=true;$('dialog').close();
   let heard=0;
   function settle(time){
    if(!open||!lane||busy)return;
    remainder=time-now;
    const elapsed=Math.floor(remainder*laneHz/1000);
    while(heard<Math.min(7,elapsed))audio.tick(lane,lane.tick+(++heard));
    paint();
    if(remainder>=730)finish();
    else frame=requestAnimationFrame(settle);
   }
   frame=requestAnimationFrame(settle);return;
  }
  frame=requestAnimationFrame(tick);
 }
 function start(runData,fresh=false){
  const current=findArmySeries(runData.seriesKey);
  if(!current||!runData.laneVersion){
   previous=runData;busy=false;stage();say('Your previous Army battle is still active. Retreat to switch to tower battles.');return;
  }
  run=runData;series=current;chapter=run.chapter;row=0;
  const saved=read(checkpoint(run.id));
  withdrawn=false;
  try{
   if(saved&&saved.tick*1000/laneHz<=Date.now()-run.started+5000){
    lane=recoverLane(run,saved.orders,saved.tick);
    if(saved.withdrawn){withdrawn=true;lane.status='retreated'}
   }else lane=makeLane(run);
  }catch{lane=makeLane(run)}
  if(lane.deck.slice(0,5).every(c=>c.flow>lane.flow)&&lane.deck.slice(5).some(c=>c.flow<=lane.flow))row=1;
  busy=false;prev=remainder=0;
  field.prepare();audio.begin(lane);lastNumber=0;countdown=fresh?performance.now()+2340:0;
  $('.lane-countdown').hidden=$('.lane-callout').hidden=true;
  onBattleChange?.();stage();field?.autopan(false);
  // Wait for battle routing to hide the navigation before aligning the HUD.
  requestAnimationFrame(()=>{
   if(open&&run===runData&&lane?.status==='fighting')$('.lane-stage')?.scrollIntoView({block:'start',behavior:'instant'});
  });
  const minFlow=Math.min(...lane.deck.map(c=>c.flow));
  say(minFlow>1?'Your first card needs Flow '+minFlow+'. Upgrade Flow on the left to increase your GD cap.':'Tap a card or press 1–5 to deploy. Upgrade Flow for more income and a higher cap. Break the rival tower to win.');
  if(lane.status!=='fighting')finish();
  else frame=requestAnimationFrame(tick);
 }
 async function launch(confirmed=false){
  if(locked()||!equipped.length||!laneUnlocked(wallet(),series,chapter))return;
  if(!deck.some(starter)&&!confirmed){
   const need=Math.min(...deck.map(c=>c.flow));
   dialog('No starter',`<p>Your first card needs Flow ${need}. Pick a starter to defend while you upgrade the bank.</p>
    <div class="lane-actions">${button('starters','Find starter','lane-go')}${button('play-anyway','Start anyway')}</div>`);
   return;
  }
  audio.prepare();busy=true;stage();say('Preparing the rival wave…');onBattleChange?.();
  try{
   const {wallet:w,result}=await startArmyBattle({map:series.map,tier:series.stages[chapter].tier,chapter,seriesKey:series.key,ids:equipped.map(c=>c.id),finishes:equipped.map(c=>c.variant)});
   start(result,true);applyWallet(w);
  }catch(e){busy=false;stage();say(e.message);onBattleChange?.()}
 }
 async function finish(){
  if(busy||(!run&&!previous))return;
  cancelAnimationFrame(frame);checkpointNow();audio.dispose();
  const id=(run||previous).id;
  $('dialog')?.close();
  countdown=0;$('.lane-countdown').hidden=$('.lane-callout').hidden=true;
  busy=true;stage();say('Verifying the battle…');
  let receipt;
  try{
   receipt=await gameCommand('army.finish',{id,frames:lane?.tick??0,orders:lane?.orders??[],withdrawn:withdrawn||!!previous});
  }catch(e){
   busy=false;stage();say(e.message+' Retry to save the result.');
   const el=$('.lane-callout');el.hidden=false;el.textContent=e.message+' Retry to save the result.';return;
  }
  const {wallet:w,result}=receipt,won=result.status==='won',closed=withdrawn||previous;
  const title=closed?'Retreated':won?'Stage Clear':result.status==='draw'?'Time up':'Tower lost';
  const step=chapter,part=series.stages[step],time=clock(Math.floor((lane?.tick||0)/laneHz));
  const currency=['coins','gems','demonKeys'].filter(k=>result[k]>0);
  // Currency sounds come from the server receipt. Reserve just the visual flights.
  const tickets=currency.map(k=>[k,rewards.reserve(k,result[k])]);
  save(checkpoint(id),null);
  lane=run=previous=null;withdrawn=busy=false;
  applyWallet(w);
  if(won&&chapter<2)choose(series,chapter+1);
  else field?.autopan(true);
  stage();say(closed?'Retreated. Your surviving cards are ready for another battle.':won?'':title);
  audio.result(closed?'retreated':result.status);
  onBattleChange?.();
  if(open&&(!closed||currency.length)){
   const destination=won?nextArmyStage(w,series):null;
   const next=won&&step<2?'Next stage':won&&destination?'Show me':won?'Select trilogy':'Try again';
   const action=won&&step===2?'continue-series':'continue-battle';
   dialog(title,`<div class="lane-summary">
    <header>${face(part.tier)}<strong>${series.challenge.order}-${step+1} · ${enc(part.name)}</strong></header>
    <div class="lane-medals">${series.stages.map((s,i)=>`<span class="${seriesCleared(w,series.key,i)?'earned':''}">${ico('star')}<b>${series.challenge.order}-${i+1}</b></span>`).join('')}</div>
    <div>${result.totalDefeated??result.defeated} rivals defeated · ${time}</div>
    <div class="lane-loot">${currency.map(k=>money(k,result[k])).join('')}${result.playerXpEarned?'<strong>+'+result.playerXpEarned+' XP</strong>':''}${!currency.length&&!result.playerXpEarned?'Defeat a rival to earn rewards.':''}</div>
    <small>${won?result.first?'First clear bonus included':'Stage replay · First clear bonus already claimed':'Try a low-cost defender while you upgrade Flow.'}</small>
    ${won&&step===2?'<div class="lane-next-title">'+gdText('Trilogy complete!','gold')+'</div><div class="lane-path">'+guide(destination,true)+'</div>':
     won?'<div class="lane-path">'+guide({series,chapter:step+1,tier:laneTier(series)})+'</div>':''}
    <div class="lane-actions">${button('close','Back')}${button(action,next,'lane-go')}</div></div>`,true);
  }
  for(const [kind,ticket] of tickets){
   const origin=open?$('.lane-loot [data-currency="'+kind+'"]'):null;
   const onLand=kind==='gems'?()=>{if(open&&!run)sound.playGame('gdShards',{level:.52})}:undefined;
   rewards.launch(ticket,origin,{front:true,onLand});
  }
  refreshCollection();
 }
 async function restore(){
  if(locked())return;
  busy=true;stage();say('Restoring battle…');
  try{
   const active=await gameRead('army-run');
   if(active){start(active);return}
   applyWallet(await gameRead('wallet'));busy=false;stage();refreshCollection();
  }catch(e){busy=false;say(e.message+' Reload to resume.')}
 }
 function keepHudVisible(){
  // Keyboard focus and small scroll adjustments can move the top edge offscreen.
  // Only realign when the entire play area and the controls still fit together.
  const stage=$('.lane-stage'),top=stage.getBoundingClientRect().top;
  if(top<0&&$('.lane-tray').getBoundingClientRect().bottom-top+8<=window.innerHeight)
   stage.scrollIntoView({block:'start',behavior:'instant'});
 }
 function order(i){
  if(!lane||busy||countdown||!laneOrder(lane,i))return;
  keepHudVisible();checkpointNow();hud();paint();audio.command(lane,i);
  if(i===10){
   const unlocked=lane.deck.filter(c=>c.flow===lane.flow).map(c=>c.name);
   say(unlocked.length?'Flow '+lane.flow+' · Now available once funded — '+unlocked.join(', '):'Flow '+lane.flow+' · +'+cashPerSecond(lane.flow,lane.version)+' GD per second');
  }
 }
 root.addEventListener('input',e=>{
  if(e.target.matches('.lane-filters input'))filterCards();
 });
 root.addEventListener('change',e=>{
  if(e.target.matches('.lane-filters select'))filterCards();
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||!open||b.disabled)return;
  const d=b.dataset;
  if('openSongs'in d){openSongs('army',root);return}
  if(d.lane==='audio'){sound.toggle();return}
  if(d.lane==='continue-series'&&!locked()){group=laneTier(series);listSeries(true);return}
  if(d.lane==='continue-battle'){$('dialog').close();launch();return}
  if(d.lane==='retreat'&&!busy&&(previous||lane?.status==='fighting')){
   dialog('Retreat?',`<p>End this battle without clearing the stage? You keep rewards for defeated rivals.</p><div class="lane-actions">${button('close','Keep fighting')}${button('confirm','Retreat','lane-red')}</div>`);return;
  }
  if(d.lane==='close'){$('dialog').close();return}
  if(d.lane==='confirm'){
   $('dialog').close();
   if(!run&&!previous)return;
   withdrawn=true;if(lane)lane.status='retreated';finish();return;
  }
  if(d.lane==='retry'){finish();return}
  if(d.lane==='swap'){if(lane)keepHudVisible();row=1-row;slots();return}
  if(d.lane==='left'||d.lane==='right'){field.move(d.lane==='left'?-400:400);return}
  if(d.lane==='wide'||d.lane==='follow'){field.autopan(d.lane==='wide');return}
  if(d.lane==='income'){order(10);return}
  if(d.slot!=null&&lane){order(+d.slot);return}
  if(locked())return;
  if(d.lane==='starters'){
   equip();$('.lane-filters [name=stock]').value='Starters';filterCards();
   if(!results.length){$('.lane-filters [name=stock]').value='';$('.lane-filters [name=sort]').value='GD cost';filterCards()}
   return;
  }
  if(d.lane==='play-anyway'){$('dialog').close();launch(true);return}
  if(d.lane==='traits'){openFilters();return}
  if(d.lane==='reset-filters'){filters=blanks();$('.lane-filters').reset();filterCards();return}
  if(d.lane==='select'){group=laneTier(series);listSeries(complete(wallet(),series)===3)}
  if(d.group){group=+d.group;listSeries()}
  if(d.series!=null||d.lane==='pick-stage'){
   const target=d.series!=null?armySeries[+d.series]:series;
   if(!target||!laneUnlocked(wallet(),target,0))return;
   choose(target);$('dialog').close();stage();
   say('Stage '+series.challenge.order+'-'+(chapter+1)+' selected. Press Start battle to play.');
   at('start').classList.add('lane-point');
   at('start').focus({preventScroll:true});at('start').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  if(d.stageLane!=null){choose(series,+d.stageLane);stage()}
  if(d.lane==='equip'||d.slot!=null)equip();
  if(d.lane==='next'||d.lane==='prev'){page+=d.lane==='next'?1:-1;showCards()}
  if(d.add!=null||d.drop!=null){
   if(d.drop!=null)equipped.splice(+d.drop,1);else{
    const choice=results[+d.add];
    if(!choice||!alive(choice.id)||candidate(choice).used>=choice.quantity)return;
    if(equipped.length<10)equipped.push(choice);
    else{
     const slot=equipped.findIndex(e=>e.id===choice.id&&e.variant!==choice.variant);
     if(slot<0)return;
     equipped[slot]=choice;
    }
   }
   save(cardKey,equipped.map(packSlot));updateDeck();filterCards(false);stage();
   say(deck.some(starter)?'':'Choose a Flow 1 card to deploy immediately.');
  }
  if(d.lane==='start')launch();
 });
 window.addEventListener('keydown',e=>{
  if(!open||$('dialog')?.open||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,select'))return;
  if(['ArrowLeft','a','ArrowRight','d'].includes(e.key)){e.preventDefault();field.move(['ArrowLeft','a'].includes(e.key)?-105:105)}
  if(!e.repeat&&/^[1-5]$/.test(e.key))order(+e.key-1+row*5);
 });
 window.addEventListener('pagehide',checkpointNow);
 function show(value){
  if(open===value)return;
  open=value;root.hidden=!open;
  if(open)document.addEventListener('gdlb-game-sound',syncAudio);
  else document.removeEventListener('gdlb-game-sound',syncAudio);
  if(!open){
   root.dispatchEvent(new Event('close'));
   checkpointNow();audio.dispose();revision++;cancelAnimationFrame(frame);observer?.disconnect();$('dialog')?.close();field?.dispose();field=null;
   root.replaceChildren();return;
  }
  build();
  const saved=read('gdk-lane-stage'),s=findArmySeries(saved?.[0]);
  if(s&&laneUnlocked(wallet(),s,saved[1]))choose(s,saved[1]);else choose(armySeries[0]);
  stage();
  if(run)start(run);
  else if(wallet().activeArmyRunId)restore();
  else refreshCollection();
 }
 return {show,refreshCollection,get routeLocked(){return locked()},setWallet(w){
  if(!open||busy)return;
  if(w.activeArmyRunId&&!run&&!previous)restore();
  else if(!w.activeArmyRunId&&(run||previous)){
   cancelAnimationFrame(frame);audio.dispose();countdown=0;$('.lane-countdown').hidden=$('.lane-callout').hidden=true;lane=run=previous=null;stage();say('The battle ended in another tab.');refreshCollection();
  }else if(!run){updateDeck();stage()}
 }};
}
