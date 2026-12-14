const arrowArt='/assets/ui/nav-arrow.webp';

function visibleRect(target,host){
 const bounds=target.getBoundingClientRect();
 let left=Math.max(3,bounds.left),top=Math.max(3,bounds.top);
 let right=Math.min(innerWidth-3,bounds.right),bottom=Math.min(innerHeight-3,bounds.bottom);
 for(let parent=target.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
  const {overflowX,overflowY}=getComputedStyle(parent);
  const clipX=overflowX!=='visible',clipY=overflowY!=='visible';
  if(clipX||clipY){
   const clip=parent.getBoundingClientRect();
   if(clipX){left=Math.max(left,clip.left);right=Math.min(right,clip.right);}
   if(clipY){top=Math.max(top,clip.top);bottom=Math.min(bottom,clip.bottom);}
  }
  if(parent===host)break;
 }
 return {left,top,right,bottom,width:right-left,height:bottom-top};
}

export function createTutorialPointer(){
 const layer=document.createElement('div');layer.className='tutorial-pointer';layer.hidden=true;
 layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<i class="tutorial-spotlight"></i><img src="'+arrowArt+'" alt="" width="42" height="42">';
 const frame=layer.firstElementChild,arrow=layer.lastElementChild;
 let target;
 function update(next,host=document.body,{scroll=false,arrowVisible=true}={}){
  if(next!==target){
   target?.removeAttribute('data-tutorial-highlight');target=next;
   if(target)target.setAttribute('data-tutorial-highlight','');
  }
  if(!target?.isConnected){layer.hidden=true;return;}
  if(layer.parentElement!==host)host.append(layer);
  let box=visibleRect(target,host);
  const rect=target.getBoundingClientRect();
  if(scroll&&(box.width<Math.min(rect.width*.8,50)||box.height<Math.min(rect.height*.8,38))){
   target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});box=visibleRect(target,host);
  }
  layer.hidden=box.width<6||box.height<6;
  if(layer.hidden)return;
  const {left,top,right,bottom,width,height}=box,x=left+width/2,y=top+height/2;
  Object.assign(frame.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  arrow.hidden=!arrowVisible;
  if(!arrowVisible)return;
  const choices=[
   {space:innerWidth-right,x:right+30,y,angle:0},
   {space:left,x:left-30,y,angle:180},
   {space:top,x,y:top-29,angle:-90},
   {space:innerHeight-bottom,x,y:bottom+29,angle:90}
  ];
  // Keep the arrow off neighboring choices such as Open 1 and Open 10.
  const clear=({x,y,space})=>space>=55&&!document.elementFromPoint(x,y)?.closest('button,a,input,select,[role="button"]');
  const point=choices.find(clear)||choices.find(({space})=>space>=55)||choices.reduce((best,choice)=>choice.space>best.space?choice:best);
  arrow.style.left=Math.max(18,Math.min(innerWidth-18,point.x))+'px';
  arrow.style.top=Math.max(18,Math.min(innerHeight-18,point.y))+'px';
  arrow.style.setProperty('--pointer-angle',point.angle+'deg');
 }
 return {update,hide:()=>update(null),owns:element=>layer.contains(element)};
}
