import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { scrollwork } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { archivolt, corbels, fluted, joints } from '../arkaden/kit';
import { cheek, tent } from '../arkaden/block';
import { belt, cornice, niche, row, shield, type Bay, type Row } from '../arkaden/house';
import { nude, type Pose } from '../burgtheater/kit';
import { herm } from '../palais-schwarzenbergplatz/parts';
import { blocks, bracket, stamp } from '../palais-ephrussi/kit';
import { fan } from './walk';
import { CUT, IRON, LOW, ROUGH, SASH, SLATE, SPRING, TRIM, WALL, ZINC } from './paint';

/**
 * Storeys, towers and side walls. Heights and axes measured in "Reichsratsstraße 05" and "Wien - Reichsratstrasse - View SW" with the
 * cameras found from the surveyed piers; 0.1 m between the two pictures.
 */
const GLASS = '#3a454b';
const base = { trim: TRIM, sash: SASH, glass: GLASS };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** iron rail in scrolls between two points at depth z */
const iron = (p: Part, x0: number, x1: number, y: number, z: number, h = 1.0): void => { scrollwork(p, IRON, x0, x1, y + 0.07, y + h - 0.05, z, h * 0.52); p.box(IRON, x0, x1, y + h - 0.04, y + h + 0.01, z - 0.03, z + 0.04, true); };
/** the same going back to the wall at x */
const ironSide = (p: Part, x: number, y: number, d: number, h = 1.0): void => p.on([x, 0], [x, d], (q, l) => { for (const s of [0, 1]) { const t = new Part(); scrollwork(t, IRON, 0, l, y + 0.07, y + h - 0.05, 0, h * 0.52); q.add(t, s ? l : 0, 0, 0, s ? Math.PI : 0); } q.box(IRON, 0, l, y + h - 0.04, y + h + 0.01, -0.03, 0.03, true); });
/** stone slab with a moulded edge; `y` its floor */
function slab(p: Part, x0: number, x1: number, y: number, d: number, h = 0.34): void {
  p.box(TRIM, x0, x1, y - h, y, 0, d, true);
  p.run([[x0, 0], [x0, d], [x1, d], [x1, 0]], [[0, y - h], [0.03, y - h + 0.03], [0.03, y - h * 0.55], [0.1, y - h * 0.36], [0.1, y - 0.03], [0, y]], TRIM);
}
/** long console: a big scroll under the slab, drawn in to a small one below */
const SWING: Pt2[] = [[0, 0], [0.2, 0.01], [0.28, 0.06], [0.27, 0.13], [0.2, 0.2], [0.22, 0.42], [0.32, 0.6], [0.55, 0.7], [0.86, 0.72], [0.99, 0.79], [0.98, 0.88], [0.9, 0.93], [0.94, 0.94], [0.94, 1], [0, 1]];
const console13 = (p: Part, x: number, y0: number, y1: number, d: number, w = 0.34): void => stamp(p, `c13${(y1 - y0).toFixed(2)}${d}${w}`, x, y0, 0, (q) => {
  const h = y1 - y0;
  const o = SWING.map(([a, b]): Pt2 => [a * d, b * h]);
  q.curve(() => { for (let i = 0; i + 2 < o.length; i++) q.quad(TRIM, [-w / 2, o[i][1], o[i][0]], [w / 2, o[i][1], o[i][0]], [w / 2, o[i + 1][1], o[i + 1][0]], [-w / 2, o[i + 1][1], o[i + 1][0]]); });
  for (const s of [-1, 1]) for (let i = 1; i + 2 < o.length; i++) { const [a, b, c]: V3[] = [[(s * w) / 2, h, 0], [(s * w) / 2, o[i][1], o[i][0]], [(s * w) / 2, o[i + 1][1], o[i + 1][0]]]; if (i === 1) q.tri(TRIM, s > 0 ? [a[0], 0, 0] : a, s > 0 ? a : [a[0], 0, 0], b, 0.92); q.tri(TRIM, a, s > 0 ? c : b, s > 0 ? b : c, 0.92); }
  // volutes on the cheeks, two fillets down the front, leaf at the bend
  q.detail(0.08, () => { for (const s of [-1, 1]) q.on(s > 0 ? [w / 2, d] : [-w / 2, 0], s > 0 ? [w / 2, 0] : [-w / 2, d], (g, l) => { const at = (z: number): number => (s > 0 ? l - z : z); g.arc(TRIM, at(d * 0.8), h * 0.82, 0.03, h * 0.075, 0, 0.03, 0, Math.PI * 2, 10); g.arc(TRIM, at(d * 0.15), h * 0.08, 0.02, h * 0.045, 0, 0.025, 0, Math.PI * 2, 8); });
    for (const s of [-1, 1]) for (let i = 4; i < 7; i++) q.limb(TRIM, [s * w * 0.36, o[i][1], o[i][0]], [s * w * 0.36, o[i + 1][1], o[i + 1][0]], 0.028, 0.028, 4);
    q.add(leafy(w * 0.8, h * 0.34), 0, h * 0.16, d * 0.2); });
  q.box(TRIM, -w / 2 - 0.04, w / 2 + 0.04, h - 0.09, h, 0, d + 0.04);
});
const leafy = (w: number, h: number): Part => { const q = new Part(); leaf(q, TRIM, [0, h], [0, 0], w, 0.02, 0.09); return q; };

