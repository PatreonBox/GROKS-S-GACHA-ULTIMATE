import {ultraPerformance} from './render-quality.js';
import {chargeCardBack,flipTouchCard,touchCardSurfaces} from './card-flip-light.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {cardRarities} from './card-rarity.js';
import {cardBackMark,cardStockEdges} from './card-print.js';
import {finishLabels} from './card-finishes.js';
import {bannerChestAsset,chestFormation,chestDropMotion,chestKeyColor,chestKeyMotion,chestTimeline,chestTrapdoorMotion,protectedChestRarity,phaseProgress} from './chest-motion.js';
import {updateGraphicsNotice} from './graphics-view.js';

const trims={
 standard:{name:'Standard Chest',accent:'#92defd'},
 special:{name:'Special Chest',accent:'#ffcd6e'},
 pro:{name:'Pro Chest',accent:'#e4adff'}
};
const rarityOrder=cardRarities.map(({id})=>id);
const reducedMotion=()=>(ultraPerformance()||matchMedia('(prefers-reduced-motion: reduce)').matches);
const cardsPerPage=10;
const sceneLoadLimit=1450;
const highestRarity=cards=>cards.reduce((best,{rarity})=>
 rarityOrder.indexOf(rarity?.id)>rarityOrder.indexOf(best)?rarity.id:best,'common');
let worldPromise;
export function prepareChestReveal(tier){
 if(reducedMotion())return null;
 worldPromise??=import('/chest-reveal-world.js').catch(()=>{worldPromise=null;return null});
 if(!tier)return worldPromise;
 return worldPromise.then(async module=>{
  if(!module)return null;
  try{await module.prepareChestModel(tier);return module}
  catch{return null}
 });
}

function cardFlight(origin,slot,index){
 const x=origin.x-slot.left-slot.width/2,y=origin.y-slot.top-slot.height/2;
 const rise=Math.max(60,Math.min(150,slot.height*.46));
 const spread=Math.max(-1,Math.min(1,-x/320));
 const pose=(dx,dy,pitch,yaw,roll,scale)=>
  `translate3d(${dx}px,${dy}px,0) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`;
 const lean=spread||((index%2)*2-1)*.17;
 return [
  {offset:0,opacity:0,transform:pose(x,y+8,-58,lean*13,lean*8,.18),easing:'cubic-bezier(.18,.56,.4,.94)'},
  {offset:.23,opacity:1,transform:pose(x*.95,y-rise*.62,-24,lean*24,lean*12,.41),easing:'cubic-bezier(.22,.55,.35,1)'},
  {offset:.48,opacity:1,transform:pose(x*.63,y-rise,15,lean*34,lean*15,.71),easing:'cubic-bezier(.25,.55,.39,1)'},
  {offset:.81,opacity:1,transform:pose(x*.07,-11,5,lean*7,lean*3,1.015),easing:'cubic-bezier(.22,.7,.3,1)'},
  {offset:1,opacity:1,transform:pose(0,0,0,0,0,1)}
 ];
}
function sceneMarkup(config,step,total,bulkCount,hasOpenAll,trapdoor){
 const layout=chestFormation(bulkCount),span=Math.max(1,...layout.map(({x})=>Math.abs(x)))+1;
 const sprites=layout.map(({x,z,size},index)=>{
  const style='left:'+(50+44*x/span)+'%;top:'+(54+16*z)+'%;width:'+(106*size/span)+'%;z-index:'+Math.round(5+z*2);
  return '<div class="chest-fallback-slot" style="'+style+'"><div class="chest-fallback-box">'+
   (index===0?'<div class="chest-fallback-key"></div>':'')+'</div></div>';
 }).join('');
 return '<div class="chest-stage" aria-hidden="true"><canvas></canvas><div class="chest-fallback">'+
  '<div class="chest-fallback-glow"></div>'+
  (trapdoor?'<div class="chest-trapdoor" data-trapdoor><i></i><i></i></div>':'')+
  '<div class="chest-fallback-formation" data-count="'+layout.length+'">'+sprites+'</div></div><div class="chest-shade"></div></div>'+
  '<header class="chest-head"><div><h2 id="chestRevealTitle">'+gdText(config.name)+'</h2>'+
  (bulkCount>1?'<p>'+bulkCount+' chests opened together</p>':total>1?'<p>Draw '+step+' of '+total+'</p>':'')+
  '<p class="chest-graphics-note" role="status" hidden></p>'+
  '</div></header>'+
  '<section class="chest-content" hidden inert aria-label="Cards in this opening"><p class="chest-hint">Flip each card to reveal it</p>'+
  '<div class="chest-cards"></div><nav class="chest-pages" aria-label="Opening pages" hidden>'+
  '<button type="button" class="outline" data-chest-prev>' + gdText('Previous cards') + '</button>'+
  '<span role="status"></span><button type="button" class="outline" data-chest-more>' + gdText('Next cards') + '</button></nav></section>'+
  '<footer class="chest-actions"><span class="chest-count" hidden></span><div class="chest-buttons">'+
  '<button type="button" class="outline" data-chest-mute></button>'+
  (hasOpenAll?'<button type="button" class="outline" data-chest-open-all>' + gdText('Open all chests') + '</button>':'')+
  '<button type="button" class="outline" data-chest-flip-all title="Reveal every card at once" hidden>' + gdText('Flip all') + '</button>'+
  '<button type="button" class="outline" data-chest-skip>' + gdText('Skip opening') + '</button>'+
  '<button type="button" class="primary" data-chest-next disabled hidden>Continue</button></div></footer>'+
  '<div class="chest-live" aria-live="polite" role="status"></div>';
}

