export function arcadeBackdropVideo(src,lead=0){
 const video=document.createElement('video');
 video.muted=true;
 video.defaultMuted=true;
 video.playsInline=true;
 video.preload='auto';
 video.src=src;
 let playing=false,previous=-1,nextSync=0;
 return {
  video,
  update(time,running,reduced){
   if(reduced||!Number.isFinite(video.duration))return;
   const end=Math.max(0,video.duration-.06),target=Math.min(Math.max(0,time-lead),end);
   const restart=time+0.04<previous;
   const play=running&&time>=lead&&target<end;
   if(restart||!play&&playing||play&&!playing||playing&&time>=nextSync){
    if(!video.seeking&&(restart||Math.abs(video.currentTime-target)>.16))video.currentTime=target;
    nextSync=time+.35;
   }
   previous=time;
   if(play===playing)return;
   playing=play;
   if(play)video.play().catch(()=>{playing=false;});
   else video.pause();
  },
  close(){video.pause();video.removeAttribute('src');video.load();}
 };
}
