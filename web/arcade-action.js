import {arcadeCutout,arcadeSprites} from './arcade-sprites.js';
import {arcadeCubePortrait} from './arcade-cube-art.js';
import {onAudioLevels} from './audio-levels.js';
import {ico,setGameAction} from './icons.js';
import {gdText,setGdText} from './gd-text.js';
import {watchGameMusic} from './game-music-focus.js';
import {gravitySwitch,sawRunner} from './arcade-action-ground.js';
import {jetCircuit,pulseSteps} from './arcade-action-flight.js';

const W=900,H=420,step=1/120;
const difficulties=['easy','normal','hard'];

export const arcadeActionGames=[
 {id:'saw-runner',title:'Saw Runner',mode:'Cube',description:'Jump over saws and spikes. Catch crystals and ride out the whole song.',
  controls:'Space, Up, or tap to jump. Time jumps over single and paired saws. Stay low under the hanging blades.',
  touch:'Jump',goal:'Reach the finish',cover:'/arcade-art/circuit-backdrop.webp',mark:'/interface-art/mine/gd/gear.webp',accent:'#5be6ff',
  music:'/arcade-audio/sonic-wave-full.mp3',track:'Sonic Blaster · F-777',trackUrl:'https://www.newgrounds.com/audio/listen/574484'},
 {id:'gravity-switch',title:'Gravity Switch',mode:'Ball',description:'Switch between the floor and ceiling to dodge hazards and collect crystals.',
  controls:'Space, Up, or tap to flip gravity from either rail. Switch early to cross safely before an obstacle.',
  touch:'Flip gravity',goal:'Reach the finish',cover:'/arcade-art/facets-backdrop.webp',mark:arcadeSprites.ball,accent:'#ffc584'},
 {id:'jet-circuit',title:'Jet Circuit',mode:'Ship',description:'Weave through ring gates and dodge the gears on the flight path.',
  controls:'Hold Space or touch to climb. Release to descend. Up/W and Down/S give you direct lift.',
  touch:'Hold to climb',goal:'Fly through the circuit',cover:'/arcade-art/observatory-backdrop.webp',mark:arcadeSprites.ship,accent:'#8affc2'},
 {id:'pulse-steps',title:'Pulse Steps',mode:'Rhythm',description:'Tap orbs on the beat and build a streak through rhythmic patterns.',
  controls:'Press Space or tap once when each orb reaches the bright timing line. Watch for quick pairs on Hard.',
  touch:'Tap on the beat',goal:'Finish the rhythm',cover:'/arcade-art/facets-backdrop.webp',mark:'/interface-art/arena/pink-orb.webp',accent:'#f6a0ef'}
];

const games={'saw-runner':sawRunner,'gravity-switch':gravitySwitch,'jet-circuit':jetCircuit,'pulse-steps':pulseSteps};
const artPaths={cube:'/assets/player-cube.png',ship:arcadeSprites.ship,ball:arcadeSprites.ball,
 orb:'/interface-art/arena/pink-orb.webp',blueOrb:arcadeSprites.blueOrb,gear:'/interface-art/mine/gd/gear.webp',
 crystal:'/interface-art/mine/gd/crystal.webp',block:'/arcade-art/normal-block.webp'};

function loadArt(cover,avatar,redraw){
 const art=Object.fromEntries(Object.entries({...artPaths,bg:cover}).map(([key,src])=>{
  const image=new Image();image.decoding='async';image.addEventListener('load',redraw,{once:true});image.src=src;
  return [key,image];
 }));
 if(avatar?.icon)art.cube=arcadeCubePortrait(avatar,redraw,{glow:false});
 for(const key of ['ship','ball'])arcadeCutout(artPaths[key]).then(cutout=>{
  if(!cutout)return;
  const image=new Image();image.onload=()=>{art[key]=image;redraw();};image.src=cutout.toDataURL();
 }).catch(()=>{});
 return art;
}

