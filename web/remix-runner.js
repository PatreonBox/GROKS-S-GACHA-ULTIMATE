import {arcadeTrack} from './arcade-track.js';
import {musicButton} from './arcade-settings.js';
import {drillSprites} from './drill-sprites.js';
import {arcadeExitSound,mountArcadeResult} from './arcade-result.js';
import {arcadePauseButton,mountArcadePause} from './arcade-pause.js';
import {gdText,setGdText} from './gd-text.js';
import {ico,setGameAction} from './icons.js';
import {VIEW_WIDTH as WIDTH,VIEW_HEIGHT as HEIGHT,makeCourse,createEndlessCourse,newAttempt,advanceRunner,stepWaveTurns,
 runnerWaveVelocity,endlessPickupLimit,remixStep} from './remix-physics.js';
import {openLimboFinale} from './limbo-finale.js';
import {mountLimboBackdrop} from './limbo-backdrop.js';
import {arcadeSprites} from './arcade-sprites.js';
import {arcadeBeatAt} from './arcade-rhythm.js';
import {arcadeBackdropVideo} from './arcade-backdrop.js';
import {coastsOnRunway,keepWavePoint,waveAngle} from './remix-wave.js';
import {createRemixArt,maxRunnerPlayerX} from './remix-art.js';
import {arcadeClearDuration,arcadeDeathDuration} from './arcade-effects.js';
import {shipTrailPoint} from './arcade-ship.js';
import {helpButton,installMinigameGuide,remixGuide} from './minigame-guide.js';
import {starterCube} from './cube-catalog.js';
import {remixMusic,remixMusicCredit,remixMusicTime} from './remix-media.js';
import {bindRunnerControls} from './remix-controls.js';
import {breakwaterCourse,breakwaterColor,breakwaterMode,stepBreakwaterWave} from './breakwater-course.js';
import {createBreakwaterArt} from './breakwater-art.js';

export {makeCourse,newAttempt,advanceRunner} from './remix-physics.js';

import {runnerInput} from './game-replay.js';

