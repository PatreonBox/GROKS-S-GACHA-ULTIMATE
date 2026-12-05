import {setGdText} from './gd-text.js';
import {compactStat} from './display-numbers.js';
import {playerProgress,playerXpAtLevel} from './player-progression.js';

const format=new Intl.NumberFormat('en-US');
let inline,toast,sound,target,motion,firstLevel,revision=-1,received=0;
let noticeTimer=0,toastTimer=0;
const fadeMs=360;

export function playerXpTimeline(from,to){
 const gain=to.total-from.total;
 const duration=Math.min(2550,800+205*Math.log2(1+gain/12));
 const crossed=to.level-from.level;
 const levels=crossed>4?[from.level,from.level+1,to.level-2,to.level-1]:
  Array.from({length:crossed},(_,i)=>from.level+i);
 if(!crossed||to.xp>0)levels.push(to.level);
 const parts=levels.map(level=>{
  const start=level===from.level?from:playerProgress(playerXpAtLevel(level));
  const end=level===to.level?to:{...start,xp:start.goal,ratio:1,total:start.total+start.goal-start.xp};
  const weight=Math.sqrt(Math.max(.10,end.ratio-start.ratio));
  const hold=level===to.level?0:level===from.level?200:150;
  return {start,end,weight,hold};
 });
 const weight=parts.reduce((sum,part)=>sum+part.weight,0);
 let elapsed=0;
 const segments=parts.map(part=>{
  const fill=duration*part.weight/weight;
  const segment={start:part.start,end:part.end,at:elapsed,fill};
  elapsed+=fill+part.hold;
  return {...segment,until:elapsed,hold:part.hold};
 });
 return {segments,duration:elapsed,goal:to};
}

export function playerXpFrame(timeline,elapsed,animate=true){
 const step=timeline.segments.find(segment=>elapsed<segment.until);
 if(!step)return timeline.goal;
 const t=Math.min(1,Math.max(0,(elapsed-step.at)/step.fill));
 if(t===1)return step.end;
 if(!animate)return step.start;
 const xp=step.start.xp+(step.end.xp-step.start.xp)*t*t*(3-2*t);
 return {...step.start,xp:Math.floor(xp),ratio:xp/step.start.goal,total:step.start.total+Math.floor(xp)-step.start.xp};
}

