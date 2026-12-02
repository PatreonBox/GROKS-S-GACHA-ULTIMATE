import {isUuid,one,reject} from './game-http.mjs';

const pageSize=12,resultsPerPage=16;
const validId=id=>id==='legacy'||isUuid(id);

export function recordMerge(db,playerId,receipt,groups,command,now,guard,version,writeId){
 const bindGuard=[playerId,version,writeId];
 const writes=[db.prepare(`INSERT INTO game_merge_history(player_id,merge_id,merged_at,receipt,group_count,command)
  SELECT ?,?,?,?,?,? WHERE ${guard}`).bind(playerId,receipt.id,now,JSON.stringify(receipt),groups.length,JSON.stringify(command),...bindGuard)];
 for(let start=0;start<groups.length;start+=100){
  writes.push(db.prepare(`INSERT INTO game_merge_results(player_id,merge_id,position,outcome)
   SELECT ?,?,?+CAST(key AS INTEGER),value FROM json_each(?) WHERE ${guard}`)
   .bind(playerId,receipt.id,start,JSON.stringify(groups.slice(start,start+100)),...bindGuard));
 }
 return writes;
}

// Merge confirmations remain idempotent even after the short-lived action receipts expire.
export async function archivedMergeRequest(db,playerId,id,fingerprint){
 const row=await one(db,'SELECT command,receipt FROM game_merge_history WHERE player_id=? AND merge_id=?',playerId,id);
 if(!row?.command)return null;
 const command=JSON.parse(row.command);
 if(command.fingerprint!==fingerprint)reject('This request ID belongs to a different action.',409);
 return {preview:command.preview,merge:JSON.parse(row.receipt)};
}

export async function mergeHistory(db,playerId,params){
 const id=params.get('merge');
 if(id!==null){
  if(!validId(id))reject('Choose a valid merge.');
  const offset=params.get('offset')??'0';
  if(!/^\d{1,9}$/.test(offset))reject('Choose a valid results page.');
  const saved=await one(db,'SELECT merged_at,receipt,group_count FROM game_merge_history WHERE player_id=? AND merge_id=?',playerId,id);
  if(!saved)reject('This merge is unavailable.',404);
  const start=Number(offset);
  if(start&&start>=saved.group_count)reject('This results page is unavailable.',404);
  const {results}=await db.prepare(`SELECT outcome FROM game_merge_results WHERE player_id=? AND merge_id=? AND position>=?
   ORDER BY position LIMIT ?`).bind(playerId,id,start,resultsPerPage).all();
  return {id,mergedAt:saved.merged_at||null,receipt:JSON.parse(saved.receipt),groups:results.map(row=>JSON.parse(row.outcome)),
   total:saved.group_count,offset:start,next:start+results.length<saved.group_count?start+results.length:null};
 }
 const before=params.get('before'),args=[playerId];
 let cutoff='';
 if(before!==null){
  const [at,cursor,...rest]=before.split(':');
  if(!/^\d{1,15}$/.test(at)||!validId(cursor)||rest.length)reject('Choose a valid history page.');
  cutoff=' AND (merged_at,merge_id)<(?,?)';args.push(Number(at),cursor);
 }
 const {results}=await db.prepare(`SELECT merge_id,merged_at,receipt FROM game_merge_history WHERE player_id=?${cutoff}
  ORDER BY merged_at DESC,merge_id DESC LIMIT ?`).bind(...args,pageSize+1).all();
 const entries=results.slice(0,pageSize).map(row=>{
  const r=JSON.parse(row.receipt);
  return {id:row.merge_id,mergedAt:row.merged_at||null,mode:r.mode,count:r.count||1,gems:r.gems||0,
   from:r.from,row:r.row,finish:r.finish||(r.holo?'holo':'standard')};
 });
 const last=results[pageSize-1];
 return {entries,next:results.length>pageSize?last.merged_at+':'+last.merge_id:null};
}
