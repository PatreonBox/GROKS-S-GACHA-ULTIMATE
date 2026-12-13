import {makeDrill,stepDrill,drillStep,pressForge,releaseForge,steerDrill,directDrillLane,shiftDrillLane} from './drill-physics.js';
import {makeCourse,createEndlessCourse,newAttempt,pressRunner,advanceRunner,remixStep} from './remix-physics.js';
import {newTidalWave,stepTidalWave,tidalInput,tidalLengthFor,tidalStep,tidalVideoVersion} from './tidal-video-rules.js';

const maxUnverifiedEndlessSeconds=300;

export function seededRandom(seed) {
 let state=seed>>>0;
 const next=() => ((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 next.state=()=>state;
 return next;
}
export function drillInput(run,kind,value) {
 if (kind==='reset') {run.held=false;run.pressed=false;run.charge=0;return;}
 if (run.kind==='spike'&&kind==='press') pressForge(run);
 else if (run.kind==='spike'&&kind==='release') releaseForge(run);
 else if (run.kind==='saw'&&kind==='aim'&&Number.isFinite(value)&&Math.abs(value)<=100000) steerDrill(run,value);
 else if (run.kind==='endurance'&&kind==='lane'&&[0,1,2].includes(value)) directDrillLane(run,value);
 else if (run.kind==='endurance'&&kind==='shift'&&[-1,1].includes(value)) shiftDrillLane(run,value);
 else throw Error('Invalid training controls.');
}
export function runnerInput(run,kind,value) {
 if (kind==='press') pressRunner(run);
 else if (kind==='held'&&typeof value==='boolean') run.held=value;
 else if (kind==='wave'&&Array.isArray(run.waveTurns)&&Array.isArray(value)&&value.length===2&&
   Number.isFinite(value[0])&&value[0]>=(run.waveTurns.at(-1)?.[0]??0)&&value[0]<=1&&typeof value[1]==='boolean'){
  run.waveTurns.push(value);
 }
 else if (kind==='reset') {run.held=false;run.queued=0;if(run.waveTurns)run.waveTurns.length=0;}
 else throw Error('Invalid arcade controls.');
}
function replay(proof,{duration,step,maxSeconds,offset=0,apply,advance}) {
 const {ticks,trace}=proof||{};
 if (!Number.isSafeInteger(ticks)||ticks<offset||ticks-offset>Math.floor(maxSeconds/step)||
    ticks*step*1000>duration+500||!Array.isArray(trace)||trace.length>18000)throw Error('This run could not be verified.');
 let prior=-1;
 for (const event of trace) {
  if (!Array.isArray(event)||event.length!==3||!Number.isInteger(event[0])||event[0]<offset||event[0]<prior||event[0]>ticks)
   throw Error('Invalid replay controls.');
  prior=event[0];
 }
 let next=0,status;
 for (let tick=offset;tick<ticks;tick++) {
  while (trace[next]?.[0]===tick) {
   const [,kind,value]=trace[next++];
   apply(kind,value);
  }
  status=advance();
  if (status) {
   if (tick+1!==ticks) throw Error('The replay continues past the end of the run.');
   break;
  }
 }
 return status;
}
export function replayDrill(session,proof,now) {
 const saved=session.checkpoint;
 const offset=saved?.ticks||0;
 if((proof?.from??0)!==offset)throw Error('Your training checkpoint changed.');
 const random=seededRandom(saved?.seed??session.seed);
 const version=session.version??1;
 const run=saved?{...saved.run,random,version}:makeDrill(session.kind,random,version,session.boostStart,session.shield);
 let axis=saved?.axis||0;
 replay(proof,{
  duration:now-session.start,step:drillStep,maxSeconds:180,offset,
  apply(kind,value){
   if(kind==='axis'&&session.kind==='saw'&&[-1,0,1].includes(value)){axis=value;return;}
   drillInput(run,kind,value);
  },
  advance(){
   if(run.failed)throw Error('The training run has already ended.');
   stepDrill(run,drillStep,axis);
   return run.failed?'crash':null;
  }
 });
 const {random:next,event,...state}=run;
 return {run:state,axis,ticks:proof.ticks,seed:next.state()};
}
export function replayRemix(remix,session,proof,now,{finale=false}={}) {
 const version=session.version??1;
 const course=makeCourse(remix,{legacy:version<2,version}),runner=newAttempt(course),step=remixStep(remix,version);
 const result=replay(proof,{
  duration:now-session.start,step,maxSeconds:180,
  apply:(kind,value)=>runnerInput(runner,kind,value),
  advance(){const status=advanceRunner(runner,course,remix,step);return status==='running'?null:status;}
 });
 if (!result) throw Error('Finish the attempt before saving it.');
 if(finale){
  if(result!=='clear')throw Error('Reach the key chamber first.');
  return true;
 }
 if (result==='clear'&&(remix.mark!=='KEY'||session.keyVersion===3||proof.key===session.key&&session.keyVersion!==2)) return 100;
 return Math.min(remix.finish?remix.finish-1:99,Math.floor((remix.finish||100)*runner.x/course.end));
}

export function replayTidalVideo(session,proof,now){
 if(![2,4,5,6,7,8,9,tidalVideoVersion].includes(session.video))throw Error('This recording attempt has expired. Start a new Tidal Wave attempt.');
 const length=tidalLengthFor(session.video);
 const run=newTidalWave(session.video);
 const result=replay(proof,{
  duration:now-session.start,step:tidalStep,maxSeconds:length+tidalStep,
  apply:(kind,value)=>tidalInput(run,kind,value),
  advance:()=>stepTidalWave(run)
 });
 if(!result)throw Error('Finish the attempt before saving it.');
 return result==='clear'?100:Math.min(99,Math.floor(run.tick*tidalStep/length*100));
}

export function replayEndlessRemix(remix,session,proof,now){
 const ticks=proof?.ticks,previous=session.checkedTicks||0,from=proof?.from??0;
 if(!Number.isSafeInteger(ticks)||ticks<previous)throw Error('This attempt has already reached a later checkpoint.');
 if(!Number.isSafeInteger(from)||from<0||from>previous)throw Error('The last Endless checkpoint has not been verified.');
 if(ticks===previous)return {ticks,status:session.checkedStatus,pickedKeys:session.checkedState?.pickedKeys??0};
 if(session.checkedStatus)throw Error('This attempt has already ended.');
 if(!Array.isArray(proof.trace)||proof.trace.length>18000)throw Error('This run could not be verified.');
 const version=session.version??2,step=remixStep(remix,version);
 const course=createEndlessCourse(remix,session.seed,version),saved=session.checkedState;
 const runner=saved?{...saved,waveTurns:course.mode==='wave'?[]:undefined,orbs:new Set(saved.orbs),trace:[]}:newAttempt(course);
 // Previously verified controls cannot change the server checkpoint on a later request.
 const trace=previous?proof.trace.filter(event=>!(Array.isArray(event)&&Number.isInteger(event[0])&&event[0]>=0&&event[0]<previous)):proof.trace;
 const status=replay({ticks,trace},{
  duration:now-session.start,step,maxSeconds:maxUnverifiedEndlessSeconds,offset:previous,
  apply:(kind,value)=>runnerInput(runner,kind,value),
  advance(){const outcome=advanceRunner(runner,course,remix,step);return outcome==='running'?null:outcome;}
 });
 session.checkedStatus=status??null;
 session.checkedState={...runner,trace:undefined,orbs:[...runner.orbs]};
 return {ticks,status,pickedKeys:runner.pickedKeys??0};
}
