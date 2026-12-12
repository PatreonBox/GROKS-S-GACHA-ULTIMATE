const W=900,H=420,pilotX=156,ceiling=50,floor=359,sawSeconds=182.204082;
const tau=Math.PI*2;
const groundAccent=['#5be6ff','#73a6ff','#66ffc6','#d2a1ff','#ffc665','#ff94c2'];

const sawPhrases=[
 ['saw','saw','spikes','saw','pair','spikes'],
 ['spikes','pair','saw','high','saw','tower'],
 ['saw','spikes','high','pair','tower','spikes'],
 ['pair','saw','tower','high','spikes','pair'],
 ['spikes','pair','tower','saw','pair','high'],
 ['tower','spikes','pair','high','pair','saw']
];

function edgeItem(kind,x,side=1,size=25){
 const edge=side===1?floor:ceiling;
 if(kind==='saw')return {kind,x,side,y:edge-side*size*.72,radius:size};
 const height=kind==='block'?size:30;
 return {kind,x,side,y:edge-side*height/2,halfWidth:kind==='block'?25:size,halfHeight:height/2};
}

function sawGroup(kind,x,tier){
 if(kind==='high')return {items:[{kind:'saw',x,side:-1,y:249,radius:30}]};
 if(kind==='pair')return {items:[edgeItem('saw',x-25,1,21),edgeItem('saw',x+25,1,23)],crystal:{x,y:floor-107}};
 if(kind==='spikes')return {items:[edgeItem('spike',x,1,26+tier*5)]};
 const radius=kind==='tower'?29+tier*2:24+tier*2;
 return {items:[edgeItem('saw',x,1,radius)],crystal:{x,y:floor-94}};
}

export function sawRunnerRoute(tier){
 const speed=[247,292,341][tier],groups=[];
 for(let phase=0;phase<sawPhrases.length;phase++){
  const phrase=sawPhrases[phase];
  const start=phase*30+2.4,end=Math.min((phase+1)*30-1.7,sawSeconds-3);
  const gap=[2.05,1.71,1.42][tier]-.07*(phase%3);
  for(let time=start,index=0;time<end;time+=gap+[.12,0,.19,-.11][index%4],index++){
   let kind=phrase[(index+(tier===2?phase:0))%phrase.length];
   if(tier===0&&phase===0&&kind==='pair')kind='saw';
   groups.push({x:time*speed,kind,phase,...sawGroup(kind,time*speed,tier)});
  }
 }
 return {groups,speed,duration:sawSeconds};
}

const ballPatterns=[
 [-1,1,1,-1,1,-1,-1,1],[-1,1,-1,-1,1,-1,1,1],[-1,1,-1,1,1,-1,1,-1]
];

export function gravityRoute(tier){
 const speed=[220,259,298][tier],count=[18,24,30][tier],timeGap=[2.09,1.71,1.38][tier],groups=[];
 const sides=ballPatterns[tier];
 for(let index=0;index<count;index++){
  const side=sides[index%sides.length];
  const x=(2.35+index*timeGap+Math.floor(index/8)*.66)*speed;
  const motif=index%7;
  const items=motif===4?[edgeItem('block',x,side,84+tier*10)]:motif===6?
   [edgeItem('spike',x-19,side,17),edgeItem('spike',x+19,side,17)]:motif===2||motif===5?
   [edgeItem('saw',x-25,side,23+tier),edgeItem('saw',x+25,side,26+tier)]:[edgeItem('saw',x,side,26+tier*3)];
  const edge=side===1?ceiling:floor;
  groups.push({x,side,items,crystal:{x,y:edge+side*16}});
 }
 return {groups,speed,duration:groups.at(-1).x/speed+2.8};
}

function makeState(route,ball,tier){
 const {groups,speed,duration}=route;
 return {groups,speed,duration,ball,time:0,distance:0,progress:0,score:0,streak:0,cleared:0,cursor:0,y:floor-17,vy:0,angle:0,
  planted:true,gravity:1,jumpBuffer:0,invulnerable:0,shields:ball?[2,1,0][tier]:[4,2,0][tier],trail:[],particles:[]};
}

