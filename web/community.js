import {safeLevels,safeTier,safeLimit} from './clan-safe.js';
import {features} from './level-access.js';
import {emojiInput} from './emojis.js';
import {clanIcon} from './clan-frames.js';
import {designer,bannerStyle,bannerPath,trim} from './clan-designer.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {compactStat} from './display-numbers.js';
import {cardFace} from './card-print.js';
import {playRewardParticles,rewardParticles} from './reward-panel.js';

const clanLevel=features.clans.level;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeArt='<img class="safe-art" src="/community-art/safe.png" alt="">';
const icon=name=>name==='safe'?safeArt:name==='mail'?'<img class="gd-ui-icon" src="/interface-art/friends/messages.png" alt="">':name==='gem'?'<img class="gd-ui-icon" src="/assets/packs/gem.png" alt="Gems">':
 name==='shield'||name==='clock'?`<img class="gd-ui-icon" src="/community-art/${name}.${name==='shield'?'webp':'png'}" alt="">`:ico(name);
const label=(n,key)=>`<span class="club-value" title="${n.toLocaleString('en-US')}">${icon(key)} ${compactStat(n)}</span>`;
const action=(key,text,art,primary=false,attr='')=>`<button type="button" class="${primary?'primary':'outline'}" data-act="${key}" ${attr}>${art?icon(art):''}${text}</button>`;
const tab=(key,text,art,on)=>action('tab','<span class="club-tab-title">'+(key==='safe'?gdText(text):text)+'</span>',art,on,`data-tab="${key}" aria-pressed="${on}"`);
const nametag=m=>`<button type="button" class="member-link" data-ranked-profile="${esc(m.id)}" data-profile-source="social">${esc(m.name)} ${ico('right')}</button>`;
const reward=r=>`<span class="prize">${r.xp?label(r.xp,'playerXp'):''}${r.gems?label(r.gems,'gem'):''}${r.keys?label(r.keys,'demonKey'):''}</span>`;
function showClaim(board,sound,{paid,bonus={}},quest,period){
 const drops=[
  [paid.xp,bonus.deferred?'XP after tutorial':'Player XP','/assets/ui/player-xp.webp',period==='weekly'?'gdAchievement':'gdBonus'],
  [paid.gems,'Diamonds','/assets/packs/gem.png','gdShards'],
  [paid.keys,'Demon Keys','/arcade-art/room/GJ_bigKey.png','gdDemonKey']
 ].filter(([amount])=>amount>0);
 if(!drops.length)return;
 const box=document.createElement('dialog');
 box.className='quest-receipt gd-reward-box';
 box.setAttribute('aria-labelledby','claimTitle');
 const title=quest?'Quest complete!':'Clan rewards!';
 const details=quest?`<img src="${cardFace(quest.rank===5?'Hard Demon':quest.difficulty)}" alt="">
  <div><small>${period==='weekly'?'Weekly':'Daily'} · ${esc(quest.difficulty)}</small>${esc(quest.name)}</div>`:
  icon('shield')+'Daily gift · Clan level '+bonus.tier;
 const extras=[
  ['Lv '+bonus.level+' · +'+bonus.percent+'% XP',bonus.xp,0],
  ['Lv '+bonus.level+' · +'+(bonus.gemPercent??bonus.percent)+'% diamonds',0,bonus.gems],
  [bonus.clanXp?'Clan bonus':'Clan Safe',bonus.clanXp,bonus.clanGems]
 ].filter(([,xp,gems])=>xp||gems).map(([name,xp,gems])=>`<div><span>${name}</span><b>${[
  xp?'+'+xp+' XP':'',gems?'+'+gems+' '+icon('gem'):''
 ].filter(Boolean).join(' · ')}</b></div>`).join('');
 box.innerHTML=`<h2 id="claimTitle">${gdText(title,'gold')}</h2><div class="claim-source">${details}</div>
  <div class="claim-drops">${drops.map(([amount,label,art],i)=>`<div style="--delay:${i*170}ms">
   <img alt="" src="${art}"><strong>+${amount.toLocaleString('en-US')}</strong>${label}</div>`).join('')}</div>
  ${extras?'<div class="claim-extras"><strong>Bonuses included</strong>'+extras+'</div>':''}
  <button type="button" class="primary" autofocus>${gdText('Continue')}</button>${rewardParticles}`;
 document.body.append(box);box.showModal();
 const stop=playRewardParticles(box.querySelector('canvas'),'clear');
 const active=()=>box.open&&board.open&&!document.hidden;
 const timers=drops.map(([,,,cue],i)=>setTimeout(()=>{
  if(active())sound?.playGameReady?.(cue,{level:i ? .42 : .54},active);
 },100+i*170));
 const close=()=>box.close();
 box.querySelector('button').onclick=close;
 board.addEventListener('close',close,{once:true});
 box.onclose=()=>{
  board.removeEventListener('close',close);timers.forEach(clearTimeout);stop();box.remove();
  if(board.open)board.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
}
const roleNames={member:'Member',trusted:'Trusted member',moderator:'Moderator',coowner:'Co-owner',owner:'Owner'};
const rank=r=>Object.keys(roleNames).indexOf(r);
const permissions={
 member:'Read and send messages, view the roster, collect benefits and leave.',
 trusted:'All member permissions, plus inviting players.',
 moderator:'Invite, kick or ban lower ranks and moderate chat.',
 coowner:'Manage lower ranks, settings, banners, frames and member slots.',
 owner:'Full control, including changing the clan icon, naming co-owners, transferring ownership and disbanding an empty clan.'
};
const modes={public:'Public',invite:'Invite only',private:'Private'};
const byRequest=config=>config.visibility==='public'&&config.joinMode==='request';
const reviewOptions={moderator:'Moderators and up',coowner:'Co-owners and up',owner:'Owner only'};
const minima={level:'Player level',elo:'Arena Elo',power:'Card power',tower:'Tower level'};
const badge=t=>`<span class="tier-medal"><img src="/community-art/benefits.png" alt="">${gdText(t,'gold')}</span>`;
const numbers=c=>`<div class="club-stats"><span>${icon('players')}${c.count} / ${c.capacity}</span>
 <span>${icon('pvp')}${compactStat(c.total.elo)} Elo</span><span>${icon('playerXp')}Lvl ${compactStat(c.total.level)}</span>
 <span title="${c.total.power.toLocaleString()}">${icon('battle')}${compactStat(c.total.power)} power</span></div>`;
const hero=(c,preview=false)=>`<article class="club-hero" data-banner="${esc(c.config.banner)}" style="--banner-tint:${esc(c.config.color||'#2847ac')};${esc(bannerStyle(c.design))}">
 <img src="${clanIcon(c.design.icon)}" alt="Clan icon">
 <div><small>${modes[c.config.visibility]}${byRequest(c.config)?' · Approval required':''}${c.invited&&!c.requestId?' · Invited':''}</small><h3>${esc(c.name)}</h3>
 ${c.config.motto?'<b class="clan-motto">'+esc(c.config.motto)+'</b>':''}${c.config.description&&!preview?'<p>'+esc(c.config.description)+'</p>':''}${numbers(c)}</div>
 <button class="benefit-link" type="button" ${preview?'disabled':'data-act="benefits"'} data-id="${c.id}">${gdText('Benefits')}${badge(c.tier)}</button>${trim(c.design.frame)}</article>`;
const flag=c=>c.design.image?action('flag-banner','Report banner',null,false,`data-id="${c.design.image}"`):'';
const empty=text=>`<div class="club-empty">${icon('shield')}<h3>${gdText(text,'gold')}</h3></div>`;
const cooldownNote='<p class="clan-cooldown">Clan access returns in <time data-wait></time>. Leaving, removal or a ban starts a 48-hour wait.</p>';
const warning=' Leaving, being kicked or banned starts a 48-hour wait to join or create any clan.';
const percent=(n,total)=>Math.min(100,Math.floor(100*n/Math.max(1,total)));
const bar=(name,n,goal)=>`<div class="quest-goal"><span>${esc(name)}</span><b title="${n.toLocaleString()} / ${goal.toLocaleString()}">${compactStat(n)} / ${compactStat(goal)}</b>
 <div><i style="width:${percent(n,goal)}%"></i></div></div>`;
// Only these game routes are valid destinations. Never navigate to a URL
// supplied by a quest response or start an activity on the player's behalf.
const destinations=new Map();
for(const [keys,place,route] of [
 ['time xp activeDays moves strike pulse guard break ko campaign clean counter closer rainbow','Campaign','battle/campaign'],
 ['arena','Arena','battle/arena'],['army armyKills series chapters','Army','battle/army'],
 ['taps coins','Coin Mine','economy/mine'],['mana gems stars','Kingdom','kingdom'],
 ['packs prints foil creators colors constellation','Coin Packs','gacha/packs'],
 ['demon','Demon Banners','gacha'],['merge','Merge Station','gacha/merge'],
 ['feed','Card Feeding','battle/training/feed'],['faces stacks peak','Level Difficulty','battle/training/spike'],
 ['drill perfect rotation precision duo','Training Drills','battle/training/drills'],
 ['wordle','Geometry Wordle','battle/arcade/wordle'],['krillion','GDKrillion','battle/arcade/fun'],
 ['trilogy','Army trilogies','battle/army'],['suika','Level Difficulty','battle/training/spike'],
 ['sawClears','Saw Run','battle/training/saw'],['portalClears','Portal of Confusion','battle/training/endurance'],
 ['saw','Saw Run','battle/training/saw'],['endurance','Portal of Confusion','battle/training/endurance'],
 ['minesweeper unmarked','Minesweeper','battle/arcade/minesweeper'],
 ['nonogram gallery','Nonogram','battle/arcade/nonogram'],
 ['puzzles','Puzzle Games','battle/arcade/puzzle'],
 ['arcade remix clear keys tour halfway','Geometry Dash','battle/arcade/geometry-dash']
])for(const key of keys.split(' '))destinations.set(key,{place,route});

export function questDestination(goal){
 return destinations.get(goal.remaining||goal.key);
}
function questSteps(q){
 const steps=q.goals.map(g=>{
  const done=g.value>=g.target,where=questDestination(g);
  const jump=done||q.locked||!where?'':action('visit','Take me there','right',false,
   `data-key="${esc(g.remaining||g.key)}" title="Open ${where.place}" aria-label="Take me there — ${where.place}"`);
  return `<div class="quest-step" data-done="${done}">${bar(g.label,g.value,g.target)}${jump}</div>`;
 }).join('');
 const claim=q.locked?action('locked','Limit reached','lock',false,'disabled'):q.ready?
  action('claim',q.claimed?'Claimed':gdText('Claim'),q.claimed?'check':null,!q.claimed,
   `data-quest="${esc(q.id)}" ${q.claimed?'disabled':''}`):'';
 const refresh=q.refreshAt==null?'':action('reroll','<span>Refresh</span>','retry',false,
  `data-quest="${esc(q.id)}" title="Replace only this quest at the same difficulty" aria-label="Refresh ${esc(q.name)}"`);
 return `<article class="quest-card" data-rank="${q.rank}" data-ready="${q.ready}" data-claimed="${q.claimed||q.locked}">
  <div class="quest-face"><img src="${cardFace(q.rank===5?'Hard Demon':q.difficulty)}" alt="">${esc(q.difficulty)}</div>
  <div class="quest-heading"><h3>${esc(q.name)}</h3>${reward(q.reward)}${refresh}</div>
  <div class="quest-objectives"><div>${steps}</div>${claim}</div></article>`;
}
function questList(data,page){
 const {list,reset,claimed,limit}=data.quests[page];
 const tip=claimed>=limit?'All rewards claimed for this '+(page==='weekly'?'week':'day')+'!':
  page==='weekly'?'Claim any 2 of 3. A battle turn, mine tap or game counts toward a play day.':
  '<span data-refresh-stock></span>';
 return `<div class="quest-reset">${icon('clock')} Resets <time data-reset="${reset}"></time>
  <b>${claimed} / ${limit} claimed</b></div>
  <p class="quest-tip">${tip}</p>
  <div class="quest-list">${list.map(questSteps).join('')}</div>`;
}
function joinButton(c,data){
 if(c.id===data.clan?.id)return action('home','My clan','right',true);
 if(data.clan)return '';
 if(c.requestId)return `<b class="club-pending">${icon('clock')} Pending</b>`+action('withdraw','Withdraw',null,false,`data-id="${c.id}"`);
 const reason=data.cooldown?'On cooldown':c.count>=c.capacity?'Full':!c.invited&&c.config.visibility!=='public'?'Invite only':
  data.level<clanLevel?'Level '+data.level+' / '+clanLevel:c.missing?.length?'Requirements unmet':'';
 const request=byRequest(c.config);
 return action(request?'request':'join',reason||(request?'Request to join':c.invited?'Accept invite':'Join'),reason?'lock':request?'mail':null,!reason,
  `data-id="${c.id}" ${reason?'disabled':''}`);
}
function browse(data,q){
 return `${!data.clan&&data.cooldown?cooldownNote:''}<form data-form="search" class="club-find"><label class="community-search">${icon('search')}<input name="q" aria-label="Find a clan" value="${esc(q)}" maxlength="40" placeholder="Find a clan"></label>
  <button class="primary">Search</button></form>
  <div class="club-cards">${data.list.map(c=>`<div>${hero(c)}<div class="club-entry">
   <span>${Object.keys(minima).filter(k=>c.config[k]).map(k=>'<span class="'+(c.missing?.includes(k)?'club-unmet':'')+'">'+minima[k]+' '+compactStat(c.config[k])+'+</span>').join(' · ')||(data.level<clanLevel?'Unlocks at level '+clanLevel:byRequest(c.config)?'':c.config.visibility==='public'?'Open to join':'Invitation required')}</span>
   ${flag(c)}${c.invited&&!data.clan&&!c.requestId?action('dismiss','Decline',null,false,`data-id="${c.id}"`):''}${joinButton(c,data)}
  </div></div>`).join('')||empty(q?'No matching clans':'No clans yet')}</div>`;
}
function joinQueue(c){
 if(!c.requests)return '';
 const count=c.requests.length,full=c.count>=c.capacity;
 return `<section class="club-form club-requests" aria-label="Join requests">
  <h3>${icon('mail')} ${gdText('Join requests','gold')} <span>${count}</span></h3>
  ${!count?'<p>No pending requests.</p>':full?'<p>Clan full. Free a slot to accept a request.</p>':''}
  ${c.requests.map(m=>`<article>
   <div>${nametag(m)}<small>Lvl ${m.level} · ${m.elo} Elo · ${compactStat(m.power)} power · Tower ${m.tower}</small></div>
   <div>${action('decline','Decline','cross',false,`data-id="${m.requestId}"`)}
   ${action('approve','Accept','check',true,`data-id="${m.requestId}" ${full?'disabled':''}`)}</div>
  </article>`).join('')}</section>`;
}
function members(c){
 return `<div class="club-roster">${c.members.map(m=>`<article><div>${nametag(m)}<small>${esc(roleNames[m.role])}</small></div>
  <span>${icon('playerXp')} Lvl ${m.level}</span><span>${icon('pvp')} ${m.elo} Elo</span>
  <span title="${m.power.toLocaleString()}">${icon('battle')} ${compactStat(m.power)} power</span>
  ${rank(c.role)>=2&&rank(m.role)<rank(c.role)?action('manage','Manage','settingsCog',false,`data-id="${m.id}"`):''}
 </article>`).join('')}</div>`;
}
const safeAssets={health:'/card-art/heart.webp',attack:'/card-art/sword.webp',luck:'/reward-media/gacha-luck.webp',merge:'/assets/ui/merge-cards.png'};
const safeSymbol=key=>safeAssets[key]?`<img src="${safeAssets[key]}" alt="">`:icon(key==='training'?'buildTools':key);
const safeMax=(coins,goal)=>coins<goal?coins:goal;
function safeSheet(c,w){
 const total=BigInt(c.safeCoins),tier=safeTier(total),next=safeLevels[tier],coins=BigInt(Math.floor(w.coins));
 const upcoming=safeLevels.slice(tier,tier+3);
 const active=safeLevels.slice(0,tier).filter((item,i)=>!safeLevels.slice(i+1,tier).some(l=>l.icon===item.icon));
 return `<div class="safe-sheet">
  <section class="safe-header">
   <div class="safe-mark">${safeArt}${gdText('Clan Safe','gold')}</div>
   <div class="safe-meter"><h3>${gdText(next?'Level '+tier:'Max level','gold')}<span>${icon('coin')} ${total.toLocaleString('en-US')}</span></h3>
   ${next?bar('Next level',Number(total),Number(next.goal)):'All benefits unlocked'}
   ${w.nextKeyAt?`<span class="safe-key">${icon('demonKey')} Next key in <b data-key-left></b></span>`:''}</div>
  </section>
  ${next?`<form class="safe-form" data-form="deposit">
   <label for="safeCoins">${icon('coin')} ${compactStat(w.coins)} available</label>
   <input id="safeCoins" name="amount" autocomplete="off" inputmode="numeric" placeholder="Whole coins" maxlength="23" required>
   <button type="button" class="outline" data-act="fill-safe" title="Contribute up to the next level" data-amount="${safeMax(coins,next.goal-total)}">Fill goal</button>
   <button class="primary" type="submit" ${coins<1n?'disabled':''}>${icon('coin')} Contribute</button>
  </form>
  <div class="safe-road">${upcoming.map(({name,icon:key,goal},i)=>`<article class="safe-step">
    <h3>${gdText('Level '+(tier+i+1),i?'white':'gold')} <small>${['Next','Later',icon('lock')+' Locked'][i]}</small></h3>
    <div class="safe-perk">${safeSymbol(key)}<b>${esc(name)}</b></div>
    <div class="safe-price">${icon('coin')}${compactStat(Number(goal))}</div></article>`).join('')}</div>`:''}
  ${tier?`<details class="safe-active" ${next?'':'open'}><summary>Active benefits · ${active.length}</summary><div>${active.map(({icon:key,name})=>`<span>${safeSymbol(key)} ${esc(name.replace(/\d+% → /,'+'))}</span>`).join('')}</div></details>`:
  '<p>Everyone in the clan can contribute. Each reward applies to all current members.</p>'}
 </div>`;
}
function benefitSheet(c,tiers,own,day){
 return `<div class="benefit-head">${action(own?'home':'back','Back','left')}<h3>${esc(c.name)} · Clan benefits</h3>
 ${own&&c.tier>0?action('collect',c.claimed?'Collected':'Collect daily','claim',!c.claimed,`data-day="${day}" ${c.claimed?'disabled':''}`):''}</div>
 <div class="benefit-grid">${tiers.map((t,i)=>`<article data-unlocked="${c.tier>=i}" data-active="${c.tier===i}">
 <h3>${badge(i)}${gdText('Level '+i,'gold')}<small>${c.tier===i?'Active':c.tier>i?'Reached':'Locked'}</small></h3>
 <div class="club-stats"><span>${icon('playerXp')} +${t.xp}% XP</span><span>${icon('coin')} +${t.coins}% coins</span><span>${icon('battle')} +${t.boost}% card power</span></div>
 <div class="benefit-daily">${i?'Daily '+reward({keys:t.keys,gems:t.gems}):'Free on joining'}</div>
 ${i?['elo','level','power'].map(k=>bar('Total '+({elo:'Elo',level:'levels',power:'base power'})[k],k==='power'?(c.total.basePower??c.total.power):c.total[k],t[k])).join(''):'<p>Every member gets these bonuses automatically.</p>'}
 </article>`).join('')}</div>
 <p>All three totals must meet the target. Only the current tier applies. Daily gifts reset at 00:00 UTC and can be claimed once per player.</p>`;
}
function missions(c){
 return `<p class="clan-hint">Play together to fill each goal. Everyone in the clan gets the reward automatically, even offline.</p>
 ${c.missions.every(m=>m.completedAt)?'<p>All clan relays complete!</p>':''}
 ${c.missions.filter(m=>!m.completedAt).map(m=>`<section class="club-form clan-mission"><div><h3>${gdText(m.title,'gold')}</h3>${reward(m.reward)}</div>
 <b>${m.locked?'Complete '+esc(m.requires)+' to unlock':'In progress'}</b>
 ${m.goals.map(g=>g.label==='Time in rhythm games'?bar('Minutes in rhythm games',Math.floor(g.value/60000),180):bar(g.label,g.value,g.target)).join('')}</section>`).join('')}
 <p>Only play while you’re in this clan counts. Each quest pays once.</p>`;
}
function clanForm(c,level){
 const config=c?.config||{visibility:'public'},edit=!!c;
 const gated=byRequest(config),locked=gated&&config.reviewRole==='owner'&&c.role!=='owner';
 const accessLocked=locked?'disabled':'';
 return `<form data-form="${edit?'settings':'create'}" class="club-form">
 <div class="club-fields">${edit?'':'<label>Clan name<input name="name" placeholder="3 to 24 characters" minlength="3" maxlength="24" required></label>'}
 <label>Access<select name="visibility" ${accessLocked}>${Object.entries(modes).map(([v,title])=>`<option value="${v}" ${v===config.visibility?'selected':''}>${title}</option>`).join('')}</select></label>
 <label data-public-join ${config.visibility==='public'?'':'hidden'}>Joining
  <select name="joinMode" ${locked||config.visibility!=='public'?'disabled':''}>
   <option value="open">Anyone can join</option><option value="request" ${gated?'selected':''}>Request to join</option>
  </select></label>
 <label class="club-wide" data-reviewers ${gated?'':'hidden'}>Who reviews requests?
  <select name="reviewRole" ${locked||!gated?'disabled':''}>${Object.entries(reviewOptions).map(([v,title])=>`<option value="${v}" ${v===(config.reviewRole||'coowner')?'selected':''}>${title}</option>`).join('')}</select>
  <small>${locked?'Only the owner can change these access settings.':'Reviewers get notified and can accept or decline in My clan. Invited players need approval too.'}</small></label>
 <label class="club-wide">Motto<input name="motto" maxlength="80" value="${esc(config.motto)}" placeholder="Your clan's rallying cry"></label>
 <label class="club-wide">Description<textarea name="description" maxlength="300" rows="2" placeholder="Tell players about your clan">${esc(config.description)}</textarea></label>
 <p class="club-wide">Public and invite-only clans appear in search. Only members and invited players can see private clans.</p></div>
 <h3>${gdText('Entry requirements','gold')}</h3>
 <div class="club-fields club-min">${Object.entries(minima).map(([k,title])=>`<label>${title}<input type="number" name="${k}" min="0" step="1" value="${config[k]||0}" required></label>`).join('')}</div>
 <div class="club-price">${edit?'':label(1500,'gem')+label(100000000,'coin')+label(3,'demonKey')}
 <button class="primary" ${level<clanLevel&&!edit?'disabled':''}>${gdText(edit?'Save settings':level<clanLevel?'Unlocks at level '+clanLevel:'Create clan')}</button></div>
 ${edit?'':'<p>Start with 10 member slots. The creation fee is paid from your game wallet.</p>'}</form>`;
}
function settingsPage(data){
 const c=data.clan,r=rank(c.role);
 return `${r>=3?action('style','Clan icon, banner and frames','paintbrush',true)+clanForm(c,data.level):''}
 <section class="club-form"><h3>${gdText('Member slots','gold')} ${c.count} / ${c.capacity}</h3>
 ${r>=3&&c.expand?action('expand','Add '+c.expand.slots+' · '+label(c.expand.gems,'gem'),'addCopy',true):''}
 <p>Owners and co-owners pay from their own gems. Each 10 slots costs 1K, 2K, 3K, then 5K. After 50, each slot costs 7K. Maximum 150.</p></section>
 <section class="club-form"><h3>${gdText('Clan roles','gold')}</h3>${Object.entries(permissions).map(([role,why])=>`<p><b>${roleNames[role]}</b> · ${why}</p>`).join('')}
 ${action('leave',r===4?'Disband clan':'Leave clan','exit',false,r===4&&c.count>1?'disabled':'')}
 ${r===4&&c.count>1?'<p>Transfer ownership before leaving.</p>':''}</section>`;
}
function manage(c,m){
 const above=rank(c.role);
 return `<section class="club-form">${action('home','Back','left')}<h3>${esc(m.name)} · ${roleNames[m.role]}</h3>
 ${above>=3?Object.keys(roleNames).slice(0,above).map(role=>`<div class="permission-row">${action('role',roleNames[role],null,role===m.role,`data-role="${role}" ${role===m.role?'disabled':''}`)}<span>${permissions[role]}</span></div>`).join(''):''}
 <footer>${action('kick','Kick','exit')}${action('ban','Ban','lock')}${above===4?action('transfer','Transfer ownership','crown'):''}</footer></section>`;
}
function costRow({gems,keys,coins}){
 const prices=[[gems,'gem','gems'],[coins,'coin','coins'],[keys,'demonKey','Demon Keys']]
  .filter(([amount])=>amount).map(([amount,key,name])=>`<span title="${name}">${icon(key)}${key==='coin'?compactStat(amount):amount.toLocaleString('en-US')}<span class="gd-text-label"> ${name}</span></span>`);
 return `<div class="confirm-cost">${prices.length?prices.join(''):'Free'}</div>`;
}
function confirmAction(text,{required='',title='Confirm',art='shield',accept='Confirm',cost,preview}={}){
 return new Promise(resolve=>{
  const box=document.createElement('dialog');
  box.className='gd-list-board community-dialog club-confirm';
  box.setAttribute('aria-labelledby','clubConfirmTitle');
  box.innerHTML=`<form method="dialog"><h2 id="clubConfirmTitle">${icon(art)}${gdText(title,'gold')}</h2>
   ${cost?costRow(cost):''}${text?`<p>${esc(text)}</p>`:''}
   ${required?`<label>Type ${esc(required)} to confirm<input autocomplete="off" required></label>`:''}
   <footer><button type="button" class="outline" value="cancel" autofocus>${icon('cross')}Cancel</button>
   <button type="submit" class="primary" value="yes">${icon('check')}${esc(accept)}</button></footer></form>`;
  if(preview)box.querySelector('h2').after(preview);
  box.querySelector('[value=cancel]').onclick=()=>box.close('cancel');
  box.onclose=()=>{const ok=box.returnValue==='yes'&&(!required||box.querySelector('input').value===required);box.remove();resolve(ok);};
  box.querySelector('input')?.addEventListener('input',e=>e.target.setCustomValidity(e.target.value===required?'':'Enter the exact clan name.'));
  document.body.append(box);box.showModal();
 });
}
export function openCommunity(panel,call,sound){
 if(document.querySelector('#gameCommunity[open]'))return;
 const box=document.createElement('dialog'),quests=panel==='quests';
 box.id='gameCommunity';box.className='gd-list-board community-dialog';
 box.setAttribute('aria-label',quests?'Quests':'Clans');
 box.innerHTML=`<header><h2>${quests?'<span class="quest-scroll"></span>':icon('shield')}${gdText(quests?'Quests':'Clans')}</h2>
 <small>${quests?'Challenge board':'Clan hall'}</small><button type="button" class="iconbtn" data-act="close" aria-label="Close">${ico('x')}</button></header>
 <nav class="community-tools"></nav><div class="community-content">Loading…</div>
 <footer><span role="status"></span>${quests?'<span class="quest-scale"></span>':action('refresh','Refresh','retry')}</footer>`;
 document.body.append(box);box.showModal();
 const $=s=>box.querySelector(s),content=$('.community-content'),notice=$('[role=status]');
 let release,missionPoll=0;
 let data,page=quests?'daily':'',lastPage='',q='',target,member,busy=false,chatLoading=false,nextPoll=0,deadline=0,receivedAt=0,chatVersion=0;
 const fail=e=>{notice.textContent=e.message;sound?.playGameReady?.('buildError',{level:.7});};
 function paint(){
  release?.();release=null;
  const c=data.clan;
  const tabs=quests?[['daily','Daily','clock'],['weekly','Weekly','achievements']]:
   [...(c?[['home','My clan','shield'],['missions','Quests','achievements'],['chat','Chat','mail'],['benefits','Benefits','star'],['shop','Clan Shop','musicOn'],['safe','Clan Safe','safe'],['settings','Settings','settingsCog']]:[]),
    ['browse','Search','search'],...(!c?[['create','Create','addCopy']]:[]),...(data.reports?.length?[['reports','Reports','info']]:[])];
  if(!tabs.some(([key])=>key===page)&&!['manage','detail'].includes(page)&&!(page==='style'&&c&&rank(c.role)>=3))page=tabs[0][0];
  $('nav').innerHTML=tabs.map(([id,title,art])=>tab(id,title,art,page===id||page==='style'&&id==='settings')).join('');
  if(quests){
   content.innerHTML=questList(data,page);
   const board=data.quests[page];
   $('.quest-scale').textContent='Lv '+board.level+' · +'+board.bonus+'% XP · +'+(board.gemBonus??board.bonus)+'% diamonds';
  }
  else if(page==='browse')content.innerHTML=browse(data,q);
  else if(page==='create')content.innerHTML=data.cooldown?cooldownNote:clanForm(null,data.level);
  else if(page==='reports')content.innerHTML=data.reports.map(r=>`<section class="club-form"><h3>${esc(r.name)} · ${r.flags} reports</h3>
   <img class="flagged-clan" alt="Reported banner" src="${bannerPath(r.image)}">
   ${action('clear-report','Dismiss report',null,false,`data-id="${r.image}"`)}
   ${action('ban-clan','Ban clan','lock',false,`data-id="${r.image}"`)}</section>`).join('');
  else if(page==='detail')content.innerHTML=benefitSheet(target,data.tiers,false);
  else if(!c){page='browse';paint();return;}
  else if(page==='style')release=designer(content,c,hero,confirmAction,v=>run('customize',v,'home','Clan style saved.'),fail);
  else if(page==='shop'){
   const access=data.level>=features.soon.level;
   content.innerHTML=`<section class="club-form clan-stores"><h3>${gdText('Clan Shop','gold')}</h3>
    <button class="outline" data-act="rhythm-store" ${access?'':'disabled'}>
    <img src="/interface-art/music-note.png" alt=""><span>${gdText('Rhythm Shop')}
    <small>${access?'3 shared offers · Restocks every 3 days':'Unlocks at level 15'}</small></span>${icon('right')}</button>
    <p>Spend your own Rhythm Tokens. Everyone in ${esc(c.name)} sees the same offers and remaining stock.</p></section>`;
  }
  else if(page==='missions'){content.innerHTML=missions(c);missionPoll=Date.now()+20000;}
  else if(page==='home')content.innerHTML=hero(c)+joinQueue(c)+
    (rank(c.role)>=3?action('style','Customize clan','paintbrush',true):flag(c))+
    (rank(c.role)>=1?'<form class="club-find" data-form="invite"><input name="player" required maxlength="64" placeholder="Discord username or player ID" aria-label="Invite player"><button class="primary">Invite</button></form>':'')+members(c);
  else if(page==='safe')content.innerHTML=safeSheet(c,data.safeWallet);
  else if(page==='benefits')content.innerHTML=benefitSheet(c,data.tiers,true,data.day);
  else if(page==='manage')content.innerHTML=manage(c,member);
  else if(page==='settings')content.innerHTML=settingsPage(data);
  else if(page==='chat'){
   content.innerHTML=`<div class="club-chat" role="log" aria-live="polite"></div>
    <form data-form="chat" class="club-find"><input name="message" required maxlength="240" placeholder="Message your clan" aria-label="Message"><button class="primary">Send</button></form>`;
   nextPoll=0;if(!busy)poll();
  }
  if(!quests&&c?.tier>0&&!c.claimed){
   for(const button of box.querySelectorAll('[data-tab=benefits], [data-act=collect], [data-act=benefits]')){
    if(button.disabled||button.dataset.act==='benefits'&&button.dataset.id!==String(c.id))continue;
    button.classList.add('daily-available');
    button.insertAdjacentHTML('beforeend','<img class="daily-bang" alt="Daily gift available" src="/assets/ui/new-alert.webp">');
   }
  }
  for(const field of content.querySelectorAll('[name=motto],[name=description],[name=message]'))emojiInput(field);
  deadline=Number($('time')?.dataset.reset||0);
  if(page!==lastPage)content.scrollTop=0;
  lastPage=page;
  tick();
 }
 function history(rows){
  const log=$('.club-chat');
  if(!log)return;
  const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<44;
  const key=JSON.stringify(rows.map(row=>[row.id,row.sent,row.body]));
  if(log.dataset.key===key)return;
  log.dataset.key=key;
  log.innerHTML=rows.map(row=>`<article>${nametag({name:row.name,id:row.player})}<small>${new Date(row.sent).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>
    ${rank(data.clan.role)>=2?action('remove-message','Remove','trash',false,`data-id="${row.id}"`):''}<p>${esc(row.body)}</p></article>`).join('')||'<p>Welcome to your clan chat! Send the first message.</p>';
  if(bottom)log.scrollTop=log.scrollHeight;
 }
 async function poll(){
  if(busy||chatLoading||page!=='chat'||!box.open||document.hidden)return;
  const version=chatVersion;
  chatLoading=true;nextPoll=Date.now()+7000;
  try{const response=await call({panel,op:'chat',clan:data.clan.id});if(!busy&&page==='chat'&&version===chatVersion)history(response.chat);}
  catch(e){if(page==='chat'&&version===chatVersion)notice.textContent=e.message;}
  finally{chatLoading=false;}
 }
 const serverTime=()=>data?.serverNow!=null?data.serverNow+performance.now()-receivedAt:Date.now();
 function tick(){
  if(!box.open||document.hidden||busy)return;
  if(page==='chat'&&Date.now()>=nextPoll)poll();
  if(page==='missions'&&Date.now()>=missionPoll){missionPoll=Date.now()+20000;run()}
  if(!quests){
   const counter=$('[data-key-left]');
   if(page==='safe'&&counter){
    const left=Math.max(0,Math.ceil((data.safeWallet.nextKeyAt-serverTime())/1000));
    counter.textContent=[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':');
    if(!left&&Date.now()>=nextPoll&&!$('#safeCoins')?.value){nextPoll=Date.now()+10000;run();}
   }
   const wait=$('[data-wait]');
   if(wait){
    const left=Math.ceil((data.cooldown.untilMs-serverTime())/1000);
    if(left<=0){if(Date.now()>=nextPoll){nextPoll=Date.now()+7000;run()}return}
    wait.textContent=Math.floor(left/3600)+'h '+Math.floor(left/60)%60+'m '+left%60+'s';
   }
   return;
  }
  if(!deadline)return;
  const now=serverTime();
  const secs=Math.max(0,Math.ceil((deadline-now)/1000));
  const days=Math.floor(secs/86400);
  $('time').textContent='in '+(days?days+'d ':'')+Math.floor(secs/3600)%24+'h '+Math.floor(secs/60)%60+'m '+secs%60+'s';
  const stock=$('[data-refresh-stock]');
  if(stock){
   const left=Math.max(0,Math.ceil((data.quests.daily.refreshAt-now)/1000));
   const clock=[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':');
   const label=left?'Refresh 0/1 · Next in '+clock:'Refresh 1/1 · Replace one quest every 6 hours.';
   if(stock.textContent!==label)stock.textContent=label;
   for(const button of box.querySelectorAll('[data-act="reroll"]'))button.disabled=left>0;
  }
  if(!secs){deadline=0;run();}
 }
 async function run(op='read',values={},goto='',message=''){
  if(busy)return;
  const claiming=op==='claim',quest=claiming&&quests?data.quests[page].list.find(row=>row.id===values.quest):null;
  const safeBefore=op==='deposit'?safeTier(data.clan.safeCoins):0;
  busy=true;chatVersion++;notice.textContent='';box.setAttribute('aria-busy','true');
  try{
   const response=await call({panel,op,q,clan:data?.clan?.id,...values});
   if(!box.open)return;
   if(op==='chat'){
    history(response.chat);
    const field=$('[name=message]');
    if(field){if(field.value===values.message)field.value='';field.focus();}
   }else{
    data=response;receivedAt=performance.now();
    if(goto)page=goto;
    paint();
    if(claiming&&response.paid)showClaim(box,sound,response,quest,page);
    if(op==='deposit'){
     const tier=safeTier(data.clan.safeCoins),unlocked=tier>safeBefore;
     if(unlocked)message='Clan Safe reached Level '+tier+'!';
     sound?.playGameReady?.(unlocked?'gdUnlocked':'gdCoinCollect',{level:.5});
    }else if(['join','create','expand','customize','refresh','approve','request'].includes(op)){
     sound?.playGameReady?.(op==='join'||op==='create'?'gdUnlocked':'gdUpgrade',{level:.48});
    }
   }
   notice.textContent=message;
  }catch(e){
   fail(e);
   // A second tab may have replaced or claimed this ID. Re-read once without retrying the mutation.
   if((quests||['deposit','join','request','withdraw','approve','decline'].includes(op)||claiming)&&op!=='read'&&box.open)queueMicrotask(()=>run('read',{},page,e.message));
   else if(quests&&box.open)notice.append(' ',document.createRange().createContextualFragment(action('refresh','Retry','retry')));
  }
  finally{busy=false;box.removeAttribute('aria-busy');if(!quests||deadline>serverTime())tick();}
 }
 box.onchange=event=>{
  const {form,name}=event.target;
  if(!form||!['visibility','joinMode'].includes(name))return;
  const {visibility,joinMode,reviewRole}=form.elements;
  const hidden=visibility.value!=='public';
  joinMode.closest('label').hidden=joinMode.disabled=hidden;
  reviewRole.closest('label').hidden=reviewRole.disabled=hidden||joinMode.value!=='request';
 };
 // Reuse the inbox check-in. Leave typed searches and invitations intact.
 box.addEventListener('gdk-clan-inbox',()=>{
  if(quests||!box.open||!data||busy||!['home','browse'].includes(page)||document.querySelector('.club-confirm[open]'))return;
  const field=$('[data-form=invite] input,[data-form=search] input');
  if(field&&(field===document.activeElement||field.value!==field.defaultValue)){
   notice.textContent='Join requests changed. Refresh to review.';
   return;
  }
  run();
 });
 box.onsubmit=async event=>{
  event.preventDefault();
  if(busy)return;
  const form=event.target,op=form.dataset.form,values=Object.fromEntries(new FormData(form));
  if(op==='deposit'){
   const amount=values.amount.trim().replace(/,/g,'');
   if(!/^[1-9][0-9]{0,17}$/.test(amount))return fail(Error('Enter a whole coin amount.'));
   const expected=data.clan.safeCoins;
   if(BigInt(amount)>BigInt(Math.floor(data.safeWallet.coins)))return fail(Error('You need more coins.'));
   if(BigInt(expected)+BigInt(amount)>safeLimit)return fail(Error('That exceeds the final goal.'));
   if(await confirmAction('Give '+BigInt(amount).toLocaleString('en-US')+' coins to '+data.clan.name+'? Contributions are permanent.',{title:'Clan Safe',art:'safe',accept:'Contribute'}))
    await run('deposit',{amount,expected},'safe','Coins deposited!');
   return;
  }
  if(op==='search'){q=values.q;return run();}
  if(op==='chat')return run('chat',{...values,requestId:crypto.randomUUID()});
  if(op==='invite')return run('invite',values,'home','Invite saved for 7 days.');
  if(op==='settings'){
   values.visibility??=data.clan.config.visibility;
   if(data.clan.requests?.length&&!byRequest(values)&&
      !await confirmAction('This will close all pending requests without adding anyone.',{title:'Change access',accept:'Save'}))return;
  }
  for(const name in minima)values[name]=Number(values[name]);
  if(op==='create'&&!await confirmAction('Create '+values.name+'?'+warning,
   {title:'Create clan',cost:{gems:1500,coins:100000000,keys:3},accept:'Create'}))return;
  run(op,values,'home',op==='create'?'Clan created!':'Settings saved.');
 };
 box.onclick=async e=>{
  const button=e.target.closest('[data-act]');
  if(!button)return;
  // Modal tabs are local. The main navigation also listens for data-tab clicks.
  e.stopPropagation();
  const {act,id,tab:section,quest,role,day}=button.dataset;
  if(act==='close')return box.close();
  if(busy)return;
  notice.textContent='';
  if(act==='refresh')return run('read',{},['manage','detail'].includes(page)?'browse':'');
  if(!data)return;
  const c=data.clan;
  if(act==='style'){page='style';paint();return}
  if(act==='dismiss')return run(act,{clan:id},'browse','Invitation declined.');
  if(act==='flag-banner'){
   if(await confirmAction('Report this banner for inappropriate content?',{art:'roomFlag',accept:'Report'}))run(act,{image:id},page,'Report sent.');
   return;
  }
  if(act==='ban-clan'||act==='clear-report'){
   const r=data.reports.find(row=>row.image===id),ban=act==='ban-clan';
   if(r&&await confirmAction(ban?'Permanently disband '+r.name+' and block its name? All members will have a 48-hour wait.':'Dismiss the reports for this image?',{required:ban?r.name:'',art:'roomFlag',accept:ban?'Ban':'Dismiss'}))run(act,{image:id,confirm:r.name},'reports','Report resolved.');
   return;
  }
  if(act==='rhythm-store'&&c&&data.level>=features.soon.level){
   const shop=await import('./plaza/portal.js');if(box.open)shop.openShop('clan');return;
  }
  if(section==='missions'||section==='home'||act==='home')return run('read',{},section||'home');
  if(act==='fill-safe'){$('#safeCoins').value=button.dataset.amount;return;}
  if(act==='tab'||act==='home'||act==='back'){page=section||(act==='back'?'browse':'home');paint();return;}
  if(act==='benefits'){
   target=data.list.find(item=>item.id===id);
   page=id===c?.id?'benefits':'detail';paint();return;
  }
  if(act==='manage'){member=c.members.find(m=>m.id===id);page='manage';paint();return;}
  if(act==='visit'&&quests){
   const destination=destinations.get(button.dataset.key);
   if(!destination)return;
   sound?.play?.('select');
   box.close();
   location.hash=destination.route;
   return;
  }
  if(act==='reroll'&&quests){
   const item=data.quests.daily.list.find(q=>q.id===quest);
   if(!item||item.refreshAt==null||data.quests.daily.refreshAt>serverTime())return;
   const warning=item.goals.some(g=>g.value>0)?' Progress on this quest will reset.':'';
   if(await confirmAction('Replace '+item.name+' with another '+item.difficulty+' quest?'+warning+' Your next refresh will be ready in 6 hours.',{art:'retry',accept:'Refresh'}))
    run('refresh',{quest},'daily','Quest replaced!');
   return;
  }
  if(act==='claim'||act==='collect'){
   const content=button.innerHTML;
   button.disabled=true;button.textContent='Claiming…';
   await run('claim',quests?{quest}:{day:Number(day)},page,quests?'Quest reward collected!':'Daily benefits collected!');
   if(button.isConnected){button.innerHTML=content;button.disabled=false;}
   return;
  }
  if(act==='approve'||act==='decline'){
   const applicant=c?.requests?.find(m=>m.requestId===id);
   if(!applicant)return;
   const accept=act==='approve';
   if(await confirmAction(accept?'Add '+applicant.name+' to '+c.name+' as a member?':'Decline the request from '+applicant.name+'?',
    {title:'Join request',accept:accept?'Accept':'Decline'}))run(act,{requestId:id},'home',accept?'Member added!':'Request declined.');
   return;
  }
  if(act==='request'||act==='withdraw'){
   const target=data.list.find(row=>row.id===id);
   if(!target)return;
   if(act==='withdraw'){
    if(await confirmAction('Withdraw your request to join '+target.name+'?',{accept:'Withdraw'}))
     run(act,{clan:id,requestId:target.requestId},'browse','Request withdrawn.');
   }else if(await confirmAction('Request to join '+target.name+'? You will join when approved.'+warning,{title:'Join request',accept:'Send'}))
    run(act,{clan:id},'browse','Join request sent!');
   return;
  }
  if(act==='join'){
   const name=data.list.find(row=>row.id===id)?.name;
   if(name&&await confirmAction('Join '+name+'?'+warning,{accept:'Join'}))run('join',{clan:id},'home','Joined clan!');
   return;
  }
  if(act==='remove-message')return run(act,{messageId:Number(id)},'chat','Message removed.');
  if(act==='expand'){
   if(await confirmAction('Add '+c.expand.slots+' member slots?',{title:'Expand clan',art:'players',cost:{gems:c.expand.gems},accept:'Buy'}))run('expand',{capacity:c.capacity},'settings','Member limit increased.');
   return;
  }
  if(act==='leave'){
   const disband=c.role==='owner';
   if(await confirmAction((disband?'Disband this clan and delete its chat? Creation costs cannot be refunded.':'Leave this clan and lose its benefits?')+warning,{required:disband?c.name:'',art:'exit',accept:disband?'Disband':'Leave'}))run(act,{confirm:c.name},'browse','You left the clan.');
   return;
  }
  if(!member||!['kick','ban','transfer','role'].includes(act))return;
  const text=act==='ban'?'Permanently ban '+member.name+'? They cannot rejoin this clan and must wait 48 hours to join another.':
   act==='kick'?'Kick '+member.name+'? They must wait 48 hours to join or create a clan.':act==='transfer'?'Make '+member.name+' owner? You will become co-owner.':
   'Make '+member.name+' a '+roleNames[role]+'? '+permissions[role];
  if(await confirmAction(text,{required:act==='transfer'?c.name:'',art:act==='transfer'?'crown':act==='ban'?'lock':'players'}))run(act,{player:member.id,role,confirm:c.name},'home','Roster updated.');
 };
 const interval=setInterval(tick,1000);
 box.onclose=()=>{clearInterval(interval);release?.();box.remove();};
 run();
}
