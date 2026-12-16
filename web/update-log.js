import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {drillSprites} from './drill-sprites.js';

const version='1.1',readKey='gdkingdom.readRelease';
const sections=[
 ['New',[
  ['/community-art/quests.png','Daily Quests','5 slots, 8 claims per day. Refresh each slot every 6 hours.'],
  ['playerXp','Quest rewards','2× base XP. Earn up to 40% more XP and diamonds as you level up.'],
  ['/arcade-art/room/gj_weeklyCrown.png','Weekly Quests','Claim 2 of 3 for 10× XP and diamonds. Insane pays 50 keys, Demon pays 80.'],
  ['/community-art/shield.webp','Clans','Join or create a clan at Level 16. Chat, earn bonuses and collect daily gifts.'],
  ['/assets/ui/card-index-book.webp','Kingdom Wiki','Find cards, edit guides and ask questions with your GDK account.']
 ]],
 ['Training',[
  [drillSprites.portals[2],'Portal of Confusion','Reach 2.5× the old top speed in 5½ minutes.'],
  [drillSprites.saw,'Saw Run','Speed builds more slowly after 550% and caps at 700%.'],
  ['/assets/faces/demon-extreme.webp','Level Difficulty','Softer landings and smoother rolls. Tall stacks can tip.']
 ]],
 ['Cards and economy',[
  ['lock','Card locks','Lock individual copies without starring them. Favorites stay protected.'],
  ['/cube-faces/kit-376.webp','Cube 376','Legendary. Available for 8,000 Mana Orbs.'],
  ['profileFace','Profiles','Drag a player’s 3D cube to rotate it.'],
  ['chart','GDInvest','10-second quotes, bigger swings and timed market events.'],
  ['crown','Admin tools','Grant campaign clears and rewards. Set resources, mines and Army progress.']
 ]],
 ['Mini Games',[
  ['roomFlag','GDKrillion','Your camera follows your jump. New skies and height milestones.'],
  ['/assets/faces/demon-insane.webp','Harder or Easier','500 popular levels per Demon tier, sorted from easiest to hardest.'],
  ['/orb/heart.png','Orb Roulette','5 HP for every player. Clearer item labels and faster shot sounds.']
 ]],
 ['Fixes',[
  ['star','My Cards','Fixed card inspection. Stars and locks sit above the artwork.'],
  ['/arcade-art/category-puzzle.webp','Puzzles','Smoother Nonogram drags, Minesweeper shortcuts and Wordle animations.'],
  ['settings','Interface','New menu transitions, particles and touch controls.']
 ]]
];
const previous=[
 ['chart','GDInvest','Shared market, six assets and portfolio sharing.'],
 ['musicOn','Music Library','Choose a soundtrack for each game in Settings.'],
 ['demonKey','Demon Keys','My emotions grants 100 keys on first clear. Special gives your pick 20× weight. Pro boosts Legendary through Apex up to 10×.'],
 ['gamePlay','Mini Games','Orb Roulette, Harder or Easier and daily puzzles.'],
 ['shopBag','Cards and trading','Open packs, train cards and trade individual copies.'],
 ['battle','Battle Mode','Army trilogies, Campaign and PvP Arena.'],
 ['kingdom','Economy and Kingdom','Coin Mine, gem upgrades, cubes and Kingdom buildings.'],
 ['star','Progression','The tutorial grants Level 1. Later levels require about 30% more XP.']
];
const entries=rows=>rows.map(([key,title,text])=>{
 const icon=key.includes('/')?`<img src="${key}" alt="">`:ico(key);
 return `<article><span>${icon}</span><div><strong>${gdText(title)}</strong><p>${text}</p></div></article>`;
}).join('');
const button=document.querySelector('[data-updates]');
if(button){
 const badge=button.querySelector('img');
 try{badge.hidden=localStorage.getItem(readKey)===version}catch{badge.hidden=false}
 button.onclick=()=>{
  const dialog=document.createElement('dialog');
  dialog.className='update-log gd-list-board';dialog.setAttribute('aria-label','Update '+version);
  dialog.innerHTML=`<header>${ico('kingdom')}<h2>${gdText('Update')} ${gdText(version,'gold')}</h2>
   <button type="button" aria-label="Close">${ico('exit')}</button></header>
   <div class="update-body" tabindex="0" role="region" aria-label="Release notes">
    ${sections.map(([name,rows])=>`<section><h3>${gdText(name,'gold')}</h3>${entries(rows)}</section>`).join('')}
    <details><summary>${gdText('Update 1.0')}</summary><img class="update-banner" src="/assets/release-v1.webp" width="2020" height="832" loading="lazy" alt="GD Kingdom launch">${entries(previous)}</details>
   </div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();badge.hidden=true;
  try{localStorage.setItem(readKey,version)}catch{}
 };
}
