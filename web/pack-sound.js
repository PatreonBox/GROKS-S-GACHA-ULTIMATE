import {campaignAttackClips} from './campaign-attack-sound.js';
import {combatSupportClips} from './combat-support-sounds.js';
import {combatReactionClips} from './combat-reaction-sounds.js';
import {gdArenaCore,gdArenaElements,gdArenaStings,gdBloopCues,gdShieldCues,gdArenaPhysical,kingdomBattleClips} from './gd-arena-clips.js';
import {griefRecording} from './rare-level-tracks.js';
import {startRareScore} from './rare-scores.js';
import {setGameMusicActive} from './game-music-focus.js';
import {audioPercent,onAudioLevels} from './audio-levels.js';
import {synthCue} from './tactical-audio.js';
import {packCues} from './pack-cues.js';
import {cardRarities} from './card-rarity.js';
import {rareTiers} from './rare-reveal-tiers.js';

import {battleCues,difficultyCueNames} from './battle-cues.js';
import {findRemix} from './remixes.js';
import {legendCues,memeCues} from './legend-cues.js';
const cues={...packCues,...battleCues,...legendCues,...memeCues};
const faceSample=(name,length,level,offset=0)=>({src:'/reveal-media/faces/'+name+'.mp3',clip:[offset,length],level});
const cardFaces=new Map([
 ['Easy',faceSample('easy',1.93,.95)],
 ['Normal',faceSample('normal',.55,1)],
 ['Hard',faceSample('hard',.52,.72)],
 ['Harder',faceSample('harder',1.37,.58)],
 ['Insane',faceSample('insane',1.21,.72)],
 ['Easy Demon',faceSample('easy-demon',.95,1)],
 ['Medium Demon',faceSample('medium-demon',1.43,.84)],
 ['Hard Demon',faceSample('hard-demon',.89,.80,.045)],
 ['Insane Demon',faceSample('insane-demon',.66,.72)],
 ['Extreme Demon',faceSample('extreme-demon',1.39,.70)]
]);
const foilSamples={
 holo:{src:'/reveal-media/finishes/koiroylers-shine-02-355934.mp3',clip:[.085,2.55],level:.71},
 antimatter:{src:'/reveal-media/finishes/benkirb-shine-11-268907.mp3',clip:[.145,2.19],level:.95}
};
export function gachaResultSound(percent){
 if(!(percent>0&&Number.isFinite(percent)))return 'gachaRegular';
 if(percent<=100/rareTiers[0].n)return 'gachaVeryRare';
 if(percent<=1)return 'gachaGood';
 if(percent<=10)return 'gachaOkay';
 return 'gachaRegular';
}
export function extremeCue(rank){
 if(rank===1)return 'rank1';
 if(rank>0){for(const ceiling of [10,25,100,250])if(rank<=ceiling)return 'top'+ceiling}
 return 'listedExtreme';
}
function landingDuration(tier,rank,odds,difficulty){
 const face=cardFaces.get(difficulty);
 if(face)return face.clip[1];
 if(tier>=10)return legendCues[extremeCue(tier>10?1:rank)][1];
 return odds<=1?.43:(battleCues[difficultyCueNames[tier]]?.[1]??.24);
}
export function revealSpacing(difficulty,tier,rank,odds,id,audioEnabled=true){
 const remix=findRemix(id),length=landingDuration(tier,rank,odds,audioEnabled?difficulty:undefined);
 return Math.max(280,Math.round((length+(remix?memeCues[remix.cue][1]+.06:0)+.04)*1000));
}
const asset='/assets/audio/arcade-v3.mp3';
// Trim only the quiet lead-ins in the supplied Orb clips, in seconds.
const orbOffsets={lights:.024,blank:.046,charge1:.081,charge2:.006,charge3:.021,overload:.025,
 merge:.023,sip:.09,inhale:.065,glass:0,burp:.047,exhale:.48,scan:.061};
const gameSamples={armyOof:'/arcade-audio/army-ko.mp3',armyHurt:'/arcade-audio/army-hurt.mp3',
 buildError:'/assets/audio/build-error.mp3',cardChomp:'/reward-media/card-chomp.mp3',gdPlay:'/assets/audio/gd-play.mp3',gdDeath:'/assets/audio/gd-death.mp3?v=2',gdAchievement:'/assets/audio/gd-achievement.mp3',arcade:'/assets/audio/gd-minigames.mp3',mint:'/assets/audio/gd-mint.mp3',ui:'/assets/audio/soft-ui-tap.mp3',packTear:'/assets/audio/pack-paper-tear.mp3',
 gdComplete:'/arcade-audio/gd-level-complete.mp3',gachaRegular:'/arcade-audio/level-complete.mp3',
 gachaVeryRare:'/reveal-media/results/very-rare.mp3',
 gachaGood:'/reveal-media/results/good.mp3',gachaOkay:'/reveal-media/results/okay.mp3',
 coin:'/assets/audio/mine-coin.mp3',coinDrop:'/assets/audio/coin-drop.mp3',coinCollect:'/reward-media/coin-collect.mp3',
 keys:'/reveal-media/demon-key-pickup.mp3',gdBonus:'/reward-media/bonus-sound-effect.mp3',
 magicDing:'/reward-media/magic-ding.mp3',
 unlockGauntlet:'/reward-media/unlockGauntlet.ogg',
 gdQuit:'/reward-media/quit-sound-effect.mp3',gdUnlocked:'/reward-media/unlocked-sfx.mp3',gdUpgrade:'/reward-media/buy-item-geometry-dash.mp3',
 placeFlag:'/arcade-audio/place-flag.mp3',
 gdkninja:'/arcade-audio/gdk-ninja.mp3',
 gdkretro:'/arcade-audio/gdk-retro.mp3',
 gdkpad:'/arcade-audio/gdk-pad.mp3',
 gdkboing:'/arcade-audio/gdk-boing.mp3',
 gdkhigh:'/arcade-audio/gdk-high.mp3',
 gdklegend:'/arcade-audio/gdk-legend.mp3',

 portalBloop1:'/assets/audio/floraphonic-bloop-1-184019.mp3',portalBloop2:'/assets/audio/floraphonic-bloop-2-186531.mp3',
 difficultyDrop:'/arcade-audio/training/sub-drop.mp3',
 forgeCharge:'/arcade-audio/training/forge-charge.mp3',forgeHammer1:'/arcade-audio/training/hammer-1.mp3',
 forgeHammer2:'/arcade-audio/training/hammer-2.mp3',forgeHammer3:'/arcade-audio/training/hammer-3.mp3',
 combatVictory:'/arcade-audio/combat-victory.mp3',
 shards:'/reward-media/shards-sfx.mp3',campaignAttacks:'/campaign-sfx/campaign-attacks.mp3',combatSupport:'/campaign-sfx/support.mp3',combatReactions:'/campaign-sfx/reactions.mp3',
 arenaCore:'/campaign-sfx/gd-arena-core.mp3',arenaElements:'/campaign-sfx/gd-arena-elements.mp3',arenaStings:'/campaign-sfx/gd-stings.mp3',griefSting:griefRecording,arenaBloop:'/campaign-sfx/gd-bloop.mp3',arenaShields:'/campaign-sfx/gd-shields.mp3',
 arenaPhysical:'/campaign-sfx/gd-arena-physical.mp3',kingdomBattle:'/campaign-sfx/kingdom-battle.mp3',
 expFly:'/assets/audio/exp-fly.mp3',levelSingle:'/assets/audio/player-level-up.mp3',levelMulti:'/assets/audio/player-level-multi.mp3',levelMilestone:'/assets/audio/player-level-milestone.mp3'};