/** carved panel between two windows */
const panel = (p: Part, x: number, y0: number, y1: number, w: number): void => stamp(p, `panel13${w}${y1 - y0}`, x, y0, 0, (q) => {
  const h = y1 - y0;
  for (const [a, b, c, d] of [[-w / 2, w / 2, 0, 0.09], [-w / 2, w / 2, h - 0.09, h], [-w / 2, -w / 2 + 0.09, 0.09, h - 0.09], [w / 2 - 0.09, w / 2, 0.09, h - 0.09]]) q.box(TRIM, a, b, c, d, 0, 0.05);
  shield(q, TRIM, 0, h / 2, 0.01, w * 0.62, h * 0.8);
});

/** cornice under the bel étage on consoles with small shields between them */
function middle(p: Part, x0: number, x1: number): void {
  p.run([[x0, 0], [x1, 0]], [[0, 11.62], [0.08, 11.66], [0.08, 11.78], [0.03, 11.82]], TRIM);
  corbels(p, TRIM, x0, x1, 11.8, 12.46, 0.42, 0.81, 0.26, true);
  p.run([[x0, 0], [x1, 0]], [[0, 12.44], [0.44, 12.46], [0.44, 12.58], [0.5, 12.62], [0.6, 12.78], [0.6, 12.9], [0, 12.97]], TRIM);
}
/** cornice over the arches: big square teeth below a plate */
function toothed(p: Part, x0: number, x1: number): void {
  p.run([[x0, 0], [x1, 0]], [[0, 7.92], [0.05, 7.95], [0.05, 8.02], [0, 8.04]], TRIM);
  p.dentils(TRIM, x0 + 0.05, x1 - 0.05, 8.02, 8.3, 0, 0.26, 0.41, 0.2);
  p.run([[x0, 0], [x1, 0]], [[0, 8.28], [0.3, 8.3], [0.3, 8.44], [0.33, 8.5], [0.38, 8.58], [0.38, 8.66], [0, 8.76]], TRIM);
}

