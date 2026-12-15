const oddsNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const nearOneNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const wholeNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const fullNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const priceDigits=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const combatNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const units=['','K','M','B','T','Q','Qi','Sx','Sp','Oc','No'];
const ones=['','U','D','T','Qa','Qi','Sx','Sp','O','N'];
const tens=['','Dc','Vg','Tg','Qag','Qig','Sxg','Spg','Og','Ng','Ce'];
const lastUnit=101;
export const currencyLimit=1e303;
function suffix(unit){
 if(unit<units.length)return units[unit];
 const illion=unit-1;
 return ones[illion%10]+tens[Math.floor(illion/10)];
}
const exactNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:20});
export const exactAmount=value=>Math.abs(value)>=1e36?value.toExponential():exactNumber.format(value);

export function formatDrawOdds(percent){
 if(!Number.isFinite(percent)||percent<=0||percent>100)return 'Unavailable';
 if(percent===100)return '1 in 1';
 const denominator=100/percent;
 if(!Number.isFinite(denominator))return '≈ 1 in 10^'+oddsNumber.format(2-Math.log10(percent));
 const formatter=denominator<1.01?nearOneNumber:denominator<10?oddsNumber:wholeNumber;
 const unit=denominator>=1000?magnitude(denominator):0,scale=1000**unit;
 const digits=(unit?fullNumber:formatter).format(denominator/scale),label=digits+suffix(unit);
 const rounded=Number(digits.replaceAll(',',''))*scale;
 if(rounded===1)return '≈ 1 in 1';
 return (Math.abs(rounded-denominator)<1e-9?'1 in ':'≈ 1 in ')+label;
}

function magnitude(value){
 const unit=Math.min(Math.floor(Math.log10(Math.abs(value))/3),lastUnit);
 return unit<lastUnit&&Math.abs(value)/1000**unit>=999.95?unit+1:unit;
}
export function compactStat(value,smallFormat=fullNumber,largeFormat=fullNumber){
 if(!Number.isFinite(value))return '—';
 if(Math.abs(value)<1000)return smallFormat.format(value);
 if(Math.abs(value)>currencyLimit)return value.toExponential(1).replace(/\.0e/,'e');
 const unit=magnitude(value);
 return largeFormat.format(value/1000**unit)+suffix(unit);
}
// Show the exact unit price or total even when a pack purchase is abbreviated.
export const formatPackPrice=value=>compactStat(value,fullNumber,priceDigits);
export const compactCombatStat=value=>compactStat(value,fullNumber,combatNumber);

export function combatLogText(line){
 // Saved matches keep their original battle log and full precision for replays.
 return String(line).replace(/( · [+-]?)(\d[\d,]*)(?= (?:damage|coins)\b)/g,
  (_,prefix,value)=>prefix+compactStat(Number(value.replaceAll(',',''))));
}
