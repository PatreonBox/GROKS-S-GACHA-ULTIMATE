import {practiceEngine,rookReel} from './tactics.js';
import {squares,pieces} from '../ghess/board-view.js';
import {pieceArt} from '../ghess/pieces.js';
import {mark,gradeTint,trace} from '../ghess/trace.js';
import {gdText} from '../gd-text.js';
import {audioPercent} from '../audio-levels.js';
import {setGameMusicActive} from '../game-music-focus.js';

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
  if(document.hidden||!canOpen()||document.querySelector('dialog[open]:is(.gh-cinema,#adminTools)'))return null;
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

// One 128 BPM clock controls the score, camera, typography and the five impacts.
// No game session, rating, leaderboard or review is created during a take.
const beatSeconds=60/128;
const impacts=[4,8,16,20,24];
const cuts=[
 [0,'One','knight.',7,8,'#55ddff'],
 [4,'Triple','fork!',6.7,10,'#c584ff'],
 [8,'Wrong','corner.',6.4,7.8,'#ff5573'],
 [12,'And he','sacrifices...',6.6,4.8,'#ffbd45'],
 [16,'The','ROOK!',7.2,10,'#16ffde'],
 [20,'Only','move.',6.9,9,'#60cbff'],
 [24,'Check','mate!',7.5,9.5,'#ffca39'],
 [28,'GD Kingdom','Ghess!',5,11,'#46ffed']
];
const progress=n=>Math.max(0,Math.min(1,n));
const ease=n=>1-(1-progress(n))**3;
const badge=({move,label})=>'<span style="--grade:'+gradeTint(label)+'">'+mark(label)+'<strong>'+move.san+'</strong><small>'+label+'</small></span>';

