import {nextLevelImage} from './level-art.js';
import {gdText} from './gd-text.js';
import {demonBanners,bannerGuarantees,bannerOdds,bannerPity,bannerPrice,maxBannerDraws,featuredOddsMultiplier,proOddsMultiplier} from './demon-banner.js';
import {demonKeyDailyStock,demonKeyPrice,demonKeyStock,keyLimit} from './demon-keys.js';
import {gemTenths} from './card-economy.js';
import {loadingMarkup} from './loading.js';
import {gameCommand,gameRead} from './game-client.js';
import {cardCategories,difficulties} from './pack-engine.js';
import {cardFace} from './pack-model.js';
import {ico} from './icons.js';
import {featureLevel} from './level-access.js';
import {lockBadge} from './level-lock.js';
import {playerProgress} from './player-progression.js';
import {cardRarity,rarityBadge} from './card-rarity.js';
import {finishLabels} from './card-finishes.js';
import {dropAccess,dropAccessSummary,dropEligible} from './drop-access.js';
import {bannerCarouselMarkup,createBannerCarousel} from './banner-carousel.js';

export const demonKeyIcon=ico('demonKey');
const gem='<img class="gd-gem" src="/assets/packs/gem.png" alt="">';
const format=n=>(Number(n)||0).toLocaleString('en-US');
const percentage=n=>n.toLocaleString('en-US',{maximumFractionDigits:6})+'%';
const orderedBanners=['standard','special','pro'];
const displayName=id=>demonBanners[id]?.name||id;
const longTime=ms=>{
 const seconds=Math.ceil(Math.max(0,ms)/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60);
 return [hours,minutes,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const currency=(icon,label)=>'<span class="banner-currency">'+icon+' <b>'+label+'</b></span>';
const levelShot=(id,src,kind,lazy=false)=>'<img class="'+kind+'" src="'+esc(src)+'" data-banner-level-shot="'+id+'" alt=""'+(lazy?' loading="lazy"':'')+'>';
const levelFace=difficulty=>'<img class="banner-level-face" src="'+cardFace(difficulty)+'" width="36" height="36" alt="">';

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
 let status='';
 const carousel=createBannerCarousel({gachaArt,load:()=>gameRead('banner-levels')});
 const playerLevel=()=>playerProgress(wallet?.playerXp).level;
 const carouselProfile=()=>playerLevel()+'|'+(wallet?.luck||0);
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
 function renderControls(){
  const controls=controller();if(!controls)return;
  const pity=bannerPity(wallet,banner),level=playerLevel(),keys=available(),locked=!canPull(),max=wallet?maxBannerDraws(wallet,banner):0;
  const pending=Boolean(wallet?.pending);
  controls.querySelector('.banner-pity').innerHTML=bannerGuarantees(banner).map(({counter,rarity,limit,unlock})=>{
   const label=rarity.label+'+',used=Math.max(0,Math.min(pity[counter],limit-1)),startsAt=Math.max(unlock,config().level);
   const due=level>=startsAt&&used===limit-1;
   const copy=level<startsAt?limit+' draws · Starts at Level '+startsAt:
    format(used)+' / '+format(limit)+(due?' · Next draw guaranteed':' draws');
   return '<div style="--pity-color:'+rarity.color+'"><b>'+label+'</b><span>'+copy+'</span><progress max="'+limit+
    '" value="'+(level<startsAt?0:used)+'" aria-label="'+label+' guarantee"></progress></div>';
  }).join('');
  const purchases=controls.querySelector('.banner-draw-actions'),buttons=pending?
   '<button type="button" class="primary banner-draw" data-banner-action="resume">Resume opening</button>':
   [1,10,50,...(level>=featureLevel('bulk')&&max>=11&&max<=49?['max']:[])].map(value=>{
   const total=value==='max'?max:value,cost=bannerPrice(banner,total),bulk=value===50&&level<featureLevel('bulk');
   const unavailable=locked||bulk||keys<cost;
    return '<button type="button" class="'+(value===1?'primary':'outline')+' banner-draw" data-banner-quantity="'+value+'" '+(operation||unavailable?'disabled':'')+'>'+
     (bulk?lockBadge(featureLevel('bulk')):'<span>'+(value==='max'?'Open Max · '+format(total):'Open '+value)+'</span>'+currency(demonKeyIcon,format(cost)))+'</button>';
   }).join('');
  if(purchases.innerHTML!==buttons)purchases.innerHTML=buttons;
  controls.querySelector('.banner-note').textContent=status||(locked?'Reach Level '+config().level+' to open this banner.':pending?'Finish your current opening before starting another.':keys<config().cost?'Get Demon Keys in the Key Shop.':'Each draw reveals five cards, plus a possible bonus. Earn '+config().xp+' XP per eligible draw.');
 }
 function featured(){
  if(banner!=='special')return '';
  const rarity=target&&cardRarity(target);
  return '<div class="banner-featured">'+(target?levelFace(target[6])+'<div><b>'+esc(target[1])+'</b>'+rarityBadge(rarity)+'</div>':
   '<div><b>Featured level</b><small>'+featuredOddsMultiplier+'× odds for the level you pick</small></div>')+
   '<button type="button" class="outline" data-banner-action="featured" '+(!canPull()?'disabled':'')+'>'+(target?'Change':'Choose level')+'</button></div>';
 }
 function bannerMarkup(){
  return '<div class="demon-gacha" data-demon-banner="'+banner+'">'+
   '<div class="demon-toolbar"><div class="demon-controls" role="group" aria-label="Demon banners">'+
   orderedBanners.map(key=>{
    const required=demonBanners[key].level,locked=playerLevel()<required;
    return '<button type="button" data-select-banner="'+key+'" aria-pressed="'+(key===banner)+'"'+(locked?' disabled':'')+'>'+
     (locked?lockBadge(required):'<span>'+displayName(key)+'</span>')+'</button>';
   }).join('')+
   '</div><a class="outline demon-shop-link" href="#gacha/keys">'+demonKeyIcon+' Key Shop</a></div>'+
   '<section class="demon-hero" aria-label="'+displayName(banner)+' Demon Banner"><div class="demon-banner-art" aria-hidden="true"></div>'+
   '<div class="banner-intro"><img class="banner-chest" src="/assets/packs/banner-'+banner+'-chest.webp" alt="" decoding="async">'+
   '<div class="demon-hero-copy"><h2>'+gdText(displayName(banner))+'</h2>'+
   (banner==='special'?'<p>Your featured level is '+featuredOddsMultiplier+'× more likely to drop.</p>':'')+
   (banner==='pro'?'<div class="banner-twenty"><strong>'+proOddsMultiplier+'×</strong> Legendary+ odds</div>':'')+
   featured()+'</div></div>'+bannerCarouselMarkup()+'</section>'+
   '<section class="banner-pull-controls" aria-label="Opening controls"><div class="banner-pull-heading"><h3>Guaranteed pulls</h3>'+
   '<button type="button" class="outline" data-banner-action="odds">'+ico('info')+' Odds &amp; pity</button>'+
    (admin?'<button type="button" class="outline" data-banner-action="admin">'+ico('spark')+' Test opening</button>':'')+'</div>'+
   '<p class="drop-access-note">'+dropAccessSummary(playerLevel())+'</p><div class="banner-pity"></div><div class="banner-draw-actions"></div><p class="banner-note" role="status"></p></section></div>';
 }
 function shopMarkup(){
  return '<section class="demon-key-shop"><div class="demon-key-header"><div><h2>'+gdText('Key Shop')+'</h2><p>Demon Keys open all three banners.</p></div>'+
   '<a class="outline" href="#gacha/banners">'+ico('left')+' Demon Banners</a></div>'+
   '<p class="banner-note" data-key-shop-achievements hidden></p>'+
   '<article class="key-shop-regular"><div class="big-key">'+demonKeyIcon+'</div>'+
   '<div><h3>Demon Keys</h3><p>'+format(demonKeyPrice)+' gems per key</p></div>'+
   '<form data-key-purchase><label>Quantity<input name="quantity" type="number" min="1" step="1" inputmode="numeric" value="1" required></label>'+
   '<button class="outline" type="button" data-banner-action="key-max">Max</button>'+
   '<button class="primary" type="submit">Buy '+currency(gem,'<span data-key-total>'+format(demonKeyPrice)+'</span>')+'</button></form>'+
   '<div class="key-shop-stock"><div><strong data-key-stock></strong>'+
   '<span>Restocks in <time data-key-restock></time></span></div>'+
   '<progress data-key-meter max="'+demonKeyDailyStock+'" aria-label="Daily Demon Key stock"></progress></div></article>'+
   '<p class="banner-note" role="status" data-key-shop-status></p></section>';
 }
 function renderShop(){
  const form=body?.querySelector('[data-key-purchase]');if(!form)return;
  const achievementNote=body.querySelector('[data-key-shop-achievements]'),queued=wallet?.demonKeysToClaim||0;
  achievementNote.hidden=!queued;
  if(queued)achievementNote.textContent=format(queued)+(queued===1?' achievement key':' achievement keys')+
   (wallet?.pending?' will be added automatically after this opening.':' will be added when there is room in your wallet.');
  const {max,remaining,restocksAt}=keyQuote(),input=form.elements.quantity;
  const timer=body.querySelector('[data-key-restock]');
  body.querySelector('[data-key-stock]').textContent=format(remaining)+' / '+demonKeyDailyStock+' available today';
  body.querySelector('[data-key-meter]').value=remaining;
  timer.dateTime=new Date(restocksAt).toISOString();
  timer.textContent=longTime(restocksAt-now());
  input.max=Math.max(1,max);
  input.disabled=operation||max<1;
  const quantity=input.valueAsNumber,valid=Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=max;
  form.querySelector('[data-key-total]').textContent=valid?format(quantity*demonKeyPrice):'—';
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
   if(wallet)carousel.setProfile(carouselProfile());
   carousel.mount(body.querySelector('.demon-hero'),banner);
  }
 }
 function closeDialog(){
  if(dialog?.open)dialog.close();
  dialog=null;
 }
 function modal(title,markup){
  closeDialog();
  const el=document.createElement('dialog'),previous=document.activeElement;
  el.className='banner-dialog';
  el.setAttribute('aria-labelledby','banner-dialog-title');
  el.innerHTML='<div class="banner-dialog-head"><h2 id="banner-dialog-title">'+title+'</h2><button type="button" class="iconbtn" data-close-banner-dialog aria-label="Close">'+ico('x')+'</button></div>'+markup;
  el.querySelector('[data-close-banner-dialog]').onclick=()=>el.close();
  el.addEventListener('close',()=>{el.remove();if(el===dialog)dialog=null;previous?.focus({preventScroll:true})},{once:true});
  document.body.append(el);dialog=el;el.showModal();
  return el;
 }
 function showOdds(){
  const rows=bannerOdds(banner,playerLevel(),{luck:wallet?.luck||0}).filter(row=>row.id!=='impossible'&&row.weight);
  const html=rows.map(({id,label,color,percent})=>'<tr><th scope="row"><span style="--odds-color:'+color+'">'+esc(label)+'</span></th><td>'+percentage(percent)+(percent>0&&percent<.001?' · 1 in '+format(Math.round(100/percent)):'')+'</td></tr>').join('');
  modal(displayName(banner)+' banner odds','<p>'+dropAccessSummary(playerLevel())+' Listed odds are per card before guarantees or featured boosts.'+
   (banner==='pro'?' Legendary and higher rarities each have '+proOddsMultiplier+'× the Standard chance.':'')+
   (banner==='special'&&target?' Your featured level has '+featuredOddsMultiplier+'× its usual chance.':'')+'</p>'+
   '<table class="banner-odds"><thead><tr><th>Rarity</th><th>Per card</th></tr></thead><tbody>'+html+'</tbody></table>'+
   '<ul class="banner-pity-guide">'+bannerGuarantees(banner).map(({rarity,limit,unlock})=>
    '<li><strong>'+rarity.label+' or better</strong> within '+format(limit)+' draws from Level '+Math.max(unlock,config().level)+'</li>'
   ).join('')+'</ul><p>Pulling that rarity or higher resets its counter. Each banner tracks its own draws.</p>');
 }
 function levelBrowserMarkup(categories,allLabel,exact=false){
  return '<div class="featured-filters"><label>Find a level<input type="search" maxlength="80" placeholder="'+(exact?'Level name or ID':'Search levels')+'" data-featured-search autofocus></label>'+
   '<label>Difficulty<select data-featured-difficulty><option value="">'+allLabel+'</option>'+categories.map(d=>'<option>'+esc(d)+'</option>').join('')+
   '</select></label></div><p class="featured-status" role="status"></p><div class="featured-results"></div>'+
   '<div class="featured-pagination" hidden><button class="outline" type="button" data-featured-previous>Previous</button>'+
   '<span data-featured-page></span><button class="outline" type="button" data-featured-next>Next</button></div>';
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
    results.innerHTML=found.map((row,index)=>'<button type="button" data-featured-index="'+index+'">'+
     '<span class="featured-result-art">'+levelFace(row[6])+levelShot(row[0],gachaArt(row[0],'small')[0],'featured-result-shot',true)+'</span>'+
     '<span class="featured-result-name"><strong>'+esc(row[1])+'</strong><small>'+esc(row[6])+(row[2]?' · '+esc(row[2]):'')+(view==='admin-gacha-levels'?' · #'+row[0]:'')+'</small></span>'+
     rarityBadge(cardRarity(row))+'</button>').join('');
    markSelected();bindLevelShots(results,gachaArt);results.scrollTop=0;
    status.textContent=found.length?format(data.start+1)+'–'+format(data.start+found.length)+' of '+format(data.total)+' levels':'No matching levels.';
    pagination.hidden=data.pages<2;
    pageLabel.textContent='Page '+format(currentPage)+' of '+format(data.pages);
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
   (target?'<button class="outline" type="button" data-remove-featured>Clear featured level</button>':''));
  el.classList.add('featured-dialog');
  const done=()=>{el.close();render();body.querySelector('[data-banner-action="featured"]')?.focus()};
  bindLevelBrowser(el,{view:'demon-featured-levels',selected:()=>target,onPick:row=>{target=row;done()}});
  el.querySelector('[data-remove-featured]')?.addEventListener('click',()=>{target=null;done()});
 }
 function testDialog(initial){
  if(wallet?.pending){begin(wallet.pending);return}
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
    const {wallet:next}=await gameCommand('admin.gacha.open',{banner:selectedBanner,
     ...(selectedBanner==='special'&&target?{targetId:target[0]}:{}),
     ...(category?{category}:{}),...(picked?{levelId:picked[0]}:{}),...(finish?{finish}:{})},'demon.pull');
    applyWallet(next);
    if(!el.open)return;
    sound.play('buy',{level:.70});
    el.close();begin(next.pending);
   }catch(error){
    message.textContent=error.message;message.hidden=false;
   }finally{
    operation=false;submit.disabled=needsPick();renderControls();
   }
  };
 }
 async function transact(action,args){
  if(operation)return;
  const requestHost=body;
  operation=true;status='';if(page==='keys')renderShop();else renderControls();
  try{
   const {wallet:next,result}=await gameCommand(action,args,action);
   applyWallet(next);
   if(action==='demon.keys.buy'||action==='demon.pull')sound.play('buy',{level:.70});
   if(requestHost===body){
    if(action==='demon.pull')begin(next.pending);
    else{
     status=format(result.keys)+(result.keys===1?' Demon Key added.':' Demon Keys added.');
     const input=body.querySelector('[data-key-purchase] input');
     if(input)input.value='1';
    }
   }
  }catch(error){
   if(requestHost===body){
    status=error.message;onError(error);
    if(action==='demon.keys.buy'){
     try{applyWallet(await gameRead('wallet'))}catch{}
    }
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
  else if(action==='resume')begin(wallet.pending);
 }
 function submit(e){
  if(!e.target.matches('[data-key-purchase]'))return;
  e.preventDefault();
  const quantity=e.target.elements.quantity.valueAsNumber;
  if(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=keyQuote().max)transact('demon.keys.buy',{quantity});
 }
 return {
  show(host,view,initial,owner){
   body=host;page=view;wallet=initial;admin=owner;status='';
   syncClock(initial);
   body.onclick=click;body.onsubmit=submit;body.oninput=()=>{if(page==='keys')renderShop()};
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
