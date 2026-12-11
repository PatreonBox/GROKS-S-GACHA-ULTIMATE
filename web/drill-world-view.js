import {drillAppearance} from './drill-appearance.js';
import {paintDrillPlatform} from './drill-platform.js';
import {drillPace,drillViewScale,sawWheelHeight} from './drill-physics.js';
import {createGeometry,rendererFor,orientation,viewMatrix} from './scene-gl.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {paintDrillWorld,gravityRise,portalCubeHeight} from './drill-world-models.js';
import {forgeImpactAge,recordForgeStrike} from './drill-forge-effects.js';
import {drillSprites} from './drill-sprites.js';
import {starterCube} from './cube-catalog.js';
import {arcadeCubePortrait} from './arcade-cube-art.js';
import {firstSawRunVersion,sawRunRoad,sawRunVersion} from './saw-run-physics.js';
import {followSaw,paintSawRun} from './saw-run-view.js';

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
 let softwareBudget=150000,slowFrames=0,resizePending=false;
 const redraw=()=>{if(current)draw(current,true)};
 const load=url=>{const img=new Image();img.onload=redraw;img.src=url;return img};
 const kind=stage.dataset.drill,art=kind==='endurance'?{portals:drillSprites.portals.map(load)}:kind==='saw'?{saw:load(drillSprites.saw),arrow:load('/assets/ui/nav-arrow.webp')}:{};
 let travel=0,lastDistance=0,chase=null;
 const panelImage=load('/training-art/blue-platform-tile.webp');
 const sawTile=kind==='saw'?load('/arcade-art/normal-block.webp'):null;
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
  if(current!==run){travel=0;lastDistance=0;chase=null;strike=null;diedAt=null;cancelAnimationFrame(tailFrame)}
  current=run;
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
  const portrait=width<height;
  const sawRun=kind==='saw'&&run.version>=firstSawRunVersion;
  const chaseView=sawRun&&run.version>=sawRunVersion;
  const scale=chaseView?Math.min(width/550,height/318):Math.min(width/540,height/280);
  const lens=chaseView?Math.max(width*.53,height*1.08):Math.min(width*.77,height*.86);
  const center=height*(chaseView?.74:portrait?.72:.78),pitch=sawRun?1.10:1.19;
  const vanish=sawRun?height*(portrait?.18:.22)+lens/Math.tan(pitch):height*(portrait?.295:.38);
  const pace=drillPace(kind,run.time,run.version);
  let cameraX=kind==='endurance'?0:run.x*(portrait?.24:.56);
  const rot=orientation(pitch,0,scale);
  if(chaseView){
   chase=followSaw(run,pace,chase);
   cameraX=chase.x;
   const c=Math.cos(chase.angle),s=Math.sin(chase.angle);
   for(const axis of [rot.right,rot.down,rot.depth]){
    const [u,v]=axis;axis[0]=u*c-v*s;axis[1]=u*s+v*c;
   }
  }
  matrix=viewMatrix({width,height,origin:[cameraX,0,run.lift*gravityRise*.70],center:[width/2,center],
   vanish:[width/2,vanish],lens,rot});
  mesh.reset();
  const sprites=art.portals?{portals:art.portals.map(img=>renderer.imageTexture(img))}:{[kind]:renderer.imageTexture(art[kind])};
  if(art.arrow)sprites.arrow=renderer.imageTexture(art.arrow);
  sprites.spike=renderer.imageTexture(spikeAtlas);
  sprites.portrait=renderer.imageTexture(cubePortrait);
  sprites.cubeColor=avatar.color;
  const software=renderer.kind==='software';
  if(actor&&!software){
   if(actor.faceCanvas)actor.faceTexture=renderer.imageTexture(actor.faceCanvas);
   if(actor.glowCanvas)actor.glowTexture=renderer.imageTexture(actor.glowCanvas);
  }
  travel+=Math.max(0,run.dist-lastDistance)*drillViewScale(pace.speed);
  lastDistance=run.dist;
  const texture=renderer.imageTexture(chaseView?sawTile:panelImage,{repeat:!chaseView});
  const {wall,floor}=drillAppearance(kind,run.time,reduce.matches);
  if(wallColor!==wall){wallColor=wall;stage.style.setProperty('--drill-wall',wall)}
  const model=software||run.failed?null:actor;
  if(model)model.camera=matrix;
  if(sawRun){
   // Keep the near edge below the viewport, including on tall phone screens.
   const rear=chaseView?Math.max(210,.56*lens/(scale*drillViewScale(pace.speed))):210;
   paintSawRun(mesh,run,pace,texture,floor,sprites,{reduced:reduce.matches,deathAge,rear});
  }else{
   paintDrillPlatform(mesh,texture,travel,floor);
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
  if(kind==='saw'&&current?.version>=sawRunVersion)return q*(sawRunRoad(current.dist,current.trackSeed,current.version).edge+32);
  const z=(kind==='endurance'?portalCubeHeight:sawWheelHeight)+(current?.lift||0)*gravityRise;
  return (q*(matrix[11]*z+matrix[15])-matrix[8]*z-matrix[12])/(matrix[0]-q*matrix[3]);
 }
 function close(){
  closed=true;current=null;actor=null;cancelAnimationFrame(tailFrame);
  graphicsNotice.remove();renderer.dispose(true);
 }
 return {canvas:surface,draw,strike:strikeAt,worldX,close};
}
