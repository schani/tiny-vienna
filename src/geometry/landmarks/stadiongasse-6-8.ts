import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { palmette, rosette } from '../heroes/ringOrnament';
import { corbels, joints, spot } from './arkaden/kit';
import { number, stack } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, blocks, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import * as survey from './stadiongasse-6-8/survey';

/**
 * Stadiongasse 6-8, Otto Wagner, 1882-83.
 * Plan, projection, eaves and roof planes: Vienna's building model. Fronts: "Otto Wagner, 1882-1883, A1010 Wien, Stadiongasse 6-8, p1" and "p2" and
 * "Stadiongasse 04" to "09" on Wikimedia Commons, axes and heights measured in 05 and 08. The children on the balcony are listed as sculptures.
 */
const STONE = '#d9ceb3';
const PALE = '#ddd3ba';
const BASE = '#b3ada2';
const SEAM = '#aca189';
const GREEN = '#24453c';
const GLASS = '#33424a';
const IRON = 'metal#2b2f2f';
/** corners of the block: far end of the side street, two corners of the main front, far end of the other side */
const [P0, P1, P2, P3]: Pt2[] = [[-1030.55, -385.28], [-1036.08, -357.1], [-984.48, -346.88], [-978.96, -375.15]];
const LEN = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]);
const [PITCH, HALF, OUT] = [4.7, 7.58, 0.48];
const MID = LEN / 2;
const XS = Array.from({ length: 11 }, (_, i) => MID + (i - 5) * PITCH);
/** top of the foot, of the banded storeys, height of one course */
const [FOOT, BAND, COURSE] = [3.4, 11.9, 0.53];
const TOP = 25.45;

/** green casement window with a transom */
const casement = (p: Part, w: Win, transom = 0.68): void => stamp(p, `cas${w.w}${(w.hi - w.lo).toFixed(2)}${transom}`, w.x, w.lo, -0.26, (q) => {
  const h = w.hi - w.lo;
  q.pane({ x: 0, w: w.w, lo: 0, hi: h }, 0, GREEN, 2, 0, 0.07, GLASS);
  q.box(GREEN, -0.045, 0.045, 0, h, 0, 0.08);
  if (transom) q.box(GREEN, -w.w / 2, w.w / 2, h * transom - 0.05, h * transom + 0.06, 0, 0.1);
  q.detail(0.03, () => { q.box('metal#c0b28a', 0.0, 0.02, h * 0.3, h * 0.3 + 0.13, 0.08, 0.11); for (const s of [-1, 1]) q.box('#1b332d', s * 0.09 - 0.007, s * 0.09 + 0.007, 0.08, h * (transom || 0.95), 0.05, 0.062); });
});

/** engaged column with a moulded foot; scrolls at its head when `ionic` */
const shaft = (p: Part, x: number, y0: number, y1: number, r: number, ionic: boolean): void => stamp(p, `shaft${y0}${ionic}`, x, 0, 0, (q) => {
  const z = r + 0.02;
  q.box(PALE, -r * 1.42, r * 1.42, y0, y0 + 0.14, 0, z + r * 1.42);
  q.curve(() => q.lathe(PALE, [[r * 1.38, y0 + 0.14], [r * 1.42, y0 + 0.2], [r * 1.36, y0 + 0.26], [r * 1.12, y0 + 0.29], [r * 1.22, y0 + 0.34], [r * 1.05, y0 + 0.4], [r, y0 + 0.46], [r * 1.0, y0 + (y1 - y0) * 0.4], [r * 0.86, y1 - 0.36], [r * 0.96, y1 - 0.34], [r * 0.96, y1 - 0.29], [r * 0.86, y1 - 0.27], [r * 0.88, y1 - 0.2], [r * 1.14, y1 - 0.12], [r * 1.16, y1 - 0.1]], 0, z, 18));
  q.box(PALE, -r * 1.34, r * 1.34, y1 - 0.11, y1, 0, z + r * 1.34);
  if (ionic) q.detail(0.05, () => { for (const s of [-1, 1]) { q.arc(PALE, s * r * 1.02, y1 - 0.2, 0, r * 0.42, 0.04, z + r * 1.12, 0, Math.PI * 2, 12); q.arc('#a89d84', s * r * 1.02, y1 - 0.2, r * 0.1, r * 0.26, z + r * 1.12, z + r * 1.15, 0, Math.PI * 2, 10); } });
  else q.detail(0.05, () => { for (let k = -2; k <= 2; k++) q.ball(PALE, [Math.sin(k * 0.6) * r * 1.02, y1 - 0.2, z + Math.cos(k * 0.6) * r * 1.02], [0.04, 0.05, 0.03], 5); });
});

