import {difficultyAim,difficultyFaces,difficultyHeight,difficultyLine,difficultySceneWidth,difficultySideRoom,difficultySpawn,difficultySpillFloor,difficultySpillViewBottom,difficultyWidth,extremeFace} from './level-difficulty-physics.js';
import {arenaParticleAtlas} from './arena-particles.js';

const ratioLimit=1.65;
const glows=['#a9defe','#81ddff','#9ef66d','#ffe78c','#ffb664','#e9b7ff','#f0acff','#fff281','#ffc973','#ff8ddb','#ffcb7b','#c6a6ff'];
export const difficultyBurstDuration=event=>event.combo>1?1060:780;
const impactMs=165;

// Stretch along the tangent as the normal compresses. The contact point
// stays anchored and the actual colliders, aim and saved board stay circular.
function impactPose(piece,hit,elapsed){
 const t=Math.max(0,(elapsed-hit.at)/impactMs);
 const wave=t<.2?Math.sin(t*Math.PI*2.5):Math.cos((t-.2)*Math.PI*1.5)*((1-t)/.8)**2;
 const squeeze=wave*hit.amount;
 const offset=squeeze*difficultyFaces[piece.tier].radius;
 return {...piece,x:piece.x-hit.nx*offset,y:piece.y-hit.ny*offset,axis:hit.axis,stretch:1-squeeze};
}

