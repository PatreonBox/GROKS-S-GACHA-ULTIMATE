import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tutorialEligible} from './tutorial-rules.js';
import {createTutorialPointer} from './tutorial-pointer.js';

const realm='#battle/campaign';
const banner='#gacha/demon';
const routeControls={
 [realm]:['[data-battle-link="campaign"]:not([aria-current])','.tab[data-tab="battle"]:not([aria-current])'],
 [banner]:['[data-select-banner="standard"]:enabled','.tab[data-tab="gacha"]:not([aria-current])'],
 '#gacha/collection':['[data-gacha-tab="collection"]'],
 '#gacha/history':['[data-gacha-tab="history"]'],
 '#economy/cubes':['[data-gacha-tab="cubes"]','.tab[data-tab="economy"]'],
 '#progression':['#progressionTab:not([aria-current])'],
 '#leaderboard':['#mainMenuTab:not([aria-current])']
};
const beforeWin=9;
const fightLessons=[
 {title:'Choose an enemy',text:'Tap a rival card to aim at it. Your squad takes turns in order.',task:'Tap an enemy card',focus:'#battleRoom [data-team="enemies"] button[data-unit]:enabled'},
 {title:'Attack to build charge',text:'Your basic attack adds one yellow charge orb. Save charge to use a Signature.',task:'Tap Attack',focus:'#battleRoom [data-move="strike"]:enabled'},
 {title:'Read enemy intent',text:'Up Next marks the rival preparing to act. The Enemy Intent banner shows who they will hit. Break Cast stops a charged move. Protect Ally covers their target.',task:'Look at Enemy Intent',focus:'#battleRoom .live-intent'},
 {title:'Review the battle log',text:'The log shows hits, shields and other effects from the turn you just played.',task:'Open Tactics & Log',focus:'#battleRoom [data-orders]:enabled'},
 {title:'Defeat the rival squad',text:'Pick a standing enemy and use your moves. Winning this training battle unlocks Player Level 1.',task:'Use your moves to win',focus:'#battleRoom [data-move="strike"]:enabled'}
];
const tour=[
 {title:'Player Level 1',text:'You cleared your first battle. Earn player XP from battles and pulls to unlock new areas.',focus:'#playerProgress',route:realm},
 {title:'My Cards',text:'Open any card to see its stats, moves, and unlock levels. Use search to find a specific level.',route:'#gacha/collection',selector:'#binderResults .card-gallery',focus:'#cardSearch'},
 {title:'Pull history',text:'See what you drew, which banner it came from, and the odds you rolled.',route:'#gacha/history',selector:'.history-content',focus:'.history-switch'},
 {title:'Cube shop',text:'Equip cubes here at Player Level 8. The shop uses Mana Orbs from your Kingdom.',route:'#economy/cubes',focus:'.gacha-tabs a[href="#economy/cubes"],a[href="#economy/cubes"]'},
 {title:'Progression',text:'Look here for your next unlocks. Arena and PvP open at Player Level 8.',route:'#progression',focus:'.progression-player'},
 {title:'Leaderboards',text:'The Menu has the difficulty lists and player rankings.',route:'#leaderboard',selector:'#mainMenuTab',focus:'#mainMenuTab'},
 {title:'Your profile',text:'Your rank, badges, and card showcase are here.',open:'#openPlayerProfile',dialog:'#playerProfile',focus:'.player-profile-heading'},
 {title:'Settings',text:'Adjust sound, music, reveal effects, and profile visibility here.',open:'#openPlayerSettings',dialog:'#playerSettings',focus:'.audio-mix'}
];
const shown=(selector,within=document)=>selector&&[...within.querySelectorAll(selector)].find(element=>element.getClientRects().length>0);
const openingTargets=[
 ['[data-chest-next]:enabled','Continue to the results'],['[data-chest-open-all]:enabled','Open all chests'],
 ['[data-chest-flip-all]:enabled','Flip all your cards'],['[data-chest-card]:enabled','Tap a face-down card'],
 ['[data-tear-all]:enabled','Tear open your packs'],['[data-tear]:enabled','Tap the pack to open it'],
 ['[data-next]:enabled','Continue to the results'],['.pack-card-back:enabled','Tap a face-down card'],
 ['[data-chest-skip]:enabled,[data-skip]:enabled','Skip the animation to see your cards']
];

export function confirmTutorialSkip(){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');
  dialog.className='battle-retreat tutorial-confirm';
  dialog.setAttribute('aria-labelledby','tutorial-skip-title');
  dialog.innerHTML='<h2 id="tutorial-skip-title">'+gdText('Are you sure you want to skip this IMPORTANT tutorial?')+'</h2>'+
   '<div><button type="button" class="primary" data-keep-tutorial autofocus>'+gdText('Keep learning')+'</button>'+
   '<button type="button" class="outline" data-confirm-skip>'+gdText('Skip tutorial')+'</button></div>';
  document.body.append(dialog);
  dialog.querySelector('[data-keep-tutorial]').onclick=()=>dialog.close('keep');
  dialog.querySelector('[data-confirm-skip]').onclick=()=>dialog.close('skip');
  dialog.addEventListener('close',()=>{resolve(dialog.returnValue==='skip');dialog.remove();},{once:true});
  dialog.showModal();
 });
}

