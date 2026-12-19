const names={doggie:'Doggie',trick:'TrickGMD',conix:'Conix',zoink:'Zoink',colon:'GD Colon',creatorgoal:'xCreatorGoal'};
let stop;

export function toggleEngine(button,note,session,canOpen){
 if(stop){stop();return}
 if(!canOpen()||!session.admin)return;
 const profile=session.playerProfile||{};
 const key='gdk-ghess-4:'+String(profile.id||profile.username||session.playerId||profile.name||'current')+':practice';
 let worker,timer,busy='',ready=false,last='',deadline=0;
 function status(on,text){
  button.setAttribute('aria-pressed',String(on));
  button.textContent='Stockfish · '+(on?'On':'Off');
  note.textContent=text;
 }
 function read(){
  if(document.hidden||!canOpen())return null;
  const board=document.querySelector('dialog[open] .gh-match:not(.gh-past)');
  if(!board||board.closest('dialog').querySelector('dialog[open]'))return null;
  let g;
  try{g=JSON.parse(localStorage.getItem(key))?.game}catch{return null}
  if(!g?.practice||g.opponent||g.end||g.mode!=='classic'||g.turn!==g.side||!Object.hasOwn(names,g.difficulty))return null;
  const bot=board.querySelector('.gh-bot .gh-person strong');
  if(!bot?.textContent.startsWith(names[g.difficulty])||!/^[prnbkqPRNBKQ1-8/]+ [wb] [KQkq-]+ [a-h1-8-]+ \d+ \d+$/.test(g.fen))return null;
  return {board,g,id:g.id+'|'+g.moves.length+'|'+g.fen};
 }
 function unload(){
  worker?.terminate();worker=null;busy='';ready=false;
 }
 function fail(){
  stop?.();note.textContent='Stockfish could not start. Try again.';
 }
 function think(){
  if(!canOpen()){stop?.();return}
  const state=read();
  if(!state){if(busy)unload();return}
  if(busy&&Date.now()>deadline)unload();
  if(!worker){
   worker=new Worker('/owner/stockfish-18-lite-single.js');
   worker.onerror=fail;worker.onmessage=receive;worker.postMessage('uci');return;
  }
  if(!ready||busy||last===state.id)return;
  const {g,id}=state;
  const timeLeft=g.ms[g.side]-Math.max(0,Date.now()-g.since);
  const ms=Math.round(Math.max(60,Math.min(2450,timeLeft/42)));
  busy=id;deadline=Date.now()+ms+5000;
  worker.postMessage('position fen '+g.fen);
  worker.postMessage('go movetime '+ms);
 }
 function receive({data}){
  if(data==='uciok'){
   worker.postMessage('setoption name Skill Level value 20');
   worker.postMessage('setoption name Hash value 32');
   worker.postMessage('isready');
  }
  if(data==='readyok')ready=true;
  const move=/^bestmove ([a-h][1-8])([a-h][1-8])([qrbn]?)/.exec(data);
  if(!move)return;
  const state=read(),id=busy;busy='';
  if(!state||state.id!==id)return;
  const {board,g}=state;
  const from=board.querySelector('[data-sq="'+move[1]+'"]');
  const to=board.querySelector('[data-sq="'+move[2]+'"]');
  if(!from?.querySelector('[data-piece^="'+g.side+'"]')||!to)return;
  last=id;
  if(!from.classList.contains('gh-selected'))from.click();
  if(read()?.id===id)to.click();
  if(move[3])board.closest('dialog').querySelector('[data-promote="'+move[3]+'"]')?.click();
  setTimeout(()=>{if(last===id)last=''},2200);
 }
 stop=()=>{
  clearInterval(timer);unload();stop=null;
  status(false,'Play my moves in unrated Ghess creator games.');
 };
 status(true,'Stockfish 18 plays your side against creator bots. Ratings and move grades stay unchanged.');
 timer=setInterval(think,180);think();
}
