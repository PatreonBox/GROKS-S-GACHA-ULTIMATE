import http from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {statSync} from 'node:fs';
import {join} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import worker,{settleInactivePvp} from '../dist/server/index.js';
import {openGameDatabase} from './sqlite.mjs';
import {createDiscordAuth,officialGuildId} from './discord.mjs';
import {privateTesters} from './private-testers.mjs';
import {createBugReports} from './bug-reports.mjs';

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
const {DB,sqlite}=openGameDatabase(join(directory,'gd-lvl-battles.sqlite'));
const adminDiscordId=process.env.GAME_ADMIN_DISCORD_ID||'';
const ownerOnly=process.env.GAME_OWNER_ONLY==='1';
const playerLeaderboardHidden=process.env.GAME_PLAYER_LEADERBOARD_HIDDEN==='1';
const testers=privateTesters(sqlite,process.env.GAME_PRIVATE_TESTERS);
const discord=createDiscordAuth(sqlite,{origin:publicUrl.origin,clientId:process.env.DISCORD_CLIENT_ID,guildId:officialGuildId,
 ownerOnlyDiscordId:ownerOnly?adminDiscordId:null,allowTester:testers.verify,
 bugHunterRoleId:process.env.GAME_DISCORD_BUG_HUNTER_ROLE_ID?.trim(),roleLookupToken:process.env.GAME_DISCORD_ROLE_LOOKUP_TOKEN?.trim()});
if(discord?.bugHunterEnabled)discord.bugHunterRoleReady().then(ready=>{
 if(ready)console.info('Bug Hunter Discord role verification ready.');
 else console.warn('Bug Hunter Discord role is unavailable. Role verification retries on sign-in.');
}).catch(()=>console.warn('Bug Hunter Discord role verification could not initialize.'));
const reports=createBugReports(sqlite,{apiKey:process.env.RESEND_API_KEY,from:process.env.BUG_REPORT_FROM,to:process.env.BUG_REPORT_TO});
const reportTimer=reports.start();
const arenaTimer=setInterval(()=>settleInactivePvp(DB).catch(error=>{
 console.error('Arena deadline update failed:',error.message);
}),4000).unref();
const profileKey=process.env.GDK_PROFILE_API_KEY?.trim()||'';
const botAuthorization=/^[a-f0-9]{64}$/.test(profileKey)?Buffer.from('Bearer '+profileKey):null;
const privateMessage='GD Kingdom is temporarily private.';
const privatePage=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GD Kingdom · Private</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101019;color:#f2eaff;font:1rem/1.5 system-ui,sans-serif}
main{width:min(25rem,calc(100% - 5rem));padding:2rem;border:1px solid #3e3452;border-radius:1rem;background:#1c1828}
h1{margin:0;font-size:1.6rem}p{margin:0 0 1.25rem;color:#d9cbe9}a{display:inline-block;padding:.65rem 1rem;border-radius:.45rem;background:#c4a2ff;color:#170e26;font-weight:700}a:focus-visible{outline:2px solid #fff;outline-offset:3px}
</style></head><body><main><h1>GD Kingdom</h1><p>${privateMessage}</p><a href="/signin-with-discord">${testers.enabled?'Tester sign-in with Discord':'Owner sign-in with Discord'}</a></main></body></html>`;

function privateResponse(request,url,account){
 const status=account?403:401;
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
 if(['GET','HEAD'].includes(request.method)&&(url.pathname==='/'||url.pathname==='/index.html')){
  return new Response(request.method==='GET'?privatePage:null,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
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
  const headers=new Headers(req.headers);
  headers.delete('oai-authenticated-user-id');
  const hasBody=!['GET','HEAD'].includes(req.method);
  const watchingArena=req.method==='GET'&&url.pathname==='/api/pvp'&&url.searchParams.has('after');
  const watchController=watchingArena?new AbortController():null;
  if(watchController)res.once('close',()=>watchController.abort());
  const request=new Request(url,{method:req.method,headers,signal:watchController?.signal,...(hasBody?{body:Readable.toWeb(req),duplex:'half'}:{})});
  const account=discord?.account(request);
  const discordEntry=discord&&request.method==='GET'&&['/signin-with-discord','/api/auth/discord/callback'].includes(url.pathname);
  const denied=ownerOnly&&!discordEntry&&(!account||account.id!==adminDiscordId&&!testers.allowed(account.id));
  const botProfile=url.pathname==='/api/discord/profile';
  if(botProfile&&!denied){
   const authorization=Buffer.from(request.headers.get('authorization')||'');
   if(!botAuthorization||authorization.length!==botAuthorization.length||!timingSafeEqual(authorization,botAuthorization)){
    const status=botAuthorization?401:503;
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'});
    res.end(JSON.stringify({error:status===401?'Bot authorization required.':'The bot profile connection is unavailable.'}));
    return;
   }
   request.headers.delete('authorization');
  }
  const response=denied?privateResponse(request,url,account):await discord?.handle(request,url)??await worker.fetch(request,{
   DB,guestOnly:true,discordEnabled:Boolean(discord),discordUser:account?.id,discordProfile:account?.profile,
   discordBugHunterEnabled:discord?.bugHunterEnabled,verifyDiscordBugHunter:discord?.refreshBugHunter,
   ...(ownerOnly&&testers.enabled&&(url.pathname==='/api/players'||url.pathname==='/api/pvp'&&url.searchParams.get('view')==='ranks'||url.pathname==='/api/game'&&url.searchParams.get('view')==='profile')?testers.directory(adminDiscordId):{}),
   adminDiscordId,discordBotProfileAuthorized:botProfile,playerLeaderboardHidden,
   submitBugReport:reports.submit
  });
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
server.listen(port,'0.0.0.0',()=>console.log('GD Lvl battles is listening on port '+port));
for(const signal of ['SIGTERM','SIGINT']){
 process.once(signal,()=>{clearInterval(reportTimer);clearInterval(arenaTimer);server.close(()=>sqlite.close());});
}
