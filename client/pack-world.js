import {lowDetail,pixelRatio} from '../web/render-quality.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {tintPackBack} from '../web/pack-back-color.js';

const radians=THREE.MathUtils.degToRad;
const clamp=THREE.MathUtils.clamp;
const loader=new GLTFLoader();
const smoothstep=THREE.MathUtils.smoothstep;
const pileStep=extra=>Math.min(.067,.23/Math.max(1,extra));
const idlePull={grip:.5,sweep:0,rise:0,force:0};

function releaseAsset(scene){
 const textures=new Set(),materials=new Set(),geometries=new Set();
 scene.traverse(object=>{
  if(!object.isMesh)return;
  geometries.add(object.geometry);materials.add(object.material);
 });
 for(const material of materials){
  for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
  material.dispose();
 }
 const images=new Set();
 for(const texture of textures){images.add(texture.image);texture.dispose()}
 for(const image of images)image?.close?.();
 for(const geometry of geometries)geometry.dispose();
}

// A soft studio reflection keeps the metallic inks readable as the pouch turns.
function studioLight(){
 const width=128,height=64,data=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height;
  const strips=Math.exp(-((u-.24)**2)/.003)+.65*Math.exp(-((u-.7)**2)/.004);
  const shade=clamp(.17+.24*v+.68*strips*Math.sin(v*Math.PI),0,1);
  const i=(y*width+x)*4;
  data[i]=shade*255;data[i+1]=shade*249;data[i+2]=shade*242;data[i+3]=255;
 }
 const texture=new THREE.DataTexture(data,width,height);
 texture.mapping=THREE.EquirectangularReflectionMapping;texture.needsUpdate=true;
 return texture;
}

// The Godly halo is a separate decoration, above the gap in the foil seal mesh.
function separateHalo(scene){
 const seal=scene.getObjectByName('Seal'),mesh=seal.geometry;
 const {position}=mesh.attributes,{array:triangles}=mesh.index;
 const strip=[],halo=[],split=scene.userData.lip+.09;
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
  const face=Math.min(position.getY(a),position.getY(b),position.getY(c))>split?halo:strip;
  face.push(a,b,c);
 }
 if(!halo.length||!strip.length)return;
 const shape=mesh.clone();shape.setIndex(halo);mesh.setIndex(strip);
 const ornament=new THREE.Mesh(shape,seal.material);
 ornament.name='Halo';scene.add(ornament);
}

