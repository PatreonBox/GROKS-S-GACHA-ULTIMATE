// Reuse the actual notes of each arrangement. The middle numbers are
// positions on the source chart. A bracketed section ends before the cut.
import {rhythmAccuracy} from '../plaza/rhythm/levels.js';
import {materials} from './hammer-patterns.js';
const curriculum={
 stage3a:[[0,8,13],[2,215.5,219.5],['final',154,160]],
 stage3:[[0,8,13],[1,16,19.5],[2,65.5,68.5],[5,128,135],[8,160,165],[9,222.5,223],['final',304,309]],
 stage4:[[0,36,41],[1,120,123],[2,55.5,58.5],[8,112,115],[9,130,131.5],['final',152,156]],
 stage4x:[[0,36,41],[1,140,143],[2,27.5,29.5],[8,97.5,98.5],[9,120.5,122],['roll',130,131.5],['final',154,158.5]]
};
export const minimum=65;
const tag=(mode,type)=>typeof type==='number'?'plank'+type:mode+'-'+type;
export function missingLessons(mode,mastered=[]){
 return curriculum[mode].map(([type])=>tag(mode,type)).filter(key=>!mastered.includes(key));
}
export function markLesson({perfect,good,nice,miss,extra}){
 const count=good+miss;
 if(![good,perfect,nice,miss,extra].every(n=>Number.isSafeInteger(n)&&n>=0)||
    perfect+nice>good||count<1||count>64)return -1;
 return Math.floor(rhythmAccuracy({perfect,good,nice,miss,extra})*10)/10;
}
export function graduate(mode,prior,marks){
 const missing=missingLessons(mode,prior);
 if(!Array.isArray(marks)||marks.length>curriculum[mode].length||
   missing.some(key=>!marks.some(m=>m?.key===key&&markLesson(m)>=minimum)))return null;
 return [...new Set([...prior,...missing])];
}

// Describe one round of the selected excerpt, including returns to an earlier wood.
function songCheck(part){
 const runs=[];
 for(const {wood} of part){
  if(wood!==runs.at(-1)?.wood)runs.push({wood,count:0});
  runs.at(-1).count++;
 }
 if(runs.length>1)return {
  mixed:true,
  hammer:'Hit '+runs.map(r=>r.count+' on '+materials[r.wood].name).join(', then ')+'.'
 };
 const gallop=part[0].wood===8&&part.length>=6&&part.length%3===0&&
  part.every(({beat},i)=>!i||beat-part[i-1].beat===(i%3===0?1:.5));
 return {hammer:gallop?'Play '+part.length/3+' groups of 3 taps. Pause briefly between groups.':
  'Hit each nail as it reaches the line.'};
}

export function songCourse(mode,track,drills,mastered){
 const pending=missingLessons(mode,mastered),dt=60/track.bpm;
 const notes=track.phrases.flatMap(s=>s.beats.map(beat=>({beat,wood:s.kind})));
 return curriculum[mode].flatMap(([kind,first,last])=>{
  const key=tag(mode,kind);
  if(pending.length&&!pending.includes(key))return [];
  // Offbeat lessons isolate the offbeat notes, leaving the on-beat
  // pickups for the mixed song check. Never relabel a neighboring plank.
  const part=notes.filter(n=>n.beat>=first&&n.beat<=last&&
   (typeof kind!=='number'||n.wood===kind&&(kind!==2||n.beat%1===.5)));
  if(!part.length||part[0].beat!==first)throw Error('Practice cue no longer matches the chart');
  const wood=part[0].wood;
  const drill=drills.find(d=>d.wood===wood);
  const from=Math.floor(first)-4;
  return [{...drill,key,wood,clip:track.phase+from*dt,
   title:kind==='final'?'Song check':kind==='roll'?'Fast rolls':drill.title,
   hammer:kind==='roll'?'Alternate fingers through both quick groups.':
    kind===9?(part.length===3?'Alternate F, J, F for the three quick nails.':'Three quick taps, a short rest, then three more.'):drill.hammer,
   ...(kind==='final'?songCheck(part):{}),
   groups:[[(first-from)/2,part.map(n=>(n.beat-first)/2)]],kinds:part.map(n=>n.wood)}];
 });
}

// The two challenges and Endless use their own soundtracks too. For these
// drills, practice at half time on fast tracks and keep the original pitch.
export function sampleGrid(mode,track,mix){
 if(mode==='tidal')return {bpm:75,phase:.06,stride:2,bars:[0,48,96,160,304]};
 if(mode==='punch')return {bpm:mix==='lofi'?80:60,stride:mix==='lofi'?1:2};
 if(track)return {bpm:track.bpm/2};
 if(mode==='endless')return {bpm:82,bars:[4,28,60,92,116,148,196,240],phase:.024,stride:2};
 return {bpm:60,phase:mode==='hell'?2.75:.048,stride:2,
  bars:mode==='hell'?[0,4,8,16,20,24,32]:[0,8,16,24,32]};
}

// Each section is a continuous excerpt of the selected recording. Keep the
// drill on the original grid even when a cue is near the end of the song.
export function practiceLoop(step,dt,duration){
 const bar=8*dt,rounds=Math.max(1,Math.round(25/bar));
 const span=rounds*bar;
 let clip=step.clip;
 while(clip+span>duration+.001&&clip>=bar)clip-=bar;
 const available=duration-clip;
 const loop=available<span-.001;
 const loopEnd=clip+Math.floor((available+.001)/bar)*bar;
 if(loop&&loopEnd<=clip)throw Error('Track too short for a lesson');
 return {rounds,span,clip,loop,loopEnd:Math.min(duration,loopEnd)};
}
