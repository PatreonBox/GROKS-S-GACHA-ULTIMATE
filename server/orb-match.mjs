import {orbMaxHp,canRecover,mixMs,passMs,windupMs} from '../web/orb-timing.js';
import {reject} from './game-http.mjs';
import {cubeCatalog,cubeWithColors} from '../web/cube-catalog.js';

// Rejection sampling avoids modulo bias at every Fisher–Yates step.
function random(n){
 const limit=2**32-2**32%n,draw=new Uint32Array(1);
 do{crypto.getRandomValues(draw)}while(draw[0]>=limit);
 return draw[0]%n;
}
const alive=p=>!p.out&&p.hp>0;
const active=r=>r.players.filter(alive);
const nextId=()=>crypto.randomUUID();
const colors=['red','yellow'];
export function shuffle(list,pick=random){
 for(let i=list.length-1;i>0;i--){
  const j=pick(i+1);
  [list[i],list[j]]=[list[j],list[i]];
 }
 return list;
}
function log(r,action,actor,props={}){
 const o=r.core;
 o.log.push({seq:++o.seq,action,actor,...props});
 if(o.log.length>8)o.log.shift();
}
function arm(r,now,budget=35000){
 const o=r.core,p=r.players[o.seat];
 r.turn=nextId();
 r.deadline=Math.max(now,o.readyAt||0)+(p.bot?2400:budget);
}
export function rivalCube(players){
 const choices=cubeCatalog.filter(c=>players.every(p=>p.cube?.kit!==c.kit));
 const tones=['#a77dff','#ff427f','#20ddff','#ffad24','#7cf94c','#ef4bff','#00ffd0'];
 const primary=tones[random(tones.length)];
 return cubeWithColors(choices[random(choices.length)],{primary,secondary:random(2)?'#ffffff':'#22203c',glow:primary,glowEnabled:true});
}
export function dealItems(previous,phase,pool,pick=random){
 const slots=Array.from({length:8},(_,i)=>previous[i]??null);
 for(let draw=0;draw<2*(phase-1);draw++){
  const i=slots.indexOf(null);
  if(i===-1)break;
  slots[i]=pool[pick(pool.length)];
 }
 return slots;
}
function refill(r,now){
 const o=r.core;
 o.cycle++;
 o.readyAt=Math.max(now,o.readyAt||0)+mixMs;
 o.shuffling=true;
 const phase=Math.min(3,o.cycle);
 // The final circuit builds pressure until one cube remains.
 const red=o.cycle>5?6:phase+Math.ceil(active(r).length/2);
 const yellow=o.cycle>5?0:Math.max(1,4-phase);
 o.bag=shuffle([...Array(red).fill('red'),...Array(yellow).fill('yellow')]);
 for(const p of active(r)){
  const pool=['scan','amp','drink',...(r.solo&&!p.bot?['cuffs']:[]),...(phase<3?['heal']:[])];
  p.items=dealItems(p.items,phase,pool);

 }
}
function next(r,now){
 const o=r.core;
 // A private scan, a refill or a blank on self keeps the same turn.
 // Passing ends it even if a cuff skips the only opponent.
 o.usedCuffs=false;o.usedAmp=false;
 for(let i=0;i<r.players.length*2;i++){
  o.seat=(o.seat+1)%r.players.length;
  const p=r.players[o.seat];
  if(!alive(p))continue;
  if(p.bound){p.bound=false;log(r,'skip',p.id);continue}
  arm(r,now);return;
 }
}
export function addRivals(r,count=1){
 if(!Number.isInteger(count)||count<1||count>3)reject('Choose one to three AI cubes.');
 for(let i=0;i<count;i++)r.players.push({id:'cpu-'+i,bot:true,name:['Volt','Pixel','Echo'][i],style:i+1,
  cube:rivalCube(r.players),ready:true,ft:0,leaves:0});
}
export function startOrbs(r,now){
 if(r.players.length<2||r.players.length>4)reject('Orb Roulette needs two to four cubes.');
 r.phase='pulse';r.core={cycle:0,seq:0,seat:r.solo?0:random(r.players.length),log:[],amp:false};
 for(const p of r.players){p.hp=orbMaxHp;p.bound=false;p.items=[]}
 refill(r,now);arm(r,now);
}
function finish(r){
 const left=active(r);
 if(left.length===1)return {winner:left[0].id,reason:'Last cube glowing!'};
}
export function offlineOrb(r,p,now){
 const result=finish(r),o=r.core;
 if(result||o.pending?.actor===p.id||o.pending?.target===p.id){
  delete o.pending;
  if(!result&&r.players[o.seat]!==p)arm(r,now,o.budget);
  delete o.budget;
 }
 if(!result&&r.players[o.seat]===p){o.amp=false;next(r,now)}
 return result;
}
export function orbMove(r,p,cmd,now){
 const o=r.core;
 if(r.phase!=='pulse'||!alive(p)||p!==r.players[o.seat])reject('Wait for your turn.',403);
 if(o.pending)reject('Wait for the orb to resolve.',409);
 if(now<o.readyAt)reject('Wait for the orb to finish passing or shuffling.',409);
 const target=r.players.find(t=>t.id===cmd.target&&alive(t));
 const slot=cmd.slot;
 let action=cmd.action;
 if(action==='use'){
  if(!Number.isInteger(slot)||slot<0||slot>7||!p.items[slot])reject('Choose an unused item.');
  action=p.items[slot];
  if(action==='scan'&&p.scan)reject('You have already scanned this orb.');
  if(action==='amp'&&(o.amp||o.usedAmp))reject('Amplify is limited to once per turn.');
  if(action==='cuffs'){
   if(o.usedCuffs)reject('Cuffs are limited to once per turn.');
   if(!r.solo||!target?.bot||target.bound)reject('Choose an unbound AI cube.');
  }
  if(action==='heal'&&!canRecover(p.hp,o.cycle))reject('Recovery works at 2–4 HP before round 3.');
 }else if(action!=='pulse'||!target)reject('Pick yourself or a glowing cube.');
 const aim=action==='pulse'||action==='cuffs'?target:p;
 const duration=windupMs(action,p,aim,o.amp,o.bag.length);
 if(!Number.isFinite(duration))reject('Unknown item.');
 // Reserve the turn, but leave the bag, scans, health and winnings untouched.
 // The existing room deadline wakes every player at impact, even after a reload.
 o.shuffling=false;
 o.budget=Math.max(6500,r.deadline-now);
 o.pending={action,actor:p.id,startedAt:now,endsAt:now+duration};
 if(action==='pulse'||action==='cuffs')o.pending.target=aim.id;
 if(action!=='pulse')o.pending.slot=slot;
 r.turn=nextId();r.deadline=o.pending.endsAt;
}
function resolveOrb(r,now){
 const o=r.core,{action,actor,slot,target:id,endsAt}=o.pending;
 if(now<endsAt)return;
 const p=r.players[o.seat],target=r.players.find(t=>t.id===id),budget=o.budget;
 delete o.pending;delete o.budget;
 const pulse=o.bag[0];
 const reveal=()=>{
  o.bag.shift();
  for(const player of r.players)delete player.scan;
 };
 if(action!=='pulse'){
  const detail={slot};
  if(action==='scan')p.scan=pulse;
  if(action==='amp'){o.usedAmp=true;o.amp=true}
  if(action==='drink'){detail.color=pulse;detail.burp=random(10)===0;reveal()}
  if(action==='cuffs'){o.usedCuffs=true;target.bound=true;detail.target=target.id}
  if(action==='heal')p.hp++;
  p.items[slot]=null;
  log(r,action,actor,detail);
  o.readyAt=now+(!o.bag.length?passMs:action==='drink'?800:550);
  if(!o.bag.length)refill(r,now);
  arm(r,now,budget);return;
 }
 const damage=pulse==='red'?(o.amp?2:1):0;
 target.hp=Math.max(0,target.hp-damage);
 log(r,'pulse',p.id,{target:target.id,color:pulse,damage,amp:o.amp});
 reveal();o.amp=false;
 o.readyAt=now+passMs;
 const result=finish(r);
 if(result)return result;
 if(!o.bag.length)refill(r,now);
 if(target===p&&!damage)arm(r,now);else next(r,now);
}
export function orbTimeout(r,now){
 if(r.core.pending)return resolveOrb(r,now);
 const o=r.core,p=r.players[o.seat];
 // AI sees only public totals and the result of its own scan.
 const count=o.bag.filter(c=>c==='red').length;
 const known=p.scan||(count===0?'yellow':count===o.bag.length?'red':null);
 const rival=active(r).filter(q=>q!==p).sort((a,b)=>a.hp-b.hp)[0];
 if(!rival)return finish(r);
 if(p.bot){
  const tool=canRecover(p.hp,o.cycle)&&p.items.includes('heal')?'heal':
   !known&&p.items.includes('scan')?'scan':
   known==='red'&&!o.amp&&!o.usedAmp&&p.items.includes('amp')?'amp':null;
  if(tool)return orbMove(r,p,{action:'use',slot:p.items.indexOf(tool)},now);
 }
 return orbMove(r,p,{action:'pulse',target:known==='yellow'?p.id:rival.id},now);
}
export function orbView(r,id,spectator){
 const o=r.core;
 if(!o)return;
 const own=spectator?null:r.players.find(p=>p.id===id);
 return {actor:r.players[o.seat].id,round:Math.min(3,o.cycle),cycle:o.cycle,readyAt:o.readyAt,shuffling:o.shuffling,pending:r.phase==='pulse'?o.pending:undefined,amp:o.amp,usedCuffs:!!o.usedCuffs,usedAmp:!!o.usedAmp,
  counts:colors.map(color=>o.bag.filter(c=>c===color).length),seq:o.seq,log:o.log,
  items:own?.items,scan:own?.scan};
}
