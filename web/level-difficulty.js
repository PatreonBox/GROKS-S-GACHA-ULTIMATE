import {trainingShop} from './training-shop.js';
import {hammerMaxTier} from './training-upgrades.js';
import {arcadeTrack} from './arcade-track.js';
import {arcadeSettingsButton,mountArcadeSettings,prefersSteadyCup} from './arcade-settings.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';
import {helpButton,installMinigameGuide,drillGuide} from './minigame-guide.js';
import {drillTypes} from './card-skills.js';
import {createDifficultyArt,difficultyBurstDuration} from './level-difficulty-art.js';
import {copyDifficultyBoard,difficultyFaces,difficultyMergeVersion,difficultyTickMs,difficultyWidth,extremeFace,illFace,stepDifficultyBoard} from './level-difficulty-physics.js';

const center=difficultyWidth/2;
const format=value=>exactAmount(value||0);
const portrait=tier=>'<img src="'+difficultyFaces[tier].icon+'" alt="'+difficultyFaces[tier].name+'" draggable="false">';
const faceSounds=difficultyFaces.slice(1,illFace).map(face=>face.name);

export function openLevelDifficulty({cardId,sound,command,onClose}){
 const dialog=document.createElement('dialog');
 dialog.className='difficulty-game';
 dialog.setAttribute('aria-label','Level Difficulty');
 dialog.innerHTML=
  '<header class="difficulty-head"><div><h2>'+gdText('Level Difficulty')+'</h2><p data-difficulty-card></p></div>'+
  '<div class="difficulty-actions">'+arcadeSettingsButton+helpButton+'<button class="outline" type="button" data-difficulty-close>'+
  '<img class="difficulty-save-icon" src="/training-art/save.png" alt="">'+gdText('Save & Exit')+'</button></div></header>'+
  '<div class="difficulty-layout"><div class="difficulty-tank">'+
  '<div class="difficulty-field" tabindex="0" role="group" aria-label="Drop playfield" aria-describedby="difficultyControls">'+
  '<div class="difficulty-danger" aria-hidden="true"></div><canvas class="difficulty-model" aria-hidden="true"></canvas>'+
  '<canvas class="difficulty-ink" aria-hidden="true"></canvas><div class="difficulty-combo" role="status" hidden></div></div></div>'+
  '<aside class="difficulty-console">'+
  '<div class="difficulty-scores"><div><span>'+gdText('Score')+'</span><strong data-difficulty-score></strong></div>'+
  '<div><span>'+gdText('Best')+'</span><strong data-difficulty-best></strong></div></div>'+
  '<div class="difficulty-queue"><span>'+gdText('Next')+'</span><div data-difficulty-next aria-label="Next two faces"></div></div>'+
  '<div class="difficulty-controls" id="difficultyControls">'+
  '<div class="drop-pad"><button type="button" data-direction="left" aria-label="Aim left"></button>'+
  '<button class="bt-primary" type="button" data-difficulty-drop disabled>'+gdText('Drop')+'</button>'+
  '<button type="button" data-direction="right" aria-label="Aim right"></button></div>'+
  '<button class="outline" type="button" data-difficulty-undo disabled>'+ico('retry')+gdText('Undo 2 Drops')+
  '<b data-undo-left aria-label="Uses left">1</b></button>'+
  '<button class="outline" type="button" data-hammer disabled>'+ico('hammer')+gdText('Hammer')+'<b>0</b></button>'+
  '<button class="outline" type="button" data-bigger disabled>'+ico('zoomIn')+gdText('+1 Bigger')+'<b>0</b></button>'+
  '<button class="outline" type="button" data-end-round>'+ico('exit')+gdText('End game')+'</button>'+
  '<button class="outline" type="button" data-drop-shop disabled>'+ico('shopBag')+gdText('Shop')+'<span></span></button></div>'+
  '<p class="difficulty-milestone" data-difficulty-milestone></p>'+
  '<div class="difficulty-outcome" data-difficulty-outcome aria-live="polite" hidden></div>'+
  '<div class="difficulty-status" role="status" data-difficulty-status></div>'+
  '<div class="difficulty-recovery" data-difficulty-recovery hidden>'+
   '<button class="outline" type="button" data-difficulty-retry>'+ico('retry')+gdText('Retry')+'</button>'+
   '<button class="outline" type="button" data-difficulty-reload>'+gdText('Reload Save')+'</button></div>'+
  '</aside></div>'+
  '<footer class="difficulty-index"><h3>'+gdText('Difficulty Index')+'</h3>'+
   '<ol aria-label="Difficulty faces" data-difficulty-index></ol></footer>';
 document.body.append(dialog);
 const get=selector=>dialog.querySelector(selector);
 get('.difficulty-console').prepend(get('.difficulty-head'));
 get('.difficulty-console').append(get('.difficulty-index'));
 const field=get('.difficulty-field'),outcome=get('[data-difficulty-outcome]'),art=createDifficultyArt(field),combo=get('.difficulty-combo');
 const drop=get('[data-difficulty-drop]'),undo=get('[data-difficulty-undo]'),score=get('[data-difficulty-score]');
 const best=get('[data-difficulty-best]'),next=get('[data-difficulty-next]'),card=get('[data-difficulty-card]');
 const milestone=get('[data-difficulty-milestone]'),index=get('[data-difficulty-index]'),notice=get('[data-difficulty-status]');
 const recovery=get('[data-difficulty-recovery]'),retry=get('[data-difficulty-retry]'),reload=get('[data-difficulty-reload]');
 const guide=installMinigameGuide(dialog,drillGuide('spike',drillTypes.spike),()=>{});
 const hammer=get('[data-hammer]'),bigger=get('[data-bigger]'),shop=get('[data-drop-shop]');
 let smashing=false;
 let run,receipt,wallet,pending,failed,closing=false,aim=center,pointer=null,frame=0,live=null,busy=false,bursts=[];
 let simAt=0,nextDrop=0,nextSync=0;
 let seen=-1,queued='',status='',milestonePlayed=0,burstRevision=0;
 let nextBurstAt=0,comboUntil=0;
 const mergedPairs=new Set();
 const music=arcadeTrack('music/creo-flow',sound,'spike');
 let steady=prefersSteadyCup();
 mountArcadeSettings(dialog,{music,sound,onMotion(value){
  steady=value;
  if(steady)combo.getAnimations().forEach(a=>a.cancel());
  redraw();
 }});
 sound.prepareCardFaces(faceSounds);
 sound.prepareGame('difficultyDrop');sound.prepareGame('forgeHammer2');

 function redraw(now=performance.now()){
  art.draw({steady,pieces:live?.pieces??[],aim:!smashing&&run&&!busy&&!live?.overflow&&!receipt?aim:null,
   tier:run&&!live?.overflow&&!receipt?run.tier:null,danger:Boolean(live?.overflow),bursts,elapsed:now});
 }
 function indexFor(mask){
  if(seen===mask)return;
  seen=mask;
  index.innerHTML=difficultyFaces.map(({name,color},tier)=>{
   const known=Boolean(mask&1<<tier);
   return '<li style="--face:'+color+'" '+(known?'data-known':'data-locked')+' title="'+(known?name:'Undiscovered')+'">'+
    (known?portrait(tier):ico('lock'))+'<span>'+gdText(known?name:'Locked')+'</span></li>';
  }).join('');
 }
 function finishMarkup(result){
  const rows=[['Final score',format(result.score)],[result.early?'Banked · 70%':'Banked · 100%',format(result.banked??result.score)+' pts']];
  if(result.growth){
   rows.push(['Card XP','+'+format(result.growth.xp)],
    ['Card level',String(result.growth.before)+(result.growth.after===result.growth.before?'':' → '+result.growth.after)],
    ['Spike upgrades','+'+format(result.gained)],
    ['Stats gained','+'+compactStat(result.hpGain)+' HP · +'+compactStat(result.attackGain)+' ATK']);
  }
  rows.push(['Player XP','+'+format(result.playerXpEarned)]);
  return '<h3>'+gdText(result.newBest?'New Best!':'Run Saved','gold')+'</h3><dl>'+rows.map(([name,value])=>
   '<div><dt>'+name+'</dt><dd>'+gdText(value)+'</dd></div>').join('')+'</dl>'+
   (result.unowned?'<p>The training card has left your collection.</p>':'')+
   '<button class="bt-primary" type="button" data-difficulty-new>'+ico('retry')+gdText('Play Again')+'</button>';
 }
 function render(){
  const full=Boolean(live?.overflow||run?.board.overflow);
  const confirmed=run?.board.overflow;
  dialog.toggleAttribute('data-playing',Boolean(run&&!full&&!receipt));
  field.toggleAttribute('data-full',Boolean(full&&!receipt));
  setGdText(score,format(receipt?.score??live?.score));
  setGdText(best,format(Math.max(run?.best??0,receipt?.score??0,live?.score??0)));
  card.textContent=run?.name??'';
  const order=run&&!receipt?run.next.join('/'):'';
  if(queued!==order){queued=order;next.innerHTML=order?run.next.map(portrait).join(''):'';}
  indexFor((run?.seen??1)|(live?.seen??0));
  drop.disabled=!run||busy||performance.now()<nextDrop||Boolean(live?.overflow||full||receipt||failed);
  undo.disabled=!run?.canUndo||busy||Boolean(receipt||failed);
  get('[data-undo-left]').textContent=run?.undos??1;
  if(full||receipt||failed)smashing=false;
  hammer.disabled=!run?.hammers||busy||full||!!receipt||!!failed;
  bigger.disabled=!run?.bigger||busy||full||!!receipt||!!failed;
  hammer.querySelector('b').textContent=run?.hammers||0;
  bigger.querySelector('b').textContent=run?.boostLeft?run.boostLeft+' left':run?.bigger||0;
  bigger.title='Raise your next 10 drops one tier. Using a tool starts a new undo history.';
  hammer.title='Tap a face through Hard Demon. Using a tool starts a new undo history.';
  hammer.setAttribute('aria-pressed',String(smashing));
  field.toggleAttribute('data-smashing',smashing);
  const end=get('[data-end-round]');
  end.hidden=!!receipt||!!full;end.disabled=!run?.seq||busy||!!failed;
  end.dataset.reason=run?.seq?'Wait for this move to finish.':'Drop a face first!';
  shop.disabled=!receipt||busy;
  shop.dataset.reason='End the game first!';
  hammer.dataset.reason=!run?.hammers?'No Hammer charges. Upgrade in the Shop after your run.':'Finish this move first.';
  bigger.dataset.reason=run?.boostLeft?run.boostLeft+' boosted drops left.':'No size boost. Upgrade in the Shop after your run.';
  undo.dataset.reason=run?.undos?'Make two more drops to undo.':'No rewinds left.';
  shop.title=receipt?'Buy permanent upgrades':'Bank your score before shopping';
  shop.querySelector('span').textContent=format(wallet?.trainingShop?.points)+' pts';
  setGdText(drop,'Drop'+(run&&!receipt?' '+difficultyFaces[run.tier].name:''));
  milestone.textContent=receipt?'':run?.ill?'ILL reached! Level '+run.level+' and '+run.mastery+' spike mastery secured.':
   run?.extreme?'Level '+run.level+' and '+run.mastery+' spike mastery secured. Merge two Extreme Demons for ILL.':
   run?'Merge up to Extreme Demon for card level '+run.level+' and '+run.mastery+' spike mastery.':'';
  milestone.toggleAttribute('data-secured',Boolean(run?.extreme&&!receipt));
  notice.textContent=failed?.error??status;
  recovery.hidden=!failed;
  reload.hidden=!run;
  outcome.hidden=!full&&!receipt;
  if(receipt)outcome.innerHTML=finishMarkup(receipt);
  else if(full){
   outcome.innerHTML='<h3>'+gdText('Spilled','gold')+'</h3><p>'+
    (run.canUndo?'Undo the last two drops or end the run.':'Bank your score and the card’s training rewards.')+
   '</p><button class="bt-primary" type="button" data-difficulty-finish '+(busy||failed||!confirmed?'disabled':'')+'>'+
    gdText('Bank Score')+'</button>';
  }else outcome.replaceChildren();
  redraw();
 }
 function playCue(name,options){
  sound.playGameReady(name,options,()=>dialog.open&&!document.hidden);
 }
 function clearBursts(){
  art.clearImpacts();
  bursts=[];nextBurstAt=0;comboUntil=0;combo.hidden=true;burstRevision++;mergedPairs.clear();
 }
 function merge(event,now){
  const [a,b]=event.from.map(piece=>piece.id).sort((a,b)=>a-b);
  const pair=a+':'+b;
  if(mergedPairs.has(pair))return;
  mergedPairs.add(pair);
  const at=Math.max(now,nextBurstAt);
  bursts.push({event,at});
  nextBurstAt=at+(event.combo>1?195:155);
  if(event.tier>=extremeFace)milestonePlayed=Math.max(milestonePlayed,event.tier);
 }
 function updateBursts(now){
  for(const burst of bursts){
   if(burst.played||now<burst.at)continue;
   burst.played=true;
   const {tier,x,combo:chain}=burst.event,pan=(x/center-1)*.6;
   const chime=()=>playCue(tier>=6?'drillPerfect':'drillClear',{level:.4,pan,rate:Math.min(1.45,.96+tier*.032+chain*.045)});
   const revision=burstRevision;
   if(tier===illFace)playCue('combatVictory',{level:.4,pan});
   else sound.playCardFace(difficultyFaces[tier].name,{level:.4,pan,merge:true,
    isCurrent:()=>dialog.open&&!closing&&revision===burstRevision},chime);
   if(chain>1){
    combo.innerHTML=gdText(chain+'× Combo','gold');
    combo.hidden=false;comboUntil=now+1020;
    if(!steady)
     combo.animate([{transform:'scale(.72)'},{transform:'scale(1.14)',offset:.38},{transform:'scale(1)'}],{duration:275});
   }
  }
  if(now>=comboUntil&&!combo.hidden)combo.hidden=true;
  bursts=bursts.filter(({event,at})=>now-at<difficultyBurstDuration(event));
 }
 function loop(now){
  const count=Math.min(25,Math.floor((now-simAt)/difficultyTickMs));
  const moving=live&&(!receipt||live.overflow)&&!live.sleeping&&count>0;
  if(count>0)simAt=count===25?now:simAt+count*difficultyTickMs;
  const merges=live?.serial,spilled=live?.overflow;
  if(moving){
   const endTick=live.tick+count;
   stepDifficultyBoard(live,count,event=>merge(event,now),{
    settleSpill:true,
    onImpact:steady?undefined:(id,nx,ny,speed)=>art.impact(id,nx,ny,speed,now-(endTick-live.tick)*difficultyTickMs)
   });
  }
  if(live?.overflow&&run&&!run.board.overflow&&!busy&&!failed&&now>=nextSync){
   nextSync=now+320;void send('sync',{token:run.token,seq:run.seq});
  }
  const animating=bursts.length>0;
  if(animating||!combo.hidden)updateBursts(now);
  if(spilled!==live?.overflow||merges!==live?.serial||drop.disabled&&run&&!busy&&!receipt&&!failed&&!live?.overflow&&now>=nextDrop)render();
  else if(moving||animating||art.animating)redraw(now);
  frame=requestAnimationFrame(loop);
 }
 async function send(action,args,requestId=crypto.randomUUID()){
  if(pending)return;
  pending={action,args,requestId};failed=null;busy=true;
  status=action==='begin'?'Loading saved board…':action==='finish'?'Banking score…':closing?'Saving this board…':'';
  render();
  const [remote]=await Promise.allSettled([command(action,closing&&action==='sync'?{...args,leaving:true}:args,requestId)]);
  if(!dialog.open)return;
  pending=null;busy=false;status='';
  if(remote.status==='rejected'){
   failed={action,args,requestId,error:remote.reason.message};
   clearBursts();
  }else{
   const data=remote.value;
   wallet=data.wallet;
   const milestoneFace=data.result.ill?illFace:data.result.extreme?extremeFace:0;
   const firstOverflow=!run?.board.overflow&&data.result.board?.overflow;
   if(action==='finish'){receipt=data.result;playCue('gdComplete',{level:.49});}
   else{
    const now=performance.now(),board=data.result.board;
    if(action==='begin'||action==='undo')clearBursts();
    else for(const event of data.result.merges??[])merge(event,now);
    const keepSpill=action==='sync'&&live?.overflow&&board.overflow&&live.serial===board.serial&&live.score===board.score;
    run=data.result;receipt=null;
    if(!keepSpill)live=copyDifficultyBoard(run.board);
    simAt=now;nextDrop=simAt+(run.waitMs||0);
    if(action==='tool'&&!board.overflow){
     if(run.missed)status='That face merged. Try again.';
     else if(args.tool==='hammer'){
      playCue('forgeHammer2',{level:.76});
      if(!steady)field.animate([{filter:'brightness(1.65)'},{filter:'brightness(1)'}],{duration:210});
     }else playCue('gdUnlocked',{level:.46});
    }
    if(action==='drop'&&run.seq>args.seq)playCue('difficultyDrop',{level:.52,pan:(args.x/center-1)*.36});
    if(action==='begin')milestonePlayed=milestoneFace;
    if(milestoneFace>milestonePlayed){
     milestonePlayed=milestoneFace;playCue(milestoneFace===illFace?'combatVictory':'gdUnlocked',{level:.4});
    }
    if(firstOverflow)playCue('gdDeath',{level:.32});
    if(action==='undo')playCue('portal',{level:.46,rate:.88});
   }
  }
  render();
  if(closing){
   if(failed)closing=false;
   else if(action==='sync'||receipt)dialog.close();
   else void send('sync',{token:run.token,seq:run.seq});
   return;
  }
  if(!failed&&action==='begin'){field.focus({preventScroll:true});guide.welcome();}
 }
 function begin(id=run?.cardId??cardId){
  aim=center;clearBursts();
  void send('begin',{id,version:difficultyMergeVersion});
 }
 function useTool(tool,pieceId){
  smashing=false;
  void send('tool',{token:run.token,seq:run.seq,tool,pieceId});
 }
 function dropFace(){
  if(smashing){smashing=false;render();}
  if(drop.disabled||live?.overflow)return;
  const x=Math.round(aim);
  playCue('portalBloop2',{level:.4,rate:.92+run.tier*.055,pan:(x/center-1)*.6});
  void send('drop',{token:run.token,seq:run.seq,x});
 }
 function moveAim(event){
  const box=field.getBoundingClientRect();
  aim=Math.max(0,Math.min(difficultyWidth,art.worldX((event.clientX-box.left)/box.width)));
  redraw();
 }
 function exit(){
  if(!run||receipt||failed){dialog.close();return;}
  closing=true;status='Saving this board…';notice.textContent=status;
  if(!pending)void send('sync',{token:run.token,seq:run.seq});
 }
 field.addEventListener('pointermove',event=>{
  if(!drop.disabled&&!guide.open&&(event.pointerType==='mouse'||event.pointerId===pointer))moveAim(event);
 });
 field.addEventListener('pointerdown',event=>{
  if(guide.open||event.button!==0)return;
  if(smashing&&!hammer.disabled){
   const box=field.getBoundingClientRect();
   const x=art.worldX((event.clientX-box.left)/box.width),y=art.worldY((event.clientY-box.top)/box.height);
   const face=live.pieces.find(p=>Math.hypot(x-p.x,y-p.y)<=difficultyFaces[p.tier].radius);
   if(!face||face.tier>hammerMaxTier){status='Tap a face up to Hard Demon.';render();return}
   useTool('hammer',face.id);return;
  }
  if(drop.disabled)return;
  pointer=event.pointerId;field.setPointerCapture?.(event.pointerId);moveAim(event);
 });
 field.addEventListener('pointerup',event=>{
  if(pointer!==event.pointerId)return;
  pointer=null;moveAim(event);dropFace();
 });
 field.addEventListener('pointercancel',()=>{pointer=null;});
 function nudge(direction){
  if(drop.disabled||guide.open||!dialog.open)return;
  aim=Math.max(0,Math.min(difficultyWidth,aim+direction*10));redraw();
 }
 for(const b of dialog.querySelectorAll('.drop-pad [data-direction]')){
  const direction=b.dataset.direction==='left'?-1:1;
  let timer;
  const stop=()=>clearInterval(timer);
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);stop();nudge(direction);
   timer=setInterval(()=>nudge(direction),90);
  };
  b.onclick=e=>{if(!e.detail)nudge(direction)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;
  dialog.addEventListener('close',stop,{once:true});
 }
 field.addEventListener('keydown',event=>{
  if(drop.disabled||guide.open)return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(event.code)){
   event.preventDefault();
   nudge(['ArrowLeft','KeyA'].includes(event.code)?-1:1);
  }else if(['Space','Enter','ArrowDown'].includes(event.code)){
   event.preventDefault();
   if(!event.repeat)dropFace();
  }
 });
 const end=get('[data-end-round]');
 end.onclick=()=>{
  if(busy||receipt||!run?.seq)return;
  const confirm=document.createElement('dialog');
  confirm.className='training-store';
  confirm.innerHTML='<section class="gd-list-board"><h2>'+gdText('End game?','gold')+'</h2>'+
   '<p>Bank 70% now ('+format(Math.floor(run.board.score*7/10))+' points). A spill banks 100%. Save &amp; Exit keeps this board for later.</p>'+
   '<div class="kr-actions"><button class="outline">'+gdText('Keep playing')+'</button><button class="primary">'+gdText('End game')+'</button></div></section>';
  document.body.append(confirm);confirm.onclose=()=>confirm.remove();
  confirm.onclick=e=>{
   if(!e.target.closest('button'))return;
   confirm.close();
   if(e.target.closest('.primary')&&!busy&&!receipt)void send('finish',{token:run.token,seq:run.seq,early:true});
  };
  confirm.showModal();
 };
 shop.onclick=()=>{if(receipt&&!busy)trainingShop('spike',wallet,sound,next=>{wallet=next;render()})};
 hammer.onclick=()=>{smashing=!smashing;status=smashing?'Tap a face up to Hard Demon. Tap Hammer again to cancel.':'';render()};
 bigger.onclick=()=>useTool('bigger');
 drop.onclick=dropFace;
 undo.onclick=()=>{smashing=false;void send('undo',{token:run.token,seq:run.seq});};
 get('[data-difficulty-close]').onclick=exit;
 retry.onclick=()=>{if(failed)void send(failed.action,failed.args,failed.requestId);};
 reload.onclick=()=>begin();
 outcome.onclick=event=>{
  const button=event.target.closest('button');
  if(button?.matches('[data-difficulty-finish]'))void send('finish',{token:run.token,seq:run.seq});
  if(button?.matches('[data-difficulty-new]'))begin();
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();exit();});
 dialog.addEventListener('close',()=>{
  music.destroy();cancelAnimationFrame(frame);art.destroy();dialog.remove();onClose(wallet);
 },{once:true});
 dialog.showModal();music.play();
 simAt=performance.now();frame=requestAnimationFrame(loop);
 begin(cardId);
 return {get open(){return dialog.open;},close:exit};
}
