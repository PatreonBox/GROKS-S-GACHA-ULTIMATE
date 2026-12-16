import assert from 'node:assert/strict';
import test from 'node:test';
import {gameRoutes} from '../server/game.mjs';
import {findPlayer} from '../server/player-directory.mjs';
import {socialPrivacy,profileContact} from '../server/social.mjs';
import {openGameDatabase} from '../server/sqlite.mjs';
import {newWallet} from '../web/game-rules.js';
import {playerXpAtLevel} from '../web/player-progression.js';

function fixture(t){
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const game=gameRoutes(()=>[],()=>false),origin='https://social.example';
 let sequence=0;
 function player(name,wallet={}){
  const id=crypto.randomUUID(),discord=String(1580000000000000000n+BigInt(++sequence));
  sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,1)')
   .run(id,'discord:'+discord,JSON.stringify({...newWallet(),...wallet}));
  sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)').run(discord,name,name);
  return {id,discord};
 }
 async function call(who,query='',body,expected=200,extra={},route='social'){
  const response=await game(new Request(origin+'/api/'+route+query,{method:body?'POST':'GET',
   ...(body?{headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}),
  {DB,guestOnly:true,discordEnabled:true,discordUser:who?.discord,...extra});
  const data=await response.json();
  assert.equal(response.status,expected,JSON.stringify(data));return data;
 }
 return {DB,sqlite,call,player};
}
test('Trading lists accepted friends and respects eligibility and current inventory privacy',async t=>{
 const {call,player,sqlite}=fixture(t),playerXp=playerXpAtLevel(15);
 const a=player('Ana',{playerXp}),b=player('Ben',{playerXp,social:{inventory:'friends'}}),
  c=player('Cal',{playerXp,trade:{enabled:false}}),d=player('Dan',{playerXp,social:{inventory:'private'}}),
  e=player('Eli'),f=player('Faye',{playerXp});
 for(const p of [a,c,d,e]){await call(b,'',{action:'request',player:p.id});await call(p,'',{action:'accept',player:b.id});}
 await call(b,'',{action:'request',player:f.id});
 const traders=async(who,name,code=200)=>call(who,'?view='+name,undefined,code,{},'trades');
 assert.deepEqual((await traders(b,'friends')).players.map(p=>[p.name,p.tradeEnabled,p.canBrowse,p.level]),
  [['Ana',true,true,15],['Cal',false,true,15],['Dan',true,false,15],['Eli',true,true,0]]);
 assert.equal((await traders(a,'partner&id='+b.id)).canBrowse,true);
 assert.deepEqual(await traders(c,'friends'),{enabled:false,players:[]});
 await traders(e,'friends',403);
 await traders(b,'partner&id='+c.id,403);
 sqlite.prepare('UPDATE game_profiles SET banned_at=1 WHERE player_id=?').run(d.id);
 await call(a,'',{action:'remove',player:b.id});
 assert.deepEqual((await traders(b,'friends')).players.map(p=>p.id),[c.id,e.id]);
});
test('Friends accept, decline, withdraw and remove requests with participant checks',async t=>{
 const {call,player}=fixture(t),a=player('Ana'),b=player('Ben'),c=player('Cal');
 const change=(from,to,action,status)=>call(from,'',{action,player:to.id},status);
 await call(null,'',undefined,401);
 assert.deepEqual((await call(a,'?view=search&q=ben')).players.map(p=>p.id),[b.id]);
 await change(a,a,'request',400);
 const settings=await call(b,'',{action:'settings',settings:{requests:false,badges:'friends'}});
 assert.equal(settings.settings.requests,false);
 assert.equal((await call(a,'?view=search&q=ben')).players[0].requests,false);
 await change(a,b,'request',403);
 await call(b,'',{action:'settings',settings:{requests:true}});
 assert.equal((await change(a,b,'request')).outgoing[0].id,b.id);
 await change(a,b,'request');
 assert.equal((await call(b)).incoming.length,1);
 await change(c,a,'accept',409);await change(a,b,'accept',409);await change(b,a,'cancel',409);
 await change(b,a,'decline');await change(a,b,'request');await change(a,b,'cancel');
 await change(a,b,'request');
 const mine=await change(b,a,'request');
 assert.equal(mine.friends.length,1);
 assert.equal((await call(a)).friends[0].visibility.badges,true);
 await change(c,b,'remove',409);await change(a,b,'remove');
 assert.deepEqual((await call(b)).friends,[]);
});
test('Friends messages enforce membership, support safe retries, read state and backward pagination',async t=>{
 const {call,player}=fixture(t),a=player('Ana'),b=player('Ben'),c=player('Cal');
 const send=(from,other,text,requestId=crypto.randomUUID(),status)=>call(from,'',{action:'message',player:other.id,text,requestId},status);
 const thread=other=>'?view=messages&player='+other.id;
 await send(a,b,'Hey',undefined,403);
 await call(a,'',{action:'request',player:b.id});await call(b,'',{action:'accept',player:a.id});
 const key=crypto.randomUUID();
 const {message}=await send(a,b,'  Hi Ben  ',key);
 assert.equal(message.text,'Hi Ben');
 assert.deepEqual((await send(a,b,'Hi Ben',key)).message,message);
 await send(a,b,'replacement',key,409);await send(a,b,'\u0000',undefined,400);
 for(let i=0;i<31;i++)await send(a,b,'message '+i);
 assert.equal((await call(b)).unread,32);
 const page=await call(b,thread(a));
 assert.equal(page.messages.length,30);assert.equal(page.hasMore,true);
 const older=await call(b,thread(a)+'&before='+page.messages[0].id);
 assert.deepEqual(older.messages.map(m=>m.text),['Hi Ben','message 0']);
 assert.equal((await call(b)).unread,0);await call(c,thread(a),undefined,403);
 await call(b,'',{action:'remove',player:a.id});await call(a,thread(b),undefined,403);
 await send(a,b,'after removal',undefined,403);
});
test('Social inventory, showcase and badge access follow per-player visibility and existing private settings',async t=>{
 const {DB,sqlite,call,player}=fixture(t),a=player('Ana'),b=player('Ben',{shareBestCard:false,training:{76:{level:3}}}),c=player('Cal');
 const view='?view=inventory&player='+b.id;
 const put=sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)');
 for(let i=50;i<82;i++)put.run(b.id,i,JSON.stringify({id:i,row:[i,'Story '+i,'maker'],copies:2}));
 assert.equal((await call(c,view)).hasMore,true);
 assert.equal((await call(a,view+'&page=1')).cards.length,2);
 assert.deepEqual((await call(c,view+'&q=76')).cards[0].training,{level:3});
 assert.equal((await socialPrivacy(DB,null,b.id)).flexes,false);
 await call(b,'',{action:'settings',settings:{inventory:'friends',flexes:'friends',badges:'private'}});
 await call(b,'',{action:'settings',settings:{requests:'yes'}},400);
 await call(a,view,undefined,403);
 assert.equal((await call(a,'?view=search&q=ben')).players[0].visibility.inventory,false);
 await call(a,'',{action:'request',player:b.id});await call(b,'',{action:'accept',player:a.id});
 assert.equal((await call(a,view)).total,32);
 assert.deepEqual(await socialPrivacy(DB,a.id,b.id),{flexes:true,badges:false,inventory:true});
 assert.deepEqual(await socialPrivacy(DB,c.id,b.id),{flexes:false,badges:false,inventory:false});
 assert.deepEqual(await socialPrivacy(DB,b.id,b.id),{flexes:true,badges:true,inventory:true});
 sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.profileHidden',json('true')) WHERE player_id=?").run(b.id);
 await call(a,view,undefined,403);
 assert.equal((await call(b,view)).total,32);
});
test('Discord suggestions only include eligible matching accounts in the active directory',async t=>{
 const {call,player,sqlite}=fixture(t),a=player('Ana'),b=player('Ben'),c=player('Cal'),d=player('Dan'),e=player('Eli'),f=player('Faye');
 await call(c,'',{action:'settings',settings:{requests:false}});await call(a,'',{action:'request',player:d.id});
 sqlite.prepare('UPDATE game_profiles SET banned_at=1 WHERE player_id=?').run(f.id);
 const env={discordFriendStatus:'ready',discordFriendIds:()=>[a,b,b,c,d,e,f].map(p=>p.discord),
  testRankingOwners:[a,b,c,d,f].map(p=>'discord:'+p.discord)};
 const permitted=await call(a,'?view=suggestions',undefined,200,env);
 assert.equal(permitted.discordStatus,'ready');assert.deepEqual(permitted.players.map(p=>p.id),[b.id]);
 assert.deepEqual(await call(a,'?view=suggestions'),{players:[],discordStatus:'unavailable'});
 assert.deepEqual(await call(a,'?view=suggestions',undefined,200,{discordFriendStatus:'connect'}),{players:[],discordStatus:'connect'});
 await call(a,'?view=inventory&player='+e.id,undefined,404,env);
 assert.deepEqual((await call(a,'?view=search&q=Eli',undefined,200,env)).players,[]);
});

