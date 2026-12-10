const tau=Math.PI*2;
const bound=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const n=bound(t);return n*n*(3-2*n)};
const triangle=t=>1-4*Math.abs(t%1-.5);
const steered=new Set(['dart','ship','scythe','tide','rail','speed','comet','fire','meteor','warmStreak','zap',
 'pinkComet','emberComet','foamArrow','frostArrow','redDart','violetArrow','limeArrow','whiteBeam',
 'tdDart','ghostShip','lightShip','jetNozzle','plungeCurrent']);
const rolling=new Set(['cube','gear','saw','circleSeal','prism','planet','retry','pinkSpiral','nodeChip','solarDisk','schafEye']);
const twins=[-1,1],solo=[1];
// Each contact uses GD objects from the same effect family as the traveling move.
const contactThemes={
 wave:['wash','splash3','iceFlake','waterRibbon'],
 bullet:['pierce','greenChip','limeArrow','limeRail'],
 scythe:['slice','whiteCrack','warmStreak','whiteBeam'],
 crystal:['shatter','crystalBloom','gemShard','mirrorShine'],
 saw:['rings','gearFrame','whiteCrack','spikeRail'],
 eye:['seal','circleSeal','goldChip','reticle'],
 shield:['box','shield','whiteCrack','bluePhase'],
 pulse:['reset','bluePhase','pixel','whiteBeam'],
 portal:['fold','arch','key','bluePhase'],
 storm:['lash','zap','iceFlake','whiteBeam'],
 magma:['embers','ember2','cinder','volcano'],
 lunar:['slice','lunar','starlight','whiteBeam'],
 thorns:['trap','spikeRail','greenChip','spike'],
 gear:['box','gearFrame','nodeChip','whiteCrack'],
 comet:['pierce','haloStar','starlight','whiteBeam'],
 abyss:['well','bluePhase','violetDust','circleSeal'],
 echo:['reset','whiteOrb','frostDust','whiteBeam'],
 halo:['bless','haloStar','goldChip','whiteOrb'],
 prism:['shatter','iceFlare','iceShard','mirrorShine'],
 meteor:['embers','volcano','cinder','ember2'],
 orb:['rings','orbRing','whiteOrb','bluePhase'],
 blood:['slice','redDart','cinder','warmStreak'],
 chalk:['box','whiteCrack','pixel','monoGate'],
 disrupt:['seal','lock','corner','reticle']
};
const contactAccents={
 walls:'spikeRail',pierce:'whiteBeam',wash:'waterRibbon',fold:'monoGate',seal:'reticle',well:'circleSeal',
 trap:'corner',box:'gearFrame',reset:'whiteCrack',bless:'haloStar',rings:'orbRing',shatter:'mirrorShine'
};

function windup(stamp,trace,q){
 const {a,b,scene,size,angle,at}=trace,[shape,tile,count]=scene.windup;
 const charge=bound(q/(at*.48)),end=bound((q-at*.28)/(at*.29));
 const fade=smooth(charge)*(1-smooth(end));
 if(fade<=0)return;
 for(let i=0;i<count;i++){
  const fraction=count===1?.5:i/(count-1),lane=fraction-.5;
  const appear=smooth(charge*1.7-fraction*.62),r=size*(.9-.42*charge);
  const theta=fraction*tau*(count-1)/count+charge*1.05;
  let x,y,angleAt=0;
  switch(shape){
   case 'row':
    x=a.x+lane*size*2.05;y=a.y-size*(.62+.13*appear);break;
   case 'frame':
    x=a.x+(i%2?1:-1)*r;y=a.y+(i<2?-1:1)*r;angleAt=i*Math.PI/2;break;
   case 'aim':
    x=b.x+Math.cos(theta)*r*.80;y=b.y+Math.sin(theta)*r*.74;break;
   case 'twins': {
    const card=i%2?a:b,side=i<2?-1:1;
    x=card.x+Math.sin(angle)*r*side;y=card.y-Math.cos(angle)*r*side;break;
   }
   case 'orbit':
    x=a.x+Math.cos(theta+charge)*size*.76;y=a.y+Math.sin(theta+charge)*size*.55;break;
   default:
    x=a.x+Math.cos(theta)*r;y=a.y+Math.sin(theta)*r;angleAt=theta;
  }
  stamp(tile,x,y,size*(.24+.21*appear),fade*appear*.90,angleAt);
 }
}

