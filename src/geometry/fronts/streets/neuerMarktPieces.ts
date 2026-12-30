import { letters } from './herrengassePieces';
import type { Pt2 } from '../../../types';
import { bend, pilaster, statue } from '../../heroes/eastKit';
import { frame, scrollwork, shell, swag } from '../../heroes/palaceKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { cone } from '../../heroes/palaceKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { hooded, tendril } from '../../landmarks/arkaden/kit';
import { bracket, stamp, teeth } from '../../landmarks/palais-ephrussi/kit';
import type { Place } from '../plan';
import { slope, bearer, bow, cartouche, crown, curved, glaze, glazed, hem, high, key, leaves, oriel, pierced, plinth, post, swing, throat, twin, vase, type Gap, type Shop } from './kaerntnerPieces';

/**
 * Things that only one house on Neuer Markt has. A piece that stands at axis -1 and height 0 is drawn in metres of its front:
 * x from the left end, y above the pavement, the wall at z = 0.
 */

const IRON: Mat = 'iron#22252a';

/** hood of glass over a shop door, hung from two rods */
function glassHood(p: Part, x: number, w: number, y: number, d: number): void {
  p.quad('glass#7d8d90', [x - w / 2, y + 0.22, 0.02], [x + w / 2, y + 0.22, 0.02], [x + w / 2, y, d], [x - w / 2, y, d]); p.quad('glass#7d8d90', [x - w / 2, y - 0.01, d], [x + w / 2, y - 0.01, d], [x + w / 2, y + 0.21, 0.02], [x - w / 2, y + 0.21, 0.02], 0.8);
  p.box('metal#5c5f60', x - w / 2, x + w / 2, y - 0.03, y + 0.03, d - 0.03, d);
  for (const s of [-1, 1]) { p.limb('metal#5c5f60', [x + s * w * 0.42, y + 0.02, d - 0.05], [x + s * w * 0.42, y + 0.6, 0.02], 0.014, 0.014, 5); p.limb('metal#5c5f60', [x + s * w / 2, y, d], [x + s * w / 2, y + 0.22, 0.02], 0.016, 0.016, 5); }
}

/** number 13: garlands over the windows of the first storey, a smooth hollow under the eaves */
export function market13(p: Part, L: number, axes: number[]): void {
  const m: Mat = '#d3c9ae', wall: Mat = '#d0c6ab';
  for (const x of axes) { frame(p, m, x - 0.78, x + 0.78, 7.3, 7.84, 0, 0.04, 0.03); swag(p, m, x - 0.5, x + 0.5, 7.76, 0.04, 0.26, 0.07, 2); for (const s of [-1, 1]) bracket(p, m, x + s * 0.68, 7.34, 7.84, 0.0, 0.16, 0.13); }
  p.run([[0, 0], [L, 0]], [[0, 17.95], [0.05, 18.0], [0.05, 18.1], [0.1, 18.2], [0.2, 18.45], [0.38, 18.72], [0.6, 18.9], [0.72, 18.94], [0.72, 19.08], [0, 19.1]], wall);
  p.run([[0, 0], [L, 0]], [[0.7, 19.06], [0.86, 19.08], [0.88, 19.2], [0.7, 19.22], [0.02, 19.42], [-0.3, 19.44]], 'metal#767b79');
  // the storeys stand back a little from a strip at each end
  for (const [a, b] of [[0, 0.62], [L - 0.5, L]]) { p.box(m, a, b, 8.25, 15.85, 0, 0.07); p.box(m, a, b, 4.3, 7.85, 0, 0.07); p.box(m, a, b, 16.3, 18.0, 0, 0.07); }
}
/** its side to Plankengasse: the last window but one is blind */
export function side13(p: Part, L: number, axes: number[]): void {
  market13(p, L, axes); const m: Mat = '#d3c9ae', x = axes[5];
  for (const [lo, hi] of [[9.1, 11.05], [12.95, 14.65], [16.38, 17.7]]) {
    frame(p, m, x - 0.66, x + 0.66, lo, hi + 0.12, 0, 0.12, 0.07); if (hi > 17) continue;
    p.box(m, x - 0.74, x + 0.74, lo - 0.16, lo, 0, 0.18); hooded(p, m, x, hi + 0.12, 0.8, 0.54, { frieze: 0.28, drop: 0.6, out: 0.34 });
  }
}
/** number 13, ground floor to Plankengasse: a shop in a frame of metal, a wide window, a black shop front, two arches of the goldsmith before the corner */
export function ground13side(p: Part, L: number): void {
  const wall: Mat = '#cdc4ac', dark: Mat = 'metal#1d1d1f', steel: Mat = 'metal#6f6f6c', gold: Shop = { kind: 'jewelry', from: 15, width: 6, seed: 0.41 };
  const arches = [16.7, 19.4].map((x): Gap => ({ x, w: 1.75, lo: 0, hi: 2.95, rise: 0.4 })), flat: Gap[] = [{ x: 3.3, w: 5.6, lo: 0, hi: 3.6 }, { x: 8.65, w: 2.8, lo: 0, hi: 2.95 }, { x: 11.45, w: 0.95, lo: 0, hi: 2.75 }, { x: 13.7, w: 3.3, lo: 0, hi: 3.95 }], all = [...flat, ...arches];
  pierced(p, wall, 0, L, -0.5, 4.15, all, 0.34); plinth(p, '#a9a294', 0, L, 0.55, 0.05, all); p.courses(wall, 0, L, 0.6, 3.8, 0, 0.02, 0.52, all.map((o) => ({ ...o, w: o.w + 0.1 })), 1.4, 0.02);
  for (const [i, o] of arches.entries()) {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2]; glazed(p, gold, l, r, 0.75, 2.5, -0.3, dark, i + 1); p.box('#a9a294', l, r, -0.5, 0.75, -0.34, -0.2); p.flat('glass#39444a', l, r, 2.45, 3.0, -0.31); p.box(dark, l, r, 2.45, 2.55, -0.32, -0.24);
    p.prism('#cfc4a6', [[o.x - 0.17, 2.88], [o.x + 0.17, 2.88], [o.x + 0.24, 3.42], [o.x - 0.24, 3.42]], 0, 0.1); glassHood(p, o.x, 2.2, 2.62, 0.8);
  }
  for (const x of [15.3, 17.9, 20.5]) { p.box('metal#c9c7c0', x - 0.06, x + 0.06, 3.42, 3.5, 0, 0.42); p.box('lamp#ffe9c4', x - 0.05, x + 0.05, 3.405, 3.42, 0.2, 0.4, true); }
  // black front with its name board, a dark door beside it
  p.box(dark, 12.05, 15.35, 2.9, 3.95, -0.34, 0.05); for (const x of [12.05, 15.21]) p.box(dark, x, x + 0.14, 0, 2.9, -0.34, 0.03); glazed(p, { kind: 'jewelry', from: 12, width: 3.4, seed: 0.63 }, 12.19, 15.21, 0.6, 2.9, -0.15, dark, 2); p.box('metal#55534f', 12.19, 15.21, -0.5, 0.62, -0.34, -0.08);
  p.flat('sash#26241f', 10.97, 11.93, -0.5, 2.75, -0.3); p.box('sash#34302a', 11.07, 11.83, 0.1, 2.05, -0.3, -0.26); p.box('metal#8c7b52', 11.72, 11.77, 0.95, 1.15, -0.26, -0.2);
  glazed(p, { kind: 'gift', from: 7, width: 3.2, seed: 0.3 }, 7.25, 10.05, 0.3, 2.95, -0.25, steel, 3); p.box('#a9a294', 7.25, 10.05, -0.5, 0.3, -0.34, -0.12);
  for (const x of [0.4, 6.1]) p.box(steel, x, x + 0.14, 0, 3.72, -0.34, 0.1, true); p.box(steel, 0.4, 6.24, 3.58, 3.74, -0.34, 0.1, true); glazed(p, { kind: 'fashion', from: 0.4, width: 5.8, seed: 0.85 }, 0.54, 6.1, 0.05, 3.58, -0.3, 'metal#3b3936', 4, [2], 0.05);
  // name of the goldsmith on a plate of glass at the corner
  p.box('glass#8fa59a', 20.75, 21.3, 0.95, 2.95, 0.05, 0.07); [...'KUNZ'].forEach((c, i) => p.text('#2c4034', c, 21.02, 2.45 - i * 0.44, 0.3, 0.075, 0, 6));
}
/** number 13, ground floor to the square: three flat arches for the goldsmith, two black shops */
export function ground13(p: Part): void {
  const L = 16.3, wall: Mat = '#d5ccb4', key: Mat = '#cfc4a6', dark: Mat = 'metal#1d1d1f', gold: Shop = { kind: 'jewelry', from: 0.6, width: 9, seed: 0.41 };
  const gaps = [2.1, 5.2, 8.2].map((x): Gap => ({ x, w: 1.85, lo: 0, hi: 2.95, rise: 0.4 }));
  pierced(p, wall, 0, 9.65, -0.5, 4.15, gaps, 0.34); plinth(p, '#a9a294', 0, 9.65, 0.55, 0.05, gaps);
  p.courses(wall, 0, 9.65, 0.6, 3.8, 0, 0.02, 0.52, gaps.map((o) => ({ ...o, w: o.w + 0.1 })), 1.4, 0.02);
  gaps.forEach((o, i) => {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    glazed(p, gold, l, r, 0.04, 2.5, -0.3, dark, 2, i ? [] : [0, 1]); p.flat('glass#39444a', l, r, 2.45, 3.0, -0.31); p.box(dark, l, r, 2.45, 2.55, -0.32, -0.24);
    p.prism(key, [[o.x - 0.17, 2.88], [o.x + 0.17, 2.88], [o.x + 0.24, 3.42], [o.x - 0.24, 3.42]], 0, 0.1);
    glassHood(p, o.x, 2.3, 2.62, 0.85);
    for (const s of [-1, 1]) { p.box('metal#c9c7c0', o.x + s * 1.35 - 0.06, o.x + s * 1.35 + 0.06, 3.42, 3.5, 0, 0.42); p.box('lamp#ffe9c4', o.x + s * 1.35 - 0.05, o.x + s * 1.35 + 0.05, 3.405, 3.42, 0.2, 0.4, true); }
  });
  // name of the goldsmith up the two sides of the corner
  p.box('metal#2f4a38', 0.32, 0.78, 0.95, 2.75, 0.02, 0.06); [...'KUNZ'].forEach((c, i) => p.text('#d9d5c6', c, 0.55, 2.3 - i * 0.42, 0.3, 0.065, 0, 6));
  // black fronts
  const shop = (a: number, b: number, s: Shop, door: number, n: number): void => {
    p.flat(wall, a - 0.05, b + 0.05, -0.5, 0, 0); p.box(dark, a, b, 3.0, 4.0, -0.3, 0.12); p.box(dark, a, b, 4.0, 4.06, 0, 0.16);
    for (const x of [a, b - 0.24]) p.box(dark, x, x + 0.24, 0, 3.0, -0.3, 0.1);
    glazed(p, s, a + 0.24, b - 0.24, 0.42, 3.0, -0.12, dark, n); p.box(dark, a + 0.24, b - 0.24, -0.3, 0.44, -0.3, -0.04);
    const w = (b - a - 0.48) / n; glazed(p, s, a + 0.24 + door * w, a + 0.24 + (door + 1) * w, 0.04, 2.45, -0.1, 'metal#3a3a3c', 1, [0], 0.07);
  };
  p.flat(wall, 9.65, L, 4.0, 4.15, 0); shop(9.72, 13.28, { kind: 'jewelry', from: 9.7, width: 3.6, seed: 0.77 }, 1, 3); shop(13.4, 16.1, { kind: 'watches', from: 13.4, width: 2.7, seed: 0.15 }, 0, 2);
  p.flat(wall, 13.28, 13.4, 0, 4.0, 0); p.flat(wall, 16.1, L, -0.5, 4.0, 0);
  p.text('#d6d3cc', 'NOA DIAMONDS', 11.5, 3.36, 0.24, 0.125, 0, 7); p.text('#a9a6a0', 'FINE JEWELRY COLLECTION', 11.5, 3.18, 0.09, 0.125, 0, 7);
  for (const [a, b] of [[11.5, 0.17]]) { p.quad('#d6d3cc', [a - b, 3.82, 0.126], [a, 3.68, 0.126], [a + b, 3.82, 0.126], [a, 3.9, 0.126]); }
  for (const [x, s] of [[10.55, 'GOLD ANKAUF'], [12.5, 'DIAMANTEN ANKAUF']] as const) p.text('#b3282c', s, x, 2.55, 0.12, -0.05, 0, 6.6);
  p.text('#e8e6e0', 'KONI', 14.75, 3.24, 0.52, 0.125, 0.02, 6.2);
}

/** number 14: consoles with hanging flowers in threes between the windows under the eaves */
export function market14(p: Part, { m }: Place): void {
  const L = 17.6, axes = [1.5, 4.35, 7.15, 10.45, 13.25, 16.1];
  const at = [0.35, ...axes.slice(1).map((x, i) => (x + axes[i]) / 2), L - 0.4];
  at.forEach((x, i) => {
    const end = i === 0 || i === at.length - 1;
    for (const s of end ? [0] : [-1, 1]) {
      const c = x + s * 0.42;
      bracket(p, m, c, 17.15, 17.95, 0.02, 0.62, 0.3);
      stamp(p, 'nm14leaf', c, 17.1, 0, (q) => { mask(q, m, 0, 0.02, 0.05, 0.34, false); q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.ball(m, [0, -0.2 - k * 0.13, 0.05], [0.1 - k * 0.018, 0.08, 0.05], 6); }); });
    }
    if (!end) { shield(p, m, x, 17.35, 0.03, 0.36, 0.5); swag(p, m, x - 0.36, x + 0.36, 17.0, 0.04, 0.2, 0.06, 2); }
  });
  // a tablet and a coat of arms beside the windows over the shops
  p.box('#d3d1ca', 8.35, 9.15, 4.85, 5.55, 0.03, 0.07); frame(p, m, 8.3, 9.2, 4.8, 5.6, 0.03, 0.05, 0.06); shield(p, '#8e8f8c', 5.75, 5.2, 0.05, 0.42, 0.55);
}

const BROWN: Mat = '#8c7c6c', PALE: Mat = '#d8d5ce';
/** one louvred leaf of a shutter, hinged at (x, z) and opened by `a` from the wall */
function leaf(p: Part, x: number, y0: number, y1: number, w: number, z: number, a: number, s: 1 | -1): void {
  const q = new Part(), c: Mat = 'sash#c9bfa2', [l, r] = s > 0 ? [0, w] : [-w, 0];
  for (const u of [l, r - 0.07]) q.box(c, u, u + 0.07, y0, y1, 0, 0.045, true);
  for (const y of [y0, (y0 + y1) / 2 - 0.03, y1 - 0.07]) q.box(c, l, r, y, y + 0.07, 0, 0.045, true);
  q.flat('sash#a59b80', l + 0.07, r - 0.07, y0, y1, 0.012); q.quad('sash#a59b80', [r - 0.07, y0, 0.012], [l + 0.07, y0, 0.012], [l + 0.07, y1, 0.012], [r - 0.07, y1, 0.012]);
  q.detail(0.05, () => { const n = Math.round((y1 - y0) / 0.085); for (let i = 1; i < n; i++) q.box(c, l + 0.07, r - 0.07, y0 + (i * (y1 - y0)) / n - 0.018, y0 + (i * (y1 - y0)) / n + 0.012, 0.012, 0.04); });
  p.add(q, x, 0, z, s > 0 ? -a : a);
}
/** number 15: brown stone round pale walls, shells over the lower windows, shutters and pairs of fluted pilasters under the eaves */
export function market15(p: Part): void {
  const L = 12.6, axes = [1.72, 4.85, 8.1, 10.88], mid = 6.47;
  // brown courses round the windows over the shops
  for (let i = 0; i < 3; i++) {
    const [a, b] = [3.98 + i * 1.12, Math.min(6.62, 3.98 + i * 1.12 + 0.74)]; let x = 0;
    for (const u of [...axes, mid, L + 1].sort((s, t) => s - t)) { const hole = u === mid ? 0.72 : 0.82, e = Math.min(L, u - hole); if (e > x) p.box(BROWN, x, e, a, b, 0, 0.05); x = u + hole; }
  }
  for (const x of axes) {
    // shell under a raised arch
    p.arc(BROWN, x, 6.42, 0.0, 0.6, 0, 0.06, 0, Math.PI, 14); p.arc(BROWN, x, 6.42, 0.6, 0.76, 0, 0.2, 0.12, Math.PI - 0.12, 14); p.arc(BROWN, x, 6.42, 0.76, 0.86, 0, 0.28, 0.12, Math.PI - 0.12, 14); shell(p, '#9a8a79', x, 6.45, 0.05, 0.5);
    for (const s of [-1, 1]) { bracket(p, BROWN, x + s * 0.76, 5.95, 6.5, 0.02, 0.2, 0.2); p.box(BROWN, x + s * 0.86 - 0.16, x + s * 0.86 + 0.16, 6.48, 6.62, 0, 0.28); }
    // under the sills of the first storey: a console with a pale field
    p.box(BROWN, x - 0.82, x + 0.82, 7.2, 7.96, 0, 0.07); p.box(PALE, x - 0.46, x + 0.46, 7.42, 7.72, 0.07, 0.085); frame(p, BROWN, x - 0.53, x + 0.53, 7.35, 7.79, 0.07, 0.06, 0.04);
    for (const s of [-1, 1]) bracket(p, BROWN, x + s * 0.68, 7.25, 7.9, 0.05, 0.16, 0.16);
    // over the hoods of the second storey a tablet
    p.box(BROWN, x - 0.62, x + 0.62, 13.86, 14.42, 0, 0.05); p.box(PALE, x - 0.42, x + 0.42, 13.99, 14.29, 0.05, 0.062);
    // carved apron
    p.box(BROWN, x - 0.78, x + 0.78, 10.98, 11.32, 0, 0.08); swag(p, '#96867a', x - 0.5, x + 0.5, 11.26, 0.08, 0.17, 0.07, 2); for (const s of [-1, 1]) { bracket(p, BROWN, x + s * 0.66, 10.88, 11.34, 0.03, 0.15, 0.16); }
    leaf(p, x - 0.5, 15.0, 16.24, 0.9, 0.1, 0.12, -1); leaf(p, x + 0.5, 15.0, 16.24, 0.9, 0.1, 1.25, 1);
  }
  for (const [a, b] of [[0, 1.72], [1.72, 4.85], [4.85, 8.1], [8.1, 10.88], [10.88, L]]) {
    const at = b === 1.72 ? [0.24] : b === L ? [a + 0.98, a + 1.42] : [a + 0.92, a + 1.34];
    for (const x of at) { pilaster(p, BROWN, x, 0.27, 14.95, 16.7, 0, 0.12, 'plain'); p.detail(0.05, () => { for (const k of [-1, 0, 1]) p.box('#766859', x + k * 0.075 - 0.014, x + k * 0.075 + 0.014, 15.25, 16.3, 0.12, 0.124); }); swag(p, '#9a8a79', x - 0.14, x + 0.14, 16.5, 0.14, 0.12, 0.05, 2); }
  }
  // crest and oval window in the middle over the shops
  p.arc(BROWN, mid, 5.35, 0.36, 0.52, 0, 0.12, 0, Math.PI * 2, 20); p.arc('glass#2b3338', mid, 5.35, 0, 0.36, 0, 0.03, 0, Math.PI * 2, 20); shield(p, '#9a8a79', mid, 6.2, 0.06, 0.62, 0.66); mask(p, '#9a8a79', mid, 6.6, 0.12, 0.24, false); for (const s of [-1, 1]) p.limb('#9a8a79', [mid + s * 0.28, 6.4, 0.08], [mid + s * 0.62, 6.02, 0.06], 0.08, 0.04, 6);
}
/** number 15, ground floor: the jeweller's four wooden fronts between piers of pale stone */
export function ground15(p: Part): void {
  const L = 12.6, axes = [1.72, 4.85, 8.1, 10.88], mid = 6.47, stone: Mat = '#c9c4b9', wood: Mat = 'sash#6f4630', room: Shop = { kind: 'jewelry', from: 0.4, width: 11.8, seed: 0.23 };
  const gaps = axes.map((x): Gap => ({ x, w: 1.62, lo: 0, hi: 3.05 }));
  pierced(p, stone, 0, L, -0.5, 3.95, gaps, 0.32); plinth(p, '#aba598', 0, L, 0.5, 0.06, gaps);
  p.courses(stone, 0, L, 0.55, 3.3, 0, 0.035, 0.46, gaps.map((o) => ({ ...o, w: o.w + 0.16 })), 0, 0.05);
  p.run([[0, 0], [L, 0]], [[0, 3.34], [0.05, 3.38], [0.05, 3.46], [0.12, 3.6], [0.24, 3.72], [0.24, 3.84], [0.3, 3.88], [0.3, 3.96], [0, 4.0]], stone);
  gaps.forEach((o, i) => {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2], door = i === 1;
    for (const x of [l, r - 0.13]) p.box(wood, x, x + 0.13, 0, 3.05, -0.3, -0.06); p.box(wood, l, r, 2.9, 3.05, -0.3, -0.06);
    if (door) glazed(p, room, l + 0.13, r - 0.13, 0.05, 2.9, -0.24, wood, 1, [0], 0.12);
    else { glazed(p, room, l + 0.13, r - 0.13, 0.92, 2.9, -0.22, wood, 1, [], 0.06); p.box(wood, l + 0.13, r - 0.13, -0.3, 0.92, -0.32, -0.16); frame(p, wood, l + 0.24, r - 0.24, 0.16, 0.78, -0.16, 0.07, 0.04); p.detail(0.08, () => shield(p, wood, o.x, 0.47, -0.14, 0.5, 0.4)); }
    // iron scrolls that carry the awning
    for (const s of [-1, 1]) { const q = new Part(); scrollwork(q, IRON, 0, 0.8, 0, 0.32, 0, 0.3); p.add(q, o.x + s * 1.02, 2.78, 0.02, -Math.PI / 2); }
  });
  for (const [x, y] of [[0.42, 1.75], [3.28, 1.75], [mid, 1.8], [9.5, 1.75], [12.2, 1.75]]) p.ball('metal#9a7440', [x, y, 0.045], [0.14, 0.2, 0.03], 12);
  p.text('#5d554a', 'No 15', mid, 2.95, 0.2, 0.05, 0, 6);
  // clipped yews in tubs
  for (const x of [3.28, 6.0, 9.5]) { p.box('#4c4a46', x - 0.2, x + 0.2, 0, 0.42, 0.18, 0.58, true); cone(p, '#2f4430', [x, 0.42, 0.38], 0.26, 1.3); }
}

