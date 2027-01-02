import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { bend } from '../heroes/eastKit';
import { festoon, leaf, wreath } from '../heroes/ringOrnament';
import { fluted, joints } from './arkaden/kit';
import { blocks, bracket, clearStamps, hash, stamp } from './palais-ephrussi/kit';
import { skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { roofAt } from '../heroes/palaceKit';
import * as survey from './wipplingerstrasse-23/survey';

/**
 * Wipplingerstrasse 23 / Tiefer Graben 21, beside the Hohe Brücke.
 * Plan and roof planes: Vienna's building model, its heights lowered to the street as the laser scan has them.
 * Tower and front to the Tiefer Graben: "Wien 01 Tiefer Graben a" on Wikimedia Commons, with a camera fitted to the bridge and the plan; foot of the tower
 * in "Hohe Bruecke Wien Tiefer Graben - 20" and "- 21"; shop in "Max Benito Wipplingerstraße 23 Vienna". No free picture shows the front to the
 * Wipplingerstrasse whole: only its first axis beside the tower is certain, the others repeat it. The two storeys along the lower street
 * next to the bridge belong to the landmark of the bridge.
 */

const WALL = '#e9e2d0';
const TRIM = '#f1ebdc';
const SHADE = '#d9d0bb';
const SASH = '#f0ede5';
const IRON = 'metal#3d4244';
const ZINC = 'metal#8b9294';
const GREEN = '#6fae2f';
const GRANITE = 'granite#7a5f52';
const DARK = '#2f3336';
/** middle of the round corner and its radius */
const T: Pt2 = [-121.1, -736.2];
const R = 4.05;
/** half the angle of the rounded corner, and the direction of its middle from south to east */
const HALF = 0.869;
const FACE = 1.692;
/** ends of the front to the Tiefer Graben, seen from the street, and of the front to the Wipplingerstrasse */
const [G0, G1]: [Pt2, Pt2] = [[-138.55, -711.65], [-116.99, -734.87]];
const [W0, W1]: [Pt2, Pt2] = [[-117.33, -738.51], [-133.41, -749.06]];
const [V0, V1]: [Pt2, Pt2] = [[-133.61, -748.83], [-136.01, -750.43]];
const EAVES = 25.2;

/** the house from the first ledge to the eaves: axes of the windows, piers from x0 to x1 */
function storeys(q: Part, x0: number, x1: number, axes: number[], seed: number): void {
  const w = 1.08;
  const rows: Pt2[] = [[8.3, 10.4], [12.0, 14.1], [15.8, 17.9], [19.55, 21.5]];
  const cuts = [7.2, 11.2, 15.0, 18.4, 22.5];
  rows.forEach(([lo, hi], k) => {
    const wins = axes.map((x): Win => ({ x, w, lo, hi }));
    q.wall(WALL, x0, x1, cuts[k], cuts[k + 1], wins, 0, 0.26);
    for (const o of wins) {
      q.pane(o, -0.2, SASH, 2, 0, 0.08);
      q.box(TRIM, o.x - w / 2 - 0.1, o.x + w / 2 + 0.1, lo - 0.12, lo, 0, 0.13);
      // flat bands beside the window that run on below the sill
      for (const s of [-1, 1]) q.box(TRIM, o.x + s * (w / 2 + 0.07) - 0.06, o.x + s * (w / 2 + 0.07) + 0.06, lo, hi + 0.08, 0, 0.05);
      q.box(TRIM, o.x - w / 2 - 0.13, o.x + w / 2 + 0.13, hi, hi + 0.14, 0, 0.08);
    }
  });
  const ledge = (y0: number, y1: number, d: number, m = TRIM): void => q.run([[x0, 0], [x1, 0]], [[0, y0], [d * 0.45, y0 + (y1 - y0) * 0.35], [d, y1 - 0.09], [d, y1], [0, y1 + 0.03]], m);
  ledge(7.18, 7.42, 0.2); ledge(10.55, 10.78, 0.24); ledge(11.45, 11.68, 0.3); ledge(17.98, 18.14, 0.12); ledge(18.5, 18.75, 0.28);
  // parapet field between the two ledges and the frieze of small squares under the fourth storey
  q.box(SHADE, x0, x1, 10.86, 11.4, 0, 0.02);
  for (let x = x0 + 0.35; x < x1 - 0.1; x += 0.62) { q.box(TRIM, x - 0.12, x + 0.12, 18.2, 18.44, 0, 0.05); q.detail(0.05, () => q.box(WALL, x - 0.06, x + 0.06, 18.26, 18.38, 0.05, 0.07)); }
  // piers between the axes
  const mids = axes.slice(1).map((x, i) => (x + axes[i]) / 2);
  for (const x of mids) {
    q.box(TRIM, x - 0.5, x + 0.5, 11.7, 17.95, 0, 0.09);
    for (const s of [-1, 1]) q.box(WALL, x + s * 0.28 - 0.14, x + s * 0.28 + 0.14, 11.95, 16.9, 0.09, 0.13);
    // tied reeds at the head: three drops under a square
    for (const s of [-1, 1]) { q.box(TRIM, x + s * 0.28 - 0.16, x + s * 0.28 + 0.16, 17.35, 17.72, 0.09, 0.16); q.detail(0.05, () => { for (const u of [-0.09, 0, 0.09]) q.box(TRIM, x + s * 0.28 + u - 0.025, x + s * 0.28 + u + 0.025, 16.55, 17.35, 0.13, 0.17); }); }
    fluted(q, TRIM, x, 0.8, 7.5, 10.5, 0.09);
    q.box(TRIM, x - 0.42, x + 0.42, 18.8, 20.6, 0, 0.07);
    // fluted corbels that carry the cornice
    for (const s of [-1, 0, 1]) stamp(q, 'corbel', x + s * 0.32, 0, 0, (c) => { bracket(c, TRIM, 0, 20.6, 22.35, 0.0, 0.42, 0.2); c.detail(0.04, () => { for (const u of [-0.05, 0.05]) c.box(SHADE, u - 0.012, u + 0.012, 20.7, 21.5, 0.02, 0.12); }); });
  }
  // cartouches between second and third floor, garlands over the first
  axes.forEach((x, i) => {
    stamp(q, 'cartouche', x, 14.92, 0.02, (c) => {
      c.box(TRIM, -0.52, 0.52, -0.55, 0.52, 0, 0.04);
      wreath(c, TRIM, 0, 0.02, 0.08, 0.27);
      c.ball(TRIM, [0, 0.02, 0.07], [0.14, 0.16, 0.07], 8);
      for (const s of [-1, 1]) { leaf(c, TRIM, [s * 0.24, -0.02], [s * 0.52, 0.24], 0.17, 0.05, 0.06, 0.05); leaf(c, TRIM, [s * 0.24, -0.1], [s * 0.5, -0.36], 0.16, 0.05, 0.06, -0.05); }
      c.detail(0.05, () => { c.limb(TRIM, [-0.5, 0.45, 0.08], [0.5, 0.45, 0.08], 0.035, 0.035, 6); for (const s of [-1, 1]) c.limb(TRIM, [s * 0.4, 0.4, 0.07], [s * 0.4, -0.5, 0.07], 0.03, 0.015, 6); });
    });
    stamp(q, 'swag', x, 7.86, 0.02, (c) => { festoon(c, TRIM, -0.44, 0.44, 0.24, 0.06, 0.2, 0.06); });
    if ((i + seed) % 3 === 0) { q.railing(IRON, x - 0.62, x + 0.62, 12.0, 0.85, 0.24, 0.13, 0.025); for (const s of [-1, 1]) q.box(IRON, x + s * 0.62 - 0.015, x + s * 0.62 + 0.015, 12.0, 12.85, 0, 0.24, true); }
  });
}

const COVE: Pt2[] = [[0, 22.3], [0.16, 22.38], [0.2, 22.75], [0.38, 23.45], [0.74, 24.1], [1.12, 24.52], [1.18, 24.72], [1.32, 24.82], [1.34, 25.08], [0, EAVES]];
/** wide hollow cornice with gutter and a low railing over it */
function eaves(q: Part, x0: number, x1: number, caps: Array<0 | 1>): void {
  q.run([[x0, 0], [x1, 0]], COVE, TRIM);
  for (const e of caps) { const x = e ? x1 : x0; for (let i = 1; i + 1 < COVE.length; i++) { const [a, b, c] = [COVE[0], COVE[i], COVE[i + 1]].map(([d, y]): V3 => [x, y, d]); if (e) q.tri(TRIM, a, c, b); else q.tri(TRIM, a, b, c); } }
  q.run([[x0, 0], [x1, 0]], [[1.22, 25.06], [1.42, 25.08], [1.44, 25.24], [1.34, 25.26], [1.3, 25.14], [1.0, 25.16]], ZINC);
  q.railing(IRON, x0, x1, 25.2, 0.62, 1.12, 0.16, 0.022);
  q.detail(0.04, () => { for (let x = x0 + 0.5; x < x1; x += 1.9) q.box(IRON, x - 0.02, x + 0.02, 25.15, 25.95, 1.1, 1.14, true); });
}

/** shop front of glass in dark steel between plastered piers */
function shop(q: Part, x: number, w: number, kind: 'door' | 'window', lo = 0.75): void {
  if (kind === 'window') { q.pane({ x, w, lo, hi: 4.75 }, -0.22, DARK, 2, 2, 0.08, '#4d5c61'); q.box(GRANITE, x - w / 2 - 0.05, x + w / 2 + 0.05, lo - 0.1, lo, -0.2, 0.06); return; }
  // set-back door under a louvre, two steps in front
  q.pane({ x, w, lo: 0.62, hi: 3.3 }, -0.55, DARK, 2, 1, 0.1, '#4d5c61');
  q.box(DARK, x - w / 2, x + w / 2, 3.3, 4.75, -0.4, -0.05);
  q.detail(0.05, () => { for (let i = 0; i < 9; i++) q.box('#454b4f', x - w / 2 + 0.08, x + w / 2 - 0.08, 3.42 + i * 0.145, 3.47 + i * 0.145, -0.05, 0.03); });
  q.box(GRANITE, x - w / 2, x + w / 2, 0.2, 0.62, -0.55, 0.02);
  q.box(GRANITE, x - w / 2 - 0.25, x + w / 2 + 0.25, 0.2, 0.5, 0, 0.34); q.box(GRANITE, x - w / 2 - 0.35, x + w / 2 + 0.35, 0.2, 0.35, 0.34, 0.68);
  q.limb('metal#c9cdcd', [x + 0.08, 1.4, -0.42], [x + 0.08, 2.3, -0.42], 0.02, 0.02, 6);
}

/** ledge over the shops and the low glazed storey above it */
function mezzanine(q: Part, x0: number, x1: number, axes: number[], d: number, w = 1.5): void {
  const wins = axes.map((x): Win => ({ x, w, lo: 5.75, hi: 6.95 }));
  q.wall(WALL, x0, x1, 5.5, 7.2, wins, 0, 0.24);
  for (const o of wins) { q.pane(o, -0.18, SASH, 3, 1, 0.07); q.box(TRIM, o.x - w / 2 - 0.08, o.x + w / 2 + 0.08, 6.95, 7.06, 0, 0.06); }
  q.run([[x0, 0], [x1, 0]], [[0, 4.95], [d * 0.3, 5.05], [d * 0.8, 5.3], [d, 5.36], [d, 5.5], [0, 5.56]], TRIM);
  q.run([[x0, 0], [x1, 0]], [[d - 0.02, 5.49], [d + 0.03, 5.5], [d + 0.03, 5.53], [0, 5.6]], ZINC);
}

/** front to the Tiefer Graben */
function graben(q: Part, l: number): void {
  const x1 = l - 1.82;
  const axes = Array.from({ length: 10 }, (_, i) => x1 - 0.75 - i * 2.95).reverse();
  storeys(q, 0, x1, axes, 1);
  eaves(q, 0, x1 + 0.2, [0, 1]);
  mezzanine(q, 0, x1, axes, 0.24);
  // storey level with the bridge: grooved wall and plain windows
  const wins = axes.map((x): Win => ({ x, w: 1.3, lo: 1.25, hi: 3.75 }));
  q.wall(WALL, 0, x1, -0.32, 4.96, wins, 0, 0.28);
  joints(q, SHADE, 0, x1, 0.4, 4.9, 0.5, wins.map((o) => ({ ...o, w: o.w + 0.34, hi: o.hi + 0.2, lo: o.lo - 0.1 })), 9);
  for (const o of wins) { q.pane(o, -0.2, SASH, 2, 0, 0.08); q.box(TRIM, o.x - 0.8, o.x + 0.8, 1.12, 1.25, 0, 0.12); for (const s of [-1, 1]) q.box(TRIM, o.x + s * 0.74 - 0.08, o.x + s * 0.74 + 0.08, 1.25, 3.9, 0, 0.05); q.box(TRIM, o.x - 0.86, o.x + 0.86, 3.75, 3.95, 0, 0.09); }
  // lower storeys beyond the part that the landmark of the bridge draws
  const e = 18.42;
  const n = 5; const b = e / n;
  const shops = Array.from({ length: n }, (_, i): Win => ({ x: (i + 0.5) * b, w: 2.4, lo: i === 2 ? -7.22 : -7.4, hi: -4.85 }));
  const mezz = Array.from({ length: n }, (_, i): Win => ({ x: (i + 0.5) * b, w: 2.2, lo: -3.55, hi: -1.45 }));
  q.wall(WALL, 0, e, -9, -4.55, shops, 0.02, 0.3); q.wall(WALL, 0, e, -4.55, -0.3, mezz, 0.02, 0.26);
  blocks(q, WALL, 0, e, -8.0, -4.75, 0.46, 0.02, 0.07, { wins: shops, len: 1.1 });
  blocks(q, WALL, 0, e, -3.6, -1.1, 0.42, 0.02, 0.07, { wins: mezz.map((o) => ({ ...o, w: o.w + 0.3 })), len: 1.1 });
  q.box(TRIM, 0, e, -4.72, -4.6, 0, 0.14); q.run([[0, 0], [e, 0]], [[0.02, -1.05], [0.12, -0.95], [0.08, -0.6], [0.2, -0.5], [0.26, -0.3], [0, -0.28]], TRIM);
  shops.forEach((o, i) => { if (i === 2) { q.pane({ ...o, lo: o.hi - 0.35 }, -0.2, '#5b4a38', 3, 1, 0.06); q.box('#5b4a38', o.x - 1.2, o.x + 1.2, o.lo, -5.2, -0.26, -0.2); for (const s of [-1, 1]) for (const [u, v] of [[0.15, 0.75], [0.88, 1.9]]) q.box('#6a5743', o.x + s * 0.6 - 0.42, o.x + s * 0.6 + 0.42, o.lo + u, o.lo + v, -0.2, -0.17); } else { q.box('#6d6b63', o.x - 1.2, o.x + 1.2, o.lo, -6.8, -0.26, -0.1); q.pane({ ...o, lo: -6.8 }, -0.18, '#6d6b63', 2, 1, 0.07); q.box('#4c5a57', o.x - 1.2, o.x + 1.2, -5.2, -4.85, -0.17, -0.06); } });
  for (const o of mezz) { q.pane(o, -0.16, SASH, 3, 1, 0.07); q.surround(TRIM, o, 0.02, 0.14, 0.08, 0.12); }
}

/** front to the Wipplingerstrasse with the shops */
function street(q: Part, l: number): void {
  const x0 = 1.88;
  const axes = Array.from({ length: 6 }, (_, i) => x0 + 0.75 + i * 2.95);
  storeys(q, x0, l, axes, 0);
  eaves(q, x0 - 0.2, l, [0, 1]);
  mezzanine(q, x0, l, axes, 0.3);
  const xs = axes;
  const wins = xs.map((x, i): Win => ({ x, w: i === 3 ? 2.1 : 1.9, lo: i === 3 ? 0.2 : 0.75, hi: 4.75 }));
  q.wall(WALL, x0, l, -0.6, 4.96, wins, 0, 0.5);
  q.box(GRANITE, x0, l, -0.6, 0.62, 0, 0.05);
  xs.forEach((x, i) => shop(q, x, wins[i].w, i === 3 ? 'door' : 'window'));
  // name of the shop with the crown on its first letter, beside the door as the piers leave no room above the louvre
  q.text('#3a3230', 'MAX & BENITO', xs[3], 5.02, 0.3, 0.32, 0.05, 6.6);
  q.detail(0.03, () => { q.prism('#3a3230', [[xs[3] - 1.72, 5.36], [xs[3] - 1.38, 5.34], [xs[3] - 1.34, 5.5], [xs[3] - 1.44, 5.42], [xs[3] - 1.54, 5.56], [xs[3] - 1.64, 5.42], [xs[3] - 1.76, 5.52]], 0.32, 0.36); });
  q.box('#24406e', x0 + 0.2, x0 + 1.05, 4.98 - 0.2, 4.98, 0, 0.03);
}

/** round corner: shop, bow with the green awning, shaft, balcony, drum, dome */
function tower(p: Part): void {
  const arc = R * HALF;
  const round = (r: number, a: number, draw: (q: Part) => void, step = 0.42): void => { const q = new Part(); draw(q); bend(p, q, T[0], T[1], r, a, step); };
  round(R, FACE, (q) => {
    storeys(q, -arc, arc, [-10, 0, 10].slice(1, 2), 1);
    for (const s of [-1, 1]) {
      const x = s * 1.75;
      q.box(TRIM, x - 0.75, x + 0.75, 11.7, 17.95, 0, 0.08);
      for (const u of [-0.5, 0, 0.5]) { q.box(WALL, x + u - 0.17, x + u + 0.17, 11.95, 16.7, 0.08, 0.13); q.box(TRIM, x + u - 0.17, x + u + 0.17, 17.3, 17.75, 0.08, 0.16); q.detail(0.05, () => { for (const v of [-0.1, 0, 0.1]) q.box(TRIM, x + u + v - 0.025, x + u + v + 0.025, 16.4, 17.3, 0.13, 0.17); }); }
      for (const u of [-0.45, 0.45]) fluted(q, TRIM, x + u, 0.55, 7.5, 10.5, 0.09, 0.62, 4);
      for (const u of [-0.6, -0.2, 0.2, 0.6]) { bracket(q, TRIM, x + u, 19.9, 21.95, 0, 0.5, 0.22); q.detail(0.04, () => { for (const v of [-0.05, 0.05]) q.box(SHADE, x + u + v - 0.012, x + u + v + 0.012, 20.0, 21.0, 0.02, 0.14); }); }
    }
    // shop of the corner
    const wins = [-2.3, 0, 2.3].map((x): Win => ({ x, w: 1.75, lo: x ? 0.75 : 0.2, hi: 4.75 }));
    q.wall(WALL, -arc, arc, -0.32, 4.96, wins, 0, 0.4);
    for (const o of wins) { q.pane({ ...o, lo: o.x ? 0.75 : 0.3 }, -0.22, DARK, 2, 2, 0.08, '#4d5c61'); q.box(GRANITE, o.x - o.w / 2, o.x + o.w / 2, o.lo - 0.1, o.lo + 0.02, -0.25, 0.05); }
    mezzanine(q, -arc, arc, [-2.3, 0, 2.3], 0.85, 1.7);
    // awning let down over the bow
    for (let i = 0; i < 18; i++) { const [a, b] = [-arc + (i * 2 * arc) / 18, -arc + ((i + 1) * 2 * arc) / 18]; q.quad(q.canvas(GREEN), [a, 6.05, 0.8], [b, 6.05, 0.8], [b, 6.95, 0.06], [a, 6.95, 0.06]); q.quad(q.canvas(GREEN), [b, 6.05, 0.79], [a, 6.05, 0.79], [a, 6.95, 0.05], [b, 6.95, 0.05], 0.7); q.quad(q.canvas(GREEN), [a, 5.85, 0.8], [b, 5.85, 0.8], [b, 6.05, 0.8], [a, 6.05, 0.8], 0.92); q.quad(q.canvas(GREEN), [b, 5.85, 0.79], [a, 5.85, 0.79], [a, 6.05, 0.79], [b, 6.05, 0.79], 0.7); }
  });
  // balcony round the drum
  p.lathe(TRIM, [[R, 21.7], [R + 0.12, 21.85], [R + 0.2, 22.02], [R + 0.52, 22.16], [R + 0.62, 22.24], [R + 0.62, 22.42], [3.8, 22.46]], T[0], T[1], 48);
  const at = (a: number, r: number, y: number): V3 => [T[0] + Math.sin(a) * r, y, T[1] + Math.cos(a) * r];
  const n = 40;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
    for (const [y, r] of [[22.55, 0.018], [23.18, 0.014], [23.42, 0.028]]) p.limb(IRON, at(a, R + 0.5, y), at(b, R + 0.5, y), r, r, 4);
    p.limb(IRON, at(a, R + 0.5, 22.42), at(a, R + 0.5, 23.42 + (i % 5 ? 0 : 0.12)), i % 5 ? 0.012 : 0.026, i % 5 ? 0.012 : 0.026, 5);
    p.detail(0.03, () => { for (const f of [0.25, 0.5, 0.75]) p.limb(IRON, at(a + (b - a) * f, R + 0.5, 22.55), at(a + (b - a) * f, R + 0.5, 23.18), 0.008, 0.008, 4); });
    // plants of the people on the top floor
    if (Math.cos(a - FACE) > -0.1 && hash(i, 4) > 0.62) { const c = at(a, R + 0.26, 22.45); p.lathe('#a5684a', [[0.12, 22.45], [0.17, 22.78], [0.15, 22.78]], c[0], c[2], 9); for (let j = 0; j < 5; j++) p.ball(['#4d6b34', '#647f3d', '#a04a44'][(i + j) % 5 === 4 ? 2 : j % 2], [c[0] + 0.12 * Math.cos(j * 1.3), 22.92 + j * 0.13, c[2] + 0.12 * Math.sin(j * 1.3)], 0.17 - j * 0.012, 6); }
  }
  // drum: fourteen arched windows, fourteen small ones above
  const r = 3.84;
  const step = (2 * Math.PI * r) / 14;
  const drum = new Part();
  stamp(drum, 'bay', 0, 0, 0, (q) => {
    const low: Win = { x: 0, w: 0.98, lo: 22.5, hi: 25.85, arch: true };
    q.wall(WALL, -step / 2, step / 2, 22.4, 26.62, [low], 0, 0.24);
    const up: Win = { x: 0, w: 0.56, lo: 27.55, hi: 28.95, arch: true };
    q.wall(WALL, -step / 2, step / 2, 26.62, 29.5, [up], 0, 0.2);
    q.box(TRIM, -0.5, 0.5, 24.72, 24.86, -0.22, 0.02);
    q.arc(TRIM, 0, 25.36, 0.49, 0.62, 0, 0.09, 0, Math.PI, 14);
    q.arc(TRIM, 0, 25.36, 0.7, 0.75, 0, 0.05, 0, Math.PI, 14);
    for (const s of [-1, 1]) { q.box(TRIM, s * 0.555 - 0.065, s * 0.555 + 0.065, 22.5, 25.36, 0, 0.09); q.box(TRIM, s * (step / 2) - 0.13, s * (step / 2) + 0.13, 22.5, 26.1, 0, 0.06); q.detail(0.05, () => { for (const u of [-0.06, 0.06]) q.box(TRIM, s * (step / 2) + u - 0.02, s * (step / 2) + u + 0.02, 25.4, 26.05, 0.06, 0.1); }); }
    q.arc(TRIM, 0, 28.67, 0.28, 0.36, 0, 0.05, 0, Math.PI, 12);
    q.box(TRIM, -0.4, 0.4, 27.45, 27.55, 0, 0.08);
    q.box(TRIM, -step / 2, step / 2, 26.15, 26.25, 0, 0.05);
  });
  for (let i = 0; i < 14; i++) {
    const a = FACE + (i * Math.PI * 2) / 14;
    bend(p, drum, T[0], T[1], r, a, 0.45);
    round(r, a, (q) => { q.pane({ x: 0, w: 0.98, lo: 22.5, hi: 24.72 }, -0.2, SASH, 2, 0, 0.08); q.pane({ x: 0, w: 0.98, lo: 24.86, hi: 25.85, arch: true }, -0.2, SASH, 2, 1, 0.07); q.pane({ x: 0, w: 0.56, lo: 27.55, hi: 28.95, arch: true }, -0.17, SASH, 1, 1, 0.06); }, 0.6);
  }
  p.lathe(TRIM, [[r, 26.3], [r + 0.1, 26.36], [r + 0.16, 26.5], [r + 0.34, 26.6], [r + 0.38, 26.78], [r + 0.02, 26.9]], T[0], T[1], 48);
  p.lathe(TRIM, [[r, 29.2], [r + 0.06, 29.28], [r + 0.08, 29.4], [r + 0.2, 29.5], [r + 0.2, 29.62], [r - 0.1, 29.68]], T[0], T[1], 48);
  // zinc skirt with ribs, white roll, dome of red scales, base and pine cone of zinc
  p.lathe('metal#5e676c', [[r - 0.08, 29.66], [r - 0.34, 29.95], [r - 0.5, 30.35], [r - 0.56, 30.95]], T[0], T[1], 48);
  p.detail(0.05, () => { for (let i = 0; i < 42; i++) { const a = (i / 42) * Math.PI * 2; p.limb('metal#7c868b', at(a, r - 0.06, 29.68), at(a, r - 0.33, 29.96), 0.025, 0.025, 4); p.limb('metal#7c868b', at(a, r - 0.33, 29.96), at(a, r - 0.54, 30.95), 0.025, 0.025, 4); } });
  p.lathe('#e3e1d8', [[r - 0.56, 30.9], [r - 0.44, 30.94], [r - 0.42, 31.08], [r - 0.62, 31.16]], T[0], T[1], 48);
  const dome = Array.from({ length: 13 }, (_, i): Pt2 => { const t = (i / 12) * 1.42; return [3.24 * Math.cos(t) ** 0.94, 31.12 + 3.12 * Math.sin(t)]; });
  p.lathe('scale#97503f', dome, T[0], T[1], 48);
  p.lathe(ZINC, [[0.95, 33.98], [0.98, 34.12], [0.7, 34.24], [0.42, 34.42], [0.3, 34.62], [0.34, 34.74], [0.2, 34.84], [0.17, 35.0], [0.3, 35.12], [0.36, 35.36], [0.3, 35.66], [0.14, 35.92], [0, 36.02]], T[0], T[1], 20);
}

