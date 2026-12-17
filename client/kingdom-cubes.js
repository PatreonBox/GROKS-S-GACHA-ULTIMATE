import * as THREE from 'three';
import {cubeAppearanceKey} from '../web/cube-catalog.js';
import {cubeFaceCanvas,cubeGlowCanvas,cubeGlowPadding} from '../web/cube-appearance.js';
import {cubeFaceProfile} from './cube-face-surface.js';
import {cubeSculpture} from './cube-sculptures.js';

function setMap(material,canvas){
 material.map=new THREE.CanvasTexture(canvas);
 material.map.colorSpace=THREE.SRGBColorSpace;
 material.color.set('#ffffff');
 material.needsUpdate=true;
}

async function faceArt(cube){
 try{return await cubeFaceCanvas(cube)}
 catch{
  const img=new Image();
  img.src=cube.icon;
  await img.decode();
  const canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  canvas.getContext('2d').drawImage(img,0,0);
  return canvas;
 }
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
 const uv=back.getAttribute('uv');
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
 back.rotateY(Math.PI).translate(0,centerY,-depth/2-.015);
 model.add(new THREE.Mesh(front,halo),new THREE.Mesh(back,halo));
}

export function makeKingdomCube(cube,{glowCanvas,faceCanvas}={}){
 const model=new THREE.Group(),{geometry,material,faceGeometry,width,height,centerY,depth}=cubeSculpture(cube);
 const body=new THREE.Mesh(geometry,material);
 body.castShadow=true;body.receiveShadow=true;
 model.name=cube.name;model.add(body);
 if(faceGeometry){
  const finish=new THREE.MeshStandardMaterial({color:cube.color,roughness:.75,metalness:.01,transparent:true,alphaTest:.27});
  finish.userData.cpuTexture=true;
  finish.userData.cubeFace=true;
  const face=new THREE.Mesh(faceGeometry,finish);
  face.castShadow=true;model.add(face);
  let live=true;
  finish.addEventListener('dispose',()=>{live=false;});
  if(faceCanvas)setMap(finish,faceCanvas);
  else faceArt(cube).then(canvas=>{if(live)setMap(finish,canvas);}).catch(()=>{});
 }
 if(cube.palette?.glowEnabled){
  let live=true;
  material.addEventListener('dispose',()=>{live=false;});
  if(glowCanvas)addGlow(model,glowCanvas,width,height,centerY,depth);
  else cubeGlowCanvas(cube).then(canvas=>{if(live&&canvas)addGlow(model,canvas,width,height,centerY,depth);}).catch(()=>{});
 }
 return model;
}

export async function cubeSurfaceCanvases(cube){
 const [faceCanvas,glowCanvas]=await Promise.all([cubeFaceProfile(cube.kit)?faceArt(cube):null,cubeGlowCanvas(cube).catch(()=>null)]);
 return {faceCanvas,glowCanvas};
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
