import {impossibleCover} from './impossible-cards.js';

export function levelImageSources(id,size,local=''){
 const secret=impossibleCover(id);
 if(secret)return [secret];
 const proxy='/api/thumbnail/'+id+'/',direct='https://levelthumbs.prevter.me/thumbnail/'+id+'/';
 const sources=size==='high'?[proxy+'high',direct+'high',local,proxy+'small',direct+'small']:[local,proxy+size,direct+size];
 return [...new Set(sources.filter(Boolean))];
}

export function nextLevelImage(image,sources){
 const current=sources.indexOf(image.getAttribute('src'));
 if(current<0||current+1>=sources.length)return false;
 image.src=sources[current+1];
 return true;
}
