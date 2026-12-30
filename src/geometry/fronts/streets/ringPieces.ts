import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { bow, hem, high, rails } from './kaerntnerPieces';
import type { Hole } from './herrengassePieces';

/** What the houses and palaces of the Ring have in common: porticoes, arcades, entablatures, dressed windows. All in metres from the left end of a side. */

export const IRON: Mat = 'iron#26282b', DARK: Mat = 'sash#35332f', WHITE: Mat = 'sash#dddbd3', OAK: Mat = 'sash#4a3426', UMBRA: Mat = 'sash#3a2620';

/** ledge along the whole side made of steps: [height, projection] from below */
export const steps = (q: Part, m: Mat, x0: number, x1: number, y: number, list: ReadonlyArray<readonly [number, number]>): number => { let v = y; for (const [h, d] of list) { q.box(m, x0, x1, v, v + h, 0, d, true); v += h; } return v; };
/** row of small blocks under a ledge */
export const blocks = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, step: number, w = step * 0.5): void => q.detail(0.1, () => { const n = Math.max(1, Math.round((x1 - x0) / step)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) q.box(m, x0 + (k + 0.5) * u - w / 2, x0 + (k + 0.5) * u + w / 2, y0, y1, 0, d); });
/** corbels in scroll form under a ledge */
export const corbels = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, step: number, w = 0.2): void => { const n = Math.max(1, Math.round((x1 - x0) / step)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) stamp(q, `ring corbel${m}${(y1 - y0).toFixed(2)}${d}${w}`, x0 + (k + 0.5) * u, y0, 0, (p) => bracket(p, m, 0, 0, y1 - y0, 0, d, w)); };