function travelOffset(path,t,scale){
 switch(path){
  case 'wave':return scale*triangle(t*3)*Math.sin(Math.PI*t)*.66;
  case 'stairs':return scale*Math.abs(Math.sin(t*Math.PI*4))*.50*(1-t*.42);
  case 'bounce':return scale*Math.abs(Math.sin(t*Math.PI*3))*(1-t)*.91;
  case 'orbit':return scale*Math.sin(t*tau*1.4)*Math.sin(Math.PI*t)*.87;
  case 'rise':return -scale*Math.sin(t*Math.PI)*.85;
  case 'split':return scale*Math.sin(t*Math.PI)*.72;
  case 'mirror':return scale*Math.sin(t*tau)*.61;
  case 'blink':return scale*triangle(Math.floor(t*6)/6*2)*Math.sin(t*Math.PI)*.51;
  case 'comet':return scale*Math.sin(Math.PI*t)*.72*(1-t*.34);
  case 'rewind':return scale*(Math.sin(t*tau)*.46+Math.sin(t*tau*3)*.12)*Math.sin(t*Math.PI);
  case 'sink':return scale*Math.sin(Math.PI*t)*(.77+.23*t);
  case 'ricochet':return scale*Math.abs(triangle(t*2.25))*Math.sin(Math.PI*t)*.73;
  case 'pendulum':return -scale*Math.sin(t*Math.PI)*Math.cos(t*.55)*.85;
  case 'lunge':return scale*Math.sin(Math.PI*t)*(.28-t*.69);
  case 'ripple':return scale*Math.sin(t*tau*2)*Math.sin(Math.PI*t)*.27;
  default:return 0;
 }
}

function flight(stamp,trace,q,short){
 const {a,b,angle,size,at,scene}=trace,[shape,tile,count]=scene.flight;
 const start=short?0:at*.29;
 const elapsed=bound((q-start)/(at-start)),fade=smooth(elapsed*5)*(1-smooth((q-at)/(1-at)));
 if(fade<=0)return;
 const dx=b.x-a.x,dy=b.y-a.y,nx=-Math.sin(angle),ny=Math.cos(angle);
 const t=shape==='stairs'||shape==='bounce'?elapsed:smooth(elapsed);
 const lanes=!short&&(shape==='split'||shape==='mirror')?twins:solo;
 const copies=short?Math.min(3,count):count,trail=short?.055:shape==='rush'?.094:.072;
 for(let i=copies-1;i>=0;i--){
  const f=Math.max(0,t-i*trail),before=Math.max(0,f-.025);
  const offset=travelOffset(shape,f,size),previous=travelOffset(shape,before,size);
  const opacity=fade*(1-i/copies*.79);
  const baseX=a.x+dx*f,baseY=a.y+dy*f;
  for(const lane of lanes){
   const x=baseX+nx*offset*lane,y=baseY+ny*offset*lane;
   const direction=before===f?angle:Math.atan2(dy*(f-before)+ny*(offset-previous)*lane,dx*(f-before)+nx*(offset-previous)*lane);
   const rotation=steered.has(tile)?direction:rolling.has(tile)?(q*5-i*.42)*lane:0;
   const lead=short?.90:shape==='rush'||shape==='rise'?1.47:1.22;
   const height=size*(i===0?lead:.52-i/copies*.23);
   stamp(tile,x,y,height,opacity*(lane<0?.72:1),rotation);
  }
 }
 if(shape==='pin'&&!short){
  const length=Math.hypot(dx,dy)*t;
  stamp(tile==='rail'?'speed':'zap',a.x+dx*t*.52,a.y+dy*t*.52,size*.82,fade*.66,angle,Math.max(1,length));
 }
 if(scene.grand&&!short&&q<at){
  const startFade=smooth(elapsed*3)*(1-smooth((elapsed-.79)/.21));
  for(let i=0;i<6;i++){
   const f=(i+1)/7,side=i%2?-1:1,offset=side*size*(.61+(i%3)*.095);
   const mark=Math.max(0,1-Math.abs(t-f)*2.3);
   stamp(scene.windup[1],a.x+dx*f+nx*offset,a.y+dy*f+ny*offset,size*(.38+mark*.37),
    startFade*mark*.73,angle+side*q*.17);
  }
 }
}

