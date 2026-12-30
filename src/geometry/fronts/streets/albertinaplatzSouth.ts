import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { basket, cartouche, glazed, hem, key, leaves, ledge, slope, vase, type Gap } from './kaerntnerPieces';
import { garland, husks } from './neuerMarktPieces';

/** Gluckgasse 3, in metres of its front: x from its left end, y above the pavement, the wall at z = 0. */

const STONE: Mat = '#b8b0a2', CREAM: Mat = '#cbc4b7', PINK: Mat = '#ceb6aa', BRICK: Mat = '#8f8177', PORT: Mat = 'sash#3b2f2a', PORT2: Mat = 'sash#483a33';
const C3 = 9.4;
/** giant half figure on a tapering shaft, arms folded, a cushion on the head: h high */
function giant3(p: Part, x: number, y: number, h: number, s: 1 | -1): void {
  const m = CREAM, z = 0.16, u = (a: number, b: number, c: number): [number, number, number] => [x + s * a, y + b * h, z + c]; p.prism(m, [[x - 0.17, y], [x + 0.17, y], [x + 0.27, y + h * 0.42], [x - 0.27, y + h * 0.42]], 0, 0.24);
  p.ball(m, u(0, 0.47, 0.06), [0.29, h * 0.08, 0.2], 9); p.limb(m, u(0, 0.46, 0.08), u(0.03, 0.72, 0.12), 0.21, 0.27, 10); p.ball(m, u(0.03, 0.73, 0.12), [0.33, h * 0.055, 0.2], 9);
  for (const k of [-1, 1]) { p.limb(m, u(0.03 + k * 0.31, 0.74, 0.12), u(k * 0.4, 0.58, 0.16), 0.1, 0.075, 7); p.limb(m, u(k * 0.4, 0.58, 0.16), u(k * -0.02, 0.55, 0.33), 0.075, 0.055, 7); }
  p.limb(m, u(0.03, 0.75, 0.12), u(0.05, 0.82, 0.17), 0.09, 0.08, 7); p.ball(m, u(0.06, 0.875, 0.2), [0.13, h * 0.06, 0.15], 9); p.detail(0.08, () => { p.ball(m, u(0.06, 0.835, 0.27), [0.09, h * 0.035, 0.07], 6); for (let k = 0; k < 7; k++) p.ball(m, u(-0.1 + k * 0.053, 0.93, 0.18), [0.055, 0.06, 0.1], 5); for (let k = 0; k < 6; k++) p.limb(m, u(-0.25 + k * 0.1, 0.5, 0.2), u(-0.18 + k * 0.075, 0.3 + (k % 3) * 0.05, 0.12), 0.05, 0.03, 5); });
  p.box(m, x - 0.3, x + 0.3, y + h * 0.95, y + h, 0, 0.5, true);
}
/** half of a broken gable that swings up and ends in a scroll, `x` its outer foot */
function swung3(p: Part, m: Mat, x: number, y: number, s: 1 | -1, w: number, rise: number, z: number): void {
  const n = 7, at = (k: number): Pt2 => { const t = k / n; return [x + s * t * w, y + rise * Math.sin(t * Math.PI * 0.5) ** 1.5]; };
  p.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = s > 0 ? [at(k), at(k + 1)] : [at(k + 1), at(k)]; for (const [e, f, d] of [[0, 0.09, z * 0.8], [0.09, 0.19, z]]) p.prism(m, [[a[0], a[1] + e], [b[0], b[1] + e], [b[0], b[1] + f], [a[0], a[1] + f]], 0, d); p.prism(m, [[a[0], y], [b[0], y], [b[0], b[1]], [a[0], a[1]]], 0, z * 0.35); } });
  p.arc(m, x + s * (w + 0.02), y + rise + 0.02, 0, 0.19, 0, z + 0.03, 0, Math.PI * 2, 12); p.arc('#8f887c', x + s * (w + 0.02), y + rise + 0.02, 0.07, 0.1, 0, z + 0.036, 0, Math.PI * 2, 10);
}
/** first and second storey: brown brick in stone frames below, courses above, stones beside the windows, garlands under them */
function low3(p: Part, L: number, axes: number[]): void {
  const side = axes.filter((x) => x !== C3), half = (x: number): number => (x === C3 ? 2.0 : 0.72), ends: Pt2[] = []; let from = 0.12; for (const x of axes) { ends.push([from, x - half(x)]); from = x + half(x); } ends.push([from, L - 0.12]);
  for (const [a, b] of ends) {
    for (let k = 0; k < 5; k++) { const y = 4.88 + k * 0.51; p.box(BRICK, a + 0.09, b - 0.09, y, y + 0.39, 0, 0.05); p.detail(0.05, () => { p.box(STONE, a + 0.04, b - 0.04, y - 0.045, y, 0, 0.075); p.box(STONE, a + 0.04, b - 0.04, y + 0.39, y + 0.435, 0, 0.075); for (const x of [a + 0.04, b - 0.09]) p.box(STONE, x, x + 0.05, y, y + 0.39, 0, 0.075); }); }
    p.courses(BRICK, a - 0.02, b + 0.02, 8.05, 12.05, 0, 0.05, 0.4, [], 9, 0.035); const c = (a + b) / 2; if (b - a > 0.6) { p.box(STONE, c - 0.24, c + 0.24, 11.95, 12.35, 0, 0.12); p.arc(STONE, c, 12.17, 0.04, 0.12, 0, 0.17, 0, Math.PI * 2, 9); }
  }
  p.box(STONE, 0, L, 12.05, 12.4, 0, 0.06);
  for (const x of side) {
    for (const s of [-1, 1]) { bracket(p, STONE, x + s * 0.68, 7.02, 7.5, 0, 0.24, 0.17); p.box(STONE, x + s * 0.68 - 0.08, x + s * 0.68 + 0.08, 4.8, 7.0, 0, 0.07); for (let k = 0; k < 5; k++) p.box(STONE, x + s * 0.66 - (k % 2 ? 0.12 : 0.17), x + s * 0.66 + (k % 2 ? 0.12 : 0.17), 8.86 + k * 0.42, 9.2 + k * 0.42, 0, 0.12, true); p.box(STONE, x + s * 0.72 - 0.13, x + s * 0.72 + 0.13, 8.08, 8.7, 0, 0.14, true); p.arc(STONE, x + s * 0.72, 8.5, 0.03, 0.09, 0, 0.17, 0, Math.PI * 2, 8); }
    p.prism(STONE, [[x - 0.11, 7.02], [x + 0.11, 7.02], [x + 0.17, 7.46], [x - 0.17, 7.46]], 0, 0.15); p.box(STONE, x - 0.58, x + 0.58, 8.1, 8.68, 0, 0.05); garland(p, STONE, x - 0.42, x + 0.42, 8.56, 0.05, 0.2, 0.07); mask(p, STONE, x, 8.42, 0.05, 0.2, false);
    hem(p, STONE, { x, w: 1.02, lo: 8.84, hi: 11.35, rise: 0.51 }, 0, 0.24, 0.1); for (const a of [-0.62, 0, 0.62]) { const [c, t] = [Math.cos(Math.PI / 2 - a), Math.sin(Math.PI / 2 - a)], r = [0.5, 0.98], y = 10.84, w = 0.1; p.prism(STONE, [[x + c * r[0] - t * w * 0.7, y + t * r[0] + c * w * 0.7], [x + c * r[0] + t * w * 0.7, y + t * r[0] - c * w * 0.7], [x + c * r[1] + t * w * 1.3, y + t * r[1] - c * w * 1.3], [x + c * r[1] - t * w * 1.3, y + t * r[1] + c * w * 1.3]], 0, 0.17); }
  }
}
/** the middle: two pairs of scrolls carry the balcony, pilasters and a carved shield round its door, giants and the year above */
function middle3(p: Part): void {
  const x = C3, m = STONE, c = CREAM;
  for (const s of [-1, 1]) {
    p.box(m, x + s * 1.3 - 0.52, x + s * 1.3 + 0.52, 4.55, 5.45, 0, 0.62, true); p.box(BRICK, x + s * 1.3 - 0.12, x + s * 1.3 + 0.12, 5.5, 7.3, 0, 0.06);
    for (const u of [1.03, 1.57]) { bracket(p, m, x + s * u, 6.35, 7.72, 0.04, 0.85, 0.32); bracket(p, m, x + s * u, 5.45, 6.45, 0.04, 0.48, 0.28); for (const [y, z] of [[7.25, 0.88], [5.75, 0.46]]) p.on([x + s * u - 0.17, z], [x + s * u - 0.17, z - 1], (q) => q.arc(m, 0, y, 0, 0.17, -0.36, 0.02, 0, Math.PI * 2, 10)); p.detail(0.08, () => { for (const e of [-0.08, 0, 0.08]) p.limb('#9c9486', [x + s * u + e, 7.0, 0.93], [x + s * u + e, 6.45, 0.62], 0.02, 0.02, 4); }); }
    p.box(m, x + s * 1.3 - 0.55, x + s * 1.3 + 0.55, 7.68, 7.86, 0, 0.95, true); p.box(m, x + s * 0.66 - 0.1, x + s * 0.66 + 0.1, 4.7, 7.2, 0, 0.08);
    // pilasters beside the door of the balcony, each with its own piece of entablature
    p.box(m, x + s * 1.42 - 0.52, x + s * 1.42 + 0.52, 8.3, 11.85, 0, 0.12); p.box(m, x + s * 1.36 - 0.36, x + s * 1.36 + 0.36, 8.3, 11.4, 0.12, 0.26); p.box(m, x + s * 1.36 - 0.44, x + s * 1.36 + 0.44, 8.3, 9.0, 0.12, 0.34, true); p.box(m, x + s * 1.36 - 0.25, x + s * 1.36 + 0.25, 9.2, 11.2, 0.26, 0.285); husks(p, m, x + s * 1.36, 10.95, 0.95); garland(p, m, x + s * 1.36 - 0.16, x + s * 1.36 + 0.16, 11.05, 0.28, 0.2, 0.07);
    ledge(p, m, x + s * 1.38 - 0.42, x + s * 1.38 + 0.42, 0.24, [[0, 11.4], [0.08, 11.46], [0.12, 11.62], [0, 11.7]]); p.box(m, x + s * 1.38 - 0.4, x + s * 1.38 + 0.4, 11.7, 12.3, 0, 0.26); for (const u of [-0.2, 0.2]) p.arc(m, x + s * 1.38 + u, 12.05, 0.04, 0.11, 0.2, 0.3, 0, Math.PI * 2, 8);
    ledge(p, m, x + s * 1.38 - 0.46, x + s * 1.38 + 0.46, 0.28, [[0, 12.28], [0.1, 12.36], [0.14, 12.5], [0.42, 12.66], [0.45, 12.86], [0, 12.94]]); p.box('metal#6f6d69', x + s * 1.38 - 0.9, x + s * 1.38 + 0.9, 12.92, 12.95, 0, 0.73);
    p.box(m, x + s * 0.83 - 0.18, x + s * 0.83 + 0.18, 10.72, 10.92, 0, 0.3, true);
    // giants on pedestals
    p.box(c, x + s * 1.36 - 0.36, x + s * 1.36 + 0.36, 12.95, 13.72, 0, 0.36, true); p.box(PINK, x + s * 1.36 - 0.2, x + s * 1.36 + 0.2, 13.1, 13.55, 0.36, 0.37); p.box(c, x + s * 1.36 - 0.42, x + s * 1.36 + 0.42, 13.72, 13.84, 0, 0.44, true); p.box(c, x + s * 1.36 - 0.42, x + s * 1.36 + 0.42, 13.84, 17.0, 0, 0.1); giant3(p, x + s * 1.32, 13.84, 3.12, s as 1 | -1);
    ledge(p, c, x + s * 1.32 - 0.42, x + s * 1.32 + 0.42, 0.36, [[0, 16.95], [0.06, 17.0], [0.08, 17.2], [0.28, 17.34], [0.3, 17.48], [0, 17.55]]); swung3(p, c, x + s * 2.0, 17.5, -s as 1 | -1, 1.12, 0.55, 0.52);
    vase(p, c, x + s * 1.42, 18.1, 0.28, 0.98); p.box(c, x + s * 1.42 - 0.24, x + s * 1.42 + 0.24, 17.5, 18.12, 0, 0.48, true);
  }
  const door: Gap = { x, w: 1.26, lo: 8.3, hi: 11.5, rise: 0.63 }; hem(p, m, door, 0.02, 0.36, 0.24); hem(p, m, door, 0.36, 0.46, 0.3);
  // shield with a crown between two children, a bearded head on the crown of the arch
  cartouche(p, m, x, 12.5, 1.35, 0.3); mask(p, m, x, 12.1, 0.36, 0.52, true); for (const s of [-1, 1]) { garland(p, m, x + s * 0.72 - 0.3, x + s * 0.72 + 0.3, 12.35, 0.24, 0.12, 0.13); p.ball(m, [x + s * 0.42, 12.78, 0.42], [0.11, 0.17, 0.1], 7); p.ball(m, [x + s * 0.42, 13.02, 0.44], 0.085, 7); p.limb(m, [x + s * 0.42, 12.88, 0.46], [x + s * 0.18, 12.98, 0.46], 0.045, 0.035, 5); p.limb(m, [x + s * 0.44, 12.66, 0.44], [x + s * 0.5, 12.42, 0.5], 0.06, 0.04, 5); p.arc(m, x + s * 0.72, 13.02, 0.07, 0.16, 0.05, 0.3, 0, Math.PI * 2, 10); } p.arc(m, x, 13.16, 0.28, 0.4, 0.05, 0.34, 0.2, Math.PI - 0.2, 10);
  basket(p, m, x, 8.28, 4.5, 1.15, 0.3);
  // window of the giants, table with the year
  const w: Gap = { x, w: 1.05, lo: 13.55, hi: 15.85, rise: 0.52 }; hem(p, c, w, 0.02, 0.34, 0.14); for (const s of [-1, 1]) p.box(c, x + s * 0.7 - 0.17, x + s * 0.7 + 0.17, 13.55, 15.3, 0, 0.14); for (const a of [-0.55, 0, 0.55]) p.prism(c, [[x + a * 0.92 - 0.1, 15.93 - a * a * 0.5], [x + a * 0.92 + 0.1, 15.93 - a * a * 0.5], [x + a * 1.1 + 0.15, 16.4 - a * a * 0.5], [x + a * 1.1 - 0.15, 16.4 - a * a * 0.5]], 0, 0.2);
  p.box(c, x - 0.95, x + 0.95, 16.3, 17.5, 0, 0.12); p.box(c, x - 0.62, x + 0.62, 16.5, 17.02, 0.12, 0.24, true); p.box('#d2cbbe', x - 0.54, x + 0.54, 16.57, 16.95, 0.24, 0.25); p.text('#5c564e', '1884', x, 16.65, 0.23, 0.251, 0.015, 7.6); ledge(p, c, x - 0.92, x + 0.92, 0.18, [[0, 17.2], [0.06, 17.24], [0.16, 17.36], [0.18, 17.48], [0, 17.54]]); cartouche(p, c, x, 17.62, 0.95, 0.22); for (const s of [-1, 1]) garland(p, c, x + s * 0.5 - 0.2, x + s * 0.5 + 0.2, 17.85, 0.2, 0.12, 0.09);
}
/** the three rose storeys: consoles under the hoods, fields under the sills, fans of leaves under the eaves */
function high3(p: Part, L: number, axes: number[]): void {
  const c = CREAM; for (const x of axes) {
    if (x !== C3) { for (const s of [-1, 1]) { bracket(p, c, x + s * 0.72, 16.05, 16.75, 0, 0.32, 0.22); p.box(c, x + s * 0.72 - 0.08, x + s * 0.72 + 0.08, 15.6, 16.05, 0, 0.07); p.box(c, x + s * 0.76 - 0.11, x + s * 0.76 + 0.11, 12.95, 13.42, 0, 0.1); } p.prism(c, [[x - 0.1, 15.86], [x + 0.1, 15.86], [x + 0.16, 16.35], [x - 0.16, 16.35]], 0, 0.16); p.box(PINK, x - 0.6, x + 0.6, 13.02, 13.34, 0, 0.03); }
    for (const s of [-1, 1]) { bracket(p, c, x + s * 0.62, 20.55, 21.02, 0, 0.26, 0.19); p.box(c, x + s * 0.62 - 0.07, x + s * 0.62 + 0.07, 20.1, 20.55, 0, 0.06); p.box(c, x + s * 0.72 - 0.13, x + s * 0.72 + 0.13, 22.4, 24.05, 0, 0.12); leaves(p, c, x + s * 0.72, 24.0, 0.5, 0.12, 0.3); p.box(c, x + s * 0.72 - 0.16, x + s * 0.72 + 0.16, 24.75, 25.08, 0, 0.1); }
    p.prism(c, [[x - 0.2, 20.0], [x + 0.2, 20.0], [x + 0.27, 20.45], [x - 0.27, 20.45]], 0, 0.12);
    p.box(c, x - 0.62, x + 0.62, 24.1, 24.75, 0, 0.07); p.detail(0.1, () => { for (let k = -3; k <= 3; k++) p.limb(c, [x + k * 0.055, 24.15, 0.08], [x + k * 0.125, 24.68, 0.24], 0.035, 0.07, 5); }); p.box(c, x - 0.5, x + 0.5, 24.7, 24.82, 0, 0.32, true); p.detail(0.08, () => p.arc(c, x, 22.02, 0, 0.26, 0, 0.1, Math.PI, Math.PI * 2, 8));
  }
  for (let i = 0; i <= axes.length; i++) { const a = i ? axes[i - 1] + 0.92 : 0.25, b = i < axes.length ? axes[i] - 0.92 : L - 0.25; if (b - a > 0.25) { p.box('#c0a598', a + 0.05, b - 0.05, 22.65, 24.45, 0, 0.02); for (const [u, v, y0, y1] of [[a, a + 0.06, 22.6, 24.5], [b - 0.06, b, 22.6, 24.5], [a, b, 22.55, 22.62], [a, b, 24.46, 24.53]]) p.box(c, u, v, y0, y1, 0, 0.045); } }
  p.box(c, 0, L, 25.05, 25.2, 0, 0.1);
  // five flat dormers behind the eaves
  for (const x of [axes[0], axes[1] + 0.5, axes[3], axes[5] - 0.5, axes[6]]) { p.box('metal#4b5052', x - 0.95, x + 0.95, 27.45, 29.0, -2.6, -0.55, true); p.box('metal#565c5e', x - 1.15, x + 1.15, 29.0, 29.14, -2.7, -0.2, true); p.pane({ x, w: 1.7, lo: 27.75, hi: 28.9 }, -0.54, 'metal#33383a', 2, 1, 0.07); }
  slope(p, 0, L, 27.5, -0.1, 28.9, -2.7, 'metal#6a6865');
}
/** ground floor: white front of a gallery, portal of dark wood, a narrow front of metal, pale blue front of an art dealer */
function ground3(p: Part, L: number): void {
  const white: Mat = '#d2d2cf', pale: Mat = '#a9b4ba', steel: Mat = 'metal#8c8f90', dark: Mat = 'metal#25272a', glow = { kind: 'art', from: 0.3, width: 7.3, seed: 0.42 } as const, z = -0.25;
  // gallery Frey
  p.box(white, 0, 0.5, -0.5, 4.5, -0.3, 0.12); for (const [a, b] of [[2.45, 2.95], [5.2, 5.75], [7.38, 7.52]]) p.box(white, a, b, -0.5, 3.2, -0.3, 0.12); p.box(white, 0.5, 7.52, 3.12, 4.5, -0.3, 0.12); for (const [a, b, n, d] of [[0.5, 2.45, 1, -1], [2.95, 5.2, 1, -1], [5.75, 7.38, 2, 1]]) glazed(p, glow, a, b, 0.05, 3.12, z, dark, n, d < 0 ? [] : [d], 0.04);
  p.box('#4c5254', 5.8, 7.34, 2.2, 3.08, z + 0.03, z + 0.05); p.text('#d5d7d6', 'GALERIE', 6.57, 2.83, 0.15, z + 0.051, 0.01, 6.6); p.text('#e2e4e3', 'FREY', 6.57, 2.47, 0.27, z + 0.051, 0.01, 6.8); p.text('#d5d7d6', 'CONTEMPORARY ART', 6.57, 2.3, 0.09, z + 0.051, 0.01, 6.4);
  p.box('metal#54565a', 0.2, 7.5, 3.26, 3.34, 0.1, 1.0, true); for (const x of [0.6, 2.0, 3.4, 4.8, 6.2, 7.3]) p.limb('metal#6b6d70', [x, 3.34, 0.95], [x + 0.12, 4.15, 0.12], 0.014, 0.014, 4); for (const x of [2.8, 5.6]) { p.box(white, x - 0.16, x + 0.16, 3.72, 3.8, 0.14, 0.5, true); p.box('lamp#fff1d2', x - 0.13, x + 0.13, 3.71, 3.725, 0.18, 0.46); }
  // portal
  const x = C3; p.box(PORT, x - 1.82, x + 1.82, 3.55, 4.05, -0.3, 0.2); p.box(PORT, x - 1.82, x - 0.86, -0.5, 3.6, -0.3, 0.2); p.box(PORT, x + 0.86, x + 1.82, -0.5, 3.6, -0.3, 0.2); ledge(p, PORT, x - 1.82, x + 1.82, 0.2, [[0, 3.98], [0.1, 4.04], [0.14, 4.18], [0.42, 4.3], [0.46, 4.46], [0, 4.55]]);
  for (const s of [-1, 1]) { p.box(PORT2, x + s * 1.34 - 0.32, x + s * 1.34 + 0.32, 0.75, 2.95, 0.2, 0.27); p.box(PORT, x + s * 1.34 - 0.24, x + s * 1.34 + 0.24, 0.85, 2.85, 0.27, 0.28); p.box(PORT2, x + s * 1.34 - 0.4, x + s * 1.34 + 0.4, -0.5, 0.65, 0.2, 0.34, true); ledge(p, PORT2, x + s * 1.34 - 0.4, x + s * 1.34 + 0.4, 0.2, [[0, 3.05], [0.08, 3.1], [0.12, 3.22], [0, 3.28]]); for (const u of [-0.22, 0.22]) bracket(p, PORT2, x + s * 1.34 + u, 3.35, 4.02, 0.2, 0.34, 0.2); leaves(p, PORT2, x + s * 1.34, 2.55, 0.35, 0.3, 0.26); }
  p.prism(PORT2, [[x - 0.17, 3.02], [x + 0.17, 3.02], [x + 0.27, 3.6], [x - 0.27, 3.6]], 0.1, 0.32); p.box('#dadbd8', x - 0.17, x + 0.17, 3.68, 3.94, 0.2, 0.225); p.text('#a3312c', '3', x, 3.76, 0.14, 0.226, 0.005);
  p.box(PORT, x - 0.86, x + 0.86, 0.02, 3.6, -0.3, -0.18); p.flat('#77736c', x - 0.86, x + 0.86, -0.5, 0.04, 0.0); p.box(PORT2, x - 0.86, x + 0.86, 2.4, 2.55, -0.18, -0.08); p.box(PORT2, x - 0.05, x + 0.05, 0.02, 2.4, -0.18, -0.1); for (const s of [-1, 1]) { p.box(PORT2, x + s * 0.44 - 0.33, x + s * 0.44 + 0.33, 0.15, 0.62, -0.18, -0.13); p.box(PORT2, x + s * 0.44 - 0.33, x + s * 0.44 + 0.33, 2.62, 3.0, -0.18, -0.13); const o = Array.from({ length: 16 }, (_, k): Pt2 => { const a = (k * Math.PI) / 8; return [x + s * 0.44 + Math.cos(a) * 0.22, 1.45 + Math.sin(a) * 0.62]; }); p.prism(PORT2, o.map(([u, v]): Pt2 => [x + s * 0.44 + (u - x - s * 0.44) * 1.3, 1.45 + (v - 1.45) * 1.12]), -0.18, -0.12); p.prism('glass#2a3032', o, -0.12, -0.11); }
  p.box('#d9dad7', x - 1.56, x - 1.22, 0.45, 1.85, 0.28, 0.31); p.box('#d9dad7', x + 1.16, x + 1.5, 1.2, 1.9, 0.28, 0.31); p.box('metal#a5803a', x + 1.18, x + 1.48, 0.35, 1.1, 0.28, 0.31);
  // narrow front of metal slats with a slanting pane
  const [a, b, d] = [11.22, 13.35, 0.1]; p.box(steel, a, b, 3.1, 4.5, -0.3, d); p.box(steel, a, a + 0.25, -0.5, 3.1, -0.3, d); p.box(steel, b - 0.75, b, -0.5, 3.1, -0.3, d); p.detail(0.05, () => { for (let u = a + 0.2; u < b; u += 0.2) p.box('metal#5f6263', u, u + 0.015, 3.1, 4.5, d, d + 0.004); for (let u = b - 0.6; u < b; u += 0.2) p.box('metal#5f6263', u, u + 0.015, -0.5, 3.1, d, d + 0.004); });
  glazed(p, { kind: 'jewelry', from: a, width: b - a, seed: 0.8 }, a + 0.25, b - 0.75, 0.05, 3.1, z, dark, 2, [0], 0.05); p.prism('glass#24292c', [[b - 0.95, 0.3], [b - 0.68, 0.3], [b - 0.62, 4.45], [b - 1.12, 4.45]], d, d + 0.3); for (const q of [[b - 0.95, b - 1.12], [b - 0.68, b - 0.62]]) p.limb(dark, [q[0], 0.3, d + 0.31], [q[1], 4.45, d + 0.31], 0.035, 0.035, 4); p.box('metal#d3d4d2', a + 0.27, a + 0.33, 0.05, 2.1, z, z + 0.1); p.box('metal#d3d4d2', a + 0.8, a + 0.86, 0.05, 2.1, z, z + 0.1); p.box('metal#d3d4d2', a + 0.27, a + 0.86, 2.06, 2.14, z, z + 0.1);
  // dealer in art
  const art = { kind: 'art', from: 13.4, width: 5.3, seed: 0.12 } as const, wins: Pt2[] = [[14.05, 15.55], [16.2, 18.1]]; let u = 13.4; for (const [l, r] of [...wins, [L - 0.02, L]]) { if (r < L) p.box(pale, u, l, -0.5, 3.1, -0.3, 0.1); else p.box(pale, u, l, -0.5, 3.1, -0.3, 0.1); u = r; } p.box(pale, 13.4, L - 0.02, 3.1, 4.5, -0.3, 0.1);
  p.detail(0.04, () => { for (let y = 0.35; y < 4.3; y += 0.42) for (const [l, r] of y < 3.1 ? [[13.42, 13.95], [15.65, 16.1], [18.2, L - 0.04]] : [[13.42, L - 0.04]]) if (y < 3.4) p.box('#7f8a90', l, r, y, y + 0.02, 0.1, 0.103); });
  for (const [k, [l, r]] of wins.entries()) { glazed(p, art, l, r, k ? 0.05 : 0.35, 3.0, z, dark, k ? 3 : 1, k ? [1] : [], 0.04); if (!k) p.box(pale, l, r, -0.5, 0.35, -0.3, 0.1); for (const [e, f, g, h] of [[l - 0.13, l, 0, 3.2], [r, r + 0.13, 0, 3.2], [l - 0.13, r + 0.13, 3.0, 3.2]]) p.box('#2b3034', e, f, g, h, -0.25, 0.16); }
  p.text('metal#5b5a55', 'SCHÜTZ KUNSTHANDEL', 16.05, 3.78, 0.34, 0.12, 0.07, 6.4); p.box('metal#8f9698', 13.5, L - 0.1, 3.36, 3.39, 0.1, 0.95, true); for (const v of [13.7, 14.9, 16.1, 17.3, 18.5]) p.limb('metal#6b6d70', [v, 3.39, 0.9], [v, 4.1, 0.1], 0.013, 0.013, 4);
  ledge(p, STONE, 0, L, 0, [[0, 4.48], [0.16, 4.52], [0.24, 4.62], [0.24, 4.72], [0, 4.8]]);
}
export function house3g(p: Part, L: number, axes: number[]): void { ground3(p, L); low3(p, L, axes); middle3(p); high3(p, L, axes); key(p, CREAM, C3, 20.35); }
