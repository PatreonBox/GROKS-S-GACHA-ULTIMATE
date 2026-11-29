import {limboShuffleAt} from './limbo-keys.js';

export function mountLimboBackdrop(viewport){
 const layer=document.createElement('div');
 layer.className='limbo-backdrop';
 layer.setAttribute('aria-hidden','true');
 const video=document.createElement('video');
 video.muted=true;
 video.defaultMuted=true;
 video.playsInline=true;
 video.preload='auto';
 video.src='/arcade-video/limbo-shuffle.mp4';
 layer.append(video);
 viewport.classList.add('limbo-stage');
 viewport.prepend(layer);

 let showing=false,playing=false,nextSync=0;
 return {
  update(time,running){
   const position=time-limboShuffleAt,show=position>=-1e-7;
   if(show!==showing){
    showing=show;
    layer.toggleAttribute('data-shuffle',showing);
    nextSync=0;
   }
   const move=showing&&running;
   if(move!==playing){
    playing=move;
    if(playing)video.play().catch(()=>{});
    else video.pause();
   }
   if(!showing){
    if(video.currentTime>0)video.currentTime=0;
    return;
   }
   if(!playing||position<nextSync||video.readyState<1||video.seeking)return;
   nextSync=position+.35;
   if(Math.abs(video.currentTime-position)>.22)video.currentTime=Math.max(0,Math.min(position,video.duration));
  },
  close(){video.pause();video.removeAttribute('src');video.load();layer.remove();}
 };
}
