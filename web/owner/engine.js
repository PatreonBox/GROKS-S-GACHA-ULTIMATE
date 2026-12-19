import {practiceEngine,studies} from './tactics.js';
import {squares,pieces} from '../ghess/board-view.js';
import {pieceArt} from '../ghess/pieces.js';
import {mark,gradeTint} from '../ghess/trace.js';
import {gdText} from '../gd-text.js';
import {audioPercent} from '../audio-levels.js';
import {setGameMusicActive} from '../game-music-focus.js';

const names={groks:'Groks',doggie:'Doggie',trick:'TrickGMD',conix:'Conix',zoink:'Zoink',colon:'GD Colon',creatorgoal:'xCreatorGoal'};
let stop;

export function toggleEngine(button,note,session,canOpen){
 if(stop){stop();return}
 if(!canOpen()||!session.admin)return;
 const profile=session.playerProfile||{};
 const key='gdk-ghess-4:'+String(profile.id||profile.username||session.playerId||profile.name||'current')+':practice';
 let timer,engine,loading=false,last='',idle=0;
 const controller=new AbortController();
 function status(on,text){
  button.setAttribute('aria-pressed',String(on));
  button.classList.toggle('primary',on);button.classList.toggle('outline',!on);
  button.textContent='Auto-play · '+(on?'On':'Off');
  note.textContent=text;
 }
 function read(){
  if(document.hidden||!canOpen()||document.querySelector('dialog[open].gh-cinema'))return null;
  const board=document.querySelector('dialog[open] .gh-match:not(.gh-past)');
  if(!board||board.closest('dialog').querySelector('dialog[open]'))return null;
  let g;
  try{g=JSON.parse(localStorage.getItem(key))?.game}catch{return null}
  if(!g?.practice||g.opponent||g.end||g.mode!=='classic'||g.turn!==g.side||!Object.hasOwn(names,g.difficulty))return null;
  const bot=board.querySelector('.gh-bot .gh-person strong');
  if(!bot?.textContent.startsWith(names[g.difficulty])||!/^[prnbkqPRNBKQ1-8/]+ [wb] [KQkq-]+ [a-h1-8-]+ \d+ \d+$/.test(g.fen))return null;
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
  status(false,'Play my side against creator bots in Classic. Favors strong sacrifices.');
 };
 status(true,'Open Ghess and choose a creator bot. Stockfish will play your side in Classic.');
 timer=setInterval(think,180);think();
}

// Render only the board during a take. No session, game history or rating is written.
export async function showReel(panel,sound,canOpen,note){
 if(!canOpen()||!panel.open)return;
 const dialog=document.createElement('dialog'),controller=new AbortController();
 const {signal}=controller;
 dialog.className='gh-sheet gh-cinema';dialog.setAttribute('aria-label','Ghess! · Tap to exit');
 dialog.innerHTML=`<style>
 body dialog.gh-cinema[open]{display:grid;place-content:center;justify-items:center;gap:1.7dvh;cursor:none;overflow:hidden}
 .gh-cinema .gh-position{width:min(92vw,79dvh);aspect-ratio:1}
 .gh-cinema .gh-motion{z-index:10!important}
 .gh-cinema header,.gh-cinema footer{display:flex;align-items:center;gap:.65em;justify-content:center;font-size:clamp(16px,3.7dvh,38px);height:5.8dvh}
 .gh-cinema footer{font:400 clamp(16px,3.7dvh,38px)/1 "Russo One",sans-serif;color:var(--grade);text-shadow:0 .1em #08183e}
 .gh-cinema footer strong{color:white;font:inherit;font-variant-numeric:tabular-nums}
 .gh-cinema footer span{font-size:.81em}
 </style><header>${gdText('Ghess!','gold')}</header><div class="gh-position"></div><footer role="status"></footer>`;
 const stage=dialog.querySelector('.gh-position'),caption=dialog.querySelector('footer');
 const tracks=Object.fromEntries(['move','capture','mate'].map(k=>[k,new Audio('/ghess/'+k+'.mp3')]));
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function exit(){if(dialog.open)dialog.close()}
 dialog.onclick=exit;
 dialog.addEventListener('close',()=>{
  controller.abort();setGameMusicActive(dialog,false);dialog.remove();
  for(const a of Object.values(tracks))a.pause();
  if(canOpen()&&panel.isConnected&&!panel.open&&!document.querySelector('dialog[open]'))panel.showModal();
 },{once:true});
 panel.close();document.body.append(dialog);dialog.showModal();setGameMusicActive(dialog,true);
 const active=()=>!signal.aborted&&dialog.open&&canOpen();
 const cell=sq=>stage.querySelector('[data-sq="'+sq+'"]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let theme='gd';
 try{const choice=localStorage.getItem('gdk-board-theme');if(['classic','wood'].includes(choice))theme=choice}catch{}
 try{
  const engine=practiceEngine(signal);
  for(const initial of studies){
   if(!active())break;
   let fen=initial;
   const bottom=fen.split(' ')[1];
   stage.innerHTML=squares({theme},bottom);
   for(const [sq,key] of Object.entries(pieces(fen))){
    cell(sq).insertAdjacentHTML('beforeend','<span class="gh-man" data-piece="'+key+'">'+pieceArt(key[1],key[0])+'</span>');
   }
   caption.textContent='';stage.inert=true;
   if(!reduced)stage.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:340,easing:'ease-out'});
   for(let ply=0;ply<8&&active();ply++){
    const [step]=await Promise.all([engine(fen,1100,true),pause(ply===0?1400:ply===1?1900:1160)]);
    if(!active())break;
    const {move:m,label}=step;
    const from=cell(m.from),to=cell(m.to),man=from.querySelector('.gh-man');
    stage.querySelectorAll('[data-trace]').forEach(node=>delete node.dataset.trace);
    stage.querySelector('.gh-mark')?.remove();caption.textContent='';
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    if(!reduced){
     from.classList.add('gh-motion');
     await man.animate([{transform:'translate(0,0)'},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px)'}],
       {duration:315,easing:'cubic-bezier(.18,.68,.22,1)'}).finished;
     from.classList.remove('gh-motion');
    }
    if(!active())break;
    fen=step.fen;
    to.querySelector('.gh-man')?.remove();to.append(man);
    from.dataset.trace='from';to.dataset.trace='to';
    dialog.style.setProperty('--grade',gradeTint(label));to.insertAdjacentHTML('beforeend',mark(label));
    caption.innerHTML='<strong>'+m.san+'</strong><span>'+label+'</span>';
    if(!reduced)caption.animate([{transform:'scale(.86)',opacity:.38},{transform:'scale(1.08)',opacity:1},{transform:'scale(1)'}],{duration:270});
    if(sound?.enabled&&audioPercent('sfx')){
     const clip=tracks[m.san.endsWith('#')?'mate':m.captured?'capture':'move'];
     clip.volume=audioPercent('sfx')/100;clip.currentTime=0;clip.play().catch(()=>{});
    }
    if(m.san.endsWith('#')){await pause(2300);break}
   }
  }
 }catch{
  if(active())note.textContent='Could not play the chess reel. Check the connection and try again.';
 }finally{exit()}
}
