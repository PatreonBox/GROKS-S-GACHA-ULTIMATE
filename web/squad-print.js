import {bestFinish,finishLabels} from './card-finishes.js';
import {copyAt,copyCondition,combatProgress,editionOf,finishCount,preferredCopy,finishOf,visiblePaper} from './card-copies.js';
import {deployedCopyPrint} from './card-serials.js';
import {copiesByFinish} from './trade-rules.js';

export function squadPrint(card,preferred){
 const key=preferredCopy(card,preferred);
 const mark=card?.prints?.[key];
 return {finish:finishOf(key)||bestFinish(card),edition:editionOf(key),...(mark?.condition?{paper:visiblePaper(mark)}:{})};
}

export function armyPrint(card,wallet,index=0){
 const print=deployedCopyPrint(card,index);
 const offset=index-(print.finish==='antimatter'?0:finishCount(card,'antimatter')+(print.finish==='standard'?finishCount(card,'holo'):0));
 const key=copyAt(card,print.finish,offset);
 const paper=visiblePaper(card.prints?.[key]);
 return {...print,training:combatProgress(card,wallet||{},key),condition:copyCondition(card,key),...(paper?{paper}:{})};
}

// Legacy ID-only squads use their best owned print. Explicit selections must still be owned.
export function squadFinishes(owned,ids,requested){
 const selected={};
 if(requested===undefined)return selected;
 if(!requested||typeof requested!=='object'||Array.isArray(requested))throw Error('Choose an owned card finish.');
 for(const [key,finish] of Object.entries(requested)){
  const id=Number(key);
  if(String(id)!==key||!ids.includes(id)||!Object.hasOwn(finishLabels,finish)||!(copiesByFinish(owned.get(id))[finish]>0))
   throw Error('Every selected finish must be in your collection.');
  selected[id]=finish;
 }
 return selected;
}
