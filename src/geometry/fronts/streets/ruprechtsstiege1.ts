import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { saint } from './ruprechtsstiegeSaint';
import { GLASS } from './councilKit';
import { side } from './seitenstettenhof';

/** Ruprechtsstiege 1 and Morzinplatz 1, a block of flats of 1956: plain pale plaster with deep windows, Saint Rupert on the narrow wall over the stairs, concrete portal under a round window. See ruprechtsstiege1.photos.md. */
export const pieces: Pieces = {};
const WALL = '#cbcac4', LOW = '#c5c2ba', JOINT = '#99978f', CONC = '#c0bfb9', EDGE = '#8f8d86', LEAD: Mat = 'sash#56544f', WHITE: Mat = 'sash#d9dad7', SLAT: Mat = 'sash#cfc9bb', CLOTH = '#aa9f8c', DARK: Mat = 'sash#3a332d', GREEN: Mat = 'metal#7f9488', DOOR: Mat = 'sash#6f3a26', TILE: Mat = 'tile#5d534f', BLUE: Mat = 'sash#20305f', INK: Mat = 'sash#dfe1e2';
const FOOT = -6.2, TOP = 22.5, UP = 19.86, H = 1.45, HV = 2.18, R = 0.23;
const F0: Pt = [318.91, -685.3], F1: Pt = [322.63, -691.07], R0: Pt = [319.29, -693.25], M0: Pt = [328.85, -708.06], M1: Pt = [319.24, -714.73];
const SILL = [6.07, 8.88, 11.66, 14.42, 17.12], FX = [1.68, 3.5, 5.26], AX = [1.37, 3.18, 4.97, 6.78, 8.6, 10.45], A7 = 14.15, MX = [1.26, 3.01, 4.77, 6.52, 8.28, 10.03];

