import {createGeometry,rendererFor} from './scene-gl.js';
import {arenaProjectionMatrix} from './arena-world-models.js';

const activeViews=new WeakMap();
export function arenaWorldView(field){return activeViews.get(field)}

// The printed board and cards move together in CSS. Only a playing attack needs a drawing surface.
export function createArenaViewport(){
 const effects=createGeometry();
 const meshes=[effects];
 let field,world,renderer,layer,visual,fallback,projection,cameraMotion,frame=0,warmup=0;
 const canPrewarm='requestIdleCallback' in window&&!matchMedia('(pointer:coarse)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sizeObserver=new ResizeObserver(()=>{projection=null});
 const cameraObserver=new MutationObserver(()=>{if(visual)invalidateCamera()});
 function invalidateCamera(){
  projection=null;cameraMotion=world.getAnimations().find(animation=>animation.transitionProperty==='transform');
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;visual=fallback=projection=cameraMotion=null;
  if(layer)layer.hidden=true;
 }
 function fitProjection(){
  const width=field.clientWidth,height=field.clientHeight;
  if(!width||!height)return null;
  const ratio=Math.min(devicePixelRatio||1,1.35,Math.sqrt(480_000/(width*height)));
  const canvas=renderer.canvas,w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  return arenaProjectionMatrix(field,world,width,height);
 }
 function useFallback(){
  const recover=fallback;
  clear();recover?.();
 }
 function render(now){
  frame=0;
  if(!field?.isConnected||!visual||document.hidden){clear();return}
  if(renderer.kind!=='webgl'){useFallback();return}
  const moving=cameraMotion?.playState==='running';
  if(!projection||cameraMotion)projection=fitProjection();
  if(!moving)cameraMotion=null;
  if(!projection){clear();return}
  const {matrix,rotation}=projection;
  effects.reset();
  if(visual(now,effects,renderer,rotation)===false){clear();return}
  if(!renderer.render(matrix,meshes)){useFallback();return}
  frame=requestAnimationFrame(render);
 }
 function prewarm(){
  warmup=0;
  if(!field?.isConnected||document.hidden)return;
  const canvas=document.createElement('canvas');canvas.className='arena-gpu';canvas.setAttribute('aria-hidden','true');
  renderer=rendererFor(canvas,{antialias:false,software:false,failIfMajorPerformanceCaveat:true});
  if(!renderer)return;
  layer=document.createElement('div');layer.className='arena-effects-host';layer.hidden=true;layer.setAttribute('aria-hidden','true');
  layer.append(renderer.canvas);field.prepend(layer);
 }
 function setEffect(draw,recover){
  if(!draw){clear();return false}
  if(renderer?.kind!=='webgl')return false;
  layer.hidden=false;visual=draw;fallback=recover;invalidateCamera();
  if(!frame)frame=requestAnimationFrame(render);
  return true;
 }
 function detach(){
  if(warmup){cancelIdleCallback(warmup);warmup=0}
  clear();sizeObserver.disconnect();cameraObserver.disconnect();
  if(field){activeViews.delete(field);field.classList.remove('has-gpu-arena');}
  renderer?.dispose(true);layer?.remove();layer=renderer=null;field=world=null;
 }
 function attach(host){
  if(field===host)return;
  detach();if(!host)return;
  world=host.querySelector('.arena-world');if(!world)return;
  field=host;field.classList.add('has-gpu-arena');activeViews.set(field,{setEffect});
  sizeObserver.observe(field);sizeObserver.observe(world);
  cameraObserver.observe(field,{attributes:true,attributeFilter:['style']});
  if(canPrewarm)warmup=requestIdleCallback(prewarm);
 }
 return {attach,detach,refresh(){if(visual&&!frame)frame=requestAnimationFrame(render);}};
}
