import {musicVolume,onAudioLevels} from './audio-levels.js';
import {watchGameMusic} from './game-music-focus.js';

export function arcadeTrack(name,sound){
 const audio=new Audio('/arcade-audio/'+name+'.mp3'),release=watchGameMusic(audio);
 audio.loop=true;
 let active=false,closed=false;
 function sync(){
  audio.volume=musicVolume(.68);
  if(!active||closed||document.hidden||!sound.enabled||!audio.volume)audio.pause();
  else if(audio.paused)audio.play().catch(()=>{});
 }
 const stopWatching=onAudioLevels(sync);
 document.addEventListener('visibilitychange',sync);
 return {
  play(){active=true;sync()},
  pause(){active=false;sync()},
  rewind(){audio.currentTime=0},
  destroy(){
   closed=true;audio.pause();release();stopWatching();
   document.removeEventListener('visibilitychange',sync);
   audio.removeAttribute('src');audio.load();
  }
 };
}
