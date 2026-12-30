import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, shape, stroke } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bay, chance, curl, IRON, type Bay, type Draw, type Pt } from './laneKit';

/** Things that only houses in Schönlaterngasse have. They stand on the plane z = 0 of their front, x in metres from its left end. */

/** outline of a field whose corners are cut in, counter-clockwise */
const notched = (x: number, y: number, w: number, h: number, c: number): Pt[] => { const [a, b, u, v] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2], i = c * 0.35; return [[a + c, u], [b - c, u], [b - c, u + i], [b - i, u + c], [b, u + c], [b, v - c], [b - i, v - c], [b - c, v - i], [b - c, v], [a + c, v], [a + c, v - i], [a + i, v - c], [a, v - c], [a, u + c], [a + i, u + c], [a + c, u + i]]; };
/** fields of another colour with notched corners: [middle, middle height, width, height] */
export const notches = (list: Array<[number, number, number, number]>, m: Mat, z = 0.012): Draw => (p) => { for (const [x, y, w, h] of list) shape(p, m, notched(x, y, w, h, Math.min(w, h) * 0.24), z); };
/** the same with a raised rim, as under the windows of a baroque house */
export const rimmed = (list: Array<[number, number, number, number]>, m: Mat, rim: Mat): Draw => (p) => { for (const [x, y, w, h] of list) { p.box(rim, x - w / 2 - 0.1, x + w / 2 + 0.1, y - h / 2 - 0.09, y + h / 2 + 0.09, 0, 0.05); shape(p, m, notched(x, y, w, h, Math.min(w, h) * 0.26), 0.054); } };

// ---------------------------------------------------------------- 4
/** the round bay on the blunt corner: from `x` before the corner to `r` behind it, on two scrolled brackets; the wall bends back by (bx, bz) a metre */
export const cornerBay = (long: number, r: number, bx: number, bz: number, o: Bay, m: Mat): Draw => (p, at) => {
  const [ax, ex, ez] = [long - r, long + bx * r, bz * r], w = Math.hypot(ex - ax, ez), ry = Math.atan2(-ez, ex - ax), q = new Part(); bay({ ...o, w, face: w * 0.8 })(q, { ...at, x0: 0 });
  p.add(q, (ax + ex) / 2, 0, ez / 2, ry); const s = new Part(), y = o.rows[0][0]; for (const u of [-0.62, 0.5]) bracket(s, m, u, y - 1.15, y - 0.08, 0, 0.85, 0.34); p.add(s, (ax + ex) / 2, 0, ez / 2, ry);
};
/** stone that keeps carts off the corner */
export const kerbStone = (m: Mat): Draw => (p, { x0: x }) => { p.curve(() => p.lathe(m, [[0.3, 0], [0.24, 0.55], [0.17, 0.85], [0.23, 0.95], [0.2, 1.12], [0, 1.2]], x, 0.16, 9)); };

