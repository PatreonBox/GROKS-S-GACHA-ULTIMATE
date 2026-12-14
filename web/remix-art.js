import {VIEW_HEIGHT as H,CEILING,FLOOR,beatPlatformY,tunnelAt,hazardsBetween,beePosition,
 endlessPickupAt,endlessPickupInterval,endlessPickupLimit} from './remix-physics.js';
import {drillSprites} from './drill-sprites.js';
import {arcadeCutout,arcadeSprites} from './arcade-sprites.js';
import {starterCube} from './cube-catalog.js';
import {arcadeCubePortrait,arcadeShipRider} from './arcade-cube-art.js';
import {drawWave,drawWaveTrail} from './remix-wave.js';
import {createTidalWaveSprite} from './tidal-wave-art.js';
import {applyIconGlow,arcadeExitPose,drawArcadeClear,drawArcadeDeath,drawFlightTrail} from './arcade-effects.js';
import {createShipPaint,drawArcadeShip,shipTrailPoint} from './arcade-ship.js';
import {createUfoPaint,drawArcadeUfo} from './arcade-ufo.js';
import {arenaScenePath} from './arena-scenes.js';

export const maxRunnerPlayerX=154;

const styles={
 SURF:{wall:'#123758',pattern:'diamond',light:'#d0fffe'},
 DRAIN:{wall:'#471727',pattern:'brick',light:'#ffd1be'},
 KEY:{wall:'#23204a',pattern:'circuit',light:'#d9d3ff'},
 RINGS:{wall:'#49231f',pattern:'diamond',light:'#ffdeb6'},
 '99%':{wall:'#15151b',pattern:'facet',light:'#f5f1f5'},
 HIVE:{wall:'#48351e',pattern:'hex',light:'#fff4b0'},
 BLINK:{wall:'#392652',pattern:'diamond',light:'#ffd6fe'},
 SNOOZE:{wall:'#212959',pattern:'brick',light:'#d8e9ff'},
 '8 BIT':{wall:'#2b3e26',pattern:'pixel',light:'#edffcf'},
 MINI:{wall:'#45221e',pattern:'circuit',light:'#ffe1bc'},
 GEO:{wall:'#30234c',pattern:'diamond',light:'#f6d7ff'},
 CIRCUIT:{wall:'#143944',pattern:'circuit',light:'#c1ffca'},
 LIFT:{wall:'#173b49',pattern:'brick',light:'#ccfff6'},
 DUSK:{wall:'#272453',pattern:'diamond',light:'#e4ddff'}
};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function tracePath(ctx,points){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
}
function path(ctx,points,fill,stroke,width=1){
 tracePath(ctx,points);
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function label(ctx,text,x,y,size=14,color='#fff'){
 ctx.font='800 '+size+'px "GD Main", "Helvetica Neue", Arial, sans-serif';ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function image(src,ready){
 const img=new Image();img.decoding='async';img.onload=ready;img.src=src;return img;
}
function circle(ctx,x,y,r,fill,stroke,width=1){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}

const wallSize=224,triangleSize=64;
const wallColumns={diamond:0,brick:1,circuit:2,hex:3,facet:4,pixel:5};
const rimFrame={pink:1,blue:2,dual:3,normal:4,ufo:5,mini:6,invert:7,restore:8};
const rimWidth=100,rimHeight=180;
const ringSpriteTop=(rimHeight-rimWidth)/2,ringMarkerSize=38;
function wallPattern(ctx,atlas,theme){
 const tile=document.createElement('canvas');
 tile.width=tile.height=wallSize;
 const paint=tile.getContext('2d');
 paint.drawImage(atlas,wallColumns[theme.pattern]*wallSize,0,wallSize,wallSize,0,0,wallSize,wallSize);
 paint.globalCompositeOperation='multiply';paint.fillStyle=theme.light;paint.fillRect(0,0,wallSize,wallSize);
 return ctx.createPattern(tile,'repeat');
}

const circleColors=['#ff7846','#f34434','#ffb24b','#c6344e'];
function paintSpikeFace(ctx,atlas,points){
 const [left,tip,right]=points;
 const width=right[0]-left[0],base=(left[1]+right[1])/2,height=Math.abs(base-tip[1]);
 ctx.save();
 tracePath(ctx,points);ctx.closePath();ctx.clip();
 ctx.transform(1,(right[1]-left[1])/width,0,tip[1]>base?-1:1,tip[0],base);
 ctx.drawImage(atlas,0,0,atlas.naturalWidth/2,atlas.naturalHeight,-width/2,-height,width,height);
 ctx.restore();
}
function triangleTiles(ctx,atlas,color){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=triangleSize;
 const tile=canvas.getContext('2d');
 for(let row=0;row<4;row++){
  const top=row*16,offset=row%2*16;
  for(let col=-1;col<3;col++){
   const x=col*32+offset;
   for(const up of [true,false]){
    const y=top+(up?16:0),tip=top+(up?0:16),left=x+(up?0:16);
    const face=[[left,y],[left+16,tip],[left+32,y]];
    const cy=(2*y+tip)/3,cx=left+16;
    for(const scale of [1,.72,.44]){
     paintSpikeFace(tile,atlas,face.map(([x,y])=>[cx+(x-cx)*scale,cy+(y-cy)*scale]));
    }
   }
  }
 }
 tile.globalCompositeOperation='multiply';tile.fillStyle=color;tile.fillRect(0,0,triangleSize,triangleSize);
 return ctx.createPattern(canvas,'repeat');
}

export function createRemixArt(ctx,remix,course,onReady,skin=starterCube){
 const theme=styles[remix.mark],tint=remix.color;
 const funk=remix.mark==='99%',hive=remix.mark==='HIVE',spy=remix.mark==='BLINK'&&course.mode==='ball';
 const limboScenery=remix.mark==='KEY'&&course.musicSync;
 const videoBackdrop=Boolean(course.videoBackdrop);
 const scene=limboScenery||videoBackdrop?null:image(course.poster??(funk?arcadeSprites.funk:course.blackBanks?'/arcade-art/level-89886591.webp':
  remix.art||arenaScenePath(remix.levelId??remix.id)||'/assets/shots/'+remix.id+'.webp'),onReady);
 const normalBlock=image('/arcade-art/normal-block.webp',onReady);
 const ship=course.mode==='ship'||Boolean(course.dualAt),ball=course.mode==='ball',ufo=course.mode==='ufo';
 const icon=ship?arcadeShipRider(skin,onReady):ball?image(arcadeSprites.ball,onReady):
  course.mode==='wave'?null:arcadeCubePortrait(skin,onReady,{glow:!ufo});
 const waveSprite=course.mode==='wave'?createTidalWaveSprite(skin,onReady):null;
 const rings=remix.mark==='RINGS';
 let paintedShip,paintedUfo,pinkOrb,bee,wallTiles,ringTiles,miniTiles;
 if(ufo)image(arcadeSprites.ufo,({currentTarget})=>{
  paintedUfo=createUfoPaint(currentTarget,skin);onReady?.();
 });
 if(ship)image(arcadeSprites.ship,({currentTarget})=>{
  paintedShip=createShipPaint(currentTarget,skin);onReady?.();
 });
 if((funk||ufo)&&course.orbs.length)arcadeCutout(arcadeSprites.pinkOrb).then(sprite=>{pinkOrb=sprite;onReady?.();});
 const blueOrb=spy||ufo?image(arcadeSprites.blueOrb,onReady):null;
 const flipArrow=spy||Boolean(course.dualAt)||ufo&&(!course.pairedGates||course.ufoCues)?image('/arcade-art/gravity-arrow.png',onReady):null;
 if(hive)arcadeCutout(arcadeSprites.bee).then(sprite=>{bee=sprite;onReady?.();});
 const spikeAtlas=image(drillSprites.spikeAtlas,({currentTarget})=>{
  if(rings)ringTiles=circleColors.map(color=>triangleTiles(ctx,currentTarget,color));
  if(course.dualAt)miniTiles=triangleTiles(ctx,currentTarget,'#f4c9bd');
  onReady?.();
 });
 if(!course.blackBanks)image('/arcade-art/gd-wall-textures.webp',({currentTarget})=>{
  wallTiles=wallPattern(ctx,currentTarget,theme);onReady?.();
 });
 const exitPortal=course.endless?null:image(drillSprites.exit,onReady);
 const speedAtlas=course.speedPortals?.length?image('/arcade-art/speed-portals.webp',onReady):null;
 const portalRims=rings||course.miniAt||course.formPortals||course.dualAt||course.ufoLoop||course.orbs.some(orb=>orb.portal)?
  image('/arcade-art/gd-portal-rims.webp',onReady):null;
 const suppliedPortals={};
 if(rings){
  suppliedPortals.invert=image('/arcade-art/portal-gravity-invert.png',onReady);
  suppliedPortals.restore=image('/arcade-art/portal-gravity-normal.png',onReady);
  suppliedPortals.wave=image('/arcade-art/portal-wave.png',onReady);
  if(course.dualWave)suppliedPortals.single=image('/arcade-art/portal-dual-exit.png',onReady);
 }
 if(course.dualAt||course.dualWave)suppliedPortals.dual=image('/arcade-art/portal-dual-entry.png',onReady);
 const demonKey=course.keySpots?image('/interface-art/key-shop-demon-key.webp',onReady):null;
 const wall=ctx.createLinearGradient(0,0,0,H);
 let beat=null;
 wall.addColorStop(0,'#0c1327');wall.addColorStop(.34,theme.wall);wall.addColorStop(.63,theme.wall);wall.addColorStop(1,'#091222');
 let drawX=0,W=0,viewHeight=0,top=0,player=0,sky,shade,wallShift=0,triangleShift=0,cameraLift=0,cameraTime=0;

 function backdrop(s,reduced){
  if(limboScenery){
   ctx.clearRect(0,0,W,viewHeight);
   ctx.fillStyle='#0d06106e';ctx.fillRect(0,0,W,viewHeight);
   return;
  }
  if(funk&&!videoBackdrop){
   ctx.fillStyle='#050508';ctx.fillRect(0,0,W,viewHeight);
   if(scene?.naturalWidth){
    const width=W+42,sourceHeight=scene.naturalHeight*.427;
    const height=sourceHeight*width/scene.naturalWidth;
    const drift=reduced?0:21*(1-2*Math.min(1,s.x/course.end));
    ctx.drawImage(scene,0,0,scene.naturalWidth,sourceHeight,-21+drift,Math.max(0,top-11),width,height);
   }
   return;
  }
  if(videoBackdrop)ctx.clearRect(0,0,W,viewHeight);
  else{ctx.fillStyle=sky;ctx.fillRect(0,0,W,viewHeight);}
  const w0=scene?.naturalWidth,h0=scene?.naturalHeight;
  if(w0&&h0){
   const cover=Math.max((W+50)/w0,viewHeight/h0),w=w0*cover,h=h0*cover;
   const slide=reduced?0:(course.endless?Math.cos(s.x/840):1-2*s.x/course.end)*Math.min(72,(w-W)/2);
   ctx.drawImage(scene,(W-w)/2+slide,(viewHeight-h)*.49,w,h);
  }
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,viewHeight);
  if(videoBackdrop){
   ctx.fillStyle=spy?'#08091286':'#0b062732';ctx.fillRect(0,0,W,viewHeight);
  }
  for(let i=0;i<28;i++){
   const y=19+(i*87)%(Math.max(1,viewHeight-38)),x=((47+i*141-s.x*.19+(reduced?0:s.time*5*(i%3)))%(W+40)+W+40)%(W+40)-20;
   ctx.fillStyle=i%3?tint+'54':'#e4f5ffad';ctx.fillRect(x,y,i%4===0?3:2,i%4===0?3:2);
  }
  ctx.fillStyle='#080e1f32';ctx.fillRect(0,top+12,W,H-32);
 }
 function keyObservatory(s,reduced){
  const spacing=290,scroll=s.x*.26%spacing;
  for(let x=-scroll;x<W+spacing;x+=spacing){
   const center=x+95,y=136;
   ctx.fillStyle='#1d1c447c';ctx.fillRect(center-52,-top,104,viewHeight);
   path(ctx,[[center-52,-top],[center-52,viewHeight-top]],null,'#7460b359',2.2);
   path(ctx,[[center+52,-top],[center+52,viewHeight-top]],null,'#4d428675',1.2);
   for(const radius of [83,67,49])circle(ctx,center,y,radius,null,radius===67?'#9889e783':'#7a60c449',radius===67?2:1.2);
   const clock=reduced?0:s.time*.55;
   for(let i=0;i<8;i++){
    const angle=clock+i*Math.PI/4;
    const ax=center+Math.cos(angle)*67,ay=y+Math.sin(angle)*67;
    path(ctx,[[ax,ay-4],[ax+3,ay],[ax,ay+4],[ax-3,ay]],i%2?'#807fb7b3':'#b39ef0d2');
   }
   path(ctx,[[center-12,y-23],[center+8,y-23],[center+18,y-8],[center+6,y+7],[center+14,y+26],[center-14,y+26],[center-7,y+7],[center-18,y-8]],
    '#130f31d9','#9b83e29e',2.2);
  }
 }
 function atmosphere(s,reduced){
  if(remix.mark==='KEY'&&!limboScenery)keyObservatory(s,reduced);
  if(remix.mark==='SURF'){
   for(let j=0;j<3;j++){
    const line=[];for(let x=0;x<=W+17;x+=17)line.push([x,156+j*18+Math.sin(x*.016+(reduced?0:s.time*3)+j*.7)*9]);
    path(ctx,[...line,[W+17,FLOOR],[0,FLOOR]],'#57c8ef15');
    path(ctx,line,null,'#9fedff4e',1.4);
   }
  }
  if(remix.mark==='DRAIN'){
   const level=FLOOR-54*(course.endless?.5+.45*Math.cos(s.time*.30):1-s.x/course.end);
   ctx.fillStyle='#ec262437';ctx.fillRect(0,level,W,H-level);
   for(let i=0;i<3;i++){
    const line=[];for(let x=0;x<=W+18;x+=18)line.push([x,level+i*12+Math.sin(x*.04+s.time*5+i)*4]);
    path(ctx,line,null,'#ff95ae60',1.1);
   }
  }
  if(remix.mark==='SNOOZE'){
   for(let i=0;i<4;i++)label(ctx,'z',W*.76+i*16,79-i*12+(reduced?0:Math.sin(s.time*3-i)*4),11+i*3,'#d8ddff99');
  }
 }
 function material(points,rim,toward,mini=false,worldX=0){
  if(course.blackBanks){
   path(ctx,points,'#000');path(ctx,rim,null,'#4d3c55',1.1);return;
  }
  const colorIndex=(Math.floor((beat?.index??0)/2)+Math.abs(Math.floor(worldX/224)))%circleColors.length;
  const triangleRim=mini?'#ffbca9':rings?circleColors[colorIndex]:null;
  const triangles=mini?miniTiles:ringTiles?.[colorIndex];
  path(ctx,points,wall);
  if(wallTiles||triangles){
   const [a,b]=rim,left=Math.max(0,Math.min(a[0],b[0])),right=Math.min(W,Math.max(a[0],b[0]));
   if(right>left){
    ctx.save();tracePath(ctx,points);ctx.closePath();ctx.clip();
    if(wallTiles){
     ctx.translate(-wallShift,0);ctx.globalAlpha=.32;ctx.fillStyle=wallTiles;
     ctx.fillRect(left+wallShift,-top,right-left,viewHeight);ctx.translate(wallShift,0);
    }
    if(triangles){
     ctx.translate(-triangleShift,0);ctx.globalAlpha=.68;ctx.fillStyle=triangles;
     ctx.fillRect(left+triangleShift,-top,right-left,viewHeight);ctx.translate(triangleShift,0);
     const lift=beat?.pulse??0;
     for(const distance of [9,21,34]){
      ctx.globalAlpha=.36+lift*.38;
      path(ctx,[[a[0],a[1]+toward*distance],[b[0],b[1]+toward*distance]],null,triangleRim,1.85);
     }
    }
    ctx.restore();
   }
  }
  const [a,b]=rim;
  if(funk){
   path(ctx,rim,null,'#f3f1f3',1.8);
   path(ctx,[[a[0],a[1]+8],[b[0],b[1]+8]],null,'#969aa7',.7);
   return;
  }
  path(ctx,[a,b,[b[0],b[1]+toward*8],[a[0],a[1]+toward*8]],tint+'50');
  path(ctx,rim.map(([x,y])=>[x,y+toward*10]),null,tint+'70',1);
  path(ctx,rim,null,tint+'32',10);path(ctx,rim,null,triangleRim??tint,3.4);path(ctx,rim,null,theme.light,1.25);
 }
 function floor(){
  const start=drawX(0);
  if(start>0){
   const y=course.floor[0].y,bottom=viewHeight-top;
   material([[0,y],[start,y],[start,bottom],[0,bottom]],[[0,y],[start,y]],1);
  }
  for(let i=1;i<course.floor.length;i++){
   const a=course.floor[i-1],b=course.floor[i];
   if(drawX(b.x)<0||drawX(a.x)>W)continue;
   const cuts=[a.x,...course.gaps.flat().filter(n=>n>a.x&&n<b.x),b.x].sort((x,y)=>x-y);
   for(let j=1;j<cuts.length;j++){
    const x0=cuts[j-1],x1=cuts[j],mid=(x0+x1)/2;
    if(course.gaps.some(([l,r])=>mid>=l&&mid<r))continue;
    const y=x=>a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
    const left=Math.max(x0,a.x),right=Math.min(x1,b.x);
    const p=[drawX(left),y(left)],q=[drawX(right),y(right)];
    material([p,q,[q[0],viewHeight-top],[p[0],viewHeight-top]],[p,q],1);
   }
  }
 }
 function beatPlatforms(s){
  for(const platform of course.beatPlatforms??[]){
   const a=drawX(platform.left)+1,b=drawX(platform.right)-1,y=beatPlatformY(course,platform,s.x);
   if(b<0||a>W)continue;
   const bottom=y+22,face=[[a,y],[b,y],[b-8,bottom],[a+8,bottom]];
   path(ctx,face,'#141723');
   if(normalBlock.naturalWidth){
    ctx.save();tracePath(ctx,face);ctx.closePath();ctx.clip();
    const firstTile=Math.max(0,Math.floor(-a/26));
    for(let x=a+firstTile*26;x<Math.min(b,W);x+=26)ctx.drawImage(normalBlock,x,y,26,22);
    ctx.restore();
   }
   path(ctx,[...face,face[0]],null,'#f3ecff',1.4);
   if(platform.steps)for(const x of [a+13,b-13]){
    path(ctx,[[x,-top-12],[x-5,y*.41],[x+4,y*.72],[x,y+7]],null,'#8b839a',2);
    path(ctx,[[x-4,y+3],[x+4,y+3],[x+4,y+11],[x-4,y+11]],'#201d2d','#e2d9f7',1.2);
   }
  }
 }
 function ledge(obstacle){
  const p=obstacle.points.map(([x,y])=>[drawX(x),y]);
  const bottom=obstacle.kind==='bank',rim=bottom?p.slice(0,2):p.slice(2);
  for(const i of bottom?[2,3]:[0,1])p[i][1]=bottom?viewHeight-top:-top;
  const mini=miniTiles&&obstacle.minX>=course.miniAt&&obstacle.maxX<course.dualAt;
  material(p,rim,bottom?1:-1,mini,obstacle.minX);
 }
 function tunnelStart(){
  if(course.waveRunway)return;
  const first=course.tunnel[0],x=drawX(first.x);
  if(x<=0)return;
  const {top:roof,bottom:bank}=first;
  material([[0,-top],[x,-top],[x,roof],[0,roof]],[[0,roof],[x,roof]],-1);
  material([[0,bank],[x,bank],[x,viewHeight-top],[0,viewHeight-top]],[[0,bank],[x,bank]],1);
 }
 function shard(obstacle){
  const p=obstacle.points.map(([x,y])=>[drawX(x),y]);
  const tooth=obstacle.kind==='roofTooth'||obstacle.kind==='bankTooth';
  if(spikeAtlas.naturalWidth)paintSpikeFace(ctx,spikeAtlas,p);
  else path(ctx,p,theme.wall,theme.light,1.5);
  if(tooth)path(ctx,p,tint+'35',theme.light,1.15);
 }
 function drawBee(obstacle,time){
  const {radius}=obstacle,{x,y}=beePosition(obstacle,time),px=drawX(x);
  if(bee){
   const width=radius*2.58,height=width*bee.height/bee.width;
   ctx.drawImage(bee,px-width*.56,y-height*.58,width,height);
  }else circle(ctx,px,y,radius,'#ffc63b','#251608',2);
 }
 function drawBlock({minX,minY,maxX,maxY,tile,pillar,pillarCap}){
  const left=drawX(minX),right=drawX(maxX),w=right-left,h=maxY-minY;
  if(pillar||pillarCap){
   ctx.save();ctx.beginPath();ctx.rect(left,minY,w,h);ctx.clip();
   ctx.fillStyle=pillarCap?'#674888':'#211330';ctx.fillRect(left,minY,w,h);
   if(normalBlock.naturalWidth){
    ctx.globalAlpha=pillarCap?.58:.65;
    for(let y=minY;y<maxY;y+=30)ctx.drawImage(normalBlock,left,y,w,30);
    ctx.globalAlpha=1;
   }
   ctx.fillStyle=pillarCap?'#cc8bfc55':'#9d63e743';ctx.fillRect(left,minY,w,h);
   ctx.fillStyle='#f5ddffd4';ctx.fillRect(left+2,minY+1,1.6,h);
   ctx.strokeStyle=pillarCap?'#f2caff':'#b888d4';ctx.lineWidth=pillarCap?1.8:1.2;
   ctx.strokeRect(left+1,minY+1,w-2,h-2);ctx.restore();
   return;
  }
  if(normalBlock.naturalWidth){
   if(tile){
    for(let y=minY;y<maxY;y+=tile)for(let x=left;x<right-.01;x+=tile){
     ctx.drawImage(normalBlock,x,y,tile,tile);
    }
    return;
   }
   ctx.drawImage(normalBlock,left,minY,w,h);return;
  }
  ctx.fillStyle=theme.wall;ctx.fillRect(left,minY,w,h);
  ctx.fillStyle=tint+'65';ctx.fillRect(left+3,minY+3,w-6,h-6);
  path(ctx,[[left+4,minY+h-4],[left+4,minY+4],[right-4,minY+4]],null,tint,1.5);
  ctx.strokeStyle=theme.light;ctx.lineWidth=1.8;ctx.strokeRect(left,minY,w,h);
 }
 function portalSprite(x,y,frame,height){
  const supplied=suppliedPortals[frame];
  if(supplied){
   if(!supplied.naturalWidth)return;
   const width=height*supplied.naturalWidth/supplied.naturalHeight;
   ctx.drawImage(supplied,x-width/2,y-height/2,width,height);
  }else if(frame==='exit'){
   if(!exitPortal?.naturalWidth)return;
   const width=height*exitPortal.naturalWidth/exitPortal.naturalHeight;
   ctx.drawImage(exitPortal,x-width/2,y-height/2,width,height);
  }else if(portalRims?.naturalWidth){
   const width=height*rimWidth/rimHeight;
   ctx.drawImage(portalRims,rimFrame[frame]*rimWidth,0,rimWidth,rimHeight,x-width/2,y-height/2,width,height);
  }
 }
 function portal(x,y,palette,frame,height=130){
  if(x<-64||x>W+64)return;
  const radius=height*.42;
  const glow=ctx.createRadialGradient(x,y,5,x,y,radius);
  glow.addColorStop(0,palette+'64');glow.addColorStop(1,palette+'00');circle(ctx,x,y,radius,glow);
  portalSprite(x,y,frame,height);
 }
 function speedPortals(){
  if(!speedAtlas?.naturalWidth)return;
  for(const portal of course.speedPortals){
   const x=drawX(portal.x);
   if(x<-48||x>W+48)continue;
   const {top,bottom}=tunnelAt(course,portal.x),y=(top+bottom)/2;
   ctx.drawImage(speedAtlas,(portal.tier-1)*160,0,160,136,x-27,y-23,54,46);
  }
 }
 function cueArrow(x,y,direction,clock,near=false){
  if(!flipArrow?.naturalWidth)return;
  const drift=Math.sin(clock*6)*2.1;
  ctx.save();ctx.translate(x,y+drift*direction);ctx.rotate(direction*Math.PI/2);
  ctx.globalAlpha=near?1:.82;
  ctx.drawImage(flipArrow,-6,-7.5,12,15);
  for(let i=1;i<=3;i++){
   const offset=i*6+clock*16%6,size=4-i*.65;
   ctx.globalAlpha=(4-i)*.13;
   ctx.drawImage(flipArrow,offset,-size/2,size,size);
  }
  ctx.restore();
 }
 function spyArrows(s,reduced){
  const clock=reduced?0:s.time;
  if(course.spyCues){
   for(const cue of course.spyCues){
    const x=drawX(cue.x);
    if(x>W+24)break;
    if(x>=-24)cueArrow(x,cue.y,cue.ceiling?-1:1,clock,Math.abs(cue.x-s.x)<course.speed*.085);
   }
   return;
  }
  for(let i=Math.max(0,s.passed-(course.firstGate||0)-3);i<course.gates.length;i++){
   const gate=course.gates[i],x=drawX(gate.x);
   if(x>W+24)break;
   if(x<-24)continue;
   const {top,bottom}=tunnelAt(course,gate.x),y=gate.ceiling?top+42:bottom-42;
   cueArrow(x,y,gate.ceiling?-1:1,clock,Math.abs(gate.x-s.x)<course.speed*.085);
  }
 }
 function nineRings(s){
  if(!portalRims?.naturalWidth)return;
  const radius=ringMarkerSize/2;
  for(const [i,gate] of course.gates.entries()){
   const x=drawX(gate.x);
   if(x>W+radius)break;
   if(x<-radius)continue;
   const {top,bottom}=tunnelAt(course,gate.x),y=(top+bottom)/2;
   ctx.save();ctx.globalAlpha=s.passed>i?.26:.57;
   ctx.drawImage(portalRims,0,ringSpriteTop,rimWidth,rimWidth,x-radius,y-radius,ringMarkerSize,ringMarkerSize);
   ctx.restore();
  }
 }
 function orbs(s,reduced){
  for(const [i,o] of course.orbs.entries()){
   const x=drawX(o.x);if(x<-60||x>W+60)continue;
   if(s.orbs.has(o.id??i))continue;
   const r=17+(reduced?0:2*Math.sin(s.time*7+i));
   const color=o.gravity?'#43d0ff':'#ff50b2';
   if(o.portal)portal(x,o.y,color,o.gravity?'blue':'pink',95);
   if(o.tight){
    path(ctx,[[x,38],[x,107]],null,'#ffb7eb77',1.4);
    label(ctx,'99%',x-21,34,24,'#fff2fa');
   }
   const near=!s.ground&&Math.abs(s.x-o.x)<=o.rx&&Math.abs(s.y-o.y)<=o.ry;
   const glow=ctx.createRadialGradient(x,o.y,3,x,o.y,32);
   glow.addColorStop(0,color+(near?'b0':'85'));glow.addColorStop(1,color+'00');
   circle(ctx,x,o.y,32,glow);
   const sprite=o.gravity?(blueOrb?.naturalWidth?blueOrb:null):pinkOrb;
   if(sprite)ctx.drawImage(sprite,x-r-4,o.y-r-4,2*r+8,2*r+8);
  }
 }
 function rhythmMarks(s,reduced){
  if(course.ufoCues){
   const clock=reduced?0:s.time;
   for(const cue of course.ufoCues){
    const x=drawX(cue.x);
    if(x>W+24)break;
    if(x>=-24&&!cue.orb)cueArrow(x,cue.y+cue.gravity*23,cue.gravity,clock,Math.abs(cue.x-s.x)<course.speed*.07);
   }
   return;
  }
  for(let i=Math.max(0,s.passed-course.firstGate-4);i<course.gates.length;i++){
   const g=course.gates[i],x=drawX(g.x);
   if(x>W+24)break;
   if(x<-24||course.orbs.some(orb=>orb.id===g.index))continue;
   const {top,bottom}=tunnelAt(course,g.x),near=Math.abs(g.x-s.x)<course.speed*.08;
   if(course.poster){
    cueArrow(x,g.y+28,1,reduced?0:s.time,near);
    continue;
   }
   cueArrow(x,top+13,1,reduced?0:s.time,near);
   cueArrow(x,bottom-13,-1,reduced?0:s.time,near);
  }
 }
 function demonKeys(s,reduced){
  if(!demonKey?.naturalWidth||s.pickedKeys>=endlessPickupLimit)return;
  const spacing=course.speed*endlessPickupInterval,left=s.x-player-98,right=s.x-player+W+98;
  for(let slot=Math.max(1,Math.ceil(left/spacing));slot<=Math.floor(right/spacing);slot++){
   if(slot<=(s.lastKey?.slot??0))continue;
   const key=endlessPickupAt(course,slot);
   if(!key)continue;
   const x=drawX(key.x),y=key.y;
   if(x<-22||x>W+22)continue;
   const radius=reduced?24:24+2*Math.sin(s.time*5);
   const glow=ctx.createRadialGradient(x,y,3,x,y,radius);
   glow.addColorStop(0,'#83d3ffaa');glow.addColorStop(1,'#83d3ff00');
   circle(ctx,x,y,radius,glow);
   ctx.drawImage(demonKey,x-16,y-9.6,32,19.2);
  }
 }
 function drawDivider(obstacle){
  const points=obstacle.points.map(([x,y])=>[drawX(x),y]);
  path(ctx,points,'#261728','#fbb777',1.7);
  for(const edge of [points.slice(0,2),points.slice(2)]){
   path(ctx,edge,null,'#ffd8a6',.9);
  }
 }
 function actor(s,crashed,deathAge,reduced,at=player){
  if(crashed){
   const y=s.dual?[s.y,2*course.dualAxis-s.y]:[s.y];
   for(const height of y)drawArcadeDeath(ctx,{x:player,y:height,age:deathAge,skin,scale:s.mini?.48:.74,reduced});
   return;
  }
  if(course.mode==='wave'&&(!s.dual||course.dualWave)){
   drawWaveTrail(ctx,s.trace,{skin,mini:s.mini,scroll:s.x-at,tip:[s.x,s.y]});
   drawWave(ctx,{x:at,y:s.y,angle:s.angle,mini:s.mini,skin,sprite:waveSprite});
   if(s.dual){
    const mirror=y=>2*course.dualAxis-y;
    const reflected=s.trace.map(([x,y])=>[x,mirror(y)]);
    drawWaveTrail(ctx,reflected,{skin,mini:s.mini,scroll:s.x-at,tip:[s.x,mirror(s.y)]});
    drawWave(ctx,{x:at,y:mirror(s.y),angle:-s.angle,mini:s.mini,skin,sprite:waveSprite});
   }
   return;
  }
  if(ship){
   drawFlightTrail(ctx,s.trace,{skin,scroll:s.x-at,tip:shipTrailPoint(s),length:65,width:s.mini?2.8:4.5});
   ctx.save();ctx.translate(at,s.y);ctx.rotate(s.angle);const scale=s.mini?.66:1;ctx.scale(scale,scale);
   drawArcadeShip(ctx,paintedShip,icon,skin);
   ctx.restore();
   if(s.dual){
    const axis=course.dualAxis,y=2*axis-s.y,[tx,ty]=shipTrailPoint(s);
    const reflected=s.trace.map(([x,y])=>[x,2*axis-y]);
    drawFlightTrail(ctx,reflected,{skin,scroll:s.x-at,tip:[tx,2*axis-ty],length:65,width:4.5});
    ctx.save();ctx.translate(at,y);ctx.scale(1,-1);ctx.rotate(s.angle);
    drawArcadeShip(ctx,paintedShip,icon,skin);
    ctx.restore();
   }
   return;
  }
  if(ufo){
   drawFlightTrail(ctx,s.trace,{skin,scroll:s.x-at,tip:[s.x,s.y],length:54,width:3,opacity:s.opacity??1});
   ctx.save();ctx.translate(at,s.y);ctx.rotate(s.angle);ctx.scale(1,s.gravity);
   drawArcadeUfo(ctx,paintedUfo,skin,icon);ctx.restore();return;
  }
  if(ball){
   ctx.save();ctx.translate(at,s.y);ctx.rotate(s.angle);
   applyIconGlow(ctx,skin);
   const r=s.radius*1.12;
   if(icon?.naturalWidth)ctx.drawImage(icon,-r,-r,2*r,2*r);
   else circle(ctx,0,0,r,'#f4f1ff','#1c254d',2);
   ctx.restore();return;
  }
  drawFlightTrail(ctx,s.trace,{skin,scroll:s.x-at,tip:[s.x,s.y],length:74,width:5.4,opacity:s.opacity??1});
  ctx.globalAlpha=s.opacity??1;
  ctx.save();ctx.translate(at,s.y);ctx.rotate(s.angle);
  const scale=(s.mini?.66:1)*(remix.mark==='8 BIT'?1.23:1);
  ctx.scale(scale,scale);applyIconGlow(ctx,skin);
  if(icon?.naturalWidth){
   const size=course.cubePhysics?.groundHalf?2*course.cubePhysics.groundHalf:22;
   const fit=size/Math.max(icon.naturalWidth,icon.naturalHeight);
   const w=icon.naturalWidth*fit,h=icon.naturalHeight*fit;
   ctx.drawImage(icon,-w/2,-h/2,w,h);
  }else{
   const half=course.cubePhysics?.groundHalf??10;
   ctx.fillStyle=skin.color;ctx.fillRect(-half,-half,half*2,half*2);
   ctx.strokeStyle='#eff5ff';ctx.lineWidth=1.5;ctx.strokeRect(-half,-half,half*2,half*2);
  }
  ctx.restore();
 }
 return function draw(s,{phase,particles,reduced,width,height,deathAge,clearAge,rhythm,showKeys}){
  beat=reduced?null:rhythm;
  if(width!==W||height!==viewHeight){
   W=width;viewHeight=height;player=Math.min(maxRunnerPlayerX,width*.23);
   sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#0b1021');sky.addColorStop(.73,'#181b32');sky.addColorStop(1,tint+'66');
   shade=ctx.createLinearGradient(0,0,0,height);shade.addColorStop(0,'#080d1f62');shade.addColorStop(.48,'#080d1f28');shade.addColorStop(1,'#080b18c6');
  }
  if(course.cameraFollow){
   const target=clamp((FLOOR-9-s.y)*.43,-14,72),dt=s.time-cameraTime;
   cameraLift=dt>=0?cameraLift+(target-cameraLift)*(1-Math.exp(-dt*9)):target;
   cameraTime=s.time;
  }
  top=(viewHeight-H)*.49+cameraLift;
  drawX=x=>player+x-s.x;
  wallShift=((s.x-player)%wallSize+wallSize)%wallSize;
  triangleShift=((s.x-player)%triangleSize+triangleSize)%triangleSize;
  backdrop(s,reduced);
  if(beat?.pulse){
   ctx.save();ctx.globalAlpha=beat.pulse*.11;
   ctx.fillStyle=rings?circleColors[Math.floor(beat.index/2)%circleColors.length]:tint;
   ctx.fillRect(0,0,W,viewHeight);ctx.restore();
  }
  ctx.save();ctx.translate(0,top);atmosphere(s,reduced);
  if(course.mode==='cube'){if(!course.detachedLedges)floor();beatPlatforms(s)}else tunnelStart();
  for(const obstacle of hazardsBetween(course,s.x-player-30,s.x-player+W+30)){
   if(obstacle.kind==='bank'||obstacle.kind==='roof')ledge(obstacle);
   else if(obstacle.kind==='bee')drawBee(obstacle,s.time);
   else if(obstacle.kind==='divider'||obstacle.kind==='comb')drawDivider(obstacle);
   else if(obstacle.kind==='block')drawBlock(obstacle);
   else shard(obstacle);
  }
  speedPortals();
  if(course.miniAt){
   const entry=tunnelAt(course,course.miniAt);
   portal(drawX(course.miniAt),(entry.top+entry.bottom)/2,'#ffa0fc','mini');
  }
  for(const form of course.formPortals??[]){
   const {top,bottom}=tunnelAt(course,form.x),y=(top+bottom)/2;
   if(form.wave)portal(drawX(form.x),y,'#7eeafa','wave',128);
   else if(form.dual!==undefined)portal(drawX(form.x),y,form.dual?'#ffc44d':'#7eeafa',form.dual?'dual':'single',119);
   else if(form.mini!==undefined)portal(drawX(form.x),y,form.mini?'#ffa0fc':'#83f3a6',form.mini?'mini':'normal',102);
   else portal(drawX(form.x),y,form.gravity<0?'#ffcf50':'#7eeafa',form.gravity<0?'invert':'restore',103);
  }
  if(course.dualAt){
   const x=drawX(course.dualAt),y=course.dualAxis;
   portal(x,y,'#ffc44d','dual');
   if(x>=-30&&x<=W+30&&flipArrow?.naturalWidth){
    for(const offset of [-21,21])ctx.drawImage(flipArrow,x-5,y+offset-6,10,12);
   }
  }
  if(course.ufoLoop){
   const next=Math.max(course.ufoLoop,Math.ceil((s.x-player)/course.ufoLoop)*course.ufoLoop);
   portal(drawX(next),134,'#b695ff','ufo');
  }
  const exit=course.mode==='wave'&&course.speedPortals?tunnelAt(course,course.end):null;
  const portalY=course.dualExitY??course.exitY??(exit?(exit.top+exit.bottom)/2:course.mode==='cube'?FLOOR-46:127);
  if(!course.endless){
   portal(drawX(course.end),portalY,'#ffd58c','exit',course.dualAt?82:130);
   if(course.dualAt)portal(drawX(course.end),2*course.dualAxis-portalY,'#ffd58c','exit',82);
  }
  if(spy)spyArrows(s,reduced);
  if(rings&&!course.endless)nineRings(s);
  if(ufo&&(!course.pairedGates||course.ufoCues))rhythmMarks(s,reduced);
  orbs(s,reduced);
  if(showKeys)demonKeys(s,reduced);
  if(phase==='won'){
   const pose=arcadeExitPose(s,course.end,portalY,clearAge,reduced);
   if(pose.opacity>0){
    ctx.save();ctx.globalAlpha=pose.opacity;
    actor(pose,false,deathAge,reduced,drawX(pose.x));
    ctx.restore();
   }
   drawArcadeClear(ctx,drawX(course.end),portalY,clearAge,tint,reduced);
  }else actor(s,phase==='lost',deathAge,reduced);
  for(const p of particles){
   const a=clamp(p.life/p.max,0,1),x=drawX(p.x);ctx.globalAlpha=a;
   ctx.fillStyle=p.color;ctx.fillRect(x,p.y,p.size,p.size);
  }
  ctx.restore();
 };
}
