import {clanIcon} from './clan-frames.js';
import {presenceIcon} from './presence.js';
import {statTabs} from './stat-tabs.js';
import {showProfileCube} from './profile-cube.js';
import {profileActions} from './friends-views.js';
import {gdText} from './gd-text.js';
import {lookClasses} from './profile-cosmetics.js';
import {compactStat} from './display-numbers.js';
import {arenaRank,leaderboardTrophy,trophyIcon} from './pvp-ranks.js';
import {profileBadges} from './profile-badge-view.js';
import {showCardGallery,visitKingdom} from './player-showcase.js';
import {ico} from './icons.js';
import {rankingRefresh} from './ranking-refresh.js';
import {profileRoles} from './profile-roles.js';
import {bugHunterBadge} from './bug-hunter-badge.js';

const full=n=>n.toLocaleString('en-US');
const profileAmount=value=>'<span title="'+full(value)+'" aria-label="'+full(value)+'">'+compactStat(value)+'</span>';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const avatar=row=>'<span class="rank-avatar">'+(row.avatar?'<img src="'+esc(row.avatar)+'" alt="" loading="lazy">':'')+'<b aria-hidden="true">'+esc(row.alias.slice(0,1).toUpperCase())+'</b>'+presenceIcon(row.id)+'</span>';
const power=row=>'<strong title="'+full(row.power)+' power">'+compactStat(row.power)+'</strong>';
const placeMarker=row=>'<span class="rank-marker">'+trophyIcon(leaderboardTrophy(row.place,row.population))+
 '<span class="rank-number">#'+compactStat(row.place)+'</span></span>';
