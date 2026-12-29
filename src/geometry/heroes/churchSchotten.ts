import type { Kit, Opening, V2, V3 } from './churchKit';
import { outline } from './churchKit';
import { cut, hollowOut } from './churchPeter';
import { buildSchottenSide } from './churchSchottenSide';

/**
 * West front and west towers of the Schottenkirche, Freyung; the rest of the church is in schottenkirche.ts.
 * After Commons "Wien - Schottenkirche Front 1/2" and "Schottenkirche belfry - Vienna". x runs along the front from its middle, southward.
 * Saints, Madonna, arms and the angel on the gable: sculpture/works/schotten.ts.
 */
const YELLOW = '#eddaab';
const FIELD = '#c8aa7a';
const TRIM = '#e2ded3';
const SHADE = '#d3cec1';
const SHELL = '#b9b2a3';
const COPPER = 'sheet:#86b79c';
const DARK = '#4f7a68';
const LEAD = '#6e6a62';
const SLATS = '#38332e';
const IRON = '#4d5358';
const GOLD = 'gilt:#e0b040';
const STONE = '#cfc9bb';

const W = 13.92;
const DEPTH = 8.4;
/** middle part, standing forward of the towers */
const [HALF, FORE] = [7.4, 0.35];
const INNER = [3, 6.45];
const SIDE = 10.35;

