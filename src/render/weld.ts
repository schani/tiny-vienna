import type * as THREE from 'three';
import { free } from './free';

/** Makes finished shapes small: corners shared between triangles, short numbers, and a coarse twin for the view from afar. Runs in workers. */

/** An attribute as it lies in memory. */
export interface Part {
  name: string;
  array: THREE.TypedArray;
  size: number;
  /** numbers from one corner to the next, and the place of the first */
  stride: number;
  offset: number;
  normalized: boolean;
}
export interface Task {
  id: number;
  /** the corners of the triangles, if they share them */
  index: Uint16Array | Uint32Array | null;
  /** the first one is the position */
  parts: Part[];
  /** the shape itself, in tiles of so many metres; null if only the twin is wanted */
  near: { tile: number } | null;
  /** its coarse twin: metres it may leave out, and side of its tiles */
  coarse: { cell: number; tile: number } | null;
}
/** Triangles around one place, with corners of their own: numbers in the index count from `corner`. */
export interface Chunk {
  corner: number;
  from: number;
  count: number;
  box: number[];
}
/** Corners that are alike in everything are there once. The chunks lie one after the other: thousands of small buffers would each fill up whole pages of memory. */
export interface Welded {
  arrays: THREE.TypedArray[];
  index: Uint16Array;
  chunks: Chunk[];
  /** see runs.ts */
  runs?: Float32Array;
  /** where its part of shared buffers begins, see `pool` in shapes.ts */
  shared?: { buffers: Array<{ buffer: THREE.InterleavedBuffer; base: number } | null>; index: { buffer: THREE.BufferAttribute; base: number } | null };
}
export interface Result {
  id: number;
  /** where the attributes are in `arrays` */
  layout: Array<Omit<Part, 'array'> & { at: number }>;
  /** attributes with the same value at every corner */
  constants: Array<{ name: string; value: number[] }>;
  near: Welded | null;
  coarse: Welded | null;
  /** typical displacement in local units, including detail lost to collapsed triangles */
  error?: number;
}

/** corners above which tiles pay for their extra draw calls */
const HEAVY = 60000;
/** a chunk's corners are numbered with two bytes */
const MOST = 65535;
const MOST_INDEX = 1 << 19;

/** Normals take four bytes a corner instead of twelve, colour and building eight instead of sixteen. */
function shrink(parts: Part[], constants: Result['constants']): Part[] {
  const own = (name: string, size: number) => parts.find((p) => p.name === name && p.stride === size && p.size === size);
  let out = parts;
  const instead = (old: Array<Part | undefined>, made: Part[]) => {
    out = out.filter((p) => !old.includes(p)).concat(made);
    for (const p of old) free(p?.array);
  };
  const normal = own('normal', 3);
  if (normal?.array instanceof Float32Array) instead([normal], [{ name: 'normal', array: shortNormals(normal.array), size: 4, stride: 4, offset: 0, normalized: true }]);
  const color = own('color', 3), building = own('aBld', 1);
  if (!color) {
    if (building && building.array.BYTES_PER_ELEMENT < 4) instead([building], [{ ...building, array: Float32Array.from(building.array) }]);
    return out;
  }
  const from = color.array, ids = building?.array, n = from.length / 3;
  const one = from instanceof Float32Array ? 65535 : 1, half = one > 1 ? 0.5 : 0;
  const [r, g, b] = [from[0], from[1], from[2]];
  let same = true, bright = false;
  for (let i = 0; i < from.length; i += 3) {
    if (from[i] !== r || from[i + 1] !== g || from[i + 2] !== b) same = false;
    if (from[i] * one > 65535 || from[i + 1] * one > 65535 || from[i + 2] * one > 65535) bright = true;
  }
  if (same) constants.push({ name: 'color', value: [r, g, b].map((v) => (one > 1 ? v : v / 65535)) });
  if (same || bright) {
    const alone = new Uint16Array(ids ? n * 2 : 0);
    for (let i = 0; ids && i < n; i++) alone[i * 2] = ids[i];
    instead([same ? color : undefined, building], ids ? [{ name: 'aBld', array: alone, size: 1, stride: 2, offset: 0, normalized: false }] : []);
    return out;
  }
  const to = new Uint16Array(n * 4);
  for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
    to[k] = from[j] * one + half;
    to[k + 1] = from[j + 1] * one + half;
    to[k + 2] = from[j + 2] * one + half;
    if (ids) to[k + 3] = ids[i];
  }
  const made: Part[] = [{ name: 'color', array: to, size: 3, stride: 4, offset: 0, normalized: true }];
  if (ids) made.push({ name: 'aBld', array: to, size: 1, stride: 4, offset: 3, normalized: false });
  instead([color, building], made);
  return out;
}

