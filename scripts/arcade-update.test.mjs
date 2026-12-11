import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {arenaLoadout} from '../web/arena-loadout.js';
import {arenaAttackScene} from '../web/arena-move-catalog.js';
import {rankedBasicArt} from '../web/ranked-basic-art.js';
import {levelRating} from '../web/level-ratings.js';
import {collectibleFront} from '../web/card-frame.js';
import {rankedArenaKits} from '../web/ranked-arena-kits.js';
import {remixes,findRemix} from '../web/remixes.js';
import {newAttempt,advanceRunner,makeCourse,createEndlessCourse,STEP} from '../web/remix-physics.js';
import {breakwaterCourse,stepBreakwaterWave} from '../web/breakwater-course.js';
import {sawRoadPoint,sawRunCamera} from '../web/saw-run-camera.js';
import {paintSawRun} from '../web/saw-run-view.js';
import {drillPace,makeDrill,sawRadius} from '../web/drill-physics.js';
import {sawRunGate,sawRunBarriers,sawRunRoad,sawRunVersion} from '../web/saw-run-physics.js';
import {paintArenaImpactLines} from '../web/arena-impact-lines.js';
import {assignHouseResident} from '../web/kingdom-computer.js';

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

test('current wave corridors are pointed and Breakwater has a full 45-degree route',()=>{
 const diagonal=(dx,dy)=>assert.ok(dx>0&&dx===Math.abs(dy));
 for(const remix of remixes.filter(r=>r.mode==='wave')){
  for(const course of [makeCourse(remix),createEndlessCourse(remix,29)]){
   if(course.mode!=='wave')continue;
   for(let i=1;i<course.tunnel.length;i++){
    const a=course.tunnel[i-1],b=course.tunnel[i];
    diagonal(b.x-a.x,b.top-a.top);diagonal(b.x-a.x,b.bottom-a.bottom);
   }
  }
 }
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

test('iSpy ball can land, roll off either face, and still crash into the side',()=>{
 const remix=findRemix(89886591),course=makeCourse(remix);
 const tile={kind:'block',minX:100,maxX:200,minY:115,maxY:145,points:[[100,115],[200,115],[200,145],[100,145]]};
 Object.assign(course,{hazards:[tile],hazardReach:100,orbs:[],gates:[],tunnel:[{x:0,top:20,bottom:240},{x:500,top:20,bottom:240}]});
 for(const gravity of [1,-1]){
  const run=newAttempt(course,115),surface=gravity===1?103:157;
  Object.assign(run,{y:surface-gravity*4,gravity,vy:gravity*108,ground:false});
  while(run.x<205)assert.equal(advanceRunner(run,course,remix,STEP),'running');
  assert.equal(run.y,surface);assert.equal(run.ground,true);
  while(run.x<225)assert.equal(advanceRunner(run,course,remix,STEP),'running');
  assert.ok((run.y-surface)*gravity>0);
 }
 const side=newAttempt(course,86);Object.assign(side,{y:130,ground:false});
 let status;do{status=advanceRunner(side,course,remix,STEP);}while(status==='running'&&side.x<108);
 assert.equal(status,'crash');
});

function projectSawPoint(matrix,point){
 const [x,y,z]=point;
 const at=i=>x*matrix[i]+y*matrix[i+4]+z*matrix[i+8]+matrix[i+12];
 return [at(0)/at(3),at(1)/at(3),at(3)];
}

test('Saw Run camera moves behind the player and frames them on turns at each aspect ratio',()=>{
 for(const [width,height] of [[1180,600],[390,700],[1280,210]]){
  const run=makeDrill('saw',()=>.32,sawRunVersion);
  let prior,lastEye;
  const turns=[];
  for(let i=0;i<540;i++){
   Object.assign(run,{x:168*Math.sin(i/19),dist:i*13,time:i/60,v:530*Math.cos(i/19)});
   const camera=sawRunCamera(run,width,height,prior);
   const wheel=sawRoadPoint(camera.player,run.x,0,sawRadius);
   const [x,y,depth]=projectSawPoint(camera.matrix,wheel);
   assert.ok(Math.abs(x)<.28&&y>-.55&&y<-.26&&depth>200);
   const behind=(camera.eye[0]-wheel[0])*-camera.player.sin+(camera.eye[1]-wheel[1])*camera.player.cos;
   assert.ok(behind>260,'camera trails the blade through each bend');
   const worldEye=[camera.eye[0]+sawRunRoad(run.dist,run.trackSeed,run.version).x,camera.eye[1]-run.dist];
   if(lastEye)assert.ok(worldEye[1]<lastEye[1]+4,'camera travels down the course with the wheel');
   if(i%60===0)turns.push(camera.follow.angle);
   lastEye=worldEye;prior=camera.follow;
  }
  assert.ok(Math.max(...turns)-Math.min(...turns)>.8,'camera rotates with the actual course');
 }
});

test('Saw Run has perpendicular track rails and a rigid blade on fast curves',()=>{
 const run=makeDrill('saw',()=>.41,sawRunVersion);
 Object.assign(run,{dist:5840,x:120,time:90,v:180});
 const camera=sawRunCamera(run,1000,550),frame=camera.road(run.dist+230);
 const left=sawRoadPoint(frame,-frame.edge,0,0),right=sawRoadPoint(frame,frame.edge,0,0);
 const back=sawRoadPoint(frame,0,30,0),front=sawRoadPoint(frame,0,-30,0);
 const span=right.map((n,i)=>n-left[i]),direction=front.map((n,i)=>n-back[i]);
 assert.ok(Math.abs(Math.hypot(...span)-2*frame.edge)<1e-9);
 assert.ok(Math.abs(span.reduce((n,value,i)=>n+value*direction[i],0))<1e-8);
 const portrait=Symbol(),hub=sawRoadPoint(camera.player,run.x,0,sawRadius);
 let bladeFaces=0,portraits=0;
 const mesh={surface(points,color){
  assert.ok(points.flat().every(Number.isFinite));
  if(color==='#728795'){
   bladeFaces++;
   assert.ok(points.every(p=>Math.hypot(...p.map((n,i)=>n-hub[i]))<=sawRadius+.001));
  }
 },beam(){},picture(texture,points){
  if(texture!==portrait)return;
  portraits++;
  assert.ok(points.every(p=>Math.hypot(...p.map((n,i)=>n-hub[i]))<15));
  const width=Math.hypot(...points[1].map((n,i)=>n-points[0][i]));
  const height=Math.hypot(...points[3].map((n,i)=>n-points[0][i]));
  assert.ok(Math.abs(width-17)<1e-9&&Math.abs(height-17)<1e-9);
 }};
 paintSawRun(mesh,run,run,drillPace('saw',run.time,run.version),camera,{portrait},{reduced:false});
 assert.ok(bladeFaces>50);
 assert.equal(portraits,2);
});

test('Saw Run speeds up and narrows its switchbacks',()=>{
 const run=makeDrill('saw',()=>.32,sawRunVersion),pace=drillPace('saw',0,run.version);
 const fast=drillPace('saw',90,run.version);assert.ok(fast.speed>pace.speed&&fast.interval<pace.interval);
 const gate=sawRunGate({...run,serial:6},300,pace.speed);
 assert.deepEqual(gate.rows.map(r=>r.type),['switchback','switchback']);
 const gap=distance=>{const [l,r]=sawRunBarriers(run,{...gate.rows[0],distance},0);return r.left-l.right;};
 assert.ok(gap(40000)<gap(300)&&gap(40000)>36);
 const old=makeDrill('saw',()=>.32,3);assert.equal(old.trackSeed,run.trackSeed);
 assert.ok(sawRunRoad(40000,run.trackSeed,3).edge>sawRunRoad(40000,run.trackSeed,4).edge);
});

test('Town Visits above two stars stay locked even with a legacy resident slot',()=>{
 const home={id:'home',level:4};
 const wallet={kingdom:{houses:[home],stayingVisitorSlots:[6,7,9,16]}};
 const assign=slot=>assignHouseResident(wallet,{houseId:home.id,resident:'visitor:'+slot},0);
 for(const slot of [7,9,16])assert.throws(()=>assign(slot),/resident staying/);
 assert.equal(home.resident,undefined);
 assert.equal(assign(6).resident,'visitor:6');
});

test('arena impact lines land on the actual secondary targets after contact',()=>{
 const points=[],ctx={save(){},restore(){},translate(){},rotate(){},beginPath(){},stroke(){},ellipse(){},moveTo(){},
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points.push([x,y]);}};
 const trace={b:{x:25,y:37},at:.6,size:45,large:true,angle:.2,art:'bullet',targets:[{x:135,y:81}]};
 paintArenaImpactLines(ctx,trace,.54);assert.ok(!points.some(([x,y])=>x===110&&y===44));
 paintArenaImpactLines(ctx,trace,.91);assert.ok(points.some(([x,y])=>x===110&&y===44));
});
