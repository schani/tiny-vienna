import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { carve, lion } from '../heroes/hofburgOrnament';
import { crownedShield } from '../heroes/edgeKit';
import { scrollwork, spiral, strip, waves } from '../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt } from './arkaden/kit';
import { arabesque, number, reveal, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, blocks, bracket, clearStamps, hash, stamp } from './palais-ephrussi/kit';
import * as survey from './schottenring-23/survey';

/**
 * Schottenring 23, Otto Wagner, 1877.
 * Plan, eaves and roof planes: Vienna's building model; chimneys: orthophoto of 2025 (data.wien.gv.at). Front: the straight view
 * "Schottenring 23 Ansicht 1" on Wikimedia Commons, in which every axis and height was measured. x runs along the Ring from the west.
 */
const CREAM = '#e6cb9c';
const PALE = '#eed9b2';
const TERRA = '#d28f72';
const TERRA_DARK = '#b9775d';
const OLIVE = '#a88f62';
const GREEN = '#3a8f69';
const STONE = '#d8d2c6';
const WHITE = '#eceaee';
const DARK = '#4a4954';
const GLASS = '#33424c';
const [L, STRIP] = [28.07, 1.27];
const XS = Array.from({ length: 7 }, (_, i) => 3.12 + i * 3.64);
const MID = XS[3];
/** rhythm of the brackets on the top storey, a third of an axis */
const K = 3.64 / 3;

/** wall of tile triangles, white ones standing and dark ones hanging, every other row half a tile further; left out behind the windows */
function tiles(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[]): void {
  const [cols, rows] = [Math.round((x1 - x0) / 0.262), Math.round((y1 - y0) / 0.154)];
  const [w, h] = [(x1 - x0) / cols, (y1 - y0) / rows];
  const hole = (x: number, y: number) => wins.some((o) => x + w > o.x - o.w / 2 - 0.02 && x < o.x + o.w / 2 + 0.02 && y + h > o.lo - 0.02 && y < o.hi + 0.02);
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * h, y0 + (r + 1) * h];
    for (let c = -1; c < cols; c++) {
      const l = x0 + (c + (r % 2) / 2) * w;
      if (hole(l, a) || hole(l + w / 2, a)) continue;
      const cut = (v: number) => Math.max(x0, Math.min(x1, v));
      // glazes differ a little from tile to tile
      const t = 0.94 + 0.1 * hash(c + 7, r + 3);
      if (l + w > x0 + 0.01) p.tri(WHITE, [cut(l), a, 0], [cut(l + w), a, 0], [cut(l + w / 2), b, 0], t);
      if (l + w / 2 < x1 - 0.01) p.tri(DARK, [cut(l + w), a, 0], [cut(l + w * 1.5), b, 0], [cut(l + w / 2), b, 0], t);
    }
  }
}

/** green casement window with a transom */
const casement = (p: Part, w: Win, z = -0.28): void => {
  p.pane(w, z, GREEN, 2, 0, 0.07, GLASS);
  // white curtains behind some of them
  if (hash(w.x, w.lo) < 0.55) for (const s of [-1, 1]) p.flat('#e6e2d8', Math.min(w.x + s * w.w * 0.48, w.x + s * w.w * 0.24), Math.max(w.x + s * w.w * 0.48, w.x + s * w.w * 0.24), w.lo + 0.08, w.hi - 0.08, z + 0.012, 0.86);
};

