import { Part, type Mat } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, bay, consoles, courses, depth, facetRing, field, house, passageDoor, planes, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { quoin } from './ringPieces';
import { column, deck, leafCap, parapet, pier, stoneBalcony, type Dress } from './textilKit';

/** Bartensteingasse 8 (corner to the Doblhoffgasse, tower) and 9 (corner to the Stadiongasse), after photographs laid flat against the outlines. */
const S = 'barten';

/** ledge along a front that stops on both sides of a gate */
const ledge = (q: Part, side: Side, m: Mat, gate: number, half: number, y0: number, y1: number, d: number): void => { const h = y1 - y0; for (const [a, b, z] of planes(side)) for (const [u, v] of gate > a && gate < b ? [[a, gate - half], [gate + half, b]] : [[a, b]]) q.run([[u, z - 0.3], [u, z], [v, z], [v, z - 0.3]], [[0, y0], [d * 0.35, y0 + h * 0.12], [d * 0.45, y0 + h * 0.45], [d, y0 + h * 0.65], [d, y1 - 0.02], [0, y1 + 0.03]], m); };

// ---------------------------------------------------------------- no. 8
const E = { wall: '#cac7be', trim: '#cecbc2', low: '#c0bcb1', shade: '#8a867b', foot: '#b1ada2', sash: 'sash#4a2f25', brown: 'sash#4a2f25', slate: 'slate#625d58', zinc: 'metal#6d7676' } as const;
const O8 = 0.3;
const e1: Dress = { h: 0.67, lo: 8.18, hi: 10.52, f: [0.08, 0.04] };
const e2: Dress = { h: 0.62, lo: 12.72, hi: 15.24, f: [0.1, 0.05], pier: { w: 0.22, d: 0.12, cap: 'ionic', foot: 0.16 }, top: 16.2, out: 0.36, rise: 0.56, eave: 1.24, ap: { y: 11.95, as: 'bal', d: 0.16 } };
const e3: Dress = { h: 0.61, lo: 17.38, hi: 19.84, f: [0.24, 0.07], con: 0.44, top: 20.62, out: 0.38, rise: 0.56, round: true, eave: 1.26, stand: 0.88 };
const e4: Dress = { h: 0.58, lo: 21.94, hi: 24.1, f: [0.24, 0.07], top: 24.84, out: 0.28, eave: 1.04 };
const plain3: Dress = { h: 0.61, lo: 17.38, hi: 19.84, f: [0.18, 0.06] };
/** courses with rough stone in every other one */
const rug: Band = { h: 0.36, d: 0.075, gap: 0.05, m: E.low, dark: E.shade, len: 9 }, rug1: Band = { h: 0.36, d: 0.06, gap: 0.05, m: E.wall, dark: E.shade, len: 9, y: [8.24, 10.86], free: 0.12 };
const stone8 = { top: 3.86, wall: E.low, trim: E.trim, course: 0, foot: [0.02, 0.02, E.foot] as [number, number, string] };
/** arched window with a deep reveal, a door where people go in */
const deepArch = (q: Part, x: number, z: number, door: boolean, unit: [number, number]): void => {
  const w = 1.36, hi = 2.72, r = w / 2, y = hi - r, b = -0.5;
  at(q, z, (t) => { t.pane({ x, w, lo: y, hi, arch: true }, b, 'sash#3c3631', 2, 0, 0.07, '#2c3234'); t.box('sash#3c3631', x - r, x + r, y - 0.14, y + 0.04, b, b + 0.1); t.box(E.foot, x - r, x + r, -1.6, door ? 0.12 : 0.62, b, door ? 0 : -0.04); t.shop('art', x - r, x + r, door ? 0.14 : 0.62, y - 0.14, b + 0.03, { frame: '#3c3631', door, unit, floor: 0.14 });
    for (const s of [-1, 1]) t.quad(E.wall, s < 0 ? [x - r, -1, 0] : [x + r, -1, b], s < 0 ? [x - r, -1, b] : [x + r, -1, 0], s < 0 ? [x - r, y, b] : [x + r, y, 0], s < 0 ? [x - r, y, 0] : [x + r, y, b], 0.82); });
  stamp(q, 'barten e arch', x, 0, z, (t) => { t.arc(E.trim, 0, y, r, r + 0.17, 0, 0.08, 0, Math.PI, 16); t.arc(E.trim, 0, y, r + 0.17, r + 0.34, 0, 0.13, 0, Math.PI, 16); t.prism(E.trim, [[-0.14, hi - 0.02], [0.14, hi - 0.02], [0.2, hi + 0.72], [-0.2, hi + 0.72]], 0, 0.27); for (const s of [-1, 1]) { t.box(E.trim, s * (r + 0.24) - 0.24, s * (r + 0.24) + 0.24, y - 0.16, y, 0, 0.13); t.box(E.trim, s * (r + 0.24) - 0.28, s * (r + 0.24) + 0.28, y - 0.05, y + 0.03, 0, 0.17); } });
};
/** hanging bunch of leaves in a field between the windows under the eaves */
const bunch = (q: Part, x: number, z: number): void => stamp(q, 'barten e bunch', x, 0, z, (t) => { field(t, E.trim, -0.3, 0.3, 22.3, 24.7, 0, 0.04, 0.03); t.detail(0.08, () => { rosette(t, E.trim, 0, 23.72, 0.02, 0.2); for (const s of [-1, 1] as const) { curl(t, s * 0.13, 24.1, 0.02, 0.12, s, 0.05, 1.3, E.trim); curl(t, s * 0.11, 23.3, 0.02, 0.1, (-s) as 1 | -1, 0.05, 1.3, E.trim); } t.limb(E.trim, [0, 24.5, 0.02], [0, 24.16, 0.04], 0.03, 0.08, 5); t.limb(E.trim, [0, 23.2, 0.05], [0, 22.7, 0.02], 0.09, 0.02, 5); }); });
/** corner pavilion: pilasters of two storeys, arched window with a bust over it; `a` to `b`, window at `x` */
const corner8 = (q: Part, a: number, b: number, x: number, pil: number[], ends: [number, number]): void => {
  at(q, O8, (t) => {
    for (const p of pil) { t.box(E.trim, p - 0.34, p + 0.34, 13.5, 20.1, 0, 0.09); leafCap(t, E.trim, p, 20.68, 0.68, 0.12); t.box(E.trim, p - 0.4, p + 0.4, 15.5, 15.62, 0, 0.14); t.box(E.trim, p - 0.4, p + 0.4, 15.86, 15.98, 0, 0.14); }
    for (const [u, v] of [[a - ends[0], x - 0.72], [x + 0.72, b + ends[1]]]) { t.box(E.wall, u, v, 11.72, 13.3, 0, 0.12); t.run([[u, 0.12], [v, 0.12]], [[0, 13.1], [0.04, 13.2], [0.14, 13.32], [0.14, 13.4], [-0.1, 13.46]], E.trim); }
    parapet(t, E.trim, x - 0.56, x + 0.56, 11.92, 12.66, 0.16, 0.2); for (const s of [-1, 1]) t.box(E.trim, x + s * 0.66 - 0.1, x + s * 0.66 + 0.1, 11.75, 12.7, 0, 0.2); t.box(E.trim, x - 0.8, x + 0.8, 12.66, 12.78, 0, 0.26);
    archFrame(t, E.trim, x, 0.48, 12.78, 15.4, { w: 0.24, d: 0.12 });
    // bust in a round frame
    t.arc(E.trim, x, 16.42, 0.42, 0.54, 0, 0.1, 0, Math.PI * 2, 18); t.detail(0.07, () => { mask(t, E.trim, x, 16.56, 0.08, 0.36); t.limb(E.trim, [x, 16.34, 0.06], [x, 16.1, 0.1], 0.08, 0.24, 6); for (const s of [-1, 1] as const) curl(t, x + s * 0.5, 16.05, 0.02, 0.14, s, 0.06, 1.3, E.trim); });
    rosette(t, E.trim, x, 20.16, 0.02, 0.14);
    // first floor: pilaster strips beside the window; mezzanine: consoles with masks under the ledge
    for (const s of [-1, 1]) for (const e of [0.8, 1.36]) pier(t, E.trim, x + s * e, 0.24, 8.16, 10.7, 0.1);
    for (const p of [...pil.slice(0, 2), ...pil.slice(2)]) { t.box(E.trim, p - 0.26, p + 0.26, 6.7, 6.8, 0, 0.26); t.prism(E.trim, [[p - 0.13, 5.72], [p + 0.13, 5.72], [p + 0.2, 6.7], [p - 0.2, 6.7]], 0, 0.18); t.detail(0.08, () => { mask(t, E.trim, p, 6.42, 0.18, 0.4, true); for (const s of [-1, 1] as const) curl(t, p + s * 0.22, 6.52, 0.1, 0.13, s, 0.1, 1.3, E.trim); }); }
    quoin(t, E.wall, a, 8.2, 10.9, 1, { w: 0.8, h: 0.36, d: 0.08 }); quoin(t, E.wall, b, 8.2, 10.9, -1, { w: 0.8, h: 0.36, d: 0.08 });
  });
  const smooth: Band = { h: 0.36, d: 0.03, gap: 0.03, m: E.wall, dark: E.shade, len: 9 }; courses(q, smooth, a, b, 21.95, 24.9, O8, [{ x, w: 3.6, lo: 21.9, hi: 24.9 }]);
};
const tower8 = (q: Part, a: number, b: number, z1: number, deepness: number): void => {
  const y0 = 27.32, y1 = 32.2, i = 1.5, z0 = z1 - deepness, ring = (e: number, y: number): Array<[number, number, number]> => [[a + e, y, z1 - e], [b - e, y, z1 - e], [b - e, y, z0 + e], [a + e, y, z0 + e]];
  const skirt = (m: Mat, u: Array<[number, number, number]>, v: Array<[number, number, number]>): void => { for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; q.quad(m, u[k], u[j], v[j], v[k]); } };
  skirt(E.wall, ring(0, 26.2), ring(0, y0)); skirt(E.zinc, ring(-0.1, y0), ring(0.12, y0 + 0.14)); skirt(E.slate, ring(0.1, y0 + 0.1), ring(i, y1)); for (let k = 0; k < 4; k++) q.limb(E.zinc, ring(0.1, y0 + 0.1)[k], ring(i, y1)[k], 0.13, 0.12, 5);
  skirt(E.zinc, ring(i, y1), ring(i - 0.34, y1 + 0.16)); skirt(E.zinc, ring(i - 0.34, y1 + 0.16), ring(i - 0.34, y1 + 0.32)); const t = ring(i - 0.34, y1 + 0.32); for (let k = 0; k < 4; k++) q.tri(E.zinc, t[k], t[(k + 1) % 4], [(a + b) / 2, 33.0, (z0 + z1) / 2]);
};
const dormer8 = (q: Part, x: number, z: number): void => stamp(q, 'barten e dormer', x, 0, z, (t) => {
  t.wall(E.trim, -0.82, 0.82, 26.2, 29.6, [{ x: 0, w: 0.82, lo: 26.75, hi: 28.95 }], 0, 0.2); t.pane({ x: 0, w: 0.82, lo: 26.75, hi: 28.95 }, -0.18, 'sash#dcdad2', 2, 3, 0.05); for (const s of [-1, 1]) { pier(t, E.trim, s * 0.66, 0.26, 27.1, 29.25, 0.1); t.quad(E.trim, s > 0 ? [0.82, 26.2, 0] : [-0.82, 26.2, -1.8], s > 0 ? [0.82, 26.2, -1.8] : [-0.82, 26.2, 0], s > 0 ? [0.82, 29.6, -1.8] : [-0.82, 29.6, 0], s > 0 ? [0.82, 29.6, 0] : [-0.82, 29.6, -1.8]); t.detail(0.12, () => { curl(t, s * 1.04, 27.6, -0.1, 0.2, s as 1 | -1, 0.16, 1.3, E.trim); curl(t, s * 0.98, 28.55, -0.1, 0.13, s as 1 | -1, 0.16, 1.2, E.trim); }); }
  t.run([[-0.82, -0.2], [-0.82, 0], [0.82, 0], [0.82, -0.2]], [[0.1, 29.25], [0.12, 29.36], [0.26, 29.5], [0.28, 29.6], [0, 29.64]], E.trim); t.prism(E.trim, [[-1.0, 29.62], [1.0, 29.62], [0, 30.42]], 0, 0.1); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[s * 1.16, 29.58], [s * 1.16, 29.74], [0, 30.68], [0, 30.5]]; t.prism(E.zinc, s > 0 ? o : o.reverse(), -1.9, 0.32); }
});
const members8: FrontMember[] = [
  { is: 'belt', line: 1, y: [3.86, 4.12], d: 0.16 }, { is: 'belt', y: [6.82, 7.28], d: 0.36 }, { is: 'belt', y: [7.98, 8.16], d: 0.12 }, { is: 'belt', y: [11.1, 11.34], d: 0.14, teeth: true }, { is: 'belt', y: [11.4, 11.74], d: 0.36 }, { is: 'belt', y: [21.44, 21.62], d: 0.1, teeth: true }, { is: 'belt', y: [21.66, 21.92], d: 0.3 }, { is: 'belt', y: [24.96, 25.08], d: 0.08 }, { is: 'cornice', y: [25.76, 26.2], d: 0.95, under: 'none' },
];
const storeys8: Storey[] = [
  { y: [3.86, 7.98], w: 1.36, lo: 4.22, hi: 6.24, wall: E.low, dress: { h: 0.68, lo: 4.22, hi: 6.24, f: [0, 0] }, band: { ...rug, y: [4.14, 6.8] } }, { y: [7.98, 11.34], w: 1.34, lo: 8.18, hi: 10.52, dress: e1, band: rug1 }, { y: [11.34, 16.9], w: 1.24, lo: 12.72, hi: 15.24, dress: e2 }, { y: [16.9, 21.6], w: 1.22, lo: 17.38, hi: 19.84, dress: e3 }, { y: [21.6, 26.2], w: 1.16, lo: 21.94, hi: 24.1, dress: e4 },
];
/** one front of no. 8: `main` axes beside the pavilion with its window at `px` */
const eight = (L: number, edges: number[], span: [number, number], px: number, pil: number[], main: number[], right: boolean, gate: number | null, doors: number[], plates: (q: Part) => void): Side => {
  const xs = [...main, px].sort((a, b) => a - b), k = xs.indexOf(px), g = gate === null ? -1 : xs.indexOf(gate), [a, b] = span, [c, d] = right ? [0, a] : [b, L], ends: [number, number] = right ? [0, O8] : [O8, 0];
  const holes = (u: number, v: number): Hole[] => xs.filter((x) => x > u && x < v).map((x) => (x === gate ? { x, w: 2.3, lo: -1.6, hi: 5.3, arch: true, as: 'none', open: true, ring: 0.62 } : { x, w: 1.36, lo: -1.6, hi: 2.72, arch: true, as: 'none', open: true, ring: 0.36 }));
  const gx = gate ?? -99, low = (u: number, v: number, z: number) => gate !== null && gate > u && gate < v ? [{ ...stone8, a: u, b: gate - 1.9, z, holes: holes(u, gate - 1.9) }, { ...stone8, top: 6.82, a: gate - 1.9, b: gate + 1.9, z, holes: holes(gate - 1.9, gate + 1.9) }, { ...stone8, a: gate + 1.9, b: v, z, holes: holes(gate + 1.9, v) }] : [{ ...stone8, a: u, b: v, z, holes: holes(u, v) }];
  const side: Side = {
    edges, L, xs, out: [[a, b, O8]], turn: ends, band: [{ ...rug, y: [1.92, 3.84] }],
    rows: { 1: { own: { [k]: { win: null, dress: null }, ...(g >= 0 ? { [g]: { win: { w: 2.3, lo: 3.86, hi: 5.3, arch: true, frame: 0, sash: [1, 0] } as never, dress: null } } : {}) }, blind: [] }, 3: { own: { [k]: { win: { w: 0.96, lo: 12.78, hi: 15.4, arch: true } as never, dress: null } } }, 4: { own: { [k]: { dress: plain3 } } } },
    base: right ? [...low(c, d, 0), ...low(a, b, O8)] : [...low(a, b, O8), ...low(c, d, 0)],
    more: (q) => {
      // pairs of narrow windows in the mezzanine of the pavilion
      for (const s of [-1, 1]) at(q, O8, (t) => { const x = px + s * 0.76; t.box('#2b3032', x - 0.36, x + 0.36, 4.22, 6.24, 0.076, 0.079); t.pane({ x, w: 0.7, lo: 4.22, hi: 6.24 }, 0.082, E.sash, 1, 0, 0.06); t.box(E.sash, x - 0.35, x + 0.35, 5.42, 5.5, 0.08, 0.13); field(t, E.trim, x - 0.42, x + 0.42, 4.16, 6.3, 0.05, 0.07, 0.1); });
      const all = [...main.filter((x) => x !== gate), px], w = 1.36, sorted = [...all, ...(gate === null ? [] : [gate])].sort((u, v) => u - v);
      for (const [u, v, z] of [[c, d, 0], [a - ends[0], b + ends[1], O8]]) { const cut = sorted.filter((x) => x > u && x < v).flatMap((x) => (x === gate ? [x - 1.75, x + 1.75] : [x - w / 2, x + w / 2])), e = [u, ...cut, v]; for (let i = 0; i < e.length; i += 2) { if (e[i + 1] - e[i] < 0.05) continue; q.box(E.foot, e[i], e[i + 1], -1.6, 0.42, z, z + 0.12, true); courses(q, { ...rug, len: 9 }, e[i], e[i + 1], 0.44, 1.88, z, []); } }
      for (const x of all) deepArch(q, x, depth(side, x), doors.includes(x), [Math.floor(x / 7) * 7, Math.floor(x / 7) * 7 + 7]);
      { const gaps = (u: number, v: number, z: number): void => { const cut = [...main.filter((x) => x > u && x < v).flatMap((x) => (x === gate ? [x - 1.95, x + 1.95] : [x - 0.8, x + 0.8])), ...(px > u && px < v ? [px - 1.25, px + 1.25] : [])], e = [u, ...cut, v]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > 0.5) for (let k = 0; k < 4; k++) stamp(q, `barten e bar ${(e[i + 1] - e[i]).toFixed(2)}`, (e[i] + e[i + 1]) / 2, 4.55 + k * 0.72, z + 0.07, (t) => { const h = (e[i + 1] - e[i]) / 2 - 0.1; t.run([[-h, 0], [h, 0]], [[0, 0], [0.05, 0.03], [0.055, 0.24], [0, 0.27]], E.low); }); }; gaps(c, d, 0); gaps(a, b, O8); }
      if (gate !== null) { passageDoor(q, { x: gx, w: 2.3, hi: 5.3, z: 0, back: -0.18, wall: E.low, wood: 'sash#33261f', lo: 0.08 }); ledge(q, side, E.trim, gx, 1.8, 3.86, 4.12, 0.16); at(q, 0.07, (t) => { t.arc(E.trim, gx, 4.15, 1.16, 1.42, -0.1, 0.04, 0, Math.PI, 20); facetRing(t, E.trim, gx, 4.15, 1.42, 2.02, 15, 0.09); }); at(q, 0, (t) => { for (const s of [-1, 1]) { t.box(E.trim, gx + s * 1.5 - 0.32, gx + s * 1.5 + 0.32, 0.42, 3.86, 0, 0.09); t.box(E.trim, gx + s * 1.5 - 0.38, gx + s * 1.5 + 0.38, 3.86, 4.14, 0, 0.18); } t.prism(E.trim, [[gx - 0.24, 5.28], [gx + 0.24, 5.28], [gx + 0.38, 6.56], [gx - 0.38, 6.56]], 0, 0.3); }); bluePlate(q, gx + 2.05, 2.6, 0.12, 'Bartensteing.', '8', 0.36); }
      shelf(q, E.trim, main, 1.02, 17.32, { d: 0.26, h: 0.16, con: 0.2 }); q.detail(0.09, () => { for (const x of main) carve(q, E.trim, x, 17.0, 0.5, 0.2, 0.03, false); });
      for (const x of main) stamp(q, 'barten e key', x, 0, 0, (t) => { t.prism(E.trim, [[-0.14, 10.5], [0.14, 10.5], [0.22, 11.08], [-0.22, 11.08]], 0, 0.2); t.box(E.trim, -0.72, 0.72, 10.6, 10.74, 0, 0.1); for (const s of [-1, 1]) t.box(E.trim, s * 0.92 - 0.2, s * 0.92 + 0.2, 11.74, 12.6, 0, 0.14); });
      const steps = main.slice(1).map((x, i) => (x + main[i]) / 2).filter((x) => x > 0); for (const x of [...steps, right ? 0.32 : L - 0.32]) bunch(q, x, 0); for (const s of [-1, 1]) bunch(q, px + s * 1.95, O8);
      const n = Math.round((L + ends[0] + ends[1]) / 0.98), cx = Array.from({ length: n }, (_, i) => -ends[0] + ((i + 0.5) * (L + ends[0] + ends[1])) / n), z = (x: number): number => depth(side, Math.max(0.001, Math.min(L - 0.001, x))); consoles(q, E.trim, cx, { y: [24.92, 25.74], d: 0.74, w: 0.24, z, bare: true }); for (const x of cx) stamp(q, 'barten e knob', x, 25.0, z(x) + 0.2, (t) => t.detail(0.12, () => t.ball(E.trim, [0, 0, 0], [0.1, 0.11, 0.1], 7)));
      corner8(q, a, b, px, pil, ends);
      // attic with half-round openings over the eaves
      { const [u, v] = right ? [c, d] : [c, d], hs = main.map((x) => ({ x, w: 1.1, lo: 26.95, hi: 27.5, arch: true })); q.wall(E.wall, u, v, 26.1, 27.8, hs, 0.12, 0.32); for (const o of hs) { q.flat('#3d4042', o.x - 0.6, o.x + 0.6, 26.9, 27.6, -0.18); q.arc(E.trim, o.x, 26.95, 0.55, 0.66, 0.12, 0.16, 0, Math.PI, 12); } q.box(E.zinc, u, v, 27.8, 27.92, -0.3, 0.22, true); q.quad(E.wall, [v, 26.1, -0.2], [u, 26.1, -0.2], [u, 27.8, -0.2], [v, 27.8, -0.2]); }
      dormer8(q, px, O8 - 0.02); plates(q);
    },
  };
  return side;
};
const L8W = 33.18, L8S = 26.06, W8 = Array.from({ length: 9 }, (_, i) => +(1.45 + 2.74 * i).toFixed(2)), S8 = Array.from({ length: 8 }, (_, i) => +(7.7 + 2.46 * i).toFixed(2));
const west8 = eight(L8W, [0], [25.0, L8W], 29.08, [25.86, 27.6, 30.5, 32.3], W8, true, W8[4], [W8[6]], (q) => { tower8(q, 27.0, L8W + O8 - 0.06, O8 - 0.06, 5.1); bluePlate(q, L8W - 0.9, 2.55, O8 + 0.1, 'Bartensteingasse', '', 0.96); });
const south8 = eight(L8S, [1], [0, 6.4], 3.05, [0.6, 1.72, 4.4, 5.6], S8, false, null, [S8[0], S8[3], S8[5]], (q) => bluePlate(q, 0.8, 2.55, O8 + 0.1, 'Doblhoffgasse', '', 0.86));
export const b8 = house(S, 'N8', { id: 'context-1075', photos: ['commons:Bartensteingasse 08.JPG', 'commons:Bartensteingasse 09.JPG'], top: 26.2, wall: E.wall, trim: E.trim, rough: E.low, sash: E.sash, foot: E.foot, sides: [west8, south8], members: members8, storeys: storeys8 });

