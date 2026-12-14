import {createDiscordAuth,officialGuildId} from '../server/discord.mjs';
import {countdownInvites,inviteDetails} from '../server/referrals.mjs';
import {grantDiscordKeyBonus,playerNotifications} from '../server/game-notifications.mjs';
import {launchHype} from '../web/title/invites.js';
import {impact} from '../web/title/celebration.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openGameDatabase} from '../server/sqlite.mjs';
import {newWallet} from '../web/game-rules.js';
import {opening,scheduleLaunch,launchReset} from '../server/launch-reset.mjs';
import {releaseMusic} from '../web/title/lineup.js';
import {clearOldRuns} from '../web/title/opening.js';
import {archiveLaunchMix,songs} from '../web/soundtracks.js';

function fixture(t){
 const {sqlite,DB}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const row=query=>sqlite.prepare(query).get();
 const count=table=>row('SELECT COUNT(*) AS n FROM '+table).n;
 const value=()=>JSON.parse(row("SELECT wallet FROM game_profiles WHERE player_id='test'").wallet);
 const wallet={...newWallet(),playerXp:1402,coins:88000,profileHidden:true,shareInvest:false,social:{messages:'friends'},
  mine:{production:43},invest:{cost:150},tutorial:{phase:'done'},demonKeys:33};
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,revision,wallet,updated_at,banned_at) VALUES(?,?,?,?,?,?)')
  .run('test','discord:test',4,JSON.stringify(wallet),1,77);
 sqlite.exec(`INSERT INTO game_cards(player_id,level_id,card) VALUES('test',1,'{}');
  INSERT INTO game_market VALUES(1,1,'{}');
  INSERT INTO game_market_holdings VALUES('test','GDK',33);
  INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES('hash','test',9999999999999);`);
 return {sqlite,DB,count,value,row};
}
test('A real opening clears playtest progress only, exactly once across restarts',t=>{
 const {DB,count,value,row,sqlite}=fixture(t);
 let now=opening-1;
 assert.equal(opening,Date.UTC(2026,11,14,15));
 const launch=scheduleLaunch(DB,opening,()=>now);
 assert.equal(launch.status,'scheduled');
 assert.equal(launch.check(),false);
 assert.equal(value().coins,88000);
 assert.equal(count('game_market_holdings'),1);
 const pending=launch.database.prepare("UPDATE game_profiles SET wallet='{}'").bind();
 assert.equal(DB.immediate(sql=>launchReset(sql)).available,false);
 assert.throws(()=>DB.immediate(sql=>launchReset(sql,{})),/scheduled/);
 now=opening;
 const resumed=scheduleLaunch(DB,opening,()=>now);
 assert.equal(resumed.check(),true);
 assert.equal(resumed.status,'complete');
 assert.equal(launch.check(),false);
 assert.throws(()=>pending.run(),/reload/);
 for(const table of ['game_market_holdings','game_market','game_cards'])assert.equal(count(table),0);
 for(const table of ['game_discord_sessions','game_profiles','launch_marker'])assert.equal(count(table),1);
 assert.equal(row('SELECT banned_at FROM game_profiles').banned_at,77);
 assert.equal(row('SELECT generation FROM game_maintenance').generation,1);
 assert.deepEqual(value(),{...newWallet(),profileHidden:true,shareInvest:false,social:{messages:'friends'},cardsRevision:5});
 sqlite.exec("UPDATE game_profiles SET wallet=json_set(wallet,'$.coins',31415)");
 assert.equal(scheduleLaunch(DB,opening,()=>now+200).check(),false);
 assert.equal(value().coins,31415);
});
test('Opening resets owner, testers and ordinary saves across multiple pages, including scores',t=>{
 const {DB,sqlite,count,row}=fixture(t);
 const insert=sqlite.prepare(`INSERT INTO game_profiles(player_id,owner,revision,wallet,updated_at,ranking_xp,
  collection_power,power_version,collection_rep,last_request,leaderboard_excluded) VALUES(?,?,6,?,1,42000,1200,10,30,'request',?)`);
 const score=sqlite.prepare("INSERT INTO game_arcade_scores VALUES(?,'training','saw',80,12)");
 const wallet=JSON.stringify({...newWallet(),coins:45000,playerXp:42000,demonKeys:800,kingdom:{tower:{level:3}},
  tutorial:{phase:'done'},campaign:{one:true},achievements:{all:true},arcadeWins:{wordle:20},puzzleRun:{token:'old'}});
 for(let i=0;i<205;i++){
  const id=i?'player-'+i:'owner';
  insert.run(id,'discord:'+id,wallet,Number(i===0));
  score.run(id);
 }
 let now=opening-1;
 const launch=scheduleLaunch(DB,opening,()=>now);
 assert.equal(launch.check(),false);
 assert.equal(count('game_arcade_scores'),205);
 now=opening;
 assert.equal(launch.check(),true);
 assert.equal(count('game_profiles'),206);
 assert.equal(count('game_arcade_scores'),0);
 const players=sqlite.prepare("SELECT * FROM game_profiles WHERE player_id!='test'").all();
 assert.equal(players.length,205);
 for(const player of players){
  assert.deepEqual(JSON.parse(player.wallet),{...newWallet(),cardsRevision:7});
  assert.equal(player.revision,7);
  assert.equal(player.ranking_xp,0);
  assert.equal(player.collection_power,null);
  assert.equal(player.collection_rep,null);
  assert.equal(player.power_version,0);
  assert.equal(player.last_request,null);
 }
 assert.equal(row("SELECT leaderboard_excluded FROM game_profiles WHERE player_id='owner'").leaderboard_excluded,1);
});

