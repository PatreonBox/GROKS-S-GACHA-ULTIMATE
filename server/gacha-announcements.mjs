import {cardRarities,cardRarity} from '../web/card-rarity.js';
import {unbannedSql} from './ban-status.mjs';

const limit=20;
const ancient=cardRarities.find(rarity=>rarity.id==='ancient').index;
const coinFilter="json_extract(card,'$.coinPack')=1";
const bannerFilter="json_extract(card,'$.rarity')!='ancient'";
const exotic=cardRarities.find(rarity=>rarity.id==='exotic').index;

export function announceGachaOpening(db,playerId,opening,now,guard,version,writeId){
 const coinPack=opening.coinCost>0;
 const holos=new Set(opening.holos),antimatters=new Set(opening.antimatters),cards=[];
 for(const [drawIndex,row] of opening.rows.entries()){
  const rarity=cardRarity(row,row[10]||0);
  if(rarity.index<(coinPack?ancient:exotic))continue;
  const finish=antimatters.has(drawIndex)?'antimatter':holos.has(drawIndex)?'holo':'standard';
  cards.push({drawIndex,id:row[0],name:row[1],difficulty:row[6],rank:row[10]||0,rarity:rarity.id,finish,...(coinPack?{coinPack:true}:{})});
 }
 if(!cards.length)return [];
 // Keep the latest twenty eligible entries for each feed independently.
 const keep=new Set([...cards.slice(-limit),...cards.filter(c=>c.rarity!=='ancient').slice(-limit)]);
 const args=[playerId,version,writeId];
 return [
  db.prepare(`INSERT INTO game_gacha_announcements(player_id,opening_id,draw_index,announced_at,card)
   SELECT ?,?,json_extract(value,'$.drawIndex'),?,value FROM json_each(?) WHERE ${guard}
   ORDER BY key ON CONFLICT(player_id,opening_id,draw_index) DO NOTHING`)
   .bind(playerId,opening.id,now,JSON.stringify(cards.filter(c=>keep.has(c))),...args),
  db.prepare(`DELETE FROM game_gacha_announcements WHERE ${guard}
   AND id NOT IN (SELECT id FROM game_gacha_announcements WHERE ${coinFilter} ORDER BY id DESC LIMIT ?)
   AND id NOT IN (SELECT id FROM game_gacha_announcements WHERE ${bannerFilter} ORDER BY id DESC LIMIT ?)
  `).bind(...args,limit,limit)
 ];
}

export function removeGachaAnnouncements(db,playerId,{id,all,coinPack},admin,guard,version,writeId){
 const conditions=[guard],args=[playerId,version,writeId];
 if(coinPack)conditions.push(coinFilter);
 if(!(admin&&(all||id))){
  conditions.push('player_id=?');args.push(playerId);
 }
 if(id){
  conditions.push('id=?');args.push(id);
 }
 return db.prepare('DELETE FROM game_gacha_announcements WHERE '+conditions.join(' AND ')).bind(...args);
}

export async function gachaAnnouncements(db,record,admin,coinPack=false){
 const {results}=await db.prepare(`SELECT a.id,a.player_id,a.announced_at,a.card,
   COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),NULLIF(s.alias,''),'Player ' || substr(p.player_id,-4)) AS name
  FROM game_gacha_announcements a JOIN game_profiles p ON p.player_id=a.player_id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:' || d.discord_id
  LEFT JOIN game_scores s ON s.player_id=a.player_id
  WHERE ${unbannedSql('p')} AND ${coinPack?coinFilter:bannerFilter} ORDER BY a.id DESC LIMIT ?`).bind(limit).all();
 return {entries:results.map(row=>({
  id:row.id,player:row.name,openedAt:row.announced_at,card:JSON.parse(row.card),mine:row.player_id===record.player_id
 })),sharing:JSON.parse(record.wallet).shareGachaPulls!==false,admin};
}
