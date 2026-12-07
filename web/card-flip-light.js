// A short, local cue on the unopened card. The caller owns the flip and can
// cancel this animation with the rest of its hand when the opening closes.
export function chargeCardBack(slot,tier,reduced){
 if(!tier?.buildup||reduced||!slot?.animate)return null;
 const light=document.createElement('span');
 light.className='card-flip-light';light.ariaHidden='true';
 light.dataset.cue=tier.effect;
 light.style.setProperty('--flip-ink',tier.ink);
 light.style.setProperty('--flip-time',tier.ms+'ms');
 const count=tier.effect==='prism'?11:6;
 for(let i=0;i<count;i++){
  const mote=document.createElement('i');
  mote.style.setProperty('--ray',Math.round(i*360/count)+'deg');
  mote.style.setProperty('--radius',(24+i%3*8)+'%');
  light.append(mote);
 }
 slot.append(light);
 const animation=light.animate([{opacity:0},{offset:.34,opacity:.76},{offset:.85,opacity:1},{opacity:.2}],{duration:tier.ms,easing:'ease-in-out'});
 animation.finished.then(()=>light.remove(),()=>light.remove());
 return animation;
}
