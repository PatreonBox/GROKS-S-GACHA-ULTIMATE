const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>{const x=clamp(t);return x*x*(3-2*x)};
const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const heading=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);

function waypoints(a,b,turns,height){
 const span=distance(a,b),angle=heading(a,b),amplitude=Math.min(height,span/(turns+1)*.50);
 return Array.from({length:turns+2},(_,i)=>{
  const t=i/(turns+1),p=between(a,b,t);
  const side=i>0&&i<=turns?(i%2?1:-1)*amplitude:0;
  return {x:p.x-Math.sin(angle)*side,y:p.y+Math.cos(angle)*side};
 });
}

function ribbon(ctx,points,ink,core,width,alpha){
 ctx.save();
 ctx.globalAlpha=alpha;
 ctx.lineJoin='miter';ctx.lineCap='butt';
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
 for(const p of points.slice(1))ctx.lineTo(p.x,p.y);
 ctx.strokeStyle=ink;ctx.lineWidth=width*2.9;ctx.globalAlpha*=.28;ctx.stroke();
 ctx.strokeStyle=ink;ctx.lineWidth=width*1.32;ctx.globalAlpha=alpha;ctx.stroke();
 ctx.strokeStyle=core;ctx.lineWidth=Math.max(1,width*.44);ctx.stroke();
 ctx.restore();
}

function flightTip(ctx,points,t,fade,size,ink,core){
 const advance=t*(points.length-1),last=Math.min(points.length-2,Math.floor(advance));
 const start=points[last],end=points[last+1],tip=between(start,end,advance-last);
 ribbon(ctx,[...points.slice(0,last+1),tip],ink,core,Math.max(1.5,size*.052),fade);
 return {tip,angle:heading(start,end)};
}

function tidalSurge(stamp,{b,targets,size,angle},time,full){
 const spread=ease(time*2.1),fade=(1-time)**1.45;
 const foam='tdFoam'+(1+Math.floor(time*18)%4);
 [b,...targets].forEach((p,index)=>{
  const drift=(index%2?1:-1)*size*spread*.20;
  stamp(foam,p.x+drift,p.y+size*(.18+spread*.24),size*(2.12+spread*.88),fade,.07*Math.sin(index),size*(2.3+spread*1.25));
  stamp('splash'+(2+Math.min(4,Math.floor(time*9))),p.x,p.y-size*.06,size*(.94+spread*.83),fade*.70,angle+Math.PI/2);
  if(full)for(let i=0;i<7;i++){
   const offset=(i-3)*size*.26,y=-Math.sin(time*Math.PI)*(size*(.37+i%3*.19));
   stamp(i%2?'iceFlake':'splash3',p.x+offset*(.56+spread),p.y+y,size*(.13+i%3*.07),fade*.77,i+time*3);
  }
 });
}

export function paintTidalAttack(ctx,stamp,trace,q){
 const {a,b,at,size,angle,large,slot}=trace,full=large&&slot!=='pulse';
 const release=full?.27:large?.18:0,windup=ease(q/Math.max(.12,release));
 const time=clamp((q-release)/(at-release)),fade=ease(q*14)*(1-ease((q-at)/(1-at)));
 const points=trace.course??=waypoints(a,b,full?6:large?4:3,size*(full?1.08:.66));
 if(large&&q<at+.08){
  const sight=1-ease((q-at+.05)/.12);
  const count=points.length-2;
  for(let i=1;i<=count;i++){
   const p=points[i],grow=ease(windup*1.9-i/(count+2)),side=i%2?1:-1;
   const x=p.x-Math.sin(angle)*side*size*.66,y=p.y+Math.cos(angle)*side*size*.66;
   stamp('tdSaw',x,y,size*(.52+.27*grow),grow*sight*.88,side*q*5.2);
  }
  const gate=between(a,b,.19);
  stamp('tdGate',gate.x,gate.y,size*(.87+windup*.60),sight*.82*windup,angle);
  if(full){
   const boost=between(a,b,.32);
   stamp('tdBoost',boost.x,boost.y,size*1.13,sight*.91*windup,angle);
   const water='tdFoam'+(1+Math.floor(q*22)%4);
   for(let j=0;j<3;j++){
    const p=between(a,b,.08+j*.20+time*.54);
    stamp(water,p.x,p.y+size*.44,size*1.70,windup*sight*(.70-j*.12),0,size*2.13);
   }
  }
 }
 if(q>=release&&q<=at+.16){
  const {tip,angle:steer}=flightTip(ctx,points,time,fade,size,'#ff992b','#fff1c9');
  stamp('tdDart',tip.x,tip.y,size*(full?.94:.80),fade,steer);
 }
 if(q>=at&&large)tidalSurge(stamp,trace,clamp((q-at)/(1-at)),full);
}

