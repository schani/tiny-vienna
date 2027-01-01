import type { Pt2 } from '../../../types';
import { area, offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { roof, roofAt } from '../../heroes/palaceKit';

/** Parts shared by the landmarks round the Schottentor: Schottenstift, Melkerhof, Mölkerbastei, Haus am Schottentor. Fronts look to +z. */

export const hash = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
export const dist = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** n bays between x0 and x1: their middles */
export const middles = (x0: number, x1: number, n: number): number[] => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);
/** the same openings in one storey */
export const row = (xs: number[], w: number, lo: number, hi: number, arch = false): Win[] => xs.map((x) => ({ x, w, lo, hi, arch }));

/** thin moulding along a wall: [out, height] from below, drawn between x0 and x1 with closed ends */
export function mould(p: Part, m: Mat, x0: number, x1: number, profile: Pt2[], z = 0) {
  const n = profile.length;
  const deep = Math.max(...profile.map((q) => q[0]));
  const high = Math.max(...profile.map((q) => q[1])) - Math.min(...profile.map((q) => q[1]));
  p.detail(deep + high < 0.17 ? deep + high : 0, () => {
    for (let j = 0; j + 1 < n; j++) {
      const [[d, y], [e, v]] = [profile[j], profile[j + 1]];
      p.quad(m, [x0, y, z + d], [x1, y, z + d], [x1, v, z + e], [x0, v, z + e]);
    }
    for (const [x, s] of [[x0, 1], [x1, -1]]) for (let j = 1; j + 1 < n; j++) {
      const at = (k: number): V3 => [x, profile[k][1], z + profile[k][0]];
      if (s > 0) p.tri(m, at(0), at(j), at(j + 1), 0.9);
      else p.tri(m, at(0), at(j + 1), at(j), 0.9);
    }
  });
}
/** cornice profile: d deep, from y0 to y1, sheet metal on top left to the caller */
export const geison = (y0: number, y1: number, d: number): Pt2[] => {
  const h = y1 - y0;
  return [[0, y0], [d * 0.12, y0 + h * 0.03], [d * 0.14, y0 + h * 0.14], [d * 0.26, y0 + h * 0.26], [d * 0.34, y0 + h * 0.4], [d * 0.36, y0 + h * 0.46], [d * 0.84, y0 + h * 0.5], [d * 0.84, y0 + h * 0.72], [d * 0.88, y0 + h * 0.75], [d * 0.92, y0 + h * 0.86], [d, y0 + h * 0.96], [d, y1], [0, y1 + 0.04]];
};
/** string course */
export const belt = (y0: number, y1: number, d: number): Pt2[] => [[0, y0], [d * 0.45, y0 + 0.02], [d * 0.5, y0 + (y1 - y0) * 0.35], [d, y0 + (y1 - y0) * 0.55], [d, y1 - 0.03], [0, y1]];

/** double window of old Vienna: outer casements close behind the wall, moulded frame, sill; `kind` adds a hood */
export interface Look { frame: Mat; sash: Mat; w?: number; d?: number; deep?: number; sill?: number; hood?: 0 | 1 | 2 | 3; gap?: number; rows?: number; cols?: number; bar?: number; glass?: string; bracket?: boolean; /** leave out the ironmongery nobody comes near */ far?: boolean }
export function light(p: Part, o: Win, z: number, k: Look) {
  p.pane(o, z - (k.deep ?? 0.14), k.sash, k.cols ?? 2, k.rows ?? 0, k.bar ?? 0.075, k.glass);
  // handle and hinges of the outer casements
  if ((k.cols ?? 2) === 2 && !k.rows && !k.far) p.detail(0.03, () => { for (const y of [0.18, 0.5]) for (const s of [-1, 1]) p.box(k.sash, o.x + (s * o.w) / 2 - s * 0.05 - 0.02, o.x + (s * o.w) / 2 - s * 0.05 + 0.02, o.lo + (o.hi - o.lo) * y, o.lo + (o.hi - o.lo) * y + 0.1, z - (k.deep ?? 0.14) + 0.045, z - (k.deep ?? 0.14) + 0.07); });
  const w = k.w ?? 0.16;
  if (w) p.surround(k.frame, o, z, w, k.d ?? 0.06, 0);
  const s = k.sill ?? 0.14;
  if (s) {
    const e = o.w / 2 + w + 0.07;
    if (k.far) p.box(k.frame, o.x - e, o.x + e, o.lo - s, o.lo, z - 0.05, z + 0.13);
    else mould(p, k.frame, o.x - e, o.x + e, [[0, o.lo - s], [0.08, o.lo - s + 0.02], [0.1, o.lo - s * 0.55], [0.17, o.lo - s * 0.4], [0.17, o.lo - 0.02], [-0.06, o.lo + 0.02]], z);
    // sheet metal on the sill
    p.detail(0.04, () => p.quad('metal#8d9192', [o.x - e, o.lo - 0.015, z + 0.185], [o.x + e, o.lo - 0.015, z + 0.185], [o.x + e, o.lo + 0.03, z - 0.05], [o.x - e, o.lo + 0.03, z - 0.05]));
  }
  if (!k.hood && k.hood !== 0) return;
  const [y, h] = [o.hi + w + (k.gap ?? 0.28), o.w / 2 + w + 0.1];
  if (k.gap !== 0) p.flat(k.frame, o.x - h + 0.08, o.x + h - 0.08, o.hi + w, y, z + 0.025);
  if (k.bracket) for (const s of [-1, 1]) p.box(k.frame, o.x + s * (h - 0.1) - 0.08, o.x + s * (h - 0.1) + 0.08, y - 0.34, y, z, z + 0.16);
  if (k.hood === 3) return;
  p.hood(k.frame, o.x, h, y, z, k.hood, 0.3, h * 0.34);
}

