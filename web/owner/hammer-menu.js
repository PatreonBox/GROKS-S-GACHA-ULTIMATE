
import {perfectLabel} from './hammer-picker.js';
export {perfectLabel};
export {openPicker,soundChip} from './hammer-picker.js';
export {jukebox} from './hammer-audio.js';
export {songCourse,practiceLoop,sampleGrid,missingLessons,markLesson,minimum} from './hammer-training.js';
export {presentation,focusState} from './hammer-stage.js';
import {gdText} from '../gd-text.js';
import {rhythmGrade,clearAccuracy} from '../plaza/rhythm/levels.js';
import {materials as wood,rhythmKinds} from './hammer-patterns.js';
export {materials,hammerLessons,planksFor,challengeWood,splitRhythms} from './hammer-patterns.js';

// The rhythm stylesheet is scoped to this menu and fetched once per session.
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

export function pointsButton(){
 return '<button type="button" class="hs-chart-icon" data-points-board aria-label="Points leaderboard" title="Points leaderboard"><i></i></button>';
}

export function createMenu({mode,bonus,boarded,personal,levelBests,highs,levelRules,titles,
 fresh,mixButton,lastMain,lastGlamour,badge,action,fmt,durationText,title}){
 function gradeLogo(accuracy,locked){
  if(locked)return badge('lock','hs-lock');
  const rank=accuracy==null?'–':rhythmGrade(accuracy).rank;
  const stars={S:rank==='S+'?4:3,A:2,B:2,C:1}[rank[0]]||0;
  const glints='<span class="hs-glint-star" aria-hidden="true"></span>'.repeat(stars);
  return `<span class="hs-medal hs-disc" data-grade="${rank[0]}" data-rank="${rank}" aria-label="${accuracy==null?'Unranked':'Rank '+rank}">
   <i aria-hidden="true" style="background-image:var(--pad-disc${accuracy==null?'B':rank[0]})"></i><strong data-label="${rank}" aria-hidden="true">${rank}</strong>${glints}</span>`;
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
    <span class="hs-rank">${gradeLogo(accuracy,locked)}<small>${!locked&&accuracy===100?perfectLabel:gdText(locked?'Locked':'Rank')}</small></span>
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
   <footer>First ${clearAccuracy}% clear · 200 tokens outside the daily limit</footer>
  </section>`;
 }
 function hammerLobby(info,home){
  const cube=mode==='punch'||mode==='tidal';
  const endless=(cube?mode==='punch':mode==='endless')&&!home;
  if(home||endless){
   return `<section class="hs-card hs-selection hs-landing${endless?' hs-inline':''}">
    <div class="hs-tabs" aria-label="Game">${action('hammer','Hammer Showdown',cube?'':'on')}${action('punch','Cube Break',cube?'on':'')}</div>
    <div class="hs-levels hs-mode" aria-label="Game modes">
     ${action('songs','Levels',(endless?'':'on ')+(fresh?'hs-new':''))}${cube?'':action('challenges','Challenges')}${action(cube?'punch-loop':'endless','Endless',endless?'on':'')}
    </div>
    ${endless?`<div class="hs-inline-info"><div class="hs-end-title"><h2>${title('Endless')}</h2>${cube?'<span>Cube Break</span>':'<span>Ashley Wave Trials · 164 BPM</span>'}${pointsButton()}</div>
     <div class="hs-lives"><img alt="" src="/card-art/heart.webp">5 hearts &nbsp; · &nbsp; Early or late −0.1 &nbsp; · &nbsp; Miss or extra −0.5</div>
     ${cube?`<div class="hs-deck" role="group" aria-label="Cube Break soundtrack">${mixButton('lofi','Lo-fi')}${mixButton('funk','Funk Pop')}</div>`:`<details class="hs-patterns"><summary>${gdText('Plank rhythms')}</summary>${woodGuide()}</details>`}
     <div data-runs></div></div>`:
    `<div class="hs-song hs-start">
      ${cube?'<i class="hs-note pad-square"></i>':badge('music','hs-note')}<h2>${title(cube?'Cube Break':'Hammer Showdown')}</h2>
      <span>${cube?'Punch when each object reaches the glove.':'Strike when each nail meets the hammer.'}</span>
     </div>`}
    <div class="hs-pocket" data-pocket></div>
    ${endless?`<div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>`:''}
    <small data-msg role="status"></small>
   </section>`;
  }
  return `<section class="hs-card hs-encore hs-detail" aria-labelledby="hs-choice">
   <div class="hs-detail-top">
    <button type="button" data-act="challenges" aria-label="All challenges"><i aria-hidden="true"></i>${gdText('Challenges')}</button>
    <h2 id="hs-choice">${title('Challenge')}</h2>
    <button class="hs-cross" data-act="hammer" aria-label="Close to Hammer menu">${badge('close')}</button>
   </div>
   <div class="hs-program">
    <div class="hs-chart"><div data-tile>${chartTile(mode,true)}</div>
     <p>${info}</p><details class="hs-patterns"><summary>${gdText('Plank rhythms')}</summary>${woodGuide()}</details>
    </div>
    <div class="hs-progress-box"><div class="hs-charts">${gdText('Points')}${pointsButton()}</div><div data-runs></div><div class="hs-pocket" data-pocket></div></div>
   </div>
   <div class="hs-playrow">${action('practice','Tutorial')}${action('play','Play','hs-go')}</div>
   <small data-msg role="status"></small>
  </section>`;
 }

 return {songMenu,hammerLobby,woodGuide,chartTile,gradeLogo};
}

export function rankings({host,request,gradeLogo,name,signal,close}){
 const panel=document.createElement('section');
 panel.className='hs-ranks';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Points leaderboard');
 panel.innerHTML=`<div class="hs-card hs-chart-sheet"><header><i></i><h2>${gdText('Points','gold')}</h2><button data-dismiss aria-label="Close rankings"></button></header>
  <h3>${name}</h3><div class="hs-rank-rows" aria-live="polite"></div>
  <footer><button data-prev aria-label="Previous page"></button><b></b><button data-next aria-label="Next page"></button></footer></div>`;
 const get=s=>panel.querySelector(s),list=get('.hs-rank-rows'),back=get('[data-prev]'),more=get('[data-next]');
 const focus=document.activeElement;
 for(const node of host.children)node.inert=true;
 host.append(panel);get('[data-dismiss]').focus({preventScroll:true});
 const dismiss=()=>{
  panel.remove();for(const node of host.children)node.inert=false;
  focus?.focus({preventScroll:true});close();
 };
 panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('[data-dismiss]'))dismiss()});
 // The API returns up to 25 rows. Page through five visible rows at a time.
 let page=0,batch,loaded=-1;
 const pageSize=5,chunk=25;
 async function load(i){
  back.disabled=more.disabled=true;list.innerHTML=gdText('Loading');
  try{
   const offset=i*pageSize,first=offset-offset%chunk;
   if(loaded!==first){
    batch=await request(first);
    loaded=first;
   }
   const {total}=batch,rows=batch.rows.slice(offset-first,offset-first+pageSize);
   if(!panel.isConnected||signal.aborted)return;
   list.replaceChildren();
   for(const r of rows){
    const row=document.createElement('article');
    row.innerHTML=`<b>#${r.place}</b><button data-profile-source="social" aria-haspopup="dialog"><img alt="" referrerpolicy="no-referrer"><span></span></button><strong class="hs-run-score">${r.accuracy===100?perfectLabel:''}${r.score.toLocaleString('en-US')}</strong>${gradeLogo(r.accuracy)}`;
    const button=row.querySelector('button');
    button.dataset.rankedProfile=r.id;
    button.querySelector('span').textContent=r.name;
    const pic=button.querySelector('img');pic.onerror=()=>pic.hidden=true;pic.src=r.avatar;
    list.append(row);
   }
   if(!total)list.innerHTML=`<div class="hs-empty"><i></i>${gdText('No scores yet')}<p>Other players’ best attempts will appear here.</p></div>`;
   list.scrollTop=0;page=i;
   get('footer b').textContent=total?(offset+1)+' – '+(offset+rows.length)+' / '+total:'0 players';
   back.disabled=!i;more.disabled=offset+rows.length>=total;
  }catch{
   list.innerHTML=`<p>Couldn’t load scores.</p><button data-retry>${gdText('Retry')}</button>`;
   get('[data-retry]').onclick=()=>load(i);back.disabled=!page;
  }
 }
 back.onclick=()=>load(page-1);more.onclick=()=>load(page+1);load(0);
 return dismiss;
}

// Keep the play controls in view while retaining all 25 ranked runs.
export function pageRuns(host,rows){
 const entries=[...rows.children],size=5;
 const pages=Math.ceil(entries.length/size);
 let index=0;
 host.className='hs-run-pages';
 host.innerHTML='<button data-run-prev aria-label="Previous five runs"></button><span aria-live="polite"></span><button data-run-next aria-label="Next five runs"></button>';
 const [prev,label,next]=host.children;
 function show(i){
  index=i;
  const start=index*size,end=Math.min(start+size,entries.length);
  for(const [pos,row] of entries.entries())row.hidden=pos<start||pos>=end;
  prev.disabled=!i;next.disabled=i===pages-1;
  label.textContent=(start+1)+'–'+end+' / '+entries.length;
 }
 prev.hidden=next.hidden=pages<2;
 prev.onclick=()=>show(index-1);
 next.onclick=()=>show(index+1);
 show(0);
}
