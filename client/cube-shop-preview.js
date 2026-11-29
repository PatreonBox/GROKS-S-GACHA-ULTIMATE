import * as THREE from 'three';
import {makeKingdomCube} from './kingdom-cubes.js';
import {cubeFaceCanvas} from '../web/cube-appearance.js';

const portraitSize=224;
const cameraAngle=new THREE.Vector3(1.45,1.12,3.55).normalize();

function placeLight(scene,color,intensity,x,y,z){
 const light=new THREE.DirectionalLight(color,intensity);
 light.position.set(x,y,z);
 scene.add(light);
}

function releaseModel(model){
 const geometries=new Set(),materials=new Set();
 model.traverse(part=>{
  if(part.geometry)geometries.add(part.geometry);
  if(part.material)for(const material of [part.material].flat())materials.add(material);
 });
 for(const geometry of geometries)geometry.dispose();
 for(const material of materials){material.map?.dispose();material.dispose();}
}

export function createCubePortraitRenderer(){
 const canvas=document.createElement('canvas');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true});
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.16;
 renderer.setClearColor(0x000000,0);
 renderer.setSize(portraitSize,portraitSize,false);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(31,1,.1,12);
 scene.add(new THREE.HemisphereLight('#ffffff','#67676a',1.8));
 placeLight(scene,'#ffffff',2.55,-2,3,4);
 placeLight(scene,'#ffffff',1.95,3,2,-3);
 placeLight(scene,'#ffffff',.68,4,-1,2);
 const bounds=new THREE.Box3(),center=new THREE.Vector3(),corner=new THREE.Vector3();
 let disposed=false;

 function frame(model){
  bounds.setFromObject(model);
  bounds.getCenter(center);
  camera.position.copy(center).addScaledVector(cameraAngle,3.7);
  camera.lookAt(center);
  camera.zoom=1;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  let extent=.01;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
   corner.set(x,y,z).project(camera);
   extent=Math.max(extent,Math.abs(corner.x),Math.abs(corner.y));
  }
  camera.zoom=.88/extent;
  camera.updateProjectionMatrix();
 }

 return {
  async draw(cube){
   const face=cube.kit?await cubeFaceCanvas(cube):undefined;
   if(disposed||renderer.getContext().isContextLost())return null;
   const model=makeKingdomCube(cube,face);
   scene.add(model);
   try{
    frame(model);
    renderer.render(scene,camera);
    const portrait=canvas.toDataURL('image/webp',.9);
    return portrait==='data:,'?null:portrait;
   }finally{
    model.removeFromParent();
    releaseModel(model);
   }
  },
  dispose(){
   disposed=true;
   renderer.dispose();
   renderer.forceContextLoss();
  }
 };
}
