import {compactStat} from './display-numbers.js';
import {conditionNames,copyLabel,editionOf} from './card-copies.js';
import {cardGrowth} from './card-growth.js';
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
export function tradeDemand(count){
 if(!count)return 'No requests';
 const category=count>=6?'High':count>=3?'Medium':'Low';
 return category+' · '+count+(count===1?' player':' players');
}

export function tradeCardHTML(card,cover,controls='',showMoves=false,marketView=false,recipient=''){
 const {finish,role,market,count,owned,locked,newCopies,recipientFinishKnown,tradingParties}=card;
 const marked=Boolean(recipient)&&(Number.isInteger(newCopies)||typeof recipientFinishKnown==='boolean');
 const newFinish=marked&&!newCopies&&finish!=='standard'&&recipientFinishKnown===false;
 const duplicates=(count||1)-Number(Boolean(newCopies)||newFinish);
 const suffix=recipient==='you'?' for you':' for '+recipient;
 const discovery=marked?(newCopies?tradeBadge('new','addCopy','New Card','New card'+suffix):
  newFinish?tradeBadge(finish,finish,'New '+finishLabels[finish],'New '+finishLabels[finish]+suffix):'')+
  (duplicates?tradeBadge('duplicate','copy',duplicates>1?duplicates+' Duplicates':'Duplicate','Duplicate'+suffix):''):'';
 const badges=discovery+liveTradeBadge(tradingParties);
 const prints=card.paperCopies||[];
 const printDetails=count&&prints.length?'<details class="trade-print-list"><summary>'+count+(count===1?' copy':' copies')+'</summary><ul>'+
  prints.slice(0,count).map(print=>'<li>'+escapeTrade(copyLabel(print.key))+' · Lv '+cardGrowth(print.training,card.difficulty).level+' · '+conditionNames[print.condition||0]+'</li>').join('')+'</ul></details>':'';
 const flags=cardQuantity(count);
 return '<article class="trade-card trade-listing">'+playableCard(card.paperCopies?.length?{...card,edition:editionOf(card.paperCopies[0].key)}:card,cover,{flags})+
  '<div class="trade-card-main">'+(badges?'<div class="trade-badges">'+badges+'</div>':'')+'<small class="trade-card-role">'+escapeTrade(role)+(card.paperCopies?.[0]?.condition?' · '+conditionNames[card.paperCopies[0].condition]:'')+(owned?' · '+compactStat(owned)+' owned':'')+'</small><dl>'+
  '<div><dt>'+(marketView?'Market value':count>1?'Copy total':'Trade value')+'</dt><dd>'+(marketView?tradeValue(market?.value):
   tradePoints(count?tradeBundleTotal([card]):tradeUnits(card)))+'</dd></div><div><dt>Demand</dt><dd>'+tradeDemand(market?.demand)+'</dd></div></dl>'+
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
