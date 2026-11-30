import {newAreas,newBadge} from './guide-progress.js';
import {ico} from './icons.js';
import {features} from './level-access.js';
import {lockAttributes,lockBadge} from './level-lock.js';

const modes={
 battle:{...features.arena},
 campaign:{name:'Campaign',href:'#battle',icon:'crown'},
 pvp:{...features.pvp,icon:'guard'},
 training:{...features.training,icon:'badgeDumbbell',notice:newAreas.training},
 arcade:{...features.arcade,notice:newAreas.remix},
 army:{...features.army,icon:'badgeFormation'}
};
const otherModes=['campaign','battle','training','arcade','army'];

function modeLink(key,level,current,compact){
 const {name,href,icon,level:required=0,notice}=modes[key],locked=level<required;
 const className=compact?'outline feature-shortcut '+key+'-shortcut arena-activity':'battle-mode-link';
 const label=locked?name+' · Level '+required+' required':name;
 const badge=locked?lockBadge(required):notice?newBadge(notice):'';
 return '<a class="'+className+'" data-battle-link="'+key+'"'+lockAttributes(required,level,href)+
  (key===current?' aria-current="page"':'')+(locked||compact?' aria-label="'+label+'" title="'+label+'"':'')+'>'+
  ico(icon)+'<span class="feature-label">'+name+'</span>'+badge+'</a>';
}

export function battleNavigation(current,level){
 return '<nav class="battle-navigation" aria-label="Battle modes">'+
  modeLink('pvp',level,current,false)+'<div class="battle-mode-group">'+
  otherModes.map(key=>modeLink(key,level,current,false)).join('')+'</div></nav>';
}

export function arenaActivities(level){
 return ['pvp','training','arcade','army'].map(key=>modeLink(key,level,null,true)).join('');
}
