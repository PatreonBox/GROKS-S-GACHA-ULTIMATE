import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeComputerConstruction} from './tower-construction.js';
import {makeHouse} from './kingdom-model.js';
import {makeResident} from './kingdom-cubes.js';
import {makeEmotion,makeKingdomComputer,animateKingdomComputer,computerSmashSeconds,computerDismountAt} from '../web/kingdom-computer-art.js';
import {houseGeometry,houseRoomCells} from '../web/kingdom-house-layout.js';

const baseHouse=houseGeometry(1);
const floor=baseHouse.entry.floor+.038;
const computerHitPadding=new Map([
 ['computer-furniture',0],['computer-chair',.035],['computer-keyboard',.078],
 ['computer-unit',.09],['computer-glass',.10],
 ['computer-cracked-glass',.10],['computer-broken-keyboard',.078]
]);

function releaseObject(object){
 const owned=new Set();
 object.traverse(child=>{
  if(child.geometry)owned.add(child.geometry);
  if(!child.material)return;
  for(const material of Array.isArray(child.material)?child.material:[child.material]){
   owned.add(material);
   for(const value of Object.values(material))if(value?.isTexture)owned.add(value);
  }
 });
 object.removeFromParent();
 for(const resource of owned)resource.dispose();
}

function makePlacementGrid(){
 const canvas=document.createElement('canvas');
 canvas.width=720;canvas.height=720;
 const ctx=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=4;
 const grid=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
  new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 grid.material.userData.cpuTexture=true;
 grid.rotation.x=-Math.PI/2;grid.position.y=floor+.006;grid.visible=false;
 let painted,layout;
 function mark(cells,selected){
  if(cells===layout&&selected===painted)return;
  layout=cells;painted=selected;
  const {width,depth}=cells[0];
  const back=Math.min(...cells.map(cell=>cell.z))-depth/2,front=Math.max(...cells.map(cell=>cell.z))+depth/2;
  grid.scale.set(width*3,front-back,1);grid.position.z=(front+back)/2;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const dx=canvas.width/3,dz=canvas.height*depth/(front-back);
  for(const cell of cells){
   const x=(cell.x/width+1)*dx+4,y=(cell.z-depth/2-back)/depth*dz+4;
   const w=dx-8,h=dz-8,active=cell.id===selected;
   ctx.fillStyle=active?'rgba(157,255,34,.41)':'rgba(0,98,202,.24)';
   ctx.strokeStyle=active?'#d3ff5a':'rgba(232,249,255,.85)';ctx.lineWidth=active?5:2;
   ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill();ctx.stroke();
   ctx.fillStyle=active?'#143208':'#06245d';
   ctx.beginPath();ctx.roundRect(x+8,y+h-45,42,35,5);ctx.fill();
   ctx.fillStyle=active?'#cdff43':'#fff';ctx.font='24px "Kingdom Print", sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(cell.id+1),x+29,y+h-27);
  }
  texture.needsUpdate=true;
 }
 return {grid,mark};
}

