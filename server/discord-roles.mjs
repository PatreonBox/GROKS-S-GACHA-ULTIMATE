const roleNames={
 owner:['owner','game owner','groks'],
 'server-owner':['server owner','guild owner'],
 admin:['admin','administrator','head admin'],
 dev:['dev','developer','game developer'],
 mod:['mod','moderator','head moderator'],
 'trial-mod':['trial mod','trial moderator'],
 youtuber:['YouTuber','YouTube','YT','GDK YouTuber','GD Kingdom YouTuber','YouTube Creator','Verified YouTuber'],
 'bug-hunter':['Bug Hunter','GDK Bug Hunter'],
 helper:['helper','staff helper'],
 'cc1-winner':['cc1 winner','cc 1 winner','creator contest 1 winner'],
 'comm-figure':['community figure','community figurehead'],
 contrib:['contributor','contrib'],
 'vip-plus':['VIP+','VIP Plus','GDK VIP+','GDK VIP Plus','GD Kingdom VIP+','GD Kingdom VIP Plus'],
 vip:['VIP','GDK VIP'],
 booster:['booster','GDK booster','server booster'],
 supporter:['supporter','early supporter'],
 'liker-minesweeper':['Minesweeper Liker'],
 'liker-chess':['Chess Liker'],
 'liker-wordle':['Wordle Liker'],
 'liker-pixel-art':['Pixel Art Liker'],
 'liker-gdkrillion':['GDKrillion Liker'],
 'liker-orb-roulette':['Orb Roulette Liker'],
 'liker-harder-easier':['Harder or Easier Liker'],
 'liker-arcade':['Arcade Liker'],
 'liker-army':['Army Liker'],
 'liker-pvp':['PvP Liker'],
 'liker-kingdom':['Kingdom Liker'],
 'liker-rhythm':['Rhythm Liker']
};
const normalize=name=>name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9+]/g,'');
const badgeByName=new Map(Object.entries(roleNames).flatMap(([key,names])=>names.map(name=>[normalize(name),key])));
const priority=Object.keys(roleNames);
function roleBadge(name){
 const key=normalize(name);
 return badgeByName.get(key)??badgeByName.get(key.replaceAll('+',''));
}

export function createRoleLookup({token,guildId,ownerId},send=fetch,now=Date.now){
 const members=new Map();
 let guild,inFlightGuild,retryGuildAt=0;
 const base='https://discord.com/api/v10/guilds/'+guildId;
 async function read(path){
  const response=await send(base+path,{headers:{Authorization:'Bot '+token},redirect:'error',signal:AbortSignal.timeout(3000)});
  if(response.status===404)return null;
  if(!response.ok)throw Error('Discord roles unavailable');
  return response.json();
 }
 async function getGuild(){
  if(guild?.expires>now()||retryGuildAt>now())return guild;
  inFlightGuild??=read('').then(value=>{
   if(!Array.isArray(value?.roles))throw Error('Missing role directory');
   guild={owner:value.owner_id,byId:new Map(value.roles.map(role=>[role.id,roleBadge(role.name)])),expires:now()+120_000};
   return guild;
  }).catch(()=>{retryGuildAt=now()+30_000;return guild}).finally(()=>{inFlightGuild=null});
  return inFlightGuild;
 }
 async function lookup(id){
  const verifiedOwner=id===ownerId?['owner']:[];
  if(!token)return {badges:verifiedOwner,unavailable:true};
  try{
   const [server,member]=await Promise.all([getGuild(),read('/members/'+id)]);
   if(member===null)return {badges:verifiedOwner};
   if(!Array.isArray(member.roles)||member.user?.id!==id)throw Error('Invalid member');
   const keys=new Set(verifiedOwner);
   if(id===server?.owner)keys.add('server-owner');
   if(member.premium_since)keys.add('booster');
   for(const roleId of member.roles)keys.add(server?.byId.get(roleId));
   if(keys.has('vip-plus'))keys.delete('vip');
   return {badges:priority.filter(key=>keys.has(key)),...(!server?{unavailable:true}:{})};
  }catch{return {badges:verifiedOwner,unavailable:true}}
 }
 return id=>{
  if(!/^\d{17,20}$/.test(id))return Promise.resolve({badges:[]});
  const cached=members.get(id);
  if(cached&&cached.expires>now())return cached.value;
  if(cached)members.delete(id);
  if(members.size>=512)members.delete(members.keys().next().value);
  const entry={expires:Infinity};
  entry.value=lookup(id).then(result=>{
   entry.expires=now()+(result.unavailable?30_000:45_000);
   return result;
  });
  members.set(id,entry);
  return entry.value;
 };
}
