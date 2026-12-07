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

// Bake the panel geometry once. Every tile shares a texture and a vertex buffer.
export async function buildDrillPanel(mesh,{panelScale,panelMaxZ,panelTop}){
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const {scene}=await new GLTFLoader().loadAsync('/training-art/blue-panel.glb');
 const object=scene.children[0],{geometry,material}=object;
 const {position,uv}=geometry.attributes,indices=geometry.index;
 const img=material.map.image,canvas=document.createElement('canvas');
 canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0);
 for(let i=0;i<indices.count;i+=3){
  const points=[],coords=[];
  for(let k=0;k<3;k++){
   const j=indices.getX(i+k);
   points.push([position.getX(j)*panelScale,-position.getZ(j)*panelScale,(position.getY(j)-panelMaxZ)*panelScale+panelTop]);
   coords.push([uv.getX(j),uv.getY(j)]);
  }
  mesh.textureTriangle(points,coords);
 }
 img.close?.();material.map.dispose();material.dispose();geometry.dispose();
 return {mesh,canvas};
}
