import { Part, type Mat } from '../../heroes/iconicKit';
import { shape, stroke } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { chance, curl, type Draw, type Pt } from './laneKit';

/** What the wings round the Heiligenkreuzerhof have besides their gate tower. Pieces stand on the plane z = 0 of their front, x in metres from its left end. */

/** dim passage under a barrel behind an arch, light at its end: width, crown, where the arch starts, depth; `through`: width and crown of the arch at its other end, where it is open; `slant`: how far to the right it comes out */
export const barrel = (w: number, h: number, s: number, deep: number, m: Mat, through: Pt | false = false, slant = 0): Draw => (p, { x0 }) => {
  const n = 10, r = w / 2, bow = (c: number, j: number): Pt => [c + Math.cos((j / n) * Math.PI) * r, s + Math.sin((j / n) * Math.PI) * (h - s)];
  for (let k = 0; k < 3; k++) {
    const [z0, z1, l] = [-0.3 - (k * deep) / 3, -0.3 - ((k + 1) * deep) / 3, 0.8 - k * 0.12], [x, u] = [x0 + (slant * k) / 3, x0 + (slant * (k + 1)) / 3];
    p.quad(m, [x - r, 0, z0], [u - r, 0, z1], [u - r, s, z1], [x - r, s, z0], l); p.quad(m, [u + r, 0, z1], [x + r, 0, z0], [x + r, s, z0], [u + r, s, z1], l); p.quad('#8b877d', [x - r, 0.02, z0], [x + r, 0.02, z0], [u + r, 0.02, z1], [u - r, 0.02, z1], l);
    for (let i = 0; i < n; i++) p.quad(m, [...bow(x, i), z0], [...bow(x, i + 1), z0], [...bow(u, i + 1), z1], [...bow(u, i), z1], l * 0.85);
  }
  if (through) p.wall(m, x0 + slant - r - 0.1, x0 + slant + r + 0.1, 0, h + 0.1, [{ x: x0 + slant, w: through[0], lo: 0, hi: through[1], arch: true }], -0.3 - deep, 0.02); else p.flat('#b9bcb8', x0 + slant - r, x0 + slant + r, 0, h, -0.3 - deep, 1);
  p.ball('glow#f0dcae', [x0 + (slant * 1.9) / deep, h - 0.5, -2.2], 0.12, 6);
};

