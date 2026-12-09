import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tutorialEligible} from './tutorial-rules.js';

const realm='#battle/campaign';
const banner='#gacha/demon';
const beforeWin=9;
const fightLessons=[
 {title:'Choose an enemy',text:'Tap a rival card to aim at it. The green YOUR TURN badge shows which ally attacks. Your squad rotates on its own.',focus:'[data-team="enemies"] button:not(:disabled)'},
 {title:'Attack to build charge',text:'Use Attack for +1 charge. The yellow orbs above Turn Controls show what you can spend. A Signature is stronger and needs charge.',focus:'[data-move="strike"]'},
 {title:'Read enemy intent',text:'The banner tells you who will attack and which ally is in danger. Break Cast spends 1 charge to stop a charged move. Protect Ally heals the threatened card and softens the hit.',focus:'.live-arena .live-intent'},
 {title:'Review the battle log',text:'Open Tactics & Log to see damage, status changes, and move previews. Tap Retreat to see the tutorial rule.',focus:'.live-arena [data-orders]'},
 {title:'Defeat the rival squad',text:'Keep choosing enemies and using your moves until every rival is down. Your first tutorial victory unlocks Player Level 1.',focus:'.live-arena [data-move="strike"]'}
];
const tour=[
 {title:'Player Level 1',text:'You cleared your first battle. Earn player XP from battles and pulls to unlock more sections. Any extra XP you earned is added when you finish the tour.',focus:'#playerProgress',route:realm,selector:'.live-arena [data-arena-result="won"]'},
 {title:'My Cards',text:'Browse, search, and inspect your collection. Open a card to see its stats, fixed moves, and unlock levels.',route:'#gacha/collection',selector:'#binderResults',focus:'#binderTitle'},
 {title:'Pull history',text:'See what you drew, which banner it came from, and the odds at the time of the pull.',route:'#gacha/history',selector:'.history-content',focus:'.history-switch'},
 {title:'Cube shop',text:'Equip different cubes once the shop opens at Player Level 8. The shop spends Mana Orbs from your Kingdom.',route:'#gacha/cubes',focus:'.gacha-tabs a[href="#gacha/cubes"],a[href="#gacha/cubes"]'},
 {title:'Progression',text:'Check the next unlocks on your Player Level track. Arena and PvP open at Level 8. PvP has a practice tutorial when you first visit.',route:'#progression',focus:'#playerProgress'},
 {title:'Leaderboards',text:'Find Geometry Dash levels, check difficulty lists, and see player rankings from the menu.',route:'#leaderboard',selector:'#mainMenuTab',focus:'#mainMenuTab'},
 {title:'Your profile',text:'Open your profile to see your collection, rank, badges, and card showcase.',open:'#openPlayerProfile',dialog:'#playerProfile',focus:'.player-profile-heading'},
 {title:'Settings',text:'Try the sound and music sliders. You can change reveal effects and profile visibility here any time.',open:'#openPlayerSettings',dialog:'#playerSettings',focus:'.audio-mix'}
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
  dialog.addEventListener('close',()=>{
   resolve(dialog.returnValue==='skip');dialog.remove();
  },{once:true});
  dialog.showModal();
 });
}

