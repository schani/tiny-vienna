import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks } from '../../landmarks/palais-ephrussi/kit';
import type { Pieces } from '../plan';
import { GLASS, each, from, ground, letters, type Hole } from './herrengassePieces';
import { stoneRail } from './loewelstrassePieces';
import { both, gabled, hung, leafCap, ledge, number } from './suedwestKit';
import { banded, bow, plain, post, teeth, unit } from './teinfaltstrasseRound';

/** Löwelstraße 14 and 16, seat of the cooperatives: a palace front with giant pilasters, beside it the twin of the corner house at the other end of the block. */

type V3 = [number, number, number];
export const L16 = { wall: '#d3d1c9', trim: '#d8d6cf', rough: '#c0bcb1', foot: '#b9b6ac', sash: 'sash#5b352c', length: 24.09, axes: [2.65, 5.95, 9.0, 12.05, 15.1, 18.15, 21.45], w: 1.15, lo: [6.7, 11.35, 16.15, 20.85], hi: [9.15, 14.0, 18.8, 23.4] } as const;
export const L14 = { wall: '#d3cdb9', trim: '#d6d4cb', rough: '#c0bcb1', foot: '#b9b6ac', sash: 'sash#5b352c', front: 14.83, side: 14.2, corner: 3.79, axes: [1.75, 5.5, 7.4, 9.3, 13.15], sides: [1.65, 5.1, 7.0, 8.9, 12.5], w: 1.12, lo: [6.8, 11.7, 16.5, 21.1], hi: [9.35, 14.25, 19.1, 23.1] } as const;
const m: Mat = L16.trim, H = L16.w / 2;

// ---------------------------------------------------------------- the twin: storeys of no. 11 at other heights

const HERE: Pt2[] = [[0, 0], [7.85, 6.8], [10.25, 9.35], [10.46, 9.56], [11.55, 10.75], [12.25, 11.7], [14.6, 14.25], [15.46, 15.05], [16.36, 15.98], [16.85, 16.5], [18.9, 19.1], [19.66, 19.85], [20.44, 20.6], [20.85, 21.1], [22.45, 23.1], [22.96, 23.55], [24.9, 25.5]];
const lift = (y: number): number => { const i = Math.max(1, HERE.findIndex(([a]) => a >= y)), [a, b] = [HERE[i - 1], HERE[i]]; return a[1] + ((y - a[0]) * (b[1] - a[1])) / (b[0] - a[0]); };
/** the same thing drawn for no. 11, moved to the storeys of no. 14 */
const recast = (draw: (t: Part) => void) => (t: Part): void => { const s = new Part(); draw(s); for (let i = 1; i < s.pos.length; i += 3) s.pos[i] = lift(s.pos[i]); s.tint = s.tint.map(() => L14.trim); t.add(s, 0, 0, 0); };

// ---------------------------------------------------------------- ground floors