function contactOffset(shape,f,t,size,angle){
 const spin=f*tau+angle*.32;
 const spread=(.22+.76*smooth(t))*size;
 switch(shape){
  case 'walls':return [(f-.5)*spread*2.40,(f%(.22)-.11)*size*3,spin];
  case 'pierce':return [Math.cos(angle)*(f-.42)*spread*2.7,Math.sin(angle)*(f-.42)*spread*2.7,angle];
  case 'wash':return [(f-.5)*spread*2.7,-Math.sin(f*Math.PI)*size*(.12+t*.53),spin*.16];
  case 'fold':return [Math.sign(f-.5)*spread*.64,(f*2%1-.5)*spread*1.45,f>.5?Math.PI:0];
  case 'seal':return [Math.cos(spin)*spread*.79,Math.sin(spin)*spread*.79,0];
  case 'well':{
   const orbit=spin+t*3.8,r=size*(.70+.19*f)*(1-t*.77);
   return [Math.cos(orbit)*r,Math.sin(orbit)*r*.83,orbit];
  }
  case 'trap':return [(f*2%1-.5)*spread*2.1,Math.sign(f-.5)*size*(.80-.63*smooth(t)),f>.5?Math.PI:0];
  case 'box':{
   const side=Math.floor(f*4),line=(f*4%1-.5)*2;
   return [spread*(side%2===0?(side===0?-1:1):line),spread*(side%2===1?(side===1?-1:1):line),side*Math.PI/2];
  }
  case 'reset':return [(f-.5)*spread*2.3,(Math.floor(f*14)%2?.22:-.22)*size,0];
  case 'bless':return [(f-.5)*spread*1.8,-size*(.24+t*.55+Math.sin(f*Math.PI)*.18),0];
  case 'slice':{
   const forward=(f-.35)*spread*2.45,side=Math.sin(f*Math.PI)*spread*.44*(f<.5?1:-1);
   return [Math.cos(angle)*forward-Math.sin(angle)*side,Math.sin(angle)*forward+Math.cos(angle)*side,angle-f*.8];
  }
  case 'embers':return [(f-.5)*spread*2.12,-t*size*.68-Math.sin(f*Math.PI)*spread*.45,spin+t*1.3];
  case 'lash':return [(f-.5)*spread*2.35,Math.sin(Math.floor(f*13)*2)*spread*.43,spin];
  default:return [Math.cos(spin)*spread,Math.sin(spin)*spread*.72,spin];
 }
}

function contact(stamp,trace,q){
 const {a,b,angle,at,size,scene,targets}=trace,[shape,tile,count]=scene.impact;
 if(q<at)return;
 const time=bound((q-at)/(1-at)),fade=(1-time)**1.1;
 const point=shape==='bless'?a:b;
 // The authored prop leads the impact. The surrounding sprites carry its motion out from contact.
 const power=1-smooth(time*1.85);
 const sweep=shape==='pierce'||shape==='wash'||shape==='walls';
 stamp(tile,point.x,point.y,size*(1.08+.46*smooth(time*2)),power*.90,
  sweep?angle:shape==='well'?angle*time*.4:0);
 const accent=contactAccents[shape],reachAtImpact=smooth(time*2.1);
 const accentHeight=size*(.62+reachAtImpact*.88);
 if(accent&&accent!==tile)stamp(accent,point.x,point.y,accentHeight,fade*.66,
  sweep?angle:angle*time*.6,sweep?size*(1+reachAtImpact*1.50):accentHeight);
 for(let i=0;i<count;i++){
  const [x,y,turn]=contactOffset(shape,i/count,time,size,angle);
  const fragment=i%3===0?tile:i%2===0?scene.windup[1]:scene.flight[1];
  stamp(fragment,point.x+x,point.y+y,size*(.24+((i%3)*.075))*(1-time*.39),fade,turn);
 }
 // Echoes follow the targets the battle engine actually hit.
 const reach=smooth(time*2.35)*.84;
 for(const target of targets){
  const heading=Math.atan2(target.y-b.y,target.x-b.x);
  const x=b.x+(target.x-b.x)*reach,y=b.y+(target.y-b.y)*reach;
  stamp(scene.flight[1],x,y,size*(.26+reach*.12),fade*.60,heading);
 }
}

