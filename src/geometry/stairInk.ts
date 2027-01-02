import * as THREE from 'three';
import { need } from '../need';
import atlas from './stairInk.json';
import { note } from '../render/recipes';

// The usual two near-poster slots fade out by 8 m. A row of underground
// signs must remain readable together, including the one below street level.
export const stairCells: Record<string,number[]> = atlas.cells;
export let stairMap: THREE.Texture | undefined;
export async function prepareStairInk() {
  if (stairMap || typeof createImageBitmap!=='function') return;
  const image = await need(new URL('./stairInk.png', import.meta.url).href, async (r) => createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }));
  const canvas=document.createElement('canvas');
  canvas.width=image.width;
  canvas.height=image.height;
  canvas.getContext('2d')!.drawImage(image,0,0);
  image.close();
  stairMap=new THREE.CanvasTexture(canvas);
  stairMap.onUpdate=()=>{ canvas.width=canvas.height=0; };
}

export function stairInk(mat:THREE.MeshStandardMaterial) {
  mat.defines={...mat.defines,G_CLEAN:''};
  mat.customProgramCacheKey=()=> 'stairInk';
  mat.onBeforeCompile=s=>{
    // Opal glazing is backlit, ordinary enamel only catches ambient light.
    const backlit=atlas.palette.map(([c],i)=>['#ffdb91','#f9e7c1','#e4edf0'].includes(c)?'pair=='+i:'').filter(Boolean).join('||') || 'false';
    const oper=atlas.palette.findIndex(([paper])=>paper==='#f9e7c1');
    const pairs=atlas.palette.map(([paper,ink])=>[paper,ink].map(c=>'vec3('+new THREE.Color(c).toArray().join(',')+')'));
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec2 stSize=vec2(textureSize(map,0));
      vec2 stCoord=vMapUv*stSize;
      float footprint=max(length(dFdx(stCoord)),length(dFdy(stCoord)));
      vec2 stMark=textureLod(map,vMapUv,0.).rg;
      float stDist=(255.*stMark.r-128.)/32.;
      float sharp=clamp(.5+stDist/max(.001,footprint),0.,1.);
      float coverage=mix(sharp,texture2D(map,vMapUv).g,smoothstep(.6,1.4,footprint));
      int pair=int(texelFetch(map,ivec2(stCoord),0).b*255.+.5);
      vec3 signInk=vec3(0.);
      ${pairs.map(([bg,fg],i)=>'if(pair=='+i+') signInk=mix('+bg+','+fg+',coverage);').join('\n')}
      diffuseColor.rgb*=signInk;
    `).replace('#include <emissivemap_fragment>',`totalEmissiveRadiance *= signInk * ((${backlit}) ? 3.1 : 1.);
      // Match the light and vertex tint of the continuous curved opal
      // band on either side. Its lit face has no daylight term.
      if (pair==${oper}) {
        totalEmissiveRadiance=mix(vec3(1.72,1.65,1.53)*${'vec3('+new THREE.Color('#fafaf8').toArray().join(',')+')'},vec3(.018,.022,.019),coverage);
        diffuseColor.rgb=vec3(0.);
      }`);
  };
  note(mat,'press',true);
  return mat;
}
