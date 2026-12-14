import {arcadeTrack} from './arcade-track.js';
import {watchGameMusic} from './game-music-focus.js';
import {arcadeExitSound,mountArcadeResult} from './arcade-result.js';
import {arcadePauseButton,mountArcadePause} from './arcade-pause.js';
import {gdText,setGdText} from './gd-text.js';
import {musicButton} from './arcade-settings.js';
import {musicVolume,onAudioLevels} from './audio-levels.js';
import {ico,setGameAction} from './icons.js';
import {starterCube} from './cube-catalog.js';
import {arcadeCubePortrait} from './arcade-cube-art.js';
import {bindRunnerControls} from './remix-controls.js';
import {drawWave,drawWaveTrail,keepWavePoint,waveAngle} from './remix-wave.js';
import {arcadeBeatAt} from './arcade-rhythm.js';
import {arcadeDeathDuration,drawArcadeDeath} from './arcade-effects.js';
import {createTidalWaveSprite} from './tidal-wave-art.js';
import {tidalCubeRadius,tidalPortalApproachX} from './tidal-cube-intro.js';
import {newTidalWave,sampleTidalFlight,stepTidalWave,tidalInput,tidalLength,tidalOutroTick,tidalRecordingLength,tidalScrollSpeed,tidalFlightEdge,tidalStep,tidalWidth,tidalHeight,tidalX,tidalVideoFps,tidalVideoMode} from './tidal-video-rules.js';

const source='/arcade-video/tidal-wave.mp4';
const waveDuration=Math.ceil(tidalLength/tidalStep);
const introInstructions='Tap when your cube reaches each orb.';
const transitionInstruction='Hold as you enter the wave portal to climb.';
const cubeInstructions=[
 introInstructions,
 'Tap the first green orb to flip gravity.',
 'Tap the lower green orb to flip back.',
 'Tap each pink orb to jump.',
 'Tap the last pink orb.',
 transitionInstruction
];
const waveInstructions='Hold to climb. Release to dive. Keep the wave clear of the dark floor and ceiling.';

export function createTidalRunClock(){
 let elapsed=0,started=null,lastSample=null;
 const time=now=>elapsed+(started===null?0:Math.max(0,now-started)/1000);
 return {
  time,
  sample(now){
   if(lastSample!==null&&started!==null&&now-lastSample>75)started+=now-lastSample-1000/30;
   lastSample=Math.max(lastSample??now,now);
   return time(now);
  },
  resume(now){if(started===null){started=now;lastSample=now;}},
  pause(now){elapsed=time(now);started=null;lastSample=null;}
 };
}

let recording;
function bufferedRecording(){
 recording??=fetch(source).then(response=>{
  if(!response.ok)throw Error('Recording unavailable.');
  return response.blob();
 }).catch(error=>{recording=null;throw error;});
 return recording;
}

const tickPortion=(run,time)=>Math.max(0,Math.min(1,time/tidalStep-run.tick));

export function recordTidalHold(run,trace,held,time){
 const kind=run.form==='wave'?'wave':'held';
 const value=kind==='wave'?[tickPortion(run,time),held]:held;
 tidalInput(run,kind,value);
 trace.push([run.tick,kind,value]);
}

// Keep a short runway for delayed hardware input. All fields below are the
// wave state advanced by one fixed tick; cube and course data stay shared.
export function tidalFlightHistory(){
 const samples=[];
 return {
  record(run){
   samples.push({tick:run.tick,y:run.y,distance:run.distance,held:run.held,mini:run.mini,portal:run.portal,turns:run.turns.slice()});
   if(samples.length>36)samples.shift();
  },
  restore(run,tick){
   const index=samples.findIndex(sample=>sample.tick===tick);
   if(index<0)return false;
   Object.assign(run,samples[index],{crashReason:null,impactTime:undefined});
   samples.length=index;
   return true;
  }
 };
}

function paintCube(ctx,cube,avatar,icon){
 const r=tidalCubeRadius;
 ctx.save();ctx.translate(tidalX,cube.y);ctx.rotate(cube.angle);
 ctx.scale(1,cube.gravity);
 ctx.shadowBlur=cube.orbContact?20:13;
 ctx.shadowColor=cube.orbContact==='green'?'#7fff70':cube.orbContact==='pink'?'#ff8cee':avatar.color;
 if(icon.naturalWidth)ctx.drawImage(icon,-r,-r,r*2,r*2);
 else{
  ctx.fillStyle=avatar.color;ctx.fillRect(-r,-r,r*2,r*2);
  ctx.fillStyle='#131b33';ctx.fillRect(-r*.6,-r*.6,r*1.2,r*1.2);
 }
 ctx.restore();
}

