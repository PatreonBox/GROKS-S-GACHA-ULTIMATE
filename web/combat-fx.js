import {arenaAtlas,arenaSprite,spriteCell} from './arena-sprites.js';
import {schoolArt} from './combat-arts.js';

export const combatTraceContact=.62;
const turn=2*Math.PI;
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
let atlas;

export function prepareArenaSprites(){
 if(atlas)return;
 const image=new Image();
 image.decoding='async';
 image.onerror=()=>{if(atlas===image)atlas=null};
 image.src=arenaAtlas;
 atlas=image;
 image.decode?.().catch(()=>{});
}

function stamp(ctx,name,x,y,height,opacity=1,angle=0,width=height){
 if(!atlas?.naturalWidth||opacity<=0)return;
 const [col,row]=arenaSprite(name);
 ctx.save();
 ctx.globalAlpha=progress(opacity);
 ctx.translate(x,y);ctx.rotate(angle);
 ctx.drawImage(atlas,col*spriteCell,row*spriteCell,spriteCell,spriteCell,-width/2,-height/2,width,height);
 ctx.restore();
}

function paintFlight(ctx,cast,q){
 const {a,b,art,at,size,large}=cast;
 const lead=large?.18:0;
 const t=ease(progress((q-lead)/(at-lead)));
 const fade=progress((q-lead)*13)*progress((1-q)/(1-at));
 if(fade<=0)return;
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
 const mote=art==='magma'||art==='meteor'||art==='warmStreak'?'goldChip':'chip';
 const x=a.x+dx*t,y=a.y+dy*t;
 if(len<5||support.has(art)){
  stamp(ctx,art,x,y,size*(.72+.56*t),fade*.86,q*.38);
  return;
 }
 if(bolts.has(art)){
  // The thin trail and its leading edge are both taken from the game's spider dash.
  const streak=art==='warmStreak'?art:'zap';
  stamp(ctx,streak,(a.x+x)/2,(a.y+y)/2,size*2.5,fade*.90,angle,len*t*1.08);
  stamp(ctx,art==='storm'?'orb':'arrow',x,y,size*.64,fade,angle);
  return;
 }
 const tile=art==='wave'?'speed':art;
 const turns=spinning.has(art)?q*8:directed.has(art)?angle:0;
 const trailing=large?4:2;
 for(let i=trailing;i>0;i--){
  const tail=Math.max(0,t-i*.082),opacity=fade*(1-i/(trailing+1))*.67;
  const echo=art==='wave'||art==='tide'||art==='key'||art==='portal'?tile:mote;
  stamp(ctx,echo,a.x+dx*tail,a.y+dy*tail,size*(echo===tile?.70:.24),opacity,echo===tile?turns:i*.6+q*2);
 }
 stamp(ctx,tile,x,y,size,fade,turns);
 if(large)for(const point of cast.targets){
  const reach=Math.min(1,t*1.1);
  stamp(ctx,tile,a.x+(point.x-a.x)*reach,a.y+(point.y-a.y)*reach,size*.55,fade*.65,turns);
 }
}

function paintCharge(ctx,charge,q){
 const {x,y,size,heavy,art}=charge,fade=Math.sin(q*Math.PI);
 const ward=support.has(art),distance=size*(.52-q*.28);
 stamp(ctx,ward?art:'ring',x,y,size*(1.02-q*.38),fade*(ward?.9:.65));
 if(ward)return;
 const count=heavy?4:2;
 for(let i=0;i<count;i++){
  const angle=q*3+i*turn/count;
  stamp(ctx,heavy?'pixel':'chip',x+Math.cos(angle)*distance,y+Math.sin(angle)*distance,size*.21,fade,angle);
 }
}

