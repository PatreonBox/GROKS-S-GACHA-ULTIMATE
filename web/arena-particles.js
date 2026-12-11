// The UHD sheet is cropped to its first seven columns of 129px particles.
export const arenaParticleAtlas='/interface-art/arena/particles-uhd.webp';
const cell=129,columns=7,turn=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const tiles={broken:5,stamp:6,ring:7,diamond:8,glint:9,burst:10,flare:11,chips:12,fracture:13,needles:14,
 spark:15,turbine:16,arc:17,splitRing:18,spray:19,jet:20,spin:21,mist:25,hole:27,heat:28,shock:29,
 streaks:30,fan:31,vortex:32,crack:33,dust:34};
const families={
 gear:{core:['turbine','stamp','crack'],motes:['chips','broken','glint'],inks:['#aecef1','#ffd6a1'],motion:'metal'},
 water:{core:['jet','spray','splitRing'],motes:['spray','mist','diamond'],inks:['#5fdbff','#cbf6ff'],motion:'wash'},
 fire:{core:['heat','jet','burst'],motes:['glint','dust','needles'],inks:['#ff8042','#ffd47b'],motion:'rise'},
 electric:{core:['arc','spark','shock'],motes:['arc','needles','glint'],inks:['#a0b9ff','#e0faff'],motion:'jolt'},
 blade:{core:['streaks','crack','diamond'],motes:['glint','streaks','chips'],inks:['#d1e9f6','#ffe4ab'],motion:'cut'},
 ray:{core:['jet','streaks','flare'],motes:['diamond','glint','needles'],inks:['#93f373','#e5ffd1'],motion:'cut'},
 crystal:{core:['fracture','diamond','crack'],motes:['chips','diamond','glint'],inks:['#8bdfff','#effbff'],motion:'scatter'},
 void:{core:['hole','vortex','spin'],motes:['fan','dust','glint'],inks:['#a089dc','#e0b7fc'],motion:'draw'},
 wave:{core:['splitRing','ring','spin'],motes:['dust','glint','fan'],inks:['#8de9f0','#cefcf7'],motion:'spiral'},
 flourish:{core:['diamond','flare','burst'],motes:['diamond','glint','spray'],inks:['#f6d67a','#fff4c3'],motion:'scatter'},
 heal:{core:['flare','glint'],motes:['diamond','glint','spray'],inks:['#80e8a1','#e3ffd6'],motion:'rise'},
 ward:{core:['splitRing','ring','crack'],motes:['glint','chips','diamond'],inks:['#85e5e2','#d5fcff'],motion:'guard'}
};
const byArt={
 gear:'gear',saw:'gear',city:'gear',chalk:'gear',pixel:'gear',
 tide:'water',wave:'water',waterfall:'water',leviathan:'water',magma:'fire',meteor:'fire',fire:'fire',
 storm:'electric',zap:'electric',scythe:'blade',lunar:'blade',blood:'blade',thorns:'blade',
 bullet:'ray',comet:'ray',warmStreak:'ray',crystal:'crystal',prism:'crystal',shimmer:'crystal',
 abyss:'void',portal:'void',violetWard:'void',pulse:'wave',echo:'wave',eye:'wave',orb:'wave',
 halo:'flourish',plus:'heal',shield:'ward',redOrb:'ward'
};
const byPattern={box:'gear',walls:'gear',wash:'water',embers:'fire',lash:'electric',slice:'blade',
 pierce:'ray',shatter:'crystal',well:'void',fold:'void',rings:'wave',seal:'wave',bless:'flourish'};
const cache=new Map();
let atlas;
export function loadArenaParticles(){
 if(atlas)return;
 atlas=new Image();
 atlas.onerror=()=>{atlas=null};
 atlas.src=arenaParticleAtlas;
}

export function arenaParticleProfile(art,pattern,seed=0,kind){
 const family=kind==='heal'||kind==='ward'?kind:byArt[art]??byPattern[pattern]??'crystal';
 const {core,motes,inks,motion}=families[family];
 const nonce=seed>>>0;
 return {family,sprite:core[nonce%core.length],motes,inks,motion,nonce};
}

export function drawArenaParticle(ctx,name,ink,x,y,height,alpha,angle=0,width=height){
 if(!atlas?.naturalWidth||alpha<=0||height<=0||width<=0)return;
 const key=name+ink;
 let icon=cache.get(key);
 if(!icon){
  const index=tiles[name],left=index%columns*cell,top=Math.floor(index/columns)*cell;
  icon=document.createElement('canvas');icon.width=icon.height=cell;
  const brush=icon.getContext('2d');
  if(!brush)return;
  brush.drawImage(atlas,left,top,cell,cell,0,0,cell,cell);
  brush.globalCompositeOperation='multiply';
  brush.fillStyle=ink;brush.fillRect(0,0,cell,cell);
  brush.globalCompositeOperation='destination-in';
  brush.drawImage(atlas,left,top,cell,cell,0,0,cell,cell);
  cache.set(key,icon);
 }
 ctx.save();ctx.globalAlpha=clamp(alpha);ctx.translate(x,y);ctx.rotate(angle);
 ctx.drawImage(icon,-width/2,-height/2,width,height);ctx.restore();
}

