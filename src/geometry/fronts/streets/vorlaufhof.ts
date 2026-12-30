import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { curl, sprig, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { GLASS } from './councilKit';
import { side } from './seitenstettenhof';
import { bay } from './vorlaufhofBay';
import { banded, bigCornice, capital, CAP, crown, DEEP, FIELD, hood, JOINT, LEAD, middle, panel, sash, SEAM, SPAN, TRIM, WALL } from './vorlaufhofParts';
import { hung, wide } from './wollzeileOdd';

/** Vorlauf-Hof, Vorlaufstraße 1 and Sterngasse 6: eleven and ten axes between pilasters and a round corner with a statue in a niche. See vorlaufhof.photos.md. */
export const pieces: Pieces = {};
type V3 = [number, number, number];
const S0: Pt = [172.04, -681.16], S1: Pt = [193.92, -668.7], U0: Pt = [200.61, -673.01], U1: Pt = [198.42, -700.63], LS = 25.18, LU = 27.71, CUT = SEAM;
const SX = Array.from({ length: 10 }, (_, i) => 2.01 + i * 2.36), UX = Array.from({ length: 11 }, (_, i) => 1.79 + i * 2.41);
const BROWN: Mat = 'sash#4a2f24', BLUE: Mat = 'sash#2f3a4e', GREY = '#3f3e3a', RED: Mat = 'sash#7f2623', STRIP: Mat = 'sash#b3a765', STONE = '#a3a39c';

/** everything above the ground floor from x0 to x1; `ends`: the wall is closed there by half a pier */
const storeys = (g: Part, xs: number[], x0: number, x1: number, step: number, sill: number, seed: number): void => {
  const h = SPAN / 2, cuts = [x0, ...xs.flatMap((x) => [x - h, x + h]), x1], mids = [xs[0] - step / 2, ...xs.map((x) => x + step / 2)].filter((m) => m - 0.41 > x0 - 0.02 && m + 0.41 < x1 + 0.45);
  for (let i = 0; i < cuts.length; i += 2) { const [a, b] = [cuts[i], cuts[i + 1]]; if (b - a < 0.05) continue; banded(g, a, b, sill, 7.78, 7); banded(g, a, b, 8.96, 11.36, 7); g.box(WALL, a, b, 11.36, 11.98, DEEP - 0.2, 0, true); g.box(TRIM, a - 0.03, b + 0.03, 11.98, 12.03, DEEP, 0.04, true); g.box(TRIM, a - 0.05, b + 0.05, 12.03, CAP, DEEP, 0.08, true); }
  xs.forEach((x, i) => {
    sash(g, x, sill, SPAN, 7.7 - sill, -0.42, seed + i * 7, { upper: true }); sash(g, x, 8.98, SPAN, 2.25, -0.42, seed + i * 7 + 1, { upper: true }); g.box(WALL, x - h, x + h, 7.66, 7.8, -0.45, -0.03, true);
    // flat arch of three stones over the second storey
    g.box(WALL, x - h, x + h, 11.2, CAP, -0.45, -0.07, true); for (const o of [[[-0.14, 11.2], [0.14, 11.2], [0.21, 11.95], [-0.21, 11.95]], [[-0.62, 11.2], [-0.26, 11.2], [-0.38, 11.95], [-0.66, 11.95]], [[0.26, 11.2], [0.62, 11.2], [0.66, 11.95], [0.38, 11.95]]] as Pt[][]) g.prism(TRIM, o.map(([u, v]): Pt => [x + u, v]), -0.07, 0.0);
    sash(g, x, 12.62, 1.0, 2.16, -0.45, seed + i * 7 + 2); sash(g, x, 16.2, 1.0, 1.94, -0.45, seed + i * 7 + 3, { arch: true, cross: 0.71 }); sash(g, x, 19.78, 0.94, 1.76, -0.33, seed + i * 7 + 4, { cross: 0.62 });
    third(g, x); fourth(g, x); hood(g, x, DEEP);
  });
  const w = xs.flatMap((x): Win[] => [{ x, w: 1.0, lo: 12.62, hi: 14.78 }, { x, w: 1.0, lo: 16.2, hi: 18.14, arch: true }]); g.wall(WALL, x0, x1, CAP, 19.12, w, DEEP, 0.3);
  g.wall(WALL, x0, x1, 19.6, 21.8, xs.map((x) => ({ x, w: 0.94, lo: 19.78, hi: 21.54 })), -0.04, 0.32); for (const x of xs) g.box(TRIM, x - 0.55, x + 0.55, 21.54, 21.6, -0.04, 0.01, true);
  for (const m of mids) { g.box(WALL, m - 0.41, m + 0.41, CAP, 18.28, DEEP, 0, true); capital(g, m); g.box(WALL, m - 0.58, m + 0.58, 19.68, 21.54, -0.04, 0.02, true); panel(g, m, 19.78, 0.92, 0.02); }
};
/** frame of the third storey with rounded upper corners, sill on six teeth */
const third = (g: Part, x: number): void => stamp(g, 'vh third', x, 0, DEEP, (q) => {
  for (const s of [-1, 1]) { q.box(TRIM, s < 0 ? -0.62 : 0.5, s < 0 ? -0.5 : 0.62, 12.62, 14.9, 0, 0.06, true); q.box(TRIM, s < 0 ? -0.67 : 0.62, s < 0 ? -0.62 : 0.67, 12.62, 14.9, 0, 0.09, true); const arc = Array.from({ length: 6 }, (_, k): Pt => { const a = (k / 5) * (Math.PI / 2); return [s * (0.24 + 0.26 * Math.sin(a)), 14.52 + 0.26 * Math.cos(a)]; }); q.prism(TRIM, (s > 0 ? [[0.505, 14.785], ...arc] : [[-0.505, 14.785], ...[...arc].reverse()]) as Pt[], -0.27, 0.03); }
  q.box(TRIM, -0.67, 0.67, 14.78, 14.92, 0, 0.06, true); q.box(TRIM, -0.74, 0.74, 12.4, 12.46, 0, 0.17, true); q.box(TRIM, -0.78, 0.78, 12.46, 12.55, 0, 0.26, true); q.box(LEAD, -0.79, 0.79, 12.55, 12.575, -0.05, 0.275, true); q.box(TRIM, -0.5, 0.5, 12.55, 12.62, -0.27, 0.02, true); for (let k = 0; k < 6; k++) q.box(TRIM, -0.6 + k * 0.24 - 0.06, -0.6 + k * 0.24 + 0.06, 12.24, 12.4, 0, 0.13, true);
});
/** arch of the fourth storey on imposts, its jambs in thin courses */
const fourth = (g: Part, x: number): void => stamp(g, 'vh fourth', x, 0, DEEP, (q) => {
  const sp = 17.64; q.box(TRIM, -0.72, 0.72, 16.0, 16.05, 0, 0.13, true); q.box(TRIM, -0.77, 0.77, 16.05, 16.14, 0, 0.23, true); q.box(LEAD, -0.78, 0.78, 16.14, 16.165, -0.05, 0.245, true); q.box(TRIM, -0.5, 0.5, 16.14, 16.2, -0.27, 0.02, true);
  q.arc(TRIM, 0, sp, 0.5, 0.58, 0, 0.05, 0, Math.PI, 10); q.arc(TRIM, 0, sp, 0.58, 0.72, 0, 0.1, 0, Math.PI, 10);
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-0.78, -0.5] : [0.5, 0.78]; q.box(WALL, a, b, 16.2, sp - 0.22, 0, 0.05, true); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box(JOINT, a, b, 16.4 + k * 0.17, 16.412 + k * 0.17, 0.05, 0.052); }); q.box(TRIM, a - 0.02, b + 0.02, sp - 0.24, sp - 0.2, 0, 0.08, true); q.box(TRIM, a, b, sp - 0.2, sp - 0.1, 0, 0.06, true); q.box(TRIM, a - 0.05, b + 0.05, sp - 0.1, sp, -0.02, 0.13, true); }
});
const around = (g: Part, a: number, b: number, c: number, d: number, ends: [boolean, boolean]): void => { bigCornice(g, a, b, ends); middle(g, a, b, ends); crown(g, c, d, a, b, ends); };

