import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {gameCommand,gameRead} from './game-client.js';
import {compactStat} from './display-numbers.js';
import {listings,orderTotal,portfolio,positionLimit,marketInterval,marketRanges,eventDirections,eventStrengths} from './invest-rules.js';

const image=item=>`<img src="${item.icon}" alt="">`;
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
const pct=n=>(n>0?'+':'')+n.toFixed(2)+'%';
const change=(a,b)=>100*(a-b)/b;
const tone=n=>n<0?'down':n>0?'up':'even';
const gain=n=>`<span class="gi-${tone(n)}" title="${number(n)} coins">${n>0?'+':''}${compactStat(n)}</span>`;
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
function points(values,w,h){
 const hi=Math.max(...values),lo=Math.min(...values);
 return values.map((v,i)=>[+(w*i/(values.length-1)).toFixed(2),+(h-(hi===lo?h/2:h*(v-lo)/(hi-lo))).toFixed(2)].join(',')).join(' ');
}
function ticker(item,{prices,event},selected,range){
 const values=prices.slice(-range),last=values.at(-1),diff=change(last,values[0]);
 return `<button class="gi-asset" data-symbol="${item.symbol}" aria-pressed="${selected}">
  ${image(item)}<span>${item.name}<small>${item.symbol} · ${item.type}</small>${event?'<em>'+eventDirections[event.direction]+'</em>':''}</span>
  <svg class="gi-${tone(diff)}" viewBox="-2 -2 84 36" aria-hidden="true"><polyline points="${points(values,80,32)}"/></svg>
  <b>${number(last)}<small class="gi-${tone(diff)}">${pct(diff)}</small></b></button>`;
}
function chart(item,values,tick,held){
 const last=values.at(-1),diff=change(last,values[0]),high=Math.max(...values),low=Math.min(...values);
 const path=points(values,600,194);
 const y=n=>high===low?97:194*(high-n)/(high-low);
 return `<div class="gi-chart-title">${image(item)}<h3>${gdText(item.name)}</h3>
  <strong>${number(last)} <small class="gi-${tone(diff)}">${pct(diff)}</small></strong></div>
  <div class="gi-plot gi-${tone(diff)}">
  <svg viewBox="0 -8 600 212" preserveAspectRatio="none" role="img" aria-label="${item.name}, low ${low}, high ${high}, last ${last} coins">
   <defs><linearGradient id="gi-fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".45"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
   <path d="M0 0H600M0 97H600M0 194H600M150 0V194M300 0V194M450 0V194" stroke="#aaddff30" fill="none"/>
   <line x1="0" y1="${y(values[0])}" x2="600" y2="${y(values[0])}" stroke="#fff9" stroke-dasharray="5 5"/>
   <polygon points="0,202 ${path} 600,202" fill="url(#gi-fill)"/><polyline points="${path}"/>
   <circle cx="600" cy="${y(last)}" r="4.5" stroke="#fff" stroke-width="2" fill="currentColor"/>
  </svg>
  <span>${number(high)}</span><span>${number((high+low)/2)}</span><span>${number(low)}</span>
  <output hidden></output></div>
  <div class="gi-axis"><span>${clock((tick-values.length+1)*marketInterval)}</span><span>${number(held)} held globally</span><span>Now</span></div>`;
}
export function portfolioMarkup(report,interactive=false){
 if(report.locked)return `<p>${ico('lock')} Unlock GDInvest in the Coin Mine skill tree to start trading.</p>`;
 const {positions,value,cost,realized,unrealized,profit,orders}=report;
 return `<div class="gi-balance">
  <span>Market value<b title="${number(value)}">${compactStat(value)}</b></span>
  <span>Open P&amp;L<b>${gain(unrealized)} ${cost?'<small>'+pct(100*unrealized/cost)+'</small>':''}</b></span>
  <span>Realized P&amp;L<b>${gain(realized)}</b></span>
  <span>Total P&amp;L<b>${gain(profit)}</b></span></div>
  <p>${number(orders)} trades · ${number(cost)} coins invested · Open returns exclude future sale fees.</p>
  ${positions.map(p=>{
   const item=listings.find(s=>s.symbol===p.symbol);
   return `<div class="gi-holding">${image(item)}<div>${item.name}<small>${number(p.units)} units · Avg ${number(p.cost/p.units)}</small></div>
    <div>${number(p.worth)}<small>${gain(p.gain)} (${pct(p.gain/p.cost*100)})</small></div>${interactive?' <button data-symbol="'+p.symbol+'">'+gdText('Trade')+'</button>':''}</div>`;
  }).join('')||'<p>No open positions yet.</p>'}`;
}
export function openInvest(applyWallet,sound){
 const dialog=document.createElement('dialog');
 dialog.className='gi-dialog gd-list-board';
 dialog.setAttribute('aria-label','GDInvest');
 dialog.innerHTML=`<div class="gi-top"><img src="/interface-art/invest/user.png" alt=""><h2>${gdText('GDInvest','gold')}</h2>
  <strong data-gi-time>Connecting…</strong><button class="iconbtn" aria-label="Close GDInvest" data-close>${ico('x')}</button></div>
  <div class="gi-scroll"><div class="gi-nav">${['Market','Portfolio','Activity'].map(tab=>`<button class="outline" data-page="${tab}">${gdText(tab)}</button>`).join('')}<b data-gi-cash></b></div>
  <div data-gi-market><div class="gi-quotes"></div><div class="gi-main">
  <div class="gi-ranges">${marketRanges.map(([n,t])=>`<button data-range="${n}">${t}</button>`).join('')}</div>
  <p data-gi-event hidden></p>
  <div data-chart></div>
  <div class="gi-order"><div data-position></div><div class="gi-fields"><label>Units <input type="number" min="1" step="1" value="1" inputmode="numeric"></label>
   <button data-qty="10">10%</button><button data-qty="50">50%</button><button data-qty="100">Max buy</button><button data-qty="owned">All held</button></div>
   <div class="gi-execute"><button class="primary" data-side="buy"></button><button class="outline" data-side="sell"></button></div></div>
  </div></div><div data-gi-report hidden></div>
  <p role="status"></p>
  <details><summary>How the global market works</summary><p>Everyone trades at the same server price. Prices move every ${marketInterval/1000} seconds. Global demand, momentum and occasional bursts move each listing. Crypto usually swings further. A marked owner event can push a price up or down or increase volatility. The direction is never guaranteed. The dashed line marks the start of the selected period. A new market begins with simulated history.</p>
  <p>Orders fill immediately with a 0.25% fee rounded up, included in both quotes. Max buy uses your available coins. All held selects your full position. Limit of 10M units per asset. Only game coins are used.</p></details></div>`;
 document.body.append(dialog);dialog.showModal();
 const q=s=>dialog.querySelector(s),status=q('[role=status]'),input=q('input');
 let data,asset=listings[0],page='Market',range=marketRanges[1][0],deadline=0,busy=false,loading=false,timer,request;
 const price=()=>data.quotes[asset.symbol].prices.at(-1);
 const owned=()=>data.book.positions?.[asset.symbol]?.units||0;
 function maximum(){
  return Math.max(0,Math.min(positionLimit-owned(),Math.floor(Math.floor(data.coins)*400/(price()*401))));
 }
 function preview(){
  for(const b of dialog.querySelectorAll('[data-side]')){
   const side=b.dataset.side,buy=side==='buy',n=input.valueAsNumber;
   const valid=Number.isSafeInteger(n)&&n>0&&n<=positionLimit;
   const {total,fee}=valid&&data?orderTotal(side,price(),n):{};
   b.disabled=busy||loading||!valid||!data||Date.now()>=deadline||n>(buy?maximum():owned());
   b.innerHTML=gdText(buy?'Buy':'Sell')+'<small>'+(total?number(total)+' coins':'Enter units')+'</small>';
   b.title=fee?'Includes '+number(fee)+' coin fee':'';
  }
 }
 function render(){
  q('[data-gi-market]').hidden=page!=='Market';
  q('[data-gi-report]').hidden=page==='Market';
  for(const b of dialog.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===page));
  if(!data){preview();return}
  q('[data-gi-cash]').innerHTML=ico('coin')+compactStat(data.coins);
  q('[data-gi-cash]').title=number(data.coins)+' coins';
  const report=portfolio(data.book,data.quotes);
  if(page==='Portfolio'){q('[data-gi-report]').innerHTML=portfolioMarkup(report,true);return}
  if(page==='Activity'){
   q('[data-gi-report]').innerHTML='<p>Last 24 fills · Only you can see this history</p>'+(data.book.history?.map(r=>`<div class="gi-holding">
   ${image(listings.find(s=>s.symbol===r.symbol))}<div>${r.side==='sell'?'Sold':'Bought'} ${number(r.units)} ${r.symbol}<small>${new Date(r.at).toLocaleString()} · ${number(r.price)} each</small></div>
   <div>${number(r.total)} coins<small>Fee ${number(r.fee)} ${r.side==='sell'?' · P&amp;L '+gain(r.profit):''}</small></div></div>`).join('')||'<p>No trades yet.</p>');return;
  }
  q('.gi-quotes').innerHTML=listings.map(item=>ticker(item,data.quotes[item.symbol],item===asset,range)).join('');
  for(const b of dialog.querySelectorAll('[data-range]'))b.setAttribute('aria-pressed',String(+b.dataset.range===range));
  const series=data.quotes[asset.symbol],values=series.prices.slice(-range);
  const event=series.event,notice=q('[data-gi-event]');
  notice.hidden=!event;
  if(event){
   const seconds=(event.end-data.tick)*marketInterval/1000;
   notice.textContent='Owner event · '+eventStrengths[event.strength]+' '+eventDirections[event.direction].toLowerCase()+' · '+(seconds>=60?Math.floor(seconds/60)+'m ':'')+(seconds%60?seconds%60+'s ':'')+'left';
  }
  q('[data-chart]').innerHTML=chart(asset,values,data.tick,series.held);
  const plot=q('.gi-plot svg'),label=q('.gi-plot output');
  plot.onpointermove=e=>{
   const box=plot.getBoundingClientRect(),f=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width)),i=Math.round(f*(values.length-1));
   label.hidden=false;label.style.left=(f*100)+'%';label.style.transform=`translateX(-${f*100}%)`;
   label.textContent=clock((data.tick-values.length+1+i)*marketInterval)+' · '+number(values[i]);
  };
  plot.onpointerleave=()=>label.hidden=true;
  const position=report.positions.find(p=>p.symbol===asset.symbol);
  q('[data-position]').innerHTML=position?`Held ${number(owned())} · Avg ${number(position.cost/position.units)} · P&amp;L ${gain(position.gain)}`:'No position · 0.25% fee per trade';
  preview();
 }
 async function refresh(){
  if(busy||loading||!dialog.open||document.hidden)return;
  loading=true;clearTimeout(timer);preview();
  const started=Date.now();
  request=new AbortController();
  try{
   const snapshot=await gameRead('invest',{},AbortSignal.any([request.signal,AbortSignal.timeout(10000)]));
   if(!dialog.open)return;
   data=snapshot;deadline=Date.now()+snapshot.next-snapshot.now-(Date.now()-started)/2;
   if(status.dataset.error){status.textContent='';delete status.dataset.error}
  }catch(error){deadline=0;status.textContent=error.message+' Retrying…';status.dataset.error='1'}
  finally{
   loading=false;
   if(dialog.open){render();timer=setTimeout(refresh,deadline?Math.max(200,deadline-Date.now()+100):5000)}
  }
 }
 async function trade(side){
  if(busy||!data||loading||Date.now()>=deadline)return;
  busy=true;clearTimeout(timer);preview();status.textContent='Placing order…';
  try{
   const {wallet,result:r}=await gameCommand('invest.trade',{symbol:asset.symbol,units:input.valueAsNumber,side,tick:data.tick});
   status.textContent=(side==='buy'?'Bought ':'Sold ')+number(r.units)+' '+r.symbol+' at '+number(r.price)+' · Fee '+number(r.fee)+(side==='sell'?' · Realized '+number(r.profit):'');
   input.value='1';
   // A completed fill must never appear to fail because of optional UI feedback.
   try{
    applyWallet(wallet);
    if(dialog.open)sound.playGameReady('gdCoinCollect',{level:.5},()=>dialog.open);
   }catch(error){console.warn('Trade confirmation',error)}
  }catch(error){status.textContent=error.message}
  finally{busy=false;await refresh()}
 }
 input.oninput=preview;
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('close'in d){dialog.close();return}
  if(busy||!data)return;
  if(d.page)page=d.page;
  if(d.symbol){asset=listings.find(s=>s.symbol===d.symbol);page='Market';input.value='1'}
  if(d.range)range=+d.range;
  if(d.qty){input.value=d.qty==='owned'?owned():Math.floor(maximum()*Number(d.qty)/100);preview();return}
  if(d.side){trade(d.side);return}
  render();
 };
 const time=q('[data-gi-time]');
 const countdown=setInterval(()=>{
  if(document.hidden)return;
  const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  time.textContent=remaining?'Global · '+remaining+'s':loading?'Syncing…':'Reconnecting…';
  if(!remaining&&data&&q('[data-side]:enabled'))preview();
 },500);
 const visibility=()=>{if(document.hidden)clearTimeout(timer);else refresh()};
 document.addEventListener('visibilitychange',visibility);
 dialog.onclose=()=>{document.removeEventListener('visibilitychange',visibility);clearTimeout(timer);clearInterval(countdown);request?.abort();dialog.remove()};
 render();refresh();
 return dialog;
}
