import {isDifficultyClue,replyToQuestion} from './guess-rival.mjs';
import {DatabaseSync} from 'node:sqlite';
import {difficulties} from '../web/drop-access.js';
import {reject} from './game-http.mjs';

export const live=r=>r.players.filter(p=>!p.out);
const tiers=difficulties;
const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const clueWords=new Set([...tiers,'Tiny','Short','Medium','Long','XL','Platformer','Unlisted'].map(normalize));
let catalog;
function library(){
 if(catalog)return catalog;
 const db=new DatabaseSync('dist/server/guess.sqlite',{readOnly:true});
 const summary=db.prepare('SELECT tier,MIN(slot) start,count(slot) size,count(*) original FROM cards GROUP BY tier').all();
 const all={start:0,size:summary.reduce((s,row)=>s+row.size,0),original:summary.reduce((s,row)=>s+row.original,0)};
 const byId=db.prepare('SELECT * FROM cards WHERE id=?');
 const bySlot=db.prepare('SELECT id FROM cards WHERE slot=?');
 const titles=db.prepare('SELECT 1 FROM cards WHERE title=? AND (?=-1 OR tier=?) AND (?=0 OR slot IS NOT NULL) LIMIT 1');
 const brief=db.prepare('SELECT * FROM cards WHERE slot>=? ORDER BY slot LIMIT ?');
 return catalog={byId,bySlot,titles,brief,range:t=>t===-1?all:summary.find(a=>a.tier===t)};
}
function cardRow(row){
 if(row)return {id:row.id,name:row.name,creator:row.creator,length:row.length,difficulty:tiers[row.tier],local:!!row.local,position:row.position||undefined};
}
const lookup=id=>Number.isSafeInteger(id)?cardRow(library().byId.get(id)):undefined;
function contains(r,id){
 if(r.picks)return r.picks.includes(id);
 const row=Number.isSafeInteger(id)&&library().byId.get(id);
 return row&&(!r.rankedDeck||row.slot!==null)&&(r.tier===-1||row.tier===r.tier);
}
export function configureGuess(r,{rounds=10,tier=-1,hostRole='haver'}){
 if(!Number.isInteger(rounds)||rounds<5||rounds>15)reject('Choose 5 to 15 questions.');
 if(!Number.isInteger(tier)||tier<(r.solo?-1:-2)||tier>=difficulties.length)reject('Choose a valid difficulty.');
 if(!['haver','guesser','random'].includes(hostRole))reject('Choose Haver or Guesser.');
 if(tier!==r.tier)r.votes={};
 if(hostRole!=='random'&&r.players?.length>2)reject('Group play requires a random Haver.');
 r.maxPlayers=!r.solo&&hostRole==='random'?4:2;
 r.rounds=rounds;r.tier=tier;r.hostRole=r.solo?'guesser':hostRole;
}
export function voteTier(r,id,tier){
 if(r.tier!==-2||!Number.isInteger(tier)||tier< -1||tier>=difficulties.length)reject('Choose an available tier.');
 (r.votes??={})[id]=tier;
}

