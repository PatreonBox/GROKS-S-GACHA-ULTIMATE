import {BufferGeometry,Float32BufferAttribute,MathUtils,Vector3} from 'three';
import {cubeFaceProfiles} from './cube-face-profiles.js';

export const cubeFaceProfile=kit=>cubeFaceProfiles[kit];

function sculptHeight(forms,u,v){
 let height=0;
 for(const [x,y,rx,ry,lift] of forms){
  const distance=((u-x)/rx)**2+((v-y)/ry)**2;
  if(distance<1)height+=lift*(1-distance)**2;
 }
 return height;
}

// Keep the outline and all ink details in their original UV positions. The
// fitted face and the edge bevel meet on the same continuous solid.
export function sculptedFaceGeometry(raw,{width,height,centerY,depth,forms,paths}){
 const half=depth/2,source=raw.getAttribute('position');
 const skin=[],normals=[],uv=[],walls=[];
 const normal=new Vector3();
 const uvKey=(x,y)=>Math.round(x*1e5)+','+Math.round(y*1e5);
 const edgeKey=(a,b)=>a<b?a+';'+b:b+';'+a;
 const edges=new Set();
 for(const {outer,holes} of paths)for(const loop of [outer,...holes]){
  const keys=loop.map(([u,v])=>uvKey((u-.5)*width,(v-.5)*height+centerY));
  keys.forEach((key,i)=>edges.add(edgeKey(key,keys[(i+1)%keys.length])));
 }
 const surface=(x,y,side)=>{
  const u=x/width+.5,v=(y-centerY)/height+.5;
  const taper=half*.14*MathUtils.smoothstep(v,.71,1);
  return side*(half-taper+sculptHeight(forms,u,v));
 };
 function vertex(x,y,seam,side){
  const z=surface(x,y,1),step=.001;
  normal.set((z-surface(x+step,y,1))/step,(z-surface(x,y+step,1))/step,1).normalize();
  skin.push(x,y,side*(seam??z));normals.push(normal.x,normal.y,side*normal.z);
  uv.push(x/width+.5,(y-centerY)/height+.5);
 }
 function faceTriangle(at,n,side){
  const x=source.getX(at),y=source.getY(at);
  const bx=source.getX(at+1),by=source.getY(at+1),cx=source.getX(at+2),cy=source.getY(at+2);
  const dx=(bx-x)/n,dy=(by-y)/n,ex=(cx-x)/n,ey=(cy-y)/n;
  const a=uvKey(x,y),b=uvKey(bx,by),c=uvKey(cx,cy);
  const ab=edges.has(edgeKey(a,b)),ac=edges.has(edgeKey(a,c)),bc=edges.has(edgeKey(b,c));
  const z=surface(x,y,1),bz=surface(bx,by,1),cz=surface(cx,cy,1);
  const point=(i,j)=>{
   const seam=j===0&&ab?MathUtils.lerp(z,bz,i/n):i===0&&ac?MathUtils.lerp(z,cz,j/n):i+j===n&&bc?MathUtils.lerp(bz,cz,j/n):undefined;
   vertex(x+i*dx+j*ex,y+i*dy+j*ey,seam,side);
  };
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
   point(i,j);point(i+1,j);point(i,j+1);
   if(i+j<n-1){point(i+1,j);point(i+1,j+1);point(i,j+1);}
  }
 }
 const caps=raw.groups.filter(group=>group.materialIndex===0).reduce((count,group)=>count+group.count/3,0);
 const cuts=caps>90?2:caps>30?3:4;
 for(const {start,count,materialIndex} of raw.groups){
  for(let at=start;at<start+count;at+=3){
   // ExtrudeGeometry reverses the winding of the rear cap. Keep UVs aligned
   // with the silhouette on both sides, including asymmetric and cut-out kits.
   if(materialIndex===0){faceTriangle(at,cuts,Math.sign(source.getZ(at)));continue;}
   for(let i=at;i<at+3;i++){
    const x=source.getX(i),y=source.getY(i),z=source.getZ(i),weight=Math.abs(z)/half;
    walls.push(x,y,z+(surface(x,y,Math.sign(z))-Math.sign(z)*half)*weight**2);
   }
  }
 }
 const body=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(walls,3));
 body.computeVertexNormals();
 const face=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(skin,3))
  .setAttribute('normal',new Float32BufferAttribute(normals,3)).setAttribute('uv',new Float32BufferAttribute(uv,2));
 return {body,face};
}
