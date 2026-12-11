import {drillAppearance} from './drill-appearance.js';
import {paintDrillPlatform} from './drill-platform.js';
import {drillPace,drillViewScale,sawRadius,sawWheelHeight} from './drill-physics.js';
import {createGeometry,rendererFor,orientation,viewMatrix} from './scene-gl.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {paintDrillWorld,gravityRise,portalCubeHeight} from './drill-world-models.js';
import {forgeImpactAge,recordForgeStrike} from './drill-forge-effects.js';
import {drillSprites} from './drill-sprites.js';
import {starterCube} from './cube-catalog.js';
import {arcadeCubePortrait} from './arcade-cube-art.js';
import {firstSawRunVersion} from './saw-run-physics.js';
import {moveSawOverTerrain,terrainSawRunVersion} from './saw-run-terrain.js';
import {sawRunCamera} from './saw-run-camera.js';
import {paintSawRun,sawViewHeight} from './saw-run-view.js';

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
 const mesh=createGeometry(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,matrix=null,last=-Infinity,current=null,closed=false,actor=null;
 let strike=null,diedAt=null,tailFrame=0,contactPlayed=false,wallColor;
 let softwareBudget=150000,slowFrames=0,resizePending=false,drawAhead=0;
 const redraw=()=>{if(current)draw(current,true,drawAhead)};
 const load=url=>{const img=new Image();img.onload=redraw;img.src=url;return img};
 const kind=stage.dataset.drill,art=kind==='endurance'?{portals:drillSprites.portals.map(load)}:kind==='saw'?{saw:load(drillSprites.saw),arrow:load('/assets/ui/nav-arrow.webp')}:{};
 let travel=0,lastDistance=0,sawCamera=null,sawZ=sawRadius;
 const sawTile=kind==='saw'?load('/arcade-art/normal-block.webp'):null;
 const sawArrows=kind==='saw'?load('/training-art/ramp-arrows.webp'):null;
 const panelImage=load('/training-art/blue-platform-tile.webp');
 const spikeAtlas=load(drillSprites.spikeAtlas);
 const cubePortrait=arcadeCubePortrait(avatar,redraw);
 if(renderer.kind==='webgl'&&kind!=='saw'){
  import('/drill-avatar.js').then(({buildDrillAvatar})=>buildDrillAvatar(avatar,createGeometry())).then(({mesh,faceCanvas,glowCanvas})=>{
   if(closed)return;
   actor=drillActor(mesh,faceCanvas,glowCanvas);
   if(current)draw(current,true);
  }).catch(()=>{/* The painted portrait also works without the detailed model bundle. */});
 }
 function resize(){
  if(width!==stage.clientWidth||height!==stage.clientHeight)sawCamera=null;
  width=stage.clientWidth;height=stage.clientHeight;
  const cap=renderer.kind==='software'?Math.min(.85,Math.sqrt(softwareBudget/Math.max(1,width*height))):1.7;
  const dpr=Math.min(cap,devicePixelRatio||1),out=renderer.canvas;
  const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
  if(out.width!==w)out.width=w;
  if(out.height!==h)out.height=h;
  last=-Infinity;
 }
 function draw(run,force=false,ahead=0){
  if(closed)return;
  if(current!==run){travel=0;lastDistance=0;strike=null;diedAt=null;cancelAnimationFrame(tailFrame)}
  current=run;drawAhead=ahead;
  if(force||resizePending||width!==stage.clientWidth||height!==stage.clientHeight){resize();resizePending=false}
  if(!width||!height)return;
  const now=performance.now();
  if(run.failed&&diedAt===null){
   diedAt=now;
   const duration=reduce.matches?200:700;
   function animateImpact(t){
    if(closed||current!==run)return;
    draw(run,t-diedAt>=duration);
    if(t-diedAt<duration)tailFrame=requestAnimationFrame(animateImpact);
   }
   tailFrame=requestAnimationFrame(animateImpact);
  }
  const deathAge=diedAt===null?undefined:(now-diedAt)/1000,clock=run.time+(deathAge||0);
  if(strike&&!contactPlayed&&strike.quality!=='miss'&&forgeImpactAge(strike,clock,reduce.matches)>=0){
   contactPlayed=true;onForgeContact?.(strike.quality);
  }
  if(!force&&renderer.kind==='software'&&now-last<29)return;
  last=now;
  const sawRun=kind==='saw'&&run.version>=firstSawRunVersion;
  const pace=drillPace(kind,run.time,run.version);
  let camera,pose;
  if(sawRun){
   // Draw between simulation ticks. Input and server replays still use the fixed-step state.
   pose=run;
   if(ahead&&!run.failed){
    const dist=run.dist+pace.speed*ahead;
    pose={...run,x:run.x+run.v*ahead,time:run.time+ahead};
    if(run.version>=terrainSawRunVersion&&!moveSawOverTerrain(pose,dist,ahead,pace.speed))pose=run;
    else pose.dist=dist;
   }
   sawZ=sawRadius+(pose.sawHeight??0)-sawViewHeight(pose);
   camera=sawCamera??=sawRunCamera(width,height);
   matrix=camera.matrix;
  }else{
   const portrait=width<height,scale=Math.min(width/540,height/280);
   const center=height*(portrait?.72:.78),vanish=height*(portrait?.295:.38);
   const cameraX=kind==='endurance'?0:run.x*(portrait?.24:.56);
   matrix=viewMatrix({width,height,origin:[cameraX,0,run.lift*gravityRise*.70],center:[width/2,center],
    vanish:[width/2,vanish],lens:Math.min(width*.77,height*.86),rot:orientation(1.19,0,scale)});
  }
  mesh.reset();
  const sprites={portrait:renderer.imageTexture(cubePortrait),cubeColor:avatar.color};
  if(sawRun){
   sprites.tile=renderer.imageTexture(sawTile);
   sprites.arrows=renderer.imageTexture(sawArrows);
  }
  else{
   if(art.portals)sprites.portals=art.portals.map(img=>renderer.imageTexture(img));
   if(art.arrow)sprites.arrow=renderer.imageTexture(art.arrow);
   sprites.saw=renderer.imageTexture(art.saw);
   sprites.spike=renderer.imageTexture(spikeAtlas);
  }
  const software=renderer.kind==='software';
  if(actor&&!software){
   if(actor.faceCanvas)actor.faceTexture=renderer.imageTexture(actor.faceCanvas);
   if(actor.glowCanvas)actor.glowTexture=renderer.imageTexture(actor.glowCanvas);
  }
  const {wall,floor}=drillAppearance(kind,run.time,reduce.matches);
  if(wallColor!==wall){wallColor=wall;stage.style.setProperty('--drill-wall',wall)}
  const model=software||run.failed?null:actor;
  if(model)model.camera=matrix;
  if(sawRun)paintSawRun(mesh,run,pose,pace,camera,sprites,{reduced:reduce.matches,deathAge});
  else{
   travel+=Math.max(0,run.dist-lastDistance)*drillViewScale(pace.speed);
   lastDistance=run.dist;
   paintDrillPlatform(mesh,renderer.imageTexture(panelImage,{repeat:true}),travel,floor);
   paintDrillWorld(mesh,run,reduce.matches,sprites,{actor:model,strike,clock,deathAge});
  }
  renderer.render(matrix,[mesh],undefined,null,model);
  if(software&&softwareBudget>70000){
   slowFrames=performance.now()-now>30?slowFrames+1:Math.max(0,slowFrames-1);
   if(slowFrames>=3){softwareBudget=Math.max(70000,Math.round(softwareBudget*.74));slowFrames=0;resizePending=true}
  }
 }
 function strikeAt(run,charge,swung){
  strike=recordForgeStrike(run,charge,swung);contactPlayed=false;
 }
 function worldX(clientX){
  if(!matrix)return 0;
  const bounds=surface.getBoundingClientRect(),q=2*(clientX-bounds.left)/bounds.width-1;
  if(kind==='saw'&&current?.version>=firstSawRunVersion)return q*(matrix[11]*sawZ+matrix[15])/matrix[0];
  const z=(kind==='endurance'?portalCubeHeight:sawWheelHeight)+(current?.lift||0)*gravityRise;
  return (q*(matrix[11]*z+matrix[15])-matrix[8]*z-matrix[12])/(matrix[0]-q*matrix[3]);
 }
 function close(){
  closed=true;current=null;actor=null;cancelAnimationFrame(tailFrame);
  graphicsNotice.remove();renderer.dispose(true);
 }
 return {canvas:surface,draw,strike:strikeAt,worldX,close};
}
