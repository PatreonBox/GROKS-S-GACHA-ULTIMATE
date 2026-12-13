import {gameCommand} from './game-client.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {equippedCube} from './cube-catalog.js';
import {applyCubeFace} from './cube-appearance.js';
import {playerProgress} from './player-progression.js';
import {profileCategories,cosmetics,ownsLook,equippedLook,lookClasses,balance} from './profile-cosmetics.js';

const currency={gems:'<img class="gd-ui-icon" src="/assets/packs/gem.png" alt="Gems">',mana:ico('manaOrbs'),demonKeys:ico('demonKey')};
const names={gems:'gems',mana:'mana',demonKeys:'Demon Keys'};
const rarityIcons={Classic:'profileFace',Common:'roomStar',Rare:'silverCup',Epic:'goldCup',Legendary:'royalCrown'};
const rarityTag=rarity=>`<span class="look-rarity" data-rarity="${rarity}">${ico(rarityIcons[rarity])}${rarity}</span>`;
const amount=n=>n.toLocaleString('en-US');
export function openStyleShop(wallet,sound,apply){
 const dialog=document.createElement('dialog');
 dialog.className='style-shop gd-list-board';
 dialog.setAttribute('aria-label','Profile card shop');
 dialog.innerHTML=`<header><h2>${gdText('Profile shop','gold')}</h2><div class="style-funds"></div><button data-back aria-label="Close">${ico('exit')}</button></header>
 <div class="studio-body"><section class="studio-left">
  <div class="preview-label">${gdText('Your player card')}</div><div class="shop-card"><img alt=""><div><b></b><small>Level ${playerProgress(wallet.playerXp).level}</small></div></div>
  <div class="selected-rarity"></div><h3></h3><p class="look-description"></p>
  <button class="primary" data-purchase></button><p role="status" aria-live="polite"></p>
 </section><section class="studio-stock"><nav></nav><div class="style-grid"></div></section></div>`;
 const find=s=>dialog.querySelector(s);
 let type='banner',selected=equippedLook(wallet)[type]??null,busy=false;
 const note=find('[role=status]'),grid=find('.style-grid'),button=find('[data-purchase]');
 const name=document.querySelector('[data-player-name]')?.textContent||'Player';
 find('.shop-card b').textContent=name;
 const cube=equippedCube(wallet);
 find('.shop-card img').src=cube.icon;applyCubeFace(find('.shop-card img'),cube);
 function show(){
  const current=equippedLook(wallet),item=cosmetics.find(x=>x.id===selected);
  const active=(current[type]??null)===selected,owned=!item||ownsLook(wallet,item);
  const price=item&&!item.badge?amount(item.price)+' '+names[item.currency]:'';
  find('.style-funds').innerHTML=Object.keys(currency).map(k=>`<span title="${names[k]}">${currency[k]} ${balance(wallet,k).toLocaleString()}</span>`).join('');
  find('.shop-card').className='shop-card '+lookClasses({...current,[type]:selected});
  find('.selected-rarity').innerHTML=rarityTag(item?.rarity||'Classic');
  find('h3').innerHTML=gdText(item?.name||'Classic','gold');
  find('.look-description').textContent=active?'Equipped on your profile and player cards.':owned?'Unlocked · Ready to wear':item.badge||price;
  button.innerHTML=gdText(active?'Equipped':owned?'Equip':item.badge?'Achievement':'Buy & equip');
  if(!owned&&!item.badge&&balance(wallet,item.currency)<item.price){
   find('.look-description').textContent=price+' · Need '+amount(Math.ceil((item.price-balance(wallet,item.currency))*10)/10)+' more';
  }
  button.setAttribute('aria-disabled',String(active||Boolean(!owned&&(item.badge||balance(wallet,item.currency)<item.price))));
  for(const el of grid.children)el.setAttribute('aria-pressed',String((el.dataset.item||null)===selected));
 }
 function catalogue(){
  const current=equippedLook(wallet);
  find('nav').innerHTML=Object.entries(profileCategories).map(([id,label])=>`<button class="${type===id?'primary':'outline'}" data-type="${id}">${gdText(label)}</button>`).join('');
  grid.innerHTML=[{id:null,name:'Classic',rarity:'Classic'},...cosmetics.filter(i=>i.type===type)].map(item=>{
   const owned=!item.id||ownsLook(wallet,item);
   const action=(current[type]??null)===item.id?'Equipped':owned?'Owned':item.badge?'Achievement':currency[item.currency]+'<span>'+amount(item.price)+'</span>';
   return `<button class="look-option" data-item="${item.id||''}" data-rarity="${item.rarity}"><span class="look-swatch ${lookClasses({[type]:item.id})}">${type==='font'?'<b></b>':''}</span>
    <span class="look-title">${item.name}</span>${rarityTag(item.rarity)}<small>${action}</small></button>`;
  }).join('');
  // Usernames are plain text. The banner and frame swatches show the artwork alone.
  for(const sample of grid.querySelectorAll('.look-swatch b'))sample.textContent=name;
  show();
 }
 dialog.addEventListener('click',async e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.hasAttribute('data-back'))return dialog.close();
  if(busy)return;
  note.textContent='';
  if(el.dataset.type){
   type=el.dataset.type;selected=equippedLook(wallet)[type]??null;catalogue();grid.scrollTop=0;return;
  }
  if(el.hasAttribute('data-item')){selected=el.dataset.item||null;sound.play('select');show();return}
  if(el!==button)return;
  const item=cosmetics.find(c=>c.id===selected);
  if((equippedLook(wallet)[type]??null)===selected){note.textContent='Already equipped.';return}
  const buy=!!item&&!ownsLook(wallet,item);
  if(buy&&item.badge){note.textContent=item.badge+' to unlock this.';return}
  if(buy&&balance(wallet,item.currency)<item.price){note.textContent='You need more '+names[item.currency]+'.';return}
  if(buy&&!confirm('Unlock '+item.name+' for '+amount(item.price)+' '+names[item.currency]+'?'))return;
  busy=true;
  try{
   const response=await gameCommand('profile.cosmetic',{type,id:selected,buy});
   wallet=response.wallet;apply(wallet);sound.play('select');catalogue();note.textContent='Equipped!';
  }catch(err){note.textContent=err.message}
  finally{busy=false}
 });
 document.body.append(dialog);catalogue();dialog.showModal();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
}
