import * as THREE from 'three';
import { FROM, STEP, type Piece } from './encode';
import { type Figure, STUFF } from './insideKit';

/** Works of the sculpture kit, set up inside as pieces like everything else. */

interface Lod { n: number; i: number; wide: boolean; c: number[]; s: number; lo: number[]; hi: number[] }
export interface Works { records: Array<{ id: string; lods: Lod[] }>; /** the file of a near shape */ read: (id: string) => ArrayBuffer }

interface Model { n: number; pos: Float32Array; nor: Float32Array; rgb: Float32Array; index: Uint32Array; lo: number[]; hi: number[] }

function model(bin: ArrayBuffer, l: Lod): Model {
  const p = new Int16Array(bin, 0, l.n * 4), q = new Int8Array(bin, l.n * 8, l.n * 4), c = new Uint8Array(bin, l.n * 12, l.n * 4);
  const [pos, nor, rgb] = [new Float32Array(l.n * 3), new Float32Array(l.n * 3), new Float32Array(l.n * 3)];
  for (let v = 0; v < l.n; v++) for (let a = 0; a < 3; a++) {
    pos[v * 3 + a] = p[v * 4 + a] * l.s + l.c[a];
    nor[v * 3 + a] = q[v * 4 + a] / 127;
    rgb[v * 3 + a] = (c[v * 4 + a] / 255) ** 2.2;
  }
  return { n: l.n, pos, nor, rgb, index: Uint32Array.from(l.wide ? new Uint32Array(bin, l.n * 16, l.i) : new Uint16Array(bin, l.n * 16, l.i)), lo: l.lo, hi: l.hi };
}

/** corners closer than `cell` that face the same way become one */
function thin(m: Model, cell: number): Model {
  const slot = new Map<number, number>();
  const sum: number[] = [];
  const to = new Uint32Array(m.n);
  let n = 0;
  const way = (v: number) => (v > 0.45 ? 2 : v < -0.45 ? 0 : 1);
  for (let v = 0; v < m.n; v++) {
    const [x, y, z] = [0, 1, 2].map((a) => Math.floor((m.pos[v * 3 + a] - m.lo[a]) / cell) + 2);
    const key = ((x * 1024 + y) * 1024 + z) * 27 + way(m.nor[v * 3]) * 9 + way(m.nor[v * 3 + 1]) * 3 + way(m.nor[v * 3 + 2]);
    let i = slot.get(key);
    if (i === undefined) { slot.set(key, (i = n++)); sum.push(0, 0, 0, 0, 0, 0, 0, 0, 0, 0); }
    to[v] = i;
    for (let a = 0; a < 3; a++) { sum[i * 10 + a] += m.pos[v * 3 + a]; sum[i * 10 + 3 + a] += m.nor[v * 3 + a]; sum[i * 10 + 6 + a] += m.rgb[v * 3 + a]; }
    sum[i * 10 + 9]++;
  }
  const out: number[] = [];
  const cellOf = (i: number) => [0, 1, 2].map((a) => Math.floor((sum[i * 10 + a] / sum[i * 10 + 9] - m.lo[a]) / cell)).join();
  const cells = Array.from({ length: n }, (_, i) => cellOf(i));
  for (let t = 0; t < m.index.length; t += 3) {
    const [a, b, c] = [to[m.index[t]], to[m.index[t + 1]], to[m.index[t + 2]]];
    if (cells[a] !== cells[b] && cells[b] !== cells[c] && cells[a] !== cells[c]) out.push(a, b, c);
  }
  const [pos, nor, rgb] = [new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 3)];
  for (let i = 0; i < n; i++) {
    const w = sum[i * 10 + 9], l = Math.hypot(sum[i * 10 + 3], sum[i * 10 + 4], sum[i * 10 + 5]) || 1;
    for (let a = 0; a < 3; a++) { pos[i * 3 + a] = sum[i * 10 + a] / w; nor[i * 3 + a] = sum[i * 10 + 3 + a] / l; rgb[i * 3 + a] = sum[i * 10 + 6 + a] / w; }
  }
  return { ...m, n, pos, nor, rgb, index: Uint32Array.from(out) };
}

