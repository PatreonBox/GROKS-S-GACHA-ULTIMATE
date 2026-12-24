import {ashley,hammerBeat,woods,createHammerPhrases,percussionBuffer} from '../web/plaza/rhythm/hammer-endless.js';
import {timingGrade,rhythmGrade,rhythmAccuracy,curtains,tidalChart,waveRevision,waveStep,hellChart,hellCalls,hellRevision,difficulties,levelRules,clearAccuracy,tierPayout} from '../web/plaza/rhythm/levels.js';
import {boatPass} from '../web/plaza/rhythm/ocean.js';
import {plazaRoster} from '../web/plaza/plaza-store.js';
import {equippedCube} from '../web/cube-catalog.js';
import {plazaRequest} from '../server/plaza.mjs';
import {byId,catalog} from '../web/plaza/catalog.js';
import {boost,weighted} from '../web/plaza/rates.js';
import {luckForRoll} from '../web/luck-setting.js';
import {arenaRanks} from '../web/pvp-ranks.js';
import {seasonPrize} from '../web/arena-season.js';
import {spendKeys,initDemonKeys,rewardSpecialKeys} from '../web/demon-keys.js';
import {unlockedBetween} from '../web/level-access.js';
import {contribute} from '../server/clan-quests.mjs';
import {roomChat} from '../server/krillion.mjs';
import {seriesData} from '../web/army-series-data.js';
import {finishDailyGame} from '../server/quests.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {openGameDatabase} from '../server/sqlite.mjs';
import {communityRequest,expansion,tiers} from '../server/community.mjs';
import {newWallet} from '../web/game-rules.js';
import {questBank,questStart,questFinish,questView,syncQuests,dayMs,claimQuest,questReward,refreshQuest,refreshMs} from '../server/quests.mjs';
import {playerXpAtLevel,awardPlayerXp} from '../web/player-progression.js';
import {mineEarnings,creditMineTaps,mineWalletRate} from '../web/mine-economy.js';
import {ownedPrintStats} from '../web/battle-engine.js';
import {collectionPower} from '../server/player-rankings.mjs';
import {createRoleLookup} from '../server/discord-roles.mjs';
import worker from '../dist/server/index.js';

const start=Date.UTC(2026,11,14,10),admin='1490000000000000000',url='https://geodashkingdom.com';
function world(t){
 const {sqlite:s,DB}=openGameDatabase(':memory:');
 t.after(()=>s.close());
 const add=(name,level=16,elo=0,power=0,gems=1000000)=>{
  const id=crypto.randomUUID(),discord=String(BigInt(admin)+BigInt(s.prepare('SELECT count(*) n FROM game_profiles').get().n));
  const owner='discord:'+discord,w={...newWallet(),coins:2e8,gems,demonKeys:10,demonBanner:{},playerXp:playerXpAtLevel(level)};
  s.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at,ranking_xp,collection_power) VALUES(?,?,?,?,?,?)').run(id,owner,JSON.stringify(w),start,w.playerXp,power);
  s.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)').run(discord,name,name);
  s.prepare('INSERT INTO game_pvp_players(player_id,elo) VALUES(?,?)').run(id,elo);
  const cmd=(op='read',args={},now=start)=>DB.immediate(sql=>communityRequest(sql,owner,{panel:'clans',op,...args},now));
  const wallet=()=>JSON.parse(s.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(id).wallet);
  const post=async(path,body,status=200)=>{
   const res=await worker.fetch(new Request(url+path,{method:body?'POST':'GET',headers:body?{Origin:url,'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined}),
    {DB,guestOnly:true,discordEnabled:true,discordUser:discord,adminDiscordId:admin});
   const json=await res.json();assert.equal(res.status,status,JSON.stringify(json).slice(0,240));return json;
  };
  return {id,cmd,wallet,post};
 };
 return {add,s,DB};
}

test('Signed-in players can use community features. Profile picks stay scoped to owned prints',async t=>{
 const {add,s}=world(t),a=add('Owner',35),b=add('Visitor');
 const path='/api/game?view=community';
 assert.equal((await b.post(path,{panel:'quests',op:'read'})).quests.daily.list.length,5);
 assert.equal((await b.post(path,{panel:'clans',op:'read'})).list.length,0);
 const low=add('New player',9);
 await low.post(path,{panel:'clans',op:'create',name:'Test',visibility:'public',admin:true},403);
 await b.post('/api/game?view=admin-market',{},403);
 assert.equal((await a.post(path,{panel:'quests'})).quests.daily.list.length,5);
 const made=await a.post(path,{panel:'clans',op:'create',name:'Skybound',visibility:'public'});
 assert.equal(made.wallet.clanBonus.tier,0);
 assert.equal(made.wallet.questBook,undefined);
 assert.equal(b.wallet().clanBonus,undefined);
 const id=123456;
 s.prepare('INSERT INTO game_cards VALUES(?,?,?)').run(a.id,id,JSON.stringify({id,copies:1,row:[id,'Blue ridge','Creator','','','','Easy',2]}));
 const find='/api/game?view=profile-card-search&q=creator';
 assert.equal((await a.post(find))['profile-card-search'].items[0].title,'Blue ridge');
 assert.deepEqual((await b.post(find))['profile-card-search'].items,[]);
 const args={cards:[id],badges:[],flexes:'friends',badgeAudience:'private'};
 const action='profile.showcase';
 await a.post('/api/game',{action,args,requestId:crypto.randomUUID()});
 assert.equal(a.wallet().social.flexes,'friends');
 assert.equal(a.wallet().shareBadges,false);
 await b.post('/api/game',{action,args,requestId:crypto.randomUUID()},400);
 assert.equal(b.wallet().showcaseCards,undefined);
});

test('Level 10 unlocks clan creation, invites and joining while preserving clan-specific requirements',t=>{
 const {add}=world(t),nine=add('Scout',9),owner=add('Leader',10),ten=add('Newcomer',10),other=add('Visitor',10);
 assert.ok(unlockedBetween(9,10).some(u=>u.name==='Clans'));
 assert.throws(()=>nine.cmd('create',{name:'Early',visibility:'public'}),/level 10/);
 const clan=owner.cmd('create',{name:'Daybreak',visibility:'public'}).clan.id;
 assert.equal(nine.cmd().list[0].name,'Daybreak');
 assert.throws(()=>nine.cmd('join',{clan}),/level 10/);
 assert.throws(()=>owner.cmd('invite',{clan,player:nine.id}),/cannot join/);
 owner.cmd('invite',{clan,player:ten.id});
 assert.equal(ten.cmd().list[0].invited,true);
 assert.equal(ten.cmd('join',{clan}).clan.id,clan);
 owner.cmd('settings',{clan,visibility:'public',level:12});
 assert.throws(()=>other.cmd('join',{clan}),/requirements/);
});

test('Clan access, membership costs, promotion boundaries, chat and ownership are transactional',t=>{
 const {add}=world(t),a=add('A'),b=add('B',36),c=add('C',45),d=add('D',9),poor=add('Poor',24,0,0,1499);
 const options={name:'Starlight',visibility:'private',level:30};
 assert.throws(()=>poor.cmd('create',options));assert.equal(poor.wallet().coins,2e8);
 assert.throws(()=>d.cmd('create',options));
 const clan=a.cmd('create',options).clan.id;
 assert.deepEqual([a.wallet().coins,a.wallet().gems,a.wallet().demonKeys],[1e8,998500,7]);
 assert.equal(b.cmd().list.length,0);
 assert.throws(()=>b.cmd('join',{clan}));
 a.cmd('invite',{clan,player:'B'});assert.equal(b.cmd().list[0].invited,true);
 assert.equal(b.cmd('join',{clan}).clan.count,2);
 assert.throws(()=>b.cmd('expand',{clan,capacity:10}));
 assert.throws(()=>b.cmd('settings',{clan,visibility:'public'}));
 a.cmd('role',{clan,player:b.id,role:'trusted'});
 b.cmd('invite',{clan,player:c.id});c.cmd('join',{clan});
 assert.throws(()=>b.cmd('kick',{clan,player:c.id}));
 a.cmd('role',{clan,player:b.id,role:'moderator'});
 assert.throws(()=>b.cmd('settings',{clan,visibility:'invite',elo:100}));
 a.cmd('settings',{clan,visibility:'invite',elo:100});
 assert.throws(()=>b.cmd('role',{clan,player:c.id,role:'coowner'}));
 assert.throws(()=>b.cmd('kick',{clan,player:a.id}));
 const chat={clan,message:'gg!',requestId:crypto.randomUUID()};
 b.cmd('chat',chat);b.cmd('chat',chat);
 assert.equal(a.cmd('chat',{clan}).chat.length,1);
 assert.throws(()=>poor.cmd('chat',{clan}));
 a.cmd('role',{clan,player:b.id,role:'coowner'});
 b.cmd('role',{clan,player:c.id,role:'moderator'});
 assert.throws(()=>b.cmd('role',{clan,player:c.id,role:'coowner'}));
 assert.equal(b.cmd('expand',{clan,capacity:10}).clan.capacity,20);
 assert.throws(()=>b.cmd('expand',{clan,capacity:10}));
 assert.equal(b.wallet().gems,999000);
 assert.throws(()=>a.cmd('leave',{clan}));
 a.cmd('transfer',{clan,player:b.id,confirm:'Starlight'});
 assert.equal(b.cmd().clan.role,'owner');
 b.cmd('kick',{clan,player:c.id});
 assert.equal(c.wallet().clanBonus,undefined);
 a.cmd('leave',{clan});assert.equal(a.wallet().clanBonus,undefined);
 b.cmd('leave',{clan,confirm:'Starlight'});assert.equal(b.cmd().clan,null);
 assert.deepEqual([10,20,30,40,50,149,150].map(n=>expansion(n)?.gems),[1000,2000,3000,5000,7000,7000,undefined]);
});

test('Each clan tier uses three permanent totals, grants once per UTC day and removes bonuses on exit',t=>{
 const {add,s}=world(t),a=add('A',16),b=add('B',34,2000,1e9),c=add('C',200,6500,29e9),d=add('D',250,13500,170e9);
 const clan=a.cmd('create',{name:'Glacier',visibility:'public'}).clan.id;
 const day=Math.floor(start/dayMs);
 assert.equal(a.wallet().clanBonus.tier,0);
 assert.throws(()=>a.cmd('claim',{clan,day}));
 for(const [i,m] of [b,c,d].entries()){
  assert.equal(m.cmd('join',{clan}).clan.tier,i+1);
  assert.equal(a.wallet().clanBonus.power,tiers[i+1].boost);
  const w=a.wallet(),at=start+i*dayMs;
  const gift=a.cmd('claim',{clan,day:day+i},at);
  assert.deepEqual(gift.paid,{xp:0,gems:tiers[i+1].gems,keys:tiers[i+1].keys});
  assert.deepEqual(gift.bonus,{tier:i+1,clanGems:0});
  assert.equal(a.wallet().gems,w.gems+tiers[i+1].gems);
  assert.equal(a.wallet().demonKeys,w.demonKeys+tiers[i+1].keys);
  assert.throws(()=>a.cmd('claim',{clan,day:day+i},at));
 }
 const w=a.wallet(),prior=w.playerXp;
 awardPlayerXp(w,100);assert.equal(w.playerXp-prior,115);
 assert.equal(creditMineTaps(w,110),125);
 const print={id:12345,row:[12345,'Test','Tester',0,0,0,'Easy',2],copies:1};
 const base=ownedPrintStats(print,{},'standard'),boosted=ownedPrintStats(print,w,'standard');
 assert.equal(boosted.maxHp,Math.round(base.maxHp*1.26));assert.equal(boosted.attack,Math.round(base.attack*1.26));
 assert.equal(collectionPower([print],w),boosted.maxHp+3*boosted.attack);
 w.mine={machines:{cursor:10},collectedAt:start,productionVersion:5};
 assert.ok(Math.abs(mineEarnings(w,start+220000).coins-220*mineWalletRate(w))<.11);
 d.cmd('leave',{clan});assert.equal(a.wallet().clanBonus.tier,2);
 s.prepare('DELETE FROM game_profiles WHERE player_id=?').run(a.id);
 assert.equal(b.wallet().clanBonus,undefined);
});

test('Adaptive quest rotation and immutable period claims include a level zero save',()=>{
 assert.ok(new Set(questBank.map(g=>g.slice().sort().join('/'))).size>=150);
 const w=newWallet();
 const q=questView(syncQuests(w,'a',start));
 assert.equal(q.daily.list.length,5);assert.equal(q.weekly.list.length,3);
 const ranks=q.daily.list.map(item=>item.rank);
 assert.ok([2,3].includes(ranks[2]));
 assert.deepEqual(ranks,[0,1,ranks[2],4,5]);
 assert.deepEqual(questView(syncQuests(w,'a',start+dayMs)).weekly,q.weekly);
 assert.notEqual(questView(syncQuests(w,'a',start+7*dayMs)).weekly.list[0].id,q.weekly.list[0].id);
 const miner={...newWallet(),playerXp:playerXpAtLevel(40),mine:{machines:{cursor:125},collectedAt:start,productionVersion:5}};
 let goal;
 for(let i=0;!goal&&i<500;i++){
  delete miner.questBook;syncQuests(miner,'miner'+i,start);
  goal=miner.questBook.daily.list.find(q=>q.goals.some(g=>g.key==='coins'));
 }
 assert.ok(goal.goals.find(g=>g.key==='coins').target>=mineWalletRate(miner)*30);
 const state=miner.questBook.daily.list[0];state.goals=[{key:'taps',target:10,value:0}];
 const before=questStart(miner,'miner',start);
 questFinish(miner,before,'mine.tap',{count:1000},{accepted:7,gain:5});
 assert.equal(state.goals[0].value,7);
 const id=questView(miner.questBook).daily.list[0].id;
 assert.throws(()=>claimQuest(miner,id,start));
 questFinish(miner,before,'mine.tap',{count:3},{accepted:3,gain:2});
 claimQuest(miner,id,start);assert.throws(()=>claimQuest(miner,id,start));
 assert.throws(()=>claimQuest(miner,q.daily.list[0].id,start));
});

test('New quests ignore stockpiled coins and include placed kingdom buildings',()=>{
 const w={...newWallet(),playerXp:playerXpAtLevel(40),mine:{machines:{cursor:125},collectedAt:start-3600000,productionVersion:5},
  kingdom:{forges:[{}],gemMines:[{}],houses:[{computer:{}}]}};
 const found=new Set();
 for(let i=0;i<400;i++){
  delete w.questBook;
  for(const group of Object.values(syncQuests(w,'miner'+i,start)))
   for(const item of group.list)for(const goal of item.goals)found.add(goal.key);
 }
 for(const key of ['mana','stars','gems'])assert.ok(found.has(key),key);
 const coin={key:'coins',target:1e15,value:0};
 w.questBook.daily.list[0].goals=[coin];
 const before=questStart(w,'miner',start);
 assert.ok(before.mine.coins>0);
 w.mine.collectedAt=start;
 questFinish(w,before,'mine.tap',{}, {accepted:1,gain:4});
 assert.equal(coin.value,4);
 const next=questStart(w,'miner',start+60000);
 w.mine.collectedAt=start+60000;
 questFinish(w,next,'mine.collect',{});
 assert.equal(coin.value,4+next.mine.coins);
});

test('Five paid invites add 75 exactly once. Pending invites and unrelated saves stay untouched',t=>{
 const dir=mkdtempSync(join(tmpdir(),'gdk-adjust-')),path=join(dir,'game.db');
 t.after(()=>rmSync(dir,{force:true,recursive:true}));
 const s=new DatabaseSync(path);
 s.exec('CREATE TABLE game_schema_migrations(name TEXT PRIMARY KEY)');
 for(const file of readdirSync('drizzle').filter(n=>n.endsWith('.sql')&&n<'0043').sort()){
  s.exec(readFileSync('drizzle/'+file,'utf8'));s.prepare('INSERT INTO game_schema_migrations VALUES(?)').run(file);
 }
 for(const id of ['host','other'])s.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,0)').run(id,id,JSON.stringify({...newWallet(),demonKeys:80,demonBanner:{}}));
 for(let i=0;i<6;i++)s.prepare("INSERT INTO game_invite_signups(identity_hash,inviter_id,paid_at) VALUES(?,'host',?)").run('invite'+i,i===5?null:start);
 s.close();
 for(let i=0;i<2;i++){
  const {sqlite}=openGameDatabase(path);
  assert.equal(JSON.parse(sqlite.prepare("SELECT wallet FROM game_profiles WHERE player_id='host'").get().wallet).demonKeys,155);
  assert.equal(JSON.parse(sqlite.prepare("SELECT wallet FROM game_profiles WHERE player_id='other'").get().wallet).demonKeys,80);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM game_notifications WHERE referral_bonus=75').get().n,1);
  sqlite.close();
 }
});

