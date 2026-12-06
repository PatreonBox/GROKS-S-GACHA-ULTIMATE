import {luckStep,luckCap,validLuckPercent} from '../web/luck-setting.js';
import {reject} from './game-http.mjs';

export function setLuckOverride(wallet,amount){
 if(amount===null){delete wallet.luckOverride;return;}
 if(!validLuckPercent(amount))reject('Enter a Luck percentage from 0 to '+luckCap+' in steps of '+luckStep+'%.');
 wallet.luckOverride=amount;
 wallet.marketExcluded=true;
}