/** storeys over the cornice of the arches with windows on the axes xs */
function storeys(p: Part, l: number, xs: number[], o: { face: Row['face']; pairs?: boolean }): void {
  const at = (w: number): Bay[] => xs.map((x) => ({ x, w }));
  const g = { ...base, wall: WALL, rough: CUT };
  row(p, 0, l, { ...g, face: o.face, course: 0.42, y0: 8.55, y1: 12.92, lo: 9.3, hi: 11.42, frame: 0.17, sill: false, bays: at(1.08) });
  p.run([[0, 0], [l, 0]], [[0, 9.02], [0.09, 9.05], [0.09, 9.18], [0, 9.22]], TRIM);
  middle(p, 0, l);
  row(p, 0, l, { ...g, y0: 12.9, y1: 18.72, lo: 13.88, hi: 16.66, frame: 0.2, head: 'gable', frieze: 0.12, gable: 0.92, out: 0.34, apron: 'balusters', face: 'joints', course: 0.7, len: 0, bays: at(1.14) });
  for (const x of xs) shield(p, TRIM, x, 17.62, 0.08, 1.05, 0.62);
  row(p, 0, l, { ...g, y0: 18.7, y1: 22.15, lo: 19.05, hi: 20.96, frame: 0.17, head: 'crest', frieze: 0.1, gable: 0.42, out: 0.32, bays: at(1.06) });
  for (const x of xs) { p.run([[x - 0.9, 0], [x + 0.9, 0]], [[0, 18.72], [0.1, 18.76], [0.22, 18.86], [0.22, 18.94], [0, 18.98]], TRIM); for (const s of [-1, 1]) shield(p, TRIM, x + s * 0.78, 18.62, 0.02, 0.2, 0.3); }
  belt(p, TRIM, 0, l, 22.1, 23.0, 0.42, true);
  p.dentils(TRIM, 0.05, l - 0.05, 22.34, 22.46, 0, 0.2, 0.2, 0.11);
  row(p, 0, l, { ...g, y0: 22.95, y1: 25.2, lo: 23.56, hi: 25.02, frame: 0.14, sill: false, bays: at(1.02) });
  cornice(p, TRIM, 0, l, 25.24, 26.64, 1.0, 0.74);
}
/** metal band behind the gutter with palmettes on it */
export function crown(p: Part, x0: number, x1: number, z: number): void {
  p.box(ZINC, x0, x1, 26.55, 27.0, z - 0.2, z, true);
  const n = Math.round((x1 - x0) / 1.18);
  for (let i = 0; i < n; i++) stamp(p, 'crown13', x0 + ((i + 0.5) * (x1 - x0)) / n, 26.9, z, (q) => { q.box(ZINC, -0.15, 0.15, 0, 0.12, -0.14, 0.06, true); q.box(ZINC, -0.11, 0.11, 0.12, 0.34, -0.1, 0.02, true); q.arc(ZINC, 0, 0.34, 0.001, 0.13, -0.1, 0.02, 0, Math.PI, 8); });
}

const POSES: Pose[] = [
  { arms: [[0.02, 0.32], [-0.1, 0.18]], legs: [[0.01, -0.01], [-0.03, 0.05]], robe: true, lean: 0.01 },
  { arms: [[-0.14, 0.12], [0.06, 0.02]], legs: [[0.04, -0.04], [0, 0.01]], robe: true, lean: -0.012 },
  { arms: [[0.05, 0.4], [-0.04, -0.3]], legs: [[0, 0.0], [0.04, -0.03]], robe: true, lean: 0.014 },
  { arms: [[-0.05, -0.36], [0.12, -0.14]], legs: [[-0.03, 0.05], [0.0, 0.01]], robe: true, lean: 0 },
];

