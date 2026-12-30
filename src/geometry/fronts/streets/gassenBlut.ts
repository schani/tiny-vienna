import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { field, IRON, OAK, quoin } from './ringPieces';
import { eaves, even, house, pipe, same, type Side } from './viertelKit';

/** Blutgasse 3, 5 and 7, the house at the corner of Rauhensteingasse and Ballgasse, and Wollzeile 34, after photographs from the street; see photos.md. */

const WHITE: Mat = 'sash#dcdad3';
const nr = (q: Part, x: number, y: number, s: string, m: Mat = '#d8d5cc', ink: Mat = '#3a3733'): void => { q.box(m, x - 0.17, x + 0.17, y - 0.12, y + 0.12, 0.02, 0.06, true); letters(q, ink, s, x, y, 0.13, 0.062, 0.28, 0.003, false); };
/** lamp of the lane: a dark hat over a round of milk glass on an arm */
const lamp = (q: Part, x: number, y: number, out = 0.75): void => { q.box('metal#33373a', x - 0.05, x + 0.05, y - 0.35, y + 0.1, 0, 0.05); q.box('metal#33373a', x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0.04, out); q.lathe('metal#33373a', [[0.02, y + 0.42], [0.32, y + 0.36], [0.35, y + 0.28], [0.14, y + 0.26]], x, out, 14); q.lathe('glow#efe8d6', [[0.13, y - 0.06], [0.14, y + 0.27]], x, out, 12); q.lathe('metal#33373a', [[0.03, y - 0.1], [0.15, y - 0.07], [0.15, y - 0.03]], x, out, 12); };

// ---------------------------------------------------------------- Blutgasse 3: low, bent front of two storeys over a café, thin strips between the windows, keystones of three steps, skirts with ears

