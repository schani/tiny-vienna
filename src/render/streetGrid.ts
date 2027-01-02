import type { Result, Welded } from './weld';
import { free } from './free';

// One grid for the whole district. A shared vertex must round the same way on
// either side of a tile boundary, even when each tile arrives separately.
// Low 16 bits per axis plus 6/4/6 high bits fit eight bytes. Leave tiles 0
// and 1 unused so the default WebGL attribute (0) means ordinary floats.
const SCALE = 2048;
export function onGrid(w: Welded, layout: Result['layout']): boolean {
  const source = w.arrays[0];
  if (!(source instanceof Float32Array) || source.length < 768 || layout.some(p => !['position', 'normal', 'color', 'uv', 'aBld', 'aWall', 'aTrim'].includes(p.name))) return false;
  for (const { box } of w.chunks) {
    if (box[0] < -1024 || box[3] > 1023.99 || box[1] < -128 || box[4] > 383.99 || box[2] < -992 || box[5] > 1023.99) return false;
  }
  const to = new Uint16Array(source.length / 3 * 4);
  for (let i = 0, j = 0; i < source.length; i += 3, j += 4) {
    const x = Math.round(source[i] * SCALE) + 2097152;
    const y = Math.round(source[i + 1] * SCALE) + 262144;
    const z = Math.round(source[i + 2] * SCALE) + 2097152;
    to[j] = x;
    to[j + 1] = y;
    to[j + 2] = z;
    to[j + 3] = (x >> 16) | ((y >> 16) << 6) | ((z >> 16) << 10);
  }
  w.arrays[0] = to;
  free(source);
  return true;
}

// Decode before any depth, lighting or colour pass reads the local position.
export function gridShader(vertex: string): string {
  return vertex.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/, start => `
#ifndef USE_INSTANCING
attribute float aStreetTile;
#endif
${start}
#ifndef USE_INSTANCING
  vec3 streetPosition = position;
  if ( aStreetTile > 1.0 ) {
    int t = int( aStreetTile );
    ivec3 high = ivec3( t & 63, ( t >> 6 ) & 15, t >> 10 ) - ivec3( 32, 4, 32 );
    streetPosition = position * ( 1.0 / ${SCALE}.0 ) + vec3( high ) * 32.0;
  }
  #define position streetPosition
#endif
`);
}
