import {addSongButton} from './music-picker.js';
import {selection,findSong} from './soundtracks.js';
import {audioPercent,musicVolume,onAudioLevels} from './audio-levels.js';
import {setGdText} from './gd-text.js';

const audioFile=file=>file.size>0&&(/^audio\//i.test(file.type)||/\.(mp3|m4a|wav|ogg|oga|flac|aac|opus|weba)$/i.test(file.name));
const title=file=>file.name.replace(/\.[^.]+$/,'')||file.name;
const loopKey='gdlb.loopPlaylist',repeatKey='gdlb.repeatSong';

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
 const repeat=el('repeat');
 const menu=new Audio();
 menu.preload='none';menu.loop=true;
 addSongButton(dialog.querySelector('.music-library-actions'),dialog,'menu');
 let menuSrc,menuBlocked=false,lastSecond=-1;
 const menuKey='gdk.game.menu.resume';
 function checkpoint(){
  if(!menuSrc||!menu.currentTime||menu.readyState<1)return;
  try{sessionStorage.setItem(menuKey,JSON.stringify({src:menuSrc,time:menu.currentTime}))}catch{}
 }
 menu.addEventListener('timeupdate',()=>{
  if(lastSecond===Math.floor(menu.currentTime))return;
  lastSecond=Math.floor(menu.currentTime);checkpoint();
 });
 menu.addEventListener('loadedmetadata',()=>{
  try{
   const point=JSON.parse(sessionStorage.getItem(menuKey));
   if(point?.src===menuSrc&&Number.isFinite(point.time)&&point.time>0&&point.time<menu.duration)menu.currentTime=point.time;
  }catch{}
 });
 function menuSync(){
  const choice=selection('menu'),src=findSong(choice==='default'?'music/gdk-menu':choice)?.src;
  const allowed=['','#menu','#leaderboard'].includes(location.hash)&&!otherMusic.size&&!playing&&sound.enabled&&audioPercent('music')>0;
  if(!src||!allowed){menu.pause();return}
  if(menuSrc!==src){menu.src=src;menuSrc=src}
  menu.volume=audioPercent('music')/100;
  if(menu.paused)menu.play().then(()=>{menuBlocked=false}).catch(e=>{menuBlocked=e.name==='NotAllowedError'});
 }
 for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{if(menuBlocked)menuSync()});
 window.addEventListener('hashchange',menuSync);
 document.addEventListener('gdk-song-change',menuSync);
 document.addEventListener('gdk-section',menuSync);
 window.addEventListener('pagehide',()=>{checkpoint();menu.pause()});

 try{loop.checked=localStorage.getItem(loopKey)==='on';repeat.checked=localStorage.getItem(repeatKey)==='on';}catch{}
 audio.loop=repeat.checked;
 repeat.onchange=()=>{
  audio.loop=repeat.checked;
  try{localStorage.setItem(repeatKey,repeat.checked?'on':'off');}catch{}
 };
 audio.preload='none';
 const nowPlaying=document.getElementById('nowPlaying'),name=nowPlaying.querySelector('.track-name');
 const bars=[...nowPlaying.querySelectorAll('.track-meter i')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mix,levels,meterFrame=0,lastSample=0,sounding=false;
 function meter(time){
  meterFrame=0;
  if(nowPlaying.hidden||!mix?.analyser||reduced.matches)return;
  if(time-lastSample>=75){
   lastSample=time;mix.analyser.getByteFrequencyData(levels);
   const bands=[50,170,540,1900,6000],binHz=mix.sampleRate/mix.analyser.fftSize;
   bars.forEach((bar,i)=>{
    const lo=Math.min(levels.length-1,Math.floor(bands[i]/binHz)),hi=Math.min(levels.length,Math.max(lo+1,Math.ceil(bands[i+1]/binHz)));
    let energy=0;for(let j=lo;j<hi;j++)energy+=levels[j]*levels[j];
    bar.style.transform='scaleY('+Math.max(.12,Math.sqrt(energy/(hi-lo))/255)+')';
   });
  }
  meterFrame=requestAnimationFrame(meter);
 }
 function showTrack(){
  const visible=sounding&&playing&&selected&&!audio.paused&&!audio.ended&&!document.hidden&&sound.enabled&&musicVolume(1)>0&&!otherMusic.size;
  nowPlaying.hidden=!visible;
  if(visible){
   name.textContent=title(selected.file);nowPlaying.title=name.textContent;
   if(!mix){mix=sound.connectMusicElement?.(audio,true);if(mix){audio.volume=1;levels=new Uint8Array(mix.analyser.frequencyBinCount);}}
   nowPlaying.querySelector('.track-meter').hidden=!mix||reduced.matches;
   if(!meterFrame&&mix&&!reduced.matches)meterFrame=requestAnimationFrame(meter);
  }else if(meterFrame){cancelAnimationFrame(meterFrame);meterFrame=0;}
 }
 for(const event of ['playing','pause','ended','waiting','emptied','error']){
  audio.addEventListener(event,()=>{sounding=event==='playing';showTrack();});
 }
 reduced.addEventListener('change',showTrack);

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
  menuSync();
  audio.volume=mix?1:musicVolume(1);
  const request=++generation;
  if(!selected||!playing||otherMusic.size||!sound.enabled||!musicVolume(1))audio.pause();
  else if(audio.paused){
   audio.play().catch(error=>{
    if(request!==generation||error.name==='AbortError')return;
    playing=false;
    notice=error.name==='NotAllowedError'?'Press Play to start your playlist.':'This file could not be played. Choose another track.';
    paint();
   });
  }
  paint();showTrack();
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
 play.onclick=event=>{sound.unlock(event);notice='';playing=!playing;sync();};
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
 window.addEventListener('pageshow',sync);menuSync();
 paint();
}
