import {lowDetail} from '../web/render-quality.js';
import * as THREE from 'three';
import {Projector} from 'three/addons/renderers/Projector.js';
import {graphicsLayer} from '../web/graphics-view.js';

// Both renderers use the same camera, transforms and raycast targets. Dropping
// small scenery details on the CPU keeps placement and resident picks aligned.
export function kingdomRenderer(canvas,options={}){
 const attributes={alpha:Boolean(options.alpha),antialias:!lowDetail(),depth:true,stencil:false,powerPreference:'low-power'};
 let hardware=null,context=null,software=null,layer=null,graphics='',closed=false;
 let width=canvas.width,height=canvas.height,ratio=1,lastScene,lastCamera,nextAttempt=0,failures=0;
 const view={domElement:canvas,shadowMap:{},get software(){return graphics!=='webgl';},
  setPixelRatio(n){ratio=n;hardware?.setPixelRatio(n);software?.setPixelRatio(n);},
  setSize(w,h,updateStyle=false){width=w;height=h;hardware?.setSize(w,h,updateStyle);software?.setSize(w,h);},
  render,dispose};
 function report(state){
  if(graphics===state)return;
  graphics=state;canvas.dataset.renderer=state==='webgl'?'webgl':'software';
  options.onGraphicsChange?.(state);
 }
 function openHardware(){
  context=drawingContext(canvas,'webgl2',attributes);
  if(!context||context.isContextLost())return false;
  try{
   hardware=new THREE.WebGLRenderer({canvas,context,...attributes});
   for(const name of ['outputColorSpace','toneMapping','toneMappingExposure'])if(view[name]!==undefined)hardware[name]=view[name];
   Object.assign(hardware.shadowMap,view.shadowMap);
   hardware.setPixelRatio(ratio);hardware.setSize(width,height,false);
   return true;
  }catch{return false;}
 }
 function fallback(state){
  if(!software){
   layer=graphicsLayer(canvas);
   const ctx=drawingContext(layer.canvas,'2d',{alpha:attributes.alpha});
   if(!ctx)throw Error('This browser could not create a Kingdom drawing surface.');
   software=canvasRenderer(layer.canvas,ctx);software.setPixelRatio(ratio);software.setSize(width,height);
  }
  nextAttempt=performance.now()+Math.min(60000,4000*2**Math.min(failures++,4));report(state);
 }
 function render(scene,camera){
  if(closed)return;
  lastScene=scene;lastCamera=camera;
  if(!hardware&&performance.now()>=nextAttempt&&!openHardware())fallback('software');
  if(hardware&&!context.isContextLost()){
   // Keep the same color, shadow and exposure settings across a driver restart.
   if(graphics!=='webgl'||hardware.toneMapping!==view.toneMapping){
    for(const name of ['outputColorSpace','toneMapping','toneMappingExposure'])if(view[name]!==undefined)hardware[name]=view[name];
    Object.assign(hardware.shadowMap,view.shadowMap);
   }
   hardware.render(scene,camera);
   if(!context.isContextLost()){
    if(layer){layer.hide();layer=null;software.dispose();software=null;}
    failures=0;report('webgl');return;
   }
  }
  if(!software)fallback('recovering');
  software.render(scene,camera);layer.show();
 }
 function lost(event){
  event.preventDefault();if(closed)return;
  fallback('recovering');
  if(lastScene&&!canvas.ownerDocument.hidden&&canvas.clientWidth&&canvas.clientHeight){
   software.render(lastScene,lastCamera);layer.show();
  }
 }
 function restored(){
  if(closed)return;
  if(lastScene&&!canvas.ownerDocument.hidden&&canvas.clientWidth&&canvas.clientHeight)render(lastScene,lastCamera);
 }
 function dispose(){
  if(closed)return;closed=true;lastScene=lastCamera=null;
  canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);
  layer?.hide();software?.dispose();hardware?.dispose();
  if(context&&!context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext();
 }
 if(openHardware())report('webgl');else fallback('software');
 canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
 return view;
}

function drawingContext(canvas,mode,attributes){
 try{return canvas.getContext(mode,attributes);}catch{return null;}
}

function mappedTriangle(ctx,img,uv,a,b,c,joinEdges){
 if(!img?.width||!img.height||img.complete===false)return;
 const x0=uv[0].x*img.width,y0=(1-uv[0].y)*img.height;
 const s=uv[1].x*img.width-x0,t=(1-uv[1].y)*img.height-y0;
 const u=uv[2].x*img.width-x0,v=(1-uv[2].y)*img.height-y0,det=s*v-u*t;
 if(Math.abs(det)<.001)return;
 const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;
 const xx=(dx*v-ex*t)/det,yx=(dy*v-ey*t)/det,xy=(ex*s-dx*u)/det,yy=(ey*s-dy*u)/det;
 if(joinEdges){
  // A narrow overlap prevents the antialiased Canvas clips from showing the
  // backdrop through shared edges. Keep the UV transform tied to the vertices.
  const side=Math.sign(dx*ey-dy*ex)*.65;
  const ab=side/(Math.hypot(dx,dy)||1),bc=side/(Math.hypot(ex-dx,ey-dy)||1),ca=side/(Math.hypot(ex,ey)||1);
  const abX=dy*ab,abY=-dx*ab,bcX=(ey-dy)*bc,bcY=(dx-ex)*bc,caX=-ey*ca,caY=ex*ca;
  ctx.beginPath();ctx.moveTo(a.x+abX,a.y+abY);ctx.lineTo(b.x+abX,b.y+abY);
  ctx.lineTo(b.x+bcX,b.y+bcY);ctx.lineTo(c.x+bcX,c.y+bcY);
  ctx.lineTo(c.x+caX,c.y+caY);ctx.lineTo(a.x+caX,a.y+caY);ctx.closePath();
 }
 ctx.save();ctx.clip();ctx.transform(xx,yx,xy,yy,a.x-xx*x0-xy*y0,a.y-yx*x0-yy*y0);
 ctx.drawImage(img,0,0);ctx.restore();
}

