import {mkdirSync,writeFileSync} from 'node:fs';
import {crc32,deflateSync} from 'node:zlib';
import {Box3,Vector3} from 'three';
import {cubeCatalog,cubeSilhouetteUrl,usesSpritePortrait} from '../web/cube-catalog.js';
import {createCubePortraitProjection} from '../client/cube-portrait-projection.js';
import {cubeSculpture} from '../client/cube-sculptures.js';

const size=256,samples=size*2;
const xAt=(a,b,y)=>a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);

// Every covered sample is black regardless of depth. Uncovered samples, including holes, stay transparent.
function fillTriangle(mask,vertices){
 const [a,b,c]=vertices.sort((p,q)=>p.y-q.y);
 const top=Math.max(0,Math.ceil(a.y-.5)),end=Math.min(samples,Math.ceil(c.y-.5));
 for(let y=top;y<end;y++){
  const center=y+.5,x=xAt(a,c,center),other=center<b.y?xAt(a,b,center):xAt(b,c,center);
  const left=Math.max(0,Math.ceil(Math.min(x,other)-.5)),right=Math.min(samples,Math.ceil(Math.max(x,other)-.5));
  if(left<right)mask.fill(1,y*samples+left,y*samples+right);
 }
}

function projectMask(cube,projection){
 const {geometry,faceGeometry,material}=cubeSculpture(cube);
 try{
  const surfaces=[geometry,faceGeometry].filter(Boolean).map(surface=>surface.getAttribute('position'));
  const bounds=new Box3();
  for(const points of surfaces)bounds.union(new Box3().setFromBufferAttribute(points));
  const matrix=projection(bounds),vertices=[new Vector3(),new Vector3(),new Vector3()];
  const mask=new Uint8Array(samples*samples);
  for(const points of surfaces)for(let i=0;i<points.count;i+=3){
   for(let n=0;n<3;n++){
    const point=vertices[n].fromBufferAttribute(points,i+n).applyMatrix4(matrix);
    point.x=(1+point.x)*samples/2;
    point.y=(1-point.y)*samples/2;
   }
   fillTriangle(mask,vertices);
  }
  return mask;
 }finally{geometry.dispose();faceGeometry?.dispose();material.dispose();}
}

function pngChunk(name,data){
 const typeAndData=Buffer.concat([Buffer.from(name),data]);
 const length=Buffer.alloc(4),checksum=Buffer.alloc(4);
 length.writeUInt32BE(data.length);checksum.writeUInt32BE(crc32(typeAndData));
 return Buffer.concat([length,typeAndData,checksum]);
}

function silhouettePng(mask){
 // Grayscale + alpha. The grayscale channel and each PNG row's filter byte are zero.
 const stride=size*2+1,rows=Buffer.alloc(size*stride);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=2*y*samples+2*x;
  rows[y*stride+2*x+2]=Math.round(255*(mask[i]+mask[i+1]+mask[i+samples]+mask[i+samples+1])/4);
 }
 const header=Buffer.alloc(13);
 header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=4;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),pngChunk('IHDR',header),
  pngChunk('IDAT',deflateSync(rows,{level:9})),pngChunk('IEND',Buffer.alloc(0))]);
}

export function prepareCubeSilhouettes(root){
 const projection=createCubePortraitProjection();
 mkdirSync(new URL('web/assets/cube-silhouettes/',root),{recursive:true});
 for(const cube of cubeCatalog){
  if(usesSpritePortrait(cube))continue;
  writeFileSync(new URL('web'+cubeSilhouetteUrl(cube),root),silhouettePng(projectMask(cube,projection)));
 }
}
