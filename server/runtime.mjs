import http from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import worker,{settleSeason,settleInactivePvp,settleKrillion} from '../dist/server/index.js';
import {openGameDatabase} from './sqlite.mjs';
import {createDiscordAuth,officialGuildId} from './discord.mjs';
import {createRoleLookup} from './discord-roles.mjs';
import {privateTesters} from './private-testers.mjs';
import {createBugReports} from './bug-reports.mjs';
import {activeBan,banResponse} from './ban-status.mjs';

const port=Number(process.env.PORT||8080);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT must be a valid port.');
const railway=Boolean(process.env.RAILWAY_ENVIRONMENT_ID);
if(railway&&!process.env.DISCORD_CLIENT_ID)throw Error('Set DISCORD_CLIENT_ID before starting GD Kingdom.');
const directory=process.env.RAILWAY_VOLUME_MOUNT_PATH||(railway?null:process.env.GAME_DATA_DIRECTORY);
if(!directory||!statSync(directory,{throwIfNoEntry:false})?.isDirectory()){
 throw Error('Mount a persistent game volume before starting the server.');
}
const railwayDomain=process.env.RAILWAY_PUBLIC_DOMAIN;
const location=process.env.GAME_PUBLIC_ORIGIN||(railwayDomain?'https://'+railwayDomain:railway?null:'http://localhost:'+port);
if(!location)throw Error('Set the public game domain before starting the service.');
const publicUrl=new URL(location);
if((railway&&publicUrl.protocol!=='https:')||!['http:','https:'].includes(publicUrl.protocol)||
   publicUrl.username||publicUrl.password||publicUrl.pathname!=='/'||publicUrl.search||publicUrl.hash){
 throw Error('GAME_PUBLIC_ORIGIN must be a valid origin.');
}
// Only the configured hosts can participate in a domain migration. Never build
// an authentication redirect from a Host or X-Forwarded-Host header.
const oldOrigin=process.env.GAME_LEGACY_ORIGIN;
const legacy=oldOrigin?new URL(oldOrigin):null;
if(legacy&&(legacy.protocol!=='https:'||legacy.origin!==oldOrigin||legacy.origin===publicUrl.origin)){
 throw Error('GAME_LEGACY_ORIGIN must be a separate HTTPS origin.');
}
const callbackOrigin=process.env.DISCORD_CALLBACK_ORIGIN||publicUrl.origin;
if(callbackOrigin!==publicUrl.origin&&callbackOrigin!==legacy?.origin){
 throw Error('Discord must return to the main or previous game address.');
}
const {DB,sqlite}=openGameDatabase(join(directory,'gd-lvl-battles.sqlite'));
const adminDiscordId=process.env.GAME_ADMIN_DISCORD_ID||'';
const discordRoles=createRoleLookup({token:process.env.GAME_DISCORD_ROLE_LOOKUP_TOKEN,guildId:officialGuildId,ownerId:adminDiscordId});
const ownerOnly=process.env.GAME_OWNER_ONLY==='1';
const playerLeaderboardHidden=process.env.GAME_PLAYER_LEADERBOARD_HIDDEN==='1';
const testers=privateTesters(sqlite,process.env.GAME_PRIVATE_TESTERS);
const discord=createDiscordAuth(sqlite,{origin:publicUrl.origin,callbackOrigin,clientId:process.env.DISCORD_CLIENT_ID,guildId:officialGuildId,
 friendSuggestions:process.env.DISCORD_FRIEND_SUGGESTIONS==='1',ownerOnlyDiscordId:ownerOnly?adminDiscordId:null,allowTester:testers.verify});
