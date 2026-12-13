export function beforeReward(wallet) {
 return {
  achievementKeys:wallet.achievementKeysPaid||0,
  playerXp:wallet.playerXp||0,
  mana:wallet.kingdom?.mana||0,
  armyReceiptId:wallet.armyReceipt?.id,
  battleId:wallet.battle?.id,
  battleSeq:wallet.battle?.seq
 };
}

// A wallet read can include idle income or activity from another tab. Only
// report what this successful command actually awarded to the player.
export function commandReward(action,args,result,wallet,before) {
 let coins=0,gems=false,stars=false,xp=false,training=false;
 let keys=(wallet.achievementKeysPaid||0)>before.achievementKeys;
 const gainedMana=(wallet.kingdom?.mana||0)>before.mana;
 const mana=gainedMana&&(action==='kingdom.collect'||action==='kingdom.forge'||result?.mana>0);
 switch(action){
  case 'kingdom.computer.collect': stars=result?.earned>0;break;
  case 'kingdom.gem-mine.collect': gems=result?.earned>0;break;
  case 'card.claim':
   gems=result?.gems>0;
   xp=wallet.playerXp>before.playerXp;
   break;
  case 'mine.code': coins=result?.amount||0;gems=result?.gems>0;keys ||= result?.keys>0;break;
  case 'card.sellRipped': coins=result?.paid||0;break;
  case 'daily.reward.claim':
   coins=result.coins||0;
   gems=result.gems>0;
   keys ||= result.keys>0;
   break;
  case 'mine.afk.claim':
   coins=result.coins;
   break;
  case 'demon.keys.claim':
  case 'demon.keys.buy':
   keys ||= result?.keys>0;
   break;
  case 'arena.move': {
   const battle=wallet.battle;
   if(!battle||battle.id!==before.battleId||battle.seq===before.battleSeq)break;
   coins=(battle.campaignReceipt?.coins||0)+(battle.events||[]).reduce((sum,event)=>sum+(event.kind==='knockout'?event.amount||0:0),0);
   xp=wallet.playerXp>before.playerXp;
   keys ||= battle.campaignReceipt?.demonKeys>0;
   break;
  }
  case 'army.finish':
   if(before.armyReceiptId===args.id)break;
   coins=result?.coins||0;
   gems=result?.gems>0;
   xp=wallet.playerXp>before.playerXp;
   keys ||= result?.demonKeys>0;
   break;
  case 'drill.finish': training=result?.gained>0;xp=result?.playerXpEarned>0;break;
  case 'difficulty.finish': training=result?.gained>0||result?.growth?.xp>0;xp=result?.playerXpEarned>0;break;
  case 'remix.finish':
  case 'remix.checkpoint':
   xp=result?.playerXpEarned>0;
   keys ||= result?.demonKeys>0;
   break;
 }
 const coin=coins>0,gemPickup=gems&&action==='kingdom.gem-mine.collect';
 const bonus=!coin&&[gems,stars,xp,training,keys,mana].filter(Boolean).length>=2;
 return bonus||keys||mana||coin||stars||gemPickup?{bonus,keys:Boolean(keys),...(gemPickup?{gems:true}:{}),...(mana?{mana:true}:{}),...(coin?{coin:true}:{}),...(stars?{stars:true}:{})}:undefined;
}
