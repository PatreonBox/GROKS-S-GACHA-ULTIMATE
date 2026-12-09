const tau=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

function halo(stamp,tile,p,size,alpha,angle=0){
 stamp(tile,p.x,p.y,size,alpha,angle);
}

function scatter({stamp,b,s,fall,angle},tiles,count,spread,lift=0){
 if(fall<0||fall>=1)return;
 const travel=Math.sqrt(fall),fade=(1-fall)**1.35;
 for(let i=0;i<count;i++){
  const turn=i*2.399+angle,range=s*(.15+spread*travel*(.65+(i%5)*.13));
  stamp(tiles[i%tiles.length],b.x+Math.cos(turn)*range,b.y+Math.sin(turn)*range*.72-lift*travel,
   s*(.16+i%4*.055),fade,turn+fall*(i%2?3:-3));
 }
}

function retryMirror(g){
 const {stamp,a,b,point,s,q,clock,charge,fade,advance,fall,angle}=g;
 const open=charge*(1-ease(fall*.68));
 for(let side of [-1,1]){
  const edge=point(.16+advance*.65,side*s*(.62-.19*advance));
  stamp('gearFrame',edge.x,edge.y,s*(1.76+advance*.24),open*.75,angle+q*side*.36);
  stamp('redRing',edge.x,edge.y,s*(1.88+advance*.31),open*.49,-q*side*2.55);
 }
 for(let i=0;i<6;i++){
  const f=Math.max(0,advance-i*.085),lane=(i%2?1:-1),path=point(f,lane*s*Math.sin(f*Math.PI)*(.36+i*.05));
  stamp(i%3?'dart':'cross',path.x,path.y,s*(i===0?.72:.30),fade*(1-i*.107),angle+lane*.35);
 }
 if(advance<.30){
  const retryPop=ease(clock*4)*(.78+.20*Math.sin(clock*Math.PI*5));
  halo(stamp,'crimsonGlow',a,s*1.9,open*.67,-q*1.6);
  halo(stamp,'retry',a,s*(.70+retryPop*.30),open*.92,-q*.18);
 }
 if(fall>=0){
  halo(stamp,'mirrorShine',b,s*(1.1+ease(fall*2)*1.4),(1-fall)*.98);
  scatter(g,['cross','blood','crimsonGlow','whiteCrack'],17,1.47);
 }
}

function clubstepJaw(g){
 const {stamp,b,point,s,q,charge,fade,advance,fall,angle,clock}=g;
 const shut=ease((advance-.76)/.24),jaw=s*(.86-shut*.57+Math.max(0,fall)*.22);
 for(let side of [-1,1]){
  const turn=angle+(side<0?Math.PI:0);
  for(let i=0;i<3;i++){
   const along=.30+i*.29, p=point(along,side*jaw);
   stamp('jawBlock',p.x,p.y,s*.72,charge*(.59+i*.13),turn);
   stamp('spikeRail',p.x,p.y,s*.68,charge*.98,turn-Math.PI/2,s*1.12);
  }
  const fog=point(.72,side*(jaw+s*.37));
  stamp('fog',fog.x,fog.y,s*1.3,charge*.24,turn,s*2.1);
 }
 const gate=point(.28,0),arrow=point(advance,Math.sin(advance*Math.PI*2)*s*.17);
 halo(stamp,'monoGate',gate,s*2.15,charge*.8,angle);
 stamp('whiteBeam',arrow.x,arrow.y,s*.62,fade*.7,angle,s*1.9);
 stamp('ship',arrow.x,arrow.y,s*.86,fade,angle+Math.sin(clock*12)*.18);
 if(fall>=0){
  halo(stamp,'whiteCrack',b,s*(1.6+fall*.67),(1-fall)*.98,angle+q);
  scatter(g,['whiteCrack','spike','jawBlock'],16,1.23);
 }
}

