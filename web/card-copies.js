import {fragments,tearPieces,tearLines,contains,height} from './paper-geometry.js';
import {bestFinish,finishLabels} from './card-finishes.js';
import {cardGrowth,cardLevelCap,xpAt} from './card-growth.js';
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
// Favorites belong to a physical print. The sparse list keeps unnumbered
// ranges compact and never marks later pulls of the same level as protected.
// Older saves marked every locked print as a favorite. Only store a separate
// list when a player has also protected some copies without starring them.
export const favoriteCopies=card=>card?.favoriteCopies??card?.lockedCopies??[];
export const isFavorite=(card,key)=>favoriteCopies(card).includes(key);
export const isLocked=(card,key)=>card?.lockedCopies?.includes(key)??false;
export const availableCount=card=>card.copies-(card.lockedCopies?.length||0);
export function availableStock(card){
 if(!card.lockedCopies?.length)return card;
 const stock={copies:availableCount(card),holoCopies:card.holoCopies||0,antimatterCopies:card.antimatterCopies||0};
 for(const key of card.lockedCopies){
  const f=finishOf(key);
  if(f!=='standard')stock[f+'Copies']--;
 }
 return stock;
}
export function setFavorite(card,key,locked,favorite=locked){
 if(!hasCopy(card,key)||typeof locked!=='boolean'||typeof favorite!=='boolean'||(favorite&&!locked))
  throw Error('Choose an owned copy. Favorites must stay locked.');
 const locks=new Set(card.lockedCopies),stars=new Set(favoriteCopies(card));
 if(locked)locks.add(key);else locks.delete(key);
 if(favorite)stars.add(key);else stars.delete(key);
 if(locks.size)card.lockedCopies=[...locks];else delete card.lockedCopies;
 if(stars.size===locks.size)delete card.favoriteCopies;else card.favoriteCopies=[...stars];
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
function copyXpFloor(card,key,progress){
 const maxed=card.maxedCopies;
 if(!maxed||!key||progress?.xp>=maxed.xp)return progress;
 const stock=maxed[finishOf(key)],serial=editionOf(key);
 const included=stock&&(serial?stock.serials.includes(serial):Number(key.split(':u')[1])<=stock.through);
 return included?{...progress,xp:maxed.xp}:progress;
}
export function copyProgress(card,w,key){
 const progress=key===leadCopy(card)?w.training?.[card.id]:card.prints?.[key]?.training;
 return copyXpFloor(card,key,progress);
}
// Combat snapshots can carry a temporary bonus. Never write it to a print or trade.
export function combatProgress(card,w,key){
 return combatBonuses(copyProgress(card,w,key),w);
}
export function combatBonuses(progress,w){
 if(!w.clanBonus?.power&&!w.clanBonus?.attack&&!w.clanBonus?.health&&!w.starHealth&&!w.starAttack)return progress;
 return {...progress,clanPower:w.clanBonus?.power||0,clanAttack:w.clanBonus?.attack||0,clanHealth:w.clanBonus?.health||0,
  starHealth:w.starHealth||0,starAttack:w.starAttack||0};
}
// A stock range can represent millions of identical prints. Group mint
// copies by finish and XP floor, then count each marked or trained copy once.
export function* printGroups(card,w){
 const lead=leadCopy(card);
 if(card.copies===1){
  yield {count:1,finish:finishOf(lead),condition:copyCondition(card,lead),progress:copyProgress(card,w,lead)};
  return;
 }
 const special=new Set(Object.keys(card.prints||{}));
 if(w.training?.[card.id])special.add(lead);
 for(const finish of Object.keys(finishLabels)){
  const count=finishCount(card,finish);
  if(!count)continue;
  const floor=card.maxedCopies?.[finish];
  let maxed=0;
  if(floor){
   const serials=new Set(floor.serials);
   for(const n of numbers(card,finish))if(serials.has(n))maxed++;
   for(const [lo,hi] of shelf(card,finish).runs)maxed+=Math.max(0,Math.min(hi,floor.through)-lo+1);
  }
  let plain=count-maxed;
  for(const key of special){
   if(finishOf(key)!==finish||!hasCopy(card,key))continue;
   if(copyXpFloor(card,key,undefined))maxed--;else plain--;
   yield {count:1,finish,condition:copyCondition(card,key),progress:copyProgress(card,w,key)};
  }
  if(plain>0)yield {count:plain,finish};
  if(maxed>0)yield {count:maxed,finish,progress:{xp:card.maxedCopies.xp}};
 }
}
export function maxOwnedCopyLevels(card,w){
 const xp=xpAt(cardLevelCap(card.row[6])),progress=w.training?.[card.id];
 const changed=!(progress?.xp>=xp);
 if(changed){
  card.leadCopy??=leadCopy(card);
  (w.training??={})[card.id]={...progress,xp};
 }
 if(card.copies===1)return changed;
 // Remember only the current stock. New unnumbered copies start above these IDs.
 const maxed={xp};
 for(const finish of Object.keys(finishLabels)){
  if(finishCount(card,finish)>0)maxed[finish]={through:shelf(card,finish).last,serials:[...numbers(card,finish)]};
 }
 if(JSON.stringify(maxed)===JSON.stringify(card.maxedCopies))return changed;
 card.maxedCopies=maxed;
 return true;
}
export const conditionNames=['Mint','Bent','Severely bent','Ripped'];
export const remainingPercent=[100,85,70,20];
export const copyCondition=(card,key)=>card.prints?.[key]?.condition||0;
export const conditionMultiplier=condition=>(remainingPercent[condition]??100)/100;
export function visiblePaper(mark,{geometry=false}={}){
 if(!mark?.condition)return undefined;
 if(geometry)return {condition:mark.condition,corners:mark.corners,tearCorner:mark.tearCorner,folds:mark.folds,pieces:mark.pieces};
 const polygons=mark.pieces?.map(p=>p.poly)||mark.lines;
 const cuts=mark.cuts||(polygons?tearLines(polygons):undefined);
 const folds=mark.folds?.map(({region,...fold})=>fold);
 return {condition:mark.condition,corners:mark.corners,tearCorner:mark.tearCorner,folds,cuts};
}
export const printValue=(mint,condition)=>Math.round(mint*remainingPercent[condition||0]/100);
export function flexStrength(card,w,key){
 const rarity=cardRarity(card.row,card.row[10]).index;
 const level=cardGrowth(copyProgress(card,w,key),card.row[6]).level;
 return (1+rarity*.07+(level-1)*.012)*({standard:1,holo:1.25,antimatter:1.65}[finishOf(key)]||1);
}
// One uninterrupted pull must overcome the stiffness of this particular print.
export const tearThreshold=strength=>Math.round(100-33/strength);
// Drag distances are measured in card widths, independently of zoom and screen size.
export function paperPullForce(reach,velocity){
 const bend=Math.min(100,Math.round(Math.max(0,reach)/.29*100));
 const snap=Math.min(1,Math.max(0,(velocity-.72)/1.55));
 const tear=Math.min(100,Math.round(Math.max(0,reach-.16)*(120+125*snap)));
 return {bend,tear:snap>0?tear:0};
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
  const trained=copyProgress(card,w,old);
  if(trained)previous.training={...trained};else delete previous.training;
  writeMark(card,old,previous);
  const selected={...card.prints?.[key]};
  setTraining(w,card.id,copyXpFloor(card,key,selected.training));delete selected.training;writeMark(card,key,selected);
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
// The Touch preview always springs back. Permanent handling is enabled in Break Card mode.
export function handlePaperGesture(action,card,w,key,args){
 const {x,y,angle,force,depth}=args;
 if(!Number.isFinite(x)||x<0||x>100||!Number.isFinite(y)||y<0||y>height||
  !Number.isInteger(angle)||Math.abs(angle)>180||!Number.isInteger(force)||force<1||force>100||![1,-1].includes(depth))
  throw Error('Choose a point and drag on the card.');
 if(action==='touch')return null;
 const mark={...card.prints?.[key]},strength=flexStrength(card,w,key);
 if(mark.condition!==3&&args.confirmed!==true)throw Error('Confirm breaking this copy.');
 if(args.fold!==true){
  if(force<tearThreshold(strength))return null;
  const curve=args.curve??0;
  if(!Number.isFinite(curve)||Math.abs(curve)>18)throw Error('Choose a stroke on the card.');
  const pieces=fragments(mark),count=(mark.breaks||(mark.condition===3?1:0))+1;
  const next=tearPieces(pieces,{x,y,angle,curve},count);
  if(next===pieces)return null;
  mark.breaks=Math.min(1000000,count);mark.pieces=next;mark.condition=3;
  delete mark.tension;
 }else{
  if(force<55)return null;
  let region;
  if(mark.condition===3){
   region=fragments(mark).find(piece=>contains(piece.poly,x,y))?.poly;
   if(!region)return null;
  }
  const stress=Math.max(1,Math.round((force-38)*1.16/strength));
  mark.wear=Math.min(375,(mark.wear||0)+stress);
  mark.flexes=Math.min(1000000,(mark.flexes||0)+1);
  mark.condition=Math.max(mark.condition||0,mark.wear>=210?2:mark.wear>=100?1:0);
  if(mark.condition){
   const folds=[...(mark.folds||[])],same=folds.findIndex(f=>(!region||f.region&&contains(region,f.x,f.y))&&Math.hypot(x-f.x,y-f.y)<6&&Math.abs(Math.sin((angle-f.angle)*Math.PI/180))<.32);
   const previous=same<0?0:folds.splice(same,1)[0].depth;
   folds.push({...(region?{region}:{}),x:Math.round(x*10)/10,y:Math.round(y*10)/10,angle,side:1,inset:Math.min(21,8+force*.12),
    depth:Math.round(Math.max(-77,Math.min(77,previous+depth*stress*(mark.condition>=2?1.32:.88))))});
   mark.folds=folds.slice(-12);
  }
 }
 card.leadCopy??=leadCopy(card);writeMark(card,key,mark);
 return mark;
}
export function picksToSpend(card,f,count,{excluded=new Set(),skip=0}={}){
 const out=[],stock=shelf(card,f);
 if(card.lockedCopies?.length)excluded=new Set([...excluded,...card.lockedCopies]);
 // Skip whole stretches of eligible unnumbered stock, even in a very large collection.
 const holes=[...excluded].filter(key=>key.startsWith(f+':u')).map(key=>Number(key.split(':u')[1])).sort((a,b)=>b-a);
 let hole=0;
 function appendRange(lo,hi){
  const skipped=Math.min(skip,Math.max(0,hi-lo+1));
  skip-=skipped;
  for(let n=hi-skipped;n>=lo&&out.length<count;n--)out.push(keyOf(f,'u',n));
 }
 for(let i=stock.runs.length-1;i>=0&&out.length<count;i--){
  let [lo,hi]=stock.runs[i];
  while(hole<holes.length&&holes[hole]>hi)hole++;
  while(hole<holes.length&&holes[hole]>=lo&&out.length<count){
   appendRange(holes[hole]+1,hi);
   hi=holes[hole++]-1;
  }
  appendRange(lo,hi);
 }
 if(out.length<count){
  const sorted=[...numbers(card,f)].sort((a,b)=>a<0?(b<0?a-b:-1):b<0?1:b-a);
  for(const n of sorted){
   const key=keyOf(f,'s',n);
   if(excluded.has(key))continue;
   if(skip){skip--;continue;}
   out.push(key);
   if(out.length===count)break;
  }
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
  if(keys.some(k=>isLocked(card,k)))throw Error('Unlock the protected copy or favorite before using it.');
  if(keys.length!==count||new Set(keys).size!==count||keys.some(k=>finishOf(k)!==f||!hasCopy(card,k)||k===protect))throw Error('The selected copy is unavailable.');
  const cuts=keys.filter(k=>!editionOf(k)).map(k=>Number(k.split(':u')[1])).sort((a,b)=>a-b);
  runs=runs.flatMap(([a,b])=>{const out=[];for(const n of cuts){if(n<a||n>b)continue;if(a<n)out.push([a,n-1]);a=n+1;}if(a<=b)out.push([a,b]);return out});
  removedSerials=keys.map(editionOf).filter(Boolean);
 }else{
  // Split ranges only at protected copies. Never enumerate all identical pulls.
  const excluded=new Set(card.lockedCopies);
  if(protect)excluded.add(protect);
  const protectedIds=[...excluded].filter(k=>k.startsWith(f+':u')).map(k=>Number(k.split(':u')[1])).sort((a,b)=>b-a);
  const kept=[];
  let remaining=count,hole=0;
  for(let i=runs.length-1;i>=0;i--){
   const [lo,end]=runs[i];let hi=end;
   while(hole<protectedIds.length&&protectedIds[hole]>hi)hole++;
   while(remaining&&hole<protectedIds.length&&protectedIds[hole]>=lo){
    const at=protectedIds[hole++],spent=Math.min(hi-at,remaining);
    remaining-=spent;
    if(!remaining){hi-=spent;break;}
    kept.push([at,at]);hi=at-1;
   }
   const spent=Math.min(remaining,hi-lo+1);
   remaining-=spent;
   if(hi-spent>=lo)kept.push([lo,hi-spent]);
  }
  runs=kept.reverse();
  removedSerials=remaining?[...serials].filter(n=>!excluded.has(keyOf(f,'s',n))).sort((a,b)=>a<0?(b<0?a-b:-1):b<0?1:b-a).slice(0,remaining):[];
  if(removedSerials.length!==remaining&&card.lockedCopies?.length)throw Error('Not enough unlocked copies. Favorites are protected.');
  if(removedSerials.length!==remaining)throw Error('Keep the copy you are training.');
 }
 const cut=new Set(removedSerials);
 card.paperStock={...card.paperStock,[f]:{last:stock.last,runs}};
 if(cut.size){
  card.serials={...card.serials};card.serials[f]=serials.filter(n=>!cut.has(n));
  if(!card.serials[f].length)delete card.serials[f];
  if(!Object.keys(card.serials).length)delete card.serials;
  const maxed=card.maxedCopies?.[f];
  if(maxed)card.maxedCopies={...card.maxedCopies,[f]:{...maxed,serials:maxed.serials.filter(n=>!cut.has(n))}};
 }
 card.copies-=count;if(f!=='standard')card[f+'Copies']-=count;
 if(!card.copies)delete card.maxedCopies;
 for(const key of Object.keys(card.prints||{}))if(!hasCopy(card,key))writeMark(card,key,null);
 if(old&&!hasCopy(card,old)){
  delete card.leadCopy;const next=leadCopy(card);
  if(next){
   const mark={...card.prints?.[next]};setTraining(w,card.id,copyXpFloor(card,next,mark.training));delete mark.training;writeMark(card,next,mark);card.leadCopy=next;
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
