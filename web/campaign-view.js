import {compactStat,exactAmount} from './display-numbers.js';
import {campaignEnemyStrength,campaignKeyReward,campaignStageLabel,campaignStages,campaignSurvivorLabel,medalCount,stageFor,stageForBattle,stageUnlocked,stageCleared,stageRules,campaignFirstCoins,campaignMasterCoins,campaignFirstMultiplier,campaignRepeatMultiplier,campaignRewardVersion} from './campaign.js';
import {arenaPlayerXp} from './battle-engine.js';
import {difficulties} from './pack-engine.js';
import {ico,ratingIcon} from './icons.js';
import {gdText} from './gd-text.js';
import {legacyCampaignKeyReward} from './demon-keys.js';
import {arenaScenery,campaignScene} from './arena-scenes.js';

const number=compactStat;
const coin='<img src="/assets/packs/coin.png" alt="">';

export function campaignView(w,tier,{action,face,colors}){
 const stage=stageFor(tier),record=w.campaign?.[tier],cleared=stageCleared(w,tier),mastered=medalCount(record)===3;
 const clearPrize=cleared&&!stage.maxCoins?record.clearPrize??campaignFirstCoins(stage,record.firstVersion??1):campaignFirstCoins(stage);
 const keyPrize=cleared?(record.demonKeys??legacyCampaignKeyReward):campaignKeyReward(stage);
 const masteryPrize=mastered&&!stage.maxCoins?(record.masteryPrize??campaignMasterCoins(stage,true,record.firstVersion??1)):
  campaignMasterCoins(stage,mastered||!cleared);
 const clearXp=arenaPlayerXp({campaign:stage.id,campaignRewardVersion,tier:stage.tier,kills:stage.team.length,status:'won',
  campaignReceipt:{first:!cleared,mastered:!mastered}});
 const medals=campaignStages.reduce((n,entry)=>n+medalCount(w.campaign?.[entry.id]),0);
 const stages=campaignStages.filter(entry=>stageCleared(w,entry.id)).length;
 const goals=[
  [cleared,'Win the battle'],
  [record?.tempo,'Clear in '+stage.turns+' turns or fewer'],
  [record?.squad,campaignSurvivorLabel(w.squad?.length)]
 ];
 const chapters=campaignStages.filter(entry=>entry.variant==='Easy'||entry.part===1);
 const map=chapters.map(chapter=>{
  const fights=campaignStages.filter(entry=>entry.tier===chapter.tier).map(entry=>{
   const unlocked=stageUnlocked(w,entry.id),earned=medalCount(w.campaign?.[entry.id]);
   const state=unlocked?(earned?earned+' / 3 stars':'Ready'):'Locked';
   return '<button class="stage-tile" data-stage="'+entry.id+'" '+(unlocked?'':'disabled ')+'aria-pressed="'+(entry.id===tier)+'">'+
    '<span class="stage-number">'+gdText(String(entry.number).padStart(2,'0'))+'</span><span><strong>'+gdText(entry.name)+'</strong><small>'+campaignStageLabel(entry)+'</small></span>'+
    '<span class="stage-tile-state">'+(unlocked?(earned?ratingIcon():ico('battle')):ico('lock'))+gdText(state)+'</span></button>';
  }).join('');
  return '<section class="campaign-chapter"><h3><img src="'+face(difficulties[chapter.tier])+'" alt="">'+gdText(chapter.chapterName)+'<small>'+difficulties[chapter.tier]+'</small></h3>'+fights+'</section>';
 }).join('');
 const rules=[...stageRules(stage),'Rivals use '+Math.round(campaignEnemyStrength*100)+'% of their Level 1 HP and ATK'];
 const limit=stage.maxCoins?'<span class="campaign-prize-limit" title="'+exactAmount(stage.maxCoins)+' coins including bounties and mastery">'+
  coin+' <b>'+number(stage.maxCoins)+'</b> max on a 3-star first clear</span>':'';
 return '<section class="campaign gd-list-board" aria-label="Battle campaign"><header class="campaign-heading"><h2>'+ico('crown')+gdText('Campaign','gold')+'</h2>'+
  '<div><span><b>'+stages+' / '+campaignStages.length+'</b> cleared</span><span>'+ratingIcon()+' <b>'+medals+' / '+campaignStages.length*3+'</b></span></div></header>'+
  '<div class="campaign-layout"><article class="campaign-focus" style="--chapter:'+colors[stage.tier]+'">'+arenaScenery(campaignScene(stage),'campaign-art')+
  '<header class="campaign-focus-title"><small class="campaign-tier"><img src="'+face(difficulties[stage.tier])+'" alt=""> Stage '+stage.number+' · '+difficulties[stage.tier]+' · '+campaignStageLabel(stage)+'</small>'+
  '<h3>'+gdText(stage.name)+'</h3><p class="campaign-captain">Captain <b>'+stage.captain+'</b></p></header>'+action+'<div class="campaign-focus-body">'+
  '<ul class="campaign-rules">'+rules.map(rule=>'<li>'+gdText(rule,'gold')+'</li>').join('')+'</ul>'+
  '<ul class="campaign-goals">'+goals.map(([done,label])=>'<li class="'+(done?'earned':'')+'">'+ratingIcon()+
   '<span>'+label+'</span>'+(done?'<strong>Earned</strong>':'')+'</li>').join('')+'</ul>'+
  '<div class="campaign-prizes">'+limit+'<span title="'+exactAmount(clearPrize)+' coins">'+coin+' <b>'+number(clearPrize)+'</b> first clear'+(cleared?' '+ico('check'):'')+'</span>'+
  '<span class="campaign-key-prize" title="'+exactAmount(keyPrize)+' Demon Keys">'+ico('demonKey')+' <b>'+number(keyPrize)+(keyPrize===1?' Demon Key':' Demon Keys')+'</b> first clear'+(cleared?' '+ico('check'):'')+'</span>'+
  '<span title="'+exactAmount(masteryPrize)+' coins">'+coin+' <b>'+number(masteryPrize)+'</b> 3-star bonus'+(mastered?' '+ico('check'):'')+
  '</span><span>'+coin+' <b>'+(cleared?'≈ '+number(campaignRepeatMultiplier)+'×</b> replay bounties':number(campaignFirstMultiplier)+'×</b> bounties on first clear')+'</span>'+
  '<span>'+ico('playerXp')+' <b>'+clearXp+' XP</b> '+(mastered?'per win':'with all goals')+'</span></div>'+
  '</div></article><div class="campaign-map" aria-label="Campaign stages">'+map+'</div></div></section>';
}

export function campaignOutcome(b){
 const stage=stageForBattle(b),receipt=b.campaignReceipt;
 if(!receipt)return '';
 const stars=Array.from({length:3},(_,i)=>i<receipt.medals?ratingIcon():'<img class="empty-medal" src="/interface-art/arena/empty-star.webp" alt="">').join('');
 const awards=[receipt.first?'First clear':'',receipt.mastered?'3-star mastery':''].filter(Boolean).join(' · ');
 return '<div class="campaign-outcome"><span class="earned-stars" aria-label="'+receipt.medals+' of 3 stars">'+stars+'</span>'+
  '<span>'+b.seq+' / '+stage.turns+' turns · '+receipt.survivors+' / '+(b.allies?.length??4)+' standing</span>'+
  '<strong class="campaign-clear-reward" title="+'+exactAmount(b.earned)+' coins earned">'+coin+' +'+number(b.earned)+' coins earned</strong>'+
  (awards?'<span>'+awards+'</span>':'')+
  (receipt.demonKeys?'<strong class="campaign-key-prize">'+ico('demonKey')+' +'+number(receipt.demonKeys)+' Demon Keys</strong>':'')+'</div>';
}