// ---------------------------------------------------------------- no. 9
const N = { wall: '#cbc9c4', trim: '#cfcdc8', low: '#c6c3bc', shade: '#8f8c86', foot: '#b9b6af', sash: 'sash#e2dfd6', iron: 'iron#2a2a28' } as const;
const O9 = 0.26;
const n1: Dress = { h: 0.52, lo: 3.76, hi: 5.72, f: [0, 0] }, n2: Dress = { h: 0.52, lo: 7.76, hi: 9.88, f: [0, 0] };
const n3: Dress = { h: 0.55, lo: 12.5, hi: 14.78, f: [0, 0] };
const n4: Dress = { h: 0.52, lo: 17.38, hi: 19.24, f: [0.26, 0.08], top: 20.2, out: 0.32, eave: 1.1, ap: { y: 16.66, as: 'bal', d: 0.18 } };
const n5: Dress = { h: 0.48, lo: 21.22, hi: 22.84, f: [0.3, 0.07], top: 23.72, out: 0.24, eave: 1.0 };
const rug9: Band = { h: 0.47, d: 0.055, gap: 0.045, m: N.low, dark: N.shade, len: 9 };
/** wedges over a square window, from the lintel up */
const lintel = (q: Part, x: number, half: number, y: number, h: number, z: number): void => stamp(q, `barten n lintel ${half}${y}${h}`, x, 0, z, (t) => { t.prism(N.trim, [[-0.17, y], [0.17, y], [0.24, y + h], [-0.24, y + h]], 0, 0.1); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[s * 0.2, y], [s * half, y], [s * (half + 0.34), y + h - 0.02], [s * 0.28, y + h - 0.02]]; t.prism(N.trim, s > 0 ? o : o.reverse(), 0, 0.07); } });
const balcony9 = (q: Part, x: number, half: number, z: number, y = 7.62): void => { stoneBalcony(q, N.trim, x - half, x + half, y - 0.74, 0.42, [], { posts: [], h: 0.76, shade: N.shade, z }); for (const s of [-1, 1]) at(q, z, (t) => { t.box(N.trim, x + s * (half - 0.3) - 0.17, x + s * (half - 0.3) + 0.17, y - 1.34, y - 1.06, 0, 0.36); t.box(N.trim, x + s * (half - 0.3) - 0.13, x + s * (half - 0.3) + 0.13, y - 1.6, y - 1.34, 0, 0.24); }); };
/** smooth half column with a small capital */
const half9 = (q: Part, x: number, z: number, r: number, y0: number, y1: number): void => stamp(q, `barten n col ${r}${y0}${y1}`, x, 0, z, (t) => { t.box(N.trim, -r * 1.45, r * 1.45, y0, y0 + 0.08, -r, r * 1.45, true); t.lathe(N.trim, [[r * 1.4, y0 + 0.08], [r * 1.42, y0 + 0.14], [r * 1.12, y0 + 0.2], [r * 1.2, y0 + 0.26], [r, y0 + 0.32], [r * 0.86, y1 - 0.04], [r * 1.0, y1]], 0, 0, 14); });
/** arched window between half columns with its own piece of entablature */
const serliana = (q: Part, x: number, z: number): void => stamp(q, 'barten n arch', x, 0, z, (t) => {
  archFrame(t, N.trim, 0, 0.55, 12.42, 14.78, { w: 0.2, d: 0.1 }); for (const s of [-1, 1]) { t.box(N.trim, s * 1.02 - 0.24, s * 1.02 + 0.24, 11.42, 12.34, 0, 0.3); half9(t, s * 1.02, 0.05, 0.17, 12.34, 15.12); t.box(N.trim, s * 0.68 - 0.13, s * 0.68 + 0.13, 12.34, 14.12, 0, 0.08); t.box(N.trim, s * 0.68 - 0.16, s * 0.68 + 0.16, 14.12, 14.3, 0, 0.13); leafCap(t, N.trim, s * 1.02, 15.52, 0.36, 0.26); }
  parapet(t, N.trim, -0.76, 0.76, 11.5, 12.24, 0.24, 0.2); t.box(N.trim, -1.3, 1.3, 12.24, 12.36, 0, 0.34); t.run([[-1.24, 0], [-1.24, 0.26], [1.24, 0.26], [1.24, 0]], [[0, 15.52], [0, 15.68], [0.03, 15.7], [0.03, 15.94], [0.1, 16.02], [0.22, 16.16], [0.34, 16.4], [0.36, 16.56], [0, 16.62]], N.trim); t.detail(0.07, () => { t.dentils(N.trim, -1.24, 1.24, 15.98, 16.1, 0.26, 0.38, 0.13); carve(t, N.trim, 0, 15.1, 0.16, 0.3, 0.1, false); });
  for (const s of [-1, 1]) t.box(N.trim, s * 1.0 - 0.18, s * 1.0 + 0.18, 10.6, 10.98, 0, 0.26);
});
/** crest over the hood of the fourth storey */
const top4 = (q: Part, x: number, z: number): void => stamp(q, 'barten n crest', x, 0, z, (t) => t.detail(0.09, () => { mask(t, N.trim, 0, 20.5, 0.2, 0.42); for (const s of [-1, 1]) t.prism(N.trim, s > 0 ? [[0.12, 20.24], [0.72, 20.24], [0.4, 20.36], [0.12, 20.56]] : [[-0.12, 20.56], [-0.4, 20.36], [-0.72, 20.24], [-0.12, 20.24]], 0, 0.24); }));
/** three windows side by side in one frame, for the pavilions */
const triple = (q: Part, x: number, z: number, lo: number, hi: number, o: { frame: boolean; w?: number }): void => at(q, z + (o.frame ? 0 : 0.062), (t) => { const w = o.w ?? 0.56; for (const s of [-1, 1]) { const c = x + s * 1.42; t.box('#2f3537', c - w / 2, c + w / 2, lo, hi, 0.012, 0.016); t.pane({ x: c, w, lo, hi }, 0.02, N.sash, 1, 0, 0.055); t.box(N.sash, c - w / 2, c + w / 2, lo + (hi - lo) * 0.62, lo + (hi - lo) * 0.62 + 0.06, 0.02, 0.07); if (o.frame) { pier(t, N.trim, x + s * 0.83, 0.34, lo, hi + 0.18, 0.1); pier(t, N.trim, x + s * 1.86, 0.26, lo, hi + 0.18, 0.1); } } });
const pavilion9 = (q: Part, x: number, z: number, boxed: boolean): void => {
  triple(q, x, z, 3.76, 5.72, { frame: false }); for (const s of [-1, 1]) at(q, z, (t) => { field(t, N.trim, x + s * 1.42 - 0.34, x + s * 1.42 + 0.34, 3.7, 5.8, 0, 0.08, 0.06); });
  lintel(q, x, 0.56, 5.74, 0.66, z); triple(q, x, z, 21.22, 22.84, { frame: true, w: 0.44 }); at(q, z, (t) => { t.run([[x - 2.2, 0], [x + 2.2, 0]], [[0.04, 23.24], [0.1, 23.36], [0.28, 23.56], [0.32, 23.7], [0, 23.76]], N.trim); t.box(N.trim, x - 2.1, x + 2.1, 21.0, 21.2, 0, 0.14); });
  triple(q, x, z, 17.38, 19.24, { frame: true }); at(q, z, (t) => { t.run([[x - 2.3, 0], [x - 0.95, 0], [x - 0.95, 0.12], [x + 0.95, 0.12], [x + 0.95, 0], [x + 2.3, 0]], [[0.08, 19.44], [0.1, 19.72], [0.16, 19.76], [0.32, 20.06], [0.34, 20.2], [0, 20.26]], N.trim); }); top4(q, x, z + 0.12);
  if (boxed) return;
  triple(q, x, z, 7.76, 9.88, { frame: false }); balcony9(q, x, 1.28, z); lintel(q, x, 0.56, 9.9, 0.98, z);
  at(q, z, (t) => {
    for (const s of [-1, 1]) { field(t, N.trim, x + s * 1.42 - 0.34, x + s * 1.42 + 0.34, 7.7, 9.96, 0, 0.08, 0.06); t.box(N.trim, x + s * 0.84 - 0.22, x + s * 0.84 + 0.22, 10.7, 10.98, 0, 0.3); mask(t, N.trim, x + s * 0.84, 10.44, 0.12, 0.44, true); }
    // Palladian window: arch between columns, square windows with a round field beside it, gable over the middle
    archFrame(t, N.trim, x, 0.62, 12.42, 14.9, { w: 0.2, d: 0.1, key: 'scroll' });
    for (const s of [-1, 1]) { const c = x + s * 1.44; t.box('#2f3537', c - 0.28, c + 0.28, 12.44, 14.0, 0.012, 0.016); t.pane({ x: c, w: 0.56, lo: 12.44, hi: 14.0 }, 0.02, N.sash, 1, 0, 0.06); field(t, N.trim, c - 0.36, c + 0.36, 12.36, 14.1, 0, 0.08, 0.08); t.arc(N.trim, c, 14.8, 0.26, 0.36, 0, 0.08, 0, Math.PI * 2, 14); t.box(N.trim, c - 0.38, c + 0.38, 14.1, 14.26, 0, 0.12); for (const e of [1.0, 1.98]) { const u = x + s * e; half9(t, u, 0.12, 0.17, 12.34, 15.12); leafCap(t, N.trim, u, 15.52, 0.36, 0.28); t.box(N.trim, u - 0.24, u + 0.24, 11.42, 12.34, 0, 0.32); t.box(N.trim, u - 0.18, u + 0.18, 10.6, 10.98, 0, 0.24); } parapet(t, N.trim, c - 0.28, c + 0.28, 11.5, 12.24, 0.24, 0.2); }
    parapet(t, N.trim, x - 0.78, x + 0.78, 11.5, 12.24, 0.24, 0.2); t.box(N.trim, x - 2.26, x + 2.26, 12.24, 12.36, 0, 0.36); t.run([[x - 2.24, 0], [x - 2.24, 0.28], [x - 1.24, 0.28], [x - 1.24, 0.4], [x + 1.24, 0.4], [x + 1.24, 0.28], [x + 2.24, 0.28], [x + 2.24, 0]], [[0, 15.52], [0, 15.68], [0.03, 15.7], [0.03, 15.94], [0.1, 16.02], [0.22, 16.14], [0.32, 16.32], [0.34, 16.44], [0, 16.5]], N.trim); t.prism(N.trim, [[x - 1.3, 16.46], [x + 1.3, 16.46], [x, 17.02]], 0, 0.46); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[x + s * 1.62, 16.46], [x + s * 1.62, 16.58], [x, 17.24], [x, 17.06]]; t.prism(N.trim, s > 0 ? o : o.reverse(), 0, 0.7); }
    for (const s of [-1, 1]) parapet(t, N.trim, x + s * 1.44 - 0.5, x + s * 1.44 + 0.5, 16.66, 17.3, 0.2, 0.2); t.box(N.trim, x - 2.2, x + 2.2, 17.28, 17.38, 0, 0.26);
  });
};
const members9: FrontMember[] = [
  { is: 'belt', line: 1, y: [2.52, 2.82], d: 0.16 }, { is: 'belt', line: 1, y: [3.46, 3.68], d: 0.12 }, { is: 'belt', y: [10.98, 11.14], d: 0.12 }, { is: 'belt', y: [11.14, 11.42], d: 0.3 }, { is: 'belt', y: [23.98, 24.12], d: 0.08 }, { is: 'belt', y: [24.3, 24.42], d: 0.1 }, { is: 'belt', y: [24.6, 24.86], d: 0.2, teeth: true }, { is: 'cornice', y: [25.5, 26.2], d: 0.94, under: 'none' },
];
const W2 = { w: 1.04 };
const storeys9: Storey[] = [
  { y: [2.52, 6.6], ...W2, lo: 3.76, hi: 5.72, dress: n1, wall: N.low, band: { ...rug9, y: [3.7, 6.6], free: 0.02 } }, { y: [6.6, 11.14], ...W2, lo: 7.76, hi: 9.88, dress: n2, wall: N.low, band: { ...rug9, y: [6.6, 10.9], free: 0.02 } }, { y: [11.14, 16.6], w: 1.1, lo: 12.5, hi: 14.78, arch: true, dress: n3 }, { y: [16.6, 20.8], ...W2, lo: 17.38, hi: 19.24, dress: n4 }, { y: [20.8, 26.2], w: 0.96, lo: 21.22, hi: 22.84, dress: n5 },
];
/** what both fronts of no. 9 share */
const nine = (q: Part, side: Side, main: number[], pav: number[], ends: [number, number]): void => {
  const z = (x: number): number => depth(side, Math.max(0.001, Math.min(side.L - 0.001, x)));
  for (const x of main) { serliana(q, x, 0); top4(q, x, 0); lintel(q, x, 0.54, 9.9, 0.74, 0); }
  const a = -ends[0], L = side.L + ends[1], n = Math.round((L - a) / 0.76); consoles(q, N.trim, Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (L - a)) / n), { y: [24.9, 25.48], d: 0.72, w: 0.28, z, bare: true });
  void pav;
};
/** closed attic over a pavilion, with a sunk field */
const attic9 = (q: Part, a: number, b: number, y: number): void => { q.box(N.wall, a, b, 26.15, y - 0.14, O9 - 0.3, O9 + 0.2, true); field(q, N.trim, a + 0.5, b - 0.5, 26.6, y - 0.42, O9 + 0.2, 0.05, 0.08); q.box(N.trim, a - 0.08, b + 0.08, y - 0.14, y, O9 - 0.38, O9 + 0.28, true); };
const X9 = run(7.7, 25.9, 7), P9 = [3.45, 30.16], L9 = 33.61, DOOR9 = X9[3];
const low9 = (x: number, w = 0.98): Hole => ({ x, w, lo: 0.74, hi: 2.04, as: 'sash', m: N.sash, cols: 2, rows: 1, ring: 0.1, bars: x > 18 });
const g9 = { top: 2.52, wall: N.wall, trim: N.trim, course: 0, foot: [0.5, 0.06, N.foot] as [number, number, string] };
const xs9 = [P9[0], ...X9, P9[1]];
const east9: Side = {
  edges: [8], L: L9, xs: xs9, out: [[0, 6.95, O9], [26.65, L9, O9]], turn: [0, O9],
  rows: { 1: { own: { 4: { win: { w: 2.1, lo: 2.52, hi: 5.0, arch: true, frame: 0, sash: [1, 0] } as never, dress: null } } }, 3: { own: { 0: { win: { w: 1.24, lo: 12.5, hi: 14.9 } }, 8: { win: { w: 1.24, lo: 12.5, hi: 14.9 } } } }, 4: { own: { 0: { dress: null }, 8: { dress: null } } }, 5: { own: { 0: { dress: null }, 8: { dress: null } } } },
  base: [
    { ...g9, a: 0, b: 6.95, z: O9, holes: [low9(P9[0], 1.04), low9(P9[0] - 1.42, 0.5), low9(P9[0] + 1.42, 0.5)] }, { ...g9, a: 6.95, b: DOOR9 - 1.95, holes: X9.slice(0, 3).map((x) => low9(x)) },
    { ...g9, a: DOOR9 - 1.95, b: DOOR9 + 1.95, holes: [{ x: DOOR9, w: 2.1, lo: -1.6, hi: 2.52, as: 'none', open: true, ring: 0 }] }, { ...g9, a: DOOR9 + 1.95, b: 26.65, holes: X9.slice(4).map((x) => low9(x)) }, { ...g9, a: 26.65, b: L9, z: O9, holes: [low9(P9[1], 1.04), low9(P9[1] - 1.42, 0.5), low9(P9[1] + 1.42, 0.5)] },
  ],
  more: (q) => {
    for (const x of P9) pavilion9(q, x, O9, false); X9.forEach((x, i) => { balcony9(q, x, 1.22, 0); if (i !== 3) lintel(q, x, 0.54, 5.74, 0.46, 0); }); nine(q, east9, X9, P9, [0, O9]);
    ledge(q, east9, N.trim, DOOR9, 1.9, 2.52, 2.82, 0.16); ledge(q, east9, N.trim, DOOR9, 1.9, 3.46, 3.68, 0.12);
    // gate: round arch through the ledges with a mask on its keystone
    const w = 2.1, hi = 5.0, r = w / 2, y = hi - r; at(q, 0.07, (t) => { t.wall(N.low, DOOR9 - 1.95, DOOR9 + 1.95, 2.3, 5.9, [{ x: DOOR9, w, lo: 2.3, hi, arch: true }], 0, 0.1); for (const s of [-1, 1]) t.box(N.trim, DOOR9 + s * (r + 0.42) - 0.42, DOOR9 + s * (r + 0.42) + 0.42, -1.2, y, -0.3, 0.05); t.arc(N.trim, DOOR9, y, r, r + 0.24, 0, 0.16, 0, Math.PI, 20); t.arc(N.trim, DOOR9, y, r + 0.24, r + 0.5, 0, 0.1, 0, Math.PI, 20); for (const s of [-1, 1]) { t.box(N.trim, DOOR9 + s * (r + 0.3) - 0.34, DOOR9 + s * (r + 0.3) + 0.34, y - 0.2, y, 0, 0.2); } t.prism(N.trim, [[DOOR9 - 0.2, hi], [DOOR9 + 0.2, hi], [DOOR9 + 0.28, hi + 0.9], [DOOR9 - 0.28, hi + 0.9]], 0, 0.24); mask(t, N.trim, DOOR9, hi + 0.42, 0.24, 0.6, true); });
    passageDoor(q, { x: DOOR9, w, hi, z: 0.05, back: -0.22, wall: N.low, wood: 'sash#35251d', lo: 0.05 }); bluePlate(q, DOOR9 + 1.45, 2.2, 0.14, 'Bartensteing.', '9', 0.36);
    // long balcony before the three windows in the middle, on six scrolled consoles
    const [a, b] = [X9[2] - 1.35, X9[4] + 1.35]; stoneBalcony(q, N.trim, a, b, 11.42, 1.3, [], { posts: [X9[2] + 0.95, X9[3] - 0.95, X9[3] + 0.95, X9[4] - 0.95], h: 0.94, shade: N.shade }); for (const x of [X9[2] - 1.0, X9[2] + 1.0, X9[3] - 1.0, X9[3] + 1.0, X9[4] - 1.0, X9[4] + 1.0]) { consoles(q, N.trim, [x], { y: [9.2, 10.94], d: 1.02, w: 0.32 }); q.box(N.trim, x - 0.22, x + 0.22, 10.86, 11.1, 0, 1.12, true); }
    bluePlate(q, L9 - 0.6, 2.95, O9 + 0.03, 'Bartensteingasse', '', 0.96); attic9(q, 26.65, L9 + O9 + 0.2, 27.95);
  },
};
// Stadiongasse: pavilion with a stone bay of two storeys at the corner, seven bays, balustrade over the eaves
const L9N = 26.4, PN = 3.75, XN = run(9.05, 25.05, 7), xsN = [PN, ...XN], SHOP9 = (x: number, w: number): Hole => ({ x, w, lo: -1.6, hi: 2.2, as: 'none', open: true, ring: 0.1 });
const north9: Side = {
  edges: [9, 10, 11], L: L9N, xs: xsN, out: [[0, 7.5, O9]], turn: [O9, 0],
  rows: { 2: { own: { 0: { win: null, dress: null } } }, 3: { own: { 0: { win: null, dress: null } } }, 4: { own: { 0: { dress: null } } }, 5: { own: { 0: { dress: null } } } },
  base: [{ ...g9, a: 0, b: 7.5, z: O9, holes: [low9(PN, 1.04)] }, { ...g9, a: 7.5, b: L9N, holes: XN.map((x) => SHOP9(x, 1.5)) }],
  more: (q) => {
    pavilion9(q, PN, O9, true); for (const x of XN) { balcony9(q, x, 1.16, 0); lintel(q, x, 0.54, 5.74, 0.46, 0); } nine(q, north9, XN, [PN], [O9, 0]);
    XN.forEach((x, i) => at(q, 0, (t) => { const door = i % 3 === 0, y = -0.25 + 0.0245 * x; t.shop('home', x - 0.75, x + 0.75, door ? y + 0.04 : 0.72, 2.2, -0.26, { frame: '#2c2a28', door, unit: i < 4 ? [7.6, 18.4] : [18.4, L9N], floor: y }); t.box(N.foot, x - 0.75, x + 0.75, -1.6, door ? y + 0.03 : 0.72, -0.3, door ? 0 : -0.06); }));
    const h = 2.35, d = O9 + 0.95, pts: Array<[number, number]> = [[PN - h, O9], [PN - h, d], [PN + h, d], [PN + h, O9]];
    bay(q, { pts, m: N.trim, trim: N.trim, shade: N.shade, sash: N.sash, foot: 6.62, top: 16.5, floors: [{ lo: 7.76, hi: 9.88, w: [0.5, 0, 0.5] }, { lo: 12.5, hi: 14.0, w: [0.5, 0, 0.5] }], bands: [[6.62, 6.96, 0.2], [7.56, 7.72, 0.08], [10.98, 11.14, 0.1], [11.14, 11.42, 0.24], [12.24, 12.36, 0.1], [15.94, 16.5, 0.34, true]] });
    at(q, d, (t) => {
      for (const [lo, hi, arch] of [[7.76, 9.88, 0], [12.5, 14.9, 1]] as const) { t.box('#2f3537', -0.56, 0.56, lo, hi - (arch ? 0.56 : 0), 0.004, 0.008); t.pane({ x: 0, w: 1.12, lo, hi, arch: !!arch }, 0.012, N.sash, 2, 0, 0.06); if (!arch) t.box(N.sash, -0.56, 0.56, lo + 1.35, lo + 1.42, 0.012, 0.07); else archFrame(t, N.trim, 0, 0.56, 12.4, 14.9, { w: 0.2, d: 0.12, key: 'scroll' }); for (const s of [-1, 1]) { const c = s * 1.5; t.box('#2f3537', c - 0.27, c + 0.27, lo, arch ? 14.0 : hi, 0.004, 0.008); t.pane({ x: c, w: 0.54, lo, hi: arch ? 14.0 : hi }, 0.012, N.sash, 1, 0, 0.055); if (arch) t.arc(N.trim, c, 14.8, 0.25, 0.35, 0, 0.08, 0, Math.PI * 2, 14); for (const e of [1.02, 2.08]) { half9(t, s * e, 0.1, 0.16, arch ? 12.36 : 7.72, arch ? 15.1 : 10.3); leafCap(t, N.trim, s * e, arch ? 15.5 : 10.7, 0.34, 0.26); } parapet(t, N.trim, c - 0.3, c + 0.3, arch ? 11.5 : 7.0, arch ? 12.24 : 7.58, 0.16, 0.2); } parapet(t, N.trim, -0.78, 0.78, arch ? 11.5 : 7.0, arch ? 12.24 : 7.58, 0.16, 0.2); }
      t.box(N.trim, -2.35, 2.35, 10.7, 10.98, 0, 0.22); t.box(N.trim, -2.35, 2.35, 15.5, 15.94, 0, 0.2); t.prism(N.trim, [[-1.3, 16.48], [1.3, 16.48], [0, 17.04]], -0.3, 0.16); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[s * 1.62, 16.48], [s * 1.62, 16.6], [0, 17.26], [0, 17.08]]; t.prism(N.trim, s > 0 ? o : o.reverse(), -0.3, 0.4); }
    }, PN);
    deck(q, N.trim, pts, 16.5, true); for (let i = 0; i < 3; i++) q.on(pts[i], pts[i + 1], (t, l) => { if (i !== 1) parapet(t, N.trim, 0.1, l - 0.1, 16.52, 17.2, 0, 0.22); else for (const [u, v] of [[0.1, 0.9], [l - 0.9, l - 0.1]]) parapet(t, N.trim, u, v, 16.52, 17.2, 0, 0.22); });
    consoles(q, N.trim, [PN - 2.0, PN - 0.95, PN + 0.95, PN + 2.0], { y: [5.7, 6.6], d: 0.84, w: 0.34, z: () => O9 });
    // over the eaves: plain attic on the pavilion, pierced one beside it
    attic9(q, -O9 - 0.2, 7.5, 27.95);
    { const m = 7, w = (L9N - 7.5) / m; for (let i = 0; i < m; i++) { const x = 7.5 + i * w; q.box(N.wall, x, x + 0.75, 26.15, 27.7, -0.42, 0.04, true); parapet(q, N.trim, x + 0.75, x + w, 26.55, 27.68, -0.02, 0.3); q.box(N.wall, x + 0.75, x + w, 26.15, 26.56, -0.36, 0); } q.box(N.trim, 7.5, L9N, 27.7, 27.84, -0.48, 0.12, true); }
    bluePlate(q, 0.7, 2.95, O9 + 0.03, 'Stadiongasse', '', 0.86);
  },
};
export const b9 = house(S, 'N9', { id: 'context-1077', up: -1.0, photos: ['commons:Bartensteingasse 11.JPG', 'commons:Bartensteingasse 10.JPG'], top: 26.2, wall: N.wall, trim: N.trim, rough: N.low, sash: N.sash, foot: N.foot, sides: [east9, north9], members: members9, storeys: storeys9 });
