import {trainingShop} from './training-shop.js';
import {arcadeExitSound,mountArcadeResult} from './arcade-result.js';
import {arcadePauseButton,mountArcadePause} from './arcade-pause.js';
import {gdText,setGdText} from './gd-text.js';
import {ico,setGameAction} from './icons.js';
import {createDrillViewport} from './drill-world-view.js';
import {drillTypes} from './card-skills.js';
import {starterCube} from './cube-catalog.js';
import {helpButton,installMinigameGuide,drillGuide} from './minigame-guide.js';
import {activeDrillGate,activeDrillPace,drillPace,sawSpeedLimit,portalSpeedLimit,drillStep,drillVersion,makeDrill,stepDrill} from './drill-physics.js';

import {seededRandom,drillInput} from './game-replay.js';

const laneNames=['Left','Center','Right'];
const hammerSamples=['forgeHammer1','forgeHammer2','forgeHammer3'];
import {compactStat as compact} from './display-numbers.js';
const leftKeys=new Set(['ArrowLeft','KeyA']),rightKeys=new Set(['ArrowRight','KeyD']);
const instructions={
 spike:'Hold Space or Charge. Release at the gold notch when the wall enters range.',
 saw:'Steer with A/D, the arrow keys or your pointer.',
 endurance:'Use A/D or tap Left, Center or Right to cross through a lit portal.'
};
import {arcadeSettingsButton} from './arcade-settings.js';
import {arcadeTrack} from './arcade-track.js';
export function openDrill({kind,getWallet,applyWallet,name,best=0,sound,onStart,onCheckpoint,onFinish,onClose,avatar=starterCube}){
 const drill=drillTypes[kind],forge=kind==='spike',saw=kind==='saw',portal=kind==='endurance';
 const dialog=document.createElement('dialog');
 dialog.className='drill-modal';dialog.style.setProperty('--drill',drill.color);dialog.setAttribute('aria-label',drill.name);
 const music=arcadeTrack(saw?'sonic-wave-full':portal?'music/unity':'music/creo-flow',sound,kind);
 const labels=forge?['Hold to charge']:saw?['Left','Right']:laneNames;
 dialog.innerHTML='<div class="drill-rail"><div><span>'+gdText('Endless training')+'</span><h2>'+gdText(drill.name)+'</h2><p class="drill-level"></p></div><div class="minigame-actions">'+arcadeSettingsButton+arcadePauseButton+helpButton+'<button type="button" data-exit aria-label="Close training">'+ico('exit')+'</button></div></div>'+
  '<div class="drill-stage"><canvas tabindex="0" aria-label="'+drill.name+' 3D playfield"></canvas><div class="drill-readout"><b data-score></b><span data-speed></span><span data-best></span></div>'+
  '<div class="drill-banner" data-banner hidden></div>'+
  (!forge&&!saw?'<div class="drill-gravity" data-gravity hidden>'+gdText('Reverse gravity')+'</div>':'')+
  (forge?'<div class="forge-charge"><span data-forge-state></span><div class="forge-meter"><i></i><b></b></div></div>':'')+
  '<section class="drill-summary" aria-label="Training results" aria-live="polite" hidden></section></div>'+
  '<div class="drill-touch game-touch"'+(portal?' data-drill-lane-sound':'')+' hidden>'+labels.map((text,i)=>'<button type="button" data-lane="'+i+'">'+gdText(text)+'</button>').join('')+'</div>'+
  '<div class="drill-foot"><strong role="status"></strong><div class="drill-actions"></div></div>';
 document.body.append(dialog);
 const card=dialog.querySelector('.drill-level'),icon=document.createElement('img');
 icon.src=avatar.icon;icon.alt='';icon.title=avatar.name;
 const cardName=document.createElement('span');setGdText(cardName,name);card.append(icon,cardName);
 const field=dialog.querySelector('.drill-stage'),actions=dialog.querySelector('.drill-actions'),label=dialog.querySelector('.drill-foot strong');
 field.dataset.drill=kind;
 const pad=dialog.querySelector('.drill-touch'),banner=dialog.querySelector('[data-banner]'),score=dialog.querySelector('[data-score]'),speed=dialog.querySelector('[data-speed]'),record=dialog.querySelector('[data-best]');
 const speedLimit=saw?sawSpeedLimit:portal?portalSpeedLimit:Infinity;
 const baseSpeed=drillPace(kind,0).speed;
 let lastPercent=-1;
 const meter=dialog.querySelector('.forge-charge'),meterLabel=dialog.querySelector('[data-forge-state]');
 const gravity=dialog.querySelector('[data-gravity]');
 const summary=dialog.querySelector('.drill-summary');
 const view=createDrillViewport(field.querySelector('canvas'),field,avatar,playForgeImpact);
 const canvas=view?.canvas;
 const resultPanel=mountArcadeResult(field),exitLevel=arcadeExitSound(dialog,sound);
 let run=makeDrill(kind,Math.random,drillVersion(kind)),phase='ready',frame=0,last=0,carry=0,token=null,closeOnSaved=false,bankReason='',flashAt=-Infinity;
 const keys=new Set(),pointerDirs=new Map();
 let pointer=null,ticks=0,trace=[],recordedAxis=0,verified=0,checkpoint=null,pendingProof=null,retryAt=0;
 const guide=installMinigameGuide(dialog,drillGuide(kind,drill),pause);
 const shop=document.createElement('button');
 if(saw){
  shop.className='outline saw-shop';setGameAction(shop,'Shop','shopBag');
  dialog.querySelector('.minigame-actions').prepend(shop);
  shop.onclick=()=>{
   if(!['done','ready'].includes(phase))return;
   resultPanel.cancelRetry();
   trainingShop('saw',getWallet(),sound,next=>{applyWallet(next);if(phase==='ready')preview();});
  };
 }
 function preview(){
  const enabled=getWallet?.().trainingShop?.enabled;
  if(saw)run=makeDrill(kind,Math.random,drillVersion(kind),enabled,getWallet?.().trainingShop?.shieldOn);
  render(true);
 }
 const gamePause=mountArcadePause(dialog,{sound,music,pause,resume:play,retry:()=>bank('restart'),
  leave:exit,exit,pauseRetry:resultPanel.pauseRetry,leaveLabel:'Bank and exit'});
 function render(force=false){
  view?.draw(run,force,saw&&phase==='running'?carry:0);
  if(saw){
   shop.disabled=!['ready','done'].includes(phase);
   shop.dataset.reason='End your Saw Run first!';
   dialog.classList.toggle('has-shield',!!run.shield);
   dialog.classList.toggle('shield-save',run.protectedUntil>run.time);
  }
  const pace=activeDrillPace(run),gate=activeDrillGate(run);
  setGdText(score,compact(run.score)+' cleared');
  const percent=Math.floor(pace.speed/baseSpeed*100+1e-7);
  const capped=pace.speed>=speedLimit;
  if(percent!==lastPercent||speed.classList.contains('at-limit')!==capped){
   lastPercent=percent;
   setGdText(speed,percent+(capped?'% MAX':'% speed'));
   speed.classList.toggle('at-limit',capped);
   if(!forge)speed.style.setProperty('--pace',Math.min(1,pace.speed/speedLimit).toFixed(4));
  }
  if(saw)speed.classList.toggle('launch',run.launchAt!==undefined);
  setGdText(record,'Best '+compact(Math.max(best,run.score)));
  if(gravity){
   gravity.hidden=!run.inverted||phase!=='running';
   record.hidden=phase==='running'&&field.clientWidth<360;
  }
  const inRange=(gate.distance-run.dist)/pace.speed<=pace.strike;
  if(forge){
   meter.hidden=phase!=='ready'&&phase!=='running';
   meter.style.setProperty('--power',run.charge);meter.style.setProperty('--notch',gate.charge);
   meter.style.setProperty('--window',pace.opening);
   meter.classList.toggle('can-strike',inRange);
   setGdText(meterLabel,inRange?'Strike zone':'Next wall');
  }
  let caption='';
  if(phase==='saving'&&bankReason==='crash')caption=run.failure==='fall'?'Saw you later!':portal&&run.inverted?'Clamped!':'Run ended';
  else if(phase==='running'&&run.launchAt!==undefined)caption=capped?'Max speed!':'3x Boost!';
  else if(phase==='running'&&run.time-flashAt<.45&&run.lastGate)caption=run.lastGate.quality==='perfect'?'Perfect':'Clear';
  banner.hidden=!caption;
  if(caption)setGdText(banner,caption);
 }
 function button(title,fn,icon){
  const item=document.createElement('button');item.type='button';setGameAction(item,title,icon);
  item.onclick=fn;actions.append(item);return item;
 }
 function playPortalCue(cue,options){
  const attempt=run,at=performance.now();
  sound.playGameReady(cue,{...options,recordedOnly:true},
   ()=>phase==='running'&&run===attempt&&performance.now()-at<140);
 }
 function playForgeImpact(quality){
  const attempt=run,hit=run.lastGate;
  if(!hit)return;
  const cue=hammerSamples[(hit.index-1)%hammerSamples.length];
  sound.playGameReady(cue,{level:quality==='perfect'?.86:.74,recordedOnly:true},
   ()=>dialog.open&&run===attempt&&phase==='running');
  playGrade(quality);
 }
 function playGrade(quality){
  const attempt=run,at=performance.now(),perfect=quality==='perfect';
  sound.playGameReady(perfect?'drillPerfect':'drillClear',{level:perfect?.62:.53,rate:perfect?1.21:1.12},
   ()=>dialog.open&&run===attempt&&performance.now()-at<195);
 }
 function showSummary(result){
  const {score,perfect,accuracy,growth,accuracyXp,playerXpEarned,gained,hpGain,attackGain,newBest}=result;
  const cells=[['Accuracy',accuracy+'%'],['Perfect / Clear',compact(perfect)+' / '+compact(score-perfect)],
   ['Card XP','+'+compact(growth.xp)],['Card level',growth.before===growth.after?growth.after:growth.before+' → '+growth.after],
   ['Card stats','+'+compact(hpGain)+' HP · +'+compact(attackGain)+' ATK'],['Player XP','+'+compact(playerXpEarned)]];
  const mastery=gained?(portal?'+'+(gained/10).toFixed(1)+'s durability': '+'+gained+(forge?' spike':' saw')+(gained===1?'':'s')):'';
  const bonuses=[accuracyXp?'+'+compact(accuracyXp)+' accuracy XP':'',mastery].filter(Boolean).join(' · ');
  summary.innerHTML='<h3>'+gdText(newBest?'New best!':'Training results','gold')+'</h3><dl>'+cells.map(([title,value])=>
   '<div><dt>'+gdText(title)+'</dt><dd>'+gdText(value)+'</dd></div>').join('')+'</dl>'+(bonuses?'<p>'+gdText(bonuses)+'</p>':'');
  summary.hidden=false;
 }
 function control(kind,value=null){
  const previousLane=run.lane,wasHeld=run.held;
  drillInput(run,kind,value);
  if(forge&&kind==='press'&&!wasHeld&&run.held){
   const attempt=run,at=performance.now();
   sound.playGameReady('forgeCharge',{level:.68,recordedOnly:true},
    ()=>phase==='running'&&run===attempt&&run.held&&performance.now()-at<180);
  }
  if(run.lane!==previousLane){
   const left=run.lane<previousLane;
   playPortalCue(left?'portalBloop1':'portalBloop2',{level:.68,pan:left?-.24:.24});
  }
  if(!token)return;
  const last=trace.at(-1);
  if(kind==='aim'&&last?.[0]===ticks&&last[1]==='aim')last[2]=value;
  else trace.push([ticks,kind,value]);
 }
 function clearInputs(){
  keys.clear();pointerDirs.clear();pointer=null;control('reset');
 }
 function pause(){
  if(phase!=='running')return;
  phase='paused';music?.pause();gamePause.running(false);pad.hidden=true;clearInputs();cancelAnimationFrame(frame);actions.replaceChildren();
  label.textContent='Paused';render();gamePause.show();
 }
 function play(){
  phase='running';music?.play();gamePause.running(true);pad.hidden=false;last=0;carry=0;actions.replaceChildren();
  label.textContent=instructions[kind];canvas.focus({preventScroll:true});frame=requestAnimationFrame(loop);
 }
 function saveCheckpoint(){
  if(checkpoint)return checkpoint;
  if(!pendingProof){
   const split=trace.findIndex(event=>event[0]>=ticks);
   const count=split<0?trace.length:split;
   pendingProof={from:verified,ticks,trace:trace.slice(0,count)};
  }
  const proof=pendingProof;
  checkpoint=onCheckpoint(token,proof).then(()=>{
   verified=proof.ticks;
   trace.splice(0,proof.trace.length);
   pendingProof=null;
  }).finally(()=>{checkpoint=null;});
  return checkpoint;
 }
 async function bank(reason,exit=false){
  if(phase==='saving')return;
  const endedAt=performance.now();
  bankReason=reason;closeOnSaved=exit;phase='saving';music?.pause();gamePause.running(false);pad.hidden=true;clearInputs();cancelAnimationFrame(frame);actions.replaceChildren();
  label.textContent='Saving run…';render();
  const falling=reason==='crash'&&run.failure==='fall'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fallTime=falling?new Promise(resolve=>setTimeout(resolve,660)):null;
  try{
   if(checkpoint||pendingProof)await saveCheckpoint();
   const outcome=await onFinish(token,{from:verified,ticks,trace});
   if(fallTime)await fallTime;
   if(!dialog.open)return;
   token=null;
   if(closeOnSaved){dialog.close();return}
   phase='done';
   best=Math.max(best,outcome.score);
   if(reason==='restart'){void start();return;}
   label.textContent=saw?'+'+outcome.score+' clears · '+(getWallet().trainingShop?.clears||0)+' in shop':'';showSummary(outcome);
   button('Run again',()=>gamePause.restart(start),'retry');button('Back to Upgrades',exitLevel);resultPanel.controls(actions);render();
   if(reason==='crash')resultPanel.retryOnCrash(start,falling?performance.now():endedAt);
  }catch(e){
   if(dialog.open){
    phase='retry-save';label.textContent=e.message;
    button('Retry saving',()=>bank(reason,exit),'retry');button('Close',()=>dialog.close());
   }
  }
 }
 function loop(now){
  if(phase!=='running')return;
  const axis=Number([...keys].some(key=>rightKeys.has(key))||[...pointerDirs.values()].includes(1))-
   Number([...keys].some(key=>leftKeys.has(key))||[...pointerDirs.values()].includes(-1));
  carry+=last?Math.min(.25,(now-last)/1000):0;last=now;
  while(carry>=drillStep){
   if(axis!==recordedAxis){trace.push([ticks,'axis',axis]);recordedAxis=axis;}
   const charge=run.charge,released=run.pressed;
   const flying=run.launchAt!==undefined;
   stepDrill(run,drillStep,axis);ticks++;carry-=drillStep;
   if(!flying&&run.launchAt!==undefined)playPortalCue('drillPortal',{rate:1.45,level:.76});
   if(flying&&run.sawBoostLandedAt===run.time)playPortalCue('drillPerfect',{level:.65,rate:.85});
   if(forge&&run.event)view?.strike(run,charge,released);
   if(run.event?.quality==='miss'){
    const lostAttempt=run;
    bank('crash');
    sound.playGameReady(run.failure==='fall'?'drillFall':'gdDeath',{level:.76,rate:gravity&&run.inverted?.87:1},()=>dialog.open&&run===lostAttempt&&phase!=='starting');
    return;
   }
   if(run.event){
    flashAt=run.time;
    if(run.event.quality==='shield')playPortalCue('drillPortal',{level:.68,rate:.72});
    else if(!forge)playGrade(run.event.quality);
    if(run.event.portal)playPortalCue('drillPortal',{rate:1.32,level:.55});
   }
  }
  if(ticks-verified>=3600&&ticks>=retryAt&&!checkpoint){
   retryAt=ticks+120;saveCheckpoint().catch(()=>{});
  }
  render();frame=requestAnimationFrame(loop);
 }
 async function start(){
  if(!canvas||!['ready','done'].includes(phase))return;
  resultPanel.reset();phase='starting';shop.disabled=true;music?.rewind();actions.replaceChildren();summary.hidden=true;label.textContent='';resultPanel.loading('Preparing attempt');
  sound.playGameStart({level:.62});sound.prepareGame('gdDeath');sound.prepareGame('arenaCore');
  if(forge)for(const clip of ['forgeCharge',...hammerSamples])sound.prepareGame(clip);
  if(portal){
   for(const clip of ['campaignAttacks','portalBloop1','portalBloop2'])sound.prepareGame(clip);
  }
  try{
   const started=await onStart();
   token=started.token;
   if(!dialog.open){await onFinish(token,{ticks:0,trace:[]});return}
   ticks=0;trace=[];recordedAxis=0;verified=0;checkpoint=null;pendingProof=null;retryAt=0;
   run=makeDrill(kind,seededRandom(started.seed),started.version??1,started.boostStart,started.shield);flashAt=-Infinity;render();resultPanel.attempt();play();
   if(guide.open||gamePause.settings.open)pause();
  }catch(e){if(dialog.open){resultPanel.loading();phase='ready';shop.disabled=false;label.textContent=e.message;button('Try again',start,'retry')}}
 }
 function keydown(e){
  if(phase!=='running')return;
  if(e.code==='KeyP'){e.preventDefault();pause();return}
  if(e.target!==canvas)return;
  if(forge&&e.code==='Space'){e.preventDefault();if(!e.repeat)control('press');return}
  const axis=leftKeys.has(e.code)?-1:rightKeys.has(e.code)?1:0;
  if(!axis||forge)return;
  e.preventDefault();
  if(saw)keys.add(e.code);
  else if(!e.repeat)control('shift',axis);
 }
 function keyup(e){
  if(phase==='running'&&forge&&e.code==='Space'){control('release');return}
  keys.delete(e.code);
 }
 function aimAt(e){
  const x=view.worldX(e.clientX);
  if(saw)control('aim',x);
  else if(!forge)control('lane',x<-76?0:x>76?2:1);
 }
 function exit(){
  if(phase==='saving'){closeOnSaved=true;return}
  if(phase==='running'||phase==='paused'){bank('stopped',true);return}
  exitLevel();
 }
 if(canvas){
  canvas.onpointerdown=e=>{
   if(phase!=='running'||e.button!==0||pointer!==null)return;
   e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;
   if(forge)control('press');else aimAt(e);
  };
  canvas.onpointermove=e=>{if(phase==='running'&&saw&&(pointer===e.pointerId||e.pointerType==='mouse'))aimAt(e)};
  canvas.onpointerup=e=>{if(pointer===e.pointerId){if(forge)control('release');pointer=null}};
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)pause()};
 }
 for(const padButton of pad.querySelectorAll('button')){
  const index=Number(padButton.dataset.lane);
  const direction=labels[index];
  padButton.setAttribute('aria-label',direction);
  if(direction==='Left'||direction==='Right')padButton.dataset.direction=direction.toLowerCase();
  else if(forge)padButton.dataset.direction='jump';
  padButton.onpointerdown=e=>{
   if(phase!=='running'||e.button!==0)return;
   e.preventDefault();canvas.focus({preventScroll:true});padButton.setPointerCapture(e.pointerId);
   pointerDirs.set(e.pointerId,saw?index*2-1:0);
   if(forge)control('press');else if(!saw)control('lane',index);
  };
  padButton.onpointerup=padButton.onlostpointercapture=e=>{
   if(pointerDirs.delete(e.pointerId)&&forge)control('release');
  };
  padButton.onpointercancel=pause;
 }
 const hidden=()=>{if(document.hidden)pause()};
 const resize=new ResizeObserver(()=>{if(phase!=='running')render(true)});
 dialog.addEventListener('keydown',keydown);
 window.addEventListener('keyup',keyup);window.addEventListener('blur',pause);document.addEventListener('visibilitychange',hidden);
 dialog.querySelector('[data-exit]').onclick=exit;
 dialog.addEventListener('close',()=>{
  phase='closed';music?.destroy();resultPanel.reset();resize.disconnect();cancelAnimationFrame(frame);view?.close();
  window.removeEventListener('keyup',keyup);window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',hidden);
  sound.stop({finishEffects:true});dialog.remove();onClose();
 },{once:true});
 dialog.showModal();resize.observe(field);
 label.textContent=canvas?instructions[kind]+(saw?'':' One miss ends the run.'):'The 3D playfield is unavailable in this browser.';
 if(canvas){button('Begin run',start,'gamePlay').focus({preventScroll:true});preview()}
 guide.welcome();
 return dialog;
}
