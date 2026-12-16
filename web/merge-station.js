import {compactStat,exactAmount} from './display-numbers.js';
import {gdText,setGdText} from './gd-text.js';
import {difficulties,mergeBlocked,mergeDuplicates,pool,readIndex,readWallet,strongestMergeFirst} from './pack-engine.js';
import {createMergePlanner,mergeOdds,mergeRollTickets,mergeRewardTenths} from './card-economy.js';
import {availableStock,availableCount} from './card-copies.js';
import {finishAt,finishLabels,savedFinish} from './card-finishes.js';
import {fusionPairHTML,mergeModalHeader,playFusion} from './fusion-show.js';
import {impossibleCategory} from './impossible-cards.js';
import {ico} from './icons.js';
import {loadingMarkup} from './loading.js';

const number=compactStat;
const amount=(n,one,many=one+'s')=>number(n)+' '+(n===1?one:many);
const gems=n=>amount(n,'Gem');
const pairs=n=>amount(n,'pair');
const pageSize=24;
const mergeArt='<img class="merge-art" src="/assets/ui/merge-cards.png" alt="">';
const duplicateIcon='<img class="merge-duplicate-icon" src="/interface-art/frames/duplicate.webp" alt="">';
const dialogArt=['/assets/ui/rewards/blue-box.png','/assets/ui/rewards/corner.png','/assets/ui/pusab-gold.webp','/assets/ui/buttons/wide-green.webp'];

function spentFinishes(card,count){
 card=availableStock(card);
 const standard=Math.min(count,card.copies-(card.holoCopies||0)-(card.antimatterCopies||0));
 const holo=Math.min(count-standard,card.holoCopies||0);
 return [[standard,'Standard'],[holo,'Holo'],[count-standard-holo,'Antimatter']]
  .filter(([n])=>n>0).map(([n,label])=>number(n)+' '+label).join(' + ');
}

function paging(page,pages,key){
 if(pages<2)return '';
 return '<div class="merge-paging"><button type="button" class="iconbtn" aria-label="Previous page" data-'+key+'="-1" '+(!page?'disabled':'')+'>'+ico('left')+'</button>'+
  '<span>'+gdText('Page '+number(page+1)+' of '+number(pages))+'</span><button type="button" class="iconbtn" aria-label="Next page" data-'+key+'="1" '+
  (page+1>=pages?'disabled':'')+'>'+ico('right')+'</button></div>';
}

