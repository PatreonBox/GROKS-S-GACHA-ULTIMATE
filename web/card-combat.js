import {routines} from './arena-defaults.js';
import {updateShield} from './arena-vitals.js';
import {defeatMode} from './arena-defeat.js';
import {campaignImpactCue} from './campaign-attack-sound.js';
import {isCombatSpell} from './combat-reaction-sounds.js';
import {stat} from './card-economy.js';
import {arenaPoint} from './arena-stage.js';
import {combatEffects,combatTraceContact} from './combat-fx.js';
import {moveArt,moveArts,schoolArt} from './combat-arts.js';
import {attackTiming,combatWindup} from './combat-scene.js';
import {defeatFrames,impactImpulse,recoilFrames} from './card-motion.js';
import {gdText} from './gd-text.js';
import {arenaAttackScene} from './arena-move-catalog.js';
import {arenaSoundFor} from './arena-sounds.js';

const reactions={
 hit:{text:'Ow!',color:'#ffe4a7'},
 angry:{face:'harder',text:'My turn next!',color:'#ffae80'},
 stunned:{face:'insane',text:'EXCUSE ME?',color:'#ffb2dc'},
 block:{face:'normal',text:'Nice try',color:'#a6f9ed'},
 healed:{face:'easy',text:'Still here!',color:'#baf7a5'},
 interrupt:{face:'insane',text:'Missed the orb!',color:'#ffcdaa'},
 riposte:{face:'harder',text:'My turn!',color:'#eec8ff'}
};
const supportCues={heal:'warmCharge',interrupt:'lock',softDodge:'cutAir'};
const defeatCues={soaked:'waterSlap',burned:'emberRush',ashes:'emberRush',void:'subDrop'};
const fallingKinds=new Set(['knockout','injury']);

export function areaContacts(events){
 const groups=new Map();
 for(const event of events){
  if(event.kind!=='follow'||!event.area||event.castKey===undefined)continue;
  if(!groups.has(event.castKey))groups.set(event.castKey,{hits:[],fallen:[]});
  groups.get(event.castKey).hits.push(event);
 }
 for(const event of events){
  if(fallingKinds.has(event.kind))groups.get(event.castKey)?.fallen.push(event);
 }
 return groups;
}

let nextRageAt=0;
function rollRage(){
 const now=performance.now();
 if(now<nextRageAt||Math.random()>=.25)return false;
 nextRageAt=now+12_000;
 return true;
}

