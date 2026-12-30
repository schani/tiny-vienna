import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { balcony } from './bayKit';
import { hanging } from './franziskanerLanes';
import { letters, type Hole } from './herrengassePieces';
import { hem } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { even, house, same, shops } from './viertelKit';

/** Corner houses of Schellinggasse, Fichtegasse and Seilerstätte, and Schulerstraße 5, after photographs. */

const WHITE: Mat = 'sash#dcd9d1', DARK: Mat = 'sash#35322f';

// ---------------------------------------------------------------- Seilerstätte 22: white, four fluted pilasters under a flat bow, gable over the whole width

const CALM: Mat = '#cfcdc7', CALM2: Mat = '#d7d5cf', X22 = even(2.0, 25.2, 9), BRICKRED: Mat = '#7c4339', BOTTLE: Mat = 'sash#26352f';
export const SE22 = house({
  key: 'sl22', house: 'w186463785', photos: ['commons:Seilerstätte 22.jpg'],
  top: 23.8, foot: 4.9, wall: CALM, trim: CALM2, sashes: WHITE, ground: { foot: [0.9, 0.04, '#8f9094'] },
  sides: [{
    edges: [1], names: [[3.5, 'Die Wiener Friseure', 'hair'], [21.2, 'Bonartes', 'art']], L: 27.2, x: X22, bays: shops([X22[2], X22[3], X22[5], X22[6]], { w: 1.8, hi: 3.9, lo: 0.7, kind: 'generic', n: 1, m: BOTTLE }),
    holes: [...same<Hole>([X22[1], X22[7]], { w: 2.2, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#4a3327', light: 'glass', ring: 0 }), { x: X22[4], w: 2.5, lo: -1, hi: 4.1, arch: true, as: 'door', m: 'sash#543a2a', light: 'glass', ring: 0 }, ...same<Hole>([X22[0], X22[8]], { w: 1.3, lo: 1.0, hi: 3.6, as: 'sash', m: BOTTLE, cols: 2, rows: 3, ring: 0.06 })],
    draw: (q, L) => {
      const S = CALM2, c = X22[4]; for (const [x, w, hi] of [[X22[1], 2.2, 4.0], [X22[7], 2.2, 4.0], [c, 2.5, 4.1]] as const) hem(q, BRICKRED, { x, w, lo: 0, hi, rise: w / 2 }, 0, 0.3, 0.14);
      // order of four pilasters with its flat bow
      for (const v of [-4.35, -1.62, 1.62, 4.35]) { const x = c + v; q.box(S, x - 0.52, x + 0.52, 0.9, 1.4, 0, 0.42, true); q.box(S, x - 0.44, x + 0.44, 1.4, 8.6, 0, 0.32, true); q.detail(0.08, () => { for (let k = -3; k <= 3; k++) q.box(CALM, x + k * 0.115 - 0.028, x + k * 0.115 + 0.028, 1.6, 8.4, 0.32, 0.35); }); q.box(S, x - 0.55, x + 0.55, 8.6, 9.05, 0, 0.42, true); for (const s of [-1, 1]) q.arc(S, x + s * 0.42, 8.72, 0.06, 0.2, 0.3, 0.48, 0, Math.PI * 2, 11); }
      q.box(S, c - 5.1, c + 5.1, 9.05, 9.4, 0, 0.75, true); const o = Array.from({ length: 15 }, (_, i): Pt2 => { const t = -1 + i / 7; return [c + t * 5.2, 9.4 + (1 - t * t) * 1.55]; }); q.prism(CALM, [[c - 5.1, 9.35], [c + 5.1, 9.35], ...[...o].reverse()], 0, 0.42); for (let i = 0; i + 1 < o.length; i++) q.on([o[i][0], 0], [o[i + 1][0], 0], (p, l) => { const [a, b] = [o[i][1], o[i + 1][1]]; p.prism(S, [[-0.02, a], [l + 0.02, b], [l + 0.02, b + 0.24], [-0.02, a + 0.24]], 0, 0.82); });
      // arms with trophies between door and window, strips of leaves beside it
      q.box(S, c - 1.0, c + 1.0, 4.5, 5.75, 0, 0.08); stucco(q, S, c, 5.1, 1.6); q.ball('metal#b08f4c', [c, 5.15, 0.16], [0.34, 0.5, 0.14], 9); mask(q, 'metal#b08f4c', c, 5.6, 0.2, 0.3); q.detail(0.1, () => { for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) q.limb(S, [c + s * 0.3, 4.75, 0.12], [c + s * (0.75 + k * 0.08), 4.9 + k * 0.28, 0.12], 0.035, 0.025, 5); for (let y = 6.0; y < 8.6; y += 0.3) { q.ball(S, [c + s * 1.0, y, 0.05], [0.13, 0.12, 0.05], 6); q.ball(S, [c + s * 1.0 + 0.1 * (Math.round(y * 10) % 2 ? 1 : -1), y + 0.15, 0.05], [0.07, 0.07, 0.04], 5); } } });
      q.box(CALM, 0, L, 13.0, 13.9, 0, 0.05); q.detail(0.1, () => { for (let v = 0.2; v < L; v += 0.4) { q.ball(S, [v, 13.05, 0.06], [0.13, 0.08, 0.05], 5); q.ball(S, [v, 13.85, 0.06], [0.13, 0.08, 0.05], 5); } });
      // gable
      const h = 4.6; q.prism(CALM, [[0, 23.6], [L, 23.6], [L / 2, 23.6 + h]], -0.4, 0.02); for (const s of [-1, 1]) { const a: Pt2 = [L / 2 + s * (L / 2 + 0.5), 23.45], b: Pt2 = [L / 2, 23.6 + h]; const u: Pt2[] = [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 0.42], [a[0], a[1] + 0.42]]; q.prism(S, s > 0 ? u : [...u].reverse(), -0.6, 0.62); const n = 40; q.detail(0.1, () => { for (let k = 1; k < n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; q.box(S, x - 0.09, x + 0.09, y - 0.26, y - 0.02, 0.02, 0.3); } }); } q.box(S, 0, L, 23.3, 23.5, 0, 0.16);
    },
  }],
  rows: plainRow([[4.9, 9.2, 5.9, 8.2], [9.2, 13.0, 10.2, 12.3], [13.0, 17.4, 14.6, 16.4], [17.4, 23.8, 18.6, 20.2]], { w: 1.35, frame: 0.05, sash: [3, 4] }, [{ bays: { 1: { lo: 5.9 } } }, { bays: { 3: { lo: 11.1, hi: 12.4 }, 4: { lo: 11.4, hi: 12.4 }, 5: { lo: 11.1, hi: 12.4 } } }]),
  members: [{ is: 'belt', y: [12.86, 13.04], d: 0.1 }, { is: 'belt', y: [13.86, 14.02], d: 0.1 }],
});

