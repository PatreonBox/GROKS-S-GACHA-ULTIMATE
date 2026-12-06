import {badgeIcon} from './achievement-art.js';

export function profileBadges(items=[]){
 if(!items.length)return '';
 return '<ul class="profile-earned-badges" aria-label="Featured achievement badges">'+items.map(item=>
  '<li><span class="achievement-badge" data-achievement-material="'+item.material.toLowerCase()+'" data-badge-earned="true" aria-hidden="true">'+badgeIcon(item)+'</span>'+
  '<span>'+item.name+'<small>'+item.material+' · Stage '+item.stage+'</small></span></li>').join('')+'</ul>';
}
