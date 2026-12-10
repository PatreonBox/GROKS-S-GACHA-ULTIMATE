import {campaignStages} from './campaign.js';
import {remixCatalog} from './remixes.js';

// Full-resolution community gameplay captures from Level Thumbnails.
const tierScenes=[null,6508283,26949498,27732941,29394058,12057578,13519,118509879,4284013,4706930,10565740];
const sceneIds=new Set([
 ...tierScenes.slice(1),
 ...campaignStages.map(stage=>stage.team.at(-1)),
 ...remixCatalog.map(remix=>remix.levelId??remix.id)
]);

export const arenaScenePath=id=>sceneIds.has(id)?'/arena-scenes/'+id+'.avif':'';
export const campaignScene=stage=>stage.team.at(-1);
export const tierScene=tier=>tierScenes[tier]??tierScenes[1];
export const pvpScene=match=>match.tutorial?11280109:match.sandboxPractice?117692518:27786218;

export function arenaScenery(id,className='arena-landscape'){
 const src=arenaScenePath(id);
 return src?'<img class="'+className+'" src="'+src+'" alt="" decoding="async" draggable="false">':'';
}
