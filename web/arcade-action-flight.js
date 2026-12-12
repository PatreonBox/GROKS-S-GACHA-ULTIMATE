import {drawFlightTrail} from './arcade-effects.js';
import {drawArcadeShip} from './arcade-ship.js';

const width=900,height=420;
const clamp=(value,minimum,maximum)=>Math.max(minimum,Math.min(maximum,value));
const gameTier=({tier,difficulty})=>Number.isInteger(tier)?clamp(tier,0,2):({easy:0,normal:1,hard:2}[difficulty]??0);
const textFont='"Kingdom Print", "GD Main", system-ui, sans-serif';

function circle(ctx,x,y,radius,fill,stroke,lineWidth=1){
 ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
 if(fill){ctx.fillStyle=fill;ctx.fill();}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
}
function space(ctx,state,theme){
 const gradient=ctx.createLinearGradient(0,0,0,height);
 gradient.addColorStop(0,'#080d1a');
 gradient.addColorStop(.52,theme.middle);
 gradient.addColorStop(1,'#080c18');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
 ctx.strokeStyle=theme.grid;ctx.lineWidth=1;
 ctx.beginPath();
 for(let x=-(state.time*theme.scroll)%60;x<width;x+=60){ctx.moveTo(x,0);ctx.lineTo(x,height);}
 for(let y=30;y<height;y+=36){ctx.moveTo(0,y);ctx.lineTo(width,y);}
 ctx.stroke();
}
function meter(ctx,count,maximum,color){
 for(let i=0;i<maximum;i++){
  const x=22+i*19;
  ctx.fillStyle=i<count?color:'#253244';ctx.fillRect(x,11,14,11);
  ctx.strokeStyle=i<count?'#ffffff9c':'#6a7890';ctx.lineWidth=1;ctx.strokeRect(x,11,14,11);
 }
}
function feedback(ctx,state,color,x,y){
 if(state.flash<=0||!state.feedback)return;
 ctx.save();ctx.globalAlpha=clamp(state.flash*2.6,0,1);ctx.fillStyle=color;
 ctx.textAlign='center';ctx.font='19px '+textFont;
 ctx.fillText(state.feedback,x,y);ctx.restore();
}

const jetX=194,jetRadius=12,rail=38,gateHalfWidth=17;
const jetSkin={color:'#68f8d5',palette:{primary:'#68f8d5',secondary:'#ddfff5',glowEnabled:true,glow:'#53dbff'}};
const jetTheme={middle:'#103245',grid:'#71c7d321',scroll:58};
const routes=[
 [0,-.66,-1,-.24,.74,.96,.21,-.68,-.9,.19,.87,.35,-.46,0],
 [0,-.86,-.63,.29,1,.44,-.52,-1,-.22,.71,.97,.06,-.96,-.42,.51,1,.41,-.28,0],
 [0,-.68,-1,.08,.94,.36,-.67,-.94,.05,1,.38,-.53,-1,-.16,.89,.51,-.45,-1,.06,.95,.53,-.46,-.81,0]
];
const jetSettings=[
 {speed:272,gap:176,spacing:1.53,lift:212,hull:3,amplitude:83},
 {speed:307,gap:150,spacing:1.36,lift:236,hull:2,amplitude:99},
 {speed:350,gap:132,spacing:1.24,lift:258,hull:1,amplitude:107}
];

function makeJet(config){
 const tier=gameTier(config),settings=jetSettings[tier];
 const {speed,spacing,amplitude,hull}=settings;
 const gates=routes[tier].map((lane,index)=>({x:jetX+speed*(1.95+index*spacing),y:height/2+lane*amplitude}));
 const drones=gates.slice(1).flatMap((gate,i)=>{
  if(i%(tier===2?2:3)!==1)return [];
  const before=gates[i],top=(before.y+gate.y)/2>height/2;
  return [{x:(before.x+gate.x)/2,y:top?rail+49:height-rail-49,phase:i*.83}];
 });
 const duration=(gates.at(-1).x-jetX)/speed+1;
 return {time:0,score:0,progress:0,flash:0,feedback:'',hull,settings,gates,drones,duration,
  y:height/2,speedY:0,scroll:0,trail:[[jetX,height/2]],nextGate:0,nextDrone:0};
}
function jetStrike(state,config){
 state.hull--;
 state.feedback=state.hull?'Hull hit':'Hull lost';
 state.flash=.8;
 config.playSound?.('error');
}
const droneY=(drone,time)=>drone.y+Math.sin(time*3+drone.phase)*16;

