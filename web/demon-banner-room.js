import {impossibleCategory} from './impossible-cards.js';
import {bannerChestAsset} from './chest-motion.js';
import {formatDrawOdds,compactStat,exactAmount} from './display-numbers.js';
import {nextLevelImage} from './level-art.js';
import {gdText,setGdText} from './gd-text.js';
import {demonBanners,bannerGuarantees,bannerPity,bannerPayment,maxBannerDraws,featuredOddsMultiplier,proOddsMultiplier} from './demon-banner.js';
import {demonKeyDailyStock,demonKeyPrice,demonKeyStock,keyLimit} from './demon-keys.js';
import {gemTenths} from './card-economy.js';
import {loadingMarkup} from './loading.js';
import {gameCommand,gameRead} from './game-client.js';
import {cardCategories,difficulties} from './pack-engine.js';
import {cardFace,cardPrintSurface} from './card-print.js';
import {ico} from './icons.js';
import {prepareChestReveal} from './chest-reveal.js';
import {featureLevel} from './level-access.js';
import {lockBadge} from './level-lock.js';
import {playerProgress} from './player-progression.js';
import {cardRarities,cardRarity,rarityBadge,rarityGroupLabel} from './card-rarity.js';
import {finishLabels} from './card-finishes.js';
import {dropAccess,dropEligible,nextRarityUnlockText} from './drop-access.js';
import {bannerCarouselMarkup,createBannerCarousel} from './banner-carousel.js';
import {effectiveLuckLevel} from './luck-setting.js';

export const demonKeyIcon=ico('demonKey');
const goldKey=ico('specialKey');
export function drawCost({specialKeyCost,keyCost}){
 return (specialKeyCost?currency(goldKey,exactAmount(specialKeyCost)):'')+
  (specialKeyCost&&keyCost?' + ':'')+(keyCost?currency(demonKeyIcon,exactAmount(keyCost)):'');
}
const gem='<img class="gd-gem" src="/assets/packs/gem.png" alt="">';
const format=n=>compactStat(Number(n)||0);
const orderedBanners=['standard','special','pro'];
const displayName=id=>demonBanners[id]?.name||id;
const levelTitle=row=>row[1]?.trim()||'Level #'+row[0];
const longTime=ms=>{
 const seconds=Math.ceil(Math.max(0,ms)/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60);
 return [hours,minutes,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const currency=(icon,label)=>'<span class="banner-currency">'+icon+' <b>'+label+'</b></span>';
const oddsNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:4});
const oddsPercent=new Intl.NumberFormat('en-US',{maximumSignificantDigits:7});
const oddsCell=(rate,style='')=>'<td'+style+' title="'+oddsPercent.format(rate)+'%">'+formatDrawOdds(rate)+'</td>';
const levelShot=(id,src,kind,lazy=false)=>'<img class="'+kind+'" src="'+esc(src)+'" data-banner-level-shot="'+id+'" alt=""'+(lazy?' loading="lazy"':'')+'>';
const levelFace=difficulty=>'<img class="banner-level-face" src="'+cardFace(difficulty)+'" width="36" height="36" alt="">';

function bannerOddsTable(label,group,rows){
 return '<section class="banner-odds-card" data-odds-group="'+group+'"><table class="banner-odds"><caption>'+gdText(label)+'</caption>'+
  '<thead><tr><th scope="col">'+gdText('Card group')+'</th><th scope="col" title="Banner odds before player boosts">'+gdText('Base')+'</th>'+
  '<th scope="col" title="Includes player level, Gacha Luck and any Special focus">'+gdText('With luck')+'</th></tr></thead><tbody>'+
  rows.map(({index,category,base,adjusted})=>{
   const rarity=cardRarities[index],full=rarityGroupLabel(index,category);
   const name=category===impossibleCategory?'Vault':category==='Extreme Demon'?
    (index===4?'Unranked / #1500+':full.slice('Extreme Demon '.length)):full;
   return '<tr><th scope="row"><span class="banner-odds-cards"><span class="banner-odds-name" title="'+full+'"><img src="'+cardFace(category)+'" alt="">'+
    name+'</span>'+rarityBadge(rarity)+'</span></th>'+oddsCell(base)+oddsCell(adjusted,' class="banner-applied-rate"')+'</tr>';
  }).join('')+'</tbody></table></section>';
}

