// All offsets are on the Ashley Wave Trials grid. Each row lasts eight beats.
// Keep the closest hits half a beat apart (183 ms), even across a loop seam.
export const ashley={bpm:164,phase:.024,loopBeat:16,endBeat:344};
export const hammerBeat=60/ashley.bpm;
const grid=(division,rows)=>rows.map(row=>row.map(tick=>tick/division));
export const woods=[
 {name:'Pine',beat:'Full beats',color:'#ffdd96',rate:1},
 {name:'Cedar',beat:'Half beats',color:'#ff916c',rate:1.06},
 {name:'Maple',beat:'Offbeats',color:'#ffd15a',rate:1.15},
 {name:'Walnut',beat:'Triplets',color:'#efbc97',rate:.86},
 // Long-short pairs, with skipped upbeats, reversed answers and turnarounds.
 {name:'Jade',beat:'Swing',unlock:200,color:'#61ffdd',tint:'#0bc4a6',rate:1.28,
  tone:720,air:.38,accent:b=>Number.isInteger(b/2),pitch:b=>Number.isInteger(b)?1:1.32,
  patterns:grid(3,[
   [0,4,6,10,12,16,18,22],
   [0,4,6,9,12,16,18],
   [0,4,6,10,12,15,18,22],
   [0,3,6,10,12,16,18,21],
   [0,4,6,10,12,14,18,20],
   [0,4,6,9,13,15,19,21],
   [0,4,6,8,12,16,18,20,22],
   [0,4,6,10,12,16,18,20,22]
  ])},
 // Tango's 3+3+2 accents recur on either side of the bar line.
 {name:'Violet',beat:'Tango',unlock:400,color:'#e5adff',tint:'#ab49ff',rate:1.12,
  tone:930,air:.15,accent:b=>b%4===0||b%4===1.5||b%4===3,pitch:b=>b%4===1.5?1.25:1,
  patterns:grid(2,[
   [0,3,6,8,11,14],
   [0,3,6,7,8,11,14],
   [0,3,6,8,11,13,14],
   [0,3,5,6,8,11,14,15],
   [0,3,6,9,12,14],
   [0,2,5,8,11,14,15],
   [0,3,6,8,10,13,15],
   [0,3,6,7,9,11,14]
  ])},
 // Three over four beats, twice as wide as Walnut. Short replies fill the gaps.
 {name:'Azure',beat:'Slow triplets',unlock:650,color:'#8adfff',tint:'#287aff',rate:.95,
  tone:510,air:.08,accent:b=>b%4===0,pitch:b=>1+.15*Math.min(b,8-b),
  patterns:grid(3,[
   [0,4,8,12,16,20],
   [0,4,8,12,16,20,22],
   [0,4,8,10,12,16,20],
   [0,4,8,12,14,16,20],
   [0,4,8,12,15,18,20],
   [0,4,8,12,16,18,20,22],
   [0,2,4,8,12,16,20],
   [0,4,6,8,12,16,20,22]
  ])},
 // Dotted eighth + sixteenth + quarter at half time (82 BPM), then a fast answer.
 {name:'Ruby',beat:'Turnaround',unlock:800,color:'#ff99af',tint:'#f12152',rate:1.36,
  tone:620,air:.26,accent:b=>b%2===0,pitch:b=>1+.12*(b%2),
  patterns:grid(2,[
   [0,3,4,8,11,12,14,15],
   [0,3,4,6,7,8,11,12],
   [0,3,4,8,9,10,11,12,15],
   [0,1,2,3,4,7,8,11,12,14],
   [0,3,4,5,6,8,11,12,13,14,15],
   [0,2,3,4,7,8,12,13,14,15],
   [0,3,4,6,8,9,10,13,14],
   [0,3,4,7,8,9,10,11,12,14,15]
  ])}
];

