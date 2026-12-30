import type { Mat, Part } from '../../heroes/iconicKit';
import { flying } from '../../landmarks/griechengasse/parts';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { hood } from './ringHegel';
import { archway, corbels, field, OAK, steps } from './ringPieces';
import { facing } from './ringSigns';
import { eaves, even, house, pipe } from './viertelKit';

/** Lanes round Singerstraße: Kumpfgasse 7 and 11, Singerstraße 21 to 25, Blutgasse 9, Grünangergasse 7; see photos.md. */

const IRB: Mat = 'iron#232527';

// ---------------------------------------------------------------- Kumpfgasse 7: white, courses between the windows, hoods in turn gable and bow over carved panels, a portal that reaches into the first floor

const W7: Mat = '#c9c8c3', W7b: Mat = '#d1d0cb', SD: Mat = 'sash#4b4540', A7 = [1.45, 4.0, 6.55], B7 = even(1.4, 27.95, 11);
const LIST7 = [[4.1, 8.0, 5.0, 7.0], [8.0, 12.9, 9.35, 11.6], [12.9, 16.8, 13.75, 15.6], [16.8, 20.3, 17.5, 19.15], [20.3, 24.5, 20.95, 22.5]] as const;
const white7 = (q: Part, xs: number[], turn: number, gate = -1): void => {
  for (const [i, x] of xs.entries()) {
    if (i !== gate) { for (const s of [-1, 1]) { q.box(W7b, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 5.0, 7.12, 0, 0.09, true); bracket(q, W7b, x + s * 0.56, 4.5, 4.86, 0, 0.24, 0.15); } q.box(W7b, x - 0.78, x + 0.78, 7.0, 7.2, 0, 0.09, true); q.prism(W7b, [[x - 0.1, 7.0], [x + 0.1, 7.0], [x + 0.14, 7.24], [x - 0.14, 7.24]], 0, 0.14); hood(q, W7b, W7, x, 7.1, 'slab', { half: 0.86, h: 0.18, out: 0.34, relief: false }); q.box(W7b, x - 0.92, x + 0.92, 4.86, 5.0, 0, 0.3, true); field(q, W7b, x - 0.42, x + 0.42, 4.52, 4.78, 0.03, 0.04); }
    q.box(W7b, x - 0.94, x + 0.94, 9.2, 9.36, 0, 0.2, true); field(q, W7b, x - 0.62, x + 0.62, 8.62, 9.16, 0.05, 0.06); stucco(q, W7b, x, 8.9, 0.85); for (const s of [-1, 1]) { q.box(W7b, x + s * 0.7 - 0.11, x + s * 0.7 + 0.11, 9.36, 11.75, 0, 0.1, true); bracket(q, W7b, x + s * 0.84, 11.15, 12.0, 0, 0.3, 0.17); } hood(q, W7b, W7, x, 11.62, (i + turn) % 2 ? 'gable' : 'bow', { half: 0.98, h: 0.3, out: 0.46 });
    for (const s of [-1, 1]) q.box(W7b, x + s * 0.68 - 0.09, x + s * 0.68 + 0.09, 13.75, 15.75, 0, 0.08, true); hood(q, W7b, W7, x, 15.65, 'slab', { half: 0.84, h: 0.14, out: 0.3, relief: false }); q.box(W7b, x - 0.88, x + 0.88, 13.6, 13.75, 0, 0.18, true); for (const s of [-1, 1]) bracket(q, W7b, x + s * 0.6, 13.3, 13.6, 0, 0.16, 0.13);
    for (const [lo, hi] of [[17.5, 19.15], [20.95, 22.5]]) { q.box(W7b, x - 0.84, x + 0.84, lo - 0.14, lo, 0, 0.17, true); for (const s of [-1, 1]) q.box(W7b, x + s * 0.68 - 0.09, x + s * 0.68 + 0.09, lo, hi + 0.1, 0, 0.07, true); q.box(W7b, x - 0.82, x + 0.82, hi + 0.08, hi + 0.22, 0, 0.13, true); }
  }
};
const crown7 = (q: Part, L: number): void => { corbels(q, W7b, 0.12, L - 0.12, 23.35, 23.85, 0.55, 0.6, 0.18); corbels(q, W7b, 0.1, L - 0.1, 7.62, 7.78, 0.16, 0.36, 0.14); eaves(q, L, 24.5, 0.82, 0.35, -0.7, 'metal#767b7d'); };
const low7 = (x: number): Hole => ({ x, w: 0.95, lo: 0.75, hi: 2.95, as: 'sash', m: 'sash#26282a', ring: 0, cols: 2, rows: 2, bars: true, deep: 0.18 }), over7 = (q: Part, x: number): void => { field(q, W7b, x - 0.62, x + 0.62, 3.2, 3.55, 0.035, 0.035); };
export const Ku7 = house({
  key: 'ku07', house: 'context-241', photos: ['commons:Haus-Kumpfgasse 9-01.jpg', 'commons:Wien 01 Kumpfgasse b.jpg'], top: 24.5, foot: 4.1, wall: W7, trim: W7b, base: W7, sashes: SD, ground: { foot: [0.7, 0.07, '#bdbcb7'] },
  sides: [
    { edges: [0], L: 7.97, x: A7, holes: A7.map(low7), draw: (q, L) => { white7(q, A7, 1); crown7(q, L); A7.forEach((x) => over7(q, x)); pipe(q, 0.14, 23.4); } },
    { edges: [1], L: 29.34, x: B7, rows: { 1: { bays: { 2: null } } },
      holes: [low7(B7[0]), low7(B7[1]), { x: B7[2], w: 1.7, lo: -1, hi: 3.7, as: 'door', m: OAK, light: 'glass', ring: 0.1, deep: 0.55 }, ...B7.slice(3, 7).map(low7), { x: (B7[7] + B7[8]) / 2, w: 3.3, lo: -1, hi: 3.05, as: 'none', open: true }, low7(B7[9]), low7(B7[10])],
      draw: (q, L) => {
        white7(q, B7, 0, 2); crown7(q, L); B7.forEach((x, i) => { if (![2, 7, 8].includes(i)) over7(q, x); });
        // garage: a deep frame, the gate far back
        const g = (B7[7] + B7[8]) / 2; q.box('metal#34373b', g - 1.65, g + 1.65, -0.6, 3.05, -1.0, -0.94); q.detail(0.1, () => { for (let v = 0.35; v < 3; v += 0.32) q.box('metal#2b2e31', g - 1.6, g + 1.6, v, v + 0.025, -0.94, -0.925); }); q.box(W7, g - 1.65, g + 1.65, 3.03, 3.05, -1.0, 0); for (const s of [-1, 1]) q.box(W7, g + s * 1.65 - 0.01, g + s * 1.65 + 0.01, -0.6, 3.05, -1.0, 0); for (const s of [-1, 1]) q.box(W7b, g + s * 1.83 - 0.18, g + s * 1.83 + 0.18, -0.6, 3.25, 0, 0.06, true); q.box(W7b, g - 2.01, g + 2.01, 3.05, 3.28, 0, 0.09, true); for (const s of [-1, 1]) field(q, W7b, g + s * 0.85 - 0.7, g + s * 0.85 + 0.7, 3.42, 3.66, 0.035, 0.035);
        // portal: flat pillars, a lintel, a carved field in place of the window and a bow over it
        const p = B7[2]; for (const s of [-1, 1]) { q.box(W7b, p + s * 1.12 - 0.2, p + s * 1.12 + 0.2, -0.6, 4.0, 0, 0.2, true); q.box(W7b, p + s * 0.98 - 0.13, p + s * 0.98 + 0.13, 4.7, 7.1, 0, 0.14, true); bracket(q, W7b, p + s * 1.12, 3.65, 4.25, 0, 0.42, 0.24); } q.box(W7b, p - 1.45, p + 1.45, 4.22, 4.46, 0, 0.5, true); q.box(W7b, p - 1.3, p + 1.3, 4.46, 4.7, 0, 0.36, true); field(q, W7b, p - 0.8, p + 0.8, 4.8, 6.9, 0.06, 0.08); for (const y of [5.25, 5.85, 6.45]) stucco(q, W7b, p, y, 1.05); q.detail(0.1, () => { q.ball(W7b, [p, 5.85, 0.1], [0.34, 0.44, 0.14], 9); q.ball(W7b, [p, 6.45, 0.1], [0.17, 0.2, 0.13], 8); }); hood(q, W7b, W7, p, 7.1, 'bow', { half: 1.18, h: 0.2, out: 0.5, relief: false });
        // white box of a lamp over the last windows but one, plate beside the door
        q.box('#d6d6d3', B7[9] - 0.55, B7[9] + 0.55, 3.38, 3.85, 0.05, 0.4, true); q.box('#5b5d5e', (B7[9] + B7[10]) / 2 - 0.24, (B7[9] + B7[10]) / 2 + 0.24, 1.75, 2.45, 0, 0.025); pipe(q, L - 0.12, 23.4);
        // the restaurant at the left end
        facing(q, 0.32, 0.25, 1.05, (k, l) => { k.box('#3b2320', 0, l, 3.0, 3.7, -0.07, 0, true); field(k, '#b79a5c', 0.05, l - 0.05, 3.05, 3.65, 0.006, 0.025); letters(k, '#d9c792', 'Santo', l / 2, 3.48, 0.17, 0.004, 0.8, 0.003, true); letters(k, '#d9c792', 'Spirito', l / 2, 3.23, 0.17, 0.004, 0.8, 0.003, true); }); q.box(IRB, 0.29, 0.35, 3.72, 3.76, 0, 1.32);
      } },
  ],
  rows: plainRow(LIST7, { w: 1.12, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.03 }, [{ deep: 0.05 }]),
  members: [{ is: 'cornice', y: [3.8, 4.15], d: 0.26, under: 'none' }, { is: 'cornice', y: [7.78, 8.15], d: 0.36, under: 'none' }, { is: 'belt', y: [8.45, 8.58], d: 0.16 }, { is: 'cornice', y: [12.95, 13.2], d: 0.22, under: 'none' }, { is: 'belt', y: [16.72, 16.9], d: 0.12 }, { is: 'belt', y: [20.2, 20.36], d: 0.12 }, { is: 'cornice', y: [23.85, 24.5], d: 0.8, under: 'none' }],
});

