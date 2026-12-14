import {releaseMusic} from './title/lineup.js';
import {remixes} from './remixes.js';
import {remixTracks,remixTrackSource} from './remix-media.js';

export const games={
 menu:'Main menu',saw:'Saw Run',spike:'Level Difficulty (Suika)',endurance:'Portal of Confusion',
 nonogram:'Nonogram',minesweeper:'Minesweeper',wordle:'Geometry Wordle',words:'Word Race',guess:'Harder or Easier?',
 orb:'Orb Roulette',krillion:'GDKrillion',army:'Army',
 ...Object.fromEntries(remixes.map(m=>['gd-'+m.id,m.name])),breakwater:'Breakwater'
};
export const defaultLabel=mode=>({
 menu:'GDK Menu',saw:'Sonic Wave',spike:'Nullscapes · Creo — Flow',endurance:'TheFatRat — Unity',army:'Uphill Battle',
 nonogram:'Puzzle playlist',minesweeper:'Puzzle playlist',wordle:'Puzzle playlist',words:'Puzzle playlist',
 guess:'Fun playlist',orb:'Fun playlist',krillion:'Fun playlist',breakwater:'No music'
})[mode]||'Original level audio';
export const songs=[
 ['Game themes',[
  ['music/gdk-menu','GDK Menu'],['boss','Dominating Boss','/title/dominating-boss.mp3'],['music/epic-battle','Epic Battle'],['music/uphill','Uphill Battle (Remix)']
 ]],
 ['Electronic & dance',[
  ['sonic-wave-full','Sonic Wave'],['music/creo-flow','Nullscapes · Creo — Flow'],['music/creo-carnivores','Creo — Carnivores'],
  ['music/creo-red-haze','Creo — Red Haze'],['music/unity','TheFatRat — Unity'],['music/tidal-wave-vorlex','Tidal Wave · Shiawase VIP (Vorlex Remix)'],
  ['music/electroman-sairk','Electroman Adventures (Sairk Remake)'],['music/future-funk','Future Funk']
 ]],
 ['Dark electronic',[
  ['music/crim3s-lost','CRIM3S — Lost'],['music/isolation','NightHawk22 — Isolation'],['music/holy-place-3','Holy Place 3']
 ]],
 ['Lo-fi, jazz & instrumental',[
  ['music/solitary','Solitary · Lofi Hip Hop Beat'],['sunlit-cafe','Sunlit Café'],['music/elevator-bossa-nova','The Elevator Bossa Nova'],
  ['music/hallway','You’re Walking Down the Hallway'],['music/charlies-inferno','Charlie’s Inferno']
 ]],
 ['GD level excerpts',[
  ...Object.entries(remixTracks).map(([id,title])=>['level-'+id,title,remixTrackSource(id)]),
  ['amethyst-intro','Amethyst · Intro'],['future-funk-357','Future Funk · 357'],['future-funk-finale','Future Funk · Finale'],
  ['future-funk-full-length','Future Funk · Course mix']
 ]]
].flatMap(([genre,rows])=>rows.map(([id,title,src])=>({id,title,genre,src:src||'/arcade-audio/'+id+'.mp3'})));
export const findSong=id=>songs.find(s=>s.id===id);
const preferences=new Map();
const key=mode=>'gdk.song.'+mode;
export function selection(mode){
 if(preferences.has(mode))return preferences.get(mode);
 let value;
 try{value=localStorage.getItem(key(mode))}catch{}
 return value==='off'||findSong(value)?value:'default';
}
export function chooseSong(mode,id){
 if(!Object.hasOwn(games,mode)||!['off','default'].includes(id)&&!findSong(id))return;
 preferences.set(mode,id);
 try{localStorage.setItem(key(mode),id)}catch{}
 document.dispatchEvent(new CustomEvent('gdk-song-change',{detail:{mode}}));
}
export const songName=mode=>findSong(selection(mode))?.title||(selection(mode)==='off'?'Off':'Default · '+defaultLabel(mode));

export function archiveLaunchMix(){
 if(findSong('music/release-news'))return;
 for(const song of releaseMusic)if(!findSong(song.id))songs.push({...song,genre:'Launch archive'});
 document.dispatchEvent(new CustomEvent('gdk-song-change',{detail:{mode:'menu'}}));
}
