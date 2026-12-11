import {cardLevelCap} from './card-growth.js';
import {trainingCapacity} from './card-skills.js';
import {copyDifficultyBoard,difficultyDropMs,difficultyMergeVersion,difficultyTickMs,difficultyWidth,extremeDifficultyLevel,extremeFace,highestDropFace,illDifficultyLevel,illFace,newDifficultyBoard,repairDifficultyBoard,spawnDifficultyFace,stepDifficultyBoard} from './level-difficulty-physics.js';

export function openDifficultyRun(wallet,card,now){
 return wallet.difficultyRun??={
  token:crypto.randomUUID(),version:difficultyMergeVersion,seq:0,readyAt:0,simulatedAt:now,cardId:card.id,name:card.row[1],
  levelCap:cardLevelCap(card.row[6]),masteryCap:trainingCapacity(card.row),
  board:newDifficultyBoard(),queue:[0,0,1],bag:[],history:[],undone:false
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
  run.simulatedAt=now;
  run.version=difficultyMergeVersion;
  run.seq++;
 }
 if(card){run.levelCap=cardLevelCap(card.row[6]);run.masteryCap=trainingCapacity(card.row);}
}

export function difficultyRunView(run,wallet,now,merges=[]){
 const ill=run.illAt!==undefined,goal=ill?illDifficultyLevel:extremeDifficultyLevel;
 return {
  token:run.token,seq:run.seq,cardId:run.cardId,name:run.name,board:run.board,merges,tier:run.queue[0],
  waitMs:Math.max(0,run.readyAt-now),
  next:run.queue.slice(1,3),seen:wallet.difficultySeen??1,best:wallet.difficultyBest??0,
  undone:run.undone,canUndo:!run.undone&&run.history.length===2,extreme:run.extremeAt!==undefined,ill,
  level:Math.min(goal,run.levelCap),mastery:Math.min(goal,run.masteryCap)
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
 const tier=run.queue.shift();
 if(!run.undone){
  run.history.push({board:copyDifficultyBoard(run.board),tier});
  if(run.history.length>2)run.history.shift();
 }
 spawnDifficultyFace(run.board,tier,x);
 if(run.queue.length<3)run.queue.push(drawFace(run,randomBelow));
 run.readyAt=now+difficultyDropMs;
 run.simulatedAt=now;
 run.seq++;
 wallet.difficultySeen=(wallet.difficultySeen??1)|run.board.seen;
 return difficultyRunView(run,wallet,now,advanced.merges);
}

export function undoDifficultyFaces(wallet,run,now){
 if(run.undone||run.history.length!==2)throw Error('You can undo the last two drops once per run.');
 advanceDifficultyRun(wallet,run,now);
 run.board=run.history[0].board;
 run.queue.unshift(...run.history.map(entry=>entry.tier));
 run.history=[];
 run.undone=true;
 run.simulatedAt=now;run.readyAt=now;
 run.seq++;
 return difficultyRunView(run,wallet,now);
}
