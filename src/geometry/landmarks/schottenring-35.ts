import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { leaf, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, keystone, spot } from './arkaden/kit';
import { crest } from './arkaden/roofs';
import { dir, number, skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { aedicule, band, bays, BEAM, belt, BELT, BUFF, cornice, dado, dormer, EAVE, FIRST, first, FLOOR, FOOT, FOURTH, fourth, gems, GLASS, glazed, GREY, LEDGE, ledge, MEZZ, PALE, PINK, pier, PLINTH, quoins, rose, SECOND, second, shaft, SLATE, STORE, THIRD, third, TOOTH, win, WOOD, ZINC } from './schottenring-35/order';
import { backs } from '../heroes/backs';
import * as survey from './schottenring-35/survey';

/**
 * Schottenring 35. Plan, eaves and flat roof: Vienna's building model; pavilions, dormers and chimneys: orthophoto of 2025 (data.wien.gv.at). Both fronts:
 * "Schottenring 35" on Wikimedia Commons, seen from the canal; heights and axes were measured there with a camera fitted to the plan (2 px off on
 * average). The portal stands behind trees in that picture; its door is drawn after the visible arch.
 */
const L: Pt2 = [-40.16, -1263.24];
const C: Pt2 = [-12.86, -1282.14];
const K: Pt2 = [-26.35, -1300.95];
const LONG = Math.hypot(C[0] - L[0], C[1] - L[1]);
const SHORT = Math.hypot(K[0] - C[0], K[1] - C[1]);
/** half breadth of windows and shops, side strips beside them */
const [HALF, JAMB] = [0.68, 0.24];

/** the axes between the end bays; the pier before the first and after the last belong to them */
function middle(p: Part, x0: number, x1: number, xs: number[], awnings: boolean, portal?: number): void {
  const store = xs.map((x, i): Win => ({ x, w: i === portal ? 1.62 : HALF * 2, lo: i === portal ? 0 : 0.0, hi: i === portal ? 5.6 : STORE[1] }));
  const mezz = xs.map((x, i): Win => (i === portal ? { x, w: 1.62, lo: 5.6, hi: 7.75, arch: true } : { x, w: HALF * 2, lo: MEZZ[0], hi: MEZZ[1] }));
  p.wall(PALE, x0, x1, 0, 5.6, store, 0, 0.5); p.wall(PALE, x0, x1, 5.6, BEAM + 0.1, mezz, 0, 0.42);
  xs.forEach((x, i) => { if (i === portal) return; bays(p, x, HALF, JAMB, awnings, i % 2 === 0); });
  const edges = [x0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), x1];
  edges.forEach((x, i) => {
    const a = i ? xs[i - 1] + HALF + JAMB : x0;
    const b = i < xs.length ? xs[i] - HALF - JAMB : x1;
    const near = portal !== undefined && (i === portal || i === portal + 1);
    if (b - a > 0.45) pier(p, near && i === portal + 1 ? a + 0.0 : a, b);
  });
  // ---- diamonds and frames of the first floor
  const one = xs.map((x) => win(x, FIRST));
  p.wall(GREY, x0, x1, LEDGE - 0.1, FLOOR, one, 0, 0.32);
  one.forEach((w) => glazed(p, w)); xs.forEach((x) => first(p, x));
  const side = (i: number): [number, number] => [i ? xs[i - 1] + 0.99 : x0 + 0.02, i < xs.length ? xs[i] - 0.99 : x1 - 0.02];
  for (let i = 0; i <= xs.length; i++) { const [a, b] = side(i); gems(p, a, b, 10.5, BELT, []); const [c, d] = [i ? xs[i - 1] + 0.76 : x0, i < xs.length ? xs[i] - 0.76 : x1]; dado(p, c, d); }
  // ---- pink floors
  const two = xs.map((x) => win(x, SECOND));
  const three = xs.map((x) => win(x, THIRD));
  const four = xs.map((x) => win(x, FOURTH));
  p.wall(PINK, x0, x1, FLOOR, 19, two, 0, 0.3); p.wall(PINK, x0, x1, 19, 23.6, three, 0, 0.3); p.wall(PINK, x0, x1, 23.6, EAVE, four, 0, 0.3);
  for (const w of [...two, ...three, ...four]) glazed(p, w);
  xs.forEach((x) => { second(p, x); third(p, x); fourth(p, x); });
  rose(p, x0, x1, [...two.map((w) => ({ ...w, w: 2.4, lo: FLOOR, hi: 19.0 })), ...three.map((w) => ({ ...w, w: 1.7, lo: 19.5, hi: 23.0 })), ...three.map((w) => ({ ...w, w: 2.7, lo: 22.9, hi: 23.9 })), ...four.map((w) => ({ ...w, w: 1.95, lo: 24.0, hi: 26.7 }))]);
  for (let i = 0; i <= xs.length; i++) band(p, i ? xs[i - 1] + 0.95 : x0, i < xs.length ? xs[i] - 0.95 : x1);
  // plain strip and pedestals under the columns
  p.run([[x0, 0], [x1, 0]], [[0.0, 15.16], [0.05, 15.18], [0.05, 15.28], [0, 15.32]], PALE);
}