function actionPanel(game){
 const audio=game.music?`<button type="button" class="arcade-action-icon" data-action-music aria-label="Mute soundtrack">${ico('volume')}</button>`:'';
 const track=game.music?`<a class="arcade-action-track" href="${game.trackUrl}" target="_blank" rel="noopener noreferrer">${ico('musicNote')}${game.track}</a>`:'';
 return `<section class="arcade-action" style="--action-accent:${game.accent}">
 <header class="arcade-action-hud">
 <div class="arcade-action-indicators"><span>Attempt <b data-action-attempt>1</b></span><span>Score <b data-action-score>0</b></span><span data-action-shields hidden></span></div>
 <div class="arcade-action-hud-buttons">${track}${audio}<button type="button" class="arcade-action-icon" data-action-pause aria-label="Pause (P)" title="Pause (P)" disabled>${ico('pause')}</button></div>
 </header>
 <div class="arcade-action-stage" data-action-stage>
 <canvas data-action-canvas width="${W}" height="${H}" tabindex="0" aria-label="${game.title} playfield"></canvas>
 <div class="arcade-action-overlay" data-action-overlay>
 <div class="arcade-action-message"><h3 data-action-title>${gdText(game.goal)}</h3><p data-action-info>${game.description}</p>
 <button type="button" class="primary" data-action-start>${ico('gamePlay')}${gdText('Start')}</button></div></div></div>
 <progress data-action-progress value="0" max="100" aria-label="Stage progress"></progress>
 <div class="arcade-action-footer"><p>${game.controls} <span>Pause with P.</span></p>
 <button type="button" class="outline arcade-action-touch" data-action-touch disabled>${gdText(game.touch)}</button></div>
 <p data-action-feedback class="arcade-action-sr" role="status"></p>
 </section>`;
}