function motionAt(motion,f,t,angle){
 const spread=.16+.98*t,side=f-.5,a=angle+f*turn,spin=a+t*2.7;
 switch(motion){
  case 'metal':{
   const notch=Math.floor(f*4)*Math.PI*.5+angle;
   const lead=spread*(.48+f*.41),n=(f*4%1-.5)*(.25+t*.44);
   return [Math.cos(notch)*lead-Math.sin(notch)*n,Math.sin(notch)*lead+Math.cos(notch)*n+t*t*.30,notch+t];
  }
  case 'wash':return [side*spread*2.9,-Math.sin(f*Math.PI)*(.29+.73*t)+t*t*.53,side*.72];
  case 'rise':return [side*spread*1.75,-(.20+f*.92)*t-Math.sin(f*Math.PI)*.28,a+t*.9];
  case 'cut':{
   const lead=(f-.29)*spread*2.3,r=(f%(.23)-.115)*(.9+t*.78);
   return [Math.cos(angle)*lead-Math.sin(angle)*r,Math.sin(angle)*lead+Math.cos(angle)*r,angle];
  }
  case 'jolt':return [side*spread*2.35,(f%(.26)-.13)*spread*3.9,a+f*.7];
  case 'draw':return [Math.cos(spin)*(1-t)*.9,Math.sin(spin)*(1-t)*.72,spin];
  case 'spiral':return [Math.cos(spin)*spread*.9,Math.sin(spin)*spread*.74,spin];
  case 'guard':return [Math.cos(angle+Math.PI+side*2.7)*spread,Math.sin(angle+Math.PI+side*2.7)*spread,angle+side];
  default:return [Math.cos(a)*spread*(.67+f*.3),Math.sin(a)*spread*.9+t*t*.24,a];
 }
}

export function paintArenaBurst(stamp,{profile,x,y,size,angle=0,heavy=false,fragmentsOnly=false},q){
 const {sprite,motes,inks,motion,nonce}=profile;
 const t=1-(1-q)**2,fade=(1-q)**1.42;
 const long=motion==='cut'||motion==='wash';
 const [ink,highlight]=inks;
 const spread=(nonce%11)/11*.091;
 if(!fragmentsOnly){
  const scale=motion==='draw'?1.15-t*.66:.63+t*.80;
  const height=size*scale*(long?.66:1);
  stamp(sprite,ink,x,y,height,fade*.74,long?angle:spread*3+t*.39,long?size*scale*1.30:height);
  if(q<.27)stamp('glint',highlight,x,y,size*(.64+q),(.27-q)*2.8,angle);
 }
 const count=heavy?10:6;
 for(let i=0;i<count;i++){
  const f=((i+.45)/count+spread)%1,spinAngle=motion==='metal'?angle+spread*8:angle;
  const [dx,dy,spin]=motionAt(motion,f,t,spinAngle);
  const part=motes[(i+nonce)%motes.length];
  const scale=size*(.15+(i%4)*.036)*(1-q*.43);
  stamp(part,i%3===0?highlight:ink,x+dx*size,y+dy*size,scale,
   fade*(.49+i%3*.15),spin,motion==='cut'?scale*1.75:scale);
 }
}

export function paintArenaGather(stamp,{x,y,size,profile,heavy},q){
 const {sprite,motes,inks,motion,nonce}=profile;
 const fade=Math.sin(q*Math.PI),r=size*(1-q*.66),count=heavy?6:4;
 if(motion==='guard')stamp(sprite,inks[0],x,y,size*(.72+q*.39),fade*.64,q*.16);
 for(let i=0;i<count;i++){
  const f=(i+.5)/count,angle=f*turn+q*(motion==='draw'?2.7:.7)+(nonce%8)*.21;
  const spread=motion==='metal'?.67+Math.abs(f-.5)*.38:.82;
  stamp(motes[(i+nonce)%motes.length],inks[i%2],x+Math.cos(angle)*r*spread,y+Math.sin(angle)*r*.65,
   size*(.18+(i%3)*.065),fade*.82,angle+q);
 }
}

export function paintArenaWake(stamp,{a,b,angle,size,profile,at,large},phase){
 if(phase<=0||phase>=at)return;
 const t=clamp(phase/at),ease=t*t*(3-2*t),dx=b.x-a.x,dy=b.y-a.y;
 if(Math.hypot(dx,dy)<12)return;
 const {motes,inks,motion,nonce}=profile;
 const count=large?5:3,fade=Math.min(1,t*6)*(1-t*.7);
 for(let i=0;i<count;i++){
  const f=ease-i*.058;
  if(f<=0)break;
  const drift=(i%2?1:-1)*size*(i*.10)*(motion==='wash'||motion==='draw'?1.6:1);
  const x=a.x+dx*f-Math.sin(angle)*drift,y=a.y+dy*f+Math.cos(angle)*drift;
  const width=size*(.32-i*.035);
  stamp(motes[(i+nonce)%motes.length],inks[i%2],x,y,width,fade*(.69-i*.08),angle+i*.28,width*(motion==='cut'?1.8:1));
 }
}
