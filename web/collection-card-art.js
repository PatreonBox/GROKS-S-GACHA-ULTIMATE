const prints=new Map(),pending=new Map(),queue=[];
const cacheLimit=96;
let composer,painting=false;
let lastScroll=-Infinity;
const scrolling=()=>{lastScroll=performance.now()};

async function waitForScrollToSettle(){
 let delay=100+lastScroll-performance.now();
 while(delay>0){
  await new Promise(resolve=>setTimeout(resolve,delay));
  delay=100+lastScroll-performance.now();
 }
}

function isCurrent({image,ink,source}){
 return ink.isConnected&&(image.currentSrc||image.src)===source;
}

function showPrint(ink,print){
 ink.style.setProperty('--collection-print','url("'+print+'")');
 ink.setAttribute('data-print-ready','');
}

async function renderPrint(image,id){
 if(!composer){
  try{composer=new Worker(new URL('./collection-card-art-worker.js',import.meta.url),{type:'module'})}
  catch{composer=false;return null}
 }
 const resizeWidth=Math.min(480,image.naturalWidth);
 const resizeHeight=Math.max(1,Math.round(image.naturalHeight*resizeWidth/image.naturalWidth));
 const bitmap=await createImageBitmap(image,{resizeWidth,resizeHeight,resizeQuality:'high'});
 try{
  return await new Promise((resolve,reject)=>{
   composer.onmessage=event=>resolve(event.data);
   composer.onerror=event=>{
    event.preventDefault();
    composer.terminate();composer=false;
    reject(new Error('Card print worker failed'));
   };
   composer.postMessage({id,bitmap},[bitmap]);
  });
 }finally{bitmap.close()}
}

async function paintQueue(){
 painting=true;
 window.addEventListener('scroll',scrolling,{passive:true});
 while(queue.length){
  await waitForScrollToSettle();
  const {id,key,targets}=queue.shift(),target=targets.find(isCurrent);
  let print=null;
  if(target&&composer!==false){
   try{
    print=await renderPrint(target.image,id);
    if(print){
     const ready=new Image();ready.src=print;
     // Decode before replacing the placeholder so the card never flashes blank.
     await ready.decode();
    }
   }catch{print=null}
  }
  if(print){
   await waitForScrollToSettle();
   prints.set(key,print);
   if(prints.size>cacheLimit)prints.delete(prints.keys().next().value);
   for(const item of targets)if(isCurrent(item))showPrint(item.ink,print);
  }
  pending.delete(key);
 }
 window.removeEventListener('scroll',scrolling);
 painting=false;
}

export function prepareCollectionPrint(image,ink,source,id){
 if(composer===false||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||typeof createImageBitmap==='undefined')return;
 const key=id+'\n'+source,print=prints.get(key);
 if(print){
  prints.delete(key);prints.set(key,print);
  showPrint(ink,print);
  return;
 }
 const target={image,ink,source},waiting=pending.get(key);
 if(waiting){
  waiting.targets.push(target);
  return;
 }
 const job={id,key,targets:[target]};
 pending.set(key,job);queue.push(job);
 if(!painting)void paintQueue();
}