// ---------------------------------------------------------------- Kumpfgasse 11: white, windows in twos and threes between flat strips, thin ledges, a terrace with a rail before the upper storeys

const V: Mat = '#ced0d1', V2: Mat = '#d6d8d8', GF: Mat = '#8d8f90', DS: Mat = 'sash#d3d4d2', TR: Mat = 'metal#a9adb0';
const LIST11 = [[4.4, 7.95, 5.15, 6.9], [7.95, 11.5, 8.7, 10.45], [11.5, 15.05, 12.25, 14.0], [15.05, 18.6, 15.8, 17.55], [18.6, 23.4, 19.5, 21.7]] as const;
const group = (c: number[]): number[] => c.flatMap((x) => [x - 1.08, x, x + 1.08]);
const white11 = (q: Part, L: number, c: number[], half: number): void => {
  for (const x of c) for (const [i, [, , lo, hi]] of LIST11.slice(0, 4).entries()) {
    q.box(V2, x - half, x + half, lo - 0.12, lo, 0, 0.2, true); q.box(V2, x - half + 0.04, x + half - 0.04, lo - 0.28, lo - 0.12, 0, 0.1, true); q.box(V2, x - half, x + half, hi + 0.12, hi + 0.2, 0, 0.09, true); for (const s of [-0.54, 0.54]) q.box(V, x + s - 0.11, x + s + 0.11, lo, hi + 0.12, 0, 0.06, true);
    if (i < 3) { q.detail(0.1, () => field(q, V2, x - half, x + half, hi + 0.32, LIST11[i + 1][2] - 0.42, 0.018, 0.025)); }
  }
  const e = [0, ...c.slice(1).map((x, i) => (x + c[i]) / 2), L]; for (const x of e) q.box(V2, Math.max(0, x - 0.26), Math.min(L, x + 0.26), 4.55, 18.0, 0, 0.09, true);
  steps(q, V2, 0, L, 18.0, [[0.16, 0.14], [0.2, 0.3], [0.24, 0.46]]); q.box('metal#7d8285', 0, L, 18.6, 18.64, -0.02, 0.5); for (let i = 1; i < e.length; i++) { const a = e[i - 1] + 0.75, b = e[i] - 0.75; if (b > a) q.railing('iron#5f6467', a, b, 18.64, 0.85, 0.36, 0.11, 0.02); if (i < e.length - 1) q.box(V, e[i] - 0.72, e[i] + 0.72, 18.64, 19.4, 0.3, 0.44, true); }
  eaves(q, L, 23.4, 0.35, 0.25, -0.5, 'metal#767c80');
};
const plain11: Hole = { x: 0, w: 1, lo: 0.5, hi: 3.1, as: 'glazed', kind: 'generic2', m: 'metal#2c2f31', ring: 0 };
const C0 = even(2.35, 6.95, 2), C2 = even(2.2, 22.5, 6);
export const Ku11 = house({
  key: 'ku11', house: 'context-253', photos: ['commons:Haus-Kumpfgasse 9-01.jpg'], top: 23.4, foot: 4.4, wall: V, trim: V2, base: GF, sashes: DS, ground: { foot: [0.5, 0.05, '#77797a'] },
  sides: [
    { edges: [0], L: 9.3, x: group(C0), holes: [{ ...plain11, x: 2.35, w: 3.2 }, { ...plain11, x: 6.9, w: 3.2 }], draw: (q, L) => { white11(q, L, C0, 1.62); q.box('#a6a8a8', 0, L, 3.35, 4.1, 0, 0.1, true); } },
    { edges: [1], L: 0.9, x: [], draw: (q, L) => { eaves(q, L, 23.4, 0.35, 0.25, -0.5, 'metal#767c80'); } },
    { edges: [2], L: 24.7, x: group(C2), holes: [{ ...plain11, x: C2[0], w: 3.1 }, { ...plain11, x: C2[1], w: 3.1 }, { x: C2[2], w: 1.9, lo: -1, hi: 3.05, as: 'door', m: 'metal#33373a', light: 'glass', ring: 0, deep: 0.6 }, { ...plain11, x: C2[3], w: 3.1, lo: 0.9 }, { ...plain11, x: C2[4], w: 3.1, lo: 0.9 }, { x: C2[5], w: 2.5, lo: -1, hi: 3.0, as: 'door', m: 'metal#474c4f', ring: 0, deep: 0.35 }], draw: (q, L) => { white11(q, L, C2, 1.62); q.box('#a6a8a8', 0, L, 3.35, 4.1, 0, 0.1, true); q.box('#a6a8a8', C2[2] - 1.35, C2[2] + 1.35, 3.12, 3.3, 0, 0.75, true); pipe(q, L - 0.12, 23.0); } },
  ],
  rows: plainRow(LIST11, { w: 0.82, frame: 0, sash: [1, 1], sill: false }, [{}, {}, {}, {}, { w: 0.95, wall: TR, sash: [1, 1] }]),
  members: [{ is: 'cornice', y: [4.1, 4.42], d: 0.24, under: 'none' }, { is: 'cornice', y: [23.05, 23.4], d: 0.35, under: 'none' }],
});
export const Ku11b = house({
  key: 'ku11b', house: 'context-255', photos: ['commons:Haus-Kumpfgasse 9-01.jpg'], top: 25.6, foot: 4.4, wall: V, trim: V2, base: GF, sashes: DS, ground: { foot: [0.5, 0.05, '#77797a'] },
  sides: [{ edges: [0], L: 7.25, x: [1.7, 3.62, 5.54], holes: [{ ...plain11, x: 2.0, w: 2.4, lo: 0.9 }, { x: 5.2, w: 2.4, lo: -1, hi: 3.0, as: 'door', m: 'metal#474c4f', ring: 0, deep: 0.35 }], draw: (q, L) => { for (const [, , lo] of [...LIST11.slice(0, 4), [0, 0, 19.3], [0, 0, 22.5]]) q.box(V2, 0.9, L - 0.9, (lo as number) - 0.13, lo as number, 0, 0.16, true); q.box('#a6a8a8', 0, L, 3.35, 4.1, 0, 0.1, true); eaves(q, L, 25.6, 0.35, 0.25, -0.5, 'metal#767c80'); } }],
  rows: plainRow([...LIST11.slice(0, 4), [18.6, 21.9, 19.3, 21.0], [21.9, 25.6, 22.5, 24.2]], { w: 1.05, frame: 0, sash: [2, 1], sill: false }),
  members: [{ is: 'cornice', y: [4.1, 4.42], d: 0.24, under: 'none' }, { is: 'cornice', y: [25.2, 25.6], d: 0.35, under: 'none' }],
});

