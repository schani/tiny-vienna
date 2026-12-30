import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, atlant, bay, consoles, courses, depth, house, namePlate, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { quoin } from './ringPieces';
import { column, deck, leafCap, parapet, pier, stoneBalcony, type Dress } from './textilKit';

/**
 * Bartensteingasse 1, 3 and 5, one palace of three houses: towers at both ends, the ochre house with its portico in the middle. Cornices, pilasters
 * and the herms under the eaves run through. Heights count from one zero for all three; every house says how far it lies over its own foot.
 */
export const S = 'barten';
interface Tones { wall: Mat; trim: Mat; low: Mat; shade: Mat; brick: Mat; foot: Mat; sash: Mat; cap: Mat; con: Mat; col: Mat; roof: Mat; lip: Mat }
const ONE: Tones = { wall: '#c5bba8', trim: '#cbc2b0', low: '#c6bca7', shade: '#9b9280', brick: 'clinker#a3564e', foot: '#bdb3a0', sash: 'sash#33403a', cap: '#cbc2b0', con: '#cbc2b0', col: '#cbc2b0', roof: 'slate#7b8081', lip: 'metal#687170' };
const THREE_: Tones = { wall: '#c6a680', trim: '#c9a983', low: '#b08c61', shade: '#86683f', brick: 'clinker#ab7256', foot: '#ac8558', sash: 'sash#4b4238', cap: '#a89f8c', con: '#77746c', col: '#96969a', roof: 'slate#74777a', lip: 'metal#6c7070' };
const FIVE: Tones = { wall: '#d3cfc5', trim: '#d9d5cc', low: '#d2cdc2', shade: '#a39e94', brick: 'clinker#a4604f', foot: '#c9c4b8', sash: 'sash#34393a', cap: '#d9d5cc', con: '#cdc8bd', col: '#d9d5cc', roof: 'metal#5e8474', lip: 'metal#55796a' };
const IRON: Mat = 'iron#26261f', GOLD: Mat = 'metal#c8a45a', MARBLE: Mat = '#5d6a62';
/** how far the corner pavilions stand out */
const OUT = 0.35, PE = 8.36, PS = 7.1, EAVES = 25.3;

const SILL1 = 7.38, SILL3 = 16.03, SILL4 = 20.33;
const frame = (h: number, lo: number, hi: number, w = 0.26): Dress => ({ h, lo, hi, f: [w, 0.07] });
interface Set { one: Dress; two: Dress; high: Dress; bow: Dress; three: Dress; four: Dress }
/** dresses of a house by the half width of its windows; `h2` the main storey */
const set = (h: number): Set => ({ one: frame(h, 7.4, 9.45), two: { h, lo: 11.5, hi: 13.85, f: [0.2, 0.07], con: 0.42, top: 14.92, out: 0.42, rise: 0.56, eave: h + 0.68 }, high: { h, lo: 11.5, hi: 13.85, f: [0.2, 0.07], ap: { y: 10.95, as: 'panel' } , con: 0.42, top: 14.92, out: 0.42, rise: 0.56, eave: h + 0.68 }, bow: { h, lo: 11.5, hi: 13.85, f: [0.2, 0.07], con: 0.42, top: 14.92, out: 0.42, rise: 0.5, round: true, eave: h + 0.68 }, three: frame(h, 16.05, 17.8), four: frame(h, 20.35, 22.05, 0.23) });
const SLIM = set(0.53), WIDE = set(0.68);
/** window of the main storey between columns */
const FLANKED: Dress = { h: 0.68, lo: 11.75, hi: 13.9, f: [0.2, 0.06], top: 14.95, out: 0.46, rise: 0.6, eave: 1.56 };