/** leaf doors under a fanlight: panelled wood, handles, threshold; the opening is in the wall already */
export function doors(p: Part, o: Win, z: number, wood: Mat, k: { transom?: number; leaves?: number; glass?: boolean; brass?: Mat } = {}) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const n = k.leaves ?? 2;
  const top = o.arch ? o.hi - o.w / 2 : o.hi;
  const head = k.transom ?? (o.arch ? top : top - (top - o.lo) * 0.2);
  const brass = k.brass ?? 'metal#b08d4a';
  p.box(wood, l, r, head - 0.09, head + 0.09, z - 0.02, z + 0.12);
  if (top > head + 0.1 || o.arch) p.pane({ ...o, lo: head + 0.09 }, z, wood, Math.max(2, n * 2), 1, 0.06);
  for (let i = 0; i < n; i++) {
    const [a, b] = [l + (o.w * i) / n + 0.015, l + (o.w * (i + 1)) / n - 0.015];
    const h = head - 0.09 - o.lo;
    if (k.glass) {
      p.pane({ x: (a + b) / 2, w: b - a, lo: o.lo + 0.32, hi: head - 0.09 }, z, wood, 1, 1, 0.09);
      p.box(wood, a, b, o.lo + 0.02, o.lo + 0.32, z - 0.02, z + 0.05);
    } else {
      p.box(wood, a, b, o.lo + 0.02, head - 0.09, z - 0.04, z);
      for (const [u, v] of [[0.03, 0.3], [0.33, 0.62], [0.65, 0.97]]) {
        const [c, d] = [o.lo + h * u + 0.05, o.lo + h * v];
        const e = (b - a) * 0.14;
        // frame of the panel, a raised field within
        for (const [x0, x1, y0, y1] of [[a + e, b - e, c, c + 0.05], [a + e, b - e, d - 0.05, d], [a + e, a + e + 0.05, c, d], [b - e - 0.05, b - e, c, d]]) p.box(wood, x0, x1, y0, y1, z, z + 0.035);
        p.box(wood, a + e + 0.1, b - e - 0.1, c + 0.1, d - 0.1, z, z + 0.025, false, 1.05);
      }
      p.box(brass, a, b, o.lo + 0.02, o.lo + 0.2, z, z + 0.012);
    }
    const s = i % 2 ? 1 : -1;
    const x = s > 0 ? a + 0.1 : b - 0.1;
    p.box(brass, x - 0.035, x + 0.035, o.lo + 0.95, o.lo + 1.2, z, z + 0.03);
    p.limb(brass, [x, o.lo + 1.08, z + 0.02], [x, o.lo + 1.08, z + 0.1], 0.014, 0.014, 6);
    p.limb(brass, [x, o.lo + 1.08, z + 0.09], [x + s * 0.12, o.lo + 1.08, z + 0.09], 0.014, 0.012, 6);
  }
  p.box(wood, o.x - 0.05, o.x + 0.05, o.lo, head, z, z + 0.05);
}

