export const nonogramSizes={easy:5,normal:10,hard:15};
export const nonogramCategories={
 faces:{label:'Difficulty Faces'},cubes:{label:'Cubes'},currency:{label:'Currencies'},controls:{label:'UI Icons'}
};
export const inks={
 K:['Ink','#172037'],W:['Ice','#c2f4ff'],C:['Cyan','#00bfe8'],B:['Blue','#3052ed'],
 L:['Lime','#7bd418'],G:['Jade','#079369'],Y:['Gold','#ffcf1c'],O:['Orange','#ff8215'],
 R:['Red','#ef2848'],P:['Pink','#fa4bae'],V:['Violet','#893cda']
};
// Rows are palette indices. A dot always means unpainted paper.
const designs={
 faces:[
  ['Easy','CBP','.111./12121/11111/1KKK1/.131.'],
  ['Normal','LGK','.111./1K1K1/11111/1K1K1/.1K1.'],
  ['Hard','YOK','.111./1K1K1/11111/11K11/.111.'],
  ['Harder','ORK','.111./K111K/1K1K1/11K11/.111.'],
  ['Insane','PVK','.111./KK1KK/11111/1KKK1/.K1K.'],
  ['Easy Demon','VCK','1.1.1/11111/K212K/11K11/.K1K.'],
  ['Medium Demon','PWK','1...1/11111/K212K/1KKK1/.121.'],
  ['Hard Demon','RWK','1.1.1/11111/K212K/1K2K1/.K2K.'],
  ['Insane Demon','OPK','1.2.1/12121/K111K/1KKK1/.2K2.'],
  ['Extreme Demon','RYK','2.1.2/11111/2K1K2/1KKK1/.K1K.'],
  ['Auto','WCK','.111./1K1K1/11111/1KKK1/.121.'],
  ['Unrated','WBK','.111./1KKK1/11KK1/11111/.1K1.'],
  ['Wink','CYK','.111./1K111/111KK/1KK11/.11K.'],
  ['Happy Demon','VPK','2...2/21112/1K1K1/11211/.KKK.'],
  ['Blushing','PCW','.111./1K1K1/21112/11311/.111.']
 ],
 cubes:[
  ['Starter','LCG','11111/1K1K1/11111/1KKK1/22222'],
  ['Meltdown','ROK','22222/K111K/1K1K1/1KKK1/K1K1K'],
  ['Split','BCW','11112/1K122/11222/122K2/22222'],
  ['Core','VCW','11111/12221/12321/12221/11111'],
  ['X Factor','YOK','21112/12121/11211/12121/21112'],
  ['Gears','VPC','22222/1K1K1/12121/1K3K1/22222'],
  ['Pulse','CRW','11111/11211/12121/21112/33333'],
  ['Skull','WVK','.111./11111/1K1K1/11211/.1.1.'],
  ['Neon Cat','PLC','1...1/11111/1K1K1/11211/.111.'],
  ['Glacier','BCW','11111/1K1K1/11111/13331/22222'],
  ['Hollow','GYC','22222/21.12/2.3.2/21.12/22222'],
  ['Cyclone','OPR','11112/22212/21112/21222/21111'],
  ['Laser Eyes','RKW','11111/13331/12221/11111/22222'],
  ['Mint','GCW','22222/1K1K1/11111/1KK11/111K1'],
  ['Gold Rush','YOW','11111/1K1K1/12121/1KKK1/22222']
 ],
 currency:[
  ['Gold Coin','YOW','.222./21112/21312/21112/.222.'],
  ['Silver Coin','WCY','.111./12221/12321/12221/.111.'],
  ['Diamond','CWV','.222./21112/11111/.313./..3..'],
  ['Demon Key','WCY','.111./.1.1./.111./..2../..22.'],
  ['Mana Orbs','CBW','.11../.21../...../11.11/22.22'],
  ['Star','YOW','..1../11111/.131./.121./12.21'],
  ['Moon','YOW','.11../12.../12.../112.1/.111.'],
  ['Fire Shard','ROY','..1../.11.1/11211/12221/.333.'],
  ['Ice Shard','CBW','..3../.131./11322/.122./..2..'],
  ['Poison Drop','LGP','..2../.212./21112/21132/.222.'],
  ['Shadow Shard','VPK','1...1/11.11/12221/.212./..2..'],
  ['Treasure','YRO','.111./12221/11311/12321/11111'],
  ['Diamond Shard','CWV','..2../.211./21113/.113./..3..'],
  ['Chest Key','YOW','111../1.1../111../...21/...22'],
  ['Heart','RPW','.1.1./13111/11112/.112./..2..']
 ],
 controls:[
  ['Play','LYG','1..../12.../1221./12.../1....'],
  ['Pause','YOK','11.11/11.11/11.11/11.11/22.22'],
  ['Stop','ROK','22222/21112/21112/21112/22222'],
  ['Fast Forward','CWB','1.2../1122./11122/1122./1.2..'],
  ['Music','LPK','.1111/.1..1/.1..1/22.22/22.22'],
  ['Info','CBW','.111./11311/11111/11311/.131.'],
  ['Exit','RWK','21112/12121/11211/12121/21112'],
  ['Check','LGW','....1/...11/1.11./111../.2...'],
  ['Jump Pad','YOK','..2../.212./21.12/...../11111'],
  ['Portal','CBW','.111./12.21/12.21/12.21/.111.'],
  ['Volume','VWP','..1../.11.2/111.2/.11.2/..1..'],
  ['Home','OYW','..1../.111./11111/.222./.232.'],
  ['Spike','WRK','..1../..1../.121./.121./13331'],
  ['Plus','GCW','..1../..1../11111/..2../..2..'],
  ['Rewind','YOW','..1.2/.1122/11122/.1122/..1.2']
 ]
};
export const nonogramPuzzleCount=designs.cubes.length;

