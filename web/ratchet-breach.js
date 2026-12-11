const clamp=value=>Math.max(0,Math.min(1,value));
export const isRatchetBreach=event=>event.visual==='ratchetBreach'||/\bRatchet Breach$/i.test(event.name||'');

function piston(ctx,x,y,length,height,flipped){
 ctx.save();ctx.translate(x,y);if(flipped)ctx.scale(1,-1);
 ctx.fillStyle='#152e42';ctx.strokeStyle='#addef1';ctx.lineWidth=Math.max(1,height*.075);
 ctx.beginPath();ctx.moveTo(-length*.5,-height*.5);ctx.lineTo(length*.5,-height*.5);
 ctx.lineTo(length*.5,height*.23);ctx.lineTo(length*.32,height*.5);
 ctx.lineTo(-length*.29,height*.5);ctx.lineTo(-length*.5,height*.24);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#63e8f6';
 for(let bolt=-1;bolt<=1;bolt++)ctx.fillRect(length*(bolt*.28-.034),-height*.22,length*.068,height*.25);
 ctx.restore();
}

export function paintRatchetBreach(ctx,{a,b,at,size,angle,targets},phase){
 const advance=clamp((phase-.06)/(at-.06)),travel=advance*advance*(3-2*advance);
 const fade=clamp((phase-.055)*9)*clamp((1-phase)/(1-at));
 if(fade<=0)return;
 const x=a.x+(b.x-a.x)*travel,y=a.y+(b.y-a.y)*travel;
 const pad=size*(.40-.32*advance+.31*clamp((phase-at)*6));
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=fade;
 for(const side of [-1,1])piston(ctx,(1-advance)*-size*.07,side*pad,size*(.61+.30*advance),size*.22,side>0);
 ctx.restore();
 if(phase>=at)for(const point of [b,...targets])paintRatchetContact(ctx,point,size,angle,(phase-at)/(1-at));
}

export function paintRatchetContact(ctx,{x,y},size,angle,time){
 const glow=(1-time)**2;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=glow;
 for(let tooth=0;tooth<7;tooth++){
  const drift=(tooth-3)*.18,reach=size*(.13+time*(.39+tooth%3*.18));
  ctx.fillStyle=tooth%2?'#98edfc':'#d7f3ff';
  ctx.save();ctx.translate(reach,drift*(size+reach));ctx.rotate(drift*.88+time*(tooth-3));
  ctx.fillRect(-size*.05,-size*.022,size*(.16-time*.06),size*.049);ctx.restore();
 }
 ctx.restore();
}
