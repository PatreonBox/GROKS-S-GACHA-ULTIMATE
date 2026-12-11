import {levelRatingBytes} from './level-rating-snapshot.js';

// Faces follow the Demons in Between tier table. The top AREDL level has its own face.
const names=['','Free','Peaceful','Simple','Easy','Casual','Mild','Medium','Normal','Moderate','Tricky','Hard','Harder',
 'Tough','Wild','Insane','Cruel','Crazy','Bizarre','Brutal','Extreme','Radical','Supreme','Ultimate','Horrendous',
 'Inhumane','Slaughter','Apocalyptic','Divine','Silent','Infinite'];
const byTier=[0,1,2,3,4,5,6,7,8,9,10,11,11,12,13,14,14,15,15,16,17,18,19,20,21,21,22,22,23,24,24,25,25,26,26,27,27,28,28,29];
const standard=['Unrated','Auto','Easy','Normal','Hard','Harder','Insane'];
const baseDemons={'Easy Demon':4,'Medium Demon':7,'Hard Demon':11,'Insane Demon':15,'Extreme Demon':20,Demon:11};
const qualityNames=['','Featured','Epic','Legendary','Mythic'];
// Face size and center inside the existing 120-pixel cells. The grade artwork
// extends around the face, so each fitted sprite needs its own alignment.
const plainCell=[120,60,60];
const awardCells=[plainCell,[100,60,60],[94,60,67]];
const tierInks=["#dddfee","#d5d3e9","#d3cbe7","#d3c3e4","#d4bbe2","#d5b0de","#dba7dc","#db9fd1","#d991c1","#da86b0","#db7698","#dc6a7d","#dd5a5a","#dc514c","#da493e","#da4534","#d93e26","#dc3f23","#c03a1b","#b23415","#a23010","#9b2b0c","#932b0b","#892608","#832607","#752105","#6c1e04","#601a02","#5a1802","#521700","#4f0a01","#4a0207","#470313","#42041e","#400427","#3d0630","#380635","#300636","#250630"];
let ratings;
function index(){
 if(ratings)return ratings;
 const data=atob(levelRatingBytes);ratings=new Map();
 for(let i=0,id=0;i<data.length;){
  let delta=0,shift=0,part;
  do{part=data.charCodeAt(i++);delta+=(part&127)*2**shift;shift+=7;}while(part&128);
  id+=delta;ratings.set(id,data.charCodeAt(i++));
 }
 return ratings;
}
export function levelRating(id,difficulty,rank=0){
 const entry=index().get(Number(id))||0,demon=Object.hasOwn(baseDemons,difficulty);
 const quality=entry%5,tier=demon?Math.floor(entry/5):0;
 const base=demon?baseDemons[difficulty]:0;
 const variant=demon?(rank===1&&difficulty==='Extreme Demon'?30:tier?byTier[Math.min(39,tier)]:base):0;
 const baseLabel=difficulty==='Demon'?'Hard Demon':difficulty==='Impossible'?'Impossible Demon':difficulty;
 const baseFace=base?6+base:standard.indexOf(difficulty);
 return {demon,tier,quality,baseFace,baseLabel,face:variant?6+variant:baseFace,
  label:demon&&(tier||variant===30)?names[variant]+' Demon':baseLabel,
  qualityName:qualityNames[quality]};
}
function facePosition(face,quality){
 const col=(face%2)*5+quality,row=Math.floor(face/2);
 return (col*100/9).toFixed(5)+'% '+(row*100/18).toFixed(5)+'%';
}
export function levelFaceMarkup(rating,classes=''){
 const {face,quality,baseFace=face}=rating;
 if(face<0)return '';
 const position=facePosition(face,quality);
 // Keep the sharp base face separate from the normal Legendary and Mythic flames.
 const hasFire=face<standard.length&&quality>=3;
 const usesImage=face<standard.length&&(quality===0||hasFire);
 const source=usesImage?';--rating-normal-image:url(/assets/faces/'+standard[face].toLowerCase()+'.webp)':'';
 const [size,x,y]=awardCells[quality]??plainCell;
 const offset=value=>((60-value)*100/size).toFixed(3)+'%';
 const align=size===120?'':';--rating-face-align:translate('+offset(x)+','+offset(y)+') scale('+(120/size).toFixed(5)+')';
 const fallback=baseFace===face?'':';--rating-classic-position:'+facePosition(baseFace,quality);
 const fire=hasFire?' data-rating-fire="'+(quality===3?'legendary':'mythic')+'"':'';
 return '<i aria-hidden="true" class="rated-level-face '+classes+'"'+fire+(usesImage?' data-rating-image':'')+
  ' style="--rating-face-position:'+position+align+fallback+source+'"></i>';
}
export function levelDifficultyMarkup(rating,print,escape){
 const tier=rating.demon?(rating.tier?'GDDL tier '+rating.tier:'GDDL tier pending'):'';
 const title=label=>escape([rating.qualityName,label,tier].filter(Boolean).join(' · '));
 const label=rating.label||'Unrated';
 const span=(name,classes='')=>'<span'+classes+' title="'+title(name)+'">'+print(name)+'</span>';
 if(label===rating.baseLabel||!rating.baseLabel)return span(label);
 return span(label,' class="demon-subtier-label"')+span(rating.baseLabel,' class="demon-classic-label"');
}
export function levelTierInk(tier){return tierInks[Math.min(tier,39)-1]||'#584059'}
