import {pieceSVG} from './pieces.js';
import {names,roles,clocks,rivals,orbGoal,bonusSeconds} from './rules.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {gameSession} from '../game-client.js';
import {audioPercent} from '../audio-levels.js';
import {equippedLook,lookClasses} from '../profile-cosmetics.js';

const startFen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const letters='abcdefgh';
function pieces(fen){
 const result={};
 fen.split(' ')[0].split('/').forEach((rank,i)=>{
  let j=0;
  for(const ch of rank){
   if(+ch)j+=+ch;
   else result[letters[j++]+(8-i)]=(ch===ch.toLowerCase()?'b':'w')+ch.toLowerCase();
  }
 });
 return result;
}
const squareList=Array.from({length:64},(_,i)=>letters[i%8]+(8-(i>>3)));
const format=ms=>{
 const s=Math.ceil(Math.max(ms,0)/1000);
 return ms>0&&ms<10000?'0:0'+(Math.floor(ms/100)/10).toFixed(1):Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
};
const glyph=(key,extra='')=>'<span class="gh-man '+extra+'" data-piece="'+key+'">'+pieceSVG(key[1],key[0])+'</span>';
const other=c=>c==='w'?'b':'w';
const sideName=c=>c==='w'?'White':'Black';
const option=(prop,value,label,current)=>'<button type="button" data-setting="'+prop+'" data-choice="'+value+'" aria-pressed="'+(current===value)+'">'+label+'</button>';
const cards=['p','n','b','r','q','k'];
const motion={p:'One forward, two on its first move. Captures diagonally.',n:'Two squares, then one across. Jumps over pieces.',b:'Moves diagonally any distance.',r:'Moves in a straight line along a row or file.',q:'Moves any distance straight or diagonally.',k:'Moves one square. Keep it out of check.'};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function makeSounds(dialog,sound){
 let muted=false;const tracks={};
 for(const key of ['move','mate']){
  const clip=new Audio('/owner/'+key+'.mp3');clip.preload='auto';clip.load();tracks[key]=clip;
 }
 const allowed=()=>dialog.open&&!document.hidden&&!muted&&sound.enabled&&audioPercent('sfx')>0;
 function play(key,rate=1){
  if(!allowed())return;
  const audio=tracks[key];
  if(audio){
   audio.currentTime=0;audio.volume=audioPercent('sfx')/100;audio.playbackRate=rate;
   audio.play().catch(()=>{});
  }else sound.playGameReady(key,{level:.34,rate},allowed);
 }
 const stop=()=>Object.values(tracks).forEach(audio=>audio.pause());
 for(const bank of ['portalBloop1','portalBloop2','gdUnlocked'])sound.prepareGame(bank);
 dialog.addEventListener('close',stop,{once:true});
 return {play,toggle(){muted=!muted;if(muted)stop();return muted}};
}