// ---------------------------------------------------------------- Schulerstraße 5: beige ashlar over a black ground floor with oval windows

const FAWN: Mat = '#c4b9a8', FAWN2: Mat = '#ccc2b3', SOOT: Mat = '#2b2a2b', SILVER: Mat = 'metal#a9abad', X5 = even(2.4, 17.5, 6), X5s = [2.0, 5.0, 8.0, 11.0, 14.0, 17.0, 20.0, 23.0, 26.0, 30.3, 31.6];
const skirt = (q: Part, L: number, xs: number[], doors: number[] = []): void => { let from = 0; for (const d of doors) { q.box(SOOT, from, d - 1.12, -0.6, 4.15, 0, 0.03); q.box(SOOT, d - 1.12, d + 1.12, 2.9, 4.15, 0, 0.03); from = d + 1.12; } q.box(SOOT, from, L, -0.6, 4.15, 0, 0.03); q.detail(0.1, () => { for (let v = 0.9; v < L; v += 0.9) if (!doors.some((d) => Math.abs(d - v) < 1.2)) q.box('#1f1e1f', v - 0.008, v + 0.008, 0, 4.1, 0.03, 0.034); q.box('#1f1e1f', 0, L, 3.49, 3.51, 0.03, 0.034); }); q.box('#d0cfcb', 0, L, 4.15, 5.05, 0, 0.12); q.box(FAWN2, 0, L, 5.05, 5.2, 0, 0.18, true); q.box(FAWN, 0, L, 5.2, 6.15, 0, 0.05); q.detail(0.1, () => { for (const x of xs) { for (const y of [5.32, 6.0]) q.box(FAWN2, x - 0.75, x + 0.75, y - 0.04, y + 0.04, 0.05, 0.09); for (let k = -3; k <= 3; k++) q.arc('#a3947e', x + k * 0.21, 5.66, 0.05, 0.11, 0.05, 0.09, 0, Math.PI * 2, 8); } for (let i = 1; i < xs.length; i++) { const x = (xs[i] + xs[i - 1]) / 2; if (xs[i] - xs[i - 1] > 2) { q.arc('#857762', x, 5.66, 0.1, 0.2, 0.05, 0.1, 0, Math.PI * 2, 10); } } }); };
const oval = (q: Part, x: number): void => { const e = (r: number): Pt2[] => Array.from({ length: 22 }, (_, i): Pt2 => { const a = (i * Math.PI) / 11; return [x + Math.cos(a) * 0.46 * r, 2.35 + Math.sin(a) * 1.15 * r]; }); q.prism('#1a1a1b', e(1.12), 0.03, 0.09); q.prism('#33414a', e(1), 0.09, 0.095); };
export const SU5 = house({
  key: 'su05', house: 'r1541740', photos: ['commons:Haus-Schulerstraße 5-01.jpg'],
  top: 23.1, foot: 6.2, wall: FAWN, trim: FAWN2, base: SOOT, sashes: DARK,
  sides: [
    { edges: [0], L: 34.1, x: X5s, holes: [{ x: 31.0, w: 2.2, lo: -1, hi: 2.9, as: 'door', m: 'sash#1d1c1d', light: 'glass', ring: 0 }, { x: 12.5, w: 2.2, lo: -1, hi: 2.9, as: 'door', m: 'sash#1d1c1d', light: 'glass', ring: 0 }], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { bays: { 9: { w: 1.1, sashes: WHITE, head: 'none' as const }, 10: { w: 1.1, sashes: WHITE, head: 'none' as const } } }])), draw: (q, L) => { skirt(q, L, X5s, [12.5, 31.0]); for (const x of [2.0, 5.0, 8.0, 17.0, 20.0, 23.0, 26.0]) oval(q, x); letters(q, SILVER, 'INDIE', 31.0, 3.5, 0.95, 0.05, 4.0, 0.06, true); for (const y of [9.6, 14.05, 18.0]) { q.box(FAWN2, 29.5, 32.4, y, y + 0.28, 0, 0.12); q.box(FAWN2, 29.3, 32.6, y + 0.28, y + 0.46, 0, 0.32, true); } } },
    { edges: [10], L: 19.3, x: X5, draw: (q, L) => { skirt(q, L, X5); for (const x of X5.slice(0, 6)) oval(q, x); q.box('#9a9184', 0.75, 1.5, 2.4, 4.0, 0.03, 0.06); q.arc('#33414a', 1.12, 3.2, 0.16, 0.26, 0.06, 0.08, 0, Math.PI * 2, 14); q.on([3.9, 0.15], [3.9, 1.0], (p, l) => { p.box('#232324', 0, l, 4.55, 7.0, -0.09, 0.09, true); 'INDIE'.split('').forEach((c, i) => { for (const [s, d] of [[1, 0.095], [-1, 0]] as const) if (s > 0) letters(p, SILVER, c, l / 2, 6.72 - i * 0.47, 0.4, d, 0.5, 0.02, false); }); }); } },
  ],
  rows: plainRow([[6.2, 10.4, 6.4, 9.2], [10.4, 14.75, 11.25, 13.7], [14.75, 18.7, 15.4, 17.7], [18.7, 23.1, 19.3, 21.2]], { w: 1.15, frame: 0.12, sash: [2, 3], face: 'joints', course: 0.42 }, [{ head: 'slab', frieze: 0.3, out: 0.28, sill: false }, { head: 'slab', frieze: 0.24, out: 0.26 }, { head: 'slab', frieze: 0.18, out: 0.22 }, {}]),
  members: [{ is: 'cornice', y: [10.2, 10.75], d: 0.26, under: 'none' }, { is: 'belt', y: [14.6, 14.8], d: 0.1 }, { is: 'belt', y: [18.55, 18.75], d: 0.1 }, { is: 'cornice', y: [22.1, 23.12], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- Seilerstätte 19 (Fichtegasse 2): white, storeys of joints below, masks and sprays over the windows above

const PAPER: Mat = '#cdcbc4', PAPER2: Mat = '#d5d3cc', X19f = [1.7, 4.8, 7.9, 11.0, 14.1, 17.2, 22.6], X19s = even(2.6, 17.9, 7), GRAPH: Mat = 'metal#3f4143';
const spray = (q: Part, m: Mat, x: number, y: number): void => { bowHood(q, m, x, y, 0.95, 0.42); mask(q, m, x, y + 0.5, 0.1, 0.42); };
const upper19 = (q: Part, L: number, xs: number[]): void => { for (const x of xs) { spray(q, PAPER2, x, 11.75); spray(q, PAPER2, x, 15.95); q.detail(0.1, () => stucco(q, PAPER2, x, 19.95, 0.9)); for (const y of [8.75, 13.35]) { q.box(PAPER2, x - 0.8, x + 0.8, y - 0.35, y + 0.35, 0, 0.07); stucco(q, PAPER2, x, y, 0.7); } } q.detail(0.12, () => { for (let v = 0.6; v < L; v += 1.1) stucco(q, PAPER2, v, 23.45, 0.5); }); };
export const F19 = house({
  key: 'sl19', house: 'r2468817', photos: ['commons:Fichtegasse 05.JPG'],
  top: 26.1, foot: 4.4, wall: PAPER, trim: PAPER2, base: PAPER, rough: PAPER, sashes: DARK, ground: { course: 0.55, len: 60, deep: 0.04, from: 0.6, to: 4.1, foot: [0.6, 0.06, '#a3a19b'] },
  sides: [
    { edges: [0], L: 24.9, x: X19f, bays: [...shops([1.7, 7.9], { w: 1.9, hi: 3.3, lo: 1.2, kind: 'generic', n: 2, m: GRAPH }), { x: 13.2, w: 2.8, hi: 3.6, lo: 0.5, kind: 'restaurant', n: 2, m: 'sash#4a2a26', board: 'JUSTUS', bm: 'sash#4a2a26', ink: '#d9c98a', bh: 0.5 }, { x: 17.4, w: 2.9, hi: 3.6, lo: 0.6, kind: 'restaurant', n: 2, m: 'sash#2f5f9e' }, { x: 21.9, w: 3.4, hi: 3.6, lo: 0.6, kind: 'fastfood', n: 3, m: 'sash#2f5f9e', board: 'GYROS', bm: 'sash#2c5ca6', ink: '#d8dde4', bh: 0.55 }], holes: [{ x: 4.8, w: 1.8, lo: -1, hi: 3.5, arch: true, as: 'door', m: 'sash#5c4030', light: 'glass', ring: 0.16 }], rows: { 1: { bays: { 6: { w: 2.5, sash: [4, 2] } } } }, draw: (q, L) => upper19(q, L, X19f) },
    { edges: [1], names: [[6.4, 'VASCO', 'restaurant'], [15.6, 'Lukas Feichtner', 'art']], L: 19.4, x: X19s, bays: [{ x: 2.3, w: 3.0, hi: 3.6, lo: 0.6, kind: 'fastfood', n: 3, doors: [1], m: 'sash#2f5f9e', board: 'GYROS', bm: 'sash#2c5ca6', ink: '#d8dde4', bh: 0.55 }, ...shops([6.9, 10.2, 13.5, 16.9], { w: 2.3, hi: 3.7, lo: 0.4, kind: 'generic', n: 2, m: GRAPH })], rows: { 1: { bays: { 0: { w: 2.5, sash: [4, 2] } } } }, draw: (q, L) => upper19(q, L, X19s) },
  ],
  rows: plainRow([[4.4, 8.3, 5.2, 7.4], [8.3, 13.0, 9.3, 11.6], [13.0, 17.2, 13.8, 15.85], [17.2, 21.0, 17.8, 19.6], [21.0, 26.1, 21.45, 22.95]], { w: 1.15, frame: 0.12, sash: [2, 2], face: 'joints', course: 0.45 }, [{ face: 'bands', deep: 0.04, sill: false }]),
  members: [{ is: 'belt', y: [4.2, 4.45], d: 0.12 }, { is: 'cornice', y: [7.95, 8.38], d: 0.32, under: 'teeth' }, { is: 'belt', y: [12.86, 13.04], d: 0.1 }, { is: 'belt', y: [20.85, 21.05], d: 0.1 }, { is: 'cornice', y: [24.2, 26.12], d: 0.85, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- Schellinggasse 14 (Fichtegasse 2a): grey all over, rough arches and corners, bows and slabs on brackets

const ASH: Mat = '#a7a8a9', ASH2: Mat = '#b0b1b2', X14s = [2.0, 5.2, 8.4, 11.6, 14.8, 18.0, 21.2, 24.6], X14f = [2.6, 5.8, 8.8, 11.8, 14.8, 17.8, 20.8, 23.8, 26.8];
const arch2a = { w: 1.85, hi: 4.05, lo: 0.7, arch: true, kind: 'generic' as const, n: 1, m: 'sash#2f2c2b' as Mat };
const dress14 = (q: Part, L: number, xs: number[], corner: number): void => {
  const S = ASH2; for (const x of xs) { hem(q, S, { x, w: 1.85, lo: 0, hi: 4.05, rise: 0.92 }, 0, 0.42, 0.12); q.box(S, x - 0.17, x + 0.17, 3.95, 4.6, 0, 0.2); bowHood(q, S, x, 11.95, 1.05, 0.45); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.92, 11.3, 12.1, 0, 0.3, 0.22); bracket(q, S, x + s * 0.92, 16.4, 17.2, 0, 0.3, 0.22); q.box(S, x + s * 0.92 - 0.11, x + s * 0.92 + 0.11, 14.7, 16.4, 0, 0.09); } q.box(S, x - 1.2, x + 1.2, 17.2, 17.42, 0, 0.4, true); q.prism(S, [[x - 1.2, 17.42], [x + 1.2, 17.42], [x, 17.95]], 0, 0.36); stucco(q, S, x, 9.0, 0.8); stucco(q, S, x, 19.55, 0.8); }
  for (const v of [corner, L - corner].slice(0, 2)) for (let y = 4.9, k = 0; y < 22.4; y += 0.5, k++) if (y < 8 || y > 8.9) q.box(S, v - (k % 2 ? 0.35 : 0.52), v + (k % 2 ? 0.35 : 0.52), y, y + 0.44, 0, 0.12);
  q.detail(0.12, () => { for (let v = 0.5; v < L; v += 0.8) q.arc(S, v, 22.75, 0.1, 0.22, 0, 0.08, 0, Math.PI * 2, 9); });
};
export const F14 = house({
  key: 'sl14', house: 'r2468814', photos: ['commons:Fichtegasse 07.JPG'],
  top: 25.4, foot: 4.8, wall: ASH, trim: ASH2, base: ASH, rough: ASH, sashes: 'sash#c9c9c5', ground: { course: 0.5, len: 0.95, deep: 0.1, from: 0.8, to: 4.6, foot: [0.8, 0.12, '#959696'] },
  sides: [
    { edges: [0], L: 27.6, x: X14s, bays: shops(X14s.filter((_, i) => i !== 3), arch2a), holes: [{ x: X14s[3], w: 1.85, lo: -1, hi: 4.05, arch: true, as: 'door', m: 'sash#3a2c25', light: 'glass', ring: 0 }], draw: (q, L) => { dress14(q, L, X14s, 0.55); for (const s of [-1, 1]) bracket(q, ASH2, X14s[3] + s * 1.4, 3.9, 5.0, 0, 0.95, 0.4); balcony(q, ASH2, X14s[3] - 2.0, X14s[3] + 2.0, 5.25, 1.05, 'stone'); } },
    { edges: [1], L: 28.8, x: X14f, bays: shops(X14f, arch2a), draw: (q, L) => { dress14(q, L, X14f, 0.55); q.box('sash#54302d', 1.2, 12.9, 3.05, 3.55, 0.1, 0.2, true); letters(q, '#b7755f', 'SPENGLEREI KARL WALLOCH', 7.0, 3.3, 0.34, 0.205, 10.4, 0.02, false); for (const [m, x] of [['#2f4a8c', 8.9], ['#b8343c', 10.1]] as const) q.on([x, 0.1], [x + 0.5, 0.9], (p) => { p.limb('metal#b9b6ac', [0, 13.6, 0], [1.2, 15.2, 0], 0.03, 0.02, 5); p.box(m, 0.3, 1.1, 13.6, 14.7, -0.01, 0.01, true); }); hanging(q, 16.3, 4.4, 1.3, 0.7, '#2c2e30', '#c9c7be', ['', ''], false, 0.3); } },
  ],
  rows: plainRow([[4.8, 8.6, 5.5, 7.7], [8.6, 13.7, 9.6, 11.9], [13.7, 18.9, 14.7, 16.9], [18.9, 25.4, 20.1, 22.0]], { w: 1.2, frame: 0.14, sash: [2, 2], face: 'joints', course: 0.45 }, [{ face: 'bands', course: 0.5, deep: 0.05, sill: false }]),
  members: [{ is: 'belt', y: [4.6, 4.85], d: 0.16 }, { is: 'cornice', y: [8.2, 8.65], d: 0.36, under: 'teeth' }, { is: 'belt', y: [13.55, 13.75], d: 0.12 }, { is: 'belt', y: [18.75, 18.95], d: 0.14 }, { is: 'cornice', y: [23.1, 25.42], d: 0.95, under: 'corbels', step: 0.68 }],
});

// ---------------------------------------------------------------- Schellinggasse 13: school of the publisher, grey-brown ashlar, wide wings and a long middle

const DUST: Mat = '#b8b0a1', DUST2: Mat = '#c0b8aa', LOAM: Mat = '#a0988a', wing = even(1.9, 18.2, 6), middle = even(1.7, 34.5, 12), long = even(2.2, 38.7, 12);
const low13 = (xs: number[], skip = -1): Hole[] => same<Hole>(xs.filter((_, i) => i !== skip), { w: 1.35, lo: 1.75, hi: 4.35, as: 'sash', m: WHITE, cols: 2, rows: 2, ring: 0.14 });
const school = (q: Part, L: number, xs: number[], gables: number[]): void => { const S = DUST2; for (const x of xs) { q.box('#6b665c', x - 0.55, x + 0.55, 0.3, 0.85, 0.1, 0.13); q.detail(0.1, () => { for (const y of [9.95, 14.75]) q.box(S, x - 0.85, x + 0.85, y - 0.32, y + 0.3, 0, 0.05); }); } for (const i of gables) { const x = xs[i]; for (const [y, bow] of [[12.85, false], [17.55, true]] as const) if (bow) bowHood(q, S, x, y, 1.2, 0.42); else { q.box(S, x - 1.25, x + 1.25, y, y + 0.28, 0, 0.36, true); q.prism(S, [[x - 1.25, y + 0.28], [x + 1.25, y + 0.28], [x, y + 0.85]], 0, 0.34); } } void L; };
export const S13 = house({
  key: 'sl13', house: 'r121007', photos: ['commons:Haus-Schellinggasse 13-01.jpg'],
  top: 25.7, foot: 5.2, wall: DUST, trim: DUST2, base: LOAM, rough: LOAM, sashes: WHITE, ground: { course: 0.42, len: 60, deep: 0.03, from: 1.2, to: 5.0, foot: [1.2, 0.12, '#948c7e'] },
  sides: [
    { edges: [33], L: 20.1, x: wing, holes: low13(wing), draw: (q, L) => school(q, L, wing, [1, 4]) }, { edges: [34], L: 0.8, x: [] },
    { edges: [35, 36, 37], L: 36.2, x: middle, holes: [...low13(middle, 5), { x: middle[5], w: 1.7, lo: -1, hi: 3.7, as: 'door', m: 'sash#4d3a2c', light: 'glass', ring: 0.12 }], draw: (q, L) => { school(q, L, middle, []); const x = middle[5], S = DUST2; for (const s of [-1, 1]) q.pilaster(S, x + s * 1.35, 0.5, 0, 4.2, 0, 0.34); q.box(S, x - 1.75, x + 1.75, 4.2, 4.65, 0, 0.5, true); q.prism(S, [[x - 1.85, 4.65], [x + 1.85, 4.65], [x, 5.55]], 0, 0.55); q.prism(LOAM, [[x - 1.2, 4.75], [x + 1.2, 4.75], [x, 5.32]], 0.55, 0.57); } }, { edges: [38], L: 0.5, x: [] },
    { edges: [39], L: 20.2, x: wing, holes: low13(wing), draw: (q, L) => { school(q, L, wing, [1, 4]); letters(q, '#d5d2ca', 'BUCHHANDLUNG  öbv', 9.6, 5.35, 0.52, 0.12, 9.5, 0.08, true); for (const y of [19.9]) for (const x of [L - 0.62]) stamp(q, 'sl13 shield', x, y, 0, (p) => { p.ball(DUST2, [0, 0, 0.06], [0.42, 0.62, 0.16], 9); p.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.arc(DUST2, s * 0.42, -0.4 + k * 0.42, 0.05, 0.15, 0, 0.14, 0, Math.PI * 1.7, 8); }); }); } },
    { edges: [0, 1], L: 40.9, x: long, holes: low13(long), draw: (q, L) => school(q, L, long, []) },
  ],
  rows: plainRow([[5.2, 9.3, 6.0, 8.3], [9.3, 14.2, 10.3, 12.7], [14.2, 18.9, 15.1, 17.4], [18.9, 25.7, 20.3, 22.6]], { w: 1.4, frame: 0.14, sash: [2, 2], face: 'joints', course: 0.42 }, [{ wall: LOAM, face: 'bands', deep: 0.03 }]),
  members: [{ is: 'belt', y: [5.0, 5.25], d: 0.1 }, { is: 'cornice', y: [8.95, 9.38], d: 0.36, under: 'teeth' }, { is: 'belt', y: [14.05, 14.25], d: 0.1 }, { is: 'cornice', y: [18.75, 19.1], d: 0.28, under: 'none' }, { is: 'cornice', y: [23.8, 25.72], d: 0.85, under: 'corbels', step: 0.7 }],
});