export function composeReel(dialog,{initial,steps},reduced){
 dialog.innerHTML='<div class="reel-glow"></div><div class="reel-rays"></div><div class="reel-cut"></div>'+
  '<div class="reel-film"><div class="reel-camera"><div class="gh-position" inert></div></div>'+
  '<div class="reel-copy"><div class="reel-brand"><img alt="" src="/assets/ui/crown.webp">'+gdText('Ghess!','gold')+'</div>'+
  '<div class="reel-title"></div><div class="reel-tape" role="status"></div></div></div>'+
  '<div class="reel-flare"></div><div class="reel-rails"></div>';
 const find=s=>dialog.querySelector(s);
 const stage=find('.gh-position'),film=find('.reel-film'),title=find('.reel-title'),tape=find('.reel-tape');
 const rays=find('.reel-rays'),camera=find('.reel-camera'),flare=find('.reel-flare');
 let theme='gd';
 try{const choice=localStorage.getItem('gdk-board-theme');if(['classic','wood'].includes(choice))theme=choice}catch{}
 stage.innerHTML=squares({theme},'w');
 const grid=find('.gh-board'),cell=s=>find('[data-sq="'+s+'"]');
 const pair=badge(steps[0])+badge(steps[2]);
 const portrait=matchMedia('(max-aspect-ratio:11/10)');
 let shot=-1,position=-1,mover,burst=[],kicker;

 function board(ply){
  position=ply;burst=[];mover=null;
  grid.querySelector('.reel-moving')?.classList.remove('reel-moving');
  const last=steps[ply-1],next=steps[ply];
  grid.querySelectorAll('[data-trace]').forEach(node=>delete node.dataset.trace);
  grid.querySelectorAll('.gh-man,.gh-mark,.gh-trace,.reel-chip').forEach(node=>node.remove());
  for(const [sq,key] of Object.entries(pieces(last?.move.after||initial))){
   cell(sq).insertAdjacentHTML('beforeend','<span class="gh-man" data-piece="'+key+'">'+pieceArt(key[1],key[0])+'</span>');
  }
  if(last){
   const {move:m,label}=last;
   const to=cell(m.to);
   stage.style.setProperty('--grade',gradeTint(label));
   cell(m.from).dataset.trace='from';to.dataset.trace='to';
   const targets=[['g8','c8','c6'],[],['h8'],[],['h7']][ply-1];
   grid.insertAdjacentHTML('beforeend',trace(m,'w',{targets}));
   to.insertAdjacentHTML('beforeend',mark(label));
   if(ply===3)cell('e7').insertAdjacentHTML('beforeend',mark(steps[0].label));
   if(!reduced&&(m.captured||ply===5)){
    for(let i=0;i<18;i++){
     const bit=document.createElement('i');
     bit.className='reel-chip';bit.style.setProperty('--chip',['white','var(--flash)','#ffdc50'][i%3]);
     to.append(bit);burst.push(bit);
    }
   }
  }
  if(next)mover=cell(next.move.from).querySelector('.gh-man');
 }
 return beat=>{
  const index=Math.min(cuts.length-1,Math.floor(beat/4)),ply=impacts.filter(t=>beat>=t).length;
  const [at,line,word,first,last,color]=cuts[index],age=beat-at;
  if(ply!==position)board(ply);
  if(index!==shot){
   shot=index;film.classList.toggle('reel-final',index===7);
   dialog.style.setProperty('--flash',color);
   title.style.setProperty('--first',first);title.style.setProperty('--last',last);
   title.innerHTML='<span class="reel-top">'+gdText(line)+'</span><span class="reel-bottom">'+gdText(word,'gold')+'</span>';
   kicker=title.querySelector('.reel-bottom');
   tape.innerHTML=index===0?'<em>White to move</em>':index===3?'<em>Mate in two</em>':
    index===4||index===7?pair:badge(steps[ply-1]);
  }
  dialog.style.setProperty('--counter',progress(beat/32));
  if(reduced)return;
  const pulse=Math.exp(-8*(beat%1)),strike=Math.exp(-6*age),pan=ease(age/4);
  // A two-part pickup before the drop leaves a beat of suspense.
  if(index===3){
   const reveal=ease((age-.92)/.41);
   kicker.style.opacity=reveal;
   kicker.style.transform='translateY('+((1-reveal)*50)+'%) scale('+(1.4-.4*reveal)+')';
  }
  const zoom=[1.03+.14*pan,1.15+.14*pan,1.5-.18*pan,1.16+.41*pan,1.43-.19*pan,1.32+.12*pan,1+.05*pan,1.4+.3*pan][index];
  // Anchor the close-ups at the kingside corner. Pull out before the a1 rook crosses.
  const z=(zoom-1)*(1-ease((beat-22)/1.25));
  const push=index<=5?z:zoom-1;
  const x=-[.1,.35,.42,.45,.45,.45,.43,0][index]*push*100,y=[.12,.38,.43,.43,.43,.42,0,0][index]*push*100;
  stage.style.transform='translate('+x+'%,'+y+'%) scale('+(1+push+')');
  camera.style.transform='scale('+(1+strike*.046+.009*pulse)+') rotate('+((index<2?-1.3:0)+strike*1.5)+'deg)';
  const strain=age<.46?Math.sin(age*18)*strike:0;
  title.style.transform='translate('+(strike*9)+'%,0) rotate('+(-4+strain*3)+'deg) scale('+(1-strike*.25+.018*pulse)+')';
  rays.style.transform='translate(-50%,-50%) rotate('+(beat*2.5)+'deg)';
  flare.style.opacity=String(index?strike*.26:0);
  camera.style.clipPath=portrait.matches?'inset(-6% -8% -6% -8%)':'';
  if(mover){
   const {from,to,piece}=steps[ply].move;
   const dt=impacts[ply]-beat,duration=ply===2?.94:ply===4?.73:.58;
   const t=progress(1-dt/duration),f=t*t*(3-2*t);
   const dx=(to.charCodeAt(0)-from.charCodeAt(0))*100/.82,dy=(+from[1]-to[1])*100/.82;
   const arc=piece==='n'?Math.sin(t*Math.PI)*44:0;
   mover.parentElement.classList.toggle('reel-moving',t>0);
   mover.style.transform='translate('+(f*dx)+'%,'+(f*dy-arc)+'%) scale('+(1+Math.sin(t*Math.PI)*.24)+')';
  }
  const a=progress((beat-impacts[ply-1])/.86);
  if(burst.length&&a===1){for(const b of burst)b.remove();burst=[]}
  for(const [i,b] of burst.entries()){
   const r=ease(a)*(420+i%4*164);
   b.style.transform='translate('+(Math.cos(i*2.4)*r)+'%,'+(Math.sin(i*2.4)*r+a*a*290)+'%) rotate('+(i*50+a*172)+'deg) scale('+(1-a)+')';
  }
 };
}