export function createMergeStation({enc,gem,card,faceIcon,rewards,applyWallet,sound,announce}){
 let host=null,wallet,plan,records=[],options=[],ready=[],selection=0,quantity=1,readyCount=0;
 let visit=0,loadId=0,busy=false,loading=false,expiry=Infinity,scene,review;
 let sort='best',scope='ready',term='',page=0;
 const find=selector=>host?.querySelector(selector);
 const selected=()=>options.find(item=>item.card.id===selection);
 function ingredients(item){
  return [0,1].map(i=>card(item.row,{deal:true,finish:finishAt(availableStock(item),i)}));
 }
 function buildOptions(){
  const now=Date.now();
  expiry=Infinity;
  options=records.filter(item=>item.copies>=2).map(item=>{
   const route=plan(item.row),difficulty=item.row[6],tier=difficulties.indexOf(difficulty);
   const until=wallet.injuries?.[item.id]||0;
   if(until>now)expiry=Math.min(expiry,until);
   const reason=availableCount(item)<2?'Copies locked':difficulty===impossibleCategory?'Vault card':until>now?'Recovering':
    mergeBlocked(item,wallet,now)?'In battle':!route.near.length?'No higher result':'';
   const current=tier===10&&route.position&&item.row[10]!==route.position?{...item,row:item.row.with(10,route.position)}:item;
   return {card:current,route,tier,reason,pairs:Math.floor(availableCount(item)/2),reward:mergeRewardTenths(tier,route.position)};
  }).sort((a,b)=>strongestMergeFirst(a.card,b.card));
  ready=options.filter(item=>!item.reason);
  readyCount=ready.reduce((sum,item)=>sum+item.pairs,0);
  if(!selected()){selection=(ready[0]||options[0])?.card.id||0;quantity=1;}
  if(selected())quantity=Math.min(Math.max(1,quantity||1),selected().pairs);
 }
 function possibilities(item){
  const {route,tier}=item;
  if(item.reason)return '<p class="merge-lock">'+ico('lock')+' '+enc(item.reason)+'</p>';
  const results=route.near.slice().reverse().map(row=>'<li>'+(tier===10?'<b>#'+exactAmount(row[10])+'</b> ':'')+enc(row[1])+'</li>').join('');
  const odds=mergeOdds(route,wallet?.clanBonus?.merge);
  const percent=n=>(100*n/mergeRollTickets).toLocaleString('en-US')+'%';
  const rates=tier===10?'':[percent(odds.same)+' same '+(tier<6?'star group':'difficulty'),
   odds.one?percent(odds.one)+' '+difficulties[tier+1]:'',odds.two?percent(odds.two)+' '+difficulties[tier+2]:''].filter(Boolean).join(' · ');
  return '<div class="merge-possibilities"><h4>'+gdText('Possible results','gold')+'</h4><p>1–5 '+(tier===10?'AREDL places':'places')+' higher</p>'+
   '<ul>'+results+'</ul>'+(rates?'<small>'+rates+'</small>':'')+'</div>';
 }
 function render(){
  if(!host||!wallet||!plan)return;
  const item=selected(),last=wallet.lastMerge;
  const lastLink=last?.row?'<a class="merge-last" href="#gacha/history/merge/'+enc(last.id||'legacy')+'">'+
   faceIcon(last.row[6])+'<span><small>'+gdText('Last merge','gold')+'</small><strong>'+enc(last.row[1])+'</strong></span><span class="merge-last-count">'+
   pairs(last.count||1)+' · '+gems(last.gems||0)+'</span>'+ico('right')+'</a>':'';
  const header='<div class="station-heading merge-titlebar"><h2>'+duplicateIcon+gdText('Merge Station')+'</h2><a class="outline merge-history-link" href="#gacha/history/merge">'+ico('clock')+gdText('Merge history')+'</a></div>'+lastLink;
  if(!item){
   host.innerHTML=header+'<section class="merge-empty gd-list-board"><div class="merge-empty-art" aria-hidden="true">'+mergeArt+'</div>'+
    '<div class="merge-empty-copy"><h3>'+gdText('No duplicate pairs yet','gold')+'</h3><p>Two copies of the same card unlock a fusion.</p>'+
    '<a class="outline" href="#gacha/collection">'+gdText('My cards')+ico('right')+'</a></div></section>';
   return;
  }
  const c=item.card;
  const caption=c.row[6]+(item.tier===10&&item.route.position?' · AREDL #'+exactAmount(item.route.position):'');
  host.innerHTML=header+'<section class="merge-workbench gd-list-board"><div class="merge-picker-head"><div><h3>'+gdText('Duplicate cards','gold')+'</h3>'+
   '<p>'+amount(options.length,'card type')+' · '+pairs(readyCount)+' ready</p></div>'+
   '<button class="outline merge-browse" type="button" data-browse aria-haspopup="dialog">'+mergeArt+gdText('Browse cards')+'</button></div>'+
   '<div class="merge-workbody">'+fusionPairHTML(...ingredients(c))+
   '<div class="merge-selection"><h3>'+enc(c.row[1])+'</h3><p>'+faceIcon(c.row[6])+enc(caption)+' · '+amount(c.copies,'copy','copies')+(c.lockedCopies?.length?' · '+c.lockedCopies.length+' locked':'')+'</p>'+
   possibilities(item)+'</div></div>'+
   '<div class="merge-controls"><div class="merge-amount"><div class="merge-pairs"><label for="fuseCount">'+gdText('Pairs')+'</label>'+
   '<input id="fuseCount" type="number" inputmode="numeric" min="1" max="'+item.pairs+'" step="1" value="'+quantity+'" required '+(item.reason?'disabled':'')+'>'+
   (item.pairs>1?'<button class="outline" type="button" data-max '+(item.reason?'disabled':'')+'>'+gdText('Max')+'</button>':'')+
   '</div><div class="merge-reward">'+gem+'<span>'+gdText('Reward')+'</span><strong data-payout></strong></div></div>'+
   '<div class="merge-actions"><button type="button" class="primary sheet-control gd-sprite-button" data-fuse="selected" aria-haspopup="dialog"><strong></strong><small></small></button>'+
   '<button type="button" class="outline sheet-control gd-sprite-button" data-fuse="all" aria-haspopup="dialog" '+(!readyCount||busy?'disabled':'')+'>'+
   '<strong>'+gdText('Merge all')+'</strong><small>'+gdText(pairs(readyCount)+' ready')+'</small></button></div></div></section>'+
   '<dialog class="merge-dialog merge-modal merge-gallery" aria-labelledby="merge-gallery-title"></dialog>'+
   '<dialog class="merge-dialog merge-modal merge-review" aria-labelledby="merge-review-title"></dialog>';
  updateQuantity();
 }
 function updateQuantity(){
  const item=selected(),input=find('#fuseCount');
  if(!item||!input)return;
  const valid=!item.reason&&input.checkValidity()&&Number.isInteger(input.valueAsNumber);
  quantity=input.valueAsNumber;
  const fuse=find('[data-fuse="selected"]');
  fuse.disabled=!valid||busy;
  setGdText(fuse.firstElementChild,valid&&quantity>1?'Fuse '+number(quantity*2)+' copies':'Fuse 2 copies');
  setGdText(fuse.lastElementChild,valid?pairs(quantity):'Selected card');
  setGdText(find('[data-payout]'),valid?gems(item.reward*quantity/10):'—');
 }
 function renderGrid(){
  const dialog=find('.merge-gallery');
  if(!dialog)return;
  const query=term.trim().toLowerCase();
  const filtered=(scope==='all'?options:ready).filter(({card:c})=>!query||String(c.id)===query||[c.row[1],c.row[2],c.row[6]].some(v=>v?.toLowerCase().includes(query)));
  if(sort==='worst')filtered.reverse();
  if(sort==='pairs')filtered.sort((a,b)=>b.pairs-a.pairs||strongestMergeFirst(a.card,b.card));
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
  page=Math.min(page,pages-1);
  dialog.querySelector('[data-match-count]').textContent=amount(filtered.length,'card');
  const grid=dialog.querySelector('[data-card-grid]');
  grid.innerHTML=filtered.length?'<div class="merge-card-grid">'+filtered.slice(page*pageSize,(page+1)*pageSize).map(item=>{
   const c=item.card;
   return '<div class="merge-tile" data-selected="'+(c.id===selection)+'">'+card(c.row,{copies:c.copies,holoCopies:c.holoCopies,antimatterCopies:c.antimatterCopies,serials:c.serials})+
    '<span class="merge-tile-caption">'+(item.reason?enc(item.reason):pairs(item.pairs)+' ready')+'</span></div>';
  }).join('')+'</div>':'<p class="merge-no-matches">No matching duplicates.</p>';
  for(const tile of grid.querySelectorAll('.merge-tile')){
   const button=tile.querySelector('button');
   button.setAttribute('aria-pressed',tile.dataset.selected);
  }
  dialog.querySelector('[data-gallery-pages]').innerHTML=paging(page,pages,'gallery-page');
  grid.parentElement.scrollTop=0;
 }
 function openGallery(){
  const dialog=find('.merge-gallery');
  dialog.innerHTML='<div class="gd-reward-box merge-box"><div>'+mergeModalHeader('Choose duplicate cards','merge-gallery-title','Close duplicate cards')+
   '<div class="merge-gallery-tools"><input type="search" data-search aria-label="Search duplicate cards" placeholder="Search cards" maxlength="80">'+
   '<select aria-label="Sort duplicate cards" data-sort><option value="best">Best first</option><option value="worst">Worst first</option><option value="pairs">Most pairs</option></select></div>'+
   '<div class="merge-gallery-filters"><div role="group" aria-label="Duplicate availability"><button type="button" data-scope="ready">'+gdText('Ready')+'</button>'+
   '<button type="button" data-scope="all">'+gdText('All duplicates')+'</button></div><span data-match-count role="status"></span></div></div>'+
   '<div class="merge-dialog-scroll"><div data-card-grid></div></div><div data-gallery-pages></div></div>';
  dialog.querySelector('[data-sort]').value=sort;dialog.querySelector('[data-search]').value=term;
  for(const el of dialog.querySelectorAll('[data-scope]'))el.setAttribute('aria-pressed',String(el.dataset.scope===scope));
  renderGrid();dialog.showModal();
 }
 function preview(mode){
  const bulk=mode==='all',item=selected();
  if(busy||!item||bulk&&!readyCount||!bulk&&(item.reason||!find('#fuseCount').checkValidity()))return;
  const rows=bulk?ready.map(option=>({item:option,count:option.pairs})):[{item,count:quantity}];
  const total=bulk?readyCount:quantity;
  review={mode,rows,total,page:0,gemTotal:rows.reduce((n,{item,count})=>n+item.reward*count,0)/10,
   args:{expectedRevision:wallet.cardsRevision||0,...(bulk?{expectedReady:total,expectedSources:rows.map(({item})=>item.card.id)}:{id:item.card.id,expectedCopies:item.card.copies,pairs:quantity})}};
  const dialog=find('.merge-review');
  dialog.innerHTML='<div class="gd-reward-box merge-box">'+mergeModalHeader(bulk?'Review merge all':'Review fusion','merge-review-title','Close fusion review')+
   '<div class="merge-dialog-scroll merge-review-body" tabindex="0" role="region" aria-label="Cards and rewards">'+
   '<dl class="merge-review-totals"><div><dt>'+gdText('Pairs')+'</dt><dd>'+gdText(number(total),'gold')+'</dd></div>'+
   '<div><dt>'+gdText('Copies used')+'</dt><dd>'+gdText(number(total*2),'gold')+'</dd></div>'+
   '<div><dt>'+gdText(bulk?'Starting gems':'Gems')+'</dt><dd>'+gem+gdText(number(review.gemTotal),'gold')+'</dd></div></dl>'+
   '<h3>'+gdText('Cards to fuse')+'</h3><div data-review-list></div>'+
   '<p class="merge-review-note">Results keep the rarer input finish.'+(bulk?' New pairs formed during Merge All also fuse.':'')+'</p></div>'+
   '<div class="merge-modal-actions"><button class="primary sheet-control gd-sprite-button merge-confirm" type="button" data-confirm>'+
   gdText(bulk?'Merge all':'Confirm fusion')+'</button></div></div>';
  renderReviewRows();dialog.showModal();
 }
 function renderReviewRows(){
  const {rows,page}=review;
  find('[data-review-list]').innerHTML='<ul class="merge-review-list">'+rows.slice(page*pageSize,(page+1)*pageSize).map(({item,count})=>
   '<li>'+faceIcon(item.card.row[6])+'<span><b>'+enc(item.card.row[1])+'</b><small>'+spentFinishes(item.card,count*2)+'</small></span>'+
   (review.mode==='all'?'<span class="merge-review-entry-cost"><b>'+pairs(count)+'</b><small>'+gems(count*item.reward/10)+'</small></span>':'')+'</li>').join('')+'</ul>'+
   paging(page,Math.ceil(rows.length/pageSize),'review-page');
 }
 async function submit(){
  if(busy||!review)return;
  const current=host,args=review.args;
  review=null;busy=true;current.dataset.fusionPending='';find('.merge-review').close();
  current.querySelectorAll('[data-fuse],[data-browse]').forEach(el=>{el.disabled=true;});
  let ticket;
  try{
   sound?.prepareMergeAudio?.();
   const {wallet:next,preview,merge}=await mergeDuplicates(args);
   const result=merge||next.lastMerge;
   if(host===current)ticket=rewards.reserve('gems',result.gems);
   applyWallet(next);
   if(host!==current)return;
   quantity=1;
   const [leftHTML,rightHTML]=ingredients(preview);
   const steps=result.promotionSteps??Number(!!result.promoted);
   scene=playFusion({leftHTML,rightHTML,resultHTML:card(result.row,{deal:true,finish:savedFinish(result),serial:result.serial}),
    resultName:result.row[1],promotionSteps:steps,celebrationSteps:result.doublePromotions?2:result.promotions?1:steps,
    promotions:result.promotions,doublePromotions:result.doublePromotions,finish:savedFinish(result),count:result.count,gems:result.gems,sound,
    onReward:anchor=>{if(ticket){rewards.launch(ticket,anchor,{front:true});ticket=null}}});
   await scene.done;
  }catch(error){if(host===current)announce(error.message);}
  finally{
   if(ticket)rewards.settle(ticket);
   delete current.dataset.fusionPending;
   document.dispatchEvent(new Event('gdlb-fusion-finished'));
   if(host===current){
    try{const latest=await readWallet();if(host===current)applyWallet(latest);}catch{}
   }
   busy=false;scene=null;
   if(host)load();
  }
 }
 function click(e){
  const el=e.target.closest('button');if(!el||!host?.contains(el)||busy)return;
  if(el.hasAttribute('data-close')){el.closest('dialog').close();return;}
  if(el.hasAttribute('data-browse')){openGallery();return;}
  if(el.hasAttribute('data-max')){find('#fuseCount').value=selected().pairs;updateQuantity();return;}
  if(el.dataset.fuse){preview(el.dataset.fuse);return;}
  if(el.hasAttribute('data-confirm')){submit();return;}
  if(el.dataset.scope){
   scope=el.dataset.scope;page=0;
   for(const tab of el.parentElement.children)tab.setAttribute('aria-pressed',String(tab===el));
   renderGrid();return;
  }
  if(el.dataset.galleryPage){page+=Number(el.dataset.galleryPage);renderGrid();find('.merge-gallery [data-sort]').focus({preventScroll:true});return;}
  if(el.dataset.reviewPage&&review){
   review.page+=Number(el.dataset.reviewPage);renderReviewRows();
   const body=find('.merge-review-body');body.scrollTop=0;body.focus({preventScroll:true});return;
  }
  if(el.dataset.card&&el.closest('.merge-gallery')){
   selection=Number(el.dataset.card);quantity=1;
   find('.merge-gallery').close();render();find('[data-browse]').focus({preventScroll:true});
  }
 }
 function repaint(){
  if(!plan||!wallet||!host||loading||busy)return;
  const gallery=find('.merge-gallery')?.open,confirmation=find('.merge-review')?.open;
  find('dialog[open]')?.close();review=null;
  buildOptions();render();
  if(gallery&&options.length)openGallery();
  if(confirmation)announce('Your ready pairs changed. Review the updated cards.');
 }
 async function load(){
  if(!host||!wallet)return;
  const stamp=++loadId,session=visit;
  loading=true;
  try{
   const [items,planner]=await Promise.all([readIndex(),plan||Promise.all(difficulties.map(pool)).then(pools=>createMergePlanner(pools,difficulties))]);
   if(stamp!==loadId||session!==visit)return;
   records=items;plan=planner;loading=false;repaint();
  }catch(error){
   if(stamp!==loadId||session!==visit)return;
   loading=false;host.innerHTML='<div class="empty"><p>'+enc(error.message)+'</p><button class="outline" data-retry>'+ico('retry')+' Try again</button></div>';
   find('[data-retry]').onclick=load;
  }
 }
 return {
  show(target,next){
   host=target;wallet=next;host.innerHTML=loadingMarkup('Loading duplicate cards…');
   // Download the frame and lettering while the duplicate cards are loading.
   for(const src of dialogArt)new Image().src=src;
   host.onclick=click;
   host.oninput=e=>{if(e.target.id==='fuseCount')updateQuantity();
    if(e.target.hasAttribute('data-search')){term=e.target.value;page=0;renderGrid();}};
   host.onchange=e=>{if(e.target.hasAttribute('data-sort')){sort=e.target.value;page=0;renderGrid();}};
   sound?.prepareMergeAudio?.();load();
  },
  setWallet(next){
   const old=wallet;wallet=next;if(!host||busy)return;
   if(!old||old.cardsRevision!==next.cardsRevision)load();
   else if(old.battle?.id!==next.battle?.id||old.battle?.status!==next.battle?.status||
    JSON.stringify(old.injuries)!==JSON.stringify(next.injuries)||old.lastMerge?.id!==next.lastMerge?.id)repaint();
  },
  tick(){if(Date.now()>=expiry)repaint();},
  leave(){
   visit++;loadId++;host?.querySelector('dialog[open]')?.close();host=null;review=null;records=[];options=[];ready=[];
   plan=null;loading=false;expiry=Infinity;scene?.close();
  }
 };
}