/** window between two columns: entablature with teeth, at the sill balusters or an iron rail */
const flank = (q: Part, M: Tones, x: number, z: number, rail: 'stone' | 'none'): void => stamp(q, `barten flank ${M.trim}${rail}`, x, 0, z, (t) => {
  for (const s of [-1, 1]) { t.box(M.trim, s * 1.1 - 0.21, s * 1.1 + 0.21, 10.92, 11.68, 0, 0.34); t.box(M.trim, s * 1.1 - 0.24, s * 1.1 + 0.24, 11.6, 11.72, 0, 0.38); column(t, M.col, M.col, s * 1.1, 0.18, 0.13, 11.72, 13.95); leafCap(t, M.cap === M.trim ? M.trim : '#b89458', s * 1.1, 14.24, 0.28, 0.32); }
  t.box(M.trim, -1.34, 1.34, 14.22, 14.68, 0, 0.3); t.box(M.trim, -1.4, 1.4, 14.42, 14.47, 0, 0.33); t.detail(0.06, () => t.dentils(M.trim, -1.36, 1.36, 14.62, 14.72, 0, 0.38, 0.12));
  if (rail === 'stone') parapet(t, M.cap, -0.89, 0.89, 10.94, 11.68, 0.28, 0.22);
});
/** ears of the frame, small cresting over the windows under the eaves, sills on brackets */
const crest = (q: Part, M: Tones, x: number, z: number, h: number): void => stamp(q, `barten crest ${M.trim}${h}`, x, 0, z, (t) => {
  const e = h + 0.3; t.run([[-e, 0], [e, 0]], [[0.07, 22.28], [0.12, 22.32], [0.2, 22.4], [0.2, 22.46], [0, 22.5]], M.trim);
  t.detail(0.09, () => { for (const s of [-1, 1]) { t.prism(M.trim, s > 0 ? [[0.1, 22.48], [e - 0.12, 22.48], [e - 0.2, 22.58], [0.1, 22.78]] : [[-0.1, 22.78], [-e + 0.2, 22.58], [-e + 0.12, 22.48], [-0.1, 22.48]], 0, 0.06); t.limb(M.trim, [s * (e - 0.04), 22.46, 0.08], [s * e, 22.78, 0.1], 0.07, 0.02, 5); } for (const a of [-0.7, 0, 0.7]) t.limb(M.trim, [0, 22.6, 0.07], [Math.sin(a) * 0.36, 22.6 + Math.cos(a) * 0.42, 0.08], 0.05, 0.07, 5); });
});
const sills = (q: Part, M: Tones, xs: number[], h: number, z: number, rows: number[]): void => { for (const y of rows) shelf(q, M.trim, xs, h + 0.42, y, { d: 0.24, h: 0.2, con: 0.14, z: () => z }); };
/** man in a turban with folded arms on a tapering pillar, under the eaves */
const herm = (q: Part, M: Tones, x: number, z = 0): void => stamp(q, `barten herm ${M.trim}`, x, 0, z, (t) => {
  const m = M.trim; t.box(m, -0.3, 0.3, 19.56, 19.86, 0, 0.36); t.box(m, -0.35, 0.35, 19.86, 19.96, 0, 0.4);
  t.prism(m, [[-0.17, 19.96], [0.17, 19.96], [0.27, 21.4], [-0.27, 21.4]], 0, 0.26);
  t.curve(() => { t.limb(m, [0, 21.2, 0.16], [0, 21.62, 0.2], 0.2, 0.3, 9); t.limb(m, [0, 21.6, 0.2], [0, 22.0, 0.2], 0.27, 0.23, 9); t.limb(m, [0, 21.95, 0.2], [0, 22.42, 0.22], 0.23, 0.33, 9); t.limb(m, [0, 22.42, 0.22], [0, 22.62, 0.24], 0.3, 0.11, 8); });
  for (const s of [-1, 1]) { t.limb(m, [s * 0.32, 22.4, 0.2], [s * 0.37, 22.02, 0.28], 0.11, 0.09, 6); t.limb(m, [s * 0.37, 22.02, 0.28], [-s * 0.1, 22.1 + s * 0.05, 0.46], 0.085, 0.06, 6); }
  t.ball(m, [0, 22.82, 0.28], [0.13, 0.17, 0.15], 8); t.limb(m, [0, 22.7, 0.36], [0, 22.52, 0.4], 0.09, 0.03, 5); t.limb(m, [0, 22.92, 0.24], [0, 23.12, 0.22], 0.17, 0.23, 8); t.box(m, -0.3, 0.3, 23.14, 23.32, 0, 0.44); t.box(m, -0.24, 0.24, 23.32, 23.62, 0, 0.36);
  t.detail(0.08, () => { t.limb(m, [-0.26, 21.7, 0.36], [0.24, 21.5, 0.4], 0.1, 0.1, 5); for (let i = 0; i < 5; i++) t.limb(m, [-0.16 + i * 0.08, 21.56, 0.42], [-0.02 + i * 0.03, 21.0 + (i % 2) * 0.12, 0.33], 0.05, 0.03, 4); });
});
/** pilaster through two storeys on its pedestal */
const pilaster = (q: Part, M: Tones, x: number, z = 0): void => stamp(q, `barten pil ${M.trim}`, x, 0, z, (t) => { t.box(M.trim, -0.31, 0.31, 12.9, 17.8, 0, 0.13); for (const [y0, y1, e] of [[12.62, 12.74, 0.1], [12.74, 12.82, 0.05], [12.82, 12.9, 0.08]]) t.box(M.cap, -0.31 - e, 0.31 + e, y0, y1, 0, 0.13 + e); leafCap(t, M.cap, 0, 18.46, 0.62, 0.17); });
const pedestal = (q: Part, M: Tones, a: number, b: number, z = 0): void => at(q, z, (t) => { t.box(M.trim, a, b, 10.92, 12.5, 0, 0.26); t.box(M.trim, a - 0.05, b + 0.05, 10.92, 11.16, 0, 0.31); t.run([[a, 0], [a, 0.26], [b, 0.26], [b, 0]], [[0, 12.3], [0.03, 12.36], [0.09, 12.5], [0.09, 12.58], [-0.2, 12.62]], M.trim); t.detail(0.07, () => { t.box(M.trim, a + 0.13, b - 0.13, 11.32, 12.16, 0.26, 0.29); t.box(M.trim, a + 0.22, b - 0.22, 11.42, 12.06, 0.29, 0.31); }); });
/** what runs along the whole front: brackets with roses over the first storey, palmettes, brackets under the eaves */
const runs = (q: Part, M: Tones, s: Side, plaques: number[], turn: [number, number] = [0, 0]): void => {
  const z = (x: number): number => depth(s, Math.max(0.001, Math.min(s.L - 0.001, x))), [a, L] = [-turn[0], s.L + turn[1]];
  const n = Math.round((L - a) / 0.8), low = Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (L - a)) / n);
  consoles(q, M.trim, low, { y: [9.9, 10.5], d: 0.4, w: 0.27, z, bare: true });
  low.slice(1).forEach((x, i) => { const c = (x + low[i]) / 2; stamp(q, `barten rose ${M.trim}${i % 3}`, c, 10.18, z(c), (t) => t.detail(0.1, () => { t.arc(M.trim, 0, 0, 0.13, 0.18, 0, 0.04, 0, Math.PI * 2, 10); if (i % 3) rosette(t, M.trim, 0, 0, 0.0, 0.13); else t.ball(M.trim, [0, 0, 0.02], [0.1, 0.12, 0.07], 6); })); });
  const k = Math.round((L - a) / 0.34); for (let i = 0; i < k; i++) { const c = a + ((i + 0.5) * (L - a)) / k; if (plaques.some((p) => Math.abs(p - c) < 0.42)) continue; stamp(q, `barten palm ${M.cap}`, c, 0, z(c), (t) => t.detail(0.05, () => { for (const g of [-0.75, 0, 0.75]) t.limb(M.cap, [0, 18.72, 0.01], [Math.sin(g) * 0.17, 18.74 + Math.cos(g) * 0.25, 0.02], 0.022, 0.035, 4); })); }
  for (const x of plaques) at(q, z(x), (t) => { t.box(M.trim, x - 0.37, x + 0.37, 18.68, 19.04, 0, 0.03); t.box(MARBLE, x - 0.31, x + 0.31, 18.73, 18.99, 0.03, 0.04); });
  const m = Math.round((L - a) / 0.97), up = Array.from({ length: m }, (_, i) => a + ((i + 0.5) * (L - a)) / m); consoles(q, M.con, up, { y: [23.95, 24.84], d: 0.74, w: 0.3, z, bare: true });
  for (const x of up) stamp(q, `barten lion ${M.con}`, x, 24.68, z(x) + 0.78, (t) => t.detail(0.12, () => { t.ball(M.con, [0, 0, 0], [0.11, 0.12, 0.08], 6); t.ball(M.con, [0, -0.05, 0.07], [0.05, 0.05, 0.05], 5); }));
};
/** iron rail on the ledge before a tall window, gilt flowers in it if `gold` */
export const rail = (q: Part, x: number, half: number, z: number, gold: boolean): void => stamp(q, `barten rail ${half}${gold}`, x, 0, z, (t) => {
  const y0 = 10.94, y1 = 11.66, d = 0.52, side = (a: [number, number], b: [number, number]): void => t.on(a, b, (u, l) => {
    u.box(IRON, 0, l, y1 - 0.04, y1, -0.03, 0.01, true); u.box(IRON, 0, l, y0 + 0.05, y0 + 0.08, -0.02, 0, true);
    u.detail(0.035, () => { const n = Math.max(1, Math.round(l / 0.36)), w = l / n; for (let i = 0; i <= n; i++) u.box(IRON, i * w - 0.01, i * w + 0.01, y0, y1, -0.02, 0); for (let i = 0; i < n; i++) { const c = (i + 0.5) * w; for (const s of [-1, 1]) { u.arc(IRON, c + s * w * 0.22, y0 + 0.24, w * 0.16, w * 0.21, -0.015, 0.005, 0, Math.PI * 2, 8); u.arc(IRON, c - s * w * 0.22, y0 + 0.5, w * 0.16, w * 0.21, -0.015, 0.005, 0, Math.PI * 2, 8); } } });
    if (gold && l > 1) u.detail(0.07, () => { const n = Math.round(l / 0.42), w = l / n; for (let i = 0; i < n; i++) for (const [y, r] of i % 2 ? [[y0 + 0.37, 0.14]] : [[y0 + 0.2, 0.08], [y0 + 0.53, 0.1]]) { const c = (i + 0.5) * w; u.prism(GOLD, [[c - r, y], [c, y - r], [c + r, y], [c, y + r]], 0, 0.03); u.box(GOLD, c - r * 0.75, c + r * 0.75, y - r * 0.75, y + r * 0.75, 0, 0.022); } });
  });
  side([-half, 0], [-half, d]); side([-half, d], [half, d]); side([half, d], [half, 0]);
});
/** wedges round an arch, the outer ends stepped like the courses beside them */
export const wedges = (q: Part, m: Mat, x: number, r: number, y: number, z: number, n = 11): void => stamp(q, `barten wedge ${m}${r}${y}${n}`, x, 0, z, (t) => { for (let i = 0; i < n; i++) { const [a, b] = [(Math.PI * (i + 0.06)) / n, (Math.PI * (i + 0.94)) / n], R = r + 0.62 + (i === (n - 1) / 2 ? 0.22 : i % 2 ? 0.12 : 0), p = (g: number, k: number): [number, number] => [Math.cos(g) * k, y + Math.sin(g) * k]; t.prism(m, [p(a, r + 0.02), p(a, R), p(b, R), p(b, r + 0.02)], 0, 0.085); } });
/** what closes an arch of the ground floor: dark wood, a light over the bar, glass or a door */
const glaze = (q: Part, M: Tones, x: number, w: number, hi: number, z: number, unit: [number, number], door: boolean): void => at(q, z, (t) => {
  const r = w / 2, y = hi - r, b = -0.34, c: Mat = 'sash#2c2a27'; t.pane({ x, w, lo: y, hi, arch: true }, b, c, 2, 0, 0.08, '#2d3435'); t.box(c, x - r, x + r, y - 0.34, y + 0.05, b, b + 0.12);
  t.box(M.foot, x - r, x + r, -1.6, door ? -0.15 : 0.42, b, door ? 0.02 : -0.05); t.shop('bank', x - r, x + r, door ? -0.13 : 0.42, y - 0.34, b + 0.03, { frame: c, door, unit, floor: -0.13 });
});
/** portal between two bearded men who carry a balcony, `mid` its middle */
const portal = (q: Part, M: Tones, mid: number, z: number, balcony: boolean): void => {
  for (const s of [-1, 1] as const) {
    const x = mid + s * 1.74; at(q, z, (t) => { t.box(M.trim, x - 0.5, x + 0.5, -1.6, 0.35, 0, 0.78); t.box(M.trim, x - 0.42, x + 0.42, 0.35, 2.12, 0, 0.66); t.run([[x - 0.42, 0], [x - 0.42, 0.66], [x + 0.42, 0.66], [x + 0.42, 0]], [[0, 1.92], [0.04, 1.98], [0.12, 2.1], [0.12, 2.2], [-0.3, 2.24]], M.trim); t.detail(0.08, () => { t.box(M.trim, x - 0.27, x + 0.27, 0.6, 1.72, 0.66, 0.7); t.box(M.shade, x - 0.2, x + 0.2, 0.68, 1.64, 0.7, 0.703); }); t.box(M.trim, x - 0.36, x + 0.36, 4.98, 6.32, 0, 0.62); t.box(M.trim, x - 0.42, x + 0.42, 4.9, 5.08, 0, 0.7); });
    atlant(q, M.trim, x, 2.24, 2.62, z + 0.06, s === 1 ? -1 : 1);
  }
  at(q, z, (t) => { t.prism(M.trim, [[mid - 0.16, 4.85], [mid + 0.16, 4.85], [mid + 0.24, 6.3], [mid - 0.24, 6.3]], 0, 0.42); });
  if (balcony) { stoneBalcony(q, M.trim, mid - 2.62, mid + 2.62, 6.74, 1.02, [], { posts: [mid - 1.0, mid + 1.0], h: 0.84, shade: M.shade, z }); at(q, z, (t) => t.box(M.trim, mid - 0.85, mid + 0.85, 6.8, 7.46, 0.74, 0.96)); }
};
/** mansard on a pavilion with its flat lip and low hip; x along the front, `z1` its front edge, `deepness` how far it goes back */
const tower = (q: Part, M: Tones, x0: number, x1: number, z1: number, deepness: number): void => {
  const z0 = z1 - deepness, y0 = EAVES, y1 = 30.9, i = 1.0, c: V3 = [(x0 + x1) / 2, 28, (z0 + z1) / 2], ring = (e: number, y: number): V3[] => [[x0 + e, y, z1 - e], [x1 - e, y, z1 - e], [x1 - e, y, z0 + e], [x0 + e, y, z0 + e]];
  const skirt = (m: Mat, a: V3[], b: V3[]): void => { for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; q.quad(m, a[k], a[j], b[j], b[k]); } };
  skirt(M.roof, ring(0.1, y0), ring(i, y1)); q.detail(0.16, () => { const [a, b] = [ring(0.06, y0), ring(i - 0.04, y1)]; for (let k = 0; k < 4; k++) q.limb(M.lip, a[k], b[k], 0.09, 0.09, 5); });
  skirt(M.lip, ring(i, y1), ring(i - 0.32, y1 + 0.2)); skirt(M.lip, ring(i - 0.32, y1 + 0.2), ring(i - 0.32, y1 + 0.34)); const top = ring(i - 0.32, y1 + 0.34); for (let k = 0; k < 4; k++) q.tri(M.roof, top[k], top[(k + 1) % 4], [c[0], 32.35, c[2]]);
};
/** dormer of stone with a round gable and scrolls at its sides, before the mansard */
const dormer = (q: Part, M: Tones, x: number, z: number): void => stamp(q, `barten dormer ${M.trim}`, x, 0, z, (t) => {
  const m = M.trim, lo = 25.6, hi = 28.45; t.wall(m, -1.05, 1.05, EAVES, 29.3, [{ x: 0, w: 1.16, lo, hi, arch: true }], 0, 0.22); t.pane({ x: 0, w: 1.16, lo, hi, arch: true }, -0.2, M.sash, 2, 1, 0.07);
  for (const s of [-1, 1]) { t.box(m, s * 0.9 - 0.15, s * 0.9 + 0.15, EAVES, 28.9, 0, 0.1); t.quad(m, s > 0 ? [1.05, EAVES, 0] : [-1.05, EAVES, -1.3], s > 0 ? [1.05, EAVES, -1.3] : [-1.05, EAVES, 0], s > 0 ? [1.05, 29.3, -1.3] : [-1.05, 29.3, 0], s > 0 ? [1.05, 29.3, 0] : [-1.05, 29.3, -1.3]);
    t.detail(0.14, () => { const p: Array<[number, number]> = [[1.08, 25.35], [1.72, 25.35], [1.62, 25.7], [1.34, 26.1], [1.3, 26.6], [1.42, 26.95], [1.3, 27.2], [1.08, 27.1]]; t.prism(m, s > 0 ? p : p.map(([a, b]): [number, number] => [-a, b]).reverse(), -0.12, 0.06); t.arc(m, s * 1.3, 26.98, 0.05, 0.19, -0.1, 0.1, 0, Math.PI * 2, 10); }); }
  t.arc(m, 0, 27.87, 0.58, 0.74, 0, 0.1, 0, Math.PI, 14); t.prism(m, [[-0.09, 28.4], [0.09, 28.4], [0.13, 28.86], [-0.13, 28.86]], 0, 0.16);
  t.run([[-1.05, 0], [1.05, 0]], [[0, 28.86], [0.1, 28.92], [0.2, 29.06], [0.24, 29.2], [0, 29.24]], m);
  const R = 1.78, cy = 29.95 - R, g = Math.acos(1.3 / R); t.arc(m, 0, cy, R - 0.02, R + 0.13, -1.3, 0.3, g, Math.PI - g, 12); t.arc(m, 0, cy, 0.9, R, -0.02, 0.05, g, Math.PI - g, 12);
});
const RUST = (M: Tones): Band => ({ h: 0.42, d: 0.075, gap: 0.05, m: M.low, dark: M.shade, len: 1.5 }), SMOOTH = (M: Tones): Band => ({ h: 0.42, d: 0.018, gap: 0.022, m: M.wall, dark: M.shade, len: 1.0 });
const members: FrontMember[] = [
  { is: 'belt', y: [5.98, 6.06], d: 0.06 }, { is: 'belt', y: [6.4, 6.72], d: 0.24 }, { is: 'belt', y: [9.76, 9.88], d: 0.08 }, { is: 'belt', y: [10.5, 10.93], d: 0.56 }, { is: 'belt', y: [18.46, 18.64], d: 0.14 }, { is: 'belt', y: [19.08, 19.56], d: 0.44, teeth: true },
  { is: 'belt', y: [23.6, 23.95], d: 0.12 }, { is: 'cornice', y: [24.84, 25.3], d: 0.98, under: 'none' },
];
const storeys = (M: Tones, w: number, s: Set): Storey[] => [
  { y: [6.72, 10.9], w, lo: 7.4, hi: 9.45, dress: s.one, wall: M.low, band: { ...RUST(M), y: [6.74, 9.76], free: 0.27 } }, { y: [10.9, 15.7], w, lo: 11.0, hi: 13.85, dress: s.two, wall: M.wall },
  { y: [15.7, 19.3], w, lo: 16.05, hi: 17.8, dress: s.three, wall: M.wall }, { y: [19.3, EAVES], w, lo: 20.35, hi: 22.05, dress: s.four, wall: M.wall },
];
interface Win4 { x: number; w: number }
/** walls of brick over the first storey, openings left free */
const bricks = (q: Part, M: Tones, a: number, b: number, xs: Win4[]): void => { const f = (lo: number, hi: number) => xs.filter((o) => o.x > a && o.x < b).map((o) => ({ x: o.x, w: o.w, lo, hi })); for (const [y0, y1, lo, hi] of [[10.93, 15.7, 11.0, 13.85], [15.7, 18.48, 16.05, 17.8], [19.56, 23.6, 20.35, 22.05]]) q.wall(M.brick, a, b, y0, y1, f(lo, hi), 0.012, 0.012); };
/** smooth ashlar of a pavilion with quoins at both corners */
const pavilion = (q: Part, M: Tones, a: number, b: number, xs: Win4[], free = 0.2): void => {
  for (const [y0, y1, lo, hi] of [[10.95, 18.46, 11.7, 13.85], [19.56, 23.6, 20.35, 22.05]]) { const wins = xs.flatMap((o) => (y0 < 12 ? [{ x: o.x, w: o.w + 2 * free, lo, hi: hi + 0.2 }, { x: o.x, w: o.w + 2 * free, lo: 16.05, hi: 18.0 }] : [{ x: o.x, w: o.w + 2 * free, lo, hi: hi + 0.2 }])); courses(q, SMOOTH(M), a + 0.9, b - 0.9, y0, y1, OUT, wins); at(q, OUT, (t) => { quoin(t, M.trim, a, y0 + 0.02, y1, 1, { w: 0.92, h: 0.42, d: 0.09 }); quoin(t, M.trim, b, y0 + 0.02, y1, -1, { w: 0.92, h: 0.42, d: 0.09 }); }); }
};
/** small blocks of stone on the eaves at the ends of a pavilion */
const posts = (q: Part, M: Tones, xs: number[], z: number): void => { for (const x of xs) { q.box(M.trim, x - 0.42, x + 0.42, EAVES, EAVES + 0.55, z - 0.5, z + 0.3, true); q.box(M.trim, x - 0.5, x + 0.5, EAVES + 0.55, EAVES + 0.7, z - 0.58, z + 0.38, true); } };

