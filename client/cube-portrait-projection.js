import {Matrix4,PerspectiveCamera,Vector3} from 'three';

// The shop portrait and its locked silhouette are framed from the same bounds.
export function createCubePortraitProjection(){
 const camera=new PerspectiveCamera(30,1,.1,12),matrix=new Matrix4(),center=new Vector3(),point=new Vector3();
 return (bounds,yaw=.45,pitch=.29)=>{
  bounds.getCenter(center);
  camera.position.copy(center).addScaledVector(point.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)),4);
  camera.lookAt(center);camera.zoom=1;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  let extent=.01;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
   point.set(x,y,z).project(camera);extent=Math.max(extent,Math.abs(point.x),Math.abs(point.y));
  }
  camera.zoom=.89/extent;camera.updateProjectionMatrix();
  return matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 };
}
