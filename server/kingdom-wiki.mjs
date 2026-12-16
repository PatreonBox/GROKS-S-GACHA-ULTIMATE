import {reject,isUuid} from './game-http.mjs';
import {wikiTopics,wikiCubes} from '../web/wiki-topics.js';
import {activeBan} from './ban-status.mjs';

// All checks and writes for a request share a single SQLite transaction.
// The public catalogue never supplies vault cards, including to the owner.
const idOK=n=>Number.isSafeInteger(n)&&n>0;
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const unavailable=()=>reject('This wiki page is unavailable.',404);
const privatePage=(sql,player,key,secrets)=>{
 const id=Number(key.slice(5));
 const row=secrets.get(id);
 if(!row||key!=='card/'+id)return null;
 const copy=sql.prepare("SELECT 1 ok FROM game_cards WHERE player_id=? AND level_id=? AND json_extract(card,'$.copies')>0").get(player,id);
 return copy?row:null;
};
const publicName=alias=>`CASE WHEN ${alias}.owner IS NULL THEN 'Former player'
 WHEN json_extract(${alias}.wallet,'$.profileHidden')=1 THEN 'Private player'
 ELSE COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),NULLIF(g.alias,''),'GD player') END`;
const joins=who=>` LEFT JOIN game_profiles p ON p.player_id=${who}
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores g ON g.player_id=p.player_id `;
const writes=new Set(['create','edit','restore','post','accept','remove','vote','report','dismiss','protect','hide','redact','task','save']);
const send=(sql,player,event,target,now)=>sql.prepare("INSERT INTO game_notifications(player_id,kind,created_at,wiki_event,wiki_target) VALUES(?,'discord-key-bonus',?,?,?)").run(player,now,event,target);
export function welcomeWiki(db,player){
 return db.immediate(sql=>{
  if(sql.prepare('SELECT announced FROM wiki_readers WHERE player=?').get(player)?.announced)return;
  sql.prepare('INSERT OR IGNORE INTO wiki_readers(player) VALUES(?)').run(player);
  if(sql.prepare('UPDATE wiki_readers SET announced=1 WHERE player=? AND announced=0').run(player).changes)
   send(sql,player,'wiki-launch','home',Date.now());
 });
}

