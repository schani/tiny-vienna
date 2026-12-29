import type { Pt2 } from '../../../types';
import { bays, lines } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { belts, lowWindow } from './body';
import { carving, CARVED, crown, door, flute, framed, frieze, gable, GRANITE, granite, hair, IRON, LEAD, lying, mirrored, mould, pierced, putto, robed, sash, SHEET, sitting, SMOOTH, STONE, WOOD } from './order';

/**
 * The two chamber blocks: the Federal Council's historic hall in the north under a hipped roof with a glass ridge, the National Council in the south
 * under the glass dome of 2023. Both stand alike: eleven axes, giant pilasters, an attic with reliefs and stands for 38 statues, four corner blocks for the chariots.
 * Fronts from the photographs of the Stadiongasse and Schmerlingplatz sides, attic from "Parliament roof" close-ups, roofs from the orthophoto of 2025.
 */

const [U0, U1, W0, W1] = [31.4, 77, -34.6, -79.6];
const F = 7;
const G = 5.9;
/** underside and top of the entablature, top of the parapet */
const [A, T, P] = [18.75, 21.65, 24.6];
/** the nine middle bays lie back a little */
const BACK = 0.25;
const MID = 16.9;

const crumb = (k: number, n: number) => (((k * 7919) % 97) / 97) * n;

/** reliefs of the parapet: groups about a shield, in four kinds; w by 1.2 m */
function panel(p: Part, x: number, y0: number, y1: number, w: number, z: number, i: number) {
  const [a, b] = [x - w / 2, x + w / 2];
  p.box(STONE, a - 0.12, b + 0.12, y0 - 0.12, y0, z, z + 0.06);
  p.box(STONE, a - 0.12, b + 0.12, y1, y1 + 0.12, z, z + 0.08);
  for (const s of [a - 0.12, b]) p.box(STONE, s, s + 0.12, y0, y1, z, z + 0.06);
  const h = y1 - y0;
  const k = i % 4;
  p.add(carving(`attic${k}`, CARVED, w, h, 28, 14, () => {
    const g = h * 0.94;
    if (k === 0) return mould([...lying(-w * 0.26, 0.02, g * 1.15, 1), ...lying(w * 0.26, 0.02, g * 1.15, -1), ...putto(0, 0.02, g * 0.86, 1)], 0.16);
    if (k === 1) return mould([...sitting(-w * 0.3, 0.02, g * 0.92, 1), ...sitting(w * 0.32, 0.02, g * 0.9, -1), ...robed(0, 0.02, g, 1, 0.12), [w * 0.14, g * 0.3, w * 0.14, g * 0.3, g * 0.24, g * 0.24]], 0.16);
    if (k === 2) return mould([...putto(-w * 0.36, 0.02, g * 0.8, 1), ...lying(-w * 0.06, 0.02, g * 1.3, 1), [w * 0.2, g * 0.36, w * 0.2, g * 0.36, g * 0.27, g * 0.27], ...putto(w * 0.38, 0.02, g * 0.84, -1)], 0.16);
    return mould([...robed(-w * 0.34, 0.02, g * 0.98, 1, 0.05), ...sitting(-w * 0.06, 0.02, g * 0.86, 1), ...sitting(w * 0.16, 0.02, g * 0.84, -1), ...robed(w * 0.38, 0.02, g, -1, 0.18)], 0.16);
  }), x, (y0 + y1) / 2, z + 0.01);
}

/** battle and council scenes of the corner blocks, 3.4 m wide */
function scene(p: Part, x: number, y0: number, y1: number, w: number, z: number, i: number) {
  const h = y1 - y0;
  p.run([[x - w / 2, z], [x + w / 2, z]], [[0.1, y0 - 0.16], [0.1, y0 - 0.04], [0, y0]], STONE);
  p.box(STONE, x - w / 2 - 0.14, x + w / 2 + 0.14, y1, y1 + 0.14, z, z + 0.12);
  for (const s of [x - w / 2 - 0.14, x + w / 2]) p.box(STONE, s, s + 0.14, y0 - 0.02, y1, z, z + 0.09);
  p.add(carving(`corner${i % 2}`, CARVED, w, h, 38, 27, () => mould(i % 2
    ? [...robed(-w * 0.36, 0.03, h * 0.9, 1, 0.1), ...sitting(-w * 0.14, 0.03, h * 0.72, 1), ...robed(w * 0.06, 0.1, h * 0.94, 1, 0.2), ...sitting(w * 0.26, 0.03, h * 0.7, -1), ...robed(w * 0.4, 0.03, h * 0.88, -1, 0.05)]
    : [...robed(-w * 0.38, 0.03, h * 0.86, 1, 0.02), ...sitting(-w * 0.2, 0.03, h * 0.6, 1), ...sitting(0, 0.25, h * 0.82, 1), [w * 0.1, h * 0.3, w * 0.1, h * 0.3, 0.42, 0.42], ...sitting(w * 0.26, 0.03, h * 0.62, -1), ...robed(w * 0.4, 0.03, h * 0.92, -1, 0.24)], 0.3)), x, (y0 + y1) / 2, z + 0.01);
}

