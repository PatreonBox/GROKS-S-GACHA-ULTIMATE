import * as THREE from 'three';
import {cubeAppearanceKey,neutralCubeColors} from '../web/cube-catalog.js';
import {cubeFaceCanvas,cubeGlowCanvas,cubeGlowPadding} from '../web/cube-appearance.js';
import {iconKitShapes} from '../web/icon-kit-data.js';

function outlineFor(loop,width,height,centerY,Type=THREE.Shape){
 const points=loop.map(([u,v])=>new THREE.Vector2((u-.5)*width,(v-.5)*height+centerY));
 const outline=new Type(points);
 outline.closePath();
 return outline;
}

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

export function makeKingdomCube(cube,painted,glowing){
 const shape=iconKitShapes[cube.kit],model=new THREE.Group();
 const width=shape.width*1.16,height=shape.height*1.16,depth=.63,centerY=height/2-.53;
 const outlines=shape.paths.map(({outer,holes})=>{
  const outline=outlineFor(outer,width,height,centerY);
  outline.holes=holes.map(hole=>outlineFor(hole,width,height,centerY,THREE.Path));
  return outline;
 });
 const bodyGeometry=new THREE.ExtrudeGeometry(outlines,{depth,bevelEnabled:true,bevelSegments:1,bevelThickness:.012,bevelSize:.009});
 bodyGeometry.translate(0,0,-depth/2);
 // Follow the artwork on the actual cap triangles, including cutouts and separate pieces.
 const {position,uv}=bodyGeometry.attributes;
 for(const {start,count,materialIndex} of bodyGeometry.groups){
  if(materialIndex!==0)continue;
  for(let i=start;i<start+count;i++){
   const u=position.getX(i)/width+.5;
   uv.setXY(i,position.getZ(i)<0?1-u:u,(position.getY(i)-centerY)/height+.5);
  }
 }
 const palette=cube.palette||neutralCubeColors;
 const side=new THREE.Color(palette.primary).lerp(new THREE.Color(palette.secondary),.24).multiplyScalar(.39);
 side.lerp(new THREE.Color('#2c303a'),.10);
 const face=new THREE.MeshBasicMaterial({color:side,transparent:true,alphaTest:.10,toneMapped:false});
 face.userData.cpuTexture=true;
 const body=new THREE.Mesh(bodyGeometry,[face,new THREE.MeshStandardMaterial({color:side,roughness:.77,metalness:.05})]);
 body.castShadow=true;body.receiveShadow=true;
 model.name=cube.name;model.add(body);

 let live=true;
 face.addEventListener('dispose',()=>{live=false;});
 if(painted)setMap(face,painted);
 else cubeFaceCanvas(cube).then(canvas=>{if(live)setMap(face,canvas);}).catch(()=>{});
 if(palette.glowEnabled){
  if(glowing)addGlow(model,glowing,width,height,centerY,depth);
  else cubeGlowCanvas(cube).then(canvas=>{if(live&&canvas)addGlow(model,canvas,width,height,centerY,depth);}).catch(()=>{});
 }
 return model;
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
   const resources=new Set();
   for(const mesh of active.children){
    resources.add(mesh.geometry);
    for(const material of [mesh.material].flat()){
     resources.add(material);
     if(material.map)resources.add(material.map);
    }
   }
   for(const resource of resources)resource.dispose();
  }
  active=makeKingdomCube(cube);
  appearance=key;
  body.userData.restBounds=new THREE.Box3().setFromObject(active.children[0],true);
  body.add(active);
 }
 return {resident,body,setCube};
}
