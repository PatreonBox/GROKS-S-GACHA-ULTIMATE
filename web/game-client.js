import {packPresenceMs} from './pack-stock.js';
import {renderPlayerMenu,setupPlayerMenu} from './account-menu.js';
import {buildNotice} from './build-feedback.js';
import {setupAdminTools} from './admin-tools.js';
import {monitorGameAccess} from './game-maintenance.js';
import {renderPlayerProgress} from './player-progress-view.js';
import {setupNotifications} from './notifications.js';
import {setupFriends} from './friends.js';
import {trackPlaytime} from './playtime.js';
import {noLiferAchievement} from './playtime-rules.js';
import {hasAcceptedDisclaimer} from './disclaimer-rules.js';

const updates = typeof window !== 'undefined' && typeof BroadcastChannel === 'function'
 ? new BroadcastChannel('gdlb-online-updates') : null;
let opening;
let legacy;
let discordRequired=false;
let canAdmin=false,canCommunity=false;
export const isGameOwner=()=>canAdmin;
let banState=null;
let notifications;
let friends;
let sandbox;
let checkGameAccess;
let enablePlaytime;
let ordered = Promise.resolve();

const packPresenceRoute='/api/game?view=pack-presence';
const playtimeRoute='/api/game?view=playtime';
const packTab=typeof document!=='undefined'?crypto.randomUUID():null;
let packStockKnown=null,packPresenceTimer,packPresenceVersion=0;
function schedulePackPresence(delay=0){
 clearTimeout(packPresenceTimer);
 if(!packStockKnown||document.hidden||navigator.onLine===false)return;
 packPresenceTimer=setTimeout(async()=>{
  const version=packPresenceVersion;
  try{
   const body=JSON.stringify({tab:packTab,visible:true});
   const data=await queue(()=>document.hidden||navigator.onLine===false?undefined:
    exchange(packPresenceRoute,{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(8000)}));
   if(data&&version===packPresenceVersion){
    packStockKnown=data.packStock;
    document.dispatchEvent(new CustomEvent('gdlb-pack-stock',{detail:data}));
   }
  }catch{}
  if(version===packPresenceVersion)schedulePackPresence(packPresenceMs);
 },delay);
}
function closePackPresence(){
 packPresenceVersion++;
 clearTimeout(packPresenceTimer);
 if(!packStockKnown||sandbox)return;
 const body=new Blob([JSON.stringify({tab:packTab,visible:false})],{type:'application/json'});
 navigator.sendBeacon(packPresenceRoute,body);
}

async function exchange(url, options) {
 if(sandbox)return sandbox.request(url,options);
 const response = await fetch(url, {cache:'no-store', credentials:'same-origin', ...options});
 const result = await response.json().catch(() => ({}));
 if(result.maintenance)checkGameAccess?.();
 if(result.banned&&!response.ok){
  opening=null;
  showBan(result);
 }
 if(response.status===401&&discordRequired){
  opening=null;
  document.getElementById('gameAuthError').textContent='Your session has expired. Sign in again to continue.';
  renderAccount({signedIn:false,accountProvider:'discord',requiresSignIn:true});
 }
 if (!response.ok) throw Object.assign(Error(result.error || 'The game server is unavailable. Try again.'),{status:response.status});
 return result;
}

export function showAward(data) {
 const bonus=Boolean(data.reward?.bonus);
 const keys=Boolean(data.reward?.keys||data.keyBonus?.keys>0||data.achievementKeysReleased>0);
 const mana=Boolean(data.reward?.mana),gems=Boolean(data.reward?.gems);
 const coin=Boolean(data.reward?.coin),stars=Boolean(data.reward?.stars);
 if(bonus||keys||mana||coin||stars||gems)document.dispatchEvent(new CustomEvent('gdlb-reward-claimed',{detail:{bonus,keys,mana,coin,stars,gems}}));
}

