// Blue Panel Horizon’s original FBX proportions in playfield units.
export const panelWidth=490;
export const panelScale=panelWidth/.99951202;
export const panelDepth=.48974601*panelScale;
const panelHeight=.23779202*panelScale;
const top=-.65;
export const panelTop=top;
export const panelMaxZ=.11889601;
const tileCount=13;

export function panelOffsets(travel){
 const lead=travel%panelDepth+panelDepth;
 return Array.from({length:tileCount},(_,i)=>lead-i*panelDepth);
}

// The CPU route uses orthographic renders of the same textured panel. This keeps
// the original surface and bevels without rasterizing 714 triangles per tile.
export function paintPanelFaces(g,texture,offsets){
 const w=panelWidth/2,d=panelDepth/2,z=top,b=z-panelHeight;
 const uv=(col,row)=>{
  const u=(col+.003)/3,v=(row+.003)/2,endU=(col+.997)/3,endV=(row+.997)/2;
  return [[u,v],[endU,v],[endU,endV],[u,endV]];
 };
 const face=(cell,points,tint)=>g.picture(texture,points,tint,uv(cell%3,Math.floor(cell/3)));
 for(const y of offsets){
  const front=y+d,back=y-d;
  face(0,[[-w,front,z],[w,front,z],[w,back,z],[-w,back,z]],'#ffffff');
  face(1,[[-w,front,z],[w,front,z],[w,front,b],[-w,front,b]],'#a3c4e6');
  face(2,[[w,front,z],[w,back,z],[w,back,b],[w,front,b]],'#91afd1');
  face(3,[[w,front,b],[-w,front,b],[-w,back,b],[w,back,b]],'#748aa7');
  face(5,[[-w,back,z],[-w,front,z],[-w,front,b],[-w,back,b]],'#91afd1');
 }
}