function bannerOddsMarkup(id,{rows,level,luckPercent,luckOverride,levelMultiplier,featured,guarantees}){
 const ranked=row=>row.category==='Extreme Demon'||row.category===impossibleCategory;
 const ordinary=rows.filter(row=>!ranked(row)),ranks=rows.filter(ranked);
 return '<div class="banner-odds-summary"><p>Chance per card, before guarantees. Newly unlocked tiers start rare and improve over four levels. Luck boosts Vault odds up to 1 in 40K on Pro and 1 in 90K otherwise.</p><dl>'+
  '<div><dt>Level '+exactAmount(level)+'</dt><dd>×'+oddsNumber.format(levelMultiplier)+'</dd></div>'+
  '<div><dt>Gacha Luck'+(luckOverride!=null?' · testing':'')+'</dt><dd>'+compactStat(luckPercent,oddsNumber)+'%</dd></div>'+
  '</dl></div>'+(featured?'<div class="banner-odds-featured"><strong>Featured · '+esc(featured.name)+'</strong>'+
   '<span>Base <b>'+formatDrawOdds(featured.base)+'</b></span><span>With luck <b>'+formatDrawOdds(featured.adjusted)+'</b></span></div>':'')+
  (ranks.length?'<div class="banner-odds-switch" role="group" aria-label="Odds groups">'+
   '<button type="button" class="outline" data-odds-tab="primary" aria-pressed="true">'+gdText('Difficulties')+'</button>'+
   '<button type="button" class="outline" data-odds-tab="ranked" aria-pressed="false">'+gdText('Ranks and vault')+'</button></div>':'')+
  '<div class="banner-odds-grid" data-odds-visible="primary"'+(ranks.length?' data-split':'')+'>'+
  bannerOddsTable('Difficulties','primary',ordinary)+(ranks.length?bannerOddsTable('Extreme Demon and Vault','ranked',ranks):'')+
  '</div><section class="banner-odds-guarantees"><h3>'+gdText('Guarantees')+'</h3><ul>'+
  guarantees.map(({index,limit,remaining,unlock})=>'<li><strong>'+rarityBadge(cardRarities[index])+' or better</strong><span>'+
   (remaining===null?lockBadge(unlock):remaining===1?'Next opening':remaining+' openings left')+'</span><small>Max '+limit+'</small></li>').join('')+
  '</ul><p>Pulling that rarity or higher resets its counter.'+
  (id==='pro'?' Pro keeps at least 1% Common through Epic.':'')+'</p>'+
  (!dropAccess(level).fullList?'<p class="banner-odds-unlock">'+esc(nextRarityUnlockText(level))+'</p>':'')+'</section>';
}

function bindLevelShots(scope,gachaArt){
 for(const shot of scope.querySelectorAll('[data-banner-level-shot]')){
  const fallback=()=>{if(!nextLevelImage(shot,gachaArt(shot.dataset.bannerLevelShot,'small')))shot.hidden=true};
  shot.addEventListener('error',fallback);
  if(shot.complete&&!shot.naturalWidth)fallback();
 }
}

