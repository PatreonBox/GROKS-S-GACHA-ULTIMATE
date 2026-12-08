// Coordinates refer to the original texture atlas and the matching fallback poster.
const palettes=new Map([
 ['ancient',{
  ink:[145,75,45],midpoint:56,red:true,
  atlas:{size:[1280,1280],panel:[575,409,1280,1270],diamond:[862,879,153,151]},
  poster:{size:[357,580],panel:[0,39,357,542],diamond:[178,248,94,94]}
 }],
 // The Godly wrapper carries the Exotic print on its reverse.
 ['godly',{
  ink:[25,101,151],midpoint:123,red:false,
  atlas:{size:[1280,1280],panel:[512,480,1021,1218],diamond:[766,920,135,135]},
  poster:{size:[307,580],panel:[4,104,303,542],diamond:[153,278,81,82]}
 }]
]);
const clamp=value=>Math.max(0,Math.min(1,value));
const paletteFor=asset=>palettes.get(asset.slice(asset.lastIndexOf('/')+1));

export function tintPackBack(image,asset,layout='atlas'){
 const palette=paletteFor(asset);
 if(!palette||!image)return;
 const {size,panel,diamond}=palette[layout],{ink,midpoint,red}=palette;
 const canvas=document.createElement('canvas');
 canvas.width=image.naturalWidth||image.width;
 canvas.height=image.naturalHeight||image.height;
 const context=canvas.getContext('2d');
 if(!context)return;
 const sx=canvas.width/size[0],sy=canvas.height/size[1];
 const [left,top,right,bottom]=panel.map((point,i)=>Math.round(point*(i%2?sy:sx)));
 const width=right-left,height=bottom-top;
 const [centerX,centerY,radiusX,radiusY]=diamond.map((point,i)=>point*(i%2?sy:sx));
 context.drawImage(image,0,0);
 const raster=context.getImageData(left,top,width,height),{data}=raster;
 for(let y=0;y<height;y++){
  const vertical=Math.abs(top+y-centerY)/radiusY;
  for(let x=0;x<width;x++){
   const i=(y*width+x)*4;
   if(!data[i+3]||vertical+Math.abs(left+x-centerX)/radiusX<=1)continue;
   const r=data[i],g=data[i+1],b=data[i+2];
   // Leave the badge, neutral lettering and foil seams in the original print.
   const strength=red?clamp((r-g-8)/13)*clamp((b-g-2)/6):clamp((Math.min(r-g,g-b)-2)/5);
   if(!strength)continue;
   const highlight=(r*.2126+g*.7152+b*.0722-midpoint)*.94;
   data[i]=r+(ink[0]+highlight-r)*strength;
   data[i+1]=g+(ink[1]+highlight-g)*strength;
   data[i+2]=b+(ink[2]+highlight-b)*strength;
  }
 }
 context.putImageData(raster,left,top);
 return canvas;
}

const posters=new Map();
export function tintedPackBackPoster(asset,url){
 if(!paletteFor(asset))return;
 if(!posters.has(url)){
  const image=new Image();image.src=url;
  const poster=image.decode().then(()=>tintPackBack(image,asset,'poster')?.toDataURL()).catch(()=>{
   posters.delete(url);
  });
  posters.set(url,poster);
 }
 return posters.get(url);
}
