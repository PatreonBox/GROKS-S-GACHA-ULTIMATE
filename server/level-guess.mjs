import {replyToQuestion} from './guess-rival.mjs';
import cards from './guess-levels.json' with {type:'json'};
import {difficulties} from '../web/drop-access.js';
import {reject} from './game-http.mjs';

export const live=r=>r.players.filter(p=>!p.out);
const byId=new Map(cards.map(c=>[c.id,c]));
const pools=difficulties.map(d=>cards.filter(c=>c.difficulty===d).map(c=>c.id));
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function mixedBoard(){
 const titles=new Set();
 return pools.flatMap(pool=>{
  const left=pool.filter(id=>!titles.has(normalize(byId.get(id).name)));
  return Array.from({length:16},()=>{
   const id=left.splice(random(left.length),1)[0];
   titles.add(normalize(byId.get(id).name));
   return id;
  });
 });
}
export function configureGuess(r,{rounds=10,tier=-1,hostRole='haver'}){
 if(!Number.isInteger(rounds)||rounds<5||rounds>15)reject('Choose 5 to 15 questions.');
 if(!Number.isInteger(tier)||tier< -1||tier>=pools.length)reject('Choose a valid difficulty.');
 if(!['haver','guesser'].includes(hostRole))reject('Choose Haver or Guesser.');
 r.rounds=rounds;r.tier=tier;r.hostRole=r.solo?'guesser':hostRole;
}
function roles(r){
 const guest=r.players.find(p=>p.id!==r.host)?.id;
 return r.hostRole==='guesser'?{guesser:r.host,haver:guest}:{haver:r.host,guesser:guest};
}
function phase(r,key){
 r.phase=key;r.turn=crypto.randomUUID();
}
export function startGuess(r,now){
 if(r.players.length!==2||r.wager)reject('This game needs one Haver and one Guesser.');
 r.deadline=now+600_000;r.history=[];r.clues=[];
 r.boardId=crypto.randomUUID();
 r.picks=(r.tier<0?mixedBoard():pools[r.tier].slice()).sort((a,b)=>byId.get(a).name.localeCompare(byId.get(b).name,'en'));
 if(r.ai)r.secret=r.picks[random(r.picks.length)];
 phase(r,r.ai?'ask':'choose');
}
export function guessTimeout(){
 return {reason:'Time’s up. The team ran out of time.'};
}
function validateQuestion(r,raw){
 if(typeof raw!=='string'||raw.length>150)reject('Ask a question in 150 characters or fewer.');
 const text=raw.replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();
 const compact=normalize(text);
 if(compact.length<3)reject('Type a question first.');
 if(/https?:|www\.|discord\.gg|@\w|[<>]/i.test(text))reject('Keep questions about the card. Links, mentions and markup are disabled.');
 // Check the entire board, never just the secret, so errors cannot reveal it.
 const candidate=normalize(text.replace(/^(?:is (?:the (?:level|card|name)|it|your (?:level|card))|could it be|did you (?:pick|choose))\s+/i,''));
 // A title like "Creator" is also a legitimate clue word. Match named
 // guesses rather than blocking any question containing that substring.
 if(r.picks.some(id=>{
  const key=normalize(byId.get(id).name);
  return key===candidate&&!difficulties.some(d=>normalize(d)===key);
 }))reject('Use your final guess to name a level.',422);
 return text;
}
function reply(r,answer){
 r.clues.push({text:r.pending,answer});delete r.pending;
 phase(r,'ask');
}
export function guessMove(r,p,cmd){
 const {guesser,haver}=roles(r),{action,cardId}=cmd;
 if(action==='choose'){
  if(p.id!==haver)reject('Only the Haver picks a secret level.',403);
  if(r.phase!=='choose'||r.secret)reject('The card is already locked.',409);
  if(!r.picks.includes(cardId))reject('Choose a level on this board.');
  r.secret=cardId;phase(r,'ask');return;
 }
 if(action==='reply'){
  if(p.id!==haver)reject('Only the Haver answers questions.',403);
  if(r.phase!=='reply')reject('Wait for a question.',409);
  if(!['Yes','No','Maybe'].includes(cmd.reply))reject('Pick Yes, No or Maybe.');
  reply(r,cmd.reply);return;
 }
 if(p.id!==guesser)reject('Only the Guesser can ask or guess.',403);
 if(r.phase!=='ask')reject('Wait for the Haver.',409);
 if(action==='ask'){
  if(r.clues.length>=r.rounds)reject('No questions left. Make your final guess.',409);
  r.pending=validateQuestion(r,cmd.text);
  if(r.ai)reply(r,replyToQuestion(byId.get(r.secret),r.pending));
  else phase(r,'reply');
  return;
 }
 if(action==='guess'){
  if(!r.picks.includes(cardId))reject('Choose a card from the board.');
  r.finalPick=cardId;
  return cardId===r.secret?{winner:guesser,reason:'You found the secret level!'}:{reason:'That was the wrong level.'};
 }
 reject('Choose Ask or Guess.');
}
export function guessView(r,id,knownBoard){
 const {guesser,haver}=roles(r),finished=r.phase==='finished';
 const card=byId.get(r.secret);
 let hint='';
 if(r.ai&&card&&!finished){
  if(r.ai==='easy')hint='Starts with '+card.name[0]+' · '+card.name.length+' characters'+(r.clues.length>=3?' · by '+card.creator:'');
  else if(r.ai==='normal'&&r.clues.length>=4)hint=card.name.length+' characters, including spaces';
 }
 return {guesser,haver,hostRole:r.hostRole,tier:r.tier,clues:r.clues||[],pending:r.pending,hint,
  boardId:r.boardId,cards:!r.boardId||knownBoard===r.boardId?undefined:r.picks.map(key=>byId.get(key)),
  ...(id===haver?{mine:r.secret}:{}),...(finished?{revealed:r.secret,finalPick:r.finalPick,rewards:r.teamKeys}:{})};
}
