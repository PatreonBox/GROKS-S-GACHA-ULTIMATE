import {miniMap} from './plaza-map-view.js';
import {gdText} from '../gd-text.js';
import {gameSession} from '../game-client.js';
import {thumbnailPath} from '../level-art.js';
import {ico} from '../icons.js';
import {travel,pathTo,stalls,speed} from './plaza-map.js';

const url='/api/game?view=plaza',room='/plaza/plaza-scene.js';
const now=()=>performance.now()/1000;
const keys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyR']);
const distance=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
const stallNames=['Hammer Showdown','Cube Break','Rhythm Shop'];
import {send,studio,plazaRoster} from './plaza-store.js';
export async function mountPlaza(dialog,sound){
 const roster=plazaRoster();
 const seat=crypto.randomUUID(),controller=new AbortController(),{signal}=controller;
 const on=(node,type,fn)=>node.addEventListener(type,fn,{signal});
 const q=sel=>dialog.querySelector(sel);
 const cancel=()=>send({op:'leave',seat}).catch(()=>{});
 let stage,timer,af;
 dialog.addEventListener('close',()=>{
  controller.abort();clearTimeout(timer);cancelAnimationFrame(af);stage?.dispose();cancel();
 },{once:true});
 let first,createScene;
 try{
  [{createScene},first]=await Promise.all([import(room),send({op:'enter',seat},signal,roster)]);
 }catch(e){cancel();throw e}
 if(signal.aborted||!dialog.open)return;
 dialog.innerHTML=`<canvas class="pz-view" aria-label="Kingdom Plaza. Tap the ground to walk, or use WASD or arrow keys. Space jumps."></canvas>
  <div class="pz-labels"><button type="button" class="pz-sign pz-booth" data-stall data-studio="hammer"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>Hammer Showdown</button><button type="button" class="pz-sign pz-booth" data-stall data-studio="punch"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>Cube Break</button><button class="pz-sign pz-booth" type="button" data-stall data-v13-shop>${gdText("Rhythm Shop","gold")}</button></div>
  <header class="pz-bar"><button data-exit aria-label="Leave plaza"><img src="/assets/ui/exit.webp" alt=""></button>
   <div><h2>${gdText('Kingdom Plaza','gold')}</h2><small data-count role="status"></small></div></header>
  <button class="pz-arcade" data-studio="" title="Open rhythm games (R)"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>Rhythm games</button><div class="pz-tools"><button class="pz-bank" data-v13-shop title="Rhythm Shop" aria-label="Rhythm Shop"><span class="note-coin"></span><b data-bank>…</b></button>
   <button type="button" class="pz-tune" aria-label="Plaza music settings" title="Plaza music settings" aria-haspopup="dialog"><svg viewBox="0 0 32 32" width="29" height="29" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="#184779" aria-hidden="true"><path d="M4 7H28 M4 16H28 M4 25H28"/><circle cx="11" cy="7" r="3.6"/><circle cx="22" cy="16" r="3.6"/><circle cx="13" cy="25" r="3.6"/></svg></button></div>
  <dialog class="pz-radio" aria-label="Plaza music">
   <header><h2>${gdText('Plaza music','gold')}</h2><button type="button" class="outline" data-radio-close aria-label="Close settings">${ico('x')}</button></header>
   <label for="pz-song">Soundtrack</label>
   <select id="pz-song"><option value="parousia">The Total Parousia</option><option value="ashley">Ashley Wave Trials</option><option value="velvet">Lo-fi Loop</option><option value="chill">Chill Beat</option><option value="mountain">Mountain Soft Loop</option><option value="freestyle">Freestyle</option></select>
   <label for="pz-volume">Plaza volume <output for="pz-volume"></output></label>
   <input type="range" min="0" max="100" step="1" id="pz-volume">
   <div class="pz-radio-line"><button type="button" class="outline" data-radio-mute></button><button type="button" class="primary" data-radio-done>${gdText('Done')}</button></div>
   <small data-radio-status role="status"></small>
  </dialog>
  <canvas class="pz-map" width="360" height="252" title="Click the map to walk" aria-label="Tap a destination to walk there"></canvas><div class="pz-hint" role="status"></div>
  <div class="pz-stick" role="group" aria-label="Movement joystick"><i></i></div>
  <div class="pz-actions"><button class="outline" data-say aria-expanded="false"><img src="/assets/faces/easy.webp" alt="">Chat</button>
   <button class="outline" data-trade><img src="/assets/ui/trade-arrows.webp" alt=""><span>Trade</span></button>
   <button class="primary" data-jump>${ico('up')}Jump</button></div>
  <form class="pz-chat" hidden><input maxlength="86" autocomplete="off" name="line" placeholder="Say something in the plaza…" aria-label="Message"><button class="primary" type="submit">Send</button></form>
  <div data-trade-host></div>`;
 const bank=q('[data-bank]');
 let hammerPreview=false;
 const refreshBank=()=>studio({op:'scores'}).then(d=>{
  hammerPreview=!!d.hammerPreview;
  bank.textContent=d.balance.toLocaleString('en-US');
 }).catch(()=>bank.textContent='—');
 refreshBank();
 const canvas=q('canvas'),stick=q('.pz-stick'),knob=stick.querySelector('i'),chat=q('.pz-chat'),hint=q('.pz-hint'),label=q('[data-count]'),trade=q('[data-trade]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 stage=createScene(canvas,q('.pz-labels'),reduce);
 const self=first.self,collected=new Set(),down=new Set();
 let peers=[],path=[],last=now(),hintUntil=0,nextChat=0,chatUntil=0,queuedChat,queuedJump=false;
 let autoStall=-1,arrivedAt=0;
 let correctionX=0,correctionZ=0;
 let stickX=0,stickY=0,pointer=null,rejoin=false,connected=true,zone=-1;
 let musicOpen=false,sentX=self.x,sentZ=self.z;
 const settings=q('.pz-radio'),track=q('#pz-song'),volume=q('#pz-volume'),mute=q('[data-radio-mute]'),radioState=q('[data-radio-status]');
 const radio=new Audio();radio.loop=true;radio.preload='auto';
 const preference='gdk.plaza.radio.v1';
 let prefs;
 try{prefs=JSON.parse(localStorage.getItem(preference))}catch{}
 volume.value=Number.isFinite(prefs?.level)?prefs.level:30;
 if([...track.options].some(o=>o.value===prefs?.song))track.value=prefs.song;
 let muted=prefs?.muted===true,blocked=false,activeTrack='',failedTrack=false,loadingRadio=false,radioURL,request;
 function settingsUI(){
  radio.volume=Number(volume.value)/100;
  q('output').textContent=volume.value+'%';
  mute.textContent=muted?'Unmute':blocked?'Play music':failedTrack?'Retry':'Mute';
  mute.setAttribute('aria-pressed',String(muted));
  radioState.textContent=muted||radio.volume===0?'Plaza music is off.':failedTrack?'Track unavailable. Try again or choose another.':blocked?'Press Play music to enable audio.':loadingRadio?'Loading the track…':'Music pauses during rhythm games.';
  try{localStorage.setItem(preference,JSON.stringify({song:track.value,level:+volume.value,muted}))}catch{}
 }
 async function radioSync(){
  if(signal.aborted)return;
  settingsUI();
  if(musicOpen||document.hidden||muted||!radio.volume){radio.pause();return}
  if(activeTrack!==track.value){
   request?.abort();radio.pause();request=new AbortController();
   const current=request;activeTrack=track.value;
   failedTrack=false;blocked=false;loadingRadio=true;settingsUI();
   try{
    const res=await fetch('/plaza/rhythm/'+track.value+'.mp3',{signal:current.signal,cache:'default'});
    if(!res.ok)throw Error('Unavailable');
    const blob=await res.blob();
    if(signal.aborted||current!==request)return;
    if(radioURL)URL.revokeObjectURL(radioURL);
    radioURL=URL.createObjectURL(blob);radio.src=radioURL;
   }catch{
    if(signal.aborted||current!==request)return;
    failedTrack=true;loadingRadio=false;activeTrack='';settingsUI();return;
   }
   loadingRadio=false;settingsUI();
  }
  if(loadingRadio||muted||!radio.volume||musicOpen||document.hidden||signal.aborted||!radio.paused)return;
  try{await radio.play();blocked=false}
  catch(err){
   if(signal.aborted||err.name==='AbortError')return;
   if(err.name==='NotAllowedError')blocked=true;else{activeTrack='';failedTrack=true}
  }
  if(!signal.aborted)settingsUI();
 }
 on(q('.pz-tune'),'click',()=>{release();cancelWalk();toggleChat(false);settings.showModal()});
 on(q('[data-radio-close]'),'click',()=>settings.close());
 on(q('[data-radio-done]'),'click',()=>settings.close());
 on(settings,'keydown',e=>e.stopPropagation());
 on(settings,'cancel',e=>e.stopPropagation());
 on(track,'change',()=>{muted=false;if(!+volume.value)volume.value=30;void radioSync()});
 on(volume,'input',()=>{muted=false;void radioSync()});
 on(mute,'click',()=>{
  muted=blocked||failedTrack?false:!muted;if(!muted&&!+volume.value)volume.value=30;
  void radioSync();
 });
 for(const event of ['pointerdown','keydown'])on(dialog,event,e=>{if(blocked&&!settings.open&&!e.target.closest('[data-studio]'))void radioSync()});
 on(document,'visibilitychange',()=>void radioSync());
 signal.addEventListener('abort',()=>{
  request?.abort();radio.pause();radio.removeAttribute('src');radio.load();
  if(radioURL)URL.revokeObjectURL(radioURL);
 },{once:true});
 void radioSync();
 async function playBooth(mode){
  if(musicOpen||!dialog.open)return;
  musicOpen=true;radio.pause();toggleChat(false);release();cancelWalk();
  hint.hidden=true;
  try{
   const {openStudio}=await import('./rhythm/studio.js');
   if(!signal.aborted)await openStudio(mode,signal,self.cube,hammerPreview);refreshBank();
  }catch(err){
   if(!signal.aborted){console.warn('Rhythm room',err);message('Could not load the stage. Check your connection and retry.',4)}
  }finally{last=now();rejoin=true;musicOpen=false;release();void radioSync()}
 }
 async function visitStore(){
  if(musicOpen||!dialog.open)return;
  release();toggleChat(false);cancelWalk();
  try{
   const {openShop}=await import('./portal.js');
   if(dialog.open)await openShop('plaza');
  }catch{message('Shop unavailable. Try again.',4)}
  if(dialog.open)refreshBank();
 }
 for(const b of dialog.querySelectorAll('[data-v13-shop]'))on(b,'click',visitStore);
 for(const b of dialog.querySelectorAll('[data-studio]')){
  on(b,'click',()=>playBooth(b.dataset.studio||['hammer','punch'][zone]||'hammer'));
 }
 // Sound each piano key once on entry, using the same coordinates as the 3D crossing.
 let prevKey='',piano;
 function unlock(){
  if(!sound.enabled||musicOpen||piano?.state==='running')return;
  try{piano??=new AudioContext();piano.resume().catch(()=>{})}catch{}
 }
 on(dialog,'pointerdown',unlock);on(dialog,'keydown',unlock);
 signal.addEventListener('abort',()=>piano?.close().catch(()=>{}),{once:true});
 function keyStep(){
  const k=Math.floor((Math.abs(self.x)-9+3.01)/.43);
  const id=k>=0&&k<=13&&self.z>-1.19&&self.z<.78?String(k):'';
  if(id===prevKey)return;
  prevKey=id;
  if(!id||!sound.enabled||piano?.state!=='running')return;
  const f=261.6256*2**(([0,2,4,5,7,9,11][k%7]+12*Math.floor(k/7))/12);
  const a=piano.createGain(),o=piano.createOscillator(),t=piano.currentTime;
  o.type='triangle';o.frequency.value=f;
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.078,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+.32);
  o.connect(a).connect(piano.destination);o.start();o.stop(t+.35);
 }

 const status=()=>{const str=connected?(peers.length+1)+' in plaza':'Reconnecting…';if(label.textContent!==str)label.textContent=str};
 const message=(text,duration=2.5)=>{hint.textContent=text;hint.hidden=false;hintUntil=now()+duration};
 function toggleChat(open){
  if(open){down.clear();cancelWalk()}
  chat.hidden=!open;
  if(open)chat.elements.line.focus();else chat.elements.line.blur();
  q('[data-say]').setAttribute('aria-expanded',String(open));
 }
 function jump(){
  if(now()-(self.lift??-1)<.57)return;
  self.lift=now();queuedJump=true;
  sound.playGameReady('portalBloop1',{level:.32,rate:1.45});
 }
 function cancelWalk(){
  path=[];
  if(autoStall===-1)return;
  autoStall=-1;arrivedAt=0;hint.hidden=true;
 }
 function goTo(x,z){
  cancelWalk();down.clear();path=pathTo(self,{x,z});
 }
 function interact(){
  if(zone===2)return visitStore();
  return playBooth(zone===1?'punch':'hammer');
 }
 // Walk to the counter on the street side, outside the stall's collision box.
 function walkToStall(index){
  const [x,z]=stalls[index];
  goTo(x,z+2);
  autoStall=index;
  message('Walking to '+stallNames[index]+'…',8);
 }
 const radar=miniMap(q('.pz-map'),goTo,signal);
 let trading=null;
 async function useTrade(){
  if(!connected||trading)return;
  release();cancelWalk();toggleChat(false);
  try{
   const {createTrading}=await import('./plaza-trades.js');
   if(signal.aborted||trading)return;
   const root=q('[data-trade-host]');
   const current=()=>peers.filter(p=>p.username&&p.username!==self.username);
   trading=createTrading(root,{coverSource:id=>thumbnailPath(id,'small'),syncWallet:()=>gameSession().catch(()=>{}),current});
   trading.show(false);
   const close=()=>{trading?.leave();trading=null;root.replaceChildren()};
   root.querySelector('.trade-room').addEventListener('close',close,{once:true});
   signal.addEventListener('abort',close,{once:true});
  }catch(e){trading=null;message('Trade unavailable. Please try again.');console.warn(e)}
 }
 function bubbles(result){
  const t=now();
  self.cube=result.self.cube;self.seat=result.self.seat;
  peers=result.others.map(p=>({...p,lift:p.jump===null?undefined:t-p.jump/1000}));
  status();
 }
 bubbles(first);
 async function sync(){
  if(signal.aborted)return;
  if(document.hidden||(musicOpen&&self.x===sentX&&self.z===sentZ)){timer=setTimeout(sync,600);return}
  const entered=rejoin;
  const data={seat,op:entered?'enter':'sync',x:self.x,z:self.z,chat:queuedChat,jump:queuedJump};
  queuedChat=undefined;queuedJump=false;
  try{
   const result=await send(data,signal,roster);
   if(signal.aborted)return;
   sentX=data.x;sentZ=data.z;
   connected=true;rejoin=false;
   // Reconcile against the position sent, preserving input since the request.
   const gap=distance(result.self,data.x,data.z);
   if(gap>3.5){
    self.x=result.self.x;self.z=result.self.z;correctionX=correctionZ=0;
    if(autoStall>=0)walkToStall(autoStall);else path=[];
   }else if(gap>.045){
    correctionX=result.self.x-data.x;correctionZ=result.self.z-data.z;
   }
   bubbles(result);
  }catch(e){
   if(signal.aborted)return;
   if([401,403,404].includes(e.code)){dialog.close();return}
   if(e.code===410)rejoin=true;
   // A transient network error shouldn't tear down every visible model.
   if(!connected)peers=[];
   connected=false;status();
  }
  timer=setTimeout(sync,connected?(down.size||path.length||pointer!==null||queuedChat||queuedJump?200:peers.length?380:2400):850);
 }
 function release(){
  pointer=null;stickX=stickY=0;knob.style.transform='';down.clear();
 }
 function drag(e){
  if(e.pointerId!==pointer)return;
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
  const range=b.width*.31,n=Math.max(Math.hypot(x,z),range);
  stickX=x/n;stickY=z/n;
  knob.style.transform=`translate(${stickX*range}px,${stickY*range}px)`;
 }
 on(stick,'pointerdown',e=>{
  if(pointer!==null)return;
  pointer=e.pointerId;stick.setPointerCapture(pointer);cancelWalk();drag(e);
 });
 on(stick,'pointermove',drag);
 on(stick,'lostpointercapture',e=>{if(e.pointerId===pointer)release()});
 on(canvas,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  toggleChat(false);
  const p=stage.pick(e);
  if(p)goTo(p.x,p.z);
 });
 on(window,'blur',release);
 on(document,'visibilitychange',()=>{release();last=now();if(!document.hidden)rejoin=true});
 on(window,'pagehide',cancel);
 on(dialog,'keydown',e=>{
  if(trading||settings.open)return;
  if(!chat.hidden){if(e.code==='Escape'){e.preventDefault();toggleChat(false)}return}
  if(e.code==='Enter'&&!musicOpen&&!e.target.closest('button')){e.preventDefault();toggleChat(true);return}
  if(musicOpen||e.altKey||e.metaKey||e.ctrlKey||!keys.has(e.code))return;
  e.preventDefault();e.stopPropagation();
  if(e.code==='KeyR'){if(!e.repeat&&(autoStall<0||autoStall===zone))void interact();return}
  if(e.code==='Space'){if(!e.repeat)jump();return}
  if(e.code==='KeyE'){if(!e.repeat)toggleChat(chat.hidden);return}
  down.add(e.code);cancelWalk();
 });
 on(dialog,'keyup',e=>down.delete(e.code));
 on(dialog,'cancel',e=>{if(!chat.hidden){e.preventDefault();toggleChat(false)}});
 on(q('[data-jump]'),'click',jump);on(q('[data-exit]'),'click',()=>dialog.close());
 on(trade,'click',useTrade);
 on(q('[data-say]'),'click',()=>toggleChat(chat.hidden));
 on(chat,'submit',e=>{
  e.preventDefault();const line=chat.elements.line.value.trim();
  if(!line||now()<nextChat)return;
  self.chat=queuedChat=line;nextChat=now()+1.25;chatUntil=now()+3.4;
  chat.reset();toggleChat(false);sound.play('select');
 });
 function frame(){
  if(signal.aborted||!dialog.open)return;
  af=requestAnimationFrame(frame);
  if(document.hidden||musicOpen||trading)return;
  const t=now(),dt=Math.min(.10,t-last);
  if(stage.software&&t-last<1/32)return;
  last=t;
  if(t>hintUntil&&!hint.hidden)hint.hidden=true;
  if(t>chatUntil)self.chat='';
  if(Math.abs(correctionX)+Math.abs(correctionZ)>.001){
   const a=1-Math.exp(-12*dt);
   Object.assign(self,travel(self,self.x+a*correctionX,self.z+a*correctionZ,speed*dt));
   correctionX*=1-a;correctionZ*=1-a;
  }
  const held=(a,b)=>+(down.has(a)||down.has(b));
  // Split a slow frame so corrections slide along rocks and walls.
  const steps=Math.ceil(dt*60);
  for(let step=0;step<steps;step++){
   let x=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')+stickX,z=held('ArrowDown','KeyS')-held('ArrowUp','KeyW')+stickY;
   const walking=path.length>0;
   if(walking){
    const p=path[0];
    x=p.x-self.x;z=p.z-self.z;
    if(Math.hypot(x,z)<.004){path.shift();continue}
   }
   if(!x&&!z)break;
   const n=walking?1:Math.max(1,Math.hypot(x,z)),ds=speed*dt/steps;
   const delta=walking?1:ds/n;
   Object.assign(self,travel(self,self.x+x*delta,self.z+z*delta,ds));
  }
  keyStep();
  const near=stalls.findIndex(([sx,sz])=>distance(self,sx,sz)<2.68);
  if(near!==zone){
   zone=near;
   if(zone>=0&&autoStall===-1)message(stallNames[zone]+' · Tap the sign or press R');
  }
  // Keep the last approach frame visible, then use the same action as R exactly once.
  if(autoStall>=0&&!path.length){
   if(zone!==autoStall){
    cancelWalk();message('Tap a stall sign to open it.');
   }else if(!arrivedAt)arrivedAt=t;
   else if(t-arrivedAt>=.18){
    cancelWalk();void interact();
   }
  }
  const count=new Set(peers.filter(p=>p.username!==self.username).map(p=>p.username)).size;
  const caption=count?'Trade ('+count+')':'Trade';
  if(trade.querySelector('span').textContent!==caption)trade.querySelector('span').textContent=caption;
  if(trade.disabled===connected)trade.disabled=!connected;
  stage.draw(t,dt,self,peers,path,collected);radar(t,self,path,collected);
 }
 for(const name of ['gdUnlocked','portalBloop1','portalBloop2'])sound.prepareGame(name);
 const launch=['hammer','punch','shop'].indexOf(dialog.dataset.launch);
 delete dialog.dataset.launch;
 if(launch>=0)walkToStall(launch);
 else message(matchMedia('(pointer: coarse)').matches?'Tap Rhythm games or walk across the piano keys.':'R for rhythm games  ·  Walk on the piano keys',4);
 frame();sync();
}
