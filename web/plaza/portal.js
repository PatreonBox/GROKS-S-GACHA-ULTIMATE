import {studio} from './plaza-store.js';
import {ico} from '../icons.js';
import {gdText} from '../gd-text.js';
import {byId,catalog,grades,prices,stock,weights,duration} from './catalog.js';
import {art} from './icons.js';
import {gameRead} from '../game-client.js';
art.clover='/reward-media/gacha-luck.webp';
const num=n=>n.toLocaleString('en-US');
const color=['#7fddff','#96f24b','#739eff','#ec7bff','#ffce43'];
const sprite=(name,cl='')=>`<img draggable="false" class="${cl}" src="${art[name]}" alt="">`;
const token=`<span class="v13-token">${sprite('GJ_musicIcon')}</span>`;
const bank=()=>`<span class="v13-bank" title="Rhythm tokens">${token}<b data-v13-money>…</b></span>`;
const corners=sprite('rewardCorner','v13-corner')+sprite('rewardCorner','v13-corner flip');
const golden=s=>gdText(s,'gold');
const show=({mult})=>mult+'×';
const crest={coins:'GJ_coinsIcon',tap:'GJ_hammerIcon',mine:'GJ_coinsIcon2',xp:'GJ_bigStar',training:'GJ_starsIcon',luck:'clover',gems:'GJ_bigDiamond'};
function badge(item){
 return `<span class="v13-badge" style="--glow:${color[item.tier]}" aria-hidden="true">${sprite(crest[item.effect])}<b>${show(item)}</b></span>`;
}
let snapshot,serverOffset=0,installed=false,tray,previous=null;
const time=()=>Date.now()+serverOffset;
const ticking=until=>{
 const n=Math.max(0,Math.ceil((until-time())/1000));
 return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');
};
function tick(){
 if(!snapshot)return;
 const list=snapshot.buffs.filter(b=>byId[b.id]&&b.from<=time()&&b.until>time());
 const key=list.map(b=>b.id+b.until).join(',');
 if(key!==previous){
  previous=key;
  tray.querySelector('.boost-list').innerHTML=list.map(b=>{
   const t=byId[b.id];return `<span title="${t.name} · ${t.label}">${badge(t)}<span>${t.label}<time data-until="${b.until}"></time></span></span>`;
  }).join('');
  tray.hidden=!list.length;
  window.dispatchEvent(new CustomEvent('v13:buffs',{detail:snapshot}));
 }
 for(const el of document.querySelectorAll('.v13-timers [data-until],.v13-line [data-until]')){
  const v=ticking(+el.dataset.until);if(el.textContent!==v)el.textContent=v;
 }
}
function sync(data,notify=false){
 if(snapshot&&snapshot.now>data.now)return;
 snapshot=data;serverOffset=data.now-Date.now();
 if(notify)try{localStorage.setItem('gdk-v13-epoch',String(data.now))}catch{}
 for(const label of document.querySelectorAll('[data-v13-money]'))label.textContent=num(data.balance);
 for(const label of document.querySelectorAll('[data-v13-daily]'))label.textContent=num(data.earned)+' / '+num(data.limit);
 for(const label of document.querySelectorAll('[data-hammer-summary]'))label.textContent=data.hammerPreview?'Levels, Challenges & Endless':'2 levels & Endless';
 for(const meter of document.querySelectorAll('.v13-daily meter')){meter.max=data.limit;meter.value=data.earned}
 tick();
}
const refresh=()=>studio({op:'effects'}).then(data=>sync(data)).catch(()=>{});
function shopDialog(){
 const d=document.createElement('dialog');
 d.className='v13-dialog v13-shop';d.setAttribute('aria-label','Rhythm Shop');
 d.innerHTML=`<div class="v13-body"><header>${sprite('GJ_musicIcon')}<h2>${golden('Rhythm Shop')}</h2>${bank()}<button type="button" class="v13-x" aria-label="Close">×</button></header><div class="v13-content"></div></div>`;
 document.body.append(d);
 d.querySelector('.v13-x').onclick=()=>d.close();
 d.addEventListener('close',()=>{d.remove();void refresh()},{once:true});
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.showModal();
 return [d,d.querySelector('.v13-content')];
}
function guide(){
 return `<div class="v13-guide"><p>Boosts start when bought. Buy the same one again to add time. The strongest coin bonus applies to each activity. Timers run offline.</p>
 ${grades.map((grade,tier)=>`<section style="--glow:${color[tier]}"><h3>${gdText(grade)} <small>${weights[tier]}% per slot · ${stock[tier]} in stock · ${token} ${num(prices[tier])}</small></h3><div>
 ${catalog.filter(i=>i.tier===tier).map(i=>`<article>${badge(i)}<span><b>${i.name}</b>${show(i)} ${i.label} · ${duration(i.minutes)}<small>${i.description}</small></span></article>`).join('')}</div></section>`).join('')}</div>`;
}
export function openShop(initial='plaza'){
 installPortal();
 if(document.querySelector('.v13-shop[open]'))return;
 const [d,body]=shopDialog();
 body.innerHTML=`<nav aria-label="Shop pages">${['plaza','clan','guide'].map((k,i)=>`<button type="button" data-shelf="${k}">${gdText(['Plaza','Clan','Boosts'][i])}</button>`).join('')}</nav><div class="v13-market"></div>`;
 const market=body.querySelector('.v13-market');
 let scope,seq=0,stockData,confirm=-1,locked=false,request;
 const check=()=>{
  if(!d.open||locked||!stockData||scope==='guide')return;
  const now=time();
  if(now>=stockData.reset||stockData.buffs.some(b=>b.until>stockData.now&&b.until<=now))void load(scope);
 };
 const timer=setInterval(check,900);
 const pages=[...body.querySelectorAll('[data-shelf]')];
 function paint(message=''){
  const {room,slots,reset,buffs,balance}=stockData;
  market.innerHTML=`<div class="v13-line"><b></b><span>Refresh in <time data-until="${reset}">${ticking(reset)}</time></span></div>
   <div class="v13-shelf">${slots.map(({id,left},index)=>{
    const item=byId[id],{tier,effect,grade,minutes,name,price,label,stock}=item;
    const active=buffs.find(b=>b.until>time()&&byId[b.id]?.effect===effect);
    const disabled=!left||balance<price||(active&&active.id!==id);
    const cta=!left?'Sold out':active&&active.id!==id?'In use':confirm===index?'Confirm':active?'Extend':'Buy';
    return `<article data-slot="${index}" style="--glow:${color[tier]}">
      <div class="v13-head"><span>${grade}</span><strong>${left}/${stock} left</strong></div>
      <div class="v13-item">${badge(item)}<h3>${gdText(name)}</h3><strong>${show(item)} ${label}</strong><small>${sprite('GJ_timeIcon')}${duration(minutes)}</small></div>
      <button class="v13-action ${confirm===index?'gold':''}" data-pick="${index}" ${disabled?'disabled':''}>${gdText(cta)} ${left?token+num(price):''}</button></article>`;
   }).join('')}</div>
   <p role="status"></p>`;
  market.querySelector('.v13-line b').textContent=scope==='clan'?room+' · Shared for 3 days':'Personal stock · 24 hours';
  market.querySelector('p').textContent=message||'Buy to activate instantly. Timers keep running offline.';
 }
 async function load(target,buy=null){
  if(locked)return;
  scope=target;confirm=-1;stockData=null;
  const id=++seq;
  for(const b of pages)b.setAttribute('aria-pressed',String(b.dataset.shelf===scope));
  if(scope==='guide'){market.innerHTML=guide();return}
  if(buy){
   locked=true;
   for(const b of body.querySelectorAll('button'))b.disabled=true;
   market.querySelector('p').textContent='Checking your order…';
  }else market.innerHTML='<p role="status">Checking stock…</p>';
  try{
   const result=await studio(buy||{op:'shop',scope});if(id!==seq)return;
   stockData=result;request=null;sync(result,!!result.bought);
   if(result.bought)void gameRead('wallet').then(wallet=>document.dispatchEvent(new CustomEvent('gdlb-admin-wallet',{detail:wallet}))).catch(()=>{});
   if(!d.open)return;
   paint(result.bought?byId[result.bought].name+' active!  '+byId[result.bought].description:result.message);
  }catch(error){
   if(id!==seq||!d.open)return;
   if(scope==='clan'&&error.noClan){
    market.innerHTML='<section class="v13-no-clan"><img src="/community-art/shield.webp" alt=""><h3>You&#39;re not in a clan!</h3>'+
     '<button type="button" data-find-clan data-community="clans" class="v13-action">'+gdText('Join Clan')+'</button></section>';
    return;
   }
   if(error.code===403){market.innerHTML='<p role="status">Rhythm Shop opens at level 15.</p>';return}
   market.innerHTML='<p role="status">Could not confirm stock. Check your connection.</p><button class="v13-action" data-retry>Retry</button>';
  }finally{locked=false;for(const b of pages)b.disabled=false}
 }
 body.onclick=e=>{
  const b=e.target.closest('button');if(!b||locked)return;
  if(b.hasAttribute('data-find-clan')){d.close();return}
  if(b.dataset.shelf){request=null;return void load(b.dataset.shelf)}
  if(b.hasAttribute('data-retry'))return void load(scope,request);
  if(!b.hasAttribute('data-pick')||!stockData)return;
  const i=+b.dataset.pick,item=byId[stockData.slots[i].id];
  if(confirm!==i){
   confirm=i;paint('Spend '+num(item.price)+' tokens? '+item.description);
   market.querySelector('[data-pick="'+i+'"]').focus({preventScroll:true});
   return;
  }
  request={op:'buy',scope,slot:i,id:item.id,edition:stockData.edition,order:crypto.randomUUID()};
  void load(scope,request);
 };
 void load(initial);
 return new Promise(resolve=>d.addEventListener('close',()=>{clearInterval(timer);resolve()},{once:true}));
}
export function paintPortal(view,enter){
 view.classList.remove('gd-list-board');
 view.innerHTML=`<section class="v13-portal">
 <div class="v13-stage">
  <div class="v13-contents"><b>What it contains:</b>
   <span>${token} Rhythm Tokens</span><span>${sprite('GJ_hammerIcon')} 2 rhythm minigames</span>
   <span><img src="/interface-art/friends/messages.png" alt="">Chat with friends</span>
  </div>
  <div class="v13-welcome"><strong>v1.31 &nbsp; • &nbsp; LEVEL 15+</strong>
   <h2>${golden('Kingdom Plaza')}</h2><button class="v13-action" data-kingdom-plaza>${gdText('Enter Plaza')}</button>
  </div>
  <div class="v13-daily">${bank()}<span>Rhythm tokens</span><meter min="0" max="1800" value="0"></meter><small><b data-v13-daily>…</b> today</small></div>${corners}
 </div>
 <div class="v13-links">
  <button data-launch="hammer"><svg viewBox="191 84 340 580" aria-hidden="true"><clipPath id="v13-hammer"><path d="M221 206Q240 164 257 145Q290 104 349 102L397 101Q405 102 415 111Q432 123 457 115L472 107L503 107Q509 115 507 149Q507 162 502 163L470 163Q443 151 422 158Q407 160 401 186L403 246L401 290Q402 320 404 347Q407 389 406 426Q404 514 410 625Q411 640 374 641Q339 641 331 630L335 409Q337 318 341 271L339 187Q325 136 303 142Q274 145 230 205Z"/></clipPath><image width="740" height="740" clip-path="url(#v13-hammer)" href="/plaza/rhythm/hammer.webp"/></svg><span>${gdText('Hammer Showdown')}<small data-hammer-summary>2 levels &amp; Endless</small></span></button>
  <button data-launch="punch"><svg viewBox="48 115 470 812" aria-hidden="true"><image width="1536" height="1024" href="/plaza/rhythm/gear.webp"/></svg><span>${gdText('Cube Break')}<small>Tidal Wave &amp; Endless</small></span></button>
  <button data-launch="shop">${token}<span>${golden('Rhythm Shop')}<small>Daily power-ups</small></span></button>
 </div>
 </section>`;
 for(const b of view.querySelectorAll('[data-launch]'))b.onclick=()=>enter(b.dataset.launch);
 void refresh();
}
export function installPortal(){
 if(installed)return;
 installed=true;
 if(!document.querySelector('link[href="/plaza/encore.css"]')){
  const css=document.createElement('link');css.rel='stylesheet';css.href='/plaza/encore.css';document.head.append(css);
 }
 {
  tray=document.createElement('aside');tray.className='v13-timers';tray.hidden=true;tray.setAttribute('aria-label','Active boosts');
  tray.innerHTML='<button type="button" aria-controls="activeBoosts">'+ico('right')+'</button><div class="boost-list" id="activeBoosts"></div>';
  const toggle=tray.querySelector('button'),list=tray.querySelector('.boost-list');
  let collapsed=false,kingdom=false,shownInKingdom=false;
  try{collapsed=localStorage.getItem('gdk.hide-boosts')==='1'}catch{}
  function syncTray(){
   const next=location.hash.split('/')[0]==='#kingdom';
   if(kingdom!==next){kingdom=next;shownInKingdom=false}
   list.hidden=kingdom?!shownInKingdom:collapsed;
   toggle.setAttribute('aria-expanded',String(!list.hidden));
   toggle.setAttribute('aria-label',list.hidden?'Show power-ups':'Hide power-ups');
   toggle.title=toggle.getAttribute('aria-label');
  }
  toggle.onclick=()=>{
   if(kingdom)shownInKingdom=!shownInKingdom;
   else{
    collapsed=!collapsed;
    try{localStorage.setItem('gdk.hide-boosts',collapsed?'1':'0')}catch{}
   }
   syncTray();
  };
  window.addEventListener('hashchange',syncTray);
  document.addEventListener('gdk-section',syncTray);
  syncTray();document.body.append(tray);
 }
 document.addEventListener('close',e=>{if(e.target.matches?.('.pz-screen,#gameCommunity'))void refresh()},true);
 window.addEventListener('storage',e=>{if(e.key==='gdk-v13-epoch')void refresh()});
 document.addEventListener('gdk-daily-luck',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
 setInterval(tick,1000);void refresh();
}

