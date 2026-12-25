import {newWallet} from '../web/game-rules.js';
import {updateAchievements} from '../web/progression-rules.js';
import {discoveredVisitors} from './kingdom-visitors.mjs';
import {reject} from './game-http.mjs';

export function resetKingdomOption(value=true){
 if(typeof value!=='boolean')reject('Choose whether to reset the Kingdom.');
 return value;
}

export function resetWallet(previous,resetKingdom=true,now=Date.now()){
 const wallet=newWallet();
 wallet.demonKeys=0;wallet.demonBanner={};wallet.progressResetAt=now;
 wallet.achievementProgress={trades:0,foilTrades:0};
 for(const field of ['redeemedCodes','legacyTransfer','profileHidden','shareArmy','shareArcade','shareKingdom','shareBestCard','shareBadges','marketExcluded','disclaimerVersion']){
  if(Object.hasOwn(previous,field))wallet[field]=previous[field];
 }
 if(!resetKingdom&&previous.kingdom){
  wallet.kingdom=previous.kingdom;wallet.keptKingdom=true;
  // Kept buildings can still meet old milestones. Their one-time prizes must
  // not repopulate the fresh wallet on its first refresh.
  const baseline=structuredClone(wallet);
  updateAchievements(baseline,{visitors:discoveredVisitors(baseline,now).length},now);
  wallet.achievementRewards=baseline.achievementRewards;
 }
 return wallet;
}

export function clearPlayerProgress(db,id,now,guard,params){
 const guarded=(sql,...args)=>db.prepare(sql+' AND '+guard).bind(...args,...params);
 return [
  ...['game_cards','game_scores','game_gacha_history','game_gacha_announcements','game_merge_history','game_arcade_scores'].map(table=>
   guarded('DELETE FROM '+table+' WHERE player_id=?',id)),
  guarded("UPDATE game_requests SET result=json_object('saveReset',1,'action',json_extract(result,'$.action')) WHERE player_id=?",id),
  guarded("UPDATE game_trades SET status='cancelled',resolved_at=? WHERE status='pending' AND (sender_id=? OR recipient_id=?)",now,id,id),
  guarded('DELETE FROM game_friendly_invites WHERE (player_a=? OR player_b=?)',id,id),
  guarded(`UPDATE game_pvp_players SET match_id=NULL WHERE match_id IN (
   SELECT id FROM game_pvp_matches WHERE finished=0 AND (? IN (player_a,player_c) OR ? IN (player_b,player_d)))`,id,id),
  guarded('DELETE FROM game_pvp_players WHERE player_id=?',id),
  guarded(`DELETE FROM game_pvp_matches WHERE (? IN (player_a,player_c) OR ? IN (player_b,player_d))
   AND NOT EXISTS(SELECT 1 FROM game_pvp_players q WHERE q.match_id=game_pvp_matches.id)`,id,id),
  guarded('DELETE FROM game_notifications WHERE player_id=?',id)
 ];
}
