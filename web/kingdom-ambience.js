import {setGameMusicActive} from './game-music-focus.js';
import {kingdomAmbienceEnabled,musicVolume,onAudioLevels} from './audio-levels.js';

export function kingdomAmbience(sound){
 const listeners=new AbortController(),{signal}=listeners;
 let night=false,current=null,tracks,frame=0,request=0,ownsMusic=false;
 const gains=new Map();
 // Both tracks belong to the same scene. Pausing one or backgrounding the
 // browser must not give the menu a turn between them.
 function focus(active){
  if(ownsMusic===active)return;
  ownsMusic=active;setGameMusicActive(listeners,active);
 }
 function applyVolumes(){tracks?.forEach(track=>{track.volume=musicVolume(gains.get(track)||0);});}
 function stop(){
  request++;cancelAnimationFrame(frame);frame=0;current=null;
  tracks?.forEach(track=>track.pause());gains.clear();focus(false);
 }
 function update(){
  if(signal.aborted)return;
  if(!kingdomAmbienceEnabled()||!sound.enabled||!musicVolume(1)){stop();return;}
  tracks??=['day','night'].map(name=>{
   const audio=new Audio('/assets/audio/kingdom-'+name+'.mp3');
   audio.loop=true;audio.preload='none';audio.volume=0;
   audio.addEventListener('error',()=>{if(current===audio)stop();},{signal});
   return audio;
  });
  const target=tracks[Number(night)];
  if(current===target&&!target.paused)return;
  current=target;focus(true);
  const token=++request;
  target.play().catch(()=>{if(request===token&&!document.hidden)stop();});
  cancelAnimationFrame(frame);
  const old=tracks[1-Number(night)],starts=[gains.get(target)||0,gains.get(old)||0],start=performance.now();
  function blend(now){
   if(token!==request)return;
   const t=document.hidden?1:Math.min(1,Math.max(0,(now-start)/1300));
   gains.set(target,starts[0]+(.30-starts[0])*t);gains.set(old,starts[1]*(1-t));applyVolumes();
   if(t===1){old.pause();frame=0;}else frame=requestAnimationFrame(blend);
  }
  if(!old.paused&&!document.hidden)frame=requestAnimationFrame(blend);
  else blend(start+1300);
 }
 const unwatchVolume=onAudioLevels(()=>{applyVolumes();update();});
 function resume(){if(!current||current.paused)update();}
 document.addEventListener('pointerdown',resume,{signal});
 document.addEventListener('keydown',resume,{signal});
 document.addEventListener('gdlb-game-sound',update,{signal});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&frame&&current){
   cancelAnimationFrame(frame);frame=0;
   for(const track of tracks){
    if(track!==current)track.pause();
    gains.set(track,track===current ? .30 : 0);
   }
   applyVolumes();
  }else if(!document.hidden)resume();
 },{signal});
 window.addEventListener('pageshow',resume,{signal});
 update();
 return {
  setNight(next){if(night!==next){night=next;update();}},
  dispose(){unwatchVolume();listeners.abort();stop();tracks?.forEach(track=>{track.removeAttribute('src');track.load();});}
 };
}