/** terracotta frame of the main storey: carved strips, frieze, deep dentilled hood, carved apron */
const great = (p: Part, w: Win): void => stamp(p, 'great', w.x, 0, 0, (q) => {
  const [i, o] = [w.w / 2, 1.17];
  for (const s of [-1, 1]) {
    const f = (a: number, b: number): Pt2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    q.box(TERRA, ...f(i, i + 0.12), w.lo, w.hi + 0.12, 0, 0.08);
    q.box(TERRA, ...f(i + 0.12, o), 10.5, 14.95, 0, 0.13);
    q.box(TERRA, ...f(i + 0.12, i + 0.17), w.lo, w.hi + 0.17, 0.13, 0.18);
    q.box(TERRA, ...f(o - 0.05, o), 11.1, 14.6, 0.13, 0.18);
    q.box(TERRA_DARK, ...f(i + 0.19, o - 0.07), w.lo + 0.05, 14.05, 0.131, 0.134);
    arabesque(q, TERRA, s * (i + o + 0.12) / 2, 12.6, 0.13, 0.26, 2.7, 0.04);
    // bracketed foot of the apron
    q.box(TERRA, ...f(o - 0.46, o + 0.04), 10.4, 10.62, 0, 0.22);
    q.box(TERRA, ...f(o - 0.44, o + 0.02), 10.95, 11.1, 0, 0.2);
  }
  q.box(TERRA, -i - 0.12, i + 0.12, w.hi, w.hi + 0.12, 0, 0.08);
  q.box(TERRA, -o, o, w.hi + 0.12, 14.95, 0, 0.13);
  q.box(TERRA, -i - 0.17, i + 0.17, w.hi + 0.12, w.hi + 0.17, 0.13, 0.18);
  q.box(TERRA_DARK, -o + 0.09, o - 0.09, 14.22, 14.74, 0.131, 0.134);
  arabesque(q, TERRA, 0, 14.48, 0.13, 2 * o - 0.24, 0.44);
  // hood: beads, teeth, slab
  q.run([[-o, 0], [o, 0]], [[0.13, 14.76], [0.2, 14.8], [0.2, 14.87], [0.3, 14.93], [0.3, 15.08], [0.42, 15.12], [0.46, 15.22], [0.56, 15.3], [0.56, 15.36], [0, 15.44]], TERRA);
  q.dentils(TERRA, -o - 0.18, o + 0.18, 14.94, 15.06, 0.28, 0.4, 0.17, 0.095);
  // sill and carved apron
  q.run([[-i - 0.16, 0], [i + 0.16, 0]], [[0.02, w.lo - 0.2], [0.18, w.lo - 0.16], [0.24, w.lo - 0.05], [0.24, w.lo + 0.02], [0, w.lo + 0.04]], TERRA);
  q.box(TERRA, -o + 0.46, o - 0.46, 10.42, w.lo - 0.18, 0, 0.07);
  arabesque(q, TERRA, 0, 10.72, 0.07, 2 * o - 1.0, 0.42);
});

/** terracotta frame of the storey above: two small pilasters, frieze, hood, sill on two brackets */
const upper = (p: Part, w: Win): void => stamp(p, 'upper', w.x, 0, 0, (q) => {
  const i = w.w / 2;
  const o = 1.09;
  for (const s of [-1, 1]) {
    const f = (a: number, b: number): Pt2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    q.box(TERRA, ...f(i, i + 0.1), w.lo, w.hi + 0.1, 0, 0.07);
    q.box(TERRA, ...f(i + 0.1, o), w.lo, 18.86, 0, 0.12);
    q.box(TERRA_DARK, ...f(i + 0.16, o - 0.06), w.lo + 0.12, 18.5, 0.121, 0.124);
    arabesque(q, TERRA, s * (i + 0.1 + o) / 2, 17.4, 0.12, 0.22, 2.0, 0.04);
    q.run([[f(i + 0.08, o)[0], 0], [f(i + 0.08, o)[1], 0]], [[0.12, 18.56], [0.16, 18.6], [0.13, 18.66], [0.19, 18.78], [0.19, 18.86], [0, 18.88]], TERRA);
    q.box(TERRA, ...f(o - 0.42, o + 0.02), 15.92, 16.14, 0, 0.18);
    rosette(q, TERRA, s * (o - 0.2), 16.03, 0.18, 0.09);
  }
  q.box(TERRA, -i - 0.1, i + 0.1, w.hi, w.hi + 0.1, 0, 0.07);
  q.box(TERRA, -o, o, 18.82, 19.34, 0, 0.12);
  arabesque(q, TERRA, 0, 19.1, 0.12, 2 * o - 0.16, 0.32);
  q.run([[-o, 0], [o, 0]], [[0.12, 19.27], [0.2, 19.31], [0.2, 19.4], [0.34, 19.47], [0.36, 19.6], [0.42, 19.66], [0.42, 19.7], [0, 19.76]], TERRA);
  q.dentils(TERRA, -o - 0.06, o + 0.06, 19.3, 19.39, 0.18, 0.27, 0.13, 0.07);
  q.run([[-o, 0], [o, 0]], [[0, w.lo - 0.2], [0.16, w.lo - 0.18], [0.24, w.lo - 0.05], [0.24, w.lo + 0.01], [0, w.lo + 0.03]], TERRA);
  q.box(TERRA, -o + 0.42, o - 0.42, 15.94, w.lo - 0.18, 0, 0.09);
});