export function shortNormals(from: Float32Array): Int8Array {
  const n = from.length / 3, to = new Int8Array(n * 4);
  for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
    to[k] = Math.round(from[j] * 127);
    to[k + 1] = Math.round(from[j + 1] * 127);
    to[k + 2] = Math.round(from[j + 2] * 127);
  }
  return to;
}

/** the triangles in the order of their tiles, and where each tile begins; null for something not much wider than a tile */
function sortByTile(p: Float32Array, tile: number): { order: Uint32Array; starts: Uint32Array } | null {
  if (p.length / 3 <= HEAVY) return null;
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) {
    minX = Math.min(minX, p[i]);
    maxX = Math.max(maxX, p[i]);
    minZ = Math.min(minZ, p[i + 2]);
    maxZ = Math.max(maxZ, p[i + 2]);
  }
  if (Math.max(maxX - minX, maxZ - minZ) < tile * 1.6) return null;
  const nx = Math.ceil((maxX - minX) / tile), nz = Math.ceil((maxZ - minZ) / tile);
  const tris = p.length / 9;
  const of = new Uint16Array(tris);
  const starts = new Uint32Array(nx * nz + 1);
  for (let t = 0; t < tris; t++) {
    const x = (p[t * 9] + p[t * 9 + 3] + p[t * 9 + 6]) / 3, z = (p[t * 9 + 2] + p[t * 9 + 5] + p[t * 9 + 8]) / 3;
    const k = Math.min(nz - 1, Math.floor((z - minZ) / tile)) * nx + Math.min(nx - 1, Math.floor((x - minX) / tile));
    of[t] = k;
    starts[k + 1]++;
  }
  for (let k = 0; k < nx * nz; k++) starts[k + 1] += starts[k];
  const at = starts.slice();
  const order = new Uint32Array(tris);
  for (let t = 0; t < tris; t++) order[at[of[t]]++] = t;
  return { order, starts };
}

// one after the other uses these: thousands of meshes would otherwise ask for megabytes each
const table = new Int32Array(1 << 17);
const scratchIndex = new Uint16Array(MOST_INDEX);
let scratchRows = new Uint32Array(0);
const row = new Uint32Array(64);

/**
 * Joins corners that are alike in everything. `pos`: x, y, z of each corner of each triangle; `others`: the rest, one array per buffer;
 * `source`: the corner of `others` that belongs to one of `pos`.
 */
function weld(pos: Float32Array, others: Array<{ array: THREE.TypedArray; stride: number }>, source: Uint16Array | Uint32Array | null, tile: number): Welded {
  const chunks: Chunk[] = [];
  /** what is finished, by buffer; the index last */
  const pieces: THREE.TypedArray[][] = Array.from({ length: others.length + 2 }, () => []);
  let allCorners = 0, allIndex = 0;
  const posWords = new Uint32Array(pos.buffer, pos.byteOffset, pos.length);
  const words = others.map(({ array: a }) => new Uint32Array(a.buffer as ArrayBuffer, a.byteOffset, a.byteLength >> 2));
  const per = others.map(({ array, stride }) => (stride * array.BYTES_PER_ELEMENT) >> 2);
  const m = others.length;
  /** words of a corner, all of its attributes in a row */
  const wide = per.reduce((s, n) => s + n, 3);
  const most = Math.min(MOST + 1, pos.length / 3 + 3);
  if (scratchRows.length < most * wide) scratchRows = new Uint32Array(most * wide);
  const rows = scratchRows;
  let size = 256;
  while (size < most * 1.5 && size < table.length) size *= 2;
  const mask = size - 1;
  let corners = 0, count = 0;
  let box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const flush = () => {
    if (count) {
      for (let b = 0, from = 0; b <= m; b++) {
        const n = b ? per[b - 1] : 3, o = new Uint32Array(corners * n);
        for (let k = 0, at = from, to = 0; k < corners; k++, at += wide) for (let q = 0; q < n; q++) o[to++] = rows[at + q];
        pieces[b].push(o);
        from += n;
      }
      pieces[m + 1].push(scratchIndex.slice(0, count));
      chunks.push({ corner: allCorners, from: allIndex, count, box });
      allCorners += corners;
      allIndex += count;
    }
    corners = count = 0;
    box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    table.fill(-1, 0, size);
  };
  flush();
  const three = [0, 0, 0];
  const add = (t: number) => {
    if (corners > MOST - 3 || count > MOST_INDEX - 3) flush();
    for (let c = 0; c < 3; c++) {
      const i = t * 3 + c, p = i * 3, s = source ? source[i] : i;
      row[0] = posWords[p];
      row[1] = posWords[p + 1];
      row[2] = posWords[p + 2];
      for (let b = 0, to = 3; b < m; b++) for (let w = words[b], n = per[b], at = s * n, end = at + n; at < end; at++) row[to++] = w[at];
      let h = 0;
      for (let k = 0; k < wide; k++) h = Math.imul(h ^ (h >>> 15) ^ row[k], 0x27d4eb2f);
      h = (h ^ (h >>> 13)) & mask;
      let found = -1;
      search: for (let k = table[h]; k >= 0; h = (h + 1) & mask, k = table[h]) {
        for (let q = 0, at = k * wide; q < wide; q++) if (rows[at + q] !== row[q]) continue search;
        found = k;
        break;
      }
      if (found < 0) {
        found = table[h] = corners++;
        for (let q = 0, at = found * wide; q < wide; q++) rows[at + q] = row[q];
        for (let a = 0; a < 3; a++) {
          const v = pos[p + a];
          if (v < box[a]) box[a] = v;
          if (v > box[a + 3]) box[a + 3] = v;
        }
      }
      three[c] = found;
    }
    // nothing to see
    if (three[0] === three[1] || three[1] === three[2] || three[0] === three[2]) return;
    scratchIndex[count++] = three[0];
    scratchIndex[count++] = three[1];
    scratchIndex[count++] = three[2];
  };
  const sorted = sortByTile(pos, tile);
  if (!sorted) for (let t = 0, n = pos.length / 9; t < n; t++) add(t);
  else
    for (let k = 0; k + 1 < sorted.starts.length; k++) {
      for (let i = sorted.starts[k]; i < sorted.starts[k + 1]; i++) add(sorted.order[i]);
      flush();
    }
  flush();
  const join = <A extends THREE.TypedArray>(list: THREE.TypedArray[], all: A): A => {
    let to = 0;
    for (const a of list) {
      all.set(a, to);
      to += a.length;
      free(a);
    }
    return all;
  };
  const arrays = [Float32Array, ...others.map((o) => o.array.constructor as new (b: ArrayBuffer) => THREE.TypedArray)].map((Kind, b) => new Kind(join(pieces[b], new Uint32Array(allCorners * (b ? per[b - 1] : 3))).buffer));
  return { arrays, index: join(pieces[m + 1], new Uint16Array(allIndex)), chunks };
}

