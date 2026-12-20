import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import net from 'node:net';
import {request as httpRequest} from 'node:http';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {createDiscordAuth,officialGuildId} from '../server/discord.mjs';
import {createRoleLookup} from '../server/discord-roles.mjs';
import {profileRoles} from '../web/profile-roles.js';
import {privateTesters} from '../server/private-testers.mjs';
import {audioPercent,musicVolume,onAudioLevels,setAudioPercent} from '../web/audio-levels.js';
import {createBugReports} from '../server/bug-reports.mjs';
import {openGameDatabase} from '../server/sqlite.mjs';
import {deliverThanksGifts,playerNotifications} from '../server/game-notifications.mjs';
import {cardCategories,coinPackCards,createCardPool,packs} from '../web/pack-engine.js';
import {ico} from '../web/icons.js';
import {cardFace,packArt} from '../web/pack-model.js';
import {bindPackTear} from '../web/pack-tear.js';
import {coinPackAsset,coinPackPoster} from '../web/coin-pack-tiers.js';
import {cardBackMark} from '../web/card-print.js';
import {packCards} from '../web/pack-hand.js';
import {cardRarities} from '../web/card-rarity.js';
import {impossibleCover} from '../web/impossible-cards.js';
import {thumbnailSources} from '../web/demon-back.js';
import {api as levelApi} from '../server/api.mjs';
import {cubeCatalog,cubeSilhouetteUrl,equippedCube} from '../web/cube-catalog.js';
import {mysteryCubeIcon} from '../web/cube-appearance.js';
import {newWallet} from '../web/game-rules.js';
import {campaignStages} from '../web/campaign.js';
import {playerXpAtLevel} from '../web/player-progression.js';
import {arenaLoadout,arenaMoveSummary} from '../web/arena-loadout.js';
import {tradeCardHTML} from '../web/trade-card-view.js';
import {tradeBalance,tradeSearchTerm} from '../web/trade-rules.js';
import {readRoute} from '../web/demon-tiers.js';
import {chestDropMotion,chestFormation,chestKeyMotion,chestTimeline,chestTrapdoorMotion,protectedChestRarity} from '../web/chest-motion.js';
import {chestOpeningSound,createPackSound,gachaResultSound} from '../web/pack-sound.js';
import {playCardTurn} from '../web/card-combat.js';
import {beforeReward,commandReward} from '../server/reward-cues.mjs';
import {remixMusic,remixTracks,remixTrackSource} from '../web/remix-media.js';
import {newTidalWave,sampleTidalFlight,stepTidalWave,tidalInput,tidalHeight,tidalLength,tidalLengthFor,tidalOutroTick,tidalFlightEdge,tidalPortals,tidalScrollSpeed,tidalShoreY,tidalStart,tidalStep,tidalVideoVersion,tidalWaveCeiling,tidalWaveFloor} from '../web/tidal-video-rules.js';
import {createTidalRunClock,recordTidalHold,tidalFlightHistory} from '../web/tidal-video-runner.js';
import {deployedCopyPrint} from '../web/card-serials.js';
import {remixStep,makeCourse,createEndlessCourse,newAttempt,advanceRunner,runnerWaveVelocity} from '../web/remix-physics.js';
import {findRemix,remixCatalog} from '../web/remixes.js';
import {replayTidalVideo,replayRemix,runnerInput} from '../web/game-replay.js';
import {drawWave,drawWaveTrail,keepWavePoint,waveVerticalOffsets} from '../web/remix-wave.js';
import {bindRunnerControls} from '../web/remix-controls.js';
import {arcadeClearDuration,arcadeDeathDuration,arcadeExitPose,drawArcadeDeath} from '../web/arcade-effects.js';
import {drawArcadeShip,shipTrailPoint} from '../web/arcade-ship.js';
import {breakwaterCourse,breakwaterRadius,breakwaterSawY,stepBreakwaterWave,sweepBreakwaterPolygon} from '../web/breakwater-course.js';
import worker from '../dist/server/index.js';

const publicOrigin='https://gd-fixture.up.railway.app';

test('a pack keeps both cuts and animates the seal using the grip and pull',t=>{
 let paint;
 const oldRequest=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
 globalThis.requestAnimationFrame=callback=>{paint=callback;return 1};
 globalThis.cancelAnimationFrame=()=>{paint=null};
 t.after(()=>{
  if(oldRequest)globalThis.requestAnimationFrame=oldRequest;else delete globalThis.requestAnimationFrame;
  if(oldCancel)globalThis.cancelAnimationFrame=oldCancel;else delete globalThis.cancelAnimationFrame;
 });
 for(const direction of [1,-1]){
  for(const quickOpen of [false,true]){
   const button=new EventTarget(),progress=[],cuts=[];
   let captured=false,starts=0,opens=0,pauses=0;
   Object.assign(button,{classList:{add(){}},setAttribute(){},
    getBoundingClientRect:()=>({width:100}),setPointerCapture(){captured=true},
    releasePointerCapture(){captured=false},hasPointerCapture:()=>captured});
   const dispose=bindPackTear(button,{reduced:()=>true,onStart:()=>starts++,onOpen:()=>opens++,onPause:()=>pauses++,
    onCut:(total,_position,automatic=false)=>cuts.push([total,automatic]),
    onProgress:(left,right,fromRight)=>progress.push(direction<0?[right,left,!fromRight]:[left,right,fromRight])});
   function send(type,x=0,detail=1){
    button.dispatchEvent(Object.assign(new Event(type),{pointerId:1,button:0,isPrimary:true,clientX:direction<0?100-x:x,detail}));
    const next=paint;paint=null;next?.(performance.now());
   }
   send('pointerdown');send('pointermove',36);send('pointermove',10);send('pointerup',10);send('click');
   assert.equal(opens,0);
   assert.deepEqual(progress.at(-1),[.5,0,false]);
   send('pointerdown',100);send('pointermove',82);send('pointercancel',82);send('click',82);
   assert.equal(opens,0);
   assert.deepEqual(progress.at(-1),[.5,.25,true]);
   if(quickOpen){
    if(direction>0){
     send('pointerdown',50);send('pointerup',50);send('click',50);
    }else send('click',0,0);
    assert.deepEqual(progress.at(-1),[.5,.5,true]);
   }else{
    send('pointerdown',0);send('pointermove',18);send('pointerup',18);
    assert.deepEqual(progress.at(-1),[.75,.25,false]);
   }
   send('click',0,0);
   assert.equal(starts,1);assert.equal(opens,1);
   assert.equal(pauses,quickOpen&&direction<0?2:3);
   assert.deepEqual(cuts,[[.5,false],[.75,false],[1,quickOpen]]);
   dispose();
  }
 }
 function pullSeal(startX,endX,endY,elapsed){
  const button=new EventTarget(),poses=[];
  let opened=false;
  Object.assign(button,{classList:{add(){}},setAttribute(){},getBoundingClientRect:()=>({left:10,width:100}),
   setPointerCapture(){},hasPointerCapture:()=>false});
  const dispose=bindPackTear(button,{reduced:()=>false,onStart(){},onOpen(){opened=true},
   onProgress:(left,right,fromRight,pull)=>poses.push({left,right,fromRight,...pull})});
  function move(type,clientX,clientY,timeStamp){
   const event=Object.assign(new Event(type),{pointerId:1,button:0,isPrimary:true,clientX,clientY});
   Object.defineProperty(event,'timeStamp',{value:timeStamp});
   button.dispatchEvent(event);
  }
  move('pointerdown',startX,80,1000);
  move('pointermove',endX,endY,1000+elapsed);
  assert.equal(opened,false,'the lid is still peeling at the end of a fast drag');
  const advance=paint;paint=null;advance?.(performance.now()+220);
  dispose();
  return {...poses.at(-1),opened};
 }
 const gentle=pullSeal(20,51,57,220),fast=pullSeal(20,51,57,20);
 assert.equal(fast.fromRight,false);
 assert.equal(fast.grip,.1);
 assert.equal(fast.rise,.23);
 assert.equal(fast.left,gentle.left);
 assert.ok(fast.force>gentle.force);
 const yank=pullSeal(102,189,-33,20);
 assert.equal(yank.fromRight,true);
 assert.equal(yank.left,0);
 assert.equal(yank.right,1);
 assert.equal(yank.opened,true);
});

test('Breakwater sweeps through thin edges and leaves the open notch of a concave ramp clear',()=>{
 const blade=[[8,-3],[8.25,-3],[8.25,3],[8,3]];
 assert.equal(sweepBreakwaterPolygon(blade,0,0,32,0,.5),7.5/32);
 const notch=[[0,0],[30,0],[30,30],[20,30],[20,10],[10,10],[10,30],[0,30]];
 assert.equal(sweepBreakwaterPolygon(notch,15,40,0,-20,2),Infinity);
 assert.equal(sweepBreakwaterPolygon(notch,15,40,0,-40,2),.7);
});

test('Breakwater stops at first contact with a sliding saw even when it reverses during the step',()=>{
 const saw={kind:'saw',x:28,y:80,radius:3,travel:30,halfCycle:.5,phase:0,left:25,right:31,top:47,bottom:113};
 const course={...breakwaterCourse,speed:56,ceiling:0,floor:200,end:200,hazards:[saw],waveRunway:0};
 const wave={x:0,y:80,time:0,held:false};
 assert.equal(stepBreakwaterWave(wave,1,course),'crash');
 assert.equal(wave.contact,'saw');
 const distance=Math.hypot(wave.x-saw.x,wave.y-breakwaterSawY(saw,wave.time));
 assert.ok(Math.abs(distance-breakwaterRadius-saw.radius)<1e-9);
});

test('current wave ramps use the same normal and mini angles for play and replay',()=>{
 const gridEdge=([x0,y0],[x1,y1],slope=1)=>x0===x1||y0===y1||Math.abs(slope*Math.abs(x1-x0)-Math.abs(y1-y0))<1e-8;
 for(const hazard of breakwaterCourse.hazards.filter(h=>h.kind!=='saw')){
  assert.ok(hazard.points.every((p,i)=>gridEdge(p,hazard.points.at(i-1))));
 }
 for(const remix of remixCatalog.filter(r=>r.mode==='wave'&&!r.retired)){
  for(const course of [makeCourse(remix),createEndlessCourse(remix,42)]){
   if(course.mode!=='wave')continue;
   for(const wall of course.hazards){
    if(course.dualAt&&wall.minX>=course.dualAt)continue;
    const mini=wall.minX>=course.miniAt||
     course.formPortals?.findLast(p=>p.x<=wall.minX&&p.mini!==undefined)?.mini;
    const slope=mini?2:1;
    assert.ok(wall.points.every((p,i)=>gridEdge(p,wall.points.at(i-1),slope)),remix.level);
   }
   assert.ok(course.tunnel.every(n=>n.bottom-n.top>=32),remix.level);
  }
 }
 const old=makeCourse(findRemix(4284013),{version:7});
 assert.ok(old.hazards.some(h=>h.points.some((p,i)=>!gridEdge(p,h.points.at(i-1)))));
});

test('Wave trail retains corners from beyond the left edge to the current position',()=>{
 const points=[],playerX=304;
 for(let x=0;x<=2000;x++){
  const distance=x%100;
  keepWavePoint(points,x,distance<=50?distance:100-distance,playerX);
 }
 const left=2000-playerX;
 assert.ok(points[0][0]<left-30);
 assert.ok(points[1][0]>=left-30);
 assert.deepEqual(points.filter(([x])=>x>=left),[
  [1700,0],[1750,50],[1800,0],[1850,50],[1900,0],[1950,50],[2000,0]
 ]);
});

test('The flat wave uses its sprite and the equipped cube colors carry through the trail',()=>{
 const sprite={width:102,height:82};
 const skin={color:'#ffffff',palette:{primary:'#ec5a94',secondary:'#5cf2d0',glow:'#a88bff',glowEnabled:true}};
 const drawn=[],path=[],strokes=[];
 const ctx={save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},
  createLinearGradient(x,_y,end){return {x,end,stops:[],addColorStop(...stop){this.stops.push(stop)}}},
  drawImage(...args){drawn.push(args)},moveTo(...point){path.push(point)},lineTo(...point){path.push(point)},
  stroke(){strokes.push([this.strokeStyle,this.shadowBlur])},globalAlpha:1};
 drawWave(ctx,{x:304,y:250,angle:-Math.PI/4,skin,scale:1,sprite});
 assert.equal(drawn[0][0],sprite);
 assert.equal(drawn[0][3],46);
 assert.equal(ctx.shadowColor,skin.palette.glow);
 drawWaveTrail(ctx,[[-400,430],[0,30],[15,45],[30,30]],{skin,scale:1,scroll:-274,tip:[30,30]});
 assert.deepEqual(path,[[-274,304],[0,30],[15,45],[30,30]]);
 assert.deepEqual(strokes.map(([gradient])=>[gradient.x,gradient.end]),[[-274,-216],[-274,-216]]);
 assert.equal(ctx.lineJoin,'miter');
 for(const [i,color] of [skin.palette.primary,skin.palette.secondary].entries()){
  assert.deepEqual(strokes[i][0].stops,[[0,color+'00'],[.42,color+'56'],[1,color]]);
 }
 assert(strokes[0][1]>0);
 assert.equal(strokes[1][1],0);
});

test('Equipped glow covers the rider and the hull and respects the off switch',()=>{
 const glow='#25ddec';
 for(const glowEnabled of [true,false]){
  const halos=[],ctx={drawImage(){halos.push(this.shadowColor)}};
  drawArcadeShip(ctx,{},{width:128,height:128},{palette:{glowEnabled,glow}});
  assert.deepEqual(halos,glowEnabled?[glow,glow]:[undefined,undefined]);
 }
});

test('The ship covers the bottom of its rider and the death burst expands into solid square particles',()=>{
 const hull={},cube={naturalWidth:120,naturalHeight:120},draws=[],quads=[];
 const ctx={globalAlpha:1,drawImage(...args){draws.push(args)},
  save(){},restore(){},translate(){},scale(){},beginPath(){},fill(){},fillRect(...args){quads.push(args)}};
 drawArcadeShip(ctx,hull,cube);
 assert.equal(draws[0][0],cube);
 assert.equal(draws[1][0],hull);
 assert(draws[0][3]/draws[1][3]>.47&&draws[0][3]/draws[1][3]<.51);
 assert.equal(draws[0][1]+draws[0][3]/2,draws[1][1]+draws[1][3]/2);
 assert(draws[0][2]<draws[1][2]&&draws[0][2]+draws[0][4]>draws[1][2]);
 const face={width:128,height:128};drawArcadeShip(ctx,hull,face);
 assert.equal(draws[2][0],face);assert.deepEqual(draws[2].slice(1),draws[0].slice(1));
 const [x,y]=shipTrailPoint({x:50,y:120,angle:0});
 assert.ok(x>31&&x<34&&y>124&&y<128);
 drawArcadeDeath(ctx,{x,y,age:.04});
 const extent=()=>Math.max(...quads.map(([x,y])=>Math.hypot(x,y)));
 const early=extent();
 assert.equal(quads.length,31);
 assert(quads.every(([, ,width,height])=>width===height&&width>0));
 quads.length=0;
 drawArcadeDeath(ctx,{x,y,age:.18});
 assert(extent()>early);
 quads.length=0;
 drawArcadeDeath(ctx,{x,y,age:arcadeDeathDuration});
 assert.equal(quads.length,0);
});

test('The finish animation takes the ship through the portal without changing its gameplay position',()=>{
 const ship={x:401.2,y:171,angle:.48},portalX=400,portalY=127;
 const start=arcadeExitPose(ship,portalX,portalY,0,false);
 assert.equal(start.x,ship.x);assert.equal(start.y,ship.y);
 const through=arcadeExitPose(ship,portalX,portalY,.24,false);
 assert.equal(through.y,portalY);assert(through.x>portalX);
 const end=arcadeExitPose(ship,portalX,portalY,arcadeClearDuration,false);
 assert(end.x>through.x+140);assert.equal(end.opacity,0);
 assert.deepEqual(ship,{x:401.2,y:171,angle:.48});
});

test('Tidal Wave input uses the original event time and the flight clock excludes pauses',()=>{
 const clock=createTidalRunClock();
 assert.equal(clock.time(548),0);
 clock.resume(1000);
 assert.equal(clock.time(1125),.125);
 assert.ok(Math.abs(clock.time(1129)-clock.time(1125)-.004)<1e-9);
 assert.equal(clock.time(1125),.125);
 clock.pause(1500);
 assert.equal(clock.time(4200),.5);
 clock.resume(4300);clock.resume(4400);
 assert.equal(clock.time(4500),.7);
});

test('A late mouse release turns at its original Tidal Wave tick, even after a predicted ceiling hit',()=>{
 const history=tidalFlightHistory(),run=newTidalWave(),onTime=newTidalWave();
 for(const wave of [run,onTime])Object.assign(wave,{form:'wave',tick:702,held:true,y:tidalShoreY(702,true)+48});
 const turnTime=(run.tick+1.4)*tidalStep;
 let status;
 for(let i=0;i<10&&!status;i++){
  history.record(run);
  status=stepTidalWave(run);
 }
 assert.equal(status,'crash');assert.equal(run.crashReason,'ceiling');
 const paintedTick=run.tick,releasedTick=Math.floor(turnTime/tidalStep);
 assert.ok(paintedTick>releasedTick);
 while(onTime.tick<releasedTick)assert.equal(stepTidalWave(onTime),null);
 assert.ok(history.restore(run,releasedTick));
 for(const wave of [run,onTime]){
  recordTidalHold(wave,[],false,turnTime);
  while(wave.tick<paintedTick+1)assert.equal(stepTidalWave(wave),null);
 }
 assert.equal(run.held,false);assert.equal(run.y,onTime.y);assert.equal(run.distance,onTime.distance);
 assert.equal(run.crashReason,null);
 const clock=createTidalRunClock();clock.resume(1000);
 assert.equal(clock.sample(1016),.016);
 const afterStall=clock.sample(1216)-.016;
 assert.ok(afterStall>0&&afterStall<=1/30+1e-9);
 assert.ok(clock.sample(1416)>.016+afterStall);
});

test('A same-tick Tidal Wave tap flies up and then down, with a continuous trail at both turns',()=>{
 for(const mini of [false,true]){
  const run=newTidalWave(),trace=[];
  Object.assign(run,{form:'wave',tick:702,y:230,mini});
  const start=sampleTidalFlight(run,.25,()=>{});
  recordTidalHold(run,trace,true,(run.tick+.25)*tidalStep);
  const press=sampleTidalFlight(run,.25,()=>{});
  assert.deepEqual(press,{...start,held:true});
  const turning=sampleTidalFlight(run,.75,()=>{});
  recordTidalHold(run,trace,false,(run.tick+.75)*tidalStep);
  const release=sampleTidalFlight(run,.75,()=>{});
  assert.deepEqual(release,{...turning,held:false});
  assert(trace.every(([tick,kind])=>tick===702&&kind==='wave'));
  const prediction=[],points=[];
  const flight=sampleTidalFlight(run,1,(x,y)=>prediction.push([x,y]));
  assert.equal(stepTidalWave(run,(x,y)=>points.push([x,y])),null);
  assert.deepEqual(prediction,points);
  assert.equal(points.length,3);
  assert(points[0][1]>230&&points[1][1]<230);
  assert.equal(run.y,flight.y);
  assert.ok(Math.abs(run.y-230)<1e-9);
  assert.equal(run.held,false);
  assert.equal(run.turns.length,0);
  assert.equal(stepTidalWave(run),null);
  assert(run.y>230);
 }
 const cube=newTidalWave(),trace=[];
 recordTidalHold(cube,trace,true,.001);recordTidalHold(cube,trace,false,.002);
 assert.deepEqual(trace,[[0,'held',true],[0,'held',false]]);
 assert(cube.pressed);
 assert.equal(cube.held,false);
});

test('Tidal Wave collides at the first contact inside a tick, even if the player releases before its end',()=>{
 const run=newTidalWave(),edge=tidalShoreY(702,true),reach=waveVerticalOffsets(false,false)[1];
 Object.assign(run,{form:'wave',tick:702,y:edge+reach+.5});
 tidalInput(run,'wave',[0,true]);
 tidalInput(run,'wave',[.5,false]);
 assert.equal(stepTidalWave(run),'crash');
 assert.equal(run.crashReason,'ceiling');
 assert.ok(run.impactTime>702*tidalStep&&run.impactTime<702.5*tidalStep);
 assert.ok(Math.abs(run.y-reach-tidalShoreY(run.impactTime/tidalStep,true))<1e-8);
});

test('a press and release between wave ticks survive rendering and server verification',()=>{
 const remix=findRemix(4284013),course=makeCourse(remix),run=newAttempt(course);
 const step=remixStep(remix),initial=run.y,trace=[],corners=[];
 for(const edge of [[.25,true],[.75,false]]){
  runnerInput(run,'wave',edge);trace.push([0,'wave',edge]);
 }
 const preview={...run,waveTurns:run.waveTurns.slice()};
 advanceRunner(preview,course,remix,step/2);
 assert.equal(run.waveTurns.length,2);
 const ascent=runnerWaveVelocity(course,true,false)*step*.25;
 assert.ok(Math.abs(preview.y-initial-ascent)<1e-8);
 advanceRunner(run,course,remix,step,(x,y)=>corners.push([x,y]));
 assert.equal(corners.length,2);
 assert.ok(Math.abs(run.y-initial-ascent)<1e-8);
 assert.equal(corners[0][1],initial);
 assert.ok(corners[1][1]<corners[0][1]);
 assert.equal(run.held,false);
 let ticks=1;
 while(advanceRunner(run,course,remix,step)==='running')ticks++;
 ticks++;
 const expected=Math.min(99,Math.floor(100*run.x/course.end));
 assert.equal(replayRemix(remix,{start:0,version:course.waveVersion},{ticks,trace},ticks*step*1000+20),expected);
 const cube=newAttempt(makeCourse(findRemix(6508283)));
 assert.throws(()=>runnerInput(cube,'wave',[.4,true]),/Invalid arcade controls/);
});

test('repeated Army units display the distinct finishes and serials of the copies deployed',()=>{
 const card={copies:5,antimatterCopies:1,holoCopies:2,serials:{antimatter:[16],holo:[55,94],standard:[120]}};
 assert.deepEqual(Array.from({length:5},(_,i)=>deployedCopyPrint(card,i)),[
  {finish:'antimatter',edition:16},{finish:'holo',edition:55},{finish:'holo',edition:94},
  {finish:'standard',edition:120},{finish:'standard',edition:0}
 ]);
 assert.deepEqual(deployedCopyPrint({copies:1}),{finish:'standard',edition:0});
});

test('Wave controls work from the HUD and release only after every held input ends',t=>{
 const keyboard=new EventTarget(),surface=new EventTarget(),pad=new EventTarget(),dialog=new EventTarget();
 const previous=globalThis.window;
 globalThis.window=keyboard;
 t.after(()=>{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;});
 surface.focus=()=>{};
 pad.setPointerCapture=()=>{throw Error('Pointer capture unavailable');};
 const actions=[],controls=bindRunnerControls({
  surface,pad,dialog,isRunning:()=>true,
  onPress:()=>actions.push('press'),onHeld:held=>actions.push(held)
 });
 t.after(()=>controls.dispose());
 const event=(target,type,fields)=>{
  const input=new Event(type,{cancelable:true});
  for(const [key,value] of Object.entries(fields))Object.defineProperty(input,key,{value});
  target.dispatchEvent(input);
  return input;
 };
 const focusedHudButton={closest:selector=>selector.includes('button')?true:null};
 assert.equal(event(dialog,'keydown',{code:'Space',target:focusedHudButton}).defaultPrevented,true);
 event(pad,'pointerdown',{button:0,pointerId:1});
 event(pad,'pointerdown',{button:0,pointerId:2});
 event(keyboard,'keyup',{code:'Space'});
 event(keyboard,'pointercancel',{pointerId:1});
 assert.deepEqual(actions,['press','press','press']);
 event(keyboard,'pointerup',{pointerId:2});
 assert.deepEqual(actions,['press','press','press',false]);
 event(pad,'pointerdown',{button:0,pointerId:3});
 event(keyboard,'pointermove',{pointerType:'mouse',pointerId:3,buttons:0});
 assert.deepEqual(actions.slice(-2),['press',false]);

 // Press and release primary while another mouse button remains held:
 // Pointer Events only report the first press and last release of the chord.
 event(pad,'pointerdown',{button:2,pointerId:4,pointerType:'mouse'});
 event(pad,'mousedown',{button:0,buttons:3});
 event(keyboard,'mouseup',{button:0,buttons:2});
 event(pad,'mousedown',{button:0,buttons:3});
 event(keyboard,'mouseup',{button:0,buttons:2});
 assert.deepEqual(actions.slice(-4),['press',false,'press',false]);
 event(pad,'pointermove',{pointerType:'mouse',button:0,buttons:3,pointerId:4});
 event(keyboard,'pointermove',{pointerType:'mouse',button:0,buttons:2,pointerId:4});
 assert.deepEqual(actions.slice(-2),['press',false]);
 event(pad,'pointerdown',{button:0,pointerId:5,pointerType:'mouse'});
 event(keyboard,'pointerout',{pointerType:'mouse',pointerId:5,relatedTarget:null});
 assert.deepEqual(actions.slice(-2),['press',false]);
});

test('Recorded wave follows the measured speed transition and replays through the ending',()=>{
 const run=newTidalWave(2),trace=[];
 assert.equal(tidalScrollSpeed(tidalStart-.01),0);
 assert.equal(tidalScrollSpeed(tidalStart),902);
 assert.equal(tidalScrollSpeed(4,2),392);
 assert.equal(tidalScrollSpeed(4.60,2),902);
 let result;
 while(!result){
  const offset=run.mini?119:139;
  const held=run.y>tidalHeight/2+(run.held?-offset:offset);
  if(held!==run.held){trace.push([run.tick,'held',held]);run.held=held;}
  const distance=run.distance,y=run.y;
  result=stepTidalWave(run);
  assert.ok(Math.abs(run.distance-distance-tidalScrollSpeed(run.tick*tidalStep,2)*tidalStep)<1e-8);
  assert.ok(Math.abs(Math.abs(run.y-y)-(run.distance-distance)*(run.mini?2:1))<1e-8);
 }
 assert.equal(result,'clear');
 assert.equal(run.portal,tidalPortals.length);
 assert.equal(run.mini,false);
 const proof={ticks:run.tick,trace};
 const session={start:0,video:2};
 assert.equal(replayTidalVideo(session,proof,tidalLength*1000),100);
 assert.throws(()=>replayTidalVideo(session,proof,1000),/could not be verified/);
 const fall=newTidalWave(2);
 while(!stepTidalWave(fall)){}
 assert.ok(fall.y+17>tidalHeight);
 assert.ok(replayTidalVideo(session,{ticks:fall.tick,trace:[]},tidalLength*1000)<100);
 assert.throws(()=>replayTidalVideo({start:0,video:true},{ticks:487,trace:[]},tidalLength*1000),/expired/);
});

const introTaps=[51,78,106,134,161];
function tidalTraceInput(run,trace,held){
 trace.push([run.tick,'held',held]);
 tidalInput(run,'held',held);
}
function tapTidalOrb(run,trace){
 tidalTraceInput(run,trace,true);
 tidalTraceInput(run,trace,false);
}

test('The cube falls on missed pink taps and rises into the ceiling when only one green orb is hit',()=>{
 const session={start:0,video:tidalVideoVersion};
 for(const [count,missed,edge] of [[0,'pink','floor'],[1,'green','floor'],[2,'green','ceiling'],[3,'pink','floor'],[4,'pink','floor']]){
  const run=newTidalWave(),trace=[];
  const taps=introTaps.slice(0,count);
  let result,missY;
  while(!result){
   if(taps.includes(run.tick))tapTidalOrb(run,trace);
   result=stepTidalWave(run);
   if(run.cube.missedOrb)missY??=run.cube.y;
   assert.equal(run.form,'cube');
  }
  assert.equal(result,'crash');
  assert.equal(run.cube.nextOrb,count);
  assert.equal(run.cube.gravity,edge==='ceiling'?-1:1);
  assert.ok(edge==='ceiling'?run.cube.y<missY:run.cube.y>missY);
  assert.equal(run.crashReason,'You missed the '+missed+' orb and hit the '+edge+'.');
  assert.equal(replayTidalVideo(session,{ticks:run.tick,trace},30000),Math.floor(run.tick*tidalStep/tidalLength*100));
 }
});

test('A tap can use an orb only when the cube overlaps it',()=>{
 for(const y of [285,140]){
  const run=newTidalWave(),trace=[];
  while(run.tick<50)assert.equal(stepTidalWave(run),null);
  Object.assign(run.cube,{y,vy:0,grounded:false});
  tapTidalOrb(run,trace);
  assert.equal(stepTidalWave(run),null);
  assert.equal(run.cube.nextOrb,y===285?1:0);
 }
});

test('Green kicks against flipped gravity and the form changes inside the wave portal',()=>{
 const run=newTidalWave(),trace=[],orbVelocities=[];
 while(run.form==='cube'){
  const before=run.cube.nextOrb;
  if(introTaps.includes(run.tick))tapTidalOrb(run,trace);
  assert.equal(stepTidalWave(run),null);
  if(run.cube.nextOrb!==before)orbVelocities.push([run.cube.gravity,Math.sign(run.cube.vy)]);
 }
 assert.deepEqual(orbVelocities,[[1,-1],[-1,1],[1,-1],[1,-1],[1,-1]]);
 assert.equal(run.form,'transition');
 const portalTick=Math.round(tidalStart/tidalStep);
 while(run.tick<portalTick-1){
  assert.equal(stepTidalWave(run),null);
  assert.equal(run.form,'transition');
 }
 const outsidePortal={...run,cube:{...run.cube,y:110,vy:0}};
 while(outsidePortal.tick<portalTick+8){
  const result=stepTidalWave(outsidePortal);
  assert.equal(outsidePortal.form,'transition');
  if(result==='crash')break;
 }
 assert.equal(outsidePortal.crashReason,'You missed the wave portal.');
 assert.equal(stepTidalWave(run),null);
 assert.equal(run.form,'wave');
 assert.equal(run.tick,portalTick);
 assert.equal(run.y,run.cube.y);
 assert.equal(run.distance,0);
});

test('Previously issued Tidal Wave attempts still use their original fixed floor and ceiling',()=>{
 const takeoff=newTidalWave(5);
 Object.assign(takeoff,{form:'wave',tick:480,y:tidalWaveFloor});
 assert.equal(stepTidalWave(takeoff),null);
 assert.ok(takeoff.y>tidalWaveFloor);
 for(const mini of [false,true]){
  for(const held of [false,true]){
   const run=newTidalWave(6);
   Object.assign(run,{form:'wave',mini,held,tick:600});
   const [top,bottom]=waveVerticalOffsets(held,mini);
   const edge=held?'ceiling':'floor';
   const boundary=held?tidalWaveCeiling:tidalWaveFloor;
   const offset=held?top:bottom;
   run.y=boundary-offset+(held?1:-1);
   assert.equal(stepTidalWave(run),'crash');
   assert.equal(run.crashReason,edge);
   assert.ok(Math.abs(run.y+offset-boundary)<1e-9);
   assert.ok(Math.abs(run.distance-(mini?.5:1))<1e-9);
  }
 }
});

test('The 14.93s spray stays open until the wave tip reaches the moving dark shore',()=>{
 // Recording frame 448. The old floor was at y=422 while the black rim is near 480.
 const startTick=448*4;
 assert.ok(tidalShoreY(startTick,false)>475);
 assert.ok(tidalShoreY(startTick,true)<25);
 for(const mini of [false,true]){
  for(const held of [false,true]){
   const run=newTidalWave(),reach=waveVerticalOffsets(false,mini)[1],direction=held?-1:1;
   const edge=held?'ceiling':'floor';
   Object.assign(run,{form:'wave',tick:startTick,mini,held,portal:1,y:held?40+reach:422-reach});
   assert.equal(stepTidalWave(run),null);
   let result,steps=0;
   while(!result&&steps++<16)result=stepTidalWave(run);
   assert.equal(result,'crash');
   assert.equal(run.crashReason,edge);
   const at=run.impactTime/tidalStep;
   assert.ok(at>=run.tick-1&&at<=run.tick);
   assert.ok(Math.abs(run.y+direction*reach-tidalShoreY(at,held))<1e-6);
   assert.ok(Math.abs(run.distance-(at-startTick)*tidalStep*902)<1e-7);
  }
  const turn=newTidalWave();
  Object.assign(turn,{form:'wave',tick:startTick,mini,portal:1,
   y:tidalShoreY(startTick,false)-waveVerticalOffsets(false,mini)[1]-.5});
  tidalInput(turn,'held',true);
  assert.equal(stepTidalWave(turn),null);
 }
});

test('Tidal Wave clears the playable outro and still verifies earlier recordings',()=>{
 const run=newTidalWave(),trace=[];
 let result;
 while(!result){
  if(run.form==='cube'&&introTaps.includes(run.tick))tapTidalOrb(run,trace);
  if(run.form==='wave'){
   const outro=run.tick>=tidalOutroTick;
   const center=outro?(tidalFlightEdge(run.tick+2,true)+tidalFlightEdge(run.tick+2,false))/2:(tidalWaveCeiling+tidalWaveFloor)/2;
   const margin=outro?54:95;
   const held=run.y>center+(run.held?-margin:margin);
   if(run.held!==held)recordTidalHold(run,trace,held,(run.tick+.25)*tidalStep);
  }
  result=stepTidalWave(run);
 }
 assert.equal(result,'clear');
 assert.ok(run.tick*tidalStep>=30);
 assert.equal(run.portal,tidalPortals.length);
 assert.equal(replayTidalVideo({start:0,video:tidalVideoVersion},{ticks:run.tick,trace},tidalLength*1000),100);
 assert.throws(()=>replayTidalVideo({start:0,video:3},{},5000),/expired/);
 const legacyTrace=[53,83].flatMap(tick=>[[tick,'held',true],[tick,'held',false]]);
 assert.equal(replayTidalVideo({start:0,video:4},{ticks:512,trace:legacyTrace},5000),15);
 assert.equal(replayTidalVideo({start:0,video:5},{ticks:113,trace:[]},5000),3);
 for(const version of [6,7,8,9]){
  const earlier=newTidalWave(version),inputs=[];
  do{if(earlier.form==='cube'&&introTaps.includes(earlier.tick))tapTidalOrb(earlier,inputs);}
  while(!stepTidalWave(earlier));
  assert.equal(earlier.crashReason,'floor');
  assert.equal(replayTidalVideo({start:0,video:version},{ticks:earlier.tick,trace:inputs},30000),Math.floor(earlier.tick*tidalStep/tidalLengthFor(version)*100));
 }
});

test('Packed assets keep original bytes, cache by hash and resume only the matching recording',async()=>{
 const get=(path,headers={},method='GET')=>worker.fetch(new Request(publicOrigin+path,{headers,method}));
 const path='/game-client.js',js=await get(path);
 const tag=js.headers.get('etag');
 assert.match(tag,/^"[0-9a-f]{24}"$/);
 assert.deepEqual(brotliDecompressSync(await js.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)));
 const next=await get(path,{'If-None-Match':'"old", W/'+tag});
 assert.equal(next.status,304);
 assert.equal(next.body,null);
 assert.match((await get(path+'?v='+tag.slice(1,-1),{},'HEAD')).headers.get('cache-control'),/immutable/);
 assert.doesNotMatch((await get(path+'?v=old',{},'HEAD')).headers.get('cache-control'),/immutable/);
 const data=await get('/data/demons.json');
 assert.deepEqual(gunzipSync(await data.arrayBuffer()),readFileSync(new URL('../web/data/demons.json',import.meta.url)));
 for(const url of ['/campaign-sfx/gd-arena-elements.mp3','/title/dominating-boss.mp3']){
  const file=readFileSync(new URL('../web'+url,import.meta.url));
  const head=await get(url,{},'HEAD');
  assert.equal(Number(head.headers.get('content-length')),file.length);
  assert.equal(head.body,null);
  const range=await get(url,{Range:'bytes=7-158','If-Range':head.headers.get('etag')});
  assert.equal(range.status,206);
  assert.deepEqual(Buffer.from(await range.arrayBuffer()),file.subarray(7,159));
  const fresh=await get(url,{Range:'bytes=7-158','If-Range':'"stale"'});
  assert.equal(fresh.status,200);
  assert.deepEqual(Buffer.from(await fresh.arrayBuffer()),file);
  assert.equal((await get(url,{Range:'bytes='+file.length+'-'})).status,416);
 }
});

test('Public thumbnails use cacheable paths and still support existing clients',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  assert.equal(url,'https://levelthumbs.prevter.me/thumbnail/1314/high');
  return new Response(new Uint8Array([41,42]),{headers:{'Content-Type':'image/webp'}});
 });
 for(const suffix of ['.webp','']){
  const image=await worker.fetch(new Request(publicOrigin+'/api/thumbnail/1314/high'+suffix));
  assert.equal(image.status,200);
  assert.match(image.headers.get('cache-control'),/public/);
  assert.deepEqual(Array.from(await image.bytes()),[41,42]);
 }
});

test('The versioned death cue serves the uploaded MP3 through the game media route',async()=>{
 const path='/assets/audio/gd-death.mp3',file=readFileSync(new URL('../web'+path,import.meta.url));
 const response=await worker.fetch(new Request(publicOrigin+path+'?v=2'));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('Content-Type'),'audio/mpeg');
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),file);
});

test('Each Extreme Demon has a distinct first-choice video and level-specific artwork fallbacks',()=>{
 const index=JSON.parse(readFileSync(new URL('../web/card-art/demon-videos.json',import.meta.url)));
 const levels=JSON.parse(readFileSync(new URL('../web/data/demons.json',import.meta.url)));
 const ids=new Set(levels.map(level=>level.id));
 const first=[...ids].map(id=>index[id]?.[0]);
 assert.ok(first.every(video=>/^[\w-]{11}$/.test(video||'')));
 assert.equal(new Set(first).size,ids.size);
 assert.equal(index[149992717][0],'gB8slBPlOjc');
 assert.equal(index[148598469][0],'FgjOM0ef1N8');
 const sources=thumbnailSources(13519,['Xl4stg-bsxk','invalid url','Xl4stg-bsxk']);
 assert.deepEqual(sources.filter(url=>url.startsWith('https://i.ytimg.com/')),[
  'https://i.ytimg.com/vi/Xl4stg-bsxk/maxresdefault.jpg','https://i.ytimg.com/vi/Xl4stg-bsxk/mqdefault.jpg'
 ]);
 assert.ok(sources.includes('/api/thumbnail/13519/high.webp'));
});

