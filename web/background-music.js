import {musicVolume,onAudioLevels} from './audio-levels.js';
import {setGdText} from './gd-text.js';

const audioFile=file=>file.size>0&&(/^audio\//i.test(file.type)||/\.(mp3|m4a|wav|ogg|oga|flac|aac|opus|weba)$/i.test(file.name));
const title=file=>file.name.replace(/\.[^.]+$/,'')||file.name;
const loopKey='gdlb.loopPlaylist';

function openPlaylist(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('gdlb.backgroundMusic',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('tracks',{keyPath:'id',autoIncrement:true});
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}

function transact(db,mode,work){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('tracks',mode),result=work(tx.objectStore('tracks'));
  tx.oncomplete=()=>resolve(result());
  tx.onabort=()=>reject(tx.error);
 });
}

export function setupBackgroundMusic(sound){
 const button=document.getElementById('gameMusic'),dialog=document.getElementById('musicLibrary');
 const el=key=>dialog.querySelector('[data-music-'+key+']');
 const select=dialog.querySelector('select'),files=el('files'),play=el('play'),next=el('next'),remove=el('remove');
 const loop=el('loop'),status=el('status'),audio=new Audio(),otherMusic=new Set();
 let tracks=[],selected=null,url=null,playing=false,notice='',db,loading,busy=false,generation=0;
 try{loop.checked=localStorage.getItem(loopKey)==='on';}catch{}
 audio.preload='none';

 function paint(){
  const available=Boolean(selected);
  play.disabled=!available;next.disabled=tracks.length<2;
  select.disabled=remove.disabled=!available||busy;
  el('import').disabled=busy;
  setGdText(play,playing?'Pause':'Play');
  status.textContent=notice||(playing&&otherMusic.size?'Paused for the game soundtrack.':
   playing&&(!sound.enabled||!musicVolume(1))?'Game audio is muted.':
   playing&&selected?'Playing '+title(selected.file):available?'Ready to play.':'Import MP3s or other audio files from this device.');
 }
 function sync(){
  audio.volume=musicVolume(1);
  const request=++generation;
  if(!selected||!playing||document.hidden||otherMusic.size||!sound.enabled||!audio.volume)audio.pause();
  else if(audio.paused){
   audio.play().catch(error=>{
    if(request!==generation||error.name==='AbortError')return;
    playing=false;
    notice=error.name==='NotAllowedError'?'Press Play to start your playlist.':'This file could not be played. Choose another track.';
    paint();
   });
  }
  paint();
 }
 function selectTrack(track){
  if(track!==selected){
   audio.pause();
   if(url)URL.revokeObjectURL(url);
   selected=track;url=track?URL.createObjectURL(track.file):null;
   if(url)audio.src=url;
   else{audio.removeAttribute('src');audio.load();playing=false;}
  }
  select.selectedIndex=track?tracks.indexOf(track):0;
  sync();
 }
 function list(){
  const choices=tracks.length?tracks.map(track=>new Option(title(track.file))):[new Option('Choose your audio files')];
  select.replaceChildren(...choices);
 }
 function load(){
  return loading??=(async()=>{
   busy=true;paint();
   try{
    db=await openPlaylist();
    tracks=await transact(db,'readonly',store=>{const all=store.getAll();return ()=>all.result;});
   }catch{db=null;}
   list();busy=false;selectTrack(tracks[0]||null);
  })();
 }
 function advance(automatic){
  const index=tracks.indexOf(selected);
  if(index<0)return;
  if(index===tracks.length-1&&automatic&&!loop.checked){
   playing=false;audio.currentTime=0;sync();return;
  }
  const target=tracks[(index+1)%tracks.length];
  if(target===selected)audio.currentTime=0;
  notice='';selectTrack(target);
 }
 files.onchange=async()=>{
  const chosen=Array.from(files.files).filter(audioFile);
  files.value='';
  if(!chosen.length){notice='Choose a non-empty audio file.';paint();return;}
  await load();
  busy=true;notice='';paint();
  let added=chosen.map(file=>({file}));
  try{
   if(!db)throw Error();
   added=await transact(db,'readwrite',store=>{
    const requests=added.map(record=>store.add(record));
    return ()=>added.map((record,i)=>({...record,id:requests[i].result}));
   });
  }catch{notice='Imported for this session. Device storage is unavailable.';}
  const first=!selected;
  tracks.push(...added);list();busy=false;
  selectTrack(first?added[0]:selected);
 };
 remove.onclick=async()=>{
  if(!selected||busy)return;
  const index=tracks.indexOf(selected);
  busy=true;notice='';paint();
  try{
   if(selected.id!=null)await transact(db,'readwrite',store=>{store.delete(selected.id);return ()=>null;});
   tracks.splice(index,1);list();selectTrack(tracks[Math.min(index,tracks.length-1)]||null);
  }catch{notice='The track could not be removed. Try again.';}
  busy=false;paint();
 };
 select.onchange=()=>{notice='';selectTrack(tracks[select.selectedIndex]);};
 play.onclick=()=>{notice='';playing=!playing;sync();};
 next.onclick=()=>advance(false);
 loop.onchange=()=>{try{localStorage.setItem(loopKey,loop.checked?'on':'off');}catch{}};
 el('import').onclick=()=>files.click();
 el('close').onclick=()=>dialog.close();
 button.onclick=()=>{dialog.showModal();load();};
 audio.addEventListener('ended',()=>{if(playing)advance(true);});
 audio.addEventListener('error',()=>{
  if(!url||!audio.error)return;
  playing=false;notice='This file could not be played. Choose another track.';paint();
 });
 document.addEventListener('gdlb-game-music',({detail:{source,active}})=>{
  if(active)otherMusic.add(source);else otherMusic.delete(source);
  sync();
 });
 onAudioLevels(sync);
 document.addEventListener('gdlb-game-sound',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{generation++;audio.pause();});
 window.addEventListener('pageshow',sync);
 paint();
}
