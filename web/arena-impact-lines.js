const clamp=n=>Math.max(0,Math.min(1,n));
const edges=new Set(['shatter','walls','trap','slice','embers']);
const rails=new Set(['pierce','lash','reset']);
const rings=new Set(['well','fold','abyss','rings','seal']);
const reticles=new Set(['pierce','trap','seal']);
const inks={wave:'#69e2ff',tide:'#69e2ff',magma:'#ff8655',meteor:'#ffb462',storm:'#8eabff',
 crystal:'#b8ebff',orb:'#a8ffb6',lunar:'#bfafff',blood:'#ff6b83',gear:'#d1e3ed',thorns:'#a4eb79'};

function stroke(ctx,color,width){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 ctx.strokeStyle='#efffff';ctx.lineWidth=Math.max(.75,width*.28);ctx.stroke();
}

export function paintArenaImpactLines(ctx,trace,phase){
 const {b,at,size,large,angle,scene,basic}=trace;
 const pattern=basic?.pattern||scene?.impact[0]||trace.art;
 const color=scene?.color||inks[trace.art]||'#a0cce2';
 ctx.save();
 ctx.translate(b.x,b.y);
 if(phase<at){
  const lead=clamp((phase/at-.58)/.42);
  if(large&&lead>0&&reticles.has(pattern)){
   const r=size*(.52+.43*(1-lead));
   ctx.rotate(angle);ctx.globalAlpha=lead*.69;
   ctx.beginPath();
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    ctx.moveTo(Math.cos(a-.22)*r,Math.sin(a-.22)*r);
    ctx.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);
    ctx.lineTo(Math.cos(a+.22)*r,Math.sin(a+.22)*r);
   }
   stroke(ctx,color,2.2);
  }
  ctx.restore();return;
 }
 const t=clamp((phase-at)/(1-at));
 ctx.globalAlpha=(large?.79:.57)*(1-t)**1.5;
 ctx.lineJoin='bevel';ctx.lineCap='round';
 const span=size*(large?.86:.64),r=span*(.2+Math.sqrt(t));
 ctx.save();ctx.rotate(angle);
 ctx.beginPath();
 const metal=pattern==='box'||trace.profile?.family==='gear';
 if(metal){
  for(let i=0;i<4;i++){
   const x=i%2?r:-r,y=i<2?r:-r,arm=r*.32;
   ctx.moveTo(x-Math.sign(x)*arm,y);ctx.lineTo(x,y);ctx.lineTo(x,y-Math.sign(y)*arm);
  }
 }else if(edges.has(pattern)){
  for(let i=0;i<7;i++){
   const a=(i-3)*.37,stretch=i%2?.76:1;
   ctx.moveTo(Math.cos(a)*r*.19,Math.sin(a)*r*.19);
   ctx.lineTo(Math.cos(a+.095)*r*.57,Math.sin(a+.095)*r*.57);
   ctx.lineTo(Math.cos(a-.08)*r*.65,Math.sin(a-.08)*r*.65);
   ctx.lineTo(Math.cos(a)*r*stretch,Math.sin(a)*r*stretch);
  }
 }else if(rails.has(pattern)||trace.art==='bullet'){
  for(let i=-1;i<=1;i++){
   const y=i*span*.13,tip=r*(i===0?1.32:.75);
   ctx.moveTo(-span*.56+r*.14,y);ctx.lineTo(tip,y*.72);
  }
 }else if(rings.has(pattern)){
  const radius=['well','fold','abyss'].includes(pattern)?span*(.18+.77*(1-t)):r;
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5+t*.45;
   ctx.moveTo(Math.cos(a)*radius,Math.sin(a)*radius*.66);
   ctx.ellipse(0,0,radius,radius*.66,0,a,a+.71);
  }
 }
 stroke(ctx,color,large?2.6:1.7);
 ctx.restore();
 if(trace.targets?.length){
  const reach=clamp(t/.44);
  ctx.beginPath();
  for(const p of trace.targets){
   const dx=p.x-b.x,dy=p.y-b.y;
   if(Math.hypot(dx,dy)<3)continue;
   ctx.moveTo(0,0);ctx.lineTo(dx*reach,dy*reach);
  }
  stroke(ctx,color,2.2);
 }
 ctx.restore();
}
