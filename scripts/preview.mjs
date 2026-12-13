// Local fixture launcher. This script is never part of the public server.
import {createServer,request} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync,existsSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {openGameDatabase} from '../server/sqlite.mjs';
import {newWallet} from '../web/game-rules.js';
import {unlockAllCubes,cubeCatalog,saveCubeColors} from '../web/cube-catalog.js';
import {playerXpAtLevel} from '../web/player-progression.js';
import {disclaimerVersion} from '../web/disclaimer-rules.js';

if(process.env.RAILWAY_ENVIRONMENT_ID||process.env.RAILWAY_VOLUME_MOUNT_PATH)throw Error('Preview is for a local machine only.');
const root=resolve(import.meta.dirname,'..'),dir=join(root,'preview-saves');
process.chdir(root);
const local='127.0.0.1',backend=4180,base='http://'+local+':4173';
const people=['Groksy','Nova','Quartz','Blitz','Comet'].map((name,i)=>({
 name,port:4173+i,token:randomBytes(32).toString('hex'),account:String(1580000000000009100n+BigInt(i))
}));
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><title>GD Kingdom · Private preview</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:display;src:url('/fonts/arcade/bungee.woff2')}
body{color:#edfaff;background:#07132a;font:18px/1.45 system-ui;max-width:920px;margin:5vh auto;padding:20px}
main{border-radius:18px;overflow:hidden;border:3px solid #68e5ff;box-shadow:0 7px #0009;background:#102850}
header{background:linear-gradient(90deg,#060e29 4%,#0f21537a 65%,transparent),url('/orb/banner.webp') center right/cover;padding:38px 26px}
b{letter-spacing:1px;color:#8dffda}h1{margin:8px 0;font:clamp(22px,4vw,40px)/1.15 display,system-ui;color:#ffdd65;text-shadow:2px 3px #120708}
section{padding:8px 24px 18px}nav{display:flex;flex-wrap:wrap;gap:12px}
a{color:white;background:linear-gradient(#1fb4ff 48%,#036ddf 50%);box-shadow:0 4px #060b23,inset 0 -4px #0004;border:2px solid white;border-radius:10px;text-decoration:none;padding:13px;font:16px display,system-ui;text-shadow:2px 2px #08132a;flex:auto;text-align:center}
a:first-child{background:linear-gradient(#a2ea28 48%,#5da909 50%)}a:hover{filter:brightness(1.18)}small{color:#bddaff}
</style><main><header><b>LOCAL PLAYTEST</b><h1>GD Kingdom<br>Arcade preview</h1></header><section>
<p>Open one tab per seat. Groksy has local admin controls. Your public game and its saves stay separate.</p>
<nav>${people.map(p=>`<a href="http://127.0.0.1:${p.port}/?discord_membership=verified#battle/arcade" target="_blank" rel="noopener">${p.name}</a>`).join('')}</nav>
<p><b>Word race</b><br>Choose Puzzle → Geometry Wordle → Host race. Other tabs can join with your room code. Ready every player and start from the host tab.</p>
<p><b>Orb Roulette</b><br>Choose Fun → Orb Roulette. Play solo or open a room with up to three other seats. The test cards and currency stay on this computer.</p>
<small>Each player starts with all cube models. Comet is outside the host’s friends list so you can test access. Keep the preview window open while you play.</small>
</section></main></html>`;
const servers=[];
let child;
function stop(code=0){
 for(const server of servers){server.close();server.closeAllConnections()}
 child?.kill();process.exitCode=code;
}
async function run(){
 // Reserve all five client addresses before creating or refreshing sessions.
 for(const p of people){
  const host=local+':'+p.port;
  const server=createServer((req,res)=>{
   if(req.headers.host!==host||!/^\/(?![\\/])/.test(req.url)||
    req.headers.origin&&req.headers.origin!=='http://'+host||
    !['GET','HEAD'].includes(req.method)&&req.headers.origin!=='http://'+host||
    req.headers['sec-fetch-site']==='cross-site'&&req.headers['sec-fetch-mode']!=='navigate'){
    res.writeHead(403).end();return;
   }
   const headers={'X-Frame-Options':'DENY','Cache-Control':'private, no-store'};
   if(req.url==='/preview'){res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8'}).end(page);return}
   if(/^\/(?:signin-with-discord|api\/auth\/discord\/(?:callback|delete-account|logout)|api\/game\/report)/.test(req.url)){
    res.writeHead(403,headers).end('This feature is off in the local preview.');return;
   }
   const next=request({hostname:local,port:backend,path:req.url,method:req.method,
    headers:{...req.headers,host:local+':4173',origin:base,'sec-fetch-site':'same-origin',cookie:'__Host-gdlb-discord-session='+p.token}},r=>{
    delete r.headers['set-cookie'];res.writeHead(r.statusCode,{...r.headers,'X-Frame-Options':'DENY'});r.pipe(res);
   });
   next.on('error',()=>{if(!res.headersSent)res.writeHead(503);res.end('Preview is starting…')});
   req.pipe(next);res.on('close',()=>next.destroy());
  });
  servers.push(server);server.listen(p.port,local);await once(server,'listening');
 }
 mkdirSync(dir,{recursive:true});
 const {sqlite}=openGameDatabase(join(dir,'gd-lvl-battles.sqlite'));
 const cards=JSON.parse(readFileSync(existsSync('scripts/preview-cards.json')?'scripts/preview-cards.json':'web/data/stars/easy.json')).slice(0,8);
 sqlite.exec('BEGIN IMMEDIATE');
 try{
  for(const [i,p] of people.entries()){
   const owner='discord:'+p.account;
   p.id=sqlite.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get(owner)?.player_id;
   if(!p.id){
    p.id=randomUUID();
    const w={...newWallet(),coins:1000000,kingdom:{mana:3500},gems:500,demonKeys:150,demonBanner:{},
     playerXp:playerXpAtLevel(i===4?34:59-i*5),tutorial:{phase:'done'},disclaimerVersion,
     trainingShop:{completed:true,clears:350,totalClears:350},guideSeen:['battle-arcade','arcade','leaderboard','menu','landing','battle','training']};
    unlockAllCubes(w);w.equippedCube=cubeCatalog.find(c=>c.kit===['133','11','30','12','4'][i]).id;
    const color=['#1cc5ff','#54fa87','#aa88ff','#ff4c72','#ffd63d'][i];
    saveCubeColors(w,w.equippedCube,{primary:color,secondary:'#ffffff',glow:color,glowEnabled:true});
    sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)').run(p.id,owner,JSON.stringify(w),Date.now());
    sqlite.prepare('INSERT INTO game_discord_profiles(discord_id,username,display_name) VALUES(?,?,?)').run(p.account,p.name,p.name);
    sqlite.prepare('INSERT INTO game_discord_key_bonus(discord_id,verified_at) VALUES(?,?)').run(p.account,Date.now());
    for(const row of cards)sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)')
      .run(p.id,row[0],JSON.stringify({row,id:row[0],copies:4,holoCopies:0,antimatterCopies:0}));
    if(i>0&&i<4)sqlite.prepare('INSERT INTO game_friendships VALUES(?,?,?,1,?)')
     .run(...[people[0].id,p.id].sort(),people[0].id,Date.now());
   }
   sqlite.prepare('DELETE FROM game_discord_sessions WHERE discord_id=?').run(p.account);
   sqlite.prepare('INSERT INTO game_discord_sessions(token_hash,discord_id,expires_at,profile_refresh_attempted) VALUES(?,?,?,1)')
    .run(createHash('sha256').update(p.token).digest('hex'),p.account,Date.now()+86400000);
  }
  sqlite.exec('COMMIT');
 }finally{sqlite.close()}
 const env={GAME_PREVIEW_LOCAL:'1',GAME_ADMIN_DISCORD_ID:people[0].account,GAME_PUBLIC_ORIGIN:base,PORT:String(backend),
  GAME_DATA_DIRECTORY:dir,DISCORD_CLIENT_ID:'1570000000000000000'};
 for(const k of ['SystemRoot','PATH','TEMP','TMP','WINDIR','HOME','USERPROFILE'])if(process.env[k])env[k]=process.env[k];
 child=spawn(process.execPath,['server/runtime.mjs'],{env,stdio:['ignore','pipe','inherit']});
 child.once('exit',code=>stop(code||0));
 child.stdout.on('data',buf=>{
  if(!buf.toString().includes('is listening'))return;
  console.log('\nGD Kingdom is ready on this computer. Keep this window open.\n'+base+'/preview\nPress Ctrl+C to stop.');
  if(process.platform==='win32'&&!process.argv.includes('--no-browser'))spawn('explorer.exe',[base+'/preview'],{stdio:'ignore'}).on('error',()=>{});
 });
}
process.once('SIGINT',()=>stop());process.once('SIGTERM',()=>stop());
run().catch(e=>{console.error(e.code==='EADDRINUSE'?'Preview port busy. Close the other preview first.':e);stop(1)});
