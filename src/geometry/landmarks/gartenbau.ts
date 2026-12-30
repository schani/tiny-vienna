import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Mat, type V3 } from '../heroes/iconicKit';
import { cone, shrub } from '../heroes/palaceKit';
import { along } from '../heroes/palaceKit';
import { attic, backFront, BASE, belt, C, foot, grid, pergola, ringFront, shops, shutBy, sign, SLAB } from './gartenbau/fronts';
import { clearStamps } from './palais-ephrussi/kit';
import { done, fields, hull, railing } from './sonder/kit';

/**
 * Gartenbau high-rise with the cinema, Parkring 12. Plan and heights: city survey, building model, laser surface model and orthophoto of 2025 (data.wien.gv.at).
 * Fronts from photographs on Wikimedia Commons (authors in reference/landmarks/gartenbau/meta.json): the cinema corner after "Gartenbau Kino" and
 * "Viennale 2026 Gartenbaukino", the side towards Theodor-Herzl-Platz after "Wien 01 Theodor-Herzl-Platz a", the balconies after "Gartenbauhochhaus 1350".
 * Guessed: the low end in Liebenberggasse, the recessed floor under the slab, the back over the lower house, the shops.
 */
// slab: corners at the Ring and at the back
const [S, E, N, W]: Pt2[] = [[603.01, 83.77], [614.02, 67.6], [567.06, 35.69], [556.12, 51.89]];
const RING1: Pt2[] = [[602.82, 82.17], [612.21, 68.27], [567.42, 37.84], [558.03, 51.73]]; const RING2: Pt2[] = [[602.33, 79.29], [609.31, 68.96], [567.94, 40.85], [560.96, 51.17]]; const CORE: Pt2[] = [[601.76, 74.05], [604.22, 70.41], [568.37, 46.04], [565.91, 49.69]];
// base: overhanging edge of the first floor
const [A, B, D, D2]: Pt2[] = [[597.97, 95.8], [628.05, 51.7], [602.63, 34.19], [601.97, 35.15]]; const H: Pt2 = [548.98, 58.35]; const [LOW1, LOW2]: Pt2[] = [[581.4, 21.04], [576.24, 17.48]];
const COURT: Pt2[] = [[575.1, 26.95], [601.57, 45.23], [595.21, 54.81], [568.53, 36.68]];

const down = (p: Part, m: Mat, ring: Pt2[], y: number): void => { const o = ring.map(([x, z]): V3 => [x, y, z]); for (let i = 1; i + 1 < o.length; i++) { p.tri(m, o[0], o[i], o[i + 1]); p.tri(m, o[0], o[i + 1], o[i]); } };

