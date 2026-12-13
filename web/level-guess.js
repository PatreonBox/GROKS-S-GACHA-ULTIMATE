import {cardFace} from './card-print.js';
import {gdText} from './gd-text.js';
import {difficulties} from './drop-access.js';
import {esc,button} from './krillion-ui.js';

export const guessGuide=`<details class="kr-help"><summary>Rules &amp; rewards</summary>
 <p>Work together to identify one secret level in ten minutes. The Haver picks a card. Only the Guesser types questions, and the Haver can answer Yes, No or Maybe.</p>
 <p>The Guesser can make one final guess at any point after the pick. Use up the last question and only that guess remains. A miss or timeout ends the match. A win earns each player up to 2 Demon Keys, with a daily limit of 5 each.</p></details>`;
const face=d=>`<img class="guess-face" src="${cardFace(d)}" alt="">`;
const pageSize=12;
const nameOf=tier=>difficulties[tier]||'Mixed';
function tile(c,action,highlight){
 const source=c.local?'/assets/shots/'+c.id+'.webp':'/api/thumbnail/'+c.id+'/small';
 return `<button type="button" class="guess-card${highlight?' mine':''}" ${action?'data-card-choice="'+c.id+'"':'disabled'} aria-label="${esc(c.name)} · ${esc(c.creator)} · ${c.difficulty}">
  <img class="guess-art" loading="lazy" decoding="async" src="${source}" data-fallback="${cardFace(c.difficulty)}" alt="">
  <span>${face(c.difficulty)} ${esc(c.name)}</span><small>${esc(c.creator)} · ${esc(c.length)}</small></button>`;
}
function canPick(r,id,spectator){
 return !spectator&&(r.phase==='choose'&&id===r.guess.haver||r.phase==='ask'&&id===r.guess.guesser);
}
export function guessGrid({room:r,you,spectator},draft){
 const g=r.guess,q=(draft.filter||'').trim().toLowerCase();
 const filtered=g.cards.filter(c=>(!q||(c.name+' '+c.creator).toLowerCase().includes(q))&&
  (!draft.initial||c.name[0].toUpperCase()===draft.initial)&&(!draft.length||c.length===draft.length)&&
  (!draft.difficulty||c.difficulty===draft.difficulty));
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
 const page=draft.page=Math.min(pages-1,Math.max(0,draft.page||0));
 return `<div class="kr-actions guess-pages">${button('previous-levels','Prev',false,!page)}
  <span>${page+1} / ${pages} · ${filtered.length} levels</span>${button('next-levels','Next',false,page+1>=pages)}</div>
  <div class="guess-hand">${filtered.slice(page*pageSize,(page+1)*pageSize).map(c=>
   tile(c,canPick(r,you,spectator),c.id===(draft.chosen||g.mine))).join('')||'<p>No levels match these filters.</p>'}</div>`;
}
function filterBy(g,draft,key,label,values){
 return `<select aria-label="${label}" data-guess-filter="${key}"><option value="">${label}</option>${[...new Set(values)].sort().map(v=>
  `<option ${v===draft[key]?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
}
export function guessScene(data,draft){
 const {room:r,you,spectator}=data,g=r.guess;
 const haver=!spectator&&you===g.haver,guesser=!spectator&&you===g.guesser;
 const name=id=>esc(r.players.find(p=>p.id===id)?.name),card=id=>g.cards?.find(c=>c.id===id);
 const left=r.rounds-g.clues.length,selected=canPick(r,you,spectator)&&card(draft.chosen);
 const heading=text=>'<h2>'+gdText(text,'gold')+'</h2>';
 if(r.phase==='finished'){
  const pick=card(g.revealed),attempt=card(g.finalPick);
  return `<section class="kr-lobby guess-end">${heading(r.winner?'Team win!':'Game over')}
   <p>${esc(r.reason)}</p>
   ${pick?tile(pick,false,true):''}
   ${attempt&&!r.winner?'<p>Guessed '+esc(attempt.name)+'</p>':''}
   <p>${g.clues.length} / ${r.rounds} questions used${g.rewards?.[you]!=null?' · +'+g.rewards[you]+' Demon Keys':''}</p>
   ${button(spectator?'close':'leave','Return to Fun',true)}</section>`;
 }
 let action='';
 if(r.phase==='choose'){
  action=haver?heading('Pick a secret level')+'<p>Choose one card. Your teammate sees only the board.</p>':
   heading('Choosing a level')+'<p>'+name(g.haver)+' is picking a secret card.</p>';
 }else if(r.phase==='reply'){
  action=heading('Question '+(g.clues.length+1))+`<p class="guess-question">${esc(g.pending)}</p>`+
   (haver?'<div class="kr-actions">'+['Yes','No','Maybe'].map(v=>button('reply-'+v,v,v==='Yes')).join('')+'</div>':'Waiting for '+name(g.haver)+'…');
 }else if(guesser){
  action=left?heading('Ask a question')+`<form data-kr-form="ask">
   <input aria-label="Question" placeholder="Does it start with A?" maxlength="150" value="${esc(draft.text)}" required>
   <button class="primary">${gdText('Ask')}</button></form>`:heading('Final guess');
  action+='<p>Choose a card when you’re ready. You get one guess.</p>';
 }else action=heading(left?'Waiting for a question':'Final guess')+`<p>${name(g.guesser)} is ${left?'studying the board':'making the final guess'}.</p>`;
 if(selected)action+=`<div class="guess-selection"><b>${esc(selected.name)}</b> · ${esc(selected.creator)}
  <div class="kr-actions">${haver?button('choose','Lock card',true):button('guess','Final guess',true)}${button('cancel-pick','Cancel')}</div></div>`;
 const mine=card(g.mine);
 return `<div class="guess-layout"><div class="guess-controls">
  ${mine?`<div class="guess-secret">${face(mine.difficulty)} <b>${esc(mine.name)}</b><p>${esc(mine.creator)} · ${esc(mine.length)} · ${mine.difficulty}</p></div>`:''}
  ${action}
  ${guesser&&g.hint?'<p class="guess-secret">Clue · '+esc(g.hint)+'</p>':''}
  <div class="guess-log" aria-label="Question history">${[...g.clues].reverse().map((entry,i)=>`<article><strong>${g.clues.length-i}.</strong> ${esc(entry.text)} <b>${esc(entry.answer)}</b></article>`).join('')}</div>
 </div>
 <section class="guess-deck"><h3>${gdText(nameOf(g.tier))} · ${g.cards.length} cards</h3>
 <div class="guess-filters">
  ${guesser?`<input type="search" aria-label="Filter levels" placeholder="Level or creator" data-guess-filter="filter" value="${esc(draft.filter)}">`:''}
  ${g.tier===-1?filterBy(g,draft,'difficulty','All difficulties',difficulties):''}
  ${filterBy(g,draft,'initial','Starts with',g.cards.map(c=>c.name[0].toUpperCase()))}
  ${filterBy(g,draft,'length','Any length',g.cards.map(c=>c.length))}
 </div>
 <div data-guess-grid>${guessGrid(data,draft)}</div></section></div>`;
}
