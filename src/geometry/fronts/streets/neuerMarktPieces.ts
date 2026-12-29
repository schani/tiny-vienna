import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { frame, scrollwork, shell, swag } from '../../heroes/palaceKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { hooded } from '../../landmarks/arkaden/kit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Place } from '../plan';
import { glazed, ledge, pierced, plinth, throat, type Gap, type Shop } from './kaerntnerPieces';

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
/** number 13, ground floor to the square: three flat arches for the goldsmith, two black shops */
export function ground13(p: Part): void {
  const L = 16.3, wall: Mat = '#d5ccb4', key: Mat = '#c9b27f', dark: Mat = 'metal#1d1d1f', gold: Shop = { kind: 'jewelry', from: 0.6, width: 9, seed: 0.41 };
  const gaps = [2.1, 5.2, 8.2].map((x): Gap => ({ x, w: 1.85, lo: 0, hi: 2.95, rise: 0.4 }));
  pierced(p, wall, 0, 9.65, -0.5, 4.15, gaps, 0.34); plinth(p, '#a9a294', 0, 9.65, 0.55, 0.05, gaps);
  p.courses(wall, 0, 9.65, 0.6, 3.8, 0, 0.02, 0.52, gaps.map((o) => ({ ...o, w: o.w + 0.1 })), 1.4, 0.02);
  gaps.forEach((o, i) => {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    glazed(p, gold, l, r, 0.04, 2.5, -0.3, dark, 2, i ? [] : [0, 1]); p.flat('glass#39444a', l, r, 2.45, 3.0, -0.31); p.box(dark, l, r, 2.45, 2.55, -0.32, -0.24);
    p.prism(key, [[o.x - 0.17, 2.88], [o.x + 0.17, 2.88], [o.x + 0.24, 3.42], [o.x - 0.24, 3.42]], 0, 0.1);
    for (let k = 0; k < 7; k++) { const a = 0.35 + (k * (Math.PI - 0.7)) / 6; if (k !== 3) p.box(key, o.x + Math.cos(a) * 1.12 - 0.05, o.x + Math.cos(a) * 1.12 + 0.05, 2.55 + Math.sin(a) * 0.62 - 0.12, 2.55 + Math.sin(a) * 0.62 + 0.12, 0, 0.03); }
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
  for (const x of [3.28, 6.0, 9.5]) { p.box('#4c4a46', x - 0.2, x + 0.2, 0, 0.42, 0.18, 0.58, true); p.lathe('#2f4430', [[0.24, 0.42], [0.26, 0.6], [0.16, 1.15], [0.03, 1.72]], x, 0.38, 9); }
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
