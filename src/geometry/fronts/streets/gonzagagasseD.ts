import type { Pt2 } from '../../../types';
import { statue } from '../../heroes/eastKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, roofed, share } from './ringKit';
import { column, cornerBlocks, deep, onAxes, pier, round, spandrelWoman, window, type Dress } from './textilKit';

/** Gonzagagasse 15 (Eßlinggasse 12): yellow storeys over a grey ground floor, round corner, gate between paired columns under two women. Gonzagagasse 16 (Eßlinggasse 14-16): the grey house with white corner blocks. */
const S = 'gonzaga', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const at = (q: Part, z: number, draw: (t: Part) => void, x = 0): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

// ---------------------------------------------------------------- no. 15
const C = { wall: '#c7b48f', trim: '#bdb8ac', grey: '#b5b5b3', shade: '#98948a', sash: 'sash#bdb9b0', wood: 'sash#4a2c24', gate: 'sash#3f2419' } as const;
const L1 = 28.79, LF = 1.12, L2 = 27.71, MID = 14.4, X1 = [-12.5, -9.62, -6.75, -4.0, -1.29, 1.29, 4.0, 6.75, 9.62, 12.5].map((v) => MID + v), X2 = Array.from({ length: 10 }, (_, i) => 2.48 + i * 2.53);
const D2: Dress = { h: 0.6, lo: 11.08, hi: 13.65, f: [0.12, 0.05], pier: { w: 0.26, d: 0.15, cap: 'leaves', flutes: 3 }, top: 14.42, out: 0.24, ap: { y: 10.36, as: 'bal', d: 0.18 } };
const D3: Dress = { h: 0.58, lo: 15.82, hi: 18.22, f: [0.18, 0.08], con: 0.6, top: 18.98, out: 0.42, rise: 0.46, ap: { y: 15.12, as: 'panel', d: 0.18 } }, D3m: Dress = { ...D3, con: undefined, top: undefined, rise: undefined }, D4: Dress = { h: 0.58, lo: 20.42, hi: 22.55, f: [0.18, 0.07], top: 23.2, out: 0.22 };
const big = (x: number): Hole => ({ x, w: 1.5, lo: 0.98, hi: 4.35, as: 'none', open: true, ring: 0.12, out: 0.05 });
/** tall shop window of brown wood with small panes above */
const tall = (q: Part, x: number, door = false): void => { const lo = door ? 0.05 : 0.98; q.pane({ x, w: 1.5, lo: 3.05, hi: 4.35 }, -0.26, C.wood, 4, 3, 0.05, '#363b3c'); q.box(C.wood, x - 0.75, x + 0.75, 2.9, 3.08, -0.28, -0.14); q.pane({ x, w: 1.5, lo, hi: 2.92 }, -0.26, C.wood, door ? 1 : 2, 0, 0.07, '#30383a'); if (!door) q.box(C.grey, x - 0.82, x + 0.82, 0.86, 0.98, 0, 0.14); };
const lattice = (q: Part, x: number): void => { q.box('#1f2122', x - 0.58, x + 0.58, 0.12, 0.76, 0.125, 0.135); panel(q, C.trim, x - 0.62, x + 0.62, 0.08, 0.8, 0.12, 0.07, 0.04); q.detail(0.03, () => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) q.limb('metal#a9aaa8', [x - 0.58 + k * 0.29 + (s < 0 ? 0.29 : 0), 0.12, 0.15], [x - 0.58 + k * 0.29 + (s < 0 ? 0 : 0.29), 0.76, 0.15], 0.01, 0.01, 3); }); };
const G15 = { top: 5.72, wall: C.grey, trim: C.grey, rough: C.grey, course: 0, foot: [0.92, 0.12, C.grey] as [number, number, Mat] };
const upper = (q: Part, xs: readonly number[], pair: number): void => { xs.forEach((x, i) => { window(q, C.trim, x, D2); window(q, C.trim, x, i === pair || i === pair + 1 ? D3m : D3); window(q, C.trim, x, D4); }); if (pair >= 0) at(q, 0, (t) => { roofed(t, C.trim, 1.95, 18.4, 18.98, { out: 0.42, rise: 0.62, brackets: 0 }); for (const s of [-1.98, -0.55, 0.55, 1.98]) scroll(t, C.trim, s, 18.14, 18.74, 0, 0.3, 0.17); }, (xs[pair] + xs[pair + 1]) / 2); };
const rings = (q: Part, xs: readonly number[]): void => xs.forEach((x) => stamp(q, 'gz15 ring', x, 0, 0, (t) => { t.box(C.trim, -0.66, 0.66, 6.02, 6.5, 0, 0.05); t.arc(C.trim, 0, 6.25, 0.1, 0.17, 0.05, 0.1, 0, Math.PI * 2, 12); }));
const no15G = base([{ ...G15, a: 0, b: L1, holes: X1.flatMap((x, i): Hole[] => (i === 4 ? [{ x: MID, w: 2.6, lo: -0.4, hi: 4.05, arch: true, as: 'none', open: true, ring: 0.02 }] : i === 5 ? [] : i === 7 ? [{ ...big(x), lo: 0 }] : [big(x)])) }], (q) => {
  deep(q, C.grey, 0, L1, 0.12); X1.forEach((x, i) => { if (i === 4 || i === 5) return; tall(q, x, i === 7); if (i !== 7) lattice(q, x); }); upper(q, X1, 4); rings(q, X1);
  cornerBlocks(q, C.wall, 0, 1, 0, 10.4, 14.3); cornerBlocks(q, C.wall, 0, 1, 0, 15.1, 19.6); cornerBlocks(q, C.wall, 0, 1, 0, 20.2, 23.4); cornerBlocks(q, C.wall, L1, -1, 0, 10.4, 14.3); cornerBlocks(q, C.wall, L1, -1, 0, 15.1, 19.6); cornerBlocks(q, C.wall, L1, -1, 0, 20.2, 23.4);
  // portal
  at(q, 0, (t) => {
    const m = C.grey, r = 1.3, y = 4.05 - r; for (const [d, e, o] of [[0, 0.1, 0.05], [0.1, 0.24, 0.1], [0.24, 0.36, 0.15]] as const) t.arc(m, 0, y, r + d, r + e, 0, o, 0, Math.PI, 20); for (const s of [-1, 1] as const) { t.box(m, s * (r + 0.18) - 0.2, s * (r + 0.18) + 0.2, y - 0.16, y, 0, 0.18); t.box(m, s * (r + 0.18) - 0.17, s * (r + 0.18) + 0.17, 0.2, y - 0.16, 0, 0.06); spandrelWoman(t, m, s * 1.02, 4.08, 0.04, s); }
    scroll(t, m, 0, 4.06, 4.66, 0.05, 0.3, 0.36); t.box('#2c3038', -0.26, 0.26, 4.5, 4.78, 0.36, 0.39); t.detail(0.03, () => t.text('#e6e4dc', '15', 0, 4.56, 0.17, 0.392, 0, 6.4, true)); t.box(m, -0.32, 0.32, 4.78, 4.86, 0, 0.42);
    for (const s of [-1, 1]) {
      const a = Math.min(s * 1.6, s * 3.2), b = Math.max(s * 1.6, s * 3.2); t.box(m, a, b, -1.2, 0.28, 0, 1.0); t.box(m, a + 0.05, b - 0.05, 0.28, 1.12, 0, 0.92); t.box(m, a - 0.03, b + 0.03, 1.12, 1.26, 0, 1.0); for (const u of [1.98, 2.8]) { column(t, '#c3c1bc', C.shade, s * u, 0.6, 0.235, 1.26, 4.86); pier(t, m, s * u, 0.4, 1.26, 4.86, 0.08, 'plain'); }
      t.box(m, a + 0.06, b - 0.06, 4.86, 5.42, 0, 0.92); const o: Pt2[] = [[a + 0.06, 0], [a + 0.06, 0.92], [b - 0.06, 0.92], [b - 0.06, 0]]; t.run(o, [[0, 5.0], [0.04, 5.02], [0.04, 5.12], [0, 5.13], [0, 5.36], [0.09, 5.4], [0.1, 5.52], [0.24, 5.58], [0.3, 5.76], [0.3, 5.82], [-0.1, 5.88]], m); t.detail(0.07, () => t.dentils(m, a + 0.1, b - 0.1, 5.41, 5.5, 0.92, 1.05, 0.12));
      t.prism('metal#b9c2c4', [[s * 2.4 - 0.72, 5.84], [s * 2.4 + 0.72, 5.84], [s * 2.4 + 0.46, 6.08], [s * 2.4 - 0.46, 6.08]], 0.12, 1.04); t.box('#cfcdc8', s * 2.4 - 0.4, s * 2.4 + 0.4, 6.06, 6.2, 0.2, 0.92); statue(t, '#d2d0cb', s * 2.4, 6.2, 0.56, 1.96, s > 0 ? 4 : 1);
    }
    const g = C.gate, z = -0.42; t.box(g, -r, r, -1, y, z - 0.05, z); t.pane({ x: 0, w: 2 * r, lo: y, hi: 4.05, arch: true }, z, g, 2, 0, 0.09, '#2f3536'); t.box(g, -r, r, y - 0.42, y + 0.04, z, z + 0.14); t.box(g, -r, r, y - 0.1, y + 0.04, z, z + 0.2); t.box(g, -0.09, 0.09, 0.05, 4.0, z, z + 0.16);
    for (const s of [-1, 1]) { const u = s * 0.68; t.prism(g, [[u - 0.56, 2.05], [u + 0.56, 2.05], [u, 2.32]], z, z + 0.14); t.box(g, u - 0.56, u + 0.56, 1.98, 2.07, z, z + 0.16); panel(t, g, u - 0.48, u + 0.48, 0.66, 1.92, z, 0.1, 0.07); panel(t, g, u - 0.32, u + 0.32, 0.84, 1.5, z, 0.05, 0.05); panel(t, g, u - 0.48, u + 0.48, 0.16, 0.56, z, 0.08, 0.05); t.detail(0.06, () => { rosette(t, g, u, 1.72, z + 0.02, 0.12); for (const e of [-1, 1]) rosette(t, g, u + e * 0.24, 1.72, z + 0.02, 0.08); }); }
    t.box('brass#b08d4a', 0.1, 0.14, 1.0, 1.14, z + 0.16, z + 0.22); t.box('#8d877b', -r, r, -1.2, 0.05, z - 0.05, 0.3);
  }, MID);
  bluePlate(q, L1 - 0.55, 3.4, 0.02, 'Gonzagagasse', undefined, 0.85);
});
const no15E = base([{ ...G15, a: 0, b: L2, holes: X2.map((x, i) => (i === 5 ? { ...big(x), lo: 0 } : big(x))) }], (q) => { deep(q, C.grey, 0, L2, 0.12); X2.forEach((x, i) => { tall(q, x, i === 5); if (i !== 5) lattice(q, x); }); upper(q, X2, -1); rings(q, X2); for (const [x, s] of [[0, 1], [L2, -1]]) for (const [a, b] of [[10.4, 14.3], [15.1, 19.6], [20.2, 23.4]]) cornerBlocks(q, C.wall, x, s, 0, a, b); bluePlate(q, 0.6, 3.4, 0.02, 'Eßlinggasse', undefined, 0.8); });
// round corner before the short edge
const R = LF / 2 / Math.sin(0.794), bow: Pt2[] = Array.from({ length: 9 }, (_, k) => { const a = -0.794 + (k * 1.588) / 8; return [LF / 2 + R * Math.sin(a), R * (Math.cos(a) - Math.cos(0.794)) + 0.005]; });
const no15C = base([{ ...G15, a: 0, b: LF, holes: [] }], (q) => {
  q.curve(() => { q.run(bow, [[0.12, -1.6], [0.12, 0.92], [0, 0.94], [0, 5.72]], C.grey); q.run(bow, [[0, 5.72], [0, 24.4]], C.wall); });
  for (const [a, b, n] of [[6.55, 9.0, 6], [10.4, 14.3, 9], [15.1, 19.6, 10], [20.2, 23.4, 7]]) { const h = (b - a) / n; for (let k = 0; k < n; k++) q.run(bow, [[0, a + k * h + 0.03], [0.07, a + k * h + 0.04], [0.07, a + (k + 1) * h - 0.04], [0, a + (k + 1) * h - 0.03]], C.wall); }
  round(q, C.trim, bow, 5.42, 5.86, 0.34); round(q, C.trim, bow, 9.72, 10.32, 0.46); round(q, C.trim, bow, 14.36, 14.92, 0.4); round(q, C.trim, bow, 19.66, 19.98, 0.2);
});