test('Known card backs restore paper for every rarity and level art for Demons',()=>{
 for(const rarity of cardRarities){
  for(const difficulty of ['Easy','Extreme Demon']){
   const back=cardBackMark({id:149992717,difficulty},rarity);
   assert.ok(back.includes('data-card-rarity="'+rarity.id+'"'));
   for(const image of ['gd-card-back-mode','gd-card-back-brand','gd-card-back-face'])assert.ok(back.includes(image));
   const paper=back.match(/--print-paper:url\((\/card-art\/backs\/paper-[\w-]+\.webp)\)/)?.[1];
   assert.ok(paper);
   assert.ok(readFileSync(new URL('../web'+paper,import.meta.url)).length>0);
   if(difficulty==='Extreme Demon')assert.match(back,/<gd-demon-print data-level="149992717" data-extreme>/);
   else assert.doesNotMatch(back,/gd-demon-print/);
  }
 }
});

test('Each Impossible card back uses its own front cover once discovered',()=>{
 const rows=JSON.parse(readFileSync(new URL('../web/data/impossible.json',import.meta.url)));
 const covers=new Set();
 for(const [id,,,,,,difficulty] of rows){
  const card={id,difficulty,finish:'antimatter'};
  const known=cardBackMark(card);
  const cover=known.match(/class="gd-card-back-thumbnail"><img src="(\/assets\/impossible\/\d+\.avif)"/)?.[1];
  assert.equal(cover,impossibleCover(id));
  assert.ok(readFileSync(new URL('../web'+cover,import.meta.url)).length>0);
  covers.add(cover);
  assert.match(known,/data-finish="antimatter"/);
  const mystery=cardBackMark(card,undefined,{mystery:true});
  assert.match(mystery,/undiscovered\.webp/);
  assert.doesNotMatch(mystery,/gd-card-back-thumbnail|\/assets\/impossible\//);
 }
 assert.equal(covers.size,rows.length);
});

test('Face-down pack cards show each finish without printing undiscovered level art',()=>{
 const row=[149992717,'Mystery level',null,null,null,null,'Extreme Demon'],rarity=cardRarities[9];
 for(const finish of ['standard','holo','antimatter']){
  const item={row,rarity,finish,mystery:true,html:'<div>Hidden front</div>'};
  const hand=packCards([item],{dealing:true});
  const back=hand.slice(hand.indexOf('<button'),hand.indexOf('</button>'));
  assert.ok(back.includes('data-finish="'+finish+'"'));
  assert.match(back,/undiscovered\.webp/);
  assert.doesNotMatch(back,/gd-card-back-mode|demon-extreme\.webp|gd-demon-print|149992717/);
  assert.match(hand,/<template><div>Hidden front<\/div><\/template>/);
  const known=packCards([{...item,mystery:false}],{dealing:true});
  assert.match(known,/<template data-back-scene><gd-demon-print data-level="149992717"/);
 }
 assert.match(cardBackMark({holo:true}),/data-finish="holo"/);
});

test('Live demon art uses public verification or level-matched completion videos',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  if(url.includes('aredl.net'))return Response.json({level_id:907322112,verifications:[
   {video_url:'https://youtu.be/h1ddenVideo',hide_video:true},{video_url:'https://youtu.be/aBcD_1234-z'}
  ]});
  if(url.includes('/submissions?'))return Response.json({data:[
   {Progress:80,Proof:'https://youtu.be/shortRun123'},{Progress:100,Proof:'https://example.com/v/wrongLink12'},
   {Progress:100,Proof:'https://www.youtube.com/watch?v=finish_1234'}
  ]});
  return Response.json({ID:907322112,Showcase:'showcase123'});
 });
 const videos=async path=>(await levelApi(new Request(publicOrigin+'/api/demon-videos/'+path))).json();
 assert.deepEqual(await videos('907322112/extreme'),['aBcD_1234-z','showcase123']);
 assert.deepEqual(await videos('907322111/demon'),['finish_1234']);
});

test('An enemy knockout plays the short GD death cue even with the combat bank loaded',async t=>{
 const particles=[],clips=[],globals={document:globalThis.document,window:globalThis.window,matchMedia:globalThis.matchMedia,Image:globalThis.Image,ResizeObserver:globalThis.ResizeObserver};
 const node={classList:{add(){},remove(){}},style:{setProperty(){}},dataset:{unit:'enemies-0'},offsetWidth:80,offsetHeight:30,offsetLeft:0,offsetTop:0,append(){},remove(){},setAttribute(){},
  getBoundingClientRect:()=>({left:0,top:0,width:80,height:30}),querySelector:()=>({src:'/test.webp'}),closest:()=>node};
 const field={...node,clientWidth:120,querySelector:()=>({querySelectorAll:()=>[]})};
 globalThis.document=Object.assign(new EventTarget(),{hidden:false,createElement:()=>{const particle={...node,dataset:{}};particles.push(particle);return particle},createTextNode:text=>text});
 globalThis.matchMedia=()=>({matches:true});
 globalThis.Image=class {};
 globalThis.ResizeObserver=class {observe(){}disconnect(){}};
 globalThis.window=Object.assign(new EventTarget(),{AudioContext:class {
  state='running';currentTime=0;
  createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}}}
  createGain(){return {connect(){},gain:{}}}
  createBufferSource(){return {connect(){},playbackRate:{},start(_time,offset,length){clips.push({url:this.buffer.url,offset,length})}}}
  async decodeAudioData(bytes){return {url:new TextDecoder().decode(bytes)}}
 }});
 t.mock.method(globalThis,'fetch',async url=>new Response(url));
 t.mock.timers.enable({apis:['setTimeout']});
 try{
  const sound=createPackSound();
  await Promise.all([sound.prepareGame('gdDeath'),sound.prepareGame('combatReactions')]);
  const root={querySelector:selector=>selector==='.battle-lanes'?field:null,querySelectorAll:()=>[node]};
  const before={allies:[],enemies:[{id:14,name:'Rival'}]},after={events:[{kind:'knockout',side:'enemies',index:0,amount:11}]};
  const bounties=[];
  let finished=false;
  const stop=playCardTurn(root,before,after,sound,()=>{finished=true},index=>bounties.push(index));
  t.mock.timers.tick(1);
  assert.deepEqual(clips,[{url:'/assets/audio/gd-death.mp3?v=2',offset:.04,length:.82}]);
  assert.deepEqual(bounties,[0]);
  assert.equal(node.dataset.defeat,'flip');
  assert.ok(!particles.some(el=>el.dataset.reaction==='knockdown'));
  assert.match(particles.find(el=>el.className==='damage-tag payout').innerHTML,/\+11 .*packs\/coin\.png/);
  t.mock.timers.tick(2_000);assert.equal(finished,true);
  stop();
 }finally{Object.assign(globalThis,globals);}
});

test('Battle rage only rolls on a surviving low-health crossing and observes a cooldown across turns',t=>{
 const globals={document:globalThis.document,matchMedia:globalThis.matchMedia,Image:globalThis.Image,ResizeObserver:globalThis.ResizeObserver};
 const particles=[],cues=[];
 const element=()=>({dataset:{},style:{setProperty(){}},classList:{add(){},remove(){}},offsetHeight:90,offsetWidth:70,offsetLeft:0,offsetTop:0,
  getBoundingClientRect:()=>({left:0,top:0,width:70,height:90}),append(){},remove(){this.removed=true},setAttribute(){},querySelector:()=>({src:'face'}),closest:()=>null});
 const unit=element(),world={querySelectorAll:()=>[]},field={...element(),clientWidth:340,querySelector:()=>world};
 unit.dataset.unit='enemies-0';
 const root={querySelector:selector=>selector==='.battle-lanes'?field:null,querySelectorAll:()=>[unit]};
 const sound={preloadCampaignAttacks(){},preloadCombatSupport(){},playArenaCue(cue){cues.push(cue);return ()=>{}},
  playCombatSupport(){return true},playCampaignAttack(){return true}};
 globalThis.document={createElement(){const el=element();particles.push(el);return el},createTextNode:text=>text};
 globalThis.matchMedia=()=>({matches:true});globalThis.Image=class {};
 globalThis.ResizeObserver=class {observe(){}disconnect(){}};
 t.mock.timers.enable({apis:['setTimeout']});
 let now=10_000,roll=0;
 t.mock.method(performance,'now',()=>now);t.mock.method(Math,'random',()=>roll);
 function attack(hp,damage){
  particles.length=0;cues.length=0;
  const before={allies:[],enemies:[{hp,maxHp:100,name:'Rival'}]};
  const event={kind:'attack',side:'enemies',index:0,amount:damage};
  const stop=playCardTurn(root,before,{events:[event]},sound,()=>{});
  t.mock.timers.tick(100);
  const mood=particles.find(el=>el.dataset.reaction)?.dataset.reaction;
  assert.equal(cues.includes('resonantHit'),mood==='angry');
  stop();return mood;
 }
 try{
  assert.equal(attack(100,100),undefined);
  assert.equal(attack(80,30),'hit');
  assert.equal(attack(22,8),undefined);
  roll=.9;assert.equal(attack(53,30),'hit');
  roll=0;assert.equal(attack(53,30),'angry');
  now+=11_999;assert.equal(attack(53,30),'hit');
  now++;assert.equal(attack(53,30),'angry');
 }finally{Object.assign(globalThis,globals);}
});

test('Gacha and Kingdom rewards play their recorded samples with the intended reveal volumes',async t=>{
 const difficulties=cardCategories.slice(1,-1);
 const paths=difficulties.map(difficulty=>'/reveal-media/faces/'+difficulty.toLowerCase().replace(' ','-')+'.mp3');
 const resultPaths=['/reveal-media/results/very-rare.mp3','/reveal-media/results/good.mp3','/reveal-media/results/okay.mp3','/arcade-audio/level-complete.mp3'];
 const completion='/arcade-audio/gd-level-complete.mp3';
 const foilPaths=['/reveal-media/finishes/koiroylers-shine-02-355934.mp3','/reveal-media/finishes/benkirb-shine-11-268907.mp3'];
 for(const path of [...paths,...resultPaths,...foilPaths,completion]){
  const media=await worker.fetch(new Request(publicOrigin+path));
  assert.equal(media.status,200,path);
  assert.equal(media.headers.get('content-type'),'audio/mpeg');
  assert.deepEqual(Buffer.from(await media.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)));
 }
 const previous={window:globalThis.window,document:globalThis.document},clips=[],levels=[];
 globalThis.document=Object.assign(new EventTarget(),{hidden:false});
 globalThis.window=Object.assign(new EventTarget(),{AudioContext:class {
  state='running';currentTime=0;
  createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}}}
  createGain(){return {connect(){},disconnect(){},gain:{cancelAndHoldAtTime(){},linearRampToValueAtTime(){}}}}
  createBufferSource(){return {connect(output){this.output=output},disconnect(){},playbackRate:{},stop(){},
   start(){clips.push(this.buffer.url);levels.push(this.output.gain.value);queueMicrotask(()=>this.onended?.());}}}
  async decodeAudioData(data){return {url:new TextDecoder().decode(data)}}
 }});
 t.mock.method(globalThis,'fetch',async path=>new Response(path));
 t.mock.timers.enable({apis:['setTimeout']});
 try{
  const sound=createPackSound();
  await sound.prepareCardFaces(difficulties);
  for(const [i,difficulty] of difficulties.entries()){
   sound.land(difficulty,i+1,0,0,false);
   await Promise.resolve();
  }
  assert.deepEqual(clips,paths);
  assert.deepEqual(levels,[.95*.60,...[1,.72,.58,.72,1,.84,.80,.72,.70].map(level=>level*.30)]);
  sound.play('harder');
  await Promise.resolve();
  assert.equal(clips.at(-1),'/assets/audio/arcade-v3.mp3');
  const batchStart=clips.length;
  sound.playBatchReveal('Extreme Demon',10,42);
  assert.deepEqual(clips.slice(batchStart),[paths.at(-1)]);
  t.mock.timers.tick(60_000);
  assert.deepEqual(clips.slice(batchStart),[paths.at(-1)]);
  await sound.prepareCardFaces([],['holo','antimatter']);
  const foilStart=clips.length;
  sound.land('Normal',2,0,0,false,0,100,null,'holo');
  sound.playBatchReveal('Extreme Demon',10,42,'antimatter');
  t.mock.timers.tick(60_000);
  assert.deepEqual(clips.slice(foilStart),[paths[1],foilPaths[0],paths.at(-1),foilPaths[1]]);
  assert.equal(gachaResultSound(Infinity),'gachaRegular');
  assert.equal(gachaResultSound(0),'gachaRegular');
  assert.equal(gachaResultSound(.02000001),'gachaGood');
  assert.equal(gachaResultSound(1.000001),'gachaOkay');
  const from=clips.length;
  for(const percent of [.02,1,10,10.001]){
   await sound.prepareGachaResult(percent);
   sound.playGameReady(gachaResultSound(percent));
   await Promise.resolve();
  }
  assert.deepEqual(clips.slice(from),resultPaths);
  await sound.prepareGame('gdComplete');
  await sound.prepareGame('gdDeath');
  sound.playGameReady('gdComplete');
  await Promise.resolve();
  sound.playGameReady('gdDeath');
  assert.deepEqual(clips.slice(-2),[completion,'/assets/audio/gd-death.mp3?v=2']);
  let clock=performance.now();
  t.mock.method(performance,'now',()=>clock);
  sound.claimReward({stars:true});sound.claimReward({gems:true});
  clock+=1000;
  await Promise.all([sound.prepareGame('magicDing'),sound.prepareGame('shards')]);
  assert.deepEqual(clips.slice(-2),['/reward-media/magic-ding.mp3','/reward-media/shards-sfx.mp3']);
  const nextSound=createPackSound(),previousClips=clips.length;
  nextSound.claimReward({stars:true});
  nextSound.stop();clock+=1000;
  await nextSound.prepareGame('magicDing');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(clips.length,previousClips);
 }finally{Object.assign(globalThis,previous);}
});

test('Kingdom ambience keeps music focus through tab switches, crossfades and browser suspension',async()=>{
 const {kingdomAmbience}=await import('../web/kingdom-ambience.js');
 const previous={window:globalThis.window,document:globalThis.document,Audio:globalThis.Audio,
  requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 const tracks=[],focus=[],frames=new Map();let next=0;
 class Track extends EventTarget{
  constructor(src){super();this.src=src;this.paused=true;tracks.push(this);}
  play(){this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;}
  removeAttribute(){}
  load(){}
 }
 const doc=Object.assign(new EventTarget(),{hidden:false}),sound={enabled:true};
 doc.addEventListener('gdlb-game-music',e=>focus.push(e.detail.active));
 const hide=hidden=>{doc.hidden=hidden;doc.dispatchEvent(new Event('visibilitychange'));};
 Object.assign(globalThis,{document:doc,window:new EventTarget(),Audio:Track,
  requestAnimationFrame(fn){frames.set(++next,fn);return next;},cancelAnimationFrame(id){frames.delete(id);}});
 let scene;
 try{
  scene=kingdomAmbience(sound);
  const [day,night]=tracks;
  hide(true);hide(false);
  assert.ok(!day.paused&&day.volume>0&&night.paused);
  scene.setNight(true);assert.equal(frames.size,1);
  hide(true);assert.equal(frames.size,0);
  assert.ok(day.paused&&!night.paused&&night.volume>0);
  night.pause();hide(false);
  assert.ok(!night.paused&&day.paused);
  hide(true);scene.setNight(false);hide(false);
  assert.ok(!day.paused&&night.paused);
  assert.deepEqual(focus,[true]);
  sound.enabled=false;doc.dispatchEvent(new Event('gdlb-game-sound'));
  assert.ok(day.paused&&night.paused);
  sound.enabled=true;doc.dispatchEvent(new Event('gdlb-game-sound'));
  scene.dispose();scene=null;hide(false);
  assert.deepEqual(focus,[true,false,true,false]);
  assert.ok(day.paused&&night.paused);
 }finally{scene?.dispose();Object.assign(globalThis,previous);}
});

test('Trusted input resumes game audio after autoplay blocks a background attempt',async t=>{
 const previous={window:globalThis.window,document:globalThis.document};
 const activation={hasBeenActive:false,isActive:false},pending=[],clips=[];
 let attempts=0;
 t.mock.getter(globalThis,'navigator',()=>({userActivation:activation}));
 t.mock.method(globalThis,'fetch',async path=>new Response(path));
 globalThis.document=Object.assign(new EventTarget(),{hidden:false});
 globalThis.window=Object.assign(new EventTarget(),{AudioContext:class{
  state='suspended';currentTime=0;
  createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}}}
  createGain(){return {connect(){},gain:{}}}
  createBufferSource(){return {connect(){},playbackRate:{},start(){clips.push(this.buffer.url)}}}
  async decodeAudioData(data){return {url:new TextDecoder().decode(data)}}
  resume(){
   attempts++;
   if(!activation.isActive)return new Promise(resolve=>pending.push(resolve));
   this.state='running';pending.splice(0).forEach(resolve=>resolve());return Promise.resolve();
  }
 }});
 try{
  const sound=createPackSound();
  await sound.prepareGame('magicDing');
  assert.equal(attempts,0);
  activation.hasBeenActive=true;
  sound.unlock();sound.unlock();
  assert.equal(attempts,1);
  activation.isActive=true;
  sound.unlock({isTrusted:true});
  assert.equal(attempts,2);
  sound.claimReward({stars:true});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(clips,['/reward-media/magic-ding.mp3']);
 }finally{Object.assign(globalThis,previous);}
});

test('Coin payouts use the pickup cue even when they include XP or keys',()=>{
 const wallet={achievementKeysPaid:3},before=beforeReward(wallet);
 const star=()=>commandReward('kingdom.computer.collect',{}, {earned:1},wallet,before);
 assert.deepEqual(star(),{bonus:false,keys:false,stars:true});
 assert.deepEqual(commandReward('kingdom.gem-mine.collect',{}, {earned:1},wallet,before),{bonus:false,keys:false,gems:true});
 assert.equal(commandReward('kingdom.gem-mine.collect',{}, {earned:0},wallet,before),undefined);
 wallet.achievementKeysPaid++;
 assert.deepEqual(star(),{bonus:true,keys:true,stars:true});
 const army={id:'battle-1'},prize={coins:28,gems:1,demonKeys:2};
 assert.deepEqual(commandReward('army.finish',army,prize,wallet,beforeReward(wallet)),{bonus:false,keys:true,coin:true});
 const battle={battle:{id:'arena-1',seq:3},playerXp:5},beforeTurn=beforeReward(battle);
 battle.battle.seq++;battle.playerXp+=5;
 battle.battle.events=[{kind:'knockout',amount:11}];
 const turn=()=>commandReward('arena.move',{},undefined,battle,beforeTurn);
 assert.deepEqual(turn(),{bonus:false,keys:false,coin:true});
 battle.battle.events[0].amount=12;
 assert.deepEqual(turn(),{bonus:false,keys:false,coin:true});
 battle.battle.campaignReceipt={coins:100,demonKeys:2};
 assert.deepEqual(turn(),{bonus:false,keys:true,coin:true});
 wallet.armyReceipt={id:army.id};
 assert.equal(commandReward('army.finish',army,prize,wallet,beforeReward(wallet)),undefined);
 assert.equal(commandReward('kingdom.computer.collect',{}, {earned:0},wallet,beforeReward(wallet)),undefined);
 assert.equal(commandReward('mine.tap',{}, {gain:100},wallet,beforeReward(wallet)),undefined);
 const away={receipt:{elapsed:30000,coins:85}};
 assert.equal(commandReward('mine.collect',{returning:false},away,wallet,beforeReward(wallet)),undefined);
 assert.equal(commandReward('mine.collect',{returning:true},away,wallet,beforeReward(wallet)),undefined);
 assert.deepEqual(commandReward('mine.afk.claim',{},{coins:85},wallet,beforeReward(wallet)),{bonus:false,keys:false,coin:true});
 assert.equal(commandReward('remix.finish',{}, {cleared:false,playerXpEarned:5},wallet,beforeReward(wallet)),undefined);
 const kingdom={kingdom:{mana:12},achievementKeysPaid:3},beforeMana=beforeReward(kingdom);
 kingdom.kingdom.mana+=100;
 assert.deepEqual(commandReward('kingdom.forge',{}, {forge:{}},kingdom,beforeMana),{bonus:false,keys:false,mana:true});
 kingdom.achievementKeysPaid++;
 assert.deepEqual(commandReward('kingdom.collect',{}, {earned:100},kingdom,beforeMana),{bonus:true,keys:true,mana:true});
 assert.equal(commandReward('kingdom.collect',{}, {earned:0},kingdom,beforeReward(kingdom)),undefined);
});

test('Card fusion owns the merge sound and preserves achievement key cues',()=>{
 const wallet={achievementKeysPaid:3,playerXp:50},before=beforeReward(wallet);
 wallet.playerXp+=3;
 wallet.lastMerge={gems:1.2};
 assert.equal(commandReward('card.merge',{},undefined,wallet,before),undefined);
 assert.deepEqual(commandReward('card.claim',{}, {gems:1.2},wallet,before),{bonus:true,keys:false});
 wallet.achievementKeysPaid++;
 assert.deepEqual(commandReward('card.merge',{},undefined,wallet,before),{bonus:false,keys:true});
});

test('Reward sounds and Gacha upgrade icons survive the production asset build',async()=>{
 for(const name of ['bonus-sound-effect.mp3','coin-collect.mp3','quit-sound-effect.mp3','unlocked-sfx.mp3','shards-sfx.mp3','merge-take.mp3','merge-combine.mp3','merge-success.mp3','merge-wow.mp3','gacha-luck.webp','extra-card.webp']){
  const path='/reward-media/'+name,response=await worker.fetch(new Request(publicOrigin+path));
  assert.equal(response.status,200,name);
  assert.equal(response.headers.get('content-type'),name.endsWith('.mp3')?'audio/mpeg':'image/webp');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)));
 }
});

test('Bulk chest formations cap large openings at five and keep the rear row between the front chests',()=>{
 for(const [count,displayed] of [[1,1],[2,2],[3,3],[9,3],[10,5],[50,5]]){
  const layout=chestFormation(count);
  assert.equal(layout.length,displayed);
  assert.equal(new Set(layout.map(({x,z})=>[x,z].join(','))).size,displayed);
 }
 const five=chestFormation(10);
 assert.equal(five.filter(chest=>chest.z<-1).length,2);
});

test('Card stat and interface icons survive the production asset build',async()=>{
 const symbols={
  battleMode:'arena-swords',pvp:'pvp-globe',trade:'trade-arrows',clock:'history-clock',holo:'holo-shard',lock:'gold-lock',
  paintbrush:'paint-palette',search:'search-lens',skull:'skull',tradeFind:'trade-players',tradeIncoming:'trade-incoming',
  tradeOutgoing:'trade-outgoing',market:'trade-market',achievements:'silver-trophy',overview:'overview-dots',retry:'retry',
  left:'nav-arrow',right:'nav-arrow',up:'nav-arrow',down:'nav-arrow'
 };
 const paths=['/card-art/heart.webp','/card-art/sword.webp','/assets/faces/impossible.webp',
  '/assets/models/iron-chest-banner.webp','/assets/models/guardian-chest-banner.webp',
  ...[...new Set(Object.values(symbols)),'cube-shop-bag','discord','new-sticker'].map(icon=>'/assets/ui/'+icon+'.webp')];
 assert.equal(cardFace('Impossible'),'/assets/faces/impossible.webp');
 for(const [key,file] of Object.entries(symbols))assert(ico(key).includes('src="/assets/ui/'+file+'.webp"'),key);
 for(const path of paths){
  const response=await worker.fetch(new Request(publicOrigin+path));
  assert.equal(response.status,200,path);
  assert.equal(response.headers.get('content-type'),'image/webp');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)));
 }
});

test('Every coin pack ships its cube icon, front and back prints, and both textured tear meshes',async()=>{
 assert.deepEqual(packs.map(pack=>pack.name),['Common','Uncommon','Rare','Epic','Legendary','Mythic','Ancient','Godly']);
 for(const pack of packs){
  const base=coinPackAsset(pack.id);
  const response=await worker.fetch(new Request(publicOrigin+base+'.glb'));
  assert.equal(response.headers.get('content-type'),'model/gltf-binary',pack.name);
  const bytes=Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const model=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
  assert.deepEqual(model.nodes.map(node=>node.name),['Pouch','Seal']);
  assert(model.scenes[0].extras.halfWidth>0 && model.scenes[0].extras.lip>0);
  assert.equal(model.scenes[0].extras.backPrint,pack.id==='godly'?'Exotic':pack.name);
  assert.equal(model.images.length,3);
  for(const image of model.images)assert(model.bufferViews[image.bufferView].byteLength>0);
  assert.equal(packArt(pack),'/assets/packs/'+pack.id+'.png');
  for(const [path,mime] of [[packArt(pack),'image/png'],[coinPackPoster(pack.id),'image/webp'],[coinPackPoster(pack.id,true),'image/webp']]){
   const asset=await worker.fetch(new Request(publicOrigin+path));
   assert.equal(asset.status,200,path);
   assert.equal(asset.headers.get('content-type'),mime,path);
  }
 }
});

test('Every locked cube has its own silhouette in the production build',async()=>{
 const paths=new Set(),distinctModels=new Set();
 for(const cube of cubeCatalog){
  const path=cubeSilhouetteUrl(cube),markup=mysteryCubeIcon(cube);
  assert.equal(path,'/assets/cube-silhouettes/'+cube.kit+'.png',cube.name);
  assert(markup.includes('src="'+path+'"'),cube.name);
  assert(markup.includes('src="/assets/ui/gold-lock.webp"'),cube.name);
  paths.add(path);
  const response=await worker.fetch(new Request(publicOrigin+path));
  assert.equal(response.status,200,cube.name);
  assert.equal(response.headers.get('content-type'),'image/png');
  if(['30','35','133','240','308','459'].includes(cube.kit)){
   distinctModels.add(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'));
  }
 }
 assert.equal(paths.size,cubeCatalog.length);
 assert.equal(distinctModels.size,6,'Different cube models must have different outlines');
});

test('Campaign backgrounds and combat audio are served as seekable media',async()=>{
 const clips=[
  'retray','dream-signal','rage-quit','spooky-light','through-time','infernal-arena',
  'outerspace','ghost-town','mind-control','magmatic-sanctuary','payload','scarlet-surge','unity'
 ].map(name=>['/campaign-media/'+name+'.mp4','video/mp4']);
 for(const [path,type] of [...clips,['/campaign-sfx/campaign-attacks.mp3','audio/mpeg'],['/campaign-sfx/kingdom-battle.mp3','audio/mpeg'],['/campaign-sfx/support.mp3','audio/mpeg'],['/campaign-sfx/reactions.mp3','audio/mpeg']]){
  const response=await worker.fetch(new Request(publicOrigin+path,{headers:{Range:'bytes=0-31'}}));
  assert.equal(response.status,206,path);
  assert.equal(response.headers.get('content-type'),type);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)).subarray(0,32));
 }
});

test('The release bundles the 3D table, sounds, level worker and Extreme Demon deck at their client routes',async()=>{
 const urls={'/orb-world.js':'text/javascript','/orb/cores.glb':'model/gltf-binary','/orb/banner.webp':'image/webp',
  '/orb/blank.mp3':'audio/mpeg','/guess-search.js':'text/javascript','/data/picks-10.json':'application/json','/orb/unread.png':'image/png'};
 for(const [path,type] of Object.entries(urls)){
  const response=await worker.fetch(new Request(publicOrigin+path));
  assert.equal(response.status,200,path);
  assert.equal(response.headers.get('content-type'),type,path);
  assert.ok((await response.arrayBuffer()).byteLength>32,path);
 }
});

test('Arcade songs resolve locally and LIMBO plays continuously from the start of the flight',async t=>{
 const clip=await worker.fetch(new Request(publicOrigin+'/arcade-video/limbo-shuffle.mp4',{headers:{Range:'bytes=0-31'}}));
 assert.equal(clip.status,206);
 assert.equal(clip.headers.get('Content-Type'),'video/mp4');
 assert.deepEqual(Buffer.from(await clip.arrayBuffer()),readFileSync(new URL('../web/arcade-video/limbo-shuffle.mp4',import.meta.url)).subarray(0,32));
 const background=await worker.fetch(new Request(publicOrigin+'/arcade-art/limbo-approach.png'));
 assert.equal(background.status,200);
 assert.equal(background.headers.get('Content-Type'),'image/png');
 for(const track of Object.keys(remixTracks)){
  const path=remixTrackSource(track),response=await worker.fetch(new Request(publicOrigin+path,{headers:{Range:'bytes=0-31'}}));
  assert.equal(response.status,206,path);
  assert.equal(response.headers.get('Content-Type'),'audio/mpeg');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web'+path,import.meta.url)).subarray(0,32));
 }
 let now=1000;
 t.mock.method(performance,'now',()=>now);
 const oldDocument=globalThis.document;
 globalThis.document=Object.assign(new EventTarget(),{hidden:false});
 try{
  const button={closest(){return null},setAttribute(){}},record=[],setups=[];
  let running=false,stops=0;
  const audio={
   enabled:true,preloadLevelMusic:src=>setups.push(src),
   prepareLevelMusic:()=>23.16,playLevelMusic(src,at,settings){
    record.push({src,at,settings});return ()=>stops++;
   }
  };
  const music=remixMusic('limbo',audio,button,()=>running,{loop:false,continuous:true});
  music.prime();assert.equal(record.length,0);
  running=true;music.start({rewind:true});
  assert.equal(record[0].src,setups[0]);assert.equal(record[0].at,0);
  now+=5800;
  assert.equal(record.length,1);
  music.pause();assert.equal(stops,1);
  music.start();assert.equal(record[1].at,5.8);
  button.onclick();assert.equal(stops,2);
  now+=500;button.onclick();assert.equal(record[2].at,6.3);
  music.close();assert.equal(stops,3);
 }finally{globalThis.document=oldDocument;}
});

test('The arcade serves the supplied portal and terrain atlases',async()=>{
 for(const file of ['gd-portal-rims.webp','gd-wall-textures.webp','speed-portals.webp']){
  const response=await worker.fetch(new Request(publicOrigin+'/arcade-art/'+file));
  assert.equal(response.status,200,file);
  assert.equal(response.headers.get('Content-Type'),'image/webp');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web/arcade-art/'+file,import.meta.url)));
 }
});

test('Arcade music streams the original recordings with correct seek ranges',async()=>{
 for(const name of ['creo-flow','unity','holy-place-3','creo-carnivores','hallway','elevator-bossa-nova']){
  const path='/arcade-audio/music/'+name+'.mp3';
  const original=readFileSync(new URL('../web'+path,import.meta.url));
  const head=await worker.fetch(new Request(publicOrigin+path,{method:'HEAD'}));
  assert.equal(head.status,200,path);
  assert.equal(head.headers.get('Content-Length'),String(original.length));
  assert.equal((await head.arrayBuffer()).byteLength,0);
  const response=await worker.fetch(new Request(publicOrigin+path,{headers:{Range:'bytes=-64'}}));
  assert.equal(response.status,206,path);
  assert.equal(response.headers.get('Content-Type'),'audio/mpeg');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),original.subarray(-64));
 }
});

test('The Future Funk recording and video are seekable and the Medal poster loads',async()=>{
 for(const [path,type] of [
  ['/arcade-audio/future-funk-357.mp3','audio/mpeg'],['/arcade-video/future-funk-medal.mp4','video/mp4']
 ]){
  const original=readFileSync(new URL('../web'+path,import.meta.url));
  const response=await worker.fetch(new Request(publicOrigin+path,{headers:{Range:'bytes=0-31'}}));
  assert.equal(response.status,206,path);
  assert.equal(response.headers.get('Content-Type'),type);
  assert.equal(response.headers.get('Content-Range'),`bytes 0-31/${original.length}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),original.subarray(0,32));
 }
 const poster='/arcade-art/future-funk-medal.webp',response=await worker.fetch(new Request(publicOrigin+poster));
 assert.equal(response.status,200);
 assert.equal(response.headers.get('Content-Type'),'image/webp');
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(new URL('../web'+poster,import.meta.url)));
});

test('Demon chest openings select the uploaded sound at the correct rarity boundaries',async()=>{
 for(const [sound,rarities] of [
  ['chestOpen01',['common','rare','legendary','exotic']],['chest07',['celestial','secret']],
  ['chest08',['divine','apex','impossible']]
 ])for(const rarity of rarities)assert.equal(chestOpeningSound(rarity),sound);
 for(const name of ['chestLand','chestClick','chestOpen01','chest07','chest08']){
  const path='/reveal-media/chests/'+name+'.ogg',original=readFileSync(new URL('../web'+path,import.meta.url));
  const response=await worker.fetch(new Request(publicOrigin+path,{headers:{Range:'bytes=0-31'}}));
  assert.equal(response.status,206);
  assert.equal(response.headers.get('Content-Type'),'audio/ogg');
  assert.equal(response.headers.get('Content-Range'),`bytes 0-31/${original.length}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),original.subarray(0,32));
 }
});

test('the Secret chamber hatch opens before descent and ordinary chests stay above ground',()=>{
 for(const rarity of ['common','legendary','celestial','secret','divine','apex','impossible']){
  const plan=chestTimeline(rarity);
  if(!protectedChestRarity(rarity)){
   assert.equal(plan.descent,0);
   assert.deepEqual(chestTrapdoorMotion(plan.landing,plan),{opening:0,depth:0,follow:0});
   continue;
  }
  const opened=chestTrapdoorMotion(.48,plan);
  assert.equal(opened.opening,1);
  assert.equal(opened.depth,0);
  const moving=chestTrapdoorMotion(.80,plan);
  assert.ok(moving.depth>0&&moving.depth<1);
  assert.deepEqual(chestTrapdoorMotion(plan.landing,plan),{opening:1,depth:1,follow:1});
 }
});

test('Demon chest contact, key turn, and lid opening use the same timeline',()=>{
 for(const rarity of ['common','celestial','divine','impossible']){
  const plan=chestTimeline(rarity);
  const {landing,rebound,keyStart,align,latch,turnStart,turnEnd,openStart}=plan;
  assert.equal(chestDropMotion(landing,plan).fall,1);
  assert.equal(chestDropMotion(landing,plan).impact,1);
  assert.equal(chestDropMotion(landing,plan).bump,0);
  assert.ok(chestDropMotion((landing+rebound)/2,plan).bump>.99);
  assert.equal(chestDropMotion(rebound,plan).secondImpact,1);
  assert.ok(rebound<keyStart&&keyStart<align&&align<latch&&latch<turnStart&&turnEnd<openStart);
  assert.equal(chestKeyMotion(latch,plan).seat,1);
  assert.equal(chestKeyMotion(turnStart,plan).color,0);
  assert.ok(chestKeyMotion(turnStart+(turnEnd-turnStart)*.20,plan).turn<0);
  assert.ok(chestKeyMotion(turnStart+(turnEnd-turnStart)*.8,plan).turn>1);
  assert.equal(chestKeyMotion(turnEnd,plan).color,1);
  assert.equal(chestKeyMotion(turnEnd,plan).turn,1);
  assert.equal(chestKeyMotion(turnEnd,plan).withdraw,0);
  assert.ok(Math.abs(chestDropMotion(openStart-.01,plan).lid)<1e-9);
  assert.ok(chestDropMotion(openStart+.1,plan).lid>.4);
 }
});

test('a thumbnail that times out during download returns a recoverable response',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(new ReadableStream({
  start(controller){controller.error(new DOMException('Thumbnail download timed out','TimeoutError'));}
 }),{headers:{'Content-Type':'image/webp'}}));
 const response=await worker.fetch(new Request(publicOrigin+'/api/thumbnail/1314/small'));
 assert.equal(response.status,503);
 assert.equal(response.headers.get('Cache-Control'),'no-store');
});

test('Discord friend discovery binds optional consent to the current session and lists game friends only',async t=>{
 const {sqlite}=openGameDatabase(':memory:');t.after(()=>sqlite.close());
 const user='1480000000000000001',friend='1480000000000000002',blocked='1480000000000000003';
 const insert=sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)');
 for(const [id,label] of [[user,'Player'],[friend,'Friend'],[blocked,'Blocked']])insert.run(id,label,label);
 let signedAs=user,scope='identify relationships.read',calls=0;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId:'1570000000000000000',friendSuggestions:true},async(url,options)=>{
  if(url.endsWith('/oauth2/token'))return Response.json({access_token:'fixture',scope});
  if(url.endsWith('/users/@me'))return Response.json({id:signedAs,username:'Player'});
  assert.equal(url,'https://discord.com/api/v10/users/@me/relationships');
  assert.equal(options.headers.Authorization,'Bearer fixture');calls++;
  return Response.json([{id:friend,type:1},{id:blocked,type:2},{id:'1480000000000000011',type:1}]);
 });
 const session='3'.repeat(64),cookie='__Host-gdlb-discord-session='+session;
 sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)')
  .run(createHash('sha256').update(session).digest('hex'),user,Date.now()+60000);
 const request=(path,cookie,method='GET',origin=publicOrigin)=>new Request(new URL(path,publicOrigin),{method,headers:{Cookie:cookie,Origin:origin}});
 const run=req=>auth.handle(req,new URL(req.url));
 const begin=()=>run(request('/api/auth/discord/friends?return_to=%2F%23friends',cookie,'POST'));
 const complete=async()=>{
  const start=begin(),oauth=new URL(start.headers.get('location'));assert.equal(oauth.searchParams.get('scope'),'identify relationships.read');
  const callback='/api/auth/discord/callback?code=example&state='+oauth.searchParams.get('state');
  const response=await run(request(callback,cookie+'; '+start.headers.get('set-cookie').split(';')[0]));
  return new URL(response.headers.get('location')).searchParams.get('discord_friends');
 };
 const current=request('/',cookie);
 assert.equal(auth.friendDirectory(current).status,'connect');
 assert.equal(run(request('/api/auth/discord/friends',cookie,'POST','https://elsewhere.example')).status,403);
 signedAs=blocked;assert.equal(await complete(),'mismatch');assert.equal(calls,0);
 signedAs=user;scope='identify';assert.equal(await complete(),'failed');assert.equal(calls,0);
 scope='identify relationships.read';assert.equal(await complete(),'ready');
 assert.deepEqual(auth.friendDirectory(current),{status:'ready',ids:[friend]});
 assert.equal(auth.friendDirectory(request('/','')).status,'unavailable');
 run(request('/api/auth/discord/logout',cookie,'POST'));
 assert.deepEqual(auth.friendDirectory(current).ids,[]);
});

