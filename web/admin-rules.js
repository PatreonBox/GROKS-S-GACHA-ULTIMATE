export const maxBanMinutes=365*24*60;

export function playtestTarget(value){
 if(typeof value!=='string')return null;
 const text=value.trim().toLowerCase();
 if(/^\d{17,20}$/.test(text))return text;
 const handle=text.replace(/^@/,'');
 return /^[a-z0-9_.]{2,32}$/.test(handle)?'@'+handle:null;
}