test('Discord role lookup recognizes stylized tags and refreshes a removed role',async()=>{
 let clock=0;
 const lookup=createRoleLookup({token:'fixture',guildId:'1'},async url=>Response.json(url.includes('/members/')?
  {roles:clock?['b']:['a','b'],user:{id:admin}}:{roles:[{name:'▶ YouTuber',id:'a'},{name:'Bug Hunter',id:'b'}]}),()=>clock);
 assert.deepEqual((await lookup(admin)).badges,['youtuber','bug-hunter']);
 clock+=46000;assert.deepEqual((await lookup(admin)).badges,['bug-hunter']);
});

test('GDK Booster grants 50 keys and one inbox receipt independently of Discord membership',async t=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const id='1480000000000000101',other='1480000000000000102';
 const lookup=createRoleLookup({token:'fixture',guildId:'1'},async path=>{
  if(!path.includes('/members/'))return Response.json({roles:[{id:'a',name:'🚀 GDK Booster'},{id:'b',name:'Supporter'}]});
  const member=path.split('/').at(-1);
  return Response.json({user:{id:member},roles:member===id?['a']:['b']});
 });
 const read=async (discordUser,view='wallet',presence=false)=>{
  const response=await worker.fetch(new Request(url+'/api/game?view='+view,presence?{
   method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({presence:{tab:crypto.randomUUID(),active:true}})
  }:{}),{DB,guestOnly:true,discordEnabled:true,discordUser,discordRoles:lookup});
  assert.equal(response.status,200);
  return response.json();
 };
 const start=await read(id),baseline=await read(other);
 const [one,two]=await Promise.all([read(id,'notifications',true),read(id,'notifications')]);
 assert.equal((one.keyBonus?.keys||0)+(two.keyBonus?.keys||0),50);
 assert.equal((await read(id)).wallet.demonKeys,start.wallet.demonKeys+50);
 const inbox=await read(id,'notifications');
 assert.equal(inbox.list.filter(n=>n.kind==='booster-gift'&&!n.read).length,1);
 assert.equal(inbox.keyBonus,undefined);
 assert.equal((await read(other,'notifications')).keyBonus,undefined);
 assert.equal((await read(other)).wallet.demonKeys,baseline.wallet.demonKeys);
 sqlite.prepare('INSERT INTO game_discord_key_bonus(discord_id,verified_at) VALUES(?,?)').run(id,Date.now());
 assert.equal((await read(id)).wallet.demonKeys,start.wallet.demonKeys+65);
 assert.equal((await read(id,'notifications')).list.filter(n=>n.kind==='discord-key-bonus').length,1);
 const {grantBoosterGift}=await import('../server/game-notifications.mjs');
 sqlite.exec('DELETE FROM game_notifications');
 const row=sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get('discord:'+id);
 assert.equal(await grantBoosterGift(DB,row.player_id,id,lookup,Date.now()+3600000),undefined);
 assert.equal((await read(id)).wallet.demonKeys,start.wallet.demonKeys+65);
});

test('Booster gift retries Discord outages, validates the linked save and respects a full wallet',async t=>{
 const {grantBoosterGift}=await import('../server/game-notifications.mjs');
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const id='1480000000000000210',player=crypto.randomUUID(),wallet={...newWallet(),demonBanner:{},demonKeys:Number.MAX_SAFE_INTEGER-5};
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)').run(player,'discord:'+id,JSON.stringify(wallet),start);
 const claim=(n,lookup,who=player)=>grantBoosterGift(DB,who,id,lookup,start+n*360000);
 const active=createRoleLookup({token:'test',guildId:'1'},async path=>Response.json(path.includes('/members/')?
  {roles:[],user:{id},premium_since:'2026-11-01T01:02:03Z'}:{roles:[]}));
 assert.equal(await claim(0,()=>{throw Error('Offline')}),undefined);
 assert.equal(await claim(1,async()=>({badges:['booster'],unavailable:true})),undefined);
 assert.equal(await claim(2,active),undefined);
 sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',18)").run();
 assert.equal(await claim(3,active,crypto.randomUUID()),undefined);
 assert.deepEqual(await claim(4,active),{keys:50});
 assert.equal(await claim(5,active),undefined);
 assert.equal(sqlite.prepare("SELECT json_extract(wallet,'$.demonKeys') n FROM game_profiles").get().n,68);
 assert.equal(sqlite.prepare('SELECT count(*) n FROM game_booster_gifts').get().n,1);
});

