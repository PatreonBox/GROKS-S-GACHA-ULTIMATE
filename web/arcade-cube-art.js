import {cubeFaceUrl,cubeSpriteUrl,cubeFaceCanvas} from './cube-appearance.js';

export function arcadeCubePortrait(cube,onReady,{glow=true}={}){
 const image=new Image();
 image.decoding='async';
 image.onload=onReady||null;
 image.src=cube.icon;
 (glow?cubeSpriteUrl:cubeFaceUrl)(cube).then(url=>{if(image.getAttribute('src')!==url)image.src=url}).catch(()=>{});
 return image;
}

// Keep a drawable cockpit sprite for the entire run, including the first frame
// and both halves of a dual. Fit the face itself, excluding empty kit padding.
export function arcadeShipRider(cube,onReady){
 const rider=document.createElement('canvas'),size=128;
 rider.width=rider.height=size;
 const ink=rider.getContext('2d');
 ink.fillStyle='#080c14';ink.fillRect(0,0,size,size);
 ink.fillStyle=cube.palette?.primary||cube.color||'#24ccff';ink.fillRect(8,8,112,112);
 ink.fillStyle=cube.palette?.secondary||'#fff';
 for(const x of [27,78])ink.fillRect(x,28,23,26);
 ink.fillRect(26,76,76,13);
 function fit(face){
  const {width:w,height:h}=face;
  const pixels=face.getContext('2d').getImageData(0,0,w,h).data;
  let left=w,top=h,right=-1,bottom=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(pixels[4*(y*w+x)+3]<32)continue;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(right<left||bottom<top)throw Error('Missing rider artwork');
  const width=right-left+1,height=bottom-top+1,scale=size/Math.max(width,height);
  ink.clearRect(0,0,size,size);
  ink.drawImage(face,left,top,width,height,(size-width*scale)/2,(size-height*scale)/2,width*scale,height*scale);
 }
 cubeFaceCanvas(cube).then(fit).catch(async()=>{
  const image=new Image();image.src=cube.icon;await image.decode();
  const face=document.createElement('canvas');face.width=image.naturalWidth;face.height=image.naturalHeight;
  face.getContext('2d').drawImage(image,0,0);fit(face);
 }).then(()=>onReady?.(),()=>{});
 return rider;
}