export function createDemonBannerRoom({sound,applyWallet,begin,gachaArt,onError}){
 let body,wallet,banner='standard',page='',target,dialog,operation=false,admin=false;
 let serverClock=Date.now(),receivedAt=performance.now();
 let status='',visit=0;
 const customCounts=new Map();
 window.addEventListener('pagehide',()=>{visit++;closeDialog()});
 const carousel=createBannerCarousel({gachaArt,load:()=>gameRead('banner-levels')});
 const playerLevel=()=>playerProgress(wallet?.playerXp).level;
 const carouselProfile=()=>playerLevel()+'|'+effectiveLuckLevel(wallet);
 const available=()=>Number(wallet?.demonKeys)||0;
 const now=()=>serverClock+(performance.now()-receivedAt);
 function syncClock(snapshot){
  if(Number.isFinite(snapshot?.kingdomClock)){
   serverClock=snapshot.kingdomClock;
   receivedAt=performance.now();
  }
 }
 function keyQuote(){
  const stock=demonKeyStock(wallet,now());
  const budget=Math.floor(gemTenths(wallet?.gems||0)/(10*demonKeyPrice));
  return {...stock,max:Math.min(stock.remaining,budget,keyLimit-available())};
 }
 const config=()=>demonBanners[banner];
 const controller=()=>body?.querySelector('.banner-pull-controls');
 const canPull=()=>playerLevel()>=config().level;
 function updateCount(editing=false){
  const form=controller()?.querySelector('[data-custom-draw]');
  if(!form||form.hidden)return;
  const input=form.elements.count,submit=form.querySelector('[type=submit]'),max=maxBannerDraws(wallet,banner);
  input.max=max;input.disabled=operation||!max;
  const raw=editing?input.value:customCounts.get(banner)??1;
  const count=!max?0:editing&&raw===''?'':Math.min(max,Math.max(1,Math.floor(Number(raw)||1)));
  if(input.value!==String(count))input.value=count;
  if(count)customCounts.set(banner,count);
  form.querySelector('[data-fill-max]').disabled=operation||!max;
  form.querySelector('[data-fill-max]').textContent='Max '+max;
  submit.disabled=operation||!count;
  submit.innerHTML=gdText('Draw')+drawCost(bannerPayment(wallet,banner,count));
 }
 function renderControls(){
  const controls=controller();if(!controls)return;
  const pity=bannerPity(wallet,banner),level=playerLevel(),keys=available(),locked=!canPull();
  controls.querySelector('.banner-pity').innerHTML=bannerGuarantees(banner).map(({counter,rarity,limit,unlock})=>{
   const label=rarity.label+'+',used=Math.max(0,Math.min(pity[counter],limit-1));
   const due=level>=unlock&&used===limit-1;
   const copy=level<unlock?format(limit)+' draws · Lv '+unlock:
    format(used)+' / '+format(limit)+(due?' · Next draw guaranteed':' draws');
   return '<div style="--pity-color:'+rarity.color+'"><b>'+label+'</b><span>'+copy+'</span><div class="gd-meter"><progress max="'+limit+
    '" value="'+(level<unlock?0:used)+'" aria-label="'+label+' guarantee"></progress></div></div>';
  }).join('');
  const starter=wallet?.tutorial?.phase==='pull'&&banner==='standard',remaining=starter?10-wallet.tutorial.draws:0;
  setGdText(controls.querySelector('.banner-pull-heading h3'),starter?'Standard chests':'Guaranteed pulls');
  controls.querySelector('.drop-access-note').hidden=starter;
  controls.querySelector('[data-banner-action="odds"]').hidden=starter;
  if(starter)controls.querySelector('.banner-pity').innerHTML='<div><b>'+gdText('Starter draws')+'</b><span>'+wallet.tutorial.draws+' / 10</span><div class="gd-meter"><progress max="10" value="'+wallet.tutorial.draws+'"></progress></div></div>';
  const quantities=starter?(remaining>1?[1,remaining]:[1]):[1,10,50];
  const purchases=controls.querySelector('.banner-draw-actions'),buttons=quantities.map(value=>{
   const payment=bannerPayment(wallet,banner,value),bulk=value===50&&level<featureLevel('bulk');
   const disabled=operation||!wallet||locked||bulk||keys<payment.keyCost;
   const useOne=value===1&&payment.specialKeyCost===1;
   const label=useOne?'Use 1 special key':'Open '+value;
   const content=useOne?'<span>'+gdText(label)+'</span>'+goldKey:'<span>'+gdText(label)+'</span>'+drawCost(payment);
   return '<button type="button" class="primary banner-draw" data-banner-quantity="'+value+'"'+(disabled?' disabled':'')+'>'+
    (bulk?lockBadge(featureLevel('bulk')):content)+'</button>';
   }).join('');
  const balance=controls.querySelector('.banner-gold-balance');
  balance.hidden=banner!=='special'||!wallet?.specialKeys;
  if(!balance.hidden)balance.innerHTML=goldKey+' '+exactAmount(wallet.specialKeys)+' Special Key'+(wallet.specialKeys===1?'':'s')+' · Used first';
  if(purchases.innerHTML!==buttons)purchases.innerHTML=buttons;
  const custom=controls.querySelector('[data-custom-draw]');
  custom.hidden=starter||locked||level<featureLevel('bulk');
  updateCount(document.activeElement===custom.elements.count);
  controls.querySelector('.banner-note').textContent=status||(starter?'Each chest costs 1 Demon Key.':locked?'Reach Level '+config().level+' to open this banner.':keys<bannerPayment(wallet,banner,1).keyCost?'Get Demon Keys in the Key Shop.':'');
 }
 function featured(){
  if(banner!=='special')return '';
  const rarity=target&&cardRarity(target,target[10]||0);
  return '<div class="banner-featured">'+(target?levelFace(target[6]):'')+
   '<div><b>'+(target?esc(levelTitle(target)):'Featured level')+'</b><small>'+featuredOddsMultiplier+'× '+(target?'featured odds · '+rarityBadge(rarity):'odds for the level you pick')+'</small></div>'+
   '<button type="button" class="outline" data-banner-action="featured" '+(!canPull()?'disabled':'')+'>'+gdText(target?'Change':'Choose level')+'</button></div>';
 }
 function bannerMarkup(){
  return '<div class="demon-gacha" data-demon-banner="'+banner+'">'+
   '<div class="demon-toolbar"><div class="demon-controls" role="group" aria-label="Demon banners">'+
   orderedBanners.map(key=>{
    const required=demonBanners[key].level,locked=playerLevel()<required;
    return '<button type="button" data-select-banner="'+key+'" aria-pressed="'+(key===banner)+'"'+(locked?' disabled':'')+'>'+
     (locked?lockBadge(required):gdText(displayName(key)))+'</button>';
   }).join('')+
   '</div><a class="outline demon-shop-link" href="#gacha/keys">'+demonKeyIcon+gdText('Key Shop')+'</a></div>'+
   '<section class="demon-hero" aria-label="'+displayName(banner)+' Demon Banner"><div class="demon-banner-art" aria-hidden="true"></div>'+
   '<div class="banner-intro">'+
   '<div class="demon-hero-copy"><h2>'+gdText(displayName(banner),'gold')+'</h2>'+
   (banner==='pro'?'<div class="banner-twenty">Up to <strong>'+proOddsMultiplier+'×</strong> Legendary–Apex odds</div>':'')+'</div>'+
   '<img class="banner-chest" src="'+bannerChestAsset(banner,banner==='pro'?'closed':'banner')+'" alt="" decoding="async">'+
   featured()+'</div>'+bannerCarouselMarkup()+'</section>'+
   '<section class="banner-pull-controls gd-list-board" aria-label="Opening controls"><div class="banner-pull-heading"><h3></h3>'+
   '<button type="button" class="outline" data-banner-action="odds">'+ico('info')+gdText('Odds & pity')+'</button>'+
    (admin?'<button type="button" class="outline" data-banner-action="admin">'+ico('spark')+gdText('Test opening')+'</button>':'')+'</div>'+
   '<p class="drop-access-note">'+gdText(nextRarityUnlockText(playerLevel()))+'</p><div class="banner-pity"></div><div class="banner-gold-balance" hidden></div><div class="banner-draw-actions"></div>'+
   '<form data-custom-draw hidden><label>'+gdText('Custom')+'<input aria-label="Custom draw count" name="count" type="number" min="1" step="1" inputmode="numeric" required></label>'+
   '<button type="button" data-fill-max class="outline">Max</button><button class="primary banner-draw" type="submit"></button></form><p class="banner-note" role="status"></p></section></div>';
 }
 function shopMarkup(){
  return '<section class="demon-key-shop gd-list-board"><div class="demon-key-header"><div><h2>'+gdText('Key Shop')+'</h2><p>Demon Keys open all three banners.</p></div>'+
   '<a class="outline" href="#gacha/banners">'+ico('left')+gdText('Demon Banners')+'</a></div>'+
   '<p class="banner-note" data-key-shop-achievements hidden></p>'+
   '<article class="key-shop-regular"><div class="big-key"><img src="/interface-art/key-shop-demon-key.webp" alt=""></div>'+
   '<div><h3>'+gdText('Demon Keys')+'</h3><p>'+gem+gdText(format(demonKeyPrice)+' gems per key','gold')+'</p></div>'+
   '<form data-key-purchase><label>'+gdText('Quantity')+'<input name="quantity" type="number" min="1" step="1" inputmode="numeric" value="1" required></label>'+
   '<button class="outline" type="button" data-banner-action="key-max">'+gdText('Max')+'</button>'+
   '<button class="primary" type="submit">'+gdText('Buy')+currency(gem,'<span data-key-total>'+format(demonKeyPrice)+'</span>')+'</button></form>'+
   '<div class="key-shop-stock"><div><strong data-key-stock></strong>'+
   '<span>'+gdText('Restocks in')+' <time data-key-restock></time></span></div>'+
   '<div class="gd-meter"><progress data-key-meter max="'+demonKeyDailyStock+'" aria-label="Daily Demon Key stock"></progress></div></div></article>'+
   '<p class="banner-note" role="status" data-key-shop-status></p></section>';
 }
 function renderShop(){
  const form=body?.querySelector('[data-key-purchase]');if(!form)return;
  const achievementNote=body.querySelector('[data-key-shop-achievements]'),queued=wallet?.demonKeysToClaim||0;
  achievementNote.hidden=!queued;
  if(queued)achievementNote.textContent=format(queued)+(queued===1?' achievement key':' achievement keys')+
   ' will be added when there is room in your wallet.';
  const {max,remaining,restocksAt}=keyQuote(),input=form.elements.quantity;
  const timer=body.querySelector('[data-key-restock]');
  const stockLabel=format(remaining)+' / '+demonKeyDailyStock+' available today';
  const stock=body.querySelector('[data-key-stock]');
  if(stock.dataset.label!==stockLabel){stock.dataset.label=stockLabel;stock.innerHTML=gdText(stockLabel,'gold');}
  body.querySelector('[data-key-meter]').value=remaining;
  timer.dateTime=new Date(restocksAt).toISOString();
  timer.textContent=longTime(restocksAt-now());
  input.max=Math.max(1,max);
  input.disabled=operation||max<1;
  const quantity=input.valueAsNumber,valid=Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=max;
  const costLabel=valid?format(quantity*demonKeyPrice):'—',total=form.querySelector('[data-key-total]');
  if(total.dataset.cost!==costLabel){total.dataset.cost=costLabel;total.innerHTML=gdText(costLabel);}
  form.querySelector('[data-banner-action="key-max"]').disabled=operation||max<1||quantity===max;
  form.querySelector('[type="submit"]').disabled=operation||!valid;
  body.querySelector('[data-key-shop-status]').textContent=status||(!remaining?'Sold out for today.':
   !max?(available()===keyLimit?'Your Demon Key balance is full.':'Earn gems from your Card Index or Gem Mine.'):
   input.value&&!valid?'Choose between 1 and '+max+' keys.':'');
 }
 function render(){
  if(!body)return;
  carousel.unmount();
  body.innerHTML=page==='keys'?shopMarkup():bannerMarkup();
  if(page==='keys')renderShop();
  else{
   renderControls();
   prepareChestReveal(banner);
   if(wallet)carousel.setProfile(carouselProfile());
   carousel.mount(body.querySelector('.demon-hero'),banner);
  }
 }
 function closeDialog(){
  if(dialog?.open)dialog.close();
  dialog=null;
 }
 function modal(title,markup,style=''){
  closeDialog();
  const el=document.createElement('dialog'),previous=document.activeElement;
  el.className='banner-dialog'+(style?' '+style:'');
  el.setAttribute('aria-labelledby','banner-dialog-title');
  el.innerHTML='<div class="banner-dialog-head"><h2 id="banner-dialog-title">'+gdText(title)+'</h2><button type="button" class="iconbtn" data-close-banner-dialog aria-label="Close">'+ico('x')+'</button></div>'+markup;
  el.querySelector('[data-close-banner-dialog]').onclick=()=>el.close();
  el.addEventListener('close',()=>{el.remove();if(el===dialog)dialog=null;previous?.focus({preventScroll:true})},{once:true});
  document.body.append(el);dialog=el;el.showModal();
  return el;
 }
 function showOdds(){
  const id=banner,featured=id==='special'?target:null;
  const el=modal(displayName(id)+' banner odds','<div class="banner-odds-body"></div>','banner-odds-dialog');
  const body=el.querySelector('.banner-odds-body');
  const controller=new AbortController();
  el.addEventListener('close',()=>controller.abort(),{once:true});
  async function load(){
   body.setAttribute('aria-busy','true');
   body.innerHTML='<div class="game-loading banner-drop-loading" role="status"><img class="gd-loading-ring" src="/assets/ui/loading-ring.webp" width="96" height="96" alt=""><span>'+gdText('Loading drop rates…')+'</span></div>';
   try{
    const sheet=await gameRead('banner-odds',{banner:id,details:1,...(featured?{target:featured[0]}:{})},controller.signal);
    if(!el.open)return;
    body.innerHTML=bannerOddsMarkup(id,sheet);
    const tabs=[...body.querySelectorAll('[data-odds-tab]')],grid=body.querySelector('.banner-odds-grid');
    for(const button of tabs)button.onclick=()=>{
     grid.dataset.oddsVisible=button.dataset.oddsTab;
     for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===button));
    };
   }catch{
    if(el.open){body.innerHTML='<button class="outline" type="button">'+gdText('Retry drop rates')+'</button>';body.firstElementChild.onclick=load;}
   }finally{body.removeAttribute('aria-busy');}
  }
  void load();
 }
 function levelBrowserMarkup(categories,allLabel,exact=false){
  return '<div class="featured-filters"><label>Find a level<input type="search" maxlength="80" placeholder="'+(exact?'Level name or ID':'Search levels')+'" data-featured-search autofocus></label>'+
   '<label>Difficulty<select data-featured-difficulty><option value="">'+allLabel+'</option>'+categories.map(d=>'<option>'+esc(d)+'</option>').join('')+
   '</select></label></div><p class="featured-status" role="status"></p><div class="featured-results"></div>'+
   '<div class="featured-pagination" hidden><button class="outline" type="button" data-featured-previous>'+ico('left')+' Previous</button>'+
   '<span data-featured-page></span><button class="outline" type="button" data-featured-next>Next '+ico('right')+'</button></div>';
 }
 function bindLevelBrowser(el,{view,initial='',selected,onPick,onCategory}){
  const results=el.querySelector('.featured-results'),search=el.querySelector('[data-featured-search]'),category=el.querySelector('[data-featured-difficulty]');
  const status=el.querySelector('.featured-status'),pagination=el.querySelector('.featured-pagination');
  const previous=el.querySelector('[data-featured-previous]'),next=el.querySelector('[data-featured-next]'),pageLabel=el.querySelector('[data-featured-page]');
  let found=[],currentPage=1,controller,timer;
  category.value=initial;
  const markSelected=()=>{
   for(const button of results.querySelectorAll('[data-featured-index]')){
    const current=selected()?.[0]===found[Number(button.dataset.featuredIndex)]?.[0];
    if(current)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
   }
  };
  function clearResults(){
   found=[];results.innerHTML=loadingMarkup('Loading levels…');results.setAttribute('aria-busy','true');
   previous.disabled=next.disabled=true;status.textContent='';
  }
  async function load(page){
   clearTimeout(timer);controller?.abort();clearResults();
   const request=new AbortController();controller=request;
   const params=new URLSearchParams({view,q:search.value.trim(),category:category.value,page});
   try{
    const response=await fetch('/api/game?'+params,{signal:request.signal,cache:'no-store'});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Could not load the level catalog.');
    if(request.signal.aborted||!el.open)return;
    found=data.rows;
    currentPage=data.page;
    results.innerHTML=found.map((row,index)=>{
     const rarity=cardRarity(row,row[10]||0);
     return '<button type="button" data-featured-index="'+index+'">'+
      '<span class="featured-result-art">'+levelFace(row[6])+levelShot(row[0],gachaArt(row[0],'small')[0],'featured-result-shot',true)+cardPrintSurface(rarity)+'</span>'+
      '<span class="featured-result-name"><strong>'+esc(levelTitle(row))+'</strong><small>'+esc(row[6])+(row[2]?' · '+esc(row[2]):'')+(view==='admin-gacha-levels'?' · #'+row[0]:'')+'</small></span>'+
      rarityBadge(rarity)+'</button>';
    }).join('');
    markSelected();bindLevelShots(results,gachaArt);results.scrollTop=0;
    status.textContent=found.length?exactAmount(data.start+1)+'–'+exactAmount(data.start+found.length)+' of '+format(data.total)+' levels':'No matching levels.';
    pagination.hidden=data.pages<2;
    pageLabel.textContent='Page '+exactAmount(currentPage)+' of '+exactAmount(data.pages);
    previous.disabled=currentPage<=1;
    next.disabled=currentPage>=data.pages;
   }catch(error){
    if(request.signal.aborted||!el.open)return;
    results.replaceChildren();
    status.textContent=error.message;
    pagination.hidden=true;
   }finally{
    if(!request.signal.aborted)results.removeAttribute('aria-busy');
   }
  }
  search.addEventListener('input',()=>{
   controller?.abort();clearTimeout(timer);clearResults();
   timer=setTimeout(()=>load(1),180);
  });
  search.addEventListener('keydown',event=>{
   if(event.key==='Enter'){event.preventDefault();load(1)}
  });
  category.addEventListener('change',()=>{onCategory?.(category.value);load(1)});
  previous.addEventListener('click',()=>load(currentPage-1));
  next.addEventListener('click',()=>load(currentPage+1));
  el.addEventListener('close',()=>{clearTimeout(timer);controller?.abort()},{once:true});
  results.addEventListener('click',e=>{
   const button=e.target.closest('[data-featured-index]');if(!button)return;
   onPick(found[Number(button.dataset.featuredIndex)]);
   sound.play('select');markSelected();
  });
  load(1);
  return markSelected;
 }
 function chooseFeatured(){
  const access=dropAccess(playerLevel());
  const el=modal('Choose a featured level',levelBrowserMarkup(difficulties.slice(0,access.tier+1),'All unlocked difficulties')+
   (target?'<button class="outline" type="button" data-remove-featured>'+ico('trash')+' Clear featured level</button>':''));
  el.classList.add('featured-dialog');
  const done=()=>{el.close();render();body.querySelector('[data-banner-action="featured"]')?.focus()};
  bindLevelBrowser(el,{view:'demon-featured-levels',selected:()=>target,onPick:row=>{target=row;done()}});
  el.querySelector('[data-remove-featured]')?.addEventListener('click',()=>{target=null;done()});
 }
 function testDialog(initial){
  const el=modal(initial==='Impossible'?'Impossible list':'Gacha testing',
   '<p>Pick the first card and finish. Open a full chest for free and keep the cards in My cards.</p>'+
   '<form class="banner-test-form"><div class="banner-test-options"><label>Banner<select name="banner">'+
   orderedBanners.map(id=>'<option value="'+id+'" '+(id===banner?'selected':'')+'>'+displayName(id)+'</option>').join('')+
   '</select></label><label>Finish<select name="finish">'+Object.entries(finishLabels).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+
   '<option value="">Random finish</option></select></label></div>'+
   levelBrowserMarkup(cardCategories,'All difficulties',true)+
   '<div class="banner-test-selection"><div><small>First card</small><strong data-test-pick></strong></div>'+
   '<button type="button" class="outline" data-test-clear hidden>Use random card</button></div>'+
   '<button type="submit" class="primary">Open and save cards</button><p role="status" data-test-status hidden></p></form>');
  el.classList.add('featured-dialog','banner-test-dialog');
  const form=el.querySelector('form'),submit=form.querySelector('[type="submit"]'),search=form.querySelector('[data-featured-search]');
  const summary=form.querySelector('[data-test-pick]'),clear=form.querySelector('[data-test-clear]'),message=form.querySelector('[data-test-status]');
  let picked,category=initial||'';
  const needsPick=()=>!picked&&Boolean(search.value.trim());
  function updateSelection(){
   summary.textContent=picked?picked[1]+' · #'+picked[0]:needsPick()?'Choose a search result':category?'Random '+category+' card':'Random card';
   clear.hidden=!picked;
   submit.disabled=operation||needsPick();
   message.hidden=true;
  }
  const markSelected=bindLevelBrowser(el,{view:'admin-gacha-levels',initial:category,selected:()=>picked,
   onPick:row=>{picked=row;updateSelection()},
   onCategory:value=>{category=value;if(picked&&value&&picked[6]!==value)picked=null;updateSelection()}});
  search.addEventListener('input',updateSelection);
  clear.onclick=()=>{
   picked=null;search.value='';search.dispatchEvent(new Event('input'));markSelected();search.focus();
  };
  updateSelection();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(operation||needsPick())return;
   operation=true;submit.disabled=true;message.hidden=true;
   const selectedBanner=form.elements.banner.value,finish=form.elements.finish.value;
   try{
    const {wallet:next,opening}=await gameCommand('admin.gacha.open',{banner:selectedBanner,
     ...(selectedBanner==='special'&&target?{targetId:target[0]}:{}),
     ...(category?{category}:{}),...(picked?{levelId:picked[0]}:{}),...(finish?{finish}:{})},'demon.pull');
    applyWallet(next);
    if(!el.open)return;
    sound.play('buy',{level:.70});
    el.close();begin(opening);
   }catch(error){
    message.textContent=error.message;message.hidden=false;
   }finally{
    operation=false;submit.disabled=needsPick();renderControls();
   }
  };
 }
 async function transact(action,args){
  if(operation)return;
  const requestHost=body,requestVisit=visit;
  operation=true;status='';if(page==='keys')renderShop();else renderControls();
  try{
   const {wallet:next,result,opening}=await gameCommand(action,args,action);
   applyWallet(next);
   if(action==='demon.keys.buy'||action==='demon.pull')sound.play('buy',{level:.70});
   if(requestHost===body&&requestVisit===visit){
    if(action==='demon.pull')begin(opening);
    else{
     status=format(result.keys)+(result.keys===1?' Demon Key added.':' Demon Keys added.');
     const input=body.querySelector('[data-key-purchase] input');
     if(input)input.value='1';
    }
   }
  }catch(error){
   if(requestHost===body&&requestVisit===visit){
    status=error.message;onError(error);
    try{applyWallet(await gameRead('wallet'))}catch{}
   }
  }
  finally{
   operation=false;
   if(page==='keys')renderShop();else renderControls();
  }
 }
 function click(e){
  const tab=e.target.closest('[data-select-banner]');
  if(tab){
   if(tab.disabled)return;
   banner=tab.dataset.selectBanner;status='';sound.play('select');render();body.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});return;
  }
  if(e.target.closest('[data-fill-max]')){
   const field=controller().querySelector('[data-custom-draw] input');
   field.value=maxBannerDraws(wallet,banner);updateCount(true);return;
  }
  const button=e.target.closest('[data-banner-action],[data-banner-quantity]');if(!button||button.disabled)return;
  const action=button.dataset.bannerAction,quantity=button.dataset.bannerQuantity;
  if(quantity){
   transact('demon.pull',{banner,quantity:quantity==='max'?'max':Number(quantity),...(banner==='special'&&target?{targetId:target[0]}:{})});
  }else if(action==='odds')showOdds();
  else if(action==='featured')chooseFeatured();
  else if(action==='admin'&&admin)testDialog();
  else if(action==='key-max'){
   body.querySelector('[data-key-purchase] input').value=keyQuote().max;
   renderShop();
  }
 }
 function submit(e){
  if(e.target.matches('[data-custom-draw]')){
   e.preventDefault();
   if(e.target.hidden||operation)return;
   updateCount(true);
   const quantity=e.target.elements.count.valueAsNumber;
   if(quantity>0)transact('demon.pull',{banner,quantity,...(banner==='special'&&target?{targetId:target[0]}:{})});
   return;
  }
  if(!e.target.matches('[data-key-purchase]'))return;
  e.preventDefault();
  const quantity=e.target.elements.quantity.valueAsNumber;
  if(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=keyQuote().max)transact('demon.keys.buy',{quantity});
 }
 return {
  show(host,view,initial,owner){
   body=host;page=view;wallet=initial;admin=owner;status='';
   syncClock(initial);
   body.onclick=click;body.onsubmit=submit;body.oninput=e=>{if(page==='keys')renderShop();else if(e.target.closest('[data-custom-draw]'))updateCount(true)};
   render();
  },
  setWallet(next){
   if(!next)return;
   const before=playerLevel(),prior=wallet;wallet=next;
   if(!canPull())banner='standard';
   if(target&&!dropEligible(target,dropAccess(playerLevel())))target=null;
   syncClock(next);
   if(!body)return;
   if(page==='keys')renderShop();
   else if(playerLevel()!==before)render();
   else{
    if(!prior||prior.luck!==next.luck)carousel.setProfile(carouselProfile());
    renderControls();
   }
  },
  openTest(category){if(body&&admin)testDialog(category)},
  tick(){if(page==='keys'&&body)renderShop()},
  leave(){closeDialog();carousel.unmount();body=null;page='';status=''}
 };
}
