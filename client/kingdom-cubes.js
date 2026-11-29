import * as THREE from 'three';
import {cubeAppearanceKey} from '../web/cube-catalog.js';
import {cubeGlowCanvas,cubeGlowPadding} from '../web/cube-appearance.js';
import {cubeSculpture} from './cube-sculptures.js';

function setMap(material,canvas){
 material.map=new THREE.CanvasTexture(canvas);
 material.map.colorSpace=THREE.SRGBColorSpace;
 material.color.set('#ffffff');
 material.needsUpdate=true;
}

function addGlow(model,canvas,width,height,centerY,depth){
 const padding=2*cubeGlowPadding;
 const w=width*canvas.width/(canvas.width-padding),h=height*canvas.height/(canvas.height-padding);
 const halo=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.01,toneMapped:false,depthWrite:false});
 halo.userData.cpuTexture=true;
 halo.userData.cubeGlow=true;
 setMap(halo,canvas);
 const plane=new THREE.PlaneGeometry(w,h),front=plane.toNonIndexed(),back=plane.toNonIndexed();
 plane.dispose();
 front.translate(0,centerY,depth/2+.015);
 back.rotateY(Math.PI).translate(0,centerY,-depth/2-.015);
 model.add(new THREE.Mesh(front,halo),new THREE.Mesh(back,halo));
}

export function makeKingdomCube(cube,glowing){
 const model=new THREE.Group(),{geometry,material,width,height,centerY,depth}=cubeSculpture(cube);
 const body=new THREE.Mesh(geometry,material);
 body.castShadow=true;body.receiveShadow=true;
 model.name=cube.name;model.add(body);
 if(cube.palette?.glowEnabled){
  let live=true;
  material.addEventListener('dispose',()=>{live=false;});
  if(glowing)addGlow(model,glowing,width,height,centerY,depth);
  else cubeGlowCanvas(cube).then(canvas=>{if(live&&canvas)addGlow(model,canvas,width,height,centerY,depth);}).catch(()=>{});
 }
 return model;
}

export function disposeCubeModel(model){
 const resources=new Set();
 for(const mesh of model.children){
  resources.add(mesh.geometry);resources.add(mesh.material);
  if(mesh.material.map)resources.add(mesh.material.map);
 }
 for(const resource of resources)resource.dispose();
}

export function makeResident(){
 const resident=new THREE.Group(),body=new THREE.Group();
 resident.add(body);
 let active,appearance;
 function setCube(cube){
  const key=cubeAppearanceKey(cube);
  if(appearance===key)return;
  if(active){
   active.removeFromParent();
   disposeCubeModel(active);
  }
  active=makeKingdomCube(cube);
  appearance=key;
  body.userData.restBounds=new THREE.Box3().setFromObject(active.children[0],true);
  body.add(active);
 }
 return {resident,body,setCube};
}
