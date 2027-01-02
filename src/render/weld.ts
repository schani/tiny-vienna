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
  coarse: { cell: number; tile: number; walls?: boolean; pane?: boolean; front?: boolean; enclosure?: boolean; street?: boolean } | null;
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
  /** Square-root colour bytes, including after a trip through a crate. */
  painted?: boolean;
  /** Small instanced displays travel with their room, including their placements. */
  copies?: { matrix: Float32Array; color?: Float32Array };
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
  /** Fourth normal byte holds authored vertex locks until thin(). */
  front?: boolean;
  /** Street meshes already simplified in the worker do not need a second pass during bake. */
  thinned?: boolean;
  /** typical displacement in local units, including detail lost to collapsed triangles */
  error?: number;
  /** Double area for combining the errors of all materials of a building. */
  area?: number;
}

/** corners above which tiles pay for their extra draw calls */
const HEAVY = 60000;
/** a chunk's corners are numbered with two bytes */
const MOST = 65535;
const MOST_INDEX = 1 << 19;

/** Normals take four bytes a corner instead of twelve, colour and building eight instead of sixteen. */
function shrink(parts: Part[], constants: Result['constants'], pane = false): Part[] {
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
  let same = !pane, bright = false;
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
function weld(pos: Float32Array, others: Array<{ array: THREE.TypedArray; stride: number }>, source: Uint16Array | Uint32Array | null, tile: number, flags?: Int8Array): Welded {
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
    if (flags?.[t] === 2) return;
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
 * A bevel can straddle a grid boundary even when both ends are a few
 * centimetres apart. Snapping them independently stretches its underside
 * (including its dark colour and normal) across a whole course of masonry.
 * Contract short edges onto a broad incident face first. Only move along
 * real edges, never between two nearby disconnected skins. Use the same
 * destination for all copies at a normal, colour or texture seam.
 */
function anchors(p: Float32Array, cell: number, slot: Int32Array, colour?: Uint16Array): Uint32Array {
  const n = p.length / 3, mask = slot.length - 1;
  const vertex = new Uint32Array(n), area = new Float32Array(n);
  const owner = new Uint32Array(n);
  const bits = new Uint32Array(p.buffer, p.byteOffset, p.length);
  const width = cell * 0.22, min = cell ** 4 * 0.16;
  for (let t = 0; t < n; t += 3) {
    const a = areaSquared(p, t * 3);
    for (let j = t; j < t + 3; j++) {
      const i = j * 3;
      let h = (Math.imul(bits[i], 73856093) ^ Math.imul(bits[i + 1], 19349663) ^ Math.imul(bits[i + 2], 83492791)) & mask;
      let k: number;
      while ((k = slot[h]) >= 0 && (p[k * 3] !== p[i] || p[k * 3 + 1] !== p[i + 1] || p[k * 3 + 2] !== p[i + 2])) h = (h + 1) & mask;
      if (k < 0) k = slot[h] = j;
      vertex[j] = k;
      if (a > area[k]) {
        area[k] = a;
        owner[k] = t;
      }
    }
  }
  // No more lookups. Reuse the hash table as a vertex remap.
  const best = slot;
  for (let i = 0; i < n; i++) best[i] = i;
  for (let t = 0; t < n; t += 3) for (let j = t; j < t + 3; j++) {
    let a = vertex[j], b = vertex[j === t + 2 ? t : j + 1];
    if (area[a] > area[b]) [a, b] = [b, a];
    if (area[b] < min || area[b] <= Math.max(area[a] * 9, area[best[a]])) continue;
    const i = a * 3, k = b * 3;
    const dx = p[i] - p[k], dy = p[i + 1] - p[k + 1], dz = p[i + 2] - p[k + 2];
    const length2 = dx * dx + dy * dy + dz * dz;
    if (length2 >= width * width) continue;
    // A bevel slopes away from the broad face. A perpendicular reveal
    // separates two layers and a coplanar edge can delimit the opening.
    // Contracting either can pull an entire shop window behind its wall.
    const f = owner[b] * 3;
    const x = p[f + 3] - p[f], y = p[f + 4] - p[f + 1], z = p[f + 5] - p[f + 2];
    const r = p[f + 6] - p[f], h = p[f + 7] - p[f + 1], u = p[f + 8] - p[f + 2];
    const dot = dx * (y * u - z * h) + dy * (z * r - x * u) + dz * (x * h - y * r);
    const cos2 = dot * dot / (area[b] * length2);
    if (cos2 > 0.04 && cos2 < 0.96) best[a] = b;
  }
  for (let i = 0; i < n; i++) vertex[i] = best[vertex[i]];
  slot.fill(-1);
  free(area);
  if (colour) cover(p, vertex, owner, colour);
  free(owner);
  return vertex;
}

/** Project the narrow sides flattened onto each broad face onto its plane.
 * Mix linear colours by projected area, keeping back faces and other layers
 * out. The full shape is already welded. Reuse the true seam indices before the
 * grid merges unconnected surfaces. */
function cover(p: Float32Array, vertex: Uint32Array, owner: Uint32Array, colour: Uint16Array): void {
  const sums = new Map<number, number[]>();
  const inside = (i: number, k: number) => vertex[i] === k || vertex[i + 1] === k || vertex[i + 2] === k;
  for (let t = 0; t < vertex.length; t += 3) {
    const a = vertex[t], b = vertex[t + 1], c = vertex[t + 2];
    if (a !== b && b !== c && c !== a) continue;
    if (a === b && b === c) continue;
    const u = a === b ? a : c, v = a === b ? c : a === c ? b : a;
    const f = owner[u], g = owner[v];
    // Both ends must meet the same broad triangle, or the two triangles
    // of a panel. Find the one containing the surviving edge.
    const face = inside(f, u) && inside(f, v) ? f : inside(g, u) && inside(g, v) ? g : -1;
    if (face < 0 || face === t || vertex[face] === vertex[face + 1] || vertex[face] === vertex[face + 2] || vertex[face + 1] === vertex[face + 2]) continue;
    const i = face * 3, j = t * 3;
    const x = p[i + 3] - p[i], y = p[i + 4] - p[i + 1], z = p[i + 5] - p[i + 2];
    const r = p[i + 6] - p[i], s = p[i + 7] - p[i + 1], h = p[i + 8] - p[i + 2];
    const dx = p[j + 3] - p[j], dy = p[j + 4] - p[j + 1], dz = p[j + 5] - p[j + 2];
    const dr = p[j + 6] - p[j], ds = p[j + 7] - p[j + 1], dh = p[j + 8] - p[j + 2];
    const fraction = ((y * h - z * s) * (dy * dh - dz * ds) + (z * r - x * h) * (dz * dr - dx * dh) + (x * s - y * r) * (dx * ds - dy * dr)) / areaSquared(p, i);
    if (!(fraction > 0 && fraction < 0.5)) continue;
    let sum = sums.get(face);
    if (!sum) sums.set(face, sum = [0, 0, 0, 0]);
    for (let k = 0; k < 3; k++) sum[k] += fraction * colour[t * 4 + k];
    sum[3] += fraction;
  }
  for (const [face, sum] of sums) for (let i = face * 4; i < face * 4 + 12; i += 4) {
    for (let k = 0; k < 3; k++) colour[i + k] = Math.round((colour[i + k] + sum[k]) / (1 + sum[3]));
  }
}

/**
 * Coarse twin for the view from afar: corners snap to a grid, triangles that collapse go. Corners in one cell share a position,
 * so no gaps open; colour, normal and building stay per corner. Returns the positions, and which corners they were.
 */
function coarsen(position: Float32Array, cell: number, walls: boolean, colour?: Uint16Array): { pos: Float32Array; source: Uint32Array; error: number; area: number } {
  const corners = position.length / 3;
  let bits = 1;
  while (1 << bits < corners * 1.4) bits++;
  const mask = (1 << bits) - 1;
  const slot = new Int32Array(1 << bits).fill(-1);
  const anchor = walls ? anchors(position, cell, slot, colour) : null;
  // cell, and sum of the corners in it
  let room = Math.max(1024, corners >> 3);
  let cx = new Int32Array(room), cy = new Int32Array(room), cz = new Int32Array(room), many = new Uint32Array(room), sum = new Float32Array(room * 3);
  const wider = <A extends Int32Array | Uint32Array | Float32Array>(a: A): A => {
    const b = new (a.constructor as new (n: number) => A)(a.length * 2);
    b.set(a);
    free(a);
    return b;
  };
  const of = anchor ?? new Uint32Array(corners);
  let n = 0;
  for (let i = 0; i < corners; i++) {
    const at = (anchor ? anchor[i] : i) * 3;
    const x = position[at], y = position[at + 1], z = position[at + 2];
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
  let kept = 0, total = 0, visible = 0;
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
    if (walls) total += Math.sqrt(areaSquared(position, t * 3));
    if (!cells(t, p3)) continue;
    // the same three cells the same way round: one triangle hides the other
    let h = (Math.imul(p3[0], 73856093) ^ Math.imul(p3[1], 19349663) ^ Math.imul(p3[2], 83492791)) & mask;
    for (let k = slot[h]; k >= 0; h = (h + 1) & mask, k = slot[h]) {
      cells(keep[k], q3);
      if (p3[0] === q3[0] && p3[1] === q3[1] && p3[2] === q3[2]) {
        if (walls && inFront(position, t * 3, keep[k] * 3)) keep[k] = t;
        continue triangles;
      }
    }
    slot[h] = kept;
    keep[kept++] = t;
  }
  // Only the chosen representative of a duplicate may pin corners.
  for (let i = 0; i < kept; i++) {
    const t = keep[i];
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
    // A thousand tiny triangles in an ornament should not dominate a
    // wall. Include the area gained by stretching a sliver as well as
    // the area lost to clustering.
    const area = walls ? Math.sqrt(areaSquared(position, start * 3)) : 1;
    visible += area;
    spread += shift * (walls ? Math.max(area, Math.sqrt(areaSquared(pos, out))) : 1);
  }
  const lost = walls ? Math.max(0, 1 - visible / Math.max(1e-9, total)) : 1 - kept * 3 / corners;
  const error = Math.sqrt(spread / Math.max(1e-9, visible * 3) + lost * (cell * 0.15) ** 2);
  for (const a of [slot, of, cx, cy, cz, sum, many, keep, weight]) free(a);
  return { pos, source, error, area: total };
}

/** When the grid turns two layers into one triangle, compare their
 * actual depths. A non-parallel sliver cannot stand in for a broad face. */
function inFront(p: Float32Array, i: number, j: number): boolean {
  const a = areaSquared(p, i), b = areaSquared(p, j);
  if (a > 9 * b || b > 9 * a) return a > b;
  const x = p[j + 3] - p[j], y = p[j + 4] - p[j + 1], z = p[j + 5] - p[j + 2];
  const r = p[j + 6] - p[j], s = p[j + 7] - p[j + 1], t = p[j + 8] - p[j + 2];
  const nx = y * t - z * s, ny = z * r - x * t, nz = x * s - y * r;
  const depth = (k: number) => (p[k] - p[j]) * nx + (p[k + 1] - p[j + 1]) * ny + (p[k + 2] - p[j + 2]) * nz;
  const u = depth(i), v = depth(i + 3), w = depth(i + 6);
  // Allow for float precision and the slight irregularity of worn walls.
  if (Math.max(u, v, w) - Math.min(u, v, w) <= 0.015 * Math.sqrt(b)) return u + v + w > 0;
  return a > b;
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

// The builder already knows the edges of the opening, its glass and
// the simple surround. Keep those corners out of both cluster averages
// and the duplicate-face test. Only the unmarked soup needs the grid.
function withOpenings(p: Float32Array, cell: number, flags: Int8Array, paint?: Uint16Array) {
  let loose = 0, exact = 0, area = 0;
  for (let i = 0; i < flags.length; i++) {
    if (!flags[i]) loose += 3;
    if (flags[i] > 0) {
      exact += 3;
      area += Math.sqrt(areaSquared(p, i * 9));
    }
  }
  const flat = new Float32Array(loose * 3), back = new Uint32Array(loose);
  const tint = paint && new Uint16Array(loose * 4);
  for (let i = 0, at = 0; i < flags.length; i++) {
    if (flags[i]) continue;
    for (let j = 0; j < 9; j++) flat[3 * at + j] = p[9 * i + j];
    for (let j = 0; j < 3; j++) back[at + j] = 3 * i + j;
    if (tint && paint) for (let j = 0; j < 12; j++) tint[4 * at + j] = paint[12 * i + j];
    at += 3;
  }
  // Spend the triangles on the protected profiles. In the full elevation
  // sweep a 0.85 m residual grid pays for those corners without increasing
  // the number of triangles drawn on the coarse side of the switch.
  const rest = coarsen(flat, Math.max(cell, .85), true, tint);
  const n = rest.source.length;
  const pos = new Float32Array(3 * (n + exact)), source = new Uint32Array(n + exact);
  pos.set(rest.pos);
  for (let i = 0; i < n; i++) source[i] = back[rest.source[i]];
  if (tint && paint) for (let i = 0; i < loose; i++) for (let k = 0; k < 3; k++) paint[4 * back[i] + k] = tint[4 * i + k];
  for (let i = 0, at = n; i < flags.length; i++) {
    if (flags[i] <= 0) continue;
    for (let j = 0; j < 9; j++) pos[3 * at + j] = p[9 * i + j];
    for (let j = 0; j < 3; j++) source[at + j] = 3 * i + j;
    at += 3;
  }
  for (const a of [flat, back, tint, rest.pos, rest.source]) free(a);
  area += rest.area;
  return { pos, source, area, error: rest.error * Math.sqrt(rest.area / Math.max(1e-9, area)) };
}

/** Takes the arrays of `task` away. */
export function shape({ id, index, parts: [first, ...rest], near, coarse }: Task): Result {
  const position = soup(first, index);
  const constants: Result['constants'] = [];
  const parts = near ? shrink(rest, constants, coarse?.pane) : rest;
  if (coarse?.street) {
    // Flat pavement has the same up vector at every corner.
    const n = parts.find(p => p.name === 'normal' && p.stride === 4 && p.array instanceof Int8Array);
    if (n && n.array.every((v, i) => v === (i % 4 === 1 ? 127 : 0))) {
      constants.push({ name: 'normal', value: [0, 1, 0] });
      parts.splice(parts.indexOf(n), 1);
      free(n.array);
    }
  }
  const buffers = [...new Set(parts.map((p) => p.array))].map((array) => ({ array, stride: parts.find((p) => p.array === array)!.stride }));
  const layout: Result['layout'] = [
    { name: 'position', size: 3, stride: 3, offset: 0, normalized: false, at: 0 },
    ...parts.map(({ array, ...p }) => ({ ...p, at: buffers.findIndex((b) => b.array === array) + 1 })),
  ];
  const result: Result = { id, layout, constants, near: null, coarse: null };
  const normals = coarse?.front && !index && parts.find(p => p.name === 'normal' && p.stride === 4)?.array;
  let flags: Int8Array | undefined;
  if (normals instanceof Int8Array) for (let t = 0; t < normals.length; t += 12) {
    const role = normals[t + 3];
    if (!role || role < -1 || role > 3) continue;
    flags ??= new Int8Array(normals.length / 12);
    flags[t / 12] = role;
    normals[t + 3] = normals[t + 7] = normals[t + 11] = 0;
  }
  if (near) result.near = weld(position, buffers, index, near.tile, flags);
  // Only the coarse copy needs the lock, and only until the offline
  // simplifier has seen it. Do not split a near seam at a lock.
  if (flags) result.front = true;
  if (flags && normals instanceof Int8Array) for (let i = 0; i < flags.length; i++) {
    if (flags[i] >= 2) normals[i * 12 + 3] = normals[i * 12 + 7] = normals[i * 12 + 11] = 2;
  }
  if (coarse?.street) {
    // Keep the exact perimeter. The bake removes flat interior triangles.
    result.coarse = weld(position, buffers, index, coarse.tile);
    result.error = 0.004;
  } else if (coarse?.enclosure) {
    // The walls, ceiling, doors and floor belong to different materials.
    // Keep their vertices exactly registered. Grid snapping each material
    // independently can open a skylight even on a perfectly flat slab.
    const pos = new Float32Array(position.length), source = new Uint32Array(position.length / 3);
    let n = 0;
    for (let i = 0; i < position.length; i += 9) {
      let span = 0;
      for (let j = i; j < i + 3; j++) {
        const a = position[j], b = position[j + 3], c = position[j + 6];
        span = Math.max(span, Math.max(a, b, c) - Math.min(a, b, c));
      }
      if (span < 0.16) continue;
      pos.set(position.subarray(i, i + 9), n * 3);
      for (let j = i / 3; j < i / 3 + 3; j++) source[n++] = index ? index[j] : j;
    }
    result.coarse = weld(pos.subarray(0, n * 3), buffers, source.subarray(0, n), coarse.tile);
    result.error = 0.16;
  } else if (coarse?.walls && parts.some(p => p.name === 'aShop')) {
    // Glazing consists of individual sheets with independent room
    // coordinates. Clustering across their borders trades a pair of
    // rectangles for a triangle. Keep the borders for meshoptimizer:
    // coplanar interiors then reduce further than after grid snapping.
    let area = 0;
    for (let i = 0; i < position.length; i += 9) area += Math.sqrt(areaSquared(position, i));
    result.area = area;
    result.error = 0;
    result.coarse = weld(position, buffers, index, coarse.tile);
  } else if (coarse) {
    const paint = coarse.walls && !index && parts.find(p => p.name === 'color' && p.stride === 4 && !p.offset);
    const colour = paint && paint.array instanceof Uint16Array ? paint.array : undefined;
    const { pos, source, error, area } = flags ? withOpenings(position, coarse.cell, flags, colour) : coarsen(position, coarse.cell, !!coarse.walls, colour);
    result.error = error;
    if (area) result.area = area;
    if (index) for (let i = 0; i < source.length; i++) source[i] = index[source[i]];
    result.coarse = weld(pos, buffers, source, coarse.tile);
    free(pos);
    free(source);
  }
  for (const a of [flags, position, first.array, index, ...buffers.map((b) => b.array)]) free(a);
  return result;
}

/** the memory of a result, for handing it on */
export const memoryOf = (r: Result): Transferable[] => [r.near, r.coarse].flatMap((w) => (w ? [...w.arrays, w.index, ...(w.runs ? [w.runs] : [])].map((a) => a.buffer as ArrayBuffer) : []));
