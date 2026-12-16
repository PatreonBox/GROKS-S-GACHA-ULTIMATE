import {qualityMode,setQuality} from './render-quality.js';
import {clanIcon} from './clan-frames.js';
import {addSongButton} from './music-picker.js';
import {statTabs} from './stat-tabs.js';
import {demonSubtiersEnabled,setDemonSubtiers} from './visual-settings.js';
import {showProfileCube} from './profile-cube.js';
import {setupProfileShowcase} from './profile-editor.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {defaultRevealMinimum,rareTiers,validRevealMinimum} from './rare-reveal-tiers.js';
import {arenaRank,leaderboardTrophy,trophyIcon} from './pvp-ranks.js';
import {audioPercent,kingdomAmbienceEnabled,onAudioLevels,setAudioPercent,setKingdomAmbience,toggleAudioChannel} from './audio-levels.js';
import {profileRoles} from './profile-roles.js';
import {bugHunterBadge} from './bug-hunter-badge.js';

const numberFormat = new Intl.NumberFormat(undefined, {maximumFractionDigits: 1});
const receiptDate = new Intl.DateTimeFormat(undefined, {dateStyle:'medium',timeStyle:'short'});

export function renderPlayerMenu(signedIn, profile) {
 const menu = document.getElementById('playerMenu');
 if(!menu)return;
 menu.hidden = !signedIn;
 if(!signedIn)return;
 const name = profile?.name || 'Discord profile';
 const handle = profile?.username;
 for(const node of document.querySelectorAll('[data-player-name]'))node.textContent=name;
 for(const node of document.querySelectorAll('[data-player-handle]'))node.textContent=handle?'@'+handle:'Discord';
 for(const node of document.querySelectorAll('[data-player-initial]'))node.textContent=Array.from(name)[0].toLocaleUpperCase();
 for(const img of document.querySelectorAll('[data-player-avatar]')){
  if(!profile?.avatarUrl){img.hidden=true;img.removeAttribute('src');}
  else if(img.getAttribute('src')!==profile.avatarUrl){img.hidden=true;img.src=profile.avatarUrl;}
 }
 document.getElementById('playerProfileRefresh').hidden=Boolean(handle);
 const deletion=document.getElementById('deleteAccountForm');
 deletion.dataset.username=handle||'';
 deletion.hidden=!handle;
 deletion.querySelector('[data-delete-account-label]').textContent=handle?'Type your Discord username ('+handle+') to confirm.':'';
}

