import {createGeometry,rendererFor} from './scene-gl.js';
import {arenaProjectionMatrix} from './arena-world-models.js';
import {prepareImpactParticles} from './combat-particles.js';

const activeViews=new WeakMap();
export function arenaWorldView(field){return activeViews.get(field)}

// The printed board and cards move together in CSS. Only a playing attack needs a drawing surface.
export function createArenaViewport(){
 const effects=createGeometry();
 let field,world,renderer,layer,visual,frame=0,last=0;
 function clear(){
  cancelAnimationFrame(frame);frame=0;visual=null;
  if(layer)layer.hidden=true;
 }
 function render(now){
  frame=0;
  if(!field?.isConnected||!visual||document.hidden){clear();return;}
  const width=field.clientWidth,height=field.clientHeight;
  if(!width||!height){clear();return;}
  if(renderer.kind==='software'&&now-last<30){frame=requestAnimationFrame(render);return;}
  const ratio=Math.min(devicePixelRatio||1,renderer.kind==='software'?.8:1.5,Math.sqrt(1050000/(width*height)));
  const canvas=renderer.canvas,w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  const {matrix,rotation}=arenaProjectionMatrix(field,world,width,height);
  effects.reset();
  if(visual(now,effects,renderer,rotation)===false){clear();return;}
  renderer.render(matrix,[effects]);last=now;
  frame=requestAnimationFrame(render);
 }
 function setEffect(draw){
  if(!draw){clear();return;}
  if(!renderer){
   const canvas=document.createElement('canvas');canvas.className='arena-gpu';canvas.setAttribute('aria-hidden','true');
   renderer=rendererFor(canvas);
   if(!renderer)return;
   layer=document.createElement('div');layer.className='arena-effects-host';layer.setAttribute('aria-hidden','true');
   layer.append(renderer.canvas);field.prepend(layer);prepareImpactParticles();
  }
  layer.hidden=false;visual=draw;
  if(!frame)frame=requestAnimationFrame(render);
 }
 function detach(){
  clear();
  if(field){activeViews.delete(field);field.classList.remove('has-gpu-arena');}
  renderer?.dispose(true);layer?.remove();layer=renderer=null;field=world=null;
 }
 function attach(host){
  if(field===host)return;
  detach();if(!host)return;
  world=host.querySelector('.arena-world');if(!world)return;
  field=host;field.classList.add('has-gpu-arena');activeViews.set(field,{setEffect});
 }
 return {attach,detach,refresh(){if(visual&&!frame)frame=requestAnimationFrame(render);}};
}
