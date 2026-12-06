import {reject} from './game-http.mjs';

export const banMessage='This account is banned from GD Kingdom.';

export function activeBan(record,now=Date.now()){
 const until=record?.banned_until??null;
 return record?.banned_at!=null&&(until===null||until>now)?
  {bannedAt:record.banned_at,bannedUntil:until}:null;
}

export function banResponse({bannedUntil}){
 return {banned:true,bannedUntil,error:banMessage};
}

export function requireUnbanned(record){
 const ban=activeBan(record);
 if(ban)reject(banMessage,403,banResponse(ban));
}

export function unbannedSql(alias=''){
 const p=alias?alias+'.':'';
 return `(${p}banned_at IS NULL OR ${p}banned_until<=unixepoch('subsec')*1000)`;
}