test('Card Index renders every category and counts claimed and unclaimed Vault discoveries separately',async t=>{
 const {cardStations}=await import('../web/card-stations.js');
 const {createCardPool,difficulties}=await import('../web/pack-engine.js');
 const loadPool=createCardPool(path=>JSON.parse(readFileSync('web'+path,'utf8')));
 const area={innerHTML:'',textContent:''};
 const previous=globalThis.document;
 globalThis.document={getElementById:id=>id==='arcBody'?area:null};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const records=[];
 const station=cardStations({enc:String,faceIcon:String,card:()=>'<b>Owned</b>',gem:'Gem',levelCover:()=>'',
  loadCards:async()=>records,loadPool});
 const show=async view=>{
  area.textContent='';area.innerHTML='';
  await station.show(view,{});
  assert.equal(area.textContent,'');
 };
 await show('index');
 assert.match(area.innerHTML,/Secret vault · 0 of 10 discovered"/);
 const [a,b]=await loadPool('Impossible');
 records.push({id:a[0],row:a,copies:0,indexReward:150},{id:b[0],row:b,copies:1});
 for(const diff of difficulties){
  const [row]=await loadPool(diff);
  records.push({id:row[0],row,copies:1});
 }
 await show('index');
 assert.match(area.innerHTML,/Secret vault · 2 of 10 discovered · 1 gem reward to claim/);
 for(const i of difficulties.keys()){
  await area.onclick({target:{closest:()=>({dataset:{category:String(i)}})}});
  assert.ok(area.innerHTML.includes('data-category="'+i+'" aria-pressed="true"'));
  assert.match(area.innerHTML,/index-entry found/);
 }
 await show('vault');
 assert.equal(area.innerHTML.match(/vault-unlocked/g).length,2);
 assert.equal(area.innerHTML.match(/vault-shell/g).length,8);
 await show('index');
 assert.match(area.innerHTML,/id="cardIndexTitle"/);
});

test('Every quest objective links to a real game screen and the new routes preserve card links',async()=>{
 const {questDestination}=await import('../web/community.js');
 const {readRoute}=await import('../web/demon-tiers.js');
 for(const key of new Set(questBank.flat())){
  const destination=questDestination({key});
  assert.ok(destination?.route,key);
  const {section,tier,activity}=readRoute(destination.route);
  assert.ok(['economy','battle','gacha','kingdom'].includes(section),key);
  const detail=destination.route.split('/')[2];
  if(detail)assert.equal(activity,detail,key);
  assert.ok(tier);
 }
 assert.deepEqual(readRoute('#battle/training/1234'),{section:'battle',tier:'training',trainingCard:1234});
 assert.equal(readRoute('battle/training/anything').activity,undefined);
 assert.equal(readRoute('battle/arcade/drills').activity,undefined);
 assert.equal(questDestination({key:'nonogram'}).route,'battle/arcade/nonogram');
 assert.equal(questDestination({key:'puzzles'}).route,'battle/arcade/puzzle');
 assert.equal(questDestination({key:'faces'}).route,'battle/training/spike');
 assert.equal(questDestination({key:'packs'}).route,'gacha/packs');
 assert.equal(questDestination({key:'duo',remaining:'endurance'}).route,'battle/training/endurance');
});

function questFixture(keys){
 const w={...newWallet(),playerXp:playerXpAtLevel(40)};
 syncQuests(w,'test',start);
 const goals=keys.map(key=>({key,value:0,target:20}));
 w.questBook.daily.list=[{rank:2,goals}];
 const update=(action,args={},result={},change=()=>{})=>{
  const before=questStart(w,'test',start);
  change();
  questFinish(w,before,action,args,result);
 };
 return {w,update,goals:Object.fromEntries(goals.map(g=>[g.key,g])),
  view:()=>questView(w.questBook).daily.list[0]};
}

test('Active quest IDs, partial progress, claims and existing rewards survive upgrades',()=>{
 const {w,goals,view}=questFixture(['puzzles','packs']);
 goals.puzzles.value=19;
 const original=JSON.stringify(w.questBook);
 const q=view();
 assert.equal(q.name,'Crack the safe');
 assert.equal(q.goals[0].value,19);
 assert.equal(q.id,'daily-'+Math.floor(start/dayMs)+'-0');
 assert.deepEqual(q.reward,{xp:52,gems:4.2,keys:5});
 assert.throws(()=>claimQuest(w,q.id,start+1000));
 syncQuests(w,'test',start+1000);
 assert.equal(JSON.stringify(w.questBook),original);
 goals.puzzles.value=goals.packs.value=20;
 claimQuest(w,q.id,start+1000);
 assert.equal(w.questBook.daily.claimed,1);assert.notEqual(view().id,q.id);
 assert.throws(()=>claimQuest(w,q.id,start+1000));
});

test('One-run challenges, different trainees, perfect sections and the two-course challenge',()=>{
 const {update,goals,view}=questFixture(['peak','faces','perfect','precision','duo','rotation']);
 goals.duo.target=2;
 for(const score of [5,3,7])update('difficulty.finish',{},{score});
 assert.equal(goals.peak.value,7);
 assert.equal(goals.faces.value,15);
 const train=(id,kind,score,accuracy,perfect)=>update('drill.finish',{},{id,kind,score,accuracy,perfect});
 train(1,'saw',3,100,3);
 train(1,'saw',2,100,2);
 train(2,'endurance',0,0,0);
 assert.equal(goals.perfect.value,5);
 assert.equal(goals.precision.value,1);
 assert.equal(goals.rotation.value,1);
 assert.equal(goals.duo.value,1);
 assert.equal(view().goals.find(g=>g.key==='duo').remaining,'endurance');
 assert.ok(!JSON.stringify(view()).includes('seen'));
 train(2,'endurance',4,88,2);
 assert.equal(goals.duo.value,2);
 assert.equal(goals.rotation.value,2);
 assert.equal(goals.duo.seen,undefined);
});

test('Puzzle, remix and pull challenges credit distinct outcomes and exclude test openings',()=>{
 const {w,update,goals}=questFixture(['unmarked','gallery','tour','halfway','creators','constellation','colors']);
 for(const answer of [[2,5,6],[2,4,6]]){
  w.puzzleRun={game:'minesweeper'};
  update('puzzle.finish',{answer},{},()=>delete w.puzzleRun);
 }
 assert.equal(goals.unmarked.value,1);
 for(const category of ['faces','faces','currency']){
  w.puzzleRun={game:'nonogram',category};
  update('puzzle.finish',{},{},()=>delete w.puzzleRun);
 }
 assert.equal(goals.gallery.value,2);
 for(const [id,percent] of [[1,24],[2,25],[2,49],[3,50]]){
  w.remixRun={id};update('remix.finish',{},{percent},()=>delete w.remixRun);
 }
 assert.equal(goals.tour.value,2);
 assert.equal(goals.halfway.value,1);
 const rows=[[1,'A','Aster',0,0,0,'Hard',4],[2,'B','ASTER',0,0,0,'Normal',3,'Platformer'],[3,'C','Cosmo',0,0,0,'Hard',5]];
 const open=adminTest=>update('pack.buy',{},{},()=>{w.lastPull={id:crypto.randomUUID(),rows,opened:1,adminTest};});
 open(true);assert.equal(goals.creators.value,0);
 open(false);open(false);
 assert.equal(goals.constellation.value,18);
 assert.equal(goals.creators.value,2);
 assert.equal(goals.colors.value,2);
});

test('Consecutive moves are tied to one encounter, and army receipts cannot count twice',()=>{
 const {w,goals,update}=questFixture(['counter','clean','rainbow','closer','army','chapters']);
 const allies=['Easy','Hard','Insane','Insane'].map(difficulty=>({difficulty,hp:10}));
 const step=(move,status='active')=>update('arena.move',{move},{},()=>{w.battle.seq++;w.battle.status=status;});
 w.battle={id:'a',seq:0,kills:0,status:'active',allies};
 step('guard');step('pulse');step('strike');step('guard');
 w.battle.id='b';step('strike');
 assert.equal(goals.counter.value,0);
 step('guard');step('strike');step('pulse','won');
 for(const key of ['counter','clean','rainbow','closer'])assert.equal(goals[key].value,1,key);
 for(const chapter of [1,1,2]){
  const id=crypto.randomUUID();
  w.armyRun={id,tier:1,chapter,map:'space'};
  update('army.finish',{id},{status:'won'},()=>delete w.armyRun);
  update('army.finish',{id},{status:'won'});
 }
 assert.equal(goals.army.value,3);
 assert.equal(goals.chapters.value,2);
});

test('daily XP doubles before the level bonus, weekly values scale tenfold, keys are flat',()=>{
 for(const level of [0,1,10,20,32,41,42,100,500]){
  const scale=1+Math.min(40,Math.max(0,level-1))/100;
  for(const [i,base] of [4,8,12,18,26,40].entries()){
   const reward=questReward(i,false,level);
   assert.equal(reward.keys,[3,4,5,8,10,15][i]);
   assert.equal(reward.xp,Math.round(2*base*(100+3*Math.max(0,level-1))/100));
   assert.equal(reward.gems,Math.round([10,20,30,50,80,120][i]*scale)/10);
   if(i>=4)assert.deepEqual(questReward(i,true,level),{xp:10*reward.xp,gems:Math.round(reward.gems*10),keys:i===4?50:80});
  }
 }
});
test('one shared daily refresh lasts six hours, persists through refills, saves and midnight',()=>{
 const w={...newWallet(),playerXp:playerXpAtLevel(26)},now=start+13*3600000;
 const view=()=>questView(w.questBook).daily.list;
 syncQuests(w,'refresh',now);
 const initial=view(),original=structuredClone(w.questBook.daily.list);
 refreshQuest(w,initial[1].id,now);
 const next=view();
 const others=list=>list.filter((_,i)=>i!==1);
 assert.deepEqual(others(w.questBook.daily.list),others(original));
 assert.equal(questView(w.questBook).daily.refreshAt,now+refreshMs);
 assert.ok(next.every(q=>q.refreshAt===now+refreshMs));
 assert.equal(next[1].rank,initial[1].rank);assert.notEqual(next[1].id,initial[1].id);
 assert.notEqual(next[1].name,initial[1].name);assert.equal(next[1].refreshAt,now+21600000);
 assert.throws(()=>refreshQuest(w,initial[3].id,now+2),/cooldown/);
 assert.throws(()=>refreshQuest(w,initial[1].id,now+20));
 assert.throws(()=>refreshQuest(w,next[1].id,now+20),/cooldown/);
 assert.throws(()=>refreshQuest(w,questView(w.questBook).weekly.list[0].id,now),/daily/);
 for(const goal of w.questBook.daily.list[1].goals)goal.value=goal.target;
 assert.throws(()=>refreshQuest(w,next[1].id,now+30),/Collect/);
 claimQuest(w,next[1].id,now+30);
 assert.equal(view()[1].refreshAt,now+refreshMs);
 w.questBook=JSON.parse(JSON.stringify(w.questBook));
 syncQuests(w,'refresh',now+refreshMs-1);
 const id=view()[1].id;
 assert.equal(w.questBook.daily.claimed,0);
 assert.throws(()=>refreshQuest(w,id,now+refreshMs-1),/cooldown/);
 refreshQuest(w,id,now+refreshMs);
 assert.throws(()=>refreshQuest(w,view()[3].id,now+refreshMs),/cooldown/);
});
test('existing daily boards keep progress, past payments and the latest slot cooldown without stacking',()=>{
 const w={...newWallet(),playerXp:playerXpAtLevel(30)};
 const {daily}=syncQuests(w,'old-slots',start);
 delete daily.refreshAt;
 daily.list[0].refreshAt=start+5000;
 daily.list[2].refreshAt=start+60000;
 daily.list[2].goals[0].value=1;
 daily.claimed=4;
 const paid={xp:103,gems:15.5,keys:30};
 Object.assign(daily.list[4],{claimed:true,paid});
 const ids=questView(w.questBook).daily.list.map(q=>q.id);
 const board=questView(syncQuests(w,'old-slots',start+10000)).daily;
 assert.equal(board.refreshAt,start+60000);
 assert.equal(board.claimed,4);
 assert.deepEqual(board.list.map(q=>q.id),ids);
 assert.equal(board.list[2].goals[0].value,1);
 assert.deepEqual(board.list[4].reward,paid);
 assert.equal(board.list[0].reward.keys,3);
 assert.throws(()=>refreshQuest(w,ids[0],start+59999),/cooldown/);
 const later=start+2*refreshMs+60000;
 syncQuests(w,'old-slots',later);
 refreshQuest(w,ids[0],later);
 assert.throws(()=>refreshQuest(w,ids[1],later+1),/cooldown/);
});
test('Quest receipts match the actual payout across a level up, clan carry and a daily replacement',t=>{
 const {add,s}=world(t),a=add('Builder');
 const clan=a.cmd('create',{name:'Aurora',visibility:'public'}).clan.id;
 const save=w=>s.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify(w),a.id);
 save({...a.wallet(),coins:2e9});
 a.cmd('deposit',{clan,amount:'1000000000',expected:'0'});
 const panel='quests';
 a.cmd('read',{panel});
 const w=a.wallet(),q=w.questBook.daily.list[0];
 w.playerXp=playerXpAtLevel(17)-1;
 w.clanXpCarry=w.clanGemCarry=99;
 q.rank=5;
 for(const goal of q.goals)goal.value=goal.target;
 save(w);
 const quest=a.cmd('read',{panel}).quests.daily.list[0].id;
 const result=a.cmd('claim',{panel,quest}),after=a.wallet();
 assert.deepEqual(result.paid,{xp:122,gems:14.3,keys:15});
 assert.deepEqual(result.bonus,{level:16,percent:45,gemPercent:15,deferred:false,xp:36,gems:1.8,clanXp:6,clanGems:.5});
 assert.equal(after.playerXp,w.playerXp+result.paid.xp);
 assert.equal(after.gems,w.gems+result.paid.gems);
 assert.equal(after.demonKeys,w.demonKeys+result.paid.keys);
 assert.equal(result.quests.daily.level,17);
 assert.notEqual(result.quests.daily.list[0].id,quest);
 assert.throws(()=>a.cmd('claim',{panel,quest}));
 assert.equal(a.cmd('read',{panel}).paid,undefined);
 assert.deepEqual(a.wallet(),after);
});
test('daily and weekly limits enforce eight and two even on replays and simultaneous completions',()=>{
 const w={...newWallet(),playerXp:playerXpAtLevel(42),demonBanner:{},demonKeys:0};
 const board=syncQuests(w,'limits',start);
 for(const period of ['weekly','daily']){
  const total=period==='weekly'?2:8,seen=new Set();
  for(let i=0;i<total;i++){
   const group=board[period];
   for(const item of group.list)for(const g of item.goals)g.value=g.target;
   const {list,claimed,limit}=questView(board)[period];
   assert.equal(list.length,period==='weekly'?3:5);assert.equal(limit,total);assert.equal(claimed,i);
   const q=list.find(item=>!item.claimed);
   assert.ok(!seen.has(q.id));seen.add(q.id);
   const old=w.demonKeys;
   assert.deepEqual(claimQuest(w,q.id,start).paid,q.reward);
   assert.equal(w.demonKeys-old,q.reward.keys);
   assert.throws(()=>claimQuest(w,q.id,start));
  }
  const end=questView(board)[period];
  assert.equal(end.claimed,total);
  assert.ok(end.list.every(item=>item.claimed||item.locked));
  for(const item of end.list)assert.throws(()=>claimQuest(w,item.id,start),/limit/);
 }
 assert.equal(questView(syncQuests(w,'limits',start+dayMs)).daily.claimed,0);
 assert.equal(questView(w.questBook).weekly.claimed,2);
 assert.equal(questView(syncQuests(w,'limits',start+7*dayMs)).weekly.claimed,0);
});
test('only Insane and Demon weeklies with verified distinct play days and late entry',()=>{
 for(const level of [0,3,13,41])for(let seed=0;seed<25;seed++){
  const w={...newWallet(),playerXp:playerXpAtLevel(level)};
  const {list}=syncQuests(w,'week'+seed,start).weekly;
  assert.equal(new Set(list.map(q=>q.title)).size,3);
  for(const q of list){
   assert.ok([4,5].includes(q.rank));
   assert.equal(q.goals.length,3);
   assert.equal(q.goals.at(-1).target,q.rank===4?5:6);
  }
  const tap=day=>questFinish(w,questStart(w,'week'+seed,start+day*dayMs),'mine.tap',{count:1},{accepted:1,gain:1});
  tap(0);tap(0);assert.equal(list[0].goals.at(-1).value,1);
  for(let day=1;day<=5;day++)tap(day);
  assert.ok(list.every(q=>q.goals.at(-1).value===q.goals.at(-1).target));
 }
 assert.ok(syncQuests(newWallet(),'sun',start+6*dayMs).weekly.list.every(q=>q.goals.at(-1).target===1));
});
test('legacy boards retain unfinished dailies, paid counts and partially earned goals',()=>{
 const w=newWallet(),day=Math.floor(start/dayMs);
 const old=Array.from({length:6},(_,i)=>({rank:i,goals:[{key:'moves',value:i,target:10}]}));
 w.questBook={daily:{start:day,list:old},weekly:{start:day,list:structuredClone(old.slice(1,4))}};
 w.questBook.weekly.list[0].claimed=true;
 const b=syncQuests(w,'legacy',start);
 assert.equal(b.daily.list.length,5);assert.ok(b.daily.reserve);
 assert.equal(b.weekly.claimed,1);assert.ok(b.weekly.list.every(q=>q.rank>=4));
 const last=b.daily.reserve.serial;
 const q=b.daily.list[0];q.goals[0].value=10;
 claimQuest(w,questView(b).daily.list[0].id,start);
 assert.equal(b.daily.list[0].serial,last);assert.equal(b.daily.list[0].goals[0].value,last);
 assert.equal(b.daily.claimed,1);
 assert.throws(()=>claimQuest(w,questView(b).weekly.list[0].id,start),/already/);
});

test('signed-in players can open quests without gaining owner permissions, and daily changes persist across tabs',async t=>{
 const {sqlite,DB}=openGameDatabase(':memory:');t.after(()=>sqlite.close());
 const discord='1490000001111111001',id=crypto.randomUUID();
 const wallet={...newWallet(),playerXp:playerXpAtLevel(35)};
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at,ranking_xp) VALUES(?,?,?,?,?)')
  .run(id,'discord:'+discord,JSON.stringify(wallet),Date.now(),wallet.playerXp);
 const call=async(path,body,status=200)=>{
  const result=await worker.fetch(new Request(url+path,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify(body)}),
   {DB,guestOnly:true,discordEnabled:true,discordUser:discord,adminDiscordId:admin});
  assert.equal(result.status,status);return result.json();
 };
 const quests=(args={},code=200)=>call('/api/game?view=community',{panel:'quests',...args},code);
 const before=await quests();
 const cmd={op:'refresh',quest:before.quests.daily.list[1].id};
 const response=await quests(cmd);
 await quests(cmd,409);
 assert.deepEqual((await quests()).quests,response.quests);
 await quests({op:'refresh',quest:response.quests.daily.list[1].id},409);
 await quests({op:'refresh',quest:response.quests.daily.list[2].id},409);
 assert.equal(response.quests.daily.refreshAt,response.serverNow+refreshMs);
 await quests({op:'refresh',quest:response.quests.weekly.list[0].id},409);
 await call('/api/admin/players',{action:'mana',amount:300,id,requestId:crypto.randomUUID()},403);
});

test('Daily objectives require separate scores, the right game and an unfinished trilogy',()=>{
 const w={...newWallet(),playerXp:playerXpAtLevel(35)};
 const daily=syncQuests(w,'goals',start).daily;
 const goals=[['suika',2],['sawClears',200],['wordle',1],['krillion',1],['trilogy',1]]
  .map(([key,target],i)=>(daily.list[i].goals=[{key,target,value:0}])[0]);
 const run=(action,result)=>questFinish(w,questStart(w,'goals',start),action,{},result);
 for(const score of [4000,1199])run('difficulty.finish',{score});
 run('drill.finish',{kind:'endurance',score:200});
 run('drill.finish',{kind:'saw',score:126});
 assert.deepEqual(goals.map(g=>g.value),[1,126,0,0,0]);
 run('difficulty.finish',{score:1200});
 run('drill.finish',{kind:'saw',score:74});
 for(const key of ['wordle','krillion']){
  assert.equal(finishDailyGame(w,'goals',key,start),true);
  assert.equal(finishDailyGame(w,'goals',key,start),false);
 }
 const key=seriesData[0][0];
 w.armySeries={[key]:3};w.armyRun={seriesKey:key,id:'one',chapter:2};
 const before=questStart(w,'goals',start);
 w.armySeries[key]=7;
 const finish=b=>questFinish(w,b,'army.finish',{id:'one'},{status:'won'});
 assert.equal(finish(before).trilogy,1);
 assert.equal(finish(questStart(w,'goals',start)).trilogy,undefined);
 assert.deepEqual(goals.map(g=>g.value),[2,200,1,1,1]);
 const cleared=Object.fromEntries(seriesData.map(([k])=>[k,7]));
 let normal=false;
 for(let i=0;i<90;i++){
  const v={...newWallet(),playerXp:playerXpAtLevel(i<45?35:6),dailyGames:w.dailyGames,...(i<45?{armySeries:cleared}:{})};
  for(const q of syncQuests(v,'post'+i,start).daily.list){
   const g=q.goals[0];
   assert.ok(!['feed','trilogy','wordle','krillion','constellation'].includes(g.key));
   if(q.rank===1&&g.key==='prints'){assert.equal(g.target,100);normal=true}
  }
 }
 assert.equal(normal,true);
});

const createClan=(a,name='Comets')=>a.cmd('create',{name,visibility:'public',motto:'Together 💀',description:'Arcade team'}).clan.id;
const inbox=async a=>(await a.post('/api/game?view=notifications')).list;
const requestAlerts=async a=>(await inbox(a)).filter(n=>n.kind==='clan-request');
const gate=(owner,clan,reviewRole)=>owner.cmd('settings',{clan,visibility:'public',joinMode:'request',reviewRole});

