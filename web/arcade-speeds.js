// Geometry Dash names the speed tiers by portal, with about 10.4 blocks/s at 1×.
export const arcadeSpeed=Object.freeze({1:312,2:390,3:468});

// The supplied 2.2 reference measures motion in 60 Hz frame units.
const gdFrameRate=60;
export const gdArcadeSpeed=Object.freeze({
 1:.9*5.77000189*gdFrameRate,2:1.1*5.870002*gdFrameRate,3:1.3*6.000002*gdFrameRate
});
export const gdStep=1/240;
export const gdCubePhysics=Object.freeze({
 velocity:11.1800318*gdFrameRate,gravity:.958199024*gdFrameRate**2,fallLimit:15*gdFrameRate,
 groundHalf:15,spin:Math.PI*1.5
});
const flightGravity=.9582*gdFrameRate**2;
export const gdBallPhysics=Object.freeze({
 gravity:flightGravity*.6,fallLimit:15*gdFrameRate
});
export const ballFlipVelocity=(tier,legacy=false)=>
 (tier===3?11.230032*gdFrameRate:gdCubePhysics.velocity)*(legacy?.6:.3);

// Flight velocities are relative to gravity, including the asymmetric caps.
export function gdFlightVelocity(velocity,dt,gravity,mini,ufo,held=false,braking=1,lightShip=false){
 const size=mini?.85:1;
 const acceleration=flightGravity*(ufo?.6:lightShip?(held?-.415:.36):held?-.4:.48)/size;
 const relative=velocity*gravity;
 // Brake only while the ship is travelling against the input.
 const brakingTime=relative*acceleration<0?Math.min(dt,Math.abs(relative/(acceleration*braking))):0;
 const next=relative+acceleration*(dt+brakingTime*(braking-1));
 return gravity*Math.max(-(lightShip?6.75:8)*gdFrameRate/size,Math.min((lightShip?5.7:6.4)*gdFrameRate/size,next));
}
export const gdUfoImpulse=mini=>(mini?8*.85:7)*gdFrameRate;
export const gdBallSpin=tier=>(120*Math.PI/180)/(.2*(tier===3?.6657693:1));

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