// ---------------------------------------------------------------- windows
/** two leaves without a crossbar, curtains behind some */
const sash = (q: Part, x: number, y: number, w: number, h: number, z: number, seed: number): void => { q.pane({ x, w, lo: y, hi: y + h }, z, WHITE, 1, 1, 0.075, GLASS); q.box(WHITE, x - 0.05, x + 0.05, y, y + h, z, z + 0.055, true); for (const s of [-1, 1]) if (chance(seed, s + 5) < 0.4) q.flat('sash#b9b6ac', s < 0 ? x - w / 2 + 0.08 : x + 0.06, s < 0 ? x - 0.06 : x + w / 2 - 0.08, y + 0.08, y + h - 0.08, z + 0.012); };
/** window deep in the plain wall: two leaves, thin dark sill, now and then a blind or its box, plants on some sills */
const window_ = (g: Part, x: number, y: number, w: number, h: number, seed: number, sill = true): void => stamp(g, `rs1 w ${w} ${h} ${seed} ${sill}`, x, y, 0, (q) => {
  sash(q, 0, 0, w, h, -R, seed * 3 + 1); const r = chance(seed, 11);
  if (sill) { q.box(LEAD, -w / 2 - 0.05, w / 2 + 0.05, -0.035, 0, -0.1, 0.055, true); q.box(EDGE, -w / 2, w / 2, 0, 0.02, -R, 0, true); }
  if (r > 0.62) q.box('sash#c9cac6', -w / 2, w / 2, h - 0.13, h, -R, -R + 0.13, true);
  if (r > 0.88 && h < 2) { q.flat('sash#bfc0bc', -w / 2 + 0.03, w / 2 - 0.03, 0.04, h - 0.13, -R + 0.075); q.detail(0.03, () => { for (let v = 0.12; v < h - 0.15; v += 0.09) q.flat('sash#a3a4a0', -w / 2 + 0.03, w / 2 - 0.03, v, v + 0.014, -R + 0.078); }); }
});
/** rail of flat pale bars with turned ends, cloth behind it */
const slats = (g: Part, x: number, y: number, w: number): void => stamp(g, `rs1 slats ${w}`, x, y, 0, (q) => {
  const z = 0.035, h = 0.98; q.flat(CLOTH, -w / 2, w / 2, 0.06, h - 0.04, 0.012); q.quad(CLOTH, [w / 2, 0.06, 0.01], [-w / 2, 0.06, 0.01], [-w / 2, h - 0.04, 0.01], [w / 2, h - 0.04, 0.01], 0.8);
  for (const v of [0.1, h - 0.1]) q.box(SLAT, -w / 2 - 0.02, w / 2 + 0.02, v, v + 0.03, z - 0.018, z, true); const n = 11; for (let k = 0; k <= n; k++) { const u = -w / 2 + (w * k) / n; q.box(SLAT, u - 0.017, u + 0.017, 0.02, h, z, z + 0.012, true); }
  q.detail(0.03, () => { for (let k = 0; k < n; k += 2) { const u = -w / 2 + (w * (k + 0.5)) / n; q.box(SLAT, u - 0.05, u + 0.05, h - 0.02, h, z, z + 0.012, true); } for (let k = 1; k < n; k += 2) { const u = -w / 2 + (w * (k + 0.5)) / n; q.box(SLAT, u - 0.05, u + 0.05, 0.02, 0.04, z, z + 0.012, true); } }); for (const s of [-1, 1]) q.box(SLAT, s * (w / 2) - 0.02, s * (w / 2) + 0.02, 0.5, 0.53, -0.05, z, true);
});
/** thin green rail with a key pattern along its middle */
const bars = (g: Part, x: number, y: number, w: number): void => stamp(g, `rs1 bars ${w}`, x, y, 0, (q) => {
  const h = 0.95, z = 0.02; for (const v of [0.04, 0.38, h - 0.03]) q.box(GREEN, -w / 2, w / 2, v, v + 0.028, z, z + 0.028, true); for (let k = 0; k <= 12; k++) { const u = -w / 2 + (w * k) / 12; q.box(GREEN, u - 0.008, u + 0.008, 0.05, k % 3 === 1 ? 0.4 : h, z + 0.006, z + 0.022, true); }
  q.detail(0.03, () => { for (let k = 0; k < 4; k++) { const u = -w / 2 + (w * (k + 0.5)) / 4; q.box(GREEN, u - 0.07, u + 0.07, 0.76, 0.78, z + 0.004, z + 0.024, true); q.box(GREEN, u - 0.07, u + 0.07, 0.52, 0.54, z + 0.004, z + 0.024, true); } }); for (const s of [-1, 1]) q.box(GREEN, s * (w / 2) - 0.015, s * (w / 2) + 0.015, 0.02, h, -0.04, z + 0.028, true);
});
const box_ = (g: Part, x: number, y: number, seed: number): void => stamp(g, `rs1 flowers ${seed}`, x, y, 0, (q) => { q.box('sash#c8c5ba', -0.48, 0.48, 0.0, 0.17, 0.02, 0.2); for (let k = 0; k < 16; k++) { const u = -0.42 + 0.84 * chance(k, seed), v = 0.18 + 0.12 * chance(k, seed + 1), c = ['#4a5c37', '#5b6d42', '#3f5034'][k % 3]; q.ball(c, [u, v, 0.1 + 0.12 * chance(k, seed + 2)], [0.09, 0.08 + 0.05 * chance(k, 9), 0.08], 5); } for (let k = 0; k < 5; k++) { const u = -0.4 + 0.2 * k; q.limb('#54663c', [u, 0.2, 0.14], [u + 0.1 * (chance(k, 4) - 0.5), 0.42 + 0.14 * chance(k, seed), 0.12], 0.014, 0.05, 4); } });

const V = 1.12, W = 1.0;
const row = (xs: number[], w: number): Win[] => xs.flatMap((x): Win[] => [...SILL.map((lo): Win => ({ x, w, lo, hi: lo + H })), { x, w, lo: UP + 0.12, hi: UP + 1.24 }]);
const upper = (g: Part, xs: number[], w: number, seed: number): void => xs.forEach((x, i) => { SILL.forEach((y, k) => window_(g, x, y, w, H, Math.floor(chance(i * 7 + k, seed) * 12))); window_(g, x, UP + 0.12, w, 1.12, 20 + Math.floor(chance(i, seed + 3) * 4), false); });

