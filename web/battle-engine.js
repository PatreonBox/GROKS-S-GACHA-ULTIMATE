import {trainingXP,trainingLevelCap} from './card-growth.js';
import {tutorialRetreatMessage} from './tutorial-rules.js';
import {arenaLoadout,fixedMoveVersion,routineVersion} from './arena-loadout.js';
import {wardShield} from './combat-shield.js';
import {combatTarget,weakDamageBonus} from './combat-status.js';
import {defeatFromHit} from './arena-defeat.js';
import {remixPhysicsVersion} from './remix-physics.js';
import {finishCombatMultiplier} from './card-finishes.js';
import {conditionMultiplier,copyCondition,combatProgress,finishOf} from './card-copies.js';
import {addCardXP,cardGrowth,cardLevelCap,drillCardXpPerClear,legacyCardLevelCap,xpAt} from './card-growth.js';
import {difficulties} from './drop-access.js';
import {gameCommand} from './game-client.js';

import {stageForBattle,settleCampaignClear,campaignKnockoutCoins,scaleCampaignXp} from './campaign.js';
import {impossibleCategory,impossibleCount} from './impossible-cards.js';
import {extremeStage} from './card-economy.js';
import {keyTarget} from './remixes.js';
import {drillVersion} from './drill-physics.js';
import {sawRunCourse,sawRunXpScale,firstSawRunVersion} from './saw-run-physics.js';
import {difficultyPointsPerUpgrade,extremeDifficultyLevel,illDifficultyLevel} from './level-difficulty-physics.js';

import {arenaSkillsFor,technique,hasOpening,signatureCost,remainingCooldown,trainingOf,trainingCapacity,drillTypes,drillUpgradeUnits,drillUnitsPerClear,legacyDrillCap,execution,mirroredSkill} from './card-skills.js';
import {arenaAttackScenes} from './arena-move-catalog.js';
import {allyEffects,castConditions,effectTargets} from './signature-rules.js';
import {earnCoins,coinReward,roundCoins} from './coin-economy.js';

export const arenas=[
 [4,20],[32,64],[120,200],[600,1000],[2000,3600],
 [4000,8000],[14000,26000],[30000,50000],[120000,200000],[400000,3200000]
];
const finishStatsVersion=4;
const conditionStatsVersion=5;
const variedStatsVersion=6;
export const combatStatsVersion=variedStatsVersion;
export const combatPower=stats=>stats.maxHp+3*stats.attack;
export function arenaPlayerXp(battle){
 if(!battle)return 0;
 const {tier,kills,status,campaignReceipt}=battle;
 const knockouts=kills*(3+2*tier);
 const victory=status==='won'?(campaignReceipt?.first?55+14*tier:22+7*tier):0;
 const mastery=status==='won'&&campaignReceipt?.mastered?24+7*tier:0;
 const earned=knockouts+victory+mastery;
 return battle.campaign?scaleCampaignXp(earned,battle.campaignRewardVersion):earned;
}
const titles=['Runner','Striker','Sentinel'];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const weakestExtremeHp=extremeStage(0).hp;
const directHits=new Set(['strike','pulse','retaliate']);
const areaTargets=new Set(['allEnemies','allOthers','neighbors','markedOthers','shieldedOthers','weakOthers']);
const nextBasicStaggered=(u,seq)=>(u.staggerUntil||0)>seq;
const fixedStrengthRanks=new Set([1,10,11,50,51,150,151,500,501,1629]);

function rankedHealthOffset(id,hp){
 const hash=Math.imul(id^(id>>>16),0x45d9f3b);
 const share=(Math.imul(hash^(hash>>>16),0x45d9f3b)>>>0)/2**32;
 return Math.round(hp*(share-.5)*.18);
}