/** slab over a window: architrave, frieze (with roundels and grooves), hollow, slab; y is the underside, hw half the width of the slab */
function entablature(q: Part, half: number, hw: number, y: number, top: number, d: number, carved: boolean): void {
  const h = top - y;
  q.box(PALE, -half, half, y, y + h * 0.22, 0, d * 0.62);
  q.box(PALE, -half + 0.02, half - 0.02, y + h * 0.22, y + h * 0.6, 0, d * 0.56);
  const plan: Pt2[] = [[-half, 0], [-half, d * 0.56], [half, d * 0.56], [half, 0]];
  const g = hw - half;
  q.run(plan, [[0, y + h * 0.2], [0.05, y + h * 0.22], [0.05, y + h * 0.27], [0, y + h * 0.29]], PALE);
  q.run(plan, [[0, y + h * 0.58], [0.06, y + h * 0.62], [0.08, y + h * 0.68], [g * 0.62, y + h * 0.76], [g * 0.66, y + h * 0.78], [g * 0.66, y + h * 0.88], [g * 0.8, y + h * 0.92], [g, y + h * 0.98], [g, y + h], [0, y + h + 0.03]], PALE);
  if (carved) q.detail(0.06, () => {
    const n = 5;
    for (let k = 0; k < n; k++) {
      const x = -half + ((k + 0.5) * half * 2) / n;
      const c = y + h * 0.43;
      if (k % 2) { q.arc(PALE, x, c, 0.09, 0.15, d * 0.56, d * 0.56 + 0.05, 0, Math.PI * 2, 14); rosette(q, PALE, x, c, d * 0.56, 0.07); }
      else for (let i = -2; i <= 2; i++) q.box(SEAM, x + i * 0.07 - 0.014, x + i * 0.07 + 0.014, y + h * 0.31, y + h * 0.56, d * 0.56, d * 0.56 + 0.006);
    }
  });
}

/** upper storeys of a bay with columns */
const grand = (p: Part, x: number): void => stamp(p, 'grand', x, 0, 0, (q) => {
  // main storey
  q.run([[-1.55, 0], [1.55, 0]], [[0, 12.22], [0.62, 12.24], [0.62, 12.62], [0.56, 12.66], [0.5, 12.8], [0, 12.82]], PALE);
  for (const s of [-1, 1]) {
    shaft(q, s * 1.19, 12.8, 16.05, 0.25, false);
    q.box(PALE, Math.min(s * 0.7, s * 0.92), Math.max(s * 0.7, s * 0.92), 12.8, 16.05, 0, 0.12);
    q.box(PALE, s * 1.19 - 0.3, s * 1.19 + 0.3, 12.8, 16.05, 0, 0.08);
  }
  q.box(PALE, -0.92, 0.92, 15.86, 16.05, 0, 0.12);
  entablature(q, 1.52, 1.95, 16.05, 17.28, 0.72, true);
  // storey above, its columns on the slab
  q.box(PALE, -1.3, 1.3, 17.28, 17.5, 0, 0.3);
  q.run([[-0.86, 0], [0.86, 0]], [[0.3, 17.42], [0.4, 17.46], [0.4, 17.52], [0, 17.54]], PALE);
  for (const s of [-1, 1]) {
    shaft(q, s * 1.08, 17.4, 20.05, 0.215, true);
    q.box(PALE, Math.min(s * 0.68, s * 0.84), Math.max(s * 0.68, s * 0.84), 17.5, 20.05, 0, 0.1);
  }
  q.box(PALE, -0.84, 0.84, 19.86, 20.05, 0, 0.1);
  entablature(q, 1.36, 1.72, 20.05, 21.1, 0.6, false);
  // top window in a wreathed frame with ears
  for (const s of [-1, 1]) {
    q.box(PALE, Math.min(s * 0.58, s * 0.72), Math.max(s * 0.58, s * 0.72), 21.34, 22.72, 0, 0.1);
    q.box(PALE, Math.min(s * 0.7, s * 0.94), Math.max(s * 0.7, s * 0.94), 22.2, 22.8, 0, 0.13);
    q.detail(0.06, () => {
      for (let k = 0; k < 7; k++) q.ball(PALE, [s * 0.82, 21.5 + k * 0.1, 0.05], [0.075, 0.06, 0.075], 6);
      q.arc(PALE, s * 0.86, 22.3, 0.03, 0.12, 0, 0.17, 0, Math.PI * 2, 10);
      q.arc(PALE, s * 0.84, 21.42, 0.02, 0.09, 0, 0.13, 0, Math.PI * 2, 9);
      palmette(q, PALE, s * 0.82, 22.42, 0.13, 0.22, 0.28, 0.05, 5);
    });
  }
  q.box(PALE, -0.94, 0.94, 22.6, 22.78, 0, 0.14);
  q.run([[-0.98, 0], [0.98, 0]], [[0, 22.76], [0.18, 22.8], [0.2, 22.86], [0, 22.9]], PALE);
  q.box(PALE, -0.84, 0.84, 21.22, 21.36, 0, 0.16);
  q.detail(0.08, () => { palmette(q, PALE, 0, 22.84, 0.06, 0.62, 0.26, 0.09, 7); for (const s of [-1, 1]) q.arc(PALE, s * 0.36, 22.92, 0.02, 0.1, 0, 0.12, 0, Math.PI * 2, 9); });
});