function brokenElevator(g){
 const {stamp,point,b,s,q,charge,fade,advance,fall,angle,clock}=g;
 for(let i=0;i<8;i++){
  const stage=i/7, slide=ease(clock*2.35-stage*.72);
  const across=(i%2?1:-1)*s*(1.05-stage*.74+(1-slide)*.45);
  const step=point(.10+stage*.87,across);
  stamp(i%3===0?'elevator':'tower',step.x,step.y,s*(.80+slide*.18),charge*slide*(.75+i*.026),
   (i%2?-.17:.12)*(1-advance),s*.86);
 }
 for(let i=0;i<4;i++){
  const travel=Math.max(0,advance-i*.13),offset=s*(.45-Math.floor(travel*6)*.11)*Math.sin(travel*Math.PI);
  const step=point(travel,offset);
  stamp(i===0?'cube':'arrowPink',step.x,step.y,s*(i===0?.74:.35),fade*(1-i*.19),angle+Math.floor(travel*6)*Math.PI/2);
 }
 const door=point(.83,0),close=fall<0?ease(advance*1.65):1-ease(fall);
 stamp('arch',door.x,door.y,s*2,charge*close*.86,angle,s*1.65);
 if(fall>=0){
  halo(stamp,'whiteCrack',b,s*1.28,(1-fall)*.82,fall*1.1);
  scatter(g,['tower','arrowPink','cinder'],14,1.44,s*.10);
 }
}

function eventHorizon(g){
 const {stamp,point,a,b,s,q,charge,fade,advance,fall,angle}=g;
 const gate=point(.54+advance*.45,0),size=s*(1.4+charge*.70+Math.max(0,fall)*1.05);
 halo(stamp,'spaceStreak',gate,size*1.72,charge*.72,q*-2.45);
 halo(stamp,'blackDisk',gate,size*.56,charge*.95);
 halo(stamp,'violetRing',gate,size,charge*.89,q*2.9);
 for(let i=0;i<10;i++){
  const phase=i*tau/10+q*3.92,range=s*(1.7+.26*Math.sin(i*32)-advance*.83);
  stamp(i%3?'haloStar':'planetoid',gate.x+Math.cos(phase)*range,gate.y+Math.sin(phase)*range*.64,
   s*(i%3?.25:.48),charge*(i%3?.82:.66),phase);
 }
 const wave=point(advance,s*Math.sin(advance*tau*2)*.47);
 stamp('dart',wave.x,wave.y,s*.60,fade,angle-q*.6);
 if(fall>=0){
  halo(stamp,'starlight',b,s*(1.37+ease(fall)*1.55),(1-fall)*.92);
  scatter(g,['haloStar','greenChip','bluePhase','gemShard'],17,1.68);
 }
}

function geodeCollapse(g){
 const {stamp,a,b,point,s,q,charge,fade,advance,fall,angle,clock}=g;
 const sprout=ease(clock*3.6);
 halo(stamp,'crystalBloom',a,s*(1.4+sprout*.72),charge*.65,-q*1.62);
 for(let i=0;i<9;i++){
  const t=i/8,appear=ease(clock*2.4-t*.74),spin=(t-.50)*2.02;
  const p=point(.20+t*.69,(i%2?-1:1)*s*(.77-.34*advance));
  stamp(i%2?'gemShard':'geode',p.x,p.y,s*(.82+(i%3)*.21)*appear,charge*appear,angle+spin);
 }
 const spear=point(advance,Math.sin(advance*Math.PI)*s*.20);
 stamp('crystalBloom',spear.x,spear.y,s*1.40,fade*.58,angle+q);
 stamp('geode',spear.x,spear.y,s*.94,fade,angle+Math.PI/2);
 if(fall>=0){
  halo(stamp,'crystalBloom',b,s*(1.52+ease(fall*1.25)*1.85),(1-fall)*.91,-q*1.22);
  scatter(g,['gemShard','geode','whiteCrack','haloStar'],21,1.65,s*.28);
 }
}