// ---------------------------------------------------------------- 6, Zur schönen Laterne
/** the lantern that gave the lane its name, on an arm of scrolls */
export const fairLantern: Draw = (p, { x0: x, y }) => {
  const z = 0.72; p.box(IRON, x - 0.05, x + 0.05, y - 1.25, y - 0.1, 0, 0.05); p.limb(IRON, [x, y - 0.75, 0.04], [x, y - 0.42, z], 0.03, 0.025, 6);
  p.detail(0.05, () => { for (const [a, b, r] of [[-1.0, 0.2, 0.15], [-0.86, 0.45, 0.11], [-0.35, 0.24, 0.1], [-0.4, 0.5, 0.07]]) { const n = 9; for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 5.6, ((i + 1) / n) * 5.6]; p.limb(IRON, [x, y + a + Math.sin(s) * r, b + Math.cos(s) * r], [x, y + a + Math.sin(t) * r, b + Math.cos(t) * r], 0.014, 0.014, 4); } } p.limb(IRON, [x, y - 1.2, 0.05], [x, y - 0.5, z * 0.8], 0.018, 0.016, 5); });
  p.lathe(IRON, [[0.02, y - 0.52], [0.07, y - 0.44], [0.05, y - 0.36], [0.13, y - 0.3]], x, z, 8); p.lathe('glow#efe3c4', [[0.13, y - 0.28], [0.21, y + 0.18]], x, z, 6); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; p.limb(IRON, [x + Math.cos(a) * 0.135, y - 0.3, z + Math.sin(a) * 0.135], [x + Math.cos(a) * 0.215, y + 0.19, z + Math.sin(a) * 0.215], 0.014, 0.014, 4); }
  p.lathe(IRON, [[0.26, y + 0.17], [0.26, y + 0.22], [0.2, y + 0.3], [0.1, y + 0.42], [0.12, y + 0.47], [0.06, y + 0.56], [0.03, y + 0.7], [0, y + 0.78]], x, z, 8); p.detail(0.05, () => { p.box(IRON, x - 0.05, x + 0.05, y + 0.7, y + 0.72, z - 0.01, z + 0.01); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; p.ball(IRON, [x + Math.cos(a) * 0.25, y + 0.26, z + Math.sin(a) * 0.25], [0.03, 0.05, 0.03], 4); } });
};
/** weathered paint: small ragged dabs of colour, `list` gives [x, y, half width, half height, colour, number] of each cloud of them */
const dabs = (q: Part, list: Array<[number, number, number, number, Mat, number]>, size: number, z: number): void => { let k = 0; for (const [x, y, a, b, m, n] of list) for (let i = 0; i < n; i++) { k++; const t = chance(k, 2) * 6.28, r = Math.sqrt(chance(k, 3)), u = x + Math.cos(t) * r * a, v = y + Math.sin(t) * r * b, s = size * (0.5 + chance(k, 4)), e = chance(k, 5); shape(q, m, [[u - s, v - s * 0.5 * e], [u + s * (0.3 - e * 0.5), v - s * 0.8], [u + s, v + s * 0.3 * e], [u + s * (e - 0.4), v + s * 0.7]], z + (k % 7) * 0.0006); } };
/** worn wall painting: a dark tree over people on a meadow, the picture's upper corners rounded; and the small one of a saint in a notched field */
export const painting: Draw = (p, { x0: x, y }) => {
  const o: Pt[] = [[-0.62, -0.95], [0.62, -0.95], [0.62, -0.72], [0.74, -0.72], [0.74, 0.6], [0.62, 0.6], [0.55, 0.85], [0.3, 1.05], [0, 1.12], [-0.3, 1.05], [-0.55, 0.85], [-0.62, 0.6], [-0.74, 0.6], [-0.74, -0.72], [-0.62, -0.72]], q = new Part();
  shape(q, '#4e5048', o, 0.012);
  dabs(q, [[0, 0.45, 0.6, 0.35, '#66747a', 26], [-0.3, 0.3, 0.33, 0.2, '#7f868a', 14], [0.42, 0.2, 0.2, 0.2, '#7f868a', 10], [0, -0.05, 0.62, 0.12, '#565a48', 16], [0, -0.55, 0.6, 0.3, '#5d5139', 30], [0, -0.75, 0.52, 0.12, '#3f3a2d', 16], [0.05, 0.75, 0.38, 0.24, '#343b31', 34], [0.3, 0.6, 0.24, 0.16, '#3d4536', 12]], 0.085, 0.016);
  stroke(q, '#33302a', [[0.08, -0.25], [0.04, 0.2], [0.11, 0.5], [0.05, 0.8]], 0.075, 0.022);
  dabs(q, [[-0.36, -0.5, 0.12, 0.17, '#85674d', 12], [-0.1, -0.46, 0.1, 0.2, '#8f8a7d', 12], [0.27, -0.42, 0.17, 0.22, '#a3813f', 20], [0.36, -0.3, 0.08, 0.1, '#b99a55', 6], [0.02, -0.68, 0.12, 0.1, '#7a4636', 8], [-0.26, -0.7, 0.12, 0.08, '#a19478', 7], [0.46, -0.62, 0.1, 0.1, '#6f6d5c', 6]], 0.05, 0.026);
  for (const [a, b] of [[-0.35, -0.27], [-0.09, -0.2], [0.26, -0.14], [0.03, -0.53]]) q.arc('#b59c80', a, b, 0, 0.042, 0.03, 0.034, 0, Math.PI * 2, 7);
  p.add(q, x, y, 0.02);
};
export const saint: Draw = (p, { x0: x, y }) => { const q = new Part(); shape(q, '#96989a', notched(0, 0, 0.86, 1.02, 0.2), 0.012); dabs(q, [[0, 0.05, 0.3, 0.36, '#8a8880', 14], [0, 0.25, 0.22, 0.14, '#a8a294', 9], [0.02, -0.12, 0.13, 0.24, '#8c6656', 16], [0.12, -0.06, 0.1, 0.16, '#a58c69', 8], [-0.08, -0.28, 0.1, 0.1, '#6d5a50', 6]], 0.05, 0.016); q.arc('#b59b82', 0.02, 0.2, 0, 0.055, 0.022, 0.027, 0, Math.PI * 2, 8); p.add(q, x, y, 0.02); };
/** ridge turret of the abbey's chapel: a square shaft in dark copper with shutters, an onion, ball and cross; y is the ridge, z how far behind the front it stands */
export const ridgeTurret = (z: number): Draw => (p, { x0: x, y }) => {
  const DARK: Mat = 'metal#434a46', GREEN: Mat = 'metal#6c8278', w = 0.88, q = new Part(); q.box(GREEN, -w - 0.04, w + 0.04, y - 2.2, y - 0.35, -w - 0.04, w + 0.04); q.box(DARK, -w, w, y - 0.35, y + 0.35, -w, w); q.box(DARK, -w, w, y + 0.35, y + 4.1, -w, w);
  for (let k = 0; k < 4; k++) { const s = new Part(); s.box(GREEN, -0.42, 0.42, y + 2.0, y + 3.55, w, w + 0.05); for (let i = 0; i < 7; i++) s.box(DARK, -0.35, 0.35, y + 2.1 + i * 0.2, y + 2.22 + i * 0.2, w + 0.05, w + 0.1); for (const u of [-w, w - 0.12]) s.box(GREEN, u, u + 0.12, y + 0.35, y + 4.1, w, w + 0.04); q.add(s, 0, 0, 0, (k * Math.PI) / 2); }
  for (const [r, a, b] of [[1.02, 4.0, 4.16], [1.14, 4.16, 4.3], [0.95, 4.3, 4.45]]) q.box(GREEN, -r, r, y + a, y + b, -r, r, true);
  q.curve(() => { q.lathe(GREEN, [[0.88, y + 4.45], [0.72, y + 4.62], [0.86, y + 4.85], [0.98, y + 5.15], [0.94, y + 5.5], [0.7, y + 5.85], [0.36, y + 6.1], [0.17, y + 6.35], [0.1, y + 6.7], [0.05, y + 7.1]], 0, 0, 12); q.ball('#b8954a', [0, y + 7.2, 0], [0.2, 0.2, 0.2], 9); });
  q.limb('#b8954a', [0, y + 7.35, 0], [0, y + 8.35, 0], 0.03, 0.025, 5); q.box('#b8954a', -0.24, 0.24, y + 7.95, y + 8.01, -0.02, 0.02); p.add(q, x, 0, -z);
};
/** storey over the main ledge whose wall slopes in at both ends under a roof edge */
export const slopedAttic = (long: number, y0: number, y1: number, cut: number, wins: Array<[number, number]>, lo: number, hi: number, m: Mat, trim: Mat, sash: Mat, roof: Mat): Draw => (p) => {
  const z = 0.02, list = wins.map(([x, w]): Win => ({ x, w, lo, hi })); p.wall(m, cut, long - cut, y0, y1, list, z, 0.12); for (const o of list) { p.casement(o, z - 0.1, sash, 2, 2); p.box(trim, o.x - o.w / 2 - 0.1, o.x + o.w / 2 + 0.1, hi, hi + 0.09, z, z + 0.05); p.box(trim, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, lo - 0.09, lo, z, z + 0.1, true); for (const s of [-1, 1]) p.box(trim, o.x + s * (o.w / 2 + 0.05) - 0.05, o.x + s * (o.w / 2 + 0.05) + 0.05, lo, hi, z, z + 0.05); }
  p.tri(m, [0, y0, z], [cut, y0, z], [cut, y1, z]); p.tri(m, [long - cut, y0, z], [long, y0, z], [long - cut, y1, z]);
  for (const s of [0, 1]) { const [a, b] = s ? [long - cut, long] : [0, cut], q: V3[] = s ? [[a, y1, z], [b, y0, z], [b, y0, 0.34], [a, y1, 0.34]] : [[a, y0, z], [b, y1, z], [b, y1, 0.34], [a, y0, 0.34]]; p.quad(roof, q[3], q[2], q[1], q[0]); p.quad(roof, q[0], q[1], q[2], q[3]); p.quad(trim, [a, (s ? y1 : y0) - 0.24, 0.12], [b, (s ? y0 : y1) - 0.24, 0.12], [b, s ? y0 : y1, 0.3], [a, s ? y1 : y0, 0.3]); }
  p.box(trim, cut - 0.1, long - cut + 0.1, y1 - 0.24, y1 - 0.08, 0, 0.18); p.box(roof, cut - 0.15, long - cut + 0.15, y1 - 0.08, y1 + 0.02, 0, 0.4, true);
};