/** number 16: the roof comes down to the eaves in front of a wall that the model of the roof leaves standing */
export function roof16(p: Part): void {
  const eaves: Pt2[] = [[0.4, 17.05], [3.4, 17.72], [6.9, 18.45], [12.25, 19.3], [13.95, 17.68]], m: Mat = '#5c534d';
  for (let i = 1; i + 1 < eaves.length; i++) { const [a, b] = [eaves[i], eaves[i + 1]]; p.quad(m, [a[0], 17.64, 0.5], [b[0], 17.64, 0.5], [b[0], b[1], 0.03], [a[0], a[1], 0.03]); }
}
/** number 16, ground floor: the confectioner's black front under a lit band */
export function ground16(p: Part, L: number, x1: number): void {
  const black: Mat = 'metal#1c1c1e', wall: Mat = '#d5d4ce', cafe: Shop = { kind: 'cafe', from: 0.4, width: x1 - 0.4, seed: 0.37 }, lit: Mat = 'lamp#d9cfa6';
  p.flat(wall, 0, 0.5, -0.5, 4.0, 0); p.flat(wall, x1, L, -0.5, 4.0, 0); p.flat(wall, 0.5, x1, 3.95, 4.0, 0);
  const n = 4, w = (x1 - 0.5) / n;
  p.box(black, 0.5, x1, 2.82, 3.02, -0.3, 0.12); p.box(black, 0.5, x1, 3.76, 3.95, -0.05, 0.14); p.box(black, 0.5, x1, -0.4, 0.3, -0.3, 0.06);
  for (let i = 0; i <= n; i++) { const x = Math.max(0.5, Math.min(x1 - 0.32, 0.5 + i * w - 0.16)); p.box(black, x, x + 0.32, 0, 3.8, -0.3, 0.12); }
  for (let i = 0; i < n; i++) {
    const [a, b] = [0.5 + i * w + (i ? 0.16 : 0.32), 0.5 + (i + 1) * w - (i < n - 1 ? 0.16 : 0.32)], c = (a + b) / 2;
    p.box(lit, a, b, 3.02, 3.76, -0.05, 0.09); p.text('#2b2a28', 'Konditorei', c, 3.24, 0.34, 0.095, 0, 7.2, true);
    if (i === 2) { throat(p, black, '#4a4744', a, b, 2.82, 0, -0.9); glazed(p, cafe, a, b, 0.05, 2.82, -0.9, black, 2, [0, 1], 0.08); }
    else glazed(p, cafe, a, b, 0.3, 2.82, -0.14, black, 2);
  }
  p.ball('metal#c8bf9e', [0.5 + w * 2, 1.75, 0.13], [0.2, 0.32, 0.03], 14); p.text('#3b3a30', 'OBERLAA', 0.5 + w * 2, 1.7, 0.07, 0.165, 0, 6);
}

// ---------------------------------------------------------------- number 17, Herrnhuterhaus

const YELLOW: Mat = '#ddd3b8', SNOW: Mat = '#deddd8', STEEL: Mat = 'metal#2f3a41', RAIL: Mat = 'iron#4a3b30';
/** courses of white plaster on yellow, left free round windows */
function whites(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Array<[number, number, number, number]>): void {
  const n = Math.round((y1 - y0) / 0.66), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * h, y0 + i * h + h * 0.5]; let x = x0;
    for (const [c, w, lo, hi] of [...wins].sort((s, t) => s[0] - t[0])) { if (hi < a || lo > b) continue; if (c - w > x) p.box(SNOW, x, c - w, a, b, 0, 0.05); x = c + w; }
    if (x1 > x) p.box(SNOW, x, x1, a, b, 0, 0.05);
  }
}
/** hanging flowers under a head with a crown of roses */
function flowers(p: Part, x: number, y1: number, y0: number): void {
  stamp(p, `nm17fl${(y1 - y0).toFixed(1)}`, x, y1, 0, (q) => {
    q.box(SNOW, -0.3, 0.3, -0.62, 0.1, 0, 0.12); mask(q, SNOW, 0, -0.18, 0.14, 0.55, false);
    q.detail(0.1, () => {
      for (let k = 0; k < 7; k++) { const a = Math.PI * (0.06 + (0.88 * k) / 6); rosette(q, SNOW, Math.cos(a) * 0.4, 0.06 + Math.sin(a) * 0.26, 0.16, 0.1); }
      for (const s of [-1, 1]) q.limb(SNOW, [s * 0.18, -0.3, 0.16], [s * 0.42, -0.72, 0.08], 0.1, 0.05, 6);
      mask(q, SNOW, 0, -1.0, 0.1, 0.42, true);
      const n = Math.round((y1 - y0 - 1.3) / 0.2);
      for (let k = 0; k < n; k++) { const y = -1.35 - k * 0.2, w = 0.26 * (1 - (0.6 * k) / n); for (const s of [-1, 0, 1]) q.ball(SNOW, [s * w * 0.72 + (k % 2 ? 0.03 : -0.03), y + (s ? 0 : 0.08), 0.07], [0.11, 0.1, 0.07], 5); }
    });
  });
}
/** band of dense white vine */
function vines(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const h = y1 - y0, y = (y0 + y1) / 2; p.box('#e2dcc8', x0, x1, y0, y1, 0, z);
  tendril(p, SNOW, x0, x1, y + h * 0.08, h * 0.9, z);
  p.detail(0.1, () => { const n = Math.round((x1 - x0) / 0.13); for (let i = 0; i < n; i++) { const k = i * 2.399, u = x0 + ((i + 0.5) * (x1 - x0)) / n, v = y + Math.sin(k) * h * 0.38; p.limb(SNOW, [Math.max(x0 + 0.06, u - 0.09), v - Math.cos(k) * 0.07, z + 0.02], [Math.min(x1 - 0.06, u + 0.09), v + Math.cos(k) * 0.07, z + 0.045], 0.05, 0.035, 5); } });
}
/** oval window in a hood of sheet metal */
function oval17(p: Part, x: number, y: number, z: number, back: number): void {
  const n = 18, at = (i: number, rx: number, ry: number, d: number): [number, number, number] => { const a = (i * Math.PI * 2) / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, d]; }, m: Mat = 'metal#6d7780';
  p.curve(() => { for (let i = 0; i < n; i++) {
    p.quad(m, at(i, 0.48, 0.84, z), at(i, 0.72, 1.1, z), at(i + 1, 0.72, 1.1, z), at(i + 1, 0.48, 0.84, z)); p.quad(m, at(i, 0.72, 1.1, z), at(i, 0.78, 1.16, z - back), at(i + 1, 0.78, 1.16, z - back), at(i + 1, 0.72, 1.1, z)); p.quad(SNOW, at(i, 0.48, 0.84, z - 0.18), at(i, 0.48, 0.84, z), at(i + 1, 0.48, 0.84, z), at(i + 1, 0.48, 0.84, z - 0.18), 0.8);
    p.tri('glass#3b4a54', [x, y, z - 0.16], at(i, 0.48, 0.84, z - 0.16), at(i + 1, 0.48, 0.84, z - 0.16));
  } });
  p.box('sash#e2e0da', x - 0.47, x + 0.47, y - 0.03, y + 0.03, z - 0.16, z - 0.1);
}

/** hood that climbs to a point in the middle */
function peaked(p: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number): void {
  const path: Pt2[] = [[-1, 0], [-0.72, 0], [-0.58, 0.16], [-0.36, 0.42], [-0.16, 0.8], [0, 1], [0.16, 0.8], [0.36, 0.42], [0.58, 0.16], [0.72, 0], [1, 0]].map(([u, v]) => [x + u * half, y + v * rise]);
  for (const [lo, hi, d] of [[-0.02, 0.1, out * 0.72], [0.1, 0.2, out]]) for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]]; p.prism(m, [[a[0], a[1] + lo], [b[0], b[1] + lo], [b[0], b[1] + hi], [a[0], a[1] + hi]], 0, d); }
  for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]]; p.quad('metal#7d878c', [a[0], a[1] + 0.205, out], [b[0], b[1] + 0.205, out], [b[0], b[1] + 0.215, 0], [a[0], a[1] + 0.215, 0]); }
}
/** person of stone who lies on one arm, w long, the feet towards s; with a winged cap or with loose hair */
export function lying(p: Part, m: Mat, x: number, y: number, z: number, w: number, s: 1 | -1, cap: boolean): void {
  stamp(p, `lying${m}${s}${cap}`, x, y, z, (g) => {
    const q = new Part(), v = (a: number, b: number, c: number): V3 => [s * a, b, c];
    // seat, belly, chest, turned to the street
    q.ball(m, v(-0.16, 0.1, 0), [0.115, 0.095, 0.1], 10); q.limb(m, v(-0.17, 0.12, 0), v(-0.225, 0.25, 0.01), 0.085, 0.072, 10); q.limb(m, v(-0.225, 0.25, 0.01), v(-0.265, 0.4, 0.015), 0.074, 0.098, 10); q.ball(m, v(-0.268, 0.4, 0.015), [0.115, 0.065, 0.08], 10);
    for (const k of [-1, 1]) q.ball(m, v(-0.262 + k * 0.045, 0.385, 0.075), [0.042, 0.034, 0.026], 7);
    // neck and head, looking along the legs
    q.limb(m, v(-0.27, 0.43, 0.02), v(-0.262, 0.52, 0.03), 0.036, 0.03, 8); q.ball(m, v(-0.252, 0.572, 0.035), [0.045, 0.058, 0.048], 10); q.limb(m, v(-0.21, 0.572, 0.05), v(-0.198, 0.555, 0.055), 0.01, 0.012, 5);
    if (cap) { q.ball(m, v(-0.258, 0.605, 0.03), [0.055, 0.034, 0.055], 9); for (const k of [-1, 1]) q.limb(m, v(-0.265, 0.61, 0.03 + k * 0.045), v(-0.335, 0.685, 0.03 + k * 0.06), 0.02, 0.008, 5); }
    else for (let k = 0; k < 7; k++) q.ball(m, v(-0.29 + (k % 3) * 0.03, 0.555 + (k % 4) * 0.024, -0.005 + (k % 2) * 0.05), 0.028, 6);
    // the arm that carries the body, the other along the hip with a staff
    q.limb(m, v(-0.355, 0.42, -0.01), v(-0.43, 0.25, 0.0), 0.038, 0.031, 8); q.limb(m, v(-0.43, 0.25, 0), v(-0.4, 0.035, 0.05), 0.031, 0.022, 8); q.ball(m, v(-0.39, 0.03, 0.06), [0.035, 0.02, 0.03], 6);
    q.limb(m, v(-0.17, 0.42, 0.05), v(-0.06, 0.32, 0.1), 0.036, 0.03, 8); q.limb(m, v(-0.06, 0.32, 0.1), v(0.075, 0.3, 0.12), 0.029, 0.021, 8); q.ball(m, v(0.09, 0.3, 0.12), 0.026, 6);
    // one leg drawn up, the other stretched out
    q.limb(m, v(-0.13, 0.11, 0.05), v(0.13, 0.25, 0.06), 0.078, 0.056, 9); q.ball(m, v(0.13, 0.25, 0.06), 0.056, 8); q.limb(m, v(0.13, 0.25, 0.06), v(0.24, 0.05, 0.05), 0.052, 0.03, 8); q.limb(m, v(0.235, 0.03, 0.05), v(0.31, 0.022, 0.06), 0.028, 0.018, 6);
    q.limb(m, v(-0.12, 0.085, -0.02), v(0.18, 0.085, 0), 0.076, 0.052, 9); q.limb(m, v(0.18, 0.085, 0), v(0.43, 0.045, 0.03), 0.05, 0.028, 8); q.limb(m, v(0.43, 0.04, 0.03), v(0.485, 0.075, 0.045), 0.025, 0.017, 6);
    // cloth across the lap and down over the block
    for (let k = 0; k < 8; k++) q.limb(m, v(-0.2 + k * 0.026, 0.19 - k * 0.006, 0.07), v(-0.12 + k * 0.05, 0.02 - (k % 3) * 0.03, 0.115 + (k % 2) * 0.012), 0.022, 0.017, 5);
    q.limb(m, v(-0.25, 0.17, -0.06), v(-0.06, 0.2, 0.075), 0.034, 0.03, 7);
    g.add(q, 0, 0, 0, 0, w);
  });
}

/** number 17: striped sides, heads with flowers between the windows, a swung gable with an oval window between lying figures */
export function market17(p: Part): void {
  const L = 20.7, axes = [1.7, 5.0, 8.6, 12.1, 15.65, 19.0], mid = axes.slice(1, 5), c = 10.35, [e, f] = [3.4, 17.3];
  // stripes: all of the storey over the shop, only the sides above it
  whites(p, 0, L, 9.0, 11.8, axes.map((x, i) => [x, i % 5 ? 1.12 : 0.78, 8.6, 11.9]));
  for (const [a, b, x] of [[0, e, axes[0]], [f, L, axes[5]]]) {
    whites(p, a, b, 13.0, 16.4, [[x, 0.78, 12.9, 16.5]]); whites(p, a, b, 16.8, 18.9, [[x, 0.78, 16.6, 19]]);
    // reliefs between the first two storeys, a tablet over the next window
    tendril(p, SNOW, a + 0.35, b - 0.3, 12.55, 0.7, 0.03); shield(p, SNOW, x, 12.55, 0.04, 0.7, 0.62);
    p.box(SNOW, x - 0.52, x + 0.52, 15.62, 16.28, 0, 0.05); frame(p, SNOW, x - 0.42, x + 0.42, 15.7, 16.2, 0.05, 0.05, 0.04);
    p.box(SNOW, a, a + 0.12, 9, 19, 0, 0.05); p.box(SNOW, b - 0.12, b, 9, 19, 0, 0.05);
  }
  p.run([[0, 0], [L, 0]], [[0, 11.86], [0.06, 11.9], [0.1, 12.0], [0.06, 12.04], [0, 12.06]], SNOW);
  for (const x of mid) {
    p.box(SNOW, x - 0.95, x + 0.95, 12.42, 12.92, 0, 0.09); for (const s of [-1, 1]) p.arc(SNOW, x + s * 0.86, 12.46, 0, 0.13, 0, 0.12, 0, Math.PI * 2, 10);
    peaked(p, SNOW, x, 15.88, 1.16, 0.46, 0.4); shell(p, SNOW, x, 15.62, 0.05, 0.34); for (const s of [-1, 1]) { bracket(p, SNOW, x + s * 0.98, 15.36, 15.88, 0, 0.26, 0.22); p.limb(SNOW, [x + s * 0.32, 15.62, 0.06], [x + s * 0.72, 15.5, 0.05], 0.07, 0.03, 5); }
  }
  for (let i = 0; i < 3; i++) flowers(p, (mid[i] + mid[i + 1]) / 2, 19.85, 16.75);
  for (const x of [e + 0.02, f - 0.02]) flowers(p, x, 19.5, 18.0);
  vines(p, 0.02, L - 0.02, 18.98, 19.9, 0.05);
  // plaster shells under the eaves
  p.detail(0.1, () => { for (let i = 0; i < 12; i++) { const x = 0.9 + (i * (L - 1.8)) / 11; frame(p, SNOW, x - 0.6, x + 0.6, 22.92, 23.32, 0, 0.09, 0.05); rosette(p, SNOW, x + 0.86, 23.12, 0.02, 0.17); } });
  // attic: blocks at the sides, between them the gable
  for (const [a, b] of [[0, e], [f, L]]) { p.box(YELLOW, a, b, 24.1, 25.72, -0.1, 0.24, true); p.box(SNOW, a - 0.05, b + 0.05, 25.72, 25.84, -0.15, 0.32, true); p.box(SNOW, a + 0.35, b - 0.35, 24.75, 25.45, 0.24, 0.262); }
  const half: Pt2[] = [[e, 25.73], [4.2, 25.75], [5.0, 25.95], [5.8, 26.3], [6.4, 26.65], [7.2, 27.05], [8.0, 27.4], [8.9, 27.68], [c, 27.85]], arch: Pt2[] = [...half, ...half.slice(0, -1).reverse().map(([x, y]): Pt2 => [2 * c - x, y])];
  curved(p, SNOW, YELLOW, [[f, 24.1], ...arch.slice().reverse(), [e, 24.1]], -0.1, 0.16, 0.12);
  for (const s of [-1, 1]) {
    // white fields that follow the swing
    const o: Pt2[] = [[3.75, 24.75], [6.35, 24.75], [6.35, 26.25], [5.8, 25.95], [5.0, 25.6], [4.2, 25.42], [3.75, 25.42]].map(([x, y]): Pt2 => [s < 0 ? x : 2 * c - x, y]); p.prism(SNOW, s < 0 ? o : o.reverse(), 0.16, 0.18);
    // cloth from the urn to bunches of roses, ribbons under them
    const at = (t: number): [number, number, number] => [c + s * (0.55 + t * 3.0), 27.85 - t * 0.75 - Math.sin(t * Math.PI) * 0.62, 0.26]; const w = (t: number): number => 0.17 + 0.1 * Math.sin(t * Math.PI);
    for (let k = 0; k < 8; k++) for (const d of [-0.12, 0.1]) p.limb(SNOW, at(k / 8).map((v, i) => v + (i === 1 ? d : 0)) as [number, number, number], at((k + 1) / 8).map((v, i) => v + (i === 1 ? d : 0)) as [number, number, number], w(k / 8), w((k + 1) / 8), 6);
    for (const [x, y, r] of [[3.55, 27.1, 0.24], [1.75, 27.78, 0.24]]) for (let k = 0; k < 6; k++) { const a = k * 1.05; p.ball(SNOW, [c + s * x + Math.cos(a) * r, y + 0.12 + Math.sin(a) * r * 0.8, 0.2], [0.17, 0.15, 0.15], 6); }
    p.arc(SNOW, c + s * 3.55, 26.45, 0.1, 0.17, 0.16, 0.24, 0, Math.PI * 2, 12);
    for (let k = 0; k < 7; k++) { const g = (t: number): [number, number, number] => [c + s * (3.5 - t * 1.15), 25.75 - t * 0.5 + Math.sin(t * 9) * 0.22, 0.19]; p.limb(SNOW, g(k / 7), g((k + 1) / 7), 0.07, 0.07, 5); }
    p.limb(SNOW, [c + s * 3.55, 26.9, 0.22], [c + s * 3.55, 25.7, 0.2], 0.1, 0.05, 6);
    lying(p, '#b4aea2', c + s * 8.75, 25.98, 0.02, 2.75, s < 0 ? 1 : -1, s > 0); p.box('#b4aea2', c + s * 8.7 - 1.45, c + s * 8.7 + 1.45, 25.84, 26.0, -0.2, 0.36, true);
    // carved leaves round the window
    p.detail(0.1, () => { for (let k = 0; k < 9; k++) { const a = -0.8 + k * 0.29, u = [c + s * Math.cos(a) * 1.46, 25.7 + Math.sin(a) * 1.4], e = 0.2 + 0.16 * (k % 2); for (const t of [-0.7, 0.1, 0.9]) p.limb(SNOW, [u[0], u[1], 0.2], [u[0] + s * Math.cos(a + t) * e, u[1] + Math.sin(a + t) * e, 0.24], 0.075, 0.03, 5); if (k % 3 === 1) rosette(p, SNOW, u[0] + s * Math.cos(a) * 0.2, u[1] + Math.sin(a) * 0.2, 0.22, 0.14); } });
    oval17(p, c + s * 5.3, 28.05, -0.75, 1.6);
  }
  // deep oval window under a curled keystone
  p.arc(YELLOW, c, 25.72, 0.95, 1.3, 0.16, 0.42, 0, Math.PI * 2, 26); p.arc(SNOW, c, 25.72, 1.24, 1.36, 0.16, 0.48, 0, Math.PI * 2, 26); p.arc('glass#3b4a54', c, 25.62, 0, 0.97, 0.1, 0.18, 0, Math.PI * 2, 24); p.arc(SNOW, c, 25.62, 0.9, 0.98, 0.16, 0.24, 0, Math.PI * 2, 24);
  for (const x of [-0.14, 0.14]) p.box('sash#e6e4de', c + x - 0.06, c + x + 0.06, 24.72, 26.54, 0.16, 0.24); bracket(p, SNOW, c, 26.55, 27.3, 0.2, 0.42, 0.36); mask(p, SNOW, c, 27.25, 0.4, 0.42, false);
  // urn with roses
  p.box(SNOW, c - 0.55, c + 0.55, 27.7, 28.0, -0.2, 0.42, true); p.box(SNOW, c - 0.38, c + 0.38, 28.0, 28.55, -0.15, 0.35, true); vase(p, SNOW, c, 28.55, 0.1, 1.05); for (let k = 0; k < 9; k++) p.ball(SNOW, [c + Math.cos(k * 0.7) * 0.32, 29.65 + (k % 3) * 0.16, 0.1 + Math.sin(k * 0.7) * 0.28], 0.17, 6); p.ball(SNOW, [c, 30.1, 0.1], 0.18, 6);
  for (const d of [-0.035, 0, 0.035]) p.text('#1f4b9c', 'PENSION NEUER MARKT', c + d, 12.08 + Math.abs(d) * 0.3, 0.66, 0.22, 0.05, 7.7); p.box('metal#5c6062', c - 5.0, c + 5.0, 12.16, 12.19, 0.1, 0.2); p.box('metal#5c6062', c - 5.0, c + 5.0, 12.6, 12.63, 0.1, 0.2);
  // terrace on the ridge
  const [u, v] = [c - 4.3, c + 4.3]; p.box('#d9ccaa', u, v, 33.2, 34.35, -8.4, -7.3, true); p.box(SNOW, u - 0.05, v + 0.05, 34.35, 34.45, -8.45, -7.25, true);
  for (let i = 0; i < 9; i++) { const x = u + 1.0 + (i * (v - u - 2.0)) / 8; p.box(SNOW, x - 0.3, x + 0.3, 33.5, 34.05, -7.3, -7.28); p.arc(SNOW, x, 34.02, 0, 0.3, -7.3, -7.28, 0, Math.PI, 8); }
  for (const x of [u, v]) { p.box(SNOW, x - 0.5, x + 0.5, 33.0, 34.6, -8.4, -7.1, true); p.box(SNOW, x - 0.32, x + 0.32, 34.6, 35.3, -8.1, -7.4, true); p.lathe(SNOW, [[0.34, 35.3], [0.3, 35.5], [0.1, 36.0], [0, 36.05]], x, -7.75, 8); p.limb('metal#8b9196', [x, 36, -7.75], [x, 39.8, -7.75], 0.04, 0.02, 5); }
  p.railing('iron#3a4348', u + 0.8, v - 0.8, 34.45, 1.05, -7.6, 0.5, 0.03);
}