test('Public approvals use signed-in identities, single-use IDs and the normal membership transaction',async t=>{
 const {add,s}=world(t),a=add('Captain'),b=add('Co'),c=add('Pilot',32,910),d=add('Stranger');
 const path='/api/game?view=community',clan=createClan(a);
 b.cmd('join',{clan});
 a.cmd('role',{clan,player:b.id,role:'coowner'});
 assert.equal(gate(a,clan).clan.config.reviewRole,'coowner');
 const post=(player,op,body={},status)=>player.post(path,{panel:'clans',op,clan,...body},status);
 await post(c,'join',{joinMode:'open',role:'owner'},409);
 const applied=await post(c,'request',{player:d.id});
 assert.equal(applied.clan,null);
 assert.equal(c.wallet().clanBonus,undefined);
 const requestId=applied.list[0].requestId;
 assert.ok(requestId);
 assert.equal((await post(c,'request')).list[0].requestId,requestId);
 assert.equal(d.cmd().list[0].requestId,undefined);
 assert.equal(d.cmd().list[0].requests,undefined);
 assert.equal((await requestAlerts(a)).length,1);
 assert.equal((await requestAlerts(b))[0].clanDetail,'Pilot');
 assert.deepEqual((await requestAlerts(d)),[]);
 const view=b.cmd().clan;
 assert.equal(view.count,2);
 assert.deepEqual(view.requests.map(m=>[m.name,m.id,m.level,m.elo,m.requestId]),[['Pilot',c.id,32,910,requestId]]);
 await post(d,'approve',{requestId,role:'owner'},403);
 await post(d,'withdraw',{requestId,player:c.id},409);
 const approved=await post(b,'approve',{requestId,player:d.id,role:'owner'});
 assert.equal(approved.clan.count,3);
 assert.deepEqual(approved.clan.requests,[]);
 assert.equal(c.cmd().clan.role,'member');
 assert.equal(d.cmd().clan,null);
 assert.equal(c.wallet().clanBonus.tier,approved.clan.tier);
 assert.equal((await inbox(c))[0].kind,'clan-approved');
 assert.deepEqual(await requestAlerts(a),[]);
 await post(a,'approve',{requestId},409);
 await post(b,'decline',{requestId},409);
 assert.deepEqual(s.prepare('PRAGMA foreign_key_check').all(),[]);
});

test('The minimum review rank applies to notifications, queue reads, decisions and transfers',async t=>{
 const {add,s}=world(t),a=add('Founder'),b=add('Deputy'),m=add('Mod'),d=add('Trusted'),e=add('Applicant');
 const clan=createClan(a);
 for(const [p,role] of [[b,'coowner'],[m,'moderator'],[d,'trusted']]){
  p.cmd('join',{clan});a.cmd('role',{clan,player:p.id,role});
 }
 for(const role of ['trusted','member','admin',''])assert.throws(()=>gate(a,clan,role),/moderators/);
 gate(a,clan,'moderator');
 const requestId=e.cmd('request',{clan}).list[0].requestId;
 const check=async eligible=>{
  for(const p of [a,b,m,d]){
   const ok=eligible.includes(p);
   assert.equal((await requestAlerts(p)).length,Number(ok));
   assert.equal(p.cmd().clan.requests?.[0]?.requestId,ok?requestId:undefined);
   if(!ok)assert.throws(()=>p.cmd('approve',{clan,requestId,role:'owner'}),/permission/);
  }
 };
 await check([a,b,m]);
 s.prepare("UPDATE game_notifications SET read_at=? WHERE player_id=? AND clan_event='clan-request'").run(start,a.id);
 a.cmd('role',{clan,player:m.id,role:'member'});await check([a,b]);
 b.cmd('role',{clan,player:d.id,role:'moderator'});await check([a,b,d]);
 gate(a,clan,'coowner');await check([a,b]);
 gate(a,clan,'owner');await check([a]);
 assert.equal((await requestAlerts(a))[0].read,true);
 assert.throws(()=>gate(b,clan,'moderator'),/permission/);
 assert.throws(()=>b.cmd('settings',{clan,visibility:'public',joinMode:'open'}),/permission/);
 assert.throws(()=>b.cmd('settings',{clan,visibility:'private'}),/permission/);
 b.cmd('settings',{clan,visibility:'public',motto:'Unaffected'});
 a.cmd('transfer',{clan,player:b.id,confirm:'Comets'});
 await check([b]);
 gate(b,clan,'moderator');
 d.cmd('decline',{clan,requestId});
 assert.equal((await inbox(e))[0].kind,'clan-declined');
 assert.equal(e.cmd().clan,null);
 assert.deepEqual(await requestAlerts(b),[]);
});

test('Withdrawal and clan changes invalidate stale approvals, including requests to other clans',async t=>{
 const {add}=world(t),a=add('Founder'),b=add('Other'),p=add('Visitor');
 const clan=a.cmd('create',{visibility:'public',name:'First',joinMode:'request',reviewRole:'owner'}).clan.id;
 const second=createClan(b,'Second');
 gate(b,second,'moderator');
 const apply=()=>p.cmd('request',{clan}).list.find(c=>c.id===clan).requestId;
 const old=apply();
 p.cmd('withdraw',{clan,requestId:old});
 assert.deepEqual(await requestAlerts(a),[]);
 const requestId=apply();
 assert.notEqual(old,requestId);
 assert.throws(()=>a.cmd('approve',{clan,requestId:old}),/pending/);
 assert.throws(()=>b.cmd('approve',{clan:second,requestId}),/pending/);
 assert.throws(()=>b.cmd('approve',{clan,requestId}),/permission/);
 p.cmd('request',{clan:second});
 assert.equal((await requestAlerts(b)).length,1);
 a.cmd('approve',{clan,requestId});
 assert.deepEqual(b.cmd().clan.requests,[]);
 assert.deepEqual(await requestAlerts(b),[]);
});

test('Pending requests never reserve a slot and all current entry requirements are enforced again',t=>{
 const {add,s}=world(t),a=add('A'),b=add('B',16,900,4500),c=add('C'),low=add('Low',9);
 const clan=createClan(a);
 for(let i=0;i<8;i++)add('Member'+i).cmd('join',{clan});
 gate(a,clan,'owner');
 assert.throws(()=>low.cmd('request',{clan}),/unlock/);
 const requestId=b.cmd('request',{clan}).list[0].requestId;
 const accept=()=>a.cmd('approve',{clan,requestId});
 for(const extra of [{level:30},{elo:901},{power:4501},{tower:2}]){
  a.cmd('settings',{clan,visibility:'public',...extra});
  assert.throws(accept,/requirements/);
 }
 gate(a,clan,'owner');
 s.prepare('UPDATE game_profiles SET banned_at=? WHERE player_id=?').run(start,b.id);
 assert.throws(accept,/cannot join/);
 s.prepare('UPDATE game_profiles SET banned_at=NULL WHERE player_id=?').run(b.id);
 s.prepare('INSERT INTO game_clan_bans VALUES(?,?,?)').run(clan,b.id,start);
 assert.throws(accept,/banned/);
 s.prepare('DELETE FROM game_clan_bans WHERE clan=?').run(clan);
 s.prepare("INSERT INTO game_clan_cooldowns VALUES(?,?,'leave')").run(b.id,start+100);
 assert.throws(accept,/48 hours/);
 s.prepare('DELETE FROM game_clan_cooldowns WHERE player=?').run(b.id);
 const other=c.cmd('request',{clan}).list[0].requestId;
 a.cmd('approve',{clan,requestId:other});
 assert.throws(accept,/full/);
 assert.equal(a.cmd().clan.requests[0].requestId,requestId);
 a.cmd('expand',{clan,capacity:10});
 assert.equal(accept().clan.count,11);
});

test('Public mode is opt-in, invitations cannot skip review, and private access keeps existing semantics',async t=>{
 const {add,s}=world(t),a=add('Founder'),b=add('Visitor'),c=add('New');
 const clan=createClan(a);
 s.prepare("UPDATE game_clans SET settings=json_remove(settings,'$.joinMode') WHERE id=?").run(clan);
 assert.throws(()=>b.cmd('request',{clan}),/no longer takes/);
 c.cmd('join',{clan});
 for(const visibility of ['invite','private'])assert.throws(()=>a.cmd('settings',{clan,visibility,joinMode:'request'}),/public/);
 gate(a,clan,'owner');
 a.cmd('invite',{clan,player:b.id});
 assert.throws(()=>b.cmd('join',{clan}),/approval/);
 b.cmd('request',{clan});
 a.cmd('settings',{clan,visibility:'public',joinMode:'open'});
 assert.equal((await inbox(b))[0].kind,'clan-request-closed');
 assert.equal(b.cmd().clan,null);
 gate(a,clan,'owner');
 b.cmd('request',{clan});
 a.cmd('settings',{clan,visibility:'private'});
 assert.deepEqual(await requestAlerts(a),[]);
 assert.equal(b.cmd().list[0].requestId,undefined);
 assert.throws(()=>b.cmd('request',{clan}),/no longer takes/);
 assert.equal(b.cmd('join',{clan}).clan.id,clan);
});

test('Joining elsewhere, leaving as a reviewer and disbanding all clean up alerts',async t=>{
 const {add,s}=world(t),a=add('Founder'),m=add('Mod'),p=add('Applicant');
 const clan=createClan(a);
 m.cmd('join',{clan});
 a.cmd('role',{clan,player:m.id,role:'moderator'});
 gate(a,clan,'moderator');
 p.cmd('request',{clan});
 m.cmd('leave',{clan});
 assert.deepEqual(await requestAlerts(m),[]);
 createClan(p,'New club');
 assert.deepEqual(await requestAlerts(a),[]);
 add('Second').cmd('request',{clan});
 a.cmd('leave',{clan,confirm:'Comets'});
 assert.equal(s.prepare('SELECT count(*) AS n FROM game_clan_join_requests').get().n,0);
 assert.deepEqual(await requestAlerts(a),[]);
});
const privacy=(s,a,settings)=>s.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.social',json(?)) WHERE player_id=?").run(JSON.stringify(settings),a.id);

test('Clan icon is owner only, charges exactly 500 and respects profile visibility',async t=>{
 const {add,s}=world(t),a=add('Founder'),b=add('Officer'),d=add('Reader');
 const clan=createClan(a);
 b.cmd('join',{clan});a.cmd('role',{clan,player:b.id,role:'coowner'});
 const design={clan,frame:'',from:'#1271af',to:'#243ba9',custom:false,revision:0,gems:500,keys:0,icon:'weekly'};
 const gems=a.wallet().gems;
 assert.throws(()=>b.cmd('customize',design),/owner/);
 assert.throws(()=>a.cmd('customize',{...design,gems:0}),/cost/);
 assert.throws(()=>a.cmd('customize',{...design,icon:'bad'}),/icon/);
 assert.equal(a.wallet().gems,gems);
 assert.equal(a.cmd('customize',design).clan.design.icon,'weekly');
 assert.throws(()=>a.cmd('customize',design),/changed/);
 assert.equal(a.wallet().gems,gems-500);
 assert.equal(d.cmd().list[0].config.motto,'Together 💀');
 const getProfile=()=>d.post('/api/players?source=social&player='+b.id);
 const profile=async()=>(await getProfile()).stats;
 assert.equal((await getProfile()).contact.person.acceptsClan,false);
 assert.equal((await profile()).clan,'Comets');assert.equal((await profile()).clanIcon,'weekly');
 privacy(s,b,{clanProfile:'friends'});
 assert.equal((await profile()).clan,undefined);
 s.prepare('INSERT INTO game_friendships VALUES(?,?,?,1,?)').run(...[b.id,d.id].sort(),d.id,start);
 assert.equal((await profile()).clan,'Comets');
 privacy(s,b,{clanProfile:'private'});
 assert.equal((await b.post('/api/game?view=profile')).profile.clan,'Comets');
 assert.equal((await profile()).clanIcon,undefined);assert.equal((await profile()).clan,undefined);
 s.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',30) WHERE player_id=?").run(b.id);
 const frame={...design,frame:'lava',revision:1,keys:20};
 assert.throws(()=>b.cmd('customize',{...frame,custom:true,upload:'R0lGODlh',rules:true,gems:2000}),/GIF/);
 const was=b.wallet().gems;
 b.cmd('customize',frame);
 assert.equal(b.wallet().gems,was-500);assert.equal(b.wallet().demonKeys,10);
 b.cmd('customize',{...frame,revision:2,gems:0,keys:0,frame:''});
 b.cmd('customize',{...frame,revision:3,gems:0,keys:0});
 assert.equal(b.wallet().gems,was-500);assert.equal(b.wallet().demonKeys,10);
 assert.equal(d.cmd().list[0].design.frame,'lava');
});

test('Benefit and roster notices reach the correct players, with 48h lockouts and permanent clan bans',async t=>{
 const {add}=world(t),a=add('Captain',30,1000,6e8),b=add('Pilot',25,1000,6e8),c=add('Crew');
 const clan=createClan(a);
 b.cmd('join',{clan});c.cmd('join',{clan});
 a.cmd();b.cmd();
 a.cmd('role',{clan,player:b.id,role:'moderator'});
 const before=await inbox(b);
 assert.equal(before.filter(n=>n.kind==='clan-bonus').length,1);
 assert.match(before.find(n=>n.kind==='clan-rank').clanDetail,/Pilot was promoted/);
 b.cmd('ban',{clan,player:c.id});
 assert.match((await inbox(a)).find(n=>n.kind==='clan-team').clanDetail,/Crew was banned/);
 assert.equal((await inbox(c))[0].kind,'clan-ban');
 a.cmd('kick',{clan,player:b.id});
 assert.equal((await inbox(b))[0].kind,'clan-kick');
 const after=start+2*dayMs;
 for(const player of [b,c]){
  assert.equal(player.cmd().cooldown.untilMs,after);
  assert.throws(()=>player.cmd('join',{clan},after-1),/48 hours/);
  assert.throws(()=>player.cmd('create',{name:'Bypass',visibility:'public'},after-1),/48 hours/);
 }
 assert.throws(()=>c.cmd('join',{clan},after),/permanently/);
 assert.equal(b.cmd('join',{clan},after).clan.id,clan);
 b.cmd('leave',{clan},after);
 assert.throws(()=>b.cmd('join',{clan},after+dayMs),/48 hours/);
});