const gameCues={
 armyOof:[[0,null],null,'impact','armyOof'],
 armyHurt:[[0,null],null,'impact','armyHurt'],
 buildError:[[0,.39],'injury','ui','buildError'],
 gdkninja:[[0,null],null,'gameMove','gdkninja'],
 gdkretro:[[0,null],null,'gameMove','gdkretro'],
 gdkpad:[[0,null],null,'gameMove','gdkpad'],
 gdkboing:[[0,null],null,'gameMove','gdkboing'],
 gdkhigh:[[0,null],null,'gameMove','gdkhigh'],
 gdklegend:[[0,null],null,'gameMove','gdklegend'],

 forgeCharge:[[0,null],null,'gameStart','forgeCharge'],
 forgeHammer1:[[0,null],null,'impact','forgeHammer1'],
 forgeHammer2:[[0,null],null,'impact','forgeHammer2'],
 forgeHammer3:[[0,null],null,'impact','forgeHammer3'],
 combatVictory:[[0,null],null,'gameOutcome','combatVictory'],
 stageClear:[kingdomBattleClips.stageClear,'victory','gameOutcome','kingdomBattle'],
 bossWin:[kingdomBattleClips.bossWin,'victory','gameOutcome','kingdomBattle'],
 battleBonus:[kingdomBattleClips.battleBonus,'victory','gameOutcome','kingdomBattle'],
 gameOver:[kingdomBattleClips.gameOver,'loss','gameOutcome','kingdomBattle'],
 cardChomp:[[0,null],null,'feed','cardChomp'],
 gdPlay:[[.233,.83],'telegraph','gameStart','gdPlay'],
 gdDeath:[[.045,.94],'injury','gameOutcome','gdDeath'],
 gdComplete:[[.16,3.65],'victory','gameOutcome','gdComplete'],
 battleDeath:[[.04,.82],'injury','impact','gdDeath'],
 gachaVeryRare:[[.12,.77],'results','gachaResult','gachaVeryRare'],
 gachaGood:[[0,.80],'results','gachaResult','gachaGood'],
 gachaOkay:[[0,4.50],'results','gachaResult','gachaOkay'],
 gachaRegular:[[0,1.40],'results','gachaResult','gachaRegular'],
 gdAchievement:[[0,1.82],'victory','achievement','gdAchievement'],
 gdBonus:[[.13,1.57],'bonus','claim','gdBonus'],
 gdCoinCollect:[[0,1.42],'mine','coinTap','coinCollect'],
 mineChime:[[0,.41],'mine','coinTap','coinCollect'],
 gdDemonKey:[[.112,1.388],'extraAccent','keys','keys'],
 gdShards:[[.116,.57],'bonus','mana','shards'],
 gdQuit:[[.27,null],'select','quit','gdQuit'],
 magicDing:[[0,2.87],'extraAccent','discovery','magicDing'],
 unlockGauntlet:[[0,3.912],'victory','unlock','unlockGauntlet'],
 gdUnlocked:[[.198,1.302],'victory','unlock','gdUnlocked'],
 gdUpgrade:[[0,1.28],'buy','upgrade','gdUpgrade'],
 jump:[[.05,.26],'sweep','gameMove'],
 orb:[[.55,.36],'charged','gameMove'],
 portal:[[1.05,.76],'miniPortal','gamePortal'],
 drillPortal:[campaignAttackClips.whoosh,'portalWhoosh','gamePortal','campaignAttacks'],
 drillClear:[gdArenaCore.portalPop,'charged','drillLane','arenaCore'],
 drillPerfect:[gdArenaCore.bell,'extraAccent','drillLane','arenaCore'],
 drillFall:[gdArenaCore.groan,'injury','impact','arenaCore'],
 placeFlag:[[0,null],'select','drillLane','placeFlag'],
 portalBloop1:[[.044,.185],'dodge','drillLane','portalBloop1'],
 portalBloop2:[[.032,.13],'dodge','drillLane','portalBloop2'],
 difficultyDrop:[[0,null],null,'dropFace','difficultyDrop'],
 forge:[[2.05,.42],'forge','gameMove'],
 mintTap:[[.025,.198],'mine','coin','mint'],
 mintUnlock:[[.445,.46],'extraAccent','coin','mint'],
 coin:[[0,.39],'mine','coinTap','coin'],
 coinDrop:[[0,.95],'extraAccent','coinDrop','coinDrop'],
 levelSingle:[[0,.91],'extraAccent','level','levelSingle'],
 levelMulti:[[0,.82],'results','level','levelMulti'],
 levelMilestone:[[0,1.38],'victory','level','levelMilestone'],
 uiTap:[[0,.13],'select','ui','ui']
};
const slideRates=[.94,.99,1.04,1.10,1.16,1.23];
const chestMixes=new Set(['legendary','mythic','ancient','exotic','celestial','secret','divine','apex','impossible']);
const chestFolder='/reveal-media/chests/';
const chestEffects={
 // Start just before the first impact so its transient lines up with the rendered contact.
 chestLand:{offset:.022,level:.79,fallback:'stack'},
 chestClick:{offset:0,level:.96,fallback:'forge'},
 chestOpen01:{offset:0,level:.87,fallback:'tear'},
 chest07:{offset:0,level:.77,fallback:'elite'},
 chest08:{offset:0,level:.58,fallback:'extreme'}
};
const mergeEffects={
 take:{src:'/reward-media/merge-take.mp3',offset:.095,level:.84},
 combine:{src:'/reward-media/merge-combine.mp3',offset:0,level:.70},
 success:{src:'/reward-media/merge-success.mp3',offset:.045,level:.82},
 wow:{src:'/reward-media/merge-wow.mp3',offset:0,level:.74}
};
const rarityIndex=id=>cardRarities.findIndex(rarity=>rarity.id===id);
const celestialIndex=rarityIndex('celestial'),divineIndex=rarityIndex('divine');

export function chestOpeningSound(rarity){
 const index=rarityIndex(rarity);
 if(index>=divineIndex)return 'chest08';
 return index>=celestialIndex?'chest07':'chestOpen01';
}