// ---------------------------------------------------------------- Singerstraße 21 to 25: grey plaster, wide windows in metal frames that stand out, boxes of shutters, the first floor and the shops in one between piers of dark marble

const G2: Mat = '#a9a9a6', FR: Mat = 'metal#c3c5c5', MB: Mat = '#77797b', MB2: Mat = '#85878a', SG: Mat = 'sash#c3c5c4';
const LIST21 = [[4.0, 7.5, 4.55, 6.75], [7.5, 11.0, 8.35, 10.1], [11.0, 14.5, 11.85, 13.6], [14.5, 18.0, 15.35, 17.1], [18.0, 21.5, 18.85, 20.6], [21.5, 25.5, 22.35, 24.1]] as const;
const grey21 = (q: Part, L: number, xs: number[], w: number, piers = true): void => {
  for (const x of xs) for (const [i, [, , lo, hi]] of LIST21.entries()) {
    const a = x - w / 2, b = x + w / 2; q.box(FR, a - 0.07, a, lo - 0.05, hi + 0.36, -0.1, 0.09, true); q.box(FR, b, b + 0.07, lo - 0.05, hi + 0.36, -0.1, 0.09, true); q.box(FR, a - 0.07, b + 0.07, lo - 0.09, lo, -0.05, 0.13, true); q.box('metal#b5b7b7', a, b, hi, hi + 0.3, -0.06, 0.05, true); q.box(FR, a - 0.07, b + 0.07, hi + 0.3, hi + 0.37, -0.05, 0.12, true); q.detail(0.1, () => { for (const y of [hi + 0.08, hi + 0.16, hi + 0.24]) q.box('metal#8b8e8f', a, b, y, y + 0.012, 0.05, 0.056); });
    // blind, half way down in some windows
    const k = Math.floor((x * 7.3 + i * 3.1) % 5); if (k < 2) q.box('metal#c0c1be', a + 0.06, b - 0.06, hi - 0.35 - k * 0.3, hi, -0.13, -0.09);
  }
  const e = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L]; if (piers) for (const [i, x] of e.entries()) { const u = i === 0 ? 0 : x - 0.2, v = i === e.length - 1 ? L : x + 0.2, half = (xs[1] - xs[0] - w) / 2 - 0.09; const l = i === 0 ? 0 : i === e.length - 1 ? L - Math.min(0.75, half * 2) : x - half, r = i === 0 ? Math.min(0.75, xs[0] - w / 2 - 0.08) : i === e.length - 1 ? L : x + half; q.box(MB, l, r, -0.6, 7.12, 0, 0.05, true); q.detail(0.1, () => { for (const y of [1.35, 2.75, 4.15, 5.55]) q.box('#5b5d5f', l, r, y, y + 0.012, 0.05, 0.053); q.box(MB2, u, u + 0.03, 0, 7.1, 0.05, 0.053); q.box(MB2, v - 0.03, v, 0, 7.1, 0.05, 0.053); }); }
  q.box(G2, 0, L, 7.12, 7.3, 0, 0.06, true); q.box('metal#8d9193', 0, L, 25.38, 25.5, -0.35, 0.1, true);
};
const S21 = even(1.75, 23.95, 8), R21 = even(1.7, 21.8, 7), K21 = even(1.7, 8.0, 3), W21 = 2.2;
const shop21 = (x: number, kind: Hole['kind'] = 'generic', o: Partial<Hole> = {}): Hole => ({ x, w: W21 + 0.1, lo: 0.28, hi: 3.1, as: 'glazed', kind, m: 'metal#c3c5c5', ring: 0, cols: 2, ...o });
const board = (q: Part, x: number, m: Mat, ink?: Mat, s?: string): void => { q.box(m, x - 1.12, x + 1.12, 3.14, 4.02, 0, 0.09, true); q.box(FR, x - 1.17, x + 1.17, 4.02, 4.1, 0, 0.12, true); q.box(FR, x - 1.17, x + 1.17, 3.08, 3.14, 0, 0.12, true); if (s && ink) letters(q, ink, s, x, 3.58, 0.3, 0.092, 2.0, 0.006, false); };
export const Si21 = house({
  key: 'si21', house: 'context-243', photos: ['commons:Wien 01 Singerstraße a.jpg', 'commons:Wien 01 Riemergasse a.jpg'], top: 25.5, foot: 4.0, wall: G2, trim: G2, base: G2, sashes: SG, ground: { foot: [0.28, 0.06, '#6e7072'] },
  sides: [
    { edges: [13], L: 9.74, x: K21, holes: [shop21(K21[0]), shop21(K21[1]), { x: K21[2], w: 1.5, lo: -1, hi: 3.0, as: 'door', m: 'metal#8b8f91', light: 'glass', ring: 0, deep: 0.35 }], draw: (q, L) => { grey21(q, L, K21, W21); for (const x of K21) board(q, x, '#8b8f92'); pipe(q, 0.12, 25.2); } },
    { edges: [14, 15], L: 25.7, x: S21, holes: S21.map((x, i) => i === 3 ? { x, w: 1.9, lo: -1, hi: 3.05, as: 'door', m: 'metal#8b8f91', light: 'glass', ring: 0, deep: 0.5 } as Hole : shop21(x, i > 5 ? 'hair' : i < 3 ? 'home' : 'generic')),
      draw: (q, L) => { grey21(q, L, S21, W21); S21.forEach((x, i) => { if (i === 7 || i === 6) board(q, x, '#6d7275', '#2b2d2f', i === 7 ? 'HAIR COUTURE' : 'Josef Winkler'); else board(q, x, i === 3 ? '#a4a7a8' : '#8b8f92'); }); q.box('#a4a7a8', S21[3] - 1.3, S21[3] + 1.3, 3.0, 3.12, 0, 0.9, true); } },
    { edges: [16], L: 3.13, x: [], draw: (q, L) => { q.box('metal#8d9193', 0, L, 25.38, 25.5, -0.35, 0.1, true); } },
    { edges: [17], L: 0.89, x: [] },
    { edges: [18], L: 3.39, x: [1.7], holes: [{ x: 1.7, w: 2.0, lo: -1, hi: 3.05, as: 'door', m: 'metal#8b8f91', light: 'glass', ring: 0, deep: 0.35 }], draw: (q, L) => { grey21(q, L, [1.7], W21, false); } },
    { edges: [19], L: 2.74, x: [], draw: (q, L) => { q.box('metal#8d9193', 0, L, 25.38, 25.5, -0.35, 0.1, true); q.box(MB, L - 0.6, L, -0.6, 7.12, 0, 0.05, true); } },
    { edges: [20], L: 23.52, x: R21, holes: R21.map((x, i) => i === 6 ? { x, w: 1.9, lo: -1, hi: 3.05, as: 'door', m: 'metal#8b8f91', light: 'glass', ring: 0, deep: 0.5 } as Hole : shop21(x, i < 4 ? 'cafe' : 'generic')),
      draw: (q, L) => { grey21(q, L, R21, W21); for (const [i, x] of R21.entries()) board(q, x, i < 4 ? '#8b8f92' : i === 6 ? '#a4a7a8' : '#8b8f92'); pipe(q, L - 0.12, 25.2); } },
  ],
  rows: plainRow(LIST21, { w: W21, frame: 0, sash: [3, 1], sill: false }),
  members: [{ is: 'cornice', y: [25.0, 25.5], d: 0.14, under: 'none' }],
});

