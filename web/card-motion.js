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

export function defeatFrames(impact,mode,rest,end,anchor){
 const {x,y,twist,force}=impact;
 if(mode==='swallowed'||mode==='void'){
  const {x:dx,y:dy}=anchor??{x:x*.7,y:y*.7};
  const pull=(part,angle,scale)=>'translate3d('+dx*part+'px,'+dy*part+'px,'+part*28+'px) '+rest+
   ' rotateZ('+angle*twist+'deg) scale('+scale+')';
  const spin=mode==='void'?360:78;
  return [{transform:rest,opacity:1},{offset:.34,transform:pull(.16,spin*.24,.87),opacity:1},
   {offset:.74,transform:pull(.81,spin*.7,.31),opacity:.74},{transform:pull(1,spin,.04),opacity:0}];
 }
 const soaks=mode==='soaked',ashes=mode==='ashes';
 const pose=(distance,lift,turn,scale)=>'translate3d('+distance*x+'px,'+distance*y+'px,'+lift+'px) '+rest+
  ' rotateY('+turn+'deg) scale('+scale+')';
 const frames=[
  {transform:pose(0,0,0,1)},
  {offset:.22,transform:pose(.42,18+12*force,38,1.04)},
  {offset:.63,transform:pose(.51,14,146,ashes?.73:soaks?.88:.96)},
  {transform:ashes?pose(0,4,180,.39):end}
 ];
 // Opacity animation flattens the two faces into a single mirrored surface.
 if(ashes)frames.forEach((frame,i)=>{frame.opacity=[1,1,.65,0][i]});
 return frames;
}
