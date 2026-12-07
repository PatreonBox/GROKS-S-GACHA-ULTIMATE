import {writeFileSync} from 'node:fs';
import {armyRivals,armySeries} from '../web/army-trilogy.js';
import {combatPower,statsFor} from '../web/battle-engine.js';

// Use the same seeded encounters and printed stats that the battle server uses,
// including an unreleased captain's configured stat reference.
export function prepareArmyStrength(root,lists){
 const strength={};
 for(const series of armySeries){
  const chapters=series.stages.map((stage,i)=>{
   const squad=armyRivals(lists[stage.tier],stage.tier,i,series);
   const power=squad.reduce((sum,unit,index)=>{
    const stats=statsFor(unit.statReference||unit.row),move=stage.ability;
    const signature=index===squad.length-1&&move?stats.attack*move.power*8/(move.cooldown-i*.35):0;
    return sum+combatPower(stats)+signature;
   },0);
   return power/10;
  });
  const mean=chapters.reduce((a,b)=>a+b)/chapters.length;
  strength[series.key]=Math.round(.65*Math.max(...chapters)+.35*mean);
 }
 const entries=Object.entries(strength).sort(([a],[b])=>a.localeCompare(b));
 writeFileSync(new URL('web/army-series-strength.js',root),'// Generated from the three playable rival squads in each trilogy.\nexport const armyStrength='+JSON.stringify(Object.fromEntries(entries))+';\n');
}
