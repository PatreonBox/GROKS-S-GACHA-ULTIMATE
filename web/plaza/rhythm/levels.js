// The charts are shared by the audio clock and the server's completion checks.
// good is the total number of hits, including Perfect and Nice. Older runs had no Nice tier.
export function rhythmAccuracy({good,perfect,nice=0,miss,extra}){
 return (perfect*100+(good-perfect-nice)*72+nice*45)/Math.max(1,good+miss+extra);
}
// Snap to the nearest microsecond before testing a boundary on the audio clock.
export function timingGrade(delta){
 const us=Math.round(Math.abs(delta)*1e6);
 return us<80000?'Perfect':us<110000?'Good':us<135000?'Nice':'Miss';
}
export const swingCell=[0,4/3,2,10/3];
export function swingPlank(mode,hits,stage,last){
 return mode==='endless'&&hits>300&&(!last||stage-last>=4);
}
const grades=[
 [99,'S+'],[97,'S'],[95,'S-'],
 [92,'A+'],[89,'A'],[85,'A-'],
 [82,'B+'],[77,'B'],[70,'B-'],
 [65,'C+'],[60,'C'],[50,'C-'],
 [45,'D+'],[40,'D'],[30,'D-'],
 [20,'F+'],[10,'F'],[0,'F-']
];
export function rhythmGrade(accuracy){
 const rank=grades.find(([cutoff])=>accuracy>=cutoff)?.[1]??'F-';
 return {rank,sound:'grade-'+rank[0].toLowerCase()};
}
export const difficulties=['easy','normal','hard'];
export const waveRevision=2;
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
// Four-bar phrases on the 150 BPM grid. The lead comes in on the & of two,
// then answers on four. Leave the gaps in that phrase open for the bass.
const grooves={
 easy:{
  verse:[[0],[0,2],[0],[2]],
  build:[[0,2],[0],[0,2],[0]],
  drop:[[0,2],[2],[0,2],[1,3]],
  shore:[[0],[0],[0,2],[0]]
 },
 normal:{
  verse:[[0,1.5],[1.5,3.5],[1.5,3],[1.5]],
  build:[[0,2,3],[0,2],[0,2],[0]],
  drop:[[0,1.5,3],[1,2.5],[0,1,1.5,3],[1,2.5]],
  shore:[[0,1.5],[0,2.5],[0,1.5],[0]]
 },
 hard:{
  verse:[[0,1.5,3],[1.5,3,3.5],[1,1.5,3],[1.5,2.5,3]],
  build:[[0,1,2,3],[0,1.5,2,3],[0,1,2,3],[0,2]],
  drop:[[0,1,1.5,3],[1,2,2.5],[0,1.5,3,3.5],[1,2.5,3]],
  shore:[[0,1.5,3],[0,2.5,3],[0,1.5,3],[0,2.5]]
 }
};
function waveBar(bar,difficulty){
 const easy=difficulty==='easy',hard=difficulty==='hard',g=grooves[difficulty];
 // Rehearse the exact rhythm once in the clear before a breaker passes.
 if(curtains.some(k=>bar===k||bar===k-1))return easy?[0,2]:[0,1,2,3];
 // Keep the next two-beat call off the release chime.
 if(bar===7)return [];
 if(bar===16||bar===56)return hard?[1,3]:[3];
 if(easy&&charges.has(bar-1))return [3];
 if(bar<8)return bar<4||easy?[0]:[0,2];
 if(bar>=104||bar>=40&&bar<48)return g.shore[bar%4];
 if(bar>=24&&bar<40||bar>=64){
  // The release lands on the drop. Leave room for the vocal before the reply.
  if([24,64,80].includes(bar))return hard?[1.5,3,3.5]:[1.5,3.5];
  if([25,65,81].includes(bar))return hard?[1,2,2.5,3.5]:[2];
  if(hard&&charges.get(bar+1)===4)return g.drop[0];
  return g.drop[bar%4];
 }
 // The second build repeats the ship's rhythm. Finish with a short snare fill.
 if(bar===22||bar===62)return easy?[0,2]:hard?[0,1,1.5,2.5,3]:[0,1,2];
 if(bar===21||bar===61)return easy?[0]:hard?[0,1,2,3]:[0,2,3];
 return (bar<16||bar>=48&&bar<56?g.verse:g.build)[bar%4];
}
export function tidalChart(difficulty='normal'){
 if(!difficulties.includes(difficulty))throw Error('Unknown chart');
 const list=[];
 function add(beat,length=0){
  const last=list.at(-1);
  if(last&&beat-length-last.beat<(last.hold?.99:.49))return;
  const i=list.length,bar=Math.floor(beat/4);
  const type=length?'core':bar<8?'mana':bar<24?['shell','mana','star'][i%3]:
    bar<64?['mana','star','shell','prism'][i%4]:['shell','ball','mana','star'][i%4];
  list.push({beat,t:waveTime(beat),hold:length*waveStep,type,order:i});
 }
 for(let bar=1;bar<111;bar++){
  const b=bar*4,length=charges.get(bar);
  if(length){
   add(b+4,length);
   continue;
  }
  for(const d of waveBar(bar,difficulty))add(b+d);
 }
 // Ice always travels as a close pair. A lone tap never looks like half of a pair.
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i];
  if(!a.hold&&!b.hold&&b.beat-a.beat===.5){a.type=b.type='ice';i++}
 }
 return list;
}
// The cue sample begins at 2.750 s. Each nail echoes it exactly two seconds
// later. The drum loop continues on its own through the rests.
export const hellRevision=2,hellStart=2.75;
// The non-binary divisions in the later calls are intentional.
export const hellCalls=[
 [0,.5,1,1.5],
 [0,.5,.75,1,1.5],
 [0,.25,.5,1,1.25,1.5],
 [0,.125,.375,.5,.75,1,1.125,1.375,1.5,1.75],
 [.25,.5,2/3,5/6,1.25,1.375,1.5,5/3,11/6],
 [.25,.75,.875,1,1.198,1.396,1.599,1.797],
 [0,.219,.443,2/3,.885,1.109,4/3,1.552,1.776],
 [.198,.599,7/6,1.5,11/6],
 [0,2,4,6,8,10,12,14,15,16,18,20,22,24,26,28,29,30,31].map(i=>i/16),
 [1.875]
];
export const hellChart=hellCalls.flatMap((row,i)=>row.map(beat=>hellStart+2+i*4+beat));
export const levelRules={
 tidal:{duration:181.66,pass:70,reward:300},hell:{duration:43.58,pass:80},fixed:{duration:44.05,pass:80}
};
export const levelCount=(mode,difficulty)=>mode==='fixed'?95:mode==='hell'?hellChart.length:tidalChart(difficulty).length;
export const boardingDone=account=>Boolean(account.boarded||account.paid);
export const tierPayout=accuracy=>accuracy>=98?700:accuracy>=95?300:accuracy>=90?250:accuracy>=80?200:0;

