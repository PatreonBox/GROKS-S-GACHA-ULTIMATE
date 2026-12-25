import {createHash} from 'node:crypto';
import {activeBan} from './ban-status.mjs';
import {GameRequestError,reject} from './game-http.mjs';

const recreationDelay=7*24*60*60*1000;
const maxConfirmationBytes=1024;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export function accountDeletion(sqlite,{origin,account,forgotSessions,clearedCookies}){
 const cooldown=sqlite.prepare('SELECT available_at FROM game_account_deletions WHERE discord_id=?');
 const discardExpired=sqlite.prepare('DELETE FROM game_account_deletions WHERE available_at<=?');
 const existing=sqlite.prepare('SELECT player_id,banned_at,banned_until FROM game_profiles WHERE owner=?');
 const status=(discordId,now=Date.now())=>{
  const until=cooldown.get(discordId)?.available_at;
  return until>now?until:null;
 };
 async function confirmation(request){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))reject('JSON required.',415);
  if(!request.body||Number(request.headers.get('content-length'))>maxConfirmationBytes)reject('Choose a valid username to confirm.',413);
  const reader=request.body.getReader(),decoder=new TextDecoder();
  let length=0,input='';
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   length+=value.byteLength;
   if(length>maxConfirmationBytes){await reader.cancel();reject('Choose a valid username to confirm.',413);}
   input+=decoder.decode(value,{stream:true});
  }
  let body;
  try{body=JSON.parse(input+decoder.decode());}catch{reject('Invalid confirmation.');}
  if(typeof body?.username!=='string'||!body.username||body.username.length>80)reject('Enter your Discord username to confirm.');
  return body.username;
 }
 function remove(current,now){
  const discordId=current.id,owner='discord:'+discordId,until=now+recreationDelay;
  sqlite.exec('BEGIN IMMEDIATE');
  let sessions;
  try{
   const record=existing.get(owner);
   if(!record)reject('Open the game to find your account.',404);
   if(activeBan(record,now))reject('This account is currently restricted.',403);
   const id=record.player_id;
   // Disband the room before a cascading deletion removes any reserved cards.
   sqlite.prepare('DELETE FROM krillion_rooms WHERE code IN (SELECT code FROM krillion_seats WHERE player_id=?)').run(id);
   sqlite.prepare(`INSERT INTO game_account_deletions(discord_id,available_at) VALUES(?,?)
    ON CONFLICT(discord_id) DO UPDATE SET available_at=excluded.available_at`).run(discordId,until);
   sqlite.prepare('DELETE FROM game_trades WHERE sender_id=? OR recipient_id=?').run(id,id);
   sqlite.prepare('DELETE FROM game_admin_player_actions WHERE admin_id=? OR player_id=?').run(id,id);
   sqlite.prepare(`UPDATE game_pvp_players SET match_id=NULL WHERE match_id IN (
    SELECT id FROM game_pvp_matches WHERE ? IN (player_a,player_c) OR ? IN (player_b,player_d))`).run(id,id);
   sqlite.prepare('DELETE FROM game_pvp_matches WHERE ? IN (player_a,player_c) OR ? IN (player_b,player_d)').run(id,id);
   sqlite.prepare('DELETE FROM game_profiles WHERE player_id=?').run(id);
   sqlite.prepare(`DELETE FROM game_discord_flows WHERE profile_session_hash IN (
    SELECT token_hash FROM game_discord_sessions WHERE discord_id=?)`).run(discordId);
   sessions=sqlite.prepare('DELETE FROM game_discord_sessions WHERE discord_id=? RETURNING token_hash').all(discordId);
   sqlite.prepare('INSERT OR IGNORE INTO game_invite_signups(identity_hash) VALUES(?)')
    .run(createHash('sha256').update('gdkingdom/referrals/'+discordId).digest('hex'));
   sqlite.prepare('DELETE FROM game_discord_profiles WHERE discord_id=?').run(discordId);
   sqlite.prepare('DELETE FROM game_bug_reports WHERE discord_id=?').run(discordId);
   sqlite.prepare('DELETE FROM game_bug_report_cooldowns WHERE discord_id=?').run(discordId);
   // Keep redemption receipts for one-time Discord rewards across account recreation.
   sqlite.prepare('DELETE FROM game_discord_key_bonus WHERE discord_id=? AND redeemed_at IS NULL').run(discordId);
   sqlite.prepare('DELETE FROM game_discord_bug_hunters WHERE discord_id=? AND redeemed_at IS NULL').run(discordId);
   sqlite.exec('COMMIT');
  }catch(error){sqlite.exec('ROLLBACK');throw error;}
  forgotSessions(sessions.map(row=>row.token_hash));
  return until;
 }
 return {
  status,
  cleanup:()=>discardExpired.run(Date.now()),
  async handle(request){
   try{
    if(request.method!=='POST')reject('Method not supported.',405);
    if(request.headers.get('origin')!==origin||request.headers.get('sec-fetch-site')==='cross-site')
     reject('Open the game on this site to manage your account.',403);
    if(!account(request))reject('Sign in with Discord to manage your account.',401);
    const username=await confirmation(request);
    const current=account(request);
    if(!current)reject('Sign in with Discord to manage your account.',401);
    if(!current.profile.username)reject('Refresh your Discord profile to confirm your username.',409);
    if(username!==current.profile.username)reject('Enter your exact Discord username to confirm.');
    const availableAt=remove(current,Date.now()),output=new Headers(headers);
    for(const cookie of clearedCookies())output.append('Set-Cookie',cookie);
    return Response.json({availableAt},{headers:output});
   }catch(error){
    if(!(error instanceof GameRequestError))throw error;
    return Response.json({error:error.message},{status:error.status,headers});
   }
  }
 };
}
