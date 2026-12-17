import {reject,isUuid} from './game-http.mjs';
import {unbannedSql} from './ban-status.mjs';

export function playerReports(sql,owner,admin,input,now=Date.now()){
 const {op,target,details,id}=input||{};
 if(op==='report'){
  const me=sql.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get(owner)?.player_id;
  if(!me||!isUuid(target)||target===me||!sql.prepare(`SELECT 1 FROM game_profiles p
   WHERE player_id=? AND coalesce(json_extract(p.wallet,'$.profileHidden'),0)=0 AND ${unbannedSql('p')}`).get(target))
   reject('Choose a visible player profile.',404);
  const reason=typeof details==='string'?details.trim():'';
  if(reason.length<8||reason.length>500)reject('Describe what happened in 8–500 characters.');
  const recent=sql.prepare('SELECT target FROM game_player_reports WHERE reporter=? AND created>?').all(me,now-86400000);
  if(recent.length>=5||recent.some(r=>r.target===target))reject('You can report a player once per day, up to five reports per day.',429);
  sql.prepare('INSERT INTO game_player_reports(reporter,target,reason,created) VALUES (?,?,?,?)').run(me,target,reason,now);
  return {received:true};
 }
 if(!admin)reject('Unavailable.',403);
 if(op==='review'&&Number.isSafeInteger(id))
  sql.prepare('UPDATE game_player_reports SET reviewed=? WHERE id=? AND reviewed IS NULL').run(now,id);
 else if(op!=='list')reject('Choose a report.');
 return {reports:sql.prepare(`SELECT r.id,r.target,r.reason,r.created,COALESCE(d.username,s.alias,'Player') AS name
  FROM game_player_reports r JOIN game_profiles p ON p.player_id=r.target
  LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
  LEFT JOIN game_scores s ON s.player_id=r.target
  WHERE r.reviewed IS NULL ORDER BY r.created LIMIT 50`).all()};
}
