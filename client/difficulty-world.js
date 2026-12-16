import {lowDetail,pixelRatio} from '../web/render-quality.js';
import {
 AmbientLight,Color,DirectionalLight,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,
 OrthographicCamera,PlaneGeometry,Scene,SphereGeometry,SRGBColorSpace,TextureLoader,TorusGeometry,WebGLRenderer
} from 'three';
import {difficultyFaces,difficultySideRoom,difficultySpillFloor,difficultyWidth} from '../web/level-difficulty-physics.js';

export function difficultyWorld(canvas,onPrint){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:!lowDetail(),powerPreference:'low-power'});
 renderer.setClearColor(0,0);
 renderer.setPixelRatio(Math.min(1.65,pixelRatio()));
 const scene=new Scene(),camera=new OrthographicCamera(-difficultySideRoom,difficultyWidth+difficultySideRoom,difficultySpillFloor,0,1,1600);
 camera.position.z=720;
 const key=new DirectionalLight(0xe5f7ff,2.15),rim=new DirectionalLight(0x5aa3ec,1.0);
 key.position.set(-225,330,510);rim.position.set(140,-220,120);
 scene.add(key,rim,new AmbientLight(0xc2dfff,.68));

 const sphere=new SphereGeometry(1,28,20),framing=new TorusGeometry(.87,.027,8,36),decal=new PlaneGeometry();
 const meshes=new Map(),loader=new TextureLoader();
 const materials=difficultyFaces.map(face=>{
  const color=new Color(face.color);
  const skin=new MeshStandardMaterial({color,roughness:.39,metalness:.14});
  const band=new MeshBasicMaterial({color:color.clone().lerp(new Color(0xf3ffff),.4)});
  const map=loader.load(face.icon,texture=>{texture.colorSpace=SRGBColorSpace;onPrint();});
  const print=new MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.05,toneMapped:false});
  return {skin,band,map,print};
 });
 let width=0,height=0;
 function draw(pieces,w,h,{left,width:span,top,bottom}){
  if(!w||!h||renderer.getContext().isContextLost())return false;
  if(width!==w||height!==h){width=w;height=h;renderer.setSize(w,h,false);}
  const upper=difficultySpillFloor-top,lower=difficultySpillFloor-bottom;
  if(camera.left!==left||camera.top!==upper||camera.bottom!==lower){
   camera.left=left;camera.right=left+span;camera.top=upper;camera.bottom=lower;
   camera.updateProjectionMatrix();
  }
  const active=new Set();
  for(const piece of pieces){
   active.add(piece.id);
   const {tier,x,y,angle}=piece,{radius}=difficultyFaces[tier];
   let model=meshes.get(piece.id);
   if(model?.tier!==tier){
    if(model)scene.remove(model.group);
    const {skin,band,map,print}=materials[tier];
    const group=new Group();
    const core=new Mesh(sphere,skin),ring=new Mesh(framing,band),face=new Mesh(decal,print);
    ring.position.z=.47;face.position.z=1.01;
    group.add(core,ring,face);group.scale.setScalar(radius);scene.add(group);
    model={group,face,tier,map};
    meshes.set(piece.id,model);
   }
   const {group,face,map}=model;
   const shape=map.image?map.image.height/map.image.width:1;
   face.scale.set(1.52,1.52*shape,1);
   const size=radius*(piece.scale??1),axis=piece.axis??angle,stretch=piece.stretch??1;
   group.position.set(x,difficultySpillFloor-y,0);
   group.rotation.z=-axis;
   group.scale.set(size*stretch,size/stretch,size);
   face.rotation.z=axis-angle;
  }
  for(const [id,model] of meshes){
   if(active.has(id))continue;
   scene.remove(model.group);meshes.delete(id);
  }
  renderer.render(scene,camera);
  return true;
 }
 function destroy(){
  for(const material of materials){material.skin.dispose();material.band.dispose();material.print.dispose();material.map.dispose();}
  sphere.dispose();framing.dispose();decal.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
 }
 return {draw,destroy};
}
