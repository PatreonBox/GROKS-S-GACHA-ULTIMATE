export {presentation,focusState} from './hammer-stage.js';
import {gdText} from '../gd-text.js';
import {rhythmGrade} from '../plaza/rhythm/levels.js';
import {materials as wood,rhythmKinds} from './hammer-patterns.js';
export {materials,hammerLessons,planksFor,challengeWood,splitRhythms} from './hammer-patterns.js';

// The playtest stylesheet is scoped to this menu and fetched once per session.
export function loadStyle(){
 if(document.querySelector('[data-hammer-style]'))return;
 const link=document.createElement('link');
 link.rel='stylesheet';link.href='/owner/hammer-menu.css';link.dataset.hammerStyle='';
 document.head.append(link);
}

// A lighter route through the same performance. Keep only real chart onsets,
// leaving at least a beat between taps. Never mutate the original chart.
export function glamourIntro(song){
 let previous=-Infinity;
 const beats=song.phrases.flatMap(p=>p.beats).filter(beat=>{
  if(beat-previous<1)return false;
  previous=beat;
  return true;
 });
 return {...song,mode:'stage3a',mix:'Harder',
  info:'Follow the main pulse. Watch for blue offbeats and two three-nail sections.',
  phrases:[{kind:0,beats}]};
}

export function createMenu({mode,bonus,boarded,personal,levelBests,highs,levelRules,titles,
 lastMain,lastGlamour,badge,action,fmt,durationText,title}){
 function gradeLogo(accuracy,locked){
  if(locked)return badge('lock','hs-lock');
  const rank=accuracy==null?'–':rhythmGrade(accuracy).rank;
  return `<span class="hs-medal" data-grade="${rank[0]}" aria-label="${accuracy==null?'Unranked':'Rank '+rank}">
   <strong>${rank}</strong></span>`;
 }
 function chartTile(k,main=false){
  const track=bonus[k],locked=k==='hell'&&!boarded;
  const {score,combo,accuracy=(track?personal:levelBests)[k]}=highs[k]||{};
  const label=track?.mix||(k==='hell'?'Insane':'Easy Demon');
  const group=track?'Level '+track.slot:'Challenge '+(k==='hell'?2:1);
  const duration=durationText(Math.round(levelRules[k].duration));
  const stat=(name,value)=>`<span><small>${name}</small><b>${value}</b></span>`;
  const totals=locked?'':`<span class="hs-pbs">
   ${stat('Best score',score==null?'–':fmt(score))}
   ${stat('Accuracy',accuracy==null?'–':accuracy+'%')}
   ${stat('Best combo',combo==null?'–':fmt(combo)+'×')}
   </span>`;
  return `<button type="button" class="hs-tile" data-chart="${k}" data-act="${main?(track?'songs':'challenges'):k}"
   ${main?'aria-haspopup="dialog" aria-label="Choose '+(track?'level':'challenge')+'"':`aria-pressed="${k===mode}"`} ${locked?'disabled':''}>
    ${badge(k,'hs-face')}
    <span class="hs-name">
     <small>${group} &nbsp;·&nbsp; ${track?.bpm||120} BPM &nbsp;·&nbsp; ${duration}</small>
     <b>${title(titles[k])}</b>
     <em>${label}${track?.slot===2?' &nbsp;·&nbsp; NITRO Remix':''}</em>
    </span>
    <span class="hs-rank">${gradeLogo(accuracy,locked)}<small>${locked?'Locked':'Rank'}</small></span>
    ${locked?'<span class="hs-unlock">Finish Supermarket Boarding to unlock</span>':totals}
   </button>`;
 }
 function woodGuide(recap=false){
  const kinds=rhythmKinds(mode,bonus[mode]);
  return `<div class="hs-wood" aria-label="${recap?'Patterns learned':'Plank rhythms'}">
   ${kinds.map(i=>{
    const w=wood[i];
    return `<span style="--grain:${w.color}"><b>${w.name}</b> <i>${w.beat}</i>${!recap&&mode==='endless'&&w.unlock?` <em>${w.unlock} nails</em>`:''}</span>`;
   }).join('')}
  </div>`;
 }
 function songMenu(group){
  const levels=group==='songs';
  const tracks=levels?[lastMain,lastGlamour]:['fixed','hell'];
  return `<section class="hs-card hs-list" role="dialog" aria-labelledby="hammer-choices">
   <header>${badge('music')}<h2 id="hammer-choices">${title(levels?'Hammer Levels':'Challenges')}</h2>
   <button data-act="back" aria-label="Return to Hammer menu">${badge('close')}</button></header>
   <div class="hs-tracks">${tracks.map(k=>chartTile(k)).join('')}</div>
   <footer>${levels?badge('lock')+' Private playtest &nbsp; · &nbsp; S+ at 99% accuracy':'First 80% clear · 200 tokens outside the daily limit'}</footer>
  </section>`;
 }
 function hammerLobby(info,home){
  const track=bonus[mode],endless=mode==='endless';
  if(home){
   return `<section class="hs-card hs-selection hs-landing">
    <div class="hs-tabs" aria-label="Game">${action('hammer','Hammer Showdown','on')}${action('punch','Cube Break')}</div>
    <div class="hs-levels hs-mode" aria-label="Hammer modes">
     ${action('songs','Levels','on')}${action('challenges','Challenges')}${action('endless','Endless')}
    </div>
    <div class="hs-song hs-start">
     ${badge('music','hs-note')}
     <h2>${title('Hammer Showdown')}</h2>
     <span>Strike when each nail meets the hammer.</span>
    </div>
    <div class="hs-pocket" data-pocket></div>
    <small data-msg role="status"></small>
   </section>`;
  }
  const choices=track?.slot===1?['stage4','stage4x']:['stage3a','stage3'];
  const heading=track?'Choose difficulty':endless?'Endless':'Challenge';
  const goBack=track?'songs':endless?'hammer':'challenges';
  return `<section class="hs-card hs-encore hs-detail" aria-labelledby="hs-choice">
   <div class="hs-detail-top">
    <button type="button" data-act="${goBack}" aria-label="${track?'All levels':endless?'Hammer menu':'All challenges'}">‹ ${track?'Levels':endless?'Menu':'Challenges'}</button>
    <h2 id="hs-choice">${title(heading)}</h2>
    <button class="hs-cross" data-act="hammer" aria-label="Close to Hammer menu">${badge('close')}</button>
   </div>
   <div class="hs-program">
    <div class="hs-chart">
     ${endless?'':`<div data-tile>${chartTile(mode,true)}</div>`}
     ${track?`<div class="hs-deck hs-versions" role="group" aria-label="Difficulty">
       ${choices.map(v=>`<button data-act="${v}" aria-pressed="${mode===v}">${badge(v)}${gdText(bonus[v].mix)}</button>`).join('')}
      </div>`:''}
     <p>${info}</p>
     ${endless?woodGuide():`<details class="hs-patterns"><summary>Plank rhythms</summary>${woodGuide()}</details>`}
    </div>
    <div class="hs-progress-box">
     ${endless?'<div class="hs-costs"><img src="/card-art/heart.webp" alt="">5 hearts · Early or late −0.1 · Miss −0.5</div>':''}
     <div data-runs></div>
     ${track?'':'<div class="hs-pocket" data-pocket></div>'}
    </div>
   </div>
   <div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>
   <small data-msg role="status"></small>
  </section>`;
 }

 return {songMenu,hammerLobby,woodGuide,chartTile};
}
