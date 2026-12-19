export const clocks={
 '1+0':['Bullet',60,0],'2+1':['Bullet',120,1],
 '3+2':['Blitz',180,2],'5+0':['Blitz',300,0],
 '10+0':['Rapid',600,0],'15+10':['Rapid',900,10]
};
// Total response time, including search. Vary the rhythm of a game without
// charging a full think on every move or burning the last seconds on pauses.
export function botTempo(g,remaining,random=Math.random){
 const last=g.moves.at(-1),prior=g.moves.at(-2),roll=random(),jitter=random();
 const bullet=clocks[g.clock][1]<=120;
 const tactical=last?.san?.includes('+')||last?.promotion||['q','r'].includes(last?.captured);
 const routine=!tactical&&(g.moves.length<7||last?.captured&&last.to===prior?.to);
 const quick=roll<(routine?.57:tactical?.10:.24);
 const long=roll>(routine?.94:tactical?.57:.81);
 const ms=quick?310+515*jitter:long?2440+1910*jitter:910+1250*jitter;
 const scale=bullet?.46:clocks[g.clock][1]<=300?.84:1;
 const reserve=remaining<12000?remaining*(.014+.027*jitter):remaining*.075;
 return Math.round(Math.max(0,Math.min(ms*scale,reserve,remaining-90)));
}
export const rivals={
 easy:{level:'Easy',range:[150,549],rating:350,art:'easy'},
 normal:{level:'Hard',range:[550,999],rating:750,art:'hard'},
 hard:{level:'Easy Demon',range:[1000,1700],rating:1350,art:'demon-easy'},
 harder:{level:'Insane Demon',range:[1700,2200],rating:1950,art:'demon-insane',searchMs:310},
 insane:{level:'Extreme Demon',range:[2200,2500],rating:2350,art:'demon-extreme',searchMs:530},
 impossible:{level:'Impossible Demon',range:[2600,2800],rating:2700,art:'impossible',searchMs:860}
};
export const names={p:'Cube',n:'Robot',b:'Wave',r:'Spider',q:'Swing Copter',k:'Crowned Cube'};
export const roles={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
export const orbGoal=5;
export const bonusSeconds=clock=>clocks[clock][1]<=120?2:clocks[clock][1]<=300?4:8;

// Move history replays the same targets as the authoritative game.
const gates=['d4e5','c5f4','c4f5','e4d5','b4g5','f3c6','g4b5','d3e6','b5g4','c3f6','e3d6','b3g6'];
export function placeOrbs(game,board){
 for(let i=0;i<gates.length;i++){
  const pair=gates[game.gate++%gates.length].match(/../g);
  if(pair.every(s=>!board.get(s))){game.orbs=pair;return}
 }
 game.orbs=board.board().flatMap((row,r)=>row.map((p,f)=>!p&&r>=2&&r<=5?'abcdefgh'[f]+(8-r):null)).filter(Boolean).slice(0,2);
}
