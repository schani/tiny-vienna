import type * as THREE from 'three';
import { note } from '../../../render/recipes';
import { mark } from '../../../render/shading';

/** silt, pebbles and stones at the waterline: wet and green where the water is thin; `uv`: height over the water, kind */
const SURFACE = /* glsl */ `
  vec3 site = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec2 q = site.xz;
  vec3 coarse = texture( gGrain, q * 0.22 ).rgb;
  vec3 grit = texture( gGrain, q * 1.35 ).rgb;
  float stone = step( 1.5, vUv.y );
  if ( stone > 0.5 ) {
    vec3 w = normal * mat3( viewMatrix );
    w *= w;
    coarse = coarse * w.y + texture( gGrain, site.xy * 0.22 ).rgb * w.z + texture( gGrain, site.zy * 0.22 ).rgb * w.x;
    grit = grit * w.y + texture( gGrain, site.xy * 1.35 ).rgb * w.z + texture( gGrain, site.zy * 1.35 ).rgb * w.x;
  }
  float thin = vUv.x + 0.026 * ( grit.r - 0.5 ) + 0.036 * ( coarse.r - 0.5 );
  float wet = 1. - smoothstep( 0.021, 0.097, thin );
  float algae = smoothstep( 0.37, 0.73, 0.71 * coarse.r + 0.29 * grit.r );
  diffuseColor.rgb *= 0.38 + 0.58 * coarse.g + 0.58 * grit.g;
  vec2 pebble = texture( gStreamBed, site.xz / vec2( 4., 8. ) ).rg;
  vec3 mineral = mix( vec3( 0.83, 0.88, 0.88 ), vec3( 1.16, 1.08, 0.94 ), pebble.y );
  diffuseColor.rgb *= mix( vec3( 1. ), ( 0.37 + 1.69 * pebble.x ) * mineral, min( 1., vUv.y ) * ( 1. - stone ) );
  diffuseColor.rgb *= 1. - wet * 0.67;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.031, 0.041, 0.011 ) * ( 0.42 + grit.b ), wet * algae * ( 1. - 0.62 * stone ) );
  roughnessFactor = mix( 0.87, 0.39, wet );
  normal = normalize( normal + mat3( viewMatrix ) * vec3( grit.r - 0.5, 0., grit.g - 0.5 ) * 0.31 );
`;

/** A recipe of geometry/parcel.ts, as the river is built in a worker. */
export function gravelly<T extends THREE.MeshStandardMaterial>(mat: T): T {
  note(mat, 'gravel');
  mark(mat, 'G_CLEAN');
  mat.defines = { ...mat.defines, USE_UV: '', G_STREAM: '' };
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = 'uniform sampler2D gStreamBed;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + SURFACE);
  };
  return mat;
}