// ---------------------------------------------------------------- ledges and eaves
const under: Pt[] = [[0, UP - 0.12], [0.03, UP - 0.115], [0.05, UP - 0.06], [0.1, UP - 0.02], [0.1, UP + 0.05]], cap: Pt[] = [[0.1, UP + 0.05], [0.13, UP + 0.05], [0.13, UP + 0.075], [0, UP + 0.11]];
const shift = (o: Pt[], y: number): Pt[] => o.map(([a, b]): Pt => [a, b - UP + y]);
const ledge = (g: Part, path: Pt[], y: number): void => { g.run(path, shift(under, y), LOW); g.run(path, shift(cap, y), LEAD); };
const stop = (g: Part, x: number, y: number): void => { g.box(LOW, x - 0.006, x + 0.006, y - 0.12, y + 0.05, 0, 0.1, true); };
const roofline = (q: Part): void => { const path = [F0, F1, R0, M0, M1]; ledge(q, path, UP);
  q.run(path, [[0, 21.72], [0.04, 21.725], [0.045, 21.8], [0.02, 21.82], [0.03, 21.9], [0.1, 22.06], [0.24, 22.22], [0.46, 22.33], [0.52, 22.34], [0.52, 22.42]], WALL); q.run(path, [[0.52, 22.42], [0.6, 22.42], [0.63, 22.5], [0.62, 22.53], [0.55, 22.5]], 'metal#5d5c59');
  q.run([F1, R0, M0, M1], [[0.56, 22.5], [0, 23.5], [-0.35, 23.62]], TILE); };

// ---------------------------------------------------------------- the four walls
const front = (q: Part): void => side(q, F0, F1, [[1.09, 0.78, 0.27, -0.1, -0.49, -0.88], [0.89, 0.2, -0.41, -0.74, -1.13, -1.52]], (g, l) => { const K = 3.28;
  g.wall(LOW, 0, l, FOOT, K); g.wall(WALL, 0, l, K, TOP, [...row(FX, W), ...FX.map((x): Win => ({ x, w: W, lo: 3.42, hi: 4.75 }))], 0, R); upper(g, FX, W, 3); FX.forEach((x, i) => window_(g, x, 3.42, W, 1.33, 30 + i)); ledge(g, [[0, 0], [l, 0], [l, -0.01]], K);
  FX.forEach((x, i) => { if (i !== 1) box_(g, x, SILL[4] + 0.01, i); }); g.box(DARK, 5.1, 5.82, 1.5, 2.12, -0.02, 0.006, true); for (let k = 0; k < 7; k++) g.box('metal#69757a', 5.13 + k * 0.105, 5.17 + k * 0.105, 1.5, 2.12, 0.006, 0.02, true);
  g.quad(TILE, [0, 22.5, 0.56], [2.88, 22.5, 0.56], [2.88, 23.55, 0], [0, 24.08, 0]); g.quad(TILE, [2.88, 22.5, 0.56], [l + 0.56, 22.5, 0.56], [l, 23.5, 0], [2.88, 23.55, 0]); g.tri(TILE, [2.88, 23.55, 0.002], [l, 23.5, 0.002], [2.88, 26.2, 0.002]); });

