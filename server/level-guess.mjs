import {rivalId,replyToQuestion,rivalMove,learn} from './guess-rival.mjs';
import cards from './guess-levels.json' with {type:'json'};
import {difficulties} from '../web/drop-access.js';
import {reject} from './game-http.mjs';
const rand=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
export const live=r=>r.players.filter(p=>!p.out);
const durations={vote:35,choose:50,ask:40,reply:25};
function phase(r,key,now){
 r.phase=key;r.turn=crypto.randomUUID();r.deadline=now+durations[key]*1000;
}
export function startGuess(r,now){
 r.ballots={};r.secrets={};r.clues=[];r.played=0;r.history=[];
 phase(r,'vote',now);
}
function board(r,now){
 // Median endpoints. Round a split vote outwards.
 const votes=live(r).map(p=>r.ballots[p.id]).filter(Boolean);
 if(!votes.length)votes.push([1,10]);
 const median=i=>votes.map(v=>v[i]).sort((a,b)=>a-b)[i?Math.floor(votes.length/2):Math.floor((votes.length-1)/2)];
 const low=median(0),high=median(1);
 r.range=[low,high];r.cards=[];
 const pools=difficulties.slice(low,high+1).map(d=>cards.filter(c=>c.difficulty===d));
 while(r.cards.length<16&&pools.some(p=>p.length)){
  for(const pool of pools){
   if(!pool.length||r.cards.length===16)continue;
   const [card]=pool.splice(rand(pool.length),1);
   if(!r.cards.some(c=>c.name.toLowerCase()===card.name.toLowerCase()))r.cards.push(card);
  }
 }
 r.cards.sort((a,b)=>difficulties.indexOf(a.difficulty)-difficulties.indexOf(b.difficulty)||a.name.localeCompare(b.name));
 if(r.ai){
  r.secrets[rivalId]=r.cards[rand(r.cards.length)].id;
  r.memory={asked:[],excluded:[]};
 }
 phase(r,'choose',now);
}
function first(r,now){
 for(const p of live(r))r.secrets[p.id]??=r.cards[rand(r.cards.length)].id;
 r.actor=r.ai?r.host:live(r)[rand(live(r).length)].id;
 phase(r,'ask',now);
}
function rotate(r,now){
 r.played++;r.pending=null;
 if(r.played>=r.players.length*6)return {reason:'Six rounds complete. No correct guess.'};
 const i=r.players.findIndex(p=>p.id===r.actor);
 for(let k=1;k<=r.players.length;k++){
  const next=r.players[(i+k)%r.players.length];
  if(!next.out){r.actor=next.id;break}
 }
 if(r.ai&&r.actor===rivalId){
  const move=rivalMove(r.cards,r.memory,r.ai);
  if(move.question){
   r.pending={from:rivalId,to:r.host,text:move.question};phase(r,'reply',now);return;
  }
  return guessMove(r,r.players[1],{action:'guess',to:r.host,cardId:move.id},now);
 }
 phase(r,'ask',now);
}
function finishReply(r,answer,now){
 if(r.ai&&r.pending.from===rivalId)learn(r.cards,r.memory,answer);
 r.clues.push({...r.pending,answer});
 return rotate(r,now);
}
export function guessTimeout(r,now){
 switch(r.phase){
  case 'vote':return board(r,now);
  case 'choose':return first(r,now);
  case 'ask':return rotate(r,now);
  case 'reply':return finishReply(r,'Time up',now);
  default:throw Error('Unknown guessing phase');
 }
}
export function guessExit(r,id,now){
 if(r.phase==='vote'&&live(r).every(p=>r.ballots[p.id]))return board(r,now);
 if(r.phase==='choose'&&live(r).every(p=>r.secrets[p.id]))return first(r,now);
 if(r.phase==='reply'&&r.pending.to===id){
  r.pending=null;phase(r,'ask',now);return;
 }
 if(r.actor===id)return rotate(r,now);
}
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function validateQuestion(r,raw){
 if(typeof raw!=='string'||raw.length>150)reject('Ask a question in 150 characters or fewer.');
 const text=raw.replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();
 const compact=normalize(text);
 if(compact.length<3)reject('Type a question first.');
 // Check all cards so an error cannot reveal the hidden answer.
 if(r.cards.some(card=>compact.includes(normalize(card.name))))reject('Keep level names out of questions. Use Guess to pick a card.',422);
 if(/https?:|www\.|discord\.gg|@\w|[<>]/i.test(text))reject('Keep questions about the card. Links, mentions and markup are disabled.');
 return text;
}
export function guessMove(r,p,cmd,now){
 const {action,cardId,to}=cmd;
 if(r.phase==='vote'&&action==='vote'){
  const {low,high}=cmd;
  if(r.ballots[p.id])reject('Your vote is already in.',409);
  if(!Number.isInteger(low)||!Number.isInteger(high)||low<1||high>10||low>high)reject('Choose a range from Easy to Extreme Demon.');
  if(r.ai)r.ballots[rivalId]=[low,high];
  r.ballots[p.id]=[low,high];
  if(live(r).every(p=>r.ballots[p.id]))board(r,now);
  return;
 }
 if(r.phase==='choose'&&action==='choose'){
  if(r.secrets[p.id])reject('Your level is already locked.',409);
  if(!r.cards.some(c=>c.id===cardId))reject('Choose a level on this board.');
  r.secrets[p.id]=cardId;
  if(live(r).every(p=>r.secrets[p.id]))first(r,now);
  return;
 }
 if(r.phase==='reply'&&action==='reply'){
  if(r.pending.to!==p.id)reject('Only the chosen player can answer.',403);
  if(!['Yes','No','Maybe'].includes(cmd.reply))reject('Pick Yes, No or Maybe.');
  return finishReply(r,cmd.reply,now);
 }
 if(r.phase!=='ask'||p.id!==r.actor)reject('Wait for your turn.',409);
 if(!live(r).some(op=>op.id===to&&op!==p))reject('Select another active player.');
 if(action==='ask'){
  r.pending={from:p.id,to,text:validateQuestion(r,cmd.text)};
  if(r.ai&&to===rivalId)return finishReply(r,replyToQuestion(r.cards.find(c=>c.id===r.secrets[rivalId]),r.pending.text),now);
  phase(r,'reply',now);return;
 }
 if(action==='guess'){
  const card=r.cards.find(c=>c.id===cardId);
  if(!card)reject('Choose a card from the board.');
  const correct=r.secrets[to]===cardId;
  r.clues.push({from:p.id,to,text:'Guessed '+card.name,answer:correct?'Correct':'Incorrect'});
  if(correct)return {winner:p.id,reason:'Correct level!'};
  return rotate(r,now);
 }
 reject('Choose Ask or Guess.');
}
export function guessView(r,id){
 const round=Math.floor((r.played||0)/r.players.length)+1;
 const hints=Object.fromEntries(live(r).map(p=>{
  const card=r.cards?.find(c=>c.id===r.secrets[p.id]);
  return [p.id,!card||round<3?'':round<4?card.difficulty:round<5?card.difficulty+' · '+card.name.trim().length+' characters':
   'By '+card.creator+' · Starts with '+card.name[0]];
 }));
 return {range:r.range,cards:r.cards,actor:r.actor,round:Math.min(6,round),pending:r.pending,clues:r.clues,hints,
  voted:live(r).filter(p=>r.ballots?.[p.id]).map(p=>p.id),chosen:live(r).filter(p=>r.secrets?.[p.id]).map(p=>p.id),mine:r.secrets?.[id],
  ...(r.phase==='finished'?{revealed:r.secrets||{}}:{})};
}
