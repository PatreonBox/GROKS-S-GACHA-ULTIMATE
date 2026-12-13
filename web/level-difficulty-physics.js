export const difficultyMergeVersion=6;
export const difficultyMergeCourse='level-difficulty';
export const difficultyWidth=420;
export const difficultyHeight=516;
export const difficultyLine=98;
export const difficultyDropMs=400;
export const difficultyTickMs=10;
export const difficultySideRoom=55;
export const difficultySpillFloor=difficultyHeight+70;
export const difficultySpillViewBottom=difficultySpillFloor+76;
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
const mergeSpacing=17,comboWindow=68;
export const newDifficultyBoard=()=>({pieces:[],score:0,seen:1,highest:0,serial:0,overflow:false,tick:0,quiet:0,sleeping:true,
 combo:0,lastMergeTick:null});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const turn=2*Math.PI;
const cupSide=x=>x<0?-1:x>difficultyWidth?1:0;
export function difficultyAim(x,tier){
 const inset=difficultyFaces[tier].radius+2;
 return clamp(x,inset,difficultyWidth-inset);
}
export function difficultySpawn(tier,x,pieces){
 const radius=difficultyFaces[tier].radius;
 let y=Math.min(difficultyLine-13,Math.max(32,radius+3));
 for(const piece of pieces){
  const distance=Math.abs(x-piece.x),reach=radius+difficultyFaces[piece.tier].radius+6;
  if(distance<reach)y=Math.min(y,piece.y-Math.sqrt(reach**2-distance**2));
 }
 return y;
}

export function copyDifficultyBoard(board){
 return {...board,tick:board.tick??0,quiet:board.quiet??0,sleeping:board.sleeping??!board.pieces.length,
  combo:board.combo??0,lastMergeTick:board.lastMergeTick??null,
  pieces:board.pieces.map(p=>({angle:0,vx:0,vy:0,spin:0,side:cupSide(p.x),...p}))};
}

export function spawnDifficultyFace(board,tier,x){
 x=difficultyAim(x,tier);
 board.pieces.push({tier,x,y:difficultySpawn(tier,x,board.pieces),id:++board.serial,angle:0,vx:0,vy:0,spin:0,side:0});
 board.seen|=1<<tier;board.highest=Math.max(board.highest,tier);
 board.sleeping=false;board.quiet=0;board.combo=0;
}

function wallImpulse(p,nx,ny,r){
 const normal=nx*p.vx+ny*p.vy;
 if(normal>=0)return;
 const bounce=normal<-1.2?1.18:1;
 p.vx-=nx*normal*bounce;p.vy-=ny*normal*bounce;
 const friction=clamp(-(p.vy*nx-p.vx*ny-p.spin*r)/3,normal*.53,-normal*.53);
 p.vx-=ny*friction;p.vy+=nx*friction;p.spin-=friction*2/r;
}

function rim(p,x,direction,r){
 const above=Math.max(0,difficultyLine-p.y);
 const reach=Math.sqrt(Math.max(0,r*r-above*above));
 if(direction*(p.x-x)>=reach)return;
 p.x=x+direction*reach;
 wallImpulse(p,direction*reach/r,-above/r,r);
}

function cup(p){
 const r=difficultyFaces[p.tier].radius;
 p.side??=cupSide(p.x);
 // A disk can change sides only with its full diameter above the open rim.
 if(p.y+r<=difficultyLine){p.side=cupSide(p.x);return;}
 if(p.side){
  rim(p,p.side<0?0:difficultyWidth,p.side,r);
  return;
 }
 rim(p,0,1,r);rim(p,difficultyWidth,-1,r);
 // Resolve from the original side even if a stacked contact pushed the center through the slab.
 if(p.y>difficultyHeight-r){
  p.y=difficultyHeight-r;
  wallImpulse(p,0,-1,r);
 }
}

export function repairDifficultyBoard(source){
 const board=copyDifficultyBoard(source);
 for(const p of board.pieces)cup(p);
 board.overflow=board.overflow&&board.pieces.some(hasSpilled);
 return board;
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
   if(a.side!==b.side&&Math.max(a.y,b.y)>=difficultyLine)continue;
   const dx=b.x-a.x,dy=b.y-a.y;
   if(Math.abs(dx)>reach||Math.abs(dy)>reach)continue;
   const d2=dx*dx+dy*dy;
   if(d2>reach*reach)continue;
   const since=board.lastMergeTick==null?Infinity:board.tick-board.lastMergeTick;
   if(!board.overflow&&a.tier===b.tier&&a.tier<illFace&&since>=mergeSpacing){
    const tier=a.tier+1,x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,points=difficultyFaces[tier].points;
    const id=++board.serial;
    const delta=Math.atan2(Math.sin(a.angle-b.angle),Math.cos(a.angle-b.angle));
    const merged={tier,x,y,id,side:a.side===b.side?a.side:cupSide(x),angle:b.angle+delta*.5,spin:(a.spin+b.spin)*.25,
     vx:(a.vx+b.vx)*.38,vy:(a.vy+b.vy)*.29};
    cup(merged);
    pieces[i]=merged;pieces.splice(j,1);
    board.score+=points;board.seen|=1<<tier;board.highest=Math.max(board.highest,tier);
    board.combo=since<=comboWindow?(board.combo??0)+1:1;
    board.lastMergeTick=board.tick;
    onMerge?.({tick:board.tick,tier,id,x:merged.x,y:merged.y,points,combo:board.combo,from:[{...a},{...b}]});
    break;
   }
   const d=Math.sqrt(d2);
   separate(a,b,d?dx/d:0,d?dy/d:1,reach-d,ra,rb);
  }
 }
}

const hasSpilled=p=>p.side!==0&&p.y-difficultyFaces[p.tier].radius>difficultyHeight+22;

export function stepDifficultyBoard(board,count,onMerge,{settleSpill=false}={}){
 for(let step=0;step<count&&!board.sleeping&&(!board.overflow||settleSpill);step++){
  board.tick++;
  const serial=board.serial;
  for(const p of board.pieces){
   p.vy=Math.min(21,p.vy+.166);
   // Rolling resistance is strongest where a face rests on the floor.
   const r=difficultyFaces[p.tier].radius;
   const grounded=p.side===0&&p.y+r>=difficultyHeight-.5&&Math.abs(p.vy)<1;
   p.vx*=grounded?.938:.992;
   p.spin=clamp(p.spin*(grounded?.90:.958),-2.4/r,2.4/r);
   p.x+=p.vx;p.y+=p.vy;p.angle=(p.angle+p.spin)%turn;
  }
  for(let pass=0;pass<5;pass++){
   for(const p of board.pieces)cup(p);
   contacts(board,onMerge);
  }
  for(const p of board.pieces)cup(p);
  board.overflow||=board.pieces.some(hasSpilled);
  if(board.overflow&&settleSpill){
   for(let i=board.pieces.length-1;i>=0;i--){
    const piece=board.pieces[i];
    if(piece.y-difficultyFaces[piece.tier].radius>difficultySpillViewBottom+36)board.pieces.splice(i,1);
   }
  }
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
