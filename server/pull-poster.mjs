import {levelRating} from '../web/level-ratings.js';
import {parentPort} from 'node:worker_threads';
import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas';
import {characters,columns,palettes} from '../web/gd-text.js';
import {compactCombatStat} from '../web/display-numbers.js';

const image=data=>loadImage(Buffer.from(data));
let sheets,brand,faces;
parentPort.on('message',async({card,art,face,shard,common})=>{
 try{
  if(common){
   const [white,gold,font,wordmark]=common;
   GlobalFonts.register(Buffer.from(font),'Barlow');
   sheets={white:await image(white),gold:await image(gold)};
   brand=await image(wordmark);
   faces=await image(common[4]);
  }
  const shot=art?await image(art).catch(()=>null):null;
  const canvas=paint(card,shot,await image(face),await image(shard));
  parentPort.postMessage(await canvas.encode('jpeg',90));
 }catch(error){parentPort.postMessage({error:error.message})}
});

function paint(card,art,face,shard){
 const canvas=createCanvas(1200,630),ctx=canvas.getContext('2d'),ink=card.color;
 const gradient=(y,h,...colors)=>{
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
 };
 function box(x,y,w,h,r,fill,edge,line=2){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}
 }
 function fit(img,x,y,w,h,fill=false){
  const s=(fill?Math.max:Math.min)(w/img.width,h/img.height);
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.drawImage(img,x+(w-img.width*s)/2,y+(h-img.height*s)/2,img.width*s,img.height*s);ctx.restore();
 }
 function text(label,x,y,size,width,color='#fff',align='left'){
  ctx.font=size+'px Barlow';ctx.textBaseline='middle';ctx.textAlign=align;
  ctx.fillStyle=color;ctx.fillText(String(label),x,y,width);
 }
 // Same glyphs, widths and kerning as the in-game headings.
 function gd(label,x,y,size,max,tint='white',center=false){
  const chars=Array.from(String(label).toUpperCase());
  if(chars.some(c=>c!==' '&&!characters.includes(c)))return text(label,x,y,size*.86,max,tint==='gold'?'#ffda65':'white',center?'center':'left');
  const {widths,cellWidth,cellHeight}=palettes[tint],indices=chars.map(c=>characters.indexOf(c));
  const step=i=>i<0?cellHeight*.32:widths[i]-cellHeight*.058;
  const w=indices.reduce((n,i)=>n+step(i),0),s=Math.min(size/cellHeight,max/w);
  if(center)x-=w*s/2;
  for(const i of indices){
   if(i>=0)ctx.drawImage(sheets[tint],i%columns*cellWidth,Math.floor(i/columns)*cellHeight,widths[i],cellHeight,
    x,y-cellHeight*s/2,widths[i]*s,cellHeight*s);
   x+=step(i)*s;
  }
 }
 box(0,0,1200,630,0,'#080e2b');
 if(art){ctx.globalAlpha=.21;fit(art,0,0,1200,630,true);ctx.globalAlpha=1}
 const aura=ctx.createRadialGradient(315,310,30,315,310,715);
 aura.addColorStop(0,ink+'ce');aura.addColorStop(.42,ink+'50');aura.addColorStop(1,'#050921ef');
 box(0,0,1200,630,0,aura);
 ctx.save();ctx.translate(309,307);
 for(let i=0;i<26;i++){
  ctx.rotate(Math.PI/13);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(660,-34);ctx.lineTo(660,35);
  ctx.closePath();ctx.fillStyle='#ffffff0e';ctx.fill();
 }
 ctx.restore();
 for(let i=0;i<56;i++){
  ctx.save();ctx.translate((i*337+47)%1200,(i*i*121+54)%630);ctx.rotate(i);
  const d=3+i%10;box(-d,-d,d,d,1,null,ink+(i%3?'32':'77'),2);ctx.restore();
 }
 ctx.save();ctx.translate(297,316);ctx.rotate(-.105);ctx.transform(.965,0,-.025,1,0,0);
 ctx.shadowBlur=30;ctx.shadowColor='#03061f';ctx.shadowOffsetY=19;
 box(-185,-249,373,513,18,'#081126');ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 box(-180,-248,360,496,13,gradient(-248,496,'#ffffff',ink,'#375586',ink,'#fff'),ink,4);
 box(-174,-242,348,484,10,gradient(-242,484,'#111829','#17203d','#090f20'));
 const rating=levelRating(card.id,card.difficulty,card.rank);
 if(rating.demon){
  const col=rating.face%2*5+rating.quality;
  ctx.drawImage(faces,col*120,Math.floor(rating.face/2)*120,120,120,-164,-236,48,48);
 }else fit(face,-164,-236,48,48);
 gd(rating.label,15,-210,30,242,'white',true);
 ctx.save();box(-163,-180,326,220,6,'#233962');ctx.clip();
 if(art)fit(art,-163,-180,326,220,true);
 else fit(face,-110,-158,220,176);
 ctx.restore();box(-163,-180,326,220,6,null,ink,3);
 if(card.rank){
  const ill=card.difficulty==='Impossible';
  box(ill?40:65,-3,ill?118:93,38,6,'#050b1dee');
  text((ill?'ILL ':'')+'#'+card.rank,150,15,27,ill?104:78,'#ffdf5d','right');
 }
 gd(card.title,0,78,42,312,'white',true);
 text(card.creator?'by '+card.creator:card.difficulty==='Impossible'?'Impossible Levels List':card.difficulty,0,113,22,296,'#d3dff2','center');
 box(-161,139,322,44,7,'#050b1d',ink+'80');
 fit(shard,-152,143,34,34);
 text(card.rarity,-108,160,25,147,ink);text(card.edition?'#'+card.edition:'LV 1',149,160,22,98,'#fff','right');
 text(compactCombatStat(card.maxHp)+' HP',-154,211,23,149,'#ff9eae');
 text(compactCombatStat(card.attack)+' ATK',154,211,23,149,'#9de8ff','right');
 ctx.restore();
 fit(brand,555,52,302,95);
 box(572,175,556,64,32,'#040a21c9',ink+'97',2);
 fit(shard,592,183,47,47);
 text([card.fresh?'NEW':'REPEAT',card.rarity.toUpperCase(),card.finish==='standard'?'':card.finish.toUpperCase()].filter(Boolean).join('  ·  '),655,205,30,446,ink);
 gd(card.title,568,308,88,568,'white');
 const approx=card.odds.startsWith('≈ ');
 if(approx){
  ctx.strokeStyle='#ffe577';ctx.lineWidth=7;ctx.lineCap='round';
  for(const y of [396,412]){
   ctx.beginPath();ctx.moveTo(576,y);ctx.bezierCurveTo(591,y-17,605,y+17,620,y);ctx.stroke();
  }
 }
 gd(card.odds.replace(/^≈ /,''),approx?632:568,411,88,approx?500:556,'gold');
 text(card.scope+'  ·  Standard banner',578,477,29,547,'#d5e2ff');
 text('GEODASHKINGDOM.COM',578,564,25,370,ink);
 return canvas;
}