discord?.clearExpiredDeletions();
const deletionTimer=discord&&setInterval(()=>{
 try{discord.clearExpiredDeletions();}
 catch(error){console.error('Expired account deletion cleanup failed:',error.message);}
},60*60*1000).unref();
const reports=createBugReports(sqlite,{apiKey:process.env.RESEND_API_KEY,from:process.env.BUG_REPORT_FROM,to:process.env.BUG_REPORT_TO});
const reportTimer=reports.start();
const maintenance=sqlite.prepare('SELECT locked_at,generation,release_id,notice,notice_until FROM game_maintenance WHERE id=1');
// Advance the existing refresh counter exactly once per changed bundle, even across restarts.
const build=readFileSync(new URL('../dist/server/version',import.meta.url),'utf8');
sqlite.prepare(`UPDATE game_maintenance SET generation=generation+CASE WHEN release_id IS NOT NULL OR EXISTS(SELECT 1 FROM game_profiles) THEN 1 ELSE 0 END,
  release_id=?,notice=NULL,notice_until=NULL WHERE id=1 AND release_id IS NOT ?`).run(build,build);
const lockGame=sqlite.prepare('UPDATE game_maintenance SET locked_at=? WHERE id=1 AND locked_at IS NULL');
const openGame=sqlite.prepare('UPDATE game_maintenance SET locked_at=NULL WHERE id=1');
const refreshGame=sqlite.prepare('UPDATE game_maintenance SET generation=generation+1 WHERE id=1');
const banFor=sqlite.prepare('SELECT banned_at,banned_until FROM game_profiles WHERE owner=?');
const extendDeadlines=sqlite.prepare('UPDATE game_pvp_matches SET deadline=deadline+?, revision=revision+1 WHERE finished=0');
let arenaAccess=new AbortController();
function seasonSweep(){
 try{settleSeason(DB)}catch(error){console.error('Season payout failed:',error.message)}
}
seasonSweep();
const seasonTimer=setInterval(seasonSweep,15000).unref();
const arenaTimer=setInterval(()=>{
 if(maintenance.get().locked_at!==null)return;
 settleKrillion(DB).catch(error=>console.error('GDKrillion deadline failed:',error.message));
 settleInactivePvp(DB).catch(error=>console.error('Arena deadline update failed:',error.message));
},4000).unref();
const maintenanceResponse=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const maintenanceState=({locked_at,generation,notice,notice_until})=>({locked:locked_at!==null,generation,
 ...(notice&&notice_until>Date.now()?{notice,until:notice_until}:{})});
