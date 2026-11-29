import {cubeFaceUrl,cubeSpriteUrl} from './cube-appearance.js';

export function arcadeCubePortrait(cube,onReady,{glow=true}={}){
 const image=new Image();
 image.decoding='async';
 image.onload=onReady||null;
 image.src=cube.icon;
 (glow?cubeSpriteUrl:cubeFaceUrl)(cube).then(url=>{if(image.getAttribute('src')!==url)image.src=url}).catch(()=>{});
 return image;
}
