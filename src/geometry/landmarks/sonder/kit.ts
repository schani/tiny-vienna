import * as THREE from 'three';
import type { CityData, Pt2 } from '../../../types';
import type { HeroModuleResult } from '../../heroTypes';
import { backs } from '../../heroes/backs';
import { litSkins, meshes, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { clearStamps, stamp } from '../palais-ephrussi/kit';

/** Helpers shared by the single houses of the eastern Inner City (Residenzpalast, Fleischmarkt 3-5, Rotenturmstraße 29 …). */

/** meshes of a finished house */
/** `over`: flat faces larger than this many square metres get a back, see backs.ts */
export function done(name: string, p: Part, data: CityData, id: string, over = 0): HeroModuleResult {
  const group = new THREE.Group();
  group.name = name;
  const list = meshes(p, data, id);
  group.add(...(over ? backs(list, over) : list));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
}

/** points on a circle from angle a0 to a1, measured from south towards east: left to right seen from outside */
export const arcPts = (c: Pt2, r: number, a0: number, a1: number, n: number): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r]; });

/** a member set down at even steps along a line in plan, its +z outwards; `at` fits the steps to the whole line */
export function walk(p: Part, path: Pt2[], step: number, key: string, draw: (q: Part) => void, y = 0, out = 0): void {
  const len = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1]));
  const all = len.reduce((s, l) => s + l, 0);
  const n = Math.max(1, Math.round(all / step));
  let [i, gone] = [0, 0];
  for (let k = 0; k < n; k++) {
    const s = ((k + 0.5) * all) / n;
    while (i < len.length - 1 && gone + len[i] < s) gone += len[i++];
    const [a, b] = [path[i], path[i + 1]];
    const [u, v] = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]];
    stamp(p, key, a[0] + u * (s - gone) - v * out, y, a[1] + v * (s - gone) + u * out, draw, Math.atan2(-v, u));
  }
}

/** something drawn on every stretch of a line in plan */
export const stretches = (p: Part, path: Pt2[], draw: (q: Part, l: number, i: number) => void): void => { for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => draw(q, l, i)); };

/** solid with the convex side view o, points [z, y], from x0 to x1 */
export function extrude(p: Part, m: Mat, o: Pt2[], x0: number, x1: number, light = 1): void {
  let a = 0;
  o.forEach(([z, y], i) => { const [v, w] = o[(i + 1) % o.length]; a += z * w - v * y; });
  const q = a > 0 ? o : [...o].reverse();
  q.forEach(([z, y], i) => { const [v, w] = q[(i + 1) % q.length]; p.quad(m, [x0, y, z], [x1, y, z], [x1, w, v], [x0, w, v], light); });
  for (let i = 1; i + 1 < q.length; i++) {
    const [d, e, f] = [q[0], q[i], q[i + 1]];
    p.tri(m, [x1, d[1], d[0]], [x1, f[1], f[0]], [x1, e[1], e[0]], light * 0.95);
    p.tri(m, [x0, d[1], d[0]], [x0, e[1], e[0]], [x0, f[1], f[0]], light * 0.95);
  }
}

/** raised or sunk pyramid on a field, w by h about (x, y) */
export function pyramid(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number, d: number): void {
  const o: V3[] = [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]];
  o.forEach((a, i) => p.tri(m, a, o[(i + 1) % 4], [x, y, z + d]));
}

/** lying or standing diamond painted or laid on a wall */
export const diamond = (p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number): void => p.quad(m, [x, y - h / 2, z], [x + w / 2, y, z], [x, y + h / 2, z], [x - w / 2, y, z]);

/** iron railing along a line in plan */
export const railing = (p: Part, m: Mat, path: Pt2[], y: number, h: number, step = 0.14, bar = 0.025): void => stretches(p, path, (q, l) => q.railing(m, 0, l, y, h, 0, step, bar));

/** solid wall behind windows with their panes; the panes stand `deep` behind the front */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], o: { deep?: number; sash?: Mat; glass?: string; cols?: number; rows?: number; bar?: number } = {}): void {
  const { deep = 0.2, sash = '#e8e6df', glass, cols = 2, rows = 0, bar = 0.075 } = o;
  p.wall(m, x0, x1, y0, y1, wins, 0, deep);
  for (const w of wins) p.pane(w, -deep, sash, cols, rows, bar, glass);
}

/** round body: storeys of `n` equal faces about c; draw one face on the plane z = 0, its middle at x = 0 */
export function faces(p: Part, c: Pt2, r: number, n: number, key: string, draw: (q: Part, w: number, k: number) => void, y = 0, turn = 0, skip?: (a: number) => boolean): void {
  const w = 2 * r * Math.tan(Math.PI / n);
  for (let k = 0; k < n; k++) {
    const a = turn + (k * 2 * Math.PI) / n;
    if (skip?.(Math.atan2(Math.sin(a), Math.cos(a)))) continue;
    stamp(p, key, c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r, (q) => draw(q, w, k), a);
  }
}