/** wall of the saint: a loggia over it, the shield of the house under it */
const narrow = (q: Part): void => side(q, F1, R0, [[-0.88, -0.32, 0.25, 0.44], [-1.31, -0.74, -0.18, 0.38]], (g, l) => { const K = 3.28, a = 0.66, b = 3.5, lo = UP + 0.1, hi = 21.36, z = -0.62;
  g.wall(LOW, 0, l, FOOT, K); g.wall(WALL, 0, l, K, TOP, [{ x: (a + b) / 2, w: b - a, lo, hi }]); ledge(g, [[0, -0.01], [0, 0], [l, 0]], K);
  g.quad(WALL, [a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z], 0.92); g.quad(WALL, [a, lo, 0], [a, lo, z], [a, hi, z], [a, hi, 0], 0.9); g.quad('#d5d4cf', [b, lo, z], [b, lo, 0], [b, hi, 0], [b, hi, z], 1); g.quad(WALL, [a, hi, z], [b, hi, z], [b, hi, 0], [a, hi, 0], 0.75); g.quad('#8f8c85', [a, lo, 0], [b, lo, 0], [b, lo, z], [a, lo, z], 0.9);
  g.box(WHITE, a, 2.86, lo + 0.44, lo + 0.96, z, z + 0.05, true); for (let k = 0; k < 6; k++) { const u = a + 0.07 + k * 0.355; g.box('glass#39434a', u, u + 0.29, lo + 0.51, lo + 0.89, z + 0.05, z + 0.056, true); } g.limb('metal#8d9294', [a, lo + 0.34, -0.05], [b, lo + 0.34, -0.05], 0.014, 0.014, 5); for (const u of [1.6, 2.55]) g.limb('metal#8d9294', [u, lo, -0.05], [u, lo + 0.34, -0.05], 0.01, 0.01, 4);
  saint(g); shield(g, 2.02, 1.98); g.box('sash#e3e4e2', 0.61, 0.9, 2.87, 3.07, 0, 0.012, true); g.detail(0.03, () => { g.text('sash#2f3338', 'PRIVAT', 0.755, 2.99, 0.05, 0.013, 0, 6.2); g.text('sash#2f3338', 'GRUND', 0.755, 2.91, 0.05, 0.013, 0, 6.2); }); });
/** stone shield with a beehive: "Eigentumswohnungen erbaut 1956" */
const shield = (g: Part, x: number, y: number): void => { const S = '#7d6f5c', D = '#5e5344', L = '#918371', q = new Part();
  q.prism(S, [[-0.13, 0], [0.13, 0], [0.24, 0.05], [0.33, 0.2], [0.37, 0.45], [0.38, 0.72], [0.42, 0.86], [0.3, 0.92], [0.12, 0.97], [-0.12, 0.97], [-0.3, 0.92], [-0.42, 0.86], [-0.38, 0.72], [-0.37, 0.45], [-0.33, 0.2], [-0.24, 0.05]], 0, 0.05);
  q.prism(D, [[-0.2, 0.33], [0.2, 0.33], [0.2, 0.62], [0.12, 0.72], [-0.12, 0.72], [-0.2, 0.62]], 0.05, 0.055); for (let k = 0; k < 6; k++) { const w = 0.165 * Math.sqrt(1 - (k / 6.4) ** 2); q.box(L, -w, w, 0.35 + k * 0.052, 0.398 + k * 0.052, 0.055, 0.075 + 0.03 * Math.sqrt(1 - (k / 6) ** 2), true); } q.box(L, -0.21, 0.21, 0.31, 0.345, 0.05, 0.1, true); q.box(D, -0.03, 0.03, 0.35, 0.4, 0.1, 0.108, true);
  for (const s of [-1, 1]) for (const [u, v, r] of [[0.29, 0.55, 0.05], [0.31, 0.46, 0.045], [0.27, 0.4, 0.04], [0.3, 0.64, 0.04]]) q.ball(L, [s * u, v, 0.055], [r, r, 0.03], 6);
  q.detail(0.03, () => { q.text(L, 'EIGENTUMS', 0, 0.855, 0.075, 0.05, 0.012, 6.2); q.text(L, 'WOHNUNGEN', 0, 0.75, 0.075, 0.05, 0.012, 6); q.text(L, 'ERBAUT', 0, 0.2, 0.08, 0.05, 0.012, 6.2); q.text(L, '1956', 0, 0.09, 0.085, 0.05, 0.012, 6.6); }); g.add(q, x, y, 0); };