/** corner entrance of the cinema: two walls set back, light boxes for the programme, the poster pillar */
function cinema(p: Part): void {
  const [a, b, c]: Pt2[] = [[622.84, 56.13], [619.14, 53.67], [622.14, 49.17]]; const k: Pt2 = [625.5, 51.6];
  p.on(a, b, (q, l) => { q.wall('#26242a', 0, l, 0, BASE.soffit, [], 0, 0); q.box('#1f7d86', 0.7, l - 0.5, 0.3, 1.15, 0, 0.1); q.box('lamp#e9ece8', 0.7, l - 0.5, 1.15, 2.75, 0, 0.09); q.box('#1f7d86', 0.95, 1.5, 1.3, 2.6, 0.09, 0.1); q.box('#1f7d86', l - 1.3, l - 0.75, 1.3, 2.6, 0.09, 0.1); q.box('#a3262c', 1.7, l - 1.5, 1.4, 2.5, 0.09, 0.1); q.box(C.steel, 0.62, 0.7, 0.2, 2.8, 0, 0.12); q.box(C.steel, l - 0.5, l - 0.42, 0.2, 2.8, 0, 0.12); });
  p.on(b, c, (q, l) => {
    q.wall('#26242a', 0, l, 2.75, BASE.soffit, [], 0, 0); const xs = fields(0, l, 4); for (let i = 0; i < 4; i++) { q.pane({ x: (xs[i] + xs[i + 1]) / 2, w: xs[i + 1] - xs[i] - 0.05, lo: 0.24, hi: 2.75 }, -0.05, C.steel, 1, 0, 0.09, '#4b5a5e'); q.box('metal#d2d4d2', xs[i + (i % 2 ? 0 : 1)] - (i % 2 ? -0.12 : 0.16), xs[i + (i % 2 ? 0 : 1)] - (i % 2 ? -0.16 : 0.12), 0.85, 1.8, 0, 0.07, true); } for (const x of xs) q.box(C.steel, x - 0.05, x + 0.05, 0, 2.8, -0.08, 0.05, true);
    q.text('glow#4a62d8', 'KINO EINGANG', l / 2, 2.95, 0.24, 0.02, 0.05);
  });
  // programme boards on both street sides
  const board = (q: Part, x0: number, x1: number): void => { q.box('#1d1c1f', x0 - 0.08, x1 + 0.08, 2.86, 3.84, -0.3, -0.02, true); q.box('lamp#eceae0', x0, x1, 2.93, 3.77, -0.02, 0.02); for (const y of [3.2, 3.46]) q.box('#b9b7ae', x0, x1, y, y + 0.015, 0.02, 0.03); q.text('#2f3f9e', 'GARTENBAUKINO', (x0 + x1) / 2, 3.52, 0.17, 0.02, 0.01); q.text('#a3262c', 'VIENNALE', (x0 + x1) / 2, 3.25, 0.18, 0.02, 0.01); q.text('#2f3f9e', 'INTERNATIONAL FILMFESTIVAL', (x0 + x1) / 2, 3.0, 0.14, 0.02, 0.01); };
  p.on(a, k, (q, l) => { board(q, 0.35, l - 0.98); q.box(C.steel, -0.12, 0.2, 0, BASE.soffit, -0.3, 0.02, true); }); p.on(k, c, (q, l) => { board(q, 0.98, l - 0.3); q.box(C.steel, l - 0.18, l + 0.1, 0, BASE.soffit, -0.3, 0.02, true); });
  // pillar: posters on its four sides
  const u: Pt2 = [0.563, -0.826]; const w: Pt2 = [0.826, 0.563]; const at = (s: number, t: number): Pt2 => [k[0] + u[0] * s + w[0] * t, k[1] + u[1] * s + w[1] * t]; const r = (h: number): Pt2[] => [at(-h, h), at(h, h), at(h, -h), at(-h, -h)];
  p.volume(r(0.46), 0, 0.62, '#4a4744', 'metal#8c8e8d'); p.volume(r(0.55), 3.35, 3.55, '#1d1c1f', '#1d1c1f'); p.volume(r(0.3), 3.55, BASE.soffit, '#1d1c1f', '#1d1c1f');
  hull(p, r(0.46), (q, l) => { q.box('lamp#efe9df', 0, l, 0.62, 3.35, -0.02, 0); q.box('#1f7d86', 0.08, l - 0.08, 0.72, 1.15, 0, 0.01); q.text('#f1efe8', 'KINO', l / 2, 0.84, 0.2, 0.01, 0.004); q.box('#a3262c', 0.1, l - 0.1, 1.35, 2.75, 0, 0.008); q.text('#f1efe8', 'FILM', l / 2, 2.0, 0.22, 0.008, 0.004); q.text('#23222a', 'PROGRAMM', l / 2, 2.98, 0.12, 0, 0.006); });
}

