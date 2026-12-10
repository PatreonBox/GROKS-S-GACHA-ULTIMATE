export const sawRunVersion=3;
export const sawRunCourse='saw-run';
export const sawRunBlade={halfWidth:9,halfLength:31};

const turn=2*Math.PI;
const sections=['tunnel','laser','slalom','chicane','tunnel','laser','chicane','slalom'];

export function sawRunRoad(distance,seed){
 const phase=seed/0x100000000*turn;
 const side=seed%2?1:-1;
 return {
  x:side*(278*Math.sin(distance/435)+119*Math.sin(distance/1000+phase)),
  z:41*Math.sin(distance/640+phase)+26*Math.sin(distance/1030),
  edge:216+15*Math.cos(distance/356+phase)
 };
}

export function sawRunGate(run,distance,speed){
 const index=run.serial,type=sections[(index-1)%sections.length];
 const direction=run.random()<.5?1:-1;
 const phase=run.random()*turn;
 const rows=[{distance,type,direction,phase,depth:type==='laser'?54:44}];
 if(type==='chicane')rows.push({distance:distance+Math.max(182,speed*.38),type,direction:-direction,phase,depth:44});
 return {index,distance,rows,cleared:false};
}

export function sawRunBarriers(run,row,time){
 const {edge}=sawRunRoad(row.distance,run.trackSeed);
 if(row.type==='laser'){
  const halfWidth=47;
  const x=Math.sin(row.phase+time*(1.56+Math.min(.72,row.distance/39000)))*(edge-halfWidth-14);
  return [{left:x-halfWidth,right:x+halfWidth,height:69,laser:true}];
 }
 const tunnel=row.type==='tunnel',chicane=row.type==='chicane';
 const center=row.direction*(tunnel?54:chicane?69:103);
 const opening=Math.max(chicane?92:85,(tunnel?105:chicane?99:102)-row.distance/2300);
 const height=tunnel?112:chicane?56:82;
 return [{left:-edge,right:center-opening,height},{left:center+opening,right:edge,height}];
}

export function sawRunContact(run,gate,distance){
 if(Math.abs(run.x)>sawRunRoad(distance,run.trackSeed).edge)return {margin:-1,reason:'fall'};
 for(const row of gate.rows){
  const reach=sawRunBlade.halfLength+row.depth/2;
  if(Math.abs(row.distance-distance)>reach)continue;
  for(const {left,right} of sawRunBarriers(run,row,run.time)){
   const margin=(Math.max(left-run.x,run.x-right)-sawRunBlade.halfWidth)/59;
   if(margin<0)return {margin};
   gate.margin=Math.min(gate.margin??1,margin);
  }
 }
 const last=gate.rows.at(-1);
 if(distance>last.distance+last.depth/2+sawRunBlade.halfLength)return {margin:gate.margin??1};
}