function hitItem(item,dx,y,ball){
 const half=ball?11:12;
 const dy=y-item.y;
 if(item.kind==='saw')return Math.hypot(Math.max(0,Math.abs(dx)-half),Math.max(0,Math.abs(dy)-half))<=item.radius-4;
 return Math.abs(dx)<item.halfWidth+half-5&&Math.abs(dy)<item.halfHeight+half-3;
}

function burst(state,y,color,config,count=18){
 if(config.reduceMotion||!count)return;
 for(let i=0;i<count;i++){
  const angle=i*2.39996,velocity=67+i*37%120;
  state.particles.push({x:state.distance,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,color,size:3+i%3,life:.38+i%4*.045});
 }
}

function updateMotion(state,input,dt,config){
 const {ball}=state;
 state.jumpBuffer=input.pressed?.13:Math.max(0,state.jumpBuffer-dt);
 if(state.planted&&state.jumpBuffer>0){
  state.planted=false;
  state.jumpBuffer=0;
  if(ball){state.gravity*=-1;state.vy=0;}else state.vy=-648;
  config.playSound('reveal');
  burst(state,state.y,ball?'#ffca82':'#87edff',config,7);
 }
 const accel=ball?2750*state.gravity:1890;
 state.vy+=accel*dt;
 if(ball)state.vy=Math.min(730,Math.max(-730,state.vy));
 state.y+=state.vy*dt;
 const ground=state.gravity===1?floor-17:ceiling+17;
 if((state.y-ground)*state.gravity>=0){
  state.y=ground;
  if(!ball&&!state.planted)state.angle=Math.round(state.angle/(Math.PI*.5))*Math.PI*.5;
  state.planted=true;
  state.vy=0;
 }
 if(ball||!state.planted)state.angle+=dt*(ball?state.speed/17*state.gravity:4.45);
}

function stepGround(state,input,dt,config){
 state.time=Math.min(state.duration,state.time+dt);
 state.distance=state.time*state.speed;
 state.progress=state.time/state.duration;
 state.invulnerable=Math.max(0,state.invulnerable-dt);
 updateMotion(state,input,dt,config);
 for(let i=state.cursor;i<state.groups.length;i++){
  const group=state.groups[i],distance=group.x-state.distance;
  if(distance>110)break;
  const hits=!state.invulnerable&&group.items.some(item=>hitItem(item,item.x-state.distance,state.y,state.ball));
  if(hits){
   if(!state.shields){burst(state,state.y,'#ff5e8c',config);return 'lost';}
   state.shields--;
   state.invulnerable=.7;
   config.playSound('error');
   burst(state,state.y,'#ffe2a3',config);
  }
  const gem=group.crystal;
  if(gem&&!gem.collected&&Math.abs(distance)<20&&Math.abs(state.y-gem.y)<24){
   gem.collected=true;
   state.score+=3;
   config.playSound('mark');
   burst(state,gem.y,'#c0fff3',config,10);
  }
  if(distance< -67){state.cursor++;state.score++;state.cleared++;}
 }
 if(!config.reduceMotion){
  if(!state.trail.length||state.distance-state.trail.at(-1).x>=9){
   state.trail.push({x:state.distance,y:state.y});
   if(state.trail.length>16)state.trail.shift();
  }
  state.particles=state.particles.filter(particle=>particle.life>0);
  for(const particle of state.particles){
   particle.life-=dt;
   particle.x+=(particle.vx+state.speed*.55)*dt;
   particle.y+=particle.vy*dt;
  }
 }
 if(state.time>=state.duration)return 'won';
}

