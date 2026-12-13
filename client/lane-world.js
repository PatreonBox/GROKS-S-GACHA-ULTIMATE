import * as THREE from 'three';
import {makeTower} from './kingdom-model.js';

// A locked front camera means static geometry only needs to be projected
// once. Keep the same Kingdom meshes without holding another WebGL context.
const cache=new Map();
const evil={'9ce7e3':'dc2457','20717b':'64113f','f3ecda':'403454','d8c79d':'79587f','8e8b82':'2e2245',
 'ffe0a0':'ff4333','eeb852':'ff2244','7ce5d9':'ff2244','a36c3b':'260e22','e8be58':'ff743a','495a8c':'421635','60457c':'a52a49'};
export function towerPortrait(level,enemy){
 const key=level+':'+enemy;
 if(cache.has(key))return cache.get(key);
 const tower=makeTower(level),faces=[];
 tower.position.set(0,0,0);
 tower.updateMatrixWorld(true);
 const height=new THREE.Box3().setFromObject(tower).max.y;
 const c=document.createElement('canvas'),p=c.getContext('2d');
 c.height=630;c.width=360;
 const scale=605/height;
 const light=new THREE.Vector3(-.65,.65,.7).normalize();
 const materials=new Set();
 tower.traverseVisible(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,attr=g.attributes.position,index=g.index;
  const position=Array.from({length:attr.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld));
  for(let i=0;i<(index?.count??attr.count);i+=3){
   const [a,b,d]=[0,1,2].map(j=>position[index?index.getX(i+j):i+j]);
   const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
   const mat=Array.isArray(m.material)?m.material[g.groups.find(group=>i>=group.start&&i<group.start+group.count)?.materialIndex||0]:m.material;
   if(n.z<0&&mat.side!==THREE.DoubleSide)continue;
   const hex=mat.color.getHexString();
   const shade=new THREE.Color('#'+(enemy?evil[hex]||hex:hex)).multiplyScalar(.52+.63*Math.max(0,n.dot(light)));
   faces.push({z:a.z+b.z+d.z,points:[a,b,d].map(v=>[180+v.x*scale,627-v.y*scale]),color:shade.getStyle()});
  }
 });
 faces.sort((a,b)=>a.z-b.z);
 p.lineWidth=.85;p.lineJoin='round';
 for(const f of faces){
  p.beginPath();p.moveTo(...f.points[0]);p.lineTo(...f.points[1]);p.lineTo(...f.points[2]);p.closePath();
  p.fillStyle=p.strokeStyle=f.color;p.fill();p.stroke();
 }
 tower.traverse(m=>{
  if(!m.isMesh)return;
  m.geometry.dispose();
  for(const mat of [].concat(m.material))materials.add(mat);
 });
 for(const mat of materials){mat.map?.dispose();mat.dispose()}
 if(cache.size>=4)cache.delete(cache.keys().next().value);
 cache.set(key,c);
 return c;
}

// Project both sides of a rigid card. Each face is affine under this
// orthographic lens, including the change in visible edge as it lunges.
const shape=new THREE.BoxGeometry(1,1,.1);
const vertices=Array.from({length:24},(_,i)=>new THREE.Vector3().fromBufferAttribute(shape.attributes.position,i));
const transform=new THREE.Matrix4(),pose=new THREE.Euler();
const projected=vertices.map(()=>new THREE.Vector3());
export function drawCard(ctx,texture,x,y,w,h,yaw,lean){
 transform.makeRotationFromEuler(pose.set(0,yaw,lean,'ZXY'));
 for(let i=0;i<24;i++){
  const v=projected[i].copy(vertices[i]).applyMatrix4(transform);
  v.x=x+w*v.x;v.y=y-h*v.y;
 }
 for(const offset of [yaw>0?0:4,16]){
  const [a,b,c,d]=projected.slice(offset,offset+4);
  if(offset===16){
   ctx.save();
   ctx.transform(b.x-a.x,b.y-a.y,c.x-a.x,c.y-a.y,a.x,a.y);
   ctx.drawImage(texture,0,0,1,1);ctx.restore();
  }else{
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(d.x,d.y);ctx.lineTo(c.x,c.y);
   ctx.closePath();ctx.fillStyle='#172038';ctx.fill();
  }
 }
}
