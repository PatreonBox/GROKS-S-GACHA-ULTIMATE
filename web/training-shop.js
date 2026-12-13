import {tools} from './training-upgrades.js';
import {gameCommand} from './game-client.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

// Disabled controls still explain what is missing on tap, including touch devices.
if(typeof document!=='undefined')document.addEventListener('pointerdown',e=>{
 const el=e.target.closest?.('button:disabled[data-reason],.training-store button:disabled,.difficulty-controls button:disabled,.drill-choice button:disabled');
 if(!el)return;
 const box=el.closest('dialog')||document.body;
 box.querySelector('.tool-explain')?.remove();
 const msg=document.createElement('div');
 msg.className='tool-explain';msg.setAttribute('role','status');
 msg.textContent=el.dataset.reason||el.title||(el.matches('[data-upgrade]')?'Already fully upgraded.':el.matches('[data-drill]')?'This card is recovering.':'Wait for your last move.');
 box.append(msg);setTimeout(()=>msg.remove(),2350);
},true);
const descriptions={
 hammer:n=>'Start with '+n+' hammer '+(n===1?'charge':'charges')+'. Smash a face up to Hard Demon.',
 undo:n=>'Start with '+(1+n)+' rewinds. Each restores your last two drops.',
 bigger:()=>'Once per run, raise the next 10 drops by one difficulty.',
 shield:()=>'Start each run with a shield that saves you from one collision or fall.',
 boost:()=>'Begin at 250% speed. Switch it on or off between runs.'
};
const fmt=n=>n.toLocaleString('en-US');
export function trainingShop(kind,wallet,sound,apply){
 const saw=kind==='saw',currency=saw?'clears':'points',title=saw?'Saw Run shop':'Level Difficulty shop';
 const dialog=document.createElement('dialog');
 dialog.className='training-store';
 dialog.setAttribute('aria-label',title);
 dialog.innerHTML=`<section class="gd-list-board"><header><h2>${gdText(title)}</h2><button class="outline" aria-label="Close" data-dismiss>${ico('exit')}</button></header>
  <div class="tool-offers"></div><p role="status"></p></section>`;
 document.body.append(dialog);
 let pending=false;
 const label=dialog.querySelector('p');
 function render(){
  const store=wallet.trainingShop??{},balance=store[currency]||0,total=store[saw?'totalClears':'totalPoints']||0;
  dialog.querySelector('.tool-offers').innerHTML=`<div class="tool-funds">${ico(saw?'fire':'star')}${gdText(fmt(balance)+' '+currency,'gold')}<small>${fmt(total)} earned</small></div>`+
   (saw?['boost','shield']:['hammer','undo','bigger']).map(id=>{
    const level=store[id]||0,{costs,title,icon}=tools[id],cost=costs[level],next=Math.min(level+1,costs.length);
    const on=id==='shield'?store.shieldOn:store.enabled;
    const state=cost?fmt(cost):saw?on?'On':'Off':'Max';
    return `<article>${ico(icon)}<div><strong>${gdText(title)}</strong> <small>${level}/${costs.length}</small>
     <div>${descriptions[id](next)}</div>
     ${cost?`<progress value="${Math.min(cost,balance)}" max="${cost}" aria-label="Progress to ${title}"></progress>`:''}</div>
     <button class="${!cost&&saw&&!on?'outline':'bt-primary'}" data-upgrade="${id}" ${cost?cost>balance?'disabled data-reason="Earn '+fmt(cost-balance)+' more '+currency+' to unlock this upgrade."':'':saw?'role="switch" aria-checked="'+!!on+'"':'disabled'}>
     ${ico(cost?saw?'fire':'star':!saw||on?'check':'cross')}${gdText(state)}</button></article>`;
   }).join('');
 }
 label.textContent='Permanent upgrades apply from your next run.';
 dialog.oncancel=e=>{if(pending)e.preventDefault()};
 dialog.onclick=async e=>{
  if(pending)return;
  if(e.target.closest('[data-dismiss]'))return dialog.close();
  const id=e.target.closest('[data-upgrade]')?.dataset.upgrade;
  if(!id)return;
  const store=wallet.trainingShop||{},level=store[id]||0;
  const change=saw&&level?{enabled:!(id==='shield'?store.shieldOn:store.enabled)}:{};
  pending=true;label.textContent='Saving…';
  dialog.querySelectorAll('button').forEach(el=>el.disabled=true);
  try{
   const data=await gameCommand('training.shop',{id,level,...change});
   wallet=data.wallet;apply(wallet);
   label.textContent=tools[id].title+(change.enabled===undefined?' upgraded!':change.enabled?' on':' off');
   sound.playGameReady(change.enabled===undefined?'gdUnlocked':'portalBloop1',{level:.55},()=>dialog.open);
  }catch(err){label.textContent=err.message}
  finally{pending=false;dialog.querySelector('[data-dismiss]').disabled=false;render()}
 };
 dialog.onclose=()=>dialog.remove();
 render();dialog.showModal();
}
