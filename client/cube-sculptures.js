import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {neutralCubeColors} from '../web/cube-catalog.js';
import {iconKitShapes} from '../web/icon-kit-data.js';
import {iconKitReliefs} from '../web/icon-kit-relief.js';
import {cubeFaceProfile,sculptedFaceGeometry} from './cube-face-surface.js';

// Depth, rim, and finish follow the type of object shown in each icon.
const styles={
 frame:{ids:'0 1 3 5 6 13 16 25 49 83 84 89 139 151 199 409',depth:.63,rim:.039,bevel:.036,roughness:.54,metalness:.10},
 rings:{ids:'30 31',depth:.48,rim:.053,bevel:.042,roughness:.43,metalness:.17},
 blades:{ids:'35 111 133 289 308',depth:.42,rim:.033,bevel:.030,roughness:.45,metalness:.14},
 face:{ids:'4 11 12 39 46 56 62 100 107 159 291 376 467 483',depth:.56,rim:.035,bevel:.054,roughness:.66,metalness:.02},
 creature:{ids:'90 95 98 109 115 121 123 127 132 181 232 240 394 458 459 459-bgram 459-sunix',depth:.49,rim:.033,bevel:.046,roughness:.64,metalness:.02},
 shades:{ids:'268 296 371',depth:.53,rim:.036,bevel:.059,roughness:.46,metalness:.06}
};
const styleByKit=new Map(Object.entries(styles).flatMap(([kind,style])=>style.ids.split(' ').map(kit=>[kit,{kind,...style}])));
const plans=new Map(),clamp=THREE.MathUtils.clamp;
const ink={material:'ink',strength:1},shell={material:'shell',strength:1},rim={material:'rim',strength:1},trim={material:'trim',strength:1};

function shapeFor({outer,holes},width,height,centerY){
 const points=loop=>loop.map(([u,v])=>new THREE.Vector2((u-.5)*width,(v-.5)*height+centerY));
 const shape=new THREE.Shape(points(outer));
 for(const hole of holes)shape.holes.push(new THREE.Path(points(hole)));
 return shape;
}

function volume(shapes,base,depth,bevel,segments=1,bevelOffset=-bevel){
 const geometry=new THREE.ExtrudeGeometry(shapes,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,
  bevelOffset,bevelThickness:bevel,bevelSegments:segments,curveSegments:1});
 geometry.translate(0,0,base+bevel);
 return geometry;
}

