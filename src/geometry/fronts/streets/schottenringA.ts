import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { curl, hang } from './boersegasseF';
import { leaves, letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, share } from './ringKit';
import { number } from './suedwestKit';

export const S = 'sring';

/** Schottenring 8 and 12, two white houses built as a pair on either side of no. 10. The heights are those of a photograph of all three, turned into the heights of each house by `Y`. The pieces stand on the plane z = 0 of their fronts, metres from the left end. */
const W = { wall: '#d2d3d2', trim: '#d9d9d7', field: '#c9cac9', sash: 'sash#dfe0dc', wood: 'sash#4a3128', dark: 'sash#26282a' } as const, T = W.trim;
type Height = (h: number) => number;

/** flat pilaster with a light capital in its own colour: rolls, or leaves under rolls */
export const ord = (q: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, leafy: boolean): void => {
  const h = w / 2, c = y1 - (leafy ? w * 1.15 : w * 0.5); q.box(m, x - h, x + h, y0, y1 - 0.05, 0, d); q.box(m, x - h - 0.05, x + h + 0.05, y0, y0 + 0.13, 0, d + 0.06); q.box(m, x - h - 0.025, x + h + 0.025, y0 + 0.13, y0 + 0.2, 0, d + 0.03); q.box(m, x - h - 0.07, x + h + 0.07, y1 - 0.06, y1, 0, d + 0.11); q.box(m, x - h - 0.02, x + h + 0.02, c - 0.04, c, 0, d + 0.025);
  q.detail(0.08, () => { for (const s of [-1, 1] as const) curl(q, x + s * w * 0.44, y1 - 0.06 - w * 0.23, d, w * 0.24, s, 0.08, 1.3, m); if (leafy) for (const [u, k] of [[-0.36, 0.5], [0, 0.78], [0.36, 0.5]]) leaf(q, m, [x + u * w, c], [x + u * w * 1.15, c + k * w], w * 0.36, d, 0.08, 0, true); else q.box(m, x - h * 0.6, x + h * 0.6, y1 - 0.06 - w * 0.34, y1 - 0.06, d, d + 0.045); });
};
/** level hood: plain field under a ledge that stands out by d */
export const lid = (q: Part, m: Mat, half: number, y0: number, y1: number, d: number): void => { q.box(m, -half, half, y0, y1 - 0.34, 0, 0.1); q.run([[-half, 0], [-half, 0.1], [half, 0.1], [half, 0]], [[0, y1 - 0.42], [0.05, y1 - 0.4], [0.08, y1 - 0.31], [d * 0.62, y1 - 0.27], [d * 0.66, y1 - 0.13], [d * 0.9, y1 - 0.05], [d * 0.92, y1], [-0.1, y1 + 0.03]], m); };
/** corner stones, long and short by turns; dir 1: they start at x, -1: they end there */
export const corner = (q: Part, m: Mat, x: number, dir: 1 | -1, spans: ReadonlyArray<readonly [number, number]>, long = 0.95, short = 0.62, d = 0.06, h0 = 0.42): void => { for (const [y0, y1] of spans) { const n = Math.round((y1 - y0) / h0), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? long : short; q.box(m, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y0 + k * h + 0.025, y0 + (k + 1) * h - 0.025, 0, d); } } };
/** arched pane of a shop: frame, bar where the arch springs, post, panel of wood below */
export const archPane = (q: Part, x: number, w: number, hi: number, m: Mat, glass: string, o: { kick?: number; post?: boolean; fan?: number; z?: number; band?: Mat } = {}): void => {
  const { kick = 0.75, post = true, fan = 0, z = -0.3, band } = o, s = hi - w / 2; q.pane({ x, w, lo: kick, hi, arch: true }, z, m, 1, 0, 0.09, glass); q.box(m, x - w / 2, x + w / 2, -0.4, kick, z - 0.02, z + 0.07); q.box(m, x - w / 2, x + w / 2, s - 0.06, s + 0.06, z, z + 0.09); if (post) q.box(m, x - 0.045, x + 0.045, kick, s, z, z + 0.08); if (band) q.box(band, x - w / 2, x + w / 2, s - 0.55, s + 0.05, z, z + 0.1);
  q.detail(0.06, () => { panel(q, m, x - w / 2 + 0.1, x + w / 2 - 0.1, 0.08, kick - 0.1, z + 0.07, 0.03, 0.05); if (fan) { q.arc(m, x, s, w * 0.2, w * 0.2 + 0.05, z, z + 0.06, 0, Math.PI, 8); for (let k = 1; k < fan; k++) { const a = (k / fan) * Math.PI, c = Math.cos(a), t = Math.sin(a), n = 0.025, r0 = w * 0.22, r1 = w * 0.49; q.prism(m, [[x + c * r0 + t * n, s + t * r0 - c * n], [x + c * r1 + t * n, s + t * r1 - c * n], [x + c * r1 - t * n, s + t * r1 + c * n], [x + c * r0 - t * n, s + t * r0 + c * n]], z, z + 0.055); } } });
};
/** balcony of stone on tall scrolls; `mid`: half width and depth of a part that steps forward */
export const gallery = (q: Part, m: Mat, x: number, half: number, y: number, h: number, d: number, on: readonly number[], posts: readonly number[], mid?: readonly [number, number], drop = 0.95): void => {
  const o: Pt2[] = (mid ? [[-half, 0], [-half, d], [-mid[0], d], [-mid[0], mid[1]], [mid[0], mid[1]], [mid[0], d], [half, d], [half, 0]] : [[-half, 0], [-half, d], [half, d], [half, 0]]).map(([u, v]): Pt2 => [x + u, v]);
  q.box(m, x - half + 0.01, x + half - 0.01, y - 0.4, y, 0, d - 0.02, false); if (mid) q.box(m, x - mid[0] + 0.01, x + mid[0] - 0.01, y - 0.4, y, d - 0.05, mid[1] - 0.02); q.run(o, [[-0.03, y - 0.42], [0.02, y - 0.38], [0.04, y - 0.26], [0.14, y - 0.17], [0.18, y - 0.07], [0.18, y], [-0.1, y + 0.015]], m);
  const deep = (u: number): number => (mid && Math.abs(u) <= mid[0] + 0.01 ? mid[1] : d);
  for (const u of on) { const e = deep(u); stamp(q, `sr hold ${m}${e}${drop}`, x + u, y - 0.42, 0, (t) => { scroll(t, m, 0, -drop, 0, 0, e * 0.82, 0.4); t.box(m, -0.27, 0.27, -0.1, 0, 0, e * 0.88); t.detail(0.1, () => { for (const s of [-1, 1] as const) t.box(m, s * 0.1 - 0.035, s * 0.1 + 0.035, -drop * 0.8, -0.1, 0, e * 0.6); leaf(t, m, [0, -drop - 0.02], [0, -drop - 0.3], 0.3, 0, 0.12, 0, true); }); }); }
  const w = 0.42; for (const u of posts) { const e = deep(u), c = x + (Math.abs(u) > half - 0.3 ? Math.sign(u) * (half - w / 2 - 0.02) : u); q.box(m, c - w / 2, c + w / 2, y, y + h - 0.08, e - 0.36, e - 0.02); q.box(m, c - w / 2 - 0.05, c + w / 2 + 0.05, y + h - 0.09, y + h + 0.03, e - 0.42, e + 0.04); }
  const ps = [...posts].sort((a, b) => a - b); for (let i = 0; i + 1 < ps.length; i++) { const e = Math.min(deep(ps[i]), deep((ps[i] + ps[i + 1]) / 2)); q.balustrade(m, x + ps[i] + 0.2, x + ps[i + 1] - 0.2, y, h * 0.97, e - 0.19, 0.27, 0.2); } for (const s of [-1, 1]) q.on(s < 0 ? [x - half + 0.02, 0] : [x + half - 0.02, d - 0.36], s < 0 ? [x - half + 0.02, d - 0.36] : [x + half - 0.02, 0], (t, l) => t.balustrade(m, 0, l, y, h * 0.97, -0.19, 0.27, 0.2));
};