/** concrete frame of the entrance, over it the round window at the end of a funnel */
const portal = (g: Part): void => { const [a, b, y1, z, d] = [0.98, 3.22, 3.02, 0.13, -1.0], t = 0.17, y0 = -0.6;
  for (const [u, v] of [[a, a + t], [b - t, b]]) g.box(CONC, u, v, y0, y1 - 0.2, d, z, true); g.box(CONC, a, b, y1 - 0.2, y1, d, z, true); const i0 = a + t, i1 = b - t, hi = y1 - 0.2; g.flat(LOW, i0, i1, y0, hi, d); g.quad('#8b8982', [i0, hi, d], [i1, hi, d], [i1, hi, z], [i0, hi, z], 0.8);
  g.box(DOOR, 1.86, i1 - 0.02, y0, 2.46, d, d + 0.07, true); for (const [u, v] of [[1.95, 2.42], [2.52, 2.95]]) { g.box('glass#3b4247', u, v, 0.55, 2.34, d + 0.07, d + 0.075, true); g.box(DOOR, u, v, 1.32, 1.38, d + 0.07, d + 0.09, true); } g.limb('metal#a9a79f', [2.48, 0.7, d + 0.13], [2.48, 1.15, d + 0.13], 0.016, 0.016, 6);
  g.box('metal#b9bab7', i0 + 0.12, i0 + 0.55, 0.9, 1.62, d, d + 0.06, true); g.detail(0.03, () => { for (let k = 0; k < 12; k++) g.box('metal#8f918f', i0 + 0.16 + (k % 3) * 0.13, i0 + 0.27 + (k % 3) * 0.13, 0.98 + Math.floor(k / 3) * 0.15, 1.1 + Math.floor(k / 3) * 0.15, d + 0.06, d + 0.066, true); });
  // ring, its broad foot on the lintel, funnel, pane with a cross
  const [x, y, r1, r0] = [2.15, 3.99, 0.98, 0.84], n = 40; g.arc(CONC, x, y, r0, r1, 0, 0.12, 0, Math.PI * 2, n); for (const s of [-1, 1]) { const o: Pt[] = [[s * 0.98, y1], [s * 0.96, 3.3], [s * 0.9, 3.62], [s * 0.62, 3.28], [s * 0.3, 3.05], [s * 0.3, y1]]; const p = o.map(([u, v]): Pt => [x + u, v]); g.prism(CONC, s > 0 ? p : p.reverse(), 0, 0.115); }
  g.box(CONC, x - 0.32, x + 0.32, y1, 3.08, 0, 0.115, true);
  for (let k = 0; k < n; k++) { const [p, q] = [k, k + 1].map((j) => (j * Math.PI * 2) / n), at = (w: number, r: number, zz: number): [number, number, number] => [x + r * Math.cos(w), y + r * Math.sin(w), zz], li = 0.84 + 0.16 * Math.max(0, -Math.sin((p + q) / 2)); g.quad(CONC, at(q, r0, 0.12), at(p, r0, 0.12), at(p, 0.44, -0.62), at(q, 0.44, -0.62), li); g.tri('glass#353f45', [x, y, -0.62], at(p, 0.44, -0.62), at(q, 0.44, -0.62)); }
  g.arc(WHITE, x, y, 0.39, 0.45, -0.62, -0.57, 0, Math.PI * 2, 24); g.box(WHITE, x - 0.4, x + 0.4, y - 0.022, y + 0.022, -0.615, -0.58, true); g.box(WHITE, x - 0.022, x + 0.022, y - 0.4, y + 0.4, -0.615, -0.58, true); };