// The plot renderer owns the canvas and its animation loop. The room is a second
// scene on that renderer, so opening a house never consumes another WebGL context.
export function createHouseInterior(renderer,canvas=renderer.domElement,clock=Date.now){
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,2,-2,.1,38);
 scene.background=new THREE.Color('#26383d');
 scene.fog=new THREE.Fog('#26383d',8,22);
 const homeTarget=new THREE.Vector3(0,.67,.04);
 camera.position.set(2.32,4.57,4.72);
 camera.lookAt(homeTarget);camera.updateMatrixWorld();
 const controls=new OrbitControls(camera,canvas||null);
 controls.target.copy(homeTarget);controls.cursor.copy(homeTarget);
 controls.maxTargetRadius=1.42;
 controls.minPolarAngle=.20;controls.maxPolarAngle=1.4;
 controls.minZoom=.68;controls.maxZoom=3.3;
 controls.rotateSpeed=.75;controls.panSpeed=.86;controls.zoomSpeed=.90;
 controls.keyPanSpeed=20;controls.keyRotateSpeed=10;
 controls.update();controls.saveState();
 if(canvas)controls.listenToKeyEvents(canvas);
 const daylight=new THREE.HemisphereLight('#f7f2df','#b59c8a',1.87);
 const sunlight=new THREE.DirectionalLight('#ffe3bd',2.32);
 sunlight.position.set(-2.1,5.3,3.6);sunlight.castShadow=true;
 sunlight.shadow.mapSize.set(512,512);
 Object.assign(sunlight.shadow.camera,{left:-2.8,right:2.8,top:2.8,bottom:-2.8,near:.3,far:13});
 sunlight.shadow.camera.updateProjectionMatrix();
 sunlight.shadow.normalBias=.013;sunlight.shadow.bias=-.00022;
 const bounce=new THREE.DirectionalLight('#bee0f3',.63);
 bounce.position.set(3.4,2.1,-.9);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),
  new THREE.MeshStandardMaterial({color:'#31454a',roughness:.99}));
 ground.renderOrder=-24;ground.rotation.x=-Math.PI/2;ground.position.y=-.29;ground.receiveShadow=true;
 const positionGrid=makePlacementGrid();
 scene.add(ground,daylight,sunlight,bounce,positionGrid.grid);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),intersection=new THREE.Vector3();
 const gridPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-positionGrid.grid.position.y);
 const hitRay=new THREE.Ray(),inverse=new THREE.Matrix4(),hitBox=new THREE.Box3(),hitPoint=new THREE.Vector3();
 const actors=Array.from({length:2},()=>{
  const actor={...makeResident(),standing:new THREE.Group(),anger:makeEmotion('anger'),id:null};
  scene.add(actor.standing);actor.standing.add(actor.resident,actor.anger);actor.resident.visible=false;
  return actor;
 });
 const standingSpots=actors.map(()=>new THREE.Vector3());
 const departure=new THREE.Vector3(),seatSize=new THREE.Vector3(),placementAnchor=new THREE.Vector3();
 const standingScale=.267,standingAngle=.44,up=new THREE.Vector3(0,1,0),offset=new THREE.Vector3();
 let shell,leftWall,backWall,houseLevel=0,station,stationLevel=0,worksite,placing=false,playing=false;
 let roomScale=1,cells=houseRoomCells(1),stationParts=[];
 let occupants=[],player=null,replay=null,broken=null,construction=null;
 let active=true,houseId=null,lastWidth=0,lastHeight=0,dirty=true,lastReducedMotion,lastDraw=-Infinity;
 let focusedReplay=null,viewBeforeReplay=null;
 const visual={damage:null,smashTime:Infinity,constructionProgress:null,rage:0};
 function invalidate(){dirty=true;}
 controls.addEventListener('change',invalidate);

 function zoom(factor){
  if(!Number.isFinite(factor)||factor<=0)return;
  camera.zoom=THREE.MathUtils.clamp(camera.zoom/factor,controls.minZoom,controls.maxZoom);
  camera.updateProjectionMatrix();controls.update();invalidate();
 }
 function reset(){
  controls.reset();camera.updateMatrixWorld();invalidate();
 }
 function panMode(on){
  controls.mouseButtons.LEFT=on?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;
  controls.touches.ONE=on?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;
 }
 function keyCamera(event){
  if(!active||event.altKey||event.metaKey)return;
  switch(event.key.toLowerCase()){
   case '+': case '=': zoom(.84);break;
   case '-': case '_': zoom(1/.84);break;
   case 'home': case '0': reset();break;
   case 'a': case 'd':
    offset.subVectors(camera.position,controls.target).applyAxisAngle(up,event.key.toLowerCase()==='a'?-.16:.16);
    camera.position.copy(controls.target).add(offset);controls.update();break;
   default:return;
  }
  event.preventDefault();
 }
 canvas?.addEventListener('keydown',keyCamera);
 function setActive(next){
  next=Boolean(next);
  if(!active&&next){lastDraw=-Infinity;reset();}
  if(!next){focusedReplay=null;viewBeforeReplay=null;}
  active=next;controls.enabled=active;invalidate();
 }
 function removeWorksite(){
  if(worksite){releaseObject(worksite.site);worksite=null;}
 }
 let showcase=null,printKey='';
 function wallCard(house){
  const d=house.display,key=d?[d.id,house.frame,house.level].join('/'):'';
  if(key===printKey&&(!key||showcase?.parent===backWall))return;
  if(showcase?.parent===backWall)releaseObject(showcase);
  printKey=key;showcase=null;
  if(!d||!backWall)return;
  const group=new THREE.Group(),color=house.frame==='solar'?0xffce38:house.frame==='aurora'?0x4affd8:0xa26d44;
  group.name='level-showcase';group.position.set(.65,1.142,-.837);
  const border=new THREE.Mesh(new THREE.BoxGeometry(.65,.517,.048),new THREE.MeshStandardMaterial({color}));
  border.renderOrder=-4;group.add(border);
  const cover=new THREE.Mesh(new THREE.PlaneGeometry(.58,.45),new THREE.MeshBasicMaterial({color:0x142750}));
  cover.position.z=.027;cover.renderOrder=-3;group.add(cover);
  backWall.add(group);showcase=group;
  if(typeof Image==='undefined')return;
  new THREE.TextureLoader().load('/api/thumbnail/'+d.id+'/small.webp',texture=>{
   if(showcase!==group||!group.parent){texture.dispose();return}
   texture.colorSpace=THREE.SRGBColorSpace;
   const span=Math.min(1,(.58/.45)*texture.image.height/texture.image.width);
   texture.repeat.x=span;texture.offset.x=(1-span)/2;
   cover.material.map=texture;cover.material.color.set(0xffffff);
   cover.material.needsUpdate=true;invalidate();
  },undefined,()=>{});
 }
 function set(state){
  const {house,cell=null,rotation=0,level=1,skin=null}=state;
  if(!house)return;
  invalidate();
  const geometry=houseGeometry(house.level),nextLevel=geometry.level;
  if(houseLevel!==nextLevel){
   if(shell)releaseObject(shell);
   shell=makeHouse(nextLevel,{cutaway:true});scene.add(shell);houseLevel=nextLevel;
   roomScale=Math.sqrt(geometry.scaleX*geometry.scaleZ);cells=houseRoomCells(nextLevel);
   controls.maxTargetRadius=1.42*roomScale;
   const shadow=2.8*roomScale;
   Object.assign(sunlight.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow});
   sunlight.shadow.camera.updateProjectionMatrix();lastWidth=0;
   leftWall=shell.getObjectByName('room-left');backWall=shell.getObjectByName('room-back');
   if(renderer.software)shell.traverse(panel=>{if(panel.isMesh)panel.renderOrder=panel.userData.roomOrder;});
  }
  wallCard(house);
  if(house.id!==houseId){
   houseId=house.id;focusedReplay=null;viewBeforeReplay=null;reset();lastDraw=-Infinity;
  }
  const deskCell=cells[cell];
  placing=Boolean(state.placing);positionGrid.grid.visible=placing;
  if(placing)positionGrid.mark(cells,deskCell?.id);
  const formerOccupant=skin?.id?{id:house.resident||skin.id,skin}:null;
  occupants=state.occupants??(formerOccupant&&(state.inside??skin)?[formerOccupant]:[]);
  player=state.player??formerOccupant;
  replay=state.replay||null;broken=state.broken||null;construction=state.construction||null;
  if(!replay&&viewBeforeReplay){
   controls.target.copy(viewBeforeReplay.target);camera.position.copy(viewBeforeReplay.position);
   camera.zoom=viewBeforeReplay.zoom;camera.updateProjectionMatrix();controls.update();viewBeforeReplay=null;
  }
  playing=Boolean(state.playing&&player?.skin?.id);visual.rage=Number(state.rage)||0;visual.rageBurst=state.rageBurst;visual.slamAt=state.slamAt;
  const hasComputer=Boolean(deskCell),nextComputer=level===3?3:level===2?2:1;
  if(hasComputer&&stationLevel!==nextComputer){
   for(const actor of actors)actor.standing.add(actor.resident);
   removeWorksite();
   if(station)releaseObject(station);
   station=makeKingdomComputer(nextComputer);station.scale.setScalar(.70);
   scene.add(station);stationLevel=nextComputer;
   stationParts=station.children.filter(part=>part.isMesh&&computerHitPadding.has(part.name));
  }
  if(station)station.visible=hasComputer;
  if(!hasComputer||!construction)removeWorksite();
  if(hasComputer){
   station.position.set(deskCell.x,floor,deskCell.z);
   station.rotation.y=(Number(rotation)||0)*Math.PI/2;
   if(replay&&focusedReplay!==replay.startedAt&&Date.now()-replay.startedAt<(replay.duration??computerSmashSeconds)*1000){
    // Stage the recorded impact from the side so both the cube and its CRT are visible.
    focusedReplay=replay.startedAt;
    viewBeforeReplay??={target:controls.target.clone(),position:camera.position.clone(),zoom:camera.zoom};
    controls.target.copy(station.position);controls.target.y+=.41;
    offset.set(4.98,3.18,2.56).applyAxisAngle(up,station.rotation.y);
    camera.position.copy(controls.target).add(offset);camera.zoom=Math.min(controls.maxZoom,2.55*roomScale);
    camera.updateProjectionMatrix();controls.update();
   }
   if(construction&&!worksite){
    worksite=makeComputerConstruction();station.add(worksite.site);
   }
  }
  // Give occupants separate clear spots near the entrance, including when
  // there is no workstation. Make room for the desk and the chair behind it.
  const standby=[...cells].sort((a,b)=>b.z-a.z||Math.abs(a.x)-Math.abs(b.x))
   .filter(candidate=>!deskCell||Math.hypot(candidate.x-deskCell.x,candidate.z-deskCell.z)>.67);
  standingSpots.forEach((spot,index)=>spot.set(standby[index].x+.035,floor,standby[index].z+.035));
 }
 function leaveSeat(standing,standingSpot,seat,time,reducedMotion){
  // Hop sideways off the cushion before walking to the clear floor tile.
  const p=THREE.MathUtils.clamp((time-computerDismountAt)/1.25,0,1);
  const blend=p*p*(3-2*p);
  seat.getWorldPosition(departure);seat.getWorldScale(seatSize);
  standing.position.lerpVectors(departure,standingSpot,blend);
  if(!reducedMotion)standing.position.y+=.12*Math.sin(Math.PI*p);
  const angle=station.rotation.y+Math.PI;
  standing.rotation.y=angle+Math.atan2(Math.sin(standingAngle-angle),Math.cos(standingAngle-angle))*blend;
  standing.scale.setScalar(THREE.MathUtils.lerp(seatSize.x,standingScale,blend));
 }
 function positionResident(actor,entry,spot,seat,dismountTime,seconds,reducedMotion){
  const visible=Boolean(entry?.skin?.id);
  actor.id=visible?entry.id:null;
  actor.resident.visible=visible;actor.anger.visible=false;
  if(!visible){
   if(actor.resident.parent!==actor.standing)actor.standing.add(actor.resident);
   return;
  }
  actor.setCube(entry.skin);
  const parent=seat&&dismountTime===null?seat:actor.standing;
  if(actor.resident.parent!==parent)parent.add(actor.resident);
  if(parent===seat)return;
  if(seat)leaveSeat(parent,spot,seat,dismountTime,reducedMotion);
  else{
   parent.position.copy(spot);parent.scale.setScalar(standingScale);parent.rotation.y=standingAngle;
  }
  const {body}=actor;
  const breath=reducedMotion?0:Math.sin(seconds*2.5+spot.x);
  body.scale.set(1-breath*.007,1+breath*.009,1-breath*.007);
  body.rotation.set(0,reducedMotion?0:.115*Math.sin(seconds*.75),0);
  const burst=visual.rageBurst;
  const p=burst?.resident===entry.id?(Date.now()-burst.startedAt)/2400:1;
  let jump=0;
  if(p>=0&&p<1){
   const strength=reducedMotion?0:Math.min(1,(1-p)*3);
   const hop=Math.min(2,p*3);
   jump=4*(hop%1)*(1-hop%1)*strength*(hop<1 ? .55 : .36);
   body.rotation.z=.17*Math.sin(44*p)*strength;
   body.scale.y+=.18*jump-.18*strength*Math.exp(-Math.pow((p-.34)*28,2));
   body.scale.x=1/Math.sqrt(body.scale.y);
   actor.anger.visible=true;actor.anger.position.set(.64,1.44+jump,.18);
   actor.anger.scale.setScalar(3.9+.65*Math.sin(29*p)*strength);
   actor.anger.rotation.z=.22*Math.sin(24*p)*strength;
  }
  body.position.set(0,jump-(body.userData.restBounds?.min.y??-.5)*body.scale.y,0);
 }
 function updateRoom(seconds,reducedMotion){
  const now=clock(),replayTime=replay?(Date.now()-replay.startedAt)/1000:Infinity;
  const duration=replay?.duration??computerSmashSeconds;
  const replaying=replayTime>=0&&replayTime<duration;
  if(replaying&&station?.visible&&replay.follow)replay.follow(camera,station,replayTime,reducedMotion);
  const damage=replaying?replay:broken;
  const time=damage?(replaying?replayTime:Math.max(0,(now-damage.at)/1000)):Infinity;
  const breaking=Boolean(damage&&time<(replaying?duration:computerSmashSeconds)&&station?.visible);
  const progress=construction?THREE.MathUtils.clamp((now-construction.startedAt)/Math.max(1,construction.endsAt-construction.startedAt),0,1):null;
  const building=progress!==null&&progress<1;
  const action=breaking?{id:damage.resident||player?.id,
   skin:damage.skin??occupants.find(entry=>entry.id===damage.resident)?.skin??player?.skin}:player;
  const usingDesk=Boolean(action?.skin?.id&&station?.visible&&!building&&((playing&&!damage)||breaking));
  const exitAt=damage?.dismount??computerDismountAt;
  const seated=usingDesk&&(!breaking||time<exitAt);
  const seat=usingDesk?station.getObjectByName('computer-seat'):null;
  const entries=usingDesk?[action,...occupants.filter(entry=>entry.id!==action.id)]:occupants;
  actors.forEach((actor,index)=>positionResident(actor,entries[index],standingSpots[index],
   index===0?seat:null,seated?null:time-exitAt+computerDismountAt,seconds,reducedMotion));
  if(station?.visible){
   visual.damage=damage;visual.smashTime=time;visual.constructionProgress=building?progress:null;
   animateKingdomComputer(station,seated?actors[0].body:null,seconds,houseId+'/'+(action?.id||''),reducedMotion,visual);
   if(damage&&stationParts.length<computerHitPadding.size){
    stationParts=station.children.filter(part=>part.isMesh&&computerHitPadding.has(part.name));
   }
   if(worksite){
    worksite.site.visible=building;
    if(building)worksite.animate(seconds,progress,reducedMotion);
   }
  }
  return Boolean(breaking||building||!reducedMotion&&((stationLevel===3&&station?.visible)||actors.some(actor=>actor.resident.visible)));
 }
 function render(width,height,seconds,reducedMotion=false){
  if(!active||!width||!height)return;
  if(width!==lastWidth||height!==lastHeight){
   const aspect=width/height,half=Math.max(1.70,2.23/aspect)*roomScale;
   camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
   camera.updateProjectionMatrix();lastWidth=width;lastHeight=height;invalidate();
  }
  if(leftWall){
   leftWall.visible=camera.position.x-controls.target.x>-.52;
   backWall.visible=camera.position.z-controls.target.z>-.52;
  }
  const animated=updateRoom(seconds,reducedMotion);
  // The plot shares this drawing buffer. A canvas resize can erase even an
  // idle cutaway after its first draw. Its resize handler also calls invalidate.
  if(renderer.software&&!dirty&&!animated&&lastReducedMotion===reducedMotion&&seconds-lastDraw<.55)return;
  renderer.render(scene,camera);
  dirty=false;lastReducedMotion=reducedMotion;lastDraw=seconds;
 }
 function placementPoint(){
  if(!placing||!station?.visible)return null;
  placementAnchor.copy(station.position).project(camera);
  if(Math.abs(placementAnchor.x)>1||Math.abs(placementAnchor.y)>1||Math.abs(placementAnchor.z)>1)return null;
  return placementAnchor;
 }
 function nearbyHit(part,bounds,padding){
  hitBox.copy(bounds).expandByScalar(padding);
  inverse.copy(part.matrixWorld).invert();
  hitRay.copy(ray.ray).applyMatrix4(inverse);
  if(!hitRay.intersectBox(hitBox,hitPoint))return Infinity;
  return hitPoint.applyMatrix4(part.matrixWorld).distanceTo(ray.ray.origin);
 }
 function pick(ndcX,ndcY){
  if(!active)return null;
  if(typeof ndcX==='object')pointer.copy(ndcX);else pointer.set(ndcX,ndcY);
  scene.updateMatrixWorld();camera.updateMatrixWorld();ray.setFromCamera(pointer,camera);
  const walls=[leftWall,backWall].filter(wall=>wall?.visible);
  const blockedAt=ray.intersectObjects(walls,true)[0]?.distance??Infinity;
  if(placing){
   if(!ray.ray.intersectPlane(gridPlane,intersection)||ray.ray.origin.distanceTo(intersection)>blockedAt)return null;
   const cell=cells.find(cell=>Math.abs(intersection.x-cell.x)<cell.width/2&&Math.abs(intersection.z-cell.z)<cell.depth/2);
   return cell?{kind:'cell',cell:cell.id}:null;
  }
  const residents=actors.filter(actor=>actor.resident.visible);
  const computer=station?.visible===true;
  const physical=computer?stationParts.filter(part=>part.visible):[];
  const seated=residents.find(actor=>actor.resident.parent!==actor.standing);
  const physicalHit=part=>part.name==='computer-chair'&&seated?
   {kind:'resident',id:seated.id}:{kind:'computer'};
  let best=blockedAt,hit=null;
  const desk=ray.intersectObjects(physical,false)[0];
  if(desk?.distance<best){best=desk.distance;hit=physicalHit(desk.object);}
  for(const actor of residents){
   const parts=[];
   actor.body.traverseVisible(part=>{if(part.isMesh)parts.push(part);});
   const cube=ray.intersectObjects(parts,false)[0];
   if(cube?.distance<best){best=cube.distance;hit={kind:'resident',id:actor.id};}
  }
  if(hit)return hit;
  if(showcase&&backWall.visible&&ray.intersectObjects([showcase],true)[0]?.distance<=blockedAt+.001)return {kind:'display'};
  // Broaden the thin model edges while preserving the foreground wall and
  // exact clicks on the cube, screen, tower, keys or general furniture.
  for(const actor of residents){
   if(!actor.body.userData.restBounds)continue;
   const distance=nearbyHit(actor.body,actor.body.userData.restBounds,.10);
   if(distance<best){best=distance;hit={kind:'resident',id:actor.id};}
  }
  for(const part of physical){
   const padding=computerHitPadding.get(part.name);
   if(!padding)continue;
   if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
   const distance=nearbyHit(part,part.geometry.boundingBox,padding);
   if(distance<best){best=distance;hit=physicalHit(part);}
  }
  return hit;
 }
 function dispose(){
  controls.removeEventListener('change',invalidate);
  if(canvas){controls.dispose();canvas.removeEventListener('keydown',keyCamera);}
  showcase=null;removeWorksite();releaseObject(scene);sunlight.shadow.dispose();
 }
 return {set,setActive,render,pick,placementPoint,zoom,reset,panMode,invalidate,dispose};
}