/** one front, l wide; `hidden`: stretches covered by links up to a height */
function front(p: Part, l: number, porch: boolean, hidden: [number, number, number][] = []) {
  const c = l / 2;
  const free = (x: number, y: number) => !hidden.some(([a, b, h]) => x > a - 0.6 && x < b + 0.6 && y < h);
  const e = l / 2 - 19.72;
  const mid = lines(c - 14.4, c + 14.4, 8);
  const [m0, m1] = [c - MID, c + MID];
  const spans: [number, number, number, number[]][] = [[0, m0, 0, [e]], [m0, m1, -BACK, mid], [m1, l, 0, [l - e]]];
  for (const [a, b, o, xs] of spans) {
    // granite floor
    const lows = xs.filter((x) => free(x, 3) && (!porch || Math.abs(x - c) > 6)).map((x): Win => ({ x, w: 1.3, lo: 2.1, hi: 4.25 }));
    const doors = porch && o ? [-3.6, 0, 3.6].map((k): Win => ({ x: c + k, w: 1.6, lo: 0.42, hi: 4.4 })) : [];
    granite(p, a, b, 0.2, G, o, [...lows, ...doors]);
    for (const w of lows) lowWindow(p, w, o);
    for (const d of doors) {
      door(p, d.x, d.w, d.lo, d.hi, o - 0.34, { m: '#7d3f26', rows: 4, glass: 2, light: 1 });
      for (const s of [-1, 1]) {
        p.box(STONE, d.x + s * 1.02 - 0.2, d.x + s * 1.02 + 0.2, 0.42, 4.4, o, o + 0.1);
        p.box(STONE, d.x + s * 1.02 - 0.25, d.x + s * 1.02 + 0.25, 4.4, 4.56, o, o + 0.16);
      }
    }
    if (doors.length) p.run([[c - 5.2, o], [c + 5.2, o]], [[0.06, 4.56], [0.06, 4.8], [0.1, 4.82], [0.1, 4.98], [0.26, 5.08], [0.26, 5.16], [0, 5.2]], STONE);
    const z = o - 0.5;
    // tall windows in the middle, gabled ones at the ends; small ones over a sill course above
    const big = xs.filter((x) => free(x, 9)).map((x): Win => (o ? { x, w: 1.55, lo: 7.75, hi: 12.1 } : { x, w: 1.35, lo: 7.85, hi: 10.8 }));
    const top = xs.map((x): Win => ({ x, w: 1.15, lo: 14.3, hi: 16.4 }));
    // the upper wall lies half a metre in, so it also ends half a metre before the corner
    const [u0, u1] = [a || 0.5, b === l ? l - 0.5 : b];
    p.wall(SMOOTH, u0, u1, F, 13.6, big, z, 0.24);
    p.wall(SMOOTH, u0, u1, 13.6, A, top, z, 0.24);
    hair(p, a + 0.1, b - 0.1, F, 13.9, z, big.map((w) => ({ ...w, w: 2.2, hi: w.hi + 0.5, lo: F })));
    for (const w of big) {
      sash(p, w, z - 0.24, o ? 0.6 : 0.68, o !== 0);
      if (!o) {
        framed(p, w, z, 0.32);
        p.box(STONE, w.x - 1.02, w.x + 1.02, F + 0.12, w.lo - 0.13, z, z + 0.05);
        gable(p, w.x, 1.36, w.hi + 0.68, z, 0.4);
        continue;
      }
      pierced(p, w.x - 0.77, w.x + 0.77, F + 0.05, 7.75, z + 0.12, 0.1, STONE, 0.26, false);
      for (const s of [-1, 1]) {
        p.box(STONE, w.x + s * 0.95 - 0.16, w.x + s * 0.95 + 0.16, F, 11.98, z, z + 0.13);
        p.box(STONE, w.x + s * 0.95 - 0.2, w.x + s * 0.95 + 0.2, 11.98, 12.14, z, z + 0.19);
      }
    }
    for (const w of top) {
      sash(p, w, z - 0.24, 0.68);
      p.surround(STONE, w, z, 0.24, 0.07, 0);
      const g = new Part();
      pierced(g, w.x - 0.55, w.x + 0.55, 14.32, 15.12, z - 0.05, 0.05, o || porch ? '#d9d3c6' : WOOD, 0.27, false);
      p.add(g, 0, 0, 0);
    }
    const post = o ? [-16.2, -12.6, -9, -5.4, -1.8, 1.8, 5.4, 9, 12.6, 16.2].map((k) => c + k) : a ? [c + 17.58, l - 0.87] : [0.87, c - 17.58];
    for (const x of post) flute(p, x, 1.3, F, A, z, 0.28, 7);
    const ends = o ? post : post;
    for (let i = 0; i + 1 < ends.length; i++) {
      const [u, v] = [ends[i] + 0.65, ends[i + 1] - 0.65];
      frieze(p, u, v, 17.42, 18.68, z, i + (o ? 0 : 1));
      p.box(STONE, u, v, 13.98, 14.1, z, z + 0.1);
      p.box(STONE, u, v, 14.1, 14.24, z, z + 0.19);
      if (o && free((u + v) / 2, 9)) p.run([[u, z], [v, z]], [[0.1, 12.14], [0.1, 12.34], [0.13, 12.36], [0.13, 12.5], [0.27, 12.6], [0.27, 12.7], [0, 12.74]], STONE);
    }
  }
  // sides of the end bays where they stand before the middle
  for (const [x, s] of [[m0, 1], [m1, -1]]) for (const [m, y0, y1, z0, z1] of [[GRANITE, 0.2, G, -BACK - 0.02, 0], [SMOOTH, F, A, -BACK - 0.52, -0.5]] as const) {
    const o: V3[] = [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]];
    if (s > 0) p.quad(m, o[0], o[1], o[2], o[3]);
    else p.quad(m, o[1], o[0], o[3], o[2]);
  }
  belts(p, [[0, 0], [m0, 0], [m0, -BACK], [m1, -BACK], [m1, 0], [l, 0]], F);
}