test('Concurrent settings and retried messages preserve distinct choices and a single message',async t=>{
 const {call,sqlite,player}=fixture(t),a=player('Ana'),b=player('Ben');
 await Promise.all([call(a,'',{action:'settings',settings:{badges:'friends',requests:false}}),
  call(a,'',{action:'settings',settings:{inventory:'private'}})]);
 assert.deepEqual((await call(a)).settings,{badges:'friends',requests:false,flexes:'anyone',inventory:'private',messages:'friends',clanInvites:'anyone',roomChat:'anyone',clanProfile:'anyone'});
 await call(a,'',{action:'request',player:b.id});await call(b,'',{action:'accept',player:a.id});
 const send={action:'message',player:a.id,text:'One delivery',requestId:crypto.randomUUID()};
 const copies=await Promise.all([call(b,'',send),call(b,'',send),call(b,'',send)]);
 assert.equal(new Set(copies.map(c=>c.message.id)).size,1);
 assert.equal((await call(a)).unread,1);
 await call(a,'',{action:'remove',player:b.id});
 await call(b,'',{...send,requestId:crypto.randomUUID()},403);
 assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM game_direct_messages').get().n,1);
 await call(a,'',{action:'request',player:b.id});await call(b,'',{action:'accept',player:a.id});
 const thread=await call(a,'?view=messages&player='+b.id);
 assert.deepEqual(thread.messages.map(m=>m.id),[copies[0].message.id]);
 assert.equal((await call(a)).unread,0);
});

