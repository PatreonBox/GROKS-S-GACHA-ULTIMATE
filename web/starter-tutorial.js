import {packs} from './pack-engine.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tutorialEligible,tutorialTaps,tutorialTourLength,tourStep} from './tutorial-rules.js';
import {createTutorialPointer} from './tutorial-pointer.js';

const shown=(selector,within=document)=>selector&&[...within.querySelectorAll(selector)].find(element=>element.getClientRects().length>0);
const gacha='.tab[data-tab="gacha"]',battleTab='.tab[data-tab="battle"]';
const enemy='#battleRoom [data-team="enemies"] button[data-unit]:enabled';
const claimAll='button[data-claim="all"]:enabled';
const economy='.tab[data-tab="economy"]';
const common=packs.find(pack=>pack.id==='common');

export function confirmTutorialSkip(){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');
  dialog.className='battle-retreat tutorial-confirm';
  dialog.setAttribute('aria-labelledby','tutorial-skip-title');
  dialog.innerHTML='<h2 id="tutorial-skip-title">'+gdText('Skip the tutorial?')+'</h2>'+
   '<div><button type="button" class="primary" data-keep-tutorial autofocus>'+gdText('Keep learning')+'</button>'+
   '<button type="button" class="outline" data-confirm-skip>'+gdText('Skip tutorial')+'</button></div>';
  document.body.append(dialog);
  dialog.querySelector('[data-keep-tutorial]').onclick=()=>dialog.close('keep');
  dialog.querySelector('[data-confirm-skip]').onclick=()=>dialog.close('skip');
  dialog.addEventListener('close',()=>{resolve(dialog.returnValue==='skip');dialog.remove();},{once:true});
  dialog.showModal();
 });
}