export function createStarterTutorial({wallet:initial,command,applyWallet,announce}){
 const panel=document.createElement('aside'),pointer=createTutorialPointer();
 panel.className='tutorial-coach';panel.setAttribute('aria-labelledby','tutorial-coach-title');panel.hidden=true;
 document.body.append(panel);
 let wallet=initial,enabled=false,frame=0,seenBattle,lesson=0,focusTarget,pending=false,lastKey='',stepAction;
 let minimized=false,targetPicked=false,logOpened=false,seekTarget=false;

 function active(){
  const phase=wallet?.tutorial?.phase;
  return phase?phase!=='done'&&phase!=='skipped':tutorialEligible(wallet);
 }
 function updateOffer(){document.body.toggleAttribute('data-tutorial-active',active());}
 updateOffer();
 function go(route){if(location.hash!==route)location.hash=route;requestRender(true);}
 const routeStep=(step,action,route)=>({...step,action,run:()=>go(route),focus:routeControls[route]?.find(selector=>shown(selector))});
 function specification(open){
  const state=wallet.tutorial,battle=wallet.battle,phase=state?.phase;
  if(!phase)return {index:1,title:'Welcome to GD Kingdom',text:'Start the tutorial to get 10 Demon Keys and open your first cards.',action:'Start tutorial',focusAction:true,run:async()=>{
   await send('tutorial.start');go(banner);
  }};
  if((phase==='pull'||phase==='squad')&&open?.matches('#packReveal,.chest-reveal')){
   const [focus,task]=openingTargets.find(([selector])=>shown(selector,open))||[];
   return {index:2,title:'Reveal your first cards',text:'Open your packs and continue to Campaign.',task,focus,dialog:open};
  }
  if(phase==='pull'){
   const step={index:2,title:'Your first ten pulls',text:'Spend your starter keys on 10 cards from the Standard Demon Banner.'};
   if(!shown('.demon-gacha'))return routeStep(step,'Go to Gacha',banner);
   if(!shown('.demon-gacha[data-demon-banner="standard"]'))return {...step,focus:'[data-select-banner="standard"]',task:'Choose Standard'};
   return {...step,focus:'.demon-gacha [data-banner-quantity="10"]:enabled',task:'Tap Open 10'};
  }
  if(phase==='squad'){
   const step={index:3,title:'Build your squad',text:'Bring up to four cards from your first pulls into Campaign.'};
   if(open?.classList.contains('squad-editor')){
    const hasCard=Boolean(shown('[data-remove]',open));
    return {...step,dialog:open,focus:hasCard?'[data-squad-save]:enabled':'[data-pvp-pick]:enabled',
     task:hasCard?'Save your squad':'Tap a card to add it',text:hasCard?'You can add more cards before saving. Your cards take turns in slot order.':'Pick a card from the list to begin.'};
   }
   const focus='#battleRoom .battle-entry-actions [data-edit]:enabled';
   return shown(focus)?{...step,focus,task:'Open Edit Squad'}:routeStep(step,'Go to Campaign',realm);
  }
  if(phase==='battle'&&(!battle?.tutorial||battle.status!=='active')){
   const lost=battle?.status==='lost',focus=lost?'#battleRoom [data-finish]:enabled':'#battleRoom [data-start]:enabled';
   const step={index:4,title:'Enter your first stage',text:lost?'Return to Campaign and retry with your squad.':'Start the first Campaign stage with your new squad.'};
   return shown(focus)?{...step,focus,task:lost?'Return to Campaign':'Tap Enter Stage'}:routeStep(step,'Go to Campaign',realm);
  }
  if(phase==='battle'){
   const data=fightLessons[lesson],index=5+lesson;
   const waiting=lesson===0&&!targetPicked&&!battle.seq||lesson===1&&!battle.seq||lesson===3&&!logOpened&&battle.seq<3;
   if(lesson===3&&open?.classList.contains('battle-orders'))return {index,...data,dialog:open,task:'Read the log, then close it',focus:'[data-close-orders]:enabled'};
   if(waiting||lesson===fightLessons.length-1)return {index,...data};
   return {index,...data,action:'Next',focusAction:lesson!==2,task:lesson===2?data.task:'Continue to the next step',run:()=>{lesson++;requestRender(true)}};
  }
  if(phase!=='tour')return null;
  const step=state.step,data=tour[step];
  if(!data)return null;
  const index=beforeWin+step+1;
  if(step===0&&open?.id==='levelUp')return {index,...data,dialog:open,focus:'[data-continue-level]:enabled',task:'Continue from your level up'};
  const dialog=data.dialog&&document.querySelector(data.dialog+'[open]');
  const atRoute=location.hash===data.route||step===5&&location.hash==='#menu';
  const alreadyThere=data.open?!!dialog:step===0||(atRoute&&(!data.selector||shown(data.selector)));
  if(!alreadyThere){
   if(!data.open)return routeStep({index,...data},'Open '+data.title,data.route);
   return {index,...data,focus:data.open,task:step===6?'Tap your profile icon':'Tap the Settings button',
    action:step===6?'Open profile':'Open settings',run:()=>document.querySelector(data.open)?.click()};
  }
  return {index,...data,dialog,action:step===tour.length-1?'Finish tutorial':'Next',run:async()=>{
   await send('tutorial.next',{step});
   if(dialog?.open)dialog.close();
  }};
 }

 function position(target){
  const rect=target?.getBoundingClientRect();
  panel.toggleAttribute('data-tutorial-top',!!rect&&rect.top+rect.height/2>innerHeight*.53);
  panel.toggleAttribute('data-tutorial-left',!!rect&&rect.left+rect.width/2>innerWidth*.59);
 }
 function paint(){
  frame=0;
  const open=[...document.querySelectorAll('dialog[open]')].at(-1);
  if(wallet.battle?.id!==seenBattle){seenBattle=wallet.battle?.id;lesson=wallet.battle?.seq>0?2:0;targetPicked=logOpened=false;}
  let state=active()&&enabled?specification(open):null;
  if(state&&open?.classList.contains('section-guide'))state={index:state.index,title:'Read the quick guide',text:'Continue when you are ready.',focus:'.guide-primary',dialog:open};
  const permitted=state?.dialog&&open===state.dialog;
  const playing=Boolean(document.querySelector('#battleRoom .command.is-resolving'));
  const visible=!!state&&(!open||permitted)&&!playing&&(!document.documentElement.dataset.levelUpPending||open?.id==='levelUp');
  panel.hidden=!visible;
  if(!visible){pointer.hide();focusTarget=null;return;}
  const parent=permitted?open:document.body;
  if(panel.parentElement!==parent)parent.append(panel);
  panel.toggleAttribute('data-tutorial-in-dialog',!!permitted);
  stepAction=state.run;
  const label=state.action||(state.focus?'Show me':'');
  const key=[state.index,state.title,state.text,state.task,state.focus,label,pending,minimized].join('|');
  if(key!==lastKey){
   lastKey=key;
   const focused=document.activeElement?.dataset?.tutorialControl;
   panel.innerHTML='<header><span>'+ico('largeInfo')+gdText('Step '+state.index+' / '+(beforeWin+tour.length))+'</span>'+
    '<button type="button" class="outline tutorial-collapse" data-tutorial-control="fold" aria-expanded="'+!minimized+'">'+gdText(minimized?'Show':'Minimize')+'</button></header>'+
    (minimized?'':'<h2 id="tutorial-coach-title">'+gdText(state.title)+'</h2><p>'+state.text+'</p>'+
     (state.task?'<div class="tutorial-step-action">'+gdText(state.task,'gold')+'</div>':'')+
     '<div class="tutorial-actions"><button type="button" class="outline" data-tutorial-control="skip" '+(pending?'disabled':'')+'>'+gdText('Skip')+'</button>'+
     (label?'<button type="button" class="primary" data-tutorial-control="'+(state.run?'next':'show')+'" '+(pending?'disabled':'')+'>'+gdText(label)+'</button>':'')+'</div>');
   if(focused)panel.querySelector('[data-tutorial-control="'+focused+'"]:enabled')?.focus({preventScroll:true});
  }
  const actual=shown(state.focus,parent),target=minimized?null:
   state.focusAction||!actual&&state.run?panel.querySelector('[data-tutorial-control="next"]'):actual;
  position(target&&!panel.contains(target)?target:null);
  pointer.update(target,parent,{scroll:!!target&&(seekTarget||focusTarget!==target)});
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
 panel.addEventListener('click',async event=>{
  const control=event.target.closest('[data-tutorial-control]')?.dataset.tutorialControl;
  if(!control||pending)return;
  if(control==='fold'){minimized=!minimized;requestRender(!minimized);return;}
  if(control==='show'){requestRender(true);return;}
  pending=true;requestRender();
  try{
   if(control==='skip'){
    if(await confirmTutorialSkip())await send('tutorial.skip');
   }else await stepAction?.();
  }catch(err){announce(err.message)}
  finally{pending=false;requestRender(true)}
 });
 document.addEventListener('click',event=>{
  if(wallet.tutorial?.phase!=='battle'||!wallet.battle?.tutorial)return;
  const element=event.target;
  if(element.closest?.('#battleRoom button[data-unit^="enemies-"]:enabled'))targetPicked=true;
  if(element.closest?.('#battleRoom [data-orders]'))logOpened=true;
  requestRender();
 },true);
 const observer=new MutationObserver(entries=>{
  if(!active()||entries.every(entry=>panel.contains(entry.target)||pointer.owns(entry.target)))return;
  requestRender();
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','disabled']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-level-up-pending']});
 for(const type of ['hashchange','resize','scroll'])window.addEventListener(type,()=>{if(active())requestRender(type==='hashchange');},{passive:true,capture:type==='scroll'});
 return {show(){enabled=true;requestRender(true)},update(value){wallet=value;updateOffer();requestRender()}};
}
