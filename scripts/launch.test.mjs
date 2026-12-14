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