/** porch on four pairs of women bearing a balcony; they are listed as sculptures, here are their stands */
function caryatidPorch(p: Part, c: number) {
  const d = 3.45;
  const hw = 6.75;
  p.box(GRANITE, c - 7.2, c + 7.2, 0.2, 0.34, -BACK, d + 0.55, true);
  p.box(GRANITE, c - 6.9, c + 6.9, 0.34, 0.42, -BACK, d + 0.25, true);
  for (const k of [-5.8, -1.93, 1.93, 5.8]) {
    const x = c + k;
    const ring = (w: number): Pt2[] => [[x - w, d - 0.65 - w * 0.55], [x - w, d - 0.45 + w * 0.55], [x + w, d - 0.45 + w * 0.55], [x + w, d - 0.65 - w * 0.55]].reverse() as Pt2[];
    const sq = ring(0.9).reverse() as Pt2[];
    p.run([sq[3], sq[0], sq[1], sq[2]], [[0.16, 0.42], [0.16, 0.86], [0.1, 0.94], [0.06, 0.98], [0, 1.04], [0, 1.6], [0.04, 1.64], [0.11, 1.72], [0.11, 1.84], [0.02, 1.88], [0.02, 2.1], [-0.9, 2.1]], STONE, true);
    p.volume(sq, 2.05, 2.1, STONE, null);
  }
  // wall piers behind the outer pairs
  for (const s of [-1, 1]) {
    p.box(STONE, c + s * 5.8 - 0.55, c + s * 5.8 + 0.55, 0.42, 1.9, -BACK, 0.45);
    p.box(STONE, c + s * 5.8 - 0.42, c + s * 5.8 + 0.42, 1.9, 4.95, -BACK, 0.22);
    p.box(STONE, c + s * 5.8 - 0.5, c + s * 5.8 + 0.5, 4.95, 5.2, -BACK, 0.32);
  }
  const path: Pt2[] = [[c - hw, -BACK], [c - hw, d], [c + hw, d], [c + hw, -BACK]];
  p.run(path, [[-0.1, 5.2], [0, 5.2], [0, 5.42], [0.03, 5.44], [0.03, 5.94], [0.1, 6.0], [0.1, 6.16], [0.3, 6.22], [0.42, 6.28], [0.42, 6.44], [0.52, 6.6], [0.52, 6.66], [0, 6.74]], STONE);
  for (const [a, b] of [[path[0], path[1]], [path[1], path[2]], [path[2], path[3]]] as Pt2[][]) p.on(a, b, (q, l) => {
    q.dentils(STONE, 0, l, 6.0, 6.14, 0.03, 0.2, 0.22, 0.12);
    for (const x of bays(0.1, l - 0.1, Math.round(l / 0.92))) rosette(q, CARVED, x, 5.7, 0.03, 0.13);
  });
  // coffered underside
  const at = (x: number, z: number, y: number): V3 => [x, y, z];
  p.quad(SMOOTH, at(c - hw, -BACK, 5.5), at(c + hw, -BACK, 5.5), at(c + hw, d, 5.5), at(c - hw, d, 5.5), 0.75);
  for (const x of lines(c - hw + 0.15, c + hw - 0.15, 14)) p.box(STONE, x - 0.12, x + 0.12, 5.22, 5.5, -BACK, d, true, 0.85);
  for (const z of lines(0, d - 0.15, 4)) p.box(STONE, c - hw, c + hw, 5.24, 5.5, z - 0.12, z + 0.12, true, 0.85);
  p.volume([[c - hw - 0.1, -0.6], [c - hw - 0.1, d + 0.1], [c + hw + 0.1, d + 0.1], [c + hw + 0.1, -0.6]].reverse() as Pt2[], 6.6, 6.76, 'slab#bdb7a8', null);
  // balcony: blocks over the pairs, pierced panels between
  const z = d - 0.25;
  for (const k of [-5.8, -1.93, 1.93, 5.8]) {
    const w = Math.abs(k) > 3 ? 0.6 : 0.75;
    const x = c + (Math.abs(k) > 3 ? Math.sign(k) * 6.05 : k);
    p.box(STONE, x - w, x + w, 6.7, 7.78, z - 0.24, z + 0.24, true);
    p.box(STONE, x - w - 0.06, x + w + 0.06, 7.78, 7.9, z - 0.3, z + 0.3, true);
  }
  for (const [a, b] of [[-5.42, -2.72], [-1.14, 1.14], [2.72, 5.42]]) {
    pierced(p, c + a, c + b, 6.76, 7.76, z, 0.14, STONE, 0.24);
    for (const x of [a + 0.5, b - 0.5]) p.lathe(STONE, [[0.09, 6.86], [0.1, 7], [0.06, 7.2], [0.09, 7.45], [0.09, 7.63]], c + x, z + 0.06, 8);
  }
  for (const s of [-1, 1]) p.on(s > 0 ? [c + hw - 0.1, d - 0.5] : [c - hw + 0.1, -0.7], s > 0 ? [c + hw - 0.1, -0.7] : [c - hw + 0.1, d - 0.5], (q, l) => pierced(q, 0, l, 6.76, 7.76, -0.15, 0.14, STONE, 0.24));
}

