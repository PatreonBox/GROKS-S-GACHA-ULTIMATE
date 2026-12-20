import assert from 'node:assert/strict';
import {test} from 'node:test';
import worker from '../dist/server/index.js';
import {createGameDatabase} from './game-preview-db.mjs';
import {pullTier,shareablePull} from '../web/pull-rules.js';
import {orderedPull} from '../web/pack-engine.js';

function receipt(){
 const rare=[10565740,'Test & <print>','Creator',null,null,null,'Easy Demon',10,null,null,0];
 const impossible=[2100000002,'CORTEX BREAK','',null,null,null,'Impossible',null,'',0,2];
 const common=[1,'Hidden card','Test',null,null,null,'Easy',1];
 return {id:crypto.randomUUID(),banner:'standard',packId:'legendary',newIds:[rare[0],1],quantity:6,opened:6,
  rows:[common,rare,rare,impossible,rare,rare],sizes:[1,1,1,1,1,1],holos:[3],serials:{3:74},
  drawDifficultyPercents:[12,5,5,.00125,.001,.002],drawGroupPercents:[12,5,5,.00125,.001,.002],
  drawBaseGroupPercents:[10,4,4,.001,.001,.002],drawPercents:[.2,.3,.3,.000025,.001,.002],finishVersion:2};
}

test('Standard shares follow discovery or full cutscene, including when local effects are off',()=>{
 const run=receipt();
 const entries=orderedPull(run).sort((a,b)=>a.drawIndex-b.drawIndex);
 assert.deepEqual(entries.map(item=>shareablePull(run,item)),[false,true,false,true,true,false]);
 assert.equal(pullTier(entries[4],'off'),null);
 assert.equal(pullTier(entries[4]).effect,'starfall');
 assert.equal(pullTier(entries[3],'off').effect,'horizon');
 for(const fields of [{adminTest:true},{dailyRewardDay:4},{banner:'special'},{banner:'pro'},{banner:undefined}]){
  for(const item of entries)assert.equal(shareablePull({...run,...fields},item),false);
 }
});

test('sharing uses the owner’s immutable receipt and exposes only one anonymous print',async t=>{
 const {DB,sqlite}=createGameDatabase();
 t.after(()=>sqlite.close());
 const origin='https://local.invalid';
 const fetch=(path,owner,body,method=body?'POST':'GET')=>worker.fetch(new Request(origin+path,{method,
  headers:{'Content-Type':'application/json',Origin:origin},body:body?JSON.stringify(body):undefined}),
  {DB,discordEnabled:true,discordUser:owner});
 const user='1350000000000001000',other='1350000000000001001';
 for(const u of [user,other])assert.equal((await fetch('/api/game',u)).status,200);
 const player=sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get('discord:'+user).player_id;
 const run=receipt();
 sqlite.prepare("INSERT INTO game_gacha_history VALUES(?,?,?,'banners',?)").run(player,run.id,Date.now(),JSON.stringify(run));
 const publish=(draw,owner=user,extra={})=>fetch('/api/game?view=pull-link',owner,{opening:run.id,draw,...extra});
 assert.equal((await publish(1,other)).status,404);
 assert.equal((await publish(1,null)).status,401);
 assert.equal((await publish(2,user,{fresh:true})).status,403);
 assert.equal((await publish(-1)).status,400);
 assert.equal((await publish(10)).status,403);
 assert.equal((await publish('1')).status,400);
 const {code}=await (await publish(3,user,{title:'Fake',serial:333})).json();
 assert.ok(code);
 assert.equal((await (await publish(3)).json()).code,code);
 const path='/pull/'+code;
 const page=await fetch(path);
 assert.equal(page.status,200);
 const html=await page.text();
 assert.ok(html.includes('CORTEX BREAK')&&html.includes('Holo')&&html.includes('1 in 4M'));
 assert.ok(html.includes('&quot;edition&quot;:74'));
 assert.ok(html.includes('property="og:image" content="'+origin+path+'/preview.jpg"'));
 assert.ok(html.includes('Replay reveal'));
 for(const secret of [user,player,run.id,'Hidden card','Fake','Test &','game_profiles'])assert.ok(!html.includes(secret));
 const preview=path+'/preview.jpg';
 assert.equal((await fetch(preview,null,null,'HEAD')).status,200);
 const image=await fetch(preview);
 assert.equal(image.headers.get('content-type'),'image/jpeg');
 assert.deepEqual([...new Uint8Array(await image.arrayBuffer()).slice(0,3)],[255,216,255]);
 const simple=await (await publish(1)).json();
 const escaped=await (await fetch('/pull/'+simple.code)).text();
 assert.match(escaped,/Test &amp; &lt;print&gt;/);
 assert.doesNotMatch(escaped,/Replay reveal|<print>/);
 await publish(3,other,{remove:code});
 assert.equal((await fetch(path)).status,200);
 await publish(3,user,{remove:code});
 for(const route of [path,preview,'/pull/fake'])assert.equal((await fetch(route)).status,404);
 assert.notEqual((await (await publish(3)).json()).code,code);
 sqlite.prepare('DELETE FROM game_gacha_history WHERE player_id=?').run(player);
 assert.equal(sqlite.prepare('SELECT count(*) AS n FROM game_pull_links').get().n,0);
});
