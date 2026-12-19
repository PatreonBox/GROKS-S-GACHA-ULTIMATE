import {startFen,pieces,bishopLean,squares as drawSquares} from './board-view.js';
import {annotations,moveRows} from './notation.js';
import {pieceArt,geloIcon} from './pieces.js';
import {names,roles,clocks,rivals,orbGoal,bonusSeconds} from './rules.js';
import {equippedCube} from '../cube-catalog.js';
import {createVoice} from './banter.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {gameSession} from '../game-client.js';
import * as release from './creators.js';
import {client,historyReader,explore} from './controls.js';
import {audioPercent,onAudioLevels,toggleAudioChannel} from '../audio-levels.js';
import {lowDetail,ultraPerformance} from '../render-quality.js';
import {equippedLook,lookClasses} from '../profile-cosmetics.js';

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
 const trial=release,bots=trial?.all||rivals,narrate=trial?.narrator();
 const pref=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('ghess-'+key))??fallback}catch{return fallback}};
 const prefs={review:!!pref('review',false),targets:!!pref('targets',true),premoves:!!pref('premoves',true)};
 const plans=[];
 let settling=false,replyInFlight=null;
 if(!Object.hasOwn(bots,difficulty))difficulty='normal';
 dialog.classList.toggle('gh-trial',!!trial);
 const remembered={bot:'normal',coach:'doggie'};
 const category=id=>trial.creator(id)?'coach':'bot';
 const opts={mode:'classic',opponent:category(difficulty),side:'w',clock:'3+2',difficulty};
 const q=sel=>dialog.querySelector(sel);
 if(trial)dialog.ghPortrait=trial.face;
 const transfer=client(session,prefs,guest,listeners.signal);
 dialog.explore=explore;
 const grades=annotations(dialog);
 let returnView='setup';
 const reduced=ultraPerformance()||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state,match,pos={},cells=new Map(),selected,busy=false,queued=false,resigning=null,flipped=false,view='setup',pending,expired=false;
 let clockMark=0,serverNow=0,lastTick=11,drag=null,dialogSheet=null;
 let theme=preferredBoard(),invite,banter=true,line='',polling=false,nextPoll=0;
 const glyph=(key,extra='',kit)=>'<span class="gh-man '+extra+'" data-piece="'+key+'">'+pieceArt(key[1],key[0],kit??(view==='board'?match?.cubes?.[key[0]]:cube))+'</span>';
 const botName=()=>bots[match.difficulty]?.level||'Bot';
 const foe=()=>match.opponent?.name||botName();
 const theirRating=()=>match.opponent?.rating??state.bots[match.difficulty];
 const controlsFull=document.fullscreenEnabled&&!document.fullscreenElement?'<button data-full class="gh-icon" aria-label="Toggle full screen">'+expandIcon+'</button>':'';
 dialog.innerHTML=`<div class="gh-wrap"><header class="gh-head"><button data-back class="gh-icon" aria-label="Back to Games">${ico('exit')}</button><h2>${gdText('Ghess!','gold')}</h2><span data-clock-kind></span><span data-position-label></span>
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
 const arrows=trial?.arrowTool(root,listeners.signal);
 const chat=trial?.chatBox({root,dialog,getGame:()=>match,foe,sheet,send,narrate});
 const summary=()=>live.failed?'Tap to retry':match.moves.slice(-2).map((m,i,arr)=>m.san+' '+(live.grades[match.moves.length-arr.length+i]?.label||'…')).join(' · ');
 const heard=new Set();let resumeAt=0;
 const live=trial?.liveReview(()=>{
  if(view!=='board'||!match||match.end||match.opponent||!prefs.review)return;
  movesLog();positionMeter();
  const rows=dialogSheet?.querySelector('.gh-moves');
  if(rows){moveRows(rows,match.moves,live.grades,live.failed);markRows(rows)}
  const last=q('[data-grade-summary]');
  if(last)last.textContent=summary();
 },(game,i,grade)=>{
  if(!dialog.open||view!=='board'||game.id!==match?.id||!studying()||!trial.creator(game.difficulty))return;
  if(i<resumeAt||heard.has(i)||i<match.moves.length-2||match.moves[i]?.san!==game.moves[i]?.san)return;
  heard.add(i);
  speak(narrate(match,'grade',{...match.moves[i],label:grade.label}));
 });
 const reaction=(g,rating,event,move)=>trial?.creator(g.difficulty)?narrate(g,event,move):voice(g,rating,event,move);
 const studying=()=>!!(trial&&prefs.review&&match&&!match.opponent&&!match.end);
 function preferences(){
  const locked=view!=='setup';
  const practice=locked?!match?.opponent:['bot','coach'].includes(opts.opponent);
  return trial.setting('targets','Legal dots',prefs.targets,locked)+trial.setting('premoves','Premoves',prefs.premoves,locked)+
   (practice?trial.setting('review','Move review each turn',prefs.review,locked):'');
 }
 dialog.onchange=e=>{
  const key=e.target.dataset.pref;if(!trial||!Object.hasOwn(prefs,key))return;
  if(view!=='setup'||busy){e.target.checked=prefs[key];return}
  prefs[key]=e.target.checked;
  try{localStorage.setItem('ghess-'+key,JSON.stringify(prefs[key]))}catch{}

 };
 const announce=message=>{const el=q('[data-status]');if(el)el.textContent=message};
 const delay=()=>reduced?0:lowDetail()?105:145;
 function report(error){
  problem.hidden=false;problem.textContent=error.message+' ';
  const retry=document.createElement('button');retry.className='outline';retry.textContent='Sync board';retry.onclick=()=>request('read');problem.append(retry);
 }
 const squares=(...args)=>drawSquares({theme,cube,match,glyph},...args);
 function themeRow(){
  return '<div class="gh-switch gh-themes">'+Object.entries(surfaces).map(([key,title])=>option('theme',key,'<i data-theme="'+key+'"></i>'+title,theme)).join('')+'</div>';
 }
 function clockText(id){
  const [type,seconds,inc]=clocks[id];
  return type+' · '+seconds/60+' min'+(inc?' + '+inc+'s':'');
 }
 function setup(){
  view='setup';plans.length=0;
  for(const k of Object.keys(prefs))prefs[k]=!!pref(k,k!=='review');
  q('[data-position-label]').textContent='';invite=null;pending=null;arrows?.reset();live?.stop();label.textContent='Geometry Chess';
  const {rating,wins,losses,draws}=state;
  const bottom=opts.side==='b'?'b':'w';
  remembered[category(opts.difficulty)]=opts.difficulty;
  root.innerHTML=`<div class="gh-setup gh-layout">
   <div class="gh-preview">${squares(bottom,true)}</div>
   <div class="gh-panel">
    <div class="gh-record"><strong>${geloIcon()}${gdText(rating+' Gelo','gold')}</strong>${match?.end&&match.moves.length?'<button class="gh-last-review" data-review>Last review</button>':'<span>'+wins+' wins · '+draws+' draws · '+losses+' losses</span>'}</div>
    <div class="gh-switch gh-rival" role="group" aria-label="Opponent">
     ${option('opponent','bot','Bots',opts.opponent)}${option('opponent','coach','Coaches',opts.opponent)}
     ${option('opponent','friend','Friend',opts.opponent)}${option('opponent','quick','Quick match',opts.opponent)}
    </div>
    ${opts.opponent==='quick'?'<p class="gh-info">Find a player on the same clock. After 12 seconds you can practice with a coach near your Gelo.</p>':
     opts.opponent==='friend'?'<p class="gh-info">Invite a friend who has unlocked Puzzle Games. Play for Gelo once they join.</p>':
     trial.choices(opts.difficulty)+(opts.opponent==='coach'?'<p class="gh-practice-note">Coach practice · Your Gelo stays the same.</p>':'')}
    <div class="gh-field"><h3>Board style</h3>${themeRow()}</div>
    ${opts.opponent==='quick'?'':`<div class="gh-field"><h3>Play as</h3><div class="gh-switch gh-sides">${['w','random','b'].map(c=>option('side',c,c==='random'?'Random':glyph(c+'p')+sideName(c),opts.side)).join('')}</div></div>`}
    ${trial?'<div class="gh-prefs">'+preferences()+'</div>':''}
    <button type="button" class="gh-clock-select" data-clocks>${ico('roomTime')}<span>${clockText(opts.clock)}</span><small>Change</small></button>
    <div class="gh-start"><button class="gh-icon" data-guide aria-label="How to play">${ico('info')}</button><button type="button" data-begin>${ico('gamePlay')}${gdText(opts.opponent==='friend'?'Create link':opts.opponent==='quick'?'Find match':'Play')}</button></div>
   </div></div>`;
 }
 function waiting(){
  view='waiting';q('[data-position-label]').textContent='';label.textContent=clockText(invite.clock);
  if(invite.quick){root.innerHTML=trial.searchPanel(label.textContent);tick();return}
  const link=new URL('/ghess/play/challenge/'+invite.code,location.origin);
  const local=false;
  if(local)link.port=link.port==='4173'?'4174':'4173';
  root.innerHTML=`<div class="gh-wait gh-panel">${ico('roomFriends')}<h2>${gdText('Invite a friend','gold')}</h2>
    ${local?'<p>Open this link on this computer to play both sides.</p><button class="primary" data-other>Open second seat</button>':`<p>Give this link to one friend. The first person to accept plays ${invite.side==='random'?'a random side':sideName(other(invite.side))}.</p>`}
    <input readonly aria-label="Private invite link"><button data-copy>Copy link</button>
    <p role="status">Waiting for your friend · <span data-expiry></span></p>
    <button class="outline" data-cancel>Cancel invite</button></div>`;
  if(local)q('[data-other]').onclick=()=>window.open(link.href,'_blank','noopener');
  q('input').value=link.href;tick();
 }
 function bar(side){
  const human=side===match.side,bot=bots[match.difficulty];
  return `<div class="gh-player ${human?style:match.opponent?lookClasses(match.opponent.look):'gh-bot'}" data-side="${side}">
   <div class="gh-face">${glyph(side+'p')}${!human&&!match.opponent?trial?trial.icon(match.difficulty):'<img src="/assets/faces/'+bot.art+'.webp" alt="">':''}</div>
   <div class="gh-person"><strong></strong><small>${geloIcon()}<span></span></small></div>
   <div class="gh-score"></div><time></time></div>`;
 }
 function setNames(){
  for(const row of root.querySelectorAll('[data-side]')){
   const human=row.dataset.side===match.side;
   row.querySelector('strong').textContent=human?profile.name||profile.username||'You':foe()+(match.opponent?'':trial.creator(match.difficulty)?' · Coach':' · Bot');
   const avatar=human?profile.avatarUrl:match.opponent?.avatarUrl;
   if(avatar){
    const img=new Image();img.alt='';img.src=avatar;img.onerror=()=>img.remove();row.querySelector('.gh-face').append(img);
   }
  }
 }
 const readFrame=historyReader();
 let browse=null;
 const showing=()=>browse?.frame||match;
 const atPly=()=>browse?.count??match.moves.length;
 function timeline(){
  return '<nav class="gh-timeline" aria-label="Move history">'+
   [['first','Starting position','M5 4v16 M18 5l-8 7 8 7'],['prev','Previous move','M16 5l-8 7 8 7'],['next','Next move','M8 5l8 7-8 7']].map(([id,name,path],i)=>
    (i===2?'<output data-steps></output>':'')+'<button type="button" data-seek="'+id+'" aria-label="'+name+'" title="'+name+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg></button>').join('')+
    '<button type="button" data-seek="live" aria-label="Return to live position">Live</button></nav>';
 }
 function markRows(log){
  if(!log||match.end)return;
  const count=atPly();
  const children=log.querySelectorAll(':scope > span, :scope > button');
  children.forEach((item,i)=>{
   if(item.tagName==='SPAN'){
    item.tabIndex=0;item.setAttribute('role','button');
    item.setAttribute('aria-label','Show '+(i%2?'Black':'White')+' move '+(1+(i>>1))+', '+match.moves[i].san);
   }
   item.dataset.showMove=String(i+1);
   if(i+1===count)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');
  });
  if(log.matches('.gh-log section')){
   if(!browse)log.scrollTop=log.scrollHeight;
   else if(!count)log.scrollTop=0;
   else if(children[count-1]){
    const a=log.getBoundingClientRect(),b=children[count-1].getBoundingClientRect();
    if(b.top<a.top||b.bottom>a.bottom)log.scrollTop+=b.top-a.top-(a.height-b.height)/2;
   }
  }
 }
 function syncHistory(){
  const nav=q('.gh-timeline');if(!nav)return;
  const now=atPly(),end=match.moves.length;
  q('.gh-match').classList.toggle('gh-past',!!browse);
  nav.querySelector('[data-steps]').textContent=now+' / '+end;
  for(const b of nav.querySelectorAll('button')){
   const goLive=b.dataset.seek==='live';
   b.disabled=goLive?!browse:b.dataset.seek==='next'?now>=end:!now;
   if(goLive)b.textContent=browse?'Live +'+(end-now):'Live';
  }
 }
 function seek(action){
  if(view!=='board'||!match||match.end||pending||settling||!dialog.open)return;
  const count=atPly(),length=match.moves.length;
  const next=action==='first'?0:action==='prev'?Math.max(0,count-1):action==='next'?Math.min(count+1,length):action==='live'?length:Number(action);
  if(!Number.isInteger(next)||next<0||next>length)return;
  if(dialogSheet?.open&&dialogSheet.querySelector('.gh-moves'))dialogSheet.close();
  if(next===count)return;
  const last=showing().moves.at(-1);
  cancelDrag();arrows?.clear();
  try{browse=next===length?null:{count:next,frame:readFrame(match,next)}}catch{browse=null;announce('Move unavailable');return}
  const focus=document.activeElement?.dataset?.showMove;
  for(const cell of cells.values())for(const el of cell.querySelectorAll('.gh-man'))el.getAnimations().forEach(a=>a.cancel());
  draw();refresh();
  if(focus)q('.gh-log [data-show-move="'+focus+'"]')?.focus({preventScroll:true});
  const step=next===count-1?last:next===count+1?showing().moves.at(-1):null;
  if(step&&!reduced){
   const f=next<count?step.to:step.from,t=next<count?step.from:step.to,dir=(flipped?other(match.side):match.side)==='w'?1:-1;
   const dest=cells.get(t),size=dest.getBoundingClientRect();
   const x=dir*(f.charCodeAt(0)-t.charCodeAt(0))*size.width,y=dir*(t[1]-f[1])*size.height;
   dest.querySelector('.gh-man')?.animate([{transform:'translate3d('+x+'px,'+y+'px,0)'},{transform:'none'}],{duration:110,easing:'ease-out'});
  }
 }
 dialog.addEventListener('click',e=>{
  const el=e.target.closest('[data-seek],[data-show-move]');
  if(!el||el.disabled||!match||match.end||view!=='board')return;
  e.stopImmediatePropagation();seek(el.dataset.seek??el.dataset.showMove);
 },{capture:true,signal:listeners.signal});
 dialog.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!dialog.open||view!=='board'||!match||match.end||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable="true"]'))return;
  const chip=e.target.closest('[data-show-move]');
  if(chip&&['Enter',' '].includes(e.key)){e.preventDefault();seek(chip.dataset.showMove);return}
  if(dialogSheet?.open)return;
  const dir={ArrowLeft:'prev',ArrowRight:'next',Home:'first',End:'live'}[e.key];
  if(dir){e.preventDefault();e.stopPropagation();seek(dir)}
 },{signal:listeners.signal});

 function controls(){
  return '<div class="gh-tools"><button data-guide>'+ico('info')+' Pieces</button><button data-history>'+ico('roomTime')+(match.end&&match.moves.length?' Review':' Moves')+'</button>'+
   (match.end?(guest?'<button data-back>Close</button>':'<button data-new>New game</button>'):'<button data-resign>'+ico('roomFlag')+' Resign</button>')+'</div>';
 }
 function board(){
  cancelDrag();view='board';selected=null;invite=null;
  const bottom=flipped?other(match.side):match.side;
  label.textContent=clockText(match.clock);
  root.innerHTML=`<div class="gh-match gh-layout">
   ${squares(bottom)}
   <div class="gh-panel">
    ${bar(other(bottom))}
    ${chat?.enabled(match)?`<div class="gh-talk gh-messenger"><span data-message aria-live="polite"></span><button data-convo>Chat</button>${match.opponent?'<button data-report>Report</button>':''}</div>`:match.opponent?'<div class="gh-online"><span>Private match</span><button data-report>Report cheating</button></div>':
     '<div class="gh-talk"><span data-chat aria-live="polite"></span><button data-voice aria-label="Toggle bot chat"></button></div>'}
    <div class="gh-log"><div><b>Moves</b><span>White</span><span>Black</span></div><section></section></div>
    ${match.end?'':timeline()}
    <div class="gh-strip"><div><strong data-status role="status"></strong><small data-detail></small></div>
     ${trial?`<div class="gh-annotate"><button type="button" data-draw aria-label="Draw arrows" title="Draw arrows" aria-pressed="${arrows.drawing}"><svg viewBox="0 0 30 30"><path d="M5 25V10H23M16 3L24 10L16 17"/></svg></button><button type="button" data-coach aria-label="Board settings">${ico('settings')||'⚙'}</button></div>`:''}
     <button class="gh-icon" data-flip aria-label="Flip board">${ico('roomRepeat')}</button></div>
    ${bar(bottom)}
    ${controls()}
   </div></div>`;
  if(trial)q('.gh-match .gh-board').insertAdjacentHTML('beforeend','<div class="gh-evalbar" role="meter" aria-label="White position" aria-valuemin="0" aria-valuemax="100"><i></i></div>');
  setNames();cells=new Map(Array.from(root.querySelectorAll('[data-sq]'),el=>[el.dataset.sq,el]));
  chat?.sync();draw();refresh();if(!trial)speak();
  live?.update(match,studying());
 }
 function speak(text){
  if(match.opponent)return;
  if(chat){if(text)chat.post('bot',text);return}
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
  else if(studying())moveRows(log,match.moves,live.grades,live.failed);
  else moveRows(log,match.moves);
  if(match.end)log.scrollTop=log.scrollHeight;else {markRows(log);syncHistory()}
 }
 function gameReview(index){
  if(!match?.end||!match.moves.length)return;
  dialogSheet?.close();
  if(view==='review'){grades.choose(index);return}
  returnView=view;view='review';q('[data-position-label]').textContent='';label.textContent='Game review';
  const bottom=flipped?other(match.side):match.side;
  grades.review(match,root,index,(frame,move,ply)=>squares(bottom,true,frame,move,ply));
 }
 function closeReview(){
  grades.leave();
  if(returnView==='setup')setup();else board();
 }
 // A piece node is authoritative for one tile only. Never wait for an
 // animation callback to remove a captured piece from the live board.
 function reconcile(cell,man){
  const men=cell.getElementsByClassName('gh-man');
  let keep;
  for(let i=men.length-1;i>=0;i--){
   const el=men[i];
   if(!keep&&man&&el.dataset.piece===man)keep=el;
   else el.remove();
  }
  if(man&&!keep)cell.insertAdjacentHTML('beforeend',glyph(man));
  return keep||men[0];
 }
 function draw(){
  const frame=showing(),last=frame.moves.at(-1),display=browse?pieces(frame.fen):planned();
  for(const [sq,cell] of cells){
   const man=display[sq];
   if(browse)cell.setAttribute('aria-disabled','true');else cell.removeAttribute('aria-disabled');
   reconcile(cell,man);
   if(man?.[1]==='b')cell.style.setProperty('--lean',bishopLean(frame,sq,flipped?other(match.side):match.side)+'deg');
   cell.classList.toggle('gh-was',last?.from===sq||last?.to===sq);
   cell.classList.toggle('gh-check',(browse?frame.check:state.check)&&man===frame.turn+'k');
   cell.classList.toggle('gh-orb',frame.orbs.includes(sq)&&!man);
   const description=sq+(man?' '+sideName(man[0])+' '+names[man[1]]+' ('+roles[man[1]]+')':'')+(frame.orbs.includes(sq)?' jump orb':'');
   if(cell.getAttribute('aria-label')!==description)cell.setAttribute('aria-label',description);
  }
  select(null);
  if(trial)trial.paintPlans(cells,browse?[]:plans);
 }
 function select(sq){
  selected=sq;
  const targets=sq&&!canPlan()&&(!trial||prefs.targets)?new Set(state.legal.filter(m=>m.startsWith(sq)).map(m=>m.slice(2,4))):null;
  for(const [key,cell] of cells){
   const valid=targets?.has(key);
   cell.classList.toggle('gh-selected',key===sq);
   cell.classList.toggle('gh-target',!!valid&&!pos[key]);cell.classList.toggle('gh-capture',!!valid&&!!pos[key]);
   const pressed=String(key===sq);if(cell.getAttribute('aria-pressed')!==pressed)cell.setAttribute('aria-pressed',pressed);
  }
  arrows?.show(flipped?other(match.side):match.side);
  if(sq&&canPlan()){
   const man=planned()[sq];announce('Premove · '+(roles[man?.[1]]||'Choose a piece'));
   q('[data-detail]').textContent='Choose a destination';
  }else if(sq&&pos[sq]){
   announce(names[pos[sq][1]]+' · '+roles[pos[sq][1]]);
   q('[data-detail]').textContent=state.legal.some(m=>m.startsWith(sq))?motion[pos[sq][1]]:'No legal moves. Try another piece.';
  }
  else if(match)status();
 }
 function status(){
  const g=match,last=g.moves.at(-1),isMine=g.turn===g.side;
  if(browse){
   const m=browse.frame.moves.at(-1);
   announce(m?(1+((browse.count-1)>>1))+(m.color==='b'?'... ':'. ')+m.san+' · Replay':'Starting position');
   const grade=studying()?live.grades[browse.count-1]?.label:null;
   q('[data-detail]').textContent=(grade?grade+' · ':'')+(isMine?'Your clock is running':'Opponent’s clock is running')+(plans.length?' · '+plans.length+' queued':'');
   return;
  }
  const text=g.end?title(g.end):pending||!isMine?g.opponent?'Their move':botName()+' is thinking…':state.check?'Check! Protect your king':'Your move';
  announce(trial&&!g.end?sideName(pending?other(g.side):g.turn)+' · '+text:text);
  const strip=q('[data-detail]');
  if(strip)strip.textContent=g.end?g.end.reason+(g.practice?' · Practice':' · '+signed(g.end.delta)+' Gelo'):
   (g.mode==='orbs'?'First to five orbs · +'+bonusSeconds(g.clock)+'s each':sideName(g.side)+' pieces')+(last?' · '+roles[last.piece]+' to '+last.to:' · White moves first');
  if(plans.length&&!g.end&&strip){
   const clear=document.createElement('button');clear.type='button';clear.dataset.clearPlans='';
   clear.textContent='Clear all ('+plans.length+')';
   clear.title=plans.map(m=>m.from+' → '+m.to).join('  ·  ');
   const undo=document.createElement('button');undo.type='button';undo.dataset.undoPlan='';
   undo.textContent='Undo '+plans.at(-1).from+' → '+plans.at(-1).to;
   strip.replaceChildren(undo,clear);return;
  }
  if(studying()&&match.moves.length){
   const detail=q('[data-detail]');
   if(detail){
    const btn=document.createElement('button');btn.dataset.gradeSummary='';btn.type='button';
    btn.textContent=summary();
    detail.replaceChildren(btn);
   }
  }
 }
 function positionMeter(){
  const bar=q('.gh-evalbar');
  if(!bar||!match)return;
  const cp=studying()?live.grades[atPly()-1]?.whiteAfter:null;
  const material=Object.values(browse?pieces(browse.frame.fen):pos).reduce((n,k)=>n+(k[0]==='w'?1:-1)*({p:1,n:3,b:3,r:5,q:9,k:0}[k[1]]||0),0);
  const value=Number.isFinite(cp)?cp/100:material;
  const pct=match.end?(!match.end.winner?50:match.end.winner==='w'?100:0):Math.round(50+48*Math.tanh(value/5));
  const name=value>0?'White':value<0?'Black':'Even';
  const magnitude=Math.abs(value)>250?'mate':Math.abs(value).toFixed(Number.isFinite(cp)?1:0);
  const caption=match.end?match.end.winner?sideName(match.end.winner)+' wins':'Draw':
   (Number.isFinite(cp)?'Eval':'Material')+' · '+name+(value?' +'+magnitude:'');
  bar.title=caption;bar.dataset.bottom=flipped?other(match.side):match.side;
  bar.setAttribute('aria-valuenow',String(pct));bar.setAttribute('aria-valuetext',caption);
  bar.firstChild.style.height=pct+'%';
  const el=q('[data-position-label]');if(el)el.textContent=caption;
 }
 function refresh(){
  if(!match||view!=='board')return;
  for(const row of root.querySelectorAll('[data-side]')){
   const side=row.dataset.side;
   row.dataset.moving=String(!match.end&&side===(pending?other(match.side):match.turn));
   row.querySelector('small span:last-child').textContent=(side===match.side?state.rating:theirRating())+(trial&&side!==match.side&&!match.opponent&&trial.creator(match.difficulty)?' Elo':' Gelo')+(trial?' · '+sideName(side):'');
   const taken=showing().moves.filter(m=>m.color===side&&m.captured);
   row.querySelector('.gh-score').innerHTML=match.mode==='orbs'?'<i></i>'+showing().score[side]+' / '+orbGoal:
    taken.slice(-4).map(m=>glyph(other(side)+m.captured)).join('');
  }
  movesLog();positionMeter();status();tick();
 }
 function tick(){
  if(view==='waiting'){
   const remaining=invite.expires-(invite.quick?33000:0)-(serverNow+performance.now()-clockMark);
   const el=q('[data-expiry]');if(el)el.textContent=format(remaining);
   if(remaining<=0&&!busy&&!document.hidden&&problem.hidden)invite.quick?request('fallback',{code:invite.code}):request('read');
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
  const ep=man[1]==='p'&&from[0]!==to[0]&&!pos[to],capture=Boolean(pos[to]||ep);
  const duration=plans.length?Math.min(72,delay()):delay();
  const animate=duration>0&&!document.hidden;
  const castle=man[1]==='k'&&Math.abs(from.charCodeAt(0)-to.charCodeAt(0))===2;
  // Read layout once, before modifying the board, even for castling.
  const size=animate?target.getBoundingClientRect():null;
  const dir=(flipped?other(match.side):match.side)==='w'?1:-1;
  function slide(a,b,skip,promotion){
   const source=cells.get(a),dest=cells.get(b),piece=pos[a];
   if(!piece||!source||!dest)return;
   const node=reconcile(source,piece);
   // An immediate recapture or premove can arrive mid-slide.
   node.getAnimations().forEach(anim=>anim.cancel());
   reconcile(dest,null);
   if(piece[1]==='b')dest.style.setProperty('--lean',dir*(b[0]>a[0]?25:-25)+'deg');
   delete pos[a];pos[b]=promotion?piece[0]+promotion:piece;
   if(promotion){node.remove();reconcile(dest,pos[b])}
   else dest.append(node);
   if(!skip&&animate){
    const dx=dir*(a.charCodeAt(0)-b.charCodeAt(0))*size.width;
    const dy=dir*(b[1]-a[1])*size.height;
    const visual=promotion?dest.querySelector('.gh-man'):node;
    visual.animate([{transform:'translate3d('+dx+'px,'+dy+'px,0)'},{transform:'none'}],
     {duration,easing:'cubic-bezier(.2,.65,.28,1)'});
   }
  }
  if(ep){
   const sq=to[0]+from[1];delete pos[sq];reconcile(cells.get(sq),null);
  }
  slide(from,to,dragged,move.promotion);
  if(castle)slide((to[0]==='g'?'h':'a')+from[1],(to[0]==='g'?'f':'d')+from[1],false);
  fx.play('move');
  if(capture)fx.play('capture');
  // Use a single lightweight flash instead of a second piece or many particles.
  if(animate&&!lowDetail()&&(capture||move.promotion)){
   target.querySelector('.gh-burst')?.remove();
   const ring=document.createElement('div');ring.className='gh-burst';ring.setAttribute('aria-hidden','true');
   ring.style.cssText='inset:7%;width:86%;height:86%;box-sizing:border-box;border:3px solid #ffe77b;border-radius:50%';
   target.append(ring);
   const flash=ring.animate([{opacity:.85,transform:'scale(.65)'},{opacity:0,transform:'scale(1.12)'}],
    {duration:180,easing:'ease-out'});
   flash.oncancel=flash.onfinish=()=>ring.remove();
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
   ${match.opponent?'<button class="outline" data-report>Report player</button>':''}
   <button class="outline" data-dismiss>View board</button></div>`);
  sub.querySelector('p').textContent=foe()+' · '+theirRating()+' Gelo';
  sub.querySelector('.gh-end [data-dismiss]').onclick=()=>sub.close();
 }
 function reportMatch(){
  if(!match?.opponent)return;
  const id=match.id;
  const sub=sheet('Report player',`<form class="gh-report"><label>Reason<select name="category"><option>Cheating</option><option>Abusive chat</option><option>Stalling</option><option>Other</option></select></label>
   <label>What happened?<textarea required minlength="8" maxlength="430" rows="4" placeholder="Include a move number or an example."></textarea></label>
   <p role="status">Your description and the game replay go to the game owner. Chat isn’t included.</p>
   <button class="primary">Send report</button></form>`);
  const form=sub.querySelector('form'),send=form.querySelector('button');
  form.onsubmit=async e=>{
   e.preventDefault();if(send.disabled)return;send.disabled=true;
   try{
    const details=form.querySelector('textarea').value,category=form.elements.category.value;
    const res=await fetch('/api/game?view=fair-play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'chess',id,category,details})});
    const result=await res.json();
    if(!result.received)throw Error(result.error||'Unable to save your report.');
    form.textContent='Report received. Thank you.';
   }catch(error){form.querySelector('p').textContent=error.message;send.disabled=false}
  };
 }
 async function send(op,extra={}){
  const id=match?.id,ply=match?.moves.length||0;
  return transfer({op,previous:id||null,id,ply,...extra});
 }
 async function poll(){
  if(polling||busy||document.hidden||performance.now()<nextPoll||!dialog.open||
    !(view==='waiting'||view==='board'&&match?.opponent&&!match.end))return;
  polling=true;
  const previous=match,room=invite;
  try{
   const data=await send('poll',{code:room?.code,chatSeq:match?.chatSeq});
   if(!dialog.open||previous!==match||room!==invite||busy)return;
   if(data.unchanged||data.invite?.code&&data.invite.code===invite?.code){
    clockMark=performance.now();serverNow=data.now;problem.hidden=true;
   }else if(match&&data.game?.id===match.id&&!data.game.end&&match.moves.length===data.game.moves.length){
    if((data.game.chatSeq||0)>(match.chatSeq||0)){match.messages=data.game.messages;match.chatSeq=data.game.chatSeq;chat?.refresh()}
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
   if(g&&trial){
    const theirs=g.opponent,bot=bots[g.difficulty];
    g.players={
     [g.side]:{name:profile.name||profile.username||'Player',avatar:profile.avatarUrl||'',rating:data.rating-(g.end?.delta||0)},
     [other(g.side)]:{name:theirs?.name||bot?.level||'Bot',avatar:theirs?.avatarUrl||'',bot:theirs?null:g.difficulty,rating:(theirs?.rating??data.bots[g.difficulty])+(trial.creator(g.difficulty)&&!theirs?0:g.end?.delta||0)}
    };
   }
   if(g?.testPrefs||g?.lockedPrefs)Object.assign(prefs,g.testPrefs||g.lockedPrefs);
   if(!reset&&g?.opponent&&match?.messages?.length&&(match.chatSeq||0)>(g.chatSeq||0)){g.messages=match.messages;g.chatSeq=match.chatSeq}
   if(reset||g?.end||!g||data.invite)plans.length=0;
   if(reset||!g||g.end||browse&&browse.count>=g.moves.length)browse=null;
   if(reset){heard.clear();resumeAt=g.moves.length;grades.stop();arrows?.reset();live?.stop()}
   if(g?.end)live?.stop();
   if(g&&g.moves.length!==ply)arrows?.clear();
   if(!g||!guest&&g.end&&(view==='setup'||op==='cancel'||view==='waiting'&&op==='read')){
    state=data;match=g;setup();return;
   }
   if(op==='move'&&!g.testPrefs&&received-started<delay())await sleep(delay()-(received-started));
   if(!dialog.open)return;
   const showEnd=g.end&&(!match?.end||prev!==g.id);
   if(reset&&!g.opponent)line=reaction(g,data.bots[g.difficulty],'hello');
   if((op==='start'||op==='fallback')&&g.moves.length===1&&g.side==='b'){
    state=data;match=g;pos=pieces(startFen);flipped=false;clockMark=received;serverNow=data.now;
    board();moveGraphic(g.moves[0]);await sleep(delay());
    if(!dialog.open)return;
   }
   const animate=!browse&&!reset&&view==='board'&&g.moves.length===ply+(op==='move'?2:1);
   if(animate&&!plans.length){
    settling=true;
    moveGraphic(g.moves.at(-1));await sleep(delay());
    if(!dialog.open)return;
   }
   if(animate&&plans.length)fx.play(g.moves.at(-1).captured?'capture':'move');
   if(drag)cancelDrag();
   pending=null;settling=false;clockMark=received;serverNow=data.now;nextPoll=0;
   expired=false;lastTick=11;state=data;match=g;pos=pieces(g.fen);
   if(reset)flipped=false;
   Object.assign(opts,{opponent:g.opponent?'friend':category(g.difficulty),difficulty:g.difficulty,side:g.side,mode:'classic',clock:g.clock});
   if(reset||view!=='board'||g.end){board()}else{draw();refresh()}
   if(chat){
    chat.sync();
    if(reset&&!g.opponent)speak(line);
    if(!reset&&!g.opponent&&g.moves.length>ply){
     for(let i=ply;i<g.moves.length;i++){
      const m=g.moves[i],human=m.color===g.side;
      if(!human&&!trial.creator(g.difficulty))continue;
      if(g.end&&!m.promotion)continue;
      if(m.gift&&i>0&&trial.creator(g.difficulty)&&m.captured!=='r'){
       speak(narrate(g,'grade',{...g.moves[i-1],label:'Blunder'}));continue;
      }
      const fork=human&&m.piece==='n'&&Object.entries(pos).filter(([sq,man])=>
       man[0]!==g.side&&'qrkb'.includes(man[1])&&Math.abs((sq.charCodeAt(0)-m.to.charCodeAt(0))*(sq[1]-m.to[1]))===2).length>=2;
      const text=reaction(g,theirRating(),human?'move':'botMove',{...m,time:g.ms[m.color],fork,premove:human&&extra.premove,check:/[+#]/.test(m.san)});
      if(text){
       speak(text);
       if(m.promotion||m.flags?.includes('e')||fork||m.captured==='q'||m.captured==='r')heard.add(i);
      }
     }
    }
    live.update(g,studying());
   }
   if(showEnd){
    if(!g.opponent)speak(reaction(g,theirRating(),'end'));
    if(g.end.reason==='Checkmate')fx.play('mate');
    else fx.play(g.end.winner===g.side?'gdUnlocked':'portalBloop1');
    finished();
   }else if(data.check&&!g.end)fx.play('portalBloop1',.76);
  }catch(error){
   pending=null;settling=false;plans.length=0;
   if(!dialog.open)return;
   if(match&&view==='board'){pos=pieces(match.fen);draw();refresh()}
   if(error.status===409&&op!=='read')queued=true;
   report(error);
  }finally{
   busy=false;dialog.removeAttribute('aria-busy');
   // A move can still be animating or waiting for a bot reply on confirmation.
   const quit=resigning;resigning=null;
   if(quit&&dialog.open&&match?.id===quit&&!match.end){queued=false;void request('resign')}
   else if(queued&&dialog.open){queued=false;void request('read')}
   else if(!dataError())continueGame();
  }
 }
 function dataError(){return !dialog.open||!problem.hidden||view!=='board'||!match||match.end}
 function continueGame(){
  if(busy||dataError())return;
  if(!match.opponent&&!match.practice&&match.mode==='classic'&&dialog.practiceEnabled?.()){
   void request('practice');return;
  }
  if(match.turn===match.side&&plans.length){
   const m=trial.nextPlan(plans,pos,state.legal);
   trial.paintPlans(cells,browse?[]:plans);
   if(!m){draw();announce('Premove canceled · Your move');return}
   attempt(m.from,m.to,false,m);
  }else if(match.turn!==match.side&&!match.opponent&&match.testPrefs&&!replyInFlight){
   // Return the confirmed human move immediately, even if the engine is
   // still calculating. Ignore a stale reply after a resign or rematch.
   const id=match.id,ply=match.moves.length;
   const current=()=>dialog.open&&match?.id===id&&!match.end&&match.moves.length===ply;
   const job=replyInFlight=send('reply');
   job.then(data=>{
    if(!current())return;
    if(busy)queued=true;
    else if(data.game?.end||data.game?.moves.length>ply)void request('reply',{},data);
   }).catch(e=>{if(current()){plans.length=0;report(e)}}).finally(()=>{
    if(replyInFlight===job)replyInFlight=null;
    if(!dataError()&&match.id!==id)continueGame();
   });
  }
 }
 function canPlan(){
  return !!(!browse&&trial&&prefs.premoves&&!settling&&match&&view==='board'&&!match.end&&problem.hidden&&(pending||match.turn!==match.side));
 }
 const planned=()=>plans.length?trial.preview(pos,plans):pos;
 function clearPlans(){
  if(!plans.length)return;
  plans.length=0;cancelDrag();draw();
 }
 root.addEventListener('gh-cancel-plans',clearPlans,{signal:listeners.signal});
 function plan(from,to){
  if(plans.length>=5){select(null);announce('Five premoves queued');return}
  const m=trial.planMove(planned(),match.side,from,to,match.fen.split(' ')[2],plans);
  if(!m){select(null);announce('Try another premove');return}
  plans.push(m);draw();
 }
 function attempt(from,to,dragged=false,automatic=null){
  if(browse&&!automatic)return;
  const valid=state.legal.filter(x=>x.startsWith(from+to));
  if(!valid.length)return;
  const commit=promotion=>{
   select(null);
   const ms=Math.max(0,match.ms[match.side]-(serverNow+performance.now()-clockMark-match.since));
   pending={...match.ms,[match.side]:ms,at:performance.now()};refresh();
   const m={from,to,promotion,...(automatic?{premove:true}:{})};
   if(!trial&&!match.opponent&&banter){
    const reply=voice(match,theirRating(),'move',{...m,piece:pos[from][1],captured:pos[to]?.[1],orb:match.orbs.includes(to),time:ms,...threats(pos,from,to,match.side,promotion)});
    if(reply)speak(reply);
   }
   if(!browse){
    moveGraphic(m,dragged||!!automatic);
    if(automatic)draw();
   }
   request('move',m);
  };
  if(automatic)return commit(automatic.promotion);
  if(valid.length===1)return commit();
  const sub=sheet('Promote',`<div class="gh-promotion">${valid.map(m=>'<button class="outline" data-promote="'+m[4]+'">'+glyph(match.side+m[4])+roles[m[4]]+'</button>').join('')}</div>`);
  sub.querySelectorAll('[data-promote]').forEach(b=>b.onclick=()=>{sub.close();if(!busy&&!match.end)commit(b.dataset.promote)});
 }
 const ready=()=>!browse&&!busy&&problem.hidden&&view==='board'&&!!match&&!match.end&&match.side===match.turn;
 function tap(sq){
  if(browse)return;
  if(canPlan()){
   const own=planned()[sq]?.[0]===match.side;
   if(selected&&selected!==sq&&!own)return plan(selected,sq);
   select(own&&sq!==selected?sq:null);return;
  }
  if(!ready())return;
  if(selected&&state.legal.some(x=>x.startsWith(selected+sq)))return attempt(selected,sq);
  select(selected!==sq&&pos[sq]?.[0]===match.side?sq:null);
 }
 function cancelDrag(){
  if(drag){drag.ghost?.remove();drag.node?.classList.remove('gh-lift');drag=null}
 }
 root.onpointerdown=e=>{
  const btn=e.target.closest('[data-sq]');
  if(!btn||(!ready()&&!canPlan())||e.button!==0||!e.isPrimary)return;
  const sq=btn.dataset.sq;
  const planning=canPlan(),man=(planning?planned():pos)[sq];
  let node=btn.querySelector('.gh-man');
  if(planning&&man?.[0]===match.side&&node?.dataset.piece!==man){
   const temp=document.createElement('div');temp.innerHTML=glyph(man);node=temp.firstElementChild;
  }
  drag={sq,x:e.clientX,y:e.clientY,id:e.pointerId,planning,node,canLift:!!node&&man?.[0]===match.side};
  btn.setPointerCapture(e.pointerId);
 };
 root.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||!drag.canLift)return;
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
   select(drag.sq);
   const ghost=drag.node.cloneNode(true);ghost.classList.add('gh-drag');ghost.setAttribute('aria-hidden','true');
   ghost.style.cssText='top:0;left:0;pointer-events:none;will-change:transform';ghost.style.width=(drag.node.offsetWidth||cells.get(drag.sq).offsetWidth*.78)+'px';dialog.append(ghost);
   drag.ghost=ghost;drag.node.classList.add('gh-lift');
  }
  if(drag.ghost)drag.ghost.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) translate(-50%,-60%) scale(1.12)';
 };
 root.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {sq,ghost,planning}=drag;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sq]')?.dataset.sq;
  cancelDrag();
  if(!target||planning!==canPlan())return;
  if(planning){
   if(ghost&&target!==sq)plan(sq,target);else if(target===sq)tap(sq);
  }else if(ready()){
   if(ghost)attempt(sq,target,true);else if(target===sq)tap(sq);
  }
 };
 const interruptDrag=e=>{if(drag&&(!('pointerId'in e)||drag.id===e.pointerId)){cancelDrag();if(view==='board')select(null)}};
 root.onpointercancel=interruptDrag;
 root.addEventListener('lostpointercapture',interruptDrag,{signal:listeners.signal});
 window.addEventListener('blur',interruptDrag,{signal:listeners.signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptDrag({})},{signal:listeners.signal});
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('sq'in d){if(e.detail===0)tap(d.sq);return;}
  if('undoPlan'in d){plans.pop();cancelDrag();draw();return}
  if('clearPlans'in d){clearPlans();return}
  if('back'in d){leave();return}
  if('sound'in d){
   if(!sound.enabled){sound.toggle();if(!audioPercent('sfx'))toggleAudioChannel('sfx')}
   else toggleAudioChannel('sfx');
   return;
  }
  if(trial&&'convo'in d){chat.open();return}
  if(trial&&'draw'in d){select(null);announce(arrows.toggle()?'Drag to draw · tap to clear':'Arrows off');return}
  if(trial&&'coach'in d){
   sheet('Board settings','<div class="gh-config">'+preferences()+'</div><p>Settings are locked until the game ends.</p><p>Queue up to five moves on their turn. Red squares show your queue. Select a piece on its new square to queue another move. Undo the last move, or right-click or press Esc to clear all. Creator practice charges 0.1s per premove. Rated games use the server clock. Pawns promote to queens.</p><p>Right-drag or use the arrow tool to draw.</p>'+(match.opponent?'<p>Engine review unlocks after multiplayer games.</p>':'<p>Move review grades both colors with Stockfish Lite. It runs on this device.</p>'));return
  }
  if(trial&&('gradeSummary'in d||('ply'in d&&!match?.end))){
   if(live.failed){live.stop();live.update(match,studying());return}
   if('ply'in d){
    const m=match.moves[d.ply],grade=live.grades[d.ply];
    const box=sheet(m.san,'<p></p>');box.querySelector('p').textContent=grade?grade.label+' · '+grade.reason:'Analyzing…';return;
   }
  }
  if('guide'in d){
   sheet('Pieces',cards.map(id=>'<div class="gh-guide">'+glyph('w'+id)+'<div><strong>'+names[id]+' · '+roles[id]+'</strong><p>'+motion[id]+'</p></div></div>').join('')+
   '<p>Tap a piece and a square, or drag to move. Checkmate the crowned cube to win.</p><p>Bot games and matches with other players count toward Gelo. Practice with a coach is unrated. Clocks keep running while you read.</p>');return
  }
  if('closeReview'in d){closeReview();return}
  if('retryAnalysis'in d){grades.retry();return}
  if('ply'in d){gameReview(Number(d.ply));return}
  if('review'in d||'history'in d&&match?.end&&match.moves.length){gameReview();return}
  if('history'in d||'gradeSummary'in d){
   const sub=sheet('Moves','<div class="gh-moves"></div>');
   const rows=sub.querySelector('.gh-moves');
   if(match.moves.length)moveRows(rows,match.moves,studying()?live.grades:null,live?.failed);
   else rows.textContent='No moves yet.';
   if(match.moves.length&&!match.end)rows.insertAdjacentHTML('beforebegin','<p>Choose a move to see that position. The clock keeps running.</p>');
   markRows(rows);sub.scrollTop=sub.scrollHeight;return;
  }
  if('voice'in d){banter=!banter;speak();return}
  if('full'in d){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else document.documentElement.requestFullscreen().catch(()=>{});
   return;
  }
  if('resign'in d){
   const id=match.id;
   const sub=sheet('Resign?',(match.practice?'<p>End this practice game? Your Gelo stays the same.</p>':'<p>This counts as a loss and changes your Gelo.</p>')+'<button class="primary" data-confirm>Resign game</button> <button class="outline" data-stay>Keep playing</button>');
   sub.querySelector('[data-confirm]').onclick=()=>{
    sub.close();
    if(match?.id!==id||match.end)return;
    if(busy)resigning=id;else void request('resign');
   };
   sub.querySelector('[data-stay]').onclick=()=>sub.close();return;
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
  if('fallback'in d){request('fallback',{code:invite.code});return}
  if('cancel'in d){request('cancel',{code:invite.code});return}
  if(d.setting&&view==='setup'){
   if(d.setting==='theme'){
    theme=d.choice;
    try{localStorage.setItem('gdk-board-theme',theme)}catch{}
   }else{
    opts[d.setting]=d.choice;
    if(d.setting==='opponent'&&Object.hasOwn(remembered,d.choice))opts.difficulty=remembered[d.choice];
   }
   if(d.setting==='clock')dialogSheet?.close();
   const scroll=dialog.scrollTop,inside=q('.gh-panel')?.scrollTop||0;
   setup();dialog.scrollTop=scroll;q('.gh-panel').scrollTop=inside;
   q(d.setting==='clock'?'[data-clocks]':'[data-setting="'+d.setting+'"][data-choice="'+d.choice+'"]')?.focus({preventScroll:true});
   return;
  }
  if('begin'in d||'again'in d){
   dialogSheet?.close();
   const op='again'in d?'start':({friend:'invite',quick:'queue'})[opts.opponent]||'start';
   const args=op==='start'?{...opts}:{...opts,difficulty:'normal'};
   if(trial)args.testPrefs={...prefs};
   if(op==='start'&&dialog.practiceEnabled?.())args.practice=true;
   request(op,args);return
  }
  if('flip'in d){flipped=!flipped;board();return}
  if('new'in d){dialogSheet?.close();setup();return}

 };
 function leave(){
  if(view==='review'){closeReview();return}
  if(view==='waiting'){if(invite?.quick)void send('cancel',{code:invite.code}).catch(()=>{});dialog.close();return}
  if(!match||match.end||view!=='board'){dialog.close();return}
  const sub=sheet('Leave board?','<p>The clock keeps running. '+(guest?'Use the same invitation link':'Open Ghess again')+' to resume.</p><button class="outline" data-leave>Leave</button> <button class="primary" data-stay>Stay</button>');
  sub.querySelector('[data-leave]').onclick=()=>{sub.close();dialog.close()};
  sub.querySelector('[data-stay]').onclick=()=>sub.close();
 }
 dialog.oncancel=e=>{if(e.target===dialog){e.preventDefault();if(browse)seek('live');else if(plans.length)clearPlans();else leave()}};
 let loadingMessages=false;
 async function messages(){
  const g=match;
  if(!dialog.open||view!=='board'||!g?.opponent||g.end||document.hidden||loadingMessages)return;
  loadingMessages=true;
  try{
   const result=await send('messages');
   if(g===match&&result.game?.id===g.id&&result.game.chatSeq>(g.chatSeq||0)){
    g.messages=result.game.messages;g.chatSeq=result.game.chatSeq;chat.refresh();
   }
  }catch{}finally{loadingMessages=false}
 }
 const chatTimer=setInterval(messages,2450);
 dialog.addEventListener('close',()=>clearInterval(chatTimer),{once:true});
 const ticker=setInterval(tick,100),sync=setInterval(poll,150);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='board'&&!match.end)request('read')},{signal:listeners.signal});
 dialog.addEventListener('close',()=>{listeners.abort();live?.stop();clearInterval(ticker);clearInterval(sync);if(controlsFull&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});dialogSheet?.close();cancelDrag()},{once:true});
 if(session.admin&&!guest){
  dialog.practicePosition=()=>ready()&&match.practice&&!match.opponent&&match.mode==='classic'&&!drag&&!pending?match:null;
  dialog.addEventListener('gh-practice',continueGame,{signal:listeners.signal});
  dialog.dispatchEvent(new CustomEvent('gh-controls',{bubbles:true}));
 }
 await request('read');
}