/** pedestal at a corner of the attic; [u0,u1] by [w1,w0] */
function chariotBlock(p: Part, u0: number, u1: number, w0: number, w1: number, seen: { edge: 0 | 1 | 2 | 3; at: number[]; art?: boolean }[]) {
  const ring: Pt2[] = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]];
  const inset = (d: number): Pt2[] => [[u0 + d, w0 - d], [u1 - d, w0 - d], [u1 - d, w1 + d], [u0 + d, w1 + d]];
  p.run(ring, [[0, T - 0.1], [0, 25.32], [0.05, 25.34], [0.05, 25.62], [0.12, 25.7], [0.3, 25.76], [0.34, 26.0], [0.4, 26.04], [0.42, 26.16]], STONE, true);
  p.run(inset(0), [[0.43, 26.16], [0.4, 26.2], [-0.62, 26.34]], LEAD, true);
  p.run(inset(0.62), [[0, 26.3], [0, 26.8]], STONE, true);
  p.run(inset(0.62), [[0.03, 26.78], [0.03, 26.84], [-0.5, 26.9]], '#5a4a40', true);
  p.run(inset(1.12), [[0, 26.86], [0, 27.12]], STONE, true);
  p.run(inset(1.12), [[0.04, 27.06], [0.04, 27.24], [-0.3, 27.26]], '#54423a', true);
  p.volume(inset(1.14), 27.1, 27.25, 'seam#5f4c42', null);
  for (const { edge, at, art } of seen) p.on(ring[edge], ring[(edge + 1) % 4], (q, l) => {
    // strips at the ends, base course, scene between
    for (const x of [0.62, l - 0.62]) q.box(STONE, x - 0.62, x + 0.62, 22.74, 25.32, 0, 0.09);
    q.run([[0, 0.09], [l, 0.09]], [[0, T - 0.05], [0, 22.55], [0.06, 22.6], [0.06, 22.74], [0, 22.78], [-0.09, 22.78]], STONE);
    if (art) scene(q, l / 2, 22.98, 25.06, l - 3, 0, edge);
    hair(q, 0.2, l - 0.2, T, 22.5, 0.092, [], 0.8, 1.7);
    for (const x of at.map((v) => (v < 0 ? l + v : v))) {
      q.box(STONE, x - 0.58, x + 0.58, T - 0.1, T + 0.2, 0.05, 1.1);
      q.box(STONE, x - 0.52, x + 0.52, T + 0.2, 22.62, 0.05, 1.04);
      q.box(STONE, x - 0.56, x + 0.56, 22.62, 22.8, 0.05, 1.08, true);
    }
  });
}

/** parapet of one side between two corner blocks, x from a to b along a front l wide */
function parapet(p: Part, a: number, b: number, z: number, axes: number[], art: boolean, kind: number) {
  const d = 0.85;
  p.box(STONE, a, b, T - 0.1, P - 0.36, z - d, z);
  p.on([b, z - d], [a, z - d], (q, l) => q.flat(SMOOTH, 0, l, T - 0.1, P - 0.36, 0));
  const path: Pt2[] = [[a, z]];
  for (const x of axes) path.push([x - 0.5, z], [x - 0.5, z + 0.12], [x + 0.5, z + 0.12], [x + 0.5, z]);
  path.push([b, z]);
  p.run(path, [[0, T - 0.05], [0, 22.42], [0.06, 22.47], [0.06, 22.6], [0, 22.64]], STONE);
  p.run(path, [[0, 24.2], [0.05, 24.24], [0.05, 24.3], [0.14, 24.36], [0.16, 24.5], [0.18, 24.54], [0.18, P], [-0.7, P + 0.02]], STONE);
  p.run([[b, z - d], [a, z - d]], [[0, 24.2], [0.08, 24.3], [0.08, P], [-0.7, P + 0.02]], STONE);
  for (const x of axes) {
    p.box(STONE, x - 0.5, x + 0.5, 22.6, 24.24, z, z + 0.12);
    p.box(STONE, x - 0.44, x + 0.44, P, P + 0.1, z - 0.75, z + 0.12, true);
  }
  if (!art) return hair(p, a, b, T, 24.2, z);
  const ends = [a, ...axes, b];
  for (let i = 0; i + 1 < ends.length; i++) {
    const [u, v] = [ends[i] + (i ? 0.5 : 0), ends[i + 1] - (i + 2 < ends.length ? 0.5 : 0)];
    panel(p, (u + v) / 2, 22.86, 24.04, Math.min(2.25, v - u - 0.34), z, i + kind);
  }
}

