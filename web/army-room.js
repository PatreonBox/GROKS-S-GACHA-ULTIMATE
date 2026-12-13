import {gameCommand,gameRead} from './game-client.js';
import {gdText} from './gd-text.js';
import {armySeries,armyTrialIds,findArmySeries,seriesCleared,seriesKeyPlan,seriesUnlocked,startArmyBattle} from './army-trilogy.js';
import {difficulties,readCollection,pool} from './pack-engine.js';
import {battleNavigation} from './battle-navigation.js';
import {playerProgress} from './player-progression.js';
import {cardFace} from './card-print.js';
import {armyPrint} from './squad-print.js';
import {canOrder,cashLimit,cashPerSecond,flowCost,laneCard,laneGroups,laneHz,laneOrder,laneTier,laneTimeout,laneUnlocked,makeLane,recoverLane,stepLane} from './lane-battle.js';
import {createLaneField} from './lane-field.js';

const checkpoint=id=>'gdk-lane:'+id;
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
const save=(key,value)=>{try{if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value))}catch{}};
const face=tier=>`<img class="lane-face" src="${cardFace(difficulties[tier])}" alt="${difficulties[tier]}">`;
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const cardKey='gdk-lane-deck-v1';
const complete=(wallet,s)=>[0,1,2].filter(i=>seriesCleared(wallet,s.key,i)).length;
const button=(action,label,classes='')=>`<button type="button" class="lane-btn ${classes}" data-lane="${action}">${gdText(label)}</button>`;