/** Ionic or plain capital on a pilaster: volutes at both sides */
export function pil(q: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, o: { ionic?: boolean; flutes?: boolean; base?: boolean; bands?: number; leafy?: boolean } = {}): void {
  stamp(q, `ring pil${m}${w}${(y1 - y0).toFixed(2)}${d}${o.ionic}${o.flutes}${o.base}${o.bands}${o.leafy}`, x, y0, 0, (p) => {
    const h = y1 - y0, c = o.leafy ? w * 1.1 : o.ionic ? w * 0.5 : 0.18;
    if (o.bands) for (let v = 0; v < h - c - 0.05; v += o.bands) p.box(m, -w / 2, w / 2, v, Math.min(h - c, v + o.bands - 0.06), 0, d, true); if (o.bands) p.box(m, -w / 2 + 0.03, w / 2 - 0.03, 0, h - c, 0, d - 0.05); else p.box(m, -w / 2, w / 2, 0, h - c, 0, d);
    if (o.base !== false) { p.box(m, -w / 2 - 0.07, w / 2 + 0.07, 0, 0.16, 0, d + 0.07, true); p.box(m, -w / 2 - 0.035, w / 2 + 0.035, 0.16, 0.28, 0, d + 0.035, true); }
    if (o.flutes) p.detail(0.08, () => { const n = Math.max(3, Math.round(w / 0.1)); for (let i = 0; i < n; i++) p.box(m, -w / 2 + ((i + 0.18) * w) / n, -w / 2 + ((i + 0.82) * w) / n, 0.34, h - c - 0.1, d, d + 0.025); });
    if (o.ionic) { p.box(m, -w / 2 - 0.02, w / 2 + 0.02, h - c, h - 0.1, 0, d + 0.03); for (const s of [-1, 1]) { p.arc(m, s * w * 0.48, h - c * 0.62, 0.02, w * 0.2, 0, d + 0.09, 0, Math.PI * 2, 10); } p.detail(0.1, () => p.ball(m, [0, h - c * 0.45, d + 0.04], [w * 0.2, 0.06, 0.05], 5)); }
    if (o.leafy) { p.box(m, -w / 2, w / 2, h - c, h - 0.1, 0, d); p.detail(0.1, () => { for (const [r, k, u] of [[0, 3, 0.42], [1, 2, 0.8]] as const) for (let i = 0; i < k; i++) { const v = (i - (k - 1) / 2) * (w / k) * 1.02; p.limb(m, [v, h - c + 0.03 + r * c * 0.3, d], [v, h - c + c * u, d + 0.09 + r * 0.03], w / k / 2.3, w / k / 4, 5); } }); for (const s of [-1, 1]) p.arc(m, s * w * 0.46, h - 0.1 - c * 0.17, 0.01, c * 0.16, d * 0.3, d + 0.11, 0, Math.PI * 2, 8); }
    p.box(m, -w / 2 - 0.08, w / 2 + 0.08, h - 0.1, h, 0, d + 0.08, true); if (!o.ionic && !o.leafy) p.box(m, -w / 2 - 0.04, w / 2 + 0.04, h - 0.26, h - 0.19, 0, d + 0.04, true);
  });
}
/** column in the round with base, Tuscan, Ionic or Corinthian */
export function col(q: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, o: { ionic?: boolean; leafy?: boolean; flutes?: boolean; drum?: number; block?: number } = {}): void {
  stamp(q, `ring col${m}${r}${(y1 - y0).toFixed(2)}${o.ionic}${o.leafy}${o.flutes}${o.drum}${o.block}`, x, y0, z, (p) => {
    const h = y1 - y0, b = o.block ?? 0, c = o.leafy ? r * 2.3 : r * 1.1, top = h - 0.12; if (b) { p.box(m, -r * 1.45, r * 1.45, 0, b, -r * 1.45, r * 1.45, true); p.box(m, -r * 1.58, r * 1.58, b - 0.12, b, -r * 1.58, r * 1.58, true); }
    p.lathe(m, [[r * 1.4, b], [r * 1.4, b + r * 0.3], [r * 1.15, b + r * 0.42], [r * 1.22, b + r * 0.6], [r, b + r * 0.75], [r, b + (top - b) * 0.35], [r * 0.86, top - c], [r * 0.95, top - c + 0.04], [r * 0.95, top - c + 0.09], [r * 0.86, top - c + 0.1], [r * (o.leafy ? 0.9 : 1.15), top]], 0, 0, 16);
    if (o.drum) p.lathe(m, [[r * 1.02, b + r * 0.7], [r * 1.1, b + r * 0.72], [r * 1.1, b + o.drum], [r * 1.0, b + o.drum + 0.05]], 0, 0, 16);
    if (o.flutes) p.detail(0.08, () => { for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, u = r * 0.98; p.limb(m, [Math.cos(a) * u, b + r * 0.8 + (o.drum ?? 0), Math.sin(a) * u], [Math.cos(a) * u * 0.88, top - c - 0.08, Math.sin(a) * u * 0.88], 0.022, 0.018, 4); } });
    if (o.ionic) for (const s of [-1, 1]) { p.arc(m, s * r * 0.98, top - r * 0.42, 0.01, r * 0.46, -r * 0.9, r * 1.0, 0, Math.PI * 2, 10); }
    if (o.leafy) p.detail(0.1, () => { for (const [k, u, e] of [[8, 0.5, 0], [8, 0.92, 0.39]] as const) for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2 + e; p.limb(m, [Math.cos(a) * r * 0.9, top - c + 0.08, Math.sin(a) * r * 0.9], [Math.cos(a) * r * 1.32, top - c + c * u, Math.sin(a) * r * 1.32], r * 0.3, r * 0.16, 5); } });
    p.box(m, -r * 1.32, r * 1.32, top, h, -r * 1.32, r * 1.32, true);
  });
}
/** columns before the wall with an entablature and, if asked for, balusters over it; `at`: columns, left and right of c */
export function portico(q: Part, m: Mat, c: number, o: { at: number[]; y0?: number; y1: number; top: number; out: number; r: number; half: number; order?: Parameters<typeof col>[7]; rail?: number; iron?: boolean; back?: boolean }): void {
  const { at, y0 = -0.6, y1, top, out, r, half, rail } = o, z = out - r * 1.35;
  for (const x of at) { col(q, m, c + x, z, y0, y1, r, { block: 1.0 - y0, ...o.order }); if (o.back !== false) pil(q, m, c + x, r * 1.8, y0, y1, 0.12, { base: false }); }
  const h = top - y1; q.box(m, c - half, c + half, y1, y1 + h * 0.36, 0, out, true); q.box(m, c - half + 0.04, c + half - 0.04, y1 + h * 0.36, y1 + h * 0.7, 0, out - 0.05, true); q.box(m, c - half - 0.12, c + half + 0.12, y1 + h * 0.7, y1 + h * 0.84, 0, out + 0.12, true); q.box(m, c - half - 0.24, c + half + 0.24, y1 + h * 0.84, top, 0, out + 0.24, true);
  if (rail) railing(q, m, c - half, c + half, top, out + 0.04, rail, o.iron);
}
/** balusters (or an iron rail) round three sides of a balcony whose slab ends at `out` */
export function railing(q: Part, m: Mat, x0: number, x1: number, y: number, out: number, h = 0.95, iron = false): void {
  const runs: Array<[Pt2, Pt2]> = [[[x0, 0], [x0, out - 0.12]], [[x0, out - 0.12], [x1, out - 0.12]], [[x1, out - 0.12], [x1, 0]]];
  if (iron) { for (const [a, b] of runs) q.on(a, b, (p, l) => trellis(p, 0, l, y, h, 0)); return; }
  for (const [a, b] of runs) q.on(a, b, (p, l) => { if (l > 0.5) rails(p, m, 0.12, l - 0.12, y, h, 0, 0.27, 0.22); });
  for (const x of [x0, x1]) { q.box(m, x - 0.17, x + 0.17, y, y + h + 0.02, out - 0.3, out + 0.06, true); q.box(m, x - 0.21, x + 0.21, y + h, y + h + 0.1, out - 0.34, out + 0.1, true); }
}
/** iron rail with rings and scrolls */
export function trellis(p: Part, x0: number, x1: number, y: number, h: number, z: number, m: Mat = IRON): void {
  for (const v of [0.06, 0.2, h - 0.04]) p.box(m, x0, x1, y + v - 0.015, y + v + 0.015, z - 0.015, z + 0.015);
  p.detail(0.06, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.46)), u = (x1 - x0) / n; for (let k = 0; k <= n; k++) p.box(m, x0 + k * u - 0.012, x0 + k * u + 0.012, y, y + h, z - 0.012, z + 0.012); for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * u; p.arc(m, c, y + 0.2 + (h - 0.24) * 0.5, 0.11, 0.135, z - 0.01, z + 0.012, 0, Math.PI * 2, 10); for (const s of [-1, 1]) { p.arc(m, c + s * 0.1, y + h - 0.16, 0.045, 0.065, z - 0.01, z + 0.012, 0, Math.PI * 1.5, 7); p.arc(m, c + s * 0.1, y + 0.32, 0.045, 0.065, z - 0.01, z + 0.012, 0, Math.PI * 1.5, 7); } } });
}
/** dressed arch: moulded rim, keystone or mask, imposts on the piers */
export function archway(q: Part, m: Mat, x: number, w: number, hi: number, o: { rim?: number; d?: number; head?: boolean; impost?: number; key?: number } = {}): void {
  const { rim = 0.26, d = 0.1, impost, key = 0.42 } = o; hem(q, m, { x, w, lo: 0, hi, rise: w / 2 }, 0, rim, d);
  if (o.head) mask(q, m, x, hi + 0.1, d, 0.46); else if (key) q.prism(m, [[x - 0.12, hi - 0.06], [x + 0.12, hi - 0.06], [x + 0.18, hi + key], [x - 0.18, hi + key]], 0, d + 0.1);
  if (impost) for (const s of [-1, 1]) { const a = x + (s * w) / 2, b = a + s * impost; q.box(m, Math.min(a, b), Math.max(a, b), hi - w / 2 - 0.2, hi - w / 2, 0, 0.13, true); }
}
/** shop windows under arches, as holes for the ground floor */
export const arches = (xs: number[], w: number, hi: number, o: Partial<Hole> = {}): Hole[] => xs.map((x) => ({ x, w, lo: 0.5, hi, arch: true, as: 'shop', ring: 0, ...o }));
/** long side divided into sunk or raised fields between the axes */
export const field = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.05, w = 0.09): void => { q.box(m, x0, x1, y0, y0 + w, 0, d); q.box(m, x0, x1, y1 - w, y1, 0, d); q.box(m, x0, x0 + w, y0 + w, y1 - w, 0, d); q.box(m, x1 - w, x1, y0 + w, y1 - w, 0, d); };
/** tendrils in relief between two points */
export const scrolls = (q: Part, m: Mat, x0: number, x1: number, y: number, h: number, z = 0): void => q.detail(0.1, () => { const n = Math.max(2, Math.round((x1 - x0) / (h * 1.25))), u = (x1 - x0) / n; for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * u, s = k % 2 ? 1 : -1; q.arc(m, c, y + s * h * 0.06, h * 0.2, h * 0.32, z, z + 0.05, 0.5, Math.PI * 1.7, 9); q.ball(m, [c, y + s * h * 0.06, z + 0.03], [h * 0.12, h * 0.12, 0.04], 5); q.ball(m, [c + u * 0.42, y - s * h * 0.28, z + 0.03], [h * 0.16, h * 0.08, 0.035], 5); } });
/** swag of fruit with ribbons hanging at both ends */
export const swagged = (q: Part, m: Mat, x: number, w: number, y: number, sag: number, z = 0.05): void => q.detail(0.1, () => { for (let k = 0; k < 9; k++) { const t = k / 8; q.ball(m, [x - w / 2 + w * t, y - Math.sin(t * Math.PI) * sag, z], 0.04 + 0.05 * Math.sin(t * Math.PI), 5); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.ball(m, [x + (s * w) / 2, y - 0.08 - i * 0.12, z], [0.05, 0.08, 0.04], 5); });
/** storey in the roof where the city's roof model has a wall over the eaves: standing seams of sheet metal and windows, or glass between thin posts */
export function attic(q: Part, x0: number, x1: number, y0: number, y1: number, o: { glass?: boolean; n?: number; m?: Mat } = {}): void {
  const { m = 'metal#767d7b', n = Math.max(1, Math.round((x1 - x0) / 2.4)) } = o, u = (x1 - x0) / n, h = y1 - y0;
  if (o.glass) { for (let k = 0; k < n; k++) q.pane({ x: x0 + (k + 0.5) * u, w: u - 0.08, lo: y0 + 0.1, hi: y1 - 0.18 }, 0.04, 'metal#4a4f51', 2, 2, 0.05); q.box('metal#8b9091', x0, x1, y1 - 0.2, y1 + 0.05, 0, 0.35, true); return; }
  q.flat(m, x0, x1, y0, y1, 0.02); q.detail(0.06, () => { for (let v = x0 + 0.3; v < x1; v += 0.55) q.box(m, v - 0.02, v + 0.02, y0, y1, 0.02, 0.06); });
  for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * u, w = Math.min(1.1, u * 0.5), hi = Math.min(y1 - 0.4, y0 + h * 0.72), lo = Math.max(y0 + 0.3, hi - 1.7); q.box('metal#666c6a', c - w / 2 - 0.12, c + w / 2 + 0.12, lo - 0.1, hi + 0.12, 0.02, 0.14); q.pane({ x: c, w, lo, hi }, 0.15, WHITE, 2, 2, 0.06); }
  q.box('metal#8b9091', x0 - 0.05, x1 + 0.05, y1 - 0.12, y1 + 0.06, 0, 0.28, true);
}

