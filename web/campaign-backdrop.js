import {watchGameMusic} from './game-music-focus.js';
import {ico} from './icons.js';
import {musicVolume,onAudioLevels} from './audio-levels.js';
const clipsByCaptain=new Map([
 [6508283,'retray'],
 [11280109,'dream-signal'],
 [110044659,'rage-quit'],
 [26949498,'spooky-light'],
 [27319926,'through-time'],
 [18533341,'infernal-arena'],
 [27732941,'outerspace'],
 [27973097,'ghost-town'],
 [40638411,'mind-control'],
 [27448202,'magmatic-sanctuary'],
 [29394058,'payload'],
 [4259126,'scarlet-surge'],
 [12057578,'unity']
]);
const volume=1;

function footageFor(stage){
 const clip=clipsByCaptain.get(stage?.team.at(-1));
 return clip?'/campaign-media/'+clip+'.mp4?v=2':null;
}

export function createCampaignBackdrop({sound,coverSource}){
 let scene=null,prepared=null;

 function updateButton(clip){
  if(!clip.button)return;
  clip.button.innerHTML=clip.failed?ico('retry')+' Retry campaign footage':'Enable campaign soundtrack';
  clip.button.hidden=!clip.failed&&(!clip.blocked||!sound.enabled);
 }

 function mixAudio(clip){
  if(!clip.mix&&sound.enabled)clip.mix=sound.connectMusicElement?.(clip.video);
  clip.video.volume=clip.mix?1:musicVolume(volume);
  clip.video.muted=!sound.enabled||clip.blocked||!musicVolume(volume);
 }
 function play(clip){
  if(!clip||clip.released||document.hidden||clip.failed)return;
  const {video}=clip;
  mixAudio(clip);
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
  video.volume=musicVolume(volume);
  const clip={video,src,unwatchMusic:watchGameMusic(video),blocked:false,failed:false,pending:false,released:false,attempt:0};
  video.addEventListener('playing',()=>{if(!clip.released){mixAudio(clip);clip.layer?.classList.add('footage-ready');}});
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
  clip.unwatchMusic();
  pause(clip);clip.mix?.disconnect();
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
 }

 function retry(clip){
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

 function attach(arena,stage){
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
  if(!src){
   cancelPreparation();
   return;
  }

  const reused=prepared?.src===src;
  const clip=reused?prepared:makeClip(src);
  if(reused)prepared=null;
  else cancelPreparation();
  scene.clip=clip;
  clip.layer=layer;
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
  mixAudio(clip);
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
 onAudioLevels(()=>{if(scene?.clip)mixAudio(scene.clip);if(prepared)prepared.video.volume=musicVolume(volume);});
 document.addEventListener('gdlb-game-sound',syncAudio);
 document.addEventListener('visibilitychange',syncVisibility);
 window.addEventListener('pagehide',()=>{
  pause(scene?.clip);
  cancelPreparation();
 });
 window.addEventListener('pageshow',syncVisibility);
 return {prepare,cancelPreparation,attach,detach};
}
