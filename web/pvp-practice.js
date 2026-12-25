import {cardLevelCap,xpAt} from './card-growth.js';
import {finishLabels} from './card-finishes.js';
import {trainingCapacity} from './card-skills.js';
import {applyMove,arenaBuild,duelResult,legalMove,newDuel} from './pvp-rules.js';
import {combatTarget} from './combat-status.js';

const defaults=[
 [149992717,135661111,86407629,126242564],
 [119544028,148598469,127323087,114283297]
];
const stats={elo:0,wins:0,losses:0,placements:0};
const moveOrder=['ultimate','signature','strike'];

export function maxPracticeProgress(row){
 const cap=trainingCapacity(row);
 return {xp:xpAt(cardLevelCap(row[6])),spike:cap,saw:cap,endurance:cap,drillsVersion:1};
}

export function practiceCatalogue(groups){
 const rows=new Map(groups.flat().filter(row=>Number.isSafeInteger(row?.[0])&&row[0]>0).map(row=>[row[0],row]));
 return [...rows].map(([id,row])=>({id,row,copies:3,holoCopies:1,antimatterCopies:1}));
}

export async function openPvpPractice(loadRanked,loadCatalogue,saved,onChange){
 const ranked=new Map((await loadRanked()).map(row=>[row[0],row]));
 const squads=saved?.squads??defaults.map(ids=>ids.filter(id=>ranked.has(id)).map(id=>({id,finish:'standard'})));
 let catalog,match=saved?.match??null;
 const catalogue=async()=>{
  if(!catalog){
   catalog=new Map((await loadCatalogue()).map(card=>[card.id,card]));
   for(const {id,row} of catalog.values())ranked.set(id,row);
  }
  return [...catalog.values()];
 };
 if(squads.flat().some(card=>!ranked.has(card.id)))await catalogue();
 const ready=(picks)=>picks.filter(card=>ranked.has(card.id)).map(({id,finish})=>{
  const row=ranked.get(id);
  return {...arenaBuild(row,maxPracticeProgress(row),false,finish),finish};
 });
 const state=()=>({
  sandboxPractice:true,searching:0,stats,deck:ready(squads[0]),rivalDeck:ready(squads[1]),
  status:match?(match.winner===null?'battle':'finished'):'idle',...(match?{match:structuredClone(match)}:{})
 });
 function playRival(){
  const target=combatTarget(match.sides[0].cards);
  const kind=moveOrder.find(kind=>legalMove(match,{kind,target}));
  applyMove(match,kind?{kind,target}:{kind:'guard'});
 }
 async function perform({action,match:matchId,revision,move,ids,finishes,side}){
  if(action==='squad'&&!match){
   await catalogue();
   if(!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length||!ids.every(id=>catalog.has(id)))
    throw Error('Choose one to four different cards from the test roster.');
   const picks=ids.map(id=>({id,finish:finishes?.[id]??'standard'}));
   if(picks.some(({finish})=>!Object.hasOwn(finishLabels,finish)))throw Error('Choose a valid finish.');
   squads[side==='rival'?1:0]=picks;
  }else if(action==='practice'&&!match){
   const cards=squads.map(ready);
   if(cards.some(deck=>!deck.length))throw Error('Equip at least one card on each side.');
   const next=newDuel(cards.map((cards,i)=>({cards,alias:i?'Test rival':'Your test squad',elo:0})),0);
   for(const squad of next.sides)squad.energy=4;
   match={...next,id:crypto.randomUUID(),seat:0,revision:0,friendly:true,sandboxPractice:true};
  }else if(match&&match.id===matchId&&match.revision===revision){
   if(action==='move'&&match.turn===0){
    applyMove(match,move);
    if(match.winner===null)playRival();
    match.revision++;
   }else if(action==='forfeit'&&match.winner===null){
    duelResult(match,1,'Retreated from practice');match.revision++;
   }else if(action==='dismiss'&&match.winner!==null){
    match=null;
   }else throw Error('This move is unavailable in practice.');
  }else throw Error('The test match changed. Reopen the test to continue.');
  onChange({match,squads});
  return state();
 }
 return {catalogue,state,perform};
}