const bend = (n: number, f: (u: number) => V2): V2[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** plan of the front with breaks of depth d round the pilasters */
const plan = (d: number): V2[] => {
  const right: V2[] = [...INNER.flatMap((x): V2[] => [[x - 0.8, FORE], [x - 0.8, FORE + d], [x + 0.8, FORE + d], [x + 0.8, FORE]]), [HALF, FORE], [HALF, 0], [W - 1.6, 0], [W - 1.6, d], [W + d, d], [W + d, -1.6], [W, -1.6], [W, -DEPTH + 1.6], [W + d, -DEPTH + 1.6], [W + d, -DEPTH]];
  return [...right.map(([x, z]): V2 => [-x, z]).reverse(), ...right];
};

function pilaster(k: Kit, x: number, z: number, y0: number, y1: number, w: number, foot = true) {
  if (foot) k.box(TRIM, x - w / 2 - 0.12, x + w / 2 + 0.12, 0.2, 1.4, z, z + 0.36), k.box(TRIM, x - w / 2 - 0.07, x + w / 2 + 0.07, 1.4, 1.6, z, z + 0.3);
  k.box(TRIM, x - w / 2, x + w / 2, y0, y1, z, z + 0.24);
}
/** plain capital with a neck ring */
function tuscan(k: Kit, x: number, z: number, y: number, w: number) {
  const step = (e: number, a: number, b: number) => k.box(TRIM, x - w / 2 - e, x + w / 2 + e, y + a, y + b, z, z + 0.24 + e);
  step(0.05, 0, 0.07);
  step(0.05, 0.36, 0.44);
  step(0.12, 0.44, 0.52);
  step(0.2, 0.52, 0.72);
}
/** capital of the upper storey: a fluted console under a slab */
function console_(k: Kit, x: number, z: number, y: number, w: number) {
  for (const [e, a, b] of [[0.06, 0.62, 0.7], [0.14, 0.7, 0.78], [0.22, 0.78, 0.95]]) k.box(TRIM, x - w / 2 - e, x + w / 2 + e, y + a, y + b, z, z + 0.24 + e);
  for (const u of [-0.24, 0, 0.24]) k.at(x + u, 0, z + 0.24, -Math.PI / 2, () => k.smooth(() => k.slab(TRIM, [[0, -0.55], [0.05, -0.5], [0.07, -0.1], [0.2, 0.25], [0.22, 0.5], [0.16, 0.64], [0, 0.64]].map(([d, v]): V2 => [d, y + v]), -0.1, 0.1, true), 40));
  k.leaf(TRIM, x, y - 0.95, z + 0.24, 0.42, 0.55, 0.05);
}

function framed(k: Kit, o: Opening, z = 0, b = 0.22) {
  k.surround(TRIM, o, b, z, z + 0.1);
  k.box(TRIM, o.x - o.w / 2 - b, o.x + o.w / 2 + b, o.y - b, o.y, z, z + 0.1);
  for (const s of [-1, 1]) for (const [y0, y1] of [[o.y - b - 0.08, o.y + 0.2], [o.y + o.h - 0.1, o.y + o.h + b + 0.08]]) k.box(TRIM, o.x + s * (o.w / 2 + b * 0.5 + 0.05) - b * 0.5 - 0.05, o.x + s * (o.w / 2 + b * 0.5 + 0.05) + b * 0.5 + 0.05, y0, y1, z, z + 0.12);
}
/** iron lattice in front of a window */
function lattice(k: Kit, o: Opening, z: number) {
  const [x0, x1, y0, y1] = [o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + o.h];
  const n = 5;
  for (const s of [-1, 1]) for (let i = -8; i < n + 8; i++) {
    // x = c + s (y - y0) * 0.6, clipped to the opening
    const c = x0 + (i * o.w) / n;
    const at = (x: number) => y0 + ((x - c) * s) / 0.6;
    const [a, b] = [at(x0), at(x1)].sort((p, q) => p - q);
    const [lo, hi] = [Math.max(y0, a), Math.min(y1, b)];
    if (hi - lo < 0.02) continue;
    const X = (y: number) => c + s * (y - y0) * 0.6;
    k.limb(IRON, [X(lo), lo, z], [X(hi), hi, z], 0.012, 0.012, 4);
  }
}
/** lower window of the front with festoon and gable */
function hooded(k: Kit, o: Opening, z: number, gable: boolean) {
  framed(k, o, z);
  lattice(k, o, z + 0.03);
  if (!gable) return;
  const y = o.y + o.h;
  k.box(TRIM, o.x - 0.92, o.x + 0.92, y + 0.22, y + 0.72, z, z + 0.08);
  k.smooth(() => {
    const at = (u: number): V3 => [o.x + u * 0.6, y + 0.58 - 0.18 * Math.abs(Math.sin(u * Math.PI)), z + 0.11];
    for (let i = 0; i < 16; i++) k.limb(SHADE, at(-1 + i / 8), at(-1 + (i + 1) / 8), 0.035 + 0.03 * Math.abs(Math.sin((i / 8) * Math.PI)), 0.035 + 0.03 * Math.abs(Math.sin(((i + 1) / 8) * Math.PI)), 6);
  }, 60);
  k.pediment(TRIM, TRIM, o.x - 1.08, o.x + 1.08, y + 0.7, 0.62, z + 0.06, z + 0.42, 0.12);
}

const low = (x: number, w = 1.3): Opening[] => [{ x, y: 2.4, w, h: 2.2, bars: [2, 3], bar: IRON }, { x, y: 6.55, w, h: 1.8, bars: [2, 3], bar: IRON }];
/** rough plaster in a smooth border */
function rough(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, holes: Opening[] = []) {
  k.sheet(FIELD, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], holes.map((o) => outline(o)), z + 0.015);
  k.surround('#f3e6c4', { x: (x0 + x1) / 2, y: y0, w: x1 - x0, h: y1 - y0 }, 0.1, z, z + 0.05);
  k.box('#f3e6c4', x0 - 0.1, x1 + 0.1, y0 - 0.1, y0, z, z + 0.05);
}

/** one side of a tower, up to the main cornice; x runs from its middle, `ends` say where a pilaster stands */
function towerSide(k: Kit, len: number, mid: number, ends: number[], clock: boolean) {
  const h = len / 2;
  const wins = low(mid);
  const oval: Opening = { x: mid, y: 12.62, w: 1, h: 0.8, top: 'oval', deep: 0.3 };
  const window_: Opening = { x: mid, y: 17.9, w: 1.25, h: 2.6, bars: [3, 5], bar: '#b9b6ab' };
  const louvre: Opening = { x: mid, y: 22, w: 1.25, h: 1.05, fill: SLATS, bars: [1, 5], bar: '#57504a' };
  const up = clock ? [louvre] : [window_, louvre];
  k.wall(YELLOW, -h, h, 0.2, 26.8, 0, [...wins, oval, ...up]);
  k.box(TRIM, -h, h, 0.2, 1.1, 0, 0.16);
  rough(k, mid - 1.95, mid + 1.95, 1.9, 10.9, 0, wins);
  rough(k, mid - 1.95, mid + 1.95, 17.4, 23.9, 0, up);
  hooded(k, wins[0], 0, false);
  hooded(k, wins[1], 0, true);
  k.surround(TRIM, oval, 0.17, 0, 0.12);
  for (const s of [-1, 1]) k.volute(TRIM, mid + s * 0.86, 13, 0.18, 0, 0.12, s);
  framed(k, louvre);
  if (clock) dial(k, mid, 19.3, 1.2);
  else {
    framed(k, window_);
    for (const [e, a, b] of [[0.72, 21, 21.12], [0.85, 21.12, 21.24]]) k.box(TRIM, mid - e, mid + e, a, b, 0, 0.12 + (e - 0.72));
  }
  for (const x of ends) {
    pilaster(k, x, 0, 1.6, 11.3, 1.4);
    tuscan(k, x, 0, 11.3, 1.4);
    k.box(TRIM, x - 0.7, x + 0.7, 12, 13.8, 0, 0.24);
    k.box(TRIM, x - 0.76, x + 0.76, 14.9, 16.8, 0, 0.3);
    pilaster(k, x, 0, 16.8, 24.8, 1.2, false);
    console_(k, x, 0, 24.2, 1.2);
  }
}