/** four storeys of one axis of the pair */
const axis = (q: Part, k: string, Y: Height, xs: readonly number[]): void => { for (const x of xs) stamp(q, `sr white ${k}`, x, 0, 0, (t) => {
  panel(t, T, -0.72, 0.72, Y(6.95), Y(9.3) + 0.12, 0, 0.12, 0.05); t.box(T, -0.8, 0.8, Y(9.3) + 0.12, Y(9.3) + 0.2, 0, 0.08); for (const s of [-1, 1]) t.box(T, s * 0.86 - 0.1, s * 0.86 + 0.1, Y(6.5), Y(6.86), 0, 0.045);
  // ionic storey
  const a = 0.8; for (const s of [-1, 1]) { t.box(T, s * a - 0.23, s * a + 0.23, Y(10.3), Y(11.42), 0, 0.12); t.box(T, s * a - 0.27, s * a + 0.27, Y(11.42), Y(11.52), 0, 0.17); ord(t, T, s * a, 0.32, Y(11.52), Y(14.08), 0.12, false); t.box(T, s * 0.585 - 0.06, s * 0.585 + 0.06, Y(11.52), Y(13.86), 0, 0.045); } t.box(T, -0.66, 0.66, Y(11.44), Y(11.54), 0, 0.07); t.box(T, -0.64, 0.64, Y(13.75), Y(13.86), 0, 0.05); t.box(T, -0.64, 0.64, Y(13.86), Y(13.95), 0, 0.08); lid(t, T, 1.02, Y(14.08), Y(14.92), 0.42);
  // storey with leaf capitals, disc between scrolls under the window
  for (const s of [-1, 1]) { t.box(T, s * a - 0.21, s * a + 0.21, Y(14.94), Y(15.84), 0, 0.12); ord(t, T, s * a, 0.28, Y(15.94), Y(18.36), 0.11, true); t.box(T, s * 0.56 - 0.055, s * 0.56 + 0.055, Y(15.94), Y(18.12), 0, 0.045); } t.run([[-1.03, 0], [-1.03, 0.12], [1.03, 0.12], [1.03, 0]], [[0, Y(15.8)], [0.04, Y(15.83)], [0.09, Y(15.9)], [0.09, Y(15.95)], [-0.12, Y(15.97)]], T); t.box(T, -0.61, 0.61, Y(18.02), Y(18.12), 0, 0.05); t.box(T, -0.61, 0.61, Y(18.12), Y(18.2), 0, 0.08); lid(t, T, 0.98, Y(18.36), Y(19.2), 0.4);
  t.detail(0.09, () => { const y = Y(15.38); t.arc(T, 0, y, 0.12, 0.2, 0, 0.06, 0, Math.PI * 2, 14); t.ball(T, [0, y, 0.01], [0.07, 0.07, 0.05], 6); for (const s of [-1, 1] as const) { curl(t, s * 0.31, y + 0.05, 0, 0.12, s, 0.05, 1.3, T); curl(t, s * 0.46, y - 0.05, 0, 0.11, -s as 1 | -1, 0.05, 1.2, T); leaf(t, T, [s * 0.2, y - 0.14], [s * 0.4, y - 0.16], 0.08, 0, 0.04, 0, true); } });
  // top storey: frame and two flat pilasters
  panel(t, T, -0.54, 0.54, Y(20.18), Y(22.2) + 0.1, 0, 0.1, 0.05); for (const s of [-1, 1]) { const u = s * 0.86; t.box(T, u - 0.17, u + 0.17, Y(20.1), Y(22.78), 0, 0.1); t.box(T, u - 0.22, u + 0.22, Y(20.05), Y(20.05) + 0.2, 0, 0.16); t.box(T, u - 0.2, u + 0.2, Y(22.62), Y(22.68), 0, 0.13); t.box(T, u - 0.23, u + 0.23, Y(22.78), Y(22.92), 0, 0.17); }
}); };
/** shallow round niche of the top storey */
const niche = (q: Part, x: number, Y: Height): void => { const s = Y(21.9); q.arc(T, x, s, 0.42, 0.52, 0, 0.06, 0, Math.PI, 12); q.arc(W.field, x, s, 0, 0.42, 0, 0.008, 0, Math.PI, 12); q.box(W.field, x - 0.42, x + 0.42, Y(20.2), s, 0, 0.008); for (const e of [-1, 1]) { q.box(T, x + e * 0.47 - 0.05, x + e * 0.47 + 0.05, Y(20.15), s, 0, 0.06); q.box(T, x + e * 0.47 - 0.08, x + e * 0.47 + 0.08, s - 0.05, s + 0.03, 0, 0.09); } };
const spans = (Y: Height, k: number): Array<[number, number]> => [[0.3, Y(6.1)], [Y(6.62), Y(9.68)], [Y(10.42), Y(19.82)]].slice(k) as Array<[number, number]>;
const Y8: Height = (h) => 1.02 * h - 0.61, Y12: Height = (h) => 1.054 * h + 0.195;
const upper = (Y: Height, top: number): Pick<FrontPlan, 'rows'>['rows'] => [none,
  { y: [Y(6.35), Y(10.05)], lo: Y(6.95), hi: Y(9.3), w: 1.2, face: 'rough', course: 0.41, len: 0.95, deep: 0.035, frame: 0, sill: false, sash: [2, 1] },
  { y: [Y(10.05), Y(14.92)], lo: Y(11.55), hi: Y(13.75), w: 1.05, face: 'joints', course: 0.42, len: 9, frame: 0, sill: false, sash: [2, 1] },
  { y: [Y(14.92), Y(19.95)], lo: Y(15.98), hi: Y(18.02), w: 1.0, face: 'joints', course: 0.42, len: 9, frame: 0, sill: false, sash: [2, 1] },
  { y: [Y(19.95), top], lo: Y(20.22), hi: Y(22.2), w: 0.9, frame: 0, sill: false, sash: [2, 1] }];
