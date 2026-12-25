import {thumbnailPath} from './level-art.js';
import {cardFace} from './card-print.js';
import {gdText} from './gd-text.js';
import {difficulties} from './drop-access.js';
import {esc,button} from './krillion-ui.js';

export const guessGuide=`<details class="kr-help"><summary>Rules &amp; rewards</summary>
 <p>Work together to identify one secret level in ten minutes. The Haver picks a card. Guessers take turns asking questions. The Haver answers Yes, No or Maybe. You share one final guess.</p>
 <p>The Guesser can make one final guess at any point after the pick. Use up the last question and only that guess remains. A miss or timeout ends the match. A win earns each player up to 2 Demon Keys, with a daily limit of 5 each.</p></details>`;
const face=d=>`<img class="guess-face" src="${cardFace(d)}" alt="">`;

const nameOf=tier=>difficulties[tier]||'All tiers';
function tile(c,action,highlight){
 const place=c.position||c.rating;
 const rank=c.difficulty==='Extreme Demon'&&place?'List #'+place:c.order&&c.rating?'Tier '+Number(c.rating.toFixed(2)):'';
 const offline=!c.local&&globalThis.document?.documentElement?.hasAttribute('data-offline-preview');
 const source=c.local?'/assets/shots/'+c.id+'.webp':offline?cardFace(c.difficulty):thumbnailPath(c.id,'small');
 return `<button type="button" class="guess-card${highlight?' mine':''}${c.crossed?' crossed':''}" data-guess-id="${c.id}" ${action?'data-card-choice="'+c.id+'"':''} aria-label="${esc(c.name)} · ${esc(c.creator)} · ${c.difficulty}${rank?' · '+rank:''}">
  <img class="guess-art${offline?' no-shot':''}" loading="lazy" decoding="async" src="${source}" data-fallback="${cardFace(c.difficulty)}" alt="">
  ${rank?'<b class="guess-rank">'+rank+'</b>':''}
  <span>${face(c.difficulty)} ${esc(c.name)}</span><small>${esc(c.creator)} · ${esc(c.length)}<br>#${c.id}</small></button>`;
}
function canPick(r,id,spectator){
 return !spectator&&(r.phase==='choose'&&id===r.guess.haver||r.phase==='ask'&&id===r.guess.guesser);
}
export function guessGrid({room:r,you,spectator},draft){
 const g=r.guess,v=draft.result;
 if(!v)return '<p>Opening the level catalog…</p>';
 if(v.failed)return '<p>Couldn’t load the level catalog. <button data-cross="retry">Retry</button></p>';
 const {page,pages,count,cards,marked,loading}=v;
 const action=(key,label,off=false)=>`<button type="button" class="${key==='mode'&&draft.cross?'primary':'outline'}" data-cross="${key}" ${off||loading?'disabled':''}>${gdText(label)}</button>`;
 return `<div class="kr-actions guess-mark">${action('mode',draft.cross?'Cross mode on':'Cross mode')}${action('mark','Cross matches',!count)}${action('restore','Restore matches',!marked||!count)}${action('undo','Undo',!v.undo)}${action('reset','Reset',!marked)}</div>
  <div class="kr-actions guess-pages">${button('previous-levels','Prev',false,!page)}
  <select data-guess-page aria-label="Jump to page" ${loading?'disabled':''}>${Array.from({length:pages},(_,i)=>'<option value="'+i+'" '+(i===page?'selected':'')+'>'+(i+1)+' / '+pages+'</option>').join('')}</select>
  <span>${count.toLocaleString()} found · ${marked.toLocaleString()} crossed${loading?' · Loading…':''}</span>${button('next-levels','Next',false,page+1>=pages)}</div>
  <div class="guess-hand ${draft.cross?'marking':''}">${cards.map(c=>
   tile(c,canPick(r,you,spectator)&&!c.crossed,c.id===(draft.chosen||g.mine))).join('')||'<p>No levels match these filters.</p>'}</div>`;
}
function filterBy(g,draft,key,label,values){
 return `<select aria-label="${label}" data-guess-filter="${key}"><option value="">${label}</option>${values.map(v=>
  `<option ${v===draft[key]?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
}
export function guessScene(data,draft){
 const {room:r,you,spectator}=data,g=r.guess;
 const haver=!spectator&&you===g.haver,guesser=!spectator&&you===g.guesser;
 const name=id=>esc(r.players.find(p=>p.id===id)?.name),card=id=>id&&([g.secretCard,g.attempt,draft.choice].find(c=>c?.id===id)||g.cards?.find(c=>c.id===id));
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
   <input aria-label="Question" placeholder="${r.solo?'Easy–Insane?':'Does it start with A?'}" maxlength="150" value="${esc(draft.text)}" required>
   <button class="primary">${gdText('Ask')}</button></form>`:heading('Final guess');
  if(!g.legacy&&nameOf(g.tier)==='Extreme Demon')action+='<p class="guess-order">Top questions use List rank. Top 100 includes List #1 through #100.</p>';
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
 <section class="guess-deck"><h3>${gdText(nameOf(g.tier))} · ${(g.total||0).toLocaleString()} cards</h3>
 ${!g.legacy&&!g.archive&&(g.tier===-1||nameOf(g.tier).endsWith(' Demon'))?'<p class="guess-order">500 most downloaded ranked levels per Demon tier · Easiest to hardest</p>':''}
 <div class="guess-filters">
  <input type="search" aria-label="Filter levels" placeholder="Name, creator or ID" data-guess-filter="filter" value="${esc(draft.filter)}">
  ${g.tier===-1?filterBy(g,draft,'difficulty','All difficulties',difficulties):''}
  ${filterBy(g,draft,'initial','Starts with',[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'])}
  ${filterBy(g,draft,'length','Any length',['Tiny','Short','Medium','Long','XL','Platformer','Unlisted'])}
  <select data-guess-filter="marked" aria-label="Crossed levels"><option value="">All cards</option><option value="remaining" ${draft.marked==='remaining'?'selected':''}>Remaining</option><option value="crossed" ${draft.marked==='crossed'?'selected':''}>Crossed</option></select>
 </div>
 <p class="guess-tip">Right-click a card to cross it off or restore it. On touch, turn on Cross mode and tap. Cross matches applies to every filtered page. Only you see your marks.</p>
 <div data-guess-grid>${guessGrid(data,draft)}</div></section></div>`;
}