function dial(k: Kit, x: number, y: number, r: number) {
  const disc = (t: string, a: number, b: number, z: number) => k.arc(t, x, y, a * r, b * r, 0, z, 0, 2 * Math.PI, 48);
  disc(TRIM, 1, 1.22, 0.2);
  disc('#f0eee8', 0, 1, 0.1);
  disc(IRON, 0, 0.52, 0.11);
  for (let i = 0; i < 12; i++) { const [s, c] = [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)]; k.limb(IRON, [x + s * r * 0.66, y + c * r * 0.66, 0.11], [x + s * r * 0.92, y + c * r * 0.92, 0.11], i % 3 ? 0.03 : 0.05, i % 3 ? 0.03 : 0.05, 4); }
  for (const [a, l] of [[0.35, 0.84], [2, 0.56]]) k.limb(GOLD, [x, y, 0.15], [x + Math.sin(a) * r * l, y + Math.cos(a) * r * l, 0.15], 0.06, 0.03, 6);
  for (const [u, v] of [[0, 1.42], [0, -1.42], [1.42, 0], [-1.42, 0]]) k.box(TRIM, x + u * r - 0.36, x + u * r + 0.36, y + v * r - 0.24, y + v * r + 0.24, 0, 0.18);
}

/** one side of a belfry */
function belfry(k: Kit, len: number) {
  const h = len / 2;
  const o: Opening = { x: 0, y: 27.6, w: 1.35, h: 2.55, top: 'round', fill: SLATS, bars: [1, 11], bar: '#57504a', deep: 0.35 };
  k.wall(YELLOW, -h, h, 26.7, 31, 0, [o]);
  k.box(TRIM, -h, h, 26.7, 27.3, 0, 0.12);
  k.surround(TRIM, o, 0.2, 0, 0.14, true);
  k.box(TRIM, -1.05, 1.05, 27.4, 27.6, 0, 0.24);
  for (const s of [-1, 1]) {
    // scrolls standing against the frame
    k.volute(TRIM, s * 1.36, 27.98, 0.36, 0, 0.18, s, 2.4);
    k.smooth(() => k.slab(TRIM, [...bend(10, (u): V2 => [s * (0.9 + 0.62 * (1 - u) ** 2.2), 28.2 + 1.5 * u]), [s * 0.86, 29.7], [s * 0.86, 28.1]], 0, 0.16), 40);
    k.box(TRIM, s < 0 ? -h : h - 1.05, s < 0 ? -h + 1.05 : h, 26.7, 30.3, 0, 0.16);
    k.box(TRIM, s * 0.98 - 0.16, s * 0.98 + 0.16, 29.7, 30.4, 0, 0.2);
  }
  // shell under the gable
  k.slab(TRIM, [[-0.82, 30.15], [0.82, 30.15], [0.82, 30.75], [-0.82, 30.75]], 0, 0.1);
  for (const [x, w, t] of [[-0.24, 0.24, 0.4], [0.24, 0.24, 0.4], [0, 0.3, 0.55]]) k.leaf(SHADE, x, 30.1, 0.14, w, t, 0.1);
  k.pediment(TRIM, TRIM, -1.32, 1.32, 30.72, 0.92, 0.1, 0.72, 0.18);
}