async function sheet(href){
 let link=document.querySelector('link[href="'+href+'"]');
 if(link?.sheet)return;
 if(!link){link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link)}
 return new Promise((resolve,reject)=>{
  link.addEventListener('load',resolve,{once:true});
  link.addEventListener('error',()=>{link.remove();reject(Error('Ghess styles unavailable'))},{once:true});
 });
}

export async function showReel(panel,sound,canOpen,note){
 if(!canOpen()||!panel.open)return;
 const dialog=document.createElement('dialog');
 dialog.className='gh-sheet gh-cinema';dialog.setAttribute('aria-label','Ghess! Tap or press Escape to exit');
 const controller=new AbortController(),{signal}=controller;
 let context,raf;
 const music=audioPercent('music')/100,effects=sound?.enabled?audioPercent('sfx')/100:0;
 const leave=()=>{if(dialog.open)dialog.close()};
 try{
  if((music||effects)&&window.AudioContext){
   try{context=new AudioContext();void context.resume().catch(()=>{})}catch{}
  }
  const sources=['/owner/rook-drop.mp3','/ghess/move.mp3','/ghess/capture.mp3','/ghess/mate.mp3'];
  const clips=context?Promise.all(sources.map(async src=>{
   try{const r=await fetch(src,{signal});return await context.decodeAudioData(await r.arrayBuffer())}catch{return null}
  })):[];
  const [record,buffers]=await Promise.all([rookReel(),clips,sheet('/ghess/board.css'),sheet('/owner/rook-reel.css')]);
  if(!canOpen()||!panel.open)return;
  const paint=composeReel(dialog,record,matchMedia('(prefers-reduced-motion: reduce)').matches);
  paint(0);
  const preload=['/assets/ui/pusab-white.webp','/assets/ui/pusab-gold.webp','/arcade-art/observatory-backdrop.webp',
   ...record.steps.map(({label})=>{
    const node=document.createElement('span');node.innerHTML=mark(label);
    return node.firstElementChild?.src;
   })];
  await Promise.all([...dialog.querySelectorAll('img'),...preload.filter(Boolean).map(url=>{const img=new Image();img.src=url;return img})].map(img=>img.decode().catch(()=>{})));
  if(!canOpen()||!panel.open)return;
  panel.close();document.body.append(dialog);dialog.showModal();setGameMusicActive(dialog,true);
  dialog.onclick=leave;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()},{signal});
  const clock=context?.state==='running'?context:null,start=clock?clock.currentTime+.06:performance.now()/1000;
  function play(i,beat,level){
   if(!clock||!buffers[i]||!level)return;
   const source=clock.createBufferSource(),gain=clock.createGain();
   source.buffer=buffers[i];gain.gain.value=level;source.connect(gain).connect(clock.destination);
   source.start(start+beat*beatSeconds);
  }
  play(0,0,music*.82);
  impacts.forEach((beat,i)=>play([1,1,2,2,3][i],beat,effects));
  await new Promise((resolve,reject)=>{
   dialog.addEventListener('close',resolve,{once:true});
   function frame(){
    const elapsed=(clock?clock.currentTime:performance.now()/1000)-start;
    if(!dialog.open||!canOpen()||elapsed>=32*beatSeconds)return resolve();
    try{paint(Math.max(0,elapsed/beatSeconds))}catch(error){reject(error);return}
    raf=requestAnimationFrame(frame);
   }
   frame();
  });
 }catch{
  if(canOpen())note.textContent='Could not load the chess reel. Check the connection and try again.';
 }finally{
  cancelAnimationFrame(raf);controller.abort();void context?.close().catch(()=>{});
  if(dialog.isConnected){
   leave();setGameMusicActive(dialog,false);dialog.remove();
   if(canOpen()&&panel.isConnected&&!panel.open&&!document.querySelector('dialog[open]'))panel.showModal();
  }
 }
}