/** rounded corner or bay in many narrow faces; `glass`: width of the window by number of the face; `rim` lays a ledge round it, `face` draws on every face */
export interface Drum { rim: (y0: number, y1: number, e: number, m?: Mat, under?: boolean) => void; each: (draw: (p: Part, l: number, i: number) => void, e?: number) => void }
export function drum(q: Part, o: { c: number; half: number; sag: number; n: number; y0: number; y1: number; floors: Pt2[]; wall: Mat; trim: Mat; sash: Mat; glass: Record<number, number>; cols?: number; rows?: number; course?: number; /** faces of a ledge for every face of the wall */ smooth?: number }): Drum {
  const { c, half, sag, n, y0, y1, floors, wall, trim, sash, glass, cols = 1, rows = 2 } = o, r = (half * half + sag * sag) / (2 * sag), a = ((sag > r ? -1 : 1) * Math.acos(half / r) * 180) / Math.PI, zc = -(r - sag), at = (e: number, k = n): Pt2[] => bow(c, zc, r + e, 180 - a, a, k), fine = n * (o.smooth ?? 1);
  const each: Drum['each'] = (draw, e = 0) => { const p = at(e); for (let i = 0; i < n; i++) q.on(p[i], p[i + 1], (g, l) => draw(g, l, i)); };
  each((p, l, i) => { const w = glass[i] ?? 0, wins = w ? floors.map(([lo, hi]) => ({ x: l / 2, w: Math.min(w, l - 0.02), lo, hi })) : []; if (wins.length) high(p, wall, 0, l, y0, y1, wins, 0.16); else p.flat(wall, 0, l, y0, y1, 0); for (const v of wins) p.pane(v, -0.13, sash, cols, rows, 0.06); if (o.course) p.detail(0.06, () => { for (let y = y0 + o.course!; y < y1 - 0.1; y += o.course!) if (!floors.some(([lo, hi]) => w && y > lo - 0.1 && y < hi + 0.1)) p.box('#8d8a85', 0, l, y, y + 0.025, 0, 0.006); }); });
  const rim: Drum['rim'] = (v0, v1, e, m = trim, under = true) => { const n = fine, p = at(e, n), b = at(-0.02, n); for (let i = 0; i < n; i++) { q.on(p[i], p[i + 1], (g, l) => g.flat(m, 0, l, v0, v1, 0)); q.quad(m, [b[i][0], v1, b[i][1]], [p[i][0], v1, p[i][1]], [p[i + 1][0], v1, p[i + 1][1]], [b[i + 1][0], v1, b[i + 1][1]]); if (under) q.quad(m, [b[i + 1][0], v0, b[i + 1][1]], [p[i + 1][0], v0, p[i + 1][1]], [p[i][0], v0, p[i][1]], [b[i][0], v0, b[i][1]], 0.7); } for (const [i, s] of [[0, -1], [n, 1]] as const) q.quad(m, s < 0 ? [b[i][0], v0, b[i][1]] : [p[i][0], v0, p[i][1]], s < 0 ? [p[i][0], v0, p[i][1]] : [b[i][0], v0, b[i][1]], s < 0 ? [p[i][0], v1, p[i][1]] : [b[i][0], v1, b[i][1]], s < 0 ? [b[i][0], v1, b[i][1]] : [p[i][0], v1, p[i][1]]); };
  return { rim, each };
}
/** parapet of stone with a row of rings or keys cut through it */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number, how: 'rings' | 'keys' = 'rings', t = 0.14): void {
  p.box(m, x0, x1, y, y + h * 0.2, z - t, z, true); p.box(m, x0, x1, y + h * 0.82, y + h, z - t - 0.03, z + 0.04, true); const n = Math.max(1, Math.round((x1 - x0) / 0.46)), u = (x1 - x0) / n;
  p.detail(0.1, () => { for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * u, v = y + h * 0.51; if (how === 'rings') { p.arc(m, c, v, h * 0.2, h * 0.31, z - t, z, 0, Math.PI * 2, 10); p.box(m, c + u / 2 - 0.05, c + u / 2 + 0.05, y + h * 0.2, y + h * 0.82, z - t, z); } else { p.box(m, c - u * 0.4, c - u * 0.28, y + h * 0.2, y + h * 0.82, z - t, z); p.box(m, c + u * 0.28, c + u * 0.4, y + h * 0.2, y + h * 0.82, z - t, z); p.box(m, c - u * 0.5, c + u * 0.1, v + h * 0.08, v + h * 0.16, z - t, z); p.box(m, c - u * 0.1, c + u * 0.5, v - h * 0.16, v - h * 0.08, z - t, z); } } });
}
/** open loggia of one storey between two piers: floor, columns on blocks, iron rails (or balusters) between them, lintel */
export function loggia(q: Part, m: Mat, x0: number, x1: number, at: number[], y0: number, y1: number, out: number, o: { r?: number; order?: Parameters<typeof col>[7]; pier?: number; rail?: 'iron' | 'stone'; h?: number; floor?: number; lintel?: number; flutes?: boolean } = {}): void {
  const { r = 0.17, order = { ionic: true, flutes: true }, pier = 0.44, rail = 'iron', h = 0.95, floor = 0.14, lintel = 0.36 } = o, z = out - r * 1.35, stops = [x0 + pier, ...at.flatMap((x) => [x - r * 1.4, x + r * 1.4]), x1 - pier];
  q.box(m, x0 - 0.1, x1 + 0.1, y0 - floor, y0, 0, out + 0.12, true); q.box(m, x0, x1, y1, y1 + lintel, 0, out, true);
  for (const x of [x0 + pier / 2, x1 - pier / 2]) pil(q, m, x, pier, y0, y1, out, { flutes: o.flutes });
  for (const x of at) col(q, m, x, z, y0, y1, r, { ...order, block: h });
  for (let i = 0; i < stops.length; i += 2) if (rail === 'iron') trellis(q, stops[i], stops[i + 1], y0, h, out - 0.1); else rails(q, m, stops[i], stops[i + 1], y0, h, out - 0.14, 0.27, 0.22);
}
/** window between two fluted pilasters with an entablature over them */
export function flanked(q: Part, m: Mat, x: number, w: number, lo: number, hi: number, o: { pw?: number; leafy?: boolean; frieze?: number; out?: number; flutes?: boolean } = {}): void {
  const { pw = 0.3, leafy = true, frieze = 0.42, out = 0.34, flutes = true } = o, c = w / 2 + 0.1 + pw / 2, e = c + pw / 2; for (const s of [-1, 1]) pil(q, m, x + s * c, pw, lo, hi + 0.14, 0.13, { flutes, leafy, ionic: !leafy });
  q.box(m, x - e - 0.04, x + e + 0.04, hi + 0.14, hi + 0.26, 0, 0.18, true); q.box(m, x - e, x + e, hi + 0.26, hi + 0.26 + frieze, 0, 0.14); q.box(m, x - e - 0.1, x + e + 0.1, hi + 0.26 + frieze, hi + 0.36 + frieze, 0, out * 0.75, true); q.box(m, x - e - 0.18, x + e + 0.18, hi + 0.36 + frieze, hi + 0.46 + frieze, 0, out, true);
}
/** balcony of stone on scrolls: `at` their places, slab from y - 0.3 to y, a parapet of balusters, iron or cut stone */
export function terrace(q: Part, m: Mat, x0: number, x1: number, y: number, out: number, at: number[], o: { drop?: number; w?: number; rail?: 'stone' | 'iron' | 'rings' | 'keys'; h?: number; posts?: number[] } = {}): void {
  const { drop = 0.9, w = 0.36, rail = 'stone', h = 0.9, posts = [] } = o; for (const x of at) bracket(q, m, x, y - 0.3 - drop, y - 0.3, 0, out * 0.88, w); steps(q, m, x0 - 0.06, x1 + 0.06, y - 0.3, [[0.14, out], [0.16, out + 0.12]]);
  if (rail === 'stone') railing(q, m, x0, x1, y, out + 0.05, h); else if (rail === 'iron') { const s = [x0, ...posts, x1]; for (const x of s) q.box(m, x - 0.15, x + 0.15, y, y + h + 0.06, out - 0.28, out + 0.04, true); for (let i = 0; i < s.length - 1; i++) trellis(q, s[i] + 0.15, s[i + 1] - 0.15, y, h, out - 0.12); for (const x of [x0, x1]) q.on([x, 0], [x, out - 0.2], (p, l) => trellis(p, 0, l, y, h, 0)); }
  else { for (const [a, b] of [[[x0, 0], [x0, out]], [[x0, out], [x1, out]], [[x1, out], [x1, 0]]] as Array<[Pt2, Pt2]>) q.on(a, b, (p, l) => pierced(p, m, 0, l, y, h, 0, rail)); for (const x of posts) q.box(m, x - 0.17, x + 0.17, y, y + h + 0.04, out - 0.2, out + 0.05, true); }
}
/** blocks at a corner, long and short in turn; s: to which side of x they lie */
export function quoin(q: Part, m: Mat, x: number, y0: number, y1: number, s: 1 | -1, o: { w?: number; h?: number; d?: number } = {}): void {
  const { w = 0.6, h = 0.42, d = 0.07 } = o, n = Math.max(1, Math.round((y1 - y0) / h)), u = (y1 - y0) / n; for (let i = 0; i < n; i++) { const e = x + s * (i % 2 ? w * 0.66 : w); q.box(m, Math.min(x, e), Math.max(x, e), y0 + i * u + 0.025, y0 + (i + 1) * u - 0.025, 0, d); }
}
/** steep roof of slate before the upper wall of the roof model with dormers of stone at `xs` */
export function mansard(q: Part, x0: number, x1: number, y0: number, y1: number, xs: number[], o: { m?: Mat; stone: Mat; sash?: Mat; w?: number; lo?: number; hi?: number; gable?: boolean }): void {
  const { m = '#55575b', stone, sash = WHITE, w = 0.95, lo = y0 + 0.55, hi = y0 + 1.75, gable = true } = o; q.quad(m, [x0, y0, 0.5], [x1, y0, 0.5], [x1, y1, 0.04], [x0, y1, 0.04]); q.detail(0.08, () => { for (let v = y0 + 0.3; v < y1; v += 0.3) { const z = 0.5 - (0.46 * (v - y0)) / (y1 - y0); q.box(m, x0, x1, v - 0.02, v, z - 0.02, z + 0.025); } }); q.box('metal#83898a', x0, x1, y1 - 0.06, y1 + 0.08, 0, 0.14, true);
  for (const x of xs) { q.box(stone, x - w / 2 - 0.24, x + w / 2 + 0.24, y0, hi + 0.22, 0, 0.62, true); q.pane({ x, w, lo, hi }, 0.63, sash, 2, 2, 0.06); q.box(stone, x - w / 2 - 0.34, x + w / 2 + 0.34, hi + 0.22, hi + 0.36, 0, 0.78, true); if (gable) q.prism(stone, [[x - w / 2 - 0.34, hi + 0.36], [x + w / 2 + 0.34, hi + 0.36], [x, hi + 0.8]], 0, 0.76); }
}
/** a part whose plane lies `d` before the wall: draw on `q`, then `done` */
export class PartOf {
  q = new Part();
  private to: Part;
  private d: number;
  constructor(to: Part, d: number) { this.to = to; this.d = d; }
  done(): void { this.to.add(this.q, 0, 0, this.d); }
}
/** balcony whose front swells out in a bow between two posts: slab from y - 0.28 to y with balusters on it */
export function swell(q: Part, m: Mat, x0: number, x1: number, y: number, out: number, o: { bulge?: number; h?: number; n?: number; rail?: 'stone' | 'cut' } = {}): void {
  const { bulge = 0.5, h = 0.88, n = 8, rail = 'stone' } = o, pt = (i: number, e = 0): Pt2 => { const t = i / n; return [x0 + (x1 - x0) * t, out + e + bulge * Math.sin(t * Math.PI)]; };
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [pt(i), pt(i + 1), pt(i, 0.12), pt(i + 1, 0.12)]; q.on(a, b, (p, l) => { p.box(m, 0, l, y - 0.28, y - 0.12, -0.2, 0); if (rail === 'stone') p.balustrade(m, 0.02, l - 0.02, y, h, -0.06, 0.25, 0.2); else pierced(p, m, 0, l, y, h, -0.02, 'keys'); }); q.on(c, d, (p, l) => p.box(m, 0, l, y - 0.12, y, -0.3, 0, true)); q.quad(m, [a[0], y - 0.28, 0], [b[0], y - 0.28, 0], [b[0], y - 0.28, b[1]], [a[0], y - 0.28, a[1]], 0.75); q.quad(m, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y, 0], [a[0], y, 0]); }
}
/** hood in the form of a bow as a real shell: from x - half to x + half, its springing at y */
export const shell = (q: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number, t = 0.16): void => { const n = 10; for (let k = 0; k < n; k++) { const a = -1 + (2 * k) / n, b = a + 2 / n, f = (v: number): number => y + (1 - v * v) * rise; q.quad(m, [x + a * half, f(a), out], [x + b * half, f(b), out], [x + b * half, f(b) + t, out], [x + a * half, f(a) + t, out]); q.quad(m, [x + a * half, f(a) + t, out], [x + b * half, f(b) + t, out], [x + b * half, f(b) + t + 0.04, 0], [x + a * half, f(a) + t + 0.04, 0]); q.quad(m, [x + b * half, f(b), out], [x + a * half, f(a), out], [x + a * half, f(a), 0], [x + b * half, f(b), 0], 0.7); } for (const s of [-1, 1]) q.box(m, x + s * half - 0.02, x + s * half + 0.02, y, y + t, 0, out); };
/** flat gable with a sunk field */
export const gable = (q: Part, m: Mat, wall: Mat, x: number, y: number, half: number, rise: number, out: number): void => { q.box(m, x - half, x + half, y, y + 0.14, 0, out, true); q.prism(m, [[x - half, y + 0.14], [x + half, y + 0.14], [x, y + 0.14 + rise]], 0, out - 0.02); q.prism(wall, [[x - half * 0.76, y + 0.2], [x + half * 0.76, y + 0.2], [x, y + 0.08 + rise * 0.86]], 0, out); };

