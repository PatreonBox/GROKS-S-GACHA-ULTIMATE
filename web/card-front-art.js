const palettes=new Map();
const cacheSize=600;
const bins=24;
const printSeed=id=>Math.imul(id,0x9e3779b1)>>>0;
let reader;

function fallback(id,title){
 const seed=printSeed(id||title.length);
 const hue=seed%360;
 return {
  primary:'hsl('+hue+' 49% 30%)',
  secondary:'hsl('+((hue+37+seed%86)%360)+' 47% 29%)',
  angle:(131+seed%39)+'deg'
 };
}

export function cardFrontInk(id,title){
 const {primary,secondary,angle}=palettes.get(id)??fallback(id,title);
 return '<span class="card-front-ink" aria-hidden="true" style="--level-ink:'+primary+
  ';--level-accent:'+secondary+';--level-print-angle:'+angle+'"></span>';
}

function extractColors(image,id){
 const width=24,height=16;
 if(!reader){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;reader=canvas.getContext('2d',{willReadFrequently:true});
 }
 if(!reader)return null;
 reader.clearRect(0,0,width,height);
 reader.drawImage(image,0,0,width,height);
 const pixels=reader.getImageData(0,0,width,height).data,votes=new Float32Array(bins);
 for(let i=0;i<pixels.length;i+=4){
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],max=Math.max(r,g,b),span=max-Math.min(r,g,b);
  // Ignore black backgrounds and grey highlights. Favor the level decoration's color.
  if(span<36||max<53||pixels[i+3]<160)continue;
  const hue=max===r?(g-b)/span:max===g?2+(b-r)/span:4+(r-g)/span;
  votes[Math.floor(((hue+6)%6)*bins/6)]+=span/255;
 }
 const strongest=excluded=>{
  let index=-1,weight=0;
  for(let i=0;i<bins;i++){
   const delta=Math.abs(i-excluded);
   if(excluded>=0&&Math.min(delta,bins-delta)<3)continue;
   const score=votes[i]+(votes[(i+bins-1)%bins]+votes[(i+1)%bins])*.45;
   if(score>weight){index=i;weight=score}
  }
  return {index,weight};
 };
 const first=strongest(-1);
 if(first.weight<1.1){
  const seed=printSeed(id),hue=seed%2?25+seed%27:186+seed%64;
  return {primary:'hsl('+hue+' 18% '+(26+seed%7)+'%)',secondary:'hsl('+(hue+17)+' 13% '+(29+seed%7)+'%)'};
 }
 const second=strongest(first.index),hue=(first.index+.5)*360/bins;
 const accent=second.weight>=first.weight*.30?(second.index+.5)*360/bins:(hue+35)%360;
 return {primary:'hsl('+hue+' 64% 32%)',secondary:'hsl('+accent+' 57% 33%)'};
}

export function paintCardFront(image){
 const ink=image.closest('.collectible-card')?.querySelector('.card-front-ink');
 if(!ink)return;
 const source=new URL(image.currentSrc||image.src,document.baseURI),id=Number(image.dataset.id);
 ink.style.setProperty('--level-watermark','url('+JSON.stringify(source.href)+')');
 let colors=palettes.get(id);
 // Artwork already uses the same-origin thumbnail proxy when available.
 if(!colors&&source.origin===document.location.origin){
  try{
   const sampled=extractColors(image,id);
   if(sampled){
    colors={...fallback(id,''),...sampled};
    if(palettes.size===cacheSize)palettes.delete(palettes.keys().next().value);
    palettes.set(id,colors);
   }
  }catch{
   // Cross-origin redirects and unavailable canvas contexts keep the original ink.
   reader=null;
  }
 }
 if(colors){
  ink.style.setProperty('--level-ink',colors.primary);
  ink.style.setProperty('--level-accent',colors.secondary);
 }
}
