import {gdText} from './gd-text.js';
import {ico} from './icons.js';

const button=document.querySelector('[data-updates]');
const readKey='gdkingdom.readRelease',version='1.0';
if(button){
 const badge=button.querySelector('img');
 try{badge.hidden=localStorage.getItem(readKey)===version}catch{badge.hidden=false}
 button.onclick=()=>{
  const dialog=document.createElement('dialog');
  dialog.className='update-log gd-list-board';dialog.setAttribute('aria-label','Update logs');
  const features=[
   ['chart','GDInvest','Unlock the shared market after Scratch Cycle. Buy and sell six assets, check your returns, and choose whether to share your portfolio.'],
   ['gamePlay','Music Library','Choose a track for each game in Settings. Pick Default for the original soundtrack or Off for silence.'],
   ['demonKey','Demon Keys','My emotions awards 100 keys on the first clear. Special gives your chosen card 20× weight. Pro boosts Legendary through Apex by up to 10×.'],
   ['gamePlay','Mini Games','Try Orb Roulette with up to three opponents, team up for Harder or Easier, or work through the daily puzzles.'],
   ['demonKey','Cards & trading','Open packs, train your levels, complete collections and trade individual card copies.'],
   ['crown','Battle Mode','Build your Army, clear trilogies, and challenge other players in the Arena.'],
   ['chart','Economy & Kingdom','Build up to 2 billion coins per second in the Coin Mine, unlock gem upgrades, collect cubes and build your kingdom.'],
   ['star','Progression','The tutorial gets you to Level 1. Later levels take about 30% more XP. Existing players keep their levels.']
  ];
  dialog.innerHTML=`<header><h2>${gdText('Update logs')}</h2><b>v${version}</b><button aria-label="Close">${ico('exit')}</button></header>
   <div class="update-body" tabindex="0" role="region" aria-label="Release notes">
    <img class="update-banner" src="/assets/release-v1.webp" width="2020" height="832" alt="GDK Release!">
    <section>${features.map(([icon,name,desc])=>`<article><span>${ico(icon)}</span><div><strong>${gdText(name)}</strong><p>${desc}</p></div></article>`).join('')}</section>
   </div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();badge.hidden=true;
  try{localStorage.setItem(readKey,version)}catch{}
 };
}
