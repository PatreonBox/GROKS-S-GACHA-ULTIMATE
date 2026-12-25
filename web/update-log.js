import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {drillSprites} from './drill-sprites.js';

const version='1.31',readKey='gdkingdom.readRelease';
const sections=[
 ['Arena battles',[
  ['pvp','Arena stats and five card roles'],
  ['arena','Restored area hits, chains and shield breaks'],
  ['star','35 effect families and 126 level themes'],
  ['players','Host a duel or team up in private 2v2'],
  ['/community-art/shield.webp','Same clan battles give zero Elo']
 ]],
 ['Rhythm games',[
  ['/interface-art/music-note.png','Hammer Showdown and Cube Break timing meter'],
  ['chart','See early taps, late taps and hold releases'],
  ['gamePlay','Replay a tough section without risking a score'],
  ['settings','Separate offsets and optional timing suggestions']
 ]],
 ['Your Kingdom',[
  ['kingdom','Display a collected card in each house'],
  ['star','Build friendship and unlock two new frames'],
  ['info','Top questions now show the matching List rank']
 ]]
];
const v13=[
 ['Kingdom Plaza',[
  ['/interface-art/branding/winter-castle.webp','Meet friends, chat and trade at level 15'],
  ['gamePlay','Hammer Showdown and Cube Break'],
  ['settings','Calibrate your timing and practice both games'],
  ['/interface-art/music-note.png','Earn up to 1,800 Rhythm Tokens a day'],
  ['shopBag','18 boosts in the Rhythm Shop'],
  ['/community-art/quests.png','Plaza Soundcheck daily quest']
 ]],
 ['Clans',[
  ['/community-art/shield.webp','Clan Shop restocks every 3 days'],
  ['musicOn','Rhythm Clan relay • 100 keys and 500 gems']
 ]],
 ['PvP and Economy',[
  ['specialKey','Season 1 • Special Keys and 30% more gems'],
  ['kingdom','Kingdom timers now take 10x as long'],
  ['chart','Trade Market • 40 cards per page, demand and value sorting'],
  ['mine',"Doggie's Stream and new mine upgrades"],
  ['battle','Army squads and Ghess practice']
 ]]
];
const v12=[
 ['Added',[
  ['/community-art/safe.png','Clan Safe'],
  ['star','Star Upgrades'],
  ['kingdom','Tower Level 5'],
  ['house','New houses, computers and visitors'],
  ['demonKey','Custom draws and Draw Again'],
  ['settings','Low detail and Ultra performance']
 ]],
 ['Updated',[
  ['pvp','Four-card PvP squads'],
  ['/community-art/shield.webp','Clan Elo goals'],
  ['profileFace','3D cube textures']
 ]]
];
const v11=[
 ['Added',[
  ['/community-art/quests.png','Daily quests'],
  ['/arcade-art/room/gj_weeklyCrown.png','Weekly quests'],
  ['/community-art/shield.webp','Clans and clan quests'],
  ['/arcade-art/room/gj_eventCrown.png','Clan icons, banners and frames'],
  ['/interface-art/friends/messages.png','Room chat and emojis'],
  ['players','Clan invites and privacy'],
  ['/assets/ui/card-index-book.webp','Kingdom Wiki'],
  ['lock','Card locks and favorites'],
  ['/cube-faces/kit-376.webp','Cube 376'],
  ['profileFace','3D profile cubes']
 ]],
 ['Updated',[
  ['playerXp','Quest rewards and refreshes'],
  ['chart','GDInvest'],
  [drillSprites.portals[2],'Portal of Confusion'],
  [drillSprites.saw,'Saw Run'],
  ['/assets/faces/demon-extreme.webp','Level Difficulty physics'],
  ['roomFlag','GDKrillion'],
  ['/assets/faces/demon-insane.webp','Harder or Easier'],
  ['/orb/heart.png','Orb Roulette'],
  ['/arcade-art/category-puzzle.webp','Daily puzzles'],
  ['settings','Menus and animations']
 ]],
 ['Fixed',[
  ['star','Card inspection and badges']
 ]]
];
const previous=[
 ['chart','GDInvest'],
 ['musicOn','Music Library'],
 ['demonKey','Demon Keys'],
 ['gamePlay','Mini Games'],
 ['shopBag','Cards and trading'],
 ['battle','Battle Mode'],
 ['kingdom','Economy and Kingdom'],
 ['star','Progression']
];
const entries=rows=>rows.map(([key,title])=>{
 const icon=key.includes('/')?`<img src="${key}" alt="">`:ico(key);
 return `<article><span>${icon}</span><strong>${gdText(title)}</strong></article>`;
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
    <div style="position:relative"><img class="update-banner" src="/plaza/banner.webp" alt="The Kingdom Plaza fountain and arcade stalls"><strong style="position:absolute;bottom:12%;left:0;width:100%;text-align:center;font-size:clamp(20px,4vw,38px);filter:drop-shadow(0 3px 1px #13233c)">${gdText('Arena and Rhythm','gold')}</strong></div>
    ${sections.map(([name,rows])=>`<section><h3>${gdText(name,'gold')}</h3>${entries(rows)}</section>`).join('')}
    <details><summary>${gdText('Update 1.3')}</summary>${entries(v13.flatMap(([,rows])=>rows))}</details>
    <details><summary>${gdText('Update 1.2')}</summary>${entries(v12.flatMap(([,rows])=>rows))}</details>
    <details><summary>${gdText('Update 1.1')}</summary>${entries(v11.flatMap(([,rows])=>rows))}</details>
    <details><summary>${gdText('Update 1.0')}</summary><img class="update-banner" src="/assets/release-v1.webp" width="2020" height="832" loading="lazy" alt="GD Kingdom launch">${entries(previous)}</details>
   </div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();badge.hidden=true;
  try{localStorage.setItem(readKey,version)}catch{}
 };
}