/** picture on yellow cloth, an old engraving: from the street only its greys and hatching can be made out */
function screen(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, seed: number): void {
  p.flat('#d0ab38', x0, x1, y0, y1, z); const [w, h] = [x1 - x0, y1 - y0], die = (k: number): number => { const v = Math.sin(k * 12.99 + seed * 78.2) * 43758.5; return v - Math.floor(v); };
  p.detail(0.06, () => {
    // figures and trees as uneven patches, wide at the foot
    for (let k = 0; k < 9; k++) {
      const c = x0 + ((k + 0.25 + die(k) * 0.5) * w) / 9, r = h * (0.18 + die(k + 20) * 0.12), top = 0.45 + die(k + 30) * 0.45, tone: Mat = (['#b6952f', '#a5872c', '#8c7428'] as const)[k % 3];
      const o: Pt2[] = [[-1.2, 0], [1.3, 0], [0.9, 0.35], [1.0, 0.55], [0.55, 0.72], [0.4, 0.95], [-0.1, 1], [-0.5, 0.86], [-0.6, 0.62], [-1.0, 0.45], [-0.8, 0.2]].map(([u, v], i): Pt2 => [Math.min(x1 - 0.02, Math.max(x0 + 0.02, c + u * r * (0.8 + die(k * 11 + i) * 0.4))), y0 + 0.02 + v * top * h]);
      const m: Pt2 = [c, y0 + top * h * 0.45]; for (let i = 0; i < o.length; i++) { const [a, b] = [o[i], o[(i + 1) % o.length]]; p.tri(tone, [m[0], m[1], z + 0.004 + k * 0.0003], [a[0], a[1], z + 0.004 + k * 0.0003], [b[0], b[1], z + 0.004 + k * 0.0003]); }
      for (let i = 0; i < 9; i++) { const y = y0 + (0.08 + i * 0.1) * top * h, l = r * (0.5 + die(k * 5 + i) * 0.5), u = c + (die(k * 7 + i) - 0.5) * r * 0.5; p.quad('#6a5822', [Math.max(x0, u - l), y, z + 0.009], [Math.min(x1, u + l), y + 0.05, z + 0.009], [Math.min(x1, u + l), y + 0.066, z + 0.009], [Math.max(x0, u - l), y + 0.022, z + 0.009]); }
    }
    for (let k = 0; k < 22; k++) { const a = x0 + die(k + 50) * w * 0.85, y = y0 + (0.6 + die(k + 90) * 0.36) * h, l = 0.2 + die(k + 130) * w * 0.12; p.quad('#ac8d2e', [a, y, z + 0.003], [Math.min(x1, a + l), y + 0.03, z + 0.003], [Math.min(x1, a + l), y + 0.048, z + 0.003], [a, y + 0.014, z + 0.003]); }
  });
}
/** number 17, ground floor to the square: a glass hall two storeys high before the house, a balcony on its roof */
export function ground17(p: Part): void {
  const L = 20.7, foot: Pt2[] = [[2.1, 0], [2.3, 1.3], [3.5, 2.3], [15.7, 2.0], [16.5, 1.0], [16.62, 0]], low: Shop = { kind: 'supermarket', from: 0, width: 13, seed: 0.44 }, high: Shop = { kind: 'food', from: 0, width: 13, seed: 0.71, floor: 4.3 };
  for (let i = 0; i + 1 < foot.length; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const front = i === 2, n = front ? 8 : 1; q.box(STEEL, 0, l, -0.4, 0.12, -0.2, 0.02);
    for (const [a, b] of [[1.85, 2.1], [4.05, 4.62], [5.72, 6.1], [7.72, 8.5]]) q.box(STEEL, -0.02, l + 0.02, a, b, -0.25, 0.05); q.box('metal#8c9192', -0.02, l + 0.02, 5.68, 5.72, 0, 0.08); q.box('metal#8c9192', -0.02, l + 0.02, 4.03, 4.06, 0, 0.08);
    for (let k = 0; k <= n; k++) { const x = Math.min(l - 0.05, Math.max(0.05, (k * l) / n)); q.box(STEEL, x - (front && k === 4 ? 0.22 : 0.05), x + (front && k === 4 ? 0.22 : 0.05), 0, 8.5, -0.2, 0.04); }
    glazed(q, low, 0.05, l - 0.05, 0.1, 1.86, -0.08, STEEL, n, front ? [3, 4] : []); glazed(q, high, 0.05, l - 0.05, 4.62, 5.72, -0.08, STEEL, n); q.flat('glass#27323a', 0.05, l - 0.05, 2.1, 4.05, -0.08); q.flat('glass#27323a', 0.05, l - 0.05, 6.1, 7.72, -0.08);
    if (front) for (const [a, b, s] of [[0.5, l / 2 - 0.24, 0.3], [l / 2 + 0.24, l - 0.5, 0.8]]) { screen(q, a, b, 6.12, 7.7, 0.02, s); screen(q, a, b, 2.12, 4.03, 0.02, s + 0.1); }
    if (front) { q.text('#2f2a1c', 'CORSO', l - 1.45, 7.05, 0.3, 0.03, 0, 6.6, true); q.box('#b5301f', l - 1.62, l - 1.28, 7.42, 7.54, 0.03, 0.04); }
    // balcony over it: a slab of stone, rails with rings of iron
    q.box('#8f8c84', -0.12, l + 0.12, 8.5, 8.62, -0.4, 0.2, true); q.box('#9c9990', -0.16, l + 0.16, 8.62, 8.68, -0.4, 0.26, true);
    for (const y of [8.78, 9.2, 9.36, 9.6]) q.box(RAIL, -0.04, l + 0.04, y, y + 0.03, 0.08, 0.11); const m = Math.max(2, Math.round(l / 0.26));
    q.detail(0.03, () => { for (let k = 0; k <= m; k++) { const x = (k * l) / m; q.box(RAIL, x - 0.01, x + 0.01, 8.68, 9.62, 0.085, 0.105); if (k < m) { q.arc(RAIL, x + l / m / 2, 9.29, 0.045, 0.07, 0.085, 0.105, 0, Math.PI * 2, 8); q.quad(RAIL, [x + 0.05, 9.0, 0.1], [x + l / m / 2, 8.8, 0.1], [x + l / m - 0.05, 9.0, 0.1], [x + l / m / 2, 9.12, 0.1]); } } });
    q.box(RAIL, -0.02, 0.03, 8.68, 9.72, 0.06, 0.12); q.ball(RAIL, [0, 9.76, 0.09], 0.05, 6);
  });
  // stone piers beside it with tall panes in green steel
  for (const [a, b, x, w] of [[0, 2.1, 1.22, 1.15], [16.62, L, 18.95, 1.8]]) {
    const o: Gap = { x, w, lo: 0, hi: 7.4 }, green: Mat = 'metal#5e7a74'; pierced(p, '#d8d6cf', a, b, -0.5, 8.55, [o], 0.36); p.courses('#d8d6cf', a, b, 0.6, 7.3, 0, 0.03, 0.6, [{ ...o, w: w + 0.1 }], 0, 0.045); plinth(p, '#a8a59c', a, b, 0.5, 0.06, [o]);
    glazed(p, { ...low, seed: 0.2 }, x - w / 2, x + w / 2, 0.05, 2.6, -0.3, green, 1, [0], 0.09); glazed(p, { ...high, seed: 0.33 }, x - w / 2, x + w / 2, 3.1, 5.6, -0.3, green, 1, [], 0.09); p.flat('glass#33454a', x - w / 2, x + w / 2, 5.6, 7.4, -0.3); for (const y of [2.6, 5.6]) p.box(green, x - w / 2, x + w / 2, y, y + (y < 3 ? 0.5 : 0.12), -0.32, -0.2);
    for (const s of [-1, 1]) bracket(p, SNOW, x + s * (w / 2 + 0.02), 7.5, 8.0, 0, 0.26, 0.2); p.box(SNOW, x - w / 2 - 0.2, x + w / 2 + 0.2, 8.0, 8.16, 0, 0.34); p.box(SNOW, x - w / 2, x + w / 2, 7.45, 7.95, 0, 0.05);
    p.run([[a, 0], [b, 0]], [[0, 8.3], [0.1, 8.36], [0.16, 8.5], [0.16, 8.6], [0, 8.64]], SNOW);
  }
}
/** number 17, the round corner: curved glass and a cream band below, a balcony of iron, a statue in a niche */
export function round17(p: Part, l: number, i: number): void {
  const shop: Shop = { kind: 'cafe', from: -1, width: 4, seed: 0.3 + i * 0.01 }, cream: Mat = 'metal#cfc4ab';
  p.box(STEEL, -0.02, l + 0.02, -0.5, 0.25, -0.1, 0.02); glazed(p, shop, 0, l, 0.25, 4.3, 0.0, STEEL, 1, [], 0.05); p.box(cream, -0.02, l + 0.02, 4.3, 5.5, 0, 0.22); p.box(STEEL, -0.02, l + 0.02, 5.5, 5.58, 0, 0.25);
  glazed(p, { ...shop, kind: 'food', floor: 5.4 }, 0, l, 5.58, 7.5, 0.03, STEEL, 1, [], 0.05); p.box(STEEL, -0.02, l + 0.02, 7.5, 8.4, 0, 0.16); p.box('metal#8c9192', -0.02, l + 0.02, 8.4, 8.6, -0.05, 0.24);
  const word = ({ 5: 'HERRN', 6: 'HUTER', 7: 'HAUS' } as Record<number, string>)[i]; if (word) p.text('metal#c9c6bc', word, l / 2, 7.8, 0.32, 0.17, 0.04, 6.4);
  if (i === 6) p.text('#5b2c22', 'CORSO', l / 2, 4.66, 0.42, 0.23, 0.05, 6);
  if (i > 2 && i < 8) {
    const z = 0.86; for (const y of [12.4, 12.95, 13.26]) p.box(RAIL, -0.06, l + 0.06, y, y + 0.03, z - 0.015, z + 0.015);
    p.detail(0.03, () => { const n = Math.round(l / 0.13); for (let k = 0; k <= n; k++) p.box(RAIL, (k * l) / n - 0.009, (k * l) / n + 0.009, 12.34, 13.28, z - 0.01, z + 0.01); for (let k = 0; k < 4; k++) p.arc(RAIL, ((k + 0.5) * l) / 4, 12.68, 0.09, 0.115, z - 0.01, z + 0.012, 0, Math.PI * 2, 10); });
    p.limb(RAIL, [0, 11.3, 0.03], [0, 12.08, 0.72], 0.035, 0.03, 6); p.limb(RAIL, [0, 11.3, 0.03], [0, 12.08, 0.03], 0.035, 0.03, 6);
  }
  if (i === 6) { p.box('#8d8672', l / 2 - 0.42, l / 2 + 0.42, 9.3, 11.2, 0.0, 0.02); p.arc('#8d8672', l / 2, 11.2, 0, 0.42, 0, 0.02, 0, Math.PI, 12); p.arc(SNOW, l / 2, 11.2, 0.42, 0.56, 0, 0.14, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(SNOW, l / 2 + s * 0.49 - 0.07, l / 2 + s * 0.49 + 0.07, 9.3, 11.2, 0, 0.14); p.box(SNOW, l / 2 - 0.6, l / 2 + 0.6, 9.12, 9.3, 0, 0.36); statue(p, '#a39d90', l / 2, 9.3, 0.16, 1.9, 3); }
  whites(p, 0, l, 9.0, 11.8, i % 2 ? [] : [[l / 2, 0.64, 8.6, 11.95]]);
  vines(p, 0, l, 19.05, 19.8, 0.03);
  if (i === 4 || i === 7) { p.box(SNOW, l / 2 - 0.3, l / 2 + 0.3, 26.2, 26.4, -0.4, 0.2, true); vase(p, SNOW, l / 2, 26.4, -0.1, 0.9); for (let k = 0; k < 6; k++) p.ball(SNOW, [l / 2 + Math.cos(k) * 0.24, 27.35 + (k % 2) * 0.16, -0.1 + Math.sin(k) * 0.2], 0.15, 6); }
}

/** garland between two points, thicker in the middle, with loose ends; lighter than the one of the palaces */
export function garland(p: Part, m: Mat, a: number, b: number, y: number, z: number, sag: number, r = 0.06): void {
  p.detail(0.08, () => {
    const n = 8, at = (k: number): V3 => { const t = k / n; return [a + (b - a) * t, y - Math.sin(t * Math.PI) * sag, z + r * 0.4]; }, w = (k: number): number => r * (0.5 + 0.7 * Math.sin((k / n) * Math.PI));
    for (let k = 0; k < n; k++) p.limb(m, at(k), at(k + 1), w(k) * (k % 2 ? 1.15 : 0.9), w(k + 1), 5); for (const x of [a, b]) p.limb(m, [x, y + r * 0.5, z + r * 0.5], [x + (x === a ? -0.2 : 0.2) * r, y - sag * 0.9, z], r * 0.75, r * 0.3, 5);
  });
}
/** ribs of a small shell */
function fan(p: Part, m: Mat, x: number, y: number, r: number): void { p.detail(0.08, () => { for (let k = 0; k < 7; k++) { const a = 0.2 + (k * (Math.PI - 0.4)) / 6; p.limb(m, [x, y, 0.03], [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.07], r * 0.08, r * 0.24, 5); } }); }

// ---------------------------------------------------------------- numbers 12, 10-11 and 9

const MINT: Mat = '#cfd4cd', TRIM12: Mat = '#d4d8d2', LEAD: Mat = 'metal#63666b';
/** courses of a pier, every other one with a flat point like a cut stone */
function gems(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h = 0.46): void {
  const n = Math.max(1, Math.round((y1 - y0) / h)), s = (y1 - y0) / n, c = (x0 + x1) / 2;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * s + 0.025, y0 + (i + 1) * s - 0.025]; p.box(m, x0, x1, a, b, 0, 0.045);
    if (i % 2) { const [l, r, d, u] = [x0 + 0.05, x1 - 0.05, a + 0.04, b - 0.04], z = 0.045, t: V3 = [c, (d + u) / 2, 0.13]; p.tri(m, [l, d, z], [r, d, z], t); p.tri(m, [r, d, z], [r, u, z], t); p.tri(m, [r, u, z], [l, u, z], t); p.tri(m, [l, u, z], [l, d, z], t); }
  }
}
/** short string of husks beside a window */
export const husks = (p: Part, m: Mat, x: number, y: number, h: number): void => p.detail(0.08, () => { const n = Math.round(h / 0.12); for (let k = 0; k < n; k++) p.ball(m, [x + (k % 2 ? 0.015 : -0.015), y - k * 0.12, 0.03], [0.055 - k * 0.003, 0.06, 0.04], 5); });
/** main cornice of number 12, metres out and up */
const EAVES12: Pt2[] = [[0, 24.42], [0.07, 24.46], [0.07, 24.56], [0.03, 24.6], [0.03, 25.3], [0.1, 25.34], [0.62, 25.36], [0.62, 25.5], [0.7, 25.54], [0.84, 25.76], [0.9, 25.92], [0.9, 26.0]];
const pair12 = (p: Part, x: number): void => { for (const s of [-1, 1]) { bracket(p, TRIM12, x + s * 0.19, 24.62, 25.34, 0.03, 0.56, 0.2); p.box(TRIM12, x + s * 0.19 - 0.13, x + s * 0.19 + 0.13, 25.28, 25.35, 0.03, 0.62); } };
/** carved crest over a window under the eaves: ears, a stone in the middle, a small shell on it */
function crest12(p: Part, x: number, half: number, y: number): void {
  for (const s of [-1, 1]) { p.box(TRIM12, Math.min(x + s * half, x + s * (half + 0.14)), Math.max(x + s * half, x + s * (half + 0.14)), y - 0.5, y, 0, 0.09); p.box(TRIM12, Math.min(x + s * 0.24, x + s * (half + 0.14)), Math.max(x + s * 0.24, x + s * (half + 0.14)), y, y + 0.08, 0, 0.12); }
  p.prism(TRIM12, [[x - 0.13, y - 0.22], [x + 0.13, y - 0.22], [x + 0.2, y + 0.26], [x - 0.2, y + 0.26]], 0, 0.14); p.arc(TRIM12, x, y + 0.24, 0.16, 0.26, 0, 0.17, 0, Math.PI, 10); shell(p, TRIM12, x, y + 0.24, 0.06, 0.2);
}
/** number 12, what the storeys have besides hoods: cut stones, masks, husks, swags, paired consoles; it goes `from` one end `to` the other, the rest is round corner */
export function market12(p: Part, L: number, axes: number[], half: number, from: number, to: number, long: boolean): void {
  const m = TRIM12; p.run([[from, 0], [to, 0]], EAVES12, m); p.run([[from, 0], [to, 0]], [[0.9, 25.98], [0.96, 26.0], [0.96, 26.04], [0.1, 26.16]], 'metal#8b9290');
  tendril(p, m, from + 0.1, to - 0.1, 24.96, 0.5, 0.04);
  for (const x of long ? [2.6, 7.4, 12.3, 17.0, 20.4] : [0.42, 3.2, 5.6]) pair12(p, x);
  const ends = [0, ...axes.map((x) => x + half + 0.28)], starts = [...axes.map((x) => x - half - 0.28), L];
  for (let i = 0; i <= axes.length; i++) { const [a, b] = [Math.max(from, ends[i]) + 0.03, Math.min(to, starts[i]) - 0.03]; if (b - a > 1.3) { gems(p, m, a, (a + b) / 2 - 0.03, 9.05, 11.8); gems(p, m, (a + b) / 2 + 0.03, b, 9.05, 11.8); } else if (b - a > 0.3) gems(p, m, a, b, 9.05, 11.8); }
  if (!long) { for (const [a, b] of [[12.95, 16.8], [17.4, 21.1], [21.7, 24.4]]) gems(p, m, 0.04, 0.72, a, b); gems(p, m, 0.04, 1.0, 5.0, 7.9, 0.5); for (const [a, b] of [[2.98, 3.24], [5.56, 5.82]]) gems(p, m, a, b, 5.0, 7.9, 0.5); }
  axes.forEach((x, i) => {
    if (long && i === axes.length - 1) { crest12(p, x, 0.62, 23.6); return; }
    // keystone with ears over the small panes, scrolls between the belts
    p.prism(m, [[x - 0.14, 11.02], [x + 0.14, 11.02], [x + 0.24, 11.66], [x - 0.24, 11.66]], 0, 0.15); for (const s of [-1, 1]) p.box(m, Math.min(x + s * 0.24, x + s * (half + 0.1)), Math.max(x + s * 0.24, x + s * (half + 0.1)), 11.36, 11.44, 0, 0.1);
    tendril(p, m, x - 0.42, x + 0.42, 8.68, 0.3, 0.03);
    mask(p, m, x, 16.02, 0.12, 0.42, true); husks(p, m, x - half - 0.24, 15.6, 0.9); husks(p, m, x + half + 0.24, 15.6, 0.9); husks(p, m, x - half - 0.24, 19.6, 0.9); husks(p, m, x + half + 0.24, 19.6, 0.9);
    // head of a ram: long face, two curled horns
    p.detail(0.1, () => { p.limb(m, [x, 20.1, 0.1], [x, 19.78, 0.14], 0.085, 0.05, 7); for (const s of [-1, 1]) p.arc(m, x + s * 0.15, 20.04, 0.05, 0.1, 0.04, 0.13, 0, Math.PI * 2, 9); });
    frame(p, m, x - half * 0.8, x + half * 0.8, 12.42, 12.76, 0, 0.05, 0.035); tendril(p, m, x - half * 0.65, x + half * 0.65, 12.59, 0.2, 0.02);
    garland(p, m, x - half * 0.7, x + half * 0.7, 17.24, 0.03, 0.12, 0.05);
    for (const u of long ? [x - 0.75, x + 0.75] : [x]) crest12(p, u, long ? 0.55 : 0.62, 23.6);
    if (!long && i < 2) { const u = (x + axes[i + 1]) / 2; frame(p, m, u - 0.34, u + 0.34, 21.95, 24.1, 0, 0.03, 0.03); }
  });
  if (!long) for (const x of axes) p.box('sash#e4e4de', x - (x === 4.4 ? 0.87 : 0.7), x + (x === 4.4 ? 0.87 : 0.7), 5.68, 5.75, -0.2, -0.13);
  if (!long) { p.box('#f0efe9', 5.62, 5.86, 5.35, 5.62, 0, 0.06); p.text('#26303c', '12', 5.74, 5.43, 0.13, 0.062, 0, 6); }
}