// ---------------------------------------------------------------- Blutgasse 9: the lane side of the Kleiner Fähnrichshof, cream plaster gone grey, courses below, ledges of sheet metal over tall windows, sunk fields between them

const CB: Mat = '#c4beb0', CB2: Mat = '#cbc5b7', WB: Mat = 'sash#d5d2c8', TIN: Mat = 'metal#5d615f', BLX = [1.55, 4.5, 7.25, 10.0, 12.75, 15.5, 18.2, 20.75], SBX = [1.75, 5.0, 8.3];
const LISTB = [[4.0, 8.1, 5.0, 7.15], [8.1, 11.9, 9.15, 11.0], [11.9, 15.3, 12.75, 14.3], [15.3, 19.1, 15.95, 17.35]] as const;
const lane = (q: Part, L: number, xs: number[]): void => {
  for (const x of xs) for (const [i, [, , lo, hi]] of LISTB.entries()) {
    const w = 0.55; for (const s of [-1, 1]) q.box(CB2, x + s * (w + 0.1) - 0.09, x + s * (w + 0.1) + 0.09, lo, hi + 0.12, 0, 0.07, true); q.box(CB2, x - w - 0.18, x + w + 0.18, hi, hi + 0.16, 0, 0.07, true); q.box(CB2, x - w - 0.26, x + w + 0.26, lo - 0.13, lo, 0, 0.19, true); q.box(TIN, x - w - 0.28, x + w + 0.28, lo, lo + 0.02, 0, 0.21);
    if (i < 2) field(q, CB2, x - w - 0.12, x + w + 0.12, lo - 0.72, lo - 0.2, 0.05, 0.07); if (i === 1) q.detail(0.1, () => { q.ball(CB2, [x, lo - 0.46, 0.02], [0.24, 0.11, 0.05], 8); for (const s of [-1, 1]) q.arc(CB2, x + s * 0.36, lo - 0.46, 0.06, 0.1, 0, 0.04, 0, Math.PI * 2, 8); });
    if (i === 0) for (const s of [-1, 1]) { bracket(q, CB2, x + s * (w + 0.1), hi + 0.1, hi + 0.48, 0, 0.26, 0.17); q.detail(0.1, () => { for (const t of [-0.04, 0.04]) q.box('#8f897c', x + s * (w + 0.1) + t - 0.01, x + s * (w + 0.1) + t + 0.01, hi - 0.3, hi + 0.08, 0.07, 0.075); }); }
    const y = hi + (i === 0 ? 0.46 : i === 1 ? 0.3 : 0.22), d = [0.4, 0.34, 0.26, 0.2][i]; q.box(CB2, x - w - 0.26, x + w + 0.26, y - 0.1, y, 0, d * 0.6, true); q.box(CB2, x - w - 0.36, x + w + 0.36, y, y + 0.12, 0, d, true); q.box(TIN, x - w - 0.38, x + w + 0.38, y + 0.12, y + 0.15, 0, d + 0.02);
  }
  q.box(TIN, 0, L, 4.0, 4.03, 0, 0.3); eaves(q, L, 19.1, 0.6, 0.3, -0.7, 'metal#6a6e6c');
};
/** buttress arches over the lane, on piers from the ledge up; one low arch under the first of them */
const arches = (q: Part): void => {
  for (const [x, w, y] of [[11.38, 3.42, 9.7], [14.13, 3.28, 9.6], [16.86, 3.14, 9.5]] as const) { flying(q, [x, 0], [x, w], 0.5, y, 1.15, CB2); q.box(CB2, x - 0.25, x + 0.25, 4.03, y, -0.02, 0.32, true); q.box(CB2, x - 0.25, x + 0.25, 4.03, y, w - 0.32, w, true); }
  flying(q, [11.38, 0], [11.38, 3.42], 0.6, 2.85, 0.95, CB2); q.box(CB2, 11.08, 11.68, -0.6, 2.85, -0.02, 0.3, true); q.box(CB2, 11.08, 11.68, -0.6, 2.85, 3.14, 3.42, true);
};
export const Bl9 = house({
  key: 'bl09', house: 'r2253271', photos: ['commons:Blutgasse 9.jpg', 'commons:Faehnrichshof1.jpg'], top: 19.1, foot: 4.0, wall: CB, trim: CB2, base: CB, sashes: WB, ground: { course: 0.52, len: 60, deep: 0.035, from: 0.75, to: 3.5, foot: [0.6, 0.04, '#8f8d86'] },
  sides: [
    { edges: [8, 7], L: 22.07, x: BLX, holes: [{ x: 1.75, w: 1.45, lo: 0.95, hi: 2.75, as: 'sash', m: WB, ring: 0.16, out: 0.05, cols: 2, rows: 2, bars: true }, { x: 5.1, w: 1.05, lo: -1, hi: 3.0, arch: true, as: 'door', m: 'sash#3b3029', light: 'glass', ring: 0.2, deep: 0.4 }, { x: 7.5, w: 0.42, lo: 1.55, hi: 2.35, as: 'sash', m: WB, ring: 0.13, cols: 1, bars: true }, { x: 10.0, w: 0.95, lo: 1.1, hi: 2.7, as: 'sash', m: WB, ring: 0.13, cols: 2, rows: 2 }, { x: 12.75, w: 0.95, lo: 1.1, hi: 2.7, as: 'sash', m: WB, ring: 0.13, cols: 2, rows: 2 }, { x: 15.5, w: 0.95, lo: 1.1, hi: 2.7, as: 'sash', m: WB, ring: 0.13, cols: 2, rows: 2, bars: true }, { x: 19.4, w: 1.2, lo: 1.0, hi: 2.75, as: 'sash', m: WB, ring: 0.14, cols: 2, rows: 2, bars: true }],
      draw: (q, L) => { lane(q, L, BLX); arches(q); archway(q, '#bdb6a6', 5.1, 1.05, 3.0, { rim: 0.2, d: 0.1, impost: 0.12, key: 0.2 }); q.box('#b3aea2', 4.35, 5.85, -0.6, 0.12, 0, 0.62, true); q.box('#b3aea2', 4.45, 5.75, 0.12, 0.26, 0, 0.32, true); q.box('#cfccc2', 6.25, 6.62, 2.35, 2.62, 0, 0.03); q.box('metal#8d8f8c', 6.4, 6.58, 1.35, 1.62, 0, 0.04); pipe(q, 17.25, 18.4); q.detail(0.08, () => { for (const x of [2.2, 14]) { q.box('#77756e', x, x + 0.6, 0.12, 0.42, 0, 0.05); for (let k = 0; k < 7; k++) q.box('#3f3e3a', x + 0.06 + k * 0.075, x + 0.09 + k * 0.075, 0.16, 0.38, 0.05, 0.053); } }); } },
    { edges: [6], L: 0.85, x: [], draw: (q, L) => { eaves(q, L, 19.1, 0.6, 0.3, -0.7, 'metal#6a6e6c'); q.box(TIN, 0, L, 4.0, 4.03, 0, 0.3); } },
    { edges: [5], L: 10.22, x: SBX, holes: [{ x: 1.75, w: 1.15, lo: 1.0, hi: 2.8, as: 'sash', m: WB, ring: 0.14, cols: 2, rows: 2, bars: true }, { x: 5.0, w: 1.6, lo: -1, hi: 3.15, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.45 }, { x: 8.3, w: 1.15, lo: 1.0, hi: 2.8, as: 'sash', m: WB, ring: 0.14, cols: 2, rows: 2, bars: true }], draw: (q, L) => { lane(q, L, SBX); archway(q, '#bdb6a6', 5.0, 1.6, 3.15, { rim: 0.22, d: 0.1, impost: 0.14, key: 0.24 }); pipe(q, L - 0.12, 18.4); } },
  ],
  rows: plainRow(LISTB, { w: 1.1, frame: 0, sash: [2, 3], sill: false }),
  members: [{ is: 'cornice', y: [3.72, 4.0], d: 0.28, under: 'none' }, { is: 'belt', y: [7.98, 8.08], d: 0.05 }, { is: 'cornice', y: [18.3, 19.1], d: 0.58, under: 'none' }],
});

