// Each 96px cell holds a transparent UHD particle. The first two rows follow the eight combat schools.
const cell=96;
const stamps={shatter:0,lance:1,siphon:2,chain:3,ward:4,rupture:5,surge:6,vortex:7,heal:8,glint:9,smoke:10,knockout:11};
let atlas;

export function prepareImpactParticles(){
 if(atlas)return;
 atlas=new Image();
 atlas.decoding='async';
 atlas.onerror=()=>{atlas=null};
 atlas.src='/assets/battle/gd-impact-particles.webp';
 atlas.decode?.().catch(()=>{});
}

export function makeImpact(point,event,cardWidth,origin){
 const blocked=event.kind==='shield'||event.kind==='guard'||(!event.amount&&event.absorbed>0);
 let type=event.school&&Object.hasOwn(stamps,event.school)?event.school:'lance';
 if(blocked)type='ward';
 if(event.kind==='heal'||event.kind==='knockout')type=event.kind;
 const big=Boolean(event.signature)||type==='knockout';
 const size=Math.max(32,Math.min(74,cardWidth*.7))*(big?1.25:1);
 return {point,type,big,size,angle:origin?Math.atan2(point.y-origin.y,point.x-origin.x):0,
  seed:((event.seed??event.index??0)%31)*.31,start:performance.now(),ms:big?440:350};
}

export function paintImpact(ctx,hit,now){
 const age=(now-hit.start)/hit.ms;
 if(!atlas?.naturalWidth||age<0||age>=1)return;
 const {type,size,angle,seed,big,point}=hit;
 const spread=1-(1-age)**2,fade=(1-age)**1.25;
 function stamp(index,x,y,diameter,rotation,opacity){
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.translate(x,y);ctx.rotate(rotation);
  ctx.drawImage(atlas,index%4*cell,Math.floor(index/4)*cell,cell,cell,-diameter/2,-diameter/2,diameter,diameter);
  ctx.restore();
 }
 const slash=type==='lance',jet=type==='surge';
 const rotation=slash?angle+Math.PI/4:jet?angle+Math.PI:type==='vortex'?seed+spread*2.6:0;
 stamp(stamps[type],point.x,point.y,size*(.4+.65*spread),rotation,fade);
 const count=type==='heal'?4:big?8:5;
 for(let i=0;i<count;i++){
  const a=seed+i*Math.PI*2/count;
  const reach=size*(.12+spread*(.35+.12*(i%3)));
  const x=point.x+Math.cos(a)*reach,y=point.y+Math.sin(a)*reach*.78;
  if(type==='heal'){
   stamp(stamps.heal,x,y-spread*size*.25,size*.17,0,fade);
  }else if(type==='knockout'&&i%2===0){
   stamp(stamps.smoke,x,y-8*spread,size*(.18+.27*spread),a,fade*.65);
  }else{
   stamp(stamps.glint,x,y,size*(i%2?.17:.27)*(1-age*.45),a+age*.7,fade);
  }
 }
}
