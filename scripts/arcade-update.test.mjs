import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {arcadeKeysLeft,creditArcadeKeys} from '../web/arcade-keys.js';
import {arenaLoadout} from '../web/arena-loadout.js';
import {arenaAttackScene} from '../web/arena-move-catalog.js';
import {rankedBasicArt} from '../web/ranked-basic-art.js';
import {levelDifficultyMarkup,levelFaceMarkup,levelRating} from '../web/level-ratings.js';
import {collectibleFront} from '../web/card-frame.js';
import {cardBackMark} from '../web/card-print.js';
import {rankedArenaKits} from '../web/ranked-arena-kits.js';
import {remixCatalog,findRemix} from '../web/remixes.js';
import {newAttempt,advanceRunner,pressRunner,makeCourse,createEndlessCourse,hazardsBetween,STEP,tunnelAt,CEILING,FLOOR,
 runnerWaveVelocity,endlessPickupAt,remixStep} from '../web/remix-physics.js';
import {limboTrackSeconds} from '../web/limbo-keys.js';
import {arcadeDistanceAt,arcadeSpeed,gdArcadeSpeed} from '../web/arcade-speeds.js';
import {arcadeBeatAt} from '../web/arcade-rhythm.js';
import {breakwaterCourse,stepBreakwaterWave} from '../web/breakwater-course.js';
import {sawRunCamera} from '../web/saw-run-camera.js';
import {paintSawRun,sawViewHeight} from '../web/saw-run-view.js';
import {activeDrillGate,activeDrillPace,drillPace,drillStep,drillSightline,drillViewScale,makeDrill,portalDrillVersion,sawRadius,stepDrill} from '../web/drill-physics.js';
import {sawRunGate,sawRunBarriers,sawRunContact,sawRunRoad,sawRunRotor,sawRunVersion} from '../web/saw-run-physics.js';
import {bankedSawRunVersion,moveSawOverTerrain,openDeckSawRunVersion,sawBridgePose,sawBridgeSupports,sawDeckHeight,sawDeckSupports,sawTerrainAt} from '../web/saw-run-terrain.js';
import {drillInput,replayDrill,replayEndlessRemix,replayRemix,seededRandom} from '../web/game-replay.js';
import {paintArenaImpactLines} from '../web/arena-impact-lines.js';
import {arenaParticleProfile,paintArenaBurst} from '../web/arena-particles.js';
import {assignHouseResident} from '../web/kingdom-computer.js';
import {fallbackArenaArt} from '../web/arena-fallback-art.js';
import {applyMove,legalMove,newDuel,previewDuelStrike} from '../web/pvp-rules.js';
import {createMinefield,flagMinefieldCell,revealMinefieldCell} from '../web/puzzle-minesweeper.js';
import {nonogramCategories,nonogramClues,nonogramPuzzle,nonogramPuzzleCount,nonogramSizes} from '../web/puzzle-nonogram-data.js';

test('Demon Key caps are shared by mode, separate per game, and reset at midnight UTC',()=>{
 const wallet={},last=Date.UTC(2026,11,12,23,59,59,999);
 assert.equal(creditArcadeKeys(wallet,86407629,2,last),2);
 assert.equal(creditArcadeKeys(wallet,86407629,5,last),3);
 assert.equal(creditArcadeKeys(wallet,86407629,1,last),0);
 assert.equal(creditArcadeKeys(wallet,'nonogram',3,last),3);
 assert.equal(arcadeKeysLeft(wallet,'minesweeper',last),10);
 assert.equal(arcadeKeysLeft(wallet,86407629,last+1),5);
 assert.equal(creditArcadeKeys(wallet,86407629,2,last+1),2);
 assert.equal(arcadeKeysLeft(wallet,'nonogram',last+1),10);
});

test('puzzle presets keep the requested sizes, safe first reveals, and valid picture clues',()=>{
 for(const [difficulty,rows,columns,mines] of [['easy',9,9,10],['normal',16,16,40],['hard',16,30,99]]){
  const board=createMinefield(difficulty),start=columns+1,random=seededRandom(4720);
  assert.deepEqual([board.rows,board.columns,board.mines],[rows,columns,mines]);
  flagMinefieldCell(board,start);
  assert.deepEqual(revealMinefieldCell(board,start,random),[]);
  assert.equal(board.phase,'ready');
  flagMinefieldCell(board,start);
  assert.ok(revealMinefieldCell(board,start,random).length>=9);
  assert.equal(board.counts[start],0);
  assert.equal(board.counts.filter(count=>count===-1).length,mines);
  for(let index=0;index<board.tiles.length;index++)if(board.counts[index]>=0)revealMinefieldCell(board,index);
  assert.equal(board.phase,'won');
  assert.equal(board.flags,mines);
 }
 for(const [difficulty,size] of [['easy',5],['normal',10],['hard',15]]){
  assert.equal(nonogramSizes[difficulty],size);
  for(const category of Object.keys(nonogramCategories))for(let index=0;index<nonogramPuzzleCount(category);index++){
   const puzzle=nonogramPuzzle(difficulty,category,index);
   assert.equal(nonogramPuzzleCount(category),category==='faces'?11:15);
   assert.ok(puzzle.colors.length>=2);
   assert.equal(puzzle.solution.length,size*size);
   assert.deepEqual(puzzle.rows,Array.from({length:size},(_,row)=>nonogramClues(puzzle.solution.slice(row*size,(row+1)*size))));
   assert.deepEqual(puzzle.columns,Array.from({length:size},(_,column)=>nonogramClues(puzzle.solution.filter((_,i)=>i%size===column))));
  }
 }
});

test('all 300 bundled ranks load their own arena moves by level ID',()=>{
 const rows=JSON.parse(gunzipSync(readFileSync(new URL('../media/demons.json.gz',import.meta.url))));
 const names=new Set();
 for(const {id,name,position} of rows.filter(r=>r.position>0&&r.position<=300)){
  const card={id,name,difficulty:'Extreme Demon',rank:position};
  const [basic,signature,ultimate]=arenaLoadout(card);
  const scene=arenaAttackScene(id);
  assert.equal(scene.rank,position,name);
  assert.ok(rankedBasicArt.get(id).projectile);
  assert.equal(basic.kit.basicName,scene.basic);
  assert.notEqual(signature.kit.signatureName,ultimate.kit.signatureName);
  assert.doesNotMatch(ultimate.kit.detail,/undefined/);
  names.add(scene.basic);
  if(position>=151){
   const kit=rankedArenaKits[position-151];
   assert.deepEqual([id,basic.kit.basicName,signature.kit.signatureName,ultimate.kit.signatureName],[kit[1],...kit.slice(4)]);
   assert.notDeepEqual(arenaAttackScene(id,'pulse').flight,scene.flight);
  }
 }
 assert.ok(names.size>295);
 assert.equal(rankedArenaKits.length,150);
});

test('Arena presets give Niwa separate flow attacks and vary other fallback casts',()=>{
 const slots=['strike','pulse','ultimate'];
 const niwa=slots.map(slot=>fallbackArenaArt(87425029,'thorns',slot));
 assert.deepEqual(niwa.map(move=>move.projectile),['limeArrow','violetArrow','frostArrow']);
 const others=Array.from({length:16},(_,index)=>fallbackArenaArt(87425030+index,'thorns','pulse'));
 assert.ok(new Set(others.map(move=>JSON.stringify(move.flight))).size>6);
 assert.ok(others.every(move=>!['schafEye','eye','spike'].includes(move.projectile)));
});

test('Arena marks direct the next hit and Weak amplifies incoming damage by 30 percent',()=>{
 const card={id:87425029,name:'niwa',level:1,difficulty:'Extreme Demon',attack:100,hp:1000,maxHp:1000,shield:0};
 const duel=newDuel([{cards:[{...card,weakened:true}]},{cards:[{...card},{...card,marked:.20,weakened:true}]}],0);
 const [actor]=duel.sides[0].cards,[safe,marked]=duel.sides[1].cards;
 assert.equal(legalMove(duel,{kind:'strike',target:0}),false);
 assert.equal(legalMove(duel,{kind:'strike',target:1}),true);
 assert.equal(previewDuelStrike(actor,marked,'strike',duel.statsVersion),156);
 applyMove(duel,{kind:'strike',target:1});
 assert.equal(safe.hp,1000);
 assert.equal(marked.hp,844);
 assert.equal(marked.marked,false);
 assert.equal(marked.weakened,false);
 assert.equal(actor.weakened,true);
});