test('Discord PKCE sign-in claims the online guest save once',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const clientId='1570000000000000000',userId='1480000000000000000';
 const to=path=>new URL(path,publicOrigin);
 let authorization,exchanges=0;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId},async(url,options)=>{
  if(url.endsWith('/oauth2/token')){
   exchanges++;
   assert.equal(options.body.get('client_id'),clientId);
   assert.equal(options.body.get('redirect_uri'),authorization.searchParams.get('redirect_uri'));
   const verifier=options.body.get('code_verifier');
   assert.equal(createHash('sha256').update(verifier).digest('base64url'),authorization.searchParams.get('code_challenge'));
   return Response.json({access_token:'test-account-token'});
  }
  assert.equal(url,'https://discord.com/api/v10/users/@me');
  assert.equal(options.headers.Authorization,'Bearer test-account-token');
  return Response.json({id:userId,username:'fixture',global_name:'Fixture player',avatar:'a'.repeat(32)});
 });
 const configure=request=>{
  const account=auth.account(request);
  return {DB,guestOnly:true,discordEnabled:true,discordUser:account?.id,discordProfile:account?.profile};
 };
 const request=(path,cookie,method='GET',origin=publicOrigin)=>new Request(to(path),{
  method,headers:{...(cookie?{Cookie:cookie}:{}),...(method==='POST'?{Origin:origin}:{})}
 });
 const call=async(path,cookie,method)=>{const req=request(path,cookie,method);return auth.handle(req,new URL(req.url));};
 const game=async(cookie)=>{const req=request('/api/game',cookie);return worker.fetch(req,configure(req));};
 try{
  const guest=await worker.fetch(request('/api/game'),{DB,guestOnly:true});
  const guestCookie=guest.headers.get('set-cookie').split(';')[0];
  const {player_id}=sqlite.prepare('SELECT player_id FROM game_profiles').get();
  const locked=await game(guestCookie);
  assert.deepEqual(await locked.json(),{signedIn:false,accountProvider:'discord',accountSignIn:true,requiresSignIn:true});
  assert.equal(locked.headers.get('set-cookie'),null);
  for(const [path,method] of [['/api/game?view=cards','GET'],['/api/players','GET'],
   ['/api/game','POST'],['/api/game/transfer','POST']]){
   const req=request(path,guestCookie,method);
   assert.equal((await worker.fetch(req,configure(req))).status,401,path);
  }
  const started=await call('/signin-with-discord?return_to=%2F%23gacha%2Fcollection',guestCookie);
  authorization=new URL(started.headers.get('location'));
  assert.equal(authorization.origin,'https://discord.com');
  assert.equal(authorization.searchParams.get('scope'),'identify');
  assert.equal(authorization.searchParams.get('code_challenge_method'),'S256');
  assert.equal(authorization.searchParams.get('redirect_uri'),publicOrigin+'/api/auth/discord/callback');
  const flow=started.headers.get('set-cookie').split(';')[0];
  const callback=to('/api/auth/discord/callback');
  callback.search=new URLSearchParams({state:authorization.searchParams.get('state'),code:'test-code',iss:'https://discord.com'});
  const complete=await call(callback,guestCookie+'; '+flow);
  assert.equal(complete.headers.get('location'),publicOrigin+'/#gacha/collection');
  const cookies=complete.headers.getSetCookie();
  assert.equal(cookies.length,2);
  const sessionCookie=cookies[1].split(';')[0];
  const linked=await game(guestCookie+'; '+sessionCookie);
  const signedIn=await linked.json();
  assert.equal(signedIn.signedIn,true);
  assert.deepEqual(signedIn.playerProfile,{name:'Fixture player',username:'fixture',avatarUrl:`https://cdn.discordapp.com/avatars/${userId}/${'a'.repeat(32)}.webp?size=128`});
  assert.equal(sqlite.prepare('SELECT owner FROM game_profiles WHERE player_id=?').get(player_id).owner,'discord:'+userId);
  const pool=createCardPool(path=>JSON.parse(readFileSync(new URL('../web'+path,import.meta.url),'utf8')));
  const catalog=new Set((await Promise.all(cardCategories.map(pool))).flatMap(rows=>rows.map(row=>row[0])));
  const insert=sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)');
  insert.run(player_id,4454123,JSON.stringify({copies:3}));
  insert.run(player_id,6508283,JSON.stringify({copies:0}));
  const stats=request('/api/game?view=profile',sessionCookie);
  assert.deepEqual((await (await worker.fetch(stats,configure(stats))).json()).profile,
   {cube:equippedCube({}),invest:{locked:true},mine:0,arcade:{clears:0,seconds:0,merge:0,saw:0,wordWins:0,orbWins:0},army:{trilogies:0,stages:0},look:{},rep:0,repPlace:1,badges:[],coins:150,gems:10,unique:2,copies:3,level:0,rank:1,population:1,arena:{elo:0,wins:0,losses:0,placements:0},privateRank:false,power:0,collectible:catalog.size,campaignClears:0,campaignTotal:campaignStages.length});
  assert.equal((await (await game(sessionCookie)).json()).wallet.coins,150);
  for(let i=0;i<2;i++){
   const guide=new Request(to('/api/game'),{method:'POST',headers:{Cookie:sessionCookie,
    Origin:publicOrigin,'Content-Type':'application/json'},
   body:JSON.stringify({action:'guide.seen',args:{id:'pack-shop'},requestId:crypto.randomUUID()})});
   const response=await worker.fetch(guide,configure(guide));
   assert.equal(response.status,200);
   assert.deepEqual((await response.json()).wallet.guideSeen,['pack-shop']);
  }
  assert.deepEqual((await (await game(sessionCookie)).json()).wallet.guideSeen,['pack-shop']);
  assert.ok((await call(callback,flow)).headers.get('location').includes('discord=failed'));
  assert.equal(exchanges,1);
  const badLogout=request('/api/auth/discord/logout',sessionCookie,'POST','https://elsewhere.example');
  assert.equal(auth.handle(badLogout,new URL(badLogout.url)).status,403);
  assert.equal((await call('/api/auth/discord/logout',sessionCookie,'POST')).status,303);
  assert.equal(auth.user(request('/api/game',sessionCookie)),null);
 }finally{sqlite.close();}
});

test('Discord account deletion removes the save and sessions, and blocks recreation for seven days',async t=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const user='1480000000000000021',friend='1480000000000000022';
 const player=crypto.randomUUID(),other=crypto.randomUUID(),guest=crypto.randomUUID(),match=crypto.randomUUID();
 const makeProfile=sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)');
 const makeDiscord=sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)');
 for(const [id,owner,handle] of [[player,user,'fixture.user'],[other,friend,'fixture.friend']]){
  makeProfile.run(id,'discord:'+owner,JSON.stringify({coins:42}),Date.now());
  makeDiscord.run(owner,handle,handle);
 }
 makeProfile.run(guest,'guest:fixture', '{}',Date.now());
 const token='2'.repeat(64),backup='3'.repeat(64),friendToken='4'.repeat(64);
 const session=value=>'__Host-gdlb-discord-session='+value;
 const makeSession=sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)');
 for(const [value,id] of [[token,user],[backup,user],[friendToken,friend]])
  makeSession.run(createHash('sha256').update(value).digest('hex'),id,Date.now()+60_000);
 sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)').run(player,17,'{}');
 const addTrade=sqlite.prepare(`INSERT INTO game_trades(trade_id,sender_id,recipient_id,offered,requested,status,created_at,expires_at,market_eligible)
  VALUES(?,?,?,'[]','[]',?,?,?,0)`);
 const pending=crypto.randomUUID(),completed=crypto.randomUUID(),now=Date.now();
 addTrade.run(pending,player,other,'pending',now,now+60_000);
 addTrade.run(completed,other,player,'completed',now,now+60_000);
 sqlite.prepare(`INSERT INTO game_trade_items(trade_id,side,level_id,tier,finish) VALUES(?,'offered',17,0,'standard')`).run(pending);
 sqlite.prepare('INSERT INTO game_pvp_matches(id,player_a,player_b,state,deadline) VALUES(?,?,?,?,?)').run(match,player,other,'{}',now+60_000);
 const join=sqlite.prepare('INSERT INTO game_pvp_players(player_id,match_id) VALUES(?,?)');
 join.run(player,match);join.run(other,match);
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId:'1570000000000000000'},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture'}:{id:user,username:'changed.handle'}));
 const run=request=>auth.handle(request,new URL(request.url));
 const deleteUrl=new URL('/api/auth/discord/delete-account',publicOrigin);
 const remove=(username,value=token,origin=publicOrigin)=>run(new Request(deleteUrl,{
  method:'POST',headers:{Origin:origin,Cookie:session(value),'Content-Type':'application/json'},body:JSON.stringify({username})
 }));
 const lookup=(value)=>auth.account(new Request(publicOrigin,{headers:{Cookie:session(value)}}));
 assert.equal((await remove('fixture.user','9'.repeat(64))).status,401);
 assert.equal((await remove('fixture.user',token,'https://elsewhere.example')).status,403);
 assert.equal((await remove('fixture.friend')).status,400);
 assert.equal((await run(new Request(deleteUrl,{headers:{Cookie:session(token)}}))).status,405);
 assert.equal(lookup(token).id,user);
 const start=Date.now(),deleted=await remove('fixture.user');
 assert.equal(deleted.status,200);
 const {availableAt}=await deleted.json(),sevenDays=7*24*60*60*1000;
 assert.ok(availableAt>=start+sevenDays&&availableAt<=Date.now()+sevenDays);
 assert.ok(deleted.headers.getSetCookie().every(cookie=>cookie.includes('Max-Age=0')));
 assert.equal(lookup(token),null);
 assert.equal(lookup(backup),null);
 assert.equal((await remove('fixture.user',backup)).status,401);
 assert.equal(lookup(friendToken).id,friend);
 for(const table of ['game_cards','game_trade_items','game_trades','game_notifications','game_pvp_matches'])
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM '+table).get().count,0,table);
 assert.equal(sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(other).wallet,'{"coins":42}');
 assert.equal(sqlite.prepare('SELECT match_id FROM game_pvp_players WHERE player_id=?').get(other).match_id,null);
 assert.equal(makeProfile.run(player,'discord:'+user,'{}',now).changes,0);
 assert.equal(sqlite.prepare('UPDATE game_profiles SET owner=? WHERE player_id=?').run('discord:'+user,guest).changes,0);

 async function signIn(){
  const begin=run(new Request(new URL('/signin-with-discord',publicOrigin)));
  const state=new URL(begin.headers.get('Location')).searchParams.get('state');
  return run(new Request(new URL('/api/auth/discord/callback?'+new URLSearchParams({state,code:'fixture-code'}),publicOrigin),
   {headers:{Cookie:begin.headers.get('Set-Cookie').split(';')[0]}}));
 }
 const blocked=await signIn(),blockedUrl=new URL(blocked.headers.get('Location'));
 assert.equal(blockedUrl.searchParams.get('discord'),'cooldown');
 assert.equal(Number(blockedUrl.searchParams.get('discord_retry_at')),availableAt);
 assert.equal(blocked.headers.getSetCookie().length,1);
 assert.equal(sqlite.prepare('SELECT 1 FROM game_discord_profiles WHERE discord_id=?').get(user),undefined);
 sqlite.prepare('UPDATE game_account_deletions SET available_at=? WHERE discord_id=?').run(Date.now()-1,user);
 const reopened=await signIn(),activeCookie=reopened.headers.getSetCookie()[1].split(';')[0];
 const request=new Request(new URL('/api/game',publicOrigin),{headers:{Cookie:activeCookie}});
 const active=auth.account(request);
 assert.equal(active.profile.username,'changed.handle');
 const created=await worker.fetch(request,{DB,guestOnly:true,discordEnabled:true,discordUser:active.id,discordProfile:active.profile});
 assert.equal(created.status,200);
 assert.equal((await created.json()).wallet.coins,150);
 const createdId=sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get('discord:'+user).player_id;
 assert.notEqual(createdId,player);
 assert.equal(auth.clearExpiredDeletions().changes,1);
});

test('private Discord sign-in accepts the configured owner only',async()=>{
 const {sqlite}=openGameDatabase(':memory:');
 const ownerId='1480000000000000001';
 let discordId='1480000000000000002';
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId:'1570000000000000000',ownerOnlyDiscordId:ownerId},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture-token'}:{id:discordId,username:'fixture'}));
 const request=(path,cookie)=>new Request(new URL(path,publicOrigin),{headers:cookie?{Cookie:cookie}:undefined});
 const run=req=>auth.handle(req,new URL(req.url));
 async function signIn(){
  const begin=run(request('/signin-with-discord'));
  const state=new URL(begin.headers.get('Location')).searchParams.get('state');
  const flow=begin.headers.get('Set-Cookie').split(';')[0];
  return run(request('/api/auth/discord/callback?'+new URLSearchParams({state,code:'fixture-code'}),flow));
 }
 try{
  const denied=await signIn();
  assert.equal(new URL(denied.headers.get('Location')).searchParams.get('discord'),'restricted');
  assert.equal(denied.headers.getSetCookie().length,1);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_sessions').get().count,0);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_profiles').get().count,0);
  const fresh=String(BigInt(Date.now()-1420070400000)<<22n);
  discordId=fresh;
  const tooNew=await signIn();
  assert.equal(new URL(tooNew.headers.get('Location')).searchParams.get('discord'),'too_new');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_sessions').get().count,0);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_profiles').get().count,0);
  discordId=ownerId;
  const allowed=await signIn();
  const session=allowed.headers.getSetCookie()[1].split(';')[0];
  assert.equal(auth.account(request('/',session)).id,ownerId);
  sqlite.prepare('UPDATE game_discord_sessions SET discord_id=?').run(fresh);
  assert.equal(auth.account(request('/',session)),null);
 }finally{sqlite.close();}
});

test('legacy Discord profiles refresh without signing the game session out or switching accounts',async()=>{
 const {sqlite}=openGameDatabase(':memory:');
 const clientId='1570000000000000000',userId='1480000000000000000';
 const token='f'.repeat(64);
 const session='__Host-gdlb-discord-session='+token;
 sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)')
  .run(createHash('sha256').update(token).digest('hex'),userId,Date.now()+600_000);
 let discordId=userId;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture-token'}:
   {id:discordId,username:'legacy-fixture',global_name:'Legacy Fixture',avatar:null,discriminator:'1234'}));
 const account=()=>auth.account(new Request(publicOrigin,{headers:{Cookie:session}}));
 const params='return_to=%2F%23gacha%2Fcollection';
 const begin=(automatic=false,origin=publicOrigin)=>{
  const url=new URL('/api/auth/discord/profile?'+params+(automatic?'&automatic=1':''),publicOrigin);
  return auth.handle(new Request(url,{method:'POST',headers:{Origin:origin,Cookie:session}}),url);
 };
 const finish=async opened=>{
  const authorize=new URL(opened.headers.get('location'));
  const url=new URL('/api/auth/discord/callback',publicOrigin);
  url.search=new URLSearchParams({state:authorize.searchParams.get('state'),code:'fixture-code',iss:'https://discord.com'});
  return auth.handle(new Request(url,{headers:{Cookie:session+'; '+opened.headers.get('set-cookie').split(';')[0]}}),url);
 };
 try{
  assert.equal(account().profile.autoRefresh,true);
  assert.equal(begin(true,'https://elsewhere.example').status,403);
  const automatic=begin(true);
  assert.equal(new URL(automatic.headers.get('location')).searchParams.get('prompt'),'none');
  assert.equal(account().profile.autoRefresh,undefined);
  assert.equal(begin(true).headers.get('location'),publicOrigin+'/#gacha/collection');
  const updated=await finish(automatic);
  assert.equal(updated.headers.get('location'),publicOrigin+'/#gacha/collection');
  assert.equal(updated.headers.getSetCookie().length,1);
  assert.deepEqual(account().profile,{name:'Legacy Fixture',username:'legacy-fixture',
   avatarUrl:'https://cdn.discordapp.com/embed/avatars/4.png'});
  discordId='1480000000000000001';
  const wrongAccount=await finish(begin());
  assert.equal(new URL(wrongAccount.headers.get('location')).searchParams.get('discord_profile'),'mismatch');
  assert.equal(account().id,userId);
  assert.equal(account().profile.username,'legacy-fixture');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_sessions').get().count,1);
 }finally{sqlite.close();}
});

test('the official Discord membership grants 15 keys once and adds an unread notice',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const clientId='1570000000000000000',userId='1480000000000000000';
 let accountId=userId,member=false,memberChecks=0;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId,guildId:officialGuildId},async(url,options)=>{
  if(url.endsWith('/oauth2/token'))return Response.json({access_token:'fixture-token'});
  assert.equal(options.headers.Authorization,'Bearer fixture-token');
  if(url==='https://discord.com/api/v10/users/@me')return Response.json({id:accountId,username:'fixture'});
  assert.equal(url,'https://discord.com/api/v10/users/@me/guilds/'+officialGuildId+'/member');
  memberChecks++;
  return member?Response.json({joined_at:'2026-11-27T12:00:00Z',pending:false,user:{id:accountId}}):new Response(null,{status:404});
 });
 const request=(path,cookie,method='GET',origin=publicOrigin)=>new Request(new URL(path,publicOrigin),{
  method,headers:{...(cookie?{Cookie:cookie}:{}),...(method==='POST'?{Origin:origin}:{})}
 });
 const run=(req)=>auth.handle(req,new URL(req.url));
 async function finish(opened,session,iss){
  const authorization=new URL(opened.headers.get('location'));
  assert.equal(authorization.searchParams.get('scope'),session?'identify guilds.members.read':'identify');
  const callback=new URL('/api/auth/discord/callback',publicOrigin);
  callback.search=new URLSearchParams({state:authorization.searchParams.get('state'),code:'fixture-code'});
  if(iss)callback.searchParams.set('iss',iss);
  const flow=opened.headers.get('set-cookie').split(';')[0];
  return run(request(callback,session?session+'; '+flow:flow));
 }
 const read=async(path,session)=>{
  const req=request(path,session),account=auth.account(req);
  const result=await worker.fetch(req,{DB,guestOnly:true,discordEnabled:true,discordUser:account?.id,discordProfile:account?.profile});
  assert.equal(result.status,200);
  return result.json();
 };
 try{
  const initial=await finish(run(request('/signin-with-discord')));
  const session=initial.headers.getSetCookie()[1].split(';')[0];
  const start=await read('/api/game',session);
  assert.equal(start.wallet.demonKeys,30);
  assert.equal(start.discordKeyBonusClaimed,false);
  assert.equal(start.discordMembershipVerified,false);
  assert.equal(start.keyBonus,undefined);
  assert.equal(run(request('/api/auth/discord/membership',session,'POST','https://other.example')).status,403);
  member=true;
  assert.equal(memberChecks,0);
  const beginCheck=()=>run(request('/api/auth/discord/membership',session,'POST'));
  const wrongIssuer=await finish(beginCheck(),session,'https://other.example');
  assert.equal(new URL(wrongIssuer.headers.get('location')).searchParams.get('discord_membership'),'failed');
  const optIn=beginCheck();
  assert.equal(new URL(optIn.headers.get('location')).searchParams.has('prompt'),false);
  const checked=await finish(optIn,session);
  assert.equal(new URL(checked.headers.get('location')).searchParams.get('discord_membership'),'verified');
  assert.equal(checked.headers.getSetCookie().length,1);
  const credited=await Promise.all([read('/api/game',session),read('/api/game',session)]);
  assert.ok(credited.every(data=>data.wallet.demonKeys===45&&data.discordMembershipVerified&&data.discordKeyBonusClaimed));
  assert.deepEqual(credited.flatMap(data=>data.keyBonus?[data.keyBonus]:[]),[{keys:15}]);
  const notices=await read('/api/game?view=notifications',session);
  assert.equal(notices.unread,1);
  assert.deepEqual(notices.list.map(notice=>notice.kind),['discord-key-bonus']);
  const loginAgain=await finish(run(request('/signin-with-discord')),undefined,'https://discord.com');
  const next=loginAgain.headers.getSetCookie()[1].split(';')[0];
  assert.equal((await read('/api/game',next)).wallet.demonKeys,45);
  assert.equal((await read('/api/game?view=notifications',next)).unread,1);
  assert.equal(memberChecks,1);
  accountId='1480000000000000001';
  const existingMember=await finish(run(request('/signin-with-discord')));
  const otherSession=existingMember.headers.getSetCookie()[1].split(';')[0];
  assert.equal((await read('/api/game',otherSession)).discordMembershipVerified,false);
  await finish(run(request('/api/auth/discord/membership',otherSession,'POST')),otherSession);
  const afterLogin=await read('/api/game',otherSession);
  assert.ok(afterLogin.discordMembershipVerified);
  assert.equal(afterLogin.wallet.demonKeys,45);
  assert.deepEqual(afterLogin.keyBonus,{keys:15});
 }finally{sqlite.close();}
});

test('profile badges use verified guild roles and refresh after role changes',async()=>{
 const id='1480000000000000000',owner='1480000000000000001',role='1480000000000000002';
 let time=0,count=0,assigned=[role],fail=false;
 const roles=createRoleLookup({token:'test',guildId:officialGuildId,ownerId:owner},async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bot test');
  if(url.endsWith(officialGuildId))return Response.json({owner_id:owner,roles:[{id:role,name:'✨ Trial Moderator'}]});
  count++;
  if(fail)return new Response(null,{status:503});
  return Response.json({user:{id:url.split('/').at(-1)},roles:assigned,premium_since:null});
 },()=>time);
 const [first,same]=await Promise.all([roles(id),roles(id)]);
 assert.deepEqual(first,{badges:['trial-mod']});assert.deepEqual(same,first);assert.equal(count,1);
 assert.match(profileRoles(first),/roles\/trial-mod.webp/);
 assert.deepEqual((await roles(owner)).badges,['owner','server-owner','trial-mod']);
 time+=300_001;assigned=[];
 assert.deepEqual(await roles(id),{badges:[]});
 assert.match(profileRoles(await roles(id)),/players.webp/);
 time+=300_001;fail=true;
 assert.deepEqual(await roles(id),{badges:[],unavailable:true});
 assert.deepEqual(await roles(owner),{badges:['owner'],unavailable:true});
 assert.doesNotMatch(profileRoles({badges:['"><script>']}),/<script>/);
});

test('Discord VIP+ displays as the higher profile tier and refreshes when removed',async()=>{
 const member='1480000000000000000',owner='1480000000000000001';
 const directory=[{id:'1480000000000000002',name:'VIP'},{id:'1480000000000000003',name:'VIP+ 🏅'},
  {id:'1480000000000000004',name:'✨ GDK VIP Plus'},{id:'1480000000000000005',name:'Early Supporter'}];
 const [vip,plus,alias,supporter]=directory.map(role=>role.id);
 let time=0,assigned=[plus,supporter];
 const lookup=createRoleLookup({token:'test',guildId:officialGuildId,ownerId:owner},async url=>{
  if(url.endsWith(officialGuildId))return Response.json({owner_id:owner,roles:directory});
  return Response.json({user:{id:member},roles:assigned,premium_since:null});
 },()=>time);

 const upgraded=await lookup(member);
 assert.deepEqual(upgraded.badges,['vip-plus','supporter']);
 assert.match(profileRoles(upgraded),/interface-art\/vip-plus\.png" alt="">VIP\+<\/span>/);
 time+=300_001;assigned=[vip,alias,supporter];
 const both=await lookup(member);
 assert.deepEqual(both.badges,['vip-plus','supporter']);
 assert.doesNotMatch(profileRoles(both),/>VIP<\/span>/);
 time+=300_001;assigned=[vip,supporter];
 const standard=await lookup(member);
 assert.deepEqual(standard.badges,['vip','supporter']);
 assert.match(profileRoles(standard),/>VIP<\/span>/);
});

test('Discord membership ignores Bug Hunter roles and preserves historical badges and balances',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const userId='1480000000000000000',clientId='1570000000000000000',roleId='1480000000000000001';
 const api='https://discord.com/api/v10';
 let memberChecks=0;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId,guildId:officialGuildId},async(url,{headers}={})=>{
  if(url.endsWith('/oauth2/token'))return Response.json({access_token:'fixture-user'});
  if(url===api+'/users/@me')return Response.json({id:userId,username:'fixture-hunter'});
  assert.equal(url,api+'/users/@me/guilds/'+officialGuildId+'/member');
  assert.equal(headers.Authorization,'Bearer fixture-user');
  memberChecks++;
  return Response.json({pending:false,roles:[roleId],user:{id:userId},joined_at:'2026-11-27T12:00:00Z'});
 });
 const request=(path,session)=>new Request(new URL(path,publicOrigin),{headers:session?{Cookie:session}:{}});
 const authRequest=req=>auth.handle(req,new URL(req.url));
 const read=async(session,path='/api/game')=>{
  const req=request(path,session),account=auth.account(req);
  const response=await worker.fetch(req,{DB,guestOnly:true,discordEnabled:true,discordUser:account?.id,discordProfile:account?.profile});
  assert.equal(response.status,200);
  return response.json();
 };
 try{
  const opened=authRequest(request('/signin-with-discord'));
  const state=new URL(opened.headers.get('location')).searchParams.get('state');
  const flow=opened.headers.get('set-cookie').split(';')[0];
  const login=await authRequest(request('/api/auth/discord/callback?state='+state+'&code=fixture-code',flow));
  const session=login.headers.getSetCookie()[1].split(';')[0];
  assert.equal(memberChecks,0);
  const check=authRequest(new Request(publicOrigin+'/api/auth/discord/membership',{method:'POST',headers:{Origin:publicOrigin,Cookie:session}}));
  const checkState=new URL(check.headers.get('location')).searchParams.get('state');
  const checkFlow=check.headers.get('set-cookie').split(';')[0];
  await authRequest(request('/api/auth/discord/callback?state='+checkState+'&code=fixture-check',session+'; '+checkFlow));
  const original=await read(session);
  assert.equal(memberChecks,1);
  assert.deepEqual(original.keyBonus,{keys:15});
  assert.equal(original.wallet.demonKeys,45);
  assert.equal(original.discordBugHunterEnabled,undefined);
  assert.equal((await read(session,'/api/game?view=profile')).profile.bugHunter,undefined);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_discord_bug_hunters').get().count,0);

  sqlite.prepare('INSERT INTO game_discord_bug_hunters(discord_id,checked_at,verified_at) VALUES(?,?,?)').run(userId,1,1);
  const parked=await read(session);
  assert.equal(parked.wallet.demonKeys,45);
  assert.equal(parked.bugHunterReward,undefined);
  assert.equal(sqlite.prepare('SELECT redeemed_at FROM game_discord_bug_hunters WHERE discord_id=?').get(userId).redeemed_at,null);

  sqlite.prepare('UPDATE game_discord_bug_hunters SET redeemed_at=? WHERE discord_id=?').run(1,userId);
  sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',?) WHERE owner=?").run(65,'discord:'+userId);
  assert.equal((await read(session)).wallet.demonKeys,65);
  assert.equal((await read(session,'/api/game?view=profile')).profile.bugHunter,true);
  const players=await read(session,'/api/players');
  const row=players.rows.find(item=>item.mine);
  assert.equal((await read(session,'/api/players?player='+row.id)).stats.bugHunter,true);
  assert.equal(memberChecks,1);
 }finally{sqlite.close();}
});

test('trade notifications persist, stay private, and count new events after marking read',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const buyer='1480000000000000001',seller='1480000000000000002';
 const call=(id,path,body,origin=publicOrigin)=>worker.fetch(new Request(new URL(path,publicOrigin),{
  method:body?'POST':'GET',...(body?{headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)}:{})
 }),{DB,guestOnly:true,discordEnabled:true,discordUser:id});
 const notices='/api/game?view=notifications';
 const read=id=>call(id,notices).then(response=>response.json());
 try{
  await Promise.all([call(buyer,'/api/game'),call(seller,'/api/game')]);
  const find=id=>sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get('discord:'+id).player_id;
  const insert=sqlite.prepare(`INSERT INTO game_trades(trade_id,sender_id,recipient_id,offered,requested,created_at,expires_at,market_eligible)
   VALUES(?,?,?,'[]','[]',?,?,0)`);
  const now=Date.now(),first=crypto.randomUUID(),second=crypto.randomUUID();
  insert.run(first,find(buyer),find(seller),now,now+60_000);
  const received=await read(seller),id=received.list[0].id;
  assert.equal(received.unread,1);
  assert.equal(received.list[0].kind,'trade-request');
  assert.equal(received.list[0].tradeId,first);
  assert.equal((await call(seller,notices,{id},'https://other.example')).status,403);
  assert.deepEqual(await (await call(buyer,notices,{id})).json(),{unread:0,list:[]});
  assert.equal((await read(seller)).unread,1);
  insert.run(second,find(buyer),find(seller),now+1,now+60_000);
  const marked=await (await call(seller,notices,{through:id})).json();
  assert.equal(marked.unread,1);
  assert.deepEqual(marked.list.map(notice=>notice.read),[false,true]);
  const update=sqlite.prepare('UPDATE game_trades SET status=?,resolved_at=? WHERE trade_id=?');
  update.run('completed',now+2,first);
  update.run('completed',now+2,first);
  update.run('declined',now+3,second);
  const sent=await read(buyer);
  assert.equal(sent.unread,2);
  assert.deepEqual(sent.list.map(notice=>notice.kind),['trade-declined','trade-accepted']);
  assert.equal((await (await call(buyer,notices,{through:sent.list[0].id})).json()).unread,0);
  assert.equal((await call(null,notices)).status,401);
 }finally{sqlite.close();}
});

test('bug reports require sign-in and valid details and deliver once to the configured inbox',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const userId='1480000000000000001';
 const outbox=[];
 const {submit,deliver}=createBugReports(sqlite,{apiKey:'fixture',from:'reports@example.com',to:'owner@example.com'},
  async(url,request)=>{outbox.push({url,request});return Response.json({id:'accepted'});});
 const env={DB,discordEnabled:true,guestOnly:true,discordUser:userId,discordProfile:{name:'Fixture player'},submitBugReport:submit};
 const entry={reportId:crypto.randomUUID(),category:'combat',title:'Guard never expires',
  steps:'Open a campaign and use Guard.',actual:'The shield stays all game.',expected:'The shield should expire.',page:'#battle/campaign'};
 const send=(payload,session=env,origin=publicOrigin)=>worker.fetch(new Request(publicOrigin+'/api/game/report',{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(payload)}),session);
 try{
  assert.equal((await send(entry,{...env,discordUser:null})).status,401);
  assert.equal((await send(entry,env,'https://elsewhere.example')).status,403);
  assert.equal((await send({...entry,category:'unknown'})).status,400);
  assert.equal((await send({...entry,steps:'  '})).status,400);
  const accepted=await send(entry);
  assert.equal(accepted.status,202);
  const result=await accepted.json();
  assert.equal(result.reportId,entry.reportId);
  assert.deepEqual(result.receipt,{category:'Combat',title:entry.title,steps:entry.steps,actual:entry.actual,
   expected:entry.expected,page:entry.page,createdAt:result.receipt.createdAt});
  const spam={...entry,reportId:crypto.randomUUID()};
  const blocked=await send(spam);
  assert.equal(blocked.status,429);
  assert.deepEqual(await blocked.json(),{error:'An error occured'});
  const blockedUntil=sqlite.prepare('SELECT blocked_until FROM game_bug_report_cooldowns WHERE discord_id=?').get(userId).blocked_until;
  assert.ok(blockedUntil-result.receipt.createdAt>=86_400_000);
  assert.deepEqual(await (await send({...entry,title:'Changed after sending'})).json(),result);
  sqlite.prepare('UPDATE game_bug_reports SET created_at=?').run(Date.now()-3_600_000);
  assert.equal((await send(spam)).status,429);
  assert.equal(sqlite.prepare('SELECT blocked_until FROM game_bug_report_cooldowns WHERE discord_id=?').get(userId).blocked_until,blockedUntil);
  await deliver();
  await deliver();
  assert.equal(outbox.length,1);
  const [{url,request}]=outbox;
  assert.equal(url,'https://api.resend.com/emails');
  assert.equal(request.headers['Idempotency-Key'],'gd-bug/'+entry.reportId);
  const message=JSON.parse(request.body);
  assert.deepEqual(message.to,['owner@example.com']);
  assert.match(message.text,/#battle\/campaign/);
  assert.match(message.text,/Guard never expires/);
  assert.ok(sqlite.prepare('SELECT sent_at FROM game_bug_reports WHERE report_id=?').get(entry.reportId).sent_at);
  sqlite.prepare('UPDATE game_bug_report_cooldowns SET blocked_until=?').run(Date.now()-1);
  assert.equal((await send(spam)).status,202);
 }finally{sqlite.close();}
});

test('owner save adjustments are idempotent and private on player rankings',async()=>{
 const {DB,sqlite}=openGameDatabase(':memory:');
 const adminId='1480000000000000001',memberId='1480000000000000002';
 const call=(id,path='/api/game',body=null,adminDiscordId=adminId)=>worker.fetch(new Request(publicOrigin+path,{
  method:body?'POST':'GET',headers:body?{Origin:publicOrigin,'Content-Type':'application/json'}:undefined,
  body:body?JSON.stringify(body):undefined
 }),{DB,discordEnabled:true,guestOnly:true,discordUser:id,adminDiscordId});
 const command=(id,action,args,requestId=crypto.randomUUID())=>call(id,'/api/game',{action,args,requestId});
 try{
  const admin=await (await call(adminId)).json(),member=await (await call(memberId)).json();
  assert.equal(admin.admin,true);
  assert.equal(member.admin,undefined);
  const player=sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?');
  const owner=player.get('discord:'+adminId).player_id,other=player.get('discord:'+memberId).player_id;
  const score=sqlite.prepare('INSERT INTO game_scores(player_id,alias,tier,survivors,turns,score,posted_at) VALUES(?,?,?,?,?,?,?)');
  score.run(owner,'Fixture owner',10,4,3,100,1);
  score.run(other,'Fixture member',2,4,1,25,2);
  assert.deepEqual((await (await call(memberId,'/api/players')).json()).rows.map(row=>[row.place,row.alias]),[[1,'Fixture member']]);
  const adminStats=(await (await call(adminId,'/api/game?view=profile')).json()).profile;
  assert.equal(adminStats.rank,null);
  assert.equal(adminStats.privateRank,true);
  assert.equal((await call(adminId,'/api/players',{alias:'Owner'})).status,403);
  assert.equal((await command(memberId,'admin.adjust',{field:'coins',mode:'add',amount:70})).status,403);
  assert.equal((await command(memberId,'admin.adjust',{field:'demonKeys',mode:'add',amount:8})).status,403);
  assert.equal((await command(memberId,'admin.reset',{confirmation:'RESET'})).status,403);
  assert.equal((await command(memberId,'admin.adjust',{field:'level',mode:'set',amount:15})).status,403);
  assert.equal((await command(memberId,'admin.kingdom.finish',{})).status,403);
  assert.equal((await command(adminId,'admin.adjust',{field:'luck',mode:'set',amount:Number.MAX_SAFE_INTEGER+1})).status,400);
  assert.equal((await command(adminId,'admin.adjust',{field:'gems',mode:'set',amount:12.55})).status,400);
  assert.equal((await command(adminId,'admin.adjust',{field:'coins',mode:'set',amount:12.55})).status,400);
  assert.equal((await command(adminId,'admin.adjust',{field:'demonKeys',mode:'add',amount:1.5})).status,400);
  assert.equal((await command(adminId,'admin.adjust',{field:'demonKeys',mode:'set',amount:-1})).status,400);
  const requestId=crypto.randomUUID(),args={field:'coins',mode:'add',amount:700.7};
  for(const result of await Promise.all([command(adminId,'admin.adjust',args,requestId),command(adminId,'admin.adjust',args,requestId)])){
   assert.equal(result.status,200);
   assert.equal((await result.json()).wallet.coins,850.7);
  }
  const {wallet:{demonKeys:priorKeys}}=await (await call(adminId)).json();
  const grantId=crypto.randomUUID(),grant={field:'demonKeys',mode:'add',amount:8};
  for(const response of await Promise.all([command(adminId,'admin.adjust',grant,grantId),command(adminId,'admin.adjust',grant,grantId)])){
   assert.equal(response.status,200);
   assert.equal((await response.json()).wallet.demonKeys,priorKeys+8);
  }
  for(const [field,mode,amount,value] of [['luck','set',120,120],['luck','add',35,155],['gems','set',20.5,20.5]]){
   const response=await command(adminId,'admin.adjust',{field,mode,amount});
   assert.equal(response.status,200);
   assert.equal((await response.json()).wallet[field],value);
  }
  const level=15,luck=75_000_000_000;
  assert.equal((await (await command(adminId,'admin.adjust',{field:'level',mode:'set',amount:level})).json()).result.value,level);
  assert.equal((await (await call(adminId,'/api/game?view=profile')).json()).profile.level,level);
  assert.equal((await (await command(adminId,'admin.adjust',{field:'luck',mode:'set',amount:luck})).json()).wallet.luck,luck);
  const funded=await (await command(adminId,'admin.adjust',{field:'mana',mode:'set',amount:2600})).json();
  assert.equal(funded.wallet.kingdom.mana,2600);
  const staged=await (await command(adminId,'admin.adjust',{field:'tower',mode:'set',amount:2})).json();
  assert.equal(staged.wallet.kingdom.towerLevel,2);
  assert.equal((await command(adminId,'admin.adjust',{field:'tower',mode:'set',amount:6})).status,400);
  const state=staged.wallet,now=Date.now();
  state.kingdom.towerConstruction={level:3,startedAt:now,endsAt:now+180_000};
  sqlite.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify(state),owner);
  assert.equal((await command(adminId,'admin.adjust',{field:'tower',mode:'set',amount:1})).status,400);
  const finishId=crypto.randomUUID();
  for(const response of await Promise.all([command(adminId,'admin.kingdom.finish',{},finishId),command(adminId,'admin.kingdom.finish',{},finishId)])){
   assert.equal(response.status,200);
   const {wallet}=await response.json();
   assert.equal(wallet.kingdom.towerLevel,3);
   assert.equal(wallet.playerXp,state.playerXp+600+wallet.achievementRewardXp-state.achievementRewardXp);
  }
  assert.equal((await command(adminId,'admin.kingdom.finish',{})).status,400);
  assert.deepEqual((await (await call(memberId,'/api/players',null,'')).json()).rows.map(row=>row.alias),['Fixture member']);
  const pull=await command(adminId,'pack.buy',{packId:'common',quantity:1});
  assert.equal(pull.status,200);
  assert.equal((await pull.json()).opening.luckAtPurchase,luck);
  assert.equal((await command(adminId,'admin.reset',{confirmation:'reset'})).status,400);
  sqlite.prepare("INSERT INTO game_arcade_scores VALUES(?,'training','saw',12,?)").run(owner,Date.now());
  const kept=await command(adminId,'admin.reset',{confirmation:'RESET',resetKingdom:false});
  assert.equal(kept.status,200);
  assert.equal((await kept.json()).wallet.kingdom.towerLevel,3);
  const {wallet:refreshed}=await (await call(adminId)).json();
  assert.equal(refreshed.playerXp,0);
  assert.equal(refreshed.demonKeys,0);
  assert.equal(refreshed.keptKingdom,true);
  assert.equal(sqlite.prepare('SELECT score FROM game_arcade_scores WHERE player_id=?').get(owner),undefined);
  const reset=await command(adminId,'admin.reset',{confirmation:'RESET'});
  assert.equal(reset.status,200);
  const {wallet:empty}=await reset.json();
  assert.equal(empty.coins,150);
  assert.equal(empty.kingdom,undefined);
  assert.deepEqual((await (await call(adminId,'/api/game?view=cards')).json()).cards,[]);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM game_scores WHERE player_id=?').get(owner).count,0);
  assert.equal((await (await call(memberId)).json()).wallet.coins,150);
 }finally{sqlite.close();}
});
async function unusedPort(){
 const probe=net.createServer().listen(0,'127.0.0.1');
 await once(probe,'listening');
 const {port}=probe.address();
 await new Promise(resolve=>probe.close(resolve));
 return port;
}
async function launch(port,volume,clientId='',variables={}){
 const child=spawn(process.execPath,['server/runtime.mjs'],{env:{...process.env,PORT:String(port),
  RAILWAY_ENVIRONMENT_ID:clientId?'runtime-test':'',RAILWAY_VOLUME_MOUNT_PATH:volume,
  GAME_PUBLIC_ORIGIN:publicOrigin,DISCORD_CLIENT_ID:clientId,...variables}});
 let stderr='';
 child.stderr.on('data',data=>{stderr+=data.toString()});
 try{
  await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Server did not start. '+stderr)),10000);
   child.once('error',error=>{clearTimeout(timeout);reject(error)});
   child.once('exit',code=>{clearTimeout(timeout);reject(Error('Server exited '+code+'. '+stderr))});
   child.stdout.on('data',data=>{
    if(data.toString().includes('is listening')){clearTimeout(timeout);resolve();}
   });
  });
  return child;
 }catch(error){child.kill();throw error;}
}
async function stop(child){
 if(child&&child.exitCode===null&&child.signalCode===null){
  const done=once(child,'exit');child.kill();await done;
 }
}

