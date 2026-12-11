import {cardBackMark,cardStockEdges} from './card-print.js';
import {finishLabels} from './card-finishes.js';
import {flipTouchCard,touchCardSurfaces} from './card-flip-light.js';

const squares=Array.from({length:18},(_,i)=>{
 const edge=i%2===0,x=edge?3+(i*13)%27:70+(i*11)%27;
 return '<i style="--x:'+x+'%;--y:'+(30+(i*19)%65)+'%;--size:'+(3+(i*5)%8)+'px;--rise:-'+(32+(i*9)%77)+'px;--drift:'+(i%2?1:-1)*(8+(i*7)%39)+'px;--duration:'+(6+(i*7)%8)+'s;--delay:-'+(i*.81).toFixed(2)+'s"></i>';
}).join('');
export const packAmbience='<div class="pack-ambience" aria-hidden="true">'+squares+'</div>';
export const packEffects='<div class="pack-effects" aria-hidden="true"></div>';
export const cardExitFraction=.52;

export function packBurst(anchor,{x=.5,y=.5,count=12,spread=1,windX=0,windY=0}={}){
 const effects=anchor.closest('.opening-theater')?.querySelector('.pack-effects');
 if(!effects||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const bounds=anchor.getBoundingClientRect(),layer=effects.getBoundingClientRect();
 const originX=bounds.left-layer.left+bounds.width*x,originY=bounds.top-layer.top+bounds.height*y;
 const distance=Math.min(122,Math.max(40,bounds.width*.54))*spread;
 while(effects.childElementCount+count>54)effects.firstElementChild.remove();
 const particles=Array.from({length:count},(_,i)=>{
  const spark=document.createElement('i');
  spark.style.left=originX+'px';spark.style.top=originY+'px';
  spark.style.width=(4+(i*7)%9)+'px';
  if(i%5===0)spark.dataset.star='';
  return spark;
 });
 effects.append(...particles);
 particles.forEach((spark,i)=>{
  const angle=(i+Math.random()*.45)*2*Math.PI/count;
  const flight=distance*(.42+Math.random()*.58);
  const x=Math.cos(angle)*flight+windX*distance,y=Math.sin(angle)*flight+windY*distance;
  const rotate=(i%2?1:-1)*(60+(i*27)%115);
  const animation=spark.animate([
   {transform:'translate(-50%,-50%) rotate(45deg) scale(.25)',opacity:0},
   {offset:.16,transform:'translate('+x*.23+'px,'+y*.23+'px) rotate(50deg) scale(1)',opacity:1},
   {transform:'translate('+x+'px,'+(y+15)+'px) rotate('+rotate+'deg) scale(.38)',opacity:0}
  ],{duration:390+(i*37)%240,easing:'cubic-bezier(.16,.68,.23,1)'});
  animation.finished.then(()=>spark.remove(),()=>spark.remove());
 });
}

export function packCards(items,{dealing=false,flipped}={}){
 return '<div class="pack-hand"><div class="hand-grid" style="--hand:'+items.length+'">'+items.map(({row,rarity,html,mystery,drawIndex,finish='standard'},i)=>{
  const turned=flipped?.has(drawIndex);
  const foil=finish==='standard'?'':' · '+finishLabels[finish];
  return '<div class="pack-card" '+(dealing?'data-unseen':'data-landed')+(turned?' data-flipped':'')+
   '><div class="pack-card-stock card-stock" data-card-rarity="'+rarity.id+'" data-finish="'+finish+'">'+cardStockEdges+
   '<button type="button" class="pack-card-back gd-card-back" data-pack-flip="'+i+'"'+(dealing||turned?' disabled':'')+
   (turned?' aria-hidden="true"':'')+' aria-label="Flip card '+(i+1)+foil+'">'+
   cardBackMark({id:row[0],difficulty:row[6],row,finish},rarity,{mystery,deferScene:dealing})+
   '</button><div class="pack-card-front"'+(turned?'':' inert')+'>'+(turned?html:'<template>'+html+'</template>')+'</div></div></div>';
 }).join('')+'</div></div>';
}

export function packHand(items,wrapper,sealed){
 return '<p class="pack-hand-hint" role="status"></p><div class="pack-draw-layout"><div class="pack-pile"><div class="pack-pouch" aria-hidden="true">'+wrapper+'</div>'+
  (sealed?'<p class="pack-pile-count">'+sealed+' sealed</p>':'')+'</div>'+
  packCards(items,{dealing:true})+'</div>';
}

export function moveOpenWrapper(pouch,origin,reduced){
 if(reduced||!pouch.animate)return null;
 const to=pouch.getBoundingClientRect();
 const x=origin.left+origin.width/2-to.left-to.width/2,y=origin.top+origin.height/2-to.top-to.height/2;
 const scale=Math.min(origin.width/to.width,origin.height/to.height);
 return pouch.animate([
  {transform:'translate('+x+'px,'+y+'px) scale('+scale+') rotate(1deg)'},
  {transform:'none'}
 ],{duration:310,easing:'cubic-bezier(.28,.72,.26,1)'});
}

export function drawFromWrapper(slot,pouch,reduced){
 if(reduced||!slot.animate)return null;
 const to=slot.getBoundingClientRect(),from=pouch.getBoundingClientRect();
 const lip=parseFloat(pouch.firstElementChild.style.getPropertyValue('--lip'))/100;
 const mouth=from.top+from.height*(lip+.035);
 const x=from.left+from.width/2-to.left-to.width/2;
 const y=mouth-to.top;
 const scale=Math.min(.94,from.width*.82/to.width,from.height*.80/to.height,Math.max(24,mouth-10)/to.height);
 const lift=to.height*scale;
 const side=Math.abs(x)>10?-Math.sign(x):(from.left+from.width/2<innerWidth/2?1:-1);
 const beside=Math.abs(x)>from.width?x*.55:x+side*(from.width+to.width*scale)*.57;
 const pose=(left,top,size,tilt=0)=>'translate('+left+'px,'+top+'px) rotate('+tilt+'deg) scale('+size+')';
 // The exposed portion grows by exactly the distance the card has cleared the mouth.
 return slot.animate([
  {transform:pose(x,y,scale),clipPath:'inset(0 0 100% 0)',easing:'cubic-bezier(.3,0,.56,1)'},
  {offset:cardExitFraction,transform:pose(x,y-lift,scale),clipPath:'inset(0 0 0% 0)',easing:'cubic-bezier(.36,0,.56,1)'},
  {offset:.70,transform:pose(beside,y-lift-3,scale,side*5),clipPath:'inset(0 0 0% 0)',easing:'cubic-bezier(.22,.55,.26,1)'},
  {offset:.94,transform:pose(x*.015,-2,1.008,-side*.6),clipPath:'inset(0 0 0% 0)'},
  {transform:pose(0,0,1),clipPath:'inset(0 0 0% 0)'}
 ],{duration:550,easing:'linear'});
}

export function flipPackCard(slot,reduced){
 if(reduced||!slot.animate)return null;
 if(touchCardSurfaces())return flipTouchCard(slot.querySelector('.pack-card-back'),slot.querySelector('.pack-card-front'));
 return slot.querySelector('.pack-card-stock').animate([
  {transform:'rotateY(0deg)'},
  {offset:.48,transform:'translateZ(23px) rotateY(92deg) rotateZ(-2deg)'},
  {transform:'rotateY(180deg)'}
 ],{duration:440,easing:'cubic-bezier(.3,.62,.29,1)'});
}