/** painting on the wall over Grashofgasse: the cross of the abbey between two coats of arms, below the abbey from the air. It lies across the bend of the wall at `bend`, behind which the wall comes forward by `slope` a metre */
export const mural = (x0: number, x1: number, y0: number, y1: number, bend: number, slope: number, long: number): Draw => (p) => {
  const q = new Part(), c = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0, at = (u: number, v: number): Pt => [c + (u * w) / 2, y0 + v * h], z = 0.012;
  const flat = (m: Mat, pts: Pt[], d: number): void => shape(q, m, pts.map(([u, v]) => at(u, v)), d), cut = (bend - c) / (w / 2);
  // ground in two halves on both sides of the bend: sky, haze, meadows
  for (const [a, b] of [[-1, cut], [cut, 1]]) for (const [m, u, v] of [['#a39b84', 0.42, 1], ['#97957c', 0.34, 0.42], ['#6f7b5d', 0, 0.34]] as Array<[Mat, number, number]>) q.flat(m, ...([at(a, 0)[0], at(b, 0)[0], at(0, u)[1], at(0, v)[1]] as [number, number, number, number]), z);
  // border and ribbon
  for (const [a, b, u, v] of [[-1, 1, 0, 0.018], [-1, 1, 0.982, 1], [-1, -0.965, 0, 1], [0.965, 1, 0, 1]]) for (const [l, r] of a < cut && b > cut ? [[a, cut], [cut, b]] : [[a, b]]) q.flat('#6d6a55', at(l, 0)[0], at(r, 0)[0], at(0, u)[1], at(0, v)[1], z + 0.004);
  const bow = (v: number, k: number): Pt[] => Array.from({ length: 15 }, (_, i): Pt => { const u = -0.92 + (i / 14) * 1.84; return at(u, v + k * (1 - (u / 0.92) ** 2)); });
  stroke(q, '#cfc8b2', bow(0.89, 0.045), 0.44, z + 0.006, 1); stroke(q, '#cfc8b2', bow(0.42, -0.05), 0.4, z + 0.006, 1);
  const word = (s: string, v: number, k: number, size: number): void => [...s].forEach((ch, i) => { const u = -0.86 + (i / (s.length - 1)) * 1.72, [a, b] = at(u, v + k * (1 - (u / 0.92) ** 2)); if (ch !== ' ') q.text('#4e4636', ch, a, b - size / 2, size, z + 0.01, 0); }); word('1676 AEDES VIENNENSIS 1982', 0.89, 0.045, 0.24); word('IN CRUCE SALUS', 0.42, -0.05, 0.26);
  // shield with the double cross
  flat('#d4cfbe', [[-0.27, 0.56], [-0.14, 0.45], [0, 0.42], [0.14, 0.45], [0.27, 0.56], [0.27, 0.86], [-0.27, 0.86]], z + 0.012); for (const [a, b, u, v] of [[-0.028, 0.028, 0.45, 0.84], [-0.13, 0.13, 0.735, 0.765], [-0.19, 0.19, 0.625, 0.655]]) flat('#6a3f33', [[a, u], [b, u], [b, v], [a, v]], z + 0.018);
  // two smaller coats of arms under a mitre
  for (const [u, m, n] of [[-0.64, '#8a4a3e', '#b89a55'], [0.64, '#6e8a72', '#a4483e']] as Array<[number, Mat, Mat]>) { flat('#b5a67c', [[u - 0.21, 0.58], [u, 0.5], [u + 0.21, 0.58], [u + 0.23, 0.78], [u - 0.23, 0.78]], z + 0.012); flat(m, [[u - 0.15, 0.6], [u, 0.53], [u, 0.75], [u - 0.15, 0.75]], z + 0.018); flat(n, [[u, 0.53], [u + 0.15, 0.6], [u + 0.15, 0.75], [u, 0.75]], z + 0.018); flat('#d2c9ae', [[u - 0.08, 0.78], [u + 0.08, 0.78], [u + 0.09, 0.81], [u, 0.86], [u - 0.09, 0.81]], z + 0.018); }
  // the abbey: walls and red roofs in slanting rows, trees between
  const house = (u: number, v: number, l: number, s: number): void => { const [a, b] = [l * 0.9, l * 0.17 * s]; flat('#cfc7b0', [[u, v], [u + a, v + b], [u + a, v + b + 0.03], [u, v + 0.03]], z + 0.012); flat('#a25d49', [[u - 0.01, v + 0.03], [u + a, v + b + 0.03], [u + a - 0.04, v + b + 0.062], [u + 0.03, v + 0.062]], z + 0.016); };
  for (const [u, v, l, s] of [[-0.6, 0.06, 0.62, 1], [-0.72, 0.12, 0.5, 1], [-0.08, 0.05, 0.5, -0.6], [-0.36, 0.17, 0.62, 1], [0.12, 0.11, 0.55, 0.8], [-0.7, 0.2, 0.3, 1], [0.05, 0.21, 0.6, -0.7], [-0.3, 0.255, 0.4, 0.6], [0.45, 0.2, 0.38, 0.7]]) house(u, v, l, s);
  flat('#cfc7b0', [[0.0, 0.2], [0.05, 0.2], [0.05, 0.33], [0.0, 0.33]], z + 0.02); flat('#5f6d5c', [[-0.012, 0.33], [0.062, 0.33], [0.025, 0.39]], z + 0.022); for (let k = 0; k < 26; k++) { const [a, b] = at(-0.9 + chance(k, 3) * 1.8, 0.035 + chance(k, 6) * 0.27); q.arc(k % 2 ? '#56654a' : '#4c5a42', a, b, 0, 0.09 + chance(k, 9) * 0.07, z, z + 0.014, 0, Math.PI * 2, 6); }
  q.follow([[bend, 0], [long, (long - bend) * slope]], long + 1); p.add(q, 0, 0, 0);
};
/** arms of stone between scrolls on the wall over a gate */
export const stoneArms = (m: Mat): Draw => (p, { x0: x, y }) => { p.box(m, x - 0.42, x + 0.42, y - 0.12, y, 0, 0.18, true); shield(p, m, x, y + 0.65, 0.04, 0.85, 1.05); for (const s of [-1, 1]) { curl(p, m, x + s * 0.46, y + 0.24, 0.17, s, 0, 0.13); curl(p, m, x + s * 0.44, y + 1.0, 0.15, -s, 0, 0.12); } p.ball(m, [x, y + 1.38, 0.08], [0.2, 0.17, 0.12], 8); };
/** flat fields sunk into the wall where a window is only meant: [middle, width, foot, head] */
export const blindFields = (list: Array<[number, number, number, number]>, m: Mat, edge: Mat): Draw => (p) => { for (const [x, w, a, b] of list) { p.box(m, x - w / 2, x + w / 2, a, b, 0, 0.012); for (const [l, r, u, v] of [[x - w / 2 - 0.09, x + w / 2 + 0.09, b, b + 0.09], [x - w / 2 - 0.09, x + w / 2 + 0.09, a - 0.09, a], [x - w / 2 - 0.09, x - w / 2, a, b], [x + w / 2, x + w / 2 + 0.09, a, b]] as Array<[number, number, number, number]>) p.box(edge, l, r, u, v, 0, 0.045, true); } };