function tower(k: Kit, s: number) {
  const x = s * (W - 3.75);
  const sides: Array<[number, number, number, number]> = [[x, 0, 0, 7.5], [x + 3.75, -DEPTH / 2, Math.PI / 2, DEPTH], [x, -DEPTH, Math.PI, 7.5], [x - 3.75, -DEPTH / 2, -Math.PI / 2, DEPTH]];
  sides.forEach(([px, pz, turn, len], i) => {
    const outer = i === (s > 0 ? 1 : 3);
    k.at(px, 0, pz, turn, () => {
      if (i === 0) towerSide(k, len, s * (SIDE - (W - 3.75)), [s * 3.05], false);
      else if (outer) towerSide(k, len, 0, [-1, 1].map((e) => e * (len / 2 - 0.7)), s > 0);
      else k.wall(YELLOW, -len / 2, len / 2, 13, 26.8, 0);
    });
    k.at(px, 0, pz, turn, () => k.at(0, 0, -0.35, 0, () => belfry(k, len - 0.7)));
  });
  k.at(x, 0, -DEPTH / 2, 0, () => {
    const box = (e: number): V2[] => [[-3.4 + e, 3.85 - e], [3.4 - e, 3.85 - e], [3.4 - e, -3.85 + e], [-3.4 + e, -3.85 + e]];
    const [a, b, c] = [3.4, 3.85, 1.05];
    const corners: V2[] = [];
    for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const e = 0.16;
      const p: V2[] = [[u * a, v * (b - c)], [u * (a + e), v * (b - c)], [u * (a + e), v * (b + e)], [u * (a - c), v * (b + e)], [u * (a - c), v * b]];
      corners.push(...(u * v > 0 ? [...p].reverse() : p));
    }
    k.mould(TRIM, corners, [[0, 30.25], [0.06, 30.25], [0.06, 30.42], [0.1, 30.46], [0.1, 30.56], [0.02, 30.6], [0.02, 30.86], [0.12, 30.92], [0.42, 31.02], [0.48, 31.14], [0.54, 31.26], [-0.7, 31.32]], true);
    k.mould(TRIM, box(0.25), [[0, 31.28], [0, 31.85], [0.08, 31.9], [0.08, 32], [-1.5, 32.02]], true);
    k.mould(COPPER, box(0.7), [[0, 32], [0, 32.3], [-0.12, 32.5], [-0.3, 32.62]], true);
    k.mould(DARK, box(0.95), [[0, 32.62], [0.08, 32.68], [0.08, 32.8], [-0.1, 32.86]], true);
    k.smooth(() => k.mould(COPPER, box(1), bend(6, (u): V2 => [-0.02 - 2.36 * u, 32.86 + 0.75 * Math.sin((u * Math.PI) / 2)]), true));
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      k.box(TRIM, u * 3.02 - 0.36, u * 3.02 + 0.36, 31.95, 32.3, v * 3.47 - 0.36, v * 3.47 + 0.36);
      k.box(TRIM, u * 3.02 - 0.42, u * 3.02 + 0.42, 32.28, 32.38, v * 3.47 - 0.42, v * 3.47 + 0.42);
      k.lathe(TRIM, [[0.42, 32.38], [0.1, 34], [0, 34.12]], u * 3.02, v * 3.47, 4, [1, 1], Math.PI / 4);
    }
    k.lathe(DARK, [[0.5, 33.5], [0.42, 33.62], [0.16, 33.8], [0.12, 34.05], [0.2, 34.12], [0.32, 34.3], [0.34, 34.46], [0.26, 34.66], [0.12, 34.8], [0.09, 34.95], [0.16, 35.02], [0.05, 35.1]], 0, 0, 16);
    cross(k, 35.05, 2.1);
  });
}

/** gilt cross with two bars ending in balls */
function cross(k: Kit, y: number, h: number) {
  k.box(GOLD, -0.04, 0.04, y, y + h, -0.04, 0.04);
  k.ball(GOLD, [0, y + h, 0], 0.09, 10);
  for (const [u, w] of [[0.52, 0.56], [0.78, 0.36]]) {
    k.box(GOLD, -w, w, y + h * u - 0.04, y + h * u + 0.04, -0.04, 0.04);
    for (const s of [-1, 1]) k.ball(GOLD, [s * w, y + h * u, 0], 0.085, 10);
  }
}

