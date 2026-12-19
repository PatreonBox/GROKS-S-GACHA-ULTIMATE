import {normalizeWallet} from '../web/pack-engine.js';
import {settleMine} from '../web/mine-economy.js';
import {maxPlayerLevel,playerProgress,playerXpAtLevel} from '../web/player-progression.js';
import {directoryPlayer,findPlayer,searchPlayers} from './player-directory.mjs';
import {isUuid,one,reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {seedAchievements,updateAchievements} from './progression.mjs';
import {discoveredVisitors} from './kingdom-visitors.mjs';
import {validCoinAmount} from '../web/coin-economy.js';
import {initDemonKeys,keyLimit,rewardDemonKeys} from '../web/demon-keys.js';
import {maxBanMinutes} from '../web/admin-rules.js';
import {activeBan} from './ban-status.mjs';
import {setLuckOverride} from './admin-luck.mjs';
import {resetWallet,clearPlayerProgress,resetKingdomOption} from './save-reset.mjs';
import {validGemAmount} from '../web/card-economy.js';
import {changeProgress,progressActions,progressView,progressTarget,validateProgress} from './player-progress-admin.mjs';
import {rankingVersion} from './player-rankings.mjs';

function managePlayer(record,change){
 const wallet=normalizeWallet(JSON.parse(record.wallet));
 initDemonKeys(wallet);
 return {...directoryPlayer(record),...progressView(wallet),...(change?{change}:{}),discordId:record.discord_id,coins:wallet.coins,demonKeys:wallet.demonKeys,luck:wallet.luck||0,
  luckOverride:wallet.luckOverride??null,...(activeBan(record)||{bannedAt:null,bannedUntil:null})};
}

const byWrite='EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND last_request=?)';

async function moderate(db,actor,body,getPool){
 const {id,action,amount,requestId}=body;
 const durationMinutes=body.durationMinutes??null;
 if(!isUuid(id)||!isUuid(requestId)||id===actor.player_id)reject('Choose another player.');
 const progress=progressActions.includes(action);
 if(progress)validateProgress(body);
 if(action==='gems'&&!validGemAmount(amount))reject('Choose a valid nonnegative diamond balance.');
 if(action==='mana'&&(!Number.isSafeInteger(amount)||amount<0))reject('Choose a nonnegative whole Mana Orb balance.');
 if(action==='setKeys'&&(!Number.isSafeInteger(amount)||amount<0||amount>keyLimit))reject('Choose a valid whole Demon Key balance.');
 if(!progress&&!['level','coins','gems','mana','setKeys','demonKeys','luck','ban','unban','reset'].includes(action))reject('Choose a valid player action.');
 const reset=action==='reset';
 if(reset&&body.confirmation!=='RESET')reject('Type RESET to confirm this player’s save reset.');
 const resetKingdom=reset&&resetKingdomOption(body.resetKingdom);
 if(action==='ban'&&durationMinutes!==null&&(!Number.isSafeInteger(durationMinutes)||durationMinutes<1||durationMinutes>maxBanMinutes))
  reject('Enter a ban duration between 1 minute and 365 days.');
 if(action==='coins'&&!validCoinAmount(amount))reject('Enter a coin amount with at most one decimal place.');
 if(action==='demonKeys'&&(!Number.isSafeInteger(amount)||amount<1))reject('Enter a positive whole Demon Key amount.');
 if(action==='level'&&(!Number.isSafeInteger(amount)||amount<0))reject('Enter a valid whole number.');
 if(action==='level'&&(amount>maxPlayerLevel||!Number.isSafeInteger(playerXpAtLevel(amount))))reject('Enter a level within the game limit.');
 for(let attempt=0;attempt<4;attempt++){
  const record=await findPlayer(db,id);
  if(!record||!record.owner.startsWith('discord:'))reject('Player not found.',404);
  const previous=await one(db,'SELECT player_id,action,result FROM game_admin_player_actions WHERE admin_id=? AND request_id=?',actor.player_id,requestId);
  if(previous){
   const saved=JSON.parse(previous.result);
   if(previous.player_id!==id||previous.action!==action||
    progress&&(saved.amount!==amount||saved.target!==progressTarget(body))||
    ['demonKeys','luck','mana','gems','setKeys'].includes(action)&&saved.amount!==amount||
    ['level','coins'].includes(action)&&saved.value!==amount||
    action==='ban'&&(saved.durationMinutes??null)!==durationMinutes||reset&&(saved.resetKingdom??true)!==resetKingdom)
    reject('This request has already been used.',409);
   return managePlayer(await findPlayer(db,id),progress?saved:undefined);
  }
  const now=Date.now(),writeId=crypto.randomUUID(),previousWallet=normalizeWallet(JSON.parse(record.wallet));
  const wallet=reset?resetWallet(previousWallet,resetKingdom,now):previousWallet;
  if(reset){
   wallet.cardsRevision=record.revision+1;
  }
  const result={previous:action==='coins'?wallet.coins:action==='level'||reset?playerProgress(previousWallet.playerXp).level:record.banned_at};
  if(reset)result.resetKingdom=resetKingdom;
  let banned=record.banned_at,until=record.banned_until;
  if(progress)Object.assign(result,await changeProgress(db,id,wallet,body,now,getPool));
  if(['mana','gems','setKeys'].includes(action)){
   initDemonKeys(wallet);
   const field=action==='setKeys'?'demonKeys':action;
   result.previous=action==='mana'?wallet.kingdom?.mana||0:wallet[field];
   result.amount=amount;result.value=amount;
   if(action==='mana')wallet.kingdom={...wallet.kingdom,mana:amount};
   else wallet[field]=amount;
  }
  if(action==='level'){
   await seedAchievements(db,id,wallet,now);
   updateAchievements(wallet,{visitors:discoveredVisitors(wallet,now).length},now);
   wallet.playerXp=playerXpAtLevel(amount);
  }
  if(action==='coins'){settleMine(wallet,now);wallet.coins=amount;}
  if(action==='demonKeys'){
   initDemonKeys(wallet);
   if(amount>keyLimit-wallet.demonKeys)reject('This grant would exceed the player’s Demon Key balance limit.');
   result.previous=wallet.demonKeys;
   result.amount=amount;
   rewardDemonKeys(wallet,amount);
  }
  if(action==='luck'){
   result.previous=wallet.luckOverride??null;result.amount=amount;
   setLuckOverride(wallet,amount);
  }
  if(action==='ban'){
   banned=activeBan(record,now)?.bannedAt??now;
   until=durationMinutes===null?null:now+durationMinutes*60_000;
   result.durationMinutes=durationMinutes;result.bannedUntil=until;
  }
  if(action==='unban'){banned=null;until=null;}
  if(['level','coins','setKeys','mine'].includes(action))wallet.marketExcluded=true;
  if(!progress&&!['mana','gems','setKeys'].includes(action))result.value=reset?0:action==='demonKeys'?wallet.demonKeys:['coins','level','luck'].includes(action)?amount:banned;
  const writes=[db.prepare(`UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=?,last_request=?,ranking_xp=?,banned_at=?,banned_until=?${reset?',collection_rep=0,collection_power=0,base_power=0,power_version='+rankingVersion:''}
    WHERE player_id=? AND revision=? AND NOT EXISTS(SELECT 1 FROM game_admin_player_actions WHERE admin_id=? AND request_id=?)`)
   .bind(serializeWallet(wallet),now,writeId,wallet.playerXp||0,banned,until,id,record.revision,actor.player_id,requestId),
  db.prepare(`INSERT INTO game_admin_player_actions(admin_id,request_id,player_id,action,result,created_at)
    SELECT ?,?,?,?,?,? WHERE ${byWrite}`).bind(actor.player_id,requestId,id,action,JSON.stringify(result),now,id,writeId)];
  if(reset)writes.push(...clearPlayerProgress(db,id,now,byWrite,[id,writeId]));
  if(action==='ban')writes.push(db.prepare(`UPDATE game_trades SET status='cancelled',resolved_at=?
    WHERE status='pending' AND expires_at>? AND (sender_id=? OR recipient_id=?) AND ${byWrite}`)
   .bind(now,now,id,id,id,writeId),
   db.prepare(`UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND queued_at IS NOT NULL AND ${byWrite}`)
    .bind(id,id,writeId));
  const [updated]=await db.batch(writes);
  if(updated.meta.changes)return managePlayer(await findPlayer(db,id),progress?result:undefined);
 }
 reject('This save changed. Refresh and try again.',409);
}

export async function playerModeration(db,actor,url,body,getPool){
 if(!actor)reject('Open the game before using admin tools.',401);
 if(body)return {player:await moderate(db,actor,body,getPool)};
 const term=(url.searchParams.get('q')||'').slice(0,80);
 const players=await searchPlayers(db,term,{exclude:actor.player_id,discordOnly:true,admin:true});
 return {players:players.map(record=>managePlayer(record))};
}