/** one block without its roof */
function block(): Part {
  const p = new Part();
  const [lu, lw] = [U1 - U0, W0 - W1];
  const back = (h: boolean): [number, number, number][] => (h ? [[26.4, 38.1, 13.9], [-1, 8.7, 17.4]] : [[7.5, 19.2, 13.9], [36.9, 47, 17.4]]);
  p.on([U0, W0], [U1, W0], (q, l) => front(q, l, false, back(true)));
  p.on([U1, W1], [U0, W1], (q, l) => front(q, l, false, back(false)));
  p.on([U1, W0], [U1, W1], (q, l) => {
    front(q, l, true);
    caryatidPorch(q, l / 2);
  });
  p.on([U0, W1], [U0, W0], (q, l) => {
    q.flat(GRANITE, 0, l, 0.2, G, 0);
    q.flat(SMOOTH, 0, l, G, A, -0.3);
    hair(q, 0, l, 17, A, -0.3);
  });
  const k = 0.24;
  const [cu, cw] = [(U0 + U1) / 2, (W0 + W1) / 2];
  const ring: Pt2[] = [[U0 + k, W0 - k], [cu - MID, W0 - k], [cu - MID, W0 - k - BACK], [cu + MID, W0 - k - BACK], [cu + MID, W0 - k], [U1 - k, W0 - k], [U1 - k, cw + MID], [U1 - k - BACK, cw + MID], [U1 - k - BACK, cw - MID], [U1 - k, cw - MID], [U1 - k, W1 + k], [cu + MID, W1 + k], [cu + MID, W1 + k + BACK], [cu - MID, W1 + k + BACK], [cu - MID, W1 + k], [U0 + k, W1 + k]];
  crown(p, ring, { y0: A, frieze: 19.5, dentil: 20.45, top: T, out: 1.1, brackets: 0.9, step: 0.32 }, STONE, true);
  // ledge over the cornice
  p.run(ring, [[1.06, T], [-0.8, T + 0.06]], LEAD, true);
  const s = 0.62;
  const [wu, ww] = [7.8, 6.1];
  for (const [w, e] of [[W0 - s, 1], [W1 + s, -1]]) {
    const [a, b] = e > 0 ? [w, w - ww] : [w + ww, w];
    const long = (e > 0 ? 0 : 2) as 0 | 2;
    chariotBlock(p, U1 - s - wu, U1 - s, a, b, [{ edge: long, at: [0.95, -0.95], art: true }, { edge: 1, at: [0.95, -0.95], art: true }]);
    chariotBlock(p, U0 + s, U0 + s + wu, a, b, [{ edge: long, at: [0.95, -0.95], art: true }, { edge: 3, at: [e > 0 ? -0.95 : 0.95] }]);
  }
  const axes = (l: number) => [-12.6, -9, -5.4, -1.8, 1.8, 5.4, 9, 12.6].map((v) => l / 2 + v);
  p.on([U0, W0], [U1, W0], (q) => parapet(q, s + wu, lu - s - wu, -s - BACK * 0.6, axes(lu), true, 0));
  p.on([U1, W1], [U0, W1], (q) => parapet(q, s + wu, lu - s - wu, -s - BACK * 0.6, axes(lu), true, 1));
  p.on([U1, W0], [U1, W1], (q) => parapet(q, s + ww, lw - s - ww, -s - BACK * 0.6, axes(lw), true, 2));
  p.on([U0, W1], [U0, W0], (q) => parapet(q, s + ww, lw - s - ww, -s, [], false, 0));
  return p;
}

/** inner edges of the parapets, where the roofs begin */
const [R0, R1, Q0, Q1] = [U0 + 1.45, U1 - 1.6, W0 - 1.6, W1 + 1.6];