/** long scale-covered bracket between the windows of the top storey, and the short one of the entablature over it */
const herm = (p: Part, x: number): void => stamp(p, 'herm', x, 0, 0, (q) => {
  q.box(TERRA, -0.2, 0.2, 20.98, 21.16, 0, 0.2);
  // the body bends out towards its head
  const line: Pt2[] = [[0.1, 21.16], [0.17, 21.24], [0.16, 21.42], [0.11, 21.5], [0.13, 21.9], [0.2, 22.3], [0.31, 22.62], [0.4, 22.86], [0.38, 22.98]];
  q.curve(() => { for (let i = 0; i + 1 < line.length; i++) { const [[a, y], [b, v]] = [line[i], line[i + 1]]; const [g, h] = [0.13 + 0.05 * (i / 8), 0.13 + 0.05 * ((i + 1) / 8)]; q.quad(TERRA, [-g, y, a], [g, y, a], [h, v, b], [-h, v, b]); q.quad(TERRA, [g, y, a], [g, y, 0], [h, v, 0], [h, v, b], 0.92); q.quad(TERRA, [-g, y, 0], [-g, y, a], [-h, v, b], [-h, v, 0], 0.92); } });
  q.detail(0.05, () => { for (let r = 0; r < 9; r++) for (const s of [-1, 0, 1]) { const y = 21.62 + r * 0.14; const z = 0.115 + Math.max(0, y - 21.5) ** 1.5 * 0.15; q.arc(TERRA, s * 0.1 + (r % 2) * 0.04 - 0.02, y, 0, 0.055, z, z + 0.035, Math.PI, 2 * Math.PI, 4); } for (const s of [-1, 1]) { q.arc(TERRA, s * 0.09, 21.3, 0.015, 0.07, 0.15, 0.2, 0, Math.PI * 2, 8); } palmette(q, TERRA, 0, 21.36, 0.13, 0.24, 0.24, 0.05, 5); });
  q.box(TERRA, -0.23, 0.23, 22.96, 23.12, 0, 0.44);
  bracket(q, TERRA, 0, 23.2, 23.98, 0.1, 0.72, 0.34);
  q.detail(0.05, () => { for (const s of [-0.11, 0, 0.11]) q.box(TERRA, s - 0.025, s + 0.025, 23.62, 23.9, 0.78, 0.85); });
  q.box(TERRA, -0.21, 0.21, 23.94, 24.06, 0, 0.92);
  // wooden-looking brackets under the eaves
  bracket(q, OLIVE, 0, 24.06, 24.72, 0.2, 1.05, 0.2);
  q.box(OLIVE, -0.13, 0.13, 24.66, 24.8, 0, 1.38);
});

