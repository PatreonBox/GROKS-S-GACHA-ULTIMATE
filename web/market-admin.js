import {listings,marketInterval,eventMinutes,eventDirections,eventStrengths} from './invest-rules.js';
import {gameConfirm} from './game-confirm.js';
import {gdText} from './gd-text.js';

export function setupMarketAdmin(panel,call,canOpen){
 const tab=document.createElement('button'),pane=document.createElement('section');
 tab.type='button';tab.className='outline';tab.dataset.adminTab='market';
 tab.setAttribute('aria-pressed','false');tab.textContent='Market';
 pane.dataset.adminPane='market';pane.hidden=true;
 panel.querySelector('[data-admin-tab="maintenance"]').before(tab);
 panel.querySelector('[data-admin-pane="maintenance"]').before(pane);
 pane.innerHTML=`<h3>${gdText('GDInvest','gold')} · Market events</h3>
  <p>Events start on the next quote. Players see price changes. Only you can see event details. Each asset can have one event at a time.</p>
  <div class="gi-listings"></div>
  <form class="gi-control"><fieldset disabled>
   <label>Direction<select name="direction">${Object.entries(eventDirections).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>
   <label>Strength<select name="strength">${eventStrengths.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
   <label>Duration<select name="minutes">${eventMinutes.map(n=>`<option value="${n}">${n} min</option>`).join('')}</select></label>
   <p data-impact></p>
   <div><button class="primary" type="submit">Start event</button><button class="outline" type="button" data-stop>Stop event</button></div>
  </fieldset></form>
  <p role="status"></p>`;
 const q=s=>pane.querySelector(s),form=q('form'),fields=form.elements,status=q('[role=status]');
 const board=q('.gi-listings');
 board.innerHTML=listings.map(item=>`<button type="button" data-ticker="${item.symbol}"><img src="${item.icon}" alt=""><b>${item.symbol}</b><span></span><small></small></button>`).join('');
 let snapshot,symbol=listings[0].symbol,timer,busy=false,seq=0;
 const active=()=>panel.open&&!pane.hidden&&canOpen();
 const selected=()=>snapshot?.rows.find(row=>row.symbol===symbol);
 function display(){
  const row=selected();
  q('fieldset').disabled=busy||!row;
  q('[data-stop]').disabled=!row?.event;
  q('[type=submit]').textContent=(row?.event?'Replace':'Start')+' event';
  const effect={up:'Adds upward pressure',down:'Adds downward pressure',wild:'Increases swings in both directions'}[fields.direction.value];
  q('[data-impact]').textContent=effect+' on '+symbol+'. Prices can still move against a trend.';
  for(const b of board.children){
   const item=snapshot?.rows.find(r=>r.symbol===b.dataset.ticker);
   b.setAttribute('aria-pressed',String(symbol===b.dataset.ticker));
   b.disabled=busy;
   if(!item)continue;
   b.querySelector('span').textContent=item.price.toLocaleString('en-US');
   const ev=item.event;
   b.querySelector('small').textContent=ev?eventStrengths[ev.strength]+' '+eventDirections[ev.direction]+' · '+(ev.end-snapshot.tick)*marketInterval/1000+'s':'Normal';
   b.toggleAttribute('data-live',Boolean(ev));
  }
 }
 function stop(){seq++;clearTimeout(timer);snapshot=null;busy=false}
 async function refresh(command){
  if(!active()||busy)return;
  const id=++seq;
  clearTimeout(timer);
  if(command){busy=true;display()}
  try{
   const fresh=await call(command);
   if(id!==seq||!active())return;
   snapshot=fresh;
   if(command)status.textContent=command.symbol+(command.direction==='clear'?' event stopped.':' event set for the next quote.');
   else if(status.dataset.retry)status.textContent='';
   delete status.dataset.retry;
  }catch(error){
   if(id!==seq)return;
   snapshot=null;status.textContent=error.message+' Refreshing…';status.dataset.retry='1';
  }finally{
   if(id===seq){
    busy=false;display();
    if(active())timer=setTimeout(()=>refresh(),marketInterval);
   }
  }
 }
 async function change(clear){
  const row=selected();
  if(!row||busy||!active())return;
  const direction=clear?'clear':fields.direction.value;
  const command={symbol,direction,revision:row.revision,requestId:crypto.randomUUID()};
  if(!clear)Object.assign(command,{minutes:Number(fields.minutes.value),strength:Number(fields.strength.value)});
  const prompt=clear?`Stop the event on ${symbol}?`:
   `${row.event?'Replace the current event with':'Start'} a ${eventStrengths[command.strength].toLowerCase()} ${eventDirections[direction].toLowerCase()} event on ${symbol} for ${command.minutes} minutes? This affects all players.`;
  if(await gameConfirm(prompt,clear?'Stop':'Apply'))await refresh(command);
 }
 form.onsubmit=e=>{e.preventDefault();change(false)};
 form.onchange=display;
 q('[data-stop]').onclick=()=>change(true);
 board.onclick=e=>{const button=e.target.closest('[data-ticker]');if(button&&!busy){symbol=button.dataset.ticker;display()}};
 panel.addEventListener('close',stop);
 return name=>{
  stop();
  if(name==='market'){status.textContent='';display();refresh()}
 };
}
