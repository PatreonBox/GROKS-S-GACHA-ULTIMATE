import {createDiscordAuth} from '../server/discord.mjs';
import {countdownInvites,inviteDetails} from '../server/referrals.mjs';
import {playerNotifications} from '../server/game-notifications.mjs';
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
