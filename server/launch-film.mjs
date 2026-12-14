// Only the production opening has a premiere. Preview never writes a receipt.
const halfDay=12*60*60*1000;
export const filmEndCard=68.4;
export function premiereMode(release,now){
 if(!Number.isFinite(release)||now<release||now>=release+2*halfDay)return null;
 return now<release+halfDay?'required':'optional';
}

export function launchFilm(sql,release,origin){
 const secure=new URL(origin).protocol==='https:';
 const cookie=secure?'__Host-gdk-premiere':'gdk-premiere';
 const cookiePattern=new RegExp('(?:^|;\\s*)'+cookie+'=([a-f0-9-]{36})(?:;|$)');
 const lookup=sql.prepare('SELECT started,finished FROM launch_film WHERE release=? AND viewer=?');
 const begin=sql.prepare('INSERT OR IGNORE INTO launch_film(release,viewer,started) VALUES(?,?,?)');
 const finish=sql.prepare('UPDATE launch_film SET finished=? WHERE release=? AND viewer=?');
 const take=sql.prepare('DELETE FROM launch_film WHERE release=? AND viewer=? AND finished IS NOT NULL');
 const purge=sql.prepare('DELETE FROM launch_film WHERE release<=?');
 let retired=false;
 function viewer(request,account,now){
  const mode=premiereMode(release,now);
  if(!mode){
   if(!retired&&now>=release+2*halfDay){purge.run(now-2*halfDay);retired=true}
   return null;
  }
  const token=cookiePattern.exec(request.headers.get('cookie')||'')?.[1];
  const guest=token?'guest:'+token:null;
  const key=account?'discord:'+account.id:guest;
  const row=key?lookup.get(release,key):null;
  if(account&&guest){
   // Bind an anonymous viewing to the first account used on this browser.
   // Signing out and switching accounts cannot reuse the receipt.
   const receipt=lookup.get(release,guest);
   if(receipt?.finished){
    begin.run(release,key,receipt.started);
    finish.run(receipt.finished,release,key);
    take.run(release,guest);
    return null;
   }
  }
  if(row?.finished)return null;
  return {key,mode,started:row?.started};
 }
 function respond(request,account,now){
  const headers=new Headers({'cache-control':'private, no-store'});
  const result=(status,data={})=>Response.json(data,{status,headers});
  if(request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('x-gdk-premiere')!=='1')return result(403);
  const action=new URL(request.url).searchParams.get('action');
  if(!['start','continue','skip'].includes(action)||now<release)return result(400);
  const state=viewer(request,account,now);
  if(!state)return result(200,{complete:true});
  let {key,started,mode}=state;
  if(action==='skip'&&mode!=='optional')return result(403);
  if(action==='continue'){
   if(!started)return result(409,{restart:true});
   // No client clock, URL parameter, seek or rehearsal can unlock early.
   const remaining=started+filmEndCard*1000-now;
   if(remaining>0)return result(409,{remaining});
  }
  if(!key){
   const token=crypto.randomUUID();
   headers.set('set-cookie',cookie+'='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+Math.ceil((release+2*halfDay-now)/1000)+(secure?'; Secure':''));
   key='guest:'+token;
  }
  if(!started)begin.run(release,key,now);
  if(action==='start')return result(200,{mode});
  finish.run(now,release,key);
  return result(200,{complete:true});
 }
 return {viewer,respond};
}