test('If any step fails even the receipt rolls back and the next request retries',t=>{
 const {DB,count,value,sqlite}=fixture(t);
 let now=opening-900;
 const launch=scheduleLaunch(DB,opening,()=>now);
 sqlite.exec("CREATE TRIGGER interrupt_clear BEFORE DELETE ON game_cards BEGIN SELECT RAISE(ABORT, 'fail'); END;");
 now=opening;
 assert.throws(()=>launch.check(),/fail/);
 assert.equal(count('game_market_holdings'),1);
 assert.equal(count('launch_marker'),0);
 assert.equal(value().playerXp,1402);
 assert.equal(launch.status,'scheduled');
 sqlite.exec('DROP TRIGGER interrupt_clear');
 assert.equal(launch.check(),true);
 assert.equal(value().playerXp,0);
});
test('Unscheduled, unrelated, late and already reset servers never auto-clear',t=>{
 const {DB,count,value,sqlite}=fixture(t);
 assert.equal(scheduleLaunch(DB,null),null);
 assert.equal(scheduleLaunch(DB,opening+1,()=>opening-2000),null);
 const late=scheduleLaunch(DB,opening,()=>opening+10);
 assert.equal(late.status,'unarmed');
 assert.equal(late.check(),false);
 sqlite.exec('INSERT INTO launch_marker(id,completed) VALUES(1,10)');
 assert.equal(scheduleLaunch(DB,opening,()=>opening-100).status,'complete');
 assert.equal(count('launch_schedule'),0);
 assert.equal(value().playerXp,1402);
});
test('Saved run cleanup is scoped to this event and leaves new progress and settings alone',t=>{
 for(const name of ['sessionStorage','localStorage']){
  const obj={};
  Object.defineProperties(obj,{getItem:{value:k=>obj[k]},setItem:{value:(k,v)=>obj[k]=v},removeItem:{value:k=>delete obj[k]}});
  Object.defineProperty(globalThis,name,{value:obj,configurable:true});
  t.after(()=>delete globalThis[name]);
 }
 localStorage['gdk-menu']='muted';localStorage['gdk-lane:42']='checkpoint';
 sessionStorage['gdlb.test.v1.welcome']='old';
 clearOldRuns({releaseAt:opening,launchReset:'scheduled'});
 assert.equal(localStorage['gdk-lane:42'],'checkpoint');
 const event={releaseAt:opening,launchReset:'complete'};
 clearOldRuns(event);
 assert.equal(sessionStorage['gdlb.test.v1.welcome'],undefined);
 assert.equal(localStorage['gdk-lane:42'],undefined);
 assert.equal(localStorage['gdk-menu'],'muted');
 localStorage['gdk-lane:42']='new';clearOldRuns(event);
 assert.equal(localStorage['gdk-lane:42'],'new');
});
test('The 14-track launch mix ships in full. New recordings archive without duplicating originals',t=>{
 assert.equal(new Set(releaseMusic.map(s=>s.src)).size,14);
 assert.deepEqual(releaseMusic.slice(0,2).map(s=>s.id),['boss','music/gdk-menu']);
 for(const {src} of releaseMusic)assert.ok(readFileSync('dist/music/'+src.split('/').pop()).length>1000);
 const old=songs.length;
 globalThis.document=new EventTarget();
 t.after(()=>delete globalThis.document);
 archiveLaunchMix();archiveLaunchMix();
 assert.equal(songs.length,old+10);
 for(const {src} of releaseMusic)assert.equal(songs.filter(s=>s.src===src).length,1);
});

