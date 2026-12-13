import {compactStat} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {ico,ratingLabel} from './icons.js';
import {impossibleCategory,impossibleCount,impossibleTier,godlyImpossibleOneIn,bannerImpossibleOneIn} from './impossible-cards.js';
import {dropUnlocks} from './drop-access.js';
import {cardCategories,difficulties,readIndex,pool,claimIndex,claimAllIndex} from './pack-engine.js';
import {levelRewardTenths,extremeTable} from './card-economy.js';

import {rewardOrigin} from './reward-flight.js';
import {cardRarity,rarityBadge} from './card-rarity.js';
import {cardPrintSurface,undiscoveredFace} from './card-print.js';
import {loadingMarkup} from './loading.js';

export const indexClaimLabel=count=>compactStat(count)+' '+(count===1?'gem reward':'gem rewards')+' to claim';
function indexClaimBadge(count){
 return '<span class="index-claim-pill" title="'+indexClaimLabel(count)+'" aria-hidden="true">'+
  '<img src="/interface-art/index-reward-gem.webp" alt=""><strong>'+gdText(compactStat(count))+'</strong></span>';
}

const claimGroups=['','Easy Levels','Normal Levels','Hard Levels','Harder Levels','Insane Levels','Easy Demons','Medium Demons','Hard Demons','Insane Demons','Extremes','Impossibles'];

