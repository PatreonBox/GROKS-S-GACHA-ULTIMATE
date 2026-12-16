import {musicVolume,onAudioLevels} from './audio-levels.js';
import {watchGameMusic,setGameMusicActive} from './game-music-focus.js';
import {selection,findSong} from './soundtracks.js';
const puzzles=['sunlit-cafe','music/elevator-bossa-nova','music/hallway','music/creo-carnivores','music/charlies-inferno','music/future-funk','music/creo-flow','music/solitary'];
const fun=['music/holy-place-3','music/epic-battle','music/tidal-wave-vorlex','music/crim3s-lost','music/isolation','music/electroman-sairk','music/creo-red-haze'];

// One player per game. A null default leaves the level's synchronized audio in charge.
export function arcadeTrack(name,sound,mode){
 const list=name==='puzzles'?puzzles:name==='fun'?fun:[name];
 const key='gdk.playlist.'+mode;
 let index=0,repeat=list.length===1;
 if(list.length>1){
  try{
   const saved=JSON.parse(localStorage.getItem(key)??localStorage.getItem(name==='fun'?'gdk.funMusic.v2':'gdk.puzzleMusic.v1.2'));
   index=Math.max(0,list.indexOf(saved?.track));repeat=saved?.repeat===true;
  }catch{}
 }
 const audio=new Audio(),release=watchGameMusic(audio);
 const events=new EventTarget(),controller=new AbortController();
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal});
 let active=false,closed=false,blocked=false,source,override;
 audio.preload='none';
 function sync(){
  if(closed)return;
  override=selection(mode);
  const next=findSong(override==='default'?list[index]:override)?.src;
  if(next!==source){
   audio.pause();source=next;
   if(source)audio.src=source;
   else{audio.removeAttribute('src');audio.load()}
  }
  audio.loop=override!=='default'||repeat;
  audio.volume=musicVolume(.68);
  // Off also suppresses a device playlist while this game owns the sound.
  setGameMusicActive(events,active&&override==='off');
  if(document.hidden||!source||!active||!sound.enabled||!audio.volume){audio.pause();return}
  if(audio.paused)audio.play().catch(e=>{if(!closed&&next===source&&e.name==='NotAllowedError')blocked=true});
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify({track:list[index],repeat}))}catch{}
  sync();events.dispatchEvent(new Event('change'));
 }
 function select(i){
  if(closed||!Number.isInteger(i))return;
  index=((i%list.length)+list.length)%list.length;save();
 }
 const stopWatching=onAudioLevels(sync);
 listen(audio,'ended',()=>{if(active&&!audio.loop)select(index+1)});
 listen(audio,'playing',()=>{blocked=false});
 listen(document,'visibilitychange',sync);
 listen(document,'gdlb-game-sound',sync);
 listen(document,'gdk-song-change',e=>{if(e.detail.mode===mode){sync();events.dispatchEvent(new Event('change'))}});
 for(const event of ['pointerdown','keydown'])listen(document,event,()=>{if(blocked)sync()});
 sync();
 return {
  mode,title:name==='fun'?'Fun playlist':'Puzzle playlist',titles:list.map(key=>findSong(key)?.title||'Level soundtrack'),
  get index(){return index},get repeat(){return repeat},get custom(){return override!=='default'},
  select,toggleRepeat(){if(list.length>1){repeat=!repeat;save()}},
  onChange(fn){listen(events,'change',fn)},
  play(){active=true;sync()},
  pause(){active=false;sync()},
  rewind(){if(source)audio.currentTime=0},
  destroy(){
   closed=true;controller.abort();audio.pause();release();setGameMusicActive(events,false);
   stopWatching();audio.removeAttribute('src');audio.load();
  }
 };
}
