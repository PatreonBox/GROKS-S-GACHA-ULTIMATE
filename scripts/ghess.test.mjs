import {playerXpAtLevel} from '../web/player-progression.js';
import {squareTrace,trace,center,gradeTint,mark,evaluation} from '../web/ghess/trace.js';
import {readRoute} from '../web/demon-tiers.js';
import {pieceArt} from '../web/ghess/pieces.js';
import {replay,parseLine,gradeMove,labels} from '../client/move-grades.js';
import {evaluate,reviewRecord} from '../client/game-analysis.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {brotliDecompressSync} from 'node:zlib';
import worker from '../dist/server/index.js';
import {openGameDatabase} from '../server/sqlite.mjs';
import {startMatch,applyMove} from '../server/ghess.mjs';
import {botTempo,clocks,rivals} from '../web/ghess/rules.js';
import {updatePresence} from '../server/presence.mjs';
import {grantTraining} from '../web/battle-engine.js';
import {xpAt} from '../web/card-growth.js';
import {visibleFace} from '../web/cube-appearance.js';

const opts={clock:'1+0',difficulty:'normal',side:'w',mode:'classic'};
function fresh(preset={}){
 const s={rating:1000,bots:{normal:1100},wins:0,draws:0,losses:0};
 startMatch(s,{...opts,...preset},0);
 return s;
}
function play(s,line){
 for(const m of line.split(' '))applyMove(s,{from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]},s.game.since+500);
 return s.game;
}
test('Classic chess validates both kings, scores checkmate once and preserves total Gelo',()=>{
 const s=fresh();
 const bot=s.bots.normal;
 assert.throws(()=>play(s,'e2e5'),/legal/);
 const g=play(s,'f2f3 e7e5 g2g4 d8h4');
 assert.equal(g.end.reason,'Checkmate');
 assert.equal(g.end.winner,'b');
 assert.equal(s.losses,1);
 assert.ok(s.rating<1000&&s.bots.normal>bot);
 assert.equal(s.rating+s.bots.normal,1000+bot);
 play(s,'d2d3');
 assert.equal(s.losses,1);
 const win=fresh({side:'b'});
 play(win,'f2f3 e7e5 g2g4 d8h4');
 assert.ok(win.rating>1000&&win.wins===1);
});
test('Castling, en passant, underpromotion, repetition, clock increments and flags',()=>{
 assert.equal(play(fresh(),'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1').moves.at(-1).san,'O-O');
 assert.equal(play(fresh(),'e2e4 a7a6 e4e5 d7d5 e5d6').moves.at(-1).flags,'e');
 assert.equal(play(fresh(),'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8n').moves.at(-1).promotion,'n');
 const repeated=play(fresh(),'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
 assert.equal(repeated.end.reason,'Threefold repetition');
 for(const [clock,[,base,plus]] of Object.entries(clocks)){
  const s=fresh({clock});
  const g=play(s,'d2d4');
  assert.equal(g.ms.w,(base+plus)*1000-500);
  applyMove(s,{from:'e7',to:'e5'},g.since+base*1000);
  assert.equal(g.end.reason,'Time out');
  assert.equal(g.end.winner,'w');
  assert.equal(g.moves.length,1);
 }
});
test('Orb Race moves the pair, adds bonus time and stops at five',()=>{
 const s=fresh({mode:'orbs'});
 assert.deepEqual(s.game.orbs,['d4','e5']);
 const g=play(s,'d2d4 c7c5');
 assert.deepEqual(g.score,{w:1,b:1});
 assert.equal(g.ms.w,61500);
 assert.deepEqual(g.orbs,['c4','f5']);
 g.score.w=4;
 play(s,'c2c4');
 assert.equal(g.end.reason,'Orb race');
 assert.equal(g.end.winner,'w');
});
test('Card drills cap their own award, never lower fed cards, and blank cube faces are rejected',()=>{
 for(const before of [xpAt(50)-1,xpAt(50)]){
  const w={training:{a:{xp:before,drillsVersion:1}},drills:{t:{id:'a',kind:'spike',capacity:40,rewardVersion:3}},clanBonus:{training:50}};
  grantTraining(w,'t',8,100000,'Extreme Demon',100);
  assert.equal(w.training.a.xp,Math.max(xpAt(50),before));
 }
 const w={training:{a:{xp:xpAt(26)+4,drillsVersion:1}},drills:{t:{id:"a",kind:"spike",capacity:40,rewardVersion:3}}};
 grantTraining(w,"t",8,100000,"Extreme Demon",100);
 assert.ok(w.training.a.xp>xpAt(26)+4);
 assert.equal(visibleFace(Uint8Array.of(255,255,255,0)),false);
 assert.equal(visibleFace(Uint8Array.of(0,0,0,255)),true);
});
const owner='10000000000000001',normal='10000000000000002';
const origin='https://game.test';
async function accounts(t){
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const fetch=(person,path,input)=>worker.fetch(new Request(origin+path,input===undefined?{}:{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(input)
 }),{DB,guestOnly:true,discordEnabled:true,discordUser:person,adminDiscordId:owner});
 for(const who of [owner,normal])assert.equal((await fetch(who,'/api/game')).status,200);
 const id=who=>sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get('discord:'+who).player_id;
 const level=(who,target)=>sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.playerXp',?) WHERE player_id=?").run(playerXpAtLevel(target),id(who));
 level(owner,5);
 return {fetch,DB,id,level,sqlite};
}
async function content(res){
 const bytes=Buffer.from(await res.arrayBuffer());
 return (res.headers.get('content-encoding')==='br'?brotliDecompressSync(bytes):bytes).toString();
}
test('Only the owner gets tools. Discord players need the Puzzle unlock for the board and all bots.',async t=>{
 const {fetch,level}=await accounts(t);
 const publicHtml=await content(await fetch(normal,'/'));
 assert.doesNotMatch(publicHtml,/id="adminTools"|data-open-admin|admin-market|market-admin\.js|\/owner\//i);
 assert.match(publicHtml,/ghess\/games\.js/);
 const ownerHtml=await content(await fetch(owner,'/'));
 assert.match(ownerHtml,/id="adminTools"/);
 assert.match(ownerHtml,/id="adminStockfish"/);
 assert.doesNotMatch(ownerHtml,/id="adminChessReel"|A knight fork, a rook sacrifice/);
 for(const path of ['/admin-tools.js','/market-admin.js','/owner/index.html','/owner/engine.js','/owner/tactics.js','/owner/rage.js','/owner/stockfish-18-lite-single.js','/owner/stockfish-18-lite-single.wasm']){
  assert.equal((await fetch(undefined,path)).status,404,path);
  assert.equal((await fetch(normal,path)).status,404,path);
  const res=await fetch(owner,path);
  assert.equal(res.status,200,path);
  assert.match(res.headers.get('cache-control'),/no-store/);
 }
 level(normal,4);
 assert.equal((await fetch(normal,'/api/game?view=ghess',{op:'read'})).status,403);
 assert.equal((await fetch(normal,'/ghess/board.js')).status,404);
 level(normal,5);
 for(const path of ['board.js','pieces.js','board.css','banter.js','art/bq.webp','art/gain.webp','invite.js','capture.mp3','move.mp3','mate.mp3','review-sprites.webp','controls.js','coach.js','grades/groks.webp',...labels.map(label=>'grades/'+label.toLowerCase()+(label==='Tricky'?'.webp':'.png'))]){
  assert.equal((await fetch(undefined,'/ghess/'+path)).status,404);
  const res=await fetch(normal,'/ghess/'+path);
  assert.equal(res.status,200,path);
  assert.match(res.headers.get('cache-control'),/no-store/);
 }
 assert.equal((await fetch(normal,'/api/game?view=admin-market')).status,403);
 const board=async(input,code=200)=>{
  const res=await fetch(normal,'/api/game?view=ghess',input),result=await res.json();
  assert.equal(res.status,code,result.error);
  return result;
 };
 let state=await board({op:'read'});
 assert.equal(state.game,null);
 for(const difficulty of Object.keys(rivals)){
  const previous=state.game?.id||null;
  state=await board({op:'start',...opts,difficulty,previous});
  assert.equal(state.legal.length,20);
  const id=state.game.id;
  await board({op:'move',id,ply:0,from:'e2',to:'e7'},400);
  const request={op:'move',id,ply:0,from:'e2',to:'e4'};
  state=await board(request);
  assert.equal(state.game.moves.length,2);
  assert.equal(state.game.turn,'w');
  await board(request,409);
  assert.equal((await board({op:'read'})).game.fen,state.game.fen);
  state=await board({op:'resign',id,ply:2});
  assert.ok(state.game.end.delta<0);
  assert.equal((await board({op:'resign',id,ply:2})).rating,state.rating);
 }
 assert.equal(state.losses,Object.keys(rivals).length);
});
test('The six bot bands keep their identities across older saves',()=>{
 assert.deepEqual(Object.values(rivals).map(b=>[b.level,...b.range]),[
  ['Easy',150,549],['Hard',550,999],['Easy Demon',1000,1700],
  ['Insane Demon',1700,2200],['Extreme Demon',2200,2500],['Impossible Demon',2600,2800]
 ]);
 for(const [difficulty,{range:[lo,hi]}] of Object.entries(rivals)){
  const state=fresh({difficulty});
  assert.ok(state.bots[difficulty]>=lo&&state.bots[difficulty]<=hi);
 }
});
test('Only the owner can make a solo game unrated and an assisted result leaves the ladder unchanged',async t=>{
 const {fetch,level}=await accounts(t);
 level(owner,20);level(normal,20);
 const post=(who,data)=>fetch(who,'/api/game?view=ghess',data);
 for(const who of [owner,normal]){
  const data=await (await post(who,{op:'start',...opts,previous:null,practice:true})).json();
  assert.equal(!!data.game.practice,who===owner);
  const id=data.game.id;
  assert.equal((await post(who,{op:'practice',id,ply:0})).status,who===owner?200:403);
  const ended=await (await post(who,{op:'resign',id,ply:0})).json();
  assert.equal(ended.losses,who===owner?0:1);
  if(who===owner){
   assert.equal(ended.game.end.delta,0);
   assert.equal(ended.rating,data.rating);
   const next=await (await post(who,{op:'start',...opts,previous:id})).json();
   assert.ok(!next.game.practice);
   const changed=await (await post(who,{op:'practice',id:next.game.id,ply:0})).json();
   assert.equal(changed.game.practice,true);
  }
 }
});
test('Profile reports are limited and privately reviewed. Last active respects offline mode.',async t=>{
 const {fetch,DB,id}=await accounts(t);
 const uri='/api/game?view=fair-play';
 const target=id(owner),me=id(normal);
 const post={op:'report',target,details:'Impossible run at the end of the course'};
 assert.equal((await fetch(normal,uri,post)).status,200);
 assert.equal((await fetch(normal,uri,post)).status,429);
 assert.equal((await fetch(normal,uri,{...post,target:me})).status,404);
 assert.equal((await fetch(normal,uri,{op:'list'})).status,403);
 const {reports}=await (await fetch(owner,uri,{op:'list'})).json();
 assert.equal(reports[0].reason,post.details);
 assert.deepEqual((await (await fetch(owner,uri,{op:'review',id:reports[0].id})).json()).reports,[]);
 const presence={active:true,tab:crypto.randomUUID()};
 const check={...presence,tab:crypto.randomUUID(),watch:[target]};
 await updatePresence(DB,target,presence,120000);
 assert.equal((await updatePresence(DB,me,check,140000)).statuses[target],'online');
 assert.equal((await updatePresence(DB,me,check,300000)).away[target],3);
 await updatePresence(DB,target,{...presence,mode:'offline'},310000);
 assert.equal((await updatePresence(DB,me,check,430000)).away,undefined);
});
test('Owner practice cannot be switched on against another player',async t=>{
 const {fetch,level}=await accounts(t),endpoint='/api/game?view=ghess';
 level(normal,5);
 const {invite}=await (await fetch(owner,endpoint,{...opts,op:'invite',previous:null,practice:true})).json();
 const {game}=await (await fetch(normal,endpoint,{op:'join',code:invite.code})).json();
 assert.ok(game.opponent&&!game.practice);
 assert.equal((await fetch(owner,endpoint,{op:'practice',id:game.id,ply:0})).status,409);
 const current=await (await fetch(owner,endpoint,{op:'read'})).json();
 assert.ok(current.game.opponent&&!current.game.practice);
});
test('Two ordinary players claim one link, settle once and can both review',async t=>{
 const {fetch,DB,id,level}=await accounts(t);
 const stranger='10000000000000003',host='10000000000000004';
 await fetch(stranger,'/api/game');await fetch(host,'/api/game');
 for(const who of [normal,host,stranger])level(who,5);
 async function post(who,body,status=200){
  const r=await fetch(who,'/api/game?view=ghess',body),payload=await r.json();
  assert.equal(r.status,status,payload.error||body.op);
  return payload;
 }
 const invite=async()=> (await post(host,{...opts,op:'invite',previous:null})).invite;
 const cancelled=await invite();
 await post(host,{op:'cancel',code:cancelled.code});
 await post(normal,{op:'join',code:cancelled.code},404);
 const expired=await invite();
 DB.immediate(sql=>sql.prepare('UPDATE game_board_rooms SET expires=0').run());
 await post(normal,{op:'join',code:expired.code},404);
 const {code}=await invite();
 await post(host,{op:'join',code},404);
 assert.equal((await post(normal,{op:'preview',code})).joined,false);
 const own=await post(normal,{...opts,op:'invite',previous:null});
 await post(normal,{op:'join',code},409);
 await post(normal,{op:'cancel',code:own.invite.code});
 const watching=post(host,{op:'poll',code});
 const b=await post(normal,{op:'join',code});
 assert.equal((await watching).game.id,b.game.id);
 assert.equal(b.game.side,'b');
 assert.equal(b.game.opponent.id,id(host));
 assert.equal(b.legal.length,0);
 assert.equal(b.rating,400);
 assert.equal((await post(normal,{op:'join',code})).game.id,b.game.id);
 await post(stranger,{op:'join',code},404);
 assert.equal((await post(stranger,{op:'read'})).game,null);
 await post(normal,{...opts,op:'start',previous:null},409);
 for(const path of ['/owner/index.html','/market-admin.js','/admin-tools.js','/ghess/analysis/moves.js'])assert.equal((await fetch(normal,path)).status,404);
 const move=(ply,from,to)=>({op:'move',id:b.game.id,ply,from,to});
 await post(normal,move(0,'e2','e4'),409);
 await post(stranger,move(0,'e2','e4'),409);
 const waitingForWhite=post(normal,{op:'poll',id:b.game.id,ply:0});
 await post(host,move(0,'f2','f3'));
 assert.equal((await waitingForWhite).game.moves[0].san,'f3');
 await post(host,move(0,'f2','f3'),409);
 await post(normal,move(1,'e7','e5'));
 await post(host,move(2,'g2','g4'));
 const winner=await post(normal,move(3,'d8','h4'));
 const loser=await post(host,{op:'read'});
 assert.equal(winner.game.end.reason,'Checkmate');
 assert.equal(winner.game.end.delta,16);
 assert.equal(loser.game.end.delta,-16);
 assert.equal(loser.game.fen,winner.game.fen);
 assert.equal(loser.rating+winner.rating,800);
 assert.equal((await post(normal,{op:'resign',id:b.game.id,ply:4})).wins,1);
 assert.equal((await post(host,{op:'read'})).losses,1);
 for(const who of [host,normal])assert.equal((await fetch(who,'/ghess/analysis/moves.js')).status,200);
 assert.equal((await fetch(stranger,'/ghess/analysis/moves.js')).status,404);
 const next=await post(stranger,{op:'invite',previous:null,...opts});
 const again=await post(normal,{op:'join',code:next.invite.code});
 assert.notEqual(again.game.id,b.game.id);
 await post(normal,{op:'join',code},404);
 assert.equal((await post(host,{op:'read'})).game.id,b.game.id);
 await post(host,{...opts,op:'start',previous:b.game.id});
 assert.equal((await fetch(host,'/ghess/analysis/moves.js')).status,404);
});
test('Sign-in, bans and Puzzle unlock apply to direct links, moves and reviews regardless of asserted roles',async t=>{
 const {fetch,level,DB,id}=await accounts(t);
 const endpoint='/api/game?view=ghess';
 const room=(await (await fetch(owner,endpoint,{op:'invite',...opts,previous:null})).json()).invite;
 level(normal,4);
 for(const op of ['preview','join','unlock','invite','read','poll','start','move','resign','cancel']){
  const body={...opts,op,code:room.code,admin:true,solo:false,adminOwner:'discord:'+owner,owner,discordUser:owner,xp:99999999};
  assert.equal((await fetch(undefined,endpoint,body)).status,401,op);
  assert.equal((await fetch(normal,endpoint,body)).status,403,op);
 }
 level(normal,5);
 assert.equal((await fetch(normal,endpoint,{op:'invite',...opts,mode:'orbs'})).status,400);
 level(owner,4);
 assert.equal((await fetch(normal,endpoint,{op:'join',code:room.code})).status,404);
 level(owner,5);
 DB.immediate(sql=>sql.prepare("UPDATE game_profiles SET banned_at=? WHERE player_id=?").run(Date.now(),id(normal)));
 assert.equal((await fetch(normal,endpoint,{op:'join',code:room.code})).status,403);
 assert.equal((await fetch(normal,'/ghess/board.js')).status,404);
 assert.equal((await fetch(owner,endpoint,{op:'cancel',code:room.code})).status,200);
});

test('Ladder starts at 400 once for legacy game saves and rolls a strength in each difficulty band',async t=>{
 const {fetch,DB,id}=await accounts(t);
 DB.immediate(sql=>sql.prepare('INSERT INTO game_board_matches VALUES(?,?)').run(id(owner),JSON.stringify({rating:972,game:null,wins:0,draws:0,losses:1})));
 const state=await (await fetch(owner,'/api/game?view=ghess',{op:'read'})).json();
 assert.equal(state.rating,400);assert.equal(state.losses,1);
 for(const [difficulty,{range:[min,max]}] of Object.entries(rivals)){
  const s={...state,bots:{...state.bots}};
  for(let i=0;i<15;i++){
   s.game=null;
   startMatch(s,{...opts,difficulty},Date.now());
   assert.ok(s.bots[difficulty]>=min&&s.bots[difficulty]<=max);
  }
 }
});

test('Review only replays finished legal games and validates opening, mate, miss, forced move and blunder grades',async()=>{
 const uci=(cp,...pv)=>({cp,pv,depth:12});
 assert.equal(new Set(labels).size,13);
 assert.equal(parseLine('info depth 10 multipv 2 score cp -26 nodes 8839 pv d7d5 c4d5').cp,-26);
 assert.equal(parseLine('info depth 12 multipv 1 score mate -3 pv f3e5 e8e7').cp,-29997);
 assert.equal(parseLine('info depth 12 score cp 15 upperbound pv c7c6'),null);
 assert.throws(()=>replay(play(fresh(),'e2e4')),/Finish/);
 const game=play(fresh(),'f2f3 e7e5 g2g4 d8h4');
 assert.throws(()=>replay({...game,fen:'wrong'}),/incomplete/);
 const record=replay(game);
 const loss=await gradeMove(record,2,[uci(-65,'b1c3')],[uci(29999,'d8h4')]);
 assert.equal(loss.label,'Blunder');
 assert.equal(loss.alternative,'Nc3');
 assert.match(loss.reason,/Qh4#/);
 assert.equal((await gradeMove(record,3,[uci(29999,'d8h4')],[])).label,'Checkmate');
 const missed=replay({...play(fresh(),'f2f3 e7e5 g2g4 a7a5'),end:{reason:'Resignation',winner:'w'}});
 assert.equal((await gradeMove(missed,3,[uci(29999,'d8h4')],[uci(45,'b1c3')])).label,'Miss');
 const legalMate=replay(play(fresh(),'e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 g7g6 f3e5 g4d1 c4f7 e8e7 c3d5'));
 assert.equal((await gradeMove(legalMate,0,[uci(40,'e2e4')],[uci(-20,'e7e5')])).label,'Book');
 assert.equal((await gradeMove(legalMate,11,[uci(-29999,'e8e7')],[uci(29999,'c3d5')])).label,'Forced');
 assert.equal(legalMate.moves.at(-1).san,'Nd5#');
});

test('Review uses the side to move and centipawn loss to distinguish close and damaging alternatives',async()=>{
 const uci=(cp,...pv)=>({cp,pv,depth:12});
 const sample=replay({...play(fresh(),'e2e4 a7a6'),end:{reason:'Time out',winner:'b'}});
 // Isolate evaluation thresholds from named openings.
 sample.moves[1].book=null;
 for(const [label,cp] of [['Excellent',15],['Good',44],['Inaccuracy',106],['Mistake',205],['Blunder',235],['Blunder',450]]){
  const grade=await gradeMove(sample,1,[uci(0,'c7c5')],[uci(cp,'d2d4')]);
  assert.equal(grade.label,label);
  assert.equal(grade.whiteAfter,cp);
  assert.equal(grade.alternative,'c5');
 }
 assert.equal((await gradeMove(sample,1,[uci(0,'a7a6')],[uci(0,'d2d4')])).label,'Best');
 assert.equal((await gradeMove(sample,1,[uci(50,'a7a6'),uci(-250,'c7c5')],[uci(-40,'d2d4')])).label,'Great');
 // A genuine queen sacrifice on b8 in the Opera Game.
 const opera=play(fresh(),'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8');
 const grade=await gradeMove(replay(opera),30,[uci(29998,'b3b8','d7b8','d1d8'),uci(100,'d1d7')],[uci(-29999,'d7b8')]);
 assert.equal(grade.label,'Brilliant');
 assert.deepEqual(grade.variation,['Qb8+','Nxb8','Rd8#']);
});

test('A finished review grades both columns exactly once and can resume a stopped game',async()=>{
 const game=play(fresh(),'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 c6a5');
 assert.throws(()=>reviewRecord(game),/Complete/);
 const known=reviewRecord({...game,end:{at:1,reason:'Resignation',winner:'w'}});
 assert.ok(known.grades.every(g=>g.label==='Book'));
 await evaluate(known,new AbortController().signal,()=>assert.fail(),()=>assert.fail('No search for known lines'));
 const finished=play(fresh(),'f2f3 e7e5 g2g4 d8h4');
 const initial=JSON.stringify(finished),record=reviewRecord(finished);
 const received=[],controller=new AbortController();
 let stopped=0;
 const fake=()=>({ready:async()=>{},close(){stopped++},search:async moves=>{
  const line=['e2e4','e7e5','b1c3','d8h4'][moves.length];
  return [{cp:moves.length===3?29999:20,depth:12,pv:[line]}];
 }});
 await evaluate(record,controller.signal,i=>{received.push(i);controller.abort()},fake).catch(e=>assert.equal(e.name,'AbortError'));
 assert.equal(stopped,1);
 assert.equal(reviewRecord(finished),record);
 await evaluate(record,new AbortController().signal,i=>received.push(i),fake);
 assert.deepEqual(received,[0,1,2]);
 assert.deepEqual(record.moves.map(m=>m.color),['w','b','w','b']);
 assert.deepEqual(record.grades.map(g=>g.label),['Book','Best','Blunder','Checkmate']);
 assert.equal(JSON.stringify(finished),initial);
 assert.equal(stopped,2);
});
test('Legacy orb matches rebuild the scored squares and grade the pickup that wins',async()=>{
 const game=play(fresh({mode:'orbs'}),'d2d4 c7c5 c2c4');
 const record=replay({...game,end:{at:2,reason:'Resignation',winner:'w'}});
 assert.deepEqual(record.frames.map(f=>[f.score.w,f.score.b]),[[0,0],[1,0],[1,1],[2,1]]);
 assert.ok(record.moves.every(m=>!m.book));
 assert.deepEqual(record.frames[3].orbs,game.orbs);
 record.frames[2].score.w=4;record.frames[3].score.w=5;
 const verdict=await gradeMove(record,2,[{cp:10,pv:['e2e4'],depth:11}],[{cp:20,pv:['b8c6']}]);
 assert.equal(verdict.label,'Best');assert.equal(verdict.wonRace,true);
});
test('Analysis is available only to a signed-in player with a completed game',async t=>{
 const {fetch}=await accounts(t),url='/api/game?view=ghess';
 const call=async input=>{const response=await fetch(owner,url,input);assert.equal(response.status,200);return response.json()};
 const paths=['moves.js','stockfish-18-lite-single.js','stockfish-18-lite-single.wasm','stockfish-18-single.js','stockfish-18-single.wasm','licenses.txt'].map(p=>'/ghess/analysis/'+p);
 assert.doesNotMatch(await content(await fetch(normal,'/')),/stockfish|ghess\/analysis/i);
 const start=await call({op:'start',previous:null,...opts});
 for(const path of paths)assert.equal((await fetch(owner,path)).status,404);
 const {game}=await call({op:'move',id:start.game.id,ply:0,from:'e2',to:'e4'});
 await call({op:'resign',id:game.id,ply:2});
 for(const path of paths){
  for(const who of [normal,undefined])assert.equal((await fetch(who,path)).status,404);
  const res=await fetch(owner,path);
  assert.equal(res.status,200);
  assert.match(res.headers.get('cache-control'),/no-store/);
  assert.equal(res.headers.get('vary'),'Cookie');
  if(path.endsWith('.wasm'))assert.equal(res.headers.get('content-type'),'application/wasm');
 }
 await call({op:'start',previous:game.id,...opts});
 for(const path of paths)assert.equal((await fetch(owner,path)).status,404);
});

test('Named opening positions cover transpositions without hiding major errors',async()=>{
 const ended=moves=>replay({...play(fresh(),moves),end:{at:1,reason:'Resignation',winner:'w'}});
 const defense=ended('e2e4 b8c6');
 assert.match(defense.moves[1].book,/Nimzowitsch Defense/);
 const top=[{cp:10,pv:['e7e5'],depth:12}];
 const next=[{cp:22,pv:['d2d4'],depth:12}];
 assert.equal((await gradeMove(defense,1,top,next)).label,'Book');
 assert.equal((await gradeMove(defense,1,top,[{cp:29999,pv:['d2d4']}])).label,'Blunder');
 const a=ended('e2e4 e7e5 g1f3 b8c6 f1b5');
 const b=ended('g1f3 b8c6 e2e4 e7e5 f1b5');
 assert.equal(a.moves[4].book,b.moves[4].book);
 assert.match(b.moves[4].book,/Ruy Lopez/);
});

test('Each king uses its pawn face and a separate crown, including the default kit',()=>{
 for(const side of ['w','b'])for(const kit of ['1','13','133','308']){
  const pawn=pieceArt('p',side,kit),king=pieceArt('k',side,kit);
  const body=html=>html.match(/class="gh-body"[^>]*src="([^"]+)"/)[1];
  assert.equal(body(pawn),body(king));assert.match(king,/gh-crown/);assert.doesNotMatch(pawn,/gh-crown/);
 }
});
test('New games are classic only. A suspended Orb Race closes without a rating change',async t=>{
 const {fetch,DB,id}=await accounts(t),url='/api/game?view=ghess';
 assert.equal((await fetch(owner,url,{op:'start',previous:null,...opts,mode:'orbs'})).status,400);
 const s=fresh({mode:'orbs'});s.version=2;
 DB.immediate(sql=>sql.prepare('INSERT INTO game_board_matches(player_id,state) VALUES(?,?)').run(id(owner),JSON.stringify(s)));
 const state=await (await fetch(owner,url,{op:'read'})).json();
 assert.equal(state.game.end.delta,0);
 assert.equal(state.rating,1000);assert.equal(state.losses,0);assert.equal(state.draws,0);
 assert.equal((await fetch(owner,url,{op:'start',previous:s.game.id,...opts})).status,200);
});
test('Full and light analysis never share engine results',()=>{
 const game=play(fresh(),'f2f3 e7e5 g2g4 d8h4');
 const light=reviewRecord(game),full=reviewRecord(game,true);
 assert.notEqual(light,full);
 assert.equal(full.deep,true);assert.equal(light.deep,false);
 assert.equal(reviewRecord(game),light);
 assert.equal(full.grades.at(-1).label,'Checkmate');
});
test('Direct puzzle links resolve only when the account has that game',()=>{
 const link='#battle/arcade/ghess';
 assert.equal(readRoute(link).activity,undefined);
 assert.equal(readRoute(link,'ghess').activity,'ghess');
 assert.equal(readRoute('#battle/arcade/fun','ghess').activity,'fun');
 assert.equal(readRoute('#battle/arcade/drills','ghess').activity,undefined);
});
test('Replay uses the supplied grade art on every move, with orientation-aware vectors and special square markers',()=>{
 for(const label of labels){
  assert.ok(mark(label).includes(label==='Excellent'?'/play/excellent.png':'/grades/'+label.toLowerCase()+(label==='Tricky'?'.webp':'.png')));
  assert.notEqual(gradeTint(label),gradeTint('pending'));
 }
 assert.equal(evaluation(-52),'-0.52');
 assert.equal(evaluation(29999),'+M1');
 assert.deepEqual(center('h8','b'),[50,750]);
 assert.deepEqual(center('h8','w'),[750,50]);
 const castle=play(fresh(),'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1').moves.at(-1);
 for(const sq of ['f1','h1'])assert.equal(squareTrace(sq,castle),'rook');
 const ep=play(fresh(),'e2e4 a7a6 e4e5 d7d5 e5d6').moves.at(-1);
 assert.equal(squareTrace('d5',ep),'captured');
 const record=replay({...play(fresh(),'d2d4 g8f6 b1c3 e7e6 c1g5'),end:{reason:'Resignation'}});
 const knight=record.moves[1],pin=record.moves[4];
 assert.match(trace(knight,'w'),/M650 50 L650 250/);
 assert.match(trace(knight,'b'),/M150 750 L150 550/);
 assert.match(pin.insight.text,/pins the knight/);
 assert.deepEqual(pin.insight.targets,['d8']);
 for(const m of record.moves){
  assert.equal(squareTrace(m.from,m),'from');assert.equal(squareTrace(m.to,m),'to');
  assert.match(trace(m,'b',m.insight),new RegExp('data-to="'+m.to+'"'));
 }
});

import {accuracy,evidence} from '../web/ghess/share.js';


test('Review links are opt-in, read-only snapshots and survive starting a new game',async t=>{
 const {fetch,level,id,DB}=await accounts(t);
 level(normal,5);
 const share='/api/game?view=ghess-review',play='/api/game?view=ghess';
 for(const path of ['/review','/review.js','/review.css','/review-assets/board.css','/review-assets/grades/book.png','/review-assets/art/wp.webp']){
  assert.equal((await fetch(undefined,path)).status,200,path);
 }
 assert.equal((await fetch(undefined,'/ghess/board.js')).status,404);
 assert.equal((await fetch(undefined,share)).status,404);
 const begin=await (await fetch(normal,play,{op:'start',...opts,previous:null})).json();
 const gameId=begin.game.id;
 const draft={id:gameId,deep:false,lines:[]};
 assert.equal((await fetch(normal,share,draft)).status,409);
 await fetch(normal,play,{op:'move',id:gameId,ply:0,from:'e2',to:'e4'});
 const {game}=await (await fetch(normal,play,{op:'resign',id:gameId,ply:2})).json();
 assert.ok(game.end);
 const count=()=>DB.immediate(sql=>sql.prepare('SELECT count(*) AS n FROM game_board_reviews').get().n);
 assert.equal(count(),0);
 const review=reviewRecord(game);
 const fake=()=>({ready(){},close(){},search(prefix){return [{cp:13,pv:[['e2e4','e7e5','g1f3'][prefix.length]]}]}});
 await evaluate(review,new AbortController().signal,()=>{},fake);
 const payload={...draft,lines:evidence(review),name:'Spoofed',moves:[],account:'spoof'};
 assert.equal((await fetch(undefined,share,payload)).status,401);
 assert.ok([403,409].includes((await fetch(owner,share,payload)).status));
 assert.equal((await fetch(normal,share,{...payload,lines:[[[42,'<script>']],null,null]})).status,400);
 assert.equal(count(),0);
 const {code}=await (await fetch(normal,share,payload)).json();
 assert.ok(code&&code!==gameId);
 assert.equal((await (await fetch(normal,share,payload)).json()).code,code);
 assert.equal(count(),1);
 const url=share+'&code='+code;
 const data=await (await fetch(undefined,url)).json();
 assert.deepEqual(data.match.moves.map(m=>m.san),game.moves.map(m=>m.san));
 for(const excluded of [id(normal),normal,gameId,'Spoofed','avatarUrl','opponent','rating'])assert.ok(!JSON.stringify(data).includes(excluded));
 assert.equal((await fetch(undefined,share+'&code='+gameId)).status,404);
 assert.equal((await fetch(normal,play,{op:'start',...opts,previous:gameId})).status,200);
 assert.deepEqual(await (await fetch(undefined,url)).json(),data);
});
test('Accuracy compares each color independently, ignores unfinished results and handles one-sided games',()=>{
 const sample=[{loss:.2},{loss:0},{label:'Checkmate'}];
 assert.equal(accuracy(sample,0),72.5);
 assert.equal(accuracy(sample,1),100);
 assert.equal(accuracy([{label:'Book'}],1),null);
 assert.equal(accuracy([null],0),null);
});


test('Creator practice favors close sacrifices, protects mates and grades each trailer sacrifice normally',async()=>{
 const {Chess}=await import('chess.js');
 const {studies,chooseLine}=await import('../client/owner-tactics.js');
 const best={cp:40,pv:['d1d7']},offer={cp:31,pv:['b3b8']};
 const board=new Chess(studies[0]);
 assert.equal((await chooseLine(board,[best,offer])).uci,'b3b8');
 assert.equal((await chooseLine(board,[best,{...offer,cp:29}])).uci,'d1d7');
 assert.equal((await chooseLine(board,[{...best,mate:2},offer])).uci,'d1d7');
 assert.equal(board.fen(),studies[0]);
 for(const [i,code] of ['b3b8','a5c3','c4g8'].entries()){
  const step=await chooseLine(new Chess(studies[i]),[{cp:29998,mate:2,pv:[code]},{cp:55,pv:['a1a2']}],true);
  assert.equal(step.move.uci,code);
  assert.equal(step.label,'Brilliant');
 }
});

import {planMove,preview,nextPlan} from '../web/ghess/plans.js';
import {creators,portrait} from '../web/ghess/roster.js';
import {playerNotifications} from '../server/game-notifications.mjs';

test('Bot response times vary with position and leave room for moves under time pressure',()=>{
 const g=play(fresh({clock:'10+0'}),'e2e4 e7e5 g1f3 b8c6 f3g5 d7d5 e4d5');
 const tempo=(r,ms=600000)=>botTempo(g,ms,()=>r);
 assert.ok(tempo(.05)<500&&tempo(.96)>4000);
 const think=tempo(.7);
 g.moves.at(-1).san='Nf7+';
 assert.ok(tempo(.7)>think);
 g.clock='1+0';
 assert.ok(tempo(.99)<2100);
 assert.ok(tempo(.99,2500)<110);
 assert.equal(tempo(.99,75),0);
});

test('Tricky requires a difficult new threat at Good or Inaccuracy, never a top or losing fork',async()=>{
 const g=play(fresh(),'b1c3 e7e5 c3b5 d8h4 b5c7');
 const record=replay({...g,end:{reason:'Resignation',winner:'w'}});
 const lines=[{cp:290,pv:['b5c7'],depth:14}];
 assert.equal((await gradeMove(record,4,lines,[{cp:-290,pv:['e8d8']}])).label,'Best');
 const top=[{cp:50,pv:['b5c3'],depth:14}];
 const reply=(cp,second)=>[{cp,pv:['e8d8']},{cp:second,pv:['e8e7']}];
 for(const cp of [-5,32]){
  const grade=await gradeMove(record,4,top,reply(cp,-230));
  assert.equal(grade.label,'Tricky');
  assert.match(grade.reason,/forks.*Kd8/);
  assert.equal(grade.alternative,'Nc3');
 }
 assert.equal((await gradeMove(record,4,top,reply(-5,-15))).label,'Good');
 assert.equal((await gradeMove(record,4,top,reply(32,25))).label,'Inaccuracy');
 assert.equal((await gradeMove(record,4,top,reply(-44,-270))).label,'Excellent');
 assert.equal((await gradeMove(record,4,top,reply(122,-250))).label,'Mistake');
 assert.deepEqual(record.moves[4].insight.targets.sort(),['a8','e8']);
 assert.equal((await gradeMove(record,4,[{cp:200,pv:['b5c3']}],[{cp:460,pv:['e8d8']}])).label,'Blunder');
 assert.equal(creators.groks.rating,2500);
 assert.equal(portrait('groks'),'/ghess/grades/groks.webp');
});

test('Tricky distinguishes mate threats from the same idea in the engine line',async()=>{
 const g=play(fresh(),'e2e4 e7e5 f1c4 b8c6 d1h5');
 const r=replay({...g,end:{reason:'Resignation',winner:'w'}});
 r.moves[4].book=null;
 const replies=[{cp:35,pv:['g7g6']},{cp:-29999,pv:['a7a6','h5f7']}];
 const threat=await gradeMove(r,4,[{cp:5,pv:['g1f3']}],replies);
 assert.equal(threat.label,'Tricky');
 assert.match(threat.reason,/Qxf7#.*g6/);
 assert.equal((await gradeMove(r,4,[{cp:5,pv:['d1f3']}],replies)).label,'Good');
});

test('Brilliant accepts a close second choice and excludes easy wins, trades and poor sacrifices',async()=>{
 const {Chess}=await import('chess.js');
 const {studies}=await import('../client/owner-tactics.js');
 const {offeredMaterial}=await import('../client/move-grades.js');
 const board=new Chess(studies[0]),m=board.move('Qb8+');
 const r={frames:[{fen:studies[0]},{fen:board.fen()}],moves:[{...m,uci:'b3b8'}],game:{mode:'classic',end:{}}};
 const grade=(a,b)=>gradeMove(r,0,[{cp:a,pv:['d1d7']},{cp:b,pv:['b3b8']}],[]);
 const close=await grade(25,10);
 assert.equal(close.label,'Brilliant');
 assert.equal(close.alternative,null);
 assert.ok(close.loss>0);
 assert.notEqual((await grade(425,414)).label,'Brilliant');
 assert.notEqual((await grade(25,-240)).label,'Brilliant');
 for(const [fen,san,expected] of [
  ['4k3/8/4p3/3p4/8/2N5/8/4K3 w - - 0 1','Nxd5',true],
  ['4k3/8/4p3/3n4/8/2N5/8/4K3 w - - 0 1','Nxd5',false],
  ['4k3/8/4p3/3n4/8/8/8/3RK3 w - - 0 1','Rxd5',true],
  ['4k3/8/4q3/3n4/8/2N5/8/3R2K1 w - - 0 1','Rxd5',false]
 ]){
  const b=new Chess(fen),move=b.move(san);
  assert.equal(offeredMaterial({fen:b.fen()},move),expected);
 }
});

test('Projected castling moves the rook and supports chaining and canceling dependent moves',()=>{
 for(const side of ['w','b']){
  const r=side==='w'?'1':'8',king='e'+r,rook='h'+r,to='g'+r,start={[king]:side+'k',[rook]:side+'r'};
  const queue=[planMove(start,side,king,to)];
  const projected=preview(start,queue);
  assert.equal(projected['f'+r],side+'r');
  assert.equal(projected[rook],undefined);
  queue.push(planMove(projected,side,'f'+r,king));
  assert.equal(preview(start,queue)[king],side+'r');
  assert.equal(start[rook],side+'r');
  assert.equal(planMove(start,side,king,to,'-'),undefined);
  assert.equal(planMove({...start,['f'+r]:side+'b'},side,king,to),undefined);
  const invalid=[...queue];assert.equal(nextPlan(invalid,start,[]),undefined);assert.equal(invalid.length,0);
  assert.equal(nextPlan(queue,start,[king+to]).to,to);
  assert.equal(nextPlan(queue,projected,['f'+r+king]).to,king);
 }
 const start={a7:'wp',e5:'wp',d5:'bp'};
 const projected=preview(start,[planMove(start,'w','a7','a8'),planMove(start,'w','e5','d6')]);
 assert.deepEqual(projected,{a8:'wq',d6:'wp'});
});

test('Ghess reports use the real opponent, notify only the owner in-game, preserve the final line and keep it private',async t=>{
 const {fetch,level,id,DB,sqlite}=await accounts(t);
 const foe='10000000000000008',endpoint='/api/game?view=fair-play';
 await fetch(foe,'/api/game');level(foe,5);level(normal,5);
 const cmd=async(who,body)=>(await fetch(who,'/api/game?view=ghess',body)).json();
 const {invite}=await cmd(foe,{...opts,op:'invite',previous:null});
 const {game}=await cmd(normal,{op:'join',code:invite.code});
 const report={op:'chess',id:game.id,category:'Cheating',details:'Please review these moves.',target:id(owner)};
 assert.equal((await fetch(owner,endpoint,report)).status,404);
 assert.equal((await fetch(normal,endpoint,{...report,id:crypto.randomUUID()})).status,404);
 assert.equal((await fetch(normal,endpoint,report)).status,200);
 assert.equal((await fetch(normal,endpoint,report)).status,429);
 const {reports:[row]}=await (await fetch(owner,endpoint,{op:'list'})).json();
 assert.equal(row.target,id(foe));assert.equal(row.replay,row.id);
 const view={op:'game',id:row.id};
 assert.equal((await fetch(normal,endpoint,view)).status,403);
 assert.equal((await fetch(foe,endpoint,view)).status,403);
 const notice=(await playerNotifications(DB,id(owner))).list.find(n=>n.report===row.id);
 assert.equal(notice.kind,'ghess-report');
 await cmd(foe,{op:'move',id:game.id,ply:0,from:'e2',to:'e4'});
 await cmd(normal,{op:'resign',id:game.id,ply:1});
 await cmd(normal,{...opts,op:'start',previous:game.id});
 const {match}=await (await fetch(owner,endpoint,view)).json();
 assert.equal(match.moves[0].san,'e4');assert.equal(match.end.reason,'Resignation');
 assert.equal(match.side,'b');assert.equal(match.opponent,undefined);
 assert.equal(match.players.b.role,'Reporter');
 assert.equal(match.players.w.role,'Reported');
 assert.equal((await playerNotifications(DB,id(foe))).list.some(n=>n.report),false);
 assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM game_bug_reports').get().n,0);
 assert.equal((await fetch(owner,endpoint,{op:'review',id:row.id})).status,200);
 assert.equal((await (await fetch(owner,endpoint,view)).json()).match.fen,match.fen);
});

test('Bot chat responds to the specific completion mentioned, including different roles on the same level',async()=>{
 const {narrator}=await import('../web/ghess/voices.js');
 const say=narrator({zoink:{tidal:['verified'],avernus:['91']},trick:{tidal:['first'],firework:['CherryTeam']},
  doggie:{grief:['97 twice']},colon:{coins:['81']},conix:{cold:['first list']},creatorgoal:{speed:['5x']},groks:{rhythm:['hammer']}});
 for(const [id,text,response] of [
  ['zoink','tidal wave','verified'],['zoink','Avernus','91'],['trick','Tidal Wave','first'],
  ['trick','firework','CherryTeam'],['doggie','GRIEF','97 twice'],['colon','coins','81'],
  ['conix','Cold Sweat','first list'],['creatorgoal','5x speed','5x'],['groks','rhythm','hammer']
 ])assert.equal(say({id,difficulty:id,moves:[]},'chat',{text}),response);
});

test('Ghess grades a tricky fork followed by a brilliant sacrifice and Anastasia’s mate',async()=>{
 const {Chess}=await import('chess.js');
 const {insight}=await import('../client/move-grades.js');
 // Stockfish MultiPV lines for this study, from the side to move.
 const rookStart='2r3k1/n4ppp/2r1n3/3N3R/8/4PP2/4K3/R7 w - - 0 30';
 const analysis=[
  [[-41,'a1a7 c6c2 e2d3 c2c5'],[-93,'d5e7 g8f8 e7c6 a7c6']],
  [[105,'g8f8 e7c6 a7c6 h5h7'],[-29998,'g8h8 h5h7 h8h7 a1h1']],
  [[29998,'h5h7 h8h7 a1h1'],[-141,'a1a7 c6c2 e2f1 c2c1']],
  [[-29999,'h8h7 a1h1']],
  [[29999,'a1h1']]
 ].map(lines=>lines.map(([cp,line])=>({cp,pv:line.split(' '),depth:12})));
 const board=new Chess(rookStart),moves=[],frames=[{fen:board.fen()}];
 for(const san of ['Ne7+','Kh8','Rxh7+','Kxh7','Rh1#']){
  const m=board.move(san);
  moves.push({...m,uci:m.lan,insight:insight(board,m)});
  frames.push({fen:board.fen()});
  if(san==='Ne7+')for(const sq of ['c6','c8','g8'])assert.ok(board.attackers(sq,'w').includes('e7'));
  if(san==='Rxh7+')assert.deepEqual(board.moves(),['Kxh7']);
 }
 const record={frames,moves,game:{mode:'classic',end:{winner:'w'}}};
 const grades=await Promise.all(moves.map((_,i)=>gradeMove(record,i,analysis[i],analysis[i+1]||[])));
 assert.deepEqual(grades.map(s=>s.label),['Tricky','Blunder','Brilliant','Forced','Checkmate']);
 assert.equal(moves[0].insight.motif,'fork');
 assert.ok(board.isCheckmate());
});
