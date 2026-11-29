import {Color} from 'three';
import {makeKingdomCube} from './kingdom-cubes.js';
import {cubeFaceCanvas,cubeGlowCanvas} from '../web/cube-appearance.js';

// Bake the equipped Kingdom model once into the drill renderer's static vertex buffer.
export async function buildDrillAvatar(cube,mesh,painted,glowing){
 const [faceCanvas,glowCanvas]=await Promise.all([painted||cubeFaceCanvas(cube),glowing||cubeGlowCanvas(cube)]);
 const model=makeKingdomCube(cube,faceCanvas,glowCanvas),tint=new Color(),used=new Set();
 for(const part of model.children){
  const {geometry,material}=part;
  const materials=[material].flat();
  try{
   const {position,uv}=geometry.attributes;
   const groups=materials.length===1?[{start:0,count:position.count,materialIndex:0}]:geometry.groups;
   for(const {start,count,materialIndex} of groups){
    const paint=materials[materialIndex];
    for(let i=start;i<start+count;i+=3){
     const face=[],coords=[];
     for(let j=i;j<i+3;j++){
      face.push([position.getX(j)*34,position.getZ(j)*34,(position.getY(j)-.055)*34]);
      if(paint.map)coords.push([uv.getX(j),1-uv.getY(j)]);
     }
     if(paint.map)mesh.textureTriangle(face,coords,paint.userData.cubeGlow);
     else{
      tint.copy(paint.color).convertLinearToSRGB();
      mesh.surface(face,[tint.r,tint.g,tint.b],paint.isMeshBasicMaterial?{light:1}:undefined);
     }
    }
   }
  }finally{
   geometry.dispose();
   for(const paint of materials)used.add(paint);
  }
 }
 for(const paint of used){paint.map?.dispose();paint.dispose()}
 return {mesh,faceCanvas,glowCanvas};
}