export function castFigures(list: Figure[], works: Works): Piece[] {
  const known = new Map(works.records.map((r) => [r.id, r]));
  const models = new Map<string, Record<'near' | 'mid' | 'far', Model>>();
  const out: Piece[] = [];
  for (const f of list) {
    const r = known.get(f.id);
    if (!r) throw new Error(`no such work: ${f.id}`);
    // small ones need fewer corners
    const small = f.h < 0.8, key = f.id + small;
    let m = models.get(key);
    const high = r.lods[0].hi[1] - r.lods[0].lo[1], s = f.h / high;
    if (!m) {
      const near = model(works.read(f.id), r.lods[0]);
      models.set(key, (m = { near: small ? thin(near, f.h / 70 / s) : near.n > 14000 ? thin(near, 0.012 / s) : near, mid: thin(near, 0.034 / s), far: thin(near, 0.1 / s) }));
    }
    const [kind, color] = f.tint ? (f.tint.includes(':') ? f.tint.split(':') : ['plain', f.tint]) : ['plain', ''];
    const paint = color ? new THREE.Color(color).toArray() : null;
    const stuff = STUFF.indexOf(kind as never);
    const [cos, sin] = [Math.cos(f.turn), Math.sin(f.turn)];
    for (const level of ['near', 'mid', 'far'] as const) {
      const q = m[level];
      const [at, nor, col, uv] = [new Uint16Array(q.n * 4), new Int8Array(q.n * 4), new Uint8Array(q.n * 4), new Uint16Array(q.n * 2)];
      const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
      for (let v = 0; v < q.n; v++) {
        const [x, y, z] = [q.pos[v * 3] * s, (q.pos[v * 3 + 1] - q.lo[1]) * s, q.pos[v * 3 + 2] * s];
        const p = [f.at[0] + x * cos + z * sin, f.at[1] + y, f.at[2] - x * sin + z * cos];
        const [nx, nz] = [q.nor[v * 3], q.nor[v * 3 + 2]];
        const n = [nx * cos + nz * sin, q.nor[v * 3 + 1], -nx * sin + nz * cos];
        // one tint keeps a trace of what was darker
        const light = Math.min(1.25, 0.55 + 0.9 * (0.3 * q.rgb[v * 3] + 0.6 * q.rgb[v * 3 + 1] + 0.1 * q.rgb[v * 3 + 2]));
        for (let a = 0; a < 3; a++) {
          lo[a] = Math.min(lo[a], p[a]);
          hi[a] = Math.max(hi[a], p[a]);
          at[v * 4 + a] = Math.round((p[a] - FROM[a]) * STEP);
          nor[v * 4 + a] = Math.round(n[a] * 127);
          col[v * 4 + a] = Math.round(Math.sqrt(Math.min(1, paint ? paint[a] * light : q.rgb[v * 3 + a])) * 255);
        }
        at[v * 4 + 3] = stuff;
      }
      let index = q.index;
      if (f.cut) {
        const foot = (f.at[1] + f.cut - FROM[1]) * STEP, keep: number[] = [];
        for (let t = 0; t < index.length; t += 3) if (at[index[t] * 4 + 1] > foot || at[index[t + 1] * 4 + 1] > foot || at[index[t + 2] * 4 + 1] > foot) keep.push(index[t], index[t + 1], index[t + 2]);
        index = Uint32Array.from(keep);
      }
      out.push({ level, mid: [0, 1, 2].map((a) => (lo[a] + hi[a]) / 2) as Piece['mid'], half: [0, 1, 2].map((a) => (hi[a] - lo[a]) / 2) as Piece['half'], at, nor, col, uv, index: q.n < 65536 ? Uint16Array.from(index) : index });
    }
  }
  return out;
}