/** long front between the towers: x runs from the first tower; `arches` middle and radius, `strips` middles of the piers */
export function long(p: Part, l: number, arches: Array<{ c: number; r: number }>, strips: number[]): void {
  p.wall(LOW, 0, l, SPRING, 8.6, arches.map(({ c, r }) => ({ x: c, w: r * 2, lo: SPRING, hi: SPRING + r, arch: true })), 0, 1.15);
  p.box(LOW, 0, arches[0].c - arches[0].r, SPRING - 0.012, SPRING, -1.15, 0); arches.forEach(({ c, r }, i) => p.box(LOW, c + r, i + 1 < arches.length ? arches[i + 1].c - arches[i + 1].r : l, SPRING - 0.012, SPRING, -1.15, 0));
  for (const { c, r } of arches) {
    fan(p, ROUGH, c, SPRING, r, (a) => Math.min(3.05, 2.62 / Math.max(0.01, Math.abs(Math.cos(a))), 2.74 / Math.max(0.01, Math.sin(a))), 15, 0.06);
    stamp(p, 'mask13', c, SPRING + r - 0.12, 0.02, (q) => { q.box(TRIM, -0.24, 0.24, 0, 0.62, 0, 0.14); q.run([[-0.28, 0], [0.28, 0]], [[0.14, 0.54], [0.24, 0.6], [0.24, 0.68], [0, 0.72]], TRIM); q.box(TRIM, -0.18, 0.18, -0.06, 0, 0, 0.16); mask(q, TRIM, 0, 0.29, 0.13, 0.5); });
  }
  blocks(p, ROUGH, 0.02, l - 0.02, SPRING + 0.02, 7.55, 0.465, 0, 0.05, { arches: arches.map(({ c }) => ({ x: c, y: SPRING, r: 3.08 })), len: 0.9 });
  p.run([[0, 0], [l, 0]], [[0, 7.55], [0.05, 7.57], [0.05, 7.63], [0, 7.65]], TRIM);
  for (const x of strips) {
    const [a, b] = [Math.max(0, x - 0.6), Math.min(l, x + 0.6)];
    p.box(LOW, a, b, SPRING, 7.1, 0, 0.17); blocks(p, ROUGH, a + 0.01, b - 0.01, SPRING + 0.02, 7.08, 0.465, 0.17, 0.06, { len: 2 });
    p.run([[a, 0], [a, 0.17], [b, 0.17], [b, 0]], [[0, 7.08], [0.03, 7.12], [0.03, 7.36], [0.1, 7.46], [0.13, 7.52], [0.13, 7.6], [-0.17, 7.63]], TRIM);
  }
  toothed(p, 0, l);
  const xs = arches.flatMap(({ c }) => [c - 1.62, c + 1.62]);
  storeys(p, l, xs, { face: 'plain', pairs: true });
  // lowest storey: panels between all windows
  xs.forEach((x, i) => { if (i) panel(p, (x + xs[i - 1]) / 2, 9.35, 11.45, 1.12); });
  for (const x of [0.32, l - 0.32]) panel(p, x, 9.35, 11.45, 0.56);
  arches.forEach(({ c }, i) => {
    // niche with a goddess between the two windows, mask over it, wreath one storey higher
    niche(p, TRIM, '#b7b4aa', c, 14.35, 16.5, 0.86);
    p.box(TRIM, c - 0.5, c + 0.5, 12.95, 14.06, 0, 0.3); shield(p, TRIM, c, 13.5, 0.3, 0.6, 0.55);
    nude(p, TRIM, c, 14.36, 0.12, 1.72, POSES[i % 4], 0.62);
    stamp(p, 'mask over niche', c, 17.55, 0.04, (q) => { mask(q, TRIM, 0, 0, 0, 0.55); shield(q, TRIM, 0, -0.42, 0, 0.5, 0.3); });
    stamp(p, 'wreath13', c, 20.25, 0, (q) => { q.arc(TRIM, 0, 0, 0.26, 0.37, 0, 0.08, 0, Math.PI * 2, 16); q.ball(TRIM, [0, 0, 0.02], [0.15, 0.17, 0.06], 7); shield(q, TRIM, 0, -0.95, 0, 0.46, 0.95); shield(q, TRIM, 0, 0.6, 0, 0.5, 0.34); });
    panel(p, c, 23.5, 25.05, 1.3);
  });
  for (const x of strips.slice(1, -1)) {
    // giant pilaster through two storeys, half figure over it
    p.box(TRIM, x - 0.55, x + 0.55, 12.95, 14.0, 0, 0.24); p.run([[x - 0.55, 0], [x - 0.55, 0.24], [x + 0.55, 0.24], [x + 0.55, 0]], [[0, 13.86], [0.05, 13.9], [0.05, 14.0], [-0.24, 14.02]], TRIM);
    fluted(p, WALL, x, 0.84, 14.0, 22.1, 0.12, 0.85, 1);
    p.box(TRIM, x - 0.62, x + 0.62, 22.1, 22.96, 0, 0.2); p.run([[x - 0.62, 0], [x - 0.62, 0.2], [x + 0.62, 0.2], [x + 0.62, 0]], [[0, 22.62], [0.3, 22.7], [0.36, 22.86], [0.36, 22.94], [-0.2, 22.98]], TRIM);
    p.box(TRIM, x - 0.36, x + 0.36, 22.96, 25.24, 0, 0.06);
    herm(p, TRIM, x, 22.98, 0.06, 2.2);
  }
  // balconies before the third arch from each end
  for (const i of [2, 5]) {
    const c = arches[i].c;
    slab(p, c - 2.75, c + 2.75, 13.0, 1.3, 0.36);
    iron(p, c - 2.68, c + 2.68, 13.0, 1.22); for (const s of [-1, 1]) ironSide(p, c + s * 2.68, 13.0, 1.22);
    for (const s of [-1, 0, 1]) console13(p, c + s * 2.42, 10.9, 12.64, 1.05, s ? 0.36 : 0.3);
  }
  crown(p, 0, l, 0.75);
}

