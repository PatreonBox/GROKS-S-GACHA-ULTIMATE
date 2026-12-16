import {wikiAction,onOtherTab,showCommunity} from './game-client.js';
import {connectWiki} from './wiki-shell.js';

export function installWiki(sound){
 const wiki=connectWiki({sound,api:wikiAction,route:path=>{
  if(path==='quests'||path==='clans'){void showCommunity(path,sound);return}
  location.hash=path;
 }});
 onOtherTab(({data})=>{if(data!=='wiki')wiki.check()});
}

