import {limboPattern,limboWatchAt,limboShuffleAt,limboShuffleMs} from './limbo-keys.js';
import {arcadeCutout,arcadeSprites} from './arcade-sprites.js';

const column=slot=>slot%2;
const row=slot=>Math.floor(slot/2);

export function openLimboFinale(viewport,seed,submit){
 const {starting:slots,swaps,answer}=limboPattern(seed);
 const scene=document.createElement('section');
 scene.className='limbo-finale';
 scene.hidden=true;
 scene.setAttribute('aria-label','LIMBO key challenge');
 scene.innerHTML='<p class="limbo-cue" aria-live="polite">Watch the green key</p>'+
  '<div class="limbo-key-grid" role="group" aria-label="Eight key slots" tabindex="-1"></div>';
 viewport.append(scene);
 const grid=scene.querySelector('.limbo-key-grid'),cue=scene.querySelector('.limbo-cue');
 const keys=[],buttons=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let step=0,started=limboShuffleAt*1000,phase='watch',timer;
 scene.dataset.phase=phase;

 function place(node,x,y){node.style.transform='translate('+x*100+'%,'+y*100+'%)';}
 function arrange(){
  slots.forEach((id,slot)=>{
   const key=keys[id];
   place(key,column(slot),row(slot));delete key.dataset.moving;
  });
 }
 for(let i=0;i<8;i++){
  const key=document.createElement('span'),button=document.createElement('button');
  key.className='limbo-key';
  key.innerHTML='<canvas width="1" height="1" aria-hidden="true"></canvas>';
  key.toggleAttribute('data-target-key',i===0);
  button.type='button';button.disabled=true;button.className='limbo-choice';
  button.setAttribute('aria-label','Key slot '+(i+1));button.textContent=i+1;
  place(button,column(i),row(i));
  button.onclick=()=>pick(i);
  grid.append(key,button);keys.push(key);buttons.push(button);
 }
 arrange();
 arcadeCutout(arcadeSprites.key).then(sprite=>{
  if(!sprite||!scene.isConnected)return;
  for(const key of keys){
   const canvas=key.firstElementChild;
   canvas.width=sprite.width;canvas.height=sprite.height;
   canvas.getContext('2d').drawImage(sprite,0,0);
  }
 });

 function setPhase(next,copy){
  if(phase===next)return;
  phase=next;scene.dataset.phase=next;cue.textContent=copy;
 }
 function update(seconds){
  if(phase==='choose'||phase==='answer'||seconds<limboWatchAt)return;
  scene.hidden=false;
  const now=seconds*1000;
  if(now<started)return;
  while(step<swaps.length&&now>=started+limboShuffleMs[step]){
   for(const [a,b] of swaps[step])[slots[a],slots[b]]=[slots[b],slots[a]];
   started+=limboShuffleMs[step++];
   arrange();
  }
  if(step===swaps.length){
   setPhase('flight','Finish the mini-wave');return;
  }
  setPhase('shuffle','Keep flying. Follow the key.');
  const progress=Math.min(1,(now-started)/limboShuffleMs[step]);
  const eased=progress**2*(3-2*progress),curve=.12*Math.sin(Math.PI*progress);
  swaps[step].forEach(([a,b],pair)=>{
   for(const [from,to] of [[a,b],[b,a]]){
    const key=keys[slots[from]];
    key.dataset.moving=pair+1;
    if(reduced)continue;
    const x=column(from),y=row(from),dx=column(to)-x,dy=row(to)-y;
    const height=Math.max(0,Math.min(3,y+dy*eased-Math.sign(dx)*curve));
    place(key,x+dx*eased+Math.sign(dy)*curve,height);
   }
  });
 }
 function choose(){
  update(Infinity);
  setPhase('choose','Choose the final slot');
  for(const button of buttons)button.disabled=false;
  grid.focus({preventScroll:true});
 }
 function pick(slot){
  if(phase!=='choose')return;
  const won=slot===answer;
  setPhase('answer',won?'Correct key':'The green key landed in slot '+(answer+1));
  for(const button of buttons)button.disabled=true;
  buttons[slot].dataset.picked='';
  buttons[answer].dataset.answer='';
  timer=setTimeout(()=>submit(slot,won),650);
 }
 scene.addEventListener('keydown',event=>{
  if(phase==='choose'&&/^[1-8]$/.test(event.key)){event.preventDefault();pick(Number(event.key)-1);}
 });
 return {update,choose,close(){clearTimeout(timer);scene.remove();}};
}
