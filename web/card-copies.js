import {bestFinish,finishLabels} from './card-finishes.js';
import {cardGrowth} from './card-growth.js';
import {cardRarity} from './card-rarity.js';

// Unnumbered prints use inclusive ranges. A million identical pulls need one range.
export const finishCount=(c,f)=>f==='standard'?c.copies-(c.holoCopies||0)-(c.antimatterCopies||0):c[f+'Copies']||0;
const numbers=(c,f)=>c.serials?.[f]||[];
const keyOf=(f,kind,id)=>f+':'+kind+id;
export const finishOf=key=>key?.split(':')[0];
export const editionOf=key=>Number(key?.match(/:s(\d+)$/)?.[1])||0;
export const copyLabel=key=>(editionOf(key)?'Serial #':'Copy #')+key.split(':')[1].slice(1);
const lengthOf=range=>range[1]-range[0]+1;
function shelf(card,finish){
 const previous=card.paperStock?.[finish];
 const runs=(previous?.runs||[]).map(range=>[...range]);
 let last=previous?.last||0;
 const needed=finishCount(card,finish)-numbers(card,finish).length-runs.reduce((sum,r)=>sum+lengthOf(r),0);
 if(needed>0){
  const end=runs.at(-1);
  if(end&&end[1]===last)end[1]+=needed;else runs.push([last+1,last+needed]);
  last+=needed;
 }
 return {last,runs};
}
export function copyAt(card,finish,index=0){
 if(!Number.isSafeInteger(index)||index<0||index>=finishCount(card,finish))return null;
 const serials=numbers(card,finish);
 if(index<serials.length)return keyOf(finish,'s',serials[index]);
 index-=serials.length;
 for(const r of shelf(card,finish).runs){
  if(index<lengthOf(r))return keyOf(finish,'u',r[0]+index);
  index-=lengthOf(r);
 }
 return null;
}
export function hasCopy(card,key){
 if(typeof key!=='string'||!card?.copies)return false;
 const m=/^(standard|holo|antimatter):([us])([1-9]\d*)$/.exec(key);
 if(!m||!Number.isSafeInteger(Number(m[3])))return false;
 const n=Number(m[3]);
 return m[2]==='s'?numbers(card,m[1]).includes(n):shelf(card,m[1]).runs.some(([a,b])=>a<=n&&n<=b);
}
function firstPrint(card,finish){
 const serials=numbers(card,finish);
 let oldest=0;
 for(const n of serials)if(n>0&&(!oldest||n<oldest))oldest=n;
 return oldest?keyOf(finish,'s',oldest):copyAt(card,finish);
}
export function leadCopy(card){
 if(!card?.copies)return null;
 return hasCopy(card,card.leadCopy)?card.leadCopy:firstPrint(card,bestFinish(card));
}
export function preferredCopy(card,finish){
 const lead=leadCopy(card);
 return !finish||finishOf(lead)===finish||!finishCount(card,finish)?lead:firstPrint(card,finish);
}
export const copyProgress=(card,w,key)=>key===leadCopy(card)?w.training?.[card.id]:card.prints?.[key]?.training;
export const conditionNames=['Mint','Bent','Severely bent','Ripped'];
export const remainingPercent=[100,85,70,20];
export const copyCondition=(card,key)=>card.prints?.[key]?.condition||0;
export const printValue=(mint,condition)=>Math.round(mint*remainingPercent[condition||0]/100);
export function flexStrength(card,w,key){
 const rarity=cardRarity(card.row,card.row[10]).index;
 const level=cardGrowth(copyProgress(card,w,key),card.row[6]).level;
 return (1+rarity*.07+(level-1)*.012)*({standard:1,holo:1.25,antimatter:1.65}[finishOf(key)]||1);
}
function writeMark(card,key,mark){
 const marks={...card.prints};
 if(mark&&Object.keys(mark).length)marks[key]=mark;else delete marks[key];
 if(Object.keys(marks).length)card.prints=marks;else delete card.prints;
}
function setTraining(w,id,progress){
 w.training={...w.training};
 if(progress&&Object.keys(progress).length)w.training[id]={...progress};else delete w.training[id];
 w.trainingRevision=(w.trainingRevision||0)+1;
}
export function chooseCopy(card,w,key){
 if(!hasCopy(card,key))throw Error('That copy is no longer in your collection.');
 const old=leadCopy(card);
 if(old!==key){
  const previous={...card.prints?.[old]};
  if(w.training?.[card.id])previous.training={...w.training[card.id]};else delete previous.training;
  writeMark(card,old,previous);
  const selected={...card.prints?.[key]};
  setTraining(w,card.id,selected.training);delete selected.training;writeMark(card,key,selected);
 }
 card.leadCopy=key;
}
export function anchorCopy(card,w){
 if(card.copies&&!card.leadCopy&&(w.training?.[card.id]||card.prints))card.leadCopy=leadCopy(card);
}
export function wearAfterBend(card,w,key,force){
 return Math.min(375,(card.prints?.[key]?.wear||0)+Math.round((force-57)/flexStrength(card,w,key)));
}
export function bendPaper(card,w,key,{force,corner,direction,acknowledged,confirmTear}){
 if(!hasCopy(card,key))throw Error('That copy is no longer in your collection.');
 if(acknowledged!==true||!Number.isInteger(force)||force<70||force>100||!Number.isInteger(corner)||corner<0||corner>3||![1,-1].includes(direction))throw Error('Confirm the permanent damage warning and bend a corner.');
 const next={...card.prints?.[key]};
 if(next.condition===3)throw Error('This copy is already ripped.');
 const stress=Math.round((force-57)/flexStrength(card,w,key));
 next.wear=wearAfterBend(card,w,key,force);
 if(next.wear>=375&&confirmTear!==true)throw Error('Confirm the tear to rip this copy permanently.');
 next.condition=next.wear>=375?3:next.wear>=210?2:next.wear>=100?1:0;
 next.flexes=(next.flexes||0)+1;
 next.corners=[...(next.corners||[0,0,0,0])];
 if(next.condition){
  const old=next.corners[corner],delta=direction*(stress/78);
  next.corners[corner]=Math.round(Math.max(-1,Math.min(1,old+delta))*100)/100;
  // Even a crease flexed back nearly flat leaves visible paper scoring.
  if(Math.abs(next.corners[corner])<.09)next.corners[corner]=direction*.09;
  next.tearCorner=corner;
 }
 card.leadCopy??=leadCopy(card);writeMark(card,key,next);
 return next;
}
export function picksToSpend(card,f,count){
 const out=[],s=shelf(card,f);
 for(let i=s.runs.length-1;i>=0&&out.length<count;i--){
  const [lo,hi]=s.runs[i];
  for(let n=hi;n>=lo&&out.length<count;n--)out.push(keyOf(f,'u',n));
 }
 if(out.length<count){
  const sorted=[...numbers(card,f)].sort((a,b)=>a<0?(b<0?a-b:-1):b<0?1:b-a);
  for(const n of sorted.slice(0,count-out.length))out.push(keyOf(f,'s',n));
 }
 return out;
}
export function copySnapshot(card,w,key){
 const mark={...card.prints?.[key]},training=copyProgress(card,w,key);
 if(training&&Object.keys(training).length)mark.training={...training};else delete mark.training;
 return {key,...mark};
}
// Remove only the specified stock. Trade, selling, feeding and merging share this path.
export function takeCopies(card,w,f,count,{keys,protect,keepLegacyTraining=false}={}){
 if(!Number.isSafeInteger(count)||count<1||count>finishCount(card,f))throw Error('That many copies are no longer available.');
 const stock=shelf(card,f),old=leadCopy(card),serials=numbers(card,f);
 let runs=stock.runs,removedSerials;
 if(keys){
  if(keys.length!==count||new Set(keys).size!==count||keys.some(k=>finishOf(k)!==f||!hasCopy(card,k)||k===protect))throw Error('The selected copy is unavailable.');
  const cuts=keys.filter(k=>!editionOf(k)).map(k=>Number(k.split(':u')[1])).sort((a,b)=>a-b);
  runs=runs.flatMap(([a,b])=>{const out=[];for(const n of cuts){if(n<a||n>b)continue;if(a<n)out.push([a,n-1]);a=n+1;}if(a<=b)out.push([a,b]);return out});
  removedSerials=keys.map(editionOf).filter(Boolean);
 }else{
  let remaining=count;const keep=finishOf(protect)===f&&!editionOf(protect)?Number(protect.split(':u')[1]):0;
  const kept=[];
  for(let i=runs.length-1;i>=0;i--){
   const [a,b]=runs[i];
   if(keep>=a&&keep<=b){
    const above=Math.min(remaining,b-keep);remaining-=above;
    const below=Math.min(remaining,keep-a);remaining-=below;
    kept.push([keep,b-above]);if(a<=keep-1-below)kept.push([a,keep-1-below]);
   }else{const spent=Math.min(remaining,b-a+1);remaining-=spent;if(a<=b-spent)kept.push([a,b-spent]);}
  }
  runs=kept.reverse();
  removedSerials=remaining?[...serials].filter(n=>keyOf(f,'s',n)!==protect).sort((a,b)=>a<0?(b<0?a-b:-1):b<0?1:b-a).slice(0,remaining):[];
  if(removedSerials.length!==remaining)throw Error('Keep the copy you are training.');
 }
 const cut=new Set(removedSerials);
 card.paperStock={...card.paperStock,[f]:{last:stock.last,runs}};
 if(cut.size){
  card.serials={...card.serials};card.serials[f]=serials.filter(n=>!cut.has(n));
  if(!card.serials[f].length)delete card.serials[f];
  if(!Object.keys(card.serials).length)delete card.serials;
 }
 card.copies-=count;if(f!=='standard')card[f+'Copies']-=count;
 for(const key of Object.keys(card.prints||{}))if(!hasCopy(card,key))writeMark(card,key,null);
 if(old&&!hasCopy(card,old)){
  delete card.leadCopy;const next=leadCopy(card);
  if(next){
   const mark={...card.prints?.[next]};setTraining(w,card.id,mark.training);delete mark.training;writeMark(card,next,mark);card.leadCopy=next;
  }else if(!keepLegacyTraining&&w.training?.[card.id])setTraining(w,card.id,null);
 }else if(old)card.leadCopy=old;
}
export function receiveCopies(card,w,finish,snapshots,serials,count){
 anchorCopy(card,w);
 const existed=card.copies>0,stock=shelf(card,finish),newKeys=[];
 const serialAt=new Set(serials);
 let next=stock.last;
 for(const snapshot of snapshots){
  const edition=editionOf(snapshot.key);
  newKeys.push(edition&&serialAt.has(edition)?keyOf(finish,'s',edition):keyOf(finish,'u',++next));
 }
 card.copies+=count;if(finish!=='standard')card[finish+'Copies']=(card[finish+'Copies']||0)+count;
 if(serials.length)card.serials={...card.serials,[finish]:[...numbers(card,finish),...serials]};
 snapshots.forEach((snapshot,i)=>{
  const {key,...mark}=snapshot;writeMark(card,newKeys[i],mark);
 });
 if(!existed&&snapshots.length){
  const lead=leadCopy(card),mark={...card.prints?.[lead]};
  setTraining(w,card.id,mark.training);delete mark.training;writeMark(card,lead,mark);card.leadCopy=lead;
 }
}
export function copyPages(card,page,size=12){
 const list=[];let offset=page*size;
 for(const finish of Object.keys(finishLabels)){
  const count=finishCount(card,finish);
  if(offset>=count){offset-=count;continue;}
  for(let i=offset;i<count&&list.length<size;i++)list.push(copyAt(card,finish,i));
  offset=0;if(list.length===size)break;
 }
 return list;
}