test('card print uses real rated faces, GD awards and recorded GDDL tiers',()=>{
 const print=(id,difficulty,rank)=>collectibleFront({id,title:'Card',difficulty,rank,rarity:{id:'divine',label:'Divine'},level:1,maxHp:1,attack:1});
 assert.match(print(149992717,'Extreme Demon',1),/Epic · Infinite Demon · GDDL tier 39/);
 for(const [id,grade] of [[97493518,'Legendary'],[106517747,'Mythic']])
  assert.match(print(id,'Easy Demon'),new RegExp(grade+' · Simple Demon · GDDL tier 3'));
 assert.match(print(1337,'Easy Demon'),/GDDL tier pending/);
 const regular=print(115778880,'Insane');
 assert.match(regular,/Mythic · Insane/);
 assert.doesNotMatch(regular,/printed-gddl-tier/);
 assert.notEqual(levelRating(97493518,'Easy Demon').quality,levelRating(106517747,'Easy Demon').quality);
});

test('plain, Featured and Epic difficulty sprites keep their own artwork at a common face size',()=>{
 const insanes=[
  [72956745,'',0,120,60],
  [269500,'Featured',11.11111,100,60],
  [37925002,'Epic',22.22222,94,67]
 ];
 for(const [id,award,column,sourceSize,sourceCenter] of insanes){
  const rating=levelRating(id,'Insane'),markup=levelFaceMarkup(rating);
  assert.equal(rating.qualityName,award);
  assert.match(markup,new RegExp('style="--rating-face-position:'+column.toFixed(5)+'% 16\\.66667%'));
  const transform=markup.match(/translate\([^,]+,(-?[\d.]+)%\) scale\(([\d.]+)\)/);
  const shift=Number(transform?.[1]??0),scale=Number(transform?.[2]??1);
  assert.ok(Math.abs(sourceSize*scale-120)<.01,award);
  assert.ok(Math.abs((sourceCenter-60)*scale+120*shift/100)<.002,award);
  const back=cardBackMark({id,difficulty:'Insane'});
  assert.ok(back.includes(levelFaceMarkup(rating,'gd-card-back-face')));
  assert.doesNotMatch(back,/--back-face-width/);
 }
 assert.doesNotMatch(cardBackMark({id:37925002,difficulty:'Insane'},undefined,{mystery:true}),/rated-level-face/);
});

test('Normal award flames use the full-size face and demons can switch to the matching stock tier',()=>{
 for(const [id,fire] of [[129492629,'legendary'],[150769793,'mythic']]){
  const face=levelFaceMarkup(levelRating(id,'Insane'));
  assert.ok(face.includes('data-rating-fire="'+fire+'"'));
  assert.ok(face.includes('/assets/faces/insane.webp'));
  assert.doesNotMatch(face,/--rating-face-align/);
 }
 const demon=levelRating(149992717,'Extreme Demon',1);
 assert.equal(demon.label,'Infinite Demon');
 assert.equal(demon.baseLabel,'Extreme Demon');
 assert.ok(levelFaceMarkup(demon).includes('--rating-classic-position'));
 assert.match(levelDifficultyMarkup(demon,String,String),/demon-subtier-label.*Infinite Demon.*demon-classic-label.*Extreme Demon/);
 assert.equal(levelRating(117692518,'Impossible').baseLabel,'Impossible Demon');
 assert.equal(levelRating(97493518,'Easy Demon').baseLabel,'Easy Demon');
});

const replayCourses=remixCatalog.filter(remix=>!remix.retired);

test('Wave courses match each form’s angle and leave flats at wide mini-wave transitions',()=>{
 const diagonal=(dx,dy,slope=1)=>assert.ok(dx>0&&Math.abs(slope*dx-Math.abs(dy))<1e-8);
 for(const remix of replayCourses.filter(r=>r.mode==='wave')){
  const normal=makeCourse(remix);
  if(remix.mark==='KEY')assert.equal(normal.duration,limboTrackSeconds);
  else assert.ok(normal.duration>=30,remix.level);
  for(const course of [normal,createEndlessCourse(remix,29)]){
   if(course.mode!=='wave')continue;
   for(let i=1;i<course.tunnel.length;i++){
    const a=course.tunnel[i-1],b=course.tunnel[i];
    if(course.dualAt&&a.x>=course.dualAt)break;
    const mini=a.x>=course.miniAt||course.formPortals?.findLast(p=>p.x<=a.x&&p.mini!==undefined)?.mini;
    const slope=mini?Math.abs(runnerWaveVelocity(course,false,true)/course.speed):1;
    if(a.top!==b.top)diagonal(b.x-a.x,b.top-a.top,slope);
    if(a.bottom!==b.bottom)diagonal(b.x-a.x,b.bottom-a.bottom,slope);
    if(mini&&a.top===b.top&&a.bottom===b.bottom)assert.ok(a.bottom-a.top>=FLOOR-CEILING,remix.level);
   }
  }
 }
 assert.ok(breakwaterCourse.end/breakwaterCourse.speed>=30);
 for(const h of breakwaterCourse.hazards.filter(h=>h.kind!=='saw'))
  for(let i=1;i<h.points.length;i++)diagonal(h.points[i][0]-h.points[i-1][0],h.points[i][1]-h.points[i-1][1]);
 // Explore both directions on a four-frame input grid using the actual moving saws and swept collisions.
 let states=[{x:0,y:220,time:0}],cleared=false;
 while(states.length&&!cleared){
  const next=new Map();
  for(const state of states)for(const held of [true,false]){
   const s={...state,held};
   const result=stepBreakwaterWave(s,4*STEP);
   if(result==='clear')cleared=true;
   if(result==='running')next.set(Math.round(s.y*100),s);
  }
  states=[...next.values()];
 }
 assert.ok(cleared);
});

test('Endless keys sit along every course and remain in place when terrain streams in',()=>{
 for(const remix of replayCourses)for(const seed of [11,29,2026]){
  const course=createEndlessCourse(remix,seed),replay=createEndlessCourse(remix,seed);
  for(const slot of [1,2,5,10,20,28]){
   course.ensure(course.speed*(slot*10-1.5));
   replay.ensure(replay.speed*(slot*10+.3));
   const key=endlessPickupAt(course,slot);
   assert.ok(key&&Math.abs(key.x/course.speed-slot*10)<.3,remix.level);
   assert.deepEqual(key,endlessPickupAt(replay,slot),remix.level);
  }
 }
});

test('Wave retries coast over a grounded 0.7-second runway',()=>{
 for(const remix of replayCourses.filter(r=>r.mode==='wave')){
  for(const course of [makeCourse(remix),createEndlessCourse(remix,29)]){
   if(course.mode!=='wave')continue;
   assert.ok(Math.abs(course.waveRunway/course.speed-.7)<1e-9,remix.level);
   const opening=[...hazardsBetween(course,0,course.waveRunway-.01)];
   assert.ok(opening.some(h=>h.kind==='bank'&&h.minY===FLOOR),remix.level);
   assert.ok(opening.every(h=>h.kind==='bank'&&h.minY===FLOOR||h.kind==='roof'&&h.maxY===CEILING),remix.level);
   const original=newAttempt(course);
   original.held=true;
   for(let step=0;step<124;step++)assert.equal(advanceRunner(original,course,remix,STEP),'running');
   assert.ok(original.y<newAttempt(course).y);
   const retry=newAttempt(course),initial=retry.y;
   for(let step=0;step<124;step++)assert.equal(advanceRunner(retry,course,remix,STEP),'running');
   assert.equal(retry.y,initial);
   assert.equal(retry.angle,0);
  }
 }
 assert.ok(breakwaterCourse.hazards.every(({left})=>left>=breakwaterCourse.waveRunway));
 const practice=newAttempt(breakwaterCourse);
 for(let step=0;step<124;step++)assert.equal(stepBreakwaterWave(practice,STEP),'running');
 assert.equal(practice.y,newAttempt(breakwaterCourse).y);
 const previous=makeCourse(findRemix(4284013),{version:12}),run=newAttempt(previous);
 advanceRunner(run,previous,findRemix(4284013),STEP);
 assert.equal(run.angle,Math.PI/4);
});

