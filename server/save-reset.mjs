import {newWallet} from '../web/game-rules.js';
import {initDemonKeys} from '../web/demon-keys.js';

export function resetWallet(previous){
 const wallet=newWallet();
 if(previous.legacyTransfer)wallet.legacyTransfer=previous.legacyTransfer;
 if(previous.dailyRewards)wallet.dailyRewards=previous.dailyRewards;
 if(previous.demonBanner){
  wallet.demonKeys=0;
  wallet.demonBanner=previous.demonBanner.keyShop?{keyShop:previous.demonBanner.keyShop}:{};
 }else initDemonKeys(wallet);
 return wallet;
}

export function clearPlayerProgress(db,id,now,guard,params){
 const guarded=(sql,...args)=>db.prepare(sql+' AND '+guard).bind(...args,...params);
 return [
  ...['game_cards','game_scores','game_gacha_history','game_merge_history'].map(table=>
   guarded('DELETE FROM '+table+' WHERE player_id=?',id)),
  guarded("UPDATE game_requests SET result=json_object('saveReset',1,'action',json_extract(result,'$.action')) "+
   "WHERE player_id=? AND COALESCE(json_extract(result,'$.action'),'')<>'daily.reward.claim'",id),
  guarded("UPDATE game_trades SET status='cancelled',resolved_at=? WHERE status='pending' AND (sender_id=? OR recipient_id=?)",now,id,id),
  guarded('DELETE FROM game_friendly_invites WHERE (player_a=? OR player_b=?)',id,id),
  guarded(`UPDATE game_pvp_players SET match_id=NULL WHERE match_id IN (
   SELECT id FROM game_pvp_matches WHERE finished=0 AND (player_a=? OR player_b=?))`,id,id),
  guarded('DELETE FROM game_pvp_players WHERE player_id=?',id),
  guarded(`DELETE FROM game_pvp_matches WHERE (player_a=? OR player_b=?)
   AND NOT EXISTS(SELECT 1 FROM game_pvp_players q WHERE q.match_id=game_pvp_matches.id)`,id,id),
  guarded('DELETE FROM game_notifications WHERE player_id=?',id)
 ];
}