const G = (M: Tones) => ({ top: 6.42, wall: M.low, trim: M.trim, course: 0, foot: [0.02, 0.02, M.foot] as [number, number, string] });
/** plinth of the piers between the arches */
const feet = (q: Part, M: Tones, a: number, b: number, z: number, xs: number[], w: number): void => { const g = xs.filter((x) => x > a && x < b).sort((u, v) => u - v).flatMap((x) => [x - w / 2, x + w / 2]), e = [a, ...g, b]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > 0.05) { q.box(M.foot, e[i], e[i + 1], -1.6, 0.14, z, z + 0.12, true); courses(q, RUST(M), e[i], e[i + 1], 0.16, 3.94, z, []); } };
const arch = (x: number, w: number, hi: number): Hole => ({ x, w, lo: -1.6, hi, arch: true, as: 'none', open: true, ring: 0.68 });


/** front to the Bartensteingasse of a house with a tower: four bays with pilasters, the pavilion at the left or at the right (`right`) */
const east = (M: Tones, L: number, edges: number[], right: boolean, plates: (q: Part) => void): Side => {
  const f = (x: number): number => (right ? L - x : x), xs = [4.18, 9.76, 13.16, 16.6, 20.05].map(f).sort((a, b) => a - b), pv = f(4.18), main = xs.filter((x) => x !== pv), pils = [11.46, 14.88, 18.32, L - 0.62].map(f), [a, b] = right ? [L - PE, L] : [0, PE], [c, d] = right ? [0, L - PE] : [PE, L];
  const own = { [xs.indexOf(pv)]: { win: { w: 1.36 }, dress: WIDE.one } }, w = 1.9, hi = 4.88, holes = (r0: number, r1: number): Hole[] => xs.filter((x) => x > r0 && x < r1).map((x) => arch(x, x === pv ? 1.96 : w, hi));
  const iron = [9.76, 16.6].map(f);
  const side: Side = {
    edges, L, xs, out: [[a, b, OUT]], turn: right ? [0, OUT] : [OUT, 0], band: { ...RUST(M), y: [3.94, 5.98] },
    rows: { 1: { own }, 2: { own: { ...Object.fromEntries(main.filter((x) => !iron.includes(x)).map((x) => [xs.indexOf(x), { dress: SLIM.high, win: { lo: 11.5 } }])), [xs.indexOf(pv)]: { win: { w: 1.36, lo: 11.75, hi: 13.9 }, dress: FLANKED } } }, 3: { own: { [xs.indexOf(pv)]: { win: { w: 1.36 }, dress: WIDE.three } } }, 4: { own: { [xs.indexOf(pv)]: { win: { w: 1.36 }, dress: WIDE.four } } } },
    base: right ? [{ ...G(M), a: c, b: d, holes: holes(c, d) }, { ...G(M), a, b, z: OUT, holes: holes(a, b) }] : [{ ...G(M), a, b, z: OUT, holes: holes(a, b) }, { ...G(M), a: c, b: d, holes: holes(c, d) }],
    more: (q) => {
      bricks(q, M, c, d, main.map((x) => ({ x, w: 1.06 }))); pavilion(q, M, a, b, [{ x: pv, w: 1.36 }]); flank(q, M, pv, OUT, 'stone');
      feet(q, M, c, d, 0, main, w); feet(q, M, right ? a : a - OUT, right ? b + OUT : b, OUT, [pv], 1.96);
      for (const x of pils) { pedestal(q, M, x - 0.42, x + 0.42); pilaster(q, M, x); herm(q, M, x); }
      for (const x of iron) rail(q, x, 1.24, 0, false);
      sills(q, M, main, 0.53, 0, [SILL1, SILL3, SILL4]); sills(q, M, [pv], 0.68, OUT, [SILL3, SILL4]); for (const x of main) crest(q, M, x, 0, 0.53); crest(q, M, pv, OUT, 0.68);
      main.forEach((x, i) => { wedges(q, M.low, x, w / 2, hi - w / 2, 0); glaze(q, M, x, w, hi, 0, right ? [0, 8] : [8, L], i === 1); }); wedges(q, M.low, pv, 0.98, hi - 0.98, OUT, 9); glaze(q, M, pv, 1.96, hi, OUT, [pv - 2, pv + 2], true); portal(q, M, pv, OUT, true);
      runs(q, M, side, [...main, pv]); tower(q, M, right ? a + 0.2 : a - OUT + 0.05, right ? b + OUT - 0.05 : b - 0.2, OUT - 0.05, PS + OUT - 0.1); dormer(q, M, pv, OUT - 0.12); posts(q, M, [right ? a + 0.5 : b - 0.5], OUT); plates(q);
    },
  };
  return side;
};
/** front round the corner: six bays without pilasters, gables round and straight in turn; `bayed` the pavilion with its glazed bay over a portal */
const round6 = (M: Tones, L: number, edges: number[], right: boolean, bayed: boolean, plates: (q: Part) => void): Side => {
  const f = (x: number): number => (right ? L - x : x), pv = f(PS / 2), step = (L - PS - 0.2) / 6, m6 = Array.from({ length: 6 }, (_, i) => +(PS + step * (i + 0.5)).toFixed(3)), main = m6.map(f), xs = [...main, pv].sort((a, b) => a - b), k = xs.indexOf(pv), [a, b] = right ? [L - PS, L] : [0, PS], [c, d] = right ? [0, L - PS] : [PS, L];
  const w = 1.8, hi = 4.88, at6 = (x: number): number => main.indexOf(x), holes = (r0: number, r1: number): Hole[] => xs.filter((x) => x > r0 && x < r1).map((x) => arch(x, x === pv ? 1.96 : w, hi)), none = { win: null, dress: null }, iron = [0, 2, 4], stone = [1, 4];
  const side: Side = {
    edges, L, xs, out: [[a, b, OUT]], turn: right ? [0, OUT] : [OUT, 0], band: { ...RUST(M), y: [3.94, 5.98] },
    rows: { 1: { own: { [k]: bayed ? none : { win: { w: 1.36 }, dress: WIDE.one } } }, 2: { own: { ...Object.fromEntries(main.map((x, i) => [xs.indexOf(x), i % 2 ? { dress: i === 1 || i === 3 || i === 5 ? SLIM.high : SLIM.two, win: { lo: 11.5 } } : { dress: SLIM.bow }])), [k]: bayed ? none : { win: { w: 1.36, lo: 11.75, hi: 13.9 }, dress: FLANKED } } }, 3: { own: { [k]: bayed ? none : { win: { w: 1.36 }, dress: WIDE.three } } }, 4: { own: { [k]: bayed ? { win: { w: 1.36, lo: 20.95 }, dress: null } : { win: { w: 1.36 }, dress: WIDE.four } } } },
    base: right ? [{ ...G(M), a: c, b: d, holes: holes(c, d) }, { ...G(M), a, b, z: OUT, holes: holes(a, b) }] : [{ ...G(M), a, b, z: OUT, holes: holes(a, b) }, { ...G(M), a: c, b: d, holes: holes(c, d) }],
    more: (q) => {
      bricks(q, M, c, d, main.map((x) => ({ x, w: 1.06 }))); pavilion(q, M, a, b, bayed ? [{ x: pv, w: 4.2 }] : [{ x: pv, w: 1.36 }]);
      feet(q, M, c, d, 0, main, w); feet(q, M, right ? a : a - OUT, right ? b + OUT : b, OUT, [pv], 1.96);
      for (const i of iron) rail(q, main[i], 1.2, 0, false);
      sills(q, M, main.filter((x) => !stone.includes(at6(x))), 0.53, 0, [SILL1]); sills(q, M, main, 0.53, 0, [SILL3, SILL4]); for (const x of main) crest(q, M, x, 0, 0.53);
      main.forEach((x, i) => { wedges(q, M.low, x, w / 2, hi - w / 2, 0); if (stone.includes(i)) { trompe(q, M, x); } glaze(q, M, x, w, hi, 0, i < 3 ? [Math.min(main[0], main[2]) - 1, Math.max(main[0], main[2]) + 1] : [Math.min(main[3], main[5]) - 1, Math.max(main[3], main[5]) + 1], i === 4); });
      wedges(q, M.low, pv, 0.98, hi - 0.98, OUT, 9); glaze(q, M, pv, 1.96, hi, OUT, [pv - 2, pv + 2], bayed);
      if (bayed) { portal(q, M, pv, OUT, false); glassBay(q, M, pv); crest(q, M, pv, OUT, 0.68); at(q, OUT, (t) => { for (const s of [-1, 1]) t.box(M.trim, pv + s * 0.8 - 0.12, pv + s * 0.8 + 0.12, 20.6, 22.3, 0, 0.08); t.box(M.trim, pv - 0.92, pv + 0.92, 22.05, 22.3, 0, 0.08); }); } else { flank(q, M, pv, OUT, 'stone'); sills(q, M, [pv], 0.68, OUT, [SILL1, SILL3, SILL4]); crest(q, M, pv, OUT, 0.68); }
      runs(q, M, side, [...main, ...(bayed ? [] : [pv])]); dormer(q, M, pv, OUT - 0.12); posts(q, M, [right ? a + 0.5 : b - 0.5], OUT); plates(q);
    },
  };
  return side;
};
/** balcony of stone on an arch from bracket to bracket */
const trompe = (q: Part, M: Tones, x: number): void => {
  stoneBalcony(q, M.trim, x - 1.55, x + 1.55, 6.78, 0.98, [], { posts: [], h: 0.82, shade: M.shade });
  stamp(q, `barten trompe ${M.trim}`, x, 0, 0, (t) => {
    const n = 10, r = 1.12, y = 4.95, p = (i: number): [number, number] => [Math.cos((i * Math.PI) / n) * r, y + Math.sin((i * Math.PI) / n) * r * 1.02];
    for (let i = 0; i < n; i++) { const [a, b] = [p(i), p(i + 1)]; t.prism(M.trim, [a, [a[0], 6.46], [b[0], 6.46], b], 0.1, 0.86); }
    for (const s of [-1, 1]) { t.box(M.trim, s * 1.3 - 0.18, s * 1.3 + 0.18, y, 6.46, 0, 0.86); t.box(M.trim, s * 1.3 - 0.23, s * 1.3 + 0.23, y - 0.1, y + 0.04, 0, 0.9); t.prism(M.trim, [[s * 1.3 - 0.1, 3.5], [s * 1.3 + 0.1, 3.5], [s * 1.3 + 0.17, y - 0.1], [s * 1.3 - 0.17, y - 0.1]], 0, 0.3); t.limb(M.trim, [s * 1.3, 3.9, 0.2], [s * 1.3, y - 0.1, 0.62], 0.12, 0.2, 6); t.detail(0.05, () => { for (const u of [-0.08, 0, 0.08]) t.box(M.shade, s * 1.3 + u - 0.012, s * 1.3 + u + 0.012, 3.55, y - 0.14, 0.3, 0.303); }); }
  });
};
/** bay of three storeys with wide panes, balustrade on top */
const glassBay = (q: Part, M: Tones, x: number): void => {
  const h = 2.25, d = OUT + 0.72, z1 = 19.56, pts: Array<[number, number]> = [[x - h, OUT], [x - h, d], [x + h, d], [x + h, OUT]], rows: Array<[number, number]> = [[7.35, 9.65], [12.0, 14.4], [16.35, 18.6]];
  bay(q, { pts, m: M.trim, trim: M.trim, shade: M.shade, sash: M.sash, foot: 6.42, top: 20.2, floors: rows.map(([lo, hi]) => ({ lo, hi, w: [0.42, 0, 0.42] })), bands: [[6.42, 6.76, 0.24], [7.1, 7.28, 0.08], [10.5, 10.93, 0.3], [11.8, 11.95, 0.08], [14.95, 15.4, 0.34, true], [16.15, 16.3, 0.08], [z1, 20.2, 0.42, true]] });
  at(q, d, (t) => { for (const [lo, hi] of rows) { t.pane({ x: 0, w: 1.26, lo, hi }, 0.02, M.sash, 1, 0, 0.07); t.box(M.sash, -0.63, 0.63, lo + (hi - lo) * 0.52, lo + (hi - lo) * 0.52 + 0.07, 0.02, 0.08); for (const s of [-1, 1]) { t.pane({ x: s * 1.17, w: 0.5, lo, hi }, 0.02, M.sash, 1, 0, 0.055); t.box(M.sash, s * 1.17 - 0.25, s * 1.17 + 0.25, lo + (hi - lo) * 0.52, lo + (hi - lo) * 0.52 + 0.06, 0.02, 0.07); t.box(M.trim, s * 0.775 - 0.13, s * 0.775 + 0.13, lo - 0.05, hi + 0.1, 0, 0.12); pier(t, M.trim, s * 1.84, 0.5, lo - 0.05, hi + 0.36, 0.14, 'leaves'); } t.box(M.trim, -1.45, 1.45, hi, hi + 0.12, 0, 0.12); t.detail(0.06, () => { for (const [a, b] of [[-1.42, -0.92], [-0.62, 0.62], [0.92, 1.42]]) { t.box(M.trim, a, b, lo - 0.66, lo - 0.16, 0, 0.04); t.box(M.shade, a + 0.07, b - 0.07, lo - 0.59, lo - 0.23, 0.04, 0.043); } }); } for (const y of [10.2]) for (const u of [-1.17, 1.17]) rosette(t, M.trim, u, y, 0.02, 0.17); carve(t, M.trim, 0, 10.18, 0.5, 0.22, 0.05, false); }, x);
  for (let i = 0; i < 3; i++) q.on(pts[i], pts[i + 1], (t, l) => { parapet(t, M.trim, 0.1, l - 0.1, 20.2, 20.86, 0.0, 0.24); for (const u of i === 1 ? [0.16, l / 2 - 0.75, l / 2 + 0.75, l - 0.16] : [0.16]) t.box(M.trim, u - 0.17, u + 0.17, 20.2, 20.92, -0.26, 0.04); });
  consoles(q, M.trim, [x - 1.1, x - 0.62, x + 0.62, x + 1.1], { y: [5.9, 6.42], d: 0.6, w: 0.26, z: () => OUT }); deck(q, M.trim, pts, 20.2, true);
};