// ---------------------------------------------------------------- 7, Basiliskenhaus
/** the stone in its niche that was taken for a basilisk, the baker's boy with the mirror, the beast in scrolls and the story below; from 5.5 to 11.4 m */
export const basilisk: Draw = (p, { x0: x }) => {
  const brown = '#5f4038', pale = '#c4c6b2', skin = '#c9ab88', line = '#8d7c62', q = new Part();
  shape(q, pale, [[-1.0, 5.55], [0.95, 5.5], [1.0, 9.3], [0.95, 11.35], [-0.95, 11.35], [-1.0, 9.0]], 0.008);
  // niche with a flat arch: dark back, stone, sill
  q.flat('#2f302b', -0.62, 0.62, 9.75, 10.72, 0.012); const top = (t: number): number => 10.72 + 0.26 * (1 - t * t); for (let i = 0; i < 6; i++) { const [s, t] = [i / 3 - 1, (i + 1) / 3 - 1]; q.quad('#2f302b', [s * 0.62, 10.7, 0.012], [t * 0.62, 10.7, 0.012], [t * 0.62, top(t), 0.012], [s * 0.62, top(s), 0.012]); q.quad('#9d9176', [s * 0.62, top(s), 0.06], [t * 0.62, top(t), 0.06], [t * 0.7, top(t) + 0.15, 0.06], [s * 0.7, top(s) + 0.15, 0.06]); q.quad('#9d9176', [s * 0.62, top(s), 0], [t * 0.62, top(t), 0], [t * 0.62, top(t), 0.06], [s * 0.62, top(s), 0.06], 0.7); }
  for (const s of [-1, 1]) q.box('#a39a84', s * 0.66 - 0.05, s * 0.66 + 0.05, 9.7, 10.74, 0, 0.06); q.box('#8f8875', -0.72, 0.72, 9.64, 9.75, 0, 0.3, true);
  q.curve(() => { const m = '#8f8872'; q.ball(m, [0.04, 10.08, 0.16], [0.36, 0.23, 0.15], 9); q.ball(m, [0.32, 10.12, 0.16], [0.24, 0.13, 0.12], 7); q.ball(m, [-0.28, 10.06, 0.18], [0.2, 0.22, 0.14], 8); q.ball(m, [-0.36, 10.38, 0.18], [0.12, 0.13, 0.11], 7); q.limb(m, [-0.32, 10.12, 0.18], [-0.36, 10.34, 0.18], 0.12, 0.09, 7); }); q.limb('#5b4a33', [-0.46, 10.4, 0.2], [-0.56, 10.32, 0.24], 0.035, 0.008, 5); q.limb('metal#b08d3c', [0.5, 10.16, 0.18], [0.62, 10.24, 0.16], 0.05, 0.02, 5); for (const u of [-0.1, 0.1]) q.limb('#7d7662', [u, 9.92, 0.16], [u + 0.02, 9.76, 0.18], 0.05, 0.04, 5);
  const z = 0.016, scroll = (pts: Pt[], w: number): void => { for (const s of [-1, 1]) stroke(q, brown, pts.map(([u, v]): Pt => [u * s, v]), w, z); };
  // tendrils round the niche, a pretzel under it
  scroll([[0.8, 11.1], [0.92, 10.9], [0.78, 10.7], [0.92, 10.45], [0.78, 10.2], [0.9, 9.95], [0.8, 9.7], [0.86, 9.5], [0.66, 9.5]], 0.07); scroll([[0.68, 9.4], [0.52, 9.52], [0.4, 9.4], [0.3, 9.5]], 0.07); for (const s of [-1, 1]) { q.arc('#b7a477', s * 0.09, 9.44, 0.055, 0.1, 0.012, 0.018, 0, Math.PI * 2, 10); for (const v of [10.8, 10.3, 9.85]) q.arc('#c9b27a', s * 0.85, v, 0, 0.045, z, 0.02, 0, Math.PI * 2, 6); }
  // the boy
  stroke(q, line, [[-0.12, 7.62], [-0.16, 7.95], [-0.2, 8.25]], 0.2, 0.02); stroke(q, skin, [[-0.12, 7.62], [-0.15, 7.95], [-0.2, 8.25]], 0.17, 0.022); stroke(q, line, [[0.1, 7.7], [0.04, 7.98], [-0.05, 8.25]], 0.2, 0.02); stroke(q, skin, [[0.1, 7.7], [0.04, 7.98], [-0.05, 8.25]], 0.17, 0.022); for (const [a, b] of [[-0.2, 7.58], [0.02, 7.64]]) shape(q, skin, [[a - 0.08, b - 0.05], [a + 0.2, b - 0.05], [a + 0.14, b + 0.05], [a - 0.04, b + 0.07]], 0.024);
  shape(q, '#bfae8c', [[-0.34, 8.2], [0.12, 8.15], [0.12, 8.6], [0.1, 9.0], [-0.24, 8.98], [-0.36, 8.7]], 0.024); shape(q, '#d2ccb8', [[-0.2, 8.62], [0.08, 8.62], [0.12, 9.0], [-0.12, 9.0]], 0.026); stroke(q, skin, [[-0.26, 8.86], [-0.3, 8.62], [-0.05, 8.52]], 0.11, 0.028); q.arc(skin, 0, 9.12, 0, 0.12, 0.026, 0.03, 0, Math.PI * 2, 10); q.arc('#b89a54', 0, 9.17, 0, 0.13, 0.03, 0.032, 0.05, Math.PI - 0.05, 9);
  for (let i = 0; i < 16; i++) { const [a, b] = [(i / 16) * Math.PI * 2, ((i + 1) / 16) * Math.PI * 2], at = (t: number, r: number): V3 => [0.12 + Math.cos(t) * 0.27 * r, 8.52 + Math.sin(t) * 0.3 * r, 0.034]; q.tri('#aeb3ae', [0.12, 8.52, 0.034], at(a, 0.82), at(b, 0.82)); q.quad('#c8b06a', at(a, 0.82), at(a, 1), at(b, 1), at(b, 0.82)); }
  // the beast between great scrolls
  scroll([[0.12, 7.55], [0.4, 7.62], [0.52, 7.9], [0.72, 8.05], [0.86, 7.8], [0.76, 7.45], [0.9, 7.15], [0.74, 6.95], [0.52, 7.1], [0.6, 7.3], [0.74, 7.22]], 0.09); scroll([[0.92, 6.72], [0.72, 6.92], [0.45, 6.75], [0.2, 6.78], [0, 6.68]], 0.09); scroll([[0.72, 8.05], [0.92, 8.25], [0.76, 8.45], [0.9, 8.65]], 0.08); for (const s of [-1, 1]) { shape(q, '#c9b98e', [[s * 0.62 - 0.08, 7.68], [s * 0.62 + 0.08, 7.68], [s * 0.62 + 0.12, 7.95], [s * 0.62 - 0.12, 7.95]], 0.02); }
  shape(q, line, [[-0.38, 7.02], [0.3, 6.9], [0.42, 7.1], [0.34, 7.35], [0.05, 7.5], [-0.22, 7.45], [-0.42, 7.3]], 0.02); shape(q, '#d0caae', [[-0.35, 7.04], [0.28, 6.93], [0.39, 7.1], [0.31, 7.33], [0.05, 7.46], [-0.2, 7.42], [-0.39, 7.28]], 0.023); shape(q, '#a34c3c', [[-0.44, 7.38], [-0.3, 7.36], [-0.28, 7.5], [-0.36, 7.46], [-0.42, 7.52]], 0.026); for (let k = 0; k < 4; k++) leaf(q, '#93a1a0', [0.32, 7.25], [0.62 + (k % 2) * 0.06, 7.18 + k * 0.1], 0.08, 0.024, 0.01, 0.1, true); for (const u of [-0.2, 0.1]) stroke(q, '#d0caae', [[u, 7.05], [u - 0.02, 6.86], [u - 0.14, 6.82]], 0.08, 0.024);
  // the story
  const s = ['ANNO DOMINI MCCII WARD ERWELDT KAYSER', 'FRIEDERICH II UNTER SEINEM REGIMENT IST VON', 'EINEM HANN ENTSPRUNGEN AIN BASILISC', 'WELCHER OBENSTEHENDER FIGUR GLEICH', 'UND IST DER BRUNN VOLL ANGESCHUTT', 'WORDEN MIT ERDEN DARINNEN SELBIGES', 'THIER GEFUNDEN WORDEN IST', 'RENOVIERT A 1577 DURCH DEN HAUSS', 'HERRN HANNS SPANNRING BUCHHANDLER', 'ABERMALS RENOVIERT A 1932', 'RENOV 1965']; s.forEach((t, i) => q.text('#5b5040', t, 0, 6.5 - i * 0.082, 0.052, 0.01, 0));
  p.add(q, x, 0, 0);
};
/** thin oval name board of flags and a blue street sign are left to the city; here only the dormers with small gables */
export const gableWall = (long: number, y0: number, eave: number, top: number, wins: Array<[number, number, number, number, boolean]>, m: Mat, trim: Mat, sash: Mat, roof: Mat): Draw => (p) => {
  // the wall between straight pieces so that the openings stay open
  const f = (x: number): number => { const t = Math.min(1, Math.abs(x - long / 2) / (long / 2)); return eave + (top - eave) * (1 - Math.pow(t, 0.92)); }, z = 0.02, xs = [0, ...wins.flatMap(([x, w]) => [x - w / 2, x + w / 2]), long / 2, long].sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) { const [a, b] = [xs[i], xs[i + 1]]; if (b - a < 0.01) continue; const c = (a + b) / 2, holes = wins.filter(([x, w]) => Math.abs(c - x) < w / 2).sort((u, v) => u[2] - v[2]); let y = y0; for (const [, , lo, hi] of holes) { p.flat(m, a, b, y, lo, z); y = hi; } p.quad(m, [a, y, z], [b, y, z], [b, f(b), z], [a, f(a), z]); }
  for (const [x, w, lo, hi, arch] of wins) { const o: Win = { x, w, lo, hi, arch }; p.box('#2f3436', x - w / 2, x + w / 2, lo, hi, -0.14, -0.1); p.casement(o, -0.09, sash, 2, arch ? 0 : 2); p.box(trim, x - w / 2 - 0.13, x + w / 2 + 0.13, lo - 0.12, lo, 0, 0.14, true); for (const s of [-1, 1]) p.box(trim, x + s * (w / 2 + 0.055) - 0.055, x + s * (w / 2 + 0.055) + 0.055, lo, arch ? hi - w / 2 : hi, z, z + 0.05); if (arch) { p.arc(trim, x, hi - w / 2, w / 2, w / 2 + 0.11, z, z + 0.05, 0, Math.PI, 12); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const [e, g] = [(k / 5) * Math.PI / 2, ((k + 1) / 5) * Math.PI / 2], u = (t: number): Pt => [x + s * Math.cos(t) * w / 2, hi - w / 2 + Math.sin(t) * w / 2], [A, B] = [u(e), u(g)], c: V3 = [x + (s * w) / 2, hi, z]; if (s > 0) p.tri(m, [...A, z], c, [...B, z]); else p.tri(m, c, [...A, z], [...B, z]); } } else p.box(trim, x - w / 2 - 0.11, x + w / 2 + 0.11, hi, hi + 0.1, z, z + 0.05); }
  const n = 10; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * long, ((i + 1) / n) * long]; p.quad(trim, [a, f(a) - 0.2, 0.05], [b, f(b) - 0.2, 0.05], [b, f(b), 0.3], [a, f(a), 0.3]); p.quad(roof, [a, f(a), 0.34], [b, f(b), 0.34], [b, f(b) + 0.09, -0.4], [a, f(a) + 0.09, -0.4]); p.quad(roof, [a, f(a) - 0.05, 0.34], [b, f(b) - 0.05, 0.34], [b, f(b), 0.34], [a, f(a), 0.34]); }
};

