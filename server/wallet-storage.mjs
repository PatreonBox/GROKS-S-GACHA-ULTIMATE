import {gemTenths} from '../web/card-economy.js';
import {validCoinAmount} from '../web/coin-economy.js';
import {reject} from './game-http.mjs';

const wholeBalance=value=>Number.isSafeInteger(value)&&value>=0;
const optionalWholeBalance=value=>value===undefined||wholeBalance(value);

export function serializeWallet(wallet){
 const {coins,gems,demonKeys,kingdom}=wallet;
 const tenths=gemTenths(gems);
 if(!validCoinAmount(coins)||!wholeBalance(tenths)||gems!==tenths/10||
    !optionalWholeBalance(demonKeys)||!optionalWholeBalance(wallet.cardSaleUnits)||!optionalWholeBalance(kingdom?.mana)||
    !optionalWholeBalance(kingdom?.stars)||!optionalWholeBalance(kingdom?.earnedStars)){
  reject('This change would put a currency balance outside the wallet limits.',409);
 }
 return JSON.stringify(wallet);
}