test('domain change keeps the Discord exchange on its registered callback and the session on the game',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-domain-'));
 const port=await unusedPort(),current='https://games.example.com',domain='games.example.com';
 const previous=new URL(publicOrigin).host,cb='/api/auth/discord/callback';
 const send=(host,path,method='GET',cookie='')=>new Promise((resolve,reject)=>{
  const req=httpRequest({host:'127.0.0.1',port,path,method,headers:{host,cookie,'x-forwarded-host':'untrusted.invalid'}},res=>{
   res.resume();res.on('end',()=>resolve({status:res.statusCode,headers:res.headers}));
  });
  req.on('error',reject);req.end();
 });
 let child;
 try{
  child=await launch(port,volume,'1570000000000000000',{GAME_PUBLIC_ORIGIN:current,GAME_OWNER_ONLY:'1',
   GAME_LEGACY_ORIGIN:publicOrigin,DISCORD_CALLBACK_ORIGIN:publicOrigin});
  const old=await send(previous,'/?invite=ABC');
  assert.equal(old.status,302);
  assert.equal(old.headers.location,current+'/?invite=ABC');
  assert.equal((await send(previous,'/api/game','POST')).status,421);
  assert.equal((await send('foreign.invalid','/')).status,421);
  assert.equal((await send('healthcheck.railway.app','/health')).status,200);
  assert.equal((await send(previous,'/api/access')).status,200);
  const gate=await send(domain,'/');
  assert.equal(gate.status,401);
  assert.equal(gate.headers['x-frame-options'],'DENY');
  assert.match(gate.headers['content-security-policy'],/default-src 'none'/);
  assert.match(gate.headers['strict-transport-security'],/^max-age=/);
  const login=await send(domain,'/signin-with-discord');
  const auth=new URL(login.headers.location),state=auth.searchParams.get('state');
  assert.equal(auth.searchParams.get('redirect_uri'),publicOrigin+cb);
  assert.equal(auth.searchParams.get('code_challenge_method'),'S256');
  assert.equal(auth.searchParams.get('scope'),'identify');
  const flow=login.headers['set-cookie'][0];
  assert.match(flow,/HttpOnly; Secure; SameSite=Lax/);
  assert.doesNotMatch(flow,/Domain=/i);
  const hop=await send(previous,cb+'?state='+state+'&error=access_denied&next=https://untrusted.invalid');
  assert.equal(hop.status,303);
  assert.equal(hop.headers['referrer-policy'],'no-referrer');
  assert.match(hop.headers['cache-control'],/no-store/);
  const target=new URL(hop.headers.location);
  assert.equal(target.href,current+cb);
  assert.equal((await send(previous,cb+'?state='+state+'&code=second')).headers.location,current+'/?discord=failed');
  const complete=async cookie=>new URL((await send(domain,cb+target.search,'GET',cookie)).headers.location);
  assert.equal((await complete('')).searchParams.get('discord'),'failed');
  const bound=await complete(flow.split(';')[0]);
  assert.equal(bound.origin,current);assert.equal(bound.searchParams.get('discord'),'cancelled');
  assert.equal((await complete(flow.split(';')[0])).searchParams.get('discord'),'failed');
 }finally{
  await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('Railway keeps Discord responses in memory until the correct browser returns once',async t=>{
 const {sqlite}=openGameDatabase(':memory:');t.after(()=>sqlite.close());
 const origin='https://game.example',callback='/api/auth/discord/callback';
 let exchanges=0;
 const auth=createDiscordAuth(sqlite,{origin,callbackOrigin:publicOrigin,clientId:'1570000000000000000',guildId:officialGuildId},
  async (url,options)=>{
   if(url.endsWith('/oauth2/token')){
    exchanges++;
    assert.equal(options.body.get('code'),'fixture-code');
    assert.equal(options.body.get('redirect_uri'),publicOrigin+callback);
    assert.equal(createHash('sha256').update(options.body.get('code_verifier')).digest('base64url'),first.challenge);
    return Response.json({access_token:'fixture'});
   }
   assert.equal(url,'https://discord.com/api/v10/users/@me');
   return Response.json({id:'1480000000000000001',username:'player'});
  });
 const call=(path,cookie='')=>{
  const req=new Request(origin+path,{headers:{Cookie:cookie}});
  return auth.handle(req,new URL(req.url));
 };
 const start=()=>{
  const r=call('/signin-with-discord?return_to=%2F%23menu');
  const q=new URL(r.headers.get('location')).searchParams;
  return {cookie:r.headers.get('set-cookie').split(';')[0],state:q.get('state'),challenge:q.get('code_challenge')};
 };
 const first=start(),other=start();
 const relay=query=>auth.receiveRegisteredCallback(new URLSearchParams(query));
 const valid='state='+first.state+'&code=fixture-code&iss=https%3A%2F%2Fdiscord.com';
 for(const bad of ['state=bad&code=a',valid+'&code=extra',valid+'&state='+first.state,valid+'&error=access_denied',
  valid.replace('discord.com','other.example'),valid+'&iss=https://discord.com','state='+first.state+'&code=']){
  assert.equal(relay(bad),false);
 }
 assert.ok(relay(valid));
 assert.equal(relay(valid),false);
 for(const [path,cookie] of [[callback,''],[callback,other.cookie],[callback+'?'+valid,first.cookie]]){
  const denied=await call(path,cookie);
  assert.equal(new URL(denied.headers.get('location')).searchParams.get('discord'),'failed');
  assert.equal(denied.headers.has('set-cookie'),false);
 }
 assert.equal(exchanges,0);
 const finish=await call(callback,first.cookie);
 assert.equal(finish.headers.get('location'),origin+'/#menu');
 assert.match(finish.headers.getSetCookie()[1],/^__Host-gdlb-discord-session=/);
 assert.equal(exchanges,1);
 assert.equal(relay(valid),false);
 assert.equal((await call(callback,first.cookie)).headers.has('set-cookie'),false);
 assert.equal(exchanges,1);
 sqlite.prepare('UPDATE game_discord_flows SET expires_at=0').run();
 assert.equal(relay('state='+other.state+'&code=expired'),false);
});

test('Railway serves the welcome guide and requires Discord for gameplay',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-discord-gate-'));
 const base='http://127.0.0.1:'+await unusedPort();
 const clientId='1570000000000000000';
 let child;
 try{
  child=await launch(new URL(base).port,volume,clientId);
  const page=await (await fetch(base)).text();
  assert.match(page,/id="login"/);
  assert.match(page,/id="continue" hidden[^>]*>[^<]*<img[^>]*>Enter GDK/);
  assert.match(page,/id="switch"/);
  assert.match(page,/id="book" class="gdk-book"/);
  assert.match(page,/<dialog id="earlyWelcome" aria-labelledby="earlyHello" aria-describedby="earlyMessage">/);
  assert.match(page,/id="welcomeEnter" type="button" autofocus><img[^>]+>Enter GDK/);
  assert.doesNotMatch(page,/Tap for music/);
  assert.match(page,/data-book-close/);
  assert.ok(!page.includes('\\n'));
  assert.match(page,/id="reel" loop muted playsinline/);
  assert.match(page,/<audio id="song" loop [^>]*src="\/title\/dominating-boss\.mp3"/);
  assert.doesNotMatch(page,/gdk-menu\.mp3/);
  assert.match(page,/id="volume"/);
  assert.match(page,/Sign-in help/);
  assert.match(page,/src="\/interface-art\/branding\/winter-logo\.webp"/);
  assert.doesNotMatch(await (await fetch(base+'/?enter=1')).text(),/id="gameMain"/);
  const logo=await fetch(base+'/interface-art/branding/winter-logo.webp');
  assert.equal(logo.status,200);
  assert.equal(logo.headers.get('content-type'),'image/webp');
  assert.doesNotMatch(page,/id="gameMain"/);
  assert.match(page,/href="\/credits"/);
  const credits=await fetch(base+'/credits');
  assert.equal(credits.status,200);
  assert.match(credits.headers.get('content-type'),/^text\/html/);
  const creditsPage=await credits.text();
  assert.match(creditsPage,/class="gdk-book"/);
  assert.match(creditsPage,/aria-label="Back to GD Kingdom"/);
  assert.match(creditsPage,/RobTop Games and Robert Topala/);
  assert.match(creditsPage,/mailto:hongjinmog4@gmail\.com/);
  assert.match(creditsPage,/I will take them down right away![\s\S]*?<h3>Terms of Play<\/h3>/);
  assert.match(creditsPage,/One account per person/);
  assert.match(creditsPage,/Trade only in GD Kingdom/);
  const start=await fetch(base+'/api/game');
  assert.equal(start.headers.get('set-cookie'),null);
  assert.equal((await start.json()).requiresSignIn,true);
  const login=await fetch(base+'/signin-with-discord',{redirect:'manual'});
  assert.equal(login.status,303);
  const authorize=new URL(login.headers.get('location'));
  assert.equal(authorize.origin,'https://discord.com');
  assert.equal(authorize.searchParams.get('client_id'),clientId);
  assert.equal(authorize.searchParams.get('redirect_uri'),publicOrigin+'/api/auth/discord/callback');
 }finally{
  await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('only the owner can lock play and issue refreshes, and the lock survives a restart',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-maintenance-'));
 const filename=join(volume,'gd-lvl-battles.sqlite');
 const ownerId='1480000000000000001',memberId='1480000000000000002',clientId='1570000000000000000';
 const port=await unusedPort(),base='http://127.0.0.1:'+port,variables={GAME_ADMIN_DISCORD_ID:ownerId,GAME_OWNER_ONLY:'0'};
 const {sqlite}=openGameDatabase(filename);
 const now=Date.now(),playerId=crypto.randomUUID();
 function session(id,token){
  sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)')
   .run(createHash('sha256').update(token).digest('hex'),id,now+600_000);
  return '__Host-gdlb-discord-session='+token;
 }
 const ownerCookie=session(ownerId,'a'.repeat(64)),memberCookie=session(memberId,'b'.repeat(64));
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run(playerId,'discord:'+memberId,JSON.stringify({...newWallet(),coins:432}),now);
 sqlite.close();
 const admin='/api/admin/maintenance';
 const get=(path,cookie)=>fetch(base+path,{headers:cookie?{Cookie:cookie}:{}});
 const post=(action,cookie,origin=publicOrigin)=>fetch(base+admin+'?'+new URLSearchParams({action}),{
  method:'POST',headers:{Cookie:cookie,Origin:origin}
 });
 let child;
 try{
  child=await launch(port,volume,clientId,variables);
  assert.deepEqual(await (await get(admin,ownerCookie)).json(),{locked:false,generation:1});
  const notice=token=>fetch(base+admin+'?action=warn&text=Restart+soon',{method:'POST',headers:{Cookie:token,Origin:publicOrigin}});
  assert.equal((await notice(memberCookie)).status,403);
  assert.equal((await notice(ownerCookie)).status,200);
  const access=await get('/api/access',memberCookie);
  assert.ok(access.headers.get('X-GD-Build'));
  assert.equal((await access.json()).notice,'Restart soon');
  await post('clear',ownerCookie);
  assert.equal((await post('lock',memberCookie)).status,403);
  assert.equal((await post('lock',ownerCookie,'https://elsewhere.example')).status,403);
  assert.deepEqual(await (await post('lock',ownerCookie)).json(),{locked:true,generation:1});
  const blocked=await get('/api/game',memberCookie);
  assert.equal(blocked.status,503);
  assert.equal((await blocked.json()).maintenance,true);
  assert.equal((await get('/api/trades',memberCookie)).status,503);
  assert.equal((await get('/api/players',memberCookie)).status,503);
  assert.equal((await get('/api/pvp',ownerCookie)).status,503);
  assert.equal((await get('/api/game',ownerCookie)).status,200);
  assert.equal((await get('/health')).status,200);
  assert.match(await (await get('/')).text(),/id="maintenanceGate"/);
  assert.deepEqual(await (await get('/api/access',memberCookie)).json(),{locked:true,generation:1,owner:false,signedIn:true});
  assert.deepEqual(await (await post('refresh',ownerCookie)).json(),{locked:true,generation:2});
  await stop(child);
  child=await launch(port,volume,clientId,variables);
  assert.deepEqual(await (await get('/api/access',ownerCookie)).json(),{locked:false,generation:2,owner:true,signedIn:true});
  assert.equal((await get('/api/game',memberCookie)).status,503);
  const check=openGameDatabase(filename).sqlite;
  try{
   const deadline=Date.now()+60_000;
   check.prepare('INSERT INTO game_pvp_matches(id,player_a,state,deadline) VALUES(?,?,?,?)')
    .run('fixture',playerId,'{}',deadline);
   assert.deepEqual(await (await post('open',ownerCookie)).json(),{locked:false,generation:2});
   assert.ok(check.prepare("SELECT deadline FROM game_pvp_matches WHERE id='fixture'").get().deadline>deadline);
   assert.equal((await (await get('/api/game',memberCookie)).json()).wallet.coins,432);
  }finally{check.close();}
 }finally{
  await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('owner-only access and hidden player rankings can be lifted without changing saves',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-private-mode-'));
 const {sqlite}=openGameDatabase(join(volume,'gd-lvl-battles.sqlite'));
 const ownerId='1480000000000000001',memberId='1480000000000000002',clientId='1570000000000000000';
 const playerId=crypto.randomUUID(),now=Date.now(),port=await unusedPort(),base='http://127.0.0.1:'+port;
 const variables={GAME_ADMIN_DISCORD_ID:ownerId,GDK_PROFILE_API_KEY:'ab'.repeat(32),GAME_PLAYER_LEADERBOARD_HIDDEN:'1'};
 const session=(id,token)=>{
  sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)')
   .run(createHash('sha256').update(token).digest('hex'),id,now+600_000);
  return '__Host-gdlb-discord-session='+token;
 };
 const ownerSession=session(ownerId,'a'.repeat(64)),memberSession=session(memberId,'b'.repeat(64));
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run(playerId,'discord:'+memberId,JSON.stringify({...newWallet(),coins:432}),now);
 sqlite.prepare('INSERT INTO game_scores(player_id,alias,tier,survivors,turns,score,posted_at) VALUES(?,?,?,?,?,?,?)')
  .run(playerId,'Saved player',2,3,1,25,now);
 sqlite.close();
 const read=(path,cookie,headers={})=>fetch(base+path,{headers:{...headers,...(cookie?{Cookie:cookie}:{})},redirect:'manual'});
 let child;
 try{
  child=await launch(port,volume,clientId,{...variables,GAME_OWNER_ONLY:'1'});
  const gate=await read('/');
  assert.equal(gate.status,401);
  const gatePage=await gate.text();
  assert.match(gatePage,/unofficial Geometry Dash fan game/);
  assert.match(gatePage,/discord\.com/);
  assert.doesNotMatch(gatePage,/Private playtest|id="gameMain"/);
  assert.match(gatePage,/\/title\/menu.js/);
  assert.equal(gate.headers.get('referrer-policy'),'same-origin');
  assert.deepEqual(await (await read('/api/auth/discord/accounts')).json(),{accounts:[],limit:5});
  for(const asset of ['/title/credits.css','/title/art/ice.png','/assets/ui/close.webp','/interface-art/kingdom-panel.svg']){
   assert.equal((await read(asset)).status,200,asset);
  }
  for(const url of ['/title/background.mp4','/title/dominating-boss.mp3','/arcade-audio/music/gdk-menu.mp3']){
   const range=await read(url,null,{Range:'bytes=0-9'});
   assert.equal(range.status,206);
   assert.equal((await range.arrayBuffer()).byteLength,10);
  }
  assert.equal((await read('/?enter=1')).status,401);
  assert.equal((await read('/?enter=1',memberSession)).status,403);
  assert.match(gatePage,/src="\/interface-art\/branding\/winter-logo\.webp"/);
  assert.equal((await read('/interface-art/branding/winter-logo.webp')).headers.get('content-type'),'image/webp');
  assert.equal((await read('/interface-art/branding/winter-icon.png')).headers.get('content-type'),'image/png');
  assert.equal((await read('/health')).status,200);
  assert.equal((await read('/signin-with-discord')).status,303);
  assert.equal((await read('/index.html',memberSession)).status,403);
  assert.equal((await read('/data/start.json',memberSession)).status,403);
  assert.equal((await read('/api/game',null,{'oai-authenticated-user-id':ownerId})).status,401);
  assert.equal((await read('/api/discord/profile?member='+memberId,null,{Authorization:'Bearer '+variables.GDK_PROFILE_API_KEY})).status,401);
  const opened=await read('/',ownerSession);
  assert.equal(opened.status,200);
  assert.equal(opened.headers.get('Cache-Control'),'private, no-store');
  assert.match(await opened.text(),/id="continue"/);
  assert.match(await (await read('/?enter=1',ownerSession)).text(),/id="gameMain"/);
  assert.equal((await read('/app.js',ownerSession)).status,200);
  const board=await read('/api/players',ownerSession);
  assert.equal(board.status,200);
  assert.deepEqual(await board.json(),{rows:[],playerLeaderboardHidden:true,canPost:false});
  assert.equal((await read('/api/players?player='+playerId,ownerSession)).status,404);

  await stop(child);
  child=await launch(port,volume,clientId,{...variables,GAME_OWNER_ONLY:'0'});
  assert.equal((await (await read('/api/game',memberSession)).json()).wallet.coins,432);
  assert.deepEqual((await (await read('/api/players',memberSession)).json()).rows,[]);
  const {profile}=await (await read('/api/game?view=profile',memberSession)).json();
  assert.equal(profile.rank,null);
  assert.equal(profile.rankHidden,true);

  await stop(child);
  child=await launch(port,volume,clientId,{...variables,GAME_OWNER_ONLY:'0',GAME_PLAYER_LEADERBOARD_HIDDEN:'0'});
  const {rows}=await (await read('/api/players',memberSession)).json();
  assert.deepEqual(rows.map(row=>[row.id,row.alias,row.place]),[[playerId,'Saved player',1]]);
 }finally{
  await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('Large game responses compress without caching saves or changing the wallet',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-zip-'));
 const port=await unusedPort();
 let child;
 try{
  child=await launch(port,volume);
  const first=await fetch('http://127.0.0.1:'+port+'/api/game');
  const cookie=first.headers.get('set-cookie').split(';')[0];
  assert.equal(first.headers.get('content-encoding'),null);
  await first.arrayBuffer();
  const wallet=encoding=>new Promise((resolve,reject)=>{
   const req=httpRequest({host:'127.0.0.1',port,path:'/api/game',headers:{cookie,'Accept-Encoding':encoding}},res=>{
    const chunks=[];
    res.on('data',chunk=>chunks.push(chunk));
    res.on('error',reject);
    res.on('end',()=>resolve({body:Buffer.concat(chunks),headers:res.headers}));
   });
   req.on('error',reject);req.end();
  });
  const plain=await wallet('gzip;q=0, identity'),zipped=await wallet('br, gzip');
  assert.equal(plain.headers['content-encoding'],undefined);
  assert.match(zipped.headers.vary,/Accept-Encoding/);
  assert.equal(zipped.headers['cache-control'],'private, no-store');
  assert.equal(zipped.headers['content-encoding'],'gzip');
  assert.ok(zipped.body.length<plain.body.length);
  const a=JSON.parse(plain.body),b=JSON.parse(gunzipSync(zipped.body));
  assert.equal(a.wallet.demonKeys,b.wallet.demonKeys);
  assert.equal(a.saveRevision,b.saveRevision);
 }finally{await stop(child);await rm(volume,{recursive:true,force:true})}
});

test('the HTTP server keeps the wallet and cards across a restart',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-game-volume-'));
 const port=await unusedPort();
 const base='http://127.0.0.1:'+port;
 let child;
 try{
  child=await launch(port,volume);
  const health=await fetch(base+'/health');
  assert.deepEqual(await health.json(),{status:'ok'});
  const page=await fetch(base);
  assert.match(await page.text(),/<title>Geometry Dash Kingdom<\/title>/i);
  const start=await fetch(base+'/api/game',{headers:{'oai-authenticated-user-id':'fixture'}});
  const account=await start.json();
  assert.equal(account.signedIn,false);
  assert.equal(account.accountSignIn,false);
  const header=start.headers.get('set-cookie');
  assert.match(header,/^__Host-gdlb-save=.*HttpOnly.*Secure/i);
  const cookie=header.split(';')[0];
  const body=JSON.stringify({action:'pack.buy',args:{packId:'common',quantity:1},requestId:crypto.randomUUID()});
  const headers={cookie,'Content-Type':'application/json',Origin:publicOrigin};
  const attempt=await fetch(base+'/api/game',{method:'POST',body,headers:{...headers,Origin:'https://other.example'}});
  assert.equal(attempt.status,403);
  assert.equal((await fetch(base+'/api/game',{method:'POST',body,headers})).status,400);
  const {sqlite}=openGameDatabase(join(volume,'gd-lvl-battles.sqlite'));
  try{
   const seed=sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.playerXp',?)").run(playerXpAtLevel(2));
   assert.equal(seed.changes,1);
  }finally{sqlite.close()}
  const bought=await fetch(base+'/api/game',{method:'POST',body,headers});
  assert.equal(bought.status,200);
  assert.equal((await bought.json()).wallet.coins,75);
  await stop(child);
  child=await launch(port,volume);
  const save=await fetch(base+'/api/game',{headers:{cookie}});
  assert.equal((await save.json()).wallet.coins,75);
  const inventory=await fetch(base+'/api/game?view=cards',{headers:{cookie}});
  assert.equal((await inventory.json()).cards.reduce((sum,entry)=>sum+entry.copies,0),coinPackCards);
  const ranks=await fetch(base+'/api/players',{headers:{cookie}});
  assert.equal((await ranks.json()).canPost,true);
 }finally{
  await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('Owner playtest invitations grant and revoke live access, persist on the volume, and preserve verified handles',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-playtest-invites-'));
 const filename=join(volume,'gd-lvl-battles.sqlite');
 const port=await unusedPort(),base='http://127.0.0.1:'+port,client='1570000000000000000';
 const [owner,original,invitee,stranger]=['1480000000000000001','1480000000000000002','1480000000000000003','1480000000000000004'];
 const variables={GAME_ADMIN_DISCORD_ID:owner,GAME_OWNER_ONLY:'1',GAME_PRIVATE_TESTERS:'legacy_handle'};
 const cookie=(id,token)=>[id,'__Host-gdlb-discord-session='+token];
 const sessions=new Map([owner,original,invitee,stranger].map((id,i)=>cookie(id,String(i+1).repeat(64))));
 const {sqlite}=openGameDatabase(filename);
 try{
  const now=Date.now();
  for(const [id,handle] of [[owner,'owner'],[original,'legacy_handle'],[invitee,'new_tester'],[stranger,'stranger']]){
   sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)').run(id,handle,handle);
   sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)').run(
    createHash('sha256').update(sessions.get(id).split('=')[1]).digest('hex'),id,now+600_000);
  }
  assert.equal(privateTesters(sqlite,variables.GAME_PRIVATE_TESTERS).verify(original,'legacy_handle'),true);
 }finally{sqlite.close();}
 const call=(path,id,body,origin=publicOrigin)=>fetch(base+path,{
  redirect:'manual',method:body?'POST':'GET',headers:{Cookie:sessions.get(id)||'',
   ...(body?{Origin:origin,'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body)
 });
 const route='/api/admin/playtest',edit=(target,action='grant',id=owner,origin)=>call(route,id,{target,action},origin);
 let child;
 try{
  child=await launch(port,volume,client,variables);
  assert.equal((await call('/',original)).status,200);
  assert.equal((await call('/',invitee)).status,403);
  assert.equal((await edit(invitee,'grant',original)).status,403);
  assert.equal((await edit(invitee,'grant',owner,'https://elsewhere.example')).status,403);
  assert.equal((await edit('Display names have spaces')).status,400);
  assert.equal((await edit(owner)).status,400);
  assert.equal((await (await call('/api/access',invitee)).json()).restricted,true);
  const invited=await (await edit(' @NEW_TESTER ')).json();
  assert.equal(invited.privateMode,true);
  assert.ok(invited.testers.some(row=>row.target==='@new_tester'&&!row.saved));
  assert.equal((await call('/app.js',invitee)).status,403);
  const pinned=openGameDatabase(filename).sqlite;
  try{
   const rules=privateTesters(pinned,variables.GAME_PRIVATE_TESTERS);
   assert.equal(rules.verify(stranger,'stranger'),false);
   assert.equal(rules.verify(invitee,'new_tester'),true);
   assert.equal(rules.verify(stranger,'new_tester'),false);
  }finally{pinned.close();}
  assert.equal((await call('/data/start.json',invitee)).status,200);
  assert.equal((await (await call('/api/game',invitee)).json()).signedIn,true);
  assert.equal((await call('/api/admin/playtest',invitee)).status,403);
  assert.ok((await (await call(route,owner)).json()).testers.some(row=>row.discordId===invitee&&row.saved));
  assert.equal((await edit(original,'revoke')).status,200);
  assert.equal((await call('/',original)).status,403);
  assert.equal((await edit(stranger)).status,200);
  await stop(child);
  child=await launch(port,volume,client,variables);
  assert.equal((await call('/',original)).status,403);
  assert.equal((await call('/',invitee)).status,200);
  assert.equal((await call('/',stranger)).status,200);
  assert.equal((await edit(invitee,'revoke')).status,200);
  assert.equal((await call('/api/game?view=cards',invitee)).status,403);
  assert.equal((await edit('@new_tester')).status,200);
  assert.equal((await call('/',invitee)).status,200);
 }finally{await stop(child);await rm(volume,{recursive:true,force:true});}
});

const tradePool=createCardPool(path=>JSON.parse(readFileSync(new URL('../web'+path,import.meta.url),'utf8')));

test('the Discord profile bridge requires its key and respects every showcase privacy setting',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-discord-profile-'));
 const {sqlite}=openGameDatabase(join(volume,'gd-lvl-battles.sqlite'));
 const discordId='1570000000000000100',adminId='1570000000000000200',unknownId='1570000000000000300';
 const token='ab'.repeat(32),port=await unusedPort(),base='http://127.0.0.1:'+port;
 const id=crypto.randomUUID(),now=Date.now();
 const [card]=await tradePool('Easy');
 const saved={...newWallet(),playerXp:playerXpAtLevel(8),kingdom:{towerLevel:2,landLevel:1}};
 const insert=sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)');
 insert.run(id,'discord:'+discordId,JSON.stringify(saved),now);
 insert.run(crypto.randomUUID(),'discord:'+adminId,JSON.stringify(saved),now);
 sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)')
  .run(id,card[0],JSON.stringify({id:card[0],row:card,copies:2}));
 const settings=options=>sqlite.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify({...saved,...options}),id);
 let child;
 try{
  child=await launch(port,volume,'1570000000000000000',{GDK_PROFILE_API_KEY:token,GAME_ADMIN_DISCORD_ID:adminId});
  const api=(member=discordId,headers={Authorization:'Bearer '+token},method='GET')=>
   fetch(base+'/api/discord/profile?member='+encodeURIComponent(member),{headers,method});
  assert.equal((await api(discordId,{})).status,401);
  assert.equal((await api(discordId,{Authorization:'Bearer '+'00'.repeat(32)})).status,401);
  assert.equal((await api(discordId,{'oai-authenticated-user-id':discordId,'discord-bot-profile-authorized':'true'})).status,401);
  assert.equal((await api(discordId,undefined,'POST')).status,405);
  assert.equal((await api('Groks')).status,400);
  assert.equal((await api(adminId)).status,404);
  const missing=await (await api(unknownId)).json();
  assert.equal((await fetch(base+'/api/players?player='+id)).status,401);

  const response=await api(),profile=await response.json();
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(Object.keys(profile).sort(),['bestCard','kingdom','stats']);
  assert.equal(profile.stats.level,8);
  assert.equal(profile.stats.unique,1);
  assert.equal(profile.stats.copies,2);
  assert.equal(profile.bestCard.title,card[1]);
  assert.ok(profile.bestCard.basic&&profile.bestCard.signature);
  assert.match(profile.bestCard.art,/^\/(?:assets\/|api\/thumbnail\/)/);
  assert.equal(profile.kingdom.towerLevel,2);
  assert.equal('wallet' in profile,false);

  settings({social:{flexes:'friends'}});
  assert.equal('bestCard' in await (await api()).json(),false);
  settings({shareBestCard:false});
  const cardHidden=await (await api()).json();
  assert.equal('bestCard' in cardHidden,false);
  assert.equal(cardHidden.kingdom.towerLevel,2);
  settings({shareKingdom:false});
  const kingdomHidden=await (await api()).json();
  assert.equal('kingdom' in kingdomHidden,false);
  assert.equal(kingdomHidden.bestCard.title,card[1]);
  settings({profileHidden:true});
  const hidden=await api();
  assert.equal(hidden.status,404);
  assert.equal(hidden.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(await hidden.json(),missing);
  settings({});
  sqlite.prepare('UPDATE game_profiles SET banned_at=? WHERE player_id=?').run(now,id);
  assert.equal((await api()).status,404);
 }finally{
  await stop(child);
  sqlite.close();
  await rm(volume,{recursive:true,force:true});
 }
});

function tradeFixture(t){
 const {DB,sqlite}=openGameDatabase(':memory:');
 t.after(()=>sqlite.close());
 const adminDiscordId='1490000000000000000',insertPlayer=sqlite.prepare(
  'INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)');
 const insertDiscord=sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)');
 const insertCard=sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)');
 let players=0;
 const player=(username,level=15,{admin=false,wallet={}}={})=>{
  const account={id:crypto.randomUUID(),discord:admin?adminDiscordId:String(1490000000000000000n+BigInt(++players))};
  insertPlayer.run(account.id,'discord:'+account.discord,JSON.stringify({...newWallet(),playerXp:playerXpAtLevel(level),...wallet}),Date.now());
  insertDiscord.run(account.discord,username,username[0].toUpperCase()+username.slice(1));
  return account;
 };
 const call=(account,path='/api/game',body,origin=publicOrigin)=>worker.fetch(new Request(publicOrigin+path,{
  method:body?'POST':'GET',headers:body?{Origin:origin,'Content-Type':'application/json'}:undefined,
  body:body?JSON.stringify(body):undefined
 }),{DB,guestOnly:true,discordEnabled:true,discordUser:account?.discord,adminDiscordId});
 const json=async(account,path,body,status=200,origin)=>{
  const response=await call(account,path,body,origin),data=await response.json();
  assert.equal(response.status,status,JSON.stringify(data));
  return data;
 };
 const read=(account,view,params={},status)=>json(account,'/api/trades?'+new URLSearchParams({view,...params}),undefined,status);
 const send=(account,action,args,status,requestId=crypto.randomUUID())=>json(account,'/api/trades',{action,args,requestId},status);
 const command=(account,action,args,status)=>json(account,'/api/game',{action,args,requestId:crypto.randomUUID()},status);
 const card=(account,row,copies,holoCopies=0,antimatterCopies=0)=>insertCard.run(account.id,row[0],
  JSON.stringify({id:row[0],row,copies,holoCopies,antimatterCopies}));
 const owned=(account,id)=>JSON.parse(sqlite.prepare('SELECT card FROM game_cards WHERE player_id=? AND level_id=?').get(account.id,id).card);
 return {sqlite,player,call,json,read,send,command,card,owned};
}
const tradeLine=(row,finish='standard',count=1)=>({id:row[0],finish,count});

test('Thanks for playing gives existing saves ten keys exactly once, including offline and legacy wallets',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'gdk-gift-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const file=join(dir,'game.sqlite');
 const before=openGameDatabase(file).sqlite;
 // Recreate a database immediately before the gift migration.
 before.exec("DROP TABLE game_thanks_gifts; DELETE FROM game_schema_migrations WHERE name='0042_thanks_for_playing.sql'");
 const save=(sql,id,wallet)=>sql.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run(id,'discord:'+id,JSON.stringify(wallet),123);
 const current={...newWallet(),demonKeys:7,demonBanner:{pity:{elite:3}},pending:{cards:[3]},profileHidden:true};
 save(before,'active',current);
 save(before,'offline',{...newWallet(),campaign:{1:true}});
 save(before,'full',{...newWallet(),demonKeys:Number.MAX_SAFE_INTEGER,demonBanner:{}});
 before.close();
 const {DB,sqlite}=openGameDatabase(file);
 save(sqlite,'late',newWallet());
 const read=(db,id)=>JSON.parse(db.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(id).wallet);
 sqlite.exec("CREATE TEMP TRIGGER fail_notice BEFORE INSERT ON game_notifications BEGIN SELECT RAISE(ABORT,'receipt failure'); END");
 assert.throws(()=>deliverThanksGifts(DB),/receipt failure/);
 assert.deepEqual(read(sqlite,'active'),current);
 sqlite.exec('DROP TRIGGER fail_notice');
 assert.deepEqual(deliverThanksGifts(DB),{paid:2,pending:1});
 assert.deepEqual(read(sqlite,'active'),{...current,demonKeys:17});
 assert.equal(read(sqlite,'offline').demonKeys,50);
 assert.equal(read(sqlite,'full').demonKeys,Number.MAX_SAFE_INTEGER);
 assert.equal((await playerNotifications(DB,'full')).unread,0);
 const inbox=await playerNotifications(DB,'active');
 assert.equal(inbox.unread,1);
 assert.equal(inbox.list[0].kind,'thanks-for-playing');
 assert.equal((await playerNotifications(DB,'active',{id:inbox.list[0].id})).unread,0);
 sqlite.exec("DELETE FROM game_notifications WHERE player_id='active'; UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',5) WHERE player_id='full'");
 sqlite.close();
 const again=openGameDatabase(file);
 t.after(()=>again.sqlite.close());
 assert.deepEqual(deliverThanksGifts(again.DB),{paid:1,pending:0});
 assert.deepEqual(deliverThanksGifts(again.DB),{paid:0,pending:0});
 assert.equal(read(again.sqlite,'full').demonKeys,15);
 assert.equal(read(again.sqlite,'active').demonKeys,17);
 assert.equal(read(again.sqlite,'offline').demonKeys,50);
 assert.deepEqual(read(again.sqlite,'late'),newWallet());
 assert.equal((await playerNotifications(again.DB,'late')).unread,0);
 assert.equal((await playerNotifications(again.DB,'offline')).unread,1);
});

test('Friend alerts follow actual requests, replies, cancellations and removals exactly once',async t=>{
 const f=tradeFixture(t),a=f.player('violet'),b=f.player('green'),c=f.player('blue');
 const act=(from,to,action,status=200)=>f.json(from,'/api/social',{action,player:to.id},status);
 const inbox=(who,body)=>f.json(who,'/api/game?view=notifications',body);
 await act(a,b,'request');await act(a,b,'request');
 const first=await inbox(b);
 assert.equal(first.unread,1);
 assert.equal(first.list[0].kind,'friend-request');
 assert.equal(first.list[0].playerName,'Violet');
 assert.equal((await inbox(c,{id:first.list[0].id})).unread,0);
 assert.equal((await inbox(b)).unread,1);
 await act(a,b,'accept',409);
 await act(b,a,'decline');await act(b,a,'decline',409);
 assert.equal((await inbox(b)).unread,0);
 assert.deepEqual((await inbox(a)).list.map(n=>n.kind),['friend-declined']);
 await act(a,b,'request');await act(a,b,'cancel');
 assert.equal((await inbox(b)).list[0].kind,'friend-cancelled');
 assert.equal((await inbox(b)).unread,1);
 await act(a,b,'request');await act(b,a,'accept');
 assert.equal((await inbox(a)).list[0].kind,'friend-accepted');
 await act(b,a,'remove');
 assert.equal((await inbox(a)).list[0].kind,'friend-removed');
 await act(a,b,'request');await act(b,a,'request');
 assert.deepEqual((await inbox(a)).list.map(n=>n.kind),['friend-accepted','friend-removed','friend-accepted','friend-declined']);
 assert.equal((await inbox(a,{through:(await inbox(a)).list[0].id})).unread,0);
 await f.json(c,'/api/social',{action:'settings',settings:{requests:false}});
 await act(a,c,'request',403);
 assert.equal((await inbox(c)).unread,0);
});

