// All cues are in musical beats. Seeking, pausing or dropping a frame never
// advances a separate slideshow clock. The two charts for each song share art.
export const cues = [
 null,
 [0,16,24,32,40,48,60,80,88,96,104,112,120,128,136,144,152,160,166],
 [0,24,48,72,96,128,160,208,224,292,316]
];
const points = [
 null,
 [.53,.46,.40,.31,.57,.50,.34,.55,.47,.6,.47,.45,.49,.25,.5,.48,.45,.45,.50],
 [.69,.29,.53,.15,.36,.40,.33,.55,.63,.49,.4]
];
// Vertical focal points keep faces away from the header on wide screens.
const framing=[.19,.25,.22,.24,.22,.31,.32,.41,.30,.33,.49];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const turn=Math.PI*2;
const fractions=x=>x-Math.floor(x);
const utf=new TextEncoder();
export function focusState(slot,beat,quiet){
 const close=slot===2&&(beat>=224&&beat<240||beat>=304&&beat<316);
 const amount=slot!==2?0:Math.max(smooth(beat-223)*smooth(241-beat),smooth((beat-302)/2)*smooth((318-beat)/2));
 return {close,amount,zoom:quiet?1:1+.38*amount};
}

async function decode(file){
 const img=new Image();
 const url=URL.createObjectURL(file);
 try{
  img.decoding='async';img.src=url;
  await img.decode();
  return img;
 }finally{URL.revokeObjectURL(url)}
}

function tint(sprite,color){
 const art=document.createElement('canvas');
 art.width=art.height=48;
 const g=art.getContext('2d');
 g.drawImage(sprite,0,0,48,48);
 g.globalCompositeOperation='source-in';
 g.fillStyle=color;g.fillRect(0,0,48,48);
 return art;
}

