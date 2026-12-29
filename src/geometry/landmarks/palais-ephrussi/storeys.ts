import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette } from '../../heroes/ringOrnament';
import { band, boss, steps, turned, vase } from '../universitaet/light';
import { along, bevel, blocks, bracket, C, capital, eared, GLASS, headKey, hash, sashes, stamp, teeth, vine, voussoirs, type Hole } from './kit';

/**
 * Storeys of the street fronts. x runs along the front from left to right, z = 0 is the face of the blocks and of the pilasters.
 * Heights are metres over the pavement (0.2), read off a photograph of the whole Schottengasse front stitched square on
 * and tied to the eaves of the laser survey; the Ring front was checked against a second photograph.
 */
export const Y = { plinth: 0.66, impost: 1.4, ledge0: 6.24, ledge1: 6.72, dado: 7.36, first0: 7.39, first1: 9.93, strip: 10.72, belt0: 10.95, belt1: 11.66, cap: 12.5, shaft: 18.62, arch: 19.45, main1: 20.95, eave: 25.2 };
/** axis to axis of the ordinary bays */
export const BAY = 3.136;
/** springing of the arches between the towers */
export const SPRING = 3.89;

export interface Opening { x: number; r: number; ys: number; kind?: 'shop' | 'door' | 'gate' }

/** what stands in an arch: shop glass with a transom, a glazed door, or the panelled gate */
function filling(p: Part, o: Opening, z: number, sign: string): void {
  const [w, crown] = [o.r * 2, o.ys + o.r];
  const y = o.kind === 'gate' ? 3.6 : 3.42;
  p.pane({ x: o.x, w, lo: y, hi: crown, arch: true }, z, C.bronze, o.r > 1.2 ? 3 : 2, 0, 0.06, GLASS);
  p.box(C.bronze, o.x - o.r, o.x + o.r, y - 0.12, y, z, z + 0.1);
  if (o.kind === 'gate') {
    // two leaves of oak with raised panels, brass handles and a mullion
    const m = '#3a281d';
    p.flat('#281b14', o.x - o.r, o.x + o.r, 0.2, y - 0.12, z);
    for (const s of [-1, 1]) {
      const c = o.x + (s * o.r) / 2;
      const h = o.r / 2 - 0.05;
      p.box(m, c - h, c + h, 0.24, y - 0.12, z, z + 0.05);
      for (const [a, b] of [[0.4, 1.0], [1.15, 1.45], [1.6, 3.3]]) {
        bevel(p, m, [[c - h + 0.12, a], [c + h - 0.12, a], [c + h - 0.12, b], [c - h + 0.12, b]], z + 0.05, 0.05, 0.05);
        if (b - a > 0.5) bevel(p, '#463124', [[c - h + 0.26, a + 0.14], [c + h - 0.26, a + 0.14], [c + h - 0.26, b - 0.14], [c - h + 0.26, b - 0.14]], z + 0.1, 0.03, 0.04);
      }
      turned(p, C.gold, [[0.02, 1.12], [0.03, 1.2], [0.02, 1.3], [0.03, 1.42], [0.02, 1.48]], o.x + s * 0.13, z + 0.12, 6, Math.PI * 2);
    }
    p.box('#463124', o.x - 0.05, o.x + 0.05, 0.24, y - 0.12, z + 0.05, z + 0.12);
    return;
  }
  if (o.kind === 'door') {
    // fixed sides, two glass leaves with long handles
    p.pane({ x: o.x, w, lo: 0.24, hi: y - 0.12 }, z, C.bronze, 4, 1, 0.055, GLASS);
    for (const s of [-1, 1]) p.detail(0.05, () => p.box('metal#b9bcbc', o.x + s * 0.09 - 0.015, o.x + s * 0.09 + 0.015, 0.85, 1.75, z + 0.09, z + 0.12));
    p.box(C.bronze, o.x - o.r, o.x + o.r, 0.2, 0.26, z, z + 0.08);
  } else {
    p.pane({ x: o.x, w, lo: 0.5, hi: y - 0.12 }, z, C.bronze, 1, 1, 0.055, GLASS);
    p.box('#7a4b40', o.x - o.r, o.x + o.r, 0.2, 0.5, z, z + 0.12);
  }
  if (sign) {
    p.box('lamp#e8ece9', o.x - o.r + 0.06, o.x + o.r - 0.06, 3.02, 3.28, z + 0.02, z + 0.06);
    p.arc('#c5221f', o.x - o.r + 0.24, 3.15, 0, 0.09, z + 0.06, z + 0.065, 0, Math.PI * 2, 10);
    p.text('#2b2f33', sign, o.x + 0.12, 3.09, 0.13, z + 0.062, 0, 6.4);
  }
}

