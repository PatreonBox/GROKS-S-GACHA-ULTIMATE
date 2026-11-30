const discordApi='https://discord.com/api/v10';
const roleCheckInterval=15*60*1000;
const retryInterval=60*1000;
const snowflake=value=>typeof value==='string'&&/^\d{17,20}$/.test(value);

export function createBugHunterVerification(sqlite,{guildId,bugHunterRoleId,roleLookupToken},send){
 if(bugHunterRoleId&&!snowflake(bugHunterRoleId))throw Error('GAME_DISCORD_BUG_HUNTER_ROLE_ID must be a Discord role ID.');
 const enabled=Boolean(guildId&&(bugHunterRoleId||roleLookupToken));
 const find=sqlite.prepare('SELECT checked_at,verified_at FROM game_discord_bug_hunters WHERE discord_id=?');
 const save=sqlite.prepare(`INSERT INTO game_discord_bug_hunters(discord_id,checked_at,verified_at)
  VALUES(?,?,?) ON CONFLICT(discord_id) DO UPDATE SET
  checked_at=MAX(checked_at,excluded.checked_at),verified_at=COALESCE(verified_at,excluded.verified_at)`);
 const inFlight=new Map();
 let role,roleUntil=0,lookup,retryAfter=0;

 async function botRequest(path){
  if(!roleLookupToken||Date.now()<retryAfter)return null;
  try{
   const response=await send(discordApi+'/guilds/'+guildId+path,{
    headers:{Authorization:'Bot '+roleLookupToken},redirect:'error',signal:AbortSignal.timeout(2800)
   });
   if(response.status===429){
    const seconds=Number(response.headers.get('Retry-After'))||60;
    retryAfter=Date.now()+Math.min(15*60,Math.max(1,seconds))*1000;
   }
   return response;
  }catch{return null;}
 }

 async function resolveRole(){
  if(!enabled)return null;
  if(bugHunterRoleId)return bugHunterRoleId;
  if(Date.now()<roleUntil)return role;
  if(!lookup)lookup=(async()=>{
   const response=await botRequest('/roles');
   const payload=response?.ok?await response.json().catch(()=>null):null;
   const candidates=Array.isArray(payload)?payload.filter(item=>
    snowflake(item?.id)&&item.id!==guildId&&typeof item.name==='string'&&item.name.trim().toLowerCase()==='bug hunter'):[];
   role=candidates.length===1?candidates[0].id:null;
   roleUntil=Date.now()+(role?roleCheckInterval:retryInterval);
   return role;
  })().finally(()=>{lookup=null;});
  return lookup;
 }

 function verified(id){return find.get(id)?.verified_at!=null;}

 async function verifyMember(id,member,knownRole){
  if(!enabled||verified(id)||member?.pending||!Array.isArray(member?.roles))return;
  const roleId=knownRole??await resolveRole();
  if(roleId){
   const now=Date.now();
   save.run(id,now,member.roles.includes(roleId)?now:null);
  }
 }

 async function refresh(id){
  if(!enabled||!roleLookupToken||!snowflake(id))return;
  const prior=find.get(id);
  if(prior?.verified_at!=null||Date.now()-(prior?.checked_at??0)<roleCheckInterval)return;
  let task=inFlight.get(id);
  if(!task){
   task=(async()=>{
    const roleId=await resolveRole();
    if(!roleId)return;
    const response=await botRequest('/members/'+id);
    if(response?.status===404){save.run(id,Date.now(),null);return;}
    const member=response?.ok?await response.json().catch(()=>null):null;
    if(member?.user?.id===id){
     if(member.pending){save.run(id,Date.now(),null);return;}
     await verifyMember(id,member,roleId);
    }
   })().finally(()=>inFlight.delete(id));
   inFlight.set(id,task);
  }
  return task;
 }

 return {enabled,resolveRole,verified,verifyMember,refresh};
}
