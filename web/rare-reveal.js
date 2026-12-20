import {ultraPerformance} from './render-quality.js';
import {ico} from './icons.js';
import {rareLevelTrack} from './rare-level-tracks.js';
import {cardBackMark,cardStockEdges} from './card-print.js';
import {cardRarity} from './card-rarity.js';
import {rareTiers,revealTier} from './rare-reveal-tiers.js';
import {touchCardSurfaces} from './card-flip-light.js';

export {rareTiers,revealTier};

const bedSource=tier=>'/reveal-media/beds/'+tier.effect+'.mp3';
const reducedMotion=()=>(ultraPerformance()||matchMedia('(prefers-reduced-motion: reduce)').matches);
let worldRequest;
function loadWorld(){
 if(!worldRequest)worldRequest=import('/rare-reveal-world.js').catch(()=>{worldRequest=null;return null});
 return worldRequest;
}
export function prepareRareReveal(items,sound,minimum){
 const rare=items.flatMap(item=>{
  const tier=revealTier(item.rollPercent??item.percent,minimum);
  return tier&&!tier.buildup?[{tier,levelId:item.row[0]}]:[];
 });
 if(!rare.length)return;
 if(!reducedMotion())loadWorld();
 if(!sound.enabled)return;
 const tracks=new Set();
 for(const {tier,levelId} of rare){
  tracks.add(bedSource(tier));
  const track=rareLevelTrack(levelId);
  if(track)tracks.add(track.src);
 }
 for(const src of tracks)sound.prepareRevealTrack(src);
}

const motions={
 slit:[[0,74,-164,17,180,3,.72],[0,7,-20,7,164,1,.94],[0,-4,16,-3,-7,-1,1.03]],
 prism:[[-138,30,-180,10,-224,-26,.67],[-16,-3,-25,8,-161,7,.90],[5,0,27,-4,11,-4,1.04]],
 starfall:[[115,-156,-258,-30,193,31,.63],[6,13,-42,16,152,8,.93],[0,-7,32,-8,-12,-3,1.045]],
 eclipse:[[-30,105,-342,44,-178,-11,.61],[-8,5,-33,19,-151,-7,.93],[2,-4,28,-6,9,-1,1.035]],
 singularity:[[-111,-48,-416,-27,242,-45,.59],[-12,-8,-45,-15,151,-9,.90],[0,4,34,8,-13,2,1.06]],
 horizon:[[0,15,-602,38,-208,50,.51],[2,2,-57,8,-147,4,.87],[0,-6,44,-5,12,0,1.065]]
};
function pose([x,y,z,rx,ry,rz,scale]){
 return 'translate3d('+x+'px,'+y+'px,'+z+'px) rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ('+rz+'deg) scale('+scale+')';
}
function turnCard(deck,tier){
 const [entry,ready,landed]=motions[tier.effect];
 const direction=Math.sign(ready[4]),turn=.17*tier.hit+135;
 const showPose=touchCardSurfaces()?([x,y,,,ry,rz,scale])=>
  'translate('+x*.55+'px,'+y*.65+'px) rotate('+rz+'deg) scale('+scale*Math.max(.045,Math.abs(Math.cos(ry*Math.PI/180)))+','+scale+')':pose;
 return deck.animate([
  {transform:showPose(entry),easing:'cubic-bezier(.18,.68,.31,1)'},
  {offset:(tier.hit-turn)/tier.ms,transform:showPose(ready),easing:'cubic-bezier(.52,.03,.79,.52)'},
  {offset:tier.hit/tier.ms,transform:showPose([0,0,9,2,90*direction,0,.98]),easing:'cubic-bezier(.10,.71,.27,1)'},
  {offset:(tier.hit+turn)/tier.ms,transform:showPose(landed),easing:'cubic-bezier(.23,.67,.37,1)'},
  {offset:(tier.hit+turn+475)/tier.ms,transform:'none'},
  {transform:'none'}
 ],{duration:tier.ms,fill:'forwards'});
}

function matchOpeningCard(dialog,source){
 if(!source?.offsetWidth||!source.offsetHeight)return;
 dialog.style.setProperty('--source-card-width',source.offsetWidth+'px');
 dialog.style.setProperty('--source-card-ratio',String(source.offsetWidth/source.offsetHeight));
 dialog.style.setProperty('--source-card-corner',getComputedStyle(source).getPropertyValue('--card-corner')||getComputedStyle(source).borderRadius);
 const back=source.querySelector('.gd-card-back');
 if(!back)return;
 const style=getComputedStyle(back);
 for(const property of ['metal','halo','inner-radius']){
  const value=style.getPropertyValue('--back-'+property);
  if(value)dialog.style.setProperty('--source-back-'+property,value);
 }
}