/** entrance of the hotel in its shallow recess, with box trees, the steel sign and the letters */
function hotel(p: Part): void {
  const [a, b, c, d]: Pt2[] = [[577.84, 80.22], [578.53, 79.66], [582.64, 82.48], [581.95, 83.36]]; p.on(a, b, (q, l) => q.wall('metal#8c8e8d', 0, l, 0, BASE.soffit, [], 0, 0)); p.on(c, d, (q, l) => q.wall('metal#8c8e8d', 0, l, 0, BASE.soffit, [], 0, 0));
  p.on(b, c, (q, l) => { shops(q, l, 1.66, [1, 2]); q.box('#8a857d', 0, l, 0, 0.2, 0, 0.9, true); });
  p.on(a, d, (q, l) => { q.box(C.steel, -0.1, l + 0.1, 3.02, 3.2, -0.1, 0.62, true); q.box('metal#b9b7af', l * 0.42, l + 0.12, 3.85, 5.0, 0.3, 0.72, true); q.text('metal#5f6b80', 'HOTEL', l * 0.71 + 0.05, 4.0, 0.5, 0.72, 0.08, 7); q.text('metal#c5c7c6', 'HOTEL AM PARKRING', -0.85, 4.02, 0.42, 0.46, 0.08); for (const x of [-0.5, 0.35, l - 0.35, l + 0.5]) { const m = q; m.lathe('#e6e5e0', [[0, 0.2], [0.22, 0.2], [0.33, 0.8], [0.29, 0.82], [0.27, 0.75], [0, 0.75]], x, 1.15, 12); if (x === 0.35 || x === l + 0.5) cone(m, '#3d5a34', [x, 0.75, 1.15], 0.33, 1.55); else shrub(m, '#446339', [x, 1.08, 1.15], [0.36, 0.33, 0.36]); } });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  // slab
  const cols = Array.from({ length: 20 }, (_, i) => 2.55 + (i * (56.72 - 5.1)) / 19);
  p.on(E, N, (q, l) => { grid(q, l, cols, 1.66); pergola(q, l, cols, 1.6); }); p.on(W, S, (q, l) => { grid(q, l, cols, 1.66); pergola(q, l, cols, 1.6); });
  p.on(S, E, (q, l) => { ringFront(q, l); pergola(q, l, fields(1.2, l - 1.2, 7), 1.0); }); p.on(N, W, (q, l) => { backFront(q, l); pergola(q, l, fields(1.2, l - 1.2, 7), 1.2); });
  down(p, '#bdb7aa', [S, E, N, W], SLAB.soffit);
  // recessed floor
  const back = (a: Pt2, b: Pt2, s: number, d: number): Pt2 => along(a, b, s, -d); const L = 56.72; const F: Pt2[] = [back(W, S, L - 1.6, 1.3), back(E, N, 1.6, 1.3), back(E, N, L - 1.2, 1.3), back(W, S, 1.2, 1.3)];
  hull(p, F, (q, l) => foot(q, l, 2.72));
  // terraces and the two set-back floors with the hut of the lifts
  p.volume([S, E, N, W], SLAB.top - 0.2, SLAB.top + 0.06, 'slab#aaa69c', null); hull(p, RING1, (q, l) => attic(q, l, SLAB.top, 41.72, 2.72)); hull(p, RING1, (q, l) => { q.box(C.stoneDark, -0.06, l + 0.06, 41.72, 42.15, -0.25, 0.08, true); });
  p.volume(RING1, 41.3, 41.5, 'slab#b5b1a6', null); hull(p, RING2, (q, l) => { attic(q, l, 41.5, 44.4, 2.72, 1.5); q.box(C.stoneDark, -0.08, l + 0.08, 44.4, 44.75, -0.3, 0.16, true); }); p.volume(RING2, 44.3, 44.62, 'slab#c9c6bb', null);
  railing(p, C.rail, [...RING2, RING2[0]], 44.75, 0.75, 0.6, 0.03);
  p.volume(CORE, 44.5, 46.5, 'slab#bdbab0', 'seam#a7a9a4'); hull(p, CORE, (q, l) => { q.box('#8f918d', -0.05, l + 0.05, 46.5, 46.62, -0.1, 0.08, true); for (let x = 2; x < l - 3; x += 7.1) for (let i = 0; i < 9; i++) q.box('#7d807d', x, x + 2.6, 45.0 + i * 0.14, 45.06 + i * 0.14, 0, 0.05); });
  p.on(CORE[3], CORE[0], (q) => {
    // coolers in their curved screens, lift hut, stack
    for (const [x, w] of [[14.6, 7.4], [30.4, 8.6]]) { const n = 20; const o = Array.from({ length: n }, (_, i): Pt2 => { const t = (i * 2 * Math.PI) / n; const s = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.55; const e = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.55; return [x + (s * w) / 2, -2.1 + e * 1.5]; }); o.forEach(([u, v], i) => { const [g, h] = o[(i + 1) % n]; q.quad('seam#8fa0a3', [u, 46.5, v], [g, 46.5, h], [g, 47.95, h], [u, 47.95, v]); q.quad('seam#8fa0a3', [g, 46.5, h], [u, 46.5, v], [u, 47.95, v], [g, 47.95, h]); }); q.box('#5f6769', x - w / 2 + 0.7, x + w / 2 - 0.7, 46.5, 47.7, -3.0, -1.2, true); for (let k = 0; k < 4; k++) q.lathe('#33393b', [[0.55, 47.72], [0, 47.72]], x - w / 2 + 1.5 + k * ((w - 3) / 3), -2.1, 12); }
    q.box('#c9c6bc', 21.4, 24.6, 46.5, 48.6, -3.4, -0.9, true); q.box('#8f918d', 21.3, 24.7, 48.6, 48.72, -3.5, -0.8, true); q.box('sky#7f97a0', 21.0, 23.4, 46.55, 47.4, -0.8, 0.7, true);
    q.box('#b7b3a8', 8.6, 9.6, 46.5, 49.4, -2.4, -1.4, true); q.box('#8f918d', 8.5, 9.7, 49.4, 49.52, -2.5, -1.3, true); for (const x of [3.2, 27, 38.5]) q.lathe('metal#9a9d9b', [[0.28, 46.5], [0.28, 47.2], [0.42, 47.25], [0.42, 47.5], [0, 47.6]], x, -2.0, 10); q.limb('#8b8e8d', [40.5, 46.5, -2.2], [40.5, 51.0, -2.2], 0.05, 0.025, 6);
  });
  // lift shaft on the back
  p.volume([[561.87, 43.38], [561.16, 42.89], [560.58, 43.75], [561.29, 44.23]], 28.9, 46.7, '#bdb7aa', C.stone); p.volume([[561.29, 44.23], [561.87, 43.38], [567.56, 47.25], [566.98, 48.11]], 38.5, 46.7, '#bdb7aa', C.stone);

  // base: roofs, the lower court
  const G: Pt2 = [605.17, 85.24]; p.volume([H, [548.92, 57.46], [554.81, 48.73], [557.17, 50.33], W, S, G, A], 7.1, SLAB.roof, '#948f80', null); p.volume([S, G, B, D, D2, [606.27, 38.15], [595.21, 54.81], E], 7.1, SLAB.roof, '#8f8d7d', null);
  p.volume([D2, LOW1, LOW2, [563.89, 35.75], [566.04, 37.21], N, [568.53, 36.68], [575.1, 26.95], [601.57, 45.23], [606.27, 38.15]], 7.1, 7.6, 'slab#b9ad98', null); p.volume(COURT, 6.4, 6.8, 'slab#7b7a75', null);
  p.on(COURT[0], COURT[1], (q, l) => q.wall('#9d978c', 0, l, 6.5, 7.6, [], 0, 0)); p.on(COURT[3], COURT[0], (q, l) => q.wall('#9d978c', 0, l, 6.5, 7.6, [], 0, 0)); p.on(COURT[1], COURT[2], (q, l) => q.wall('#9d978c', 0, l, 6.5, 7.6, [], 0, 0)); p.on([606.27, 38.15], [601.57, 45.23], (q, l) => q.wall('#9d978c', 0, l, 7.3, 7.6, [], 0, 0));
  p.on(A, B, (q, l) => { belt(q, l, 5.3, shutBy(4)); q.box(C.graniteFlat, 0, l, 7.2, BASE.top, -0.35, -0.3, true); sign(q, 'GARTENBAU', l - 5.4, 8.1, 0.95, -0.15, C.blue, 4.5, 6); });
  p.on(B, D, (q, l) => { belt(q, l, 5.1, shutBy(9)); q.box(C.graniteFlat, 0, l, 7.2, BASE.top, -0.35, -0.3, true); sign(q, 'KINO GARTENBAU', 2.7, 8.15, 0.95, -0.15, C.blue, 5.3, 6); }); p.on(D, D2, (q, l) => q.wall(C.granite, 0, l, BASE.soffit, BASE.top, [], 0, 0));
  const RT: Pt2 = H; p.on(RT, A, (q, l) => {
    belt(q, l, 5.3, shutBy(1)); q.box(C.graniteFlat, 0, l, 7.2, BASE.top, -0.35, -0.3, true); sign(q, 'HOTEL AM PARKRING', 36.0, 8.3, 0.95, -0.15, C.gold, 5.9);
    // three flags on the parapet
    const cloth = (x: number, bands: Mat[], way: 0 | 1): void => { q.limb('metal#d8dad8', [x, 7.2, 0.2], [x, 11.9, 0.2], 0.045, 0.03, 7); q.ball('metal#d8dad8', [x, 11.95, 0.2], 0.07, 7); bands.forEach((m, i) => { const [y0, y1] = way ? [8.6, 11.7] : [8.6, 11.7]; const w = 0.95 / bands.length; for (let k = 0; k < 6; k++) { const f = (t: number): number => 0.2 + Math.sin(t * 6 + x) * 0.05; const [t0, t1] = [i * w + (w * k) / 6, i * w + (w * (k + 1)) / 6]; const e: V3[] = [[x + 0.05 + t0, y0 + t0 * 0.18, f(t0)], [x + 0.05 + t1, y0 + t1 * 0.18, f(t1)], [x + 0.05 + t1, y1 - t1 * 0.1, f(t1)], [x + 0.05 + t0, y1 - t0 * 0.1, f(t0)]]; q.quad(m, e[0], e[1], e[2], e[3]); q.quad(m, e[1], e[0], e[3], e[2]); } }); };
    cloth(23.9, ['#27408f'], 0); cloth(25.5, ['#b5262d', '#e9e7e0', '#b5262d'], 1); cloth(27.1, ['#b5262d', '#e9e7e0'], 1);
  });
  down(p, '#b8b5ae', [H, A, B, D], BASE.soffit);
  // low end in Liebenberggasse without the overhang
  p.on(D2, LOW1, (q, l) => { q.wall(C.granite, 0, l, 0, BASE.top, [], 0, 0); q.box('#8e8a86', 0, l, -0.4, 0.5, 0, 0.04); q.box(C.steel, -0.02, l, BASE.top, BASE.top + 0.06, -0.4, 0.04, true); for (let i = 0; i < 4; i++) { const x = 3.4 + (i * (l - 6.8)) / 3; q.box(C.steel, x - 0.95, x + 0.95, 0.2, 2.55, 0, 0.05); for (const s of [-1, 1]) { q.box('#3d4346', x + s * 0.45 - 0.42, x + s * 0.45 + 0.42, 0.25, 2.48, 0.05, 0.07); q.box('metal#d2d4d2', x + s * 0.08 - 0.015, x + s * 0.08 + 0.015, 0.95, 1.4, 0.07, 0.13); } } for (let i = 0; i < 5; i++) { const x = 2.4 + (i * (l - 4.8)) / 4; q.box(C.steel, x - 1.5, x + 1.5, 5.3, 6.6, 0, 0.05); q.pane({ x, w: 2.84, lo: 5.38, hi: 6.52 }, 0.06, C.steel, 3, 0, 0.05, '#53666a'); } });
  p.on(LOW1, LOW2, (q, l) => { q.wall(C.granite, 0, l, 0, BASE.top, [], 0, 0); q.box(C.steel, 0, l, BASE.top, BASE.top + 0.06, -0.4, 0.04, true); q.box('#4f5557', 0.8, l - 0.8, 0.2, 3.1, 0, 0.05); for (let i = 0; i < 16; i++) q.box('#6a7072', 0.8, l - 0.8, 0.3 + i * 0.175, 0.33 + i * 0.175, 0.05, 0.07); });
  p.on(LOW2, [575.5, 18.57], (q, l) => q.wall(C.granite, 0, l, 0, BASE.top, [], 0, 0));
  // street floor
  p.on([598.2, 92.28], [622.84, 56.13], (q, l) => { shops(q, l, 2.65, [3, 8, 13], { 5: '#b9b4a8', 10: '#7d8f98' }); }); p.on([595.17, 93.27], [598.2, 92.28], (q, l) => { shops(q, l, 3.2, [0]); });
  p.lathe(C.steel, [[0.23, 0], [0.23, BASE.soffit]], 596.52, 93.65, 16);
  p.on([622.14, 49.17], [606.27, 38.15], (q, l) => shops(q, l, 2.75, [2], { 0: '#5c6fa8', 4: '#a8504c' })); p.on([606.27, 38.15], [601.95, 35.18], (q, l) => shops(q, l, 2.6));
  p.on([548.92, 57.46], [577.84, 80.22], (q, l) => shops(q, l, 2.65, [4, 9])); p.on([581.95, 83.36], [595.17, 93.27], (q, l) => { shops(q, l, 2.75, [3]); });
  cinema(p); hotel(p);
  p.on([548.92, 57.46], H, (q, l) => q.wall(C.granite, 0, l, BASE.soffit, BASE.top, [], 0, 0)); p.on(H, [548.92, 57.46], (q, l) => q.wall(C.granite, 0, l, BASE.soffit, BASE.top, [], 0, 0));

  // on the base: a row of roof lights, planting, domes over the foyer, coolers on the gravel, ducts in the court
  p.on(W, S, (q, l) => {
    for (let i = 0; i < 18; i++) { const x = 1.4 + (i * (l - 4.2)) / 17; q.box('#c4c0b5', x - 0.78, x + 0.78, 7.38, 7.75, 2.0, 3.6, true); q.box('#8e8c84', x - 0.66, x + 0.66, 7.75, 7.77, 2.12, 3.48, true); q.box(i % 3 === 1 ? 'sky#8fa3aa' : 'glass#59676c', x - 0.6, x + 0.6, 7.77, 7.8, 2.2, 3.4, true); }
    q.box('#8b9068', 0.5, 14.3, 7.38, 7.46, 4.1, 8.0, true); q.box('#8b7a62', 14.9, l + 1.2, 7.38, 7.46, 4.1, 9.6, true); for (const x of [14.6, l + 1.4]) q.box('#a6a297', x - 0.2, x + 0.2, 7.38, 7.52, 0.6, 9, true);
  });
  p.on(E, N, (q) => {
    // terrace of the foyer roof, seen from the slab: s runs away from the Ring, z out over Liebenberggasse
    q.box('slab#b7b4a9', 3.2, 12.4, 7.38, 7.44, 4.2, 14.8, true); q.box('#7f8a5c', -2.0, 3.0, 7.38, 7.47, 1.0, 15.5, true); q.box('#8b7a62', 12.6, 16.5, 7.38, 7.46, 9.5, 16.5, true);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) q.lathe((i + k) % 5 ? '#e4e5e0' : '#4a5356', [[0.62, 7.44], [0.6, 7.62], [0.45, 7.82], [0.2, 7.93], [0, 7.95]], 4.4 + i * 2.2 + (k % 2) * 0.8, 5.6 + k * 2.4, 14);
  });
  p.on(D2, LOW1, (q, l) => {
    for (const [a, b, n] of [[2.2, 6.6, 5], [8.6, 16.4, 6], [17.2, 25.0, 6]]) if (b < l + 2) { q.box('#e2e2dc', a, b, 7.75, 9.0, -8.9, -6.6, true); q.box('#a8aaa6', a + 0.1, b - 0.1, 7.6, 7.75, -8.8, -6.7, true); for (let i = 0; i < n; i++) for (const z of [-8.3, -7.2]) { const x = a + ((i + 0.5) * (b - a)) / n; q.lathe('#2f3436', [[0.42, 9.01], [0, 9.01]], x, z, 12); q.lathe('#c9cac5', [[0.5, 9.0], [0.5, 9.1], [0.43, 9.1], [0.43, 9.0]], x, z, 12); } }
  });
  p.on(COURT[3], COURT[2], (q, l) => { q.box('#8b999e', 9.6, l - 9, 6.8, 7.7, -4.2, -2.9, true); q.box('#8b999e', 9.6, l - 4, 6.8, 7.7, -9.4, -8.3, true); q.box('#8b999e', 9.6, 10.9, 6.8, 7.7, -9.4, -2.9, true); q.box('#7a878b', l - 5.2, l - 4, 6.8, 7.9, -9.4, -4, true); for (let x = 11; x < l - 9; x += 1.6) q.box('#728086', x, x + 0.05, 6.8, 7.74, -4.24, -2.86, true); q.box('#a9b2b3', 14, l - 12, 6.8, 7.4, -7.6, -5.0, true); });
  return done('gartenbau', p, data, 'context-2506');
};