const Y0 = 1.62, plateau = (q: Part, a: number, b: number, d = 0.12): void => q.run([[a, 0], [b, 0]], [[0, Y0 - 0.12], [d, Y0 - 0.08], [d, Y0 + 0.02], [0, Y0 + 0.1]], m);
/** socle with barred windows, over it a storey of rough blocks round windows with keystones; `gate`: the axis with the arched door */
const base = (L: number, X: readonly number[], lo: number, hi: number, gate = -1, w = 1.12) => (q: Part): void => {
  const c = L16.rough, holes: Hole[] = X.map((x, i): Hole => (i === gate ? { x, w: 1.75, lo: -1, hi: 4.75, arch: true, as: 'none', open: true, ring: 0.2 } : { x, w, lo, hi, as: 'none', open: true })), h = w / 2;
  // two strips: over the socle windows stand others
  const low = X.flatMap((x, i) => (i === gate ? [{ x, w: 1.75, lo: -1, hi: 9 }] : [{ x, w: 1.0, lo: 0.28, hi: 1.28 }])); q.wall(m, 0, L, -1, Y0, low, 0, 0.3); q.wall(m, 0, L, Y0, 5.9, holes.map(({ x, w: v, lo: a, hi: b, arch }) => ({ x, w: v, lo: a, hi: b, arch })), 0, 0.3);
  const rows = 8, s = (5.05 - Y0 - 0.1) / rows, wins = X.map((x, i) => ({ x, w: i === gate ? 3.0 : w + 0.62, lo: i === gate ? -1 : Y0, hi: i === gate ? 5.3 : hi + 0.36 })); for (let i = 0; i < rows; i++) blocks(q, c, 0.02, L - 0.02, Y0 + 0.1 + i * s, Y0 + 0.1 + (i + 1) * s, s, 0, 0.07, { wins, len: 0.95, shift: i % 2, arches: [] });
  { let a = 0; for (const [u, v] of [...X.map((x, i): Pt2 => [x - (i === gate ? 1.45 : 0.62), x + (i === gate ? 1.45 : 0.62)]), [L, L] as Pt2]) { const n = Math.max(1, Math.round((u - a) / 1.3)); if (u - a > 0.1) for (let k = 0; k < n; k++) q.box(L16.foot, a + (k * (u - a)) / n + 0.02, a + ((k + 1) * (u - a)) / n - 0.02, 0.2, Y0 - 0.2, 0, 0.09); a = v; } let b = 0; for (const [u, v] of [...X.map((x, i): Pt2 => (i === gate ? [x - 1.2, x + 1.2] : [L, L])).filter(([u]) => u < L), [L, L] as Pt2]) { q.box(L16.foot, b, u, -1, 0.2, 0, 0.13); plateau(q, b, u); b = v; } }
  each(q, `bank base ${lo} ${hi}`, X.filter((_, i) => i !== gate), (t) => {
    t.casement({ x: 0, w, lo, hi }, -0.2, L16.sash, 2, 2, GLASS); t.flat('#22211f', -0.5, 0.5, 0.28, 1.28, -0.16); t.detail(0.03, () => { for (let k = 0; k < 7; k++) t.box('metal#a7a59d', -0.46 + k * 0.153, -0.44 + k * 0.153, 0.28, 1.28, -0.08, -0.06); }); t.prism(m, [[-0.12, 1.26], [0.12, 1.26], [0.17, Y0 - 0.1], [-0.17, Y0 - 0.1]], 0, 0.14);
    t.box(m, -h - 0.26, h + 0.26, Y0 + 0.08, lo - 0.14, 0, 0.07); ledge(t, m, h + 0.3, lo, 0.16); for (const s1 of both) { t.box(m, s1 * (h + 0.1) - 0.1, s1 * (h + 0.1) + 0.1, lo, hi + 0.2, 0, 0.08); for (let k = 0; k < 4; k++) t.box(m, s1 * (h + 0.15) - 0.16, s1 * (h + 0.15) + 0.16, lo + 0.12 + k * 0.64, lo + 0.44 + k * 0.64, 0, 0.13); } t.box(m, -h - 0.2, h + 0.2, hi, hi + 0.22, 0, 0.08); t.prism(m, [[-0.13, hi - 0.03], [0.13, hi - 0.03], [0.23, hi + 0.46], [-0.23, hi + 0.46]], 0, 0.2);
  });
  if (gate >= 0) { const t = new Part(); ground(t, { length: 2.9, top: 5.3, wall: m, trim: m, rough: c, course: 0.42, len: 0.9, deep: 0.08, from: 0.2, to: 5.2, holes: [{ x: 1.45, w: 1.75, lo: -1, hi: 4.75, arch: true, as: 'door', m: 'sash#4b3023', light: 'glass', ring: 0.18, out: 0.12, wedge: 0.42 }] }); q.add(t, X[gate] - 1.45, 0, 0.012); }
};

// ---------------------------------------------------------------- no. 16