// Draw the rim, eye sockets and mouth on the target grid, so a 15 × 15
// portrait has sharper features than a scaled 5 × 5 stamp.
function portrait(n,x,y,i,pal){
 const t=n===10?2:3,mirror=Math.min(x,n-1-x),bottom=n-y-1;
 if(!x||!y||!mirror||!bottom)return 'K';
 const brow=Math.floor(n*.25),mouth=n-brow-2;
 const iris=mirror>=brow&&mirror<brow+t;
 if(i===8&&y<=2&&mirror<=2)return pal[2];
 if((i===1||i===5||i===12)&&y===brow-1&&mirror>=brow-1&&mirror<brow+t-1)return 'K';
 if(iris&&y>=brow&&y<brow+t+(i===7?1:0)){
  if(i===12||i===9)return pal[2];
  if(i&&i!==14&&mirror===brow&&y===brow)return 'W';
  return 'K';
 }
 if(i===12&&y===brow+1&&mirror>=1&&mirror<brow)return pal[2];
 if(i===8&&mirror===Math.floor(n/2)&&y===mouth-1)return pal[1];
 if(mirror>=brow-1&&y>=mouth&&y<mouth+(n===15?2:1)){
  if(i===5||i===1||i===7)return (x+y)%2===0?'K':'W';
  if(i===13&&mirror<n/3)return pal[0];
  return 'K';
 }
 if(i===13&&mirror===brow&&y===mouth-1)return 'K';
 if(bottom===1||i===14&&mirror<=1||i===5&&(mirror===1||y===1))return pal[1];
 if(i===9&&y===1||i===8&&mirror===1&&y===mouth-1)return pal[2];
 return pal[0];
}
export function nonogramClues(line){
 const clues=[];
 let previous=0;
 for(const color of line){
  if(color){
   if(color===previous)clues.at(-1).count++;
   else clues.push({color,count:1});
  }
  previous=color;
 }
 return clues;
}
export function nonogramPuzzle(difficulty,category,index){
 const size=nonogramSizes[difficulty],scale=size/5;
 const [title,palette,pattern]=designs[category][index],rows5=pattern.split('/');
 const art=[];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=Math.floor(x/scale),v=Math.floor(y/scale);
  const base=rows5[v][u];
  let tone=palette[Number(base)-1]||base;
  if(scale>1&&category==='cubes'&&[0,1,5,7,8,9,12,13,14].includes(index))tone=portrait(size,x,y,index,palette);
  else if(scale>1&&base!=='.'){
   // Inset rim, face highlights and bevels are actual paint clues.
   if(category==='cubes'&&(x===0||x===size-1||y===0||y===size-1))tone='K';
   else if(category==='faces'){
    if(base==='K'&&v<3&&y%scale===0&&x%scale===0)tone='W';
    if(base==='1'&&(u===0||u===4||v===4)&&y%scale===scale-1)tone=palette[1];
    if(v===0&&u===1&&y===0)tone='W';
   }else if(base==='1'&&scale===3&&y%scale===2&&rows5[v+1]?.[u]!=='1')tone=palette[1];
   else if(base==='1'&&y%scale===0&&rows5[v-1]?.[u]!=='1'&&category!=='cubes')tone=palette[2];
   if(scale===3&&base==='1'&&x%3===0&&rows5[v][u-1]!==base&&category==='cubes')tone=palette[2];
  }
  art.push(tone);
 }
 const colors=[...new Set(art.filter(pixel=>pixel!=='.'))];
 const solution=art.map(pixel=>colors.indexOf(pixel)+1);
 const rows=Array.from({length:size},(_,row)=>nonogramClues(solution.slice(row*size,row*size+size)));
 const columns=Array.from({length:size},(_,col)=>nonogramClues(solution.filter((_,i)=>i%size===col)));
 return {title,size,solution,colors,rows,columns};
}