function lastFireWall(g){
 const {stamp,point,b,s,q,charge,fade,advance,fall,angle,clock}=g;
 const fire=Math.floor(clock*17)%3;
 for(let i=0;i<13;i++){
  const wave=Math.floor(i/5),slide=ease((advance-wave*.10)/(1-wave*.10)),y=(i%5-2)*s*.42;
  const p=point(Math.max(.03,slide-.13*wave),y);
  const ember='ember'+(1+(i+fire)%3);
  stamp(ember,p.x,p.y,s*(1.17-wave*.19+(i%3)*.07),charge*(1-wave*.14),angle,
   s*(1.45-wave*.19));
  if(i%2===0)stamp('cinder',p.x-Math.cos(angle)*s*.64,p.y-Math.sin(angle)*s*.64,s*.25,fade*.84,i+q*4);
 }
 for(let i=0;i<4;i++){
  const p=point(.4+i*.15,Math.sin(clock*10+i)*s*.54);
  stamp('volcano',p.x,p.y,s*.88,charge*.54,angle-Math.PI/2);
 }
 if(fall>=0){
  halo(stamp,'mirrorShine',b,s*(1.39+fall*1.68),(1-fall)*.87);
  scatter(g,['ember2','cinder','volcano'],19,1.76,s*.49);
 }
}

function shoreBreak(g){
 const {stamp,point,b,s,q,charge,fade,advance,fall,angle}=g;
 for(let i=0;i<12;i++){
  const pane=Math.floor(i/6),along=Math.max(0,advance-.14*pane-(i%6)*.035);
  const back=(i%6-2.5)*s*.41;
  const crest=point(along,back+Math.sin(along*Math.PI)*back*.5),width=s*(1.93-pane*.47);
  stamp(pane?'waterRibbon':'waveCrest',crest.x,crest.y,width,charge*(pane?.50:.85),angle+Math.PI/2+sine(along)*.14,s*(1.39-pane*.12));
 }
 const p=point(advance,s*.67*Math.sin(advance*Math.PI*4)*Math.sin(advance*Math.PI));
 stamp('dart',p.x,p.y,s*.76,fade,angle-.20);
 if(fall>=0){
  const frame=1+Math.min(5,Math.floor(fall*9));
  stamp('splash'+frame,b.x,b.y,s*(1.52+fall*.91),(1-fall)*.99,angle-Math.PI/2,s*(2.7+fall*.43));
  scatter(g,['splash3','iceFlake','blueOrb'],15,1.65,s*.60);
 }
}

const sine=t=>Math.sin(Math.PI*t);
function railCharge(g){
 const {stamp,point,b,s,q,charge,fade,advance,fall,angle,clock}=g;
 const read=ease(clock*1.65);
 for(let i=0;i<7;i++){
  const f=.08+i*.126,gate=point(f,0),open=ease(read*1.65-f*.85);
  stamp('greenGate',gate.x,gate.y,s*(1.26+open*.35),charge*open*.9,angle,s*.72);
 }
 for(let i=0;i<4;i++){
  const theta=i*Math.PI/2+q*.3;
  stamp('reticle',b.x+Math.cos(theta)*s*(.91-read*.54),b.y+Math.sin(theta)*s*(.91-read*.54),
   s*.64,charge*.92,theta+Math.PI/2);
 }
 const lead=point(advance,0),m=point(advance*.53,0),width=s+Math.hypot(lead.x-g.a.x,lead.y-g.a.y);
 stamp('whiteBeam',m.x,m.y,s*.65,fade*.92,angle,width);
 stamp('limeRail',lead.x,lead.y,s*1.15,fade,angle,s*1.60);
 if(fall>=0){
  stamp('greenGate',b.x,b.y,s*(1.35+fall*.63),(1-fall)*.93,angle,s*1.34);
  scatter(g,['greenChip','reticle','greenOrb'],16,1.7);
 }
}

