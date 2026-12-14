import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tutorialEligible} from './tutorial-rules.js';
import {createTutorialPointer} from './tutorial-pointer.js';

const shown=(selector,within=document)=>selector&&[...within.querySelectorAll(selector)].find(element=>element.getClientRects().length>0);
const gacha='.tab[data-tab="gacha"]',battleTab='.tab[data-tab="battle"]';
const enemy='#battleRoom [data-team="enemies"] button[data-unit]:enabled';
const claimAll='button[data-claim="all"]:enabled';
const tour=[
 ['Level 1','Battles and chests earn XP.'],
 ['My Cards','Tap a card to see its moves.','[data-gacha-tab="collection"]','gacha/collection'],
 ['History','Revisit your past draws here.','[data-gacha-tab="history"]','gacha/history'],
 ['Card Index','Discover new cards to earn gems.','[data-gacha-tab="index"]','gacha/index'],
 ['Progression','Reach Level 8 to unlock the Arena.','#progressionTab','progression'],
 ['Menu','Find level lists and rankings here.','#mainMenuTab','menu'],
 ['Your profile','Show off your rank, badges and cards.','#openPlayerProfile','playerProfile'],
 ['Settings','Change your music and privacy here.','#openPlayerSettings','playerSettings']
];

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
 let minimized=false,targetPicked=false,logOpened=false,seekTarget=false,reward=false;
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
  announce('Finish the tutorial first!');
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
   if(state.step>=1&&state.step<=3)allowed.add('gacha');
   if(state.step>=1&&state.step<=5)allowed.add(tour[state.step][3]);
  }
  if(enabled&&active()&&!allowed.has(next)){
   history.replaceState(history.state,'','#'+route);
   blocked();return false;
  }
  route=next;return true;
 }
 function specification(open){
  const state=wallet.tutorial,battle=wallet.battle,phase=state?.phase;
  if(!phase)return {part:'Your first quest',title:'Welcome to GDKingdom',hero:true,
   text:'Open chests. Build a squad. Win your first battle!',
   action:'Start tutorial',run:async()=>{
    sound.prepareGame('keys');
    await send('tutorial.start');
    reward=true;sound.keyReward();
   }};
  if(reward)return {part:'Starter reward',title:'+10 Demon Keys',hero:true,gift:true,
   text:'1 key opens 1 Standard chest.',
   action:'Got it',run:()=>{reward=false}};
  // The real chest controls handle manual opening, Open all and Flip all.
  if(open?.matches('#packReveal,.chest-reveal'))return null;
  if((phase==='pull'||phase==='squad')&&location.hash==='#gacha/results'){
   return {part:'Starter draws  '+state.draws+' / 10',title:'Your new cards',
    text:phase==='pull'?'Keep opening chests.':'Time to build your squad!',
    focus:'#arcBody a.primary[href="#gacha"]',task:'Tap Continue',allow:'[data-result-next],[data-result-prev],.result-card-grid'};
  }
  if(phase==='pull'){
   const remaining=10-state.draws;
   const step={part:'Starter draws  '+state.draws+' / 10',title:'Demon Banners'};
   if(!shown('.demon-gacha')){
    const sub=shown('[data-gacha-tab="banners"]');
    return {...step,focus:sub?'[data-gacha-tab="banners"]':gacha,task:sub?'Choose Demon Banners':'Tap Gacha',action:'Do it for me',
     text:'Use your keys to collect cards.'};
   }
   if(!shown('.demon-gacha[data-demon-banner="standard"]'))return {...step,focus:'[data-select-banner="standard"]',task:'Choose Standard',action:'Do it for me',text:'This banner costs one key per chest.'};
   return {...step,title:'Open your chests',focus:'[data-banner-quantity="'+remaining+'"]:enabled',allow:'[data-banner-quantity]:enabled',
    task:remaining===1?'Open your last starter chest':'Open 1 or open '+remaining,
    text:'Flip one card at a time or use Flip All.'};
  }
  if((phase==='battle'||phase==='squad')&&open?.classList.contains('squad-editor')){
   const picked=open.querySelectorAll('[data-remove]').length;
   return {part:'Squad  '+picked+' / 4',title:picked?'Set the order':'Pick your fighters',dialog:open,
    focus:picked?'[data-squad-save]:enabled':'[data-pvp-pick]:enabled',
    task:picked?'Add more or save your squad':'Choose a card',
    text:picked?'Pick up to 4. They act left to right.':'Check HP and ATK before choosing.'};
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
    text:lost?'Swap cards or try again.':'Your rewards are saved.'};
  }
  if(phase==='squad'||phase==='battle'&&battle?.status!=='active'){
   const step={part:'Campaign',title:'Build your squad'};
   const edit='#battleRoom .battle-entry-actions [data-edit]:enabled',start='#battleRoom [data-start]:enabled';
   if(!shown('#battleRoom'))return {...step,focus:battleTab,task:'Tap Battle Mode',action:'Do it for me',text:'Start with the Campaign.'};
   if(phase==='battle'&&shown(start))return {...step,title:'Stage 1',text:'Win fast and keep everyone alive.',task:'Tap Enter Stage',focus:start,allow:'#battleRoom [data-edit]'};
   return {...step,focus:shown(edit)?edit:'#battleRoom [data-edit]:enabled',allow:'#battleRoom [data-edit]',
    text:'Pick up to 4 cards for Stage 1.',task:'Tap Edit Squad'};
  }
  if(phase==='battle'){
   const step={part:'Stage 1',allow:enemy};
   if(!battle.seq&&!targetPicked)return {...step,focus:enemy,task:'Tap any standing rival',title:'Choose a target',text:'Your squad is on the bottom.'};
   if(!battle.seq)return {...step,focus:'#battleRoom [data-move="strike"]:enabled',task:'Tap Attack',title:'Build charge',text:'Attack to gain 1 charge.'};
   if(!logOpened)return {...step,title:'See what happened',focus:'#battleRoom [data-orders]:enabled',task:'Open Tactics & Log',text:'Review the last turn.'};
   return {...step,turnTip:true,title:'Take the lead',focus:'#battleRoom .live-intent',task:'Choose your moves',allow:enemy+',#battleRoom [data-move],#battleRoom [data-orders],#battleRoom [data-move-library]',
    text:'Protect Ally reduces damage. Break Cast stops a charged attack.'};
  }
  if(phase!=='tour')return null;
  const step=state.step,data=tour[step];
  if(!data)return null;
  const [title,text,,page]=data,part='Kingdom tour  '+(step+1)+' / '+tour.length;
  const dialog=step>=6&&document.getElementById(page)?.open?document.getElementById(page):null;
  // A resumed step may need to open its page first. Only advance once it is visible.
  const here=step===0||(step>=6?!!dialog:location.hash==='#'+page);
  const destination=here?tour[step+1]:data;
  const advance=async()=>{
   await send('tutorial.next',{step});
   if(dialog?.open)dialog.close();
  };
  if(!destination)return {part,title,text,dialog,action:'Finish tutorial',run:advance};
  const [name,,selector]=destination;
  const viaGacha=selector.startsWith('[data-gacha-tab')&&!shown(selector);
  const next=viaGacha?gacha:selector;
  const canClaim=here&&step===3&&shown(claimAll);
  return {part,title,text,dialog,focus:canClaim?claimAll:dialog?null:next,
   task:canClaim?'Claim All':'Open '+(viaGacha?'Gacha':name),
   allow:here&&step===1?'.collection-binder':null,
   advance:here?next:null,action:'Do it for me',
   run:here?advance:null};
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
  if(wallet.battle?.id!==seenBattle){seenBattle=wallet.battle?.id;targetPicked=logOpened=false;}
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
  if(next&&specification(currentDialog())?.focus===next)shown(next)?.click();
 }
 panel.addEventListener('click',event=>{
  const control=event.target.closest('[data-tutorial-control]')?.dataset.tutorialControl;
  if(!control||pending)return;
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
   if(el.closest('#battleRoom [data-orders]'))logOpened=true;
   requestRender();return;
  }
  if(!el.closest('button,a,input,select,textarea,[role="button"],[tabindex]'))return;
  event.preventDefault();event.stopImmediatePropagation();blocked();
 },true);
 const observer=new MutationObserver(entries=>{
  if(!active()||entries.every(entry=>panel.contains(entry.target)||pointer.owns(entry.target)))return;
  requestRender();
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','disabled']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-level-up-pending']});
 for(const type of ['hashchange','resize','scroll'])window.addEventListener(type,()=>{if(active())requestRender(type==='hashchange');},{passive:true,capture:type==='scroll'});
 return {fresh,acceptRoute,show(){enabled=true;requestRender(true)},update(value){wallet=value;updateOffer();requestRender()}};
}
