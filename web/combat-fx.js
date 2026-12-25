import {routines} from './arena-defaults.js';
import {ashEdge,burnStart,burnEnd} from './card-motion.js';
import {lowDetail,ultraPerformance} from './render-quality.js';
import {paintRoutine} from './arena-patterns.js';
import {prepareChoreography,castPalette,paintChoreography} from './arena-choreography.js';
import {arenaAtlas,arenaSprite,motifAtlas,motifSprite,spriteCell,signatureAtlas,signatureSprite,signatureCell,ultimateAtlas,ultimateSprite,propAtlas,propSprite,propCell} from './arena-sprites.js';
import {attackFinish,paintAttackFinish,prepareAttackParticles} from './attack-particles.js';
import {schoolArt} from './combat-arts.js';
import {paintBasicContact,paintCombatContact,paintDemonCast,paintRankedBasic} from './demon-cast.js';
import {arenaAttackScene} from './arena-move-catalog.js';
import {arenaUltimateFor} from './arena-ultimates.js';
import {paintUltimateCast} from './ultimate-sprites.js';
import {rankedBasicArt} from './ranked-basic-art.js';
import {fallbackArenaArt} from './arena-fallback-art.js';
import {bloopId,bloopJaws,paintBloopBreach,paintSonarPing,paintWaterFront} from './bloop-breach.js';
import {isRatchetBreach,paintRatchetBreach,paintRatchetContact} from './ratchet-breach.js';
import {paintLightFlyby,paintLimboShuffle,paintTidalAttack} from './arena-flybys.js';
import {paintArenaImpactLines} from './arena-impact-lines.js';
import {arenaParticleProfile,drawArenaParticle,loadArenaParticles,paintArenaBurst,paintArenaGather,paintArenaWake} from './arena-particles.js';

export const combatTraceContact=.62;
const progress=n=>Math.max(0,Math.min(1,n));
const ease=n=>n*n*(3-2*n);
const signatureSprites={
 tidal:'tide',railshot:'zap',execute:'blood',
 leviathan:'tide',infernoBreath:'magma',obsidianChomp:'thorns',bloodWard:'redOrb',courtroomChalk:'pixel',
 firewall:'magma',domain:'violetWard',artemis:'lunar',city:'gear',acu:'saw',amethyst:'crystal',
 orbit:'orb',null:'abyss',paracosm:'portal',syringe:'eye',mirror:'shimmer',bladeArc:'scythe',
 coilwell:'pulse',spectralKeel:'shimmer',waterfall:'tide',secondSun:'meteor',scrapTurbine:'gear',
 keyCascade:'key',gateRelay:'portal',shockGrid:'zap',spikeQuake:'thorns',crossfire:'warmStreak',
 prismBloom:'prism',rampart:'shield',starfall:'meteor',packetDrop:'pixel'
};
const spinning=new Set(['saw','gear','magma','scythe','blood','lunar','pixel']);
const bolts=new Set(['storm','zap','warmStreak']);
const support=new Set(['shield','violetWard','halo','redOrb']);
const directed=new Set(['wave','tide','bullet','comet','meteor','shimmer']);
const flightSprites={wave:'shoreCrest',abyss:'violetArrow',pulse:'switchOn',orb:'greenGate',eye:'schafEye',
 portal:'arch',echo:'note',gear:'gearFrame',magma:'emberComet',crystal:'iceShard',thorns:'spike',halo:'haloStar'};
let atlas,rankedAtlas,heroAtlas,motifs,jaws,props;

function preload(source,clear){
 const image=new Image();
 image.decoding='async';
 image.onerror=clear;
 image.src=source;
 image.decode?.().catch(()=>{});
 return image;
}

export function prepareArenaSprites(){
 loadArenaParticles();prepareAttackParticles();prepareChoreography();
 atlas??=preload(arenaAtlas,()=>{atlas=null});
 rankedAtlas??=preload(signatureAtlas,()=>{rankedAtlas=null});
 heroAtlas??=preload(ultimateAtlas,()=>{heroAtlas=null});
 motifs??=preload(motifAtlas,()=>{motifs=null});
 jaws??=preload(bloopJaws,()=>{jaws=null});
 props??=preload(propAtlas,()=>{props=null});
}