test('normal wave clears traverse the same speed portals during play and replay',()=>{
 for(const remix of replayCourses.filter(r=>r.mode==='wave'&&r.mark!=='KEY')){
  const course=makeCourse(remix),wave=newAttempt(course),step=remixStep(remix),trace=[];
  let status,ticks=0,turns=0,mini=false,dual=false,inverted=false;
  do{
   const dualShips=wave.dual&&!course.dualWave;
   const {top,bottom}=tunnelAt(course,wave.x+(dualShips?44:8));
   const slack=course.dualAt?4:course.formPortals?6:12,upright=wave.gravity>0;
   const rising=wave.held===upright;
   const held=dualShips?wave.y+wave.vy*.16>bottom-22:
    (wave.time>=.685||!course.dualAt&&!course.formPortals)&&(wave.y>(top+bottom)/2+(rising?-slack:slack))===upright;
   if(held!==wave.held){wave.waveTurns.push([0,held]);trace.push([ticks,'wave',[0,held]]);}
   status=advanceRunner(wave,course,remix,step);ticks++;
   if(wave.event==='speed')turns++;
   mini||=wave.mini;dual||=wave.dual||false;inverted||=wave.gravity<0;
  }while(status==='running');
  assert.equal(status,'clear',remix.level);
  if(remix.mark==='RINGS'){
   assert.ok(mini&&inverted&&dual);
   assert.equal(wave.dual,false);
   assert.deepEqual(course.formPortals.filter(portal=>portal.dual!==undefined).map(portal=>portal.dual),[true,false]);
   assert.ok(course.formPortals.some(portal=>portal.wave));
   assert.ok(course.tunnel.every((node,index)=>!index||node.x>course.tunnel[index-1].x));
  }
  if(course.dualAt){
   assert.ok(mini&&dual);
   assert.ok(course.hazards.some(hazard=>hazard.kind==='divider'));
   assert.equal(makeCourse(remix,{version:19}).dualAt,undefined);
  }
  assert.equal(turns,course.speedPortals.length,remix.level);
  assert.ok(Math.abs(wave.time-course.duration)<=step,remix.level);
  assert.equal(replayRemix(remix,{version:course.waveVersion,start:0},{ticks,trace},ticks*step*1000),100);
 }
});

test('Amethyst uses reference flap arcs through paired crystal pillars',()=>{
 const remix=findRemix(119550490),course=makeCourse(remix),old=makeCourse(remix,{version:22}),step=remixStep(remix);
 assert.equal(makeCourse(remix,{version:19}).mode,'wave');
 assert.equal(createEndlessCourse(remix,27,19).mode,'wave');
 assert.equal(course.mode,'ufo');
 assert.equal(course.duration,32);
 assert.equal(course.musicExcerpt,'amethyst-intro');
 assert.equal(course.videoBackdrop,'/arcade-video/amethyst-medal.mp4');
 assert.ok(course.pairedGates);
 assert.equal(course.requiredOrbs,4);
 assert.ok(course.orbs.every(orb=>!orb.portal));
 assert.equal(old.pairedGates,undefined);
 assert.ok(course.gates.filter(gate=>gate.bottom-gate.top<92).length>=20);
 for(const gate of course.gates){
  const lips=[...hazardsBetween(course,gate.x,gate.x)].filter(h=>h.pillarCap);
  assert.equal(lips.length,2);
  assert.ok(lips[0].maxY<=gate.top||lips[1].maxY<=gate.top);
  assert.ok(lips[0].minY>=gate.bottom||lips[1].minY>=gate.bottom);
 }
 const ufo=newAttempt(course);
 pressRunner(ufo);
 assert.equal(advanceRunner(ufo,course,remix,step),'running');
 assert.equal(ufo.vy,-7*60+.9582*3600*.6*step);
 for(let i=1;i<49;i++)assert.equal(advanceRunner(ufo,course,remix,step),'running');
 assert.ok(Math.abs(ufo.vy)<3);
 assert.ok(ufo.y<52&&ufo.y>50);
 ufo.y=100;ufo.vy=380;
 assert.equal(advanceRunner(ufo,course,remix,step),'running');
 assert.equal(ufo.vy,384);
 const blue=course.orbs.find(orb=>orb.gravity),pink=course.orbs.find(orb=>!orb.gravity);
 for(const [orb,kick] of [[blue,.4],[pink,-.42]]){
  const state=newAttempt(course,orb.x);
  Object.assign(state,{x:0,y:140});
  const layout={...course,orbs:[{...orb,x:course.speed*step,y:state.y}]};
  pressRunner(state);
  assert.equal(advanceRunner(state,layout,remix,step),'running');
  assert.equal(state.event,'orb');
  assert.equal(state.gravity,orb.gravity?-1:1);
  const impulse=11.1800318*60*kick+.9582*3600*.6*step;
  assert.ok(Math.abs(state.vy-state.gravity*impulse)<1e-9);
 }
});

test('Amethyst clears on early and late taps and rejects a constant hop cadence',()=>{
 const remix=findRemix(119550490),course=makeCourse(remix),step=remixStep(remix);
 const hops=course.ufoCues.map(({x})=>Math.round(x/course.speed/step));
 const phrase=Math.round(course.duration/step);
 function fly(layout,wantsHop,limit){
  const state=newAttempt(layout),trace=[];
  let status='running',ticks=0;
  while(status==='running'&&ticks<limit){
   if(wantsHop(ticks)){
    pressRunner(state);trace.push([ticks,'press',null]);
   }
   status=advanceRunner(state,layout,remix,step);ticks++;
  }
  return {state,status,ticks,trace};
 }
 for(const shift of [()=>-5,()=>0,()=>5,index=>index*17%9-4]){
  const taps=new Set(hops.map((tick,index)=>tick+shift(index)));
  const {state,status,ticks,trace}=fly(course,tick=>taps.has(tick),phrase+1);
  assert.equal(status,'clear');
  assert.equal(state.orbs.size,4);
  assert.equal(replayRemix(remix,{version:course.waveVersion,start:0},{ticks,trace},ticks*step*1000),100);
 }
 const steady=fly(course,tick=>tick>=hops[0]&&(tick-hops[0])%98===0,phrase);
 assert.equal(steady.status,'crash');
 assert.ok(steady.state.x<course.gates[5].x);
 const taps=new Set(hops);
 for(const seed of [27,42]){
  const layout=createEndlessCourse(remix,seed);
  const {state,status,ticks,trace}=fly(layout,tick=>taps.has(tick%phrase),phrase*3);
  assert.equal(status,'running');
  assert.ok(state.orbs.size>=12);
  const session={version:layout.waveVersion,seed,start:0};
  assert.equal(replayEndlessRemix(remix,session,{ticks,trace},ticks*step*1000).ticks,ticks);
 }
});

