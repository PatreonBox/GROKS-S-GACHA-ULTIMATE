import {facePixels,cubePixels} from './nonogram-portraits.js';
export const nonogramSizes={easy:5,normal:10,hard:15};
export const nonogramCategories={
 faces:{label:'Difficulty Faces'},cubes:{label:'Cubes'},currency:{label:'Currencies'},controls:{label:'UI Icons'}
};
export const inks={
 A:['Silver','#c6c9cf'],H:['Steel','#797e85'],M:['Magenta','#bc007e'],Q:['Crimson','#9c0418'],
 U:['Plum','#5714a4'],J:['Scarlet','#e31208'],D:['Aqua','#33ebff'],T:['Lightning','#ffbe00'],
 K:['Ink','#111321'],W:['Ice','#eafaff'],C:['Cyan','#00bfe8'],B:['Blue','#3052ed'],
 L:['Lime','#37e61a'],G:['Jade','#008e1c'],Y:['Gold','#ffcf1c'],O:['Orange','#ff8215'],
 R:['Red','#ef2848'],P:['Pink','#fa4bae'],V:['Violet','#893cda']
};
// Rows are palette indices. A dot always means unpainted paper.
const designs={
 currency:[
  ['Gold Coin','YOW','.222./21112/21312/21112/.222.'],
  ['Silver Coin','AHW','.111./12221/12321/12221/.111.'],
  ['Diamond','CWB','.222./21112/11111/.313./..3..'],
  ['Demon Key','WCY','.111./.1.1./.111./..2../..22.'],
  ['Mana Orbs','CBW','.11../.21../...../11.11/22.22'],
  ['Star','YOW','..1../11111/.131./.121./12.21'],
  ['Moon','YOW','.11../12.../12.../112.1/.111.'],
  ['Fire Shard','OJW','..1../.11.1/11211/12221/.333.'],
  ['Ice Shard','CBW','..3../.131./11322/.122./..2..'],
  ['Poison Shard','LGW','..2../.212./21112/21132/.222.'],
  ['Shadow Shard','VUW','1...1/11.11/12221/.212./..2..'],
  ['Treasure','YRO','.111./12221/11311/12321/11111'],
  ['Lava Shard','YOW','..2../.211./21113/.113./..3..'],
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
  ['Creator Points','HAW','11.22/31323/.121./.212./21.12']
 ]
};
export const nonogramPuzzleCount=category=>category==='faces'?11:15;
const references=['GJ_coinsIcon_001','GJ_coinsIcon2_001','GJ_bigDiamond_001',null,'currencyOrbIcon_001','GJ_starsIcon_001',null,'fireShardBig_001','iceShardBig_001','poisonShardBig_001','shadowShardBig_001',null,'lavaShardBig_001'];
function collectible(n,category,index){
 const [title,pal,pattern]=designs[category][index];
 const file=category==='currency'?references[index]:index===14?'GJ_hammerIcon_001':null;
 const reference=file?'/arcade-art/collectibles/'+file+'.png':null;
 const rows=pattern.split('/');
 let art='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=Math.round(14*x/(n-1)),v=Math.round(14*y/(n-1)),u=Math.min(i,14-i);
  let part=rows[Math.floor(y*5/n)][Math.floor(x*5/n)];
  if(category==='currency'){
   const d=Math.hypot(7-i,7-v);
   if(title.endsWith(' Shard')){
    const width=[0,1,2,2,3,3,4,4,5,5,5,4,4,3,2][v];
    const rim=7-u===width;
    part=7-u>width?'.':v<3||i<7&&rim||v===4&&i<8?'3':v>=12||i>8+Math.floor(v/6)?'2':'1';
    if(n>5&&part!=='.'&&(i===6&&v>=5&&v<=10||v===11&&i>=6&&i<=9))part='3';
   }else if(n>5){
    if(index<=1){
     part=d>7.35?'.':d>5.9?(v<7&&i<8?'3':'2'):v<3&&i<10?'3':'1';
     if(index===0&&v>=3&&v<=11&&u>=[7,6,6,2,3,4,5,5,4][v-3]&&(v<=9||u<17-v))part='2';
     if(index===1&&d<4.7&&d>2.8&&(v<6||v>8||i<6)||index===1&&v>=6&&v<=7&&i>=7&&i<=11)part='2';
    }else if(index===2){
     part=v<2||v<6&&u<6-v||v>=6&&u<Math.round((v-6)*.875)?'.':
      v===2||v===5||i>=9&&i<=10&&v<=6?'2':v<6||u>=Math.round(3+(v-6)*.5)?'1':'3';
    }else if(index===3){
     const ring=Math.hypot(i-4,v-4),shaft=i>=6&&Math.abs(i-v)<=1;
     part=ring<=4.5&&ring>=1.8?ring>=3.7?'B':'1':shaft||v>=11&&i>=10&&i<=12&&v-i<=3||i>=12&&v===12?'2':'.';
    }else if(index===4){
     const orb=Math.min(Math.hypot(i-7,v-3),Math.hypot(u-3,v-10));
     part=orb>3.7?'.':orb>2.3?'2':(v<3||v>=8&&v<10)&&i!==7?'3':'1';
    }else if(index===5){
     const left=[7,7,6,6,5,0,1,2,3,4,3,3,2,2,1][v];
     part=u>=left&&(v<=10||u<=17-v)?v<7?'1':'2':'.';
    }else if(index===6){
     part=d<=7.3&&Math.hypot(10-i,v-5)>6.5?v<9?'1':'2':'.';
    }else if(index===11){
     part=v<2||v===14||u<1||v<4&&u<4-v?'.':u<=2||v===2||v===13||v===7?'1':v>=8?'2':'3';
     if(u>=6&&v>=6&&v<=9)part=v===8?'K':'1';
    }else if(index===13){
     const ring=Math.hypot(i-4,v-6);
     part=ring<=4.5&&ring>=1.8?v<6?'1':'2':i>7&&(v>=5&&v<=7||v<=10&&v>7&&(i===10||i>=13))?v<7?'1':'2':'.';
    }else if(index===14){
     const lo=[8,2,1,0,0,0,0,0,1,2,3,4,5,6,7][v];
     part=u>=lo&&(v>2||u<5+v)?v===3&&i>=2&&i<=4?'3':v>8||i>=12?'2':'1':'.';
    }
   }
  }
  if(category==='controls'&&index===14&&n>5){
   const tool=i+v,diag=Math.abs(i-v);
   part=diag<=1?'1':Math.abs(tool-14)<=1?'2':'.';
   if(v<=5&&i<=6&&Math.abs(tool-5)<=1)part='1';
   if(i>=9&&v<=5&&Math.hypot(i-12,v-2)<3)part=i-v>10?'.':'2';
   if(i<5&&v>=10&&Math.hypot(i-2,v-12)<2.6)part=v-i>10?'.':'2';
  }
  art+=pal[Number(part)-1]||part;
 }
 return {title,art,reference};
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
 const size=nonogramSizes[difficulty];
 if(!size||!Number.isInteger(index)||index<0||index>=nonogramPuzzleCount(category))throw Error('Start a new puzzle to load this collection.');
 const {title,art:picture,reference}=category==='faces'?facePixels(size,index):category==='cubes'?cubePixels(size,index):collectible(size,category,index);
 const art=[...picture];
 const colors=[...new Set(art.filter(pixel=>pixel!=='.'))];
 const solution=art.map(pixel=>colors.indexOf(pixel)+1);
 const rows=Array.from({length:size},(_,row)=>nonogramClues(solution.slice(row*size,row*size+size)));
 const columns=Array.from({length:size},(_,col)=>nonogramClues(solution.filter((_,i)=>i%size===col)));
 return {title,size,reference,solution,colors,rows,columns};
}