export function statsFor(row,progress,version=combatStatsVersion,finish='standard',condition=0){
 const secret=row[6]===impossibleCategory,tier=secret?10:Math.max(0,difficulties.indexOf(row[6])),id=Number(row[0]),role=id%3;
 const rank=Number(row[10])||0;
 const drillCap=trainingCapacity(row),training=trainingOf(progress,drillCap);
 const secretStrength=secret?Math.max(0,(impossibleCount-rank)/(impossibleCount-1)):0;
 const stage=secret?{name:'Impossible',hp:330_000_000+24_000_000*secretStrength,legacyStrength:1}:tier===10?extremeStage(rank):null;
 const modern=version>=2,ranked=modern&&stage;
 const varied=version>=variedStatsVersion&&ranked&&!secret;
 const grade=clamp((Number(row[11])||0)/36,0,1),base=420*2**tier*(1+.10*grade);
 const rawHp=Math.round(ranked?stage.hp:secret?660000+40000*secretStrength:stage?550000*stage.legacyStrength:base*[1,.97,1.07][role]);
 const rawAttack=Math.round(ranked?stage.hp*.34:secret?226000+18000*secretStrength:stage?188000*stage.legacyStrength:base*.32*[1,1.07,.96][role]);
 const hpCap=ranked?Math.round(stage.hp*1.65):stage?Math.round(5000000*stage.legacyStrength):modern&&tier===9?475000:Infinity;
 const attackCap=ranked?Math.round(rawAttack*1.65):stage?Math.round(3000000*stage.legacyStrength):modern&&tier===9?155000:Infinity;
 // Both attack disciplines contribute to Extreme mastery.
 const mastery=p=>p*(.15+.85*p);
 const hpGain=stage?Math.round((hpCap-rawHp)*mastery(training.endurance/drillCap)):
  training.endurance*Math.max(1,Math.round(rawHp*.012));
 const attackProgress=(4*training.spike+3*training.saw)/(7*drillCap);
 const attackGain=stage?Math.round((attackCap-rawAttack)*mastery(attackProgress)):
  training.spike*Math.max(1,Math.round(rawAttack*.010))+training.saw*Math.max(1,Math.round(rawAttack*.0075));
 const growth=cardGrowth(progress,row[6],version<3);
 const trainedHp=Math.min(hpCap,rawHp+hpGain),trainedAttack=Math.min(attackCap,rawAttack+attackGain);
 const early=Math.min(legacyCardLevelCap,growth.level)-1;
 const late=Math.max(0,growth.level-legacyCardLevelCap),lateCap=Math.max(0,growth.cap-legacyCardLevelCap);
 // Extra levels give steady gains while preserving the gap to the next demon band.
 const strongerBandHp=ranked?stage.strongerBandHp:modern&&tier===9?weakestExtremeHp:undefined;
 // Keep part of the gap between adjacent bands at max level so a tight band keeps its own stat curve.
 const lateRate=(rate,cap,upper)=>lateCap&&upper?
  clamp((upper-1-cap)*(varied?.66:1)/(cap*lateCap),0,rate):rate;
 const strongerBandAttack=strongerBandHp&&Math.round(strongerBandHp*.34);
 const hpRate=lateRate(.01,hpCap,strongerBandHp);
 const attackRate=lateRate(.012,attackCap,strongerBandAttack);
 const maximumHp=Math.round(hpCap*(1+lateCap*hpRate)),maximumAttack=Math.round(attackCap*(1+lateCap*attackRate));
 // Trade one attack for three HP out of the card's late-level growth.
 const hpGrowth=Math.floor(rawHp*hpRate*lateCap),attackGrowth=Math.floor(rawAttack*attackRate*lateCap);
 const ceilingOffset=varied&&!fixedStrengthRanks.has(rank)?clamp(rankedHealthOffset(id,hpCap),
  -Math.min(hpGrowth,strongerBandAttack?3*Math.max(0,strongerBandAttack-1-maximumAttack):Infinity),
  Math.min(3*attackGrowth,strongerBandHp?Math.max(0,strongerBandHp-1-maximumHp):Infinity)):0;
 const hpOffset=Math.round(ceilingOffset*late/Math.max(1,lateCap)),attackOffset=Math.round(hpOffset/3);
 const finishFactor=version>=finishStatsVersion?finishCombatMultiplier(finish):1;
 const paperFactor=version>=conditionStatsVersion?conditionMultiplier(condition):1;
 const scale=amount=>Math.round(Math.round(amount*finishFactor*paperFactor)*(100+(progress?.clanPower||0))/100);
 const health=n=>Math.round(scale(n)*(1000+clamp(progress?.starHealth||0,0,400)+10*(progress?.clanHealth||0))/1000);
 const damage=n=>Math.round(scale(n)*(1000+clamp(progress?.starAttack||0,0,300)+10*(progress?.clanAttack||0))/1000);
 const maxHp=health(Math.round(Math.min(hpCap,Math.round(trainedHp*(1+early*.028)))*(1+late*hpRate))+hpOffset);
 const attack=damage(Math.round(Math.min(attackCap,Math.round(trainedAttack*(1+early*.034)))*(1+late*attackRate))-attackOffset);
 return {tier,maxHp,attack,level:growth.level,levelHp:maxHp-health(trainedHp),levelAttack:attack-damage(trainedAttack),
  role:titles[role],recovery:60+24*tier,drillCap,training,hpGain:health(trainedHp)-health(rawHp),attackGain:damage(trainedAttack)-damage(rawAttack),
  ...(stage?{stage:stage.name,hpCap:health(maximumHp+ceilingOffset),attackCap:damage(maximumAttack-Math.round(ceilingOffset/3))}:{})};
}
export function ownedPrintStats(card,wallet,key){
 return statsFor(card.row,combatProgress(card,wallet,key),undefined,finishOf(key),copyCondition(card,key));
}
function fighter(row,enemy,training,print){
 const stats=statsFor(row,training,undefined,print?.finish,print?.paper?.condition),maxHp=enemy?Math.round(stats.maxHp*.96):stats.maxHp;
 return {id:row[0],name:row[1],creator:row[2],stars:row[7],platformer:row[8]==='Platformer',difficulty:row[6],rank:row[10]||0,...stats,maxHp,hp:maxHp};
}
function active(list,from){
 for(let i=0;i<list.length;i++){
  const index=(from+i)%list.length;
  if(list[index].hp>0)return index;
 }
 return -1;
}
export function payout(tier,unit,random){
 const [low,high]=arenas[tier-1];
 const grade=tier===10?clamp(1-((unit.rank||1630)-1)/1630,0,1):clamp((unit.rewardGrade??.5),0,1);
 const share=tier===10?.95*grade**1.55+.05*random():.65*grade+.35*random();
 return clamp(Math.round(low+(high-low)*share),low,high);
}
export function makeBattle(rows,enemies,tier,random=Math.random,training={},prints={},{campaign=false}={}){
 const opponents=enemies.map(r=>fighter(r,!campaign));
 opponents.forEach((u,i)=>{
  const r=enemies[i],grade=Number(r[11]),withinStars=tier<=5?(r[7]===5||r[7]===7||r[7]===9?.8:.35):.5;
  u.rewardGrade=r[12]>0?.85+.15*(1-Math.min(1,r[12]/150)):clamp(withinStars*.55+((grade>0?grade/(tier>=6?35:10):.5)*.45),0,1);
  u.bounty=payout(tier,u,random);
 });
 return {id:crypto.randomUUID(),seq:0,tier,allies:rows.map(r=>({...fighter(r,false,training[r[0]],prints[r[0]]),...prints[r[0]]})),enemies:opponents,
  economyVersion:3,movesVersion:routineVersion,turn:0,enemyTurn:0,charge:1,earned:0,kills:0,damageDealt:0,damageTaken:0,status:'active',events:[],log:[]};
}
export function battleDamageTotals(b){
 const lostHp=team=>team.reduce((sum,unit)=>sum+Math.max(0,unit.maxHp-unit.hp),0);
 return {damageDealt:b.damageDealt??lostHp(b.enemies),damageTaken:b.damageTaken??lostHp(b.allies),
  damageLowerBound:b.damageLowerBound??((b.damageDealt==null||b.damageTaken==null)&&b.seq>0)};
}
function mostHurt(units,exclude=-1){
 let chosen=-1;
 units.forEach((u,i)=>{if(i!==exclude&&u.hp>0&&(chosen<0||u.hp/u.maxHp<units[chosen].hp/units[chosen].maxHp))chosen=i});
 return chosen;
}
function strongestOther(units,exclude){
 let chosen=-1;
 units.forEach((u,i)=>{if(i!==exclude&&u.hp>0&&(chosen<0||u.attack>units[chosen].attack))chosen=i});
 return chosen;
}
export function enemyIntent(b){
 const index=active(b.enemies,b.enemyTurn);
 if(index<0||b.status!=='active')return null;
 const caster=b.enemies[index],kit=arenaSkillsFor(caster,0,b.movesVersion>=routineVersion);
 const opensWithCast=b.seq===0&&stageForBattle(b)?.openCast;
 const charged=(opensWithCast||b.seq%3===1||b.seq%5===4)&&remainingCooldown(caster,b)===0;
 const focus=charged||(b.tier>=4&&(b.tier>=8||b.seq%2===0));
 const aim=combatTarget(b.allies,focus?mostHurt(b.allies):active(b.allies,(b.seq+index)%b.allies.length));
 const staggered=!charged&&nextBasicStaggered(caster,b.seq+1);
 return {index,aim,charged,staggered,school:charged?kit.signature:kit.basic,art:charged?kit.signatureArt:kit.basicArt,
  name:staggered?'Staggered':charged?kit.signatureName:kit.basicName};
}
export function battleLoadout(b,unit){
 if(b.infiniteCharge&&b.allies.includes(unit))return arenaLoadout(unit,{includeUltimate:true,modern:b.movesVersion>=routineVersion}).map(move=>({...move,level:1}));
 if(b.movesVersion>=fixedMoveVersion)return arenaLoadout(unit,{modern:b.movesVersion>=routineVersion});
 const kit=arenaSkillsFor(unit,b.techniques?.[unit.id]||0,false);
 return [
  {id:'strike',key:1,label:'Attack',level:1,kit},
  {id:'pulse',key:2,label:'Signature',level:1,kit}
 ];
}

