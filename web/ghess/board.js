import {trace,squareTrace} from './trace.js';
import {annotations,moveRows} from './notation.js';
import {pieceArt,geloIcon} from './pieces.js';
import {names,roles,clocks,rivals,orbGoal,bonusSeconds} from './rules.js';
import {equippedCube} from '../cube-catalog.js';
import {createVoice} from './banter.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {gameSession} from '../game-client.js';
import {audioPercent,onAudioLevels,toggleAudioChannel} from '../audio-levels.js';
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
const other=c=>c==='w'?'b':'w';
const sideName=c=>c==='w'?'White':'Black';
const option=(prop,value,label,current)=>'<button type="button" data-setting="'+prop+'" data-choice="'+value+'" aria-pressed="'+(current===value)+'">'+label+'</button>';
const cards=['p','n','b','r','q','k'];
const motion={p:'One forward, two on its first move. Captures diagonally.',n:'Two squares, then one across. Jumps over pieces.',b:'Moves diagonally any distance.',r:'Moves in a straight line along a row or file.',q:'Moves any distance straight or diagonally.',k:'Moves one square. Keep it out of check.'};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function makeSounds(dialog,sound){
 const tracks={};
 for(const key of ['move','mate','capture']){
  const clip=new Audio('/ghess/'+key+'.mp3');clip.preload='auto';clip.load();tracks[key]=clip;
 }
 const allowed=()=>dialog.open&&!document.hidden&&sound.enabled&&audioPercent('sfx')>0;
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
 return {play,stop};
}