function paintOutro(ctx,time){
 ctx.fillStyle='#0b2547';ctx.fillRect(0,0,tidalWidth,tidalHeight);
 const speed=tidalScrollSpeed(time+tidalStep);
 for(const upper of [true,false]){
  const outside=upper?0:tidalHeight;
  ctx.beginPath();
  for(let x=0;x<=tidalWidth;x+=8){
   const tick=(time+(x-tidalX)/speed)/tidalStep;
   const y=tidalFlightEdge(tick,upper);
   if(x)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.strokeStyle='#80edff';ctx.lineWidth=3;ctx.stroke();
  ctx.lineTo(tidalWidth,outside);ctx.lineTo(0,outside);ctx.closePath();
  ctx.fillStyle=upper?'#091724':'#102646';ctx.fill();
 }
}

export function openTidalVideo(remix,{avatar=starterCube,sound,onStart,onResult}){
 const dialog=document.createElement('dialog');
 dialog.className='runner-modal tidal-video';
 dialog.setAttribute('aria-label',remix.name);
 dialog.style.setProperty('--remix',remix.color);
 dialog.innerHTML='<div class="runner-bar"><div class="runner-title"><div><span>MINI GAMES · NORMAL</span><h2>'+gdText('Tidal Wave')+'</h2></div></div>'+
  '<div class="minigame-actions">'+musicButton+arcadePauseButton+
  '<button type="button" data-tidal-close aria-label="Close level" title="Close level">'+ico('exit')+'</button></div></div>'+
  '<div class="tidal-stage-slot"><div class="runner-frame tidal-stage"><video playsinline preload="auto" aria-hidden="true"></video>'+
  '<canvas width="'+tidalWidth+'" height="'+tidalHeight+'" tabindex="0" aria-label="Tidal Wave course. Use Space, mouse, or touch to tap the orbs. Hold to climb in wave form."></canvas>'+
  '<div class="runner-status"><span class="runner-attempt" data-size>CUBE</span><span class="runner-progress">0%</span></div></div></div>'+
  '<div class="runner-controls"><div class="runner-message" role="status"></div><button type="button" class="runner-touch game-touch" hidden>Hold to climb</button>'+
  '<div class="runner-buttons"><button type="button" data-tidal-action disabled>Loading…</button></div></div>';
 const video=dialog.querySelector('video'),canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 const output=dialog.querySelector('.runner-message'),readout=dialog.querySelector('.runner-progress'),size=dialog.querySelector('[data-size]');
 const action=dialog.querySelector('[data-tidal-action]');
 const unwatchMusic=watchGameMusic(video);
 const resultPanel=mountArcadeResult(dialog.querySelector('.runner-frame')),exitLevel=arcadeExitSound(dialog,sound);
 const actions=action.parentElement;
 const back=document.createElement('button');back.type='button';setGameAction(back,'Back to levels');back.onclick=exitLevel;back.hidden=true;actions.append(back);
 const pad=dialog.querySelector('.runner-touch');
 const touch=matchMedia('(pointer:coarse)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const icon=arcadeCubePortrait(avatar),sprite=createTidalWaveSprite(avatar),waveStyle={skin:avatar,scale:1};
 let phase='buffering',run=newTidalWave(),trace=[],trail=[],token,frame=null,recordingUrl;
 let finishSave=null;
 let primingAudio=false,closed=false,held=false,announceAttempt=false;
 let burstAt=-Infinity,lastPaintedTime=0,lastInputTime=0,nextSync=0;
 let playClock=createTidalRunClock(),pendingImpact=false;
 let history=tidalFlightHistory();
 const trailPoint=(x,y)=>keepWavePoint(trail,x,y,tidalX);
 const alternative=arcadeTrack(null,sound,'gd-86407629');
 alternative.onChange(syncAudio);
 const gamePause=mountArcadePause(dialog,{sound,music:alternative,pause,resume:play,retry:start,leave:exitLevel,exit:exitLevel,
  pauseRetry:resultPanel.pauseRetry});
 function syncAudio(){
  video.muted=alternative.custom||!sound.enabled||!musicVolume(1);
  video.volume=primingAudio?0:musicVolume(1);
 }
 function paint(now=performance.now(),mediaTime=run.tick*tidalStep){
  const time=run.tick*tidalStep;
  lastPaintedTime=mediaTime;
  // Clear just the overlay, leaving the video and its clock under the player.
  ctx.clearRect(0,0,tidalWidth,tidalHeight);
  if(!reduced&&phase==='running'){
   const beat=arcadeBeatAt('tidal',mediaTime);
   if(beat?.pulse){
    ctx.save();ctx.globalAlpha=beat.pulse*.10;ctx.fillStyle=remix.color;
    ctx.fillRect(0,0,tidalWidth,tidalHeight);ctx.restore();
   }
  }
  const isWave=run.form==='wave';
  if(run.tick>=tidalOutroTick)paintOutro(ctx,phase==='crash'?run.impactTime??time:Math.max(time,mediaTime));
  if(phase==='crash'){
   drawArcadeDeath(ctx,{x:tidalX,y:isWave?run.y:run.cube.y,age:(now-burstAt)/1000,skin:avatar,scale:run.mini?.62:1,reduced});
  }else if(isWave){
   const portion=phase==='running'||phase==='paused'?tickPortion(run,mediaTime):0;
   const points=trail.slice();
   const flight=sampleTidalFlight(run,portion,(x,y)=>points.push([x,y]));
   drawWaveTrail(ctx,points,{...waveStyle,scroll:flight.x-tidalX,tip:[flight.x,flight.y],mini:flight.mini});
   drawWave(ctx,{...waveStyle,x:tidalX,y:flight.y,angle:waveAngle(flight.held,flight.mini),mini:flight.mini,sprite});
  }else if(run.form==='cube'||run.form==='transition'&&run.cube.x>=tidalPortalApproachX)paintCube(ctx,run.cube,avatar,icon);
  const formLabel=run.form==='cube'?'CUBE':run.form==='transition'?'GET READY':run.mini?'MINI WAVE':'WAVE';
  const percentLabel=(phase==='clear'?100:Math.min(99,Math.floor(time/tidalLength*100)))+'%';
  setGdText(size,formLabel);
  setGdText(readout,percentLabel);
 }
 function updateControls(){
  pad.textContent=run.form==='cube'?'Tap orb':'Hold to climb';
  pad.hidden=phase!=='running'||!touch.matches;
 }
 function instructions(){
  if(run.form==='wave')return waveInstructions;
  if(run.form==='transition')return transitionInstruction;
  if(run.cube.missedOrb)return 'Missed the '+run.cube.missedOrb+' orb.';
  return cubeInstructions[run.cube.nextOrb];
 }
 function show(next,message){
  const waiting=next==='loading'||next==='buffering';
  phase=next;resultPanel.loading(waiting?message:'');output.textContent=waiting?'':message;back.hidden=next!=='crash'&&next!=='clear';
  if(next==='running')alternative.play();else alternative.pause();
  gamePause.running(next==='running');
  action.hidden=next==='running'||next==='paused'||waiting;
  updateControls();
  action.disabled=next==='loading'||next==='buffering';
  if(action.disabled)setGameAction(action,'Loading…');
  else if(next==='ready')setGameAction(action,'Start','gamePlay');
  else setGameAction(action,next==='clear'?'Replay level':'Retry','retry');
  paint(performance.now(),Math.max(lastPaintedTime,run.tick*tidalStep));
  if(next==='paused')gamePause.show();
 }
 function finish(result){
  if(phase!=='running')return;
  pendingImpact=false;playClock.pause(performance.now());
  video.pause();stopFrame();
  const impact=run.impactTime??run.tick*tidalStep;
  if(result==='crash'&&impact<tidalRecordingLength&&Math.floor(video.currentTime*tidalVideoFps)!==Math.floor(impact*tidalVideoFps))video.currentTime=impact;
  const attempt=token;
  const reason=run.crashReason;
  const isWave=run.form==='wave',message=isWave?'The wave hit the '+reason+'.':reason;
  input.reset();
  if(result==='crash'){
   resultPanel.showCrash(size);
   trail.length=0;
   burstAt=performance.now();
  }
  if(result==='clear')resultPanel.clear();
  show(result,result==='clear'?'Tidal Wave cleared!':message);
  sound.playGameReady?.(result==='clear'?'gdComplete':'gdDeath',{level:result==='clear' ? .80 : .76,recordedOnly:true},()=>!closed&&phase===result&&token===attempt);
  scheduleFrame();
  resultPanel.controls(actions);
  if(result==='crash')resultPanel.retryOnCrash(start,burstAt);
  finishSave=onResult(attempt,{ticks:run.tick,trace:trace.slice()}).then(receipt=>{
   if(closed||token!==attempt||!receipt)return;
   if(receipt.newBest)resultPanel.best(receipt.percent+'%');
   if(!receipt.cleared)return;
   const prizes=[];
   if(receipt.demonKeys)prizes.push('+'+receipt.demonKeys+' Demon Keys');
   if(receipt.playerXpEarned)prizes.push('+'+receipt.playerXpEarned+' XP');
   if(prizes.length)output.textContent='Tidal Wave cleared! '+prizes.join(' · ');
  }).catch(()=>{if(!closed&&token===attempt)output.textContent+=' Your record could not be saved.'});
 }
 function advance(target,deferImpact=false){
  while(phase==='running'&&run.tick<target){
   const form=run.form,orb=run.cube.nextOrb,missed=run.cube.missedOrb;
   if(form==='wave')history.record(run);
   const status=stepTidalWave(run,trailPoint);
   if(run.cube.nextOrb!==orb){
    output.textContent=instructions();
   }
   if(run.cube.missedOrb!==missed)output.textContent=instructions();
   if(run.form!==form){
    updateControls();
    output.textContent=instructions();
    if(run.form==='wave'){
     trailPoint(run.distance,run.y);
    }
   }
   if(status==='crash'&&form==='wave'&&deferImpact){pendingImpact=true;return;}
   if(status)finish(status);
  }
 }
 function scheduleFrame(){
  const animatingCrash=phase==='crash'&&performance.now()-burstAt<arcadeDeathDuration*1000;
  if(closed||frame!==null||phase!=='running'&&!animatingCrash)return;
  frame=requestAnimationFrame(draw);
 }
 function stopFrame(){
  if(frame===null)return;
  cancelAnimationFrame(frame);
  frame=null;
 }
 const ticksAt=time=>time>=tidalLength?waveDuration:Math.floor(time/tidalStep+1e-7);
 function syncRecording(time){
  if(time>=tidalRecordingLength||time<nextSync||video.seeking||video.ended||video.readyState<2)return;
  nextSync=time+.25;
  const difference=time-video.currentTime;
  // Sync the backdrop to flight. Input and collision timing use the run clock.
  if(Math.abs(difference)>.16){video.currentTime=time;video.playbackRate=1;}
  else video.playbackRate=Math.abs(difference)>.026?1+Math.max(-.04,Math.min(.04,difference*.55)):1;
 }
 function draw(now){
  frame=null;
  if(phase==='crash'){
   paint(now);
   scheduleFrame();
   return;
  }
  if(phase!=='running')return;
  if(pendingImpact){finish('crash');return;}
  const time=Math.max(lastInputTime,playClock.sample(now)),target=ticksAt(time);
  if(target>run.tick)advance(target,true);
  if(phase==='running'){
   syncRecording(time);
   if(!pendingImpact)paint(now,time);
  }
  scheduleFrame();
 }
 function changeHeld(next,eventTime){
  if(phase!=='running'||next===held)return;
  const now=performance.now();
  playClock.sample(now);
  const when=Math.max(lastInputTime,playClock.time(eventTime>0?Math.min(eventTime,now):now));
  const target=ticksAt(when);
  // A browser can deliver pointerup after painting its timestamp. Rebuild the
  // unfinished flight from that tick instead of prolonging the old hold.
  if(target<run.tick&&run.form==='wave'){
   if(history.restore(run,target)){
    pendingImpact=false;
    while(trail.length&&trail.at(-1)[0]>=run.distance)trail.pop();
    trailPoint(run.distance,run.y);
   }
  }
  if(pendingImpact){finish('crash');return;}
  if(target>run.tick)advance(target);
  if(phase!=='running')return;
  lastInputTime=when;
  held=next;
  recordTidalHold(run,trace,next,when);
 }
 function pause(){
  if(phase!=='running')return;
  if(pendingImpact){finish('crash');return;}
  const now=performance.now(),time=playClock.sample(now);
  changeHeld(false,now);advance(ticksAt(time));
  if(phase!=='running')return;
  playClock.pause(now);paint(now,time);
  input.reset();video.pause();stopFrame();
  show('paused','Paused.');
 }
 function play(){
  show('loading','Starting Tidal Wave…');
  const playback=run.tick>=tidalOutroTick?Promise.resolve():video.play();
  playback.then(()=>{
   if(closed||phase!=='loading')return;
   if(document.hidden){video.pause();show('paused','Paused.');return;}
   playClock.resume(performance.now());nextSync=0;
   show('running',instructions());
   if(announceAttempt){announceAttempt=false;resultPanel.attempt();}
   canvas.focus({preventScroll:true});scheduleFrame();
  }).catch(()=>{
   if(!closed&&phase==='loading')show('paused','Choose Continue to play the recording.');
  });
 }
 const input=bindRunnerControls({surface:canvas,pad,dialog,isRunning:()=>phase==='running',onPress:time=>changeHeld(true,time),onHeld:changeHeld,onPause:pause});
 async function start(){
  if(!recordingUrl){prepareRecording();return;}
  if(!['ready','paused','crash','clear','error'].includes(phase))return;
  resultPanel.reset();
  size.removeAttribute('data-crashed');
  if(phase!=='ready')sound.stop();
  sound.playGameStart({level:.62});
  sound.prepareGame?.('gdDeath');
  sound.prepareGame?.('gdComplete');
  stopFrame();input.reset();
  playClock=createTidalRunClock();
  run=newTidalWave();trace=[];trail=[];history=tidalFlightHistory();pendingImpact=false;token=undefined;burstAt=-Infinity;held=false;
  lastPaintedTime=0;lastInputTime=0;
  show('loading','Preparing the recorded flight…');
  if(video.error)video.load();
  video.currentTime=0;video.playbackRate=1;
  // Ask for playback on the Start gesture. Wait for the verified attempt before advancing the course.
  primingAudio=true;video.volume=0;
  const priming=video.play().then(()=>{
   video.pause();
   if(!closed)video.currentTime=0;
  },()=>{});
  try{
   if(finishSave)await finishSave;
   if(closed||phase!=='loading')return;
   const [session]=await Promise.all([onStart(tidalVideoMode),priming]);
   if(closed||phase!=='loading')return;
   token=session.token;announceAttempt=true;
   if(document.hidden)show('paused','Paused.');else play();
  }catch(error){
   if(!closed&&phase==='loading'){
    video.pause();show('ready',error.message);
   }
  }finally{primingAudio=false;syncAudio();}
 }
 function visibilityChanged(){
  if(!document.hidden)return;
  if(phase==='loading')video.pause();else pause();
 }
 async function prepareRecording(){
  show('buffering','Loading the Tidal Wave recording…');
  try{
   const blob=await bufferedRecording();
   if(closed)return;
   recordingUrl=URL.createObjectURL(blob);
   video.src=recordingUrl;video.load();
   show('ready',introInstructions);
   action.focus({preventScroll:true});
  }catch{
   if(!closed)show('error','The recording could not load. Try again.');
  }
 }
 video.addEventListener('error',()=>{if(!closed){video.pause();stopFrame();show('error','The recording could not load. Try again.')}});
 dialog.querySelector('.runner-bar [data-music-toggle]').addEventListener('click',()=>{
  if(phase==='running')canvas.focus({preventScroll:true});
 });
 action.onclick=()=>gamePause.restart(start);
 dialog.querySelector('[data-tidal-close]').onclick=exitLevel;
 dialog.addEventListener('close',()=>{
  closed=true;resultPanel.reset();stopFrame();input.dispose();
  alternative.destroy();unwatchMusic();unwatchVolume();document.removeEventListener('gdlb-game-sound',syncAudio);
  document.removeEventListener('visibilitychange',visibilityChanged);
  video.pause();video.removeAttribute('src');video.load();dialog.remove();
  if(recordingUrl)URL.revokeObjectURL(recordingUrl);
  sound.stop({finishEffects:true});
 },{once:true});
 const unwatchVolume=onAudioLevels(syncAudio);
 document.addEventListener('gdlb-game-sound',syncAudio);
 document.addEventListener('visibilitychange',visibilityChanged);
 icon.addEventListener('load',()=>{if(!closed&&phase!=='running')paint();},{once:true});
 sound.stop();syncAudio();
 document.body.append(dialog);dialog.showModal();
 prepareRecording();
 return dialog;
}