function middle(k: Kit) {
  const door: Opening = { x: 0, y: 0.6, w: 2.7, h: 4.75, fill: '#232826', deep: 0.6 };
  const light: Opening = { x: 0, y: 15.6, w: 2.8, h: 5.85, top: 'round', fill: 'glass:#54667e', bars: [5, 11], bar: '#7d8794', deep: 0.45 };
  const shrine = (s: number): Opening => ({ x: s * 4.7, y: 19.4, w: 1.35, h: 3.1, top: 'round' });
  const virgin: Opening = { x: 0, y: 7.2, w: 1.15, h: 2.7, top: 'round' };
  k.at(0, 0, FORE, 0, () => {
    const wins = [-1, 1].map((s) => low(s * 4.72, 1.35));
    k.wall(YELLOW, -HALF, HALF, 0.2, 26.8, 0, [door, light, cut(virgin), ...wins.flat(), ...[-1, 1].map((s) => cut(shrine(s)))]);
    wins.forEach(([a, b]) => { hooded(k, a, 0, false); hooded(k, b, 0, true); });
    for (const s of [-1, 1]) {
      k.box(TRIM, s < 0 ? -HALF : 1.9, s < 0 ? -1.9 : HALF, 0.2, 1.1, 0, 0.18);
      k.quad(YELLOW, ...((s > 0 ? [[HALF, 0.2, 0], [HALF, 0.2, -FORE], [HALF, 26.8, -FORE], [HALF, 26.8, 0]] : [[-HALF, 0.2, -FORE], [-HALF, 0.2, 0], [-HALF, 26.8, 0], [-HALF, 26.8, -FORE]]) as [V3, V3, V3, V3]));
      for (const x of INNER) {
        pilaster(k, s * x, 0, 1.6, 11.3, 1.45);
        tuscan(k, s * x, 0, 11.3, 1.45);
        k.box(TRIM, s * x - 0.72, s * x + 0.72, 12, 13.8, 0, 0.24);
        k.box(TRIM, s * x - 0.76, s * x + 0.76, 14.9, 16.8, 0, 0.3);
        pilaster(k, s * x, 0, 16.8, 24.8, 1.16, false);
        console_(k, s * x, 0, 24.2, 1.16);
      }
      // saint's niche in a flat frame, sunk panels above and below
      const o = shrine(s);
      hollowOut(k, SHELL, o, 0, 0.65);
      k.surround(TRIM, o, 0.16, 0, 0.08, true);
      k.sheet(TRIM, [[o.x - 1.02, 19.05], [o.x + 1.02, 19.05], [o.x + 1.02, 22.95], [o.x - 1.02, 22.95]], [outline(o)], 0.05);
      k.surround(TRIM, { x: o.x, y: 19.05, w: 2.04, h: 3.9 }, 0.02, 0, 0.05);
      k.box(TRIM, o.x - 1.1, o.x + 1.1, 19.2, 19.4, 0, 0.22);
      for (const [e, a, b] of [[1.12, 22.95, 23.05], [1.2, 23.05, 23.2]]) k.box(TRIM, o.x - e, o.x + e, a, b, 0, 0.2 + (e - 1.12));
      for (const y of [17.55, 23.6]) {
        k.box(SHADE, o.x - 0.7, o.x + 0.7, y, y + 0.95, 0, 0.012);
        k.box('#dfc890', o.x - 0.64, o.x + 0.64, y + 0.04, y + 0.86, 0, 0.02);
      }
    }
    portal(k, virgin);
    greatWindow(k, light);
    // blank rear of the gable wall, above the roof of the nave
    k.quad(YELLOW, [HALF, 15.4, -1.1], [-HALF, 15.4, -1.1], [-HALF, 26.8, -1.1], [HALF, 26.8, -1.1]);
    rough(k, -1.45, 1.45, 24.0, 24.9, 0);
  });
}

