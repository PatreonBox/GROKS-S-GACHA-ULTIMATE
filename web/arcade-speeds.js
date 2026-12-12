// Geometry Dash names the speed tiers by portal, with about 10.4 blocks/s at 1×.
export const arcadeSpeed=Object.freeze({1:312,2:390,3:468});

// The supplied 2.2 reference measures motion in 60 Hz frame units.
const gdFrameRate=60;
export const gdArcadeSpeed=Object.freeze({
 1:.9*5.77000189*gdFrameRate,2:1.1*5.870002*gdFrameRate,3:1.3*6.000002*gdFrameRate
});
export const gdCubeStep=1/240;
export const gdCubePhysics=Object.freeze({
 velocity:11.1800318*gdFrameRate,gravity:.958199024*gdFrameRate**2,fallLimit:15*gdFrameRate,
 groundHalf:15,spin:Math.PI*1.5
});

export function speedChart(duration,changes,speeds=arcadeSpeed){
 let speed=speeds[1],x=0,previous=0;
 const speedPortals=changes.map(([time,tier])=>{
  x+=(time-previous)*speed;
  previous=time;speed=speeds[tier];
  return {time,x,tier,speed};
 });
 return {speed:speeds[1],speedPortals,duration,end:x+(duration-previous)*speed};
}

export function arcadeDistanceAt(course,time){
 const portal=course.speedPortals.findLast(portal=>portal.time<=time);
 return portal?portal.x+(time-portal.time)*portal.speed:time*course.speed;
}