export function createArmyRoom({root,sound,coverSource,enc,getWallet,applyWallet,onBattleChange}){
 const $=selector=>root.querySelector(selector);
 const at=name=>$('[data-lane="'+name+'"]');
 const wallet=()=>getWallet()||{};
 let open=false,busy=false,run=null,lane=null,field,observer,frame,prev=0,remainder=0,revision=0;
 let series=armySeries[0],chapter=0,roster=[],equipped=[],deck=[],row=0,loaded=false,selectionLoaded=false;
 let group=1,page=0,results=[],lastStamp='',lastWrite=0,previous=null,withdrawn=false;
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
  if(open)field?.draw(lane,series,lane?.towerLevel||wallet().kingdom?.towerLevel||1,chapter);
 }
 function build(){
  root.innerHTML=`<div class="lane-shell">
   ${battleNavigation('army',playerProgress(wallet().playerXp).level)}
   <div class="lane-title"><h2>${gdText('Army Mode')}</h2><span class="lane-heading"></span></div>
   <div class="lane-stage">
    <div class="lane-hud">
     <div><strong class="lane-cash"></strong><small class="lane-rate"></small></div>
     <div class="lane-time"></div>
     <div class="lane-foes"></div>
    </div>
    <canvas tabindex="0" aria-label="Army battlefield. Drag left or right or use A and D to pan."></canvas>
    <div class="lane-health"><div><b></b><span><i></i></span></div><div><b></b><span><i></i></span></div></div>
    <div class="lane-pan"><button data-lane="left" aria-label="Look left">◀</button><button data-lane="follow">Follow</button><button data-lane="wide">Full map</button><button data-lane="right" aria-label="Look right">▶</button></div>
   </div>
   <div class="lane-tray">
    <button class="lane-income" type="button" data-lane="income"><span class="lane-round">+</span><b></b><small></small></button>
    <div class="lane-slots"></div>
    <button class="lane-switch" type="button" data-lane="swap"><span class="lane-round"></span><small></small></button>
   </div>
   <div class="lane-actions">${button('select','Select trilogy','lane-violet')}${button('equip','Equip army')}${button('start','Start battle','lane-go')}${button('retreat','Retreat','lane-red')}${button('retry','Retry save','lane-go')}</div>
   <p class="lane-feedback" role="status"></p>
   <div class="lane-progress"><strong></strong><span></span></div>
   <div class="lane-chapters"></div>
   <p class="lane-guide">Each trilogy has three stages. The stage’s level card leads the final wave. Defeat the wave and break the enemy tower to win. Clear all three stages to finish a trilogy.</p>
   <dialog class="player-dialog lane-dialog" aria-label="Army setup">
    <div class="player-dialog-head"><h2></h2><button data-lane="close" aria-label="Close" class="lane-x">×</button></div>
    <div class="lane-dialog-body"></div>
   </dialog>
  </div>`;
  field=createLaneField($('canvas'),coverSource,paint);
  observer=new ResizeObserver(paint);observer.observe($('canvas'));
 }
 function choose(s,i){
  series=s;chapter=i??s.stages.findIndex((_,n)=>!seriesCleared(wallet(),s.key,n));
  if(chapter<0)chapter=2;
  save('gdk-lane-stage',[series.key,chapter]);
  field?.autopan(true);
 }
 function stage(){
  if(!open)return;
  const part=series.stages[chapter],number=series.challenge.order;
  $('.lane-heading').innerHTML=face(part.tier)+`<b>${number}-${chapter+1} · ${enc(part.name)}</b> <small>${difficulties[part.tier]}</small>`;
  const count=complete(wallet(),series),g=laneGroups(wallet())[laneTier(series)-1];
  $('.lane-progress strong').textContent=series.name+' · '+count+'/3 stages cleared';
  $('.lane-progress span').textContent=!g.open?'Locked':g.tier===10?g.complete+' Extreme trilogies cleared':g.complete>=g.needed?difficulties[g.tier+1]+' unlocked':
   `Clear ${g.needed-g.complete} more ${difficulties[g.tier]} ${g.needed-g.complete===1?'trilogy':'trilogies'} to unlock ${difficulties[g.tier+1]}`;
  const rewards=seriesKeyPlan(wallet(),series);
  $('.lane-chapters').innerHTML=series.stages.map((s,i)=>{
   const won=seriesCleared(wallet(),series.key,i),available=seriesUnlocked(wallet(),series.key,i);
   const keys=rewards.stages[i]+(i===2?rewards.finale:0);
   return `<button data-stage-lane="${i}" aria-pressed="${chapter===i}" ${available&&!locked()?'':'disabled'}>${art(s.row[0])}<span><b>${number}-${i+1} · ${enc(s.name)}</b><small>${won?'✓ Cleared':available?s.count+' rivals · '+keys+' keys':'Clear '+number+'-'+i+' first'}</small></span>${face(s.tier)}</button>`;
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
  slots();hud();paint();
 }
 function slots(){
  const cards=lane?.deck||deck;
  $('.lane-slots').innerHTML=Array.from({length:5},(_,i)=>{
   const n=row*5+i,c=cards[n];
   if(!c)return `<button type="button" class="lane-slot lane-vacant" data-slot="${n}" ${locked()?'disabled':''}><b>+</b>Slot ${n+1}</button>`;
   return `<button type="button" class="lane-slot" title="${enc(c.name)} · ${c.style} · ${c.hp} HP · ${c.attack} ATK" data-slot="${n}">${art(c.id)}<span>${face(c.tier)} Lv ${c.level}</span><b>${enc(c.name)}</b><strong>${c.cost} GD</strong><i></i></button>`;
  }).join('');
  at('swap').querySelector('span').textContent=row?'▲':'▼';
  at('swap').querySelector('small').textContent=row?'6 – 10':'1 – 5';
  lastStamp='';hud();
 }
 function hud(){
  if(!open)return;
  const flow=lane?.flow??1,cash=Math.floor(lane?.cash??350),seconds=Math.ceil((laneTimeout-(lane?.tick||0))/laneHz);
  const stamp=[flow,cash,seconds,lane?.kills,lane?.tick,lane?.status,lane?.orders.length].join('-');
  if(stamp===lastStamp)return;
  lastStamp=stamp;
  $('.lane-cash').textContent=`${cash.toLocaleString()} GD`;
  $('.lane-rate').textContent=`+${cashPerSecond(flow)} / s · Cap ${cashLimit(flow)}`;
  $('.lane-time').textContent=lane?clock(seconds):'Preview';
  $('.lane-foes').textContent=lane?`${lane.kills} / ${lane.enemies.length} defeated`:series.stages[chapter].count+' rivals';
  const level=lane?.towerLevel||wallet().kingdom?.towerLevel||1;
  const homes=[1700+550*(level-1),740+220*laneTier(series)+225*chapter];
  root.querySelectorAll('.lane-health>div').forEach((el,i)=>{
   const t=lane?.towers[i]||{hp:homes[i],maxHp:homes[i]};
   el.querySelector('b').textContent=(i?'Rival':`Tower Lv ${level}`)+' · '+t.hp+' HP';
   el.querySelector('i').style.width=t.hp/t.maxHp*100+'%';
  });
  const inc=at('income');
  inc.querySelector('b').textContent='Flow '+flow+'/7';
  inc.querySelector('small').textContent=flow===7?'MAX':flowCost(flow)+' GD';
  inc.disabled=!lane||!canOrder(lane,10);
  root.querySelectorAll('[data-slot]').forEach(el=>{
   const i=+el.dataset.slot;
   el.disabled=lane?!canOrder(lane,i):locked()||!loaded;
   if(!el.querySelector('i'))return;
   const cd=lane?Math.max(0,lane.ready[i]-lane.tick):0;
   el.querySelector('i').style.transform='scaleX('+(cd/lane?.deck[i]?.cooldown||0)+')';
   const card=(lane?.deck||deck)[i];
   el.querySelector('strong').textContent=cd?(cd/laneHz).toFixed(1)+' s':card.cost+' GD';
  });
 }
 function updateDeck(){
  const seen=new Map();
  deck=equipped.map(card=>{
   const i=seen.get(card.id)||0;
   seen.set(card.id,i+1);
   return laneCard({row:card.row,...armyPrint(card,wallet(),i)});
  });
 }
 async function refreshCollection(){
  if(!open||locked())return;
  const q=++revision;
  try{
   const records=await readCollection(),easy=records.length?[]:await pool('Easy');
   if(q!==revision||!open||locked())return;
   roster=records.length?records:armyTrialIds.map(id=>easy.find(r=>r[0]===id)).filter(Boolean).map(row=>({id:row[0],row,copies:1,trial:true}));
   roster=roster.filter(c=>c.copies>0).sort((a,b)=>difficulties.indexOf(a.row[6])-difficulties.indexOf(b.row[6])||a.row[1].localeCompare(b.row[1]));
   const lookup=new Map(roster.map(c=>[c.id,c])),ids=selectionLoaded?equipped.map(c=>c.id):read(cardKey);
   equipped=[];
   if(Array.isArray(ids))for(const id of ids.slice(0,10)){
    const c=lookup.get(id);
    if(c&&alive(id)&&equipped.filter(a=>a.id===id).length<c.copies)equipped.push(c);
   }
   if(!equipped.length)equipped=roster.filter(c=>alive(c.id)).slice(0,10);
   loaded=selectionLoaded=true;updateDeck();stage();
   if(!deck.length)say('All cards are recovering. Try again after they heal.');
   else if(!$('.lane-feedback').textContent)say((records.length?'':'Using trial cards. ')+'Start a battle, then tap a card to deploy it. Both towers are unarmed.');
  }catch(error){if(open&&q===revision)say(error.message)}
 }
 function dialog(title,html){
  const d=$('dialog');d.querySelector('h2').innerHTML=gdText(title);
  $('.lane-dialog-body').innerHTML=html;
  if(!d.open)d.showModal();
 }
 function listSeries(){
  const groups=laneGroups(wallet()),g=groups[group-1];
  const earlier=groups.find(s=>s.complete<s.needed);
  dialog('Select trilogy',`<p>Each stage sends a wave of rival level cards. Its featured card is the boss. Clear all three stages of a trilogy to count it toward the next difficulty.</p>
   <div class="lane-tiers">${groups.map(a=>`<button data-group="${a.tier}" aria-pressed="${a.tier===group}">${face(a.tier)}<span>${difficulties[a.tier]}<small>${a.open?a.complete+' / '+a.list.length:'Locked'}</small></span></button>`).join('')}</div>
   <p class="lane-hint">${!g.open?`${difficulties[earlier.tier]} · ${earlier.complete} of ${earlier.needed} required trilogies complete. Reach 30% to unlock ${difficulties[earlier.tier+1]}.`:
    group===10?'Last difficulty · '+g.complete+' cleared':`Clear ${g.needed} of ${g.list.length} trilogies (30%) to unlock ${difficulties[group+1]}. ${g.complete} cleared.`}</p>
   <div class="lane-series-list">${g.list.map(s=>`<button data-series="${s.challenge.order-1}" ${g.open?'':'disabled'} aria-pressed="${s===series}">${art(s.stages[2].row[0])}<span><b>${s.challenge.order}. ${enc(s.name)}</b><small>${complete(wallet(),s)} / 3 cleared</small></span></button>`).join('')}</div>`);
 }
 function equip(){
  dialog('Equip army',`<div class="lane-deck"></div><p>Choose up to ten healthy cards. Tap an equipped card to remove it.</p>
    <input type="search" placeholder="Find a card or difficulty" aria-label="Search your collection" maxlength="80">
    <div class="lane-roster"></div><div class="lane-pages">${button('prev','Prev')}<span></span>${button('next','Next')}${button('close','Done','lane-go')}</div>`);
  page=0;results=roster;showCards();
 }
 function showCards(){
  $('.lane-deck').innerHTML=Array.from({length:10},(_,i)=>equipped[i]?`<button data-drop="${i}" title="Remove ${enc(equipped[i].row[1])}">${art(equipped[i].id)}<span>${i+1} ×</span></button>`:`<span>${i+1}</span>`).join('');
  $('.lane-roster').innerHTML=results.slice(page*12,page*12+12).map((c,i)=>{
   const used=equipped.filter(e=>e.id===c.id).length;
   const available=alive(c.id)&&used<c.copies&&equipped.length<10;
   const unit=laneCard({row:c.row,...armyPrint(c,wallet(),Math.min(used,c.copies-1))});
   return `<button data-add="${page*12+i}" ${available?'':'disabled'}>${art(c.id)}<span><b>${enc(c.row[1])}</b><small>${unit.style} · Lv ${unit.level} · ${unit.cost} GD</small><small>${alive(c.id)?used+' / '+c.copies+' equipped':'Recovering'}</small></span></button>`;
  }).join('')||'<p>No matching cards.</p>';
  $('.lane-pages span').textContent=(page+1)+' / '+Math.max(1,Math.ceil(results.length/12));
  at('prev').disabled=!page;at('next').disabled=page*12+12>=results.length;
 }
 function checkpointNow(){
  if(lane&&run)save(checkpoint(run.id),{tick:lane.tick,orders:lane.orders,withdrawn});
 }
 function tick(now){
  if(!open||!lane||lane.status!=='fighting')return;
  if(prev)remainder+=Math.min(250,now-prev);
  prev=now;
  let changed=false;
  while(remainder>=1000/laneHz&&lane.status==='fighting'){
   remainder-=1000/laneHz;stepLane(lane,true);changed=true;
  }
  if(changed){paint();hud()}
  if(now-lastWrite>1500){checkpointNow();lastWrite=now}
  if(lane.status!=='fighting'){finish();return}
  frame=requestAnimationFrame(tick);
 }
 function start(runData){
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
  busy=false;prev=remainder=0;
  onBattleChange?.();stage();field?.autopan(false);
  $('.lane-stage')?.scrollIntoView({block:'center'});
  say('Tap a card to deploy. Raise Flow to earn GD faster. Defeat the boss and destroy the rival tower.');
  if(lane.status!=='fighting')finish();
  else frame=requestAnimationFrame(tick);
 }
 async function launch(){
  if(locked()||!equipped.length||!laneUnlocked(wallet(),series,chapter))return;
  busy=true;stage();say('Preparing the rival wave…');onBattleChange?.();
  try{
   const {wallet:w,result}=await startArmyBattle({map:series.map,tier:series.stages[chapter].tier,chapter,seriesKey:series.key,ids:equipped.map(c=>c.id)});
   start(result);applyWallet(w);sound.play('charged',{level:.48});
  }catch(e){busy=false;stage();say(e.message);onBattleChange?.()}
 }
 async function finish(){
  if(busy||(!run&&!previous))return;
  cancelAnimationFrame(frame);checkpointNow();
  const id=(run||previous).id;
  $('dialog')?.close();
  busy=true;stage();say('Verifying the battle…');
  try{
   const {wallet:w,result}=await gameCommand('army.finish',{id,frames:lane?.tick??0,orders:lane?.orders??[],withdrawn:withdrawn||!!previous});
   const won=(result.status||lane?.status)==='won',closed=withdrawn||previous;
   const title=closed?'Retreated':won?result.seriesComplete?'Trilogy cleared!':'Stage cleared!':result.status==='draw'?'Time up':'Tower lost';
   const prize=[result.coins&&result.coins+' coins',result.gems&&result.gems+' gems',result.demonKeys&&result.demonKeys+' keys'].filter(Boolean);
   save(checkpoint(id),null);
   lane=run=previous=null;withdrawn=busy=false;
   applyWallet(w);
   if(won&&chapter<2)choose(series,chapter+1);
   else field?.autopan(true);
   sound.play(won?'charged':closed?'select':'loss',{level:.5});
   stage();say(title+(prize.length?' · '+prize.join(' · '):'')+(result.seriesComplete?' · Pick your next trilogy.':''));
   onBattleChange?.();refreshCollection();
  }catch(e){
   busy=false;stage();say(e.message+' Retry to save the result.');
  }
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
 function order(i){
  if(!lane||busy||!laneOrder(lane,i))return;
  checkpointNow();hud();paint();sound.play('select',{level:.4});
 }
 root.addEventListener('input',e=>{
  if(!e.target.matches('.lane-dialog input'))return;
  const q=e.target.value.toLowerCase().trim();
  results=roster.filter(c=>(c.row[1]+' '+c.row[6]).toLowerCase().includes(q));
  page=0;showCards();
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||!open||b.disabled)return;
  const d=b.dataset;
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
  if(d.lane==='swap'){row=1-row;slots();return}
  if(d.lane==='left'||d.lane==='right'){field.move(d.lane==='left'?-400:400);return}
  if(d.lane==='wide'||d.lane==='follow'){field.autopan(d.lane==='wide');return}
  if(d.lane==='income'){order(10);return}
  if(d.slot!=null&&lane){order(+d.slot);return}
  if(locked())return;
  if(d.lane==='select'){group=laneTier(series);listSeries()}
  if(d.group){group=+d.group;listSeries()}
  if(d.series!=null){choose(armySeries[+d.series]);$('dialog').close();stage();say('Pick a stage and start your battle.')}
  if(d.stageLane!=null){choose(series,+d.stageLane);stage()}
  if(d.lane==='equip'||d.slot!=null)equip();
  if(d.lane==='next'||d.lane==='prev'){page+=d.lane==='next'?1:-1;showCards()}
  if(d.add!=null||d.drop!=null){
   if(d.drop!=null)equipped.splice(+d.drop,1);else equipped.push(results[+d.add]);
   save(cardKey,equipped.map(c=>c.id));updateDeck();showCards();stage();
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
  if(!open){
   checkpointNow();revision++;cancelAnimationFrame(frame);observer?.disconnect();$('dialog')?.close();field?.dispose();field=null;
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
   cancelAnimationFrame(frame);lane=run=previous=null;stage();say('The battle ended in another tab.');refreshCollection();
  }else if(!run){updateDeck();stage()}
 }};
}