function manageMaintenance(request,url,owner){
 if(!owner)return maintenanceResponse({error:'Owner access required.'},403);
 if(request.method==='GET')return maintenanceResponse(maintenanceState(maintenance.get()));
 if(request.method!=='POST')return maintenanceResponse({error:'Method not supported.'},405);
 if(request.headers.get('origin')!==publicUrl.origin||request.headers.get('sec-fetch-site')==='cross-site'){
  return maintenanceResponse({error:'Open the game on this site to use admin tools.'},403);
 }
 const action=url.searchParams.get('action'),now=Date.now();
 if(action==='lock'){
  if(lockGame.run(now).changes)arenaAccess.abort();
 }
 else if(action==='refresh')refreshGame.run();
 else if(action==='warn'||action==='clear'){
  const notice=(url.searchParams.get('text')||'').trim().replace(/[\p{Cc}\p{Cf}]/gu,' ');
  if(action==='warn'&&(!notice||notice.length>160))return maintenanceResponse({error:'Use 1–160 characters.'},400);
  sqlite.prepare('UPDATE game_maintenance SET notice=?,notice_until=? WHERE id=1').run(action==='warn'?notice:null,now+600000);
 }
 else if(action==='open'){
  const {locked_at:lockedAt}=maintenance.get();
  if(lockedAt!==null){
   sqlite.exec('BEGIN IMMEDIATE');
   try{
    const pause=Math.max(0,now-lockedAt);
    extendDeadlines.run(pause);
    sqlite.prepare('UPDATE krillion_seats SET seen_at=seen_at+? WHERE seen_at>0').run(pause);
    sqlite.prepare(`UPDATE krillion_rooms SET deadline=deadline+?,revision=revision+1,
     game=json_set(game,'$.deadline',deadline+?,'$.revision',revision+1)`).run(pause,pause);
    openGame.run();
    sqlite.exec('COMMIT');
    arenaAccess=new AbortController();
   }catch(error){sqlite.exec('ROLLBACK');throw error;}
  }
 }else return maintenanceResponse({error:'Unknown maintenance action.'},400);
 return maintenanceResponse(maintenanceState(maintenance.get()));
}
const profileKey=process.env.GDK_PROFILE_API_KEY?.trim()||'';
const botAuthorization=/^[a-f0-9]{64}$/.test(profileKey)?Buffer.from('Bearer '+profileKey):null;
const privateMessage='GD Kingdom is temporarily private.';
const gateLogo='/interface-art/branding/winter-logo.webp',gateIcon='/interface-art/branding/winter-icon.png';
const privatePage=(hasTesters,restricted,notice)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GD Kingdom · Private playtest</title><link rel="icon" type="image/png" href="${gateIcon}"><style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:1rem;color:#f4fbff;background:radial-gradient(ellipse at top,#183a62,#090e20 76%);font:1rem/1.5 system-ui,sans-serif}
main{width:min(100%,31rem);padding:clamp(1rem,4vw,2rem);background:#101e38;border:1px solid #3e7299;border-radius:1.4rem;box-shadow:0 1rem 3rem #04091d66}
header{display:flex;align-items:center;gap:1rem}h1,p{margin:0}h1{font-size:clamp(1.4rem,6vw,2rem);line-height:1.2}
header img{width:clamp(3.8rem,15vw,5.6rem);height:auto}small{font-weight:750;letter-spacing:.09em;color:#80edff;text-transform:uppercase}
p{margin-top:.85rem;color:#d8e7fb}strong{color:#fff}aside{margin:1.1rem 0;padding:1rem;border-radius:.8rem;background:#09142a;font-size:.95rem}aside p:first-child{margin:0}
.notice{color:#ffde88}a{color:#93eaff;text-underline-offset:.2em}a:focus-visible{outline:3px solid #ffd45e;outline-offset:4px}
.play{display:block;text-decoration:none;background:#a6ed64;color:#132514;padding:.8rem .5rem;border-radius:.65rem;border-bottom:4px solid #64a541;font-weight:800;text-align:center}
.play:hover{background:#c1ff83}footer{text-align:center;margin-top:1rem;font-size:.9rem}
</style></head><body><main>
<header><img src="${gateLogo}" width="600" height="600" alt=""><div><small>Private playtest</small><h1>GD Kingdom</h1></div></header>
<p>Collect level cards and build a kingdom in this unofficial Geometry Dash fan game by Groksy. GD Kingdom is independent of RobTop Games and Discord.</p>
<p><strong>${privateMessage}</strong> ${hasTesters?'Only invited testers and the owner can play.':'Only the owner can play.'}</p>
${notice?'<p class="notice" role="status">'+notice+'</p>':''}${restricted?'<p class="notice">A playtest invitation is required for this Discord account.</p>':''}
<aside aria-label="Sign-in information"><p><strong>What you share</strong></p>
<p>We use your Discord ID to find your save and your name and avatar for your player profile. Server membership is optional.</p>
<p>Sign in on <strong>discord.com</strong>. Our server on Railway returns you here. GD Kingdom never asks for passwords, login codes or downloads.</p></aside>
<a class="play" href="/signin-with-discord">${hasTesters?'Tester sign-in with Discord':'Owner sign-in with Discord'}</a>
<footer><a href="/credits">Credits, contact and terms</a></footer></main></body></html>`;

function privateResponse(request,url,account){
 const status=account?403:401;
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
 if(['GET','HEAD'].includes(request.method)&&(url.pathname==='/'||url.pathname==='/index.html')){
  const reason=url.searchParams.get('discord');
  const notice=url.searchParams.has('account_deleted')?'Your account was deleted. You can create another account with this Discord account in 3 days.':
   reason==='too_new'?'Your Discord account must be at least 21 days old to play GD Kingdom.':
   reason==='cooldown'?'Wait until the 3-day cooldown ends to create a game account with this Discord account.':
   reason==='failed'?'This sign-in is invalid or expired. Close any old sign-in tabs before starting again.':
   reason==='cancelled'?'You cancelled sign-in on Discord.':'';
  headers['Content-Security-Policy']="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
  headers['Referrer-Policy']='no-referrer';
  const html=request.method==='GET'?privatePage(testers.roster(adminDiscordId).length>0,Boolean(account)||reason==='restricted',notice):null;
  return new Response(html,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 }
 return new Response(request.method==='HEAD'?null:JSON.stringify({error:privateMessage}),{
  status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}
 });
}

const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,publicUrl);
  if(url.origin!==publicUrl.origin){res.writeHead(400).end();return;}
  if(url.pathname==='/health'&&['GET','HEAD'].includes(req.method)){
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
   res.end(req.method==='HEAD'?undefined:JSON.stringify({status:'ok'}));
   return;
  }
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  const host=(req.headers.host||'').toLowerCase().replace(/:443$/,'');
  if(legacy&&host===legacy.host){
   // Keep bot reads and version polling available for existing tabs. Browsers
   // returning from Discord need to finish on the host that set the PKCE cookie.
   const read=req.method==='GET'||req.method==='HEAD';
   if(!read||!['/api/access','/api/discord/profile'].includes(url.pathname)){
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    if(!read){res.writeHead(421).end('Reload the game on its new address.');return;}
    const isCallback=url.pathname==='/api/auth/discord/callback';
    if(isCallback){
     const accepted=req.method==='GET'&&discord?.receiveRegisteredCallback(url.searchParams);
     const path=accepted?'/api/auth/discord/callback':'/?discord=failed';
     res.writeHead(303,{Location:publicUrl.origin+path}).end();return;
    }
    res.writeHead(302,{Location:url.href}).end();return;
   }
  }else if(legacy&&host!==publicUrl.host){
   res.writeHead(421,{'Cache-Control':'no-store'}).end();return;
  }
  if(legacy&&host===publicUrl.host&&publicUrl.protocol==='https:'){
   res.setHeader('Strict-Transport-Security','max-age=2592000');
  }
  const headers=new Headers(req.headers);
  headers.delete('oai-authenticated-user-id');
  const hasBody=!['GET','HEAD'].includes(req.method);
  const watchingArena=req.method==='GET'&&['/api/pvp','/api/krillion'].includes(url.pathname)&&url.searchParams.has('after');
  const watchController=watchingArena?new AbortController():null;
  if(watchController)res.once('close',()=>watchController.abort());
  const signal=watchController?AbortSignal.any([watchController.signal,arenaAccess.signal]):undefined;
  const request=new Request(url,{method:req.method,headers,signal,...(hasBody?{body:Readable.toWeb(req),duplex:'half'}:{})});
  const account=discord?.account(request);
  const owner=Boolean(account&&/^\d{17,20}$/.test(adminDiscordId)&&account.id===adminDiscordId);
  const discordEntry=discord&&(request.method==='GET'&&['/signin-with-discord','/api/auth/discord/callback'].includes(url.pathname)||
   request.method==='POST'&&['/api/auth/discord/logout','/api/auth/discord/delete-account'].includes(url.pathname));
  const denied=()=>ownerOnly&&!discordEntry&&!owner&&!testers.allowed(account?.id);
  const botProfile=url.pathname==='/api/discord/profile';
  const restricted=denied();
  const publicPageAsset=['GET','HEAD'].includes(req.method)&&[gateLogo,gateIcon,'/credits'].includes(url.pathname);
  if(botProfile&&!restricted){
   const authorization=Buffer.from(request.headers.get('authorization')||'');
   if(!botAuthorization||authorization.length!==botAuthorization.length||!timingSafeEqual(authorization,botAuthorization)){
    const status=botAuthorization?401:503;
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'});
    res.end(JSON.stringify({error:status===401?'Bot authorization required.':'The bot profile connection is unavailable.'}));
    return;
   }
   request.headers.delete('authorization');
  }
  const lockedApi=url.pathname.startsWith('/api/')&&!url.pathname.startsWith('/api/auth/')&&(!owner||url.pathname==='/api/pvp'||url.pathname==='/api/krillion');
  const lockResponse=()=>{
   const state=maintenanceState(maintenance.get());
   if(state.locked)return maintenanceResponse({error:'GD Kingdom is temporarily locked for maintenance.',maintenance:true,...state},503);
  };
  let response;
  if(url.pathname==='/api/access'&&request.method==='GET'){
   const state=maintenanceState(maintenance.get());
   const ban=account&&!restricted&&activeBan(banFor.get('discord:'+account.id));
   response=maintenanceResponse({...state,locked:state.locked&&!owner,owner,signedIn:Boolean(account),
    ...(restricted?{restricted:true}:{}),...(ban?banResponse(ban):{})});
   response.headers.set('X-GD-Build',build);
  }else if(restricted&&!publicPageAsset)response=privateResponse(request,url,account);
  else if(url.pathname==='/api/admin/maintenance')response=manageMaintenance(request,url,owner);
  else if(lockedApi)response=lockResponse();
  const view=url.searchParams.get('view');
  const friends=account&&url.pathname==='/api/social'&&view==='suggestions'?discord.friendDirectory(request):null;
  const showTestDirectory=ownerOnly&&(url.pathname==='/api/players'||url.pathname==='/api/social'||
   url.pathname==='/api/pvp'&&['ranks','friendly'].includes(view)||
   url.pathname==='/api/game'&&['profile','arcade-rankings'].includes(view));
  response??=await discord?.handle(request,url)??await worker.fetch(request,{
   DB,guestOnly:true,discordFriendStatus:friends?.status,discordFriendIds:()=>friends?.ids||[],discordRoles,discordEnabled:Boolean(discord),discordUser:account?.id,discordProfile:account?.profile,
   ...(showTestDirectory?testers.directory(adminDiscordId):{}),
   managePlaytest:discord&&((target,grant)=>{
    if(target)testers.change(target,grant,adminDiscordId);
    return {privateMode:ownerOnly,testers:testers.roster(adminDiscordId)};
   }),
   adminDiscordId,discordBotProfileAuthorized:botProfile,playerLeaderboardHidden,
   submitBugReport:reports.submit
  });
  if(watchingArena&&lockedApi&&!restricted){
   const ban=account&&activeBan(banFor.get('discord:'+account.id));
   if(denied())response=privateResponse(request,url,account);
   else response=lockResponse()??(ban?maintenanceResponse(banResponse(ban),403):response);
  }
  if(res.destroyed)return;
  const outputHeaders=Object.fromEntries(response.headers);
  if(ownerOnly)outputHeaders['cache-control']='private, no-store';
  const cookies=response.headers.getSetCookie();
  if(cookies.length)outputHeaders['set-cookie']=cookies;
  res.writeHead(response.status,outputHeaders);
  if(response.body)await pipeline(Readable.fromWeb(response.body),res);
  else res.end();
 }catch(error){
  if(res.destroyed)return;
  console.error('Game request failed:',error.message);
  if(!res.headersSent)res.writeHead(500,{'Cache-Control':'no-store'});
  res.end();
 }
});
server.listen(port,process.env.GAME_PREVIEW_LOCAL==='1'?'127.0.0.1':'0.0.0.0',()=>console.log('GD Lvl battles is listening on port '+port));
for(const signal of ['SIGTERM','SIGINT']){
 process.once(signal,()=>{clearInterval(reportTimer);clearInterval(arenaTimer);clearInterval(seasonTimer);clearInterval(deletionTimer);server.close(()=>sqlite.close());});
}