/** street storey between x0 and x1: arches in bossed blocks, portals where the wall is smooth, sunk panels beside them */
export function ground(p: Part, x0: number, x1: number, o: { arches: Opening[]; smooth?: Array<[number, number]>; panels?: Pt2[]; seed?: number; sign?: string }): void {
  const { arches, smooth = [], panels = [], seed = 0, sign = '' } = o;
  const wins = arches.map((a): Win => ({ x: a.x, w: a.r * 2, lo: 0.2, hi: a.ys + a.r, arch: true }));
  // joints are darker than the faces; the wall of a portal is one smooth face
  const cuts = [x0, ...smooth.flat(), x1];
  cuts.slice(0, -1).forEach((a, i) => { const b = cuts[i + 1]; if (b - a > 0.01) p.wall(i % 2 ? C.low : C.lowJoint, a, b, -1, Y.ledge0 + 0.05, wins.filter((w) => w.x > a && w.x < b), -0.06, 0.42); });
  const free = arches.filter((a) => !smooth.some(([s, e]) => a.x > s && a.x < e));
  const jamb = 0.13;
  const holes: Win[] = [...free.map((a): Win => ({ x: a.x, w: (a.r + jamb) * 2 + 0.02, lo: 0, hi: a.ys })), ...smooth.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: 0, hi: Y.ledge0 })), ...panels.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: 2.26, hi: 4.81 }))];
  const rings = free.map((a): Hole => ({ x: a.x, y: a.ys, r: a.r + 0.72 }));
  // a joint runs level with the springing
  blocks(p, C.low, x0, x1, Y.impost + 0.03, SPRING, 0.42, -0.06, 0.06, { wins: holes, len: 1.75, shift: seed });
  blocks(p, C.low, x0, x1, SPRING, Y.ledge0 - 0.02, 0.46, -0.06, 0.06, { wins: holes, arches: rings, len: 1.75, shift: seed });
  blocks(p, C.low, x0, x1, Y.plinth, 1.27, 0.61, -0.06, 0.07, { wins: holes, len: 1.75 });
  // plinth and the band the arches stand on
  let x = x0;
  const gaps = [...holes.filter((h) => h.lo === 0)].sort((a, b) => a.x - b.x);
  for (const g of [...gaps, null]) {
    const e = g ? g.x - g.w / 2 : x1;
    if (e - x > 0.05) {
      p.box(C.granite, x - (x > x0 ? 0.03 : 0), e + (g ? 0.03 : 0), -1, Y.plinth - 0.03, -0.06, 0.08);
      p.box(C.low, x, e, Y.plinth - 0.03, Y.plinth, -0.06, 0.05);
      p.run([[x, 0], [e, 0]], [[0.0, 1.27], [0.03, 1.29], [0.07, 1.34], [0.07, 1.39], [0, 1.42]], C.low);
    }
    if (g) x = g.x + g.w / 2;
  }
  for (const a of free) {
    const crown = a.ys + a.r;
    for (const s of [-1, 1]) {
      const [l, r] = s < 0 ? [a.x - a.r - jamb, a.x - a.r] : [a.x + a.r, a.x + a.r + jamb];
      p.box(C.low, l, r, 0.2, a.ys, -0.06, -0.01);
      p.box(C.low, s < 0 ? l : r - 0.045, s < 0 ? l + 0.045 : r, 0.2, a.ys, -0.01, 0.03);
    }
    band(p, C.low, a.x, a.ys, [[a.r, -0.06], [a.r, -0.01], [a.r + 0.08, -0.01], [a.r + 0.085, 0.03], [a.r + jamb, 0.03], [a.r + jamb, -0.06]], 0, Math.PI, 16);
    voussoirs(p, C.low, a.x, a.ys, a.r + jamb + 0.015, a.r + 0.7, 6, -0.06, 0.07, BAY / 2, 0.16);
    stamp(p, `key${a.r}`, a.x, 0, -0.06, (q) => headKey(q, C.terra, 0, crown + 0.06, crown + 0.92, 0.36, 0.56, 0, 0.34));
  }
  for (const [a, b] of panels) {
    p.box(C.low, a + 0.03, b - 0.03, 2.28, 4.79, -0.06, -0.02);
    bevel(p, C.low, [[a + 0.1, 2.36], [b - 0.1, 2.36], [b - 0.1, 4.71], [a + 0.1, 4.71]], -0.02, 0.025, 0.03);
  }
  for (const a of arches) filling(p, a, -0.42, sign);
}

