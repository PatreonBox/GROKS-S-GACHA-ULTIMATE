import http from 'node:http';
import {brotliDecompressSync,gzip} from 'node:zlib';
import {promisify} from 'node:util';
import {timingSafeEqual} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import worker,{launchFilm,releaseMusic,scheduleLaunch,settleSeason,settleInactivePvp,settleKrillion} from '../dist/server/index.js';
import {openGameDatabase} from './sqlite.mjs';
import {createDiscordAuth,officialGuildId} from './discord.mjs';
import {createRoleLookup} from './discord-roles.mjs';
import {countdownInvites,inviteHost} from './referrals.mjs';
import {deliverThanksGifts} from './game-notifications.mjs';
import {privateTesters} from './private-testers.mjs';
import {createBugReports} from './bug-reports.mjs';
import {activeBan,banResponse} from './ban-status.mjs';

// Limit compression to completed game JSON. Authentication, cookies, raw
// media and long-poll waiting time are unaffected.
const compress=promisify(gzip);
const jsonRoutes=new Set(['/api/game','/api/players','/api/trades','/api/social','/api/pvp','/api/krillion']);
function acceptsGzip(header){
 return header?.split(',').some(part=>{
  const [name,quality]=part.trim().toLowerCase().split(/\s*;\s*/);
  return name==='gzip'&&(quality===undefined||Number(quality.replace(/^q\s*=\s*/,''))>0);
 });
}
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
// A scheduled launch is opt-in. Unscheduled private servers stay private.
const releaseAt=process.env.GAME_RELEASE_AT?Date.parse(process.env.GAME_RELEASE_AT):null;
if(releaseAt!==null&&(!Number.isFinite(releaseAt)||!process.env.DISCORD_CLIENT_ID))throw Error('A scheduled launch requires a valid release time and Discord sign-in.');
const privateAccess=()=>releaseAt===null?process.env.GAME_OWNER_ONLY==='1':Date.now()<releaseAt;
const trailerReady=Boolean(statSync(join('dist','music','launch-trailer.mp4'),{throwIfNoEntry:false})?.size);
const film=releaseAt!==null&&trailerReady?launchFilm(sqlite,releaseAt,publicUrl.origin):null;
const playerLeaderboardHidden=process.env.GAME_PLAYER_LEADERBOARD_HIDDEN==='1';
const testers=privateTesters(sqlite,process.env.GAME_PRIVATE_TESTERS);
const discord=createDiscordAuth(sqlite,{origin:publicUrl.origin,callbackOrigin,clientId:process.env.DISCORD_CLIENT_ID,guildId:officialGuildId,
 countdownActive:(now=Date.now())=>{checkLaunch();return launch?.status==='scheduled'&&now<releaseAt},
 friendSuggestions:process.env.DISCORD_FRIEND_SUGGESTIONS==='1',ownerOnlyDiscordId:adminDiscordId,allowTester:(id,handle)=>!privateAccess()||testers.verify(id,handle)});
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
const launch=scheduleLaunch(DB,releaseAt);
function checkLaunch(){
 if(launch?.check()){
  arenaAccess.abort();
  arenaAccess=new AbortController();
  console.log('GD Kingdom opening reset completed.');
 }
}
function runOpening(){
 try{checkLaunch()}catch(error){console.error('Opening reset pending:',error.message)}
 if(launch?.status==='scheduled')setTimeout(runOpening,Math.max(1000,Math.min(2147483647,releaseAt-Date.now()))).unref();
}
runOpening();
function sendThanks(){
 try{
  const {paid,pending}=deliverThanksGifts(DB);
  if(paid||pending)console.log('Thanks for playing! Gifts credited:',paid,'pending:',pending);
  if(!pending)return;
 }catch(error){console.error('Thanks gift payout failed:',error.message)}
 // Retry only when a wallet is at capacity or the transaction rolled back.
 setTimeout(sendThanks,60000).unref();
}
sendThanks();
function seasonSweep(){
 try{checkLaunch();settleSeason(launch?.database??DB)}catch(error){console.error('Season payout failed:',error.message)}
}
seasonSweep();
const seasonTimer=setInterval(seasonSweep,15000).unref();
const arenaTimer=setInterval(()=>{
 if(maintenance.get().locked_at!==null)return;
 try{checkLaunch()}catch{return}
 settleKrillion(launch?.database??DB).catch(error=>console.error('GDKrillion deadline failed:',error.message));
 settleInactivePvp(launch?.database??DB).catch(error=>console.error('Arena deadline update failed:',error.message));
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
const titleAssets=new Set([
 '/favicon.ico','/title/kingdom-share.jpg',
 ...releaseMusic.map(track=>track.src),'/title/launch-trailer.mp4','/title/launch-mobile.mp4','/title/launch-lite.mp4','/title/launch-hd.mp4','/title/premiere.js','/title/premiere.css','/title/lineup.js','/title/opening.js','/title/player.js','/title/festival.js','/title/festival.css','/title/invites.js','/title/invites.css','/title/celebration.js','/title/opening-victory.mp3','/assets/ui/demon-key.svg',
 '/credits','/title/credits.css','/title/menu.css','/title/menu.js','/title/background.mp4','/title/dominating-boss.mp3','/arcade-audio/music/gdk-menu.mp3',
 '/interface-art/kingdom-panel.svg','/interface-art/kingdom-print.woff2','/assets/gd-star.png','/interface-art/branding/winter-logo.webp','/interface-art/branding/winter-icon.png',
 ...['chain','shard','star','rays','ice'].map(name=>'/title/art/'+name+'.png'),
 ...['green','blue','gray'].map(name=>'/assets/ui/buttons/plate-'+name+'.webp'),
 ...['close','trade-arrows','players','exit','discord','music-on','music-off','game-play','settings-cog','card-index-book'].map(name=>'/assets/ui/'+name+'.webp')
]);
// Use the configured origin even on invite links and legacy host redirects.
const home=publicUrl.origin+'/';
const siteInfo=JSON.stringify({
 '@context':'https://schema.org','@type':'WebSite',url:home,name:'GD Kingdom',
 alternateName:['GDKingdom','Geo Dash Kingdom','GDK','Geometry Dash Kingdom']
});
const verification=process.env.GOOGLE_SITE_VERIFICATION?.trim();
const verificationTag=/^[A-Za-z0-9_-]+$/.test(verification||'')
 ?`<meta name="google-site-verification" content="${verification}">`:'';
function searchFile(request,path,privateMode){
 const robots=path==='/robots.txt';
 const body=robots
  ? 'User-agent: *\nAllow: /api/access$\nDisallow: /api/\nDisallow: /signin-with-discord\n'+(privateMode?'':'Sitemap: '+home+'sitemap.xml\n')
  : `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
 <url><loc>${home}</loc></url>
 <url><loc>${home}credits</loc></url>
</urlset>`;
 return new Response(request.method==='HEAD'?null:body,{headers:{
  'Content-Type':(robots?'text/plain':'application/xml')+'; charset=utf-8','Cache-Control':'no-cache'
 }});
}
// Only the static template is shared. Keep the public handle out of the
// social preview and never reflect arbitrary query parameters.
let titleTemplate;
async function titleScreen(request,restricted,account){
 if(!titleTemplate){
  const page=await worker.fetch(new Request(new URL('/title/index.html',request.url)),{});
  const bytes=Buffer.from(await page.arrayBuffer());
  const html=(page.headers.get('Content-Encoding')==='br'?brotliDecompressSync(bytes):bytes).toString('utf8');
  titleTemplate={headers:page.headers,status:page.status,html};
 }
 const page=titleTemplate;
 const headers=new Headers(page.headers);
 headers.delete('Content-Encoding');
 headers.delete('Content-Length');
 headers.delete('ETag');
 headers.set('Cache-Control','private, no-store');
 // The membership POST redirects to Discord for explicit consent.
 headers.set('Content-Security-Policy',"default-src 'none'; media-src 'self' blob:; img-src 'self'; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'self' https://discord.com/oauth2/authorize");
 // Keep the same-origin POST origin for the logout form, and omit external referrers.
 headers.set('Referrer-Policy','same-origin');
 if(restricted)headers.set('X-Robots-Tag','noindex, nofollow');
 const code=new URL(request.url).searchParams.get('ref')?.replace(/[-\s]/g,'').toLowerCase();
 const invite=/^[a-f0-9]{20}$/.test(code||'')&&inviteHost(sqlite,code,launch?.status==='scheduled');
 const url=publicUrl.origin+'/'+(invite?'?ref='+code:'');
 const title=invite?'GDKingdom | Friend Invite · +5 Demon Keys':'GDKingdom | A Geometry Dash Fan Game';
 const description='Gather all the levels (Including Easy-Insane and ILL Levels!) Fight with them, Play minigames with your friends! Multiplayer, Grow your kingdom!';
 const image=publicUrl.origin+'/title/kingdom-share.jpg';
 const preview=`<link rel="canonical" href="${home}">
${verificationTag}
<script type="application/ld+json">${siteInfo}</script>
<meta name="description" content="Play GD Kingdom (GDK), a free Geometry Dash fan game. Open packs, collect level cards, trade with friends and compete in multiplayer battles and minigames.">
<meta property="og:site_name" content="${publicUrl.hostname}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
${invite?'<meta name="gdk-invite" content="available">':''}`;
 let html=page.html.replace('</title>',()=>'</title>\n'+preview);
 if(invite?.username)html=html.replace('data-inviter=""',()=>`data-inviter="${invite.username}"`);
 return new Response(request.method==='HEAD'?null:html,{headers,status:restricted?(account?403:401):page.status});
}
function privateResponse(request,url,account){
 const status=account?403:401;
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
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
  const discordEntry=discord&&(request.method==='GET'&&['/signin-with-discord','/api/auth/discord/callback','/api/auth/discord/accounts'].includes(url.pathname)||
   request.method==='POST'&&['/api/auth/discord/logout','/api/auth/discord/delete-account'].includes(url.pathname));
  const serverNow=Date.now();
  const ownerOnly=releaseAt===null?privateAccess():serverNow<releaseAt;
  checkLaunch();
  const requestDB=launch?.database??DB;
  const denied=()=>ownerOnly&&!discordEntry&&!owner&&!testers.allowed(account?.id);
  const botProfile=url.pathname==='/api/discord/profile';
  const restricted=denied();
  const publicPageAsset=['GET','HEAD'].includes(req.method)&&titleAssets.has(url.pathname);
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
  const landing=['/','/index.html'].includes(url.pathname);
  const needsFilm=film&&(landing||url.pathname==='/api/access'||url.pathname==='/api/game')&&film.viewer(request,account,serverNow);
  let response;
  if(['GET','HEAD'].includes(req.method)&&(url.pathname==='/robots.txt'||(url.pathname==='/sitemap.xml'&&!ownerOnly))){
   response=searchFile(request,url.pathname,ownerOnly);
  }else if(url.pathname==='/api/launch-film'&&film){
   response=film.respond(request,account,serverNow);
  }else if(url.pathname==='/api/access'&&request.method==='GET'){
   const state=maintenanceState(maintenance.get());
   const ban=account&&!restricted&&activeBan(banFor.get('discord:'+account.id));
   response=maintenanceResponse({...state,locked:state.locked&&!owner,owner,signedIn:Boolean(account),
    ...(releaseAt!==null?{releaseAt,serverNow}:{}),
    ...(launch?{launchReset:launch.status}:{}),...(needsFilm?{premiere:needsFilm.mode}:{}),
    ...(restricted?{restricted:true}:{}),...(ban?banResponse(ban):{})});
   response.headers.set('X-GD-Build',build);
  }else if(url.pathname==='/api/launch-presence'&&launch?.status==='scheduled'){
   response=discord.presence(request,url,account?.id,serverNow);
  }else if(url.pathname==='/api/auth/discord/membership'&&request.method==='POST'&&
           url.searchParams.get('countdown')==='1'&&launch?.status==='scheduled'){
   const ban=account&&activeBan(banFor.get('discord:'+account.id));
   response=ban?maintenanceResponse(banResponse(ban),403):await discord.handle(request,url);
  }else if(url.pathname==='/api/launch-invites'&&request.method==='GET'&&launch?.status==='scheduled'){
   // An authenticated countdown account can see only its own invitation
   // list. No tester flag is granted and the gameplay gate remains unchanged.
   const invites=account&&countdownInvites(sqlite,account.id);
   response=invites?maintenanceResponse(invites):privateResponse(request,url,account);
  }else if((discord||ownerOnly)&&['GET','HEAD'].includes(req.method)&&['/','/index.html'].includes(url.pathname)&&
           (!account||restricted||needsFilm||url.searchParams.get('enter')!=='1')){
   response=await titleScreen(request,restricted,account);
   // The public countdown is a real landing page. Gameplay remains access controlled.
   if(releaseAt&&ownerOnly&&restricted&&(!account||launch?.status==='scheduled')&&!url.searchParams.has('enter')){
    response=new Response(response.body,{status:200,headers:response.headers});
   }
  }else if(needsFilm&&account&&url.pathname==='/api/game'){
   response=maintenanceResponse({error:'Watch the launch trailer first.',premiere:needsFilm.mode},403);
  }else if(restricted&&!publicPageAsset)response=privateResponse(request,url,account);
  else if(url.pathname==='/api/admin/maintenance')response=manageMaintenance(request,url,owner);
  else if(lockedApi)response=lockResponse();
  const view=url.searchParams.get('view');
  const friends=account&&url.pathname==='/api/social'&&view==='suggestions'?discord.friendDirectory(request):null;
  const showTestDirectory=ownerOnly&&(url.pathname==='/api/players'||url.pathname==='/api/social'||
   url.pathname==='/api/pvp'&&['ranks','friendly'].includes(view)||
   url.pathname==='/api/game'&&['profile','arcade-rankings'].includes(view));
  response??=await discord?.handle(request,url)??await worker.fetch(request,{
   DB:requestDB,guestOnly:true,discordFriendStatus:friends?.status,discordFriendIds:()=>friends?.ids||[],discordRoles,discordEnabled:Boolean(discord),discordUser:account?.id,discordProfile:account?.profile,
   ...(showTestDirectory?testers.directory(adminDiscordId):{}),
   managePlaytest:discord&&((target,grant)=>{
    if(target)testers.change(target,grant,adminDiscordId);
    return {privateMode:ownerOnly,testers:testers.roster(adminDiscordId)};
   }),
   adminDiscordId,
   hammerPreview:account&&(url.pathname.startsWith('/owner/hammer')||url.pathname==='/api/game'&&view==='plaza')?
    process.env.GDK_HAMMER_PREVIEW:undefined,
   discordBotProfileAuthorized:botProfile,playerLeaderboardHidden,
   submitBugReport:reports.submit
  });
  if(watchingArena&&lockedApi&&!restricted){
   const ban=account&&activeBan(banFor.get('discord:'+account.id));
   if(denied())response=privateResponse(request,url,account);
   else response=lockResponse()??(ban?maintenanceResponse(banResponse(ban),403):response);
  }
  if(res.destroyed)return;
  const outputHeaders=Object.fromEntries(response.headers);
  if(url.pathname==='/title/index.html')outputHeaders['x-robots-tag']='noindex';
  if(ownerOnly)outputHeaders['cache-control']='private, no-store';
  const cookies=response.headers.getSetCookie();
  if(cookies.length)outputHeaders['set-cookie']=cookies;
  if(jsonRoutes.has(url.pathname)&&response.status===200&&response.body&&req.method!=='HEAD'&&
     !cookies.length&&!outputHeaders['content-encoding']&&outputHeaders['content-type']?.startsWith('application/json')){
   outputHeaders.vary=outputHeaders.vary?outputHeaders.vary+', Accept-Encoding':'Accept-Encoding';
   if(acceptsGzip(req.headers['accept-encoding'])){
    const plain=Buffer.from(await response.arrayBuffer());
    let payload=plain;
    if(plain.length>=768&&!res.destroyed){
     const zipped=await compress(plain,{level:2}).catch(()=>null);
     if(zipped&&zipped.length<plain.length){payload=zipped;outputHeaders['content-encoding']='gzip'}
    }
    if(res.destroyed)return;
    outputHeaders['content-length']=String(payload.length);
    res.writeHead(response.status,outputHeaders);
    res.end(payload);return;
   }
  }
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
