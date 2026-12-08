import {cardPrintAngle,printRgb,readCardPalette} from './card-palette.js';
import {prepareCollectionPrint} from './collection-card-art.js';

const palettes=new Map();
let reader;

export function cardFrontInk(id,collection=false){
 const colors=palettes.get(id);
 return '<span class="card-front-ink"'+(collection?' data-collection-ink':'')+' aria-hidden="true" style="--level-print-angle:'+cardPrintAngle(id)+'deg'+
  (colors?';--level-ink:'+colors[0]+';--level-accent:'+colors[1]:'')+'"></span>';
}

function sample(image){
 if(!reader){
  const canvas=document.createElement('canvas');
  canvas.width=40;canvas.height=28;reader=canvas.getContext('2d',{willReadFrequently:true});
 }
 if(!reader)return null;
 const {width,height}=reader.canvas;
 reader.clearRect(0,0,width,height);reader.drawImage(image,0,0,width,height);
 return readCardPalette(reader.getImageData(0,0,width,height).data)?.map(printRgb);
}

export function paintCardFront(image){
 const ink=image.closest('.collectible-card')?.querySelector('.card-front-ink');
 if(!ink||!image.naturalWidth)return;
 const source=new URL(image.currentSrc||image.src,document.baseURI),id=Number(image.dataset.id);
 ink.style.setProperty('--level-watermark','url('+JSON.stringify(source.href)+')');
 if(ink.hasAttribute('data-collection-ink')){
  if(source.origin===location.origin||image.crossOrigin==='anonymous')prepareCollectionPrint(image,ink,source.href,id);
  return;
 }
 let colors=palettes.get(id);
 if(!colors&&(source.origin===location.origin||image.crossOrigin==='anonymous')){
  try{
   colors=sample(image);
   if(colors){
    if(palettes.size>=1600)palettes.delete(palettes.keys().next().value);
    palettes.set(id,colors);
   }
  }catch{reader=null}
 }
 if(colors){
  ink.style.setProperty('--level-ink',colors[0]);
  ink.style.setProperty('--level-accent',colors[1]);
 }
}
