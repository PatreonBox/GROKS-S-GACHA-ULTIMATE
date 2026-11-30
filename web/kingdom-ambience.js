import {musicVolume,onAudioLevels} from './audio-levels.js';
export function kingdomAmbience(sound,canvas){
 let muted=false,opened=false,current,frame=0,tracks;
 try{muted=localStorage.getItem('gdlb.kingdomAmbience')==='off';}catch{}
 const gains=new Map();
 function applyVolumes(){tracks?.forEach(track=>{track.volume=musicVolume(gains.get(track)||0);});}
 const unwatchVolume=onAudioLevels(applyVolumes);
 const listeners=new AbortController(),{signal}=listeners;
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;current=null;
  tracks?.forEach(track=>track.pause());
 }
 function update(night){
  if(muted||!sound.enabled||!opened||document.hidden){stop();return;}
  tracks??=['day','night'].map(name=>{
   const audio=new Audio('/assets/audio/kingdom-'+name+'.mp3');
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
 let night=false;
 function unlock(){
  if(opened||muted||!sound.enabled)return;
  opened=true;update(night);
 }
 canvas.addEventListener('pointerdown',unlock,{signal});
 document.addEventListener('pointerdown',unlock,{signal});
 document.addEventListener('keydown',unlock,{signal});
 document.addEventListener('gdlb-game-sound',()=>update(night),{signal});
 document.addEventListener('visibilitychange',()=>update(night),{signal});
 return {get muted(){return muted;},setNight(next){night=next;update(night);},toggle(){
  muted=!muted;
  try{localStorage.setItem('gdlb.kingdomAmbience',muted?'off':'on');}catch{}
  if(muted)stop();else{opened=true;update(night);}
 },dispose(){unwatchVolume();listeners.abort();stop();tracks?.forEach(track=>{track.removeAttribute('src');track.load();});}};
}
