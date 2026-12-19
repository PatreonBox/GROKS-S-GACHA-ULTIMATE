// Ground coordinates are shared by collision, minimap and both renderers.
export const speed=7.25,radius=.48,start={x:0,z:4.6},bounds={x:29,z:20};
export const stalls=[[-9,-3.05],[9,-3.05],[18.9,-3.65]];
export const trees=[[-12,-7],[-11,-5],[-6,-8],[6,-8],[11,-5],[12,-7],[-12.7,3.6],[-10,6.6],[-6.6,7.8],[5.15,9.6],[12,7.45],[12.7,3.6]];
export const lamps=[[-4,-3.6],[4,-3.6],[-4,3.6],[4,3.6],[-12.45,1.3],[12.45,1.3]];
for(const s of [-1,1]){
 for(const [x,z] of [[27,-17],[25,-15],[28,-10],[26,6],[27,9],[23,11],[27,18],[17,19],[14,18],[9,19],[6,17],[4,19],[9,-17],[12,-14],[15,-18],[19,-9],[18,5],[13,10],[4,-13],[15,6]])trees.push([s*x,z]);
 for(const [x,z] of [[16,2.4],[15.25,-2.4],[23,-2.4],[23,2.4],[20,9],[20,-10],[3,11],[3,15],[3,-17],[11,-11]])lamps.push([s*x,z]);
}
export const shards=[];
export const emotes=[];
export const houses=[[-24,-6,0],[-14,-10,1],[-9,10,2],[14,-10,3],[24,-6,4],[9,10,5]];
export const water=[[-25,13,5,1.55],[-11,13,6.8,1.55],[10.5,13,6.3,1.55],[25,13,5,1.55]];
export const bridges=[-18.5,0,18.5];
export const crystals=[[-24,5],[-22,8],[-27,4],[23,-15],[21,-17],[25,-12]];
const circles=[[0,0,2.12],...[-11,-6.7,6.7,11].flatMap(x=>[-.52,.52].map(d=>[x+d,3.46,.61])),
 ...trees.map(([x,z])=>[x,z,.54]),...lamps.map(([x,z])=>[x,z,.24]),...crystals.map(([x,z])=>[x,z,.91])];
const rects=[...stalls.map(([x,z],i)=>[x,z,i===2?2.16:2.9,.89]),...houses.map(([x,z])=>[x,z,2.2,1.62]),...water];
// Broad phase buckets avoid scanning every tree when crossing a distant bridge.
const bins=new Map(),index=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4);
for(const [x,z,w,d] of [...rects,...circles]){
 const a=w+radius,b=(d??w)+radius,entry={x,z,a,b,round:!d};
 for(let i=Math.floor((x-a)/4);i<=Math.floor((x+a)/4);i++)
  for(let j=Math.floor((z-b)/4);j<=Math.floor((z+b)/4);j++){
   const id=i+64*j;if(!bins.has(id))bins.set(id,[]);bins.get(id).push(entry);
  }
}
const clamp=(v,m)=>Math.max(-m,Math.min(v,m)),empty=[];
function open(x,z){
 if(Math.abs(x)>bounds.x||Math.abs(z)>bounds.z)return false;
 for(const p of bins.get(index(x,z))||empty){
  const u=x-p.x,v=z-p.z;
  if(p.round?u*u+v*v<p.a*p.a:Math.abs(u)<p.a&&Math.abs(v)<p.b)return false;
 }
 return true;
}
export function travel(old,x,z,max){
 let px=old.x,pz=old.z;
 const dx=x-px,dz=z-pz,len=Math.hypot(dx,dz),f=Math.min(1,max/(len||1));
 const n=Math.max(1,Math.ceil(f*len/.22));
 for(let i=0;i<n;i++){
  let u=clamp(px+dx*f/n,bounds.x),v=clamp(pz+dz*f/n,bounds.z);
  for(const p of bins.get(index(u,v))||empty){
   const a=u-p.x,b=v-p.z;
   if(Math.abs(a)>=p.a||Math.abs(b)>=p.b)continue;
   if(p.round){
    const h=Math.hypot(a,b);
    if(h>=p.a||!h)continue;
    u=p.x+a*(p.a+.00001)/h;v=p.z+b*(p.a+.00001)/h;
   }else if(p.a-Math.abs(a)<p.b-Math.abs(b))u=p.x+Math.sign(px-p.x||1)*(p.a+.00001);
   else v=p.z+Math.sign(pz-p.z||1)*(p.b+.00001);
  }
  if(open(u,v)){px=u;pz=v}
 }
 return {x:px,z:pz};
}
const length=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
function clear(p,q){
 const n=Math.ceil(length(p,q)/.15);
 for(let i=1;i<=n;i++)if(!open(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n))return false;
 return true;
}
const W=4*bounds.x+1,H=4*bounds.z+1,N=W*H;
let grid;
function bake(){
 grid=Array.from({length:N},(_,i)=>{
  const x=(i%W)/2-bounds.x,z=Math.floor(i/W)/2-bounds.z;
  return open(x,z)?{x,z,id:i}:null;
 });
}
function nearest(p,needSight=false){
 let pick=null,d=Infinity;
 for(const q of grid){
  if(!q)continue;
  const h=(q.x-p.x)**2+(q.z-p.z)**2;
  if(h<d&&(!needSight||clear(p,q))){d=h;pick=q}
 }
 return pick;
}
// Eight-neighbour A* with a binary heap. Pull the path taut before walking it.
export function pathTo(from,destination){
 const goal={x:clamp(destination.x,bounds.x),z:clamp(destination.z,bounds.z)};
 if(clear(from,goal))return [goal];
 if(!grid)bake();
 const a=nearest(from,true),b=nearest(goal);
 if(!a||!b)return [];
 const prev=new Int32Array(N).fill(-1),cost=new Float64Array(N).fill(Infinity),done=new Uint8Array(N);
 const heap=[];
 function push(p,score){
  let i=heap.length;
  while(i){const j=(i-1)>>1;if(heap[j].score<=score)break;heap[i]=heap[j];i=j}
  heap[i]={p,score};
 }
 function pop(){
  const p=heap[0].p,last=heap.pop();if(!heap.length)return p;
  let i=0;
  while(i*2+1<heap.length){
   let j=i*2+1;if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++;
   if(heap[j].score>=last.score)break;
   heap[i]=heap[j];i=j;
  }
  heap[i]=last;return p;
 }
 cost[a.id]=0;push(a,0);let end=a;
 while(heap.length){
  const p=pop();if(done[p.id])continue;
  done[p.id]=1;
  if(length(p,b)<length(end,b))end=p;
  if(p===b)break;
  for(const off of [1,-1,W,-W,W+1,W-1,1-W,-1-W]){
   const q=grid[p.id+off];
   if(!q||done[q.id]||Math.abs(q.x-p.x)>.51)continue;
   const next=cost[p.id]+length(p,q);
   if(next>=cost[q.id]||!clear(p,q))continue;
   cost[q.id]=next;prev[q.id]=p.id;push(q,next+length(q,b));
  }
 }
 const raw=[];
 for(let id=end.id;id!==-1;id=prev[id])raw.push(grid[id]);
 raw.reverse();if(clear(end,goal))raw.push(goal);
 const path=[];let anchor=from;
 for(let i=0;i<raw.length;){
  let j=raw.length-1;while(j>i&&!clear(anchor,raw[j]))j--;
  anchor=raw[j];path.push({x:anchor.x,z:anchor.z});i=j+1;
 }
 return path;
}