// Reels are sealed against the original private songbook, before any chart
// splitting. The server authorizes every read. No images are in the public build.
export function presentation(songs,request,signal,room){
 const sounds=new Map();
 const source=utf.encode('GDK Hammer reel 1\n'+JSON.stringify(songs));
 let active=null,art;
 async function sealed(name){
  const response=await request('/owner/hammer/'+name+'.bin',{cache:'no-store',signal});
  if(!response.ok)throw Error('Media unavailable');
  const data=new Uint8Array(await response.arrayBuffer());
  const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',source),'AES-GCM',false,['decrypt']);
  const label=name.startsWith('reel')?'reel-'+name.slice(4):name;
  return crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:utf.encode(label)},key,data.subarray(12));
 }
 function jackets(){
  if(!art)art=(async()=>{
   const bytes=await sealed('sleeve'),table=new DataView(bytes),urls=[];
   if(signal.aborted)return;
   signal.addEventListener('abort',()=>urls.forEach(url=>URL.revokeObjectURL(url)),{once:true});
   let off=20;
   for(let i=0;i<5;i++){
    const end=off+table.getUint32(i*4,true);
    const blob=new Blob([bytes.slice(off,end)],{type:'image/webp'});
    urls.push(URL.createObjectURL(blob));off=end;
   }
   // The first five jackets are unchanged. Later editions also carry the
   // shared button, vinyl and feedback sprites, plus the private sound kit.
   if(off<bytes.byteLength){
    const size=table.getUint32(off,true);off+=4;
    const index=JSON.parse(new TextDecoder().decode(bytes.slice(off,off+size)));off+=size;
    for(const [id,length] of Object.entries(index)){
     const end=off+length;
     if(end>bytes.byteLength||!/^[A-Za-z0-9]+$/.test(id))throw Error('Invalid controls');
     if(id.startsWith('snd'))sounds.set(id.slice(3),bytes.slice(off,end));
     else if(['hover','click','accept'].includes(id))sounds.set(id,bytes.slice(off,end));
     else{
      const type=table.getUint8(off)===137?'image/png':'image/webp';
      const icon=URL.createObjectURL(new Blob([bytes.slice(off,end)],{type}));
      urls.push(icon);room.style.setProperty('--pad-'+id,'url("'+icon+'")');
     }
     off=end;
    }
    room.dataset.art='ready';
   }
   return urls;
  })().catch(e=>{art=null;throw e});
  return art;
 }
 async function load(reel){
  const {slot}=reel;
  const payload=await sealed('reel'+slot);
  const sheet=new DataView(payload), count=cues[slot].length;
  let offset=(count+8)*4;
  for(let i=0;i<count+8;i++){
   const size=sheet.getUint32(i*4,true);
   reel.files.push(new Blob([payload.slice(offset,offset+size)],{type:i<count?'image/webp':'image/png'}));
   offset+=size;
  }
  // In the supplied reel the final pair was placed at the front, wide first.
  if(slot===2)reel.files.splice(count-2,0,...reel.files.splice(0,2).reverse());
  const palette=slot===2?['#ffdc67','#f7aaff','#fff5ff','#7aefff','#ff69a8','#fffaff','#e0bcff','#fbffff']:
   ['#fffef6','#ff6572','#5efbff','#a688ff','#ff4c66','#fffbed','#82efff','#fbf5ff'];
  reel.sprites=await Promise.all(palette.map(async(color,i)=>tint(await decode(reel.files[count+i]),color)));
  await Promise.all([get(reel,0),get(reel,1)]);
  reel.ready=true;
 }
 // Keep a sliding window of decoded bitmaps, not an entire song of full-size canvases.
 function get(reel,i){
  if(i<0||i>=cues[reel.slot].length)return;
  if(!reel.frames.has(i)){
   const frame={};
   frame.wait=decode(reel.files[i]).then(img=>{frame.img=img});
   reel.frames.set(i,frame);
  }
  return reel.frames.get(i).wait;
 }
 function prepare(slot){
  if(active?.slot===slot)return active.wait;
  const reel={slot,files:[],frames:new Map(),last:-1};
  active=reel;
  reel.wait=load(reel).catch(error=>{
   if(active===reel)active=null;
   if(!signal.aborted)console.warn('Hammer scenes unavailable',error.name);
  });
  return reel.wait;
 }
 function practiceFrame(g,w,h,img,deckY,slot){
  const above=0;
  const scale=Math.max(w/img.width,(deckY-above)/img.height);
  const width=img.width*scale,height=img.height*scale;
  const y=Math.min(above,Math.max(deckY-height,above+(deckY-above)*.54-height*(slot===1?.49:.39)));
  g.save();
  g.fillStyle=slot===2?'#210d32':'#0a1937';g.fillRect(0,0,w,h);
  g.drawImage(img,(w-width)*.5,y,width,height);
  const dim=g.createLinearGradient(0,above,0,deckY+40);
  dim.addColorStop(0,'#0809299c');dim.addColorStop(.43,slot===2?'#24032c5b':'#06142a40');
  dim.addColorStop(.91,'#0c1126ce');dim.addColorStop(1,'#121632');
  g.fillStyle=dim;g.fillRect(0,0,w,h);g.restore();
  return true;
 }
 function frame(g,w,h,slot,beat,quiet,focus,deckY){
  const reel=active;
  if(!reel?.ready||reel.slot!==slot)return false;
  const steps=cues[slot],i=Math.max(0,steps.findLastIndex(mark=>mark<=beat));
  if(reel.last!==i){
   reel.last=i;
   for(const n of reel.frames.keys())if(n<i-1||n>i+2)reel.frames.delete(n);
   for(let j=i-1;j<=i+2;j++)get(reel,j)?.catch(()=>{});
  }
  const art=n=>reel.frames.get(n)?.img;
  const current=art(i)||art(i-1)||reel.lastArt;
  if(!current)return false;
  reel.lastArt=current;
  const glam=slot===2,fade=!i||!art(i-1)||!art(i)?1:smooth((beat-steps[i])/(quiet?1.6:.96));
  const phase=fractions(beat),pulse=quiet||beat<=0?0:(1-phase)**5;
  const power=glam?(beat>=160&&beat<288?1:.59):beat>=60?.5:.26;
  const magnitude=pulse*power*Math.min(w/1150,h/640);
  const dx=Math.sin(phase*turn*2.5)*magnitude*4.5,dy=Math.sin(phase*turn*3)*magnitude*5.5;
  const size=quiet?1:1.026+power*pulse*.018+.012*Math.sin(beat*turn/28);
  g.save();
  g.fillStyle=glam?'#1a0c38':'#070b1b';g.fillRect(0,0,w,h);
  function layer(img,index,amount){
   const wide=glam&&index===10;
   const pull=wide&&!quiet?1+.17*(1-smooth((beat-316)/10)):1;
   const ratio=Math.max(w/img.width,deckY/img.height)*size*pull;
   const width=img.width*ratio,height=img.height*ratio;
   const x=Math.min(0,Math.max(w-width,(w-width)*points[slot][index]+dx));
   const focusY=glam?framing[index]:.45;
   const y=Math.min(0,Math.max(deckY-height,deckY*(glam?.51:.55)-height*focusY+dy));
   g.globalAlpha=amount;g.drawImage(img,x,y,width,height);
  }
  if(fade<1)layer(art(i-1),i-1,1);
  layer(current,i,fade);
  g.globalAlpha=1;
  // Keep the line of metal heads legible against both white paper and black stone.
  if(reel.w!==w||reel.h!==h||reel.deck!==deckY){
   reel.w=w;reel.h=h;reel.deck=deckY;
   const wash=g.createLinearGradient(0,0,0,deckY);
   wash.addColorStop(0,glam?'#221042aa':'#10102955');
   wash.addColorStop(.28,glam?'#300d6738':'#0105190a');
   wash.addColorStop(.53,glam?'#45106e53':'#06062623');
   wash.addColorStop(.78,glam?'#25094798':'#0a0c30a0');
   wash.addColorStop(1,glam?'#200832ef':'#040b1af2');
   reel.wash=wash;
   const floor=g.createLinearGradient(0,deckY,0,h);
   floor.addColorStop(0,glam?'#491569':'#252443');floor.addColorStop(1,glam?'#11092c':'#06091a');
   reel.floor=floor;
   const shade=g.createRadialGradient(w*.44,deckY*.66,0,w*.44,deckY*.66,Math.max(w*.60,deckY*.78));
   shade.addColorStop(0,'#15042c18');shade.addColorStop(.32,'#14032945');shade.addColorStop(.8,'#110323da');shade.addColorStop(1,'#090115ed');
   reel.spot=shade;
  }
  g.fillStyle=reel.wash;g.fillRect(0,0,w,deckY+1);
  g.fillStyle=reel.floor;g.fillRect(0,deckY,w,h-deckY);

  if(focus.amount){
   g.globalAlpha=focus.amount*.32;g.fillStyle='#02000c';g.fillRect(0,0,w,h);
   g.globalAlpha=focus.amount*.65;g.fillStyle=reel.spot;g.fillRect(0,0,w,h);
  }
  g.globalAlpha=1;
  if(!quiet)particles(g,reel,w,deckY,beat,pulse,glam,focus.amount);
  g.restore();
  return true;
 }
 function particles(g,reel,w,h,b,pulse,glam,focus){
  const size=Math.min(1.45,Math.max(.58,w/1260));
  const count=(w<760?44:78)+Math.round(focus*(w<760?26:65));
  g.save();g.globalCompositeOperation='screen';
  for(let j=0;j<count;j++){
   const u=fractions(.618034*j+.19),v=fractions(.41421*j+.3),d=fractions(.731*j+.12);
   const life=fractions(v+b*(.012+.037*d));
   const x=u*w+size*(13+17*d)*Math.sin(j+b*.25);
   const y=h*(1-life);
   if(y>h*.6&&x>w*.16&&x<w*.91)continue;
   const px=size*(3+d*d*13)*(1+pulse*.32);
   const art=reel.sprites[glam&&j%5===0?4:j%3===0?5:j%4===0?0:1];
   g.globalAlpha=(.2+d*.55)*Math.sin(life*Math.PI)*(1+.18*focus);
   g.drawImage(art,x,y,px,px);
  }
  if(b>=0){
   const k=Math.floor(b),n=k%4===0?22:9,a=fractions(b);
   const x=w*(.11+.78*fractions(k*.3819)),y=h*(.25+.14*Math.sin(k*3.6));
   for(let j=0;j<n;j++){
    const angle=j*2.4+k,dist=size*(15+92*(1-(1-a)**3))*(.48+.52*fractions(j*.713));
    const px=size*(6+9*fractions(j*.277))*(1-a*.54);
    g.globalAlpha=.76*(1-a)**2*(1+focus*.24);
    g.drawImage(reel.sprites[[7,5,3,1,0,glam?4:2][j%6]],x+Math.cos(angle)*dist,y+Math.sin(angle)*dist,px,px);
   }
  }
  g.restore();
 }
 function halo(g,x,y,beat,amount){
  if(!active?.ready||!amount)return;
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<32;i++){
   const life=fractions(beat*.39+i*.613),a=i*2.4+life*.63;
   const r=56+life*(43+44*fractions(i*.367)),size=4+8*fractions(i*.412);
   g.globalAlpha=amount*.82*Math.sin(Math.PI*life);
   g.drawImage(active.sprites[i%3?5:3],x+Math.cos(a)*r,y+Math.sin(a)*r*.73,size,size);
  }
  g.restore();
 }
 function hitSparks(g,age,x,y,fast,amount=0){
  if(!active?.ready||age<0||age>.36)return;
  const a=age/.36;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(1-a)**1.8;
  for(let j=0;j<(fast?10:18)+Math.round(amount*18);j++){
   const angle=Math.PI*(.06+.88*fractions(j*.618));
   const radius=20+(65+52*fractions(j*.472))*(1-(1-a)**3);
   const px=(1-a*.8)*(12+15*fractions(j*.187));
   g.drawImage(active.sprites[[0,1,3,5,6,7][j%6]],x+radius*Math.cos(angle)-px/2,y-radius*Math.sin(angle)+a*a*58,px,px);
  }
  g.restore();
 }
 return {prepare,frame,hitSparks,sealed,jackets,sounds,practiceFrame,halo};
}
