// Bind an invited Discord handle on verified OAuth login. A renamed account keeps its seat.
export function privateTesters(sqlite,setting=''){
 const handles=new Set(setting.toLowerCase().split(',').map(s=>s.trim()).filter(s=>/^[a-z0-9_.]{2,32}$/.test(s)));
 const byId=sqlite.prepare('SELECT handle FROM game_private_testers WHERE discord_id=?');
 const pin=sqlite.prepare('INSERT OR IGNORE INTO game_private_testers(handle,discord_id) VALUES(?,?)');
 const allowed=id=>handles.has(byId.get(id)?.handle);
 function verify(id,username){
  if(allowed(id))return true;
  const handle=username.toLowerCase();
  if(handles.has(handle))pin.run(handle,id);
  return allowed(id);
 }
 return {enabled:handles.size>0,allowed,verify,owners(owner){
  const owners=new Set(['discord:'+owner]);
  for(const handle of handles){
   const pinned=sqlite.prepare('SELECT discord_id FROM game_private_testers WHERE handle=?').get(handle);
   const known=pinned?[pinned]:sqlite.prepare('SELECT discord_id FROM game_discord_profiles WHERE username=? COLLATE NOCASE LIMIT 2').all(handle);
   if(known.length===1)owners.add('discord:'+known[0].discord_id);
  }
  return [...owners];
 }};
}
