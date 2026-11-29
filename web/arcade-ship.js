import {flightPalette} from './arcade-effects.js';

const width=38,height=width*88/149,left=-width/2,top=-8;
const cockpit={x:-2.8,y:3.8,size:18.7};
const exhaust={x:left+1,y:top+height*.64};
const rgb=hex=>[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16));
const outline=[8,12,20];

export function createShipPaint(image,skin){
 const {primary,secondary}=flightPalette(skin),body=rgb(primary),deck=rgb(secondary);
 const sprite=document.createElement('canvas');
 sprite.width=image.naturalWidth;sprite.height=image.naturalHeight;
 const paint=sprite.getContext('2d',{willReadFrequently:true});
 paint.drawImage(image,0,0);
 const pixels=paint.getImageData(0,0,sprite.width,sprite.height);
 const darkHull=Math.max(...body)<44;
 const hull=darkHull?body.map((value,i)=>value*.73+deck[i]*.22+outline[i]):body;
 for(let y=0;y<sprite.height;y++)for(let x=0;x<sprite.width;x++){
  const at=(y*sprite.width+x)*4;
  if(!pixels.data[at+3])continue;
  // The gray upper rail is the secondary color. White panels form the hull.
  const rail=x>=sprite.width*.21&&x<=sprite.width*.85&&y<sprite.height*.49;
  const brightness=Math.min(1,pixels.data[at]/(rail?224:255)),color=rail?deck:hull;
  for(let c=0;c<3;c++)pixels.data[at+c]=outline[c]+(color[c]-outline[c])*brightness;
 }
 paint.putImageData(pixels,0,0);
 return sprite;
}

export function shipTrailPoint({x,y,angle,mini}){
 const scale=mini?.66:1,cos=Math.cos(angle),sin=Math.sin(angle);
 return [x+(exhaust.x*cos-exhaust.y*sin)*scale,y+(exhaust.x*sin+exhaust.y*cos)*scale];
}

export function drawArcadeShip(ctx,ship,cube,skin){
 const {primary,secondary,glow}=flightPalette(skin),{x,y,size}=cockpit;
 if(cube?.naturalWidth&&cube.naturalHeight){
  const fit=size/Math.max(cube.naturalWidth,cube.naturalHeight);
  const w=cube.naturalWidth*fit,h=cube.naturalHeight*fit;
  ctx.drawImage(cube,x-w/2,y-h,w,h);
 }else{
  ctx.fillStyle=primary;ctx.fillRect(x-size/2,y-size,size,size);
  ctx.strokeStyle='#080c14';ctx.lineWidth=1.45;ctx.strokeRect(x-size/2,y-size,size,size);
 }
 if(glow){ctx.shadowColor=glow;ctx.shadowBlur=7;}
 if(ship)ctx.drawImage(ship,left,top,width,height);
 else{
  ctx.beginPath();ctx.moveTo(left+1,2);ctx.lineTo(10,2);ctx.lineTo(18,5);ctx.lineTo(18,9);
  ctx.lineTo(5,13);ctx.lineTo(-10,13);ctx.lineTo(left+1,10);ctx.closePath();
  ctx.fillStyle=primary;ctx.fill();ctx.strokeStyle='#080c14';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=secondary;ctx.fillRect(-10,2,22,2.4);
 }
}