/** upper storeys of a bay in the side streets: frames and straight slabs */
const modest = (p: Part, x: number): void => stamp(p, 'modest', x, 0, 0, (q) => {
  for (const [w, lo, hi, h] of [[1.26, 12.95, 15.95, 0.5], [1.26, 17.55, 19.9, 0.36]]) {
    for (const s of [-1, 1]) { q.box(PALE, Math.min(s * w / 2, s * (w / 2 + 0.2)), Math.max(s * w / 2, s * (w / 2 + 0.2)), lo, hi + 0.2, 0, 0.1); q.box(PALE, Math.min(s * (w / 2 + 0.15), s * (w / 2 + 0.2)), Math.max(s * (w / 2 + 0.15), s * (w / 2 + 0.2)), lo, hi + 0.2, 0.1, 0.14); }
    q.box(PALE, -w / 2 - 0.2, w / 2 + 0.2, hi, hi + 0.2, 0, 0.12);
    q.box(PALE, -w / 2 - 0.2, w / 2 + 0.2, hi + 0.2, hi + 0.2 + h, 0, 0.1);
    q.run([[-w / 2 - 0.2, 0], [w / 2 + 0.2, 0]], [[0.1, hi + h + 0.14], [0.16, hi + h + 0.18], [0.18, hi + h + 0.26], [0.36, hi + h + 0.32], [0.36, hi + h + 0.42], [0.44, hi + h + 0.5], [0, hi + h + 0.54]], PALE);
    q.run([[-w / 2 - 0.26, 0], [w / 2 + 0.26, 0]], [[0, lo - 0.2], [0.12, lo - 0.16], [0.2, lo - 0.06], [0.2, lo], [0, lo + 0.02]], PALE);
  }
  for (const s of [-1, 1]) q.box(PALE, Math.min(s * 0.55, s * 0.75), Math.max(s * 0.55, s * 0.75), 21.3, 22.75, 0, 0.09);
  q.box(PALE, -0.75, 0.75, 22.55, 22.75, 0, 0.1);
  q.box(PALE, -0.8, 0.8, 21.16, 21.32, 0, 0.15);
});

interface Bay { x: number; grand: boolean; middle?: boolean; door?: 'gate' | 'small' }

/** one plane of a front from x0 to x1 */
function front(p: Part, x0: number, x1: number, bays: Bay[], upper = true, lower = true): void {
  if (lower) banded(p, x0, x1, bays);
  if (upper) smooth(p, x0, x1, bays);
}

const wide = (b: Bay, g: number, m: number): number => (b.grand ? g : m);

