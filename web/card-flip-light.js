export const touchCardSurfaces=()=>matchMedia('(pointer: coarse)').matches;

// Some touch compositors flatten nested 3D stock before it is painted. Turn
// the two printed faces independently so the stock never covers their art.
export function flipTouchCard(back,front){
 const timing={duration:440,easing:'cubic-bezier(.3,.62,.29,1)'};
 const base={transform:'scaleX(1)',opacity:1,visibility:'visible'};
 const edge={transform:'translateY(-4px) scaleX(.045)',opacity:1,visibility:'visible'};
 const hidden={...edge,opacity:0};
 const out=back.animate([base,{...edge,offset:.48},{...hidden,offset:.5},hidden],timing);
 const turn=front.animate([hidden,{...hidden,offset:.49},{...edge,offset:.51},base],timing);
 turn.finished.then(()=>out.cancel(),()=>out.cancel());
 return turn;
}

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
