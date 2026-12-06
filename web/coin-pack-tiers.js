// Purchases, odds versions and old save files use these original IDs.
export const coinPackNames = {
 common:'Common', uncommon:'Uncommon', rare:'Rare', 'super-rare':'Epic',
 epic:'Legendary', legendary:'Mythic', mythic:'Ancient', godly:'Godly'
};
export const coinPackAsset = id => '/pack-models/'+coinPackNames[id].toLowerCase();
export const coinPackPoster = (id,back=false) => coinPackAsset(id)+(back?'-back':'')+'.webp';
export const coinPackIcon = id => '/assets/packs/'+id+'.png';
