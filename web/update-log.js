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
   ['gamePlay','Mini Games','Try Orb Roulette with up to three opponents, team up for Harder or Easier, or work through the daily puzzles.'],
   ['demonKey','Cards & trading','Open packs, train your levels, complete collections and trade individual card copies.'],
   ['crown','Battle Mode','Build your Army, clear trilogies, and challenge other players in the Arena.'],
   ['chart','Economy & Kingdom','Run the Coin Mine, unlock gem upgrades, collect cubes and build your kingdom.'],
   ['star','Progression','Earn achievements, check rankings and showcase your best cards on your profile.']
  ];
  dialog.innerHTML=`<header><h2>${gdText('Update logs')}</h2><button aria-label="Close">${ico('exit')}</button></header>
   <div class="update-banner"><img src="/assets/gd-kingdom-castle.webp" alt=""><div>${gdText('GD Kingdom','gold')}<b>${gdText('Release · v1.0')}</b></div></div>
   <section>${features.map(([icon,name,desc])=>`<article>${ico(icon)}<div><strong>${gdText(name)}</strong><p>${desc}</p></div></article>`).join('')}</section>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();badge.hidden=true;
  try{localStorage.setItem(readKey,version)}catch{}
 };
}