export function gameSession() {
 if (!opening) {
  const begin = () => exchange('/api/game',{headers:{'X-Mine-Visit':'1'}});
  opening = (navigator.locks ? navigator.locks.request('gdlb-session', begin) : begin())
   .then(async data => {
    const url=new URL(location.href);
    if(data.admin&&data.signedIn&&!data.banned&&url.searchParams.has('gd-test')){
     const {createGameSandbox}=await import('./game-sandbox.js');
     sandbox=await createGameSandbox(url,data.wallet);
     data=sandbox.session;
    }
    renderAccount(data);
    showAward(data);
    return data;
   })
   .catch(error => { opening = null; throw error; });
 }
 return opening;
}

export async function wikiAction(body,signal){
 await gameSession();
 if(sandbox||banState)throw Error('Sign in to GD Kingdom to open the wiki.');
 const timeout=AbortSignal.timeout(15000);
 const data=await exchange('/api/game?view=wiki',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  signal:signal?AbortSignal.any([signal,timeout]):timeout});
 if(body.request)updates?.postMessage('wiki');
 return data;
}

export async function gameRead(view,params={},signal) {
 const initial = !opening;
 const session = await gameSession();
 if(session.banned)throw Error(session.error);
 if(session.requiresSignIn&&!session.signedIn)throw Error('Sign in with Discord to play.');
 const query=new URLSearchParams({...params,view});
 const data = initial && view === 'wallet' ? session : await exchange('/api/game?'+query,{signal});
 if (view === 'wallet') {
  renderAccount(data);
  if(data!==session)showAward(data);
 }
 if(data.banned)throw Error(data.error);
 return data[view==='gacha-activity'?'activity':view];
}