test('Clan invitations respect privacy, friendship and declines',async t=>{
 const {s,add}=world(t),a=add('Captain'),b=add('Guest');
 const clan=a.cmd('create',{name:'Hidden',visibility:'private'}).clan.id;
 const invite=()=>a.cmd('invite',{clan,player:'Guest'});
 privacy(s,b,{clanInvites:'private'});assert.throws(invite,/limits/);
 privacy(s,b,{clanInvites:'friends'});assert.throws(invite,/limits/);
 s.prepare('INSERT INTO game_friendships VALUES(?,?,?,1,?)').run(...[a.id,b.id].sort(),a.id,start);
 invite();
 assert.equal((await inbox(b))[0].kind,'clan-invite');
 assert.equal(b.cmd().list[0].invited,true);
 b.cmd('dismiss',{clan});assert.equal(b.cmd().list.length,0);
 assert.throws(invite,/Already invited/);
});

test('Real command receipts advance only in-clan counters once per command',async t=>{
 const {add}=world(t),a=add('Founder',34),b=add('Newcomer',34);
 createClan(a);
 const tap={action:'mine.tap',requestId:crypto.randomUUID(),args:{count:10}};
 const pack={action:'pack.buy',requestId:crypto.randomUUID(),args:{packId:'common',quantity:1}};
 await b.post('/api/game',tap);
 const clan=a.cmd().clan.id;
 b.cmd('join',{clan});
 const values=()=>a.cmd().clan.missions[0].goals.map(g=>g.value);
 assert.deepEqual(values(),[2,0,0]);
 const first=await a.post('/api/game',tap);
 const gained=values()[1];assert.ok(gained>0);
 await a.post('/api/game',tap);
 assert.equal(values()[1],gained);
 const receipt=await a.post('/api/game',pack);
 await a.post('/api/game',pack);
 assert.equal(values()[2],receipt.opening.rows.length);
 assert.ok(first.wallet.clanBonus);
});

test('Clan quest awards reach the current roster once and relay starts after Go viral',async t=>{
 const {add,s}=world(t),players=Array.from({length:9},(_,i)=>add('Pilot'+i)),[a]=players;
 const clan=createClan(a);
 const act=delta=>contribute(s,a.id,null,delta,start);
 for(const player of players.slice(1,7))player.cmd('join',{clan});
 act({coins:3e11,prints:1e4,suika:20,sawClears:2000});
 assert.equal(a.cmd().clan.missions[1].locked,true);
 const balances=players.map(p=>p.wallet().gems);
 players[7].cmd('join',{clan});
 assert.equal(a.cmd().clan.missions[1].goals[0].value,0);
 players[8].cmd('join',{clan});
 for(const [i,p] of players.entries())assert.equal(p.wallet().gems,balances[i]+(i<8?60:0));
 act({suika:19,sawClears:2000});assert.equal(a.cmd().clan.missions[1].completedAt,null);
 act({suika:1});act({suika:1});
 for(const [i,p] of players.entries())assert.equal(p.wallet().gems,balances[i]+(i<8?60:0)+80);
 assert.equal((await inbox(players[3])).filter(n=>n.kind==='clan-relay').length,1);
});

test('Room chat verifies a live seat, restricts past messages to recipients and deduplicates retries',t=>{
 const {add,s}=world(t),[a,b,c]=['Pilot','Co-pilot','Other'].map(n=>add(n));
 const code='ABCDEF',game={code,phase:'lobby',players:[a,b,c].map((p,i)=>({id:p.id,name:'P'+i}))};
 s.prepare('INSERT INTO krillion_rooms VALUES(?,?,?,?,?)').run(code,'lobby',start+60000,1,JSON.stringify(game));
 const seat=s.prepare('INSERT INTO krillion_seats(player_id,code) VALUES(?,?)');
 for(const m of [a,b])seat.run(m.id,code);
 const send={code,message:'Hello 💀',requestId:crypto.randomUUID()};
 const chat=(p,cmd={code})=>roomChat(s,p.id,cmd,start);
 assert.throws(()=>chat(c),/multiplayer/);
 privacy(s,b,{roomChat:'friends'});assert.throws(()=>chat(a,send),/No other/);
 s.prepare('INSERT INTO game_friendships VALUES(?,?,?,1,?)').run(...[a.id,b.id].sort(),a.id,start);
 chat(a,send);chat(a,send);assert.equal(chat(b).rows.length,1);
 seat.run(c.id,code);assert.equal(chat(c).rows.length,0);
 privacy(s,b,{roomChat:'private'});assert.equal(chat(b).disabled,true);
 assert.throws(()=>chat(c,{code:'wrong'}),/multiplayer/);
});

test('Clan Safe deposits are exact, shared, capped and scoped to membership',async t=>{
 const {safeLevels,safeKeyMs,safeTier}=await import('../web/clan-safe.js');
 const {earnGems,mergeOdds}=await import('../web/card-economy.js');
 const {trainingXP}=await import('../web/card-growth.js');
 const {effectiveLuckPercent}=await import('../web/luck-setting.js');
 const {add,s}=world(t),a=add('Owner',25,499,1e9),b=add('Friend',25,1),c=add('Guest');
 const clan=a.cmd('create',{name:'Sunrise',visibility:'public'}).clan.id;
 assert.deepEqual(tiers.map(t=>t.elo),[0,500,4000,12000]);
 assert.equal(b.cmd('join',{clan}).clan.tier,1);
 const give=(player,amount,expected='0')=>player.cmd('deposit',{clan,amount,expected});
 for(const amount of [0,'0','-1','0.1','3e2','200000001',null])assert.throws(()=>give(b,amount));
 assert.throws(()=>give(c,'1'));
 const first=give(b,'999999');
 assert.equal(first.clan.safeCoins,'999999');
 assert.equal(first.safeWallet.coins,199000001);
 assert.throws(()=>give(a,'500'));
 assert.equal(a.wallet().clanBonus.safe,undefined);
 give(a,'1','999999');
 assert.equal(b.wallet().clanBonus.xp,8);
 assert.equal(a.wallet().coins,99999999);
 let total=1000000n;
 for(const [i,{goal}] of safeLevels.entries()){
  assert.equal(safeTier(goal-1n),i);
  assert.equal(safeTier(goal),i+1);
  if(!i)continue;
  const amount=String(goal-total);
  s.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify({...a.wallet(),coins:Number(amount)}),a.id);
  const result=give(a,amount,String(total));
  assert.equal(result.clan.safeCoins,String(goal));
  assert.equal(result.wallet.coins,0);
  assert.equal(b.wallet().clanBonus.safe,i+1);
  assert.equal(b.wallet().clanBonus.attack,i>=10?15:i>=6?5:1);
  total=goal;
 }
 assert.throws(()=>give(b,'1',String(total)));
 const w=b.wallet(),baseGems=w.gems,prior=w.playerXp;
 assert.equal(w.clanBonus.coins,15);
 assert.equal(earnGems(w,1000),1030);
 assert.equal(w.gems,baseGems+103);
 assert.equal(trainingXP(w,100),105);
 assert.equal(effectiveLuckPercent(w),25);
 assert.equal(mergeOdds({next:[1],twoAhead:[2]},w.clanBonus.merge).two,8.8);
 awardPlayerXp(w,100);assert.equal(w.playerXp-prior,108);
 const card={id:1234,row:[1234,'Level','Test',0,0,0,'Insane',9],copies:2};
 for(const key of ['standard','holo']){
  const base=ownedPrintStats(card,{clanBonus:{power:10}},key);
  const enhanced=ownedPrintStats(card,w,key);
  assert.equal(enhanced.attack,Math.round(base.attack*115/100));
  assert.equal(enhanced.maxHp,Math.round(base.maxHp*104/100));
 }
 const at=start+safeKeyMs*2;
 b.cmd('read',{},start+safeKeyMs-1);
 assert.equal(b.wallet().demonKeys,w.demonKeys);
 b.cmd('read',{},at);b.cmd('read',{},at);
 assert.equal(b.wallet().demonKeys,w.demonKeys+2);
 c.cmd('join',{clan},at);
 assert.equal(c.wallet().clanBonus.nextKeyAt,at+safeKeyMs);
 b.cmd('leave',{clan},at);
 assert.equal(b.wallet().clanBonus,undefined);
 b.cmd('read',{},at+safeKeyMs);
 assert.equal(b.wallet().demonKeys,w.demonKeys+2);
});

function plazaPlayer(sql,player){
 const owner=sql.prepare('SELECT owner FROM game_profiles WHERE player_id=?').get(player.id).owner;
 return (op,input={},at=start)=>plazaRequest(sql,owner,{op,...input},at,'discord:'+admin);
}
function submitRun(p,mode,at,perfect=95,good=perfect){
 const {id}=p('start',{mode},at);
 const miss=mode==='fixed'?95-good:10;
 const result={id,mode,perfect,good,miss,extra:0,combo:perfect,playedMs:60_000,score:perfect*100+65*(good-perfect)+Math.max(0,perfect-30)*60+Math.min(30,perfect)*(Math.min(30,perfect)-1)};
 const view=p('finish',result,at+60_000);
 assert.equal(p('finish',result,at+60_100).balance,view.balance);
 return view;
}

test('the Tidal Wave boat passes once near the midpoint and stays out of previews and wave covers',()=>{
 const visits=Array.from({length:454},(_,beat)=>beat).filter(beat=>boatPass(beat)!==null);
 assert.equal(visits.length,36);
 assert.equal(boatPass(334),null);
 assert.ok(Math.abs((visits[0]+visits.at(-1))*waveStep/2-levelRules.tidal.duration/2)<2);
 for(const beat of visits){
  assert.ok(!curtains.some(bar=>Math.abs(beat-bar*4)<4));
  if(beat!==visits[0])assert.ok(boatPass(beat)>boatPass(beat-1));
 }
});

test('Tidal Wave charges have room for a release and breakers always repeat the previous bar',()=>{
 assert.deepEqual(tidalChart(),tidalChart('normal'));
 const sizes=difficulties.map(d=>{
  const list=tidalChart(d);
  assert.equal(list.filter(n=>n.hold>0).length,13);
  const inputs=list.flatMap(n=>n.hold?[n.beat-Math.round(n.hold/waveStep),n.beat]:[n.beat]);
  assert.ok(inputs.every((b,i)=>i<2||b-inputs[i-2]>=1.5),'no three consecutive eighth notes');
  const cues=list.flatMap(n=>{const press=n.beat-Math.round(n.hold/waveStep);return n.hold?[press-2,press,n.beat]:[press-2]});
  assert.equal(new Set(cues).size,cues.length,'a charge chime gets its own beat');
  assert.ok(list.length<={easy:160,normal:245,hard:330}[d]);
  assert.ok(list.at(-1).t<levelRules.tidal.duration);
  for(let i=1;i<list.length;i++){
   assert.ok(list[i].t-list[i].hold-list[i-1].t>=.199);
   assert.equal(list[i].type==='core',list[i].hold>0);
  }
  for(let i=0;i<list.length;i++){
   if(list[i].type!=='ice')continue;
   assert.equal(list[i+1]?.type,'ice');assert.equal(list[i+1].beat-list[i].beat,.5);i++;
  }
  const pattern=b=>list.filter(n=>n.beat>=b*4&&n.beat<(b+1)*4).map(n=>[n.beat-b*4,n.hold]);
  for(const bar of curtains){
   assert.deepEqual(pattern(bar),pattern(bar-1));
   assert.deepEqual(pattern(bar),(d==='easy'?[0,2]:[0,1,2,3]).map(t=>[t,0]));
  }
  return list.length;
 });
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);
});

test('Tidal Wave uses the chart the player started, including sessions open during rollout',t=>{
 const {add,s}=world(t),p=plazaPlayer(s,add('Surfer')),mode='tidal',difficulty='normal';
 const result=(id,count)=>({id,mode,good:count,miss:0,perfect:count,extra:0,combo:count,score:count*160-930,playedMs:181660});
 const count=tidalChart(difficulty).length;
 assert.throws(()=>p('start',{mode,difficulty,waveRevision:99},start));
 const old=p('start',{mode,difficulty},start).id;
 assert.throws(()=>p('finish',result(old,count),start+182000));
 assert.equal(p('finish',result(old,341),start+182000).award,300);
 const next=p('start',{mode,difficulty,waveRevision},start+183000).id;
 assert.throws(()=>p('finish',result(next,341),start+365000));
 assert.equal(p('finish',result(next,count),start+365000).award,0);
});

test('Tidal Wave awards one 300-token clear across difficulties at the cap, never for an incomplete run',t=>{
 const {add,s}=world(t),a=add('Waverider'),p=plazaPlayer(s,a);
 s.prepare('INSERT OR REPLACE INTO game_rhythm(player,account) VALUES(?,?)').run(a.id,
  JSON.stringify({paid:0,earned:1800,rewardDay:Math.floor(start/86400000),balance:2700,receipts:[]}));
 assert.throws(()=>p('start',{mode:'tidal',difficulty:'unknown'}));
 let time=start;
 function run(difficulty,pass){
  const mode='tidal',count=tidalChart(difficulty).length;
  const {id}=p('start',{mode,difficulty,waveRevision},time);
  const good=Math.ceil(count*70/72)-(pass?0:1);
  const data={id,mode,perfect:0,good,miss:count-good,extra:0,combo:0,score:good*65,playedMs:181660};
  assert.throws(()=>p('finish',{...data,playedMs:15000},time+16000));
  time+=182000;
  assert.throws(()=>p('finish',{...data,miss:count-good-1},time));
  const view=p('finish',data,time);
  assert.equal(view.earned,1800);
  assert.equal(p('finish',data,time+2).balance,view.balance);
  time+=1000;return view;
 }
 const low=run('normal',false);assert.equal(low.award,0);assert.equal(low.tidalPaid,false);
 const pass=run('normal',true);assert.equal(pass.award,300);assert.ok(pass.levelBests.normal>=70);
 assert.equal(pass.balance,3000);
 assert.equal(run('easy',true).award,0);
 time+=86400000;
 const replay=p('scores',{},time);
 assert.equal(replay.tidalPaid,true);assert.equal(replay.earned,0);assert.equal(replay.balance,3000);
 assert.deepEqual(replay.runs,[]);
});