const channels={
 select:'menu',inspect:'menu',stack:'menu',buy:'pack',tear:'pack',sweep:'paper',
 star:'land',demon:'land',elite:'accent',extreme:'accent',bonus:'bonus',
 results:'reward',luck:'reward',extra:'reward',mine:'coin',
 ...Object.fromEntries(difficultyCueNames.map((n,i)=>[n,i>8?'accent':'land'])),
 ...Object.fromEntries(Object.keys(legendCues).map(n=>[n,'stinger'])),
 ...Object.fromEntries(Object.keys(memeCues).map(n=>[n,'meme'])),
 attack:'attack',charged:'attack',guard:'attack',enemyHit:'impact',knockout:'bonus',injury:'impact',victory:'reward',loss:'reward',heal:'reward',mineAccent:'coin',luckAccent:'bonus',extraAccent:'bonus'
};
const levelImpact={unlockGauntlet:1.60,levelSingle:.24,levelMulti:.16,levelMilestone:.40};
const musicLanes=new Set(['levelMusic','rareMusic','rareBed','chest','arenaMusic']);
const pageLanes=new Set(['achievement','claim','keys','mana','quit','unlock','navigation','levelMusic','xp','level']);
const limits={orb:4,feed:1,discovery:1,menu:1,pack:1,paper:2,land:2,cardFace:1,mergeFace:4,dropFace:1,cardFoil:1,gachaResult:1,accent:2,bonus:2,reward:1,achievement:1,claim:1,keys:1,mana:1,quit:1,unlock:1,coin:2,coinTap:5,coinDrop:1,level:1,xp:1,attack:2,impact:2,campaignMove:2,campaignImpact:3,combatSupport:3,combatReaction:1,combatCountdown:1,arenaSfx:5,arenaMusic:1,saleSfx:2,stinger:1,meme:1,gameMove:2,gamePortal:1,drillLane:1,gameStart:1,gameOutcome:1,levelMusic:1,ui:1,navigation:1,rareMusic:1,rareBed:1,chest:1,chestEffect:3,merge:1};

