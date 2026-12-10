import {compactStat,exactAmount} from './display-numbers.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';
import {helpButton,installMinigameGuide,drillGuide} from './minigame-guide.js';
import {drillTypes} from './card-skills.js';
import {createDifficultyArt} from './level-difficulty-art.js';
import {difficultyFaces,difficultyMergeVersion,difficultyWidth,extremeFace,illFace,simulateDifficultyDrop} from './level-difficulty-physics.js';

const center=difficultyWidth/2;
const format=value=>exactAmount(value||0);
const portrait=tier=>'<img src="'+difficultyFaces[tier].icon+'" alt="'+difficultyFaces[tier].name+'" draggable="false">';

export function openLevelDifficulty({cardId,sound,command,onClose}){
 const dialog=document.createElement('dialog');
 dialog.className='difficulty-game';
 dialog.setAttribute('aria-label','Level Difficulty');
 dialog.innerHTML=
  '<header class="difficulty-head"><div><h2>'+gdText('Level Difficulty')+'</h2><p data-difficulty-card></p></div>'+
  '<div class="difficulty-actions">'+helpButton+'<button class="outline" type="button" data-difficulty-close>'+
  ico('exit')+gdText('Save & Exit')+'</button></div></header>'+
  '<div class="difficulty-layout"><div class="difficulty-tank">'+
  '<div class="difficulty-field" tabindex="0" role="group" aria-label="Drop playfield" aria-describedby="difficultyControls">'+
  '<div class="difficulty-danger" aria-hidden="true"></div><canvas class="difficulty-model" aria-hidden="true"></canvas>'+
  '<canvas class="difficulty-ink" aria-hidden="true"></canvas></div></div>'+
  '<aside class="difficulty-console">'+
  '<div class="difficulty-scores"><div><span>'+gdText('Score')+'</span><strong data-difficulty-score></strong></div>'+
  '<div><span>'+gdText('Best')+'</span><strong data-difficulty-best></strong></div></div>'+
  '<div class="difficulty-queue"><span>'+gdText('Next')+'</span><div data-difficulty-next aria-label="Next two faces"></div></div>'+
  '<div class="difficulty-controls" id="difficultyControls">'+
  '<button class="bt-primary" type="button" data-difficulty-drop disabled>'+gdText('Drop')+'</button>'+
  '<button class="outline" type="button" data-difficulty-undo disabled>'+ico('retry')+gdText('Undo 2 Drops')+
  '<b data-undo-left aria-label="Uses left">1</b></button></div>'+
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
 const field=get('.difficulty-field'),outcome=get('[data-difficulty-outcome]'),art=createDifficultyArt(field);
 const drop=get('[data-difficulty-drop]'),undo=get('[data-difficulty-undo]'),score=get('[data-difficulty-score]');
 const best=get('[data-difficulty-best]'),next=get('[data-difficulty-next]'),card=get('[data-difficulty-card]');
 const milestone=get('[data-difficulty-milestone]'),index=get('[data-difficulty-index]'),notice=get('[data-difficulty-status]');
 const recovery=get('[data-difficulty-recovery]'),retry=get('[data-difficulty-retry]'),reload=get('[data-difficulty-reload]');
 const guide=installMinigameGuide(dialog,drillGuide('spike',drillTypes.spike),()=>{});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let run,receipt,wallet,pending,failed,closing=false,aim=center,pointer=null,frame=0,animation,shown,busy=false,bursts=[];
 let seen=-1,queued='',status='',milestonePlayed=0;

 function redraw(now=performance.now()){
  art.draw({pieces:shown??run?.board.pieces??[],aim:run&&!busy&&!run.board.overflow&&!receipt?aim:null,
   tier:run?.tier??0,danger:!receipt&&run?.board.overflow,bursts,elapsed:now});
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
  const rows=[['Final score',format(result.score)]];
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
  const full=run?.board.overflow;
  dialog.toggleAttribute('data-playing',Boolean(run&&!full&&!receipt));
  field.toggleAttribute('data-full',Boolean(full&&!receipt));
  setGdText(score,format(receipt?.score??run?.board.score));
  setGdText(best,format(Math.max(run?.best??0,receipt?.score??0,run?.board.score??0)));
  card.textContent=run?.name??'';
  const order=run&&!receipt?run.next.join('/'):'';
  if(queued!==order){queued=order;next.innerHTML=order?run.next.map(portrait).join(''):'';}
  indexFor(run?.seen??1);
  drop.disabled=!run||busy||Boolean(full||receipt||failed);
  undo.disabled=!run?.canUndo||busy||Boolean(receipt||failed);
  get('[data-undo-left]').textContent=run?.undone?'0':'1';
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
   outcome.innerHTML='<h3>'+gdText('Stack Full','gold')+'</h3><p>'+
    (run.canUndo?'Undo the last two drops or end the run.':'Bank your score and the card’s training rewards.')+
    '</p><button class="bt-primary" type="button" data-difficulty-finish '+(busy||failed?'disabled':'')+'>'+
    gdText('Bank Score')+'</button>';
  }else outcome.replaceChildren();
  redraw();
 }
 function playCue(name,options){
  sound.playGameReady(name,options,()=>dialog.open&&!document.hidden);
 }
 function animate(simulation){
  if(reduced.matches)return Promise.resolve();
  const {frames,merges}=simulation,start=performance.now(),last=frames.at(-1).tick;
  let sample=0,nextMerge=0;
  const rate=Math.max(.087,last/1450);
  return new Promise(resolve=>{
   animation=resolve;
   function step(now){
    const tick=Math.min(last,(now-start)*rate);
    while(sample+1<frames.length&&frames[sample+1].tick<=tick)sample++;
    const base=frames[sample],target=frames[sample+1];
    if(target){
     const ratio=(tick-base.tick)/(target.tick-base.tick),positions=new Map(target.pieces.map(p=>[p.id,p]));
     shown=base.pieces.map(p=>{
      const to=positions.get(p.id);
      return to?{...p,x:p.x+(to.x-p.x)*ratio,y:p.y+(to.y-p.y)*ratio,angle:p.angle+(to.angle-p.angle)*ratio}:p;
     });
    }else shown=base.pieces;
    while(nextMerge<merges.length&&merges[nextMerge].tick<=tick){
     const event=merges[nextMerge++];
     bursts.push({event,at:now});
     if(event.tier>=extremeFace&&event.tier>milestonePlayed){
      milestonePlayed=event.tier;playCue(event.tier===illFace?'combatVictory':'gdUnlocked',{level:.58});
     }else playCue(event.tier>=7?'drillPerfect':'drillClear',{level:.38,rate:.91+event.tier*.052});
    }
    bursts=bursts.filter(effect=>now-effect.at<620);
    redraw(now);
    if(tick<last)frame=requestAnimationFrame(step);
    else{animation=null;resolve();fadeBursts();}
   }
   frame=requestAnimationFrame(step);
  });
 }
 function fadeBursts(){
  if(!bursts.length)return;
  frame=requestAnimationFrame(now=>{
   bursts=bursts.filter(effect=>now-effect.at<620);
   redraw(now);fadeBursts();
  });
 }
 async function send(action,args,simulate=()=>Promise.resolve(),requestId=crypto.randomUUID()){
  if(pending)return;
  pending={action,args,requestId};failed=null;busy=true;
  status=action==='begin'?'Loading saved board…':action==='finish'?'Banking score…':'';
  render();
  const [remote]=await Promise.allSettled([command(action,args,requestId),simulate()]);
  if(!dialog.open)return;
  pending=null;busy=false;shown=null;status='';
  if(remote.status==='rejected'){
   failed={action,args,requestId,error:remote.reason.message};
   bursts=[];
  }else{
   const data=remote.value;
   wallet=data.wallet;
   const milestoneFace=data.result.ill?illFace:data.result.extreme?extremeFace:0;
   const firstOverflow=!run?.board.overflow&&data.result.board?.overflow;
   if(action==='finish'){receipt=data.result;playCue('gdComplete',{level:.49});}
   else{
    run=data.result;receipt=null;
    if(action==='begin')milestonePlayed=milestoneFace;
    if(milestoneFace>milestonePlayed){
     milestonePlayed=milestoneFace;playCue(milestoneFace===illFace?'combatVictory':'gdUnlocked',{level:.56});
    }
    if(firstOverflow&&action==='drop')playCue('gdDeath',{level:.32});
    if(action==='undo')playCue('portal',{level:.46,rate:.88});
   }
  }
  render();
  if(closing){dialog.close();return;}
  if(!failed&&action==='begin'){field.focus({preventScroll:true});guide.welcome();}
 }
 function begin(id=run?.cardId??cardId){
  aim=center;shown=null;bursts=[];
  void send('begin',{id,version:difficultyMergeVersion});
 }
 function dropFace(){
  if(drop.disabled)return;
  cancelAnimationFrame(frame);
  const x=Math.round(aim);
  playCue('gdPlay',{level:.27,rate:1.27});
  void send('drop',{token:run.token,seq:run.seq,x},()=>animate(simulateDifficultyDrop(run.board,run.tier,x,true)));
 }
 function moveAim(event){
  const box=field.getBoundingClientRect();
  aim=Math.max(0,Math.min(difficultyWidth,(event.clientX-box.left)*difficultyWidth/box.width));
  redraw();
 }
 function exit(){
  if(pending){closing=true;status='Saving this move…';notice.textContent=status;return;}
  dialog.close();
 }
 field.addEventListener('pointermove',event=>{
  if(!drop.disabled&&!guide.open&&(event.pointerType==='mouse'||event.pointerId===pointer))moveAim(event);
 });
 field.addEventListener('pointerdown',event=>{
  if(drop.disabled||guide.open||event.button!==0)return;
  pointer=event.pointerId;field.setPointerCapture?.(event.pointerId);moveAim(event);
 });
 field.addEventListener('pointerup',event=>{
  if(pointer!==event.pointerId)return;
  pointer=null;moveAim(event);dropFace();
 });
 field.addEventListener('pointercancel',()=>{pointer=null;});
 field.addEventListener('keydown',event=>{
  if(drop.disabled||guide.open)return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(event.code)){
   event.preventDefault();
   aim=Math.max(0,Math.min(difficultyWidth,aim+(['ArrowLeft','KeyA'].includes(event.code)?-10:10)));redraw();
  }else if(['Space','Enter','ArrowDown'].includes(event.code)){
   event.preventDefault();
   if(!event.repeat)dropFace();
  }
 });
 drop.onclick=dropFace;
 undo.onclick=()=>{void send('undo',{token:run.token,seq:run.seq});};
 get('[data-difficulty-close]').onclick=exit;
 retry.onclick=()=>{if(failed)void send(failed.action,failed.args,undefined,failed.requestId);};
 reload.onclick=()=>begin();
 outcome.onclick=event=>{
  const button=event.target.closest('button');
  if(button?.matches('[data-difficulty-finish]'))void send('finish',{token:run.token,seq:run.seq});
  if(button?.matches('[data-difficulty-new]'))begin();
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();exit();});
 dialog.addEventListener('close',()=>{
  cancelAnimationFrame(frame);animation?.();art.destroy();dialog.remove();onClose(wallet);
 },{once:true});
 dialog.showModal();
 begin(cardId);
 return {get open(){return dialog.open;},close:exit};
}