export function paintDemonCast(stamp,trace,phase){
 if(trace.large){
  windup(stamp,trace,phase);
  contact(stamp,trace,phase);
 }
 flight(stamp,trace,phase,!trace.large);
}

export function paintRankedBasic(stamp,{a,b,angle,size,at,basic},phase){
 const {path,projectile,trail}=basic;
 const t=smooth(phase/at),fade=smooth(phase*12)*(1-smooth((phase-at)/(1-at)));
 const dx=b.x-a.x,dy=b.y-a.y,nx=-Math.sin(angle),ny=Math.cos(angle);
 const split=path==='split'||path==='mirror';
 const position=(f,side)=>{
  const spread=travelOffset(path,f,size*1.22)*side;
  return [a.x+dx*f+nx*spread,a.y+dy*f+ny*spread];
 };
 for(const side of split?twins:solo){
  for(let i=5;i>0;i--){
   const f=t-i*.068;
   if(f<=0)continue;
   const [x,y]=position(f,side);
   stamp(trail,x,y,size*(1.02-i*.13),fade*(.72-i*.082),angle+i*.16+phase*1.2);
  }
  const [x,y]=position(t,side),[px,py]=position(Math.max(0,t-.033),side);
  const turn=steered.has(projectile)?Math.atan2(y-py,x-px):rolling.has(projectile)?t*3.7*side:0;
  if((path==='rail'||path==='pin')&&t>0){
   const from=position(Math.max(0,t-.38),side),length=Math.hypot(x-from[0],y-from[1]);
   const tile=trail==='pinkDust'?'pinkComet':trail;
   stamp(tile,(x+from[0])/2,(y+from[1])/2,size*.63,fade*.71,angle,Math.max(1,length));
  }
  stamp(projectile,x,y,size*(split?.93:1.35),fade,turn);
 }
}

export function paintBasicContact(stamp,{x,y,size,phase,basic,heavy},time){
 const {pattern,impact,trail}=basic,fade=(1-time)**1.35;
 const expansion=smooth(time*2),angle=phase;
 stamp(impact,x,y,size*(.78+.56*expansion),fade,pattern==='pierce'||pattern==='wash'?angle:0);
 const count=heavy?8:5;
 for(let i=0;i<count;i++){
  const [dx,dy,turn]=contactOffset(pattern,i/count,time,size,angle);
  stamp(i%2?trail:impact,x+dx,y+dy,size*(.36-(i%3)*.045),fade*.79,turn);
 }
}

export function paintCombatContact(stamp,{x,y,size,phase,art,heavy,finishing=false},time){
 const [shape,emblem,mote,accent]=contactThemes[art]??contactThemes.prism;
 const fade=(1-time)**1.52,expansion=smooth(time*2);
 const directed=shape==='pierce'||shape==='slice'||shape==='lash';
 if(!finishing){
  const core=shape==='wash'?'splash'+(1+Math.min(5,Math.floor(time*6))):emblem;
  stamp(core,x,y,size*(.62+expansion*.53),fade*.89,directed?phase:time*.35);
  const height=size*(directed?.32:.64+expansion*.67);
  stamp(accent,x,y,height,fade*.70,directed?phase:0,directed?size*(.88+expansion*1.26):height);
 }
 const count=heavy?8:5;
 for(let i=0;i<count;i++){
  const [dx,dy,turn]=contactOffset(shape,(i+.45)/count,time,size,phase);
  stamp(i%3===0?emblem:mote,x+dx,y+dy,size*(.16+(i%3)*.06)*(1-time*.32),fade*.82,turn+time*.65);
 }
}