/** portal: two columns before pilasters, door in a moulded arch, entablature with roundels */
function portal(p: Part): void {
  const [r, spring, top] = [1.13, 3.42, 5.62];
  const door: Win = { x: MID, w: 2 * r, lo: 0.2, hi: spring + r, arch: true };
  p.wall(CREAM, MID - 2.6, MID + 2.6, 0.2, top, [door], 0.12, 0.62);
  for (const s of [-1, 1]) {
    p.box(CREAM, MID + s * 2.32 - 0.3, MID + s * 2.32 + 0.3, 0.2, top, 0.1, 0.3);
    p.box('#cfb488', MID + s * 1.86 - 0.5, MID + s * 1.86 + 0.5, 0.0, 0.42, 0.1, 1.12, true);
    p.column(PALE, MID + s * 1.86, 0.62, 0.42, top - 0.08, 0.37, 20, 0.5);
    p.detail(0.08, () => { for (const a of [-0.9, -0.3, 0.3, 0.9]) p.ball(PALE, [MID + s * 1.86 + Math.sin(a) * 0.38, top - 0.42, 0.62 + Math.cos(a) * 0.38], [0.09, 0.07, 0.07], 6); });
    p.box(PALE, MID + s * 1.86 - 0.52, MID + s * 1.86 + 0.52, top - 0.1, top, 0.1, 1.12, true);
    // impost and jamb of the arch
    const [a, b] = [MID + s * r, MID + s * (r + 0.3)];
    p.box(PALE, Math.min(a, b), Math.max(a, b), 0.2, spring - 0.12, 0.12, 0.2);
    p.box(PALE, Math.min(a, b) - 0.05, Math.max(a, b) + 0.05, spring - 0.12, spring, 0.12, 0.27);
    // foliage in the spandrel
    p.add(spandrel(s), MID + s * 1.1, spring + 0.88, 0.13);
    p.box('#8b867c', MID + s * 1.18 - 0.14, MID + s * 1.18 + 0.14, 0.05, 0.5, 0.1, 0.42, true);
  }
  archivolt(p, PALE, MID, spring, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.22, 0.1], [r + 0.22, r + 0.3, 0.14]], 0.12, 0, Math.PI, 22);
  bevel(p, PALE, [[MID - 0.15, spring + r - 0.06], [MID + 0.15, spring + r - 0.06], [MID + 0.24, top - 0.12], [MID - 0.24, top - 0.12]], 0.12, 0.24, 0.03);
  palmette(p, PALE, MID, spring + r + 0.05, 0.36, 0.34, 0.5, 0.07, 5);
  // entablature with grooved fields and three roundels
  const path: Pt2[] = [[MID - 2.6, 0.02], [MID - 2.42, 0.02], [MID - 2.42, 1.0], [MID + 2.42, 1.0], [MID + 2.42, 0.02], [MID + 2.6, 0.02]].slice(1, 5) as Pt2[];
  p.box(PALE, MID - 2.4, MID + 2.4, top, 6.5, 0, 0.98, true);
  p.run(path, [[0, top], [0.03, top + 0.02], [0.03, top + 0.18], [0.07, top + 0.2], [0.07, top + 0.26], [0, top + 0.28]], PALE);
  p.run(path, [[0, 6.36], [0.05, 6.38], [0.05, 6.46], [0.14, 6.5], [0.14, 6.6], [0.38, 6.64], [0.38, 6.76], [0.46, 6.86], [0.46, 6.92], [0, 7.02]], PALE);
  p.box(PALE, MID - 2.7, MID + 2.7, 6.6, 6.95, 0, 1.1, true);
  p.dentils(PALE, MID - 2.42, MID + 2.42, 6.46, 6.59, 1.0, 1.12, 0.17, 0.1);
  for (const u of [-1.55, 0, 1.55]) { archivolt(p, PALE, MID + u, 6.13, [[0.15, 0.23, 0.05]], 0.98, 0, Math.PI * 2, 18); rosette(p, PALE, MID + u, 6.13, 0.98, 0.14, 0.09); }
  p.detail(0.05, () => { for (let i = 0; i < 30; i++) { const u = -2.3 + (i * 4.6) / 29; if ([-1.55, 0, 1.55].some((c) => Math.abs(u - c) < 0.32)) continue; p.box(PALE, MID + u - 0.045, MID + u + 0.045, 5.92, 6.34, 0.98, 1.03); p.box(PALE, MID + u - 0.03, MID + u + 0.03, 5.84, 5.9, 0.98, 1.02); } });
  // green door: two wings with a panel, a lozenge in two steps and a foot panel each, fanlight
  const z = -0.4;
  p.pane({ x: MID, w: 2 * r, lo: spring - 0.05, hi: spring + r, arch: true }, z, GREEN, 2, 0, 0.08, '#29343a');
  p.box(GREEN, MID - r, MID + r, spring - 0.3, spring + 0.02, z, z + 0.16);
  p.box(GREEN, MID - r, MID + r, 0.2, spring - 0.28, z - 0.05, z);
  for (const s of [-1, 1]) {
    const c = MID + s * 0.57;
    const g = 0.42;
    p.detail(0.09, () => {
      for (const [a, b] of [[0.34, 0.95], [1.1, 2.2], [2.3, 2.98]]) { p.box(GREEN, c - g, c + g, a, b, z, z + 0.04); p.box('#489a76', c - g + 0.07, c + g - 0.07, a + 0.07, b - 0.07, z + 0.04, z + 0.07); }
      for (const [k, d] of [[0.34, 0.1], [0.2, 0.14], [0.08, 0.17]]) p.prism(GREEN, [[c - k, 1.65], [c, 1.65 - k * 1.35], [c + k, 1.65], [c, 1.65 + k * 1.35]], z + 0.06, z + d);
    });
  }
  p.box(GREEN, MID - 0.05, MID + 0.05, 0.2, spring - 0.28, z, z + 0.1);
  p.detail(0.04, () => p.limb('metal#c2b27a', [MID + 0.1, 1.2, z + 0.13], [MID + 0.24, 1.2, z + 0.13], 0.015, 0.015, 6));
  // number plate, step
  p.box('#25407e', MID - 0.2, MID + 0.2, spring - 0.42, spring - 0.12, z + 0.14, z + 0.19);
  number(p, '#f0f0f0', '23', MID, spring - 0.36, 0.18, z + 0.195);
  p.box('#a9a398', MID - 1.5, MID + 1.5, 0.0, 0.3, -0.5, 0.3, true);
}