/** corner tower: `e` the end of this face at the corner of the block (0 left, 1 right), c and r its arch */
export function tower(p: Part, l: number, c: number, r: number, e: 0 | 1, main = true): void {
  p.wall(LOW, 0, l, SPRING, 8.4, [{ x: c, w: r * 2, lo: SPRING, hi: SPRING + r, arch: true }], 0, main ? 1.55 : 1.35);
  // its underside beside the pier
  p.box(LOW, 0, c - r, SPRING - 0.012, SPRING, main ? -1.55 : -1.35, 0); p.box(LOW, c + r, l, SPRING - 0.012, SPRING, main ? -1.55 : -1.35, 0);
  fan(p, TRIM, c, SPRING, r, (_, i) => r + (i % 2 ? 0.62 : 0.46), 13, 0.1);
  blocks(p, ROUGH, 0.02, l - 0.02, SPRING + 0.02, 8.05, 0.455, 0, 0.055, { arches: [{ x: c, y: SPRING, r: r + 0.6 }], len: 1.0 });
  // in the side streets the wall behind the walk ends the arch
  if (!main) { if (e) cheek(p, LOW, ROUGH, TRIM, 0, c - r, SPRING); else cheek(p, LOW, ROUGH, TRIM, c + r, l, SPRING); }
  // lower balcony on three consoles, stops short of the corner
  const far = e ? -0.12 : l + 0.12;
  const [u, v] = e ? [far, l - 0.72] : [0.72, far];
  slab(p, u, v, 8.42, 1.25, 0.36);
  iron(p, u + 0.06, v - 0.06, 8.42, 1.17); for (const x of [u + 0.06, v - 0.06]) ironSide(p, x, 8.42, 1.17);
  for (const s of [-1, 0, 1]) console13(p, c + s * 2.42, s ? 6.95 : 7.25, 8.06, 1.0, 0.36);
  row(p, 0, l, { ...base, wall: LOW, rough: ROUGH, face: 'rough', course: 0.455, y0: 8.36, y1: 12.7, lo: 8.5, hi: 11.52, frame: 0.2, sill: false, bays: [{ x: c - 1.3, w: 1.16 }, { x: c + 1.3, w: 1.16 }] });
  // moulded block on the corner between the two balconies
  const k = e ? l - 0.36 : 0.36;
  p.run([[k - 0.36, 0], [k + 0.36, 0]], [[0, 8.86], [0.06, 8.9], [0.1, 9.12], [0.24, 9.3], [0.24, 9.44], [0.3, 9.5], [0.3, 9.62], [0, 9.66]], TRIM);
  // main balcony runs round the corner
  const [m0, m1] = e ? [far, l + 1.3] : [-1.3, far];
  slab(p, m0, m1, 13.05, 1.3, 0.38);
  iron(p, m0 + 0.06, m1 - 0.08, 13.05, 1.22, 1.02); ironSide(p, e ? m0 + 0.06 : m1 - 0.06, 13.05, 1.22, 1.02);
  for (const s of [-1, 0, 1]) console13(p, c + s * 2.55, 10.65, 12.67, 1.08, 0.38);
  for (const s of [-1, 1]) shield(p, TRIM, c + s * 1.3, 12.24, 0.02, 1.4, 0.55);
  // high arched window between columns, square one over it
  const wide: Win = { x: c, w: 2.32, lo: 13.12, hi: 18.2, arch: true };
  const high: Win = { x: c, w: 1.46, lo: 19.36, hi: 21.3 };
  p.wall(WALL, 0, l, 12.7, 22.2, [wide, high], 0, 0.34);
  p.pane(wide, -0.28, SASH, 3, 0, 0.1, GLASS); p.box(SASH, c - 1.16, c + 1.16, 16.94, 17.12, -0.28, -0.14); p.box(SASH, c - 1.16, c + 1.16, 15.2, 15.3, -0.28, -0.18);
  archivolt(p, TRIM, c, 17.04, [[1.16, 1.26, 0.06], [1.26, 1.42, 0.12]], 0, 0, Math.PI, 22);
  for (const s of [-1, 1]) p.box(TRIM, c + s * 1.29 - 0.13, c + s * 1.29 + 0.13, 13.05, 17.04, 0, 0.1);
  p.pane(high, -0.26, SASH, 2, 1, 0.08, GLASS);
  for (const s of [-1, 1]) p.box(TRIM, c + s * 0.83 - 0.1, c + s * 0.83 + 0.1, 19.2, 21.42, 0, 0.09);
  p.box(TRIM, c - 0.93, c + 0.93, 21.3, 21.44, 0, 0.09); p.run([[c - 1.5, 0], [c + 1.5, 0]], [[0, 18.86], [0.1, 18.9], [0.2, 19.02], [0.2, 19.14], [0, 19.2]], TRIM);
  for (const s of [-1, 1]) shield(p, TRIM, c + s * 0.78, 18.42, 0.02, 0.8, 0.5);
  stamp(p, 'key of the tower', c, 18.12, 0, (q) => { bracket(q, TRIM, 0, 0, 0.8, 0, 0.36, 0.34); shield(q, TRIM, 0, 0.42, 0.3, 0.6, 0.6); });
  for (const s of [-1, 1]) {
    const x = c + s * 1.86;
    stamp(p, 'tower column', x, 13.05, 0.1, (q) => { q.box(TRIM, -0.34, 0.34, 0, 0.5, -0.1, 0.42); q.column(TRIM, 0, 0.04, 0.5, 5.55, 0.27, 16, 0.6); q.box(TRIM, -0.34, 0.34, 5.5, 6.3, -0.1, 0.36); q.run([[-0.34, -0.1], [-0.34, 0.36], [0.34, 0.36], [0.34, -0.1]], [[0, 5.5], [0.05, 5.55], [0.05, 5.7], [0, 5.74], [0, 6.1], [0.12, 6.2], [0.2, 6.36], [0.2, 6.48], [-0.4, 6.52]], TRIM); });
    console13(p, x, 19.58, 21.86, 0.8, 0.36);
  }
  // courses and long blocks at the edges
  joints(p, CUT, 0, l, 13.1, 22.0, 0.445, [{ x: c, w: 5.0, lo: 13, hi: 22.1 }], 0);
  const pair: Array<[number, number]> = [[0.02, 1.05], [l - 1.05, l - 0.02]];
  for (const [a, b] of pair) blocks(p, WALL, a, b, 13.1, 22.0, 0.445, 0, 0.04, { len: 1.4 });
  // top balcony
  slab(p, c - 2.3, c + 2.3, 22.2, 1.05, 0.34);
  iron(p, c - 2.24, c + 2.24, 22.2, 0.97, 0.95); for (const s of [-1, 1]) ironSide(p, c + s * 2.24, 22.2, 0.97, 0.95);
  for (const s of [-1, 1]) shield(p, TRIM, c + s * 0.62, 21.66, 0.02, 0.9, 0.36);
  // two posts, and between them the wall of the upper storey further back
  const back = -0.55;
  const w = 1.18;
  for (const x of [w / 2, l - w / 2]) {
    p.box(WALL, x - w / 2, x + w / 2, 22.0, 26.0, back, 0);
    const ends: Pt2[] = [[x - w / 2, back], [x - w / 2, 0], [x + w / 2, 0], [x + w / 2, back]];
    p.run(ends, [[0, 22.0], [0.1, 22.04], [0.26, 22.24], [0.26, 22.36], [0.1, 22.44], [0, 22.5]], TRIM);
    panel(p, x, 22.75, 24.75, 0.86);
    p.run(ends, [[0, 24.9], [0.08, 24.94], [0.08, 25.04], [0, 25.08]], TRIM);
    shield(p, TRIM, x, 25.35, 0.02, 0.8, 0.36);
    p.detail(0.08, () => p.dentils(TRIM, x - w / 2 - 0.2, x + w / 2 + 0.2, 25.72, 25.9, 0, 0.26, 0.19, 0.11));
    p.run(ends, [[0, 25.6], [0.16, 25.7], [0.3, 25.92], [0.3, 26.06], [0.42, 26.12], [0.56, 26.34], [0.56, 26.46], [-0.6, 26.62]], TRIM);
    // metal foot with an obelisk; the one on the corner stands on both faces and is drawn with the main street
    const corner = e ? x > c : x < c;
    if (corner && !main) continue;
    stamp(p, 'obelisk13', corner ? (e ? l - 0.36 : 0.36) : x, 26.5, corner ? -0.36 : -0.16, (q) => {
      q.box(ZINC, -0.4, 0.4, 0, 0.42, -0.4, 0.4, true); q.box(ZINC, -0.45, 0.45, 0.42, 0.5, -0.45, 0.45, true); q.box(ZINC, -0.26, 0.26, 0.5, 0.74, -0.26, 0.26, true);
      q.lathe(ZINC, [[0.12, 0.74], [0.28, 0.9], [0.3, 1.02], [0.18, 1.12]], 0, 0, 8); q.lathe(ZINC, [[0.3, 1.12], [0.16, 2.6], [0.03, 2.9], [0.02, 3.25]], 0, 0, 4);
    });
  }
  p.box(TRIM, w, l - w, 22.08, 22.2, back - 0.3, 0);
  p.on([w, back], [l - w, back], (q, k) => {
    const x = c - w;
    const door: Win = { x, w: 1.34, lo: 22.26, hi: 25.86, arch: true };
    const eye: Win = { x, w: 1.08, lo: 26.52, hi: 27.06 };
    q.wall(WALL, 0, k, 22.0, 29.0, [door, eye], 0, 0.3);
    q.pane(door, -0.26, SASH, 2, 0, 0.08, GLASS); q.box(SASH, x - 0.67, x + 0.67, 25.08, 25.22, -0.26, -0.12);
    archivolt(q, TRIM, x, 25.19, [[0.67, 0.76, 0.05], [0.76, 0.88, 0.1]], 0, 0, Math.PI, 14);
    q.pane(eye, -0.24, SASH, 2, 0, 0.07, GLASS);
    q.run([[x - 1.1, 0], [x + 1.1, 0]], [[0, 26.16], [0.12, 26.2], [0.12, 26.3], [0, 26.34]], TRIM);
    for (const s of [-1, 1]) stamp(q, 'upper column', x + s * 1.42, 22.2, 0.1, (h) => { h.box(TRIM, -0.3, 0.3, 0, 0.45, -0.1, 0.36); h.column(TRIM, 0, 0.04, 0.45, 5.0, 0.22, 14, 0.5); h.box(TRIM, -0.27, 0.27, 4.98, 5.5, -0.1, 0.3); });
    q.run([[x - 1.95, 0], [x - 1.95, 0.4], [x + 1.95, 0.4], [x + 1.95, 0]], [[-0.4, 27.62], [0, 27.62], [0.05, 27.7], [0.16, 27.82], [0.16, 27.92], [-0.4, 27.94]], TRIM);
    q.prism(WALL, [[x - 1.75, 27.9], [x + 1.75, 27.9], [x, 28.86]], 0, 0.2);
    for (const s of [-1, 1]) { const g: Pt2[] = [[x + s * 2.14, 27.86], [x + s * 2.14, 28.02], [x, 29.16], [x, 28.94]]; q.prism(TRIM, s > 0 ? g : g.reverse(), 0, 0.56); }
    stamp(q, 'arms13', x, 27.95, 0.2, (h) => { shield(h, TRIM, 0, 0.12, 0, 1.6, 1.0); });
    stamp(q, 'over the gable', x, 28.95, 0.25, (h) => { shield(h, TRIM, 0, 0.42, 0, 1.3, 0.7); h.ball(TRIM, [0, 0.55, 0], [0.18, 0.24, 0.12], 8); });
  });
}