/** foot and the two storeys of courses */
function banded(p: Part, x0: number, x1: number, bays: Bay[]): void {
  const w = wide;
  const cellar: Win[] = bays.map((b) => (b.door === 'gate' ? { x: b.x, w: 3.0, lo: 0.2, hi: FOOT } : b.door === 'small' ? { x: b.x, w: 1.2, lo: 0.2, hi: 2.5 } : { x: b.x, w: w(b, 1.15, 0.95), lo: 1.0, hi: 2.28 }));
  const ground: Win[] = bays.map((b) => (b.door === 'gate' ? { x: b.x, w: 3.0, lo: FOOT, hi: 6.78 } : { x: b.x, w: w(b, 1.5, 1.32), lo: 3.68, hi: 6.8 }));
  const first: Win[] = bays.map((b) => ({ x: b.x, w: w(b, 1.36, 1.2), lo: 9.1, hi: 11.0 }));
  // foot of rough render between smooth margins
  p.wall(BASE, x0, x1, 0.2, FOOT, cellar, 0, 0.3);
  const gate = bays.find((b) => b.door === 'gate');
  const stops = [x0, ...(gate ? [gate.x - 1.62, gate.x + 1.62] : []), x1];
  for (let i = 0; i + 1 < stops.length; i += 2) {
    const [a, b] = [stops[i], stops[i + 1]];
    const small = bays.filter((o) => o.door === 'small' && o.x > a && o.x < b);
    let at = a;
    for (const o of [...small, null]) { const e = o ? o.x - 0.6 : b; p.run([[at, 0], [e, 0]], [[0.12, -0.6], [0.12, 0.5], [0.06, 0.58], [0, 0.6]], BASE); at = o ? o.x + 0.6 : b; }
    p.run([[a, 0], [b, 0]], [[0, FOOT - 0.18], [0.07, FOOT - 0.16], [0.07, FOOT - 0.03], [0, FOOT]], BASE);
  }
  p.wall(STONE, x0, x1, FOOT, 8.35, ground, 0, 0.3);
  p.wall(STONE, x0, x1, 8.35, 12.0, first, 0, 0.3);
  const hood = bays.filter((b) => b.grand && !b.middle && b.door !== 'gate');
  const free: Win[] = [...ground.map((o, i) => ({ ...o, w: o.w + 0.02, hi: bays[i].grand ? o.hi - 0.02 : o.hi })), ...hood.map((b) => ({ x: b.x, w: 2.62, lo: 6.8, hi: 7.9 })), ...bays.filter((b) => b.middle).map((b) => ({ x: b.x, w: b.door ? 3.4 : 2.3, lo: 6.78, hi: 8.3 }))];
  blocks(p, STONE, x0, x1, FOOT + 0.02, 8.32, 0.545, 0, 0.09, { wins: free, len: 30 });
  blocks(p, STONE, x0, x1, 8.92, BAND - 0.25, 0.54, 0, 0.09, { wins: first, len: 30 });
  // smooth course the upper windows stand on
  p.box(STONE, x0, x1, 8.36, 8.88, 0, 0.1);
  p.box(STONE, x0, x1, 8.82, 8.92, 0, 0.13);
  bays.forEach((b, i) => {
    if (b.door !== 'gate') { p.pane(cellar[i], -0.24, b.door ? '#2f3a36' : GREEN, 2, 0, 0.06, '#2c363c'); casement(p, ground[i]); }
    casement(p, first[i], 0);
    if (b.door !== 'gate' && b.door !== 'small') p.detail(0.03, () => { for (let k = -4; k <= 4; k++) p.box(IRON, b.x + k * 0.12 - 0.01, b.x + k * 0.12 + 0.01, 1.02, 2.26, -0.12, -0.1); });
    if (!b.grand) { p.box(STONE, b.x - 0.72, b.x + 0.72, 3.56, 3.7, 0, 0.13); return; }
    if (b.middle) {
      // three broad wedges over the opening
      const g = b.door ? 1.5 : 0.78;
      const [lo, hi] = [6.8, 8.3];
      const f = (t: number, y: number): Pt2 => [b.x + t * (1 + (y - lo) * (b.door ? 0.12 : 0.3)), y];
      for (const [a, c, d] of [[-g, -0.3, 0.13], [-0.3, 0.3, 0.24], [0.3, g, 0.13]]) bevel(p, STONE, [f(a + 0.01, lo - (d > 0.2 ? 0.08 : 0)), f(c - 0.01, lo - (d > 0.2 ? 0.08 : 0)), f(c - 0.01, hi), f(a + 0.01, hi)], 0, d, 0.04);
      return;
    }
    stamp(p, 'hooded', b.x, 0, 0, (q) => {
      // five wedges under a slab, sill on two tall brackets beside the cellar window
      for (let k = -2; k <= 2; k++) { const f = (t: number, y: number): Pt2 => [t * (y < 7 ? 0.31 : 0.42), y]; const [a, c] = [k - 0.5, k + 0.5]; bevel(q, STONE, [f(a + 0.04, 6.76), f(c - 0.04, 6.76), f(c - 0.04, 7.5), f(a + 0.04, 7.5)], 0, k % 2 ? 0.12 : 0.22, 0.04); }
      q.box(STONE, -1.3, 1.3, 7.5, 7.58, 0, 0.2);
      q.run([[-1.3, 0], [-1.3, 0.12], [1.3, 0.12], [1.3, 0]], [[0, 7.56], [0.08, 7.6], [0.1, 7.66], [0.3, 7.72], [0.3, 7.84], [0.38, 7.92], [0, 7.98]], STONE);
      q.run([[-1.12, 0], [-1.12, 0.2], [1.12, 0.2], [1.12, 0]], [[0, 3.34], [0.06, 3.38], [0.1, 3.5], [0.18, 3.56], [0.18, 3.66], [0, 3.7]], BASE);
      for (const s of [-1, 1]) { bracket(q, BASE, s * 0.86, 2.1, 3.36, 0, 0.32, 0.36); q.box(BASE, s * 0.86 - 0.2, s * 0.86 + 0.2, 1.95, 2.1, 0, 0.14); q.box(BASE, s * 0.86 - 0.16, s * 0.86 + 0.16, 0.6, 1.95, 0, 0.06); }
    });
  });
}