test('Online status tracks live tabs, persists DND without losing alerts and respects offline and private profiles',async t=>{
 const f=tradeFixture(t),a=f.player('sun'),b=f.player('rain'),c=f.player('fog',15,{wallet:{profileHidden:true}});
 const route='/api/game?view=notifications',first=crypto.randomUUID(),second=crypto.randomUUID(),viewer=crypto.randomUUID();
 const ping=(who,tab,params={},status=200)=>f.json(who,route,{presence:{active:true,tab,...params}},status);
 const read=async()=> (await ping(b,viewer,{watch:[a.id,c.id]})).presence.statuses;
 assert.deepEqual(await read(),{});
 await ping(c,first);await ping(a,first);await ping(a,second);
 assert.deepEqual(await read(),{[a.id]:'online'});
 await ping(a,first,{active:false});
 assert.equal((await read())[a.id],'online');
 await ping(a,second,{mode:'dnd'});
 assert.deepEqual(await read(),{[a.id]:'dnd'});
 await f.json(b,'/api/social',{action:'request',player:a.id});
 assert.equal((await ping(a,second)).unread,1);
 await ping(a,second,{active:false});
 assert.deepEqual(await read(),{});
 assert.equal((await ping(a,first)).presence.mode,'dnd');
 await ping(a,first,{mode:'offline'});
 await ping(a,second);
 assert.deepEqual(await read(),{});
 await ping(a,second,{mode:'online'});
 await ping(a,second,{mode:'other'},400);
 await ping(a,second,{watch:['invalid']},400);
 await ping(a,second,{watch:Array(101).fill(b.id)},400);
 assert.equal((await f.call(a,route,{presence:{active:true,tab:second,mode:'dnd'}},'https://elsewhere.example')).status,403);
 assert.deepEqual(await read(),{[a.id]:'online'});
 f.sqlite.prepare('UPDATE game_presence_tabs SET seen=? WHERE player_id=?').run(Date.now()-61000,a.id);
 assert.deepEqual(await read(),{});
 assert.equal(f.sqlite.prepare('SELECT revision FROM game_profiles WHERE player_id=?').get(a.id).revision,0);
});

test('profile, inventory and trade reads follow independent social visibility and revoked friendships',async t=>{
 const f=tradeFixture(t),owner=f.player('collector',15,{wallet:{achievements:{'mine-100':1}}}),viewer=f.player('visitor');
 const [a,b]=await tradePool('Easy');
 f.card(owner,a,2);f.card(viewer,b,2);
 const social=(who,body)=>f.json(who,'/api/social',body);
 const profile=(source='')=>'/api/players?player='+owner.id+source;
 const inventory='/api/social?view=inventory&player='+owner.id;
 const tradeSide=(side,status)=>f.read(viewer,'collection',{id:owner.id,side},status);
 const offer={player:owner.id,offered:[tradeLine(b)],requested:[tradeLine(a)]};
 await social(owner,{action:'settings',settings:{inventory:'friends',flexes:'friends',badges:'private'}});
 await social(viewer,{action:'request',player:owner.id});
 for(const source of ['','&source=social']){
  const overview=await f.json(viewer,profile(source));
  assert.equal(overview.showcases.bestCard,false);
  assert.deepEqual(overview.stats.badges,[]);
  await f.json(viewer,profile(source)+'&view=best-card',undefined,404);
 }
 await f.json(viewer,inventory,undefined,403);
 assert.equal((await f.read(viewer,'partner',{id:owner.id})).canBrowse,false);
 await tradeSide('get',403);
 assert.equal((await tradeSide('give')).cards.some(c=>'recipientKnown' in c),false);
 await f.send(viewer,'propose',offer,403);
 await social(owner,{action:'accept',player:viewer.id});
 assert.ok((await f.json(viewer,inventory)).cards.some(c=>c.id===a[0]));
 assert.equal((await f.json(viewer,profile()+'&view=best-card')).bestCard.id,a[0]);
 assert.equal((await f.read(viewer,'partner',{id:owner.id})).canBrowse,true);
 assert.ok((await tradeSide('get')).cards.length);
 assert.deepEqual((await f.json(viewer,profile())).stats.badges,[]);
 await social(owner,{action:'settings',settings:{badges:'friends'}});
 assert.ok((await f.json(viewer,profile('&source=social'))).stats.badges.length);
 const {trade}=await f.send(viewer,'propose',offer);
 await social(owner,{action:'remove',player:viewer.id});
 await f.json(viewer,inventory,undefined,403);
 await tradeSide('get',403);
 await f.json(viewer,profile('&source=social')+'&view=best-card',undefined,404);
 assert.deepEqual((await f.json(viewer,profile())).stats.badges,[]);
 const {trade:receipt}=await f.read(viewer,'detail',{id:trade.id});
 assert.equal(receipt.give[0].id,b[0]);
 assert.equal('newCopies' in receipt.give[0],false);
 await social(owner,{action:'settings',settings:{inventory:'anyone',flexes:'private'}});
 assert.ok((await f.json(viewer,inventory)).cards.length);
 await f.json(viewer,profile()+'&view=best-card',undefined,404);
 assert.equal((await f.json(owner,profile()+'&view=best-card')).bestCard.id,a[0]);
});

test('Achievement counts report saved stage ownership without revealing player profiles',async t=>{
 const now=Date.now();
 t.mock.timers.enable({apis:['Date'],now});
 const f=tradeFixture(t),path='/api/game?view=achievement-stats';
 const wood={'opened-packs:1':now};
 const a=f.player('reader',15,{wallet:{achievements:{...wood,'opened-packs:2':now,unknown:now}}});
 f.player('hidden',15,{wallet:{profileHidden:true,achievements:wood}});
 const c=f.player('newcomer');
 const banned=f.player('banned',15,{wallet:{achievements:wood}});
 f.sqlite.prepare('UPDATE game_profiles SET banned_at=? WHERE player_id=?').run(now,banned.id);
 f.player('owner',20,{admin:true,wallet:{achievements:{...wood,'opened-packs:2':now}}});
 f.sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run(crypto.randomUUID(),'guest:fixture',JSON.stringify({achievements:wood}),now);
 const expected={players:3,earned:{'opened-packs:1':2,'opened-packs:2':1}};
 assert.deepEqual(await f.json(a,path),{'achievement-stats':expected});
 await f.json(null,path,undefined,401);
 await f.json(banned,path,undefined,403);
 f.sqlite.prepare('UPDATE game_profiles SET wallet=json_set(wallet,\'$.achievements\',json(?)) WHERE player_id=?')
  .run(JSON.stringify(wood),c.id);
 assert.deepEqual(await f.json(c,path),{'achievement-stats':expected});
 t.mock.timers.tick(30_001);
 assert.deepEqual(await f.json(c,path),{'achievement-stats':{players:3,earned:{...expected.earned,'opened-packs:1':3}}});
});

test('Trading matches usernames, honors receive floors, and exchanges exact finishes once',async t=>{
 const f=tradeFixture(t),a=f.player('merchant'),b=f.player('dash_mina',16),c=f.player('lowlevel',14);
 const [easy,elsewhere]=await tradePool('Easy');
 f.card(a,easy,4,3);f.card(b,elsewhere,1,0,1);
 assert.deepEqual((await f.read(a,'overview')).settings,{enabled:true,minimum:0});
 assert.equal((await f.read(c,'find',{q:'mina'},403)).error,'Only level 15+ people can trade.');
 assert.deepEqual((await f.read(a,'find',{q:'@DASH_MINA'})).players.map(p=>p.id),[b.id]);
 assert.deepEqual((await f.read(a,'find',{q:'lowlevel'})).players,[]);
 assert.deepEqual((await f.read(a,'find',{q:'merchant'})).players,[]);
 await f.command(b,'trade.settings',{enabled:false,minimum:0});
 assert.deepEqual((await f.read(a,'find',{q:'mina'})).players,[]);
 await f.read(a,'collection',{id:b.id,side:'get'},403);
 await f.command(b,'trade.settings',{enabled:true,minimum:10});
 assert.deepEqual((await f.read(a,'partner',{id:b.id})).minimum,{give:10,get:0});
 assert.deepEqual((await f.read(a,'collection',{id:b.id,side:'give'})).cards,[]);
 const args={player:b.id,offered:[tradeLine(easy,'holo',3)],requested:[tradeLine(elsewhere,'antimatter')]};
 await f.send(a,'propose',args,409);
 await f.command(b,'trade.settings',{enabled:true,minimum:0});
 const collection=await f.read(a,'collection',{id:b.id,side:'get',q:String(elsewhere[0]),finish:'antimatter'});
 assert.equal(collection.cards.length,1);
 assert.equal(collection.cards[0].finish,'antimatter');
 assert.ok(collection.cards[0].hp>0&&collection.cards[0].attack>0&&collection.cards[0].signature);
 assert.deepEqual(collection.cards[0].market,{value:null,demand:0,samples:0});
 await f.send(a,'propose',{...args,offered:[tradeLine(easy,'holo',4)]},409);
 const requestId=crypto.randomUUID(),created=await f.send(a,'propose',args,200,requestId);
 assert.equal((await f.send(a,'propose',args,200,requestId)).trade.id,created.trade.id);
 const {id}=created.trade;
 assert.equal((await f.read(a,'outgoing')).trades.length,1);
 assert.equal((await f.read(b,'incoming')).trades[0].giveCount,1);
 assert.equal((await f.read(a,'quotes',{id:elsewhere[0]})).quotes.antimatter.demand,1);
 await f.read(f.player('stranger'),'detail',{id},404);
 await f.send(a,'accept',{id},403);
 await f.command(b,'trade.settings',{enabled:false,minimum:0});
 await f.send(b,'accept',{id},403);
 await f.command(b,'trade.settings',{enabled:true,minimum:0});
 const receipts=await Promise.all([f.send(b,'accept',{id}),f.send(b,'accept',{id})]);
 assert.deepEqual(receipts[0],receipts[1]);
 assert.equal(receipts[0].trade.status,'completed');
 assert.equal(receipts[0].trade.give[0].finish,'antimatter');
 assert.equal(receipts[0].trade.get[0].finish,'holo');
 assert.equal(f.owned(a,easy[0]).copies,1);
 assert.equal(f.owned(a,easy[0]).holoCopies,0);
 assert.equal(f.owned(a,elsewhere[0]).antimatterCopies,1);
 assert.equal(f.owned(b,elsewhere[0]).copies,0);
 assert.equal(f.owned(b,easy[0]).holoCopies,3);
 assert.equal((await f.json(a)).wallet.cardsRevision,1);
 assert.equal((await f.read(a,'history')).trades[0].id,id);
 assert.equal((await f.read(a,'detail',{id})).trade.give[0].finish,'holo');
 assert.equal((await f.read(a,'outgoing')).trades.length,0);
});

test('Trade discoveries follow each recipient, aggregate finishes and freeze at acceptance',async t=>{
 const f=tradeFixture(t),sender=f.player('cedar'),recipient=f.player('maple');
 const [offer,want]=await tradePool('Easy');
 f.card(sender,offer,3,1);f.card(recipient,want,5);
 const args={player:recipient.id,offered:[tradeLine(offer,'standard',2),tradeLine(offer,'holo')],requested:[tradeLine(want,'standard',5)]};
 const {trade}=await f.send(sender,'propose',args);
 assert.deepEqual(trade.give.map(card=>card.newCopies),[1,0]);
 assert.equal(trade.get[0].newCopies,1);
 const picker=await f.read(sender,'collection',{id:recipient.id,side:'get',q:String(want[0])});
 assert.equal(picker.cards[0].recipientKnown,false);
 // Discovered and spent during the open offer. A zero-copy index entry still counts.
 f.card(sender,want,0);
 const incoming=(await f.read(recipient,'detail',{id:trade.id})).trade;
 assert.deepEqual(incoming.get.map(card=>card.newCopies),[1,0]);
 assert.equal(incoming.give[0].newCopies,0);
 const {trade:receipt}=await f.send(recipient,'accept',{id:trade.id});
 assert.deepEqual(receipt.get.map(card=>[card.newCopies,card.count-card.newCopies]),[[1,1],[0,1]]);
 assert.equal(receipt.give[0].newCopies,0);
 const history=(await f.read(sender,'detail',{id:trade.id})).trade;
 assert.deepEqual(history.give,receipt.get);
 assert.deepEqual(history.get,receipt.give);
 assert.equal((await f.send(recipient,'accept',{id:trade.id})).trade.get[0].newCopies,1);
});

test('Trade previews and receipts distinguish newly acquired Holo and Antimatter finishes',async t=>{
 const f=tradeFixture(t),buyer=f.player('foil_buyer'),seller=f.player('foil_seller');
 const [wanted,payment]=await tradePool('Easy');
 f.card(buyer,wanted,2,1);f.card(buyer,payment,1,0,1);
 f.card(seller,wanted,3,1,1);
 const browse=await f.read(buyer,'collection',{id:seller.id,side:'get',q:String(wanted[0])});
 assert.deepEqual(Object.fromEntries(browse.cards.map(card=>[card.finish,
  [card.recipientKnown,card.recipientOwnsCard,card.recipientFinishKnown]])),
 {standard:[true,true,true],holo:[true,true,true],antimatter:[true,true,false]});
 const wantedMoves=arenaLoadout(wanted).map(slot=>({id:slot.id,label:slot.label,...arenaMoveSummary(slot)}));
 assert.deepEqual(browse.cards[0].moves,JSON.parse(JSON.stringify(wantedMoves)));
 const {trade}=await f.send(buyer,'propose',{player:seller.id,offered:[tradeLine(payment,'antimatter')],requested:[tradeLine(wanted,'antimatter')]});
 assert.equal(trade.get[0].newCopies,0);
 assert.equal(trade.get[0].recipientFinishKnown,false);
 assert.deepEqual(trade.get[0].moves,browse.cards[0].moves);
 const {trade:receipt}=await f.send(seller,'accept',{id:trade.id,overlapConfirmed:0});
 assert.equal(f.owned(buyer,wanted[0]).antimatterCopies,1);
 assert.equal(receipt.give[0].recipientFinishKnown,false);
 assert.deepEqual(receipt.give[0].moves,browse.cards[0].moves);
 assert.equal((await f.read(buyer,'detail',{id:trade.id})).trade.get[0].recipientFinishKnown,false);
 assert.ok(trade.totals.give>0&&trade.totals.get>0);
});

test('Older receipts use dated evidence for duplicate labels and keep unknown discoveries unmarked',async t=>{
 const f=tradeFixture(t),a=f.player('fern'),b=f.player('oak');
 const [left,right]=await tradePool('Easy');f.card(a,left,1);f.card(b,right,1);
 const {trade}=await f.send(a,'propose',{player:b.id,offered:[tradeLine(left)],requested:[tradeLine(right)]});
 const receipt=(await f.send(b,'accept',{id:trade.id})).trade;
 f.sqlite.prepare(`UPDATE game_trades SET offered=json_remove(offered,'$[0].newCopies','$[0].moves'),
  requested=json_remove(requested,'$[0].newCopies','$[0].moves') WHERE trade_id=?`).run(trade.id);
 const opening=f.sqlite.prepare("INSERT INTO game_gacha_history(player_id,opening_id,opened_at,source,opening) VALUES(?,?,?,'packs',?)");
 opening.run(b.id,crypto.randomUUID(),receipt.resolvedAt-1,JSON.stringify({rows:[left]}));
 opening.run(a.id,crypto.randomUUID(),receipt.resolvedAt+1,JSON.stringify({rows:[right]}));
 const {trade:old}=await f.read(a,'detail',{id:trade.id});
 assert.equal(old.give[0].newCopies,0);
 assert.equal(old.get[0].newCopies,undefined);
 const legacyMoveDetails=tradeCardHTML(old.get[0],()=>'',undefined,true);
 assert.ok(legacyMoveDetails.includes('<b>'+old.get[0].basic+'</b>'));
 assert.ok(legacyMoveDetails.includes('<b>'+old.get[0].signature+'</b>'));
});

test('A four-to-one trade can be sent and accepted in either direction',async t=>{
 const f=tradeFixture(t),[card]=await tradePool('Easy');
 for(const reverse of [false,true]){
  const a=f.player('standard_'+reverse),b=f.player('holo_'+reverse);
  f.card(a,card,3);f.card(b,card,4,4);
  const [from,to]=reverse?[b,a]:[a,b];
  const propose=(count,status)=>{
   const standard=tradeLine(card,'standard',count),holo=tradeLine(card,'holo',4);
   return f.send(from,'propose',{player:to.id,offered:[reverse?holo:standard],requested:[reverse?standard:holo]},status);
  };
  await propose(2,409);
  const {trade}=await propose(3,200);
  assert.equal((await f.send(to,'accept',{id:trade.id})).trade.status,'completed');
  assert.equal(f.owned(a,card[0]).holoCopies,4);
  assert.equal(f.owned(b,card[0]).copies,3);
 }
});

test('Trade values block lopsided requests and recheck saved offers before any transfer',async t=>{
 const f=tradeFixture(t),a=f.player('balance_a'),b=f.player('balance_b');
 const [give,get]=await tradePool('Easy'),[rare]=await tradePool('Extreme Demon');
 f.card(a,give,2);f.card(b,get,3);f.card(b,rare,1,0,1);
 for(const [give,get] of [[2500,10000],[10000,2500]]){
  assert.deepEqual(tradeBalance(give,get),{allowed:true,gap:75,shortfall:0});
 }
 for(const [give,get] of [[2499,10000],[10000,2499],[2500,10001]]){
  const result=tradeBalance(give,get);
  assert.equal(result.allowed,false);
  assert.equal(result.shortfall,1);
 }
 assert.equal(tradeBalance(0,10000).allowed,false);
 assert.equal(tradeSearchTerm(' balance_b '),'@balance_b');
 assert.equal(tradeSearchTerm(b.discord),b.discord);
 assert.equal(tradeSearchTerm('<@!'+b.discord+'>'),b.discord);
 assert.equal(tradeSearchTerm('Some Display Name'),'Some Display Name');
 assert.deepEqual((await f.read(a,'find',{q:'balance_b'})).players.map(player=>player.id),[b.id]);
 const args={player:b.id,offered:[tradeLine(give,'standard',2)],requested:[tradeLine(get,'standard',2)]};
 const attempted=await f.send(a,'propose',{...args,requested:[{...tradeLine(rare,'antimatter'),basePower:0,market:{value:0}}]},409);
 assert.match(attempted.error,/within 75% in trade value/);
 const {trade}=await f.send(a,'propose',args);
 assert.equal(trade.expiresAt-trade.createdAt,48*86_400_000);
 assert.deepEqual(readRoute('#trading/trade/'+trade.id),{section:'trading',tier:'trading',trade:trade.id});
 const stale=[{...trade.get[0],id:rare[0],count:1,finish:'antimatter',paperCopies:[{key:'antimatter:u1'}]}];
 f.sqlite.prepare('UPDATE game_trades SET requested=? WHERE trade_id=?').run(JSON.stringify(stale),trade.id);
 const rejected=await f.send(b,'accept',{id:trade.id},409);
 assert.match(rejected.error,/within 75% in trade value/);
 assert.equal(f.owned(a,give[0]).copies,2);
 assert.equal(f.owned(b,rare[0]).antimatterCopies,1);
 assert.equal((await f.read(b,'detail',{id:trade.id})).trade.status,'pending');
 f.sqlite.prepare('UPDATE game_trades SET expires_at=? WHERE trade_id=?').run(Date.now()-1,trade.id);
 assert.deepEqual((await f.read(b,'incoming')).trades,[]);
 assert.deepEqual((await f.read(a,'outgoing')).trades,[]);
 assert.equal((await f.read(b,'history')).trades[0].status,'expired');
 assert.match((await f.send(b,'accept',{id:trade.id},409)).error,/already expired/);
});

test('Competing offers cannot exchange the same copy twice and unresolved offers can close',async t=>{
 const f=tradeFixture(t),[give,get,newCard]=await tradePool('Normal');
 const sender=f.player('sender',15,{wallet:{squad:[give[0]],training:{[give[0]]:{xp:500}}}}),a=f.player('first'),b=f.player('second');
 f.card(sender,give,1);f.card(a,get,1);f.card(b,get,1);
 const proposal=(target,overlapConfirmed=0)=>f.send(sender,'propose',{player:target.id,offered:[tradeLine(give)],
  requested:[tradeLine(get)],overlapConfirmed});
 const {trade:offerA}=await proposal(a);
 assert.deepEqual(await proposal(b),{conflictParties:1});
 const {trade:offerB}=await proposal(b,1);
 assert.deepEqual(await f.send(a,'accept',{id:offerA.id,overlapConfirmed:0}),{conflictParties:1});
 const accept=(account,id)=>f.call(account,'/api/trades',{action:'accept',args:{id,overlapConfirmed:1},requestId:crypto.randomUUID()});
 const results=await Promise.all([accept(a,offerA.id),accept(b,offerB.id)]);
 assert.deepEqual(results.map(res=>res.status).sort(),[200,409]);
 const wallet=(await f.json(sender)).wallet;
 assert.deepEqual(wallet.squad,[]);
 assert.equal(wallet.training[give[0]],undefined);
 const recipient=results[0].ok?a:b;
 assert.equal((await f.json(recipient)).wallet.training[give[0]].xp,500);
 assert.equal(f.owned(sender,give[0]).copies,0);
 assert.equal(f.owned(sender,get[0]).copies,1);
 assert.equal(Number(f.owned(a,get[0]).copies===0)+Number(f.owned(b,get[0]).copies===0),1);
 const open=results[0].ok?offerB:offerA,loser=results[0].ok?b:a;
 assert.equal((await f.read(loser,'status',{id:open.id})).status,'late');
 assert.equal((await f.read(sender,'detail',{id:open.id})).trade.status,'late');
 assert.deepEqual((await f.read(loser,'incoming')).trades,[]);
 assert.equal((await f.read(loser,'history')).trades[0].status,'late');
 assert.match((await f.send(loser,'decline',{id:open.id},409)).error,/Too late/);
 await f.read(recipient,'status',{id:open.id},404);
 const returned=await f.send(sender,'propose',{player:loser.id,offered:[tradeLine(get)],requested:[tradeLine(get,'holo')]},409);
 assert.match(returned.error,/no longer available/);
 f.card(loser,newCard,1);
 const fresh=(await f.send(sender,'propose',{player:loser.id,offered:[tradeLine(get)],requested:[tradeLine(newCard)]})).trade;
 assert.equal((await f.send(sender,'cancel',{id:fresh.id})).trade.status,'cancelled');
 const expired=(await f.send(sender,'propose',{player:loser.id,offered:[tradeLine(get)],requested:[tradeLine(newCard)]})).trade;
 f.sqlite.prepare('UPDATE game_trades SET expires_at=? WHERE trade_id=?').run(Date.now()-1,expired.id);
 await f.send(loser,'accept',{id:expired.id},409);
 assert.equal((await f.read(loser,'detail',{id:expired.id})).trade.status,'expired');
});

test('Trade conflicts follow exact copies and deduplicate parties across incoming and outgoing trades',async t=>{
 const f=tradeFixture(t),seller=f.player('overlap_seller'),first=f.player('overlap_first'),
  second=f.player('overlap_second'),third=f.player('overlap_third');
 const [held,payment]=await tradePool('Easy');
 f.card(seller,held,2);f.card(first,payment,1);f.card(second,payment,1);f.card(third,payment,2);
 const line=(row,key)=>({...tradeLine(row),keys:['standard:u'+key]});
 const sameCopy=await f.send(seller,'propose',{player:first.id,offered:[line(held,1)],requested:[line(payment,1)],overlapConfirmed:0});
 const buy=(player,key,overlapConfirmed=0)=>f.send(player,'propose',{player:seller.id,offered:[line(payment,1)],
  requested:[line(held,key)],overlapConfirmed});
 const reverse=await buy(first,1,1);
 assert.equal(reverse.trade.status,'pending');
 const differentCopy=await buy(second,2);
 assert.equal(differentCopy.trade.status,'pending');
 assert.deepEqual(await buy(third,1),{conflictParties:1});
 assert.deepEqual(await buy(third,2),{conflictParties:1});
 const bundle=await f.send(third,'propose',{player:seller.id,offered:[tradeLine(payment,'standard',2)],
  requested:[{...tradeLine(held,'standard',2),keys:['standard:u1','standard:u2']}],overlapConfirmed:0});
 assert.deepEqual(bundle,{conflictParties:2});
 const picked=await f.read(third,'collection',{side:'get',id:seller.id,q:String(held[0]),finish:'standard'});
 assert.equal(picked.cards[0].tradingParties,2);
 assert.deepEqual(picked.cards[0].copyTradingParties,{'standard:u1':1,'standard:u2':1});
 assert.deepEqual((await f.read(third,'outgoing')).trades,[]);
 const legacy=await f.send(third,'propose',{player:seller.id,offered:[line(payment,1)],requested:[line(held,1)]},409);
 assert.equal(legacy.conflictParties,1);
 await f.send(seller,'accept',{id:reverse.trade.id,overlapConfirmed:1});
 assert.equal((await f.read(first,'detail',{id:sameCopy.trade.id})).trade.status,'late');
 assert.equal((await f.read(second,'detail',{id:differentCopy.trade.id})).trade.status,'pending');
 const other=await f.send(seller,'accept',{id:differentCopy.trade.id,overlapConfirmed:0});
 assert.equal(other.trade.status,'completed');
});

test('Simultaneous initial proposals require confirmation after the first one wins the write',async t=>{
 const f=tradeFixture(t),sender=f.player('concurrent_copy'),a=f.player('concurrent_a'),b=f.player('concurrent_b');
 const [give,get]=await tradePool('Easy');
 f.card(sender,give,1);f.card(a,get,1);f.card(b,get,1);
 const submit=target=>f.send(sender,'propose',{player:target.id,offered:[tradeLine(give)],
  requested:[tradeLine(get)],overlapConfirmed:0});
 const results=await Promise.all([submit(a),submit(b)]);
 assert.equal(results.filter(result=>result.trade?.status==='pending').length,1);
 assert.equal(results.filter(result=>result.conflictParties===1).length,1);
 assert.equal((await f.read(sender,'outgoing')).trades.length,1);
});

test('Counter offers replace pending trades once and accept only disclosed copies of a private inventory',async t=>{
 const f=tradeFixture(t),sender=f.player('private_counter',15,{wallet:{social:{inventory:'private'}}}),
  recipient=f.player('counter_recipient'),stranger=f.player('counter_stranger');
 const [left,right]=await tradePool('Easy');
 const line=(row,key)=>({...tradeLine(row),keys:['standard:u'+key]});
 f.card(sender,left,2);f.card(recipient,right,2);
 const {trade}=await f.send(sender,'propose',{player:recipient.id,offered:[line(left,1)],requested:[line(right,1)]});
 const args={id:trade.id,offered:[line(right,2)],requested:[line(left,1)],message:'  I can offer this print instead.  ',overlapConfirmed:0};
 await f.send(stranger,'counter',args,404);
 await f.send(sender,'counter',args,403);
 await f.send(recipient,'counter',{...args,message:'x'.repeat(281)},400);
 await f.send(recipient,'counter',{...args,requested:[line(left,2)]},403);
 const requestId=crypto.randomUUID();
 const [first,second]=await Promise.all([f.send(recipient,'counter',args,200,requestId),f.send(recipient,'counter',args,200,requestId)]);
 assert.deepEqual(first,second);
 const counter=first.trade;
 assert.equal(counter.counterOf,trade.id);
 assert.equal(counter.message,'I can offer this print instead.');
 assert.equal(counter.give[0].paperCopies[0].key,'standard:u2');
 const previous=(await f.read(sender,'detail',{id:trade.id})).trade;
 assert.equal(previous.status,'cancelled');
 assert.equal(previous.counteredBy,counter.id);
 assert.equal((await f.read(sender,'incoming')).trades[0].id,counter.id);
 await f.send(recipient,'accept',{id:trade.id},409);
 await f.send(recipient,'counter',args,409);
 assert.equal((await f.send(sender,'accept',{id:counter.id,overlapConfirmed:0})).trade.status,'completed');
});

test('Accepting an offer and countering it concurrently commit only one outcome',async t=>{
 const f=tradeFixture(t),sender=f.player('race_original'),recipient=f.player('race_counter'),[left,right]=await tradePool('Easy');
 f.card(sender,left,1);f.card(recipient,right,1);
 const {trade}=await f.send(sender,'propose',{player:recipient.id,offered:[tradeLine(left)],requested:[tradeLine(right)]});
 const attempt=(action,args)=>f.call(recipient,'/api/trades',{action,args,requestId:crypto.randomUUID()});
 const results=await Promise.all([attempt('accept',{id:trade.id,overlapConfirmed:0}),
  attempt('counter',{id:trade.id,offered:[tradeLine(right)],requested:[tradeLine(left)],overlapConfirmed:0})]);
 assert.deepEqual(results.map(res=>res.status).sort(),[200,409]);
 const won=results[0].ok;
 assert.equal((await f.read(sender,'detail',{id:trade.id})).trade.status,won?'completed':'cancelled');
 assert.equal((await f.read(sender,'incoming')).trades.length,won?0:1);
 assert.equal(f.owned(sender,left[0]).copies,won?0:1);
});

test('Market prices need five trading pairs, respond to overpayment, and stay separate by finish',async t=>{
 const f=tradeFixture(t),sender=f.player('market_seller'),buyers=['alex','blair','casey','dara','elliot','frank'].map(name=>f.player(name));
 const card=(await tradePool('Extreme Demon')).at(-1),[offers]=await tradePool('Medium Demon');
 f.card(sender,card,7);for(const buyer of buyers)f.card(buyer,offers,20);
 const exchange=async(buyer,count=9)=>{
  const {trade}=await f.send(buyer,'propose',{player:sender.id,offered:[tradeLine(offers,'standard',count)],requested:[tradeLine(card)]});
  return (await f.send(sender,'accept',{id:trade.id})).trade;
 };
 const quote=()=>f.read(sender,'quotes',{id:card[0]}).then(result=>result.quotes);
 await exchange(buyers[0]);await exchange(buyers[0]);await exchange(buyers[1]);
 assert.deepEqual((await quote()).standard,{value:null,demand:2,samples:2});
 await exchange(buyers[2]);await exchange(buyers[3]);
 assert.deepEqual((await quote()).standard,{value:null,demand:4,samples:4});
 const receipt=await exchange(buyers[4]);
 assert.equal(receipt.give[0].market.value,null);
 const {standard,holo}=await quote();
 assert.ok(standard.value>0);
 assert.equal(standard.demand,5);
 assert.equal(standard.samples,5);
 assert.deepEqual(holo,{value:null,demand:0,samples:0});
 const search=await f.read(sender,'market',{q:card[0],finish:'standard'});
 assert.equal(search.cards[0].market.value,standard.value);
 await exchange(buyers[5],10);
 assert.ok((await quote()).standard.value>standard.value);
 assert.ok((await f.json(sender)).wallet.achievements['trade-first']);
 f.sqlite.prepare("UPDATE game_trades SET resolved_at=? WHERE status='completed'").run(Date.now()-31*86_400_000);
 assert.deepEqual((await quote()).standard,{value:null,demand:0,samples:0});
 assert.equal((await f.read(sender,'detail',{id:receipt.id})).trade.give[0].market.value,null);
});

test('Only the configured owner can set another player’s level and coins or ban and unban them',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),a=f.player('player_a'),b=f.player('player_b');
 const path='/api/admin/players',change=(account,id,action,amount,status,requestId=crypto.randomUUID())=>
  f.json(account,path,{id,action,amount,requestId},status);
 await f.json(a,path+'?q=player',undefined,403);
 const profile='/api/players?player='+a.id;
 assert.equal((await f.json(owner,profile)).canManage,true);
 assert.equal((await f.json(owner,profile+'&source=social')).canManage,true);
 assert.equal((await f.json(b,profile)).canManage,undefined);
 assert.equal((await f.json(a,profile)).canManage,undefined);
 assert.equal((await f.json(owner,path+'?q='+a.id)).players[0].id,a.id);
 await change(a,b.id,'ban',undefined,403);
 await change(owner,owner.id,'ban',undefined,400);
 await f.json(owner,path,{id:a.id,action:'ban',requestId:crypto.randomUUID()},403,'https://other.example');
 assert.deepEqual((await f.json(owner,path+'?q=%40PLAYER_A')).players.map(p=>p.id),[a.id]);
 assert.equal((await change(owner,a.id,'level',32)).player.level,32);
 const requestId=crypto.randomUUID();
 await Promise.all([change(owner,a.id,'coins',7620,200,requestId),change(owner,a.id,'coins',7620,200,requestId)]);
 const {wallet}=await f.json(a);
 assert.equal(wallet.playerXp,playerXpAtLevel(32));
 assert.equal(wallet.coins,7620);
 const [give,get]=await tradePool('Harder');f.card(a,give,1);f.card(b,get,1);
 const {trade}=await f.send(a,'propose',{player:b.id,offered:[tradeLine(give)],requested:[tradeLine(get)]});
 assert.ok((await change(owner,a.id,'ban')).player.bannedAt>0);
 const account=await f.json(a);
 assert.equal(account.banned,true);
 assert.equal(account.wallet,undefined);
 await f.json(a,'/api/game?view=cards',undefined,403);
 await f.command(a,'pack.buy',{packId:'common',quantity:1},403);
 assert.deepEqual((await f.read(b,'find',{q:'player_a'})).players,[]);
 assert.equal((await f.read(b,'detail',{id:trade.id})).trade.status,'cancelled');
 const {rows}=await f.json(b,'/api/players');assert.ok(!rows.some(row=>row.id===a.id));
 assert.equal((await change(owner,a.id,'unban')).player.bannedAt,null);
 assert.equal((await f.json(a)).wallet.coins,7620);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM game_admin_player_actions').get().count,4);
});

test('Owner reset clears only the chosen player and duplicate requests cannot wipe new progress',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),target=f.player('target',18,{wallet:{coins:9000,shareKingdom:false,kingdom:{towerLevel:2,houses:[]},
   drillBest:{1:{saw:35}},remixEndlessBest:{86407629:101},dailyRewards:{lastClaim:Date.now()}}}),
  other=f.player('other',16,{wallet:{coins:723}});
 const path='/api/admin/players',reset={id:target.id,action:'reset',confirmation:'RESET',requestId:crypto.randomUUID()};
 const opening={action:'pack.buy',args:{packId:'common',quantity:1},requestId:crypto.randomUUID()};
 const {opening:receipt}=await f.json(target,'/api/game',opening);
 assert.ok(receipt.rows.length);
 const [give,get]=await tradePool('Harder');f.card(target,give,1);f.card(other,get,1);
 const {trade}=await f.send(target,'propose',{player:other.id,offered:[tradeLine(give)],requested:[tradeLine(get)]});
 const now=Date.now(),match=crypto.randomUUID();
 f.sqlite.prepare("INSERT INTO game_pvp_matches(id,player_a,player_b,state,deadline) VALUES(?,?,?,'{}',?)").run(match,target.id,other.id,now+60000);
 const arena=f.sqlite.prepare('INSERT INTO game_pvp_players(player_id,elo,wins,placements,match_id) VALUES(?,?,5,3,?)');
 arena.run(target.id,700,match);arena.run(other.id,950,match);
 f.sqlite.prepare("INSERT INTO game_merge_history(player_id,merge_id,merged_at,receipt,group_count) VALUES(?,?,?,'{}',0)").run(target.id,'fixture',now);
 const arcade=f.sqlite.prepare('INSERT INTO game_arcade_scores VALUES(?,?,?,?,?)');
 arcade.run(target.id,'training','saw',35,now);arcade.run(target.id,'endless','86407629',101,now);
 arcade.run(other.id,'training','saw',20,now);
 const pathSaw='/api/game?view=arcade-rankings&mode=training&course=saw';
 const rankScores=async()=>((await f.json(other,pathSaw))['arcade-rankings'].rows).map(row=>row.score);
 assert.deepEqual(await rankScores(),[35,20]);
 f.sqlite.prepare("INSERT INTO game_scores(player_id,alias,tier,survivors,turns,score,posted_at) VALUES(?,'Fixture',1,3,4,10,?)").run(target.id,now);
 await f.json(target,path,reset,403);
 await f.json(owner,path,{...reset,confirmation:'reset'},400);
 await f.json(owner,path,{...reset,id:owner.id},400);
 await f.json(owner,path,{...reset,resetKingdom:'false'},400);
 reset.resetKingdom=false;
 for(const {player} of await Promise.all([f.json(owner,path,reset),f.json(owner,path,reset)])){
  assert.equal(player.level,0);assert.equal(player.coins,150);assert.equal(player.demonKeys,0);
 }
 const {wallet}=await f.json(target);
 assert.equal(wallet.playerXp,0);assert.equal(wallet.shareKingdom,false);
 assert.equal(wallet.kingdom.towerLevel,2);
 assert.equal(wallet.demonKeys,0);
 assert.equal(wallet.dailyRewards,undefined);
 assert.equal(wallet.drillBest,undefined);
 assert.equal(wallet.remixEndlessBest,undefined);
 assert.deepEqual(await rankScores(),[20]);
 assert.equal(f.sqlite.prepare('SELECT score FROM game_arcade_scores WHERE player_id=?').get(target.id),undefined);
 await f.json(owner,path,{...reset,resetKingdom:true},409);
 assert.equal(wallet.lastPull,undefined);
 assert.deepEqual((await f.json(target,'/api/game?view=cards')).cards,[]);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM game_gacha_history WHERE player_id=?').get(target.id).count,0);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM game_merge_history WHERE player_id=?').get(target.id).count,0);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM game_scores WHERE player_id=?').get(target.id).count,0);
 assert.equal((await f.read(other,'detail',{id:trade.id})).trade.status,'cancelled');
 assert.equal(f.sqlite.prepare('SELECT elo FROM game_pvp_players WHERE player_id=?').get(target.id),undefined);
 const rival=f.sqlite.prepare('SELECT elo,match_id FROM game_pvp_players WHERE player_id=?').get(other.id);
 assert.equal(rival.elo,950);assert.equal(rival.match_id,null);
 assert.equal((await f.json(other)).wallet.coins,723);
 assert.equal((await f.json(other,'/api/game?view=cards')).cards[0].id,get[0]);
 await f.json(target,'/api/game',opening,409);
 await f.json(owner,path,{id:target.id,action:'coins',amount:440,requestId:crypto.randomUUID()});
 assert.equal((await f.json(owner,path,reset)).player.coins,440);
 assert.equal(f.sqlite.prepare("SELECT COUNT(*) AS count FROM game_admin_player_actions WHERE action='reset'").get().count,1);
});

test('Owner Demon Key grants are validated and each receipt adds keys once',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),recipient=f.player('recipient');
 const path='/api/admin/players';
 const grant={id:recipient.id,action:'demonKeys',amount:20,requestId:crypto.randomUUID()};
 await f.json(recipient,path,grant,403);
 for(const amount of [0,-2,1.5,Number.MAX_SAFE_INTEGER+1])
  await f.json(owner,path,{...grant,amount},400);
 const prior=(await f.json(owner,path+'?q=recipient')).players[0].demonKeys;
 await f.json(owner,path,{...grant,amount:Number.MAX_SAFE_INTEGER},400);
 for(const {player} of await Promise.all([f.json(owner,path,grant),f.json(owner,path,grant)]))
  assert.equal(player.demonKeys,prior+20);
 await f.json(owner,path,{...grant,amount:21},409);
 const {wallet}=await f.json(recipient);
 assert.equal(wallet.demonKeys,prior+20);
 assert.notEqual(wallet.marketExcluded,true);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS count FROM game_admin_player_actions').get().count,1);
});

