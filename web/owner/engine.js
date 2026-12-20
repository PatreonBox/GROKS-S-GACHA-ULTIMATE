import {practiceEngine} from './tactics.js';

let stop;

export function toggleEngine(button,note,session,canOpen){
 if(stop){stop();return}
 if(!canOpen()||!session.admin)return;
 let timer,engine,loading=false,last='',idle=0;
 const controller=new AbortController();
 function status(on,text){
  button.setAttribute('aria-pressed',String(on));
  button.classList.toggle('primary',on);button.classList.toggle('outline',!on);
  button.textContent='Auto-play · '+(on?'On':'Off');
  note.textContent=text;
 }
 function read(){
  if(document.hidden||!canOpen()||document.querySelector('dialog#adminTools[open]'))return null;
  const board=document.querySelector('dialog[open] .gh-match:not(.gh-past)');
  const dialog=board?.closest('dialog');
  if(!dialog||dialog.querySelector('dialog[open]'))return null;
  const g=dialog.practicePosition?.();
  if(!g?.practice||g.opponent||g.end||g.mode!=='classic'||g.turn!==g.side)return null;
  return {board,g,id:g.id+'|'+g.moves.length+'|'+g.fen};
 }
 async function think(){
  if(!canOpen()){stop?.();return}
  if(loading)return;
  const state=read();
  if(!state||last===state.id){
   if(engine&&!document.querySelector('.gh-match')&&++idle>150)stop?.();
   return;
  }
  idle=0;
  const {g,id,board}=state;
  loading=true;
  try{
   const time=g.ms[g.side]-Math.max(0,Date.now()-g.since);
   if(!Number.isFinite(time)||time<55)return;
   engine??=practiceEngine(controller.signal);
   const budget=Math.min(time<8000?240:5200,Math.max(35,time/(g.moves.length<6?54:32)));
   const move=await engine(g.fen,Math.round(budget),false,g.moves);
   if(controller.signal.aborted||read()?.id!==id||!board.isConnected)return;
   const from=board.querySelector('[data-sq="'+move.from+'"]');
   const to=board.querySelector('[data-sq="'+move.to+'"]');
   if(!from?.querySelector('[data-piece^="'+g.side+'"]')||!to)return;
   last=id;
   if(!from.classList.contains('gh-selected'))from.click();
   if(read()?.id===id)to.click();
   if(move.promotion)board.closest('dialog').querySelector('[data-promote="'+move.promotion+'"]')?.click();
   setTimeout(()=>{if(last===id)last=''},2200);
  }catch{
   if(!controller.signal.aborted){stop?.();note.textContent='Stockfish could not play. Turn it back on to retry.'}
  }finally{loading=false}
 }
 stop=()=>{
  clearInterval(timer);controller.abort();stop=null;
  status(false,'Play my side against any bot or coach in Classic. Assisted games are unrated.');
 };
 status(true,'Stockfish plays your side against bots and coaches. No Gelo is at stake.');
 timer=setInterval(think,180);think();
}
