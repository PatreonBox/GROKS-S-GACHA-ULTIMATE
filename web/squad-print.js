import {bestFinish,finishLabels} from './card-finishes.js';
import {editionOf,preferredCopy,finishOf} from './card-copies.js';
import {copiesByFinish} from './trade-rules.js';

export function squadPrint(card,preferred){
 const key=preferredCopy(card,preferred);
 const mark=card?.prints?.[key];
 return {finish:finishOf(key)||bestFinish(card),edition:editionOf(key),...(mark?.condition?{paper:{condition:mark.condition,corners:mark.corners,tearCorner:mark.tearCorner}}:{})};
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
