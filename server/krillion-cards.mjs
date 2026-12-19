import {finishDailyGame} from './quests.mjs';
import {updateAchievements} from './progression.mjs';
import {editionOf} from '../web/card-copies.js';
import {activeBan} from './ban-status.mjs';
import {reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {collectionPowers,updatedCollectionRep,rankingVersion} from './player-rankings.mjs';
import {browseCollection,snapshotBundle,readBundle,exchangeCards,verifyTradeSerials} from './trade-cards.mjs';
import {normalizeWallet} from '../web/pack-engine.js';
import {tradeLevel,tradePreferences,tradeUnits,copiesByFinish} from '../web/trade-rules.js';
import {playerProgress} from '../web/player-progression.js';
import {creditArcadeKeys} from '../web/arcade-keys.js';
import {impossibleCategory} from '../web/impossible-cards.js';

export const dayKey=now=>Math.floor(now/86400000);
export const playerRow=(db,id)=>db.prepare('SELECT * FROM game_profiles WHERE player_id=?').get(id);
const copyRow=(db,id,level)=>JSON.parse(db.prepare('SELECT card FROM game_cards WHERE player_id=? AND level_id=?').get(id,level)?.card||'null');
export const playsLeft=(db,id,now)=>3-(db.prepare('SELECT played FROM krillion_daily WHERE player_id=? AND day=?').get(id,dayKey(now))?.played||0);
export function checkWager(db,id,now){
 const row=playerRow(db,id);
 if(!row||activeBan(row,now)||!row.owner.startsWith('discord:'))reject('Sign in with Discord to wager.',403);
 const wallet=JSON.parse(row.wallet);
 if(playerProgress(wallet.playerXp).level<tradeLevel)reject('Reach trading level '+tradeLevel+' to wager cards.',403);
 if(!tradePreferences(wallet).enabled)reject('Enable trading before entering a card wager.');
 if(!playsLeft(db,id,now))reject('All three card wagers used. Your limit resets at midnight UTC.');
 return wallet;
}

export async function stakeChoices(db,record,url){
 const term=(url.searchParams.get('q')||'').trim().slice(0,55),page=Number(url.searchParams.get('page')||0);
 if(!Number.isInteger(page)||page<0||page>100000)reject('Choose a valid page.');
 const wallet=JSON.parse(record.wallet);
 const {results}=await db.prepare("SELECT level_id FROM game_cards WHERE player_id=? AND json_extract(card,'$.row[6]')=?").bind(record.player_id,impossibleCategory).all();
 const {cards,more}=await browseCollection(db,record.player_id,wallet,{term,page,difficulty:null,minimum:0,now:Date.now(),secretIds:results.map(x=>x.level_id)});
 return {page,more,cards:cards.map(c=>({id:c.id,title:c.title,finish:c.finish,owned:c.owned,locked:c.locked,difficulty:c.difficulty,
  copies:c.paperCopies.map(p=>({key:p.key,serial:editionOf(p.key)||null,condition:p.condition||0,value:tradeUnits({...c,condition:p.condition||0})}))}))};
}
export function stakeFor(db,id,args,now){
 const wallet=checkWager(db,id,now);
 if(typeof args.key!=='string')reject('Choose a physical copy.');
 const spec=readBundle([{id:args.id,finish:args.finish,count:1,keys:[args.key]}]);
 const [card]=snapshotBundle(spec,new Map([[args.id,copyRow(db,id,args.id)]]),wallet,0,now);
 const {title,finish,difficulty,tier,paperCopies,serials}=card;
 return {id:card.id,count:1,title,finish,difficulty,tier,paperCopies,serials,value:tradeUnits(card)};
}
export function stakeView(db,stake,viewer){
 if(!stake)return null;
 const {id,finish,title,difficulty,value,serials}=stake,card=copyRow(db,viewer,id);
 return {id,finish,title,difficulty,value,serial:serials?.[0]||null,owned:copiesByFinish(card)[finish],baseOwned:Boolean(card?.copies),key:stake.paperCopies[0].key};
}
export function balanced(players){
 const values=players.map(p=>p.stake?.value||0);
 return values.length>1&&Math.min(...values)>0&&Math.min(...values)*100>=Math.max(...values)*40;
}
export function lockWagers(db,players,now){
 if(!balanced(players))reject('The smallest wager must be worth at least 40% of the largest.');
 for(const player of players){
  const {id,stake}=player;
  const fresh=stakeFor(db,id,{...stake,key:stake.paperCopies[0].key},now);
  if(stake.value!==fresh.value)reject('A wager changed. Choose that card again.');
  verifyTradeSerials([stake],[fresh]);
  const minimum=tradePreferences(JSON.parse(playerRow(db,id).wallet)).minimum;
  if(players.some(p=>p.id!==id&&p.stake.tier<minimum))reject('A card is below a player’s minimum trade tier.');
  db.prepare('UPDATE krillion_seats SET locked_level=? WHERE player_id=?').run(stake.id,id);
  db.prepare(`INSERT INTO krillion_daily(player_id,day,played) VALUES(?,?,1)
   ON CONFLICT(player_id) DO UPDATE SET day=excluded.day,played=CASE WHEN day=excluded.day THEN played+1 ELSE 1 END`).run(id,dayKey(now));
 }
}

// This runs inside the room transition, after the row locks are released.
// All players, card editions, daily keys and the result commit together.
export function awardMatch(db,room,winner,now){
 const entrants=room.players.filter(p=>!p.bot).map(p=>({p,record:playerRow(db,p.id)}));
 if(entrants.some(e=>!e.record||activeBan(e.record,now)))return false;
 room.keys=0;
 const active=room.players.filter(p=>!p.out).sort((a,b)=>b.ft-a.ft);
 const transfers=new Map();
 if(room.wager){
  let cursor=0;
  for(const p of room.players){
   if(p.id===winner||!winner&&!p.out)continue;
   const dest=winner||active[cursor++%active.length].id;
   if(!transfers.has(dest))transfers.set(dest,[]);
   transfers.get(dest).push({...p.stake,row:copyRow(db,p.id,p.stake.id).row});
  }
 }
 for(const {p,record} of entrants){
  const won=p.id===winner||Boolean(room.boardId&&winner&&!p.out);
  const climb=(!room.kind||room.kind==='krillion')&&!p.out&&room.prompts?.length>=5&&
   room.history?.length===room.prompts.length&&room.history.filter(h=>h.scores?.some(s=>s.id===p.id&&s.distance>0)).length>=3;
  if(!won&&!room.wager&&!climb)continue;
  const wallet=normalizeWallet(JSON.parse(record.wallet));
  if(climb)finishDailyGame(wallet,p.id,'krillion',now);
  const version=record.revision+1;
  if(won&&(room.kind==='guess'?room.finalPick===room.secret&&!!room.finalPick:room.kind==='orb'||p.ft>0)){
   const game=room.kind||'krillion';
   wallet.arcadeWins??={};wallet.arcadeWins[game]=(wallet.arcadeWins[game]||0)+1;
   const average=p.ft/(room.prompts?.length||5);
   const keys=average>=80?3:average>=50?2:1;
   const amount=creditArcadeKeys(wallet,room.kind||'krillion',room.kind==='guess'?2:room.kind==='orb'?(room.solo?1:2):keys,now);
   if(room.boardId)(room.teamKeys??={})[p.id]=amount;
   if(p.id===winner)room.keys=amount;
   updateAchievements(wallet,{},now);
  }
  if(room.wager){
   const records=db.prepare('SELECT card FROM game_cards WHERE player_id=?').all(p.id).map(x=>JSON.parse(x.card));
   const owned=new Map(records.map(c=>[c.id,c]));
   const changes=exchangeCards(wallet,owned,won||!winner&&!p.out?[]:[p.stake],transfers.get(p.id)||[],now);
   wallet.cardsRevision=version;
   const rep=updatedCollectionRep(records,changes,null),{power,basePower}=collectionPowers(records,wallet,changes);
   db.prepare('UPDATE game_profiles SET collection_rep=?,collection_power=?,base_power=?,power_version=? WHERE player_id=?').run(rep,power,basePower,rankingVersion,p.id);
   const put=db.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?) ON CONFLICT(player_id,level_id) DO UPDATE SET card=excluded.card');
   for(const c of changes.values())put.run(p.id,c.id,JSON.stringify(c));
  }
  db.prepare('UPDATE game_profiles SET wallet=?,revision=?,last_request=?,updated_at=? WHERE player_id=?')
    .run(serializeWallet(wallet),version,crypto.randomUUID(),now,p.id);
 }
 return true;
}