test('Rhythm Hell unlocks on finishing Boarding and pays independent tiers for the complete response chart',t=>{
 const {add,s}=world(t),a=add('Percussion'),p=plazaPlayer(s,a);
 assert.throws(()=>p('start',{mode:'hell'}));
 const boarded=submitRun(p,'fixed',start,1);
 assert.equal(boarded.award,0);assert.equal(boarded.boarded,true);
 const mode='hell',count=hellChart.length;
 assert.deepEqual(hellCalls.map(c=>c.length),[4,5,6,10,9,8,9,5,19,1]);
 assert.equal(count,76);
 for(const t of [34.25,37.6875,38.5625,38.6875,42.625])assert.ok(hellChart.includes(t));
 for(const t of [25.25,40.75,41.25,41.75,42.25])assert.ok(!hellChart.includes(t));
 assert.equal(Math.min(...hellChart.slice(1).map((t,i)=>t-hellChart[i])),.0625);
 const {id}=p('start',{mode,hellRevision},start+61_000);
 const data={id,mode,perfect:count,good:count,miss:0,extra:0,combo:count,score:count*160-930,playedMs:43580};
 assert.ok(hellChart.at(-1)<levelRules.hell.duration);
 assert.throws(()=>p('finish',{...data,miss:1},start+105_000));
 const clear=p('finish',data,start+105_000);
 const earlier=p('start',{mode},start+106_000);
 const old={...data,id:earlier.id,perfect:77,good:77,combo:77,score:77*160-930};
 assert.equal(p('finish',old,start+150_000).award,0);
 assert.equal(clear.hellPaid,700);assert.equal(clear.paid,0);assert.equal(clear.award,700);
 assert.equal(p('finish',data,start+151_000).balance,700);
 assert.equal(submitRun(p,'fixed',start+152_000).award,700);
 const legacy=add('Legacy');
 s.prepare('INSERT OR REPLACE INTO game_rhythm(player,account) VALUES(?,?)').run(legacy.id,JSON.stringify({paid:200,balance:0,receipts:[]}));
 assert.ok(plazaPlayer(s,legacy)('start',{mode}).id);
});

test('Kingdom Plaza authorizes level, isolates seats, caps tokens and excludes owner scores',async t=>{
 const {add,s}=world(t),a=add('Owner'),b=add('Star'),c=add('Guest',14);
 await c.post('/api/game?view=plaza',{op:'scores'},403);
 await b.post('/api/game?view=plaza',{op:'start',mode:'unknown'},400);
 const owner=plazaPlayer(s,a),p=plazaPlayer(s,b),seat=crypto.randomUUID();
 p('enter',{seat});
 assert.throws(()=>owner('sync',{seat}));
 const view=owner('enter',{seat:crypto.randomUUID()});
 assert.equal(view.others[0].name,'Star');
 assert.equal(submitRun(p,'fixed',start,91).award,300);
 const first=submitRun(p,'fixed',start+61_000,94);
 assert.equal(first.award,400);
 assert.equal(p('plaza-claim',{day:first.quest.day},start+122_000).award,75);
 assert.equal(p('plaza-claim',{day:first.quest.day},start+122_001).award,0);
 assert.equal(submitRun(owner,'punch',start).runs.length,0);
 for(let i=0;i<6;i++)submitRun(p,'punch',start+130_000+61_000*i);
 const scores=p('scores',{},start+500_000);
 assert.equal(scores.limit,1800);assert.equal(scores.earned,1800);assert.equal(scores.balance,1800);
 assert.deepEqual(scores.runs.map(r=>r.id),[b.id]);
 const after=p('scores',{},start+dayMs);
 assert.equal(after.earned,0);assert.equal(after.balance,1800);
 assert.equal(after.paid,700);
});

test('Plaza visitors see the equipped model and palette through movement, recoloring and re-entry',t=>{
 const {add,s}=world(t),a=add('Painter'),b=add('Viewer');
 const painter=plazaPlayer(s,a),viewer=plazaPlayer(s,b),roster=plazaRoster();
 const first=crypto.randomUUID(),second=crypto.randomUUID(),watch=crypto.randomUUID();
 const w=a.wallet(),colors={primary:'#a37dfa',secondary:'#65ffcc',glow:'#ee1188',glowEnabled:true};
 w.ownedCubes=['02','133'];w.equippedCube='02';w.cubeColors={'02':colors};
 const save=()=>s.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify(w),a.id);
 save();
 const own=painter('enter',{seat:first,kit:'308',cube:'308',palette:{}});
 const view=viewer('enter',{seat:watch});
 const visible=view.others.find(p=>p.player===a.id);
 assert.equal(visible.cube,'02');assert.equal(visible.kit,'107');
 assert.deepEqual(visible.palette,colors);assert.equal(visible.ownedCubes,undefined);
 const before=roster(view).others.find(p=>p.player===a.id);
 assert.deepEqual(before.cube,plazaRoster()(own).self.cube);
 assert.deepEqual(before.cube,equippedCube(w));
 const see=()=>roster(viewer('sync',{seat:watch})).others.find(p=>p.player===a.id);
 painter('sync',{seat:first,x:3,z:-2,cube:'01',palette:{}});
 const moved=see();assert.equal(moved.x,3);assert.equal(moved.cube,before.cube);
 colors.glowEnabled=false;colors.primary='#219cef';save();
 painter('sync',{seat:first});
 const tinted=see();assert.notEqual(tinted.seat,moved.seat);assert.deepEqual(tinted.cube.palette,colors);
 w.equippedCube='133';save();painter('sync',{seat:first});assert.deepEqual(see().cube,equippedCube(w));
 painter('enter',{seat:second});
 assert.deepEqual(see().cube,equippedCube(w));
 assert.throws(()=>painter('sync',{seat:first}));
 const raw=viewer('sync',{seat:watch}).others.filter(p=>p.player===a.id);
 assert.equal(raw.length,1);assert.equal(raw[0].seat,second);
 painter('leave',{seat:second});assert.equal(see(),undefined);
 viewer('leave',{seat:watch});
});

test('Rhythm Clan tracks only member runs and spending, issues one payout and shares one three-day shelf',t=>{
 const {s,add}=world(t),a=add('Captain'),b=add('Alto'),c=add('Elsewhere');
 const clan=createClan(a);
 b.cmd('join',{clan});
 const p=plazaPlayer(s,a),q=plazaPlayer(s,b),r=plazaPlayer(s,c);
 assert.throws(()=>r('shop',{scope:'clan'}));
 const shared=p('shop',{scope:'clan'}),solo=p('shop',{scope:'plaza'});
 assert.equal(solo.slots.length,3);assert.equal(shared.slots.length,3);
 assert.deepEqual(shared.slots,q('shop',{scope:'clan'}).slots);
 assert.notEqual(q('shop',{scope:'plaza'}).edition,solo.edition);
 assert.equal(p('shop',{scope:'clan'},shared.reset-1).edition,shared.edition);
 assert.notEqual(p('shop',{scope:'plaza'},solo.reset).edition,solo.edition);
 s.prepare('UPDATE game_clan_progress SET viral_at=?,relay_at=? WHERE clan=?').run(start,start,clan);
 const info=()=>s.prepare('SELECT * FROM game_clan_progress WHERE clan=?').get(clan);
 const result=submitRun(q,'endless',start);
 assert.equal(info().rhythm_ms,60_000);
 assert.equal(info().rhythm_points,result.runs[0].score);
 const item=byId[shared.slots[0].id],order={id:item.id,slot:0,scope:'clan',order:crypto.randomUUID(),edition:shared.edition};
 assert.equal(p('buy',order,start+61000).bought,null);
 const saved={balance:3000,paid:0,receipts:[]};
 s.prepare('INSERT OR REPLACE INTO game_rhythm VALUES(?,?)').run(a.id,JSON.stringify(saved));
 s.prepare('UPDATE game_clan_progress SET rhythm_ms=10800000,rhythm_points=50000,rhythm_spent=? WHERE clan=?').run(20000-item.price,clan);
 const before=[a,b,c].map(x=>x.wallet());
 for(let i=0;i<2;i++)assert.equal(p('buy',order,start+62000+i).balance,3000-item.price);
 assert.equal(q('shop',{scope:'clan'},start+63000).slots[0].left,item.stock-1);
 assert.equal(info().rhythm_at,start+62000);
 for(const [i,x] of [a,b,c].entries()){
  assert.equal(x.wallet().gems,before[i].gems+(i<2?500:0));
  assert.equal(x.wallet().demonKeys,before[i].demonKeys+(i<2?100:0));
 }
 assert.equal(boost(a.wallet(),item.effect,start+63000),item.mult);
 assert.equal(boost(a.wallet(),item.effect,start+62000+item.minutes*60000),1);
 assert.notEqual(p('shop',{scope:'clan'},shared.reset).edition,shared.edition);
});

test('Rhythm bonuses expire offline, scale base luck and preserve the Season 1 key amounts',()=>{
 assert.deepEqual(catalog.filter(i=>i.effect==='xp').map(i=>i.mult),[2,3]);
 assert.deepEqual(catalog.filter(i=>i.effect==='luck').map(i=>i.mult),[1.5,2,3]);
 assert.equal(luckForRoll({rhythm:[{id:'spark',from:0,until:Date.now()+60000}]}),50);
 assert.equal(weighted({rhythm:[{id:'gold',from:100,until:300}]},0,500),1100);
 assert.deepEqual(arenaRanks.map(r=>seasonPrize(r).keys),[3,3,10,10,20,20,30,35,40,40,50,50,55,75,75,80,100,100,100,150,150,165,200,200,250,350,350,500,750]);
 assert.deepEqual(seasonPrize(arenaRanks.at(-1)),{keys:750,gems:9750});
 const w={demonKeys:100,specialKeys:50,demonBanner:{}};
 assert.equal(initDemonKeys(w),true);assert.equal(initDemonKeys(w),false);
 spendKeys(w,30);
 assert.equal(w.demonKeys,20);assert.equal(w.specialKeys,50);
 assert.throws(()=>spendKeys(w,40));
 rewardSpecialKeys(w,750);
 assert.equal(w.demonKeys,20);assert.equal(w.specialKeys,800);
});

test('Market sorts the full catalog by demand or price before splitting 40-card pages',async t=>{
 const {browseMarket}=await import('../server/trade-market.mjs');
 const {cardCategories}=await import('../web/pack-engine.js');
 const {sqlite:s,DB}=openGameDatabase(':memory:');
 t.after(()=>s.close());
 const rows=Array.from({length:81},(_,i)=>[i+1,'Test '+String(i+1).padStart(2,'0'),'Mapper',0,0,0,'Easy',2]);
 const options={term:'',tier:cardCategories.indexOf('Easy'),finish:'standard',page:0,now:start,secretIds:[]};
 const read=opts=>browseMarket(DB,async()=>rows,{...options,...opts});
 for(let i=0;i<=7;i++)s.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)').run('p'+i,'owner'+i,'{}',start);
 for(let i=1;i<=7;i++){
  s.prepare("INSERT INTO game_trades(trade_id,sender_id,recipient_id,offered,requested,status,created_at,expires_at,resolved_at,market_eligible) VALUES(?,?,'p0','[]','[]','completed',?,?,?,1)").run('t'+i,'p'+i,start-1000,start+1000,start);
  const item=s.prepare("INSERT INTO game_trade_items(trade_id,side,level_id,tier,finish,sample) VALUES(?,'requested',?,?,'standard',?)");
  item.run('t'+i,81,options.tier,125);
  if(i<=5)item.run('t'+i,79,options.tier,500);
 }
 const hot=await read({sort:'demand'}),price=await read({sort:'value'});
 assert.equal(hot.cards[0].id,81);assert.equal(hot.cards[0].market.demand,7);
 assert.equal(price.cards[0].id,79);assert.equal(price.cards[0].market.value,500);
 assert.equal((await read({sort:'name'})).cards[0].id,1);
 assert.equal((await read({term:'79'})).total,1);
 const second=await read({page:1}),last=await read({page:2});
 assert.deepEqual([hot.cards.length,second.cards.length,last.cards.length,last.more,hot.pages],[40,40,1,false,3]);
 assert.equal(new Set([...hot.cards,...second.cards,...last.cards].map(c=>c.id)).size,81);
});

test('Every rhythm mode uses the same accuracy and one result sound per grade family',()=>{
 const accuracy=(perfect,good,miss=0,extra=0)=>rhythmAccuracy({perfect,good,miss,extra});
 assert.equal(accuracy(0,0),0);
 assert.equal(accuracy(0,12),72);
 assert.equal(accuracy(95,95),100);
 assert.equal(accuracy(7,7,2,1),70);
 assert.equal(accuracy(1,2,1,1),43);
 const bands=[
  [99,'S+'],[97,'S'],[95,'S-'],[92,'A+'],[89,'A'],[85,'A-'],
  [82,'B+'],[77,'B'],[70,'B-'],[65,'C+'],[60,'C'],[50,'C-'],
  [45,'D+'],[40,'D'],[30,'D-'],[20,'F+'],[10,'F'],[0,'F-']
 ];
 for(const [i,[minimum,rank]] of bands.entries()){
  assert.deepEqual(rhythmGrade(minimum),{rank,sound:'grade-'+rank[0].toLowerCase()});
  if(minimum)assert.equal(rhythmGrade(minimum-.1).rank,bands[i+1][1]);
 }
 assert.equal(rhythmGrade(100).rank,'S+');
});

test('Collection Power sums per-print combat stats, including sparse stock, new pulls and all applicable perks',async()=>{
 const {maxOwnedCopyLevels,copyAt,finishCount}=await import('../web/card-copies.js');
 const {collectionPowers}=await import('../server/player-rankings.mjs');
 const {xpAt}=await import('../web/card-growth.js');
 const w={starHealth:91,starAttack:177,clanBonus:{power:18,attack:6,health:11},training:{42:{xp:xpAt(14),endurance:18,drillsVersion:1}}};
 const card={id:42,row:[42,'Vista','Tester',0,0,0,'Easy',2],copies:10,holoCopies:4,antimatterCopies:2,
  leadCopy:'holo:s20',serials:{holo:[20,21]},paperStock:{standard:{last:9,runs:[[1,2],[8,9]]}},
  prints:{'standard:u2':{condition:3},'standard:u3':{condition:2},'holo:s21':{training:{xp:xpAt(7)}},'antimatter:u1':{condition:1,training:{spike:8,drillsVersion:1}}}};
 function direct(wallet){
  let sum=0;
  for(const finish of ['standard','holo','antimatter'])for(let i=0;i<finishCount(card,finish);i++){
   const stats=ownedPrintStats(card,wallet,copyAt(card,finish,i));
   sum+=stats.maxHp+3*stats.attack;
  }
  return sum;
 }
 const verify=()=>{
  const expected={power:direct(w),basePower:direct({...w,clanBonus:null})};
  assert.deepEqual(collectionPowers([card],w),expected);
  assert.equal(collectionPower([{...card,copies:0}],w,new Map([[42,card]])),expected.power);
  assert.equal(collectionPower([card],w,new Map([[42,{...card,copies:0}]])),0);
 };
 verify();
 maxOwnedCopyLevels(card,w);
 card.copies+=4;card.holoCopies++;card.serials.holo.push(34);
 verify();
 const plain={id:42,row:card.row,copies:1};
 assert.equal(collectionPower([{...plain,copies:1000000}],{}),1000000*collectionPower([plain],{}));
});