// Short resonant wood and shaker strokes sit under the song. Render once per
// material and accent, then vary pitch on the beat without a second hammer hit.
export function percussionBuffer(context,wood,accent){
 const hz=32000,buffer=context.createBuffer(1,Math.ceil(.106*hz),hz);
 const pcm=buffer.getChannelData(0),freq=wood.tone*(accent?1:1.42);
 let seed=17,prev=0;
 for(let i=0;i<pcm.length;i++){
  const t=i/hz;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  const phase=2*Math.PI*freq*(t+.0008*(1-Math.exp(-300*t)));
  const tap=(Math.sin(phase)+.42*Math.sin(phase*1.62))*Math.exp(-t*(accent?45:74));
  const air=(noise-prev)*wood.air*Math.exp(-t*59);
  pcm[i]=(accent?.185:.122)*Math.min(1,i/36,(pcm.length-1-i)/200)*(tap+air);
  prev=noise;
 }
 return buffer;
}

// Draw without replacement and keep the last item away from the next bag's start.
function rotation(random,last){
 let bag=[];
 return choices=>{
  if(!bag.length)bag=choices.slice();
  const available=bag.length>1?bag.filter(item=>item!==last):bag;
  last=available[Math.floor(random()*available.length)];
  bag.splice(bag.indexOf(last),1);
  return last;
 };
}

// The deck belongs to one run. An unlock gets the next unscheduled phrase,
// even in a quiet section. Never replace a board that's already on the belt.
export function createHammerPhrases(random=Math.random){
 const unlocked=[],variants=woods.map(()=>rotation(random));
 let choose=rotation(random),cooldown=0;
 return (bar,lap,at,hits)=>{
  const high=bar>=48&&bar<112||bar>=184&&bar<312;
  const rest=bar>=312||bar>=112&&bar<144;
  const fresh=woods.findIndex((w,i)=>w.unlock<=hits&&!unlocked.includes(i));
  let kind=fresh;
  if(fresh>=0){
   unlocked.push(fresh);
   choose=rotation(random,fresh);
  }else if(cooldown)cooldown--;
  else if(!rest&&unlocked.length)kind=choose(unlocked);
  if(kind>=0){
   cooldown=high&&unlocked.length>1?1:1+Math.floor(random()*2);
   const beats=variants[kind](woods[kind].patterns);
   return [{kind,beats}];
  }
  return standardPhrase(bar,lap,at,high,rest);
 };
}

function standardPhrase(bar,lap,at,high,rest){
 const one=(kind,beats)=>[{kind,beats}];
 const two=(a,first,b,second)=>[{kind:a,beats:first},{kind:b,beats:second.map(d=>d+4)}];
 if(!bar)return one(0,[4,6]);
 if(bar===8)return one(0,[0,2,4,6]);
 if(bar===16&&!lap)return two(0,[0,1,2,3],2,[.5,1.5,2.5]);
 const phrase=bar/8,hard=Math.min(4,lap+Math.floor(at/65));
 const cells=[
  [0,1,2,3],[0,.5,1,1.5,2.5,3],[.5,1.5,2.5,3.5],[0,2/3,4/3,2,8/3,10/3]
 ];
 const motif=rest?[0,2,0,0]:high?[0,1,0,2,3,0,1,2]:[0,0,2,1,0,2];
 const ix=(phrase+lap*3)%motif.length;
 const first=motif[ix],second=motif[(ix+(high?3:1))%motif.length];
 function choose(k,part){
  if(rest&&k===0)return lap%2?[0,1,3]:[0,2,3];
  if(k===1&&hard<1)return [0,.5,2,2.5,3];
  if(k===1&&hard>=2&&part)return [0,.5,1,1.5,2,2.5,3,3.5];
  if(k===0&&high&&hard===0&&part)return [0,1,3];
  if(k===2&&hard===0)return [.5,1.5,2.5];
  return cells[k];
 }
 if(!rest&&phrase%5===2&&high){
  const k=first===1?0:first;
  return one(k,[...cells[k],...cells[k].map(d=>d+4)]);
 }
 const reply=bar<48&&!lap?0:second===first&&high?(first+1)%4:second;
 return two(first,choose(first,false),reply,choose(reply,true));
}
