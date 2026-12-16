import {lowDetail} from './render-quality.js';
export const rewardParticles='<canvas class="reward-particles" aria-hidden="true"></canvas>';

let stamps;
function prepareStamps(){
 if(!stamps){
  stamps=new Image();
  stamps.src='/assets/ui/rewards/effect-stamps.webp';
 }
}
const palettes={
 charge:['#fff','#b9f7ff','#62dfff'],level:['#fff','#77e5ff','#ffe17e'],
 merge:['#fff','#8afaff','#edb8ff'],clear:['#fff','#bdff3b','#69e420','#ffdc6b'],
 best:['#fff6ab','#ffc832','#ffec6e']
};

// Loose particles are untextured quads. Save the sheet's glint and rings for the impact.
export function playRewardParticles(canvas,kind){
 const noop=()=>{};
 if(!canvas?.getContext||typeof requestAnimationFrame!=='function'||(lowDetail()||matchMedia('(prefers-reduced-motion: reduce)').matches))return noop;
 const ctx=canvas.getContext('2d');
 if(!ctx)return noop;
 prepareStamps();
 const charge=kind==='charge',fall=kind==='level'||kind==='clear',ink=palettes[kind];
 const count=charge?22:fall?68:38;
 const chips=Array.from({length:count},(_,i)=>({
  x:Math.random(),y:Math.random(),delay:Math.random()*(fall?.42:.17),size:2+Math.random()*5,
  angle:Math.random()*Math.PI*2,depth:.34+Math.random()*.66,color:ink[i%ink.length]
 }));
 let frame=0,stopped=false;
 const start=performance.now();
 function draw(now){
  if(stopped||!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const t=(now-start)/1000,r=Math.min(w,h),cx=w/2,cy=h*(fall?.24:.48);
  if(charge||kind==='level'&&t<.64){
   ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.PI/4);
   for(let i=0;i<2;i++){
    const phase=charge?(t*.83+i*.5)%1:Math.min(1,Math.max(0,(t-i*.10)/.52));
    const reach=r*(charge?.21*(1-phase)+.025:.04+.41*(1-(1-phase)**2));
    ctx.strokeStyle=ink[i+1];ctx.lineWidth=charge?2:3;ctx.globalAlpha=charge?.6*Math.sin(phase*Math.PI):.65*(1-phase);
    ctx.strokeRect(-reach/2,-reach/2,reach,reach);
   }
   ctx.restore();
  }
  for(const chip of chips){
   const p=charge?(t*.9+chip.delay+chip.x)%1:(t-chip.delay)/(fall?1.43:.85);
   if(p<0||p>=1)continue;
   let x,y;
   if(charge){
    const reach=(1-p)*r*.37*chip.depth;
    x=cx+Math.cos(chip.angle)*reach;y=cy+Math.sin(chip.angle)*reach;
   }else if(fall){
    x=w*chip.x+Math.sin(chip.angle+p*2)*19*p;y=-10+(h+18)*(.12*p+.88*p*p);
   }else{
    const reach=(1-(1-p)**2)*r*.60*chip.depth;
    x=cx+Math.cos(chip.angle)*reach;y=cy+Math.sin(chip.angle)*reach+h*.18*p*p;
   }
   ctx.globalAlpha=charge?Math.sin(Math.PI*p):Math.min(1,p*14,(1-p)*4);
   ctx.fillStyle=chip.color;ctx.fillRect(Math.round(x),Math.round(y),chip.size,chip.size);
  }
  if(stamps.naturalWidth){
   const cell=charge?0:kind==='merge'?1:kind==='clear'?2:0;
   const size=charge?13+5*Math.sin(t*8):Math.min(120,r*.34)*(.55+Math.min(t,.6));
   ctx.globalAlpha=charge?.9:Math.max(0,1-t/.62)*.85;
   ctx.drawImage(stamps,cell*64,0,64,64,cx-size/2,cy-size/2,size,size);
  }
  ctx.globalAlpha=1;
  if(charge||t<(fall?1.9:1.08))frame=requestAnimationFrame(draw);
  else ctx.clearRect(0,0,w,h);
 }
 frame=requestAnimationFrame(draw);
 return ()=>{stopped=true;cancelAnimationFrame(frame);ctx.clearRect(0,0,canvas.width,canvas.height)};
}