/** foliage that fills the corner between arch and entablature; drawn for one side and mirrored */
function spandrel(s: number): Part {
  const q = new Part();
  // stem that rises along the arch and rolls up under the entablature
  const stem = (o: Pt2[], w: number) => strip(q, PALE, o.map(([x, y]): Pt2 => [s * x, y]), o.map((_, i) => w * (1 - (0.5 * i) / o.length)), 0, 0.09);
  stem([[0.62, -0.62], [0.6, -0.3], [0.5, -0.02], ...spiral(0.3, 0.12, 0.2, 0.95, 1.5, 20)], 0.09);
  stem([[0.5, -0.02], [0.3, 0.42], [0.08, 0.62], ...spiral(-0.06, 0.62, 0.13, 0.0, 1.3, 14)], 0.08);
  stem([[0.62, -0.62], [0.56, -0.44], ...spiral(0.45, -0.34, 0.11, 0.0, 1.2, 12)], 0.06);
  for (const [a, b, w] of [[[0.6, -0.4], [0.66, 0.0], 0.4], [[0.5, 0.0], [0.62, 0.42], 0.5], [[0.4, 0.3], [0.5, 0.7], 0.5], [[0.26, 0.46], [0.24, 0.8], 0.45], [[0.1, 0.6], [-0.2, 0.84], 0.4], [[0.3, 0.12], [0.12, 0.02], 0.5], [[0.52, -0.1], [0.3, -0.2], 0.4]] as Array<[Pt2, Pt2, number]>) leaf(q, PALE, [s * a[0], a[1]], [s * b[0], b[1]], w, 0.02, 0.1, s * 0.12);
  rosette(q, PALE, s * 0.3, 0.12, 0.05, 0.14);
  return q;
}

/** three middle axes of the main storey open on a balcony on six leafy brackets */
function balcony(p: Part): void {
  const [h, d, y] = [4.82, 1.25, 10.4];
  for (const u of [-4.64, -2.78, -0.93, 0.93, 2.78, 4.64]) stamp(p, 'bb', MID + u, 0, 0, (q) => { bracket(q, PALE, 0, 9.05, 9.95, 0, 0.95, 0.4); palmette(q, PALE, 0, 9.12, 0.42, 0.34, 0.42, 0.1, 7); q.box(PALE, -0.24, 0.24, 9.93, 10.04, 0, 1.05); });
  p.box(PALE, MID - h, MID + h, 10.02, y, 0, d - 0.16, true);
  p.run([[MID - h, 0], [MID - h, d - 0.16], [MID + h, d - 0.16], [MID + h, 0]], [[0, 10.02], [0.04, 10.06], [0.04, 10.16], [0.12, 10.22], [0.16, 10.32], [0.16, 10.4], [0, 10.42]], PALE);
  const iron = '#1f2321';
  const rail = (q: Part, a: number, b: number, z: number) => { scrollwork(q, iron, a, b, y + 0.1, y + 0.88, z, 0.5); for (const v of [y + 0.05, y + 0.9]) q.box(iron, a, b, v, v + 0.04, z - 0.025, z + 0.025, true); };
  rail(p, MID - h + 0.04, MID + h - 0.04, d - 0.1);
  const back = new Part(); rail(back, 0, 2 * h - 0.08, 0); p.add(back, MID + h - 0.04, 0, d - 0.11, Math.PI);
  for (const s of [-1, 1]) p.on([MID + s * (h - 0.05), s > 0 ? d - 0.1 : 0.02], [MID + s * (h - 0.05), s > 0 ? 0.02 : d - 0.1], (q, l) => rail(q, 0, l, 0));
  for (let i = 0; i <= 5; i++) p.limb(iron, [MID - h + 0.04 + (i * (2 * h - 0.08)) / 5, y, d - 0.1], [MID - h + 0.04 + (i * (2 * h - 0.08)) / 5, y + 1.0, d - 0.1], 0.03, 0.03, 6);
}