/** canopy over a hotel's door: a flat box of dull brass, its front bulging under a thin upper edge, dark below with small lights */
export const brass = (q: Part, x0: number, x1: number, y: number, h: number, z0: number, z1: number): void => {
  const M: Mat = 'metal#8f886f', E: Mat = 'metal#a39c82', U: Mat = '#4b473c', f: Array<[number, number]> = [[-0.02, 0.0], [0.05, 0.1], [0.075, 0.45], [0.05, 0.75], [0, 0.8]];
  q.box(U, x0 + 0.02, x1 - 0.02, y - 0.012, y, z0, z1 - 0.03); q.box(M, x0, x1, y, y + h * 0.8, z0, z1 - 0.02, true); q.box(E, x0 + 0.03, x1 - 0.03, y + h * 0.8, y + h, z0, z1 - 0.1, true);
  for (let i = 1; i < f.length; i++) { const [a, b] = [f[i - 1], f[i]]; q.quad(M, [x0, y + a[1] * h, z1 + a[0]], [x1, y + a[1] * h, z1 + a[0]], [x1, y + b[1] * h, z1 + b[0]], [x0, y + b[1] * h, z1 + b[0]]); }
  q.detail(0.08, () => { const n = Math.round((x1 - x0) / 0.8); for (let k = 0; k < n; k++) q.box('glow#ffe6bd', x0 + (k + 0.5) * (x1 - x0) / n - 0.05, x0 + (k + 0.5) * (x1 - x0) / n + 0.05, y - 0.02, y - 0.012, (z0 + z1) / 2 - 0.05, (z0 + z1) / 2 + 0.05); });
};