function flyJet(state,input,dt,config){
 const oldScroll=state.scroll;
 const {speed,gap,lift}=state.settings;
 state.time=Math.min(state.duration,state.time+dt);
 state.progress=state.time/state.duration;
 state.scroll=state.time*speed;
 state.flash=Math.max(0,state.flash-dt);
 const direction=input.direction|| (input.held?-1:1);
 state.speedY+=(Math.sign(direction)*lift-state.speedY)*(1-Math.exp(-dt*10));
 state.y=clamp(state.y+state.speedY*dt,rail+jetRadius,height-rail-jetRadius);
 const shipWorldX=jetX+state.scroll;
 if(shipWorldX-state.trail.at(-1)[0]>6)state.trail.push([shipWorldX,state.y]);
 while(state.trail.length>2&&state.trail[1][0]<shipWorldX-140)state.trail.shift();
 const clearance=gateHalfWidth+jetRadius;
 for(;state.nextGate<state.gates.length;state.nextGate++){
  const gate=state.gates[state.nextGate],x=gate.x-state.scroll,oldX=gate.x-oldScroll;
  if(x>jetX+clearance)break;
  if(!gate.missed&&oldX>=jetX-clearance&&Math.abs(state.y-gate.y)>gap/2-jetRadius){
   gate.missed=true;jetStrike(state,config);
   if(state.hull===0)return 'lost';
  }
  if(x>=jetX-clearance)break;
  if(!gate.missed){state.score+=100;config.playSound?.('mark');}
 }
 const hazardRadius=22+jetRadius;
 for(;state.nextDrone<state.drones.length;state.nextDrone++){
  const drone=state.drones[state.nextDrone],x=drone.x-state.scroll;
  if(x>jetX+hazardRadius)break;
  if(!drone.hit&&Math.hypot(x-jetX,droneY(drone,state.time)-state.y)<hazardRadius){
   drone.hit=true;jetStrike(state,config);
   if(state.hull===0)return 'lost';
  }
  if(x>=jetX-hazardRadius)break;
 }
 if(state.time>=state.duration)return 'won';
}
function drawPylon(ctx,x,start,end,ink){
 if(end<=start)return;
 const side=x-gateHalfWidth,border=gateHalfWidth*2;
 ctx.fillStyle='#10192b';ctx.fillRect(side,start,border,end-start);
 ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(side,start,border,end-start);
 ctx.fillStyle=ink+'3f';
 for(let y=start+6;y<end-5;y+=14){
  ctx.beginPath();ctx.moveTo(side+4,y);ctx.lineTo(side+border-4,y+6);ctx.lineTo(side+border-4,y+9);ctx.lineTo(side+4,y+3);ctx.fill();
 }
}
function drawDrone(ctx,art,x,y,time){
 ctx.save();ctx.translate(x,y);ctx.rotate(time*2.8);
 if(art.gear?.naturalWidth)ctx.drawImage(art.gear,-24,-24,48,48);
 else{
  ctx.beginPath();
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,r=i%4<2?22:17;
   ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  ctx.closePath();ctx.fillStyle='#a42b3f';ctx.fill();ctx.strokeStyle='#ffc1a7';ctx.lineWidth=2;ctx.stroke();
  circle(ctx,0,0,8,'#111928','#ff8e78',2);
 }
 ctx.restore();
}
function paintJet(ctx,state,art){
 space(ctx,state,jetTheme);
 ctx.fillStyle='#07111e';ctx.fillRect(0,0,width,rail);ctx.fillRect(0,height-rail,width,rail);
 ctx.strokeStyle='#65e8f0';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,rail);ctx.lineTo(width,rail);ctx.moveTo(0,height-rail);ctx.lineTo(width,height-rail);ctx.stroke();
 for(let i=Math.max(0,state.nextGate-1);i<state.gates.length;i++){
  const gate=state.gates[i],x=gate.x-state.scroll;
  if(x>width+44)break;
  if(x<-44)continue;
  const half=state.settings.gap/2,ink=gate.missed?'#ed6e82':i===state.nextGate?'#80fff0':'#45b7d0';
  drawPylon(ctx,x,rail,gate.y-half,ink);
  drawPylon(ctx,x,gate.y+half,height-rail,ink);
  ctx.save();ctx.shadowColor=ink;ctx.shadowBlur=11;
  ctx.strokeStyle=ink;ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(x,gate.y,18,half,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  for(const end of [gate.y-half,gate.y+half])circle(ctx,x,end,6,'#e7ffff',ink,2);
 }
 for(let i=Math.max(0,state.nextDrone-1);i<state.drones.length;i++){
  const drone=state.drones[i],x=drone.x-state.scroll;
  if(x>width+30)break;
  if(x>-30&&!drone.hit)drawDrone(ctx,art,x,droneY(drone,state.time),state.time+drone.phase);
 }
 drawFlightTrail(ctx,state.trail,{skin:jetSkin,scroll:state.scroll,length:99,width:7,tip:[jetX+state.scroll,state.y]});
 ctx.save();ctx.translate(jetX,state.y);ctx.rotate(state.speedY*.0015);ctx.scale(1.48,1.48);
 drawArcadeShip(ctx,art.ship?.naturalWidth?art.ship:null,null,jetSkin);ctx.restore();
 if(state.flash>.38)circle(ctx,jetX,state.y,30+(.8-state.flash)*32,null,'#ff9d916d',3);
 meter(ctx,state.hull,state.settings.hull,'#65f1c9');
 feedback(ctx,state,'#ffb4a1',jetX,height-12);
}
export const jetCircuit={create:makeJet,step:flyJet,paint:paintJet};