/** pane roof over a rectangle: bars nx by nz between a curb; ridge along w when `ridge` is given */
function glassRoof(p: Part, x0: number, x1: number, z0: number, z1: number, y: (x: number) => number, xs: number[], nz: number, foot: number, glass: Mat = 'sky#2f6d78') {
  const top = (x: number, z: number, h: number): V3 => [x, y(x) + h, z];
  const strip = (m: Mat, a: number, b: number, c: number, d: number, h: number) => p.quad(m, top(a, c, h), top(b, c, h), top(b, d, h), top(a, d, h));
  for (let i = 0; i + 1 < xs.length; i++) strip(glass, xs[i], xs[i + 1], z0, z1, 0);
  for (const x of xs) strip('#a7b6b4', x - 0.05, x + 0.05, z0, z1, 0.05);
  for (const z of lines(z1, z0, nz)) for (let i = 0; i + 1 < xs.length; i++) strip('#a7b6b4', xs[i], xs[i + 1], z + 0.045, z - 0.045, 0.06);
  const c: Pt2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  for (let i = 0; i < 4; i++) p.on(c[i], c[(i + 1) % 4], (q, l) => {
    const [a, b] = [c[i], c[(i + 1) % 4]];
    const n = i % 2 ? [0, 1] : xs.map((x) => (x - a[0]) / (b[0] - a[0])).sort((s, t) => s - t);
    for (let j = 0; j + 1 < n.length; j++) {
      const h = (t: number) => y(a[0] + (b[0] - a[0]) * t) + 0.1;
      // the curb goes round the corners
      const [u, v] = [l * n[j] - (j ? 0 : 0.18), l * n[j + 1] + (j + 2 < n.length ? 0 : 0.18)];
      q.quad('#b7bfbc', [u, foot, 0.18], [v, foot, 0.18], [v, h(n[j + 1]), 0.18], [u, h(n[j]), 0.18]);
      q.quad('#b7bfbc', [u, h(n[j]), 0.18], [v, h(n[j + 1]), 0.18], [v, h(n[j + 1]), -0.08], [u, h(n[j]), -0.08]);
    }
  });
}

/** hipped sheet roof over the historic chamber with its great glass ridge */
function oldRoof(): Part {
  const p = new Part();
  const RU = 49.3;
  const [ya, yb, yr] = [24.0, 23.7, 26.35];
  const E = 63.8;
  const slope = (x: number) => (x < RU ? ya + ((yr - ya) * (x - R0)) / (RU - R0) : yr - ((yr - yb) * (x - RU)) / (E - RU));
  const [h0, h1] = [-42, -72.4];
  const at = (x: number, z: number, y = slope(x)): V3 => [x, y, z];
  // edge of the roof over the light well, bulging inwards
  const edge = (z: number) => E + 2.9 * Math.max(0, 1 - ((z + 57.1) / 15) ** 2);
  const zs = lines(Q1, Q0, 16);
  for (let i = 0; i < 16; i++) {
    const [a, b] = [zs[i + 1], zs[i]];
    p.quad(SHEET, at(RU, a), at(edge(a), a), at(edge(b), b), at(RU, b));
    p.quad('#5f6b67', [edge(a), 20.6, a], [edge(b), 20.6, b], [edge(b), slope(edge(b)), b], [edge(a), slope(edge(a)), a]);
    p.quad('#aab4b0', [edge(a), slope(edge(a)) + 0.12, a], [edge(b), slope(edge(b)) + 0.12, b], [edge(b) - 0.35, slope(edge(b) - 0.35) + 0.12, b], [edge(a) - 0.35, slope(edge(a) - 0.35) + 0.12, a]);
  }
  p.quad(SHEET, at(R0, Q0), at(RU, Q0), at(RU, Q1), at(R0, Q1));
  // hips towards the two streets: they fold down from the ridge
  for (const [h, e, s] of [[h0, Q0, 1], [h1, Q1, -1]]) {
    const [a, b, c]: V3[] = [[RU - 7.6, slope(RU - 7.6) + 0.05, e], [RU + 7.2, slope(RU + 7.2) + 0.05, e], [RU, yr + 0.05, h]];
    if (s > 0) p.tri(LEAD, a, b, c);
    else p.tri(LEAD, b, a, c);
  }
  // floor and far side of the light well, strip of roof behind the outer parapet
  p.quad('slab#8f938b', [E - 0.5, 20.6, Q0], [68, 20.6, Q0], [68, 20.6, Q1], [E - 0.5, 20.6, Q1]);
  // ends of the roofs behind the parapets
  for (const [w, s] of [[Q0, 1], [Q1, -1]]) {
    const o: V3[] = [[R0, 23, w], [E, 23, w], [E, yb, w], [RU, yr, w], [R0, ya, w]];
    for (let i = 1; i + 1 < o.length; i++) if (s > 0) p.tri('#8b9693', o[0], o[i], o[i + 1]);
    else p.tri('#8b9693', o[0], o[i + 1], o[i]);
  }
  p.quad('#7d8783', [68, 20.6, Q1], [68, 20.6, Q0], [68, 24.1, Q0], [68, 24.1, Q1]);
  p.quad(SHEET, [68, 24.1, Q0], [R1, 22.9, Q0], [R1, 22.9, Q1], [68, 24.1, Q1]);
  p.box('#b9c1bd', 67.85, 68.1, 24.05, 24.2, Q1, Q0, true);
  // glass ridge, two small lights in the corners
  glassRoof(p, 41.1, 57.2, -45.2, -69.5, (x) => slope(x) + 0.32, [41.1, 43.15, 45.2, 47.25, RU, 51.3, 53.3, 55.25, 57.2], 24, 23.6);
  glassRoof(p, 37.9, 41.3, -42, -44.9, () => 25.35, [37.9, 39.6, 41.3], 3, 23.8, 'sky#3a6675');
  glassRoof(p, 37.9, 41.3, -69.9, -72.8, () => 25.35, [37.9, 39.6, 41.3], 3, 23.8, 'sky#3a6675');
  // lift head, flue block, chimney pots, snow hooks
  p.box('#8f9a96', 64, 67.6, 20.6, 24.5, -69.7, -66.6, true);
  p.box('#a5aeaa', 63.9, 67.7, 24.5, 24.62, -69.8, -66.5, true);
  p.box('#99a39f', 58.2, 62.4, 23.4, 25.1, -75.6, -73.4, true);
  p.box('#99a39f', 58.9, 60.4, 23.8, 25.2, -39.8, -38.7, true);
  for (const [x, z, y] of [[59.4, -74.5, 25.1], [61, -74.5, 25.1], [59.3, -39.2, 25.2], [60, -39.2, 25.2], [43, -38.6, slope(43)], [57, -78, slope(57)], [66, -57, 20.6]] as V3[]) p.lathe(LEAD, [[0.17, y - 0.2], [0.17, y + 0.55], [0.3, y + 0.58], [0.24, y + 0.74], [0, y + 0.82]], x, z, 10);
  for (const z of lines(-73, -41, 6)) for (const x of [36.8, 58.9, 72.4]) p.box('#c9cfcc', x - 0.12, x + 0.12, (x > 68 ? 23.4 : slope(x)) - 0.05, (x > 68 ? 23.4 : slope(x)) + 0.35, z - 0.12, z + 0.12, true);
  return p;
}