function stamp(ctx,name,x,y,height,opacity=1,angle=0,width=height){
 if(name==='gear')name='gearFrame';
 const prop=propSprite(name),motif=!prop&&motifSprite(name),hero=!prop&&!motif&&ultimateSprite(name);
 const ranked=!prop&&!motif&&!hero&&signatureSprite(name);
 const image=prop?props:motif?motifs:hero?heroAtlas:ranked?rankedAtlas:atlas,cell=prop?propCell:ranked?signatureCell:spriteCell;
 if(!image?.naturalWidth||opacity<=0)return;
 const [col,row]=prop||motif||hero||ranked||arenaSprite(name);
 ctx.save();
 ctx.globalAlpha*=progress(opacity);
 ctx.translate(x,y);ctx.rotate(angle);
 ctx.drawImage(image,col*cell,row*cell,cell,cell,-width/2,-height/2,width,height);
 ctx.restore();
}

function paintFlight(ctx,cast,q){
 const {a,b,art,at,size,large}=cast;
 const lead=large?.18:0;
 const t=ease(progress((q-lead)/(at-lead)));
 const fade=progress((q-lead)*13)*progress((1-q)/(1-at));
 if(fade<=0)return;
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
 const x=a.x+dx*t,y=a.y+dy*t;
 if(len<5||support.has(art)){
  stamp(ctx,art,x,y,size*(.72+.56*t),fade*.86,q*.38);
  return;
 }
 if(bolts.has(art)){
  // The thin trail and its leading edge are both taken from the game's spider dash.
  const streak=art==='warmStreak'?art:'zap';
  stamp(ctx,streak,(a.x+x)/2,(a.y+y)/2,size*2.5,fade*.90,angle,len*t*1.08);
  stamp(ctx,'arrow',x,y,size*.56,fade,angle);
  return;
 }
 const tile=flightSprites[art]||art;
 const turns=spinning.has(art)?q*8:directed.has(art)?angle:0;
 stamp(ctx,tile,x,y,size,fade,turns);
 if(large)for(const point of cast.targets){
  const reach=Math.min(1,t*1.1);
  stamp(ctx,tile,a.x+(point.x-a.x)*reach,a.y+(point.y-a.y)*reach,size*.55,fade*.65,turns);
 }
}

function paintCharge(ctx,particle,charge,q){
 const {x,y,size,art,basic}=charge,fade=Math.sin(q*Math.PI),ward=support.has(art);
 if(basic||ward)stamp(ctx,basic?.projectile||art,x,y,size*(ward?.66:.53),fade*.70);
 paintArenaGather(particle,charge,q);
}

function paintImpact(ctx,stamp,particle,hit,q){
 const {x,y,size,kind,phase,hero,basic}=hit;
 const spread=1-(1-q)**2,fade=1-q;
 if(hit.ratchet)paintRatchetContact(ctx,hit,size,phase,q);
 else if(hit.bloop&&kind==='damage'){
  paintWaterFront(ctx,x,y,size*(.59+spread*.62),fade*.78,phase);
  stamp('waterRibbon',x,y,size*.52,fade*.76,phase,size*(.96+spread*.44));
 }else if(kind==='damage'){
  if(basic)paintBasicContact(stamp,hit,q);
  else if(hero)stamp(hero.impact,x,y,size*(.73+spread*.51),fade*.72,phase);
  else paintCombatContact(stamp,hit,q);
 }else if(kind==='ward')stamp('shield',x,y,size*(.60+spread*.26),fade*.85,phase*.16);
 else stamp('plus',x,y-q*size*.32,size*(.49+.24*spread),fade*.88);
 paintArenaBurst(particle,{...hit,angle:phase,fragmentsOnly:kind!=='damage'||Boolean(hero)||hit.bloop||hit.ratchet},q);
}

