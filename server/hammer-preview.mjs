import {activeBan} from './ban-status.mjs';
import {playerProgress} from '../web/player-progression.js';

export const plazaLevel=15;
const modules=new Set(['menu.js','menu.css','patterns.js','stage.js','audio.js','picker.js','training.js']
 .map(file=>'/owner/hammer-'+file));
const packs=new Map(['set2','04','reel1','reel2','lounge','sleeve','extended']
 .map(name=>['/owner/hammer/'+name+'.bin',name]));
export const rhythmModule=path=>modules.has(path);

export function hammerEnabled(env){
 return Boolean(env?.discordEnabled&&/^\d{17,20}$/.test(env.discordUser||'')&&
  /^[a-f0-9]{64}:[a-f0-9]{64}$/.test(env.hammerPreview||''));
}

// Asset requests do not go through plazaRequest. Apply the same account checks
// here, including on a cache hit or a partial request for a media pack.
export async function canUseRhythmAsset(env){
 if(!hammerEnabled(env)||!env.DB)return false;
 const {results:[row]}=await env.DB.prepare(
  "SELECT json_extract(wallet,'$.playerXp') xp,banned_at,banned_until FROM game_profiles WHERE owner=?"
 ).bind('discord:'+env.discordUser).all();
 return !!row&&!activeBan(row)&&playerProgress(row.xp).level>=plazaLevel;
}

// At most one copy per listed pack. Share concurrent downloads between players,
// retry failed downloads and discard cached entries when credentials change.
const cache=new Map();
export async function hammerAsset(env,path){
 const name=packs.get(path);
 if(!name||!await canUseRhythmAsset(env))return null;
 const hit=cache.get(name);
 if(hit?.config===env.hammerPreview&&hit.until>Date.now())return hit.pending;
 const pending=readPack(env.hammerPreview,name);
 cache.set(name,{config:env.hammerPreview,until:Date.now()+300000,pending});
 const data=await pending;
 if(!data&&cache.get(name)?.pending===pending)cache.delete(name);
 return data;
}

async function readPack(config,name){
 const [secret,ticket]=config.split(':');
 try{
  const reply=await fetch('https://gdk-hammer-vault.gimy81444.workers.dev/'+name,{
   headers:{Authorization:'Bearer '+ticket},redirect:'error',signal:AbortSignal.timeout(20000)
  });
  if(!reply.ok)return null;
  const data=new Uint8Array(await reply.arrayBuffer());
  // Art and menu packs are opened in the player using the original chart.
  if(['reel1','reel2','lounge','sleeve','extended'].includes(name))return data;
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt']);
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:new TextEncoder().encode(name)},key,data.subarray(12));
  return new Uint8Array(bytes);
 }catch{return null}
}
