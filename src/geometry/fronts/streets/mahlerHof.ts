import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { balcony } from './bayKit';
import { hanging } from './franziskanerLanes';
import { letters } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { house, shops, type Side } from './viertelKit';

/** Gustav-Mahler-Hof: one design over two records, between Mahlerstraße, Akademiestraße and Walfischgasse. Cream ashlar, pavilions at the corners under a crown of burnt clay. */

const IRON: Mat = 'iron#26282b', DARK: Mat = 'sash#3a3733', CREAM: Mat = '#cac5b9', CREAM2: Mat = '#d2cec3', CLAY: Mat = '#a5745a';
/** ring of burnt clay in the wall */
const disc = (q: Part, x: number, y: number): void => stamp(q, 'mh disc', x, y, 0, (p) => { p.arc(CLAY, 0, 0, 0, 0.24, 0, 0.05, 0, Math.PI * 2, 14); p.detail(0.08, () => { p.arc(CREAM2, 0, 0, 0.2, 0.27, 0.03, 0.08, 0, Math.PI * 2, 14); p.ball(CLAY, [0, 0, 0.05], [0.09, 0.09, 0.05], 6); }); });
const lozenge = (q: Part, x: number, y: number): void => stamp(q, 'mh lozenge', x, y, 0, (p) => { p.prism(CREAM2, [[0, -0.62], [0.42, 0], [0, 0.62], [-0.42, 0]], 0, 0.05); p.prism(CLAY, [[0, -0.42], [0.28, 0], [0, 0.42], [-0.28, 0]], 0.05, 0.08); p.detail(0.08, () => p.ball(CREAM2, [0, 0, 0.08], [0.1, 0.14, 0.05], 6)); });
/** plate of rings under a window, w wide */
const apron = (q: Part, x: number, y: number, w: number): void => stamp(q, `mh apron${w}`, x, y, 0, (p) => { p.box(CREAM2, -w / 2, w / 2, 0, 0.66, 0, 0.05); p.box(CLAY, -w / 2 + 0.08, w / 2 - 0.08, 0.09, 0.57, 0.05, 0.065); p.detail(0.08, () => { const n = Math.round((w - 0.16) / 0.27); for (let k = 0; k < n; k++) p.arc(CREAM2, -w / 2 + 0.08 + ((k + 0.5) * (w - 0.16)) / n, 0.33, 0.07, 0.12, 0.06, 0.1, 0, Math.PI * 2, 8); }); });
/** arched opening with a frame in steps and a carved field over it */
const flatArch = (q: Part, x: number, w: number, y: number, hi: number, h: number): void => { const o = Array.from({ length: 9 }, (_, i): Pt2 => { const t = -1 + i / 4; return [x + t * (w / 2 + 0.18), hi + (1 - t * t) * h + 0.02]; }); q.prism(CREAM2, [...o, [x + w / 2 + 0.36, hi + h + 0.34], [x - w / 2 - 0.36, hi + h + 0.34]], 0, 0.07); for (const s of [-1, 1]) q.box(CREAM2, x + s * (w / 2 + 0.27) - 0.12, x + s * (w / 2 + 0.27) + 0.12, y, hi + h, 0, 0.09); };
interface Wall { edges: number[]; L: number; /** middles of the pavilions and the single axes */ pav: number[]; xs: number[]; /** a pair of windows without a crown, with a balcony */ mid?: number; door?: number; name?: string; /** names on the glass: up to which metre, name */ signs?: Array<[number, string]>; dark?: number[]; flags?: number[] }
const wall = (s: Wall): Side => {
  const { L, pav, xs, door, mid } = s, two = mid === undefined ? pav : [...pav, mid], all = [...two.flatMap((c) => [c - 0.72, c + 0.72]), ...xs].sort((a, b) => a - b), one = [...two, ...xs].sort((a, b) => a - b), pair = Object.fromEntries(all.flatMap((x, i) => (two.some((c) => Math.abs(c - x) < 1) ? [[i, { w: 1.02, head: 'none' as const }]] : []))), wide = Object.fromEntries(one.flatMap((x, i) => (two.includes(x) ? [[i, { w: 2.1, sash: [4, 2] as [number, number] }]] : [])));
  return {
    edges: s.edges, L, x: all, bays: one.filter((x) => x !== door).flatMap((x) => shops([x], { w: two.includes(x) ? 2.2 : 1.55, hi: 3.75, lo: 0.45, kind: s.signs ? 'fashion2' : 'restaurant', n: two.includes(x) ? 2 : 1, m: 'metal#3b3a38' })),
    holes: door === undefined ? [] : [{ x: door, w: 2.3, lo: -1, hi: 4.6, as: 'way', deep: 2.4 }], rows: { 1: { at: one.map((x) => x / L), bays: { ...wide, ...(door === undefined ? {} : { [one.indexOf(door)]: { w: 2.3, lo: 4.72, hi: 6.95, arch: true, sash: [4, 2] as [number, number], frame: 0.1 } }) } }, 2: { bays: pair }, 3: { bays: pair }, 4: { bays: pair }, 5: { bays: pair } },
    draw: (q) => {
      for (const x of one) if (x !== door) { const w = two.includes(x) ? 2.2 : 1.55; flatArch(q, x, w, 0.45, 3.75, 0); flatArch(q, x, two.includes(x) ? 2.1 : 1.3, 5.2, 7.35, 0.02); rails(q, IRON, x - w / 2 + 0.1, x + w / 2 - 0.1, 5.2, 0.7, 0.1, 0.12, 0.022); }
      for (const x of one) { const w = two.includes(x) ? 2.7 : 1.45; apron(q, x, 8.75, w); }
      for (const c of two) { for (const [y, h] of [[12.1, 0.5], [16.05, 0.4], [19.75, 0.3]]) { q.box(CREAM2, c - 1.45, c + 1.45, y, y + h, 0, 0.1); q.box(CREAM2, c - 1.6, c + 1.6, y + h, y + h + 0.2, 0, 0.34, true); for (const v of [-1.38, 0, 1.38]) q.box(CREAM2, c + v - 0.1, c + v + 0.1, y - 2.4, y + h, 0, 0.14); } for (const v of [-2.35, 2.35]) { if (c === mid || c + v < 0.2 || c + v > L - 0.2) continue; for (const y of [10.3, 14.4, 18.4, 21.7]) disc(q, c + v, y); } }
      const gaps = one.slice(1).map((x, i) => (x + one[i]) / 2); for (const v of gaps) if (!two.some((c) => Math.abs(c - v) < 2.4)) lozenge(q, v, 21.75); for (const c of two) for (const v of [-1.85, 1.85]) if (c + v > 0.5 && c + v < L - 0.5) lozenge(q, c + v, 21.75);
      // frieze of brackets and burnt clay, higher and further out over the pavilions
      q.detail(0.12, () => { for (const [i, x] of gaps.entries()) if (!pav.some((c) => Math.abs(c - x) < 2.4)) for (const d of [-0.9, 0, 0.9]) { void i; q.box(CLAY, x + d - 0.3, x + d + 0.3, 23.55, 24.0, 0, 0.03); bracket(q, CREAM2, x + d + 0.45, 23.4, 24.3, 0, 0.55, 0.17); } });
      for (const c of pav) { const a = Math.max(0, c - 2.6), b = Math.min(L, c + 2.6); q.box(CREAM, a, b, 23.0, 26.6, -0.4, 0.16, true); for (let v = a + 0.3; v < b; v += 0.86) { bracket(q, CLAY, v, 24.4, 26.35, 0.16, 0.85, 0.24); if (v + 0.6 < b) { q.box(CREAM2, v + 0.22, v + 0.64, 24.6, 25.9, 0.16, 0.2); q.detail(0.1, () => q.arc(CLAY, v + 0.43, 25.3, 0.06, 0.17, 0.2, 0.24, 0, Math.PI * 2, 10)); } } q.detail(0.1, () => { for (let v = a + 0.12; v < b; v += 0.26) q.lathe(CREAM2, [[0.05, 23.6], [0.08, 23.8], [0.05, 24.2]], v, 0.22, 5); }); q.box(CREAM2, a - 0.1, b + 0.1, 24.25, 24.42, 0, 0.34, true); q.box('#6f6b64', a - 0.15, b + 0.15, 26.35, 26.66, -0.6, 1.15, true); }
      if (mid !== undefined) { for (const v of [-1, 1]) bracket(q, CREAM2, mid + v * 1.35, 7.4, 8.3, 0, 0.8, 0.36); balcony(q, CREAM2, mid - 1.75, mid + 1.75, 8.6, 0.95, 'stone'); for (const v of [-0.85, 0.85]) apron(q, mid + v, 8.72, 1.3); }
      if (door !== undefined) { for (const v of [-1, 1]) bracket(q, CREAM2, door + v * 1.65, 6.6, 8.3, 0, 1.0, 0.44); balcony(q, CREAM2, door - 2.0, door + 2.0, 8.6, 1.15, 'stone'); }
      for (const [i, x] of (s.dark ?? []).entries()) { hanging(q, x, 4.0, 0.95, 0.95, '#e0dfda', '#1f1f1f', ['', 'N', ''], false, 0.35); void i; } for (const x of one) { const name = s.signs?.find((n) => x < n[0])?.[1] ?? s.name; if (x !== door && name) letters(q, '#dcd8cf', name, x, 3.0, 0.17, 0, 1.2, 0.01, false); }
      for (const x of s.flags ?? []) q.on([x, 1.0], [x + 0.3, 1.9], (p) => { p.limb('metal#b9b6ac', [0, 6.0, -0.9], [0.3, 7.6, 0.6], 0.03, 0.02, 5); for (const [k, m] of (['#b02a33', '#dcd9d2', '#b02a33'] as Mat[]).entries()) p.box(m, 0.1 + k * 0.33, 0.44 + k * 0.33, 4.9, 7.1, 0.28, 0.3, true); });
    },
  };
};
const hof = (key: string, id: string, photos: string[], walls: Wall[], more: Parameters<typeof house>[0]['members'] = []): ReturnType<typeof house> => house({
  key, house: id, photos, top: 26.3, foot: 4.7, wall: CREAM, trim: CREAM2, rough: CREAM, sashes: DARK, ground: { course: 0.55, len: 1.5, deep: 0.03, from: 0.7, to: 4.4, foot: [0.7, 0.08, '#a8a294'] }, sides: walls.map(wall),
  rows: plainRow([[4.7, 8.4, 5.2, 7.35], [8.4, 12.9, 9.6, 11.8], [12.9, 16.85, 13.7, 15.75], [16.85, 20.5, 17.5, 19.45], [20.5, 26.3, 21.05, 22.7]], { w: 1.22, frame: 0.12, sash: [2, 2] }, [{ face: 'joints', course: 0.55, sill: false, frame: 0 }, { face: 'joints', course: 0.55, head: 'slab', frieze: 0.42, out: 0.32, sill: false }, { face: 'joints', course: 0.55, head: 'slab', frieze: 0.24, out: 0.26 }, { face: 'joints', course: 0.55, head: 'slab', frieze: 0.12, out: 0.2 }, { face: 'joints', course: 0.55 }]),
  members: [{ is: 'belt', y: [4.45, 4.75], d: 0.14 }, { is: 'cornice', y: [8.2, 8.62], d: 0.34, under: 'none' }, { is: 'belt', y: [12.78, 12.95], d: 0.08 }, { is: 'belt', y: [16.72, 16.88], d: 0.08 }, { is: 'belt', y: [20.35, 20.55], d: 0.12 }, { is: 'cornice', y: [24.2, 26.32], d: 0.85, under: 'none' }, ...more],
});
const run = (a: number, n: number): number[] => Array.from({ length: n }, (_, i) => a + i * 2.75);
const MAHLER7 = 'commons:Mahlerstrasse 7.jpg';
export const M7 = hof('ma07', 'r2499211', [MAHLER7], [
  { edges: [2, 1], L: 35.2, pav: [2.6, 32.6], xs: run(6.6, 9), door: 17.6, signs: [[10, 'BODEGA EL GUSTO'], [19, ''], [27, 'NEON'], [99, 'NATUZZI']], dark: [31.0], flags: [18.9] },
  { edges: [0], L: 24.5, pav: [2.6], xs: run(6.6, 7), signs: [[10, 'NATUZZI']], dark: [0.6] },
]);
const cloth = { m: '#33508c' as Mat, d: 2.3, drop: 0.9, valance: 0.28, s: 'RESTAURANT LEVANTE', ink: '#dfe2e6' as Mat };
export const W2b = hof('wf2b', 'r2499210', [MAHLER7, 'pmx:5aaa02c3', 'pmx:7c59aed2', 'pmx:61061f7e'], [
  { edges: [2], L: 24.3, pav: [21.7], xs: run(1.2, 7), signs: [[20, ''], [99, 'LEVANTE']] },
  { edges: [1, 0], L: 35.7, pav: [2.6, 33.1], xs: [6.65, 9.3, 11.95, 14.6, 21.1, 23.75, 26.4, 29.05], mid: 17.85, signs: [[14, ''], [24, 'LINNERTH']] },
], [{ is: 'awning', line: 0, over: [5.5, 9.6], y: 4.45, awning: cloth }, { is: 'awning', line: 1, over: [0.5, 4.4], y: 4.45, awning: cloth }]);
