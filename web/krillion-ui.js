import {orbMaxHp} from './orb-timing.js';
import {lookClasses} from './profile-cosmetics.js';
import {difficulties} from './drop-access.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {applyCubeFace} from './cube-appearance.js';
import {zone,jumpName} from './krillion-track.js';

const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>entities[c]);
export const button=(act,title,green=false,disabled=false)=>`<button type="button" class="${green?'primary':'outline'}" data-kr="${act}" ${disabled?'disabled':''}>${Object.hasOwn(moves,act)?title:gdText(title)}</button>`;
const displayFinish=f=>f==='antimatter'?'Anti Matter':f==='holo'?'Holo':'Standard';
const points=v=>Number(v).toLocaleString('en-US')+' pts';
const title=gdText('GDKrillion','gold');
const hostIcon=ico('hostRoom');
export function krillionFeature(){
 return `<div class="kr-banner orb-banner">
   <div class="kr-poster"><span class="kr-eyebrow">${ico('demonKey')} Last cube standing &nbsp; • &nbsp; 1–4 players</span>
    <div class="kr-name">${gdText('Orb Roulette','gold')}</div>
    <p>Scan the core, turn it pink or risk a yellow pulse on your own cube. Only one cube keeps its glow.</p></div>
  </div>
  <div class="kr-menu">
   <button class="primary" data-fun-kind="orb" data-krillion="solo">${ico('gamePlay')}${gdText('Play solo')}</button>
   <button class="outline" data-fun-kind="orb" data-krillion="host">${hostIcon}${gdText('Host room')}</button>
   <button class="outline" data-fun-kind="orb" data-krillion="join">${ico('slidePause')}${gdText('Join or matchmaking')}</button>
   <button class="outline" data-fun-kind="orb" data-krillion="watch">${ico('search')}${gdText('Spectate')}</button>
  </div>
  <div class="kr-banner climb-poster">
   <div class="kr-poster">
    <span class="kr-eyebrow">${ico('demonKey')} GD trivia &nbsp; • &nbsp; 1–4 players</span>
    <div class="kr-name">${title}</div>
    <p>Climb with your cube. Every correct answer adds height, and rarer picks launch you higher.</p>
   </div>
   <div class="kr-race" aria-hidden="true">
    <svg viewBox="0 0 450 240" preserveAspectRatio="none"><path d="M0 217 Q61 80 135 156 Q184 27 232 99 Q300 -9 344 52" fill="none" stroke="#5fffff" stroke-width="5" stroke-dasharray="5 6"/></svg>
    <div class="kr-step"><img src="/assets/faces/easy.webp" alt="">5 ft</div>
    <div class="kr-step"><img src="/assets/faces/hard.webp" alt="">25 ft</div>
    <div class="kr-step"><img src="/assets/faces/demon-extreme.webp" alt="">100 ft</div>
    <img class="kr-launcher" src="/assets/player-cube.png" alt="">
    <img class="kr-spark" src="/arcade-art/collectibles/GJ_starsIcon_001.png" alt="">
    <img class="kr-gem" src="/arcade-art/collectibles/GJ_bigDiamond_001.png" alt="">
   </div>
  </div>
  <div class="kr-menu">
   <button class="primary" data-krillion="solo">${ico('gamePlay')}${gdText('Play solo')}</button>
   <button class="outline" data-krillion="host">${hostIcon}${gdText('Host room')}</button>
   <button class="outline" data-krillion="join">${ico('slidePause')}${gdText('Join or matchmaking')}</button>
   <button class="outline" data-krillion="watch">${ico('search')}${gdText('Spectate')}</button>
  </div>

  <div class="kr-banner guess-banner">
   <div class="kr-poster"><span class="kr-eyebrow">${ico('demonKey')} Secret levels &nbsp; • &nbsp; 1–4 players</span>
    <div class="kr-name">${gdText('Harder or Easier?','gold')}</div>
    <p>The Haver picks a level. Guessers take turns asking questions. Find the secret card together in ten minutes.</p></div>
   <div class="guess-artwork" aria-hidden="true">
    ${[[34221069,'hard','Glitch'],[13519,'demon-easy','The Nightmare'],[10565740,'demon-extreme','Bloodbath']].map(([id,face,title])=>`<div style="background-image:linear-gradient(transparent,#01030ff0),url('/assets/shots/${id}.webp')"><img src="/assets/faces/${face}.webp" alt="">${gdText(title)}</div>`).join('')}
   </div>
  </div>
  <div class="kr-menu">
   <button class="primary" data-fun-kind="guess" data-krillion="solo">${ico('gamePlay')}${gdText('Play solo')}</button>
   <button class="outline" data-fun-kind="guess" data-krillion="host">${hostIcon}${gdText('Host room')}</button>
   <button class="outline" data-fun-kind="guess" data-krillion="join">${ico('slidePause')}${gdText('Join or matchmaking')}</button>
   <button class="outline" data-fun-kind="guess" data-krillion="watch">${ico('search')}${gdText('Spectate')}</button>
  </div>`;
}
export const help=`<details class="kr-help"><summary>Jump guide &amp; rewards</summary>
 <p>The camera follows your cube. Arrows show the gap in feet to players above or below the screen. Spectators follow the leader.</p>
 <p>You have 25 seconds per question. Every jump adds to your height. Skipping or missing keeps you on the same platform. Rarity starts with catalog estimates and adjusts to players’ first answers. Everyone in the round uses the same odds. The percentages show each player’s first answer to that question.</p>
 <p>Some small answer sets top out below 100 ft. Only an exact match can reach <b>1 in Geodashillion</b> at 100 ft. A close spelling match can appear after you submit. Choose it to fill the box, then lock in your answer.</p>
 <p>Finish solo or win with at least one valid answer to earn a Demon Key. Average 50 ft per prompt for two keys or 80 ft for three. You can earn five per UTC day. Extreme Demon starts at an 80 ft average.</p></details>`;