function ballPit(g){
 const {stamp,a,b,point,s,q,charge,fade,advance,fall,angle}=g;
 const planet=point(.16+advance*.73,0);
 halo(stamp,'orbRing',planet,s*(2.41+advance*.34),charge*.78,q*-3.3);
 halo(stamp,'planetoid',planet,s*1.08,charge*.91,angle+q);
 const colors=['yellowOrb','pinkOrb','greenOrb','blueOrb','whiteOrb'];
 for(let i=0;i<10;i++){
  const turn=i*tau/10+q*5.2,r=s*(.88+((i+1)%2)*.29);
  stamp(colors[i%5],planet.x+Math.cos(turn)*r,planet.y+Math.sin(turn)*r*.67,
   s*(.37+i%3*.09),charge*.94,turn);
 }
 for(let i=0;i<4;i++){
  const lead=point(Math.max(0,advance-i*.11),s*.28*Math.sin(advance*tau*1.5+i*.84));
  stamp(colors[i],lead.x,lead.y,s*(.76-i*.09),fade*.87,q*.15);
 }
 halo(stamp,'bluePhase',a,s*1.57,charge*.62,-angle);
 if(fall>=0){
  halo(stamp,'starlight',b,s*(1.2+ease(fall)*1.95),(1-fall)*.83);
  scatter(g,colors,19,1.49);
 }
}

function auroraBreak(g){
 const {stamp,point,b,s,q,charge,fade,advance,fall,angle,clock}=g;
 for(let i=0;i<9;i++){
  const span=i/8,progress=ease(clock*2.51-span*.82);
  const side=i%2?1:-1,p=point(span,side*s*(.97+Math.sin(span*Math.PI)*.31));
  stamp('auroraBand',p.x,p.y,s*(1.93-progress*.17),charge*progress*.61,angle+side*.22+q*.18,s*1.12);
  stamp('iceSpire',p.x,p.y,s*(.71+span*.20),charge*progress*.9,angle-side*Math.PI/2);
 }
 for(let i=0;i<7;i++){
  const t=Math.max(0,advance-i*.073),wiggle=Math.sin(t*tau*2.9)*Math.sin(t*Math.PI);
  const head=point(t,wiggle*s*.60);
  stamp(i===0?'dart':'bluePhase',head.x,head.y,s*(.77-i*.034),fade*(1-i*.11),angle+wiggle*.37);
 }
 if(fall>=0){
  halo(stamp,'iceFlare',b,s*(1.50+fall*1.45),(1-fall)*.86,q*.38);
  scatter(g,['iceSpire','iceFlake','auroraBand','whiteOrb'],20,1.5,s*.19);
 }
}

const sequences={
 retryMirror,clubstepJaw,brokenElevator,eventHorizon,geodeCollapse,lastFireWall,shoreBreak,railCharge,ballPit,auroraBreak
};

export function paintUltimateCast(stamp,trace,q){
 const {a,b,at,size:s,scene,ultimate,angle,targets}=trace;
 const clock=q/at, fall=q<at?-1:clamp((q-at)/(1-at));
 const charge=ease(clock*3.5)*(1-ease(Math.max(0,fall)*1.16));
 const launch=ultimate.launch;
 const flight=clamp((clock-launch)/(1-launch)),advance=ease(flight);
 const fade=ease(flight*4)*(1-ease(Math.max(0,fall)*1.35));
 const dx=b.x-a.x,dy=b.y-a.y,nx=-Math.sin(angle),ny=Math.cos(angle);
 const point=(along,across)=>({x:a.x+dx*along+nx*across,y:a.y+dy*along+ny*across});
 sequences[ultimate.scene]({stamp,a,b,s,q,clock,fall,charge,advance,fade,angle,point});
 if(fall>=0&&targets.length){
  const t=ease(fall*1.47)*.82;
  for(const target of targets)stamp(scene.flight[1],mix(b.x,target.x,t),mix(b.y,target.y,t),s*(.23+.24*t),
   (1-fall)*.72,Math.atan2(target.y-b.y,target.x-b.x));
 }
}

export function paintUltimateBasic(stamp,trace,q){
 const {a,b,size,at,ultimate,angle}=trace,flight=ease(clamp(q/at));
 const alpha=ease(q*8)*(1-ease((q-at)/(1-at)));
 const lead=mix(Math.max(0,flight-.13),flight,.58);
 stamp(ultimate.glyph,mix(a.x,b.x,lead),mix(a.y,b.y,lead),size*1.3,alpha*.74,angle);
 const tail=Math.max(0,lead-.19);
 stamp(ultimate.impact,mix(a.x,b.x,tail),mix(a.y,b.y,tail),size*.78,alpha*.50,-angle);
}