/** low wall along those edges of the flat roof faces that drop by a metre or more: `on` gives the roof's height at a point */
export function parapets(p: Part, list: V3[][], on: (x: number, z: number) => number, m: Mat, o: { w?: number; h?: number; least?: number; from?: number; rail?: Mat; skip?: (x: number, z: number) => boolean; deco?: (q: Part, l: number, foot: number, top: number) => void } = {}): void {
  const { w = 0.32, h = 0.4, least = 1.5, from = 0, rail, skip, deco } = o;
  for (const f of list) {
    const ys = f.map((v) => v[2]);
    if (Math.max(...ys) - Math.min(...ys) > 0.15 || ys[0] < from) continue;
    let a = 0;
    f.forEach(([x, z], i) => { const [u, v] = f[(i + 1) % f.length]; a += x * v - u * z; });
    // outward on the left of the walk when the ring runs so
    const s = a > 0 ? -1 : 1;
    f.forEach((c, i) => {
      const d = f[(i + 1) % f.length];
      const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
      if (l < 0.25) return;
      const [mx, mz] = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
      const [nx, nz] = [(-(d[1] - c[1]) / l) * s, ((d[0] - c[0]) / l) * s];
      if (skip?.(mx, mz)) return;
      const at = on(mx + nx * 0.35, mz + nz * 0.35);
      if (at > c[2] - least) return;
      const [p0, p1]: Pt2[] = s > 0 ? [[c[0], c[1]], [d[0], d[1]]] : [[d[0], d[1]], [c[0], c[1]]];
      p.on(p0, p1, (q, k) => {
        q.box(m, -0.02, k + 0.02, c[2] - 0.05, c[2] + h, -w, 0.04, true);
        q.box(m, -0.02, k + 0.02, c[2] + h, c[2] + h + 0.06, -w - 0.05, 0.1, true);
        deco?.(q, k, at, c[2]);
        if (rail) q.railing(rail, 0.05, k - 0.05, c[2] + h + 0.05, 0.6, -w / 2, 0.14, 0.02);
      });
    });
  }
}

/** big window of metal: lights between the marks xs, rows between ys, each cell with its own small panes */
export function glazing(p: Part, m: Mat, xs: number[], ys: number[], z: number, o: { cols?: number; rows?: number; fine?: number; post?: number; glass?: string; d?: number } = {}): void {
  const { cols = 1, rows = 0, fine = 0.035, post = 0.1, glass, d = 0.1 } = o;
  for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k + 1 < ys.length; k++) p.pane({ x: (xs[i] + xs[i + 1]) / 2, w: xs[i + 1] - xs[i], lo: ys[k], hi: ys[k + 1] }, z, m, cols, rows, fine, glass);
  for (const x of xs) p.box(m, x - post / 2, x + post / 2, ys[0], ys[ys.length - 1], z, z + d);
  for (const y of ys) p.box(m, xs[0], xs[xs.length - 1], y - post / 2, y + post / 2, z, z + d * 0.9);
}

/** even marks: n fields from a to b */
export const fields = (a: number, b: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** middles of n even fields from a to b */
export const mids = (a: number, b: number, n: number): number[] => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** every side of a house's outline, drawn from outside; `draw` gets the length, the side's number in the ring and its ends */
export function hull(p: Part, ring: Pt2[], draw: (q: Part, l: number, i: number, a: Pt2, b: Pt2) => void, pick?: number[], yard = false): void {
  let s = 0;
  ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; s += x * v - u * z; });
  ring.forEach((c, i) => {
    if (pick && !pick.includes(i)) return;
    const d = ring[(i + 1) % ring.length];
    const [a, b] = s < 0 !== yard ? [c, d] : [d, c];
    if (Math.hypot(d[0] - c[0], d[1] - c[1]) > 0.05) p.on(a, b, (q, l) => draw(q, l, i, a, b));
  });
}

