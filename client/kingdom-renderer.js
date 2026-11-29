import * as THREE from 'three';
import {Projector} from 'three/addons/renderers/Projector.js';
import {graphicsLayer} from '../web/graphics-view.js';

// Both renderers use the same camera, transforms and raycast targets. Dropping
// small scenery details on the CPU keeps placement and resident picks aligned.
export function kingdomRenderer(canvas,options={}){
 const attributes={alpha:Boolean(options.alpha),antialias:true,depth:true,stencil:false,powerPreference:'low-power'};
 let graphics;
 function report(state,mode){
  if(state===graphics)return;
  graphics=state;
  canvas.dataset.renderer=mode;
  options.onGraphicsChange?.(state);
 }
 const context=drawingContext(canvas,'webgl2',attributes);
 let hardware;
 if(context&&!context.isContextLost()){
  try{hardware=new THREE.WebGLRenderer({canvas,context,...attributes});}catch{/* A valid 2D surface still supports the same controls. */}
 }
 if(!hardware){
  const direct=drawingContext(canvas,'2d',{alpha:attributes.alpha});
  const layer=direct?null:graphicsLayer(canvas),surface=layer?.canvas||canvas;
  const ctx=direct||drawingContext(surface,'2d',{alpha:attributes.alpha});
  if(!ctx){report('unavailable','unavailable');throw Error('This browser could not create a drawing surface for the Kingdom.');}
  const software=canvasRenderer(surface,ctx),dispose=software.dispose,draw=software.render;
  software.render=(scene,camera)=>{layer?.show();draw(scene,camera);};
  software.dispose=()=>{layer?.hide();dispose();};
  report('software','software');
  return software;
 }

 const draw=hardware.render.bind(hardware),setSize=hardware.setSize.bind(hardware);
 const setRatio=hardware.setPixelRatio.bind(hardware),dispose=hardware.dispose.bind(hardware);
 let layer,fallback,lastScene,lastCamera,width=canvas.width,height=canvas.height,ratio=1,closed=false;
 function contextLost(event){
  event?.preventDefault();
  if(closed||graphics!=='webgl')return;
  layer=graphicsLayer(canvas);
  const ctx=drawingContext(layer.canvas,'2d',{alpha:attributes.alpha});
  if(!ctx){layer=null;report('unavailable','unavailable');return;}
  fallback=canvasRenderer(layer.canvas,ctx);
  fallback.setPixelRatio(ratio);
  fallback.setSize(width,height);
  hardware.software=true;
  report('recovering','software');
  if(event&&lastScene&&!canvas.ownerDocument.hidden&&canvas.clientWidth&&canvas.clientHeight){
   layer.show();fallback.render(lastScene,lastCamera);
  }
 }
 function contextRestored(){
  if(closed)return;
  hardware.software=false;
  if(lastScene&&!canvas.ownerDocument.hidden&&canvas.clientWidth&&canvas.clientHeight)hardware.render(lastScene,lastCamera);
 }
 canvas.addEventListener('webglcontextlost',contextLost);
 canvas.addEventListener('webglcontextrestored',contextRestored);
 hardware.setSize=(w,h,updateStyle)=>{
  width=w;height=h;setSize(w,h,updateStyle);
  fallback?.setSize(w,h);
 };
 hardware.setPixelRatio=value=>{
  ratio=value;fallback?.setPixelRatio(value);setRatio(value);
 };
 hardware.render=(scene,camera)=>{
  if(closed)return;
  lastScene=scene;lastCamera=camera;
  if(context.isContextLost()){
   contextLost();
   if(fallback){layer.show();fallback.render(scene,camera);}
   return;
  }
  draw(scene,camera);
  if(graphics!=='webgl'){
   fallback?.dispose();fallback=null;layer?.hide();layer=null;
   hardware.software=false;report('webgl','webgl');
  }
 };
 hardware.dispose=()=>{
  closed=true;lastScene=null;lastCamera=null;
  canvas.removeEventListener('webglcontextlost',contextLost);
  canvas.removeEventListener('webglcontextrestored',contextRestored);
  fallback?.dispose();layer?.hide();dispose();
 };
 report('webgl','webgl');
 return hardware;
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
