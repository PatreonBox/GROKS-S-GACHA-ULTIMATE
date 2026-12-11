import {sawRadius} from './drill-physics.js';

// Coordinates are across the track, backward from the saw, and up.
export function sawRunCamera(width,height){
 const lens=Math.min(width,height)*1.04;
 const rear=Math.max(365,lens*490/width);
 const eyeHeight=rear*.49;
 const playerPitch=Math.atan2(sawRadius-eyeHeight,rear);
 const pitch=playerPitch+Math.atan(height*(width<height?.17:.20)/lens);
 const c=Math.cos(pitch),s=Math.sin(pitch);
 const across=2*lens/width,up=2*lens/height;
 const near=12,far=6400,zScale=(far+near)/(far-near),zOffset=2*near*far/(far-near);
 const eyeDepth=rear*c-eyeHeight*s;
 // One focal length in both axes. The camera moves forward with the saw and
 // holds its pitch and center while the player steers across the platform.
 const matrix=new Float32Array([
  across,0,0,0,
  0,s*up,-c*zScale,-c,
  0,c*up,s*zScale,s,
  0,-(rear*s+eyeHeight*c)*up,eyeDepth*zScale-zOffset,eyeDepth
 ]);
 return {matrix,rear:rear+150};
}