/** flat planted roof with the glass dome of 2023, a sunken terrace and two skylights; drawn mirrored (x grows to the south) */
function newRoof(): Part {
  const p = new Part();
  const y = 23.4;
  const [t0, t1, s0, s1] = [62.1, 68.2, -49.4, -64.7];
  const deck = (a: number, b: number, c: number, d: number) => {
    // patches of sedum in slightly different greens
    const [nx, nz] = [Math.max(1, Math.round((b - a) / 2.4)), Math.max(1, Math.round((c - d) / 2.4))];
    const tones = ['#5e613f', '#626341', '#676342', '#5b5f3d', '#686143', '#60633f'];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const [u0, u1, v0, v1] = [a + ((b - a) * i) / nx, a + ((b - a) * (i + 1)) / nx, c + ((d - c) * j) / nz, c + ((d - c) * (j + 1)) / nz];
      p.quad(tones[Math.floor(crumb(i * 13 + j * 29 + Math.round(a), 6))], [u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1]);
    }
  };
  deck(R0, t0, Q0, Q1);
  deck(t0, t1, Q0, s0);
  deck(t0, t1, s1, Q1);
  deck(t1, R1, Q0, Q1);
  p.run([[R0, Q0], [R1, Q0], [R1, Q1], [R0, Q1]].reverse() as Pt2[], [[0.7, y], [0.68, y + 0.04], [0, y + 0.05]], '#b4b2a4', true);
  // terrace: stone floor five metres down, glass fronts, grey curb
  const floor = 18.2;
  p.quad('slab#b7b3a6', [t0, floor, s0], [t1, floor, s0], [t1, floor, s1], [t0, floor, s1]);
  const c: Pt2[] = [[t0, s0], [t0, s1], [t1, s1], [t1, s0]];
  for (let i = 0; i < 4; i++) p.on(c[i], c[(i + 1) % 4], (q, l) => {
    const panes = bays(0.2, l - 0.2, Math.round(l / 1.7)).map((x): Win => ({ x, w: 1.5, lo: floor + 0.1, hi: floor + 3 }));
    for (const o of panes) q.pane(o, 0, '#4d5454', 1, 1, 0.06, '#3c4a50');
    for (const x of lines(0.2, l - 0.2, panes.length)) q.box('#7a8381', x - 0.12, x + 0.12, floor, floor + 3.05, 0, 0.06);
    q.flat('#8a938f', 0, l, floor + 3.05, y + 0.3, 0.02);
  });
  p.run([[t0, s0], [t1, s0], [t1, s1], [t0, s1]], [[0.65, y - 0.02], [0.65, y + 0.34], [0, y + 0.36], [-0.02, y - 0.4]], '#8f9996', true);
  for (let i = 0; i < 8; i++) {
    const z = s0 - 1.6 - i * 1.72;
    const x = t0 + 3.2 + (i % 2) * 0.7;
    p.lathe('#5a3f36', [[0.03, floor], [0.03, floor + 0.72], [0.38, floor + 0.73], [0.38, floor + 0.76], [0, floor + 0.76]], x, z, 10);
    for (const s of [-1, 1]) {
      p.box('#6b4a3e', x + s * 0.7 - 0.19, x + s * 0.7 + 0.19, floor + 0.4, floor + 0.45, z - 0.19, z + 0.19, true);
      p.box('#6b4a3e', x + s * 0.88 - 0.02, x + s * 0.88 + 0.02, floor + 0.45, floor + 0.85, z - 0.19, z + 0.19, true);
      for (const a of [-0.16, 0.16]) for (const b of [-0.16, 0.16]) p.limb(IRON, [x + s * 0.7 + a, floor, z + b], [x + s * 0.7 + a, floor + 0.4, z + b], 0.011, 0.011, 4);
    }
  }
  // dome: circle cut by a gently bowed chord on the side of the hall
  const [cx, cz, r] = [44.6, -57.1, 14.5];
  const rim = (a: number): number => {
    // a = 0 looks towards the chord
    const [dx, dz] = [-Math.cos(a), Math.sin(a)];
    if (dx > -0.2) return r;
    let d = r;
    for (let i = 0; i < 6; i++) d = Math.min(r, (cx - 1 - (35.1 + 0.9 * ((dz * d) / 11) ** 2) + 1) / -dx);
    return d;
  };
  const N = 72;
  const H = 1.9;
  const y0 = y + 0.42;
  const on = (a: number, t: number, h = 0): V3 => [cx - Math.cos(a) * rim(a) * t, y0 + H * (1 - t * t) + h, cz + Math.sin(a) * rim(a) * t];
  p.curve(() => {
    for (let i = 0; i < N; i++) {
      const [a, b] = [(i / N) * 2 * Math.PI, ((i + 1) / N) * 2 * Math.PI];
      for (let j = 0; j < 8; j++) {
        const [s, t] = [j / 8, (j + 1) / 8];
        if (j) p.quad('sky#2c4045', on(a, t), on(b, t), on(b, s), on(a, s));
        else p.tri('sky#2c4045', on(a, t), on(b, t), on(0, 0));
      }
    }
  });
  for (let i = 0; i < N; i++) {
    const [a, b] = [(i / N) * 2 * Math.PI, ((i + 1) / N) * 2 * Math.PI];
    const o = (t: number, g: number, h: number): V3 => {
      const l = rim(g) + t;
      return [cx - Math.cos(g) * l, h, cz + Math.sin(g) * l];
    };
    p.quad('#8f9b98', o(0.55, a, y - 0.02), o(0.55, b, y - 0.02), o(0.55, b, y0 + 0.08), o(0.55, a, y0 + 0.08));
    p.quad('#a3aeab', o(0.55, a, y0 + 0.08), o(0.55, b, y0 + 0.08), o(-0.12, b, y0 + 0.1), o(-0.12, a, y0 + 0.1));
  }
  // square net of glazing bars
  const lift = (x: number, z: number): V3 | null => {
    const [dx, dz] = [x - cx, z - cz];
    const l = Math.hypot(dx, dz);
    const t = l / rim(Math.atan2(dz, -dx));
    return t > 0.995 ? null : [x, y0 + H * (1 - t * t) + 0.05, z];
  };
  p.detail(0.06, () => {
    for (let i = -14; i <= 14; i++) for (let j = -14; j < 14; j++) {
      const [a, b, c1, d] = [lift(cx + i - 0.03, cz + j), lift(cx + i + 0.03, cz + j), lift(cx + i + 0.03, cz + j + 1), lift(cx + i - 0.03, cz + j + 1)];
      if (a && b && c1 && d) p.quad('#4e6266', d, c1, b, a);
      const [e, f, g, h] = [lift(cx + j, cz + i - 0.03), lift(cx + j, cz + i + 0.03), lift(cx + j + 1, cz + i + 0.03), lift(cx + j + 1, cz + i - 0.03)];
      if (e && f && g && h) p.quad('#4e6266', e, f, g, h);
    }
  });
  // skylights, glass strip behind the parapet with its raking struts, paving slabs and vents
  for (const [a, b] of [[-41.7, -45.1], [-69.1, -72.5]]) glassRoof(p, 61.8, 66.6, a, b, (x) => 24.5 + (66.6 - x) * 0.05, [61.8, 63.4, 65, 66.6], 2, y, 'sky#3f7080');
  glassRoof(p, 73.4, 75.3, -40.6, -73.4, () => y + 0.4, [73.4, 75.3], 16, y, 'sky#4b7f8a');
  for (let i = 0; i < 8; i++) {
    const z = -44.6 - i * 3.4;
    for (const s of [-1, 1]) p.limb('#cdd2cf', [75.4, y + 1.05, z], [72.3, y + 0.05, z + s * 1.7], 0.05, 0.05, 6);
  }
  for (const [x, z] of [[50, -42.2], [58.6, -48.6], [58.6, -65.6], [53.6, -72.2], [47, -40.6]]) for (let i = 0; i < 4; i++) p.box('#b3aa94', x - 0.85 + (i % 2) * 0.88, x - 0.03 + (i % 2) * 0.88, y, y + 0.05, z - 0.85 + (i >> 1) * 0.88, z - 0.03 + (i >> 1) * 0.88, true);
  for (const [x, z] of [[64.8, -67.4], [63.6, -46.4], [69.4, -68.8], [69.4, -45.3], [40, -76], [56, -76.4], [36, -41]]) {
    p.box('#a9b3af', x - 0.35, x + 0.35, y, y + 0.55, z - 0.35, z + 0.35, true);
    p.box('#c2c9c6', x - 0.42, x + 0.42, y + 0.55, y + 0.62, z - 0.42, z + 0.42, true);
  }
  return p;
}

export function chambers(): Part {
  const all = new Part();
  const b = block();
  all.add(b, 0, 0, 0);
  all.add(mirrored(b), 0, 0, 0);
  all.add(oldRoof(), 0, 0, 0);
  all.add(mirrored(newRoof()), 0, 0, 0);
  return all;
}
