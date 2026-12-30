import { Part } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { pocked } from './bartensteingasseB';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, depth, fan, house, mods, run, type Band, type Side, type Storey } from './rathausKit';
import { ionicCap, parapet, stoneBalcony, type Dress } from './textilKit';

/** Doblhoffgasse 3: basement of rough stone, pointed blocks up to the first floor, half columns under gables, corner pavilion with long and short stones; after a photograph laid flat against the outline. */
const S = 'doblhoff';
const M = { wall: '#d0cab9', trim: '#d3cebf', shade: '#989283', rough: '#c3bdac', foot: '#b9b4a6', sash: 'sash#dedcd4', slab: '#8d8a80', copper: '#4f6a60', wood: 'sash#3b2c22', iron: 'iron#2e2f2f' } as const;
const OUT = 0.28, LN = 26.48, LW = 22.38, PN = 18.75, PW = 7.0;
const d3: Dress = { h: 0.52, lo: 13.08, hi: 15.47, f: [0.13, 0.05], top: 16.62, out: 0.5, rise: 0.66, stand: 1.0, eave: 1.42, field: M.trim }, d4: Dress = { h: 0.5, lo: 17.86, hi: 20.18, f: [0.2, 0.07], con: 0.78, top: 21.2, out: 0.46, eave: 1.3, stand: 0.92 }, d5: Dress = { h: 0.48, lo: 22.3, hi: 24.38, f: [0.22, 0.07] };
const d2: Dress = { h: 0.53, lo: 8.22, hi: 10.58, f: [0.13, 0.05] };
const fine: Band = { h: 0.47, d: 0.012, gap: 0.016, m: M.wall, dark: M.shade, len: 1.35, free: 0.24 };
const storeys: Storey[] = [
  { y: [7.1, 11.9], w: 1.06, lo: 8.22, hi: 10.58, dress: d2 }, { y: [11.9, 17.3], w: 1.04, lo: 13.08, hi: 15.47, dress: d3, band: { ...fine, y: [12.75, 17.3] } }, { y: [17.3, 21.8], w: 1.0, lo: 17.86, hi: 20.18, dress: d4, band: { ...fine, y: [17.45, 21.75] } }, { y: [21.8, 27.2], w: 0.96, lo: 22.3, hi: 24.38, dress: d5, band: { ...fine, y: [22.0, 25.0] } },
];
const members: FrontMember[] = [
  { is: 'belt', y: [6.86, 7.3], d: 0.42 }, { is: 'belt', y: [11.42, 11.6], d: 0.14, teeth: true }, { is: 'belt', y: [11.6, 12.05], d: 0.5 }, { is: 'belt', y: [17.3, 17.45], d: 0.1 }, { is: 'belt', y: [21.78, 21.95], d: 0.11 }, { is: 'belt', y: [24.98, 25.1], d: 0.08 }, { is: 'belt', y: [25.62, 25.94], d: 0.24, teeth: true }, { is: 'cornice', y: [26.5, 27.2], d: 1.04, under: 'none' },
];
/** long stone with a slanted border; every other one carries a point in its middle */
const stone = (q: Part, m: string, a: number, b: number, y0: number, y1: number, point: boolean): void => {
  if (b - a < 0.12) return; const j = 0.02, d = 0.12; bevel(q, m, [[a + j, y0 + j], [b - j, y0 + j], [b - j, y1 - j], [a + j, y1 - j]], d, 0.09, 0.075);
  if (!point || b - a < 0.3) return; const c = (a + b) / 2, y = (y0 + y1) / 2, r = Math.min(0.3, (b - a) / 2 - 0.08), h = (y1 - y0) / 2 - 0.06; const P: Array<[number, number, number]> = [[c - r, y, d], [c, y - h, d], [c + r, y, d], [c, y + h, d]]; for (let i = 0; i < 4; i++) q.tri(m, P[i], P[(i + 1) % 4], [c, y, d + 0.17]);
};
/** stones with a ridge from end to end, whose ends are cut slantwise */
export const ridge = (q: Part, m: string, a: number, b: number, y0: number, y1: number): void => { const j = 0.02, d = 0.2, u = a + j, v = b - j, s = y0 + j, e = y1 - j, c = (s + e) / 2, k = Math.min(0.2, (v - u) / 2); q.quad(m, [u, s, 0], [v, s, 0], [v - k, c, d], [u + k, c, d]); q.quad(m, [u + k, c, d], [v - k, c, d], [v, e, 0], [u, e, 0]); q.tri(m, [u, s, 0], [u + k, c, d], [u, e, 0]); q.tri(m, [v, s, 0], [v, e, 0], [v - k, c, d]); };
/** stretches of wall between openings of half width h */
const gaps = (a: number, b: number, xs: readonly number[], h: number): Array<[number, number]> => { const r: Array<[number, number]> = []; let x = a; for (const c of xs) { r.push([x, c - h]); x = c + h; } r.push([x, b]); return r.filter(([u, v]) => v - u > 0.1); };
/** one course cut into stones, the joints of every other course over the middles of the one below */
export const cut = (a: number, b: number, i: number): Array<[number, number]> => { const w = b - a; if (w < 1.75) return [[a, b]]; const n = Math.max(1, Math.round(w / 1.1)), l = w / n; const c = i % 2 ? [a, ...Array.from({ length: n }, (_, k) => a + (k + 0.5) * l), b] : Array.from({ length: n + 1 }, (_, k) => a + k * l); return c.slice(1).map((x, k): [number, number] => [c[k], x]); };
/** edge of the pavilion in long and short stones, from x to the side s */
const chain = (q: Part, x: number, s: 1 | -1, z: number): void => stamp(q, `dob3 chain ${s}`, x, 0, z, (t) => { const n = 28, y0 = 12.08, h = (24.98 - y0) / n; for (let i = 0; i < n; i++) { const w = i % 2 ? 0.62 : 0.95, [a, b] = s > 0 ? [0, w] : [-w, 0]; bevel(t, M.trim, [[a, y0 + i * h + 0.02], [b, y0 + i * h + 0.02], [b, y0 + (i + 1) * h - 0.02], [a, y0 + (i + 1) * h - 0.02]], 0.13, 0.1, 0.09); } });
const column = (q: Part, x: number, z: number): void => stamp(q, 'dob3 column', x, 0, z, (t) => {
  t.box(M.trim, -0.24, 0.24, 12.05, 12.78, 0, 0.36); t.box(M.trim, -0.27, 0.27, 12.7, 12.8, 0, 0.4); const a = -Math.PI / 2, b = Math.PI / 2, r = 0.165;
  t.curve(() => t.lathe(M.trim, [[r * 1.4, 12.8], [r * 1.42, 12.9], [r * 1.1, 12.96], [r * 1.2, 13.04], [r, 13.1], [r, 13.9], [r * 0.86, 15.52]], 0, 0.14, 9, a, b)); ionicCap(t, M.trim, 0, 15.82, 0.3, 0.3);
  t.box(M.trim, -0.2, 0.2, 15.82, 16.36, 0, 0.32);
});
/** what the storeys over the ground floor carry; `gate`: axis over the door, whose balusters stand further out */
const upper = (q: Part, side: Side, parts: Array<[number, number, number, number[]]>, bal?: number): void => {
  const z = (x: number): number => depth(side, x);
  for (const [a, b, d, xs] of parts) at(q, d, (t) => {
    // first floor: pedestals, balusters and ridged stones
    t.box(M.trim, a, b, 7.3, 7.42, 0, 0.3); for (const [u, v] of gaps(a, b, xs, 0.62)) { t.box(M.trim, u, v, 7.42, 8.0, 0, 0.27); t.box(M.trim, u - 0.03, v + 0.03, 8.0, 8.12, 0, 0.32); }
    for (const x of xs) { parapet(t, M.trim, x - 0.62, x + 0.62, 7.42, 8.12, 0.26, 0.19); }
    const n = 5, h = 2.62 / n; for (const [u, v] of gaps(a, b, xs, 0.68)) for (let i = 0; i < n; i++) for (const [e, f] of cut(u, v, i)) ridge(t, M.wall, e, f, 8.16 + i * h, 8.16 + (i + 1) * h);
    t.run([[a, 0], [b, 0]], [[0, 10.84], [0.06, 10.86], [0.09, 10.98], [0, 11.02]], M.trim);
    // second floor: balusters between the pedestals of the half columns
    t.box(M.trim, a, b, 12.05, 12.16, 0, 0.26); for (const [u, v] of gaps(a, b, xs, 1.1)) t.box(M.trim, u, v, 12.16, 12.78, 0, 0.13);
    // carved frieze under the teeth
    const k = Math.max(1, Math.round((b - a) / 0.52)); for (let i = 0; i < k; i++) stamp(t, 'dob3 palm', a + ((i + 0.5) * (b - a)) / k, 25.36, 0, (p) => p.detail(0.08, () => { for (const s of [-1, 0, 1]) leaf(p, M.trim, [s * 0.05, -0.2], [s * 0.17, 0.2 - Math.abs(s) * 0.07], 0.12, 0.01, 0.06, s * 0.04, true); p.limb(M.trim, [-0.26, -0.18, 0.02], [0.26, -0.18, 0.02], 0.025, 0.025, 4); }));
  });
  const xs = parts.flatMap((p) => p[3]);
  for (const x of xs) {
    stamp(q, 'dob3 scroll', x, 0, z(x), (t) => { for (const s of [-1, 1]) { scroll(t, M.trim, s * 0.88, 10.98, 11.44, 0, 0.32, 0.2); t.detail(0.09, () => leaf(t, M.trim, [s * 0.88, 11.1], [s * 0.88, 10.72], 0.2, 0.06, 0.08, 0, true)); } });
    if (x !== bal) at(q, z(x), (t) => parapet(t, M.trim, x - 0.7, x + 0.7, 12.16, 12.78, 0.3, 0.2)); for (const s of [-1, 1]) column(q, x + s * 0.94, z(x));
    stamp(q, 'dob3 sill', x, 0, z(x), (t) => {
      t.box(M.trim, -1.12, 1.12, 15.86, 16.36, 0, 0.12); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, M.trim, [s * 0.04, 16.1], [s * 0.6, 16.14], 0.2, 0.12, 0.05, s * 0.06, true); });
      for (const [y, w, d] of [[17.86, 0.98, 0.24], [22.3, 0.96, 0.2]]) { t.run([[-w, 0], [w, 0]], [[0, y - 0.3], [d * 0.4, y - 0.27], [d * 0.6, y - 0.14], [d, y - 0.1], [d, y - 0.02], [0, y]], M.trim); for (const s of [-1, 1]) t.box(M.trim, s * (w - 0.26) - 0.1, s * (w - 0.26) + 0.1, y - 0.5, y - 0.26, 0, d * 0.6); }
      t.run([[-0.94, 0], [0.94, 0]], [[0, 24.6], [0.09, 24.63], [0.12, 24.8], [0.24, 24.86], [0.25, 24.93], [0, 24.97]], M.trim);
    });
  }
};
/** blocks under the slab of the eaves, and a strip of green sheet on its edge */
const eaves = (q: Part, side: Side, a: number, b: number): void => { const n = Math.round((b - a) / 0.62); mods(q, M.trim, Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n), { y: [26.08, 26.52], d: 0.84, w: 0.27, z: (x) => depth(side, Math.max(0.01, Math.min(side.L - 0.01, x))) }); };
const cellarBars = (q: Part, x: number, z: number): void => stamp(q, 'dob3 bars', x, 0, z, (t) => { for (let i = 0; i < 7; i++) t.box(M.iron, -0.44 + i * 0.147 - 0.011, -0.44 + i * 0.147 + 0.011, 0.24, 2.06, -0.13, -0.108); for (const y of [0.5, 1.1, 1.78]) t.box(M.iron, -0.5, 0.5, y, y + 0.03, -0.14, -0.1); t.detail(0.03, () => { for (let i = 0; i < 6; i++) for (const y of [0.8, 1.45]) t.arc(M.iron, -0.367 + i * 0.147, y, 0.04, 0.06, -0.13, -0.11, 0, Math.PI * 2, 8); }); });
/** basement of rough stone and ground floor with its pointed blocks, in the plane z; `wide` leaves the piers beside a garage door */
const low = (q: Part, a: number, b: number, z: number, xs: readonly number[], garage?: number): void => at(q, z, (t) => {
  const H = (x: number): number => (x === garage ? 1.45 : 0.62); let x = a; const piers: Array<[number, number]> = []; for (const c of xs) { piers.push([x, c - H(c)]); x = c + H(c); } piers.push([x, b]);
  for (const [u, v] of piers) if (v - u > 0.15) { for (let i = 0; i < 3; i++) { const [s, e] = [0.86 + i * 0.44, 1.27 + i * 0.44]; bevel(t, M.rough, [[u + 0.02, s], [v - 0.02, s], [v - 0.02, e], [u + 0.02, e]], 0.1, 0.05, 0.04); if (v - u > 0.4) pocked(t, M.rough, u + 0.09, v - 0.09, s + 0.06, e - 0.06, 0.09); } t.box(M.trim, u - 0.06, v + 0.06, -1.2, 0.83, 0, 0.16); }
  const n = Math.max(1, Math.round((b - a) / 1.02)); for (let i = 0; i < n; i++) { const [u, v] = [a + (i * (b - a)) / n, a + ((i + 1) * (b - a)) / n]; bevel(t, M.rough, [[u + 0.02, 2.2], [v - 0.02, 2.2], [v - 0.02, 2.68], [u + 0.02, 2.68]], 0.13, 0.05, 0.04); pocked(t, M.rough, u + 0.09, v - 0.09, 2.27, 2.61, 0.12); }
  t.run([[a, 0], [b, 0]], [[0.02, 2.72], [0.1, 2.76], [0.1, 3.22], [0.16, 3.26], [0.24, 3.36], [0.26, 3.46], [0, 3.52]], M.trim);
  const k = 7, h = 3.0 / k; for (const [u, v] of gaps(a, b, xs, 0.8)) for (let i = 0; i < k; i++) for (const [e, f] of cut(u, v, i)) stone(t, M.wall, e, f, 3.56 + i * h, 3.56 + (i + 1) * h, i % 2 === 1);
  for (const c of xs) { if (c !== garage) cellarBars(t, c, 0); stamp(t, 'dob3 low', c, 0, 0, (p) => {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const w = i % 2 ? 0.2 : 0.29, y = 3.52 + i * 0.47; p.box(M.trim, Math.min(s * 0.51, s * (0.51 + w)), Math.max(s * 0.51, s * (0.51 + w)), y, y + 0.46, 0, i % 2 ? 0.09 : 0.15); }
    fan(p, M.trim, 0, 5.86, 6.26, 0.16); p.run([[-0.98, 0], [0.98, 0]], [[0, 6.28], [0.06, 6.3], [0.1, 6.42], [0.26, 6.48], [0.28, 6.58], [0, 6.62]], M.trim); for (const s of [-1, 1]) p.box(M.trim, s * 0.82 - 0.09, s * 0.82 + 0.09, 6.08, 6.32, 0, 0.17);
  }); }
  t.run([[a, 0], [b, 0]], [[0, 6.62], [0.05, 6.64], [0.08, 6.74], [0, 6.78]], M.trim);
});
const pyramid = (q: Part, x: number): void => stamp(q, 'dob3 light', x, 27.2, -1.7, (t) => { const c: [number, number, number] = [0, 1.15, 0], P: Array<[number, number, number]> = [[-0.7, 0, 0.7], [0.7, 0, 0.7], [0.7, 0, -0.7], [-0.7, 0, -0.7]]; for (let i = 0; i < 4; i++) t.tri('glass#9fb0b8', P[i], P[(i + 1) % 4], c); for (const p of P) t.limb('#d8dad8', p, c, 0.035, 0.035, 4); t.box('#8c9290', -0.75, 0.75, -0.8, 0.04, -0.75, 0.75, true); });
/** attic set back over the pavilion: white piers with a band of windows */
const attic = (q: Part, a: number, b: number): void => at(q, 0.06, (t) => { const m = '#d9d8d2', y = [27.1, 27.85, 28.7, 29.1, 29.4]; t.box(m, a, b, y[0], y[1], -0.5, 0, true); t.box(m, a, b, y[2], y[3], -0.5, 0, true); t.run([[a, -0.5], [a, 0], [b, 0], [b, -0.5]], [[0, y[3]], [0.12, y[3] + 0.06], [0.18, y[4] - 0.08], [0.18, y[4]], [-0.6, y[4] + 0.1]], m); for (const x of [a + 0.5, b - 0.5]) { t.box(m, x - 0.5, x + 0.5, y[0], y[3], -0.4, 0.14, true); t.run([[x - 0.5, 0], [x - 0.5, 0.14], [x + 0.5, 0.14], [x + 0.5, 0]], [[0, y[3]], [0.12, y[3] + 0.06], [0.18, y[4]], [-0.2, y[4] + 0.1]], m); } t.box('glass#59666c', a + 1, b - 1, y[1], y[2], -0.12, -0.08); const n = Math.round((b - a - 2) / 0.8); for (let i = 0; i <= n; i++) { const x = a + 1 + (i * (b - a - 2)) / n; t.box('#c9ccca', x - 0.035, x + 0.035, y[1], y[2], -0.1, -0.02); } });
const GATE = 1.88, PB = 3.72, wing = [4.82, 7.98, 11.16, 14.34, 17.4], pavN = [21.0, 24.0], pavW = [3.53], west = run(8.4, 20.75, 5);
const G = { top: 7.1, wall: M.wall, trim: M.trim, course: 0, foot: [0.1, 0.05, M.foot] as [number, number, string] };
const hole = (xs: readonly number[]) => xs.map((x) => ({ x, w: 1.02, lo: 3.54, hi: 5.85, as: 'sash' as const, m: M.sash, cols: 2, rows: 1, ring: 0 }));
const slots = (xs: readonly number[]) => xs.map((x) => ({ x, w: 1.0, lo: 0.2, hi: 2.12, as: 'slot' as const }));
const north: Side = {
  edges: [9, 10, 11], L: LN, xs: [GATE, ...wing, ...pavN], out: [[PN, LN, OUT]], turn: [0, OUT],
  base: [{ ...G, a: 0, b: PB, holes: [{ x: GATE, w: 1.7, lo: -1.2, hi: 5.72, as: 'none', open: true, ring: 0 }] }, { ...G, a: PB, b: PN, split: 2.9, holes: [...slots(wing), ...hole(wing)] }, { ...G, a: PN, b: LN, z: OUT, split: 2.9, holes: [...slots(pavN), ...hole(pavN)] }],
  more: (q) => {
    low(q, PB, PN, 0, wing); low(q, PN, LN + OUT, OUT, pavN);
    upper(q, north, [[0, PN, 0, [GATE, ...wing]], [PN, LN + OUT, OUT, pavN]]); chain(q, PN, 1, OUT); chain(q, LN + OUT, -1, OUT);
    eaves(q, north, 0, PN - 0.1); eaves(q, north, PN + 0.05, LN + OUT);
    // door between two columns, balusters over them
    q.box(M.trim, 0, GATE - 0.85, -1.2, 5.9, 0, 0.1); q.box(M.trim, GATE + 0.85, PB, -1.2, 5.9, 0, 0.1); at(q, 0, (t) => { const w = 0.85, z = -0.44; for (const s of [-1, 1]) t.quad(M.trim, ...(s < 0 ? [[GATE - w, -0.4, 0.1], [GATE - w, -0.4, z], [GATE - w, 5.72, z], [GATE - w, 5.72, 0.1]] : [[GATE + w, -0.4, z], [GATE + w, -0.4, 0.1], [GATE + w, 5.72, 0.1], [GATE + w, 5.72, z]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]], 0.8); t.quad(M.trim, [GATE - w, 5.72, 0.1], [GATE - w, 5.72, z], [GATE + w, 5.72, z], [GATE + w, 5.72, 0.1], 0.6);
      t.box(M.trim, GATE - w, GATE - w + 0.22, -0.4, 5.72, z, z + 0.14); t.box(M.trim, GATE + w - 0.22, GATE + w, -0.4, 5.72, z, z + 0.14); t.box(M.trim, GATE - w, GATE + w, 3.62, 3.92, z, z + 0.2); t.pane({ x: GATE, w: 1.26, lo: 3.92, hi: 5.72 }, z + 0.04, M.wood, 2, 1, 0.07, '#2c3234');
      for (const s of [-1, 1]) { const [a, b] = s < 0 ? [GATE - 0.63, GATE] : [GATE, GATE + 0.63]; t.box(M.wood, a + 0.01, b - 0.01, -0.3, 3.62, z, z + 0.06); for (const [u, v] of [[-0.05, 0.75], [0.9, 2.3], [2.45, 3.45]]) { t.box(M.wood, a + 0.1, b - 0.1, u, v, z + 0.06, z + 0.09); t.detail(0.05, () => t.box(M.wood, a + 0.18, b - 0.18, u + 0.08, v - 0.08, z + 0.09, z + 0.11)); } }
      t.detail(0.04, () => t.box('metal#a08a55', GATE + 0.06, GATE + 0.1, 0.75, 1.15, z + 0.1, z + 0.14)); t.box(M.slab, GATE - w, GATE + w, -1.2, -0.28, z, 0.55);
    });
    for (const x of [0.42, PB - 0.42]) stamp(q, 'dob3 porch', x, 0, 0.1, (t) => {
      t.box(M.trim, -0.42, 0.42, -1.2, 0.3, 0, 0.78); t.box(M.trim, -0.38, 0.38, 0.3, 1.15, 0, 0.74); t.box(M.trim, -0.43, 0.43, 1.15, 1.32, 0, 0.8); const r = 0.29;
      t.curve(() => t.lathe(M.trim, [[r * 1.32, 1.32], [r * 1.36, 1.44], [r * 1.12, 1.52], [r * 1.2, 1.62], [r, 1.7], [r, 3.0], [r * 0.86, 5.42], [r * 0.98, 5.45], [r * 0.9, 5.5], [r * 1.12, 5.66]], 0, 0.38, 16)); t.box(M.trim, -0.36, 0.36, 5.66, 5.8, 0, 0.74);
    });
    q.box(M.trim, 0.04, PB - 0.04, 5.8, 6.16, 0, 0.82); q.box(M.trim, 0.06, PB - 0.06, 6.16, 6.6, 0, 0.78); q.run([[0.02, 0], [0.02, 0.8], [PB - 0.02, 0.8], [PB - 0.02, 0]], [[0, 6.6], [0.06, 6.64], [0.1, 6.78], [0.26, 6.86], [0.3, 7.0], [0.34, 7.26], [-0.3, 7.3]], M.trim); q.box(M.slab, 0.02, PB - 0.02, 7.2, 7.31, 0, 0.8); for (let i = 0; i < 6; i++) consoles(q, M.trim, [0.42 + i * 0.576], { y: [6.2, 6.6], d: 0.2, w: 0.17, z: () => 0.78, bare: true });
    for (const x of [0.24, PB - 0.24]) { q.box(M.trim, x - 0.2, x + 0.2, 7.3, 8.06, 0.5, 0.92, true); q.box(M.trim, x - 0.24, x + 0.24, 8.02, 8.14, 0.46, 0.96, true); } parapet(q, M.trim, 0.44, PB - 0.44, 7.3, 8.1, 0.86, 0.2);
    bluePlate(q, LN - 0.75, 3.78, OUT + 0.15, 'Doblhoffgasse', '', 0.9); bluePlate(q, PB + 0.3, 2.95, 0.14, 'Doblhoffgasse', '3', 0.36); q.box('#26282a', wing[2] + 1.3, wing[2] + 1.75, 1.42, 1.7, 0.09, 0.17);
    for (const x of wing.slice(0, 5)) pyramid(q, x + 0.6); attic(q, PN + 0.35, LN);
  },
};
const westS: Side = {
  edges: [0], L: LW, xs: [...pavW, ...west], out: [[0, PW, OUT]], turn: [OUT, 0],
  base: [{ ...G, a: 0, b: PW, z: OUT, split: 2.9, holes: [...slots(pavW), ...hole(pavW)] }, { ...G, a: PW, b: LW, split: 2.9, holes: [...slots(west.filter((_, i) => i !== 2)), { x: west[2], w: 2.6, lo: -0.8, hi: 2.12, as: 'none', open: true, ring: 0 }, ...hole(west)] }],
  more: (q) => {
    low(q, -OUT, PW, OUT, pavW); low(q, PW, LW, 0, west, west[2]);
    upper(q, westS, [[-OUT, PW, OUT, pavW], [PW, LW, 0, west]], pavW[0]); chain(q, -OUT, 1, OUT); chain(q, PW, -1, OUT); eaves(q, westS, -OUT, PW - 0.05); eaves(q, westS, PW + 0.1, LW);
    stoneBalcony(q, M.trim, pavW[0] - 1.6, pavW[0] + 1.6, 12.1, 1.15, [pavW[0] - 1.05, pavW[0] + 1.05], { z: OUT, h: 0.86, con: 0.95, shade: M.shade, posts: [pavW[0] - 0.55, pavW[0] + 0.55] });
    // door of the yard, let into the basement
    const g = west[2]; q.quad('#6d6a62', [g - 1.3, 2.12, 0], [g - 1.3, 2.12, -0.3], [g + 1.3, 2.12, -0.3], [g + 1.3, 2.12, 0], 0.5); for (const s of [-1, 1]) q.box(M.trim, g + s * 1.3 - 0.02, g + s * 1.3 + 0.02, -0.4, 2.12, -0.32, 0.02); q.box('#5b5c59', g - 1.3, g + 1.3, 0.24, 2.12, -0.32, -0.28); for (let i = 1; i < 9; i++) q.box('#4c4d4b', g - 1.3, g + 1.3, 0.24 + i * 0.21, 0.25 + i * 0.21, -0.28, -0.27); q.box(M.slab, g - 1.3, g + 1.3, -0.8, 0.26, -0.32, 0);
    bluePlate(q, 0.75, 3.78, OUT + 0.15, 'Bartensteingasse', '', 0.9); for (const x of west) pyramid(q, x); attic(q, 0, PW - 0.25);
  },
};
/** the photograph was read with its eaves at 27.2 m, but the survey has them at 26.0: everything shrinks by that share */
const K = 26 / 27.2;
const low26 = <X>(r: X, k = ''): X => (typeof r === 'number' ? (['y', 'lo', 'hi', 'top'].includes(k) ? +(r * K).toFixed(3) : r) : Array.isArray(r) ? r.map((v) => low26(v, k)) : r && typeof r === 'object' ? Object.fromEntries(Object.entries(r).map(([i, v]) => [i, low26(v, i)])) : r) as X;
const read = house(S, 'N3', { id: 'context-1081', photos: ['commons:Doblhoffgasse 02.JPG'], top: 27.2, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, sides: [north, westS], members, storeys });
export const d3h: typeof read = { plan: low26(read.plan), pieces: Object.fromEntries(Object.entries(read.pieces).map(([n, f]) => [n, (p, a) => { const t = new Part(); f(t, a); t.pos = t.pos.map((v, i) => (i % 3 === 1 ? v * K : v)); p.add(t, 0, 0, 0); }])) };