function backdrop(ctx,art,state,ink){
 ctx.fillStyle=state.ball?'#1a1228':'#0a2039';
 ctx.fillRect(0,0,W,H);
 if(art.bg?.naturalWidth){
  ctx.save();ctx.globalAlpha=.32;
  const x=-(state.distance*.13%W);
  ctx.drawImage(art.bg,x,0,W,H);ctx.drawImage(art.bg,x+W,0,W,H);
  ctx.restore();
 }
 const gradient=ctx.createLinearGradient(0,0,0,H);
 gradient.addColorStop(0,'#090d1ec9');gradient.addColorStop(.46,'#15243a0c');gradient.addColorStop(1,'#080b1af2');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalAlpha=.17;
 ctx.strokeStyle=ink;ctx.lineWidth=1;
 for(let x=-(state.distance*.39%70);x<W;x+=70){
  ctx.beginPath();ctx.moveTo(x,state.ball?ceiling:0);ctx.lineTo(x,floor);ctx.stroke();
 }
 advanceDots(ctx,state,ink);
 ctx.restore();
}

function advanceDots(ctx,{distance,ball},ink){
 ctx.fillStyle=ink;
 for(let i=0;i<24;i++){
  const x=((i*173-distance*(.2+i%3*.06))%W+W)%W;
  const y=65+(i*137)%260,size=i%3+2;
  if(ball||i%4!==0)ctx.fillRect(x,y,size,size);
 }
}

function rail(ctx,art,state,ink,edge,reverse=false){
 const tileSize=42,y=reverse?edge-tileSize:edge;
 ctx.fillStyle='#111628';ctx.fillRect(0,reverse?0:edge,W,reverse?edge:H-edge);
 ctx.save();ctx.globalAlpha=.76;
 for(let x=-(state.distance%tileSize);x<W;x+=tileSize){
  if(art.block?.naturalWidth)ctx.drawImage(art.block,x,y,tileSize,tileSize);
  else{ctx.strokeStyle='#476889';ctx.strokeRect(x+1,y+1,tileSize-2,tileSize-2);}
 }
 ctx.restore();
 ctx.fillStyle=ink+'61';ctx.fillRect(0,edge-4,W,8);
 ctx.fillStyle=ink;ctx.fillRect(0,edge-1,W,2);
}

function paintSaw(ctx,art,x,y,radius,time){
 ctx.save();ctx.translate(x,y);ctx.rotate(time*2.9);
 ctx.beginPath();
 for(let tooth=0;tooth<44;tooth++){
  const angle=tooth/44*tau,r=radius*(tooth%4===1||tooth%4===2?1:.79);
  const px=Math.cos(angle)*r,py=Math.sin(angle)*r;
  if(!tooth)ctx.moveTo(px,py);else ctx.lineTo(px,py);
 }
 ctx.closePath();ctx.strokeStyle='#ffc5d9';ctx.lineWidth=2;ctx.fillStyle='#501c3b';ctx.fill();ctx.stroke();
 if(art.gear?.naturalWidth){const size=radius*1.25;ctx.drawImage(art.gear,-size/2,-size/2,size,size);}
 else{ctx.beginPath();ctx.arc(0,0,radius*.27,0,tau);ctx.fillStyle='#faaec6';ctx.fill();}
 ctx.restore();
}

function paintEdgeItem(ctx,art,item,x,time){
 const {y,side,kind,halfWidth,halfHeight}=item;
 if(kind==='saw'){paintSaw(ctx,art,x,y,item.radius,time);return;}
 const bottom=y+side*halfHeight;
 if(kind==='block'){
  ctx.save();ctx.globalAlpha=.8;
  if(art.block?.naturalWidth)ctx.drawImage(art.block,x-halfWidth,y-halfHeight,halfWidth*2,halfHeight*2);
  else{ctx.fillStyle='#863452';ctx.fillRect(x-halfWidth,y-halfHeight,halfWidth*2,halfHeight*2);}
  ctx.restore();
  ctx.strokeStyle='#ffa9cb';ctx.lineWidth=2;ctx.strokeRect(x-halfWidth,y-halfHeight,halfWidth*2,halfHeight*2);
  return;
 }
 const gradient=ctx.createLinearGradient(0,bottom,0,y-side*halfHeight);
 gradient.addColorStop(0,'#792441');gradient.addColorStop(1,'#ff87ab');
 for(let i=0;i<2;i++){
  const left=x-halfWidth+i*halfWidth;
  ctx.beginPath();ctx.moveTo(left,bottom);ctx.lineTo(left+halfWidth*.5,y-side*halfHeight);
  ctx.lineTo(left+halfWidth,bottom);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  ctx.strokeStyle='#ffd3de';ctx.lineWidth=1.4;ctx.stroke();
 }
}

