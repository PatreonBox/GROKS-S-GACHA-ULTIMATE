import {panelScale,panelMaxZ,panelTop,panelOffsets,paintPanelFaces} from './drill-platform.js';
import {drillPace,drillViewScale} from './drill-physics.js';
import {createGeometry,rendererFor,orientation,viewMatrix,rgba} from './scene-gl.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {paintDrillDeck,paintDrillWorld,gravityRise,portalCubeHeight} from './drill-world-models.js';
import {forgeImpactAge,recordForgeStrike} from './drill-forge-effects.js';
import {drillSprites} from './drill-sprites.js';
import {starterCube} from './cube-catalog.js';
import {arcadeCubePortrait} from './arcade-cube-art.js';

// Compose the actor pose with the playfield camera. Its detailed mesh stays on the GPU.
function drillActor(mesh,faceCanvas,glowCanvas){
 const matrix=new Float32Array(16),c=Math.cos(.22),s=Math.sin(.22);
 return {mesh,matrix,faceCanvas,glowCanvas,place(x,y,z,roll,scale,{width=1,height=1,straight=false}={}){
  const camera=this.camera,cr=Math.cos(roll),sr=Math.sin(roll);
  const yawCos=straight?1:c,yawSin=straight?0:s;
  for(let i=0;i<4;i++){
   const u=camera[i],v=camera[4+i],w=camera[8+i],right=cr*u-sr*w;
   matrix[i]=scale*width*(yawCos*right+yawSin*v);
   matrix[4+i]=scale*(yawCos*v-yawSin*right);
   matrix[8+i]=scale*height*(sr*u+cr*w);
   matrix[12+i]=x*u+y*v+z*w+camera[12+i];
  }
 }};
}

