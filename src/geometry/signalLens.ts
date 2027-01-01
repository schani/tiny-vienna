import * as THREE from 'three';
import { note } from '../render/recipes';
import { cellOf, signalStrokes } from './prints';

// A standing figure has just five round-ended strokes and a disc. Resolve
// those edges directly. Keep the shared sheet's prefiltered image for the
// distant view, and the smooth radial gradients of the three round lenses.
export function signalLens(mat: THREE.MeshStandardMaterial) {
  mat.userData.signalLens = true;
  const [l, b, r, t] = cellOf('wait');
  const rgb = (colour: string) => new THREE.Color(colour).toArray().join(',');
  mat.customProgramCacheKey = () => 'signalLens';
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = `
      float signalStroke(vec2 p, vec2 a, vec2 b, float radius) {
        vec2 d = b-a;
        return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-radius;
      }
    ` + s.fragmentShader
      .replace('#include <map_fragment>', `
        vec3 lens = texture2D(map,vMapUv).rgb;
        vec2 p = (vMapUv-vec2(${l},${t}))*vec2(${70/(r-l)},${70/(b-t)});
        vec2 pitch = fwidth(p);
        float span = max(pitch.x,pitch.y);
        if (span < 1. && max(abs(p.x-35.),abs(p.y-35.)) < 35.) {
          float d = length(p-vec2(35.,15.))-6.;
          ${signalStrokes.map(([w,x,y,u,v]) =>
            `d = min(d,signalStroke(p,vec2(${x}.,${y}.),vec2(${u}.,${v}.),${w}. * .5));`).join('\n')}
          float lit = clamp(.5-d/max(.0001,span),0.,1.);
          vec3 symbol = mix(vec3(${rgb('#101112')}),vec3(${rgb('#ff5a44')}),lit);
          lens = mix(symbol,lens,smoothstep(.45,1.,span));
        }
        diffuseColor.rgb *= lens;
      `)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= lens;');
  };
  note(mat, 'signalLens');
  return mat;
}