const surfaces={gd:'GD',classic:'Classic',wood:'Wood'};
function preferredBoard(){
 try{const value=localStorage.getItem('gdk-board-theme');if(Object.hasOwn(surfaces,value))return value}catch{}
 return 'gd';
}
function bishopLean(g,square,bottom){
 const last=g?.moves.findLast(m=>m.to===square);
 if(last?.piece!=='b')return 0;
 return (last.to[0]>last.from[0]?25:-25)*(bottom==='w'?1:-1);
}
function threats(position,from,to,side,promotion){
 const king=Object.keys(position).find(key=>position[key]===other(side)+'k');
 if(!king)return {};
 const board={...position,[to]:promotion?side+promotion:position[from]};
 delete board[from];
 const result={};
 for(const [sq,man] of Object.entries(board)){
  if(man[0]!==side)continue;
  const dx=king.charCodeAt(0)-sq.charCodeAt(0),dy=king[1]-sq[1],a=Math.abs(dx),b=Math.abs(dy);
  if(man[1]==='p'&&a===1&&dy===(side==='w'?1:-1)||man[1]==='n'&&a*b===2)return {check:true};
  if(!(a===b&&'bq'.includes(man[1])||(!a||!b)&&'rq'.includes(man[1])))continue;
  const blockers=[];
  for(let i=1;i<Math.max(a,b);i++){
   const at=String.fromCharCode(sq.charCodeAt(0)+i*Math.sign(dx))+(+sq[1]+i*Math.sign(dy));
   if(board[at])blockers.push(board[at]);
  }
  if(!blockers.length)return {check:true};
  if(sq===to&&blockers.length===1&&blockers[0]===other(side)+'q')result.pin=true;
 }
 return result;
}
const expandIcon='<svg viewBox="0 0 24 24" width="25" fill="none" stroke="white" stroke-width="3" stroke-linejoin="round"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>';
export async function mountBoard(dialog,{difficulty='normal',sound,guest=false}){
 const session=await gameSession();
 if(!dialog.open)return;
 const profile=session.playerProfile||{},style=lookClasses(equippedLook(session.wallet||{}));
 const cube=equippedCube(session.wallet||{}).kit;
 const fx=makeSounds(dialog,sound),listeners=new AbortController(),voice=createVoice();
 const opts={mode:'classic',opponent:'bot',side:'w',clock:'3+2',difficulty};
 const q=sel=>dialog.querySelector(sel);
 const grades=annotations(dialog);
 let returnView='setup';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state,match,pos={},cells=new Map(),selected,busy=false,queued=false,flipped=false,view='setup',pending,expired=false;
 let clockMark=0,serverNow=0,lastTick=11,drag=null,dialogSheet=null;
 let theme=preferredBoard(),invite,banter=true,line='',polling=false,nextPoll=0;
 const glyph=(key,extra='',kit)=>'<span class="gh-man '+extra+'" data-piece="'+key+'">'+pieceArt(key[1],key[0],kit??(view==='board'?match?.cubes?.[key[0]]:cube))+'</span>';
 const botName=()=>rivals[match.difficulty].level;
 const foe=()=>match.opponent?.name||botName();
 const theirRating=()=>match.opponent?.rating??state.bots[match.difficulty];
 const controlsFull=document.fullscreenEnabled&&!document.fullscreenElement?'<button data-full class="gh-icon" aria-label="Toggle full screen">'+expandIcon+'</button>':'';
 dialog.innerHTML=`<div class="gh-wrap"><header class="gh-head"><button data-back class="gh-icon" aria-label="Back to Games">${ico('exit')}</button><h2>${gdText('Ghess!','gold')}</h2><span data-clock-kind></span>
  <div class="gh-quick">${controlsFull}<button data-sound class="gh-icon" aria-label="Toggle chess sounds">${ico('volume')}</button></div></header>
  <div class="gh-content"></div><div class="gh-problem" role="alert" hidden></div></div>`;
 const speaker=q('[data-sound]');
 function syncSpeaker(){
  const enabled=sound.enabled&&audioPercent('sfx')>0;
  speaker.innerHTML=ico(enabled?'volume':'muted');
  speaker.setAttribute('aria-pressed',String(enabled));
  speaker.setAttribute('aria-label',enabled?'Mute sound effects':'Enable sound effects');
  if(!enabled)fx.stop();
 }
 syncSpeaker();
 const unsubscribe=onAudioLevels(syncSpeaker);
 dialog.addEventListener('close',unsubscribe,{once:true});
 document.addEventListener('gdlb-game-sound',syncSpeaker,{signal:listeners.signal});
 const root=q('.gh-content'),problem=q('.gh-problem'),label=q('[data-clock-kind]');
 const announce=message=>{const el=q('[data-status]');if(el)el.textContent=message};
 const delay=()=>reduced?0:205;
 function report(error){
  problem.hidden=false;problem.textContent=error.message+' ';
  const retry=document.createElement('button');retry.className='outline';retry.textContent='Sync board';retry.onclick=()=>request('read');problem.append(retry);
 }
 function squares(bottom,preview=false,frame=null,last=null,ply=0){
  const initial=pieces(frame?.fen||startFen),list=bottom==='w'?squareList:[...squareList].reverse();
  return `<div class="gh-frame" data-theme="${theme}"><div class="gh-board" ${preview?'aria-hidden="true"':'role="group" aria-label="Chessboard"'}>${list.map((sq,i)=>{
   const content=(i%8===0?'<small class="gh-rank">'+sq[1]+'</small>':'')+(i>=56?'<small class="gh-file">'+sq[0]+'</small>':'');
   const cell=' class="gh-tile '+((i+(i>>3))%2?'gh-dark':'')+((frame?.orbs.includes(sq))?' gh-orb':'')+'"';
   if(frame){
    const key=initial[sq],piece=key?glyph(key,'',match.cubes?.[key[0]]||'1'):'';
    const lean=key?.[1]==='b'?bishopLean({moves:match.moves.slice(0,ply+1)},sq,bottom):0;
    const role=squareTrace(sq,last);
    const highlight=role?' data-trace="'+role+'"':'';
    return '<div data-square="'+sq+'" style="--lean:'+lean+'deg"'+highlight+cell+'>'+content+piece+'</div>';
   }
   if(preview)return '<div'+cell+'>'+content+(initial[sq]?glyph(initial[sq],'',initial[sq][0]===bottom?cube:'1'):'')+'</div>';
   return '<button type="button" data-sq="'+sq+'"'+cell+'>'+content+'</button>';
  }).join('')}${frame?trace(last,bottom,last.insight):''}</div></div>`;
 }
 function themeRow(){
  return '<div class="gh-switch gh-themes">'+Object.entries(surfaces).map(([key,title])=>option('theme',key,'<i data-theme="'+key+'"></i>'+title,theme)).join('')+'</div>';
 }
 function clockText(id){
  const [type,seconds,inc]=clocks[id];
  return type+' · '+seconds/60+' min'+(inc?' + '+inc+'s':'');
 }
 function setup(){
  view='setup';invite=null;pending=null;label.textContent='Geometry Chess';
  const {rating,wins,losses,draws}=state;
  const bottom=opts.side==='b'?'b':'w';
  root.innerHTML=`<div class="gh-setup gh-layout">
   <div class="gh-preview">${squares(bottom,true)}</div>
   <div class="gh-panel">
    <div class="gh-record"><strong>${geloIcon()}${gdText(rating+' Gelo','gold')}</strong>${match?.end&&match.moves.length?'<button class="gh-last-review" data-review>Last review</button>':'<span>'+wins+' wins · '+draws+' draws · '+losses+' losses</span>'}</div>
    <div class="gh-switch gh-rival" role="group" aria-label="Opponent">${option('opponent','bot','Play a bot',opts.opponent)}${option('opponent','friend',ico('roomFriends')+' Invite a friend',opts.opponent)}</div>
    ${opts.opponent==='friend'?'<p class="gh-info">Create a link for a friend who has unlocked Puzzle Games. Both players play for Gelo. The clock starts when they join.</p>':`<div class="gh-switch gh-difficulty">${Object.entries(rivals).map(([id,b])=>option('difficulty',id,'<img src="/assets/faces/'+b.art+'.webp" alt="">'+gdText(b.level),opts.difficulty)).join('')}</div>`}
    <div class="gh-field"><h3>Board style</h3>${themeRow()}</div>
    <div class="gh-field"><h3>Play as</h3><div class="gh-switch gh-sides">${['w','random','b'].map(c=>option('side',c,c==='random'?'Random':glyph(c+'p')+sideName(c),opts.side)).join('')}</div></div>
    <button type="button" class="gh-clock-select" data-clocks>${ico('roomTime')}<span>${clockText(opts.clock)}</span><small>Change</small></button>
    <div class="gh-start"><button class="gh-icon" data-guide aria-label="How to play">${ico('info')}</button><button type="button" data-begin>${ico('gamePlay')}${gdText(opts.opponent==='friend'?'Create link':'Play')}</button></div>
   </div></div>`;
 }
 function waiting(){
  view='waiting';label.textContent=clockText(invite.clock);
  const link=new URL('/?enter=1#challenge/'+invite.code,location.origin);
  root.innerHTML=`<div class="gh-wait gh-panel">${ico('roomFriends')}<h2>${gdText('Invite a friend','gold')}</h2>
    <p>Give this link to one friend. The first person to accept plays ${invite.side==='random'?'a random side':sideName(other(invite.side))}.</p>
    <input readonly aria-label="Private invite link"><button data-copy>Copy link</button>
    <p role="status">Waiting for your friend · <span data-expiry></span></p>
    <button class="outline" data-cancel>Cancel invite</button></div>`;
  q('input').value=link.href;tick();
 }
 function bar(side){
  const human=side===match.side,bot=rivals[match.difficulty];
  return `<div class="gh-player ${human?style:match.opponent?lookClasses(match.opponent.look):'gh-bot'}" data-side="${side}">
   <div class="gh-face">${glyph(side+'p')}${!human&&!match.opponent?'<img src="/assets/faces/'+bot.art+'.webp" alt="">':''}</div>
   <div class="gh-person"><strong></strong><small>${geloIcon()}<span></span></small></div>
   <div class="gh-score"></div><time></time></div>`;
 }
 function setNames(){
  for(const row of root.querySelectorAll('[data-side]')){
   const human=row.dataset.side===match.side;
   row.querySelector('strong').textContent=human?profile.name||profile.username||'You':foe();
   const avatar=human?profile.avatarUrl:match.opponent?.avatarUrl;
   if(avatar){
    const img=new Image();img.alt='';img.src=avatar;img.onerror=()=>img.remove();row.querySelector('.gh-face').append(img);
   }
  }
 }
 function controls(){
  return '<div class="gh-tools"><button data-guide>'+ico('info')+' Pieces</button><button data-history>'+ico('roomTime')+(match.end&&match.moves.length?' Review':' Moves')+'</button>'+
   (match.end?(guest?'<button data-back>Close</button>':'<button data-new>New game</button>'):'<button data-resign>'+ico('roomFlag')+' Resign</button>')+'</div>';
 }
 function board(){
  view='board';selected=null;invite=null;
  const bottom=flipped?other(match.side):match.side;
  label.textContent=clockText(match.clock);
  root.innerHTML=`<div class="gh-match gh-layout">
   ${squares(bottom)}
   <div class="gh-panel">
    ${bar(other(bottom))}
    ${match.opponent?'<div class="gh-online"><span>Private match</span><button data-report>Report cheating</button></div>':
     '<div class="gh-talk"><span data-chat aria-live="polite"></span><button data-voice aria-label="Toggle bot chat"></button></div>'}
    <div class="gh-log"><div><b>Moves</b><span>White</span><span>Black</span></div><section></section></div>
    <div class="gh-strip"><div><strong data-status role="status"></strong><small data-detail></small></div>
     <button class="gh-icon" data-flip aria-label="Flip board">${ico('roomRepeat')}</button></div>
    ${bar(bottom)}
    ${controls()}
   </div></div>`;
  setNames();cells=new Map(Array.from(root.querySelectorAll('[data-sq]'),el=>[el.dataset.sq,el]));
  draw();refresh();speak();
 }
 function speak(text){
  if(match.opponent)return;
  if(text!==undefined)line=text;
  const el=q('[data-chat]');if(!el)return;
  const toggle=q('[data-voice]');toggle.textContent=banter?'Mute':'Chat on';
  el.textContent=banter?(line||'Thinking…'):'Bot chat off';
  if(text&&banter&&!reduced)el.animate([{opacity:.1,transform:'translateX(-5px)'},{opacity:1,transform:'none'}],160);
 }
 function movesLog(){
  const log=q('.gh-log section');if(!log)return;
  if(!match.moves.length)log.innerHTML='<p>Tap a piece, then a highlighted square. You can also drag.</p>';
  else if(match.end)grades.list(match,log);
  else moveRows(log,match.moves);
  log.scrollTop=log.scrollHeight;
 }
 function gameReview(index){
  if(!match?.end||!match.moves.length)return;
  dialogSheet?.close();
  if(view==='review'){grades.choose(index);return}
  returnView=view;view='review';label.textContent='Game review';
  const bottom=flipped?other(match.side):match.side;
  grades.review(match,root,index,(frame,move,ply)=>squares(bottom,true,frame,move,ply));
 }
 function closeReview(){
  grades.leave();
  if(returnView==='setup')setup();else board();
 }
 function draw(){
  const last=match.moves.at(-1);
  for(const [sq,cell] of cells){
   const man=pos[sq],old=cell.querySelector('.gh-man');
   if(old?.dataset.piece!==man){old?.remove();if(man)cell.insertAdjacentHTML('beforeend',glyph(man))}
   if(man?.[1]==='b')cell.style.setProperty('--lean',bishopLean(match,sq,flipped?other(match.side):match.side)+'deg');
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
  if(sq){
   announce(names[pos[sq][1]]+' · '+roles[pos[sq][1]]);
   q('[data-detail]').textContent=state.legal.some(m=>m.startsWith(sq))?motion[pos[sq][1]]:'No legal moves. Try another piece.';
  }
  else if(match)status();
 }
 function status(){
  const g=match,last=g.moves.at(-1),isMine=g.turn===g.side;
  const text=g.end?title(g.end):pending||!isMine?g.opponent?'Their move':botName()+' is thinking…':state.check?'Check! Protect your king':'Your move';
  announce(text);
  const strip=q('[data-detail]');
  if(strip)strip.textContent=g.end?g.end.reason+' · '+signed(g.end.delta)+' Gelo':
   (g.mode==='orbs'?'First to five orbs · +'+bonusSeconds(g.clock)+'s each':sideName(g.side)+' pieces')+(last?' · '+roles[last.piece]+' to '+last.to:' · White moves first');
 }
 function refresh(){
  if(!match||view!=='board')return;
  for(const row of root.querySelectorAll('[data-side]')){
   const side=row.dataset.side;
   row.dataset.moving=String(!match.end&&side===(pending?other(match.side):match.turn));
   row.querySelector('small span:last-child').textContent=(side===match.side?state.rating:theirRating())+' Gelo';
   const taken=match.moves.filter(m=>m.color===side&&m.captured);
   row.querySelector('.gh-score').innerHTML=match.mode==='orbs'?'<i></i>'+match.score[side]+' / '+orbGoal:
    taken.slice(-4).map(m=>glyph(other(side)+m.captured)).join('');
  }
  movesLog();status();tick();
 }
 function tick(){
  if(view==='waiting'){
   const remaining=invite.expires-(serverNow+performance.now()-clockMark);
   const el=q('[data-expiry]');if(el)el.textContent=format(remaining);
   if(remaining<=0&&!busy&&!document.hidden)request('read');
   return;
  }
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
   if(man[1]==='b'){
    const sign=flipped?match.side==='w'?-1:1:match.side==='w'?1:-1;
    dest.style.setProperty('--lean',sign*(b[0]>a[0]?25:-25)+'deg');
   }
   if(victim&&!reduced){
    victim.classList.add('gh-victim');
    victim.animate([{opacity:1},{opacity:0,scale:.4,rotate:'18deg'}],{duration:140,fill:'forwards'}).finished.then(()=>victim.remove()).catch(()=>{});
   }else victim?.remove();
   const origin=cell.getBoundingClientRect(),end=dest.getBoundingClientRect();
   dest.append(node);pos[b]=pos[a];delete pos[a];
   if(!skip&&!reduced){
    const dx=origin.x-end.x,dy=origin.y-end.y;
    node.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.38+'px,'+(dy*.38-(man[1]==='n'?16:4))+'px) scale(1.06)'},{transform:'none'}],{duration:195,easing:'ease-out'});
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
  fx.play('move');
  if(capture)fx.play('capture');
  if(!reduced){
   const count=capture||move.promotion?16:6,unit=target.offsetWidth;
   const colors=move.promotion?['#fff5b1','#ffbb1d']:capture?['white','#ffde40','#ff6633']:['#51f9ff','#fff'];
   const burst=document.createElement('div');burst.className='gh-burst';target.append(burst);
   for(let i=0;i<count;i++){
    const dot=document.createElement('i'),angle=(i+Math.random()*.7)*Math.PI*2/count;
    const distance=(.23+Math.random()*.29)*(capture?1.75:1)*unit;
    dot.style.background=colors[i%colors.length];
    burst.append(dot);
    dot.animate([{opacity:1,transform:'scale(.5)'},{opacity:1,offset:.3},{opacity:0,transform:'translate('+Math.cos(angle)*distance+'px,'+Math.sin(angle)*distance+'px) rotate(170deg) scale(.2)'}],
     {duration:capture?430:340,delay:dragged?0:90,fill:'both',easing:'ease-out'});
   }
   setTimeout(()=>burst.remove(),580);
  }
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
  const sub=sheet(title(e),`<div class="gh-end">${geloIcon(e.delta)}<strong>${e.reason}</strong>
   <b>${state.rating} Gelo <em class="${e.delta<0?'gh-minus':''}">${signed(e.delta)}</em></b><p></p>
   ${match.moves.length?'<button class="primary" data-review>Game review</button><small data-analysis-status>Analyzing moves…</small>':''}
   ${guest?'':match.opponent?'<button class="primary" data-new>New challenge</button>':'<button class="outline" data-again>Rematch</button><button class="outline" data-new>Change settings</button>'}
   <button class="outline" data-dismiss>View board</button></div>`);
  sub.querySelector('p').textContent=foe()+' · '+theirRating()+' Gelo';
  sub.querySelector('.gh-end [data-dismiss]').onclick=()=>sub.close();
 }
 function reportMatch(){
  const target=match.opponent.id,id=match.id;
  const sub=sheet('Report cheating','<form class="gh-report"><label>What happened?<textarea required minlength="8" maxlength="430" rows="4" placeholder="Tell us what you saw"></textarea></label><p role="status">This sends the match ID and your description for review.</p><button class="primary">Send report</button></form>');
  const form=sub.querySelector('form'),send=form.querySelector('button');
  form.onsubmit=async e=>{
   e.preventDefault();if(send.disabled)return;send.disabled=true;
   try{
    const details='Ghess '+id+' · '+form.querySelector('textarea').value;
    const res=await fetch('/api/game?view=fair-play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'report',target,details})});
    const result=await res.json();
    if(!result.received)throw Error(result.error||'Unable to save your report.');
    form.textContent='Report received. Thank you.';
   }catch(error){form.querySelector('p').textContent=error.message;send.disabled=false}
  };
 }
 async function send(op,extra={}){
  const id=match?.id,ply=match?.moves.length||0;
  const res=await fetch('/api/game?view=ghess',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,previous:id||null,id,ply,...extra}),signal:AbortSignal.timeout(12000)});
  const data=await res.json();
  if(!res.ok)throw Object.assign(Error(data.error||'Board unavailable.'),{status:res.status});
  return data;
 }
 async function poll(){
  if(polling||busy||document.hidden||performance.now()<nextPoll||!dialog.open||
    !(view==='waiting'||view==='board'&&match?.opponent&&!match.end))return;
  polling=true;
  const previous=match,room=invite;
  try{
   const data=await send('poll',{code:room?.code});
   if(!dialog.open||previous!==match||room!==invite||busy)return;
   if(data.unchanged||data.invite?.code&&data.invite.code===invite?.code){
    clockMark=performance.now();serverNow=data.now;problem.hidden=true;
   }else await request('sync',{},data);
  }catch(error){
   if(dialog.open&&!busy&&previous===match&&room===invite)report(error);
  }finally{
   nextPoll=performance.now()+(problem.hidden?50:1800);
   polling=false;
  }
 }
 async function request(op,extra={},snapshot){
  if(busy){if(op==='read')queued=true;return}
  busy=true;problem.hidden=true;dialog.setAttribute('aria-busy','true');
  const prev=match?.id,ply=match?.moves.length||0,started=performance.now();
  try{
   const data=snapshot||await send(op,extra);
   if(!dialog.open)return;
   const received=performance.now();
   if(data.invite){
    invite=data.invite;clockMark=received;serverNow=data.now;waiting();return;
   }
   const g=data.game,reset=!!g&&(!prev||prev!==g.id);
   if(reset)grades.stop();
   if(!g||!guest&&g.end&&(view==='setup'||op==='cancel'||view==='waiting'&&op==='read')){
    state=data;match=g;setup();return;
   }
   if(op==='move'&&received-started<delay())await sleep(delay()-(received-started));
   if(!dialog.open)return;
   const showEnd=g.end&&(!match?.end||prev!==g.id);
   if(reset&&!g.opponent)line=voice(g,data.bots[g.difficulty],'hello');
   if(op==='start'&&g.moves.length===1&&g.side==='b'){
    state=data;match=g;pos=pieces(startFen);flipped=false;clockMark=received;serverNow=data.now;
    board();moveGraphic(g.moves[0]);await sleep(delay());
    if(!dialog.open)return;
   }
   const animate=!reset&&view==='board'&&g.moves.length===ply+(op==='move'?2:1);
   if(animate){
    moveGraphic(g.moves.at(-1));await sleep(delay());
    if(!dialog.open)return;
   }
   if(drag)cancelDrag();
   pending=null;clockMark=received;serverNow=data.now;nextPoll=0;
   expired=false;lastTick=11;state=data;match=g;pos=pieces(g.fen);
   if(reset)flipped=false;
   Object.assign(opts,{opponent:g.opponent?'friend':'bot',difficulty:g.difficulty,side:g.side,mode:'classic',clock:g.clock});
   if(reset||view!=='board'||g.end){board()}else{draw();refresh()}
   if(showEnd){
    if(!g.opponent)speak(voice(g,theirRating(),'end'));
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
   const m={from,to,promotion};
   if(!match.opponent&&banter){
    const reply=voice(match,theirRating(),'move',{...m,piece:pos[from][1],captured:pos[to]?.[1],orb:match.orbs.includes(to),time:ms,...threats(pos,from,to,match.side,promotion)});
    if(reply)speak(reply);
   }
   moveGraphic(m,dragged);request('move',m);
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
  if('sound'in d){
   if(!sound.enabled){sound.toggle();if(!audioPercent('sfx'))toggleAudioChannel('sfx')}
   else toggleAudioChannel('sfx');
   return;
  }
  if('guide'in d){
   sheet('Pieces',cards.map(id=>'<div class="gh-guide">'+glyph('w'+id)+'<div><strong>'+names[id]+' · '+roles[id]+'</strong><p>'+motion[id]+'</p></div></div>').join('')+
   '<p>Tap a piece and a square, or drag to move. Checkmate the crowned cube to win.</p><p>Gelo changes after each game based on the strength of your opponent. Clocks keep running while you read.</p>');return
  }
  if('closeReview'in d){closeReview();return}
  if('retryAnalysis'in d){grades.retry();return}
  if('ply'in d){gameReview(Number(d.ply));return}
  if('review'in d||'history'in d&&match?.end&&match.moves.length){gameReview();return}
  if('history'in d){
   const sub=sheet('Moves','<div class="gh-moves"></div>');
   const rows=sub.querySelector('.gh-moves');
   if(match.moves.length)moveRows(rows,match.moves);
   else rows.textContent='No moves yet.';
   sub.scrollTop=sub.scrollHeight;return;
  }
  if('voice'in d){banter=!banter;speak();return}
  if('full'in d){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else document.documentElement.requestFullscreen().catch(()=>{});
   return;
  }
  if('report'in d){reportMatch();return}
  if(busy)return;
  if('clocks'in d){
   const sub=sheet('Choose a clock','<p>Each player starts with the same time. A bonus adds seconds after every move.</p><div class="gh-switch gh-presets">'+Object.entries(clocks).map(([id,[type,seconds,plus]])=>option('clock',id,'<b>'+type+'</b><span>'+seconds/60+' min</span><small>'+(plus?'+'+plus+' sec per move':'No bonus')+'</small>',opts.clock)).join('')+'</div>');
   sub.querySelector('[aria-pressed=true]').focus();return;
  }
  if('copy'in d){
   const input=q('input');
   if(!navigator.clipboard){input.select();b.textContent='Select and copy link';return}
   input.select();
   navigator.clipboard?.writeText(input.value).then(()=>{b.textContent='Link copied!'}).catch(()=>{b.textContent='Select and copy link'});
   return;
  }
  if('cancel'in d){request('cancel',{code:invite.code});return}
  if(d.setting){
   if(d.setting==='theme'){
    theme=d.choice;
    try{localStorage.setItem('gdk-board-theme',theme)}catch{}
   }else opts[d.setting]=d.choice;
   if(d.setting==='clock')dialogSheet?.close();
   const scroll=dialog.scrollTop;
   setup();dialog.scrollTop=scroll;
   q(d.setting==='clock'?'[data-clocks]':'[data-setting="'+d.setting+'"][data-choice="'+d.choice+'"]')?.focus({preventScroll:true});
   return;
  }
  if('begin'in d||'again'in d){dialogSheet?.close();request('begin'in d&&opts.opponent==='friend'?'invite':'start',opts);return}
  if('flip'in d){flipped=!flipped;board();return}
  if('new'in d){dialogSheet?.close();setup();return}
  if('resign'in d){
   const sub=sheet('Resign?','<p>This counts as a loss and changes your Gelo.</p><button class="primary" data-confirm>Resign game</button> <button class="outline" data-stay>Keep playing</button>');
   sub.querySelector('[data-confirm]').onclick=()=>{sub.close();request('resign')};
   sub.querySelector('[data-stay]').onclick=()=>sub.close();
  }
 };
 function leave(){
  if(view==='review'){closeReview();return}
  if(view==='waiting'){dialog.close();return}
  if(!match||match.end||view!=='board'){dialog.close();return}
  const sub=sheet('Leave board?','<p>The clock keeps running. '+(guest?'Use the same invitation link':'Open Ghess again')+' to resume.</p><button class="outline" data-leave>Leave</button> <button class="primary" data-stay>Stay</button>');
  sub.querySelector('[data-leave]').onclick=()=>{sub.close();dialog.close()};
  sub.querySelector('[data-stay]').onclick=()=>sub.close();
 }
 dialog.oncancel=e=>{if(e.target===dialog){e.preventDefault();leave()}};
 const ticker=setInterval(tick,100),sync=setInterval(poll,150);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='board'&&!match.end)request('read')},{signal:listeners.signal});
 dialog.addEventListener('close',()=>{listeners.abort();clearInterval(ticker);clearInterval(sync);if(controlsFull&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});dialogSheet?.close();cancelDrag()},{once:true});
 await request('read');
}