async function submit(url,body) {
 const options = {method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
 if(['pack.buy','demon.pull','admin.gacha.open','daily.reward.claim'].includes(body.action))options.keepalive=true;
 if(body.action==='mine.return'||body.action==='mine.collect')options.signal=AbortSignal.timeout(10000);
 if(body.action?.startsWith('difficulty.')&&AbortSignal.timeout)options.signal=AbortSignal.timeout(12000);
 try { return await exchange(url,options); }
 catch (error) {
  if (!(error instanceof TypeError)) throw error;
  return exchange(url,options);
 }
}

export async function arenaRequest(body,{match,after,queue,signal}={}){
 await gameSession();
 const timeout=AbortSignal.timeout(12000);
 const requestSignal=signal?AbortSignal.any([signal,timeout]):timeout;
 if(body)return exchange('/api/pvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:requestSignal});
 const query=queue?'?view=queue':match&&Number.isSafeInteger(after)?'?'+new URLSearchParams({match,after}):'';
 return exchange('/api/pvp'+query,{signal:requestSignal});
}

export async function arenaRankDistribution(){
 await gameSession();
 return exchange('/api/pvp?view=ranks',{signal:AbortSignal.timeout(12000)});
}

function queue(run) {
 const pending=ordered.then(run);
 ordered=pending.catch(()=>{});
 return pending;
}

export function gameCommand(action, args = {}, notice = 'changed', {deferReward=false,requestId=crypto.randomUUID()} = {}) {
 return queue(async()=>{
  const session=await gameSession();
  if(session.banned)throw Error(session.error);
  if(session.requiresSignIn&&!session.signedIn)throw Error('Sign in with Discord to play.');
  const input=action==='pack.buy'&&!document.hidden?{...args,presence:packTab}:args;
  const data=await submit('/api/game',{action,args:input,requestId});
  renderAccount(data);
  if(!deferReward)showAward(data);
  if(notice&&!sandbox)updates?.postMessage(notice);
  return data;
 });
}
export function broadcastArenaState(){if(!sandbox)updates?.postMessage('arena-state')}
export function onOtherTab(fn) { updates?.addEventListener('message', fn); }

export function tradeRead(view,params={}){
 const query=new URLSearchParams({view,...params});
 return exchange('/api/trades?'+query,{signal:AbortSignal.timeout(15000)});
}
export function tradeCommand(action,args){
 return queue(async()=>{
  const data=await submit('/api/trades',{action,args,requestId:crypto.randomUUID()});
  updates?.postMessage('trade');
  notifications?.refresh();
  return data;
 });
}
const searchAdminPlayers=term=>exchange('/api/admin/players?'+new URLSearchParams({q:term}),{signal:AbortSignal.timeout(15000)});
const runPlayerAdmin=(id,action,parameters)=>queue(()=>submit('/api/admin/players',{id,action,...parameters,requestId:crypto.randomUUID()}));
const playtestRoute='/api/admin/playtest';
const runPlaytestAdmin=change=>change?queue(()=>submit(playtestRoute,change)):exchange(playtestRoute,{signal:AbortSignal.timeout(10000)});
const adminArenaRoute='/api/game?view=admin-arena';
const runArenaAdmin=elo=>elo===undefined?exchange(adminArenaRoute):queue(async()=>{
 const data=await submit(adminArenaRoute,{elo,requestId:crypto.randomUUID()});
 updates?.postMessage('arena-rating');
 document.dispatchEvent(new Event('gdlb-arena-rating-changed'));
 return data;
});

function saveLinks(provider) {
 const link=document.getElementById('gameAccount');
 if(!link||!provider)return;
 const target=provider==='discord'?'/signin-with-discord':'/signin-with-chatgpt';
 link.href=target+'?return_to='+encodeURIComponent('/'+(location.hash||'#gacha'));
}

function refreshDiscordProfile() {
 const form=document.getElementById('playerProfileRefresh');
 if(!form)return;
 const params=new URLSearchParams({return_to:'/'+(location.hash||'#gacha')});
 form.action='/api/auth/discord/profile?'+params;
 form.submit();
}

const banKey=until=>Number.isFinite(until)?until:'permanent';
function showBan({error,bannedUntil}){
 if(banState===banKey(bannedUntil))return;
 renderAccount({signedIn:true,banned:true,bannedUntil,error,accountProvider:'discord',requiresSignIn:true});
}

function renderAccount({signedIn,accountProvider,requiresSignIn,wallet,playerProfile,admin,saveRevision,banned,bannedUntil,error,discordKeyBonusClaimed,
 discordMembershipVerified,achievementKeysReleased,browserSaveTransfer}) {
 const account=document.getElementById('gameAccount');
 const logout=document.getElementById('gameSignOut');
 const transfer=document.getElementById('gameTransfer');
 const status=document.getElementById('gameSaveNotice');
 const locked=banned||requiresSignIn&&!signedIn;
 const waitingForDisclaimer=Boolean(wallet&&!hasAcceptedDisclaimer(wallet));
 banState=banned?banKey(bannedUntil):null;
 discordRequired=Boolean(requiresSignIn);
 canAdmin=Boolean(signedIn&&admin&&!banned);
 canCommunity=Boolean(signedIn&&!locked&&!sandbox);
 if(!canCommunity)document.getElementById('gameCommunity')?.close();
 const questLabel=document.querySelector('[data-quest-label]');
 if(questLabel)questLabel.textContent=canCommunity?'View quests':'Sign in';
 for(const button of document.querySelectorAll('[data-open-admin]'))button.hidden=!canAdmin;
 const adminPanel=document.getElementById('adminTools');
 if(!canAdmin&&adminPanel.open)adminPanel.close();
 document.getElementById('gameBannedLogout').hidden=!(banned&&accountProvider==='discord');
 document.getElementById('gameGateIntro').hidden=Boolean(banned);
 document.getElementById('gameSignInGuide').hidden=Boolean(banned||signedIn);
 if(banned){
  const ends=Number.isFinite(bannedUntil)?' Access resumes '+new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(bannedUntil)+'.':'';
  document.getElementById('gameAuthError').textContent=error+ends;
 }
 if(wallet||locked){
  const hadStock=Boolean(packStockKnown);
  packStockKnown=locked?null:wallet.packStock;
  if(!packStockKnown){packPresenceVersion++;clearTimeout(packPresenceTimer);}
  else if(!hadStock)schedulePackPresence();
 }
 document.getElementById('kingdomWikiButton').hidden=!signedIn||locked||!!sandbox;
 document.body.dataset.account=locked?'locked':'ready';
 if(wallet||locked)enablePlaytime?.(Boolean(!locked&&!waitingForDisclaimer&&wallet&&!sandbox&&!Object.hasOwn(wallet.achievements||{},noLiferAchievement)));
 friends?.setAccount(Boolean(!sandbox&&signedIn&&!locked&&accountProvider==='discord'),wallet);
 notifications?.setAccount({signedIn:Boolean(!sandbox&&signedIn&&!locked),discord:!sandbox&&accountProvider==='discord'&&!locked,
  username:playerProfile?.username,membershipVerified:discordMembershipVerified,keyBonusClaimed:discordKeyBonusClaimed});
 document.getElementById('accountGate').hidden=!locked&&!document.body.dataset.boot;
 document.getElementById('gameMain').hidden=locked||waitingForDisclaimer;
 document.getElementById('gameGateLoading').hidden=locked||!document.body.dataset.boot;
 document.getElementById('gameAuthRetry').hidden=true;
 if(locked)for(const dialog of document.querySelectorAll('dialog[open]:not(#maintenanceGate)'))dialog.close();
 renderPlayerProgress(locked?null:wallet,saveRevision);
 if(locked||wallet){
  const keys=locked?null:wallet.demonKeys||0,paid=wallet?.achievementKeysPaid||0;
  document.dispatchEvent(new CustomEvent('gdlb-achievements',{detail:{earned:locked?null:wallet.achievements||{},saveRevision:saveRevision??0,
   pending:Boolean(wallet?.pending),keys,paid,initialKeys:achievementKeysReleased||0}}));
 }
 if(account){
  account.hidden=!locked||Boolean(banned);
  account.dataset.provider=accountProvider||'';
  saveLinks(accountProvider);
 }
 if(logout)logout.hidden=Boolean(sandbox)||accountProvider!=='discord'||!signedIn;
 renderPlayerMenu(accountProvider==='discord'&&signedIn&&!banned,playerProfile);
 if(sandbox){
  for(const id of ['openBugReport','openFriends','playerProfileRefresh','deleteAccountForm'])document.getElementById(id).hidden=true;
 }
 if(!transfer||!wallet)return;
 const receipt=wallet.legacyTransfer;
 if(receipt)transfer.hidden=true;
 if(receipt?.skipped&&status)status.textContent='Transferred save. '+receipt.skipped+' older card entries are in a browser backup.';
 if(!browserSaveTransfer){transfer.hidden=true;return;}
 legacy??=import('./legacy-game.js').then(module=>module.findLegacySave()).catch(()=>null);
 legacy.then(async saved=>{
  if(receipt&&saved?.id===receipt.id){
   const {finishLegacyTransfer}=await import('./legacy-game.js');
   await finishLegacyTransfer(receipt);
   legacy=Promise.resolve(null);
  }
  if(!transfer.disabled)transfer.hidden=Boolean(receipt)||!saved;
 }).catch(()=>{});
}

function deleteAccount(username){
 return queue(async()=>{
  if(sandbox)throw Error('Close the test save to manage your account.');
  const {availableAt}=await exchange('/api/auth/discord/delete-account',{method:'POST',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({username}),signal:AbortSignal.timeout(12000)});
  if(!Number.isSafeInteger(availableAt))throw Error('Account deletion could not be confirmed.');
  updates?.postMessage('changed');
  location.replace('/?account_deleted=1#gacha');
 });
}

async function communityCall(input){
 const request=async()=>{
  const data=await exchange('/api/game?view=community'+(input.upload?'&upload=1':''),{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify(input),signal:AbortSignal.timeout(12000)});
  if(data.wallet){
   document.dispatchEvent(new CustomEvent('gdlb-admin-wallet',{detail:data.wallet}));
   updates?.postMessage('changed');
  }
  return data;
 };
 return input.op==='chat'?request():queue(request);
}
export async function showCommunity(panel,sound){
 if(!canCommunity){buildNotice('Sign in to open quests and clans.',sound);return;}
 try{
  const {openCommunity}=await import('./community.js');
  if(canCommunity)openCommunity(panel,communityCall,sound);
 }catch(error){buildNotice(error.message,sound);}
}
export function setupGameAdmin(sound){
 document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-community]');
  if(!button)return;
  event.preventDefault();
  button.disabled=true;
  try{await showCommunity(button.dataset.community,sound)}
  finally{button.disabled=false}
 });
 setupAdminTools({sound,canOpen:()=>canAdmin,loadWallet:()=>gameRead('wallet'),searchPlayers:searchAdminPlayers,moderate:runPlayerAdmin,playtest:runPlaytestAdmin,arena:runArenaAdmin,
  market:command=>command?queue(()=>submit('/api/game?view=admin-market',command)):
   exchange('/api/game?view=admin-market',{signal:AbortSignal.timeout(10000)}),
  launch:command=>exchange('/api/game?view=launch-reset',command?{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(command)
  }:{}),
  maintenance:(action,text)=>exchange('/api/admin/maintenance'+(action?'?'+new URLSearchParams({action,...(text?{text}:{})}):''),{
   method:action?'POST':'GET',signal:AbortSignal.timeout(10000)
  }),run:async(action,args)=>{
  const cards=action.startsWith('admin.cards.');
  const data=await gameCommand(action,args,cards?'admin-cards':'changed');
  if(cards||['admin.adjust','admin.army.complete','admin.arena.infiniteCharge','admin.kingdom.max','admin.kingdom.rage','admin.kingdom.finish','admin.training.unlock','admin.cubes.unlock','admin.achievements.unlock'].includes(action))
   document.dispatchEvent(new CustomEvent('gdlb-admin-wallet',{detail:data.wallet}));
  return data;
 }});
}

