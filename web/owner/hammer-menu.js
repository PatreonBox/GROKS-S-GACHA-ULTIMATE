import {soundChip} from './hammer-picker.js';
export {openPicker,soundChip} from './hammer-picker.js';
export {jukebox} from './hammer-audio.js';
export {songCourse,sampleGrid,missingLessons,markLesson,minimum} from './hammer-training.js';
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
  return `<span class="hs-medal" data-grade="${rank[0]}" data-rank="${rank}" aria-label="${accuracy==null?'Unranked':'Rank '+rank}">
   <strong>${accuracy==null?'–':gdText(rank,rank.startsWith('S')?'gold':'white')}</strong></span>`;
 }
 function chartTile(k,main=false){
  const track=bonus[k],locked=k==='hell'&&!boarded;
  const {score,combo,accuracy=(track?personal:levelBests)[k]}=highs[k]||{};
  const label=track?.mix||(k==='hell'?'Insane':'Easy Demon');
  const group=track?'Level '+(3-track.slot):'Challenge '+(k==='hell'?2:1);
  const duration=durationText(Math.round(levelRules[k].duration));
  const stat=(name,value)=>`<span><small>${gdText(name)}</small><b>${value}</b></span>`;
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
    <span class="hs-rank">${gradeLogo(accuracy,locked)}<small>${gdText(locked?'Locked':'Rank')}</small></span>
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
 function songMenu(){
  return `<section class="hs-card hs-list" role="dialog" aria-labelledby="hammer-choices">
   <header>${badge('music')}<h2 id="hammer-choices">${title('Challenges')}</h2>
   <button data-act="back" aria-label="Return to Hammer menu">${badge('close')}</button></header>
   <div class="hs-tracks">${['fixed','hell'].map(k=>chartTile(k)).join('')}</div>
   <footer>First 80% clear · 200 tokens outside the daily limit</footer>
  </section>`;
 }
 function hammerLobby(info,home){
  const endless=mode==='endless'&&!home;
  if(home||endless){
   return `<section class="hs-card hs-selection hs-landing${endless?' hs-inline':''}">
    <div class="hs-tabs" aria-label="Game">${action('hammer','Hammer Showdown','on')}${action('punch','Cube Break')}</div>
    <div class="hs-levels hs-mode" aria-label="Hammer modes">
     ${action('songs','Levels',endless?'':'on')}${action('challenges','Challenges')}${action('endless','Endless',endless?'on':'')}
    </div>
    ${endless?`<div class="hs-inline-info"><div class="hs-end-title"><h2>${title('Endless')}</h2><span>Ashley Wave Trials · 164 BPM</span></div>
     <div class="hs-lives"><img alt="" src="/card-art/heart.webp">5 hearts &nbsp; · &nbsp; Early or late −0.1 &nbsp; · &nbsp; Miss or extra −0.5</div>
     <details class="hs-patterns"><summary>${gdText('Plank rhythms')}</summary>${woodGuide()}</details>
     <div data-runs></div></div>`:
    `<div class="hs-song hs-start">
      ${badge('music','hs-note')}<h2>${title('Hammer Showdown')}</h2>
      <span>Strike when each nail meets the hammer.</span>
     </div>`}
    ${endless?'':soundChip('Rhythm Doctor · Tutorial')}
    <div class="hs-pocket" data-pocket></div>
    ${endless?`<div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>`:''}
    <small data-msg role="status"></small>
   </section>`;
  }
  return `<section class="hs-card hs-encore hs-detail" aria-labelledby="hs-choice">
   <div class="hs-detail-top">
    <button type="button" data-act="challenges" aria-label="All challenges">‹ ${gdText('Challenges')}</button>
    <h2 id="hs-choice">${title('Challenge')}</h2>
    <button class="hs-cross" data-act="hammer" aria-label="Close to Hammer menu">${badge('close')}</button>
   </div>
   <div class="hs-program">
    <div class="hs-chart"><div data-tile>${chartTile(mode,true)}</div>
     <p>${info}</p><details class="hs-patterns"><summary>${gdText('Plank rhythms')}</summary>${woodGuide()}</details>
    </div>
    <div class="hs-progress-box"><div data-runs></div><div class="hs-pocket" data-pocket></div></div>
   </div>
   <div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>
   <small data-msg role="status"></small>
  </section>`;
 }

 return {songMenu,hammerLobby,woodGuide,chartTile,gradeLogo};
}
