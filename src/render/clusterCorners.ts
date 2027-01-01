/**
 * The file already has an exact grid. Keep the low 16 bits of x, y, z and use a
 * fourth short for their high bits (5, 6, 4) and the grid of the model. No
 * per-page scale or rounding: coincident edges on different pages stay equal.
 */
export function packCorners(bytes: ArrayBuffer, step: number): ArrayBuffer {
  if (step !== 1 / 8192 && step !== 1 / 32768) throw new Error('unknown cluster grid');
  const grid = step === 1 / 32768 ? 32768 : 0;
  const words = new Int32Array(bytes), shorts = new Uint16Array(bytes);
  let to = 0;
  for (let i = 0; i < words.length; i += 5) {
    const x = words[i] + 1048576, y = words[i + 1] + 2097152, z = words[i + 2] + 524288;
    if (x >>> 21 || y >>> 22 || z >>> 20) throw new Error('cluster outside its grid');
    shorts[to * 2] = x;
    shorts[to * 2 + 1] = y;
    shorts[to * 2 + 2] = z;
    shorts[to * 2 + 3] = (x >>> 16) | ((y >>> 16) << 5) | ((z >>> 16) << 11) | grid;
    words[to + 2] = words[i + 3];
    words[to + 3] = words[i + 4];
    to += 4;
  }
  const size = to * 4;
  return (bytes as ArrayBuffer & { transfer?: (size: number) => ArrayBuffer }).transfer?.(size) ?? bytes.slice(0, size);
}

export const CLUSTER_POSITION = /* glsl */ `
layout( location = 0 ) in uvec4 aGrid;
vec3 clusterPosition() {
  uvec3 high = ( aGrid.www >> uvec3( 0, 5, 11 ) ) & uvec3( 31, 63, 15 );
  ivec3 p = ivec3( aGrid.xyz | ( high << 16u ) ) - ivec3( 1048576, 2097152, 524288 );
  return vec3( p ) * ( aGrid.w >= 32768u ? 1.0 / 32768.0 : 1.0 / 8192.0 );
}`;
