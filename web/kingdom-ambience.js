import {watchGameMusic} from './game-music-focus.js';
import {kingdomAmbienceEnabled,musicVolume,onAudioLevels} from './audio-levels.js';
export function kingdomAmbience(sound,canvas){
 let night=false,opened=false,current,frame=0,tracks;
 const gains=new Map(),musicWatchers=[];
 function applyVolumes(){tracks?.forEach(track=>{track.volume=musicVolume(gains.get(track)||0);});}
 const unwatchVolume=onAudioLevels(()=>{applyVolumes();update(night);});
 const listeners=new AbortController(),{signal}=listeners;
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;current=null;
  tracks?.forEach(track=>track.pause());
 }
 function update(night){
  if(!kingdomAmbienceEnabled()||!sound.enabled||!opened||document.hidden){stop();return;}
  tracks??=['day','night'].map(name=>{
   const audio=new Audio('/assets/audio/kingdom-'+name+'.mp3');
   musicWatchers.push(watchGameMusic(audio));
   audio.loop=true;audio.preload='none';audio.volume=0;
   return audio;
  });
  const target=tracks[Number(night)];
  if(current===target)return;
  current=target;
  target.play().catch(()=>{if(current===target){current=null;opened=false;}});
  cancelAnimationFrame(frame);
  const old=tracks[1-Number(night)],starts=[gains.get(target)||0,gains.get(old)||0],start=performance.now();
  function blend(now){
   const t=Math.max(0,Math.min(1,(now-start)/1300));
   gains.set(target,starts[0]+(.30-starts[0])*t);gains.set(old,starts[1]*(1-t));applyVolumes();
   if(t===1){old.pause();frame=0;}else frame=requestAnimationFrame(blend);
  }
  frame=requestAnimationFrame(blend);
 }
 function unlock(){
  if(opened)return;
  opened=true;update(night);
 }
 canvas.addEventListener('pointerdown',unlock,{signal});
 document.addEventListener('pointerdown',unlock,{signal});
 document.addEventListener('keydown',unlock,{signal});
 document.addEventListener('gdlb-game-sound',()=>update(night),{signal});
 document.addEventListener('visibilitychange',()=>update(night),{signal});
 return {setNight(next){night=next;update(night);},dispose(){unwatchVolume();listeners.abort();stop();musicWatchers.forEach(release=>release());tracks?.forEach(track=>{track.removeAttribute('src');track.load();});}};
}
