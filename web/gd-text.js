export const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!';
export const columns = 8;
const rows = Math.ceil(characters.length / columns);
export const palettes = {
 white: {
  cellWidth: 116, cellHeight: 114,
  widths: [108, 100, 104, 99, 94, 93, 105, 107, 61, 74, 102, 90, 113, 98, 107, 103, 107, 103, 98, 100, 102, 106, 113, 105, 104, 94, 97, 80, 96, 95, 107, 93, 98, 95, 91, 98, 60]
 },
 gold: {
  cellWidth: 94, cellHeight: 92,
  widths: [85, 80, 84, 79, 76, 75, 84, 85, 51, 61, 82, 72, 89, 77, 85, 83, 85, 83, 79, 81, 82, 85, 90, 84, 84, 76, 78, 65, 77, 77, 85, 75, 78, 77, 72, 79, 50]
 }
};

const entities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
const escapeText = value => value.replace(/[&<>"']/g, character => entities[character]);
const printedPunctuation = new Set('.,:·…-–—−_?@=/~+');

/** Uses the supplied bitmap lettering and keeps the heading's original text available to assistive technology. */
export function gdText(value, color = 'white') {
 const {cellWidth, cellHeight, widths} = palettes[color];
 const label = String(value);
 const words = label.toUpperCase().trim().split(/\s+/u).map(word => {
  const letters = Array.from(word, character => {
   const index = characters.indexOf(character);
   if (character==='%') return '<i class="gd-printed-symbol gd-symbol-percent"></i>';
   if (character==='#') return '<i class="gd-printed-symbol gd-symbol-hash"></i>';
   if (printedPunctuation.has(character)) return '<span class="gd-text-punctuation">'+character+'</span>';
   if (index < 0) return escapeText(character);
   const left = -(index % columns) * cellWidth;
   const top = -Math.floor(index / columns) * cellHeight;
   return `<span class="gd-text-letter" style="--glyph-width:${widths[index]};--glyph-left:${left};--glyph-top:${top}"></span>`;
  }).join('');
  return `<span class="gd-text-word">${letters}</span>`;
 }).join(' ');
 return `<span class="gd-text-label">${escapeText(label)}</span>` +
  `<span class="gd-text-art gd-text-${color}" aria-hidden="true" style="--glyph-height:${cellHeight};--sheet-width:${columns * cellWidth};--sheet-height:${rows * cellHeight}">${words}</span>`;
}

export function setGdText(node,value){
 const label=String(value);
 if(node.dataset.gdValue===label)return;
 node.dataset.gdValue=label;
 node.innerHTML=gdText(label);
}