/** upper box of a tower with cornice and flat pyramid; x0..x1 along the street, d0..d1 behind the line, `street` the side towards the side street (0 left, 2 right) */
export function attic(p: Part, x0: number, x1: number, d0: number, d1: number, street: number): void {
  const ring: Pt2[] = [[x0, -d1], [x0, -d0], [x1, -d0], [x1, -d1]];
  p.box(WALL, x0, x1, 26.0, 30.3, -d1, -d0 - 0.002, true);
  p.run(ring, [[0, 29.0], [0.08, 29.04], [0.08, 29.14], [0, 29.18]], TRIM, true);
  p.run(ring, [[0, 30.0], [0.3, 30.06], [0.5, 30.1], [0.5, 30.26], [0.62, 30.36], [0.8, 30.6], [0.8, 30.74], [-0.2, 30.84]], TRIM, true);
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => {
    corbels(q, TRIM, 0.1, l - 0.1, 29.2, 30.04, 0.4, 1.0, 0.24, false);
    const n = Math.round((l - 0.2) / 1.0);
    // only two sides look at a street
    if (i !== 1 && i !== street) return;
    for (const j of range(n - 1)) shield(q, TRIM, 0.1 + ((j + 1) * (l - 0.2)) / n, 29.6, 0.02, 0.5, 0.5);
    for (const x of [0.45, l - 0.45]) panel(q, x, 27.0, 28.85, 0.6);
  }));
  tent(p, SLATE, ZINC, x0 - 0.75, x1 + 0.75, -d1 - 0.75, -d0 + 0.75, 30.78, 1.65);
  const [cx, cz] = [(x0 + x1) / 2, -(d0 + d1) / 2];
  p.lathe(ZINC, [[0.2, 32.3], [0.26, 32.45], [0.1, 32.6], [0.2, 32.8], [0.05, 33.0], [0.02, 33.9]], cx, cz, 8);
}