function portal(k: Kit, virgin: Opening) {
  for (let i = 0; i < 2; i++) k.box(STONE, -2.4 - i * 0.3, 2.4 + i * 0.3, 0.2, 0.6 - i * 0.2, 0, 0.9 + i * 0.4);
  k.box('#33403c', -1.35, 1.35, 3, 5.35, -0.6, -0.5);
  for (const x of [-0.9, 0, 0.9]) k.box('#26302d', x - 0.05, x + 0.05, 3, 5.35, -0.5, -0.46);
  k.surround(TRIM, { x: 0, y: 0.6, w: 2.7, h: 4.75 }, 0.14, 0, 0.12, true);
  for (const s of [-1, 1]) {
    k.box(TRIM, s * 1.85 - 0.44, s * 1.85 + 0.44, 0.2, 5.5, 0, 0.14);
    k.box(TRIM, s * 1.85 - 0.42, s * 1.85 + 0.42, 0.2, 1.3, 0, 0.84);
    k.column(TRIM, s * 1.85, 0.44, 1.3, 5.5, 0.27, 'corinth', 20, SHADE);
    // halves of a segmental gable, scrolls beside the niche
    const a = bend(12, (u): V2 => { const t = 0.2 + u * 1.15; return [s * (2.55 - 1.55 * (1 - Math.cos(t))), 6.4 + 1.1 * Math.sin(t)]; });
    for (const [r0, r1, z] of [[0, 0.1, 0.78], [0.1, 0.22, 0.94]]) k.smooth(() => k.slab(TRIM, [...a.map(([x, y]): V2 => [x, y + r0]), ...[...a].reverse().map(([x, y]): V2 => [x, y + r1])], 0, z, true), 30);
    k.slab(TRIM, [...a, [a[12][0], 6.55]], 0, 0.4);
    k.box(TRIM, s * 0.86 - 0.18, s * 0.86 + 0.18, 6.6, 10.3, 0, 0.2);
    k.volute(SHADE, s * 1.42, 8.3, 0.36, 0, 0.24, s, 2.4);
    k.smooth(() => k.slab(SHADE, [...bend(12, (u): V2 => [s * (1.12 + 0.6 * (1 - u) ** 2.4), 8.5 + 1.75 * u]), [s * 1.02, 10.25], [s * 1.02, 8.4]], 0, 0.2), 40);
    k.leaf(SHADE, s * 1.12, 9.7, 0.18, 0.3, 0.5, 0.1);
  }
  const p: V2[] = [[-2.32, 0], [-2.32, 0.76], [-1.38, 0.76], [-1.38, 0.45], [1.38, 0.45], [1.38, 0.76], [2.32, 0.76], [2.32, 0]];
  k.mould(TRIM, p, [[-0.76, 5.48], [0, 5.48], [0, 5.62], [0.05, 5.64], [0.05, 5.76], [0, 5.78], [0, 6.12], [0.07, 6.16], [0.2, 6.26], [0.26, 6.38], [0.26, 6.46], [-0.76, 6.5]]);
  // small consoles and garland in the frieze
  for (const x of [-1.85, -1.15, 1.15, 1.85]) k.box(SHADE, x - 0.14, x + 0.14, 5.82, 6.1, 0.3, Math.abs(x) > 1.4 ? 0.84 : 0.53);
  k.smooth(() => { for (let i = 0; i < 10; i++) { const at = (j: number): V3 => [-0.8 + j * 0.16, 6 - 0.14 * Math.sin((j / 10) * Math.PI), 0.5]; k.limb(SHADE, at(i), at(i + 1), 0.05, 0.05, 6); } }, 60);
  hollowOut(k, SHELL, virgin, 0, 0.55);
  k.surround(TRIM, virgin, 0.12, 0, 0.12, true);
  k.box(TRIM, -1, 1, 10.1, 10.35, 0, 0.22);
  k.pediment(TRIM, TRIM, -1.42, 1.42, 10.33, 1.05, 0.12, 0.62, 0.16);
  k.leaf(SHADE, 0, 9.85, 0.12, 0.5, 0.5, 0.12);
}

