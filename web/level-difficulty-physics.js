export const difficultyMergeVersion=2;
export const difficultyMergeCourse='level-difficulty';
export const difficultyWidth=420;
export const difficultyHeight=516;
export const difficultyLine=98;
export const difficultyDropMs=400;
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
export const newDifficultyBoard=()=>({pieces:[],score:0,seen:1,highest:0,serial:0,overflow:false});
const round=value=>Math.round(value*1000)/1000;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function difficultyAim(x,tier){
 const inset=difficultyFaces[tier].radius+2;
 return clamp(x,inset,difficultyWidth-inset);
}
export const difficultySpawn=tier=>Math.max(43,difficultyFaces[tier].radius+2);

function body({tier,x,y,id,angle=0},vx=0,vy=0){
 const radius=difficultyFaces[tier].radius;
 return {tier,x,y,id,angle,radius,weight:1/(radius*radius),vx,vy,spin:0};
}
const snapshot=({tier,x,y,id,angle})=>({tier,x,y,id,angle});

function walls(p){
 const {radius:r}=p;
 if(p.x<r){p.x=r;p.vx=Math.max(0,-p.vx*.18);}
 if(p.x>difficultyWidth-r){p.x=difficultyWidth-r;p.vx=Math.min(0,-p.vx*.18);}
 if(p.y>difficultyHeight-r){
  p.y=difficultyHeight-r;
  if(p.vy>0)p.vy=p.vy>1.1?-p.vy*.17:0;
  p.vx*=.86;
  p.spin+=(p.vx/r-p.spin)*.26;
 }
}

function separate(a,b,nx,ny,overlap){
 const weight=a.weight+b.weight;
 const shift=overlap/weight;
 a.x-=nx*shift*a.weight;a.y-=ny*shift*a.weight;
 b.x+=nx*shift*b.weight;b.y+=ny*shift*b.weight;
 const dx=b.vx-a.vx,dy=b.vy-a.vy,closing=dx*nx+dy*ny;
 if(closing>=0)return;
 const normal=-closing*(closing<-1.4?1.16:1)/weight;
 const tangent=clamp(-(dy*nx-dx*ny)/weight,-normal*.38,normal*.38);
 const ix=nx*normal-ny*tangent,iy=ny*normal+nx*tangent;
 a.vx-=ix*a.weight;a.vy-=iy*a.weight;
 b.vx+=ix*b.weight;b.vy+=iy*b.weight;
 a.spin-=tangent*a.weight/a.radius;b.spin-=tangent*b.weight/b.radius;
}

function contacts(pieces,result,merges,tick){
 for(let i=0;i<pieces.length;i++){
  const a=pieces[i];
  for(let j=i+1;j<pieces.length;j++){
   const b=pieces[j],reach=a.radius+b.radius;
   const dx=b.x-a.x,dy=b.y-a.y,distance2=dx*dx+dy*dy;
   if(distance2>reach*reach)continue;
   if(a.tier===b.tier&&a.tier<illFace){
    const tier=a.tier+1,x=(a.x+b.x)/2,y=(a.y+b.y)/2,points=difficultyFaces[tier].points;
    const merged=body({tier,x,y,id:++result.serial,angle:(a.angle+b.angle)/2},(a.vx+b.vx)*.34,(a.vy+b.vy)*.30-.8);
    walls(merged);
    pieces[i]=merged;
    pieces.splice(j,1);
    result.score+=points;
    result.seen|=1<<tier;
    result.highest=Math.max(result.highest,tier);
    merges.push({tick,tier,x:merged.x,y:merged.y,points});
    break;
   }
   const distance=Math.sqrt(distance2);
   separate(a,b,distance?dx/distance:0,distance?dy/distance:1,reach-distance);
  }
 }
}

// Both the browser and server settle the same placement. Only the server's
// result is saved and animation samples stay in the browser.
export function simulateDifficultyDrop(board,tier,x,animate=false){
 const result={score:board.score,seen:board.seen|1<<tier,highest:Math.max(board.highest,tier),serial:board.serial+1};
 const pieces=board.pieces.map(piece=>body(piece));
 pieces.push(body({tier,x:difficultyAim(x,tier),y:difficultySpawn(tier),id:result.serial}));
 const merges=[],frames=animate?[{tick:0,pieces:pieces.map(snapshot)}]:null;
 let tick=0,quiet=0;
 while(tick<216&&quiet<13){
  tick++;
  for(const p of pieces){
   p.vy=Math.min(18,p.vy+.20);
   p.vx*=.996;
   p.x+=p.vx;p.y+=p.vy;
   p.angle+=p.spin;p.spin*=.96;
  }
  const previous=merges.length;
  for(let pass=0;pass<5;pass++){
   for(const p of pieces)walls(p);
   contacts(pieces,result,merges,tick);
  }
  for(const p of pieces)walls(p);
  const quietStep=merges.length===previous&&pieces.every(p=>Math.abs(p.vx)+Math.abs(p.vy)<.23);
  quiet=quietStep?quiet+1:0;
  if(frames&&tick%3===0)frames.push({tick,pieces:pieces.map(snapshot)});
 }
 result.pieces=pieces.map(p=>({id:p.id,tier:p.tier,x:round(p.x),y:round(p.y),angle:round(p.angle%(2*Math.PI))}));
 result.overflow=result.pieces.some(p=>p.y-difficultyFaces[p.tier].radius<difficultyLine-1);
 if(frames){
  if(frames.at(-1).tick===tick)frames.pop();
  frames.push({tick,pieces:result.pieces});
 }
 return {board:result,merges,frames};
}
