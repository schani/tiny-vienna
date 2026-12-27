import type * as THREE from 'three';
import { free } from './free';

export interface CutTask {
  id: number;
  /** side of a tile, in metres */
  tile: number;
  position: Float32Array;
}
/** corners of all tiles in a row; null for a mesh not much wider than a tile */
export type Tiles = { index: Uint32Array; ranges: Array<{ from: number; to: number; box: number[] }> } | null;
export interface CutResult {
  id: number;
  tiles: Tiles;
}
/** numbers per corner, one corner after the other */
export interface Corners {
  array: THREE.TypedArray;
  stride: number;
}
export interface CoarseTask {
  id: number;
  cell: number;
  /** side of the tiles for the twin, if it is still large */
  cutInto: number;
  /** the corners of the triangles, if they share them */
  index: Uint16Array | Uint32Array | null;
  position: Corners;
  /** what the numbers of `position` stand for */
  scale: number;
  others: Corners[];
}
export interface CoarseResult extends Pick<CoarseTask, 'id' | 'others'> {
  position: Float32Array;
  coarseTiles: Tiles;
}

/** corners above which tiles pay for their extra draw calls */
export const HEAVY = 60000;

/** One index per tile over the shared corners. */
function cut({ id, tile, position: p }: CutTask): CutResult {
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) {
    minX = Math.min(minX, p[i]);
    maxX = Math.max(maxX, p[i]);
    minZ = Math.min(minZ, p[i + 2]);
    maxZ = Math.max(maxZ, p[i + 2]);
  }
  if (Math.max(maxX - minX, maxZ - minZ) < tile * 1.6) return { id, tiles: null };
  const nx = Math.ceil((maxX - minX) / tile), nz = Math.ceil((maxZ - minZ) / tile);
  const tris = p.length / 9;
  const of = new Uint16Array(tris);
  const count = new Uint32Array(nx * nz + 1);
  for (let t = 0; t < tris; t++) {
    const x = (p[t * 9] + p[t * 9 + 3] + p[t * 9 + 6]) / 3, z = (p[t * 9 + 2] + p[t * 9 + 5] + p[t * 9 + 8]) / 3;
    const k = Math.min(nz - 1, Math.floor((z - minZ) / tile)) * nx + Math.min(nx - 1, Math.floor((x - minX) / tile));
    of[t] = k;
    count[k + 1]++;
  }
  for (let k = 0; k < nx * nz; k++) count[k + 1] += count[k];
  const at = count.slice();
  const index = new Uint32Array(tris * 3);
  for (let t = 0; t < tris; t++) {
    const i = at[of[t]]++ * 3;
    index[i] = t * 3;
    index[i + 1] = t * 3 + 1;
    index[i + 2] = t * 3 + 2;
  }
  const ranges: Array<{ from: number; to: number; box: number[] }> = [];
  for (let k = 0; k < nx * nz; k++) {
    if (count[k + 1] === count[k]) continue;
    const [from, to] = [count[k] * 3, count[k + 1] * 3];
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = from; i < to; i++)
      for (let a = 0; a < 3; a++) {
        const v = p[index[i] * 3 + a];
        if (v < box[a]) box[a] = v;
        if (v > box[a + 3]) box[a + 3] = v;
      }
    ranges.push({ from, to, box });
  }
  return { id, tiles: { index, ranges } };
}

/** x, y, z of every corner of every triangle */
function corner({ array, stride }: Corners, index: CoarseTask['index'], scale: number): Float32Array {
  if (!index && scale === 1 && array instanceof Float32Array) return array;
  const n = index ? index.length : array.length / stride;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0, c = (index ? index[i] : i) * stride; k < 3; k++) out[i * 3 + k] = array[c + k] * scale;
  return out;
}

/**
 * Coarse twin of a triangle soup for the view from afar: corners snap to a grid, triangles that collapse go.
 * Corners in one cell share a position, so no gaps open; colour, normal and building stay per corner.
 */
self.onmessage = (e: MessageEvent<CoarseTask | CutTask>) => {
  if ('tile' in e.data) {
    const cutUp = cut(e.data);
    free(e.data.position);
    return (self as unknown as Worker).postMessage(cutUp, cutUp.tiles ? [cutUp.tiles.index.buffer as ArrayBuffer] : []);
  }
  const { id, cell, cutInto, index, others } = e.data;
  const position = corner(e.data.position, index, e.data.scale);
  const corners = position.length / 3;
  let bits = 1;
  while (1 << bits < corners * 1.4) bits++;
  const mask = (1 << bits) - 1;
  const slot = new Int32Array(1 << bits).fill(-1);
  const cx: number[] = [], cy: number[] = [], cz: number[] = [];
  const sum: number[] = [];
  const of = new Int32Array(corners);
  for (let i = 0; i < corners; i++) {
    const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2];
    const a = Math.round(x / cell), b = Math.round(y / cell), c = Math.round(z / cell);
    let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mask;
    let k: number;
    while ((k = slot[h]) >= 0 && (cx[k] !== a || cy[k] !== b || cz[k] !== c)) h = (h + 1) & mask;
    if (k < 0) {
      k = slot[h] = cx.length;
      cx.push(a);
      cy.push(b);
      cz.push(c);
      sum.push(0, 0, 0, 0);
    }
    of[i] = k;
    sum[k * 4] += x;
    sum[k * 4 + 1] += y;
    sum[k * 4 + 2] += z;
    sum[k * 4 + 3]++;
  }
  const keep: number[] = [];
  const known = new Map<number, number[]>();
  const n = cx.length;
  for (let t = 0; t < corners; t += 3) {
    const a = of[t], b = of[t + 1], c = of[t + 2];
    if (a === b || b === c || a === c) continue;
    // the same three cells the same way round: one triangle hides the other
    const [p, q, r] = a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b];
    const key = p * n + q;
    const seen = known.get(key);
    if (seen?.includes(r)) continue;
    if (seen) seen.push(r);
    else known.set(key, [r]);
    keep.push(t);
  }
  const pos = new Float32Array(keep.length * 9);
  keep.forEach((t, i) => {
    for (let k = 0; k < 3; k++) {
      const s = of[t + k] * 4;
      for (let a = 0; a < 3; a++) pos[(i * 3 + k) * 3 + a] = sum[s + a] / sum[s + 3];
    }
  });
  const rest = others.map(({ array, stride }) => {
    const out = new (array.constructor as new (n: number) => THREE.TypedArray)(keep.length * 3 * stride);
    let to = 0;
    for (const t of keep) for (let k = t; k < t + 3; k++) for (let i = (index ? index[k] : k) * stride, end = i + stride; i < end; i++) out[to++] = array[i];
    return { array: out, stride };
  });
  for (const a of [position, of, slot, index, e.data.position.array, ...others.map((o) => o.array)]) free(a);
  const coarseTiles = pos.length / 3 > HEAVY ? cut({ id, tile: cutInto, position: pos }).tiles : null;
  (self as unknown as Worker).postMessage({ id, position: pos, others: rest, coarseTiles } satisfies CoarseResult, [pos.buffer, ...rest.map((r) => r.array.buffer), ...(coarseTiles ? [coarseTiles.index.buffer] : [])] as Transferable[]);
};