// ---------------------------------------------------------------- no. 16
const K = { wall: '#b4b0ae', trim: '#b3afa8', stone: '#c5c3be', low: '#a8a5a0', rough: '#9f9c97', shade: '#8b8883', sash: 'sash#c6c8c6', dark: '#2a3032' } as const;
const M1 = 29.68, M2 = 50.34, Y1 = [2.35, 4.95, 8.1, 10.75, 13.45, 16.1, 18.7, 21.35, 24.45, 27.2], U2 = [2.2, 4.85, 8.0, 10.65, 13.35, 16.0, 18.65, 21.3, 24.0, 27.7, 30.3, 32.85, 35.4, 38.0, 40.65, 43.25, 45.75, 48.4], Y2 = U2.map((u) => M2 - u).reverse(), ZB = 0.22, ZC = 0.12;
const H2: Dress = { h: 0.54, lo: 11.2, hi: 13.5, f: [0.1, 0.05], pier: { w: 0.24, d: 0.13, cap: 'leaves' }, top: 14.5, out: 0.36, ap: { y: 10.42, as: 'panel', d: 0.16 } }, H3: Dress = { h: 0.54, lo: 15.62, hi: 17.8, f: [0.15, 0.07], con: 0.62, top: 18.55, out: 0.42, rise: 0.4, ap: { y: 14.86, as: 'carve', d: 0.24 } }, H4: Dress = { h: 0.5, lo: 20.0, hi: 21.9, f: [0.17, 0.07], top: 22.62, out: 0.26 };
const G16 = { top: 5.5, wall: K.low, trim: K.low, rough: K.low, course: 0.92, len: 40, deep: 0.1, foot: [1.5, 0.12, K.rough] as [number, number, Mat], to: 5.42 };
const hole = (x: number, w: number, lo = 0.35, hi = 4.62): Hole => ({ x, w, lo, hi, as: 'none', open: true, ring: 0 });
/** steel window with white bars, a dark board across the middle */
const barred = (q: Part, x: number, w: number, lo = 0.35, hi = 4.62): void => { const n = Math.max(2, Math.round(w / 0.42)); q.pane({ x, w, lo: 2.62, hi }, -0.16, K.sash, n, 2, 0.045, '#3b4548'); q.pane({ x, w, lo, hi: 2.4 }, -0.16, K.sash, n, 0, 0.045, '#394144'); q.box(K.dark, x - w / 2, x + w / 2, 2.38, 2.64, -0.17, -0.1); };
const medal = (q: Part, x: number): void => stamp(q, 'gz16 medal', x, 5.08, 0, (t) => { t.box(K.low, -0.42, 0.42, -0.3, 0.3, 0, 0.13); panel(t, K.trim, -0.42, 0.42, -0.3, 0.3, 0.13, 0.06, 0.03); t.arc(K.trim, 0, 0, 0.17, 0.24, 0.13, 0.17, 0, Math.PI * 2, 8); });
const mail = (q: Part, x: number, w: number, z: number): void => { q.box('#1f2226', x - w / 2, x + w / 2, 4.74, 5.46, z, z + 0.12); letters(q, '#e3e2df', 'MAIL BOXES ETC.', x + 0.2, 5.14, 0.3, z + 0.121, w * 0.72, 0.01); q.box('#a3262c', x - w * 0.3, x + w * 0.42, 4.86, 4.91, z + 0.12, z + 0.126); q.arc('#e3e2df', x - w * 0.42, 5.12, 0.1, 0.14, z + 0.12, z + 0.126, 0, Math.PI * 2, 10); };
const storeys = (q: Part, xs: readonly number[], z: (x: number) => number): void => { for (const x of xs) { window(q, K.trim, x, H2, z(x)); window(q, K.trim, x, H3, z(x)); window(q, K.trim, x, H4, z(x)); } };
const z1 = (x: number): number => (x < 6.4 || x > 23 ? ZB : 0), z2 = (x: number): number => (x > M2 - 6.3 ? ZB : x > M2 - 25.7 ? ZC : 0);
const no16G = base([{ ...G16, a: 0, b: M1, holes: [hole(4.05, 3.95), hole(8.45, 1.2), hole(11.2, 1.35), hole(15.29, 1.72, -0.3, 4.3), hole(19.35, 1.2), hole(22.0, 1.2), hole(26.6, 4.2, -0.3, 4.4)] }], (q) => {
  deep(q, K.rough, 0, M1, 0.12); barred(q, 4.05, 3.95); for (const x of [8.45, 11.2, 19.35, 22.0]) { barred(q, x, x === 11.2 ? 1.35 : 1.2); medal(q, x); } mail(q, 4.05, 4.3, 0.1);
  // entrance in a shallow niche
  at(q, 0, (t) => { for (const s of [-1, 1]) { t.box(K.low, s * 1.62 - 0.32, s * 1.62 + 0.32, -1, 5.0, 0, 0.26); t.box(K.low, s * 1.62 - 0.37, s * 1.62 + 0.37, -1, 0.5, 0, 0.32); t.box(K.low, s * 1.62 - 0.37, s * 1.62 + 0.37, 4.86, 5.02, 0, 0.32); t.box(K.low, s < 0 ? -1.3 : 0.86, s < 0 ? -0.86 : 1.3, -1, 5.0, 0, 0.1); } t.box(K.low, -2.0, 2.0, 5.02, 5.3, 0, 0.28); t.run([[-2.0, 0], [-2.0, 0.28], [2.0, 0.28], [2.0, 0]], [[0, 5.3], [0.12, 5.36], [0.2, 5.5], [0, 5.56]], K.low); for (const [d, e, o] of [[0, 0.14, 0.16], [0.14, 0.3, 0.2]] as const) t.arc(K.low, 0, 3.44, 0.86 + d, 0.86 + e, 0, o, 0, Math.PI, 14); t.prism(K.low, [[-0.86, 3.44], [-0.86, 4.31], [0.86, 4.31], [0.86, 3.44], [0.8, 3.75], [0.6, 4.05], [0.33, 4.24], [0, 4.3], [-0.33, 4.24], [-0.6, 4.05], [-0.8, 3.75]], -0.3, 0.02); t.pane({ x: 0, w: 1.72, lo: 0, hi: 4.3 }, -0.9, 'sash#3c3a37', 2, 0, 0.12, '#333a3a'); t.box('sash#3c3a37', -0.86, 0.86, 2.6, 2.8, -0.9, -0.8); for (const s of [-1, 1]) t.box(K.low, s < 0 ? -0.9 : 0.86, s < 0 ? -0.86 : 0.9, -1, 4.3, -0.9, 0); t.box('#8d877b', -0.86, 0.86, -1, 0.03, -0.95, 0.2); }, 15.29);
  // way into the yard, closed with glass far back
  at(q, 0, (t) => { t.box('#6f6d69', -2.1, 2.1, -1, 0.02, -2.4, 0); for (const s of [-1, 1]) t.box(K.shade, s < 0 ? -2.14 : 2.1, s < 0 ? -2.1 : 2.14, -1, 4.4, -2.4, 0); t.quad(K.shade, [-2.1, 4.4, 0], [2.1, 4.4, 0], [2.1, 4.4, -2.4], [-2.1, 4.4, -2.4], 0.7); t.pane({ x: 0, w: 4.2, lo: 0.02, hi: 4.4 }, -2.4, 'metal#8b8f90', 4, 0, 0.07, '#343c3e'); }, 26.6);
  storeys(q, Y1, z1); cornerBlocks(q, K.stone, 0, 1, ZB, 10.42, 19.1, { h: 0.4 }); cornerBlocks(q, K.stone, 0, 1, ZB, 19.75, 22.9, { h: 0.4 }); letters(q, '#e3e2df', '16', 13.67, 3.9, 0.18, 0.27, 1, 0.01);
});
const X = (u: number): number => M2 - u;
const no16E = base([{ ...G16, a: 0, b: M2, holes: [hole(X(47.2), 3.5, -0.3, 4.3), ...[33.4, 35.95, 41.9, 44.1].map((u) => hole(X(u), 1.2)), hole(X(38.75), 1.7, -0.3, 4.4), hole(X(29.4), 3.7), hole(X(24.45), 1.4), hole(X(20.2), 3.9), hole(X(16.25), 1.4), hole(X(12.1), 3.9), hole(X(8.15), 1.25), hole(X(4.9), 1.3, -0.3), hole(X(2.25), 1.2, -0.3)] }], (q) => {
  deep(q, K.rough, 0, M2, 0.12); for (const [u, w] of [[33.4, 1.2], [35.95, 1.2], [41.9, 1.2], [44.1, 1.2], [29.4, 3.7], [24.45, 1.4], [20.2, 3.9], [16.25, 1.4], [12.1, 3.9], [8.15, 1.25]]) { barred(q, X(u), w); if (w < 2) medal(q, X(u)); }
  for (const [u, w] of [[4.9, 1.3], [2.25, 1.2]]) { barred(q, X(u), w, 0.05); } mail(q, X(3.4), 3.7, 0.1);
  at(q, 0, (t) => { t.box('#6f6d69', -1.75, 1.75, -1, 0.02, -1.2, 0); for (const s of [-1, 1]) t.box(K.shade, s < 0 ? -1.79 : 1.75, s < 0 ? -1.75 : 1.79, -1, 4.3, -1.2, 0); t.box('metal#7a7d7c', -1.75, 1.75, 0, 4.3, -1.24, -1.2); for (let k = 0; k < 9; k++) t.box('metal#6c6f6e', -1.75, 1.75, 0.4 + k * 0.45, 0.43 + k * 0.45, -1.2, -1.18); }, X(47.2));
  at(q, 0, (t) => { for (const s of [-1, 1]) t.box(K.low, s * 1.05 - 0.2, s * 1.05 + 0.2, -1, 4.6, 0, 0.18); t.box(K.low, -1.25, 1.25, 4.4, 4.75, 0, 0.18); roofed(t, K.low, 0.95, 4.7, 5.06, { out: 0.34, rise: 0.36, brackets: 0 }); t.pane({ x: 0, w: 1.7, lo: 0, hi: 4.4 }, -0.7, 'sash#3c3a37', 2, 0, 0.12, '#333a3a'); t.box('sash#3c3a37', -0.85, 0.85, 2.7, 2.9, -0.7, -0.6); t.box('#8d877b', -0.85, 0.85, -1, 0.03, -0.75, 0.2); }, X(38.75));
  storeys(q, Y2, z2); cornerBlocks(q, K.stone, M2, -1, ZB, 10.42, 19.1, { h: 0.4 }); cornerBlocks(q, K.stone, M2, -1, ZB, 19.75, 22.9, { h: 0.4 }); bluePlate(q, M2 - 0.6, 3.75, 0.1, 'Eßlinggasse', undefined, 0.8);
});