const ledges = (Y: Height, top: number): FrontPlan['members'] => [
  { is: 'cornice', y: [Y(6.1), Y(6.55)], d: 0.3, under: 'none' }, { is: 'belt', y: [Y(6.84), Y(6.97)], d: 0.08 }, { is: 'belt', y: [Y(9.55), Y(9.66)], d: 0.05 }, { is: 'cornice', y: [Y(9.75), Y(10.35)], d: 0.45, under: 'none' }, { is: 'cornice', y: [Y(19.72), Y(20.08)], d: 0.28, under: 'none' }, { is: 'cornice', y: [Y(23.02), top], d: 0.98, under: 'corbels', step: 0.66, roof: 'metal#6d7273' }];

// no. 8: 27.27 m on the Ring, 0.69 of cut corner, 21.41 in Heßgasse
const L8 = 27.27, K8 = 0.69, H8 = 21.41, X8 = Array.from({ length: 9 }, (_, i) => 2.18 + i * 2.815), Z8 = [3.2, 7.3, 10.0, 12.65, 15.35, 18.2];
const G = { wall: W.wall, trim: T, course: 0.43, len: 99, deep: 0.04 }, arch = (x: number, w: number, hi: number): Hole => ({ x, w, lo: 0, hi, as: 'none', open: true, arch: true, ring: 0.05, wedge: 0.55, half: 1.36 });
const no8A = base([{ ...G, foot: [0.42, 0.03, W.field], top: Y8(6.35), a: 0, b: L8, holes: X8.map((x, i): Hole => (i === 4 ? { x, w: 1.6, lo: 0, hi: 4.05, as: 'door', m: W.wood, arch: true, light: 'glass', ring: 0.05, out: 0.03, wedge: 0.55, half: 1.36 } : arch(x, 1.6, 4.05))) }], (q) => {
  for (const [i, x] of X8.entries()) if (i !== 4) archPane(q, x, 1.6, 4.05, W.wood, i > 5 ? '#2f5a50' : '#3b4644'); axis(q, '8', Y8, X8); corner(q, T, L8, -1, spans(Y8, 1));
  const c = X8[4]; gallery(q, T, c, 5.55, Y8(6.58), 0.96, 1.15, [-5.1, -1.77, 1.77, 5.1], [-5.55, -1.77, 1.77, 5.55]); gallery(q, T, c, 5.25, Y8(10.42), 0.96, 0.95, [-4.95, -1.77, 1.77, 4.95], [-5.25, -1.8, 1.8, 5.25], [2.03, 1.3]);
  { const u = c - 1.0, y = Y8(6.9); q.limb('sash#d9d6cf', [u, y, 1.0], [u, y + 2.1, 2.5], 0.03, 0.022, 6); q.on([u, 1.35], [u, 2.45], (t) => { for (const z of [-0.012, 0.012]) t.prism('#dcdbd7', [[0.05, y - 0.35], [0.95, y - 0.1], [1.05, y + 1.98], [0.0, y + 0.5]], z - 0.005, z + 0.005); t.arc('#a8322f', 0.55, y + 0.5, 0, 0.3, -0.022, 0.022, 0, Math.PI * 2, 14); }); }
  number(q, c, Y8(5.35), '8', '#26345c', 0.05); bluePlate(q, L8 - 1.35, Y8(5.6), 0.05, 'Schottenring', '8'); q.box('metal#33383a', c - 1.42, c - 1.02, 1.5, 1.85, 0.04, 0.07); q.box('metal#8b7d58', c + 1.0, c + 1.4, 1.35, 1.95, 0.04, 0.07);
});
const no8K = base([{ ...G, foot: [0.42, 0.03, W.field], top: Y8(6.35), a: 0, b: K8, holes: [] }], (q) => { for (const [a, b] of spans(Y8, 1)) { const n = Math.round((b - a) / 0.42), h = (b - a) / n; for (let k = 0; k < n; k++) q.box(T, 0, K8, a + k * h + 0.025, a + (k + 1) * h - 0.025, 0, 0.06); } q.box(T, 0.03, K8 - 0.03, Y8(20.05), Y8(22.92), 0, 0.1); });
const no8B = base([{ ...G, foot: [0.42, 0.03, W.field], top: Y8(6.35), a: 0, b: H8, holes: Z8.map((x, i) => arch(x, i === 5 ? 1.45 : 1.3, i === 5 ? 3.85 : 3.95)) }], (q) => {
  for (const [i, x] of Z8.entries()) if (i < 5) archPane(q, x, 1.3, 3.95, W.wood, i ? '#3a4745' : '#2f5a50'); else { q.box('#8f9190', x - 0.725, x + 0.725, -0.4, 3.85, -0.34, -0.3); leaves(q, 'sash#b9bbb8', x, 1.45, -0.05, 2.9, -0.29); }
  axis(q, '8', Y8, Z8); corner(q, T, 0, 1, spans(Y8, 1)); corner(q, T, 5.0, 1, spans(Y8, 2), 0.72, 0.5); corner(q, T, H8, -1, spans(Y8, 2), 0.72, 0.5); bluePlate(q, 1.0, Y8(5.6), 0.05, 'Heßgasse', '6'); q.box('metal#33383a', 16.55, 16.9, 1.5, 1.95, 0.04, 0.08);
});
// no. 12: 27.11 m on the Ring, 0.85 of cut corner, 21.5 in Hohenstaufengasse whose right end is the corner
const LT = 27.11, KT = 0.85, HT = 21.5, XT = Array.from({ length: 9 }, (_, i) => 2.35 + i * 2.84), ZT = [2.35, 5.2, 8.1, 10.9, 13.75, 17.8];
const GT = { wall: W.wall, trim: T, course: 0.5, len: 1.9, deep: 0.022, foot: [0.35, 0.02, W.field] as [number, number, Mat] }, AT = [[3.3, 2.2], [6.65, 1.5], [9.55, 1.65], [12.2, 1.45], [15.1, 1.45], [17.95, 1.35], [20.75, 1.35]] as const, BT = [[2.5, 1.4], [6.4, 0.95], [9.2, 0.95], [11.9, 0.95], [17.4, 1.5]] as const;
const hole = ([x, w]: readonly [number, number], hi: number): Hole => ({ x, w, lo: 0, hi, as: 'none', open: true, arch: true, ring: 0.02, wedge: 0.95, half: 1.35 });
const lampOf = (q: Part, x: number, y: number): void => stamp(q, 'sr lamp', x, y, 0, (t) => { t.box('metal#9b9c9a', -0.05, 0.05, -0.06, 0.06, 0, 0.14); t.lathe('metal#a9aaa7', [[0.0, -0.18], [0.08, -0.18], [0.08, 0.16], [0, 0.16]], 0, 0.2, 8); });
const no12A = base([{ ...GT, top: Y12(6.35), a: 0, b: LT, holes: [...AT.map((a) => hole(a, a[1] > 2 ? 5.35 : 5.2)), { x: 24.35, w: 3.0, lo: 0, hi: 3.3, as: 'none', open: true, ring: 0.02 }] }], (q) => {
  for (const [i, [x, w]] of AT.entries()) if (i !== 4) archPane(q, x, w, i ? 5.2 : 5.35, W.dark, '#4b5354', { kick: 0.35, post: i < 3, band: '#1f2122' }); else { archPane(q, x, w, 5.2, W.dark, '#3f4748', { kick: 0.05, band: '#26282a' }); q.box('#2b2d2e', x - 1.25, x + 1.25, 3.3, 3.42, 0, 1.0); for (const s of [-1, 1]) q.box('#d9dad7', x + s * 1.2 - 0.32, x + s * 1.2 + 0.32, 1.35, 2.7, 0.03, 0.06); q.box('#8c3a33', x + 1.0, x + 1.4, 2.35, 2.55, 0.06, 0.065); }
  for (const i of [2, 6]) letters(q, '#dddedb', 'vitra.', AT[i][0], 4.18, 0.3, -0.19, 1.0, 0.004, false); q.box('#1d1f20', 1.32, 1.9, 4.1, 4.68, 0.02, 0.75); letters(q, '#dddedb', 'vitra.', 1.61, 4.34, 0.17, 0.752, 0.5, 0, false);
  const x = 24.35; q.box('metal#a4a7a8', x - 1.5, x + 1.5, -0.4, 3.3, -0.32, -0.28); q.detail(0.08, () => { for (const u of [-0.75, 0, 0.75]) q.box('metal#8d9092', x + u - 0.02, x + u + 0.02, 0, 3.28, -0.28, -0.25); q.box('#c9cac8', x - 1.2, x - 0.95, 1.7, 2.0, -0.28, -0.27); q.box('metal#8d9092', x - 1.5, x + 1.5, 2.55, 2.61, -0.28, -0.24); });
  axis(q, '12', Y12, XT); corner(q, T, 0, 1, spans(Y12, 1)); for (const u of [1.0, 5.0, 8.1, 10.9, 13.65, 16.5, 19.35, 22.3]) lampOf(q, u, 5.75); for (const u of [3.75, 9.45, 15.1, 20.8]) lampOf(q, u, Y12(10.65)); bluePlate(q, 26.4, 4.4, 0.03, 'Schottenring', '12');
});
const no12K = base([{ ...GT, top: Y12(6.35), a: 0, b: KT, holes: [] }], (q) => { for (const [a, b] of spans(Y12, 1)) { const n = Math.round((b - a) / 0.42), h = (b - a) / n; for (let k = 0; k < n; k++) q.box(T, 0, KT, a + k * h + 0.025, a + (k + 1) * h - 0.025, 0, 0.06); } q.box(T, 0.03, KT - 0.03, Y12(20.05), Y12(22.92), 0, 0.1); });
const no12B = base([{ ...GT, top: Y12(6.35), a: 0, b: HT, holes: BT.map((a) => hole(a, a[1] > 1.2 ? 5.1 : 4.6)) }], (q) => {
  for (const [x, w] of BT) archPane(q, x, w, w > 1.2 ? 5.1 : 4.6, W.dark, '#454d4e', { kick: 0.35, post: w > 1.2, band: '#1f2122' }); axis(q, '12', Y12, ZT); corner(q, T, HT, -1, spans(Y12, 1)); corner(q, T, 0, 1, spans(Y12, 2), 0.72, 0.5); corner(q, T, 16.05, -1, spans(Y12, 2), 0.72, 0.5); for (const u of [15.75, HT - 1.35]) niche(q, u, Y12);
  q.box('#1d1f20', 18.35, 19.3, 3.35, 4.05, 0.02, 0.12); letters(q, '#dddedb', 'vitra.', 18.82, 3.68, 0.28, 0.122, 0.8, 0, false); for (const u of [4.4, 7.8, 10.6, 14.6, 19.6]) lampOf(q, u, 5.75); bluePlate(q, 20.6, 5.2, 0.03, 'Hohenstaufengasse', '17', 1.2);
});
const N8: FrontPlan = { house: 'context-1582', photos: ['commons:Schottenring 8, Vienna 01.jpg'], shop: -1, open: true, top: 24.19, wall: W.wall, trim: T, rough: W.wall, sashes: W.sash, lines: [{ edges: [0], at: share(X8, L8) }, { edges: [1], at: [] }, { edges: [2], at: share(Z8, H8) }], rows: upper(Y8, 24.19), members: [...placed(S, [['No8A', 0], ['No8K', 1], ['No8B', 2]]), ...ledges(Y8, 24.19)] };
const N12: FrontPlan = { house: 'context-1526', photos: ['commons:Schottenring 12, Vienna 01.jpg'], shop: -1, open: true, top: 25.82, wall: W.wall, trim: T, rough: W.wall, sashes: W.sash, lines: [{ edges: [5], at: share(ZT, HT) }, { edges: [6], at: [] }, { edges: [0], at: share(XT, LT) }], rows: upper(Y12, 25.82), members: [...placed(S, [['No12B', 0], ['No12K', 1], ['No12A', 2]]), ...ledges(Y12, 25.82)] };