/** white dormer with a curled gable, front at z */
function lucarne(p: Part, x: number, w: number, y0: number, y1: number, z: number, back: number, rich: boolean): void {
  const m: Mat = '#d6d8d4', h = w / 2, sash: Mat = 'sash#dfe0dc';
  if (!rich) {
    p.box(LEAD, x - h, x + h, y0, y1, z - back, z - 0.02, true); p.flat('glass#33424a', x - h + 0.13, x + h - 0.13, y0 + 0.14, y1 - 0.14, z); frame(p, sash, x - h + 0.05, x + h - 0.05, y0 + 0.05, y1 - 0.05, z - 0.02, 0.09, 0.05);
    p.box(sash, x - 0.03, x + 0.03, y0 + 0.1, y1 - 0.1, z, z + 0.03); for (let k = 1; k < 4; k++) p.box(sash, x - h + 0.1, x + h - 0.1, y0 + (k * (y1 - y0)) / 4 - 0.015, y0 + (k * (y1 - y0)) / 4 + 0.015, z, z + 0.025);
    p.box(LEAD, x - h - 0.08, x + h + 0.08, y1, y1 + 0.07, z - back, z + 0.1, true); return;
  }
  const o: Gap = { x, w: w * 0.5, lo: y0 + 0.12, hi: y1 - 0.42, rise: w * 0.25 }, q = new Part(); pierced(q, m, x - h, x + h, y0, y1 - 0.25, [o], 0.2); q.pane({ x, w: o.w, lo: o.lo, hi: o.hi, arch: true }, -0.18, sash, 2, 3, 0.05, '#33424a'); p.add(q, 0, 0, z);
  for (const s of [-1, 1]) { p.box(m, Math.min(x + s * h, x + s * (h + 0.02)), Math.max(x + s * h, x + s * (h + 0.02)), y0, y1 - 0.25, z - back, z, true); p.box(m, x + s * (h - 0.13) - 0.12, x + s * (h - 0.13) + 0.12, y0, y1 - 0.4, z, z + 0.08); const b = new Part(); bracket(b, m, 0, 0, 0.36, 0, 0.16, 0.2); p.add(b, x + s * (h - 0.13), y1 - 0.74, z + 0.06); }
  const top = bow(x, y1 - 0.62, w * 0.62, 28, 152, 10, w * 0.62), g = new Part(); curved(g, m, m, [[x + h + 0.12, y1 - 0.3], ...top, [x - h - 0.12, y1 - 0.3]], -0.12, 0.12, 0.1); g.prism(m, [[x - 0.12, y1 - 0.5], [x + 0.12, y1 - 0.5], [x + 0.19, y1 + 0.06], [x - 0.19, y1 + 0.06]], 0, 0.26); p.add(g, 0, 0, z);
  p.box(LEAD, x - h, x + h, y1 - 0.25, y1 + 0.02, z - back, z - 0.1, true);
}
/** number 12, roof to the square: a steep slope of sheet metal with three dormers, a flat top behind its edge */
export function roof12(p: Part): void {
  const [x0, x1] = [0.12, 7.0], line: Array<[number, number]> = [[26.1, 0.3], [27.75, 0.08], [29.1, -0.42]];
  for (let i = 0; i < 2; i++) { const [[y0, z0], [y1, z1]] = [line[i], line[i + 1]]; p.quad(LEAD, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]); p.quad(LEAD, [x0, y0, -3.4], [x0, y0, z0], [x0, y1, z1], [x0, y1, -3.4]); p.quad(LEAD, [x1, y0, z0], [x1, y0, -3.4], [x1, y1, -3.4], [x1, y1, z1]); p.detail(0.06, () => { for (let x = x0 + 0.55; x < x1; x += 0.6) p.limb('metal#55585d', [x, y0, z0 + 0.01], [x, y1, z1 + 0.01], 0.018, 0.018, 4); }); }
  p.quad(LEAD, [x0, 29.1, -0.42], [x1, 29.1, -0.42], [x1, 29.22, -3.4], [x0, 29.22, -3.4]); p.box('metal#4c4f54', x0 - 0.04, x1 + 0.06, 29.02, 29.16, -0.62, -0.26, true);
  lucarne(p, 1.85, 0.86, 26.55, 28.2, 0.3, 1.0, false); lucarne(p, 4.1, 1.2, 26.35, 28.75, 0.34, 1.2, true); lucarne(p, 6.05, 0.86, 26.55, 28.2, 0.3, 1.0, false);
  // wall between the main roof and the round corner
  p.quad('#cfd2cd', [7.0, 27.4, -0.02], [7.95, 27.4, -4.5], [7.95, 30.32, -4.5], [7.0, 27.7, -0.02]);
}
/** its side to Plankengasse: a strip of slope, small white dormers */
export function side12n(p: Part, axes: number[]): void {
  p.quad(LEAD, [1.4, 26.1, 0.3], [20.87, 26.1, 0.3], [20.87, 28.15, 0.03], [1.4, 28.15, 0.03]);
  p.quad(LEAD, [1.4, 28.15, 0.03], [20.87, 28.15, 0.03], [20.87, 28.2, -1.2], [1.4, 28.2, -1.2]);
  for (const x of axes) lucarne(p, x, 1.05, 26.3, 28.3, 0.4, 1.6, true);
}

/** number 12, the round corner: a circle that stands a little out of both fronts, three windows in every storey, a drum with a round window and a dark dome */
export function turret12(p: Part): void {
  const r = 2.65, cx = 1.338, cz = -2.169, a = -0.159, end = 1.079, h = r * end, m = TRIM12, sash: Mat = 'sash#e4e4de', f = new Part();
  const wins = ([[9.3, 11.0], [13.3, 15.45], [17.5, 19.45], [21.75, 23.35]] as Pt2[]).flatMap(([lo, hi]) => [-1, 0, 1].map((s): Win => ({ x: s * 1.32, w: s ? 0.86 : 1.14, lo, hi })));
  high(f, MINT, -h, h, 8.3, 26.0, wins, 0.26); glaze(f, sash, wins.filter((w) => w.lo < 10), 3, 6, 0.2); glaze(f, sash, wins.filter((w) => w.lo > 10), 2, 0, 0.2);
  for (const w of wins) frame(f, m, w.x - w.w / 2 - 0.13, w.x + w.w / 2 + 0.13, w.lo - 0.05, w.hi + 0.13, 0, 0.12, 0.07);
  for (const s of [-1, 1]) for (const [u, v] of [[9.05, 11.8], [12.95, 16.0], [17.4, 20.0], [21.8, 24.35]]) gems(f, m, s < 0 ? -h + 0.05 : 2.06, s < 0 ? -2.06 : h - 0.05, u, v);
  for (const s of [-1, 0, 1]) { f.prism(m, [[s * 1.32 - 0.13, 11.05], [s * 1.32 + 0.13, 11.05], [s * 1.32 + 0.2, 11.6], [s * 1.32 - 0.2, 11.6]], 0, 0.14); if (s) { garland(f, m, s * 1.32 - 0.3, s * 1.32 + 0.3, 17.24, 0.03, 0.12, 0.05); crest12(f, s * 1.32, 0.5, 23.6); } }
  // one broad hood over the three windows, carving under it
  swing(f, m, 0, 15.98, 2.02, 0.95, 0.4); swing(f, m, 0, 20.0, 2.0, 0.55, 0.38);
  for (const s of [-1, 1]) { tendril(f, m, s < 0 ? -1.75 : 0.25, s < 0 ? -0.25 : 1.75, 15.84, 0.26, 0.03); f.detail(0.1, () => { for (let k = 0; k < 7; k++) { const u = 0.3 + k * 0.13; f.limb(m, [s * u, 16.05 + 0.32 * Math.cos(k * 0.24), 0.05], [s * (u + 0.16), 15.98 + 0.5 * Math.cos(k * 0.26) - (k % 2) * 0.12, 0.09], 0.07, 0.035, 5); } }); husks(f, m, s * 1.95, 15.6, 0.9); husks(f, m, s * 1.95, 19.7, 0.9); tendril(f, m, s < 0 ? -1.6 : 0.2, s < 0 ? -0.2 : 1.6, 19.84, 0.26, 0.03); }
  mask(f, m, 0, 16.42, 0.2, 0.56, true); f.limb(m, [0, 16.2, 0.08], [0, 15.75, 0.06], 0.2, 0.1, 8); mask(f, m, 0, 20.12, 0.12, 0.34, true); shell(f, m, 0, 24.05, 0.05, 0.4); shield(f, m, 0, 23.85, 0.06, 0.5, 0.5);
  tendril(f, m, -h + 0.1, h - 0.1, 24.96, 0.5, 0.04); for (const x of [-2.35, -0.78, 0.78, 2.35]) pair12(f, x);
  // consoles under the balcony, a bearded head on a shield over the shell
  for (const x of [-1.98, -0.72, 0.72, 1.98]) { bracket(f, m, x, 10.95, 12.12, 0.02, 0.72, 0.26); f.ball(m, [x, 11.05, 0.1], [0.1, 0.16, 0.1], 7); }
  tendril(f, m, -2.4, -0.5, 8.72, 0.34, 0.05); tendril(f, m, 0.5, 2.4, 8.72, 0.34, 0.05);
  { const q = new Part(); shield(q, m, 0, 8.22, 0.34, 0.86, 0.78); mask(q, m, 0, 8.82, 0.42, 0.62, true); for (const s of [-1, 1]) q.limb(m, [s * 0.3, 8.7, 0.3], [s * 0.56, 8.3, 0.26], 0.09, 0.05, 6); f.add(q, 0, 0, 0); }
  for (let k = -6; k <= 6; k++) { const x = k * 0.36; f.limb(m, [x * 0.72, 7.42, -0.28], [x, 8.12, 0.2], 0.07, 0.15, 6); }
  bend(p, f, cx, cz, r, a, 0.5);
  const ring = (mat: Mat, prof: Pt2[], e = end, seg = 26) => p.lathe(mat, prof.map(([d, y]): Pt2 => [r + d, y]), cx, cz, seg, a - e, a + e);
  ring(m, [[-0.75, 7.0], [-0.55, 7.2], [-0.3, 7.5], [0.02, 7.95], [0.2, 8.12], [0.32, 8.2], [0.32, 8.34], [0.38, 8.4], [0.02, 8.48]], 1.35); ring(m, [[0, 8.92], [0.12, 8.96], [0.16, 9.04], [0, 9.1]]);
  ring(m, [[0, 12.82], [0.1, 12.86], [0.12, 12.96], [0, 13.0]]); ring(m, [[0, 17.3], [0.1, 17.34], [0.14, 17.44], [0, 17.5]]); ring(m, [[0, 21.15], [0.1, 21.22], [0.14, 21.36], [0.28, 21.46], [0.28, 21.58], [0, 21.7]]);
  ring(m, EAVES12); ring('metal#8b9290', [[0.9, 25.98], [0.96, 26.0], [0.96, 26.04], [0.02, 26.16]]);
  // the balcony follows the same circle, a metre further out, until it meets the flat fronts
  ring(m, [[0, 11.98], [0.35, 12.02], [0.62, 12.12], [0.8, 12.14], [0.88, 12.24], [0.95, 12.26], [0.95, 12.36], [0, 12.42]], 1.5, 34);
  const g = new Part(), R = r + 0.86, w = R * 1.47, n = 14;
  for (const [y, t] of [[12.46, 0.03], [12.62, 0.02], [13.2, 0.02], [13.32, 0.045]]) g.box(IRON, -w, w, y, y + t, -0.02, 0.02);
  for (let k = 0; k <= n; k++) g.box(IRON, -w + (k * 2 * w) / n - 0.014, -w + (k * 2 * w) / n + 0.014, 12.4, 13.34, -0.014, 0.014);
  for (let k = 0; k < n; k++) scrollwork(g, IRON, -w + ((k + 0.06) * 2 * w) / n, -w + ((k + 0.94) * 2 * w) / n, 12.63, 13.2, 0, 0.5);
  bend(p, g, cx, cz, R, a, 0.4);
  // drum, its round window to the square, the year beside it
  const drum = 2.4, d = new Part(), all = Math.PI * 2;
  p.lathe(m, [[2.72, 26.1], [2.66, 26.4], [2.52, 26.8], [2.42, 27.25], [2.4, 27.5], [2.4, 28.75], [2.46, 28.8], [2.46, 28.92], [2.4, 28.96], [2.4, 29.05], [2.6, 29.2], [2.82, 29.32], [2.86, 29.42], [2.86, 29.54], [2.4, 29.62]], cx, cz, 40, 0, all);
  d.arc(m, 0, 28.0, 0.44, 0.62, 0, 0.12, 0, all, 22); d.arc(m, 0, 28.0, 0.56, 0.68, 0, 0.18, 0, all, 22); d.arc('glass#33424a', 0, 28.0, 0, 0.45, 0, 0.02, 0, all, 20); d.box(sash, -0.03, 0.03, 27.57, 28.43, 0.02, 0.05); d.box(sash, -0.43, 0.43, 27.97, 28.03, 0.02, 0.05);
  shield(d, m, 0, 28.72, 0.14, 0.4, 0.4); for (const s of [-1, 1]) { frame(d, m, s * 1.28 - 0.5, s * 1.28 + 0.5, 27.5, 28.5, 0, 0.05, 0.04); garland(d, m, s * 1.28 - 0.3, s * 1.28 + 0.3, 28.92, 0.05, 0.12, 0.05); d.box(m, s * 2.2 - 0.24, s * 2.2 + 0.24, 26.6, 28.8, -0.02, 0.1); d.box(m, s * 2.2 - 0.3, s * 2.2 + 0.3, 26.35, 26.75, 0, 0.32); bracket(d, m, s * 2.2, 26.7, 27.5, 0.05, 0.3, 0.3); }
  d.text(m, '18', -1.2, 27.85, 0.3, 0.02, 0.03, 6.6); bend(p, d, cx, cz, drum, -0.36, 0.4);
  const roof: Mat = '#45403d'; p.lathe(roof, [[2.42, 29.56], [2.5, 29.8], [2.52, 30.1], [2.42, 30.5], [2.18, 30.9], [1.75, 31.25], [1.15, 31.52], [0.6, 31.7], [0.34, 31.95], [0.2, 32.35], [0.08, 32.95], [0, 33.0]], cx, cz, 32, 0, all);
  const rib = ([[2.54, 29.8], [2.56, 30.1], [2.46, 30.5], [2.21, 30.92], [1.77, 31.29], [1.16, 31.56], [0.6, 31.73]] as Pt2[]);
  for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4 + 0.2, at = ([u, y]: Pt2): V3 => [cx + Math.sin(t) * u, y, cz + Math.cos(t) * u]; for (let i = 0; i + 1 < rib.length; i++) p.limb('#37322f', at(rib[i]), at(rib[i + 1]), 0.085, 0.085, 5); }
  p.ball('metal#4a4642', [cx, 33.08, cz], 0.11, 8); p.limb('iron#2b2b2c', [cx, 33.1, cz], [cx, 34.1, cz], 0.02, 0.012, 5); p.box('metal#8a7d66', cx - 0.02, cx + 0.42, 33.6, 33.76, cz - 0.01, cz + 0.01, true); p.box('iron#2b2b2c', cx - 0.25, cx, 33.66, 33.69, cz - 0.01, cz + 0.01, true);
}
const DRESS12: Shop = { kind: 'fashion', from: 0, width: 12, seed: 0.62 };
/** number 12, ground floor: glass in dark steel under a white band with wide-set letters */
export function ground12(p: Part): void {
  const L = 9.33, dark: Mat = 'metal#26282a', band: Mat = '#d9d9d5', wall = MINT;
  p.box(dark, 0, L, -0.5, 0.18, -0.3, 0.02); p.box(band, 0, L + 0.06, 3.6, 4.62, -0.3, 0.16); p.box('metal#8c9192', 0, L + 0.08, 4.62, 4.7, -0.3, 0.2); p.flat(dark, 0, L, 3.4, 3.62, -0.1);
  const xs = [0.14, 2.2, 4.5, 6.8, 9.2]; for (let i = 0; i < 4; i++) glazed(p, DRESS12, xs[i] + 0.12, xs[i + 1] - 0.12, i === 2 ? 0.04 : 0.18, 3.42, -0.14, dark, 2, i === 2 ? [0, 1] : [], 0.05);
  for (const x of xs) p.box('#c9cbc6', x - 0.13, x + 0.13, -0.5, 3.6, -0.3, 0.05);
  [2.0, 3.2, 4.35, 5.7, 7.1].forEach((x, i) => p.text('metal#1d1d1f', 'FLAMM'[i], x, 3.76, 0.72, 0.16, 0.03, 6.4));
  // the wall over it goes on under the round corner
  p.flat(wall, 7.56, L, 4.7, 8.35, 0); gems(p, TRIM12, 7.62, L - 0.08, 5.0, 7.7, 0.5);
}
export function groundP12(p: Part): void { p.flat(MINT, 0, 1.12, 4.7, 8.35, 0); gems(p, TRIM12, 0.06, 1.1, 5.0, 7.7, 0.5); }
export function groundCorner12(p: Part): void {
  const L = 2.47, dark: Mat = 'metal#26282a', c = L / 2, m = TRIM12, w: Win = { x: c, w: 1.4, lo: 5.0, hi: 7.0 };
  p.box(dark, 0, L, -0.5, 0.18, -0.3, 0.02); glazed(p, DRESS12, 0.1, L - 0.1, 0.18, 3.42, -0.12, dark, 1, [], 0.05); p.flat(dark, 0, L, 3.4, 3.62, -0.1); p.box('#d9d9d5', -0.1, L + 0.1, 3.6, 4.62, -0.3, 0.16); p.box('metal#8c9192', -0.12, L + 0.12, 4.62, 4.7, -0.3, 0.2);
  for (const x of [0.05, L - 0.05]) p.box('#c9cbc6', x - 0.08, x + 0.08, -0.5, 3.6, -0.3, 0.05);
  p.wall(MINT, 0, L, 4.7, 8.6, [w], 0, 0.26); p.casement(w, -0.2, 'sash#e4e4de', 2, 1, '#33424a');
  // round shoulders of the opening
  for (const s of [-1, 1]) { const k = bow(0, 0, 0.42, 0, 90, 6), o: Pt2[] = [[0, 0], ...k.map(([u, v]): Pt2 => [s * (u - 0.42), v - 0.42])]; p.prism(MINT, (s > 0 ? o : o.slice().reverse()).map(([u, v]): Pt2 => [c + s * 0.7 + u, 7.0 + v]), -0.2, 0); }
  frame(p, m, c - 0.84, c + 0.84, 4.92, 7.12, 0, 0.12, 0.05);
}