test('Timed bans block gameplay and discovery, then expire without changing the save or cancelling manual unban',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),player=f.player('timed',15,{wallet:{coins:321}}),viewer=f.player('viewer');
 const admin='/api/admin/players',command={id:player.id,action:'ban',durationMinutes:15,requestId:crypto.randomUUID()};
 const getPlayer=async()=>(await f.json(owner,admin+'?q=timed')).players[0];
 for(const durationMinutes of [0,-15,1.5,'15',525601])await f.json(owner,admin,{...command,durationMinutes},400);
 const first=(await f.json(owner,admin,command)).player;
 assert.equal(first.bannedUntil-first.bannedAt,15*60_000);
 assert.equal((await f.json(owner,admin,command)).player.bannedUntil,first.bannedUntil);
 await f.json(owner,admin,{...command,durationMinutes:16},409);
 assert.equal((await f.json(player)).bannedUntil,first.bannedUntil);
 assert.equal((await f.json(player,'/api/game?view=cards',undefined,403)).bannedUntil,first.bannedUntil);
 assert.deepEqual((await f.json(viewer,'/api/social?view=search&q=timed')).players,[]);
 await f.json(viewer,'/api/players?player='+player.id,undefined,404);
 f.sqlite.prepare('UPDATE game_profiles SET banned_until=? WHERE player_id=?').run(Date.now()-1,player.id);
 assert.equal((await getPlayer()).bannedAt,null);
 assert.equal((await f.json(player)).wallet.coins,321);
 assert.equal((await f.json(viewer,'/api/social?view=search&q=timed')).players[0].id,player.id);
 await f.json(viewer,'/api/players?player='+player.id);
 const longer={...command,durationMinutes:60,requestId:crypto.randomUUID()};
 assert.equal((await f.json(owner,admin,longer)).player.bannedUntil-(await getPlayer()).bannedAt,3600_000);
 const restored=(await f.json(owner,admin,{id:player.id,action:'unban',requestId:crypto.randomUUID()})).player;
 assert.equal(restored.bannedUntil,null);
 assert.equal((await f.command(player,'guide.seen',{id:'gacha'})).wallet.coins,321);
});

test('Owner luck overrides quote and roll the applied percentage and restore the earned upgrades',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),player=f.player('lucky',28,{wallet:{luck:60,demonKeys:3}});
 const path='/api/admin/players',body={id:player.id,action:'luck',amount:76.25,requestId:crypto.randomUUID()};
 const odds='/api/game?view=banner-odds&banner=standard',sheet=async()=>(await f.json(player,odds+'&details=1'))['banner-odds'];
 const base=await sheet();
 assert.equal(base.luckPercent,15);
 await f.json(player,path,body,403);
 await f.json(owner,path,{...body,amount:'100'},400);
 for(const amount of [-500.3,1e303,-1e307]){
  const modified=await f.json(owner,path,{...body,amount,requestId:crypto.randomUUID()});
  assert.equal(modified.player.luckOverride,amount);
  const adjusted=await sheet();
  assert.equal(adjusted.luckPercent,amount);
  assert.ok(adjusted.rows.every(row=>row.adjusted>=0&&row.adjusted<=100));
  assert.ok(Math.abs(adjusted.rows.reduce((sum,row)=>sum+row.adjusted,0)-100)<1e-9);
 }
 const set=(await f.json(owner,path,body)).player;
 assert.equal(set.luck,60);assert.equal(set.luckOverride,76.25);
 await f.json(owner,path,{...body,amount:80},409);
 const adjusted=await sheet();
 assert.equal(adjusted.luckPercent,76.25);
 assert.deepEqual(adjusted.rows,(await f.json(player,odds))['banner-odds']);
 assert.ok(adjusted.rows.find(row=>row.category==='Insane Demon').adjusted>base.rows.find(row=>row.category==='Insane Demon').adjusted);
 assert.equal(adjusted.rows.at(-1).adjusted,base.rows.at(-1).adjusted);
 assert.ok(Math.abs(adjusted.rows.reduce((sum,row)=>sum+row.adjusted,0)-100)<1e-10);
 const opening=(await f.command(player,'demon.pull',{banner:'standard',quantity:1})).opening;
 assert.equal(opening.luckAtPurchase,305);assert.equal(opening.luckOverrideAtPurchase,76.25);
 const pack=(await f.command(player,'pack.buy',{packId:'common',quantity:1})).opening;
 assert.equal(pack.luckAtPurchase,305);
 const zero=(await f.json(owner,path,{...body,amount:0,requestId:crypto.randomUUID()})).player;
 assert.equal(zero.luckOverride,0);assert.equal((await sheet()).luckPercent,0);
 const clear=(await f.json(owner,path,{...body,amount:null,requestId:crypto.randomUUID()})).player;
 assert.equal(clear.luckOverride,null);assert.equal((await sheet()).luckPercent,15);
 await f.command(player,'admin.adjust',{field:'luckOverride',mode:'set',amount:40},403);
 const owned=await f.command(owner,'admin.adjust',{field:'luckOverride',mode:'set',amount:-303.123});
 assert.equal(owned.wallet.luckOverride,-303.123);
 for(const field of ['coins','gems']){
  const huge=await f.command(owner,'admin.adjust',{field,mode:'set',amount:1e303});
  assert.equal(huge.wallet[field],1e303);
 }
 const keys=await f.command(owner,'admin.adjust',{field:'demonKeys',mode:'set',amount:0});
 assert.equal(keys.wallet.demonKeys,0);
 assert.equal((await f.command(owner,'admin.adjust',{field:'luckOverride',mode:'clear'})).wallet.luckOverride,undefined);
});

test('Only the owner can set their own Arena Elo, and Arena activity locks it',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',20,{admin:true}),member=f.player('member');
 const path='/api/game?view=admin-arena';
 const silver={elo:5500,requestId:crypto.randomUUID()};
 await f.json(member,path,undefined,403);
 await f.json(member,path,silver,403);
 await f.json(owner,path,{...silver,id:member.id},400);
 await f.json(owner,path,{...silver,elo:15001},400);
 await f.json(owner,path,{...silver,elo:100.5},400);
 await f.json(owner,path,silver,403,'https://other.example');
 assert.deepEqual(await f.json(owner,path),{stats:{elo:0,wins:0,losses:0,placements:0}});
 const expected={stats:{elo:5500,wins:0,losses:0,placements:0},before:0,after:5500};
 for(const receipt of await Promise.all([f.json(owner,path,silver),f.json(owner,path,silver)]))
  assert.deepEqual(receipt,expected);
 await f.json(owner,path,{...silver,elo:7200},409);
 assert.equal((await f.json(owner,'/api/pvp')).stats.elo,5500);
 assert.equal((await f.json(member,'/api/pvp')).stats.elo,0);
 const gold={elo:7250,requestId:crypto.randomUUID()};
 f.sqlite.prepare('UPDATE game_pvp_players SET queued_at=?,seen_at=?,wins=5,losses=2,placements=3 WHERE player_id=?')
  .run(Date.now(),Date.now(),owner.id);
 await f.json(owner,path,gold,409);
 f.sqlite.prepare('UPDATE game_pvp_players SET queued_at=NULL,match_id=? WHERE player_id=?').run(crypto.randomUUID(),owner.id);
 await f.json(owner,path,gold,409);
 f.sqlite.prepare('UPDATE game_pvp_players SET match_id=NULL WHERE player_id=?').run(owner.id);
 assert.deepEqual(await f.json(owner,path,gold),{stats:{elo:7250,wins:5,losses:2,placements:3},before:5500,after:7250});
 assert.deepEqual((await f.json(owner,'/api/pvp')).stats,{elo:7250,wins:5,losses:2,placements:3});
});

test('Trade search supports exact Discord IDs and hides each unowned Impossible card',async t=>{
 const f=tradeFixture(t),player=f.player('searcher'),partner=f.player('collector'),[one,two]=await tradePool('Impossible');
 const hash='1234567890abcdef1234567890abcdef';
 f.sqlite.prepare('UPDATE game_discord_profiles SET avatar_hash=? WHERE discord_id=?').run(hash,partner.discord);
 f.card(partner,one,1);f.card(partner,two,1);
 const results=await f.read(player,'find',{q:partner.discord});
 assert.equal(results.players[0].id,partner.id);
 assert.equal(results.players[0].avatar,'https://cdn.discordapp.com/avatars/'+partner.discord+'/'+hash+'.webp?size=64');
 assert.deepEqual(await f.read(player,'market',{tier:11}),{cards:[],more:false,hasSecrets:false});
 await f.read(player,'quotes',{id:one[0]},404);
 assert.deepEqual((await f.read(player,'collection',{id:partner.id,side:'get'})).cards,[]);
 f.card(player,one,1);
 const allowed=await f.read(player,'market',{tier:11});
 assert.deepEqual(allowed.cards.map(card=>card.id),[one[0]]);
 assert.deepEqual((await f.read(player,'collection',{id:partner.id,side:'get'})).cards.map(card=>card.id),[one[0]]);
 await f.read(player,'quotes',{id:one[0]});
 await f.read(player,'quotes',{id:two[0]},404);
});

test('private tester seats bind to verified Discord identities and rankings show only saved invitees',async()=>{
 const {sqlite,DB}=openGameDatabase(':memory:');
 const owner='111111111111111111',tester='222222222222222222',other='333333333333333333';
 const allowed=privateTesters(sqlite,'bestofthanos');
 try{
  assert.equal(allowed.verify(other,'another_handle'),false);
  assert.equal(allowed.verify(tester,'bestofthanos'),true);
  assert.equal(allowed.verify(other,'bestofthanos'),false);
  assert.equal(allowed.verify(tester,'renamed'),true);
  const requests={DB,adminDiscordId:owner,discordUser:tester,discordEnabled:true,guestOnly:true,playerLeaderboardHidden:true};
  const before=await worker.fetch(new Request('https://game.example/api/players'),{...requests,...allowed.directory(owner)});
  const pending=await before.json();assert.deepEqual(pending.invited,['bestofthanos']);assert.equal(pending.population,0);
  let number=0;
  for(const [id,name] of [[owner,'groksy'],[tester,'bestofthanos'],[other,'outside']]){
   sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name,default_avatar_index) VALUES(?,?,?,0)').run(id,name,'Display Name');
   sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at,leaderboard_excluded) VALUES(?,?,?,?,?)')
    .run(crypto.randomUUID(),'discord:'+id,JSON.stringify(newWallet()),1,Number(number++===0));
  }
  const env={...requests,...allowed.directory(owner)};
  assert.deepEqual(env.pendingTestInvites,[]);
  const get=path=>worker.fetch(new Request('https://game.example'+path),env);
  const {rows}=await (await get('/api/players')).json();
  assert.deepEqual(rows.map(row=>row.alias).sort(),['bestofthanos']);assert.ok(rows.every(row=>row.population===1));
  const native=await (await get('/api/game')).json();assert.equal(native.admin,undefined);
  assert.equal((await get('/api/admin/players')).status,403);
  const ownerRow=sqlite.prepare('SELECT player_id id FROM game_profiles WHERE owner=?').get('discord:'+owner);
  assert.equal((await get('/api/players?player='+ownerRow.id)).status,404);
  assert.equal((await get('/api/players?player='+rows[0].id)).status,200);
  sqlite.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.profileHidden',1) WHERE owner=?").run('discord:'+tester);
  assert.equal((await worker.fetch(new Request('https://game.example/api/players?player='+rows[0].id),{...env,discordUser:owner})).status,403);
 }finally{sqlite.close();}
});

test('music defaults to 30% and effects to 50% and can be adjusted independently all the way to silence',()=>{
 const original=[audioPercent('music'),audioPercent('sfx')];let events=0;
 assert.deepEqual(original,[30,50]);
 const stop=onAudioLevels(()=>events++);
 try{
  setAudioPercent('sfx',25);setAudioPercent('music',0);
  assert.equal(musicVolume(.75),0);assert.equal(audioPercent('sfx'),25);
  setAudioPercent('music',40);assert.equal(musicVolume(.75),.18);
  setAudioPercent('sfx',0);assert.equal(audioPercent('music'),40);
  setAudioPercent('music',101);assert.equal(audioPercent('music'),40);assert.ok(events>=4);
 }finally{stop();setAudioPercent('music',original[0]);setAudioPercent('sfx',original[1]);}
});

test('owned copy actions persist separate training, reject stale bends and pay a ripped sale exactly once',async t=>{
 const f=tradeFixture(t),[row,food]=await tradePool('Easy'),id=row[0];
 const player=f.player('paper_owner',20,{wallet:{training:{[id]:{xp:700}}}});
 f.card(player,row,2);
 let rev=0;
 const press={id,copy:'standard:u2',corner:0,direction:1,force:100,acknowledged:true};
 const call=async(action,args={},status=200)=>{
  const d=await f.command(player,action,{...press,revision:rev,...args},status);
  if(d.wallet)rev=d.wallet.cardsRevision??rev;
  return d;
 };
 await call('card.sellRipped',{confirmed:true},400);
 const selected=await call('card.selectCopy');assert.equal(selected.wallet.training[id],undefined);
 assert.equal(selected.result.card.prints['standard:u1'].training.xp,700);
 f.card(player,food,10);
 const {feedingOptions,planFeeding,feedPlanKey,topFeedKey}=await import('../web/card-feeding.js');
 const stock=[f.owned(player,id),f.owned(player,food[0])];
 const line=feedingOptions(stock,selected.wallet,stock[0],true).find(item=>item.id===food[0]);
 const plan=planFeeding(100000,[{...line,count:4}]);
 const training={targetId:id,targetCopy:'standard:u2',sources:[{id:food[0],count:4}],expectedXP:0,expectedPlan:feedPlanKey(plan),confirmedTop:topFeedKey(plan),confirmedWaste:plan.wasted};
 await f.command(player,'card.feed',{...training,targetCopy:'standard:u1'},400);
 const trained=await f.command(player,'card.feed',training);
 rev=trained.wallet.cardsRevision;assert.ok(trained.wallet.training[id].xp>0);
 assert.equal(f.owned(player,id).prints['standard:u1'].training.xp,700);
 await call('card.bend',{acknowledged:false},400);
 const first=await call('card.bend');assert.equal(first.result.card.prints['standard:u2'].condition,0);
 await call('card.bend',{revision:0},400);
 let mark=first.result.card.prints['standard:u2'],conditions=new Set([mark.condition]);
 while(mark.wear+43<375){const d=await call('card.bend');mark=d.result.card.prints['standard:u2'];conditions.add(mark.condition);}
 assert.deepEqual([...conditions],[0,1,2]);
 const beforeTear=JSON.parse(JSON.stringify(f.owned(player,id)));
 await call('card.bend',{},400);assert.deepEqual(f.owned(player,id),beforeTear);
 const torn=await call('card.bend',{confirmTear:true});assert.equal(torn.result.card.prints['standard:u2'].condition,3);
 assert.equal(torn.result.card.prints['standard:u1'].condition,undefined);
 await call('card.sellRipped',{confirmed:false},400);
 const receipt={action:'card.sellRipped',args:{id,copy:'standard:u2',revision:rev,confirmed:true},requestId:crypto.randomUUID()};
 const beforeCoins=(await f.json(player)).wallet.coins;
 const sold=await f.json(player,'/api/game',receipt);
 const {rippedSaleCoins}=await import('../web/card-handling.js');
 assert.equal(sold.result.paid,rippedSaleCoins({row},'standard:u2'));
 assert.equal(sold.result.saleCurrency,'coins');
 assert.equal(sold.wallet.coins,Math.round((beforeCoins+sold.result.paid)*10)/10);
 assert.equal(sold.wallet.training[id].xp,700);
 const again=await f.json(player,'/api/game',receipt);
 assert.equal(again.wallet.coins,sold.wallet.coins);assert.equal(f.owned(player,id).copies,1);
 await call('card.sellRipped',{confirmed:true},400);
 assert.equal((await f.json(player)).wallet.coins,sold.wallet.coins);
});

test('a pending offer detects new damage and a fresh receipt transfers the priced copy with its creases',async t=>{
 const f=tradeFixture(t),[give,get]=await tradePool('Normal'),a=f.player('paper_trade_a'),b=f.player('paper_trade_b');
 f.card(a,give,2);f.card(b,get,1);
 const proposal=(overlapConfirmed=0)=>f.send(a,'propose',{player:b.id,offered:[tradeLine(give)],requested:[tradeLine(get)],overlapConfirmed});
 const {trade:initial}=await proposal(),id=give[0],copy='standard:u2';
 let rev=0,damaged;
 do{
  damaged=await f.command(a,'card.bend',{id,copy,force:100,direction:-1,corner:2,acknowledged:true,revision:rev});
  rev=damaged.wallet.cardsRevision;
 }while(!damaged.result.card.prints[copy].condition);
 const {error}=await f.send(b,'accept',{id:initial.id},409);assert.match(error,/condition changed/);
 const {trade:fresh}=await proposal(1);
 assert.equal(fresh.give[0].paperCopies[0].condition,1);
 // Another pull must not substitute the newer mint copy for the offered creased one.
 const stack=f.owned(a,id);stack.copies++;
 f.sqlite.prepare('UPDATE game_cards SET card=? WHERE player_id=? AND level_id=?').run(JSON.stringify(stack),a.id,id);
 const {trade:receipt}=await f.send(b,'accept',{id:fresh.id,overlapConfirmed:1});
 const from=receipt.get[0].paperCopies[0],received=f.owned(b,id);
 assert.equal(from.condition,1);assert.deepEqual(received.prints['standard:u1'].corners,from.corners);
 assert.equal(f.owned(a,id).copies,2);assert.equal(f.owned(a,id).prints,undefined);
 const {mintUnits}=await import('../web/card-handling.js');
 const {tradeUnits}=await import('../web/trade-rules.js');
 const units=Math.round(mintUnits({row:give},'standard')*.85);
 assert.equal(tradeUnits(receipt.get[0]),units);
 assert.equal(f.sqlite.prepare('SELECT collection_rep FROM game_profiles WHERE player_id=?').get(b.id).collection_rep,units);
});

test('trade copy selection skips ripped stock, pages large stacks, and rechecks each chosen copy',async t=>{
 const f=tradeFixture(t),a=f.player('collector_a'),b=f.player('collector_b');
 const [left,right]=await tradePool('Easy'),id=left[0];
 f.card(a,left,26);f.card(b,right,1);
 const put=(player,card)=>f.sqlite.prepare('UPDATE game_cards SET card=? WHERE player_id=? AND level_id=?')
  .run(JSON.stringify(card),player.id,card.id);
 const stack=f.owned(a,id);
 stack.leadCopy='standard:u4';
 stack.prints={'standard:u26':{condition:3},'standard:u14':{condition:3},'standard:u1':{condition:2,training:{xp:300}}};
 put(a,stack);
 const first=await f.read(b,'collection',{side:'get',id:a.id,q:id,finish:'standard',copyPage:0});
 const last=await f.read(b,'collection',{side:'get',id:a.id,q:id,finish:'standard',copyPage:1});
 assert.equal(first.cards[0].owned,24);
 const prints=[...first.cards[0].paperCopies,...last.cards[0].paperCopies];
 assert.equal(prints.length,24);
 assert.equal(new Set(prints.map(p=>p.key)).size,24);
 assert.ok(prints.every(p=>p.condition!==3));
 assert.deepEqual(readRoute('#trading/player/'+a.id),{section:'trading',tier:'trading',partner:a.id});
 const offer=(key,overlapConfirmed=0)=>({player:b.id,offered:[{...tradeLine(left),keys:[key]}],requested:[tradeLine(right)],overlapConfirmed});
 assert.match((await f.send(a,'propose',offer('standard:u26'),409)).error,/Ripped/);
 const pending=(await f.send(a,'propose',offer('standard:u25'))).trade;
 assert.equal(pending.give[0].owned,24);
 assert.equal(pending.get[0].owned,undefined);
 const incoming=(await f.read(b,'detail',{id:pending.id})).trade;
 assert.equal(incoming.give[0].owned,1);
 assert.equal(incoming.get[0].owned,undefined);
 stack.prints['standard:u25']={condition:3};put(a,stack);
 assert.equal((await f.read(a,'detail',{id:pending.id})).trade.give[0].owned,23);
 assert.match((await f.send(b,'accept',{id:pending.id},409)).error,/Ripped/);
 assert.equal(f.owned(a,id).copies,26);
 const other=f.owned(b,right[0]);
 other.prints={'standard:u1':{condition:1}};put(b,other);
 const exact=(await f.send(a,'propose',offer('standard:u1',1))).trade;
 assert.equal(exact.give[0].paperCopies[0].condition,2);
 const receipt=(await f.send(b,'accept',{id:exact.id,overlapConfirmed:1})).trade;
 assert.equal(receipt.give[0].owned,undefined);
 assert.equal(receipt.get[0].paperCopies[0].key,'standard:u1');
 assert.equal(receipt.get[0].paperCopies[0].condition,2);
 assert.equal(receipt.get[0].paperCopies[0].training.xp,300);
 assert.equal(f.owned(b,id).prints['standard:u1'].condition,2);
});

test('touch springs back while deliberate folds and tears wear only the chosen print',async t=>{
 const f=tradeFixture(t),[row]=await tradePool('Easy'),id=row[0],owner=f.player('paper_gesture'),copy='standard:u2';
 f.card(owner,row,2);
 let revision=0;
 async function gesture(action,args={},status=200){
  const response=await f.command(owner,action,{id,copy,revision,x:41.6,y:76.9,angle:-37,depth:1,force:100,...args},status);
  if(response.wallet)revision=response.wallet.cardsRevision??0;
  return response.result?.card?.prints?.[copy];
 }
 let mark;
 for(let i=0;i<8;i++)assert.equal(await gesture('card.touch'),undefined);
 assert.equal(revision,0);
 assert.equal(f.owned(owner,id).prints,undefined);
 for(let i=0;i<8;i++)mark=await gesture('card.break',{confirmed:true,fold:true});
 assert.equal(mark.condition,2);assert.equal(mark.folds[0].x,41.6);assert.equal(mark.folds[0].angle,-37);
 await gesture('card.break',{confirmed:false},400);
 await gesture('card.break',{confirmed:true,x:-1},400);
 assert.deepEqual(f.owned(owner,id).prints[copy],mark);
 const beforePull=revision;
 for(let i=0;i<4;i++)assert.deepEqual(await gesture('card.break',{confirmed:true,force:42}),mark);
 assert.equal(revision,beforePull);
 const first=await gesture('card.break',{confirmed:true});
 assert.equal(first.condition,3);assert.equal(first.pieces.length,2);
 const second=await gesture('card.break',{x:24,y:65,angle:22});
 assert.equal(second.pieces.length,3);assert.notDeepEqual(first.pieces,second.pieces);
 const stillRipped=await gesture('card.touch',{x:30,y:44,angle:10});assert.equal(stillRipped.condition,3);
 assert.deepEqual(stillRipped.pieces,second.pieces);
 assert.equal(f.owned(owner,id).prints['standard:u1'],undefined);
});