const terms=`<p class="kr-terms">Winner takes all cards. Each player risks one copy worth at least 40% of the highest offer. Up to three starts per UTC day, including void matches. Leaving forfeits your card. Reconnect within 75 seconds if you disconnect. Wager rooms start private. The host can allow spectators before play. Four focus losses by one player let others void the match. A focus change alone doesn’t prove cheating.</p>`;
function countControl(count=5,inRoom=false,max=30){
 return `<label class="kr-count">${ico('roomFlag')}${gdText('Prompts')}<select name="rounds" aria-label="Number of prompts" ${inRoom?'data-room-rounds':''}>${Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===count?'selected':''}>${i+1}</option>`).join('')}</select><span>1–${max}</span></label>`;
}
const tierChoices=[[-1,'All tiers'],...difficulties.map((d,i)=>[i,d])];
export function profileCard(p,self=false){
 const tag=p.bot?'span':'button';
 return `<${tag} class="fun-profile" ${p.bot?'':`type="button" aria-label="View ${esc(p.name)}’s profile" data-ranked-profile="${esc(p.id)}" data-profile-source="social"`}>
 <img src="${esc(p.cube?.icon||'/assets/player-cube.png')}" alt=""><span><b>${p.look?.font==='font-10'?gdText(p.name):esc(p.name)}</b>
 <small>${self?'You · ':''}${p.bot?'CPU':'Lv '+(p.level??1)}</small></span></${tag}>`;
}
export function colorPortraits(root,players){
 const faces=root.querySelectorAll('.fun-profile img');
 players.forEach((p,i)=>{
  const face=faces[i];if(!face)return;
  const card=face.closest('.kr-person,.orb-seats article');
  if(card)card.classList.add(...lookClasses(p.look).split(' ').filter(Boolean));
  if(p.cube?.kit)applyCubeFace(face,p.cube);
 });
}
function vote(r,you){
 const current=r.guess.votes[r.players.findIndex(p=>p.id===you)];
 return `<label class="kr-count">Your vote
 <select data-tier-vote><option value="" disabled ${current==null?'selected':''}>Pick a tier</option>
 ${tierChoices.map(([v,label])=>`<option value="${v}" ${v===current?'selected':''}>${label} · ${r.guess.votes.filter(t=>t===v).length}</option>`).join('')}</select></label>
 <small>Vote before readying up. Ties are settled at random between the votes.</small>`;
}
function guessSettings({tier=-1}={},count=10,solo=false){
 const select=(title,name,opts,value)=>`<label class="kr-count">${ico(({tier:'roomStar',rounds:'roomFlag'})[name])}${title}
  <select name="${name}">${opts.map(([v,label])=>`<option value="${v}" ${v===value?'selected':''}>${label}</option>`).join('')}</select></label>`;
 return `<div class="guess-settings">
 <p>Demon tiers each have 500 popular ranked levels, from easiest to hardest.</p>
 ${solo?'':'<p>Random Haver · Coin flip with two players, spin the wheel with three or four.</p>'}
 ${select('Difficulty','tier',solo?tierChoices:[[-2,'Player vote'],...tierChoices],tier)}
 ${select('Questions','rounds',Array.from({length:11},(_,i)=>[i+5,i+5]),count)}
 </div>`;
}
function privacy({listed=false,allowWatch=true,friendsOnly=false}={},lobby=false){
 return `<div class="fun-access">
 <label><input name="listed" type="checkbox" ${listed?'checked':''}>${ico('pvp')} List publicly</label>
 <label><input name="friendsOnly" type="checkbox" ${friendsOnly?'checked':''}>${ico('roomFriends')} Friends only</label>
 <label><input name="allowWatch" type="checkbox" ${allowWatch?'checked':''}>${ico('search')} Allow spectators</label>
 ${lobby?button('visibility','Apply changes'):''}</div>`;
}
function raceOptions(){
 const field=(name,label,start,end,initial)=>`<label class="kr-count">${ico({rounds:'roomFlag',minutes:'roomTime',maxPlayers:'roomSeats'}[name])}${label}<select name="${name}">${Array.from({length:end-start+1},(_,i)=>`<option ${i+start===initial?'selected':''}>${i+start}</option>`).join('')}</select></label>`;
 return '<div class="guess-settings race-settings">'+field('rounds','Rounds',1,10,3)+field('minutes','Minutes',3,7,5)+field('maxPlayers','Players',2,5,5)+'</div>';
}
function raceExample(){
 const rows=[['PLANE','yaaag'],['SLOPE','gaayg'],['SPIKE','ggggg']];
 const marks={g:'hit',y:'near',a:'absent'};
 return `<div class="race-example" role="img" aria-label="Example guesses PLANE and SLOPE, then SPIKE with all five letters correct">
  ${rows.map(([word,colors])=>[...word].map((letter,i)=>`<b class="${marks[colors[i]]}">${gdText(letter)}</b>`).join('')).join('')}
 </div><div class="race-legend"><span>Right spot · 2 pts</span><span>Wrong spot · 1 pt</span></div>`;
}
export function setup(mode,state,guess=false,guide=help,orb=false,words=false){
 const watch=mode==='watch',browse=watch||mode==='join';
 const title=mode==='host'?'Host a room':watch?'Spectate':browse?'Join a room':'Play solo';
 return `<div class="fun-desk"><div class="kr-setup">
  <img src="/arcade-art/${mode==='host'?'host-room':'category-fun'}.png" alt=""><h2>${gdText(title,'gold')}</h2>

  ${mode==='host'?`<p>${words?'Race up to four friends.':guess?'Invite up to three teammates. You have 10 minutes to find the secret card.':'Invite up to three players.'} Unlisted rooms need a code.</p>
  ${words?raceOptions():guess?guessSettings():(orb?'':countControl())+`<label class="kr-wager"><input type="checkbox" name="wager" ${!state.remaining?'disabled':''}> Card wager · Level 15+ with trading</label>
  <div class="kr-risk">${terms}</div>`}${privacy()}<button type="button" class="primary" data-kr="host">${ico('gamePlay')}${gdText('Create room')}</button>`:
  browse?`${watch?'':'<div class="quick-find">'+button('quick','Quick match',true)+'<small>Find a player in this game · No wagers</small></div>'}<form data-kr-form="${mode}"><input aria-label="Room code" name="code" placeholder="7-character code" autocomplete="off" maxlength="7" minlength="7" required><button class="primary">${gdText(watch?'Watch':'Join')}</button></form>
  <div class="kr-actions"><b>Public rooms</b>${button('browse','Refresh')}</div><div class="fun-rooms">Checking rooms…</div>${button('switch','Host a room')}`:
  orb?`<p>Stay lit. Survive the last circuit to win a Demon Key.</p><label class="kr-count">${ico('roomSeats')}AI rivals<select name="bots"><option>1</option><option>2</option><option>3</option></select></label>${button('solo','Start match',true)}`:
  guess?`<p>For the best game, play with friends or find a teammate in Quick match. Practice as Guesser against the AI here.</p>
  <label class="kr-count">${ico('roomSeats')}AI<select name="ai"><option value="easy">Easy</option><option value="normal" selected>Normal</option><option value="hard">Hard</option></select></label>
  ${guessSettings({},10,true)}
  <p>Ask about difficulty, length, creator, letters or rank. Top 150 means ranks 1–150. Top 150+ means rank 150 or a larger number. Easy gives a starting clue, Normal gives one after four questions and Hard gives none.</p>${button('solo','Start match',true)}`:
  `<p>Find a rare answer to climb higher. Every jump counts toward your total.</p>${countControl(5,false,15)}${button('solo','Start run',true)}`}
  ${orb||words?'':guide}</div>
  ${words?`<section class="kr-setup race-poster"><h2>${gdText('Word race','gold')}</h2>${raceExample()}<p>Seven guesses. One GD level or creator. Try English words too. Solve first or win on your best row when time runs out.</p>${guide}</section>`:orb?`<section class="kr-setup orb-intro"><h2>${gdText('At the table','gold')}</h2><img src="/orb/banner.webp" alt="Green core and item pads at the table">${guide}</section>`:`<section class="kr-setup fun-scores"><h2>${gdText('Leaderboard','gold')}</h2>
  <p>${guess?'Level guesses made · Solo and multiplayer':'Highest total in a finished run'}</p>
  <div class="kr-actions">${button('today','Daily',true)}${button('week','Weekly')}</div>
  <div data-list>Loading scores…</div></section>`}</div>`;
}
export function scoreRows(board,guess){
 const value=n=>n.toLocaleString('en-US')+(guess?n===1?' guess':' guesses':' ft');
 return `<p>${board.weekly?'Previous 7 days · Excludes today':'Today · Resets at midnight UTC'}</p>
 ${board.rank?`<strong>Your best · #${board.rank} · ${value(board.best)}</strong>`:''}
 <div class="fun-rows">${board.rows.map(row=>`<div class="${row.self?'my-score':''}"><b>#${row.rank}</b><button class="fun-profile" data-ranked-profile="${esc(row.id)}" data-profile-source="social">${row.avatar?`<img width="32" height="32" loading="lazy" referrerpolicy="no-referrer" src="${esc(row.avatar)}" alt="">`:''}<span>${esc(row.name)}</span></button><strong>${value(row.score)}</strong></div>`).join('')||'<p>No scores yet.</p>'}</div>`;
}
export function roomRows(rooms,watch){
 return rooms.map(r=>`<button data-open-room="${esc(r.code)}" class="outline"><span>${esc(r.name)} · ${r.friendsOnly?'Friends · ':''}${r.wager?'Wager':r.kind==='guess'?'Team':'Friendly'} · ${r.count}/${r.maxPlayers??(r.kind==='guess'?2:4)}</span> ${gdText(watch?'Watch':'Join')}</button>`).join('')||'<p>No public rooms right now.</p>';
}
function distribution(c){
 if(!c)return '<p>Waiting for another player to finish today.</p>';
 const top=Math.max(...c.buckets,1);
 return `<div class="ft-chart">You beat <b>${c.percent}%</b> of ${c.total} other player${c.total===1?'':'s'} today
 <div>${c.buckets.map((n,i)=>`<i title="${i*c.width+1}–${(i+1)*c.width} ft · ${n} players" style="height:${Math.max(i===c.index?12:2,n/top*100)}%;background:${i===c.index?'#ffe050':'#8bb2e0'}"></i>`).join('')}</div><small>0 – ${c.width*10} ft · Your range in yellow</small></div>`;
}
function cardLabel(s,own,outcome){
 const finish=displayFinish(s.finish);
 const tag=own?(s.owned>1?(s.owned-1)+' spare'+(s.owned===2?'':'s'):'Last copy'):s.owned?'Duplicate · own '+s.owned:
  s.baseOwned&&s.finish!=='standard'?'New '+finish:'New card';
 return `<div class="kr-stake ${s.finish}"><strong>${esc(s.title)}</strong> ${s.serial?'#'+esc(s.serial):''}<br>${finish} · ${points(s.value)}
  <span class="${own||s.owned?'':'kr-new'}">${outcome||tag}</span></div>`;
}
export function roster({room:r,you,spectator}){
 return r.players.map((p,i)=>{
  const self=p.id===you,locked=r.phase==='reveal'?p.next:p.answered;
  const state=p.out?'Left match':r.phase==='lobby'?p.ready?'Ready':'Not ready':r.phase==='finished'?r.winner&&(p.id===r.winner||r.kind==='guess')?'Winner':'':r.phase==='duel'&&!r.contenders.includes(p.id)?'Watching':locked?'Locked':'';
  return `<div class="kr-person card-tone-${p.style||0} ${self?'kr-self':''}" style="--player:var(--runner-${i})">
   <div class="kr-person-top">${profileCard(p,self)}<span>${r.phase==='lobby'?p.id===r.host?'<img src="/assets/ui/crown.webp" alt=""> '+gdText('Host','gold'):'':r.kind==='guess'?' ':r.kind==='orb'?gdText(p.hp+' HP','gold'):gdText((r.kind==='krillion'?'P'+(i+1)+' · ':'')+p.ft+' ft','gold')}</span></div>
   ${r.kind==='guess'?'<small class="kr-job">'+gdText(!r.guess.haver?'Drawing roles':p.id===r.guess.haver?'Haver':p.id===r.guess.guesser?'Guesser':'Teammate','gold')+'</small>':''}
   ${r.phase==='lobby'&&!spectator&&r.host===you&&!self?`<div class="kr-actions kr-manage"><button class="outline" data-manage="kick" data-target="${esc(p.id)}">Kick</button><button class="outline" data-manage="ban" data-target="${esc(p.id)}">Ban</button></div>`:''}
   ${state?'<small class="kr-state">'+state+'</small>':''}
   ${r.wager&&r.phase!=='lobby'&&p.leaves?'<small class="kr-warning">'+(p.away?'Away':'Back')+' · '+p.leaves+' focus loss'+(p.leaves===1?'':'es')+'</small>':''}
   ${r.wager&&!spectator? p.stake?cardLabel(p.stake,self,r.phase==='finished'?(!r.winner||p.id===r.winner?'Kept':r.winner===you?'Won':'Transferred'):''):'<div class="kr-stake">No card selected</div>':''}
  </div>`;
 }).join('');
}
export function lobby({room:r,you}){
 if(r.quick)return `<div class="kr-setup quick-find searching"><img src="/arcade-art/room/GJ_timeIcon.png" alt=""><h2>${gdText('Looking for a player','gold')}</h2>
 <p>Searching for another player in this game. The match starts automatically.</p>${button('leave','Cancel search')}</div>`;
 const me=r.players.find(p=>p.id===you);
 const max=Math.max(...r.players.map(p=>p.stake?.value||0));
 const min=Math.ceil(.4*max);
 return `<div class="kr-lobby">
  <div class="kr-invite">
   <div class="kr-actions"><span>${gdText('Room code')}</span><strong class="kr-code">${r.code}</strong>${button('copy','Copy')}</div>
   ${r.kind==='words'?`<div class="race-summary"><span>${ico('roomFlag')}${r.rounds} ${r.rounds===1?'round':'rounds'}</span><span>${ico('roomTime')}${r.minutes} min</span><span>${ico('roomSeats')}${r.players.length}/${r.maxPlayers} players</span></div>`:r.kind==='orb'?gdText(orbMaxHp+' HP'):r.kind==='guess'?'':r.host===you?countControl(r.rounds,true):'<b>'+gdText(r.rounds+' prompt'+(r.rounds===1?'':'s'))+'</b>'}
  </div>
  ${r.kind==='guess'?`<p>${r.guess.tier===-2?'Player vote':difficulties[r.guess.tier]||'All tiers'} · ${r.rounds} questions · 10 minutes</p>`:''}
  ${r.guess?.tier===-2?vote(r,you):''}

  <p>${r.friendsOnly?'Friends only · ':''}${r.listed?'Listed':'Code only'} · Spectators ${r.allowWatch?'allowed':'off'}</p>
  ${r.host===you?`<details><summary>Room settings</summary>
  ${r.kind==='guess'?guessSettings(r.guess,r.rounds):''}
  ${privacy(r,true)}
  ${(r.bans||[]).map(b=>`<button class="outline" data-manage="unban" data-target="${esc(b.id)}">Unban ${esc(b.name)}</button>`).join('')}<p>Changing settings clears all ready checks.</p></details>`:''}
  ${r.wager?`${terms}<p>${max?'Minimum offer <strong>'+points(min)+'</strong> · Total <strong>'+points(r.players.reduce((n,p)=>n+(p.stake?.value||0),0))+'</strong>':'Choose an exact card copy.'} ${r.balanced?'All offers match.':'Waiting for matching offers.'}</p>`:'<p>Everyone must be ready before the host starts.</p>'}
  ${r.host===you&&r.kind==='krillion'?'<p class="kr-round-hint">Changing the prompt count clears everyone’s ready status.</p>':''}
  <div class="kr-actions">${r.wager?button('cards',me.stake?'Change card':'Choose a card',!me.stake):''}
  ${button('ready',me.ready?'Unready':r.wager?'Confirm wager':'Ready',!me.ready,!me.ready&&r.wager&&!r.balanced)}
  ${r.host===you?button('start','Start match',true,r.players.length<2||!r.players.every(p=>p.ready)):''}
  ${button('leave','Leave room')}</div>
 </div>`;
}
export function picker(page,q){
 return `<div class="kr-picker">
  <form data-kr-form="cards"><input type="search" aria-label="Search collection" name="q" maxlength="55" value="${esc(q)}" placeholder="Find a level"><button class="primary">${gdText('Search')}</button>${button('back','Back')}</form>
  <div class="kr-library">${page.cards.map((c,i)=>`<article class="kr-stake ${c.finish}">
   <strong>${esc(c.title)}</strong> · ${displayFinish(c.finish)}
   <div>${c.owned>1?c.owned-1+' spare':'Last copy'}</div>
   ${c.locked?esc(c.locked):c.copies.map(({value,serial,condition},j)=>button('pick-'+i+'-'+j,(serial?'#'+serial:'Copy '+(j+1))+(condition?' · Worn':'')+' · '+points(value))).join('')}
   </article>`).join('')||'<p>No matching cards.</p>'}</div>
  <div class="kr-actions">${button('prev','Previous',false,!page.page)}Page ${page.page+1} ${button('more','More',false,!page.more)}</div>
 </div>`;
}
const prompt=q=>`<div class="kr-topic"><span class="kr-level"><img src="/assets/faces/${q.level.toLowerCase()}.webp" alt="">${gdText(q.level)}</span> ${gdText(q.topic,'gold')}</div><h2>${esc(q.text)}</h2>`;
const moves={
 rock:'<path fill="#7c82c4" d="M5 31 14 15 33 9 48 17 58 39 46 52 16 53 5 43Z"/><path fill="#c3dfff" d="M6 31 15 15 33 9 48 17 27 23 18 36Z"/><path fill="#4a4a85" d="m19 36 22-3 7-16 10 22-12 13-30 1Z"/>',
 paper:'<path fill="#fcffff" d="M11 4H40L53 17V59H11Z"/><path fill="#57ceff" d="M40 4V18H53Z"/><path fill="none" stroke="#1680c2" d="M19 26H43M19 35H43M19 44H36"/>',
 scissors:'<path fill="#a5dff5" d="M18 48 54 6Q57 23 42 29L24 52Z"/><path fill="#e0f8ff" d="M46 48 10 6Q7 23 22 29L40 52Z"/><circle cx="32" cy="32" r="4" fill="#ffd62c"/><circle cx="17" cy="49" r="10" fill="#fe5575"/><circle cx="47" cy="49" r="10" fill="#fe5575"/>'
};
function throwIcon(move){
 return `<svg viewBox="0 0 64 64" role="img" aria-label="${move}" class="kr-throw" stroke="#070824" stroke-width="4" stroke-linejoin="round">${moves[move]}</svg>`;
}
function lastDuel(r){
 const d=r.lastDuel;
 return d?'<p>Throw '+d.number+' · '+Object.entries(d.choices).map(([id,v])=>esc(r.players.find(p=>p.id===id).name)+' '+throwIcon(v)).join(' &nbsp; ')+'</p>':'';
}
export function challenge(r,me){
 if(r.phase==='duel'){
  const live=r.contenders.includes(me.id);
  return `<h2>${gdText('Tiebreak '+r.duel,'gold')}</h2>${lastDuel(r)}<p>${live?'Choose in secret. Only the winning signs advance.':'Waiting for the tied players.'} A draw after four throws returns every card.</p>
   ${live&&!me.answered?'<div class="kr-actions">'+Object.keys(moves).map(k=>button(k,throwIcon(k)+gdText(k))).join('')+'</div>':live?'<p>Move locked</p>':''}`;
 }
 return `${prompt(r.question)}
  ${me.answered?'<p class="kr-locked">Answer locked · Waiting for the other cubes</p>':`<form data-kr-form="answer">
  <input name="answer" aria-label="Your answer" aria-describedby="kr-answer-error" placeholder="Type your answer" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="64" required>
  <button class="primary">${gdText('Lock in')}</button>${button('skip','Skip')}</form><div class="kr-answer-note" hidden><span id="kr-answer-error" role="status"></span></div>`}`;
}
export function stats(h,r,you){
 const mine=h.scores.find(s=>s.id===you);
 const pct=n=>n+'%';
 const items=[...h.breakdown];
 if(h.other)items.push({name:'Other answers',count:h.other,percentage:+(100*h.other/h.samples).toFixed(2)});
 const bars=items.map(item=>`<div><span style="width:${item.percentage}%"></span><b>${esc(item.name)}</b><em>${pct(item.percentage)}</em></div>`);
 return `<div class="kr-stats">
  <div class="kr-result">${!mine?gdText('Round results','gold'):gdText(jumpName(mine.distance),mine.distance?'gold':'white')} <b>${mine?gdText('+'+mine.distance+' ft'):''}</b></div>
  <div class="kr-row-results">${h.scores.map(s=>`<div><b>${s.id===you?'You':esc(r.players.find(p=>p.id===s.id)?.name)}</b> · ${esc(s.name)}${s.corrected?' (typo fixed)':''} ${s.percentage===null?'':'· '+pct(s.percentage)} ${s.id===you?'':'<strong>+'+s.distance+' ft</strong>'}</div>`).join('')}</div>
  <p>${h.samples?'Median '+h.median+' ft · '+h.samples+' first answer'+(h.samples===1?'':'s'):'No answers recorded yet'}</p>
  ${bars.length?`<div class="kr-bars" aria-label="Answer percentages">${bars.slice(0,3).join('')}</div>
   ${bars.length>3?'<details class="kr-help"><summary>More answers</summary><div class="kr-bars">'+bars.slice(3).join('')+'</div></details>':''}`:''}</div>`;
}
export function results(r,me){
 const win=r.winner===me.id,leader=r.players.find(p=>p.id===r.winner);
 const avg=me.ft/(r.history.length||1);
 return `<div class="kr-finish"><h2>${gdText(win?r.solo?'Run complete':'You win!':leader?'Match complete':'Draw','gold')}</h2>
 <div class="kr-score">${gdText(me.ft+' ft total')}</div>
 <div class="kr-score">${zone(avg)} · ${+avg.toFixed(1)} ft average</div>
 <p>${leader?(win?'You earned ':esc(leader.name)+' won with '+leader.ft+' ft and earned ')+r.keys+' Demon Key'+(r.keys===1?'':'s')+(r.wager?' and the wagered cards':''):esc(r.reason)}</p>${lastDuel(r)}
 ${distribution(r.comparison)}<div class="kr-actions">${r.solo?button('replay','Play again',true):''}${button('leave','Return to Fun')}</div></div>`;
}
export function recap(r,me){
 return `<details class="kr-recap"><summary>${gdText('Jump history')}</summary>${r.history.map((h,i)=>`<details class="kr-history" data-history="${i}"><summary>Jump ${i+1} · ${esc(h.prompt.topic)} · +${h.scores.find(x=>x.id===me.id).distance} ft</summary></details>`).join('')}</details>`;
}
