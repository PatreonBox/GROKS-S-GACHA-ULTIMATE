import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openGameDatabase} from '../server/sqlite.mjs';
import {pvpArena} from '../server/pvp-arena.mjs';
import {createCardPool,cardCategories} from '../web/pack-engine.js';
import {statsFor} from '../web/battle-engine.js';
import {arenaBuild,newDuel,applyMove,duelPreview,duelMoves,duelStatsVersion,legalMove} from '../web/pvp-rules.js';
import {maxPracticeProgress} from '../web/pvp-practice.js';
import {ashEdge,burnStart,burnEnd,defeatFrames} from '../web/card-motion.js';
import {plazaRequest} from '../server/plaza.mjs';
import {createMenu} from '../web/owner/hammer-menu.js';
import {levelRules} from '../web/plaza/rhythm/levels.js';

const pool=createCardPool(async path=>JSON.parse(readFileSync(new URL('../web'+path,import.meta.url))));
const rows=(await Promise.all(cardCategories.map(pool))).flat(),byId=new Map(rows.map(row=>[row[0],row]));
function fixture(t){
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const players=['a','b','c','d'].map(player_id=>{
  sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,0)').run(player_id,'guest:'+player_id,JSON.stringify({playerXp:1e9}));
  return sqlite.prepare('SELECT * FROM game_profiles WHERE player_id=?').get(player_id);
 });
 const request=(i,action,props={})=>pvpArena(DB,players[i],{action,...props},{inventory:async()=>[],getPool:pool});
 return {sqlite,request};
}
test('private 2v2, seat authorization, charge, rematch and all four dismissals',async t=>{
 const {sqlite,request}=fixture(t);
 const {room:{code}}=await request(0,'room-create',{size:4});
 await request(2,'room-enter',{team:0,code});
 await assert.rejects(request(3,'room-enter',{team:0,code}));
 await request(1,'room-enter',{code});
 await request(3,'room-enter',{code});
 for(let round=0,token=code;round<2;round++){
  for(let i=0;i<4;i++)await request(i,'room-ready',{code:token,ready:true});
  let {match:m}=await request(0,'status');
  assert.ok(m.team&&m.friendly);
  assert.equal(m.sides[1].cards.length,4);
  for(let k=0;k<4;k++){
   const n=m.turn+2*(m.sides[m.turn].cursor%2);
   const body={match:m.id,revision:m.revision,move:{kind:'guard'}};
   await assert.rejects(request(n^2,'move',body));
   m=(await request(n,'move',body)).match;
   await assert.rejects(request(n,'move',body));
  }
  await request(3,'forfeit',{match:m.id,revision:m.revision});
  for(let i=0;i<4;i++){
   const reply=await request(i,round?'dismiss':'rematch',{match:m.id});
   if(!round)token=reply.room.code;
   assert.equal(reply.stats.placements,0);
  }
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM game_pvp_matches').get().n,0);
 }
});
for(const clan of [true,false])test('settlement with same clan = '+clan,async t=>{
 const {sqlite,request}=fixture(t);
 if(clan){
  sqlite.exec("INSERT INTO game_clans(id,name,owner,settings,created_at) VALUES('c','Clan','a','{}',0)");
  sqlite.exec("INSERT INTO game_clan_members VALUES('a','c','owner',0),('b','c','member',0)");
 }
 await request(0,'join');
 const {match}=await request(1,'join');
 assert.equal(!!match.sameClan,clan);
 const result=await request(1,'forfeit',{match:match.id,revision:0});
 assert.equal(result.stats.losses,clan?0:1);
 assert.equal((await request(0,'status')).stats.placements,clan?0:1);
});
const team=()=>({cards:[126242564,142896409,109780665,86407629].map(id=>{
 const r=byId.get(id);return arenaBuild(r,maxPracticeProgress(r));
})});
test('Flamewall, Green Bullet, Nullscapes, previews and legacy isolation',()=>{
 const m=newDuel([team(),team()],0);
 m.sides[0].energy=4;
 const preview=duelPreview(m,0,'ultimate',2);
 assert.equal(preview.count,4);
 applyMove(m,{kind:'ultimate',target:2});
 assert.equal(m.lastAction.amount,preview.damage);
 assert.ok(m.sides[1].cards.every(c=>c.hp===0||c.weakened&&c.hp<c.maxHp));
 const d=newDuel([team(),team()],0);
 d.sides[0].cursor=1;
 const strike=duelPreview(d,0,'strike',2);
 applyMove(d,{kind:'strike',target:2});
 const n=d.sides[1].cards[2];
 assert.ok(strike.damage>0);
 assert.equal(n.maxHp-n.hp,strike.damage);
 const z=newDuel([team(),team()],0);
 z.sides[1].cards.forEach(c=>c.shield=2000);
 z.sides[0].cursor=2;z.sides[0].energy=4;
 applyMove(z,{kind:'ultimate',target:1});
 assert.ok(z.sides[1].cards.every(c=>!c.shield));
 assert.equal(z.sides[1].cards.filter(c=>c.hp<c.maxHp).length,1);
 assert.equal(duelPreview({...z,statsVersion:4},1,'strike',1),null);
});
test('all catalogue moves resolve on standing squads',()=>{
 const base=team();
 for(const row of rows){
  const training=maxPracticeProgress(row),card=arenaBuild(row,training),stats=statsFor(row,training);
  assert.deepEqual([card.maxHp,card.hp,card.attack],[stats.maxHp,stats.maxHp,stats.attack],card.name);
  for(const skill of duelMoves(card,duelStatsVersion)){
   const d=newDuel(structuredClone([base,teamTemplate]),0);
   d.sides[0].cards[0]={...card};d.sides[0].energy=4;
   const move={kind:skill.id,target:1};
   assert.ok(legalMove(d,move),card.name+' '+skill.id);
   applyMove(d,move,false);
   for(const c of d.sides.flatMap(s=>s.cards))assert.ok(c.shield>=0&&c.hp>=0&&c.hp<=c.maxHp,card.name);
  }
 }
});
const teamTemplate=team();

