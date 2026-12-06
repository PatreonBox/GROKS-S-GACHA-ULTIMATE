import {createGeometry,rendererFor,viewMatrix,cssOrientation} from './scene-gl.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {paintArenaWorld} from './arena-world-models.js';
import {arenaPoint} from './arena-stage.js';
import {prepareImpactParticles} from './combat-particles.js';

const activeViews=new WeakMap();
export function arenaWorldView(field){return activeViews.get(field)}
const identity=()=>new DOMMatrixReadOnly();
const matrix=css=>css==='none'?identity():new DOMMatrixReadOnly(css);

export function createArenaViewport(){
 const surface=document.createElement('canvas');surface.className='arena-gpu';surface.setAttribute('aria-hidden','true');
 const graphicsNotice=document.createElement('p');
 graphicsNotice.className='scene-graphics-note';graphicsNotice.setAttribute('role','status');
 const renderer=rendererFor(surface,{onGraphicsChange(state){
  updateGraphicsNotice(graphicsNotice,state);
  measure=true;
 }});
 if(!renderer)return null;
 const canvas=renderer.canvas;
 const deck=createGeometry(),effects=createGeometry();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let field=null,world=null,frame=0,observer=null,visual=null,previous='',lastFrame=-Infinity,lastDeck=-Infinity,slots=[],gateY,measure=true,tint='#76e8dc';

 function detach(){
  cancelAnimationFrame(frame);frame=0;observer?.disconnect();observer=null;
  if(field){
   activeViews.delete(field);field.classList.remove('has-gpu-arena');
  }
  field=null;world=null;visual=null;renderer.detach();graphicsNotice.remove();
 }
 function attach(host){
  if(field===host)return;
  detach();if(!host||!renderer)return;
  field=host;world=field.querySelector('.arena-world');if(!world){detach();return}
  if(!reduced)prepareImpactParticles();
  field.prepend(canvas,graphicsNotice);updateGraphicsNotice(graphicsNotice,renderer.graphicsState);
  activeViews.set(field,{setEffect(draw){visual=draw}});
  tint=getComputedStyle(field.closest('.live-field')).getPropertyValue('--arena').trim()||'#79d7ec';
  previous='';lastDeck=lastFrame=-Infinity;measure=true;
  observer=new ResizeObserver(()=>{measure=true});observer.observe(field);observer.observe(world);
  frame=requestAnimationFrame(render);
 }
 function updateSlots(){
  gateY=arenaPoint(world.querySelector('.versus'),world).y;
  slots=[...world.querySelectorAll('.arena-slot')].map(element=>{
   const button=element.querySelector('.fighter'),body=element.querySelector('.arena-card-body');
   const center=arenaPoint(body,world);
   return {...center,body,button,w:body.offsetWidth,h:body.offsetHeight,
    tint:getComputedStyle(element).getPropertyValue('--unit').trim(),team:button.dataset.unit.split('-')[0],
    selected:button.classList.contains('acting')||button.classList.contains('targeted'),down:button.classList.contains('down')};
  });
 }
 function render(now){
  if(!field||!world||!renderer)return;
  if(!field.isConnected){detach();return}
  const css=getComputedStyle(world).transform,animating=!!visual||field.classList.contains('camera-locked');
  const changed=previous!==css;
  if(!measure&&renderer.kind==='software'&&now-lastFrame<30){frame=requestAnimationFrame(render);return}
  if(!measure&&!animating&&!changed&&now-lastFrame<(reduced?350:85)){frame=requestAnimationFrame(render);return}
  if(measure)updateSlots();
  const width=field.clientWidth,height=field.clientHeight;
  if(!width||!height){frame=requestAnimationFrame(render);return}
  const dpr=Math.min(renderer.kind==='software'?.86:1.75,devicePixelRatio||1),w=Math.round(width*dpr),h=Math.round(height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;measure=true}
  const style=getComputedStyle(field),worldW=world.offsetWidth,worldH=world.offsetHeight;
  const center=[worldW/2,worldH/2],rot=cssOrientation(matrix(css));
  const clip=viewMatrix({width,height,origin:[...center,0],center:[world.offsetLeft+center[0],world.offsetTop+center[1]],
   vanish:style.perspectiveOrigin.split(' ').map(Number.parseFloat),lens:Number.parseFloat(style.perspective)||1200,rot});
  if(measure||now-lastDeck>(reduced?2000:180)){
   deck.reset();
   paintArenaWorld(deck,{width:worldW,height:worldH,tint,clock:reduced?0:now/1000,slots,gateY,
    scenery:!!field.closest('.has-campaign-scenery')});
   lastDeck=now;
  }
  effects.reset();
  if(visual&&visual(now,effects,renderer,rot)===false)visual=null;
  if(renderer.render(clip,[deck,effects])){
   field.classList.add('has-gpu-arena');lastFrame=now;previous=css;measure=false;
  }else{
   field.classList.remove('has-gpu-arena');
  }
  frame=requestAnimationFrame(render);
 }
 return {attach,detach,refresh(){measure=true}};
}
