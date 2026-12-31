import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { jamb } from './biberTrim';
import { storeyWall, type Win } from './biberWall';
import { letters } from './herrengassePieces';

/** What the houses of the old Köllnerhof (Köllnerhofgasse, about 1795) share: four storeys over a low ground floor, straight hoods on two consoles over the main windows, fields under the ledges, one belt half way up. */

export interface Koelln {
  W: Mat; T: Mat; T2: Mat; sash: Mat; lead: Mat;
  /** thin joints of the two lower storeys, left out where the plaster is smooth */
  J?: Mat;
  /** window bars: panes one over the other in a leaf */
  bars?: number;
  /** carved fields under the windows of the top storey, small caps over them */
  carved?: boolean;
  /** heights: ledge over the ground floor, then sill and head of the four storeys, belt, foot and top of the cornice */
  ledge: number; rows: [Pt2, Pt2, Pt2, Pt2]; belt: Pt2; eave: Pt2;
  w: number;
}
const field = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, t = 0.035): void => { for (const [a, b, c, d] of [[x0, x1, y0, y0 + t], [x0, x1, y1 - t, y1], [x0, x0 + t, y0 + t, y1 - t], [x1 - t, x1, y0 + t, y1 - t]]) q.box(m, a, b, c, d, z, z + 0.012); };
/** the four storeys from a to b with windows at xs; what runs round the corner is drawn by `koellnRims` */
export const koellnStoreys = (q: Part, k: Koelln, a: number, b: number, xs: number[], seed = 0): void => {
  const { W, T, T2, sash, lead, J, rows, belt, eave, ledge, w } = k, cut = [ledge, (rows[0][1] + rows[1][0]) / 2, (belt[0] + belt[1]) / 2, (rows[2][1] + rows[3][0]) / 2, eave[0] + 0.1], V = rows.map(([lo, hi], i) => xs.map((x): Win => ({ x, w: i > 1 ? w * 0.94 : w, lo, hi, rows: k.bars && !i ? k.bars : k.bars ? 2 : undefined })));
  V.forEach((v, i) => storeyWall(q, W, sash, a, b, cut[i], cut[i + 1], v, { seed: seed + i }));
  // the leaves, some of them open
  if (k.bars) V.forEach((v, i) => v.forEach((o, n) => { if ((n * 7 + i * 5 + seed) % 13) return; const h = o.w / 2 - 0.04; for (const s of [-1, 1]) q.on(s < 0 ? [o.x - h - 0.38, 0.34] : [o.x + h, -0.16], s < 0 ? [o.x - h, -0.16] : [o.x + h + 0.38, 0.34], (p, l) => { const y0 = o.lo + 0.05, y1 = i < 2 ? o.lo + (o.hi - o.lo) * 0.66 : o.hi - 0.05; for (const f of [-0.012, 0.012]) { p.box(sash, 0, 0.05, y0, y1, f - 0.012, f + 0.012); p.box(sash, l - 0.05, l, y0, y1, f - 0.012, f + 0.012); } for (const y of [y0, (y0 + y1) / 2, y1 - 0.05]) p.box(sash, 0.05, l - 0.05, y, y + 0.05, -0.02, 0.02, true); }); }));
  if (J) q.detail(0.03, () => { const lo = ledge + 0.34, step = 0.425; for (let y = lo; y < belt[0] - 0.1; y += step) { let x = a; for (const c of [...xs, b + 5]) { const near = [...V[0].filter((o) => o.x === c && y > o.lo - 0.95 && y < o.hi + 0.95), ...V[1].filter((o) => o.x === c && y > o.lo - 0.55 && y < o.hi + 0.3)], e = c > b ? b : c - w / 2 - 0.24; if (!near.length && c <= b) continue; if (e > x) q.box(J, x, e, y - 0.016, y + 0.016, 0, 0.004); x = c + w / 2 + 0.24; } } });
  xs.forEach((x, n) => {
    const h = w / 2, [[l0, h0], [l1, h1], [l2, h2], [l3, h3]] = rows, sill = (y: number, e: number, d: number): void => { q.box(T, x - e, x + e, y - 0.13, y - 0.025, -0.2, d, true); q.box(lead, x - e - 0.015, x + e + 0.015, y - 0.025, y, -0.2, d + 0.02); };
    // main storey: field below, strips beside the window, hood on two consoles
    q.box(T, x - h - 0.2, x + h + 0.2, ledge + 0.1, l0 - 0.13, 0, 0.055); field(q, T2, x - h - 0.02, x + h + 0.02, ledge + 0.32, l0 - 0.28, 0.055); q.box(T, x - h - 0.24, x + h + 0.24, l0 - 0.2, l0 - 0.12, 0, 0.11, true); sill(l0, h + 0.3, 0.2);
    jamb(q, T, x, h, l0, h0, 0.2, 0.055); const y = h0 + 0.62; q.box(T, x - h - 0.2, x + h + 0.2, h0, y, 0, 0.055); field(q, T2, x - h + 0.08, x + h - 0.08, h0 + 0.17, y - 0.17, 0.055); for (const s of [-1, 1]) { bracket(q, T, x + s * (h + 0.1), h0 + 0.02, y, 0.05, 0.27, 0.17); q.detail(0.04, () => { for (const o of [-0.045, 0.045]) q.limb(T2, [x + s * (h + 0.1) + o, h0 + 0.1, 0.13], [x + s * (h + 0.1) + o, y - 0.1, 0.31], 0.012, 0.012, 4); }); }
    q.box(T, x - h - 0.27, x + h + 0.27, y, y + 0.08, 0, 0.33, true); q.box(T, x - h - 0.33, x + h + 0.33, y + 0.08, y + 0.2, 0, 0.42, true); q.quad(lead, [x - h - 0.35, y + 0.205, 0.44], [x + h + 0.35, y + 0.205, 0.44], [x + h + 0.35, y + 0.27, 0], [x - h - 0.35, y + 0.27, 0]); q.box(lead, x - h - 0.35, x + h + 0.35, y + 0.185, y + 0.206, 0.02, 0.44);
    // second storey
    jamb(q, T, x, h, l1, h1, 0.16, 0.05); q.box(T, x - h - 0.16, x + h + 0.16, h1, belt[0] + 0.02, 0, 0.05); q.box(T, x - h - 0.16, x + h + 0.16, y + 0.27, l1 - 0.12, 0, 0.045); sill(l1, h + 0.24, 0.15); if (n % 4 === 1) q.box('metal#5b5a55', x - 0.09, x + 0.09, l1 - 0.42, l1 - 0.26, 0.04, 0.1);
    // third storey: a flat hood right under the field of the fourth
    const g = (w * 0.94) / 2, s3 = l3 - 0.98; jamb(q, T, x, g, l2, h2, 0.15, 0.045); q.box(T, x - g - 0.15, x + g + 0.15, h2, s3 - 0.02, 0, 0.045); sill(l2, g + 0.22, 0.14); q.box(T, x - g - 0.15, x + g + 0.15, l2 - 0.42, l2 - 0.12, 0, 0.03); q.box(T, x - g - 0.24, x + g + 0.24, s3 - 0.1, s3 - 0.02, 0, 0.18, true); q.box(T, x - g - 0.29, x + g + 0.29, s3 - 0.02, s3 + 0.1, 0, 0.29, true); q.quad(lead, [x - g - 0.31, s3 + 0.105, 0.31], [x + g + 0.31, s3 + 0.105, 0.31], [x + g + 0.31, s3 + 0.15, 0], [x - g - 0.31, s3 + 0.15, 0]);
    // fourth storey
    jamb(q, T, x, g, l3, h3, 0.14, 0.045); q.box(T, x - g - 0.14, x + g + 0.14, h3, h3 + 0.13, 0, 0.045); sill(l3, g + 0.2, 0.13); q.box(T, x - g - 0.12, x + g + 0.12, s3 + 0.15, l3 - 0.12, 0, 0.035);
    if (k.carved) { q.box(T, x - g - 0.24, x + g + 0.24, h3 + 0.36, h3 + 0.46, 0, 0.13, true); q.prism(T, [[x - 0.09, h3 - 0.02], [x + 0.09, h3 - 0.02], [x + 0.13, h3 + 0.36], [x - 0.13, h3 + 0.36]], 0, 0.09); const c = (s3 + 0.15 + l3 - 0.13) / 2; q.detail(0.04, () => { q.ball(T, [x, c, 0.05], [0.13, 0.16, 0.07], 7); for (const s of [-1, 1]) { q.arc(T, x + s * 0.27, c + 0.04, 0.05, 0.12, 0.02, 0.075, 0, Math.PI * 2, 9); q.arc(T, x + s * 0.45, c - 0.07, 0.03, 0.09, 0.02, 0.07, 0, Math.PI * 2, 8); q.limb(T, [x + s * 0.12, c - 0.1, 0.05], [x + s * 0.42, c + 0.12, 0.05], 0.03, 0.02, 5); q.ball(T, [x + s * 0.56, c + 0.05, 0.04], [0.05, 0.09, 0.04], 5); } }); }
  });
};
/** ledge, belt and cornice along a path that may go round a corner */
export const koellnRims = (q: Part, k: Koelln, path: Pt2[], low: Pt2[] = path): void => {
  const { T, lead, ledge, belt: [b0, b1], eave: [e0, e1] } = k, run = (at: Pt2[], p: Pt2[], m: Mat): void => q.run(at, p, m);
  run(low, [[0, ledge - 0.22], [0.05, ledge - 0.2], [0.07, ledge - 0.1], [0.16, ledge - 0.04], [0.18, ledge + 0.06]], T); run(low, [[0.2, ledge + 0.05], [0.2, ledge + 0.08], [0, ledge + 0.13]], lead);
  if (!path.length) return;
  run(path, [[0, b0], [0.05, b0 + 0.02], [0.06, b0 + 0.17], [0.16, b0 + 0.24], [0.24, b0 + 0.27], [0.25, b1 - 0.05]], T); run(path, [[0.27, b1 - 0.06], [0.27, b1 - 0.03], [0, b1 + 0.06]], lead);
  run(path, [[0, e0], [0.05, e0 + 0.02], [0.06, e0 + 0.16], [0.14, e0 + 0.22], [0.16, e0 + 0.34], [0.4, e0 + 0.46], [0.42, e0 + 0.6], [0.54, e0 + 0.74], [0.57, e1 - 0.09]], T); run(path, [[0.6, e1 - 0.1], [0.61, e1 - 0.04], [0, e1 + 0.04]], lead);
};
/** sign that stands out from the wall on two arms: a plate with round ends, read from both sides */
export const hanging = (q: Part, x: number, y0: number, y1: number, z0: number, z1: number, m: Mat, draw: (p: Part, l: number) => void): void => {
  const r = (z1 - z0) / 2; for (const [a, b] of [[[x - 0.05, z0], [x - 0.05, z1]], [[x + 0.05, z1], [x + 0.05, z0]]] as Array<[Pt2, Pt2]>) q.on(a, b, (p, l) => { p.box(m, 0, l, y0 + r, y1 - r, -0.05, 0); p.arc(m, l / 2, y1 - r, 0, r, -0.05, 0, 0, Math.PI, 14); p.arc(m, l / 2, y0 + r, 0, r, -0.05, 0, Math.PI, Math.PI * 2, 14); draw(p, l); });
  for (const y of [y0 + r + 0.05, y1 - r - 0.05]) q.limb('iron#2a2b2c', [x, y, 0], [x, y, z0 + 0.02], 0.022, 0.022, 6);
};
/** lamp of a shop: arm of iron, shade, warm glass */
export const armLamp = (q: Part, x: number, y: number): void => { q.limb('iron#2a2b2c', [x, y + 0.12, 0], [x, y + 0.2, 0.3], 0.013, 0.013, 5); q.lathe('iron#2a2b2c', [[0.02, y + 0.2], [0.05, y + 0.14], [0.13, y + 0.06], [0.135, y + 0.045]], x, 0.3, 10); q.ball('warm#f2d9a0', [x, y + 0.03, 0.3], [0.065, 0.07, 0.065], 7); };
/** sloping cloth over a row of windows with a short hem */
export const cloth = (q: Part, a: number, b: number, y: number, drop: number, out: number, m: Mat, hem: Mat = m, text?: { s: string; ink: Mat }): void => {
  const lo = y - drop, U: Mat = '#17191a'; q.quad(m, [a, lo, out], [b, lo, out], [b, y, 0.04], [a, y, 0.04]); q.quad(U, [a, y - 0.02, 0.04], [b, y - 0.02, 0.04], [b, lo - 0.02, out], [a, lo - 0.02, out]); q.box(hem, a, b, lo - 0.24, lo, out - 0.012, out, true); for (const [x, s] of [[a, 1], [b, -1]]) for (const f of [1, -1]) q.on(f * s > 0 ? [x, 0.04] : [x, out], f * s > 0 ? [x, out] : [x, 0.04], (p, l) => { const w = f * s > 0; p.tri(m, [w ? 0 : l, lo, 0.002], [w ? l : 0, lo, 0.002], [w ? 0 : l, y, 0.002]); });
  q.box('metal#8e8f8c', a, b, y, y + 0.09, 0, 0.13, true); if (text) letters(q, text.ink, text.s, (a + b) / 2, lo - 0.12, 0.15, out + 0.004, (b - a) * 0.8, 0.005, true);
};
/** drawn lying, set upright: what runs to the right runs upwards from (x, y) */
export const upright = (p: Part, x: number, y: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); const v = (i: number): V3 => [x - q.pos[i + 1], y + q.pos[i], q.pos[i + 2]]; p.detail(0.04, () => q.tint.forEach((m, i) => p.tri(m, v(i * 9), v(i * 9 + 3), v(i * 9 + 6), q.light[i]))); };
/** thresholds and the foot of the pavement under doors */
export const steps = (q: Part, o: Array<{ x: number; w: number }>, m: Mat = '#8a8479'): void => { for (const h of o) q.box(m, h.x - h.w / 2, h.x + h.w / 2, -0.9, 0.04, -0.7, 0.1, true); };
/** thin joints of a ground floor between its openings, smooth skirting under them */
export const jointed = (q: Part, L: number, o: Array<{ x: number; w: number; hi: number }>, m: Mat, foot: Mat, top = 4.2): void => {
  const all = [...o, { x: L + 5, w: 10, hi: 9 }]; q.detail(0.03, () => { for (let y = 0.95; y < top; y += 0.55) { let x = 0; for (const h of all) { if (h.hi + 0.25 < y) continue; const e = Math.min(L, h.x - h.w / 2 - 0.12); if (e > x) q.box(m, x, e, y - 0.014, y + 0.014, 0, 0.004); x = h.x + h.w / 2 + 0.12; } } });
  let x = 0; for (const h of all) { const e = Math.min(L, h.x - h.w / 2 - 0.02); if (e > x) q.box(foot, x, e, -0.9, 0.42, 0, 0.035, true); x = h.x + h.w / 2 + 0.02; }
};
export const menu = (q: Part, x: number, y: number, lit = false, m: Mat = 'sash#3b2a20'): void => { q.box(m, x - 0.27, x + 0.27, y, y + 0.85, 0, 0.09, true); q.box(lit ? 'warm#e2cfa6' : '#c9c2b0', x - 0.21, x + 0.21, y + 0.06, y + 0.79, 0.09, 0.094); q.detail(0.02, () => { for (let k = 0; k < 7; k++) q.box('#6f675a', x - 0.15, x + 0.1 - (k % 3) * 0.05, y + 0.16 + k * 0.08, y + 0.175 + k * 0.08, 0.094, 0.097); }); };
export const downpipe = (q: Part, x: number, y0: number, y1: number, m: Mat = 'metal#8f9497'): void => { q.limb(m, [x, y0, 0.12], [x, y1, 0.12], 0.055, 0.055, 8); q.detail(0.05, () => { for (let y = y0 + 1.3; y < y1; y += 3.7) q.limb(m, [x, y, 0.12], [x, y + 0.07, 0.12], 0.068, 0.068, 8); }); };
