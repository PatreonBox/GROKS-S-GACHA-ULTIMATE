import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {drillSprites} from './drill-sprites.js';

const version='1.2',readKey='gdkingdom.readRelease';
const sections=[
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
    ${sections.map(([name,rows])=>`<section><h3>${gdText(name,'gold')}</h3>${entries(rows)}</section>`).join('')}
    <details><summary>${gdText('Update 1.1')}</summary>${entries(v11.flatMap(([,rows])=>rows))}</details>
    <details><summary>${gdText('Update 1.0')}</summary><img class="update-banner" src="/assets/release-v1.webp" width="2020" height="832" loading="lazy" alt="GD Kingdom launch">${entries(previous)}</details>
   </div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();badge.hidden=true;
  try{localStorage.setItem(readKey,version)}catch{}
 };
}
