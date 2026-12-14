import {impossibleCover} from './impossible-cards.js';
import {arenaScenePath} from './arena-scenes.js';

// Stable image paths let the CDN reuse public art across players. Keep the
// original provider as the fallback, and prefer local prints as before.
export const thumbnailPath=(id,size)=>'/api/thumbnail/'+id+'/'+size+'.webp';

export function levelImageSources(id,size,local=''){
 const secret=impossibleCover(id);
 if(secret)return [secret];
 const direct='https://levelthumbs.prevter.me/thumbnail/'+id+'/';
 const sources=size==='high'?[thumbnailPath(id,'high'),direct+'high',local,thumbnailPath(id,'small'),direct+'small']:[local,thumbnailPath(id,size),direct+size];
 return [...new Set(sources.filter(Boolean))];
}

export function cardImageSources(id,size,local=''){
 if(size==='arena'){
  const sources=levelImageSources(id,'high',local),scene=arenaScenePath(id);
  return sources.length===1?sources:[...new Set([scene,sources[0],local,...sources.slice(1)].filter(Boolean))];
 }
 const sources=levelImageSources(id,size,local);
 if(!local||!sources.includes(local)||sources[0]===local)return sources;
 return [local,...sources.filter(source=>source!==local)];
}

export function nextLevelImage(image,sources){
 const current=sources.indexOf(image.getAttribute('src'));
 if(current<0||current+1>=sources.length)return false;
 image.src=sources[current+1];
 return true;
}