export function tacticDescription(b,unit,move='pulse'){
 const slot=battleLoadout(b,unit).find(entry=>entry.id===move);
 if(!slot)return null;
 const {kit,level}=slot;
 const cost=move==='strike'?0:move==='ultimate'?kit.cost:signatureCost(b,kit);
 return {kit,cost,level,wait:move==='strike'||b.infiniteCharge?0:remainingCooldown(unit,b),locked:(unit.level??1)<level};
}
// A normal hit leaves a jump orb for a different teammate's signature.
export const linkOrbs={
 Runner:{name:'Pink Orb',sprite:'pink',color:'#ff9ed8',rule:'Refunds one charge',school:'siphon'},
 Striker:{name:'Yellow Orb',sprite:'yellow',color:'#ffdb81',rule:'Splashes the next enemy for 35% ATK',school:'chain'},
 Sentinel:{name:'Blue Orb',sprite:'blue',color:'#7ceaff',rule:'Shields the threatened ally for 45% ATK',school:'ward'}
};
export function liveOrb(unit,seq){
 const orb=unit?.linkOrb;
 return orb&&unit.hp>0&&seq<orb.expires&&Object.hasOwn(linkOrbs,orb.role)?orb:null;
}
export function riposteBonus(charged){return charged?.60:.35}
export function liveRiposte(unit,seq){
 const riposte=unit?.riposte;
 return unit?.hp>0&&riposte&&seq<riposte.expires?riposte:null;
}