test('Nine Circles uses the reference speed tiers and gives mini-wave more time between turns',()=>{
 const remix=findRemix(4284013),course=makeCourse(remix),previous=makeCourse(remix,{version:24});
 assert.equal(course.duration,32);
 assert.deepEqual(course.gates.map(gate=>gate.x),course.gates.map((_,i)=>arcadeDistanceAt(course,3.5+i*3.18)));
 assert.deepEqual(course.speedPortals.map(({time,tier})=>[time,tier]),previous.speedPortals.map(({time,tier})=>[time,tier]));
 assert.ok(course.speedPortals.every(({speed,tier})=>speed===gdArcadeSpeed[tier]));
 assert.ok(course.formPortals.some(portal=>portal.mini));
 assert.ok(course.formPortals.some(portal=>portal.gravity===-1));
 assert.equal(makeCourse(remix,{version:21}).formPortals,undefined);
 const width=({top,bottom})=>bottom-top;
 assert.equal(width(tunnelAt(previous,previous.end*.29)),126);
 assert.equal(width(tunnelAt(course,course.end*.29)),FLOOR-CEILING);
 for(const layout of [course,createEndlessCourse(remix,29)]){
  const miniNodes=layout.tunnel.filter(node=>layout.formPortals.findLast(p=>p.x<=node.x&&p.mini!==undefined)?.mini);
  assert.ok(Math.min(...miniNodes.map(width))>=168);
 }
 function reachesFirstExit(layout){
  const end=layout.formPortals.find(portal=>portal.mini===false).x;
  let states=[{wave:newAttempt(layout),changed:-Infinity}],tick=0;
  while(states.length){
   const next=new Map();
   for(const {wave,changed} of states)for(const held of [wave.held,!wave.held]){
    if(held!==wave.held&&tick-changed<36)continue;
    const candidate={...wave,held};
    const turned=held===wave.held?changed:tick;
    let status='running';
    for(let i=0;i<3&&status==='running';i++)status=advanceRunner(candidate,layout,remix,STEP);
    if(status!=='running')continue;
    if(candidate.x>=end)return true;
    const lane=[Math.round(candidate.y*4),held,candidate.waveSteered].join(':');
    if(!next.has(lane)||turned<next.get(lane).changed)next.set(lane,{wave:candidate,changed:turned});
   }
   states=[...next.values()];tick+=3;
  }
  return false;
 }
 assert.equal(reachesFirstExit(previous),false);
 assert.equal(reachesFirstExit(course),true);
 const beat=arcadeBeatAt(remix.music,.34);
 assert.ok(beat?.pulse>.85);
 assert.equal(arcadeBeatAt(remix.music,.62).pulse,0);
 assert.equal(arcadeBeatAt(remix.music,90),null);
});

test('iSpy ball can land, roll off either face, and still crash into the side',()=>{
 const remix=findRemix(89886591),course=makeCourse(remix),step=remixStep(remix);
 const tile={kind:'block',minX:100,maxX:200,minY:115,maxY:145,points:[[100,115],[200,115],[200,145],[100,145]]};
 Object.assign(course,{hazards:[tile],hazardReach:100,orbs:[],gates:[],tunnel:[{x:0,top:20,bottom:240},{x:500,top:20,bottom:240}]});
 for(const gravity of [1,-1]){
  const run=newAttempt(course,90),surface=gravity===1?103:157;
  Object.assign(run,{y:surface-gravity,gravity,vy:gravity*600,ground:false});
  assert.equal(advanceRunner(run,course,remix,step),'running');
  assert.ok(run.x<tile.minX);
  assert.equal(run.y,surface);assert.equal(run.ground,true);
  while(run.x<205)assert.equal(advanceRunner(run,course,remix,step),'running');
  assert.equal(run.y,surface);assert.equal(run.ground,true);
  while(run.x<225)assert.equal(advanceRunner(run,course,remix,STEP),'running');
  assert.ok((run.y-surface)*gravity>0);
 }
 const side=newAttempt(course,86);Object.assign(side,{y:130,ground:false});
 let status;do{status=advanceRunner(side,course,remix,STEP);}while(status==='running'&&side.x<108);
 assert.equal(status,'crash');
 const cubeRemix=findRemix(6508283),cubeCourse=makeCourse(cubeRemix);
 Object.assign(cubeCourse,{hazards:[tile],hazardReach:100,gates:[],gaps:[]});
 const cube=newAttempt(cubeCourse,88),surface=tile.minY-cubeCourse.cubePhysics.groundHalf;
 Object.assign(cube,{y:surface-1,vy:600,ground:false});
 assert.equal(advanceRunner(cube,cubeCourse,cubeRemix,step),'running');
 assert.ok(cube.x<tile.minX);
 assert.equal(cube.y,surface);
 while(cube.x<225)assert.equal(advanceRunner(cube,cubeCourse,cubeRemix,step),'running');
 assert.ok(cube.y>surface&&cube.y<FLOOR-cubeCourse.cubePhysics.groundHalf);
});

function projectSawPoint(matrix,point){
 const [x,y,z]=point;
 const at=i=>x*matrix[i]+y*matrix[i+4]+z*matrix[i+8]+matrix[i+12];
 return [at(0)/at(3),at(1)/at(3),at(3)];
}

test('Saw Run has one centered perspective on a straight track at every viewport size',()=>{
 const run=makeDrill('saw',()=>.32,sawRunVersion);
 const edge=sawRunRoad(0,run.trackSeed,run.version).edge;
 for(const distance of [0,770,8740,42000]){
  const road=sawRunRoad(distance,run.trackSeed,run.version);
  assert.equal(road.x,0);
  assert.ok(road.edge<=edge);
  assert.equal(road.z,sawTerrainAt(distance,run.trackSeed,run.version).height);
 }
 assert.deepEqual(sawRunRoad(770,run.trackSeed,5),{x:0,z:0,edge});
 assert.ok(sawRunRoad(770,run.trackSeed,run.version).z<0);
 for(const [width,height] of [[1180,600],[390,700],[1280,210]]){
  const {matrix}=sawRunCamera(width,height);
  const [middle,y,depth]=projectSawPoint(matrix,[0,0,sawRadius]);
  assert.equal(middle,0);
  assert.ok(y<-.3&&y>-.43&&depth>330,'saw holds its place behind the course');
  const [left]=projectSawPoint(matrix,[-149,0,sawRadius]),[right]=projectSawPoint(matrix,[149,0,sawRadius]);
  assert.ok(left<0&&right>0&&right<.88);
  assert.equal(right,-left);
  const near=projectSawPoint(matrix,[edge,-150,0]),far=projectSawPoint(matrix,[edge,-1200,0]);
  assert.ok(near[0]>far[0]&&near[1]<far[1]&&near[2]<far[2],'rails converge in perspective');
  const horizontal=matrix[0]*width,vertical=Math.hypot(matrix[5],matrix[9])*height;
  assert.ok(Math.abs(horizontal-vertical)<.0002,'both axes use the same focal length');
 }
 assert.notEqual(sawRunRoad(350,run.trackSeed,4).x,sawRunRoad(950,run.trackSeed,4).x);
});

test('Saw Run paints GD tiles and a blade aligned straight down the track',()=>{
 const run=makeDrill('saw',()=>.41,sawRunVersion);
 Object.assign(run,{dist:5840,x:120,time:90,v:180});
 run.sawHeight=sawTerrainAt(run.dist,run.trackSeed).height;
 const pace=drillPace('saw',run.time,run.version);
 const gate=sawRunGate({...run,serial:4},run.dist+380,pace.speed);
 run.gates=[gate];
 const portrait=Symbol(),tile=Symbol();
 function render(time,x,width,height){
  const pose={...run,time,x},hub=[x,0,sawRadius+pose.sawHeight-sawViewHeight(pose)],camera=sawRunCamera(width,height);
  const middle=projectSawPoint(camera.matrix,hub)[0];
  let bladeFaces=0,portraits=0,deckTiles=0;
  const rotorTiles=[];
  const mesh={surface(points,color){
   assert.ok(points.flat().every(Number.isFinite));
   if(color==='#728795'){
    bladeFaces++;
    assert.ok(points.every(p=>Math.hypot(...p.map((n,i)=>n-hub[i]))<sawRadius+17));
   }
  },beam(){},ring(){},picture(texture,points,color){
   if(texture===tile){
    if(color==='#8cefff')rotorTiles.push(points);
    else deckTiles++;
   }
   if(texture!==portrait)return;
   portraits++;
   const [a,b,c,d]=points.map(point=>projectSawPoint(camera.matrix,point));
   assert.ok(Math.abs(a[0]-d[0])<1e-7&&Math.abs(b[0]-c[0])<1e-7);
   assert.ok(Math.abs(a[1]-d[1])>.02&&Math.abs(b[1]-c[1])>.02);
   assert.ok(Math.abs(a[0]-b[0])<.002,'the blade face does not turn sideways');
   assert.equal(Math.sign((a[0]+b[0])/2-middle),portraits===1?-1:1);
  }};
  paintSawRun(mesh,run,pose,pace,camera,{portrait,tile},{reduced:false});
  assert.ok(bladeFaces>50&&deckTiles>50);
  assert.equal(portraits,2);
  assert.equal(rotorTiles.length,9);
  const [[a,b]]=rotorTiles;
  const heading=Math.atan2(b[1]-a[1],b[0]-a[0]),{angle}=sawRunRotor(gate.rows[0],time);
  assert.ok(Math.abs(Math.sin(heading-angle))<1e-10);
  return [a,b];
 }
 assert.notDeepEqual(render(run.time,0,1000,550),render(run.time+.5,120,1000,550));
 render(run.time,-120,390,700);
});

