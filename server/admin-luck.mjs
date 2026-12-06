import {validLuckPercent} from '../web/luck-setting.js';
import {reject} from './game-http.mjs';

export function setLuckOverride(wallet,amount){
 if(amount===null){delete wallet.luckOverride;return;}
 if(!validLuckPercent(amount))reject('Enter a numeric Luck percentage.');
 wallet.luckOverride=amount;
}