/** fluted column with a gilt-brown cap, on a pedestal; `z` is its axis */
function portalColumn(p: Part, x: number, z: number): void {
  stamp(p, 'portal-column', x, 0, z, (q) => {
    const m = C.pale;
    q.box(C.granite, -0.42, 0.42, -1, Y.plinth, -0.42, 0.42, true);
    q.box(m, -0.38, 0.38, Y.plinth, 1.3, -0.38, 0.38, true);
    q.box(m, -0.43, 0.43, 1.3, 1.42, -0.43, 0.43, true);
    q.box(m, -0.37, 0.37, 1.42, 1.5, -0.37, 0.37, true);
    turned(q, m, [[0.37, 1.5], [0.38, 1.55], [0.33, 1.6], [0.3, 1.64], [0.34, 1.68], [0.3, 1.74]], 0, 0, 14, Math.PI * 2);
    // sixteen hollow flutes with narrow ridges
    const n = 16;
    const rows: Pt2[] = [[0.285, 1.74], [0.285, 2.9], [0.27, 4.0], [0.245, 5.02]];
    for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) {
      const at = (f: number, r: number, y: number): [number, number, number] => { const a = ((k + f) / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
      const [[r, y], [s, v]] = [rows[i], rows[i + 1]];
      for (const [f, g, a, b, l] of [[0, 0.16, 1, 1, 1], [0.16, 0.5, 1, 0.92, 0.9], [0.5, 0.84, 0.92, 1, 0.94], [0.84, 1, 1, 1, 1]]) q.quad(m, at(f, r * a, y), at(g, r * b, y), at(g, s * b, v), at(f, s * a, v), l);
    }
    turned(q, C.terra, [[0.27, 5.0], [0.29, 5.03], [0.25, 5.06], [0.25, 5.14], [0.29, 5.17], [0.35, 5.25]], 0, 0, 14, Math.PI * 2);
    q.box(C.terra, -0.38, 0.38, 5.25, 5.36, -0.38, 0.38, true);
  });
}

/** portal: columns with their beam and a balcony on it, before smooth arches with archivolts */
export function portal(p: Part, cols: number[], arches: Opening[]): void {
  const [x0, x1] = [cols[0] - 0.4, cols[cols.length - 1] + 0.4];
  const m = C.pale;
  const z = 0.41;
  for (const x of cols) {
    portalColumn(p, x, z);
    // pilaster on the wall behind
    p.box(m, x - 0.3, x + 0.3, -1, 1.42, -0.06, 0.03);
    p.box(m, x - 0.27, x + 0.27, 1.42, 5.06, -0.06, 0.0);
    p.box(m, x - 0.31, x + 0.31, 1.42, 1.62, -0.06, 0.04);
    p.box(C.terra, x - 0.33, x + 0.33, 5.14, 5.36, -0.06, 0.05);
  }
  for (const a of arches) {
    band(p, m, a.x, a.ys, steps(a.r, a.r + 0.22).map(([r, h]): Pt2 => [r, h * 0.55 - 0.06]), 0, Math.PI, 16);
    for (const s of [-1, 1]) {
      const [l, r] = [Math.min(a.x + s * a.r, a.x + s * (a.r + 0.2)), Math.max(a.x + s * a.r, a.x + s * (a.r + 0.2))];
      p.box(m, l, r, 0.2, a.ys - 0.18, -0.06, 0.02);
      p.run([[l - 0.02, -0.02], [r + 0.02, -0.02]], [[0.04, a.ys - 0.18], [0.09, a.ys - 0.1], [0.09, a.ys - 0.02], [0, a.ys]], m);
    }
    const crown = a.ys + a.r;
    if (5.34 - crown > 0.24) stamp(p, `portal-key${a.r}`, a.x, 0, -0.06, (q) => headKey(q, C.terra, 0, crown + 0.02, 5.34, 0.24, 0.32, 0, 0.2));
  }
  // beam: two faces, frieze, cornice, all round the three open sides
  const edge: Pt2[] = [[x0, -0.06], [x0, z + 0.36], [x1, z + 0.36], [x1, -0.06]];
  const line: Pt2[] = [[-0.6, 5.36], [0, 5.36], [0, 5.5], [0.03, 5.52], [0.03, 5.66], [0.08, 5.72], [0, 5.74], [0, 6.12], [0.06, 6.15], [0.1, 6.22], [0.28, 6.24], [0.28, 6.38], [0.33, 6.42], [0.38, 6.5], [0.38, 6.54], [-0.1, 6.57]];
  p.run(edge, line, m);
  p.quad(m, [x0, 5.37, -0.06], [x1, 5.37, -0.06], [x1, 5.37, z + 0.36], [x0, 5.37, z + 0.36], 0.8);
  p.up('#b9ae98', [x0 - 0.1, 6.57, -0.06], [x1 + 0.1, 6.57, -0.06], [x1 + 0.1, 6.57, z + 0.4]);
  p.up('#b9ae98', [x0 - 0.1, 6.57, -0.06], [x1 + 0.1, 6.57, z + 0.4], [x0 - 0.1, 6.57, z + 0.4]);
  along(p, [[x0, z + 0.74], [x1, z + 0.74]], 1.3, 'lionlet', 6.38, 0, (q) => mask(q, C.terra, 0, 0, 0, 0.13));
  // balustrade with posts over the columns
  const [f, r] = [z + 0.2, 0.8];
  const posts = cols.map((x, i) => (i === 0 ? x0 + 0.25 : i === cols.length - 1 ? x1 - 0.25 : x));
  for (const x of posts) { p.box(m, x - 0.25, x + 0.25, 6.56, 7.3, f - 0.22, f + 0.22, true); p.box(m, x - 0.29, x + 0.29, 7.3, 7.4, f - 0.26, f + 0.26, true); }
  const rail = (q: Part, a: number, b: number, key: string) => {
    q.box(m, a, b, 6.56, 6.7, -0.15, 0.15, true);
    q.box(m, a, b, 7.27, 7.39, -0.19, 0.19, true);
    const n = Math.max(1, Math.round((b - a) / 0.205));
    for (let i = 0; i < n; i++) stamp(q, key, a + ((i + 0.5) * (b - a)) / n, 0, 0, (s) => vase(s, m, 0, 0, 6.7, 7.27, 0.085, 5));
  };
  for (let i = 0; i + 1 < posts.length; i++) { const q = new Part(); rail(q, posts[i] + 0.25, posts[i + 1] - 0.25, 'balcony-vase'); p.add(q, 0, 0, f); }
  for (const s of [0, 1]) p.on(s ? [posts[posts.length - 1] + 0.02, f - 0.22] : [posts[0] - 0.02, 0], s ? [posts[posts.length - 1] + 0.02, 0] : [posts[0] - 0.02, f - 0.22], (q, l) => rail(q, 0, l, 'balcony-vase'));
  void r;
}

/** first floor: bossed courses, windows under straight hoods on tall scrolls; `post` is the width of the window's middle post */
export function first(p: Part, x0: number, x1: number, xs: number[], w: number, half: number, post: number, seed = 0): void {
  const wins = xs.map((x): Win => ({ x, w, lo: Y.first0, hi: Y.first1 }));
  p.wall(C.roughJoint, x0, x1, Y.ledge0, Y.belt0, wins, -0.06, 0.34);
  const holes = xs.map((x): Win => ({ x, w: half * 2 + 0.02, lo: Y.dado, hi: 10.62 }));
  const hoods = xs.map((x): Win => ({ x, w: (half + 0.36) * 2, lo: 10.42, hi: 10.7 }));
  blocks(p, C.rough, x0, x1, Y.ledge1 + 0.03, Y.dado - 0.02, 0.6, -0.06, 0.05, { len: 0.78, shift: 1 });
  p.box(C.rough, x0, x1, Y.dado - 0.02, Y.dado + 0.03, -0.06, 0.015);
  blocks(p, C.rough, x0, x1, Y.dado + 0.03, Y.strip, 0.416, -0.06, 0.06, { wins: [...holes, ...hoods], len: 1.42, shift: seed });
  for (const v of wins) {
    stamp(p, `first${w}`, v.x, 0, -0.06, (q) => {
      const u: Win = { x: 0, w, lo: Y.first0, hi: Y.first1 };
      eared(q, C.cream, u, 0, half, 10.18, 0, 0.09);
      q.box(C.cream, -half, half, 10.18, 10.45, 0, 0.05);
      for (const s of [-1, 1]) {
        const x = s * (half + 0.12);
        q.box(C.cream, x - 0.12, x + 0.12, 9.6, 10.45, 0, 0.04);
        bracket(q, C.terra, x, 9.72, 10.45, 0.04, 0.2, 0.17);
        boss(q, C.terra, x, 9.7, 0.05, 0.06, 0.09, 0.07);
      }
      q.run([[-half - 0.27, 0], [half + 0.27, 0]], [[0, 10.45], [0.24, 10.46], [0.24, 10.53], [0.3, 10.56], [0.36, 10.64], [0.36, 10.68], [0, 10.72]], C.cream);
      q.box(C.cream, -half, half, Y.first0 - 0.03, Y.first0, -0.25, 0.1);
    });
    sashes(p, v, -0.34, post);
  }
}

/** brick between the pilasters of the main storey: courses 7 cm high, cut out round the frames */
function brick(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, holes: Win[]): void {
  p.detail(0.012, () => {
    for (let y = y0 + 0.07; y < y1; y += 0.07) {
      let runs: Pt2[] = [[x0, x1]];
      for (const h of holes) if (y > h.lo && y < h.hi) runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, h.x - h.w / 2)], [Math.max(s, h.x + h.w / 2), e]]).filter(([s, e]) => e - s > 0.03);
      for (const [s, e] of runs) p.flat(C.brickJoint, s, e, y - 0.006, y + 0.006, z);
    }
  });
}

