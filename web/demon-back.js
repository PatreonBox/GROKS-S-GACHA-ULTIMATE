import {levelImageSources} from './level-art.js';

let catalogue;
const lookups=new Map();
const videoId=value=>typeof value==='string'&&/^[\w-]{11}$/.test(value);
const youtubeImages='https://i.ytimg.com/vi/';

async function bundledVideos(id){
 catalogue??=fetch('/card-art/demon-videos.json').then(response=>{
  if(!response.ok)throw Error('Card artwork index unavailable');
  return response.json();
 }).catch(()=>{catalogue=null;return {}});
 const index=await catalogue;
 return index[id]||[];
}
function liveVideos(id,extreme){
 const key=id+'/'+(extreme?'extreme':'demon');
 if(!lookups.has(key))lookups.set(key,fetch('/api/demon-videos/'+key).then(response=>{
  if(!response.ok)throw Error('Level video unavailable');
  return response.json();
 }).catch(()=>{lookups.delete(key);return []}));
 return lookups.get(key);
}

export function thumbnailSources(id,videos){
 const sources=[];
 for(const video of new Set(Array.isArray(videos)?videos:[])){
  if(!videoId(video))continue;
  const prefix=youtubeImages+video+'/';
  sources.push(prefix+'maxresdefault.jpg',prefix+'mqdefault.jpg');
 }
 return [...sources,...levelImageSources(id,'high')];
}

if(globalThis.customElements&&!customElements.get('gd-demon-print')){
 customElements.define('gd-demon-print',class extends HTMLElement{
  #started=false;
  async connectedCallback(){
   if(this.#started)return;
   const id=Number(this.dataset.level);
   if(!Number.isSafeInteger(id)||id<=0)return;
   this.#started=true;
   const image=document.createElement('img');
   image.alt='';image.decoding='async';image.loading='lazy';
   this.replaceChildren(image);
   const videos=await bundledVideos(id);
   if(!this.isConnected){this.#started=false;image.remove();return}
   let urls=thumbnailSources(id,videos);
   let next=0,lookedUp=false;
   const advance=()=>{
    image.removeAttribute('data-ready');
    const src=urls[next++];
    if(!src){image.hidden=true;return}
    image.hidden=false;image.src=src;
    if(lookedUp||src.startsWith(youtubeImages))return;
    // The level's own gameplay fills the print while we check for a new or replaced video.
    lookedUp=true;
    liveVideos(id,this.hasAttribute('data-extreme')).then(fresh=>{
     const additions=fresh.filter(video=>!videos.includes(video));
     if(this.isConnected&&additions.length){urls=thumbnailSources(id,additions);next=0;advance()}
    });
   };
   image.addEventListener('error',advance);
   image.addEventListener('load',()=>{
    // YouTube sometimes returns its 120px missing-image tile with a successful status.
    if(image.src.startsWith(youtubeImages)&&image.naturalWidth<=120){advance();return}
    image.setAttribute('data-ready','');
   });
   advance();
  }
 });
}
