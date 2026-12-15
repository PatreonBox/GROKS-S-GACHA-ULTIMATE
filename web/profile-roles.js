const labels={
 owner:'Owner','server-owner':'Server Owner',admin:'Administrator',dev:'Developer',mod:'Moderator',
 'trial-mod':'Trial Moderator',helper:'Helper','cc1-winner':'CC1 Winner','comm-figure':'Community Figure',
 youtuber:'YouTuber','bug-hunter':'Bug Hunter',contrib:'Contributor','vip-plus':'VIP+',vip:'VIP',booster:'Server Booster',supporter:'Supporter'
};
export function profileRoles(roles){
 if(!roles)return '';
 const badges=(roles.badges||[]).filter(key=>Object.hasOwn(labels,key)).map(key=>
  '<span class="profile-role role-'+key+'"><img src="'+(key==='youtuber'?'/community-art/youtube.png':key==='bug-hunter'?'/community-art/hunter.png':key==='vip-plus'?'/interface-art/vip-plus.png':'/assets/ui/roles/'+key+'.webp')+'" alt="">'+labels[key]+'</span>');
 if(roles.unavailable)badges.push('<span class="profile-role"><img src="/assets/ui/roles/unknown.webp" alt="">Discord roles unavailable</span>');
 if(!badges.length||roles.badges?.includes('youtuber'))badges.unshift('<span class="profile-role"><img src="/assets/ui/players.webp" alt="">Player</span>');
 return '<span class="profile-roles" aria-label="Roles">'+badges.join('')+'</span>';
}