/** half-round gutter hung under the eaves along points left to right, with brackets */
export function gutter(p: Part, m: Mat, path: Pt2[], y: number | number[], closed = false, r = 0.09) {
  const ys = path.map((_, i) => (typeof y === 'number' ? y : y[i]));
  const n = 5;
  const rows = Array.from({ length: n + 1 }, (_, j) => { const a = Math.PI * (j / n); return [offset(path, r - Math.cos(a) * r, closed), -Math.sin(a) * r] as const; });
  const e = closed ? path.length : path.length - 1;
  p.detail(0.16, () => p.curve(() => {
    for (let j = 0; j < n; j++) for (let i = 0; i < e; i++) {
      const k = (i + 1) % path.length;
      const at = (a: number, b: number): V3 => [rows[a][0][b][0], ys[b] + rows[a][1], rows[a][0][b][1]];
      p.quad(m, at(j, i), at(j, k), at(j + 1, k), at(j + 1, i));
      p.quad(m, at(j + 1, i), at(j + 1, k), at(j, k), at(j, i), 0.6);
    }
  }));
}
/** downpipe with hopper, clamps and cast foot on a front */
export function pipe(p: Part, m: Mat, x: number, y0: number, y1: number, z = 0.09, r = 0.055) {
  p.limb(m, [x, y0 + 1.6, z], [x, y1, z], r, r, 8);
  p.limb('metal#4d5254', [x, y0, z], [x, y0 + 1.6, z], r * 1.15, r * 1.15, 8);
  p.lathe(m, [[r, y1 - 0.3], [r * 2.1, y1 - 0.12], [r * 2.2, y1]], x, z, 8);
  for (let y = y0 + 2.4; y < y1 - 1; y += 2.6) p.box(m, x - r * 1.4, x + r * 1.4, y, y + 0.04, 0, z + r * 1.2);
}

/** chimney stacks as the laser saw them: x, z, length, width, turn in degrees, foot, top */
export type Stack = [number, number, number, number, number, number, number];
export function stacks(p: Part, list: Stack[], m: Mat, cap: Mat = '#a5a096', pot: Mat = '#b0593f') {
  list.forEach(([x, z, l, w, t, y0, y1], k) => {
    const q = new Part();
    const h = y1 - 0.14;
    q.box(m, -l / 2, l / 2, y0 - 1.2, h, -w / 2, w / 2, true, 0.95 + 0.1 * hash(k, 3));
    // courses that step out under a cement slab
    q.box(m, -l / 2 - 0.05, l / 2 + 0.05, h - 0.32, h - 0.2, -w / 2 - 0.05, w / 2 + 0.05, true);
    q.box(cap, -l / 2 - 0.09, l / 2 + 0.09, h, h + 0.12, -w / 2 - 0.09, w / 2 + 0.09, true);
    const n = Math.max(1, Math.round(l / 0.62));
    for (let i = 0; i < n; i++) {
      const u = -l / 2 + ((i + 0.5) * l) / n;
      const kind = hash(k * 3.1, i);
      if (kind < 0.55) q.lathe(pot, [[0.13, h + 0.1], [0.12, h + 0.34], [0.145, h + 0.36], [0.145, h + 0.42], [0.1, h + 0.42], [0.09, h + 0.16], [0, h + 0.15]], u, 0, 8);
      else if (kind < 0.8) q.lathe('#2b2927', [[0.1, h + 0.125], [0, h + 0.125]], u, 0, 8);
      else {
        // sheet-metal flue with a rain hat
        q.lathe('metal#a9adab', [[0.09, h + 0.1], [0.09, h + 0.7]], u, 0, 8);
        q.lathe('metal#a9adab', [[0.17, h + 0.76], [0, h + 0.86]], u, 0, 8);
        for (const s of [-1, 1]) q.limb('metal#a9adab', [u + s * 0.08, h + 0.66, 0], [u + s * 0.12, h + 0.78, 0], 0.01, 0.01, 4);
      }
    }
    p.add(q, x, 0, z, (-t * Math.PI) / 180);
  });
}