/** both upper floors behind the giant pilasters: `pils` their axes, xs the windows; w2, w3 the widths of the lower and the upper ones */
export function mainStorey(p: Part, x0: number, x1: number, pils: number[], xs: number[], w2: number, w3: number, half: number, post: number): void {
  const W = -0.17;
  const wins = xs.flatMap((x): Win[] => [{ x, w: w2, lo: Y.cap, hi: 14.95 }, { x, w: w3, lo: 16.92, hi: 19.07 }]);
  // one row of openings at a time
  p.wall(C.brick, x0, x1, Y.belt1 - 0.1, 16, wins.filter((w) => w.hi < 16), W, 0.26);
  p.wall(C.brick, x0, x1, 16, Y.arch + 0.05, wins.filter((w) => w.lo > 16), W, 0.26);
  brick(p, x0, x1, 12.55, 19.4, W + 0.006, [...xs.flatMap((x): Win[] => [{ x, w: half * 2 - 0.1, lo: 12, hi: 15.5 }, { x, w: half * 2 - 0.2, lo: 16.8, hi: 20 }]), ...pils.map((x): Win => ({ x, w: 0.68, lo: 0, hi: 99 }))]);
  // parapet zone: ledge, pedestals of the pilasters, little balustrades under the windows
  p.box(C.cream, x0, x1, Y.belt1 - 0.02, 12.42, W, W + 0.07);
  p.run([[x0, W], [x1, W]], [[0.07, 12.4], [0.13, 12.43], [0.13, 12.5], [0, 12.52]], C.cream);
  for (const x of pils) stamp(p, 'giant', x, 0, W, (q) => {
    const d = 0.17;
    q.run([[-0.38, 0], [0.38, 0]], [[d + 0.12, Y.belt1 - 0.02], [d + 0.12, 11.78], [d + 0.07, 11.82], [d + 0.07, 12.36], [d + 0.13, 12.41], [d + 0.15, 12.5], [0, 12.53]], C.cream);
    q.run([[-0.34, 0], [0.34, 0]], [[d + 0.09, 12.51], [d + 0.09, 12.6], [d + 0.11, 12.63], [d + 0.09, 12.68], [d + 0.03, 12.71], [d + 0.06, 12.76], [d + 0.02, 12.8], [d, 12.86]], C.cream);
    q.box(C.cream, -0.34, 0.34, 12.8, Y.shaft, 0, d);
    capital(q, C.terra, 0, Y.shaft, Y.arch, 0.66, d);
  });
  for (const x of xs) {
    stamp(p, `low${w2}`, x, 0, W, (q) => {
      // niche with balusters below the sill
      const n = post ? 8 : 6;
      const b = w2 / 2;
      q.box(C.cream, -half - 0.12, -b, Y.belt1 - 0.02, 12.36, 0, 0.15);
      q.box(C.cream, b, half + 0.12, Y.belt1 - 0.02, 12.36, 0, 0.15);
      q.box(C.cream, -b, b, Y.belt1 - 0.02, 11.74, 0, 0.15);
      q.flat(C.brickJoint, -b, b, 11.74, 12.36, 0.075, 0.8);
      const at = Array.from({ length: n }, (_, i) => -b + ((i + 0.5 + (post ? (i < n / 2 ? -0.35 : 0.35) : 0)) * w2) / n);
      for (const u of at) vase(q, C.terra, Math.max(-b + 0.08, Math.min(b - 0.08, u)), 0.09, 11.74, 12.36, 0.075, 5);
      if (post) q.box(C.cream, -0.11, 0.11, 11.74, 12.36, 0, 0.15);
      q.run([[-half - 0.2, 0], [half + 0.2, 0]], [[0.15, 12.36], [0.2, 12.4], [0.24, 12.47], [0.24, 12.5], [0, 12.53]], C.cream);
      const u: Win = { x: 0, w: w2, lo: Y.cap + 0.02, hi: 14.95 };
      eared(q, C.cream, u, 0, half, 15.2);
      q.box(C.cream, -half + 0.03, half - 0.03, 15.2, 15.46, 0, 0.07);
      // gable: level cornice, two raking ones, sunk field
      const [g, a] = [half + 0.24, 16.02];
      q.run([[-g + 0.12, 0], [g - 0.12, 0]], [[0.07, 15.44], [0.13, 15.47], [0.22, 15.49], [0.22, 15.56], [0, 15.6]], C.cream);
      const y = 15.58;
      q.tri(C.cream, [-g + 0.2, y, 0.08], [g - 0.2, y, 0.08], [0, a - 0.2, 0.08], 0.9);
      for (const s of [-1, 1]) for (const [lo, hi, d] of [[-0.02, 0.07, 0.2], [0.07, 0.17, 0.29]]) {
        const k = (a - 0.17 - y) / g;
        const e = g + (d - 0.2) * 0.8;
        const o: Pt2[] = [[s * e, y + lo - (e - g) * k], [s * e, y + hi - (e - g) * k], [0, y + g * k + hi], [0, y + g * k + lo]];
        q.prism(C.cream, s > 0 ? o : o.reverse(), 0, d);
      }
    });
    stamp(p, `high${w3}`, x, 0, W, (q) => {
      const h = w3 / 2 + 0.26;
      eared(q, C.cream, { x: 0, w: w3, lo: 16.92, hi: 19.07 }, 0, h, 19.3);
      q.run([[-h - 0.02, 0], [h + 0.02, 0]], [[0.09, 19.3], [0.16, 19.36], [0.16, 19.42], [0.1, 19.45]], C.cream);
      q.run([[-h - 0.08, 0], [h + 0.08, 0]], [[0.04, 16.76], [0.14, 16.78], [0.19, 16.86], [0.19, 16.9], [0, 16.93]], C.cream);
      for (const s of [-1, 1]) { bracket(q, C.terra, s * (h - 0.09), 16.5, 16.77, 0, 0.15, 0.16); boss(q, C.terra, s * (h - 0.09), 16.48, 0.02, 0.05, 0.07, 0.05); }
      // gilt grilles at the foot of the glass
      const n = post ? 2 : 1;
      for (let i = 0; i < n; i++) grille(q, n > 1 ? (i ? 1 : -1) * (w3 / 4 + 0.04) : 0, n > 1 ? w3 / 2 - 0.1 : w3 - 0.04, 16.95, 0.29, -0.04);
    });
    sashes(p, { x, w: w2, lo: Y.cap, hi: 14.95 }, W - 0.26, post);
    sashes(p, { x, w: w3, lo: 16.92, hi: 19.07 }, W - 0.26, post ? post - 0.05 : 0);
  }
}

