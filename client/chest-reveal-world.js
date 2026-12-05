import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {bannerChestAsset,chestFormation,chestDropMotion,chestKeyColor,chestKeyMotion,chestTrapdoorMotion,protectedChestRarity} from '../web/chest-motion.js';

const pi=Math.PI, turn=2*pi;
const clamp=(number,min=0,max=1)=>Math.min(max,Math.max(min,number));
const fraction=(time,start,end)=>clamp((time-start)/(end-start));
const smooth=t=>t*t*(3-2*t);
const out=t=>1-(1-t)**3;
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const selectTier={
 standard:{body:'#353638',grain:'#25262c',plate:'#e1e7ed',edge:'#626976',radiance:'#42dffe',iris:'#52e8ff',room:'#142440'},
 special:{body:'#4a4350',grain:'#302933',plate:'#ffbf34',edge:'#944814',radiance:'#5fb9ff',iris:'#65dcff',room:'#102a3b'},
 pro:{body:'#462769',grain:'#281942',plate:'#ffbc26',edge:'#914415',radiance:'#a9f95e',iris:'#a8ff47',room:'#211441'}
};
const hints={
 common:{color:'#a6c9e5',power:.085,amount:8},
 uncommon:{color:'#62ffc3',power:.12,amount:9},
 rare:{color:'#60d5ff',power:.22,amount:14},
 epic:{color:'#b47aff',power:.44,amount:22},
 legendary:{color:'#ffcb57',power:.58,amount:28},
 mythic:{color:'#ff627b',power:.66,amount:36},
 ancient:{color:'#ae71ec',power:.73,amount:42,shadow:'#231932'},
 exotic:{color:'#ff679c',power:.80,amount:48},
 celestial:{color:'#dcebff',power:1.05,amount:60,shadow:'#171722'},
 secret:{color:'#eb4b74',power:1.14,amount:65,shadow:'#230f19'},
 divine:{color:'#fff295',power:1.24,amount:72},
 apex:{color:'#e2b8ff',power:1.33,amount:78},
 impossible:{color:'#b886ff',power:1.38,amount:78,shadow:'#160e22'}
};
const palettes=(tier,rarity)=>({colors:selectTier[tier]||selectTier.standard,hint:hints[rarity]||hints.common});

const chestTemplates=new Map(),chestRequests=new Map();
export function prepareChestModel(tier){
 if(!chestRequests.has(tier)){
  const request=import('three/addons/loaders/GLTFLoader.js').then(async({GLTFLoader})=>{
   const {scene}=await new GLTFLoader().loadAsync(bannerChestAsset(tier));
   if(!scene.getObjectByName('ChestLid')||!scene.getObjectByName('ChestBase'))throw Error('Missing chest rig');
   scene.traverse(object=>{
    if(object.isMesh){object.castShadow=true;object.receiveShadow=true}
   });
   chestTemplates.set(tier,scene);
  }).catch(error=>{chestRequests.delete(tier);throw error});
  chestRequests.set(tier,request);
 }
 return chestRequests.get(tier);
}

