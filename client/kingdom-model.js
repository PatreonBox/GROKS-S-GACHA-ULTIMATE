import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {kingdomForest} from '../web/kingdom-forest.js';
import {towerPlot} from '../web/kingdom-rules.js';
import {houseGeometry} from '../web/kingdom-house-layout.js';
import {batchStaticParts} from './building-geometry.js';

const vertex=(x,y,z)=>new THREE.Vector3(x,y,z);
const material=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...options});
const tau=2*Math.PI;

function randomFor(seed){
 let state=seed>>>0;
 return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}
function meshAt(group,geometry,finish,x,y,z,shadow=true){
 const mesh=new THREE.Mesh(geometry,finish);
 mesh.position.set(x,y,z);
 mesh.castShadow=shadow;mesh.receiveShadow=true;
 group.add(mesh);
 return mesh;
}
function cylinder(group,top,bottom,height,finish,x,y,z,sides=8){
 const mesh=meshAt(group,new THREE.CylinderGeometry(top,bottom,height,sides),finish,x,y,z);
 mesh.rotation.y=Math.PI/sides;
 return mesh;
}

export function makeSky(){
 const finish=new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{
   zenith:{value:new THREE.Color('#287bcc')},horizon:{value:new THREE.Color('#c7eaf1')},
   cloudTint:{value:new THREE.Color('#f9fbef')},sunDirection:{value:vertex(-.65,.43,.52).normalize()},
   nightZenith:{value:new THREE.Color('#0d153d')},nightHorizon:{value:new THREE.Color('#405d8a')},
   duskTint:{value:new THREE.Color('#f7b283')},moonDirection:{value:vertex(-.48,.26,-.83).normalize()},
   daylight:{value:1}
  },
  vertexShader:`
   varying vec3 direction;
   void main(){
    direction=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 direction;
   uniform vec3 zenith,horizon,cloudTint,sunDirection;
   uniform vec3 nightZenith,nightHorizon,duskTint,moonDirection;
   uniform float daylight;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
    vec3 ray=normalize(direction);
    float h=max(0.,ray.y);
    float blend=pow(clamp(h/.40,0.,1.),.52);
    float dusk=4.*daylight*(1.-daylight);
    vec3 low=mix(nightHorizon,horizon,daylight);
    vec3 color=mix(mix(low,duskTint,.33*dusk),mix(nightZenith,zenith,daylight),blend);
    float sun=max(0.,dot(ray,sunDirection));
    color=mix(color,cloudTint,daylight*(.24*pow(sun,18.)+.68*smoothstep(.9983,.9997,sun)));
    float moon=max(0.,dot(ray,moonDirection));
    float shadow=smoothstep(.99925,.99939,dot(ray,normalize(moonDirection+vec3(.013,.006,-.004))));
    float crescent=smoothstep(.99925,.99939,moon)*(1.-shadow);
    color+=vec3(.48,.64,1.)*(1.-daylight)*(.10*pow(moon,112.)+.9*crescent);
    vec2 field=vec2(atan(ray.z,ray.x)*44.,ray.y*99.);
    float star=hash(floor(field));
    float point=1.-smoothstep(.03,.15,length(fract(field)-vec2(star,hash(floor(field)+8.))));
    color+=vec3(.58,.74,1.)*point*step(.91,star)*smoothstep(.035,.24,h)*pow(1.-daylight,3.);
    vec2 p=ray.xz/max(.085,h)*vec2(1.1,.78)+vec2(3.9,19.8);
    float cloud=noise(p)*.59+noise(p*2.05)*.26+noise(p*4.15)*.11+noise(p*8.4)*.04;
    float wisps=smoothstep(.42,.68,cloud)*smoothstep(.015,.125,h);
    color=mix(color,mix(vec3(.022,.042,.096),cloudTint,daylight),wisps*(.25+.69*daylight));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const sky=new THREE.Mesh(new THREE.SphereGeometry(155,28,16),finish);
 sky.renderOrder=-10;sky.frustumCulled=false;
 return sky;
}

export function groundHeight(x,z){
 const edge=THREE.MathUtils.smoothstep(Math.hypot(x,z),8,30);
 return (.72*Math.sin(x*.19)+.59*Math.cos(z*.22)+.36*Math.sin((x+z)*.33))*edge;
}
function grainMap(width,height,draw){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 draw(canvas.getContext('2d'),width,height);
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 return texture;
}

function makeGround(loader,bounds,software){
 const texture=loader.load('/assets/kingdom/grass.webp');
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.MirroredRepeatWrapping;
 texture.repeat.set(17,28);texture.anisotropy=8;
 const geometry=new THREE.PlaneGeometry(174,174,software?32:128,software?32:128);
 geometry.rotateX(-Math.PI/2);
 const positions=geometry.getAttribute('position'),colors=new Float32Array(positions.count*3);
 const a=new THREE.Color(software?'#7b9b54':'#d8e8ae'),b=new THREE.Color(software?'#688647':'#b9cf82'),mix=new THREE.Color();
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i);
  positions.setY(i,groundHeight(x,z));
  const blend=.5+.23*Math.sin(z*.47+x*.32)+.18*Math.sin(x*.24-z*.53);
  const edgeDistance=Math.min(x-bounds.left,bounds.right-x,z-bounds.back,bounds.front-z);
  const owned=THREE.MathUtils.smoothstep(edgeDistance,-1.2,.85);
  mix.copy(a).lerp(b,blend).multiplyScalar(.82+.18*owned).toArray(colors,i*3);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const ground=new THREE.Mesh(geometry,material('#ffffff',{map:texture,vertexColors:true}));
 ground.receiveShadow=true;
 return ground;
}

export function makeKingdomTrail(){
 const texture=grainMap(128,128,(ctx,w,h)=>{
  ctx.fillStyle='#a2966d';ctx.fillRect(0,0,w,h);
  const random=randomFor(842);
  for(let i=0;i<2350;i++){
   ctx.fillStyle=random()>.45?'#63513838':'#f5dbb146';
   ctx.fillRect(random()*w,random()*h,.5+random()*4,.5+random()*2);
  }
 });
 texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
 const finish=material('#ffffff',{map:texture,vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false});
 finish.userData.cpuColor=new THREE.Color('#c6b88e');
 const mesh=new THREE.Mesh(new THREE.BufferGeometry(),finish);
 mesh.receiveShadow=true;
 function render(legs,preview=false){
  const lanes=[-1,-.65,0,.65,1],positions=[],uv=[],colors=[],indices=[];
  for(const {points,closed} of legs){
   const polyline=closed?[...points,points[0]]:points;
   const samples=[{...polyline[0],distance:0}];
   let length=0;
   for(let i=1;i<polyline.length;i++){
    const a=polyline[i-1],b=polyline[i],span=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(1,Math.ceil(span/.19));
    for(let j=1;j<=steps;j++){
     const t=j/steps;
     samples.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,distance:length+span*t});
    }
    length+=span;
   }
   for(const [i,{x,z,distance}] of samples.entries()){
    const previous=samples[i-1]??(closed?samples.at(-2):samples[i]);
    const next=samples[i+1]??(closed?samples[1]:samples[i]);
    let dx=next.x-previous.x,dz=next.z-previous.z;
    if(Math.hypot(dx,dz)<.001){dx=x-previous.x;dz=z-previous.z;}
    const span=Math.max(.001,Math.hypot(dx,dz)),taper=closed?1:THREE.MathUtils.smoothstep(Math.min(distance,length-distance),-.23,.34);
    const width=(.51+.045*Math.sin(distance*2.2))*taper;
    const first=positions.length/3;
    for(const lane of lanes){
     const px=x+dz/span*lane*width,pz=z-dx/span*lane*width;
     positions.push(px,groundHeight(px,pz)+(preview?.045:.023),pz);
     uv.push((lane+1)*.5,distance*.44);
     colors.push(1,1,1,Math.abs(lane)===1?0:.91*taper);
    }
    if(i>0)for(let j=0;j<lanes.length-1;j++){
     const b=first+j,a=b-lanes.length;
     indices.push(a,b,a+1,a+1,b,b+1);
    }
   }
  }
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  mesh.geometry.dispose();mesh.geometry=geometry;mesh.visible=Boolean(indices.length);
  finish.color.set(preview?'#fff0b0':'#ffffff');
 }
 return {mesh,render};
}

function leafTexture(){
 return grainMap(128,128,(ctx,w,h)=>{
  const random=randomFor(7291);
  ctx.fillStyle='#c2d5a1';ctx.fillRect(0,0,w,h);
  for(let i=0;i<1220;i++){
   const x=random()*w,y=random()*h,r=1.3+random()*3.1;
   ctx.fillStyle=['#667a30','#9eaf58','#e1e9a9','#7c985d','#b8cc86'][i%5];
   ctx.globalAlpha=.22+random()*.36;
   ctx.beginPath();ctx.ellipse(x,y,r,r*.5,random()*tau,0,tau);ctx.fill();
  }
 });
}

function irregularCrown(){
 const geometry=new THREE.SphereGeometry(1,15,11),positions=geometry.getAttribute('position');
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  const r=1+.075*Math.sin(x*9+y*4)*Math.cos(z*7-y*3)+.073*Math.cos(x*7+y*4+z*9);
  positions.setXYZ(i,x*r,y*r,z*r);
 }
 geometry.computeVertexNormals();
 return geometry;
}

function leafSpray(){
 const vertices=[],indices=[];
 for(const [angle,x,y] of [[.73,-.21,.15],[-.65,.36,.23],[.22,.04,.42]]){
  const base=vertices.length/3;
  for(const [px,py,pz] of [[0,-.25,0],[-.16,-.025,0],[0,.27,0],[.15,.022,0],[0,.015,.047]]){
   vertices.push(x+px*Math.cos(angle)-py*Math.sin(angle),y+py*Math.cos(angle)+px*Math.sin(angle),pz);
  }
  for(let i=0;i<4;i++)indices.push(base+i,base+(i+1)%4,base+4);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);
 geometry.computeVertexNormals();
 return geometry;
}

// Keep one fixed set of instance slots per tree. Clearing a plot must never
// advance the random sequence differently for any of its neighbours.
function treeGrove(group){
 const random=randomFor(2011),matrix=new THREE.Object3D(),up=vertex(0,1,0),out=vertex(0,0,1);
 const limbParts=[],crownParts=[],leaves=[],ranges=new Map();
 const palettes=[
  ['#365b35','#597737','#9cac4e'],['#2f533b','#457a57','#85ae67'],
  ['#426b42','#649049','#abc06d'],['#304f43','#457360','#79a47b']
 ].map(list=>list.map(color=>new THREE.Color(color)));
 function limb(a,b,radius){
  const delta=b.clone().sub(a);
  matrix.position.copy(a).lerp(b,.5);
  matrix.quaternion.setFromUnitVectors(up,delta.clone().normalize());
  matrix.scale.set(radius,delta.length(),radius);matrix.updateMatrix();
  limbParts.push(matrix.matrix.clone());
 }
 const offsets=()=>[limbParts.length,crownParts.length,leaves.length];
 for(const {id,x,z,height:h,shade} of kingdomForest){
  const start=offsets();
  const earth=groundHeight(x,z),angle=random()*tau,c=Math.cos(angle),s=Math.sin(angle);
  const place=(dx,dy,dz)=>vertex(x+h*(dx*c+dz*s),earth+h*dy,z+h*(-dx*s+dz*c));
  const near=Math.hypot(x,z)<28,fork=place(.022,.34,.010),top=place(-.008,.79,-.027);
  limb(place(0,-.025,0),fork,h*.072);
  limb(fork,top,h*.043);
  if(near)for(let j=0;j<3;j++){
   const a=angle+j*tau/3;
   limb(place(0,.045,0),place(Math.cos(a)*.112,-.029,Math.sin(a)*.112),h*.028);
  }
  const palette=palettes[shade];
  const tall=shade===3;
  const crownCount=near?9:5;
  for(let j=0;j<crownCount;j++){
   const a=tau*j/(crownCount-1)+random()*.48;
   const radius=j===0?0:(.135+random()*.105)*(tall?.77:1);
   const y=j===0?.89:.61+random()*.27;
   const center=place(Math.cos(a)*radius,y,Math.sin(a)*radius);
   if(j>0)limb(fork.clone().lerp(top,.12+random()*.49),center,h*(.013+random()*.012));
   const size=h*(j===0?.195:.121+random()*.044)*(tall?.85:1),taper=.75+random()*.17;
   matrix.position.copy(center);matrix.rotation.set((random()-.5)*.27,a,(random()-.5)*.14);
   matrix.scale.set(size*(1+random()*.20),size*(tall?1.45:.82+random()*.2),size*taper);matrix.updateMatrix();
   const tint=palette[0].clone().lerp(palette[1],.31+random()*.58).multiplyScalar(.92+.16*y);
   crownParts.push([matrix.matrix.clone(),tint]);
   if(!near)continue;
   for(let k=0;k<9;k++){
    const a=k*2.4+random()*.63,e=.12+random()*1.35;
    const direction=vertex(Math.cos(a)*Math.sin(e),Math.cos(e),Math.sin(a)*Math.sin(e));
    const radiusScale=.91+random()*.18;
    matrix.position.copy(center).addScaledVector(direction,size*radiusScale);
    matrix.quaternion.setFromUnitVectors(out,direction);
    matrix.rotateZ((random()-.5)*2.8);
    matrix.scale.setScalar(size*(.28+random()*.20));matrix.updateMatrix();
    const color=palette[1].clone().lerp(palette[2],random()*.61).multiplyScalar(.84+random()*.26);
    leaves.push([matrix.matrix.clone(),color]);
   }
  }
  ranges.set(id,{start,end:offsets()});
 }
 const bark=woodGrain(918,'#8e765f','#503a28');
 bark.center.set(.5,.5);bark.rotation=Math.PI/2;
 const trunkFinish=material('#ab8a64',{map:bark,bumpMap:bark,bumpScale:.045});
 const canopyFinish=material('#ffffff',{map:leafTexture(),roughness:.96});
 const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.44,1,1,8),trunkFinish,limbParts.length);
 const crowns=new THREE.InstancedMesh(irregularCrown(),canopyFinish,crownParts.length);
 const sprouts=new THREE.InstancedMesh(leafSpray(),material('#ffffff',{side:THREE.DoubleSide}),leaves.length);
 limbParts.forEach((transform,i)=>trunks.setMatrixAt(i,transform));
 crownParts.forEach(([transform,color],i)=>{crowns.setMatrixAt(i,transform);crowns.setColorAt(i,color)});
 leaves.forEach(([transform,color],i)=>{sprouts.setMatrixAt(i,transform);sprouts.setColorAt(i,color)});
 trunks.castShadow=true;trunks.receiveShadow=true;
 crowns.castShadow=true;crowns.receiveShadow=true;
 group.add(trunks,crowns,sprouts);
 const batches=[trunks,crowns,sprouts],hidden=new THREE.Matrix4().makeScale(0,0,0);
 const original=batches.map(mesh=>mesh.instanceMatrix.array.slice());
 const fades=new Map(),masked=new Set();
 return function fadeTree(id,progress){
  const {start,end}=ranges.get(id);
  const hide=progress>0;
  if(hide!==masked.has(id)){
   if(hide)masked.add(id);else masked.delete(id);
   batches.forEach((mesh,k)=>{
    if(end[k]===start[k])return;
    const attribute=mesh.instanceMatrix;
    if(hide)for(let i=start[k];i<end[k];i++)mesh.setMatrixAt(i,hidden);
    else attribute.array.set(original[k].subarray(start[k]*16,end[k]*16),start[k]*16);
    attribute.addUpdateRange(start[k]*16,(end[k]-start[k])*16);
    attribute.needsUpdate=true;
   });
  }
  // Only the dissolving tree needs transparent materials. Keep the rest of
  // the forest opaque, batched and shadow casting, even with concurrent jobs.
  let parts=fades.get(id);
  if(progress<=0||progress>=1){
   if(parts){
    for(const mesh of parts){mesh.removeFromParent();mesh.material.dispose();mesh.dispose();}
    fades.delete(id);
   }
   return;
  }
  if(!parts){
   parts=[];
   batches.forEach((source,k)=>{
    const count=end[k]-start[k];
    if(!count)return;
    const finish=source.material.clone();
    finish.transparent=true;finish.depthWrite=false;
    const mesh=new THREE.InstancedMesh(source.geometry,finish,count);
    mesh.instanceMatrix.array.set(original[k].subarray(start[k]*16,end[k]*16));
    if(source.instanceColor)mesh.instanceColor=new THREE.InstancedBufferAttribute(
     source.instanceColor.array.slice(start[k]*3,end[k]*3),3);
    mesh.receiveShadow=source.receiveShadow;
    group.add(mesh);parts.push(mesh);
   });
   fades.set(id,parts);
  }
  for(const mesh of parts)mesh.material.opacity=1-progress;
 };
}

function vegetation(group,bounds){
 const random=randomFor(2015),matrix=new THREE.Object3D();
 const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),material('#ffffff',{flatShading:true}),39);
 for(let i=0;i<rocks.count;i++){
  const radius=5.9+random()*15,angle=random()*tau,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius,size=.10+random()*.35;
  matrix.position.set(x,groundHeight(x,z)+size*.25,z);matrix.scale.set(size,size*.65,size*.84);
  matrix.rotation.set(random()*.9,angle,.18);matrix.updateMatrix();
  rocks.setMatrixAt(i,matrix.matrix);
  rocks.setColorAt(i,new THREE.Color(i%3?'#8d8b77':'#adb2a6'));
 }
 rocks.castShadow=true;rocks.receiveShadow=true;group.add(rocks);
 const points=[],tints=[];
 const grassColors=['#739654','#6a8b4c','#90a965','#557d4a','#99ad60'].map(c=>new THREE.Color(c));
 for(let i=0;i<780;i++){
  const radius=2.8+random()*(bounds.right+5),angle=random()*tau,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
  if(Math.hypot(x+2.65,z)<1.7||Math.abs(radius-5)<.63)continue;
  const floor=groundHeight(x,z),color=grassColors[i%grassColors.length];
  for(let j=0;j<3;j++){
   const height=.06+random()*.12,shift=(random()-.5)*.20,side=(random()-.5)*.13;
   points.push(x+shift-.035,floor,z+side,x+shift+.032,floor,z+side+.027,x+shift+side*.72,floor+height,z+side-.035);
   tints.push(color.r*.46,color.g*.46,color.b*.46,color.r*.63,color.g*.63,color.b*.63,color.r,color.g,color.b);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
 const grass=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}));
 group.add(grass);
}

export function makeLandscape(loader,bounds,software=false){
 let fadeTree;
 const ground=new THREE.Group();
 const surface=makeGround(loader,bounds,software);
 ground.add(surface);
 if(software){
  surface.renderOrder=-4;
  const trunk=new THREE.CylinderGeometry(.15,.22,1,5),leaf=new THREE.IcosahedronGeometry(1,0);
  const models=new Map(),palette=['#507b50','#759256','#4d8467','#376f65'];
  for(const {id,x,z,height,shade} of kingdomForest){
   const y=groundHeight(x,z);
   const stem=meshAt(ground,trunk,material('#826745'),x,y+height*.25,z);
   const crown=meshAt(ground,leaf,material(palette[shade]),x,y+height*.69,z);
   stem.scale.y=height*.5;crown.scale.set(height*.27,height*.38,height*.25);
   models.set(id,[stem,crown]);
  }
  fadeTree=(id,progress)=>{
   for(const mesh of models.get(id)){
    mesh.visible=progress<1;
    mesh.material.transparent=progress>0;
    mesh.material.opacity=1-progress;
   }
  };
 }else{
  fadeTree=treeGrove(ground);
  vegetation(ground,bounds);
 }
 const random=randomFor(371),hills=['#6f9f99','#6e9b97','#7a9e96','#89adab'].map(color=>material(color,{flatShading:true}));
 const geometry=new THREE.IcosahedronGeometry(1,2);
 for(let i=0;i<20;i++){
  const angle=tau*i/20,radius=57+8*random();
  const hill=meshAt(ground,geometry,hills[i%hills.length],Math.cos(angle)*radius,-.9,Math.sin(angle)*radius,false);
  hill.rotation.y=angle;hill.scale.set(11+random()*9,2.7+random()*5.4,14+random()*9);
 }
 return {ground,surface,fadeTree};
}

function masonry(){
 return grainMap(512,768,(ctx,w,h)=>{
  const random=randomFor(301);
  ctx.fillStyle='#a39776';ctx.fillRect(0,0,w,h);
  const rows=16,course=h/rows,brick=64;
  for(let i=0;i<rows;i++){
   const y=i*course;
   for(let j=-1;j<=8;j++){
    const x=j*brick+(i%2)*brick/2,light=68+random()*16;
    ctx.fillStyle='hsl('+Math.round(36+random()*10)+' 21% '+light+'%)';
    ctx.fillRect(x+1,y+1,brick-2,course-2);
    ctx.fillStyle='#fff7d561';ctx.fillRect(x+2,y+2,brick-4,1.3);
    ctx.fillStyle='#5b50392b';ctx.fillRect(x+3,y+course-4,brick-6,2);
   }
  }
  for(let i=0;i<7000;i++){
   const x=random()*w,y=random()*h;
   ctx.fillStyle=random()>.56?'#f6eaca2c':'#564b3233';ctx.fillRect(x,y,1+random()*3,1+random());
  }
 });
}

function roofTiles(){
 return grainMap(512,512,(ctx,w,h)=>{
  const random=randomFor(278);
  ctx.fillStyle='#1c6d75';ctx.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){
   const y=i*h/12;
   for(let j=-1;j<25;j++){
    const x=j*w/24+(i%2)*w/48;
    ctx.fillStyle='hsl('+Math.round(183+random()*12)+' 48% '+Math.round(35+random()*19)+'%)';
    ctx.fillRect(x+1,y+1,w/24-1.5,h/12-2);
    ctx.fillStyle='#baf3e555';ctx.fillRect(x+2,y+2,w/24-4,1.2);
   }
  }
 });
}
function arch(width,height,depth){
 const shape=new THREE.Shape(),radius=width/2,spring=height-radius;
 shape.moveTo(-radius,0);shape.lineTo(radius,0);shape.lineTo(radius,spring);
 shape.absarc(0,spring,radius,0,Math.PI,false);shape.lineTo(-radius,0);
 return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.022,bevelThickness:.022,bevelSegments:1,curveSegments:10});
}

function opening(group,stone,wood,iron,light,width,height,y,z,isDoor=false){
 const cluster=new THREE.Group();
 cluster.position.set(0,y,z);
 group.add(cluster);
 meshAt(cluster,arch(width+.22,height+.14,.075),stone,0,-.035,0);
 meshAt(cluster,arch(width+.045,height+.02,.066),iron,0,.01,.046);
 meshAt(cluster,arch(width,height,.047),isDoor?wood:light,0,.012,.092);
 if(isDoor){
  const plank=new THREE.BoxGeometry(.016,1,.019),strap=new THREE.BoxGeometry(width*.96,.066,.035);
  for(const step of [-2,-1,0,1,2]){
   const x=step*width*.16,maxY=height-width/2+Math.sqrt((width/2)**2-x*x)-.035;
   meshAt(cluster,plank,iron,x,maxY/2,.163,false).scale.y=maxY;
  }
  for(const y of [.35,.83])meshAt(cluster,strap,iron,0,y,.171,false);
  meshAt(cluster,new THREE.SphereGeometry(.052,9,6),light,width*.27,.7,.201,false);
 }else{
  meshAt(cluster,new THREE.BoxGeometry(.039,height*.91,.034),iron,0,height*.49,.163,false);
  meshAt(cluster,new THREE.BoxGeometry(width*.97,.039,.034),iron,0,height*.39,.163,false);
 }
 return cluster;
}

const towerPennants=['#7ce5d9','#eeb852','#f17e57','#bb81eb','#ffe398'];

export function applyTowerLevel(tower,level){
 const tier=THREE.MathUtils.clamp(Math.trunc(level)||1,1,towerPennants.length);
 if(tower.userData.towerLevel===tier)return;
 tower.scale.y=1+(tier-1)*.115;
 tower.getObjectByName('tower-upgraded-trim').visible=tier>=2;
 for(const part of tower.children){
  if(part.userData.minimumTowerLevel)part.visible=tier>=part.userData.minimumTowerLevel;
 }
 tower.getObjectByName('pennant').material.color.set(towerPennants[tier-1]);
 tower.userData.towerLevel=tier;
}

export function makeTower(level=1){
 const tower=new THREE.Group();
 tower.position.set(towerPlot.x,0,towerPlot.z);
 const stone=material('#f3ecda',{map:masonry(),roughness:1}),trim=material('#d8c79d'),
  base=material('#8e8b82'),pine=material('#a36c3b'),iron=material('#493f3a',{metalness:.25}),
  gold=material('#e8be58',{metalness:.37,roughness:.39}),
  glow=material('#ffe0a0',{emissive:'#ff983a',emissiveIntensity:.34}),
  teal=material('#20717b'),tile=material('#9ce7e3',{map:roofTiles(),roughness:.74,metalness:.05});
 cylinder(tower,1.41,1.50,.24,base,0,.12,0);
 cylinder(tower,1.34,1.43,.18,trim,0,.32,0);
 cylinder(tower,1.21,1.31,.18,base,0,.49,0);
 cylinder(tower,1.00,1.22,4.16,stone,0,2.63,0);
 cylinder(tower,1.17,1.12,.16,trim,0,4.60,0);
 cylinder(tower,1.26,1.15,.14,base,0,4.75,0);
 const roofLine=[[1.49,0],[1.48,.081],[1.35,.13],[1.30,.41],[1.14,.47],[1.10,.69],[.91,.75],[.87,.99],[.67,1.05],[.61,1.30],[.46,1.35],[.40,1.58],[.25,1.64],[.18,1.78],[0,1.98]];
 const roof=meshAt(tower,new THREE.LatheGeometry(roofLine.map(([r,y])=>new THREE.Vector2(r,y)),8),tile,0,4.79,0);
 roof.rotation.y=Math.PI/8;
 cylinder(tower,1.45,1.49,.075,teal,0,4.81,0);
 cylinder(tower,.055,.071,.22,gold,0,6.72,0,9);
 meshAt(tower,new THREE.SphereGeometry(.095,9,8),gold,0,6.82,0);
 cylinder(tower,.025,.034,.52,iron,0,7.06,0,8);
 const pennant=new THREE.BufferGeometry();
 pennant.setAttribute('position',new THREE.Float32BufferAttribute([0,7.30,0,.62,7.22,.03,.42,7.12,.11,.02,7.03,0],3));
 pennant.setIndex([0,1,2,0,2,3]);pennant.computeVertexNormals();
 meshAt(tower,pennant,material('#7ce5d9',{side:THREE.DoubleSide,flatShading:true}),0,0,0).name='pennant';
 opening(tower,trim,pine,iron,glow,.86,1.28,.57,1.10,true);
 for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
  const wall=new THREE.Group();
  wall.rotation.y=angle;tower.add(wall);
  opening(wall,trim,pine,iron,glow,.32,.67,3.41,.985);
 }
 for(const x of [-.67,.67]){
  meshAt(tower,new THREE.BoxGeometry(.13,.28,.12),iron,x,1.49,1.08);
  meshAt(tower,new THREE.BoxGeometry(.13,.18,.13),glow,x,1.5,1.16);
  const shade=meshAt(tower,new THREE.ConeGeometry(.11,.11,4),iron,x,1.63,1.16);
  shade.rotation.y=Math.PI/4;
 }
 const crest=new THREE.Group();
 crest.name='tower-upgraded-trim';crest.visible=false;tower.add(crest);
 for(const y of [2.22,4.41])cylinder(crest,1.17,1.17,.105,gold,0,y,0);
 for(const side of [-1,1]){
  const banner=meshAt(crest,new THREE.BoxGeometry(.35,.85,.035),teal,side*.58,3.10,.95);
  banner.rotation.y=side*.44;
  meshAt(banner,new THREE.OctahedronGeometry(.10),gold,0,.17,.05,false).scale.set(1,1.3,.28);
 }
 function addition(tier,name){
  const group=new THREE.Group();
  group.userData.minimumTowerLevel=tier;group.name=name;tower.add(group);
  return group;
 }
 const lookout=addition(3,'watch-balcony');
 cylinder(lookout,1.42,1.15,.21,base,0,4.14,0);
 cylinder(lookout,1.45,1.44,.10,trim,0,4.28,0);
 for(let i=0;i<12;i++){
  const angle=tau*i/12;
  const merlon=meshAt(lookout,new THREE.BoxGeometry(.28,.21,.18),stone,
   Math.sin(angle)*1.31,4.42,Math.cos(angle)*1.31);
  merlon.rotation.y=angle;
 }
 const turrets=addition(4,'flanking-turrets');
 const slate=material('#495a8c',{map:roofTiles(),roughness:.75}),plum=material('#60457c');
 for(const side of [-1,1]){
  const x=1.13*side,z=.44;
  cylinder(turrets,.41,.16,.68,base,x,1.70,z);
  cylinder(turrets,.39,.42,1.91,stone,x,2.91,z);
  cylinder(turrets,.46,.40,.16,trim,x,3.90,z);
  cylinder(turrets,.49,.48,.09,gold,x,4.01,z);
  meshAt(turrets,new THREE.ConeGeometry(.52,1.07,8),slate,x,4.56,z).rotation.y=Math.PI/8;
  cylinder(turrets,.08,.045,.18,gold,x,5.11,z);
  meshAt(turrets,new THREE.OctahedronGeometry(.10),gold,x,5.25,z);
  const turretFront=new THREE.Group();turretFront.position.set(x,0,z);turrets.add(turretFront);
  opening(turretFront,trim,pine,iron,glow,.19,.48,2.95,.36);
  meshAt(turrets,new THREE.BoxGeometry(.18,.38,.036),plum,x,2.38,z+.39);
  meshAt(turrets,new THREE.OctahedronGeometry(.064),gold,x,2.43,z+.415).scale.z=.29;
 }
 cylinder(turrets,1.42,1.28,.085,gold,0,4.65,0);
 const coat=meshAt(turrets,new THREE.BoxGeometry(.68,.57,.07),plum,0,2.69,1.15);
 meshAt(coat,new THREE.OctahedronGeometry(.17),gold,0,.014,.059).scale.set(1,.95,.24);
 for(const side of [-1,1])meshAt(coat,new THREE.BoxGeometry(.054,.56,.049),gold,side*.318,0,.042);

 const crown=addition(5,'lantern-crown');
 const lapis=material('#25306a',{metalness:.3}),crystal=material('#70f6ff',{emissive:'#0fbfff',emissiveIntensity:.73,flatShading:true});
 // The Level 5 observatory sits above the existing stone corbels.
 cylinder(crown,1.36,1.46,.14,lapis,0,4.87,0,16);
 for(const y of [4.79,4.95])cylinder(crown,1.48,1.48,.044,gold,0,y,0,16);
 for(let i=0;i<8;i++){
  const angle=tau*i/8;
  const crest=new THREE.Group();crest.rotation.y=angle;crown.add(crest);
  meshAt(crest,new THREE.OctahedronGeometry(.155),gold,0,4.9,1.46).scale.set(1,1.5,.5);
  meshAt(crest,new THREE.OctahedronGeometry(.099),crystal,0,4.9,1.505).scale.set(1,1.5,.52);
 }
 // A brass armillary dial on the gate, with separate hands and hour markers.
 cylinder(crown,.512,.512,.12,gold,0,3.48,1.1,24).rotation.x=Math.PI/2;
 cylinder(crown,.439,.439,.13,lapis,0,3.48,1.115,24).rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){
  const a=tau*i/12;
  meshAt(crown,new THREE.BoxGeometry(.05,i%3?.07:.14,.033),i%3?gold:crystal,Math.sin(a)*.35,3.48+Math.cos(a)*.35,1.193).rotation.z=-a;
 }
 for(const [a,l] of [[1,.31],[-1.04,.23]])meshAt(crown,new THREE.BoxGeometry(.04,l,.034),glow,Math.sin(a)*l/2,3.48+Math.cos(a)*l/2,1.219).rotation.z=-a;
 meshAt(crown,new THREE.OctahedronGeometry(.068),crystal,0,3.48,1.244);
 for(const side of [-1,1]){
  const x=1.13*side;
  cylinder(crown,.275,.405,.12,gold,x,4.27,.44,8);
  meshAt(crown,new THREE.OctahedronGeometry(.19),crystal,x,5.40,.44).scale.y=1.7;
  meshAt(crown,new THREE.TorusGeometry(.245,.025,6,20),gold,x,5.39,.44).rotation.x=side*.46;
 }
 cylinder(crown,.77,.95,.15,gold,0,5.78,0);
 for(let i=0;i<4;i++){
  const angle=Math.PI/4+i*Math.PI/2,x=Math.sin(angle)*.79,z=Math.cos(angle)*.79;
  cylinder(crown,.13,.21,.39,teal,x,5.90,z,6);
  meshAt(crown,new THREE.OctahedronGeometry(.21),glow,x,6.24,z).scale.y=1.48;
  meshAt(crown,new THREE.ConeGeometry(.14,.18,6),gold,x,6.53,z);
 }
 for(const detail of [lookout,turrets,crown])batchStaticParts(detail);
 for(let i=0;i<3;i++){
  meshAt(tower,new THREE.BoxGeometry(1.31-i*.13,.104,1.24-i*.23),i===0?base:trim,0,.06+i*.10,1.22);
 }
 applyTowerLevel(tower,level);
 return tower;
}

function woodGrain(seed,light,shadow){
 const map=grainMap(256,128,(ctx,w,h)=>{
  const random=randomFor(seed);
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  for(let i=0;i<230;i++){
   const x=random()*w,y=random()*h,length=8+random()*w*.72;
   ctx.strokeStyle=shadow;ctx.globalAlpha=.12+random()*.38;ctx.lineWidth=.6+random()*1.9;
   ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+length*.22,y+2,x+length*.58,y-2,x+length,y+random()*2-1);ctx.stroke();
  }
  ctx.globalAlpha=.7;
  for(let i=0;i<6;i++){
   const x=random()*w,y=random()*h;
   for(let ring=1;ring<=4;ring++){
    ctx.beginPath();ctx.ellipse(x,y,2+ring*3,1+ring,random()*.22,0,tau);ctx.stroke();
   }
  }
 });
 map.anisotropy=4;
 return map;
}

export function makeHouse(level=1,{cutaway=false}={}){
 const geometry=houseGeometry(level),upgraded=geometry.level>=2,manor=geometry.level>=3,estate=geometry.level>=4,palace=geometry.level===5;
 const {size:{width,depth},entry:houseEntry}=houseGeometry(1);
 const house=new THREE.Group(),positions=new Map(),cutawayBatches=new Map(),walls=new Map();
 house.scale.set(geometry.scaleX,1,geometry.scaleZ);
 let roomSection;
 const boards=woodGrain(851,'#dfb187','#83573d'),beams=woodGrain(817,'#bd8963','#64412a');
 const timber=material(estate?'#6b574d':'#a0724c',{map:beams,bumpMap:beams,bumpScale:.018});
 const warm=material(estate?'#c89e76':upgraded?'#d3a16c':'#b79572',{map:boards,bumpMap:boards,bumpScale:.012});
 const pale=material(upgraded?'#fae5b9':'#d6be98',{map:boards});
 const stepStone=material(estate?'#8f8e93':'#9c9687',{flatShading:true}),mortar=material(estate?'#c4bdb4':'#b4a894');
 const dark=material('#43352e'),iron=material('#4f4b43',{metalness:.28});
 const roofColors=palace?['#163769','#147398','#2d91aa','#155781']:estate?['#43586d','#516984','#5b6485','#374961']:manor?['#258393','#36748f','#42a1b0','#285d78']:
  upgraded?['#73472f','#9c6340','#af7647','#835d41']:['#594f3e','#6c5d47'];
 const roof=roofColors.map(color=>material(color,{map:boards,bumpMap:boards,bumpScale:.025}));
 const lit=material('#ffcf80',{emissive:'#dc7431',emissiveIntensity:.38});
 const glass=material('#ffdf9f',{emissive:'#de974c',emissiveIntensity:.18});
 glass.name=lit.name='Cottage lights';
 const sash=material(estate?'#3f4862':manor?'#35666c':'#65452f');
 const copper=material('#e1b662',{metalness:.44,roughness:.46});
 const panels=material(estate?'#42506a':manor?'#2e666b':'#986144',{map:beams});
 const skyGlass=material(estate?'#9ab7e6':manor?'#7ec6bd':'#acd4cf',{emissive:'#5f9397',emissiveIntensity:.18,roughness:.48});
 function add(finish,shape,x,y,z,angle=0){
  if(!shape.index)shape.setIndex(Array.from({length:shape.attributes.position.count},(_,i)=>i));
  if(angle)shape.rotateZ(angle);
  shape.translate(x,y,z);
  let batch=positions;
  if(cutaway){
   // Retain the near wall as a removable group, including its window, trim
   // and medals. Relative depths also preserve the plank layers on Canvas2D.
   const section=roomSection??(y<=houseEntry.floor?'foundation':y<houseEntry.floor+.024?'floor':z<-.82?'back':'left');
   const depth=section==='back'?z:section==='left'?x:y;
   const order=section==='foundation'?-15+y:section==='floor'?-9+y:-5+Math.round(depth*50)/50;
   const key=section+'/'+order;
   let entry=cutawayBatches.get(key);
   if(!entry){
    let parent=walls.get(section);
    if(!parent){parent=new THREE.Group();parent.name='room-'+section;walls.set(section,parent);house.add(parent);}
    entry={parent,order,parts:new Map()};cutawayBatches.set(key,entry);
   }
   batch=entry.parts;
  }
  if(!batch.has(finish))batch.set(finish,[]);
  batch.get(finish).push(shape);
 }
 const block=(finish,x,y,z,w,h,d,angle)=>add(finish,new THREE.BoxGeometry(w,h,d),x,y,z,angle);
 function finishWalls(){
  const batches=cutaway?cutawayBatches.values():[{parent:house,order:0,parts:positions}];
  for(const {parent,order,parts} of batches)for(const [finish,pieces] of parts){
   const panel=meshAt(parent,mergeGeometries(pieces),finish,0,0,0);
   if(cutaway)panel.userData.roomOrder=order;
   pieces.forEach(piece=>piece.dispose());
  }
 }
 const {front:doorZ,width:doorWidth,height:doorHeight,floor}=houseEntry;
 const doorTop=floor+doorHeight,wallTop=1.709,pierWidth=(2.77-doorWidth)/2;
 block(stepStone,0,-.10,0,width,.35,depth);
 block(mortar,0,.068,0,3.06,.079,2.63);
 block(stepStone,0,.129,0,2.94,.07,2.53);
 block(warm,0,.955,-1.136,2.77,1.57,.18);
 const sideWalls=cutaway?[-1]:[-1,1];
 for(const side of sideWalls)block(warm,side*1.295,.955,0,.18,1.57,2.32);
 if(!cutaway){
  for(const side of [-1,1])block(warm,side*(doorWidth/2+pierWidth/2),.955,doorZ-.085,pierWidth,1.57,.17);
  block(timber,0,(wallTop+doorTop)/2,doorZ-.05,doorWidth,wallTop-doorTop,.22);
 }
 for(let i=0;i<8;i++){
  const y=.26+i*.185,finish=i%3===1?pale:warm;
  block(finish,0,y,-1.226,2.71,.170,.034);
  if(!cutaway)for(const side of [-1,1])block(finish,side*(doorWidth/2+pierWidth/2),y,doorZ,pierWidth,.170,.034);
  for(const side of sideWalls)block(finish,side*1.397,y,-.032,.044,.168,2.38);
 }
 for(const z of cutaway?[-1.212]:[-1.212,1.14]){
  for(const x of [-1.30,1.30]){
   block(timber,x,.971,z,.20,1.68,.22);
   if(upgraded)block(copper,x,1.43,z+(z>0?.12:-.12),.064,.067,.021);
  }
  block(timber,0,1.67,z,2.79,.105,.15);
  if(z<0)block(timber,0,.26,z,2.79,.14,.15);
 }
 for(const side of sideWalls){
  const x=side*1.387;
  for(const y of [.26,1.65])block(timber,x,y,-.035,.145,.14,2.45);
  block(timber,x,.96,-.039,.13,1.51,.16);
 }
 block(stepStone,0,.103,1.34,doorWidth+.19,.12,.43);
 block(mortar,0,.042,1.46,doorWidth+.32,.076,.40);
 function rearWindow(interior){
  const x=manor?0:-.47,y=manor?1.15:1.10,w=estate?1.64:manor?1.50:upgraded?.96:.73;
  const face=distance=>interior?-1.016+distance:-1.255-distance;
  const pane=interior?skyGlass:glass;
  if(estate){
   for(const side of [-1,1]){
    const center=x+side*.435,base=y-.26;
    function archPane(finish,width,height,offset){
     const shape=arch(width,height,.022);
     if(!interior)shape.rotateY(Math.PI);
     add(finish,shape,center,base,face(offset));
    }
    archPane(timber,.78,.72,0);archPane(sash,.68,.64,.036);archPane(pane,.57,.564,.062);
    block(sash,center,base+.28,face(.104),.024,.51,.028);
    block(copper,center,base+.25,face(.104),.54,.026,.024);
   }
   block(timber,x,y-.31,face(.075),w+.19,.07,.18);
   return;
  }
  block(timber,x,y,face(0),w+.10,.62,.085);
  block(pane,x,y,face(.056),w,.51,.025);
  block(sash,x,y,face(.078),.03,.51,.024);
  block(sash,x,y+.02,face(.079),w,.029,.026);
  if(upgraded)for(const side of [-1,1])block(sash,x+side*w*.27,y,face(.079),.023,.51,.026);
  block(manor?panels:warm,x,.792,face(.087),w+.15,.068,.16);
 }
 if(cutaway){
  block(timber,-1.30,.971,1.14,.20,1.68,.22);
  roomSection='floor';
  const floorColors=estate?[0x826957,0x917563,0xa08571,0x796455]:
   manor?[0x937352,0xa4835b,0xb18d6c,0x8f6c4e]:[0xa37854,0xac815d,0xb08761,0x9c7454,0xb58c67];
  const floorBoards=floorColors.map(color=>material(color,{map:boards}));
  const grain=randomFor(777),rowCount=geometry.level===1?10:12,rowDepth=2.34/rowCount;
  for(let row=0;row<rowCount;row++){
   const z=-1.185+(row+.5)*rowDepth,joint=(row%2?.42:-.55)+(grain()-.5)*.30;
   for(const [from,to] of [[-1.406,joint],[joint,1.406]]){
    block(floorBoards[Math.floor(grain()*floorBoards.length)],(from+to)/2,floor+.019,z,to-from-.009,.038,rowDepth-.005);
   }
  }
  if(manor){
   // A narrow inlay ties the flooring to the roof palette without taking furniture space.
   for(const x of [-1.06,1.06]){
    block(panels,x,floor+.038,-.025,.038,.004,2.14);
    if(estate)block(copper,x*.958,floor+.038,-.025,.015,.004,2.05);
   }
   for(const z of [-1.065,1.015])block(panels,0,floor+.038,z,2.15,.004,.032);
  }
  roomSection='back';
  for(const y of [.255,1.64])block(timber,.01,y,-1.023,2.66,.108,.058);
  rearWindow(true);
  if(manor){
   block(panels,0,.425,-1.021,2.34,.27,.048);
   for(const x of [-.88,0,.88])block(timber,x,.426,-.986,.042,.27,.028);
   block(timber,0,.595,-.985,2.45,.067,.071);
   for(const x of [-1.003,1.003]){
    block(timber,x,1.075,-.984,.125,.295,.079);
    block(copper,x,.982,-.909,.088,.082,.118);
    block(lit,x,1.057,-.907,.066,.099,.062);
    block(iron,x,1.133,-.909,.105,.047,.120);
   }
  }else{
   block(timber,.66,1.13,-1.013,.427,.457,.076);
   block(dark,.66,1.13,-.966,.362,.391,.026);
   const medal=upgraded?copper:pale;
   block(medal,.66,1.14,-.943,.134,.134,.027,Math.PI/4);
   block(medal,.66,1.14,-.94,.110,.110,.027);
   block(sash,.66,1.005,-.947,.119,.016,.011);
  }
  roomSection='left';
  for(const y of [.255,1.64])block(timber,-1.183,y,-.02,.059,.108,2.31);
  if(upgraded){
   for(const z of [-.76,-.22,.32,.86])block(panels,-1.182,.53,z,.047,.36,.45);
   block(timber,-1.147,.745,.005,.088,.057,2.26);
   block(timber,-1.188,1.12,-.52,.079,.56,.61);
   block(skyGlass,-1.139,1.12,-.52,.028,.416,.458);
   block(sash,-1.116,1.12,-.52,.022,.421,.039);
   block(sash,-1.116,1.12,-.52,.022,.026,.458);
   block(timber,-1.153,.845,-.52,.151,.069,.68);
  }
  if(manor){
   const tapestry=material(estate?'#69658f':'#448485',{roughness:1});
   block(copper,-1.173,1.45,.29,.076,.044,.71);
   block(tapestry,-1.142,1.178,.29,.025,.50,.52);
   block(copper,-1.125,.949,.29,.018,.027,.52);
   const badge=new THREE.BoxGeometry(.16,.16,.02);badge.rotateZ(Math.PI/4);badge.rotateY(Math.PI/2);
   add(copper,badge,-1.115,1.212,.29);
  }
  finishWalls();
  return house;
 }
 rearWindow(false);
 const ridge=palace?3.41:estate?3.22:manor?3.06:upgraded?2.80:2.50,rise=ridge-1.66,slope=rise/1.53;
 function gable(z,back){
  const vertices=[-1.39,0,0,1.39,0,0,0,rise,0];
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));
  geo.setIndex(back?[0,2,1]:[0,1,2]);geo.computeVertexNormals();
  add(pale,geo,0,1.68,z);
 }
 gable(1.151,false);gable(-1.217,true);
 if(upgraded){
  block(timber,0,2.12,1.181,.113,.84,.113);
  block(timber,0,2.12,-1.241,.113,.84,.113);
 }
 const span=Math.hypot(1.53,rise);
 const random=randomFor(884);
 for(const side of [-1,1]){
  const angle=-side*Math.atan(slope),rows=upgraded?8:6,rowWidth=1.53/rows;
  block(dark,side*.765,ridge-.765*slope,0,span,.115,2.68,angle);
  for(const z of [-1.286,1.286])block(timber,side*.765,ridge+.01-.765*slope,z,span+.05,.175,.12,angle);
  for(let row=0;row<rows;row++){
   const x=(row+.46)*rowWidth,y=ridge+.08-x*slope,w=rowWidth*Math.hypot(1,slope)-.007;
   if(upgraded){
    for(let tile=0;tile<9;tile++){
     const z=(tile-4)*.292+(row%2?.055:-.027);
     block(roof[Math.floor(random()*roof.length)],side*x,y,z,w,.061+random()*.018,.27,angle);
    }
   }else{
    block(roof[row%2],side*x,y,0,w,.063,2.68,angle);
   }
  }
 }
 block(timber,0,ridge+.11,0,.16,.12,2.65);
 for(const x of [-doorWidth/2-.052,doorWidth/2+.052]){
  block(timber,x,floor+doorHeight/2,doorZ+.024,.103,doorHeight,.15);
 }
 for(const x of [-.984,.984]){
  block(timber,x,1.09,1.208,.51,.57,.112);
  block(glass,x,1.09,1.274,.394,.43,.026);
  block(sash,x,1.09,1.291,.041,.431,.02);
  block(sash,x,1.09,1.291,.397,.042,.02);
  block(timber,x,.83,1.278,.57,.066,.11);
  if(upgraded)block(timber,x,.572,1.201,.60,.102,.105,x<0?.56:-.56);
 }
 if(upgraded){
  block(stepStone,-.89,2.52,-.62,.47,1.12,.48);
  for(const y of [2.53,2.73,2.93])block(mortar,-.89,y,-.62,.48,.026,.49);
  block(stepStone,-.89,3.102,-.62,.55,.13,.56);
  block(dark,-.89,3.17,-.62,.32,.018,.32);
  if(!manor){
   block(timber,0,2.179,1.204,.42,.42,.082,Math.PI/4);
   block(lit,0,2.18,1.253,.29,.29,.020,Math.PI/4);
   block(timber,0,2.18,1.271,.085,.085,.015,Math.PI/4);
  }
  for(const side of [-1,1]){
   block(timber,side*1.424,1.12,-.52,.097,.56,.61);
   block(glass,side*1.475,1.12,-.52,.019,.416,.458);
   block(sash,side*1.49,1.12,-.52,.018,.421,.039);
   block(timber,side*1.462,.845,-.52,.131,.069,.68);
  }
  block(iron,1.17,1.501,1.251,.11,.27,.13);
  block(lit,1.17,1.50,1.32,.10,.141,.062);
  block(iron,1.17,1.61,1.316,.16,.07,.085);
 }
 if(manor){
  const trim=material('#c7ab78',{metalness:.27}),teal=roof[1];
  block(stepStone,.89,2.62,-.61,.41,1.22,.44);
  block(trim,.89,3.24,-.61,.52,.11,.52);
  block(dark,.89,3.31,-.61,.32,.04,.34);
  block(timber,0,2.31,1.16,.98,.78,.32);
  for(const side of [-1,1]){
   block(teal,.255*side,2.75,1.18,.67,.12,.44,-side*.52);
   block(trim,.247*side,2.76,1.413,.69,.055,.052,-side*.52);
   block(lit,.211*side,2.35,1.334,.292,.34,.04);
   block(timber,.211*side,2.35,1.357,.042,.34,.035);
   block(mortar,side*1.23,.63,1.245,.16,.84,.15);
   block(trim,side*.594,1.56,1.288,.12,.124,.12);
  }
  block(trim,0,2.115,1.34,1.04,.11,.24);
  block(teal,0,1.697,1.306,1.55,.09,.45);
  block(trim,0,1.66,1.52,1.58,.08,.075);
  block(trim,0,3.265,.14,.075,.39,.079);
  block(copper,0,estate?3.73:3.53,.14,.19,.19,.19,Math.PI/4);
  if(estate){
   for(const side of [-1,1]){
    const x=side*1.29;
    block(mortar,x,.47,1.19,.31,.65,.21);
    for(const y of [.36,.58,.78])block(stepStone,x,y,1.28,.326,.034,.170);
    block(stepStone,x,.797,1.2,.37,.095,.25);
    block(panels,side*1.22,1.364,1.31,.184,.29,.023);
    block(copper,side*1.22,1.36,1.327,.081,.081,.027,Math.PI/4);
   }
   for(const z of [-.82,-.28,.26,.80])for(const side of [-1,1]){
    block(stepStone,side*1.398,.38,z,.09,.33,.52);
    block(mortar,side*1.43,.55,z,.09,.035,.52);
   }
   block(trim,0,3.5,.14,.075,.39,.079);
   block(panels,0,1.73,1.41,1.58,.095,.38);
   if(palace){
    const prism=material('#6fedff',{emissive:'#09bfff',emissiveIntensity:.56});
    // Leaded glass cupola with a gold finial and matching porch lamps.
    block(panels,0,3.35,-.32,.66,.16,.64);
    block(copper,0,3.44,-.32,.71,.06,.68);
    block(prism,0,3.65,-.32,.52,.4,.49);
    for(const side of [-1,1]){
     for(const z of [-.56,-.08])block(timber,.26*side,3.65,z,.055,.42,.045);
     block(roof[0],.2*side,3.99,-.32,.55,.11,.77,-side*.57);
     block(copper,.2*side,3.99,.075,.55,.048,.027,-side*.57);
     block(copper,1.23*side,1.67,1.30,.035,.27,.03);
     block(prism,1.23*side,1.50,1.31,.12,.12,.10,Math.PI/4);
    }
    block(copper,0,3.87,-.32,.63,.065,.57);
    block(copper,0,4.24,-.32,.067,.28,.062);
    block(prism,0,4.39,-.32,.119,.119,.095,Math.PI/4);
    for(const x of [-.56,-.28,0,.28,.56])block(copper,x,1.73,1.61,.08,.08,.022,Math.PI/4);
   }
  }
 }
 finishWalls();
 const door=new THREE.Group(),leafWidth=doorWidth-.052,leafHeight=doorHeight-.035;
 door.name='house-door';door.position.set(-doorWidth/2+.021,floor+.016,doorZ+.02);house.add(door);
 const doorBlock=(finish,x,y,z,w,h,d)=>meshAt(door,new THREE.BoxGeometry(w,h,d),finish,x,y,z);
 doorBlock(upgraded?timber:warm,leafWidth/2,leafHeight/2,0,leafWidth,leafHeight,.078);
 for(let slat=1;slat<=5;slat++)doorBlock(dark,leafWidth*slat/6,leafHeight/2,.042,.014,leafHeight-.03,.008);
 for(const y of [.32,1.12])doorBlock(upgraded?iron:timber,leafWidth/2,y,.05,leafWidth-.065,.072,.030);
 doorBlock(upgraded?copper:iron,leafWidth-.17,.66,.063,.089,.10,.058);
 return house;
}
