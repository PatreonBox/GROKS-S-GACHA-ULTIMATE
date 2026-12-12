import {flightPalette} from './arcade-effects.js';

export function createUfoPaint(image,skin){
 const {primary,secondary}=flightPalette(skin);
 const channels=hex=>[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16));
 const hull=channels(primary),dome=channels(secondary);
 const sprite=document.createElement('canvas');
 sprite.width=image.naturalWidth;sprite.height=image.naturalHeight;
 const ctx=sprite.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,sprite.width,sprite.height);
 // White fills the canopy on the supplied cutout. The black ink stays dark.
 for(let y=0;y<sprite.height;y++){
  for(let x=0;x<sprite.width;x++){
   const i=(y*sprite.width+x)*4;
   if(!pixels.data[i+3])continue;
   const glass=y<sprite.height*.53,brightness=Math.min(1,pixels.data[i]/(glass?255:220));
   const color=glass?dome:hull;
   if(glass)pixels.data[i+3]=Math.sqrt(pixels.data[i+3]/255)*255;
   for(let c=0;c<3;c++)pixels.data[i+c]=8+(color[c]-8)*brightness;
  }
 }
 ctx.putImageData(pixels,0,0);
 return sprite;
}

export function drawArcadeUfo(ctx,sprite,skin,cube){
 const {primary,secondary,glow}=flightPalette(skin);
 if(cube?.naturalWidth){
  ctx.save();
  ctx.beginPath();ctx.ellipse(0,1,13,14,0,0,2*Math.PI);ctx.clip();
  const fit=14.25/Math.max(cube.naturalWidth,cube.naturalHeight);
  const w=cube.naturalWidth*fit,h=cube.naturalHeight*fit;
  ctx.drawImage(cube,-w/2,4-h,w,h);
  ctx.restore();
 }
 if(glow){ctx.shadowColor=glow;ctx.shadowBlur=6;}
 if(sprite){ctx.drawImage(sprite,-17,-14,34,30);return;}
 ctx.beginPath();ctx.arc(0,1,12,Math.PI,2*Math.PI);
 ctx.save();ctx.globalAlpha*=.43;ctx.fillStyle=secondary;ctx.fill();ctx.restore();
 ctx.strokeStyle='#0b0d18';ctx.lineWidth=2;ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,4,16,6,0,0,2*Math.PI);
 ctx.fillStyle=primary;ctx.fill();ctx.stroke();
}
