import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {finishReports} from './player-reports.mjs';
import {canPlayChess,chessLevel} from './ghess-access.mjs';
import {Worker} from 'node:worker_threads';
import {Chess} from 'chess.js';
import {botTempo,clocks,rivals,orbGoal,bonusSeconds,placeOrbs} from '../web/ghess/rules.js';
import {equippedLook} from '../web/profile-cosmetics.js';
import {equippedCube} from '../web/cube-catalog.js';
import {isUuid,reject} from './game-http.mjs';
const other=c=>c==='w'?'b':'w';
const newState=()=>({version:2,rating:400,bots:Object.fromEntries(Object.entries(rivals).map(([id,r])=>[id,r.rating])),wins:0,losses:0,draws:0,game:null});
function settings({clock,difficulty,side,mode}){
 if(typeof clock!=='string'||typeof difficulty!=='string'||!Object.hasOwn(clocks,clock)||!Object.hasOwn(rivals,difficulty)||
  !['classic','orbs'].includes(mode)||!['w','b','random'].includes(side))reject('Choose a side, game and clock.');
 return {clock,difficulty,side,mode};
}
export function startMatch(state,options,now,opponent=null){
 if(state.game&&!state.game.end)reject('Finish the current game first.',409);
 const {clock,difficulty,side,mode}=settings(options);
 if(!opponent){
  const [low,high]=rivals[difficulty].range;
  // Aim near the player, but vary each new rival within the selected band.
  const target=Math.min(high,Math.max(low,state.rating));
  const rolled=low+Math.random()*(high-low);
  state.bots[difficulty]=Math.round(.50*rolled+.3*target+.2*Math.max(low,Math.min(high,state.bots[difficulty]??rivals[difficulty].rating)));
 }
 const time=1000*clocks[clock][1],board=new Chess();
 const game=state.game={id:crypto.randomUUID(),difficulty,opponent,side:side==='random'?(Math.random()<.5?'w':'b'):side,mode,clock,
  ms:{w:time,b:time},turn:'w',since:now,moves:[],fen:board.fen(),orbs:[],gate:0,score:{w:0,b:0}};
 if(mode==='orbs')placeOrbs(game,board);
 return game;
}
function finish(state,winner,reason,now){
 const g=state.game;
 if(g.end)return;
 if(g.practice&&!g.opponent){
  g.end={winner,reason,delta:0,at:now};return;
 }
 const won=winner===g.side,result=!winner?0.5:won?1:0;
 const rival=g.opponent?.rating??state.bots[g.difficulty],expected=1/(1+10**((rival-state.rating)/400));
 const change=Math.round(32*(result-expected));
 const delta=Math.max(100-state.rating,Math.min(rival-100,won?Math.max(1,change):winner?Math.min(-1,change):change));
 state.rating+=delta;
 if(g.opponent)g.opponent.rating-=delta;
 else state.bots[g.difficulty]-=delta;
 state[!winner?'draws':won?'wins':'losses']++;
 g.end={winner,reason,delta,at:now};
}
function settle(state,now){
 const g=state.game;
 if(!g||g.end)return;
 const remaining=g.ms[g.turn]-Math.max(0,now-g.since);
 if(remaining>0)return;
 g.ms[g.turn]=0;
 const opponent=other(g.turn),board=new Chess(g.fen);
 const canWin=g.mode==='orbs'||board.board().flat().some(p=>p?.color===opponent&&p.type!=='k');
 finish(state,canWin?opponent:null,canWin?'Time out':'Time out · bare king',now);
}
export function applyMove(state,input,now){
 const g=state.game;
 settle(state,now);
 if(g.end)return;
 // Replaying coordinate moves preserves the exact threefold-repetition count.
 const board=new Chess();
 for(const m of g.moves)board.move(m);
 const {from,to,promotion}=input||{};
 if(!/^[a-h][1-8]$/.test(from)||!/^[a-h][1-8]$/.test(to)||promotion!==undefined&&!['q','r','b','n'].includes(promotion))reject('Invalid move.');
 let move;
 try{move=board.move({from,to,promotion})}catch{reject('Choose a legal square.')}
 const {color,piece,captured,san,flags}=move;
 const orb=g.orbs.includes(to);
 g.moves.push({from,to,promotion:move.promotion,piece,captured,san,flags,color,orb});
 g.ms[color]=g.ms[color]-Math.max(0,now-g.since)+1000*(clocks[g.clock][2]+(orb?bonusSeconds(g.clock):0));
 g.turn=board.turn();g.since=now;g.fen=board.fen();
 if(orb){g.score[color]++;placeOrbs(g,board)}
 if(board.isCheckmate())finish(state,color,'Checkmate',now);
 else if(g.score[color]>=orbGoal)finish(state,color,'Orb race',now);
 else if(board.isStalemate())finish(state,null,'Stalemate',now);
 else if(g.mode==='classic'&&board.isInsufficientMaterial())finish(state,null,'Insufficient material',now);
 else if(board.isThreefoldRepetition())finish(state,null,'Threefold repetition',now);
 else if(board.isDrawByFiftyMoves())finish(state,null,'50-move rule',now);
 else if(g.moves.length>=600)finish(state,null,'Move limit',now);
}
function snapshot(state,now){
 const g=state.game,board=g?new Chess(g.fen):null;
 return {...state,now,check:board?.isCheck()||false,legal:g&&!g.end&&g.turn===g.side?
  board.moves({verbose:true}).map(({from,to,promotion})=>from+to+(promotion||'')):[]};
}
const searches=new Map();
// Stockfish's single-threaded Node CLI expects a main thread. Run a bounded
// UCI search in the same four search slots as the other bots. Only replay
// server-confirmed coordinates, preserving threefold repetition history.
function masterMove(g,rating,budget){
 const {range:[lo,hi],searchMs}=rivals[g.difficulty];
 const elo=Math.round(Math.min(hi,Math.max(lo,rating)));
 const history=g.moves.map(m=>m.from+m.to+(m.promotion||'')).join(' ');
 const file=fileURLToPath(new URL('./ghess-stockfish.cjs',import.meta.url));
 return new Promise((resolve,fail)=>{
  const engine=spawn(process.execPath,[file],{stdio:['pipe','pipe','ignore'],env:{},timeout:4000});
  let done=false;
  const finish=(err,move)=>{
   if(done)return;
   done=true;engine.kill();
   if(err)fail(err);else resolve(move);
  };
  let buffer='';
  engine.stdout.setEncoding('utf8');
  engine.stdout.on('data',chunk=>{
   buffer+=chunk;
   const m=/(?:^|\n)bestmove ([a-h][1-8])([a-h][1-8])([qrbn])?(?:\s)/.exec(buffer);
   if(m)finish(null,{from:m[1],to:m[2],...(m[3]?{promotion:m[3]}:{})});
   else buffer=buffer.slice(buffer.lastIndexOf('\n')+1);
  });
  engine.on('error',finish);
  engine.stdin.on('error',finish);
  engine.once('close',()=>{if(!done)fail(Error('Search interrupted'))});
  engine.stdin.write(['uci','setoption name Hash value 4','setoption name UCI_LimitStrength value true',
   'setoption name UCI_Elo value '+elo,'position startpos'+(history?' moves '+history:''),
   'go movetime '+Math.min(searchMs,budget??searchMs),''].join('\n'));
 });
}
function think(g,rating,budget){
 const key=g.id+'/'+g.moves.length;
 if(searches.has(key))return searches.get(key);
 const {fen,difficulty,orbs,score}=g;
 // Bound concurrent bot searches across the public game server.
 if(searches.size>=4)reject('The bots are busy. Sync the board to resume.',503);
 const task=rivals[difficulty].searchMs&&g.mode==='classic'?masterMove(g,rating,budget):new Promise((resolve,rejectTask)=>{
  const thread=new Worker(new URL('./ghess-ai.mjs',import.meta.url),{workerData:{ghess:{fen,difficulty,orbs,score,rating,budget}},execArgv:[]});
  const max=setTimeout(()=>{thread.terminate();rejectTask(Error('Search timed out'))},4000);
  thread.once('message',resolve);
  thread.once('error',rejectTask);
  thread.once('exit',code=>{clearTimeout(max);if(code)rejectTask(Error('Search interrupted'))});
 });
 const running=task.finally(()=>searches.delete(key));
 searches.set(key,running);
 return running;
}
const unavailable=()=>reject('Page not found.',404);
function load(row){
 const state=row.state?JSON.parse(row.state):newState();
 // Seed the new ladder once. Preserve pre-release game history and results.
 if(state.version!==2){
  settle(state,Date.now());
  Object.assign(state,{version:2,rating:400,bots:newState().bots});
 }
 // Extend old ladders without resetting an existing game or rating.
 for(const [id,bot] of Object.entries(rivals))state.bots[id]??=bot.rating;
 return state;
}
function save(sql,id,state){
 sql.prepare('INSERT INTO game_board_matches(player_id,state) VALUES(?,?) ON CONFLICT(player_id) DO UPDATE SET state=excluded.state')
  .run(id,JSON.stringify(state));
 finishReports(sql,id,state.game);
}
function player(sql,id,profile,rating){
 const {wallet}=sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(id);
 const name=String(profile?.name||profile?.username||'Player').slice(0,40);
 const avatarUrl=profile?.avatarUrl?.startsWith('https://cdn.discordapp.com/')?profile.avatarUrl:null;
 const inventory=JSON.parse(wallet);
 return {id,rating,name,avatarUrl,cube:equippedCube(inventory).kit,look:equippedLook(inventory)};
}
function byId(sql,id){
 return load(sql.prepare('SELECT state FROM game_board_matches WHERE player_id=?').get(id)||{});
}
// Commit both perspectives atomically, including the inverse rating change.
// The opponent's stats can transition only once from playing to finished.
function mirror(sql,state,me,otherState){
 const g=state.game;
 if(g.end&&!otherState.game?.end){
  otherState.rating=g.opponent.rating;
  otherState[!g.end.winner?'draws':g.end.winner===g.side?'losses':'wins']++;
 }
 otherState.game={...g,side:other(g.side),opponent:{...me,rating:state.rating}};
 if(g.end)otherState.game.end={...g.end,delta:-g.end.delta};
 save(sql,g.opponent.id,otherState);
}
function challenge(sql,auth,id,state,input,now){
 if(!isUuid(input.code))unavailable();
 const room=sql.prepare(`SELECT r.*,json_extract(p.wallet,'$.playerXp') AS xp,p.banned_at,p.banned_until
  FROM game_board_rooms r JOIN game_profiles p ON p.player_id=r.host WHERE code=?`).get(input.code);
 if(!canPlayChess(room)||room.host===id||room.guest&&room.guest!==id||room.expires<=now)unavailable();
 const {options,host}=JSON.parse(room.settings);
 if(options.mode!=='classic')unavailable();
 if(room.guest&&state.game?.opponent?.id!==room.host)unavailable();
 if(input.op==='preview')return {joined:room.guest===id,host:host.name,clock:options.clock,mode:options.mode};
 if(room.guest)return snapshot(state,now);
 const hostState=byId(sql,room.host);
 if(hostState.game&&!hostState.game.end||state.game&&!state.game.end)reject('Finish your current game first.',409);
 if(sql.prepare('SELECT 1 FROM game_board_rooms WHERE host=? AND guest IS NULL AND expires>?').get(id,now))
  reject('Cancel your own invite first.',409);
 // Revoke any earlier claimed link before reusing the unique guest seat.
 sql.prepare('DELETE FROM game_board_rooms WHERE guest=? OR host=?').run(id,id);
 const guest=player(sql,id,auth.profile,state.rating);
 const game=startMatch(hostState,options,now,guest);
 game.cubes={[game.side]:host.cube,[other(game.side)]:guest.cube};
 // Keep the claimed link usable for reconnection during play. A new game revokes it.
 sql.prepare('UPDATE game_board_rooms SET guest=?,expires=? WHERE host=? AND guest IS NULL').run(id,now+86400000,room.host);
 save(sql,room.host,hostState);
 mirror(sql,hostState,host,state);
 return snapshot(state,now);
}
function transition(db,owner,input,auth,reply){
 return db.immediate(sql=>{
  const row=sql.prepare(`SELECT player_id,state,banned_at,banned_until,json_extract(wallet,'$.playerXp') AS xp
   FROM game_profiles LEFT JOIN game_board_matches USING(player_id) WHERE owner=?`).get(owner);
  if(!canPlayChess(row))reject('Unlock Puzzle Games at Level '+chessLevel+' to play Ghess!',403);
  const id=row.player_id,state=load(row),now=Date.now(),g=state.game;
  if((input.op==='start'||input.op==='invite')&&input.mode!=='classic')reject('Only classic chess is available.');
  if(g?.mode==='orbs'&&!g.end){
   g.end={at:now,reason:'Match closed',winner:null,delta:0};
   save(sql,id,state);
   if(g.opponent){
    const partner=byId(sql,g.opponent.id);
    if(partner.game?.id===g.id&&!partner.game.end){
     partner.game.end={...g.end};
     save(sql,g.opponent.id,partner);
    }
   }
  }
  if(input.op==='preview'||input.op==='join')return challenge(sql,auth,id,state,input,now);
  const room=sql.prepare('SELECT * FROM game_board_rooms WHERE host=? AND guest IS NULL AND expires>?').get(id,now);
  if(input.op==='cancel'){
   if(room&&room.code!==input.code)reject('Open the current invite.',409);
   if(room)sql.prepare('DELETE FROM game_board_rooms WHERE host=?').run(id);
  }else if(room){
   if(!['read','poll'].includes(input.op))reject('Cancel the current invite first.',409);
   return {invite:{code:room.code,expires:room.expires,...JSON.parse(room.settings).options},now};
  }
  const wasOver=!!g?.end;
  settle(state,now);
  if(reply){
   if(g&&!g.end&&!g.opponent&&g.id===reply.id&&g.moves.length===reply.ply&&g.turn!==g.side)applyMove(state,reply.move,now);
  }else if(input.op==='start'||input.op==='invite'){
   if((g?.id||null)!==input.previous)reject('The board has changed. Sync the game.',409);
   if(g&&!g.end)reject('Finish the current game first.',409);
   if(!g||wasOver){
    sql.prepare('DELETE FROM game_board_rooms WHERE host=? OR guest=?').run(id,id);
    const me=player(sql,id,auth.profile,state.rating);
    if(input.op==='invite'){
     const options=settings(input),code=crypto.randomUUID(),expires=now+600000;
     sql.prepare('INSERT INTO game_board_rooms(host,code,settings,expires) VALUES (?,?,?,?)')
      .run(id,code,JSON.stringify({host:me,options}),expires);
     save(sql,id,state);
     return {invite:{code,expires,...options},now};
    }
    const game=startMatch(state,input,now);
    if(input.practice===true&&auth.admin&&game.mode==='classic')game.practice=true;
    game.cubes={[game.side]:me.cube};
   }
  }else if(input.op==='practice'){
   if(!auth.admin)reject('Owner access required.',403);
   if(!g||g.id!==input.id||g.moves.length!==input.ply||g.opponent||g.end||g.mode!=='classic')reject('Choose an active solo game.',409);
   g.practice=true;
  }else if(input.op==='move'||input.op==='resign'){
   if(!g||g.id!==input.id||g.moves.length!==input.ply)reject('The board has changed. Sync the game.',409);
   if(!g.end){
    if(input.op==='resign')finish(state,other(g.side),'Resignation',now);
    else if(g.turn!==g.side)reject('Wait for your turn.',409);
    else applyMove(state,input,now);
   }
  }else if(!['read','poll','cancel'].includes(input.op))reject('Unknown action.');
  if(input.op==='poll'&&g&&!g.end&&g.id===input.id&&input.ply===g.moves.length)return {unchanged:true,now};
  if(JSON.stringify(state)!==row.state){
   if(g===state.game&&g?.opponent&&!wasOver){
    const partner=byId(sql,g.opponent.id);
    if(partner.game?.id!==g.id||partner.game.end||partner.game.opponent?.id!==id)reject('That match has closed.',409);
    mirror(sql,state,partner.game.opponent,partner);
    if(g.end)sql.prepare('UPDATE game_board_rooms SET expires=MIN(expires,?) WHERE host=? OR guest=?').run(now+1800000,id,id);
   }
   save(sql,id,state);
  }
  return snapshot(state,now);
 });
}
// Long-poll an unchanged match outside the transaction. A move wakes both
// browsers immediately, and a periodic reread covers restarts and disconnects.
const watchers=new Map();
function notify(key){
 for(const wake of watchers.get(key)||[])wake();
}
function waitForChange(key,signal){
 return new Promise(resolve=>{
  const group=watchers.get(key)||new Set();
  if(group.size>=8||signal?.aborted){resolve();return}
  const timer=setTimeout(wake,6500);
  function wake(){
   clearTimeout(timer);signal?.removeEventListener('abort',wake);
   group.delete(wake);if(!group.size)watchers.delete(key);
   resolve();
  }
  group.add(wake);watchers.set(key,group);
  signal?.addEventListener('abort',wake,{once:true});
 });
}
export async function boardRequest(db,owner,input,auth){
 if(!input||typeof input!=='object'||Array.isArray(input))reject('Choose a game.');
 let current=transition(db,owner,input,auth);
 if(input.op==='poll'&&(current.unchanged||current.invite&&current.invite.code===input.code)){
  await waitForChange(current.unchanged?input.id:input.code,auth.signal);
  current=transition(db,owner,input,auth);
 }
 const g=current.game;
 if(input.op==='join'||input.op==='cancel')notify(input.code);
 if(g?.opponent&&(input.op==='move'||g.end))notify(g.id);
 if(!g||g.opponent||g.end||g.turn===g.side)return current;
 const thinkTime=g.ms[g.turn]-(current.now-g.since);
 const pause=botTempo(g,thinkTime);
 const ceiling=rivals[g.difficulty].searchMs;
 const budget=ceiling?Math.min(ceiling,Math.max(25,pause-130)):thinkTime<12000?Math.max(15,pause-50):undefined;
 const [move]=await Promise.all([think(g,current.bots[g.difficulty],budget),new Promise(resolve=>setTimeout(resolve,pause))]);
 return transition(db,owner,input,auth,{id:g.id,ply:g.moves.length,move});
}