export async function mountBoard(dialog,{difficulty,sound}){
 const session=await gameSession();
 if(!dialog.open)return;
 const profile=session.playerProfile||{},style=lookClasses(equippedLook(session.wallet||{}));
 const fx=makeSounds(dialog,sound),listeners=new AbortController();
 const opts={mode:'classic',side:'w',clock:'3+2',difficulty};
 const q=sel=>dialog.querySelector(sel);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state,match,pos={},cells=new Map(),selected,busy=false,queued=false,flipped=false,view='setup',pending,expired=false;
 let clockMark=0,serverNow=0,lastTick=11,muted=false,drag=null,dialogSheet=null;
 dialog.innerHTML='<div class="gh-wrap"><header class="gh-head"><button data-back class="gh-icon" aria-label="Back to Games">'+ico('exit')+'</button><h2>'+gdText('Ghess!','gold')+'</h2><span data-clock-kind></span><button data-sound class="gh-icon" aria-label="Toggle chess sounds">'+ico('volume')+'</button></header><div class="gh-content"></div><div class="gh-problem" role="alert" hidden></div></div>';
 const root=q('.gh-content'),problem=q('.gh-problem'),label=q('[data-clock-kind]');
 const announce=message=>{const el=q('[data-status]');if(el)el.textContent=message};
 const delay=()=>reduced?0:175;
 function report(error){
  problem.hidden=false;problem.textContent=error.message+' ';
  const retry=document.createElement('button');retry.className='outline';retry.textContent='Sync board';retry.onclick=()=>request('read');problem.append(retry);
 }
 function setup(){
  view='setup';label.textContent='Geometry Chess';
  const {rating,wins,losses,draws}=state;
  const mode=opts.mode==='orbs';
  root.innerHTML=`<div class="gh-setup"><div class="gh-billboard"><div>${glyph('bn','gh-hero-n')}${glyph('wk','gh-hero-k')}</div>
    <div><strong>${gdText(rating+' Gelo')}</strong><p>${wins} wins · ${draws} draws · ${losses} losses</p></div></div>
   <div class="gh-field"><h3>Mode</h3><div class="gh-switch">${option('mode','classic',gdText('Classic'),opts.mode)}${option('mode','orbs',gdText('Orb Race'),opts.mode)}</div>
   <p>${mode?'Land on an orb for +'+bonusSeconds(opts.clock)+' seconds. Collect five or checkmate to win.':'Standard chess with castling, en passant and all four promotions.'}</p></div>
   <div class="gh-field"><h3>Opponent</h3><div class="gh-switch">${Object.entries(rivals).map(([id,b])=>option('difficulty',id,'<img src="/assets/faces/'+b.art+'.webp" alt="">'+gdText(b.level)+'<small>'+b.name+' · '+state.bots[id]+'</small>',opts.difficulty)).join('')}</div></div>
   <div class="gh-field"><h3>Clock</h3><div class="gh-switch gh-presets">${Object.entries(clocks).map(([id,[type]])=>option('clock',id,'<small>'+type+'</small><b>'+id+'</b>',opts.clock)).join('')}</div></div>
   <div class="gh-field"><h3>Play as</h3><div class="gh-switch gh-sides">${['w','random','b'].map(c=>option('side',c,(c==='random'?'':glyph(c+'p'))+(c==='random'?'Random':sideName(c)),opts.side)).join('')}</div></div>
   <div class="gh-start"><button class="outline" data-guide aria-label="Piece guide">${ico('info')}</button><button type="button" class="primary" data-begin>${ico('gamePlay')}${gdText('Play')}</button></div>
  </div>`;
 }
 function bar(side){
  const human=side===match.side,bot=rivals[match.difficulty];
  return `<div class="gh-player ${human?style:'gh-bot'}" data-side="${side}">
   <div class="gh-face">${glyph(side+'k')}${!human?'<img src="/assets/faces/'+bot.art+'.webp" alt="">':''}</div>
   <div class="gh-person"><strong></strong><small>${human?state.rating:state.bots[match.difficulty]} Gelo</small></div>
   <div class="gh-score"></div><time></time></div>`;
 }
 function setNames(){
  for(const line of root.querySelectorAll('[data-side]')){
   const human=line.dataset.side===match.side;
   line.querySelector('strong').textContent=human?profile.name||profile.username||'You':rivals[match.difficulty].name;
   if(human&&profile.avatarUrl){
    const img=new Image();img.alt='';img.src=profile.avatarUrl;img.onerror=()=>img.remove();line.querySelector('.gh-face').append(img);
   }
  }
 }
 function controls(){
  return '<div class="gh-tools"><button data-guide class="outline">'+ico('info')+' Pieces</button><button data-history class="outline">'+ico('roomTime')+' Moves</button>'+
   (match.end?'<button data-new class="primary">New game</button>':'<button class="outline" data-resign>'+ico('roomFlag')+' Resign</button>')+'</div>';
 }
 function board(){
  view='board';selected=null;
  const bottom=flipped?other(match.side):match.side;
  const squares=bottom==='w'?squareList:[...squareList].reverse();
  label.textContent=clocks[match.clock][0]+' · '+match.clock;
  root.innerHTML=`<div class="gh-match">${bar(other(bottom))}
   <div class="gh-frame"><div class="gh-board" role="group" aria-label="Chessboard">${squares.map((sq,i)=>
    '<button type="button" data-sq="'+sq+'" class="gh-tile '+((i+(i>>3))%2?'gh-dark':'')+'">'+(i%8===0?'<small class="gh-rank">'+sq[1]+'</small>':'')+(i>=56?'<small class="gh-file">'+sq[0]+'</small>':'')+'</button>').join('')}</div></div>
   ${bar(bottom)}<div class="gh-strip"><div><strong data-status role="status"></strong><small data-detail></small></div>
    <button class="gh-icon" data-flip aria-label="Flip board">${ico('roomRepeat')}</button></div>
   ${controls()}</div>`;
  setNames();cells=new Map(Array.from(root.querySelectorAll('[data-sq]'),el=>[el.dataset.sq,el]));
  draw();refresh();
 }
 function draw(){
  const last=match.moves.at(-1);
  for(const [sq,cell] of cells){
   const man=pos[sq],old=cell.querySelector('.gh-man');
   if(old?.dataset.piece!==man){old?.remove();if(man)cell.insertAdjacentHTML('beforeend',glyph(man))}
   cell.classList.toggle('gh-was',last?.from===sq||last?.to===sq);
   cell.classList.toggle('gh-check',state.check&&man===match.turn+'k');
   cell.classList.toggle('gh-orb',match.orbs.includes(sq)&&!man);
   cell.setAttribute('aria-label',sq+(man?' '+sideName(man[0])+' '+names[man[1]]+' ('+roles[man[1]]+')':'')+(match.orbs.includes(sq)?' jump orb':''));
  }
  select(null);
 }
 function select(sq){
  selected=sq;
  for(const [key,cell] of cells){
   const valid=sq&&state.legal.some(m=>m.startsWith(sq+key));
   cell.classList.toggle('gh-selected',key===sq);
   cell.classList.toggle('gh-target',!!valid&&!pos[key]);cell.classList.toggle('gh-capture',!!valid&&!!pos[key]);
   cell.setAttribute('aria-pressed',String(key===sq));
  }
  if(sq)announce(names[pos[sq][1]]+' · '+roles[pos[sq][1]]);
  else if(match)status();
 }
 function status(){
  const g=match,last=g.moves.at(-1),isMine=g.turn===g.side;
  const text=g.end?title(g.end):pending||!isMine?rivals[g.difficulty].name+' is thinking…':state.check?'Check! Your move':'Your move';
  announce(text);
  const strip=q('[data-detail]');
  if(strip)strip.textContent=g.end?g.end.reason+' · '+signed(g.end.delta)+' Gelo':
   (g.mode==='orbs'?'Orb Race · +'+bonusSeconds(g.clock)+'s per orb':'Classic')+(last?'   /   '+last.san:'   /   '+sideName(g.side)+' pieces');
 }
 function refresh(){
  if(!match||view!=='board')return;
  for(const row of root.querySelectorAll('[data-side]')){
   const side=row.dataset.side;
   row.dataset.moving=String(!match.end&&side===(pending?other(match.side):match.turn));
   row.querySelector('small').textContent=(side===match.side?state.rating:state.bots[match.difficulty])+' Gelo';
   const taken=match.moves.filter(m=>m.color===side&&m.captured);
   row.querySelector('.gh-score').innerHTML=match.mode==='orbs'?'<i></i>'+match.score[side]+' / '+orbGoal:
    taken.slice(-4).map(m=>glyph(other(side)+m.captured)).join('');
  }
  status();tick();
 }
 function tick(){
  if(view!=='board'||!match||!dialog.open||document.hidden)return;
  const elapsed=Math.max(0,serverNow+performance.now()-clockMark-match.since);
  for(const row of root.querySelectorAll('[data-side]')){
   const c=row.dataset.side;
   const ms=pending?pending[c]-(c!==match.side?performance.now()-pending.at:0):
    match.ms[c]-(match.turn===c&&!match.end?elapsed:0);
   const time=row.querySelector('time'),str=format(ms);
   if(time.textContent!==str)time.textContent=str;
   time.classList.toggle('gh-low',ms<10000&&!match.end);
   if(match.end||match.turn!==c||busy||pending)continue;
   if(ms>0&&ms<6000&&Math.ceil(ms/1000)<lastTick){lastTick=Math.ceil(ms/1000);fx.play('portalBloop1',1.65)}
   if(ms<=0&&!expired){expired=true;request('read')}
  }
 }
 function moveGraphic(move,dragged=false){
  const {from,to}=move,man=pos[from],target=cells.get(to);
  if(!man||!target)return;
  function slide(a,b,skip){
   const cell=cells.get(a),node=cell.querySelector('.gh-man'),dest=cells.get(b);
   if(!node)return;
   const victim=dest.querySelector('.gh-man');
   if(victim&&!reduced){
    victim.animate([{opacity:1},{opacity:0,scale:.4,rotate:'18deg'}],{duration:140,fill:'forwards'}).finished.then(()=>victim.remove()).catch(()=>{});
   }else victim?.remove();
   const origin=cell.getBoundingClientRect(),end=dest.getBoundingClientRect();
   dest.append(node);pos[b]=pos[a];delete pos[a];
   if(!skip&&!reduced){
    const dx=origin.x-end.x,dy=origin.y-end.y;
    node.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.38+'px,'+(dy*.38-(man[1]==='n'?16:4))+'px) scale(1.06)'},{transform:'none'}],{duration:170,easing:'ease-out'});
   }
  }
  const capture=pos[to]||man[1]==='p'&&from[0]!==to[0];
  if(capture&&!pos[to]){
   const ep=to[0]+from[1];delete pos[ep];cells.get(ep).querySelector('.gh-man')?.remove();
  }
  slide(from,to,dragged);
  if(man[1]==='k'&&Math.abs(from.charCodeAt(0)-to.charCodeAt(0))===2)slide((to[0]==='g'?'h':'a')+from[1],(to[0]==='g'?'f':'d')+from[1]);
  if(move.promotion){
   pos[to]=man[0]+move.promotion;
   target.querySelectorAll('.gh-man').forEach(el=>el.remove());
   target.insertAdjacentHTML('beforeend',glyph(pos[to]));
  }
  fx.play('move',capture?.81:1);
  if(move.orb||match.orbs.includes(to)){
   fx.play('portalBloop2',1.15);target.classList.remove('gh-orb');
   if(!reduced){
    const ring=document.createElement('i');ring.className='gh-pop';target.append(ring);
    ring.animate([{scale:.45,opacity:1},{scale:1.6,opacity:0}],380).finished.then(()=>ring.remove()).catch(()=>{});
   }
  }
  if(move.promotion)fx.play('gdUnlocked');
 }
 function sheet(title,body){
  dialogSheet?.close();
  const sub=document.createElement('dialog');
  sub.className='gh-sub';sub.innerHTML='<header><h3>'+gdText(title,'gold')+'</h3><button type="button" data-dismiss aria-label="Close">'+ico('x')+'</button></header>'+body;
  sub.querySelector('[data-dismiss]').onclick=()=>sub.close();
  sub.onclose=()=>{if(sub===dialogSheet)dialogSheet=null;sub.remove()};
  dialogSheet=sub;dialog.append(sub);sub.showModal();return sub;
 }
 function signed(n){return n>0?'+'+n:String(n)}
 function title(end){return !end.winner?'Draw':end.winner===match.side?'You win!':'Defeat'}
 function finished(){
  const e=match.end;
  const sub=sheet(title(e),`<div class="gh-end">${glyph((e.winner||match.side)+'k')}<strong>${e.reason}</strong><b>${state.rating} Gelo <em>${signed(e.delta)}</em></b><p>${rivals[match.difficulty].name} · ${state.bots[match.difficulty]} Gelo</p>
  <button class="primary" data-again>${gdText('Rematch')}</button><button class="outline" data-new>Change settings</button><button class="outline" data-dismiss>Review board</button></div>`);
  sub.querySelector('.gh-end [data-dismiss]').onclick=()=>sub.close();
 }
 async function request(op,extra={}){
  if(busy){if(op==='read')queued=true;return}
  busy=true;problem.hidden=true;dialog.setAttribute('aria-busy','true');
  const prev=match?.id,ply=match?.moves.length||0;
  const started=performance.now();
  try{
   const res=await fetch('/api/game?view=ghess',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,previous:prev||null,id:prev,ply,...extra}),signal:AbortSignal.timeout(12000)});
   const data=await res.json();
   if(!res.ok)throw Object.assign(Error(data.error||'Board unavailable.'),{status:res.status});
   if(!dialog.open)return;
   const g=data.game;
   const reset=op==='start'||g&&(!prev||prev!==g.id);
   if(!g||op==='read'&&(!prev||view==='setup')&&g.end){
    state=data;match=g;setup();return;
   }
   if(op==='move'&&performance.now()-started<delay())await sleep(delay()-(performance.now()-started));
   if(!dialog.open)return;
   const showEnd=g.end&&(!match?.end||prev!==g.id);
   if(op==='start'&&g.moves.length===1&&g.side==='b'){
    state=data;match=g;pos=pieces(startFen);flipped=false;clockMark=performance.now();serverNow=data.now;
    board();moveGraphic(g.moves[0]);await sleep(delay());
    if(!dialog.open)return;
   }
   const animate=!reset&&view==='board'&&g.moves.length===ply+(op==='move'?2:1);
   if(animate){
    moveGraphic(g.moves.at(-1));await sleep(delay());
    if(!dialog.open)return;
   }
   if(drag)cancelDrag();
   pending=null;clockMark=performance.now();serverNow=data.now;
   expired=false;lastTick=11;state=data;match=g;pos=pieces(g.fen);
   if(reset)flipped=false;
   Object.assign(opts,{difficulty:g.difficulty,side:g.side,mode:g.mode,clock:g.clock});
   if(reset||view!=='board'||g.end){board()}else{draw();refresh()}
   if(showEnd){
    if(g.end.reason==='Checkmate')fx.play('mate');
    else fx.play(g.end.winner===g.side?'gdUnlocked':'portalBloop1');
    finished();
   }else if(data.check&&!g.end)fx.play('portalBloop1',.76);
  }catch(error){
   pending=null;
   if(!dialog.open)return;
   if(match&&view==='board'){pos=pieces(match.fen);draw();refresh()}
   if(error.status===409&&op!=='read')queued=true;
   report(error);
  }finally{
   busy=false;dialog.removeAttribute('aria-busy');
   if(queued&&dialog.open){queued=false;void request('read')}
  }
 }
 function attempt(from,to,dragged=false){
  const valid=state.legal.filter(x=>x.startsWith(from+to));
  if(!valid.length)return;
  const commit=promotion=>{
   select(null);
   const ms=Math.max(0,match.ms[match.side]-(serverNow+performance.now()-clockMark-match.since));
   pending={...match.ms,[match.side]:ms,at:performance.now()};refresh();
   const m={from,to,promotion};moveGraphic(m,dragged);request('move',m);
  };
  if(valid.length===1)return commit();
  const sub=sheet('Promote',`<div class="gh-promotion">${valid.map(m=>'<button class="outline" data-promote="'+m[4]+'">'+glyph(match.side+m[4])+roles[m[4]]+'</button>').join('')}</div>`);
  sub.querySelectorAll('[data-promote]').forEach(b=>b.onclick=()=>{sub.close();if(!busy&&!match.end)commit(b.dataset.promote)});
 }
 const ready=()=>!busy&&problem.hidden&&view==='board'&&!match.end&&match.side===match.turn;
 function tap(sq){
  if(!ready())return;
  if(selected&&state.legal.some(x=>x.startsWith(selected+sq)))return attempt(selected,sq);
  select(selected!==sq&&pos[sq]?.[0]===match.side?sq:null);
 }
 function cancelDrag(){
  if(drag){drag.ghost?.remove();drag.node?.classList.remove('gh-lift');drag=null}
 }
 root.onpointerdown=e=>{
  const btn=e.target.closest('[data-sq]');
  if(!btn||!ready()||e.button!==0||!e.isPrimary)return;
  const sq=btn.dataset.sq;
  drag={sq,x:e.clientX,y:e.clientY,id:e.pointerId,node:btn.querySelector('.gh-man'),canLift:pos[sq]?.[0]===match.side};
  btn.setPointerCapture(e.pointerId);
 };
 root.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||!drag.canLift)return;
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
   select(drag.sq);
   const ghost=drag.node.cloneNode(true);ghost.classList.add('gh-drag');ghost.style.width=drag.node.offsetWidth+'px';dialog.append(ghost);
   drag.ghost=ghost;drag.node.classList.add('gh-lift');
  }
  if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
 };
 root.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {sq,ghost}=drag;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sq]')?.dataset.sq;
  cancelDrag();
  if(!ready()||!target)return;
  if(ghost)attempt(sq,target,true);else if(target===sq)tap(sq);
 };
 root.onpointercancel=cancelDrag;
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('sq'in d){if(e.detail===0)tap(d.sq);return;}
  if('back'in d){leave();return}
  if('sound'in d){muted=fx.toggle();b.innerHTML=ico(muted?'muted':'volume');b.setAttribute('aria-pressed',String(muted));return}
  if('guide'in d){
   sheet('Pieces',cards.map(id=>'<div class="gh-guide">'+glyph('w'+id)+'<div><strong>'+names[id]+' · '+roles[id]+'</strong><p>'+motion[id]+'</p></div></div>').join('')+
   '<p>Tap a piece and a square, or drag to move. In Orb Race, land on a glowing orb to collect it and gain time. Both orbs move after a pickup. Five orbs or checkmate wins.</p><p>Gelo changes after each game based on the strength of your opponent. Clocks keep running while you read.</p>');return
  }
  if('history'in d){
   const sub=sheet('Moves','<div class="gh-moves">'+(match.moves.map((m,i)=>(i%2?'':'<b>'+(1+i/2)+'</b>')+'<span>'+m.san+(m.orb?' ◆':'')+'</span>').join('')||'No moves yet.')+'</div>');
   sub.scrollTop=sub.scrollHeight;return;
  }
  if(busy)return;
  if(d.setting){opts[d.setting]=d.choice;setup();q('[data-setting="'+d.setting+'"][data-choice="'+d.choice+'"]').focus({preventScroll:true});return}
  if('begin'in d||'again'in d){dialogSheet?.close();request('start',opts);return}
  if('flip'in d){flipped=!flipped;board();return}
  if('new'in d){dialogSheet?.close();setup();return}
  if('resign'in d){
   const sub=sheet('Resign?','<p>This counts as a loss and changes your Gelo.</p><button class="primary" data-confirm>Resign game</button> <button class="outline" data-stay>Keep playing</button>');
   sub.querySelector('[data-confirm]').onclick=()=>{sub.close();request('resign')};
   sub.querySelector('[data-stay]').onclick=()=>sub.close();
  }
 };
 function leave(){
  if(!match||match.end||view!=='board'){dialog.close();return}
  const sub=sheet('Leave board?','<p>The clock keeps running. Open Ghess again to resume this game.</p><button class="outline" data-leave>Leave</button> <button class="primary" data-stay>Stay</button>');
  sub.querySelector('[data-leave]').onclick=()=>{sub.close();dialog.close()};
  sub.querySelector('[data-stay]').onclick=()=>sub.close();
 }
 dialog.oncancel=e=>{if(e.target===dialog){e.preventDefault();leave()}};
 const ticker=setInterval(tick,90);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='board'&&!match.end)request('read')},{signal:listeners.signal});
 dialog.addEventListener('close',()=>{listeners.abort();clearInterval(ticker);dialogSheet?.close();cancelDrag()},{once:true});
 await request('read');
}