export function createStarterTutorial({wallet:initial,command,applyWallet,announce,sound}){
 const panel=document.createElement('aside'),pointer=createTutorialPointer();
 panel.className='tutorial-coach';panel.setAttribute('aria-labelledby','tutorial-coach-title');panel.hidden=true;
 const shade=document.createElement('div');
 shade.className='tutorial-shade';shade.setAttribute('aria-hidden','true');
 document.body.append(shade,panel);
 let wallet=initial,enabled=false,frame=0,seenBattle,focusTarget,pending=false,lastKey='',currentStep;
 let lastWarning=-Infinity;
 let minimized=false,targetPicked=false,sawCodes=false,seekTarget=false,reward=false;
 const fresh=tutorialEligible(initial);
 let route=fresh?'menu':location.hash.slice(1);
 function active(){
  const phase=wallet?.tutorial?.phase;
  return phase?phase!=='done'&&phase!=='skipped':tutorialEligible(wallet);
 }
 function updateOffer(){document.body.toggleAttribute('data-tutorial-active',active())}
 updateOffer();
 // Block unrelated deep links as well as stray taps. The current page and
 // the actual results of an opening remain valid while a command is saving.
 function blocked(){
  minimized=false;requestRender(true);
  const now=performance.now();
  if(now-lastWarning<550)return;
  lastWarning=now;
  announce('Follow the arrow or tap Skip to play on your own.');
  sound.playGameReady('buildError',{level:.65,recordedOnly:true});
 }
 function acceptRoute(next){
  const state=wallet.tutorial,phase=state?.phase;
  const allowed=new Set([route]);
  if(phase==='pull'||phase==='squad'){
   allowed.add('gacha/results');
   if(route==='gacha/results')allowed.add('gacha');
   if(phase==='pull'&&!reward){allowed.add('gacha');allowed.add('gacha/demon');}
  }
  if(['squad','battle'].includes(phase)){allowed.add('battle');allowed.add('battle/campaign')}
  if(phase==='tour'){
   const step=tourStep(state);
   if([1,2,5].includes(step))allowed.add('gacha');
   if(step===1)allowed.add('gacha/collection');
   if(step===2)allowed.add('gacha/index');
   if(step===3||step===4||step===5){allowed.add('economy');allowed.add('economy/mine')}
   if(step===5){allowed.add('gacha/packs');allowed.add('gacha/common');if(state.packed)allowed.add('gacha/results')}
   if(step===6)allowed.add('gacha/results');
  }
  if(enabled&&active()&&!allowed.has(next)){
   history.replaceState(history.state,'','#'+route);
   blocked();return false;
  }
  route=next;return true;
 }
 function specification(open){
  const state=wallet.tutorial,battle=wallet.battle,phase=state?.phase;
  if(!phase)return {part:'First run',title:'Yo, welcome to GDK!',hero:true,
   text:'10 keys, 10 chests, 50 cards! Let’s clear Stage 1. Skip if you know the drill. You keep the keys!',
   action:'Start tutorial',run:async()=>{
    sound.prepareGame('keys');
    await send('tutorial.start');
    reward=true;sound.keyReward();
   }};
  if(reward)return {part:'Starter reward',title:'+10 Demon Keys',hero:true,gift:true,
   text:'Each key opens a Standard chest. Good luck on the pulls!',
   action:'Got it',run:()=>{reward=false}};
  // The real chest controls handle manual opening, Open all and Flip all.
  if(open?.matches('#packReveal,.chest-reveal'))return null;
  if((phase==='pull'||phase==='squad')&&location.hash==='#gacha/results'){
   return {part:'Starter draws  '+state.draws+' / 10',title:'Your new cards',
    text:phase==='pull'?'Nice! Let’s open the rest.':'GG! Let’s put those cards to work.',
    focus:'#arcBody a.primary[href="#gacha"]',task:'Tap Continue',allow:'[data-result-next],[data-result-prev],.result-card-grid'};
  }
  if(phase==='pull'){
   const remaining=10-state.draws;
   const step={part:'Starter draws  '+state.draws+' / 10',title:'Demon Banners'};
   if(!shown('.demon-gacha')){
    const sub=shown('[data-gacha-tab="banners"]');
    return {...step,focus:sub?'[data-gacha-tab="banners"]':gacha,task:sub?'Choose Demon Banners':'Tap Packs or Gacha',action:'Do it for me',
     text:'That key icon takes you to your chests.'};
   }
   if(!shown('.demon-gacha[data-demon-banner="standard"]'))return {...step,focus:'[data-select-banner="standard"]',task:'Choose Standard',action:'Do it for me',text:'This banner costs one key per chest.'};
   return {...step,title:'Open your chests',focus:'[data-banner-quantity="'+remaining+'"]:enabled',allow:'[data-banner-quantity]:enabled',
    task:remaining===1?'Open your last starter chest':'Tap Open '+remaining+' or open one',
    text:'Flip one card at a time or use Flip All.'};
  }
  if((phase==='battle'||phase==='squad')&&open?.classList.contains('squad-editor')){
   const picked=open.querySelectorAll('[data-remove]').length;
   return {part:'Squad  '+picked+' / 4',title:picked?'Set the order':'Pick your fighters',dialog:open,
    focus:picked?'[data-squad-save]:enabled':'[data-auto]:enabled',
    task:picked?'Tap Save Squad':'Tap Equip Best',
    text:picked?'Slot 1 attacks first. Swap cards if you want!':'Grab your best four in one tap, or pick them yourself.'};
  }
  const finish='#battleRoom .outcome-actions button[data-finish]:enabled';
  if((phase==='tour'||phase==='battle')&&open?.id==='levelUp')return {part:'Victory',title:'Level up!',text:'Collect your rewards.',dialog:open,focus:'[data-continue-level]:enabled',task:'Continue'};
  if(open?.matches('.battle-orders,.signature-library')){
   const finished=battle?.status!=='active';
   return {part:'Battle notes',title:finished?'Check the result':'Read the turn',dialog:open,
    text:finished?'Check the last turn.':'See who dealt damage this turn.',
    focus:'[data-close-orders]:enabled',task:'Close with the red X'};
  }
  if((phase==='battle'||phase==='tour')&&shown(finish)&&battle?.status!=='active'){
   const lost=battle?.status==='lost';
   return {part:'Campaign',title:lost?'Regroup':'Stage cleared!',focus:finish,allow:'#battleRoom [data-orders]',task:'Tap Return to Campaign',
    text:lost?'Swap cards or try again.':'GG! Time to grab your diamonds.'};
  }
  if(phase==='squad'||phase==='battle'&&battle?.status!=='active'){
   const step={part:'Campaign',title:'Build your squad'};
   const edit='#battleRoom .battle-entry-actions [data-edit]:enabled',start='#battleRoom [data-start]:enabled';
   if(!shown('#battleRoom'))return {...step,focus:battleTab,task:'Tap Battle Mode',action:'Do it for me',text:'Start with the Campaign.'};
   if(phase==='battle'&&shown(start))return {...step,title:'Stage 1',text:'Win fast and keep everyone alive.',task:'Tap Enter Stage',focus:start,allow:'#battleRoom [data-edit]'};
   return {...step,focus:shown(edit)?edit:'#battleRoom [data-edit]:enabled',allow:'#battleRoom [data-edit]',
    text:'Let’s bring your best four to Stage 1!',task:'Tap Edit Squad'};
  }
  if(phase==='battle'){
   const step={part:'Stage 1',allow:enemy};
   if(!battle.seq&&!targetPicked)return {...step,focus:enemy,task:'Tap a rival card',title:'Choose a target',text:'Your squad is on the bottom.'};
   if(!battle.seq)return {...step,focus:'#battleRoom [data-move="strike"]:enabled',task:'Tap Attack',title:'Build charge',text:'Each attack gives you 1 charge. Save up for a big hit!'};
   return {...step,turnTip:true,title:'Your turn!',focus:'#battleRoom .live-intent',task:'Choose your moves',allow:enemy+',#battleRoom [data-move],#battleRoom [data-orders],#battleRoom [data-move-library]',
    text:'Charged cast? Tap Disrupt!'};
  }
  if(phase!=='tour')return null;
  const step=tourStep(state),part='Quick tour  '+(step+1)+' / '+tutorialTourLength;
  const next=async page=>{
   await send('tutorial.next',{step:state.step});
   if(page)location.hash=page;
  };
  const go=(title,text,focus,task,page)=>({part,title,text,focus,task,action:'Take me there',run:()=>{location.hash=page}});
  const tab=(id,title,text,page)=>{
   const selector='[data-gacha-tab="'+id+'"]';
   return shown(selector)?go(title,text,selector,'Tap '+title,page):
    go(title,text,gacha,'Tap Packs or Gacha',page);
  };
  if(step===0)return {part,title:'First clear!',text:'GG! Let’s check your pulls and grab some diamonds.',action:'My cards',run:()=>next('gacha/collection')};
  if(step===1){
   if(!shown('.collection-binder'))return tab('collection','My cards','All your pulls live here.','gacha/collection');
   return {part,title:'My cards',text:'Tap any card to check its moves. New levels pay diamonds!',
    focus:'[data-gacha-tab="index"]',advance:'[data-gacha-tab="index"]',allow:'.collection-binder',action:'Card Index',run:()=>next('gacha/index')};
  }
  if(step===2){
   if(!shown('.collection-index'))return tab('index','Card Index','Grab diamonds for each new level.','gacha/index');
   if(shown(claimAll))return {part,title:'Free diamonds!',text:'Each new level pays once. Claim All gets the whole lot.',focus:claimAll,task:'Tap Claim All'};
   return {part,title:'Nice haul!',text:'Now for the coin grind. Your first clear gets you into the Coin Mine!',action:'Unlock the mine',run:()=>next('economy/mine')};
  }
  if(step===3||step===4){
   if(!shown('#mineHit'))return go('Coin Clicker','Find the big coin in Economy.',economy,'Tap Economy','economy/mine');
   if(step===3){
    const taps=state.taps||0;
    if(taps<tutorialTaps||wallet.coins<common.price)return {part,title:'Coin Clicker',text:'Tap the big coin! Buy Auto Cursors later to earn while you’re away.',
     focus:'#mineHit',task:taps<tutorialTaps?'Taps  '+taps+' / '+tutorialTaps:'Get '+common.price+' coins'};
    return {part,title:'GG, you’re mining!',text:'One quick stop before we spend those coins.',action:'Find codes',run:()=>next()};
   }
   if(open?.id==='coinCode'){sawCodes=true;return null}
   if(!sawCodes)return {part,title:'Got a code?',text:'Use Discord codes here. Just open the box and close it if you don’t have one.',focus:'#codeEntry',task:'Tap Enter code',action:'Show me'};
   return {part,title:'Time for a pack!',text:'Back to Gacha, then Packs. This one costs '+common.price+' coins. Keep your keys!',action:'Go to Gacha',run:()=>next('gacha')};
  }
  if(step===5){
   if(state.packed){
    if(!shown('.pull-continue'))return {part,title:'Pack opened!',text:'Your cards are saved. Let’s see what you pulled!',action:'View cards',run:()=>{location.hash='gacha/results'}};
    return {part,title:'New pulls!',text:'Check out your cards. Every new level earns more diamonds in the Index!',focus:'.pull-continue',advance:'.pull-continue',allow:'[data-result-next],[data-result-prev],.result-card-grid',action:'Next',run:()=>next()};
   }
   if(wallet.coins<common.price)return shown('#mineHit')?{part,title:'Almost there!',text:'Tap to earn a few more coins.',focus:'#mineHit',task:'Get '+common.price+' coins'}:go('More coins','Grab enough for one pack.',economy,'Tap Economy','economy/mine');
   if(!shown('#buyPack'))return tab('shop','Packs','Pick a Common pack. It only costs coins.','gacha/common');
   return {part,title:'Common pack',text:'Spend '+common.price+' coins. Swipe the top to tear it open, then flip your cards!',focus:'#buyPack',task:'Buy 1 pack'};
  }
  return {part,title:'GG! You’re set.',text:'Hit 100K power? Try Stage 2 with your best four. Come back to the mine for more packs!',
   action:'Let’s play!',run:()=>next('battle/campaign')};
 }
 function position(target){
  const rect=target?.getBoundingClientRect();
  panel.toggleAttribute('data-tutorial-top',!!rect&&rect.top+rect.height/2>innerHeight*.53);
  const playing=target?.matches('.live-intent');
  panel.toggleAttribute('data-turn-tip',!!playing);
  panel.toggleAttribute('data-tutorial-left',!!playing||!!rect&&rect.left+rect.width/2>innerWidth*.59);
 }
 function currentDialog(){
  return [...document.querySelectorAll('dialog[open]')].filter(d=>d.getClientRects().length).at(-1);
 }
 function paint(){
  frame=0;
  const open=currentDialog();
  if(wallet.battle?.id!==seenBattle){seenBattle=wallet.battle?.id;targetPicked=false;}
  const state=active()&&enabled?specification(open):null;
  const permitted=state?.dialog&&open===state.dialog;
  const playing=Boolean(document.querySelector('#battleRoom .command.is-resolving'));
  const visible=!!state&&(!open||permitted)&&!playing&&(!document.documentElement.dataset.levelUpPending||open?.id==='levelUp');
  if(panel.hidden===visible)panel.hidden=!visible;
  if(!visible){pointer.hide();focusTarget=null;return}
  const parent=permitted?open:document.body;
  // Dock the free-play tip above the board. The enemy and move buttons stay accessible.
  const dock=state.turnTip&&shown('#battleRoom .live-arena');
  if(dock){
   if(panel.parentElement!==dock)dock.prepend(panel);
  }else if(panel.parentElement!==parent)parent.append(panel);
  panel.toggleAttribute('data-tutorial-in-dialog',!!permitted);
  panel.toggleAttribute('data-hero',!!state.hero);
  panel.toggleAttribute('data-gift',!!state.gift);
  currentStep=state;
  const key=[state.part,state.title,state.text,state.task,state.focus,state.action,minimized].join('|');
  const changed=key!==lastKey;
  if(changed){
   lastKey=key;
   panel.scrollTop=0;
   const folded=minimized&&!state.hero;
   const focused=document.activeElement?.dataset?.tutorialControl;
   panel.innerHTML='<header><span>'+ico('largeInfo')+gdText(state.part)+'</span>'+
    '<button type="button" class="outline tutorial-collapse" data-tutorial-control="skip" aria-label="Skip tutorial">'+gdText(state.hero?'Skip tutorial':'Skip')+'</button>'+
    (!permitted?'<button type="button" class="iconbtn" data-tutorial-control="settings" aria-label="Settings">'+ico('accountSettings')+'</button>':'')+
    (state.hero?'':'<button type="button" class="outline tutorial-collapse" data-tutorial-control="fold" aria-expanded="'+!folded+'">'+gdText(folded?'Show':'Hide')+'</button>')+'</header>'+
    (folded?'':(state.gift?'<div class="tutorial-prize" aria-hidden="true">'+ico('demonKey')+
      Array.from({length:10},(_,i)=>'<i style="--ray:'+i*36+'deg"></i>').join('')+'</div>':'')+
     '<h2 id="tutorial-coach-title" aria-live="polite">'+gdText(state.title,state.gift?'gold':'white')+'</h2><p>'+state.text+'</p>'+
     (state.task||state.action?'<div class="tutorial-actions">'+
      (state.task?'<div class="tutorial-step-action">'+gdText(state.task,'gold')+'</div>':'')+
      (state.action?'<button type="button" class="primary" data-tutorial-control="next">'+gdText(state.action)+'</button>':'')+'</div>':''));
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    panel.animate([{opacity:.3,scale:'.92'},{opacity:1,scale:'1.025',offset:.7},{scale:'1'}],{duration:260,easing:'ease-out'});
   if(focused)panel.querySelector('[data-tutorial-control="'+focused+'"]:enabled')?.focus({preventScroll:true});
  }
  const action=panel.querySelector('[data-tutorial-control="next"]');
  if(action&&action.disabled!==pending)action.disabled=pending;
  const target=shown(state.focus,parent);
  pointer.update(target,parent,{scroll:!minimized&&!!target&&(seekTarget||focusTarget!==target&&(!state.turnTip||changed)),arrowVisible:!state.turnTip});
  position(target);
  if(target)seekTarget=false;
  focusTarget=target;
 }
 function requestRender(scroll=false){
  seekTarget||=scroll;
  cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);
 }
 async function send(action,args={}){
  const {wallet:updated}=await command(action,args);applyWallet(updated);return updated;
 }
 async function perform(state){
  if(pending||!state?.action)return;
  pending=true;requestRender();
  let next;
  try{
   if(state.run)await state.run();
   next=state.advance||state.focus;
  }
  catch(err){announce(err.message)}
  finally{pending=false;requestRender(true)}
  // The real control handles routing, opening native dialogs and respecting page locks.
  if(next&&!state.run&&specification(currentDialog())?.focus===next)shown(next)?.click();
 }
 panel.addEventListener('click',async event=>{
  const control=event.target.closest('[data-tutorial-control]')?.dataset.tutorialControl;
  if(!control||pending)return;
  if(control==='skip'){
   pending=true;
   try{
    if(await confirmTutorialSkip()){
     await send('tutorial.skip');
     currentStep?.dialog?.matches('.squad-editor,.battle-orders,.signature-library')&&currentStep.dialog.close();
     announce('Have fun! Find codes in Economy → Coin Mine.');
    }
   }catch(error){announce(error.message)}
   finally{pending=false;requestRender()}
   return;
  }
  if(control==='fold'){minimized=!minimized;requestRender(!minimized);return;}
  if(control==='settings'){document.getElementById('openPlayerSettings').click();return;}
  // An optional claim uses the real reward button and stays on the index.
  if(currentStep?.focus===claimAll)shown(claimAll)?.click();
  else perform(currentStep);
 });
 window.addEventListener('click',event=>{
  if(!enabled||!active())return;
  const el=event.target;
  if(panel.contains(el)||el.closest('dialog[open],.sandbox-banner,#openPlayerSettings,#gameMusic,#gameSound,[data-bsound]'))return;
  const state=specification(currentDialog());
  if(!pending&&state?.advance&&el.closest(state.advance)){
   event.preventDefault();event.stopImmediatePropagation();
   perform(state);return;
  }
  if(!pending&&state&&((state.focus&&el.closest(state.focus))||(state.allow&&el.closest(state.allow)))){
   if(el.closest(enemy))targetPicked=true;
   requestRender();return;
  }
  if(!el.closest('button,a,input,select,textarea,[role="button"],[tabindex]'))return;
  event.preventDefault();event.stopImmediatePropagation();blocked();
 },true);
 const observer=new MutationObserver(entries=>{
  if(document.getElementById('coinCode')?.open)sawCodes=true;
  if(!active()||entries.every(entry=>panel.contains(entry.target)||pointer.owns(entry.target)))return;
  requestRender();
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','disabled']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-level-up-pending']});
 for(const type of ['hashchange','resize','scroll'])window.addEventListener(type,()=>{if(active())requestRender(type==='hashchange');},{passive:true,capture:type==='scroll'});
 return {fresh,acceptRoute,show(){enabled=true;requestRender(true)},update(value){wallet=value;updateOffer();requestRender()}};
}
