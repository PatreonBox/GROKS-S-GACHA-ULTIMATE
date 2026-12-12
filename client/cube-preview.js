import {Box3,Vector3,Color} from 'three';
import {cubeAppearanceKey,usesSpritePortrait} from '../web/cube-catalog.js';
import {cubeFaceCanvas,cubeGlowCanvas,cubeGlowPadding,cubeSpriteUrl} from '../web/cube-appearance.js';
import {createGeometry} from '../web/scene-gl.js';
import {softwareRendererFor} from '../web/scene-software.js';
import {cubeSculpture} from './cube-sculptures.js';
import {createCubePortraitProjection} from './cube-portrait-projection.js';

const size=280;
const keyLight=new Vector3(-.51,.71,.59).normalize(),fillLight=new Vector3(.73,.38,.49).normalize();

function studioLight(normal,i){
 const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i);
 return [.62*Math.max(0,x*keyLight.x+y*keyLight.y+z*keyLight.z),.25*Math.max(0,x*fillLight.x+y*fillLight.y+z*fillLight.z)];
}
const triangle=(position,i)=>[i,i+1,i+2].map(v=>[position.getX(v),position.getY(v),position.getZ(v)]);

async function studioMesh(cube,renderer){
 const sculpture=cubeSculpture(cube),{geometry,faceGeometry,material}=sculpture,mesh=createGeometry(),tint=new Color();
 const {position,normal,color}=geometry.attributes;
 const bounds=new Box3().setFromBufferAttribute(position);
 try{
  for(let i=0;i<position.count;i+=3){
   const [key,fill]=studioLight(normal,i);
   tint.fromBufferAttribute(color,i).multiplyScalar(.47+key+fill).convertLinearToSRGB();
   mesh.surface(triangle(position,i),[tint.r,tint.g,tint.b],{light:1});
  }
  if(faceGeometry){
   const texture=renderer.imageTexture(await cubeFaceCanvas(cube));
   const {position,uv,normal}=faceGeometry.attributes;
   bounds.union(new Box3().setFromBufferAttribute(position));
   for(let i=0;i<position.count;i+=3){
    const [key,fill]=studioLight(normal,i),light=Math.min(1,Math.sqrt(.76+.53*key+.33*fill));
    const points=triangle(position,i),coords=[i,i+1,i+2].map(v=>[uv.getX(v),1-uv.getY(v)]);
    mesh.picture(texture,points,[light,light,light],coords);
   }
  }
 }finally{geometry.dispose();material.dispose();faceGeometry?.dispose();}
 if(usesSpritePortrait(cube)&&cube.palette.glowEnabled){
  const rim=await cubeGlowCanvas(cube),texture=renderer.imageTexture(rim);
  const {width,height,centerY,depth}=sculpture;
  const x=width/2*rim.width/(rim.width-2*cubeGlowPadding),y=height/2*rim.height/(rim.height-2*cubeGlowPadding),z=depth/2;
  const corners=[[-x,centerY+y,z],[-x,centerY-y,z],[x,centerY-y,z],[x,centerY+y,z]];
  mesh.picture(texture,[corners[0],corners[1],corners[2]],[1,1,1],[[0,0],[0,1],[1,1]]);
  mesh.picture(texture,[corners[0],corners[2],corners[3]],[1,1,1],[[0,0],[1,1],[1,0]]);
 }
 return {mesh,bounds};
}

// The small depth-buffered renderer keeps all previews 3D with or without WebGL.
export function createCubePortraitRenderer(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const renderer=softwareRendererFor(canvas);
 if(!renderer)throw Error('Could not create a cube preview surface.');
 const projection=createCubePortraitProjection();
 let cached,appearance;
 async function render(cube,capture,yaw,pitch){
  const key=cubeAppearanceKey(cube);
  if(appearance!==key){cached=studioMesh(cube,renderer);appearance=key;}
  const {mesh,bounds}=await cached;
  renderer.render(projection(bounds,yaw,pitch).elements,[mesh]);
  return capture();
 }
 return {
  portrait(cube){if(usesSpritePortrait(cube))return cubeSpriteUrl(cube);return render(cube,()=>canvas.toDataURL('image/webp',.94));},
  async view(target,cube,yaw,pitch){
   if(usesSpritePortrait(cube)&&Math.abs(yaw)+Math.abs(pitch)<.001){
    const image=new Image();image.src=await cubeSpriteUrl(cube);await image.decode();
    target.width=target.height=size;
    target.getContext('2d').drawImage(image,0,0,size,size);
    return;
   }
   return render(cube,()=>{
    if(target.width!==size||target.height!==size)target.width=target.height=size;
    const context=target.getContext('2d');
    context.clearRect(0,0,size,size);context.drawImage(canvas,0,0);
   },yaw,pitch);
  }
 };
}