const launchTime=.56;
const keyCheckpointDelay=.45;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s)%60).padStart(2,'0');
export function openRunner(remix,{sound,onStart,onResult,onCheckpoint,mode='normal',avatar=starterCube}){
 const breakwater=mode===breakwaterMode,endless=mode==='endless',limbo=!breakwater&&!endless&&remix.mark==='KEY';
 const name=breakwater?'Breakwater':remix.name,musicTrack=breakwater?null:remix.music;
 const color=breakwater?breakwaterColor:remix.color,finishPercent=breakwater?100:remix.finish||100;
 let course=breakwater?breakwaterCourse:endless?createEndlessCourse(remix,remix.id):makeCourse(remix);
 const step=remixStep(remix,course.waveVersion);
 const dialog=document.createElement('dialog');
 dialog.className='runner-modal';dialog.setAttribute('aria-label',name);dialog.style.setProperty('--remix',color);
 const ball=course.mode==='ball',ufo=course.mode==='ufo';
 const instruction=ball?'Tap or press Space on either surface to flip gravity.':
  course.mode==='cube'?'Tap or press Space to jump.':ufo?'Tap for one hop. Let the UFO fall to line up the next gap.':course.mode==='wave'?'Hold Space, click, or touch to climb. Release to dive.':'Hold for thrust. Release to descend.';
 const orbHint=course.finale?' Tap again inside each pink orb.':ball&&remix.mark==='BLINK'?' Tap a blue orb in midair to flip back.':ufo?' Tap inside the colored orbs.':'';
 dialog.innerHTML='<div class="runner-bar"><div class="runner-title"><img class="runner-avatar" src="'+(ball||ufo?arcadeSprites[course.mode]:avatar.icon)+'" alt=""><div><span data-runner-mode>MINI GAMES · '+(breakwater?'PRACTICE':mode.toUpperCase())+' · '+course.mode.toUpperCase()+'</span><h2>'+gdText(name)+'</h2>'+
  remixMusicCredit(musicTrack,remix.id)+'</div></div><div class="minigame-actions">'+
  (musicTrack?'<button type="button" class="runner-music" data-music aria-label="Level music"></button>':'')+
  (breakwater?'<button type="button" class="runner-hitboxes" data-hitboxes aria-pressed="false">Hitboxes</button>':'')+
  musicButton+arcadePauseButton+helpButton+'<button type="button" data-close aria-label="Close level">'+ico('exit')+'</button></div></div>'+
  '<div class="runner-frame"><canvas tabindex="0" aria-label="'+course.mode+' course. Use Space, Up, the mouse, or touch."></canvas><div class="runner-status"><span class="runner-attempt">READY</span><span class="runner-progress">'+(endless?'0:00':'0%')+'</span></div></div>'+
  '<div class="runner-controls"><div class="runner-message" aria-live="polite"></div><button type="button" class="runner-touch game-touch" hidden>'+(ball?'Flip gravity':course.mode==='cube'?'Tap to jump':ufo?'Tap to flap':'Hold to climb')+'</button><div class="runner-buttons"></div></div>';
 document.body.append(dialog);dialog.showModal();
 const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d',{desynchronized:true}),message=dialog.querySelector('.runner-message'),buttons=dialog.querySelector('.runner-buttons');
 const pad=dialog.querySelector('.runner-touch'),modeLabel=dialog.querySelector('[data-runner-mode]');
 const modePrefix='MINI GAMES · '+(breakwater?'PRACTICE':mode.toUpperCase())+' · ';
 const readout=dialog.querySelector('.runner-progress'),attemptLabel=dialog.querySelector('.runner-attempt');
 setGdText(attemptLabel,'Ready');setGdText(readout,endless?'0:00':'0%');
 const viewport=dialog.querySelector('.runner-frame');
 const exitLevel=arcadeExitSound(dialog,sound);
 const resultPanel=mountArcadeResult(viewport),limboBackdrop=limbo?mountLimboBackdrop(viewport):null;
 const courseHeight=course.height??HEIGHT;
 let viewWidth=WIDTH,viewHeight=courseHeight,hitboxes=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const particles=[];
 let s=newAttempt(course),phase='ready',frame=0,last=0,carry=0,attempt=0,closed=false,lastPercent=-1,highWater=0,practice=false;
 let deathAt=-Infinity,clearAt=-Infinity;
 const waveHistory=[];
 let pendingWaveCrash=false,lastInputAt=0;
 let launch=0,ticks=0,trace=[],traceStart=0,token=null,keyFinale,finalSave;
 let interval=0,keysRemaining=0,nextCheckpoint=Infinity,keysEarned=0,xpEarned=0,checkpointSave;
 const loopMusic=musicTrack!=='future-funk'&&(course.musicLoop||!course.musicSync);
 const alternative=arcadeTrack(null,sound,breakwater?'breakwater':'gd-'+remix.id);
 const music=remixMusic(musicTrack,sound,dialog.querySelector('[data-music]'),()=>phase==='running',
  {loop:loopMusic,continuous:limbo,excerpt:course.musicExcerpt,alternative});
 const background=course.videoBackdrop&&!reduced?
  arcadeBackdropVideo(course.videoBackdrop,course.videoLead,!ball):null;
 if(course.videoBackdrop){
  viewport.classList.add('runner-video-stage');
  viewport.style.setProperty('--runner-poster','url("'+course.poster+'")');
  if(background){
   background.video.className='runner-backdrop-video';
   background.video.poster=course.poster;
   background.video.setAttribute('aria-hidden','true');
   viewport.prepend(background.video);
  }
 }
 const saw=breakwater?new Image():null;
 if(saw)saw.src=drillSprites.saw;
 const makeArt=()=>breakwater?createBreakwaterArt(ctx,avatar,maxRunnerPlayerX,saw):
  createRemixArt(ctx,remix,course,()=>{if(!closed&&phase!=='running')draw()},avatar);
 let paint=makeArt();
 const guideInfo=remixGuide({...remix,mode:course.mode},avatar.icon,{endless});
 if(breakwater)Object.assign(guideInfo,{id:breakwaterMode,name,color,
  tips:[guideInfo.tips[0],['Check the collision edges','The bright ramp edges and saw rings show where you can hit. Turn on Hitboxes to see those outlines and your wave’s collision circle.']],
  outcome:'Breakwater is a practice course.'});
 const guide=installMinigameGuide(dialog,guideInfo,pause);
 let pausedFrom='running',pendingKey=null;
 const leave=()=>{if(endless)sendEndlessResult();exitLevel();};
 const gamePause=mountArcadePause(dialog,{sound,music:alternative,pause,resume,retry:restart,leave,exit:leave,
  pauseRetry:resultPanel.pauseRetry,leaveLabel:endless?'Save and leave':'Leave'});
 function resize(){
  if(closed)return;
  const {clientWidth:width,clientHeight:height}=viewport;
  if(!width||!height)return;
  const dpr=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  const cube=course.mode==='cube';
  const minimum=width<520?(cube?336:378):(cube?604:700);
  const scale=Math.min(width/minimum,height/(courseHeight+(cube?-30:18)));
  viewWidth=width/scale;viewHeight=height/scale;
  ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);
  draw();
 }
 function draw(now=performance.now()){
  let state=s;
  if(phase==='running'&&!launch&&(carry||course.mode==='wave')){
   state={...s};
   if(course.mode==='wave'){
    state.waveTurns=s.waveTurns.slice();
    if(carry>0)stepFlight(state,carry);
    const held=s.waveTurns.at(-1)?.[1]??s.held;
    if(!state.dual)state.angle=coastsOnRunway(course,state,held)?0:
     breakwater?waveAngle(held,false):Math.atan2(runnerWaveVelocity(course,held,state.mini,course.speed,state.gravity),course.speed);
   }else{
    state.x+=carry*course.speed;state.y+=carry*s.vy;
   }
  }
  const progress=endless?(interval?(ticks*step%interval)/interval:0):s.x/course.end;
  canvas.parentElement.style.setProperty('--runner-progress',Math.min(1,progress));
  const presentationTime=s.time+(phase==='running'?carry:0);
  const rhythm=phase==='running'&&!launch&&!reduced?
   arcadeBeatAt(course.musicExcerpt??musicTrack,remixMusicTime(course,songProgress()+carry),loopMusic):null;
  if(course.miniAt||course.formPortals){
   const form=state.dual?'DUAL SHIP':state.mini?'MINI WAVE':'WAVE';
   const modeText=modePrefix+form+(state.gravity<0?' · INVERTED':'');
   if(modeLabel.textContent!==modeText)modeLabel.textContent=modeText;
  }
  background?.update(presentationTime+(practice?course.finale/course.speed:0),phase==='running',reduced);
  limboBackdrop?.update(presentationTime,phase==='running');
  paint(state,{phase,particles,reduced,width:viewWidth,height:viewHeight,hitboxes,deathAge:(now-deathAt)/1000,
   clearAge:(now-clearAt)/1000,rhythm,showKeys:keysRemaining>0});
  keyFinale?.update(presentationTime);
 }
 function action(label,fn,icon){
  const b=document.createElement('button');b.type='button';setGameAction(b,label,icon);
  b.onclick=fn;buttons.append(b);return b;
 }
 function displayed(){return Math.min(finishPercent-1,Math.floor(finishPercent*s.x/course.end))}
 function persist(value,key=null){
  if(practice||!token||key==null&&value<=highWater)return;
  highWater=value;
  const attemptToken=token;
  return Promise.resolve(onResult(token,{ticks,trace:trace.slice(),key})).then(result=>{
   if(closed||attemptToken!==token||!result)return;
   if(result.newBest&&['won','lost'].includes(phase))resultPanel.best(result.percent+'%');
   if(phase!=='won'||!result.cleared)return;
   const {demonKeys,playerXpEarned}=result,rewards=[remix.quote];
   if(playerXpEarned)rewards.push('+'+playerXpEarned+' XP');
   if(demonKeys)rewards.push('+'+demonKeys+' Demon '+(demonKeys===1?'Key':'Keys'));
   message.textContent=rewards.join(' · ');
  }).catch(()=>{
   if(attemptToken!==token)return;
   highWater=0;if(!closed)message.textContent='Your record could not be saved.';
  });
 }
 function proof(){return {ticks,trace:trace.slice(),from:traceStart}}
 function endlessProgress(){
  const elapsed=ticks*step;
  const available=keysRemaining>0&&s.pickedKeys<endlessPickupLimit;
  return clock(elapsed)+(available?' · Key in '+Math.ceil(interval-elapsed%interval)+'s':' · Key limit reached');
 }
 function updateEndlessReceipt(result){
  if(!result)return;
  keysEarned+=result.demonKeys||0;
  xpEarned+=result.playerXpEarned||0;
  keysRemaining=result.keysRemaining??keysRemaining;
 }
 function collectCheckpoint(){
  if(!endless||!token||checkpointSave||ticks*step+1e-7<nextCheckpoint)return;
  nextCheckpoint=(Math.floor(ticks*step/interval)+1)*interval+keyCheckpointDelay;waveHistory.length=0;
  const run=token,snapshot=proof();
  checkpointSave=Promise.resolve(onCheckpoint?.(run,snapshot)).then(result=>{
   if(token!==run||closed)return;
   const verified=result?.verifiedTicks??0;
   if(verified>traceStart){traceStart=verified;trace=trace.filter(input=>input[0]>=traceStart)}
   updateEndlessReceipt(result);
   if(phase==='running'&&result?.demonKeys){
    message.textContent='+'+result.demonKeys+' Demon '+(result.demonKeys===1?'Key':'Keys')+' · '+keysRemaining+' left across all Endless courses';
   }
  }).catch(()=>{}).finally(()=>{checkpointSave=null});
 }
 function sendEndlessResult(){
  if(!token||finalSave||!ticks)return finalSave;
  const run=token;
  finalSave=Promise.resolve(checkpointSave).then(()=>onResult(run,proof())).then(result=>{
   if(token!==run||closed)return;
   updateEndlessReceipt(result);
   if(result.newBest&&phase==='lost')resultPanel.best(clock(result.survivedSeconds));
   message.textContent='Survived '+clock(result.survivedSeconds??ticks*step)+' · +'+keysEarned+' Demon '+(keysEarned===1?'Key':'Keys')+' · +'+xpEarned+' XP';
  }).catch(()=>{if(!closed&&token===run)message.textContent='Your endless result could not be saved.'});
  return finalSave;
 }
 function burst(x,y,count,color){
  if(reduced)return;
  for(let i=0;i<count;i++){
   const a=i*2.399+Math.random()*.45,force=44+Math.random()*148,max=.20+Math.random()*.35;
   particles.push({x,y,vx:Math.cos(a)*force,vy:Math.sin(a)*force,life:max,max,color,size:1.5+Math.random()*3.8});
  }
 }
 function stepParticles(dt){
  let live=0;
  for(let i=0;i<particles.length;i++){
   const p=particles[i];p.life-=dt;
   if(p.life<=0)continue;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;
   particles[live++]=p;
  }
  particles.length=live;
 }
 function control(kind,value=null){
  runnerInput(s,kind,value);
  if(token&&!practice)trace.push([ticks,kind,value]);
 }
 function resetInput(){
  input.reset();control('reset');
 }
 function finish(won,key=null){
  const died=!won&&phase!=='paused';
  const finishMusic=won&&musicTrack==='future-funk'&&!endless&&music?.playing;
  alternative.pause();if(!finishMusic)music?.pause();
  keyFinale?.close();keyFinale=null;
  phase=won?'won':'lost';gamePause.running(false);pad.hidden=true;resetInput();buttons.replaceChildren();
  if(won){clearAt=performance.now();resultPanel.clear();}
  if(died){
   s.trace.length=0;deathAt=performance.now();resultPanel.showCrash(attemptLabel);
  }
  if(won&&!finishMusic||died){
   const endedAttempt=s,outcome=phase;
   sound.playGameReady(won?'gdComplete':'gdDeath',{level:won ? .80 : .76,recordedOnly:true},()=>!closed&&phase===outcome&&s===endedAttempt);
  }
  if(endless){
   setGdText(readout,clock(ticks*step));
   message.textContent='Saving your endless run…';
   sendEndlessResult();
   if(won)burst(s.x,s.y,26,color);
  }else if(won){
   finalSave=persist(100,key);setGdText(readout,breakwater||!remix.finish?'100%':remix.finish+'% · CUT!');
   message.textContent=breakwater?'Breakwater cleared.':practice?'Finale cleared in practice.':remix.quote;
   burst(s.x,s.y,26,color);
  }else{
   const n=displayed(),wrong=remix.mark==='KEY'&&s.x>=course.end;
   setGdText(readout,n+'%');finalSave=persist(n,key);
   const retryHint=breakwater?'Hit '+(s.contact==='ramp'?'a ramp.':s.contact==='saw'?'a saw.':'the '+s.contact+'.'):
    wrong?'Wrong key.':s.x>=course.end&&course.finale?'Tap all three pink orbs.':s.x>=course.end&&course.requiredOrbs?(ufo?'Tap each orb inside its portal.':'Tap each blue orb.'):'';
   message.textContent=retryHint;
  }
  action(endless?'Try endless again':won?'Replay level':'Retry',()=>gamePause.restart(()=>start(practice)),'retry');
  if(course.finale)action(practice?'Start full level':'Practice finale',()=>start(!practice));
  action('Back to levels',leave);resultPanel.controls(buttons);
  if(died)resultPanel.retryOnCrash(()=>start(practice,true),deathAt);
  const animateResults=now=>particles.length||now-deathAt<arcadeDeathDuration*1000||now-clearAt<arcadeClearDuration*1000;
  let at=performance.now();
  function settle(now){
   if(closed||phase==='running'||phase==='starting')return;
   stepParticles(Math.min(.05,(now-at)/1000));at=now;draw(now);
   if(animateResults(now))frame=requestAnimationFrame(settle);
  }
  draw(at);if(animateResults(at))frame=requestAnimationFrame(settle);
 }
 function onClear(){
  if(!limbo){finish(true);return;}
  phase='key';pad.hidden=true;resetInput();
  setGdText(readout,'99%');message.textContent='Choose a key slot or press 1–8.';
  buttons.replaceChildren();draw();keyFinale.choose();
 }
 function noteTrail(x,y){
  const tip=s.trace.at(-1);
  if(tip?.[0]===x&&tip[1]===y)return;
  s.trace.push([x,y]);if(s.trace.length>(reduced?5:23))s.trace.shift();
 }
 function stepFlight(state,dt,onCorner){
  if(breakwater)return stepWaveTurns(state,dt,span=>stepBreakwaterWave(state,span),onCorner,step);
  return advanceRunner(state,course,remix,dt,onCorner);
 }
 function advanceTo(now,deferImpact=false){
  if(phase!=='running'||closed||pendingWaveCrash||now<=last)return;
  const frameTime=(now-last)/1000;
  // A stalled tab did not show those frames. Never fly a quarter second on
  // its last known button state in one paint.
  const elapsed=frameTime>.075&&!course.musicContinuous?1/30:frameTime;
  last=now;
  if(course.musicSync&&music){
   const from=songProgress()+carry,to=from+elapsed;
   if(from<course.musicLead?.until&&to>=course.musicLead.until)music.start({seek:remixMusicTime(course,to)});
   else if(frameTime>elapsed)music.align(remixMusicTime(course,to),course.finale?.04:undefined);
  }
  if(launch){
   launch=Math.max(0,launch-elapsed);
   if(!launch){
    setGdText(attemptLabel,practice?'Finale practice':'Attempt '+attempt);
    message.textContent=instruction+orbHint;
   }
   return;
  }
  carry+=elapsed;
  while(carry>=step&&phase==='running'){
   if(course.mode==='wave'){
    const {x,y,time,vy,angle,passed,held,mini,dual,gravity,radius,contact,event,waveSteered,pickedKeys,lastKey}=s;
    waveHistory.push({at:now-carry*1000,ticks,state:{x,y,time,vy,angle,passed,held,mini,dual,gravity,radius,contact,event,
     waveSteered,pickedKeys,lastKey,waveTurns:s.waveTurns.slice()}});
    if(waveHistory.length>55)waveHistory.shift();
   }
   const {passed,x,y,pickedKeys}=s;
   const status=course.mode==='wave'?stepFlight(s,step,(x,y)=>{
    if(!s.dual||course.dualWave)keepWavePoint(s.trace,x,y,maxRunnerPlayerX);
   }):advanceRunner(s,course,remix,step);
   ticks++;carry-=step;stepParticles(step);
   if(s.passed!==passed&&course.mode!=='cube')burst(s.x-10,s.y,5,avatar.color);
   if(s.pickedKeys>pickedKeys&&keysRemaining>0)burst(s.lastKey.x,s.lastKey.y,17,'#9ae6ff');
   if(s.event==='orb'){
    burst(s.lastOrb.x,s.lastOrb.y,15,s.lastOrb.gravity?'#68ddff':'#ff9ed8');
   }else if(s.event==='jump'){
    burst(s.x,s.y+9*(ufo?s.gravity:1),6,avatar.color);
   }else if(s.event==='mini'||s.event==='flip'){
    burst(s.x,s.y,21,'#ffa0fc');
   }else if(s.event==='gravityPortal'){
    burst(s.x,s.y,17,s.gravity<0?'#ffdb58':'#7de7ff');
    message.textContent=s.gravity<0?'Hold to dive. Release to climb.':instruction;
   }else if(s.event==='dual'||s.event==='dualExit'){
    if(!course.dualWave)s.trace.length=0;
    const axis=course.dualAxis;
    const tint=s.event==='dual'?'#ffd58c':'#7de7ff';
    burst(s.x,s.y,14,tint);burst(s.x,2*axis-s.y,14,tint);
    message.textContent=course.dualWave?instruction:'Hold to bring the ships together. Release to spread them apart.';
   }else if(s.event==='speed'||s.event==='ufoPortal'||s.event==='wavePortal'){
    if(s.event==='ufoPortal')s.trace.length=0;
    burst(s.x,s.y,10,color);
   }
   if(course.mode==='wave'&&(!s.dual||course.dualWave)){
    if(!s.trace.length)keepWavePoint(s.trace,x,y,maxRunnerPlayerX);
    keepWavePoint(s.trace,s.x,s.y,maxRunnerPlayerX);
   }else if(Math.floor(s.time*64)!==Math.floor((s.time-step)*64)){
    if(course.mode==='ship'||s.dual)noteTrail(...shipTrailPoint(s));else noteTrail(s.x,s.y);
   }
   if(status==='crash'){
    if(deferImpact&&course.mode==='wave')pendingWaveCrash=true;else finish(false);
    return;
   }
   if(status==='clear'){onClear();return}
   collectCheckpoint();
  }
 }
 function tick(now){
  if(pendingWaveCrash){pendingWaveCrash=false;finish(false);return;}
  advanceTo(now,true);
  if(closed||phase!=='running')return;
  if(!pendingWaveCrash)draw(now);
  const progress=endless?endlessProgress():displayed()+'%';
  if(progress!==lastPercent){setGdText(readout,progress);lastPercent=progress}
  frame=requestAnimationFrame(tick);
 }
 // Practice skips the opening phrase while keeping the same finale clock.
 function songProgress(){return s.time+(practice?course.finale/course.speed:0);}
 function running(){
  waveHistory.length=0;pendingWaveCrash=false;lastInputAt=performance.now();
  phase='running';alternative.play();gamePause.running(true);pad.hidden=false;buttons.replaceChildren();
  message.textContent=s.dual&&!course.dualWave?'Hold to bring the ships together. Release to spread them apart.':
   course.mode==='wave'&&s.gravity<0?'Hold to dive. Release to climb.':(launch?'Get ready. ':'')+instruction+orbHint;
  if(course.musicSync)music?.start({seek:remixMusicTime(course,songProgress())});else music?.start();
  canvas.focus({preventScroll:true});last=performance.now();carry=0;frame=requestAnimationFrame(tick);
  if(document.hidden)pause();
 }
 async function start(isPractice=false,automatic=false){
  if(!['ready','lost','won'].includes(phase))return;
  cancelAnimationFrame(frame);keyFinale?.close();keyFinale=null;
  resultPanel.reset();attemptLabel.removeAttribute('data-crashed');
  if(phase!=='ready')sound.stop();
  sound.playGameStart({level:.62});
  phase='starting';message.textContent='';buttons.replaceChildren();resultPanel.loading('Preparing attempt');
  sound.prepareGame('gdDeath');
  sound.prepareGame('gdComplete');
  if(endless)sound.prepareGame('gdDemonKey');
  const audioReady=music?.prime();
  try {
   if(finalSave)await finalSave;
   if(saw){
    if(saw.complete&&!saw.naturalWidth)saw.src=drillSprites.saw;
    await saw.decode();
   }
   const session=breakwater||isPractice?null:await onStart(mode);
   if(course.musicSync)await audioReady;
   if(closed)return;
   if(limbo&&!Number.isInteger(session?.keySeed))throw Error('Refresh the page to play the updated LIMBO.');
   token=session?.token||null;
   ticks=0;trace=[];traceStart=0;particles.length=0;deathAt=clearAt=-Infinity;
   finalSave=null;keysEarned=0;xpEarned=0;highWater=0;
   if(endless){
    course=createEndlessCourse(remix,session.seed);paint=makeArt();
    interval=session.interval;keysRemaining=session.keysRemaining;nextCheckpoint=interval+keyCheckpointDelay;
   }else setGdText(readout,'0%');
   practice=isPractice;s=newAttempt(course,practice?course.finale:0);resetInput();
   if(endless)setGdText(readout,endlessProgress());
   alternative.rewind();music?.reset();
   pendingKey=null;
   if(limbo)keyFinale=openLimboFinale(viewport,session.keySeed,(slot,won)=>{
    if(phase==='paused')pendingKey=[won,slot];else finish(won,slot);
   });
   attempt++;launch=automatic||course.musicSync||course.waveRunway?0:launchTime;setGdText(attemptLabel,'Attempt '+attempt);resultPanel.attempt();
   lastPercent=-1;draw();running();
  } catch(error){
   if(closed)return;
   music?.pause();
   resultPanel.loading();phase='ready';message.textContent=error.message;action('Try again',()=>start(isPractice),'retry').focus({preventScroll:true});
  }
 }
 function pause(){
  if(phase!=='running'&&phase!=='key')return;
  if(pendingWaveCrash){pendingWaveCrash=false;finish(false);return;}
  alternative.pause();music?.pause();pausedFrom=phase;
  phase='paused';gamePause.running(false);pad.hidden=true;resetInput();cancelAnimationFrame(frame);
  message.textContent='Paused';background?.update(songProgress(),false,reduced);limboBackdrop?.update(s.time,false);
  buttons.replaceChildren();gamePause.show();
 }
 function resume(){
  if(pausedFrom!=='key'){running();return;}
  phase='key';gamePause.running(true);
  message.textContent='Choose a key slot or press 1–8.';
  if(pendingKey)finish(...pendingKey);
 }
 function restart(){
  if(endless)sendEndlessResult();
  phase='lost';
  void start(practice);
 }
 function hidden(){
  if(document.hidden){
   if(phase==='starting')music?.pause();else pause();
  }
 }
 function inputAt(time,pressed){
  const now=performance.now(),at=Math.max(lastInputAt,Math.min(time,now));
  lastInputAt=at;
  if(course.mode==='wave'&&at<last){
   const index=waveHistory.findLastIndex(sample=>sample.at<=at);
   if(index>=0){
    const saved=waveHistory[index];
    Object.assign(s,saved.state);ticks=saved.ticks;last=saved.at;carry=0;
    waveHistory.length=index;pendingWaveCrash=false;
    while(s.trace.length&&s.trace.at(-1)[0]>=s.x)s.trace.pop();
    if(s.dual&&!course.dualWave)noteTrail(...shipTrailPoint(s));else keepWavePoint(s.trace,s.x,s.y,maxRunnerPlayerX);
   }
  }
  if(pendingWaveCrash)return;
  advanceTo(at,course.mode==='wave');
  if(phase!=='running'||pendingWaveCrash)return;
  if(course.mode==='wave'){
   if((s.waveTurns.at(-1)?.[1]??s.held)!==pressed){
    control('wave',[Math.max(s.waveTurns.at(-1)?.[0]??0,Math.min(1,carry/step)),pressed]);
   }
  }else if(pressed)control('press');
  else if(s.held)control('held',false);
 }
 const input=bindRunnerControls({surface:canvas,pad,dialog,isRunning:()=>phase==='running',
  onPress:time=>inputAt(time,true),onHeld:(_,time)=>inputAt(time,false),onPause:pause});
 document.addEventListener('visibilitychange',hidden);
 dialog.querySelector('[data-close]').onclick=leave;
 const hitboxButton=dialog.querySelector('[data-hitboxes]');
 if(hitboxButton)hitboxButton.onclick=()=>{
  hitboxes=!hitboxes;hitboxButton.setAttribute('aria-pressed',String(hitboxes));
  if(phase==='running')canvas.focus({preventScroll:true});
  draw();
 };
 const observer=new ResizeObserver(resize);observer.observe(viewport);
 dialog.addEventListener('close',()=>{
  closed=true;resultPanel.reset();
  if(endless)sendEndlessResult();
  keyFinale?.close();limboBackdrop?.close();background?.close();alternative.destroy();music?.close();input.dispose();observer.disconnect();cancelAnimationFrame(frame);sound.stop({finishEffects:true});
  document.removeEventListener('visibilitychange',hidden);dialog.remove();
 },{once:true});
 resize();message.textContent=breakwater?instruction:
  (endless?'Steer into Demon Keys. Each course pays up to five per UTC day across Normal and Endless.':remix.hint)+' '+instruction;
 action(endless?'Start endless':'Start level',()=>start(),'gamePlay').focus({preventScroll:true});
 if(course.finale)action('Practice finale',()=>start(true));
 guide.welcome();
 return dialog;
}
