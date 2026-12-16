import {frames,frameGems,frameKeys,bannerGems,clanIcons,iconGems} from './clan-frames.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

const themes=[
 ['Classic','#284eaa','#131a45'],['Aurora','#00878b','#3a1878'],['Glacier','#237fcc','#063869'],
 ['Lava','#bb4010','#490927'],['Galaxy','#9039c7','#2e0752'],['Sunrise','#d86a08','#8b1651'],['Emerald','#05884c','#053334']
];
export const bannerPath=id=>'/api/game?view=clan-banner&image='+encodeURIComponent(id);
export function bannerStyle(d){
 if(d.image)return `background:linear-gradient(100deg,#050822a8,#05082259 72%,#05082288),url('${bannerPath(d.image)}') center/cover`;
 return d.from?'--b1:'+d.from+';--b2:'+d.to+';--banner-tint:'+d.to:'';
}
export function trim(frame){
 if(!frame)return '';
 const jewel=frame==='bonus'?'/arcade-art/custom/bonusShardSmall.png':'/arcade-art/collectibles/'+frame+'ShardBig_001.png';
 return `<span aria-hidden="true" class="clan-trim" data-skin="${frame}"><i></i><i></i><i></i><i></i><img src="${jewel}" alt=""><img src="${jewel}" alt=""></span>`;
}
const gem='<img class="gd-ui-icon" src="/assets/packs/gem.png" alt="gems">';
const price=(g,k=0)=>g?`${gem} ${g.toLocaleString('en-US')} ${k?ico('demonKey')+' '+k:''}`:'Free';
async function readStill(file){
 const error=new Error('Use a still PNG, JPEG or WebP under 6 MB. No GIFs or animation.');
 if(file.size>6*1024*1024||/\.gif$/i.test(file.name)||!/^image\/(png|jpeg|webp)$/.test(file.type))throw error;
 const buf=await file.arrayBuffer(),v=new DataView(buf);
 const jpeg=v.byteLength>4&&v.getUint16(0)===0xffd8;
 const png=v.byteLength>24&&v.getUint32(0)===0x89504e47;
 const webp=v.byteLength>16&&v.getUint32(0)===0x52494646&&v.getUint32(8)===0x57454250;
 if(!jpeg&&!png&&!webp)throw error;
 if(png||webp){
  for(let i=png?8:12;i+8<=v.byteLength;){
   const tag=v.getUint32(png?i+4:i),len=v.getUint32(png?i:i+4,webp);
   if(tag===0x6163544c||tag===0x414e494d||tag===0x414e4d46)throw error;
   i+=png?12+len:8+len+(len%2);
  }
 }
 let bitmap;
 try{bitmap=await createImageBitmap(file)}catch{throw error}
 if(bitmap.width*bitmap.height>24000000){bitmap.close();throw new Error('Choose an image under 24 megapixels.')}
 return bitmap;
}
function crop(bitmap,position){
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=192;
 const ctx=canvas.getContext('2d'),scale=Math.max(960/bitmap.width,192/bitmap.height);
 ctx.fillStyle='#111b38';ctx.fillRect(0,0,960,192);ctx.imageSmoothingQuality='high';
 const width=bitmap.width*scale,height=bitmap.height*scale;
 ctx.drawImage(bitmap,(960-width)*position,(192-height)*position,width,height);
 for(const quality of [.91,.82,.7,.57]){
  const data=canvas.toDataURL('image/jpeg',quality).split(',')[1];
  if(data.length<220000)return data;
 }
 throw new Error('Please choose a smaller image.');
}
export function designer(node,c,hero,confirm,save,fail){
 const d=c.design,owner=c.role==='owner',current=d.icon||'shield';
 let icon=current,frame=d.frame||'',custom=!!d.image,upload,bitmap,loadId=0;
 const initial=themes[['','aurora','ice','volcano','galaxy','sunrise','emerald'].indexOf(c.config.banner)]||themes[0];
 const from=d.from||initial[1],to=d.to||c.config.color||initial[2];
 const $=q=>node.querySelector(q);
 node.innerHTML=`<div class="clan-preview"></div>
 <div class="clan-checkout"><button type="button" class="outline" data-act="tab" data-tab="settings">Back</button>
 <button type="button" class="outline" data-preview>Preview</button><strong aria-live="polite"></strong><button class="primary" type="button" data-save>Apply</button></div>
 <section class="club-form studio">
 <h3>${gdText('Clan icon','gold')} <small>${owner?'Each change · '+price(iconGems):'Owner only'}</small></h3>
 <div class="clan-icons">${clanIcons.map(([key,title,path])=>`<button type="button" data-emblem="${key}" ${owner?'':'disabled'} aria-label="${title}" title="${title}"><img alt="" src="${path}"></button>`).join('')}</div>
 <h3>${gdText('Background','gold')} <small>Free colors</small></h3>
 <div class="clan-colors">${themes.map(([name,a,b],i)=>`<button type="button" data-theme="${i}" title="${name}" aria-label="${name}" style="background:linear-gradient(110deg,${a},${b})"></button>`).join('')}
 <label>From <input type="color" value="${from}" name="from"></label>
 <label>To <input type="color" value="${to}" name="to"></label></div>
 <div class="clan-image"><input type="file" accept="image/png,image/jpeg,image/webp" hidden>
 <button type="button" class="outline" data-upload>Upload · ${price(bannerGems)}</button>
 ${d.saved?'<button type="button" class="outline" data-saved>Saved image</button>':''}
 <button type="button" class="outline" data-gradient>Use colors</button>
 <small>Still PNG, JPG or WebP · 5∶1 · 6 MB max</small></div>
 <label class="clan-crop" hidden>Crop position<input type="range" min="0" max="100" value="50"></label>
 <h3>${gdText('Frame','gold')} <small>Buy once for the clan</small></h3>
 <div class="clan-frames">${frames.map(([key,name])=>`<button type="button" data-border="${key}">
 ${trim(key)}<b>${name}</b><small>${d.owned.includes(key)?'Owned':price(frameGems,frameKeys)}</small></button>`).join('')}</div>
 <button type="button" class="outline" data-border="">Classic frame · Free</button>
 <p>You pay from your wallet. New uploads replace the saved image.</p></section>`;
 const a=$('[name=from]'),b=$('[name=to]'),apply=$('[data-save]'),file=$('[type=file]'),slider=$('[type=range]');
 let payment;
 function display(){
  const buy=frame&&!d.owned.includes(frame);
  const gems=(icon!==current?iconGems:0)+(buy?frameGems:0)+(custom&&upload?bannerGems:0),keys=buy?frameKeys:0;
  payment={gems,keys,icon,frame,from:a.value,to:b.value,custom,revision:d.revision,...(custom&&upload?{upload,rules:true}:{})};
  const image=custom?d.saved:undefined;
  $('.clan-preview').innerHTML=hero({...c,design:{icon,frame,from:a.value,to:b.value,image}},true);
  if(custom&&upload)$('.club-hero').style.background=`linear-gradient(100deg,#050822a8,#05082259 72%,#05082288),url("data:image/jpeg;base64,${upload}") center/cover`;
  $('.clan-crop').hidden=!(custom&&upload);
  $('strong').innerHTML='Total · '+price(gems,keys);
  apply.disabled=!gems&&custom===!!d.image&&frame===(d.frame||'')&&a.value===from.toLowerCase()&&b.value===to.toLowerCase();
  for(const el of node.querySelectorAll('[data-emblem],[data-border],[data-theme]')){
   const x=el.dataset,t=themes[x.theme];
   el.setAttribute('aria-pressed',String(t?!custom&&a.value===t[1]&&b.value===t[2]:x.emblem===icon||x.border===frame));
  }
 }
 $('[data-preview]').onclick=()=>node.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 const colors=()=>{custom=false;display()};
 a.oninput=b.oninput=colors;
 $('.studio').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const x=btn.dataset;
  if(x.emblem&&owner)icon=x.emblem;
  if(x.border!==undefined)frame=x.border;
  if(x.theme!==undefined){[,a.value,b.value]=themes[x.theme];custom=false}
  if(x.upload!==undefined)return file.click();
  if(x.gradient!==undefined)custom=false;
  if(x.saved!==undefined){upload=undefined;custom=true}
  display();
 };
 slider.oninput=()=>{upload=crop(bitmap,slider.value/100);custom=true;display()};
 file.onchange=async()=>{
  const chosen=file.files[0];file.value='';
  if(!chosen)return;
  const request=++loadId;
  try{
   const next=await readStill(chosen);
   if(request!==loadId||!file.isConnected){next.close();return}
   bitmap?.close();bitmap=next;slider.value=50;slider.oninput();node.scrollTop=0;
  }catch(e){fail(e)}
 };
 apply.onclick=async()=>{
  const request=payment;
  const items=[];
  if(request.icon!==current)items.push(['icon',clanIcons.find(([id])=>id===request.icon)[1]]);
  if(request.keys)items.push(['frame',frames.find(([id])=>id===request.frame)[1]]);
  if(request.upload)items.push(['banner','Custom banner']);
  const title=!items.length?'Apply style':items.length>1?'Buy style':'Buy '+items[0][0];
  const preview=document.createElement('div');
  preview.className='clan-sample';
  preview.style.cssText=$('.clan-preview .club-hero').style.cssText;
  preview.dataset.banner=c.config.banner||'';
  const emblem=$('.clan-preview .club-hero>img').cloneNode();
  const caption=document.createElement('b');
  caption.textContent=items.map(([,label])=>label).join(' + ')||c.name;
  preview.append(emblem,caption);
  preview.insertAdjacentHTML('beforeend',trim(request.frame));
  const warning=request.upload?'This replaces your saved image. Only upload images you can use. Inappropriate banners can get your clan banned.':'';
  if(await confirm(warning,{title,preview,art:items.length?'shopBag':'paintbrush',
   cost:request,accept:items.length?'Buy':'Apply'}))save(request);
 };
 display();
 return ()=>{loadId++;bitmap?.close();bitmap=null};
}
