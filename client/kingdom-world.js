import {lowDetail,pixelRatio,ultraPerformance} from '../web/render-quality.js';
import {houseGeometry,houseResidentCapacity,houseResidents} from '../web/kingdom-house-layout.js';
import * as THREE from 'three';
import {kingdomRenderer} from './kingdom-renderer.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {applyTowerLevel,groundHeight,makeHouse,makeKingdomTrail,makeLandscape,makeSky,makeTower} from './kingdom-model.js';
import {makeKingdomComputer} from '../web/kingdom-computer-art.js';
import {computerPlan} from '../web/kingdom-computer.js';
import {createHouseInterior} from './kingdom-interior.js';
import {makeResident} from './kingdom-cubes.js';
import {createBuildingPreview} from './building-preview.js';
import {makeResourceBubble,makeManaForge} from './mana-forge-model.js';
import {makeGemMine} from './gem-mine-model.js';
import {makeSpikeProjectile,makeSpikeShooter,makeSpikeTarget} from './spike-shooter-model.js';
import {buildingSpecs,campfireKind,campfirePlan,forgeMinimum,forgePlan,gemMinePlan,housePlan,kingdomBounds,kingdomDaylight,kingdomPhaseDuration,kingdomTrail,manaIcon,maxTrailPoints,plotTrees,visitorWelcomeMs} from '../web/kingdom-rules.js';
import {houseUpgrades,campfireUpgrades} from '../web/kingdom-rules.js';
import {spikeIcon,spikeKind,spikePlan} from '../web/kingdom-defences.js';
import {kingdomNavigation} from './kingdom-navigation.js';
import {createKingdomWalker} from './kingdom-walkers.js';
import {kingdomForest,treeWithin} from '../web/kingdom-forest.js';
import {makeBuildingConstruction,makeTowerConstruction,makeTreeClearing} from './tower-construction.js';
import {routeKingdomTrail,trailPatrol} from './kingdom-trail.js';
import {makeCampfire,campfireMotion} from './campfire-model.js';
import {kingdomCameraMotion} from './kingdom-camera.js';

const clamp=THREE.MathUtils.clamp;
const frameColor='#c3e5e8';
const residentSpawn={x:3.1,z:4.3};
const squaredGap=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;

function gridGeometry(lines){
 const vertices=[];
 for(const [x,z,endX,endZ] of lines){
  const length=Math.ceil(Math.hypot(endX-x,endZ-z));
  for(let i=0;i<length;i++){
   for(const t of [i/length,(i+1)/length]){
    const a=x+(endX-x)*t,b=z+(endZ-z)*t;
    vertices.push(a,groundHeight(a,b)+.044,b);
   }
  }
 }
 return new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
}
function buildGrid({left,right,back,front}){
 const edges=[
  [left,back,right,back],[right,back,right,front],[right,front,left,front],[left,front,left,back]
 ],lines=[];
 for(let x=Math.ceil(left);x<right;x++)lines.push([x,back,x,front]);
 for(let z=Math.ceil(back);z<front;z++)lines.push([left,z,right,z]);
 const grid=new THREE.Group();
 const boundaries=new THREE.LineSegments(gridGeometry(edges),new THREE.LineBasicMaterial({color:'#d8ffe9',transparent:true,opacity:.78}));
 const tiles=new THREE.LineSegments(gridGeometry(lines),new THREE.LineBasicMaterial({color:'#e2fff1',transparent:true,opacity:.26}));
 grid.add(tiles,boundaries);tiles.visible=false;
 return {grid,tiles,boundaries};
}
function ringFor(){
 const geometry=new THREE.RingGeometry(.95,1,48);
 geometry.rotateX(-Math.PI/2);
 const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:'#d8ffb5',transparent:true,opacity:.84,depthWrite:false,side:THREE.DoubleSide}));
 mesh.userData.flat=geometry.getAttribute('position').array.slice();
 mesh.frustumCulled=false;
 return mesh;
}
function skyBirds(){
 const flock=new THREE.Group(),finish=new THREE.MeshBasicMaterial({color:'#38516a',side:THREE.DoubleSide});
 const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,.16,0,0,-.25,.62,0,-.12],3));
 const birds=Array.from({length:5},(_,i)=>{
  const body=new THREE.Group(),wing=new THREE.Mesh(geometry,finish),other=new THREE.Mesh(geometry,finish);
  other.scale.x=-1;
  body.add(wing,other);body.scale.setScalar(.72+i*.045);flock.add(body);
  return {body,wing,other};
 });
 return {flock,animate(time,light){
  flock.visible=light>.56;
  if(!flock.visible)return;
  for(let i=0;i<birds.length;i++){
   const {body,wing,other}=birds[i],phase=time*.23-i*.19,beat=Math.sin(time*7.2-i*.7);
   body.position.set(Math.cos(phase)*20,10+i*.47+Math.sin(phase*2)*1.05,Math.sin(phase)*17-4);
   body.rotation.y=-phase;
   wing.rotation.z=beat*.72;other.rotation.z=-beat*.72;
  }
 }};
}

function release(root){
 const parts=new Set();
 root.traverse(item=>{
  if(item.isInstancedMesh)parts.add(item);
  if(item.geometry)parts.add(item.geometry);
  if(item.material)for(const material of [item.material].flat()){
   parts.add(material);
   if(material.map)parts.add(material.map);
  }
 });
 parts.forEach(item=>item.dispose());
}