/** number 10-11: pale stone, arches with cords over the shop, an oriel with a loggia and a bell of copper, a steep gable full of stucco */
const CREAM: Mat = '#d0cabf', STUCCO: Mat = '#d6d1c7', STONE10: Mat = '#c4bba8', COPPER: Mat = 'metal#7c9c8c', GREEN10: Mat = 'sash#22352f';
/** curl of stucco with leaves, w across; s: which way it turns */
export function curl(p: Part, x: number, y: number, z: number, w: number, s: 1 | -1, turn: number): void {
  stamp(p, `nm10curl${s}${turn.toFixed(1)}`, x, y, z, (g) => {
    const q = new Part(), at = (t: number): Pt2 => { const r = 0.46 * (1 - t * 0.8), a = turn + s * t * 7.2; return [Math.cos(a) * r, Math.sin(a) * r]; };
    for (let k = 0; k < 11; k++) { const [u, v] = [at(k / 11), at((k + 1) / 11)]; q.limb(STUCCO, [...u, 0.03], [...v, 0.04], 0.075 - k * 0.003, 0.072 - k * 0.003, 5); if (k % 2 === 0 && k < 9) q.limb(STUCCO, [...u, 0.05], [u[0] * 1.42 + s * v[1] * 0.2, u[1] * 1.42 - s * v[0] * 0.2, 0.02], 0.08, 0.025, 5); }
    q.ball(STUCCO, [0, 0, 0.05], [0.09, 0.09, 0.07], 6); g.add(q, 0, 0, 0, 0, w);
  });
}
/** upright stem with pairs of leaves, h high */
function stem(p: Part, x: number, y: number, h: number, w: number): void {
  p.detail(0.1, () => { const n = Math.max(3, Math.round(h / 0.28)); p.limb(STUCCO, [x, y, 0.03], [x, y + h, 0.03], 0.045, 0.02, 5); for (let k = 0; k < n; k++) { const v = y + (k * h) / n, r = w * (0.55 - (0.38 * k) / n); for (const s of [-1, 1]) { p.limb(STUCCO, [x, v, 0.04], [x + s * r, v + 0.16, 0.06], 0.05, 0.07, 5); p.limb(STUCCO, [x + s * r, v + 0.16, 0.06], [x + s * r * 0.7, v + 0.3, 0.05], 0.065, 0.02, 5); } } p.ball(STUCCO, [x, y + h, 0.05], [0.09, 0.12, 0.07], 7); });
}
/** hanging one, a shell at the top */
export function drop10(p: Part, x: number, y: number, h: number, w: number): void {
  fan(p, STUCCO, x, y - 0.1, w * 0.42); p.detail(0.1, () => { const n = Math.round(h / 0.2); for (let k = 0; k < n; k++) { const v = y - 0.25 - (k * h) / n, r = w * 0.42 * (1 - k / n); for (const s of [-1, 1]) p.limb(STUCCO, [x, v, 0.05], [x + s * r, v + 0.08 - (k % 2) * 0.16, 0.05], 0.06, 0.035, 5); p.ball(STUCCO, [x, v, 0.06], 0.05, 5); } });
}
/** the messenger of the gods on one foot, a hand to the sky, h tall to the crown of his hat */
function mercury(p: Part, x: number, y: number, z: number, h: number): void {
  const m: Mat = 'metal#3a4440', q = new Part();
  q.limb(m, [0, 0, 0], [0.01, 0.05, 0.03], 0.022, 0.03, 6); q.limb(m, [0, 0.03, 0], [0.015, 0.27, 0.015], 0.024, 0.043, 8); q.limb(m, [0.015, 0.27, 0.015], [-0.01, 0.52, 0], 0.044, 0.064, 8);
  q.limb(m, [0.03, 0.51, 0], [0.075, 0.31, 0.06], 0.06, 0.042, 8); q.limb(m, [0.075, 0.31, 0.06], [0.13, 0.13, -0.05], 0.04, 0.022, 8); q.limb(m, [0.13, 0.13, -0.05], [0.15, 0.08, -0.02], 0.02, 0.014, 5);
  q.limb(m, [0.005, 0.51, 0], [0.0, 0.64, 0.01], 0.078, 0.07, 9); q.limb(m, [0, 0.64, 0.01], [-0.015, 0.79, 0.01], 0.07, 0.092, 9); q.ball(m, [-0.015, 0.8, 0.008], [0.115, 0.05, 0.065], 9);
  q.limb(m, [-0.015, 0.83, 0.01], [-0.02, 0.88, 0.02], 0.032, 0.028, 7); q.ball(m, [-0.02, 0.925, 0.025], [0.046, 0.058, 0.05], 9); q.ball(m, [-0.02, 0.965, 0.02], [0.075, 0.018, 0.075], 9); q.ball(m, [-0.02, 0.975, 0.02], [0.045, 0.03, 0.045], 8);
  q.limb(m, [-0.12, 0.8, 0.01], [-0.17, 0.96, 0.03], 0.036, 0.028, 7); q.limb(m, [-0.17, 0.96, 0.03], [-0.13, 1.14, 0.04], 0.027, 0.018, 7); q.limb(m, [-0.13, 1.14, 0.04], [-0.125, 1.21, 0.045], 0.016, 0.006, 5);
  q.limb(m, [0.09, 0.8, 0.01], [0.18, 0.67, 0.03], 0.036, 0.028, 7); q.limb(m, [0.18, 0.67, 0.03], [0.27, 0.74, 0.1], 0.027, 0.019, 7); q.limb(m, [0.23, 0.58, 0.09], [0.31, 0.93, 0.11], 0.01, 0.01, 5); for (const s of [-1, 1]) { q.limb(m, [0.305, 0.9, 0.11], [0.305 + s * 0.06, 0.95, 0.11], 0.014, 0.004, 5); q.limb(m, [-0.02, 0.965, 0.02], [-0.02 + s * 0.1, 1.02, 0], 0.014, 0.005, 5); }
  p.add(q, x, y, z, 0.35, h);
}
/** wall that climbs behind the roof in steps, pale caps on them */
function stepped(p: Part, x: number): void {
  for (let k = 0; k < 6; k++) { const [z1, y] = [-0.05 - k * 0.72, 25.7 + k * 0.56]; p.box('#bdbab2', x - 0.2, x + 0.2, 24.6, y, z1 - 0.72, z1, true); p.box('#d9d8d3', x - 0.27, x + 0.27, y, y + 0.14, z1 - 0.78, z1 + 0.06, true); }
}
export function market10(p: Part): void {
  const L = 12.42, m = STUCCO, c = 5.95, foot: Pt2[] = [[c - 1.6, 0], [c - 0.95, 0.95], [c + 0.95, 0.95], [c + 1.6, 0]], rope = (x0: number, y0: number, x1: number, y1: number, z: number): void => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.16)); for (let i = 0; i < n; i++) p.ball(m, [x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + ((i + 0.5) * (y1 - y0)) / n, z], [0.075, 0.075, 0.06], 5); };
  // cords round the arches over the shop, on small consoles; low rails before their panes
  for (const [x, w] of [[1.5, 1.2], [4.55, 2.08], [7.5, 2.08], [10.55, 2.08]]) {
    const r = w / 2 + 0.2, y = 7.8 - w / 2; p.detail(0.06, () => { const n = Math.round((Math.PI * r) / 0.17); for (let i = 0; i <= n; i++) { const a = (i * Math.PI) / n; p.ball(STONE10, [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.1], [0.08, 0.08, 0.07], 5); } });
    for (const s of [-1, 1]) { bracket(p, STONE10, x + s * r, y - 0.42, y + 0.02, 0, 0.16, 0.2); p.ball(STONE10, [x + s * r, y - 0.42, 0.06], [0.09, 0.07, 0.07], 6); }
    scrollwork(p, IRON, x - w / 2, x + w / 2, 5.2, 5.7, -0.04, 0.45); for (const v of [5.17, 5.72]) p.box(IRON, x - w / 2, x + w / 2, v, v + 0.03, -0.055, -0.02);
  }
  // figure under a small canopy, big shields between the arches
  p.box(STONE10, 2.5, 3.05, 4.95, 5.1, 0, 0.36); bracket(p, STONE10, 2.78, 4.5, 4.97, 0, 0.28, 0.34); statue(p, '#c9c1ae', 2.78, 5.1, 0.16, 1.3, 2); p.lathe(STONE10, [[0.3, 6.62], [0.32, 6.75], [0.2, 6.9], [0.06, 7.1], [0, 7.12]], 2.78, 0.05, 9);
  for (const x of [2.78, 9.05]) { cartouche(p, STONE10, x, 7.45, 0.85); mask(p, STONE10, x, 8.15, 0.1, 0.3, false); drop10(p, x, 7.35, 0.55, 0.36); }
  // pairs of windows: small columns between the round ones, gables over the next, crests over the third
  for (const [x, w] of [[2.12, 1.05], [10.07, 1.2]]) {
    for (const u of [x - w / 2 - 0.56, x, x + w / 2 + 0.56]) { post(p, m, u, 0.08, 9.78, 11.35, 0.075, 8, 0.15); p.box(m, u - 0.12, u + 0.12, 11.3, 11.42, 0, 0.18); }
    p.box(m, x - w - 0.35, x + w + 0.35, 9.52, 9.68, 0, 0.24); for (const s of [-1, 0, 1]) { bracket(p, m, x + s * (w + 0.1), 9.16, 9.54, 0, 0.18, 0.18); p.ball(m, [x + s * (w + 0.1), 9.14, 0.08], 0.075, 6); }
    p.box(m, x - w - 0.42, x + w + 0.42, 16.08, 16.24, 0, 0.26); teeth(p, m, [[x - w - 0.4, 0], [x + w + 0.4, 0]], 15.94, 16.08, 0, 0.17, 0.17); p.prism(m, [[x - 0.62, 16.26], [x + 0.62, 16.26], [x, 17.02]], 0, 0.12);
    for (const s of [-1, 1]) { const o: Pt2[] = [[x + s * 0.72, 16.24], [x + s * 0.72, 16.36], [x, 17.2], [x, 17.06]]; p.prism(m, s > 0 ? o : o.reverse(), 0, 0.22); mask(p, m, x + s * 0.84, 16.62, 0.06, 0.5, s > 0); p.arc(m, x + s * 0.84, 16.62, 0.32, 0.38, 0, 0.05, 0, Math.PI * 2, 14); }
    p.detail(0.08, () => rosette(p, m, x, 16.52, 0.12, 0.24)); p.box(m, x - w - 0.42, x + w + 0.42, 17.1, 17.24, 0, 0.2);
    p.box(m, x - w - 0.36, x + w + 0.36, 19.3, 19.42, 0, 0.17); curl(p, x - 0.42, 19.62, 0.03, 0.42, 1, 0); curl(p, x + 0.42, 19.62, 0.03, 0.42, -1, Math.PI); shell(p, m, x, 19.5, 0.05, 0.3);
    // boxes of geraniums on the sills
    for (const s of [-1, 1]) { const u = x + s * (w / 2 + 0.03); p.box('#4c4a44', u - w * 0.42, u + w * 0.42, 13.6, 13.78, 0.02, 0.22); p.detail(0.05, () => { for (let k = 0; k < 11; k++) { const e = u + (k / 10 - 0.5) * w * 0.86; p.ball(k % 3 ? '#8c2f2c' : '#3e5a38', [e, 13.84 + ((k * 7) % 5) * 0.035, 0.12 + ((k * 3) % 4) * 0.045], 0.075, 5); } }); }
    for (const s of [-1, 1]) shell(p, m, x + s * w * 0.62, 13.1, 0.04, 0.22);
  }
  // stems and hanging ornament beside them
  for (const x of [0.42, 3.8, 8.05, 11.95]) { stem(p, x, 13.5, 1.5, 0.52); if (x < 12) drop10(p, x, 19.75, 1.5, 0.5); shell(p, m, x, 13.05, 0.04, 0.2); }
  tendril(p, m, 0.1, c - 1.7, 20.55, 0.5, 0.04); tendril(p, m, c + 1.7, L - 0.1, 20.55, 0.5, 0.04);
  for (const x of [1.38, 2.25, 3.12, 9.2, 10.07, 10.94]) p.prism(m, [[x - 0.07, 22.95], [x + 0.07, 22.95], [x + 0.11, 23.4], [x - 0.11, 23.4]], 0, 0.14); for (const x of [4.7, 7.4]) p.prism(m, [[x - 0.08, 22.95], [x + 0.08, 22.95], [x + 0.13, 23.45], [x - 0.13, 23.45]], 0, 0.16);
  for (const x of [0.62, 11.9]) { stem(p, x, 21.4, 1.2, 0.4); curl(p, x, 23.3, 0.03, 0.5, x < 5 ? 1 : -1, 1); } for (const x of [3.7, 8.35]) stem(p, x, 21.4, 1.4, 0.46);
  // oriel
  const under: Pt2[] = [[c - 0.35, 0], [c - 0.2, 0.2], [c + 0.2, 0.2], [c + 0.35, 0]], midway = foot.map(([x, z], i): Pt2 => [x * 0.55 + under[i][0] * 0.45, z * 0.62 + under[i][1] * 0.38]);
  for (const [a, b, y0, y1] of [[under, midway, 7.45, 7.95], [midway, foot, 7.95, 8.7]] as const) for (let i = 0; i < 3; i++) p.quad(m, [a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]], 0.92);
  for (let k = -3; k <= 3; k++) p.limb(m, [c + k * 0.09, 7.5, 0.2], [c + k * 0.3, 8.62, 0.86 - Math.abs(k) * 0.02], 0.05, 0.09, 5); mask(p, m, c, 7.75, 0.34, 0.45, true); for (const s of [-1, 1]) curl(p, c + s * 0.6, 8.35, 0.8, 0.42, s as 1 | -1, 1);
  oriel(p, m, CREAM, GREEN10, c, [3.2, 1.9, 0.95], 8.7, 17.1, [[9.95, 11.9], [13.66, 16.07]], [1.36, 0.62], 0.12);
  const round = (prof: Pt2[], mat: Mat = m): void => p.run(foot, prof, mat);
  round([[0, 8.62], [0.12, 8.66], [0.16, 8.78], [0.16, 8.9], [0, 8.96]]); round([[0, 9.62], [0.1, 9.66], [0.12, 9.76], [0, 9.8]]); round([[0, 12.42], [0.1, 12.46], [0.2, 12.66], [0.22, 12.84], [0, 12.94]]); round([[0, 13.32], [0.12, 13.36], [0.14, 13.48], [0, 13.52]]); round([[0, 16.62], [0.1, 16.66], [0.14, 16.86], [0.22, 17.0], [0.22, 17.1], [0, 17.14]]);
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const mid = i === 1, x = l / 2, w = mid ? 0.72 : 0.36; tendril(q, m, x - w, x + w, 9.28, 0.44, 0.03); frame(q, m, x - w - 0.08, x + w + 0.08, 8.98, 9.6, 0, 0.05, 0.03); if (mid) { tendril(q, m, x - w, x + w, 13.12, 0.26, 0.03); key(q, m, x, 16.36); swing(q, m, x, 12.06, 0.86, 0.2, 0.16); }
    if (mid) { q.box('#4c4a44', x - 0.62, x + 0.62, 13.66, 13.84, 0.02, 0.2); q.detail(0.05, () => { for (let k = 0; k < 15; k++) q.ball(k % 3 ? '#8c2f2c' : '#3e5a38', [x + (k / 14 - 0.5) * 1.2, 13.9 + ((k * 7) % 5) * 0.035, 0.1 + ((k * 3) % 4) * 0.04], 0.075, 5); }); }
    // loggia: a carved parapet, a round arch between corner columns
    q.wall(CREAM, 0, l, 17.1, 17.9, [], 0); q.quad(CREAM, [l, 17.1, -0.16], [0, 17.1, -0.16], [0, 17.9, -0.16], [l, 17.9, -0.16]); q.box(m, 0, l, 17.86, 17.98, -0.2, 0.08); tendril(q, m, x - w, x + w, 17.5, 0.5, 0.03);
    const o: Gap = { x, w: mid ? 1.46 : 0.78, lo: 17.9, hi: mid ? 19.92 : 19.75, rise: mid ? 0.73 : 0.39 }; pierced(q, CREAM, 0, l, 17.9, 20.4, [o], 0.2); hem(q, m, o, 0.02, 0.14, 0.06); if (mid) { key(q, m, x, 20.08); for (const s of [-1, 1]) curl(q, x + s * 0.68, 20.12, 0.02, 0.3, s as 1 | -1, 2); }
    q.quad(CREAM, [l, 19.9, -0.2], [0, 19.9, -0.2], [0, 20.4, -0.2], [l, 20.4, -0.2]);
  });
  for (const i of [1, 2]) post(p, m, foot[i][0], foot[i][1] - 0.02, 17.95, 19.3, 0.13, 10, 0.32);
  p.quad('#8f8a80', [c - 1.55, 17.15, 0.02], [c - 0.92, 17.15, 0.9], [c + 0.92, 17.15, 0.9], [c + 1.55, 17.15, 0.02]); p.flat('#b9b2a5', c - 1.55, c + 1.55, 17.15, 20.4, 0.012, 0.8); p.pane({ x: c, w: 1.5, lo: 17.2, hi: 19.7 }, 0.03, GREEN10, 2, 0, 0.09, '#2b3338'); p.quad('#a9a296', [c - 1.55, 20.38, 0.02], [c + 1.55, 20.38, 0.02], [c + 0.92, 20.38, 0.9], [c - 0.92, 20.38, 0.9]);
  round([[0, 20.3], [0.08, 20.34], [0.08, 20.48], [0.2, 20.62], [0.26, 20.78], [0.26, 20.86], [0, 20.9]]);
  // bell of green copper, a ball, the messenger
  const lift = ([[1.16, 20.88], [1.1, 21.05], [0.98, 21.4], [0.74, 21.8], [0.5, 22.15], [0.33, 22.55], [0.2, 23.0], [0.07, 23.5]] as Pt2[]).map(([k, y]) => foot.map(([x, z]): V3 => [c + (x - c) * k, y, 0.02 + z * k * 1.02]));
  p.curve(() => { for (let j = 0; j + 1 < lift.length; j++) for (let i = 0; i < 3; i++) p.quad(j > 1 && j < 5 && i === 1 ? 'metal#8d9a80' : COPPER, lift[j][i], lift[j][i + 1], lift[j + 1][i + 1], lift[j + 1][i]); });
  p.limb(COPPER, [c, 23.4, 0.16], [c, 23.7, 0.16], 0.07, 0.05, 7); p.ball('metal#3a4440', [c, 23.86, 0.18], 0.2, 10); mercury(p, c, 24.04, 0.2, 1.95);
}
/** number 10-11, above the eaves: the gable, copper dormers with spires, stepped walls to the neighbours */
export function roof10(p: Part): void {
  const L = 12.42, c = 5.75, half: Pt2[] = [[3.72, 25.05], [3.35, 25.2], [2.95, 25.62], [2.45, 26.5], [1.75, 27.8], [0.95, 29.0], [0.34, 29.66]], z0 = -0.3, z1 = 0.07;
  const o: Pt2[] = [...half.map(([u, y]): Pt2 => [c + u, y]), [c, 29.82], ...half.slice().reverse().map(([u, y]): Pt2 => [c - u, y])], ledge10: Pt2[] = [];
  p.prism(CREAM, [[c + 3.72, 24.9], ...o, [c - 3.72, 24.9]], z0, z1);
  for (let i = 0; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, v] = [(-(b[1] - a[1]) / l) * -1, ((b[0] - a[0]) / l) * -1]; for (const [e, f, d] of [[-0.26, -0.08, 0.1], [-0.08, 0.05, 0.2]]) p.prism(STUCCO, [[a[0] + u * f, a[1] + v * f], [b[0] + u * f, b[1] + v * f], [b[0] + u * e, b[1] + v * e], [a[0] + u * e, a[1] + v * e]], z1, z1 + d); p.quad(COPPER, [b[0] + u * 0.06, b[1] + v * 0.06, z1 + 0.24], [a[0] + u * 0.06, a[1] + v * 0.06, z1 + 0.24], [a[0] + u * 0.08, a[1] + v * 0.08, z0 - 0.5], [b[0] + u * 0.08, b[1] + v * 0.08, z0 - 0.5]); ledge10.push(a); }
  for (const x of [4.92, 6.58]) { p.flat('glass#33424a', x - 0.26, x + 0.26, 24.95, 25.85, z1 + 0.012); frame(p, STUCCO, x - 0.34, x + 0.34, 24.87, 25.93, z1, 0.1, 0.08); p.box('sash#22352f', x - 0.02, x + 0.02, 24.95, 25.85, z1 + 0.012, z1 + 0.04); }
  // stucco climbs from between the windows to the point of the gable
  for (const s of [1, -1] as const) { for (const [u, y, w, t] of [[2.0, 23.75, 0.75, 0], [1.35, 24.4, 0.8, 2], [2.15, 24.75, 0.7, 4], [2.35, 25.5, 0.62, 1], [1.75, 26.25, 0.7, 3], [0.45, 26.3, 0.6, 0.5], [1.05, 26.75, 0.72, 2.2], [1.55, 27.25, 0.5, 5], [0.5, 27.25, 0.7, 1.2], [0.98, 27.95, 0.55, 3.4], [0.35, 28.2, 0.5, 0], [0.42, 23.9, 0.6, 2.6], [0.3, 24.9, 0.5, 4.2]]) curl(p, c + s * u, y, y > 25.05 || Math.abs(u) < 3.6 && y > 24.9 ? z1 : 0.02, w, s, s > 0 ? t : Math.PI - t); }
  cartouche(p, STUCCO, c, 26.9, 0.8, z1); p.prism(STUCCO, [[c - 0.2, 28.75], [c + 0.2, 28.75], [c + 0.3, 29.72], [c - 0.3, 29.72]], z1, z1 + 0.34); mask(p, STUCCO, c, 29.15, z1 + 0.3, 0.5, true);
  for (const [a, b] of [[0.2, c - 3.6], [c + 3.6, L - 0.2]]) { p.run([[a, 0], [b, 0]], [[0, 24.75], [0.08, 24.8], [0.1, 24.92], [0.28, 25.04], [0.3, 25.14], [0, 25.16]], STUCCO); p.box(COPPER, a, b, 25.14, 25.32, 0.1, 0.36, true); p.quad(COPPER, [a, 25.3, 0.2], [b, 25.3, 0.2], [b, 25.75, -0.5], [a, 25.75, -0.5]); }
  for (const x of [1.35, 10.75]) {
    const [y, z] = [26.75, -0.35], w = 0.46; p.box(COPPER, x - w, x + w, 25.3, y, z - 1.6, z, true); p.flat('glass#2f3b40', x - 0.28, x + 0.28, 25.75, 26.6, z + 0.01); frame(p, COPPER, x - 0.32, x + 0.32, 25.7, 26.65, z, 0.06, 0.05); p.box(COPPER, x - 0.015, x + 0.015, 25.75, 26.6, z, z + 0.03);
    const q: Array<[number, number]> = [[0.72, 26.72], [0.66, 26.85], [0.36, 27.15], [0.2, 27.5], [0.1, 28.2], [0.03, 28.75]], zc = z - 0.45; p.box(COPPER, x - 0.72, x + 0.72, 26.68, 26.74, zc - 0.72, zc + 0.72, true); p.curve(() => { for (let i = 0; i + 1 < q.length; i++) for (let k = 0; k < 4; k++) { const e = ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as Pt2[]), [a, b] = [e[k], e[(k + 1) % 4]], [[r, u], [t, v]] = [q[i], q[i + 1]]; p.quad(COPPER, [x + a[0] * r, u, zc + a[1] * r], [x + b[0] * r, u, zc + b[1] * r], [x + b[0] * t, v, zc + b[1] * t], [x + a[0] * t, v, zc + a[1] * t]); } });
    p.ball(COPPER, [x, 28.85, zc], 0.09, 7); p.limb(COPPER, [x, 28.8, zc], [x, 29.3, zc], 0.025, 0.01, 5);
  }
  stepped(p, 0.02); stepped(p, L - 0.02);
}
/** number 10-11, ground floor: a carved door under a tiled hood, the delicatessen between smooth piers under a rolled yellow awning */
export function ground10(p: Part): void {
  const L = 12.42, m = STONE10, gaps: Gap[] = [{ x: 1.3, w: 1.15, lo: 0, hi: 3.55, rise: 0.57 }, { x: 4.6, w: 2.1, lo: 0, hi: 3.95 }, { x: 7.55, w: 2.1, lo: 0, hi: 3.95 }, { x: 10.55, w: 2.1, lo: 0, hi: 3.95 }], food: Shop = { kind: 'food', from: 3, width: 9, seed: 0.35 }, dark: Mat = 'metal#23221f';
  pierced(p, m, 0, L, -0.5, 4.7, gaps, 0.36); plinth(p, '#a39b8a', 0, L, 0.45, 0.06, gaps);
  gaps.slice(1).forEach((o, i) => { const [l, r] = [o.x - o.w / 2, o.x + o.w / 2]; glazed(p, food, l, r, i === 1 ? 0.04 : 0.5, 3.3, -0.3, dark, 2, i === 1 ? [0, 1] : [], 0.05); if (i !== 1) p.box('#8a8374', l, r, -0.5, 0.5, -0.36, -0.2); p.flat(dark, l, r, 3.28, 3.95, -0.29); });
  p.box('metal#2c2b28', 2.95, 12.0, 4.02, 4.2, 0, 0.42); p.box('#b8912f', 3.0, 11.95, 3.72, 4.04, 0.3, 0.4); p.box('metal#3a3936', 3.0, 11.95, 3.68, 3.74, 0.28, 0.42);
  for (const s of ['DIE FEINKOSTEREI', 'SCHWARZ-HIRSCH']) p.text('#3a2f1c', s, s[0] === 'D' ? 5.4 : 9.4, 3.8, 0.15, 0.402, 0, 7);
  for (const x of [3.3, 6.07, 9.05, 11.85]) { p.box('metal#8d8a84', x - 0.05, x + 0.05, 1.95, 2.25, 0, 0.12); p.box('lamp#ffe2b8', x - 0.04, x + 0.04, 1.94, 1.95, 0.02, 0.1, true); }
  p.run([[0, 0], [L, 0]], [[0, 4.42], [0.06, 4.46], [0.1, 4.6], [0.16, 4.68], [0.16, 4.76], [0, 4.82]], m);
  // door
  const o = gaps[0]; hem(p, m, o, 0.02, 0.16, 0.12); for (const s of [-1, 1]) { post(p, m, o.x + s * 0.78, 0.08, 0.5, 2.95, 0.1, 9, 0.26); p.box(m, o.x + s * 0.78 - 0.16, o.x + s * 0.78 + 0.16, 2.95, 3.1, 0, 0.24); curl(p, o.x + s * 0.72, 3.62, 0.02, 0.5, s as 1 | -1, 2); }
  p.box('sash#3a2b20', o.x - 0.575, o.x + 0.575, 0, 2.95, -0.36, -0.3); for (const s of [-1, 1]) { frame(p, 'sash#3a2b20', o.x + s * 0.28 - 0.21, o.x + s * 0.28 + 0.21, 0.2, 1.1, -0.3, 0.06, 0.04); p.flat('glass#23292c', o.x + s * 0.28 - 0.2, o.x + s * 0.28 + 0.2, 1.3, 2.7, -0.295); scrollwork(p, IRON, o.x + s * 0.28 - 0.2, o.x + s * 0.28 + 0.2, 1.3, 2.7, -0.27, 0.36); } p.flat('glass#23292c', o.x - 0.57, o.x + 0.57, 2.95, 3.55, -0.33);
  p.text('#5a5346', '10-11', o.x, 3.72, 0.16, 0.05, 0, 6);
  // its hood of dark red tiles on wooden brackets
  const tile: Mat = '#5b2c2a'; for (let k = 0; k < 4; k++) { const [y0, y1, d0, d1] = [4.42 + k * 0.17, 4.6 + k * 0.17, 0.78 - k * 0.19, 0.6 - k * 0.19]; p.quad(tile, [0.05, y0, d0], [2.55, y0, d0], [2.5, y1, Math.max(0.01, d1)], [0.1, y1, Math.max(0.01, d1)]); p.box(tile, 0.05, 2.55, y0 - 0.03, y0, d0 - 0.2, d0 + 0.01); }
  p.detail(0.06, () => { for (let i = 0; i < 17; i++) p.limb('#6a3532', [0.12 + i * 0.147, 4.43, 0.79], [0.14 + i * 0.145, 5.06, 0.06], 0.035, 0.035, 4); }); for (const x of [0.28, 2.3]) bracket(p, '#4a3226', x, 3.86, 4.4, 0, 0.62, 0.14);
}

