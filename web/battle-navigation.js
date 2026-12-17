import {gdText} from './gd-text.js';
import {newAreas,newBadge} from './guide-progress.js';
import {features} from './level-access.js';
import {lockAttributes,lockBadge,unlockIcon} from './level-lock.js';

const modes={
 battle:{...features.arena},
 campaign:{name:'Campaign',href:'#battle',icon:'crown'},
 pvp:{...features.pvp},
 training:{...features.training,notice:newAreas.training},
 arcade:{...features.arcade,art:'/arcade-art/ship.png',notice:newAreas.remix},
 army:{...features.army,art:'/assets/ui/kingdom-residents.webp'}
};
const otherModes=['campaign','battle','training','army'];

function modeLink(key,level,current,compact){
 const {name,href,level:required=0,notice}=modes[key],locked=level<required;
 const className=compact?'outline feature-shortcut '+key+'-shortcut arena-activity':'battle-mode-link';
 const label=locked?'Locked until Level '+required:name;
 const badge=locked?lockBadge(required):key===current?'':newBadge(notice||'mode-'+key);
 return '<a class="'+className+'" data-battle-link="'+key+'"'+lockAttributes(required,level,href)+
  (key===current?' aria-current="page"':'')+(locked||compact?' aria-label="'+label+'" title="'+label+'"':'')+'>'+
  (compact&&!locked?badge:'')+unlockIcon(modes[key])+'<span class="feature-label">'+(!compact&&!locked?badge:'')+gdText(name)+'</span>'+(locked?badge:'')+'</a>';
}

export function battleNavigation(current,level){
 if(current==='arcade')return '';
 return '<nav class="battle-navigation" aria-label="Battle modes">'+
  modeLink('pvp',level,current,false)+'<div class="battle-mode-group">'+
  otherModes.map(key=>modeLink(key,level,current,false)).join('')+'</div></nav>';
}

export function arenaActivities(level){
 return ['pvp','training','arcade','army'].map(key=>modeLink(key,level,null,true)).join('');
}
