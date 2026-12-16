// One picker for DMs, clan fields and live rooms. Keep the catalog off the initial page.
const aliases={
 '💀':'skull dead','☠️':'skull_and_crossbones','😂':'joy','🤣':'rofl','😭':'sob','😢':'cry',
 '😍':'heart_eyes','😎':'sunglasses','💯':'100','👍':'thumbsup +1','👎':'thumbsdown -1',
 '😅':'sweat_smile','🤔':'thinking','🥺':'pleading_face','🥹':'holding_back_tears','😊':'blush',
 '😄':'smile','😁':'grin','😆':'laughing','😃':'smiley','🙂':'slight_smile','😘':'kissing_heart',
 '😡':'rage','😱':'scream','🤡':'clown','😈':'smiling_imp','👀':'eyes','🤯':'exploding_head',
 '❤️':'heart love','💔':'broken_heart','🔥':'fire lit','🙏':'pray','👋':'wave','👏':'clap',
 '✅':'white_check_mark','🎉':'tada','💪':'muscle','💎':'gem','⚡':'zap','🌟':'star2','🤝':'handshake',
 '🗿':'moyai','😏':'smirk','😞':'disappointed','😐':'neutral_face','😳':'flushed','🤓':'nerd',
 '💩':'poop','🥳':'partying_face','🤗':'hugging','😤':'triumph','💕':'two_hearts','✨':'sparkles'
};
const common=['😂','💀','😭','🔥','❤️','👍','🤝','😎','🙏','👀','💯','🎉','🥳','🗿','🤔','💎'];
let loading,entries,codes,groups;
function load(){
 return loading??=import('./emoji-data.js').then(({default:data})=>{
  groups=Object.keys(data);codes=new Map();
  entries=groups.flatMap(group=>data[group].split('\n').map(line=>{
   const [glyph,...terms]=line.split(' ');
   const tags=[...new Set([...(aliases[glyph]?.split(' ')||[]),...terms])];
   for(const tag of tags)if(!codes.has(tag))codes.set(tag,glyph);
   return {glyph,group,tags};
  }));
 });
}
export function emojiInput(input){
 if(!input||input.dataset.emoji)return;
 input.dataset.emoji='true';
 const wrap=document.createElement('span'),button=document.createElement('button');
 wrap.className='emoji-wrap';input.before(wrap);wrap.append(input,button);
 button.type='button';button.className='emoji-launch';button.textContent='🙂';button.title='Emojis';button.setAttribute('aria-label','Choose emoji');
 let panel,match,selected=0,results=[],last=0,group='',search,grid;
 const close=()=>{panel?.remove();panel=null;match=null;input.removeAttribute('aria-expanded');};
 const position=()=>{
  if(!panel?.isConnected)return;
  const rect=wrap.getBoundingClientRect(),top=rect.top>innerHeight-rect.bottom;
  const height=Math.max(110,(top?rect.top:innerHeight-rect.bottom)-14);
  panel.style.maxHeight=height+'px';
  panel.style.left=Math.max(6,Math.min(innerWidth-panel.offsetWidth-6,rect.right-panel.offsetWidth))+'px';
  panel.style.top=(top?Math.max(5,rect.top-panel.offsetHeight-4):rect.bottom+4)+'px';
 };
 function show(small){
  close();
  panel=document.createElement('div');panel.className='emoji-panel';panel.popover='auto';
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Emoji picker');
  panel.dataset.compact=String(small);
  panel.innerHTML=small?'<b>Emoji suggestions</b>':'<div><input type="search" aria-label="Search emojis" placeholder="Find emoji"><select aria-label="Emoji category"><option value="">All emojis</option></select></div>';
  if(!small){
   search=panel.querySelector('input');
   const chooser=panel.querySelector('select');
   for(const g of groups)chooser.add(new Option(g,g));
   chooser.onchange=()=>{group=chooser.value;search.value='';filter('')};
   search.oninput=()=>{group=chooser.value='';filter(search.value)};
  }
  grid=document.createElement('div');grid.className='emoji-grid';panel.append(grid);
  grid.onscroll=()=>{if(grid.scrollTop+grid.clientHeight>=grid.scrollHeight-60)more()};
  grid.onmousedown=e=>e.preventDefault();
  grid.onclick=e=>{const el=e.target.closest('[data-index]');if(el)insert(results[+el.dataset.index])};
  panel.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===search){e.preventDefault();if(results[0])insert(results[0])}};
  wrap.append(panel);
  const opened=panel;
  panel.addEventListener('toggle',()=>{if(panel===opened&&!panel.matches(':popover-open'))close()});
  panel.showPopover();input.setAttribute('aria-expanded','true');
  if(!small)search.focus({preventScroll:true});
 }
 function more(){
  if(last>=results.length)return;
  const end=Math.min(last+120,results.length);
  for(;last<end;last++){
   const item=results[last],b=document.createElement('button');
   b.type='button';b.dataset.index=last;b.title=':'+item.tags[0]+':';b.textContent=item.glyph;
   b.setAttribute('aria-label',b.title);
   if(match){const label=document.createElement('span');label.textContent=b.title;b.append(label);b.setAttribute('aria-selected',String(last===selected))}
   grid.append(b);
  }
 }
 function filter(term){
  term=term.toLowerCase().trim().replaceAll(':','').replaceAll(' ','_');
  const list=group?entries.filter(e=>e.group===group):entries;
  if(term){
   const start=[],rest=[];
   for(const e of list){
    if(e.tags.includes(term))start.unshift(e);
    else if(e.tags.some(t=>t.startsWith(term)))start.push(e);
    else if(!match&&e.tags.some(t=>t.includes(term)))rest.push(e);
   }
   results=match?start.slice(0,6):start.concat(rest);
  }else results=group?list:common.map(g=>entries.find(e=>e.glyph===g)).filter(Boolean).concat(list.filter(e=>!common.includes(e.glyph)));
  if(!results.length&&match){close();return;}
  last=selected=0;grid.textContent=results.length?'':'No matches';more();grid.scrollTop=0;position();
 }
 function insert(item){
  const start=match?.start??input.selectionStart,end=match?.end??input.selectionEnd;
  if(!item||input.maxLength>0&&input.value.length-end+start+item.glyph.length>input.maxLength)return;
  close();input.setRangeText(item.glyph,start,end,'end');input.focus({preventScroll:true});
  input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 button.onclick=async()=>{
  if(panel){close();return}
  await load();if(!input.isConnected)return;
  group='';show(false);filter('');
 };
 input.addEventListener('focus',load,{once:true});
 input.addEventListener('input',async e=>{
  if(e.isComposing)return;
  const value=input.value.slice(0,input.selectionStart),m=value.match(/:([a-z0-9_+-]{1,60})(:?)$/i);
  if(!m){close();return;}
  await load();if(!input.isConnected||value!==input.value.slice(0,input.selectionStart)||document.activeElement!==input)return;
  const tag=m[1].toLowerCase(),range={start:m.index,end:value.length};
  if(m[2]){close();if(codes.has(tag)){match=range;insert({glyph:codes.get(tag)})}return}
  if(!match)show(true);
  match=range;group='';filter(tag);
 });
 input.addEventListener('keydown',e=>{
  if(!match||!panel||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='Enter'||e.key==='Tab'){
   e.preventDefault();e.stopPropagation();insert(results[selected]);return;
  }
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();e.stopPropagation();selected=(selected+(e.key==='ArrowUp'?-1:1)+results.length)%results.length;
   [...grid.children].forEach((b,i)=>b.setAttribute('aria-selected',String(i===selected)));
   grid.children[selected].scrollIntoView({block:'nearest'});
  }else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))close();
 });
 input.addEventListener('click',close);
 input.form?.addEventListener('submit',()=>{
  if(match&&panel&&input.value.slice(match.start,match.end).length>=4)insert(results[selected]);
  if(codes)input.value=input.value.replace(/:([a-z0-9_+-]+):/gi,(s,k)=>codes.get(k.toLowerCase())||s);
  close();
 },{capture:true});
}
