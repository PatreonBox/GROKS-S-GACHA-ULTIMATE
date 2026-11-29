import {cubePortraitSource,paintedCubePortrait} from './cube-appearance.js';

export function arcadeCubePortrait(cube,onReady){
 const image=new Image();
 image.decoding='async';
 image.onload=onReady||null;
 image.onerror=()=>{
  image.onerror=null;
  image.src=cube.icon;
 };
 image.src=cubePortraitSource(cube);
 if(cube.kit||cube.palette)paintedCubePortrait(cube).then(url=>{image.src=url}).catch(()=>{});
 return image;
}
