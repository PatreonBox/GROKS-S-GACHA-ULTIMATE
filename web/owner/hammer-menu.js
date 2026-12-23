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

export function createMenu({mode,bonus,boarded,personal,levelBests,highs,levelRules,titles,
 lastMain,badge,action,fmt,durationText,title}){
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
     <em>${label}${k==='stage3'?' &nbsp;·&nbsp; NITRO Remix':''}</em>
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
  const tracks=levels?[lastMain,'stage3']:['fixed','hell'];
  return `<section class="hs-card hs-list" role="dialog" aria-labelledby="hammer-choices">
   <header>${badge('music')}<h2 id="hammer-choices">${title(levels?'Hammer Levels':'Challenges')}</h2>
   <button data-act="back" aria-label="Close list">${badge('close')}</button></header>
   <div class="hs-tracks">${tracks.map(k=>chartTile(k)).join('')}</div>
   <footer>${levels?badge('lock')+' Private playtest &nbsp; · &nbsp; S+ at 99% accuracy':'First 80% clear · 200 tokens outside the daily limit'}</footer>
  </section>`;
 }
 function hammerLobby(info){
  const track=bonus[mode],endless=mode==='endless';
  const versions=mode==='stage4'||mode==='stage4x';
  return `<section class="hs-card hs-encore">
   <div class="hs-tabs" aria-label="Game">${action('hammer','Hammer Showdown','on')}${action('punch','Cube Break')}</div>
   <div class="hs-levels hs-mode" aria-label="Hammer modes">
    ${action('songs','Levels',track?'on':'')}
    ${action('challenges','Challenges',!track&&!endless?'on':'')}${action('endless','Endless',endless?'on':'')}
   </div>
   <div class="hs-program">
    <div class="hs-chart">
     ${endless?`<h2>${title('Endless')}</h2>`:`<div data-tile>${chartTile(mode,true)}</div>`}
     ${versions?`<div class="hs-deck hs-versions" role="group" aria-label="Chart">
       ${['stage4','stage4x'].map(v=>`<button data-act="${v}" aria-pressed="${mode===v}">${badge(v)}${gdText(bonus[v].mix)}</button>`).join('')}
      </div>`:''}
     <p>${info}</p>
     ${woodGuide()}
    </div>
    <div class="hs-progress-box">
     ${endless?'<div class="hs-costs"><img src="/card-art/heart.webp" alt="">5 hearts · Early or late −0.1 · Miss −0.5</div>':''}
     <div data-runs></div>
     <div class="hs-pocket" data-pocket></div>
    </div>
   </div>
   <div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>
   <small data-msg role="status"></small>
  </section>`;
 }

 return {songMenu,hammerLobby,woodGuide,chartTile};
}