function readBar(bar){
 const find=selector=>bar.querySelector(selector);
 return {bar,track:find('.xp-track'),level:find('[data-xp-level]'),count:find('[data-xp-percent]'),gain:find('.xp-gain')};
}
function ensureToast(){
 if(toast)return toast;
 const frame=document.createElement('div');
 frame.className='player-level xp-notice';
 frame.setAttribute('aria-hidden','true');
 if(typeof frame.showPopover==='function')frame.setAttribute('popover','manual');
 frame.hidden=true;
 frame.innerHTML='<img class="player-xp-mark" src="/assets/ui/player-xp.webp" alt=""><b data-xp-level></b><div class="xp-track"><i></i></div><strong data-xp-percent></strong><span class="xp-gain" hidden></span>';
 document.body.append(frame);
 toast=readBar(frame);
 return toast;
}
function draw(view,value){
 const {level,xp,goal,ratio}=value;
 const count=Math.floor(ratio*100)+'%';
 setGdText(view.count,count);
 view.track.style.setProperty('--xp-fill',ratio*100+'%');
 view.track.toggleAttribute('data-xp-full',ratio===1);
 if(view.last?.level!==level)setGdText(view.level,'Level '+level);
 if(view===inline&&(view.last?.xp!==xp||view.last?.level!==level)){
  const label=format.format(xp)+' / '+format.format(goal)+' XP to Level '+(level+1);
  view.track.setAttribute('aria-valuemax',goal);
  view.track.setAttribute('aria-valuenow',xp);
  view.track.setAttribute('aria-valuetext',label);
  view.track.title=label;
 }
 view.last=value;
}
const popoverOpen=frame=>frame.hasAttribute('popover')&&frame.matches(':popover-open');
function hideToast(){
 clearTimeout(toastTimer);
 if(!toast)return;
 if(popoverOpen(toast.bar))toast.bar.hidePopover();
 toast.bar.hidden=true;
 toast.bar.removeAttribute('data-xp-leaving');
}
function fadeToast(){
 if(!toast||toast.bar.hidden||toast.bar.hasAttribute('data-xp-leaving'))return;
 toast.bar.setAttribute('data-xp-leaving','');
 toastTimer=setTimeout(hideToast,fadeMs);
}
function dismiss(){
 clearTimeout(noticeTimer);
 received=0;
 if(inline){
  inline.gain.hidden=true;
  inline.gain.removeAttribute('data-xp-leaving');
 }
 hideToast();
}
function holdThenFade(hold){
 clearTimeout(noticeTimer);
 if(!received&&(!toast||toast.bar.hidden))return;
 noticeTimer=setTimeout(()=>{
  inline.gain.setAttribute('data-xp-leaving','');
  fadeToast();
  noticeTimer=setTimeout(dismiss,fadeMs);
 },hold);
}
function showGain(view){
 const label='+'+compactStat(received)+' XP';
 if(view.gain.textContent!==label)view.gain.textContent=label;
 view.gain.removeAttribute('data-xp-leaving');
 view.gain.hidden=false;
}
function showDetachedBar(value){
 if(document.getElementById('levelUp')?.open||document.querySelector('[data-fusion-pending]')){hideToast();return}
 const bounds=inline.bar.getBoundingClientRect();
 if(!bounds.height||bounds.top<0||bounds.bottom>innerHeight||document.querySelector('dialog[open]')){
  const notice=ensureToast();
  clearTimeout(toastTimer);
  notice.bar.removeAttribute('data-xp-leaving');
  notice.bar.hidden=false;
  if(notice.bar.hasAttribute('popover')&&!popoverOpen(notice.bar))notice.bar.showPopover();
  if(received)showGain(notice);else notice.gain.hidden=true;
  draw(notice,value);
 }else fadeToast();
}
function cancelMotion(){
 if(!motion)return;
 cancelAnimationFrame(motion.frame);
 motion.stopSound?.();
 motion=null;
}
function finish(){
 const from=firstLevel;
 firstLevel=undefined;
 draw(inline,target);
 if(toast&&!toast.bar.hidden)draw(toast,target);
 if(document.hidden)dismiss();
 else if(!document.documentElement.hasAttribute('data-level-charging'))holdThenFade(1250);
 if(from<target.level)document.dispatchEvent(new CustomEvent('gdlb-level-up',{detail:{from,to:target.level}}));
}
function animateGain(from,to){
 const timeline=playerXpTimeline(from,to);
 const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let start=performance.now(),crossed=0,fullAt;
 const step={frame:0,stopSound:null};
 motion=step;
 step.stopSound=sound?.playXpGain(to.total-from.total,timeline.duration,()=>motion===step);
 function tick(now){
  if(motion!==step)return;
  let elapsed=now-start,full;
  const segment=timeline.segments[crossed];
  if(segment?.hold&&elapsed>=segment.at+segment.fill){
   // Count the hold from the first rendered full frame, even after a long frame.
   fullAt??=now;
   if(now-fullAt<segment.hold)full=segment.end;
   else{
    elapsed=segment.until;
    start=now-elapsed;
    crossed++;
    fullAt=undefined;
   }
  }
  const value=full||playerXpFrame(timeline,elapsed,animate);
  showDetachedBar(value);
  draw(inline,value);
  if(full||elapsed<timeline.duration){step.frame=requestAnimationFrame(tick);return;}
  motion=null;
  if(target.total>to.total)animateGain(to,target);
  else finish();
 }
 step.frame=requestAnimationFrame(tick);
}

export const playerXpIsAnimating=()=>Boolean(motion);
export const currentPlayerProgress=()=>target;
export function setPlayerXpCharging(charging){
 document.documentElement.toggleAttribute('data-level-charging',charging);
 if(charging){
  clearTimeout(noticeTimer);
  hideToast();
 }else if(!motion)holdThenFade(220);
}
export function setupPlayerProgress(audio){
 sound=audio;
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(motion){cancelMotion();finish()}else dismiss();
 });
}

export function renderPlayerProgress(wallet,saveRevision=0){
 if(!wallet){
  cancelMotion();
  target=null;firstLevel=undefined;revision=-1;
  dismiss();
  return;
 }
 if(saveRevision<revision)return;
 revision=saveRevision;
 inline??=readBar(document.getElementById('playerProgress'));
 const next=playerProgress(wallet.playerXp),previous=target;
 if(next.total===previous?.total)return;
 target=next;
 clearTimeout(noticeTimer);
 if(!previous||next.total<previous.total){
  cancelMotion();firstLevel=undefined;dismiss();draw(inline,next);return;
 }
 firstLevel??=previous.level;
 if(document.hidden){cancelMotion();finish();return;}
 received+=next.total-previous.total;
 showGain(inline);
 if(!motion)animateGain(previous,next);
}
