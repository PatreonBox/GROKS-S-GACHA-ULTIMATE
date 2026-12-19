import {seededRandom} from './game-replay.js';
import {createMinefield,flagMinefieldCell,revealMinefieldCell} from './puzzle-minesweeper.js';
import {nonogramCategories,nonogramPuzzle,nonogramPuzzleCount} from './puzzle-nonogram-data.js';
import {arcadeKeysLeft,creditArcadeKeys,puzzlePayout} from './arcade-keys.js';

export function beginPuzzle({w,args:{game,difficulty,category},now}){
 if(!['minesweeper','nonogram'].includes(game)||!Object.hasOwn(puzzlePayout,difficulty)||typeof difficulty!=='string')
  throw Error('Choose a puzzle and difficulty.');
 const random=crypto.getRandomValues(new Uint32Array(2));
 const run={game,token:crypto.randomUUID(),difficulty};
 if(game==='minesweeper'){run.seed=random[0];run.openedAt=now}
 else{
  if(category&&(!Object.hasOwn(nonogramCategories,category)||typeof category!=='string'))throw Error('Choose an art collection.');
  const categories=Object.keys(nonogramCategories);
  run.category=category||categories[random[0]%categories.length];
  run.index=random[1]%nonogramPuzzleCount(run.category);
  const last=w.puzzleLast;
  if(last?.category===run.category&&last.index===run.index&&last.difficulty===difficulty)run.index=(run.index+1)%nonogramPuzzleCount(run.category);
  w.puzzleLast={difficulty,category:run.category,index:run.index};
 }
 w.puzzleRun=run;
 return {...run,keysRemaining:arcadeKeysLeft(w,game,now)};
}

function wonMines(run,moves){
 if(!Array.isArray(moves)||moves.length>8192)return false;
 const random=seededRandom(run.seed),board=createMinefield(run.difficulty);
 for(const move of moves){
  if(!Number.isSafeInteger(move)||move<0||move>=board.tiles.length*2||board.phase==='lost'||board.phase==='won')return false;
  const cell=Math.floor(move/2);
  if(move%2)flagMinefieldCell(board,cell);
  else revealMinefieldCell(board,cell,random);
 }
 return board.phase==='won';
}

export function finishPuzzle({w,args:{token,answer},now}){
 const run=w.puzzleRun;
 if(!run||token!==run.token)throw Error('This puzzle has ended. Start a new board.');
 const {game,difficulty,category,index}=run;
 const won=game==='minesweeper'?wonMines(run,answer):answer===nonogramPuzzle(difficulty,category,index).solution.join('');
 if(!won)throw Error('The puzzle is not complete.');
 // Only replay-verified boards with a server-issued start time qualify.
 const clearMs=game==='minesweeper'&&Number.isSafeInteger(run.openedAt)?now-run.openedAt:0;
 if(game==='minesweeper'){
  w.minefieldWinsAt=now;
  if(clearMs>0&&(!w.minefieldBestMs||clearMs<w.minefieldBestMs)){
   w.minefieldBestMs=clearMs;w.minefieldBestAt=now;
  }
 }
 delete w.puzzleRun;
 w.arcadeWins??={};w.arcadeWins[game]=(w.arcadeWins[game]||0)+1;
 const demonKeys=creditArcadeKeys(w,game,puzzlePayout[difficulty],now);
 return {demonKeys,...(clearMs>0?{clearMs}:{}),keysRemaining:arcadeKeysLeft(w,game,now)};
}