/** window lying in a sloped roof: from s0 to s1 along a → b, d0 to d1 metres behind that line; `on` gives the roof's height */
export function skylight(p: Part, on: (x: number, z: number) => number, a: Pt2, b: Pt2, s0: number, s1: number, d0: number, d1: number, m: Mat = 'metal#8d9391'): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s: number, d: number, up: number): V3 => { const x = a[0] + ((b[0] - a[0]) * s + (b[1] - a[1]) * d) / l; const z = a[1] + ((b[1] - a[1]) * s - (b[0] - a[0]) * d) / l; return [x, on(x, z) + up, z]; };
  const o = [at(s0, d0, 0.1), at(s1, d0, 0.1), at(s1, d1, 0.1), at(s0, d1, 0.1)];
  const g = 0.07;
  p.quad(m, o[0], o[1], o[2], o[3]);
  p.quad('sky#51626d', at(s0 + g, d0 + g, 0.12), at(s1 - g, d0 + g, 0.12), at(s1 - g, d1 - g, 0.12), at(s0 + g, d1 - g, 0.12));
  const f = [at(s0, d0, -0.05), at(s1, d0, -0.05), at(s1, d1, -0.05), at(s0, d1, -0.05)];
  o.forEach((v, i) => p.quad(m, f[i], f[(i + 1) % 4], o[(i + 1) % 4], v));
}

/** wall with openings anywhere, also side by side at different heights; reveals go back by `deep`, 0 leaves them out; arches are half round */
export function cutWall(p: Part, m: Mat | ((y: number) => Mat), x0: number, x1: number, y0: number, y1: number, wins: Win[], deep = 0.3, z = 0, bands: number[] = []): void {
  const paint = (y: number): Mat => (typeof m === 'string' ? m : m(y));
  const list = wins.filter((w) => w.hi > y0 && w.lo < y1 && w.x + w.w / 2 > x0 && w.x - w.w / 2 < x1);
  const ys = [...new Set([y0, y1, ...bands, ...list.flatMap((w) => [w.lo, w.hi])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (let i = 0; i + 1 < ys.length; i++) {
    const [a, b] = [ys[i], ys[i + 1]];
    if (b - a < 1e-4) continue;
    let x = x0;
    const row = list.filter((w) => w.lo < (a + b) / 2 && w.hi > (a + b) / 2).sort((u, v) => u.x - u.w / 2 - v.x + v.w / 2);
    for (const w of row) { if (w.x - w.w / 2 > x + 1e-4) p.flat(paint((a + b) / 2), x, w.x - w.w / 2, a, b, z); x = Math.max(x, w.x + w.w / 2); }
    if (x < x1 - 1e-4) p.flat(paint((a + b) / 2), x, x1, a, b, z);
  }
  for (const w of list) {
    const [l, r, back] = [w.x - w.w / 2, w.x + w.w / 2, z - deep];
    const c = paint((w.lo + w.hi) / 2);
    const s = w.arch ? w.hi - w.w / 2 : w.hi;
    if (deep) {
      p.quad(c, [l, w.lo, z], [l, w.lo, back], [l, s, back], [l, s, z], 0.9); p.quad(c, [r, w.lo, back], [r, w.lo, z], [r, s, z], [r, s, back], 0.9);
      p.quad(c, [l, w.lo, z], [r, w.lo, z], [r, w.lo, back], [l, w.lo, back]);
      if (!w.arch) p.quad(c, [l, s, back], [r, s, back], [r, s, z], [l, s, z], 0.8);
    }
    if (!w.arch) continue;
    const at = (k: number): Pt2 => { const t = Math.PI * (1 - k / 14); return [w.x + (Math.cos(t) * w.w) / 2, s + (Math.sin(t) * w.w) / 2]; };
    for (let k = 0; k < 14; k++) {
      const [u, v] = [at(k), at(k + 1)];
      p.quad(paint(w.hi), [...u, z], [...v, z], [v[0], w.hi, z], [u[0], w.hi, z]);
      if (deep) p.quad(c, [...u, back], [...v, back], [...v, z], [...u, z], 0.85);
    }
  }
}

/** raised line with an Ö in front, which the letters of the kit lack: an O with two dots; arguments as in `Part.text` */
export function oeText(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, d: number, pitch: number, serif = false): void {
  const wide: Record<string, number> = { A: 5.4, B: 5, C: 5.2, E: 4.4, H: 5.2, I: 1, K: 5, O: 5.8, R: 4.9, S: 4.8, T: 5, U: 5.2, V: 5.2, ' ': 2.4 };
  const c = h / 7; const w = c * 0.86; const line = s.replaceAll('Ö', 'O');
  p.text(m, line, x, y, h, z, d, pitch, serif);
  let at = x - ([...line].reduce((sum, k) => sum + (wide[k] ?? 5) + pitch - 5, 5 - pitch) * w) / 2;
  [...s].forEach((k) => { if (k === 'Ö') for (const u of [1.9, 3.9]) p.box(m, at + (u - 0.5) * w, at + (u + 0.5) * w, y + 7.75 * c, y + 8.75 * c, z, z + d); at += ((wide[k === 'Ö' ? 'O' : k] ?? 5) + pitch - 5) * w; });
}
