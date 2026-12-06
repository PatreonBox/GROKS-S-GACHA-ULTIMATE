const oddsNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const nearOneNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const wholeNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const fullNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const units=['','K','M','B','T','Q','Qi','Sx','Sp','Oc','No','Dc'];
const exactNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:20});
export const exactAmount=value=>exactNumber.format(value);

export function formatDrawOdds(percent){
 if(!Number.isFinite(percent)||percent<=0||percent>100)return 'Unavailable';
 if(percent===100)return '1 in 1';
 const denominator=100/percent;
 const formatter=denominator<1.01?nearOneNumber:denominator<10?oddsNumber:wholeNumber;
 const unit=denominator>=1000?magnitude(denominator):0,scale=1000**unit;
 const digits=(unit?fullNumber:formatter).format(denominator/scale),label=digits+units[unit];
 const rounded=Number(digits.replaceAll(',',''))*scale;
 if(rounded===1)return '≈ 1 in 1';
 return (Math.abs(rounded-denominator)<1e-9?'1 in ':'≈ 1 in ')+label;
}

function magnitude(value){
 const unit=Math.min(Math.floor(Math.log10(Math.abs(value))/3),units.length-1);
 return unit<units.length-1&&Math.abs(value)/1000**unit>=999.95?unit+1:unit;
}
export function compactStat(value,smallFormat=fullNumber){
 if(!Number.isFinite(value))return '—';
 if(Math.abs(value)<1000)return smallFormat.format(value);
 const unit=magnitude(value);
 return fullNumber.format(value/1000**unit)+units[unit];
}

export function combatLogText(line){
 // Saved matches keep their original battle log and full precision for replays.
 return String(line).replace(/( · [+-]?)(\d[\d,]*)(?= (?:damage|coins)\b)/g,
  (_,prefix,value)=>prefix+compactStat(Number(value.replaceAll(',',''))));
}