export function createDrillViewport(canvas,stage,avatar=starterCube,onForgeContact){
 const graphicsNotice=document.createElement('p');
 graphicsNotice.className='scene-graphics-note';graphicsNotice.setAttribute('role','status');
 const renderer=rendererFor(canvas,{onGraphicsChange(state){
  updateGraphicsNotice(graphicsNotice,state);redraw();
 }});
 if(!renderer)return null;
 if(renderer.canvas!==canvas)canvas.replaceWith(renderer.canvas);
 stage.append(graphicsNotice);updateGraphicsNotice(graphicsNotice,renderer.graphicsState);
 const surface=renderer.canvas;
 surface.tabIndex=0;
 surface.setAttribute('aria-label',canvas.getAttribute('aria-label'));
 const mesh=createGeometry(),deck=createGeometry(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,matrix=null,last=-Infinity,current=null,closed=false,actor=null;
 let strike=null,missAt=0,portalImpactAt=null,tailFrame=0,contactPlayed=false;
 let softwareBudget=150000,slowFrames=0,resizePending=false;
 const redraw=()=>{if(current)draw(current,true)};
 const load=url=>{const img=new Image();img.onload=redraw;img.src=url;return img};
 const kind=stage.dataset.drill,art=kind==='endurance'?{portals:drillSprites.portals.map(load)}:kind==='saw'?{saw:load(drillSprites.saw)}:{};
 let panel=null,travel=0,lastDistance=0;
 const panelImage=load('/training-art/blue-panel-faces.webp');
 const spikeAtlas=load('/training-art/spike-atlas.webp');
 const cubePortrait=arcadeCubePortrait(avatar,redraw);
 paintDrillDeck(deck);

 if(renderer.kind==='webgl'){
  import('/drill-avatar.js').then(({buildDrillPanel})=>buildDrillPanel(createGeometry(),{panelScale,panelMaxZ,panelTop})).then(model=>{
   if(closed)return;
   panel={...model,matrix:new Float32Array(16)};
   redraw();
  }).catch(()=>{/* The orthographic panel is already present. */});
  import('/drill-avatar.js').then(({buildDrillAvatar})=>buildDrillAvatar(avatar,createGeometry())).then(({mesh,faceCanvas,glowCanvas})=>{
   if(closed)return;
   actor=drillActor(mesh,faceCanvas,glowCanvas);
   if(current)draw(current,true);
  }).catch(()=>{/* The painted portrait also works without the detailed model bundle. */});
 }
 function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  const cap=renderer.kind==='software'?Math.min(.85,Math.sqrt(softwareBudget/Math.max(1,width*height))):1.7;
  const dpr=Math.min(cap,devicePixelRatio||1),out=renderer.canvas;
  const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
  if(out.width!==w)out.width=w;
  if(out.height!==h)out.height=h;
  last=-Infinity;
 }
 function draw(run,force=false){
  if(closed)return;
  if(current!==run){travel=0;lastDistance=0;strike=null;portalImpactAt=null;cancelAnimationFrame(tailFrame)}
  current=run;
  if(force||resizePending||width!==stage.clientWidth||height!==stage.clientHeight){resize();resizePending=false}
  if(!width||!height)return;
  const now=performance.now(),clock=run.time+(run.failed&&strike?(now-missAt)/1000:0);
  let portalImpact;
  if(kind==='endurance'&&run.failed){
   if(portalImpactAt===null){
    portalImpactAt=now;
    if(!reduce.matches){
     function animateImpact(t){
      if(closed||current!==run)return;
      draw(run,t-portalImpactAt>=420);
      if(t-portalImpactAt<420)tailFrame=requestAnimationFrame(animateImpact);
     }
     tailFrame=requestAnimationFrame(animateImpact);
    }
   }
   portalImpact=reduce.matches?.42:(now-portalImpactAt)/1000;
  }
  if(strike&&!contactPlayed&&strike.quality!=='miss'&&forgeImpactAge(strike,clock,reduce.matches)>=0){
   contactPlayed=true;onForgeContact?.(strike.quality);
  }
  if(!force&&renderer.kind==='software'&&now-last<29)return;
  last=now;
  const scale=Math.min(width/540,height/280),portrait=width<height;
  const cameraX=kind==='endurance'?0:run.x*(portrait?.24:.56);
  matrix=viewMatrix({width,height,origin:[cameraX,0,run.lift*gravityRise*.70],center:[width/2,height*(portrait?.72:.78)],
   vanish:[width/2,height*(portrait?.295:.38)],lens:Math.min(width*.77,height*.86),rot:orientation(1.19,0,scale)});
  mesh.reset();
  const sprites=art.portals?{portals:art.portals.map(img=>renderer.imageTexture(img))}:{[kind]:renderer.imageTexture(art[kind])};
  sprites.spike=renderer.imageTexture(spikeAtlas);
  sprites.portrait=renderer.imageTexture(cubePortrait);
  sprites.cubeColor=avatar.color;
  const software=renderer.kind==='software';
  if(actor&&!software){
   if(actor.faceCanvas)actor.faceTexture=renderer.imageTexture(actor.faceCanvas);
   if(actor.glowCanvas)actor.glowTexture=renderer.imageTexture(actor.glowCanvas);
  }
  travel+=Math.max(0,run.dist-lastDistance)*drillViewScale(drillPace(kind,run.time).speed);
  lastDistance=run.dist;
  const offsets=panelOffsets(travel),tiles=!software&&panel;
  if(tiles){tiles.texture=renderer.imageTexture(panel.canvas);tiles.offsets=offsets}
  if(!tiles?.texture)paintPanelFaces(mesh,renderer.imageTexture(panelImage),offsets);
  surface.dataset.platform=tiles?.texture?'mesh':'atlas';
  const model=software?null:actor;
  if(model)model.camera=matrix;
  const bg=paintDrillWorld(mesh,run,reduce.matches,sprites,{actor:model,strike,clock,portalImpact,software,hasDeck:true});
  const tint=rgba(bg);
  renderer.render(matrix,[deck,mesh],[tint[0],tint[1],tint[2],.22],deck,model,tiles);
  if(software&&softwareBudget>70000){
   slowFrames=performance.now()-now>30?slowFrames+1:Math.max(0,slowFrames-1);
   if(slowFrames>=3){softwareBudget=Math.max(70000,Math.round(softwareBudget*.74));slowFrames=0;resizePending=true}
  }
 }
 function strikeAt(run,charge,swung){
  strike=recordForgeStrike(run,charge,swung);contactPlayed=false;
  if(!run.failed)return;
  missAt=performance.now();
  if(reduce.matches||!swung)return;
  const finishSwing=()=>{
   if(closed||current!==run)return;
   draw(run);
   if(performance.now()-missAt<480)tailFrame=requestAnimationFrame(finishSwing);
  };
  tailFrame=requestAnimationFrame(finishSwing);
 }
 function worldX(clientX){
  if(!matrix)return 0;
  const bounds=surface.getBoundingClientRect(),q=2*(clientX-bounds.left)/bounds.width-1;
  const z=(kind==='endurance'?portalCubeHeight:34)+(current?.lift||0)*gravityRise;
  return (q*(matrix[11]*z+matrix[15])-matrix[8]*z-matrix[12])/(matrix[0]-q*matrix[3]);
 }
 function close(){
  closed=true;current=null;actor=null;cancelAnimationFrame(tailFrame);
  graphicsNotice.remove();renderer.dispose(true);
 }
 return {canvas:surface,draw,strike:strikeAt,worldX,close};
}
