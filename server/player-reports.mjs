import {reject,isUuid} from './game-http.mjs';
import {unbannedSql} from './ban-status.mjs';

// Save only the server's chess record. No chat, session data or client PGN.
function evidence(g){
 const {id,mode,fen,moves,side,cubes,clock,end}=g;
 return JSON.stringify({id,mode,fen,moves,side,cubes,clock,end});
}
export function finishReports(sql,player,g){
 if(!g?.end||!g.opponent)return;
 const saved=sql.prepare(`SELECT report FROM game_board_reports b JOIN game_player_reports r
  ON r.id=b.report WHERE b.game=? AND r.reporter=?`).get(g.id,player);
 if(saved)sql.prepare('UPDATE game_board_reports SET snapshot=? WHERE report=?').run(evidence(g),saved.report);
}

export function playerReports(sql,owner,admin,input,now=Date.now(),adminOwner=''){
 const {op,details,id,category}=input||{};
 let target=input?.target;
 if(op==='report'||op==='chess'){
  const me=sql.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get(owner)?.player_id;
  let match;
  if(op==='chess'){
   if(!isUuid(id)||!['Cheating','Abusive chat','Stalling','Other'].includes(category))reject('Choose the game and reason.');
   const row=sql.prepare('SELECT state FROM game_board_matches WHERE player_id=?').get(me||'');
   match=row&&JSON.parse(row.state).game;
   if(!match?.opponent?.id||match.id!==id)reject('Choose a multiplayer game you played.',404);
   target=match.opponent.id;
  }
  if(!me||!isUuid(target)||target===me||!sql.prepare(`SELECT 1 FROM game_profiles p
   WHERE player_id=? AND (?=1 OR coalesce(json_extract(p.wallet,'$.profileHidden'),0)=0) AND ${unbannedSql('p')}`).get(target,match?1:0))
   reject('Choose a visible player profile.',404);
  const reason=typeof details==='string'?details.trim():'';
  if(reason.length<8||reason.length>500)reject('Describe what happened in 8–500 characters.');
  const recent=sql.prepare('SELECT target FROM game_player_reports WHERE reporter=? AND created>?').all(me,now-86400000);
  if(recent.length>=5||recent.some(r=>r.target===target))reject('You can report a player once per day, up to five reports per day.',429);
  const message=match?'Ghess · '+category+' · '+reason:reason;
  const report=sql.prepare('INSERT INTO game_player_reports(reporter,target,reason,created) VALUES (?,?,?,?)').run(me,target,message,now).lastInsertRowid;
  if(match){
   const adminId=adminOwner&&sql.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get(adminOwner)?.player_id;
   const notice=adminId?sql.prepare("INSERT INTO game_notifications(player_id,kind,created_at) VALUES(?,'discord-key-bonus',?)").run(adminId,now).lastInsertRowid:null;
   sql.prepare('INSERT INTO game_board_reports(report,game,snapshot,notification_id) VALUES(?,?,?,?)').run(report,id,evidence(match),notice);
  }
  return {received:true};
 }
 if(!admin)reject('Unavailable.',403);
 if(op==='game'&&Number.isSafeInteger(id)){
  const row=sql.prepare(`SELECT b.snapshot,r.reason,r.reporter,r.target FROM game_board_reports b
   JOIN game_player_reports r ON r.id=b.report WHERE b.report=?`).get(id);
  if(!row)reject('This report is unavailable.',404);
  const match=JSON.parse(row.snapshot);
  const user=sql.prepare(`SELECT coalesce(nullif(d.display_name,''),d.username,s.alias,'Player') AS name
   FROM game_profiles p LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
   LEFT JOIN game_scores s ON s.player_id=p.player_id WHERE p.player_id=?`);
  match.players={[match.side]:{...user.get(row.reporter),role:'Reporter'},
   [match.side==='w'?'b':'w']:{...user.get(row.target),role:'Reported'}};

  return {match,reason:row.reason,reporter:row.reporter,target:row.target};
 }
 if(op==='review'&&Number.isSafeInteger(id))
  sql.prepare('UPDATE game_player_reports SET reviewed=? WHERE id=? AND reviewed IS NULL').run(now,id);
 else if(op!=='list')reject('Choose a report.');
 return {reports:sql.prepare(`SELECT r.id,r.target,r.reason,r.created,b.report AS replay,COALESCE(d.username,s.alias,'Player') AS name
  FROM game_player_reports r JOIN game_profiles p ON p.player_id=r.target
  LEFT JOIN game_board_reports b ON b.report=r.id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
  LEFT JOIN game_scores s ON s.player_id=r.target
  WHERE r.reviewed IS NULL ORDER BY r.created LIMIT 50`).all()};
}