if (typeof document !== 'undefined') {
 enablePlaytime=trackPlaytime({
  checkIn:(payload,current)=>queue(()=>current()?exchange(playtimeRoute,{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)
  }):null),
  leave:payload=>{if(!sandbox)navigator.sendBeacon(playtimeRoute,new Blob([JSON.stringify(payload)],{type:'application/json'}));},
  onUpdate:data=>{
   if(data.wallet){
    renderAccount(data);
    showAward(data);
    document.dispatchEvent(new CustomEvent('gdlb-settings-wallet',{detail:data.wallet}));
    updates?.postMessage('changed');
   }
   document.dispatchEvent(new CustomEvent('gdlb-playtime-progress',{detail:data}));
  }
 });
 checkGameAccess=monitorGameAccess({wasBanned:()=>banState!==null,onBan:showBan});
 checkGameAccess();
 document.addEventListener('visibilitychange',()=>document.hidden?closePackPresence():schedulePackPresence());
 window.addEventListener('pagehide',closePackPresence);
 window.addEventListener('pageshow',()=>schedulePackPresence());
 window.addEventListener('online',()=>schedulePackPresence());
 window.addEventListener('offline',closePackPresence);
 friends=setupFriends({
  inviteClan:(clan,player)=>communityCall({op:'invite',panel:'clans',clan,player}),
  read:params=>exchange('/api/social?'+new URLSearchParams(params),{signal:AbortSignal.timeout(12000)}),
  write:async body=>{
   const result=await exchange('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
   if(['request','accept','decline','cancel','remove'].includes(body.action))notifications?.refresh();
   updates?.postMessage('social');
   return result;
  },
  challenge:body=>exchange('/api/pvp?view=friendly',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)}:{signal:AbortSignal.timeout(12000)})
 });
 onOtherTab(event=>{if(event.data==='social')friends.refresh();});
 setupPlayerMenu({loadStats:()=>gameRead('profile'),loadShowcase:()=>gameRead('profile-showcase'),
  searchCards:(q,page)=>gameRead('profile-card-search',{q,page}),saveShowcase:draft=>gameCommand('profile.showcase',draft),sendReport:body=>submit('/api/game/report',body),deleteAccount,
  loadSettings:async()=>{
   const {profileHidden,shareKingdom,shareArcade,shareArmy,shareInvest,shareEconomy,rareRevealMinimum}=await gameRead('wallet');
   return {hidden:Boolean(profileHidden),shareKingdom:shareKingdom!==false,shareArcade:shareArcade!==false,shareArmy:shareArmy!==false,shareInvest:shareInvest===true,shareEconomy:shareEconomy!==false,rareRevealMinimum};
  },savePrivacy:settings=>gameCommand('profile.privacy',settings),
  saveRareReveal:async minimum=>{
   const {wallet}=await gameCommand('settings.rare-reveal',{minimum},'settings');
   document.dispatchEvent(new CustomEvent('gdlb-settings-wallet',{detail:wallet}));
  }});

 document.getElementById('playerProfileRefresh')?.addEventListener('submit',event=>{
  event.preventDefault();
  refreshDiscordProfile();
 });
 const url=new URL(location.href);
 const error=url.searchParams.get('discord');
 const profileError=url.searchParams.get('discord_profile');
 const membershipResult=url.searchParams.get('discord_membership');
 const status=document.getElementById('gameSaveNotice');
 const noticeRoute='/api/game?view=notifications&wiki=1';
 notifications=setupNotifications({membershipResult,openFriends:target=>friends.open(target),
  leave:presence=>navigator.sendBeacon(noticeRoute,new Blob([JSON.stringify({presence})],{type:'application/json'})),
  load:async presence=>{
   const data=await exchange(noticeRoute,{signal:AbortSignal.timeout(10_000),...(presence?{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({presence})
   }:{})});
   if(data.keyBonus?.keys){
    showAward(data);
    // Read the committed wallet in command order. Never add keys on the client.
    queue(async()=>{
     const wallet=await gameRead('wallet');
     document.dispatchEvent(new CustomEvent('gdlb-settings-wallet',{detail:wallet}));
     updates?.postMessage('changed');
    }).catch(()=>{});
   }
   if(presence?.mode)updates?.postMessage('notifications');
   return data;
  },mark:body=>queue(async()=>{
  const data=await submit(noticeRoute,body);
  updates?.postMessage('notifications');
  return data;
 })});
 onOtherTab(event=>{if(['notifications','trade','social'].includes(event.data))notifications.refresh();});
 if(membershipResult)url.searchParams.delete('discord_membership');
 if(url.searchParams.get('save')==='local')url.searchParams.delete('save');
 const authError=document.getElementById('gameAuthError');
 if(url.searchParams.has('account_deleted')){
  url.searchParams.delete('account_deleted');
  if(authError)authError.textContent='Your account was deleted. You can create another account with this Discord account in 7 days.';
 }
 if(error){
  url.searchParams.delete('discord');
  const until=Number(url.searchParams.get('discord_retry_at'));
  url.searchParams.delete('discord_retry_at');
  if(authError)authError.textContent=error==='too_new'?'Your Discord account must be at least 21 days old to play GD Kingdom.':
   error==='cooldown'&&Number.isFinite(until)&&until>Date.now()&&until<=Date.now()+4*24*60*60*1000?
   'You can create another account with this Discord account after '+new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(until)+'.':
   error==='cancelled'?'Discord sign-in was cancelled.':'Discord sign-in could not finish. Try again.';
 }
 if(profileError){
  url.searchParams.delete('discord_profile');
  const note=document.getElementById('playerProfileRefreshNote');
  if(note)note.textContent=profileError==='mismatch'
   ?'Discord is open to a different account. Use the account linked to this save.'
   :'Continue with Discord to load your name and avatar for this save.';
 }
 if(url.href!==location.href)history.replaceState(history.state,'',url);
 window.addEventListener('hashchange',()=>saveLinks(document.getElementById('gameAccount')?.dataset.provider));
 const transfer=document.getElementById('gameTransfer');
 transfer?.addEventListener('click',async()=>{
  transfer.disabled=true;
  status.textContent='Transferring your save…';
  try{
   const {readLegacyTransfer,finishLegacyTransfer}=await import('./legacy-game.js');
   const snapshot=await readLegacyTransfer();
   if(!snapshot){transfer.hidden=true;status.textContent='';return;}
   const data=await queue(async()=>{
    await gameSession();
    return submit('/api/game/transfer',snapshot);
   });
   transfer.hidden=true;
   await finishLegacyTransfer(data.result).catch(()=>{});
   updates?.postMessage('changed');
   location.reload();
  }catch(error){
   status.textContent=error.message;
  }finally{transfer.disabled=false;}
 });
}
