const bins=36;
export const cardPrintAngle=id=>130+((Math.imul(id,2654435761)>>>0)%42);
export const printRgb=channels=>'rgb('+channels.join(' ')+')';

export function readCardPalette(pixels){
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
  return [Array(3).fill(grey),Array(3).fill(grey+24)];
 }
 const accent=peaks.find(p=>Math.min(Math.abs(p.i-main.i),bins-Math.abs(p.i-main.i))>=4&&p.weight>=main.weight*.18);
 const ink=(rgb,minPeak,gain)=>{
  const exposure=Math.max(gain,minPeak/Math.max(...rgb));
  return rgb.map(value=>Math.round(Math.min(255,value*exposure)));
 };
 return [ink(main.rgb,137,.96),ink(accent?.rgb||main.rgb,166,accent ? .92 : 1.17)];
}