/** caps on ridges and hips: edges two sloping faces share and fall away from; valleys get a sheet-metal gutter */
export function ridges(p: Part, faces: V3[][], cap: Mat, valley: Mat, r = 0.1) {
  const near = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6 && Math.abs(a[2] - b[2]) < 0.5;
  const mid = (f: V3[]): Pt2 => { let [A, x, z] = [0, 0, 0]; f.forEach((a, i) => { const b = f[(i + 1) % f.length]; const c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; z += (a[1] + b[1]) * c; }); return [x / (3 * A), z / (3 * A)]; };
  const slope = (f: V3[]) => { const h = f.map((v) => v[2]); return Math.max(...h) - Math.min(...h) > 0.4; };
  const good = faces.filter(slope);
  const done = new Set<string>();
  for (let i = 0; i < good.length; i++) for (let j = i + 1; j < good.length; j++) for (let u = 0; u < good[i].length; u++) {
    const [a, b] = [good[i][u], good[i][(u + 1) % good[i].length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (l < 0.9) continue;
    const g = good[j];
    let hit = false;
    for (let v = 0; v < g.length && !hit; v++) {
      const [c, d] = [g[v], g[(v + 1) % g.length]];
      hit = (near(a, c) && near(b, d)) || (near(a, d) && near(b, c));
      if (hit) {
        // both faces' middles lie below the edge on a ridge
        const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const drop = (f: V3[]) => { const q = mid(f); const e = Math.max(0.001, Math.hypot(q[0] - m[0], q[1] - m[1])); const t = Math.min(1, 0.6 / e); return roofAt([f], m[0] + (q[0] - m[0]) * t, m[1] + (q[1] - m[1]) * t) - m[2]; };
        const [s, t] = [drop(good[i]), drop(g)];
        const key = m.map((v) => Math.round(v)).join();
        if (done.has(key) || s < -20 || t < -20) continue;
        done.add(key);
        const [A, B]: V3[] = [[a[0], a[2], a[1]], [b[0], b[2], b[1]]];
        if (s + t < -0.22) p.limb(cap, [A[0], A[1] - r * 0.35, A[2]], [B[0], B[1] - r * 0.35, B[2]], r, r, 8);
        else if (s + t > 0.2 && s > 0 && t > 0) p.limb(valley, [A[0], A[1] - r * 0.4, A[2]], [B[0], B[1] - r * 0.4, B[2]], r * 0.9, r * 0.9, 6);
      }
    }
  }
}

/** windows in the front triangles of roof dormers, where the survey gives two small slopes over a gable */
export function gablets(p: Part, faces: V3[][], m: Mat, trim: Mat, sash: Mat) {
  const seen = new Set<string>();
  for (const f of faces) {
    const g = area(f.map(([x, z]): Pt2 => [x, z])) > 0 ? f : [...f].reverse();
    if (Math.abs(area(g.map(([x, z]): Pt2 => [x, z]))) > 18) continue;
    g.forEach((a, i) => {
      const b = g[(i + 1) % g.length];
      // a slanting free edge that climbs to the tip of the gable: its other half belongs to the twin slope
      if (Math.abs(a[2] - b[2]) < 1 || dist([a[0], a[1]], [b[0], b[1]]) > 3) return;
      const [low, tip] = a[2] < b[2] ? [a, b] : [b, a];
      const l = dist([a[0], a[1]], [b[0], b[1]]);
      const out: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      if (tip[2] - roofAt(faces, tip[0] + out[0] * 0.3, tip[1] + out[1] * 0.3) < 1.2) return;
      const key = `${Math.round(tip[0] * 2)},${Math.round(tip[1] * 2)}`;
      if (seen.has(key)) return;
      seen.add(key);
      const h = tip[2] - low[2];
      const q = new Part();
      const w = Math.min(l * 0.85, h * 0.42, 0.95);
      const o: Win = { x: 0, w, lo: 0.3, hi: 0.3 + Math.min(1.25, h * 0.46) };
      q.box(m, -w / 2 - 0.16, w / 2 + 0.16, 0.05, o.hi + 0.16, -0.12, 0.03);
      q.pane(o, 0.05, sash, 2, 0, 0.06);
      q.surround(trim, o, 0.03, 0.11, 0.07, 0.08);
      p.add(q, tip[0], low[2], tip[1], Math.atan2(out[0], out[1]));
      // boards along the slopes
      p.limb(trim, [low[0] + out[0] * 0.06, low[2] - 0.05, low[1] + out[1] * 0.06], [tip[0] + out[0] * 0.06, tip[2] - 0.05, tip[1] + out[1] * 0.06], 0.07, 0.07, 4);
      p.limb(trim, [2 * tip[0] - low[0] + out[0] * 0.06, low[2] - 0.05, 2 * tip[1] - low[1] + out[1] * 0.06], [tip[0] + out[0] * 0.06, tip[2] - 0.05, tip[1] + out[1] * 0.06], 0.07, 0.07, 4);
    });
  }
}

/** row of small brackets with a rail that hold back snow, along a line up the slope from the eaves */
export function snowRail(p: Part, m: Mat, faces: V3[][], path: Pt2[], back: number) {
  const in_ = offset(path, -back, false);
  p.detail(0.05, () => {
    for (let i = 0; i + 1 < in_.length; i++) {
      const [a, b] = [in_[i], in_[i + 1]];
      const n = Math.max(1, Math.round(dist(a, b) / 2.4));
      let old: V3 | null = null;
      for (let k = 0; k <= n; k++) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
        const y = roofAt(faces, x, z);
        if (y < 0) { old = null; continue; }
        const at: V3 = [x, y + 0.2, z];
        p.limb(m, [x, y - 0.03, z], at, 0.018, 0.018, 4);
        if (old && Math.abs(old[1] - at[1]) < 0.5) { p.limb(m, old, at, 0.022, 0.022, 5); p.limb(m, [old[0], old[1] - 0.1, old[2]], [at[0], at[1] - 0.1, at[2]], 0.016, 0.016, 5); }
        old = at;
      }
    }
  });
}

/** hatch or skylight lying in the roof at (x, z), turned by `t` degrees */
export function skylight(p: Part, faces: V3[][], x: number, z: number, t: number, w = 0.8, h = 1.2, m: Mat = 'metal#55595b') {
  const a = (-t * Math.PI) / 180;
  // u runs level along the eaves, v up the slope
  const [ux, uz, vx, vz] = [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  const at = (u: number, v: number, d: number): V3 => { const [X, Z] = [x + ux * u + vx * v, z + uz * u + vz * v]; return [X, roofAt(faces, X, Z) + d, Z]; };
  const c = [at(-w / 2, -h / 2, 0.1), at(w / 2, -h / 2, 0.1), at(w / 2, h / 2, 0.1), at(-w / 2, h / 2, 0.1)] as [V3, V3, V3, V3];
  if (c.some((q) => q[1] < 1)) return;
  const n = c.map((q): V3 => [q[0], q[1] - 0.14, q[2]]);
  p.up('glass#56666f', c[0], c[1], c[2]);
  p.up('glass#56666f', c[0], c[2], c[3]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    p.quad(m, n[i], n[j], c[j], c[i]);
    p.quad(m, n[j], n[i], c[i], c[j]);
    p.limb(m, c[i], c[j], 0.035, 0.035, 4);
  }
}

/** how the walls look where a roof ends above a lower one or a court */
export interface Cliff {
  /** outline with fronts drawn by hand: only the rim of the roof is closed there */
  ring?: Pt2[];
  courts?: Pt2[][];
  base: number | ((x: number, z: number) => number);
  wall: Mat | ((x: number, z: number) => Mat);
  /** walls drawn by hand, given as lines, and how high they reach where the roof ends well above them */
  fronts?: Array<[Pt2, Pt2, number?]>;
  /** Through arches in the ground floor, in the wall’s local frame. */
  arches?: (a: Pt2, b: Pt2) => Win[];
  /** window heights of the storeys, from below */
  rows: Pt2[] | ((x: number, z: number, eaves: number) => Pt2[]);
  /** whatever else belongs on such a wall: string courses, plinth; [foot, eaves] */
  more?: (q: Part, len: number, foot: number, eaves: number, wins: Win[]) => void;
  w?: number;
  pitch?: number;
  look: Look;
  /** eaves moulding */
  trim?: Mat;
  /** lines without windows, such as party walls */
  blind?: Array<[Pt2, Pt2]>;
}
const offLine = (x: number, z: number, a: Pt2, b: Pt2): number => {
  const l = dist(a, b) || 1;
  const t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l;
  return t < -0.4 || t > l + 0.4 ? 99 : Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l;
};
const inRing = (r: Pt2[], x: number, z: number) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };

/** a stretch of wall under one roof edge; `low`: what lies in front of its foot, every half metre or so */
interface Stretch { A: Pt2; B: Pt2; ya: number; yb: number; low: number[]; mat: Mat }

/** walls under the free edges of the roof faces, with windows wherever the drop is as high as a storey */
export function cliffs(p: Part, faces: V3[][], o: Cliff) {
  const own = [...(o.ring ? [o.ring] : []), ...(o.courts ?? [])];
  const pitch = o.pitch ?? 2.9;
  const width = o.w ?? 1.1;
  // boxes round the faces keep the search for the lower neighbour short
  const boxes = faces.map((f) => [Math.min(...f.map((v) => v[0])), Math.max(...f.map((v) => v[0])), Math.min(...f.map((v) => v[1])), Math.max(...f.map((v) => v[1]))]);
  const under = (x: number, z: number) => roofAt(faces.filter((_, i) => { const b = boxes[i]; return x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]; }), x, z);
  const high: Stretch[] = [];
  const plain = (s: Stretch, y0: number, y1 = y0) => p.quad(s.mat, [s.A[0], Math.min(y0, s.ya), s.A[1]], [s.B[0], Math.min(y1, s.yb), s.B[1]], [s.B[0], s.yb, s.B[1]], [s.A[0], s.ya, s.A[1]], 0.95);
  for (const f of faces) {
    const g = area(f.map(([x, z]): Pt2 => [x, z])) > 0 ? f : [...f].reverse();
    g.forEach((a, i) => {
      const b = g[(i + 1) % g.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.12) return;
      const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const n = Math.max(1, Math.ceil(l / 0.5));
      const top = (t: number) => a[2] + (b[2] - a[2]) * t;
      const cell = Array.from({ length: n }, (_, k) => {
        const t = (k + 0.5) / n;
        const [x, z] = [a[0] + (b[0] - a[0]) * t - uz * 0.3, a[1] + (b[1] - a[1]) * t + ux * 0.3];
        const h = Math.max(typeof o.base === 'function' ? o.base(x, z) : o.base, under(x, z));
        const drop = top(t) - h;
        const front = o.fronts?.find(([c, d]) => offLine(x, z, c, d) < 1.75 && Math.abs(ux * (d[0] - c[0]) + uz * (d[1] - c[1])) > 0.8 * dist(c, d));
        const rim = !!front || own.some((r) => r.some((c, j) => offLine(x, z, c, r[(j + 1) % r.length]) < 0.95)) || (!!o.ring && !inRing(o.ring, x, z));
        return { h, to: front?.[2] ?? 99, kind: drop < 0.08 ? 0 : rim ? 1 : drop > 2.9 ? 3 : 2 };
      });
      for (let s = 0; s < n;) {
        let e = s;
        while (e < n && cell[e].kind === cell[s].kind) e++;
        const { kind, to } = cell[s];
        const at = (t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const [A, B] = [at(s / n), at(e / n)];
        const w: Stretch = { A, B, ya: top(s / n), yb: top(e / n), low: cell.slice(s, e).map((c) => c.h), mat: typeof o.wall === 'function' ? o.wall((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) : o.wall };
        s = e;
        const low = Math.min(...w.low);
        if (kind === 1) plain(w, Math.max(low, Math.min(w.ya - 0.5, w.yb - 0.5, to)));
        else if (kind === 2) plain(w, low - 0.25);
        else if (kind === 3) high.push(w);
      }
    });
  }
  // dormers cut the eaves into short pieces: neighbours in one line make one wall up to the common eaves
  const free = new Set(high);
  const next = (s: Stretch, back: boolean) => [...free].find((t) => {
    const [u, v] = back ? [t, s] : [s, t];
    if (dist(u.B, v.A) > 0.3 || Math.abs(u.yb - v.ya) > 0.6 || Math.abs(Math.min(...u.low) - Math.min(...v.low)) > 2) return false;
    const [du, dv] = [dist(u.A, u.B), dist(v.A, v.B)];
    return ((u.B[0] - u.A[0]) * (v.B[0] - v.A[0]) + (u.B[1] - u.A[1]) * (v.B[1] - v.A[1])) / (du * dv) > 0.995;
  });
  for (const seed of high) {
    if (!free.delete(seed)) continue;
    const line = [seed];
    for (let t = next(seed, false); t; t = next(t, false)) { free.delete(t); line.push(t); }
    for (let t = next(seed, true); t; t = next(t, true)) { free.delete(t); line.unshift(t); }
    const [A, B] = [line[0].A, line[line.length - 1].B];
    const len = dist(A, B);
    const eave = Math.min(...line.flatMap((s) => [s.ya, s.yb]));
    // ground along the joint wall
    const cells = line.flatMap((s) => { const [t0, w] = [dist(A, s.A), dist(s.A, s.B) / s.low.length]; return s.low.map((h, k) => ({ t0: t0 + k * w, t1: t0 + (k + 1) * w, h })); });
    const low = Math.min(...cells.map((c) => c.h));
    const foot = low - 0.25;
    const mid: Pt2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const shut = o.blind?.some(([c, d]) => offLine(mid[0], mid[1], c, d) < 0.9);
    const storeys = len < width + 1 || shut ? [] : (typeof o.rows === 'function' ? o.rows(mid[0], mid[1], eave) : o.rows).filter(([lo, hi]) => lo > low + 0.5 && hi < eave - 0.4);
    if (!storeys.length) { for (const s of line) plain(s, foot); continue; }
    for (const s of line) if (Math.max(s.ya, s.yb) > eave + 0.02) plain(s, eave);
    const mat = seed.mat;
    const xs = middles(0.25, len - 0.25, Math.max(1, Math.round((len - 0.5) / pitch)));
    p.on(A, B, (q) => {
      const arches = o.arches?.(A, B) ?? [];
      const all: Win[] = [...arches];
      storeys.forEach(([lo, hi], r) => {
        const wins = row(xs.filter((x) => !arches.some(g => g.hi > lo && Math.abs(x-g.x) < (width+g.w)/2+.22) && cells.every((c) => c.t1 < x - width / 2 - 0.2 || c.t0 > x + width / 2 + 0.2 || c.h < lo - 0.4)), width, lo, hi);
        q.wall(mat, 0, len, r ? (storeys[r - 1][1] + lo) / 2 : foot, r + 1 < storeys.length ? (hi + storeys[r + 1][0]) / 2 : eave, r ? wins : [...wins,...arches], 0, 0.2);
        for (const w of wins) light(q, w, 0, { far: true, ...o.look });
        all.push(...wins);
      });
      o.more?.(q, len, low, eave, all);
      if (o.trim && line.every((s) => Math.abs(s.ya - s.yb) < 0.4)) mould(q, o.trim, 0, len, [[0, eave - 0.42], [0.1, eave - 0.36], [0.12, eave - 0.2], [0.26, eave - 0.12], [0.28, eave - 0.02], [0, eave]]);
    });
  }
}

/** roof with everything that belongs to it */
export interface Cover { ring?: Pt2[]; courts?: Pt2[][]; base: number; tile: Mat | ((f: V3[], slope: number) => Mat | undefined); flat: Mat; side: Mat; cap: Mat; valley: Mat; ridge?: number; walls?: Omit<Cliff, 'courts' | 'base' | 'wall'> & { wall?: Cliff['wall']; base?: Cliff['base'] } }
export function cover(p: Part, faces: V3[][], o: Cover) {
  if (o.walls) {
    p.faces(faces, (f, s) => (typeof o.tile === 'function' ? o.tile(f, s) : s > 0.1 ? o.tile : undefined) ?? o.flat, Infinity, o.side);
    cliffs(p, faces, { ring: o.ring, courts: o.courts, base: o.base, wall: o.side, ...o.walls });
  } else roof(p, faces, o.base, o.tile, o.flat, o.side, [...(o.ring ? [o.ring] : []), ...(o.courts ?? [])]);
  ridges(p, faces, o.cap, o.valley, o.ridge ?? 0.1);
}

/** ring turned so that its walls run left to right seen from outside */
export const outward = (r: Pt2[]): Pt2[] => (area(r) > 0 ? r : [...r].reverse());

/** garland for whole rows of windows: a knobbly half-round of leaves and fruit with ribbon ends, far lighter than the kit's */
export function garland(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, drop: number, r = 0.12) {
  const [k, w] = [10, x1 - x0];
  const c = (t: number): Pt2 => [x0 + w * t, y - drop * (1 - (2 * t - 1) ** 2)];
  const at = (i: number, j: number): V3 => {
    const t = i / k;
    const [[x, v], a] = [c(t), (j / 5) * Math.PI];
    const slope = Math.atan2(4 * drop * (2 * t - 1), w);
    const e = r * (0.45 + 0.6 * (1 - (2 * t - 1) ** 2)) * (i % 2 ? 1.12 : 0.86) * (0.9 + 0.22 * hash(i + x0, j));
    return [x - Math.sin(slope) * -Math.cos(a) * e, v - Math.cos(slope) * Math.cos(a) * e, z + Math.sin(a) * e * 0.95];
  };
  p.detail(r, () => {
    p.curve(() => { for (let i = 0; i < k; i++) for (let j = 0; j < 5; j++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), (i + j) % 2 ? 0.9 : 1.05); });
    for (let i = 1; i < k; i += 3) { const [x, v] = c((i + 0.5) / k); p.ball(m, [x + 0.3 * r * (hash(i, x0) - 0.5), v + r * (hash(i, 7) - 0.4), z + r * 0.75], r * 0.34, 5); }
  });
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    p.ball(m, [x, y, z + r * 0.3], [r * 0.5, r * 0.5, r * 0.45], 6);
    for (const d of [0.1, 0.75]) {
      const o: Pt2[] = [[x + s * r * d, y - r * 2.6], [x + s * r * (d + 0.5), y - r * 2.9], [x + s * r * 0.35, y], [x - s * r * 0.05, y]];
      p.prism(m, s > 0 ? o : o.reverse(), z, z + r * 0.16);
    }
  }
}