test('Saw Run rotors collide only where the spinning arm reaches',()=>{
 const run=makeDrill('saw',()=>.32,sawRunVersion),row={distance:38000,type:'rotor',direction:1,phase:0,depth:204};
 const {x}=sawRunRotor(row,0);
 const gate=()=>({rows:[row]});
 run.x=x-64;
 assert.ok(sawRunContact(run,gate(),row.distance).margin<0,'the arm blocks the lane while across the road');
 run.time=(Math.PI/2)/2.18;
 const opening=gate();
 assert.equal(sawRunContact(run,opening,row.distance),undefined,'the same lane opens as the arm turns');
 assert.ok(opening.margin>0);
 run.x=x;run.time=0;
 assert.equal(sawRunContact(run,gate(),row.distance-70),undefined,'the thin side leaves room before contact');
 run.time=(Math.PI/2)/2.18;
 assert.ok(sawRunContact(run,gate(),row.distance-70).margin<0,'the lengthwise arm reaches down the track');
 for(const time of [0,.5,1.5,2.3]){
  run.time=time;run.x=-187;
  const safe=gate();
  assert.equal(sawRunContact(run,safe,row.distance),undefined);
  assert.ok(sawRunContact(run,safe,row.distance+144).margin>0,'the far lane can always clear the rotor');
 }
});

test('The terrain Saw Run banks rotor clears and older Saw Run sessions still replay',()=>{
 const seed=146;
 for(const version of [4,5,6,7,openDeckSawRunVersion,sawRunVersion]){
  const run=makeDrill('saw',seededRandom(seed),version),trace=[];
  const goal=version===4?3:4;
  let gate,ticks=0,lastAim,planned;
  for(;ticks<2200&&run.score<goal&&!run.failed;ticks++){
   const next=activeDrillGate(run);
   if(next!==gate){
    const row=next.rows[0],speed=drillPace('saw',run.time,version).speed;
    const edge=sawRunRoad(row.distance,run.trackSeed,version).edge;
    const walls=sawRunBarriers(run,row,run.time+(row.distance-run.dist)/speed);
    planned=row.type==='rotor'?-row.direction*Math.min(166,edge-31):
     row.type==='fork'?(walls[0].right+walls[1].left)/2:
     walls.length===2?(walls[0].right+walls[1].left)/2:
     walls[0].left+edge>edge-walls[0].right?(walls[0].left-edge)/2:(walls[0].right+edge)/2;
    gate=next;
   }
   const bridge=sawTerrainAt(run.dist+175,run.trackSeed,version).bridge;
   const aim=bridge&&run.dist>bridge.start-360&&run.dist<bridge.end?0:planned;
   if(aim!==lastAim){trace.push([ticks,'aim',aim]);drillInput(run,'aim',aim);lastAim=aim;}
   stepDrill(run,drillStep);
  }
  assert.equal(run.score,goal,'course version '+version);
  const fourth=run.gates.find(g=>g.index===4);
  assert.equal(fourth.rows[0].type,version===4?'chicane':'rotor');
  const {run:verified}=replayDrill({kind:'saw',version,seed,start:0},{ticks,trace},ticks*drillStep*1000);
  assert.equal(verified.score,run.score);
  assert.equal(verified.perfect,run.perfect);
 }
});

test('Saw Run retains its opening pace, moving obstacles and old 500 percent replay ceiling',()=>{
 const run=makeDrill('saw',()=>.32,sawRunVersion),pace=drillPace('saw',0,run.version);
 const fast=drillPace('saw',90,run.version);assert.ok(fast.speed>pace.speed&&fast.interval<pace.interval);
 assert.ok(pace.speed<drillPace('saw',0,openDeckSawRunVersion).speed);
 assert.ok(fast.speed<drillPace('saw',90,openDeckSawRunVersion).speed);
 assert.ok(fast.interval>drillPace('saw',90,openDeckSawRunVersion).interval);
 assert.equal(drillPace('saw',240,11).speed/drillPace('saw',0).speed,5);
 assert.equal(drillPace('saw',300,11).speed,drillPace('saw',240,11).speed);
 assert.ok(drillPace('saw',300,run.version).speed>drillPace('saw',240,run.version).speed);
 const gate=sawRunGate({...run,serial:5},300,pace.speed);
 assert.deepEqual(gate.rows.map(r=>r.type),['switchback','switchback']);
 assert.equal(gate.rows[0].direction,-gate.rows[1].direction);
 const narrow=Array.from({length:60},(_,i)=>i*120).find(distance=>sawRunRoad(distance,run.trackSeed,run.version).columns===3);
 const [l,r]=sawRunBarriers(run,{...gate.rows[0],distance:narrow},0);
 assert.ok(r.left-l.right>100);
 assert.ok(sawRunRoad(narrow,run.trackSeed,run.version).edge>sawRunRoad(narrow,run.trackSeed,openDeckSawRunVersion).edge);
 assert.ok(l.right>0||r.left<0,'the switchback closes the center lane');
 const old=makeDrill('saw',()=>.32,3);assert.equal(old.trackSeed,run.trackSeed);
 assert.ok(sawRunRoad(40000,run.trackSeed,3).edge>sawRunRoad(40000,run.trackSeed,4).edge);
});

test('Saved v9 Saw Run ramps arc over empty gaps and land before the next obstacle',()=>{
 const starts=new Set(),widths=new Set(),holes=new Set();let height=0,checked=0;
 for(let seed=0;seed<34;seed++)for(const speed of [448.5,720,1100,1534,1950]){
  const run=makeDrill('saw',seededRandom(seed),bankedSawRunVersion);
  let takeoff=null,landed=0;
  while(run.dist<17800){
   const grounded=run.sawGrounded,at=run.dist+speed*drillStep;
   const floor=sawTerrainAt(at,run.trackSeed,run.version);
   const hole=floor.hole??sawTerrainAt(at+speed*.24,run.trackSeed,run.version).hole;
   run.x=hole&&at>hole.start-speed*.25&&at<hole.end+20?82:0;
   if(run.x)holes.add(hole.start);
   run.time+=drillStep;
   widths.add(floor.columns);
   assert.ok(Math.abs(floor.grade)<.77);
   assert.ok(moveSawOverTerrain(run,at,drillStep,speed));
   if(floor.bridge&&at>=floor.bridge.start&&at<floor.bridge.end){
    checked++;
    assert.ok(run.sawGrounded,'the marked center carries the saw across the bank');
   }
   if(grounded&&!run.sawGrounded&&!floor.deck){
    takeoff=floor.start;starts.add(takeoff);
    assert.ok(run.sawVy>320);
   }else if(!grounded&&run.sawGrounded&&takeoff!==null){
    assert.equal(run.sawHeight,floor.height);
    assert.ok(at<takeoff+1450);
    landed++;takeoff=null;
   }
   if(takeoff!==null)height=Math.max(height,run.sawHeight-sawTerrainAt(takeoff,run.trackSeed,run.version).startHeight);
   run.dist=at;
  }
  assert.ok(landed>=2);
 }
 assert.ok(starts.size>=8&&height>75&&checked>100&&holes.size>=3);
 assert.deepEqual([...widths].sort(),[3,5]);
});