function flatMaterial(color,options={}){
 return new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.12,...options});
}
function place(parent,object,x=0,y=0,z=0){
 object.position.set(x,y,z);parent.add(object);return object;
}
function group(parent,x=0,y=0,z=0){return place(parent,new THREE.Group(),x,y,z)}
function mesh(parent,geometry,material,x=0,y=0,z=0){
 return place(parent,new THREE.Mesh(geometry,material),x,y,z);
}
function box(parent,size,material,x=0,y=0,z=0,radius=.03){
 const geometry=radius?new RoundedBoxGeometry(...size,1,radius):new THREE.BoxGeometry(...size);
 return mesh(parent,geometry,material,x,y,z);
}
function polyLoop(points){
 return points.map(([x,y])=>new THREE.Vector2(x,y));
}
function plate(parent,points,depth,finish,x=0,y=0,z=0,hole=null,bevel=.042){
 const outline=new THREE.Shape(polyLoop(points));outline.closePath();
 if(hole){
  const path=new THREE.Path(polyLoop(hole));path.closePath();outline.holes.push(path);
 }
 const geometry=new THREE.ExtrudeGeometry(outline,{depth,bevelSize:bevel,bevelThickness:bevel,
  bevelSegments:2,bevelEnabled:bevel>0,curveSegments:1});
 return mesh(parent,geometry.translate(0,0,-depth/2),finish,x,y,z);
}
function circlePoints(count,radius,angle=0){
 return Array.from({length:count},(_,i)=>{
  const a=angle+i/count*turn;return [Math.cos(a)*radius,Math.sin(a)*radius];
 });
}
function disc(parent,rad,depth,finish,x=0,y=0,z=0,count=24){
 const shape=mesh(parent,new THREE.CylinderGeometry(rad,rad,depth,count),finish,x,y,z);
 shape.rotation.x=pi/2;return shape;
}
function horn(parent,side,finish){
 const center=new THREE.CatmullRomCurve3([v(.34*side,.11,0),v(.51*side,.25,.025),
  v(.67*side,.39,.11),v(.74*side,.62,.12)]);
 const positions=[],faces=[],sides=10,steps=10;
 for(let j=0;j<=steps;j++){
  const t=j/steps,p=center.getPoint(t),along=center.getTangent(t).normalize();
  const a=v().crossVectors(along,v(0,0,1)).normalize(),b=v().crossVectors(along,a).normalize();
  const radius=.155*(1-t)**.71+.004;
  for(let i=0;i<sides;i++){
   const angle=i/sides*turn;
   positions.push(...p.clone().addScaledVector(a,radius*Math.cos(angle)).addScaledVector(b,radius*.85*Math.sin(angle)).toArray());
   if(j){
    const before=(j-1)*sides+i,after=(j-1)*sides+(i+1)%sides;
    faces.push(before,after,before+sides,after,after+sides,before+sides);
   }
  }
 }
 const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setIndex(faces);geometry.computeVertexNormals();
 return mesh(parent,geometry,finish);
}
function badge(parent,gear,style,key=false){
 const {frame,trim,bright,iris,edge,dark}=style;
 if(gear){
  const c=8,teeth=Array.from({length:c*4},(_,i)=>{
   const r=i%4===0||i%4===3?.54:.67,a=turn*i/(c*4)-pi/32;
   return [Math.sin(a)*r,Math.cos(a)*r];
  });
  const mask=[[-.18,.52],[0,.45],[.18,.52],[.29,.35],[.51,.31],[.46,.069],[.59,-.11],
   [.42,-.24],[.37,-.47],[.14,-.51],[0,-.65],[-.14,-.51],[-.37,-.47],[-.42,-.24],
   [-.59,-.11],[-.46,.069],[-.51,.31],[-.29,.35]];
  plate(parent,teeth,.105,dark,0,0,-.01,null,.035);
  plate(parent,teeth.map(([x,y])=>[x*.91,y*.91]),.130,trim,0,0,.056,null,.022);
  plate(parent,mask,.14,dark,0,0,.12,null,.033);
  plate(parent,mask.map(([x,y])=>[x*.87,y*.87]),.145,frame,0,0,.22,null,.025);
  plate(parent,[[0,.410],[.16,.461],[.26,.30],[.44,.27],[.405,.06],[.508,-.091],
   [.363,-.205],[.322,-.412],[.124,-.447],[0,-.568]],.02,edge,0,0,.297,null,.008);
  for(const side of [-1,1]){
   disc(parent,.159,.055,dark,side*.203,.069,.321,22);
   disc(parent,.122,.058,iris,side*.203,.069,.344,22);
   disc(parent,.066,.045,bright,side*.203,.069,.371,18);
  }
  return;
 }
 const face=[[-.54,.08],[-.46,.29],[0,.43],[.46,.29],[.54,.08],[.48,-.30],[.30,-.45],[0,-.51],[-.30,-.45],[-.48,-.30]];
 plate(parent,face,.17,dark);
 plate(parent,face.map(([x,y])=>[x*.95,y*.93]),.14,edge,0,-.007,.12);
 plate(parent,[[-.478,.15],[-.43,.295],[0,.395],[.43,.295],[.478,.15],[.23,-.02],[0,-.06],[-.23,-.02]],.107,frame,0,0,.23);
 for(const side of [-1,1]){
  horn(parent,side,frame);
  horn(parent,side,dark).scale.set(1.09,1.06,.87);
  const eye=[[-.433,.087],[-.14,-.059],[-.10,-.16],[-.214,-.208],[-.365,-.135],[-.448,-.019]]
   .map(([x,y])=>[x*side,y]);
  plate(parent,eye,.082,dark,0,0,.24,null,.021);
  plate(parent,eye.map(([x,y])=>[(x+side*.27)*.79-side*.27,(y+.061)*.72-.061]),.079,iris,0,.004,.295,null,.017);
 }
 plate(parent,[[-.424,-.225],[-.218,-.230],[0,-.255],[.218,-.230],[.424,-.225],[.27,-.363],[0,-.405],[-.27,-.363]],
  .068,dark,0,0,.216,null,.025);
 for(let i=-2;i<=2;i++){
  const x=.135*i;
  plate(parent,[[x-.065,-.241],[x+.055,-.249],[x-.009,-.347]],.042,bright,0,0,.261,null,.014);
 }
 if(!key)box(parent,[.27,.052,.036],trim,0,-.397,.24,.013);
}

