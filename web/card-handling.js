import {changeCoins,coinsFromSalePoints,coinLimit} from './coin-economy.js';
import {isLocked,isFavorite,setFavorite,bendPaper,handlePaperGesture,chooseCopy,copyCondition,finishOf,hasCopy,printValue,takeCopies} from './card-copies.js';
import {combatPower,statsFor} from './battle-engine.js';
import {tradeUnits} from './trade-rules.js';

export const mintUnits=(card,finish)=>tradeUnits({basePower:combatPower(statsFor(card.row)),finish});
export const rippedSaleCoins=(card,key)=>coinsFromSalePoints(printValue(mintUnits(card,finishOf(key)),3));
export function handleOwnedCopy(action,{w,records,args,changes,now}){
 const card=records.find(item=>item.id===args.id);
 if(!hasCopy(card,args.copy))throw Error('This copy is no longer in your collection.');
 if(!Number.isSafeInteger(args.revision)||args.revision!==(w.cardsRevision||0))throw Error('Your collection changed. Reopen the viewer to see the current copy.');
 if(action==='favorite'){
  setFavorite(card,args.copy,args.locked,args.favorite);
  changes.set(card.id,card);
  return {card,paid:0};
 }
 if(isLocked(card,args.copy)&&['bend','break','sell'].includes(action))
  throw Error(isFavorite(card,args.copy)?'This favorite is locked. Unlock the copy first.':'This copy is locked. Unlock it first.');
 if(Object.values(w.drills||{}).some(d=>d.id===card.id)||w.armyRun?.players?.some(p=>p.row?.[0]===card.id)||
  (w.battle?.status==='active'&&w.battle.allies.some(p=>p.id===card.id))||(w.injuries?.[card.id]||0)>now)
  throw Error('Finish this card’s activity or recovery before changing it.');
 let paid=0;
 if(action==='bend')bendPaper(card,w,args.copy,args);
 if((action==='touch'||action==='break')&&!handlePaperGesture(action,card,w,args.copy,args))return {card,paid};
 if(action==='select')chooseCopy(card,w,args.copy);
 if(action==='sell'){
  if(copyCondition(card,args.copy)!==3||args.confirmed!==true)throw Error('Only a ripped copy can be sold. Confirm the sale.');
  const finish=finishOf(args.copy);
  paid=rippedSaleCoins(card,args.copy);
  if(paid>coinLimit-(w.coins||0))throw Error('Spend some coins to make room for the sale.');
  takeCopies(card,w,finish,1,{keys:[args.copy]});
  changeCoins(w,paid);
  if(!card.copies){
   if(w.squad)w.squad=w.squad.filter(id=>id!==card.id);
   if(w.squadFinishes)delete w.squadFinishes[card.id];
   if(w.showcaseCards)w.showcaseCards=w.showcaseCards.filter(id=>id!==card.id);
  }
 }
 changes.set(card.id,card);
 return {card,paid,...(action==='sell'?{saleCurrency:'coins'}:{})};
}