export function paintLightFlyby(ctx,stamp,trace,q){
 const {a,b,at,size,angle,large}=trace;
 const start=large?.28:0,t=clamp((q-start)/(at-start)),fade=ease(q*16)*(1-ease((q-at)/(1-at)));
 const tip=between(a,b,t);
 const tail=between(a,b,Math.max(0,t-(large?.52:.31)));
 const drop=ease(q*6)*(1-ease((q-at)/(1-at)));
 const corridor=Math.min(10,Math.max(3,Math.ceil(distance(a,b)/size)));
 if(large){
  for(let i=1;i<corridor;i++){
   const p=between(a,b,i/corridor),edge=size*(.48+(i%3)*.12);
   for(const side of [-1,1]){
    stamp('spike',p.x-Math.sin(angle)*side*edge,p.y+Math.cos(angle)*side*edge,size*.42,
     drop*(.84-i/corridor*.23),angle+(side===1?0:Math.PI));
   }
  }
  const halo=between(a,b,.15);
  stamp('whiteOrb',halo.x,halo.y,size*(.64+drop*.45),drop*.65);
 }
 if(q>=start){
  ribbon(ctx,[tail,tip],'#a6dfff','#f9ffff',Math.max(1.5,size*.065),fade);
  stamp('lightShip',tip.x,tip.y,size*(large?1.20:.97),fade,angle);
 }
 if(q>=at&&large){
  const time=(q-at)/(1-at);
  stamp('whiteCrack',b.x,b.y,size*(.81+time*1.15),(1-time)*.84,angle);
  for(const target of trace.targets){
   const echo=between(b,target,ease(time*3));
   stamp('lightShip',echo.x,echo.y,size*.71,1-time,heading(b,target));
  }
 }
}

const keys=['blue','violet','lime','pink','amber','red','teal','gold'];
const orders=[[4,3,7,0,5,6,1,2],[2,7,6,5,1,0,3,4],[5,1,0,4,6,7,2,3]];
export function paintLimboShuffle(ctx,stamp,{a,b,at,size,slot,angle},q){
 const middle=between(a,b,.48),guessAt=slot==='pulse'?.45:.49;
 const span=Math.min(size*.71,distance(a,b)*.20),launch=ease((q-guessAt)/(at-guessAt));
 const swaps=clamp(q/guessAt)*3,round=Math.min(2,Math.floor(swaps)),fade=ease(q*10);
 const position=index=>({x:middle.x+(index%4-1.5)*span,y:middle.y+((index<4?-1:1)*span*.48)});
 keys.forEach((key,i)=>{
  const first=position(round===0?i:orders[round-1][i]),last=position(orders[round][i]),p=between(first,last,ease(swaps-round));
  if(q<guessAt){
   const lift=Math.sin((swaps-round)*Math.PI)*span*.31*(i%2?1:-1);
   stamp('key-'+key,p.x,p.y+lift,span*.84,fade,-.16+lift/Math.max(1,size));
   return;
  }
  if(i!==0){
   stamp('key-'+key,p.x,p.y,span*(.84-launch*.25),fade*(1-launch)**2,-.16);
   return;
  }
  const tip=between(p,b,launch);
  if(q<at){
   ribbon(ctx,[p,tip],'#58aaff','#e2f3ff',size*.047,fade*.92);
   stamp('key-blue',tip.x,tip.y,size*(.62+launch*.35),fade,angle+.40);
  }else{
   const crumple=ease((q-at)/(1-at));
   stamp('bluePhase',b.x,b.y,size*(1.12+crumple*.76),1-crumple);
   stamp('key-blue',b.x,b.y,size*(.97+crumple*.23),1-crumple,angle+.4-crumple*.9);
  }
 });
}