function drawCentered(ctx,image,size){
 if(!image?.naturalWidth)return false;
 const scale=size/Math.max(image.naturalWidth,image.naturalHeight),width=image.naturalWidth*scale,height=image.naturalHeight*scale;
 ctx.drawImage(image,-width/2,-height/2,width,height);
 return true;
}

function paintGround(ctx,state,art,config){
 const phase=Math.min(5,Math.floor(state.time/(state.ball?state.duration/6:30)));
 const ink=state.ball?['#ffcf89','#ff94b4','#e7baff','#f9cb78','#ffa581','#ffe8a6'][phase]:groundAccent[phase];
 const x=world=>world-state.distance+pilotX;
 backdrop(ctx,art,state,ink);
 if(state.ball)rail(ctx,art,state,ink,ceiling,true);
 rail(ctx,art,state,ink,floor);
 if(!config.reduceMotion){
  for(const dot of state.trail){
   ctx.globalAlpha=Math.max(0,1-(state.distance-dot.x)/155)*.52;
   ctx.fillStyle=ink;ctx.fillRect(x(dot.x)-3,dot.y-3,6,6);
  }
  ctx.globalAlpha=1;
 }
 for(let i=Math.max(0,state.cursor-4);i<state.groups.length;i++){
  const group=state.groups[i],center=x(group.x);
  if(center>W+65)break;
  if(center<-90)continue;
  for(const item of group.items)paintEdgeItem(ctx,art,item,x(item.x),state.time);
  const gem=group.crystal;
  if(gem&&!gem.collected){
   ctx.save();ctx.translate(center,gem.y);
   if(!drawCentered(ctx,art.crystal,21)){
    ctx.rotate(Math.PI/4);ctx.fillStyle='#a9faff';ctx.fillRect(-6,-6,12,12);
   }
   ctx.restore();
  }
 }
 const finish=x(state.duration*state.speed);
 if(finish<W+65){
  ctx.save();ctx.translate(finish,state.ball?(floor+ceiling)/2:floor-64);
  ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,18,state.ball?107:55,0,0,tau);ctx.stroke();
  ctx.strokeStyle='#fff8d8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,23,state.ball?113:60,0,0,tau);ctx.stroke();ctx.restore();
 }
 ctx.save();ctx.translate(pilotX,state.y);ctx.rotate(state.angle%tau);
 if(state.invulnerable>0)ctx.globalAlpha=.56;
 if(!drawCentered(ctx,state.ball?art.ball:art.cube,state.ball?39:42)){
  ctx.fillStyle=ink;ctx.strokeStyle='#f0faff';ctx.lineWidth=2;
  if(state.ball){ctx.beginPath();ctx.arc(0,0,15,0,tau);ctx.fill();ctx.stroke();}
  else{ctx.fillRect(-16,-16,32,32);ctx.strokeRect(-16,-16,32,32);}
 }
 ctx.restore();
 for(const particle of state.particles){
  ctx.globalAlpha=Math.min(1,particle.life*2.8);ctx.fillStyle=particle.color;
  ctx.fillRect(x(particle.x),particle.y,particle.size,particle.size);
 }
 ctx.globalAlpha=1;
}

export const sawRunner={
 create:({tier})=>makeState(sawRunnerRoute(tier),false,tier),step:stepGround,paint:paintGround
};
export const gravitySwitch={
 create:({tier})=>makeState(gravityRoute(tier),true,tier),step:stepGround,paint:paintGround
};
