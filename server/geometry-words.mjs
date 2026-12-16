import {finishDailyGame} from './quests.mjs';
import {updateAchievements} from './progression.mjs';
import bank from './word-bank.json' with {type:'json'};
import english from './english-guesses.json' with {type:'json'};
import {safeWord} from './word-safety.mjs';
import {reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {playerProgress} from '../web/player-progression.js';
import {featureLevel} from '../web/level-access.js';
import {arcadeKeysLeft,creditArcadeKeys} from '../web/arcade-keys.js';

const byWord=new Map(bank.answers.filter(([word])=>safeWord(word)).map(([word,category,id,difficulty])=>[word,{category,id,difficulty}]));
const answers=[...byWord.keys()],allowed=new Set([...answers,...bank.extras.split(' '),...english.split(' ')].filter(safeWord));
function validateGuess(value,used){
 if(typeof value!=='string'||!/^[a-zA-Z]{5}$/.test(value))reject('Enter five letters.');
 const word=value.toUpperCase();
 if(!allowed.has(word))reject('Try another five-letter English word, GD level or creator.');
 if(used.includes(word))reject('You already tried that word.');
 return word;
}
const dayMs=86400000;
export function colorGuess(answer,word){
 const spare=[...answer],marks=Array(5).fill('absent');
 for(let i=0;i<5;i++)if(word[i]===answer[i]){marks[i]='hit';spare[i]=null}
 for(let i=0;i<5;i++)if(marks[i]!=='hit'){
  const j=spare.indexOf(word[i]);
  if(j>=0){marks[i]='near';spare[j]=null}
 }
 return marks;
}
function draw(except){
 const choices=answers.filter(word=>!except.has(word));
 return choices[crypto.getRandomValues(new Uint32Array(1))[0]%choices.length];
}
function today(sql,day){
 const prior=sql.prepare('SELECT answer FROM word_daily WHERE day=?').get(day);
 if(prior&&byWord.has(prior.answer))return prior.answer;
 const played=new Set(sql.prepare('SELECT answer FROM word_daily WHERE day<? ORDER BY day DESC LIMIT ?').all(day,answers.length-1).map(r=>r.answer));
 const answer=draw(played);
 sql.prepare('INSERT OR REPLACE INTO word_daily VALUES(?,?)').run(day,answer);
 return answer;
}
export function playWords(sql,player,cmd,now=Date.now()){
 const {mode,action,token,attempt}=cmd;
 if(!['daily','endless'].includes(mode)||!['open','guess','next','hint'].includes(action))reject('Choose a word game.');
 const row=sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(player);
 if(!row)reject('Open your save first.',401);
 const wallet=JSON.parse(row.wallet);
 const required=featureLevel('puzzle');
 if(playerProgress(wallet.playerXp).level<required)reject('Reach Level '+required+' to play Puzzle Mini Games.',403);
 const day=Math.floor(now/dayMs),daily=mode==='daily';
 const saved=sql.prepare('SELECT state FROM word_games WHERE player_id=? AND mode=?').get(player,mode);
 let game=saved&&JSON.parse(saved.state);
 const fresh=!game||!byWord.has(game.answer)||daily&&game.day!==day;
 if(action!=='open'&&(fresh||token!==game.token||attempt!==game.guesses.length))reject('The board changed. Refresh to see your current word.',409);
 if(action==='next'&&(daily||!game.done))reject('Finish this puzzle first.');
 if(fresh||action==='next'){
  const todayWord=today(sql,day);
  let used=daily?[]:game?.used||[];
  if(used.length>=answers.length-1)used=game?[game.answer]:[];
  const answer=daily?todayWord:draw(new Set([...used,todayWord]));
  game={day,token:crypto.randomUUID(),answer,guesses:[],used:daily?[]:[...used,answer],done:false,won:false,keys:0};
 }
 if(action==='hint'){
  if(game.done||game.guesses.length<3)reject('Make three guesses before using the hint.');
  game.hint=true;
 }
 if(action==='guess'){
  if(game.done)reject('This word is complete.',409);
  const word=validateGuess(cmd.word,game.guesses);
  game.guesses.push(word);
  game.won=word===game.answer;
  game.done=game.won||game.guesses.length>=7;
  if(game.won){
   game.keys=creditArcadeKeys(wallet,'wordle',daily?2:1,now);
   wallet.arcadeWins??={};wallet.arcadeWins.wordle=(wallet.arcadeWins.wordle||0)+1;
   updateAchievements(wallet,{},now);
  }
  if(daily&&game.done)finishDailyGame(wallet,player,'wordle',now);
  if(game.won||daily&&game.done){
   sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
    .run(serializeWallet(wallet),now,player);
  }
 }
 if(fresh||action!=='open')sql.prepare('INSERT INTO word_games VALUES(?,?,?) ON CONFLICT(player_id,mode) DO UPDATE SET state=excluded.state')
  .run(player,mode,JSON.stringify(game));
 const {category,id,difficulty}=byWord.get(game.answer);
 return {mode,token:game.token,now,day,category,difficulty,total:answers.length,
  guesses:game.guesses.map(word=>({word,marks:colorGuess(game.answer,word)})),
  done:game.done,won:game.won,keys:game.keys,left:arcadeKeysLeft(wallet,'wordle',now),
  ...(game.done?{answer:game.answer,id}:game.hint?{initial:game.answer[0]}:{})};
}

// The room contains the answer. A client receives only its own letters.
export function wordSettings(room,{minutes=5,maxPlayers=5,rounds=3}){
 for(const [n,min,max,label] of [[minutes,3,7,'minutes'],[maxPlayers,2,5,'players'],[rounds,1,10,'rounds']]){
  if(!Number.isInteger(n)||n<min||n>max)reject('Choose '+min+' to '+max+' '+label+'.');
 }
 Object.assign(room,{minutes,maxPlayers,rounds});
}
export function startWordRound(sql,r,now){
 const used=r.race?.used||[];
 const answer=draw(new Set([...used,today(sql,Math.floor(now/dayMs))]));
 r.race={answer,used:[...used,answer],results:[],solved:r.race?.solved||[]};
 for(const p of r.players){p.rows=[];p.wins??=0;p.best=0}
 r.phase='race';r.turn=crypto.randomUUID();r.deadline=now+r.minutes*60000;
}
export function raceView(r,viewer){
 const race=r.race;
 if(!race)return;
 const {category,difficulty}=byWord.get(race.answer)??{category:'GD',difficulty:'5 letters'};
 return {category,difficulty,round:race.used.length,results:race.results,
  answer:r.phase==='race'?undefined:safeWord(race.answer)?race.answer:'Retired',
  boards:r.players.map(p=>({id:p.id,wins:p.wins,best:p.best,rows:p.rows.map(word=>({
   word:p.id===viewer?word:undefined,marks:colorGuess(race.answer,word)
  }))}))};
}
export function racePoints(marks){
 return marks.reduce((sum,m)=>sum+(m==='hit'?2:m==='near'?1:0),0);
}
export function resolveWordRound(sql,r,now,solver){
 const players=r.players.filter(p=>!p.out),best=Math.max(...players.map(p=>p.best));
 const winners=solver?[solver]:players.filter(p=>best>0&&p.best===best);
 for(const p of winners)p.wins++;
 r.race.results=winners.map(p=>p.id);
 if(solver)r.race.solved.push(solver.id);
 if(r.race.used.length<r.rounds){
  r.phase='intermission';r.turn=crypto.randomUUID();r.deadline=now+5000;return;
 }
 const high=Math.max(...players.map(p=>p.wins)),leaders=players.filter(p=>p.wins===high);
 if(!high||leaders.length!==1)return {reason:'Match tied'};
 const winner=leaders[0].id;
 if(r.race.solved.includes(winner)){
  const w=JSON.parse(sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(winner).wallet);
  w.arcadeWins??={};w.arcadeWins.words=(w.arcadeWins.words||0)+1;
  r.keys=creditArcadeKeys(w,'wordle',1,now);
  updateAchievements(w,{},now);
  sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?').run(serializeWallet(w),now,winner);
 }
 return {winner,reason:'Most rounds won'};
}
export function raceGuess(sql,r,p,cmd,now){
 if(cmd.action!=='word'||r.phase!=='race'||p.rows.length>=7||cmd.attempt!==p.rows.length)reject('This guess has already closed.',409);
 const word=validateGuess(cmd.word,p.rows);
 p.rows.push(word);
 p.best=Math.max(p.best,racePoints(colorGuess(r.race.answer,word)));
 if(word===r.race.answer)return resolveWordRound(sql,r,now,p);
 if(r.players.every(x=>x.out||x.rows.length===7))return resolveWordRound(sql,r,now);
}