function metrics({outer,holes}){
 const xs=outer.map(point=>point[0]),ys=outer.map(point=>point[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const x=(minX+maxX)/2,y=(minY+maxY)/2,w=maxX-minX,h=maxY-minY;
 const area=loop=>Math.abs(loop.reduce((sum,[a,b],i)=>{
  const [c,d]=loop[(i+1)%loop.length];return sum+a*d-b*c;
 },0))/2;
 const filled=Math.max(.0001,area(outer)-holes.reduce((sum,loop)=>sum+area(loop),0));
 const round=!holes.length&&outer.length>=7&&w/h>.70&&w/h<1.42&&filled/(w*h)>.63&&filled/(w*h)<.90;
 return {x,y,w,h,filled,round};
}

function reliefFor(kit,kind,part,box){
 const {x,y,w,h,filled,round}=box,small=filled<.064,center=Math.hypot(x-.5,y-.5)<.13;
 const low=part.strength<.50;
 let lift=small?.119:.089,slopeX=0,slopeY=0,dome=false;
 if(kind==='frame'){
  lift=center?(part.holes.length?.128:small?.047:.072):low?.057:small?.139:.105;
  if(kit==='139'&&small)lift=part.material==='secondary'?.163:.108;
  if(kit==='84'&&!center){
   slopeX=(x-.5)*.88;slopeY=(y-.5)*.88;lift=.087;
  }
  if(kit==='151'&&center)lift=low?.055:.101;
 }else if(kind==='rings'){
  lift=center?.218-Math.max(w,h)*.16:small?.131:.092;
  dome=center&&round;
 }else if(kind==='blades'){
  lift=center?.18:.15;
  if(!center||w>.15||h>.15){
   const angle=Math.atan2(y-.5,x-.5);
   slopeX=-Math.sin(angle)*.32;slopeY=Math.cos(angle)*.32;
   if(kit==='111'){slopeX=(.5-x)*.98;slopeY=(.5-y)*.98;}
  }
 }else{
  lift=small?(y>.45?.092:.073):(low?.031:.066);
  dome=small&&round;
  if(kit==='90')lift=y>.70?.121:y<.40&&small?.091:low?.035:lift;
  if(kit.startsWith('459')&&y>.70)lift=small?.095:.075;
  if(kit==='121'&&w>.22&&h<.14){lift=.089;slopeX=.075;}
 }
 return {lift,slopeX,slopeY,dome};
}

function carvedPiece(part,box,profile,width,height,centerY,front,rounded){
 const {lift,slopeX,slopeY,dome}=profile,base=front-.025;
 const cx=(box.x-.5)*width,cy=(box.y-.5)*height+centerY;
 if(dome){
  const hemisphere=new THREE.SphereGeometry(1,12,5,0,Math.PI*2,0,Math.PI/2);
  hemisphere.rotateX(Math.PI/2).scale(box.w*width*.49,box.h*height*.49,lift+.024).translate(cx,cy,base);
  const geometry=hemisphere.toNonIndexed();hemisphere.dispose();return geometry;
 }
 const depth=lift+.025;
 const bevel=Math.min(rounded?.033:.017,box.filled/(box.w+box.h)*.23,depth*.32);
 const geometry=volume(shapeFor(part,width,height,centerY),base,depth,bevel,rounded&&box.filled>.04?2:1);
 if(slopeX||slopeY){
  const position=geometry.getAttribute('position');
  for(let i=0;i<position.count;i++){
   const z=position.getZ(i),t=clamp((z-base)/depth,0,1);
   const angle=(position.getX(i)-cx)*slopeX+(position.getY(i)-cy)*slopeY;
   position.setZ(i,z+t*clamp(angle,-lift*.55,lift*.67));
  }
  geometry.computeVertexNormals();
 }
 return geometry;
}

function reverseRelief(geometry,front){
 const back=geometry.clone(),attribute=back.getAttribute('position');
 // Keep the back casing shallow so the two faces can read differently in the world.
 for(let i=0;i<attribute.count;i+=3){
  const x=attribute.getX(i+1),y=attribute.getY(i+1),z=attribute.getZ(i+1);
  attribute.setXYZ(i,attribute.getX(i),attribute.getY(i),-front-(attribute.getZ(i)-front)*.63);
  attribute.setXYZ(i+1,attribute.getX(i+2),attribute.getY(i+2),-front-(attribute.getZ(i+2)-front)*.63);
  attribute.setXYZ(i+2,x,y,-front-(z-front)*.63);
 }
 back.computeVertexNormals();return back;
}

function sculptPlan(kit){
 const previous=plans.get(kit);
 if(previous)return previous;
 const shape=iconKitShapes[kit],faceProfile=cubeFaceProfile(kit);
 const style={...styleByKit.get(kit),...faceProfile},{depth,kind}=style;
 const width=shape.width*1.16,height=shape.height*1.16,centerY=height/2-.53,front=depth/2;
 const outlines=shape.paths.map(path=>shapeFor(path,width,height,centerY));
 if(faceProfile){
  const raw=volume(outlines,-front,depth,style.bevel,2,0);
  const {body,face}=sculptedFaceGeometry(raw,{width,height,centerY,depth,forms:faceProfile.forms,paths:shape.paths});
  const positions=body.getAttribute('position').array,normals=body.getAttribute('normal').array;
  const plan={positions,normals,finishes:[{start:0,count:positions.length/3,paint:shell}],width,height,centerY,style,face};
  raw.dispose();body.dispose();plans.set(kit,plan);return plan;
 }
 const pieces=[],finishes=[];let vertices=0;
 function add(geometry,face,edge=face){
  geometry.deleteAttribute('uv');
  const total=geometry.getAttribute('position').count;
  if(geometry.groups.length){
   for(const {start,count,materialIndex} of geometry.groups)finishes.push({start:vertices+start,count,paint:materialIndex===0?face:edge});
  }else finishes.push({start:vertices,count:total,paint:face});
  pieces.push(geometry);vertices+=total;
 }
 add(volume(outlines,-front,depth,style.bevel,kind==='face'||kind==='creature'?2:1),ink,shell);
 const rimOutlines=shape.paths.map(path=>shapeFor(path,width*1.017,height*1.017,centerY));
 const bands=kind==='rings'?[-.075,.075]:[kind==='frame'?front*.36:0];
 for(let i=0;i<bands.length;i++){
  const belt=volume(rimOutlines,bands[i]-style.rim/2,style.rim,style.rim*.23);
  // The belt caps are inside the chassis. Keep only the visible side walls and bevels.
  const positions=belt.getAttribute('position'),normals=belt.getAttribute('normal');
  const wallPositions=[],wallNormals=[];
  for(const {start,count,materialIndex} of belt.groups)if(materialIndex===1){
   wallPositions.push(...positions.array.subarray(start*3,(start+count)*3));
   wallNormals.push(...normals.array.subarray(start*3,(start+count)*3));
  }
  belt.dispose();
  const wall=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(wallPositions,3))
   .setAttribute('normal',new THREE.Float32BufferAttribute(wallNormals,3));
  add(wall,i===bands.length-1?trim:rim);
 }
 const rounded=kind==='face'||kind==='creature'||kind==='rings';
 for(const part of iconKitReliefs[kit]){
  const box=metrics(part),profile=reliefFor(kit,kind,part,box);
  const geometry=carvedPiece(part,box,profile,width,height,centerY,front,rounded);
  if(box.filled>.006){
   const back={...part,strength:part.strength*.86};
   add(reverseRelief(geometry,front),back,{...back,strength:back.strength*.82});
  }
  add(geometry,part,{...part,strength:part.strength*.77});
 }
 const merged=mergeGeometries(pieces);pieces.forEach(piece=>piece.dispose());
 const plan={positions:merged.getAttribute('position').array,normals:merged.getAttribute('normal').array,finishes,width,height,centerY,style};
 merged.dispose();plans.set(kit,plan);return plan;
}

export function cubeSculpture(cube){
 const plan=sculptPlan(cube.kit),palette=cube.palette||neutralCubeColors;
 const primary=new THREE.Color(palette.primary),secondary=new THREE.Color(palette.secondary);
 const paint={
  primary,secondary,ink:new THREE.Color('#14161d'),dark:new THREE.Color('#262a36'),
  shell:primary.clone().lerp(secondary,.33).lerp(new THREE.Color('#2d3140'),.53),
  rim:secondary.clone().lerp(new THREE.Color('#323748'),.53),
  trim:palette.glowEnabled?new THREE.Color(palette.glow):secondary.clone().lerp(primary,.18).multiplyScalar(.74)
 };
 const rgb=new Float32Array(plan.positions.length),color=new THREE.Color();
 for(const {start,count,paint:{material,strength}} of plan.finishes){
  if(material==='neutral')color.setRGB(strength,strength,strength,THREE.SRGBColorSpace);
  else color.copy(paint[material]).multiplyScalar(strength**1.32);
  for(let index=start;index<start+count;index++)color.toArray(rgb,index*3);
 }
 const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(plan.positions,3))
  .setAttribute('normal',new THREE.BufferAttribute(plan.normals,3)).setAttribute('color',new THREE.BufferAttribute(rgb,3));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:plan.style.roughness,metalness:plan.style.metalness,
  emissive:primary.clone().lerp(secondary,.33),emissiveIntensity:.025});
 return {geometry,material,faceGeometry:plan.face?.clone(),width:plan.width,height:plan.height,centerY:plan.centerY,depth:plan.style.depth};
}
