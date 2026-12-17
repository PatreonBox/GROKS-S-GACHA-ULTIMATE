import {cubeSilhouetteUrl,defaultCubeColors,hasCustomCubeSprite} from './cube-catalog.js';
import {ico} from './icons.js';

export function mysteryCubeIcon(cube){
 return '<span class="cube-mystery" role="img" aria-label="Locked cube"><img class="cube-mystery-shape" src="'+cubeSilhouetteUrl(cube)+
  '" loading="lazy" decoding="async" alt="">'+ico('lock')+'</span>';
}

export const cubeGlowPadding=14;
const sources=new Map(),faces=new Map(),faceUrls=new Map(),glows=new Map(),spriteUrls=new Map();
const rgb=hex=>[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16));
const paletteOf=cube=>cube.palette||defaultCubeColors(cube);
const faceKey=cube=>[cube.kit,paletteOf(cube).primary,paletteOf(cube).secondary].join(':');

function remember(cache,key,load,limit=96){
 const previous=cache.get(key);
 cache.delete(key);
 if(!previous&&cache.size>=limit)cache.delete(cache.keys().next().value);
 const value=previous||Promise.resolve().then(load);
 cache.set(key,value);
 if(!previous)value.catch(()=>{if(cache.get(key)===value)cache.delete(key)});
 return value;
}

function canvasFor(width,height){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 return canvas;
}
export function visibleFace(data){
 for(let i=3;i<data.length;i+=4)if(data[i]>=64)return true;
 return false;
}
function sourcePixels(path){
 return remember(sources,path,async()=>{
  const image=new Image();image.src=path;await image.decode();
  const paint=canvasFor(image.naturalWidth,image.naturalHeight).getContext('2d',{willReadFrequently:true});
  paint.drawImage(image,0,0);
  const pixels=paint.getImageData(0,0,image.naturalWidth,image.naturalHeight);
  // If a context was reclaimed while decoding, never cache a transparent face.
  if(!visibleFace(pixels.data))throw Error('Cube artwork unavailable.');
  return pixels;
 });
}

// The mask stores Primary coverage in red, Secondary in green, and fixed shading in blue.
export function paintIconPixels(mask,colors){
 const result=new Uint8ClampedArray(mask.length),primary=rgb(colors.primary),secondary=rgb(colors.secondary);
 for(let offset=0;offset<mask.length;offset+=4){
  const p=mask[offset]/255,s=mask[offset+1]/255,fixed=mask[offset+2];
  for(let channel=0;channel<3;channel++)result[offset+channel]=p*primary[channel]+s*secondary[channel]+fixed;
  result[offset+3]=mask[offset+3];
 }
 return result;
}

// The supplied CRT sprite has a light shell and a dark phosphor screen.
// Read it directly so its factory palette preserves every original pixel.
export function crtFacePixels(source,colors){
 const pixels=new Uint8ClampedArray(source),shell=rgb(colors.primary),screen=rgb(colors.secondary);
 for(let i=0;i<pixels.length;i+=4){
  const y=source[i];
  if(y<12||!pixels[i+3])continue;
  const ink=y<90?screen:shell,reference=y<90?176:255;
  for(let channel=0;channel<3;channel++)pixels[i+channel]=source[i+channel]*ink[channel]/reference;
 }
 return pixels;
}
export function cubeFaceCanvas(cube){
 return remember(faces,faceKey(cube),async()=>{
  const source=await sourcePixels(cube.kit==='376'?cube.icon:'/icon-kit/'+cube.kit+'.png');
  const canvas=canvasFor(source.width,source.height);
  const pixels=(cube.kit==='376'?crtFacePixels:paintIconPixels)(source.data,paletteOf(cube));
  canvas.getContext('2d').putImageData(new ImageData(pixels,source.width,source.height),0,0);
  return canvas;
 });
}

export function cubeFaceUrl(cube){
 const {primary,secondary}=paletteOf(cube);
 const defaults=defaultCubeColors(cube);
 if(cube.kit!=='133'&&primary===defaults.primary&&secondary===defaults.secondary)return Promise.resolve(cube.icon);
 return remember(faceUrls,faceKey(cube),async()=>(await cubeFaceCanvas(cube)).toDataURL());
}

export function applyCubeFace(image,cube){
 const key=[faceKey(cube),paletteOf(cube).glow,paletteOf(cube).glowEnabled].join(':');
 image.dataset.appearance=key;
 image.src=cube.icon;
 (hasCustomCubeSprite(cube)?cubeSpriteUrl(cube):cubeFaceUrl(cube)).then(url=>{
  if(image.dataset.appearance===key&&image.getAttribute('src')!==url)image.src=url;
 }).catch(()=>{/* Keep the catalog illustration when the mask is unavailable. */});
}

export function cubeGlowCanvas(cube){
 const {glow,glowEnabled}=paletteOf(cube);
 if(!glowEnabled)return Promise.resolve(null);
 return remember(glows,cube.kit+':'+glow,async()=>{
  const face=await cubeFaceCanvas(cube),p=cubeGlowPadding;
  if(cube.kit==='133'){
   const outline=await sourcePixels('/icon-kit/133-outline.png');
   const rim=canvasFor(outline.width,outline.height),paint=rim.getContext('2d');
   paint.putImageData(outline,0,0);paint.globalCompositeOperation='source-in';
   paint.fillStyle=glow;paint.fillRect(0,0,rim.width,rim.height);
   paint.globalCompositeOperation='destination-out';paint.drawImage(face,p,p);
   return rim;
  }
  const silhouette=canvasFor(face.width,face.height),mask=silhouette.getContext('2d');
  mask.drawImage(face,0,0);mask.globalCompositeOperation='source-in';
  mask.fillStyle=glow;mask.fillRect(0,0,face.width,face.height);
  const halo=canvasFor(face.width+2*p,face.height+2*p),paint=halo.getContext('2d');
  paint.shadowBlur=p*.8;paint.shadowColor=glow;paint.drawImage(silhouette,p,p);
  paint.shadowBlur=0;
  for(const [x,y] of [[2,0],[-2,0],[0,2],[0,-2]])paint.drawImage(silhouette,p+x,p+y);
  paint.globalCompositeOperation='destination-out';paint.drawImage(face,p,p);
  return halo;
 });
}

export function cubeSpriteUrl(cube){
 const palette=paletteOf(cube),{glow,glowEnabled}=palette;
 if(hasCustomCubeSprite(cube)&&Object.entries(defaultCubeColors(cube)).every(([key,value])=>palette[key]===value))return Promise.resolve(cube.icon);
 return remember(spriteUrls,faceKey(cube)+':'+(glowEnabled?glow:''),async()=>{
  const [face,halo]=await Promise.all([cubeFaceCanvas(cube),cubeGlowCanvas(cube)]);
  const size=Math.max(face.width,face.height)+2*cubeGlowPadding;
  const sprite=canvasFor(size,size),paint=sprite.getContext('2d');
  if(halo)paint.drawImage(halo,(size-halo.width)/2,(size-halo.height)/2);
  paint.drawImage(face,(size-face.width)/2,(size-face.height)/2);
  return sprite.toDataURL();
 });
}
