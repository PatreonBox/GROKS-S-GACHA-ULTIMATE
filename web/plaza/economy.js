import {gameRead} from '../game-client.js';
import {playerProgress} from '../player-progression.js';
const required=15,art='/interface-art/branding/winter-castle.webp';
let installed=false,busy=false,sounds;
async function enter(mode){
 if(busy||document.querySelector('.pz-screen[open]'))return;
 busy=true;
 try{
  const wallet=await gameRead('wallet');
  if(playerProgress(wallet?.playerXp).level<required)return;
  const {plazaGame}=await import('./plaza-entry.js');
  if(!sounds)sounds=(await import('../pack-sound.js')).createPackSound();
  {
   const dialog=plazaGame.open({sound:sounds});
   if(mode)dialog.dataset.launch=mode;
  }
 }catch(e){
  const error=document.createElement('dialog');
  error.className='player-dialog';error.style.cssText='max-width:350px;height:auto;padding:24px;text-align:center;color:white;background:#152d68';
  error.innerHTML='<p>Could not open Kingdom Plaza. Check your sign-in and try again.</p><button class="primary">Close</button>';
  error.querySelector('button').onclick=()=>error.close();error.onclose=()=>error.remove();document.body.append(error);error.showModal();
  console.warn('Plaza unavailable',e);
 }finally{busy=false}
}
// A separate daily bonus. The main quest list can redraw after any claim, tab change or reset.
function watchPlazaQuest(){
 const watching=new WeakSet();
 function attach(box){
  if(!box||watching.has(box)||box.getAttribute('aria-label')!=='Quests')return;
  const body=box.querySelector('.community-content');
  if(!body)return;
  watching.add(box);
  let generation=0;
  async function renderQuest(){
   const id=++generation;
   const list=body.querySelector('.quest-list');
   if(!list||!box.querySelector('[data-tab="daily"][aria-pressed="true"]'))return;
   const live=()=>id===generation&&box.open&&list.isConnected;
   try{
    const wallet=await gameRead('wallet');
    if(!live()||playerProgress(wallet?.playerXp).level<required)return;
    const {studio}=await import('./plaza-store.js');
    const snapshot=await studio({op:'scores'});
    if(!live()||!snapshot.quest)return;
    const card=document.createElement('article');card.className='quest-card';
    card.dataset.plazaDaily='';card.dataset.rank='2';
    list.prepend(card);
    const step=(name,done)=>`<div class="quest-step" data-done="${done}"><div class="quest-goal">
     <span>${name}</span><b>${+done} / 1</b><div><i style="width:${done?100:0}%"></i></div>
    </div></div>`;
    function paint(data){
     const {quest:q,limit,earned}=data,ready=q.visited&&q.played,full=earned>=limit;
     const amount=q.claimed?q.paid:Math.min(q.reward,Math.max(0,limit-earned));
     card.dataset.ready=ready;card.dataset.claimed=q.claimed;
     card.innerHTML=`<div class="quest-face"><img src="${art}" alt="">Bonus</div>
      <div class="quest-heading"><h3>Plaza soundcheck</h3><span class="prize"><span class="club-value">
      <img src="/interface-art/music-note.png" alt="" width="19" height="19">${full&&!q.claimed?'Daily token cap':(q.claimed?'+':'')+amount+' rhythm tokens'}</span></span></div>
      <div class="quest-objectives"><div>${step('Visit Kingdom Plaza',q.visited)}${step('Finish a rhythm run with at least one hit',q.played)}</div>
      <button type="button" class="${ready?'primary':'outline'}" data-plaza-task>${q.claimed?'Claimed':ready?full?'Limit reached':'Claim':'Visit Plaza'}</button></div>`;
     const b=card.querySelector('[data-plaza-task]');b.disabled=q.claimed||ready&&full;
     b.onclick=async e=>{
      e.stopPropagation();if(!live()||b.disabled)return;
      sounds?.play?.('select');
      if(!ready){box.close();void enter();return}
      b.disabled=true;
      try{
       const result=await studio({op:'plaza-claim',day:q.day});
       if(!live())return;
       paint(result);
       if(result.award)box.querySelector('footer [role=status]').textContent='Plaza soundcheck complete!  +'+result.award+' rhythm tokens';
      }catch{b.disabled=false;b.textContent='Try again'}
     };
    }
    paint(snapshot);
   }catch{ /* The regular quests remain available when offline. */ }
  }
  const watch=new MutationObserver(renderQuest);watch.observe(body,{childList:true});
  box.addEventListener('close',()=>{++generation;watch.disconnect()},{once:true});
  void renderQuest();
 }
 const watch=new MutationObserver(changes=>{
  for(const change of changes)for(const node of change.addedNodes)if(node.id==='gameCommunity')attach(node);
 });
 watch.observe(document.body,{childList:true});
 attach(document.querySelector('#gameCommunity[open]'));
}
export async function showPlaza(view,sound){
 sounds=sound;
 const m=await import('./portal.js');
 if(!view.isConnected)return;
 m.installPortal();
 m.paintPortal(view,enter);
 view.querySelector('[data-kingdom-plaza]').onclick=()=>enter();
}
export function install(sound,wallet){
 if(installed)return;
 installed=true;sounds=sound;watchPlazaQuest();
 if(playerProgress(wallet.playerXp).level>=required)void import('./portal.js').then(m=>m.installPortal());
}
