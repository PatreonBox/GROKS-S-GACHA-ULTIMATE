import {reject} from './game-http.mjs';
import {plazaLevel} from './hammer-preview.mjs';
import {requireUnbanned} from './ban-status.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {contribute} from './clan-quests.mjs';
import {equippedCube} from '../web/cube-catalog.js';
import {playerProgress} from '../web/player-progression.js';
import {catalog,weights,byId,dayMs} from '../web/plaza/catalog.js';

import {rhythmAccuracy,levelRules,levelCount,waveRevision,hellRevision,difficulties,boardingDone,tierPayout} from '../web/plaza/rhythm/levels.js';
import {missingLessons,graduate} from '../web/owner/hammer-training.js';
const people=new Map();
const invalidRequest=()=>reject('Invalid Plaza action.',400);
const validSeat=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/i.test(s);
const cleanText=(s,n)=>[...String(s||'').replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').trim()].slice(0,n).join('');
const questPrize=75;
const boardKey=(mode,difficulty)=>mode==='tidal'?'tidal:'+difficulty:mode;
function today(account,day){
 if(account.rewardDay!==day){account.rewardDay=day;account.earned=0}
 if(account.plazaQuest?.day!==day)account.plazaQuest={day,visited:false,played:false,claimed:false,paid:0};
 return account.plazaQuest;
}
function rotate(rng=Math.random){
 const slots=[];
 for(let j=0;j<3;j++){
  let ticket=rng()*100, tier=0;
  while(tier<4&&ticket>=weights[tier])ticket-=weights[tier++];
  const pool=catalog.filter(item=>item.tier===tier&&!slots.some(row=>row.id===item.id));
  const item=pool[Math.floor(rng()*pool.length)];
  slots.push({id:item.id,left:item.stock});
 }
 return slots;
}
const marketOps=new Set(['shop','buy','effects']);
function market(sql,user,data,account,save,now,wallet,preview,limit){
 const club=data.scope==='clan',period=dayMs*(club?3:1);
 const day=Math.floor(now/dayMs),rotation=Math.floor(now/period),reset=(rotation+1)*period;
 const active=(wallet.rhythm||[]).filter(b=>b.until>now-2*dayMs);
 const summary=()=>({now,reset,balance:account.balance,earned:account.rewardDay===day?account.earned:0,limit,...(preview?{hammerPreview:true}:{}),buffs:active});
 if(data.op==='effects')return (summary());
 if(!['clan','plaza'].includes(data.scope))return invalidRequest();
 const clan=user.clubId;
 if(club&&!clan)return reject('Join a clan to use its shop.',403,{noClan:true});
 const address=club?'shelf/group/'+clan:'shelf/player/'+user.id;
 const write=()=>sql.prepare('INSERT OR REPLACE INTO game_rhythm_shelves(address,shelf) VALUES(?,?)').run(address,JSON.stringify(shelf));
 let shelf=JSON.parse(sql.prepare('SELECT shelf FROM game_rhythm_shelves WHERE address=?').get(address)?.shelf||'null');
 if(!shelf||shelf.rotation!==rotation){
  shelf={rotation,slots:rotate(),edition:crypto.randomUUID()};
  write();
 }
 const view=(message='',bought=null)=>({...summary(),...shelf,scope:data.scope,room:club?user.clubName:'Personal stock',message,bought});
 if(data.op==='shop')return view();
 if(!validSeat(data.order))return invalidRequest();
 const receipts=account.orders||[];
 const duplicate=receipts.find(r=>r.order===data.order);
 if(duplicate)return view('',duplicate.id);
 const slot=Number.isInteger(data.slot)&&shelf.slots[data.slot];
 if(!slot||data.edition!==shelf.edition||slot.id!==data.id)return view('Stock changed. Check the new offers.');
 const item=byId[slot.id];
 if(!slot.left)return view('That item is sold out.');
 if(account.balance<item.price)return view('Play rhythm games to earn more tokens.');
 const prior=active.find(row=>row.until>now&&byId[row.id]?.effect===item.effect);
 if(prior&&prior.id!==item.id)return view('A different '+item.label+' boost is running. Wait for it to finish.');
 const until=(prior?.until||now)+item.minutes*60000;
 if(prior){
  // Extend the running boost and move any queued luck behind the extension.
  if(item.effect==='luck')for(const b of active){
   if(b.from>=prior.until&&byId[b.id]?.effect==='luck'){
    b.from+=until-prior.until;b.until+=until-prior.until;
   }
  }
  prior.until=until;
 }
 else active.push({id:item.id,from:now,until});
 wallet.rhythm=active;
 account.balance-=item.price;
 account.orders=[{order:data.order,id:item.id},...receipts.slice(0,31)];
 slot.left--;
 write();save();
 sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
  .run(serializeWallet(wallet),now,user.id);
 contribute(sql,user.id,wallet,{rhythmSpent:item.price},now);
 return view('',item.id);
}

// Tabs opened before the new chart have no revision, including runs already in play.
const originalWaveCounts={easy:201,normal:341,hard:460};
const profileJoin=`LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id`;
const previewRules={
 stage3a:{duration:133.5,targets:255},
 stage3:{duration:133.5,targets:395},
 stage4:{duration:68.4,targets:181},
 stage4x:{duration:68.4,targets:253}
};
// Keep an in-flight playtest playable across the chart revision.
const originalPreviewRules={
 stage3:{duration:265.985,targets:724},
 stage4:{duration:68.4,targets:169},
 stage4x:{duration:68.4,targets:253}
};
export function plazaRequest(sql,owner,data,now,adminOwner,allowPreview=false){
 if(!data||typeof data!=='object')return invalidRequest();
 const row=sql.prepare(`SELECT p.player_id id,p.wallet,p.banned_at,p.banned_until,p.leaderboard_excluded,
  d.display_name,d.username,m.clan clubId,m.joined_at,c.name clubName
  FROM game_profiles p ${profileJoin}
  LEFT JOIN game_clan_members m ON m.player=p.player_id LEFT JOIN game_clans c ON c.id=m.clan
  WHERE p.owner=?`).get(owner);
 if(!row)reject('Sign in to visit the Plaza.',401);
 requireUnbanned(row,now);
 const wallet=JSON.parse(row.wallet);
 if(playerProgress(wallet.playerXp||0).level<plazaLevel)reject('Kingdom Plaza opens at level '+plazaLevel+'.',403);
 const user={id:row.id,username:row.username||'',name:cleanText(row.display_name||row.username||'Player',40),clubId:row.clubId,clubName:row.clubName};
 const {seat,mode,op}=data;
 // The server supplies this flag after sign-in. Keep the pre-release owner's
 // daily allowance separate from the existing player allowance.
 const preview=allowPreview;
 const limit=preview&&owner===adminOwner?1500:1800;
 const trial=preview&&typeof mode==='string'&&Object.hasOwn(previewRules,mode)?previewRules[mode]:null;
 const load=()=>JSON.parse(sql.prepare('SELECT account FROM game_rhythm WHERE player=?').get(user.id)?.account||'null')||{balance:0,paid:0,receipts:[]};
 const save=()=>sql.prepare('INSERT OR REPLACE INTO game_rhythm(player,account) VALUES(?,?)').run(user.id,JSON.stringify(account));
 for(const [id,p] of people)if(now-p.seen>12500)people.delete(id);
 const person=people.get(seat);
 const account=['sync','leave'].includes(op)?null:load();
  if(['enter','sync','leave'].includes(op)){
   if(!validSeat(seat))return invalidRequest();
   if(op==='leave'){if(person?.player===user.id)people.delete(seat);return ({})}
   if(op==='sync'&&(!people.has(seat)||person.player!==user.id))reject('Rejoin the Plaza.',410);
   const p=person||{seat,player:user.id,name:user.name,username:user.username,x:0,z:4.6,seen:now};
   if(p.player!==user.id)return invalidRequest();
   // Check ownership on the player's own wallet. Only the public appearance travels.
   const cube=equippedCube(wallet);
   p.cube=cube.id;p.kit=cube.kit;p.palette=cube.palette;
   if(Number.isFinite(data.x)&&Number.isFinite(data.z)){
    p.x=Math.max(-29,Math.min(29,data.x));p.z=Math.max(-20,Math.min(20,data.z));
   }
   if(data.chat&&now-(p.last||0)>=1150){p.chat=cleanText(data.chat,86);p.last=now}
   if(data.jump)p.air=now;
   if(op==='enter'){
    for(const [id,visitor] of people)if(visitor.player===user.id&&id!==seat)people.delete(id);
    const quest=today(account,Math.floor(now/dayMs));
    if(!quest.visited){quest.visited=true;save()}
   }
   p.seen=now;people.set(seat,p);
   const info=({air,last,chat,seen,...a})=>({...a,jump:now-air<600?now-air:null,chat:now-last<3400?chat:''});
   return ({self:info(p),others:[...people.values()].filter(a=>a.seat!==seat).map(info)});
  }
  if(op==='rhythm-points'&&preview){
   const offset=data.offset??0;
   if(!trial&&!['fixed','hell','tidal','endless','punch'].includes(mode)||
     mode==='tidal'&&!difficulties.includes(data.difficulty)||!Number.isSafeInteger(offset)||offset<0)return invalidRequest();
   // A historical percentage alone is not a score. Rank only recorded runs,
   // keeping the grade from that same run and a stable order across pages.
   const page=sql.prepare(`SELECT b.player id,b.score,b.accuracy,rank() OVER(ORDER BY b.score DESC) place,
     count(*) OVER() total,coalesce(nullif(d.display_name,''),d.username,'Player') name,
     d.avatar_hash,d.discord_id,d.default_avatar_index
    FROM game_rhythm_best b JOIN game_profiles p ON p.player_id=b.player ${profileJoin}
    WHERE b.mode=? AND p.owner<>? AND coalesce(p.leaderboard_excluded,0)=0 AND (p.banned_at IS NULL OR p.banned_until<=?)
    AND coalesce(json_extract(p.wallet,'$.legacyTransfer'),0)=0
    ORDER BY b.score DESC,b.accuracy DESC,b.at,b.player LIMIT 25 OFFSET ?`)
    .all(boardKey(mode,data.difficulty),adminOwner||'',now,offset);
   const rows=page.map(({id,score,accuracy,place,name,discord_id,avatar_hash,default_avatar_index})=>({
    id,score,accuracy,place,name:cleanText(name,40),avatar:avatar_hash?
     'https://cdn.discordapp.com/avatars/'+discord_id+'/'+avatar_hash+'.webp?size=64':
     'https://cdn.discordapp.com/embed/avatars/'+(default_avatar_index||0)+'.png'
   }));
   return {rows,total:page[0]?.total||0};
  }
  if(op==='hammer-course'&&trial){
   const learned=graduate(mode,account.hammerLearned||[],data.sections);
   if(!learned)reject('Reach 65% in each tutorial section first.',400);
   account.hammerLearned=learned;save();
   return {hammerLearned:learned};
  }
  // A skip is a per-mode preference, never a passing mark or a completed run.
  if(op==='skip-tutorial'){
   if(!trial&&!['tidal','endless','punch'].includes(mode))return invalidRequest();
   account.skippedTutorials??=[];
   if(!account.skippedTutorials.includes(mode)){
    account.skippedTutorials.push(mode);
    save();
   }
   return {skippedTutorials:account.skippedTutorials};
  }
  if(!marketOps.has(op)&&!['scores','start','finish','plaza-claim'].includes(op))return invalidRequest();
  if((op==='start'||op==='finish')&&!trial&&!['fixed','hell','tidal','endless','punch'].includes(mode))return invalidRequest();
  if(marketOps.has(op))return market(sql,user,data,account,save,now,wallet,preview,limit);
  const day=Math.floor(now/dayMs);
  const quest=today(account,day);
  const roomLeft=()=>Math.max(0,limit-account.earned);
  const view=(award=0,entry=null,eligible=award)=>{
   if(entry&&owner!==adminOwner&&!row.leaderboard_excluded&&!wallet.legacyTransfer){
    sql.prepare(`INSERT INTO game_rhythm_best(player,mode,score,good,combo,accuracy,at) VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(player,mode) DO UPDATE SET score=excluded.score,good=excluded.good,combo=excluded.combo,accuracy=excluded.accuracy,at=excluded.at
      WHERE excluded.score>score OR (excluded.score=score AND excluded.accuracy>accuracy)`)
     .run(user.id,entry.mode,entry.score,entry.good,entry.combo,entry.accuracy,now);
   }
   const top=sql.prepare(`SELECT b.player id,b.mode,b.score,b.good,b.combo,b.accuracy,b.at,d.discord_id,d.avatar_hash,d.default_avatar_index,
     coalesce(nullif(d.display_name,''),d.username,'Player') name
     FROM game_rhythm_best b JOIN game_profiles p ON p.player_id=b.player ${profileJoin}
     WHERE b.mode=? AND p.owner<>? AND coalesce(p.leaderboard_excluded,0)=0 AND (p.banned_at IS NULL OR p.banned_until<=?)
     AND coalesce(json_extract(p.wallet,'$.legacyTransfer'),0)=0
     ORDER BY b.score DESC,b.accuracy DESC,b.at,b.player LIMIT ?`);
   const runs=['endless','punch'].flatMap(k=>top.all(k,adminOwner||'',now,preview?25:10))
    .map(({discord_id,avatar_hash,default_avatar_index,name,...r})=>({...r,name:cleanText(name,40),
     avatar:avatar_hash?'https://cdn.discordapp.com/avatars/'+discord_id+'/'+avatar_hash+'.webp?size=64':'https://cdn.discordapp.com/embed/avatars/'+(default_avatar_index||0)+'.png'}));
   return ({balance:account.balance,paid:account.paid,runs,award,eligible,skippedTutorials:account.skippedTutorials||[],
     ...(preview?{hammerPreview:true,rhythmPlayer:user.id,hammerLearned:account.hammerLearned||[],previewBests:account.previewBests||{},previewRecords:account.previewRecords||{},personalRecords:account.personalRecords||{}}:{}),
     boarded:boardingDone(account),hellPaid:account.hellPaid||0,tidalPaid:!!account.tidalPaid,levelBests:account.levelBests||{},
     quest:{...quest,reward:questPrize},limit,earned:account.earned,reset:(day+1)*86400000});
   };
   if(op==='scores')return view();
   if(op==='plaza-claim'){
    if(data.day!==day||!quest.visited||!quest.played||quest.claimed||roomLeft()===0)return view();
    quest.claimed=true;quest.paid=Math.min(roomLeft(),questPrize);
    account.earned+=quest.paid;account.balance+=quest.paid;
    save();return view(quest.paid,null,questPrize);
   }
   if(op==='start'){
    const id=crypto.randomUUID();
    if(trial&&!account.skippedTutorials?.includes(mode)&&missingLessons(mode,account.hammerLearned).length)reject('Pass or skip the song tutorial first.',403);
    if(mode==='hell'&&!boardingDone(account))reject('Finish Supermarket Boarding first.',403);
    const difficulty=mode==='tidal'?data.difficulty??'normal':null;
    if(mode==='tidal'&&!difficulties.includes(difficulty))return invalidRequest();
    account.active={id,mode,at:now,clan:user.clubId,difficulty};
    if(trial){
     if(data.chartRevision!==2)return invalidRequest();
     account.active.chartRevision=data.chartRevision;
    }
    if(mode==='hell'){
     if(data.hellRevision!==undefined&&data.hellRevision!==hellRevision)return invalidRequest();
     // An already open game can finish on the earlier 77-note arrangement.
     account.active.targets=data.hellRevision===hellRevision?levelCount(mode):77;
    }
    if(mode==='tidal'){
     if(data.waveRevision!==undefined&&data.waveRevision!==waveRevision)return invalidRequest();
     account.active.targets=data.waveRevision===undefined?originalWaveCounts[difficulty]:levelCount(mode,difficulty);
    }
    save();
    return ({id});
   }
   const {id,good,miss,extra,perfect,nice=0,combo,score}=data;
   const past=account.receipts.find(row=>row.id===id);
   if(past)return view(past.award,null,past.eligible);
   const run=account.active;
   if(!run||run.id!==id||mode!==run.mode)return reject('Expired run.',409);
   const seconds=(now-run.at)/1000;
   const partial=65*(good-perfect-nice)+40*nice;
   if(![good,miss,extra,perfect,nice,combo,score].every(n=>Number.isSafeInteger(n)&&n>=0)
    ||combo>perfect||perfect+nice>good||(perfect>0&&!combo)||score>perfect*(100+2*Math.min(30,Math.max(0,combo-1)))+partial
    ||score<perfect*100+partial||good+miss>seconds*13+5||extra>seconds*25+50
    ||!Number.isSafeInteger(data.playedMs)||data.playedMs<0||data.playedMs>now-run.at+2000||seconds>86400)return reject('Invalid result.',400);
   const accuracy=rhythmAccuracy({perfect,good,nice,miss,extra});
   const damage=good-perfect+5*(miss+extra);
   const rules=trial?(run.chartRevision===2?trial:originalPreviewRules[mode]):levelRules[mode];
   const expected=trial?rules.targets:mode==='tidal'?(run.targets??originalWaveCounts[run.difficulty]):mode==='hell'?(run.targets??77):rules&&levelCount(mode,run.difficulty);
   const complete=rules?good+miss===expected&&
    (mode==='fixed'?seconds>=43&&data.playedMs>=41000:
     seconds>=rules.duration-.15&&data.playedMs>=1000*(rules.duration-.15)&&data.playedMs<=1000*(rules.duration+4)):
    damage>=50&&damage<55;
   if(!complete)reject('Run incomplete.',400);
   if(preview){
    // Personal highs are independent. A higher combo must not replace
    // the best accuracy. Old saves may have accuracy but no score or combo.
    const records=trial?(account.previewRecords??={}):(account.personalRecords??={});
    const recordKey=run.difficulty||mode;
    const previous=records[recordKey]||{};
    const accuracyBest=(trial?account.previewBests:account.levelBests)?.[recordKey]??0;
    records[recordKey]={score:Math.max(previous.score??0,score),combo:Math.max(previous.combo??0,combo),
     accuracy:Math.max(previous.accuracy??0,accuracyBest,Math.floor(accuracy*10)/10)};
   }
   const entry=good>0?{mode:boardKey(mode,run.difficulty),score,good,combo,accuracy:Math.floor(accuracy*10)/10}:null;
   if(good&&(!trial||owner!==adminOwner)){
    if(run.clan&&run.clan===user.clubId&&row.joined_at<=run.at){
     const rhythmMs=Math.min(data.playedMs,now-run.at,10000+(good+miss)*3000);
     contribute(sql,user.id,null,{rhythmPoints:score,rhythmMs},now);
    }
    if(quest.visited)quest.played=true;
   }
   // Hammer songs earn a personal best and leaderboard position, with no token payout.
   if(trial){
    const bests=account.previewBests??={};
    bests[mode]=Math.max(bests[mode]||0,Math.floor(accuracy*10)/10);
    delete account.active;
    account.receipts=[{id,award:0,eligible:0},...account.receipts.slice(0,7)];
    save();return view(0,entry);
   }
   let award=0;
   const tierKey=mode==='hell'?'hellPaid':'paid';
   if(rules){
    if(mode==='fixed')account.boarded=true;
    const bests=account.levelBests??={},key=run.difficulty||mode;
    bests[key]=Math.max(bests[key]||0,Math.floor(accuracy*10)/10);
    if(mode==='tidal'){
     // One bonus for the whole level across difficulties. This never consumes daily earnings.
     if(accuracy>=rules.pass&&!account.tidalPaid){award=rules.reward;account.tidalPaid=true}
    }else award=Math.max(0,tierPayout(accuracy)-(account[tierKey]||0));
   }else if(complete&&good>0){
    const bests=account.levelBests??={};
    bests[mode]=Math.max(bests[mode]||0,Math.floor(accuracy*10)/10);
    award=Math.min(1000,10+Math.floor((good*2+combo+perfect)*accuracy/150));
   }
   const eligible=award;
   // The expanded menu's one-time challenge bonuses are outside the daily limit.
   const challenge=mode==='fixed'||mode==='hell';
   if(!rules||challenge&&!preview){
    award=Math.min(eligible,roomLeft());
    account.earned+=award;
   }
   if(challenge)account[tierKey]=(account[tierKey]||0)+award;
   account.balance+=award;delete account.active;
   account.receipts=[{id,award,eligible},...account.receipts.slice(0,7)];
   save();
   return view(award,entry,eligible);
}
