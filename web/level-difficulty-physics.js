export const difficultyMergeVersion=3;
export const difficultyMergeCourse='level-difficulty';
export const difficultyWidth=420;
export const difficultyHeight=516;
export const difficultyLine=98;
export const difficultyDropMs=400;
export const difficultyTickMs=10;
export const difficultySideRoom=55;
export const difficultySpillFloor=difficultyHeight+70;
export const difficultySceneWidth=difficultyWidth+2*difficultySideRoom;
export const difficultyPointsPerUpgrade=24;
export const highestDropFace=5;
export const extremeDifficultyLevel=65;
export const illDifficultyLevel=100;

export const difficultyFaces=[
 ['NA','unrated',13,'#8697b4'],
 ['Easy','easy',18,'#288ef1'],
 ['Normal','normal',23,'#53c956'],
 ['Hard','hard',29,'#ffc12b'],
 ['Harder','harder',35,'#ed7335'],
 ['Insane','insane',42,'#b74de3'],
 ['Easy Demon','demon-easy',49,'#ab72ee'],
 ['Medium Demon','demon-medium',57,'#ffd340'],
 ['Hard Demon','demon-hard',66,'#fe873a'],
 ['Insane Demon','demon-insane',78,'#f25991'],
 ['Extreme Demon','demon-extreme',94,'#f74651'],
 ['ILL','impossible',112,'#693bc9']
].map(([name,art,radius,color],tier)=>({name,icon:'/assets/faces/'+art+'.webp',radius,color,points:tier*(tier+1)/2}));

export const illFace=difficultyFaces.length-1;
export const extremeFace=illFace-1;
export const newDifficultyBoard=()=>({pieces:[],score:0,seen:1,highest:0,serial:0,overflow:false,tick:0,quiet:0,sleeping:true});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const turn=2*Math.PI;
export function difficultyAim(x,tier){
 const inset=difficultyFaces[tier].radius+2;
 return clamp(x,inset,difficultyWidth-inset);
}
export const difficultySpawn=tier=>Math.min(difficultyLine-13,Math.max(32,difficultyFaces[tier].radius+3));

export function copyDifficultyBoard(board){
 return {...board,tick:board.tick??0,quiet:board.quiet??0,sleeping:board.sleeping??!board.pieces.length,
  pieces:board.pieces.map(p=>({angle:0,vx:0,vy:0,spin:0,...p}))};
}

export function spawnDifficultyFace(board,tier,x){
 board.pieces.push({tier,x:difficultyAim(x,tier),y:difficultySpawn(tier),id:++board.serial,angle:0,vx:0,vy:0,spin:0});
 board.seen|=1<<tier;board.highest=Math.max(board.highest,tier);
 board.sleeping=false;board.quiet=0;
}

function wallImpulse(p,nx,ny,r){
 const normal=nx*p.vx+ny*p.vy;
 if(normal>=0)return;
 const bounce=normal<-1.2?1.18:1;
 p.vx-=nx*normal*bounce;p.vy-=ny*normal*bounce;
 const friction=clamp(-(p.vy*nx-p.vx*ny-p.spin*r)/3,normal*.53,-normal*.53);
 p.vx-=ny*friction;p.vy+=nx*friction;p.spin-=friction*2/r;
}

function rim(p,x,r){
 const offset=p.x-x;
 if(Math.abs(offset)>=r||p.y>=difficultyHeight)return;
 if(p.y>=difficultyLine){
  const side=offset<0?-1:1;
  p.x=x+side*r;
  wallImpulse(p,side,0,r);
 }else{
  const dy=p.y-difficultyLine,d=Math.hypot(offset,dy);
  if(d<=0||d>=r)return;
  const nx=offset/d,ny=dy/d;
  p.x=x+nx*r;p.y=difficultyLine+ny*r;
  wallImpulse(p,nx,ny,r);
 }
}

function cup(p){
 const r=difficultyFaces[p.tier].radius;
 rim(p,0,r);rim(p,difficultyWidth,r);
 if(p.x>0&&p.x<difficultyWidth&&p.y>=difficultyHeight-r&&p.y<=difficultyHeight){
  p.y=difficultyHeight-r;
  wallImpulse(p,0,-1,r);
  p.vx*=.993;p.spin*=.993;
 }
}