test('The Saw Run bank tips the full deck and leaves a supported line through the center',()=>{
 const run=makeDrill('saw',seededRandom(146),sawRunVersion);
 const bridge=Array.from({length:120},(_,i)=>sawTerrainAt(i*160,run.trackSeed,run.version).bridge).find(Boolean);
 assert.ok(bridge);
 run.time=(Math.PI/2-bridge.phase+Math.PI*2)/1.20;
 const {tilt,width}=sawBridgePose(bridge,run.time,run.trackSeed,run.version);
 assert.ok(tilt>.20);
 const floor=sawTerrainAt(bridge.center,run.trackSeed,run.version);
 const left=sawDeckHeight(floor,bridge.center,-width*.62,run);
 const right=sawDeckHeight(floor,bridge.center,width*.62,run);
 assert.ok(left<bridge.height-18&&right>bridge.height+18);
 run.dist=bridge.center;run.x=width*.62;
 assert.equal(moveSawOverTerrain(run,run.dist+4,drillStep,480),true);
 assert.ok(run.sawGrounded&&run.sawHeight>bridge.height+18);
 for(const time of [0,run.time,run.time+Math.PI/1.20]){
  run.time=time;
  assert.ok(sawBridgeSupports(bridge,bridge.start+.1,0,run));
  assert.ok(sawBridgeSupports(bridge,bridge.end-.1,0,run));
  assert.equal(sawBridgeSupports(bridge,bridge.center,width+20,run),false);
 }
});

test('Saw Run can steer off a launch, return in flight, and land only on the deck',()=>{
 const template=makeDrill('saw',seededRandom(146),sawRunVersion),speed=720;
 const floor=at=>sawTerrainAt(at,template.trackSeed,template.version);
 const ramp=Array.from({length:180},(_,i)=>floor(i*60)).find(segment=>segment.ramp);
 for(const returnToDeck of [true,false]){
  const dist=ramp.end-30;
  const run={...template,dist,x:floor(dist).edge+18,sawHeight:floor(dist).height};
  assert.ok(moveSawOverTerrain(run,dist+speed*drillStep,drillStep,speed));
  assert.ok(!run.sawGrounded&&run.sawVy>320);
  run.dist+=speed*drillStep;
  let live=true;
  for(let i=0;i<220&&live&&!run.sawGrounded;i++){
   if(returnToDeck&&i===18)run.x=83;
   const next=run.dist+speed*drillStep;
   run.time+=drillStep;
   live=moveSawOverTerrain(run,next,drillStep,speed);
   run.dist=next;
  }
  assert.equal(live,returnToDeck);
  assert.equal(run.sawGrounded,returnToDeck);
  if(returnToDeck)assert.ok(sawDeckSupports(floor(run.dist),run.dist,run.x,run));
 }
 const hole=Array.from({length:140},(_,i)=>floor(i*180).hole).find(Boolean);
 const mid=(hole.start+hole.end)/2;
 assert.equal(sawDeckSupports(floor(mid),mid,0,template),false);
 assert.ok(sawDeckSupports(floor(mid),mid,-82,template)&&sawDeckSupports(floor(mid),mid,82,template));
});

test('Quanteuse Processing has a navigable 1.4-block gap at normal speed',()=>{
 const remix=findRemix(37456092),course=makeCourse(remix),previous=makeCourse(remix,{version:11});
 assert.equal(course.speed,arcadeSpeed[1]);
 assert.equal(createEndlessCourse(remix,29).speed,course.speed);
 assert.ok(Math.abs(course.end/course.speed-previous.end/previous.speed-10)<1e-8);
 const bank=new Map(course.hazards.filter(h=>h.kind==='bankTooth').map(h=>h.points[1]));
 assert.ok(bank.size>110);
 for(const roof of course.hazards.filter(h=>h.kind==='roofTooth')){
  const [x,y]=roof.points[1];
  assert.ok(Math.abs(bank.get(x)-y-42)<1e-9);
 }
 const ship=newAttempt(course);let result;
 do{
  const {top,bottom}=tunnelAt(course,ship.x+38);
  ship.held=ship.y+ship.vy*.15>(top+bottom)/2;
  result=advanceRunner(ship,course,remix,STEP);
 }while(result==='running');
 assert.equal(result,'clear');
});

test('Town Visits above 3.5 stars stay locked even with a legacy resident slot',()=>{
 const home={id:'home',level:4};
 const wallet={kingdom:{houses:[home],stayingVisitorSlots:[6,7,9,12,16]}};
 const assign=slot=>assignHouseResident(wallet,{houseId:home.id,resident:'visitor:'+slot},0);
 for(const slot of [12,16])assert.throws(()=>assign(slot),/resident staying/);
 assert.equal(home.resident,undefined);
 assert.equal(assign(9).resident,'visitor:9');
});

test('arena impact lines land on the actual secondary targets after contact',()=>{
 const points=[],ctx={save(){},restore(){},translate(){},rotate(){},beginPath(){},stroke(){},ellipse(){},moveTo(){},
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points.push([x,y]);}};
 const trace={b:{x:25,y:37},at:.6,size:45,large:true,angle:.2,art:'bullet',targets:[{x:135,y:81}]};
 paintArenaImpactLines(ctx,trace,.54);assert.ok(!points.some(([x,y])=>x===110&&y===44));
 paintArenaImpactLines(ctx,trace,.91);assert.ok(points.some(([x,y])=>x===110&&y===44));
});

test('Arena UHD effects choose different sprites and movement for gear, fire and water',()=>{
 const marks=new Map();
 for(const [art,family] of [['gear','gear'],['magma','fire'],['wave','water'],['storm','electric']]){
  const fx=arenaParticleProfile(art,'box',0);
  assert.equal(fx.family,family);
  assert.notEqual(fx.sprite,arenaParticleProfile(art,'box',1).sprite);
  const output=[];
  paintArenaBurst((...stamp)=>output.push(stamp),{profile:fx,x:50,y:50,size:40,angle:.2,heavy:true},.45);
  assert.ok(output.length>=10&&output.every(stamp=>stamp.slice(2).every(Number.isFinite)));
  assert.ok(new Set(output.map(stamp=>stamp[0])).size>=3);
  marks.set(family,output);
 }
 assert.equal(new Set([...marks.values()].map(stamps=>stamps[0][0])).size,4);
 assert.notDeepEqual(marks.get('gear')[3].slice(2,4),marks.get('water')[3].slice(2,4));
});

import {cosmetics,orderLook} from '../web/profile-cosmetics.js';
import {seatKeys,createArcadeReceipt} from '../web/arcade-receipt.js';
import {safeWord} from '../server/word-safety.mjs';
import english from '../server/english-guesses.json' with {type:'json'};
import wordBank from '../server/word-bank.json' with {type:'json'};

test('Shop level names, price floors, rarities and existing ownership remain consistent',()=>{
 const banners=cosmetics.filter(c=>c.type==='banner');
 assert.deepEqual(banners.slice(0,8).map(b=>b.name),['Bloodbath','ReTraY','B','ISpy','Nine Circles','Quanteuse Processing','Acu','poocu']);
 assert.equal(banners[6].currency,'mana');
 assert.equal(banners[6].price,5000);
 for(const item of cosmetics){
  assert.ok(['Common','Rare','Epic','Legendary'].includes(item.rarity));
  if(!item.badge)assert.ok(item.price>=({mana:1000,gems:50,demonKeys:11})[item.currency]);
  const w={cardStyle:{owned:[item.id]},kingdom:{mana:0},demonKeys:0,gems:0};
  orderLook(w,{type:item.type,id:item.id,buy:true},assert.ok);
  assert.equal(w.cardStyle[item.type],item.id);
  assert.equal(w.gems+w.demonKeys+w.kingdom.mana,0);
 }
});
test('Server word bank allows safe dictionary guesses and keeps all 3000 answers tied to a GD entry',()=>{
 const words=new Set(english.split(' '));
 assert.ok(words.size>6000);
 for(const w of ['REBAR','SLATE','CRANE','APPLE','LIGHT','GRAPE','SHARE','BLOCK','CLASS','RAPID'])assert.ok(words.has(w),w);
 for(const w of words)assert.ok(safeWord(w));
 assert.equal(safeWord('PORMO'),false);
 assert.ok(!wordBank.extras.split(' ').includes('PORMO'));
 assert.equal(wordBank.answers.length,3000);
 for(const [word,type,id] of wordBank.answers){
  assert.ok(safeWord(word)&&word!=='REBAR'&&['Level','Creator'].includes(type)&&id>0);
 }
});
test('Arcade pickup credits the correct recipient once and does not mutate a wallet',()=>{
 for(const kind of ['words','orb','krillion']){
  const room={kind,phase:'finished',winner:'b',keys:2};
  assert.equal(seatKeys({room,you:'a'}),0);
  assert.equal(seatKeys({room,you:'b'}),2);
  assert.equal(seatKeys({room,you:'b',spectator:true}),0);
 }
 const room={kind:'guess',phase:'finished',winner:'a',keys:2,guess:{rewards:{a:2,b:1,c:0}}};
 assert.equal(seatKeys({room,you:'b'}),1);
 assert.equal(seatKeys({room,you:'c'}),0);
 assert.equal(seatKeys({room:{...room,phase:'lobby'},you:'a'}),0);
 const log=[],wallet=Object.freeze({demonKeys:89});
 const receive=createArcadeReceipt({applyWallet:w=>log.push(w.demonKeys),sound:{keyReward:()=>log.push('sound')},
  rewards:{reserve:(k,n)=>{log.push([k,n]);return n},launch:(ticket,origin,options)=>{assert.ok(options.front&&options.arcade);log.push(ticket);options.onLand()}}});
 const old=globalThis.innerHeight,oldWidth=globalThis.innerWidth;
 try{
  globalThis.innerHeight=900;globalThis.innerWidth=1200;
  receive(wallet,2,null,'won');receive(wallet,2,null,'won');receive(wallet,0,null,'no');
  assert.deepEqual(log,[['demonKeys',2],89,2,'sound',89,89]);
 }finally{globalThis.innerHeight=old;globalThis.innerWidth=oldWidth}
});