export function playRareReveal({tier,levelId,difficulty,rank,finish='standard',mystery,cardHTML,source,title,odds,oddsLabel,sound,toggleSound,observeArt,skipAll,onReveal,onShare,protectedReveal=false}){
 const effect=rareTiers.indexOf(tier),reduce=reducedMotion()||!Element.prototype.animate;
 const print={id:levelId,difficulty,rank,finish},rarity=cardRarity(print,rank);
 const track=rareLevelTrack(levelId),src=track?.src,bed=bedSource(tier);
 const dialog=document.createElement('dialog'),prior=document.activeElement;
 dialog.className='rare-reveal';dialog.toggleAttribute('data-protected',protectedReveal);dialog.dataset.effect=tier.effect;
 dialog.setAttribute('aria-label','Rare card reveal');
 dialog.style.setProperty('--rarity',tier.ink);dialog.style.setProperty('--flare',tier.flare);
 matchOpeningCard(dialog,source);
 dialog.innerHTML='<div class="rare-sky" aria-hidden="true"><img alt="" class="rare-hero"></div>'+
  '<div class="rare-environment" aria-hidden="true"></div><canvas aria-hidden="true"></canvas>'+
  '<div class="rare-impact" aria-hidden="true"></div>'+
  '<div class="rare-head" aria-hidden="true"><strong>'+odds+'</strong><small>'+oddsLabel+' · per card</small></div>'+
  '<div class="rare-stage" aria-hidden="true" inert><div class="rare-float"><div class="rare-deck card-stock" data-card-rarity="'+rarity.id+'" data-finish="'+finish+'">'+cardStockEdges+
  '<div class="rare-back gd-card-back">'+cardBackMark(print,rarity,{mystery})+'</div>'+
  '<div class="rare-front"'+(source?.classList.contains('chest-card')?' data-chest-layout':'')+'>'+cardHTML+'</div></div></div></div>'+
  '<p class="rare-live" role="status" aria-live="polite"></p><div class="rare-footer">'+
  (track?'<div class="rare-track-credit">'+(track.href?'<a class="rare-track" target="_blank" rel="noopener noreferrer">'+
   '<span></span>'+ico('external')+'</a><a class="rare-track-license" target="_blank" rel="noopener noreferrer">License</a>':
   '<span class="rare-track"><span></span></span>')+'</div>':'')+
  '<div class="rare-controls">'+
  (skipAll&&!protectedReveal?'<button type="button" class="outline" data-rare-all>Skip opening</button>':'')+
  (onShare?'<button type="button" data-rare-share hidden>Share pull</button>':'')+
  '<button type="button" class="outline" data-rare-mute></button>'+
  '<button type="button" class="primary" data-rare-close'+(protectedReveal&&!reduce?' hidden disabled':'')+'>'+((reduce||protectedReveal)?'Next':'Reveal now')+'</button></div></div>';
 const deck=dialog.querySelector('.rare-deck'),button=dialog.querySelector('[data-rare-close]'),announce=dialog.querySelector('.rare-live');
 const mute=dialog.querySelector('[data-rare-mute]'),credit=dialog.querySelector('.rare-track'),canvas=dialog.querySelector('canvas');
 if(credit){
  credit.querySelector('span').textContent=track.title;
  if(track.href){
   credit.href=track.href;
   const license=dialog.querySelector('.rare-track-license');
   license.href=track.license||track.href;
   license.title='Excerpt of '+track.title;
  }
 }
 const share=dialog.querySelector('[data-rare-share]');
 let linkDialog;
 if(share)share.onclick=()=>{linkDialog=onShare()};
 const art=deck.querySelector('.scene-shot,[data-card-artwork]'),hero=dialog.querySelector('.rare-hero');
 function setBackdrop(){hero.src=art.currentSrc||art.src}
 hero.addEventListener('load',()=>hero.classList.add('ready'),{once:true});
 if(art?.complete&&art.naturalWidth)setBackdrop();
 else art?.addEventListener('load',setBackdrop,{once:true});
 let frame=0,impact=0,shownAt,closed=false,resolve;
 let world,watchSize,animation,musicRequest=0,bedRequest=0,lastFrame=-Infinity,sceneOffset=0;
 const done=new Promise(r=>{resolve=r});
 function pauseWorld(){cancelAnimationFrame(frame);frame=0}
 function resumeWorld(){if(!closed&&!document.hidden&&world&&!frame)frame=requestAnimationFrame(draw)}
 function disposeWorld(){
  pauseWorld();watchSize?.disconnect();
  world?.dispose();world=null;delete dialog.dataset.worldReady;
 }
 function close(){
  if(closed)return;closed=true;musicRequest++;bedRequest++;
  clearTimeout(impact);animation?.cancel();sound.stopScore();sound.stopCardFaces({finishEffects:true});
  canvas.removeEventListener('webglcontextlost',disposeWorld);disposeWorld();
  document.removeEventListener('visibilitychange',visibilityChanged);window.removeEventListener('pagehide',close);
  linkDialog?.close();
  if(dialog.open)dialog.close();
  dialog.remove();
  if(prior?.isConnected)prior.focus({preventScroll:true});
  resolve();
 }
 function visibilityChanged(){
  if(document.hidden){pauseWorld();return}
  resumeWorld();
  if(shownAt!==undefined&&src)playTrack();
  else if(shownAt===undefined)playBed();
 }
 function syncMute(){
  mute.setAttribute('aria-label','Pack audio');
  mute.setAttribute('aria-pressed',String(sound.enabled));
  mute.title=sound.enabled?'Mute pack audio':'Enable pack audio';
  mute.innerHTML=ico(sound.enabled?'volume':'muted');
 }
 function playTrack(){
  const request=++musicRequest;
  if(!src||!sound.enabled)return;
  const tryPlay=()=>{
   if(closed||musicRequest!==request||document.hidden)return;
   const elapsed=Math.max(0,(performance.now()-shownAt)/1000);
   sound.playRevealTrack(src,elapsed,10.5,{loop:true});
  };
  const loading=sound.prepareRevealTrack(src);
  if(loading)loading.then(tryPlay);else tryPlay();
 }
 function playBed({fallback=false}={}){
  const request=++bedRequest;
  if(!sound.enabled)return;
  const tryPlay=()=>{
   if(closed||bedRequest!==request||!sound.enabled||(shownAt!==undefined&&src))return false;
   const elapsed=(performance.now()-start+(reduce?tier.hit:0))/1000;
   return sound.playRevealBed(bed,elapsed,tier.ms/1000-elapsed);
  };
  if(tryPlay())return;
  if(fallback)sound.score(effect,tier.hit,tier.ms);
  sound.prepareRevealTrack(bed)?.then(tryPlay);
 }
 function reveal(){
  if(closed||shownAt!==undefined)return;
  shownAt=performance.now();
  dialog.dataset.revealed='true';button.textContent='Next';announce.textContent=title+' · '+odds;
  deck.querySelector('.level-card')?.setAttribute('data-foil-revealed','');
  if(share)share.hidden=false;
  onReveal?.();
  sound.playCardFace(difficulty);sound.playCardFinish(finish);
  playTrack();
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!protectedReveal)close()});
 dialog.addEventListener('close',close);
 mute.onclick=()=>{
  toggleSound();syncMute();
  bedRequest++;
  if(shownAt!==undefined&&src)playTrack();
  else{
   playBed();
   if(src&&sound.enabled)sound.prepareRevealTrack(src);
  }
 };
 button.onclick=()=>{
  if(button.disabled)return;
  if(shownAt!==undefined){close();return}
  clearTimeout(impact);
  sceneOffset=Math.max(0,tier.hit-(performance.now()-start));
  animation?.finish();
  reveal();
 };
 const all=dialog.querySelector('[data-rare-all]');
 if(all)all.onclick=()=>{all.hidden=true;button.focus({preventScroll:true});skipAll()};
 syncMute();observeArt?.(dialog);
 document.addEventListener('visibilitychange',visibilityChanged);
 window.addEventListener('pagehide',close);
 document.body.append(dialog);dialog.showModal();(button.disabled?mute:button).focus({preventScroll:true});
 sound.prepareCardFaces([difficulty],[finish]);
 if(src&&sound.enabled)sound.prepareRevealTrack(src);
 const start=performance.now();
 if(reduce){
  dialog.dataset.still='true';
  deck.style.transform='none';
  sound.play('results');
  if(!src)playBed();
  reveal();
  return {done,close};
 }
 animation=turnCard(deck,tier);
 const finishTurn=()=>{
  if(closed)return;
  dialog.dataset.hover='';
  if(protectedReveal){reveal();button.hidden=false;button.disabled=false;button.focus({preventScroll:true})}
 };
 animation.finished.then(finishTurn,()=>{deck.style.transform='none';finishTurn();});
 playBed({fallback:true});
 impact=setTimeout(reveal,tier.hit);
 function draw(now){
  frame=0;
  if(closed||document.hidden||!world)return;
  const age=Math.max(0,now-start+sceneOffset);
  if(age>=tier.ms&&now-lastFrame<32){resumeWorld();return}
  lastFrame=now;
  try{
   if(world.draw(age))dialog.dataset.worldReady='true';
  }catch{disposeWorld();return}
  resumeWorld();
 }
 loadWorld().then(module=>{
  if(closed||!module)return;
  try{
   world=module.createRareRevealWorld(canvas,tier);
   if(!world)return;
   canvas.addEventListener('webglcontextlost',disposeWorld,{once:true});
   watchSize=new ResizeObserver(resumeWorld);
   watchSize.observe(canvas);
   resumeWorld();
  }catch{disposeWorld()}
 });
 return {done,close};
}
