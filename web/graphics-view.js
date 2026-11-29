const messages={
 loading:'Loading 3D graphics.',
 software:'Graphics acceleration is unavailable. Using compatibility mode.',
 recovering:'Graphics were interrupted. Using compatibility mode.',
 unavailable:'Graphics are temporarily unavailable.'
};

export function updateGraphicsNotice(element,state){
 const notice=messages[state]||'';
 if(element.textContent!==notice)element.textContent=notice;
 element.hidden=!notice;
}

export function graphicsLayer(surface){
 const canvas=surface.ownerDocument.createElement('canvas');
 const opacity=surface.style.opacity;
 canvas.className=surface.className;
 canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',margin:'0',right:'auto',bottom:'auto'});
 return {canvas,show(){
  if(canvas.parentElement!==surface.parentElement)surface.before(canvas);
  Object.assign(canvas.style,{
   left:surface.offsetLeft+'px',top:surface.offsetTop+'px',
   width:surface.clientWidth+'px',height:surface.clientHeight+'px'
  });
  surface.style.opacity='0';
 },hide(){
  canvas.remove();
  surface.style.opacity=opacity;
 }};
}