/** number 9: tablets under the eaves, a garden of steel over the roof */
export function market9(p: Part, L: number, axes: number[]): void {
  const m: Mat = '#d5cebf'; for (const x of axes) { p.box(m, x - 0.62, x + 0.62, 20.12, 20.62, 0, 0.05); frame(p, m, x - 0.7, x + 0.7, 20.04, 20.7, 0, 0.07, 0.07); }
  axes.slice(1).forEach((x, i) => { const c = (x + axes[i]) / 2; frame(p, m, c - 0.52, c + 0.52, 21.98, 23.18, 0, 0.07, 0.05); });
  p.run([[0, 0], [L, 0]], [[0, 23.5], [0.06, 23.55], [0.06, 23.72], [0.12, 23.8], [0.16, 24.1], [0.34, 24.45], [0.62, 24.62], [0.72, 24.66], [0.72, 24.9], [0.8, 24.95], [0.8, 25.05], [0, 25.1]], '#cfc7b6');
  p.box('metal#8b9290', -0.02, L + 0.02, 25.05, 25.1, -0.3, 0.84); p.box('#c9c1b0', 0, L, 25.05, 25.4, -0.35, -0.1, true);
  const st: Mat = 'metal#55595b', z0 = -1.0, z1 = -4.4; for (const z of [z0, z1]) p.box(st, 1.2, L - 1.2, 27.72, 27.9, z - 0.07, z + 0.07, true);
  for (let i = 0; i < 6; i++) { const x = 1.4 + (i * (L - 2.8)) / 5; for (const z of [z0, z1]) p.box(st, x - 0.06, x + 0.06, 25.0, 27.8, z - 0.06, z + 0.06, true); p.limb(st, [x, 25.6, z0], [x, 27.75, z0 + 0.95], 0.05, 0.04, 5); p.box(st, x - 0.05, x + 0.05, 27.74, 27.88, z1, z0 + 1.0, true); }
  p.detail(0.06, () => { for (let k = 0; k < 9; k++) p.box(st, 1.2, L - 1.2, 27.9, 27.95, z0 + 0.95 - k * 0.52, z0 + 1.03 - k * 0.52, true); });
  for (let i = 0; i < 15; i++) { const x = 1.6 + (i * (L - 3.2)) / 14, h = 0.5 + 0.35 * Math.abs(Math.sin(i * 2.4)); if (i % 3 === 0) p.box('#6b675f', x - 0.5, x + 0.5, 25.05, 25.62, z0 - 0.75, z0 - 0.25, true); for (let k = 0; k < 5; k++) p.ball(k % 2 ? '#48603c' : '#5a7048', [x + Math.sin(i * 3 + k * 2.1) * 0.42, 25.7 + h * (0.2 + 0.18 * k), z0 - 0.45 + Math.cos(i + k * 1.7) * 0.25], 0.26 + 0.07 * ((i + k) % 3), 6); }
}

// ---------------------------------------------------------------- south side: numbers 8 and 8a

const OLD8: Mat = '#d3cfc4', WALL8: Mat = '#cfcabe', BRONZE8: Mat = 'sash#33261f', GRAPH: Mat = '#4a4c50';
/** corners of a square upright on its point, as a frame */
function lozenge(p: Part, m: Mat, x: number, y: number, a: number, b: number, z: number): void {
  const at = (k: number, e: number): Pt2 => [[x + a - e, y], [x, y + b - e * (b / a)], [x - a + e, y], [x, y - b + e * (b / a)]][k % 4] as Pt2;
  for (let k = 0; k < 4; k++) p.prism(m, [at(k, 0), at(k + 1, 0), at(k + 1, a * 0.24), at(k, a * 0.24)], z, z + 0.035);
}
/** half column with a leafy capital on a tall foot, from the balcony up to the frieze; `flat`: a pilaster */
function giant8(p: Part, x: number, flat: boolean): void {
  const m = OLD8; p.box(m, x - 0.42, x + 0.42, 13.28, 15.05, 0, 0.3); p.box(m, x - 0.5, x + 0.5, 15.05, 15.2, 0, 0.38); p.box(m, x - 0.5, x + 0.5, 13.28, 13.46, 0, 0.36); frame(p, m, x - 0.32, x + 0.32, 13.62, 14.92, 0.3, 0.06, 0.03); lozenge(p, m, x, 14.27, 0.24, 0.5, 0.3);
  if (flat) { p.box(m, x - 0.3, x + 0.3, 15.2, 20.3, 0, 0.14); p.box(m, x - 0.36, x + 0.36, 15.2, 15.42, 0, 0.2); leaves(p, m, x, 20.3, 0.82, 0.2, 0.66); }
  else { p.lathe(m, [[0.36, 15.2], [0.36, 15.3], [0.29, 15.42], [0.29, 16.6], [0.31, 16.64], [0.31, 16.7], [0.285, 16.74], [0.25, 20.25], [0.29, 20.3], [0.26, 20.36]], x, 0.06, 14, -Math.PI / 2, Math.PI / 2); leaves(p, m, x, 20.32, 0.8, 0.3, 0.68); }
}
/** scroll under the balcony with a bunch of fruit, a metre and a half high */
function scroll8(p: Part, x: number, z = 0): void { stamp(p, 'nm8scroll', x, 0, z, (q) => { bracket(q, OLD8, 0, 11.9, 12.95, 0, 0.72, 0.4); bracket(q, OLD8, 0, 11.0, 12.1, 0, 0.42, 0.34); mask(q, OLD8, 0, 11.75, 0.3, 0.34, false); q.detail(0.1, () => { for (let k = 0; k < 7; k++) for (const s of [-1, 0, 1]) q.ball(OLD8, [s * (0.12 - k * 0.013), 11.25 - k * 0.13, 0.16 - k * 0.012], 0.075 - k * 0.004, 5); }); }); }
/** small tower of a finial on the balustrade */
const spike = (p: Part, m: Mat, x: number, y: number, z: number, h: number): void => p.lathe(m, ([[0.2, 0], [0.2, 0.1], [0.11, 0.14], [0.11, 0.24], [0.17, 0.3], [0.17, 0.36], [0.1, 0.42], [0.13, 0.52], [0.07, 0.66], [0.09, 0.72], [0.04, 0.8], [0.02, 1], [0, 1]] as Pt2[]).map(([r, v]): Pt2 => [r * Math.min(1.1, h * 0.7), y + v * h]), x, z, 9);
/** flat acanthus scroll that fills a corner of the gable; s: to which side it grows */
function corner8n(p: Part, x: number, y: number, s: 1 | -1): void {
  p.detail(0.1, () => { for (const [u, v, w, t] of [[0.55, 0.9, 0.8, 0], [1.15, 0.75, 0.6, 2], [0.4, 1.75, 0.6, 1], [0.75, 2.3, 0.45, 3], [0.3, 2.85, 0.42, 0]]) curl(p, x + s * u, y + v, 0.16, w, s, s > 0 ? t : Math.PI - t); });
  p.arc(OLD8, x + s * 1.5, y + 0.42, 0.24, 0.34, 0.16, 0.24, 0, Math.PI * 2, 14); p.arc('#8f8b80', x + s * 1.5, y + 0.42, 0, 0.24, 0.16, 0.17, 0, Math.PI * 2, 12);
}
/** number 8: an oriel over a carved shell, half columns on a balcony of iron, a stepped gable with figures and spikes */
export function market8(p: Part): void {
  const L = 16.5, m = OLD8, c = 8.35;
  // windows over the shops: tall panes in bronze, between them hanging ornament
  for (const x of [5.87, 11.0]) { p.box(m, x - 0.17, x + 0.17, 9.2, 12.0, 0, 0.12); drop10(p, x, 11.9, 1.6, 0.4); bracket(p, m, x, 11.75, 12.25, 0.05, 0.24, 0.3); }
  for (const [a, b] of [[3.85, 7.9], [8.95, 13.05]]) for (const s of [-1, 1]) { const x = s < 0 ? a : b; p.arc(m, x - s * 0.12, 11.88, 0.05, 0.16, 0, 0.14, 0, Math.PI * 2, 10); p.limb(m, [x, 11.75, 0.05], [x + s * 0.02, 11.3, 0.03], 0.09, 0.04, 5); }
  // arches between scrolls under the ends of the balcony
  for (const x of [1.75, 14.8]) { const r = 1.3, y = 11.75; p.arc(m, x, y, 0.92, 1.16, 0, 0.1, 0.35, Math.PI - 0.35, 14); cartouche(p, m, x, y + 0.6, 0.6); for (const s of [-1, 1]) scroll8(p, x + s * r); }
  for (const x of [5.87, 11.0]) frame(p, m, x - 1.75, x + 1.75, 12.3, 12.8, 0, 0.05, 0.03);
  // balcony: slab, iron between feet of the columns
  p.run([[0, 0], [L, 0]], [[0, 12.86], [0.5, 12.9], [0.72, 13.0], [0.8, 13.06], [0.84, 13.18], [0.84, 13.28], [0, 13.32]], m);
  for (const [a, b] of [[0.75, 2.65], [3.45, 6.65], [10.05, 13.1], [13.9, 15.8]]) { const n = Math.max(2, Math.round((b - a) / 0.8)); for (const y of [13.36, 13.5, 14.12, 14.22]) p.box(IRON, a, b, y, y + 0.03, 0.7, 0.735); for (let k = 0; k <= n; k++) p.box(IRON, a + (k * (b - a)) / n - 0.012, a + (k * (b - a)) / n + 0.012, 13.3, 14.26, 0.7, 0.735); for (let k = 0; k < n; k++) scrollwork(p, IRON, a + ((k + 0.05) * (b - a)) / n, a + ((k + 0.95) * (b - a)) / n, 13.52, 14.12, 0.715, 0.32); }
  for (const x of [0.38, 3.05, 13.5, 16.15]) { giant8(p, x, false); p.box(m, x - 0.36, x + 0.36, 13.28, 14.25, 0.3, 0.8, true); p.box(m, x - 0.42, x + 0.42, 14.25, 14.36, 0.28, 0.86, true); frame(p, m, x - 0.26, x + 0.26, 13.44, 14.12, 0.8, 0.05, 0.03); } for (const x of [5.72, 10.98]) giant8(p, x, true);
  // sills on small consoles, ears of the frames
  for (const x of [1.75, 4.4, 12.25, 14.8]) { p.box(m, x - 0.92, x + 0.92, 18.12, 18.28, 0, 0.24); for (const s of [-1, 1]) { bracket(p, m, x + s * 0.72, 17.8, 18.14, 0, 0.18, 0.2); for (const y of [15.7, 20.3]) p.box(m, x + s * 0.76 - 0.07, x + s * 0.76 + 0.07, y - 0.35, y + 0.25, 0, 0.08); } }
  // main cornice breaks forward over the columns
  for (const x of [0.38, 3.05, 13.5, 16.15]) { p.box(m, x - 0.42, x + 0.42, 21.12, 21.72, 0, 0.4); p.box(m, x - 0.46, x + 0.46, 22.0, 22.36, 0, 0.98); bracket(p, m, x, 21.5, 22.0, 0.38, 0.4, 0.3); }
  for (const x of [1.1, 2.3, 4.4, 5.72, 10.98, 12.25, 14.2, 15.4]) bracket(p, m, x, 21.5, 22.02, 0.03, 0.42, 0.26);
  // oriel on a shell of carved leaves
  const w = 1.66, d = 0.88, foot: Pt2[] = [[c - w, 0], [c - w + 0.06, d], [c + w - 0.06, d], [c + w, 0]], shellAt = ([k, y, z]: V3): V3[] => foot.map(([x, u]): V3 => [c + (x - c) * k, y, u * z]);
  const rings = ([[0.12, 11.55, 0.16], [0.3, 11.95, 0.34], [0.66, 12.35, 0.66], [0.92, 12.7, 0.92], [1.0, 12.95, 1.0]] as V3[]).map(shellAt); for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < 3; i++) p.quad(m, rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i], 0.94);
  mask(p, m, c, 12.62, 0.78, 0.5, false); p.detail(0.1, () => { for (const s of [-1, 1] as const) { curl(p, c + s * 0.62, 12.6, 0.74, 0.5, s, 1); curl(p, c + s * 1.12, 12.72, 0.76, 0.36, s, 2); } drop10(p, c, 11.75, 0.95, 0.5); }); p.box(m, c - 0.3, c + 0.3, 9.7, 10.3, 0, 0.05); frame(p, m, c - 0.36, c + 0.36, 9.64, 10.36, 0.02, 0.06, 0.04);
  const lights: Win[] = [[14.15, 16.4], [18.5, 20.65]].flatMap(([lo, hi]) => twin(1.6, 1.02, 0.3, lo, hi));
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const mid = i === 1, wins = mid ? lights : lights.filter((_, k) => k % 2 === 0).map((o) => ({ ...o, x: l / 2, w: 0.4 })); high(q, WALL8, 0, l, 12.95, 22.5, wins, 0.2); glaze(q, BRONZE8, wins, mid ? 2 : 1, 0, 0.16);
    for (const x of mid ? [0.17, 1.6, l - 0.17] : [0.12, l - 0.12]) for (const [y0, y1] of [[14.05, 16.55], [18.4, 20.8]]) { post(q, m, x, 0.05, y0 + 0.5, y1, 0.09, 9, 0.24); q.box(m, x - 0.13, x + 0.13, y0, y0 + 0.5, 0, 0.17); }
    if (mid) { for (const x of [0.95, 2.25]) { lozenge(q, m, x, 13.55, 0.32, 0.24, 0); rosette(q, m, x, 13.55, 0.02, 0.16); } q.prism(m, [[0.05, 17.18], [l - 0.05, 17.18], [l / 2, 17.85]], 0, 0.14); shell(q, m, l / 2, 17.2, 0.14, 0.36); for (const s of [-1, 1]) { const o: Pt2[] = [[l / 2 + s * 1.62, 17.16], [l / 2 + s * 1.62, 17.32], [l / 2, 18.02], [l / 2, 17.86]]; q.prism(m, s > 0 ? o : o.reverse(), 0, 0.34); } }
  });
  const round = (prof: Pt2[]): void => p.run(foot, prof, m);
  round([[0, 12.88], [0.12, 12.94], [0.12, 13.08], [0, 13.14]]); round([[0, 13.92], [0.1, 13.96], [0.14, 14.06], [0, 14.12]]); round([[0, 16.72], [0.08, 16.76], [0.1, 16.9], [0.3, 17.04], [0.32, 17.16], [0, 17.2]]); round([[0, 18.06], [0.14, 18.1], [0.16, 18.24], [0, 18.3]]); round([[0, 20.92], [0.06, 20.96], [0.06, 21.1], [0, 21.14]]); round([[0, 21.72], [0.1, 21.76], [0.14, 21.95], [0.42, 22.1], [0.46, 22.34], [0.5, 22.44], [0, 22.5]]);
  for (const x of [-1.35, 0, 1.35]) bracket(p, m, c + x, 21.3, 21.8, d, 0.26, 0.26);
  const cap = ([[1.0, 22.48, 1.0], [0.72, 22.9, 0.82], [0.66, 23.12, 0.76], [0.34, 23.3, 0.5], [0.16, 23.4, 0.34]] as V3[]).map(shellAt); for (let j = 0; j + 1 < cap.length; j++) for (let i = 0; i < 3; i++) p.quad('#a8a397', cap[j][i], cap[j][i + 1], cap[j + 1][i + 1], cap[j + 1][i]); p.detail(0.08, () => { for (let k = -4; k <= 4; k++) p.limb('#b3aea2', [c + k * 0.3, 22.55, 0.86], [c + k * 0.24, 23.1, 0.66], 0.09, 0.07, 5); }); spike(p, m, c, 23.35, 0.2, 1.05);
  // storey with arches: small columns, women who carry the cornice
  for (const x of [0.38, 3.05, 13.5, 16.15]) { p.box(m, x - 0.27, x + 0.27, 22.42, 22.75, 0, 0.36); p.lathe(m, [[0.21, 22.75], [0.17, 22.86], [0.17, 24.55], [0.2, 24.6]], x, 0.08, 12, -Math.PI / 2, Math.PI / 2); leaves(p, m, x, 24.58, 0.46, 0.2, 0.42); p.box(m, x - 0.3, x + 0.3, 25.04, 26.2, 0, 0.32); }
  for (const x of [5.72, 10.98]) { bearer(p, m, x, 23.2, 0.08, 1.85, x < c ? 1 : -1); drop10(p, x, 23.2, 0.6, 0.36); p.box(m, x - 0.32, x + 0.32, 25.04, 26.2, 0, 0.32); }
  for (const x of [1.75, 4.4, 6.75, 9.95, 12.25, 14.8]) for (const s of [-1, 1]) p.box(m, x + s * 0.72 - 0.14, x + s * 0.72 + 0.14, 24.0, 24.1, 0, 0.12);
  // low walls with vine before the dormers, spikes on their ends
  for (const [a, b] of [[0.05, 3.4], [13.15, 16.45]]) { p.box(WALL8, a, b, 26.4, 27.1, -0.2, 0.12, true); p.box(m, a - 0.03, b + 0.03, 27.1, 27.2, -0.24, 0.18, true); tendril(p, m, a + 0.7, b - 0.7, 26.76, 0.5, 0.13); for (const x of [a + 0.33, b - 0.33]) { p.box(m, x - 0.3, x + 0.3, 26.4, 27.3, -0.26, 0.26, true); p.box(m, x - 0.35, x + 0.35, 27.3, 27.4, -0.3, 0.32, true); spike(p, m, x, 27.4, 0, 1.45); } const x = (a + b) / 2, z = -0.35; p.box(WALL8, x - 0.72, x + 0.72, 26.6, 28.9, z - 2.2, z, true); p.flat('glass#33424a', x - 0.38, x + 0.38, 27.2, 28.5, z + 0.012); frame(p, BRONZE8, x - 0.38, x + 0.38, 27.2, 28.5, z, 0.05, 0.05); p.box(BRONZE8, x - 0.025, x + 0.025, 27.2, 28.5, z, z + 0.05); frame(p, m, x - 0.52, x + 0.52, 27.08, 28.64, z, 0.12, 0.07); p.box(m, x - 0.88, x + 0.88, 28.86, 29.0, z - 2.2, z + 0.2, true); const o: Pt2[] = [[x - 0.88, 29.0], [x + 0.88, 29.0], [x, 29.55]]; p.prism(m, o, z - 0.1, z + 0.1); for (const s of [-1, 1]) { const e: Pt2[] = [[x + s * 0.94, 28.96], [x + s * 0.94, 29.08], [x, 29.68], [x, 29.55]]; p.prism(m, s > 0 ? e : e.reverse(), z - 2.2, z + 0.22); } }
}
/** number 8, the gable: three steps with columns, figures beside the middle window */
export function gable8(p: Part): void {
  const m = OLD8, c = 8.35, z0 = -0.35, back = (o: Pt2[]): void => p.prism(WALL8, o, z0, 0.16);
  back([[c + 4.9, 26.4], [c + 4.75, 26.62], [c + 2.75, 31.0], [c + 2.75, 31.35], [c - 2.75, 31.35], [c - 2.75, 31.0], [c - 4.75, 26.62], [c - 4.9, 26.4]]);
  for (const s of [-1, 1] as const) { const e: Pt2[] = [[c + s * 4.9, 26.45], [c + s * 5.05, 26.62], [c + s * 2.9, 31.2], [c + s * 2.72, 31.1]]; p.prism(m, s > 0 ? e : e.reverse(), z0 - 0.1, 0.26); corner8n(p, c + s * 2.95, 26.5, s); }
  // lower step
  for (const s of [-1, 1]) for (const [u, r] of [[2.62, 0.2]]) { const x = c + s * u; p.box(m, x - 0.32, x + 0.32, 26.42, 27.0, 0.16, 0.52); p.lathe(m, [[r + 0.08, 27.0], [r + 0.03, 27.12], [r + 0.03, 28.05], [r + 0.06, 28.1], [r, 28.18], [r - 0.03, 30.2], [r + 0.02, 30.26]], x, 0.22, 12, -Math.PI / 2, Math.PI / 2); p.detail(0.08, () => mask(p, m, x, 27.55, 0.42, 0.36, false)); leaves(p, m, x, 30.22, 0.5, 0.4, 0.46); p.box(m, x - 0.36, x + 0.36, 30.72, 31.2, 0.16, 0.5); }
  const twins: Win[] = [-1, 1].map((s) => ({ x: c + s * 1.55, w: 0.78, lo: 27.25, hi: 29.35, arch: true })); for (const o of twins) { p.pane({ ...o }, 0.165, BRONZE8, 2, 0, 0.07, '#33424a'); hem(p, m, { ...o, rise: 0.39 }, 0.0, 0.14, 0.27); for (const s of [-1, 1]) p.box(m, o.x + s * 0.46 - 0.07, o.x + s * 0.46 + 0.07, 27.2, 28.96, 0.16, 0.26); p.box(m, o.x - 0.62, o.x + 0.62, 27.08, 27.22, 0.16, 0.34); }
  p.pane({ x: c, w: 1.5, lo: 27.3, hi: 29.3 }, 0.17, BRONZE8, 2, 0, 0.08, '#33424a'); frame(p, m, c - 0.84, c + 0.84, 27.18, 29.42, 0.16, 0.1, 0.08);
  for (const s of [-1, 1]) { bearer(p, m, c + s * 0.98, 27.35, 0.26, 2.05, s > 0 ? -1 : 1); bracket(p, m, c + s * 0.98, 26.75, 27.35, 0.16, 0.3, 0.3); const o: Pt2[] = [[c + s * 1.35, 29.55], [c + s * 1.35, 29.72], [c, 30.42], [c, 30.24]]; p.prism(m, s > 0 ? o : o.reverse(), 0.16, 0.62); } p.box(m, c - 1.3, c + 1.3, 29.4, 29.58, 0.16, 0.56); p.prism(m, [[c - 1.2, 29.56], [c + 1.2, 29.56], [c, 30.26]], 0.16, 0.34); shell(p, m, c, 29.6, 0.34, 0.34); garland(p, m, c - 0.7, c + 0.7, 27.0, 0.18, 0.22, 0.08); for (const s of [-1, 1]) { mask(p, m, c + s * 1.25, 30.62, 0.24, 0.42, false); }
  crown(p, m, c - 3.0, c + 3.0, 31.0, 31.5, 0.18, 0.4, 'metal#7d8082');
  for (const s of [-1, 1]) spike(p, m, c + s * 2.75, 31.5, 0.12, 1.6);
  // middle step
  back([[c + 1.62, 31.4], [c + 1.62, 34.0], [c - 1.62, 34.0], [c - 1.62, 31.4]]);
  for (const s of [-1, 1]) { const o: Pt2[] = [[c + s * 1.6, 31.4], [c + s * 2.55, 31.4], [c + s * 1.6, 33.4]]; p.prism(m, s > 0 ? o : o.reverse(), z0, 0.1); const x = c + s * 1.36; p.lathe(m, [[0.2, 31.5], [0.16, 31.6], [0.14, 33.1], [0.17, 33.14]], x, 0.2, 10, -Math.PI / 2, Math.PI / 2); leaves(p, m, x, 33.1, 0.36, 0.34, 0.36); p.box(m, x - 0.26, x + 0.26, 33.46, 33.8, 0.16, 0.44); }
  for (const s of [-1, 1]) { const o: Win = { x: c + s * 0.47, w: 0.7, lo: 31.75, hi: 33.3, arch: true }; p.pane(o, 0.165, BRONZE8, 2, 0, 0.06, '#33424a'); hem(p, m, { ...o, rise: 0.35 }, 0, 0.12, 0.26); } post(p, m, c, 0.2, 31.7, 32.95, 0.08, 8, 0.2);
  crown(p, m, c - 1.72, c + 1.72, 33.65, 34.1, 0.18, 0.34, 'metal#7d8082'); for (const s of [-1, 1]) spike(p, m, c + s * 1.6, 34.1, 0.1, 1.25);
  // small temple on top
  const h = 0.86; for (const s of [-1, 1]) { const o: Pt2[] = [[c + s * h, 34.1], [c + s * 1.35, 34.1], [c + s * 1.1, 34.45], [c + s * h, 35.0]]; p.prism(m, s > 0 ? o : o.reverse(), z0, 0.12); p.box(m, c + s * 0.72 - 0.13, c + s * 0.72 + 0.13, 34.3, 35.9, 0.16, 0.28); bracket(p, m, c + s * 0.72, 35.4, 35.9, 0.2, 0.2, 0.22); }
  p.box(WALL8, c - h, c + h, 34.1, 35.9, -0.5, 0.16, true); frame(p, m, c - 0.44, c + 0.44, 34.5, 35.6, 0.16, 0.08, 0.05); p.box(m, c - 1.04, c + 1.04, 35.88, 36.08, -0.6, 0.42, true); p.prism(m, bow(c, 35.86, 0.98, 12, 168, 12, 0.98), -0.5, 0.22); p.arc(m, c, 35.86, 0.88, 1.06, -0.55, 0.42, 0.22, Math.PI - 0.22, 14); shell(p, m, c, 36.1, 0.24, 0.6); spike(p, m, c, 36.86, -0.1, 1.9);
}
/** number 8, ground floor and the bronze storey over it: a café with panes of its own width between red marble, reliefs and a tablet beside the door */
export function ground8(p: Part): void {
  const L = 16.5, stone: Mat = '#c9c4b7', dark: Mat = 'metal#2a201b', cafe: Shop = { kind: 'restaurant', from: 1, width: 14.8, seed: 0.31, floor: 5.0 }, bar: Shop = { kind: 'cafe', from: 3.9, width: 9.1, seed: 0.58 };
  const gaps: Gap[] = [{ x: 6.0, w: 4.1, lo: 0, hi: 4.2 }, { x: 11.05, w: 3.95, lo: 0, hi: 4.2 }, { x: 14.85, w: 1.3, lo: 0, hi: 3.9, rise: 0.65 }];
  pierced(p, stone, 0, L, -0.5, 5.05, gaps, 0.36); plinth(p, '#a39e92', 0, L, 0.45, 0.05, gaps); p.courses(stone, 0, 3.9, 0.5, 4.5, 0, 0.035, 0.5, [], 1.5, 0.045);
  gaps.slice(0, 2).forEach((o, i) => { const [l, r] = [o.x - o.w / 2, o.x + o.w / 2]; glazed(p, bar, l, r, 0.04, 3.2, -0.3, dark, 4, i ? [2, 3] : [3], 0.05); p.flat('glass#33424a', l, r, 3.2, 4.2, -0.3); p.box(dark, l, r, 3.16, 3.24, -0.32, -0.2); });
  // door with its house number
  const o = gaps[2]; hem(p, OLD8, o, 0.02, 0.2, 0.1); key(p, OLD8, o.x, 3.95); for (const s of [-1, 1]) { p.box(OLD8, o.x + s * 0.76 - 0.11, o.x + s * 0.76 + 0.11, 0.4, 3.1, 0, 0.12); p.box(OLD8, o.x + s * 0.78 - 0.2, o.x + s * 0.78 + 0.2, 3.1, 3.3, 0, 0.2); bracket(p, OLD8, o.x + s * 1.12, 4.05, 4.7, 0, 0.26, 0.22); }
  p.box('sash#2c231d', o.x - 0.65, o.x + 0.65, 0, 3.15, -0.36, -0.3); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.9], [1.05, 2.0], [2.15, 2.95]]) frame(p, 'sash#3a2e26', o.x + s * 0.31 - 0.24, o.x + s * 0.31 + 0.24, a, b, -0.3, 0.06, 0.04); p.flat('glass#23292c', o.x - 0.62, o.x + 0.62, 3.15, 3.88, -0.33); p.box('#24304a', o.x - 0.16, o.x + 0.16, 3.22, 3.5, -0.3, -0.27); p.text('#e8e6e0', '8', o.x, 3.28, 0.15, -0.268, 0, 6);
  p.run([[0, 0], [L, 0]], [[0, 4.66], [0.08, 4.7], [0.12, 4.86], [0.24, 4.96], [0.26, 5.06], [0, 5.1]], OLD8);
  // storey of bronze
  const fronts: Array<[number, number, number]> = [[1.05, 2.95, 1], [3.6, 8.0, 4], [9.05, 13.1, 4], [14.0, 15.72, 1]];
  pierced(p, stone, 0, L, 5.05, 9.0, fronts.map(([a, b], i) => ({ x: (a + b) / 2, w: b - a, lo: i === 3 ? 5.9 : 5.1, hi: 8.6 })), 0.3);
  fronts.forEach(([a, b, n], i) => {
    const lo = i === 3 ? 6.0 : 5.2; p.box(dark, a, b, lo - 0.1, lo, -0.3, 0.1); glazed(p, cafe, a + 0.12, b - 0.12, lo, 7.7, -0.12, dark, n, [], 0.07); for (const x of [a, b]) { post(p, dark, x + (x === a ? 0.07 : -0.07), 0.1, lo, 7.55, 0.07, 8, 0.18); bracket(p, dark, x + (x === a ? 0.1 : -0.1), 7.5, 8.1, 0.02, 0.28, 0.16); }
    p.box(dark, a - 0.02, b + 0.02, 7.66, 8.42, -0.2, 0.18); p.run([[a - 0.1, 0], [b + 0.1, 0]], [[0, 8.3], [0.26, 8.34], [0.34, 8.44], [0.46, 8.56], [0.52, 8.7], [0.52, 8.78], [0, 8.98]], dark); teeth(p, dark, [[a, 0], [b, 0]], 8.2, 8.32, 0.16, 0.08, 0.14); p.text('metal#c4ad92', 'MEDUSA', (a + b) / 2, 7.86, n === 1 ? 0.28 : 0.36, 0.185, 0, 6.8);
  });
  for (const [x, w] of [[0.62, 0.46], [3.28, 0.34], [8.52, 0.52]]) { p.box('#8d5c50', x - w / 2, x + w / 2, 5.5, 7.05, 0, 0.13); p.box(OLD8, x - w / 2 - 0.08, x + w / 2 + 0.08, 7.05, 7.2, 0, 0.2); p.box(OLD8, x - w / 2 - 0.08, x + w / 2 + 0.08, 5.2, 5.5, 0, 0.2); shell(p, OLD8, x, 7.55, 0.04, w * 0.5); p.arc(OLD8, x, 7.52, w * 0.5, w * 0.62, 0, 0.12, 0, Math.PI, 10); bracket(p, OLD8, x, 7.9, 8.4, 0, 0.24, w * 0.7); }
  // reliefs of green bronze: two figures and the tablet between them
  const green: Mat = 'metal#3e4a42'; for (const s of [-1, 1]) { const x = 14.86 + s * 1.17; p.box(green, x - 0.32, x + 0.32, 5.2, 7.2, 0, 0.06); statue(p, green, x, 5.35, 0.1, 1.6, s > 0 ? 3 : 1); }
  p.box(green, 14.1, 15.62, 5.15, 5.85, 0, 0.1); p.prism(green, bow(14.86, 5.8, 0.76, 0, 180, 10, 0.22), 0, 0.1); p.detail(0.04, () => { for (let k = 0; k < 6; k++) p.box('metal#8b9484', 14.24 + (k % 2) * 0.05, 15.48 - (k % 3) * 0.06, 5.25 + k * 0.1, 5.285 + k * 0.1, 0.1, 0.106); });
}

