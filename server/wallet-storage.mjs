import {validGemAmount} from '../web/card-economy.js';
import {validCoinAmount} from '../web/coin-economy.js';
import {reject} from './game-http.mjs';

const wholeBalance=value=>Number.isSafeInteger(value)&&value>=0;
const optionalWholeBalance=value=>value===undefined||wholeBalance(value);

export function serializeWallet(wallet){
 const {coins,gems,demonKeys,kingdom}=wallet;
 if(!validCoinAmount(coins)||!validGemAmount(gems)||
    !optionalWholeBalance(demonKeys)||!optionalWholeBalance(kingdom?.mana)||
    (kingdom?.stars!==undefined&&(!validGemAmount(kingdom.stars)||!Number.isSafeInteger(Math.round(kingdom.stars*10))))||!optionalWholeBalance(kingdom?.earnedStars)){
  reject('This change would put a currency balance outside the wallet limits.',409);
 }
 return JSON.stringify(wallet);
}
