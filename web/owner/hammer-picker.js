import {gdText as gd} from '../gd-text.js';
import {clearAccuracy} from '../plaza/rhythm/levels.js';
import {missingLessons} from './hammer-training.js';
import {materials,rhythmKinds} from './hammer-patterns.js';
const bars=Array.from({length:9},(_,i)=>'<i style="--r:'+([.39,.66,.92,.51,.8,1,.61,.41,.72][i])+ '"></i>').join('');
export function soundChip(text){
 return `<button type="button" data-sound class="hs-sound" aria-label="Mute menu music" aria-pressed="false">
 <span class="hs-vu" aria-hidden="true">${bars}</span><span data-now>${text}</span></button>`;
}

const icons={
 back:'M20 12H4m7 7-7-7 7-7',next:'m9 5 7 7-7 7',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
 note:'M9 18V6l11-3v12M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0m11-3a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0',
 timer:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 play:'M6 4v16l14-8Z',tick:'M4 12l5 5L20 6'
};
const icon=k=>['note','timer','play','back','up','down','tick'].includes(k)?`<i class="hs-glyph" style="background-image:var(--pad-${k})" aria-hidden="true"></i>`:`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;

// The order of the setlist is independent of storage keys, artwork reels and scores.
export const sets=[['stage3a','stage3'],['stage4','stage4x']];
export const perfectLabel='<span class="hs-perfect" data-label="PERFECT">PERFECT</span>';
export function openPicker({root,choices,chosen,selected,bonus,badge,fmt,durationText,choose,personal,gradeLogo,progress,skipped,scenes,deck,cube,pointsButton,waveArt}){
 const playlist=cube?['tidal']:['stage3','stage4'];
 const groups=cube?[['easy','normal','hard']]:sets;
 const unit=cube?'objects':'nails',target=clearAccuracy;
 let now=chosen,open=selected,announced,scrollAt=0,touch,art,scrollSum=0,hover;
 const keys=choices;
 const cover=i=>cube?0:i===0?4:1;
 const poster=i=>i===0?2:3;
 const card=i=>root.querySelector('[data-song="'+i+'"]');
 const num=i=>'0'+(i+1);
 const part=i=>bonus[keys[i]];
 const swatch=i=>cube||i?'cyan':'pink';
 const rank=k=>gradeLogo(personal(k).accuracy,false);
 const meta=i=>`<span class="hs-tempo">${icon('note')}${part(i).bpm} BPM ${icon('timer')}${durationText(Math.round(part(i).duration))}</span>`;
 const perfect=k=>personal(k).accuracy===100;
 function selectPerfect(){
  const k=keys[now];
  if(announced!==k&&perfect(k))void deck.tap('perfect');
  announced=k;
 }
 const unlearned=k=>cube?!progress():missingLessons(k,progress()).length;
 const miss=k=>!skipped?.has(cube?'tidal':k)&&unlearned(k);
 function strip(i){
  const s=part(i);
  return `<span class="hs-lp" data-img="${cover(i)}"><b>${num(i)}</b></span>
   <span class="hs-cut"><strong>${gd(s.title)}</strong><span class="hs-mix">${badge(keys[i])}${s.mix}${perfect(keys[i])?perfectLabel:''}</span>${meta(i)}</span>
   ${rank(keys[i])}${icon('next')}`;
 }
 const stat=(label,value)=>`<span><small>${gd(label)}${label==='Accuracy'&&perfect(keys[now])?perfectLabel:''}</small><b>${value}</b></span>`;
 function details(){
  const k=keys[now],s=part(now),best=personal(k);
  const rail=root.querySelector('.hs-beatline');
  rail.dataset.gold=String(perfect(k));
  rail.setAttribute('aria-label',perfect(k)?'Preview · 100% perfect':'Preview');
  const hits=cube?s.count:s.phrases.reduce((n,p)=>n+p.beats.length,0);
  const rows=groups[now].map(key=>`<button data-mix="${key}" aria-pressed="${key===k}">${badge(key)}${gd(bonus[key].mix)}${!unlearned(key)?icon('tick'):''}</button>`).join('');
  const names=cube?['Tap','Quick pairs','Hold and release'].map(t=>`<span style="--grain:#80faff">${t}</span>`).join(''):rhythmKinds(k,s).map(n=>`<span style="--grain:${materials[n].color}">${materials[n].beat}</span>`).join('');
  root.querySelector('.hs-artcopy').innerHTML=`<div class="hs-kicker">${gd('Level '+num(now),'gold')}<i></i>${cube?'Shiawase VIP · Vorlex Remix':now?'150 BPM':'NITRO Remix'}</div>
    <h1>${gd(s.title,'gold')}</h1>
    <div class="hs-attr">${badge(k)}<b>${s.mix}</b><i></i>${meta(now)}<i></i>${hits} ${unit}</div>`;
  root.querySelector('.hs-best').innerHTML=`
    <article>${rank(k)}<div><h3>${gd('Personal best')}</h3>
     <p>${perfect(k)?perfectLabel:best.accuracy==null?'No score yet':best.accuracy>=target?'Stage cleared':'Best attempt'} &nbsp;·&nbsp; ${s.mix}</p></div>${pointsButton()}</article>
    <div class="hs-points-grid">${stat('Score',best.score==null?'–':fmt(best.score))}${stat('Accuracy',best.accuracy==null?'–':best.accuracy+'%')}${stat('Combo',best.combo==null?'–':fmt(best.combo)+'×')}</div>`;
  const pane=root.querySelector('.hs-mix-panel');
  if(!open){
   pane.innerHTML=`<div class="hs-pick-tip">${icon('note')}<span>${gd('Choose a song')}<small>Open a song to choose difficulty and play.</small></span></div>`;
  }else{
   pane.innerHTML=`<div class="hs-diff-label"><b>${gd('Difficulty')}</b><span>${hits} ${unit}</span></div>
    <div class="hs-mixes" role="group" aria-label="Difficulty">${rows}</div>
    <div class="hs-legend"><b>Includes:</b>${names}</div>
    <div class="hs-start-row">${miss(k)?'':`<button data-act="practice">${gd('Tutorial')}</button>`}
    <button class="hs-start-chart" data-act="play">${icon('play')}<span data-play-text>${gd(miss(k)?'Start tutorial':'Play')}</span></button></div>
    <small class="hs-threshold">${miss(k)?'Pass each part at 65% or skip the tutorial.':cube?'First clear earns 300 tokens across all difficulties.':'Tap the screen or use F, J or Space.'}</small><small data-msg role="status"></small>`;
  }
  root.dataset.detail=String(open);
  if(open)choose(k);
 }
 function fillImages(){
  if(!art)return;
  for(const tile of root.querySelectorAll('[data-img]'))tile.style.backgroundImage='url("'+art[tile.dataset.img]+'")';
 }
 function move(index,expand=false,keyboard=false){
  clearTimeout(hover);
  if(index===now&&open===expand&&root.dataset.active)return;
  const changed=index!==now;
  if(changed||!expand)announced=null;
  now=index;open=expand;
  if(changed)root.querySelector('.hs-beatline i').style.width='0%';
  root.dataset.active=swatch(now);
  for(let i=0;i<playlist.length;i++){
   card(i).setAttribute('aria-current',String(i===now));
   card(i).setAttribute('aria-expanded',String(open&&i===now));
   card(i).tabIndex=i===now?0:-1;
  }
  root.querySelector('[data-position]').textContent=num(now)+' / '+num(playlist.length-1);
  deck.cue(playlist[now]);details();
  if(keyboard)card(now).focus({preventScroll:true});
 }
 function step(dir,keyboard){
  const next=Math.min(playlist.length-1,Math.max(0,now+dir));
  if(next!==now){deck.tap('hover');move(next,open,keyboard);if(open)selectPerfect()}
 }
 root.innerHTML=`
  ${playlist.map((_,i)=>`<div class="hs-screen ${swatch(i)}" data-img="${poster(i)}"></div>`).join('')}<div class="hs-shade"></div>
  <header class="hs-pick-bar"><button data-act="back" aria-label="Back to rhythm games">${icon('back')}</button>
    <div class="hs-branded">${badge('music')}<b>${gd(cube?'Cube Levels':'Hammer Levels')}</b></div>
    ${soundChip('Preview · 40%')}
  </header>
  <div class="hs-grid">
   <div class="hs-left"><div class="hs-artcopy" aria-live="polite"></div>
    <div class="hs-best"></div></div>
   <section class="hs-right" aria-label="Song list">
    <div class="hs-song-nav"><h2>${gd(cube?'Select level':'Select song')}</h2><span data-position></span>
     <button data-step="-1" aria-label="Previous song">${icon('up')}</button><button data-step="1" aria-label="Next song">${icon('down')}</button></div>
    <div class="hs-stack">${playlist.map((v,i)=>`<button type="button" data-song="${i}" class="hs-track ${swatch(i)}">${strip(i)}</button>`).join('')}</div>
    <div class="hs-mix-panel"></div>
   </section>
  </div>
  <footer class="hs-pick-foot"><span class="hs-hints">${cube?'<kbd>←</kbd><kbd>→</kbd> Difficulty':'<kbd>↑</kbd><kbd>↓</kbd> Browse'} <kbd>Enter</kbd> Select</span>
    <span class="hs-beatline"><i></i></span><span>${target}% to clear &nbsp; · &nbsp; <b>S+ at 99%</b></span></footer>`;
 const stage=()=>root.isConnected;
 if(cube){
  root.classList.add('hs-wave');
  for(const b of root.querySelectorAll('[data-step]'))b.remove();
  waveArt().then(url=>{if(stage()&&url){art=[url,url,url];fillImages()}}).catch(()=>{});
 }else scenes.jackets().then(urls=>{if(stage()){art=urls;fillImages()}}).catch(()=>{});
 for(let i=0;i<playlist.length;i++){
  const item=card(i);
  // Crossing a second jacket on the way to Play should preserve the selection.
  item.addEventListener('pointermove',e=>{
   // An expanding details panel can move a jacket under a stationary cursor.
   if(e.pointerType!=='mouse'||e.buttons||i===now)return;
   clearTimeout(hover);
   if(!open)return move(i);
   hover=setTimeout(()=>{if(stage()&&item.matches(':hover'))move(i,true)},350);
  });
  item.addEventListener('pointerleave',()=>clearTimeout(hover));
  item.addEventListener('click',()=>{
   move(i,true);selectPerfect();
  });
 }
 root.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<1)return;
  if(cube||root.scrollHeight>root.clientHeight+4&&!e.target.closest('.hs-stack'))return;
  e.preventDefault();const d=e.deltaY*(e.deltaMode?36:1);
  const time=performance.now();
  scrollSum=time-scrollAt>160||scrollSum*d<0?d:scrollSum+d;scrollAt=time;
  if(Math.abs(scrollSum)>14){step(Math.sign(scrollSum));scrollSum=0}
 },{passive:false});
 root.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
 root.addEventListener('touchend',e=>{
  if(!touch||!e.changedTouches.length)return;
  const p=e.changedTouches[0],dy=touch.clientY-p.clientY,dx=touch.clientX-p.clientX;
  touch=null;
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)))step(Math.sign(dx));
  else if(Math.abs(dy)>48&&(root.scrollHeight<=root.clientHeight+4||e.target.closest('.hs-stack')))step(Math.sign(dy));
 },{passive:true});
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.step){step(+btn.dataset.step,false);return}
  if(!btn.dataset.mix)return;
  const key=btn.dataset.mix;
  if(key===keys[now])return;
  keys[now]=key;card(now).innerHTML=strip(now);fillImages();details();selectPerfect();
  root.querySelector('[data-mix="'+key+'"]').focus({preventScroll:true});
 });
 root.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();step(e.key==='ArrowDown'?1:-1,true)}
  if(open&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();const list=groups[now];
   const i=(list.indexOf(keys[now])+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length;
   root.querySelectorAll('[data-mix]')[i].click();
  }
  if(e.key==='Enter'&&e.target.matches('[data-song]')){
   e.preventDefault();if(!e.repeat){if(open)root.querySelector('[data-act=play]')?.click();else card(now).click()}
  }
 });
 move(now,open);card(now).focus({preventScroll:true});
 return {state:()=>({chosen:now,selected:open,key:keys[now]}),collapse:()=>move(now,false,true),
  refresh(){for(let i=0;i<playlist.length;i++)card(i).innerHTML=strip(i);fillImages();details()}};
}
