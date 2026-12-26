import {presenceIcon} from './presence.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {features} from './level-access.js';

export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const spriteNames=new Set(['friends','requests','messages','remove']);
export const art=(key)=>key==='clans'?'<img class="gd-ui-icon" src="'+features.clans.art+'" alt="">':spriteNames.has(key)?'<img class="social-sprite" alt="" src="/interface-art/friends/'+key+'.png">':ico(key);
export const count=value=>value?'<b class="social-count">'+(value>99?'99+':value)+'</b>':'';
export const note=value=>'<p class="social-note">'+escape(value)+'</p>';
const tabs=[['friends','Friends','friends'],['add','Add friends','requests'],['requests','Requests','tradeIncoming'],['settings','Settings','settingsCog']];
export function tabBar(current,friendCount,pending){
 return tabs.map(([tab,label,key])=>'<button type="button" class="outline" data-social-tab="'+tab+'" aria-pressed="'+(tab===current)+'">'+art(key)+gdText(label)+count(tab==='friends'?friendCount:tab==='requests'?pending:0)+'</button>').join('');
}
const identity=p=>'<span class="social-identity"><strong>'+escape(p.name)+'</strong><small>'+(p.username?'@'+escape(p.username)+' · ':'')+'Level '+Number(p.level||1)+'</small></span>';
const avatar=p=>'<span class="social-avatar" aria-hidden="true">'+escape(Array.from(p.name||'?')[0].toUpperCase())+(p.avatar?'<img alt="" src="'+escape(p.avatar)+'" loading="lazy" referrerpolicy="no-referrer">':'')+presenceIcon(p.id)+'</span>';
export const button=(action,label,icon='',options='')=>'<button type="button" class="outline" data-social-action="'+action+'" '+options+'>'+(icon?art(icon):'')+gdText(label)+'</button>';
const socialId=p=>'data-player="'+escape(p.id)+'"';
const iconButton=(action,label,icon,id,disabled=false)=>'<button type="button" '+(disabled?'disabled ':'')+'class="social-icon-action sheet-control" data-social-action="'+action+'" data-player="'+escape(id)+'" title="'+escape(label)+'" aria-label="'+escape(label)+'">'+art(icon)+'</button>';
export const playerButton=p=>'<button type="button" class="social-person" data-social-action="player" '+socialId(p)+'>'+avatar(p)+identity(p)+'</button>';
export function chatStatus(p,mine='friends'){
 if(mine==='private'||p.messages==='private')return 'Messages off';
 if(p.relation!=='friend'&&(mine!=='anyone'||p.messages!=='anyone'))return 'Friends only';
 return '';
}
function messageButton(p,mine){
 const reason=chatStatus(p,mine);
 return button('chat',reason||'Message','messages',socialId(p)+(reason?' disabled title="Both players must allow messages"':''));
}
const clanInvite=(p,clan)=>clan&&p.acceptsClan&&p.level>=features.clans.level?button('clan-invite','Invite to clan','clans',socialId(p)+' data-invite-clan="'+escape(clan)+'"'):'';
export function profileActions({person:p,messages,clan}){
 const id=socialId(p);
 const follow=p.relation==='friend'?button('player','Friends','friends',id):
  p.relation==='incoming'?button('accept','Accept','requests',id)+button('decline','Decline','remove',id):
  p.relation==='outgoing'?button('cancel','Cancel request','remove',id):
  button('request',p.requests?'Add friend':'Requests off','requests',id+(p.requests?'':' disabled'));
 return '<div class="social-actions" data-contact>'+messageButton(p,messages)+follow+clanInvite(p,clan)+
  button('inventory','Cards','savedFolder',id+(p.visibility.inventory?'':' disabled'))+'</div>';
}
export function playerRow(p,mine){
 const id=socialId(p);
 let control='';
 if(p.relation==='friend'||p.conversation)control=iconButton('chat',chatStatus(p,mine)||'Message '+p.name,'messages',p.id,!!chatStatus(p,mine))+count(p.unread);
 else if(p.relation==='outgoing')control=button('cancel','Cancel request','',id);
 else if(p.relation==='incoming')control=button('accept','Accept','check',id)+button('decline','Decline','',id);
 else control=iconButton('request',p.requests===false?'Not accepting friend requests':'Send friend request to '+p.name,'requests',p.id,p.requests===false);
 return '<li>'+playerButton(p)+'<span class="social-row-actions">'+control+'</span></li>';
}
export const playerList=(players,mine)=>'<ul class="social-people">'+players.map(p=>playerRow(p,mine)).join('')+'</ul>';
export const back=()=>button('back','Back','left');
export function friendCard(p,level,challenge,mine,clan){
 const id=socialId(p),friend=p.relation==='friend',pending=challenge.outgoing.find(x=>x.player===p.id)||challenge.incoming.find(x=>x.player===p.id);
 const tradeLocked=Math.min(level,p.level)<features.trading.level,duelLocked=Math.min(level,p.level)<features.pvp.level;
 const trade=button('trade',tradeLocked?'Trade · Lv '+features.trading.level:'Trade','trade',id+(tradeLocked?' disabled':''));
 const duel=challenge.matchId?button('arena','Join card battle','arena'):pending?
  button('requests','View card challenge','arena'):button('invite',duelLocked?'Card battle · Lv '+features.pvp.level:'Friendly card battle','arena',id+(duelLocked?' disabled':''));
 return '<div class="social-subhead">'+back()+'</div><div class="social-player-head">'+avatar(p)+identity(p)+'</div>'+
  '<div class="social-actions"><button type="button" class="outline" data-ranked-profile="'+escape(p.id)+'" data-profile-source="social">'+art('players')+gdText('Player profile')+'</button>'+
  button('inventory','Card inventory','savedFolder',id+(p.visibility?.inventory===false?' disabled title="Inventory is private"':''))+
  messageButton(p,mine)+clanInvite(p,clan)+(friend?trade+duel+
   button('army','Army PvP · Coming soon','lock','disabled')+
   iconButton('remove','Remove '+p.name+' from friends','remove',p.id):p.relation==='incoming'?button('accept','Accept request','requests',id)+button('decline','Decline','',id):p.relation==='outgoing'?button('cancel','Cancel request','remove',id):button('request',p.requests===false?'Requests closed':'Add friend','requests',id+(p.requests===false?' disabled title="Not accepting friend requests"':'')))+'</div>';
}
export function duelList(friends,level,duels){
 const heading='<h3>'+art('arena')+gdText('1v1 with friends','gold')+'</h3>';
 if(duels.matchId)return heading+button('arena','Join card battle','arena');
 if(!friends.length)return heading+note('Add a friend to start a duel!')+button('add','Find a friend','requests');
 return heading+note('Tap a friend to send a challenge. No Elo on the line!')+
  '<ul class="social-people duel-friends">'+friends.map(p=>{
   const incoming=duels.incoming.find(x=>x.player===p.id),sent=duels.outgoing.some(x=>x.player===p.id);
   const locked=Math.min(level,p.level)<features.pvp.level;
   const label=locked?'Lv '+features.pvp.level:sent?'Sent':incoming?'Accept':'1v1';
   const action=incoming?'data-social-action="duel-accept" data-invite="'+escape(incoming.id)+'"':'data-social-action="invite"';
   return '<li><button type="button" class="social-person" '+action+' '+socialId(p)+(sent||locked?' disabled':'')+'>'+
    avatar(p)+identity(p)+'<b>'+gdText(label,'gold')+'</b></button></li>';
  }).join('')+'</ul>';
}
export function requestsView(overview,challenge){
 const section=(name,html)=>'<section class="social-section"><h3>'+gdText(name)+'</h3>'+html+'</section>';
 const invitations=(arr,incoming)=>arr.map(x=>'<li><span class="social-identity"><strong>'+escape(x.name)+'</strong><small>'+(incoming?'Invited you to a friendly card battle':'Card battle invitation sent')+'</small></span><span class="social-row-actions">'+
 (incoming?button('duel-accept','Play','arena','data-invite="'+escape(x.id)+'"')+button('duel-decline','Decline','','data-invite="'+escape(x.id)+'"'):button('duel-cancel','Cancel','','data-invite="'+escape(x.id)+'"'))+'</span></li>').join('');
 const duels=invitations(challenge.incoming,true)+invitations(challenge.outgoing,false);
 return (challenge.matchId?button('arena','Join card battle','arena'):'')+
  (duels?section('Card battles','<ul class="social-people">'+duels+'</ul>'):'')+
  section('Received',overview.incoming.length?playerList(overview.incoming):note('No incoming friend requests.'))+
  section('Sent',overview.outgoing.length?playerList(overview.outgoing):note('No outgoing friend requests.'));
}
export function settingsView(settings){
 const setting=(key,label)=>'<label class="social-setting"><span>'+escape(label)+'</span><select data-social-setting="'+key+'">'+
 ['anyone','friends','private'].map(choice=>'<option value="'+choice+'" '+(choice===settings[key]?'selected':'')+'>'+((['messages','clanInvites','roomChat'].includes(key)?{anyone:'Everyone',friends:'Friends',private:'Off'}:{anyone:'Anyone',friends:'Friends',private:'Private'})[choice])+'</option>').join('')+'</select></label>';
 return '<fieldset class="social-settings"><legend>'+gdText('Friend requests')+'</legend><label class="social-setting"><span>Allow friend requests</span><input type="checkbox" data-social-setting="requests" '+(settings.requests?'checked':'')+'></label></fieldset>'+
 '<fieldset class="social-settings"><legend>'+art('messages')+gdText('Messages')+'</legend>'+setting('messages','Allow messages from')+
 setting('roomChat','Multiplayer chat')+'<small>Set direct messages to Everyone to chat with non-friends who also allow it.</small></fieldset>'+
 '<fieldset class="social-settings"><legend>'+gdText('Clans')+'</legend>'+setting('clanInvites','Allow clan invites from')+setting('clanProfile','Who can see my clan')+'</fieldset>'+
 '<fieldset class="social-settings"><legend>'+gdText('Who can see')+'</legend>'+setting('flexes','My card showcase')+setting('badges','My achievement badges')+setting('inventory','My full card inventory')+'</fieldset>';
}
export function findView(term){
 return '<form class="social-search" data-social-search><label for="socialFind">Find a player</label><div><input type="search" id="socialFind" maxlength="80" value="'+escape(term)+'" placeholder="Name, username or Discord ID" required>'+
 '<button type="submit" class="primary">'+ico('search')+gdText('Search')+'</button></div></form><div data-social-results></div><section class="social-section" data-social-suggestions><h3>'+gdText('Discord friends')+'</h3><div>'+note('Loading suggestions…')+'</div></section>';
}
export function discordResults(data){
 const ready=data.discordStatus==='ready',available=ready||data.discordStatus==='connect';
 return (ready?(data.players.length?playerList(data.players):note('None of your Discord friends are available to add right now.')):note(available?'Connect Discord to find friends who play GD Kingdom.':'Discord friend suggestions aren’t available for this game yet. Search for a player by name.'))+
  (available?'<form method="post" action="/api/auth/discord/friends?return_to=%2F%23friends"><button type="submit" class="outline">'+gdText(ready?'Refresh Discord friends':'Connect Discord friends')+'</button></form>':'');
}
export const chatView=p=>'<div class="social-subhead">'+back()+'<div class="social-conversation">'+avatar(p)+identity(p)+'</div></div>'+
 '<div class="social-thread" role="log" aria-label="Conversation"><div data-social-earlier></div><ol data-social-messages></ol></div>'+
 '<form class="social-compose" data-social-compose><label class="gd-text-label" for="socialMessage">Message '+escape(p.name)+'</label><textarea id="socialMessage" name="message" maxlength="1000" rows="2" placeholder="Write a message…" required></textarea><button class="primary" type="submit">'+gdText('Send')+'</button></form>';
export const inventoryView=(p,term)=>'<div class="social-subhead">'+back()+'<h3>'+escape(p.name)+'’s inventory</h3></div><form class="social-search" data-inventory-search><div><input type="search" aria-label="Search this inventory" maxlength="80" value="'+escape(term)+'" placeholder="Find a card"><button class="outline">'+gdText('Search')+'</button></div></form><div data-inventory-cards></div>';
