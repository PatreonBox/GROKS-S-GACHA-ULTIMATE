// Each 96px cell holds a transparent UHD particle. The first two rows match the combat schools.
const cell=96,turn=2*Math.PI;
const stamps={shatter:0,lance:1,siphon:2,chain:3,ward:4,rupture:5,surge:6,vortex:7,heal:8,glint:9,smoke:10,knockout:11};
const tint={
 shatter:'#ff995e',lance:'#82d9ff',siphon:'#ff8eb4',chain:'#f6cb65',ward:'#75f6df',
 rupture:'#fb89ff',surge:'#7fb3ff',vortex:'#bd88ff',heal:'#a0ff96',knockout:'#ffc18e'
};
let atlas;

export function prepareImpactParticles(){
 if(atlas)return;
 atlas=new Image();
 atlas.decoding='async';
 atlas.onerror=()=>{atlas=null};
 atlas.src='/assets/battle/gd-impact-particles.webp';
 atlas.decode?.().catch(()=>{});
}

function stamp(ctx,index,x,y,diameter,rotation,opacity){
 if(!atlas?.naturalWidth||opacity<=0)return;
 ctx.save();
 ctx.globalAlpha=opacity;
 ctx.translate(x,y);ctx.rotate(rotation);
 ctx.drawImage(atlas,index%4*cell,Math.floor(index/4)*cell,cell,cell,-diameter/2,-diameter/2,diameter,diameter);
 ctx.restore();
}
function halo(ctx,x,y,radius,color,opacity,thickness){
 if(radius<=0||opacity<=0)return;
 ctx.globalAlpha=opacity;ctx.lineWidth=thickness;ctx.strokeStyle=color;
 ctx.beginPath();ctx.arc(x,y,radius,0,turn);ctx.stroke();
}
function bloom(ctx,x,y,radius,color,opacity){
 const light=ctx.createRadialGradient(x,y,0,x,y,radius);
 light.addColorStop(0,'#ffffff');light.addColorStop(.22,color);light.addColorStop(1,'#0000');
 ctx.globalAlpha=opacity;ctx.fillStyle=light;
 ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
}

export function makeImpact(point,event,cardWidth,origin,maxHp){
 const guard=event.kind==='shield'||event.kind==='guard'||(!event.amount&&event.absorbed>0);
 let type=event.school&&Object.hasOwn(stamps,event.school)?event.school:'lance';
 if(guard)type='ward';
 if(event.kind==='heal'||event.kind==='knockout'||event.kind==='injury')type=event.kind==='injury'?'knockout':event.kind;
 const weight=maxHp?(event.amount||0)/maxHp:0;
 const heavy=Boolean(event.signature||event.riposte||event.kind==='execute'||event.crit||type==='knockout'||weight>=.35);
 const size=Math.max(45,Math.min(103,cardWidth*.81))*(heavy?1.43:1);
 return {point,type,heavy,size,angle:origin?Math.atan2(point.y-origin.y,point.x-origin.x):0,
  seed:((event.seed??event.index??0)%31)*.31,start:performance.now(),ms:type==='knockout'?740:heavy?585:420};
}

export function paintImpact(ctx,hit,now){
 const age=(now-hit.start)/hit.ms;
 if(age<0||age>=1)return;
 const {type,size,angle,seed,heavy,point:{x,y}}=hit,color=tint[type]||tint.lance;
 const spread=1-(1-age)**2.2,fade=(1-age)**1.3;
 const healing=type==='heal',ward=type==='ward',ko=type==='knockout';
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 if(!healing)bloom(ctx,x,y,size*(.34+.67*spread),color,(1-age)**4*(heavy?.52:.30));
 const radius=size*(.10+spread*(heavy?.73:.46));
 halo(ctx,x,y,radius,color,fade*(ward?.92:.64),Math.max(.7,(ward?3:2.6)*fade));
 if(ward||heavy)halo(ctx,x,y,radius*.71,'#fff',fade*.42,1.3);
 if(ko)halo(ctx,x,y,radius*1.23,'#ff895d',fade*.56,1.8);
 ctx.globalAlpha=1;
 const rotation=type==='lance'?angle+Math.PI/4:type==='surge'?angle+Math.PI:type==='vortex'?seed+spread*2.6:0;
 stamp(ctx,stamps[type],x,y,size*(.47+(ko?.76:.58)*spread),rotation,fade);
 const count=healing?7:ward?8:heavy?15:8;
 for(let i=0;i<count;i++){
  const a=seed+i*turn/count;
  const reach=size*(.095+spread*(.48+.10*(i%4)));
  const px=x+Math.cos(a)*reach,py=y+Math.sin(a)*reach*.74;
  if(healing){
   stamp(ctx,stamps.heal,px,py-spread*size*.36,size*.20,0,fade);
  }else if(ko&&i%3===0){
   ctx.globalCompositeOperation='source-over';
   stamp(ctx,stamps.smoke,px,py-spread*size*.22,size*(.30+.47*spread),a,fade*.68);
   ctx.globalCompositeOperation='lighter';
  }else if(i%3){
   const side=Math.max(2,size*(i%2?.039:.061)*(1-age*.56));
   ctx.globalAlpha=fade;ctx.fillStyle=i%2?color:'#fff';
   ctx.fillRect(Math.round(px-side/2),Math.round(py-side/2),side,side);
  }else{
   stamp(ctx,stamps.glint,px,py,size*(i%2?.12:.19)*(1-age*.40),a+age,fade);
  }
 }
 ctx.restore();
}

export function paintCharge(ctx,charge,now){
 const age=(now-charge.start)/charge.ms;
 if(age<0||age>=1)return;
 const {x,y,type,size}=charge,needles=charge.heavy?9:5,color=tint[type]||tint.lance;
 const gain=Math.sin(age*Math.PI),radius=size*(.65-age*.46);
 ctx.save();ctx.globalCompositeOperation='lighter';
 halo(ctx,x,y,radius,color,gain*.46,1.5);
 bloom(ctx,x,y,size*.65,color,gain*.25);
 for(let i=0;i<needles;i++){
  const angle=i*turn/needles+age*(charge.heavy?3.6:1.9);
  stamp(ctx,stamps.glint,x+radius*Math.cos(angle),y+radius*Math.sin(angle),size*.19,angle,gain*.84);
 }
 ctx.restore();
}