const hitX=233,trackY=209,noteRadius=23;
const pulseTheme={middle:'#30193e',grid:'#b578d429',scroll:32};
const rhythmSettings=[
 {bpm:108,window:.178,perfect:.074,lives:6,bars:8,speed:348,phrases:[[0,1,2,3],[0,1,2]]},
 {bpm:122,window:.136,perfect:.057,lives:5,bars:9,speed:382,phrases:[[0,1,1.5,2.5,3.5],[0,1,2,3],[0,.5,1.5,2.5,3.5]]},
 {bpm:138,window:.103,perfect:.046,lives:4,bars:11,speed:440,phrases:[[0,.5,1,2,2.5,3.5],[0,1,1.5,2,3,3.5],[0,.5,1.5,2,2.5,3,3.5]]}
];
function makePulse(config){
 const settings=rhythmSettings[gameTier(config)],period=60/settings.bpm;
 const notes=Array.from({length:settings.bars},(_,bar)=>settings.phrases[bar%settings.phrases.length].map(beat=>
  ({at:(4+bar*4+beat)*period,accent:beat%1!==0})
 )).flat();
 const duration=notes.at(-1).at+period*1.75;
 return {settings,bpm:settings.bpm,period,notes,duration,time:0,score:0,progress:0,flash:0,feedback:'',
  nextNote:0,beat:-1,lives:settings.lives,streak:0,feedbackColor:'#e5fff8'};
}
function judgePulse(state,hit,config){
 state.flash=.62;
 state.feedback=hit==='perfect'?'Perfect':hit==='good'?'Good':'Miss';
 state.feedbackColor=hit==='perfect'?'#a9ffe1':hit==='good'?'#fff0a4':'#ff9a98';
 if(hit==='miss'){
  state.streak=0;state.lives--;config.playSound?.('error');
 }else{
  state.streak++;
  state.score+=(hit==='perfect'?100:65)+Math.min(20,2*(state.streak-1));
  config.playSound?.('mark');
 }
}
function stepPulse(state,input,dt,config){
 state.time=Math.min(state.duration,state.time+dt);
 state.progress=state.time/state.duration;
 state.flash=Math.max(0,state.flash-dt);
 const beat=Math.floor(state.time/state.period+1e-7);
 if(beat!==state.beat){state.beat=beat;config.playSound?.('beat');}
 const {window,perfect}=state.settings;
 for(;state.nextNote<state.notes.length&&state.notes[state.nextNote].at<state.time-window;state.nextNote++){
  state.notes[state.nextNote].result='miss';judgePulse(state,'miss',config);
  if(state.lives===0)return 'lost';
 }
 if(input.pressed){
  const note=state.notes[state.nextNote],distance=note&&Math.abs(note.at-state.time);
  if(note&&distance<=window){
   note.result=distance<=perfect?'perfect':'good';state.nextNote++;
   judgePulse(state,note.result,config);
  }else if(note&&state.time>=state.notes[0].at-window&&state.flash<.43){
   note.result='miss';state.nextNote++;
   judgePulse(state,'miss',config);
   if(state.lives===0)return 'lost';
  }
 }
 if(state.time>=state.duration)return 'won';
}
function drawOrb(ctx,image,x,accent){
 const light=accent?'#a7faff':'#ffc2f7',ink=accent?'#3cbbf1':'#d963db';
 ctx.save();ctx.shadowColor=ink;ctx.shadowBlur=8;
 circle(ctx,x,trackY,noteRadius,'#211738',light,3);
 if(image?.naturalWidth)ctx.drawImage(image,x-15,trackY-15,30,30);
 else circle(ctx,x,trackY,12,ink,light,2);
 ctx.restore();
}
function paintPulse(ctx,state,art){
 space(ctx,state,pulseTheme);
 ctx.fillStyle='#100c21d9';ctx.fillRect(0,trackY-52,width,104);
 ctx.strokeStyle='#d181dfa0';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,trackY-52);ctx.lineTo(width,trackY-52);
 ctx.moveTo(0,trackY+52);ctx.lineTo(width,trackY+52);ctx.stroke();
 ctx.strokeStyle='#e2a0ef45';ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(0,trackY);ctx.lineTo(width,trackY);ctx.stroke();
 const windowWidth=state.settings.speed*state.settings.window;
 ctx.fillStyle='#a4ffe525';ctx.fillRect(hitX-windowWidth,trackY-66,2*windowWidth,132);
 ctx.strokeStyle='#94fcd2';ctx.lineWidth=2;
 ctx.strokeRect(hitX-windowWidth,trackY-66,2*windowWidth,132);
 ctx.strokeStyle='#f4fffb';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(hitX,trackY-72);ctx.lineTo(hitX,trackY+72);ctx.stroke();
 const pulse=1-state.time%state.period/state.period;
 circle(ctx,hitX,trackY,noteRadius+6+7*pulse,null,'#a7ffe5a2',2);
 for(let i=Math.max(0,state.nextNote-3);i<state.notes.length;i++){
  const note=state.notes[i],x=hitX+(note.at-state.time)*state.settings.speed;
  if(x>width+noteRadius)break;
  if(note.result&&note.result!=='miss')continue;
  if(x>-noteRadius){
   ctx.save();
   if(note.result==='miss')ctx.globalAlpha*=.25;
   drawOrb(ctx,note.accent?art.blueOrb:art.orb,x,note.accent);
   ctx.restore();
  }
 }
 if(state.flash>.4){
  ctx.save();ctx.globalAlpha=(state.flash-.4)/.22;
  circle(ctx,hitX,trackY,noteRadius+19-state.flash*13,null,state.feedbackColor,4);
  ctx.restore();
 }
 meter(ctx,state.lives,state.settings.lives,'#f5a6e6');
 ctx.textAlign='left';ctx.font='16px '+textFont;ctx.fillStyle='#fae9ff';
 if(state.streak>1)ctx.fillText(state.streak+' combo',22,49);
 feedback(ctx,state,state.feedbackColor,hitX,trackY-92);
}
export const pulseSteps={create:makePulse,step:stepPulse,paint:paintPulse};
