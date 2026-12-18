import {isUuid,reject} from './game-http.mjs';
import {canPlayChess} from './ghess-access.mjs';

// Only numeric scores and short, coordinate-only variations come from the
// local engine. Never persist arbitrary text, HTML, FEN or a client result.
function cleanLines(lines,n){
 const bad=()=>reject('Review data is incomplete. Wait for the review to finish.');
 if(!Array.isArray(lines)||lines.length!==n+1)bad();
 return lines.map(rows=>{
  if(rows===null)return null;
  if(!Array.isArray(rows)||rows.length<1||rows.length>2)bad();
  return rows.map(row=>{
   if(!Array.isArray(row)||row.length<2||row.length>5||!Number.isInteger(row[0])||Math.abs(row[0])>32000)bad();
   for(const m of row.slice(1))if(typeof m!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))bad();
   return row;
  });
 });
}
export function publishReview(db,owner,input){
 if(!isUuid(input.id)||typeof input.deep!=='boolean')reject('Choose a finished game.');
 return db.immediate(sql=>{
  const row=sql.prepare(`SELECT p.player_id,p.banned_at,p.banned_until,json_extract(p.wallet,'$.playerXp') AS xp,m.state
   FROM game_profiles p JOIN game_board_matches m USING(player_id) WHERE p.owner=?`).get(owner);
  if(!canPlayChess(row))reject('Finish a game to share a review.',403);
  const g=JSON.parse(row.state)?.game;
  if(!g?.end||!g.moves.length||g.id!==input.id||g.mode!=='classic')reject('Only your last completed chess game can be shared.',409);
  const args=[row.player_id,g.id,Number(input.deep)];
  const prior=sql.prepare('SELECT code FROM game_board_reviews WHERE creator=? AND game=? AND deep=?').get(...args);
  if(prior)return {code:prior.code};
  const lines=cleanLines(input.lines,g.moves.length);
  // No player IDs, account names, avatars, chat, invite details or ratings.
  const match={clock:g.clock,mode:'classic',fen:g.fen,cubes:g.cubes,
   end:{winner:g.end.winner,reason:g.end.reason},bot:g.opponent?null:{side:g.side==='w'?'b':'w',level:g.difficulty},
   moves:g.moves.map(({from,to,promotion,piece,captured,san,flags,color})=>({from,to,promotion,piece,captured,san,flags,color}))};
  const code=crypto.randomUUID();
  sql.prepare('INSERT INTO game_board_reviews(code,creator,game,deep,snapshot) VALUES (?,?,?,?,?)')
   .run(code,...args,JSON.stringify({match,deep:input.deep,lines}));
  return {code};
 });
}
export function sharedReview(db,code){
 const row=isUuid(code)&&db.immediate(sql=>sql.prepare('SELECT snapshot FROM game_board_reviews WHERE code=?').get(code));
 if(!row)reject('This review link is unavailable.',404);
 return JSON.parse(row.snapshot);
}
