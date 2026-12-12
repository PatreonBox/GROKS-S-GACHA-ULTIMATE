import {cardRarities,cardRarity} from '../web/card-rarity.js';
import {unbannedSql} from './ban-status.mjs';

const limit=20;
const exotic=cardRarities.find(rarity=>rarity.id==='exotic').index;

export function announceGachaOpening(db,playerId,opening,now,guard,version,writeId){
 const holos=new Set(opening.holos),antimatters=new Set(opening.antimatters),cards=[];
 for(const [drawIndex,row] of opening.rows.entries()){
  const rarity=cardRarity(row,row[10]||0);
  if(rarity.index<exotic)continue;
  const finish=antimatters.has(drawIndex)?'antimatter':holos.has(drawIndex)?'holo':'standard';
  cards.push({drawIndex,id:row[0],name:row[1],difficulty:row[6],rank:row[10]||0,rarity:rarity.id,finish});
 }
 if(!cards.length)return [];
 const args=[playerId,version,writeId];
 return [
  db.prepare(`INSERT INTO game_gacha_announcements(player_id,opening_id,draw_index,announced_at,card)
   SELECT ?,?,json_extract(value,'$.drawIndex'),?,value FROM json_each(?) WHERE ${guard}
   ORDER BY key ON CONFLICT(player_id,opening_id,draw_index) DO NOTHING`)
   .bind(playerId,opening.id,now,JSON.stringify(cards.slice(-limit)),...args),
  db.prepare(`DELETE FROM game_gacha_announcements WHERE ${guard} AND id IN (
   SELECT id FROM game_gacha_announcements ORDER BY id DESC LIMIT -1 OFFSET ?
  )`).bind(...args,limit)
 ];
}

export function removeGachaAnnouncements(db,playerId,{id,all},admin,guard,version,writeId){
 const conditions=[guard],args=[playerId,version,writeId];
 if(!(admin&&(all||id))){
  conditions.push('player_id=?');args.push(playerId);
 }
 if(id){
  conditions.push('id=?');args.push(id);
 }
 return db.prepare('DELETE FROM game_gacha_announcements WHERE '+conditions.join(' AND ')).bind(...args);
}

export async function gachaAnnouncements(db,record,admin){
 const {results}=await db.prepare(`SELECT a.id,a.player_id,a.announced_at,a.card,
   COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),NULLIF(s.alias,''),'Player ' || substr(p.player_id,-4)) AS name
  FROM game_gacha_announcements a JOIN game_profiles p ON p.player_id=a.player_id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:' || d.discord_id
  LEFT JOIN game_scores s ON s.player_id=a.player_id
  WHERE ${unbannedSql('p')} ORDER BY a.id DESC LIMIT ?`).bind(limit).all();
 return {entries:results.map(row=>({
  id:row.id,player:row.name,openedAt:row.announced_at,card:JSON.parse(row.card),mine:row.player_id===record.player_id
 })),sharing:JSON.parse(record.wallet).shareGachaPulls!==false,admin};
}
