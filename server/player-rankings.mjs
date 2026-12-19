import {unbannedSql} from './ban-status.mjs';
import {printGroups,combatBonuses,copyAt,copyCondition,finishOf,hasCopy,leadCopy,printValue} from '../web/card-copies.js';
import {combatPower,combatStatsVersion,ownedPrintStats,statsFor} from '../web/battle-engine.js';
import {copiesByFinish,tradeUnits} from '../web/trade-rules.js';
import {playerProgress} from '../web/player-progression.js';

export {combatPower};

// Compare trained and worn prints with the best mint example of each finish.
export function strongestOwnedPrint(card,wallet){
 let key=leadCopy(card),stats=ownedPrintStats(card,wallet,key),power=combatPower(stats);
 function consider(candidate){
  if(candidate===key)return;
  const candidateStats=ownedPrintStats(card,wallet,candidate);
  const candidatePower=combatPower(candidateStats);
  if(candidatePower>power){stats=candidateStats;power=candidatePower;key=candidate;}
 }
 for(const candidate of Object.keys(card.prints||{})){
  if(hasCopy(card,candidate))consider(candidate);
 }
 for(const [finish,count] of Object.entries(copiesByFinish(card))){
  for(let i=0;i<count;i++){
   const candidate=copyAt(card,finish,i);
   if(candidate&&!copyCondition(card,candidate)){consider(candidate);break;}
  }
 }
 return {stats,power,key};
}
// Profile power uses the same HP and ATK as combat. Clan requirements
// use the permanent subtotal so a tier never qualifies itself.
export function collectionPowers(records,wallet,changes=new Map()){
 const owned=new Map(records.map(card=>[card.id,card]));
 for(const [id,card] of changes)owned.set(id,card);
 const clan=wallet.clanBonus,boost=clan?.power||clan?.health||clan?.attack;
 const permanent=boost?{...wallet,clanBonus:null}:wallet;
 let basePower=0,power=0;
 for(const card of owned.values()){
  if(!(card?.copies>0)||!Array.isArray(card.row))continue;
  for(const {count,finish,condition,progress} of printGroups(card,wallet)){
   const value=w=>count*combatPower(statsFor(card.row,combatBonuses(progress,w),undefined,finish,condition));
   basePower+=value(permanent);
   if(boost)power+=value(wallet);
  }
 }
 return {basePower:Math.min(Number.MAX_SAFE_INTEGER,basePower),power:Math.min(Number.MAX_SAFE_INTEGER,boost?power:basePower)};
}
export const collectionPower=(...args)=>collectionPowers(...args).power;
// Keep integer trade units until display, exactly as in a trade receipt.
export function collectionRep(records){
 let units=0;
 for(const card of records){
  if(!(card.copies>0)||!Array.isArray(card.row))continue;
  const basePower=combatPower(statsFor(card.row));
  for(const [finish,count] of Object.entries(copiesByFinish(card))){
   if(count)units+=tradeUnits({finish,basePower})*count;
  }
  for(const [key,mark] of Object.entries(card.prints||{})){
   if(mark.condition){const mint=tradeUnits({finish:finishOf(key),basePower});units+=printValue(mint,mark.condition)-mint;}
  }
 }
 return Math.min(units,Number.MAX_SAFE_INTEGER);
}
export function updatedCollectionRep(records,changes,previous){
 if(previous==null||previous===Number.MAX_SAFE_INTEGER){
  const merged=new Map(records.map(card=>[card.id,card]));
  for(const [id,card] of changes)merged.set(id,card);
  return collectionRep(merged.values());
 }
 const replaced=records.filter(card=>changes.has(card.id));
 return Math.min(Number.MAX_SAFE_INTEGER,previous-collectionRep(replaced)+collectionRep(changes.values()));
}
export const rankingVersion=combatStatsVersion*100+1;
export const powerIsCurrent=record=>record.power_version===rankingVersion&&record.collection_power!=null;

const visibility=`
 ${unbannedSql('p')} AND p.leaderboard_excluded=0 AND p.owner<>? AND (?=0 OR p.owner LIKE 'discord:%')
 AND json_extract(p.wallet,'$.legacyTransfer.id') IS NULL`;