/** second floor: frame, frieze of leaves between brackets, gable */
const second = (t: Part): void => { const [lo, hi] = [L16.lo[1], L16.hi[1]]; panel(t, m, -H - 0.17, H + 0.17, lo, hi, 0, 0.17, 0.06); ledge(t, m, H + 0.32, lo, 0.2); t.box(m, -H - 0.17, H + 0.17, hi + 0.14, 14.72, 0, 0.05); for (const s of both) hung(t, m, s * (H + 0.24), 14.1, 14.7, 0.32, 0.26, 0.45); t.detail(0.09, () => { rosette(t, m, 0, 14.4, 0.05, 0.13); for (const s of both) leaf(t, m, [s * 0.12, 14.4], [s * 0.46, 14.38], 0.24, 0.04, 0.09, s * 0.07, true); }); gabled(t, m, H + 0.52, 14.92, 0.62, 0.44); };
const third = (t: Part): void => { const [lo, hi] = [L16.lo[2], L16.hi[2]]; panel(t, m, -H - 0.17, H + 0.17, lo, hi, 0, 0.17, 0.06); ledge(t, m, H + 0.36, lo, 0.18); t.detail(0.1, () => { mask(t, m, 0, hi + 0.32, 0.08, 0.38); for (const s of both) leaf(t, m, [s * 0.12, hi + 0.34], [s * 0.5, hi + 0.26], 0.22, 0.03, 0.08, s * 0.07, true); }); };
const fourth = (t: Part): void => { const [lo, hi] = [L16.lo[3], L16.hi[3]], w = 1.05, y = hi - w / 2; t.arc(m, 0, y, w / 2, w / 2 + 0.16, 0, 0.12, 0, Math.PI, 14); for (const s of both) { t.box(m, s * (w / 2 + 0.08) - 0.08, s * (w / 2 + 0.08) + 0.08, lo, y, 0, 0.1); t.box(m, s * (w / 2 + 0.1) - 0.13, s * (w / 2 + 0.1) + 0.13, y - 0.1, y + 0.03, 0, 0.16); post(t, s * 0.92, 20.6, 24.0, true, false, 0.24); } t.prism(m, [[-0.1, hi - 0.03], [0.1, hi - 0.03], [0.17, hi + 0.42], [-0.17, hi + 0.42]], 0, 0.22); };
/** balcony of stone on two scrolled brackets */
const balcony = (t: Part): void => { const W = 1.35, d = 1.05, P: Pt2[] = [[-W, 0], [-W, d], [W, d], [W, 0]]; for (const s of both) scroll(t, m, s * 0.95, 9.3, 10.1, 0, 0.92, 0.34); t.volume(P, 10.08, 10.32, m, m); t.run(P, [[0, 10.08], [0.06, 10.12], [0.14, 10.26], [0.14, 10.34], [0, 10.38]], m); stoneRail(t, m, [[-W + 0.12, 0], [-W + 0.12, d - 0.12], [W - 0.12, d - 0.12], [W - 0.12, 0]], 10.36, 0.92, 0.24); };
const strip = (w: number, y0: number, y1: number) => (t: Part): void => { const n = Math.round((y1 - y0) / 0.42), h = (y1 - y0) / n; for (let k = 0; k < n; k++) t.box(m, 0, w - (k % 2 ? 0 : 0.14), y0 + k * h + 0.015, y0 + (k + 1) * h - 0.015, 0, 0.09); };

