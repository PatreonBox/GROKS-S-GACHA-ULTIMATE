import {safeKeyMs,safeLimit,safeTier,safePerks} from '../web/clan-safe.js';
import {changeCoins} from '../web/coin-economy.js';
import {rewardDemonKeys} from '../web/demon-keys.js';
import {reject} from './game-http.mjs';

export function safeBalance(sql,clan){
 return sql.prepare('SELECT safe_coins FROM game_clan_progress WHERE clan=?').get(clan)?.safe_coins||'0';
}
export function safeBonuses(wallet,base,level,now){
 if(!level)return base;
 const {xp,coins,keys,...extra}=safePerks(level);
 return {...base,...extra,safe:level,xp:base.xp+(xp||0),coins:base.coins+(coins||0),
  ...(keys?{nextKeyAt:wallet.clanBonus?.nextKeyAt??now+safeKeyMs}:{})};
}
export function settleSafeKeys(wallet,now){
 const bonus=wallet.clanBonus;
 if(!bonus?.nextKeyAt||now<bonus.nextKeyAt)return 0;
 const earned=1+Math.floor((now-bonus.nextKeyAt)/safeKeyMs);
 const granted=rewardDemonKeys(wallet,earned);
 bonus.nextKeyAt+=granted*safeKeyMs;
 return granted;
}
// Called within the same immediate transaction as the wallet deduction and roster update.
export function deposit(sql,clan,w,{amount,expected}){
 if(typeof amount!=='string'||!/^[1-9][0-9]{0,17}$/.test(amount))reject('Enter a whole coin amount.');
 const current=safeBalance(sql,clan);
 if(current!==expected)reject('The safe balance changed. Refresh and check your donation.',409);
 const value=BigInt(amount),total=BigInt(current)+value;
 if(total>safeLimit)reject('That exceeds the last Clan Safe goal.');
 const before=w.coins||0;
 if(value>BigInt(Math.floor(before)))reject('You need more coins.',409);
 // Compare the representable debit to the requested whole amount. A tiny
 // donation from a very large wallet must never turn into a free deposit.
 const remaining=BigInt(Math.floor(before))-value;
 const after=Number(remaining);
 if(BigInt(after)!==remaining)reject('Choose a whole amount that fits your wallet precision.');
 if(Number.isSafeInteger(Math.floor(before)))changeCoins(w,-Number(value));
 else w.coins=after;
 if(BigInt(Math.floor(w.coins))!==remaining)reject('Choose a larger contribution.');
 sql.prepare('UPDATE game_clan_progress SET safe_coins=? WHERE clan=?').run(String(total),clan);
 return safeTier(total);
}