export function rankScope({adminOwner,discordOnly,testRankingOwners}){
 return testRankingOwners?{where:`${unbannedSql('p')} AND p.leaderboard_excluded=0 AND p.owner IN (SELECT value FROM json_each(?))`,args:[JSON.stringify(testRankingOwners.filter(owner=>owner!==adminOwner))]}:
  {where:visibility,args:[adminOwner,discordOnly]};
}
async function fillPlayerPower(db,{where,args},inventory){
 const {results:players}=await db.prepare(`SELECT p.player_id,p.revision,p.wallet FROM game_profiles p
  WHERE ${where} AND (p.collection_power IS NULL OR p.power_version<>? OR p.collection_rep IS NULL)`).bind(...args,rankingVersion).all();
 for(let i=0;i<players.length;i+=24){
  const changes=await Promise.all(players.slice(i,i+24).map(async row=>{
   const wallet=JSON.parse(row.wallet);
   const records=await inventory(db,row.player_id);
   const {basePower,power}=collectionPowers(records,wallet);
   return db.prepare('UPDATE game_profiles SET collection_power=?,base_power=?,collection_rep=?,power_version=?,ranking_xp=? WHERE player_id=? AND revision=?')
    .bind(power,basePower,collectionRep(records),rankingVersion,wallet.playerXp||0,row.player_id,row.revision);
  }));
  await db.batch(changes);
 }
}
export function discordAvatar(row){
 if(!/^\d{17,20}$/.test(row.discord_id||''))return null;
 if(/^(?:a_)?[a-f0-9]{32}$/.test(row.avatar_hash||''))return 'https://cdn.discordapp.com/avatars/'+row.discord_id+'/'+row.avatar_hash+'.webp?size=64';
 return 'https://cdn.discordapp.com/embed/avatars/'+(row.default_avatar_index??Number((BigInt(row.discord_id)>>22n)%6n))+'.png';
}

const rankingsQuery=(where,testing)=>`WITH ranked AS (
  SELECT p.player_id,p.collection_power AS power,p.collection_rep AS repUnits,p.ranking_xp AS xp,
   COALESCE(${testing?"NULLIF(d.username,''),":''}NULLIF(d.display_name,''),NULLIF(d.username,''),s.alias,'Player ' || substr(p.player_id,-4)) AS alias,
   d.username,d.display_name,s.alias AS score_alias,d.discord_id,d.avatar_hash,d.default_avatar_index,json_extract(p.wallet,'$.profileHidden') AS profile_hidden,
   RANK() OVER (ORDER BY p.collection_rep DESC) AS repPlace,COUNT(*) OVER() AS population,ROW_NUMBER() OVER (ORDER BY p.collection_power DESC,p.ranking_xp DESC,p.player_id) AS place
  FROM game_profiles p
  LEFT JOIN game_discord_profiles d ON p.owner='discord:' || d.discord_id
  LEFT JOIN game_scores s ON p.player_id=s.player_id
  WHERE ${where} AND p.power_version=?
    AND (p.collection_power>0 OR p.ranking_xp>0 OR s.alias IS NOT NULL OR d.discord_id IS NOT NULL)
 )`;

async function selectRanked(db,options,query,...args){
 const scope=rankScope(options);
 await fillPlayerPower(db,scope,options.inventory);
 const {results}=await db.prepare(rankingsQuery(scope.where,Boolean(options.testRankingOwners))+query).bind(...scope.args,rankingVersion,...args).all();
 return results;
}
const rankedRow=row=>({id:row.player_id,place:row.place,population:row.population,alias:row.alias,level:playerProgress(row.xp).level,power:row.power,
 avatar:discordAvatar(row),mine:Boolean(row.mine),profileHidden:Boolean(row.profile_hidden)});

export async function playerPosition(db,options){
 const results=await selectRanked(db,options,' SELECT place,population,repPlace,repUnits FROM ranked WHERE player_id=?',options.playerId);
 return results[0]??null;
}

export async function rankedPlayer(db,options,target){
 const [match]=await selectRanked(db,options,' SELECT *,player_id=? AS mine FROM ranked WHERE player_id=?',options.playerId,target);
 return match?{...rankedRow(match),repPlace:match.repPlace}:null;
}

export async function playerStandings(db,options){
 const first=1+50*(options.page||0);
 if(options.q){
  const {q,playerId}=options;
  // Search after ranking, keeping global places and the normal board's eligibility rules.
  const hits=await selectRanked(db,options,` SELECT *,player_id=? AS mine,COUNT(*) OVER() AS matches FROM ranked
   WHERE (profile_hidden IS NOT 1 OR player_id=?) AND
   (instr(lower(alias),lower(?)) OR instr(lower(username),lower(?)) OR instr(lower(display_name),lower(?))
    OR instr(lower(score_alias),lower(?)) OR discord_id=? OR player_id=?)
   ORDER BY place LIMIT 50 OFFSET ?`,playerId,playerId,q,q,q,q,q,q,first-1);
  return hits.map(row=>({...rankedRow(row),matches:row.matches}));
 }
 const rows=await selectRanked(db,options,' SELECT *,player_id=? AS mine FROM ranked WHERE place BETWEEN ? AND ? OR (?=1 AND player_id=?) ORDER BY place',options.playerId,first,first+49,first,options.playerId);
 return rows.map(rankedRow);
}
