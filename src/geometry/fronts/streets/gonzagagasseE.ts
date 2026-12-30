import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, bowed, carve, none, placed, share } from './ringKit';
import { cornerBlocks, deep, parapet, pier, round, stoneBalcony, window, type Dress } from './textilKit';

/** Gonzagagasse 13 (Werdertorgasse 11): cream storeys with crowns of wedges over tall slots of glass in smooth stone. Gonzagagasse 10 (Rudolfsplatz 1): the pale house with a flat corner and box bays on brackets. */
const S = 'gonzaga', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

// ---------------------------------------------------------------- no. 13
const C = { wall: '#cdc6b2', trim: '#c9c2ae', stone: '#b5aea4', shade: '#a29b89', sash: 'sash#3f2829', steel: 'metal#6f7577', glass: '#3c4a49' } as const;
const L1 = 28.66, LF = 1.11, L2 = 27.73, X1 = Array.from({ length: 10 }, (_, i) => 2.72 + i * 2.645), X2 = Array.from({ length: 10 }, (_, i) => L2 - 2.05 - i * 2.57).reverse();
const D1: Dress = { h: 0.55, lo: 7.35, hi: 9.55, f: [0.14, 0.07], con: 0.62, fz: 0.34, top: 10.8, out: 0.36 }, D2: Dress = { h: 0.49, lo: 11.58, hi: 13.75, f: [0.14, 0.07], con: 0.4, fz: 0.28, top: 14.56, out: 0.4, rise: 0.42 }, D3: Dress = { h: 0.48, lo: 15.66, hi: 17.75, f: [0.14, 0.06], top: 18.78, out: 0.34 }, D4: Dress = { h: 0.45, lo: 19.48, hi: 21.34, f: [0.14, 0.06] };
const crown = (q: Part, x: number, hi: number): void => stamp(q, `gz13 crown ${hi}`, x, 0, 0, (t) => { for (let k = -2; k <= 2; k++) { const a = k * 0.2, w = k ? 0.06 : 0.09; t.prism(C.trim, [[a - w, hi + 0.1], [a + w, hi + 0.1], [a * 1.5 + w * 1.4, hi + (k ? 0.42 : 0.54)], [a * 1.5 - w * 1.4, hi + (k ? 0.42 : 0.54)]], 0.04, k ? 0.13 : 0.17); } });
const slot = (x: number, w = 1.5, hi = 5.1): Hole => ({ x, w, lo: 0.1, hi, as: 'none', open: true, ring: 0 });
const glass = (q: Part, x: number, w = 1.5, hi = 5.1): void => { q.pane({ x, w, lo: 0.1, hi }, -0.42, C.steel, 1, 0, 0.05, C.glass); for (const y of [2.5, 3.9]) q.box(C.steel, x - w / 2, x + w / 2, y - 0.025, y + 0.025, -0.42, -0.36); };
const G = { top: 5.62, wall: C.stone, trim: C.stone, rough: C.stone, course: 0, foot: [0.05, 0.01, C.stone] as [number, number, Mat] };
/** joints of the slabs */
const slabs = (q: Part, a: number, b: number, ys: readonly number[], cut: ReadonlyArray<readonly [number, number]>): void => q.detail(0.02, () => { let x = a; for (const [c, w] of [...cut, [b + 9, 18]] as const) { const e = Math.min(b, c - w / 2); if (e - x > 0.05) for (const y of ys) q.flat('#8f8980', x, e, y - 0.008, y + 0.008, 0.004); x = c + w / 2; } });
const storeys = (q: Part, xs: readonly number[]): void => { for (const x of xs) { window(q, C.trim, x, D1); window(q, C.trim, x, D2); window(q, C.trim, x, D3); crown(q, x, 17.75); window(q, C.trim, x, D4); crown(q, x, 21.34); } };
const S1: Array<[number, number]> = [[8.35, 1.6], [11.0, 1.5], [13.65, 1.5], [15.7, 1.5], [18.35, 1.5], [20.9, 1.5], [23.55, 1.5]], S2: Array<[number, number]> = X2.map((x) => [x, 1.45]);
const no13G = base([{ ...G, a: 0, b: L1, holes: [{ ...slot(4.25, 3.9, 5.1), lo: -0.3 }, ...S1.map(([x, w]) => slot(x, w)), { x: 26.6, w: 2.0, lo: -0.3, hi: 4.75, arch: true, as: 'none', open: true, ring: 0.02 }] }], (q) => {
  deep(q, C.stone, 0, L1, 0.01); storeys(q, X1); for (const [x, w] of S1) glass(q, x, w); slabs(q, 0, L1, [1.05, 3.05, 5.1], [[4.25, 3.9], ...S1, [26.6, 2.1]]);
  // shop entrance: glass far back under a sheet of glass
  at(q, 4.25, 0, (t) => { t.box('#a7a197', -1.95, 1.95, -1, 0.04, -1.5, 0.05); for (const s of [-1, 1]) t.box(C.stone, s < 0 ? -1.99 : 1.95, s < 0 ? -1.95 : 1.99, -1, 5.1, -1.5, 0); t.quad(C.shade, [-1.95, 5.1, 0], [1.95, 5.1, 0], [1.95, 5.1, -1.5], [-1.95, 5.1, -1.5], 0.7); t.pane({ x: 0, w: 3.9, lo: 3.3, hi: 5.1 }, -1.5, C.steel, 1, 0, 0.05, C.glass); t.pane({ x: 0, w: 3.9, lo: 0.04, hi: 3.25 }, -1.5, C.steel, 4, 0, 0.05, '#4b5450'); t.box('metal#a4abab', -1.95, 1.95, 3.2, 3.26, -1.5, 0.25); });
  at(q, 26.6, 0, (t) => { t.box('#8d877b', -1, 1, -1, 0.03, -1.0, 0.1); for (const s of [-1, 1]) t.box(C.shade, s < 0 ? -1.04 : 1, s < 0 ? -1 : 1.04, -1, 3.75, -1.0, -0.3); t.arc(C.shade, 0, 3.75, 1, 1.04, -1.0, -0.3, 0, Math.PI, 12); t.box('sash#49372f', -1, 1, -0.5, 3.7, -1.05, -1.0); t.pane({ x: 0, w: 2, lo: 3.7, hi: 4.75, arch: true }, -1.0, 'sash#49372f', 2, 0, 0.08, '#343a3a'); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.1], [1.3, 3.3]]) panel(t, 'sash#49372f', s * 0.5 - 0.38, s * 0.5 + 0.38, a, b, -1.0, 0.08, 0.05); });
  letters(q, '#8e2f30', 'terra4motion', 1.12, 4.55, 0.3, 0.05, 1.75, 0.04, false);
});
const no13W = base([{ ...G, a: 0, b: L2, holes: S2.map(([x, w]) => slot(x, w, 5.25)) }], (q) => { deep(q, C.stone, 0, L2, 0.01); storeys(q, X2); for (const [x, w] of S2) glass(q, x, w, 5.25); slabs(q, 0, L2, [1.05, 3.05, 5.25], S2); bluePlate(q, L2 - 0.62, 3.9, 0.01, 'Werdertorgasse', undefined, 0.85); });
const no13C = base([{ ...G, a: 0, b: LF, holes: [] }], (q) => { deep(q, C.stone, 0, LF, 0.01); slabs(q, 0, LF, [1.05, 3.05, 5.1], []); q.prism('metal#8b9094', [[LF / 2 - 0.34, 4.1], [LF / 2, 3.72], [LF / 2 + 0.34, 4.1], [LF / 2 + 0.16, 4.3], [LF / 2 + 0.34, 4.5], [LF / 2, 4.92], [LF / 2 - 0.34, 4.5], [LF / 2 - 0.16, 4.3]], 0.06, 0.11); });
const N13: FrontPlan = {
  house: 'context-1973', photos: ['commons:Gonzagagasse 19.JPG'], shop: -1, open: true, top: 24.4, wall: C.wall, trim: C.trim, rough: C.wall, sashes: C.sash,
  lines: [{ edges: [16], at: share(X2, L2) }, { edges: [17, 18], at: [0.5], rows: { '1': null, '2': null, '3': null, '4': null } }, { edges: [19], at: share(X1, L1) }],
  rows: [none, { ...flat, y: [5.62, 11.1], lo: 7.35, hi: 9.55, w: 1.1, sash: two }, { ...flat, y: [11.1, 15.1], lo: 11.58, hi: 13.75, w: 0.98, sash: two }, { ...flat, y: [15.1, 19.1], lo: 15.66, hi: 17.75, w: 0.96, sash: two }, { ...flat, y: [19.1, 24.4], lo: 19.48, hi: 21.34, w: 0.9, sash: two }],
  members: [...placed(S, [['No13W', 0], ['No13C', 1], ['No13G', 2]]), { is: 'cornice', y: [5.6, 6.46], d: 0.5, under: 'blocks', step: 0.4 }, { is: 'belt', y: [6.46, 6.62], d: 0.12 }, { is: 'belt', y: [10.92, 11.16], d: 0.14 }, { is: 'belt', y: [19.06, 19.18], d: 0.07 }, { is: 'belt', y: [22.12, 22.26], d: 0.1 }, { is: 'belt', y: [22.6, 22.82], d: 0.14, teeth: true }, { is: 'cornice', y: [22.9, 24.4], d: 0.95, under: 'corbels', step: 0.52, roof: 'metal#6b7174' }],
};

