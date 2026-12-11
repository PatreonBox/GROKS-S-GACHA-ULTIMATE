export const bloopId=135661111;
export const bloopJaws='/interface-art/arena/bloop-jaws.webp';
export const bloopEmblem='/interface-art/arena/bloop-emblem.webp';
export const bloopTiming={duration:2470,at:.69};

const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

export function paintWaterFront(ctx,x,y,size,alpha,heading){
 if(alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(heading);
 for(let layer=0;layer<3;layer++){
  const reach=size*(.52+layer*.16);
  ctx.globalAlpha=alpha*(.78-layer*.20);
  ctx.strokeStyle=layer?'#44bedf':'#bbfbff';ctx.lineWidth=Math.max(1,size*(.047-layer*.011));
  ctx.beginPath();ctx.moveTo(-reach*.50,-reach*.62);
  ctx.bezierCurveTo(reach*.62,-reach*.32,reach*.62,reach*.32,-reach*.50,reach*.62);ctx.stroke();
 }
 ctx.restore();
}

export function paintSonarPing(ctx,stamp,{a,b,at,size,angle},phase){
 for(let i=0;i<3;i++){
  const travel=clamp((phase-i*.10)/at);
  const flash=ease(travel*5)*(1-ease((phase-at)/(1-at)));
  if(!flash)continue;
  const x=mix(a.x,b.x,travel),y=mix(a.y,b.y,travel);
  paintWaterFront(ctx,x,y,size*(.63+travel*.90),flash*(i?.47:.82),angle);
  if(i===0)stamp('waterRibbon',x,y,size*.39,flash*.65,angle,size*1.06);
 }
}

export function paintBloopBreach(ctx,stamp,image,{a,b,at,size,angle,targets},phase,width,height){
 const wash=ease((phase-at)/(1-at));
 const rise=ease((phase-.14)/.36);
 const surge=ease((phase-.33)/(at-.33));
 const fade=rise*(1-wash);
 const hitLine=[b,...targets],left=Math.min(...hitLine.map(point=>point.x)),right=Math.max(...hitLine.map(point=>point.x));
 const middle=(left+right)/2,centerY=hitLine.reduce((sum,point)=>sum+point.y,0)/hitLine.length;
 const facing=Math.abs(middle-a.x)>size*.7?(a.x<middle?-1:1):(middle<width*.5?1:-1);
 const x=mix(a.x,middle,surge)-facing*size*.55*wash;
 const y=mix(a.y+size*.52,centerY,surge)+size*.85*wash;
 const mawHeight=Math.min(size*3.65,height*.72,width*1.04)*(.64+rise*.36);
 const portraitWidth=mawHeight*image.naturalWidth/image.naturalHeight/2;
 const mawWidth=mix(portraitWidth,Math.max(portraitWidth,Math.min(width*.92,right-left+size*1.05)),surge);

 for(let i=0;i<3;i++){
  const ping=ease((phase-i*.08)/.14)*(1-ease((phase-.25-i*.055)/.22));
  paintWaterFront(ctx,middle,centerY,size*(.82+i*.46+phase*.71),ping*(.75-i*.16),angle);
 }
 stamp('waterRibbon',x,y+mawHeight*.24,size*.84,fade*.53,angle,mawWidth*1.65);
 stamp('waveCrest',x,y+mawHeight*.35,mawHeight*.49,fade*.85,-facing*.08,mawWidth*1.68);
 for(let i=0;i<5;i++){
  const drift=(i-2)*size*.29;
  stamp('tdFoam2',x+drift,y+size*(.63+Math.sin(phase*7+i)*.25),size*(.24-i%3*.028),fade*.72);
 }

 if(fade>0){
  // The two transparent pieces share their original poster coordinates. The hinge is behind the eye.
  const opening=ease((phase-.20)/.23)*(1-ease((phase-at+.115)/.115));
  const snap=1-opening,close=snap*.53;
  const hinge=.86,center=.45,pivotY=.51,cell=image.naturalWidth/2;
  ctx.save();
  ctx.globalAlpha=fade;
  ctx.translate(x,y);
  ctx.scale(facing,1);
  ctx.rotate(mix(-.17,.03,surge)+wash*.22);
  ctx.translate((hinge-center)*mawWidth,0);
  for(let i=0;i<2;i++){
   ctx.save();
   ctx.translate(0,(i?-1:1)*snap*mawHeight*.115);
   ctx.rotate(i?close:-close);
   ctx.drawImage(image,i*cell,0,cell,image.naturalHeight,-hinge*mawWidth,-pivotY*mawHeight,mawWidth,mawHeight);
   ctx.restore();
  }
  ctx.restore();
 }

 if(phase<at)return;
 const splash=1-wash,shock=size*(.80+wash*1.75);
 stamp('splash'+(1+Math.min(5,Math.floor(wash*6))),b.x,b.y,shock,splash);
 paintWaterFront(ctx,b.x,b.y,shock*.85,splash*.82,angle);
 for(let i=0;i<10;i++){
  const turn=i*Math.PI*.2,reach=size*(.34+wash*(.53+i%3*.32));
  stamp(i%2?'tdFoam3':'splash3',b.x+Math.cos(turn)*reach,b.y+Math.sin(turn)*reach*.67,
   size*(.35-i%3*.07),splash*.72,turn);
 }
 for(const target of targets){
  paintWaterFront(ctx,target.x,target.y,size*(.54+wash*1.07),splash*.68,angle);
  stamp('splash4',target.x,target.y,size*.59,splash*.76);
 }
}