import {timingLog,practiceRange,inputTime,reportMarkup} from '../web/plaza/rhythm/feedback.js';
import {timingGrade} from '../web/plaza/rhythm/levels.js';
import {homeDisplay,visitDelay} from '../web/home-collection.js';
import {palette,levelPalette} from '../web/arena-palettes.js';
import {castPalette} from '../web/arena-choreography.js';
test('35 visual families resolve with level overrides',()=>{
 assert.equal(Object.keys(palette).length,35);
 assert.equal(Object.keys(levelPalette).length,126);
 for(const [sourceCard,kind] of Object.entries(levelPalette)){
  assert.ok(byId.has(+sourceCard));
  assert.equal(castPalette({sourceCard}).kind,kind);
  assert.ok(palette[kind]?.dust.length);
 }
});
test('timing windows, median, hold reports, device clamps and both event clocks',()=>{
 assert.deepEqual([.079,.080,-.110,.135].map(timingGrade),['Perfect','Good','Nice','Miss']);
 const log=timingLog();
 for(let i=0;i<14;i++)log.record(i/2,.035);
 log.record(11,0,{hold:true,miss:true,release:true});
 log.record(12,-.03,{hold:true});
 const stats=log.summary(150);
 assert.equal(stats.suggested,160);assert.equal(stats.weakest.index,1);
 assert.equal(stats.holds,2);assert.equal(stats.releases,1);
 assert.equal(stats.late,14);assert.equal(stats.early,1);
 assert.ok(reportMarkup(log,0,true,n=>n).includes('focus-loop'));
 assert.ok(!reportMarkup(log,0,false,n=>n).includes('focus-loop'));
 const span=practiceRange([{t:6},{t:10,hold:1.3},{t:14},{t:20}],1,30);
 assert.equal(span.targets,2);assert.ok(span.start<8.7);assert.ok(span.end>14&&span.end<20);
 for(const shift of [0,1800000000000])assert.equal(inputTime(4,shift+900,1000,shift,.105),3.9);
 assert.equal(inputTime(4,700,1000,0,.105),3.895);
 assert.equal(timingLog().summary(0).suggested,0);
});
test('house collection verifies ownership, greeting cooldown, purchases and lifetime Stars',()=>{
 const k={houses:[{id:'one'},{id:'two'}],stars:7.2,mana:200,earnedStars:90};
 const run=(op,time=100,extra={})=>homeDisplay({kingdom:k},[{id:42,copies:1,row:[42,'Example']}],{op,houseId:'one',id:42,...extra},time);
 assert.throws(()=>run('place',0,{id:43}));run('place');
 assert.equal(run('hello').level,1);assert.throws(()=>run('hello',150));
 run('hello',100+visitDelay);assert.equal(run('hello',100+2*visitDelay).level,2);
 for(const frame of ['solar','aurora','solar'])run('frame',100,{frame});
 assert.equal(k.mana,20);assert.equal(k.stars,1.2);assert.equal(k.earnedStars,90);
 run('place',100,{houseId:'two'});
 assert.equal(k.houses[1].display.visits,3);assert.ok(!k.houses[0].display);
});
test('solo room expiration, cancel ready, refuse stale code and start again',async t=>{
 const {sqlite,request}=fixture(t);
 const {room}=await request(0,'room-create',{size:2});
 const {code}=room;
 await request(0,'room-ready',{code,ready:true});
 await request(0,'room-ready',{code,ready:false});
 await request(1,'room-enter',{code});
 await assert.rejects(request(2,'room-enter',{code}));
 assert.equal((await request(1,'room-ready',{code,ready:true})).status,'room');
 assert.equal((await request(0,'room-ready',{code,ready:true})).status,'battle');
 const room2=(await request(2,'room-create',{size:2})).room;
 sqlite.prepare('UPDATE game_pvp_rooms SET seen=0').run();
 await assert.rejects(request(3,'room-enter',{code:room2.code}));
 assert.equal((await request(2,'status')).status,'idle');
});
import {createRequire} from 'node:module';
import {prepareChoreography,paintChoreography} from '../web/arena-choreography.js';
test('all effect families draw from the production WebP at windup, contact and fade',async t=>{
 const {loadImage,createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
 const texture=await loadImage(readFileSync(new URL('../web/interface-art/arena/arena-v131.webp',import.meta.url)));
 assert.equal(texture.width,14*72);
 assert.equal(texture.height,12*72);
 const prev=globalThis.Image;
 Object.defineProperty(texture,'src',{set(){}});
 globalThis.Image=class {constructor(){return texture}};
 t.after(()=>{if(prev)globalThis.Image=prev;else delete globalThis.Image});
 prepareChoreography();
 const ctx=createCanvas(420,260).getContext('2d');
 const a={x:55,y:165},b={x:285,y:135},targets=[{x:227,y:65},{x:332,y:65},{x:382,y:141}];
 for(const art of Object.keys(palette)){
  const look=castPalette({art,sourceCard:987654321,ultimate:true});
  assert.equal(look.kind,art);assert.match(look.flash,/^#[0-9a-f]{6}$/);
  ctx.clearRect(0,0,420,260);
  for(const u of [.12,.38,.51,.59,.62,.75,.96]){
   paintChoreography(ctx,()=>{},{a,b,targets,look,at:.6,size:72,angle:-.13,large:true},u);
   assert.equal(ctx.globalAlpha,1);
  }
  assert.ok(ctx.getImageData(0,0,420,260).data.some(v=>v),art);
 }
});

test('GRIEF mirrors the target default skill and never copies another mirror',()=>{
 const m=newDuel([team(),team()],0),r=byId.get(149992717);
 const grief=arenaBuild(r,maxPracticeProgress(r));
 m.sides[0].cards[0]=grief;m.sides[0].energy=4;
 m.sides[1].cards.forEach(c=>c.shield=1000);
 const mirror=structuredClone(m);
 mirror.sides[1].cards[2]={...grief};
 const move={kind:'ultimate',target:2};
 applyMove(m,move);
 assert.equal(m.lastAction.copiedId,109780665);
 assert.equal(m.sides[1].cards.filter(c=>c.shield>0).length,0);
 applyMove(mirror,move);
 assert.equal(mirror.lastAction.copiedId,undefined);
 assert.equal(mirror.sides[1].cards.filter(c=>c.marked).length,3);
});

import {arenaLoadout} from '../web/arena-loadout.js';
import {routines} from '../web/arena-defaults.js';
import {arenaSoundFor} from '../web/arena-sounds.js';
import * as clips from '../web/gd-arena-clips.js';
import {propSprite,ultimateSprite,arenaSprite,signatureSprite,motifSprite} from '../web/arena-sprites.js';
import {makeBattle,battleLoadout} from '../web/battle-engine.js';
import {combatEffects} from '../web/combat-fx.js';

test('default moves have distinct tactics and consistent catalog, campaign, duel and replay keys',()=>{
 const used=new Set(),tactics=new Set(),paths=new Set(),contacts=new Set();
 const valid=tile=>tile==='prism'||propSprite(tile)||motifSprite(tile)||ultimateSprite(tile)||signatureSprite(tile)||arenaSprite(tile)!==arenaSprite('prism');
 const cues=Object.assign({},...Object.values(clips));
 for(const row of rows){
  const loadout=arenaLoadout(row);
  const routine=loadout[0].kit.routine;
  if(!routine)continue;
  const training=maxPracticeProgress(row),card=arenaBuild(row,training),stats=statsFor(row,training);
  assert.deepEqual([card.maxHp,card.hp,card.attack],[stats.maxHp,stats.maxHp,stats.attack],card.name);
  const deck=duelMoves(card,duelStatsVersion);
  assert.equal(deck.length,loadout.length);
  for(const [i,move] of deck.entries()){
   assert.equal(move.kit.routine,routine,row[1]);
   assert.equal(move.name,loadout[i].kit[i?'signatureName':'basicName']);
   assert.doesNotMatch(move.rule?.detail||'',/undefined|NaN/);
  }
  if(used.has(routine))continue;
  used.add(routine);
  const r=routines.get(routine);
  paths.add(r.path);contacts.add(r.contact);
  tactics.add(JSON.stringify([r.school,...r.sig.map(([k,a,,c])=>[k,a,c])]));
  assert.equal(new Set([r.head,r.skill,r.finish]).size,3,routine);
  for(const sprite of [r.head,r.skill,r.finish])assert.ok(valid(sprite),sprite);
  for(const i of [0,1,2]){
   const sound=arenaSoundFor({routine,signature:i>0,ultimate:i===2});
   for(const cue of Object.values(sound))if(cue)assert.ok(cues[cue],routine+' '+cue);
  }
  const before=makeBattle([row],rows.slice(0,4),10,()=>.5);
  assert.equal(battleLoadout(before,before.allies[0])[0].kit.routine,routine);
  before.movesVersion=1;
  assert.equal(battleLoadout(before,before.allies[0])[0].kit.routine,undefined);
  assert.equal(duelMoves(card,5)[0].kit.routine,undefined);
  for(const {id:kind} of deck){
   const match=newDuel([team(),team()],0);
   match.sides[0].cards[0]={...card};match.sides[0].energy=4;
   applyMove(match,{kind,target:1});
   assert.equal(JSON.parse(JSON.stringify(match.actions[0])).routine,routine);
  }
 }
 assert.equal(routines.size,64);
 assert.equal(used.size,routines.size);
 assert.equal(tactics.size,used.size);
 assert.ok(paths.size>=25&&contacts.size>=22);
 for(const [id,key] of [[28255647,'gate'],[31280642,'pad'],[30468868,'dash'],[30229126,'cube'],[126242564,undefined]]){
  assert.equal(arenaLoadout(byId.get(id))[0].kit.routine,key);
 }
 assert.equal(propSprite('darkSpire'),undefined);
 assert.equal(ultimateSprite('blackDisk'),undefined);
});

test('the arena renderer uses one compact cast for all default paths on narrow and wide boards',async t=>{
 const {loadImage,createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
 const images={};
 for(const key of ['arena-v131','gd-combat','gd-move-motifs','gd-ultimates','gd-arena-props','gd-signatures']){
  const src='/interface-art/arena/'+key+'.webp';
  const img=await loadImage(readFileSync(new URL('../web'+src,import.meta.url)));
  images[src]=img;
 }
 let frame,canvas;
 const mock={
  // Resolve the same sprite URLs used in the browser, with real canvas images.
  Image:class {
   set src(url){this.url=url;if(images[url])this.onload?.()}
   get naturalWidth(){return images[this.url]?.width||0}
  },
  document:{createElement(){const c=createCanvas(68,68);c.setAttribute=c.remove=()=>{};return c}},
  ResizeObserver:class {observe(){} disconnect(){}},devicePixelRatio:1,
  requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null}
 };
 for(const [key,val] of Object.entries(mock)){
  const old=globalThis[key];
  t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old});
  globalThis[key]=val;
 }
 // Keep the particle sheet a native image even when running this test alone.
 const {choreographySheet}=await import('../web/arena-choreography.js');
 if(!choreographySheet()){
  const Loader=globalThis.Image,atlas=images['/interface-art/arena/arena-v131.webp'];
  Object.defineProperty(atlas,'src',{set(){}});
  globalThis.Image=class {constructor(){return atlas}};
  prepareChoreography();
  globalThis.Image=Loader;
 }
 for(const width of [360,1050]){
  const height=500;
  const field={clientWidth:width,getBoundingClientRect:()=>({width,height}),append(el){canvas=el}};
  const fx=combatEffects(field),ctx=canvas.getContext('2d');
  const original=ctx.drawImage.bind(ctx);
  let count=0,largest=0;
  ctx.drawImage=(img,...args)=>{
   const source=img.url;
   if(source){
    if(source.endsWith('gd-arena-props.webp'))assert.ok(args[0]!==800||args[1]!==160);
    if(source.endsWith('gd-ultimates.webp'))assert.ok(args[0]!==512||args[1]!==128);
    largest=Math.max(largest,args.at(-2));count++;
   }
   original(images[source]||img,...args);
  };
  const a={x:width*.27,y:382},b={x:width*.57,y:88},targets=[{x:width*.83,y:85}];
  for(const [key,r] of routines)for(const slot of ['strike','signature','ultimate']){
   const event={routine:key,signature:slot!=='strike',ultimate:slot==='ultimate',art:r.art,amount:1};
   const start=performance.now(),ms=1000;
   count=0;largest=0;
   fx.charge(a,event,width/5,100);
   if(event.signature)fx.cast(a,b,event,{duration:ms,at:.62},width/5,targets);
   else fx.launch(a,b,event,ms);
   for(const phase of [.08,.29,.51,.65,.75,.92]){
    frame(start+ms*phase);
    assert.equal(ctx.globalAlpha,1);
    if(phase===.65)fx.impact(b,event,width/5,a,6000);
   }
   assert.ok(count>0&&largest<=54,key+' '+slot+' '+largest);
   const last=frame;
   frame=null;
   last(start+ms+100);
   assert.equal(frame,null,'no duplicate animation after '+key);
  }
  const started=performance.now(),w=width/5;
  fx.impact({x:width/2,y:height/2},{kind:'knockout',defeat:'ashes',screenWidth:w,screenHeight:w*1.4,duration:980,index:0},w);
  frame(started+560);
  const pixels=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const ink=pixels();
  assert.ok(ink.some((v,i)=>i%4===3&&v>180&&ink[i-3]<20&&ink[i-2]<20&&ink[i-1]<20),'dark ash');
  assert.ok(ink.some((v,i)=>i%4===3&&v>120&&ink[i-3]>200&&ink[i-1]<120),'burn front');
  const last=frame;
  frame=null;
  last(started+1100);
  assert.equal(frame,null);
  assert.ok(!pixels().some(v=>v),'no residue');
  fx.stop();
 }
});