/** wrought lantern on a bracket */
export function lantern(p: Part, x: number, y: number, z: number, s = 1) {
  const m = 'metal#2c2f2e';
  p.curve(() => { for (const [a, b] of [[[0, 0, 0], [0, 0.18, 0.3]], [[0, 0.18, 0.3], [0, 0.2, 0.55]]]) p.limb(m, [x + a[0] * s, y + a[1] * s, z + a[2] * s], [x + b[0] * s, y + b[1] * s, z + b[2] * s], 0.022 * s, 0.018 * s, 6); });
  p.lathe('glow#f1e6c4', [[0.1 * s, y - 0.32 * s], [0.16 * s, y + 0.02 * s]], x, z + 0.55 * s, 6);
  p.lathe(m, [[0.04 * s, y - 0.4 * s], [0.12 * s, y - 0.32 * s]], x, z + 0.55 * s, 6);
  p.lathe(m, [[0.2 * s, y + 0.02 * s], [0.1 * s, y + 0.12 * s], [0.04 * s, y + 0.18 * s], [0, y + 0.24 * s]], x, z + 0.55 * s, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(m, [x + Math.sin(a) * 0.105 * s, y - 0.32 * s, z + 0.55 * s + Math.cos(a) * 0.105 * s], [x + Math.sin(a) * 0.165 * s, y + 0.02 * s, z + 0.55 * s + Math.cos(a) * 0.165 * s], 0.01 * s, 0.01 * s, 4); }
}