export function setupPlayerMenu({loadStats,sendReport,loadSettings,savePrivacy,saveRareReveal,loadShowcase,searchCards,saveShowcase,deleteAccount}) {
 const menu=document.getElementById('playerMenu');
 if(!menu)return;
 const profile=document.getElementById('playerProfile');
 const roles=profile.querySelector('[data-player-roles]');
 const hunterBadge=profile.querySelector('[data-player-bug-hunter]');
 const stats=document.getElementById('playerStats');
 const showcase=setupProfileShowcase({profile,stats,loadShowcase,searchCards,saveShowcase});
 const collectionProgress=document.getElementById('playerCollectionProgress');
 const globalRank=document.getElementById('playerGlobalRank');
 const statsStatus=document.getElementById('playerStatsStatus');
 const settings=document.getElementById('playerSettings'),privacy=settings.querySelectorAll('[data-profile-privacy]');
 const rareReveal=document.getElementById('rareRevealMinimum'),settingsStatus=document.getElementById('playerSettingsStatus');
 const settingsControls=[...privacy,rareReveal];
 addSongButton(settings.querySelector('.audio-mix'),settings,'menu');
 const deletion=document.getElementById('deleteAccountForm'),username=deletion.elements.username;
 const deleteButton=deletion.querySelector('[type="submit"]'),deleteStatus=deletion.querySelector('[data-delete-account-status]');
 let deleting=false;
 function updateDeletion(){
  deleteButton.disabled=deleting||!username.value||username.value!==deletion.dataset.username;
 }
 deletion.addEventListener('input',updateDeletion);
 settings.addEventListener('close',()=>{
  if(deleting)return;
  deletion.reset();
  deleteStatus.textContent='';
  updateDeletion();
 });
 deletion.addEventListener('submit',async event=>{
  event.preventDefault();
  updateDeletion();
  if(deleteButton.disabled||deletion.hidden)return;
  deleting=true;
  username.disabled=true;
  updateDeletion();
  deleteStatus.dataset.error='false';
  deleteStatus.textContent='Deleting your account…';
  try{
   await deleteAccount(username.value);
  }catch(error){
   deleteStatus.dataset.error='true';
   deleteStatus.textContent=error.message;
   deleting=false;
   username.disabled=false;
   updateDeletion();
  }
 });
 const sliders=settings.querySelectorAll('[data-volume]');
 const quality=settings.querySelector('#renderQuality');
 quality.value=qualityMode();
 quality.addEventListener('change',()=>setQuality(quality.value));
 const subtiers=settings.querySelector('#demonSubtiers');
 subtiers.checked=demonSubtiersEnabled();
 subtiers.addEventListener('change',()=>setDemonSubtiers(subtiers.checked));
 const ambience=settings.querySelector('#kingdomAmbience');
 ambience.addEventListener('change',()=>setKingdomAmbience(ambience.checked));
 function updateAudioSettings(){
  ambience.checked=kingdomAmbienceEnabled();
  for(const slider of sliders){
   const value=audioPercent(slider.dataset.volume);
   slider.value=value;slider.setAttribute('aria-valuetext',value+'%');
   const group=slider.parentElement,button=group.querySelector('[data-toggle-volume]'),on=value>0;
   group.querySelector('output').textContent=value+'%';
   button.title=(on?'Mute ':'Unmute ')+button.getAttribute('aria-label').toLowerCase();
   if(button.dataset.playing!==String(on)){
    button.dataset.playing=String(on);button.setAttribute('aria-pressed',String(on));
    button.innerHTML=ico((slider.dataset.volume==='music'?'music':'audio')+(on?'On':'Off'));
   }
  }
 }
 for(const button of settings.querySelectorAll('[data-toggle-volume]'))button.onclick=()=>toggleAudioChannel(button.dataset.toggleVolume);
 for(const slider of sliders)slider.addEventListener('input',()=>setAudioPercent(slider.dataset.volume,slider.valueAsNumber));
 onAudioLevels(updateAudioSettings);updateAudioSettings();
 rareReveal.replaceChildren(new Option('Off','off'),...rareTiers.map(tier=>
  new Option(tier.name+'+ · 1 in '+compactStat(tier.n),tier.effect)));
 const report=document.getElementById('bugReport');
 const form=document.getElementById('bugReportForm');
 const receiptBox=document.getElementById('bugReportReceipt');
 const reportTitle=document.getElementById('bugReportTitle');
 const dismissReceipt=document.getElementById('dismissBugReceipt');
 const status=document.getElementById('bugReportStatus');
 const send=document.getElementById('sendBugReport');
 const fields=form.querySelector('fieldset');
 let reference,submitted=false,sending=false,statsRequest=0,settingsRequest=0;
 let savedRevealMinimum=defaultRevealMinimum,savingSettings;

 for(const img of document.querySelectorAll('[data-player-avatar]')){
  img.addEventListener('load',()=>{img.hidden=false;});
  img.addEventListener('error',()=>{img.hidden=true;});
 }
 for(const dialog of [profile,settings,report]){
  for(const button of dialog.querySelectorAll('[data-close-player-dialog]')){
   button.addEventListener('click',()=>dialog.close());
  }
 }
 globalRank.addEventListener('click',()=>profile.close());

 document.getElementById('openPlayerProfile').addEventListener('click',async()=>{
  showcase.reset();
  profile.querySelector('.profile-cube').replaceChildren();
  hunterBadge.replaceChildren();roles.replaceChildren();
  globalRank.hidden=true;
  statsStatus.textContent='Loading your stats…';
  profile.showModal();
  const request=++statsRequest;
  try{
   const values=await loadStats();
   if(request!==statsRequest||!profile.open)return;
   showProfileCube(profile.querySelector('.profile-cube'),values.cube);
   roles.innerHTML=profileRoles(values.roles);
   if(values.clan){
    const badge=document.createElement('span'),image=document.createElement('img');
    badge.className='profile-clan';image.alt='Clan';image.src=clanIcon(values.clanIcon);
    badge.append(image,document.createTextNode(values.clan));roles.prepend(badge);
   }
   if(values.bugHunter)hunterBadge.innerHTML=bugHunterBadge();
   for(const entry of stats.querySelectorAll('[data-player-stat]')){
    const value=entry.dataset.playerStat.split(".").reduce((obj,key)=>obj?.[key],values)||0,total=values[entry.dataset.playerTotal];
    const exact=numberFormat.format(value)+(Number.isFinite(total)?' / '+numberFormat.format(total):'');
    entry.textContent=compactStat(value)+(Number.isFinite(total)?' / '+compactStat(total):'');
    if(entry.dataset.playerStat==='rep'){entry.textContent+=' pts';entry.title=exactAmount(value)+' trade points';}
    else entry.title=exact;
    entry.setAttribute('aria-label',exact);
   }
   collectionProgress.max=values.collectible||1;
   collectionProgress.value=values.unique;
   const arena=values.arena||{elo:0},rank=arenaRank(arena.elo);
   document.getElementById('playerArenaRating').innerHTML=trophyIcon(rank)+rank.name+' · '+compactStat(arena.elo)+' Elo';
   globalRank.querySelector('b').innerHTML=trophyIcon(leaderboardTrophy(values.rank,values.population))+(values.rank?'#'+compactStat(values.rank):values.privateRank?'Private':'Unranked');
   globalRank.dataset.place=values.rank??'';
   globalRank.hidden=Boolean(values.rankHidden);
   document.getElementById('playerRepPlace').textContent=values.repPlace?'Rep rank #'+compactStat(values.repPlace):values.privateRank?'Private rank':'Unranked';
   statTabs(stats,values);showcase.showStats(values);
   statsStatus.textContent='';
  }catch(error){if(request===statsRequest)statsStatus.textContent=error.message;}
 });

 document.getElementById('openPlayerSettings').addEventListener('click',async()=>{
  for(const control of settingsControls)control.disabled=true;
  settingsStatus.textContent='Loading settings…';
  settings.showModal();
  const request=++settingsRequest;
  try{
   await savingSettings?.catch(()=>{});
   const values=await loadSettings();
   if(request!==settingsRequest)return;
   for(const input of privacy)input.checked=values[input.dataset.profilePrivacy];
   savedRevealMinimum=validRevealMinimum(values.rareRevealMinimum)?values.rareRevealMinimum:defaultRevealMinimum;
   rareReveal.value=savedRevealMinimum;
   for(const control of settingsControls)control.disabled=false;
   settingsStatus.textContent='';
  }catch(error){if(request===settingsRequest)settingsStatus.textContent=error.message}
 });
 settings.addEventListener('change',async event=>{
  const input=event.target,key=input.dataset.profilePrivacy;
  if(!key&&input!==rareReveal)return;
  const value=key?input.checked:rareReveal.value,request=++settingsRequest;
  for(const control of settingsControls)control.disabled=true;
  settingsStatus.textContent='Saving…';
  const pending=key?savePrivacy({[key]:value}):saveRareReveal(value);
  savingSettings=pending;
  try{
   await pending;
   if(!key)savedRevealMinimum=value;
   if(request===settingsRequest)settingsStatus.textContent=key?'Visibility saved.':'Reveal preference saved.';
  }catch(error){
   if(request===settingsRequest){
    if(key)input.checked=!value;
    else rareReveal.value=savedRevealMinimum;
    settingsStatus.textContent=error.message;
   }
  }finally{
   if(savingSettings===pending)savingSettings=null;
   if(request===settingsRequest)for(const control of settingsControls)control.disabled=false;
  }
 });

 document.getElementById('openBugReport').addEventListener('click',()=>{
  if(submitted){
   form.hidden=false;
   receiptBox.hidden=true;
   reportTitle.innerHTML=gdText('Report a bug');
   reference=undefined;
   status.textContent='';
   submitted=false;
  }
  send.disabled=sending;
  fields.disabled=sending;
  report.showModal();
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(sending||submitted)return;
  const input=Object.fromEntries(new FormData(form));
  const page=location.hash.split(/[?=&]/,1)[0];
  reference??=crypto.randomUUID();
  sending=true;
  send.disabled=true;
  fields.disabled=true;
  status.textContent='Sending report…';
  status.dataset.error='false';
  try{
   const {reportId,receipt}=await sendReport({...input,page,reportId:reference});
   const details={...receipt,reference:'#'+reportId.slice(0,8),date:receiptDate.format(receipt.createdAt)};
   for(const entry of receiptBox.querySelectorAll('[data-report-receipt]')){
    entry.textContent=details[entry.dataset.reportReceipt];
   }
   submitted=true;
   form.reset();
   form.hidden=true;
   reportTitle.innerHTML=gdText('Report received');
   receiptBox.hidden=false;
   report.scrollTop=0;
   if(report.open)dismissReceipt.focus({preventScroll:true});
  }catch(error){
   status.textContent=error.message;
   status.dataset.error='true';
  }finally{
   sending=false;
   send.disabled=submitted;
   fields.disabled=submitted;
  }
 });
}