test('Public link previews keep valid referrals and never echo arbitrary query fields',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-preview-'));
 const port=await unusedPort(),base='http://127.0.0.1:'+port;
 const {sqlite}=openGameDatabase(join(volume,'gd-lvl-battles.sqlite'));
 const code='abcde0123456789abcde';
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run('host','discord:1520000000000000001',JSON.stringify(newWallet()),Date.now());
 sqlite.prepare('INSERT INTO game_invite_codes(player_id,code) VALUES(?,?)').run('host',code);
 const addAccount=sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)');
 addAccount.run('1520000000000000001','cube_host','Host');
 const privateCode='abcde0123456789abcdf';
 sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run('hidden','discord:1520000000000000002',JSON.stringify({...newWallet(),profileHidden:true}),Date.now());
 sqlite.prepare('INSERT INTO game_invite_codes(player_id,code) VALUES(?,?)').run('hidden',privateCode);
 addAccount.run('1520000000000000002','private_host','Invisible');
 sqlite.close();
 let child;
 try{
  child=await launch(port,volume,'1570000000000000000');
  const read=async path=>{
   const response=await fetch(base+path,{headers:{'User-Agent':'Discordbot'}});
   assert.equal(response.status,200);
   const html=await response.text();
   const description='Gather all the levels (Including Easy-Insane and ILL Levels!) Fight with them, Play minigames with your friends! Multiplayer, Grow your kingdom!';
   assert.ok(html.includes('property="og:site_name" content="'+new URL(publicOrigin).hostname+'"'));
   assert.match(html,/<meta name="description" content="Play GD Kingdom \(GDK\)[^"]*Geometry Dash/);
   assert.ok(html.includes('<link rel="canonical" href="'+publicOrigin+'/">'));
   const site=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
   assert.equal(site.url,publicOrigin+'/');
   assert.equal(site.name,'GD Kingdom');
   for(const name of ['GDK','GDKingdom','Geo Dash Kingdom'])assert.ok(site.alternateName.includes(name));
   for(const field of ['og:description','twitter:description']){
    assert.ok(html.includes('="'+field+'" content="'+description+'"'));
   }
   for(const field of ['og:image','twitter:image']){
    assert.ok(html.includes('="'+field+'" content="'+publicOrigin+'/title/kingdom-share.jpg"'));
   }
   return html;
  };
  const favicon=await fetch(base+'/favicon.ico',{headers:{'User-Agent':'Googlebot-Image/1.0'}});
  assert.equal(favicon.status,200);
  assert.equal(favicon.headers.get('content-type'),'image/x-icon');
  const icon=Buffer.from(await favicon.arrayBuffer());
  assert.equal(icon.readUInt16LE(2),1);
  assert.equal(icon.readUInt16LE(4),1);
  const png=await fetch(base+'/interface-art/branding/winter-icon.png');
  assert.deepEqual(icon.subarray(icon.readUInt32LE(18)),Buffer.from(await png.arrayBuffer()));
  const robots=await fetch(base+'/robots.txt');
  assert.equal(robots.status,200);
  assert.ok((await robots.text()).includes('Sitemap: '+publicOrigin+'/sitemap.xml'));
  const map=await fetch(base+'/sitemap.xml');
  assert.match(map.headers.get('content-type'),/^application\/xml/);
  assert.deepEqual([...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),[publicOrigin+'/',publicOrigin+'/credits']);
  const invite=await read('/?ref='+code+'&extra=ignore-this');
  assert.ok(invite.includes('property="og:url" content="'+publicOrigin+'/?ref='+code+'"'));
  assert.match(invite,/og:title" content="[^"]+\+5 Demon Keys/);
  assert.match(invite,/data-inviter="cube_host"/);
  assert.doesNotMatch(invite.split('</head>')[0],/cube_host/);
  const hidden=await read('/?ref='+privateCode+'&inviter=spoofed');
  assert.match(hidden,/name="gdk-invite" content="available"/);
  assert.doesNotMatch(hidden,/private_host|spoofed|1520000000000000002/);
  assert.match(hidden,/data-inviter=""/);
  assert.doesNotMatch(invite,/ignore-this|1520000000000000001/);
  for(const path of ['/','/?ref=%22%3Eignore-this','/?ref=ffffffffffffffffffff']){
   const home=await read(path);
   assert.ok(home.includes('property="og:url" content="'+publicOrigin+'/"'));
   assert.match(home,/og:title" content="GDKingdom \| A Geometry Dash Fan Game"/);
   assert.doesNotMatch(home,/ignore-this|cube_host|private_host|name="gdk-invite"|og:title" content="[^"]+5 Demon Keys/);
  }
  const image=await fetch(base+'/title/kingdom-share.jpg');
  assert.equal(image.status,200);
  assert.equal(image.headers.get('content-type'),'image/jpeg');
  assert.equal(Buffer.from(await image.arrayBuffer()).readUInt16BE(0),0xffd8);
 }finally{
  if(child)await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('Discord invitations only pay once per new identity, cap at ten and notify both players',async t=>{
 const f=tradeFixture(t),a=f.player('inviter'),old=f.player('existing');
 const status=async who=>(await f.json(who,'/api/game?view=gacha-announcements'))['gacha-announcements'].invite;
 const {code}=await status(a);
 assert.match(code,/^[a-f0-9]{20}$/);
 const wallet=()=>JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(a.id).wallet);
 await f.json(a,'/api/game');
 const before=wallet().demonKeys;
 let user;
 const auth=createDiscordAuth(f.sqlite,{origin:publicOrigin,clientId:'1570000000000000000'},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture'}:{id:user,username:'new.discord'}));
 const go=request=>auth.handle(request,new URL(request.url));
 async function signup(id,invite=code){
  user=id;
  const begin=go(new Request(publicOrigin+'/signin-with-discord?ref='+invite));
  const state=new URL(begin.headers.get('Location')).searchParams.get('state');
  const finish=await go(new Request(publicOrigin+'/api/auth/discord/callback?'+new URLSearchParams({state,code:'fixture-code'}),
   {headers:{Cookie:begin.headers.get('Set-Cookie').split(';')[0]}}));
  assert.equal(finish.headers.getSetCookie().length,2);
 }
 await signup(old.discord);await signup(a.discord);
 await signup('1520000000000000001','invalid');await signup('1520000000000000001');
 assert.equal((await status(a)).invited,0);
 await signup('1520000000000000002');await signup('1520000000000000002');
 const friend={discord:'1520000000000000002'};
 const keys=async discord=>(await f.json({discord},'/api/game')).wallet.demonKeys;
 assert.equal(await keys(friend.discord),35);
 assert.equal(await keys('1520000000000000001'),30);
 const gifts=await f.json(friend,'/api/game?view=notifications');
 assert.equal(gifts.list.filter(item=>item.kind==='invite-gift'&&!item.read).length,1);
 assert.equal(wallet().demonKeys,before+25);
 assert.equal((await status(a)).invited,1);
 for(let i=3;i<=12;i++)await signup(String(1520000000000000000n+BigInt(i)));
 assert.equal(wallet().demonKeys,before+250);
 assert.equal((await status(a)).invited,10);
 assert.equal(await keys('1520000000000000011'),35);
 assert.equal(await keys('1520000000000000012'),30);
 const notes=await f.json(a,'/api/game?view=notifications');
 assert.equal(notes.list.filter(item=>item.kind==='referral'&&!item.read).length,10);
});

test('Max Kingdom restores stored property, fills valid lots once, seats four players and targets one resident for Max Rage',async t=>{
 const {kingdomStats,buildingPlacementError}=await import('../web/kingdom-rules.js');
 const {residentRage,computerPlan}=await import('../web/kingdom-computer.js');
 const f=tradeFixture(t),member=f.player('guest'),owner=f.player('owner',35,{admin:true,wallet:{kingdom:{
  houses:[{id:'home',kind:'house',x:7,z:1,rotation:0,level:1,builtAt:Date.now()}],
  storage:[{id:'stored',kind:'forge',level:1,storedMana:42,collectedAt:Date.now()}]}}});
 await f.command(member,'admin.kingdom.max',{},403);
 await f.command(member,'admin.kingdom.rage',{houseId:'home',resident:'cube'},403);
 const first=await f.command(owner,'admin.kingdom.max',{});
 const second=await f.command(owner,'admin.kingdom.max',{});
 const plot=kingdomStats(second.wallet);
 assert.equal(plot.buildings.length,15);assert.equal(plot.storage.length,0);
 assert.deepEqual(plot.buildings.map(b=>b.id),kingdomStats(first.wallet).buildings.map(b=>b.id));
 assert.equal(plot.houses[0].id,'home');assert.equal(plot.forges[0].id,'stored');
 assert.equal(plot.tower.level,5);assert.equal(plot.land.level,5);
 assert.equal(new Set(plot.houses.map(h=>h.computer.resident)).size,5);
 for(const home of plot.houses)assert.ok(home.computer.level===3&&home.level===5&&home.computer.playing);
 for(const b of plot.buildings)assert.equal(buildingPlacementError(plot.buildings.filter(other=>other!==b),b,plot.land.bounds,plot.trees),'');
 const [target,other]=plot.houses;
 const args={houseId:target.id,resident:target.resident};
 await f.command(owner,'admin.kingdom.rage',{enabled:false},400);
 await f.command(owner,'admin.kingdom.rage',{...args,resident:other.resident},400);
 const angry=await f.command(owner,'admin.kingdom.rage',args);
 assert.equal(angry.result.rage,100);
 assert.equal(residentRage(angry.wallet,target.resident,angry.wallet.kingdomClock),100);
 assert.ok(residentRage(angry.wallet,other.resident,angry.wallet.kingdomClock)<100);
 assert.deepEqual(angry.wallet.kingdom.houses[1].computer,other.computer);
 const pc=angry.wallet.kingdom.houses[0].computer;
 assert.equal(pc.safeMs,target.computer.safeMs);
 assert.ok(!pc.broken&&computerPlan(angry.wallet.kingdom.houses[0],angry.wallet.kingdomClock).playing);
 assert.equal(angry.wallet.kingdom.rageEnabled,undefined);
});

test('Puzzle wins validate server boards, enforce separate daily caps, and exclude previews',async t=>{
 const {nonogramPuzzle}=await import('../web/puzzle-nonogram-data.js');
 const {createMinefield,revealMinefieldCell}=await import('../web/puzzle-minesweeper.js');
 const {seededRandom}=await import('../web/game-replay.js');
 const f=tradeFixture(t),player=f.player('puzzler'),owner=f.player('owner',30,{admin:true});
 const begin=async(who,game,difficulty)=>(await f.command(who,'puzzle.begin',{game,difficulty})).result;
 const picture=run=>nonogramPuzzle(run.difficulty,run.category,run.index).solution.join('');
 const preview=await begin(owner,'nonogram','easy');
 await f.command(owner,'puzzle.preview',{token:preview.token});
 await f.command(owner,'puzzle.finish',{token:preview.token,answer:picture(preview)},400);
 for(const [difficulty,amount] of [['easy',1],['normal',2],['hard',3],['hard',3],['normal',1],['normal',0]]){
  const run=await begin(player,'nonogram',difficulty);
  const token=run.token;
  await f.command(player,'puzzle.preview',{token},403);
  await f.command(player,'puzzle.finish',{token,answer:'invalid'},400);
  const body={token,answer:picture(run)};
  const {result}=await f.command(player,'puzzle.finish',body);
  assert.equal(result.demonKeys,amount);
  await f.command(player,'puzzle.finish',body,400);
 }
 const path='/api/game?view=arcade-rankings&mode=puzzle&course=minesweeper';
 const ranks=async()=> (await f.json(player,path))['arcade-rankings'];
 f.player('private',20,{wallet:{profileHidden:true,arcadeWins:{minesweeper:40}}});
 const leader=f.player('champion',20,{wallet:{arcadeWins:{minesweeper:3}}});
 const times=async()=> (await f.json(player,path+'-time'))['arcade-rankings'];
 assert.deepEqual((await times()).rows,[]);
 assert.deepEqual((await ranks()).rows.map(r=>r.id),[leader.id]);
 await f.json(player,path.replace('minesweeper','unknown'),undefined,400);
 const {seed,token}=await begin(player,'minesweeper','hard');
 await f.command(player,'puzzle.finish',{token,answer:[0]},400);
 const board=createMinefield('hard'),answer=[0];
 revealMinefieldCell(board,0,seededRandom(seed));
 for(let cell=0;cell<board.tiles.length;cell++){
  if(board.counts[cell]>=0&&board.tiles[cell]===0){answer.push(cell*2);revealMinefieldCell(board,cell);}
 }
 assert.equal((await f.command(player,'puzzle.finish',{token,answer})).result.demonKeys,3);
 await f.command(player,'puzzle.finish',{token,answer},400);
 const updated=await ranks();
 assert.equal(updated.myRank,2);
 const mine=JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(player.id).wallet);
 assert.ok(mine.minefieldWinsAt>0&&mine.minefieldWinsAt===mine.minefieldBestAt);
 assert.deepEqual(updated.rows.map(r=>[r.score,r.mine]),[[3,false],[1,true]]);
 f.player('longer',20,{wallet:{minefieldBestMs:888888}});
 const speed=await times();
 assert.equal(speed.myRank,1);
 assert.equal(speed.rows.length,2);
 assert.ok(speed.rows[0].score>0&&speed.rows[0].score<speed.rows[1].score);
});

import {questionBank,matchAnswer,suggestAnswer,scoreAnswer} from '../server/krillion-data.mjs';
import {balanced as stakesBalance} from '../server/krillion-cards.mjs';
import {cue as jumpCue,climb} from '../web/krillion-track.js';
const krBank=questionBank(path=>JSON.parse(readFileSync(new URL('../web'+path,import.meta.url))));
const krApi='/api/krillion';
test('Puzzle games and word races unlock at 5, Fun games at 8',async t=>{
 const f=tradeFixture(t),four=f.player('four',4),five=f.player('five',5),seven=f.player('seven',7),eight=f.player('eight',8);
 for(const game of ['nonogram','minesweeper']){
  const args={game,difficulty:'easy'};
  assert.match((await f.command(four,'puzzle.begin',args,400)).error,/Level 5/);
  await f.command(f.player(game,5),'puzzle.begin',args);
 }
 assert.match((await f.command(four,'puzzle.finish',{},400)).error,/Level 5/);
 assert.match((await f.command(f.player('preview',4,{admin:true}),'puzzle.preview',{},400)).error,/Level 5/);
 for(const mode of ['daily','endless']){
  const url='/api/game?view=geometry-words',cmd={mode,action:'open'};
  await f.json(four,url,cmd,403);
  await f.json(five,url,cmd);
 }
 await f.json(four,krApi,{action:'host',kind:'words'},403);
 await f.json(five,krApi+'?kind=words');
 const race=(await f.json(five,krApi,{action:'host',kind:'words'})).room;
 await f.json(seven,krApi,{action:'join',kind:'words',code:race.code});
 for(const kind of ['krillion','orb','guess']){
  const under=f.player(kind+'under',7);
  for(const action of ['solo','quick','host'])
   assert.match((await f.json(under,krApi,{action,kind},403)).error,/Level 8/);
  await f.json(under,krApi+'?kind='+kind+'&browse=join',undefined,403);
  const host=kind==='guess'?eight:f.player(kind,8);
  const lobby=(await f.json(host,krApi,{action:'host',kind})).room;
  await f.json(under,krApi,{action:'join',kind,code:lobby.code},403);
  await f.json(under,krApi,{action:'join',kind:'words',code:lobby.code},400);
  await f.json(under,krApi+'?watch='+lobby.code+'&kind=words',undefined,403);
 }
});
function krFixture(t,n=2){
 const f=tradeFixture(t);
 const users=Array.from({length:n},(_,i)=>f.player('runner'+i,40));
 const act=(u,action,r,extra={},status)=>f.json(u,krApi,action?{action,code:r?.code,turn:r?.turn,terms:r?.terms,...extra}:undefined,status);
 async function room(wager=false,kind='krillion'){
  let {room:r}=await act(users[0],'host',null,{wager,kind});
  for(const u of users.slice(1))r=(await act(u,'join',r,{kind})).room;
  if(wager)for(const u of users){
   const {cards}=await f.json(u,krApi+'?cards=1');
   const card=cards.find(x=>!x.locked);
   assert.ok(card,JSON.stringify(cards));
   const {id,finish,copies}=card;
   r=(await act(u,'stake',r,{card:{id,finish,key:copies[0].key}})).room;
  }
  return r;
 }
 async function start(r){
  for(const u of users)r=(await act(u,'ready',r,{ready:true})).room;
  return (await act(users[0],'start',r)).room;
 }
 async function play(r,winners=users){
  const bank=await krBank;
  for(let i=0;i<r.rounds;i++){
   assert.equal(r.phase,'question');
   const before=r.players.map(p=>p.ft);
   assert.equal(r.index,i);
   assert.equal(r.question.text,bank.get(r.question.id).text);
   const answer=bank.get(r.question.id).names.values().next().value;
   for(const [j,u] of users.entries()){
    r=(await act(u,'answer',r,{answer:winners.includes(u)?answer:''})).room;
    if(j===0&&users.length>1){
     const opponent=(await act(users[1])).room;
     assert.equal(opponent.answers,undefined);
     assert.equal(opponent.prompts,undefined);
     assert.equal(opponent.players[0].answered,true);
     assert.equal(opponent.history.length,i);
     assert.equal(opponent.question.names,undefined);
     await act(u,'answer',r,{answer:'retry'},409);
    }
   }
   assert.equal(r.phase,'reveal');
   const stats=r.history.at(-1);
   assert.equal(stats.examples,undefined);
   assert.deepEqual(climb(r).map(p=>p.from),before);
   assert.deepEqual(climb(r).map(p=>p.to),before.map((ft,j)=>ft+stats.scores[j].distance));
   assert.equal(stats.samples,users.length);
   assert.equal(stats.scores[0].percentage,100*winners.length/users.length);
   assert.ok(stats.median!==null);
   for(const u of users)r=(await act(u,'next',r)).room;
  }
  return r;
 }
 return {...f,act,users,room,start,play};
}

test('Missing gameplay tags only disable underfilled GDKrillion prompts',async()=>{
 const bank=await questionBank(path=>{
  const rows=JSON.parse(readFileSync(new URL('../web'+path,import.meta.url)));
  return path==='/data/demons.json'?rows.map((row,i)=>({...row,tags:i<2?['Wave']:[]})):rows;
 });
 assert.equal(bank.has('wave'),false);
 assert.ok(bank.has('main')&&bank.has('extremes'));
 assert.ok(bank.size>=30);
 for(const q of bank.values())assert.ok(q.keys.length>=3);
});
test('GDKrillion suggests only conservative typo matches, has 72 prompts and reserves the rare recording',async()=>{
 const b=await krBank,q=b.get('main');
 assert.equal(b.size,72);
 assert.equal(new Set([...b.values()].map(q=>q.text)).size,72);
 assert.equal(b.get('forms').topic,'Gamemodes');
 for(const [key,input] of [['forms','Swing Copter'],['soundCheck','Jumper'],['mainMusic','Step'],['world','Round One'],['treasure','Ice Shards'],['shards','Path of Fire']]){
  assert.ok(matchAnswer(b.get(key),input),input);
 }
 assert.ok(b.get('anydemon').keys.length>10000);
 assert.equal(matchAnswer(q,'Stero Madness'),null);
 assert.equal(suggestAnswer(q,'Stero Madness'),'Stereo Madness');
 assert.equal(suggestAnswer(q,'Stereo Madness extra letters'),null);
 assert.equal(matchAnswer(q,'Stereo'),null);
 assert.equal(matchAnswer(q,'Theory of Everything 3'),null);
 assert.equal(matchAnswer(q,'Stereo Madness').corrected,false);
 const wide=b.get('anydemon');
 const hundred=scoreAnswer(wide,{key:wide.keys.at(-1),corrected:false},new Map(),0);
 assert.equal(hundred.distance,100);
 assert.equal(scoreAnswer(wide,{key:wide.keys.at(-1),corrected:true},new Map(),0).distance,99);
 for(let x=0;x<100;x++)assert.notEqual(jumpCue(x),'gdklegend');
 assert.equal(jumpCue(100),'gdklegend');
 assert.equal(stakesBalance([40,60,100].map(value=>({stake:{value}}))),true);
 assert.equal(stakesBalance([39,100].map(value=>({stake:{value}}))),false);
});
test('GDKrillion host controls prompt count, resets consent and plays 30 distinct rounds',async t=>{
 const f=krFixture(t),[host,guest]=f.users;
 for(const rounds of [0,31,-1,1.5,'5',null])await f.act(host,'host',null,{rounds},400);
 let {room:r}=await f.act(host,'host',null,{rounds:1});
 assert.equal(r.rounds,1);
 r=(await f.act(guest,'join',r)).room;
 r=(await f.act(guest,'ready',r,{ready:true})).room;
 await f.act(guest,'rounds',r,{rounds:10},400);
 await f.act(host,'rounds',r,{rounds:31},400);
 const old=r;
 r=(await f.act(host,'rounds',r,{rounds:30})).room;
 assert.ok(r.players.every(p=>!p.ready));
 assert.equal((await f.act(guest)).room.rounds,30);
 await f.act(guest,'ready',old,{ready:true},409);
 r=await f.start(r);
 await f.act(host,'rounds',r,{rounds:1},400);
 r=await f.play(r,[host]);
 assert.equal(r.phase,'finished');assert.equal(r.keys,1);
 assert.equal(new Set(r.history.map(h=>h.prompt.id)).size,30);
 assert.equal(r.players[0].ft,r.history.reduce((a,h)=>a+h.scores[0].distance,0));
 assert.equal(r.players[1].ft,0);
 assert.equal(r.winner,host.id);
});
test('GDKrillion one-prompt game uses average for rewards and keeps height on resume',async t=>{
 const f=krFixture(t),[u,v]=f.users;
 let {room:r}=await f.act(u,'host',null,{rounds:1});
 r=await f.start((await f.act(v,'join',r)).room);
 const q=(await krBank).get(r.question.id);
 r=(await f.act(v,'answer',r,{answer:''})).room;
 r=(await f.act(u,'answer',r,{answer:q.names.get(q.keys.at(-1))})).room;
 const ft=r.players[0].ft;
 assert.ok(ft>=50);
 assert.equal((await f.act(u)).room.players[0].ft,ft);
 r=(await f.act(v,'next',r)).room;
 r=(await f.act(u,'next',r)).room;
 assert.equal(r.keys,ft>=80?3:2);
 assert.deepEqual(climb(r)[0],{from:ft,to:ft,gain:0});
});
test('GDKrillion solo first answers, daily rewards, timeouts and reconnects',async t=>{
 const f=krFixture(t,1),[u]=f.users;
 let r=(await f.act(u,'solo',null,{rounds:1})).room;
 assert.equal(r.rounds,1);
 assert.equal(r.solo,true);
 assert.equal(r.question.level,'Easy');
 assert.equal((await f.act(u)).room.code,r.code);
 assert.equal((await f.act(u)).room.players[0].leaves,undefined);
 await f.act(u,'focus',r,{away:true},400);
 r=await f.play(r);
 assert.equal(r.winner,u.id);assert.equal(r.keys,1);
 assert.equal((await f.act(u)).keys,4);
 await f.act(u,'leave',r);
 r=(await f.act(u,'solo')).room;
 assert.equal(r.rounds,5);
 f.sqlite.prepare('UPDATE krillion_rooms SET game=json_set(game,\'$.deadline\',0),deadline=0').run();
 const timeout=(await f.act(u)).room;
 assert.equal(timeout.phase,'reveal');assert.equal(timeout.history[0].scores[0].name,'Time up');
 await f.act(u,'answer',r,{answer:'late'},409);
});
test('GDKrillion four-way ties allow only tied players to throw again and hide moves',async t=>{
 const f=krFixture(t,4),[a,b,c,d]=f.users;
 const lobby=await f.room();
 await f.act(f.player('extra'),'join',lobby,{},400);
 let r=await f.play(await f.start(lobby));
 assert.equal(r.phase,'duel');
 assert.equal(new Set(r.players.map(x=>x.ft)).size,1);
 r=(await f.act(a,'answer',r,{answer:'rock'})).room;
 assert.equal((await f.act(d)).room.answers,undefined);
 for(const p of [b,c,d])r=(await f.act(p,'answer',r,{answer:p===b?'rock':'scissors'})).room;
 assert.deepEqual(r.contenders,[a.id,b.id]);
 await f.act(d,'answer',r,{answer:'paper'},400);
 await f.act(b,'answer',r,{answer:'paper'});
 r=(await f.act(a,'answer',r,{answer:'rock'})).room;
 assert.equal(r.winner,b.id);
});
test('GDKrillion wagers lock physical copies and settle a four-player pot exactly once',async t=>{
 const f=krFixture(t,4),[a,b]=f.users;
 const [row]=await tradePool('Easy');
 for(const u of f.users)f.card(u,row,2,1);
 let lobby=await f.room(true);
 assert.equal(lobby.balanced,true);
 await f.act(b,'start',lobby,{},400);
 let r=await f.start(lobby);
 assert.throws(()=>f.sqlite.prepare("UPDATE game_cards SET card='{}' WHERE player_id=?").run(a.id),/krillion_locked/);
 assert.throws(()=>f.sqlite.prepare('DELETE FROM game_cards WHERE player_id=?').run(b.id),/krillion_locked/);
 await f.act(b,'leave',r,{},400);
 r=await f.play(r,[a]);
 assert.equal(r.winner,a.id);
 assert.equal(f.owned(a,row[0]).copies,5);
 assert.equal(f.owned(b,row[0]).copies,1);
 assert.equal((await f.act(a)).remaining,2);
 await f.act(a,'next',r);assert.equal(f.owned(a,row[0]).copies,5);
});
test('GDKrillion void after four focus losses returns cards, counts starts and allows casual play after the limit',async t=>{
 const f=krFixture(t),[a,b]=f.users,[row]=await tradePool('Easy');
 for(const u of f.users)f.card(u,row,2);
 for(let i=0;i<3;i++){
  let r=await f.start(await f.room(true));
  for(let j=0;j<4;j++){
   await f.act(a,'focus',r,{away:true});
   await f.act(a,'focus',r,{away:true});
   r=(await f.act(a,'focus',r,{away:false})).room;
   if(j===2)await f.act(b,'void',r,{},400);
  }
  assert.equal(r.players[0].leaves,4);
  await f.act(a,'void',r,{},400);
  r=(await f.act(b,'void',r)).room;
  assert.equal(r.winner,null);
  assert.equal(f.owned(b,row[0]).copies,2);
  for(const u of f.users)await f.act(u,'leave',r);
 }
 await f.act(a,'host',null,{wager:true},400);
 assert.equal((await f.act(a)).remaining,0);
 assert.equal((await f.room(false)).wager,false);
 f.sqlite.prepare('UPDATE krillion_daily SET day=day-1').run();
 assert.equal((await f.act(a)).remaining,3);
});

import {closeSeason,settleSeason} from '../server/arena-season.mjs';
import {seasonOne,seasonPrize} from '../web/arena-season.js';
import {arenaRanks as seasonRanks} from '../web/pvp-ranks.js';

test('Season 1 freezes final Elo and pays each placed rank once across restarts',t=>{
 const f=tradeFixture(t),sql=f.sqlite,db={immediate:fn=>fn(sql)},end=seasonOne.end;
 const entries=seasonRanks.map((r,i)=>{
  const u=f.player('season'+i,40,{wallet:{demonBanner:{},demonKeys:10,gems:25}});
  sql.prepare('INSERT INTO game_pvp_players(player_id,elo,placements) VALUES(?,?,3)').run(u.id,r.start);
  return u;
 });
 assert.equal(settleSeason(db,end-1),0);
 closeSeason(db,end);
 sql.prepare('UPDATE game_pvp_players SET elo=0').run();
 assert.equal(settleSeason(db,end+1),29);
 assert.equal(settleSeason({immediate:db.immediate},end+2),0);
 for(const [i,u] of entries.entries()){
  const w=JSON.parse(sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(u.id).wallet);
  const {keys,gems}=seasonPrize(seasonRanks[i]);
  assert.equal(w.demonKeys,10);
  assert.equal(w.specialKeys,keys);
  assert.equal(w.gems,25+gems);
 }
});

test('Harder or Easier is a two-person team with private selection, one Guesser, capped questions and shared keys',async t=>{
 const f=krFixture(t),[a,b]=f.users,v=f.player('viewer',40);
 for(const bad of [{wager:true},{rounds:4},{rounds:16},{rounds:8.5},{tier:11},{hostRole:'admin'}])
  await f.act(a,'host',null,{kind:'guess',...bad},400);
 let lobby=await f.room(false,'guess');
 await f.act(v,'join',lobby,{kind:'guess'},400);
 await f.act(b,'configure',lobby,{tier:10},403);
 lobby=(await f.act(a,'visibility',lobby,{rounds:5,tier:10,hostRole:'guesser',listed:true,allowWatch:true})).room;
 let r=await f.start(lobby);
 const cards=r.guess.cards,deadline=r.deadline;
 assert.ok(deadline>Date.now()+598000&&deadline<=Date.now()+600000);
 assert.equal(r.guess.haver,b.id);assert.equal(r.guess.guesser,a.id);
 assert.equal(r.wager,false);assert.equal(r.rounds,5);
 assert.ok(cards.length>150&&cards.every(c=>c.difficulty==='Extreme Demon'));
 assert.equal(r.guess.total,500);
 const excluded=(await tradePool('Extreme Demon')).toSorted((a,b)=>(a[4]||0)-(b[4]||0))[0][0];
 await f.act(b,'choose',r,{cardId:excluded},400);
 const cardId=cards[0].id;
 await f.act(a,'choose',r,{cardId},403);
 r=(await f.act(b,'choose',r,{cardId})).room;
 assert.equal(r.guess.mine,cardId);
 const w=await f.json(v,krApi+'?watch='+r.code);
 assert.equal(w.spectator,true);
 for(const view of [w,await f.act(a)]){
  assert.equal(view.room.guess.mine,undefined);assert.equal(view.room.guess.revealed,undefined);
  assert.equal(view.room.secret,undefined);
 }
 const noBoard=await f.json(a,krApi+'?knownBoard='+r.guess.boardId);
 assert.equal(noBoard.room.guess.cards,undefined);
 await f.act(b,'ask',r,{text:'Is it long?'},403);
 await f.act(b,'guess',r,{cardId},403);
 await f.act(a,'ask',r,{text:'Is it '+cards[0].name+'?'},422);
 for(const reply of ['Maybe','Yes','No','Yes','No']){
  r=(await f.act(a,'ask',r,{text:'Does it have two words?'})).room;
  await f.act(a,'reply',r,{reply:'Yes'},403);
  await f.act(a,'guess',r,{cardId},409);
  await f.act(b,'reply',r,{reply:'Another reply'},400);
  r=(await f.act(b,'reply',r,{reply})).room;
  assert.equal(r.deadline,deadline);
 }
 await f.act(a,'ask',r,{text:'One more?'},409);
 r=(await f.act(a,'guess',r,{cardId})).room;
 assert.equal(r.phase,'finished');assert.equal(r.winner,a.id);
 assert.equal(r.guess.revealed,cardId);
 assert.deepEqual(r.guess.rewards,{[a.id]:2,[b.id]:2});
 assert.equal((await f.act(b)).keys,3);
 assert.equal((await f.act(a)).keys,3);
 assert.equal((await f.json(a,krApi+'?board=today&kind=guess')).best,1);
 assert.equal((await f.json(b,krApi+'?board=today&kind=guess')).best,0);
});
test('A wrong final guess, departure or expiry ends the team game without a payout',async t=>{
 const f=krFixture(t),[a,b]=f.users;
 for(const action of ['guess','leave','expired']){
  let r=await f.start(await f.room(false,'guess'));
  assert.equal(r.guess.haver,a.id);
  const [c,d]=r.guess.cards;
  r=(await f.act(a,'choose',r,{cardId:c.id})).room;
  if(action==='guess')await f.act(b,'guess',r,{cardId:d.id});
  else if(action==='leave')await f.act(b,'leave',r,{confirm:true});
  else{
   f.sqlite.prepare("UPDATE krillion_rooms SET game=json_set(game,'$.deadline',0),deadline=0 WHERE code=?").run(r.code);
   await f.act(b,'guess',r,{cardId:c.id});
  }
  r=(await f.act(a)).room;
  assert.equal(r.phase,'finished');assert.equal(r.winner,null);
  assert.equal((await f.act(a)).keys,5);
  if(action!=='leave')await f.act(b,'leave',r);
  await f.act(a,'leave',r);
 }
});
for(const kind of ['krillion','guess'])test('Only the host can limit access, kick, ban and restore a guest in '+kind,async t=>{
 const f=krFixture(t),[a,b]=f.users;
 let r=(await f.act(a,'host',null,{kind,listed:true,friendsOnly:true})).room;
 const browse=mode=>f.json(b,krApi+'?kind='+kind+'&browse='+mode);
 const watch=()=>krApi+'?watch='+r.code;
 await f.act(b,'join',r,{kind},403);
 await f.json(b,watch(),undefined,403);
 assert.equal((await browse('join')).rooms.length,0);
 f.sqlite.prepare('INSERT INTO game_friendships VALUES(?,?,?,?,?)').run(...[a.id,b.id].sort(),a.id,1,Date.now());
 assert.equal((await browse('join')).rooms[0].code,r.code);
 assert.equal((await f.json(b,watch())).spectator,true);
 r=(await f.act(b,'join',r,{kind})).room;
 for(const action of ['ban','kick','unban','visibility'])await f.act(b,action,r,{target:a.id},403);
 r=(await f.act(a,'ready',r,{ready:true})).room;
 r=(await f.act(a,'kick',r,{target:b.id})).room;
 assert.equal(r.players[0].ready,false);assert.equal((await f.act(b)).room,null);
 r=(await f.act(b,'join',r,{kind})).room;
 r=(await f.act(a,'ban',r,{target:b.id})).room;
 await f.act(b,'join',r,{kind},403);
 assert.equal((await browse('join')).rooms.length,0);
 assert.equal((await browse('watch')).rooms.length,0);
 await f.json(b,watch(),undefined,403);
 r=(await f.act(a,'unban',r,{target:b.id})).room;
 r=(await f.act(b,'join',r,{kind})).room;
 assert.equal(r.players.length,2);
});

test('Private wagers settle forfeits once in GDKrillion',async t=>{
 const kind='krillion';
 const f=krFixture(t),[a,b]=f.users,v=f.player('viewer',40),[row]=await tradePool('Easy');
 f.card(a,row,2,1);f.card(b,row,2,1);
 const r=await f.start(await f.room(true,kind));
 await f.json(v,krApi+'?watch='+r.code,undefined,403);
 await f.act(a,'leave',r,{confirm:true});
 await f.act(a,'join',r,{kind},404);
 assert.equal((await f.act(b)).room.winner,b.id);
 assert.equal(f.owned(a,row[0]).copies,1);
 assert.equal(f.owned(b,row[0]).copies,3);
});

test('Geometry Wordle hides the daily word and credits the first solve exactly once',async t=>{
 const f=krFixture(t),[a]=f.users,path='/api/game?view=geometry-words';
 const daily=await f.json(a,path,{mode:'daily',action:'open'});
 assert.equal(daily.answer,undefined);
 const word=f.sqlite.prepare('SELECT answer FROM word_daily').get().answer;
 const guess={mode:'daily',action:'guess',word,attempt:0,token:daily.token};
 await f.json(a,path,{...guess,word:'QXZQX'},400);
 assert.equal((await f.json(a,path,guess)).keys,2);
 await f.json(a,path,guess,409);
});

test('Infinite Charge is owner-only, validated and reversible',async t=>{
 const f=tradeFixture(t),owner=f.player('testowner',40,{admin:true}),user=f.player('normaluser',40);
 const action='admin.arena.infiniteCharge';
 await f.command(user,action,{enabled:true},403);
 await f.command(owner,action,{enabled:1},400);
 for(const enabled of [true,false])assert.equal((await f.command(owner,action,{enabled})).wallet.infiniteCharge,enabled);
});
test('Launch reset requires the owner, matching locked snapshot and a single permanent receipt',async t=>{
 const f=krFixture(t,1),[u]=f.users,owner=f.player('launch',40,{admin:true}),path='/api/game?view=launch-reset';
 const cmd={confirm:'RESET ALL PLAYTEST SAVES',count:2,lock:123};
 await f.json(u,path,undefined,403);
 await f.json(u,path,cmd,403);
 await f.json(owner,path,cmd,409);
 f.card(u,(await tradePool('Easy'))[0],2);
 await f.act(u,'solo');
 f.sqlite.exec('UPDATE game_maintenance SET locked_at=123');
 assert.deepEqual(await f.json(owner,path),{count:2,lock:123,available:true});
 await f.json(owner,path,{...cmd,confirm:'ok'},400);
 await f.json(owner,path,{...cmd,count:1},409);
 assert.equal(f.sqlite.prepare('SELECT count(*) n FROM game_cards').get().n,1);
 assert.deepEqual(await f.json(owner,path,cmd),{count:2,available:false});
 await f.json(owner,path,cmd,409);
 assert.equal((await f.json(owner,path)).available,false);
 for(const row of f.sqlite.prepare('SELECT * FROM game_profiles').all()){
  const w=JSON.parse(row.wallet);
  assert.equal(w.playerXp,0);
  assert.equal(w.coins,newWallet().coins);
  assert.equal(row.revision,w.cardsRevision);
 }
 for(const table of ['game_cards','krillion_rooms','krillion_seats'])assert.equal(f.sqlite.prepare('SELECT count(*) n FROM '+table).get().n,0);
 assert.equal(f.sqlite.prepare('SELECT locked_at FROM game_maintenance').get().locked_at,123);
});
test('Wordle allows an optional hint after three guesses and a seventh guess',async t=>{
 const f=krFixture(t),[a]=f.users,path='/api/game?view=geometry-words';
 const daily=await f.json(a,path,{mode:'daily',action:'open'});
 const answer=f.sqlite.prepare('SELECT answer FROM word_daily').get().answer;
 const words=(await import('../server/word-bank.json',{with:{type:'json'}})).default.answers.map(row=>row[0]).filter(w=>w!==answer);
 const send=(action,attempt,word,status)=>f.json(a,path,{action,token:daily.token,mode:'daily',attempt,word},status);
 await send('hint',0,null,400);
 for(let i=0;i<6;i++){
  const response=await send('guess',i,words[i]);
  assert.equal(response.done,false);
  if(i===2){
   assert.equal(response.initial,undefined);
   assert.equal((await send('hint',3)).initial,answer[0]);
  }
 }
 assert.equal((await send('guess',6,answer)).won,true);
});
test('Solo clues distinguish word counts, creator letters, grade comparisons and uncertain clues',async()=>{
 const {replyToQuestion}=await import('../server/guess-rival.mjs');
 const card={name:'Abyss of Darkness',creator:'Exen',difficulty:'Extreme Demon',length:'XL'};
 for(const [question,answer] of [
  ['Does it have two words?','No'],['Is it three words?','Yes'],['Does the creator start with E?','Yes'],
  ['Is it harder than an Insane Demon?','Yes'],['Is it above Auto?','Yes'],['Is it a hard demon?','No'],
  ['Is it XL?','Yes'],['Does it end with a vowel?','No'],['Is the music good?','Maybe']
 ])assert.equal(replyToQuestion(card,question),answer,question);
});
test('Solo rival understands inclusive ranges, demon shorthand and complete creator names',async()=>{
 const {replyToQuestion:reply}=await import('../server/guess-rival.mjs');
 const {difficulties}=await import('../web/drop-access.js');
 const card={id:102030,name:'The Last 7',creator:'Space-UK 2',difficulty:'Harder',length:'Long'};
 for(const [i,difficulty] of difficulties.entries()){
  const level={...card,difficulty};
  for(const q of ['Easy-Insane?','Is it Easy – Insane?','Between Easy and Insane?','Insane to Easy?'])
   assert.equal(reply(level,q),i>=1&&i<=5?'Yes':'No',difficulty+' '+q);
  for(const [j,alias] of ['ED','MD','HD','ID','Extreme'].entries())
   assert.equal(reply(level,'Is it an '+alias+'?'),i===6+j?'Yes':'No',difficulty+' '+alias);
 }
 for(const [question,expected] of [
  ['Is it an extreme?','No'],['Is it a demon?','No'],['insane demon or extreme?','No'],
  ['Is it Hard or harder?','Yes'],['Is it easier than an ED?','Yes'],['Harder than Hard?','Yes'],
  ['Is it a hard demon?','No'],['Is it at most Normal?','No'],['Is it non-demon?','Yes'],
  ['Is it by Space UK 2?','Yes'],['Creator:spaceuk2?','Yes'],['Did Space-UK 2 create it?','Yes'],
  ['Is Space-UK 2 the creator?','Yes'],['Is the creator Space?','No'],['Creator starts with SP?','Yes'],
  ['Does the creator’s name end with 2?','Yes'],['Does the creator contain uk?','Yes'],
  ['Does the name contain Last?','Yes'],['Is the first letter of the creator S?','Yes'],
  ['Does the creator have a K in their name?','Yes'],['Does it start with A or T?','Yes'],
  ['Does the creator start with letter S?','Yes'],['Is the level ID six digits?','Yes'],
  ['Is the ID above 100,000?','Yes'],['Is it XL?','No']
 ])assert.equal(reply(card,question),expected,question);
 assert.equal(reply({...card,creator:'EndLevel'},'Is the creator EndLevel?'),'Yes');
 assert.equal(reply({...card,creator:'Unknown'},'Is it by Space UK 2?'),'Maybe');
});
test('Harder or Easier accepts short clues in a real solo turn',async t=>{
 const f=krFixture(t,1),[u]=f.users;
 let r=(await f.act(u,'solo',null,{kind:'guess',tier:4,rounds:10,ai:'normal'})).room;
 for(const [text,expected] of [['Easy–Insane?','Yes'],['Is it an Extreme?','No'],['ED?','No'],['HD?','No'],['ID?','No']]){
  r=(await f.act(u,'ask',r,{text})).room;
  assert.equal(r.guess.clues.at(-1).answer,expected,text);
 }
 await f.act(u,'ask',r,{text:'Z?'},400);
 await f.act(u,'ask',r,{text:'<ED>'},400);
});
test('Solo AI is the Haver with 150+ choices per tier, timed hints and one recorded guess per game',async t=>{
 const f=krFixture(t,1),[u]=f.users;
 for(let tier=0;tier<=10;tier++){
  const ai=['easy','normal','hard'][tier%3];
  let r=(await f.act(u,'solo',null,{kind:'guess',ai,tier,rounds:15})).room;
  assert.equal(r.phase,'ask');assert.equal(r.guess.guesser,u.id);
  assert.equal(new Set(r.guess.cards.map(c=>c.id)).size,192);
  assert.ok(r.guess.total>192&&r.guess.cards.every(c=>c.name));
  assert.ok(r.guess.cards.every(c=>c.length&&c.length!=='Unknown'));
  assert.equal(r.guess.mine,undefined);
  assert.equal(Boolean(r.guess.hint),ai==='easy');
  for(const text of ['Does it start with A?','Does the creator start with X?','Is it an Extreme Demon?','Is it XL?'])
   r=(await f.act(u,'ask',r,{text})).room;
  assert.equal(r.guess.clues.length,4);
  assert.equal(Boolean(r.guess.hint),ai!=='hard');
  const {secret}=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
  r=(await f.act(u,'guess',r,{cardId:secret})).room;
  assert.equal(r.winner,u.id);
  await f.act(u,'leave',r);
 }
 const board=await f.json(u,krApi+'?kind=guess&board=today');
 assert.equal(board.total,1);assert.equal(board.best,11);
 assert.equal((await f.json(u,krApi+'?kind=guess&board=week')).total,0);
});
test('Only listed lobbies enter the directory and a host can close spectator access',async t=>{
 const f=krFixture(t),[a,b]=f.users;
 let r=(await f.act(a,'host',null,{listed:true})).room;
 const browse=mode=>f.json(b,krApi+'?browse='+mode);
 assert.equal((await browse('watch')).rooms.length,1);
 assert.equal((await browse('join')).rooms[0].code,r.code);
 r=(await f.act(a,'visibility',r,{listed:true,allowWatch:false})).room;
 assert.equal((await browse('watch')).rooms.length,0);
 assert.equal((await browse('join')).rooms.length,1);
 await f.json(b,krApi+'?watch='+r.code,undefined,403);
});

test('Fun boards exclude owner scores before ranking for both windows and both games',async t=>{
 const f=krFixture(t),[a,b]=f.users;
 const {recordScore,standings}=await import('../server/fun-scores.mjs');
 const adminOwner=f.sqlite.prepare('SELECT owner FROM game_profiles WHERE player_id=?').get(a.id).owner;
 const now=Date.now();
 for(const day of [now,now-86400000]){
  recordScore(f.sqlite,a.id,1000,92,day);
  recordScore(f.sqlite,b.id,55,3,day);
 }
 for(const kind of ['krillion','guess'])for(const week of [true,false]){
  const result=standings(f.sqlite,a.id,kind,week,now,{adminOwner,discordOnly:0});
  assert.equal(result.rank,null);assert.equal(result.best,0);
  assert.deepEqual(result.rows.map(r=>[r.id,r.rank,r.score]),[[b.id,1,kind==='guess'?3:55]]);
 }
});

test('A 15-prompt solo run has no repeats and daily and weekly results are independent',async t=>{
 const f=krFixture(t,1),[u]=f.users;
 await f.act(u,'solo',null,{rounds:16},400);
 const r=(await f.act(u,'solo',null,{rounds:15})).room;
 const {prompts}=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
 assert.equal(new Set(prompts).size,15);
 const finished=await f.play(r);
 assert.equal(finished.comparison,null);
 const today=await f.json(u,krApi+'?board=today');
 assert.equal(today.best,finished.players[0].ft);
 assert.equal((await f.json(u,krApi+'?board=week')).total,0);
 const prior=f.player('earlier',40),{recordScore,comparison,standings}=await import('../server/fun-scores.mjs');
 const now=86400000*90000;
 recordScore(f.sqlite,prior.id,115,1,now-86400000);
 recordScore(f.sqlite,prior.id,127,3,now-7*86400000);
 recordScore(f.sqlite,prior.id,129,3,now-8*86400000);
 recordScore(f.sqlite,prior.id,210,6,now);
 assert.equal(standings(f.sqlite,prior.id,'krillion',true,now).best,127);
 assert.equal(standings(f.sqlite,prior.id,'guess',true,now).best,4);
 assert.equal(standings(f.sqlite,prior.id,'krillion',false,now).best,210);
 assert.equal(comparison(f.sqlite,u.id,210,now).percent,0);
 assert.equal(comparison(f.sqlite,u.id,211,now).percent,100);
});
test('An owner can open a wager room to spectators without exposing stakes or enabling actions',async t=>{
 const f=krFixture(t),[a,b]=f.users;
 let r=(await f.act(a,'host',null,{wager:true,listed:true})).room;
 assert.equal(r.allowWatch,false);
 await f.json(b,krApi+'?watch='+r.code,undefined,403);
 r=(await f.act(a,'visibility',r,{allowWatch:true,listed:true})).room;
 const spectator=await f.json(b,krApi+'?watch='+r.code);
 assert.equal(spectator.spectator,true);
 assert.ok(spectator.room.players.every(p=>p.stake===null));
 await f.json(b,krApi+'?watch='+r.code,{action:'ready',ready:true},403);
});

test('Harder or Easier votes select all curated tiers, including cards beyond the opening page',async t=>{
 const f=krFixture(t),[a,b]=f.users;
 let r=await f.room(false,'guess');
 r=(await f.act(a,'configure',r,{rounds:10,tier:-2})).room;
 await f.act(b,'ready',r,{ready:true},400);
 await f.act(a,'vote',r,{tier:-2},400);
 for(const u of f.users)r=(await f.act(u,'vote',r,{tier:-1})).room;
 assert.deepEqual(r.guess.votes,[-1,-1]);
 r=(await f.act(b,'style',r,{style:3})).room;
 assert.equal(r.players[1].style,3);assert.equal(r.players[1].level,40);
 r=await f.start(r);
 assert.equal(r.guess.tier,-1);const menu=new Set();
 for(const tier of ['Auto','Easy','Normal','Hard','Harder','Insane','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'])
  if(!tier.endsWith(' Demon'))for(const row of await tradePool(tier))menu.add(row[0]);
 assert.equal(r.guess.total,menu.size+5*500);
 const cardId=10565740;
 assert.ok(!r.guess.cards.some(c=>c.id===cardId));
 r=(await f.act(a,'choose',r,{cardId})).room;
 assert.equal(r.guess.secretCard.name,'Bloodbath');
 assert.equal((await f.act(b)).room.guess.secretCard,undefined);
 const result=(await f.act(b,'guess',r,{cardId})).room;
 assert.equal(result.winner,b.id);assert.equal(result.guess.attempt.id,cardId);
});

// Exercise the real deadline transition rather than editing a resolved room.
async function playOrb(t,f,user,action,r,options){
 const start=(await f.act(user,action,r,options)).room;
 assert.equal(start.orb.pending.actor,user.id);
 assert.equal(start.deadline,start.orb.pending.endsAt);
 assert.ok(start.deadline>Date.now());
 t.mock.timers.setTime(start.deadline);
 const done=(await f.act(user)).room;
 assert.equal(done.orb.pending,undefined);
 if(done.phase==='pulse')t.mock.timers.setTime(done.orb.readyAt);
 return done;
}

test('Orb Roulette keeps scans private, rejects stale moves and handles the four-seat pot once',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.now()});
 const f=krFixture(t,4),[a,b,c,d]=f.users,[row]=await tradePool('Easy');
 for(const u of f.users)f.card(u,row,2,1);
 let r=await f.room(true,'orb');
 r=(await f.act(a,'visibility',r,{listed:false,allowWatch:true})).room;
 r=await f.start(r);
 assert.equal(r.phase,'pulse');
 const raw=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
 raw.core.readyAt=0;raw.core.seat=0;raw.core.bag=['yellow','red','red','red'];
 raw.players[0].items=['scan','amp','drink','heal'];
 raw.players[1].hp=2;raw.players[2].hp=1;raw.players[3].hp=1;
 f.sqlite.prepare('UPDATE krillion_rooms SET game=? WHERE code=?').run(JSON.stringify(raw),r.code);
 await f.act(b,'pulse',r,{target:a.id},403);
 const first=r;
 r=await playOrb(t,f,a,'use',r,{slot:0});
 assert.equal(r.orb.scan,'yellow');
 assert.deepEqual(r.orb.counts,[3,1]);
 await f.act(a,'use',first,{slot:1},409);
 const visitor=f.player('spectator',40);
 for(const res of [await f.act(b),await f.json(visitor,krApi+'?watch='+r.code)]){
  assert.equal(res.room.orb.scan,undefined);
  assert.equal(res.room.orb.log[0].color,undefined);
  assert.equal(res.room.core,undefined);
 }
 r=await playOrb(t,f,a,'pulse',r,{target:a.id});
 assert.equal(r.orb.actor,a.id);assert.equal(r.orb.scan,undefined);assert.equal(r.players[0].hp,5);
 r=await playOrb(t,f,a,'use',r,{slot:1});
 assert.equal(r.orb.amp,true);
 r=await playOrb(t,f,a,'pulse',r,{target:b.id});
 assert.equal(r.players[1].hp,0);assert.equal(r.orb.actor,c.id);
 r=await playOrb(t,f,c,'pulse',r,{target:c.id});
 r=await playOrb(t,f,d,'pulse',r,{target:d.id});
 assert.equal(r.winner,a.id);assert.equal(r.keys,2);
 await f.act(a);await f.act(b);
 assert.deepEqual(f.users.map(u=>f.owned(u,row[0]).copies),[5,1,1,1]);
});

test('Solo orbs support one to three AI rivals, single-use tools, skipped turns, and capped recovery',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.now()});
 const f=krFixture(t,1),[a]=f.users;
 for(const bots of [0,4,1.5])await f.act(a,'solo',null,{kind:'orb',bots},400);
 for(const bots of [1,2,3]){
  let r=(await f.act(a,'solo',null,{kind:'orb',bots})).room;
  assert.equal(r.players.length,bots+1);assert.ok(r.players.every(p=>p.hp===5));
  const raw=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
  raw.core.readyAt=0;raw.core.bag=['red','yellow','red'];raw.players[0].hp=2;
  raw.players[0].items=['cuffs','heal','drink','amp'];
  f.sqlite.prepare('UPDATE krillion_rooms SET game=? WHERE code=?').run(JSON.stringify(raw),r.code);
  const target=r.players[1].id;
  r=await playOrb(t,f,a,'use',r,{slot:0,target});
  assert.equal(r.players[1].bound,true);
  await f.act(a,'use',r,{slot:0,target},400);
  r=await playOrb(t,f,a,'use',r,{slot:1});
  assert.equal(r.players[0].hp,3);
  r=await playOrb(t,f,a,'use',r,{slot:2});
  assert.deepEqual(r.orb.counts,[1,1]);
  r=await playOrb(t,f,a,'pulse',r,{target});
  assert.equal(r.orb.actor,r.players[2]?.id||a.id);assert.equal(r.players[1].bound,false);
  await f.act(a,'leave',r);
 }
});

import {dealItems} from '../server/orb-match.mjs';
import {racePoints} from '../server/geometry-words.mjs';

