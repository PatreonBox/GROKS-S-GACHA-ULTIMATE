import {Color} from 'three';
import {cubeSurfaceCanvases,disposeCubeModel,makeKingdomCube} from './kingdom-cubes.js';

// Bake the equipped Kingdom model once into the drill renderer's static vertex buffer.
export async function buildDrillAvatar(cube,mesh,canvases){
 const art=canvases||await cubeSurfaceCanvases(cube);
 const model=makeKingdomCube(cube,art),tint=new Color();
 try{
  for(const {geometry,material} of model.children){
   const {position,color,uv}=geometry.attributes;
   for(let i=0;i<position.count;i+=3){
    const face=[],coords=[];
    for(let j=i;j<i+3;j++){
     face.push([position.getX(j)*34,position.getZ(j)*34,(position.getY(j)-.055)*34]);
     if(material.map)coords.push([uv.getX(j),1-uv.getY(j)]);
    }
    if(material.map)mesh.textureTriangle(face,coords,material.userData.cubeGlow);
    else{
     (color?tint.fromBufferAttribute(color,i):tint.copy(material.color)).convertLinearToSRGB();
     mesh.surface(face,[tint.r,tint.g,tint.b]);
    }
   }
  }
 }finally{disposeCubeModel(model);}
 return {mesh,...art};
}