/** the three storeys of smooth wall */
function smooth(p: Part, x0: number, x1: number, bays: Bay[]): void {
  const w = wide;
  p.wall(STONE, x0, x1, 11.95, 17.3, bays.map((b) => ({ x: b.x, w: w(b, 1.4, 1.26), lo: b.middle ? 12.5 : 12.95, hi: w(b, 15.86, 15.95) })), 0, 0.3);
  p.wall(STONE, x0, x1, 17.3, 21.12, bays.map((b) => ({ x: b.x, w: w(b, 1.36, 1.26), lo: 17.54, hi: w(b, 19.86, 19.9) })), 0, 0.3);
  p.wall(STONE, x0, x1, 21.12, 23.75, bays.map((b) => ({ x: b.x, w: w(b, 1.16, 1.1), lo: 21.36, hi: 22.6 })), 0, 0.3);
  for (const b of bays) {
    if (b.grand) grand(p, b.x); else modest(p, b.x);
    casement(p, { x: b.x, w: w(b, 1.4, 1.26), lo: b.middle ? 12.5 : 12.95, hi: w(b, 15.86, 15.95) }, 0.7);
    casement(p, { x: b.x, w: w(b, 1.36, 1.26), lo: 17.54, hi: w(b, 19.86, 19.9) });
    casement(p, { x: b.x, w: w(b, 1.16, 1.1), lo: 21.36, hi: 22.6 }, 0);
  }
  joints(p, SEAM, x0, x1, 12.3, 23.6, 0.62, bays.flatMap((b): Win[] => (b.grand ? [{ x: b.x, w: 3.2, lo: 12, hi: 16.1 }, { x: b.x, w: 4.0, lo: 16.1, hi: 17.3 }, { x: b.x, w: 2.85, lo: 17.3, hi: 20.1 }, { x: b.x, w: 3.5, lo: 20.1, hi: 21.2 }, { x: b.x, w: 2.0, lo: 21.2, hi: 23.2 }] : [{ x: b.x, w: 1.76, lo: 12.6, hi: 16.2 }, { x: b.x, w: 2.2, lo: 16.2, hi: 17.1 }, { x: b.x, w: 1.76, lo: 17.3, hi: 20.1 }, { x: b.x, w: 2.2, lo: 20.1, hi: 20.9 }, { x: b.x, w: 1.62, lo: 21.1, hi: 22.8 }])), 1.7);
}

/** members that run round the whole block, along its corners */
function belts(p: Part): void {
  const line: Pt2[] = [P0, P1, P2, P3];
  p.run(line, [[0, BAND - 0.3], [0.12, BAND - 0.28], [0.12, BAND - 0.12], [0.18, BAND - 0.06], [0.26, BAND + 0.1], [0.26, BAND + 0.2], [0.16, BAND + 0.3], [0, BAND + 0.34]], STONE);
  p.run(line, [[0, 23.55], [0.08, 23.58], [0.08, 23.72], [0.13, 23.74], [0.13, 23.9], [0.2, 23.96], [0.24, 24.04], [0.24, 24.08], [0.05, 24.1]], PALE);
  p.run(line, [[0.05, 24.06], [0.05, 24.8], [0.12, 24.8], [0.98, 24.8], [0.98, 25.0], [1.03, 25.02], [1.06, 25.12], [1.2, 25.28], [1.22, 25.32], [1.22, 25.4], [0, 25.46]], PALE);
  p.run(line, [[1.18, 25.38], [1.27, 25.4], [1.27, 25.46], [1.05, 25.49], [0, TOP + 0.06]], 'metal#7d9088');
  for (let i = 0; i < 3; i++) p.on(line[i], line[i + 1], (q, l) => {
    const n = Math.round(l / 0.78);
    const out = new Part();
    corbels(out, PALE, -0.2, l + 0.2, 24.18, 24.8, 0.86, (l + 0.4) / n, 0.3);
    q.add(out, 0, 0, 0.05);
    q.detail(0.06, () => q.dentils(PALE, 0.05, l - 0.05, 24.06, 24.18, 0, 0.2, 0.16));
  });
}