export function playTurn(wallet,id,seq,move,target,now=Date.now(),random=Math.random){
 const b=wallet.battle;
 if(!b||b.id!==id||b.seq!==seq||b.status!=='active')throw Error('This turn has already been resolved.');
 if(!['strike','pulse','ultimate','guard','break','retreat'].includes(move))throw Error('Choose a battle action.');
 const actorIndex=b.turn,actor=b.allies[actorIndex];
 if(!actor?.hp)throw Error('This turn has already been resolved.');
 const intent=enemyIntent(b),foeTarget=b.enemies[target],special=move==='pulse'||move==='ultimate';
 const tactic=tacticDescription(b,actor,special?move:'strike'),key=b.remix===86084399?keyTarget(b):-1;
 if(move==='retreat'&&b.tutorial)throw Error(tutorialRetreatMessage);
 if(move!=='retreat'&&!foeTarget?.hp)throw Error('Choose a standing enemy.');
 if((move==='strike'||special)&&combatTarget(b.enemies,target)!==target)throw Error('Choose a marked enemy.');
 if(!tactic)throw Error('This card has no ultimate move.');
 const {kit,cost,wait,locked,level}=tactic;
 if(special&&locked)throw Error('This move unlocks at card level '+level+'.');
 if(special&&(wait||b.charge<cost))throw Error(wait?'That move is cooling down.':'Build more charge first.');
 if(move==='break'&&(!intent.charged||target!==intent.index||b.charge<1))throw Error('Disrupt needs one charge and must target the charging enemy.');
 if(!b.economyVersion){for(const u of b.enemies)if(u.hp>0)u.bounty=clamp(Math.round(u.bounty*.4),...arenas[b.tier-1]);b.economyVersion=2}
 if(b.damageDealt==null||b.damageTaken==null)Object.assign(b,battleDamageTotals(b));
 b.events=[];b.seq++;
 if(move==='retreat'){b.status='retreated';b.log.unshift('Squad withdrew with all earned bounties.');return b}
 let interrupted=false;
 const emit=(kind,side,index,amount,extra={})=>b.events.push({kind,side,index,amount,...extra});
 const notes=[];
 function damage(side,index,raw,extra){
  const u=b[side][index];if(!u?.hp)return 0;
  const attackingSide=side==='enemies'?'allies':'enemies';
  let evasion;
  if(u.evade&&directHits.has(extra.kind)){
   evasion=u.evade===1?'Damage nullified':'Dodged';
   raw*=1-u.evade;delete u.evade;
   emit('status',side,index,0,{name:evasion,atContact:true});
  }
  if(u.weak&&raw>0){raw*=1+weakDamageBonus;u.weak=false;u.weakValue=0;}
  const incoming=Math.max(0,Math.round(raw)),shieldable=Math.round(incoming*(1-(extra.pierce||0)));
  const absorbed=Math.min(u.shield||0,shieldable);
  u.shield=(u.shield||0)-absorbed;
  const rawDamage=incoming-absorbed,amount=Math.min(u.hp,rawDamage);u.hp-=amount;
  if(side==='enemies')b.damageDealt+=amount;else b.damageTaken+=amount;
  // Campaign impact sounds can distinguish an overkill from a normal finishing blow.
  const overflow=b.campaign&&rawDamage>amount?{rawDamage}:{};
  emit(extra.kind,side,index,amount,{...extra,...overflow,absorbed,shield:u.shield,...(evasion?{evasion}:{})});
  const source=b[attackingSide][extra.from],credit=source?{sourceId:source.id,sourceName:source.name}:{};
  if(extra.castKey!==undefined&&(extra.area||extra.signature&&directHits.has(extra.kind)))credit.castKey=extra.castKey;
  if(!u.hp){
   u.defeat=credit.defeat=defeatFromHit(extra,rawDamage-amount,u.maxHp);
   if(side==='enemies'){
    const reward=b.campaign?campaignKnockoutCoins(b,u):b.economyVersion>=3?coinReward(u.bounty):u.bounty;
    const bounty=earnCoins(wallet,reward);
    b.kills++;
    b.earned=roundCoins(b.earned+bounty);
    if(source){
     b.takedowns??={};b.takedowns[source.id]=(b.takedowns[source.id]||0)+1;
    }
    emit('knockout',side,index,bounty,credit);
    notes.push((source?source.name+' knocked out '+u.name:u.name+' KO')+' · +'+bounty.toLocaleString('en-US')+' coins.');
   }else{
    wallet.injuries??={};wallet.injuries[u.id]=now+u.recovery*1000;emit('injury',side,index,u.recovery,credit);notes.push(u.name+' entered recovery.');
   }
  }else if(amount>0&&u.hp*100<u.maxHp*execution.threshold){
   const stealer=b[attackingSide].findIndex(card=>card.hp>0&&Number(card.id)===execution.id);
   if(stealer>=0){
    const finisher=b[attackingSide][stealer];
    notes.push(finisher.name+(source&&source!==finisher?' stole the takedown on ':' executed ')+u.name+'.');
    damage(side,index,u.hp,{kind:'execute',from:stealer,school:'rupture',art:'scythe',name:execution.name,
     seed:execution.id,signature:true,cinematic:'execute',arenaScene:execution.id,pierce:1});
   }
  }
  return amount;
 }
 function restore(side,index,raw,kind,strength){
  const u=b[side][index];if(!u?.hp)return;
  if(kind==='shield'){
   const past=u.shield||0;
   const gained=b.movesVersion>=fixedMoveVersion&&strength!==undefined?wardShield(u,strength):Math.round(raw);
   u.shield=Math.min(Math.round(u.maxHp*.32),past+gained);
   if(u.shield>past)emit('shield',side,index,u.shield-past,{shield:u.shield});
  }else{
   const gain=Math.min(u.maxHp-u.hp,Math.round(raw));u.hp+=gain;if(gain||kind==='guard')emit(kind,side,index,gain);
  }
 }
 function resolveEffects(profile,{side,other,from,to,attack,dealt,conditions,splash,castKey}){
  for(const [kind,target,amount,condition] of profile.effects){
   if(condition&&!conditions[condition])continue;
   const friendly=allyEffects.has(kind),team=friendly?side:other;
   const targets=effectTargets(target,b[team],friendly?from:to);
   for(const index of targets){
    const u=b[team][index];
    const status=(name,extra)=>emit('status',team,index,0,{name,art:profile.art,castKey,...extra});
    switch(kind){
     case 'hit':splash(index,amount,areaTargets.has(target));break;
     case 'heal':restore(team,index,attack*amount,'heal');break;
     case 'mend':restore(team,index,u.maxHp*amount,'heal');break;
     case 'drain':restore(team,index,dealt*amount,'heal');break;
     case 'shield':restore(team,index,attack*amount,'shield',amount);break;
     case 'evade':{
      u.evade=Math.max(u.evade||0,amount);
      status(u.evade===1?'Nullify ready':'Dodge ready',{cue:u.evade===1?'ward':'dodge'});
      break;
     }
     case 'fury':u.fury=Math.max(u.fury||0,amount);status('Attack boosted',{cue:'charged'});break;
     case 'haste':{
      if(!(u.readyAt>b.seq))break;
      const ready=Math.max(b.seq,u.sealedUntil||0,u.readyAt-amount);
      if(ready<u.readyAt){u.readyAt=ready;status('Cooldown advanced',{cue:'charged'})}
      break;
     }
     case 'stagger':
      u.staggerUntil=Math.max(u.staggerUntil||0,b.seq+amount);
      status('Staggered',{cue:'interrupt'});break;
     case 'purge':
      if(u.marked||u.weak){u.marked=false;u.markValue=0;u.weak=false;u.weakValue=0;status('Cleansed')}
      break;
     case 'mark':
      u.markValue=Math.max(amount,u.marked?u.markValue||.25:0);u.marked=true;
      status('Marked');break;
     case 'weak':
      u.weak=true;status('Weak');break;
     case 'strip':
      if(u.shield>0){u.shield=Math.round(u.shield*(1-amount));status('Shield stripped',{shield:u.shield})}
      break;
     case 'steal':{
      const caster=b[side][from],room=Math.max(0,Math.round(caster.maxHp*.32)-(caster.shield||0));
      const transfer=Math.min(room,Math.round((u.shield||0)*amount));
      if(transfer){u.shield-=transfer;status('Shield stolen',{shield:u.shield});restore(side,from,transfer,'shield')}
      break;
     }
     case 'lock':
      u.sealedUntil=Math.max(u.sealedUntil||0,b.seq+amount);
      u.readyAt=Math.max(u.readyAt||0,b.seq+amount);
      if(team==='enemies'&&index===intent.index&&intent.charged)interrupted=true;
      status('Signature sealed');break;
     case 'charge':
      // Hostile cards regain cooldown rather than drawing from the player's charge.
      if(side==='allies'){
       const gain=Math.min(3-b.charge,amount);b.charge+=gain;if(gain)status('+'+gain+' charge');
      }else if(u.readyAt>b.seq)u.readyAt=Math.max(b.seq,u.sealedUntil||0,u.readyAt-amount);
      break;
    }
   }
  }
 }
 function cast(side,from,to,signature,scale){
  const allied=side==='allies',other=allied?'enemies':'allies';
  const caster=b[side][from],victim=b[other][to],equipped=allied?kit:arenaSkillsFor(caster,0,b.movesVersion>=routineVersion);
  const borrowed=signature&&mirroredSkill(equipped,victim,u=>arenaSkillsFor(u,0,b.movesVersion>=routineVersion)),ability=borrowed||equipped;
  const native=signature?ability.native:null,rules=native&&!native.legacy?native:null;
  const school=signature?ability.signature:ability.basic,art=signature?ability.signatureArt:ability.basicArt;
  const strength=technique(ability,school).mult;
  const rider=signature?ability.rider:null,label=signature?ability.signatureName:ability.basicName;
  const name=label.startsWith(caster.name+' · ')?label.slice(caster.name.length+3):label;
  const kind=allied?(signature?'pulse':'strike'):'retaliate';
  const cinematic=rider==='tidal'?'tidal':rider==='green'?'railshot':null;
  const style=signature?ability.style:0,reversing=style===3&&caster.hp*2<caster.maxHp;
  const castKey=b.events.length,startHp=victim.hp;
  const pierce=rider==='green'?.65:rules?.pierce||0;
  const arenaScene=signature?equipped.signatureScene:arenaAttackScenes.has(equipped.card)?equipped.card:null;
  const fx={kind,from,school,art,name,signature,ultimate:allied&&move==='ultimate',cinematic,tier:caster.tier,style,seed:ability.seed,castKey,pierce,sourceCard:caster.id,
   ...(ability.routine?{routine:ability.routine}:{}),
   ...(native?{pose:native.pose,visual:native.visual,signatureRank:native.rank,native:true}:{}),
   ...(arenaScene?{arenaScene,moveSlot:signature?equipped.arenaSlot:'strike'}:{}),
   ...(borrowed?{copiedFrom:victim.name}:{})};
  const wasMarked=victim.marked,wasWeak=victim.weak,hadShield=victim.shield>0;
  const conditions=rules?castConditions(caster,victim,allied?intent.charged&&to===intent.index:special&&to===actorIndex):null;
  let power=caster.attack*(signature?ability.power:ability.basicPower)*scale*(.97+.06*random());
  const riposte=allied&&!signature&&liveRiposte(victim,seq);
  if(riposte){
   power*=1+riposte.boost;delete victim.riposte;fx.riposte=true;
   notes.push(caster.name+' countered '+victim.name+' with a riposte.');
  }
  if(reversing)power*=1.28;
  if(signature&&hasOpening(ability.trigger,caster,victim,b[other]))power*=1.20;
  if(caster.fury){power*=1+caster.fury;delete caster.fury}
  if(wasMarked){power*=(1+(victim.markValue||.25))*(!rules&&school==='lance'?1+strength:1);victim.marked=false;victim.markValue=0}
  if(!rules&&school==='shatter'&&hadShield){victim.shield=0;power*=1+strength}
  if(!rules&&school==='surge'&&victim.hp/victim.maxHp>.70)power*=1+strength;
  if((rider==='finisher'||rider==='encore')&&victim.hp/victim.maxHp<.4)power*=rider==='encore'?1.65:1.45;
  notes.push(caster.name+(borrowed?' copied '+victim.name+'’s '+name:' used '+name+' on '+victim.name)+'.');
  const dealt=damage(other,to,power,fx),help=mostHurt(b[side]);
  const splash=(i,mult,area=false)=>damage(other,i,mult*caster.attack*scale,{...fx,kind:'follow',cinematic:null,...(area?{area:true}:{})});
  if(rules){
   conditions.knockout=dealt>=startHp;
   resolveEffects(rules,{side,other,from,to,attack:caster.attack*scale,dealt,conditions,splash,castKey});
   return;
  }
  const adjacent=active(b[other],to+1);
  if(school==='chain'&&adjacent>=0&&adjacent!==to)splash(adjacent,dealt/Math.max(1,caster.attack*scale)*strength);
  if(school==='siphon')restore(side,help,dealt*strength,'heal');
  if(reversing)restore(side,from,dealt*.18,'heal');
  if(school==='ward')restore(side,help,caster.attack*strength,'shield',strength);
  if(victim.hp){
   if(school==='rupture'||rider==='expose'||rider==='watch'){victim.marked=true;victim.markValue=school==='rupture'?strength:.25}
   if(school==='vortex'||rider==='hive'||style===2)victim.weak=true;
  }
  if(rider==='repair')restore(side,help,caster.attack*.40,'heal');
  if(rider==='blood'&&caster.hp<caster.maxHp*.50)restore(side,from,caster.attack*.55,'heal');
  if(rider==='checkpoint')restore(side,help,b[side][help].maxHp*.14,'heal');
  if(rider==='hive'||rider==='barrier')b[side].forEach((_,i)=>restore(side,i,caster.attack*.18,'shield',.18));
  if(rider==='ricochet'&&adjacent>=0&&adjacent!==to)splash(adjacent,.42);
  if(rider==='tidal'||rider==='collapse')b[other].forEach((u,i)=>{if(i!==to&&u.hp)splash(i,rider==='tidal'?.32:hadShield?.52:.26,true)});
  if(rider==='undertow'){const weak=mostHurt(b[other],to);if(weak>=0)splash(weak,.43)}
  if(rider==='bloom'||(signature&&ability.form==='backline')){
   const strong=strongestOther(b[other],to);if(strong>=0)splash(strong,rider==='bloom'?.40:.32);
  }
  if(signature&&ability.form==='crossfire')b[other].forEach((u,i)=>{if(i!==to&&u.hp)splash(i,.18,true)});
  if(rider==='harvest'&&!victim.hp)restore(side,from,caster.attack*.45,'heal');
  if(rider==='flurry'||rider==='rings'){for(let n=0;n<2&&victim.hp;n++)splash(to,rider==='rings'?.36:.23)}
  if(allied&&(rider==='refund'||rider==='checkpoint'||(rider==='key'&&to===intent.index)))b.charge=Math.min(3,b.charge+1);
  if(allied&&rider==='encore'&&!victim.hp)b.charge=Math.min(3,b.charge+2);
  if(allied&&victim.hp&&to===intent.index&&((intent.charged&&['interrupt','watch'].includes(rider))||rider==='key'||(rider==='night'&&wasWeak)))interrupted=true;
  if(!allied&&victim.hp&&['key','interrupt','watch','night'].includes(rider))victim.weak=true;
 }
 if(move==='guard'){
  b.charge=Math.min(3,b.charge+1);
  const cover=b.allies[intent.aim];
  restore('allies',intent.aim,cover.maxHp*(b.remix===10565740?.22:.12),'guard');
  notes.push(actor.name+' covered '+cover.name+'.');
 }else if(move==='break'){
  b.charge--;interrupted=true;
  damage('enemies',target,actor.attack*.52,{kind:'strike',from:actorIndex,school:'shatter',art:'saw',name:'Disrupt',seed:kit.seed});
  if(foeTarget.hp){
   const expires=Math.max(foeTarget.sealedUntil||0,b.seq+3);
   foeTarget.sealedUntil=expires;foeTarget.readyAt=Math.max(foeTarget.readyAt||0,expires);
   emit('status','enemies',target,0,{name:'Signature sealed',art:'saw'});
   notes.push(foeTarget.name+'’s signature was sealed.');
  }
 }else{
  const chargeGain=b.remix===34085027&&b.seq%2===0?2:1;
  b.charge=clamp(b.charge+(special?-cost:chargeGain)+(target===key?1:0),0,3);
  if(special&&!b.infiniteCharge)actor.readyAt=seq+kit.cooldown;
  const arenaPower=!special&&b.remix===4284013&&b.seq%3===0?1.35:special&&b.remix===44062068&&foeTarget.hp/foeTarget.maxHp<.30?2:1;
  const orb=liveOrb(foeTarget,seq);
  cast('allies',actorIndex,target,special,arenaPower);
  if(!special&&foeTarget.hp){
   foeTarget.linkOrb={owner:actor.id,role:actor.role,expires:b.seq+2};
  }else if(special&&orb&&orb.owner!==actor.id){
   delete foeTarget.linkOrb;
   const effect=linkOrbs[orb.role],extra={kind:'follow',from:actorIndex,school:effect.school,name:effect.name,link:true,seed:kit.seed};
   emit('link','enemies',target,0,{name:effect.name,school:effect.school});
   damage('enemies',target,actor.attack*.35,extra);
   if(orb.role==='Runner')b.charge=Math.min(3,b.charge+1);
   if(orb.role==='Sentinel')restore('allies',intent.aim,actor.attack*.45,'shield',.45);
   if(orb.role==='Striker'){
    const neighbor=active(b.enemies,target+1);
    if(neighbor>=0&&neighbor!==target)damage('enemies',neighbor,actor.attack*.35,extra);
   }
   notes.push(actor.name+' linked the '+effect.name.toLowerCase()+'.');
  }
 }
 // In Campaign a knockout cancels that card's skill. A surviving teammate
 // can answer with its own basic attack, never the eliminated card's skill.
 if(b.campaign&&!b.enemies[intent.index].hp&&!interrupted&&!intent.staggered){
  const replacement=active(b.enemies,intent.index+1);
  if(replacement>=0){
   notes.push(b.enemies[replacement].name+' stepped in to attack.');
   intent.index=replacement;
   intent.charged=false;
  }
 }
 const caster=b.enemies[intent.index];
 if(b.enemies.every(u=>!u.hp)){
  b.status='won';
  const record={tier:b.tier,turns:b.seq,survivors:b.allies.filter(u=>u.hp>0).length};
  record.score=record.tier*100000+record.survivors*1000+Math.max(0,999-record.turns);
  if(!wallet.arenaBest||record.score>wallet.arenaBest.score)wallet.arenaBest=record;
  if(b.campaign)settleCampaignClear(wallet,b,record.survivors);
  if(b.remix){wallet.remixWins??={};wallet.remixWins[b.remix]=(wallet.remixWins[b.remix]||0)+1}
 }else{
  if(caster.hp){
   const sleep=b.remix===13519&&b.seq===1||b.remix===89886591&&b.seq%3===0;
   const stagger=!intent.charged&&nextBasicStaggered(caster,b.seq);
   if(interrupted||sleep){
    emit('interrupt','enemies',intent.index,0,{name:sleep?'Missed cast':'Cast interrupted'});notes.push(caster.name+' lost the cast.');
   }else if(stagger){
    delete caster.staggerUntil;
    emit('interrupt','enemies',intent.index,0,{name:'Staggered'});notes.push(caster.name+' staggered and missed its attack.');
   }else{
    if(intent.charged)caster.readyAt=seq+arenaSkillsFor(caster,0,b.movesVersion>=routineVersion).cooldown;
    const pressure=b.campaignRewardVersion>=8?1:.72+.039*b.tier;
    let scale=pressure*(move==='guard'?.29:1);
    if(b.remix===86407629&&b.seq%3===0)scale*=.5;
    cast('enemies',intent.index,intent.aim,intent.charged,scale);
    if(move==='guard'&&b.allies[intent.aim].hp){
     const boost=riposteBonus(intent.charged),previous=liveRiposte(caster,b.seq);
     caster.riposte={boost:Math.max(boost,previous?.boost||0),expires:b.seq+3};
     emit('status','enemies',intent.index,0,{name:'Riposte ready',art:'echo'});
     notes.push(caster.name+' is open to a riposte for three turns.');
    }
   }
  }else notes.push('The caster went down before it could attack.');
  b.enemyTurn=active(b.enemies,intent.index+1);
  const next=active(b.allies,actorIndex+1);
  if(next<0)b.status='lost';else b.turn=next;
 }
 if(b.infiniteCharge)b.charge=3;
 b.log.unshift(notes.join(' '));b.log=b.log.slice(0,12);return b;
}