import {shuffle,startOrbs,orbMove,orbView,orbTimeout,offlineOrb} from '../server/orb-match.mjs';
import {mixMs,passMs,mixSamples,orbCoreColor} from '../web/orb-timing.js';
import {seatAngles,rivalsInOrder} from '../web/orb-seats.js';

test('Orb shuffle can reach every permutation and keeps the order private throughout each reveal',()=>{
 const outcomes=new Set();
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const picks=[i,j];
  outcomes.add(shuffle([1,2,3],()=>picks.shift()).join(''));
 }
 assert.equal(outcomes.size,6);
 const a={id:'a'},b={id:'b',bot:true},room={solo:true,players:[a,b]};
 startOrbs(room,0);
 assert.equal(room.deadline,mixMs+35000);
 for(const spectator of [true,false]){
  const visible=orbView(room,'a',spectator);
  assert.equal(visible.bag,undefined);
  assert.deepEqual(visible.counts,[2,3]);
  assert.equal(visible.readyAt,mixMs);
 }
 const pulse=target=>({action:'pulse',target});
 assert.throws(()=>orbMove(room,a,pulse('b'),mixMs-1),/shuffling/);
 room.core.bag=['yellow','red'];
 orbMove(room,a,pulse('a'),mixMs);
 assert.equal(orbView(room,'a').actor,'a');
 const firstImpact=room.deadline;
 assert.throws(()=>orbMove(room,a,pulse('b'),mixMs+50),/resolve/);
 orbTimeout(room,firstImpact);
 assert.throws(()=>orbMove(room,a,pulse('b'),firstImpact+10),/passing/);
 orbMove(room,a,pulse('b'),room.core.readyAt);
 const secondImpact=room.deadline;
 assert.equal(b.hp,5);
 orbTimeout(room,secondImpact);
 assert.equal(b.hp,4);
 assert.equal(orbView(room,'a').actor,'b');
 assert.equal(room.core.readyAt,secondImpact+passMs+mixMs);
 assert.equal(room.deadline,room.core.readyAt+2400);
 for(const p of room.players)assert.equal(p.items.filter(Boolean).length,2);
});

test('Orb scan shows the actual amplified shot privately in either item order',()=>{
 for(const color of ['yellow','red'])for(const first of ['amp','scan']){
  const a={id:'a'},b={id:'b',bot:true},room={solo:true,players:[a,b]};
  startOrbs(room,0);
  room.core.bag=[color,'yellow','red'];
  a.items=[first,first==='amp'?'scan':'amp'];
  const view=()=>orbView(room,a.id);
  for(const slot of [0,1]){
   orbMove(room,a,{action:'use',slot},room.core.readyAt);
   orbTimeout(room,room.deadline);
   assert.equal(orbCoreColor(view()),slot===0&&first==='amp'?'pink':color);
  }
  assert.equal(view().amp,true);
  for(const other of [orbView(room,b.id),orbView(room,a.id,true)]){
   assert.equal(other.scan,undefined);
   assert.equal(orbCoreColor(other),'pink');
  }
  orbMove(room,a,{action:'pulse',target:b.id},room.core.readyAt);
  const preview=orbCoreColor(view());
  orbTimeout(room,room.deadline);
  const after=view(),hit=after.log.at(-1);
  assert.equal(preview,hit.color);
  assert.equal(b.hp,color==='red'?3:5);
  assert.equal(orbCoreColor(after,hit,.1),color);
  assert.equal(orbCoreColor(after,hit,1),'green');
 }
});

test('Orb seats face inward across the table and targets skip eliminated or departed rivals',()=>{
 assert.deepEqual(seatAngles(4),[0,-Math.PI/2,Math.PI,Math.PI/2]);
 assert.deepEqual(seatAngles(2),[0,Math.PI]);
 const players=['a','b','c','d'].map(id=>({id,hp:4}));
 const order=()=>rivalsInOrder(players,'c').map(p=>p.id);
 assert.deepEqual(order(),['d','a','b']);
 players[3].hp=0;players[0].out=true;
 assert.deepEqual(order(),['b']);
});

test('Cuffs and Amplify cannot stack across item actions, refills or a retained turn',()=>{
 const [a,b,c]=[{id:'a'},{id:'b',bot:true},{id:'c',bot:true}],room={solo:true,players:[a,b,c]};
 startOrbs(room,0);room.core.bag=['yellow','yellow','red','yellow','red','yellow'];
 a.items=['cuffs','cuffs','amp','amp','drink','drink'];
 const use=(slot,target='b')=>{
  orbMove(room,a,{action:'use',slot,target},room.core.readyAt);
  orbTimeout(room,room.deadline);
 };
 use(0);use(2);use(4);use(5);
 assert.throws(()=>use(1,'c'),/once per turn/);
 assert.throws(()=>use(3),/once per turn/);
 room.core.bag=['yellow'];
 orbMove(room,a,{action:'pulse',target:'a'},room.core.readyAt);
 orbTimeout(room,room.deadline);
 assert.equal(room.core.amp,false);
 assert.equal(orbView(room,'a').usedCuffs,true);
 assert.equal(orbView(room,'a').usedAmp,true);
 const now=room.core.readyAt;
 assert.throws(()=>orbMove(room,a,{action:'use',slot:3},now),/once per turn/);
 assert.equal(a.items[3],'amp');
 orbMove(room,a,{action:'pulse',target:'c'},now);
 orbTimeout(room,room.deadline);
 assert.equal(orbView(room,'a').actor,'c');
 assert.equal(orbView(room,'a').usedCuffs,false);
 assert.equal(orbView(room,'a').usedAmp,false);
 assert.equal(b.bound,false);
});

import {buildShortfalls,buildGate} from '../web/build-feedback.js';
test('Build feedback reports the missing amount for each resource and unlocks after earning it',()=>{
 const price={coins:1500000,mana:500,gems:6},have={coins:1250000,mana:0,gems:5.5};
 assert.deepEqual(buildShortfalls(price,have).map(r=>r.text),['Need 250,000 more coins','Need 500 more Mana','Need 0.5 more gems']);
 assert.equal(buildShortfalls({mana:30},{mana:29.999})[0].text,'Need 0.01 more Mana');
 const button={dataset:{},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}};
 assert.equal(buildGate(button,price,have,'Tower Level 2 required'),true);
 assert.match(button.title,/Tower Level 2 required.*500 more Mana/);
 assert.equal(buildGate(button,price,price),false);
 assert.equal(button.title,undefined);
 assert.equal(button.dataset.buildBlocked,undefined);
 assert.equal(buildGate(button,price,price,'No free lots'),true);
});

