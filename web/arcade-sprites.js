export const arcadeSprites={
 wave:'/assets/arcade/wave-arrow.png',ship:'/arcade-art/ship.png',ball:'/arcade-art/ball.png',ufo:'/arcade-art/ufo.png',
 pinkOrb:'/arcade-art/pink-orb.png',blueOrb:'/interface-art/arena/blue-orb.webp',key:'/arcade-art/limbo-key.png',bee:'/arcade-art/hive-bee.png',
 funk:'/arcade-art/future-funk.png'
};

const cutouts=new Map();

export function arcadeCutout(src){
 if(!cutouts.has(src))cutouts.set(src,new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>{
   const sheet=document.createElement('canvas'),width=image.naturalWidth,height=image.naturalHeight;
   sheet.width=width;sheet.height=height;
   const ctx=sheet.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,width,height),blue=src===arcadeSprites.pinkOrb;
   // White also paints the wings and key highlights. Only key out white connected to the sheet edges.
   const exterior=new Uint8Array(width*height);
   if(!blue){
    const queue=new Int32Array(exterior.length);
    let read=0,write=0;
    const visit=n=>{
     const i=n*4;
     if(exterior[n]||Math.min(pixels.data[i],pixels.data[i+1],pixels.data[i+2])<=232)return;
     exterior[n]=1;queue[write++]=n;
    };
    for(let x=0;x<width;x++){visit(x);visit((height-1)*width+x);}
    for(let y=0;y<height;y++){visit(y*width);visit(y*width+width-1);}
    while(read<write){
     const n=queue[read++],x=n%width;
     if(x>0)visit(n-1);
     if(x+1<width)visit(n+1);
     if(n>=width)visit(n-width);
     if(n+width<exterior.length)visit(n+width);
    }
   }
   let left=width,right=0,top=height,bottom=0;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4,r=pixels.data[i],g=pixels.data[i+1],b=pixels.data[i+2];
    const soft=blue?Math.min(b-r,b-g):Math.min(r,g,b)-232;
    // Remove the background color from the supplied reference at draw time.
    if(soft>0&&(blue||exterior[y*width+x]))pixels.data[i+3]*=1-Math.min(1,soft/(blue?12:18));
    if(pixels.data[i+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
   }
   if(left>right||top>bottom){resolve(null);return;}
   ctx.putImageData(pixels,0,0);
   const cutout=document.createElement('canvas');
   cutout.width=right-left+1;cutout.height=bottom-top+1;
   cutout.getContext('2d').drawImage(sheet,-left,-top);
   resolve(cutout);
  };
  image.onerror=()=>resolve(null);
  image.src=src;
 }));
 return cutouts.get(src);
}