function demonKey(parent,style){
 const {frame,edge,bright,iris,dark}=style;
 const key=group(parent),head=group(key);
 head.scale.setScalar(.47);
 badge(head,false,{frame,edge,bright,iris,dark},true);
 const shaft=[[.13,.104],[.93,.104],[.93,-.172],[.804,-.172],[.804,-.049],
  [.683,-.049],[.683,-.171],[.521,-.171],[.521,-.053],[.13,-.053]];
 plate(key,shaft,.179,dark,0,0,-.031,null,.025);
 plate(key,shaft,.136,frame,0,0,.018,null,.013);
 box(key,[.682,.029,.028],bright,.551,.092,.085,.009);
 box(key,[.404,.030,.028],edge,.325,-.041,.093,.009);
 return key;
}
function makeRoom(parent,colors,cave,hatch){
 const room=group(parent),stone=flatMaterial(cave?'#241f34':'#233954',{roughness:.74}),base=flatMaterial(cave?'#120e1d':'#152233');
 if(hatch){
  const disk=new THREE.Shape(),radius=Math.max(3.29,Math.hypot(hatch.width,hatch.depth)+.18);
  for(let i=0;i<24;i++){
   const a=i*turn/24,x=radius*Math.cos(a),y=radius*Math.sin(a);
   if(i===0)disk.moveTo(x,y);else disk.lineTo(x,y);
  }
  disk.closePath();
  const cutout=new THREE.Path(),w=hatch.width,d=hatch.depth;
  cutout.moveTo(-w,-d);cutout.lineTo(-w,d);cutout.lineTo(w,d);cutout.lineTo(w,-d);cutout.closePath();
  disk.holes.push(cutout);
  const rim=mesh(room,new THREE.ExtrudeGeometry(disk,{depth:.47,bevelEnabled:false}),stone,0,-.51,0);
  rim.rotation.x=-pi/2;rim.receiveShadow=true;
  hatch.hinges=[-1,1].map(side=>{
   const hinge=group(room,side*w,-.091,0);
   const gate=box(hinge,[w-.024,.10,2*d-.036],stone,-side*w/2,0,0,.015);
   gate.castShadow=true;gate.receiveShadow=true;
   for(const z of [-d+.21,d-.21])box(hinge,[w-.10,.022,.074],base,-side*w/2,.058,z,.01);
   return hinge;
  });
 }else{
  const step=mesh(room,new THREE.CylinderGeometry(3.18,3.28,.36,12),stone,0,-.221,0);
  step.receiveShadow=true;
  mesh(room,new THREE.CylinderGeometry(3.32,3.37,.20,12),base,0,-.44,0);
 }
 const inlay=flatMaterial(cave?'#9e73d4':colors.plate,{emissive:cave?'#8251f7':colors.radiance,emissiveIntensity:cave?.62:.19,roughness:.38});
 for(const rad of hatch?[]:[2.48,2.68]){
  const line=mesh(room,new THREE.TorusGeometry(rad,.014,5,80),inlay,0,-.038,0);
  line.rotation.x=pi/2;
 }
 for(let i=0;i<24;i++){
  const a=i/24*turn;
  if(hatch&&Math.abs(2.84*Math.sin(a))<hatch.width+.13&&Math.abs(2.84*Math.cos(a))<hatch.depth+.13)continue;
  const mark=box(room,[.105,.026,.212],inlay,2.84*Math.sin(a),-.037,2.84*Math.cos(a),0);
  mark.rotation.y=a;
  if(i%3===0){
   const gem=mesh(room,new THREE.OctahedronGeometry(.089),inlay,2.83*Math.sin(a),.026,2.83*Math.cos(a));
   gem.rotation.y=a;
  }
 }
 const tiles=new THREE.InstancedMesh(new RoundedBoxGeometry(1.14,.145,1.14,1,.037),flatMaterial('#687c95',{roughness:.88}),196);
 const o=new THREE.Object3D(),color=new THREE.Color();let count=0;
 for(let z=-7;z<7;z++)for(let x=-7;x<7;x++){
  const hash=Math.sin((x+9)*17+(z+9)*13)*.5+.5;
  const px=x*1.175+(z%2)*.16,pz=z*1.175;
  if(hatch&&Math.abs(px)<hatch.width+.58&&Math.abs(pz)<hatch.depth+.58)continue;
  o.position.set(px,-.66+.04*hash,pz);
  o.rotation.y=.017*(hash-.5);o.updateMatrix();tiles.setMatrixAt(count,o.matrix);
  color.set(cave?'#56536a':'#abbede').multiplyScalar(.54+.37*hash);
  tiles.setColorAt(count++,color);
 }
 tiles.count=count;tiles.receiveShadow=true;room.add(tiles);
 if(cave){
  const rock=flatMaterial('#252032',{flatShading:true,roughness:.93});
  for(let i=0;i<19;i++){
   const a=pi/2+(i/18)*pi, dist=5.3+(i%3)*.43;
   const x=dist*Math.sin(a),z=dist*Math.cos(a)-1.4;
   const height=2.3+(i%7)*.6;
   const pillar=mesh(room,new THREE.DodecahedronGeometry(1,0),rock,x,height/2-.65,z);
   pillar.scale.set(1.04+(i%3)*.3,height*.67,1.12);
   pillar.rotation.set(i*.37,i*.74,(i%3-1)*.13);
   const stone=mesh(room,new THREE.ConeGeometry(.31+(i%4)*.17,1.75+(i%5)*.52,5),rock,x,4.2+(i%2)*.77,z+.51);
   stone.rotation.z=pi+(i%3-1)*.21;
  }
  for(let i=0;i<8;i++){
   const a=pi/2+(i/7)*pi;
   const shard=mesh(room,new THREE.OctahedronGeometry(.22+(i%3)*.082),inlay,3.67*Math.sin(a),.09,3.67*Math.cos(a)-.35);
   shard.scale.y=2.2;shard.rotation.z=(i%3-1)*.24;
  }
 }else{
  const pillar=flatMaterial('#2b4260',{roughness:.63});
  for(const x of [-5.6,-3.8,3.8,5.6]){
   box(room,[.94,.40,.94],base,x,-.29,-4.02,.09);
   box(room,[.66,4.15,.67],pillar,x,1.9,-4.02,.06);
   box(room,[.87,.20,.83],inlay,x,3.93,-4.02,.05);
  }
  box(room,[12.4,.26,.66],pillar,0,4.26,-4.02,.05);
 }
 return room;
}
function glowPlane(parent,color,width,opacity){
 const finish=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{hue:{value:new THREE.Color(color)},power:{value:opacity}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 hue;uniform float power;varying vec2 p;void main(){float r=length((p-.5)*2.);gl_FragColor=vec4(hue,exp(-r*r*5.6)*pow(max(0.,1.-r),.65)*power);\n#include <colorspace_fragment>\n}'});
 return mesh(parent,new THREE.PlaneGeometry(width,width),finish);
}
function particles(parent,hint){
 const m=new THREE.MeshBasicMaterial({color:hint.color,transparent:true,opacity:.92});
 const materialDark=new THREE.MeshBasicMaterial({color:hint.shadow||'#9362b0',transparent:true,opacity:.88});
 const bits=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.075,0),m,120);
 const soot=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.075,0),materialDark,50);
 bits.frustumCulled=soot.frustumCulled=false;
 parent.add(bits,soot);
 const tmp=new THREE.Object3D();
 const sample=Array.from({length:120},(_,i)=>({
  angle:i*2.399963229728653+Math.sin(i*27)*.20,distance:1.15+(i*13%17)/8,height:.48+(i*39%31)/12,size:.43+(i*71%13)/15
 }));
 function draw(time,drop,turnEnd){
  const life=fraction(time,drop,drop+.86),burst=fraction(time,turnEnd,turnEnd+1.0);
  const ratio=time>=turnEnd?burst:life;
  const alive=(time>=drop&&ratio<1)?1-ratio:0;
  const count=time>=turnEnd?Math.min(120,48+hint.amount):hint.amount;
  const darkCount=hint.shadow?Math.min(Math.floor(count*.46),50):0;
  bits.count=alive>0?count:0;soot.count=alive>0?darkCount:0;
  const progress=out(ratio),lift=time>=turnEnd?1.25:.19;
  for(let i=0;i<bits.count;i++){
   const {angle,distance,height,size}=sample[i],rad=.4+distance*progress;
   tmp.position.set(Math.cos(angle)*rad,lift+height*progress*(1-ratio*.59),Math.sin(angle)*rad*.70);
   tmp.rotation.set(angle+time*3,i*time*.12,time*6);
   tmp.scale.set(size*alive,size*(1.05+progress)*alive,size*alive);
   tmp.updateMatrix();bits.setMatrixAt(i,tmp.matrix);
   if(i<darkCount){
    tmp.position.x*=-1.09;tmp.position.z*=1.17;tmp.position.y+=.23;
    tmp.scale.multiplyScalar(1.27);tmp.updateMatrix();soot.setMatrixAt(i,tmp.matrix);
   }
  }
  bits.instanceMatrix.needsUpdate=true;soot.instanceMatrix.needsUpdate=true;
 }
 return {draw};
}
function batchModels(parent){
 const byFinish=new Map();
 for(const child of parent.children){
  if(child.isGroup)batchModels(child);
  if(!child.isMesh||child.isInstancedMesh)continue;
  const stamp=child.material.id+':'+Number(child.castShadow)+Number(child.receiveShadow);
  if(!byFinish.has(stamp))byFinish.set(stamp,[]);
  byFinish.get(stamp).push(child);
 }
 for(const copies of byFinish.values()){
  if(copies.length<2)continue;
  const pieces=copies.map(part=>{
   part.updateMatrix();
   const geometry=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
   return geometry.deleteAttribute('uv').applyMatrix4(part.matrix);
  });
  const geometry=mergeGeometries(pieces);
  pieces.forEach(part=>part.dispose());
  if(!geometry)continue;
  const first=copies[0],unified=mesh(parent,geometry,first.material);
  unified.castShadow=first.castShadow;unified.receiveShadow=first.receiveShadow;
  parent.remove(...copies);
  copies.forEach(part=>part.geometry.dispose());
 }
}
function disposeScene(scene){
 const objects=new Set();
 scene.traverse(o=>{
  if(o.isInstancedMesh)o.dispose();
  if(o.geometry)objects.add(o.geometry);
  if(o.material)for(const material of Array.isArray(o.material)?o.material:[o.material]){
   objects.add(material);
   for(const texture of [material.map,material.normalMap,material.metalnessMap,material.roughnessMap]){
    if(texture)objects.add(texture);
   }
  }
  if(o.shadow)objects.add(o.shadow);
 });
 objects.forEach(item=>item.dispose());
}