function paintImpact(ctx,hit,q){
 const {x,y,size,kind,heavy,phase}=hit;
 const spread=1-(1-q)**2,fade=1-q;
 if(kind==='heal'||kind==='ward'){
  stamp(ctx,kind==='heal'?'plus':'shield',x,y-(kind==='heal'?q*size*.30:0),size*(.62+.52*spread),fade*.9);
 }else{
  const frame=1+Math.min(8,Math.floor(q*9));
  stamp(ctx,'burst'+frame,x,y,size*(kind==='knockout'?1.54:1.18),Math.min(1,fade*2.3));
 }
 const count=kind==='heal'?3:heavy?7:4;
 for(let i=0;i<count;i++){
  const angle=phase+i*turn/count;
  const distance=size*(.17+spread*(.42+.10*(i%3)));
  const name=kind==='heal'?'plus':kind==='knockout'?'goldChip':'chip';
  stamp(ctx,name,x+Math.cos(angle)*distance,y+Math.sin(angle)*distance*.77,size*(.19-i%2*.04),fade,angle+q*2.6);
 }
}

export function combatEffects(field){
 prepareArenaSprites();
 const canvas=document.createElement('canvas');
 canvas.className='combat-fx combat-sprites';
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 field.append(canvas);
 let traces=[],charges=[],impacts=[],frame=0,sizeDirty=true,width=0,height=0,ratio=0;
 const sizeObserver=new ResizeObserver(()=>{sizeDirty=true});
 sizeObserver.observe(field);
 function resize(){
  sizeDirty=false;
  const rect=field.getBoundingClientRect();
  const dpr=Math.min(1.45,devicePixelRatio||1,Math.sqrt(440_000/Math.max(1,rect.width*rect.height)));
  if(width===rect.width&&height===rect.height&&ratio===dpr)return;
  width=rect.width;height=rect.height;ratio=dpr;
  canvas.width=Math.max(1,Math.ceil(width*dpr));canvas.height=Math.max(1,Math.ceil(height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function loop(now){
  if(sizeDirty)resize();
  ctx.clearRect(0,0,width,height);
  traces=traces.filter(item=>now<item.start+item.ms);
  charges=charges.filter(item=>now<item.start+item.ms);
  impacts=impacts.filter(item=>now<item.start+item.ms);
  for(const item of charges)paintCharge(ctx,item,progress((now-item.start)/item.ms));
  for(const item of traces)paintFlight(ctx,item,progress((now-item.start)/item.ms));
  for(const item of impacts)paintImpact(ctx,item,progress((now-item.start)/item.ms));
  frame=traces.length||charges.length||impacts.length?requestAnimationFrame(loop):0;
 }
 function enqueue(queue,item){
  if(queue.length>=8)queue.shift();
  queue.push({...item,start:performance.now()});
  if(!frame)frame=requestAnimationFrame(loop);
 }
 const artFor=event=>event.art||schoolArt[event.school]||'shield';
 function charge(point,event,cardWidth,ms){
  if(ms<=0)return;
  enqueue(charges,{...point,art:artFor(event),ms,size:Math.max(32,Math.min(62,cardWidth*.53)),heavy:event.signature});
 }
 function launch(a,b,event,ms){
  const size=Math.max(24,Math.min(51,(field.clientWidth||480)*.067));
  enqueue(traces,{a,b,art:artFor(event),ms,at:combatTraceContact,size,targets:[]});
 }
 function cast(a,b,event,{duration,at},cardWidth,targets=[]){
  const art=signatureSprites[event.visual]||signatureSprites[event.cinematic]||artFor(event);
  charge(a,{art,signature:true},cardWidth,duration*.50);
  enqueue(traces,{a,b,art,ms:duration,at,size:Math.max(43,Math.min(108,cardWidth*.76)),targets,large:true});
 }
 function impact(point,event,cardWidth,origin,maxHp){
  const kind=event.kind==='knockout'||event.kind==='injury'?'knockout':event.kind==='heal'?'heal':
   event.kind==='shield'||event.kind==='guard'||(!event.amount&&event.absorbed)?'ward':'damage';
  const heavy=Boolean(event.signature||event.crit||event.riposte||event.kind==='execute'||kind==='knockout'||
   maxHp&&event.amount/maxHp>=.35);
  const size=Math.max(35,Math.min(100,cardWidth*.72))*(heavy?1.25:1);
  const phase=origin?Math.atan2(point.y-origin.y,point.x-origin.x):0;
  enqueue(impacts,{...point,size,kind,heavy,phase,ms:kind==='knockout'?580:heavy?465:350});
 }
 return {launch,cast,charge,impact,stop(){
  cancelAnimationFrame(frame);sizeObserver.disconnect();canvas.remove();
 }};
}
