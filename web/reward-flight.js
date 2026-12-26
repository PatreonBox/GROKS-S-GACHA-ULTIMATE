import {ultraPerformance} from './render-quality.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {roundCoins} from './coin-economy.js';
import {gdText} from './gd-text.js';

// Receipts are already saved. Only the displayed balance waits for the sprites to arrive.
const currencies={
 gems:{file:'gem',label:'Gems',badge:'gemLink',count:'gemCount',tint:'#9ae8ff'},
 coins:{file:'coin',label:'Coins',badge:'walletLink',count:'walletCount',tint:'#ffdf7e'},
 demonKeys:{src:'/arcade-art/room/GJ_bigKey.png',label:'Demon Keys',badge:'demonKeyLink',count:'demonKeyCount',tint:'#a9dafa'},
 stars:{src:'/assets/gd-star.png',label:'Stars',badge:'kingdomStarBadge',count:'kingdomStarCount',tint:'#ffdc54'},
 mana:{src:'/assets/kingdom/mana-orbs.webp',label:'Mana',badge:'kingdomManaBadge',count:'kingdomManaCount',tint:'#79ecff'}
};
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const ease=t=>t*t*(3-2*t);
export const headerAmount=compactStat;
export function coinSaleReceipt(amount){
 return '<span class="coin-sale-receipt">'+gdText('Copy sold')+
  '<img src="/assets/packs/coin.png" alt="">'+gdText('+'+exactAmount(amount)+' coins','gold')+'</span>';
}
const spriteLimit=15;
const coinCadence=125;
const layoutCadence=120;
const canvasPixelBudget=1_100_000;
const spriteSize=64;
const spritePadding=12;
export function rewardSpriteCount(kind,amount){
 if(!Number.isFinite(amount)||amount<=0)return 0;
 if(kind==='mana')return Math.min(9,3+Math.floor(Math.log2(Math.max(1,amount))));
 if(kind==='demonKeys')return Math.min(11,Math.ceil(amount));
 const quantity=kind==='gems'?Math.ceil(amount):1+Math.floor(Math.log2(Math.max(1,amount)));
 return Math.min(spriteLimit,quantity);
}
export function rewardOrigin(element){
 if(!element)return null;
 const r=element.getBoundingClientRect();
 return {x:clamp(r.left+r.width/2,20,innerWidth-20),y:clamp(r.top+r.height/2,18,innerHeight-22)};
}

function rewardArt(kind){
 const {src,file,tint}=currencies[kind],source=src||('/assets/packs/'+file+'.png');
 const icon=document.createElement('canvas'),glow=document.createElement('canvas');
 icon.height=spriteSize+spritePadding*2;
 glow.width=glow.height=128;
 const ink=glow.getContext('2d'),gradient=ink.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,tint+'9a');gradient.addColorStop(1,tint+'00');
 ink.fillStyle=gradient;ink.fillRect(0,0,128,128);
 const image=new Image();
 const art={source,icon,glow,ready:false};
 image.onload=()=>{
  const width=Math.round(spriteSize*image.naturalWidth/image.naturalHeight);
  icon.width=width+spritePadding*2;
  const ctx=icon.getContext('2d');
  ctx.shadowColor=tint;ctx.shadowBlur=spritePadding*.8;
  ctx.drawImage(image,(icon.width-width)/2,spritePadding,width,spriteSize);
  art.ready=true;
 };
 image.src=source;
 return art;
}

function glintArt(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=32;
 const ctx=sheet.getContext('2d');
 ctx.fillStyle='#fffcea';ctx.beginPath();
 ctx.moveTo(16,0);ctx.lineTo(19,13);ctx.lineTo(32,16);ctx.lineTo(19,19);
 ctx.lineTo(16,32);ctx.lineTo(13,19);ctx.lineTo(0,16);ctx.lineTo(13,13);
 ctx.closePath();ctx.fill();
 return sheet;
}