function separate(a,b,nx,ny,overlap,ra,rb){
 const wa=1/(ra*ra),wb=1/(rb*rb),weight=wa+wb,shift=overlap/weight;
 a.x-=nx*shift*wa;a.y-=ny*shift*wa;b.x+=nx*shift*wb;b.y+=ny*shift*wb;
 const dx=b.vx-a.vx,dy=b.vy-a.vy,closing=dx*nx+dy*ny;
 if(closing>=0)return;
 const normal=-closing*(closing<-1.45?1.13:1)/weight;
 const slip=dy*nx-dx*ny-a.spin*ra-b.spin*rb;
 const tangent=clamp(-slip/(3*weight),-normal*.46,normal*.46);
 const ix=nx*normal-ny*tangent,iy=ny*normal+nx*tangent;
 a.vx-=ix*wa;a.vy-=iy*wa;b.vx+=ix*wb;b.vy+=iy*wb;
 a.spin-=tangent*wa*2/ra;b.spin-=tangent*wb*2/rb;
}

function contacts(board,onMerge){
 const {pieces}=board;
 for(let i=0;i<pieces.length;i++){
  const a=pieces[i],ra=difficultyFaces[a.tier].radius;
  for(let j=i+1;j<pieces.length;j++){
   const b=pieces[j],rb=difficultyFaces[b.tier].radius,reach=ra+rb;
   const dx=b.x-a.x,dy=b.y-a.y;
   if(Math.abs(dx)>reach||Math.abs(dy)>reach)continue;
   const d2=dx*dx+dy*dy;
   if(d2>reach*reach)continue;
   if(a.tier===b.tier&&a.tier<illFace){
    const tier=a.tier+1,x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,points=difficultyFaces[tier].points;
    const id=++board.serial;
    const delta=Math.atan2(Math.sin(a.angle-b.angle),Math.cos(a.angle-b.angle));
    const merged={tier,x,y,id,angle:b.angle+delta*.5,spin:(a.spin+b.spin)*.25,
     vx:(a.vx+b.vx)*.38,vy:(a.vy+b.vy)*.29};
    cup(merged);
    pieces[i]=merged;pieces.splice(j,1);
    board.score+=points;board.seen|=1<<tier;board.highest=Math.max(board.highest,tier);
    onMerge?.({tick:board.tick,tier,id,x:merged.x,y:merged.y,points,from:[{...a},{...b}]});
    break;
   }
   const d=Math.sqrt(d2);
   separate(a,b,d?dx/d:0,d?dy/d:1,reach-d,ra,rb);
  }
 }
}

export function stepDifficultyBoard(board,count,onMerge){
 for(let step=0;step<count&&!board.sleeping&&!board.overflow;step++){
  board.tick++;
  const serial=board.serial;
  for(const p of board.pieces){
   p.vy=Math.min(21,p.vy+.166);
   p.vx*=.998;p.spin*=.988;
   p.x+=p.vx;p.y+=p.vy;p.angle=(p.angle+p.spin)%turn;
  }
  for(let pass=0;pass<5;pass++){
   for(const p of board.pieces)cup(p);
   contacts(board,onMerge);
  }
  for(const p of board.pieces)cup(p);
  board.overflow=board.pieces.some(p=>p.y-difficultyFaces[p.tier].radius>difficultyHeight+22);
  const stable=serial===board.serial&&board.pieces.every(p=>
   Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.spin)*difficultyFaces[p.tier].radius<.23);
  board.quiet=stable?board.quiet+1:0;
  if(board.quiet>=32){
   board.sleeping=true;
   for(const p of board.pieces)p.vx=p.vy=p.spin=0;
  }
 }
}

// Tests and offline previews can settle a drop with the same live simulation.
export function simulateDifficultyDrop(source,tier,x,animate=false){
 const board=copyDifficultyBoard(source),merges=[];
 spawnDifficultyFace(board,tier,x);
 const frames=animate?[{tick:board.tick,pieces:board.pieces.map(p=>({...p}))}]:null;
 for(let i=0;i<1600&&!board.sleeping&&!board.overflow;i++){
  stepDifficultyBoard(board,1,event=>merges.push(event));
  if(frames&&(i%3===2||board.sleeping||board.overflow))frames.push({tick:board.tick,pieces:board.pieces.map(p=>({...p}))});
 }
 return {board,merges,frames};
}
