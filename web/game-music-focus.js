// Scene bundles and the main UI share the same document, even when they load separate modules.
export function setGameMusicActive(source,active){
 document.dispatchEvent(new CustomEvent('gdlb-game-music',{detail:{source,active}}));
}

export function watchGameMusic(media){
 let playing=false,announced=false;
 const listeners=new AbortController();
 function sync(){
  const active=playing&&!media.paused&&!media.ended&&!media.muted&&media.volume>0;
  if(active===announced)return;
  announced=active;setGameMusicActive(media,active);
 }
 for(const name of ['playing','pause','ended','emptied','error','volumechange']){
  media.addEventListener(name,()=>{
   if(name!=='volumechange')playing=name==='playing';
   sync();
  },{signal:listeners.signal});
 }
 return ()=>{
  listeners.abort();playing=false;sync();
 };
}
