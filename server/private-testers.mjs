export function privateTesters(sqlite,setting=''){
 const handles=new Set(setting.toLowerCase().split(',').map(s=>s.trim())
  .filter(s=>/^[a-z0-9_.]{2,32}$/.test(s)).map(s=>'@'+s));
 const entry=sqlite.prepare('SELECT target,discord_id,enabled FROM game_playtest_access WHERE target=?');
 const byId=sqlite.prepare('SELECT target,enabled FROM game_playtest_access WHERE discord_id=?');
 const pin=sqlite.prepare(`INSERT INTO game_playtest_access(target,discord_id) VALUES(?,?)
  ON CONFLICT(target) DO UPDATE SET discord_id=excluded.discord_id WHERE discord_id IS NULL`);
 const edit=sqlite.prepare(`INSERT INTO game_playtest_access(target,discord_id,enabled) VALUES(?,?,?)
  ON CONFLICT(target) DO UPDATE SET enabled=excluded.enabled`);
 const all=sqlite.prepare(`SELECT a.target,a.discord_id,a.enabled,d.username,d.display_name,
   p.player_id IS NOT NULL AS saved
   FROM game_playtest_access a LEFT JOIN game_discord_profiles d ON d.discord_id=a.discord_id
   LEFT JOIN game_profiles p ON p.owner='discord:'||a.discord_id ORDER BY a.target`);
 const enabled=(target,row)=>row?.enabled==null?handles.has(target):row.enabled===1;

 function allowed(id){
  if(!id)return false;
  const rows=byId.all(id),override=rows.find(row=>row.target===id);
  return override?override.enabled===1:rows.some(row=>enabled(row.target,row));
 }
 function verify(id,username){
  if(entry.get(id)?.enabled===0)return false;
  const target='@'+username.toLowerCase(),row=entry.get(target);
  if(enabled(target,row)&&!row?.discord_id)pin.run(target,id);
  return allowed(id);
 }
 function roster(owner){
  const stored=new Map(all.all().map(row=>[row.target,row]));
  const unique=new Map();
  for(const target of new Set([...stored.keys(),...handles])){
   const row=stored.get(target),id=row?.discord_id;
   if(!enabled(target,row)||id===owner||id&&stored.get(id)?.enabled===0)continue;
   const key=id||target,username=row?.username||'';
   if(unique.has(key))continue;
   unique.set(key,{target:key,label:row?.display_name||username||target,
    username,discordId:id||null,saved:Boolean(row?.saved)});
  }
  return [...unique.values()].sort((a,b)=>a.label.localeCompare(b.label,'en',{sensitivity:'base'}));
 }
 function change(target,grant,owner){
  const isHandle=target.startsWith('@'),id=isHandle?entry.get(target)?.discord_id:null;
  const key=id||target;
  if(key===owner)return;
  edit.run(key,key.startsWith('@')?null:key,Number(grant));
 }
 return {allowed,verify,roster,change,directory(owner){
  const entries=roster(owner);
  return entries.length?{
   testRankingOwners:['discord:'+owner,...entries.filter(row=>row.discordId).map(row=>'discord:'+row.discordId)],
   pendingTestInvites:entries.filter(row=>!row.saved).map(row=>row.username||row.label.replace(/^@/,''))
  }:{};
 }};
}