/** stone parapet between posts */
const parapet = (p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number): void => { const n = Math.max(1, Math.round((x1 - x0) / 0.26)); p.box(m, x0, x1, y, y + 0.12, z - 0.12, z + 0.12, true); p.box(m, x0, x1, y + h - 0.14, y + h, z - 0.13, z + 0.13, true); for (let i = 0; i < n; i++) stamp(p, `s35bal${m}${h}`, x0 + ((i + 0.5) * (x1 - x0)) / n, y, z, (q) => q.lathe(m, [[0.06, 0.12], [0.06, 0.17], [0.04, 0.2], [0.095, 0.36], [0.085, 0.44], [0.04, h - 0.32], [0.07, h - 0.24], [0.06, h - 0.14]], 0, 0, 9)); };
const post = (p: Part, m: Mat, x: number, y: number, h: number, z: number, w = 0.2): void => { p.box(m, x - w, x + w, y, y + h, z - w, z + w, true); p.box(m, x - w - 0.04, x + w + 0.04, y + h - 0.13, y + h + 0.02, z - w - 0.04, z + w + 0.04, true); p.box(m, x - w + 0.07, x + w - 0.07, y + 0.22, y + h - 0.26, z + w, z + w + 0.03); };
/** balcony with corbels, floor at y, d deep */
function balcony(p: Part, m: Mat, x0: number, x1: number, y: number, d: number, at: number[], drop: number, h = 0.96): void {
  p.box(m, x0 + 0.05, x1 - 0.05, y - 0.34, y, 0, d - 0.05, true);
  p.run([[x0 + 0.05, 0], [x0 + 0.05, d - 0.05], [x1 - 0.05, d - 0.05], [x1 - 0.05, 0]], [[0, y - 0.36], [0.03, y - 0.34], [0.03, y - 0.24], [0.1, y - 0.19], [0.14, y - 0.06], [0.14, y], [0, y + 0.03]], m);
  for (const x of at) stamp(p, `s35cons${m}${d}${drop}`, x, y - 0.34 - drop, 0, (q) => { bracket(q, m, 0, 0, drop, 0, d * 0.9, 0.34); q.box(m, -0.2, 0.2, drop - 0.08, drop, 0, d * 0.94); palmette(q, m, 0, drop * 0.05, d * 0.32, 0.3, drop * 0.5, 0.08, 7); for (const s of [-1, 1]) rosette(q, m, s * 0.17, drop * 0.66, d * 0.5, 0.05); });
  const z = d - 0.17;
  const posts = [x0 + 0.24, x0 + (x1 - x0) * 0.33, x0 + (x1 - x0) * 0.67, x1 - 0.24];
  const list = x1 - x0 > 4 ? posts : [posts[0], posts[3]];
  for (const x of list) post(p, m, x, y, h, z, 0.17);
  for (let i = 0; i + 1 < list.length; i++) parapet(p, m, list[i] + 0.17, list[i + 1] - 0.17, y, h, z);
  for (const s of [0, 1]) p.on(s ? [x1 - 0.24, z] : [x0 + 0.24, 0], s ? [x1 - 0.24, 0] : [x0 + 0.24, z], (q, l) => parapet(q, m, s ? 0.17 : 0.02, s ? l - 0.02 : l - 0.17, y, h, 0));
}

