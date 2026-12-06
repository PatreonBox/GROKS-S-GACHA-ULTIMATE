import {cssOrientation,viewMatrix} from './scene-gl.js';

export function arenaProjectionMatrix(field,world,width,height){
 const transform=getComputedStyle(world).transform;
 const rotation=cssOrientation(transform==='none'?new DOMMatrixReadOnly():new DOMMatrixReadOnly(transform));
 const center=[world.offsetWidth/2,world.offsetHeight/2],style=getComputedStyle(field);
 const matrix=viewMatrix({width,height,origin:[...center,0],center:[world.offsetLeft+center[0],world.offsetTop+center[1]],
  vanish:style.perspectiveOrigin.split(' ').map(Number.parseFloat),lens:Number.parseFloat(style.perspective)||1200,rot:rotation});
 return {matrix,rotation};
}
