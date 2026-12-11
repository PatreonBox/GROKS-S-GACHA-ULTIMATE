// Geometry Dash names the speed tiers by portal, with about 10.4 blocks/s at 1×.
export const arcadeSpeed=Object.freeze({1:312,2:390,3:468});

export function speedChart(duration,changes){
 let speed=arcadeSpeed[1],x=0,previous=0;
 const speedPortals=changes.map(([time,tier])=>{
  x+=(time-previous)*speed;
  previous=time;speed=arcadeSpeed[tier];
  return {time,x,tier,speed};
 });
 return {speed:arcadeSpeed[1],speedPortals,duration,end:x+(duration-previous)*speed};
}

export function arcadeDistanceAt(course,time){
 const portal=course.speedPortals.findLast(portal=>portal.time<=time);
 return portal?portal.x+(time-portal.time)*portal.speed:time*course.speed;
}