test('card darkens before the burn travels through the whole face',()=>{
 const frames=defeatFrames({x:2,y:3,twist:1,force:1},'ashes','none','none');
 const black=frames.find(f=>f.offset===burnStart);
 assert.equal(black.opacity,1);
 assert.match(black.filter,/brightness\(\.044\)/);
 for(let i=0;i<=16;i++){
  assert.ok(ashEdge(i/16,burnStart)<0);
  assert.ok(ashEdge(i/16,burnEnd)>1);
 }
 assert.equal(frames.at(-1).opacity,0);
});

test('both challenge screens offer Play directly and Endless keeps its tutorial',()=>{
 const screen=mode=>createMenu({mode,levelRules,bonus:{},boarded:true,personal:{},levelBests:{},highs:{},
  titles:{fixed:'Supermarket Boarding',hell:'Rhythm Hell'},badge:String,fmt:String,title:String,durationText:String,
  action:(key,label)=>'<button data-act="'+key+'">'+label+'</button>'}).hammerLobby('Listen for the beat',false);
 for(const mode of ['fixed','hell']){
  const html=screen(mode);
  assert.match(html,/data-act="play">Play/);
  assert.doesNotMatch(html,/data-act="practice"|tutorial/i);
 }
 assert.match(screen('endless'),/data-act="practice">Tutorial/);
});