/** end bay w broad from x0: diamonds below, quoins above, balconies; `oriel` puts the glazed bay on scrolls before two floors */
function tower(p: Part, x0: number, w: number, oriel: boolean): void {
  const [x1, c] = [x0 + w, x0 + w / 2];
  const half = 0.98;
  const shop: Win = { x: c, w: half * 2, lo: 0, hi: STORE[1] };
  const mez: Win = { x: c, w: half * 2, lo: MEZZ[0], hi: MEZZ[1] };
  p.wall(PALE, x0, x1, 0, 5.4, [shop], 0, 0.5); p.wall(PALE, x0, x1, 5.4, BEAM + 0.1, [mez], 0, 0.42);
  bays(p, c, half, 0.3, oriel, true);
  for (const [a, b] of [[x0, c - half - 0.32], [c + half + 0.32, x1]]) {
    p.box(FOOT, a - 0.0, b + 0.0, 0, 0.62, 0, 0.36); p.box(FOOT, a, b, 0.62, 1.96, 0, 0.28); bevel(p, FOOT, [[a + 0.15, 0.82], [b - 0.15, 0.82], [b - 0.15, 1.84], [a + 0.15, 1.84]], 0.28, 0.06, 0.06);
    p.run([[a, 0], [b, 0]], [[0.28, 1.94], [0.36, 1.98], [0.38, 2.08], [0.3, 2.12], [0.2, PLINTH]], FOOT);
    gems(p, a + 0.02, b - 0.02, PLINTH, BEAM - 0.02, [], 0.36, 0.82, 0.16);
  }
  const one = win(c, FIRST);
  const [two, three, four] = [win(c, SECOND), win(c, THIRD), win(c, FOURTH)];
  p.wall(GREY, x0, x1, LEDGE - 0.1, FLOOR, [one], 0, 0.32); glazed(p, one);
  p.wall(PINK, x0, x1, FLOOR, 19, [two], 0, 0.3); p.wall(PINK, x0, x1, 19, 23.6, [three], 0, 0.3); p.wall(PINK, x0, x1, 23.6, EAVE, [four], 0, 0.3);
  for (const o of [two, three, four]) glazed(p, o);
  gems(p, x0 + 0.02, c - 1.12, 10.5, BELT, []); gems(p, c + 1.12, x1 - 0.02, 10.5, BELT, []);
  dado(p, x0, c - 0.76); dado(p, c + 0.76, x1);
  rose(p, x0 + 0.9, x1 - 0.9, [{ ...two, w: oriel ? 4.6 : 2.4, lo: FLOOR, hi: 19.2 }, { ...three, w: 1.7, lo: 19.1, hi: 23 }, { ...three, w: 2.7, lo: 22.9, hi: 23.9 }, { ...four, w: 1.95, lo: 24, hi: 26.7 }]);
  quoins(p, x0 + 0.02, 1, FLOOR + 0.02, TOOTH - 0.22); quoins(p, x1 - 0.02, -1, FLOOR + 0.02, TOOTH - 0.22);
  band(p, x0 + 0.88, c - 0.95); band(p, c + 0.95, x1 - 0.88);
  third(p, c, true); fourth(p, c);
  if (!oriel) {
    first(p, c); for (const s of [-1, 1]) shaft(p, c + s * 1.02, 10.5, 12.98, 0.16, 0.15, PALE);
    second(p, c, false);
    balcony(p, BUFF, c - 3.1, c + 3.1, 14.4, 1.0, [c - 2.5, c - 0.95, c + 0.95, c + 2.5], 0.72);
    balcony(p, PALE, c - 1.72, c + 1.72, 19.08, 0.95, [c - 1.2, c + 1.2], 0.66);
    return;
  }
  // ---- bay window on two great scrolls
  const [h, d] = [2.2, 1.18];
  for (const s of [-1, 1]) stamp(p, 's35volute', c + s * 1.62, 0, 0, (q) => {
    bracket(q, PALE, 0, 6.5, 9.2, 0, 1.12, 0.74); q.box(PALE, -0.44, 0.44, 9.06, 9.24, 0, 1.18);
    // cartouche on the roll, leaf below it
    bevel(q, PALE, [[-0.26, 8.1], [0.26, 8.1], [0.3, 8.3], [0.26, 8.52], [-0.26, 8.52], [-0.3, 8.3]], 1.08, 0.07, 0.04); q.arc(PALE, 0, 8.3, 0.1, 0.15, 1.15, 1.18, 0, Math.PI * 2, 12);
    leaf(q, PALE, [0, 7.9], [0, 6.7], 0.4, 0.5, 0.16, 0, true); for (const e of [-1, 1]) { q.arc(PALE, e * 0.38, 8.38, 0.05, 0.26, 0.55, 0.98, 0, Math.PI * 2, 12); leaf(q, PALE, [e * 0.2, 7.6], [e * 0.26, 6.8], 0.4, 0.42, 0.1, e * 0.1, true); }
  });
  const ring: Pt2[] = [[c - h, 0], [c - h, d], [c + h, d], [c + h, 0]];
  const slab = (y: number, out: number, rise: number): void => { p.box(PALE, c - h, c + h, y, y + rise, 0, d, true); p.run(ring, [[0, y], [0.06, y + 0.03], [0.08, y + rise * 0.4], [out * 0.7, y + rise * 0.5], [out, y + rise * 0.85], [out, y + rise], [0, y + rise + 0.03]], PALE); };
  slab(9.22, 0.3, 0.46); slab(13.05, 0.1, 0.62); slab(13.66, 0.34, 0.66); slab(18.0, 0.1, 0.62); slab(18.6, 0.36, 0.5);
  for (const [y0, sill, top] of [[9.68, 10.6, 13.06], [14.32, 15.3, 18.02]]) {
    // three lights in front, one on each side, columns between
    const front: Array<[number, number]> = [[-1.5, 0.78], [0, 1.24], [1.5, 0.78]];
    p.on([c - h, d], [c + h, d], (q, l) => {
      q.wall(GREY, 0, l, y0, top, front.map(([u, v]): Win => ({ x: l / 2 + u, w: v, lo: sill, hi: top - 0.16 })), -0.16, 0.2);
      for (const [u, v] of front) q.pane({ x: l / 2 + u, w: v, lo: sill, hi: top - 0.16 }, -0.3, WOOD, v > 1 ? 2 : 1, 0, 0.06, GLASS);
      for (const u of [-1.98, -0.86, 0.86, 1.98]) { shaft(q, l / 2 + u, sill - 0.02, top, -0.12, 0.14, GREY); post(q, GREY, l / 2 + u, y0, sill - y0, -0.13, 0.19); }
      for (const [a, b] of [[-1.79, -1.05], [-0.67, 0.67], [1.05, 1.79]]) parapet(q, GREY, l / 2 + a, l / 2 + b, y0, sill - y0 - 0.06, -0.09);
    });
    for (const [a, b] of [[[c - h, 0], [c - h, d]], [[c + h, d], [c + h, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => { q.wall(GREY, 0, l, y0, top, [{ x: l / 2, w: 0.6, lo: sill, hi: top - 0.16 }], -0.16, 0.2); q.pane({ x: l / 2, w: 0.6, lo: sill, hi: top - 0.16 }, -0.3, WOOD, 1, 0, 0.06, GLASS); parapet(q, GREY, 0.2, l - 0.2, y0, sill - y0 - 0.06, -0.09); });
  }
  p.on([c - h, d], [c + h, d], (q, l) => { for (let i = 0; i < 9; i++) stamp(q, 's35orn', 0.3 + (i * (l - 0.6)) / 8, 18.32, 0.09, (o) => { rosette(o, PALE, 0, 0, 0, 0.09); for (const s of [-1, 1]) leaf(o, PALE, [s * 0.08, 0], [s * 0.22, 0.06], 0.5, 0, 0.04, 0, true); }); });
  // balcony on its top
  const y = 19.1;
  for (const s of [-1, 1]) { post(p, PALE, c + s * (h - 0.12), y, 0.96, d - 0.12, 0.19); post(p, PALE, c + s * 0.8, y, 0.96, d - 0.12, 0.15); p.on(s < 0 ? [c - h + 0.12, 0] : [c + h - 0.12, d - 0.12], s < 0 ? [c - h + 0.12, d - 0.12] : [c + h - 0.12, 0], (q, l) => parapet(q, PALE, 0.02 + (s > 0 ? 0.18 : 0), l - (s < 0 ? 0.2 : 0.02), y, 0.96, 0)); }
  for (const [a, b] of [[c - h + 0.31, c - 0.95], [c - 0.65, c + 0.65], [c + 0.95, c + h - 0.31]]) parapet(p, PALE, a, b, y, 0.96, d - 0.12);
}

/** four columns before the entrance with the long balcony, whose corners are rounded */
function portico(p: Part, x: number): void {
  const d = 1.55;
  const cols = [-4.44, -1.48, 1.48, 4.44];
  for (const u of cols) {
    const c = x + u;
    p.box(FOOT, c - 0.58, c + 0.58, 0, 0.6, d - 1.16, d, true); p.box(FOOT, c - 0.5, c + 0.5, 0.6, 1.98, d - 1.08, d - 0.08, true);
    p.run([[c - 0.5, d - 1.08], [c - 0.5, d - 0.08], [c + 0.5, d - 0.08], [c + 0.5, d - 1.08]], [[0, 1.86], [0.07, 1.92], [0.08, 2.04], [0, 2.1]], FOOT); p.box(BUFF, c - 0.46, c + 0.46, 2.0, 2.24, d - 1.04, d - 0.12, true);
    p.lathe(BUFF, [[0.45, 2.24], [0.47, 2.32], [0.45, 2.4], [0.39, 2.44], [0.4, 2.52], [0.375, 2.6], [0.37, 4.2], [0.345, 6.2], [0.315, 7.46], [0.36, 7.5], [0.35, 7.56], [0.315, 7.6], [0.315, 7.72], [0.42, 7.84]], c, d - 0.58, 28);
    p.box(BUFF, c - 0.45, c + 0.45, 7.84, BEAM, d - 1.03, d - 0.13, true);
  }
  const e = 5.02;
  const ring: Pt2[] = [[x - e, 0], [x - e, d - 0.6], [x - e + 0.18, d - 0.18], [x - e + 0.6, d], [x + e - 0.6, d], [x + e - 0.18, d - 0.18], [x + e, d - 0.6], [x + e, 0]];
  const grow = (k: number): Pt2[] => ring.map(([a, b]) => [a + Math.sign(a - x) * k, b ? b + k : 0]);
  p.volume(ring, BEAM, 9.72, BUFF, null); p.volume(ring, BEAM - 0.001, BEAM, '#b5a586', null);
  const under = (o: Pt2[], y: number): void => { for (let i = 1; i + 1 < o.length; i++) { const [a, b, c] = [o[0], o[i], o[i + 1]]; p.tri('#b9aa8b', [a[0], y, a[1]], [c[0], y, c[1]], [b[0], y, b[1]]); p.tri('#b9aa8b', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]]); } };
  under(ring, BEAM - 0.002);
  p.run(ring, [[0, BEAM], [0.03, BEAM + 0.02], [0.03, BEAM + 0.2], [0.08, BEAM + 0.26], [0, BEAM + 0.3], [0, BEAM + 0.92], [0.1, BEAM + 0.98], [0.1, BEAM + 1.06], [0.3, BEAM + 1.1], [0.36, BEAM + 1.32], [0.36, BEAM + 1.42], [0.46, BEAM + 1.55], [0.46, BEAM + 1.64], [0, BEAM + 1.72]], BUFF);
  // frieze of discs between grooved blocks
  p.on([x - e + 0.6, d], [x + e - 0.6, d], (q, l) => {
    const n = 17;
    for (let i = 0; i < n; i++) stamp(q, `s35frieze${i % 2}`, ((i + 0.5) * l) / n, BEAM + 0.61, 0, (o) => {
      if (i % 2) { o.box(BUFF, -0.18, 0.18, -0.29, 0.29, 0, 0.05); for (const u of [-0.11, 0, 0.11]) o.box('#a99a7b', u - 0.018, u + 0.018, -0.25, 0.22, 0.05, 0.053); } else { archivolt(o, BUFF, 0, 0, [[0.13, 0.19, 0.04], [0.19, 0.23, 0.07]], 0, 0, Math.PI * 2, 20); rosette(o, BUFF, 0, 0, 0, 0.11); }
    });
    for (let i = 0; i < 22; i++) q.box(BUFF, ((i + 0.3) * l) / 22, ((i + 0.7) * l) / 22, BEAM + 1.08, BEAM + 1.24, 0.08, 0.3);
  });
  // parapet
  const y = 9.72;
  const in0 = grow(-0.16);
  in0.slice(0, -1).forEach((a, i) => p.on(a, in0[i + 1], (q, l) => { if (l > 6) { const s = l / 3; for (let k = 0; k <= 3; k++) post(q, BUFF, k * s, y, 0.96, 0, 0.2); for (let k = 0; k < 3; k++) parapet(q, BUFF, k * s + 0.2, (k + 1) * s - 0.2, y, 0.96, 0); } else { q.box(BUFF, 0, l, y, y + 0.12, -0.12, 0.12, true); q.box(BUFF, 0, l, y + 0.82, y + 0.96, -0.13, 0.13, true); if (l < 0.6) q.box(BUFF, 0, l, y + 0.1, y + 0.84, -0.08, 0.08, true); else parapet(q, BUFF, 0.1, l - 0.1, y, 0.96, 0); } }));
  // ---- arched doorway with oak leaves and a glazed lunette
  const oak: Mat = '#4a3123';
  p.pane({ x, w: 1.62, lo: 4.4, hi: 7.75, arch: true }, -0.4, oak, 3, 0, 0.07, '#54493a');
  archivolt(p, PALE, x, 6.94, [[0.81, 0.93, 0.06], [0.93, 1.08, 0.12]]); keystone(p, PALE, x, 7.72, 8.02, 0.24, 0.34, 0, 0.2);
  for (const s of [-1, 1]) {
    p.box(PALE, x + s * 0.95 - 0.14, x + s * 0.95 + 0.14, 0.7, 6.82, 0, 0.1); p.run([[x + s * 0.95 - 0.16, 0], [x + s * 0.95 + 0.16, 0]], [[0.1, 6.72], [0.17, 6.8], [0.17, 6.94], [0, 6.98]], PALE); p.box(FOOT, x + s * 0.95 - 0.16, x + s * 0.95 + 0.16, 0, 0.7, 0, 0.16);
    const m = x + s * 0.405;
    p.box(oak, m - 0.4, m + 0.4, 0.14, 4.3, -0.5, -0.42);
    for (const [a, b] of [[0.4, 1.2], [1.35, 2.95], [3.1, 4.05]]) { bevel(p, oak, [[m - 0.3, a], [m + 0.3, a], [m + 0.3, b], [m - 0.3, b]], -0.42, 0.05, 0.03, 1.1); bevel(p, oak, [[m - 0.2, a + 0.1], [m + 0.2, a + 0.1], [m + 0.2, b - 0.1], [m - 0.2, b - 0.1]], -0.37, 0.03, 0.03, 1.25); }
    p.ball('metal#b89651', [x + s * 0.09, 1.3, -0.33], 0.045, 8);
  }
  p.run([[x - 0.81, -0.42], [x + 0.81, -0.42]], [[0, 4.24], [0.12, 4.28], [0.14, 4.42], [0, 4.46]], oak); p.box('#b2a894', x - 0.81, x + 0.81, 0, 0.14, -0.6, 0.12);
  number(p, '#22305c', '35', x + 1.32, 3.1, 0.3, 0.26);
}

/** square pavilion over an end bay: steep slate with zinc ribs, cornice, cresting and four spikes */
function pavilion(p: Part): void {
  const [y0, y1] = [EAVE + 0.1, 34.2];
  const line: Pt2[] = [[3.05, y0], [2.72, y0 + 0.9], [2.36, y0 + 2.2], [2.02, y0 + 3.8], [1.82, y0 + 5.0], [1.76, y1]];
  for (let k = 0; k < 4; k++) {
    const q = new Part();
    for (let i = 0; i + 1 < line.length; i++) {
      const [[a, c], [b, d]] = [line[i], line[i + 1]];
      q.quad(SLATE, [-a, c, a], [a, c, a], [b, d, b], [-b, d, b]);
      for (const s of [-1, 1]) for (const [u, r] of [[1, 0.13], [0.84, 0.05]]) q.limb(ZINC, [s * a * u, c, a + 0.02], [s * b * u, d, b + 0.02], r, r, 6);
    }
    q.box(ZINC, -1.5, 1.5, y1 - 0.5, y1 - 0.4, 1.76, 1.88);
    p.add(q, 0, 0, 0, (k * Math.PI) / 2);
  }
  const s = 1.76;
  const ring: Pt2[] = [[-s, s], [s, s], [s, -s], [-s, -s]];
  p.run(ring, [[0, y1 - 0.12], [0.06, y1 - 0.06], [0.06, y1 + 0.2], [0.16, y1 + 0.26], [0.2, y1 + 0.42], [0.4, y1 + 0.52], [0.44, y1 + 0.74], [0.52, y1 + 0.8], [0.52, y1 + 0.88], [0, y1 + 1.0]], ZINC, true);
  p.volume(ring, y1, y1 + 1.0, ZINC, null);
  const [t, r] = [y1 + 0.96, s + 0.18];
  for (let k = 0; k < 4; k++) { const q = new Part(); const o = new Part(); crest(o, r * 2, 0); q.add(o, -r, t, r); p.add(q, 0, 0, 0, (k * Math.PI) / 2); }
  for (const [a, b] of [[-r, r], [r, r], [r, -r], [-r, -r]]) p.lathe('metal#5f686a', [[0.09, t], [0.06, t + 0.1], [0.05, t + 1.0], [0.1, t + 1.04], [0.13, t + 1.14], [0.08, t + 1.24], [0.05, t + 1.32], [0.11, t + 1.42], [0.05, t + 1.52], [0.035, t + 1.7], [0.004, t + 3.1]], a, b, 9);
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const W = 6.62;
  const axes = Array.from({ length: 7 }, (_, i) => LONG / 2 + (i - 3) * 2.963);
  // the last pier of the portico's bays is hidden behind its columns
  p.on(L, C, (q, l) => {
    tower(q, 0, W, false); middle(q, W, l - W, axes, false, 3); tower(q, l - W, W, false);
    ledge(q, [[0, 0], [l, 0]]); belt(q, [[0, 0], [l, 0]]); cornice(q, l, [0, 0]);
    portico(q, l / 2);
  });
  const kai = Array.from({ length: 5 }, (_, i) => 9.3 + i * 3.0);
  p.on(C, K, (q, l) => {
    tower(q, 0, 7.0, true); middle(q, 7.0, l, kai, true);
    ledge(q, [[0, 0], [1.02, 0]]); ledge(q, [[5.98, 0], [l, 0]]); belt(q, [[0, 0], [1.2, 0]]); belt(q, [[5.8, 0], [l, 0]]); cornice(q, l, [0, 0]);
  });
  // cornices meet at the corner in a small square
  const tip = (a: Pt2, b: Pt2, d: number): Pt2 => { const [u, v] = [dir(a, C), dir(b, C)]; return [C[0] + (u[0] + v[0]) * d, C[1] + (u[1] + v[1]) * d]; };
  for (const [y0, y1, d, m] of [[TOOTH + 0.95, TOOTH + 1.12, 0.9, PALE], [TOOTH + 1.12, TOOTH + 1.42, 1.02, PALE], [TOOTH + 1.42, EAVE - 0.04, 1.12, ZINC], [BEAM + 1.12, LEDGE - 0.02, 0.5, PALE], [BELT + 1.0, FLOOR - 0.06, 0.44, PALE], [TOOTH + 0.24, TOOTH + 0.38, 0.24, PALE], [0, 0.62, 0.36, FOOT], [0.62, 1.98, 0.28, FOOT]] as Array<[number, number, number, Mat]>) {
    const [u, v] = [dir(L, C), dir(K, C)];
    p.volume([C, [C[0] + v[0] * d, C[1] + v[1] * d], tip(L, K, d), [C[0] + u[0] * d, C[1] + u[1] * d]], y0, y1, m, m);
    const o: V3[] = [C, [C[0] + v[0] * d, C[1] + v[1] * d], tip(L, K, d), [C[0] + u[0] * d, C[1] + u[1] * d]].map((q) => [q[0], y0, q[1]]); p.quad(m, o[0], o[1], o[2], o[3], 0.7); p.quad(m, o[3], o[2], o[1], o[0], 0.7);
  }

  // the capping of the plinth runs round it
  p.run([spot(L, C, LONG - 0.01, 0), C, spot(C, K, 0.01, 0)], [[0.28, 1.94], [0.36, 1.98], [0.38, 2.08], [0.3, 2.12], [0.2, PLINTH], [0, PLINTH + 0.01]], FOOT);

  // ---- slate mansard with dormers, zinc edge and cresting
  const foot = EAVE + 0.06;
  // `at` says which end meets the other slope at the corner; the other end is closed towards the neighbour
  const slope = (a: Pt2, b: Pt2, xs: number[], s0: number, s1: number, at: 0 | 1): void => p.on(a, b, (q, l) => {
    const line: Pt2[] = [[-0.36, foot], [-0.62, foot + 0.55], [-1.2, foot + 1.6], [-1.9, foot + 2.75]];
    const [x0, x1] = [(z: number): number => (at ? 0 : -z), (z: number): number => (at ? l + z : l)];
    for (let i = 0; i + 1 < line.length; i++) { const [[z, y], [e, h]] = [line[i], line[i + 1]]; q.quad(SLATE, [x0(z), y, z], [x1(z), y, z], [x1(e), h, e], [x0(e), h, e]); }
    const cap = [...line, [-2.3, foot + 3.08], [-2.3, foot]].map(([z, y]): V3 => [at ? 0.01 : l - 0.01, y, z]);
    for (let i = 1; i + 1 < cap.length; i++) { q.tri(ZINC, cap[0], cap[i], cap[i + 1], 0.9); q.tri(ZINC, cap[0], cap[i + 1], cap[i], 0.9); }
    q.run([[x0(-1.9), -1.9], [x1(-1.9), -1.9]], [[0, foot + 2.68], [0.14, foot + 2.72], [0.2, foot + 2.9], [0.2, foot + 3.0], [-0.4, foot + 3.08]], ZINC);
    q.quad(ZINC, [l, foot + 1.4, -2.3], [0, foot + 1.4, -2.3], [0, foot + 3.08, -2.3], [l, foot + 3.08, -2.3]);
    q.box(ZINC, 0, l, foot - 0.12, foot + 0.02, -0.5, 0.0);
    for (const x of xs) dormer(q, x, foot + 0.32, -0.5);
    const o = new Part(); crest(o, s1 - s0, 0); q.add(o, s0, foot + 3.06, -2.1);
  });
  slope(L, C, axes, W - 0.6, LONG - W + 0.6, 1);
  slope(C, K, kai, 6.4, SHORT - 0.1, 0);
  // parapets of the end bays with vases, attic windows, pavilions
  const crown = (a: Pt2, b: Pt2, x0: number, w: number, own: boolean): void => p.on(a, b, (q) => {
    const c = x0 + w / 2;
    const y = EAVE + 0.02;
    aedicule(q, c, y, -0.14);
    for (const s of [-1, 1]) {
      const e = c + s * (w / 2 - 0.3);
      if (own || s > 0) { post(q, PALE, e, y, 1.15, -0.25, 0.28); stamp(q, 's35vase', e, y + 1.17, -0.25, (o) => o.lathe(GREY, [[0.17, 0], [0.17, 0.06], [0.07, 0.12], [0.08, 0.17], [0.2, 0.3], [0.24, 0.5], [0.22, 0.6], [0.28, 0.66], [0.28, 0.7], [0.2, 0.7], [0.15, 0.62], [0, 0.6]], 0, 0, 14)); }
      parapet(q, PALE, Math.min(c + s * 1.62, e - s * 0.28), Math.max(c + s * 1.62, e - s * 0.28), y, 1.08, -0.25);
    }
  });
  crown(L, C, 0, W, true); crown(L, C, LONG - W, W, true); crown(C, K, 0, 7.0, false);
  for (const [s, d] of [[W / 2, 3.5], [LONG - 3.5, 3.5]]) { const o = new Part(); pavilion(o); const c = spot(L, C, s, -d); p.add(o, c[0], 0, c[1], turn(L, C)); }

  // ---- body, flat metal roof, chimneys
  const flat = { ...survey, FACES: survey.FACES.filter((_, i) => ![1, 7, 8].includes(i)) };
  const floors: Pt2[] = [[1.2, 3.2], [5.6, 7.6], [10.6, 12.7], [15.3, 17.4], [20.1, 22.1], [24.3, 26.0]];
  snug(p, flat, [10, 11, 12, 13], floors, { wall: '#cbc3b2', trim: '#d5cebe', sash: '#e4e0d5', tile: 'seam#95a1a3', flat: 'seam#95a1a3', side: ZINC }, 28.2);
  const [ring, side] = [turn(L, C), turn(C, K)];
  for (const [x, z, n, r] of [[-29.4, -1292.6, 7, side], [-35.2, -1276.2, 4, ring], [-42.6, -1271.8, 3, ring], [-26.2, -1280.9, 3, ring]] as Array<[number, number, number, number]>) stack(p, survey, x, z, 1.0, n, r);
  for (const [x, z] of [[-38.2, -1278.8], [-33.0, -1290.0], [-30.2, -1286.9], [-45.3, -1282.6]]) skylight(p, survey, [x, z], dir(L, C), 0.9, 1.2);

  const group = new THREE.Group();
  group.name = 'schottenring-35';
  group.add(...backs(meshes(p, data, 'context-2371')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
