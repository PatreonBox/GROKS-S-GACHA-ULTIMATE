import {woods} from '../plaza/rhythm/hammer-endless.js';
import {hellStart} from '../plaza/rhythm/levels.js';

// Keep the eight Endless indexes stable. Each material owns a unique
// stain, a rhythm name and a sound, shared by the legend, lesson and game.
export const materials=[
 ...woods.map((w,i)=>({...w,...[
  {color:'#ffe5a2',tint:'#fff2b0'}, {color:'#ff975d',tint:'#ff854c'},
  {color:'#79efff',tint:'#27ebff'}, {color:'#d99c70',tint:'#bc8b76'},
  {color:'#72ff93',tint:'#13ec58'}
 ][i]})),
 {name:'Amber',beat:'Gallop',color:'#ffcf39',tint:'#ffc000',rate:1.19},
 {name:'Rose',beat:'Burst',color:'#ff95ea',tint:'#ff58da',rate:1.31}
];

// Challenge timings stay on the original recordings. Change the wood at
// phrase boundaries, never in the middle of a roll.
const boarding=[[0,0],[8,1],[12,3],[16,3],[17,9],[20,9],[21,6],[25,1],[27,6],[30,8],[31,9],[33,1],[37,2],[40,6],[41.4,9]];
const replies=[0,1,8,9,3,9,3,2,9,2];
export function challengeWood(mode,t){
 if(mode==='hell')return replies[Math.floor((t-hellStart-2)/4)];
 return boarding.findLast(([start])=>start<=t)[1];
}

// Practice is deliberately slower than performance. Offsets are in beats
// of the common lesson metronome, except the echo which plays its own cue.
const practice=[
 {groups:[[3,[0,1,2,3]]],hammer:'Tap with the click as each nail meets the hammer.'},
 {groups:[[3,[0,.5,1,1.5]],[6,[0,.5]]],hammer:'Tap twice per beat. Alternate F and J or use two fingers.'},
 {groups:[[2.5,[0,1,2,3,4]]],hammer:'Count “one and two and”. Hit on “and”, between clicks.'},
 {groups:[[3,[0,2/3,4/3]],[5,[0,2/3,4/3]]],hammer:'Space three taps evenly across two beats.'},
 {groups:[[2,[0,4/3,2,10/3,4]]],hammer:'Long, short. Wait two thirds of the pair, then tap back into the beat.'},
 {groups:[[2,[0,1.5,3,4]]],hammer:'Count eight half beats. Strike on one, four, seven, then the next one.'},
 {groups:[[3,[0,4/3,8/3]]],hammer:'Fit just three taps across four clicks. Leave room between them.'},
 {groups:[[2,[0,1.5,2,4,4.5,5]]],hammer:'Stretch the first gap. Catch the short reply, then finish with three even taps.'},
 {groups:[[2.5,[0,.5,1]],[5.5,[0,.5,1]]],hammer:'Three taps, then a rest. Listen for the next group before starting again.'},
 {groups:[[3,[0,.25,.5,.75]],[6,[0,.25,.5,.75]]],hammer:'Alternate fingers for four quick taps. Lift both fingers for the rest.'}
];
const learningOrder=[0,1,2,6,3,4,5,8,7,9];
export function rhythmKinds(mode,track){
 const kinds=new Set(track?track.phrases.map(p=>p.kind):mode==='fixed'?boarding.map(p=>p[1]):
  mode==='hell'?replies:woods.map((_,i)=>i));
 return learningOrder.filter(i=>kinds.has(i));
}
export function hammerLessons(mode,track){
 const lessons=rhythmKinds(mode,track).map(k=>({wood:k,title:materials[k].beat,...practice[k]}));
 if(mode==='hell')lessons.splice(1,0,{title:'Echo',wood:1,groups:[[4,[0,1,1.5,2]]],
  hammer:'Listen to the four bells first. Echo their spacing on the nails.'});
 if(mode==='stage4x')lessons.push({title:'Fast rolls',wood:9,groups:[[3,[0,.125,.25,.375,.5,.625,.75,.875]]],
  hammer:'Eight quick taps. Use F then J, or alternate two fingers.'});
 return lessons;
}

// Leave a seam between neighboring rhythms even when the notes
// straddle the boundary by only 100 ms. Never cover a neighboring nail.
export function planksFor(notes){
 const strips=[];
 let last=null;
 for(const n of notes){
  const prev=strips.at(-1);
  if(!prev||n.wood!==prev.wood||n.t-last>1.08){
   let from=n.t-.32;
   if(prev&&prev.to>=from-.02){
    const mid=(last+n.t)/2;
    prev.to=mid-.008;from=mid+.008;
   }
   strips.push({from,to:n.t+.32,wood:n.wood});
  }else prev.to=n.t+.32;
  last=n.t;
 }
 return strips;
}