test('Upgraded duplicate cards earn a clan tier without compounding its bonus and lose only the bonus on exit',async t=>{
 const {add,s}=world(t),a=add('Owner',34,600),b=add('Player',16,100);
 const card={id:42,row:[42,'Paradise','Tester',0,0,0,'Extreme Demon',10,'Classic',0,50],copies:1};
 const w={...b.wallet(),starAttack:161,starHealth:112};
 card.copies=Math.ceil(1e9/collectionPower([card],w));
 assert.ok(card.copies>1);
 s.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify(w),b.id);
 s.prepare('INSERT INTO game_cards VALUES(?,?,?)').run(b.id,42,JSON.stringify(card));
 const clan=a.cmd('create',{name:'Aeon',visibility:'public'}).clan.id;
 const joined=b.cmd('join',{clan}).clan;
 const value=()=>s.prepare('SELECT collection_power,base_power FROM game_profiles WHERE player_id=?').get(b.id);
 const base=collectionPower([card],w),boosted=collectionPower([card],b.wallet());
 assert.ok(boosted>base);
 assert.equal(joined.tier,1);
 assert.equal(joined.total.power,boosted);
 assert.equal(joined.total.basePower,base);
 assert.equal(value().collection_power,boosted);
 assert.equal(a.cmd('read').clan.members.find(m=>m.id===b.id).power,boosted);
 const profile=(await b.post('/api/game?view=profile')).profile;
 assert.equal(profile.power,boosted);
 b.cmd('leave',{clan});
 assert.equal(value().collection_power,base);
 assert.equal(value().base_power,base);
 assert.equal(a.wallet().clanBonus.tier,0);
});

test('Rhythm timing edges and accuracy',()=>{
 for(const sign of [-1,1])assert.deepEqual([0,79.999,80,109.999,110,134.999,135,300].map(t=>timingGrade(sign*t/1000)),
  ['Perfect','Perfect','Good','Good','Nice','Nice','Miss','Miss']);
 assert.equal(rhythmAccuracy({good:3,perfect:1,nice:1,miss:1,extra:1}),43.4);
});

test('Hammer Endless unlocks the next plank at the exact hit count, including a quiet bar',()=>{
 const next=createHammerPhrases(()=>.28);
 for(const [i,goal] of [200,400,650,800].entries()){
  for(let j=0;j<40;j++)assert.ok(next(48,8,1200,goal-1).every(p=>p.kind<4+i));
  assert.equal(next(112,8,1200,goal)[0].kind,4+i);
  assert.equal(woods[i+4].unlock,goal);
 }
 const fresh=createHammerPhrases();
 assert.deepEqual(fresh(0,0,ashley.phase,0),[{kind:0,beats:[4,6]}]);
 assert.ok(fresh(56,0,20,199).every(p=>p.kind<4));
});

test('The four Hammer grooves rotate all eight variations before repeating and stay on the song grid',()=>{
 const mock={createBuffer(ch,len){const pcm=new Float32Array(len);return {getChannelData:()=>pcm}}};
 for(const wood of woods.filter(w=>w.unlock)){
  assert.equal(new Set(wood.patterns.map(a=>a.join())).size,8);
  for(const beats of wood.patterns){
   assert.equal(beats[0],0);
   assert.ok(beats.some(wood.accent));
   for(const beat of beats){
    assert.ok(wood.pitch(beat)>0);
    assert.ok(Math.abs(Math.round(beat*6)-beat*6)<1e-7);
   }
   const ends=[...beats,8];
   for(let i=1;i<ends.length;i++)assert.ok((ends[i]-ends[i-1])*hammerBeat>.18);
  }
  for(const accent of [false,true]){
   const stroke=percussionBuffer(mock,wood,accent).getChannelData(0);
   assert.ok(stroke.every(x=>Number.isFinite(x)&&Math.abs(x)<.5));
   assert.ok(stroke.some(x=>Math.abs(x)>.075));
   assert.equal(Math.abs(stroke.at(-1)),0);
  }
 }
 for(const roll of [0,.37,.9999]){
  const next=createHammerPhrases(()=>roll);
  const log=[];
  for(let i=0;i<256;i++){
   const [p]=next(64,2,280,1000);
   if(p.kind>=4)log.push(p);
  }
  for(let i=4;i<log.length;i+=4){
   assert.equal(new Set(log.slice(i-4,i).map(p=>p.kind)).size,4);
  }
  assert.ok(log.every((p,i)=>!i||p.kind!==log[i-1].kind));
  for(const kind of [4,5,6,7]){
   const patterns=log.filter(p=>p.kind===kind).map(p=>p.beats.join());
   assert.ok(patterns.length>=16);
   for(let i=0;i<16;i+=8)assert.equal(new Set(patterns.slice(i,i+8)).size,8);
   assert.ok(patterns.every((p,i)=>!i||p!==patterns[i-1]));
  }
 }
});

test('Hammer Endless maintains input spacing and every unlock over repeated Ashley loops',()=>{
 const next=createHammerPhrases(()=>.57),seen=new Set();
 const pending=[];
 let hits=0,at=ashley.phase,last=-1;
 for(let lap=0;lap<=6;lap++){
  for(let bar=lap?ashley.loopBeat:0;bar<ashley.endBeat;bar+=8){
   while(pending.length&&pending[0]<at-2.2){pending.shift();hits++}
   const planks=next(bar,lap,at,hits);
   for(const {kind,beats} of planks){
    if(kind>=4){
     assert.ok(hits>=woods[kind].unlock);
     if(!seen.has(kind))assert.ok(hits<woods[kind].unlock+17);
     seen.add(kind);
    }
    for(const beat of beats){
     const t=at+beat*hammerBeat;
     assert.ok(t-last>.18);
     last=t;pending.push(t);
    }
   }
   at+=8*hammerBeat;
  }
  const length=ashley.endBeat+lap*(ashley.endBeat-ashley.loopBeat);
  assert.ok(Math.abs(at-(ashley.phase+length*hammerBeat))<1e-8);
 }
 assert.deepEqual([...seen],[4,5,6,7]);
});

test('Nice hits persist in both a stage payout and an Endless score',t=>{
 const {add,s}=world(t),p=plazaPlayer(s,add('Swing'));
 const run=p('start',{mode:'fixed'},start);
 const data={id:run.id,mode:'fixed',perfect:80,good:95,nice:5,miss:0,extra:0,combo:80,score:80*160-930+10*65+5*40,playedMs:44000};
 assert.throws(()=>p('finish',{...data,nice:16},start+45000));
 const result=p('finish',data,start+45000);
 assert.equal(result.levelBests.fixed,94.1);
 assert.equal(result.award,250);
 const encore=p('start',{mode:'endless'},start+50000);
 const completed={id:encore.id,mode:'endless',perfect:0,good:50,nice:50,miss:0,extra:0,combo:0,score:2000,playedMs:30000};
 const award=p('finish',completed,start+81000);
 assert.equal(award.eligible,40);
 assert.equal(award.balance,290);
 assert.equal(p('finish',completed,start+83000).balance,290);
});

test('Plaza players can open the rhythm menu and packs without gaining owner access',async t=>{
 const {s,add,DB}=world(t),me=add('Owner',28),member=add('Member',15),starter=add('Starter',14),banned=add('Banned');
 const discord=player=>s.prepare('SELECT owner FROM game_profiles WHERE player_id=?').get(player.id).owner.slice(8);
 s.prepare('UPDATE game_profiles SET banned_at=1 WHERE player_id=?').run(banned.id);
 const base={DB,guestOnly:true,discordEnabled:true,adminDiscordId:admin,discordUser:discord(member),
  hammerPreview:'a'.repeat(64)+':'+'b'.repeat(64)};
 const get=(asset,env={},init={})=>worker.fetch(new Request(url+'/owner/'+asset,init),{...base,...env});
 const modules=['menu.js','menu.css','patterns.js','stage.js','audio.js','picker.js','training.js'].map(k=>'hammer-'+k);
 const packs=['set2','04','reel1','reel2','lounge','sleeve','extended'].map(k=>'hammer/'+k+'.bin');
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response(Uint8Array.of(2,3,4,5)));
 for(const asset of modules){
  const resp=await get(asset);
  assert.equal(resp.status,200,asset);
  assert.match(resp.headers.get('Cache-Control'),/no-store/);
  assert.match(resp.headers.get('Vary'),/Cookie/);
 }
 const media=await get('hammer/sleeve.bin',{},{headers:{Range:'bytes=1-2'}});
 assert.equal(media.status,206);assert.deepEqual([...new Uint8Array(await media.arrayBuffer())],[3,4]);
 assert.equal((await get('hammer/sleeve.bin',{discordUser:admin},{method:'HEAD'})).status,200);
 for(const env of [{discordUser:null},{discordUser:'1411111111111111111'},{discordEnabled:false},{hammerPreview:undefined},
                   {discordUser:discord(starter)},{discordUser:discord(banned)}]){
  for(const asset of [...modules,...packs]){
   const resp=await get(asset,env);
   assert.equal(resp.status,404,asset);
   assert.match(resp.headers.get('Cache-Control'),/no-store/);
  }
 }
 for(const asset of ['index.html','stockfish-18-lite-single.js','hammer-secret.js','hammer/book.bin','hammer/03.bin','hammer/glamour.bin'])
  assert.equal((await get(asset)).status,404,asset);
 for(const asset of [...modules,...packs])assert.equal((await get(asset,{},{method:'POST'})).status,404);
 assert.equal(mock.mock.callCount(),1);
 const request=new Request(url+'/api/game?view=plaza',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({op:'scores'})});
 const view=await (await worker.fetch(request,base)).json();
 assert.equal(view.hammerPreview,true);assert.equal(view.limit,1800);assert.equal(view.rhythmPlayer,member.id);
 for(const player of [member,me]){
  const ask=data=>plazaRequest(s,'discord:'+discord(player),data,start,'discord:'+admin,false);
  const view=ask({op:'scores',hammerPreview:true});
  assert.equal(view.hammerPreview,undefined);assert.equal(view.personalRecords,undefined);
  for(const mode of ['stage3a','stage3','stage4','stage4x'])for(const op of ['start','finish'])
   assert.throws(()=>ask({op,mode,hammerPreview:true}),/Invalid Plaza action/);
 }
});

test('every level clears at 70 percent and the first challenge reward starts at that same boundary',()=>{
 assert.equal(clearAccuracy,70);
 for(const rule of Object.values(levelRules))assert.equal(rule.pass,70);
 assert.equal(tierPayout(69.99),0);assert.equal(tierPayout(70),200);assert.equal(tierPayout(80),200);
 assert.equal(tierPayout(90),250);assert.equal(tierPayout(95),300);assert.equal(tierPayout(98),700);
});

import {missingLessons,markLesson,songCourse,practiceLoop} from '../web/owner/hammer-training.js';
test('Rhythm lessons play whole patterns, keep late cues aligned and loop short recordings',()=>{
 for(const [bpm,duration] of [[148,133.5],[150,68],[150,182],[164,123],[120,43.58]]){
  const dt=120/bpm,step={clip:duration-3};
  const {rounds,span,clip,loop}=practiceLoop(step,dt,duration);
  assert.ok(rounds>=3&&span>=23&&span<=26);
  assert.equal(span,rounds*8*dt);
  assert.ok(Math.abs(Math.round((step.clip-clip)/(8*dt))-(step.clip-clip)/(8*dt))<1e-7);
  assert.ok(clip>=0&&clip+span<=duration&&!loop);
 }
 assert.deepEqual(practiceLoop({clip:0},1,16.02),{rounds:3,span:24,clip:0,loop:true,loopEnd:16});
 assert.throws(()=>practiceLoop({clip:0},1,5),/too short/);
});
test('Hammer drills separate the beat grid, preserve mixed checks and include exactly 65 percent',()=>{
 const song={phase:.05,bpm:150,phrases:[
  {kind:0,beats:[8,9,10,11,12,13]},
  {kind:2,beats:[215.5,216,216.5,217.5,218.5,219.5]},
  {kind:0,beats:[154]},{kind:2,beats:[155.5]}
 ]};
 const drills=[{wood:0},{wood:2}];
 const [full,off,check]=songCourse('stage3a',song,drills,[]);
 assert.deepEqual(full.kinds,[0,0,0,0,0,0]);
 assert.deepEqual(off.kinds,[2,2,2,2,2]);
 assert.deepEqual(check.kinds,[0,2]);
 assert.equal(check.mixed,true);
 assert.equal(check.hammer,'Hit 1 on Pine, then 1 on Maple.');
 assert.deepEqual(full.groups[0][1],[0,.5,1,1.5,2,2.5]);
 assert.deepEqual(off.groups[0][1],[0,.5,1,1.5,2]);
 assert.equal(new Set([full.clip,off.clip,check.clip]).size,3);
 assert.deepEqual(songCourse('stage3a',song,drills,['plank0','plank2']),[check]);
 const atCut={good:13,perfect:13,nice:0,miss:7,extra:0};
 assert.equal(markLesson(atCut),65);
 assert.ok(markLesson({...atCut,extra:1})<65);
});

test('Song check describes the actual Amber groups and only calls out real wood changes',()=>{
 const track={phase:0,bpm:150,phrases:[{kind:8,beats:[304,304.5,305,306,306.5,307,308,308.5,309]}]};
 const check=()=>songCourse('stage3',track,[{wood:8}],missingLessons('stage3').slice(0,-1))[0];
 assert.equal(check().hammer,'Play 3 groups of 3 taps. Pause briefly between groups.');
 assert.ok(!check().mixed);
 track.phrases=[{kind:8,beats:[304,304.5,305]},{kind:0,beats:[306]},{kind:8,beats:[308,308.5,309]}];
 assert.equal(check().hammer,'Hit 3 on Amber, then 1 on Pine, then 3 on Amber.');
 track.phrases=[{kind:8,beats:[304,305,306,307,308,309]}];
 assert.equal(check().hammer,'Hit each nail as it reaches the line.');
});

