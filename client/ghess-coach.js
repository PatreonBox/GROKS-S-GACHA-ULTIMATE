import {stockfish,reviewRecord,evaluate as analyze} from './game-analysis.js';
export {reviewRecord};
const connect=(signal,deep)=>stockfish(signal,deep,{source:'/ghess/play/analysis/stockfish-18-lite-single.js'});
export const evaluate=(record,signal,paint,engine=connect)=>analyze(record,signal,paint,engine);
export const practiceRecord=game=>reviewRecord({...game,end:game.end||{reason:'Practice'}});
export function practiceEngine(signal){
 const engine=connect(signal,false);
 let ready;
 return {ready:()=>ready??=engine.ready(),search:engine.search,close(){},dispose:engine.close};
}

