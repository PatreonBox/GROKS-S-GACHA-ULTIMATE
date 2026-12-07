// Sample the displayed level art once per level. The print also carries the real
// image as a soft wash, including when a remote fallback can't be read by canvas.
const palettes=new Map();
const bins=36;
let reader;

export function cardFrontInk(id){
 const colors=palettes.get(id);
 const angle=130+((Math.imul(id,2654435761)>>>0)%42);
 return '<span class="card-front-ink" aria-hidden="true" style="--level-print-angle:'+angle+'deg'+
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
 const pixels=reader.getImageData(0,0,width,height).data;
 const histogram=Array.from({length:bins},()=>({weight:0,r:0,g:0,b:0}));
 let luminance=0,count=0;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<160)continue;
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],hi=Math.max(r,g,b),chroma=hi-Math.min(r,g,b);
  luminance+=.21*r+.72*g+.07*b;count++;
  if(chroma<22||hi<43)continue;
  const h=hi===r?(g-b)/chroma:hi===g?2+(b-r)/chroma:4+(r-g)/chroma;
  const bin=histogram[Math.floor(((h+6)%6)*bins/6)];
  const weight=(chroma/255)**1.25;
  bin.weight+=weight;bin.r+=weight*r;bin.g+=weight*g;bin.b+=weight*b;
 }
 if(!count)return null;
 const peaks=histogram.map((bin,i)=>{
  const prev=histogram[(i+bins-1)%bins],next=histogram[(i+1)%bins];
  const sum=key=>bin[key]+.55*(prev[key]+next[key]);
  const weight=sum('weight');
  return {i,weight,rgb:['r','g','b'].map(key=>sum(key)/(weight||1))};
 }).sort((a,b)=>b.weight-a.weight);
 const main=peaks[0];
 if(main.weight<count*.009){
  const grey=Math.round(19+luminance/count*.43);
  return ['rgb('+[grey,grey,grey].join(' ')+')','rgb('+[grey+24,grey+24,grey+24].join(' ')+')'];
 }
 const accent=peaks.find(p=>Math.min(Math.abs(p.i-main.i),bins-Math.abs(p.i-main.i))>=4&&p.weight>=main.weight*.18);
 const ink=(rgb,minPeak,gain)=>{
  const exposure=Math.max(gain,minPeak/Math.max(...rgb));
  return 'rgb('+rgb.map(value=>Math.round(Math.min(255,value*exposure))).join(' ')+')';
 };
 return [ink(main.rgb,137,.96),ink(accent?.rgb||main.rgb,166,accent ? .92 : 1.17)];
}

export function paintCardFront(image){
 const ink=image.closest('.collectible-card')?.querySelector('.card-front-ink');
 if(!ink||!image.naturalWidth)return;
 const source=new URL(image.currentSrc||image.src,document.baseURI),id=Number(image.dataset.id);
 ink.style.setProperty('--level-watermark','url('+JSON.stringify(source.href)+')');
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