/** low grille of running scrolls with a post in its middle */
function grille(p: Part, x: number, w: number, y: number, h: number, z: number): void {
  const q = new Part();
  vineRow(q, w, h);
  p.add(q, x, y, z);
}
function vineRow(q: Part, w: number, h: number): void {
  const m = C.gold;
  for (const y of [0, h - 0.02]) q.box(m, -w / 2, w / 2, y, y + 0.02, -0.012, 0.012, true);
  q.box(m, -0.012, 0.012, 0, h, -0.012, 0.014, true);
  const n = Math.max(2, Math.round(w / 0.24));
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + ((i + 0.5) * w) / n;
    const s = i % 2 ? 1 : -1;
    const o = Array.from({ length: 13 }, (_, k): Pt2 => { const [t, r] = [s * (k / 12) * Math.PI * 2.6 + (s > 0 ? Math.PI : 0), h * 0.42 * (1 - (0.75 * k) / 12)]; return [c + Math.cos(t) * r, h / 2 + Math.sin(t) * r]; });
    q.detail(0.03, () => { for (let k = 0; k < 12; k++) { const [a, b] = [o[k], o[k + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const [u, v] = [(-(b[1] - a[1]) / l) * 0.012, ((b[0] - a[0]) / l) * 0.012]; q.quad(m, [a[0] - u, a[1] - v, 0], [b[0] - u, b[1] - v, 0], [b[0] + u, b[1] + v, 0], [a[0] + u, a[1] + v, 0]); q.quad(m, [a[0] + u, a[1] + v, 0], [b[0] + u, b[1] + v, 0], [b[0] - u, b[1] - v, 0], [a[0] - u, a[1] - v, 0], 0.9); } });
  }
}

/** urn with rams' heads, a garland round its belly and a wide lid */
function urn(p: Part): void {
  const m = C.terra;
  p.box(m, -0.3, 0.3, 0, 0.17, -0.3, 0.3, true);
  p.lathe(m, [[0.17, 0.17], [0.17, 0.2], [0.1, 0.24], [0.13, 0.27], [0.26, 0.36], [0.33, 0.47], [0.35, 0.58], [0.31, 0.68], [0.2, 0.76], [0.19, 0.82], [0.26, 0.9], [0.32, 0.93], [0.32, 0.96], [0.22, 1.0], [0.1, 1.03], [0.04, 1.05], [0.05, 1.09], [0, 1.12]], 0, 0, 16);
  for (let k = 0; k < 4; k++) {
    const q = new Part();
    mask(q, m, 0, 0.6, 0.26, 0.26);
    if (k % 2 === 0) festoon(q, m, -0.27, 0.27, 0.66, 0.29, 0.13, 0.06);
    p.add(q, 0, 0, 0, (k * Math.PI) / 2);
  }
}

/** top storey behind the figures: windows, the stepped beam that comes forward over each figure, urns; `figs` the axes of the figures */
export function top(p: Part, x0: number, x1: number, figs: number[], xs: number[], rails: Pt2[], urns = true): void {
  const W = -0.2;
  const [w, half] = [1.0, 0.77];
  const wins = xs.map((x): Win => ({ x, w, lo: 21.0, hi: 23.59 }));
  p.wall(C.cream, x0, x1, Y.main1 - 0.1, 24.85, wins, W, 0.3);
  for (const v of wins) {
    stamp(p, 'top-window', v.x, 0, W, (q) => {
      eared(q, C.cream, { x: 0, w, lo: 21, hi: 23.59 }, 0, half, 23.84);
      q.run([[-half - 0.04, 0], [half + 0.04, 0]], [[0.05, 23.84], [0.1, 23.88], [0.12, 23.92], [0.24, 23.94], [0.24, 24.02], [0.3, 24.06], [0.33, 24.12], [0, 24.16]], C.cream);
    });
    sashes(p, v, W - 0.28);
  }
  const ledge: Pt2[] = [[x0, W]];
  const d = 0.62;
  for (const x of figs) {
    // pedestal on the cornice, flat strip with its own small cap behind the figure
    p.box(C.cream, x - 0.27, x + 0.27, Y.main1 - 0.05, 21.06, 0.02, 0.62, true);
    p.box(C.cream, x - 0.24, x + 0.24, 21.06, 21.86, 0.05, 0.59, true);
    p.box(C.cream, x - 0.3, x + 0.3, 21.86, 21.96, -0.01, 0.65, true);
    p.box(C.cream, x - 0.24, x + 0.24, Y.main1, 24.1, W, W + 0.09);
    p.box(C.terra, x - 0.28, x + 0.28, 24.1, 24.37, W, W + 0.13);
    p.box(C.terra, x - 0.32, x + 0.32, 24.3, 24.37, W, W + 0.17);
    ledge.push([x - 0.2, W], [x - 0.2, W + d], [x + 0.2, W + d], [x + 0.2, W]);
    // underside of the beam over the head
    p.quad(C.cream, [x - 0.2, 24.42, W], [x + 0.2, 24.42, W], [x + 0.2, 24.42, W + d], [x - 0.2, 24.42, W + d], 0.8);
    if (urns) stamp(p, 'urn', x, Y.eave + 0.02, 0.14, urn);
  }
  ledge.push([x1, W]);
  const e = Y.eave;
  p.run(ledge, [[0.02, 24.42], [0.02, 24.55], [0.04, 24.56], [0.04, 24.7], [0.06, 24.71], [0.06, 24.84], [0.12, 24.86], [0.12, 24.97], [0.15, 24.98], [0.24, 25.0], [0.24, 25.05], [0.28, 25.08], [0.31, e - 0.04], [0.31, e], [-0.6, e + 0.03]], C.cream);
  teeth(p, C.cream, ledge, 24.87, 24.965, 0.12, 0.17, 0.115);
  for (const x of figs) p.volume([[x - 0.45, W], [x + 0.45, W], [x + 0.45, W + d + 0.25], [x - 0.45, W + d + 0.25]], e, e + 0.025, C.sheet, null);
  for (const [a, b] of rails) stamp(p, `rail${(b - a).toFixed(2)}`, (a + b) / 2, 0, 0.44, (q) => vine(q, 0, b - a, 20.97, 0.84, 0));
}

/** beam over the giant order and the belt under it, along a line in plan */
export function mainCornice(p: Part, path: Pt2[]): void {
  const y = Y.arch;
  const m: Mat = C.cream;
  const prof: Pt2[] = [[0.0, y - 0.02], [0.0, y + 0.13], [0.025, y + 0.14], [0.025, y + 0.28], [0.05, y + 0.29], [0.05, y + 0.37], [0.1, y + 0.42], [0.0, y + 0.44], [0.0, y + 0.8], [0.05, y + 0.82], [0.05, y + 0.93], [0.14, y + 0.95], [0.16, y + 1.0], [0.16, y + 1.22], [0.62, y + 1.23], [0.62, y + 1.36], [0.66, y + 1.38], [0.74, y + 1.46], [0.74, y + 1.5], [-0.5, y + 1.53]];
  p.run(path, prof, prof.slice(1).map((_, i) => (i === 18 ? C.sheet : m)));
  teeth(p, C.cream, path, y + 0.83, y + 0.92, 0.05, 0.11, 0.115);
  along(p, path, 0.52, 'modillion', 0, 0.16, (q) => {
    bracket(q, C.terra, 0, y + 1.0, y + 1.22, 0, 0.42, 0.2);
    q.box(C.cream, -0.13, 0.13, y + 1.19, y + 1.23, 0, 0.45);
  });
}
export function belt(p: Part, path: Pt2[]): void {
  p.run(path, [[0, 10.7], [0.04, 10.72], [0.04, 10.78], [0.08, 10.84], [0.08, 10.9], [0.02, 10.92], [0.02, 11.34], [0.4, 11.36], [0.52, 11.37], [0.52, 11.48], [0.56, 11.5], [0.65, 11.6], [0.65, 11.65], [-0.25, 11.68]], C.cream);
  along(p, path, 0.625, 'corbel', 0, 0.02, (q) => {
    bracket(q, C.terra, 0, 10.96, 11.35, 0, 0.36, 0.23);
    q.box(C.terra, -0.15, 0.15, 11.29, 11.35, 0, 0.4);
    leaf(q, C.terra, [0, 11.08], [0, 10.97], 0.7, 0.1, 0.05, 0, true);
  });
}
/** ledge over the street storey: two faces under a moulding */
export function ledge(p: Part, path: Pt2[]): void {
  p.run(path, [[-0.04, Y.ledge0 - 0.02], [0.04, Y.ledge0], [0.04, 6.4], [0.07, 6.41], [0.07, 6.55], [0.12, 6.6], [0.15, 6.68], [0.15, 6.72], [-0.06, 6.75]], C.pale);
}

export { hash, palmette };
