import {sawTrackEdge} from './drill-physics.js';

// Sections of the supplied Blue Panel Horizon after a quarter-turn. Extrude the
// straight section into the distance and keep its curved end only at the near edge.
const scale=490/(2*.244385);
const top=-.65,lip=top-(.11499-.09692)*scale,bottom=top-(.11499+.118896)*scale;
const wallInset=(.244385-.241455)*scale;
const textureSize=430;
const sections=[
 [-4700,sawTrackEdge], [96,sawTrackEdge], [102,244], [118,240], [134,231],
 [145,219], [157,200], [163,187], [169,169], [173,157], [177,132]
];
const faces=[];
const shading=[1,.88,.82,.69,.54,.69,.82,.88];
const profile=(y,w)=>{
 const inner=w-wallInset;
 return [[-w,y,top],[w,y,top],[w,y,lip],[inner,y,lip],[inner,y,bottom],
  [-inner,y,bottom],[-inner,y,lip],[-w,y,lip]];
};
const textureAcross=(point,face)=>face===0||face===4?point[0]:point[2]+(face===2||face===6?point[0]:0);
for(let i=1;i<sections.length;i++){
 const from=profile(...sections[i-1]),to=profile(...sections[i]);
 for(let side=0;side<from.length;side++){
  const next=(side+1)%from.length;
  const points=[from[side],from[next],to[next],to[side]];
  faces.push({points,shade:shading[side],coords:points.map(point=>textureAcross(point,side)/textureSize)});
 }
}
const near=profile(...sections.at(-1)),end=[near[0],near[1],near[4],near[5]];
faces.push({points:end,shade:.76,coords:end.map(p=>p[0]/textureSize),cap:true});

export function paintDrillPlatform(g,texture,travel,floor){
 const phase=travel%textureSize;
 for(const {points,shade,coords,cap} of faces){
  const tint=floor.map(channel=>channel*shade);
  if(texture)g.picture(texture,points,tint,points.map((p,i)=>[coords[i],((cap?p[2]:p[1])-phase)/textureSize]));
  else g.surface(points,tint,{light:1});
 }
}
