import {isUuid,one,reject} from './game-http.mjs';
import {unbannedSql} from './ban-status.mjs';

const ttl=60_000;
export async function updatePresence(db,player,input,now=Date.now()){
 const {active,tab,mode,watch=[]}=input||{};
 if(typeof active!=='boolean'||!isUuid(tab)||!Array.isArray(watch)||watch.length>100||!watch.every(isUuid)||
    mode!==undefined&&(!active||!['online','offline','dnd'].includes(mode)))reject('Invalid presence update.');
 if(!active){
  await db.prepare('DELETE FROM game_presence_tabs WHERE player_id=? AND tab=?').bind(player,tab).run();
  return {left:true};
 }
 const cutoff=now-ttl;
 const updates=[
  db.prepare('DELETE FROM game_presence_tabs WHERE seen<=?').bind(cutoff),
  db.prepare(`INSERT INTO game_presence_tabs(player_id,tab,seen) VALUES(?,?,?)
   ON CONFLICT(player_id,tab) DO UPDATE SET seen=excluded.seen WHERE seen<excluded.seen-3000`).bind(player,tab,now),
  db.prepare(`DELETE FROM game_presence_tabs WHERE player_id=? AND tab IN
   (SELECT tab FROM game_presence_tabs WHERE player_id=? ORDER BY seen DESC,rowid DESC LIMIT -1 OFFSET 12)`).bind(player,player)
 ];
 if(mode)updates.push(db.prepare(`INSERT INTO game_presence_modes(player_id,mode) VALUES(?,?)
  ON CONFLICT(player_id) DO UPDATE SET mode=excluded.mode`).bind(player,mode));
 await db.batch(updates);
 const own=await one(db,'SELECT mode FROM game_presence_modes WHERE player_id=?',player);
 const statuses={};
 if(watch.length){
  // Only report a public status. Never send a last-seen timestamp or a hidden preference.
  const {results}=await db.prepare(`SELECT p.player_id,COALESCE(m.mode,'online') AS mode
   FROM game_profiles p LEFT JOIN game_presence_modes m ON p.player_id=m.player_id
   WHERE p.player_id IN (SELECT value FROM json_each(?)) AND ${unbannedSql('p')}
    AND COALESCE(json_extract(p.wallet,'$.profileHidden'),0)=0 AND COALESCE(m.mode,'online')<>'offline'
    AND EXISTS(SELECT 1 FROM game_presence_tabs t WHERE t.player_id=p.player_id AND t.seen>?)`)
   .bind(JSON.stringify(watch),cutoff).all();
  for(const row of results)statuses[row.player_id]=row.mode;
 }
 return {mode:own?.mode||'online',statuses};
}