export function createKingdomWorld({canvas,cube,clock=Date.now,productionLabels,onSelect,onHover,onPlot,onCollect,onSpikeHit,onTrailDraw,onInteriorPick,onInteriorPlacement,onHouseEntry,onOccupancy,onGraphicsChange}){
 const renderer=kingdomRenderer(canvas,{onGraphicsChange});
 let renderRatio=0;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.13;
 renderer.shadowMap.enabled=!lowDetail();
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();
 scene.fog=new THREE.Fog(frameColor,26,98);
 const camera=new THREE.PerspectiveCamera(52,1,.12,240);
 const sky=makeSky(),birds=skyBirds();
 sky.visible=!renderer.software;
 const ambient=new THREE.HemisphereLight('#e3fcff','#8e7757',2.07);
 scene.add(sky,ambient,birds.flock);
 const sun=new THREE.DirectionalLight('#ffe5bd',2.48);
 sun.position.set(-12,17,9);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.5,far:58});
 sun.shadow.normalBias=.038;sun.shadow.bias=-.00018;
 scene.add(sun);
 const dayPalette=['#e3fcff','#8e7757','#ffe5bd',frameColor].map(value=>new THREE.Color(value));
 const nightPalette=['#95b1ff','#30375a','#a2c1ff','#424e75'].map(value=>new THREE.Color(value));
 const lightColors=[ambient.color,ambient.groundColor,sun.color,scene.fog.color];
 let lastLight=-1;
 const loader=new THREE.TextureLoader();
 const tower=makeTower(),owner=makeResident(),trailMesh=makeKingdomTrail();
 const spikeTexture=loader.load(spikeIcon);spikeTexture.colorSpace=THREE.SRGBColorSpace;
 const defences=[1,2,3,4,5].map(level=>makeSpikeShooter(level,spikeTexture));
 const fireModels=Array.from({length:campfireUpgrades.length+1},(_,i)=>makeCampfire(i+1));
 const houseModels=Array.from({length:houseUpgrades.length+1},(_,i)=>makeHouse(i+1));
 const models={house:houseModels[0],forge:makeManaForge(),'gem-mine':makeGemMine(),[spikeKind]:defences[0],[campfireKind]:fireModels[0]};
 let workstationPreview,interior,interiorActive=false;
 const playingResidents=new Map(),occupants=new Map(),buildingSites=new Map();
 const fireLights=Array.from({length:3},()=>{
  const light=new THREE.PointLight('#ffab55',0,9,1.55);
  scene.add(light);return light;
 });
 const improvedModels={forge:makeManaForge(2)},windows=new Set();
 for(const model of houseModels){
  model.traverse(part=>{if(part.material?.name==='Cottage lights')windows.add(part.material)});
 }
 function bubbleFor(path){
  const icon=loader.load(path);icon.colorSpace=THREE.SRGBColorSpace;
  return makeResourceBubble(icon);
 }
 const resources={
  forge:{key:'mana',bubble:bubbleFor(manaIcon),lift:4.02,plan:forgePlan,minimum:forgeMinimum,icon:manaIcon},
  'gem-mine':{key:'gems',bubble:bubbleFor('/assets/packs/gem.png'),lift:4.10,plan:gemMinePlan,minimum:1,icon:'/assets/packs/gem.png'}
 };
 const bursts=[];
 const projectile=makeSpikeProjectile(spikeTexture),testTarget=makeSpikeTarget();
 projectile.visible=testTarget.visible=false;
 scene.add(projectile,testTarget);
 let testShot=null;
 let land=0,bounds=kingdomBounds(),forest=plotTrees([]),forestKey=forest.map(tree=>tree.id).join('/');
 let landscape=makeLandscape(loader,bounds,renderer.software),grid=buildGrid(bounds);
 const treeJobs=new Map();
 let nav,navKey='',worksite;
 let savedTrail=[],trailMode=false,trailDraft=[],trailPointer=null,trailDirty=false;
 const foundationMaterial=new THREE.MeshStandardMaterial({color:'#475761',roughness:.95,side:THREE.DoubleSide});
 const occupiedHomes=new Map(),openDoors=new Set();
 const residentWalk=createKingdomWalker(owner,residentSpawn,0,1,occupiedHomes);
 function setCube(skin){owner.setCube(skin);residentWalk.setSkin(skin?.id);}
 setCube(cube);scene.add(landscape.ground,grid.grid,tower,owner.resident,trailMesh.mesh);
 const ghostFinish=new THREE.MeshStandardMaterial({
  color:'#6cf7b8',emissive:'#48966c',emissiveIntensity:.4,transparent:true,opacity:.52,depthWrite:false
 });
 const ghostOutline=new THREE.LineBasicMaterial({color:'#d7ffbc',transparent:true,opacity:.98});
 const ghosts={};
 const ghostModels={...models,...Object.fromEntries(houseModels.slice(1).map((model,index)=>['house:'+(index+2),model]))};
 for(const [kind,model] of Object.entries(ghostModels)){
  const size=kind.startsWith('house:')?houseGeometry(Number(kind.slice(6))).size:buildingSpecs[kind].size;
  const ghost=model.clone(),{width,depth}=size;
  ghost.traverse(part=>{if(part.isMesh){part.material=ghostFinish;part.castShadow=false;part.receiveShadow=false;part.renderOrder=3}});
  const foundation=new THREE.BoxGeometry(width,.035,depth),edges=new THREE.EdgesGeometry(foundation);
  foundation.dispose();
  ghost.add(new THREE.LineSegments(edges,ghostOutline));ghost.visible=false;scene.add(ghost);
  ghosts[kind]=ghost;
 }
 const picked=new Map(),structures=new Map(),guests=new Map(),proxyMaterial=new THREE.MeshBasicMaterial();
 function hitBox(id,width,height,depth,radius){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),proxyMaterial);
  mesh.visible=false;mesh.userData.id=id;scene.add(mesh);
  picked.set(id,{mesh,radius});
  return mesh;
 }
 function removePicker(id){
  if(hovered===id)hover(null);
  const mesh=picked.get(id).mesh;
  mesh.removeFromParent();mesh.geometry.dispose();picked.delete(id);
 }
 hitBox('tower',2.72,7.35,2.7,1.62).position.copy(tower.position).y=3.65;
 const cubeHit=hitBox('cube',1.45,1.5,1.45,1);
 const selectRing=ringFor(),hoverRing=ringFor();
 hoverRing.material.color.set('#fff0be');hoverRing.material.opacity=.60;
 scene.add(selectRing,hoverRing);

 function editTrees(){
  const wanted=new Set(forest.filter(tree=>treeWithin(tree,bounds)).map(tree=>tree.id));
  for(const id of picked.keys())if(id.startsWith('tree-')&&!wanted.has(id))removePicker(id);
  for(const tree of forest){
   if(!wanted.has(tree.id)||picked.has(tree.id))continue;
   const width=tree.height*.50;
   hitBox(tree.id,width,tree.height,width,.77+tree.radius).position.set(tree.x,groundHeight(tree.x,tree.z)+tree.height*.5,tree.z);
  }
 }
 function setLand(next,nextForest){
  const key=nextForest.map(tree=>tree.id).join('/'),expanded=next!==land;
  if(!expanded&&key===forestKey){editTrees();return;}
  forest=nextForest;forestKey=key;
  if(expanded){
   land=next;bounds=kingdomBounds(land);
   landscape.ground.removeFromParent();release(landscape.ground);
   landscape=makeLandscape(loader,bounds,renderer.software);scene.add(landscape.ground);
  }
  const standing=new Set(forest.map(tree=>tree.id));
  for(const tree of kingdomForest){
   if(!standing.has(tree.id))landscape.fadeTree(tree.id,1);
   else if(!treeJobs.has(tree.id))landscape.fadeTree(tree.id,0);
  }
  editTrees();
  if(!expanded)return;
  grid.grid.removeFromParent();release(grid.grid);
  grid=buildGrid(bounds);scene.add(grid.grid);
  const shadowSpan=bounds.right+6;
  Object.assign(sun.shadow.camera,{left:-shadowSpan,right:shadowSpan,top:shadowSpan,bottom:-shadowSpan});
  sun.shadow.camera.updateProjectionMatrix();
  setBuild(build);reset();
 }
 function setTreeJobs(schedules){
  for(const [id,job] of treeJobs){
   if(schedules.some(item=>item.id===id&&item.endsAt===job.schedule.endsAt)&&picked.has(id))continue;
   job.site.removeFromParent();release(job.site);
   job.meter.removeFromParent();release(job.meter);treeJobs.delete(id);
   if(picked.has(id))landscape.fadeTree(id,0);
  }
  for(const schedule of schedules){
   if(treeJobs.has(schedule.id)||!picked.has(schedule.id))continue;
   const tree=forest.find(item=>item.id===schedule.id);
   if(!tree)continue;
   const job=makeTreeClearing(tree,schedule,groundHeight);
   job.meter=ringFor();
   job.meter.material.color.set('#ffd34d');
   job.meter.renderOrder=2;
   scene.add(job.site,job.meter);treeJobs.set(tree.id,job);
  }
 }
 function animateTrees(now){
  for(const [id,job] of treeJobs){
   const fall=job.animate(now,motion);
   job.site.visible=fall<1;
   const {startedAt,endsAt}=job.schedule;
   const progress=clamp((now-startedAt)/Math.max(1,endsAt-startedAt),0,1);
   showRing(job.meter,id);
   job.meter.geometry.setDrawRange(0,6*Math.ceil(progress*48));
   job.meter.material.opacity=1-fall;
   landscape.fadeTree(id,1-(1-fall)**2);
  }
 }
 function setWorksite(schedule,towerLevel){
  if(worksite?.schedule.endsAt===schedule?.endsAt)return;
  const finished=worksite&&towerLevel>=(worksite.schedule.level??2)&&!schedule;
  if(worksite){worksite.site.removeFromParent();release(worksite.site);worksite=null}
  if(schedule){
   worksite={...makeTowerConstruction(),schedule};
   worksite.site.position.copy(tower.position);
   scene.add(worksite.site);
  }else if(finished){
   const point=tower.position.clone();point.y+=3.3;
   burstAt(point,true);
  }
 }
 function foundationOutline({x,z,kind,rotation},segments){
  const {width,depth}=buildingSpecs[kind].size,turn=rotation*Math.PI/2;
  const sin=Math.sin(turn),cos=Math.cos(turn);
  return Array.from({length:segments},(_,i)=>{
   const angle=i*Math.PI*2/segments,dx=Math.sin(angle)*(width/2-.04),dz=Math.cos(angle)*(depth/2-.04);
   return [x+dx*cos+dz*sin,z+dz*cos-dx*sin];
  });
 }
 function floorAt(building){
  const level=groundHeight(building.x,building.z);
  if(!resources[building.kind]&&building.kind!==spikeKind)return level;
  return Math.max(level,...foundationOutline(building,16).map(([x,z])=>groundHeight(x,z)))+.033;
 }
 function productionBase(building,level){
  const vertices=[],outline=foundationOutline(building,8);
  const edges=outline.map(([x,z])=>[[x,level-.10,z],[x,groundHeight(x,z)-.09,z]]);
  for(let i=0;i<edges.length;i++){
   const [a,b]=edges[i],[c,d]=edges[(i+1)%edges.length];
   vertices.push(...a,...b,...c,...c,...b,...d);
  }
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,foundationMaterial);
  mesh.receiveShadow=true;
  return mesh;
 }
 function setForest({buildings,landLevel,construction,removedTrees,trail,treeClearings}){
  setLand(landLevel,plotTrees(buildings,removedTrees));
  setTreeJobs(treeClearings);
  const key=[landLevel,Boolean(construction),forestKey,JSON.stringify(trail),...buildings.map(item=>[item.id,item.x,item.z,item.rotation,item.level,item.resident,item.roommate].join(':'))].join('/');
  if(navKey!==key){
   const current=buildings.map(item=>(item.kind||'house')==='house'?{...item,level:housePlan(item,clock()).level}:item);
   nav=kingdomNavigation(bounds,current,forest.map(tree=>[tree.x,tree.z]),construction);navKey=key;
   savedTrail=routeKingdomTrail(trail,nav,bounds);
   nav.trail=trail.follow?trailPatrol(savedTrail):null;
   trailDirty=true;
  }
 }
 function setPlot(buildings,visitors,towerLevel,landLevel=0,construction=null,removedTrees=[],trail=kingdomTrail(),treeClearings=[]){
  setForest({buildings,landLevel,construction,removedTrees,trail,treeClearings});
  setWorksite(construction,towerLevel);
  playingResidents.clear();
  for(const house of buildings){
   const player=house.computer?.resident||house.resident;
   if(player&&house.computer?.playing)playingResidents.set(player,house.id);
  }
  const towerScale=1+Math.min(4,towerLevel-1)*.115;
  applyTowerLevel(tower,towerLevel);
  const towerHit=picked.get('tower').mesh;towerHit.scale.y=towerScale;towerHit.position.y=3.65*towerScale;
  const buildingIds=new Set(buildings.map(house=>house.id));
  const visitorIds=new Set(visitors.map(guest=>guest.id));
  for(const [id,structure] of structures)if(!buildingIds.has(id)){
   if(testShot?.id===id)endTestShot();
   structure.model.removeFromParent();structure.bubble?.removeFromParent();
   structure.fullLabel?.remove();
   structure.fire?.glow.material.dispose();
   if(structure.base){structure.base.removeFromParent();structure.base.geometry.dispose();}
   removePicker(structure.key);structures.delete(id);
  }
  for(const building of buildings){
   const {id,x,z,rotation,kind='house'}=building,key=kind+':'+id;
   const level=kind===spikeKind?spikePlan(building,clock()).level:
    kind==='house'?housePlan(building,clock()).level:kind===campfireKind?campfirePlan(building,clock()).level:building.level===2?2:1,existing=structures.get(id);
   const {size,height}=kind==='house'?houseGeometry(level):buildingSpecs[kind];
   const tall=kind===campfireKind&&level>=3?(level===3?1.6:1.8):height;
   if(existing?.level===level&&existing.building.x===x&&existing.building.z===z&&existing.building.rotation===rotation){
    existing.building=building;continue;
   }
   if(testShot?.id===id)endTestShot();
   const template=kind===spikeKind?defences[level-1]:kind===campfireKind?fireModels[level-1]:kind==='house'?houseModels[level-1]:(level===2&&improvedModels[kind])||models[kind];
   const model=template.clone(),floor=floorAt(building);
   model.position.set(x,floor,z);model.rotation.y=rotation*Math.PI/2;
   scene.add(model);
   const resource=resources[kind],door=model.getObjectByName('house-door');
   const fire=kind===campfireKind?campfireMotion(model):null;
   const base=resource||kind===spikeKind?productionBase(building,floor):null;
   if(base)scene.add(base);
   if(existing?.level!==level&&picked.has(key))removePicker(key);
   const hit=picked.get(key)?.mesh??hitBox(key,size.width,height,size.depth,Math.max(size.width,size.depth)/2+.34);
   hit.position.copy(model.position);hit.position.y+=tall/2;hit.scale.y=tall/height;hit.rotation.y=model.rotation.y;
   if(existing){
    if(door&&existing.door)door.rotation.y=existing.door.rotation.y;
    existing.model.removeFromParent();
    existing.fire?.glow.material.dispose();
    if(existing.base){existing.base.removeFromParent();existing.base.geometry.dispose();}
    if(existing.level!==level){const point=model.position.clone();point.y+=height*.67;burstAt(point,true);}
    Object.assign(existing,{model,building,door,level,base,fire});
    continue;
   }
   const structure={key,model,building,door,level,base,resource,fire};
   if(resource&&onCollect){
    const bubble=resource.bubble.clone();
    bubble.visible=false;
    bubble.children[0].userData={id:resource.key+':'+id,kind,buildingId:id};
    scene.add(bubble);structure.bubble=bubble;
   }
   structures.set(id,structure);
  }
  for(const [id,work] of buildingSites){
   if(structures.get(id)?.building.upgrade?.startedAt===work.schedule.startedAt)continue;
   work.site.removeFromParent();release(work.site);buildingSites.delete(id);
  }
  for(const [id,{building,model}] of structures){
   if(!building.upgrade||buildingSites.has(id))continue;
   const work=makeBuildingConstruction(building.kind||'house');
   work.schedule=building.upgrade;work.site.position.copy(model.position);work.site.rotation.y=model.rotation.y;
   scene.add(work.site);buildingSites.set(id,work);
  }
  for(const [id,walker] of guests)if(!visitorIds.has(id)){
   walker.walk.releaseHome();noteOccupant('visitor:'+walker.slot,null);
   walker.resident.removeFromParent();release(walker.resident);
   removePicker('visitor:'+id);guests.delete(id);
  }
  const waypoints=trailPatrol(savedTrail)?.points??[];
  const existingResidents=[residentWalk,...Array.from(guests.values(),guest=>guest.walk)]
   .map(walker=>walker.position).filter(position=>!position.hidden);
  for(const visitor of visitors){
   const current=guests.get(visitor.id);
   if(current){current.setCube(visitor.skin);current.walk.setSkin(visitor.skin.id);continue;}
   const walker=makeResident();
   walker.resident.scale.setScalar(.81);walker.setCube(visitor.skin);
   walker.hit=hitBox('visitor:'+visitor.id,1.25,1.25,1.25,.86);
   const recent=visitor.arrivedAt>0&&clock()-visitor.arrivedAt<visitorWelcomeMs;
   const trailFraction=(.21+(visitor.slot+1)*.61803398875)%1;
   const entranceX=bounds.left+trailFraction*(bounds.right-bounds.left);
   const clearSpawn=point=>existingResidents.every(resident=>squaredGap(point,resident)>=1.40**2);
   const spawn=recent?nav.spawnPoint({x:entranceX,z:bounds.front+1.8},clearSpawn,false):
    nav.spawnPoint(waypoints[Math.floor(trailFraction*waypoints.length)]??{x:entranceX,z:bounds.front*.7},clearSpawn);
   const landing=recent?nav.spawnPoint({x:entranceX*.91,z:bounds.front-3.15},clearSpawn):null;
   const entrance=landing&&{...landing,look:{x:entranceX,z:bounds.front}};
   existingResidents.push(spawn);
   walker.walk=createKingdomWalker(walker,spawn,visitor.slot+1,.81,occupiedHomes,entrance);
   walker.slot=visitor.slot;walker.walk.setSkin(visitor.skin?.id);
   scene.add(walker.resident);guests.set(visitor.id,walker);
  }
  cameraMotion.setBuildings([...structures.values()].map(({building,level})=>({...building,level})),7.35*towerScale,construction);
 }

 const controls=new OrbitControls(camera,canvas);
 controls.enableDamping=true;controls.dampingFactor=.12;
 controls.minPolarAngle=.32;controls.maxPolarAngle=1.42;
 controls.minDistance=4.4;controls.maxDistance=69;
 controls.maxTargetRadius=25;
 controls.screenSpacePanning=false;
 controls.rotateSpeed=.58;controls.zoomSpeed=.75;controls.panSpeed=.70;
 controls.listenToKeyEvents(canvas);
 const offset=new THREE.Vector3(),pointer=new THREE.Vector2(),ray=new THREE.Raycaster();
 const motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let selected='tower',hovered=null,build=null,preview=null,previewOpen=false,residentIndexOpen=false;
 let frame=0,last=0,elapsed=0,inView=true,disposed=false,candidate=null,roomHoverAt=0;
 const roomClickDistance=7;
 const fingers=new Set(),listeners=new AbortController(),signal=listeners.signal;
 const cameraMotion=kingdomCameraMotion(camera,controls,canvas,signal);

 function resize(){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(pixelRatio(),1.5,Math.sqrt(1450000/(width*height)));
  if(Math.abs(renderRatio-ratio)>.01){renderRatio=ratio;renderer.setPixelRatio(ratio);}
  camera.aspect=width/height;camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);interior?.invalidate();
 }
 canvas.addEventListener('webglcontextrestored',()=>{resize();wake();},{signal});
 const size=new ResizeObserver(resize);
 size.observe(canvas);resize();
 function reset(){
  if(interiorActive){interior.reset();return;}
  controls.target.set(build?0:-.40,build ? .55 : 1.82,.05);
  const scale=bounds.right/14;
  controls.maxTargetRadius=bounds.right+11;
  const distance=(build?(camera.aspect<.91?31:27):camera.aspect<.91?22.2:19)*scale;
  const start=new THREE.Spherical(distance,build ? .93 : 1.225,.41);
  camera.position.copy(controls.target).add(offset.setFromSpherical(start));
  controls.update();cameraMotion.reset();controls.saveState();
 }
 function setBuild(next){
  const starting=!build&&next;
  build=next;
  grid.boundaries.material.opacity=build||trailMode ? .79 : .32;
  grid.tiles.visible=Boolean(build?.snap);
  const ghostKey=build?.kind==='house'&&build.level>1?'house:'+build.level:build?.kind;
  for(const [kind,ghost] of Object.entries(ghosts))ghost.visible=Boolean(ghostKey===kind&&build.spot);
  canvas.dataset.building=String(Boolean(build));
  if(starting){hover(null);reset()}
  if(starting&&testShot)endTestShot();
  if(!build?.spot)return;
  const ghost=ghosts[ghostKey];
  const {x,z,rotation}=build.spot;
  ghost.position.set(x,floorAt(build.spot)+.04,z);
  ghost.rotation.y=rotation*Math.PI/2;
  const good=!build.error;
  ghostFinish.color.set(good?(build.locked?'#a2ffe2':'#60eab9'):'#fa7680');
  ghostFinish.emissive.set(good?'#48966c':'#8a292e');
  ghostOutline.color.set(good?'#c6ffb4':'#ffa9a6');
 }
 function panMode(on){
  if(interiorActive){interior.panMode(on);return;}
  controls.mouseButtons.LEFT=on?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;
  controls.touches.ONE=on?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;
 }
 function zoom(factor){
  if(interiorActive){interior.zoom(factor);return;}
  offset.subVectors(camera.position,controls.target);
  offset.setLength(clamp(offset.length()*factor,controls.minDistance,controls.maxDistance));
  camera.position.copy(controls.target).add(offset);
  controls.update();
 }
 function select(id){selected=id}
 function aim(event){
  if(!event)return null;
  const bounds=canvas.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return null;
  const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
  pointer.set(x/bounds.width*2-1,1-y/bounds.height*2);
  camera.updateMatrixWorld();
  ray.setFromCamera(pointer,camera);
  return {x,y};
 }
 function setInterior(state){
  if(state&&!interior)interior=createHouseInterior(renderer,canvas,clock);
  const changed=Boolean(state)!==interiorActive;
  if(state&&previewOpen)setBuildingPreview(null);
  interiorActive=Boolean(state);
  if(changed){candidate=null;fingers.clear();interior?.setActive(interiorActive);}
  if(state)interior.set(state);
  controls.enabled=!state&&!trailMode;
  canvas.dataset.room=String(interiorActive);
  hover(null);wake();
 }
 function pickInterior(event){
  const box=canvas.getBoundingClientRect();
  if(!box.width||!box.height)return null;
  return interior.pick((event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2);
 }
 function pick(event){
  const point=aim(event);
  if(!point)return null;
  const targets=[...picked.values()].map(item=>item.mesh).filter(mesh=>!mesh.userData.inactive);
  for(const {bubble} of structures.values())if(bubble?.visible)targets.push(bubble.children[0]);
  const object=ray.intersectObjects(targets,false)[0]?.object;
  return {...point,...object?.userData};
 }
 function plot(event,lock){
  if(build.locked)return;
  const point=terrainPoint(event);
  onPlot(point?{x:point.x,z:point.z}:null,lock);
 }
 function terrainPoint(event){return aim(event)&&ray.intersectObject(landscape.surface,false)[0]?.point}
 function setTrailMode(on){
  trailMode=on;controls.enabled=!on;
  if(trailPointer!==null&&canvas.hasPointerCapture(trailPointer))canvas.releasePointerCapture(trailPointer);
  trailPointer=null;trailDraft=[];trailDirty=true;
  canvas.dataset.trailDrawing=String(on);
  grid.boundaries.material.opacity=on||build ? .79 : .32;
  hover(null);
 }
 function recordTrail(event){
  const point=terrainPoint(event);
  if(!point)return;
  const x=clamp(point.x,bounds.left,bounds.right),z=clamp(point.z,bounds.back,bounds.front);
  const last=trailDraft.at(-1);
  if(last&&Math.hypot(last[0]-x,last[1]-z)<.56)return;
  if(trailDraft.length>=maxTrailPoints*2)trailDraft=trailDraft.filter((_,i)=>i%2===0);
  trailDraft.push([x,z]);trailDirty=true;
 }
 function hover(event){
  const hit=event?pick(event):null;
  hovered=hit?.id||null;
  canvas.dataset.pointing=String(Boolean(hovered));
  onHover(hovered,hit);
 }
 canvas.addEventListener('pointerdown',event=>{
  if(interiorActive){
   canvas.focus({preventScroll:true});
   // A mouse may be released outside the window. Its next press must always
   // be able to select the desk again.
   if(event.pointerType==='mouse')fingers.clear();
   candidate=!fingers.size&&event.button===0?{id:event.pointerId,x:event.clientX,y:event.clientY,hit:pickInterior(event)}:null;
   fingers.add(event.pointerId);return;
  }
  if(trailMode){
   if(trailPointer===null&&event.button===0){
    trailPointer=event.pointerId;trailDraft=[];trailDirty=true;
    canvas.setPointerCapture(trailPointer);recordTrail(event);
   }
   return;
  }
  if(fingers.size||event.button!==0)candidate=null;
  else candidate={id:event.pointerId,x:event.clientX,y:event.clientY};
  fingers.add(event.pointerId);hover(null);
 },{signal});
 canvas.addEventListener('pointermove',event=>{
  if(interiorActive){
   if(candidate&&Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)>roomClickDistance)candidate=null;
   if(event.pointerType==='mouse'&&!fingers.size&&event.timeStamp-roomHoverAt>=45){
    roomHoverAt=event.timeStamp;
    canvas.dataset.pointing=String(Boolean(pickInterior(event)));
   }
   return;
  }
  if(trailMode){if(trailPointer===event.pointerId)recordTrail(event);return;}
  if(fingers.size){
   if(!candidate||Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)>5){
    candidate=null;canvas.dataset.dragging='true';
    if(build)plot(null,false);
   }
   return;
  }
  if(event.pointerType==='touch')return;
  if(build)plot(event,false);else hover(event);
 },{signal});
 canvas.addEventListener('pointerleave',()=>{if(trailMode)return;if(build)plot(null,false);else hover(null)},{signal});
 canvas.addEventListener('pointerup',event=>{
  if(interiorActive){
   const tap=candidate?.id===event.pointerId&&Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)<=roomClickDistance;
   const hit=tap?(candidate.hit||pickInterior(event)):null;
   fingers.delete(event.pointerId);candidate=null;
   if(tap)onInteriorPick?.(hit);
   return;
  }
  if(trailMode){
   if(trailPointer!==event.pointerId)return;
   recordTrail(event);trailPointer=null;
   const last=trailDraft.length-1,steps=Math.min(trailDraft.length,maxTrailPoints);
   const points=steps>1?Array.from({length:steps},(_,i)=>trailDraft[Math.round(i*last/(steps-1))]):[];
   const valid=points.length>1&&routeKingdomTrail({points,closed:false},nav,bounds).length>0;
   onTrailDraw?.(valid?points:[]);
   return;
  }
  if(candidate?.id===event.pointerId&&Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)<=5){
   if(build)plot(event,true);
   else{
    const hit=pick(event);
    if(hit?.buildingId)onCollect(hit.kind,hit.buildingId,{x:event.clientX,y:event.clientY});
    else if(hit?.id)onSelect(hit.id);
   }
  }
  fingers.delete(event.pointerId);candidate=null;
  canvas.dataset.dragging=String(fingers.size>0);
  if(!build&&event.pointerType!=='touch')hover(event);
 },{signal});
 canvas.addEventListener('pointercancel',event=>{
  if(trailMode&&trailPointer===event.pointerId){
   trailPointer=null;trailDraft=[];trailDirty=true;onTrailDraw?.([]);return;
  }
  fingers.delete(event.pointerId);candidate=null;canvas.dataset.dragging='false';hover(null);
 },{signal});
 canvas.addEventListener('lostpointercapture',event=>{
  fingers.delete(event.pointerId);
  if(candidate?.id===event.pointerId)candidate=null;
  if(!fingers.size)canvas.dataset.dragging='false';
 },{signal});
 window.addEventListener('blur',()=>{fingers.clear();candidate=null;canvas.dataset.dragging='false';},{signal});
 canvas.addEventListener('keydown',event=>{
  if(interiorActive)return;
  if(event.key==='+'||event.key==='='){event.preventDefault();zoom(.79)}
  if(event.key==='-'){event.preventDefault();zoom(1.26)}
  if(event.key==='Home'){event.preventDefault();reset()}
 },{signal});

 function showRing(ring,id){
  const marker=picked.get(id);
  ring.visible=Boolean(marker&&!marker.mesh.userData.inactive&&!build&&!trailMode);
  if(ring===selectRing||ring===hoverRing){
   if(treeJobs.has(id))ring.visible=false;
  }
  if(!ring.visible)return;
  const {x,z}=marker.mesh.position;
  const key=x+':'+z+':'+marker.radius;
  if(ring.userData.marker===key)return;
  ring.userData.marker=key;
  const positions=ring.geometry.getAttribute('position'),flat=ring.userData.flat;
  for(let i=0;i<positions.count;i++){
   const gx=x+flat[i*3]*marker.radius,gz=z+flat[i*3+2]*marker.radius;
   positions.setXYZ(i,gx,groundHeight(gx,gz)+.075,gz);
  }
  positions.needsUpdate=true;
 }
 function productionPoint(id){
  const structure=structures.get(id);
  if(!structure?.bubble&&!structure?.building.computer)return null;
  const point=structure.model.position.clone();
  point.y+=structure.resource?.lift??houseGeometry(structure.level).height+.25;
  return structure.bubble?.visible?structure.bubble.position.clone():point;
 }
 function productionOrigin(id){
  const point=productionPoint(id);
  if(!point)return null;
  point.project(camera);
  if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1)return null;
  const view=canvas.getBoundingClientRect();
  return {x:view.left+(point.x+1)*view.width*.5,y:view.top+(1-point.y)*view.height*.5};
 }
 function burstAt(point,celebration=false,impact=false){
  if(motion)return;
  const group=new THREE.Group(),color=celebration?'#ffe286':'#87efff',reach=celebration?2.8:impact?2.32:1.2;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.91,1,32),
   new THREE.MeshBasicMaterial({color,transparent:true,opacity:.94,depthWrite:false,side:THREE.DoubleSide}));
  const geometry=new THREE.OctahedronGeometry(impact?.125:.084),bright=new THREE.MeshBasicMaterial({color});
  const pale=new THREE.MeshBasicMaterial({color:celebration?'#f6b3ff':'#d9ffff'});
  const sparks=Array.from({length:celebration||impact?20:13},(_,i)=>new THREE.Mesh(geometry,i%2?bright:pale));
  group.add(ring,...sparks);group.position.copy(point);scene.add(group);
  bursts.push({group,ring,sparks,reach,duration:celebration?.82:impact?.63:.43,start:elapsed});
 }
 function popProduction(id){
  const point=productionPoint(id);
  if(point)burstAt(point,Boolean(structures.get(id).building.computer));
 }
 const spikeDirection=new THREE.Vector3(),spikeFacing=new THREE.Vector3(),spikeSide=new THREE.Vector3(),spikeBasis=new THREE.Matrix4();
 const shotCameraPoint=new THREE.Vector3(),shotCameraShift=new THREE.Vector3();
 function shotFocus(start,goal){
  camera.updateMatrixWorld();
  const nearEdge=[start,goal].some(point=>{
   shotCameraPoint.copy(point).project(camera);
   return Math.abs(shotCameraPoint.x)>.80||Math.abs(shotCameraPoint.y)>.69||Math.abs(shotCameraPoint.z)>=1;
  });
  return nearEdge?{from:controls.target.clone(),to:start.clone().lerp(goal,.5)}:null;
 }
 function centerShot(focus,ratio){
  shotCameraPoint.lerpVectors(focus.from,focus.to,ratio*ratio*(3-2*ratio));
  camera.position.add(shotCameraShift.subVectors(shotCameraPoint,controls.target));
  controls.target.copy(shotCameraPoint);
  controls.update();
 }
 function endTestShot(){
  const {barrel}=testShot;
  barrel.position.z=barrel.rotation.x=0;
  projectile.visible=testTarget.visible=false;
  testShot=null;
 }
 function fireSpike(id){
  const structure=structures.get(id),building=structure?.building;
  if(building?.kind!==spikeKind||build||testShot||building.upgrade)return false;
  const model=structure.model,barrel=model.getObjectByName('spike-barrel');
  const start=model.localToWorld(new THREE.Vector3(0,1.19,1.20));
  const goal=model.localToWorld(new THREE.Vector3(0,1.19,6.25));
  goal.y=Math.max(start.y,groundHeight(goal.x,goal.z)+1.08);
  const damage=spikePlan(building,clock()).damage,focus=shotFocus(start,goal),lead=focus&&!motion?.23:0;
  testShot={id,barrel,start,goal,damage,focus,lead,at:elapsed,hit:false};
  projectile.position.copy(start);projectile.scale.setScalar(1.5);projectile.visible=!lead;
  if(!lead)burstAt(start,false,true);
  testTarget.position.copy(goal);testTarget.scale.setScalar(1.35);testTarget.visible=true;
  return true;
 }
 function animateSpike(){
  if(!testShot)return;
  const {id,barrel,start,goal,damage,focus,lead,at}=testShot,age=elapsed-at;
  if(focus){
   const ratio=lead?clamp(age/lead,0,1):1;
   centerShot(focus,ratio);
   testTarget.quaternion.copy(camera.quaternion);
   if(ratio<1)return;
   testShot.focus=null;
   if(lead)burstAt(start,false,true);
  }
  const time=Math.max(0,age-lead);
  const flight=.45,progress=clamp(time/flight,0,1);
  const recoil=motion?0:Math.max(0,1-time/.29)**2;
  barrel.position.z=-.23*recoil;barrel.rotation.x=-.14*recoil;
  testTarget.quaternion.copy(camera.quaternion);
  testTarget.scale.setScalar(time<flight?1.18+progress*.28:Math.max(.02,1.46-(time-flight)*3.25));
  if(!testShot.hit){
   projectile.visible=true;
   projectile.position.lerpVectors(start,goal,progress);
   projectile.position.y+=.16*Math.sin(Math.PI*progress);
   spikeDirection.subVectors(goal,start).normalize();
   spikeFacing.subVectors(camera.position,projectile.position);
   spikeFacing.addScaledVector(spikeDirection,-spikeFacing.dot(spikeDirection)).normalize();
   if(spikeFacing.lengthSq()<.001)spikeFacing.set(0,1,0);
   spikeSide.crossVectors(spikeDirection,spikeFacing).normalize();
   spikeFacing.crossVectors(spikeSide,spikeDirection);
   projectile.quaternion.setFromRotationMatrix(spikeBasis.makeBasis(spikeSide,spikeDirection,spikeFacing));
   if(progress===1){
    testShot.hit=true;projectile.visible=false;
    burstAt(goal,false,true);onSpikeHit?.(id,damage);
   }
  }
  if(time>=1.0)endTestShot();
 }
 const labelAnchor=new THREE.Vector3();
 function showProductionLabel(structure,plan){
  const {resource,building,model,level}=structure;
  const full=plan&&(plan.full??plan.stored>=plan.capacity);
  const stars=resource?0:plan?.stored||0;
  let label=structure.fullLabel;
  if(!full&&!stars){
   if(label){label.remove();structure.fullLabel=null;}
   return;
  }
  if(!label){
   label=document.createElement('button');label.type='button';
   label.dataset.productionFull=building.id;
   label.dataset.kind=resource?building.kind:'computer';
   if(resource)label.setAttribute('aria-label',buildingSpecs[building.kind].name+' is full. Collect '+resource.key+'.');
   const icon=document.createElement('img');icon.alt='';icon.src=resource?.icon??'/assets/gd-star.png';
   label.append(icon,document.createTextNode('Full!'));productionLabels.append(label);structure.fullLabel=label;
  }
  if(stars&&label.dataset.stored!==String(stars)){
   label.dataset.stored=String(stars);
   label.lastChild.data=stars.toLocaleString('en-US');
   label.title='Collect '+label.lastChild.data+(stars===1?' Star':' Stars');
   label.setAttribute('aria-label',label.title);
  }
  labelAnchor.copy(model.position);
  labelAnchor.y+=resource?resource.lift+.85:houseGeometry(level).height+.25;
  labelAnchor.project(camera);
  const offscreen=Math.abs(labelAnchor.x)>1||Math.abs(labelAnchor.y)>1||Math.abs(labelAnchor.z)>1;
  if(label.hidden!==offscreen)label.hidden=offscreen;
  if(offscreen)return;
  const left=Math.round((labelAnchor.x+1)*5000)/100+'%',top=Math.round((1-labelAnchor.y)*5000)/100+'%';
  if(label.style.left!==left)label.style.left=left;
  if(label.style.top!==top)label.style.top=top;
 }
 function animateProduction(now){
  for(const structure of structures.values()){
   const {bubble,building,model,resource}=structure;
   if(!bubble&&!productionLabels)continue;
   const plan=resource?.plan(building,now)??(building.computer&&computerPlan(building,now));
   if(productionLabels&&(plan||structure.fullLabel)){
    showProductionLabel(structure,!build&&!trailMode?plan:null);
   }
   if(!bubble)continue;
   const ready=!build&&plan.stored>=resource.minimum;
   if(ready&&!bubble.visible)bubble.userData.appeared=elapsed;
   bubble.visible=ready;
   if(!ready)continue;
   bubble.position.copy(model.position);bubble.position.y+=resource.lift+(motion?0:.15*Math.sin(elapsed*3));
   const growth=motion?1:clamp((elapsed-bubble.userData.appeared)*4,0,1);
   bubble.scale.setScalar(motion?1:Math.max(.10,Math.sin(growth*Math.PI/2)*(1+.18*Math.sin(growth*Math.PI))));
  }
  for(let i=bursts.length-1;i>=0;i--){
   const {group,ring,sparks,reach,duration,start}=bursts[i],progress=clamp((elapsed-start)/duration,0,1);
   if(progress===1){group.removeFromParent();release(group);bursts.splice(i,1);continue}
   const spread=1-(1-progress)**2;
   ring.quaternion.copy(camera.quaternion);
   ring.scale.setScalar(.54+spread*reach);ring.material.opacity=.9*(1-progress)**1.6;
   sparks.forEach((spark,j)=>{
    const angle=j*2.39996,spreadOut=spread*reach*(.56+(j%5)*.11);
    spark.position.set(Math.cos(angle)*spreadOut,spreadOut*(.56*Math.sin(angle)+.46)-progress**2*.38,Math.sin(angle)*spreadOut*.53);
    spark.rotation.set(angle+progress*4,j+progress*5,angle);
    spark.scale.setScalar(Math.max(.02,(1-progress)*(1.3+j%3*.16)));
   });
  }
 }
 function lightPlot(light){
  if(lastLight===light)return;
  lastLight=light;
  sky.material.uniforms.daylight.value=light;
  lightColors.forEach((color,i)=>color.copy(nightPalette[i]).lerp(dayPalette[i],light));
  ambient.intensity=.93+1.14*light;
  sun.intensity=.64+1.84*light;
  for(const material of windows)material.emissiveIntensity=.23+.96*(1-light);
 }
 function noteOccupant(actor,home){
  const previous=occupants.get(actor);
  if((previous||null)===(home||null))return;
  if(home)occupants.set(actor,home);else occupants.delete(actor);
  const housing=home&&structures.get(home);
  if(housing){
   const residents=houseResidents(housing.building);
   if(!residents.includes(actor)&&residents.length<houseResidentCapacity(housing.level))onHouseEntry?.(home,actor);
  }
  onOccupancy?.();
 }
 function animateCubes(delta,night,nightAge){
  openDoors.clear();
  const roster=[{id:'cube',model:owner.resident,walk:residentWalk,hit:cubeHit,radius:.68},
   ...[...guests.values()].map(g=>({id:'visitor:'+g.slot,model:g.resident,walk:g.walk,hit:g.hit,radius:.57}))];
  const actors=roster.filter(actor=>{
   if(!playingResidents.has(actor.id))return true;
   const home=playingResidents.get(actor.id);
   actor.walk.seatAt(nav.targets.housing.find(target=>target.home.id===home)?.home);
   noteOccupant(actor.id,home);
   actor.model.visible=false;actor.hit.userData.inactive=true;
   return false;
  });
  for(const actor of actors){
   const stay=actor.walk.position;
   const neighbours=actors.filter(other=>other!==actor).map(other=>{
    const spot=other.walk.position,spacing=actor.radius+other.radius;
    return {spot,spacing,start:squaredGap(spot,stay)};
   }).filter(other=>!other.spot.hidden&&other.start<8);
   const canStep=point=>neighbours.every(({spot,spacing,start})=>{
    const gap=squaredGap(spot,point);
    // Cubes that overlap due to a loaded plot can always walk apart.
    return gap>=spacing**2||gap>start+.00001;
   });
   const nearby=neighbours.some(({spacing,start})=>start<(spacing+.43)**2);
   const home=actor.walk.update(nav,delta,groundHeight,motion,actor.hit,night,canStep,nightAge,nearby);
   if(home)openDoors.add(home);
   noteOccupant(actor.id,actor.walk.insideHouse);
  }
  for(const [id,{door}] of structures){
   if(!door)continue;
   const angle=openDoors.has(id)?1.64:0;
   door.rotation.y=motion?angle:THREE.MathUtils.damp(door.rotation.y,angle,10,delta);
  }
 }
 function advanceCubes(seconds,night,nightAge){
  const steps=Math.max(1,Math.ceil(seconds/.05));
  for(let i=0;i<steps;i++)animateCubes(seconds/steps,night,nightAge);
 }
 function animateFires(t,light){
  const nearest=[];
  for(const {model,fire} of structures.values()){
   if(!fire)continue;
   const phase=t+model.position.x*.36-model.position.z*.15+30;
   fire.animate(phase,light,motion);
   const distance=model.position.distanceToSquared(controls.target);
   nearest.push({model,phase,distance});
  }
  nearest.sort((a,b)=>a.distance-b.distance);
  for(const [i,lamp] of fireLights.entries()){
   const fire=nearest[i];
   lamp.intensity=fire?(1-light)*14*(.94+.10*Math.sin(fire.phase*9)):0;
   if(fire){lamp.position.copy(fire.model.position);lamp.position.y+=.91;}
  }
 }
 function refreshTrail(){
  if(!trailDirty||!nav)return;
  trailDirty=false;
  if(!trailMode||trailDraft.length<2){trailMesh.render(savedTrail);return;}
  const [x,z]=trailDraft[0],[lastX,lastZ]=trailDraft.at(-1);
  const closed=trailDraft.length>3&&Math.hypot(x-lastX,z-lastZ)<1;
  trailMesh.render(routeKingdomTrail({points:trailDraft,closed},nav,bounds),true);
 }
 function render(now){
  frame=0;
  if(document.hidden||!inView||disposed||previewOpen||residentIndexOpen)return;
  if(last&&now-last<(renderer.software?80:1000/(ultraPerformance()?20:lowDetail()?30:45)-1)){frame=requestAnimationFrame(render);return;}
  const walkTime=last?Math.min(.25,(now-last)/1000):0;
  const delta=Math.min(renderer.software ? .16 : .05,walkTime);
  last=now;elapsed+=delta;
  if(interiorActive){
   if(nav){const day=kingdomDaylight(clock());advanceCubes(walkTime,day.night,kingdomPhaseDuration-day.remaining);}
   interior.render(canvas.clientWidth,canvas.clientHeight,elapsed,motion);
   onInteriorPlacement?.(interior.placementPoint());
   frame=requestAnimationFrame(render);return;
  }
  controls.update(delta);
  if(!testShot)cameraMotion.step(delta);
  animateSpike();
  cameraMotion.settle();
  sky.visible=!renderer.software;sky.position.copy(camera.position);
  const timestamp=clock(),{light,night,remaining}=kingdomDaylight(timestamp);
  lightPlot(light);birds.animate(motion?0:elapsed,light);
  animateFires(motion?0:elapsed,light);
  refreshTrail();
  if(nav)advanceCubes(walkTime,night,kingdomPhaseDuration-remaining);
  if(worksite){
   const {startedAt,endsAt}=worksite.schedule;
   worksite.animate(elapsed,clamp((timestamp-startedAt)/(endsAt-startedAt),0,1),motion);
  }
  for(const work of buildingSites.values()){const {startedAt,endsAt}=work.schedule;work.animate(elapsed,clamp((timestamp-startedAt)/Math.max(1,endsAt-startedAt),0,1),motion);}
  animateTrees(timestamp);
  animateProduction(timestamp);
  showRing(selectRing,selected);
  showRing(hoverRing,hovered===selected?null:hovered);
  renderer.render(scene,camera);
  frame=requestAnimationFrame(render);
 }
 function wake(){
  if(frame||document.hidden||!inView||disposed||previewOpen||residentIndexOpen)return;
  last=0;frame=requestAnimationFrame(render);
 }
 function setBuildingPreview(canvas,kind){
  if(canvas){
   if(kind==='computer'&&!workstationPreview){workstationPreview=makeKingdomComputer(1);workstationPreview.scale.setScalar(2.75);}
   const template=kind==='computer'?workstationPreview:models[kind];
   if(!preview)preview=createBuildingPreview(canvas,template);
   else {preview.setModel(template);preview.resize()}
  }
  previewOpen=Boolean(canvas);
  wake();
 }
 function setResidentIndexOpen(open){residentIndexOpen=open;wake();}
 const viewport=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;wake()});
 viewport.observe(canvas);
 document.addEventListener('visibilitychange',wake,{signal});
 reset();
 wake();

 function dispose(){
  disposed=true;
  cancelAnimationFrame(frame);
  size.disconnect();viewport.disconnect();listeners.abort();controls.dispose();
  productionLabels?.replaceChildren();
  preview?.dispose();interior?.dispose();if(workstationPreview)release(workstationPreview);
  scene.add(...Object.values(models),...Object.values(improvedModels),...houseModels,...fireModels,...defences,...Object.values(resources).map(resource=>resource.bubble));
  release(scene);foundationMaterial.dispose();
  sun.shadow.dispose();
  renderer.dispose();renderer.forceContextLoss?.();
 }
 const insideResidents=id=>[...occupants].filter(([,home])=>home===id).map(([resident])=>resident);
 return {insideResidents,insideHouse:id=>insideResidents(id)[0]??null,select,setCube,setPlot,setForest,setInterior,setBuild,setTrailMode,setBuildingPreview,setResidentIndexOpen,productionOrigin,popProduction,fireSpike,panMode,zoom,reset,dispose};
}
