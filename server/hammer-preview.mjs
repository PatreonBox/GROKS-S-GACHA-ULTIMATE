// The private playtest store holds authenticated ciphertext only. Both access
// credentials stay server-side. Only a verified owner session receives bytes.
export function hammerEnabled(env){
 return Boolean(env?.discordEnabled&&/^\d{17,20}$/.test(env.adminDiscordId||'')&&env.discordUser===env.adminDiscordId&&
  /^[a-f0-9]{64}:[a-f0-9]{64}$/.test(env.hammerPreview||''));
}

export async function hammerAsset(env,path){
 if(!hammerEnabled(env))return null;
 const name=/^\/owner\/hammer\/(book|03|04|set2|glamour|reel1|reel2|lounge|sleeve|extended)\.bin$/.exec(path)?.[1];
 if(!name)return null;
 const [secret,ticket]=env.hammerPreview.split(':');
 try{
  const reply=await fetch('https://gdk-hammer-vault.gimy81444.workers.dev/'+name,{
   headers:{Authorization:'Bearer '+ticket},redirect:'error',signal:AbortSignal.timeout(20000)
  });
  if(!reply.ok)return null;
  const data=new Uint8Array(await reply.arrayBuffer());
  // The art and menu packs stay sealed until opened with the owner-only chart in the game.
  if(['reel1','reel2','lounge','sleeve','extended'].includes(name))return data;
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt']);
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:new TextEncoder().encode(name)},key,data.subarray(12));
  return new Uint8Array(bytes);
 }catch{return null}
}