export function createChestRevealWorld(canvas,tier,rarity,chestCount=1){
 const template=chestTemplates.get(tier);
 if(!template)return null;
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!context)return null;
 const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true});
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene(),rig=group(scene);
 const {colors,hint}=palettes(tier,rarity),cave=protectedChestRarity(rarity);
 const layout=chestFormation(chestCount),five=layout.length===5;
 const halfSpan=Math.max(...layout.map(({x})=>Math.abs(x)));
 const hatch=cave?{width:five?3.45:layout.length===3?2.95:layout.length===2?2.64:1.52,depth:five?2.45:1.26}:null;
 const room=makeRoom(rig,colors,cave),hall=cave?makeRoom(rig,colors,false,hatch):null;
 const caveFloor=cave?-4.4:0;
 room.position.y=caveFloor;
 const formation=layout.map(position=>{
  const model=template.clone(true),interior=[];
  if(tier!=='pro')model.traverse(part=>{
   if(part.isMesh&&part.material.name!=='Chest exterior'){
    part.scale.set(.86,1,.77);
    interior.push(part);
   }
  });
  rig.add(model);
  return {...position,rig:model,hinge:model.getObjectByName('ChestLid'),interior};
 });
 const chest=formation[0];
 canvas.dataset.chestModel='meshy-'+tier;
 canvas.dataset.chestCount=String(formation.length);
 const keyColor=new THREE.Color(chestKeyColor(tier,rarity));
 const keyParts={
  frame:flatMaterial('#bfc1c4',{metalness:.43,roughness:.29}),
  edge:flatMaterial('#777a7e',{metalness:.32,roughness:.42}),
  bright:flatMaterial('#e3e3e3',{metalness:.26,roughness:.31}),
  dark:flatMaterial('#28292b',{roughness:.65}),
  iris:new THREE.MeshBasicMaterial({color:'#949598',toneMapped:false})
 };
 const chargedKey={
  frame:keyColor,edge:rarity==='apex'?new THREE.Color('#704ecd'):keyColor.clone().multiplyScalar(.34),
  bright:rarity==='apex'?new THREE.Color('#ffec83'):keyColor.clone().lerp(new THREE.Color('#ffffff'),.48),
  iris:rarity==='apex'?new THREE.Color('#79ffea'):keyColor.clone().lerp(new THREE.Color('#ffffff'),.24)
 };
 const keyFinishes=Object.entries(chargedKey).map(([part,target])=>({finish:keyParts[part],gray:keyParts[part].color.clone(),target}));
 const key=demonKey(chest.rig,keyParts),flecks=particles(group(rig,0,caveFloor,0),hint);
 batchModels(key);batchModels(room);if(hall)batchModels(hall);
 const bloom=glowPlane(rig,hint.color,5,0),keyGlow=glowPlane(rig,keyColor,1.4,0);
 const under=glowPlane(rig,hint.color,7.1,.25);
 under.position.y=-.023;under.rotation.x=-pi/2;
 const sky=scene.fog=new THREE.Fog(cave?'#0a0912':colors.room,11,24);
 const hemi=new THREE.HemisphereLight(cave?'#bfbeff':'#d5e9ff','#453346',2.28);
 const front=place(scene,new THREE.DirectionalLight('#fff1dc',2.65),-3.8,7,6);
 front.castShadow=true;
 Object.assign(front.shadow.camera,{left:-3.9,right:3.9,bottom:-3.9,top:3.9,near:.65,far:16});
 front.shadow.mapSize.set(768,768);front.shadow.bias=-.00013;front.shadow.normalBias=.014;
 const rim=place(scene,new THREE.PointLight(cave?'#875ffa':colors.radiance,19,13,1.6),2.5,3.1,-2.85);
 const rays=rarity==='divine'||rarity==='apex'?Array.from({length:6},(_,i)=>{
  const beam=glowPlane(scene,i%3===1&&rarity==='apex'?'#ac6bff':'#ffe078',2.4,0);
  beam.position.set((i-2.5)*.99,2.8,-1.4-((i+2)%4)*.31);
  beam.rotation.z=(i-2.5)*-.24;beam.scale.set(.41,4.2,1);
  return beam;
 }):[];
 const flood=place(rig,new THREE.PointLight(hint.color,2.5,10,1.7),0,1.15,.28);
 scene.add(hemi);
 const view=new THREE.PerspectiveCamera(tier==='pro'?39:33,1,.06,42);
 const halfFovTan=Math.tan(view.fov*pi/360);
 const chestHalfWidth=tier==='pro'?1.86:1.64;
 const focus=v(),bow=v(),spinAxis=v(1,0,0),bearing=new THREE.Euler(0,0,0,'YXZ'),spin=new THREE.Quaternion();
 const keyTip=v(.925,0,0),rotatedTip=v();
 const projectedMouth=v();
 const cardOrigins=[];
 let width=0,height=0,pixelRatio=0,disposed=false;
 function draw(ms,timePlan,phase){
  if(disposed||context.isContextLost())return false;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return false;
  const ratio=Math.min(devicePixelRatio||1,1.40,Math.sqrt(1_950_000/(w*h)));
  if(width!==w||height!==h||pixelRatio!==ratio){
   width=w;height=h;view.aspect=w/h;view.updateProjectionMatrix();
   pixelRatio=ratio;renderer.setPixelRatio(ratio);
   renderer.setSize(w,h,false);
  }
  const t=ms/1000,{descent,landing,keyStart,openStart,open}=timePlan;
  const {fall,bump,impact,secondImpact,lid}=chestDropMotion(t,timePlan);
  const {flight,arc,seat,turn:keyTurn,color:charge,withdraw,opacity}=chestKeyMotion(t,timePlan);
  const p=Math.min(1,lid);
  const base=t-descent;
  const {opening,depth,follow}=chestTrapdoorMotion(t,timePlan);
  const descend=cave?depth:1;
  const drop=(1-fall**2)*4,recoil=bump*.30;
  if(hatch)hatch.hinges.forEach((hinge,i)=>hinge.rotation.z=(i?1:-1)*opening*pi*.50);
  const shakeStart=fraction(t,landing,keyStart),shaking=(1-shakeStart)*Math.sin(shakeStart*pi)*hint.power;
  const baseY=cave?.044+(caveFloor-.085)*depth+recoil:-.040+drop+recoil;
  const spread=Math.max(five?.88:.61,Math.min(1,view.aspect));
  for(const {rig:caseRig,hinge,x,z,size,interior} of formation){
   caseRig.position.set(x*spread+shaking*.115*Math.cos(t*34),baseY,z);
   const airborne=cave?Math.sin(pi*depth)*.40:1-fall;
   caseRig.rotation.set(airborne*.24*Math.sin(base*5)+bump*.038,-.32+x*.16-airborne*.42+shaking*.058*Math.sin(t*31),
    (shaking*.065*Math.cos(t*35)+bump*.048));
   caseRig.scale.set(size,size*(1-impact*.055-secondImpact*.021),size);
   hinge.rotation.x=-1.43*lid-impact*.027-secondImpact*.016;
   for(const surface of interior)surface.visible=lid>.008;
  }
  key.visible=opacity>.001;
  const approach=1-flight;
  bearing.set(0,-.37*approach+pi/2*flight-.68*withdraw,.31*approach-.35*arc+.14*withdraw,'YXZ');
  spin.setFromAxisAngle(spinAxis,-.36*approach+.38*arc-1.46*keyTurn+.63*withdraw);
  key.quaternion.setFromEuler(bearing).multiply(spin);
  key.scale.setScalar(.84+.16*opacity);
  // Move the tip to the socket and rotate around it while the key is seated.
  key.position.set(approach*2.96-arc*.31+withdraw*1.15,(tier==='pro'?1.18:.995)+approach*1.80+arc*.72+withdraw*.83,
   (tier==='pro'?.97:.91)+(1-seat)*.38+approach*1.62+arc*.41+withdraw*1.68);
  key.position.sub(rotatedTip.copy(keyTip).multiplyScalar(key.scale.x).applyQuaternion(key.quaternion));
  if(key.visible)for(const {finish,gray,target} of keyFinishes)finish.color.copy(gray).lerp(target,charge);
  const cameraWide=Math.min(1,view.aspect)/.9;
  const minimumDistance=chestCount>1?(halfSpan*spread+1.38)/(halfFovTan*Math.max(.28,view.aspect)):0;
  const chestFit=chestHalfWidth/(halfFovTan*view.aspect)+1.05;
  const distance=Math.max(8.1+Math.max(0,1-cameraWide)*4.35,minimumDistance,chestFit);
  const gallery=phase==='cards'?1:phase==='dealing'?smooth(fraction(t,open,open+.65)):0;
  rig.position.y=-caveFloor*follow;
  room.visible=!cave||depth>.17;
  if(hall)hall.visible=follow<.67;
  const falling=cave?.51*Math.sin(pi*descend):0;
  view.position.set(.76+approach*.42,3.38+(five?1.4:0)-falling+gallery*.7-(impact+.50*secondImpact)*.047,distance+gallery*1.30);
  focus.set(0,1.18-(.14*gallery),0);view.lookAt(focus);
  chest.rig.localToWorld(bow.copy(key.position));
  keyGlow.position.copy(rig.worldToLocal(bow));
  keyGlow.quaternion.copy(view.quaternion);
  keyGlow.material.uniforms.power.value=opacity*charge*(.39+hint.power*.34);
  bloom.position.set(0,caveFloor+1.17+.54*p,.48);bloom.quaternion.copy(view.quaternion);
  bloom.material.uniforms.power.value=(p*.87+shaking*.37)*(.70+hint.power*.15)*(1-.37*gallery);
  under.position.y=caveFloor-.023;
  flood.position.y=caveFloor+1.15;
  flood.intensity=1.8+p*18+shaking*7;
  under.material.uniforms.power.value=.19+shaking*.63+p*.45;
  hemi.intensity=cave?1.29-descend*.28+smooth(descend)*.48:2.17;
  front.intensity=cave?2.03-.96*Math.sin(pi*descend):2.65;
  sky.near=11-2*gallery+Math.max(0,distance-9);
  sky.far=24+Math.max(0,distance-9);
  rim.intensity=cave?13+descend*6:19;
  rays.forEach((beam,i)=>{
   beam.material.uniforms.power.value=(shaking+.36*charge+p*1.12)*(.22+.09*Math.cos(i*1.5+t*2.4));
  });
  flecks.draw(t,landing,openStart);
  renderer.render(scene,view);
  if(p>.8)formation.forEach(({rig:caseRig},i)=>{
   caseRig.localToWorld(projectedMouth.set(0,1.13,.36)).project(view);
   cardOrigins[i]={x:(projectedMouth.x+1)/2,y:(1-projectedMouth.y)/2};
  });
  return true;
 }
 return {draw,getCardOrigin:(index=0)=>cardOrigins[index%formation.length],dispose(){
  if(disposed)return;
  disposed=true;delete canvas.dataset.chestModel;disposeScene(scene);renderer.dispose();
  if(!context.isContextLost())renderer.forceContextLoss();
 }};
}