export function wikiRequest(sql,owner,admin,input,{secrets,cardIds}){
 if(!owner)reject('Sign in with GD Kingdom first.',401);
 const me=sql.prepare(`SELECT p.player_id id,p.banned_at,p.banned_until,coalesce(d.display_name,d.username,g.alias,'GD player') name,
 json_extract(p.wallet,'$.equippedCube') cube FROM game_profiles p LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores g ON g.player_id=p.player_id WHERE p.owner=?`).get(owner);
 if(!me)reject('Sign in to open the wiki.',401);
 if(activeBan(me))reject('Account unavailable.',403);
 if(!input||typeof input!=='object'||Array.isArray(input))reject('Choose a wiki action.');
 const player=me.id,now=Date.now(),{action,request}=input;
 if(['owner','author','admin','player','playerId','name','scope','role'].some(k=>Object.hasOwn(input,k)))reject('Your game account supplies your identity.');
 const mutate=writes.has(action);
 if(mutate&&!isUuid(request))reject('Try the action again.');
 if(!mutate&&!['boot','read','history','check'].includes(action))reject('Unknown wiki action.');
 const mine=key=>privatePage(sql,player,key,secrets);
 const owned=()=>[...secrets.keys()].map(id=>mine('card/'+id)).filter(Boolean);
 const vaultOnly=key=>key==='secret-vault'||(key.startsWith('card/')&&secrets.has(Number(key.slice(5))));
 const allowed=key=>key==='secret-vault'?owned().length>0:!vaultOnly(key)||!!mine(key);
 const checkAdmin=()=>{if(!admin)reject('Only the game owner can moderate this page.',403)};
 const posting=value=>{
  if(!idOK(value))unavailable();
  const p=sql.prepare('SELECT * FROM wiki_posts WHERE id=? AND topic=? AND removed=0').get(value,topic);
  if(!p)unavailable();
  return p;
 };
 const previous=mutate&&sql.prepare('SELECT topic FROM wiki_tokens WHERE player=? AND request=?').get(player,request);
 let topic=input.topic;
 if(action==='create')topic=previous?.topic||'community/'+crypto.randomUUID();
 const hasTopic=!['boot','task','check'].includes(action);
 if(hasTopic&&(typeof topic!=='string'||topic.length>64||!allowed(topic)))unavailable();
 if(topic==='secret-vault'&&!['save','read'].includes(action))unavailable();
 const scope=hasTopic&&vaultOnly(topic)?Number(topic.slice(5))||-1:0;
 if(action==='check')return {owned:owned().map(r=>r[0])};
 if(action==='boot'){
  const state=sql.prepare('SELECT tasks FROM wiki_readers WHERE player=?').get(player);
  const saved=sql.prepare('SELECT s.topic FROM wiki_saved s LEFT JOIN wiki_pages a ON a.topic=s.topic WHERE s.player=? AND coalesce(a.hidden,0)=0 ORDER BY s.saved_at,s.rowid').all(player).map(s=>s.topic).filter(allowed);
  const articles=sql.prepare(`SELECT a.topic,a.title,e.intro,a.updated FROM wiki_pages a JOIN wiki_edits e USING(topic,version)
    WHERE a.title IS NOT NULL AND a.hidden=0 AND a.scope=0 AND e.removed=0 ORDER BY a.updated DESC`).all();
  const questions=sql.prepare(`SELECT w.topic,w.id,w.text,w.created,${publicName('p')} author FROM wiki_posts w JOIN wiki_pages a ON w.topic=a.topic
    ${joins('w.owner')} WHERE w.question=1 AND w.removed=0 AND w.accepted IS NULL AND a.scope=0 AND a.hidden=0 ORDER BY w.id DESC LIMIT 30`).all();
  const recent=sql.prepare(`SELECT a.topic,a.updated,e.reason,${publicName('p')} author FROM wiki_pages a JOIN wiki_edits e USING(topic,version)
    ${joins('e.author')} WHERE a.hidden=0 AND e.removed=0 AND a.scope=0 ORDER BY a.updated DESC LIMIT 15`).all();
  const flags=admin?sql.prepare('SELECT topic,post,count(*) reports FROM wiki_flags GROUP BY topic,post ORDER BY max(created) DESC').all().filter(f=>allowed(f.topic)):[];
  const hidden=admin?sql.prepare('SELECT topic,title FROM wiki_pages WHERE hidden=1 AND scope=0').all():[];
  return {me:{name:me.name,cube:me.cube,admin:!!admin},saved,tasks:state?.tasks||0,owned:owned(),articles,questions,recent,flags,hidden};
 }
 let page=hasTopic&&sql.prepare('SELECT * FROM wiki_pages WHERE topic=?').get(topic);
 if(hasTopic){
  if(page?.hidden&&(!admin||!['hide','read','history','edit'].includes(action)))unavailable();
  if(!page&&action!=='create'&&!wikiTopics.includes(topic)&&!wikiCubes.includes(topic)&&
      !(topic.startsWith('card/')&&topic==='card/'+Number(topic.slice(5))&&cardIds.has(Number(topic.slice(5)))))unavailable();
  if(page&&page.scope!==scope)unavailable();
  if(previous&&previous.topic!==topic)reject('Refresh the page before trying again.',409);
 }
 function plain(v,min,max){
  if(typeof v!=='string')reject('Enter plain text.');
  const s=v.normalize('NFC').replace(/\r\n?/g,'\n').trim();
  if(s.length<min||s.length>max||/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(s))reject('Use '+min+'–'+max+' plain text characters.');
  if(/(?:https?:\/\/|www\.|discord\.gg\/|<\s*\/?\s*[a-z!][^>]*>|@everyone|@here)/i.test(s))reject('Please leave out links, markup and mass mentions.');
  const key=normalize(s);
  for(const [id,row] of secrets){
   if(topic==='card/'+id)continue;
   const title=normalize(row[1]);
   if(key.includes(String(id))||title.length>=5&&key.includes(title))reject('Keep vault details on the matching owned card page.');
  }
  return s;
 }
 if(mutate&&!previous){
  sql.prepare('INSERT OR IGNORE INTO wiki_readers(player) VALUES(?)').run(player);
  const account=sql.prepare('SELECT * FROM wiki_readers WHERE player=?').get(player);
  if(now-account.window_start>=60000)sql.prepare('UPDATE wiki_readers SET window_start=?,writes=0 WHERE player=?').run(now,player);
  const cost=['edit','restore','create'].includes(action)?6:action==='post'?3:1;
  if(!sql.prepare('UPDATE wiki_readers SET writes=writes+? WHERE player=? AND writes+?<=60').run(cost,player,cost).changes)reject('Take a short break and try again in a minute.',429);
  if(page?.locked&&!admin&&['edit','post','restore'].includes(action))reject('This page is protected by the owner.',403);
  if(action==='create'){
   const title=plain(input.title,4,72).replace(/\s+/g,' ');
   if(sql.prepare('SELECT 1 FROM wiki_pages WHERE lower(title)=lower(?) AND hidden=0').get(title))reject('A guide already has that name.',409);
   sql.prepare('INSERT INTO wiki_pages(topic,title) VALUES(?,?)').run(topic,title);
  }else if(hasTopic&&!page&&['post','edit','protect','report'].includes(action)){
   sql.prepare('INSERT INTO wiki_pages(topic,scope) VALUES(?,?)').run(topic,scope);
  }
  if(action==='task'){
   if(!Number.isInteger(input.index)||input.index<0||input.index>5||typeof input.on!=='boolean')reject('Choose a starter goal.');
   const flag=1<<input.index;
   sql.prepare('UPDATE wiki_readers SET tasks=(tasks & ?) | ? WHERE player=?').run(~flag,input.on?flag:0,player);
  }else if(action==='save'){
   if(typeof input.on!=='boolean')reject('Choose a save action.');
   if(input.on)sql.prepare('INSERT OR IGNORE INTO wiki_saved(player,topic,saved_at) VALUES(?,?,?)').run(player,topic,now);
   else sql.prepare('DELETE FROM wiki_saved WHERE player=? AND topic=?').run(player,topic);
  }else if(['edit','create','restore'].includes(action)){
   const version=page?.version||0;
   if(input.base!==version)reject('Someone else edited this page. Copy your draft, then reload the latest version.',409);
   const src=action==='restore'?sql.prepare('SELECT intro,body FROM wiki_edits WHERE topic=? AND version=? AND removed=0').get(topic,idOK(input.version)?input.version:0):input;
   if(!src)unavailable();
   const intro=plain(src.intro,5,320),body=plain(src.body,20,5000);
   const reason=action==='restore'?'Restored revision '+input.version:plain(input.reason,2,140);
   sql.prepare('INSERT INTO wiki_edits(topic,version,author,intro,body,reason,created) VALUES(?,?,?,?,?,?,?)').run(topic,version+1,player,intro,body,reason,now);
   sql.prepare('UPDATE wiki_pages SET version=version+1,updated=? WHERE topic=?').run(now,topic);
  }else if(action==='post'){
   const text=plain(input.text,2,900);
   const parent=input.parent==null?null:posting(input.parent);
   if(parent?.parent)reject('Reply to the original thread.');
   const id=sql.prepare('INSERT INTO wiki_posts(topic,owner,parent,question,text,created) VALUES(?,?,?,?,?,?)').run(topic,player,parent?.id||null,!parent&&input.question===true?1:0,text,now).lastInsertRowid;
   if(!scope&&parent?.owner&&parent.owner!==player)send(sql,parent.owner,'wiki-reply',topic+'~'+parent.id,now);
  }else if(action==='vote'){
   const p=posting(input.post);
   if(p.owner===player||typeof input.on!=='boolean')reject('Vote on another player’s contribution.');
   sql.prepare(input.on?'INSERT OR IGNORE INTO wiki_votes(post,player) VALUES(?,?)':'DELETE FROM wiki_votes WHERE post=? AND player=?').run(p.id,player);
  }else if(action==='accept'){
   const answer=posting(input.post),parent=posting(answer.parent);
   if(!parent.question||parent.owner!==player&&!admin)reject('Only the asker or owner can resolve this question.',403);
   if(parent.accepted!==answer.id&&!scope&&answer.owner&&answer.owner!==player)send(sql,answer.owner,'wiki-solved',topic+'~'+parent.id,now);
   sql.prepare('UPDATE wiki_posts SET accepted=? WHERE id=?').run(answer.id,parent.id);
  }else if(action==='remove'){
   const p=posting(input.post);
   if(p.owner!==player)checkAdmin();
   sql.prepare("UPDATE wiki_posts SET removed=1,text='' WHERE id=?").run(p.id);
   sql.prepare('UPDATE wiki_posts SET accepted=NULL WHERE accepted=?').run(p.id);
   sql.prepare('DELETE FROM wiki_flags WHERE topic=? AND post=?').run(topic,p.id);
  }else if(action==='report'||action==='dismiss'){
   const post=input.post===0?0:posting(input.post).id;
   if(action==='report')sql.prepare('INSERT OR IGNORE INTO wiki_flags(topic,post,reporter,created) VALUES(?,?,?,?)').run(topic,post,player,now);
   else{checkAdmin();sql.prepare('DELETE FROM wiki_flags WHERE topic=? AND post=?').run(topic,post)}
  }else if(action==='protect'||action==='hide'){
   checkAdmin();
   if(typeof input.on!=='boolean'||action==='hide'&&!page?.title)reject('Check the moderation action.');
   if(action==='hide'&&!input.on&&sql.prepare('SELECT 1 FROM wiki_pages WHERE lower(title)=lower(?) AND hidden=0 AND topic<>?').get(page.title,topic))reject('Another guide now uses this title.',409);
   sql.prepare('UPDATE wiki_pages SET '+(action==='protect'?'locked':'hidden')+'=? WHERE topic=?').run(Number(input.on),topic);
   if(action==='hide')sql.prepare('DELETE FROM wiki_flags WHERE topic=?').run(topic);
  }else if(action==='redact'){
   checkAdmin();
   if(!page||!idOK(input.version)||input.version>page.version)unavailable();
   if(input.version===page.version&&page.title)reject('Revise or hide the guide before removing its current version.');
   sql.prepare("UPDATE wiki_edits SET removed=1,intro='',body='',reason='' WHERE topic=? AND version=?").run(topic,input.version);
  }
  sql.prepare('DELETE FROM wiki_tokens WHERE created<?').run(now-86400000);
  sql.prepare('INSERT INTO wiki_tokens(player,request,topic,created) VALUES(?,?,?,?)').run(player,request,topic||'',now);
 }
 if(['task','save','hide','create'].includes(action))return {topic:previous?.topic||topic,ok:true};
 page=sql.prepare('SELECT * FROM wiki_pages WHERE topic=?').get(topic);
 const version=page?.version||0;
 const rev=`SELECT e.version,e.intro,e.body,e.reason,e.created,${publicName('p')} author FROM wiki_edits e ${joins('e.author')} WHERE e.topic=? AND e.removed=0`;
 const result={topic,version,locked:!!page?.locked,hidden:!!page?.hidden,edit:version?sql.prepare(rev+' AND e.version=?').get(topic,version):null};
 let before=idOK(input.before)?input.before:Number.MAX_SAFE_INTEGER;
 // Locate a thread even after it has left the most recent page.
 if(action==='read'&&idOK(input.focus)){
  const anchor=sql.prepare('SELECT coalesce(parent,id) id FROM wiki_posts WHERE id=? AND topic=?').get(input.focus,topic);
  if(anchor)before=anchor.id+1;
 }
 if(action==='history'){
  result.history=sql.prepare(rev+' AND e.version<? ORDER BY e.version DESC LIMIT 15').all(topic,before);
  return result;
 }
 const posts=sql.prepare(`WITH threads AS (SELECT id FROM wiki_posts WHERE topic=? AND parent IS NULL AND id<?
    AND (removed=0 OR EXISTS(SELECT 1 FROM wiki_posts r WHERE r.parent=wiki_posts.id AND r.removed=0))
    ORDER BY id DESC LIMIT 20)
    SELECT w.id,w.parent,w.text,w.question,w.created,w.accepted,w.removed,
    w.owner=? mine,${publicName('p')} author,
    (SELECT count(*) FROM wiki_votes WHERE post=w.id) votes,
    EXISTS(SELECT 1 FROM wiki_votes WHERE post=w.id AND player=?) voted
    FROM wiki_posts w ${joins('w.owner')} WHERE w.topic=? AND
    (w.id IN threads OR (w.parent IN threads AND w.removed=0)) ORDER BY w.id DESC`).all(topic,before,player,player,topic);
 result.posts=posts.map(p=>p.removed?{id:p.id,removed:true,created:p.created,text:'Comment removed',author:'Removed'}:p);
 return result;
}