export function createStarterTutorial({wallet:initial,command,applyWallet,announce}){
 const panel=document.createElement('aside');
 panel.className='tutorial-coach';
 panel.setAttribute('aria-labelledby','tutorial-coach-title');
 panel.hidden=true;
 document.body.append(panel);
 let wallet=initial,enabled=false,frame=0,seenBattle,lesson=0,focusTarget,pending=false,lastKey='',stepAction;
 let minimized=false,targetPicked=false,logOpened=false;

 function active(){
  const phase=wallet?.tutorial?.phase;
  return phase?phase!=='done'&&phase!=='skipped':tutorialEligible(wallet);
 }
 function updateOffer(){
  document.body.toggleAttribute('data-tutorial-active',active());
 }
 updateOffer();

 const shown=selector=>selector&&[...document.querySelectorAll(selector)].find(element=>element.getClientRects().length>0);
 const go=route=>{if(location.hash!==route)location.hash=route;requestRender()};
 function specification(){
  const state=wallet.tutorial,battle=wallet.battle,phase=state?.phase;
  if(!phase)return {index:1,title:'Welcome to GD Kingdom',text:'Start with ten free Demon Keys. Pull cards in Gacha, then build your squad and learn to battle in Campaign.',focus:'[data-tab="gacha"]',action:'Start tutorial',run:async()=>{
   await send('tutorial.start');go(banner);
  }};
  if(phase==='pull')return {index:2,title:'Your first ten pulls',text:'Use Open 10 on the Standard Demon Banner to spend your ten starter keys. Your pull XP is saved for the first campaign win and the rest of the tutorial.',focus:'.demon-gacha[data-demon-banner="standard"] [data-banner-quantity="10"]',
   ...(!shown('.demon-gacha')?{action:'Go to Gacha',run:()=>go(banner)}:{action:'Next',disabled:true})};
  if(phase==='squad')return {index:3,title:'Build your squad',text:'Choose Edit Squad and add up to four cards from your first pulls. Save the squad to bring those cards into Campaign.',focus:'#battleRoom .battle-entry-actions [data-edit]',
   ...(!shown('#battleRoom .squad-station')?{action:'Go to Campaign',run:()=>go(realm)}:{action:'Next',disabled:true})};
  if(phase==='battle'&&(!battle?.tutorial||battle.status!=='active'))return {index:4,title:'Enter your first stage',
   text:battle?.status==='lost'?'Choose Return to Campaign, then enter the stage to try again.': 'Choose Enter Stage in Campaign. You will see who acts first and which enemy you can target.',
   focus:battle?.status==='lost'?'#battleRoom [data-finish]':'#battleRoom [data-start]',
   ...(!shown('#battleRoom [data-start],#battleRoom [data-finish]')?{action:'Go to Campaign',run:()=>go(realm)}:{action:'Next',disabled:true})};
  if(phase==='battle'){
   const data=fightLessons[lesson];
   const waiting=lesson===0&&!targetPicked&&!battle.seq||lesson===1&&!battle.seq||lesson===3&&!logOpened&&battle.seq<3;
   return {index:5+lesson,...data,action:'Next',disabled:waiting||lesson===fightLessons.length-1,
    run:()=>{lesson=Math.min(fightLessons.length-1,lesson+1);minimized=false;requestRender(true)}};
  }
  if(phase!=='tour')return null;
  const step=state.step,data=tour[step];
  if(!data)return null;
  const dialog=data.dialog&&document.querySelector(data.dialog+'[open]');
  const alreadyThere=data.open?!!dialog:
   step===0||(location.hash===data.route&&(!data.selector||shown(data.selector)));
  if(!alreadyThere)return {index:beforeWin+step+1,...data,focus:data.open||data.focus,
   action:data.open?(step===6?'Open profile':'Open settings'):'Open '+data.title,
   run:()=>{if(data.open)document.querySelector(data.open)?.click();else go(data.route)}};
  return {index:beforeWin+step+1,...data,dialog,action:step===tour.length-1?'Finish tutorial':'Next',
   run:async()=>{
    await send('tutorial.next',{step});
    if(dialog?.open)dialog.close();
   }};
 }

 function position(target,inDialog){
  if(inDialog)return;
  const bounds=target?.getBoundingClientRect();
  const high=!!bounds&&bounds.top+bounds.height/2>innerHeight*.55;
  const left=!!bounds&&bounds.left+bounds.width/2>innerWidth*.57;
  panel.toggleAttribute('data-tutorial-top',high);
  panel.toggleAttribute('data-tutorial-left',left);
 }
 function paint(){
  frame=0;
  const open=[...document.querySelectorAll('dialog[open]')].at(-1);
  if(wallet.battle?.id!==seenBattle){
   seenBattle=wallet.battle?.id;lesson=wallet.battle?.seq>0?1:0;
   targetPicked=logOpened=false;
  }
  const state=active()&&enabled?specification():null;
  const permitted=state?.dialog&&open===state.dialog;
  const playing=Boolean(document.querySelector('#battleRoom .command.is-resolving'));
  const visible=!!state&&(!open||permitted)&&!playing&&!document.documentElement.dataset.levelUpPending;
  if(panel.hidden===visible)panel.hidden=!visible;
  const target=visible?shown(state.focus):null;
  if(target!==focusTarget){
   focusTarget?.removeAttribute('data-tutorial-highlight');focusTarget=target;
   focusTarget?.setAttribute('data-tutorial-highlight','');
  }
  if(!visible)return;
  const parent=permitted?open:document.body;
  if(panel.parentElement!==parent)parent.append(panel);
  panel.toggleAttribute('data-tutorial-in-dialog',!!permitted);
  position(target,permitted);
  stepAction=state.run;
  const key=[state.index,state.action,state.disabled,pending,minimized].join('|');
  if(key===lastKey)return;
  lastKey=key;
  const focus=document.activeElement?.dataset?.tutorialControl;
  panel.innerHTML='<header><span>'+ico('largeInfo')+gdText('Step '+state.index+' / '+(beforeWin+tour.length))+'</span>'+
   '<button type="button" class="outline tutorial-collapse" data-tutorial-control="fold" aria-expanded="'+!minimized+'">'+gdText(minimized?'Show':'Minimize')+'</button></header>'+
   '<h2 id="tutorial-coach-title">'+gdText(state.title)+'</h2>'+
   (minimized?'':'<p>'+state.text+'</p><div class="tutorial-actions"><button type="button" class="outline" data-tutorial-control="skip" '+(pending?'disabled':'')+'>'+gdText('Skip')+'</button>'+
    '<button type="button" class="primary" data-tutorial-control="next" '+(pending||state.disabled?'disabled':'')+'>'+gdText(state.action)+'</button></div>');
  if(focus)panel.querySelector('[data-tutorial-control="'+focus+'"]:enabled')?.focus({preventScroll:true});
 }
 function requestRender(scroll=false){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   paint();
   if(scroll&&!panel.hidden&&focusTarget){
    const r=focusTarget.getBoundingClientRect();
    if(r.top<45||r.bottom>innerHeight-52)focusTarget.scrollIntoView({block:'center',behavior:'instant'});
   }
  });
 }
 async function send(action,args={}){
  const {wallet:updated}=await command(action,args);
  applyWallet(updated);
  return updated;
 }
 panel.addEventListener('click',async event=>{
  const control=event.target.closest('[data-tutorial-control]')?.dataset.tutorialControl;
  if(!control||pending)return;
  if(control==='fold'){minimized=!minimized;requestRender();return}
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
  if(!active()||entries.every(entry=>panel.contains(entry.target)))return;
  requestRender();
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-level-up-pending']});
 for(const type of ['hashchange','resize','scroll'])window.addEventListener(type,()=>{if(active())requestRender()},{passive:true,capture:type==='scroll'});
 return {
  show(){enabled=true;requestRender(true)},
  update(value){wallet=value;updateOffer();requestRender()}
 };
}
