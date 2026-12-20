import {orderedPull} from '../web/pack-engine.js';
import {isUuid,one,reject} from './game-http.mjs';

const pageSize=12;

export function recordGachaOpening(db,playerId,opening,now,guard,version,writeId){
 const source=opening.dailyRewardDay?'daily':opening.banner?'banners':'packs';
 return db.prepare(`INSERT INTO game_gacha_history(player_id,opening_id,opened_at,source,opening)
  SELECT ?,?,?,?,? WHERE ${guard} ON CONFLICT(player_id,opening_id) DO NOTHING`)
  .bind(playerId,opening.id,now,source,JSON.stringify(opening),playerId,version,writeId);
}

export async function gachaHistory(db,playerId,{opening,before,source}){
 if(opening!==null){
  if(!isUuid(opening))reject('Choose a valid opening.');
  const row=await one(db,'SELECT opened_at,opening FROM game_gacha_history WHERE player_id=? AND opening_id=?',playerId,opening);
  if(!row)reject('This opening is unavailable.',404);
  return {openedAt:row.opened_at||null,opening:JSON.parse(row.opening)};
 }
 if(source!==null&&!['packs','banners','daily'].includes(source))reject('Choose a valid opening source.');
 const where=['player_id=?'],args=[playerId];
 if(source){
  where.push('source=?');
  args.push(source);
 }
 if(before!==null){
  const [at,id,extra]=before.split(':');
  if(!/^\d{1,15}$/.test(at)||!isUuid(id)||extra!==undefined)reject('Choose a valid history page.');
  where.push('(opened_at,opening_id)<(?,?)');
  args.push(Number(at),id);
 }
 const {results}=await db.prepare(`SELECT opening_id,opened_at,opening FROM game_gacha_history
  WHERE ${where.join(' AND ')} ORDER BY opened_at DESC,opening_id DESC LIMIT ?`).bind(...args,pageSize+1).all();
 const entries=results.slice(0,pageSize).map(row=>{
  const run=JSON.parse(row.opening),best=orderedPull(run)[0];
  return {id:row.opening_id,openedAt:row.opened_at||null,banner:run.banner,packId:run.packId,dailyRewardDay:run.dailyRewardDay,
   quantity:run.quantity,cards:run.rows.length,keyCost:run.keyCost,specialKeyCost:run.specialKeyCost,coinCost:run.coinCost,
   guarantees:run.guarantees?.length||0,best:best&&{row:best.row,finish:best.finish}};
 });
 const last=results[pageSize-1];
 return {entries,next:results.length>pageSize?last.opened_at+':'+last.opening_id:null};
}
