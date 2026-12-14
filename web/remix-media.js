import {ico} from './icons.js';

export const remixTracks={
 'future-funk':'What’s a Future Funk? · LemKuuja',
 bike:'BIKE · Tanger',
 tidal:'Tidal Wave soundtrack excerpt',
 limbo:'Isolation · NightHawk22',
 'beep-beep':'Beep Beep · Schtiffles',
 cataclysm:'At the Speed of Light · Dimrain47',
 'speed-of-light':'At the Speed of Light · Dimrain47',
 'ricochet-love':'Ricochet Love · Waterflame',
 'golden-haze':'Golden Haze (Prev) · Detious',
 'blast-processing':'Blast Processing · Waterflame',
 polargeist:'Polargeist · Step',
 'nine-circles':'NK – Nine Circles · Rukkus',
 carnivores:'Carnivores · Creo',
 epilogue:'Epilogue · Creo',
 reverie:'Reverie · EspiDev'
};
const newgrounds=id=>'https://www.newgrounds.com/audio/listen/'+id;
const sourceIds={bike:1191782,'nine-circles':533927,'blast-processing':507560,polargeist:523561,'speed-of-light':467339,cataclysm:467339,'beep-beep':715825,'ricochet-love':233860,'golden-haze':557117,carnivores:690265,epilogue:723714,reverie:787986};
const originalSoundtracks={
 86084399:['Isolation · NightHawk22','https://nighthawk22.com/music/darkmatter/isolation/'],
 44062068:['What’s a Future Funk? · LemKuuja','https://soundcloud.com/lemkuuja/whats-a-future-funk'],
 34085027:['Beep Beep · Schtiffles',newgrounds(715825)],
 89886591:['BIKE · Tanger',newgrounds(1191782)],
 13519:['Polargeist · Step',newgrounds(523561)]
};
const arcadeTracks={'ricochet-love':'amethyst-ufo',bike:'bike','future-funk':'future-funk','nine-circles':'nine-circles','blast-processing':'blast-processing',polargeist:'polargeist',limbo:'limbo-keys','beep-beep':'b-flight',cataclysm:'cataclysm','speed-of-light':'bloodbath','golden-haze':'golden-haze'};
export const remixTrackSource=track=>Object.hasOwn(arcadeTracks,track)?'/arcade-audio/'+arcadeTracks[track]+'.mp3':'/assets/audio/remix/'+track+'.mp3';

export function remixMusicTime(course,elapsed){
 const lead=course.musicLead;
 return elapsed+(course.musicOffset??0)+(lead&&elapsed<lead.until?lead.seconds:0);
}

export function remixMusicCredit(track,levelId){
 const original=originalSoundtracks[levelId];
 const title=remixTracks[track];
 const id=sourceIds[track];
 const link=(href,label)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
 if(!title)return original?'<p class="runner-track">Listen to the original soundtrack · '+link(original[1],original[0])+'</p>':'';
 const license=['blast-processing','golden-haze','ricochet-love'].includes(track)
  ?' · '+link('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0'):
  ['speed-of-light','cataclysm','epilogue','carnivores'].includes(track)?' · '+link('https://creativecommons.org/licenses/by-nc/3.0/','CC BY-NC 3.0'):
   track==='reverie'?' · '+link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0'):'';
 const credit=(track==='limbo'||track==='future-funk')&&original?link(original[1],title)+' · Finale excerpt':
  id?link(newgrounds(id),title)+' · Excerpt':title;
 const icon=levelId===86407629?'':ico('musicNote')+' ';
 return '<p class="runner-track">'+icon+credit+license+'<span data-track-status role="status"></span></p>';
}

export function remixMusic(track,sound,button,isRunning,{loop=true,continuous=false,excerpt,alternative}={}){
 if(!Object.hasOwn(remixTracks,track))return null;
 const src=excerpt?'/arcade-audio/'+excerpt+'.mp3':remixTrackSource(track),volume=continuous?.56:.48;
 const status=button.closest('.runner-bar')?.querySelector('[data-track-status]');
 let enabled=true,failed=false,pending=false,closed=false,request=0;
 let startedAt=null,offset=0,stopCue=null,lastCorrection=-Infinity;
 try{enabled=localStorage.getItem('gdlb.arcadeMusic')!=='off'}catch{}
 const audible=()=>enabled&&sound.enabled&&!alternative?.custom;
 alternative?.onChange(()=>{stopPlayback();applySound()});
 const position=()=>offset+(startedAt===null?0:Math.max(0,performance.now()-startedAt)/1000);
 sound.preloadLevelMusic(src);
 function sync(){
  const active=audible()&&!failed;
  button.hidden=Boolean(alternative?.custom);
  button.disabled=!sound.enabled;
  button.setAttribute('aria-pressed',String(active));
  button.title=!sound.enabled?'Enable game audio to hear '+remixTracks[track]:
   failed?'Retry level music':active?'Mute level music':'Enable level music';
  button.setAttribute('aria-label',button.title);
  button.innerHTML=ico(failed&&sound.enabled?'retry':active?'volume':'muted');
  if(status)status.textContent=failed?' · Audio unavailable. Use the music button to retry.':'';
 }
 function stopPlayback(){
  request++;pending=false;
  stopCue?.();stopCue=null;
 }
 function play(){
  if(closed||document.hidden||!audible()||pending||stopCue||startedAt===null)return;
  const active=++request;
  const ready=duration=>{
   if(active!==request)return;
   pending=false;
   if(closed||document.hidden||!audible()||startedAt===null)return;
   const seconds=position();
   if(!loop&&duration&&seconds>=duration)return;
   stopCue=duration?sound.playLevelMusic(src,seconds,{loop,volume}):null;
   failed=!stopCue;
   sync();
  };
  const duration=sound.prepareLevelMusic(src);
  if(typeof duration==='number')ready(duration);
  else{pending=true;duration.then(ready);}
 }
 function prime(){return sound.prepareLevelMusic(src);}
 function pause(){
  if(startedAt!==null)offset=position();
  startedAt=null;
  stopPlayback();
 }
 function start({rewind=false,seek}={}){
  if(rewind||Number.isFinite(seek)){pause();offset=Number.isFinite(seek)?Math.max(0,seek):0;}
  if(closed||document.hidden)return;
  startedAt??=performance.now();
  play();
 }
 function align(seconds,tolerance=.16){
  const now=performance.now();
  if(startedAt===null||Math.abs(position()-seconds)<tolerance||now-lastCorrection<800)return;
  lastCorrection=now;start({seek:seconds});
 }
 function applySound(){
  if(!audible())stopPlayback();
  else if(isRunning())play();
  sync();
 }
 button.onclick=()=>{
  if(failed)failed=false;
  else{
   enabled=!enabled;
   try{localStorage.setItem('gdlb.arcadeMusic',enabled?'on':'off')}catch{}
  }
  applySound();
 };
 document.addEventListener('gdlb-game-sound',applySound);
 sync();
 return {
  prime,start,align,pause,
  get playing(){return Boolean(stopCue);},
  reset(){pause();offset=0;lastCorrection=-Infinity;},
  close(){closed=true;pause();document.removeEventListener('gdlb-game-sound',applySound);}
 };
}