// The wallet has already committed. Each impact advances the visible board to that saved turn.
export function playCardTurn(root,before,after,sound,onFinish,onBounty){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pace=ms=>Math.round(ms*1.2);
 const fallTime=mode=>pace(mode==='ashes'?815:615);
 sound.preloadCampaignAttacks();
 sound.preloadCombatSupport();
 const timers=[],animations=[],particles=[],arenaAudio=[];
 const grouped=areaContacts(after.events);
 let ended=false,offset=0,visualEnd=0,timelineDone=false;
 const later=(time,fn)=>timers.push(setTimeout(()=>{if(!ended)fn()},time));
 const units=new Map([...root.querySelectorAll('[data-unit]')].map(card=>[card.dataset.unit,card]));
 const unit=(side,index)=>units.get(side+'-'+index);
 const field=root.querySelector('.battle-lanes'),world=field.querySelector('.arena-world');
 const arena=root.querySelector('.live-arena');
 if(arena?.scrollTop){
  const clipped=arena.getBoundingClientRect().top+4-field.getBoundingClientRect().top;
  if(clipped>0)arena.scrollBy({top:-clipped,behavior:'instant'});
 }
 const effects=reduce?null:combatEffects(field);
 field.classList.add('camera-locked');
 const boxes=new Map();
 let fieldWidth;
 function measureBoard(){
  const bounds=field.getBoundingClientRect();fieldWidth=bounds.width;
  for(const card of units.values()){
   const r=card.getBoundingClientRect();
   boxes.set(card,{width:card.offsetWidth,height:card.offsetHeight,screenWidth:r.width,screenHeight:r.height,point:arenaPoint(card,world),
    center:{x:r.left+r.width/2-bounds.left,y:r.top+r.height/2-bounds.top}});
  }
 }
 measureBoard();
 const boardSize=new ResizeObserver(measureBoard);boardSize.observe(field);
 const impacts=new WeakMap(),activeReactions=new WeakMap();
 const say=(str)=>{const v=root.querySelector('[data-cast]');if(v)v.textContent=str};
 const amount=stat;
 const rest='var(--card-rest)';
 function motion(el,frames,ms,easing='cubic-bezier(.27,.52,.38,1)',fill='none'){
  if(!el||reduce)return;
  const body=el.closest('.arena-card-body')||el;
  const a=body.animate(frames,{duration:ms,easing,fill});animations.push(a);return a;
 }
 function particle(type,host){
  const e=document.createElement('i');e.className=type;e.setAttribute('aria-hidden','true');host.append(e);particles.push(e);return e;
 }
 function damageTag(kind,card){
  const tag=particle('damage-tag '+kind,field),point=center(card);
  tag.style.left=point.x+'px';
  tag.style.top=(point.y+(kind==='payout'?.07:-.14)*boxes.get(card).height)+'px';
  return tag;
 }
 function title(evt,caster,timing,level){
  if(reduce||!evt.signature)return;
  const {ultimate,duration}=timing;
  const scene=arenaAttackScene(evt.arenaScene,evt.moveSlot),art=ultimate&&evt.copiedFrom?'abyss':evt.art||schoolArt[evt.school]||'prism';
  const finisher=ultimate||evt.ultimate;
  const color=routines.get(evt.routine)?.ink||scene?.color||moveArts[art]?.color||moveArts.prism.color;
  const card=particle('cast-title'+(scene||evt.cinematic||evt.visual||evt.copiedFrom?' is-major':'')+
   (scene?' is-ranked':'')+(finisher?' is-ultimate':''),field);
  card.style.setProperty('--cast-color',color);
  card.innerHTML=moveArt(art,{level,kind:'signature',routine:evt.routine,slot:evt.ultimate?'ultimate':evt.moveSlot,ranked:scene&&evt.kind!=='execute'})+'<span><small></small><strong></strong>'+(scene?'<em></em>':'')+'</span>';
  const rank=scene?.rank||evt.signatureRank;
  card.querySelector('small').textContent=(finisher?'Ultimate · ':'')+caster+(evt.copiedFrom?' · Copying '+evt.copiedFrom:
   rank?' · '+(scene?.list||'Main List')+' #'+stat(rank):'');
  const prefix=caster+' · ';
  const move=evt.name.startsWith(prefix)?evt.name.slice(prefix.length):evt.name,name=card.querySelector('strong');
  if(scene){name.innerHTML=gdText(move);card.querySelector('em').textContent=scene.quip;}
  else name.textContent=move;
  if(ultimate)card.dataset.ultimate=ultimate.scene;
  const intro=Math.min(210,field.clientHeight*.33);
  const frames=finisher?[
   {opacity:0,transform:'translate(-50%,'+(intro+8)+'px) scale(.83)'},
   {offset:.083,opacity:1,transform:'translate(-50%,'+intro+'px) scale(1.035)'},
   {offset:.19,opacity:1,transform:'translate(-50%,'+intro+'px) scale(1)'},
   {offset:.32,opacity:1,transform:'translate(-50%,0) scale(.91)'},
   {offset:.76,opacity:1,transform:'translate(-50%,0) scale(.91)'},
   {opacity:0,transform:'translate(-50%,-4px) scale(.88)'}
  ]:[
   {opacity:0,transform:'translate(-50%,-8px) scale(.94)'},
   {offset:.12,opacity:1,transform:'translate(-50%,0) scale(1)'},
   {offset:.71,opacity:1,transform:'translate(-50%,0) scale(1)'},
   {opacity:0,transform:'translate(-50%,-5px) scale(.98)'}
  ];
  const anim=card.animate(frames,{duration,easing:'ease-out',fill:'both'});
  anim.onfinish=()=>card.remove();animations.push(anim);
 }
 const center=el=>boxes.get(el).center;
 function panAt(el){return Math.max(-.55,Math.min(.55,(center(el).x/Math.max(1,fieldWidth)-.5)*1.4));}
 function gdSound(name,el,level,rate=1,onUnavailable){
  const halt=name&&sound.playArenaCue?.(name,{pan:el?panAt(el):0,level,rate,onUnavailable});
  if(!halt){onUnavailable?.();return false;}
  arenaAudio.push(halt);return true;
 }
 function support(cue,el,fallback,level=.75,rate=1){
  const options={pan:panAt(el),level,rate};
  gdSound(supportCues[cue],el,level*.73,rate,()=>{
   if(!sound.playCombatSupport(cue,options))sound.play(fallback,options);
  });
 }
 function shieldSound(el,blocked=false,quiet=false){
  const level=(blocked?.33:.43)*(quiet?.65:1);
  gdSound(blocked?'shieldDeflect':'shieldEquip',el,level,1,()=>{
   gdSound('metal',el,level*.5);
  });
 }
 function castAudio(evt,origin,dest,timing,impact,launchAt){
  const score=arenaSoundFor(evt),windup=combatWindup(evt,impact);
  const {ultimate,duration}=timing;
  const fallback=()=>{
   if(evt.signature&&impact>=890&&isCombatSpell(evt.art)&&evt.kind!=='execute'){
    const options={pan:panAt(origin),level:.31,rate:Math.max(1,1670/impact)};
    if(sound.playCombatSupport('spellCast',options))return;
   }
   support(windup,origin,evt.signature?'charged':'sweep',evt.signature?.60:.48);
  };
  if(!score){fallback();return;}
  if(!evt.signature){
   later(launchAt,()=>gdSound(score.release,origin,.40,1,fallback));
   return;
  }
  if(score.charge)gdSound(score.charge,origin,ultimate?.52:.36);
  const launch=reduce?.30:evt.routine?.35:ultimate?.launch??.55;
  later(Math.round(impact*launch),()=>gdSound(score.release,origin,ultimate?.65:.49,1,fallback));
  if(reduce)return;
  if(score.build)later(Math.round(impact*.29),()=>gdSound(score.build,origin,.34,.96));
  if(score.beats)for(let n=0;n<score.beats.count;n++){
   later(Math.round(impact*(.14+n*.095)),()=>gdSound(score.beats.name,origin,.23,.91+n*.046));
  }
  if(score.music)later(Math.round(impact*.31),()=>gdSound(score.music,null,ultimate?.60:.52));
  if(score.tail&&(evt.amount||evt.absorbed))later(Math.min(duration-35,impact+130),()=>gdSound(score.tail,dest,.35));
 }
 function react(el,mood){
  activeReactions.get(el)?.remove();
  const point=center(el),tag=particle('card-reaction',field);
  activeReactions.set(el,tag);tag.dataset.reaction=mood;
  const style=tag.style;
  style.top=Math.max(27,point.y-Math.min(48,boxes.get(el).height*.34))+'px';
  const {face,text,color}=reactions[mood];
  const src=face?'/assets/faces/'+face+'.webp':el.querySelector('.game-card-type>img')?.src;
  if(src){const img=new Image();img.alt='';img.src=src;tag.append(img);}
  style.setProperty('--mood',color);tag.append(document.createTextNode(text));
  const half=Math.min(fieldWidth/2,100);
  style.left=Math.max(half,Math.min(fieldWidth-half,point.x))+'px';
  if(mood==='angry')gdSound('resonantHit',el,.14);
  if(reduce){later(pace(340),()=>tag.remove());return}
  const drift=mood==='angry'?' rotate(7deg)':'';
  const a=motion(tag,[
   {opacity:0,transform:'translate(-50%,-35%) scale(.62)'},
   {offset:.23,opacity:1,transform:'translate(-50%,-60%) scale(1.14)'+drift},
   {offset:.40,opacity:1,transform:'translate(-50%,-51%) scale(.97)'},
   {offset:.78,opacity:1,transform:'translate(-50%,-55%) scale(1)'},
   {opacity:0,transform:'translate(-50%,-83%) scale(.92)'+drift}
  ],pace(545),'linear');
  a.onfinish=()=>tag.remove();
 }
 function hp(el,value,max){
  el.style.setProperty('--hp-ratio',Math.max(0,value/max));el.querySelector('[data-vital]').textContent=stat(value);
 }
 function contact(evt,to,impactSound,maxHp){
  if(evt.evasion){support('softDodge',to,'sweep',.20);return}
  const score=arenaSoundFor(evt),follow=evt.kind==='follow';
  if(evt.absorbed){
   shieldSound(to,true,follow||Boolean(evt.amount));
   if(!evt.amount)return;
  }
  const hitCue=evt.amount?score?.hit:null;
  const rate=follow?1.04+((evt.index+(evt.seed||0)%3)%4)*.044:1;
  const fallback=()=>{
   const cue=campaignImpactCue(evt,maxHp);
   if(!cue)return;
   const recording=evt.kind==='execute'?'slash':evt.riposte?'punchImpact':
    (cue==='punch'||cue==='combatHit')?(evt.signature?'heavyPunch':'punch'):
    evt.signature&&evt.kind!=='follow'&&isCombatSpell(evt.art)?'spellImpact':null;
   const options={pan:panAt(to),level:follow?.49:evt.signature?.88:.72};
   if(recording&&sound.playCombatSupport(recording,{...options,level:recording==='spellImpact'?.52:options.level}))return;
   if(!sound.playCampaignAttack(cue,options))sound.play(evt.side==='allies'?'enemyHit':impactSound||'attack',{...options,seed:evt.seed});
  };
  if(gdSound(hitCue,to,follow?.34:evt.signature?.66:.52,rate,fallback)&&score?.accent&&!follow&&evt.amount){
   gdSound(score.accent,to,evt.signature?.36:.19,.96);
  }
 }
 const values={allies:before.allies.map(u=>u.hp),enemies:before.enemies.map(u=>u.hp)};
 function hit(evt,to,origin,impactSound,ultimate){
  const {kind,side,index,amount:damage}=evt,defend=kind==='guard'||kind==='heal',u=before[side][index];
  const previous=values[side][index];
  const value=Math.max(0,Math.min(u.maxHp,previous+(defend?damage:-damage)));
  values[side][index]=value;hp(to,value,u.maxHp);
  if(evt.shield!==undefined||!value)updateShield(to,value>0?evt.shield:0,u.maxHp);
  if(defend){
   if(kind==='heal'&&damage>0)support('heal',to,'heal');
  }else if(!evt.area)contact(evt,to,impactSound,u.maxHp);
  if(kind!=='guard'||damage){
   const pop=damageTag(defend?'repair':kind==='execute'?'execution-tag':'',to);
   pop.textContent=kind==='execute'?'FINISHED · −'+amount(damage):defend?'+'+amount(damage)+' HP':
    evt.evasion?(damage?'DODGE · −'+amount(damage):'NULLIFIED'):damage?'−'+amount(damage):evt.absorbed?'BLOCK':'MISS';
   if(evt.riposte&&origin)pop.classList.add('riposte-tag');
   if(ultimate&&damage>0){
    const kick=Math.min(ultimate.kick,fieldWidth*.012);
    pop.classList.add('ultimate-damage');
    pop.style.setProperty('--hit-ink',arenaAttackScene(evt.arenaScene,evt.moveSlot).color);
    const direction=side==='enemies'?-1:1;
    const shake=field.animate([{transform:'none'},
     {offset:.16,transform:'translate3d('+kick*direction+'px,'+(-kick*.62)+'px,0)'},
     {offset:.39,transform:'translate3d('+(-kick*.54*direction)+'px,'+kick*.38+'px,0)'},
     {transform:'none'}],{duration:245,easing:'ease-out'});
    animations.push(shake);
   }
  }
  if(damage||evt.absorbed||kind==='guard')effects?.impact(center(to),evt,boxes.get(to).width,origin&&center(origin),u.maxHp);
  if(defend){if(kind==='heal')react(to,'healed');return}
  const share=damage/u.maxHp,blocked=!damage&&evt.absorbed>0;
  if(evt.riposte&&origin)react(origin,'riposte');
  if(blocked)react(to,'block');
  else if(value>0&&damage&&(kind!=='follow'||share>.25)){
   const lowHp=u.maxHp*.28;
   if(previous>=lowHp&&value<lowHp&&rollRage())react(to,'angry');
   else if(share>=.48)react(to,'stunned');
   else if(share>=.19)react(to,'hit');
  }
  if(reduce||(!damage&&!blocked))return;
  const {point,width}=boxes.get(to);
  const impact=impactImpulse(origin&&boxes.get(origin).point,point,width,side,share,evt.signature,blocked);
  impacts.set(to,{...impact,art:evt.art,school:evt.school});
  if(!value)return;
  const body=to.closest('.arena-card-body');body.classList.add('is-reeling');
  motion(to,recoilFrames(impact,rest),pace(blocked?285:evt.signature?520:375),'linear').onfinish=()=>body.classList.remove('is-reeling');
 }
 function fall(evt,dest,announce=true,focus=dest){
  const {side,index,kind}=evt,unitName=before[side][index].name;
  const mode=defeatMode(evt),body=dest.closest('.arena-card-body');
  if(announce&&mode!=='swallowed'){
   if(defeatCues[mode])gdSound(defeatCues[mode],dest,.32);
   else sound.play(kind,{pan:panAt(dest),level:kind==='knockout'?.63:.48});
  }
  dest.classList.add('finishing');
  body.classList.remove('is-reeling');activeReactions.get(dest)?.remove();
  if(kind==='knockout'&&before[side][index].id===before.remix){
   if(before.remix===86407629)sound.play('waveCut');
   if(before.remix===10565740)sound.play('bloodDrip');
  }
  if(kind==='knockout'&&evt.amount>0)damageTag('payout',dest).innerHTML='+'+amount(evt.amount)+' <img class="bounty-coin" src="/assets/packs/coin.png" alt="coins">';
  if(kind==='knockout')onBounty?.(index,dest);
  if(announce)say(kind==='knockout'&&evt.sourceName?evt.sourceName+' knocked out '+unitName:unitName+(kind==='knockout'?' knocked out':' entered recovery'));
  const {point,width,screenWidth,screenHeight}=boxes.get(dest),duration=fallTime(mode);
  const impact=impacts.get(dest)||impactImpulse(null,point,width,side,1,true,false);
  effects?.impact(center(dest),{...evt,art:impact.art,school:impact.school,screenWidth,screenHeight,duration},width,center(focus));
  const settle=()=>{
   body.classList.remove('is-charring');
   body.setAttribute('data-fallen','');body.dataset.defeat=mode;
   dest.classList.add('down');
  };
  if(reduce){settle();return}
  const spot=boxes.get(focus).point,anchor={x:spot.x-point.x,y:spot.y-point.y+(mode==='swallowed'?-width*.19:0)};
  const end=mode==='soaked'?'var(--card-soaked)':'var(--card-fallen)';
  if(mode==='ashes')body.classList.add('is-charring');
  if(mode==='burned'){
   // Darken only the front so the flip keeps its 3D back face.
   animations.push(dest.animate([{filter:'none'},{offset:.24,filter:'sepia(1) brightness(1.4)'},
    {offset:.72,filter:'sepia(1) brightness(.055)'},{filter:'brightness(.02)'}],{duration:duration*.54}));
  }
  const animation=motion(dest,defeatFrames(impact,mode,rest,end,anchor),duration,mode==='ashes'?'linear':'cubic-bezier(.37,.2,.45,1)','forwards');
  animation.onfinish=()=>{settle();animation.cancel()};
 }
 for(const evt of after.events){
  const {kind,side,index,from}=evt,dest=unit(side,index);
  const group=grouped.get(evt.castKey);
  if(evt.atContact||!dest||group&&(evt.area||fallingKinds.has(kind)))continue;
  const team=side==='enemies'?'allies':'enemies',origin=from===undefined?null:unit(team,from);
  const unitName=before[side][index].name;
  if(kind==='follow'&&!reduce&&origin){
   const duration=pace(226);
   later(offset,()=>effects?.launch(center(origin),center(dest),evt,duration));
   const contact=offset+Math.round(duration*combatTraceContact);
   later(contact,()=>hit(evt,dest,origin));
   visualEnd=Math.max(visualEnd,contact+pace(490));
   offset+=duration;continue;
  }
  if(['shield','heal','follow','interrupt','link','status'].includes(kind)){
   if(!reduce)visualEnd=Math.max(visualEnd,offset+pace(410));
   later(offset,()=>{
    if(kind==='heal'||kind==='follow'){hit(evt,dest,origin);return}
    if(evt.shield!==undefined)updateShield(dest,evt.shield,before[side][index].maxHp);
    if(kind==='link'){
     const tag=damageTag('payout',dest);tag.textContent=evt.name+' link';
     say(evt.name+' activated');gdSound('softRelay',dest,.29);
     effects?.launch(center(dest),center(dest),{school:evt.school,signature:true},pace(290));
     return;
    }
    if(kind==='status'){
     const tag=damageTag('tactic-tag',dest);tag.textContent=evt.name;
     if(evt.cue==='dodge'||evt.name==='Nullify ready')support('softDodge',dest,'sweep',.15);
     else if(evt.name==='Signature sealed')support('interrupt',dest,'interrupt',.37);
     else if(evt.cue)gdSound(evt.cue==='interrupt'?'lock':'softRelay',dest,.24);
     return;
    }
    const tag=damageTag(kind==='shield'?'repair':'payout',dest);
    tag.textContent=kind==='shield'?'+'+amount(evt.amount)+' shield':evt.name;
    if(kind==='shield')shieldSound(dest);else support(kind,dest,'interrupt');
    say(kind==='shield'?unitName+' · Barrier':evt.name);
    if(kind==='interrupt')react(dest,'interrupt');
    if(kind==='shield')effects?.impact(center(dest),evt,boxes.get(dest).width);
    else effects?.launch(center(dest),center(dest),{art:'disrupt'},pace(210));
   });offset+=pace(reduce?55:kind==='status'?72:115);continue;
  }
  if(fallingKinds.has(kind)){
   later(offset,()=>fall(evt,dest));offset+=reduce?pace(120):fallTime(evt.defeat)+pace(15);continue;
  }
  const timing=kind==='guard'?{duration:reduce?120:415,at:.30}:attackTiming(evt,reduce);
  if(!reduce&&!evt.signature&&kind!=='guard')timing.duration=Math.max(590,timing.duration);
  timing.duration=pace(timing.duration);
  const {duration,impact:impactSound}=timing,impact=Math.round(duration*timing.at);
  const flight=Math.min(impact,evt.signature?380:evt.arenaScene?335:256),launchAt=impact-flight;
  if(effects&&origin&&kind!=='guard'&&!evt.signature){
   later(offset,()=>effects.charge(center(origin),evt,boxes.get(origin).width,launchAt+60));
   later(offset+launchAt,()=>effects.launch(center(origin),center(dest),evt,flight/combatTraceContact));
  }
  later(offset,()=>{
   if(kind==='guard'){
    say(unitName+' · Cover');
    effects?.charge(center(dest),{art:'shield'},boxes.get(dest).width,duration*.65);
    shieldSound(dest);
    react(dest,'block');
    motion(dest,[{transform:rest},{offset:.46,transform:'translate3d(0,0,54px) '+rest+' scale(1.065) rotateY(-10deg)'},{transform:rest}],duration);
   }else if(origin){
    const caster=before[team][from].name;
    say(evt.name||caster);
    origin.classList.add('casting');
    castAudio(evt,origin,dest,timing,impact,launchAt);
    if(!reduce){
     const start=boxes.get(origin).point,end=boxes.get(dest).point;
     const arrivals=evt.signature&&(evt.native||evt.arenaScene)?[...new Set(after.events
      .filter(e=>e.kind==='follow'&&e.area&&e.side===side&&e.index!==index&&e.castKey===evt.castKey)
      .flatMap(e=>{const target=boxes.get(unit(e.side,e.index));return target?[target.center]:[]}))].slice(0,3):[];
     if(evt.signature)effects?.cast(center(origin),center(dest),evt,timing,boxes.get(origin).width,arrivals);
     title(evt,caster,timing,before[team][from].id);
     const dx=end.x-start.x,dy=end.y-start.y,dir=side==='enemies'?-1:1;
     const reach=Math.max(1,Math.hypot(dx,dy)),nx=-dy/reach,ny=dx/reach;
     const style=evt.school||'lance',big=timing.ultimate?1.48:evt.signature?1.35:1;
     const step=(part,sideways,angle,scale,lift)=>
      'translate3d('+(dx*part+nx*sideways)+'px,'+(dy*part+ny*sideways)+'px,'+lift+'px) '+rest+
      ' rotateZ('+(angle*dir)+'deg) rotateY('+(angle*.66)+'deg) rotateX('+(-dir*(lift/6+part*16))+'deg) scale('+scale+')';
     const poses={
      shatter:[[-.08,9,-17,1.04,32],[.66,-10,15,1.12,91],[.45,7,-5,1.03,38]],
      lance:[[-.11,0,-2,1.03,24],[.75,0,2,1.09,74],[.64,0,-2,1.02,32]],
      siphon:[[-.08,-4,-6,1.09,27],[.08,14,7,1.13,94],[-.04,-8,-3,1.03,54]],
      chain:[[-.04,-11,-9,1.04,32],[.16,9,12,1.11,91],[-.07,-3,-6,1.02,47]],
      ward:[[.04,0,0,.94,24],[.25,0,0,1.14,64],[.15,0,0,1.06,38]],
      rupture:[[-.12,0,8,1.10,37],[.38,0,-3,.94,98],[.22,-6,4,1.03,21]],
      surge:[[-.03,-12,-10,1.02,31],[.63,23,12,1.08,91],[.42,-18,-13,1.04,40]],
      vortex:[[-.06,-10,-18,1.07,29],[.19,13,23,1.13,120],[.13,-9,-12,1.04,55]]
     }[style]||[[-.08,0,-8,1.06,38],[.34,5,12,1.12,82],[.12,-6,-5,1.02,46]];
     const shape=moveArts[evt.art]?.shape;
     if(shape==='wave')poses.splice(0,3,[-.08,0,-8,1.07,38],[.36,12,12,1.10,84],[.26,4,-6,1.02,49]);
     if(shape==='projectile')poses.splice(0,3,[-.11,0,4,1.08,43],[.09,0,-3,1.17,60],[-.07,0,7,1.04,24]);
     const personal={
      slam:[[-.08,0,11,1.08,86],[.58,3,-7,1.18,116],[.44,-8,8,1.07,35]],
      stream:[[-.06,-5,-3,1.04,38],[.30,5,6,1.12,76],[.18,-1,-3,1.07,47]],
      fan:[[-.04,-14,-15,1.05,39],[.32,9,11,1.15,90],[.15,12,-5,1.02,54]],
      spiral:[[-.11,4,20,1.04,46],[.27,-14,-25,1.12,103],[.15,12,7,1.05,61]],
      pulse:[[0,0,0,.95,35],[.18,3,1,1.17,87],[.07,0,-4,1.07,54]],
      sweep:[[-.09,9,-18,1.03,31],[.63,-15,25,1.16,95],[.41,10,-8,1.03,41]],
      orbit:[[-.04,12,-12,1.05,47],[.25,-15,17,1.17,98],[.12,9,-12,1.04,53]]
     }[evt.pose];
     if(personal&&!evt.cinematic)poses.splice(0,3,...personal);
     // Keep the caster behind its projectile instead of leaning over the target.
     const routine=routines.get(evt.routine);
     if(routine){
      const jump=['pads','leap','hops','skip'].includes(routine.path);
      const slide=['zig','swirl','swing','cross','braid'].includes(routine.path);
      const dart=['rush','rail','zap','hitch'].includes(routine.path);
      const scale=Math.min(1,boxes.get(origin).width/148);
      const curve=slide?16:jump?9:dart?2:6;
      const travel=jump?.24:dart?.18:.11;
      poses.splice(0,3,[-.05,curve*scale,-curve*.71,jump?.94:1.03,18],
       [travel,-curve*scale,curve,1.055,jump?68:34],[travel*.56,curve*.48*scale,-curve*.55,1.02,24]);
     }
     if(evt.cinematic==='execute')poses.splice(0,3,[-.06,-13,-23,1.05,42],[.77,17,27,1.12,104],[.53,-11,-16,1.02,38]);
     const frames=[{transform:rest},...poses.map(([p,n,a,s,lift],i)=>({
      offset:[.24,timing.at-.045,Math.min(.88,timing.at+.13)][i],transform:step(p,n*big,a*big,1+(s-1)*big,lift*big)
     })),{transform:rest}];
     motion(origin,frames,duration);
    }
   }
  });
  later(offset+impact,()=>{
   hit(evt,dest,origin,impactSound,timing.ultimate);
   if(!group)return;
   for(const contact of group.hits){
    const target=unit(contact.side,contact.index);
    if(target)hit(contact,target,origin,impactSound);
   }
   let count=0;
   for(const lost of group.fallen){
    const target=unit(lost.side,lost.index);
    if(target)fall(lost,target,count++===0,dest);
   }
   if(count>1)say(count+' cards knocked out by '+evt.name);
  });
  if(!reduce){
   const tail=group?.fallen.length?Math.max(...group.fallen.map(e=>fallTime(e.defeat)))+pace(15):pace(evt.signature?540:400);
   visualEnd=Math.max(visualEnd,offset+impact+tail);
  }
  if(origin)later(offset+duration,()=>origin.classList.remove('casting'));
  offset+=duration+pace(15);
 }
 function stop(cancelAudio=true){
  if(ended)return;ended=true;effects?.stop();timers.forEach(clearTimeout);animations.forEach(a=>a.cancel());particles.forEach(p=>p.remove());
  if(cancelAudio)arenaAudio.forEach(halt=>halt());
  boardSize.disconnect();field.classList.remove('camera-locked');
  world.querySelectorAll('.is-reeling,.casting,.finishing,.is-charring').forEach(el=>el.classList.remove('is-reeling','casting','finishing','is-charring'));
 }
 function finishIfReady(){
  if(ended||!timelineDone)return;
  const moving=animations.filter(animation=>animation.pending||animation.playState==='running');
  if(moving.length){Promise.allSettled(moving.map(animation=>animation.finished)).then(finishIfReady);return;}
  stop(false);onFinish();
 }
 later(Math.max(offset+pace(50),visualEnd),()=>{timelineDone=true;finishIfReady()});
 return stop;
}
