import {cardLevelCap} from './card-growth.js';
import {trainingCapacity} from './card-skills.js';
import {difficultyDropMs,difficultyMergeVersion,difficultyWidth,extremeFace,newDifficultyBoard,simulateDifficultyDrop} from './level-difficulty-physics.js';

export const difficultyGoalLevel=80;

export function openDifficultyRun(wallet,card){
 return wallet.difficultyRun??={
  token:crypto.randomUUID(),version:difficultyMergeVersion,seq:0,readyAt:0,cardId:card.id,name:card.row[1],
  level:Math.min(difficultyGoalLevel,cardLevelCap(card.row[6])),
  mastery:Math.min(difficultyGoalLevel,trainingCapacity(card.row)),
  board:newDifficultyBoard(),queue:[0,0,1],bag:[],history:[],undone:false
 };
}

export function difficultyRunView(run,wallet){
 return {
  token:run.token,seq:run.seq,cardId:run.cardId,name:run.name,board:run.board,tier:run.queue[0],
  next:run.queue.slice(1,3),seen:wallet.difficultySeen??1,best:wallet.difficultyBest??0,
  undone:run.undone,canUndo:!run.undone&&run.history.length===2,extreme:run.extremeAt!==undefined,
  level:run.level,mastery:run.mastery
 };
}

export function verifyDifficultyRun(wallet,token,seq){
 const run=wallet.difficultyRun;
 if(!run||run.token!==token||run.seq!==seq||run.version!==difficultyMergeVersion)
  throw Error('This board has changed. Reload the saved run.');
 return run;
}

function drawFace(run,randomBelow){
 if(!run.bag.length){
  // Stronger faces enter the drop pool as the player builds the stack.
  const top=Math.min(6,Math.max(2,run.board.highest-1));
  const pair=Array.from({length:top+1},(_,tier)=>[tier,tier]).flat();
  run.bag=pair;
 }
 return run.bag.splice(randomBelow(run.bag.length),1)[0];
}

export function placeDifficultyFace(wallet,run,x,now,randomBelow){
 if(!Number.isSafeInteger(x)||x<0||x>difficultyWidth)throw Error('Choose a position inside the playfield.');
 if(run.board.overflow)throw Error('The stack is full. Undo or finish the run.');
 if(now<run.readyAt)throw Error('Wait for the face to settle.');
 const tier=run.queue.shift();
 if(!run.undone){
  run.history.push({board:run.board,tier});
  if(run.history.length>2)run.history.shift();
 }
 run.board=simulateDifficultyDrop(run.board,tier,x).board;
 if(run.queue.length<3)run.queue.push(drawFace(run,randomBelow));
 run.readyAt=now+difficultyDropMs;
 run.seq++;
 wallet.difficultySeen=(wallet.difficultySeen??1)|run.board.seen;
 if(run.board.highest===extremeFace)run.extremeAt??=run.board.score;
 return difficultyRunView(run,wallet);
}

export function undoDifficultyFaces(wallet,run){
 if(run.undone||run.history.length!==2)throw Error('You can undo the last two drops once per run.');
 run.board=run.history[0].board;
 run.queue.unshift(...run.history.map(entry=>entry.tier));
 run.history=[];
 run.undone=true;
 run.seq++;
 return difficultyRunView(run,wallet);
}