function roles(r){
 if(r.hostRole==='random'){
  if(!r.draw)return {guesser:null,haver:null};
  const haver=r.draw.id;
  const guessers=r.players.filter(p=>p.id!==haver&&!p.out);
  return {haver,guesser:guessers[r.clues.length%guessers.length]?.id};
 }
 const guest=r.players.find(p=>p.id!==r.host)?.id;
 return r.hostRole==='guesser'?{guesser:r.host,haver:guest}:{haver:r.host,guesser:guest};
}
function phase(r,key){
 r.phase=key;r.turn=crypto.randomUUID();
}
export function startGuess(r,now){
 if(r.players.length<2||r.players.length>(r.maxPlayers||2)||r.wager)reject('This game needs one Haver and one Guesser.');
 if(r.hostRole==='random'){
  r.draw={id:r.players[random(r.players.length)].id,role:'Haver',at:now,until:now+3700};
  now=r.draw.until;
 }
 r.deadline=now+600_000;r.history=[];r.clues=[];
 r.boardId=crypto.randomUUID();r.rankedDeck=true;
 if(r.tier===-2){
  const votes=r.players.map(p=>r.votes?.[p.id]);
  if(votes.some(v=>v==null))reject('All players must vote before starting.');
  r.tier=votes[random(votes.length)];
 }
 const db=library(),range=db.range(r.tier);
 if(r.ai)r.secret=db.bySlot.get(range.start+random(range.size)).id;
 phase(r,r.ai?'ask':'choose');
}
export function guessTimeout(){
 return {reason:'Time’s up. The team ran out of time.'};
}
function validateQuestion(r,raw){
 if(typeof raw!=='string'||raw.length>150)reject('Ask a question in 150 characters or fewer.');
 const text=raw.replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();
 const compact=normalize(text);
 if(compact.length<3&&!isDifficultyClue(text))reject('Type a question first.');
 if(/https?:|www\.|discord\.gg|@\w|[<>]/i.test(text))reject('Keep questions about the card. Links, mentions and markup are disabled.');
 // Check the entire board, never just the secret, so errors cannot reveal it.
 const subject=text.replace(/^(?:is (?:the (?:level|card|name)|it|your (?:level|card))|could it be|did you (?:pick|choose))\s+/i,'');
 const candidate=normalize(subject);
 const clue=subject.replace(/^(?:an?|the)\s+/i,'');
 // A title like "Creator" is also a legitimate clue word. Match named
 // guesses rather than blocking any question containing that substring.
 if(!clueWords.has(normalize(clue))&&!isDifficultyClue(clue)&&library().titles.get(candidate,r.tier,r.tier,+!!r.rankedDeck))
  reject('Use your final guess to name a level.',422);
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
  if(!contains(r,cardId))reject('Choose a level on this board.');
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
  if(r.ai)reply(r,replyToQuestion(lookup(r.secret),r.pending));
  else phase(r,'reply');
  return;
 }
 if(action==='guess'){
  if(!contains(r,cardId))reject('Choose a card from the board.');
  r.finalPick=cardId;
  return cardId===r.secret?{winner:guesser,reason:'You found the secret level!'}:{reason:'That was the wrong level.'};
 }
 reject('Choose Ask or Guess.');
}
export function guessView(r,id,knownBoard){
 const {guesser,haver}=roles(r),finished=r.phase==='finished';
 const card=lookup(r.secret);
 let hint='';
 if(r.ai&&card&&!finished){
  if(r.ai==='easy')hint='Starts with '+card.name[0]+' · '+card.name.length+' characters'+(r.clues.length>=3?' · by '+card.creator:'');
  else if(r.ai==='normal'&&r.clues.length>=4)hint=card.name.length+' characters, including spaces';
 }
 // The browser worker reads the shared gzip decks. Older clients still
 // receive their initial preview and legacy hand-picked boards keep their IDs.
 const ready=r.boardId&&knownBoard!==r.boardId&&(knownBoard!=='static-v2'||r.picks);
 const range=r.boardId&&!r.picks?library().range(r.tier):null;
 const visible=finished||id===haver;
 return {guesser,haver,votes:r.players.map(p=>r.votes?.[p.id]??null),hostRole:r.hostRole,tier:r.tier,clues:r.clues||[],pending:r.pending,hint,
  boardId:r.boardId,total:range?(r.rankedDeck?range.size:range.original):r.picks?.length,legacy:!!r.picks,archive:!!range&&!r.rankedDeck,
  cards:!ready?undefined:r.picks?r.picks.map(lookup).filter(Boolean):library().brief.all(range.start,Math.min(192,range.size)).map(cardRow),
  secretCard:visible?card:undefined,attempt:finished?lookup(r.finalPick):undefined,
  ...(id===haver?{mine:r.secret}:{}),...(finished?{revealed:r.secret,finalPick:r.finalPick,rewards:r.teamKeys}:{})};
}