export function mountArcadeAction(root,{id,difficulty:setting='normal',playSound=()=>{},musicVolume=(base=1)=>base,sfxVolume=(base=1)=>base,sound,avatar}={}){
 const game=arcadeActionGames.find(entry=>entry.id===id);
 if(!game)return ()=>{};
 const mode=games[id],difficulty=difficulties.includes(setting)?setting:'normal';
 const controller=new AbortController(),{signal}=controller;
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const config={difficulty,tier:difficulties.indexOf(difficulty),
  playSound(cue){if(sound?.enabled!==false&&sfxVolume(1)>0)playSound(cue);},get reduceMotion(){return reduceMotion.matches;}};
 root.innerHTML=actionPanel(game);
 const el=name=>root.querySelector('[data-action-'+name+']');
 const canvas=el('canvas'),stage=el('stage'),overlay=el('overlay'),start=el('start'),pause=el('pause'),touch=el('touch');
 const fill=el('progress'),score=el('score'),shields=el('shields'),attemptLabel=el('attempt'),feedback=el('feedback');
 const ctx=canvas.getContext('2d',{alpha:false});
 let state=mode.create(config),phase='ready',attempt=1,last=0,timeBuffer=0,frame=0,closed=false;
 const keys=new Set(),pointers=new Set();
 let pressed=false,songEnabled=true,songFailed=false,musicRequest=0,loadTimeout=null,musicMix=null;
 const audio=game.music?new Audio():null,musicButton=el('music');
 const stopMusicWatch=audio?watchGameMusic(audio):()=>{};
 if(audio){audio.preload='auto';audio.src=game.music;}

 function draw(){if(!closed&&ctx)mode.paint(ctx,state,art,config);}
 const art=loadArt(game.cover,id==='saw-runner'?avatar:null,()=>{if(phase!=='playing')draw();});

 function updateHud(){
  const points=String(Math.floor(state.score||0)),progress=Math.floor(Math.min(1,state.progress||0)*100);
  if(score.textContent!==points)score.textContent=points;
  if(fill.value!==progress){fill.value=progress;fill.setAttribute('aria-valuetext',progress+' percent');}
  const count=state.shields??state.hull??state.lives;
  shields.hidden=!Number.isInteger(count)||phase==='ready';
  if(!shields.hidden&&shields.dataset.count!==String(count)){
   shields.dataset.count=count;
   const label=state.hull!==undefined?'Hull':state.lives!==undefined?'Lives':'Shields';
   shields.textContent=label+' '+count;
  }
 }
 function paintPhase(){
  const playing=phase==='playing',loading=phase==='preparing';
  overlay.hidden=playing;
  pause.disabled=!(playing||phase==='paused');
  pause.innerHTML=ico(playing?'pause':'play');
  pause.setAttribute('aria-label',playing?'Pause (P)':'Resume (P)');
  pause.title=pause.getAttribute('aria-label');
  touch.disabled=!playing;
  start.disabled=loading;
  attemptLabel.textContent=attempt;
  if(playing){feedback.textContent='Attempt '+attempt;updateHud();return;}
  const labels={
   ready:[game.goal,game.description,'Start'],preparing:['Preparing track','Loading Sonic Blaster…','Loading…'],
   paused:['Paused','Resume when you are ready.','Resume'],won:['Course Complete','Final score '+state.score,'Play Again'],
   lost:[game.mode==='Rhythm'?'Rhythm Missed':'Crash','Reached '+Math.floor(state.progress*100)+'% with '+state.score+' points.','Retry']
  };
  const [title,info,label]=labels[phase];
  setGdText(el('title'),title);el('info').textContent=info;
  setGameAction(start,label,phase==='lost'||phase==='won'?'retry':'gamePlay');
  feedback.textContent=phase==='ready'?'':title+'. '+info;
  updateHud();
 }
 function cleanInput(){keys.clear();pointers.clear();pressed=false;}
 function cancelFrame(){cancelAnimationFrame(frame);frame=0;last=0;timeBuffer=0;}
 function syncMusicButton(){
  if(!musicButton)return;
  const audible=songEnabled&&sound?.enabled!==false&&musicVolume(1)>0;
  const label=songFailed?'Retry soundtrack':audible?'Mute soundtrack':'Enable soundtrack';
  musicButton.innerHTML=ico(songFailed?'retry':audible?'volume':'muted');
  musicButton.title=label;musicButton.setAttribute('aria-label',label);musicButton.setAttribute('aria-pressed',String(audible&&!songFailed));
 }
 function syncMusic({rewind=false}={}){
  if(!audio)return;
  musicMix??=sound?.connectMusicElement?.(audio)||null;
  const mixLevel=Math.max(0,Math.min(1,musicVolume(1)));
  audio.volume=musicMix?1:mixLevel;
  audio.muted=mixLevel===0||sound?.enabled===false||!songEnabled;
  syncMusicButton();
  const request=++musicRequest;
  const shouldPlay=(phase==='playing'||phase==='preparing')&&!audio.muted&&!songFailed&&!document.hidden;
  if(rewind){
   try{audio.currentTime=0;}catch{/* Playback starts at zero when metadata arrives. */}
  }
  if(!shouldPlay){
   audio.pause();
   if(phase==='preparing')run();
   return;
  }
  if(!rewind&&audio.paused&&audio.readyState>0&&Math.abs(audio.currentTime-state.time)>.28){
   audio.currentTime=Math.min(state.time,audio.duration||state.time);
  }
  audio.play().then(()=>{if(request===musicRequest&&phase==='preparing')run();},error=>{
   if(request!==musicRequest||closed)return;
   songFailed=error.name!=='AbortError';syncMusicButton();
   if(phase==='preparing')run();
  });
 }
 function reactToAudio(){syncMusic();}
 const unsubscribe=audio?onAudioLevels(reactToAudio):()=>{};
 if(audio){
  document.addEventListener('gdlb-game-sound',reactToAudio,{signal});
  audio.addEventListener('error',()=>{songFailed=true;syncMusicButton();if(phase==='preparing')run();},{signal});
  musicButton.addEventListener('click',event=>{
   sound?.unlock(event);
   if(songFailed){songFailed=false;audio.load();}else songEnabled=!songEnabled;
   syncMusic();
  },{signal});
 }

 function run(){
  if(closed)return;
  clearTimeout(loadTimeout);loadTimeout=null;
  phase='playing';last=0;timeBuffer=0;
  if(audio){
   musicMix??=sound?.connectMusicElement?.(audio)||null;
   if(musicMix)audio.volume=1;
  }
  canvas.focus({preventScroll:true});
  paintPhase();
  if(!frame)frame=requestAnimationFrame(tick);
 }
 function begin(event){
  sound?.unlock(event);
  if(phase==='paused'){run();syncMusic();return;}
  if(phase==='playing'||phase==='preparing')return;
  if(phase!=='ready')attempt++;
  state=mode.create(config);cleanInput();draw();
  if(audio){
   phase='preparing';paintPhase();
   loadTimeout=setTimeout(()=>{if(phase==='preparing')run();},4000);
   syncMusic({rewind:true});
  }else run();
 }
 function stop(next){
  phase=next;cancelFrame();cleanInput();clearTimeout(loadTimeout);loadTimeout=null;
  syncMusic();draw();paintPhase();
  if(next==='won'||next==='lost')config.playSound(next==='won'?'win':'error');
 }
 function togglePause(event){
  if(phase==='playing'){stop('paused');start.focus({preventScroll:true});}
  else if(phase==='paused')begin(event);
 }
 function tick(now){
  frame=0;
  if(last)timeBuffer+=Math.min((now-last)/1000,.085);
  last=now;
  const up=keys.has('ArrowUp')||keys.has('KeyW'),down=keys.has('ArrowDown')||keys.has('KeyS');
  while(timeBuffer>=step){
   const input={pressed,held:pointers.size>0||keys.has('Space')||up,direction:Number(down)-Number(up)};
   timeBuffer-=step;pressed=false;
   const result=mode.step(state,input,step,config);
   if(result){stop(result);return;}
  }
  draw();updateHud();
  if(phase==='playing')frame=requestAnimationFrame(tick);
 }
 function pointerDown(event){
  if(phase!=='playing'||event.button!==0)return;
  event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);
  pointers.add(event.pointerId);pressed=true;
 }
 function pointerUp(event){pointers.delete(event.pointerId);}
 for(const target of [canvas,touch]){
  target.addEventListener('pointerdown',pointerDown,{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,pointerUp,{signal});
 }
 const keyAction=code=>code==='Space'||code==='ArrowUp'||code==='KeyW'||(id==='jet-circuit'&&(code==='ArrowDown'||code==='KeyS'));
 window.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||!root.contains(document.activeElement))return;
  if(event.code==='KeyP'&&!event.repeat&&(phase==='playing'||phase==='paused')){event.preventDefault();togglePause(event);return;}
  if(phase!=='playing'||!keyAction(event.code)||event.target.closest?.('button,input,select,a'))return;
  event.preventDefault();
  if(!keys.has(event.code)&&!event.repeat)pressed=true;
  keys.add(event.code);
 },{signal});
 window.addEventListener('keyup',event=>{keys.delete(event.code);},{signal});
 start.addEventListener('click',begin,{signal});
 pause.addEventListener('click',togglePause,{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(phase==='playing'||phase==='preparing'))stop('paused');},{signal});
 window.addEventListener('blur',()=>{if(phase==='playing')stop('paused');},{signal});
 stage.addEventListener('contextmenu',event=>event.preventDefault(),{signal});
 reduceMotion.addEventListener('change',draw,{signal});
 syncMusicButton();draw();paintPhase();
 return ()=>{
  if(closed)return;
  closed=true;cancelFrame();clearTimeout(loadTimeout);musicRequest++;cleanInput();
  controller.abort();unsubscribe();stopMusicWatch();
  if(audio){audio.pause();musicMix?.disconnect();audio.removeAttribute('src');audio.load();}
 };
}
