import {sawRunRoad} from './saw-run-physics.js';
import {sawRadius} from './drill-physics.js';

const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const position=(axis,eye)=>[...axis,-dot(axis,eye)];

// Road coordinates are lateral, backward, and up. Every obstacle uses the
// same lateral origin and direction as the track at its collision distance.
export function sawRoadPoint(frame,lateral,back,height){
 return [
  frame.x+lateral*frame.cos-back*frame.sin,
  frame.y+lateral*frame.sin+back*frame.cos,
  frame.z+height
 ];
}

function perspective(eye,target,width,height,lens){
 const forward=target.map((n,i)=>n-eye[i]);
 const length=Math.hypot(...forward),horizontal=Math.hypot(forward[0],forward[1]);
 const right=[-forward[1]/horizontal,forward[0]/horizontal,0];
 const down=[right[1]*forward[2]/length,-right[0]*forward[2]/length,-horizontal/length];
 const depth=position(forward.map(n=>n/length),eye);
 const viewX=position(right,eye),viewY=position(down,eye);
 const near=12,far=6400;
 const zScale=(far+near)/(far-near),zOffset=2*near*far/(far-near);
 return new Float32Array(depth.flatMap((w,i)=>[
  viewX[i]*2*lens/width,-viewY[i]*2*lens/height,w*zScale-(i===3?zOffset:0),w
 ]));
}

export function sawRunCamera(run,width,height,previous){
 const {dist,x,time,trackSeed,version}=run;
 const sample=distance=>sawRunRoad(distance,trackSeed,version);
 const origin=sample(dist);
 function road(distance){
  const point=sample(distance),before=sample(distance-15),after=sample(distance+15);
  const turn=Math.atan2(after.x-before.x,30);
  return {x:point.x-origin.x,y:dist-distance,z:point.z-origin.z,edge:point.edge,
   turn,cos:Math.cos(turn),sin:Math.sin(turn)};
 }
 const turn=Math.atan2(sample(dist+195).x-sample(dist-105).x,300);
 const elapsed=previous?Math.max(0,time-previous.time):0;
 const lane=previous?limit(x+(previous.lane-x)*Math.exp(-19*elapsed),x-26,x+26):x;
 const angle=previous?turn+(previous.angle-turn)*Math.exp(-11*elapsed):turn;
 const player=road(dist);
 const [ax,ay,az]=sawRoadPoint(player,lane,0,0);
 const rig={x:ax,y:ay,z:az,cos:Math.cos(angle),sin:Math.sin(angle)};
 // One focal length in both axes gives a true perspective on wide and tall displays.
 const lens=Math.min(width*1.04,height*1.04);
 const trail=Math.max(365,lens*470/width);
 const shoulder=trail*.28;
 const eye=sawRoadPoint(rig,shoulder,trail,trail*.52);
 const aim=sawRoadPoint(rig,-shoulder*.30,-trail*.65,0);
 const upcoming=road(dist+trail*.78);
 const fx=aim[0]+(upcoming.x-aim[0])*.16,fy=aim[1]+(upcoming.y-aim[1])*.16;
 const dx=fx-eye[0],dy=fy-eye[1],length=Math.hypot(dx,dy);
 const runnerDepth=((ax-eye[0])*dx+(ay-eye[1])*dy)/length;
 const runnerPitch=Math.atan2(az+sawRadius-eye[2],runnerDepth);
 const offset=height*(width<height?.17:.21);
 const tilt=runnerPitch+Math.atan(offset/lens);
 const target=[fx,fy,eye[2]+length*Math.tan(tilt)];
 return {road,player,eye,matrix:perspective(eye,target,width,height,lens),rear:trail+150,
  follow:{time,lane,angle}};
}