test('rhythm skips persist per player and track without granting a pass or challenge unlock',t=>{
 const {sqlite}=fixture(t);
 const ask=(op,mode,preview=true,player='a')=>plazaRequest(sqlite,'guest:'+player,{op,mode,chartRevision:2},Date.now(),'other',preview);
 const before=ask('scores');
 assert.throws(()=>ask('start','stage4'),/tutorial/);
 assert.ok(ask('start','fixed').id);
 for(const key of ['hell','fixed','unknown',null])assert.throws(()=>ask('skip-tutorial',key));
 assert.throws(()=>ask('skip-tutorial','stage4',false));
 for(let i=0;i<2;i++)assert.deepEqual(ask('skip-tutorial','stage4').skippedTutorials,['stage4']);
 for(const key of ['tidal','endless','punch'])ask('skip-tutorial',key,false);
 const after=ask('scores');
 assert.deepEqual(after.skippedTutorials,['stage4','tidal','endless','punch']);
 for(const k of ['hammerLearned','balance','earned','boarded','personalRecords','previewRecords','paid'])assert.deepEqual(after[k],before[k]);
 assert.ok(ask('start','stage4').id);
 assert.throws(()=>ask('start','stage4',true,'b'),/tutorial/);
 assert.throws(()=>ask('start','stage4x'),/tutorial/);
 assert.throws(()=>ask('start','hell'),/Boarding/);
});
