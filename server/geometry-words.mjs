import bank from './word-bank.json' with {type:'json'};
import {reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {playerProgress} from '../web/player-progression.js';
import {featureLevel} from '../web/level-access.js';
import {arcadeKeysLeft,creditArcadeKeys} from '../web/arcade-keys.js';

const byWord=new Map(bank.answers.map(([word,category,id,difficulty])=>[word,{category,id,difficulty}]));
const answers=[...byWord.keys()],allowed=new Set([...answers,...bank.extras.split(' ')]);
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
 if(playerProgress(wallet.playerXp).level<featureLevel('arcade'))reject('Unlock Mini Games first.',403);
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
  if(typeof cmd.word!=='string'||!/^[a-zA-Z]{5}$/.test(cmd.word))reject('Enter five letters.');
  const word=cmd.word.toUpperCase();
  if(!allowed.has(word))reject('No matching GD word. Try another level or creator.');
  if(game.guesses.includes(word))reject('You already tried that word.');
  game.guesses.push(word);
  game.won=word===game.answer;
  game.done=game.won||game.guesses.length>=7;
  if(game.won){
   game.keys=creditArcadeKeys(wallet,'wordle',daily?2:1,now);
   if(game.keys)sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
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
