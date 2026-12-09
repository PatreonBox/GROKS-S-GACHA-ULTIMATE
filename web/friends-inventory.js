import {compactStat} from './display-numbers.js';
import {statsFor} from './battle-engine.js';
import {playableCard,cardQuantity} from './card-frame.js';
import {copyCondition,editionOf,finishOf,leadCopy} from './card-copies.js';
import {impossibleCover} from './impossible-cards.js';
import {button,note} from './friends-views.js';

const cover=id=>impossibleCover(id)||'/assets/shots/'+id+'.webp';
export function socialInventory({cards,page,total,hasMore}){
 if(!cards.length)return note('No matching cards.');
 const pager=page||hasMore?'<div class="social-paging">'+button('inventory-page','Previous','left','data-by="-1" '+(page?'':'disabled'))+
  '<span>Page '+(page+1)+'</span>'+button('inventory-page','Next','right','data-by="1" '+(hasMore?'':'disabled'))+'</div>':'';
 return '<p class="social-inventory-count">'+compactStat(Number(total))+' unique cards</p><div class="social-inventory">'+cards.map(card=>{
  const key=leadCopy(card);
  const flags=cardQuantity(card.copies);
  const finishes=[card.holoCopies&&card.holoCopies+' Holo',card.antimatterCopies&&card.antimatterCopies+' Antimatter'].filter(Boolean);
  return '<article>'+playableCard({...card,edition:editionOf(key),finish:finishOf(key),paper:card.prints?.[key]},cover,{stats:statsFor(card.row,card.training,undefined,finishOf(key),copyCondition(card,key)),flags})+
   (finishes.length?'<small>'+finishes.join(' · ')+'</small>':'')+'</article>';
 }).join('')+'</div>'+pager;
}
