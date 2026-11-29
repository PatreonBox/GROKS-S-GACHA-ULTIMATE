import {cubeAppearanceKey,neutralCubeColors} from './cube-catalog.js';

const sources=new Map(),faces=new Map(),faceUrls=new Map(),portraits=new Map();
const rgb=hex=>[1,3,5].map(offset=>parseInt(hex.slice(offset,offset+2),16));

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
function sourcePixels(path){
 return remember(sources,path,async()=>{
  const image=new Image();image.src=path;await image.decode();
  const paint=canvasFor(image.naturalWidth,image.naturalHeight).getContext('2d');
  paint.drawImage(image,0,0);
  return paint.getImageData(0,0,image.naturalWidth,image.naturalHeight);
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

function paintLegacyPixels(source,colors){
 const result=new Uint8ClampedArray(source.length),primary=rgb(colors.primary),secondary=rgb(colors.secondary);
 for(let offset=0;offset<source.length;offset+=4){
  const [r,g,b]=[source[offset],source[offset+1],source[offset+2]];
  const peak=Math.max(r,g,b),low=Math.min(r,g,b);
  const bright=.213*r+.715*g+.072*b,shade=bright/255;
  const mix=Math.min(1,(peak-low)/40);
  for(let c=0;c<3;c++)result[offset+c]=bright<30?bright:shade*(primary[c]*mix+secondary[c]*(1-mix));
  result[offset+3]=source[offset+3];
 }
 return result;
}

export const cubePortraitSource=cube=>cube.kit?cube.icon:'/arcade-cubes/'+encodeURIComponent(cube.id)+'.webp';

export function cubeFaceCanvas(cube){
 return remember(faces,cubeAppearanceKey(cube),async()=>{
  const colors=cube.palette||neutralCubeColors;
  const source=await sourcePixels(cube.kit?'/icon-kit/'+cube.kit+'.png':cube.icon);
  const canvas=canvasFor(source.width,source.height);
  const pixels=cube.kit?paintIconPixels(source.data,colors):paintLegacyPixels(source.data,colors);
  canvas.getContext('2d').putImageData(new ImageData(pixels,source.width,source.height),0,0);
  return canvas;
 });
}

export function applyCubeFace(image,cube){
 const key=cubeAppearanceKey(cube);
 image.dataset.appearance=key;
 image.src=cube.icon;
 if(cube.kit||cube.palette)remember(faceUrls,key,async()=>(await cubeFaceCanvas(cube)).toDataURL()).then(url=>{
  if(image.dataset.appearance===key)image.src=url;
 }).catch(()=>{/* Keep the catalog illustration when the mask is unavailable. */});
}

export function paintedCubePortrait(cube){
 return remember(portraits,cubeAppearanceKey(cube),async()=>{
  const canvas=canvasFor(224,224),paint=canvas.getContext('2d');
  if(!cube.kit){
   const source=await sourcePixels(cubePortraitSource(cube));
   const pixels=paintLegacyPixels(source.data,cube.palette||neutralCubeColors);
   const model=canvasFor(source.width,source.height);
   model.getContext('2d').putImageData(new ImageData(pixels,source.width,source.height),0,0);
   paint.drawImage(model,0,0,224,224);
  }else{
   const face=await cubeFaceCanvas(cube),shadow=canvasFor(face.width,face.height),side=shadow.getContext('2d');
   side.drawImage(face,0,0);side.globalCompositeOperation='source-in';
   const body=rgb(cube.palette?.primary||neutralCubeColors.primary).map(channel=>Math.round(channel*.38+14));
   side.fillStyle='rgb('+body.join(',')+')';side.fillRect(0,0,shadow.width,shadow.height);
   const scale=160/Math.max(face.width,face.height),width=face.width*scale,height=face.height*scale;
   const x=101-width/2,y=121-height/2;
   paint.setTransform(.96,.055,-.045,1,7,-5);
   for(let depth=24;depth>0;depth--)paint.drawImage(shadow,x+depth,y-depth*.65,width,height);
   paint.drawImage(face,x,y,width,height);
  }
  return canvas.toDataURL('image/webp',.94);
 });
}