// Resolve a copy at the midpoint damage roll. The preview uses the same shields,
// riders, knockouts and enemy targeting as the committed turn.
export function forecastMove(b,move,target){
 const preview={coins:0,battle:structuredClone(b)};
 playTurn(preview,b.id,b.seq,move,target,0,()=>.5);
 const events=preview.battle.events;
 const damage=events.filter(e=>['strike','pulse','follow','retaliate','execute'].includes(e.kind));
 return {
  dealt:damage.filter(e=>e.side==='enemies').reduce((n,e)=>n+e.amount,0),
  incoming:damage.filter(e=>e.side==='allies').reduce((n,e)=>n+e.amount,0),
  knockouts:events.filter(e=>e.kind==='knockout').length,
  stopsCast:!events.some(e=>e.kind==='retaliate'),
  injuries:events.filter(e=>e.kind==='injury').length
 };
}

const walletFrom = async (action,args) => (await gameCommand(action,args)).wallet;
export const saveSquad = (ids,finishes) => walletFrom('arena.squad',{ids,finishes});
export const enterArena = (ids,tier,remixId=null,{campaign=false}={}) => walletFrom('arena.begin',{ids,tier,remixId,campaign});
export const battleAction = (id,seq,move,target) => gameCommand('arena.move',{id,seq,move,target},undefined,{deferReward:true});
export const leaveResults = id => walletFrom('arena.leave',{id});
export const startDrill = async (id,kind) => (await gameCommand('drill.begin',{id,kind,version:drillVersion(kind)},null)).result;
function advanceTraining(w,{id,kind,cap,difficulty},{units,xp,legacyLevels,minimumMastery=0,minimumLevel=1}){
 const current=trainingOf(w.training?.[id],cap);
 const before=current[kind],credit=(current.drillCredit?.[kind]||0)+units;
 const levels=legacyLevels??Math.floor(credit/drillUpgradeUnits);
 const gained=Math.min(cap-before,Math.max(levels,minimumMastery-before));
 current[kind]+=gained;
 if(legacyLevels===undefined){
  const remaining=current[kind]<cap?credit%drillUpgradeUnits:0;
  if(remaining)(current.drillCredit??={})[kind]=remaining;
  else if(current.drillCredit)delete current.drillCredit[kind];
 }
 // Limit new drill XP only. A previously fed card keeps all of its levels.
 const saved=cardGrowth(current,difficulty).xp;
 const limit=Math.min(trainingLevelCap,cardLevelCap(difficulty));
 const room=Math.max(0,xpAt(limit)-saved);
 const milestoneXp=xpAt(Math.min(minimumLevel,limit))-saved;
 const award=room?Math.min(room,Math.max(trainingXP(w,xp),milestoneXp)):0;
 const growth=addCardXP(current,award,difficulty);
 w.training??={};
 const previous=w.training[id];
 w.training[id]={...current};
 // A rank change can temporarily lower the usable cap without erasing earned levels.
 if(previous?.drillsVersion===1)for(const key of Object.keys(drillTypes)){
  w.training[id][key]=Math.max(current[key],previous[key]||0);
 }
 w.trainingRevision=(w.trainingRevision||0)+1;
 return {gained,growth,progress:current};
}
export function grantTraining(w,token,score,now,difficulty,accuracy=0){
 const drill=w.drills?.[token];
 const maximum=drill?.endless?Math.max(0,Math.floor((now-drill.start)/450)+2):8;
 if(!drill||!Number.isSafeInteger(score)||score<0||score>maximum)throw Error('This training result has already closed or is invalid.');
 const {id,kind}=drill,cap=drill.capacity??legacyDrillCap,modern=drill.rewardVersion>=2;
 const course=kind==='saw'&&drill.version>=firstSawRunVersion?sawRunCourse:kind;
 delete w.drills[token];
 const masteryBonus=drill.rewardVersion>=3?Math.floor(score*2*accuracy/100):0;
 const rawXp=score*(modern?drillCardXpPerClear:8),xpScale=sawRunXpScale(kind,drill.version);
 const baseXp=Math.floor(rawXp*xpScale);
 const accuracyXp=drill.rewardVersion>=3?Math.floor(score*3*accuracy/100):0;
 const result=advanceTraining(w,{id,kind,cap,difficulty},{
  units:score*drillUnitsPerClear+masteryBonus,xp:Math.floor((rawXp+accuracyXp)*xpScale),legacyLevels:modern?undefined:Math.floor(score/2)
 });
 const newBest=drill.endless&&score>(w.drillBest?.[id]?.[course]||0);
 if(newBest){
  w.drillBest??={};w.drillBest[id]??={};w.drillBest[id][course]=score;
 }
 return {id,kind,course,...result,newBest,score,accuracyXp:Math.max(0,result.growth.xp-baseXp)};
}
export function grantDifficultyTraining(w,run,card){
 const {score}=run.board,id=run.cardId,extreme=run.extremeAt!==undefined,ill=run.illAt!==undefined;
 const newBest=score>(w.difficultyBest||0);
 if(newBest)w.difficultyBest=score;
 let training;
 if(card){
  const milestone=ill?illDifficultyLevel:extreme?extremeDifficultyLevel:0;
  const extra=Math.max(0,score-(run.illAt??run.extremeAt??score));
  training=advanceTraining(w,{id,kind:'spike',cap:trainingCapacity(card.row),difficulty:card.row[6]},{
   units:Math.floor(score*drillUpgradeUnits/difficultyPointsPerUpgrade),xp:score*drillCardXpPerClear,
   minimumLevel:milestone||1,minimumMastery:milestone+Math.floor(extra/difficultyPointsPerUpgrade)
  });
 }
 return {id,kind:'spike',score,extreme,ill,newBest,unowned:!card,...training,
  playerXpEarned:Math.min(48,Math.floor(score/12))+(newBest?8:0)};
}
export const checkpointDrill = (token,proof) => gameCommand('drill.checkpoint',{token,proof},null);
export async function finishDrill(token,proof){
 const {wallet,result} = await gameCommand('drill.finish',{token,proof});
 return {wallet,...result};
}
export const startRemix = async(id,mode='normal') => (await gameCommand('remix.begin',{id,mode,version:remixPhysicsVersion},null)).result;
export const checkpointRemix = (token,proof) => gameCommand('remix.checkpoint',{token,proof});
export const recordRemix = (token,proof) => gameCommand('remix.finish',{token,proof});