// ---------------------------------------------------------------- Sterngasse
const sterngasse = (g: Part, xs: number[], x0: number, x1: number): void => {
  const h = 0.69, cuts = [x0, ...xs.flatMap((x) => [x - h, x + h]), x1]; for (let i = 0; i < cuts.length; i += 2) { banded(g, cuts[i], cuts[i + 1], 0.36, 4.0, 10, 0, -0.55); g.box(STONE, cuts[i], cuts[i + 1], -3, 0.36, -0.55, 0.03, true); }
  xs.forEach((x, i) => { g.box(BLUE, x - h, x + h, -3, 0.5, -0.56, -0.46, true); g.box(BLUE, x - h, x + h, 3.0, 3.09, -0.5, -0.4, true); for (const s of [-1, 1]) { g.pane({ x: x + s * h * 0.5, w: h, lo: 0.5, hi: 3.0 }, -0.5, BLUE, 1, 1, 0.075, GLASS); if ((i * 3 + s) % 4 < 2) g.flat('sash#8c8a80', x + s * h * 0.5 - h / 2 + 0.08, x + s * h * 0.5 + h / 2 - 0.08, 0.58, 1.75, -0.488); } g.pane({ x, w: h * 2, lo: 3.09, hi: 4.0 }, -0.5, BLUE, 2, 1, 0.075, GLASS); });
  g.box(WALL, x0, x1, 4.0, 4.06, -0.55, 0, true); banded(g, x0, x1, 4.0, 5.46, 4, 0, -0.4); storeys(g, xs, x0, x1, 2.36, 5.48, 3 + x0);
};
// ---------------------------------------------------------------- Vorlaufstraße
const street = (u: number): number => -0.33 - u * 0.0538;
const klos = (g: Part): void => {
  const xs = UX.slice(0, 5), w = 1.42; g.wall(WALL, -0.8, 12.42, -3, 5.36, xs.map((x) => ({ x: x + 0.02, w, lo: street(x) + 0.5, hi: 4.05 })), 0, 0.5); g.box(STONE, -0.8, 1.05, -3, street(0) + 0.5, 0, 0.03, true); hung(g, TRIM, [[0, 0], [0.05, 0.02], [0.07, 0.08], [0.16, 0.12], [0.18, 0.2], [0, 0.22]], -0.4, 12.5, 5.28);
  xs.forEach((x0, i) => { const x = x0 + 0.02, h = w / 2, z = -0.3, lo = street(x) + 0.5; g.shop('fashion', x - h + 0.06, x + h - 0.06, lo + 0.06, 2.28, z, { frame: '#4a2f24', unit: [xs[0], xs[4]], seed: 0.15 + i * 0.17 }); g.pane({ x, w: w - 0.12, lo: 2.72, hi: 4.0 }, z, BROWN, 1, 1, 0.06, '#2b2f38'); g.box(STRIP, x - h + 0.06, x + h - 0.06, 2.3, 2.64, z, z + 0.09, true); g.box('#c9c6ba', x - h + 0.04, x + h - 0.04, 2.64, 2.72, z, z + 0.13, true); g.text('sash#5b4d2c', ['FUTTER', 'BORTEN-SPITZEN', 'KNÖPFE-ZIPPE', 'KURZWAREN', 'NÄHSEIDEN'][i], x, 2.4, 0.13, z + 0.094, 0); for (const s of [-1, 1]) g.box(BROWN, x + s * (h - 0.03) - 0.03, x + s * (h - 0.03) + 0.03, lo, 4.05, z - 0.05, z + 0.12, true); g.box(BROWN, x - h, x + h, 3.99, 4.05, z, z + 0.12, true); g.box(BROWN, x - h, x + h, lo, lo + 0.07, z, z + 0.12, true); });
  wide(g, BROWN, 'HEINRICH KLOS', 6.75, 4.34, 0.54, 7.5, 0.02, 0.14);
  // box sign across the pavement
  const t = new Part(); t.box('sash#5d3a28', 0.18, 1.32, 3.42, 5.02, -0.12, 0.12, true); for (const s of [-1, 1]) { const f = new Part(); f.box('sash#dfddd6', -0.55, 0.55, 3.44, 4.56, 0, 0.005, true); f.box('sash#4a2f24', -0.55, 0.55, 4.56, 5.0, 0, 0.005, true); wide(f, 'sash#e6e4de', 'KLOS', 0, 4.66, 0.24, 0.84, 0.006, 0.004); f.text('#28282a', 'ZUGEHÖR', 0, 4.28, 0.13, 0.008, 0); f.text('#28282a', 'FUTTERSTOFFE', 0, 4.03, 0.13, 0.008, 0, 5.7); f.text('#28282a', 'KURZWAREN', 0, 3.78, 0.13, 0.008, 0); f.text('sash#a3322c', 'EN GROS EN DETAIL', 0, 3.55, 0.075, 0.008, 0, 5.8); t.add(f, 0.75, 0, s * 0.12, s > 0 ? 0 : Math.PI); } for (const y of [3.5, 4.95]) t.limb('sash#3a3532', [0, y, 0], [0.2, y, 0], 0.025, 0.025, 5); g.add(t, 0.86, 0, 0, -Math.PI / 2);
};
const portal = (g: Part): void => {
  const x = 14.0, f = street(x), k: Mat = TRIM; g.wall(WALL, 12.42, 15.98, -3, 5.36, [{ x, w: 1.9, lo: -3, hi: 4.1 }], 0, 0.5); g.box('#6b655b', x - 0.96, x + 0.96, f - 0.6, f + 0.03, -1.3, 0.2, true); for (const s of [-1, 1]) g.quad('#a9a498', ...((s < 0 ? [[x - 0.95, -3, -0.4], [x - 0.95, -3, -1.2], [x - 0.95, 4.1, -1.2], [x - 0.95, 4.1, -0.4]] : [[x + 0.95, -3, -1.2], [x + 0.95, -3, -0.4], [x + 0.95, 4.1, -0.4], [x + 0.95, 4.1, -1.2]]) as [V3, V3, V3, V3]), 0.6);
  // the door stands back under an arch
  const w = 1.9, sp = 2.75; g.wall('#b5afa3', x - 0.95, x + 0.95, -3, 4.1, [{ x, w: 1.6, lo: -3, hi: sp + 0.8, arch: true }], -1.1, 0.2); g.box(BROWN, x - 0.8, x + 0.8, -3, 2.0, -1.36, -1.28, true); for (const s of [-1, 1]) { g.pane({ x: x + s * 0.38, w: 0.6, lo: f + 0.95, hi: 1.92 }, -1.27, BROWN, 1, 2, 0.06, GLASS); g.box('sash#3b251d', x + s * 0.38 - 0.27, x + s * 0.38 + 0.27, f + 0.15, f + 0.8, -1.28, -1.25, true); } g.box(BROWN, x - 0.8, x + 0.8, 2.0, 2.14, -1.32, -1.2, true); g.pane({ x, w: 1.6, lo: 2.14, hi: sp + 0.8, arch: true }, -1.3, BROWN, 2, 1, 0.07, GLASS); void w;
  // two thick round pillars, entablature broken forward over them, round hood with a head and wings
  for (const s of [-1, 1]) { const c = x + s * 1.33; g.box(WALL, c - 0.42, c + 0.42, -3, 4.1, 0, 0.22, true); g.lathe(WALL, [[0.4, -3], [0.4, f + 0.45], [0.36, f + 0.5], [0.365, 2.2], [0.335, 3.92], [0.36, 3.95], [0.36, 4.0], [0.33, 4.02], [0.33, 4.12]], c, 0.22, 18); g.box(k, c - 0.4, c + 0.4, 4.1, 4.2, 0, 0.62, true); g.box(k, c - 0.46, c + 0.46, 4.2, 4.33, 0, 0.68, true); }
  g.box(WALL, x - 0.95, x + 0.95, 4.05, 4.4, -0.5, 0.2, true); const path: Pt[] = [[x - 1.75, 0], [x - 1.75, 0.6], [x + 1.75, 0.6], [x + 1.75, 0]]; g.box(WALL, x - 1.74, x + 1.74, 4.33, 4.72, 0, 0.59, true); g.run(path, [[0, 4.6], [0.06, 4.64], [0.1, 4.7], [0.22, 4.74], [0.24, 4.82], [0.3, 4.86], [0.3, 4.92]], k); g.box(k, x - 2.04, x + 2.04, 4.86, 4.92, 0, 0.89, true);
  const R = 1.56, a = 0.62, cy = 4.92 - Math.sin(a) * R + 0.02; g.arc(k, x, cy, R - 0.16, R, 0, 0.84, a, Math.PI - a, 14); g.arc(LEAD, x, cy, R, R + 0.02, 0, 0.86, a, Math.PI - a, 14); g.arc(FIELD, x, cy, 0, R - 0.16, 0, 0.42, a, Math.PI - a, 14); g.box(FIELD, x - 1.1, x + 1.1, 4.9, 5.05, 0, 0.42, true);
  g.ball(k, [x, 5.24, 0.66], [0.14, 0.18, 0.14], 9); g.ball(k, [x, 5.36, 0.64], [0.17, 0.11, 0.14], 8); g.ball(k, [x, 5.22, 0.8], [0.025, 0.045, 0.03], 5); g.ball(k, [x, 5.02, 0.64], [0.17, 0.12, 0.15], 7); for (const s of [-1, 1]) { curl(g, k, x + s * 0.3, 5.28, 0.13, s, 0.42, 0.7); for (let i = 0; i < 4; i++) sprig(g, k, x + s * 0.2, 5.2 - i * 0.04, s > 0 ? 0.75 - i * 0.3 : Math.PI - 0.75 + i * 0.3, 0.55, 0.16, 0.5, 0.14); g.limb(k, [x + s * 0.12, 5.02, 0.7], [x + s * 0.2, 4.74, 0.8], 0.06, 0.03, 6); }
};
const stoneShop = (g: Part): void => {
  const a = 15.98, b = LU, hi = 4.06, cuts = [16.5, 19.4, 22.35, 25.2, 26.95], z = -0.35; g.wall(GREY, a, b, -3.5, 5.24, [{ x: (cuts[0] + cuts[4]) / 2, w: cuts[4] - cuts[0], lo: -1.0, hi }], 0.04, 0.5); hung(g, TRIM, [[0, 0], [0.05, 0.02], [0.07, 0.08], [0.16, 0.12], [0.18, 0.2], [0, 0.22]], 16.0, b, 5.26); for (const u of [18.3, 20.9, 23.6, 26.1]) g.box('#2f2e2b', u - 0.006, u + 0.006, hi, 5.24, 0.03, 0.043, true);
  g.box('#33322f', cuts[0], cuts[4], -3, -0.75, z - 0.1, -0.1, true); for (let k = 0; k < 4; k++) { const [l, r] = [cuts[k], cuts[k + 1]], door = k === 2; g.shop('fashion', l, r, door ? street(r) + 0.08 : -0.75, 2.45, z, { frame: '#4c2422', unit: [cuts[0], cuts[4]], door, seed: 0.22 + k * 0.19 }); g.pane({ x: (l + r) / 2, w: r - l, lo: 3.1, hi }, z, 'sash#63605a', 1, 1, 0.06, '#33363a'); } for (const u of cuts) g.box('sash#5a2523', u - 0.05, u + 0.05, -1.0, hi, z - 0.05, z + 0.12, true); g.box(RED, cuts[0] - 0.12, cuts[4] + 0.1, 2.45, 3.1, z, 0.1, true); g.box('sash#c9c6bf', cuts[0] - 0.2, cuts[0] - 0.12, 2.43, 3.12, z, 0.1, true);
};
/** one box dormer near the end of the house, chimneys and the roof itself, down to the gutter of the photographs */
const TILE: Mat = 'tile#70605a', FIRE = '#b5ada0', Y = 22.7;
const flat3 = (q: Part, m: Mat, l: V3[]): void => { for (let i = 1; i + 1 < l.length; i++) { const [a, b, c] = [l[0], l[i], l[i + 1]], up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (up >= 0) q.tri(m, a, b, c); else q.tri(m, a, c, b); } };
const stack = (q: Part, x: number, z: number, ry: number, l: number, w: number, y0: number, y1: number): void => { const c = new Part(); c.box(FIRE, -l / 2, l / 2, y0, y1, -w / 2, w / 2, true); c.box('#8d867b', -l / 2 - 0.06, l / 2 + 0.06, y1 - 0.12, y1, -w / 2 - 0.06, w / 2 + 0.06, true); for (let k = 0; k < Math.floor(l / 0.55); k++) c.lathe('#8a5b47', [[0.11, y1], [0.1, y1 + 0.42]], -l / 2 + 0.3 + k * 0.55, 0, 8); q.add(c, x, 0, z, ry); };
const S2: V3 = [185.29, 28.4, -680.51], K: V3 = [195, 28.6, -674.91], E: V3 = [192.6, 28.4, -700.25];
const roofSterngasse = (q: Part): void => { const W: V3 = [175.09, 28.4, -686.41]; flat3(q, TILE, [[S0[0], Y, S0[1]], [185.29, Y, -673.5], S2, W]); flat3(q, TILE, [S2, [185.3, 24.6, -685.62], [178.56, 24.6, -689.55], [176.4, 24.6, -690.7], W]); q.volume([[178.56, -689.55], [177.31, -690.28], [176.51, -688.91], [177.84, -688.29]], 24.3, 26.12, 'metal#6d716f', FIRE); stack(q, 180.35, -683.99, 0.53, 5.5, 0.9, 27, 29.4); stack(q, 183.78, -682.05, 0.46, 1.3, 0.85, 27, 29.3); stack(q, 176.0, -686.9, 1.05, 2.6, 0.9, 26.5, 29.2); };
const roofCorner = (q: Part): void => {
  const arc = Array.from({ length: 13 }, (_, i): V3 => { const a = (-88.7 + (172.2 * i) / 12) * (Math.PI / 180), r = 3.9; return [197.4 + r * (Math.sin(a) * 0.8412 + Math.cos(a) * 0.5407), Y, -670.5 + r * (-Math.sin(a) * 0.5407 + Math.cos(a) * 0.8412)]; });
  flat3(q, TILE, [[185.29, Y, -673.5], [S1[0], Y, S1[1]], K, S2]); q.curve(() => { const l: V3[] = [[S1[0], Y, S1[1]], ...arc, [U0[0], Y, U0[1]]]; for (let i = 0; i + 1 < l.length; i++) flat3(q, TILE, [l[i], l[i + 1], K]); }); flat3(q, TILE, [[U0[0], Y, U0[1]], [U1[0], Y, U1[1]], E, K]);
  flat3(q, TILE, [E, [187.81, 25.05, -699.92], [189.55, 25.1, -684.78], [188.54, 24.6, -684.1], K]); flat3(q, TILE, [K, [188.54, 24.6, -684.1], [185.3, 24.6, -685.62], S2]);
  stack(q, 193.2, -681.93, 1.48, 1.2, 0.8, 26.5, 29.4); stack(q, 192.9, -690.24, 1.48, 4.8, 0.77, 26.5, 29.4); stack(q, 194.0, -676.6, 0.92, 3.4, 0.9, 27, 29.6); stack(q, 192.2, -697.0, 1.48, 3.6, 0.8, 26.5, 29.3);
  side(q, U0, U1, [[0, 0], [0, 0]], (g) => { const m: Mat = 'metal#8f9594'; g.box(m, 24.6, 27.5, 23.1, 25.5, -4.2, -1.0, true); g.box(m, 24.5, 27.6, 25.5, 25.62, -4.2, -0.85, true); for (let k = 0; k < 3; k++) g.pane({ x: 25.13 + k * 0.92, w: 0.88, lo: 23.95, hi: 25.4 }, -0.98, 'sash#6b6f70', 1, 1, 0.05, GLASS); });
};
const ZERO: [number[], number[]] = [[0.08, 0.09, 0.07, 0.03, 0.0, 0.01, 0.0, -0.01], [0.11, 0.09, 0.08, 0.07, 0.05, 0.04, 0.02, 0.01]], DOWN: [number[], number[]] = [[-0.33, -0.55, -0.77, -0.95, -1.08, -1.22, -1.4, -1.55, -1.68, -1.82], [-0.39, -0.61, -0.81, -0.98, -1.1, -1.28, -1.44, -1.6, -1.73, -1.87]];
pieces.vorlaufhofWest = (p) => { const W = new Part(); side(W, S0, S1, ZERO, (g) => { sterngasse(g, SX.slice(0, 6), 0, CUT); around(g, 0, CUT, 0, CUT, [true, false]); }); roofSterngasse(W); home(p, W, S0, [185.29, -673.5]); };
pieces.vorlaufhof = (p) => {
  const W = new Part(); side(W, S0, S1, ZERO, (g) => { sterngasse(g, SX.slice(6), CUT, LS + 0.55); around(g, CUT, LS + 0.55, CUT, LS, [false, false]); for (const [y0, y1, z] of [[CAP, 19.12, 0], [19.6, 21.8, -0.04]]) g.box(WALL, 24.84, LS + 0.56, y0, y1, DEEP - 0.2, z); });
  side(W, U0, U1, DOWN, (g) => { klos(g); portal(g); stoneShop(g); storeys(g, UX, -0.95, LU, 2.41, 5.5, 40); around(g, -0.95, LU, -0.3, LU, [false, true]); g.box(WALL, -1.0, 0.18, CAP, 19.12, DEEP - 0.2, 0); }); roofCorner(W); W.add(bay(), 0, 0, 0); home(p, W, [185.29, -673.5], S1);
};
/** from places on the map to the first line of the plan */
const home = (p: Part, W: Part, [ax, az]: Pt, [bx, bz]: Pt): void => { const l = Math.hypot(bx - ax, bz - az), [ux, uz] = [(bx - ax) / l, (bz - az) / l]; p.add(W, -(ax * ux + az * uz), 0, ax * uz - az * ux, Math.atan2(uz, ux)); };

const PHOTOS = ['commons:Vorlauf-Hof 01.jpg', 'commons:Vorlauf-Hof 02.jpg', 'commons:Wien 01 Vorlaufstraße 01 a.jpg'];
const base = { photos: PHOTOS, shop: -1, open: true, wall: WALL, trim: TRIM, sashes: 'sash#d3d2cb', rows: [NONE], top: 22.7, clear: 1.4 };
export const fronts: FrontPlan[] = [
  { ...base, house: 'context-2742', bare: Array.from({ length: 14 }, (_, i) => i), lines: Array.from({ length: 14 }, (_, i) => ({ edges: [i], at: [0.5] })), members: [place(0, 9.88, []).put('vorlaufhof')] },
  { ...base, house: 'context-1757', bare: [2], lines: [{ edges: [2], at: [0.5] }], members: [place(0, 15.3, []).put('vorlaufhofWest')] },
];