/** great window between garlanded strips under a gable */
function greatWindow(k: Kit, o: Opening) {
  k.surround(TRIM, o, 0.28, 0, 0.14, true);
  for (const s of [-1, 1]) {
    const x = s * 1.98;
    k.box(TRIM, x - 0.3, x + 0.3, 14.95, 16.8, 0, 0.3);
    k.box(TRIM, x - 0.26, x + 0.26, 16.8, 21.3, 0, 0.22);
    k.at(x, 0, 0.2, -Math.PI / 2, () => k.smooth(() => k.slab(TRIM, [[0, 20.95], [0.08, 21], [0.14, 21.4], [0.32, 21.8], [0.34, 22.05], [0, 22.05]], -0.24, 0.24, true), 40));
    k.leaf(SHADE, x, 21.05, 0.34, 0.36, 0.7, 0.12);
    // drops of leaves and fruit
    for (let i = 0; i < 7; i++) {
      const y = 20.75 - i * 0.56;
      for (const u of [-1, 1]) k.at(x + u * 0.07, y, 0.2, 0, () => k.at(0, 0, 0, u * 0.5, () => k.leaf(SHADE, 0, -0.42, 0, 0.2, 0.46, 0.08)));
      for (const u of [-1, 0, 1]) k.ball(SHADE, [x + u * 0.08, y - 0.06 - (u ? 0 : 0.08), 0.3], 0.062, 8);
    }
  }
  k.slab(TRIM, [[-0.16, 21.4], [0.16, 21.4], [0.24, 22.05], [-0.24, 22.05]], 0, 0.34);
  k.mould(TRIM, [[-2.32, 0], [-2.32, 0.5], [-1.64, 0.5], [-1.64, 0.3], [1.64, 0.3], [1.64, 0.5], [2.32, 0.5], [2.32, 0]], [[-0.5, 22.05], [0, 22.05], [0, 22.2], [0.05, 22.22], [0.05, 22.38], [-0.5, 22.4]]);
  k.pediment(TRIM, YELLOW, -2.55, 2.55, 22.4, 1.35, 0.16, 0.86, 0.2);
}

/** gable of the middle part */
function gable(k: Kit) {
  const [y, rise] = [26.72, 4.55];
  k.pediment(TRIM, YELLOW, -8.35, 8.35, y - 0.1, rise + 0.75, FORE, FORE + 1, 0.42);
  k.slab(YELLOW, [[-8.2, y], [8.2, y], [0, y + rise + 0.1]], FORE - 0.95, FORE - 0.05, true);
  for (const s of [-1, 1]) {
    k.box(TRIM, s * 3 - 0.5, s * 3 + 0.5, y + 0.3, y + rise * 0.68, FORE, FORE + 0.16);
    k.slab(LEAD, [[0, y + rise + 1.02], [s * 8.45, y + 0.74], [s * 8.45, y + 0.8], [0, y + rise + 1.1]], FORE - 1, FORE + 1.05, true);
    k.lathe(STONE, [[0.32, 27.3], [0.32, 27.9], [0.38, 27.95], [0.38, 28.05], [0.14, 28.2], [0.3, 28.55], [0.3, 28.75], [0.12, 28.95], [0.16, 29.1], [0, 29.35]], s * 6.2, -1.2, 14);
  }
  k.box(TRIM, -0.5, 0.5, y + rise + 0.6, 32.1, FORE - 0.62, FORE + 0.5);
}

export function buildSchottenFront(k: Kit) {
  buildSchottenSide(k);
  middle(k);
  gable(k);
  for (const s of [-1, 1]) tower(k, s);
  const p = plan(0.28);
  k.mould(TRIM, p, [[0, 12.1], [0.06, 12.1], [0.06, 12.28], [0.12, 12.32], [0.14, 12.42], [0, 12.46]]);
  k.mould(TRIM, p, [[0, 13.62], [0.06, 13.65], [0.08, 13.82], [0.2, 13.92], [0.24, 14.1], [0.6, 14.3], [0.62, 14.5], [0.72, 14.58], [0.76, 14.78], [-0.3, 14.95]]);
  k.mould(LEAD, p, [[0.78, 14.74], [0.78, 14.8], [-0.3, 15]]);
  const n = p.length / 2;
  for (const q of [[...p.slice(0, n), [-2.3, FORE]], [[2.3, FORE], ...p.slice(n)]] as V2[][]) k.mould(TRIM, q, [[0, 16.35], [0.05, 16.36], [0.05, 16.5], [0.14, 16.6], [0.16, 16.74], [0, 16.82]]);
  k.mould(TRIM, p, [[0, 25.1], [0.05, 25.1], [0.05, 25.3], [0.1, 25.34], [0.1, 25.52], [0.02, 25.56], [0.02, 25.86], [0.14, 25.96], [0.2, 26.1], [0.55, 26.24], [0.57, 26.44], [0.66, 26.52], [0.7, 26.7], [-0.6, 26.8]]);
}
