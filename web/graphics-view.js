const messages={
 loading:'Loading 3D graphics.',
 software:'',
 recovering:'Restoring 3D graphics…',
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
  const {offsetLeft,offsetTop,clientWidth,clientHeight}=surface;
  if(canvas.style.width!==clientWidth+'px'||canvas.style.height!==clientHeight+'px'||
   canvas.style.left!==offsetLeft+'px'||canvas.style.top!==offsetTop+'px'){
   Object.assign(canvas.style,{left:offsetLeft+'px',top:offsetTop+'px',width:clientWidth+'px',height:clientHeight+'px'});
  }
  if(surface.style.opacity!=='0')surface.style.opacity='0';
 },hide(){
  canvas.remove();
  surface.style.opacity=opacity;
 }};
}