/** middle of the main front: rusticated piers that carry the balcony, the gate, pedestals for four figures */
function middle(p: Part): void {
  const x0 = MID - HALF;
  const x1 = MID + HALF;
  const bays = [4, 5, 6].map((i): Bay => ({ x: XS[i], grand: true, middle: true, door: i === 5 ? 'gate' : undefined }));
  p.on([0, OUT], [LEN, OUT], (q) => {
    front(q, x0, x1, bays, false);
    const piers = [MID - 1.5 * PITCH, MID - 0.5 * PITCH, MID + 0.5 * PITCH, MID + 1.5 * PITCH];
    piers.forEach((x) => {
      const w = 0.86;
      const [a, b] = [Math.max(x0, x - w), Math.min(x1, x + w)];
      q.box(BASE, a, b, 0.2, FOOT, 0, 0.18);
      q.box(STONE, a, b, FOOT, 11.3, 0, 0.14);
      const t = new Part();
      blocks(t, STONE, a, b, FOOT + 0.02, 11.1, 0.54, 0, 0.09, { len: 9 });
      for (const [u, s] of [[a, -1], [b, 1]]) t.on(s < 0 ? [u, -0.14] : [u, 0], s < 0 ? [u, 0] : [u, -0.14], (r, l) => blocks(r, STONE, 0, l, FOOT + 0.02, 11.1, 0.54, 0, 0.05, { len: 9 }));
      q.add(t, 0, 0, 0.14);
      // grooved brackets under the slab
      for (const u of [x - 0.55, x, x + 0.55]) if (u > x0 && u < x1) stamp(q, 'groove', u, 0, 0.14, (r) => { bracket(r, STONE, 0, 11.12, 11.95, 0, 0.62, 0.34); r.detail(0.04, () => { for (const k of [-0.1, 0, 0.1]) r.box(SEAM, k - 0.012, k + 0.012, 11.25, 11.7, 0.16, 0.2); }); });
    });
    for (const x of bays.map((b) => b.x)) for (const u of [-0.95, -0.32, 0.32, 0.95]) stamp(q, 'small', x + u, 0, 0, (r) => bracket(r, STONE, 0, 11.35, 11.95, 0, 0.6, 0.2));
    // slab of the balcony
    q.box(STONE, x0 - 0.1, x1 + 0.1, 11.9, 12.1, -OUT, 1.0, true);
    q.run([[x0 - 0.1, -OUT], [x0 - 0.1, 0.9], [x1 + 0.1, 0.9], [x1 + 0.1, -OUT]], [[0, 11.88], [0.05, 11.94], [0.1, 12.02], [0.2, 12.1], [0.2, 12.22], [0.28, 12.32], [0.28, 12.4], [0, 12.44]], STONE);
    q.quad(STONE, [x0 - 0.1, 12.43, 0.95], [x1 + 0.1, 12.43, 0.95], [x1 + 0.1, 12.43, -OUT], [x0 - 0.1, 12.43, -OUT]);
    // pedestals of the children, stepped, balustrades between them
    piers.forEach((x, i) => {
      const c = Math.max(x0 + 0.62, Math.min(x1 - 0.62, x));
      stamp(q, 'pedestal', c, 0, 0.42, (r) => {
        r.box(PALE, -0.66, 0.66, 12.43, 13.3, -0.42, 0.42, true);
        const ring: Pt2[] = [[-0.6, 0.38], [0.6, 0.38], [0.6, -0.38], [-0.6, -0.38]];
        r.run(ring, [[0.1, 13.28], [0.1, 13.38], [-0.02, 13.4], [0.02, 13.46], [0.02, 13.54], [-0.1, 13.6], [-0.12, 13.72], [-0.02, 13.8], [-0.02, 13.88], [-0.3, 13.9]], PALE, true);
        r.box(PALE, -0.42, 0.42, 13.86, 13.97, -0.28, 0.28, true);
      });
      if (i < 3) {
        const d = Math.max(x0 + 0.62, Math.min(x1 - 0.62, piers[i + 1]));
        q.balustrade(PALE, c + 0.72, d - 0.72, 12.44, 0.84, 0.6, 0.27, 0.22);
        for (const u of [c + 0.82, d - 0.82]) q.box(PALE, u - 0.12, u + 0.12, 12.44, 13.24, 0.46, 0.76, true);
      }
    });
    for (const s of [-1, 1]) q.on(s < 0 ? [x0 + 0.1, -OUT] : [x1 - 0.1, 0.1], s < 0 ? [x0 + 0.1, 0.1] : [x1 - 0.1, -OUT], (r, l) => r.balustrade(PALE, 0, l, 12.44, 0.84, -0.1, 0.27, 0.2));
    // two box trees in tubs before the third window
    for (const u of [-0.5, 0.42]) { q.lathe('#8a5a44', [[0.2, 12.45], [0.27, 12.8], [0.29, 12.82], [0.24, 12.83], [0, 12.8]], XS[6] + u, 0.05, 12); q.curve(() => { for (const [y, r] of [[13.1, 0.42], [13.6, 0.44], [14.1, 0.36], [14.5, 0.22]]) shrub(q, '#3b5a30', [XS[6] + u, y, 0.05], [r, 0.42, r]); }); }
    door(q);
    // enamel plate with the numbers, oval sign of the consulate
    q.box('#24406e', MID - 0.24, MID + 0.24, 7.0, 7.34, 0.24, 0.262);
    number(q, '#f0efe8', '6 8', MID, 7.08, 0.18, 0.264);
    q.arc('#eceae2', MID + 0.5 * PITCH + 0.1, 4.0, 0, 0.36, 0.23, 0.27, 0, Math.PI * 2, 22);
    q.detail(0.05, () => { q.arc('#c9a63f', MID + 0.5 * PITCH + 0.1, 4.0, 0.1, 0.18, 0.27, 0.274, 0, Math.PI * 2, 14); q.arc('#3a5b9a', MID + 0.5 * PITCH + 0.1, 4.0, 0, 0.1, 0.27, 0.275, 0, Math.PI * 2, 12); });
    // cheeks of the projection
    for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1; const z = s < 0 ? [-OUT, 0] : [0, -OUT]; q.quad(BASE, [x, 0.2, z[0]], [x, 0.2, z[1]], [x, FOOT, z[1]], [x, FOOT, z[0]], 0.9); q.quad(STONE, [x, FOOT, z[0]], [x, FOOT, z[1]], [x, 12, z[1]], [x, 12, z[0]], 0.9); }
  });
}

