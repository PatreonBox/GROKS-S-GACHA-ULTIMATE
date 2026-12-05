import {compactStat} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {rewardParticles} from './reward-panel.js';
const combineAt=1000;
const mergeDuration=1430;
let activeShow=null;

export const formatMergeGems=amount=>amount>0?'+'+compactStat(amount)+' '+(amount===1?'gem':'gems'):'No gems earned';

// The shop supplies already escaped card markup. Here the cards are display pieces
// so keyboard focus and clicks stay with the merge controls.
function cardPrint(markup){
 return markup.trim()
  .replace(/^<button\b/, '<article')
  .replace(/\sdata-card="[^"]*"/, '')
  .replace(/<\/button>$/, '</article>')
  .replace('loading="lazy"', 'loading="eager"');
}

export function fusionPairHTML(leftHTML,rightHTML){
 return '<div class="fusion-pair-stage" aria-label="Duplicate cards to merge">'+
  '<div class="fusion-pair-print fusion-pair-left">'+cardPrint(leftHTML)+'</div>'+
  '<span class="fusion-pair-joint" aria-hidden="true">+</span>'+
  '<div class="fusion-pair-print fusion-pair-right">'+cardPrint(rightHTML)+'</div></div>';
}

function watchCovers(stage){
 for(const img of stage.querySelectorAll('.scene-shot')){
  function ready(){if(img.naturalWidth)img.classList.add('ready')}
  function failed(){
   const url=img.getAttribute('src')||'';
   if(url.startsWith('/api/')&&/^\d+$/.test(img.dataset.id)){
    img.src='https://levelthumbs.prevter.me/thumbnail/'+img.dataset.id+'/small';
   }else img.hidden=true;
  }
  img.addEventListener('load',ready);
  img.addEventListener('error',failed);
  if(img.complete){if(img.naturalWidth)ready();else failed()}
 }
}

const glitter=Array.from({length:16},(_,i)=>{
 const angle=i*Math.PI/8+.25,reach=.65+.35*((i*5)%11)/10;
 const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach;
 return '<i style="--spark-x:'+x.toFixed(3)+';--spark-y:'+y.toFixed(3)+';--spark-d:'+(i%4)*24+'ms;--spark-r:'+(i*57)+'deg"></i>';
}).join('');

export function playFusion({leftHTML,rightHTML,resultHTML,resultName,promotionSteps=0,celebrationSteps=promotionSteps,promotions=0,doublePromotions=0,finish='standard',gems,count=1,sound,onReward}){
 activeShow?.close();
 const route=location.href,previousFocus=document.activeElement;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const root=document.createElement('dialog');
 root.className='fusion-show'+(celebrationSteps?' fusion-promoted':'')+(celebrationSteps===2?' fusion-double':'')+(finish==='standard'?'':' fusion-'+finish);
 root.style.setProperty('--fusion-duration',mergeDuration+'ms');
 root.setAttribute('aria-label','Card merge');
 root.innerHTML='<div class="fusion-cabinet gd-reward-box"><div class="fusion-title"><h2 class="gd-table-title">'+gdText('Merging cards')+'</h2></div>'+
  '<div class="fusion-theatre" aria-hidden="true"><div class="fusion-floor"></div>'+
  '<div class="fusion-port"><i></i><i></i><i></i></div><div class="fusion-seam"></div>'+
  '<div class="fusion-feed fusion-feed-left">'+cardPrint(leftHTML)+'</div>'+
  '<div class="fusion-feed fusion-feed-right">'+cardPrint(rightHTML)+'</div>'+
  '<div class="fusion-impact"></div><div class="fusion-ring"></div><div class="fusion-shards">'+glitter+'</div>'+rewardParticles+
  '<div class="fusion-prize">'+cardPrint(resultHTML)+'</div></div>'+
  '<div class="fusion-footer"><div class="fusion-receipt" aria-live="polite" aria-atomic="true"><strong class="fusion-result-name"></strong>'+
  '<span class="fusion-gem-receipt"><img src="/assets/packs/gem.png" alt=""><b></b></span><span class="fusion-promotion-receipt"></span></div>'+
  '<button class="outline fusion-next" type="button">'+gdText('Skip')+'</button></div></div>';
 const title=root.querySelector('h2'),action=root.querySelector('.fusion-next');
 const label=root.querySelector('.fusion-result-name'),reward=root.querySelector('.fusion-gem-receipt');
 const promotionReceipt=root.querySelector('.fusion-promotion-receipt');
 reward.querySelector('b').textContent=formatMergeGems(gems);
 const timers=new Set();
 let closed=false,revealed=false,resolve;
 const done=new Promise(r=>{resolve=r});
 function delay(callback,ms){
  const timer=setTimeout(()=>{timers.delete(timer);callback()},ms);timers.add(timer);
 }
 function cancelTimers(){for(const timer of timers)clearTimeout(timer);timers.clear()}
 function reveal(skip=false){
  if(closed||revealed)return;
  if(!root.isConnected||location.href!==route){close();return}
  revealed=true;cancelTimers();
  root.classList.toggle('fusion-skipped',skip||reduce);
  root.classList.add('fusion-revealed');
  title.innerHTML=gdText(count>1?compactStat(count)+' pairs merged':promotionSteps===2?'Two-tier promotion':promotionSteps?'Difficulty promoted':finish==='antimatter'?'Antimatter fusion':finish==='holo'?'Holo fusion':'Merge complete');
  if(count>1&&promotions){
   promotionReceipt.textContent=compactStat(promotions)+(promotions===1?' promotion':' promotions')+
    (doublePromotions?' · '+compactStat(doublePromotions)+' by two tiers':'');
  }
  label.textContent=count>1?'Best result · '+resultName:resultName;
  action.innerHTML=gdText(gems>0?'Claim':'Continue');action.className='primary fusion-next';
  sound?.playMergeEffect?.(celebrationSteps?'wow':'success',()=>!closed&&location.href===route);
 }
 function collect(){
  if(!revealed||closed)return;
  try{onReward?.(reward)}finally{close()}
 }
 function close(){
  if(closed)return;closed=true;cancelTimers();
  window.removeEventListener('hashchange',close);window.removeEventListener('pagehide',close);
  if(root.open)root.close();
  root.remove();if(activeShow?.close===close)activeShow=null;
  if(previousFocus?.isConnected&&location.href===route)previousFocus.focus({preventScroll:true});
  resolve();
 }
 root.addEventListener('cancel',event=>{event.preventDefault();reveal(true);collect()});
 root.addEventListener('close',close,{once:true});
 action.onclick=()=>{if(revealed)collect();else reveal(true)};
 window.addEventListener('hashchange',close);window.addEventListener('pagehide',close);
 document.body.append(root);root.showModal();watchCovers(root);action.focus({preventScroll:true});
 activeShow={done,close};
 sound?.prepareMergeAudio?.();
 if(reduce)delay(()=>reveal(true),0);
 else{
  const stillMerging=()=>!closed&&!revealed&&location.href===route;
  sound?.playMergeEffect?.('take',stillMerging);
  delay(()=>{
   if(!stillMerging())return;
   root.classList.add('fusion-combining');
   sound?.playMergeEffect?.('combine',stillMerging);
  },combineAt);
  delay(()=>reveal(),mergeDuration);
 }
 return activeShow;
}