const palace = from((q) => {
  const { length: L, axes: X } = L16, C = X.slice(1, 6), ends = [X[0], X[6]]; base(L, X, 2.2, 4.65, 0)(q);
  { const t = new Part(); for (const x of X) { const s = new Part(); banded(H)(s); s.tint = s.tint.map(() => m); for (let i = 1; i < s.pos.length; i += 3) s.pos[i] = 6.7 + ((s.pos[i] - 7.85) * 2.45) / 2.4; t.add(s, x, 0, 0); } q.add(t, 0, 0, 0); }
  each(q, 'bank second', [...X], second); each(q, 'bank third', [...X], third); each(q, 'bank fourth', [...X], fourth); each(q, 'bank balcony', ends, balcony);
  // giant pilasters on pedestals between the middle axes
  each(q, 'bank giant', [4.65, 7.48, 10.53, 13.58, 16.62, 19.45], (t) => { t.box(m, -0.44, 0.44, 10.4, 11.3, 0, 0.2); panel(t, m, -0.3, 0.3, 10.5, 11.2, 0.2, 0.05, 0.02); t.box(m, -0.4, 0.4, 11.3, 11.46, 0, 0.24); t.box(m, -0.3, 0.3, 11.46, 18.75, 0, 0.15); panel(t, m, -0.21, 0.21, 11.8, 18.5, 0.15, 0.05, 0.02); leafCap(t, m, 0, 18.7, 19.4, 0.6, 0.16); });
  // risalits framed in blocks
  for (const [x, s] of [[0, 1], [L, -1]] as Array<[number, 1 | -1]>) for (const [w, a, b] of [[1.15, 6.0, 9.6], [1.15, 10.5, 19.3], [1.0, 20.5, 24.2]]) { const t = new Part(); strip(w, a, b)(t); if (s < 0) { for (let i = 0; i < t.pos.length; i += 9) for (const [u, v] of [[0, 3]] as const) { for (let k = 0; k < 3; k++) { const e = t.pos[i + u + k]; t.pos[i + u + k] = t.pos[i + v + k]; t.pos[i + v + k] = e; } } for (let i = 0; i < t.pos.length; i += 3) t.pos[i] = -t.pos[i]; } q.add(t, x, 0, 0); }
  // brackets of the great cornice are the plan's; attic with balusters between piers, a solid field at either end
  const z = -0.35; q.box(m, 0, L, 26.0, 26.3, z - 0.4, z, true); q.box(m, 0, L, 27.28, 27.5, z - 0.42, z + 0.05, true); for (const [a, b] of [[0, 3.4], [L - 3.4, L]]) { q.box(m, a, b, 26.3, 27.9, z - 0.4, z + 0.02, true); q.box(m, a - 0.0, b, 27.86, 28.02, z - 0.45, z + 0.09, true); q.box('#a9b3bd', a + 0.55, b - 0.55, 26.5, 27.7, z + 0.02, z + 0.04); }
  const n = 6, u0 = 3.4, u1 = L - 3.4; for (let i = 0; i <= n; i++) { const x = u0 + (i * (u1 - u0)) / n; if (i && i < n) q.box(m, x - 0.24, x + 0.24, 26.3, 27.55, z - 0.38, z + 0.03, true); } q.detail(0.08, () => { for (let i = 0; i < n; i++) { const a = u0 + (i * (u1 - u0)) / n + 0.3, b = u0 + ((i + 1) * (u1 - u0)) / n - 0.3, k = Math.round((b - a) / 0.27); for (let j = 0; j < k; j++) q.lathe(m, [[0.06, 26.3], [0.1, 26.5], [0.05, 26.95], [0.08, 27.28]], a + ((j + 0.5) * (b - a)) / k, z - 0.18, 6); } });
  // name of the union, its device of two wings on the roof
  letters(q, 'metal#2b4a9b', 'Österreichischer Genossenschaftsverband', 11.6, 5.98, 0.62, 0.42, 13.2, 0.1, false); for (let k = 0; k < 9; k++) q.box('iron#3a3c40', 5.4 + k * 1.55, 5.45 + k * 1.55, 5.62, 5.66, 0.1, 0.42);
  const wing: Mat = 'metal#2a45a2', y = 28.0; for (const s of both) for (let k = 0; k < 3; k++) q.prism(wing, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[2.0 + s * 0.1, y + 0.25 + k * 0.42], [2.0 + s * (0.55 + k * 0.17), y + 0.55 + k * 0.42], [2.0 + s * (0.75 + k * 0.17), y + 0.86 + k * 0.42], [2.0 + s * 0.1, y + 0.55 + k * 0.42]]), -0.6, -0.45); letters(q, wing, 'ÖGV', 4.6, y + 0.85, 1.1, -0.6, 2.6, 0.14, false); for (const x of [2.0, 3.6, 4.6, 5.6]) q.box('iron#3f4245', x - 0.03, x + 0.03, 27.4, y + 0.4, -0.66, -0.6);
});

// ---------------------------------------------------------------- no. 14

