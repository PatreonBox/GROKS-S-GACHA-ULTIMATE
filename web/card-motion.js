export function impactImpulse(from,to,width,side,damageShare,heavy,blocked){
 const x=to.x-(from?.x??to.x),y=from?to.y-from.y:side==='enemies'?-1:1;
 const length=Math.hypot(x,y)||1;
 const force=blocked?.30:Math.min(1.25,.52+damageShare*.8+(heavy?.33:0));
 const reach=Math.min(51,width*.32)*force,twist=Math.abs(x)>.01?Math.sign(x):side==='enemies'?-1:1;
 return {x:x/length*reach,y:y/length*reach,force,twist,blocked};
}

export function recoilFrames(impact,rest){
 const {x,y,force,twist,blocked}=impact;
 const frames=Array.from({length:9},(_,index)=>{
  const t=index/8,spring=1.87*Math.exp(-4.3*t)*Math.sin(3.55*Math.PI*t);
  const bump=Math.max(0,spring),squash=bump*(blocked?.055:.15)*force;
  return {
   offset:t,
   transform:'translate3d('+x*spring+'px,'+y*spring+'px,'+bump*26*force+'px) '+
    rest+' rotateX('+(-y*spring*.65)+'deg) rotateZ('+twist*spring*(blocked?7:19)+'deg) scale('+(1+squash*.62)+','+(1-squash)+')'
  };
 });
 frames[0]={offset:0,transform:rest};
 frames[8]={offset:1,transform:rest};
 return frames;
}

// The clipping edge and the embers share a clock and a notched silhouette.
const ragged=[.02,-.03,.07,.025,.11,.08,-.02,.035,-.065,-.01,-.09,-.035,.04,-.03,.07,.01,-.04];
export const burnStart=.29,burnEnd=.79;
export function ashEdge(x,q){
 const j=x*(ragged.length-1),i=Math.min(ragged.length-2,Math.floor(j));
 return -.13+1.26*(q-burnStart)/(burnEnd-burnStart)+ragged[i]+(ragged[i+1]-ragged[i])*(j-i);
}
function ashClip(q){
 const edge=ragged.map((_,i)=>{
  const x=i/(ragged.length-1);
  return x*100+'% '+(ashEdge(x,q)*100).toFixed(2)+'%';
 });
 return 'polygon('+edge.join(',')+',100% 100%,0 100%)';
}
export function defeatFrames(impact,mode,rest,end,anchor){
 const {x,y,twist,force}=impact;
 if(mode==='ashes'){
  const start=ashClip(burnStart),endClip=ashClip(burnEnd);
  const char='sepia(1) brightness(.044)';
  return [
   {offset:0,transform:rest,filter:'sepia(0) brightness(1)',clipPath:start,opacity:1},
   {offset:.10,transform:rest+' translate('+x*.24+'px,'+y*.24+'px) rotateZ('+twist*3+'deg)',filter:'sepia(.92) brightness(1.48)',clipPath:start},
   {offset:burnStart,transform:rest,filter:char,clipPath:start,opacity:1},
   {offset:burnEnd,transform:rest,filter:char,clipPath:endClip,opacity:1},
   {offset:1,transform:rest,filter:char,clipPath:endClip,opacity:0}
  ];
 }
 if(mode==='swallowed'||mode==='void'){
  const {x:dx,y:dy}=anchor??{x:x*.7,y:y*.7};
  const pull=(part,angle,scale)=>'translate3d('+dx*part+'px,'+dy*part+'px,'+part*28+'px) '+rest+
   ' rotateZ('+angle*twist+'deg) scale('+scale+')';
  const spin=mode==='void'?360:78;
  return [{transform:rest,opacity:1},{offset:.34,transform:pull(.16,spin*.24,.87),opacity:1},
   {offset:.74,transform:pull(.81,spin*.7,.31),opacity:.74},{transform:pull(1,spin,.04),opacity:0}];
 }
 const soaks=mode==='soaked';
 const pose=(distance,lift,turn,scale)=>'translate3d('+distance*x+'px,'+distance*y+'px,'+lift+'px) '+rest+
  ' rotateY('+turn+'deg) scale('+scale+')';
 const frames=[
  {transform:pose(0,0,0,1)},
  {offset:.22,transform:pose(.42,18+12*force,38,1.04)},
  {offset:.63,transform:pose(.51,14,146,soaks?.88:.96)},
  {transform:end}
 ];
 // Opacity animation flattens the two faces into a single mirrored surface.
 return frames;
}
