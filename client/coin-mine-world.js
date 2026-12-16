import {lowDetail,pixelRatio} from '../web/render-quality.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

let models;
function loadModels(){
 const loader=new GLTFLoader();
 const model=name=>loader.loadAsync('/interface-art/mine/'+name+'.glb').then(file=>file.scene);
 return models??=Promise.all([model('star-coin'),model('wooden-plank')]).catch(error=>{
  models=null;
  throw error;
 });
}

export function coinMineStudio(canvas,coinTarget){
 const host=canvas.parentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let renderer;
 try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!lowDetail(),powerPreference:'low-power'});
 }catch{return null}
 renderer.setClearColor(0,0);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.05,12);
 camera.position.set(0,.48,4);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xfff4d4,0xb49162,2.15));
 const light=(color,strength,position)=>{
  const source=new THREE.DirectionalLight(color,strength);source.position.set(...position);scene.add(source);
 };
 light(0xffecc0,2.25,[-1,2,4]);
 light(0xffbb55,1.65,[2,1,-3]);
 light(0xc4dcff,.67,[2,-.25,1]);
 const pivot=new THREE.Group();scene.add(pivot);
 let coin,plank,frame=0,start=0,last=0,lost=false,visible=false,closed=false,sized=false;
 const springs=Array.from({length:4},()=>({offset:0,speed:0}));
 const schedule=()=>{
  if(!frame&&!closed&&!lost&&visible&&!document.hidden&&coin)frame=requestAnimationFrame(draw);
 };
 function size(){
  const width=canvas.clientWidth,height=canvas.clientHeight,diameter=coinTarget.offsetWidth;
  if(!width||!height||!diameter)return false;
  const ratio=Math.min(pixelRatio(),1.5,Math.sqrt(420000/(width*height)));
  renderer.setDrawingBufferSize(width,height,ratio);
  camera.left=-width/diameter/2;camera.right=-camera.left;
  camera.top=height/diameter/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();
  plank.scale.set(Math.min(width*.85/diameter,2.2),1.8,.81);
  sized=true;
  return true;
 }
 function draw(now){
  frame=0;
  if(!sized&&!size())return;
  const calm=reduced.matches;
  start||=now;
  const dt=last?Math.min(.032,(now-last)/1000):0,t=(now-start)/1000;last=now;
  for(const spring of springs){
   if(calm){spring.offset=spring.speed=0;continue}
   spring.speed+=(-148*spring.offset-13*spring.speed)*dt;
   spring.offset+=spring.speed*dt;
  }
  const [pitch,yaw,lift,spin]=springs.map(spring=>spring.offset);
  pivot.position.y=lift+(calm?0:Math.sin(t*2.2)*.021);
  pivot.rotation.set(pitch+(calm?0:.062*Math.sin(t*1.7)),yaw+(calm?-.11:-.1+.19*Math.sin(t*1.55)),spin,'YXZ');
  renderer.render(scene,camera);
  host.dataset.mine3d='';
  if(!calm)schedule();
 }
 function resize(){sized=false;schedule()}
 function sleep(){cancelAnimationFrame(frame);frame=0;last=0}
 const onResize=new ResizeObserver(resize),onView=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)schedule();else sleep();
 });
 onResize.observe(host);onView.observe(host);
 const resume=()=>{if(document.hidden)sleep();else schedule()};
 document.addEventListener('visibilitychange',resume);
 reduced.addEventListener('change',schedule);
 const contextLost=event=>{event.preventDefault();lost=true;sleep();delete host.dataset.mine3d};
 const contextRestored=()=>{lost=false;resize()};
 canvas.addEventListener('webglcontextlost',contextLost);
 canvas.addEventListener('webglcontextrestored',contextRestored);
 loadModels().then(([star,wood])=>{
  if(closed)return;
  coin=star.clone();
  plank=wood.clone();plank.position.set(0,-.66,.06);plank.rotation.set(.26,-.075,0);
  pivot.add(coin);scene.add(plank);
  schedule();
 }).catch(()=>dispose());
 function dispose(){
  if(closed)return;
  closed=true;sleep();onResize.disconnect();onView.disconnect();
  document.removeEventListener('visibilitychange',resume);
  reduced.removeEventListener('change',schedule);
  canvas.removeEventListener('webglcontextlost',contextLost);
  canvas.removeEventListener('webglcontextrestored',contextRestored);
  delete host.dataset.mine3d;
  renderer.dispose();renderer.forceContextLoss();
 }
 return {tap(x,y){
  if(reduced.matches||!coin)return;
  const impulses=[y*4.6-1.2,x*8.8+2.6,2.05,-x*3.1+.73];
  springs.forEach((spring,i)=>{spring.speed=THREE.MathUtils.clamp(spring.speed+impulses[i],-12,12)});
  schedule();
 },dispose};
}
