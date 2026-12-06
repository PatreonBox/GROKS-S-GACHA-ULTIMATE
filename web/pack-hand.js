import {cardBackMark,cardStockEdges} from './card-print.js';

const squares=Array.from({length:18},(_,i)=>{
 const edge=i%2===0,x=edge?3+(i*13)%27:70+(i*11)%27;
 return '<i style="--x:'+x+'%;--y:'+(30+(i*19)%65)+'%;--size:'+(3+(i*5)%8)+'px;--rise:-'+(32+(i*9)%77)+'px;--drift:'+(i%2?1:-1)*(8+(i*7)%39)+'px;--duration:'+(6+(i*7)%8)+'s;--delay:-'+(i*.81).toFixed(2)+'s"></i>';
}).join('');
export const packAmbience='<div class="pack-ambience" aria-hidden="true">'+squares+'</div>';

export function packHand(items,wrapper){
 return '<div class="pack-draw-layout"><div class="pack-pouch" aria-hidden="true">'+wrapper+'</div>'+
  '<div class="pack-hand"><div class="hand-grid" style="--hand:'+items.length+'">'+items.map(({row,rarity,html},i)=>
   '<div class="pack-card" data-unseen><div class="pack-card-stock card-stock" data-card-rarity="'+rarity.id+'">'+cardStockEdges+
   '<button type="button" class="pack-card-back gd-card-back" data-pack-flip="'+i+'" disabled aria-label="Flip card '+(i+1)+'">'+
   cardBackMark({id:row[0],difficulty:row[6]},rarity)+'</button><div class="pack-card-front" inert>'+html+'</div></div></div>'
  ).join('')+'</div></div></div><p class="pack-hand-hint" role="status"></p>';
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
 const x=from.left+from.width/2-to.left-to.width/2;
 const y=from.top+from.height*.065-to.top;
 const scale=Math.min(.94,from.width/to.width*.84,from.height/to.height*.84);
 const translate=(left,top)=>'translate3d('+left+'px,'+top+'px,0)';
 return slot.animate([
  {transform:translate(x,y+6)+' rotate(-5deg) rotateY(-15deg) scale('+scale+')',opacity:0},
  {offset:.11,transform:translate(x,y-8)+' rotate(-5deg) rotateY(-15deg) scale('+scale+')',opacity:1},
  {offset:.59,transform:translate(x,y-from.height*.74)+' rotate(-8deg) rotateY(-22deg) scale('+scale+')',opacity:1,
   easing:'cubic-bezier(.18,.7,.28,1)'},
  {offset:.77,transform:translate(x*.29,Math.min(-12,y*.2-13))+' rotate(3deg) rotateY(11deg) scale(.98)'},
  {transform:'none',opacity:1}
 ],{duration:510,easing:'linear'});
}

export function flipPackCard(slot,reduced){
 if(reduced||!slot.animate)return null;
 return slot.querySelector('.pack-card-stock').animate([
  {transform:'rotateY(0deg)'},
  {offset:.48,transform:'translateZ(23px) rotateY(92deg) rotateZ(-2deg)'},
  {transform:'rotateY(180deg)'}
 ],{duration:440,easing:'cubic-bezier(.3,.62,.29,1)'});
}
