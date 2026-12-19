import {compactStat} from './display-numbers.js';
import {conditionNames,copyLabel,editionOf} from './card-copies.js';
import {cardGrowth} from './card-growth.js';
import {moveArt} from './combat-arts.js';
import {finishLabels} from './card-finishes.js';
import {tradeRead} from './game-client.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tradeBundleTotal,tradeUnits} from './trade-rules.js';
import {playableCard,cardQuantity} from './card-frame.js';

const points=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
export const tradeNumber=value=>compactStat(value);
export const escapeTrade=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const tradeValue=value=>Number.isFinite(value)?compactStat(value)+' pts':'--';
export const tradePoints=units=>Number.isFinite(units)?compactStat(units/1000,points)+' pts':'--';
export const tradeBadge=(type,icon,label,title='')=>'<span class="trade-badge" data-badge="'+type+'"'+
 (title?' title="'+escapeTrade(title)+'"':'')+'>'+ico(icon)+gdText(label)+'</span>';
export const liveTradeBadge=parties=>parties>0?tradeBadge('in-trade','trade','Being traded'):'';
export function tradeStockBadge(owned,selected=0){
 if(!Number.isSafeInteger(owned)||owned<0)return '';
 const left=owned-selected;
 if(left<0||owned===0)return tradeBadge('last-copy','copy','Copies Unavailable','The selected quantity is no longer available.');
 if(left===0)return tradeBadge('last-copy','copy','Last Tradable Copy','You would have no tradable copies of this finish left.');
 if(left===1)return tradeBadge('last-copy','copy',selected?'No Spares Left':'No Spares',
  'One tradable copy of this finish '+(selected?'would remain.':'in your collection.'));
 const spares=left-1;
 return tradeBadge('spare','copy',compactStat(spares)+(spares===1?' Spare':' Spares')+(selected?' Left':''),
  left+' tradable copies of this finish '+(selected?'would remain.':'in your collection.'));
}
export function tradeDemand(count){
 if(!count)return 'No requests';
 const category=count>=6?'High':count>=3?'Medium':'Low';
 return category+' · '+count+(count===1?' player':' players');
}

function tradeMoves(card){
 const rows=card.moves?.length?card.moves.map(({id,label,art,artwork,name,detail,level})=>
  '<div class="trade-move" data-move-slot="'+escapeTrade(id)+'">'+moveArt(art,artwork)+'<div><small>'+
  escapeTrade(id==='strike'?'Basic attack':label)+(level>card.level?' · Lv '+level:'')+'</small><b>'+escapeTrade(name)+
  '</b><p>'+escapeTrade(detail)+'</p></div></div>').join(''):
  '<small>Basic attack</small><b>'+escapeTrade(card.basic)+'</b><small>Signature</small><b>'+escapeTrade(card.signature)+
  '</b><p>'+escapeTrade(card.signatureDetail)+'</p>';
 return '<details class="trade-moves"><summary>Moves</summary>'+rows+'</details>';
}

export function tradeCardHTML(card,cover,controls='',showMoves=false,marketView=false,recipient=''){
 const {finish,role,market,count,owned,locked,newCopies,recipientFinishKnown,tradingParties}=card;
 const marked=Boolean(recipient)&&(Number.isInteger(newCopies)||typeof recipientFinishKnown==='boolean');
 const newFinish=marked&&!newCopies&&finish!=='standard'&&recipientFinishKnown===false;
 const duplicates=(count||1)-Number(Boolean(newCopies)||newFinish);
 const them=recipient==='them';
 const discoveryBadge=(type,icon,label)=>tradeBadge(type,icon,label+(them?' for Them':''),label+(them?' for them':' for you'));
 const discovery=marked?(newCopies?discoveryBadge('new','addCopy','New Card'):
  newFinish?discoveryBadge(finish,finish,'New '+finishLabels[finish]):'')+
  (duplicates?discoveryBadge('duplicate','copy',duplicates>1?duplicates+' Duplicates':'Duplicate'):''):'';
 const badges=discovery+(them?tradeStockBadge(owned,count):'')+liveTradeBadge(tradingParties);
 const prints=card.paperCopies||[];
 const printDetails=count&&prints.length?'<details class="trade-print-list"><summary>'+count+(count===1?' copy':' copies')+'</summary><ul>'+
  prints.slice(0,count).map(print=>'<li>'+escapeTrade(copyLabel(print.key))+' · Lv '+cardGrowth(print.training,card.difficulty).level+' · '+conditionNames[print.condition||0]+'</li>').join('')+'</ul></details>':'';
 const flags=cardQuantity(count);
 return '<article class="trade-card trade-listing">'+(controls?'<div class="trade-top-actions">'+controls+'</div>':'')+playableCard(card.paperCopies?.length?{...card,edition:editionOf(card.paperCopies[0].key)}:card,cover,{flags})+
  '<div class="trade-card-main">'+(marketView?'<b class="trade-name">'+escapeTrade(card.row?.[1]||card.title||card.name)+'</b>':'')+(badges?'<div class="trade-badges">'+badges+'</div>':'')+'<small class="trade-card-role">'+escapeTrade(role)+(card.paperCopies?.[0]?.condition?' · '+conditionNames[card.paperCopies[0].condition]:'')+(Number.isSafeInteger(owned)?' · '+compactStat(owned)+' tradable':'')+'</small><dl>'+
  '<div><dt>'+(marketView?'Market value':count>1?'Copy total':'Trade value')+'</dt><dd>'+(marketView?tradeValue(market?.value):
   tradePoints(count?tradeBundleTotal([card]):tradeUnits(card)))+'</dd></div><div><dt>Demand</dt><dd>'+tradeDemand(market?.demand)+'</dd></div></dl>'+
  (locked?'<p class="trade-card-lock">'+escapeTrade(locked)+'</p>':'')+
  (showMoves?tradeMoves(card):'')+
  printDetails+'</div></article>';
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