const L1 = 22.52, LS1 = 26.62, L5 = 22.83, LN5 = 26.7;
export const b1 = house(S, 'N1', { id: 'context-1158', photos: ['commons:Bartensteingasse 03.JPG'], top: EAVES, plan: { clear: 30.3 }, wall: ONE.wall, trim: ONE.trim, rough: ONE.low, sash: ONE.sash, foot: ONE.foot, members, storeys: storeys(ONE, 1.06, SLIM), sides: [
  round6(ONE, LS1, [3, 4, 5, 6, 7, 8, 9], true, true, (q) => bluePlate(q, LS1 - 0.62, 3.35, OUT + 0.1, 'Schmerlingplatz', '', 0.86)),
  east(ONE, L1, Array.from({ length: 11 }, (_, i) => i + 10), false, (q) => bluePlate(q, 0.72, 3.4, OUT + 0.1, 'Bartensteingasse', '', 0.96)),
] });
export const b5 = house(S, 'N5', { id: 'context-1083', up: 0.44, photos: ['commons:Bartensteingasse 03.JPG', 'commons:Bartensteingasse 04.JPG', 'commons:Bartensteingasse 05.JPG', 'commons:Bartensteingasse 06.JPG', 'commons:Doblhoffgasse 11.JPG'], top: EAVES, plan: { clear: 30.3 }, wall: FIVE.wall, trim: FIVE.trim, rough: FIVE.low, sash: FIVE.sash, foot: FIVE.foot, members, storeys: storeys(FIVE, 1.06, SLIM), sides: [
  east(FIVE, L5, Array.from({ length: 11 }, (_, i) => i + 8), true, (q) => bluePlate(q, L5 - 0.72, 3.4, OUT + 0.1, 'Bartensteingasse', '', 0.96)),
  round6(FIVE, LN5, [19, 20, 21, 22, 23], false, false, (q) => bluePlate(q, 0.62, 3.35, OUT + 0.1, 'Doblhoffgasse', '', 0.86)),
] });

