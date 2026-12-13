import {cardFace} from './card-print.js';
import {gdText} from './gd-text.js';
import {difficulties} from './drop-access.js';
import {esc,button} from './krillion-ui.js';

export const guessGuide=`<details class="kr-help"><summary>Rules &amp; rewards</summary>
 <p>Vote for a difficulty range. The middle votes decide each end of the range. Pick a secret card from the shared board. If time runs out, you get a random card.</p>
 <p>Choose a rival and ask one question or guess their card. A wrong guess uses the turn. Hints start in round three. The first correct guess wins 2 Demon Keys, up to 5 a day. After six rounds without a winner, active players keep their own cards.</p></details>`;
const face=d=>`<img class="guess-face" src="${cardFace(d)}" alt="">`;
const rangeLabel=([l,h])=>difficulties[l]+(l===h?'':' – '+difficulties[h]);
function tile(c,action,highlight){
 return `<button type="button" class="guess-card${highlight?' mine':''}" ${action?'data-card-choice="'+c.id+'"':'disabled'} aria-label="${esc(c.name)} · ${esc(c.creator)} · ${c.difficulty}">
  <img class="guess-art" src="/assets/shots/${c.id}.webp" alt="">
  <span>${face(c.difficulty)} ${esc(c.name)}</span><small>${esc(c.creator)} · ${esc(c.length)}</small></button>`;
}
export function guessScene({room:r,you,spectator},draft){
 const g=r.guess,people=r.players.filter(p=>!p.out),other=people.filter(p=>p.id!==you);
 const phase=r.phase,play=!spectator,name=id=>esc(r.players.find(p=>p.id===id)?.name),card=id=>g.cards?.find(c=>c.id===id);
 if(phase==='vote'){
  const voted=g.voted.includes(you);
  return `<div class="kr-lobby guess-vote"><h2>${gdText('Vote on difficulty','gold')}</h2>
   <p>Select the lowest and highest difficulty, or choose the same face twice for one tier.</p>
   <div class="guess-votes">${difficulties.slice(1).map((d,i)=>`<button type="button" class="outline" data-tier="${i+1}" aria-pressed="${i+1>=draft.low&&i+1<=draft.high}" ${voted||!play?'disabled':''}>${face(d)} ${gdText(d)}</button>`).join('')}
   <button class="outline" data-tier="all" aria-pressed="${draft.low===1&&draft.high===10}" ${voted||!play?'disabled':''}>${gdText('All tiers')}</button></div>
   <p>${play?rangeLabel([draft.low,draft.high])+' · ':''}${g.voted.length} / ${people.length} votes</p>
   ${play&&!voted?button('vote','Lock vote',true):'<p>Waiting for votes…</p>'}</div>`;
 }
 const picked=g.chosen.includes(you),myTurn=play&&phase==='ask'&&g.actor===you;
 if(!other.some(p=>p.id===draft.target))draft.target=other[0]?.id;
 const choice=play&&phase==='choose'&&!picked||myTurn;
 const selected=choice&&card(draft.chosen),pending=g.pending;
 let action='';
 if(phase==='finished'){
  action=`<h2>${gdText(r.winner===you?'You win!':r.winner?'Match complete':'Draw','gold')}</h2>
   <p>${esc(r.reason)} ${r.winner?r.winner==='practice-rival'?'Rival wins':name(r.winner)+' wins '+r.keys+' keys'+(r.wager?' and the pot':'')+'.':''}</p>
   ${r.players.map(p=>`<p>${name(p.id)} · <strong>${esc(card(g.revealed[p.id])?.name||'No pick')}</strong></p>`).join('')}
   ${button(spectator?'close':'leave','Return to Fun',true)}`;
 }else if(phase==='choose'){
  action=`<h2>${gdText(picked?'Card locked':play?'Pick a secret level':'Choosing cards','gold')}</h2>
   <p>${g.chosen.length} / ${people.length} locked</p>
   ${choice?(selected?button('choose','Lock '+selected.name,true):'<p>Tap a card to select it. Only you can see your pick.</p>'):''}`;
 }else if(phase==='reply'){
  action=`<strong>${name(pending.from)} → ${name(pending.to)}</strong><p class="guess-question">${esc(pending.text)}</p>
  ${pending.to===you?'<div class="kr-actions">'+['Yes','No','Maybe'].map(v=>button('reply-'+v,v,v==='Yes')).join('')+'</div>':'Waiting for '+name(pending.to)+'…'}`;
 }else if(myTurn){
  action=`<h2>${gdText('Your turn','gold')}</h2>
  <label>Ask or guess <select name="opponent">${other.map(p=>`<option value="${esc(p.id)}" ${p.id===draft.target?'selected':''}>${name(p.id)}</option>`).join('')}</select></label>
  <form data-kr-form="ask"><input aria-label="Question" placeholder="Is it harder than Insane?" maxlength="150" value="${esc(draft.text)}" required>
   <button class="primary">${gdText('Ask')}</button></form>
  ${selected?button('guess','Guess '+selected.name,true):'<p>Or tap a card below to guess. A miss ends your turn.</p>'}`;
 }else action=`<h2>${gdText('Guessing','gold')}</h2><p>${name(g.actor)} is taking a turn.</p>`;
 const hints=other.filter(p=>g.hints[p.id]).map(p=>'<p>'+name(p.id)+' · '+esc(g.hints[p.id])+'</p>').join('');
 return `<div class="guess-layout"><div class="guess-controls">
  ${g.mine?`<div class="guess-secret">${face(card(g.mine).difficulty)} Your card · <b>${esc(card(g.mine).name)}</b></div>`:''}
  ${action}${hints}
  <div class="guess-log" aria-label="Question history">${[...g.clues].reverse().map(entry=>`<article><strong>${name(entry.from)} → ${name(entry.to)}</strong><div>${esc(entry.text)} <b>${esc(entry.answer)}</b></div></article>`).join('')}</div>
 </div>
 <div class="guess-deck"><h3>${gdText(g.range?rangeLabel(g.range):'Match complete')} ${g.cards?.length?' · '+g.cards.length+' cards':''}</h3>
 <div class="guess-hand">${(g.cards||[]).map(c=>tile(c,choice,c.id===(selected?.id||g.mine))).join('')}</div></div></div>`;
}