// Seed flakes once at impact. Each flake lifts off its own point on the moving edge.
function ashFlakes(event,full){
 const count=(ultraPerformance()?14:lowDetail()?36:78)*(full?1:.5);
 let seed=(event.index+1||1)*173;
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return Array.from({length:count},(_,i)=>{
  const u=next(),start=full?burnStart+(.1+next()*.78)*(burnEnd-burnStart):.1+next()*.39;
  return {u,start,v:full?ashEdge(u,start):.28+next()*.48,life:Math.min(.99-start,.22+next()*.26),
   drift:(next()-.5)*.5,rise:.16+next()*.43,spin:(next()-.5)*12,width:.017+next()**2*.055,spark:i%6===0};
 });
}
function paintAsh(ctx,hit,q){
 const {x,y,w,h,flakes,mode}=hit;
 ctx.save();
 ctx.translate(x-w/2,y-h/2);
 if(mode==='ashes'&&q>=burnStart&&q<=burnEnd){
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  ctx.beginPath();
  for(let i=0;i<=16;i++){
   const u=i/16,v=h*ashEdge(u,q);
   if(i)ctx.lineTo(u*w,v);else ctx.moveTo(0,v);
  }
  ctx.lineJoin='round';
  for(const [color,line] of [['#ff430635',.1],['#ff5414bb',.039],['#ffda73',.013]]){
   ctx.lineWidth=Math.max(1,w*line);ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.restore();
 }
 for(const f of flakes){
  const t=(q-f.start)/f.life;
  if(t<0||t>=1)continue;
  const size=Math.max(1.8,w*f.width)*(1-t*t);
  ctx.save();
  ctx.translate(w*(f.u+f.drift*t+.037*Math.sin(t*f.spin)),h*(f.v-f.rise*t+.09*t*t));
  ctx.rotate(f.spin*(.2+t));
  ctx.globalAlpha=progress((1-t)*3);
  ctx.fillStyle=f.spark&&t<.6?'#ff943a':'#040305';
  ctx.fillRect(-size*.5,-size*.5,size,size*.82);
  if(!f.spark&&t<.48){
   ctx.fillStyle='#d45827';ctx.fillRect(-size*.5,size*.3,size*.8,Math.max(.6,size*.13));
  }
  ctx.restore();
 }
 ctx.restore();
}
function paintDefeat(ctx,particle,hit,q){
 const {x,y,focus,size,mode}=hit;
 const fade=1-q,eased=ease(q);
 if(mode==='soaked'){
  stamp(ctx,'splash'+(1+Math.min(5,Math.floor(q*6))),x,y-size*.18,size*1.3,fade);
  stamp(ctx,'waterRibbon',x,y+size*(.22+q*.56),size*.86,fade*.78,0,size*1.4);
  return;
 }
 if(mode==='burned'||mode==='ashes'){
  if(q<.32)stamp(ctx,'ember'+(1+Math.floor(q*9)),x,y-size*q*.6,size*.72,1-q/.32);
  paintAsh(ctx,hit,q);
  return;
 }
 if(mode==='void'){
  const shrink=1-eased*.83;
  stamp(ctx,'magicSpiral',focus.x,focus.y,size*1.2*shrink,Math.sin(Math.PI*q),q*5);
  stamp(ctx,'violetRing',focus.x,focus.y,size*1.7*shrink,fade,q*4);
  return;
 }
 if(mode==='swallowed'){
  stamp(ctx,'deepFoam',x+(focus.x-x)*eased,y+(focus.y-y)*eased,size*1.12,fade,-q*.4);
  return;
 }
 paintArenaBurst(particle,{...hit,angle:hit.phase,fragmentsOnly:true},q);
}

export function combatEffects(field,{lane=false}={}){
 prepareArenaSprites();
 const canvas=document.createElement('canvas');
 canvas.className='combat-fx combat-sprites';
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const paintSprite=stamp.bind(null,ctx);
 const particle=drawArenaParticle.bind(null,ctx);
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 field.append(canvas);
 let traces=[],charges=[],impacts=[],finishes=[],frame=0,sizeDirty=true,width=0,height=0,ratio=0,castCount=0;
 const sizeObserver=new ResizeObserver(()=>{sizeDirty=true});
 sizeObserver.observe(field);
 function resize(){
  sizeDirty=false;
  const rect=field.getBoundingClientRect();
  const sharperScale=Math.sqrt(1_800_000/Math.max(1,rect.width*rect.height));
  const dpr=Math.min(2,devicePixelRatio||1,Math.max(1,sharperScale));
  if(width===rect.width&&height===rect.height&&ratio===dpr)return;
  width=rect.width;height=rect.height;ratio=dpr;
  canvas.width=Math.max(1,Math.ceil(width*dpr));canvas.height=Math.max(1,Math.ceil(height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function paintSpotlight(item,q){
  if(lane)return;
  const {a,b,at,scene}=item;
  if(!item.spotlight){
   const x=(a.x+b.x)/2,y=(a.y+b.y)/2,radius=Math.max(width*.55,height*.57,100);
   const ink=ctx.createRadialGradient(x,y,0,x,y,radius);
   ink.addColorStop(0,scene.color+'10');ink.addColorStop(.52,'#07071468');ink.addColorStop(1,'#030410d9');
   item.spotlight=ink;
  }
  ctx.fillStyle=item.spotlight;
  ctx.globalAlpha=ease(progress(q*6))*(1-ease(progress((q-at)/(1-at))));
  ctx.fillRect(0,0,width,height);ctx.globalAlpha=1;
 }
 function loop(now){
  if(sizeDirty)resize();
  ctx.clearRect(0,0,width,height);
  traces=traces.filter(item=>now<item.start+item.ms);
  charges=charges.filter(item=>now<item.start+item.ms);
  impacts=impacts.filter(item=>now<item.start+item.ms);
  finishes=finishes.filter(item=>now<item.start+item.ms);
  for(const item of charges)paintCharge(ctx,particle,item,progress((now-item.start)/item.ms));
  for(const item of traces){
   const phase=progress((now-item.start)/item.ms);
   if(item.routine){
    paintRoutine(ctx,paintSprite,item,phase);
    continue;
   }
   ctx.save();ctx.globalAlpha=progress((1-phase)*6);
   if(!motion?.matches)paintChoreography(ctx,paintSprite,item,phase);
   if(item.ratchet)paintRatchetBreach(ctx,item,phase);
   else if(item.level===86407629&&props?.naturalWidth)paintTidalAttack(ctx,paintSprite,item,phase);
   else if(item.level===5098465&&props?.naturalWidth)paintLightFlyby(ctx,paintSprite,item,phase);
   else if(item.large&&item.level===86084399&&props?.naturalWidth)paintLimboShuffle(ctx,paintSprite,item,phase);
   else if(item.bloop&&item.large&&item.scene&&item.slot!=='pulse'&&jaws?.naturalWidth){
    paintSpotlight(item,phase);
    paintBloopBreach(ctx,paintSprite,jaws,item,phase,width,height);
   }else if(item.bloop)paintSonarPing(ctx,paintSprite,item,phase);
   else if(item.basic)paintRankedBasic(paintSprite,item,phase);
   else if(item.large&&item.ultimate&&heroAtlas?.naturalWidth){
    paintSpotlight(item,phase);
    paintUltimateCast(paintSprite,item,phase);
   }else{
    if(item.scene&&(item.scene.generated||rankedAtlas?.naturalWidth)){
     if(item.large&&item.scene.grand)paintSpotlight(item,phase);
     paintDemonCast(paintSprite,item,phase);
    }
    else paintFlight(ctx,item,phase);
   }
   ctx.restore();
   if(!motion?.matches){
    const showcase=item.ratchet||item.bloop||item.level===86407629||item.level===5098465||item.level===86084399;
    if(!showcase)paintArenaWake(particle,item,phase);
    if(item.contactFx&&phase>=item.at){
     const point=item.scene.impact[0]==='bless'?item.a:item.b;
     paintArenaBurst(particle,{...point,size:item.size,profile:item.profile,angle:item.angle,heavy:true,
      fragmentsOnly:showcase||Boolean(item.ultimate)},(phase-item.at)/(1-item.at));
    }
    if(!item.bloop&&!item.ratchet)paintArenaImpactLines(ctx,item,phase);
   }
  }
  for(const item of impacts){
   const q=progress((now-item.start)/item.ms);
   if(item.mode)paintDefeat(ctx,particle,item,q);else paintImpact(ctx,paintSprite,particle,item,q);
  }
  if(!motion?.matches)for(const item of finishes)paintAttackFinish(ctx,item,(now-item.start)/item.ms);
  frame=traces.length||charges.length||impacts.length||finishes.length?requestAnimationFrame(loop):0;
 }
 function enqueue(queue,item){
  // Preserve in-flight attacks under load and reserve the last slots for specials.
  if(queue.length>=(item.large||item.heavy?16:12))return;
  const start=performance.now();
  queue.push({...item,start});
  if(queue===traces&&!item.routine&&!motion?.matches&&finishes.length<20){
   const {scene,level,art,angle,profile,large:heavy}=item;
   const point=scene?.impact?.[0]==='bless'?item.a:item.b;
   finishes.push({...point,angle,heavy,size:Math.min(lane?80:110,item.size),
    ink:scene?.color||profile.inks[0],finish:attackFinish(level,art),
    start:start+item.at*item.ms,ms:heavy?600:435});
  }
  if(!frame)frame=requestAnimationFrame(loop);
 }
 const isBloop=event=>event.arenaScene===bloopId||event.sourceCard===bloopId;
 const artFor=event=>isRatchetBreach(event)?'gear':isBloop(event)?'wave':event.art||schoolArt[event.school]||'shield';
 function fallback(event,art){
  if(event.cinematic||event.visual||isBloop(event)||isRatchetBreach(event)||arenaAttackScene(event.arenaScene,event.moveSlot))return null;
  const slot=event.ultimate?'ultimate':event.signature?'pulse':'strike';
  return fallbackArenaArt(event.sourceCard??event.arenaScene,art,slot);
 }
 const basicFor=(event,art)=>event.kind!=='follow'&&!event.signature?
  rankedBasicArt.get(event.arenaScene)||fallback(event,art):null;
 function signatureScene(event,art){
  const scene=arenaAttackScene(event.arenaScene,event.moveSlot),move=scene?null:fallback(event,art);
  return scene||(move?{art,generated:true,windup:move.windup,flight:move.flight,impact:move.impactScene}:null);
 }
 const profile=(event,art,pattern,kind)=>arenaParticleProfile(art,pattern,
  (event.seed||0)^Math.imul(event.arenaScene||0,0x85ebca6b)^Math.imul(++castCount,0x9e3779b9),kind);
 function charge(point,event,cardWidth,ms){
  if(ms<=0||routines.has(event.routine)||isRatchetBreach(event)||isBloop(event))return;
  const art=artFor(event),basic=basicFor(event,art);
  enqueue(charges,{...point,art,ms,size:Math.max(32,Math.min(62,cardWidth*.53)),heavy:event.signature,basic,
   profile:profile(event,art,basic?.pattern)});
 }
 function launch(a,b,event,ms){
  const size=Math.max(24,Math.min(51,(field.clientWidth||480)*.067));
  const routine=routines.get(event.routine);
  if(routine)return enqueue(traces,{a,b,routine,ms,at:combatTraceContact,size,follow:event.kind==='follow'});
  const scene=arenaAttackScene(event.arenaScene,event.moveSlot),angle=Math.atan2(b.y-a.y,b.x-a.x);
  const art=artFor(event);
  const basic=basicFor(event,art);
  enqueue(traces,{a,b,art,look:castPalette(event),ms,at:combatTraceContact,size:basic?size*1.20:size,targets:[],scene,angle,basic,
   level:event.arenaScene??event.sourceCard,bloop:isBloop(event),ratchet:isRatchetBreach(event),profile:profile(event,art,basic?.pattern??scene?.impact[0])});
 }
 function cast(a,b,event,{duration,at},cardWidth,targets=[]){
  const routine=routines.get(event.routine);
  if(routine)return enqueue(traces,{a,b,routine,ms:duration,at,targets,large:true,finish:!!event.ultimate,
   size:Math.max(39,Math.min(104,cardWidth*(event.ultimate?.89:.72)))});
  const art=signatureSprites[event.visual]||signatureSprites[event.cinematic]||artFor(event);
  const scene=signatureScene(event,art),angle=Math.atan2(b.y-a.y,b.x-a.x);
  const ultimate=arenaUltimateFor(event);
  if(!scene)charge(a,{...event,art,signature:true},cardWidth,duration*.50);
  const bloop=isBloop(event),ratchet=isRatchetBreach(event);
  const size=ultimate||bloop||scene?.grand?Math.max(62,Math.min(157,cardWidth*1.04)):
   scene?Math.max(42,Math.min(118,cardWidth*.81)):Math.max(43,Math.min(108,cardWidth*.76));
  enqueue(traces,{a,b,art,look:castPalette(event),ms:duration,at,size,targets,large:true,scene,angle,ultimate,bloop,ratchet,level:event.arenaScene??event.sourceCard,slot:event.moveSlot,
   contactFx:!ratchet&&Boolean(scene&&scene.impact[0]!=='bless'),profile:profile(event,bloop?'wave':scene?.art??art,scene?.impact[0])});
 }
 function impact(point,event,cardWidth,origin,maxHp){
  const kind=event.kind==='knockout'||event.kind==='injury'?'knockout':event.kind==='heal'?'heal':
   event.kind==='shield'||event.kind==='guard'||(!event.amount&&event.absorbed)?'ward':'damage';
  if(kind==='damage'&&routines.has(event.routine))return;
  const art=artFor(event),scene=event.signature?signatureScene(event,art):null;
  if(scene&&event.kind!=='follow'&&kind==='damage'&&scene.impact[0]!=='bless')return;
  const heavy=Boolean(event.signature||event.crit||event.riposte||event.kind==='execute'||kind==='knockout'||
   maxHp&&event.amount/maxHp>=.35);
  const size=Math.max(35,Math.min(100,cardWidth*.72))*(heavy?1.25:1);
  const phase=origin?Math.atan2(point.y-origin.y,point.x-origin.x):0;
  if(kind==='knockout'){
   const mode=event.defeat||'flip';
   if(mode==='ashes'||mode==='burned'){
    return enqueue(impacts,{...point,mode,size,heavy,ms:event.duration||740,
     w:event.screenWidth||cardWidth,h:event.screenHeight||cardWidth*1.4,flakes:ashFlakes(event,mode==='ashes')});
   }
   enqueue(impacts,{...point,size,mode,phase,heavy,art,profile:profile(event,art),
    focus:mode==='swallowed'?(origin??point):point,ms:mode==='flip'?355:660});
   return;
  }
  const hero=kind==='damage'&&heroAtlas?.naturalWidth&&arenaUltimateFor(event);
  const basic=kind==='damage'&&(basicFor(event,art)||fallback(event,art));
  enqueue(impacts,{...point,size,kind,heavy,phase,hero,basic,art,bloop:isBloop(event),ratchet:isRatchetBreach(event),
   profile:profile(event,art,basic?.pattern??scene?.impact[0],kind),ms:heavy?465:390});
 }
 // Called only by the moving Army camera. A projectile and its impact
 // share points, so move each coordinate once, including lingering debris.
 function shift(dx){
  if(!dx)return;
  const points=new Set([...charges,...impacts,...finishes]);
  for(const trace of traces){points.add(trace.a);points.add(trace.b)}
  for(const hit of impacts)if(hit.focus)points.add(hit.focus);
  for(const p of points)p.x+=dx;
 }
 return {launch,cast,charge,impact,shift,stop(){
  cancelAnimationFrame(frame);sizeObserver.disconnect();canvas.remove();
 }};
}
