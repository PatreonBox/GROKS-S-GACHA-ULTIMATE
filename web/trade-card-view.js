import {conditionNames,copyLabel,editionOf} from './card-copies.js';
import {cardGrowth} from './card-growth.js';
import {finishLabels} from './card-finishes.js';
import {tradeRead} from './game-client.js';
import {tradeUnits} from './trade-rules.js';
import {playableCard} from './card-frame.js';

const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const points=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
export const tradeNumber=value=>number.format(value);
export const escapeTrade=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const tradeValue=value=>Number.isFinite(value)?number.format(value)+' pts':'--';
export const tradePoints=units=>Number.isFinite(units)?points.format(units/1000)+' pts':'--';
export function tradeDemand(count){
 if(!count)return 'No requests';
 const category=count>=6?'High':count>=3?'Medium':'Low';
 return category+' · '+count+(count===1?' player':' players');
}

export function tradeCardHTML(card,cover,controls='',showMoves=false,marketView=false,recipient=''){
 const {finish,role,market,count,owned,locked}=card;
 const marked=Boolean(recipient)&&Number.isInteger(card.newCopies);
 const duplicates=(count||1)-(card.newCopies||0);
 const status=marked?'<p class="trade-discovery" data-new="'+Boolean(card.newCopies)+'">'+
  (card.newCopies?'New for '+escapeTrade(recipient)+(duplicates?' · '+duplicates+' duplicate'+(duplicates===1?'':'s'):''):
   (duplicates>1?duplicates+' duplicates':'Duplicate')+' for '+escapeTrade(recipient))+'</p>':
  recipient?'<p class="trade-discovery">Collection status unrecorded</p>':'';
 const prints=card.paperCopies||[];
 const printDetails=count&&prints.length?'<details class="trade-print-list"><summary>'+count+(count===1?' copy':' copies')+'</summary><ul>'+
  prints.slice(0,count).map(print=>'<li>'+escapeTrade(copyLabel(print.key))+' · Lv '+cardGrowth(print.training,card.difficulty).level+' · '+conditionNames[print.condition||0]+'</li>').join('')+'</ul></details>':'';
 const flags=(count?'<span class="card-action-tag">×'+count+'</span>':'')+
  (marked&&card.newCopies?'<img class="trade-new-sticker" src="/assets/ui/new-sticker.webp" alt="">':'');
 return '<article class="trade-card trade-listing">'+playableCard(card.paperCopies?.length?{...card,edition:editionOf(card.paperCopies[0].key)}:card,cover,{flags})+
  '<div class="trade-card-main">'+status+'<small class="trade-card-role">'+escapeTrade(role)+(card.paperCopies?.[0]?.condition?' · '+conditionNames[card.paperCopies[0].condition]:'')+(owned?' · '+number.format(owned)+' owned':'')+'</small><dl>'+
  '<div><dt>'+(marketView?'Market value':'Trade value')+'</dt><dd>'+(marketView?tradeValue(market?.value):tradePoints(tradeUnits(card)))+'</dd></div><div><dt>Demand</dt><dd>'+tradeDemand(market?.demand)+'</dd></div></dl>'+
  (locked?'<p class="trade-card-lock">'+escapeTrade(locked)+'</p>':'')+
  (showMoves?'<details class="trade-moves"><summary>Moves</summary><small>Basic attack</small><b>'+escapeTrade(card.basic)+'</b>'+
   '<small>Signature</small><b>'+escapeTrade(card.signature)+'</b><p>'+escapeTrade(card.signatureDetail)+'</p></details>':'')+
  printDetails+controls+'</div></article>';
}

export function levelMarketDetails(root,id){
 const actions=root.querySelector('.detailactions');
 if(!actions)return;
 const section=document.createElement('section');
 section.className='level-market-stats';
 section.innerHTML='<h3>Trade market</h3><p role="status">Loading market data…</p>';
 actions.before(section);
 tradeRead('quotes',{id}).then(({quotes})=>{
  if(!section.isConnected)return;
  section.innerHTML='<h3>Trade market</h3><div>'+Object.entries(finishLabels).map(([finish,label])=>{
   const quote=quotes[finish];
   return '<dl><dt>'+label+'</dt><dd><b>'+tradeValue(quote.value)+'</b><small>'+tradeDemand(quote.demand)+'</small></dd></dl>';
  }).join('')+'</div>';
 }).catch(()=>{if(section.isConnected)section.querySelector('p').textContent='Market data is temporarily unavailable.';});
}
