import {recordSignup,registerCountdown,validCountdownCode} from './referrals.mjs';
import {createHash,randomBytes} from 'node:crypto';
import {accountDeletion} from './account-deletion.mjs';

const issuer='https://discord.com';
export const officialGuildId='1575128305231859732';
const callback='/api/auth/discord/callback';
const flowCookie='__Host-gdlb-discord-flow';
const sessionCookie='__Host-gdlb-discord-session';
const browserCookie='__Host-gdk-browser';
const accountLimit=5;
const flowSeconds=600;
const sessionSeconds=30*24*60*60;
const secret=()=>randomBytes(32).toString('hex');
const hash=(value,encoding='hex')=>createHash('sha256').update(value).digest(encoding);
const snowflake=value=>typeof value==='string'&&/^\d{17,20}$/.test(value);
// Use the creation timestamp in Discord's verified user ID, including on existing sessions.
export function discordAgeEligible(id,now=Date.now()){
 if(!snowflake(id))return false;
 const created=Number(BigInt(id)>>22n)+1420070400000;
 return created<=now-21*86400000;
}
const displayText=value=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,80):'';
const defaultAvatar=(id,discriminator)=>/^[0-9]{4}$/.test(discriminator)?Number(discriminator)%5:Number((BigInt(id)>>22n)%6n);
const cookie=(name,value,maxAge)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+maxAge;
const destination=value=>typeof value==='string'&&/^\/(?:#[-/\w=&]{1,160})?$/.test(value)?value:'/#gacha';

function cookieValue(request,name){
 const prefix=name+'=';
 const value=request.headers.get('cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(prefix))?.slice(prefix.length);
 return /^[a-f0-9]{64}$/.test(value||'')?value:null;
}

// The countdown runs on the single game server. Keep short-lived tab
// leases in memory and count the same account (or guest browser) once.
function waitingRoom(origin){
 const views=new Map(),people=new Map();
 function remove(key){
  const view=views.get(key);
  if(!view)return;
  views.delete(key);
  const rest=people.get(view.person)-1;
  if(rest)people.set(view.person,rest);else people.delete(view.person);
 }
 function expire(now){
  // Renewals go to the back of the Map, so stop at the first live entry.
  for(const [key,view] of views){
   if(view.until>now)break;
   remove(key);
  }
 }
 let cleanup;
 return (request,url,id,now=Date.now())=>{
  if(request.method!=='POST'||request.headers.get('origin')!==origin)return new Response(null,{status:403});
  const tab=url.searchParams.get('view');
  if(!/^[a-f0-9-]{36}$/.test(tab||''))return new Response(null,{status:400});
  const browser=cookieValue(request,browserCookie);
  const headers={'Cache-Control':'private, no-store'};
  // The title's account list issues this HttpOnly cookie even for guests.
  // Wait for that response on a first visit, never count a raw page hit.
  if(!browser&&!id)return new Response(null,{status:204,headers});
  const client=hash(browser||'account:'+id),key=client+tab;
  expire(now);
  remove(key);
  if(!url.searchParams.has('left')&&views.size<50000){
   const person=id?hash('account:'+id):client;
   views.set(key,{person,until:now+30000});
   people.set(person,(people.get(person)||0)+1);
   if(!cleanup)cleanup=setInterval(()=>{
    expire(Date.now());
    if(!views.size){clearInterval(cleanup);cleanup=null}
   },30000).unref();
  }
  return Response.json({waiting:people.size},{headers});
 };
}
function redirect(location,cookies=[]){
 const headers=new Headers({Location:location,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
 for(const value of cookies)headers.append('Set-Cookie',value);
 return new Response(null,{status:303,headers});
}

// Accept exactly one OAuth response. Never forward arbitrary provider input.
function authorizationResult(params){
 const state=params.get('state'),code=params.get('code'),error=params.get('error');
 for(const field of ['state','code','error','iss'])if(params.getAll(field).length>1)return null;
 if(!/^[a-f0-9]{64}$/.test(state||''))return null;
 // Preserve only the flow identity for a direct callback so errors go to
 // the correct in-game screen. An untrusted issuer never supplies a code.
 if(params.has('iss')&&params.get('iss')!==issuer)return {stateHash:hash(state),invalid:true};
 if(params.has('error')===params.has('code'))return null;
 if(params.has('code')&&(!code||code.length>512))return null;
 const cancelled=['access_denied','consent_required','interaction_required','login_required'].includes(error);
 return {stateHash:hash(state),code,cancelled};
}

export function createDiscordAuth(sqlite,{origin,callbackOrigin=origin,clientId,guildId,ownerOnlyDiscordId=null,allowTester,countdownActive=()=>false,friendSuggestions=false},send=fetch){
 if(!clientId)return null;
 if(!snowflake(clientId))throw Error('DISCORD_CLIENT_ID must be a Discord application ID.');
 if(guildId&&!snowflake(guildId))throw Error('The official Discord server must have a valid ID.');
 const redirectUri=callbackOrigin+callback;
 // Both hostnames terminate at this service. Keep the short-lived result in
 // memory only until the initiating browser sends its host-only flow cookie.
 // No Discord code or state is copied into the second URL, logs or database.
 const relayed=callbackOrigin!==origin;
 const pending=new Map();
 const waiting=relayed&&sqlite.prepare('SELECT token_hash,expires_at FROM game_discord_flows WHERE state_hash=? AND expires_at>?');
 function receiveRegisteredCallback(params){
  if(!relayed)return false;
  const result=authorizationResult(params),now=Date.now();
  if(!result||result.invalid)return false;
  const row=waiting.get(result.stateHash,now);
  if(!row||pending.has(row.token_hash)||pending.size>=2048)return false;
  const expires=Math.min(row.expires_at,now+60_000);
  const timer=setTimeout(()=>pending.delete(row.token_hash),expires-now).unref();
  pending.set(row.token_hash,{result,expires,timer});
  return true;
 }
 function takeResult(token,params){
  if(!relayed)return authorizationResult(params);
  if(!token||params.size)return null;
  const key=hash(token),entry=pending.get(key);
  if(!entry)return null;
  pending.delete(key);
  clearTimeout(entry.timer);
  return entry.expires>Date.now()?entry.result:null;
 }
 const inviteIdentity=id=>hash('gdkingdom/referrals/'+id);
 // Account recreation cannot earn another referral, including deletions from before this release.
 const remember=sqlite.prepare('INSERT OR IGNORE INTO game_invite_signups(identity_hash) VALUES(?)');
 for(const row of sqlite.prepare('SELECT discord_id FROM game_account_deletions').all())remember.run(inviteIdentity(row.discord_id));
 const clearFlow=()=>cookie(flowCookie,'',0);
 const accountToken=request=>cookieValue(request,sessionCookie);
 // A short-lived, session-bound list contains only friends who already play the game.
 // The access token is used once during the consent callback and never stored.
 const friendMatches=new Map();
 const deletion=accountDeletion(sqlite,{origin,account,
  forgotSessions:hashes=>{for(const key of hashes)friendMatches.delete(key);},
  clearedCookies:()=>[clearFlow(),cookie(sessionCookie,'',0)]});
 function friendDirectory(request){
  const token=accountToken(request);
  if(!friendSuggestions||!token)return {status:'unavailable',ids:[]};
  const key=hash(token),entry=friendMatches.get(key);
  if(entry?.expires>Date.now())return {status:'ready',ids:entry.ids};
  friendMatches.delete(key);
  return {status:'connect',ids:[]};
 }
 const removeSession=token=>{
  if(token)friendMatches.delete(hash(token));
  if(token)sqlite.prepare('DELETE FROM game_discord_sessions WHERE token_hash=?').run(hash(token));
 };

 // A browser key remembers only a list of names. Every switch still goes through
 // Discord, the age check and the invite list before replacing the active session.
 const pruneSlots=now=>sqlite.prepare('DELETE FROM game_browser_accounts WHERE last_verified<=?').run(now-sessionSeconds*1000);
 function hasSpace(key,id){
  const {n}=sqlite.prepare('SELECT COUNT(*) n FROM game_browser_accounts WHERE browser_hash=? AND discord_id<>?').get(key,id);
  return n<accountLimit;
 }
 function rememberLogin(key,id,now){
  sqlite.prepare(`INSERT INTO game_browser_accounts(browser_hash,discord_id,slot,last_verified)
   SELECT ?,discord_id,?,? FROM game_discord_profiles WHERE discord_id=?
   ON CONFLICT(browser_hash,discord_id) DO UPDATE SET last_verified=excluded.last_verified`)
   .run(key,secret(),now,id);
 }
 function accountList(request){
  const current=account(request),browser=cookieValue(request,browserCookie)||secret(),key=hash(browser),now=Date.now();
  pruneSlots(now);
  // Include logins made before account slots were introduced.
  if(current&&hasSpace(key,current.id))rememberLogin(key,current.id,now);
  const rows=sqlite.prepare(`SELECT s.slot,p.username,p.display_name,p.discord_id FROM game_browser_accounts s
   JOIN game_discord_profiles p USING(discord_id) WHERE browser_hash=? ORDER BY last_verified DESC`).all(key);
  const accounts=rows.map(row=>({slot:row.slot,username:row.username,name:row.display_name,active:current?.id===row.discord_id}));
  return Response.json({accounts,limit:accountLimit},{headers:{'Cache-Control':'private, no-store','Set-Cookie':cookie(browserCookie,browser,sessionSeconds)}});
 }

 function begin(request,url,profileSessionHash=null,automatic=false,membershipCheck=false,friendsCheck=false){
  const token=secret(),state=secret(),verifier=secret(),now=Date.now();
  const browser=cookieValue(request,browserCookie)||secret(),key=hash(browser);
  const selected=!profileSessionHash&&url.searchParams.get('slot');
  const targetId=selected&&sqlite.prepare('SELECT discord_id FROM game_browser_accounts WHERE browser_hash=? AND slot=? AND last_verified>?')
   .get(key,selected,now-sessionSeconds*1000)?.discord_id;
  if(selected&&!targetId)return redirect(origin+'/?discord=slot_expired');
  const ref=url.searchParams.get('ref')?.replace(/[-\s]/g,'').toLowerCase();
  const countdown=(!profileSessionHash||membershipCheck)&&countdownActive()&&
   (url.searchParams.get('countdown')==='1'||!!ref);
  const referral=!profileSessionHash&&!account(request)&&/^[0-9a-f]{20}$/.test(ref||'')?ref:null;
  if(countdown&&ref&&(!referral||!validCountdownCode(sqlite,referral)))return redirect(origin+'/?invites=invalid');
  const prior=cookieValue(request,flowCookie);
  if(prior&&relayed)takeResult(prior,new URLSearchParams());
  sqlite.prepare('DELETE FROM game_discord_flows WHERE expires_at<=? OR token_hash=?').run(now,prior?hash(prior):'');
  sqlite.prepare(`INSERT INTO game_discord_flows(token_hash,state_hash,verifier,return_to,expires_at,profile_session_hash,membership_check,friends_check,referral_code,browser_hash,selected_account,countdown)
   VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(hash(token),hash(state),verifier,destination(url.searchParams.get('return_to')),
   now+flowSeconds*1000,profileSessionHash,Number(membershipCheck),Number(friendsCheck),referral,profileSessionHash?null:key,targetId||null,Number(countdown));
  const target=new URL(issuer+'/oauth2/authorize');
  target.search=new URLSearchParams({client_id:clientId,redirect_uri:redirectUri,response_type:'code',
   scope:friendsCheck?'identify relationships.read':membershipCheck?'identify guilds.members.read':'identify',state,code_challenge:hash(verifier,'base64url'),code_challenge_method:'S256'});
  if(automatic)target.searchParams.set('prompt','none');
  if(!profileSessionHash&&(selected||url.searchParams.has('switch')))target.searchParams.set('prompt','consent');
  const cookies=[cookie(flowCookie,token,flowSeconds)];
  if(!profileSessionHash)cookies.push(cookie(browserCookie,browser,sessionSeconds));
  return redirect(target.toString(),cookies);
 }

 function beginProfileRefresh(request,url){
  if(request.headers.get('origin')!==origin)return new Response('Open the game to update your Discord profile.',{status:403});
  const active=account(request),automatic=url.searchParams.get('automatic')==='1';
  const next=origin+destination(url.searchParams.get('return_to'));
  if(!active||(automatic&&!active.profile.autoRefresh))return redirect(next);
  const sessionHash=hash(accountToken(request));
  const claimed=sqlite.prepare(`UPDATE game_discord_sessions SET profile_refresh_attempted=1
   WHERE token_hash=? AND profile_refresh_attempted=0`).run(sessionHash);
  if(automatic&&!claimed.changes)return redirect(next);
  return begin(request,url,sessionHash,automatic);
 }

 function beginMembershipCheck(request,url){
  if(request.headers.get('origin')!==origin)return new Response('Open the game to check Discord membership.',{status:403});
  const active=account(request);
  // Only an explicit countdown verification can combine first sign-in and
  // membership consent. A signed-in player stays bound to the same session.
  if(!active&&url.searchParams.get('countdown')==='1'&&countdownActive())return begin(request,url,null,false,true);
  if(!active)return redirect(origin+destination(url.searchParams.get('return_to')));
  return begin(request,url,hash(accountToken(request)),false,true);
 }

 function beginFriendSync(request,url){
  if(!friendSuggestions)return new Response('Discord friend suggestions are unavailable.',{status:404});
  if(request.headers.get('origin')!==origin)return new Response('Open Friends in the game to connect Discord.',{status:403});
  if(!account(request))return new Response('Sign in to connect Discord friends.',{status:401});
  return begin(request,url,hash(accountToken(request)),false,false,true);
 }

 async function syncFriends(request,sessionHash,token){
  friendMatches.delete(sessionHash);
  const response=await send(issuer+'/api/v10/users/@me/relationships',{
   headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(5000)
  });
  if(!response.ok)return false;
  const list=await response.json();
  if(!Array.isArray(list)||!account(request))return false;
  const ids=[...new Set(list.filter(row=>row?.type===1&&snowflake(row.id)).map(row=>row.id))];
  const matches=sqlite.prepare(`SELECT discord_id FROM game_discord_profiles
   WHERE discord_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(ids));
  const now=Date.now();
  for(const [key,entry] of friendMatches)if(entry.expires<=now)friendMatches.delete(key);
  if(friendMatches.size>=512)friendMatches.delete(friendMatches.keys().next().value);
  friendMatches.set(sessionHash,{ids:matches.map(row=>row.discord_id),expires:now+15*60_000});
  return true;
 }

 async function checkMembership(id,accessToken){
  if(sqlite.prepare('SELECT 1 FROM game_discord_key_bonus WHERE discord_id=?').get(id))return 'verified';
  try{
   const response=await send(issuer+'/api/v10/users/@me/guilds/'+guildId+'/member',{
    headers:{Authorization:'Bearer '+accessToken},redirect:'error',signal:AbortSignal.timeout(3500)
   });
   if(response.status===404)return 'not-member';
   if(!response.ok)return 'unavailable';
   const member=await response.json();
   if(typeof member.joined_at!=='string'||(member.user&&member.user.id!==id))return 'unavailable';
   if(member.pending)return 'pending';
   return 'verified';
  }catch{return 'unavailable';}
 }

 async function finish(request,url){
  const token=cookieValue(request,flowCookie),result=takeResult(token,url.searchParams);
  const flow=token&&result&&sqlite.prepare(
   'DELETE FROM game_discord_flows WHERE token_hash=? AND state_hash=? AND expires_at>? RETURNING verifier,return_to,profile_session_hash,membership_check,friends_check,referral_code,browser_hash,selected_account,countdown'
  ).get(hash(token),result.stateHash,Date.now());
  const next=new URL(flow?.return_to||'/#gacha',origin);
  const profileSession=flow?.profile_session_hash;
  const membershipOnly=Boolean(profileSession&&flow.membership_check);
  const friendsOnly=Boolean(profileSession&&flow.friends_check);
  function failed(reason){
   next.searchParams.set(friendsOnly?'discord_friends':membershipOnly?'discord_membership':profileSession?'discord_profile':'discord',reason);
   return redirect(next.href,flow?[clearFlow()]:[]);
  }
  function recreationBlocked(id){
   const until=deletion.status(id);
   if(!until)return null;
   next.searchParams.set('discord_retry_at',until);
   return failed('cooldown');
  }
  if(!flow||result.invalid)return failed('failed');
  const boundAccount=profileSession&&hash(accountToken(request)||'')===profileSession?account(request):null;
  if(profileSession&&!boundAccount)return failed('failed');
  if(result.cancelled)return failed('cancelled');
  const code=result.code;
  if(!code)return failed('failed');
  try{
   // PKCE proves this server created the auth request. The verifier never leaves the server
   // except for the authorization-code exchange with Discord.
   const exchange=await send(issuer+'/api/oauth2/token',{method:'POST',redirect:'error',
    body:new URLSearchParams({grant_type:'authorization_code',client_id:clientId,redirect_uri:redirectUri,
     code,code_verifier:flow.verifier}),signal:AbortSignal.timeout(8000)});
   if(!exchange.ok)return failed('failed');
   const {access_token,scope}=await exchange.json();
   if(typeof access_token!=='string'||!/^[\w.-]{1,4096}$/.test(access_token))return failed('failed');
   const profile=await send(issuer+'/api/v10/users/@me',{headers:{Authorization:'Bearer '+access_token},
    redirect:'error',signal:AbortSignal.timeout(8000)});
   if(!profile.ok)return failed('failed');
   const {id,username,global_name,avatar,discriminator}=await profile.json();
   const handle=displayText(username);
   if(!snowflake(id)||!handle)return failed('failed');
   if(!discordAgeEligible(id))return failed('too_new');
   if(flow.selected_account&&flow.selected_account!==id)return failed('mismatch');
   if(ownerOnlyDiscordId!==null&&id!==ownerOnlyDiscordId&&!allowTester?.(id,handle)&&!(flow.countdown&&countdownActive()))return failed('restricted');
   if(boundAccount&&boundAccount.id!==id)return failed('mismatch');
   const blocked=recreationBlocked(id);
   if(blocked)return blocked;
   if(friendsOnly){
    if(!friendSuggestions||!String(scope||'').split(' ').includes('relationships.read'))return failed('failed');
    if(!await syncFriends(request,profileSession,access_token))return failed('failed');
    next.searchParams.set('discord_friends','ready');
    return redirect(next.href,[clearFlow()]);
   }
   const membership=guildId&&flow.membership_check?await checkMembership(id,access_token):null;
   const nowBlocked=recreationBlocked(id);
   if(nowBlocked)return nowBlocked;
   if(profileSession&&!account(request))return failed('failed');
   const avatarHash=typeof avatar==='string'&&/^(?:a_)?[a-f0-9]{32}$/.test(avatar)?avatar:null;
   // Recheck the release boundary after async Discord requests, before
   // taking the SQLite write lock. A late callback gets a normal live reward.
   const session=secret(),now=Date.now(),waiting=countdownActive(now);
   sqlite.exec('BEGIN IMMEDIATE');
   try{
    if(!profileSession){
     const key=flow.browser_hash;
     const browser=cookieValue(request,browserCookie);
     if(!key||browser&&hash(browser)!==key){sqlite.exec('ROLLBACK');return failed('slot_expired');}
     pruneSlots(now);
     if(!hasSpace(key,id)){sqlite.exec('ROLLBACK');return failed('account_limit');}
     const credited=recordSignup(sqlite,inviteIdentity(id),id,flow.referral_code,now,waiting,key);
     if(waiting){
      registerCountdown(sqlite,id,now);
      if(flow.countdown&&(!flow.membership_check||flow.referral_code))next.searchParams.set('invites',flow.referral_code?(credited?'joined':'unused'):'open');
     }
    }
    // Save the single membership receipt only after all session, account
    // and browser checks pass. The normal wallet grant consumes it once.
    if(membership==='verified')sqlite.prepare('INSERT OR IGNORE INTO game_discord_key_bonus(discord_id,verified_at) VALUES(?,?)').run(id,now);
    sqlite.prepare(`INSERT INTO game_discord_profiles(discord_id,username,display_name,avatar_hash,default_avatar_index)
     VALUES(?,?,?,?,?) ON CONFLICT(discord_id) DO UPDATE SET username=excluded.username,
     display_name=excluded.display_name,avatar_hash=excluded.avatar_hash,default_avatar_index=excluded.default_avatar_index`)
     .run(id,handle,displayText(global_name)||handle,avatarHash,defaultAvatar(id,discriminator));
    if(!profileSession){
     rememberLogin(flow.browser_hash,id,now);
     sqlite.prepare('DELETE FROM game_discord_sessions WHERE expires_at<=?').run(now);
     sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at) VALUES(?,?,?)').run(hash(session),id,now+sessionSeconds*1000);
     removeSession(accountToken(request));
    }
    sqlite.exec('COMMIT');
   }catch(error){sqlite.exec('ROLLBACK');throw error}
   if(flow.membership_check)next.searchParams.set('discord_membership',membership||'unavailable');
   if(profileSession)return redirect(next.href,[clearFlow()]);
   return redirect(next.href,[clearFlow(),cookie(sessionCookie,session,sessionSeconds)]);
  }catch{
   return failed('failed');
  }
 }

 function account(request){
  const token=accountToken(request);
  if(!token)return null;
  const row=sqlite.prepare(`SELECT s.discord_id,s.profile_refresh_attempted,p.username,p.display_name,p.avatar_hash,p.default_avatar_index
   FROM game_discord_sessions s
   LEFT JOIN game_discord_profiles p ON p.discord_id=s.discord_id WHERE s.token_hash=? AND s.expires_at>?`)
   .get(hash(token),Date.now());
  if(!row||!discordAgeEligible(row.discord_id))return null;
  const avatarUrl=row.avatar_hash?`https://cdn.discordapp.com/avatars/${row.discord_id}/${row.avatar_hash}.webp?size=128`:
   `https://cdn.discordapp.com/embed/avatars/${row.default_avatar_index??defaultAvatar(row.discord_id)}.png`;
  return {id:row.discord_id,profile:{name:row.display_name||null,username:row.username||null,avatarUrl,
   ...(!row.username&&!row.profile_refresh_attempted?{autoRefresh:true}:{})}};
 }

 return {
  account,friendDirectory,receiveRegisteredCallback,clearExpiredDeletions:deletion.cleanup,
  presence:waitingRoom(origin),
  user:request=>account(request)?.id??null,
  handle(request,url){
   if(url.pathname==='/api/auth/discord/accounts'&&request.method==='GET')return accountList(request);
   if(url.pathname==='/signin-with-discord'&&request.method==='GET')return begin(request,url);
   if(url.pathname===callback&&request.method==='GET')return finish(request,url);
   if(url.pathname==='/api/auth/discord/profile'&&request.method==='POST')return beginProfileRefresh(request,url);
   if(url.pathname==='/api/auth/discord/friends'&&request.method==='POST')return beginFriendSync(request,url);
   if(url.pathname==='/api/auth/discord/membership'&&request.method==='POST'&&guildId)return beginMembershipCheck(request,url);
   if(url.pathname==='/api/auth/discord/delete-account')return deletion.handle(request);
   if(url.pathname==='/api/auth/discord/logout'&&request.method==='POST'){
    if(request.headers.get('origin')!==origin)return new Response('Open the game to sign out.',{status:403});
    removeSession(accountToken(request));
    return redirect(origin+'/#gacha',[cookie(sessionCookie,'',0)]);
   }
   return null;
  }
 };
}