const W3: Mat = '#bdb0a2', R3: Mat = '#bfa795', S3: Mat = '#cbc3b5', X3 = [1.25, 3.95, 7.55, 10.75, 13.55];
export const Bl3 = house({
  key: 'bl3', house: 'r2253272', photos: ['commons:Blutgasse 03.JPG', 'commons:Wien 01 Blutgasse a.jpg', 'commons:Blutgasse - panoramio.jpg'], top: 10.15, foot: 3.45, wall: W3, trim: S3, base: '#cdc7ba', sashes: WHITE, ground: { course: 0, foot: [0.5, 0.04, '#a9a294'] },
  sides: [{ edges: [1, 0], L: 15.08, x: X3,
    holes: [{ x: 1.35, w: 0.8, lo: 1.0, hi: 2.5, as: 'sash', m: WHITE, ring: 0.1 }, { x: 7.05, w: 1.15, lo: -1, hi: 2.95, as: 'door', m: 'sash#3a3630', light: 'glass', ring: 0.14, deep: 0.35 }, { x: 10.75, w: 0.95, lo: 0.95, hi: 2.75, as: 'sash', m: WHITE, ring: 0.09, sill: true, cols: 2, rows: 3 }, { x: 13.4, w: 1.15, lo: 0.05, hi: 2.75, as: 'glazed', kind: 'restaurant', m: WHITE, ring: 0.09 }],
    draw: (q, L) => {
      for (const x of X3) {
        // field behind each axis, a shade redder; skirt under both windows
        for (const [y0, y1] of [[3.75, 4.3], [6.25, 7.5], [9.3, 9.55]]) q.box(R3, x - 0.86, x + 0.86, y0, y1, 0, 0.012); for (const s of [-1, 1]) q.box(R3, x + s * 0.735 - 0.125, x + s * 0.735 + 0.125, 3.75, 9.55, 0, 0.012); for (const y of [4.22, 7.42]) q.prism(R3, [[x - 0.72, y], [x - 0.72, y - 0.36], [x - 0.5, y - 0.4], [x - 0.34, y - 0.62], [x + 0.34, y - 0.62], [x + 0.5, y - 0.4], [x + 0.72, y - 0.36], [x + 0.72, y]], 0, 0.045);
        q.prism(S3, [[x - 0.13, 6.28], [x + 0.13, 6.28], [x + 0.2, 6.9], [x - 0.2, 6.9]], 0, 0.1); for (const s of [-1, 1]) { q.box(S3, x + s * 0.34 - 0.13, x + s * 0.34 + 0.13, 6.36, 6.66, 0, 0.06, true); q.box(S3, x + s * 0.48 - 0.1, x + s * 0.48 + 0.1, 6.62, 6.86, 0, 0.05, true); }
      }
      for (let i = 1; i < X3.length; i++) { const c = (X3[i] + X3[i - 1]) / 2; q.box(S3, c - 0.2, c + 0.2, 3.75, 9.55, 0, 0.04, true); } q.detail(0.08, () => { for (const x of [7.55, 10.75]) q.box('metal#4b4a47', x - 0.1, x + 0.1, 6.98, 7.2, 0, 0.03); });
      awning(q, { m: 'cloth#a13a37', d: 1.9, drop: 0.65, valance: 0.2 }, 5.7, 14.35, 3.3, 0.08); q.box('metal#8b8a84', 5.7, 14.35, 3.26, 3.42, 0, 0.2, true);
      q.detail(0.1, () => { q.box('#6b4a34', 10.25, 11.25, 0.72, 0.94, 0.02, 0.24, true); for (let k = 0; k < 6; k++) q.ball(k % 3 ? '#5c7543' : '#b0616e', [10.35 + k * 0.16, 1.02 + (k % 2) * 0.05, 0.13], [0.11, 0.1, 0.1], 5); q.box('#c6b13c', 11.65, 12.1, 1.3, 1.95, 0, 0.025); q.box('#31302c', 7.85, 8.2, 1.2, 2.0, 0, 0.025); q.box('#8f8f8a', 6.0, 6.3, 1.55, 1.95, 0, 0.02); });
      // oval sign across the lane, name on both sides
      q.box(IRON, 14.52, 14.56, 2.98, 3.02, 0, 1.55); for (const s of [-1, 1]) q.on(s < 0 ? [14.5, 0.35] : [14.58, 1.45], s < 0 ? [14.5, 1.45] : [14.58, 0.35], (p, l) => { const o = Array.from({ length: 20 }, (_, k): Pt2 => { const a = (k / 20) * Math.PI * 2; return [l / 2 + Math.cos(a) * 0.52, 2.5 + Math.sin(a) * 0.38]; }); p.prism('#e3e0d6', s < 0 ? o : [...o].reverse(), -0.03, 0.0); letters(p, '#8c2f2c', 'CAFE', l / 2, 2.62, 0.2, 0.004, 0.7, 0.003, true); letters(p, '#2d2b29', 'CHAMÄLEON', l / 2, 2.32, 0.13, 0.004, 0.84, 0.003, false); });
      nr(q, 7.95, 2.6, '3'); lamp(q, 3.0, 2.7, 0.7); pipe(q, 0.12, 9.6); pipe(q, L - 0.13, 9.6); eaves(q, L, 10.15, 0.5, 0.35, -0.6, '#7b5447');
    } }],
  rows: plainRow([[3.45, 6.95, 4.4, 6.15], [6.95, 10.15, 7.6, 9.2]], { w: 1.0, frame: 0.1, sash: [2, 3], sill: true }), members: [{ is: 'belt', y: [3.42, 3.6], d: 0.08 }, { is: 'cornice', y: [9.62, 10.15], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- Blutgasse 5: long plain front, belts of rosy plaster, windows in broad flat frames, a small gable over the left half

const W5: Mat = '#c5b99f', R5: Mat = '#c0a08c', X5 = [1.75, 4.6, 7.3, 10.0, 12.7, 15.3, 17.9, 20.4, 22.9];
export const Bl5 = house({
  key: 'bl5', house: 'w111557989', photos: ['commons:Blutgasse 5.jpg', 'commons:Blutgasse 03.JPG', 'commons:Wien 01 Blutgasse a.jpg'], top: 14.7, foot: 4.0, wall: W5, trim: R5, base: W5, sashes: WHITE, ground: { course: 0, foot: [0.45, 0.03, '#a39a87'], trim: R5 },
  sides: [{ edges: [11], L: 24.46, x: X5, rise: [[2.9, 16.1, 4.85, 18.1], [4.85, 18.1, 6.8, 16.1]],
    holes: [...same<Hole>([1.75, 4.6], { w: 1.2, lo: 0.85, hi: 2.95, as: 'sash', m: WHITE, ring: 0.2, out: 0.03, cols: 2, rows: 3 }), { x: 6.95, w: 1.1, lo: -1, hi: 2.75, as: 'door', m: 'sash#b9b4a4', light: 'glass', ring: 0.1, deep: 0.3 }, ...same<Hole>([9.3, 11.4, 13.7, 15.9, 18.1, 20.4, 22.8], { w: 0.85, lo: 1.15, hi: 2.75, as: 'sash', m: WHITE, ring: 0.14, out: 0.03, cols: 2, rows: 3 })],
    draw: (q, L) => {
      q.detail(0.05, () => { for (const x of [1.75, 4.6]) for (let k = 0; k < 9; k++) q.box('#d7d4ca', x - 0.56, x + 0.56, 0.95 + k * 0.13, 0.965 + k * 0.13, -0.02, 0); });
      for (const x of X5) q.box(R5, x - 0.7, x + 0.7, 7.33, 7.42, 0, 0.04);
      // gable with a round window under its own roof
      q.box(R5, 4.43, 5.27, 15.6, 16.75, 0, 0.05, true); q.pane({ x: 4.85, w: 0.6, lo: 15.72, hi: 16.62 }, 0.06, WHITE, 2, 2, 0.05); for (const s of [-1, 1]) q.prism('#7b5447', s < 0 ? [[2.65, 15.98], [4.85, 18.12], [4.85, 18.34], [2.65, 16.2]] : [[4.85, 18.12], [7.05, 15.98], [7.05, 16.2], [4.85, 18.34]], -0.3, 0.28);
      q.box('#8d8a80', 5.75, 6.15, 1.05, 1.85, 0, 0.03, true); q.box('#4d5f55', 7.85, 8.15, 1.2, 1.9, 0, 0.03, true); q.box('#5a7c93', 7.9, 8.2, 0.8, 1.1, 0, 0.12, true); nr(q, 7.95, 2.35, '5'); lamp(q, 8.25, 3.0, 0.75); pipe(q, 0.42, 14.0); eaves(q, L, 14.7, 0.55, 0.35, -0.6, '#7b5447');
    } }],
  rows: plainRow([[4.0, 7.75, 5.0, 7.1], [7.75, 10.95, 8.4, 10.2], [10.95, 14.7, 11.75, 13.3]], { w: 1.12, frame: 0.17, sash: [2, 3], sill: true }, [{ sill: false }]),
  members: [{ is: 'belt', y: [3.55, 3.95], d: 0.05 }, { is: 'cornice', y: [3.95, 4.12], d: 0.16, under: 'none' }, { is: 'cornice', y: [4.72, 4.9], d: 0.18, under: 'none' }, { is: 'belt', y: [7.55, 7.85], d: 0.05 }, { is: 'belt', y: [10.85, 11.05], d: 0.04 }, { is: 'cornice', y: [14.1, 14.7], d: 0.42, under: 'none' }],
});

// ---------------------------------------------------------------- Blutgasse 7: two axes, grooved below, long and short blocks at both ends above, frames with ears and straight hoods

const W7: Mat = '#cdc7b6', G7: Mat = '#c5bea8', S7: Mat = '#c3b594', X7 = [2.35, 5.75];
export const Bl7 = house({
  key: 'bl7', house: 'w169186434', photos: ['commons:Blutgasse 7.jpg', 'pmx:7c35e064'], top: 13.9, foot: 3.9, wall: W7, trim: S7, base: G7, rough: G7, sashes: WHITE, ground: { course: 0.52, len: 60, deep: 0.02, from: 0.6, to: 3.4, foot: [0.6, 0.04, '#a7a08d'] },
  sides: [{ edges: [5], L: 8.9, x: X7, rise: [[0.8, 14.1, 1.6, 14.9], [1.6, 14.8, 4.6, 14.8], [4.6, 14.9, 5.4, 14.1]],
    holes: [{ x: 2.35, w: 0.7, lo: 1.2, hi: 2.7, as: 'sash', m: 'sash#6d6757', ring: 0.13, bars: true }, { x: 5.6, w: 1.25, lo: -1, hi: 2.95, as: 'door', m: 'sash#2f3a30', light: 'glass', ring: 0.24, deep: 0.4 }],
    draw: (q, L) => {
      for (const x of X7) for (const [lo, hi] of [[8.35, 10.05], [11.5, 13.0]]) { for (const s of [-1, 1]) { q.box(S7, x + s * 0.86 - 0.1, x + s * 0.86 + 0.1, hi - 0.35, hi + 0.18, 0, 0.055, true); q.box(S7, x + s * 0.8 - 0.09, x + s * 0.8 + 0.09, lo - 0.42, lo - 0.06, 0, 0.05, true); } field(q, W7, x - 0.6, x + 0.6, lo - 0.5, lo - 0.1, 0.03, 0.05); }
      for (const x of X7) { q.box(S7, x - 1.0, x + 1.0, 10.55, 10.72, 0, 0.2, true); q.box(S7, x - 0.92, x + 0.92, 10.28, 10.55, 0, 0.07); q.prism(S7, [[x - 0.13, 6.42], [x + 0.13, 6.42], [x + 0.2, 6.9], [x - 0.2, 6.9]], 0, 0.07); }
      quoin(q, S7, 0, 7.55, 13.2, 1, { w: 0.85, h: 0.4, d: 0.05 }); quoin(q, S7, L, 7.55, 13.2, -1, { w: 0.85, h: 0.4, d: 0.05 });
      q.detail(0.08, () => { for (const y of [5.2, 8.9, 12.2]) { q.box('#3d3b36', 7.55, 7.95, y, y + 0.36, 0, 0.02); for (let k = 0; k < 4; k++) q.box('metal#6c6961', 7.55 + k * 0.12, 7.58 + k * 0.12, y, y + 0.36, 0.02, 0.035); } });
      nr(q, 7.4, 2.35, '7', '#c2baa6'); lamp(q, 7.35, 2.95, 0.7); pipe(q, L - 0.1, 13.2); eaves(q, L, 13.9, 0.5, 0.3, -0.6, '#7b5447');
    } }],
  rows: plainRow([[3.9, 7.5, 4.55, 6.35], [7.5, 10.95, 8.35, 10.05], [10.95, 13.9, 11.5, 13.0]], { w: 1.25, frame: 0.19, sash: [2, 3], sill: true }, [{ face: 'bands', course: 0.44 }]),
  members: [{ is: 'cornice', y: [3.55, 3.95], d: 0.26, under: 'none' }, { is: 'cornice', y: [7.15, 7.55], d: 0.24, under: 'none' }, { is: 'cornice', y: [13.3, 13.9], d: 0.42, under: 'none' }],
});

// ---------------------------------------------------------------- Rauhensteingasse 5 / Ballgasse 2: grey plaster of about 1915, windows sunk between flat piers, skirts that bulge out with a broken plan, wide eaves, the red shop front of the toy shop round the corner

const W2: Mat = '#b7b3a8', S2: Mat = '#c1bdb2', RED: Mat = 'metal#8d3632', L9 = 20.56, L10 = 26.76, X9 = [1.5, 4.2, 6.9, 9.6, 12.3], X10 = even(2.75, 25.2, 9), F2: Pt2[] = [[9.75, 12.05], [13.6, 15.8], [17.35, 19.45]];
const axes2 = (q: Part, xs: number[]): void => {
  for (const x of xs) {
    for (const [i, [lo, hi]] of F2.entries()) {
      // skirt: three faces, a ledge that follows them; over the window the piers lean together under a curved head
      if (i) { const pl: Pt2[] = [[x - 0.82, 0], [x - 0.58, 0.24], [x + 0.58, 0.24], [x + 0.82, 0]], y0 = F2[i - 1][1] + 0.42; for (let k = 0; k < 3; k++) q.on(pl[k], pl[k + 1], (p, l) => { p.flat(S2, 0, l, y0, lo - 0.12, 0); p.box(S2, -0.02, l + 0.02, lo - 0.16, lo - 0.02, -0.2, 0.07, true); p.box(S2, 0, l, y0 - 0.1, y0, -0.2, 0.05, true); if (k === 1) field(p, S2, 0.1, l - 0.1, y0 + 0.16, lo - 0.3, 0.025, 0.04); }); q.quad(S2, [pl[0][0], y0 - 0.1, 0], [pl[3][0], y0 - 0.1, 0], [pl[2][0], y0 - 0.1, 0.24], [pl[1][0], y0 - 0.1, 0.24]); }
      else q.box(S2, x - 0.82, x + 0.82, lo - 0.16, lo, 0, 0.16, true);
      const top = hi + 0.34; q.prism(S2, [[x - 0.84, hi + 0.02], [x + 0.84, hi + 0.02], [x + 0.84, top - 0.2], [x + 0.6, top - 0.04], [x + 0.3, top], [x - 0.3, top], [x - 0.6, top - 0.04], [x - 0.84, top - 0.2]], 0, 0.14);
    }
    q.box(S2, x - 0.72, x + 0.72, 21.72, 21.84, 0, 0.1, true);
  }
  for (const x of xs.flatMap((v, i) => (i ? [(v + xs[i - 1]) / 2] : [])).concat(xs[0] - 1.35 < 0.3 ? [] : [xs[0] - 1.35], xs[xs.length - 1] + 1.35)) { q.box(S2, x - 0.42, x + 0.42, 9.3, 20.6, 0, 0.16, true); q.box(S2, x - 0.36, x + 0.36, 21.5, 24.9, 0, 0.09, true); }
};
/** red metal frames before the shop: small panes above, large ones below, dark band with the name in bent letters */
const toys = (q: Part, a: number, b: number, name: string, at: number): void => {
  q.box('#37302d', a, b, 3.55, 4.4, 0, 0.16); for (const y of [0.62, 2.62, 3.5, 4.38]) q.box(RED, a, b, y, y + 0.1, 0, 0.24, true); q.box('#37302d', at < 10 ? 7.18 : 13.38, at < 10 ? 7.62 : 13.72, -0.02, 3.55, 0, 0.1); const n = Math.round((b - a) / 1.45); for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; q.box(RED, Math.max(a, x - 0.05), Math.min(b, x + 0.05), 0.62, 4.45, 0, 0.24, true); if (i < n) q.box(RED, x + (b - a) / n / 2 - 0.025, x + (b - a) / n / 2 + 0.025, 2.7, 3.52, 0.02, 0.18); }
  const w = 7.4; [...name].forEach((c, i) => letters(q, '#bdb574', c, at - w / 2 + (w * (i + 0.5)) / name.length, 3.97 + 0.05 * Math.sin(i * 1.9), 0.5 + 0.07 * Math.sin(i * 2.7), 0.25, 0.42, 0.01, true));
};
const low2 = (x: number, w: number): Hole => ({ x, w, lo: 0.7, hi: 3.52, as: 'shop', kind: 'gift', m: RED, ring: 0 });
const eave2 = (q: Part, L: number): void => { q.box('#c4c1b7', -0.02, L + 0.02, 25.5, 25.72, 0, 1.15, true); q.box('metal#777c7d', -0.02, L + 0.02, 25.72, 26.0, 0, 1.25, true); };
export const Ba2 = house({
  key: 'ba2', house: 'w111558479', photos: ['commons:Allina1.jpg', 'commons:Ballgasse 02.JPG'], top: 26.0, foot: 4.6, wall: W2, trim: S2, base: '#bfbbaf', sashes: WHITE, ground: { course: 0, foot: [0.6, 0.05, '#918d83'] },
  sides: [
    { edges: [9], L: L9, x: X9, rows: { 1: { at: [2.0, 3.65, 7.6, 9.25, 13.1, 14.75, 16.4].map((v) => v / L9) } }, holes: [{ x: 3.45, w: 1.4, lo: -1, hi: 3.3, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.5 }, low2(9.6, 7.6), low2(16.75, 6.1)],
      draw: (q, L) => {
        axes2(q, X9); toys(q, 5.6, 20.0, 'SPIELZEUGSCHACHTEL', 16.2); field(q, S2, 14.3, 19.9, 9.6, 20.5, 0.03, 0.06); for (const s of [-1, 1]) { bracket(q, S2, 3.45 + s * 0.98, 3.0, 3.75, 0, 0.6, 0.3); q.box(S2, 3.45 + s * 0.98 - 0.16, 3.45 + s * 0.98 + 0.16, -0.6, 3.0, 0, 0.14); } q.box(S2, 2.2, 4.7, 3.75, 3.95, 0, 0.75, true);
        // round piers between the windows of the first floor
        for (const x of [2.83, 8.43, 13.93, 15.58]) q.column(S2, x, 0.02, 4.85, 7.55, 0.17, 12); nr(q, 5.0, 2.5, '2'); eave2(q, L); pipe(q, 0.12, 25.3);
      } },
    { edges: [10], L: L10, x: X10, holes: [low2(4.2, 6.0), low2(10.6, 6.0), ...same<Hole>([15.6, 18.4, 21.2], { w: 1.4, lo: 0.95, hi: 3.3, as: 'sash', m: WHITE, ring: 0.05, cols: 2, rows: 3 }), { x: 25.04, w: 1.5, lo: -1, hi: 3.5, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.5 }],
      draw: (q, L) => { axes2(q, X10); toys(q, 0.9, 13.8, 'SPIELZEUGSCHACHTEL', 7.5); for (const x of X10) for (const s of [-1, 1]) q.box(S2, x + s * 0.86 - 0.1, x + s * 0.86 + 0.1, 4.85, 7.6, 0, 0.1); q.box(S2, 24.0, 26.1, 3.75, 3.92, 0, 0.45, true); nr(q, 23.75, 2.4, '5'); eave2(q, L); pipe(q, L - 0.12, 25.3); } },
  ],
  rows: plainRow([[4.6, 9.2, 5.1, 7.4], [9.2, 12.9, ...F2[0]], [12.9, 16.7, ...F2[1]], [16.7, 20.6, ...F2[2]], [20.6, 26.0, 21.9, 23.5]], { w: 1.3, frame: 0, sash: [2, 3], sill: false }, [{ w: 1.25, sash: [2, 3] }, {}, {}, {}, { w: 1.3, sash: [4, 3] }]),
  members: [{ is: 'cornice', y: [4.5, 4.75], d: 0.14, under: 'none' }, { is: 'cornice', y: [7.7, 8.0], d: 0.2, under: 'none' }, { is: 'cornice', y: [8.85, 9.22], d: 0.32, under: 'none' }, { is: 'cornice', y: [20.75, 21.25], d: 0.32, under: 'none' }, { is: 'belt', y: [24.95, 25.5], d: 0.12 }],
});

// ---------------------------------------------------------------- Wollzeile 34: seven storeys of smooth grey-brown plaster, two axes of wide windows without frames, thin box of the eaves, black shop fronts

const W34: Mat = '#8f897d', BL: Mat = '#262729', X34 = [2.65, 7.3];
const side34: Side = { edges: [5], L: 9.94, x: X34,
  holes: [{ x: 2.3, w: 3.4, lo: 0.4, hi: 3.15, as: 'shop', kind: 'chocolate', m: 'metal#2b2c2e', ring: 0 }, { x: 4.88, w: 1.05, lo: -1, hi: 2.75, as: 'door', m: 'metal#33373a', light: 'glass', ring: 0, deep: 0.5 }, { x: 7.62, w: 3.6, lo: 0.4, hi: 3.15, as: 'shop', kind: 'fashion', m: 'metal#2b2c2e', ring: 0 }],
  draw: (q, L) => {
    q.box(BL, 0.1, 4.25, 3.2, 4.15, 0, 0.14, true); q.box('#d9d7cf', 5.5, L - 0.1, 3.2, 4.15, 0, 0.14, true); letters(q, '#d9cfb8', 'WIENER SCHOKO MÄDL', 2.2, 3.68, 0.3, 0.145, 3.6, 0.01, false); letters(q, '#7a2b34', 'ELISABETH', 7.65, 3.68, 0.36, 0.145, 2.9, 0.01, false); for (const [a, b] of [[0.1, 0.55], [4.02, 4.32], [5.44, 5.78], [9.45, L - 0.1]]) q.box(BL, a, b, 0, 3.2, 0, 0.07);
    for (const x of X34) for (const [i, y] of [5.3, 8.65, 12.0, 15.35, 18.7, 21.7].entries()) { q.box('metal#6b6d6b', x - 0.86, x + 0.86, y - 0.09, y - 0.02, 0, 0.11, true); if (i === 2 || i === 3) q.detail(0.1, () => { const r = x + 0.0; q.box('#77716a', r - 0.12, r + 0.12, y - 0.95, y - 0.35, 0, 0.05, true); q.ball('#77716a', [r, y - 0.62, 0.05], [0.09, 0.2, 0.06], 6); q.ball('#77716a', [r, y - 0.36, 0.06], [0.06, 0.07, 0.05], 5); }); }
    q.box('#a19b8f', 0, L, 24.72, 24.86, 0, 0.72, true); q.box('metal#5d605f', 0, L, 24.86, 25.02, 0, 0.78, true); nr(q, 5.45, 2.4, '34', '#2f4a78', '#e2e2dc'); pipe(q, L - 0.12, 24.6);
  } };
export const Wz34 = house({
  key: 'wz34', house: 'context-2660', photos: ['commons:Plachutta Wien Wollzeile-DSC1272w.jpg', 'kartaview:2141538', 'kartaview:2141539'], top: 25.0, foot: 4.35, wall: W34, trim: '#99938a', base: '#5a5750', sashes: WHITE, ground: { course: 0, foot: [0.4, 0.03, '#4c4a45'] },
  sides: [side34], rows: plainRow([[4.35, 7.9, 5.3, 6.95], [7.9, 11.25, 8.65, 10.3], [11.25, 14.6, 12.0, 13.65], [14.6, 17.95, 15.35, 17.0], [17.95, 21.2, 18.7, 20.35], [21.2, 25.0, 21.7, 23.35]], { w: 1.55, frame: 0, sash: [2, 1], sill: false }), members: [{ is: 'belt', y: [4.28, 4.42], d: 0.08 }],
});