// ---------------------------------------------------------------- 9, Alte Schmiede
/** great key of black scrollwork on the wall between two windows */
export const smithSign: Draw = (p, { x0: x, y }) => { p.detail(0.06, () => { for (let k = 0; k < 8; k++) { const t = k / 7, z = 0.12 + Math.sin(t * Math.PI) * 0.75; curl(p, IRON, x + (k % 2 ? 0.06 : -0.06), y + t * 1.5, 0.12, k % 2 ? 1 : -1, z, z + 0.05); if (k < 7) { const u = (k + 1) / 7; p.limb(IRON, [x, y + t * 1.5, z], [x, y + u * 1.5, 0.12 + Math.sin(u * Math.PI) * 0.75], 0.03, 0.03, 5); } } }); p.limb(IRON, [x, y + 0.6, 0], [x, y + 0.75, 0.86], 0.022, 0.022, 5); p.box(IRON, x - 0.02, x + 0.02, y - 0.35, y + 0.45, 0.86, 0.94); };

// ---------------------------------------------------------------- 5, Heiligenkreuzerhof
/** cartouche over a window of the gate tower: arms in an oval between scrolls under a swelling ledge */
export const towerArms = (m: Mat, gold: Mat): Draw => (p, { x0: x, y }) => { p.arc(m, x, y, 0.5, 0.62, 0, 0.12, 0, Math.PI * 2, 16); p.arc('#a9a491', x, y, 0, 0.5, 0, 0.04, 0, Math.PI * 2, 14); shield(p, m, x, y - 0.02, 0.05, 0.6, 0.66); for (const s of [-1, 1]) { curl(p, m, x + s * 0.66, y - 0.38, 0.17, s, 0, 0.13); curl(p, m, x + s * 0.62, y + 0.4, 0.15, s, 0, 0.13); p.limb(gold, [x + s * 0.95, y + 0.52, 0.12], [x + s * 0.4, y + 0.82, 0.16], 0.09, 0.09, 5); } p.limb(gold, [x - 0.42, y + 0.8, 0.16], [x + 0.42, y + 0.8, 0.16], 0.1, 0.1, 5); };
/** broken ledge over a window with a drop between its arms */
export const smallGable = (half: number, m: Mat, fill: Mat): Draw => (p, { x0: x, y }) => { for (const s of [-1, 1]) { const pts: Pt[] = [[half, 0], [half * 0.7, 0.05], [half * 0.45, 0.24], [0, 0.42]]; for (let i = 0; i < 3; i++) p.limb(m, [x + s * pts[i][0], y + pts[i][1], 0.14], [x + s * pts[i + 1][0], y + pts[i + 1][1], 0.14], 0.1, 0.1, 5); } p.prism(fill, [[x - half * 0.7, y - 0.05], [x + half * 0.7, y - 0.05], [x + half * 0.42, y + 0.2], [x, y + 0.36], [x - half * 0.42, y + 0.2]], 0, 0.07); shield(p, m, x, y + 0.12, 0.07, 0.24, 0.26); };
/** gable of stone over the gate, on it the emblem */
export const lowGable = (half: number, y: number, m: Mat): Draw => (p, { x0: x }) => { for (const s of [-1, 1]) { const [a, b]: [V3, V3] = [[x + s * half, y, 0.18], [x, y + 0.5, 0.18]]; p.limb(m, a, b, 0.12, 0.12, 4); } p.prism(m, [[x - half, y - 0.05], [x + half, y - 0.05], [x, y + 0.45]], 0, 0.1); };