/**
 * Coarse twin for the view from afar: corners snap to a grid, triangles that collapse go. Corners in one cell share a position,
 * so no gaps open; colour, normal and building stay per corner. Returns the positions, and which corners they were.
 */
function coarsen(position: Float32Array, cell: number): { pos: Float32Array; source: Uint32Array; error: number } {
  const corners = position.length / 3;
  let bits = 1;
  while (1 << bits < corners * 1.4) bits++;
  const mask = (1 << bits) - 1;
  const slot = new Int32Array(1 << bits).fill(-1);
  // cell, and sum of the corners in it
  let room = Math.max(1024, corners >> 3);
  let cx = new Int32Array(room), cy = new Int32Array(room), cz = new Int32Array(room), many = new Uint32Array(room), sum = new Float32Array(room * 3);
  const wider = <A extends Int32Array | Uint32Array | Float32Array>(a: A): A => {
    const b = new (a.constructor as new (n: number) => A)(a.length * 2);
    b.set(a);
    free(a);
    return b;
  };
  const of = new Int32Array(corners);
  let n = 0;
  for (let i = 0; i < corners; i++) {
    const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2];
    const a = Math.round(x / cell), b = Math.round(y / cell), c = Math.round(z / cell);
    let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mask;
    let k: number;
    while ((k = slot[h]) >= 0 && (cx[k] !== a || cy[k] !== b || cz[k] !== c)) h = (h + 1) & mask;
    if (k < 0) {
      if (n === room) {
        room *= 2;
        [cx, cy, cz, many, sum] = [wider(cx), wider(cy), wider(cz), wider(many), wider(sum)];
      }
      k = slot[h] = n++;
      cx[k] = a;
      cy[k] = b;
      cz[k] = c;
    }
    of[i] = k;
    // from the middle of the cell, which keeps the sums small
    sum[k * 3] += x - a * cell;
    sum[k * 3 + 1] += y - b * cell;
    sum[k * 3 + 2] += z - c * cell;
    many[k]++;
  }
  // Choose one position per cell, also where a flat face meets curved
  // ornament. Snapping them separately would tear open triangle fans.
  const weight = new Float32Array(n);
  const keep = new Uint32Array(corners / 3);
  let kept = 0;
  slot.fill(-1);
  /** the three cells of a triangle, the lowest first */
  const p3 = new Int32Array(3), q3 = new Int32Array(3);
  const cells = (t: number, out: Int32Array) => {
    const a = of[t], b = of[t + 1], c = of[t + 2];
    const s = a < b && a < c ? 0 : b < c ? 1 : 2;
    out[0] = of[t + s];
    out[1] = of[t + ((s + 1) % 3)];
    out[2] = of[t + ((s + 2) % 3)];
    return a !== b && b !== c && a !== c;
  };
  triangles: for (let t = 0; t < corners; t += 3) {
    if (!cells(t, p3)) continue;
    // the same three cells the same way round: one triangle hides the other
    let h = (Math.imul(p3[0], 73856093) ^ Math.imul(p3[1], 19349663) ^ Math.imul(p3[2], 83492791)) & mask;
    for (let k = slot[h]; k >= 0; h = (h + 1) & mask, k = slot[h]) {
      cells(k, q3);
      if (p3[0] === q3[0] && p3[1] === q3[1] && p3[2] === q3[2]) continue triangles;
    }
    // A thin moulding may have hundreds of vertices beside just one corner
    // of the wall. Let the largest surviving face anchor that cell instead
    // of pulling the wall through the moulding. The rest keep their mean.
    const area = areaSquared(position, t * 3);
    if (area > cell ** 4) for (let j = t; j < t + 3; j++) {
      const k = of[j];
      if (area <= weight[k]) continue;
      weight[k] = area;
      sum[k * 3] = position[j * 3] - cx[k] * cell;
      sum[k * 3 + 1] = position[j * 3 + 1] - cy[k] * cell;
      sum[k * 3 + 2] = position[j * 3 + 2] - cz[k] * cell;
      many[k] = 1;
    }
    slot[h] = t;
    keep[kept++] = t;
  }
  const pos = new Float32Array(kept * 9), source = new Uint32Array(kept * 3);
  let spread = 0;
  for (let i = 0; i < kept; i++) {
    const start = keep[i], out = i * 9;
    let shift = 0;
    for (let k = 0; k < 3; k++) {
      const t = start + k, s = of[t], to = out + k * 3;
      source[i * 3 + k] = t;
      const x = cx[s] * cell + sum[s * 3] / many[s], y = cy[s] * cell + sum[s * 3 + 1] / many[s], z = cz[s] * cell + sum[s * 3 + 2] / many[s];
      pos[to] = x;
      pos[to + 1] = y;
      pos[to + 2] = z;
      shift += (x - position[t * 3]) ** 2 + (y - position[t * 3 + 1]) ** 2 + (z - position[t * 3 + 2]) ** 2;
    }
    spread += shift;
  }
  const lost = 1 - kept * 3 / corners;
  const error = Math.sqrt(spread / Math.max(1, kept * 3) + lost * (cell * 0.15) ** 2);
  for (const a of [slot, of, cx, cy, cz, sum, many, keep, weight]) free(a);
  return { pos, source, error };
}

