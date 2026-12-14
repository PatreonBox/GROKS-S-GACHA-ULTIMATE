import {celebrate} from './celebration.js';

const byId=id=>document.getElementById(id);
const full='/title/launch-hd.mp4',small='/title/launch-mobile.mp4',lite='/title/launch-lite.mp4';
function source(){
 const net=navigator.connection;
 if(net?.saveData||net?.downlink<3.6||/^(slow-)?2g$|^3g$/.test(net?.effectiveType))return lite;
 return small;
}
export function prepareTrailer(){
 const video=byId('trailer');
 if(video.hasAttribute('src'))return;
 video.preload='auto';
 video.src=source();
}
const endCard=68.4;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function premiere(music,access,{preview,celebration,ending},done){
 const dialog=byId('premiere'),welcome=byId('welcome'),film=byId('trailer'),cinema=byId('cinema');
 const skip=byId('skip'),audio=byId('filmAudio'),finish=byId('filmFinish'),enter=byId('filmContinue');
 const prompt=byId('filmPrompt'),watch=byId('filmWatch'),status=byId('filmStatus');
 const greeting=byId('friendWelcome'),inviteWatch=byId('inviteWatch');
 let inviting=!preview&&access.premiere&&!greeting.hidden;
 let started=false,finished=false,sending=false,closed=false,failed=false,optional=access.premiere==='optional';
 let stop=()=>{},deadline,slowTimer,retryStart,firstRequest,resumeAt=ending?67.1:0,furthest=resumeAt;
 let src=preview&&new URLSearchParams(location.search).get('quality')==='hd'?full:film.getAttribute('src')||source();
 let buffering=0,startBuffer,playSerial=0,monitor=0;
 if(celebration&&access.premiere)prepareTrailer();
 for(const prior of document.querySelectorAll('dialog[open]'))prior.close();
 music.suspend(true);
 welcome.hidden=!celebration;cinema.hidden=celebration;
 skip.hidden=finish.hidden=prompt.hidden=status.hidden=true;
 enter.disabled=false;audio.hidden=false;enter.textContent='Continue';
 byId('filmSignIn').hidden=preview||access.signedIn;
 function guard(event){
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation()}
 }
 document.addEventListener('keydown',guard,true);
 dialog.oncancel=e=>e.preventDefault();
 dialog.onclose=()=>{if(!closed&&!dialog.open)dialog.showModal()};
 dialog.showModal();
 function message(text=''){
  status.hidden=!text;status.textContent=text;
 }
 function close(){
  if(closed)return;
  clearInterval(startBuffer);clearInterval(monitor);
  closed=true;clearTimeout(retryStart);clearTimeout(slowTimer);clearTimeout(deadline);stop();
  document.removeEventListener('visibilitychange',visibility);
  document.removeEventListener('keydown',guard,true);
  film.onended=film.onplaying=film.onerror=film.onpause=film.ontimeupdate=film.onseeking=film.onwaiting=film.onloadedmetadata=film.onratechange=null;
  film.pause();film.removeAttribute('src');film.load();
  dialog.close();cinema.hidden=true;
  if(preview||!access.premiere)music.suspend(false);
  done();
 }
 async function post(action){
  if(preview)return {complete:true};
  const response=await fetch('/api/launch-film?action='+action,{method:'POST',credentials:'same-origin',cache:'no-store',
   headers:{'X-GDK-Premiere':'1'},signal:AbortSignal.timeout(10000)});
  const result=await response.json();
  if(result.restart){firstRequest=null;register()}
  if(!response.ok&&!result.remaining)throw Error('Premiere not ready');
  return result;
 }
 function register(){
  if(closed||preview||firstRequest)return;
  firstRequest=post('start').catch(()=>{
   firstRequest=null;
   retryStart=setTimeout(register,1800);
  });
 }
 async function complete(action){
  if(closed||sending||!(action==='skip'?optional:finished))return;
  sending=true;skip.disabled=enter.disabled=true;message();
  try{
   await firstRequest;
   let receipt=await post(action);
   if(receipt.remaining&&receipt.remaining<4500){
    enter.textContent='Opening…';
    await new Promise(resolve=>setTimeout(resolve,receipt.remaining+100));
    receipt=await post(action);
   }
   if(!receipt.complete)throw Error();
   close();
  }catch{
   sending=false;skip.disabled=enter.disabled=false;enter.textContent='Continue';
   message('Could not connect. Try again.');
  }
 }
 function phases(){
  if(preview||closed||!access.releaseAt)return;
  const age=access.serverNow-access.releaseAt+performance.now()-anchor;
  if(age>=86400000){
   if(inviting){location.reload();return}
   close();return;
  }
  optional=age>=43200000;
  skip.hidden=!optional||finished||(!started&&!inviting);
  clearTimeout(deadline);
  deadline=setTimeout(phases,Math.max(10,(optional?86400000:43200000)-age+5));
 }
 function visibility(){
  phases();
  if(!started||finished||closed||failed)return;
  if(document.hidden)film.pause();
  else if(film.paused)attempt();
 }
 function setAudio(){
  const on=!film.muted;
  audio.querySelector('img').src='/assets/ui/music-'+(on?'on':'off')+'.webp';
  audio.setAttribute('aria-label',on?'Mute trailer':'Turn sound on');
 }
 function showPrompt(text){
  if(closed||finished)return;
  clearTimeout(slowTimer);
  prompt.hidden=false;watch.textContent=text;
 }
 function checkEnd(){
  if(finished||closed||film.seeking||film.currentTime<endCard)return;
  finished=true;skip.hidden=prompt.hidden=audio.hidden=true;message();
  clearTimeout(slowTimer);
  finish.hidden=false;enter.focus({preventScroll:true});
 }
 function stalled(){
  if(closed||finished||failed||document.hidden)return;
  clearTimeout(slowTimer);
  const playing=furthest>0&&!ending;
  if(playing)buffering++;
  slowTimer=setTimeout(()=>{
   if(closed||finished||failed||document.hidden||!prompt.hidden||film.readyState>=3)return;
   message('Buffering…');
   if(src!==lite){problem();return}
   slowTimer=setTimeout(()=>{if(!document.hidden&&film.readyState<3)problem()},12000);
  },playing?(buffering>1?450:1350):4200);
 }
 function problem(){
  if(closed||finished||failed)return;
  clearTimeout(slowTimer);clearInterval(startBuffer);
  resumeAt=Math.max(furthest,Math.min(film.currentTime||0,endCard));
  furthest=resumeAt;
  if(src!==lite){
   src=src===full?small:lite;
   load();return;
  }
  failed=true;film.pause();message('Trailer interrupted');showPrompt('Retry');
 }
 function attempt(){
  if(closed||finished)return;
  clearInterval(startBuffer);
  const serial=++playSerial;
  prompt.hidden=true;message();stalled();
  film.play().catch(error=>{
   if(closed||finished||serial!==playSerial||error.name==='AbortError')return;
   if(error.name==='NotAllowedError')showPrompt(furthest>1&&!ending?'Resume':'Watch trailer');
   else problem();
  });
 }
 function load(fromClick=false){
  failed=false;++playSerial;clearInterval(startBuffer);clearTimeout(slowTimer);
  const seek=()=>{if(resumeAt>0&&Math.abs(film.currentTime-resumeAt)>.1)film.currentTime=resumeAt};
  film.onloadedmetadata=seek;
  film.preload='auto';
  if(film.getAttribute('src')!==src||film.error)film.src=src;
  else if(film.readyState>=1)seek();
  if(fromClick||ending||/iPhone|iPad/.test(navigator.userAgent)){
   attempt();return;
  }
  // Let the browser accumulate a lead before decoding. Never wait indefinitely
  // on browsers that suspend preload until play() is called.
  const since=performance.now();
  function ready(){
   if(closed||failed||finished){clearInterval(startBuffer);return}
   const elapsed=performance.now()-since;
   let ahead=0;
   for(let i=0;i<film.buffered.length;i++){
    if(film.buffered.start(i)<=resumeAt+.15)ahead=Math.max(ahead,film.buffered.end(i)-resumeAt);
   }
   if(ahead>=Math.min(5,film.duration-resumeAt-.1)||elapsed>6000){
    if(elapsed>6000&&ahead<3.5&&ahead>0&&src===small){problem();return}
    attempt();
   }else if(elapsed>450)message('Loading trailer…');
  }
  startBuffer=setInterval(ready,120);ready();
 }
 function play(){
  if(started||closed)return;
  stop();
  if(!access.premiere){close();return}
  welcome.hidden=true;cinema.hidden=false;skip.hidden=!optional;skip.disabled=false;
  skip.onclick=()=>complete('skip');
  const fromInvite=Boolean(inviting);
  if(inviting&&inviteWatch.hidden){
   // Show the inviter even when the browser would allow autoplay. Only
   // register the viewing clock when the visitor chooses to play the film.
   audio.hidden=true;
   cinema.classList.add('invited');
   cinema.prepend(byId('sky'),greeting);
   inviteWatch.hidden=false;
   inviteWatch.onclick=()=>{if(!sending)play()};
   inviteWatch.focus({preventScroll:true});
   prepareTrailer();
   return;
  }
  if(inviting){
   inviting=false;
   document.querySelector('body>header').before(byId('sky'));
   cinema.classList.remove('invited');
   greeting.hidden=inviteWatch.hidden=true;
   audio.hidden=false;
  }
  started=true;
  film.controls=false;film.volume=music.level()||.5;film.muted=!music.level();
  setAudio();
  audio.onclick=()=>{film.muted=!film.muted;setAudio();if(film.paused)attempt()};
  enter.onclick=()=>complete('continue');
  watch.onclick=()=>{if(failed)load();else attempt()};
  film.oncontextmenu=event=>event.preventDefault();
  film.onratechange=()=>{if(film.playbackRate!==1)film.playbackRate=1};
  film.onseeking=()=>{
   if(!optional&&!finished&&film.currentTime>furthest+.6)film.currentTime=furthest;
  };
  film.ontimeupdate=()=>{
   if(film.seeking)return;
   furthest=Math.max(furthest,film.currentTime);checkEnd();
  };
  film.onplaying=()=>{
   if(closed)return;
   prompt.hidden=true;clearTimeout(slowTimer);message();
   register();
  };
  film.onwaiting=()=>{if(!film.paused)stalled()};
  // Avoid repeated short stalls and step down on devices struggling to decode.
  let sample=null;
  monitor=setInterval(()=>{
   if(closed||finished||failed||document.hidden||film.paused||film.seeking||src===lite)return;
   const q=film.getVideoPlaybackQuality?.();
   const dropped=q&&sample&&q.totalVideoFrames-sample.frames>30&&
    (q.droppedVideoFrames-sample.dropped)/(q.totalVideoFrames-sample.frames)>.14;
   if(q)sample={frames:q.totalVideoFrames,dropped:q.droppedVideoFrames};
   if(buffering>=3||dropped){buffering=0;sample=null;problem()}
  },2200);
  film.onpause=()=>{
   if(!document.hidden&&!failed&&!film.ended&&!finished&&!film.error)showPrompt('Resume');
  };
  film.onerror=problem;
  film.onended=checkEnd;
  // Register the start before playback, including on browsers requiring a tap.
  register();
  load(fromInvite);
 }
 const anchor=performance.now();
 document.addEventListener('visibilitychange',visibility);
 phases();
 if(celebration){
  byId('dismiss').textContent=access.premiere?'Play trailer':'Enter GDK';
  byId('dismiss').onclick=play;
  stop=celebrate(music.level(),reduced,play);
 }else play();
}
