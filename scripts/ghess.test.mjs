import test from 'node:test';
import assert from 'node:assert/strict';
import {brotliDecompressSync} from 'node:zlib';
import worker from '../dist/server/index.js';
import {openGameDatabase} from '../server/sqlite.mjs';
import {startMatch,applyMove,boardRequest} from '../server/ghess.mjs';
import {clocks,rivals} from '../web/owner/rules.js';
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
 return {fetch,DB,id};
}
async function content(res){
 const bytes=Buffer.from(await res.arrayBuffer());
 return (res.headers.get('content-encoding')==='br'?brotliDecompressSync(bytes):bytes).toString();
}
test('Owner panel, commands, game, music-free board resources and server data stay private',async t=>{
 const {fetch}=await accounts(t);
 const publicHtml=await content(await fetch(normal,'/'));
 assert.doesNotMatch(publicHtml,/id="adminTools"|data-open-admin|admin-market|market-admin\.js|\/owner\/|ghess/i);
 assert.match(await content(await fetch(owner,'/')),/id="adminTools"/);
 for(const path of ['/admin-tools.js','/market-admin.js','/owner/index.html','/owner/games.js','/owner/board.js','/owner/pieces.js','/owner/board.css','/owner/banter.js','/owner/art/bq.webp','/owner/art/gain.webp','/owner/capture.mp3','/owner/move.mp3','/owner/mate.mp3']){
  assert.equal((await fetch(normal,path)).status,404,path);
  const res=await fetch(owner,path);
  assert.equal(res.status,200,path);
  assert.match(res.headers.get('cache-control'),/no-store/);
 }
 assert.equal((await fetch(normal,'/api/game?view=ghess',{op:'read'})).status,404);
 assert.equal((await fetch(normal,'/api/game?view=admin-market')).status,403);
 const board=async(input,code=200)=>{
  const res=await fetch(owner,'/api/game?view=ghess',input),result=await res.json();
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
 assert.equal(state.losses,3);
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
test('Isolated multiplayer rules still bind seats and score each match once while HTTP invitations are disabled',async t=>{
 const {fetch,DB,id}=await accounts(t);
 const stranger='10000000000000003';
 await fetch(stranger,'/api/game');
 async function post(who,body,status=200){
  const auth={admin:who===owner,adminOwner:'discord:'+owner};
  const result=boardRequest(DB,'discord:'+who,body,auth);
  if(status!==200)return assert.rejects(result,err=>err.status===status);
  return result;
 }
 const invite=async()=> (await post(owner,{...opts,op:'invite',previous:null})).invite;
 await post(normal,{...opts,op:'invite',previous:null},404);
 const cancelled=await invite();
 await post(owner,{op:'cancel',code:cancelled.code});
 await post(normal,{op:'join',code:cancelled.code},404);
 const expired=await invite();
 DB.immediate(sql=>sql.prepare('UPDATE game_board_rooms SET expires=0').run());
 await post(normal,{op:'join',code:expired.code},404);
 const {code}=await invite();
 await post(owner,{op:'join',code},404);
 assert.equal((await post(normal,{op:'preview',code})).joined,false);
 assert.equal((await fetch(normal,'/owner/board.js')).status,404);
 const watching=post(owner,{op:'poll',code});
 const b=await post(normal,{op:'join',code});
 assert.equal((await watching).game.id,b.game.id);
 assert.equal(b.game.side,'b');
 assert.equal(b.game.opponent.id,id(owner));
 assert.equal(b.legal.length,0);
 assert.equal(b.rating,400);
 assert.equal((await post(normal,{op:'join',code})).game.id,b.game.id);
 await post(stranger,{op:'join',code},404);
 await post(stranger,{op:'read'},404);
 await post(normal,{...opts,op:'start',previous:null},404);
 assert.equal((await fetch(normal,'/owner/board.js')).status,404);
 for(const path of ['/owner/index.html','/market-admin.js','/admin-tools.js'])assert.equal((await fetch(normal,path)).status,404);
 const move=(ply,from,to)=>({op:'move',id:b.game.id,ply,from,to});
 await post(normal,move(0,'e2','e4'),409);
 const waitingForWhite=post(normal,{op:'poll',id:b.game.id,ply:0});
 await post(owner,move(0,'f2','f3'));
 assert.equal((await waitingForWhite).game.moves[0].san,'f3');
 await post(owner,move(0,'f2','f3'),409);
 await post(normal,move(1,'e7','e5'));
 await post(owner,move(2,'g2','g4'));
 const winner=await post(normal,move(3,'d8','h4'));
 const loser=await post(owner,{op:'read'});
 assert.equal(winner.game.end.reason,'Checkmate');
 assert.equal(winner.game.end.delta,16);
 assert.equal(loser.game.end.delta,-16);
 assert.equal(loser.game.fen,winner.game.fen);
 assert.equal(loser.rating+winner.rating,800);
 assert.equal((await post(normal,{op:'resign',id:b.game.id,ply:4})).wins,1);
 assert.equal((await post(owner,{op:'read'})).losses,1);
 await post(owner,{...opts,op:'start',previous:b.game.id});
 assert.equal((await fetch(normal,'/owner/board.js')).status,404);
 await post(normal,{op:'read'},404);
});
test('The owner-only release rejects old invitation links, guest seats and assumed roles',async t=>{
 const {fetch,DB,id}=await accounts(t);
 const endpoint='/api/game?view=ghess';
 assert.doesNotMatch(await content(await fetch(normal,'/')),/match-invite|\/owner\/|ghess/i);
 assert.doesNotMatch(await content(await fetch(normal,'/app.js')),/match-invite|openChallenge/);
 assert.doesNotMatch(await content(await fetch(owner,'/owner/board.js')),/option\('opponent'|'Create link'/);
 const code=crypto.randomUUID(),adminOwner='discord:'+owner;
 const legacy=(who,input)=>boardRequest(DB,'discord:'+who,input,{admin:who===owner,adminOwner});
 const room=(await legacy(owner,{op:'invite',...opts,previous:null})).invite;
 const guest=await legacy(normal,{op:'join',code:room.code});
 for(const op of ['preview','join','unlock','invite','read','poll','start','move','resign','cancel']){
  const body={...opts,op,id:guest.game.id,code:room.code,ply:0,admin:true,solo:false,adminOwner,owner,discordUser:owner};
  assert.equal((await fetch(undefined,endpoint,body)).status,401);
  assert.equal((await fetch(normal,endpoint,body)).status,404,op);
 }
 for(const op of ['invite','join','preview','poll','cancel'])
  assert.equal((await fetch(owner,endpoint,{...opts,op,code,solo:false})).status,404);
 for(const path of ['/match-invite.js','/owner/index.html','/owner/board.js','/owner/board.css','/owner/games.js','/owner/art/bq.webp','/owner/move.mp3']){
  for(const account of [undefined,normal]){
   const response=await fetch(account,path+'?v=1');
   assert.equal(response.status,404,path);
   assert.match(response.headers.get('cache-control'),/no-store/);
  }
 }
 const state=await (await fetch(owner,endpoint,{op:'read'})).json();
 assert.equal(state.game.end.delta,0);
 assert.equal(state.rating,400);
 const old=DB.immediate(sql=>JSON.parse(sql.prepare('SELECT state FROM game_board_matches WHERE player_id=?').get(id(normal)).state));
 assert.equal(old.game.end.delta,0);
 assert.equal(old.rating,400);
 const next=await (await fetch(owner,endpoint,{op:'start',...opts,previous:state.game.id})).json();
 assert.equal(next.legal.length,20);
 assert.equal((await fetch(normal,'/api/game')).status,200);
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