function shadedToken(face){
 const token=document.createElement('canvas');
 token.width=token.height=180;
 const ctx=token.getContext('2d');
 const gleam=ctx.createRadialGradient(62,47,4,90,91,89);
 gleam.addColorStop(0,'#bedbfb');
 gleam.addColorStop(.2,face.color);
 gleam.addColorStop(.68,face.color);
 gleam.addColorStop(1,'#14243b');
 ctx.fillStyle=gleam;ctx.beginPath();ctx.arc(90,90,86,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#081321';ctx.lineWidth=5;ctx.stroke();
 ctx.strokeStyle='#dcf3ff73';ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(90,90,76,0,Math.PI*2);ctx.stroke();
 return token;
}

function drawBurst(ctx,event,elapsed,smoke){
 const {x,y,tier,points}=event,progress=elapsed/difficultyBurstDuration(event),extreme=tier>=extremeFace,color=glows[tier];
 if(progress<0||progress>1)return;
 const radius=difficultyFaces[tier].radius;
 ctx.save();
 ctx.translate(x,y);
 if(event.combo>1){
  ctx.beginPath();ctx.arc(0,0,radius*(.65+progress*1.48),0,Math.PI*2);
  ctx.strokeStyle=color;ctx.globalAlpha=.74*(1-progress)**2;ctx.lineWidth=2.5;
  ctx.stroke();ctx.globalAlpha=1;
 }
 if(smoke.naturalWidth)for(let i=0;i<8;i++){
  const time=Math.max(0,progress-i*.018),angle=i*2.399+event.id*.71;
  const lift=radius*(.34+time*1.35),size=radius*(.54+time*1.24);
  ctx.save();ctx.translate(Math.cos(angle)*lift,Math.sin(angle)*lift*.4-time*48);
  ctx.rotate(angle+time*.68);ctx.globalAlpha=Math.sin(Math.PI*time)*.48*(1-time*.72);
  ctx.drawImage(smoke,(i%2?4:3)*129,3*129,129,129,-size/2,-size/2,size,size);
  ctx.restore();
 }
 ctx.fillStyle=color;
 const count=extreme?26:9+tier;
 for(let i=0;i<count;i++){
  const direction=i*Math.PI*2/count,travel=radius*(.6+progress*(.9+i%3*.39));
  const edge=Math.max(2,(1-progress)*(3+tier*.41));
  ctx.save();ctx.translate(Math.cos(direction)*travel,Math.sin(direction)*travel);ctx.rotate(direction+progress*1.4);
  ctx.fillRect(-edge/2,-edge/2,edge,edge);ctx.restore();
 }
 ctx.globalAlpha=Math.min(1,(1-progress)*2);
 ctx.font='900 '+(extreme?27:20)+'px "GD Main", Arial, sans-serif';ctx.textAlign='center';
 ctx.strokeStyle='#131d2e';ctx.lineWidth=5;
 const caption='+'+points,captionY=-radius*.68-progress*47;
 ctx.strokeText(caption,0,captionY);ctx.fillText(caption,0,captionY);
 ctx.restore();
}

export function createDifficultyArt(field){
 const canvas=field.querySelector('.difficulty-ink'),modelCanvas=field.querySelector('.difficulty-model');
 const ctx=canvas.getContext('2d'),sprites=difficultyFaces.map(shadedToken);
 const impacts=new Map();
 function impact(id,nx,ny,speed,at){
  if(speed<1.8)return;
  const last=impacts.get(id),amount=Math.min(.08,speed*.0065);
  if(last&&at-last.at<55&&amount<=last.amount)return;
  impacts.set(id,{nx,ny,axis:Math.atan2(ny,nx),amount,at});
 }
 let previous,world,closed=false,lastFrame=null,reframing=false;
 const view={left:-difficultySideRoom,width:difficultySceneWidth,top:0,bottom:difficultySpillFloor};
 const smoke=new Image();
 smoke.src=arenaParticleAtlas;
 const prints=difficultyFaces.map(face=>{
  const sprite=new Image();
  sprite.onload=()=>{if(previous)draw(previous);};
  sprite.src=face.icon;
  return sprite;
 });
 function token(piece,opacity=1){
  const {x,y,tier,angle,scale=1,stretch=1,axis=angle}=piece,{radius}=difficultyFaces[tier],print=prints[tier];
  ctx.save();ctx.translate(x,y);ctx.rotate(axis);ctx.scale(scale*stretch,scale/stretch);
  if(axis!==angle)ctx.rotate(angle-axis);
  ctx.globalAlpha=opacity;
  ctx.drawImage(sprites[tier],-radius,-radius,radius*2,radius*2);
  if(print.naturalWidth){
   const w=radius*1.53,h=w*print.naturalHeight/print.naturalWidth;
   ctx.drawImage(print,-w/2,-h/2,w,h);
  }
  ctx.restore();
 }
 function frameCup(state){
  let highest=difficultyLine;
  for(const piece of state.pieces)highest=Math.min(highest,piece.y-difficultyFaces[piece.tier].radius);
  const headroom=19+(state.tier===null?0:2*difficultyFaces[state.tier].radius);
  const top=Math.min(0,highest-headroom),bottom=state.danger?difficultySpillViewBottom:difficultySpillFloor;
  const elapsed=lastFrame===null?Infinity:Math.max(0,state.elapsed-lastFrame);
  const blend=1-Math.exp(-elapsed/105);
  lastFrame=state.elapsed;
  const follow=(value,target)=>Math.abs(value-target)<.35?target:value+(target-value)*blend;
  // One frame for every tier, independent of spawn height and the incoming face.
  view.top=state.steady?-14:follow(view.top,top);
  view.bottom=state.steady?difficultySpillFloor:follow(view.bottom,bottom);
  const height=view.bottom-view.top;
  view.width=difficultySceneWidth*height/difficultySpillFloor;
  view.left=(difficultyWidth-view.width)/2;
  field.style.setProperty('--cup-edge',-view.left/view.width*100+'%');
  field.style.setProperty('--cup-rim',(difficultyLine-view.top)/height*100+'%');
  field.style.setProperty('--cup-base',(difficultyHeight-view.top)/height*100+'%');
  reframing=!state.steady&&(view.top!==top||view.bottom!==bottom);
  return height;
 }
 function draw(state){
  previous=state;
  if(closed)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const density=Math.min(ratioLimit,devicePixelRatio||1),pw=Math.round(w*density),ph=Math.round(h*density);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  const height=frameCup(state),sx=pw/view.width,sy=ph/height;
  ctx.setTransform(sx,0,0,sy,-view.left*sx,-view.top*sy);
  ctx.clearRect(view.left,view.top,view.width,height);
  const grow=new Map();
  if(!state.steady)for(const {event,at} of state.bursts){
   const q=(state.elapsed-at)/(event.combo>1?470:290);
   if(q<0){grow.set(event.id,.57);continue;}
   if(q>=1)continue;
   const scale=q<.49?.57+1.12*q:1+Math.sin((1-q)*Math.PI*3)*.115*(1-q);
   grow.set(event.id,scale);
   if(q<.4)for(const before of event.from)
    token({...before,x:before.x+(event.x-before.x)*q*2.5,y:before.y+(event.y-before.y)*q*2.5,scale:1-q*1.5},.64*(1-q*2.5));
   if(q>=.4&&!state.pieces.some(piece=>piece.id===event.id))
    token({...event,angle:0,scale},.76*(1-q));
  }
  if(state.steady)impacts.clear();
  for(const [id,hit] of impacts)if(state.elapsed-hit.at>=impactMs)impacts.delete(id);
  const pieces=grow.size||impacts.size?state.pieces.map(p=>{
   const hit=impacts.get(p.id);
   const pose=hit?impactPose(p,hit,state.elapsed):p;
   return grow.has(p.id)?{...pose,scale:grow.get(p.id)}:pose;
  }):state.pieces;
  let modeled=false;
  if(world){
   try{modeled=world.draw(pieces,w,h,view);}catch{fallback();}
  }
  field.toggleAttribute('data-modeled',modeled);
  if(!modeled)pieces.forEach(piece=>token(piece));
  if(state.aim!==null){
   const x=difficultyAim(state.aim,state.tier),y=difficultySpawn(state.tier,x,state.pieces);
   ctx.save();ctx.strokeStyle='#b3f5fda8';ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.beginPath();
   ctx.moveTo(x,y+difficultyFaces[state.tier].radius);ctx.lineTo(x,difficultyHeight);ctx.stroke();ctx.restore();
   token({x,y,tier:state.tier,angle:0},.81);
  }
  if(state.danger){
   ctx.fillStyle='#ff5d6c20';ctx.fillRect(view.left,difficultyHeight,view.width,view.bottom-difficultyHeight);
  }
  if(!state.steady)for(const burst of state.bursts)drawBurst(ctx,burst.event,state.elapsed-burst.at,smoke);
 }
 function fallback(){
  world?.destroy();world=null;
  field.removeAttribute('data-modeled');
 }
 function contextLost(event){
  event.preventDefault();
  fallback();
  if(previous)draw(previous);
 }
 modelCanvas.addEventListener('webglcontextlost',contextLost);
 const resize=new ResizeObserver(()=>{if(previous)draw(previous);});
 resize.observe(field);
 import('/difficulty-world.js').then(({difficultyWorld})=>{
  if(closed)return;
  world=difficultyWorld(modelCanvas,()=>{if(previous)draw(previous);});
  if(previous)draw(previous);
 }).catch(()=>{});
 return {draw,impact,clearImpacts(){impacts.clear()},get animating(){return reframing||impacts.size>0},
  worldY:fraction=>view.top+fraction*(view.bottom-view.top),worldX:fraction=>view.left+fraction*view.width,destroy(){
  closed=true;resize.disconnect();modelCanvas.removeEventListener('webglcontextlost',contextLost);fallback();
 }};
}