const stairs = (q: Part): void => side(q, R0, M0, [[0.44, 0.39, 0.16, -0.11, -0.53, -0.94, -1.27, -1.44, -1.61, -1.88, -2.45, -3.1, -3.95], [0.17, -0.24, -0.34, -0.19, -0.61, -1.03, -1.3, -1.47, -1.63, -1.8, -2.4, -3.26, -4.11]], (g, l) => { const K = 2.46, G = AX.slice(2), [d0, d1] = [13.45, 14.72], P = 16.9;
  g.wall(LOW, 0, 1.0, FOOT, K); g.wall(LOW, 3.2, l, FOOT, K, [...G.map((x): Win => ({ x, w: 0.95, lo: 1.1, hi: 1.92 })), { x: (d0 + d1) / 2, w: d1 - d0, lo: -1.14, hi: 1.86 }], 0, 0.26); g.flat(LOW, 1.0, 3.2, FOOT, -0.6, 0);
  // wall over the ledge; behind the ring stands open the funnel of the round window
  const rx = 2.15; g.wall(WALL, 0, rx - 0.99, K, 5.2); g.wall(WALL, rx + 0.99, l, K, 5.2, [...G.map((x): Win => ({ x, w: V, lo: K + 0.08, hi: K + 0.08 + HV })), { x: A7, w: V, lo: K + 0.08, hi: K + 0.08 + HV }], 0, R); g.flat(WALL, rx - 0.99, rx + 0.99, 4.98, 5.2, 0); g.flat(WALL, rx - 0.99, rx + 0.99, 2.85, 3.02, 0);
  for (const s of [-1, 1]) for (const c of [-1, 1]) { const n = 12, corner: [number, number, number] = [rx + s * 0.99, 3.99 + c * 0.99, 0]; for (let k = 0; k < n; k++) { const a = (k * Math.PI) / 2 / n, b = ((k + 1) * Math.PI) / 2 / n, A: [number, number, number] = [rx + s * 0.9 * Math.cos(a), 3.99 + c * 0.9 * Math.sin(a), 0], B: [number, number, number] = [rx + s * 0.9 * Math.cos(b), 3.99 + c * 0.9 * Math.sin(b), 0]; if (s * c > 0) g.tri(WALL, corner, B, A); else g.tri(WALL, corner, A, B); } g.tri(WALL, ...(s * c > 0 ? [[rx + s * 0.99, 3.99 + c * 0.99, 0], [rx, 3.99 + c * 0.99, 0], [rx, 3.99 + c * 0.9, 0]] : [[rx + s * 0.99, 3.99 + c * 0.99, 0], [rx, 3.99 + c * 0.9, 0], [rx, 3.99 + c * 0.99, 0]]) as [[number, number, number], [number, number, number], [number, number, number]]); g.flat(WALL, s < 0 ? rx - 0.99 : rx + 0.9, s < 0 ? rx - 0.9 : rx + 0.99, 3.95, 4.03, 0); }
  const french = SILL.map((y): Win => ({ x: A7, w: V, lo: y - 0.74, hi: y + H })); g.wall(WALL, 0, 12.3, 5.2, TOP, row(AX, W), 0, R); g.wall(WALL, 12.3, l, 5.2, TOP, [...french, { x: A7, w: V, lo: UP + 0.12, hi: UP + 1.24 }], 0, R);
  upper(g, AX, W, 5); french.forEach((o, i) => { window_(g, A7, o.lo, V, HV, 40 + (i % 3)); bars(g, A7, o.lo + 0.02, V - 0.04); }); window_(g, A7, UP + 0.12, V, 1.12, 21, false); [...G, A7].forEach((x, i) => { window_(g, x, K + 0.08, V, HV, 44 + (i % 3), false); if (x === A7) bars(g, x, K + 0.1, V - 0.04); else slats(g, x, K + 0.1, V - 0.06); });
  portal(g); ledge(g, [[0, 0], [0.98, 0]], K); ledge(g, [[3.22, 0], [l, 0], [l, -0.01]], K);
  // ground floor: grooves, one long sill, windows with paper behind the glass and bird houses on the sill
  const joint = (y: number, o: Pt[]): void => o.forEach(([a, b]) => g.box(JOINT, a, b, y, y + 0.016, 0, 0.002, true)); joint(1.93, [[3.22, d0 - 0.05], [d1 + 0.05, P]]); joint(1.42, [[3.22, G[0] - 0.5], ...G.slice(1).map((x, i): Pt => [G[i] + 0.5, x - 0.5]), [G[3] + 0.5, d0], [d1, P]]); joint(0.5, [[11.3, d0], [d1, P]]); joint(0.95, [[11.3, d0], [d1, P]]); g.box('#96938b', G[0] - 0.62, G[3] + 0.72, 0.99, 1.09, 0, 0.09, true); g.box(LEAD, G[0] - 0.62, G[3] + 0.72, 1.09, 1.105, 0, 0.1, true);
  G.forEach((x, i) => { sash(g, x, 1.1, 0.95, 0.82, -0.22, i); for (const s of [-1, 1]) g.flat('sash#c6c9ca', x + s * 0.23 - 0.17, x + s * 0.23 + 0.17, 1.17, 1.84, -0.205); if (i) for (const s of [-1, 1]) { const u = x + s * 0.19 + 0.05, h = 0.13 + 0.07 * chance(i, s + 2), c = ['#7c7350', '#5c4c3c', '#8a8a5a'][(i + s + 1) % 3]; g.box(c, u - 0.07, u + 0.07, 1.105, 1.105 + h, -0.12, 0.02, true); g.prism('#4f4a3d', [[u - 0.1, 1.105 + h], [u + 0.1, 1.105 + h], [u, 1.205 + h]], -0.13, 0.03); g.box('#26231f', u - 0.02, u + 0.02, 1.16, 1.2, 0.02, 0.022, true); } });
  // door on the terrace
  { const z = -0.26, P2: Mat = 'sash#c3c5c0'; g.box(P2, d0, d1, -1.14, 1.86, z - 0.04, z, true); g.box('glass#3a444a', d0 + 0.1, d1 - 0.1, 1.42, 1.76, z, z + 0.006, true); for (const [u, v] of [[d0 + 0.1, d0 + 0.6], [d0 + 0.68, d1 - 0.1]]) g.box('glass#3a444a', u, v, -0.3, 1.27, z, z + 0.006, true); g.box(LOW, d0 - 0.1, d1 + 0.1, 1.86, 1.96, 0, 0.05, true); }
  // number, lamp over it, small floodlight, slot window beside the portal
  g.box(BLUE, 3.76, 4.06, 2.66, 2.99, 0.01, 0.03, true); g.text(INK, '1', 3.91, 2.77, 0.16, 0.031, 0, 6.4); g.detail(0.03, () => g.text(INK, 'Ruprechtsstiege', 3.91, 2.69, 0.03, 0.031, 0, 5.8)); g.box('metal#2c2d30', 3.72, 4.1, 3.0, 3.06, 0, 0.16, true); g.ball('glow#e6e3d8', [3.91, 3.13, 0.1], [0.07, 0.08, 0.07], 7); g.box('metal#26282a', 0.3, 0.46, 2.74, 2.9, 0.02, 0.18, true); g.box(DARK, 0.42, 0.62, 0.7, 1.84, -0.02, 0.004, true);
  banded(g, P, l, K, -5); });
