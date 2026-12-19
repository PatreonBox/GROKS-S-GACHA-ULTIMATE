// The charts are shared by the audio clock and the server's completion checks.
export const difficulties=['easy','normal','hard'];
export const waveStep=.4, waveZero=.06;
export const waveTime=beat=>waveZero+beat*waveStep;
export const curtains=[34,73,98];
export const waveZones=[
 [0,'The depths'],[8,'Undertow'],[16,'Ship run'],[24,'First wave'],[40,'Blue lagoon'],
 [48,'Rising tide'],[56,'Full sail'],[64,'Second wave'],[80,'Sunburst'],[88,'High tide'],[104,'Shoreline']
];
// Each entry starts on the indicated bar. A downbeat shared with the release
// of a charge is a single impact. The last chord has a natural tail.
const charges=new Map([[6,2],[15,3],[23,4],[31,2],[39,3],[47,2],[55,2],[63,4],[79,4],[87,2],[95,3],[103,4],[110,3]]);
const patterns={
 easy:[[0,2],[0],[0,2],[0,3]],
 normal:[[0,2],[0,1,3],[0,2,3],[0,1,2,3]],
 hard:[[0,1,2,3],[0,1,1.5,3],[0,1.5,2,3],[0,1,2,2.5,3]],
};
const dropPatterns={
 easy:[[0,2],[0,2,3],[0,1,2],[0,2]],
 normal:[[0,1,2,3],[0,1,1.5,3],[0,1,2,3],[0,1,2,2.5,3]],
 hard:[[0,.5,1,2,2.5,3],[0,1,1.5,2,3,3.5],[0,.5,1,1.5,2,3],[0,1,2,2.5,3,3.5]]
};
export function tidalChart(difficulty='normal'){
 if(!difficulties.includes(difficulty))throw Error('Unknown chart');
 const list=[];
 const easy=difficulty==='easy',hard=difficulty==='hard';
 function add(beat,length=0){
  const last=list.at(-1);
  if(last&&beat-length-last.beat<(last.hold?.99:.49))return;
  const i=list.length,bar=Math.floor(beat/4);
  const type=length?'core':bar<8?'mana':bar<24?['shell','mana','star'][i%3]:
    bar<64?['mana','star','shell','prism'][i%4]:['shell','ball','mana','star'][i%4];
  list.push({beat,t:waveTime(beat),hold:length*waveStep,type,order:i});
 }
 for(let bar=1;bar<111;bar++){
  const b=bar*4,drop=bar>=24&&bar<40||bar>=64&&bar<104;
  if(charges.has(bar)){
   const length=charges.get(bar);
   if(length===2)add(b);
   add(b+4,length);
   continue;
  }
  // Teach the pattern on the bar before each breaker. No syncopation or holds under water.
  if(curtains.some(k=>bar===k||bar===k-1)){
   for(const d of easy?[0,2]:[0,1,2,3])add(b+d);
   continue;
  }
  let notes=(drop?dropPatterns:patterns)[difficulty][(bar+(bar>=64?1:0))%4];
  if(bar<=2)notes=[0];
  else if(bar<6||bar>=104||bar>=40&&bar<44)notes=easy?[0]:[0,2];
  else if(bar===24||bar===64||bar===80)notes=easy?[0,2]:[0,1,2,3];
  else if(bar===22||bar===62)notes=easy?[0,1,2,3]:hard?[0,.5,1,1.5,2,2.5,3,3.5]:[0,1,2,2.5,3,3.5];
  else if([9,11,13,49,51,53].includes(bar)&&!easy)notes=hard?[0,.5,2,2.5,3.5]:[0,2,2.5];
  for(const d of notes)add(b+d);
 }
 // Ice always travels as a close pair. A lone tap never looks like half of a pair.
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i];
  if(!a.hold&&!b.hold&&b.beat-a.beat===.5){a.type=b.type='ice';i++}
 }
 return list;
}
// Rhythm Hell plays a two-second call followed by two seconds to answer.
// The non-binary divisions in the later calls are intentional.
const calls=[
 [0,.5,1,1.5],
 [0,.5,.75,1,1.5],
 [0,.25,.5,1,1.25,1.5],
 [0,.125,.375,.5,.75,1,1.125,1.375,1.5,1.75],
 [.25,.5,2/3,5/6,1.25,1.375,1.5,5/3,11/6],
 [.25,.5,.75,.875,1,1.2,1.4,1.6,1.8],
 [0,2/9,4/9,6/9,8/9,10/9,12/9,14/9,16/9],
 [.2,.6,7/6,11/6],
 Array.from({length:16},(_,i)=>i/8),
 [0,.5,1,1.5,1.875]
];
export const hellChart=calls.flatMap((row,i)=>row.map(beat=>4.758+i*4+beat));
export const levelRules={
 tidal:{duration:181.66,pass:70,reward:300},hell:{duration:43.58,pass:80},fixed:{duration:44.05,pass:80}
};
export const levelCount=(mode,difficulty)=>mode==='fixed'?95:mode==='hell'?hellChart.length:tidalChart(difficulty).length;
export const boardingDone=account=>Boolean(account.boarded||account.paid);
export const tierPayout=accuracy=>accuracy>=98?700:accuracy>=95?300:accuracy>=90?250:accuracy>=80?200:0;

