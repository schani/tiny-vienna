import * as THREE from 'three';
import { note } from '../render/recipes';

// lay() paints from the ridge downwards, alternating half courses. The
// rounded tail hangs 0.42 of a pitch over the next row. Use unwrapped
// coordinates for the hash so repeating the drawing never repeats the wear.
const glaze = /* glsl */ `
{
  vec2 at = vec2( vMapUv.x, 1.0 - vMapUv.y ) * glazeGrid;
  float footprint = max( length( dFdx( at ) ), length( dFdy( at ) ) );
  float resolved = 1.0 - smoothstep( 0.095, 0.48, footprint );
  float row = floor( at.y );
  float shift = 0.5 * mod( mod( row - 1.0, floor( glazeGrid.y + 0.5 ) ), 2.0 );
  float x = 2.0 * fract( at.x - shift ) - 1.0;
  float tail = 0.03 + 0.39 * sqrt( max( 0.0, 1.0 - x * x ) );
  if ( fract( at.y ) < tail ) row -= 1.0;
  shift = 0.5 * mod( mod( row, floor( glazeGrid.y + 0.5 ) ), 2.0 );
  vec2 id = vec2( floor( at.x - shift ), row );
  vec3 face = normalize( vNormal );
  vec3 up = mat3( viewMatrix )[1];
  vec3 along = normalize( cross( up, face ) );
  vec3 rise = cross( face, along );
  // Separate the two slopes and the individual faces around the apses.
  id += floor( ( face * mat3( viewMatrix ) ).xz * 37.0 + 0.5 ) * 317.0;
  vec2 tilt = ( vec2( gHash( id ), gHash( id + 43.3 ) ) - 0.5 ) * 0.061;
  float wear = gHash( id + 17.2 );
  float matt = smoothstep( 0.62, 0.79, wear );
  normal = normalize( normal + resolved * ( along * tilt.x + rise * tilt.y ) );
  // Blend in squared GGX slope space. Unresolved tilt contributes its
  // variance (0.061^2 / 12 per axis) instead of flickering at a distance.
  float r = 0.54 + 0.19 * wear + 0.18 * matt;
  float r2 = r * r;
  float variance = mix( 0.275, r2 * r2, resolved ) + 0.00031 * ( 1.0 - resolved * resolved );
  material.roughness = mix( sqrt( sqrt( variance ) ), material.roughness, max( gWet, gSnow ) );
  // Dirt and crazing interrupt the reflecting film on older tiles.
  material.specularColor *= mix( mix( 0.38, 1.0 - 0.86 * smoothstep( 0.0, 0.64, wear ), resolved ), 1.0, max( gWet, gSnow ) );
  material.diffuseColor *= 1.0 - 0.12 * mix( 0.30, matt, resolved ) * ( 1.0 - gSnow );
}
`;

export function glazedRoof(mat: THREE.MeshStandardMaterial, cols: number, rows: number) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.glazeGrid = { value: new THREE.Vector2(cols, rows) };
    shader.fragmentShader = 'uniform vec2 glazeGrid;\n' + shader.fragmentShader.replace(
      '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + glaze
    );
  };
  note(mat, 'glazedRoof', cols, rows);
  mat.customProgramCacheKey = () => 'glazedRoof';
  return mat;
}