test('The launch emblem follows the victory recording through the gold finale',()=>{
 assert.equal(impact(0),0);
 assert.ok(impact(.405)>impact(.39));
 assert.equal(impact(5.787),1);
 assert.equal(impact(6.5),0);
 assert.deepEqual(readFileSync('dist/music/opening-victory.mp3'),readFileSync('web/title/opening-victory.mp3'));
});

test('Countdown invites use verified new sign-ins and pay the same ten slots once across launch',async t=>{
 const {DB,sqlite,row}=fixture(t);
 let now=opening-30000,current;
 const launch=scheduleLaunch(DB,opening,()=>now);
 const origin='https://test.example',uid=i=>String(1480000000000000000n+BigInt(i));
 const auth=createDiscordAuth(sqlite,{origin,clientId:'1570000000000000000',ownerOnlyDiscordId:uid(90),
  allowTester:()=>now>=opening,countdownActive:()=>launch.status==='scheduled'},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture'}:{id:current,username:'cube_'+current.slice(-2)}));
 const go=request=>auth.handle(request,new URL(request.url));
 async function signin(i,query='?countdown=1',browser=''){
  current=uid(i);
  const begin=go(new Request(origin+'/signin-with-discord'+query,{headers:{cookie:browser}}));
  const next=new URL(begin.headers.get('Location'));
  if(next.origin===origin)return {params:next.searchParams};
  const state=next.searchParams.get('state');
  const cookies=begin.headers.getSetCookie().map(c=>c.split(';')[0]);
  const finish=await go(new Request(origin+'/api/auth/discord/callback?'+new URLSearchParams({state,code:'fixture-code'}),
   {headers:{cookie:cookies.join('; ')}}));
  return {params:new URL(finish.headers.get('Location')).searchParams,browser:cookies[1]};
 }
 assert.equal((await signin(0,'')).params.get('discord'),'restricted');
 const host=await signin(0);
 assert.equal(host.params.get('invites'),'open');
 const info=()=>countdownInvites(sqlite,uid(0));
 const {code}=info(),query='?ref='+code.toUpperCase().match(/.{1,5}/g).join('-');
 assert.match(code,/^[a-f0-9]{20}$/);
 const account=()=>row("SELECT * FROM game_profiles WHERE owner='discord:"+uid(0)+"'");
 const player=account().player_id,before=account().wallet;
 assert.equal((await signin(12,'?ref=invalid')).params.get('invites'),'invalid');
 assert.equal((await signin(13,query,host.browser)).params.get('invites'),'unused');
 assert.equal((await signin(0,query)).params.get('invites'),'unused');
 await signin(14);
 assert.equal((await signin(14,query)).params.get('invites'),'unused');
 for(let i=1;i<=10;i++){
  assert.equal((await signin(i,query)).params.get('invites'),'joined');
  if(i===1)assert.equal((await signin(i,query)).params.get('invites'),'unused');
  assert.equal(info().earned,i*10);
 }
 assert.equal((await signin(11,query)).params.get('invites'),'invalid');
 assert.equal(info().friends.length,10);
 assert.equal(account().wallet,before);
 assert.ok(info().friends.every(f=>f.paidAt===null&&f.keys===10&&f.username.startsWith('cube_')));
 assert.equal((await playerNotifications(DB,player)).unread,0);
 sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.profileHidden',1) WHERE owner=?").run('discord:'+uid(5));
 assert.equal(info().friends.filter(f=>f.username===null).length,1);
 now=opening;
 sqlite.exec("CREATE TRIGGER fail_receipt BEFORE INSERT ON game_notifications BEGIN SELECT RAISE(ABORT,'fail receipt'); END");
 assert.throws(()=>launch.check(),/fail receipt/);
 assert.equal(account().wallet,before);
 assert.ok(info().friends.every(f=>f.paidAt===null));
 sqlite.exec('DROP TRIGGER fail_receipt');
 assert.equal(launch.check(),true);
 assert.equal(JSON.parse(account().wallet).demonKeys,130);
 const live=await inviteDetails(DB,account());
 assert.equal(live.code,code);
 assert.equal(live.earned,100);
 assert.ok(live.friends.every(f=>f.paidAt===opening));
 const messages=await playerNotifications(DB,player);
 assert.equal(messages.unread,10);
 assert.ok(messages.list.every(m=>m.kind==='referral'));
 assert.ok(messages.list.some(m=>m.playerName==='cube_10'));
 assert.ok(messages.list.every(m=>m.playerName!=='cube_05'));
 await signin(11,query);
 assert.equal(scheduleLaunch(DB,opening,()=>now).check(),false);
 assert.equal(JSON.parse(account().wallet).demonKeys,130);
 assert.equal((await playerNotifications(DB,player)).unread,10);
});

test('Countdown Discord verification saves 15 keys once, independent of referral rewards',async t=>{
 const {DB,sqlite,count}=fixture(t);
 const origin='https://test.example',id='1480000000000000071',friend='1480000000000000072';
 let now=opening-30000,current=id,mode='absent',checks=0;
 const launch=scheduleLaunch(DB,opening,()=>now);
 const auth=createDiscordAuth(sqlite,{origin,clientId:'1570000000000000000',guildId:officialGuildId,
  ownerOnlyDiscordId:'1480000000000000090',allowTester:()=>now>=opening,countdownActive:()=>launch.status==='scheduled'},
  async url=>{
   if(url.endsWith('/oauth2/token'))return Response.json({access_token:'fixture'});
   if(url.endsWith('/users/@me'))return Response.json({id:current,username:'member'+current.slice(-2)});
   assert.equal(url,'https://discord.com/api/v10/users/@me/guilds/'+officialGuildId+'/member');
   checks++;
   if(mode==='absent'||mode==='offline')return new Response(null,{status:mode==='absent'?404:503});
   return Response.json({joined_at:'2026-11-27T12:00:00Z',pending:mode==='pending',user:{id:mode==='wrong'?friend:current}});
  });
 const run=(path,headers,method='GET')=>{
  const req=new Request(origin+path,{method,headers});
  return auth.handle(req,new URL(req.url));
 };
 const route='/api/auth/discord/membership?countdown=1&return_to=/%23menu';
 async function verify(cookie='',ref=''){
  const start=run(route+(ref?'&ref='+ref:''),{cookie,origin},'POST');
  const url=new URL(start.headers.get('location'));
  assert.equal(url.searchParams.get('scope'),'identify guilds.members.read');
  const cookies=start.headers.getSetCookie().map(c=>c.split(';')[0]);
  const result=await run('/api/auth/discord/callback?state='+url.searchParams.get('state')+'&code=test',
   {cookie:[cookie,...cookies].filter(Boolean).join('; ')});
  const params=new URL(result.headers.get('location')).searchParams;
  return {result:params.get('discord_membership'),invites:params.get('invites'),
   session:cookie||result.headers.getSetCookie().find(c=>c.startsWith('__Host-gdlb-discord-session='))?.split(';')[0]};
 }
 assert.equal(run(route,{origin:'https://other.example'},'POST').status,403);
 const first=await verify();
 assert.equal(first.result,'not-member');
 assert.ok(first.session);
 assert.equal(first.invites,null);
 const info=()=>countdownInvites(sqlite,id);
 assert.equal(info().discordVerified,false);
 for(const [state,expected] of [['pending','pending'],['offline','unavailable'],['wrong','unavailable']]){
  mode=state;
  assert.equal((await verify(first.session)).result,expected);
  assert.equal(count('game_discord_key_bonus'),0);
 }
 mode='joined';current=friend;
 assert.equal((await verify(first.session)).result,'mismatch');
 assert.equal(count('game_discord_key_bonus'),0);
 current=id;
 assert.equal((await verify(first.session)).result,'verified');
 assert.equal(info().discordVerified,true);
 const after=checks;
 assert.equal((await verify(first.session)).result,'verified');
 assert.equal(checks,after);
 assert.equal(count('game_discord_key_bonus'),1);
 const profile=who=>sqlite.prepare('SELECT * FROM game_profiles WHERE owner=?').get('discord:'+who);
 const record=profile(id);
 const before=await grantDiscordKeyBonus(launch.database,record,id,now);
 assert.equal(before.claimed,false);
 assert.equal(profile(id).wallet,record.wallet);
 assert.equal(count('game_notifications'),0);
 // An existing server member can sign in and verify in a single step, even
 // on a first visit with a friend's referral code.
 current=friend;
 const joined=await verify('',info().code);
 assert.equal(joined.result,'verified');
 assert.equal(joined.invites,'joined');
 assert.equal(info().earned,10);
 assert.equal(countdownInvites(sqlite,friend).discordVerified,true);
 now=opening;
 assert.equal(launch.check(),true);
 for(const [who,total] of [[id,55],[friend,48]]){
  const live=profile(who);
  const results=await Promise.all([1,2,3].map(()=>grantDiscordKeyBonus(DB,live,who,now)));
  assert.deepEqual(results.flatMap(r=>r.keyBonus?[r.keyBonus]:[]),[{keys:15}]);
  assert.equal(JSON.parse(profile(who).wallet).demonKeys,total);
  assert.equal((await grantDiscordKeyBonus(DB,profile(who),who,now+1)).keyBonus,undefined);
  const notes=await playerNotifications(DB,live.player_id);
  assert.equal(notes.list.filter(n=>n.kind==='discord-key-bonus').length,1);
  assert.equal(notes.list.filter(n=>n.kind==='referral').length,who===id?1:0);
  assert.equal(notes.list.filter(n=>n.kind==='invite-gift').length,who===friend?1:0);
 }
 assert.equal(scheduleLaunch(DB,opening,()=>now+2).check(),false);
 assert.equal((await verify(joined.session)).result,'verified');
 assert.equal((await grantDiscordKeyBonus(DB,profile(friend),friend,now+3)).keyBonus,undefined);
});

test('Countdown hype changes at the exact thresholds and expires at opening',()=>{
 for(const [seconds,base] of [[3601,12],[3600,17],[601,17],[600,21],[1,21]]){
  assert.equal(launchHype(seconds,0),base);
  assert.equal(launchHype(seconds,4),base+4);
 }
 assert.equal(launchHype(0,12),0);
 assert.equal(launchHype(-1,12),0);
});

test('Countdown presence counts visible browsers and signed-in accounts once and expires stale tabs',async t=>{
 const {sqlite}=fixture(t),origin='https://test.example';
 const auth=createDiscordAuth(sqlite,{origin,clientId:'1570000000000000000'});
 const tab=crypto.randomUUID(),second=crypto.randomUUID(),other=crypto.randomUUID();
 const cookie=()=>auth.handle(new Request(origin+'/api/auth/discord/accounts'),new URL(origin+'/api/auth/discord/accounts'))
  .headers.getSetCookie()[0].split(';')[0];
 const a=cookie(),b=cookie(),c=cookie();
 const post=(cookie,view,id,now=0,left=false,site=origin)=>{
  const url=new URL('/api/launch-presence?view='+view+(left?'&left=1':''),origin);
  const req=new Request(url,{method:'POST',headers:{Cookie:cookie,Origin:site}});
  return auth.presence(req,url,id,now);
 };
 const total=async(...args)=>(await post(...args).json()).waiting;
 assert.equal(post('',tab).status,204);
 assert.equal(post(a,tab,null,0,false,'https://other.example').status,403);
 assert.equal(post(a,'bad').status,400);
 assert.equal(await total(a,tab),1);
 assert.equal(await total(a,second),1);
 assert.equal(await total(b,other),2);
 assert.equal(await total(a,tab,null,1000,true),2);
 assert.equal(await total(a,second,null,1000,true),1);
 assert.equal(await total(b,other,null,2000,true),0);
 const id='1480000000000000008';
 assert.equal(await total(a,tab,id,3000),1);
 assert.equal(await total(b,second,id,4000),1);
 assert.equal(await total(c,other,null,5000),2);
 assert.equal(await total(a,tab,id,15000),2);
 assert.equal(await total(a,tab,id,25000),2);
 assert.equal(await total(a,tab,id,35000),1);
 assert.equal(await total(a,tab,id,35010,true),0);
});

import {launchFilm,premiereMode,filmEndCard} from '../server/launch-film.mjs';
test('Premiere uses server time at opening, twelve hours and one day',()=>{
 const hour=3600000;
 assert.equal(premiereMode(null,opening),null);
 assert.equal(premiereMode(opening,opening-1),null);
 assert.equal(premiereMode(opening,opening),'required');
 assert.equal(premiereMode(opening,opening+12*hour-1),'required');
 assert.equal(premiereMode(opening,opening+12*hour),'optional');
 assert.equal(premiereMode(opening,opening+24*hour-1),'optional');
 assert.equal(premiereMode(opening,opening+24*hour),null);
});

test('Premiere requires a full viewing, survives a refresh and follows the correct Discord account',async t=>{
 const {sqlite,count}=fixture(t),origin='https://game.test';
 const film=launchFilm(sqlite,opening,origin),alice={id:'alice'},bob={id:'bob'};
 let cookie='';
 const act=(action,at,user,source=origin)=>film.respond(new Request(origin+'/api/launch-film?action='+action,{
  method:'POST',headers:{'X-GDK-Premiere':'1',origin:source,cookie}
 }),user,opening+at);
 const state=(user,at=0)=>film.viewer(new Request(origin+'/?enter=1',{headers:{cookie}}),user,opening+at);
 const end=filmEndCard*1000;
 assert.equal(act('start',-1).status,400);
 assert.equal(act('start',0,null,'https://elsewhere.test').status,403);
 assert.equal(act('continue',end).status,409);
 const first=act('start',0);
 assert.equal(first.status,200);
 cookie=first.headers.get('set-cookie').split(';')[0];
 assert.equal(state().mode,'required');
 assert.equal(act('skip',1000).status,403);
 assert.equal(act('continue',end-1).status,409);
 assert.equal(state(null,end).mode,'required');
 assert.equal(act('continue',end).status,200);
 assert.equal(state(null,end),null);
 assert.equal(state(alice,end),null);
 assert.equal(state(bob,end).mode,'required');
 cookie='';
 assert.equal(state(alice,end+1000),null);
 assert.equal(act('skip',43200000,bob).status,200);
 assert.equal(state(bob,43200001),null);
 assert.equal(state(null,86400000),null);
 assert.equal(count('launch_film'),0);
});
test('Starting the premiere twice does not unlock or restart the viewing clock',t=>{
 const {sqlite}=fixture(t),origin='https://game.test';
 const film=launchFilm(sqlite,opening,origin),account={id:'player'};
 const act=(action,at)=>film.respond(new Request(origin+'/api/launch-film?action='+action,{method:'POST',
  headers:{'X-GDK-Premiere':'1',origin}}),account,opening+at);
 assert.equal(act('start',0).status,200);
 assert.equal(act('start',30000).status,200);
 assert.equal(act('continue',30000).status,409);
 assert.equal(act('continue',filmEndCard*1000).status,200);
 assert.equal(film.viewer(new Request(origin),account,opening+75000),null);
});