export function packStudio(){
 const canvas=document.createElement('canvas');
 canvas.className='pack-model-canvas';canvas.setAttribute('aria-hidden','true');
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!lowDetail(),powerPreference:'low-power'})}
 catch{return {show(){}}}
 renderer.setClearColor(0,0);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,16);
 camera.position.z=4;
 scene.environment=studioLight();scene.environmentIntensity=.72;
 scene.add(new THREE.HemisphereLight(0xfff9f0,0x9cb3ce,1.35));
 const key=new THREE.DirectionalLight(0xfff5e0,1.7);key.position.set(-2,3,4);scene.add(key);
 const rim=new THREE.DirectionalLight(0xc5dcff,1.05);rim.position.set(2,1,-2);scene.add(rim);
 const glint=new THREE.PointLight(0xfff1d7,0,.88);scene.add(glint);
 const rig=new THREE.Group();scene.add(rig);
 const cache=new Map(),pending=new Map();
 const printAnisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const cardGeometry=new THREE.BoxGeometry(1,1,1);
 const cardMaterials=[0xcecfde,0x343145,0xf3dfab,0x383c55].map(color=>new THREE.MeshStandardMaterial({color,roughness:.66}));
 let state=null,source=null,front=null,lip,halfWidth,stock=null;
 let seal=null,flat=null,normals=null,lastPeel=null,pouch=null,pouchRim=[];
 let frame=0,generation=0,lost=false,lastCount=0,lastCurl='';
 let sized=false,fitCount=0,bufferWidth=0,bufferHeight=0,bufferRatio=0;
 const observer=new ResizeObserver(()=>{sized=false;schedule()});
 function schedule(){if(!frame&&!lost&&state)frame=requestAnimationFrame(draw)}
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();lost=true;state?.element.removeAttribute('data-rendered');
 });
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;schedule()});
 function clearModel(){
  seal?.geometry.dispose();pouch?.geometry.dispose();
  rig.clear();front=null;stock=null;seal=null;pouch=null;flat=null;normals=null;lastPeel=null;pouchRim=[];source=null;lastCount=0;lastCurl='';
 }
 function trimCache(){
  for(const [key,entry] of cache){
   if(cache.size<=3)break;
   if(entry!==source&&key!==state?.asset){cache.delete(key);releaseAsset(entry)}
  }
 }
 async function asset(url){
  if(cache.has(url)){
   const entry=cache.get(url);cache.delete(url);cache.set(url,entry);return entry;
  }
  if(!pending.has(url)){
   const task=loader.loadAsync(url+'.glb').then(file=>{
    const entry=file.scene;
    if(url.endsWith('/godly'))separateHalo(entry);
    entry.traverse(obj=>{
     if(!obj.isMesh)return;
     obj.frustumCulled=false;
     obj.material.metalness*=.76;
     if(obj.material.map)obj.material.map.anisotropy=printAnisotropy;
    });
    const print=entry.getObjectByName('Pouch')?.material.map,original=print?.image;
    const tinted=tintPackBack(original,url);
    if(tinted){
     print.image=tinted;print.needsUpdate=true;original.close?.();
    }
    cache.set(url,entry);trimCache();return entry;
   }).finally(()=>pending.delete(url));
   pending.set(url,task);
  }
  return pending.get(url);
 }
 function build(sourceModel){
  clearModel();source=sourceModel;
  front=source.clone(true);rig.add(front);
  lip=source.userData.lip;halfWidth=source.userData.halfWidth;
  if(state.mode!=='preview'){
   pouch=front.getObjectByName('Pouch');pouch.geometry=pouch.geometry.clone();
   const body=pouch.geometry.attributes.position;
   if(state.mode==='sealed')body.setUsage(THREE.DynamicDrawUsage);
   // The sealed sides and bottom stay still while the mouth yields behind the cut.
   for(let i=0;i<body.count;i++){
    const y=body.getY(i),yieldAt=smoothstep(y,lip-.16,lip);
    if(yieldAt)pouchRim.push({i,x:body.getX(i),y,z:body.getZ(i),yieldAt});
   }
   const strip=front.getObjectByName('Seal');
   if(state.mode==='open'){strip.visible=false}
   else{
    seal=strip;seal.geometry=strip.geometry.clone();
    const {position,normal}=seal.geometry.attributes;
    position.setUsage(THREE.DynamicDrawUsage);normal.setUsage(THREE.DynamicDrawUsage);
    flat=position.array.slice();normals=normal.array.slice();lastPeel=new Float32Array(position.count);
   }
   stock=new THREE.Group();
   for(let i=0;i<state.cardCount;i++){
    const card=new THREE.Mesh(cardGeometry,cardMaterials[i%cardMaterials.length]);
    card.scale.set(halfWidth*(1.78-i*.009),.47,.005);
    const offset=i-(state.cardCount-1)/2;
    card.position.set(offset*.002,lip-.235+i*.005,offset*.005);
    stock.add(card);
   }
   front.add(stock);
  }
  lastCount=1;
 }
 function pile(){
  const {count}=state;
  if(lastCount===count)return;
  while(lastCount<count){
   const copy=source.clone(true),halo=copy.getObjectByName('Halo');
   if(halo)halo.visible=false;
   rig.add(copy);lastCount++;
  }
  while(lastCount>count){rig.remove(rig.children[lastCount-1]);lastCount--}
  const step=pileStep(count-1);
  for(let i=1;i<count;i++){
   const pack=rig.children[i];
   pack.position.set(i*step,-i*.007,-i*.042);
   pack.rotation.z=-i*.014;
  }
 }
 function bend(pull,gust,age){
  const {progress:p,leftTear,rightTear}=state;
  const stamp=leftTear+'/'+rightTear+'/'+p+'/'+state.direction+'/'+state.pullAt;
  if(!pouch||(!gust&&stamp===lastCurl))return;
  lastCurl=gust?'':stamp;
  const span=halfWidth*2,body=pouch.geometry.attributes.position,open=smoothstep(p,.86,1);
  const leftCut=leftTear-.5,rightCut=rightTear-.5;
  // The mouth follows both cuts and flexes just before the seal separates.
  for(const {i,x,y,z,yieldAt} of pouchRim){
   const cut=Math.max(leftCut-x/span,rightCut+x/span);
   const rim=Math.max(smoothstep(cut,0,.17),open)*yieldAt;
   body.setXYZ(i,x,y-.031*rim,z+Math.sign(z)*.016*rim);
  }
  body.needsUpdate=true;
  if(!seal)return;
  const pos=seal.geometry.attributes.position,nor=seal.geometry.attributes.normal;
  for(let i=0;i<pos.count;i++){
   const k=i*3,x=flat[k],y=flat[k+1],z=flat[k+2];
   const left=leftCut-x/span,right=rightCut+x/span;
   const peel=Math.max(0,left,right),d=left>=right?1:-1;
   if(!peel&&!lastPeel[i])continue;
   lastPeel[i]=peel;
   const pulled=d===state.direction,force=pulled?pull.force:0;
   const angle=peel*(1.69+.62*force);
   const lever=peel*span,lift=y-lip,c=Math.cos(angle),s=Math.sin(angle);
   const loose=peel*peel;
   const wave=pulled?Math.sin(age*.042+(x/span+.5-pull.grip)*11)*gust:0;
   pos.setXYZ(i,x+d*(lever*(1-c)+lift*s)+(pulled?pull.sweep*.19*loose:0),
    y+lever*s*.34+lift*(c-1)+(pulled?loose*(pull.rise*.22+force*.10+wave*.075):0),
    z+loose*(.072+force*.085+wave*.12));
   const nx=normals[k],ny=normals[k+1];
   nor.setXYZ(i,c*nx+d*s*ny,-d*s*nx+c*ny,normals[k+2]);
  }
  pos.needsUpdate=true;nor.needsUpdate=true;
 }
 function fitCamera(extra){
  if(sized&&fitCount===extra)return true;
  const host=state.element,hostWidth=host.clientWidth,hostHeight=host.clientHeight;
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height||!hostWidth||!hostHeight)return false;
  const preview=state.mode==='preview';
  const ratio=Math.min(pixelRatio(),preview?1.6:2.25,Math.sqrt((preview?480_000:1_600_000)/(width*height)));
  if(width!==bufferWidth||height!==bufferHeight||ratio!==bufferRatio){
   renderer.setDrawingBufferSize(width,height,ratio);bufferWidth=width;bufferHeight=height;bufferRatio=ratio;
  }
  const visibleHeight=Math.max(1.025,(halfWidth*2+extra*pileStep(extra))*hostHeight/hostWidth);
  const h=height/hostHeight*visibleHeight,w=h*width/height;
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
  sized=true;fitCount=extra;
  return true;
 }
 function draw(now){
  frame=0;
  if(lost||!source||!state||!state.element.isConnected)return;
  pile();
  const extra=lastCount-1;
  if(!fitCamera(extra))return;
  const p=state.progress;
  rig.position.set(-extra*pileStep(extra)/2,0,0);
  // Screen-space pitch stays under the pointer even after the pack turns over.
  if(state.mode==='preview')rig.rotation.set(-radians(state.pitch),radians(state.yaw),radians(3),'XYZ');
  else rig.rotation.set(radians(state.pitch),radians(state.yaw),radians(1),'YXZ');
  const highlight=state.mode==='sealed'&&state.highlight;
  glint.intensity=highlight ? .065*(1-smoothstep(p,.02,.21)) : 0;
  if(highlight)glint.position.set(rig.position.x+highlight.x*halfWidth*.92,-highlight.y*.39,.285);
  if(stock){
   stock.visible=state.cardsLeft>0&&p>.03;
   stock.children.forEach((card,index)=>{card.visible=index<state.cardsLeft});
   stock.position.y=-.030+.018*THREE.MathUtils.smoothstep(p,.77,1);
   front.rotation.z=-state.direction*Math.sin(p*Math.PI)*.032;
  }
  const pull=state.pull??idlePull;
  const age=Math.max(0,(state.releasedAt||now)-(state.pullAt??now));
  const gust=state.releasedAt?0:pull.force*clamp(1-age/260,0,1);
  bend(pull,gust,age);
  if(seal){
   const fly=state.releasedAt?clamp((now-state.releasedAt)/425,0,1):0;
   const drift=pull.sweep||-state.direction*.52;
   const flutter=Math.sin(fly*25)*Math.sin(fly*Math.PI)*pull.force;
   seal.visible=state.mode!=='open'&&fly<1;
   seal.position.set(drift*fly*(.69+pull.force*.32),(.17+pull.rise*.18+pull.force*.10)*Math.sin(Math.PI*fly)-.22*fly*fly+flutter*.045,
    .2*fly+flutter*.065);
   seal.rotation.set(.8*fly+flutter*.49,drift*.62*fly+flutter*.24,drift*fly*(1.65+pull.force*.71));
   if(seal.visible&&(state.releasedAt||gust>0))schedule();
  }
  renderer.render(scene,camera);
  state.element.setAttribute('data-rendered','');
 }
 return {show(next){
  if(state===next){schedule();return}
  generation++;const ticket=generation;
  const reuse=source&&state?.mode==='sealed'&&next?.mode==='open'&&state.asset===next.asset&&state.cardCount===next.cardCount;
  if(reuse)next.direction=state.direction;
  observer.disconnect();state?.element.removeAttribute('data-rendered');
  if(!reuse)clearModel();
  canvas.remove();state=next;sized=false;
  if(!state)return;
  state.element.append(canvas);observer.observe(state.element);
  if(reuse){schedule();return}
  asset(state.asset).then(model=>{
   if(ticket!==generation||!state?.element.isConnected)return;
   build(model);schedule();
  }).catch(()=>{if(ticket===generation){canvas.remove()}});
 }};
}