/** Squared double area. */
function areaSquared(p: Float32Array, i: number): number {
  const a = p[i + 3] - p[i], b = p[i + 4] - p[i + 1], c = p[i + 5] - p[i + 2];
  const x = p[i + 6] - p[i], y = p[i + 7] - p[i + 1], z = p[i + 8] - p[i + 2];
  return (b * z - c * y) ** 2 + (c * x - a * z) ** 2 + (a * y - b * x) ** 2;
}

/** x, y, z of every corner of every triangle */
function soup({ array, stride, offset }: Part, index: Task['index']): Float32Array {
  if (!index && stride === 3 && array instanceof Float32Array) return array;
  const n = index ? index.length : array.length / stride;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0, c = (index ? index[i] : i) * stride + offset; k < 3; k++) out[i * 3 + k] = array[c + k];
  return out;
}

/** Takes the arrays of `task` away. */
export function shape({ id, index, parts: [first, ...rest], near, coarse }: Task): Result {
  const position = soup(first, index);
  const constants: Result['constants'] = [];
  const parts = near ? shrink(rest, constants) : rest;
  const buffers = [...new Set(parts.map((p) => p.array))].map((array) => ({ array, stride: parts.find((p) => p.array === array)!.stride }));
  const layout: Result['layout'] = [
    { name: 'position', size: 3, stride: 3, offset: 0, normalized: false, at: 0 },
    ...parts.map(({ array, ...p }) => ({ ...p, at: buffers.findIndex((b) => b.array === array) + 1 })),
  ];
  const result: Result = { id, layout, constants, near: null, coarse: null };
  if (coarse) {
    const { pos, source, error } = coarsen(position, coarse.cell);
    result.error = error;
    if (index) for (let i = 0; i < source.length; i++) source[i] = index[source[i]];
    result.coarse = weld(pos, buffers, source, coarse.tile);
    free(pos);
    free(source);
  }
  if (near) result.near = weld(position, buffers, index, near.tile);
  for (const a of [position, first.array, index, ...buffers.map((b) => b.array)]) free(a);
  return result;
}

/** the memory of a result, for handing it on */
export const memoryOf = (r: Result): Transferable[] => [r.near, r.coarse].flatMap((w) => (w ? [...w.arrays, w.index, ...(w.runs ? [w.runs] : [])].map((a) => a.buffer as ArrayBuffer) : []));