test('private Hammer runs require the complete chart and only affect the owner’s personal records',t=>{
 const {s,add}=world(t),me=add('Owner',28),own='discord:'+admin;
 const request=(data,now=start)=>plazaRequest(s,own,data,now,own,true);
 const state=request({op:'scores'});
 assert.equal(state.hammerPreview,true);
 assert.deepEqual(state.previewBests,{});
 let at=start;
 for(const [mode,good,playedMs] of [['stage3a',255,133500],['stage3',395,133500],['stage4',181,68400],['stage4x',253,68400]]){
  assert.throws(()=>request({op:'start',mode,chartRevision:2},at),/tutorial/);
  const passed=request({op:'scores'}).hammerLearned;
  const keys=missingLessons(mode,passed);
  assert.ok(keys.includes(mode+'-final'));
  if(mode==='stage4')assert.deepEqual(keys,['stage4-final']);
  const sections=keys.map(key=>({key,perfect:13,good:13,nice:0,miss:7,extra:0}));
  const below=sections.map((m,i)=>i?m:{...m,extra:1});
  assert.throws(()=>request({op:'hammer-course',mode,sections:below}),/65%/);
  const record=request({op:'hammer-course',mode,sections});
  assert.deepEqual(missingLessons(mode,record.hammerLearned),[]);
  const {id}=request({op:'start',mode,chartRevision:2},at);
  const result={id,op:'finish',mode,playedMs,good,perfect:good,nice:0,combo:good,extra:0,miss:0,score:good*100};
  assert.throws(()=>request(result,at+1000),/Invalid result/);
  at+=playedMs;
  assert.throws(()=>request({...result,miss:1},at),/Run incomplete/);
  for(const d of [request(result,at),request(result,at+100)]){
   assert.equal(d.previewBests[mode],100);
   assert.deepEqual(d.previewRecords[mode],{score:good*100,combo:good,accuracy:100});
   assert.equal(d.personalRecords[mode],undefined);
   assert.equal(d.award,0);assert.equal(d.eligible,0);
   assert.equal(d.balance,state.balance);
   assert.deepEqual(d.quest,state.quest);
   assert.deepEqual(d.levelBests,state.levelBests);
  }
 }
 assert.equal(s.prepare('select count(*) n from game_rhythm_best where player=?').get(me.id).n,0);
});

for(const earned of [0,1500,1800]){
 test('owner challenge tiers pay once outside the cap with '+earned+' already earned',t=>{
  const {s,add}=world(t),player=add('Owner',28),own='discord:'+admin;
  const p=(op,input={},now=start)=>plazaRequest(s,own,{op,...input},now,own,true);
  assert.equal(p('effects').limit,1500);
  s.prepare('INSERT OR REPLACE INTO game_rhythm(player,account) VALUES(?,?)').run(player.id,
   JSON.stringify({earned,rewardDay:Math.floor(start/dayMs),balance:earned,receipts:[],paid:0}));
  assert.equal(submitRun(p,'fixed',start,66).award,0);
  const clear=submitRun(p,'fixed',start+61000,76);
  assert.equal(clear.award,200);assert.equal(clear.earned,earned);assert.equal(clear.limit,1500);
  assert.deepEqual(clear.personalRecords.fixed,{score:76*160-930,combo:76,accuracy:80});
  assert.equal(submitRun(p,'fixed',start+122000,76).award,0);
  const better=submitRun(p,'fixed',start+183000,86);
  assert.equal(better.award,50);assert.equal(better.paid,250);
  assert.equal(better.earned,earned);assert.equal(better.personalRecords.fixed.accuracy,90.5);
  const mode='hell',at=start+244000;
  const echo=t=>{
   const {id}=p('start',{mode,hellRevision},t);
   const payload={id,mode,perfect:61,good:61,miss:hellChart.length-61,extra:0,combo:61,score:61*160-930,playedMs:43580};
   const a=p('finish',payload,t+44000);
   assert.equal(p('finish',payload,t+44001).balance,a.balance);
   return a;
  };
  const first=echo(at);
  assert.equal(first.award,200);assert.equal(first.earned,earned);
  assert.equal(first.balance,earned+450);assert.equal(echo(at+45000).award,0);
  const later=p('scores',{},start+dayMs);
  assert.equal(later.earned,0);assert.equal(later.hellPaid,200);
  assert.equal(later.personalRecords.hell.combo,61);assert.equal(later.personalRecords.fixed.combo,86);
 });
}

test('client flags alone cannot activate the expanded rhythm rewards',t=>{
 const {s,add}=world(t),player=add('Member'),p=plazaPlayer(s,player);
 s.prepare('INSERT OR REPLACE INTO game_rhythm(player,account) VALUES(?,?)').run(player.id,
  JSON.stringify({earned:1800,rewardDay:Math.floor(start/dayMs),balance:1800,receipts:[],paid:0}));
 const result=submitRun(p,'fixed',start,76);
 assert.equal(result.award,0);assert.equal(result.eligible,200);
 assert.equal(result.earned,1800);assert.equal(result.balance,1800);assert.equal(result.paid,0);
 assert.equal(p('effects',{hammerPreview:true}).limit,1800);
 assert.equal(p('scores',{hammerPreview:true}).personalRecords,undefined);
});

test('Pine gives way to shorter subdivisions and the entire burst changes wood across a phrase seam',async()=>{
 const {splitRhythms,planksFor,materials}=await import('../web/owner/hammer-patterns.js');
 const raw=[
  {kind:0,beats:[8,9,10,10.5,11,12,13,14,15.5,15.75]},
  {kind:0,beats:[16,16.25,17.5,19,20]},
  {kind:9,beats:[21,22,22.5,23,24,24.25,24.5,25.5,27]}
 ];
 const runs=splitRhythms(raw);
 assert.deepEqual(runs.flatMap(r=>r.beats),raw.flatMap(r=>r.beats));
 assert.deepEqual(splitRhythms(runs),runs);
 const kind=name=>runs.filter(r=>materials[r.kind].name===name).flatMap(r=>r.beats);
 assert.deepEqual(kind('Pine'),[8,9,12,13,14,19,20,21,27]);
 assert.deepEqual(kind('Cedar'),[10,10.5,11,22,22.5,23]);
 assert.deepEqual(kind('Rose'),[15.5,15.75,16,16.25,24,24.25,24.5]);
 assert.deepEqual(kind('Maple'),[17.5,25.5]);
 const events=runs.flatMap(r=>r.beats.map(b=>({t:b*.4,wood:r.kind})));
 const strips=planksFor(events);
 for(const n of events){
  const under=strips.filter(b=>b.from<n.t&&n.t<b.to);
  assert.deepEqual(under.map(b=>b.wood),[n.wood]);
 }
});

test('each Hammer rhythm has its own wood, a playable lesson and a seamless strip',async()=>{
 const {materials,hammerLessons,planksFor,challengeWood,rhythmKinds}=await import('../web/owner/hammer-patterns.js');
 assert.equal(new Set(materials.map(w=>w.tint)).size,materials.length);
 assert.equal(materials[4].beat,'Swing');
 assert.equal(materials[4].tint,'#13ec58');
 const timeline=hellChart.map(t=>({t,wood:challengeWood('hell',t)}));
 for(const [i,n] of timeline.entries()){
  if(n.t-timeline[i-1]?.t<.15){
   assert.equal(materials[n.wood].beat,'Burst');
   assert.equal(timeline[i-1].wood,n.wood);
  }
 }
 const planks=planksFor(timeline);
 assert.ok(planks.every((b,i)=>i===0||b.from>planks[i-1].to));
 for(const n of timeline){
  assert.ok(materials[n.wood]);
  assert.equal(planks.filter(b=>b.from<n.t&&b.to>n.t&&n.wood===b.wood).length,1);
 }
 for(const mode of ['fixed','hell','endless','stage4x']){
  const track=mode==='stage4x'?{phrases:[{kind:0},{kind:8},{kind:9}]}:null;
  const steps=hammerLessons(mode,track);
  assert.equal(steps[0].wood,0);
  assert.deepEqual(new Set(steps.map(s=>s.wood)),new Set(rhythmKinds(mode,track)));
  for(const lesson of steps){
   const times=lesson.groups.flatMap(([at,hits])=>hits.map(t=>t+at));
   assert.ok(lesson.hammer&&times.length&&times[0]>=2&&times.at(-1)<=7);
   assert.ok(times.slice(1).every((t,i)=>t>times[i]));
  }
 }
});

test('Hammer art cues and focus depend only on the song beat', async()=>{
 const {cues,focusState}=await import('../web/owner/hammer-stage.js');
 assert.ok(cues[1].length>=10);
 assert.equal(cues[2].length,11);
 for(const slot of [1,2]){
  assert.equal(cues[slot][0],0);
  assert.ok(cues[slot].every((beat,i,a)=>i===0||beat>a[i-1]));
  for(const quiet of [false,true]){
   const transitions=[];
   let before=false;
   for(let beat=0;beat<326;beat+=.125){
    const f=focusState(slot,beat,quiet);
    if(quiet||slot===1)assert.equal(f.zoom,1);
    if(f.close!==before)transitions.push(beat);
    before=f.close;
   }
   assert.deepEqual(transitions,slot===2?[224,240,304,316]:[]);
  }
 }
});

test('lighter Glamour route keeps the original onsets and omits rapid hits',async()=>{
 const {glamourIntro}=await import('../web/owner/hammer-menu.js');
 const base={mode:'stage3',mix:'Insane',phrases:[{beats:[8,8.5,9,10.5,11,12.5]}]};
 const song=glamourIntro(base);
 assert.deepEqual(song.phrases[0].beats,[8,9,10.5,12.5]);
 assert.equal(song.mode,'stage3a');
 assert.equal(base.phrases[0].beats.length,6);
});

test('points are the best recorded run per player and difficulty, independent of the best accuracy',t=>{
 const {s,add}=world(t),own='discord:'+admin;
 add('Owner');
 const player=add('Member'),user=s.prepare('SELECT owner FROM game_profiles WHERE player_id=?').get(player.id).owner;
 const p=(op,input={},at=start)=>plazaRequest(s,user,{op,...input},at,own,true);
 const board=(mode,difficulty)=>p('rhythm-points',{mode,difficulty});
 const legacy={paid:0,balance:0,receipts:[],levelBests:{normal:100}};
 s.prepare('INSERT INTO game_rhythm VALUES(?,?)').run(player.id,JSON.stringify(legacy));
 assert.equal(p('scores').levelBests.normal,100);assert.equal(board('tidal','normal').total,0);
 assert.equal(submitRun(p,'fixed',start,66).award,0);
 const first=submitRun(p,'fixed',start+61000,67);
 assert.equal(first.award,200);assert.equal(first.earned,0);assert.equal(first.limit,1800);
 assert.equal(first.personalRecords.fixed.accuracy,70.5);
 assert.equal(submitRun(p,'fixed',start+122000,68).award,0);
 assert.equal(board('fixed').rows[0].score,68*160-930);
 let at=start+200000;
 function run(difficulty,miss){
  const mode='tidal',n=tidalChart(difficulty).length,good=n-miss;
  const {id}=p('start',{mode,difficulty,waveRevision},at);
  at+=182000;
  const result={id,mode,difficulty:'easy',playedMs:181660,perfect:good,good,miss,extra:0,combo:good,score:good*160-930};
  const done=p('finish',result,at);
  assert.equal(p('finish',result,at+100).balance,done.balance);
  return done;
 }
 const normal=run('normal',1);run('normal',5);const hard=run('hard',0);
 assert.equal(normal.personalRecords.normal.accuracy,100);
 assert.equal(board('tidal','normal').rows[0].score,normal.personalRecords.normal.score);
 assert.ok(board('tidal','normal').rows[0].accuracy<100);
 assert.equal(board('tidal','hard').rows[0].score,hard.personalRecords.hard.score);
 assert.equal(board('tidal','hard').rows[0].accuracy,100);
 assert.equal(board('tidal','easy').total,0);
 const mode='stage4',good=181;
 p('enter',{seat:crypto.randomUUID()},at);
 assert.throws(()=>p('start',{mode,chartRevision:2},at),/tutorial/);
 const sections=missingLessons(mode,[]).map(key=>({key,perfect:13,good:13,nice:0,miss:7,extra:0}));
 p('hammer-course',{mode,sections},at);
 assert.throws(()=>p('start',{mode},at));
 const {id}=p('start',{mode,chartRevision:2},at);
 const result={id,mode,playedMs:68400,perfect:good,good,miss:0,extra:0,combo:good,score:good*160-930};
 const finish=p('finish',result,at+68500);
 assert.equal(finish.award,0);assert.ok(finish.quest.played);assert.equal(finish.previewRecords[mode].accuracy,100);
 assert.equal(board(mode).rows[0].score,result.score);assert.equal(board('stage4x').total,0);
});

test('points boards page ties consistently and omit the owner, banned and hidden players',t=>{
 const {s,add}=world(t),own='discord:'+admin;
 const query=(mode,opts={})=>plazaRequest(s,own,{op:'rhythm-points',mode,...opts},start,own,true);
 const insert=(player,score,accuracy=96)=>s.prepare('INSERT INTO game_rhythm_best VALUES(?,?,?,?,?,?,?)')
  .run(player.id,'fixed',score,90,80,accuracy,start);
 insert(add('Owner'),15000);
 const disabled=add('Hidden');insert(disabled,14700);
 s.prepare('UPDATE game_profiles SET leaderboard_excluded=1 WHERE player_id=?').run(disabled.id);
 const banned=add('Banned');insert(banned,14800);
 s.prepare('UPDATE game_profiles SET banned_at=? WHERE player_id=?').run(start-100,banned.id);
 const legacy=add('Legacy');insert(legacy,14900);
 s.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.legacyTransfer',1) WHERE player_id=?").run(legacy.id);
 insert(add('First'),13300,91);insert(add('Other'),13300,93);
 for(let i=0;i<25;i++)insert(add('Row'+i),12000-i);
 assert.throws(()=>plazaRequest(s,own,{op:'rhythm-points',mode:'fixed'},start,own,false),/Invalid/);
 assert.throws(()=>query('tidal',{difficulty:'x'}));assert.throws(()=>query('punch',{offset:-1}));
 assert.throws(()=>query('tidal:hard'));assert.throws(()=>query('unknown'));
 const a=query('fixed'),b=query('fixed',{offset:25});
 assert.equal(a.total,27);assert.equal(a.rows.length,25);assert.equal(b.rows.length,2);
 assert.deepEqual(a.rows.slice(0,3).map(v=>v.place),[1,1,3]);
 assert.deepEqual(a.rows.slice(0,3).map(v=>v.accuracy),[93,91,96]);
 assert.equal(new Set([...a.rows,...b.rows].map(v=>v.id)).size,27);
 assert.equal(query('stage4').total,0);assert.equal(query('punch').total,0);
});