/** number 8a: a grid of concrete, windows in boxes of bronze over brown aprons, a steep roof with two rows of dormers under green copper */
export function market8a(p: Part): void {
  const L = 20.7, con: Mat = '#b9b8b3', brown: Mat = '#8d7f70', bronze: Mat = 'sash#3d2c25', axes = [1.56, 3.86, 6.66, 8.86, 11.66, 13.86, 16.66, 18.9], piers = [0.3, 5.25, 10.25, 15.25, 20.4];
  for (const x of piers) { p.box(con, x - (x < 1 ? 0.3 : 0.42), x + (x > 20 ? 0.3 : 0.42), 7.2, 26.0, 0, 0.14); }
  for (const x of [2.71, 7.76, 12.76, 17.78]) p.box(con, x - 0.12, x + 0.12, 11.5, 26.0, 0, 0.09);
  p.detail(0.05, () => { for (const x of piers) for (let y = 7.9; y < 25.6; y += 1.22) p.box('#8f8e89', x - 0.43, x + 0.43, y, y + 0.03, 0.12, 0.142); });
  // big panes of the first storey: six lights with a row of small ones over them
  for (const x of [2.7, 7.75, 12.75, 17.8]) { const [l, r] = [x - 2.07, x + 2.07]; for (const y of [7.35, 8.2, 9.72, 10.42]) p.box(bronze, l, r, y, y + 0.08, -0.2, -0.06); for (let k = 0; k <= 4; k++) p.box(bronze, l + (k * (r - l)) / 4 - 0.05, l + (k * (r - l)) / 4 + 0.05, 7.35, 10.5, -0.2, -0.05); p.detail(0.05, () => { for (let k = 0; k < 12; k++) p.box(bronze, l + ((k + 0.5) * (r - l)) / 12 - 0.02, l + ((k + 0.5) * (r - l)) / 12 + 0.02, 9.76, 10.45, -0.2, -0.1); }); }
  for (const x of axes) for (const [lo, hi, box] of [[11.9, 14.2, 0], [15.8, 18.1, 1], [19.5, 21.55, 1], [23.1, 25.1, 1]]) {
    const [l, r] = [x - 0.93, x + 0.93];
    if (box) {
      // box with slanting cheeks and a brown apron under it
      const d = 0.34; p.box(bronze, l - 0.05, l + 0.12, lo - 0.05, hi + 0.05, 0, d); p.box(bronze, r - 0.12, r + 0.05, lo - 0.05, hi + 0.05, 0, d);
      p.quad(bronze, [l + 0.14, hi + 0.3, 0.01], [r - 0.14, hi + 0.3, 0.01], [r + 0.05, hi + 0.04, d], [l - 0.05, hi + 0.04, d]); p.prism(bronze, [[l - 0.05, hi - 0.04], [r + 0.05, hi - 0.04], [r + 0.05, hi + 0.05], [l - 0.05, hi + 0.05]], 0, d);
      p.quad(bronze, [l - 0.05, lo - 0.05, d], [r + 0.05, lo - 0.05, d], [r - 0.14, lo - 0.34, 0.09], [l + 0.14, lo - 0.34, 0.09]); p.box(bronze, l, r, lo - 0.06, lo + 0.05, 0, d); p.box(brown, l + 0.02, r - 0.02, lo - (lo > 23 ? 1.42 : lo > 19 ? 1.3 : 1.45), lo - 0.2, 0, 0.085);
    } else { p.box(bronze, l - 0.02, r + 0.02, hi, hi + 0.08, -0.1, 0.05); p.box(bronze, l - 0.02, r + 0.02, lo - 0.08, lo, -0.1, 0.05); for (const u of [l, r]) p.box(bronze, u - 0.05, u + 0.05, lo, hi, -0.1, 0.05); }
    p.box(bronze, l + 0.1, r - 0.1, hi - 0.52, hi - 0.46, -0.18, -0.08); p.detail(0.05, () => { for (let k = 1; k < 6; k++) p.box(bronze, l + (k * (r - l)) / 6 - 0.02, l + (k * (r - l)) / 6 + 0.02, hi - 0.48, hi, -0.18, -0.1); });
  }
  p.box(con, 0, L, 10.95, 11.55, 0, 0.2); p.box(con, 0, L, 14.45, 14.95, 0, 0.13); p.box(con, 0, L, 6.85, 7.2, 0, 0.26); p.box('metal#7d8080', 0, L, 25.95, 26.4, 0, 0.42); p.box('metal#9b9d9c', 0, L, 26.4, 26.46, -0.2, 0.46);
  // roof
  const line: Pt2[] = [[26.4, 0.3], [29.05, 0.05], [32.0, -1.2]], copper: Mat = 'metal#7b8574', x1 = (i: number): number => L - (i > 1 ? 1.25 : 0);
  for (let i = 0; i < 2; i++) p.quad(GRAPH, [0.45, line[i][0], line[i][1]], [x1(i), line[i][0], line[i][1]], [x1(i + 1), line[i + 1][0], line[i + 1][1]], [0.45, line[i + 1][0], line[i + 1][1]]);
  p.quad(GRAPH, [0.45, 32.0, -1.2], [x1(2), 32.0, -1.2], [L - 5.2, 32.1, -5.3], [0.45, 32.1, -5.3]); p.quad(GRAPH, [0.45, 26.4, -5.3], [0.45, 26.4, 0.3], [0.45, 32.0, -1.2], [0.45, 32.1, -5.3]); p.quad(GRAPH, [L, 29.05, 0.05], [L, 28.6, -5.3], [L - 5.2, 32.1, -5.3], [x1(2), 32.0, -1.2]); p.box('metal#8b9290', 0.12, 0.45, 26.4, 32.3, -3.4, 0.16, true);
  p.detail(0.08, () => { for (let y = 26.7; y < 31.9; y += 0.34) { const z = y < 29.05 ? 0.3 - ((y - 26.4) * 0.25) / 2.65 : 0.05 - ((y - 29.05) * 1.25) / 2.95; p.box('#3d3f43', 0.45, L - Math.max(0, (y - 29.05) * 0.43), y, y + 0.03, z - 0.04, z + 0.015); } });
  const hood = (x: number, w: number, lo: number, hi: number, z: number, n: number): void => {
    const b = 0.26, k = 0.34, o: Pt2[] = [[x - w / 2 - b, lo - 0.1], [x + w / 2 + b, lo - 0.1], [x + w / 2 + b, hi - k + 0.1], [x + w / 2 - k + 0.1, hi + b], [x - w / 2 + k - 0.1, hi + b], [x - w / 2 - b, hi - k + 0.1]]; p.prism(copper, o, z - 1.6, z);
    const g: Pt2[] = [[x - w / 2, lo], [x + w / 2, lo], [x + w / 2, hi - k], [x + w / 2 - k, hi], [x - w / 2 + k, hi], [x - w / 2, hi - k]]; p.prism('glass#33424a', g, z, z + 0.012); for (let i = 0; i < g.length; i++) { const [a, c] = [g[i], g[(i + 1) % g.length]]; p.limb(bronze, [a[0], a[1], z + 0.03], [c[0], c[1], z + 0.03], 0.055, 0.055, 4); } for (let i = 1; i < n; i++) p.box(bronze, x - w / 2 + (i * w) / n - 0.035, x - w / 2 + (i * w) / n + 0.035, lo, hi, z, z + 0.05); p.box(bronze, x - w / 2 + 0.06, x + w / 2 - 0.06, hi - 0.5, hi - 0.45, z, z + 0.045);
  };
  for (const x of [2.7, 7.75, 12.75, 17.4]) { hood(x, 3.5, 27.0, 28.5, 0.36, 6); for (const s of [-1, 1]) hood(x + s * 1.02, 1.3, 29.6, 31.0, -0.25, 2); }
}
/** number 8a, ground floor: piers faced with pale slabs, dark glass over two shops and a restaurant */
export function ground8a(p: Part): void {
  const L = 20.7, stone: Mat = '#bcbab4', dark: Mat = 'metal#2c2420', piers = [0.35, 5.25, 10.25, 15.25, 20.35], shops: Array<[Shop, string, string, Mat]> = [[{ kind: 'restaurant', from: 0.8, width: 9, seed: 0.22 }, 'SCHNITZEL ONE', '#e8e4da', 'metal#3a2622'], [{ kind: 'restaurant', from: 0.8, width: 9, seed: 0.22 }, '', '#e8e4da', 'metal#3a2622'], [{ kind: 'fashion', from: 10.6, width: 9.4, seed: 0.66 }, 'KESSNKEEN', '#2b2a28', 'metal#cfccc4'], [{ kind: 'fashion', from: 10.6, width: 9.4, seed: 0.66 }, '', '#2b2a28', 'metal#cfccc4']];
  for (const x of piers) { const h = x < 1 || x > 20 ? 0.35 : 0.44; p.box(stone, x - h, x + h, -0.5, 7.0, -0.4, 0.1); p.detail(0.05, () => { for (let y = 0.7; y < 6.8; y += 0.78) p.box('#8f8d87', x - h - 0.005, x + h + 0.005, y, y + 0.025, 0.08, 0.104); }); p.box('#8f8c85', x - h - 0.01, x + h + 0.01, -0.5, 0.3, -0.3, 0.12); }
  for (let i = 0; i < 4; i++) { const [l, r] = [piers[i] + (i ? 0.44 : 0.35), piers[i + 1] - (i === 3 ? 0.35 : 0.44)], [s, name, ink, band] = shops[i], c = (l + r) / 2; glazed(p, s, l, r, 0.05, 3.1, -0.3, dark, 4, i % 2 ? [1, 2] : [], 0.05); p.box(band, l, r, 3.1, 4.0, -0.3, -0.02); if (name) p.text(ink, name, c, 3.38, 0.36, -0.015, 0.02, 6.8); p.flat('glass#2b343a', l, r, 4.0, 6.86, -0.3); for (let k = 0; k <= 4; k++) p.box(dark, l + (k * (r - l)) / 4 - 0.04, l + (k * (r - l)) / 4 + 0.04, 4.0, 6.86, -0.32, -0.22); for (const y of [4.0, 5.9, 6.78]) p.box(dark, l, r, y, y + 0.08, -0.32, -0.22); }
  p.box(stone, 0, L, 6.72, 7.2, -0.4, 0.02, true);
}

