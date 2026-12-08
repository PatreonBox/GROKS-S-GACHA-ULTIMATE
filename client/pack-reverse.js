import {CanvasTexture,Color,SRGBColorSpace} from 'three';
import {drawGdText} from '../web/gd-text.js';

async function printArtwork({name,icon}){
 const emblem=new Image(),letters=new Image();
 emblem.src=icon;letters.src='/assets/ui/pusab-white.webp';
 await Promise.allSettled([emblem.decode(),letters.decode()]);
 const canvas=document.createElement('canvas');
 canvas.width=384;canvas.height=560;
 const ink=canvas.getContext('2d');
 ink.textAlign='center';ink.textBaseline='middle';ink.lineJoin='round';
 ink.strokeStyle='#141018';ink.lineWidth=5;
 function label(text,y,size){
  if(letters.naturalWidth){drawGdText(ink,letters,text,192,y,310,size);return}
  ink.font=size+'px "GD Main", sans-serif';
  ink.fillStyle='#fff5e4';
  ink.strokeText(text,192,y,310);
  ink.fillText(text,192,y,310);
 }
 label('GD KINGDOM',91,34);
 if(emblem.naturalWidth)ink.drawImage(emblem,94,181,196,196);
 label(name.toUpperCase(),452,49);
 const texture=new CanvasTexture(canvas);
 texture.colorSpace=SRGBColorSpace;
 return texture;
}

export async function printPackReverse(material,pack,{halfWidth,lip}){
 const artwork=await printArtwork(pack),foil=new Color(pack.dark);
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   packBackArtwork:{value:artwork},packBackFoil:{value:foil},
   packHalfWidth:{value:halfWidth},packLip:{value:lip}
  });
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   varying vec3 packPosition;
   varying vec3 packNormal;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   packPosition=position;
   packNormal=normal;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D packBackArtwork;
   uniform vec3 packBackFoil;
   uniform float packHalfWidth;
   uniform float packLip;
   varying vec3 packPosition;
   varying vec3 packNormal;`).replace('#include <map_fragment>',`#include <map_fragment>
   // Project the reverse print in pouch space so every atlas orientation works.
   vec2 packBackUv=vec2(.5-packPosition.x/(2.0*packHalfWidth),(packPosition.y+.423)/(packLip+.413));
   float packBackMask=(1.0-smoothstep(-.46,-.12,normalize(packNormal).z))
    *(1.0-smoothstep(-.006,.009,packPosition.z))
    *(1.0-smoothstep(.91,1.0,abs(packPosition.x)/packHalfWidth))
    *smoothstep(0.0,.035,packBackUv.y)*(1.0-smoothstep(.965,1.0,packBackUv.y));
   if(packBackMask>0.0){
    vec4 packEmblem=texture2D(packBackArtwork,packBackUv);
    vec3 packPrint=mix(packBackFoil,packEmblem.rgb,packEmblem.a);
    diffuseColor.rgb=mix(diffuseColor.rgb,packPrint,packBackMask);
   }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.67,packBackMask);`);
 };
 return artwork;
}
