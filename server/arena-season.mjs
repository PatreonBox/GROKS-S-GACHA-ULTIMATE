import {earnGems} from '../web/card-economy.js';
import {arenaRank,placementCount} from '../web/pvp-ranks.js';
import {seasonOne,seasonPrize} from '../web/arena-season.js';
import {gemBalance,gemTenths} from '../web/card-economy.js';
import {keyLimit,initDemonKeys,rewardDemonKeys} from '../web/demon-keys.js';
import {features} from '../web/level-access.js';
import {playerXpAtLevel} from '../web/player-progression.js';
import {serializeWallet} from './wallet-storage.mjs';
import {one} from './game-http.mjs';
const {id:season,end}=seasonOne;
const sealed=new WeakSet();
// Freeze before any post-cutoff Elo writes, even on a cold start.
export function closeSeason(db,now=Date.now()){
 if(now<end||!db.immediate||sealed.has(db))return;
 db.immediate(sql=>{
  const inserted=sql.prepare('INSERT OR IGNORE INTO arena_seasons VALUES(?,?)').run(season,end);
  if(inserted.changes)sql.prepare(`INSERT INTO arena_season_results(season,player_id,elo)
    SELECT ?,p.player_id,q.elo FROM game_profiles p JOIN game_pvp_players q USING(player_id)
    WHERE q.placements>=? AND COALESCE(json_extract(p.wallet,'$.playerXp'),0)>=?
    AND (p.banned_at IS NULL OR p.banned_at>=? OR p.banned_until<=?)`)
   .run(season,placementCount,playerXpAtLevel(features.pvp.level),end,end);
 });
 sealed.add(db);
}
// Each credit and its receipt commit together. Full wallets are retried.
export function settleSeason(db,now=Date.now()){
 if(now<end||!db.immediate)return 0;
 closeSeason(db,now);
 return db.immediate(sql=>{
  const due=sql.prepare(`SELECT s.player_id,s.elo,p.wallet FROM arena_season_results s
    JOIN game_profiles p USING(player_id) WHERE season=? AND paid_at IS NULL`).all(season);
  const update=sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?');
  const pay=sql.prepare('UPDATE arena_season_results SET paid_at=? WHERE season=? AND player_id=? AND paid_at IS NULL');
  let paid=0;
  for(const row of due){
   const wallet=JSON.parse(row.wallet),{keys,gems}=seasonPrize(arenaRank(row.elo));
   initDemonKeys(wallet);
   const total=gemTenths(wallet.gems)+gemTenths(gems);
   if(wallet.demonKeys>keyLimit-keys||gemTenths(gemBalance(total))!==total)continue;
   earnGems(wallet,gemTenths(gems));const credited=rewardDemonKeys(wallet,keys);
   wallet.specialKeys=(wallet.specialKeys||0)+credited;
   update.run(serializeWallet(wallet),now,row.player_id);
   pay.run(now,season,row.player_id);
   if(++paid===100)break;
  }
  return paid;
 });
}
export async function seasonReceipt(db,id,now=Date.now()){
 if(now<end||!db.immediate)return null;
 closeSeason(db,now);
 return await one(db,'SELECT elo,paid_at AS paidAt FROM arena_season_results WHERE season=? AND player_id=?',season,id)||null;
}
