import {hammerMaxTier} from './training-upgrades.js';
import {cardLevelCap,trainingLevelCap} from './card-growth.js';
import {trainingCapacity} from './card-skills.js';
import {copyDifficultyBoard,difficultyDropMs,difficultyMergeVersion,difficultyTickMs,difficultyWidth,extremeDifficultyLevel,extremeFace,highestDropFace,illDifficultyLevel,illFace,newDifficultyBoard,repairDifficultyBoard,spawnDifficultyFace,stepDifficultyBoard} from './level-difficulty-physics.js';

export function openDifficultyRun(wallet,card,now){
 return wallet.difficultyRun??={
  token:crypto.randomUUID(),version:difficultyMergeVersion,seq:0,readyAt:0,simulatedAt:now,cardId:card.id,name:card.row[1],
  levelCap:cardLevelCap(card.row[6]),masteryCap:trainingCapacity(card.row),
  board:newDifficultyBoard(),queue:[0,0,1],bag:[],history:[],
  undos:1+(wallet.trainingShop?.undo||0),hammers:wallet.trainingShop?.hammer||0,
  bigger:wallet.trainingShop?.bigger||0,boostLeft:0
 };
}

export function updateDifficultyRun(run,card,now){
 if(run.version===1){
  run.queue=run.queue.map(tier=>Math.min(tier,highestDropFace));
  run.bag=run.bag.filter(tier=>tier<=highestDropFace);
  for(const remembered of run.history)remembered.tier=Math.min(remembered.tier,highestDropFace);
  run.levelCap=run.level;
  run.masteryCap=run.mastery;
  delete run.level;delete run.mastery;
 }
 if(run.version<difficultyMergeVersion){
  if(run.version<4){
   const migrate=board=>repairDifficultyBoard({...board,sleeping:!board.pieces.length});
   run.board=migrate(run.board);
   for(const snapshot of run.history)snapshot.board=migrate(snapshot.board);
  }
  if(run.version<6){
   run.undos=run.undone?0:1;
   run.hammers=run.bigger=run.boostLeft=0;
   delete run.undone;
   run.seq++;
  }else{
   // Version 6 already has tools and rewind history. Invalidate old clients
   // without consuming a move, unlocking an early finish or resetting charges.
   run.token=crypto.randomUUID();
  }
  run.simulatedAt=now;
  run.version=difficultyMergeVersion;
 }
 if(card){run.levelCap=cardLevelCap(card.row[6]);run.masteryCap=trainingCapacity(card.row);}
}

const queuedTier=(run,index)=>run.queue[index]+Number(index<run.boostLeft);
export function difficultyRunView(run,wallet,now,merges=[]){
 const ill=run.illAt!==undefined,goal=ill?illDifficultyLevel:extremeDifficultyLevel;
 return {
  token:run.token,seq:run.seq,cardId:run.cardId,name:run.name,board:run.board,merges,tier:queuedTier(run,0),
  waitMs:Math.max(0,run.readyAt-now),
  next:[queuedTier(run,1),queuedTier(run,2)],seen:wallet.difficultySeen??1,best:wallet.difficultyBest??0,
  undos:run.undos,undone:!run.undos,canUndo:run.undos>0&&run.history.length>=2,
  hammers:run.hammers,bigger:run.bigger,boostLeft:run.boostLeft,extreme:run.extremeAt!==undefined,ill,
  level:Math.min(goal,run.levelCap,trainingLevelCap),mastery:Math.min(goal,run.masteryCap)
 };
}

export function verifyDifficultyRun(wallet,token,seq){
 const run=wallet.difficultyRun;
 if(!run||run.token!==token||run.seq!==seq||run.version!==difficultyMergeVersion)
  throw Error('This board has changed. Reload the saved run.');
 return run;
}

export function advanceDifficultyRun(wallet,run,now){
 const elapsed=Math.floor((now-(run.simulatedAt??now))/difficultyTickMs);
 const steps=Math.min(1200,Math.max(0,elapsed));
 const merges=[];
 stepDifficultyBoard(run.board,steps,event=>merges.push(event));
 run.simulatedAt=run.board.sleeping||elapsed>steps?now:(run.simulatedAt??now)+steps*difficultyTickMs;
 wallet.difficultySeen=(wallet.difficultySeen??1)|run.board.seen;
 if(run.board.highest>=extremeFace)run.extremeAt??=run.board.score;
 if(run.board.highest===illFace)run.illAt??=run.board.score;
 return difficultyRunView(run,wallet,now,merges);
}

function drawFace(run,randomBelow){
 if(!run.bag.length){
  // Stronger faces enter the drop pool as the player builds the stack.
  const top=Math.min(highestDropFace,Math.max(2,run.board.highest-1));
  const pair=Array.from({length:top+1},(_,tier)=>[tier,tier]).flat();
  run.bag=pair;
 }
 return run.bag.splice(randomBelow(run.bag.length),1)[0];
}

export function placeDifficultyFace(wallet,run,x,now,randomBelow){
 if(!Number.isSafeInteger(x)||x<0||x>difficultyWidth)throw Error('Choose a position inside the playfield.');
 if(now<run.readyAt)throw Error('Wait for the next drop.');
 const advanced=advanceDifficultyRun(wallet,run,now);
 if(run.board.overflow)return advanced;
 const tier=queuedTier(run,0),base=run.queue.shift();
 if(run.undos){
  run.history.push({board:copyDifficultyBoard(run.board),tier:base,boostLeft:run.boostLeft});
  if(run.history.length>run.undos*2)run.history.shift();
 }
 if(run.boostLeft>0)run.boostLeft--;
 spawnDifficultyFace(run.board,tier,x);
 if(run.queue.length<3)run.queue.push(drawFace(run,randomBelow));
 run.readyAt=now+difficultyDropMs;
 run.simulatedAt=now;
 run.seq++;
 wallet.difficultySeen=(wallet.difficultySeen??1)|run.board.seen;
 return difficultyRunView(run,wallet,now,advanced.merges);
}

export function undoDifficultyFaces(wallet,run,now){
 if(!run.undos||run.history.length<2)throw Error('You need a charge and two more drops.');
 advanceDifficultyRun(wallet,run,now);
 const last=run.history.splice(-2);
 run.board=last[0].board;
 run.boostLeft=last[0].boostLeft||0;
 run.queue.unshift(...last.map(entry=>entry.tier));
 run.undos--;
 run.simulatedAt=now;run.readyAt=now;
 run.seq++;
 return difficultyRunView(run,wallet,now);
}

export function useDifficultyTool(wallet,run,{tool,pieceId},now){
 const advanced=advanceDifficultyRun(wallet,run,now);
 if(run.board.overflow)return advanced;
 if(tool==='hammer'){
  if(!run.hammers)throw Error('No hammer charges left.');
  const i=run.board.pieces.findIndex(p=>p.id===pieceId);
  // A moving target can merge in transit. A miss never spends a charge.
  if(i<0)return {...advanced,missed:true};
  if(run.board.pieces[i].tier>hammerMaxTier)throw Error('Hammer works through Hard Demon.');
  run.board.pieces.splice(i,1);
  run.board.sleeping=false;run.board.quiet=0;
  run.hammers--;
 }else if(tool==='bigger'){
  if(!run.bigger||run.boostLeft)throw Error('No size boost available.');
  run.bigger--;run.boostLeft=10;
 }else throw Error('Choose an available power-up.');
 // Undo only rewinds drops made since the last tool, never a paid action.
 run.history=[];run.seq++;run.simulatedAt=now;
 return difficultyRunView(run,wallet,now,advanced.merges);
}
