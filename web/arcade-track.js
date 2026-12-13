import {musicVolume,onAudioLevels} from './audio-levels.js';
import {watchGameMusic} from './game-music-focus.js';

const tracks={
 'music/uphill':'Uphill Battle (Remix)',
 'sunlit-cafe':'Sunlit Café',
 'music/elevator-bossa-nova':'The Elevator Bossa Nova',
 'music/hallway':'You’re Walking Down the Hallway (Instrumental)',
 'music/creo-carnivores':'Creo — Carnivores',
 'music/creo-flow':'Creo — Flow',
 'music/charlies-inferno':"Charlie’s Inferno (Instrumental)",
 'music/future-funk':'Future Funk',
 'music/epic-battle':'Epic Battle',
 'music/unity':'TheFatRat — Unity',
 'music/solitary':'Solitary — Lofi Hip Hop Beat',
 'music/tidal-wave-vorlex':'Dion Timmer — Shiawase VIP (Vorlex Remix) [Tidal Wave]',
 'music/crim3s-lost':'CRIM3S — Lost',
 'music/isolation':'Isolation',
 'music/electroman-sairk':'Waterflame — Electroman Adventures (Sairk Remake)',
 'music/creo-red-haze':'Creo — Red Haze',
 'music/holy-place-3':'Holy Place 3',
 'sonic-wave-full':'Sonic Wave'
};
const puzzles=['sunlit-cafe','music/elevator-bossa-nova','music/hallway','music/creo-carnivores','music/charlies-inferno','music/future-funk','music/creo-flow','music/solitary'];
const fun=['music/holy-place-3','music/epic-battle','music/tidal-wave-vorlex','music/crim3s-lost','music/isolation','music/electroman-sairk','music/creo-red-haze'];
const storageKey='gdk.puzzleMusic.v1';

export function arcadeTrack(name,sound){
 const themed=name==='puzzles'||name==='fun';
 const list=name==='music/uphill'?[name]:name==='puzzles'?puzzles:name==='fun'?fun:[name,...puzzles.filter(id=>id!==name)];
 const key=name==='fun'?'gdk.funMusic.v2':themed?storageKey+'.2':'gdk.courseMusic.'+name;
 let index=0,repeat=list.length===1;
 if(list.length>1){
  try{
   const saved=JSON.parse(localStorage.getItem(key));
   index=Math.max(0,list.indexOf(saved?.track));repeat=saved?.repeat===true;
  }catch{}
 }
 const url=()=>'/arcade-audio/'+list[index]+'.mp3';
 const audio=new Audio(),release=watchGameMusic(audio);
 const events=new EventTarget(),controller=new AbortController();
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal});
 let active=false,closed=false,blocked=false;
 audio.preload='none';audio.src=url();audio.loop=repeat;
 function sync(){
  audio.volume=musicVolume(.68);
  if(!active||closed||document.hidden||!sound.enabled||!audio.volume){
   audio.pause();return;
  }
  if(audio.paused){
   const source=audio.src;
   audio.play().catch(e=>{
    if(!closed&&source===audio.src&&e.name==='NotAllowedError')blocked=true;
   });
  }
 }
 function save(){
  if(list.length>1){
   try{localStorage.setItem(key,JSON.stringify({track:list[index],repeat}))}catch{}
  }
  events.dispatchEvent(new Event('change'));
 }
 function select(i){
  if(closed||!Number.isInteger(i))return;
  index=((i%list.length)+list.length)%list.length;
  audio.src=url();save();sync();
 }
 const stopWatching=onAudioLevels(sync);
 listen(audio,'ended',()=>{if(active&&!repeat)select(index+1)});
 listen(audio,'playing',()=>{blocked=false});
 listen(document,'visibilitychange',sync);
 listen(document,'gdlb-game-sound',sync);
 for(const event of ['pointerdown','keydown'])listen(document,event,()=>{if(blocked)sync()});
 return {
  title:name==='fun'?'Fun playlist':themed?'Puzzle playlist':'Training playlist',titles:list.map(key=>tracks[key]||key),
  get index(){return index},get repeat(){return repeat},
  select,toggleRepeat(){if(list.length>1){audio.loop=repeat=!repeat;save()}},
  onChange(fn){listen(events,'change',fn)},
  play(){active=true;sync()},
  pause(){active=false;sync()},
  rewind(){audio.currentTime=0},
  destroy(){
   closed=true;controller.abort();audio.pause();release();stopWatching();
   audio.removeAttribute('src');audio.load();
  }
 };
}
