import {ico} from './icons.js';
import {markGuide,seenGuide} from './guide-progress.js';
import {gdText} from './gd-text.js';
import {sectionGuides} from './section-guides.js';

export function createSectionGuides(trigger){
 const dialog=document.createElement('dialog');
 dialog.className='help-sheet section-guide';
 dialog.setAttribute('aria-labelledby','sectionGuideTitle');
 document.body.append(dialog);
 const coached=new Set();
 let current,opened,opener,frame,locked=false;

 function dismiss(){
  if(!dialog.open)return;
  if(opened)markGuide(opened);
  opened=null;
  dialog.close();
 }
 function show(button){
  if(!current||dialog.open||(!button&&document.querySelector('dialog[open]')))return;
  const guide=sectionGuides[current];
  opened=current;
  opener=button||document.activeElement;
  dialog.innerHTML='<div class="help-header"><img class="help-game-icon" src="'+guide.art+'" alt="">'+
   '<h2 id="sectionGuideTitle">'+gdText(guide.title)+'</h2><button type="button" class="help-close" aria-label="Close help">'+ico('x')+'</button></div>'+
   (locked?'<p class="guide-locked-note">The unlock level is shown on this page. You can check upcoming unlocks in Progression.</p>':'')+
   '<ol class="section-guide-steps">'+guide.steps.map(([title,instruction])=>'<li><strong>'+gdText(title)+'</strong><p>'+instruction+'</p></li>').join('')+'</ol>'+
   '<div class="help-footer"><button type="button" class="guide-primary" data-read-wiki>'+gdText('Open Wiki')+'</button><button type="button" class="guide-primary" autofocus>'+gdText('Got it')+'</button></div>';
  for(const control of dialog.querySelectorAll('button'))control.onclick=dismiss;
  const wiki=dialog.querySelector('[data-read-wiki]');
  wiki.hidden=document.getElementById('kingdomWikiButton')?.hidden!==false;
  wiki.onclick=()=>{
   const topic=current;
   dismiss();
   document.dispatchEvent(new CustomEvent('gdk-open-wiki',{detail:topic}));
  };
  dialog.showModal();
 }
 function offer(){
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   if(!current||locked)return;
   // Don't reopen a second set of instructions for a page taught on this visit.
   // The info button still works, and pages outside the tour keep their guides.
   if(document.body.hasAttribute('data-tutorial-active')){coached.add(current);return;}
   if(document.body.dataset.account==='ready'&&!document.documentElement.dataset.levelUpPending&&!coached.has(current)&&!sectionGuides[current].onDemand&&!seenGuide(current))show();
  });
 }
 function select(id,{locked:isLocked=false}={}){
  if(!Object.hasOwn(sectionGuides,id))id='level-leaderboard';
  if(id===current&&isLocked===locked)return;
  current=id;
  locked=isLocked;
  const label='Help for '+sectionGuides[id].title;
  trigger.setAttribute('aria-label',label);
  trigger.title=label;
  if(dialog.open)dismiss();
  offer();
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-section-help]');
  if(button)show(button);
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss()});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  if(opened)markGuide(opened);
  opened=null;
  if(document.activeElement===document.body&&opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;
  offer();
 });
 document.addEventListener('close',event=>{
  if(event.target!==dialog)offer();
 },true);
 return {select};
}