export function createPackSound(){
 let enabled=true,ctx=null,master=null,buffer=null,bytes=null,decoding=null,resuming=null;
 const buses={};
 function setBusLevels(){
  for(const [channel,bus] of Object.entries(buses)){
   const target=audioPercent(channel)/100,param=bus.gain,now=ctx.currentTime;
   if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
   else if(param.cancelScheduledValues){param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);}
   if(param.linearRampToValueAtTime)param.linearRampToValueAtTime(target,now+.015);
   else param.value=target;
  }
 }
 onAudioLevels(setBusLevels);
 const gameBuffers=new Map(),gameLoading=new Map(),gameFiles=new Map();
 const lastArenaSting=new Map();
 let stopRare=null,chestVersion=0,audioEpoch=0;
 let cardFaceVersion=0,foilVersion=0;
 let mineCount=0,generation=0,lastMine=-Infinity,lastMint=-Infinity,failedAt=-Infinity,cueSerial=0;
 const synths=new Set(),voices=new Set(),waiting=new Map(),accents=new Set(),cardAccents=new Set();
 try{enabled=localStorage.getItem('gdlb.packSound')!=='off'}catch{}

 function preload(){
  if(!enabled||buffer||performance.now()-failedAt<1500)return;
  if(!bytes)bytes=fetch(asset).then(response=>{
   if(!response.ok)throw Error('Audio unavailable');
   return response.arrayBuffer();
  }).catch(()=>{bytes=null;failedAt=performance.now();return null});
 }
 function unlock(event){
  if(!enabled||document.hidden)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   if(!ctx){
    ctx=new Audio({latencyHint:'interactive'});
    master=ctx.createDynamicsCompressor();
    master.threshold.value=-12;master.knee.value=10;master.ratio.value=3.5;
    master.attack.value=.003;master.release.value=.085;
    const limiter=ctx.createDynamicsCompressor(),output=ctx.createGain();
    limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=20;
    limiter.attack.value=.001;limiter.release.value=.09;
    output.gain.value=.89;
    master.connect(limiter);limiter.connect(output);output.connect(ctx.destination);
    for(const channel of ['sfx','music']){
     const bus=ctx.createGain();
     bus.gain.value=audioPercent(channel)/100;
     bus.connect(master);buses[channel]=bus;
    }
   }
   const activation=globalThis.navigator?.userActivation;
   if(ctx.state!=='running'&&(event?.isTrusted||!activation||activation.hasBeenActive)&&(!resuming||event?.isTrusted)){
    const attempt=ctx.resume().catch(()=>{});
    resuming=attempt;
    attempt.then(()=>{if(resuming===attempt)resuming=null;});
   }
   preload();
   if(bytes&&!decoding&&!buffer)decoding=bytes.then(data=>data?ctx.decodeAudioData(data.slice(0)):null)
    .then(decoded=>{buffer=decoded;if(decoded)bytes=null})
    .catch(()=>{bytes=null;failedAt=performance.now()}).finally(()=>{decoding=null});
  }catch{/* Audio support is optional for gameplay. */}
 }
 function fadeOut(voice,release=['rareMusic','rareBed','chest'].includes(voice.lane)?.095:.014){
  if(voice.stopping)return;
  voice.stopping=true;
  const now=ctx.currentTime,end=now+release;
  const level=voice.gain.gain;
  if(typeof level.cancelAndHoldAtTime==='function')level.cancelAndHoldAtTime(now);
  else{level.cancelScheduledValues(now);level.setValueAtTime(level.value,now)}
  level.linearRampToValueAtTime(0,end);voice.source.stop(end+.002);
 }
 function stopSynthScore(){
  stopRare?.();stopRare=null;
 }
 function stopScore(){
  stopSynthScore();
  for(const voice of voices)if(voice.lane==='rareMusic'||voice.lane==='rareBed')fadeOut(voice);
 }
 function score(tier,impact,duration){
  stopScore();
  if(enabled&&ctx&&!document.hidden)stopRare=startRareScore(ctx,buses.music,tier,impact,duration);
 }
 function silence(keepPageCues=false,finishEffects=false){
  stopScore();
  chestVersion++;
  stopCardFaces({finishEffects});
  accents.forEach(clearTimeout);accents.clear();waiting.clear();
  if(!finishEffects){for(const v of synths)v.stop();synths.clear()}
  for(const voice of voices){
   if(keepPageCues&&pageLanes.has(voice.lane))continue;
   if(finishEffects&&!musicLanes.has(voice.lane)&&!voice.source.loop&&voice.start<=ctx.currentTime)continue;
   fadeOut(voice);
  }
 }
 function stop({finishEffects=false}={}){generation++;silence(true,finishEffects)}
 function stopAll(){generation++;audioEpoch++;silence()}
 function emitClip(track,[offset,length],lane,rate,pan,level,loopLength=0,delay=0){
  const active=[...voices].filter(v=>v.lane===lane&&!v.stopping);
  if(active.length>=limits[lane])fadeOut(active[0],lane==='xp'?.18:undefined);
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=track;source.playbackRate.value=rate;gain.gain.value=level;
  const start=ctx.currentTime+delay;
  if(lane==='rareMusic'||lane==='rareBed'){
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.linearRampToValueAtTime(level,start+.07);
   if(!loopLength){
    gain.gain.setValueAtTime(level,start+length-.20);
    gain.gain.linearRampToValueAtTime(.0001,start+length);
   }
  }
  const stereo=ctx.createStereoPanner?.();
  const duck=lane==='rareBed'?ctx.createGain():null;
  source.connect(gain);
  if(duck)gain.connect(duck);
  const output=duck||gain;
  const bus=musicLanes.has(lane)?buses.music:buses.sfx;
  if(stereo){stereo.pan.value=pan;output.connect(stereo);stereo.connect(bus)}
  else output.connect(bus);
  const voice={source,start,gain,lane,duck,stopping:false};
  voices.add(voice);
  const music=bus===buses.music;
  if(music)setGameMusicActive(voice,true);
  source.onended=()=>{if(music)setGameMusicActive(voice,false);voices.delete(voice);source.disconnect();gain.disconnect();duck?.disconnect();stereo?.disconnect()};
  if(loopLength){source.loop=true;source.loopEnd=loopLength;source.start(start,offset)}
  else source.start(start,offset,length);
  return voice;
 }
 function emit(name,rate,pan,level){emitClip(buffer,cues[name],channels[name],rate,pan,level)}
 function preloadGame(bank,src=gameSamples[bank]){
  if(!enabled||!src||gameBuffers.has(bank))return;
  if(!gameFiles.has(bank)){
   const priority=src.startsWith('/campaign-sfx/')?'high':'auto';
   const file=fetch(src,{priority}).then(response=>{
    if(!response.ok)throw Error('Extra audio unavailable');
    return response.arrayBuffer();
   }).catch(()=>{gameFiles.delete(bank);return null});
   gameFiles.set(bank,file);
  }
  return gameFiles.get(bank);
 }
 function prepareGame(bank='arcade',src=gameSamples[bank]){
  unlock();
  if(!enabled||!ctx||!src||gameBuffers.has(bank))return;
  if(!gameLoading.has(bank)){
   const loading=preloadGame(bank,src).then(data=>data&&ctx.decodeAudioData(data))
    .then(decoded=>{if(decoded)gameBuffers.set(bank,decoded)})
    .catch(()=>{}).finally(()=>{gameLoading.delete(bank);gameFiles.delete(bank)});
   gameLoading.set(bank,loading);
  }
  return gameLoading.get(bank);
 }
 function prepareOrb(full=false){
  const samples=Object.keys(orbOffsets).slice(0,full?undefined:6);
  return Promise.all([...samples.map(k=>prepareGame('orb/'+k,'/orb/'+k+'.mp3')),
   prepareGame('portalBloop2'),prepareGame('gdDeath')]);
 }
 function playOrb(key,rate=1,delay=0){
  if(!enabled||document.hidden||!Object.hasOwn(orbOffsets,key))return false;
  const track=gameBuffers.get('orb/'+key),offset=orbOffsets[key];
  // Never enqueue a late transient. Prime missing samples for the next turn.
  if(ctx?.state!=='running'||!track||track.duration<=offset){
   prepareGame('orb/'+key,'/orb/'+key+'.mp3');return false;
  }
  cueSerial++;
  emitClip(track,[offset,track.duration-offset],'orb',rate,0,.55,0,delay);
  return true;
 }
 function stopOrb(){
  for(const voice of voices)if(voice.lane==='orb')fadeOut(voice);
 }
 function preparePackTear(){
  return ctx?prepareGame('packTear'):preloadGame('packTear');
 }
 const tearLoops=new WeakMap();
 function tearLoop(track,start,duration){
  if(tearLoops.has(track))return tearLoops.get(track);
  const rate=track.sampleRate,first=Math.round((start+duration*.16)*rate),last=Math.round((start+duration*.79)*rate);
  const overlap=Math.round(.028*rate),length=last-first-overlap;
  const loop=ctx.createBuffer(track.numberOfChannels,length,rate);
  for(let channel=0;channel<track.numberOfChannels;channel++){
   const samples=track.getChannelData(channel),output=loop.getChannelData(channel);
   output.set(samples.subarray(first+overlap,last));
   for(let i=0;i<overlap;i++){
    const blend=i/overlap,index=length-overlap+i;
    output[index]=output[index]*(1-blend)+samples[first+i]*blend;
   }
  }
  tearLoops.set(track,loop);
  return loop;
 }
 function createPackTearSound(){
  const scene=generation;
  let cancelled=false,progress=0,cut=null,lastAt=-Infinity,streakAt=0,streakFrom=0;
  let loading=null,scrape,finish,quietTimer;
  const active=()=>!cancelled&&generation===scene&&enabled&&!document.hidden&&audioPercent('sfx')>0;
  function stopScrape(){
   clearTimeout(quietTimer);
   if(voices.has(scrape))fadeOut(scrape,.028);
   scrape=null;
  }
  function playCut(){
   if(!cut||!active()||ctx?.state!=='running')return;
   const {at,complete,automatic,whole,previous,speed,pan}=cut;
   cut=null;
   if(performance.now()-at>(complete?240:80))return;
   const recorded=gameBuffers.get('packTear'),track=recorded||buffer;
   if(!track)return;
   const [start,duration]=recorded?[.064,.76]:cues.tear;
   if(complete){
    stopScrape();
    const fraction=automatic ? previous*.91 : whole ? 0 : .79;
    cueSerial++;
    finish=emitClip(track,[start+duration*fraction,duration*(1-fraction)],'pack',1,pan,.81);
    const gain=finish.gain.gain,now=finish.start;
    gain.setValueAtTime(0,now);
    gain.linearRampToValueAtTime(.81,now+.008);
    return;
   }
   if(!voices.has(scrape)||scrape.stopping){
    const loop=tearLoop(track,start,duration);
    cueSerial++;
    scrape=emitClip(loop,[0,loop.duration],'pack',.88,pan,0,loop.duration);
   }
   const now=ctx.currentTime,gain=scrape.gain.gain;
   if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
   else{gain.cancelScheduledValues(now);gain.setValueAtTime(gain.value,now)}
   gain.setTargetAtTime(.76*Math.min(1,Math.sqrt(speed/1.6)),now,.012);
   // Decay between strokes on the audio clock, even if input or animation stalls.
   gain.setTargetAtTime(0,now+.048,.016);
   scrape.source.playbackRate.setTargetAtTime(.81+Math.min(.29,speed*.12),now,.025);
   clearTimeout(quietTimer);
   quietTimer=setTimeout(stopScrape,420);
  }
  function pause(){
   if(!cut?.complete)cut=null;
   lastAt=-Infinity;
   stopScrape();
  }
  return {
   advance(next,position=.5,automatic=false){
    if(next<=progress)return;
    const previous=progress,at=performance.now(),elapsed=at-lastAt;
    progress=next;lastAt=at;
    if(!active())return;
    if(elapsed>125){streakAt=at;streakFrom=previous}
    const speed=elapsed>125 ? Math.min(.75,(next-previous)*18) : (next-previous)*1000/Math.max(12,elapsed);
    cut={at,complete:next===1,automatic,whole:streakFrom===0&&at-streakAt<195,previous,speed,pan:(position-.5)*.5};
    if(loading)return;
    const ready=gameBuffers.has('packTear')?null:prepareGame('packTear');
    if(!ready&&!resuming){playCut();return}
    loading=Promise.all([ready,resuming]).then(()=>{
     loading=null;
     playCut();
    });
   },
   pause,
   cancel(){
    cancelled=true;pause();cut=null;
    if(voices.has(finish))fadeOut(finish);
   }
  };
 }
 function preloadCampaignAttacks(){
  if(ctx)prepareGame('campaignAttacks');
  else preloadGame('campaignAttacks');
 }
 function preloadCombatSupport(){
  for(const bank of ['kingdomBattle','arenaShields','combatSupport','combatReactions','gdDeath','arenaCore','arenaElements','arenaPhysical','arenaStings','griefSting','arenaBloop']){
   if(ctx)prepareGame(bank);
   else preloadGame(bank);
  }
 }
 function playArenaCue(name,{rate=1,pan=0,level=1,sale=false,onUnavailable}={}){
  if(!enabled||!name||document.hidden||!ctx)return;
  const grief=name==='grief',music=grief||Object.hasOwn(gdArenaStings,name),bloop=Object.hasOwn(gdBloopCues,name),shield=Object.hasOwn(gdShieldCues,name),core=Object.hasOwn(gdArenaCore,name);
  const physical=Object.hasOwn(gdArenaPhysical,name);
  const custom=Object.hasOwn(kingdomBattleClips,name);
  const bank=custom?'kingdomBattle':grief?'griefSting':music?'arenaStings':bloop?'arenaBloop':shield?'arenaShields':core?'arenaCore':physical?'arenaPhysical':'arenaElements';
  const clip=grief?[1.6,1.55]:(custom?kingdomBattleClips:music?gdArenaStings:bloop?gdBloopCues:shield?gdShieldCues:core?gdArenaCore:physical?gdArenaPhysical:gdArenaElements)[name],channel=music?'music':'sfx';
  if(!clip||audioPercent(channel)===0)return;
  const scene=generation,lane=music?'arenaMusic':sale?'saleSfx':'arenaSfx';
  let cancelled=false;
  const play=()=>{
   const track=gameBuffers.get(bank),now=performance.now();
   if(cancelled||!enabled||document.hidden||ctx.state!=='running'||generation!==scene||!track||!audioPercent(channel))return;
   if(music){
    if(now-(lastArenaSting.get(name)??-Infinity)<16_000)return;
    lastArenaSting.set(name,now);
   }
   cueSerial++;
   return emitClip(track,clip,lane,rate,pan,level);
  };
  let voice=play(),fallbackTimer;
  if(!voice){
   if(music)return;
   const until=performance.now()+175,loading=prepareGame(bank);
   if(!loading&&!resuming)return;
   // Keep a cold download from swallowing the contact sound or playing it late.
   if(onUnavailable)fallbackTimer=setTimeout(()=>{
    cancelled=true;
    if(enabled&&!document.hidden&&generation===scene)onUnavailable();
   },175);
   Promise.all([loading,resuming]).then(()=>{
    if(performance.now()<=until)voice=play();
    if(voice)clearTimeout(fallbackTimer);
   });
  }
  return ()=>{cancelled=true;clearTimeout(fallbackTimer);if(voices.has(voice))fadeOut(voice,music?.095:.025)};
 }
 function prepareSaleSound(){
  return ctx?prepareGame('arenaCore'):preloadGame('arenaCore');
 }
 function playSaleSound(landed=false,pan=0){
  const scene=generation,deadline=performance.now()+180;
  const ready=()=>{
   if(generation!==scene||performance.now()>deadline)return;
   if(!playArenaCue(landed?'notification':'coinPop',{sale:true,pan,level:landed?.43:.77})&&!landed)
    playGameReady('gdCoinCollect',{level:.55},()=>scene===generation);
  };
  const loading=prepareGame('arenaCore');
  if(loading||resuming)Promise.all([loading,resuming]).then(ready);else ready();
 }
 function playSample(bank,clip,lane,{rate=1,pan=0,level=1}={}){
  if(!enabled||document.hidden||ctx?.state!=='running')return false;
  const track=gameBuffers.get(bank);
  if(!track||!clip)return false;
  cueSerial++;
  emitClip(track,clip,lane,rate,pan,level);
  return true;
 }
 function prepareMergeAudio(){
  for(const {src} of Object.values(mergeEffects)){
   if(ctx)prepareGame(src,src);
   else preloadGame(src,src);
  }
 }
 function playMergeEffect(name,isCurrent=()=>true){
  if(!enabled||document.hidden||!Object.hasOwn(mergeEffects,name))return;
  const {src,offset,level}=mergeEffects[name];
  const epoch=generation,deadline=performance.now()+180;
  cueSerial++;
  const loading=prepareGame(src,src);
  const playReady=()=>{
   if(epoch!==generation||performance.now()>deadline||!isCurrent())return;
   const track=gameBuffers.get(src);
   if(track?.duration>offset)playSample(src,[offset,track.duration-offset],'merge',{level});
  };
  if(loading||resuming)Promise.all([loading,resuming]).then(playReady);
  else playReady();
 }
 const playCampaignAttack=(name,options)=>playSample('campaignAttacks',campaignAttackClips[name],name==='whoosh'?'campaignMove':'campaignImpact',options);
 function playCombatSupport(name,options){
  if(name==='softDodge')return playSample('combatSupport',combatSupportClips.windupProjectile,'combatSupport',options);
  if(Object.hasOwn(combatSupportClips,name)){
   return playSample('combatSupport',combatSupportClips[name],name.startsWith('windup')?'campaignMove':'combatSupport',options);
  }
  if(!Object.hasOwn(combatReactionClips,name))return false;
  const lane=name.startsWith('countdown')?'combatCountdown':name==='spellCast'?'campaignMove':
   name==='rage'?'combatReaction':'campaignImpact';
  return playSample('combatReactions',combatReactionClips[name],lane,options);
 }
 function prepareCardFaces(difficulties,finishes=[]){
  const samples=[...new Set(difficulties)].map(difficulty=>cardFaces.get(difficulty));
  for(const finish of new Set(finishes))samples.push(foilSamples[finish]);
  return Promise.all(samples.filter(Boolean).map(({src})=>prepareGame(src,src)));
 }
 function playCardFinish(finish,pan=0){
  const foil=foilSamples[finish];
  if(!foil||!enabled||document.hidden)return;
  const version=++foilVersion,started=performance.now(),loading=prepareGame(foil.src,foil.src);
  const ready=()=>{
   const elapsed=(performance.now()-started)/1000;
   if(version!==foilVersion||elapsed>.55)return;
   playSample(foil.src,[foil.clip[0]+elapsed,foil.clip[1]-elapsed],'cardFoil',{pan,level:foil.level});
  };
  if(loading||resuming)Promise.all([loading,resuming]).then(ready);else ready();
 }
 function stopCardFaces({finishEffects=false}={}){
  cardFaceVersion++;foilVersion++;
  cardAccents.forEach(clearTimeout);cardAccents.clear();
  if(!finishEffects)for(const voice of voices)if(voice.lane==='cardFace'||voice.lane==='cardFoil')fadeOut(voice);
 }
 function playCardFace(difficulty,{pan=0,level=1,merge=false,isCurrent=()=>true}={},fallback){
  if(!enabled||document.hidden)return;
  const face=cardFaces.get(difficulty);
  if(!face){fallback?.();return;}
  const version=merge?null:++cardFaceVersion,epoch=generation,deadline=performance.now()+(merge?500:180);
  const loading=prepareGame(face.src,face.src);
  const ready=()=>{
   if((!merge&&version!==cardFaceVersion)||epoch!==generation||performance.now()>deadline||!isCurrent())return;
   const gain=face.level*(merge?1:difficulty==='Easy'?.60:.30);
   if(!playSample(face.src,face.clip,merge?'mergeFace':'cardFace',{pan,level:level*gain}))fallback?.();
  };
  if(loading||resuming)Promise.all([loading,resuming]).then(ready);else ready();
 }
 function playBatchReveal(difficulty,tier,rank,finish){
  if(!enabled||document.hidden)return;
  stopCardFaces();
  playRarityCue(difficulty,tier,rank);
  playCardFinish(finish);
 }
 // Media elements and effect voices share the same music fader and peak limiter.
 function connectMusicElement(media,meter=false){
  if(ctx?.state!=='running'||!ctx.createMediaElementSource)return null;
  const analyser=meter?ctx.createAnalyser():null;
  if(analyser){analyser.fftSize=512;analyser.smoothingTimeConstant=.55;}
  const source=ctx.createMediaElementSource(media);
  if(analyser){source.connect(analyser);analyser.connect(buses.music);}
  else source.connect(buses.music);
  return {analyser,sampleRate:ctx.sampleRate,disconnect(){source.disconnect();analyser?.disconnect();}};
 }
 function preloadLevelMusic(src){preloadGame(src,src);}
 function prepareLevelMusic(src){
  const loading=prepareGame(src,src);
  const duration=()=>gameBuffers.get(src)?.duration||0;
  return loading||resuming?Promise.all([loading,resuming]).then(duration):duration();
 }
 function playLevelMusic(src,seconds,{loop,volume}){
  const track=gameBuffers.get(src);
  if(!enabled||document.hidden||ctx?.state!=='running'||!track)return null;
  const offset=loop?seconds%track.duration:seconds;
  if(offset>=track.duration)return null;
  const voice=emitClip(track,[offset,track.duration-offset],'levelMusic',1,0,volume,loop?track.duration:0);
  return ()=>fadeOut(voice);
 }
 function prepareRevealTrack(src){
  const loading=prepareGame(src,src);
  if(loading||resuming)return Promise.all([loading,resuming]);
 }
 function playRevealClip(src,offset,seconds,lane,volume,loop=false){
  const track=gameBuffers.get(src),length=Math.min(seconds,(track?.duration??0)-(loop?0:offset));
  if(!enabled||ctx?.state!=='running'||document.hidden||length<.35)return false;
  stopSynthScore();
  if(lane==='rareMusic')for(const voice of voices){
   if(voice.duck&&!voice.stopping)voice.duck.gain.setTargetAtTime(.18,ctx.currentTime,.046);
  }
  emitClip(track,[loop?offset%length:offset,length],lane,1,0,volume,loop?length:0);
  return true;
 }
 const playRevealTrack=(src,offset,seconds,{loop=false}={})=>playRevealClip(src,offset,seconds,'rareMusic',.58,loop);
 const playRevealBed=(src,offset,seconds)=>playRevealClip(src,offset,seconds,'rareBed',.66);
 function preloadChestEffects(){
  for(const name of Object.keys(chestEffects)){
   const src=chestFolder+name+'.ogg';
   preloadGame(src,src);
  }
 }
 function prepareChestEffects(rarity){
  for(const name of ['chestLand','chestClick',chestOpeningSound(rarity)])prepareRevealTrack(chestFolder+name+'.ogg');
 }
 function fadeChestRarity(){
  for(const voice of voices)if(voice.lane==='chest')fadeOut(voice);
 }
 function stopChestAudio({finishEffects=false}={}){
  chestVersion++;
  stopCardFaces({finishEffects});
  for(const voice of voices)if(voice.lane==='chest'||(!finishEffects&&voice.lane==='chestEffect'))fadeOut(voice);
 }
 function playChestEffect(effect,rarity,{allowLoading=false}={}){
  if(!enabled||document.hidden)return;
  const name=effect==='open'?chestOpeningSound(rarity):effect==='land'?'chestLand':'chestClick';
  const {offset,level,fallback}=chestEffects[name];
  if(effect==='open'){
   chestVersion++;fadeChestRarity();
  }
  const src=chestFolder+name+'.ogg',version=chestVersion;
  function playReady(){
   if(!enabled||document.hidden||version!==chestVersion||ctx?.state!=='running')return;
   const track=gameBuffers.get(src);
   if(track&&track.duration>offset){cueSerial++;emitClip(track,[offset,track.duration-offset],'chestEffect',1,0,level);}
   else play(fallback,{level:.56});
  }
  const loading=allowLoading&&prepareRevealTrack(src);
  if(loading){
   const requested=performance.now();
   loading.then(()=>{if(performance.now()-requested<180)playReady()});
  }else playReady();
 }
 function prepareChestRarity(rarity){
  if(chestMixes.has(rarity))return prepareRevealTrack(chestFolder+rarity+'.mp3');
 }
 function playChestRarity(rarity,elapsedSeconds=0){
  if(!enabled||document.hidden||!chestMixes.has(rarity))return;
  const src=chestFolder+rarity+'.mp3',version=chestVersion,started=performance.now();
  const ready=()=>{
   const delay=(performance.now()-started)/1000,offset=elapsedSeconds+delay,track=gameBuffers.get(src);
   if(!enabled||document.hidden||version!==chestVersion||ctx?.state!=='running')return;
   if(delay<.55&&track&&track.duration>offset)emitClip(track,[offset,track.duration-offset],'chest',1,0,rarity==='impossible'?.37:.24);
  };
  const loading=prepareRevealTrack(src);
  if(loading)loading.then(ready);else ready();
 }
 function playGame(name,{rate=1,pan=0,level=1,recordedOnly=false}={}){
  if(!enabled||!ctx||document.hidden||!Object.hasOwn(gameCues,name))return;
  const [clip,fallback,lane,bank='arcade']=gameCues[name];
  const gameBuffer=gameBuffers.get(bank);
  if(name==='magicDing'&&!gameBuffer)return;
  if(name==='mintTap'||name==='mineChime'){
   const now=performance.now();
   if(now-lastMint<(name==='mineChime'?120:57))return;
   lastMint=now;rate*=.97+Math.random()*.12;
  }
  if(gameBuffer&&ctx.state==='running'){
   cueSerial++;emitClip(gameBuffer,[clip[0],clip[1]??gameBuffer.duration-clip[0]],lane,rate,pan,level);
  }
  else if(!recordedOnly)play(fallback,{rate,pan,level});
 }
 function playGameStart(options={}){
  if(!enabled||document.hidden)return;
  cueSerial++;
  const loading=prepareGame('gdPlay');
  if(!ctx)return;
  const request=generation,pressed=performance.now();
  const playNow=()=>{
   if(request!==generation||ctx.state!=='running'||performance.now()-pressed>150)return;
   playGame('gdPlay',{...options,recordedOnly:true});
  };
  if(loading||resuming)Promise.all([loading,resuming]).then(playNow);
  else playNow();
 }
 function playGameReady(name,options={},isCurrent=()=>true){
  if(!enabled)return;
  const epoch=audioEpoch,loading=prepareGame(gameCues[name][3]);
  const playReady=()=>{if(epoch===audioEpoch&&isCurrent())playGame(name,options);};
  if(loading||resuming)Promise.all([loading,resuming]).then(playReady);
  else playReady();
 }
 async function playLevelCharge(name,onStart,minimumWindup=0){
  if(!enabled||document.hidden||!audioPercent('sfx'))return;
  const requestedAt=performance.now(),epoch=audioEpoch,[,fallback,,bank]=gameCues[name];
  let loadTimer;
  try{
   const loading=prepareGame(bank);
   if(!ctx)return;
   if(loading||resuming){
    await Promise.race([Promise.all([loading,resuming]),new Promise(resolve=>{loadTimer=setTimeout(resolve,750)})]);
   }
   if(epoch!==audioEpoch||!enabled||document.hidden||!audioPercent('sfx')||ctx.state!=='running')return;
   const sample=gameBuffers.get(bank),track=sample||buffer;
   if(!track)return;
   const clip=sample?[0,sample.duration]:cues[fallback];
   cueSerial++;
   const peak=Math.min(clip[1],sample?levelImpact[name]:clip[1]*.32);
   const delay=Math.max(0,(minimumWindup-performance.now()+requestedAt)/1000-peak);
   const {source,start}=emitClip(track,clip,'level',1,0,.79,0,delay);
   // The silent marker and the audible accent share one audio clock.
   const impact=start+peak;
   await new Promise(resolve=>{
    // This silent marker uses the same audio clock as the cue.
    const marker=ctx.createConstantSource();
    marker.offset.value=0;
    marker.connect(buses.sfx);
    const done=()=>{
     marker.removeEventListener('ended',done);
     marker.disconnect();
     source.removeEventListener('ended',done);
     ctx.removeEventListener('statechange',interrupted);
     document.removeEventListener('visibilitychange',interrupted);
     unwatch();
     resolve();
    };
    const interrupted=()=>{
     if(ctx.state==='running'&&!document.hidden&&audioPercent('sfx'))return;
     source.stop();
     done();
    };
    const unwatch=onAudioLevels(interrupted);
    source.addEventListener('ended',done,{once:true});
    ctx.addEventListener('statechange',interrupted);
    document.addEventListener('visibilitychange',interrupted);
    marker.addEventListener('ended',done,{once:true});
    marker.start(start);
    marker.stop(impact);
    onStart?.(Math.max(0,impact-ctx.currentTime)*1000);
   });
  }catch{/* Gameplay can continue if the output device or audio file is unavailable. */}
  finally{clearTimeout(loadTimer);}
 }
 function playXpGain(amount,duration,isCurrent){
  if(!enabled||document.hidden||!audioPercent('sfx'))return;
  const epoch=audioEpoch,started=performance.now(),loading=prepareGame('expFly');
  let voice,cancelled=false;
  const play=()=>{
   const track=gameBuffers.get('expFly'),left=(duration-(performance.now()-started))/1000;
   if(cancelled||!isCurrent()||epoch!==audioEpoch||!enabled||document.hidden||!audioPercent('sfx')||
    ctx?.state!=='running'||!track||left<.18)return;
   const offset=.012,loopEnd=Math.min(.64,track.duration),rate=.94;
   const peak=Math.min(2.12,1.08+.125*Math.log2(1+amount/6));
   const level=.76,now=ctx.currentTime,end=now+left,release=.38;
   cueSerial++;
   voice=emitClip(track,[offset,track.duration-offset],'xp',rate,0,level,loopEnd);
   const source=voice.source,gain=voice.gain.gain;
   source.loopStart=offset;
   source.playbackRate.setValueAtTime(rate,now);
   source.playbackRate.exponentialRampToValueAtTime(peak,end);
   // Let the sound land after the last XP frame, even if animation frames stall.
   gain.setValueAtTime(0,now);
   gain.linearRampToValueAtTime(level,now+.03);
   gain.setValueAtTime(level,end);
   gain.linearRampToValueAtTime(level*.32,end+release*.48);
   gain.linearRampToValueAtTime(0,end+release);
   source.stop(end+release+.012);
  };
  if(loading||resuming)Promise.all([loading,resuming]).then(play);
  else play();
  return ()=>{
   cancelled=true;
   if(voices.has(voice))fadeOut(voice);
  };
 }
 function prepareGachaResult(percent){
  const bank=gameCues[gachaResultSound(percent)][3];
  return prepareGame(bank);
 }
 function claimReward({bonus=false,keys=false,mana=false,coin=false,stars=false,gems=false}={}){
  if(!enabled||document.hidden)return;
  const epoch=audioEpoch,scene=generation,limit=performance.now()+150;
  const kingdom=mana||stars||gems;
  const current=()=>epoch===audioEpoch&&!document.hidden&&(kingdom?scene===generation:performance.now()<=limit);
  if(coin)playGameReady('gdCoinCollect',{level:.74},current);
  else if(bonus)playGameReady('gdBonus',{level:.7},current);
  if(keys)playGameReady('gdDemonKey',{level:.82},current);
  if(mana||gems)playGameReady('gdShards',{level:.76},current);
  if(stars)playGameReady('magicDing',{level:.77},current);
 }
 function keyReward(){claimReward({keys:true})}
 function coinReward(large,pans=[0]){
  if(!enabled||document.hidden)return;
  const cue=large?'coinDrop':'coin',epoch=generation;
  const loading=prepareGame(cue);
  function receive(){
   if(!enabled||document.hidden||epoch!==generation)return;
   if(large){playGame(cue,{level:.85});return}
   pans.forEach((pan,i)=>{
    const clip=()=>playGame(cue,{pan,rate:.96+Math.random()*.14,level:.50});
    if(i===0){clip();return}
    const timer=setTimeout(()=>{accents.delete(timer);clip()},i*36);
    accents.add(timer);
   });
  }
  if(loading)loading.then(receive);else receive();
 }
 function play(name,{rate=1,pan=0,level=1,seed=0}={}){
  if(!enabled||!ctx||document.hidden)return;
  if(name==='knockout'){
   const epoch=generation,deadline=performance.now()+180;
   playGameReady('battleDeath',{rate,pan,level},()=>generation===epoch&&performance.now()<=deadline);
   return;
  }
  cueSerial++;
  if(!Object.hasOwn(cues,name)){
   if(synths.size>=8){const first=synths.values().next().value;first.stop();synths.delete(first)}
   const voice=synthCue(ctx,buses.sfx,name,{rate,pan,level,seed,onended:()=>synths.delete(voice)});
   if(voice)synths.add(voice);return;
  }
  const at=performance.now();
  if(name==='mine'){
   if(at-lastMine<42)return;
   lastMine=at;if(++mineCount%5===0)name='mineAccent';
   rate=.95+Math.random()*.12;pan=(Math.random()-.5)*.18;
  }
  const lane=channels[name];
  waiting.delete(lane);
  if(buffer&&ctx.state==='running'){emit(name,rate,pan,level);return}
  if(!decoding&&!resuming)return;
  const ticket={},epoch=generation;
  waiting.set(lane,ticket);
  Promise.all([decoding,resuming]).then(()=>{
   if(waiting.get(lane)!==ticket)return;
   waiting.delete(lane);
   if(enabled&&!document.hidden&&epoch===generation&&buffer&&ctx.state==='running'&&performance.now()-at<160)emit(name,rate,pan,level);
  });
 }
 function sweep(index,pan){play('sweep',{rate:slideRates[index],pan,level:.75})}
 function playRarityCue(difficulty,tier,rank,{pan=0,level=1,rate=1,odds=100}={}){
  playCardFace(difficulty,{pan,level},()=>{
   if(tier>=10)play(extremeCue(tier>10?1:rank),{pan,level:.93});
   else{
    play(difficultyCueNames[tier]||'star',{pan,rate,level});
    if(odds<=1)play('elite',{pan:-pan,level:.46,rate:1.15});
   }
  });
 }
 function land(difficulty,tier,index,pan,bonus,rank=0,odds=100,id=null,finish='standard'){
  if(!enabled||!ctx||document.hidden)return;
  const level=bonus ? .85 : 1;
  playRarityCue(difficulty,tier,rank,{pan,level,rate:1+index*.014,odds});
  if(bonus)play('bonus',{pan:pan*.65,level:.59});
  playCardFinish(finish,pan);
  const remix=findRemix(id);
  if(remix){
   const ticket=setTimeout(()=>{cardAccents.delete(ticket);play(remix.cue,{pan:pan*.5,level:.87})},Math.ceil(landingDuration(tier,rank,odds,difficulty)*1000)+25);
   cardAccents.add(ticket);
  }
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem('gdlb.packSound',enabled?'on':'off')}catch{}
  if(enabled){unlock();play('select')}else{stopAll()}
  document.dispatchEvent(new Event('gdlb-game-sound'));
 }
 function listenForUiTaps(){
  const controls='button:not(:disabled),a[href],summary,select:not(:disabled),input[type=checkbox]:not(:disabled),input[type=radio]:not(:disabled)';
  const uiControl=target=>target.closest?.(controls)&&!target.closest('#mineHit,.turn-handle,.runner-modal,.drill-modal,[data-tear],[data-drill-lane-sound],[aria-disabled="true"],[data-level-locked],[data-build-blocked]');
  let latestTap=0;
  function navigationTap(level=.55){
   const ticket=++latestTap,epoch=audioEpoch,loading=prepareGame('ui');
   const emit=()=>{
    if(ticket!==latestTap||epoch!==audioEpoch||!enabled||document.hidden||ctx?.state!=='running')return;
    if(!playSample('ui',gameCues.uiTap[0],'navigation',{level})&&buffer)emitClip(buffer,cues.select,'navigation',1,0,level);
   };
   if(loading||resuming)Promise.all([loading,resuming]).then(emit);
   else emit();
  }
  const rewardBanks=['magicDing','gdAchievement','keys','gdBonus','coinCollect','shards','gdDeath','expFly','unlockGauntlet','levelSingle','levelMulti','levelMilestone'];
  const primeRewards=()=>{
   for(const bank of rewardBanks)if(!gameBuffers.has(bank))prepareGame(bank);
  };
  for(const bank of rewardBanks)preloadGame(bank);
  preloadGame('gdPlay');preloadGame('ui');
  const inMinigame=target=>target.closest?.('.runner-modal,.drill-modal');
  document.addEventListener('keydown',event=>{
   unlock(event);if(inMinigame(event.target))return;
   primeRewards();prepareGame('gdPlay');if(uiControl(event.target))prepareGame('ui');
  },true);
  document.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse'){unlock(event);if(!inMinigame(event.target))primeRewards();}},true);
  document.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   unlock(event);if(inMinigame(event.target))return;
   if(uiControl(event.target))prepareGame('ui');
   if(!gameBuffers.has('coinDrop'))prepareGame('coinDrop');
   if(!gameBuffers.has('gdPlay'))prepareGame('gdPlay');
   primeRewards();
  },true);
  document.addEventListener('click',event=>{
   unlock(event);if(inMinigame(event.target))return;
   if(event.target.closest('.hs-room [data-strike],.hs-room [data-act="check-beat"]'))return;
   primeRewards();if(!enabled||!uiControl(event.target))return;
   // Rhythm menus replace their buttons on selection. Sound the click on
   // capture, before changing screens, and leave timed inputs to the game.
   if(event.target.closest('.hs-room,.v13-portal,.v13-shop,.pz-screen [data-studio],.pz-screen [data-v13-shop]')){
    navigationTap(.92);
    return;
   }
   if(event.target.closest('a[href^="#"],button[data-tab],.wallet-add')){
    navigationTap();
    return;
   }
   const ticket=++latestTap,epoch=audioEpoch,serial=cueSerial,loading=prepareGame('ui');
   // Let the control play its own sound first. A plain control shares the preloaded UI sample.
   window.setTimeout(async()=>{
    if(loading||resuming)await Promise.all([loading,resuming]);
    if(ticket===latestTap&&epoch===audioEpoch&&serial===cueSerial)playGame('uiTap',{level:.46});
   },0);
  },true);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
 window.addEventListener('pagehide',stopAll);
 return {get enabled(){return enabled},get generation(){return generation},preload,unlock,stop,toggle,play,prepareGame,prepareOrb,playOrb,stopOrb,preparePackTear,createPackTearSound,playGame,playGameStart,playGameReady,playLevelCharge,playXpGain,preloadCampaignAttacks,playCampaignAttack,preloadCombatSupport,playCombatSupport,playArenaCue,prepareSaleSound,playSaleSound,connectMusicElement,preloadLevelMusic,prepareLevelMusic,playLevelMusic,coinReward,keyReward,claimReward,listenForUiTaps,sweep,land,prepareGachaResult,prepareCardFaces,playCardFace,playCardFinish,playBatchReveal,stopCardFaces,score,stopScore,prepareRevealTrack,playRevealTrack,playRevealBed,preloadChestEffects,prepareChestEffects,playChestEffect,prepareChestRarity,playChestRarity,stopChestAudio,prepareMergeAudio,playMergeEffect};
}