/** corner strip of the ground floor cut into blocks by grooves */
const banded = (g: Part, a: number, b: number, hi: number, lo: number): void => { g.box(LOW, a, b, FOOT, hi - 0.12, 0, 0.03, true); g.box(JOINT, a, a + 0.012, lo, hi - 0.12, 0.03, 0.032, true); for (let y = hi - 0.62; y > lo; y -= 0.5) g.box(JOINT, a, b, y, y + 0.018, 0.03, 0.032, true); };

/** towards the Danube Canal: six axes, high windows in the pale base, shops */
const square = (q: Part): void => side(q, M0, M1, [[-3.95, -3.92, -4.13, -4.34, -4.54, -4.68, -4.65, -4.62, -4.67], [-4.83, -4.7, -4.77, -4.98, -5, -4.97, -4.94, -4.91, -4.88]], (g, l) => { const K = 2.46, U: Pt[] = [[1.3, 3.5], [4.66, 6.86], [8.02, 10.22]], S: Pt[] = [[1.18, 3.3], [4.66, 6.9], [7.98, 10.3]], hi = -1.86, B = '#3b2a22';
  g.wall(LOW, 0, l, FOOT, K, [...U.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: -0.1, hi: 1.86 })), ...S.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: -5, hi }))], 0, 0.3); g.wall(WALL, 0, l, K, TOP, [...row(MX, W), ...MX.map((x): Win => ({ x, w: W, lo: K + 0.08, hi: K + 0.08 + HV }))], 0, R);
  upper(g, MX, W, 8); MX.forEach((x, i) => { window_(g, x, K + 0.08, W, HV, 47 + (i % 3), false); g.limb('metal#8b8f8f', [x - W / 2, K + 0.98, -0.04], [x + W / 2, K + 0.98, -0.04], 0.013, 0.013, 5); g.limb('metal#8b8f8f', [x - W / 2, K + 0.55, -0.04], [x + W / 2, K + 0.55, -0.04], 0.009, 0.009, 4); }); ledge(g, [[0, -0.01], [0, 0], [l, 0]], K); banded(g, 0, 0.95, K, -5);
  for (const [a, b] of U) { const z = -0.26; g.box(WHITE, a, b, -0.1, 1.86, z - 0.05, z, true); for (let k = 0; k < 2; k++) { const u = a + 0.07 + (k * (b - a - 0.06)) / 2; g.box('glass#363d42', u, u + (b - a) / 2 - 0.1, 1.4, 1.8, z, z + 0.006, true); } g.box('sash#a89d86', a + 0.07, b - 0.07, -0.03, 1.3, z, z + 0.006, true); g.box(LEAD, a - 0.05, b + 0.05, -0.14, -0.1, -0.1, 0.06, true); }
  S.forEach(([a, b], i) => { const z = -0.26, n = i === 1 ? 2 : 1; for (let k = 0; k < n; k++) { const u = a + ((b - a) * k) / n, v = a + ((b - a) * (k + 1)) / n; g.shop('generic', u + 0.06, v - 0.06, -4.5, hi - 0.4, z - 0.02, { frame: '#cfcfca', seed: 0.27 + i * 0.21 + k * 0.4, unit: [u, v], door: k === 1 }); } g.box('sash#cfcfca', a, b, hi - 0.42, hi - 0.36, z, z + 0.06, true); g.box('glass#3c464b', a + 0.05, b - 0.05, hi - 0.36, hi - 0.05, z, z + 0.006, true); for (const u of [a, b - 0.06]) g.box('sash#cfcfca', u, u + 0.06, -5, hi, z, z + 0.06, true); g.box('sash#cfcfca', a, b, -5, -4.5, z - 0.03, z + 0.03, true); });
  for (const [a, b] of [[3.62, 4.42], [7.08, 7.8]] as Pt[]) g.box(B, a, b, -5.4, hi + 0.02, 0, 0.045, true); g.text('sash#cdb9a4', 'MOYA', 4.02, -3.1, 0.13, 0.046, 0.008, 6.4);
  g.box(BLUE, 0.16, 0.92, -1.34, -1.08, 0.032, 0.05, true); g.detail(0.03, () => g.text(INK, '1.MORZINPLATZ', 0.54, -1.25, 0.075, 0.051, 0, 5.8)); });