const player=row=>esc(row.alias)+(row.mine?' <small class="rank-you">You</small>':'');
const entry=row=>' type="button" data-ranked-profile="'+esc(row.id)+'" aria-haspopup="dialog" aria-label="View '+esc(row.alias)+'’s profile"';
const emptyRanks='<p class="rank-empty">Player rankings will appear here as players start collecting cards.</p>';
const emptyBoard='<p class="rank-empty">No players to show.</p>';
function table(rows){
 return '<table><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Level</th><th scope="col">Power</th></tr></thead><tbody>'+
  rows.map(row=>'<tr'+(row.mine?' class="mine"':'')+'><td class="rank-place" data-place="'+row.place+'">'+placeMarker(row)+
   '</td><td><button class="rank-player ranked-entry"'+entry(row)+'>'+avatar(row)+'<b>'+player(row)+'</b></button></td><td>'+full(row.level)+'</td><td>'+power(row)+'</td></tr>').join('')+
  '</tbody></table>';
}
async function getPlayers(query=''){
 const response=await fetch('/api/players'+query,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 const result=await response.json().catch(()=>null);
 if(!response.ok||!result)throw Error(result?.error||'Player profiles are temporarily unavailable.');
 return result;
}
function playerSearch(slot,compact){
 const search=document.createElement('section');
 search.className='player-lookup';
 search.innerHTML='<form role="search">'+ico('search')+
  '<input type="search" maxlength="100" autocomplete="off" aria-label="Find a player" placeholder="'+(compact?'Find a player':'Search by name, username or Discord ID')+'">'+
  '<button type="button" aria-label="Clear search" hidden>'+ico('x')+'</button></form><div class="lookup-hits" aria-live="polite" hidden></div>';
 slot.before(search);
 const form=search.querySelector('form'),input=form.querySelector('input'),clear=form.querySelector('button'),hits=search.lastElementChild;
 let timer,version=0;
 function lookup(page=0,immediate=false){
  clearTimeout(timer);
  const q=input.value.trim().replace(/^@/,''),request=++version;
  hits.hidden=clear.hidden=!q;
  slot.hidden=!!q;
  if(!compact)slot.nextElementSibling.hidden=!!q;
  hits.textContent=q?'Searching…':'';
  if(!q)return;
  timer=setTimeout(async()=>{
   try{
    const {rows,matches,playerLeaderboardHidden}=await getPlayers('?q='+encodeURIComponent(q)+'&page='+page);
    if(request!==version)return;
    if(!rows.length){hits.textContent=playerLeaderboardHidden?'Rankings are hidden.':'No matching players.';return;}
    const pages=Math.ceil(matches/50);
    hits.innerHTML=rows.map(row=>'<button class="ranked-entry lookup-result"'+entry(row)+'>'+avatar(row)+'<b>'+player(row)+'</b><strong>#'+full(row.place)+'</strong></button>').join('')+
     (pages>1?'<nav><button class="outline" data-by="-1" aria-label="Previous results" '+(!page?'disabled':'')+'>'+ico('left')+'</button> '+(page+1)+' / '+pages+' <button class="outline" data-by="1" aria-label="Next results" '+(page+1===pages?'disabled':'')+'>'+ico('right')+'</button></nav>':'');
    hits.scrollTop=0;
    hits.onclick=e=>{const b=e.target.closest('[data-by]');if(b&&!b.disabled)lookup(page+Number(b.dataset.by),true)};
   }catch{if(request===version)hits.textContent='Search unavailable. Press Enter to retry.';}
  },immediate?0:240);
 }
 form.onsubmit=e=>{e.preventDefault();lookup(0,true)};
 input.oninput=()=>lookup();
 clear.onclick=()=>{input.value='';lookup();input.focus()};
}
export function playerBoard(spotlight,standings,localCover){
 let page=0,view=null,profileRevision=0,showcaseRevision=0,profile,profileSource='',disposeVisit,rankings;
 const panel=standings.querySelector('[data-player-rows]');
 const reload=standings.querySelector('[data-reload-ranks]'),status=standings.querySelector('[data-rank-status]');
 const pager=document.createElement('nav');pager.className='pvp-pager';pager.setAttribute('aria-label','Leaderboard pages');panel.after(pager);
 pager.onclick=event=>{const button=event.target.closest('[data-page]');if(button){page=Number(button.dataset.page);load();}};
 playerSearch(panel,false);playerSearch(spotlight,true);
 const main=standings.closest('main'),rendered=new Map();
 const dialog=document.getElementById('rankedProfile'),profileBody=dialog.querySelector('[data-ranked-body]');
 const refresh=rankingRefresh(30_000,()=>Boolean(view&&!main.hidden),load);
 document.addEventListener('error',event=>{
  if(event.target.matches?.('.rank-avatar img'))event.target.hidden=true;
 },true);
 reload.onclick=()=>refresh.run();
 function render(slot,html){
  if(rendered.get(slot)===html)return;
  const active=document.activeElement,focused=slot.contains(active)?active.dataset.rankedProfile:null;
  slot.innerHTML=html;rendered.set(slot,html);
  if(focused)slot.querySelector('[data-ranked-profile="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
 }
 function paintRanks(){
  if(!rankings||dialog.open)return;
  const {rows,privateProfile,legacyProgress,playerLeaderboardHidden}=rankings;
  const pages=Math.ceil((rankings.population||0)/50);
  pager.innerHTML=pages>1?'<button class="outline" data-page="'+(page-1)+'" '+(!page?'disabled':'')+'>Previous</button> '+(page+1)+' / '+pages+' <button class="outline" data-page="'+(page+1)+'" '+(page+1>=pages?'disabled':'')+'>Next</button>':'';
  if(playerLeaderboardHidden){
   render(spotlight,emptyBoard);
   render(panel,table([])+emptyBoard);
   return;
  }
  const invited=rankings.invited?.length?'<ul class="rank-invites">'+rankings.invited.map(name=>'<li><b>'+esc(name)+'</b><span>Invited · awaiting first sign-in</span></li>').join('')+'</ul>':'';
  if(page===0)render(spotlight,(rows.length?rows.slice(0,3).map(row=>'<button class="podrow rank-row ranked-entry"'+entry(row)+'><span class="rank-place" data-place="'+row.place+'">'+placeMarker(row)+'</span>'+avatar(row)+
   '<span class="podname"><strong>'+player(row)+'</strong><small>Level '+row.level+'</small></span>'+
   '<span class="rank-power">'+power(row)+'<small>Power</small></span></button>').join(''):invited?'':emptyRanks)+invited);
  const message=privateProfile?'Your profile is private on player rankings.':legacyProgress?'Imported browser saves are private on player rankings.':'';
  render(panel,(message?'<p class="rank-private">'+message+'</p>':'')+(rows.length?table(rows):invited?'':emptyRanks)+invited);
 }
 async function load(){
  if(!rankings)for(const slot of [panel,spotlight])slot.setAttribute('aria-busy','true');
  reload.setAttribute('aria-busy','true');
  let message;
  try{
   const requestedPage=page,data=await getPlayers('?page='+page);
   if(requestedPage!==page)return;
   if(!Array.isArray(data.rows))throw Error('Rankings unavailable');
   page=data.page||0;rankings=data;
   paintRanks();
   message=data.playerLeaderboardHidden?'':'Updates every 30 seconds';
   status.title='Last checked '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'});
  }catch{
   if(!rankings)for(const slot of [panel,spotlight])render(slot,'<p class="rank-empty">Player rankings could not load.</p>');
   message=rankings?'Showing last results · retrying':'Retrying automatically';
   status.removeAttribute('title');
  }finally{
   if(status.textContent!==message)status.textContent=message;
   for(const slot of [panel,spotlight,reload])slot.removeAttribute('aria-busy');
  }
 }
 function drawProfile(row,stats,showcases,contact,canManage){
  profile=row;
  const tabs=[['stats','Player info'],...(showcases.kingdom?[['kingdom','Visit Kingdom']]:[]),
   ...(showcases.bestCard?[['best-card','Card Showcase']]:[])];
  const elo=stats.arena?.elo||0,rank=arenaRank(elo);
  const statItems=[['Arena rank',trophyIcon(rank)+rank.name+' · '+profileAmount(elo)+' Elo'],['Level',full(stats.level)],['Rep',profileAmount(stats.rep)+' pts'+(stats.repPlace?' · #'+compactStat(stats.repPlace):'')],['Collection power',profileAmount(stats.power)],['Total cards',profileAmount(stats.copies)],
   ['Campaign clears',full(stats.campaignClears)+' / '+full(stats.campaignTotal)]];
  if(stats.coins!==undefined)statItems.push(['Coins',profileAmount(stats.coins),'Economy'],['Gems',profileAmount(stats.gems),'Economy'],['Mine coins / s',profileAmount(stats.mine),'Economy']);
  const {arcade:a,army:b}=stats;
  const firstArcade=statItems.length;
  if(a)statItems.push(['GD clears',full(a.clears)],['Endless best',full(a.seconds)+' s'],['Saw Run clears',full(a.saw)],['Merge best',full(a.merge)],['Word race wins',full(a.wordWins)],['Orb wins',full(a.orbWins)]);
  const firstArmy=statItems.length;
  if(b)statItems.push(['Army stages cleared',full(b.stages)],['Army trilogies cleared',full(b.trilogies)]);
  profileBody.innerHTML='<div class="ranked-profile-heading '+lookClasses(stats.look)+'">'+avatar(row)+'<div class="ranked-profile-identity"><strong>'+(stats.look?.font==='font-10'?gdText(row.alias):esc(row.alias))+'</strong>'+
   (stats.clan?'<span class="profile-clan"><img src="'+clanIcon(stats.clanIcon)+'" alt="Clan" > '+esc(stats.clan)+'</span>':'')+
   '<small data-last-active></small>'+profileRoles(stats.roles)+(stats.bugHunter?bugHunterBadge():'')+'</div>'+
   (row.place?'<span class="profile-rank" data-place="'+row.place+'"><small>Global rank</small><b>'+placeMarker(row)+'</b></span>':'')+'</div>'+
   '<div class="profile-highlights"><div>'+(row.mine?'<button type="button" class="primary edit-pins" data-edit-showcase>'+ico('paintbrush')+gdText('Edit Showcase')+'</button>':'')+
   (contact?profileActions(contact):'')+profileBadges(stats.badges)+(tabs.length>1?'<div class="profile-showcase-nav" role="group" aria-label="Profile views">'+tabs.map(([id,title])=>
    '<button type="button" class="outline" data-profile-view="'+id+'" aria-pressed="'+(id==='stats')+'">'+title+'</button>').join('')+'</div>':'')+
   '</div><section class="profile-cube" aria-label="Equipped cube"></section></div>'+
   '<dl class="player-stats" data-profile-summary><div class="player-collection-stat"><dt>Unique cards discovered</dt><dd>'+profileAmount(stats.unique)+' / '+profileAmount(stats.collectible)+
   '</dd><progress aria-label="Card collection progress" value="'+stats.unique+'" max="'+(stats.collectible||1)+'"></progress></div>'+
   statItems.map(([name,value,group],i)=>'<div data-group="'+(group||(i>=firstArmy?'Army':i>=firstArcade?'Games':'Overview'))+'"><dt>'+name+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
   '<div data-profile-showcase hidden></div>';
  showProfileCube(profileBody.querySelector('.profile-cube'),stats.cube);
  statTabs(profileBody.querySelector('[data-profile-summary]'),stats);
  const actions=profileBody.querySelector('[data-contact]');
  if(contact&&!row.mine){
   const report=document.createElement('button');
   report.className='outline player-fair-play';
   report.textContent='Report cheating';
   report.onclick=()=>reportPlayer(row);
   profileBody.querySelector('.profile-highlights > div').append(report);
  }
  if(canManage&&!row.mine){
   const manage=document.createElement('button');
   manage.type='button';
   manage.className='outline';
   manage.dataset.managePlayer=row.id;
   manage.setAttribute('aria-controls','adminTools');
   manage.setAttribute('aria-haspopup','dialog');
   manage.setAttribute('aria-label','Manage player');
   manage.innerHTML='<img src="/assets/ui/roles/admin.webp" alt="">'+gdText('Manage player');
   dialog.querySelector('[data-close-ranked-profile]').before(manage);
  }
  if(actions)actions.onclick=event=>{
   const trigger=event.target.closest('[data-social-action]');
   if(trigger&&!trigger.disabled)document.dispatchEvent(new CustomEvent('gdk-contact',{detail:{
    person:contact.person,action:trigger.dataset.socialAction,trigger
   }}));
  };
 }
 function reportPlayer(row){
  const sheet=document.createElement('dialog');
  sheet.className='player-dialog fair-play-report';
  sheet.innerHTML='<form><h2>Report cheating</h2><label>What happened in your game with '+esc(row.alias)+'?'+
   '<textarea required minlength="8" maxlength="500" rows="4" placeholder="Game, time and what you saw"></textarea></label>'+
   '<p role="status">Only the owner can review this report.</p><footer><button class="outline" type="button">Cancel</button><button class="primary">Send report</button></footer></form>';
  const status=sheet.querySelector('p'),send=sheet.querySelector('.primary'),cancel=sheet.querySelector('.outline');
  sheet.addEventListener('close',()=>sheet.remove(),{once:true});
  cancel.onclick=()=>sheet.close();
  sheet.querySelector('form').onsubmit=async event=>{
   event.preventDefault();if(send.disabled)return;
   send.disabled=true;
   try{
    const response=await fetch('/api/game?view=fair-play',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({op:'report',target:row.id,details:sheet.querySelector('textarea').value})});
    const result=await response.json();
    if(!result.received)throw Error(result.error||'Could not save the report.');
    status.textContent='Report received. Thanks for the details.';send.hidden=true;cancel.textContent='Done';
   }catch(e){status.textContent=e.message;send.disabled=false}
  };
  document.body.append(sheet);sheet.showModal();
 }
 function clearVisit(){
  disposeVisit?.();
  disposeVisit=null;
 }
 async function openShowcase(section,{retry=false}={}){
  if(!profile||!retry&&section===dialog.dataset.profileView)return;
  const request=++showcaseRevision,person=profile;
  clearVisit();
  dialog.dataset.profileView=section;
  const panel=profileBody.querySelector('[data-profile-showcase]');
  const summary=profileBody.querySelector('[data-profile-summary]');
  for(const button of profileBody.querySelectorAll('[data-profile-view]')){
   button.setAttribute('aria-pressed',String(button.dataset.profileView===section));
  }
  summary.hidden=section!=='stats';panel.hidden=section==='stats';panel.replaceChildren();
  if(panel.hidden)return;
  const mount=document.createElement('div');
  mount.setAttribute('aria-busy','true');
  mount.textContent=section==='kingdom'?'Loading Kingdom…':'Loading Card Showcase…';
  panel.append(mount);
  const current=()=>request===showcaseRevision&&dialog.open&&mount.isConnected;
  try{
   const result=await getPlayers('?player='+encodeURIComponent(person.id)+'&view='+section+profileSource);
   if(!current())return;
   if(section==='best-card')showCardGallery(mount,result.cards||[result.bestCard].filter(Boolean),localCover);
   else{
    const dispose=await visitKingdom(mount,result.kingdom,person.alias);
    if(current())disposeVisit=dispose;else dispose?.();
   }
  }catch(error){
   if(current()){
    const message=document.createElement('p');
    message.className='rank-empty';
    message.textContent=error.message;
    const retryButton=document.createElement('button');
    retryButton.className='outline';
    retryButton.type='button';
    retryButton.innerHTML=ico('retry')+' Try again';
    retryButton.onclick=()=>openShowcase(section,{retry:true});
    mount.replaceChildren(message,retryButton);
   }
  }finally{
   mount.removeAttribute('aria-busy');
  }
 }
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-edit-showcase]')){
   dialog.close();document.getElementById('openPlayerProfile').click();
   document.getElementById('selfShowcaseTab').dispatchEvent(new Event('edit-showcase'));return;
  }
  const button=event.target.closest('[data-profile-view]');
  if(button)openShowcase(button.dataset.profileView);
 });
 dialog.addEventListener('close',()=>{
  profileRevision++;showcaseRevision++;
  dialog.querySelector('[data-manage-player]')?.remove();
  clearVisit();profile=null;
  delete dialog.dataset.profileView;
  profileBody.replaceChildren();
  paintRanks();
 });
 document.addEventListener('click',async event=>{
  const card=event.target.closest('.kr-person,.orb-seats article');
  const entry=event.target.closest('[data-ranked-profile]')||(!event.target.closest('button,input,a,select')&&card?.querySelector('[data-ranked-profile]'));
  if(!entry||dialog.open)return;
  const request=++profileRevision;
  profileBody.textContent='Loading player profile…';dialog.showModal();
  try{
   profileSource=entry.dataset.profileSource==='social'?'&source=social':'';
   const {player,stats,showcases,contact,canManage}=await getPlayers('?player='+encodeURIComponent(entry.dataset.rankedProfile)+profileSource);
   if(request===profileRevision&&dialog.open)drawProfile(player,stats,showcases,contact,canManage);
  }catch(error){if(request===profileRevision&&dialog.open)profileBody.textContent=error.message}
 });
 dialog.querySelector('[data-close-ranked-profile]').onclick=()=>dialog.close();
 return {show(mode){
  standings.hidden=mode!=='full';
  if(mode===view)return;
  view=mode;
  if(mode)refresh.run();
  else refresh.schedule();
 }};
}