function canvasRenderer(canvas,ctx){
 const projector=new Projector(),paint=new THREE.Color(),sun=new THREE.Vector3(-.46,.82,.54).normalize();
 const white=new THREE.Color(0xffffff),a={},b={},c={};
 const clockScreen=document.createElement('canvas');
 clockScreen.width=128;clockScreen.height=86;
 let screenKey,ratio=1;
 function tube(material){
  const {clock,playing,colorDisplay,outcome}=material.uniforms;
  const active=playing.value>0,clr=colorDisplay.value>0,t=active?Math.floor(clock.value*12):0;
  const key=[clr,t,Math.round(outcome.value*2)].join('/');
  if(key===screenKey)return clockScreen;
  screenKey=key;
  const screen=clockScreen.getContext('2d'),baseline=67;
  screen.fillStyle=clr?'#25416a':'#172f26';screen.fillRect(0,0,128,86);
  screen.strokeStyle=clr?'#8ec2dd':'#82bd79';screen.lineWidth=2;
  screen.beginPath();screen.moveTo(0,baseline);screen.lineTo(128,baseline);screen.stroke();
  screen.fillStyle=clr?'#f6be5c':'#9ad985';
  for(let i=0;i<3;i++){
   const x=(151+i*50-t*2%150)%150-8;
   screen.beginPath();screen.moveTo(x,baseline);screen.lineTo(x+5,baseline-11);screen.lineTo(x+10,baseline);screen.fill();
  }
  screen.fillStyle=clr?'#59edce':'#cfffb0';
  screen.fillRect(29,baseline-9-Math.abs(Math.sin(t*.145))*22,9,9);
  return clockScreen;
 }
 function xy(v,out){
  out.x=(v.positionScreen.x+1)*canvas.width/2;out.y=(1-v.positionScreen.y)*canvas.height/2;return out;
 }
 function render(scene,camera){
  const w=canvas.width,h=canvas.height;if(!w||!h)return;
  ctx.globalAlpha=1;
  if(scene.background?.isColor||scene.fog){ctx.fillStyle=(scene.background||scene.fog.color).getStyle();ctx.fillRect(0,0,w,h);}
  else ctx.clearRect(0,0,w,h);
  scene.traverseVisible(o=>{
   if(o.material?.uniforms?.colorDisplay)o.material.onBeforeRender(null,scene,camera,o.geometry,o);
  });
  const {elements}=projector.projectScene(scene,camera,true,true);
  for(const face of elements){
   const m=face.material;if(!m?.visible||m.opacity<=.01)continue;
   if(!face.v1){
    const image=m.map?.image;
    if(image?.width&&image.complete!==false){
     const sw=Math.abs(face.scale.x)*w/2,sh=Math.abs(face.scale.y)*h/2;
     ctx.globalAlpha=m.opacity;ctx.drawImage(image,(face.x+1)*w/2-sw/2,(1-face.y)*h/2-sh/2,sw,sh);
    }
    continue;
   }
   xy(face.v1,a);xy(face.v2,b);
   ctx.globalAlpha=m.opacity;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
   if(!face.v3){ctx.strokeStyle=(m.color||white).getStyle();ctx.lineWidth=Math.max(1,ratio);ctx.stroke();continue;}
   if(m.isShaderMaterial&&!m.uniforms?.colorDisplay)continue;
   xy(face.v3,c);ctx.lineTo(c.x,c.y);ctx.closePath();
   paint.copy(m.color||white);
   // The software projector reads RGB triples. The trail uses RGBA to fade its edges in WebGL.
   if(m.userData.cpuColor)paint.multiply(m.userData.cpuColor);
   else if(m.vertexColors)paint.multiply(face.color);
   if(!m.isMeshBasicMaterial)paint.multiplyScalar(.61+.55*Math.max(0,face.normalModel.dot(sun)));
   const map=m.uniforms?.colorDisplay?tube(m):m.userData.cpuTexture?m.map?.image:null;
   if(!map||!m.transparent){ctx.fillStyle=paint.getStyle();ctx.fill();}
   if(map)mappedTriangle(ctx,map,face.uvs,a,b,c,m.userData.cubeFace);
  }
  ctx.globalAlpha=1;
 }
 return {software:true,shadowMap:{},render,setPixelRatio(n){ratio=Math.min(n,1);},
  setSize(w,h){
   const scale=Math.min(ratio,1000/Math.max(1,w,h)),width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
   if(canvas.width!==width)canvas.width=width;
   if(canvas.height!==height)canvas.height=height;
  },
  dispose(){clockScreen.width=clockScreen.height=0;}};
}
