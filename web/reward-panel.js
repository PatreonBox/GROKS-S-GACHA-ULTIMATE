// Both celebrations reuse the two small decorations from the supplied game sheet.
export const rewardParticles='<div class="reward-particles" aria-hidden="true">'+
 Array.from({length:24},(_,i)=>{
  const x=(i*37+3)%100,delay=(i*83)%620,duration=800+(i*127)%730;
  return '<i style="--x:'+x+'%;--drift:'+((i*19)%61-30)+'px;--size:'+(5+(i*3)%9)+
   'px;--spin:'+(50+(i*43)%210)+'deg;--wait:'+delay+'ms;--fall:'+duration+'ms"></i>';
 }).join('')+'</div>';