test('Messages require mutual permission, show non-friends in the inbox and respect Off immediately',async t=>{
 const {call,player}=fixture(t),a=player('Anna'),b=player('Benny'),c=player('Caro');
 const setting=(who,messages,status)=>call(who,'',{action:'settings',settings:{messages}},status);
 const send=(who,p,status)=>call(who,'',{action:'message',requestId:crypto.randomUUID(),text:'hey',player:p.id},status);
 const read=(who,p,status)=>call(who,'?view=messages&player='+p.id,undefined,status);
 await setting(a,'sometimes',400);
 await setting(a,'anyone');
 await send(a,b,403);await send(b,a,403);
 await setting(b,'anyone');
 await send(a,b);await send(a,b);
 assert.equal((await call(c)).unread,0);
 await read(c,b,403);
 const inbox=await call(b);
 assert.deepEqual(inbox.chats.map(p=>[p.id,p.unread]),[[a.id,2]]);
 assert.equal(inbox.unread,2);
 assert.equal((await read(b,a)).messages.length,2);
 assert.equal((await call(b)).unread,0);
 await send(b,a);
 await call(a,'',{action:'request',player:b.id});
 assert.equal((await call(a)).unread,1);
 await call(b,'',{action:'accept',player:a.id});
 assert.equal((await call(a)).chats.length,0);
 assert.equal((await call(a)).unread,1);
 await setting(b,'private');
 await send(a,b,403);await send(b,a,403);await read(a,b,403);
 assert.equal((await call(a)).unread,0);
 await setting(b,'friends');await send(a,b);
});
test('Player search preserves rank, excludes hidden profiles and returns profile actions',async t=>{
 const {call,player,DB}=fixture(t),a=player('Anna'),b=player('Bluejay'),c=player('Blueberry',{profileHidden:true});
 const board=query=>call(a,query,undefined,200,{},'players');
 const original=(await board('')).rows.find(p=>p.id===b.id);
 const result=await board('?q=%40bLuE');
 assert.equal(result.matches,1);
 assert.equal(result.rows[0].id,b.id);
 assert.equal(result.rows[0].place,original.place);
 assert.equal((await board('?q='+b.discord)).rows[0].id,b.id);
 assert.equal((await board('?q='+c.id)).matches,0);
 assert.equal((await profileContact(DB,await findPlayer(DB,a.id),await findPlayer(DB,b.id))).person.relation,'none');
});