function cardMarkup({html,id,difficulty,rank:levelRank,rarity,mystery,finish='standard'},i,up){
 const rank=rarityOrder.indexOf(rarity?.id);
 const pulse=rank>=4&&(difficulty==='Extreme Demon'||difficulty==='Impossible');
 const foil=finish==='standard'?'':' · '+finishLabels[finish];
 const accent=pulse?' data-rare-pulse style="--pulse-color:'+cardRarities[rank].color+';--pulse-glow:'+
  (.28+(rank-4)*.073).toFixed(2)+';--pulse-period:'+(2.9-(rank-4)*.145).toFixed(2)+'s;--pulse-delay:'+(i%5)*.19+'s"':'';
 return (
   '<div class="chest-card"'+(up?' data-flipped':'')+accent+'><div class="chest-card-shell card-stock" data-card-rarity="'+rarity.id+'" data-finish="'+finish+'">'+cardStockEdges+
   '<button class="chest-card-back gd-card-back" type="button" disabled aria-label="Flip card '+(i+1)+foil+'" data-chest-card="'+i+'">'+
   cardBackMark({id,difficulty,rank:levelRank,finish},rarity,{mystery})+'</button>'+
   '<div class="chest-card-front"'+(up?'':' inert aria-hidden="true"')+'>'+html+'</div></div></div>');
}