export function cardStations({enc,faceIcon,gem,card,levelCover,rewards,applyWallet,openLevel,announce}){
 let current=null,all=[],pools=[],wallet=null,revision=0,category=0,filter='',status='all',page=0,busy=false;
 const own=new Map();
 let visit=0;
 const gems=n=>compactStat(n/10);
 function valueFor(t,row){return levelRewardTenths(t,row[10],t===10?extremeTable(pools[t]).last:0)}
 function pending(t){
  const rows=t===impossibleTier?all.filter(c=>c.row[6]===impossibleCategory).map(c=>c.row):pools[t];
  return rows.filter(row=>{const c=own.get(row[0]);return c&&c.indexReward===undefined&&valueFor(t,row)>0});
 }
 function body(){return document.getElementById('arcBody')}
 function levelReward(row,owned,tenths){
  const claimed=owned?.indexReward!==undefined;
  if(!tenths&&!claimed)return '';
  const amount=claimed?gems(owned.indexReward*10):gems(tenths);
  const canClaim=owned&&!claimed;
  const amountLabel='<span class="index-reward-value">'+gem+'+'+amount+'<span class="sr-only"> gems</span></span>';
  const action=canClaim?'<button type="button" class="level-claim" data-claim="'+row[0]+'" aria-label="Claim '+amount+' gems for '+enc(row[1])+'">'+ico('claim')+'</button>':claimed?'<span class="index-paid">Claimed</span>':'';
  return '<div class="index-reward">'+amountLabel+action+'</div>';
 }
 function categoryPayout(t,count){
  return '<div class="index-payout"><strong>'+compactStat(count)+' unclaimed '+(count===1?'level':'levels')+'</strong>'+
   '<button type="button" class="primary" data-claim="category" '+(!count||busy?'disabled':'')+' aria-label="Claim all '+claimGroups[t]+'">Claim All '+claimGroups[t]+' '+faceIcon(cardCategories[t])+'</button></div>';
 }
 async function show(view,w){
  current=view;wallet=w;const token=++revision;if(!['index','vault'].includes(view))return;
  const area=body();if(!area)return;
  if(!area.firstElementChild)area.innerHTML=loadingMarkup('Loading cards…');
  try{
   const [records,lists]=await Promise.all([readIndex(),view==='vault'?pools:Promise.all(difficulties.map(pool))]);
   if(token!==revision||body()!==area)return;all=records;pools=lists;own.clear();records.forEach(c=>own.set(c.id,c));render();
  }catch(e){if(token===revision)area.textContent=e.message}
 }
 function render(){
  const area=body();if(!area||!wallet)return;
  area.innerHTML=current==='vault'?vault():index();
  area.oninput=e=>{
   if(e.target.id==='indexTerm'){filter=e.target.value;page=0;area.querySelector('.discovered-list').innerHTML=entries();return}
  };
  area.onchange=e=>{if(e.target.id==='indexShow'){status=e.target.value;page=0;render()}};
  area.onclick=async e=>{
   const el=e.target.closest('button');if(!el||busy)return;
   if(el.dataset.category!==undefined){category=+el.dataset.category;page=0;render();return}
   if(el.dataset.leaf){page+=+el.dataset.leaf;area.querySelector('.discovered-list').innerHTML=entries();return}
   if(el.dataset.card&&current==='vault'){
    const owned=own.get(Number(el.dataset.card));if(owned)openLevel(owned.row,{serials:owned.serials});return;
   }
   if(el.dataset.inspectLevel){
    const id=Number(el.dataset.inspectLevel),r=own.get(id)?.row||pools[category].find(x=>x[0]===id);
    if(r)openLevel(r);
    return;
   }
   if(!el.hasAttribute('data-claim'))return;
   const mode=current,stamp=visit,origin=rewardOrigin(el);
   busy=true;el.disabled=true;
   let ticket=null;
   try{
    const scope=el.dataset.claim,tier=mode==='vault'?impossibleTier:category;
    const result=scope==='all'?await claimAllIndex():await claimIndex(tier,
     scope==='category'?pending(tier).map(r=>r[0]):[Number(scope)]);
    wallet=result.wallet;
    if(stamp===visit&&result.count)ticket=rewards.reserve('gems',result.gems);
    applyWallet(wallet);
    if(ticket)rewards.launch(ticket,origin);
    if(stamp===visit)announce(result.count
     ?'Claimed '+gems(result.gems*10)+' '+(result.gems===1?'gem':'gems')+' from '+compactStat(result.count)+' '+(result.count===1?'level':'levels')
     :'No gem rewards left to claim.');
   }catch(e){if(ticket)rewards.settle(ticket);announce(e.message)}
   finally{busy=false;if(current===mode)await show(mode,wallet)}
  };
 }
 function entries(){
  const q=filter.trim().toLowerCase(),t=category,records=pools[t].filter(r=>{
   const c=own.get(r[0]);return(!q||r[1].toLowerCase().includes(q)||String(r[0])===q)&&(status==='all'||(status==='found'&&c)||(status==='missing'&&!c)||(status==='holo'&&c?.everHolo)||(status==='antimatter'&&c?.everAntimatter)||(status==='ready'&&c&&c.indexReward===undefined&&valueFor(t,r)>0));
  });
  const priority=r=>{const c=own.get(r[0]);return c?(c.indexReward===undefined?0:1):2};
  records.sort((a,b)=>priority(a)-priority(b));
  const pages=Math.max(1,Math.ceil(records.length/24));page=Math.min(page,pages-1);
  return '<div class="index-list">'+records.slice(page*24,page*24+24).map(row=>{
   const id=row[0],c=own.get(id),rarity=cardRarity(row);
   const state=!c?'Undiscovered':c.everAntimatter?ico('antimatter')+' Antimatter':c.everHolo?ico('holo')+' Holo':'';
   const rating=t===10?'#'+row[10]:ratingLabel(row[7],row[8]==='Platformer');
   const artwork=c?levelCover(id,false,row[13])+cardPrintSurface(rarity):'<img class="index-mystery-face" src="'+undiscoveredFace+'" alt="">';
   return '<article class="index-entry '+(c?'found':'missing')+'" data-card-rarity="'+rarity.id+'"><span class="index-backdrop" aria-hidden="true">'+artwork+'</span>'+
    '<button type="button" class="index-name" data-inspect-level="'+id+'"><b>'+enc(row[1])+'</b><small>'+rating+(state?' · '+state:'')+'</small>'+rarityBadge(rarity)+'</button>'+
    levelReward(row,c,valueFor(t,row))+'</article>';
  }).join('')+'</div>'+(records.length?'':'<p class="index-empty"><img src="/assets/ui/search-lens.webp" alt="">No matching levels.</p>')+(pages>1?'<div class="station-paging"><button class="outline" data-leaf="-1" '+(!page?'disabled':'')+'>'+ico('left')+' Previous</button> <span>'+(page+1)+' / '+pages+'</span> <button class="outline" data-leaf="1" '+(page+1>=pages?'disabled':'')+'>Next '+ico('right')+'</button></div>':'');
 }
 function index(){
  const t=category,d=difficulties[t];
  const vaultClaims=pending(impossibleTier);
  let claimCount=vaultClaims.length;
  const progress=pools.map((rows,i)=>{
   let discovered=0,claimable=0;
   for(const row of rows){
    const card=own.get(row[0]);
    if(!card)continue;
    discovered++;
    if(i&&card.indexReward===undefined){
     if(!valueFor(i,row))continue;
     claimable++;claimCount++;
    }
   }
   return {discovered,claimable};
  });
  const claimAll='<button type="button" class="index-claim-all" data-claim="all" aria-label="Claim all index rewards" '+(!claimCount||busy?'disabled':'')+'>'+gdText('Claim All')+'</button>';
  return '<section class="collection-index gd-list-board" aria-labelledby="cardIndexTitle"><div class="station-heading"><h2 id="cardIndexTitle"><img src="/assets/ui/card-index-book.webp" alt="">'+gdText('Card index')+'</h2><span>'+compactStat(all.length)+' discovered</span></div>'+vaultEntry(vaultClaims.length)+'<div class="index-categories">'+difficulties.map((diff,i)=>{
   const {discovered,claimable}=progress[i];
   const label=diff+' · '+discovered+' of '+pools[i].length+' discovered'+(claimable?' · '+indexClaimLabel(claimable):'');
   return '<button data-category="'+i+'" aria-pressed="'+(i===t)+'" aria-label="'+label+'">'+faceIcon(diff)+
    '<span class="index-category-copy"><span>'+gdText(diff)+'</span><span class="index-category-meta"><small>'+discovered+' / '+pools[i].length+'</small>'+
    '</span></span>'+(claimable?indexClaimBadge(claimable):'')+'</button>';
  }).join('')+claimAll+'</div><div class="milestone"><div><h3>'+gdText(d)+'</h3><p>'+compactStat(progress[t].discovered)+' / '+compactStat(pools[t].length)+' discovered</p><progress aria-label="'+d+' discoveries" value="'+progress[t].discovered+'" max="'+pools[t].length+'"></progress></div>'+
   (t?categoryPayout(t,progress[t].claimable):'')+'</div><div class="collection-tools"><input type="search" id="indexTerm" aria-label="Search index" placeholder="Search this category" value="'+enc(filter)+'"><select id="indexShow" aria-label="Index filter">'+[['all','All levels'],['ready','Ready to claim'],['found','Discovered'],['missing','Undiscovered'],['holo','Holo discoveries'],['antimatter','Antimatter discoveries']].map(([v,n])=>'<option value="'+v+'" '+(v===status?'selected':'')+'>'+n+'</option>').join('')+'</select></div><div class="discovered-list">'+entries()+'</div></section>';
 }
 function vaultEntry(claimable){
  const found=all.filter(c=>c.row[6]===impossibleCategory).length;
  const label='Secret vault · '+found+' of '+impossibleCount+' discovered'+(claimable?' · '+indexClaimLabel(claimable):'');
  return '<a class="vault-entry" href="#gacha/vault" aria-label="'+label+'"><span class="vault-sigil" aria-hidden="true">?</span>'+
   '<span><strong>'+gdText('??? Secret vault')+'</strong><small>'+gdText('Level '+dropUnlocks.at(-1).level+'+')+' · Demon banners and Godly packs · '+found+' / '+impossibleCount+' discovered</small></span>'+
   (claimable?indexClaimBadge(claimable):'')+'</a>';
 }
 function vault(){
  const discovered=all.filter(c=>c.row[6]===impossibleCategory),slots=new Map(discovered.map(c=>[c.row[10],c]));
  const claimable=pending(impossibleTier);
  const perCard=levelRewardTenths(impossibleTier,0,0);
  return '<section class="vault" aria-label="Secret vault">'+
   '<div class="vault-head"><div><a class="outline" href="#gacha/index">Card index</a><h2>???</h2><p>Secret vault</p></div>'+
   '<div class="vault-progress"><b>'+discovered.length+' / '+impossibleCount+' discovered</b><span>Base odds per eligible pull at Level '+dropUnlocks.at(-1).level+'+ · Standard and Special: 1 in '+compactStat(bannerImpossibleOneIn('standard'))+' · Pro: 1 in '+compactStat(bannerImpossibleOneIn('pro'))+' · Godly packs (shop Level 30): 1 in '+compactStat(godlyImpossibleOneIn)+' · With Luck, up to 1 in 40K on Pro and 1 in 90K on other chests.</span>'+
   categoryPayout(impossibleTier,claimable.length)+'</div></div>'+
   '<div class="vault-grid">'+Array.from({length:impossibleCount},(_,i)=>{
    const slot=i+1,c=slots.get(slot);
    if(!c)return '<article class="vault-shell" aria-label="Undiscovered card '+slot+'"><span class="vault-ordinal" aria-hidden="true">'+String(slot).padStart(2,'0')+'</span><img class="vault-mark" src="'+undiscoveredFace+'" alt="">'+
     '<span class="vault-caption" aria-hidden="true">???</span></article>';
    return '<article class="vault-unlocked">'+card(c.row,{copies:c.copies,holoCopies:c.holoCopies,antimatterCopies:c.antimatterCopies,serials:c.serials})+
     levelReward(c.row,c,perCard)+'</article>';
   }).join('')+'</div></section>';
 }
 return {show,leave(){current=null;revision++;visit++}};
}