/** end of the front: rusticated strip, coat of arms, carved terracotta field, cornice with a steep top and the obelisk */
function pier(p: Part, x: number): void {
  const w = STRIP / 2;
  p.box(CREAM, x - w, x + w, 10.3, 20.05, -0.3, 0.1);
  blocks(p, CREAM, x - w + 0.01, x + w - 0.01, 10.5, 17.6, 0.38, 0.1, 0.05, { len: 0.85 });
  p.box(PALE, x - w + 0.08, x + w - 0.08, 17.7, 19.85, 0.1, 0.12);
  // eagle shield
  crownedShield(p, TERRA, x, 17.95, 0.16, 1.72);
  p.box(CREAM, x - w, x + w, 20.95, 25.6, -0.5, 0.14, true);
  p.box(TERRA_DARK, x - w + 0.2, x + w - 0.2, 21.25, 25.2, 0.14, 0.145);
  arabesque(p, TERRA, x, 23.22, 0.145, 0.78, 3.8);
  for (const s of [-1, 1]) p.box(CREAM, x + s * (w - 0.1) - 0.1, x + s * (w - 0.1) + 0.1, 21.05, 25.4, 0.14, 0.2);
  p.run([[x - w, -0.5], [x - w, 0.14], [x + w, 0.14], [x + w, -0.5]], [[0, 25.5], [0.08, 25.56], [0.08, 25.68], [0.22, 25.78], [0.3, 25.9], [0.3, 26.0], [0.1, 26.12], [-0.05, 26.3]], TERRA);
  p.box(TERRA, x - w - 0.02, x + w + 0.02, 25.95, 26.3, -0.6, 0.12, true);
  p.dentils(TERRA, x - w, x + w, 25.6, 25.76, 0.18, 0.32, 0.18, 0.1);
  // stepped foot, wreathed mask, stone needle
  const [z, q] = [-0.2, new Part()];
  for (const [h, a, b] of [[0.56, 0, 0.34], [0.46, 0.34, 0.5], [0.5, 0.5, 0.62], [0.36, 0.62, 1.15]]) q.box(STONE, -h, h, a, b, -h, h, true);
  q.lathe(STONE, [[0.4, 1.12], [0.52, 1.2], [0.5, 1.34], [0.38, 1.42]], 0, 0, 16);
  mask(q, STONE, 0, 1.72, 0.32, 0.6);
  for (const s of [-1, 1]) { q.ball(STONE, [s * 0.4, 1.38, 0.2], [0.17, 0.13, 0.2], 8); q.ball(STONE, [s * 0.33, 1.95, 0.12], [0.1, 0.2, 0.14], 7); }
  const [a, b, y0, y1] = [0.34, 0.17, 1.15, 3.35];
  const c = (k: number, y: number): [number, number, number][] => [[-k, y, k], [k, y, k], [k, y, -k], [-k, y, -k]];
  const [lo, hi] = [c(a, y0), c(b, y1)];
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; q.quad(STONE, lo[i], lo[n], hi[n], hi[i]); q.tri(STONE, hi[i], hi[n], [0, y1 + 0.22, 0]); }
  p.add(q, x, 26.25, z);
}

