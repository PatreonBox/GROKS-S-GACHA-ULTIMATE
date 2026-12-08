import {cardPrintAngle,printRgb,readCardPalette} from './card-palette.js';

const width=256,height=352;
const canvas=new OffscreenCanvas(width,height),face=canvas.getContext('2d');
const mask=new OffscreenCanvas(width,height).getContext('2d');
const sample=new OffscreenCanvas(40,28).getContext('2d',{willReadFrequently:true});
const readback=new FileReaderSync();
const mix=(from,to,part)=>printRgb(from.map((value,i)=>Math.round(value*part+to[i]*(1-part))));

function gradient(context,degrees){
 const angle=degrees*Math.PI/180,x=Math.sin(angle),y=-Math.cos(angle);
 const extent=(Math.abs(x)*width+Math.abs(y)*height)/2;
 return context.createLinearGradient(width/2-x*extent,height/2-y*extent,width/2+x*extent,height/2+y*extent);
}

function drawCover(context,bitmap,overscan=1){
 const scale=Math.max(width/bitmap.width,height/bitmap.height)*overscan;
 const w=bitmap.width*scale,h=bitmap.height*scale;
 context.drawImage(bitmap,(width-w)/2,(height-h)/2,w,h);
}

function compose(bitmap,id){
 sample.clearRect(0,0,40,28);sample.drawImage(bitmap,0,0,40,28);
 const [ink,accent]=readCardPalette(sample.getImageData(0,0,40,28).data)||[[72,87,115],[100,116,137]];
 const paper=gradient(face,cardPrintAngle(id));
 paper.addColorStop(0,printRgb(ink));paper.addColorStop(.62,mix(ink,[18,23,34],.49));paper.addColorStop(1,'#161927');
 face.fillStyle=paper;face.fillRect(0,0,width,height);
 const glow=face.createRadialGradient(width*.99,height*1.02,0,width*.99,height*1.02,height*.82);
 glow.addColorStop(0,mix(accent,[17,23,38],.59));glow.addColorStop(1,'transparent');
 face.fillStyle=glow;face.fillRect(0,0,width,height);
 face.save();
 face.globalAlpha=.34;face.filter='blur(14px) saturate(1.3) brightness(.79)';
 drawCover(face,bitmap,1.24);face.restore();

 mask.clearRect(0,0,width,height);drawCover(mask,bitmap);
 mask.save();mask.globalCompositeOperation='destination-in';
 const fade=gradient(mask,170);
 fade.addColorStop(.2,'transparent');fade.addColorStop(.65,'#000');fade.addColorStop(1,'#000b');
 mask.fillStyle=fade;mask.fillRect(0,0,width,height);mask.restore();
 face.save();face.globalAlpha=.17;face.globalCompositeOperation='luminosity';
 face.drawImage(mask.canvas,0,0);face.restore();
}

self.onmessage=async({data:{id,bitmap}})=>{
 try{
  compose(bitmap,id);
  const output=await canvas.convertToBlob({type:'image/webp',quality:.86});
  self.postMessage(readback.readAsDataURL(output));
 }catch{self.postMessage(null)}
 finally{bitmap.close()}
};
