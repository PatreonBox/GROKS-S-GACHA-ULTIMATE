import {limboTrackSeconds} from './limbo-keys.js';

const clipStart=5.8;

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
 let rate=1;
 video.onloadedmetadata=()=>{
  if(!Number.isFinite(video.duration)||video.duration<=0)return;
  rate=video.duration/(limboTrackSeconds-clipStart);
  video.playbackRate=rate;
 };
 layer.append(video);
 viewport.classList.add('limbo-stage');
 viewport.prepend(layer);

 let showing=false,playing=false,nextSync=0;
 return {
  update(time,running){
   const position=time-clipStart,show=position>=-1e-7;
   if(show!==showing){
    showing=show;
    layer.toggleAttribute('data-clip',showing);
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
   if(!playing||position<nextSync||video.readyState<1||video.seeking||video.ended)return;
   nextSync=position+.35;
   const target=Math.max(0,Math.min(position*rate,video.duration));
   if(Math.abs(video.currentTime-target)>.22)video.currentTime=target;
  },
  close(){video.pause();video.removeAttribute('src');video.load();layer.remove();}
 };
}