/** cast-iron grating in the pavement or a barred cellar light */
export function bars(p: Part, m: Mat, o: Win, z: number, step = 0.13) {
  const n = Math.max(2, Math.round(o.w / step));
  for (let i = 1; i < n; i++) p.limb(m, [o.x - o.w / 2 + (o.w * i) / n, o.lo, z], [o.x - o.w / 2 + (o.w * i) / n, o.hi, z], 0.013, 0.013, 4);
  for (const y of [o.lo + (o.hi - o.lo) * 0.25, o.lo + (o.hi - o.lo) * 0.75]) p.box(m, o.x - o.w / 2, o.x + o.w / 2, y - 0.015, y + 0.015, z - 0.012, z + 0.018);
}

/** the kit's letters have no ampersand: a flat stroke of width `w` along points */
export function ampersand(p: Part, m: Mat, x: number, y: number, h: number, z: number, d: number) {
  const o: Pt2[] = [[0.66, 0], [0.16, 0.72], [0.14, 0.86], [0.24, 1], [0.38, 1], [0.47, 0.86], [0.4, 0.7], [0.08, 0.42], [0, 0.2], [0.1, 0.03], [0.3, 0], [0.5, 0.12], [0.66, 0.42]];
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = [o[i], o[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ex, ey, nx, ny] = [((b[0] - a[0]) / l) * 0.03, ((b[1] - a[1]) / l) * 0.03, (-(b[1] - a[1]) / l) * 0.06, ((b[0] - a[0]) / l) * 0.06];
    p.prism(m, [[a[0] - ex - nx, a[1] - ey - ny], [b[0] + ex - nx, b[1] + ey - ny], [b[0] + ex + nx, b[1] + ey + ny], [a[0] - ex + nx, a[1] - ey + ny]].map(([u, v]): Pt2 => [x + (u - 0.33) * h, y + v * h]), z, z + d);
  }
}