export function createRewardFlight(format=headerAmount){
 const totals=Object.fromEntries(Object.keys(currencies).map(kind=>[kind,0])),owed={...totals},artwork={},meters=new Map(),destinations=new Map();
 const tickets=new Set(),bursts=[];
 let layer,canvas,ctx,meterStack,glint,coveringDialog,raf=0,removeTimer=0,width=0,height=0,nextLayout=0;
 let nextCoin=0,queuedCoin=null,lastCoinPulse=-Infinity;
 function visual(kind){
  return Math.max(0,kind==='mana'||kind==='stars'?totals[kind]-Math.round(owed[kind]/10):roundCoins(totals[kind]-owed[kind]/10));
 }
 function paint(kind){
  const el=document.getElementById(currencies[kind].count);
  const value=visual(kind),label=format(value);
  if(el){
   if(el.textContent!==label)el.textContent=label;
   const title=exactAmount(value)+' '+currencies[kind].label;
   if(el.title!==title)el.title=title;
  }
  const counter=meters.get(kind)?.counter;
  const meterLabel=kind==='demonKeys'?exactAmount(value):label;
  if(counter&&counter.textContent!==meterLabel)counter.textContent=meterLabel;
 }
 function balance(wallet){for(const kind of Object.keys(totals))if(Object.hasOwn(wallet,kind)){totals[kind]=wallet[kind]??0;paint(kind)}}
 function settle(ticket){
  if(finish(ticket))paint(ticket.kind);
 }
 function finish(ticket){
  if(!tickets.delete(ticket))return false;
  owed[ticket.kind]-=ticket.units-ticket.landed;ticket.landed=ticket.units;
  return true;
 }
 function reserve(kind,amount){
  const t={kind,units:Math.round(amount*10),landed:0};
  tickets.add(t);owed[kind]+=t.units;return t;
 }
 function setup(){
  clearTimeout(removeTimer);if(layer)return;
  layer=document.createElement('div');layer.className='reward-layer';layer.setAttribute('aria-hidden','true');
  canvas=document.createElement('canvas');meterStack=document.createElement('div');meterStack.className='reward-meters';
  layer.append(canvas,meterStack);document.body.append(layer);
  ctx=canvas.getContext('2d');
  glint??=glintArt();
 }
 function topLayer(dialog){
  if(dialog===coveringDialog&&layer.isConnected)return;
  if(!dialog&&!layer.isConnected)document.body.append(layer);
  coveringDialog=dialog;
  if(!dialog)return;
  if(typeof layer.showPopover!=='function'){
   if(layer.parentNode!==dialog)dialog.append(layer);
   return;
  }
  if(layer.matches(':popover-open'))layer.hidePopover();
  layer.setAttribute('popover','manual');layer.showPopover();
 }
 function meterFor(kind){
  if(meters.has(kind))return meters.get(kind);
  const badge=document.createElement('div');badge.className='reward-meter';badge.dataset.kind=kind;
  const image=document.createElement('img'),counter=document.createElement('b');
  image.src=artwork[kind].source;image.alt='';
  badge.append(image,counter);meterStack.append(badge);
  const meter={badge,image,counter};meters.set(kind,meter);paint(kind);
  return meter;
 }
 function measureTargets(now){
  // Badge positions may change while scrolling or opening dialogs. Sample them
  // separately from the animation and wallet updates.
  nextLayout=now+layoutCadence;
  const dialog=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
  const arcade=bursts.some(b=>b.arcade);
  layer.classList.toggle('arcade-pickup',arcade);
  topLayer(dialog||(arcade?document.body:null));
  const active=new Map();
  for(const {kind,force} of bursts)active.set(kind,active.get(kind)||force);
  const floating=[];
  destinations.clear();
  for(const [kind,force] of active){
   if(force||dialog){floating.push(kind);continue;}
   const badge=document.getElementById(currencies[kind].badge);
   const rect=badge?.getBoundingClientRect();
   const visible=rect?.width&&rect.top>=3&&rect.left>=0&&rect.bottom<=height&&rect.right<=width;
   if(visible){
    destinations.set(kind,{point:rewardOrigin(badge.querySelector('img')||badge),badge});
   }else floating.push(kind);
  }
  for(const [kind,{badge}] of meters){
   const hidden=!floating.includes(kind);
   if(badge.hidden!==hidden)badge.hidden=hidden;
  }
  const fallback=floating.map(kind=>[kind,meterFor(kind)]);
  for(const [kind,{badge,image}] of fallback)destinations.set(kind,{point:rewardOrigin(image),badge});
 }
 function hit(b,badge,changed){
  if(finish(b.ticket)){
   changed.add(b.kind);
   b.onLand?.();
  }
  if(b.arcade)badge?.classList.add('key-landed');
  if(b.streamed){
   const now=performance.now();
   if(now-lastCoinPulse<205)return;
   lastCoinPulse=now;
  }
  const pulseTarget=badge?.matches('.wallet-link')?badge.querySelector('span'):badge;
  pulseTarget?.animate?.([{filter:'brightness(1.9)',scale:b.reduce?'1':'1.12'},{filter:'brightness(1)',scale:'1'}],{duration:b.reduce?120:260,easing:'ease-out'});
 }
 function frame(now){
  if(queuedCoin&&now>=nextCoin){
   const {ticket,origin}=queuedCoin;queuedCoin=null;nextCoin=now+coinCadence;
   launch(ticket,origin,{streamed:true});
  }
  const w=innerWidth,h=innerHeight;
  if(w!==width||h!==height){
   width=w;height=h;nextLayout=0;
   const d=Math.min(1.5,devicePixelRatio||1,Math.sqrt(canvasPixelBudget/Math.max(1,w*h)));
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx?.setTransform(d,0,0,d,0,0);
  }
  ctx?.clearRect(0,0,w,h);
  if(now>=nextLayout&&bursts.length)measureTargets(now);
  const changed=new Set();
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i],age=now-b.at,{point:to,badge}=destinations.get(b.kind)??{};
   const {x,y}=b.from,tint=currencies[b.kind].tint;
   if(!ctx||!to||b.reduce){
    if(age>100||!ctx||!to){hit(b,badge,changed);bursts.splice(i,1)}
    continue;
   }
   const sx=clamp(x,18,w-18),sy=clamp(y,20,h-28);
   const mana=b.kind==='mana',burstEnd=mana ? .27 : .46;
   const total=mana?850:b.streamed?550:b.small?660:1060;
   if(!b.streamed&&age<total*.58){
    const k=age/(total*.58);
    const diameter=44+64*k;
    ctx.globalAlpha=(1-k)*.65;
    ctx.drawImage(artwork[b.kind].glow,sx-diameter/2,sy-diameter/2,diameter,diameter);ctx.globalAlpha=1;
    if(mana){
     ctx.beginPath();ctx.arc(sx,sy,10+47*k,0,Math.PI*2);
     ctx.strokeStyle=tint;ctx.lineWidth=2.8*(1-k)+.4;ctx.globalAlpha=(1-k)**1.55;ctx.stroke();ctx.globalAlpha=1;
    }
   }
   let last=0,lifted=0;
   for(const p of b.sprites){
    const t=clamp((age-p.delay)/total,0,1);
    last+=t===1?1:0;
    if(b.streamed)lifted=ease(clamp((t-.73)/.27,0,1));
    if(t<=0||t>=1)continue;
    const low=clamp(sy+(mana?-p.drop:p.drop),20,h-18),side=clamp(sx+p.dx,14,w-14);
    let a,px,py,size;
    if(b.streamed){
     a=ease(t);const inv=1-a,midX=clamp((sx+to.x)*.5+p.dx,8,w-8),midY=Math.max(10,Math.min(sy,to.y)-p.lift);
     px=inv*inv*sx+2*inv*a*midX+a*a*to.x;py=inv*inv*sy+2*inv*a*midY+a*a*to.y;
     size=p.size*(.9-.40*a+.27*Math.sin(Math.PI*a));
    }else if(t<burstEnd){
     a=t/burstEnd;px=sx+(side-sx)*Math.sin(a*Math.PI/2);py=sy+(low-sy)*a*a-p.kick*4*a*(1-a);size=p.size*(.6+.55*Math.min(1,a*3));
    }else{
     a=ease((t-burstEnd)/(1-burstEnd));const inv=1-a;
     const cy=Math.max(10,Math.min(low,to.y)-p.lift),cx=clamp(side+p.dx*.75,8,w-8);
     px=inv*inv*side+2*inv*a*cx+a*a*to.x;py=inv*inv*low+2*inv*a*cy+a*a*to.y;
     size=p.size*(1.14-.65*a);
     ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(side-px)*.05,py+(low-py)*.06);ctx.strokeStyle=tint;ctx.lineWidth=Math.max(1,size*.12);ctx.globalAlpha=.40;ctx.stroke();ctx.globalAlpha=1;
    }
    const {icon,ready}=artwork[b.kind];
    if(ready){
     const scale=size/spriteSize,iw=icon.width*scale,ih=icon.height*scale;
     ctx.save();ctx.translate(px,py);ctx.rotate(p.twist*Math.sin(t*Math.PI));
     ctx.drawImage(icon,-iw/2,-ih/2,iw,ih);ctx.restore();
    }
    ctx.globalAlpha=(.5+.5*Math.sin(14*t+p.phase))*.95;
    ctx.drawImage(glint,px+size*.02,py-size*.5,size*.44,size*.44);ctx.globalAlpha=1;
   }
   if(!b.small&&!b.streamed&&!b.popup&&age<780){
    const f=clamp(age/780,0,1);ctx.save();ctx.font='800 '+Math.round(23+4*Math.sin(f*Math.PI))+'px "GD Main", "Helvetica Neue", Arial, sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#1c1832';ctx.fillStyle=tint;ctx.globalAlpha=Math.min(1,(1-f)*4,f*15);const text=b.label,labelY=clamp(sy-27-25*f,24,h-12);ctx.strokeText(text,sx,labelY);ctx.fillText(text,sx,labelY);ctx.restore();
   }
   const landed=Math.floor(b.ticket.units*(b.streamed?lifted:last/b.sprites.length));
   if(landed>b.ticket.landed){owed[b.kind]-=landed-b.ticket.landed;b.ticket.landed=landed;changed.add(b.kind)}
   if(last===b.sprites.length){hit(b,badge,changed);bursts.splice(i,1)}
  }
  for(const kind of changed)paint(kind);
  if(bursts.length||queuedCoin)raf=requestAnimationFrame(frame);
  else {
   raf=0;
   const hold=layer.classList.contains('arcade-pickup')?1800:[...meters.values()].some(m=>!m.badge.hidden)?650:80;
   removeTimer=setTimeout(cleanup,layer.querySelector('.claim-popup')?Math.max(hold,1500):hold);
  }
 }
 function cleanup(){
  clearTimeout(removeTimer);cancelAnimationFrame(raf);raf=0;layer?.remove();layer=canvas=ctx=meterStack=coveringDialog=null;width=height=nextLayout=0;
  meters.clear();destinations.clear();
 }
 function clear({keepKeys=false}={}){
  queuedCoin=null;nextCoin=nextLayout=0;
  for(let i=bursts.length-1;i>=0;i--)if(!keepKeys||bursts[i].kind!=='demonKeys')bursts.splice(i,1);
  for(const ticket of tickets)if(!keepKeys||ticket.kind!=='demonKeys')settle(ticket);
  if(!bursts.length)cleanup();
 }
 function streamCoins(ticket,origin){
  if(!tickets.has(ticket))return;
  if(!ticket.units||document.hidden||!origin){settle(ticket);return}
  if(queuedCoin){
   queuedCoin.ticket.units+=ticket.units;
   tickets.delete(ticket);
  }else queuedCoin={ticket,origin};
  setup();
  if(!raf)raf=requestAnimationFrame(frame);
 }
 function showPickup(kind,amount,from){
  const currency=currencies[kind],popup=document.createElement('div');
  const nearby=[...layer.querySelectorAll('.claim-popup')].filter(p=>
   Math.abs(+p.dataset.x-from.x)<130&&Math.abs(+p.dataset.y-from.y)<60).length;
  popup.className='claim-popup';
  popup.dataset.x=from.x;popup.dataset.y=from.y;
  popup.style.setProperty('--tint',currency.tint);
  popup.innerHTML='<img src="'+artwork[kind].source+'" alt="">'+gdText('+'+exactAmount(amount),kind==='stars'?'gold':'white');
  layer.append(popup);
  const edge=popup.offsetWidth/2+6,offset=nearby%3*48;
  popup.style.left=clamp(from.x,edge,innerWidth-edge)+'px';
  popup.style.top=clamp(from.y>150?from.y-44-offset:from.y+38+offset,48,innerHeight-28)+'px';
  setTimeout(()=>popup.remove(),1450);
 }
 function launch(ticket,origin,{small=false,front=false,streamed=false,arcade=false,onLand,popup=false}={}){
  if(!tickets.has(ticket))return;
  const amount=ticket.units/10;
  // Let every pickup land. Budget particles on the new flight, never erase an older receipt.
  const used=streamed?0:bursts.reduce((n,b)=>n+(b.kind===ticket.kind&&!b.streamed?b.sprites.length:0),0);
  const count=streamed?1:Math.min(rewardSpriteCount(ticket.kind,amount),Math.max(1,spriteLimit-used));
  if(!count||document.hidden||!origin){settle(ticket);return}
  setup();
  artwork[ticket.kind]??=rewardArt(ticket.kind);
  if(!destinations.has(ticket.kind)||front)nextLayout=0;
  const from=origin.getBoundingClientRect?rewardOrigin(origin):origin;
  const reduce=(ultraPerformance()||matchMedia('(prefers-reduced-motion: reduce)').matches);
  const spread=Math.min(26+count*5,innerWidth*.15);
  const size=arcade?34:streamed?18:amount<1?13+5*amount:18+Math.min(6,Math.log2(amount+1));
  const sprites=Array.from({length:count},(_,i)=>({
   dx:(count>1?(i/(count-1)-.5)*spread*2:0)+(Math.random()-.5)*18,
   drop:12+Math.random()*26,kick:24+Math.random()*44,lift:24+Math.random()*88,
   size:size*(.89+.22*Math.random()),twist:(Math.random()-.5)*1.6,phase:Math.random()*6,delay:i*(arcade?95:15)+Math.random()*22
  }));
  if(popup)showPickup(ticket.kind,amount,from);
  if(arcade)meters.get(ticket.kind)?.badge.classList.remove('key-landed');
  bursts.push({ticket,kind:ticket.kind,popup,small,streamed,arcade,force:front,from,sprites,reduce,onLand,label:streamed?'':'+'+format(amount),at:performance.now()});
  if(!raf)raf=requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 return {balance,paint,reserve,launch,streamCoins,settle,clear};
}
