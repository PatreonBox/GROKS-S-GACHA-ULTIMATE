import {gdText} from './gd-text.js';

const paths={
 computer:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
 badgeBugHunter:'<path d="m8 4 2 3m6-3-2 3M12 10v9M4 9l3 2m-4 3h4m-3 5 4-2m12-8-3 2m4 3h-4m3 5-4-2"/><rect x="7" y="7" width="10" height="13" rx="5"/><path d="M7 11h10"/>',
 badgeClock:'<circle cx="12" cy="13" r="8"/><path d="M9 2h6m-3 0v3m5.5 1 2-2M12 8v5l3 2"/>',
 badgeCoinStack:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v12c0 4 16 4 16 0v-12M4 9.5c0 4 16 4 16 0M4 13.5c0 4 16 4 16 0"/>',
 badgeCalendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
 badgeFlags:'<path d="M3 20V8h5L6.5 10 8 12H3m8 8V4h6l-2 2 2 2h-6m8 12V9h4l-1 2 1 2h-4M2 21h20"/>',
 badgeMarshal:'<path d="m12 3 2.1 4.2 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7zM4 14l3 4 5 3 5-3 3-4"/>',
 badgeDumbbell:'<path d="M2 10v4m20-4v4M9 12h6"/><rect x="4" y="7" width="5" height="10" rx="1.5"/><rect x="15" y="7" width="5" height="10" rx="1.5"/>',
 badgeTrophy:'<path d="M8 3h8v7a4 4 0 0 1-8 0zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-5 2h10"/>',
 badgeHouse:'<path d="m2.5 10 9.5-7 9.5 7M5 9v11h14V9m-9 11v-5h4v5m-5-9h.01m6 0h.01"/>',
 badgePlot:'<path d="m2 15 10-6 10 6-10 6zm5 3 10-6m-10 0 10 6m-5-7V3m-3 3 3-3 3 3"/>',
 badgeBinder:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M3 8h3m-3 8h3m5-9h6v8h-6z"/>',
 badgePrism:'<path d="m4 17 6-12 7 12zm-2-4h4m9 0 7-4m-5 7 5 1"/>',
 badgeOrbit:'<ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(37 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(-37 12 12)"/><circle cx="12" cy="12" r="1.3"/>',
 badgeFusion:'<path d="M3 4h7v7H3zm11 0h7v7h-7zM7 11v2l5 3 5-3v-2m-9 7 4-3 4 3-4 3z"/>',
 badgeDemonGuard:'<path d="m4 5 3 4m13-4-3 4m-12 2 7-4 7 4v3c0 4-3 6-7 8-4-2-7-4-7-8zm3 3 1.5 1m6.5-1-1.5 1M10 18h4"/>',
 badgeStrike:'<path d="m12 3 2 4 4-2-1 4 4 1-4 3 2 4-4-1-2 5-2-4-4 2 1-4-5-1 4-3-2-4 4 1z"/><path d="m10 13 2-3 2 3-2 2z"/>',
 badgeFormation:'<rect x="3" y="4" width="7" height="7" rx="1.6"/><rect x="14" y="4" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/><path d="M6.5 7.5h.01m11 0h.01m-11 10h.01m11 0h.01"/>',
 badgePulse:'<path d="M3 5v14h18M5 13h4l2-5 3 8 2-3h4"/>',
 badgeConveyor:'<rect x="2" y="13" width="20" height="7" rx="3.5"/><path d="M5 13V7h5v6m4 0V4h5v9M6 16.5h.01m6 0h.01m6 0h.01"/>',
 badgeBranches:'<circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M12 8v4m-6 4v-4h12v4"/>',
 badgeTree:'<path d="M12 20v-8m0 3-4-2m4 0 4-2M6 15a3.5 3.5 0 0 1-1-6 4 4 0 0 1 5-4 4 4 0 0 1 6 1 4.7 4.7 0 0 1 3 8.5M4 21h16"/>',
 badgePickCrystal:'<path d="m13 7-8 13m2-17c5-1 9 1 12 6l-6-2zM16 12l4 1 2 4-4 4-4-3v-4z"/>',
 badgeCrystalShift:'<path d="m4 11 3-4h10l3 4-8 10zm0 0h16m-11 0 3 10 3-10m-3-8v1m6 0 1-1M6 4 5 3"/>',
 badgeTurret:'<path d="M7 13h10l2 4v3H5v-3zm5-1V7l-4-4H5m3 0-1 5-5 1m12 11v-3h-4v3"/>',
 badgeManor:'<path d="M2 12 8 7l6 5m-10-1v9h8m-4 0v-4h2m1-6 5-6 6 6m-8-1v11h6V9m-3 4h.01"/>',
 badgeHandshake:'<path d="m3 6 4-2 4 3m10-1-4-2-5 2-4 5 2 2 4-3 5 5-5 5-7-5m-3 2-2-7 3-2m14 7 3-6-3-2m-8 9 3 3"/>',
 badgePassport:'<path d="M5 3h14v17H7l-2 1zm2 1v14m8-12 1.1 2.6 2.9.4-2.2 1.9.5 2.9-2.3-1.4-2.3 1.4.5-2.9L11 9l2.9-.4z"/>',
 badgeGuarantee:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zm6 6 2 2 4-4"/>',
 badgeRefraction:'<path d="m3 11 7-4 7 4-7 6zm3 2-2 4 6 4 7-4m-1-9 4-4m-2 7h4m-2-8v4"/>',
 badgeDice:'<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(15 12 12)"/><path d="M8 8h.01m7 2h.01m-3 2h.01m-3 3h.01m7 2h.01"/>',
 badgeParcel:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10M7 5l10 4v4m-2 3 2-1"/>',
 badgePartyShield:'<path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zm-3 7h.01m6 0h.01m-6 5h.01m6 0h.01"/>',
 badgePortals:'<path d="M3 18 8 6l5 12zm9 0 5-12 5 12M7 14h2m7-1 3 2m-3-6h2"/>',
 badgeThreeDrills:'<path d="M2 17 6 8l4 9zm9-5 2 2 2-2 2 2 2-2 3 3m-10 3h3l2-4 2 4h3m-11-9h.01m9 0h.01"/>',
 badgeOrchestra:'<path d="M8 17V5l12-2v12M8 8l12-2m-12 7v.01"/><ellipse cx="5.3" cy="17.4" rx="2.7" ry="1.8"/><ellipse cx="17.3" cy="15.4" rx="2.7" ry="1.8"/>',
 badgeSquare:'<path d="m3 12 4-3 4 3m-7-1v9h6v-9m3-3 4-4 4 4m-7-1v13h6V7M2 21h20m-5-9h.01m-10 3h.01"/>',
 exchange:'<path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4"/>',
 tower:'<path d="M5 21h14M7 20V9L12 3l5 6v11M5 9h14m-8 11v-5h2v5M12 11h.01"/>',
 box:'<path d="m12 2 8.7 5v10L12 22l-8.7-5V7L12 2Zm0 10 8.7-5M12 12 3.3 7M12 12v10"/>',
 pan:'<path d="M12 3v18m-9-9h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>',
 zoomIn:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5m-12-9.5h5m-2.5-2.5v5"/>',
 zoomOut:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5m-12-9.5h5"/>',
 camera:'<path d="M4 7h4l2-3h4l2 3h4a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3"/>',
 guard:'<path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5zM8.5 12l2.3 2.4 4.8-5.1"/>',
 aim:'<circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
 battle:'<path d="m3 3 3 .6 13 13-2.4 2.4-13-13zM14.5 19l5-5m-1.4 4.1 3 3M21 3l-3 .6-4.5 4.5 2.4 2.4 4.5-4.5zM8 14.5l-3 3 1.5 1.5 3-3M4 15l5 5m-3.8-2.1-3 3"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 pack:'<path d="m5 3 2 1 2-1 3 1 3-1 2 1 2-1v18l-2-1-2 1-3-1-3 1-2-1-2 1zM6 7h12m-6 2 3 3-3 3-3-3z"/>',
 mine:'<path d="m4 20 10-11m-7-5c5-1 10 2 13 8l-7-4-5-1z"/>',
 board:'<path d="M4 12h4v8H4zM10 4h4v16h-4zM16 8h4v12h-4z"/>',
 gift:'<path d="M4 11h16v9H4zm-1-4h18v4H3zm9 0v13m0-13H8.5A2.5 2.5 0 1 1 11 4.5L12 7Zm0 0h3.5A2.5 2.5 0 1 0 13 4.5L12 7Z"/>',
 flame:'<path d="M13 3c1 5-4 6-2 10 2-1 3-3 4-5 3 3 5 6 4 9-1 4-4 5-7 5-5 0-8-4-7-8 0-3 2-6 5-8-1 4 1 5 1 5 1-3 1-6 2-8z"/>',
 bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
 spark:'<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',
 inspect:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><path d="M8 12h8m-4-4v8"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M9 5v14m6-14v14"/>',
 crown:'<path d="m3 7 5 4 4-7 4 7 5-4-2 11H5zM6 21h12"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v13c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 x:'<path d="m5 5 14 14m0-14L5 19"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',external:'<path d="M14 4h6v6m0-6-10 10M9 5H4v15h15v-6"/>'
};
export function ratingIcon(platformer=false){
 return '<img class="gd-rating-icon" src="/assets/gd-'+(platformer?'moon':'star')+'.png" alt="" aria-hidden="true">';
}
export function ratingLabel(value,platformer=false){
 const count=Number(value);
 if(value==null||value===''||!Number.isFinite(count))return '—';
 const label=count+' '+(platformer?'moon':'star')+(count===1?'':'s');
 return '<span class="gd-rating" aria-label="'+label+'" title="'+label+'">'+count+' '+ratingIcon(platformer)+'</span>';
}
const uiArt={
 shopBag:'cube-shop-bag',list:'menu-list',bookmark:'saved-folder',copy:'copy-level',slidePlay:'slide-play',slidePause:'slide-pause',
 accountSettings:'account-settings',largeInfo:'info-large',trash:'trash',addCopy:'add-copy',removeCopy:'remove-copy',claim:'claim',
 zoomIn:'zoom-in',zoomOut:'zoom-out',musicOn:'music-on',musicOff:'music-off',audioOn:'audio-on',audioOff:'audio-off',
 settingsCog:'settings-cog',buildings:'building-wall',residents:'kingdom-residents',house:'house-tab',buildTools:'build-tools',
 menu:'menu-list',leaderboard:'level-leaderboard',savedFolder:'saved-folder',bell:'notification-bell',
 filter:'filter',sort:'sort',likes:'likes',downloads:'downloads',
 battle:'arena-swords',aim:'search-lens',arena:'arena-swords',pvp:'pvp-globe',trade:'trade-arrows',battleMode:'arena-swords',clock:'history-clock',holo:'holo-shard',lock:'gold-lock',
 paintbrush:'paint-palette',search:'search-lens',skull:'skull',info:'info',crown:'crown',players:'players',
 tradeFind:'trade-players',tradeIncoming:'trade-incoming',tradeOutgoing:'trade-outgoing',market:'trade-market',
 achievements:'silver-trophy',overview:'overview-dots',retry:'retry',
 volume:'sound-on',muted:'sound-off',x:'close',exit:'exit',coinMine:'coin-mine',
 playerXp:'player-xp',minigames:'mini-games',gamePlay:'game-play',skillTree:'skill-tree',settings:'settings'
};
// Cropped at the native texture rectangles from the supplied GJ GameSheets 03 and 04.
const arcadeArt={
 roomFlag:'GJ_flagIcon',roomTime:'GJ_timeIcon',roomSeats:'GJ_sFriendsIcon',roomFriends:'accountBtn_friends',
 profileFace:'GJ_profileButton',goldCup:'GJ_featuredIcon',silverCup:'GJ_trophyIcon',
 roomStar:'GJ_starsIcon',roomRepeat:'GJ_attemptsIcon',royalCrown:'gj_dailyCrown'
};
export function ico(k){
 if(k==='hostRoom')return '<img class="gd-ui-icon" src="/arcade-art/host-room.png" alt="">';
 if(Object.hasOwn(arcadeArt,k))return '<img class="gd-ui-icon" src="/arcade-art/room/'+arcadeArt[k]+'.png" alt="">';
 const art={fire:'/interface-art/mine/gd/fire.webp',hammer:'/arcade-art/collectibles/GJ_hammerIcon_001.png',chart:'/assets/ui/economy-chart.png'};
 if(Object.hasOwn(art,k))return '<img class="gd-ui-icon" src="'+art[k]+'" alt="" aria-hidden="true">';
 if(k==='kingdom')return '<img class="gd-ui-icon" src="/interface-art/branding/winter-castle.webp" alt="" aria-hidden="true">';
 if(k==='musicNote')return '<img class="gd-ui-icon" src="/interface-art/music-note.png" alt="" aria-hidden="true">';
 if(k==='check'||k==='cross')return '<img class="gd-ui-icon" src="/interface-art/status-'+k+'.png" alt="" aria-hidden="true">';
 if(k==='antimatter')return '<img class="gd-ui-icon" src="/card-art/antimatter-shard.webp" alt="" aria-hidden="true">';
 if(k==='left'||k==='right'||k==='up'||k==='down')return '<img class="gd-ui-icon gd-arrow-'+k+'" src="/assets/ui/nav-arrow.webp" alt="" aria-hidden="true">';
 if(Object.hasOwn(uiArt,k))return '<img class="gd-ui-icon" src="/assets/ui/'+uiArt[k]+'.webp" alt="" aria-hidden="true">';
 if(k==='shield')return '<img class="gd-ui-icon" src="/orb/shield.png" alt="">';
 if(k==='manaOrbs')return '<img class="gd-ui-icon" src="/assets/kingdom/mana-orbs.webp" alt="" aria-hidden="true">';
 if(k==='coin')return '<img class="gd-ui-icon" src="/assets/packs/coin.png" alt="" aria-hidden="true">';
 if(k==='star')return ratingIcon();
 if(k==='specialKey')return '<img class="demon-key-icon" src="/plaza/gold-key.webp" alt="Special Key">';
 if(k==='demonKey')return '<img class="demon-key-icon" src="/assets/ui/demon-key.svg" alt="" aria-hidden="true">';
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[k]||'')+'</svg>';
}

export function setGameAction(button,label,icon){
 const play=icon==='gamePlay';
 button.classList.toggle('game-play-button',play);
 button.setAttribute('aria-label',label);
 button.title=label;
 button.innerHTML=(icon?ico(icon):'')+gdText(label);
}