/** moulding carried round corners along points that run left to right seen from outside; `m` by stretch */
export function band(p: Part, pts: Pt2[], profile: Pt2[], m: (i: number) => Mat, closed = false) {
  const rows = profile.map(([d]) => offset(pts, d, closed));
  for (let j = 0; j + 1 < profile.length; j++) for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const k = (i + 1) % pts.length;
    const at = (a: number, b: number): V3 => [rows[a][b][0], profile[a][1], rows[a][b][1]];
    p.quad(m(i), at(j, i), at(j, k), at(j + 1, k), at(j + 1, i));
  }
}

/** loose leaves round a point: a mound when h is about r, a tall shrub when larger */
export function mound(p: Part, x: number, y: number, z: number, r: number, h: number, leaves: number, tints: Mat[], size = 0.1) {
  // dark heart that closes the gaps between the leaves
  if (r > 0.55) p.ball('#2c381d', [x, y + h * 0.18, z], [r * 0.72, h * 0.62, r * 0.72], 8);
  p.detail(0.12, () => {
    for (let k = 0; k < leaves; k++) {
      const [a, e, u] = [hash(k, x) * Math.PI * 2, hash(k, z), hash(k * 3, x + z)];
      // leaves sit near the outside of the mound, few within
      const s = 0.62 + 0.38 * Math.sqrt(u);
      const c = Math.sqrt(1 - e * e) * r * s;
      const o: V3 = [x + Math.cos(a) * c, y + 0.05 + e * h * s, z + Math.sin(a) * c];
      const [w, t, q] = [size * (0.8 + 0.8 * hash(k, 5)), hash(k, 8) * 6.28, 0.9 * (hash(k, 9) - 0.4)];
      const v = (f: number, g: number): V3 => [o[0] + (Math.cos(t) * f - Math.sin(t) * g) * w, o[1] + (q * f + 0.35 * g) * w, o[2] + (Math.sin(t) * f + Math.cos(t) * g) * w];
      const [A, B, C, D] = [v(1.3, 0), v(0, 0.75), v(-1.1, 0), v(0, -0.75)];
      const m = tints[Math.floor(hash(k, x * z) * tints.length)];
      const shade = 0.8 + 0.45 * e * s;
      p.quad(m, A, B, C, D, shade);
      p.quad(m, D, C, B, A, shade * 0.85);
    }
  });
}
