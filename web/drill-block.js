// Khalfanel’s supplied Geometry Dash Blocks mesh. See training-art/block-credit.txt.
// Each six-index coplanar pair in the source glTF is stored as one quad.
const vertices=[
 [1.0,-1.0,1.0],
 [-1.0,-1.0,1.0],
 [-0.880672,-0.880672,1.0],
 [0.880672,-0.880672,1.0],
 [-1.0,1.0,1.0],
 [-0.880672,0.880672,1.0],
 [1.0,1.0,1.0],
 [0.880672,0.880672,1.0],
 [1.0,1.0,-1.0],
 [0.880672,1.0,0.880672],
 [0.880672,1.0,-0.880672],
 [-0.880672,1.0,0.880672],
 [-1.0,1.0,-1.0],
 [-0.880672,1.0,-0.880672],
 [-1.0,0.880672,0.880672],
 [-1.0,0.880672,-0.880672],
 [-1.0,-0.880672,0.880672],
 [-1.0,-1.0,-1.0],
 [-1.0,-0.880672,-0.880672],
 [1.0,-1.0,-1.0],
 [0.880672,-0.880672,-1.0],
 [-0.880672,-0.880672,-1.0],
 [0.880672,0.880672,-1.0],
 [-0.880672,0.880672,-1.0],
 [1.0,-0.880672,0.880672],
 [1.0,-0.880672,-0.880672],
 [1.0,0.880672,0.880672],
 [1.0,0.880672,-0.880672],
 [-0.880672,-1.0,0.880672],
 [-0.880672,-1.0,-0.880672],
 [0.880672,-1.0,0.880672],
 [0.880672,-1.0,-0.880672],
];
const panels=[
 [[0,12,4,14,15],[0,4,1,16,14],[0,1,17,18,16],[0,17,12,15,18],[1,15,14,16,18]],
 [[0,19,0,24,25],[0,0,6,26,24],[0,6,8,27,26],[0,8,19,25,27],[1,25,24,26,27]],
 [[0,17,1,28,29],[0,1,0,30,28],[0,0,19,31,30],[0,19,17,29,31],[1,29,28,30,31]],
 [[0,8,6,9,10],[0,6,4,11,9],[0,4,12,13,11],[0,12,8,10,13],[1,10,9,11,13]],
 [[0,17,19,20,21],[0,19,8,22,20],[0,8,12,23,22],[0,12,17,21,23],[2,21,20,22,23]],
 [[0,0,1,2,3],[0,1,4,5,2],[0,4,6,7,5],[0,6,0,3,7],[2,3,2,5,7]],
];
const materials=['#f4f8ff','#425365','#10151c'];

export function drawDrillBlock(mesh,x,y,z,width,depth,height,showLeft=true,showRight=true,{colors=materials,yaw=0,light,showFar=false}={}){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const points=vertices.map(([u,v,w])=>{
  const side=u*width/2,back=v*depth/2;
  return [x+side*c-back*s,y+side*s+back*c,z+w*height/2];
 });
 const lighting=light===undefined?undefined:{light};
 for(let side=0;side<panels.length;side++){
  // Joining cubes share their end faces. Only rotating blocks expose their far face.
  if((side===2&&!showFar)||(side===0&&!showLeft)||(side===1&&!showRight))continue;
  for(const [material,a,b,c,d] of panels[side]){
   mesh.surface([points[a],points[b],points[c],points[d]],colors[material],lighting);
  }
 }
}
