import {compactStat,formatPackPrice} from './display-numbers.js';
import {bannerChestAsset} from './chest-motion.js';
import {cardRarity,rarityBadge} from './card-rarity.js';
import {finishLabels} from './card-finishes.js';
import {demonBanners} from './demon-banner.js';
import {packs} from './pack-engine.js';
import {packArt,cardFace} from './pack-model.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {gameRead} from './game-client.js';

const dateFormat=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short'});
const number=compactStat;
export const historyDate=time=>time?dateFormat.format(time):'Date unavailable';

export function openingTitle(run){
 const banner=demonBanners[run.banner];
 if(run.dailyRewardDay)return 'Daily Rewards · '+(banner?.name||'Pro')+' Chest';
 return banner?banner.name+' Demon Banner':(packs.find(pack=>pack.id===run.packId)?.name||'Coin')+' Pack';
}

export function createGachaHistory({enc}){
 let root,wallet,request,source='',page=0,cursors=[null];
 function entry(item){
  const banner=demonBanners[item.banner],pack=packs.find(pack=>pack.id===item.packId)||packs[0];
  const art=banner?bannerChestAsset(banner.id,'closed'):packArt(pack);
  const cost=item.dailyRewardDay?'Day '+item.dailyRewardDay:item.specialKeyCost?
   number(item.specialKeyCost)+' Special Key'+(item.specialKeyCost===1?'':'s')+(item.keyCost?' + '+number(item.keyCost)+' Demon Keys':''):
   item.keyCost>0?number(item.keyCost)+' Demon Keys':
   item.coinCost>0?formatPackPrice(item.coinCost)+' coins':'';
  const unit=banner?'draw':'pack',amount=number(item.quantity)+' '+unit+(item.quantity===1?'':'s')+' · '+number(item.cards)+' cards';
  const best=item.best,rarity=best&&cardRarity(best.row,best.row[10]||0);
  return '<li><a class="history-entry" href="#gacha/history/'+enc(item.id)+'"><img class="history-art" src="'+art+'" alt="">'+
   '<span class="history-opening"><strong>'+openingTitle(item)+'</strong><small>'+historyDate(item.openedAt)+'</small></span>'+
   '<span class="history-amount"><b>'+amount+'</b><small>'+[cost,item.guarantees?number(item.guarantees)+' '+(item.guarantees===1?'guarantee':'guarantees'):''].filter(Boolean).join(' · ')+'</small></span>'+
   (best?'<span class="history-best"><img src="'+cardFace(best.row[6])+'" alt=""><span><b>'+enc(best.row[1])+'</b>'+
    rarityBadge(rarity)+(best.finish==='standard'?'':' <small>'+finishLabels[best.finish]+'</small>')+'</span></span>':'')+ico('right')+'</a></li>';
 }
 async function load(){
  request?.abort();
  const active=new AbortController(),host=root;
  request=active;
  const rows=host.querySelector('[data-history-rows]'),status=host.querySelector('[data-history-page]');
  const previous=host.querySelector('[data-history-prev]'),next=host.querySelector('[data-history-next]');
  const paging=previous.parentElement;
  previous.disabled=next.disabled=true;
  rows.innerHTML=loadingMarkup('Loading your openings…');
  status.textContent='Page '+(page+1);
  try{
   const cursor=cursors[page];
   const data=await gameRead('gacha-history',{...(cursor?{before:cursor}:{}),...(source?{source}:{})},
    AbortSignal.any([active.signal,AbortSignal.timeout(12000)]));
   if(active.signal.aborted||root!==host)return;
   cursors[page+1]=data.next;
   rows.innerHTML=data.entries.length?'<ul class="history-entries">'+data.entries.map(entry).join('')+'</ul>':
    '<div class="empty"><img class="collection-empty-art" src="/assets/ui/history-clock.webp" alt=""><strong>No '+(source?'matching ':'')+'openings yet</strong><div class="history-empty-actions">'+
    '<a class="outline" href="#gacha">Demon Banners</a> <a class="outline" href="#gacha/packs">Coin Packs</a></div></div>';
   previous.disabled=page===0;
   next.disabled=!data.next;
   paging.hidden=previous.disabled&&next.disabled;
  }catch(error){
   if(active.signal.aborted||root!==host)return;
   rows.innerHTML='<div class="empty"><p>'+enc(error.message)+'</p><button type="button" class="outline" data-history-retry>'+ico('retry')+' Try again</button></div>';
   rows.querySelector('[data-history-retry]').onclick=load;
   previous.disabled=page===0;
   paging.hidden=previous.disabled;
  }
 }
 function show(host){
  root=host;
  host.innerHTML='<section class="gacha-history gd-list-board" aria-labelledby="gachaHistoryTitle"><div class="history-heading">'+
   '<h2 id="gachaHistoryTitle"><img src="/assets/ui/history-clock.webp" alt="">'+gdText('Gacha History')+'</h2>'+
   '<label>Source<select data-history-source><option value="">All openings</option><option value="packs">Coin Packs</option>'+
   '<option value="banners">Demon Banners</option><option value="daily">Daily Rewards</option></select></label></div>'+
   '<div data-history-rows></div><nav class="paging history-paging" aria-label="Gacha history pages" hidden>'+
   '<button type="button" data-history-prev>'+ico('left')+' Previous</button><span data-history-page role="status"></span><button type="button" data-history-next>Next '+ico('right')+'</button></nav></section>';
  const filter=host.querySelector('[data-history-source]');
  filter.value=source;
  filter.onchange=()=>{source=filter.value;page=0;cursors=[null];load()};
  host.querySelector('[data-history-prev]').onclick=()=>{page--;load()};
  host.querySelector('[data-history-next]').onclick=()=>{page++;load()};
  load();
 }
 return {show,leave(){request?.abort();root=null;},setWallet(next){
  const changed=wallet&&wallet.lastPull?.id!==next.lastPull?.id;
  wallet=next;
  if(changed&&root&&page===0)load();
 }};
}