/** wall in a side street: arched openings at the pavement, a storey of low windows between toothed strips, then as in the main street */
export function side(p: Part, l: number, xs: number[], door: number): void {
  const m: Mat = LOW;
  const low: Win[] = xs.map((x, i) => ({ x, w: 1.42, lo: i === door ? 0.12 : 0.95, hi: 3.66, arch: true }));
  p.wall(m, 0, l, 0.1, 5.0, low, 0, 0.36);
  p.run([[0, 0], [l, 0]], [[0.09, 0.1], [0.09, 0.62], [0.05, 0.7], [0, 0.74]], TRIM);
  low.forEach((o, i) => {
    p.pane(o, -0.3, '#26332f', i === door ? 2 : 4, i === door ? 1 : 4, 0.05, '#2b3438');
    if (i === door) p.box('#26332f', o.x - 0.71, o.x + 0.71, 0.12, 2.5, -0.32, -0.24);
    archivolt(p, TRIM, o.x, 2.95, [[0.71, 0.8, 0.05], [0.8, 0.94, 0.1]], 0, 0, Math.PI, 14);
    for (const s of [-1, 1]) { p.box(TRIM, o.x + s * 0.83 - 0.12, o.x + s * 0.83 + 0.12, 0.7, 2.95, 0, 0.07); p.box(TRIM, o.x + s * 0.83 - 0.16, o.x + s * 0.83 + 0.16, 2.83, 2.97, 0, 0.12); }
    stamp(p, 'key side13', o.x, 3.6, 0, (q) => { bracket(q, TRIM, 0, 0, 0.62, 0, 0.26, 0.26); q.box(TRIM, -0.24, 0.24, 0.6, 0.7, 0, 0.32); shield(q, TRIM, 0, 0.32, 0.18, 0.62, 0.5); });
  });
  joints(p, CUT, 0, l, 0.75, 4.9, 0.52, low.map((o) => ({ ...o, w: o.w + 0.5, hi: o.hi + 0.6 })), 1.5);
  p.run([[0, 0], [l, 0]], [[0, 4.9], [0.08, 4.94], [0.08, 5.02], [0, 5.06]], TRIM);
  // windows stand on small lions' heads, strips of long and short blocks beside them
  row(p, 0, l, { ...base, wall: m, rough: CUT, face: 'joints', course: 0.42, y0: 5.0, y1: 8.56, lo: 5.5, hi: 7.62, frame: 0.12, bays: xs.map((x) => ({ x, w: 1.1 })) });
  for (const x of xs) {
    p.run([[x - 0.95, 0], [x + 0.95, 0]], [[0, 5.28], [0.16, 5.32], [0.24, 5.4], [0.24, 5.48], [0, 5.5]], TRIM);
    for (const s of [-1, 1]) { stamp(p, 'lion13', x + s * 0.72, 5.16, 0.06, (q) => { mask(q, TRIM, 0, 0, 0, 0.32); q.box(TRIM, -0.14, 0.14, -0.12, 0.14, -0.06, 0.04); }); range(5).forEach((i) => p.box(TRIM, x + s * (i % 2 ? 0.8 : 0.74) - (i % 2 ? 0.14 : 0.08), x + s * (i % 2 ? 0.8 : 0.74) + (i % 2 ? 0.14 : 0.08), 5.54 + i * 0.42, 5.9 + i * 0.42, 0, 0.1)); }
    p.run([[x - 0.95, 0], [x + 0.95, 0]], [[0, 7.72], [0.1, 7.76], [0.2, 7.86], [0.2, 7.93], [0, 7.96]], TRIM);
  }
  toothed(p, 0, l);
  storeys(p, l, xs, { face: 'joints' });
  xs.forEach((x, i) => { if (i) panel(p, (x + xs[i - 1]) / 2, 23.55, 25.0, 0.95); });
  crown(p, 0, l, 0.75);
}