const wing = (L: number, X: readonly number[], gate: number, key: string) => from((q) => {
  base(L, X, 2.4, 4.9, gate)(q); const T = [-1.9, 0, 1.9], ends = [X[0], X[4]]; each(q, 'twin first', [...X], recast(banded(0.56))); for (const [n, s] of [['second', 2], ['third', 3]] as const) { each(q, `twin ${n}`, ends, recast(unit([0], s))); each(q, `twin ${n} three`, [X[2]], recast(unit(T, s))); } each(q, 'twin plain', ends, recast(plain([0]))); each(q, 'twin plain three', [X[2]], recast(plain(T)));
  if (key === 'front') { q.box('#26345c', L - 0.95, L - 0.15, 3.0, 3.24, 0.08, 0.11); letters(q, '#e6e4dc', '1. Löwelstraße', L - 0.55, 3.12, 0.1, 0.112, 0.68, 0.003, false); number(q, 3.3, 3.0, '14', '#e6e4de', 0.09); } else { q.box('#26345c', 0.2, 1.0, 3.0, 3.24, 0.08, 0.11); letters(q, '#e6e4dc', '1. Schenkenstraße', 0.6, 3.12, 0.1, 0.112, 0.7, 0.003, false); }
});
/** corner between them: one wide window a storey, on the second and third floor in a shallow bay between pairs of pilasters; tower with a curved roof */
const corner = from((q) => {
  const L = L14.corner, C = L / 2, w = 1.38, [, l2, l3, l4] = L14.lo, [, u2, u3, u4] = L14.hi, l1 = L14.lo[0], u1 = L14.hi[0]; base(L, [C], 2.4, 4.9, -1, w)(q);
  const t = new Part(), h = w / 2, B = 1.72, d = 0.34; for (const s of both) for (const k of [h + 0.24, h + 0.66]) { t.box(m, s * k - 0.16, s * k + 0.16, l1, 9.75, 0, 0.09); for (let i = 0; i < 6; i++) t.box(m, s * k - 0.18, s * k + 0.18, l1 + 0.06 + i * 0.44, l1 + 0.38 + i * 0.44, 0, 0.14); }
  t.box(m, -h - 0.08, h + 0.08, u1, 9.75, 0, 0.06); for (const s of both) for (const k of [0.95, 1.45]) scroll(t, m, s * k, 9.75, 10.5, 0, 0.62, 0.26);
  const v = new Part(), ring = (e: number, y0: number, y1: number): void => t.run([[-B, 0], [-B, d], [B, d], [B, 0]], [[0, y0], [e * 0.4, y0 + 0.03], [e * 0.5, (y0 + y1) / 2], [e, (y0 + y1) / 2 + 0.03], [e, y1], [0, y1 + 0.03]], m);
  for (const [y0, y1, lo, hi] of [[10.5, 16.0, l2, u2], [16.0, 20.95, l3, u3]]) { const o = { x: 0, w, lo, hi }; v.wall(y0 < 11 ? L14.trim : L14.trim, -B, B, y0, y1, [o], 0, 0.3); v.casement(o, -0.2, L14.sash, 2, 2, GLASS); panel(v, m, -h - 0.13, h + 0.13, lo, hi, 0, 0.13, 0.05); for (const s of both) for (const k of [h + 0.26, h + 0.72]) post(v, s * k, lo, hi + 0.36, lo > 15, false, 0.3); teeth(v, -B - 0.1, B + 0.1, hi + 0.62, 0.22); }
  for (const s of both) t.quad(m, [s * B, 10.5, s > 0 ? d : 0], [s * B, 10.5, s > 0 ? 0 : d], [s * B, 20.95, s > 0 ? 0 : d], [s * B, 20.95, s > 0 ? d : 0], 0.8); t.box(m, -B, B, 10.46, 10.52, 0, d); t.box('metal#7d807c', -B, B, 20.93, 20.97, 0, d);
  bow(v, B + 0.28, u2 + 0.95, 0.86, 0.3); gabled(v, m, B + 0.24, u3 + 0.92, 0.66, 0.3); v.box(m, -h, h, 10.62, 10.72, 0, 0.12); v.box(m, -h - 0.12, h + 0.12, l2 - 0.12, l2, 0, 0.2); v.detail(0.07, () => { for (let i = 0; i < 7; i++) v.lathe(m, [[0.05, 10.72], [0.09, 10.88], [0.05, 11.2], [0.07, l2 - 0.12]], -h + ((i + 0.5) * w) / 7, 0.07, 6); }); for (const s of both) v.box(m, s * (h + 0.5) - 0.44, s * (h + 0.5) + 0.44, 10.55, l2 - 0.12, 0, 0.14); t.add(v, 0, 0, d); ring(0.24, 10.42, 10.66); ring(0.14, 16.1, 16.4);
  panel(t, m, -h - 0.17, h + 0.17, l4, u4, 0, 0.17, 0.06); t.run([[-h - 0.42, 0], [h + 0.42, 0]], [[0, 23.36], [0.14, 23.38], [0.2, 23.5], [0.26, 23.62], [0, 23.68]], m); t.box(m, -h - 0.2, h + 0.2, u4 + 0.16, 23.38, 0, 0.05);
  // tower: three lights a side, on it a roof of slates that curves up to a short ridge
  const W = 2.1, z = 0.08 - W, at = (r: number, y: number): V3[] => [[-r, y, z + r], [r, y, z + r], [r, y, z - r], [-r, y, z - r]], band = (c: Mat, a: V3[], b: V3[]): void => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; t.quad(c, a[i], a[j], b[j], b[i]); } };
  for (let i = 0; i < 4; i++) { const f = new Part(), o = [-1.12, 0, 1.12].map((x) => ({ x, w: 0.78, lo: 25.95, hi: 27.6 })); f.wall(L14.trim, -W, W, 25.2, 28.1, o, 0, 0.2); for (const c of o) f.casement(c, -0.05, L14.sash, 1, 0, GLASS); for (const x of [-1.86, -0.56, 0.56, 1.86]) f.box(m, x - 0.13, x + 0.13, 25.8, 27.75, 0, 0.09); f.box(m, -W - 0.05, W + 0.05, 25.6, 25.85, 0, 0.12); f.run([[-W - 0.22, 0], [W + 0.22, 0]], [[0, 27.75], [0.1, 27.8], [0.14, 27.95], [0.3, 28.08], [0.32, 28.24], [0, 28.32]], m); const a = (i * Math.PI) / 2; t.add(f, Math.sin(a) * W, 0, z + Math.cos(a) * W, a); }
  const roof = Array.from({ length: 12 }, (_, i): Pt2 => { const u = i / 11; return [W * 1.04 * Math.cos(u * 1.22) ** 0.82, 28.28 + 4.3 * u]; }); for (let i = 0; i < 11; i++) band('#807f7a', at(...roof[i]), at(...roof[i + 1])); t.detail(0.04, () => { for (let i = 1; i < 11; i++) for (const k of [0, 0.5]) { const r = roof[i][0] + (roof[i + 1][0] - roof[i][0]) * k, y = roof[i][1] + (roof[i + 1][1] - roof[i][1]) * k; band('#6d6c68', at(r + 0.025, y), at(r + 0.005, y + 0.035)); } });
  { const [r] = roof[11], y = 32.58; band('metal#6b6c69', at(r + 0.12, y - 0.08), at(r + 0.12, y + 0.12)); t.quad('metal#6b6c69', at(r + 0.12, y + 0.12)[0], at(r + 0.12, y + 0.12)[1], at(r + 0.12, y + 0.12)[2], at(r + 0.12, y + 0.12)[3]); t.limb('iron#3c3d3d', [0, y, z], [0, y + 1.7, z], 0.05, 0.02, 6); t.ball('metal#77786f', [0, y + 0.3, z], 0.13, 8); }
  // skylight in the slates of each side
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) { const f = new Part(), p = (u: number, y: number): V3 => { const i = roof.findIndex(([, v]) => v >= y), [c, e] = [roof[i - 1], roof[i]], r = c[0] + ((e[0] - c[0]) * (y - c[1])) / (e[1] - c[1]); return [u * (r / W), y, r + 0.05]; }; f.quad('metal#5d5f5e', p(-0.86, 29.0), p(0.86, 29.0), p(0.86, 30.5), p(-0.86, 30.5)); f.quad('glass#7f929a', ...([p(-0.76, 29.1), p(0.76, 29.1), p(0.76, 30.4), p(-0.76, 30.4)].map(([x, y, e]): V3 => [x, y, e + 0.02]) as [V3, V3, V3, V3])); t.add(f, 0, 0, z, a); }
  q.add(t, C, 0, 0);
});
/** where the two houses meet the wall steps back */
const step = from((q) => { q.box(m, 0, 0.62, -1, 0.2, 0, 0.05); });
export const bank: Pieces = { loewelSixteen: palace, loewelStep: step, loewelFourteen: wing(L14.front, L14.axes, 0, 'front'), loewelFourteenSide: wing(L14.side, L14.sides, -1, 'side'), loewelFourteenCorner: corner };
