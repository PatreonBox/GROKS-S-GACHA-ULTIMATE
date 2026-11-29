import {Color} from 'three';
import {makeKingdomCube} from './kingdom-cubes.js';
import {cubeFaceCanvas} from '../web/cube-appearance.js';

// Bake the equipped Kingdom model once into the drill renderer's static vertex buffer.
export async function buildDrillAvatar(cube,mesh,painted){
 const faceCanvas=cube.kit?(painted||await cubeFaceCanvas(cube)):null;
 const model=makeKingdomCube(cube,faceCanvas),tint=new Color();
 for(const part of model.children){
  const {geometry,material}=part;
  const materials=[material].flat();
  try{
   const {position,color,uv}=geometry.attributes;
   const groups=materials.length===1?[{start:0,count:position.count,materialIndex:0}]:geometry.groups;
   for(const {start,count,materialIndex} of groups){
    const paint=materials[materialIndex];
    for(let i=start;i<start+count;i+=3){
     const face=[],coords=[];
     for(let j=i;j<i+3;j++){
      face.push([position.getX(j)*34,position.getZ(j)*34,(position.getY(j)-.055)*34]);
      if(paint.map)coords.push([uv.getX(j),1-uv.getY(j)]);
     }
     if(paint.map)mesh.textureTriangle(face,coords);
     else{
      (color?tint.fromBufferAttribute(color,i):tint.copy(paint.color)).convertLinearToSRGB();
      mesh.surface(face,[tint.r,tint.g,tint.b],paint.isMeshBasicMaterial?{light:1}:undefined);
     }
    }
   }
  }finally{
   geometry.dispose();
   for(const paint of materials){paint.map?.dispose();paint.dispose()}
  }
 }
 return {mesh,faceCanvas};
}
