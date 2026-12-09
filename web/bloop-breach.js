export const bloopId=135661111;
export const bloopJaws='/interface-art/arena/bloop-jaws.webp';
export const bloopEmblem='/interface-art/arena/bloop-emblem.webp';
export const bloopTiming={duration:2470,at:.69};

const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

export function paintSonarPing(stamp,{a,b,at,size},phase){
 for(let i=0;i<3;i++){
  const travel=clamp((phase-i*.10)/at);
  const flash=ease(travel*5)*(1-ease((phase-at)/(1-at)));
  if(!flash)continue;
  const x=mix(a.x,b.x,travel),y=mix(a.y,b.y,travel);
  stamp('ring',x,y,size*(.63+travel*.99),flash*(i?.49:.82));
  if(i===0)stamp('blueOrb',x,y,size*.68,flash);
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
  stamp('orbRing',middle,centerY,size*(.82+i*.46+phase*.71),ping*(.75-i*.16),0,Math.max(size,right-left)*(.85+i*.21));
 }
 stamp('waterRibbon',x,y+mawHeight*.24,size*.84,fade*.53,angle,mawWidth*1.65);
 stamp('waveCrest',x,y+mawHeight*.35,mawHeight*.49,fade*.85,-facing*.08,mawWidth*1.68);
 for(let i=0;i<5;i++){
  const drift=(i-2)*size*.29;
  stamp('blueOrb',x+drift,y+size*(.63+Math.sin(phase*7+i)*.25),size*(.24-i%3*.028),fade*.72);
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
 stamp('ring',b.x,b.y,shock*.85,splash*.82,0,shock*1.3);
 for(let i=0;i<10;i++){
  const turn=i*Math.PI*.2,reach=size*(.34+wash*(.53+i%3*.32));
  stamp(i%2?'blueOrb':'splash3',b.x+Math.cos(turn)*reach,b.y+Math.sin(turn)*reach*.67,
   size*(.35-i%3*.07),splash*.72,turn);
 }
 for(const target of targets){
  stamp('ring',target.x,target.y,size*(.54+wash*1.07),splash*.68);
  stamp('splash4',target.x,target.y,size*.59,splash*.76);
 }
}