/** number 8a towards Tegetthoffstraße: a blank wall of concrete slabs over a low storey of framed fields, a band of slabs round its foot */
export function blank8a(p: Part, L: number): void {
  const con: Mat = '#b9b8b3', line: Mat = '#8f8e89', stone: Mat = '#bcbab4', dark: Mat = 'metal#2c2420'; p.box(con, 0, L, 12.2, 26.0, 0, 0.14, true);
  p.detail(0.05, () => { for (const y of [14.5, 15.9, 17.5, 19.7, 21.9, 23.5]) p.box(line, 0, L, y, y + 0.03, 0.12, 0.143); for (let x = 1.51; x < L - 0.5; x += 1.51) p.box(line, x, x + 0.018, 12.2, 26.0, 0.12, 0.142); });
  for (const [a, b] of [[0.45, 5.7], [6.3, 11.4]]) { p.box('#a7a59f', a, b, 7.5, 11.0, 0, 0.02); p.box('#aeaca6', a, b, 11.35, 12.0, 0, 0.02); p.detail(0.04, () => { for (let x = a + 1.3; x < b - 0.4; x += 1.3) p.box(line, x, x + 0.02, 7.5, 11.0, 0.01, 0.03); }); }
  for (const [a, b, y0, y1] of [[0, 0.45, 7.2, 12.2], [5.7, 6.3, 7.2, 12.2], [11.4, L, 7.2, 12.2], [0, L, 11.0, 11.35], [0, L, 12.0, 12.2]]) p.box(con, a, b, y0, y1, 0, 0.13, true);
  p.box(con, 0, L, 6.75, 7.4, 0, 0.42, true); p.box(con, 0, L, 6.7, 7.2, -0.4, 0.02, true); p.box('metal#7d8080', 0, L, 25.95, 26.4, 0, 0.42, true); p.box('metal#9b9d9c', 0, L, 26.4, 26.46, -0.2, 0.46); slope(p, 0, L, 26.46, 0.4, 27.75, 0.24, GRAPH);
  // ground: glass of the restaurant between piers of slabs
  for (const [a, b] of [[0, 0.6], [4.7, 5.5], [9.5, L]]) { p.box(stone, a, b, -0.5, 6.8, -0.4, 0.1); p.detail(0.05, () => { for (let y = 0.7; y < 6.7; y += 0.78) p.box('#8f8d87', a - 0.005, b + 0.005, y, y + 0.025, 0.08, 0.104); }); p.box('#8f8c85', a - 0.01, b + 0.01, -0.5, 0.3, -0.3, 0.12); }
  for (const [l, r] of [[0.6, 4.7], [5.5, 9.5]]) { glazed(p, { kind: 'sweets', from: 0.4, width: 9.4, seed: 0.35 }, l, r, 0.05, 3.1, -0.3, dark, 4, [], 0.05); p.box('metal#3a2622', l, r, 3.1, 4.0, -0.3, -0.02); letters(p, '#dccfae', 'LA CURE GOURMANDE', (l + r) / 2, 3.55, 0.36, -0.018, 3.5, 0.02); p.flat('glass#2b343a', l, r, 4.0, 6.8, -0.3); for (let k = 0; k <= 4; k++) p.box(dark, l + (k * (r - l)) / 4 - 0.04, l + (k * (r - l)) / 4 + 0.04, 4.0, 6.8, -0.32, -0.22); p.box(dark, l, r, 5.9, 5.98, -0.32, -0.22); }
}
/** the same house, last stretch: bands of bronze windows with toothed sheets between them, slim piers of slabs under them; `narrow`: the return beside the blank wall */
export function bands8a(p: Part, L: number, axes: number[], narrow: boolean): void {
  const con: Mat = '#b9b8b3', bronze: Mat = 'sash#3d2c25', brown: Mat = '#8d7f70', stone: Mat = '#bcbab4', dark: Mat = 'metal#2c2420', half = narrow ? 0.4 : 0.96;
  for (const [lo, hi] of [[11.9, 14.2], [15.8, 18.1], [19.5, 21.55], [23.1, 25.1]]) {
    const [a, b] = [axes[0] - half, axes[axes.length - 1] + half]; for (const y of [lo - 0.06, hi - 0.03]) p.box(bronze, a, b, y, y + 0.09, 0, 0.2, true); for (const x of axes) for (const s of [-1, 1]) p.box(bronze, x + s * half - 0.06, x + s * half + 0.06, lo, hi, 0, 0.2, true);
    if (narrow) continue; p.box(brown, a, b, hi + 0.06, Math.min(hi + 1.5, 25.9), 0, 0.1, true); p.box(bronze, a, b, hi + 0.06, hi + 0.42, 0.1, 0.26, true); const n = 9, w = (b - a) / n; for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * w; p.prism(bronze, [[x - w * 0.27, hi + 0.42], [x + w * 0.27, hi + 0.42], [x + w * 0.2, hi + 0.86], [x - w * 0.2, hi + 0.86]], 0.1, 0.26); }
  }
  p.box(con, 0, L, 10.7, 11.6, 0, 0.2, true); p.box(con, 0, L, 6.75, 7.4, 0, 0.42, true); p.box(con, 0, L, 6.7, 7.2, -0.4, 0.02, true); p.box('metal#7d8080', 0, L, 25.95, 26.4, 0, 0.42, true); p.box('metal#9b9d9c', 0, L, 26.4, 26.46, -0.2, 0.46); slope(p, 0, L, 26.46, 0.34, 27.75, 0.05, GRAPH); if (narrow) { p.box(stone, 0, L, -0.5, 6.8, -0.4, 0.1); return; }
  const piers = [0, 3.0, 6.1, 9.2].map((x, i): Pt2 => [i ? x - 0.05 : 0, i === 3 ? L : x + 0.7]); for (const [a, b] of piers) { p.box(stone, a, b, -0.5, 10.75, -0.4, 0.1); p.detail(0.05, () => { for (let y = 0.7; y < 10.6; y += 0.78) p.box('#8f8d87', a - 0.005, b + 0.005, y, y + 0.025, 0.08, 0.104); }); p.box('#8f8c85', a - 0.01, b + 0.01, -0.5, 0.3, -0.3, 0.12); }
  for (let i = 0; i < 3; i++) { const [l, r] = [piers[i][1], piers[i + 1][0]]; if (i < 2) glazed(p, { kind: 'restaurant', from: 0.5, width: 5.8, seed: 0.62 }, l, r, 0.05, 3.1, -0.3, dark, 2, i ? [0] : [], 0.05); else { throat(p, '#8b8881', '#77746e', l, r, 3.1, -0.3, -1.6); p.box(dark, l, r, 0.02, 3.1, -1.62, -1.55); } p.box(stone, l, r, 3.1, 3.7, -0.3, 0.02); p.flat('glass#2b343a', l, r, 3.7, 6.8, -0.3); for (const u of [l, (l + r) / 2 - 0.04, r - 0.08]) p.box(dark, u, u + 0.08, 3.7, 6.8, -0.32, -0.22); p.box(dark, l, r, 5.9, 5.98, -0.32, -0.22); }
}

// ---------------------------------------------------------------- number 6, which is Kärntner Straße 24

const BUFF: Mat = '#dedac9', BUFF2: Mat = '#d6d1be', FROST: Mat = 'sky#a4a99f', STEEL6: Mat = 'metal#59605f';
/** giant pilaster with a head among leaves on its capital, husks on its shaft */
export function pier6(p: Part, x: number, w = 0.62): void {
  const m = BUFF; p.box(m, x - w / 2, x + w / 2, 13.0, 19.2, 0, 0.13); for (const [u, v] of [[13.95, 16.5], [16.9, 19.1]]) frame(p, m, x - w / 2 + 0.07, x + w / 2 - 0.07, u, v, 0.13, 0.05, 0.03);
  stamp(p, `nm6cap${w}`, x, 0, 0.13, (q) => { q.box(m, -w / 2 - 0.06, w / 2 + 0.06, 19.2, 19.32, 0, 0.07); leaves(q, m, 0, 19.32, 1.1, 0.12, w * 0.95); mask(q, m, 0, 19.95, 0.22, 0.46, false); q.box(m, -w / 2 - 0.16, w / 2 + 0.16, 20.42, 20.6, -0.1, 0.26); garland(q, m, -w * 0.36, w * 0.36, 19.05, 0.02, 0.25, 0.07); husks(q, m, 0, 18.7, 0.9); husks(q, m, 0, 16.75, 0.7); q.box(m, -w / 2 - 0.05, w / 2 + 0.05, 16.52, 16.84, 0, 0.06); });
  // over it a strip with a console under the eaves, a head on it
  p.box(m, x - w * 0.42, x + w * 0.42, 21.2, 23.3, 0, 0.1); frame(p, m, x - w * 0.3, x + w * 0.3, 21.35, 23.1, 0.1, 0.05, 0.03); bracket(p, m, x, 23.25, 24.72, 0.05, 0.62, 0.36); mask(p, m, x, 23.5, 0.36, 0.42, false); husks(p, m, x, 23.05, 0.5);
}
/** scrolls that carry the upper slab: two over each other, leaves hang from them */
export const scroll6 = (p: Part, x: number): void => stamp(p, 'nm6scroll', x, 0, 0, (q) => { q.box(BUFF, -0.27, 0.27, 8.8, 12.6, 0, 0.12); bracket(q, BUFF, 0, 11.55, 12.6, 0.1, 0.86, 0.42); bracket(q, BUFF, 0, 10.7, 11.7, 0.1, 0.46, 0.36); drop10(q, 0, 11.0, 0.85, 0.42); });
/** iron rail of rings and scrolls, tall posts with buds */
export function rail6(p: Part, x0: number, x1: number, y: number, z: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / 1.5)), s = (x1 - x0) / n;
  for (const v of [0.06, 0.3, 0.86, 1.0]) p.box(IRON, x0, x1, y + v, y + v + 0.03, z - 0.02, z + 0.02);
  for (let i = 0; i <= n; i++) { const x = x0 + i * s; p.box(IRON, x - 0.03, x + 0.03, y, y + 1.12, z - 0.03, z + 0.03); p.ball(IRON, [x, y + 1.2, z], [0.07, 0.09, 0.07], 6); p.limb(IRON, [x, y + 1.24, z], [x, y + 1.42, z], 0.025, 0.006, 5); }
  p.detail(0.03, () => { for (let i = 0; i < n; i++) { const x = x0 + i * s; scrollwork(p, IRON, x + 0.05, x + s - 0.05, y + 0.33, y + 0.86, z, 0.46); for (let k = 0; k < 5; k++) p.arc(IRON, x + ((k + 0.5) * s) / 5, y + 0.18, 0.07, 0.095, z - 0.01, z + 0.012, 0, Math.PI * 2, 7); } });
}
/** number 6: stucco of the storeys over the shop; `ends`: windows with carved hoods, `pairs`: two under one, `ones`: the rest; slabs over `slabs` */
export function market6(p: Part, L: number, piers: number[], ends: number[], pairs: Array<[number, number]>, ones: number[], slabs: Pt2[]): void {
  const m = BUFF;
  for (const x of piers) { pier6(p, x); scroll6(p, x); }
  // balconies: a slab on small blocks with iron on it, over it another with a wall of stone
  for (const [a, b] of slabs) {
    p.run([[a, 0], [a, 1.05], [b, 1.05], [b, 0]], [[-1.1, 8.18], [-0.12, 8.2], [0, 8.32], [0.08, 8.36], [0.12, 8.5], [0.2, 8.58], [0.2, 8.74], [-1.1, 8.76]], m); p.detail(0.1, () => { const n = Math.round((b - a) / 0.86); for (let i = 0; i <= n; i++) p.box(m, a + 0.12 + (i * (b - a - 0.24)) / n - 0.14, a + 0.12 + (i * (b - a - 0.24)) / n + 0.14, 7.98, 8.2, 0, 0.9); });
    rail6(p, a + 0.05, b - 0.05, 8.76, 1.1); for (const x of [a, b]) p.on(x === a ? [x + 0.05, 0.05] : [x - 0.05, 1.1], x === a ? [x + 0.05, 1.1] : [x - 0.05, 0.05], (q, l) => rail6(q, 0, l, 8.76, 0));
    p.run([[a, 0], [a, 0.9], [b, 0.9], [b, 0]], [[-0.95, 12.58], [-0.1, 12.6], [0.0, 12.7], [0.12, 12.74], [0.22, 12.88], [0.22, 13.0], [0.02, 13.04], [0.02, 13.78], [0.08, 13.82], [0.08, 13.94], [-0.22, 13.96], [-0.22, 13.05], [-0.9, 13.04]], m);
    const n = Math.max(1, Math.round((b - a) / 2.4)); for (let i = 0; i < n; i++) frame(p, m, a + ((i + 0.08) * (b - a)) / n, a + ((i + 0.92) * (b - a)) / n, 13.18, 13.66, 0.92, 0.05, 0.03);
  }
  // blocks of ashlar beside single windows
  const singles = [...ends, ...ones]; for (const x of singles) for (const s of [-1, 1]) { const [a, b] = s < 0 ? [x - 1.12, x - 0.72] : [x + 0.72, x + 1.12]; if (ones.includes(x)) p.courses(BUFF2, a, b, 13.0, 19.2, 0, 0.06, 0.42, [], 0, 0.05); else { const [c, d] = s < 0 ? [x - 1.5, x - 1.0] : [x + 1.0, x + 1.5]; for (const [y0, y1] of [[14.0, 16.4], [17.0, 19.0], [21.3, 23.0]]) { frame(p, m, c, d, y0, y1, 0, 0.06, 0.045); p.detail(0.06, () => { const h = y1 - y0 - 0.4; for (let k = 0; k < 9; k++) { const y = y0 + 0.16 + (k * h) / 9, e = k % 2 ? 1 : -1, u = (c + d) / 2; p.limb(m, [u - e * 0.04, y, 0.01], [u + e * 0.15, y + h / 11, 0.015], 0.03, 0.045, 4); p.limb(m, [u + e * 0.15, y + h / 11, 0.015], [u + e * 0.03, y + h / 6, 0.01], 0.04, 0.015, 4); } }); } } p.courses(BUFF2, a, b, 21.2, 23.0, 0, 0.05, 0.42, [], 0, 0.05); }
  for (const x of ends) {
    swing(p, m, x, 15.72, 1.0, 0.52, 0.36); cartouche(p, m, x, 15.72, 0.62); for (const s of [-1, 1]) { husks(p, m, x + s * 0.82, 15.4, 0.8); curl(p, x + s * 0.5, 15.62, 0.02, 0.36, s as 1 | -1, 1); bracket(p, m, x + s * 0.92, 15.3, 15.74, 0, 0.24, 0.18); }
    peaked(p, m, x, 19.3, 1.0, 0.62, 0.36); cartouche(p, m, x, 19.32, 0.56); for (const s of [-1, 1]) { husks(p, m, x + s * 0.82, 18.95, 0.8); bracket(p, m, x + s * 0.92, 18.9, 19.32, 0, 0.24, 0.18); curl(p, x + s * 0.48, 19.2, 0.02, 0.34, s as 1 | -1, 2); }
  }
  for (const [u, v] of pairs) {
    const c = (u + v) / 2, h = (v - u) / 2 + 0.92; for (const y of [15.95, 19.28]) { crown(p, m, c - h, c + h, y, y + 0.34, 0, 0.3, m); for (const x of [u, v]) { garland(p, m, x - 0.4, x + 0.4, y - 0.1, 0.03, 0.18, 0.06); mask(p, m, x, y - 0.12, 0.05, 0.24, false); } bracket(p, m, c, y - 0.7, y + 0.04, 0, 0.26, 0.26); drop10(p, c, y - 0.7, 0.7, 0.34); }
    frame(p, m, c - 0.24, c + 0.24, 13.9, 15.0, 0, 0.05, 0.04); frame(p, m, c - 0.24, c + 0.24, 17.2, 18.4, 0, 0.05, 0.04); frame(p, m, c - 0.26, c + 0.26, 21.35, 22.5, 0, 0.05, 0.04);
  }
  for (const x of [...singles, ...pairs.flat()]) { p.prism(m, [[x - 0.12, 11.52], [x + 0.12, 11.52], [x + 0.19, 12.05], [x - 0.19, 12.05]], 0, 0.15); p.prism(m, [[x - 0.12, 22.42], [x + 0.12, 22.42], [x + 0.19, 22.95], [x - 0.19, 22.95]], 0, 0.14); for (const s of [-1, 1]) p.box(m, x + s * 0.66 - 0.06, x + s * 0.66 + 0.06, 22.1, 22.62, 0, 0.09); }
  for (const x of ones) for (const y of [15.35, 18.95]) { p.prism(m, [[x - 0.13, y], [x + 0.13, y], [x + 0.21, y + 0.6], [x - 0.21, y + 0.6]], 0, 0.17); p.box(m, x - 0.8, x - 0.2, y + 0.18, y + 0.3, 0, 0.1); p.box(m, x + 0.2, x + 0.8, y + 0.18, y + 0.3, 0, 0.1); }
  p.box(m, 0, L, 25.46, 26.06, -0.5, -0.1, true); p.box(BUFF2, -0.02, L + 0.02, 26.06, 26.16, -0.55, -0.04, true); const n = Math.round(L / 3.4); for (let i = 0; i <= n; i++) p.box(m, Math.max(0, (i * L) / n - 0.35), Math.min(L, (i * L) / n + 0.35), 25.46, 26.22, -0.56, -0.02, true);
}
/** its side street: a poet of stone in a shell between the pairs */
export function niche6(p: Part, x: number): void {
  const m = BUFF, r = 0.48, y = 15.9; p.box('#b9b3a0', x - r, x + r, 13.55, y, 0, 0.012); p.arc('#b9b3a0', x, y, 0, r, 0, 0.012, 0, Math.PI, 12); p.arc(m, x, y, r, r + 0.16, 0, 0.16, 0, Math.PI, 14); for (const s of [-1, 1]) p.box(m, x + s * (r + 0.08) - 0.08, x + s * (r + 0.08) + 0.08, 13.55, y, 0, 0.16); shell(p, m, x, y + 0.02, 0.02, 0.44);
  p.box(m, x - 0.62, x + 0.62, 13.36, 13.55, 0, 0.5); bracket(p, m, x, 12.75, 13.38, 0, 0.4, 0.6); statue(p, m, x, 13.55, 0.2, 2.05, 1); cartouche(p, m, x, 17.2, 0.9); curl(p, x - 0.5, 16.95, 0.03, 0.5, -1, 1); curl(p, x + 0.5, 16.95, 0.03, 0.5, 1, 2); frame(p, m, x - 0.5, x + 0.5, 18.0, 19.7, 0, 0.07, 0.05); drop10(p, x, 19.5, 1.2, 0.5);
}
/** ground floor of number 6: piers in flat courses two storeys high, frosted glass between them, some of it in boxes that stand out */
export function ground6(p: Part, L: number, gaps: Gap[], fill: Array<'store' | 'box' | 'frost'>, side: boolean): void {
  const m = BUFF, top = 7.7, store: Shop = { kind: 'jewelry', from: 0, width: 20, seed: 0.52 }, up: Shop = { kind: 'luxury', from: 0, width: 20, seed: 0.27, floor: 4.6 };
  pierced(p, m, 0, L, -0.5, 8.25, gaps, 0.55); p.courses(m, 0, L, 0.95, top - 0.35, 0, 0.055, 0.44, gaps.map((o) => ({ ...o, w: o.w + 0.02 })), 0, 0.07); let x = 0;
  for (const o of [...gaps, { x: L + 1, w: 2, lo: 0, hi: 0 }]) { const e = o.x - o.w / 2; if (e - x > 0.3) { p.box(m, x, e, -0.5, 0.9, 0, 0.09); p.box(m, x, e, top - 0.3, top - 0.12, 0, 0.16); const c = (x + e) / 2; bracket(p, m, c, 7.35, 8.2, 0.05, 0.7, 0.4); garland(p, m, c - 0.18, c + 0.18, 7.3, 0.08, 0.16, 0.06); } x = o.x + o.w / 2; }
  gaps.forEach((o, i) => {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2], n = Math.max(1, Math.round(o.w / 1.05)), what = fill[i], z = -0.5;
    p.flat(FROST, l, r, -0.5, top, z); for (let k = 0; k <= n; k++) p.box(STEEL6, l + (k * o.w) / n - 0.02, l + (k * o.w) / n + 0.02, 0, top, z, z + 0.05); for (let y = 1.05; y < top; y += 1.05) p.box(STEEL6, l, r, y - 0.015, y + 0.015, z, z + 0.03);
    if (what === 'store') { glazed(p, up, l, r, 4.7, 7.05, z + 0.06, STEEL6, 2, [], 0.05); if (o.w > 2.6) glazed(p, store, l + o.w * 0.3, r, 0.04, 2.9, z + 0.06, STEEL6, 2, [0, 1], 0.05); }
    if (what === 'box') {
      const [a, b, y0, y1, d] = side ? [l + 0.35, r - 0.15, 3.7, 7.5, 0.75] : [l + 0.2, r - 0.5, 4.0, 7.45, 0.85]; p.box(STEEL6, a, b, y0 - 0.06, y0, z, d, true); p.box(STEEL6, a, b, y1, y1 + 0.06, z, d, true); glazed(p, up, a, b, y0, y1, d - 0.02, STEEL6, 2, [], 0.05); for (const u of [a, b]) p.on(u === a ? [a, z] : [b, d], u === a ? [a, d] : [b, z], (q, w) => { q.flat(FROST, 0, w, y0, y1, 0); q.box(STEEL6, w / 2 - 0.02, w / 2 + 0.02, y0, y1, 0, 0.03); });
      glazed(p, store, l + 0.05, r - 0.05, 0.04, 2.9, z + 0.06, STEEL6, 3, side ? [1] : [], 0.05);
    }
  });
}
/** the bays beside the corners towards Kärntner Straße: a wall of frosted glass with the swan, a door with leaves of glass in it, tall letters under the balcony */
export function swan6(p: Part, x: number, w: number, door: boolean): void {
  const z = -0.44, grey: Mat = '#59605f', y = 3.62; p.text('metal#d9dad8', 'SWAROVSKI WIEN', x, 7.32, 0.32, 0.02, 0.09, 6.5, true); p.box(STEEL6, x - w / 2, x + w / 2, 7.2, 7.26, -0.02, 0.06, true); p.text(grey, 'SWAROVSKI', x, y - 0.42, 0.36, z, 0.004, 6.5, true);
  const o: Pt2[][] = [[[-0.36, 0], [0.12, 0], [0.42, 0.24], [0.5, 0.95], [0.2, 0.62], [-0.08, 0.3], [-0.24, 0.22]], [[-0.36, 0], [-0.24, 0.22], [-0.1, 0.5], [-0.12, 0.62], [-0.2, 0.52], [-0.38, 0.2]], [[-0.12, 0.62], [-0.1, 0.5], [-0.02, 0.68], [-0.08, 0.82], [-0.22, 0.88], [-0.18, 0.78]], [[-0.22, 0.88], [-0.18, 0.78], [-0.3, 0.74], [-0.42, 0.6], [-0.32, 0.82]]];
  for (const g of o) p.prism(grey, g.map(([u, v]): Pt2 => [x + u, y + 0.1 + v]), z, z + 0.004);
  if (door) { const s: Shop = { kind: 'jewelry', from: x - 1.6, width: 3.2, seed: 0.52 }; glazed(p, s, x - 1.35, x + 1.35, 0.04, 2.95, z + 0.02, 'metal#a19a8c', 3, [1], 0.07); p.box('metal#a19a8c', x - 1.35, x + 1.35, 2.9, 3.02, z, z + 0.14, true); }
}
export function sign6(p: Part, x: number): void { p.text('metal#eceae4', 'SWAROVSKI', x, 7.2, 0.38, -0.3, 0.05, 6.6, true); p.text('metal#eceae4', 'KRISTALLWELTEN STORE', x, 6.94, 0.16, -0.3, 0.04, 6.8); p.box('metal#2c3130', x - 1.6, x + 1.6, 6.84, 7.7, -0.42, -0.31, true); }