/** the house in the middle: five wide windows a storey, double pilasters, portico of four columns with a terrace */
const L3 = 22.42, X3 = [2.46, 7.38, 11.38, 15.36, 20.3], COLS = [5.43, 9.41, 13.38, 17.34], M3 = THREE_;
const portico = (q: Part): void => {
  const m = M3.trim, white: Mat = '#dbd8d2', a = 4.92, b = 17.86, d = 0.98;
  for (const x of COLS) stamp(q, 'barten portico column', x, 0, 0.5, (t) => { t.box(white, -0.5, 0.5, -1.6, 0.14, -0.5, 0.5); t.box(white, -0.45, 0.45, 0.14, 1.02, -0.5, 0.45); t.box(white, -0.52, 0.52, 1.02, 1.16, -0.5, 0.52); t.curve(() => t.lathe(white, [[0.42, 1.16], [0.44, 1.24], [0.36, 1.32], [0.33, 1.4], [0.33, 2.8], [0.28, 5.24]], 0, 0, 18)); t.curve(() => t.lathe(m, [[0.28, 5.24], [0.32, 5.27], [0.28, 5.31], [0.29, 5.4], [0.4, 5.5]], 0, 0, 18)); t.box(m, -0.43, 0.43, 5.5, 5.62, -0.43, 0.43, true); });
  q.box(m, a, b, 5.62, 6.12, 0, d); q.run([[a, 0], [a, d], [b, d], [b, 0]], [[0, 5.62], [0, 5.82], [0.03, 5.84], [0.03, 6.06], [0.08, 6.14], [0.02, 6.2], [0.02, 6.34], [0.16, 6.42], [0.22, 6.54], [0.22, 6.62], [-0.1, 6.66]], m); q.quad(m, [a, 5.62, 0], [b, 5.62, 0], [b, 5.62, d], [a, 5.62, d], 0.7); q.quad('#b9b1a2', [a, 6.65, d], [b, 6.65, d], [b, 6.65, 0], [a, 6.65, 0]);
  const e = d + 0.02, rails = (p: [number, number], r: [number, number], ps: number[]): void => q.on(p, r, (t, l) => { const s = [0.2, ...ps, l - 0.2]; for (const x of s) { t.box(white, x - 0.2, x + 0.2, 6.65, 7.32, -0.36, 0); t.box(white, x - 0.24, x + 0.24, 7.32, 7.44, -0.4, 0.04); } for (let i = 0; i + 1 < s.length; i++) parapet(t, white, s[i] + 0.2, s[i + 1] - 0.2, 6.65, 7.4, -0.05, 0.26); });
  rails([a, 0], [a, e], []); rails([a, e], [b, e], [2.15, 4.4, 6.4, 8.45, 10.7]); rails([b, e], [b, 0], []);
};
/** wall under the portico: three arches with half-round lights over a bar, wood, shop and door below */
const under = (q: Part): void => {
  const m = M3.trim, wall = M3.low;
  X3.slice(1, 4).forEach((x, i) => {
    at(q, 0, (t) => {
      t.pane({ x, w: 1.9, lo: 4.02, hi: 4.97, arch: true }, -0.26, M3.sash, 2, 0, 0.09, '#59605f'); t.arc(m, x, 4.02, 0.95, 1.2, 0, 0.07, 0, Math.PI, 16); t.prism(M3.cap, [[x - 0.14, 4.92], [x + 0.14, 4.92], [x + 0.2, 5.6], [x - 0.2, 5.6]], 0, 0.17);
      t.run([[x - 0.95, -0.26], [x + 0.95, -0.26]], [[0.02, 3.72], [0.1, 3.84], [0.16, 3.92], [0.16, 4.02], [0, 4.04]], m); t.box(wall, x - 0.95, x + 0.95, i === 1 ? 3.1 : 2.35, 3.74, -0.4, -0.24);
      for (const s of [-1, 1]) { t.box(m, x + s * 1.3 - 0.36, x + s * 1.3 + 0.36, 3.78, 4.02, 0, 0.12); t.box(m, x + s * 1.3 - 0.36, x + s * 1.3 + 0.36, 3.0, 3.16, 0, 0.09); }
      if (i === 1) { t.box('sash#5a3a28', x - 0.95, x + 0.95, -1.2, 3.1, -0.44, -0.36); for (const s of [-1, 1]) for (const [y0, y1] of [[0.1, 0.9], [1.05, 2.2], [2.32, 2.95]]) { t.box('sash#64422f', x + s * 0.46 - 0.33, x + s * 0.46 + 0.33, y0, y1, -0.36, -0.32); t.detail(0.06, () => t.box('sash#553725', x + s * 0.46 - 0.23, x + s * 0.46 + 0.23, y0 + 0.1, y1 - 0.1, -0.32, -0.3)); } t.detail(0.04, () => t.box(GOLD, x + 0.05, x + 0.09, 1.0, 1.4, -0.33, -0.28)); bluePlate(t, x, 3.42, -0.24, 'Bartensteing.', '3', 0.36); }
      else { const c: Mat = i ? 'sash#29313d' : '#d9d8d2'; t.box(c, x - 0.95, x + 0.95, 2.25, 2.35, -0.38, -0.2); for (const s of [-1, 1]) t.box(c, x + s * 0.9 - 0.05, x + s * 0.9 + 0.05, -1, 2.25, -0.38, -0.2); t.shop(i ? 'restaurant' : 'bank', x - 0.85, x + 0.85, -0.12, 2.25, -0.34, { frame: c, door: true, unit: [x - 2, x + 2], floor: -0.12 }); }
    });
  });
  for (const x of [5.43, 9.41, 13.38, 17.34]) at(q, 0, (t) => { t.box(m, x - 0.32, x + 0.32, -1, 5.5, 0, 0.08); t.box(m, x - 0.38, x + 0.38, 5.42, 5.6, 0, 0.14); t.box(M3.foot, x - 0.42, x + 0.42, -1.2, 1.1, 0, 0.12); });
  for (const c of X3.slice(1, 4)) for (const s of [-1, 1] as const) stamp(q, `barten spandrel ${s}`, c, 0, 0, (t) => t.detail(0.1, () => { for (const [x, y, k, e] of [[1.2, 5.02, 0.27, s], [0.78, 5.3, 0.17, -s], [1.4, 4.5, 0.2, -s], [1.46, 5.36, 0.12, s], [0.5, 5.42, 0.09, s], [1.44, 4.14, 0.1, s]] as const) curl(t, s * x, y, 0.02, k, e as 1 | -1, 0.05, 1.4, M3.cap); }));
  // board of the restaurant, in the place and size of the one in the photograph
  at(q, 0.02, (t) => { t.box('#e3dfcf', 14.45, 16.27, 2.42, 2.98, 0, 0.1); }); namePlateOn(q);
};
const namePlateOn = (q: Part): void => namePlate(q, 15.36, 2.7, 0.13, 'CANTINA FRIULANA', '#e3dfcf', 1.78);
const side3: Side = {
  edges: Array.from({ length: 17 }, (_, i) => i + 14), L: L3, xs: X3, band: { ...RUST(M3), y: [0.14, 5.98] },
  rows: { 2: { own: { 0: { dress: FLANKED, win: { lo: 11.75 } }, 1: { dress: { ...FLANKED, lo: 11.0 } }, 2: { dress: { ...FLANKED, lo: 11.0 } }, 3: { dress: { ...FLANKED, lo: 11.0 } }, 4: { dress: FLANKED, win: { lo: 11.75 } } } } },
  base: [{ ...G(M3), a: 0, b: 4.95, holes: [{ x: X3[0], w: 1.9, lo: 4.02, hi: 4.97, arch: true, as: 'none', open: true, ring: 0.66 }, { x: X3[0], w: 2.1, lo: -1.6, hi: 3.0, as: 'none', open: true, ring: 0.02 }] },
    { ...G(M3), a: 4.95, b: 17.83, holes: X3.slice(1, 4).map((x) => ({ x, w: 1.9, lo: -1.6, hi: 4.97, arch: true, as: 'none', open: true, ring: 4 })) },
    { ...G(M3), a: 17.83, b: L3, holes: [{ x: X3[4], w: 1.9, lo: 4.02, hi: 4.97, arch: true, as: 'none', open: true, ring: 0.66 }, { x: X3[4], w: 1.7, lo: -1.6, hi: 3.0, as: 'none', open: true, ring: 0.02 }] }],
  more: (q) => {
    bricks(q, M3, 0, L3, X3.map((x) => ({ x, w: 1.36 }))); for (const [i, x] of X3.entries()) { flank(q, M3, x, 0, i % 4 ? 'none' : 'stone'); if (i % 4) rail(q, x, 1.52, 0, true); crest(q, M3, x, 0, 0.68); }
    sills(q, M3, [X3[0], X3[4]], 0.68, 0, [SILL1]); sills(q, M3, X3, 0.68, 0, [SILL3, SILL4]);
    const c = 11.38, ps = [0.29, c - 6.47, c - 5.53, c - 1.97, c + 1.97, c + 5.53, c + 6.47, L3 - 0.33]; for (const x of ps) { pilaster(q, M3, x); herm(q, M3, x); } for (const [a, b] of [[0.0, 0.7], [c - 6.85, c - 5.15], [c - 2.38, c - 1.56], [c + 1.56, c + 2.38], [c + 5.15, c + 6.85], [L3 - 0.74, L3]]) pedestal(q, M3, a, b);
    for (const x of [X3[0], X3[4]]) { wedges(q, M3.low, x, 0.95, 4.02, 0); at(q, 0, (t) => { t.pane({ x, w: 1.9, lo: 4.02, hi: 4.97, arch: true }, -0.26, M3.sash, 2, 0, 0.09, '#59605f'); for (let i = 0; i < 7; i++) { const u = x - 1.2 + (i * 2.4) / 7, g = (i - 3) * 0.05; t.prism(M3.low, [[u + 0.02 + g * 0.2, 3.04], [u + 0.32 + g * 0.2, 3.04], [u + 0.32 - g, 3.92], [u + 0.02 - g, 3.92]], 0, 0.09); } }); }
    at(q, 0, (t) => { const k: Mat = 'sash#2b3340'; t.shop('bank', X3[4] - 0.85, X3[4] + 0.85, -0.12, 2.4, -0.34, { frame: k, door: true, unit: [18, L3], floor: -0.12 }); t.box(k, X3[4] - 0.85, X3[4] + 0.85, 2.4, 3.0, -0.36, -0.28); t.box('#8d8a84', X3[0] - 1.05, X3[0] + 1.05, -1, 3.0, -0.36, -0.3); t.detail(0.04, () => { for (let y = -0.1; y < 3; y += 0.12) t.box('#7f7c76', X3[0] - 1.05, X3[0] + 1.05, y, y + 0.02, -0.3, -0.285); }); });
    under(q); portico(q); runs(q, M3, side3, X3);
  },
};
export const b3 = house(S, 'N3', { id: 'context-1067', up: 0.4, photos: ['commons:Bartensteingasse 04.JPG', 'commons:Bartensteingasse 03.JPG'], top: EAVES, wall: M3.wall, trim: M3.trim, rough: M3.low, sash: M3.sash, foot: M3.foot, members, storeys: storeys(M3, 1.36, WIDE), sides: [side3] });

