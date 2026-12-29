import * as THREE from 'three';
import { free } from './free';

/** Old houses are out of true: eaves sag, walls lean and bulge. What touches moves alike, so no gaps open. */

/** upright edges are cut at multiples of this height; in between all is straight, so that walls cut elsewhere too still meet */
export const LEVEL = 8;
/** metres that a point of a building with its foot at `y0` is out of place */
export const CROOKED = /* glsl */ `vec3 crooked( vec3 p, float y0 ) {
  float low = floor( p.y / ${LEVEL}.0 ) * ${LEVEL}.0;
  float t = ( p.y - low ) / ${LEVEL}.0;
  vec2 y = vec2( low, low + ${LEVEL}.0 );
  vec2 k = vec2( 1.0 - t, t ) * smoothstep( 0.3, 3.5, y - y0 );
  // walls lean in waves so long that nothing on them sinks in; eaves and ridges sag in shorter ones
  return vec3(
    0.07 * dot( k, sin( p.z * 0.13 + y * 0.09 + 1.7 * sin( p.x * 0.05 ) ) ),
    ( k.x + k.y ) * ( 0.045 * sin( p.x * 0.29 + p.z * 0.21 + 1.6 * sin( p.z * 0.09 - p.x * 0.06 ) ) + 0.012 * sin( p.x * 0.53 - p.z * 0.61 + 1.3 * sin( p.x * 0.17 + p.z * 0.23 ) ) ),
    0.07 * dot( k, sin( p.x * 0.13 - y * 0.08 + 1.6 * sin( p.z * 0.05 ) ) )
  );
}
`;
/** longer edges are cut to let them bend; `userData.span` of a mesh asks for less */
const SPAN = 8;
/** where between two corners an upright edge passes a level, else 0 */
function levelAt(v: ArrayLike<number>, i: number, j: number): number {
  const a = v[i + 1];
  const b = v[j + 1];
  const x = v[j] - v[i];
  const z = v[j + 2] - v[i + 2];
  const y = b - a;
  if (y * y < 0.25 || x * x + z * z > 0.01 * y * y) return 0;
  const level = Math.round((a + b) / 2 / LEVEL) * LEVEL;
  return (level - a) * (b - level) > 0.02 * Math.abs(y) ? (level - a) / y : 0;
}

/** level length of an edge over `span` metres, squared, else 0; edges that pass a level come first */
function stiff(v: ArrayLike<number>, i: number, j: number, span: number): number {
  const x = v[i] - v[j];
  const y = v[i + 1] - v[j + 1];
  const z = v[i + 2] - v[j + 2];
  const flat = x * x + z * z;
  if (y * y > 0.25 && flat < 0.01 * y * y && levelAt(v, i, j)) return 1e6;
  return flat > span * span ? flat : 0;
}

/** `g` must not share its corners with another geometry. Halves the edges that have to bend, and cuts upright ones at the levels. Neighbours are cut at the same points. */
export function supple(g: THREE.BufferGeometry, span = SPAN): void {
  const pos = g.getAttribute('position').array;
  const n = pos.length / 3;
  const long: number[] = [];
  for (let t = 0; t < n; t += 3) {
    const p = t * 3;
    if (stiff(pos, p, p + 3, span) || stiff(pos, p + 3, p + 6, span) || stiff(pos, p + 6, p, span)) long.push(t);
  }
  if (!long.length || g.groups.length) return;
  const names = ['position', ...Object.keys(g.attributes).filter((name) => name !== 'position')];
  const attrs = names.map((name) => g.getAttribute(name) as THREE.BufferAttribute);
  // a corner is a row with the values of all attributes, the position first
  const width = attrs.reduce((s, a) => s + a.itemSize, 0);
  const tri = 3 * width;
  const open = new Float64Array(tri * 128);
  let done = new Float32Array(long.length * tri * 3);
  let used = 0;
  for (const t of long) {
    let o = 0;
    for (let i = t; i < t + 3; i++) for (const { array, itemSize } of attrs) for (let s = 0; s < itemSize; s++) open[o++] = array[i * itemSize + s];
    for (let top = 0; top >= 0; ) {
      const a = top * tri;
      const [b, c] = [a + width, a + 2 * width];
      const ab = stiff(open, a, b, span);
      const bc = stiff(open, b, c, span);
      const ca = stiff(open, c, a, span);
      const most = Math.max(ab, bc, ca);
      if (!most) {
        if (used + tri > done.length) {
          const more = new Float32Array(done.length * 2);
          more.set(done);
          free(done);
          done = more;
        }
        for (let s = 0; s < tri; s++) done[used + s] = open[a + s];
        used += tri;
        top--;
        continue;
      }
      // the longest edge p-q gets the middle m; p, m, r stays in place, m, q, r goes on top
      const [p, q, r] = most === ab ? [a, b, c] : most === bc ? [b, c, a] : [c, a, b];
      const m = a + tri;
      const t = levelAt(open, p, q) || 0.5;
      for (let s = 0; s < width; s++) {
        const [vp, vq, vr] = [open[p + s], open[q + s], open[r + s]];
        const mid = vp + (vq - vp) * t;
        open[a + s] = vp;
        open[b + s] = mid;
        open[c + s] = vr;
        open[m + s] = mid;
        open[m + width + s] = vq;
        open[m + 2 * width + s] = vr;
      }
      top++;
    }
  }
  const corners = used / width;
  let from = 0;
  attrs.forEach((a, k) => {
    const size = a.itemSize;
    const to = new (a.array.constructor as new (n: number) => THREE.TypedArray)((n + corners - long.length * 3) * size);
    to.set(a.array);
    // the first ones take the place of the long triangles
    const first = long.length * 3;
    for (let i = 0; i < first; i++) for (let s = 0, at = (long[(i / 3) | 0] + (i % 3)) * size; s < size; s++) to[at + s] = done[i * width + from + s];
    for (let i = first, at = n * size; i < corners; i++) for (let s = 0; s < size; s++) to[at++] = done[i * width + from + s];
    from += size;
    free(a.array);
    g.setAttribute(names[k], new THREE.BufferAttribute(to, size, a.normalized));
  });
  free(done);
}