export function openChestReveal({tier,cards,shouldPlayCutscene,onCard,advance,onSkip,onOpenAll,onFlipAll,sound,toggleSound,observeArt,step=1,total=1,bulkCount=1,initialFlipped=[],starter=false,protectedDraws=false}){
 const config=trims[tier]||trims.standard,rarity=highestRarity(cards),timePlan=chestTimeline(rarity),still=reducedMotion();
 const bulk=bulkCount>1,finalHand=bulk||step>=total;
 const protectedHand=protectedChestRarity(rarity),blockSkip=starter||protectedHand||protectedDraws;
 const dialog=document.createElement('dialog'),prior=document.activeElement;
 dialog.className='chest-reveal';dialog.dataset.tier=tier;dialog.dataset.rarity=rarity;
 dialog.dataset.phase='cinematic';
 if(bulk)dialog.dataset.bulk='';
 dialog.style.setProperty('--chest-accent',config.accent);
 dialog.style.setProperty('--chest-key-metal',chestKeyColor(rarity));
 dialog.setAttribute('aria-labelledby','chestRevealTitle');
 dialog.style.setProperty('--chest-sprite','url("'+bannerChestAsset(tier,'opening')+'")');
 dialog.innerHTML=sceneMarkup(config,step,total,bulkCount,Boolean(onOpenAll),Boolean(timePlan.descent)&&!still);
 const get=selector=>dialog.querySelector(selector);
 const canvas=get('canvas'),skipButton=get('[data-chest-skip]'),trapdoor=get('.chest-trapdoor');
 if(starter)skipButton.remove();
 const graphicsNotice=get('.chest-graphics-note');
 const fallbackBoxes=[...dialog.querySelectorAll('.chest-fallback-box')];
 const fallbackKey=get('.chest-fallback-key'),fallbackGlow=get('.chest-fallback-glow');
 const mute=get('[data-chest-mute]'),next=get('[data-chest-next]'),content=get('.chest-content'),live=get('.chest-live'),count=get('.chest-count');
 const openAll=get('[data-chest-open-all]'),flipAll=get('[data-chest-flip-all]');
 const grid=get('.chest-cards'),pages=get('.chest-pages'),previousPage=get('[data-chest-prev]'),nextPage=get('[data-chest-more]');
 const pageSize=bulk?cardsPerPage:cards.length,pageCount=Math.ceil(cards.length/pageSize);
 const flipped=new Set(initialFlipped),knownLevels=new Set(initialFlipped.map(i=>cards[i].id));
 const tasks=new Set(),flights=[];
 let activeCharge=null;
 let closed=false,flipping=false,submitting=false,world,frame=0,resize,resolve,rarityStarted,start,pausedAt;
 let nextBeat=0,lastDrawTime=0,interrupted=false;
 let page=0,buttons=[],slots=[];
 const done=new Promise(r=>{resolve=r});
 function schedule(fn,milliseconds){
  const token=setTimeout(()=>{tasks.delete(token);if(!closed)fn()},milliseconds);
  tasks.add(token);
 }
 function disposeWorld(){
  resize?.disconnect();resize=null;
  world?.dispose();world=null;
  delete dialog.dataset.worldReady;
 }
 function showFallback(state){
  delete dialog.dataset.worldReady;dialog.dataset.fallback='';
  updateGraphicsNotice(graphicsNotice,state);
 }
 function showWorld(){
  if(dialog.hasAttribute('data-world-ready'))return;
  delete dialog.dataset.fallback;dialog.dataset.worldReady='true';
  updateGraphicsNotice(graphicsNotice,'webgl');
 }
 function wake(){
  if(!closed&&start!==undefined&&!frame&&!document.hidden)frame=requestAnimationFrame(draw);
 }
 function lostContext(event){
  event.preventDefault();
  if(!world)return;
  interrupted=true;drawFallback(lastDrawTime);showFallback('recovering');wake();
 }
 function restoredContext(){
  interrupted=false;wake();
 }
 function close(){
  if(closed)return;closed=true;
  activeCharge?.cancel();
  tasks.forEach(clearTimeout);tasks.clear();
  flights.forEach(animation=>animation.cancel());
  canvas.removeEventListener('webglcontextlost',lostContext);
  canvas.removeEventListener('webglcontextrestored',restoredContext);
  document.removeEventListener('visibilitychange',visibilityChanged);
  window.removeEventListener('pagehide',close);
  cancelAnimationFrame(frame);disposeWorld();sound.stopChestAudio?.({finishEffects:true});
  if(dialog.open)dialog.close();
  dialog.remove();
  if(prior?.isConnected&&!document.querySelector('dialog[open]'))prior.focus({preventScroll:true});
  resolve();
 }
 function setMute(){
  mute.setAttribute('aria-pressed',String(sound.enabled));
  mute.setAttribute('aria-label','Pack audio');
  mute.title=sound.enabled?'Mute pack audio':'Enable pack audio';
  mute.innerHTML=ico(sound.enabled?'volume':'muted');
 }
 function status(){
  const ready=dialog.dataset.phase==='cards',complete=flipped.size===cards.length&&!flipping;
  const finished=ready&&!bulk&&finalHand&&complete;
  dialog.toggleAttribute('data-complete',finished);
  count.textContent=flipped.size+' / '+cards.length+' revealed';
  count.hidden=!ready||finished;
  mute.hidden=finished;skipButton.hidden=blockSkip||finished||bulk&&complete;
  next.hidden=!ready;
  const label=finished?'Click anywhere to continue':bulk?'See pull results':'Continue';
  if(next.dataset.label!==label){
   next.dataset.label=label;next.innerHTML=gdText(label);
  }
  for(const button of buttons)button.disabled=!ready||flipped.has(Number(button.dataset.chestCard))||flipping||submitting;
  if(openAll)openAll.disabled=flipping||submitting||protectedHand&&!ready;
  flipAll.hidden=!ready||flipped.size===cards.length;
  flipAll.disabled=flipping||submitting;
  pages.hidden=!ready||pageCount<2;
  previousPage.disabled=flipping||submitting||page===0;
  nextPage.disabled=flipping||submitting||page+1===pageCount;
  next.disabled=!complete||submitting;
  skipButton.disabled=blockSkip||submitting||flipping;
  get('.chest-hint').textContent=complete?(finished?'':'All cards revealed'):'Flip each card to reveal it';
 }
 function renderPage(){
  const offset=page*pageSize,visible=cards.slice(offset,offset+pageSize);
  grid.innerHTML=visible.map((item,i)=>cardMarkup({...item,mystery:item.mystery&&!knownLevels.has(item.id)},offset+i,flipped.has(offset+i))).join('');
  for(const preview of grid.querySelectorAll('.chest-card-front>button')){
   const art=document.createElement('article');
   for(const {name,value} of preview.attributes)if(name!=='type')art.setAttribute(name,value);
   art.append(...preview.childNodes);preview.replaceWith(art);
  }
  buttons=[...grid.querySelectorAll('[data-chest-card]')];slots=[...grid.querySelectorAll('.chest-card')];
  pages.querySelector('span').textContent='Page '+(page+1)+' of '+pageCount;
  status();
 }
 function navigate(offset){
  page+=offset;
  renderPage();
  content.scrollTop=0;
  (buttons.find(button=>!button.disabled)||[nextPage,previousPage,next].find(button=>!button.disabled))?.focus({preventScroll:true});
 }
 function makeAvailable(){
  if(closed)return;
  updateGraphicsNotice(graphicsNotice,'');
  dialog.dataset.phase='cards';content.hidden=false;content.inert=false;
  status();
  live.textContent=cards.length+' face-down cards ready to flip.';
  if(dialog.contains(document.activeElement)&&!document.activeElement.matches('[data-chest-mute], [data-chest-skip]')){
   (buttons.find(button=>!button.disabled)||next).focus({preventScroll:true});
  }
 }
 function dealCards(){
  if(!slots[0]?.animate){makeAvailable();return}
  dialog.dataset.phase='dealing';content.hidden=false;
  const destinations=slots.map(slot=>slot.getBoundingClientRect());
  if(!submitting)playCue('sweep',.49);
  slots.forEach((slot,i)=>{
   const point=world?.getCardOrigin?.(i),surface=(point?canvas:fallbackBoxes[i%fallbackBoxes.length]).getBoundingClientRect();
   const origin={x:surface.left+surface.width*(point?.x??.5),y:surface.top+surface.height*(point?.y??.16)};
   flights.push(slot.animate(cardFlight(origin,destinations[i],i),{duration:970,delay:i*(bulk?45:76),fill:'backwards'}));
  });
  Promise.allSettled(flights.map(animation=>animation.finished)).then(makeAvailable);
 }
 async function submit(action){
  if(submitting||flipping||closed||!action)return;
  submitting=true;status();sound.stopChestAudio?.({finishEffects:true});
  try{await action()}
  finally{
   if(!closed){submitting=false;status()}
  }
 }
 function playCue(name,level){sound.play?.(name,{level})}
 function playRarity(){
  if(submitting)return;
  rarityStarted=performance.now();
  sound.playChestRarity?.(rarity);
 }
 const playEffect=effect=>{if(!submitting)sound.playChestEffect?.(effect,rarity)};
 function drawFallback(time){
  const {fall,bump,impact,secondImpact,lid}=chestDropMotion(time,timePlan);
  const {flight,arc,seat,turn,color,withdraw,opacity}=chestKeyMotion(time,timePlan);
  const trap=chestTrapdoorMotion(time,timePlan);
  const height=timePlan.descent?54*(trap.depth-trap.follow):-56*(1-fall**2)-3.4*bump;
  const pose=Math.round(Math.min(1,lid)*8);
  for(const fallbackBox of fallbackBoxes){
   fallbackBox.style.opacity=timePlan.descent?'1':String(phaseProgress(fall,0,.26));
   fallbackBox.style.transform=`perspective(650px) translateY(${height}vh) rotateX(${11+3*bump}deg) rotateZ(${timePlan.descent?2.3*bump:12*(1-fall)+2.3*bump}deg) scaleY(${1-.055*impact-.024*secondImpact})`;
   fallbackBox.style.backgroundPosition=(pose%3)*50+'% '+Math.floor(pose/3)*50+'%';
  }
  if(trapdoor){
   trapdoor.style.setProperty('--hatch-angle',trap.opening*93+'deg');
   trapdoor.style.transform=`perspective(420px) translateY(${trap.follow*69}vh) rotateX(49deg)`;
   trapdoor.style.opacity=String(1-trap.follow);
  }
  fallbackGlow.style.opacity=String(.44+.44*lid+.10*impact);
  fallbackGlow.style.transform=`translateY(${22-15*lid}%) scale(${1+.58*lid},${.54+.26*lid})`;
  fallbackKey.style.opacity=String(opacity);
  if(!opacity)return;
  const distance=1-flight;
  fallbackKey.style.setProperty('--chest-key-charge',String(color));
  fallbackKey.style.transform=`translate3d(${145*distance+12*(1-seat)-20*arc+61*withdraw}%,${-225*distance-140*arc-71*withdraw}%,${38*(1-seat)+37*withdraw}px) rotateZ(${-21*distance+18*arc-11*withdraw}deg) rotateY(${-53*flight+30*withdraw}deg) rotateX(${-76*turn+22*withdraw}deg)`;
 }
 const soundStages=new Set(['landing','latch','open']);
 const beats=[
  [timePlan.descent,'drop',()=>{if(timePlan.descent&&!submitting)playCue('tear',.38)}],
  [timePlan.landing,'landing',()=>playEffect('land')],
  [timePlan.keyStart,'key',()=>{if(!timePlan.descent)playRarity()}],
  [timePlan.latch,'latch',()=>playEffect('latch')],
  [timePlan.turnStart,'turn'],
  [timePlan.openStart,'open',()=>playEffect('open')],
  [timePlan.open,null,dealCards]
 ];
 function draw(){
  frame=0;
  if(closed||start===undefined||document.hidden)return;
  const end=timePlan.open+.77;
  const elapsed=(performance.now()-start)/1000;
  let time=Math.min(end,elapsed);
  // A slow frame still needs to show contact before the bounce or the lid's first movement.
  for(let i=nextBeat;i<beats.length&&beats[i][0]<=time;i++){
   const [at,stage]=beats[i];
   if(!soundStages.has(stage))continue;
   if(time-at>1/30){start+=(elapsed-at)*1000;time=at;}
   break;
  }
  lastDrawTime=time;
  if(world&&!interrupted){
   try{if(world.draw(time*1000,timePlan,dialog.dataset.phase))showWorld();}
   catch{disposeWorld();showFallback('software');}
  }
  if(!world||interrupted||dialog.hasAttribute('data-fallback'))drawFallback(time);
  // Run each cue after drawing its beat, so impact and lid sounds use the rendered timeline.
  while(nextBeat<beats.length&&time>=beats[nextBeat][0]){
   const [,stage,action]=beats[nextBeat++];
   if(stage)dialog.dataset.stage=stage;
   action?.();
  }
  if(time<end)frame=requestAnimationFrame(draw);
 }
 function visibilityChanged(){
  if(start===undefined)return;
  if(document.hidden){
   pausedAt=performance.now();cancelAnimationFrame(frame);frame=0;
  }else if(pausedAt!==undefined){
   start+=performance.now()-pausedAt;pausedAt=undefined;
   if(!frame)frame=requestAnimationFrame(draw);
  }
 }
 skipButton.onclick=()=>{if(!blockSkip)submit(onSkip)};
 next.onclick=()=>submit(advance);
 if(openAll)openAll.onclick=()=>{if(!openAll.disabled)submit(onOpenAll)};
 previousPage.onclick=()=>navigate(-1);
 nextPage.onclick=()=>navigate(1);
 async function charge(slot,tier){
  activeCharge=chargeCardBack(slot,tier,still);
  if(activeCharge){await activeCharge.finished.catch(()=>{});activeCharge=null;}
  return !closed;
 }
 flipAll.onclick=async()=>{
  if(flipping||submitting||dialog.dataset.phase!=='cards')return;
  flipping=true;status();
  // In a bulk opening give the visible hand one buildup, even with many pages.
  let best,source;
  for(const slot of slots){
   const i=Number(slot.querySelector('[data-chest-card]').dataset.chestCard),tier=shouldPlayCutscene?.(i);
   if(!flipped.has(i)&&tier?.buildup&&(!best||tier.n>best.n)){best=tier;source=slot}
  }
  if(!await charge(source,best))return;
  flipping=false;
  const revealed=[];
  for(const i of cards.keys()){
   if(flipped.has(i))continue;
   flipped.add(i);knownLevels.add(cards[i].id);revealed.push(i);
  }
  if(!revealed.length)return;
  for(const slot of slots){
   const index=Number(slot.querySelector('[data-chest-card]').dataset.chestCard);
   if(flipped.has(index)&&!slot.hasAttribute('data-flipped'))revealFront(slot);
  }
  if(onFlipAll)onFlipAll(revealed);else playCue('sweep',.64);
  status();
  live.textContent=flipped.size+' / '+cards.length+' cards revealed.';
  (buttons.find(button=>!button.disabled)||[next,previousPage,nextPage].find(button=>!button.disabled))?.focus({preventScroll:true});
 };
 mute.onclick=()=>{
  if(toggleSound)toggleSound();else sound.toggle();
  if(!sound.enabled)sound.stopChestAudio?.();
  else{
   sound.prepareChestEffects?.(rarity);
   sound.prepareChestRarity?.(rarity);
   if(rarityStarted!==undefined&&dialog.dataset.stage!=='open')sound.playChestRarity?.(rarity,(performance.now()-rarityStarted)/1000);
  }
  setMute();
 };
 canvas.addEventListener('webglcontextlost',lostContext);
 canvas.addEventListener('webglcontextrestored',restoredContext);
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.addEventListener('close',close);
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('[data-chest-card]');
  if(button){flipOne(button);return}
  if(dialog.hasAttribute('data-complete')&&!event.target.closest('button, a, nav'))submit(advance);
 });
 window.addEventListener('pagehide',close);
 function turnFront(card,animate){
  const flip=animate&&!still&&!card.hasAttribute('data-flipped');
  card.dataset.flipped='';
  const front=card.querySelector('.chest-card-front');
  if(flip&&front.animate&&touchCardSurfaces())flipTouchCard(card.querySelector('.chest-card-back'),front);
  return front;
 }
 function revealFront(card,animateFinish=true){
  const front=turnFront(card,animateFinish);
  front.inert=false;front.removeAttribute('aria-hidden');
  if(animateFinish)front.querySelector('.level-card')?.setAttribute('data-foil-revealed','');
 }
 async function flipOne(button){
  const i=Number(button.dataset.chestCard);
  if(closed||dialog.dataset.phase!=='cards'||flipping||submitting||flipped.has(i))return;
  const card=button.closest('.chest-card'),item=cards[i],tier=shouldPlayCutscene?.(i);
  const cinematic=protectedChestRarity(item.rarity?.id)||Boolean(tier&&!tier.buildup);
  flipping=true;status();playCue('sweep',.64);
  if(tier?.buildup&&!cinematic&&!await charge(card,tier))return;
  if(cinematic&&!still)card.dataset.charging='';
  else if(!cinematic)turnFront(card,true);
  schedule(async()=>{
   if(closed)return;
   try{await onCard?.(i,card,cinematic)}
   finally{
    if(!closed){
     if(cinematic)card.dataset.cinematicSeen='';
     delete card.dataset.charging;
     flipped.add(i);knownLevels.add(item.id);revealFront(card,!cinematic);
     for(const candidate of buttons){
      const index=Number(candidate.dataset.chestCard),copy=cards[index];
      if(copy.id===item.id&&!flipped.has(index)&&candidate.querySelector('[data-mystery]')){
       candidate.innerHTML=cardBackMark(copy,copy.rarity);
      }
     }
     flipping=false;status();
     live.textContent=item.title+(item.rarity?.label?' · '+item.rarity.label:'');
     if(!dialog.contains(document.activeElement)||document.activeElement===button||document.activeElement===dialog){
      (buttons.find(btn=>!btn.disabled)||next).focus({preventScroll:true});
     }
    }
   }
  },still?0:cinematic?430:285);
 }
 document.body.append(dialog);dialog.showModal();mute.focus({preventScroll:true});
 setMute();sound.unlock?.();sound.prepareChestEffects?.(rarity);
 renderPage();
 observeArt?.(dialog);
 if(still){
  dialog.dataset.still='true';dialog.dataset.fallback='';dialog.dataset.stage='open';makeAvailable();
  sound.playChestEffect?.('open',rarity,{allowLoading:true});
  return {close,done};
 }
 sound.prepareChestRarity?.(rarity);
 document.addEventListener('visibilitychange',visibilityChanged);
 function attachWorld(module){
  if(!module)return;
  try{
   world=module.createChestRevealWorld(canvas,tier,rarity,bulkCount);
   if(world){
    resize=new ResizeObserver(wake);
    resize.observe(canvas);
   }
  }catch{disposeWorld();}
 }
 function startScene(module,pending=false){
  if(closed)return;
  if(start!==undefined){
   if(!world&&dialog.dataset.phase==='cinematic'){attachWorld(module);if(!world)showFallback('software');else wake();}
   return;
  }
  dialog.dataset.stage=timePlan.descent?'descent':'drop';
  attachWorld(module);
  start=performance.now();
  if(!world){drawFallback(0);showFallback(pending?'loading':'software');}
  if(document.hidden)pausedAt=start;
  else wake();
  if(timePlan.descent)playRarity();
 }
 // Start on schedule while shaders load. A later GPU frame joins the same opening timeline.
 schedule(()=>startScene(null,true),sceneLoadLimit);
 prepareChestReveal(tier)?.then(startScene);
 return {close,done};
}
