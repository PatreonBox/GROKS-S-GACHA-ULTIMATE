import {one,reject} from './game-http.mjs';
import {placementCount} from '../web/pvp-ranks.js';
import {applyMove,arenaCard,duelResult,legalMove,newDuel,placementMove,squadStrength,turnMs} from '../web/pvp-rules.js';

const staleMs=30000;
const stats=row=>({elo:row?.elo||0,wins:row?.wins||0,losses:row?.losses||0,placements:row?.placements||0});
export async function arenaStats(db,id){
 return stats(await one(db,'SELECT elo,wins,losses,placements FROM game_pvp_players WHERE player_id=?',id));
}
const player=(db,id)=>one(db,'SELECT * FROM game_pvp_players WHERE player_id=?',id);
const randomIndex=n=>Math.floor(Math.random()*n);
async function deckFor(db,record,{inventory,getPool}){
 const wallet=JSON.parse(record.wallet),owned=new Map((await inventory(db,record.player_id))
  .filter(card=>card.copies>0&&Array.isArray(card.row)).map(card=>[card.id,card.row]));
 const chosen=new Map();
 for(const id of wallet.squad||[])if(owned.has(id))chosen.set(id,arenaCard(owned.get(id),wallet.training?.[id]));
 for(const [id,row] of owned){
  if(chosen.size>=4)break;
  if(!chosen.has(id))chosen.set(id,arenaCard(row,wallet.training?.[id]));
 }
 if(chosen.size<4){
  for(const row of await getPool('Easy')){
   if(!chosen.has(row[0]))chosen.set(row[0],arenaCard(row,null,true));
   if(chosen.size===4)break;
  }
 }
 if(chosen.size!==4)reject('The arena is still loading its starter squad.',503);
 return [...chosen.values()].slice(0,4);
}
async function practiceRival(cards,getPool,placement){
 const deck=[],used=new Set();
 for(const card of cards){
  const pool=await getPool(card.difficulty),start=randomIndex(pool.length);
  let row=pool[start];
  for(let n=0;n<Math.min(pool.length,8)&&used.has(row[0]);n++)row=pool[(start+n+1)%pool.length];
  used.add(row[0]);
  const rival=arenaCard(row,null),scale=.98+placement*.022;
  rival.maxHp=rival.hp=Math.round(card.maxHp*scale);rival.attack=Math.round(card.attack*scale);
  deck.push(rival);
 }
 const prefix=['violet','nova','pixel','cobalt','orb','mint','lunar','static','koi','echo','atlas','moss'];
 const suffix=['skip','byte','dash','relay','wisp','runner','tempo','shift','loop','arc','orbit','wave'];
 return {alias:prefix[randomIndex(prefix.length)]+'_'+suffix[randomIndex(suffix.length)]+randomIndex(100),cards:deck};
}
const asSide=row=>({alias:row.alias,elo:row.elo,cards:JSON.parse(row.deck)});
function matchesSql(placement){
 return placement?'match_id IS NULL AND queued_at IS NULL AND placements<?':
  'match_id IS NULL AND queued_at IS NOT NULL AND seen_at>=?';
}
async function openMatch(db,a,b,sideB,now){
 const id=crypto.randomUUID(),placement=!b;
 const first=placement?0:randomIndex(2),state=newDuel([asSide(a),sideB],first);
 state.placement=placement;state.tiebreak=1-first;
 const eligible=matchesSql(placement),bound=placement?placementCount:now-staleMs;
 const guard='EXISTS(SELECT 1 FROM game_pvp_players WHERE player_id=? AND '+eligible+')';
 const insert=db.prepare('INSERT INTO game_pvp_matches(id,player_a,player_b,state,deadline) SELECT ?,?,?,?,? WHERE '+guard+(b?' AND '+guard:''))
  .bind(id,a.player_id,b?.player_id??null,JSON.stringify(state),now+turnMs,a.player_id,bound,...(b?[b.player_id,bound]:[]));
 const bindParticipant=row=>db.prepare('UPDATE game_pvp_players SET match_id=?,queued_at=NULL WHERE player_id=? AND EXISTS(SELECT 1 FROM game_pvp_matches WHERE id=?)')
  .bind(id,row.player_id,id);
 await db.batch([insert,bindParticipant(a),...(b?[bindParticipant(b)]:[])]);
}
async function findOpponent(db,self,now){
 const since=now-staleMs;
 const {results}=await db.prepare(`SELECT q.* FROM game_pvp_players q JOIN game_profiles p USING(player_id)
  WHERE q.player_id<>? AND q.queued_at IS NOT NULL AND q.seen_at>=? AND q.match_id IS NULL
  AND p.banned_at IS NULL AND abs(q.elo-?)<=800 ORDER BY abs(q.elo-?)+3*abs(q.strength-?),q.queued_at,q.player_id`)
  .bind(self.player_id,since,self.elo,self.elo,self.strength).all();
 for(const other of results){
  const wait=Math.max(0,Math.floor((now-Math.max(self.queued_at,other.queued_at))/1000));
  if(Math.abs(other.elo-self.elo)>Math.min(800,130+wait*8)||
     Math.abs(other.strength-self.strength)>Math.min(145,35+wait*1.5))continue;
  await openMatch(db,self,other,asSide(other),now);break;
 }
}
async function commitMove(db,match,state,now){
 const token=crypto.randomUUID(),done=state.winner!==null;
 const deadline=now+(state.placement&&state.turn===1?850:turnMs);
 const update=db.prepare('UPDATE game_pvp_matches SET state=?,revision=revision+1,deadline=?,finished=?,write_token=? WHERE id=? AND revision=? AND finished=0')
  .bind(JSON.stringify(state),deadline,Number(done),token,match.id,match.revision);
 const statements=[update];
 if(done){
  for(const [seat,id] of [match.player_a,match.player_b].entries()){
   if(!id)continue;
   const win=Number(state.winner===seat);
   statements.push(db.prepare(`UPDATE game_pvp_players SET elo=?,wins=wins+?,losses=losses+?,placements=MIN(?,placements+?)
    WHERE player_id=? AND match_id=? AND EXISTS(SELECT 1 FROM game_pvp_matches WHERE id=? AND write_token=?)`)
    .bind(state.ratings[seat].after,win,1-win,placementCount,Number(state.placement),id,match.id,match.id,token));
  }
 }
 const [saved]=await db.batch(statements);
 return Boolean(saved.meta.changes);
}
async function readMatch(db,row,now){
 let match=await one(db,'SELECT * FROM game_pvp_matches WHERE id=? AND (player_a=? OR player_b=?)',row.match_id,row.player_id,row.player_id);
 if(!match)reject('This match is unavailable.',404);
 if(!match.finished&&now>=match.deadline){
  const state=JSON.parse(match.state);
  if(state.placement&&state.turn===1)applyMove(state,placementMove(state));
  else duelResult(state,1-state.turn,'Turn timer expired');
  await commitMove(db,match,state,now);
  match=await one(db,'SELECT * FROM game_pvp_matches WHERE id=?',match.id);
 }
 return match;
}
export async function pvpArena(db,record,body,services){
 if(!record)reject('Open the game to start your save.',401);
 const id=record.player_id,now=Date.now(),command=body?.action||'status';
 if(!['status','join','leave','move','forfeit','dismiss'].includes(command))reject('Unknown arena action.');
 await db.prepare('INSERT OR IGNORE INTO game_pvp_players(player_id) VALUES(?)').bind(id).run();
 let row=await player(db,id);
 if(!row.match_id&&row.queued_at!==null&&row.seen_at<now-staleMs){
  await db.prepare('UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND match_id IS NULL AND seen_at<?').bind(id,now-staleMs).run();
  row=await player(db,id);
 }
 if(command==='join'&&!row.match_id&&row.queued_at===null){
  const deck=await deckFor(db,record,services),placement=row.placements<placementCount;
  const account=await one(db,"SELECT username FROM game_discord_profiles WHERE 'discord:'||discord_id=?",record.owner);
  const alias=account?.username||(await one(db,'SELECT alias FROM game_scores WHERE player_id=?',id))?.alias||'Player '+id.slice(-4);
  await db.prepare('UPDATE game_pvp_players SET deck=?,strength=?,alias=?,seen_at=?,queued_at=? WHERE player_id=? AND match_id IS NULL AND queued_at IS NULL')
   .bind(JSON.stringify(deck),squadStrength(deck),alias,now,placement?null:now,id).run();
  row=await player(db,id);
  if(placement&&!row.match_id){
   const rival=await practiceRival(deck,services.getPool,row.placements);
   await openMatch(db,row,null,{...rival,elo:row.elo+15+row.placements*15},now);
  }
 }
 if(command==='leave')await db.prepare('UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND match_id IS NULL').bind(id).run();
 row=await player(db,id);
 if(row.queued_at!==null&&!row.match_id){
  await db.prepare('UPDATE game_pvp_players SET seen_at=? WHERE player_id=? AND match_id IS NULL AND queued_at IS NOT NULL').bind(now,id).run();
  await findOpponent(db,row,now);row=await player(db,id);
 }
 if(row.match_id){
  let match=await readMatch(db,row,now),state=JSON.parse(match.state);
  const seat=match.player_a===id?0:1;
  if(['move','forfeit','dismiss'].includes(command)){
   if(body.match!==match.id)reject('Your arena match has changed.',409);
   if(command==='dismiss'){
    if(!match.finished)reject('Finish the match first.',409);
    await db.batch([
     db.prepare('UPDATE game_pvp_players SET match_id=NULL WHERE player_id=? AND match_id=?').bind(id,match.id),
     db.prepare(`DELETE FROM game_pvp_matches WHERE id=? AND finished=1 AND NOT EXISTS(
      SELECT 1 FROM game_pvp_players WHERE player_id IN (?,?) AND match_id=?)`).bind(match.id,match.player_a,match.player_b,match.id)
    ]);
    row=await player(db,id);
    return {status:'idle',stats:stats(row),deck:await deckFor(db,record,services)};
   }
   if(match.finished||body.revision!==match.revision)reject('The match has advanced. Refreshing your turn.',409);
   if(command==='forfeit')duelResult(state,1-seat,'Concession');
   else{
    if(seat!==state.turn)reject('Wait for your turn.',409);
    if(!legalMove(state,body.move))reject('Choose an available move and target.');
    applyMove(state,body.move);
   }
   if(!await commitMove(db,match,state,now))reject('The match has advanced. Refreshing your turn.',409);
   match=await readMatch(db,row,now);state=JSON.parse(match.state);
  }
  return {status:match.finished?'finished':'battle',stats:stats(await player(db,id)),match:{id:match.id,seat,revision:match.revision,deadline:match.deadline,now,...state}};
 }
 if(['move','forfeit'].includes(command))reject('There is no active match.',409);
 if(row.queued_at!==null)return {status:'queued',stats:stats(row),since:row.queued_at,deck:JSON.parse(row.deck)};
 return {status:'idle',stats:stats(row),deck:await deckFor(db,record,services)};
}