const rows15 = [none, { ...flat, y: [5.72, 9.75] as [number, number], lo: 6.56, hi: 8.98, w: 1.2, sash: two, face: 'rough' as const, course: 0.43, len: 0.86, deep: 0.07 }, { ...flat, y: [9.75, 14.9] as [number, number], lo: 11.08, hi: 13.65, w: 1.2, sash: two }, { ...flat, y: [14.9, 19.9] as [number, number], lo: 15.82, hi: 18.22, w: 1.16, sash: two, face: 'joints' as const, course: 0.42, len: 40 }, { ...flat, y: [19.9, 25.35] as [number, number], lo: 20.42, hi: 22.55, w: 1.16, sash: two, face: 'joints' as const, course: 0.42, len: 40 }];
const N15: FrontPlan = {
  house: 'context-1950', photos: ['commons:Gonzagagasse 21.JPG', 'commons:Gonzagagasse 22.JPG'], shop: -1, open: true, top: 25.4, wall: C.wall, trim: C.trim, rough: C.wall, sashes: C.sash,
  lines: [{ edges: [12, 13, 14, 15, 16, 17, 18, 19, 20], at: share(X1, L1) }, { edges: [0], at: [0.5], rows: { '1': null, '2': null, '3': null, '4': null } }, { edges: [1], at: share(X2, L2) }], rows: rows15,
  members: [...placed(S, [['No15G', 0], ['No15C', 1], ['No15E', 2]]), { is: 'cornice', y: [5.42, 5.86], d: 0.34, under: 'none', m: C.grey }, { is: 'belt', y: [9.02, 9.72], d: 0.085, m: C.wall }, { is: 'cornice', y: [9.66, 10.32], d: 0.46, under: 'blocks', step: 0.42 }, { is: 'cornice', y: [14.3, 14.94], d: 0.4, under: 'teeth' }, { is: 'belt', y: [19.68, 19.96], d: 0.16 }, { is: 'belt', y: [23.42, 23.62], d: 0.12, teeth: true }, { is: 'cornice', y: [23.7, 25.4], d: 0.98, under: 'corbels', step: 0.85, roof: 'metal#6b7174' }],
};
const N16: FrontPlan = {
  house: 'context-1958', photos: ['commons:Gonzagagasse 23.JPG'], shop: -1, open: true, top: 25.45, wall: K.wall, trim: K.trim, rough: K.low, sashes: K.sash,
  lines: [{ edges: [0, 1, 2, 3, 4, 5, 6, 7, 8], at: share(Y2, M2), out: [[onAxes(Y2, X(25.7), M2), onAxes(Y2, X(6.3), M2), ZC], [onAxes(Y2, X(6.3), M2), 18, ZB]] }, { edges: [9, 10, 11, 12, 13], at: share(Y1, M1), out: [[-1, onAxes(Y1, 6.4, M1), ZB], [onAxes(Y1, 22.9, M1), 10, ZB]] }],
  rows: [none, { ...flat, y: [5.5, 9.95], lo: 6.5, hi: 8.9, w: 1.14, sash: two, wall: K.low, face: 'rough', course: 0.82, len: 40, deep: 0.09 }, { ...flat, y: [9.95, 14.8], lo: 11.2, hi: 13.5, w: 1.08, sash: two }, { ...flat, y: [14.8, 19.5], lo: 15.62, hi: 17.8, w: 1.08, sash: two }, { ...flat, y: [19.5, 25.4], lo: 20.0, hi: 21.9, w: 1.0, sash: two }],
  members: [...placed(S, [['No16E', 0], ['No16G', 1]]), { is: 'cornice', y: [5.46, 5.96], d: 0.28, under: 'none', m: K.low }, { is: 'belt', y: [9.0, 9.95], d: 0.1, m: K.low }, { is: 'cornice', y: [9.92, 10.42], d: 0.36, under: 'none' }, { is: 'cornice', y: [19.16, 19.72], d: 0.32, under: 'teeth' }, { is: 'belt', y: [22.84, 22.94], d: 0.08 }, { is: 'frieze', y: [22.98, 23.5], motif: 'tendril', step: 0.9 }, { is: 'cornice', y: [23.56, 25.45], d: 1.0, under: 'blocks', step: 1.05, roof: 'metal#6b7174' }],
};
export const frontsD: FrontPlan[] = [N15, N16];
export const gonzagaD: Pieces = { gonzagaNo15G: no15G, gonzagaNo15C: no15C, gonzagaNo15E: no15E, gonzagaNo16G: no16G, gonzagaNo16E: no16E };