/** the model counts from the lower ground; 3.9 m less bring its roofs to the heights of the laser scan */
const DOWN = 3.9;
// the survey's own dome is a fan of faces round the tower's centre
const dome = (f: V3[]): boolean => f.some((v) => v[2] > 37 && Math.hypot(v[0] - T[0], v[1] - T[1]) < 1) || f.every((v) => Math.hypot(v[0] - T[0], v[1] - T[1]) < 5);
const low = {
  RING: survey.RING, COURTS: survey.COURTS,
  WALLS: survey.WALLS.map((w) => [...w.slice(0, 4), w[4] - DOWN, w[5]]),
  FACES: survey.FACES.filter((f) => !dome(f)).map((f) => f.map(([x, z, y]): V3 => [x, z, y - DOWN])),
};
/** the Tiefer Graben lies about eight metres lower */
const DEEP = 9;
const deep = { ...low, WALLS: low.WALLS.map((w) => [...w.slice(0, 4), w[4] + DEEP, w[5]]), FACES: low.FACES.map((f) => f.map(([x, z, y]): V3 => [x, z, y + DEEP])) };

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'wipplingerstrasse-23';
  const p = new Part();
  p.on(G0, G1, graben);
  p.on(W0, W1, street);
  // last axis, a hand's breadth behind
  p.on(V0, V1, (q, l) => {
    storeys(q, 0, l, [l / 2], 2); eaves(q, 0, l, [0, 1]); mezzanine(q, 0, l, [l / 2], 0.24);
    const door: Win = { x: l / 2, w: 1.7, lo: 0.2, hi: 4.4 };
    q.wall(WALL, 0, l, -0.6, 4.96, [door], 0, 0.4);
    q.pane({ ...door, lo: 3.0 }, -0.3, '#5b4a38', 2, 1, 0.08); q.box('#5b4a38', door.x - 0.85, door.x + 0.85, 0.24, 3.0, -0.36, -0.3);
    for (const s of [-1, 1]) for (const [a, b] of [[0.45, 1.1], [1.3, 2.75]]) q.box('#6d5944', door.x + s * 0.42 - 0.3, door.x + s * 0.42 + 0.3, a, b, -0.3, -0.26);
    q.box(GRANITE, 0, door.x - 0.85, -0.6, 0.62, -0.02, 0.05); q.box(GRANITE, door.x + 0.85, l, -0.6, 0.62, -0.02, 0.05); q.box(GRANITE, door.x - 0.85, door.x + 0.85, -0.6, 0.24, -0.36, 0.05);
  });
  p.on(W1, V0, (q, l) => q.flat(WALL, 0, l, -0.6, 25, 0));
  tower(p);
  // the walls behind reach down to the lower street, so they are drawn from there
  const rest = new Part();
  snug(rest, deep, [7, 8, 9, 10, 11], [[-6.5, -4.6], [-2.6, -0.6], [1.3, 3.4], [5.4, 7.0], [8.3, 10.3], [12.0, 14.0], [15.8, 17.8], [19.5, 21.4], [23, 24.6]].map(([a, b]): Pt2 => [a + DEEP, b + DEEP]), { wall: '#d8d0bc', trim: '#e2dbc9', sash: SASH, tile: 'tile#6e5f57', flat: 'seam#8f9491', side: '#d5ccb8' }, 24.6 + DEEP);
  p.add(rest, 0, -DEEP, 0);
  // the wall to the neighbour follows the steps of the roof
  const [n0, n1] = [survey.WALLS[6], survey.WALLS[12]].map((w): [Pt2, Pt2] => [[w[0], w[1]], [w[2], w[3]]]);
  for (const [a, b] of [n0, n1]) p.on(a, b, (q, l) => {
    const n = Math.ceil(l / 0.3);
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) * l) / n;
      const u: Pt2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const y = roofAt(low.FACES, a[0] + u[0] * s + u[1] * 0.15, a[1] + u[1] * s - u[0] * 0.15);
      if (y > 20) q.flat('#d5ccb8', (i * l) / n, ((i + 1) * l) / n, 18, y - 0.02, 0.02);
    }
  });
  const dir: Pt2 = [(G1[0] - G0[0]) / 31.69, (G1[1] - G0[1]) / 31.69];
  const on = (s: number, d: number): Pt2 => [G0[0] + dir[0] * s + dir[1] * d, G0[1] + dir[1] * s - dir[0] * d];
  for (const [s, w] of [[3.4, 1.3], [6.8, 1.3], [16.2, 1.6], [19.8, 1.6]]) skylight(p, low, on(s, 2.6), dir, w, 1.7);
  for (const [s, d, n] of [[9, 6.4, 4], [21, 6.2, 3], [1.4, 5, 3]]) { const [x, z] = on(s, d); stack(p, low, x, z, 1.4, n, turn(G0, G1)); }
  // two storeys stand below the street of the entrance: the house brings its own foot, the city must not draw it down once more
  for (const m of meshes(p, data, 'context-1736')) { m.userData.rigid = true; group.add(m); }
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