test('Orb stages draw with replacement, keep unused slots and refill after the eighth slot is used',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.now()});
 const pool=['drink','scan'],pick=()=>1;
 let slots=dealItems([],1,pool,pick);
 assert.deepEqual(slots,Array(8).fill(null));
 slots=dealItems(slots,2,pool,pick);
 assert.deepEqual(slots.filter(Boolean),['scan','scan']);
 slots=dealItems(slots,3,pool,()=>0);
 assert.deepEqual(slots.filter(Boolean),['scan','scan','drink','drink','drink','drink']);
 slots=dealItems(slots,3,pool,pick);
 assert.equal(slots.length,8);assert.equal(slots[7],'scan');
 slots[5]=null;assert.equal(dealItems(slots,3,pool,pick)[5],'scan');
 const f=krFixture(t,1),[a]=f.users;
 let r=(await f.act(a,'solo',null,{kind:'orb',bots:3})).room;
 assert.equal(new Set(r.players.map(p=>p.cube.kit)).size,4);
 assert.deepEqual(r.orb.items,Array(8).fill(null));
 for(const count of [2,6,8]){
  const raw=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
  raw.core.readyAt=0;raw.core.bag=['yellow'];
  f.sqlite.prepare('UPDATE krillion_rooms SET game=? WHERE code=?').run(JSON.stringify(raw),r.code);
  r=await playOrb(t,f,a,'pulse',r,{target:a.id});
  assert.equal(r.orb.items.filter(Boolean).length,count);
 }
 t.mock.timers.setTime(r.orb.readyAt-1);
 await f.act(a,'pulse',r,{target:a.id},409);
 f.sqlite.prepare("UPDATE krillion_rooms SET game=json_set(game,'$.core.readyAt',0) WHERE code=?").run(r.code);
 await f.act(a,'use',r,{slot:8},400);
 r=await playOrb(t,f,a,'use',r,{slot:7,target:r.players[1].id});
 assert.equal(r.orb.items[7],null);
});
test('Five-seat word race keeps words private, stops at the first solve and rejects late guesses',async t=>{
 const f=krFixture(t,5),[a,b]=f.users,kind='words';
 for(const options of [{maxPlayers:6},{minutes:2},{minutes:8},{rounds:11},{wager:true}])await f.act(a,'host',null,{kind,...options},400);
 let r=(await f.act(a,'host',null,{kind,rounds:2,minutes:7,maxPlayers:5,listed:true})).room;
 for(const u of f.users.slice(1))r=(await f.act(u,'join',r,{kind})).room;
 const watcher=f.player('viewer',40);
 await f.act(watcher,'join',r,{kind},400);
 assert.equal((await f.json(watcher,krApi+'?browse=join&kind=words')).rooms.length,0);
 r=await f.start(r);
 assert.equal(r.players.length,5);assert.equal(r.phase,'race');
 assert.equal(r.race.answer,undefined);assert.equal(r.race.used,undefined);
 const state=()=>JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(r.code).game);
 const first=state().race.answer;
 const testWord='REBAR';
 await f.act(b,'word',r,{word:'BITCH',attempt:0},400);
 await f.act(b,'word',r,{word:'ZXYQX',attempt:0},400);
 r=(await f.act(b,'word',r,{word:testWord,attempt:0})).room;
 assert.equal(r.race.boards[1].rows[0].word,testWord);
 for(const x of [await f.act(a),await f.json(watcher,krApi+'?watch='+r.code)]){
  const row=x.room.race.boards[1].rows[0];
  assert.equal(row.word,undefined);assert.equal(row.marks.length,5);
  assert.equal(x.room.race.answer,undefined);
 }
 const previous=r;
 r=(await f.act(a,'word',r,{word:first,attempt:0})).room;
 assert.equal(r.phase,'intermission');assert.equal(r.race.answer,first);
 await f.act(b,'word',previous,{word:first,attempt:1},409);
 const expire=()=>f.sqlite.prepare('UPDATE krillion_rooms SET deadline=1,game=json_set(game,\'$.deadline\',1) WHERE code=?').run(r.code);
 expire();r=(await f.act(a)).room;
 assert.equal(r.race.round,2);assert.notEqual(first,state().race.answer);
 const second=state().race.answer;
 r=(await f.act(a,'word',r,{word:second,attempt:0})).room;
 assert.equal(r.phase,'finished');assert.equal(r.winner,a.id);assert.equal(r.keys,1);
 assert.equal((await f.act(a)).keys,9);
});
test('Word race timeout uses each player’s best row and shares a positive tie',async t=>{
 assert.equal(racePoints(['hit','absent','near','near','hit']),6);
 const f=krFixture(t,2),[a,b]=f.users,kind='words';
 let r=(await f.act(a,'host',null,{kind,maxPlayers:2,rounds:1,minutes:3})).room;
 r=(await f.act(b,'join',r,{kind})).room;r=await f.start(r);
 f.sqlite.prepare("UPDATE krillion_rooms SET game=json_set(game,'$.race.answer','GRIEF') WHERE code=?").run(r.code);
 for(const player of [a,b])r=(await f.act(player,'word',r,{word:'LIMBO',attempt:0})).room;
 f.sqlite.prepare("UPDATE krillion_rooms SET deadline=1,game=json_set(game,'$.deadline',1) WHERE code=?").run(r.code);
 r=(await f.act(b)).room;
 assert.equal(r.phase,'finished');assert.equal(r.winner,null);
 assert.deepEqual(r.race.results,[a.id,b.id]);assert.equal(r.race.boards[0].best,1);
});
test('Shop transactions validate prices, badges and privacy on the server',async t=>{
 const f=krFixture(t),[b]=f.users;
 const a=f.player('shoptest',40,{wallet:{gems:52,kingdom:{mana:5000},demonKeys:12}});
 const order=(id,buy,status=200)=>f.command(a,'profile.cosmetic',{id,type:'banner',buy,price:0},status);
 await order('banner-1',false,400);await order('banner-10',true,400);
 assert.equal((await order('banner-1',true)).wallet.gems,2);
 assert.equal((await order('banner-1',true)).wallet.gems,2);
 await order('banner-4',true,400);
 const afterAcu=(await order("banner-6",true)).wallet;
 assert.equal(afterAcu.kingdom.mana,0);
 assert.equal((await order("banner-2",true)).wallet.demonKeys,afterAcu.demonKeys-12);
 await order('banner-1',false);
 const view=()=>f.json(b,'/api/players?player='+a.id+'&source=social');
 assert.equal((await view()).stats.look.banner,'banner-1');
 await f.command(a,'profile.privacy',{shareArmy:false,shareArcade:false});
 const publicView=(await view()).stats;
 assert.equal(publicView.army,undefined);assert.equal(publicView.arcade,undefined);
 assert.ok((await f.json(a,'/api/game?view=profile')).profile.army);
});

test('Geometry Wordle accepts dictionary guesses without adding them to GD answers or using turns on rejected guesses',async t=>{
 const f=krFixture(t),[u]=f.users,path='/api/game?view=geometry-words';
 for(const mode of ['daily','endless']){
  const {token}=await f.json(u,path,{mode,action:'open'});
  const send=(word,attempt,status)=>f.json(u,path,{mode,action:'guess',token,word,attempt},status);
  for(const word of ['SHITZ','FUCKS','NUDES','POOPY','QXZQX','AAA','A B C'])await send(word,0,400);
  const first=await send('rebar',0);
  assert.equal(first.guesses.length,1);
  assert.equal(first.guesses[0].word,'REBAR');
  assert.equal(first.guesses[0].marks.length,5);
  assert.equal(first.done,false);
  await send('ReBaR',1,400);
  assert.equal((await send('CRANE',1)).guesses.length,2);
 }
});

import {discordAgeEligible} from '../server/discord.mjs';
test('Discord age gate admits exactly 21 days and rejects younger, invalid and future IDs',()=>{
 const now=Date.UTC(2026,11,13),days=21*86400000;
 const id=t=>String((BigInt(t-1420070400000)<<22n)+4194303n);
 assert.equal(discordAgeEligible(id(now-days),now),true);
 assert.equal(discordAgeEligible(id(now-days+1),now),false);
 assert.equal(discordAgeEligible(id(now+1000),now),false);
 for(const x of [null,'',42,'invalid'])assert.equal(discordAgeEligible(x,now),false);
});
test('Rival checks ranked level thresholds and declines unknown rankings',async()=>{
 const {replyToQuestion:reply}=await import('../server/guess-rival.mjs');
 const card={position:167,id:1019221};
 assert.equal(reply(card,'Is it top 1100?'),'Yes');
 assert.equal(reply(card,'is it top 150+?'),'Yes');
 assert.equal(reply(card,'Top 150?'),'No');
 assert.equal(reply(card,'ranked above #200?'),'Yes');
 assert.equal(reply({},'Top 50?'),'Maybe');
 assert.equal(reply(card,'ID starts with 101?'),'Yes');
});
for(const kind of ['orb','guess','words','krillion'])test('Quick match pairs only opt-in players in '+kind,async t=>{
 const f=krFixture(t,3),[a,b,c]=f.users;
 const wait=(await f.act(a,'quick',null,{kind,wager:true})).room;
 assert.equal(wait.phase,'lobby');assert.ok(wait.quick);assert.equal(wait.wager,false);
 await f.act(b,'join',wait,{kind},403);
 const other=(await f.act(c,'quick',null,{kind:kind==='orb'?'guess':'orb'})).room;
 assert.notEqual(other.code,wait.code);
 await f.act(c,'leave',other);
 const match=(await f.act(b,'quick',null,{kind})).room;
 assert.notEqual(match.phase,'lobby');assert.equal(match.code,wait.code);
 assert.deepEqual(match.players.map(p=>p.id),[a.id,b.id]);
 assert.equal(match.wager,false);
 const host=(await f.act(a)).room;
 assert.deepEqual(host.draw,match.draw);
 if(kind==='orb')assert.equal(match.draw.id,match.orb.actor);
 if(kind==='guess')assert.equal(match.draw.id,match.guess.haver);
});
test('Four players share a Haver draw, rotate questions and keep the secret private',async t=>{
 const f=krFixture(t,4),[a,...guests]=f.users,kind='guess';
 let r=(await f.act(a,'host',null,{kind,hostRole:'random'})).room;
 for(const p of guests)r=(await f.act(p,'join',r,{kind})).room;
 r=await f.start(r);
 const haver=f.users.find(p=>p.id===r.draw.id),guessers=f.users.filter(p=>p!==haver);
 const cardId=r.guess.cards[0].id;
 await f.act(haver,'choose',r,{cardId},409);
 f.sqlite.prepare("UPDATE krillion_rooms SET game=json_set(game,'$.draw.until',0) WHERE code=?").run(r.code);
 r=(await f.act(haver,'choose',r,{cardId})).room;
 for(const p of guessers){
  assert.equal(r.guess.guesser,p.id);
  r=(await f.act(p,'ask',r,{text:'Does the name start with Z?'})).room;
  assert.equal(r.guess.secretCard,undefined);
  r=(await f.act(haver,'reply',r,{reply:'No'})).room;
 }
 assert.equal(r.guess.guesser,guessers[0].id);
 r=(await f.act(guessers[0],'guess',r,{cardId})).room;
 assert.equal(r.phase,'finished');
 assert.equal(Object.keys(r.guess.rewards).length,4);
});
test('Endless Wordle continues badge progress after reaching the key cap',async t=>{
 const f=krFixture(t),[p]=f.users,url='/api/game?view=geometry-words';
 const play=data=>f.json(p,url,{mode:'endless',...data});
 let state=await play({action:'open'});
 for(let n=0;n<11;n++){
  const {answer}=JSON.parse(f.sqlite.prepare("SELECT state FROM word_games WHERE player_id=? AND mode='endless'").get(p.id).state);
  const solved=await play({action:'guess',attempt:0,token:state.token,word:answer});
  assert.equal(solved.keys,n<10?1:0);
  state=await play({action:'next',token:solved.token,attempt:1});
  assert.notEqual(state.token,solved.token);assert.equal(state.guesses.length,0);
 }
 const w=JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(p.id).wallet);
 assert.equal(w.arcadeWins.wordle,11);
 assert.ok(w.achievements['mini-wordle:1']);
});

test('browser accounts verify switches, isolate browsers, and enforce five active slots',async()=>{
 const {sqlite}=openGameDatabase(':memory:');
 let discordId;
 const auth=createDiscordAuth(sqlite,{origin:publicOrigin,clientId:'1570000000000000000'},async url=>
  Response.json(url.endsWith('/oauth2/token')?{access_token:'fixture-token'}:{id:discordId,username:'player'+discordId.slice(-1)}));
 const cookies=new Map();
 async function visit(path,store=cookies){
  const url=new URL(path,publicOrigin);
  const request=new Request(url,{headers:{Cookie:[...store].map(([key,value])=>key+'='+value).join('; ')}});
  const result=await auth.handle(request,url);
  for(const header of result.headers.getSetCookie()){
   const [key,value]=header.split(';')[0].split('=');
   if(value)store.set(key,value);else store.delete(key);
  }
  return result;
 }
 const list=async store=>(await visit('/api/auth/discord/accounts',store)).json();
 async function signIn(num,slot){
  discordId='148000000000000000'+num;
  const begin=await visit('/signin-with-discord'+(slot?'?switch=1&slot='+slot:''));
  const target=new URL(begin.headers.get('Location'));
  if(slot)assert.equal(target.searchParams.get('prompt'),'consent');
  const end=await visit('/api/auth/discord/callback?'+new URLSearchParams({state:target.searchParams.get('state'),code:'fixture-code'}));
  return new URL(end.headers.get('Location')).searchParams.get('discord');
 }
 try{
  assert.deepEqual(await list(),{accounts:[],limit:5});
  for(let n=1;n<=5;n++)assert.equal(await signIn(n),null);
  const {accounts}=await list();
  assert.equal(accounts.length,5);
  assert.ok(!JSON.stringify(accounts).includes(discordId));
  const first=accounts.find(row=>row.username==='player1');
  assert.equal(await signIn(6),'account_limit');
  assert.equal(sqlite.prepare('SELECT count(*) n FROM game_discord_profiles').get().n,5);
  assert.equal(await signIn(3,first.slot),'mismatch');
  assert.equal((await list()).accounts.find(row=>row.active).username,'player5');
  const other=new Map();
  assert.equal((await list(other)).accounts.length,0);
  const foreign=await visit('/signin-with-discord?slot='+first.slot,other);
  assert.equal(new URL(foreign.headers.get('Location')).searchParams.get('discord'),'slot_expired');
  assert.equal(await signIn(1,first.slot),null);
  assert.equal((await list()).accounts.find(row=>row.active).username,'player1');
  sqlite.prepare('UPDATE game_browser_accounts SET last_verified=1 WHERE discord_id=?').run('1480000000000000002');
  assert.equal(await signIn(6),null);
  assert.equal((await list()).accounts.length,5);
 }finally{sqlite.close();}
});

test('scheduled launch shows a countdown, admits testers and opens on server time without restart',async()=>{
 const volume=await mkdtemp(join(tmpdir(),'gd-scheduled-launch-'));
 const port=await unusedPort(),base='http://127.0.0.1:'+port;
 const {sqlite}=openGameDatabase(join(volume,'gd-lvl-battles.sqlite'));
 const owner='1480000000000000001',member='1480000000000000002',tester='1480000000000000003';
 const session=(id,token)=>{
  sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)')
   .run(createHash('sha256').update(token).digest('hex'),id,Date.now()+600000);
  return '__Host-gdlb-discord-session='+token;
 };
 const user=session(member,'b'.repeat(64)),invited=session(tester,'c'.repeat(64));
 sqlite.prepare('INSERT INTO game_playtest_access(target,discord_id,enabled) VALUES(?,?,1)').run(tester,tester);
 sqlite.close();
 let child;
 const read=(path,cookie)=>fetch(base+path,{headers:cookie?{Cookie:cookie}:{},redirect:'manual'});
 try{
  const release=Date.now()+4000;
  child=await launch(port,volume,'1570000000000000000',{GAME_ADMIN_DISCORD_ID:owner,GAME_OWNER_ONLY:'1',GAME_RELEASE_AT:new Date(release).toISOString()});
  const access=await (await read('/api/access')).json();
  assert.equal(access.releaseAt,release);
  assert.ok(access.serverNow<release);
  assert.ok(access.restricted);
  assert.equal((await read('/')).status,200);
  assert.equal((await read('/?enter=1',user)).status,403);
  assert.equal((await read('/?enter=1',invited)).status,200);
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,release-Date.now())+30));
  const opened=await (await read('/api/access',user)).json();
  assert.ok(opened.serverNow>=release);
  assert.ok(!opened.restricted);
  assert.equal((await read('/?enter=1',user)).status,200);
  assert.match(await (await read('/',user)).text(),/title\/menu\.js/);
 }finally{
  if(child)await stop(child);
  await rm(volume,{recursive:true,force:true});
 }
});

test('owner sets resources, mine counts and army progress without affecting a different player',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',42,{admin:true}),a=f.player('alpha',21),other=f.player('other',20),path='/api/admin/players';
 const edit=async(action,amount,args={},status=200,actor=owner)=>(await f.json(actor,path,{id:a.id,action,amount,requestId:crypto.randomUUID(),...args},status)).player;
 for(const action of ['mana','gems','setKeys','campaign','campaignThrough','army','armyChapter','mine'])await edit(action,1,{},403,other);
 await edit('mana',-1,{},400);await edit('gems',1.01,{},400);await edit('setKeys',.5,{},400);
 await edit('army',100000,{},400);await edit('armyChapter',4,{series:'apocalyptic'},400);
 await edit('mine',401,{machine:'all'},400);await edit('mine',1,{machine:'unknown'},400);
 assert.equal((await edit('mana',8000)).mana,8000);
 assert.equal((await edit('gems',10.5)).gems,10.5);
 assert.equal((await edit('setKeys',77)).demonKeys,77);
 assert.equal((await edit('demonKeys',3)).demonKeys,80);
 const trilogy=await edit('armyChapter',2,{series:'apocalyptic'});
 assert.equal(trilogy.trilogies.apocalyptic,3);assert.equal(trilogy.army,0);
 assert.equal((await edit('armyChapter',3,{series:'apocalyptic'})).army,1);
 assert.equal((await edit('army',4)).army,4);assert.equal((await edit('army',1)).army,1);
 assert.equal((await edit('mine',35,{machine:'cursor'})).machines.cursor,35);
 const {machines}=await edit('mine',11,{machine:'all'});
 assert.ok(Object.values(machines).length>5&&Object.values(machines).every(n=>n===11));
 const wallet=(await f.json(a)).wallet;
 assert.equal(wallet.kingdom.mana,8000);assert.equal(wallet.mine.machines.cursor,11);
 assert.equal((await f.json(other)).wallet.mine?.machines?.cursor,undefined);
});
test('campaign grants every displayed stage with XP, keys and mastery only once',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',42,{admin:true}),a=f.player('runner',20),path='/api/admin/players';
 const edit=async(action,amount,status=200,requestId=crypto.randomUUID())=>(await f.json(owner,path,{id:a.id,action,amount,requestId},status)).player;
 await edit('campaign',0,400);await edit('campaignThrough',campaignStages.length+1,400);
 const req=crypto.randomUUID(),n=campaignStages.find(s=>s.number!==s.id).number;
 const once=await edit('campaign',n,200,req);
 assert.equal(once.campaign,1);assert.deepEqual(once.mastered,[n]);assert.equal(once.change.awarded,1);
 const prize=once.change.rewards;
 assert.ok(prize.xp>0&&prize.coins>0&&prize.keys>0);
 const before=(await f.json(a)).wallet;
 assert.ok(before.campaign[campaignStages[n-1].id].squad&&before.campaign[campaignStages[n-1].id].tempo);
 assert.deepEqual((await edit('campaign',n,200,req)).change,once.change);
 await edit('campaign',n-1,409,req);
 const repeat=await edit('campaign',n);
 assert.equal(repeat.change.awarded,0);assert.deepEqual(repeat.change.rewards,{coins:0,xp:0,keys:0,gems:0});
 const after=(await f.json(a)).wallet;
 for(const k of ['coins','playerXp','demonKeys','gems'])assert.equal(before[k],after[k]);
 const all=await edit('campaignThrough',campaignStages.length);
 assert.equal(all.change.awarded,campaignStages.length-1);assert.equal(all.mastered.length,campaignStages.length);
 assert.ok(all.change.rewards.xp>1000&&all.change.rewards.keys>=100);
 assert.equal((await edit('campaignThrough',campaignStages.length)).change.awarded,0);
});
test('an existing non-mastered win pays just its outstanding mastery',async t=>{
 const f=tradeFixture(t),owner=f.player('owner',42,{admin:true}),a=f.player('runner',20,{wallet:{campaign:{1:{turns:40,tempo:false,squad:true,survivors:3,demonKeys:2,clearPrize:60}}}});
 const {player}=await f.json(owner,'/api/admin/players',{id:a.id,action:'campaign',amount:1,requestId:crypto.randomUUID()});
 const record=(await f.json(a)).wallet.campaign[1];
 assert.equal(record.clearPrize,60);assert.equal(record.demonKeys,2);assert.ok(record.tempo&&record.masteryPrize>0);
 assert.equal(player.change.rewards.coins,record.masteryPrize);assert.ok(player.change.rewards.xp>0);
});
test('Cube 376 is Legendary, costs 8000 once, and profiles show the saved colors',async t=>{
 const f=tradeFixture(t),viewer=f.player('viewer',31),a=f.player('owner',30,{wallet:{kingdom:{mana:8001}}});
 const c=cubeCatalog.find(c=>c.kit==='376');
 assert.equal(c.rarity,'Legendary');assert.equal(c.price,8000);
 await f.command(viewer,'cube.equip',{id:c.id,price:0},400);
 const bought=await f.command(a,'cube.equip',{id:c.id,price:0});
 assert.equal(bought.wallet.kingdom.mana,1);assert.ok(bought.result.purchased);
 assert.equal((await f.command(a,'cube.equip',{id:c.id})).wallet.kingdom.mana,1);
 const profile=()=>f.json(viewer,'/api/players?player='+a.id+'&source=social');
 assert.equal((await profile()).stats.cube.id,c.id);
 const colors={primary:'#112244',secondary:'#afff12',glow:'#123456',glowEnabled:true};
 await f.command(a,'cube.colors',{id:c.id,...colors});
 assert.deepEqual((await profile()).stats.cube.palette,colors);
});
test('a single locked duplicate survives selling, selected merges and merge all',async t=>{
 const f=tradeFixture(t),player=f.player('collector',31),row=(await tradePool('Easy'))[0],id=row[0];
 f.card(player,row,5);
 const copy='standard:u5',args={id,copy,locked:true,revision:0};
 const locked=await f.command(player,'card.favorite',args);
 const revision=locked.wallet.cardsRevision;
 assert.deepEqual(f.owned(player,id).lockedCopies,[copy]);
 await f.command(player,'card.favorite',{...args,locked:false},400);
 await f.command(player,'card.favorite',{...args,copy:'standard:u9',revision},400);
 for(const action of ['card.sellRipped','card.break','card.bend']){
  const {error}=await f.command(player,action,{id,copy,revision,confirmed:true},400);
  assert.match(error,/favorite/i);
 }
 await f.command(player,'card.merge',{id,pairs:1,expectedCopies:5,expectedRevision:revision});
 const saved=f.owned(player,id);assert.equal(saved.copies,3);assert.deepEqual(saved.lockedCopies,[copy]);
 const merged=await f.command(player,'card.merge',{});
 const {hasCopy}=await import('../web/card-copies.js');
 assert.equal(f.owned(player,id).copies,1);assert.ok(hasCopy(f.owned(player,id),copy));
 await f.command(player,'card.favorite',{id,copy,revision:merged.wallet.cardsRevision,locked:false});
 assert.equal(f.owned(player,id).lockedCopies,undefined);
});
test('locked regular and serial prints cannot be consumed or transferred by a stale offer',async t=>{
 const {setFavorite,availableStock,takeCopies,picksToSpend,hasCopy}=await import('../web/card-copies.js');
 const {snapshotBundle,tradableCopies}=await import('../server/trade-cards.mjs');
 const [row]=await tradePool('Harder'),id=row[0],card={row,id,copies:12,holoCopies:2,antimatterCopies:1,serials:{standard:[1,2],holo:[9]}};
 const stock=new Map([[id,card]]),w=newWallet(),bundle=[tradeLine(row)];
 const held=snapshotBundle(bundle,stock,w,1,Date.now());
 const keys=['standard:u1','standard:u4','standard:u7','standard:s2','holo:s9','antimatter:u1'];
 for(const k of keys)setFavorite(card,k,true);
 assert.throws(()=>snapshotBundle(bundle,stock,w,1,Date.now(),held),/locked/);
 assert.equal(tradableCopies(card,'standard'),5);
 assert.deepEqual(availableStock(card),{copies:6,holoCopies:1,antimatterCopies:0});
 const expected=picksToSpend(card,'standard',9);
 assert.equal(expected.length,5);assert.ok(expected.every(k=>!keys.includes(k)));
 assert.throws(()=>takeCopies(card,w,'standard',1,{keys:['standard:s2']}),/favorite/);
 assert.throws(()=>takeCopies(card,w,'standard',6),/protected/);
 takeCopies(card,w,'standard',2);takeCopies(card,w,'standard',3);takeCopies(card,w,'holo',1);
 for(const k of keys)assert.ok(hasCopy(card,k),k);
 assert.equal(card.copies,6);assert.deepEqual(picksToSpend(card,'standard',1),[]);
});

test('feeding skips locked duplicates and respects an already protected training copy',async()=>{
 const {feedingOptions}=await import('../web/card-feeding.js');
 const {setFavorite,leadCopy,takeCopies,hasCopy}=await import('../web/card-copies.js');
 const cards=(await tradePool('Easy')).slice(0,2).map(row=>({id:row[0],row,copies:4,holoCopies:0,antimatterCopies:0}));
 const w=newWallet();
 for(const card of cards)setFavorite(card,leadCopy(card),true);
 setFavorite(cards[1],'standard:u3',true);
 const choices=feedingOptions(cards,w,cards[0],true);
 for(const [i,card] of cards.entries()){
  const option=choices.find(entry=>entry.id===card.id);
  assert.equal(option.quote.available,i?2:3);
  takeCopies(card,w,'standard',option.quote.available,{protect:i?null:leadCopy(card)});
  assert.ok(card.lockedCopies.every(key=>hasCopy(card,key)));
 }
});

import {courseWindow,focusLane,flightTime,jumpFrame,lanePosition,skyline} from '../web/krillion-track.js';
import {orbEffects} from '../web/orb-table.js';
import {DatabaseSync as DeckDatabase} from 'node:sqlite';
import {transition as updateArcadeRoom} from '../server/krillion.mjs';
import {guessMove as moveOnBoard,guessView as viewBoard} from '../server/level-guess.mjs';
import {rankedDeck} from './guess-levels.mjs';

test('The local camera keeps a 190 ft lead offscreen on either side and a nearby rival at scale',()=>{
 const players=[{id:'a',ft:10},{id:'b',ft:200},{id:'c',ft:14},{id:'d',ft:2999,out:true}];
 assert.equal(focusLane(players,'a'),0);
 assert.equal(focusLane(players,'b'),1);
 assert.equal(focusLane(players,'viewer'),1);
 for(const h of [144,215,360,540,985]){
  const a=courseWindow(h,10),b=courseWindow(h,200),size=h*.16;
  assert.equal(a.scale,b.scale);
  assert.equal(a.y(10),b.y(200));
  assert.ok(Math.abs(a.y(10)-a.y(200)-190*a.scale)<1e-8);
  assert.equal(lanePosition(a,200,10,h,size).edge,'above');
  assert.equal(lanePosition(a,200,10,h,size).gap,190);
  assert.equal(lanePosition(b,10,200,h,size).edge,'below');
  assert.equal(lanePosition(b,10,200,h,size).gap,-190);
  assert.equal(lanePosition(a,14,10,h,size).edge,null);
  assert.equal(lanePosition(b,201,200,h,size).edge,null);
 }
});
test('GDKrillion jumps launch, rotate, crest and settle on the exact server result without losing the local runner',()=>{
 for(let gain=0;gain<=100;gain++){
  const route={from:40,to:40+gain,gain},duration=flightTime(gain);
  let max=0,prev=0;
  for(let ms=0;ms<=duration+300;ms+=5){
   const f=jumpFrame(route,ms),y=courseWindow(168,f.focus).y(f.feet);
   max=Math.max(max,f.feet);assert.ok(f.focus>=prev&&f.focus<=route.to);
   assert.ok(y>40&&y<155&&f.stretch>.65);
   prev=f.focus;
  }
  const final=jumpFrame(route,Infinity);
  assert.equal(final.feet,route.to);assert.equal(final.stretch,1);assert.equal(final.angle,0);
  if(gain){assert.ok(max>route.to+3);assert.ok(jumpFrame(route,duration*.7).angle>0)}
  else assert.equal(max,route.to);
 }
 assert.equal(new Set([0,75,175,300,500,800,1200,1800,2500].map(n=>skyline(n)[1])).size,9);
 assert.equal(skyline(3000)[1],'Zenith');
});
test('The five 500-card decks agree with SQLite and use downloads before difficulty, keeping packs intact',async()=>{
 const db=new DeckDatabase('dist/server/guess.sqlite',{readOnly:true});
 try{
  const seen=new Set();
  const selected=db.prepare('SELECT id FROM cards WHERE tier=? AND slot IS NOT NULL ORDER BY slot');
  for(const [i,d] of ['Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'].entries()){
   // One level can straddle two source lists when its rating changes.
   const rows=(await tradePool(d)).filter(([id])=>!seen.has(id)&&seen.add(id)),n=i+6,field=i===4?10:11;
   const best=rows.filter(r=>Number.isFinite(r[field])&&r[field]>0)
    .sort((a,b)=>(b[4]||0)-(a[4]||0)||(b[5]||0)-(a[5]||0)||a[0]-b[0]).slice(0,500);
   const load=key=>JSON.parse(readFileSync(new URL('../web/data/picks-'+key+'.json',import.meta.url)));
   const deck=load(n),ids=deck.map(r=>r[0]);
   assert.ok(rows.length>500);
   assert.equal(ids.length,500);assert.equal(new Set(ids).size,500);
   assert.equal(load('archive-'+n).length+500,rows.length);
   assert.deepEqual(new Set(ids),new Set(best.map(r=>r[0])));
   assert.deepEqual(ids,selected.all(n).map(c=>c.id));
   for(let j=1;j<deck.length;j++)assert.ok((i===4?-1:1)*(deck[j][5]-deck[j-1][5])>=0);
  }
  assert.equal(db.prepare('SELECT count(*) n FROM cards WHERE tier>=6 AND slot IS NOT NULL').get().n,2500);
 }finally{db.close()}
 const d='Easy Demon',row=(id,downloads,likes,rating)=>[id,'','',0,downloads,likes,d,10,'Long',0,0,rating];
 const rows=Array.from({length:499},(_,i)=>row(i,50,1,1+i/1000));
 rows.push(row(500,2,10,1.7),row(501,2,20,2),row(502,300,300,null));
 assert.deepEqual(rankedDeck(rows,d).map(r=>r[0]),[...Array(499).keys(),501]);
});
test('New boards block an excluded card, old rounds keep their original answer, and the worker avoids duplicate data',async t=>{
 const f=krFixture(t,1),[user]=f.users;
 const result=await f.json(user,krApi+'?knownBoard=static-v2',{action:'solo',kind:'guess',ai:'normal',tier:6,rounds:10});
 const {room}=result;
 assert.equal(room.guess.total,500);assert.equal(room.guess.cards,undefined);
 const raw=JSON.parse(f.sqlite.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(room.code).game);
 const archive=JSON.parse(readFileSync(new URL('../web/data/picks-archive-6.json',import.meta.url)));
 const cmd={action:'guess',cardId:archive[0][0]},me=raw.players.find(p=>p.id===user.id);
 assert.throws(()=>moveOnBoard(raw,me,cmd),/board/);
 delete raw.rankedDeck;raw.secret=cmd.cardId;
 const early=viewBoard(raw,user.id,'static-v2');
 assert.ok(early.archive);assert.equal(early.total,500+archive.length);
 assert.equal(early.secretCard,undefined);
 assert.equal(moveOnBoard(raw,me,cmd).winner,user.id);
});
test('Room heartbeats suppress unchanged boards but never suppress a different code or a new revision',async t=>{
 const f=krFixture(t),[user]=f.users,r=await f.start(await f.room()),bank=await krBank;
 const read=after=>updateArcadeRoom(f.sqlite,user.id,null,bank,Date.now(),null,after);
 const brief=read({code:r.code,revision:r.revision}),full=read({code:r.code,revision:r.revision-1});
 assert.equal(brief.unchanged,true);assert.equal(brief.deadline,r.deadline);
 assert.equal(brief.room,undefined);assert.equal(brief.keys,full.keys);
 assert.ok(JSON.stringify(brief).length<JSON.stringify(full).length/2);
 assert.equal(full.room.turn,r.turn);assert.equal(read({code:'old',revision:r.revision}).room.code,r.code);
});
test('Orb effects start on the audio clock, warm once, deduplicate the local charge and cancel on teardown',async t=>{
 const globals={window:globalThis.window,document:globalThis.document};
 const clips=[],loads=[],stops=[];
 const gain=()=>({value:1,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}});
 globalThis.document=Object.assign(new EventTarget(),{hidden:false});
 globalThis.window=Object.assign(new EventTarget(),{AudioContext:class{
  state='running';currentTime=4.5;
  createDynamicsCompressor(){return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}}}
  createGain(){return {connect(){},gain:gain()}}
  createBufferSource(){return {connect(){},playbackRate:{},stop(){stops.push(this.buffer.url)},
   start(at,offset){clips.push({at,offset,url:this.buffer.url})}}}
  async decodeAudioData(bytes){return {duration:6,url:new TextDecoder().decode(bytes)}}
 }});
 t.mock.method(globalThis,'fetch',async url=>{loads.push(url);return new Response(url)});
 try{
  const sound=createPackSound();
  await Promise.all([sound.prepareOrb(),sound.prepareOrb(true)]);
  const audio=orbEffects(sound);
  assert.equal(loads.filter(s=>s.startsWith('/orb/')).length,13);
  const wind={action:'pulse',actor:'a',target:'b',startedAt:1,endsAt:2001};
  assert.equal(audio.press('b',2000),true);assert.equal(audio.press('b',2000),false);
  audio.begin(wind,'a');audio.release();
  assert.deepEqual(clips,[{at:4.5,offset:.024,url:'/orb/lights.mp3'}]);
  audio.impact({...wind,damage:0});
  assert.deepEqual(clips.at(-1),{at:4.5,offset:.046,url:'/orb/blank.mp3'});
  audio.begin(wind,'b');assert.equal(clips.length,3);
  audio.impact({...wind,damage:2,amp:true});assert.equal(clips.at(-1).url,'/orb/overload.mp3');
  audio.impact({...wind,damage:1});assert.match(clips.at(-1).url,/charge[123]\.mp3/);assert.equal(clips.at(-1).at,4.5);
  audio.impact({action:'drink',burp:true});assert.equal(clips.at(-1).at,4.82);
  assert.equal(loads.filter(s=>s.startsWith('/orb/')).length,13);
  globalThis.document.hidden=true;audio.impact(wind);assert.equal(clips.length,7);
  audio.destroy();assert.equal(stops.length,7);
 }finally{Object.assign(globalThis,globals)}
});

test('card protection keeps legacy stars, separate locks and sibling copies consistent after reloading',async t=>{
 const f=tradeFixture(t),player=f.player('binder',31),row=(await tradePool('Easy'))[0],id=row[0];
 f.card(player,row,4);
 const a='standard:u1',b='standard:u2',c='standard:u3';
 const {favoriteCopies,isFavorite,isLocked,availableCount}=await import('../web/card-copies.js');
 let revision=0;
 async function save(copy,locked,favorite,status=200){
  const data=await f.command(player,'card.favorite',{id,copy,locked,favorite,revision},status);
  if(status===200)revision=data.wallet.cardsRevision;
  const fresh=(await f.json(player,'/api/game?view=cards')).cards.find(card=>card.id===id);
  if(status===200)assert.deepEqual(fresh.lockedCopies,data.result.card.lockedCopies);
  return fresh;
 }
 let card=await save(a,true);
 assert.ok(isFavorite(card,a)&&isLocked(card,a));
 card=await save(b,true,false);
 assert.deepEqual(favoriteCopies(card),[a]);
 assert.ok(isLocked(card,b)&&!isFavorite(card,b)&&!isLocked(card,c));
 assert.equal(availableCount(card),2);
 for(const action of ['card.sellRipped','card.break','card.bend']){
  const {error}=await f.command(player,action,{id,copy:b,revision,confirmed:true},400);
  assert.match(error,/locked/i);
 }
 card=await save(b,false,true,400);
 assert.ok(isLocked(card,b));
 card=await save(a,true,false);
 assert.deepEqual(favoriteCopies(card),[]);
 assert.equal(availableCount(card),2);
 card=await save(b,true,true);
 assert.deepEqual(favoriteCopies(card),[b]);
 card=await save(a,false,false);
 assert.ok(!isLocked(card,a)&&isFavorite(card,b)&&isLocked(card,b));
 card=await save(b,false,false);
 assert.deepEqual(favoriteCopies(card),[]);
 assert.equal(availableCount(card),4);
});


test('Arcade ties give each player a place, first to the result wins, including below the top 25',async t=>{
 const f=tradeFixture(t),entrants=[];
 for(let i=0;i<27;i++){
  const p=f.player('finisher'+i,20,{wallet:{arcadeWins:{minesweeper:4},minefieldWinsAt:200-i,minefieldBestMs:8000,minefieldBestAt:30+i}});
  f.sqlite.prepare('INSERT INTO game_arcade_scores VALUES(?,?,?,?,?)').run(p.id,'training','saw',4,200-i);
  entrants.push(p);
 }
 for(const course of ['puzzle&course=minesweeper','puzzle&course=minesweeper-time','training&course=saw']){
  const board=(await f.json(entrants[0],'/api/game?view=arcade-rankings&mode='+course))['arcade-rankings'];
  const speed=course.endsWith('-time');
  assert.equal(board.myRank,speed?1:27);
  assert.deepEqual(board.rows.map(r=>r.rank),Array.from({length:25},(_,i)=>i+1));
  assert.deepEqual(board.rows.map(r=>r.id),(speed?entrants:entrants.slice().reverse()).slice(0,25).map(p=>p.id));
 }
});
test('Guess totals and height records use separate clocks, including weekly ties',async t=>{
 const f=tradeFixture(t),{recordScore,standings}=await import('../server/fun-scores.mjs');
 const a=f.player('early'),b=f.player('late'),now=20000*86400000+20000;
 recordScore(f.sqlite,a.id,77,1,now-15);
 recordScore(f.sqlite,b.id,77,3,now-10);
 recordScore(f.sqlite,a.id,77,2,now-8);
 recordScore(f.sqlite,b.id,60,0,now-5);
 for(const week of [false,true]){
  const at=week?now+86400000:now;
  for(const kind of ['krillion','guess']){
   const board=standings(f.sqlite,a.id,kind,week,at);
   assert.equal(board.rank,kind==='guess'?2:1);
   assert.deepEqual(board.rows.map(p=>p.rank),[1,2]);
  }
 }
});