// ---------------------------------------------------------------- no. 10
const K = { wall: '#c3c0b8', trim: '#c6c3bb', shade: '#99958c', white: '#cecdca', foot: '#77787a', sash: 'sash#cfcfca', dark: 'sash#3c3f40' } as const;
const M1 = 29.2, MF = 2.74, M2 = 31.0, Y1 = [1.8, 5.45, 8.3, 11.15, 14.0, 16.8, 19.65, 22.5, 25.2, 27.9].map((v) => M1 - v).reverse(), Y2 = [2.6, 5.75, 8.3, 10.85, 13.5, 17.3, 21.05, 23.6, 26.15, 28.7], ZP = 0.3;
const E1: Dress = { h: 0.57, lo: 6.3, hi: 8.72, f: [0.17, 0.07], top: 9.24, out: 0.16, ap: { y: 5.55, as: 'carve', d: 0.13 }, key: 'rose' }, E2: Dress = { h: 0.55, lo: 10.8, hi: 13.18, f: [0.17, 0.07], fz: 0.3, top: 14.3, out: 0.34, ap: { y: 10.1, as: 'carve', d: 0.13 } }, E3: Dress = { h: 0.5, lo: 15.4, hi: 17.45, f: [0.17, 0.07], top: 18.12, out: 0.4, rise: 0.44, round: true }, E4: Dress = { h: 0.47, lo: 19.86, hi: 21.4, f: [0.14, 0.05], top: 21.82, out: 0.14 };
const P1: Dress = { h: 0.57, lo: 6.3, hi: 8.72, f: [0.14, 0.06], ap: { y: 5.55, as: 'carve', d: 0.13 } }, P2: Dress = { h: 0.55, lo: 10.8, hi: 13.18, f: [0.14, 0.06], ap: { y: 9.98, as: 'bal', d: 0.24 } }, P3: Dress = { h: 0.5, lo: 15.4, hi: 17.45, f: [0.14, 0.06], pier: { w: 0.24, d: 0.12, cap: 'leaves' }, fz: 0.2, top: 18.56, out: 0.4, ap: { y: 14.66, as: 'bal', d: 0.26 } };
const bow = (q: Part, x: number, h: number, hi: number, z = 0): void => at(q, x, z, (t) => bowed(t, K.trim, h, hi, 0.14, -0.16, 0.02));
const meander = (t: Part, a: number, b: number, y0: number, y1: number, z: number): void => t.detail(0.04, () => { const n = Math.max(2, Math.round((b - a) / 0.26)), s = (b - a) / n, w = 0.028, h = y1 - y0; for (let k = 0; k < n; k++) { const x = a + k * s; t.box(K.trim, x, x + w, y0, y1, z, z + 0.03); t.box(K.trim, x, x + s * 0.8, y1 - w, y1, z, z + 0.03); t.box(K.trim, x + s * 0.8 - w, x + s * 0.8, y0 + h * 0.3, y1, z, z + 0.03); t.box(K.trim, x + s * 0.36, x + s * 0.8, y0 + h * 0.3, y0 + h * 0.3 + w, z, z + 0.03); t.box(K.trim, x, x + s, y0, y0 + w, z, z + 0.03); } });
/** pairs of small pilasters between the windows of the top floor */
const top = (q: Part, xs: readonly number[]): void => xs.forEach((x) => { for (const s of [-1, 1]) stamp(q, 'gz10 pil', x + s * 0.98, 0, 0, (t) => pier(t, K.trim, 0, 0.34, 19.8, 22.2, 0.09, 'leaves', { foot: 0.2 })); });
/** the first window on either side of the corner: a flat bay on two brackets through two storeys */
const flatBay = (q: Part, x: number): void => {
  at(q, x, ZP, (t) => {
    for (const s of [-1, 1]) { pier(t, K.trim, s * 1.0, 0.42, 5.42, 9.32, 0.13, 'leaves', { flutes: 4, dark: K.shade }); pier(t, K.trim, s * 1.0, 0.36, 10.78, 13.9, 0.12, 'leaves'); t.box(K.trim, s * 1.0 - 0.24, s * 1.0 + 0.24, 9.98, 10.78, 0, 0.2); rosette(t, K.trim, s * 1.0, 14.1, 0.05, 0.12); }
    t.box(K.trim, -1.22, 1.22, 13.9, 14.3, 0, 0.05); t.run([[-1.3, -0.3], [-1.3, 0], [1.3, 0], [1.3, -0.3]], [[0, 14.26], [0.1, 14.32], [0.14, 14.42], [0.3, 14.5], [0.32, 14.62], [0, 14.66]], K.trim);
  });
  for (const s of [-1, 1]) { scroll(q, K.white, x + s * 1.05, 4.15, 4.86, 0, 0.5, 0.3); q.box(K.white, x + s * 1.05 - 0.17, x + s * 1.05 + 0.17, 4.78, 4.9, 0, 0.56); }
  window(q, K.trim, x, P1, ZP); window(q, K.trim, x, P2, ZP); window(q, K.trim, x, P3, 0); bow(q, x, 0.57, 8.72, ZP); bow(q, x, 0.55, 13.18, ZP); q.box(K.wall, x - 1.32, x + 1.32, 13.4, 14.3, 0, ZP - 0.005);
};
const upper = (q: Part, xs: readonly number[], skip: readonly number[]): void => { xs.forEach((x, i) => { window(q, K.trim, x, E4); if (skip.includes(i)) return; window(q, K.trim, x, E1); window(q, K.trim, x, E2); window(q, K.trim, x, E3); bow(q, x, 0.57, 8.72); bow(q, x, 0.55, 13.18); bow(q, x, 0.5, 17.45); }); top(q, xs); };
const H = { top: 4.9, wall: K.white, trim: K.white, rough: K.white, course: 0, foot: [0.72, 0.05, K.foot] as [number, number, Mat] };
const hole = (x: number, w: number, lo = 1.15, hi = 3.72): Hole => ({ x, w, lo, hi, as: 'none', open: true, ring: 0.09, out: 0.02 });
const show = (q: Part, x: number, w: number, lo = 1.15, hi = 3.72, n = 1, m: Mat = K.dark): void => { q.pane({ x, w, lo, hi }, -0.2, m, n, 0, 0.05, '#465053'); q.box(K.foot, x - w / 2 - 0.05, x + w / 2 + 0.05, lo - 0.05, lo, -0.2, 0.06); };
const X = (v: number): number => M1 - v;
const no10G = base([{ ...H, wall: '#c0bbb0', trim: '#c0bbb0', a: 0, b: X(19.6), holes: [hole(X(24.4), 8.2, 0.35, 3.35)] }, { ...H, a: X(19.6), b: M1, holes: [hole(X(1.8), 1.4), hole(X(5.45), 1.4), hole(X(8.3), 1.45), hole(X(11.0), 1.3, -0.3), hole(X(13.8), 1.45), hole(X(16.7), 1.45)] }], (q) => {
  deep(q, K.foot, 0, M1, 0.05); for (const v of [1.8, 5.45, 8.3, 13.8, 16.7]) show(q, X(v), v === 1.8 || v === 5.45 ? 1.4 : 1.45); q.pane({ x: X(11.0), w: 1.3, lo: 0.05, hi: 3.72 }, -0.35, K.dark, 1, 0, 0.09, '#4a5254'); q.box('#a9a69e', X(11.65), X(10.35), -1, 0.05, -0.4, 0.05);
  show(q, X(24.4), 8.2, 0.35, 3.35, 6, 'sash#56605a'); q.box('#3f5a4a', X(28.6), X(20.2), 3.5, 3.78, 0, 0.22); q.box('#1d1f20', X(12.85), X(11.55), 4.0, 4.56, 0.02, 0.1); letters(q, '#e4e3df', 'TON', X(12.05), 4.28, 0.3, 0.102, 0.8, 0.01, false); q.arc('#e4e3df', X(12.6), 4.33, 0.07, 0.1, 0.1, 0.112, 0, Math.PI * 2, 10);
  upper(q, Y1, [9]); flatBay(q, Y1[9]); for (const [x, s] of [[M1, -1], [Y1[9] - 1.36, -1]]) for (const [a, b] of [[5.45, 9.3], [10.0, 14.2], [14.7, 19.2]]) cornerBlocks(q, K.wall, x, s, 0, a, b, { h: 0.4, long: s === -1 && x === M1 ? 0.42 : 0.6, short: 0.28 }); bluePlate(q, M1 - 0.42, 4.25, 0.02, 'Gonzaga-', 'gasse', 0.6);
});
const no10C = base([{ ...H, a: 0, b: MF, holes: [hole(MF / 2, 1.6, 0.92, 3.9)] }], (q) => {
  deep(q, K.foot, 0, MF, 0.05); show(q, MF / 2, 1.6, 0.92, 3.9);
  at(q, MF / 2, 0, (t) => {
    const z = 0.38, box: Pt2[] = [[-1.12, 0], [-1.12, z], [1.12, z], [1.12, 0]];
    for (const [y0, y1, lo, hi] of [[5.3, 9.62, 6.45, 8.95], [9.95, 14.3, 10.78, 13.35]] as const) {
      for (let i = 0; i < 3; i++) t.on(box[i], box[i + 1], (u, l) => { u.wall(K.wall, 0, l, y0, y1, i === 1 ? [{ x: l / 2, w: 1.6, lo, hi }] : [], 0, 0.2); if (i === 1) u.pane({ x: l / 2, w: 1.6, lo, hi }, -0.14, K.sash, 2, 2, 0.08, '#3f4a50'); });
      t.box(K.trim, -1.2, 1.2, lo - 0.16, lo - 0.02, z, z + 0.24); for (const s of [-1, 1]) { t.box(K.trim, s * 0.97 - 0.16, s * 0.97 + 0.16, y0 + 0.02, lo - 0.16, z, z + 0.18); t.lathe(K.trim, [[0.115, lo - 0.02], [0.115, lo + 0.06], [0.085, lo + 0.12], [0.085, lo + 0.95], [0.12, lo + 1.0], [0.12, lo + 1.12], [0.085, lo + 1.16], [0.075, hi + 0.02], [0.13, hi + 0.16]], s * 0.97, z + 0.1, 8); t.box(K.trim, s * 0.97 - 0.15, s * 0.97 + 0.15, hi + 0.16, hi + 0.22, z, z + 0.24); rosette(t, K.trim, s * 0.97, hi + 0.42, z + 0.05, 0.13); }
      carve(t, K.trim, 0, (y0 + lo - 0.16) / 2 + 0.02, 0.74, 0.34, z, false); t.box(K.trim, -1.12, 1.12, hi + 0.22, hi + 0.64, z, z + 0.05); meander(t, -0.76, 0.76, hi + 0.32, hi + 0.54, z + 0.05);
    }
    round(t, K.trim, box, 5.0, 5.32, 0.2); round(t, K.trim, box, 9.6, 9.96, 0.3); round(t, K.trim, box, 14.24, 14.62, 0.3); parapet(t, K.trim, -0.9, 0.9, 14.62, 15.32, z + 0.1); for (const s of [-1, 1]) { t.box(K.trim, s * 1.02 - 0.14, s * 1.02 + 0.14, 14.62, 15.36, 0, z + 0.14); scroll(t, K.white, s * 0.86, 4.2, 5.0, 0, 0.52, 0.32); }
  });
  window(q, K.trim, MF / 2, { ...P3, h: 0.56, lo: 15.2, ap: undefined }); bow(q, MF / 2, 0.56, 17.45); window(q, K.trim, MF / 2, E4); top(q, [MF / 2]); for (const [x, s] of [[0, 1], [MF, -1]]) for (const [a, b] of [[5.45, 9.3], [10.0, 14.2], [14.7, 19.2]]) cornerBlocks(q, K.wall, x, s, 0, a, b, { h: 0.4, long: 0.24, short: 0.14 });
});
const no10R = base([{ ...H, a: 0, b: 4.15, holes: [hole(2.6, 1.3)] }, { ...H, wall: '#b0906a', trim: '#b0906a', a: 4.15, b: 15.2, holes: [hole(6.1, 2.3, 0.45, 3.4), hole(9.65, 3.0, -0.3, 3.4), hole(13.2, 2.3, 0.45, 3.4)] }, { ...H, wall: '#c6c1b4', trim: '#c6c1b4', a: 15.2, b: M2, holes: [hole(17.3, 1.9, -0.3, 3.9), ...[20.9, 23.4, 25.9, 28.6].map((x) => hole(x, 1.75, 0.35, 3.75))] }], (q) => {
  deep(q, K.foot, 0, M2, 0.05); show(q, 2.6, 1.3); for (const x of [6.1, 13.2]) show(q, x, 2.3, 0.45, 3.4, 2, 'sash#3d2c22'); q.pane({ x: 9.65, w: 3.0, lo: 0.04, hi: 3.4 }, -0.3, 'sash#3d2c22', 3, 0, 0.1, '#3d4240'); q.box('#8d877b', 8.1, 11.2, -1, 0.04, -0.35, 0.05); for (const x of [20.9, 23.4, 25.9, 28.6]) show(q, x, 1.75, 0.35, 3.75, 2, 'sash#33423c');
  // dark awning over the bar, its name on the edge
  q.quad('#26282b', [4.3, 4.6, 0.04], [15.0, 4.6, 0.04], [15.0, 3.95, 1.25], [4.3, 3.95, 1.25]); q.quad('#1f2123', [4.3, 4.58, 0.02], [4.3, 3.93, 1.23], [15.0, 3.93, 1.23], [15.0, 4.58, 0.02], 0.5); q.box('#26282b', 4.3, 15.0, 3.7, 3.96, 1.24, 1.26); letters(q, '#d9d4c6', 'IL TORO', 9.65, 3.83, 0.17, 1.262, 2.2, 0.004);
  letters(q, '#e4e1d8', 'DESIGNERS DETAILS', 24.75, 4.3, 0.26, 0.02, 4.6, 0.02, false);
  // door of the house and the bay over it
  at(q, 17.3, 0, (t) => { t.box('sash#3b2b22', -0.95, 0.95, -0.5, 3.0, -0.45, -0.4); t.pane({ x: 0, w: 1.9, lo: 3.0, hi: 3.9 }, -0.4, 'sash#3b2b22', 2, 0, 0.08, '#333a3a'); for (const s of [-1, 1]) { panel(t, 'sash#3b2b22', s * 0.47 - 0.36, s * 0.47 + 0.36, 0.2, 2.8, -0.4, 0.09, 0.06); pier(t, K.wall, s * 1.45, 0.5, 0.72, 4.3, 0.1); scroll(t, K.wall, s * 1.5, 4.0, 4.9, 0, 0.6, 0.36); } t.box('#8d877b', -0.95, 0.95, -1, 0.04, -0.45, 0.1);
    const box: Pt2[] = [[-1.95, 0], [-1.95, 0.55], [1.95, 0.55], [1.95, 0]]; for (let i = 0; i < 3; i++) t.on(box[i], box[i + 1], (u, l) => { const w = i === 1 ? [{ x: l / 2, w: 1.5, lo: 6.3, hi: 8.75 }] : []; u.wall(K.wall, 0, l, 5.0, 9.6, w, 0, 0.2); if (i === 1) { u.pane({ x: l / 2, w: 1.5, lo: 6.3, hi: 8.75 }, -0.14, K.sash, 3, 2, 0.08, '#3f4a50'); for (const s of [-1, 1]) for (const e of [0.98, 1.65]) pier(u, K.trim, l / 2 + s * e, 0.28, 6.15, 9.2, 0.12, 'leaves', { flutes: 3, dark: K.shade }); parapet(u, K.trim, l / 2 - 1.8, l / 2 + 1.8, 5.4, 6.12, 0.14); } });
    round(t, K.trim, box, 5.0, 5.36, 0.24); round(t, K.trim, box, 9.5, 9.95, 0.34); stoneBalcony(t, K.trim, -1.9, 1.9, 10.0, 0.95, [], { iron: 'iron#2c3032', h: 0.95 }); for (const s of [-1, 1]) pier(t, K.trim, s * 1.15, 0.4, 10.1, 13.9, 0.3, 'leaves', { flutes: 3, dark: K.shade }); t.run([[-1.5, 0], [-1.5, 0.3], [1.5, 0.3], [1.5, 0]], [[0, 13.9], [0.06, 14.3], [0.3, 14.46], [0.32, 14.58], [0, 14.62]], K.trim); t.box(K.trim, -1.5, 1.5, 13.9, 14.4, 0, 0.3); stoneBalcony(t, K.trim, -1.35, 1.35, 14.62, 0.75, [], { iron: 'iron#2c3032', h: 0.9 }); });
  upper(q, Y2, [0, 5]); flatBay(q, Y2[0]); window(q, K.trim, 17.3, { ...E2, ap: undefined, top: undefined, fz: undefined }); window(q, K.trim, 17.3, E3); for (const [a, b] of [[5.45, 9.3], [10.0, 14.2], [14.7, 19.2]]) { cornerBlocks(q, K.wall, 0, 1, 0, a, b, { h: 0.4, long: 0.9, short: 0.6 }); cornerBlocks(q, K.wall, M2, -1, 0, a, b, { h: 0.4 }); } bluePlate(q, 0.62, 4.25, 0.02, 'Rudolfsplatz', undefined, 0.85);
});
const N10: FrontPlan = {
  house: 'context-1981', photos: ['commons:Gonzagagasse 16.JPG'], shop: -1, open: true, top: 24.4, wall: K.wall, trim: K.trim, rough: K.wall, sashes: K.sash, back: { line: [0, 1, 2], down: 1.8 },
  lines: [{ edges: [7], at: share(Y1, M1) }, { edges: [8], at: [0.5], rows: { '1': null, '2': null, '3': { bays: { '0': { lo: 15.2, w: 1.12 } } } } }, { edges: [9], at: share(Y2, M2), rows: { '1': { bays: { '5': null } } } }],
  rows: [none, { ...flat, y: [4.9, 9.9], lo: 6.3, hi: 8.72, w: 1.14, sash: two }, { ...flat, y: [9.9, 14.6], lo: 10.8, hi: 13.18, w: 1.1, sash: two }, { ...flat, y: [14.6, 19.5], lo: 15.4, hi: 17.45, w: 1.0, sash: two }, { ...flat, y: [19.5, 24.4], lo: 19.86, hi: 21.4, w: 0.94, sash: two }],
  members: [...placed(S, [['No10G', 0], ['No10C', 1], ['No10R', 2]]), { is: 'cornice', y: [4.86, 5.32], d: 0.28, under: 'none' }, { is: 'cornice', y: [9.4, 9.92], d: 0.3, under: 'none' }, { is: 'cornice', y: [19.2, 19.76], d: 0.3, under: 'teeth' }, { is: 'belt', y: [22.24, 22.46], d: 0.1 }, { is: 'belt', y: [22.56, 22.72], d: 0.14 }, { is: 'belt', y: [22.86, 23.08], d: 0.18, teeth: true }, { is: 'cornice', y: [23.12, 24.4], d: 0.92, under: 'corbels', step: 0.68, roof: 'metal#6b7174' }],
};
export const frontsE: FrontPlan[] = [N10, N13];
export const gonzagaE: Pieces = { gonzagaNo13G: no13G, gonzagaNo13C: no13C, gonzagaNo13W: no13W, gonzagaNo10G: no10G, gonzagaNo10C: no10C, gonzagaNo10R: no10R };