/** green gate deep in its white porch: glazed panels in eared frames, pyramids, a frieze of palmettes at the foot */
function door(q: Part): void {
  const [w, hi, z] = [1.5, 6.78, -1.35];
  const WHITE = '#e6e3da';
  for (const s of [-1, 1]) {
    const x = MID + s * w;
    q.quad(WHITE, [x, 0.2, s < 0 ? 0 : z], [x, 0.2, s < 0 ? z : 0], [x, hi, s < 0 ? z : 0], [x, hi, s < 0 ? 0 : z], 0.95);
    q.box(WHITE, Math.min(x, x - s * 0.1), Math.max(x, x - s * 0.1), 0.2, hi, z, z + 0.3);
    q.detail(0.03, () => { for (const [a, b] of [[1.7, 2.3], [2.4, 2.75], [2.85, 3.3]]) q.box('metal#3a3a3a', Math.min(x, x - s * 0.02), Math.max(x, x - s * 0.02), a, b, -0.75, -0.4); });
  }
  q.quad(WHITE, [MID - w, hi, z], [MID + w, hi, z], [MID + w, hi, 0], [MID - w, hi, 0], 0.7);
  q.box('#8f897c', MID - w, MID + w, 0.05, 0.26, z, 0.1);
  const [G, D] = ['#1f5a46', '#174636'];
  q.flat(D, MID - w, MID + w, 0.26, hi, z + 0.01);
  for (const s of [-1, 1]) {
    const c = MID + s * w / 2;
    const h = w / 2 - 0.02;
    q.box(G, c - h, c + h, 0.26, hi, z, z + 0.07);
    const fields: Array<[number, number, boolean]> = [[1.15, 1.55, false], [1.75, 2.75, true], [2.95, 3.85, true], [4.02, 4.36, false], [4.52, 5.4, true], [5.55, 6.4, true]];
    for (const [a, b, glass] of fields) {
      q.box(D, c - 0.52, c + 0.52, a, b, z + 0.07, z + 0.1);
      if (glass) {
        q.box(G, c - 0.44, c + 0.44, a + 0.08, b - 0.08, z + 0.1, z + 0.13);
        q.box('glass#7f8c88', c - 0.3, c + 0.3, a + 0.2, b - 0.2, z + 0.13, z + 0.135);
        q.detail(0.03, () => { for (const [u, v] of [[-0.3, 0], [0.3, 0], [0, -1], [0, 1]]) u ? q.box(D, c + u - 0.02, c + u + 0.02, a + 0.18, b - 0.18, z + 0.13, z + 0.16) : q.box(D, c - 0.32, c + 0.32, v < 0 ? a + 0.17 : b - 0.21, v < 0 ? a + 0.21 : b - 0.17, z + 0.13, z + 0.16); });
      } else { const [m, r] = [(a + b) / 2, (b - a) / 2 - 0.05]; for (const [u0, v0, u1, v1] of [[-0.4, -r, 0.4, -r], [0.4, -r, 0.4, r], [0.4, r, -0.4, r], [-0.4, r, -0.4, -r]]) q.tri(G, [c + u0, m + v0, z + 0.1], [c + u1, m + v1, z + 0.1], [c, m, z + 0.19], v0 < 0 && v1 < 0 ? 0.8 : 1.1); }
    }
    q.detail(0.05, () => { for (let k = 0; k < 7; k++) palmette(q, G, c - 0.6 + k * 0.2, 0.62, z + 0.07, 0.18, 0.28, 0.03, 5); for (let k = 0; k < 9; k++) q.ball(G, [c - 0.62 + k * 0.155, 0.36, z + 0.07], 0.022, 5); });
  }
  q.box(G, MID - 0.07, MID + 0.07, 0.26, hi, z + 0.07, z + 0.15);
  q.detail(0.04, () => { for (let y = 0.6; y < hi - 0.2; y += 0.17) q.ball(G, [MID, y, z + 0.15], 0.028, 5); q.ball('metal#b59a5c', [MID + 0.18, 1.35, z + 0.14], 0.05, 8); });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'stadiongasse-6-8';
  const p = new Part();
  // main front: the wall above the balcony runs through in one plane
  p.on(P1, P2, (q) => {
    const wing = (from: number, to: number) => XS.slice(from, to).map((x): Bay => ({ x, grand: true }));
    front(q, 0, MID - HALF, wing(0, 4));
    front(q, MID + HALF, LEN, wing(7, 11));
    front(q, MID - HALF, MID + HALF, [4, 5, 6].map((i): Bay => ({ x: XS[i], grand: true, middle: true })), true, false);
    middle(q);
    // flag of the consulate
    const x = XS[3] + 0.9;
    q.limb('metal#d8d8d2', [x, 14.0, 0.1], [x + 0.6, 16.3, 2.0], 0.025, 0.018, 6);
  });
  // side streets: one rich bay at the corner, eight plain ones
  const side = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
  const plain = Array.from({ length: 8 }, (_, i) => 1.75 + i * 2.86);
  p.on(P0, P1, (q, l) => front(q, 0, l, [...plain.map((x, i): Bay => ({ x, grand: false, door: i === 0 ? 'small' : undefined })), { x: l - 2.8, grand: true }]));
  p.on(P2, P3, (q, l) => front(q, 0, l, [{ x: 2.8, grand: true }, ...plain.map((x): Bay => ({ x: side - x, grand: false })).reverse()]));
  belts(p);
  // street signs at the corner
  p.on(P1, P2, (q) => { for (const [a, b] of [[0.5, 1.35], [1.45, 2.5]]) { q.box('#24406e', a, b, 5.2, 5.46, 0.09, 0.115); q.detail(0.03, () => q.flat('#eeeee8', a + 0.1, b - 0.1, 5.3, 5.36, 0.118)); } });
  snug(p, survey, [0, 1, 2, 3, 4, 5, 6], [[1.2, 2.6], [3.9, 6.4], [8.9, 10.9], [13, 15.6], [17.6, 19.8], [21.4, 22.7]], { wall: '#d6ceba', trim: '#e0d9c8', sash: '#dcd8cc', tile: 'seam#7f8884', flat: 'seam#8d918c', side: '#cfc8b6' }, 25.3);
  for (const [s, d, h, n] of [[6, 7, 1.7, 4], [17, 7, 1.7, 4], [35, 7, 1.7, 4], [46, 7, 1.7, 4]]) { const [x, z] = spot(P1, P2, s, -d); stack(p, survey, x, z, h, n, Math.atan2(P1[1] - P2[1], P2[0] - P1[0])); }
  group.add(...meshes(p, data, 'context-1232'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
