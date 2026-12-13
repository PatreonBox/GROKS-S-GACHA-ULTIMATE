import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeKingdomCube,disposeCubeModel} from './kingdom-cubes.js';

const colors={green:0x1cff7a,red:0xff324b,blue:0x19aaff,pink:0xff32bd,black:0x161123,yellow:0xffd928};
const tau=Math.PI*2,V=T.Vector3;
const ease=x=>Math.min(1,Math.max(0,x));
const tierColors=[0x80ffff,0xff7660,0xb47bff,0xffc958];
export async function orbWorld(canvas,actions){
 const loader=new GLTFLoader();
 const [cores,drink,heal,cuffs]=await Promise.all(['cores','bottle','heal','cuffs'].map(async key=>(await loader.loadAsync('/orb/'+key+'.glb')).scene));
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,2,.08,50);
 scene.background=new T.Color(0x090c1d);scene.fog=new T.FogExp2(0x0a1026,.031);
 const resources=new Set(),track=x=>(resources.add(x),x);
 const remember=obj=>obj.traverse(node=>{if(node.isMesh){track(node.geometry);track(node.material);if(node.material.map)track(node.material.map)}});
 [cores,drink,heal,cuffs].forEach(remember);
 const put=(parent,child,x=0,y=0,z=0)=>{parent.add(child);child.position.set(x,y,z);return child};
 const group=(parent,...a)=>put(parent,new T.Group(),...a);
 const lit=(color,metalness=.25,roughness=.44)=>track(new T.MeshStandardMaterial({color,roughness,metalness}));
 const flat=(color,options)=>track(new T.MeshBasicMaterial({color,...options}));
 const mesh=(parent,g,m,...xyz)=>put(parent,new T.Mesh(track(g),m),...xyz);
 const unit=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,64);
 const box=(p,m,x,y,z,w,h,d,round=0)=>{
  const obj=mesh(p,round?new RoundedBoxGeometry(w,h,d,2,round):unit,m,x,y,z);
  if(!round)obj.scale.set(w,h,d);return obj;
 };
 const disk=(p,m,x,y,z,r,h)=>{const o=mesh(p,disc,m,x,y,z);o.scale.set(r,h,r);return o};
 function band(p,m,x,y,z,r,t,a=0,len=tau){
  const o=mesh(p,new T.RingGeometry(r-t,r,80,1,a,len),m,x,y,z);
  o.rotation.x=-Math.PI/2;return o;
 }
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const tex=track(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 const glowMap=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  [1,.45,.12,.04,0].forEach((n,i)=>g.addColorStop([0,.15,.42,.7,1][i],'rgba(255,255,255,'+n+')'));
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 function glow(parent,color,size,x,y,z,opacity=.8){
  const m=track(new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const o=put(parent,new T.Sprite(m),x,y,z);o.scale.set(size,size,1);return o;
 }
 const shade=flat(0x030711,{map:glowMap,transparent:true,depthWrite:false});
 function shadow(parent,x,y,z,w,d=w){const o=mesh(parent,new T.PlaneGeometry(w,d),shade,x,y,z);o.rotation.x=-Math.PI/2}
 const hall=group(scene),brass=lit(0xd39144,.62,.35),edge=lit(0x334359,.6),dark=lit(0x101727),black=lit(0x080e1b);
 const aqua=flat(0x45fbed),hot=flat(0xff4d68),gold=flat(0xffcd62),ivory=flat(0xffffdc),indigo=flat(0x3559a0);
 const ambient=put(scene,new T.HemisphereLight(0xffead4,0x5e7ace,1.05));
 const light=(color,power,x,y,z,distance)=>put(scene,new T.PointLight(color,power,distance),x,y,z);
 light(0xff447a,64,-5,3,-3,9);light(0x36bcff,70,5,3,-3,9);
 const lampLight=light(0xffca81,39,0,3.7,-1.1,10),pulseLight=light(colors.green,9,0,1,0,6);
 const front=put(scene,new T.DirectionalLight(0xbce2ff,1.25),-3,5,6);
 // Deep, tiled GD vault with lit geometric recesses.
 box(hall,black,0,1,-6.25,26,16,.3);
 const wall=lit(0x242939),rim=lit(0x43495d);
 for(let col=-7;col<=7;col++)for(let row=-1;row<6;row++){
  const x=col*1.45,y=row*1.45;
  box(hall,rim,x,y,-6.07,1.415,1.415,.14);
  box(hall,wall,x,y,-5.99,1.36,1.36,.13);
  box(hall,dark,x,y,-5.91,.82,.82,.055).rotation.z=Math.PI/4;
  box(hall,edge,x,y,-5.87,.4,.4,.055).rotation.z=Math.PI/4;
 }
 for(const side of [-1,1]){
  const m=side<0?hot:aqua;
  for(let i=0;i<3;i++){
   const x=side*(3.8+i*1.78),z=-5.5+i*2.4;
   box(hall,black,x,1,z,.89,12,1);
   box(hall,edge,x,1,z+.47,.7,12,.19);
   for(const j of [-1,1])box(hall,m,x+j*.26,1,z+.58,.035,12,.028);
   for(let k=-2;k<4;k++){
    box(hall,brass,x,k*1.6,z+.61,.9,.11,.19);
    box(hall,m,x,k*1.6+.72,z+.6,.18,.18,.065).rotation.z=.785;
   }
   glow(hall,side<0?0xff267f:0x188fff,6,x,2,z+.67,.38);
  }
  for(let j=0;j<3;j++){
   const x=side*(1.75+.42*j);
   for(const dy of [-1,1])
    box(hall,m,x,1.65+dy*.365,-5.56,.16,.98,.15).rotation.z=-.66*side*dy;
  }
  // The side rails join the pillars and sit below the sight line.
  box(hall,edge,side*6.42,-.46,-3.85,6,1.52,1);
  box(hall,brass,side*6.42,.32,-3.85,6,.08,1);
  box(hall,m,side*6.42,.22,-3.34,6,.05,.02);
 }
 // Dark lacquer playing surface and machined inlays.
 const felt=lit(0x183743,.24,.75),rail=lit(0x622e29,.25,.38);
 const oval=group(hall);oval.scale.set(1.42,1,1);
 disk(oval,black,0,-.57,0,3.98,.88);
 disk(oval,brass,0,-.2,0,4.02,.15);
 disk(oval,rail,0,-.12,0,4.05,.27);
 disk(oval,brass,0,.014,0,3.76,.034);
 disk(oval,felt,0,.027,0,3.7,.03);
 band(oval,gold,0,.046,0,3.59,.016);band(oval,brass,0,.047,0,3.47,.025);
 for(let i=0;i<48;i++){
  const a=i*tau/48;disk(oval,i%3?brass:gold,3.89*Math.cos(a),.024,3.89*Math.sin(a),.05,.035);
 }
 for(const s of [-1,1]){
  const accent=s<0?hot:aqua;
  for(let i=0;i<4;i++){
   const x=s*(2.75+i*.41);
   box(hall,brass,x,.048,.6,.31,.016,.31).rotation.y=.785;
   box(hall,dark,x,.06,.6,.26,.01,.26).rotation.y=.785;
   box(hall,accent,x,.069,.6,.1,.012,.1).rotation.y=.785;
  }
  for(let j=0;j<2;j++)band(hall,brass,s*3.84,.049,-.05,1.16+j*.065,.018,s>0?1.85:-1.29,2.58);
 }
 disk(hall,black,0,.11,0,1.62,.12);disk(hall,brass,0,.17,0,1.49,.06);
 disk(hall,dark,0,.205,0,1.43,.05);disk(hall,black,0,.228,0,1.03,.05);
 const rune=flat(colors.green);
 for(const [r,w,mat] of [[1.54,.02,rune],[1.35,.014,gold],[1.11,.04,brass],[1,.022,rune],[.78,.065,rune],[.53,.012,ivory]])
  band(hall,mat,0,.265,0,r,w);
 for(let i=0;i<48;i++){
  const a=i*tau/48;
  box(hall,i%4?brass:rune,1.235*Math.sin(a),.26,1.235*Math.cos(a),i%4?.027:.085,.02,i%4?.09:.17).rotation.y=a;
 }
 const rotor=group(scene);
 for(let i=0;i<3;i++)band(rotor,rune,0,.077,0,1.75,.036,i*tau/3,1.55);
 disk(hall,dark,0,.405,-2.64,.84,.71);
 for(const y of [.17,.62])disk(hall,brass,0,y,-2.64,.85,.043);
 const lamp=group(scene,0,5.98,-2.25);
 disk(lamp,black,0,-1,0,.046,2.1);
 for(let i=0;i<5;i++)disk(lamp,i%2?brass:dark,0,-2-i*.09,0,.18,.1);
 mesh(lamp,new T.CylinderGeometry(.2,.72,.36,32),brass,0,-2.37,0);
 disk(lamp,ivory,0,-2.557,0,.69,.02);
 const bulbMat=flat(0xffefd0);
 mesh(lamp,new T.SphereGeometry(.247,28,18),bulbMat,0,-2.64,0).scale.y=1.25;
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  disk(lamp,brass,.39*Math.cos(a),-2.74,.39*Math.sin(a),.02,.52);
 }
 band(lamp,brass,0,-3,0,.42,.045);
 const bulbGlow=glow(lamp,0xffb048,3.6,0,-2.78,.46,.74);
 const mist=new T.CylinderGeometry(.48,3.48,4.02,40,1,true);
 const beam=track(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{strength:{value:.052}},
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float strength;void main(){gl_FragColor=vec4(1.,.68,.31,pow(v.y,1.8)*strength);}' }));
 mesh(lamp,mist,beam,0,-4.63,0);
 // Flatten repeated architectural details into one draw per material.
 hall.updateMatrixWorld(true);
 const buckets=new Map();
 hall.traverse(n=>{
  if(!n.isMesh||n.material.transparent)return;
  const geom=n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone();
  geom.applyMatrix4(n.matrixWorld);
  if(!buckets.has(n.material))buckets.set(n.material,[]);
  buckets.get(n.material).push({geom,n});
 });
 for(const [m,parts] of buckets){
  mesh(hall,mergeGeometries(parts.map(o=>o.geom)),m);
  for(const {geom,n} of parts){n.removeFromParent();geom.dispose()}
 }
 const motes=new Float32Array(210*3);
 for(let i=0;i<motes.length;i+=3){motes[i]=Math.random()*12-6;motes[i+1]=Math.random()*5;motes[i+2]=Math.random()*7-5}
 const dustGeo=track(new T.BufferGeometry());
 dustGeo.setAttribute('position',new T.BufferAttribute(motes,3));
 const dust=put(scene,new T.Points(dustGeo,track(new T.PointsMaterial({size:.027,color:0xffeeb2,transparent:true,opacity:.65,depthWrite:false}))));
 function model(src,width){
  const root=group(scene),copy=src.clone(true),b=new T.Box3().setFromObject(copy);
  copy.position.sub(b.getCenter(new V()));root.add(copy);
  const size=b.getSize(new V());
  const holder=group(scene);holder.add(root);root.scale.setScalar(width/Math.max(size.x,size.y,size.z));
  return holder;
 }
 const silver=lit(0xd7e7ff,.17,.24);silver.emissive.setHex(0x303a4d);
 cuffs.traverse(n=>{if(n.isMesh)n.material=silver});
 function orb(key,size){
  const root=group(scene),m=lit(colors[key],.22,.22);
  m.emissive.setHex(colors[key]);m.emissiveIntensity=key==='black'?.1:.42;
  const rim=flat(key==='black'?0xddcfff:0xfaffff,{side:T.DoubleSide});
  mesh(root,new T.TorusGeometry(.873,.035,6,60),rim);
  for(const part of ['Core','Ring']){
   const o=cores.getObjectByName(key+part).clone();
   o.material=part==='Core'?m:rim;root.add(o);
  }
  root.scale.setScalar(size);root.rotation.x=-.45;
  glow(root,key==='black'?0x815cfd:colors[key],4.3,0,0,-.04,.65);
  return root;
 }
 const center=group(scene,0,1.08,0);
 const balls={};
 for(const key of ['green','red','yellow','pink']){
  const o=balls[key]=orb(key,.86);center.add(o);o.visible=key==='green';
 }
 const arcs=group(center);
 for(let i=0;i<3;i++){
  const o=mesh(arcs,new T.TorusGeometry(.965,.027,7,40,1.47),rune);
  o.rotation.z=tau*i/3;
 }
 const items={scan:orb('blue',.338),amp:orb('black',.338),drink:model(drink,.89),cuffs:model(cuffs,1.05),heal:model(heal,1)};
 items.cuffs.rotation.x=2.15;
 items.heal.children[0].rotation.y=-1.31;
 // Center each prop on its actual mesh bounds, regardless of the GLB pivot.
 for(const key of ['drink','heal','cuffs']){
  const prop=items[key],stand=new T.Group();
  stand.add(prop);
  const bounds=new T.Box3().setFromObject(prop,true);
  prop.position.sub(bounds.getCenter(new V()));
  stand.userData.rest=bounds.getSize(new V()).y/2+.158;
  items[key]=stand;
 }
 Object.values(items).forEach(x=>x.removeFromParent());
 const pads=[],targets=[],pickables=[];
 const empty=flat(0x475666);
 function hit(parent,x,y,z,w,h,d,what){
  const o=box(parent,empty,x,y,z,w,h,d);o.visible=false;o.userData=what;pickables.push(o);
 }
 for(let i=0;i<8;i++){
  const x=[-2.59,-1.47,1.47,2.59][i%4],z=i<4?1.32:2.34;
  const base=group(scene,x,.12,z),accent=flat(0x558ba8);
  base.scale.setScalar(.78);
  shadow(base,0,-.068,0,2.6,2.4);
  box(base,black,0,0,0,1.32,.18,1.08,.055);
  box(base,accent,0,.09,0,1.26,.04,1.03,.036);
  box(base,dark,0,.118,0,1.2,.043,.975,.036);
  for(const a of [-1,1])for(const b of [-1,1])disk(base,brass,a*.537,.148,b*.411,.034,.024);
  shadow(base,0,.15,0,1.13,.7);hit(base,0,.36,0,1.34,.86,1.06,{slot:i});
  pads.push({base,accent});
 }
 for(let i=0;i<4;i++){
  const base=group(scene),cube=group(base,0,.89,0);
  const frame=flat(tierColors[i]),side=lit(tierColors[i],.45,.32);
  shadow(base,0,.052,0,2.8,2.35);
  disk(base,black,0,.11,0,.893,.15);disk(base,frame,0,.2,0,.812,.044);
  disk(base,edge,0,.23,0,.77,.04);
  box(base,side,0,.81,-.58,1.45,1.43,.35,.155);
  box(base,dark,0,.86,-.37,1.32,1.22,.16,.075);
  for(const dir of [-1,1])box(base,side,dir*.69,.41,.07,.17,.32,.87,.08);
  disk(base,black,0,-.43,0,.53,1.02);
  const bind=model(cuffs,2.07);cube.add(bind);bind.position.set(.02,-.17,.72);bind.rotation.set(2.12,.2,.14);bind.visible=false;
  const marker=mesh(base,new T.OctahedronGeometry(.127),gold,0,1.84,0);
  marker.scale.y=1.47;
  hit(base,0,.92,0,1.34,1.54,1.34,{seat:i});
  targets.push({base,cube,frame,side,marker,bind});
 }
 const streak=mesh(scene,new T.CylinderGeometry(.048,.089,1,12),rune);
 const burst=group(scene);
 const shards=Array.from({length:34},(_,i)=>mesh(burst,unit,i%3?rune:ivory));
 const fly=group(scene),ray=new T.Raycaster(),pointer=new T.Vector2();
 let packet,move,started,hover=-1,closed=false,selected,fx=false,frame;
 const point=new V(),from=new V(),to=new V();
 function pick(e){
  const rect=canvas.getBoundingClientRect();
  pointer.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
  ray.setFromCamera(pointer,camera);
  return ray.intersectObjects(pickables,false).map(hit=>hit.object.userData).find(p=>p.slot!=null||targets[p.seat].base.visible);
 }
 function over(e){
  const p=pick(e);canvas.style.cursor=p?'pointer':'default';
  hover=p?.slot??-1;if(hover>=0)actions.hover(hover);
 }
 function leave(){hover=-1}
 function click(e){
  const p=pick(e);
  if(p?.slot!=null)actions.use(p.slot);
  else if(p?.seat!=null)actions.choose(targets[p.seat].id);
 }
 canvas.addEventListener('pointermove',over);canvas.addEventListener('pointerleave',leave);canvas.addEventListener('click',click);

 function setPortrait(t,p){
  t.id=p.id;
  if(t.avatar){t.cube.remove(t.avatar);disposeCubeModel(t.avatar)}
  const avatar=makeKingdomCube(p.cube);
  const bounds=new T.Box3().setFromObject(avatar.children[0],true),size=bounds.getSize(new V());
  const scale=1.18/Math.max(size.x,size.y,size.z);
  avatar.scale.setScalar(scale);
  avatar.position.copy(bounds.getCenter(new V())).multiplyScalar(-scale);
  avatar.position.z+=.14;
  t.cube.add(avatar);t.avatar=avatar;
 }
 function update(data,event,id){
  const r=data.room,o=r.orb;
  const players=r.players.filter(p=>p.id!==data.you||data.spectator).slice(0,4);
  players.forEach((p,i)=>{
   const t=targets[i],x=players.length===4?[-3.06,-1.14,1.14,3.06][i]:
    players.length===1?0:players.length===2?(i?2.39:-2.39):3*(i-1);
   const back=Math.abs(x)<1.5;
   t.base.visible=true;t.base.position.set(x,back?.8:0,back?-2.7:-1.1);t.base.rotation.y=-x*.127;
   if(t.id!==p.id)setPortrait(t,p);
   t.alive=p.hp>0&&!p.out;
   t.side.color.set(t.alive?tierColors[r.players.indexOf(p)]:0x3b4451);

   t.bind.visible=!!p.bound;
  });
  targets.slice(players.length).forEach(t=>t.base.visible=false);
  selected=id;packet=data;
  if(event){
   move=event;started=performance.now();fx=true;fly.clear();
   const target=targets.find(t=>t.id===event.target);
   to.copy(target?target.base.position:new V(0,0,3.3));to.y+=1;
   if(items[event.action]){
    fly.add(items[event.action].clone());
    const old=pads[event.slot];
    from.copy(old&&event.actor===data.you?old.base.position:targets.find(t=>t.id===event.actor)?.base.position||new V(0,0,-2));from.y=.62;
    if(event.action!=='cuffs')to.copy(center.position);
   }
  }
  pads.forEach((p,i)=>{
   const key=o.items?.[i];
   if(key===p.key)return;
   p.item?.removeFromParent();p.key=key;p.item=key?items[key].clone():null;
   if(p.item)p.base.add(p.item);
  });
 }
 function resize(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.fov=33.5*Math.max(1,1.46/camera.aspect);camera.updateProjectionMatrix();
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const up=new V(0,1,0),direction=new V();
 function animate(now){
  if(closed)return;
  frame=requestAnimationFrame(animate);
  if(!packet||document.hidden)return;
  const t=now*.001,age=fx?(now-started)*.001:3,o=packet.room.orb;
  const pulse=move?.action==='pulse',blast=pulse&&move.damage>0,elapsed=age-.3;
  const power=blast&&elapsed>0?Math.exp(-elapsed*6)*(move.amp?1.4:1):0;
  lamp.rotation.z=.04*Math.sin(t*1.11);rotor.rotation.y=t*.24;
  dust.rotation.y=.025*t;dust.position.y=Math.sin(t*.44)*.19;
  const intensity=age<.29&&pulse?.1:1+.04*Math.sin(t*16)+power;
  lampLight.intensity=32*intensity;beam.uniforms.strength.value=.09*intensity;
  bulbGlow.material.opacity=.82*intensity;bulbMat.color.setScalar(intensity);
  ambient.intensity=.29+.29*intensity;front.intensity=.5+.42*intensity;
  camera.position.set(Math.sin(t*.43)*.13+power*Math.sin(t*80)*.09,6.3+power*Math.cos(t*91)*.11,9.06);
  camera.lookAt(0,.95,0);
  const activeColor=age<1.3&&move?.action==='scan'?(age<.46?'green':o.scan||'green'):
   age<.8&&move?.color?move.color:o.amp?'pink':o.scan||'green';
  const tint=colors[activeColor];
  for(const key in balls)balls[key].visible=key===activeColor;
  rune.color.set(blast&&move.amp&&age<.88?colors.pink:tint);pulseLight.color.copy(rune.color);
  pulseLight.intensity=7+Math.sin(t*3)*1.6+power*54;
  center.position.y=1.07+.058*Math.sin(t*2.2);arcs.rotation.set(-.52,.11*Math.cos(t),t);
  center.scale.setScalar(1+.022*Math.sin(t*3.8)+.15*Math.max(0,Math.sin(ease(elapsed*3)*Math.PI)));
  pads.forEach((p,i)=>{
   if(p.item){
    p.item.position.y=(p.item.userData.rest??(.55+Math.sin(t*2.4+i)*.03))+(i===hover?.1:0);
    p.item.rotation.y=.23*Math.sin(t*1.55+i);
   }
   p.accent.color.set(hover===i&&p.item?0xffea77:p.item?0x4de6df:0x304963);
  });
  targets.forEach((v,i)=>{
   v.marker.visible=v.alive&&v.id===o.actor;v.marker.rotation.y=t*2.5;
   v.frame.color.set(!v.alive?0x27304c:v.id===selected?0xffdb46:v.side.color);
   v.cube.position.y=v.alive?.878+.025*Math.sin(t*3+i):.69;
   v.cube.rotation.z=v.alive?Math.sin(t*1.6+i)*.034:.39;
   v.cube.rotation.x=move?.target===v.id?-power*.51:0;
   v.cube.scale.setScalar(v.alive?1:.59);
  });
  fly.visible=age<.68&&fly.children.length>0;
  if(fly.visible){
   const k=ease(age/.65);
   fly.position.lerpVectors(from,to,k);fly.position.y+=Math.sin(k*Math.PI)*.84;
   fly.scale.setScalar(1+.65*Math.sin(k*Math.PI)-k**6);
   fly.rotation.z=k*(move.action==='drink'?2.28:tau);
  }
  streak.visible=pulse&&age>.14&&age<.46;
  if(streak.visible){
   point.lerpVectors(center.position,to,ease((age-.14)*5));
   direction.subVectors(point,center.position);
   streak.scale.set(move.amp?2:1,direction.length(),move.amp?2:1);
   streak.position.lerpVectors(center.position,point,.5);
   streak.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  burst.visible=age>.3&&age<1.03;
  if(burst.visible){
   burst.position.copy(to);
   const k=ease(elapsed/.73),reach=blast?(move.amp?2.4:1.6):.94;
   shards.forEach((s,i)=>{
    const a=i*2.399,l=k*reach*(.6+(i%4)*.14);
    s.position.set(l*Math.cos(a),l*(i%9*.36-1)-1.6*k*k,l*Math.sin(a));
    s.scale.setScalar((1-k)*(.05+.026*(i%3)));s.rotation.set(i+t*5,a+t*4,a);
   });
  }
  renderer.render(scene,camera);
 }
 frame=requestAnimationFrame(animate);
 return {update,select(id){selected=id},destroy(){
  closed=true;cancelAnimationFrame(frame);observer.disconnect();
  canvas.removeEventListener('pointermove',over);canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('click',click);
  for(const t of targets)if(t.avatar)disposeCubeModel(t.avatar);
  resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();
 }};
}