pieces.ruprechtsstiege1 = (p) => { const q = new Part(); front(q); narrow(q); stairs(q); square(q); roofline(q); const l = Math.hypot(F1[0] - F0[0], F1[1] - F0[1]), ux = (F1[0] - F0[0]) / l, uz = (F1[1] - F0[1]) / l; p.add(q, -(F0[0] * ux + F0[1] * uz), 0, F0[0] * uz - F0[1] * ux, Math.atan2(uz, ux)); };

export const fronts: FrontPlan[] = [
  { house: 'context-2762', photos: ['commons:Ruprechtsstiege.jpg', 'commons:Sgraffito St. Ruprecht, Morzinplatz 1.jpg', 'commons:2016 04 16 Wien 242 (28106667935).jpg', 'commons:Ruprechtsstiege Wien 1.JPG', 'commons:Wien 01 Ruprechtsstiege a.jpg', 'commons:Ruprechtskirche, Wien (01).jpg', 'commons:Wien 002.JPG'],
    shop: -1, open: true, wall: WALL, trim: LOW, sashes: 'sash#d9dad7', rows: [NONE], top: 22.7, bare: [4, 5, 6, 7], lines: [{ edges: [4], at: [0.5] }, { edges: [5], at: [0.5] }, { edges: [6], at: [0.5] }, { edges: [7], at: [0.5] }], members: [place(0, 6.87, []).put('ruprechtsstiege1')] },
];
