import {flightPalette} from './arcade-effects.js';

const rgb=hex=>[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16));

export function createTidalWaveSprite(skin,onReady){
 const {primary,secondary}=flightPalette(skin),body=rgb(primary),tail=rgb(secondary);
 const sprite=document.createElement('canvas');
 sprite.width=0;
 const source=new Image();
 source.onload=()=>{
  const width=source.naturalWidth,height=source.naturalHeight;
  sprite.width=width;sprite.height=height;
  const ctx=sprite.getContext('2d');
  ctx.drawImage(source,0,0);
  const pixels=ctx.getImageData(0,0,width,height);
  for(let y=0;y<height;y++){
   // The dark notch between the white arrow and the gray rear chevron widens at the middle.
   const notch=29-Math.abs(y-(height-1)/2)*.31;
   for(let x=0;x<width;x++){
    const rear=x<notch,tint=rear?tail:body,offset=(y*width+x)*4;
    const amount=Math.min(1,pixels.data[offset]/(rear?224:255));
    for(let channel=0;channel<3;channel++)pixels.data[offset+channel]=tint[channel]*amount;
   }
  }
  ctx.putImageData(pixels,0,0);onReady?.(sprite);
 };
 source.src='/assets/arcade/wave-arrow.png';
 return sprite;
}
