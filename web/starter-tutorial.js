import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {tutorialEligible} from './tutorial-rules.js';
import {createTutorialPointer} from './tutorial-pointer.js';

const shown=(selector,within=document)=>selector&&[...within.querySelectorAll(selector)].find(element=>element.getClientRects().length>0);
const gacha='.tab[data-tab="gacha"]',battleTab='.tab[data-tab="battle"]';
const enemy='#battleRoom [data-team="enemies"] button[data-unit]:enabled';
const tour=[
 ['Level 1','You reached Level 1! Find your XP bar here after battles and chest openings. Next, look up your Insane card.','#playerProgress'],
 ['My Cards','See your collection, search by level name and open a card to inspect its moves.','[data-gacha-tab="collection"]','gacha/collection','#cardSearch'],
 ['History','Each entry keeps the cards from a draw together. You can come back here to check a pull.','[data-gacha-tab="history"]','gacha/history','.history-switch'],
 ['Card Index','Find the levels you still need and claim gems for discoveries.','[data-gacha-tab="index"]','gacha/index','[data-gacha-tab="index"]'],
 ['Progression','Check the unlocks ahead. Reach Level 8 to play in the Arena and equip new cubes.','#progressionTab','progression','.progression-player'],
 ['Menu','Find the level lists and player rankings here. You can return to this menu from any tab.','#mainMenuTab','menu','#mainMenuTab'],
 ['Your profile','Your rank, badges and favorite cards appear on your profile. Open it to see what other players see.','#openPlayerProfile','playerProfile','.player-profile-heading'],
 ['Settings','Adjust music, messages and profile visibility here. You can change these anytime.','#openPlayerSettings','playerSettings','.audio-mix']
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
 let wallet=initial,enabled=false,frame=0,seenBattle,focusTarget,pending=false,lastKey='',stepAction;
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
   requestRender(true);return false;
  }
  route=next;return true;
 }
 function specification(open){
  const state=wallet.tutorial,battle=wallet.battle,phase=state?.phase;
  if(!phase)return {part:'Your first quest',title:'Welcome to GD Kingdom',hero:true,
   text:'Open ten chests, build a squad and take on your first Campaign rivals. You’ll get 10 Demon Keys to start.',
   action:'Start tutorial',run:async()=>{await send('tutorial.start');reward=true;}};
  if(reward)return {part:'Starter reward',title:'+10 Demon Keys',hero:true,gift:true,
   text:'The keys are in your wallet. Each one opens a Standard chest with five cards.',
   action:'Got it',run:()=>{reward=false}};
  // The real chest controls handle manual opening, Open all and Flip all.
  if(open?.matches('#packReveal,.chest-reveal'))return null;
  if((phase==='pull'||phase==='squad')&&location.hash==='#gacha/results'){
   return {part:'Starter draws  '+state.draws+' / 10',title:'Your new cards',
    text:phase==='pull'?'Your cards are saved. Continue to the banner when you’re ready for your next draw.':'Check your cards, then continue to the main tabs. You’ll pick a squad for your first battle.',
    focus:'#arcBody a.primary[href="#gacha"]',task:'Tap Continue',allow:'[data-result-next],[data-result-prev],.result-card-grid'};
  }
  if(phase==='pull'){
   const remaining=10-state.draws;
   const step={part:'Starter draws  '+state.draws+' / 10',title:'Demon Banners'};
   if(!shown('.demon-gacha')){
    const sub=shown('[data-gacha-tab="banners"]');
    return {...step,focus:sub?'[data-gacha-tab="banners"]':gacha,task:sub?'Choose Demon Banners':'Tap Gacha',
     text:sub?'Go back to the Standard banner to use your remaining keys.':'The key icon opens Gacha. This is where you spend Demon Keys to collect level cards.'};
   }
   if(!shown('.demon-gacha[data-demon-banner="standard"]'))return {...step,focus:'[data-select-banner="standard"]',task:'Choose Standard',text:'This banner costs one key per chest.'};
   return {...step,title:'Open at your pace',focus:'[data-banner-quantity="'+remaining+'"]:enabled',allow:'[data-banner-quantity]:enabled',
    task:remaining===1?'Open your last starter chest':'Open 1 or open '+remaining,
    text:(state.draws?'You have '+remaining+' draws left. ':'One Insane card is waiting in your first chest. ')+'Flip cards one by one or use Flip All. You can open the chests together too.'};
  }
  if((phase==='battle'||phase==='squad')&&open?.classList.contains('squad-editor')){
   const picked=open.querySelectorAll('[data-remove]').length;
   return {part:'Squad  '+picked+' / 4',title:picked?'Set the order':'Pick your fighters',dialog:open,
    focus:picked?'[data-squad-save]:enabled':'[data-pvp-pick]:enabled',
    task:picked?'Add more or save your squad':'Choose a card',
    text:picked?'Your cards act from left to right. Bring up to four so another fighter can take over if one falls.':'Look for the Insane card you just pulled. Check HP for survival and ATK for damage.'};
  }
  const finish='#battleRoom .outcome-actions button[data-finish]:enabled';
  if((phase==='tour'||phase==='battle')&&open?.id==='levelUp')return {part:'Victory',title:'Level up!',text:'Check your rewards before you go back to the campaign.',dialog:open,focus:'[data-continue-level]:enabled',task:'Continue'};
  if(open?.matches('.battle-orders,.signature-library')){
   const finished=battle?.status!=='active';
   return {part:'Battle notes',title:finished?'Check the result':'Read the turn',dialog:open,
    text:finished?'See the final turns here. Close the log to find Return to Campaign.':'Check who dealt damage. Try Tactics to preview your next move.',
    focus:'[data-close-orders]:enabled',task:'Close with the red X'};
  }
  if((phase==='battle'||phase==='tour')&&shown(finish)&&battle?.status!=='active'){
   const lost=battle?.status==='lost';
   return {part:'Campaign',title:lost?'Regroup':'Stage cleared!',focus:finish,allow:'#battleRoom [data-orders]',task:'Tap Return to Campaign',
    text:lost?'Review the battle log, then return to swap cards or retry Stage 1.':'Your stars and rewards are saved. Return to the map to see your progress and finish the tour.'};
  }
  if(phase==='squad'||phase==='battle'&&battle?.status!=='active'){
   const step={part:'Campaign',title:'Build your squad'};
   const edit='#battleRoom .battle-entry-actions [data-edit]:enabled',start='#battleRoom [data-start]:enabled';
   if(!shown('#battleRoom'))return {...step,focus:battleTab,task:'Tap Battle Mode',text:'Your cards are ready. Battle Mode opens the Campaign map, where each stage has its own star goals.'};
   if(phase==='battle'&&shown(start))return {...step,title:'Stage 1',text:'Read the three goals. A quick win with your whole squad standing earns all three stars.',task:'Tap Enter Stage',focus:start,allow:'#battleRoom [data-edit]'};
   return {...step,focus:shown(edit)?edit:'#battleRoom [data-edit]:enabled',allow:'#battleRoom [data-edit]',
    text:'Pick the cards that will fight in Stage 1. A team of four gives you more chances to survive.',task:'Tap Edit Squad'};
  }
  if(phase==='battle'){
   const step={part:'Stage 1',allow:enemy};
   if(!battle.seq&&!targetPicked)return {...step,focus:enemy,task:'Tap any standing rival',title:'Choose a target',text:'Your squad is on the bottom. Pick a rival above it. The Up Next marker shows who plans to attack.'};
   if(!battle.seq)return {...step,focus:'#battleRoom [data-move="strike"]:enabled',task:'Tap Attack',title:'Build charge',text:'A basic hit adds one charge. Save it for a Signature or spend it to stop an enemy cast.'};
   if(!logOpened)return {...step,title:'See what happened',focus:'#battleRoom [data-orders]:enabled',task:'Open Tactics & Log',text:'Read both sides of the turn. If you knock out the attacker, another rival can step in with a basic hit.'};
   return {...step,turnTip:true,title:'Take the lead',focus:'#battleRoom .live-intent',task:'Choose your moves',allow:enemy+',#battleRoom [data-move],#battleRoom [data-orders],#battleRoom [data-move-library]',
    text:'Protect Ally softens a hit. Break Cast stops a charged attack. Watch Enemy Intent and defeat all four rivals.'};
  }
  if(phase!=='tour')return null;
  const step=state.step,data=tour[step];
  if(!data)return null;
  const [title,text,control,page,focus]=data,part='Kingdom tour  '+(step+1)+' / '+tour.length;
  const dialog=step>=6&&document.getElementById(page)?.open?document.getElementById(page):null;
  if(step>=1&&step<=3&&!shown(control)){
   return {part,title,text:'Your cards, past pulls and Card Index are all under Gacha.',focus:gacha,task:'Tap Gacha'};
  }
  if(step>0&&(step>=6?!dialog:location.hash!=='#'+page))return {part,title,text,focus:control,task:'Open '+title};
  return {part,title,text,dialog,focus,allow:step===1?'.collection-binder':null,
   action:['Find my cards','Find my history','Find the index','Check unlocks','Find the menu','Find my profile','Find settings','Finish tutorial'][step],
   run:async()=>{await send('tutorial.next',{step});if(dialog?.open)dialog.close();}};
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
  stepAction=state.run;
  const key=[state.part,state.title,state.text,state.task,state.focus,state.action,pending,minimized].join('|');
  const changed=key!==lastKey;
  if(changed){
   lastKey=key;
   const folded=minimized&&!state.hero;
   const focused=document.activeElement?.dataset?.tutorialControl;
   panel.innerHTML='<header><span>'+ico('largeInfo')+gdText(state.part)+'</span>'+
    (!permitted?'<button type="button" class="iconbtn" data-tutorial-control="settings" aria-label="Settings">'+ico('accountSettings')+'</button>':'')+
    (state.hero?'':'<button type="button" class="outline tutorial-collapse" data-tutorial-control="fold" aria-expanded="'+!folded+'">'+gdText(folded?'Show':'Hide')+'</button>')+'</header>'+
    (folded?'':(state.gift?'<div class="tutorial-prize">'+ico('demonKey')+'</div>':'')+
     '<h2 id="tutorial-coach-title" aria-live="polite">'+gdText(state.title,state.gift?'gold':'white')+'</h2><p>'+state.text+'</p>'+
     (state.task?'<div class="tutorial-step-action">'+gdText(state.task,'gold')+'</div>':'')+
     (state.action?'<div class="tutorial-actions"><button type="button" class="primary" data-tutorial-control="next" '+(pending?'disabled':'')+'>'+gdText(state.action)+'</button></div>':''));
   if(focused)panel.querySelector('[data-tutorial-control="'+focused+'"]:enabled')?.focus({preventScroll:true});
  }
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
 panel.addEventListener('click',async event=>{
  const control=event.target.closest('[data-tutorial-control]')?.dataset.tutorialControl;
  if(!control||pending)return;
  if(control==='fold'){minimized=!minimized;requestRender(!minimized);return;}
  if(control==='settings'){document.getElementById('openPlayerSettings').click();return;}
  pending=true;requestRender();
  try{await stepAction?.()}
  catch(err){announce(err.message)}
  finally{pending=false;requestRender(true)}
 });
 // Leave real modal controls and audio available. A wrong tap just points
 // back to the current objective, without covering or darkening the game.
 window.addEventListener('click',event=>{
  if(!enabled||!active())return;
  const el=event.target;
  if(panel.contains(el)||el.closest('dialog[open],.sandbox-banner,#openPlayerSettings,#gameMusic,#gameSound,[data-bsound]'))return;
  const state=specification(currentDialog());
  if(!pending&&state&&((state.focus&&el.closest(state.focus))||(state.allow&&el.closest(state.allow)))){
   if(el.closest(enemy))targetPicked=true;
   if(el.closest('#battleRoom [data-orders]'))logOpened=true;
   requestRender();return;
  }
  if(!el.closest('button,a,input,select,textarea,[role="button"],[tabindex]'))return;
  event.preventDefault();event.stopImmediatePropagation();minimized=false;requestRender(true);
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
