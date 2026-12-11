export const weakDamageBonus=.30;
export const weakDamagePercent=Math.round(weakDamageBonus*100);

export function combatTarget(cards,preferred){
 const current=cards[preferred];
 if(current?.hp&&current.marked)return preferred;
 const marked=cards.findIndex(card=>card.hp>0&&card.marked);
 if(marked>=0)return marked;
 return current?.hp?preferred:cards.findIndex(card=>card.hp>0);
}