test('Orb windup depends on health, never on the concealed outcome, and survives reconnect',()=>{
 const start=(hp,color)=>{
  const room={solo:true,players:[{id:'a'},{id:'b',bot:true}]};
  startOrbs(room,0);
  room.core.bag=[color,color==='red'?'yellow':'red','red'];
  room.players[1].hp=hp;
  orbMove(room,room.players[0],{action:'pulse',target:'b'},mixMs);
  return JSON.parse(JSON.stringify(room));
 };
 const high=start(4,'yellow'),low=start(1,'yellow'),hit=start(1,'red');
 assert.ok(low.deadline>high.deadline+1000);
 assert.deepEqual(orbView(low,null,true),orbView(hit,null,true));
 assert.equal(orbView(hit,'a').pending.color,undefined);
 assert.equal(orbView(hit,'a').seq,0);
 assert.equal(orbTimeout(hit,hit.deadline-1),undefined);
 assert.equal(hit.players[1].hp,1);
 assert.equal(orbTimeout(hit,hit.deadline).winner,'a');
 assert.equal(hit.players[1].hp,0);
 orbTimeout(low,low.deadline);
 assert.equal(low.players[1].hp,1);
 assert.equal(low.core.log.length,1);
 assert.equal(low.deadline,low.core.readyAt+2400);
 orbTimeout(low,low.deadline);
 assert.equal(low.core.pending.actor,'b');
 assert.equal(low.core.log.length,1);
 const departing=high.players[1];departing.out=true;
 assert.equal(offlineOrb(high,departing,mixMs+10).winner,'a');
 assert.equal(high.core.pending,undefined);
});

test('Shuffle samples keep every count and use distinct slots for all four exchanges',()=>{
 for(const counts of [[2,3],[3,3],[4,2],[5,1],[6,0]]){
  const dots=mixSamples(counts,()=>.38);
  const order=dots.map((_,i)=>i);
  assert.equal(dots.filter(dot=>dot.kind==='live').length,counts[0]);
  assert.equal(dots.filter(dot=>dot.kind==='blank').length,counts[1]);
  for(let i=0;i<4;i++){
   const step=dots.map(dot=>dot.steps[i]);
   assert.deepEqual([...step].sort(),order);
   assert.notDeepEqual(step,i?dots.map(dot=>dot.steps[i-1]):order);
  }
 }
});

test('all Orb Roulette seats start at five and recovery heals four to five only',()=>{
 for(const size of [2,3,4]){
  const players=Array.from({length:size},(_,i)=>({id:String(i),hp:1,bot:i>0}));
  const r={solo:true,players},p=players[0],use={action:'use',slot:0};
  startOrbs(r,0);
  assert.ok(players.every(x=>x.hp===5));
  p.items=['heal'];assert.throws(()=>orbMove(r,p,use,r.core.readyAt),/Recovery/);
  p.hp=4;orbMove(r,p,use,r.core.readyAt);orbTimeout(r,r.deadline);
  assert.equal(p.hp,5);
 }
});

test('all Orb Roulette items have a name, short effect, slot and shipped icon',async()=>{
 const {itemButton}=await import('../web/orb-table.js');
 const names={scan:'Blue scan',drink:'Heliopolis',amp:'Amplify',cuffs:'Cuffs',heal:'Recovery'};
 for(const [key,name] of Object.entries(names)){
  const html=itemButton(key,2,true,{round:2},{hp:4});
  assert.ok(html.includes('<b>'+name+'</b>'));assert.match(html,/<small>[^<]+<\/small>/);
  assert.ok(html.includes('Slot 3, '+name));assert.ok(!html.includes('disabled'));
  assert.ok(readFileSync('web'+html.match(/src="([^"]+)"/)[1]).length>0);
 }
 assert.match(itemButton('heal',0,true,{round:2},{hp:5}),/disabled[\s\S]+Full HP/);
 assert.match(itemButton('heal',0,true,{round:3},{hp:4}),/disabled[\s\S]+Recovery off/);
});

test('Portal accelerates through the old camera limit, keeps open lanes reachable and replays past the cap',()=>{
 const kind='endurance',version=portalDrillVersion,seed=361,run=makeDrill(kind,seededRandom(seed),version);
 const session={kind,version,seed,start:0};
 const old=drillPace(kind,400,3).speed,oldVisible=old*drillViewScale(old,{kind,version:3});
 const at=s=>drillPace(kind,s,version);
 assert.equal(at(105).speed,drillPace(kind,105,3).speed);
 assert.ok(at(250).interval<at(105).interval&&at(330).interval<at(250).interval);
 assert.equal(at(330).speed,oldVisible*2.5);
 assert.equal(at(330).speed,at(3600).speed);
 assert.equal(drillViewScale(at(330).speed,run),1);
 assert.ok(drillSightline(at(330).speed,run)>=at(330).speed*1.8);
 let prior=0,trace=[],previousGate,aimAt=0,shortest=10,cleared=0;
 for(let tick=0;tick<360*120;tick++){
  const speed=activeDrillPace(run).speed,gate=activeDrillGate(run);
  assert.ok(speed>=prior&&speed<=oldVisible*2.5);
  prior=speed;
  if(gate!==previousGate){
   previousGate=gate;aimAt=tick+34;
  }
  if(aimAt===tick){
   const lane=gate.lanes[0],move=run.inverted?2-lane:lane;
   drillInput(run,'lane',move);trace.push([tick,'lane',move]);
  }
  stepDrill(run,drillStep);
  assert.ok(!run.failed,'ordinary two-lane switches must work after the gravity flip');
  if(run.event){shortest=Math.min(shortest,run.time-cleared);cleared=run.time}
  if((tick+1)%3600===0){
   const proof={ticks:tick+1,from:session.checkpoint?.ticks??0,trace};
   const saved=replayDrill(session,proof,proof.ticks*drillStep*1000);
   assert.equal(saved.run.score,run.score);
   assert.equal(saved.run.dist,run.dist);
   assert.equal(saved.run.inverted,run.inverted);
   session.checkpoint=JSON.parse(JSON.stringify(saved));trace=[];
  }
 }
 assert.ok(shortest>.55&&shortest<.62&&run.score>400);
});

test('Saw Run halves acceleration at 550% and caps starts and launches at 700% without changing saved courses',()=>{
 for(const boost of [false,true]){
  const saw=makeDrill('saw',seededRandom(33),sawRunVersion,boost);
  const at=(time,launchAt,version=sawRunVersion)=>activeDrillPace({...saw,time,version,launchAt}).speed;
  const knee=(390*5.5-at(0))/7.2,limit=knee+390*1.5/3.6;
  assert.equal(at(0),390*(boost?2.5:1.15));
  assert.equal(at(knee),2145);
  assert.equal(at(knee)-at(knee-10),72);
  assert.equal(at(knee+10)-at(knee),36);
  assert.ok(at(limit-.1)<2730);
  assert.equal(at(limit),2730);
  assert.equal(at(3600),2730);
  assert.equal(at(3600,1),2730);
  assert.equal(at(3600,undefined,11),1950);
  assert.equal(at(3600,1,11),5850);
 }
});

test('Fast Saw Run walls avoid launch gaps, decks and long waits for paired walls',()=>{
 for(const speed of [1650,1950,2145,2400,2550,2700,2730]){
  let paired=0;
  for(let seed=0;seed<16;seed++){
   const run=makeDrill('saw',seededRandom(seed),sawRunVersion);
   for(let i=0;i<50;i++){
    const last=run.gates.at(-1).rows.at(-1);
    run.serial++;
    const gate=sawRunGate(run,last.distance+speed*1.06,speed);
    assert.ok(gate.distance-last.distance<speed*5,'do not skip long stretches of track');
    if(gate.rows.length===2)paired++;
    for(const row of gate.rows){
     const floor=sawTerrainAt(row.distance,run.trackSeed,run.version);
     assert.ok(floor.deck);
     for(const gap of [floor.hole,floor.bridge])if(gap)
      assert.ok(row.distance<gap.start-speed*.24||row.distance>gap.end+speed*.24);
    }
    run.gates.push(gate);
   }
  }
  assert.ok(paired>0);
 }
});
