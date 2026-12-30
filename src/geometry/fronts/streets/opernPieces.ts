import { Part, type Mat } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { mask } from '../../heroes/ringOrnament';
import { letters } from './herrengassePieces';
import { byAxis } from './viertelKit';

/** What the houses between the Opera, Schillerplatz and Karlsplatz have in common. All in metres from the left end of a side. */

/** half figure that grows out of a scroll and carries a gable: one arm behind the head, h from the leaf at its foot to the crown */
export const herm = (q: Part, m: Mat, x: number, y: number, z: number, h: number, s: 1 | -1): void => stamp(q, `op herm${m}${h}${s}`, x, y, z, (g) => {
  const p = new Part(), S = (a: [number, number, number], b: [number, number, number], r0: number, r1: number, n = 7): void => p.limb(m, [s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], r0, r1, n), B = (a: number, b: number, c: number, r: [number, number, number] | number, n = 7): void => p.ball(m, [s * a, b, c], r, n);
  // the leg: a tapering shaft with husks on it that ends in a curl over a leaf
  p.prism(m, [[-0.035, 0.09], [0.035, 0.09], [0.075, 0.44], [-0.075, 0.44]], 0, 0.075); for (let i = 0; i < 5; i++) B(0, 0.4 - i * 0.065, 0.085, [0.034 - i * 0.004, 0.04, 0.02], 5); p.arc(m, 0, 0.08, 0.015, 0.05, 0, 0.1, 0, Math.PI * 2, 9); for (const k of [-1, 0, 1]) S([0, 0.05, 0.03], [k * 0.045, -0.02, 0.05], 0.018, 0.006, 4);
  // cloth round the hips, body, breast
  for (let i = 0; i < 6; i++) { const a = -1.3 + i * 0.52; S([Math.sin(a) * 0.085, 0.47 + 0.012 * (i % 2), 0.05 + Math.cos(a) * 0.05], [Math.sin(a + 0.55) * 0.09, 0.45, 0.05 + Math.cos(a + 0.55) * 0.05], 0.027, 0.024, 5); }
  S([0, 0.47, 0.06], [0.008, 0.58, 0.07], 0.078, 0.066, 9); S([0.008, 0.58, 0.07], [0, 0.72, 0.075], 0.066, 0.086, 9); for (const k of [-1, 1]) B(k * 0.04, 0.69, 0.135, [0.034, 0.034, 0.03]); S([-0.085, 0.755, 0.07], [0.085, 0.755, 0.07], 0.036, 0.036, 6);
  // bent head with hair, one arm behind it, the other across the body
  S([0, 0.77, 0.07], [0.01, 0.83, 0.095], 0.03, 0.028, 6); B(0.014, 0.875, 0.11, [0.045, 0.056, 0.05], 9); B(0.012, 0.9, 0.085, [0.058, 0.05, 0.055]); for (const k of [-1, 1]) B(0.012 + k * 0.05, 0.86, 0.085, [0.02, 0.035, 0.026], 5);
  S([0.09, 0.755, 0.07], [0.175, 0.86, 0.09], 0.032, 0.028); S([0.175, 0.86, 0.09], [0.07, 0.945, 0.08], 0.028, 0.02); S([-0.09, 0.75, 0.075], [-0.115, 0.62, 0.11], 0.031, 0.026); S([-0.115, 0.62, 0.11], [0.02, 0.6, 0.155], 0.026, 0.018);
  p.box(m, -0.09, 0.09, 0.95, 1, 0, 0.16, true); g.add(p, 0, 0, 0, 0, h);
});
/** band of crossed ribbons with a small flower in every field */
export const ribbons = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z = 0.02, step = 0.5): void => {
  q.box(m, x0, x1, y0, y0 + 0.05, 0, z + 0.035); q.box(m, x0, x1, y1 - 0.05, y1, 0, z + 0.035); const n = Math.max(1, Math.round((x1 - x0) / step)), u = (x1 - x0) / n, w = 0.05, [a, b] = [y0 + 0.05, y1 - 0.05];
  q.detail(0.08, () => { for (let k = 0; k < n; k++) { const l = x0 + k * u, r = l + u; q.prism(m, [[l, a], [l + w, a], [r, b], [r - w, b]], 0, z + 0.02); q.prism(m, [[r - w, a], [r, a], [l + w, b], [l, b]], 0, z + 0.03); q.box(m, l - 0.045, l + 0.045, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, 0, z + 0.025, true); } });
};
/** stretches of the storeys that stand out: from, to in metres, how far */
export const proud = (x: number[], L: number, list: Array<[number, number, number]>): Array<[number, number, number]> => list.map(([a, b, d]) => [byAxis(x, L, a), byAxis(x, L, b), d]);
/** ledge on three small consoles and two with leaves at the ends */
export const shelf = (q: Part, m: Mat, x: number, half: number, y: number, out = 0.5): void => { q.box(m, x - half, x + half, y, y + 0.12, 0, out - 0.08, true); q.box(m, x - half - 0.1, x + half + 0.1, y + 0.12, y + 0.26, 0, out + 0.04, true); for (const v of [-0.42, 0, 0.42]) bracket(q, m, x + v * half, y - 0.34, y, 0, out * 0.62, 0.16); for (const s of [-1, 1]) { bracket(q, m, x + s * (half - 0.16), y - 0.62, y, 0, out * 0.8, 0.26); q.detail(0.1, () => { for (let i = 0; i < 3; i++) q.ball(m, [x + s * (half - 0.16), y - 0.66 - i * 0.1, 0.05], [0.09 - i * 0.022, 0.07, 0.05], 5); }); } };
/** letters that stand on the wall by themselves, from x0 on */
export const name = (q: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, wide = 99, serif = false): void => letters(q, m, s, x, y, h, z, wide, 0.05, serif);
/** keystone with a head */
export const headstone = (q: Part, m: Mat, x: number, y: number, h = 0.5, z = 0.08): void => { q.prism(m, [[x - 0.13, y - h * 0.45], [x + 0.13, y - h * 0.45], [x + 0.2, y + h * 0.5], [x - 0.2, y + h * 0.5]], 0, z); mask(q, m, x, y, z, h * 0.8); };
/** box of an awning that is rolled up */
export const rolled = (q: Part, m: Mat, x0: number, x1: number, y: number, z = 0.02): void => { q.box('metal#4d4b47', x0, x1, y + 0.06, y + 0.2, z, z + 0.24, true); q.limb(m, [x0 + 0.03, y, z + 0.17], [x1 - 0.03, y, z + 0.17], 0.09, 0.09, 8); q.box(m, x0 + 0.03, x1 - 0.03, y - 0.2, y - 0.02, z + 0.2, z + 0.215, true); };
/** running leaf ornament under a cornice, cheap enough for a whole street: leaning leaves between small bosses */
export const frieze = (q: Part, m: Mat, x0: number, x1: number, y: number, h: number, z = 0.02, step = h * 1.25): void => q.detail(0.1, () => { const n = Math.max(1, Math.round((x1 - x0) / step)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) { const l = x0 + k * u, s = k % 2 ? 1 : -1, c = y; q.prism(m, [[l + u * 0.06, c - s * h * 0.42], [l + u * 0.5, c - s * h * 0.12], [l + u * 0.94, c + s * h * 0.42], [l + u * 0.42, c + s * h * 0.16]][s > 0 ? 'slice' : 'reverse']() as Array<[number, number]>, 0, z + 0.035); q.box(m, l + u * 0.62, l + u * 0.86, c - s * h * 0.3 - 0.04, c - s * h * 0.3 + 0.04, 0, z + 0.03); } });
/** small peak on a straight hood: a low gable with a boss */
export const peak = (q: Part, m: Mat, x: number, y: number, half = 0.3, z = 0.24): void => { q.prism(m, [[x - half, y], [x + half, y], [x + half * 0.42, y + 0.09], [x, y + 0.24], [x - half * 0.42, y + 0.09]], 0, z); q.detail(0.1, () => q.ball(m, [x, y + 0.09, z], [0.07, 0.07, 0.04], 4)); };
/** relief of a few leaves round a boss in a field */
export const sprig = (q: Part, m: Mat, x: number, y: number, w: number, h: number, z = 0.02): void => q.detail(0.1, () => { q.ball(m, [x, y, z], [h * 0.36, h * 0.42, 0.045], 5); for (const s of [-1, 1]) { const f = (a: number, b: number, c: number, d: number, e: number): void => { const o: Array<[number, number]> = [[x + s * a * w, y + b * h], [x + s * c * w, y + d * h], [x + s * (a + c) * 0.52 * w, y + e * h]]; q.prism(m, s > 0 ? o : o.reverse(), 0, z + 0.03); }; f(0.12, -0.1, 0.32, 0.18, 0.5); f(0.5, -0.36, 0.28, 0.14, -0.5); q.box(m, x + (s > 0 ? 0.34 * w : -0.48 * w), x + (s > 0 ? 0.48 * w : -0.34 * w), y - h * 0.16, y + h * 0.16, 0, z + 0.03); } });