// ---------------------------------------------------------------- no. 10

/** Schottenring 10: cream house of seven axes with a portico of four fluted posts, a loggia over it and a terrace on top */
const C = { wall: '#d3cdbc', trim: '#dad4c4', field: '#c5bfae', rough: '#cec8b6', sash: 'sash#4a3229', wood: 'sash#45291f' } as const, U = C.trim, L10 = 22.78, X10 = Array.from({ length: 7 }, (_, i) => 2.41 + i * 2.997), M = X10[3];
/** square post with flutes on three sides; `rolls`: ionic capital */
const post = (q: Part, x: number, z: number, w: number, y0: number, y1: number, rolls: boolean): void => stamp(q, `sr post ${w}${y0}${rolls}`, x, 0, z, (t) => {
  const h = w / 2, c = y1 - (rolls ? 0.52 : 0.24); t.box(U, -h - 0.1, h + 0.1, y0, y0 + 0.24, -h - 0.1, h + 0.1); t.box(U, -h - 0.05, h + 0.05, y0 + 0.24, y0 + 0.36, -h - 0.05, h + 0.05, true); t.box(U, -h + 0.035, h - 0.035, y0 + 0.36, c, -h + 0.035, h - 0.035, true); t.box(U, -h - 0.04, h + 0.04, c - 0.07, c, -h - 0.04, h + 0.04, true); t.box(U, -h - 0.02, h + 0.02, c, y1 - 0.1, -h - 0.02, h + 0.02); t.box(U, -h - 0.12, h + 0.12, y1 - 0.12, y1, -h - 0.12, h + 0.12, true);
  const n = 5, g = w / n; const ribs = (p: Part): void => { for (let k = 0; k <= n; k++) p.box(U, Math.max(0, k * g - 0.035), Math.min(w, k * g + 0.035), y0 + 0.42, c - 0.12, -0.036, 0); }; t.detail(0.07, () => { t.on([-h, h], [h, h], ribs); t.on([-h, -h], [-h, h], ribs); t.on([h, h], [h, -h], ribs); });
  if (rolls) t.detail(0.1, () => { for (const s of [-1, 1] as const) { curl(t, s * (h - 0.02), y1 - 0.32, h + 0.02, 0.19, s, 0.1, 1.5, U); t.box(U, s * h - 0.1, s * h + 0.1, y1 - 0.4, y1 - 0.24, -h, h + 0.02); } hang(t, -h * 0.55, h * 0.55, y1 - 0.2, h + 0.03, 0.1, 0.05, U); leaf(t, U, [0, y1 - 0.46], [0, y1 - 0.16], 0.24, h + 0.02, 0.07, 0, true); });
});
/** half round fluted column before a wall */
const half = (q: Part, x: number, y0: number, y1: number): void => { const z = 0.1; q.lathe(U, [[0.23, y0], [0.23, y0 + 0.08], [0.19, y0 + 0.13], [0.21, y0 + 0.19], [0.165, y0 + 0.24], [0.165, y0 + 0.9], [0.142, y1 - 0.32], [0.17, y1 - 0.29], [0.15, y1 - 0.25]], x, z, 12); q.box(U, x - 0.15, x + 0.15, y1 - 0.26, y1 - 0.06, 0, z + 0.13); q.box(U, x - 0.24, x + 0.24, y1 - 0.07, y1, 0, z + 0.2); q.detail(0.08, () => { for (const s of [-1, 1] as const) curl(q, x + s * 0.17, y1 - 0.2, z + 0.12, 0.115, s, 0.07, 1.4, U); }); };
const cream = (q: Part, x: number): void => stamp(q, 'sr cream', x, 0, 0, (t) => {
  panel(t, U, -0.64, 0.64, 6.33, 8.42, 0, 0.1, 0.04);
  // columns, balusters between their posts, level hood
  for (const s of [-1, 1]) { const u = s * 0.83; t.box(U, u - 0.24, u + 0.24, 9.42, 10.42, 0, 0.3); t.box(U, u - 0.28, u + 0.28, 10.42, 10.52, 0, 0.36); half(t, u, 10.52, 13.2); } t.balustrade(U, -0.58, 0.58, 9.45, 1.02, 0.13, 0.24, 0.17); panel(t, U, -0.65, 0.65, 10.56, 13.14, 0, 0.08, 0.05); lid(t, U, 1.08, 13.2, 14.24, 0.5);
  // balusters, frame, scrolls that carry a gable, garland
  for (const s of [-1, 1]) { t.box(U, s * 0.82 - 0.26, s * 0.82 + 0.26, 14.3, 15.12, 0, 0.17); scroll(t, U, s * 0.85, 17.2, 18.12, 0, 0.34, 0.2); t.detail(0.08, () => leaf(t, U, [s * 0.85, 17.22], [s * 0.85, 16.85], 0.18, 0, 0.09, 0, true)); t.box(U, s * 0.68 - 0.07, s * 0.68 + 0.07, 15.28, 17.6, 0, 0.09); } t.balustrade(U, -0.56, 0.56, 14.3, 0.86, 0.09, 0.2, 0.13); t.run([[-1.08, 0], [-1.08, 0.17], [1.08, 0.17], [1.08, 0]], [[0, 15.1], [0.04, 15.13], [0.1, 15.22], [0.1, 15.29], [-0.17, 15.31]], U); t.box(U, -0.75, 0.75, 17.5, 17.62, 0, 0.09); t.box(U, -0.74, 0.74, 17.62, 18.12, 0, 0.05); t.detail(0.08, () => { for (const s of [-1, 1]) hang(t, s < 0 ? -0.62 : 0.04, s < 0 ? -0.04 : 0.62, 17.95, 0.06, 0.14, 0.055, U); });
  const e = 1.15, y = 18.36, r = 0.5, d = 0.46; t.run([[-e + 0.06, 0], [e - 0.06, 0]], [[0, y - 0.24], [d * 0.55, y - 0.22], [d * 0.62, y - 0.13], [d, y - 0.08], [d, y], [0, y + 0.02]], U); for (const s of [-1, 1]) { const o: Pt2[] = [[s * e, y], [s * e, y + 0.14], [0, y + r + 0.14], [0, y + r]]; t.prism(U, s > 0 ? o : o.reverse(), 0, d + 0.04); } t.prism(C.field, [[-e + 0.1, y], [e - 0.1, y], [0, y + r]], 0, 0.1);
  // top storey
  panel(t, U, -0.62, 0.62, 19.92, 21.98, 0, 0.13, 0.08); t.box(U, -0.6, 0.6, 21.98, 22.2, 0, 0.05); for (const s of [-1, 1]) scroll(t, U, s * 0.72, 21.95, 22.28, 0, 0.26, 0.13); t.run([[-0.9, 0], [0.9, 0]], [[0, 22.22], [0.1, 22.26], [0.26, 22.34], [0.4, 22.42], [0.42, 22.54], [0, 22.58]], U);
});
/** frieze: holes to the loft with garlands between them */
const frieze = (q: Part): void => { const n = 14, w = L10 / n; for (let k = 0; k <= n; k++) { const x = Math.min(L10 - 0.3, Math.max(0.3, k * w)); q.arc(U, x, 23.68, 0.12, 0.2, 0, 0.05, 0, Math.PI * 2, 12); q.arc('#33302b', x, 23.68, 0, 0.12, 0, 0.012, 0, Math.PI * 2, 10); } q.detail(0.08, () => { for (let k = 0; k < n; k++) for (const s of [0, 1]) hang(q, k * w + 0.26 + s * (w / 2 - 0.22), k * w + (s ? w - 0.26 : w / 2 - 0.04), 23.86, 0.02, 0.24, 0.075, U); }); };
/** parapet of balusters between eight posts on the main cornice */
const parapet = (q: Part): void => { const y = 25.2, z = 0.32, xs = [0.55, ...Array.from({ length: 6 }, (_, i) => X10[i] + 1.5), L10 - 0.55]; q.box(U, 0.1, L10 - 0.1, y - 0.1, y + 0.3, z - 0.45, z); q.box(U, 0.1, L10 - 0.1, y + 1.42, y + 1.58, z - 0.4, z - 0.02); for (const x of xs) { q.box(U, x - 0.36, x + 0.36, y + 0.3, y + 1.6, z - 0.46, z + 0.03); q.box(U, x - 0.42, x + 0.42, y + 1.6, y + 1.72, z - 0.52, z + 0.09); } for (let i = 0; i < 7; i++) q.balustrade(U, xs[i] + 0.38, xs[i + 1] - 0.38, y + 0.3, 1.18, z - 0.2, 0.31, 0.2); };
const WAY = { x: M, w: 2.48, lo: 0, hi: 4.72, as: 'door', m: C.wood, arch: true, light: 'glass', ring: 0.2, out: 0.09, wedge: 0.42 } as Hole;
const no10 = base([{ wall: C.wall, trim: U, rough: C.rough, course: 0.42, len: 1.05, deep: 0.05, foot: [0.38, 0.05, C.field], top: 5.75, a: 0, b: L10, holes: [WAY, ...[0, 1, 2, 4, 5, 6].map((i): Hole => ({ x: X10[i], w: i === 2 || i === 4 ? 1.42 : 1.72, lo: 0, hi: 4.28, as: 'none', open: true, arch: true, ring: 0.2, wedge: 0.6, half: 1.45 }))] }], (q) => {
  for (const i of [0, 1, 2, 4, 5, 6]) { const x = X10[i], w = i === 2 || i === 4 ? 1.42 : 1.72, s = 4.28 - w / 2; q.arc(U, x, s, w / 2, w / 2 + 0.18, 0, 0.07, 0, Math.PI, 16); for (const e of [-1, 1]) q.box(U, x + e * (w / 2 + 0.09) - 0.09, x + e * (w / 2 + 0.09) + 0.09, 0, s, 0, 0.07); archPane(q, x, w, 4.28, C.wood, i > 3 ? '#4a4438' : '#47505a', { kick: 0.6, post: i === 5, fan: 5, band: '#2a2322' }); if (i < 3) q.box('#a5262b', x - w / 2, x + w / 2, s - 0.68, s - 0.55, -0.3, -0.18); else letters(q, '#c9ad72', i === 4 ? 'KUNST' : i === 5 ? 'GALERIE' : 'SZAAL', x, s - 0.24, 0.24, -0.198, w - 0.25, 0.004); }
  q.box('#2b4a8c', X10[0] - 0.7, X10[0] - 0.1, 0.7, 2.6, -0.3, -0.1); q.box('#20262c', X10[0] - 0.58, X10[0] - 0.22, 1.35, 1.8, -0.1, -0.09); letters(q, '#c9d2e4', 'DenizBank', X10[0], 3.18, 0.24, -0.198, 1.5, 0.004, false);
  for (const x of X10) cream(q, x); frieze(q); parapet(q); for (const [x, dir] of [[0, 1], [L10, -1]] as const) corner(q, C.wall, x, dir, [[9.75, 19.42], [19.95, 23.1]], 0.98, 0.66, 0.06, 0.41);
  // portico, loggia and terrace
  const E = 4.95, D = 1.48, z = D - 0.5, us = [-4.4, -1.76, 1.76, 4.4]; q.box(C.field, M - E - 0.1, M + E + 0.1, -0.4, 0.06, 0, D + 0.1);
  for (const u of us) { post(q, M + u, z, 0.72, 0.05, 5.07, true); post(q, M + u, z, 0.66, 6.36, 9.02, false); ord(q, U, M + u, 0.6, 6.36, 9.02, 0.1, false); }
  const o = (e: number, d: number): Pt2[] => [[M - e, 0], [M - e, d], [M + e, d], [M + e, 0]]; q.box(U, M - E + 0.02, M + E - 0.02, 5.07, 6.3, 0, D - 0.02); q.run(o(E, D), [[-0.04, 5.07], [-0.04, 5.3], [0, 5.32], [0, 5.62], [0.05, 5.66], [0.08, 5.94], [0.24, 6.02], [0.32, 6.22], [0.32, 6.34], [-0.1, 6.37]], U); q.on([M - E, D], [M + E, D], (t, l) => t.dentils(U, 0, l, 5.7, 5.88, 0.04, 0.16, 0.2)); for (const s of [-1, 1]) q.on(s < 0 ? [M - E, 0] : [M + E, D], s < 0 ? [M - E, D] : [M + E, 0], (t, l) => t.dentils(U, 0, l, 5.7, 5.88, 0.04, 0.16, 0.2));
  q.box(U, M - E + 0.07, M + E - 0.07, 9.02, 9.6, 0, D - 0.06); q.run(o(E - 0.05, D - 0.04), [[-0.02, 9.02], [-0.02, 9.2], [0.02, 9.22], [0.02, 9.38], [0.1, 9.42], [0.1, 9.48], [0.26, 9.56], [0.3, 9.72], [-0.1, 9.75]], U); q.on([M - E, D], [M + E, D], (t, l) => t.dentils(U, 0.1, l - 0.1, 9.38, 9.48, -0.04, 0.09, 0.13));
  for (const u of us) { const c = M + u + (Math.abs(u) > 3 ? Math.sign(u) * 0.12 : 0); q.box(U, c - 0.3, c + 0.3, 9.72, 10.54, D - 0.48, D - 0.06); q.box(U, c - 0.35, c + 0.35, 10.54, 10.66, D - 0.53, D - 0.01); } for (let i = 0; i < 3; i++) q.balustrade(U, M + us[i] + 0.32, M + us[i + 1] - 0.32, 9.72, 0.88, D - 0.27, 0.27, 0.2); for (const s of [-1, 1]) q.on(s < 0 ? [M - E + 0.14, 0] : [M + E - 0.14, D - 0.48], s < 0 ? [M - E + 0.14, D - 0.48] : [M + E - 0.14, 0], (t, l) => t.balustrade(U, 0, l, 9.72, 0.88, -0.2, 0.27, 0.2));
  for (let i = 0; i < 3; i++) { q.box('iron#2b2624', M + us[i] + 0.4, M + us[i + 1] - 0.4, 6.82, 6.86, D - 0.52, D - 0.48); q.detail(0.03, () => { const a = M + us[i] + 0.4, b = M + us[i + 1] - 0.4, n = Math.round((b - a) / 0.9); for (let k = 1; k < n; k++) q.box('iron#2b2624', a + ((b - a) * k) / n - 0.012, a + ((b - a) * k) / n + 0.012, 6.36, 6.84, D - 0.512, D - 0.488); }); }
  for (const x of [X10[0], X10[1], X10[5], X10[6]]) q.box('iron#2b2624', x - 0.56, x + 0.56, 6.78, 6.82, 0.02, 0.05);
  number(q, M, 3.62, '10', '#26345c', -0.12); q.arc('#d8d5cd', M + 0.15, 5.72, 0.2, 0.31, D + 0.1, D + 0.38, 0, Math.PI * 2, 16); q.arc('#b98f3a', M + 0.15, 5.72, 0, 0.21, D + 0.1, D + 0.375, 0, Math.PI * 2, 12); q.arc('#6c2440', M + 0.15, 5.72, 0.31, 0.33, D + 0.1, D + 0.37, 0, Math.PI * 2, 16);
  bluePlate(q, L10 - 0.75, 4.7, 0.06, 'Schottenring', '10');
});
const N10: FrontPlan = {
  house: 'context-1599', photos: ['commons:Schottenring 10, Vienna 01.jpg'], shop: -1, open: true, top: 25.17, wall: C.wall, trim: U, rough: C.rough, sashes: C.sash, lines: [{ edges: [0], at: share(X10, L10) }],
  rows: [none, { y: [5.75, 9.4], lo: 6.36, hi: 8.31, w: 1.06, face: 'rough', course: 0.4, len: 1.0, deep: 0.05, frame: 0, sill: false, sash: [2, 0], bays: { '3': { w: 2.07, sash: [4, 0] } } }, { y: [9.4, 14.26], lo: 10.6, hi: 13.03, w: 1.13, face: 'joints', course: 0.41, len: 9, frame: 0, sill: false, sash: [2, 1] }, { y: [14.26, 19.6], lo: 15.32, hi: 17.47, w: 1.05, face: 'joints', course: 0.41, len: 9, frame: 0, sill: false, sash: [2, 1] }, { y: [19.6, 25.17], lo: 19.98, hi: 21.86, w: 0.98, face: 'joints', course: 0.41, len: 9, frame: 0, sill: false, sash: [2, 1] }],
  members: [...placed(S, [['No10', 0]]), { is: 'cornice', y: [5.35, 6.3], d: 0.36, under: 'teeth' }, { is: 'cornice', y: [9.0, 9.48], d: 0.34, under: 'teeth' }, { is: 'cornice', y: [19.45, 19.9], d: 0.24, under: 'teeth' }, { is: 'belt', y: [23.12, 23.26], d: 0.07 }, { is: 'cornice', y: [24.15, 25.17], d: 0.92, under: 'corbels', step: 0.6, roof: 'metal#8b8f8c' }],
};
export const frontsA: FrontPlan[] = [N8, N10, N12];
export const ringA: Pieces = { sringNo8A: no8A, sringNo8K: no8K, sringNo8B: no8B, sringNo10: no10, sringNo12A: no12A, sringNo12K: no12K, sringNo12B: no12B };
