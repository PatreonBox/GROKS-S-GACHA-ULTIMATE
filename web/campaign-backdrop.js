const clipsByCaptain=new Map([
 [6508283,'retray'],
 // The supplied Crystal clip is alternate scenery for Dark Paradise.
 [11280109,'crystal'],
 [110044659,'rage-quit'],
 [26949498,'spooky-light'],
 [27319926,'through-time'],
 [18533341,'infernal-arena']
]);
const volume=.36;

function footageFor(stage){
 const clip=clipsByCaptain.get(stage?.team.at(-1));
 return clip?'/campaign-media/'+clip+'.mp4':null;
}

export function createCampaignBackdrop({sound,coverSource}){
 let scene=null,prepared=null;

 function updateButton(clip){
  if(!clip.button)return;
  clip.button.textContent=clip.failed?'Retry campaign footage':'Enable campaign soundtrack';
  clip.button.hidden=!clip.wanted||!clip.failed&&(!clip.blocked||!sound.enabled);
 }

 function play(clip){
  if(!clip?.wanted||clip.released||document.hidden||clip.failed)return;
  const {video}=clip;
  video.muted=!sound.enabled||clip.blocked;
  if(!video.paused||clip.pending)return;
  clip.pending=true;
  const attempt=++clip.attempt;
  video.play().catch(error=>{
   if(clip.released||attempt!==clip.attempt)return;
   clip.pending=false;
   if(error.name==='NotAllowedError'&&!video.muted){
    clip.blocked=true;
    updateButton(clip);
    play(clip);
   }else if(error.name!=='AbortError'){
    clip.failed=true;
    clip.layer?.classList.remove('footage-ready');
    updateButton(clip);
   }
  }).finally(()=>{
   if(attempt===clip.attempt)clip.pending=false;
  });
 }

 function pause(clip){
  if(!clip)return;
  clip.attempt++;
  clip.pending=false;
  clip.video.pause();
 }

 function makeClip(src){
  const video=document.createElement('video');
  video.playsInline=true;
  video.loop=true;
  video.preload='auto';
  video.setAttribute('aria-hidden','true');
  video.volume=0;
  const clip={video,src,wanted:true,blocked:false,failed:false,pending:false,released:false,attempt:0};
  video.addEventListener('playing',()=>clip.layer?.classList.add('footage-ready'));
  video.addEventListener('error',()=>{
   if(clip.released)return;
   clip.failed=true;
   clip.layer?.classList.remove('footage-ready');
   updateButton(clip);
  });
  video.src=src;
  return clip;
 }

 function releaseClip(clip){
  if(!clip)return;
  clip.released=true;
  pause(clip);
  clip.video.removeAttribute('src');
  clip.video.load();
 }

 function cancelPreparation(){
  releaseClip(prepared);
  prepared=null;
 }

 function prepare(stage){
  cancelPreparation();
  const src=footageFor(stage);
  if(!src||document.hidden)return;
  prepared=makeClip(src);
  play(prepared);
 }

 function retry(clip){
  if(!clip.wanted)return;
  const {video}=clip;
  pause(clip);
  if(clip.failed){
   clip.failed=false;
   video.load();
  }
  clip.blocked=false;
  updateButton(clip);
  play(clip);
 }

 function attach(arena,stage,running){
  detach();
  if(!stage)return;
  const layer=document.createElement('div');
  layer.className='campaign-scenery';
  layer.setAttribute('aria-hidden','true');
  const poster=document.createElement('img');
  poster.alt='';
  poster.decoding='async';
  poster.addEventListener('error',()=>poster.remove(),{once:true});
  const captain=stage.team.at(-1);
  poster.src=clipsByCaptain.get(captain)==='rage-quit'?'/campaign-media/rage-quit.webp':coverSource(captain);
  layer.append(poster);
  arena.prepend(layer);
  arena.classList.add('has-campaign-scenery');
  scene={arena,layer};
  const src=footageFor(stage);
  if(!src||!running){
   cancelPreparation();
   return;
  }

  const reused=prepared?.src===src;
  const clip=reused?prepared:makeClip(src);
  if(reused)prepared=null;
  else cancelPreparation();
  scene.clip=clip;
  clip.layer=layer;
  clip.video.volume=volume;
  if(clip.video.currentTime>.05)clip.video.currentTime=0;
  if(!clip.video.paused&&!clip.failed)layer.classList.add('footage-ready');
  layer.append(clip.video);
  const button=document.createElement('button');
  button.type='button';
  button.className='outline campaign-scene-audio';
  button.addEventListener('click',()=>retry(clip));
  clip.button=button;
  arena.querySelector('.console-toolbar').append(button);
  updateButton(clip);
  play(clip);
 }

 function setPlaying(running){
  const clip=scene?.clip;
  if(!clip||clip.wanted===running)return;
  clip.wanted=running;
  if(running)play(clip);
  else pause(clip);
  updateButton(clip);
 }

 function detach(){
  if(!scene)return;
  const {arena,layer,clip}=scene;
  releaseClip(clip);
  clip?.button?.remove();
  layer.remove();
  arena.classList.remove('has-campaign-scenery');
  scene=null;
 }

 function syncAudio(){
  const clip=scene?.clip;
  if(!clip)return;
  if(sound.enabled&&clip.blocked&&!clip.failed){
   pause(clip);
   clip.blocked=false;
  }
  clip.video.muted=!sound.enabled||clip.blocked;
  updateButton(clip);
  play(clip);
 }

 function syncVisibility(){
  const clip=scene?.clip;
  if(document.hidden){
   pause(clip);
   cancelPreparation();
  }else play(clip);
 }
 document.addEventListener('gdlb-game-sound',syncAudio);
 document.addEventListener('visibilitychange',syncVisibility);
 window.addEventListener('pagehide',()=>{
  pause(scene?.clip);
  cancelPreparation();
 });
 window.addEventListener('pageshow',syncVisibility);
 return {prepare,cancelPreparation,attach,setPlaying,detach};
}