// ---------------------------------------------------------------- Grünangergasse 7: blue-grey plaster with white-grey trim, courses at the foot, gables on small brackets over the second row

const BG: Mat = '#9a9ea6', BG2: Mat = '#b9bbbd', WG: Mat = 'sash#d8d8d4', LISTG = [[5.0, 8.8, 5.75, 7.65], [8.8, 12.7, 9.75, 11.6], [12.7, 16.4, 13.55, 15.25], [16.4, 20.3, 17.05, 18.55]] as const;
const blue = (q: Part, L: number, xs: number[], top = 20.3): void => {
  for (const x of xs) for (const [i, [, , lo, hi]] of LISTG.entries()) {
    for (const s of [-1, 1]) q.box(BG2, x + s * 0.66 - 0.11, x + s * 0.66 + 0.11, lo, hi + 0.14, 0, 0.08, true); q.box(BG2, x - 0.77, x + 0.77, hi, hi + 0.2, 0, 0.08, true); q.box(BG2, x - 0.86, x + 0.86, lo - 0.13, lo, 0, 0.18, true); if (i === 1) { hood(q, BG2, BG, x, hi + 0.08, 'gable', { half: 0.86, h: 0.12, out: 0.32, relief: false }); } else if (i === 2) { q.box(BG2, x - 0.9, x + 0.9, hi + 0.26, hi + 0.38, 0, 0.24, true); } else if (i === 0) q.box(BG2, x - 0.84, x + 0.84, hi + 0.2, hi + 0.3, 0, 0.16, true);
  }
  eaves(q, L, top, 0.6, 0.3, -0.7, 'metal#6c7174');
};
const G7: Hole = { x: 0, w: 1.0, lo: 1.1, hi: 3.0, as: 'sash', m: WG, ring: 0.13, cols: 2, rows: 2 };
export const Gr7 = house({
  key: 'gr07', house: 'w169186431', photos: ['commons:Grünangergasse 3-5.jpg'], top: 20.3, foot: 5.0, wall: BG, trim: BG2, base: BG, sashes: WG, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.9, to: 4.6, foot: [0.8, 0.06, '#7f8287'] },
  sides: [
    { edges: [5], L: 9.15, x: [1.7, 4.55, 7.4], holes: [{ x: 2.3, w: 2.1, lo: 0.35, hi: 3.0, as: 'glazed', kind: 'beauty', m: WG, ring: 0.12, cols: 2 }, { x: 5.0, w: 1.25, lo: -1, hi: 3.15, as: 'door', m: OAK, light: 'glass', ring: 0.14, deep: 0.4 }, { ...G7, x: 7.4 }], draw: (q, L) => { blue(q, L, [1.7, 4.55, 7.4]); letters(q, '#e2e1dc', 'Nageldesign', 2.3, 3.45, 0.24, 0.03, 1.9, 0.02, false); pipe(q, 0.12, 19.6); } },
    { edges: [4], L: 12.39, x: [1.9, 4.75, 7.6, 10.5], holes: [1.9, 4.75, 7.6, 10.5].map((x) => ({ ...G7, x, bars: true })), draw: (q, L) => { blue(q, L, [1.9, 4.75, 7.6, 10.5]); } },
    { edges: [3], L: 4.42, x: [2.2], holes: [{ ...G7, x: 2.2, bars: true }], draw: (q, L) => { blue(q, L, [2.2]); } },
  ],
  rows: plainRow(LISTG, { w: 1.1, frame: 0, sash: [2, 2], sill: false }),
  members: [{ is: 'cornice', y: [4.62, 5.0], d: 0.24, under: 'none' }, { is: 'belt', y: [8.72, 8.88], d: 0.12 }, { is: 'belt', y: [16.3, 16.44], d: 0.1 }, { is: 'cornice', y: [19.6, 20.3], d: 0.58, under: 'none' }],
});