function front(p: Part): void {
  const ground: Win[] = XS.filter((x) => x !== MID).map((x) => ({ x, w: 1.42, lo: 3.24, hi: 5.62 }));
  // shop and cellar lights in the smooth foot
  const foot: Win[] = [{ x: XS[0] + 0.55, w: 3.5, lo: 0.75, hi: 2.45 }, { x: XS[2] + 0.2, w: 1.9, lo: 0.75, hi: 2.45 }, { x: XS[4], w: 1.5, lo: 0.3, hi: 2.3 }, { x: XS[5] + 0.05, w: 1.45, lo: 0.75, hi: 2.2 }, { x: XS[6] + 0.05, w: 1.4, lo: 0.75, hi: 2.2 }];
  for (const [a, b] of [[0, MID - 2.6], [MID + 2.6, L]]) {
    const mine = (o: Win) => o.x > a && o.x < b;
    p.wall(CREAM, a, b, 0.1, 2.86, foot.filter(mine), 0.05, 0.4);
    p.box('#b8ac96', a, b, -0.3, 0.55, 0.0, 0.1);
    p.run([[a, 0.05], [b, 0.05]], [[0, 2.72], [0.05, 2.75], [0.05, 2.85], [-0.05, 2.88]], PALE);
    p.wall(CREAM, a, b, 2.86, 5.95, ground.filter(mine), 0, 0.3);
    blocks(p, PALE, a + 0.01, b - 0.01, 2.92, 5.9, 0.375, 0, 0.06, { wins: ground.filter(mine).map((o) => ({ ...o, lo: 3.1, hi: 5.67 })), len: 1.55 });
  }
  foot.forEach((o, i) => {
    p.pane(o, -0.3, i < 2 ? '#a7abac' : '#4e5355', i === 0 ? 3 : i === 1 ? 1 : 2, 1, 0.06, '#5b676c');
    p.box(i < 2 ? '#8d9294' : '#5d6365', o.x - o.w / 2, o.x + o.w / 2, o.hi - 0.1, o.hi, -0.3, 0.02);
  });
  p.box('#eef0f2', XS[4] + 0.85, XS[4] + 1.85, 1.35, 2.2, 0.05, 0.08);
  p.text('#28408c', 'HATECH', XS[4] + 1.35, 1.98, 0.13, 0.08, 0.004);
  portal(p);
  p.wall(CREAM, MID - 2.61, MID + 2.61, 5.5, 5.95, [], 0, 0);
  // smooth band, second rusticated storey
  p.wall(PALE, 0, L, 5.9, 6.9, [], 0.03, 0);
  const second: Win[] = XS.map((x) => ({ x, w: 1.24, lo: 7.2, hi: 9.15 }));
  p.wall(CREAM, 0, L, 6.85, 9.8, second, 0, 0.3);
  blocks(p, PALE, 0.01, L - 0.01, 6.9, 9.55, 0.375, 0, 0.06, { wins: second.map((o) => ({ ...o, lo: 7.15, hi: 9.2 })), len: 1.55, shift: 1 });
  for (const o of [...ground, ...second]) casement(p, o);
  // cornice on small corbels
  p.run([[0, 0], [L, 0]], [[0, 9.5], [0.07, 9.54], [0.07, 9.7], [0.12, 9.74], [0.12, 9.98], [0.4, 10.02], [0.4, 10.16], [0.52, 10.28], [0.52, 10.36], [0, 10.44]], PALE);
  p.detail(0.12, () => p.dentils(PALE, 0.1, L - 0.1, 9.76, 9.98, 0.1, 0.36, 0.34, 0.14));
  // tiles between the ends
  const main: Win[] = XS.map((x) => ({ x, w: 1.3, lo: x > MID - 4 && x < MID + 4 ? 10.45 : 11.2, hi: 13.95 }));
  const third: Win[] = XS.map((x) => ({ x, w: 1.24, lo: 16.35, hi: 18.72 }));
  const lows = [...main.map((o) => ({ ...o, lo: 11.2 })), ...third];
  tiles(p, STRIP, L - STRIP, 10.36, 20.06, [...main, ...third]);
  for (const o of [...main, ...third]) { reveal(p, TERRA, o, 0, 0.3); casement(p, o); }
  lows.forEach((o) => (o.lo < 12 ? great(p, o) : upper(p, o)));
  balcony(p);
  // terracotta entablature with a wave band, cream sill
  p.wall(TERRA, 0, L, 20.02, 21.0, [], 0, 0);
  p.run([[0, 0], [L, 0]], [[0, 20.0], [0.12, 20.03], [0.12, 20.14], [0.06, 20.18], [0.06, 20.32], [0.2, 20.36], [0.24, 20.46], [0.24, 20.52], [0.1, 20.56], [0.1, 20.8], [0.3, 20.82], [0.3, 20.98], [0.12, 21.02], [0, 21.02]], [TERRA, TERRA, TERRA, TERRA, TERRA, TERRA, TERRA, TERRA, TERRA, PALE, PALE, PALE, PALE]);
  p.detail(0.05, () => p.dentils(TERRA, 0, L, 20.2, 20.31, 0.05, 0.14, 0.13, 0.075));
  waves(p, TERRA, 0.05, L - 0.05, 20.57, 20.79, 0.1, 0.04);
  // top storey: windows in pairs and carved fields between scrolled brackets
  const top: Win[] = XS.flatMap((x) => [-1, 1].map((s) => ({ x: x + (s * K) / 2, w: 0.72, lo: 21.02, hi: 22.78 })));
  p.wall(PALE, 0, L, 20.95, 23.05, top, 0, 0.3);
  for (const o of top) { p.pane(o, -0.28, '#2b4a3e', 1, 0, 0.05, GLASS); p.box(PALE, o.x - 0.46, o.x + 0.46, 22.86, 22.98, 0, 0.07); }
  XS.slice(0, 6).forEach((x) => { const c = x + 1.5 * K; p.box(PALE, c - 0.46, c + 0.46, 22.86, 22.98, 0, 0.07); p.box(TERRA_DARK, c - 0.34, c + 0.34, 21.06, 22.8, 0, 0.004); arabesque(p, TERRA, c, 21.93, 0.01, 0.62, 1.66); });
  for (const x of XS) for (const k of [-1, 0, 1]) herm(p, x + k * K);
  // entablature behind the brackets, eaves with coffers
  const [e0, e1] = [STRIP, L - STRIP];
  p.box(TERRA_DARK, e0, e1, 23.0, 24.05, -0.1, 0.12);
  p.run([[e0, 0], [e1, 0]], [[0.12, 23.02], [0.2, 23.06], [0.2, 23.16], [0.12, 23.2]], TERRA);
  p.detail(0.1, () => { p.dentils(TERRA, e0, e1, 23.34, 23.52, 0.12, 0.24, 0.2, 0.11); p.dentils(TERRA, e0, e1, 23.66, 23.84, 0.12, 0.34, 0.2, 0.13); });
  p.box(TERRA, e0, e1, 23.52, 23.66, 0.1, 0.27); p.box(TERRA, e0, e1, 23.84, 24.06, 0.1, 0.4);
  p.box('#8c7650', e0, e1, 24.0, 24.72, -0.1, 0.2);
  p.box(OLIVE, e0 - 0.1, e1 + 0.1, 24.74, 24.86, 0, 1.46, true);
  p.run([[e0 - 0.1, 0], [e0 - 0.1, 1.46], [e1 + 0.1, 1.46], [e1 + 0.1, 0]], [[0, 24.72], [0.03, 24.74], [0.03, 24.84], [0.1, 24.88], [0.14, 24.98], [0.14, 25.03], [0, 25.08]], OLIVE);
  p.box('metal#7d8680', e0 - 0.22, e1 + 0.22, 25.0, 25.1, 0, 1.6, true);
  const slots = XS.flatMap((x) => [-1, 0, 1].map((k) => x + k * K));
  slots.slice(0, -1).forEach((x) => stamp(p, 'coffer', x + K / 2, 24.74, 0.75, (q) => q.detail(0.1, () => { q.box(OLIVE, -0.42, 0.42, -0.07, 0, -0.42, -0.34, true); q.box(OLIVE, -0.42, 0.42, -0.07, 0, 0.34, 0.42, true); for (const s of [-1, 1]) q.box(OLIVE, s * 0.38 - 0.04, s * 0.38 + 0.04, -0.07, 0, -0.34, 0.34, true); q.ball('#8c7650', [0, 0, 0], [0.17, 0.09, 0.17], 9); })));
  // lion heads along the gutter
  for (const x of slots) carve(p, OLIVE, lion(x, 24.93, 1.56, 0.08), 1);
  for (const x of [STRIP / 2, L - STRIP / 2]) pier(p, x);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const [a, b]: Pt2[] = [[-195.49, -1156.27], [-172.4, -1172.23]];
  p.on(a, b, front);
  snug(p, survey, [7], [[1.4, 3.2], [5.6, 7.7], [9.8, 12.4], [14.2, 16.6], [18.4, 20.8], [21.9, 23.4]], { wall: '#d6cdb9', trim: '#e2dac8', sash: '#e6e2d6', tile: 'seam#a7b5b1', flat: 'seam#a7b5b1', side: '#d6cdb9' }, 24.95);
  // rows of clay pots along the ridge
  const ry = turn(a, b);
  for (const [x, z] of [[-199.4, -1164.0], [-196.2, -1166.0], [-193.2, -1168.2], [-190.4, -1170.1], [-187.1, -1172.2], [-184.2, -1174.3], [-181.1, -1176.3], [-178.2, -1178.7]]) stack(p, survey, x, z, 0.75, 3, ry);
  for (const [x, z] of [[-193.6, -1171.3], [-204.0, -1175.0], [-184.6, -1183.4]]) stack(p, survey, x, z, 1.1, 2, ry);
  const group = new THREE.Group();
  group.name = 'schottenring-23';
  group.add(...meshes(p, data, 'context-2343'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
