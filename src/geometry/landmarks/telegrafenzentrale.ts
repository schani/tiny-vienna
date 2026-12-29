import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { court, roof, roofAt, scroll, shrub } from '../heroes/palaceKit';
import { archivolt, corbels, fluted, frame, hooded, joints, keystone, lesene, lights, spot, tendril } from './arkaden/kit';
import { fitted } from './museums/parts';
import { blocks, clearStamps, hash, stamp, voussoirs } from './palais-ephrussi/kit';
import { FACES } from './telegrafenzentrale/roof';

/**
 * Former k. k. Telegraphen-Centrale, Börseplatz 1, early 1870s.
 * Plan, projections, eaves and ridges: Vienna's building model; flat lights, glass strips, terraces and the beds of the court:
 * orthophoto of 2025 (data.wien.gv.at). Front to the square: "K.k. Telegrafen Centrale" on Wikimedia Commons, whose axes and
 * heights were measured against the plan. The other three fronts carry the same storeys on the projections of the plan.
 */
const RING: Pt2[] = [[-272.46, -907.14], [-278.5, -902.59], [-278.31, -902.26], [-300.14, -885.96], [-300.34, -886.18], [-306.36, -881.72], [-301.64, -874.91], [-301.37, -875.09], [-281.12, -845.66], [-281.38, -845.5], [-276.71, -838.66], [-270.55, -842.95], [-270.71, -843.19], [-248.32, -858.54], [-248.1, -858.28], [-241.84, -862.58], [-250.09, -874.56], [-248.79, -875.44], [-262.94, -896.03], [-264.2, -895.18]];
const COURT: Pt2[] = [[-276.69, -884.48], [-273.21, -879.51], [-274.28, -878.75], [-265.04, -865.89], [-271.91, -861.06], [-274.45, -861.51], [-284.61, -876.05], [-284.22, -878.8]];
const STONE = '#cfc8ba';
const PALE = '#d8d2c5';
const LOW = '#c3bbac';
const GROOVE = '#a39b8c';
const WORN = '#a59c8d';
const SASH = '#e3dfd4';
const OAK = '#6e4c33';
const GLASS = '#3b4c56';
const SHEET = 'seam#6a6864';
const PITCH = 3.73;

interface Bay { x: number; wide?: boolean; door?: boolean; free?: boolean }
interface Kind { bays: Bay[]; giants?: number[]; upper?: number[]; order: boolean }

/** wooden door under a fanlight: two wings with a glazed and a solid field each */
function door(p: Part, x: number, w: number, lo: number, hi: number, z: number): void {
  p.box(OAK, x - w / 2, x + w / 2, hi - 0.16, hi, z, z + 0.14);
  p.detail(0.09, () => { for (const y of [hi - 0.02, hi - 0.17]) p.box(OAK, x - w / 2, x + w / 2, y, y + 0.05, z, z + 0.18); });
  for (const s of [-1, 1]) {
    const [a, b] = [x + (s < 0 ? -w / 2 : 0.012), x + (s < 0 ? -0.012 : w / 2)];
    p.box(OAK, a, b, lo, hi - 0.16, z - 0.05, z);
    const c = (a + b) / 2;
    const g = (b - a) / 2 - 0.13;
    p.pane({ x: c, w: g * 2, lo: lo + 1.0, hi: hi - 0.32 }, z + 0.005, OAK, 1, 1, 0.04, '#2a2f31');
    p.detail(0.05, () => {
      for (const [y0, y1] of [[lo + 0.18, lo + 0.84], [lo + 0.96, hi - 0.28]]) {
        for (const q of [y0, y1 - 0.045]) p.box(OAK, c - g - 0.03, c + g + 0.03, q, q + 0.045, z, z + 0.045);
        for (const q of [c - g - 0.03, c + g - 0.015]) p.box(OAK, q, q + 0.045, y0, y1, z, z + 0.045);
      }
      p.box(OAK, c - g + 0.06, c + g - 0.06, lo + 0.27, lo + 0.75, z, z + 0.03);
    });
  }
  p.box(OAK, x - 0.045, x + 0.045, lo, hi - 0.16, z, z + 0.05);
  p.detail(0.03, () => { p.box('metal#b9b4a4', x + 0.09, x + 0.13, lo + 0.95, lo + 1.2, z, z + 0.02); p.limb('metal#c8c2b0', [x + 0.11, lo + 1.1, z + 0.05], [x + 0.24, lo + 1.1, z + 0.05], 0.011, 0.011, 5); });
}

/** all storeys of one stretch of a front, l long, between the cornices that run round the house */
function front(p: Part, l: number, { bays, giants = [], upper = [], order }: Kind): void {
  const r = 0.925;
  const [spring, ring] = [3.37, 1.27];
  // ground floor: blocks round arches with moulded frames
  const arches: Win[] = bays.map(({ x, door: d }) => ({ x, w: r * 2, lo: d ? 0.42 : 1.42, hi: spring + r, arch: true }));
  p.wall(LOW, 0, l, 0.2, 5.55, arches, 0, 0.42);
  p.box(LOW, 0, l, -0.6, 0.96, -0.1, 0.02);
  let at = 0;
  for (const b of [...bays.filter((q) => q.door), null]) { const e = b ? b.x - ring : l; if (e - at > 0.1) p.run([[at, 0], [e, 0]], [[0.13, -0.6], [0.13, 0.86], [0.07, 0.96], [0, 0.98]], LOW); at = b ? b.x + ring : l; }
  blocks(p, LOW, 0, l, 0.99, spring + 0.09, 0.41, 0, 0.065, { wins: arches.map((o) => ({ x: o.x, w: ring * 2, lo: 0, hi: spring + 0.1 })), len: 1.25 });
  blocks(p, LOW, 0, l, spring + 0.09, 5.5, 0.41, 0, 0.065, { arches: bays.map(({ x }) => ({ x, y: spring, r: 1.92 })), len: 1.25 });
  bays.forEach((b, i) => {
    const { x } = b;
    const near = Math.min(...bays.filter((_, k) => k !== i).map((o) => Math.abs(o.x - x)), 9) / 2;
    voussoirs(p, LOW, x, spring, ring, 1.92, 7, 0, 0.075, Math.min(near, x, l - x), 0.13);
    archivolt(p, STONE, x, spring, [[r, r + 0.12, 0.06], [r + 0.12, r + 0.26, 0.1], [r + 0.26, ring, 0.14]]);
    const lo = arches[i].lo;
    for (const s of [-1, 1]) for (const [a, c, d] of [[r, r + 0.12, 0.06], [r + 0.12, r + 0.26, 0.1], [r + 0.26, ring, 0.14]]) p.box(STONE, Math.min(x + s * a, x + s * c), Math.max(x + s * a, x + s * c), lo - (b.door ? 0 : 0.2), spring, 0, d);
    stamp(p, `key${STONE}`, x, 0, 0, (q) => keystone(q, STONE, 0, 4.42, 5.5, 0.36, 0.5, 0.07, 0.14));
    if (b.door) {
      p.pane({ x, w: r * 2, lo: spring - 0.1, hi: spring + r, arch: true }, -0.42, OAK, 1, 0, 0.07, '#23282a');
      door(p, x, r * 2, lo, spring - 0.05, -0.38);
    } else {
      p.pane(arches[i], -0.36, OAK, 2, 0, 0.075, GLASS);
      p.box(OAK, x - r, x + r, spring - 0.09, spring + 0.05, -0.36, -0.2);
      p.run([[x - ring - 0.08, 0], [x + ring + 0.08, 0]], [[0, lo - 0.22], [0.14, lo - 0.2], [0.14, lo - 0.1], [0.2, lo - 0.06], [0.2, lo + 0.01], [0, lo + 0.03]], STONE);
    }
    // small tablets high up between neighbouring arches
    const n = bays[i + 1];
    if (n) { const c = (x + n.x) / 2; p.box(STONE, c - 0.4, c + 0.4, 4.86, 5.5, 0.05, 0.13); p.box(WORN, c - 0.17, c + 0.17, 5.08, 5.36, 0.13, 0.15); p.detail(0.05, () => { for (const s of [-1, 1]) p.box(STONE, c + s * 0.36 - 0.04, c + s * 0.36 + 0.04, 4.88, 5.48, 0.13, 0.165); for (const y of [4.88, 5.41]) p.box(STONE, c - 0.4, c + 0.4, y, y + 0.07, 0.13, 0.165); }); }
  });
  // frieze of small corbels and flowers
  p.wall(PALE, 0, l, 5.5, 6.25, [], 0, 0);
  corbels(p, PALE, 0, l, 5.58, 6.2, 0.2, 0.76, 0.2);
  // first floor
  const ww = (b: Bay, s: number, w: number) => (b.wide ? w : s);
  const first: Win[] = bays.map((b) => ({ x: b.x, w: ww(b, 1.2, 1.95), lo: 7.02, hi: 8.95 }));
  p.wall(STONE, 0, l, 6.2, 10.05, first, 0, 0.3);
  p.courses(STONE, 0, l, 6.86, 10.0, 0, 0.08, 0.45, first.map((o) => ({ x: o.x, w: o.w + 0.78, lo: 6.8, hi: 9.42 })), 0, 0.06);
  first.forEach((o, i) => {
    lights(p, o, -0.3, SASH, GLASS, bays[i].wide ? 2 : 1, 0.24, STONE);
    frame(p, PALE, o, 0.36, 0.13, 0, false);
    for (const s of [-1, 1]) p.box(PALE, o.x + s * (o.w / 2 + 0.41) - 0.07, o.x + s * (o.w / 2 + 0.41) + 0.07, 8.9, 9.31, 0, 0.13);
    keystone(p, PALE, o.x, 8.98, 9.4, 0.2, 0.28, 0.1, 0.1);
  });
  // zone of the pedestals, with a carved field under every window that has no balcony
  p.wall(STONE, 0, l, 10.05, 11.6, bays.filter((b) => b.free).map((b) => ({ x: b.x, w: 1.23, lo: 10.72, hi: 12 })), 0, 0.3);
  bays.filter((b) => !b.free).forEach((b) => {
    const h = b.wide ? 1.35 : 0.98;
    for (const [a, c, y, t] of [[-h, h, 10.48, 10.55], [-h, h, 11.32, 11.39]]) p.box(PALE, b.x + a, b.x + c, y, t, 0, 0.06);
    for (const s of [-1, 1]) p.box(PALE, b.x + s * h - 0.035, b.x + s * h + 0.035, 10.48, 11.39, 0, 0.06);
    tendril(p, PALE, b.x - h * 0.86, b.x + h * 0.86, 10.93, 0.56, 0.01);
  });
  // two storeys under one order
  const main: Win[] = bays.map((b) => ({ x: b.x, w: ww(b, 1.23, 1.8), lo: b.free ? 10.72 : 11.72, hi: 14.03 }));
  const mezz: Win[] = bays.map((b) => ({ x: b.x, w: ww(b, 1.1, 1.75), lo: 16.72, hi: 18.42 }));
  p.wall(STONE, 0, l, 11.6, 15.6, main, 0, 0.3);
  p.wall(STONE, 0, l, 15.6, 19.45, mezz, 0, 0.3);
  mezz.forEach((o, i) => {
    for (const w of [main[i], o]) lights(p, w, -0.3, SASH, GLASS, bays[i].wide ? 2 : 1, 0.24, STONE);
    frame(p, PALE, main[i], 0.3, 0.13, 0, false);
    hooded(p, PALE, o.x, 14.36, main[i].w / 2 + 0.82, main[i].w / 2 + 0.28, { frieze: 0.62, drop: 1.12, gable: order ? 0.66 : 0, out: 0.42 });
    hooded(p, PALE, o.x, 16.2, o.w / 2 + 0.52, o.w / 2 + 0.2, { frieze: 0.12, drop: 0.42, out: 0.26 });
    frame(p, PALE, o, 0.24, 0.11, 0, false);
  });
  const skip = [...main.map((o) => ({ ...o, w: o.w + 0.62, hi: 14.4 })), ...main.map((o) => ({ ...o, w: o.w + 1.7, lo: 14.4, hi: 16.5 })), ...mezz.map((o) => ({ ...o, w: o.w + 0.5, hi: 18.7 })), ...giants.map((x) => ({ x, w: 1.1, lo: 11, hi: 20 }))];
  joints(p, GROOVE, 0, l, 11.7, 19.3, 0.475, skip, 0);
  for (const x of giants) { p.box(PALE, x - 0.55, x + 0.55, 10.4, 11.5, 0, 0.2); fluted(p, PALE, x, 0.92, 11.62, 19.42, 0.17, 1.06); }
  // top storey: arches over small balustrades between flat pilasters
  const top: Win[] = bays.map((b) => ({ x: b.x, w: ww(b, 1.6, 2.3), lo: 21.12, hi: b.wide ? 24.82 : 24.5, arch: true }));
  p.wall(STONE, 0, l, 19.4, 26.6, top, 0, 0.3);
  top.forEach((o, i) => {
    const q = o.w / 2;
    const y = o.hi - q;
    p.pane(o, -0.3, SASH, bays[i].wide ? 4 : 3, 0, 0.065, GLASS);
    p.box(SASH, o.x - q, o.x + q, y - 0.07, y + 0.05, -0.3, -0.18);
    p.box(SASH, o.x - q, o.x + q, y - 1.12, y - 1.03, -0.3, -0.22);
    archivolt(p, PALE, o.x, y, [[q, q + 0.12, 0.05], [q + 0.12, q + 0.27, 0.085], [q + 0.27, q + 0.34, 0.12]]);
    for (const s of [-1, 1]) {
      const [a, c] = [o.x + s * q, o.x + s * (q + 0.34)];
      p.box(PALE, Math.min(a, c), Math.max(a, c), 21.05, y - 0.2, 0, 0.06);
      p.run([[Math.min(a, c) - (s < 0 ? 0.04 : 0), 0], [Math.max(a, c) + (s > 0 ? 0.04 : 0), 0]], [[0, y - 0.22], [0.08, y - 0.2], [0.08, y - 0.12], [0.15, y - 0.05], [0.15, y], [0, y + 0.01]], PALE);
      p.box(PALE, o.x + s * (q + 0.2) - 0.3, o.x + s * (q + 0.2) + 0.3, 20.16, 21.02, 0, 0.13);
      p.box(PALE, o.x + s * (q + 0.2) - 0.34, o.x + s * (q + 0.2) + 0.34, 21.02, 21.12, 0, 0.18);
    }
    keystone(p, PALE, o.x, o.hi - 0.04, o.hi + 0.5, 0.2, 0.3, 0.1, 0.12);
    p.flat(GROOVE, o.x - q, o.x + q, 20.2, 21.0, 0.012, 0.75);
    p.balustrade(PALE, o.x - q + 0.08, o.x + q - 0.08, 20.22, 0.86, 0.07, 0.24, 0.12);
  });
  joints(p, GROOVE, 0, l, 20.2, 25.2, 0.5, [...top.map((o) => ({ ...o, w: o.w + 0.9, lo: 20, hi: o.hi + 0.5 })), ...upper.map((x) => ({ x, w: 0.72, lo: 20, hi: 26 }))], 0);
  for (const x of upper) lesene(p, PALE, x, 0.72, 20.08, 25.62, 0.11);
  corbels(p, PALE, 0, l, 25.74, 26.42, 0.46, 1.07, 0.3);
}

/** long balcony of the middle on six scroll brackets */
function balcony(p: Part, c: number): void {
  const [h, d, y] = [7.47, 1.36, 10.7];
  p.run([[c - h, 0], [c + h, 0]].map(([x]): Pt2 => [x, 0]), [[0, y - 0.42], [d - 0.22, y - 0.4], [d - 0.22, y - 0.28], [d - 0.1, y - 0.22], [d - 0.1, y - 0.1], [d, y - 0.06], [d, y], [0, y + 0.01]], WORN);
  for (const u of [-7.2, -6.0, -2.0, 2.0, 6.0, 7.2]) {
    stamp(p, 'balcony', c + u, 0, 0, (q) => { scroll(q, WORN, 0, 8.95, 10.3, 0, 1.12, 0.42); scroll(q, WORN, 0, 7.92, 9.0, 0, 0.52, 0.34); q.box(WORN, -0.26, 0.26, 10.2, 10.32, 0, 1.16); });
  }
  const line = [-7.3, -6.05, -2.0, 2.0, 6.05, 7.3];
  const post = (q: Part, x: number, z: number) => { q.box(WORN, x - 0.19, x + 0.19, y, y + 1.06, z - 0.17, z + 0.17, true); q.box(WORN, x - 0.23, x + 0.23, y + 1.0, y + 1.12, z - 0.21, z + 0.21, true); };
  line.forEach((u, i) => { post(p, c + u, d - 0.22); if (i) p.balustrade(WORN, c + line[i - 1] + 0.19, c + u - 0.19, y, 1.08, d - 0.22, 0.3, 0.24); });
  for (const s of [-1, 1]) p.on([c + s * 7.3, 0.0], [c + s * 7.3, d - 0.4], (q, l) => q.balustrade(WORN, 0, l, y, 1.08, 0, 0.3, 0.24));
}

/** attic of the middle: tablet with the name, balustrades to both sides */
function attic(p: Part, l: number): void {
  const [c, y] = [l / 2, 27.5];
  const h = 6.9;
  p.box(STONE, c - h, c + h, y - 0.2, 29.6, -0.75, 0.1, true);
  p.run([[c - h, 0.1], [c + h, 0.1]], [[0, 29.5], [0.08, 29.55], [0.08, 29.65], [0.2, 29.75], [0.2, 29.86], [0, 29.9]], PALE);
  p.box(PALE, c - h, c + h, 29.6, 29.9, -0.8, 0.1, true);
  for (const s of [-1, 1]) { p.box(PALE, c + s * (h - 0.45) - 0.5, c + s * (h - 0.45) + 0.5, y - 0.1, 29.95, -0.78, 0.2, true); p.box(PALE, c + s * (h - 0.45) - 0.58, c + s * (h - 0.45) + 0.58, 29.95, 30.1, -0.86, 0.3, true); }
  for (const [a, b] of [[27.78, 27.86], [29.32, 29.4]]) p.box(PALE, c - h + 1.05, c + h - 1.05, a, b, 0.1, 0.15);
  fitted(p, '#2e2d2f', 'K.K. TELEGRAFEN', c - 2.05, 28.18, 0.78, 0.102, 0.05, 6.2);
  for (const k of [0, 1]) p.box('#2e2d2f', c + 1.35, c + 1.68, 28.42 + k * 0.2, 28.5 + k * 0.2, 0.1, 0.152);
  fitted(p, '#2e2d2f', 'CENTRALE.', c + 3.75, 28.18, 0.78, 0.102, 0.05, 3.7);
  // plinth of the group of figures
  p.box(STONE, c - 4.2, c + 4.2, 29.9, 30.15, -0.95, -0.2, true);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [0.35, c - h] : [c + h, l - 0.35];
    p.box(STONE, a, b, y - 0.2, y + 0.42, -0.62, -0.2, true);
    p.balustrade(WORN, a, b, y + 0.42, 1.08, -0.41, 0.3, 0.26);
    for (const x of [a + 0.25, (a + b) / 2, b - 0.25]) { p.box(WORN, x - 0.27, x + 0.27, y + 0.4, y + 1.5, -0.63, -0.19, true); p.box(WORN, x - 0.32, x + 0.32, y + 1.46, y + 1.58, -0.68, -0.14, true); }
  }
}

const evenly = (l: number, n: number, a = 0): Bay[] => Array.from({ length: n }, (_, i) => ({ x: a + ((l - 2 * a) * (i + 0.5)) / n }));
/** projection at a corner: one broad axis between pilasters */
const corner = (l: number): Kind => ({ bays: [{ x: l / 2, wide: true }], giants: [0.62, 1.62, l - 1.62, l - 0.62].filter((x) => l > 7 || (x < 1 || x > l - 1)), upper: [0.62, 1.62, l - 1.62, l - 0.62], order: true });

function walls(p: Part): void {
  const put = (i: number, k: (l: number) => Kind, extra?: (q: Part, l: number) => void) => p.on(RING[i], RING[(i + 1) % RING.length], (q, l) => { front(q, l, k(l)); extra?.(q, l); });
  const plain = (n: number, a = 0.25) => (l: number): Kind => ({ bays: evenly(l, n, a), order: false });
  // the three streets: broad axis at either end, plain ones between
  for (const i of [0, 4, 5, 9, 10, 14]) put(i, corner);
  put(2, plain(7)); put(7, plain(9)); put(12, plain(7));
  // square: wings with a broad corner axis and two plain ones, the middle with its order
  put(15, (l) => ({ bays: [{ x: 3.75, wide: true }, { x: 8.95 }, { x: 12.55 }], giants: [0.62, 6.85], upper: [0.62, 6.85, l - 0.45], order: true }));
  put(19, (l) => ({ bays: [{ x: 2.0 }, { x: 5.6 }, { x: l - 3.75, wide: true }], giants: [l - 6.85, l - 0.62], upper: [0.45, l - 6.85, l - 0.62], order: true }));
  put(17, (l) => {
    const c = l / 2;
    const g = [1.87, 5.43, 6.71, 11.95];
    const both = [...g.map((u) => c - u), ...g.map((u) => c + u)];
    return { bays: [{ x: c - 8.97, wide: true }, ...[-1, 0, 1].map((k) => ({ x: c + k * PITCH, door: true, free: true })), { x: c + 8.97, wide: true }], giants: both, upper: both, order: true };
  }, (q, l) => {
    balcony(q, l / 2);
    attic(q, l);
    // two steps along the three doors
    q.box('#a9a398', l / 2 - 5.6, l / 2 + 5.6, -0.3, 0.42, -0.4, 0.75, true);
    q.box('#a9a398', l / 2 - 5.95, l / 2 + 5.95, -0.3, 0.31, -0.4, 1.1, true);
  });
  // short returns of the projections
  for (const i of [1, 3, 6, 8, 11, 13, 16, 18]) p.on(RING[i], RING[(i + 1) % RING.length], (q, l) => { q.wall(LOW, 0, l, -0.6, 5.55, [], 0, 0); q.wall(STONE, 0, l, 5.55, 26.5, [], 0, 0); });
}

/** cornices that run round the whole house */
function belts(p: Part): void {
  p.run(RING, [[0, 6.16], [0.1, 6.18], [0.1, 6.26], [0.3, 6.36], [0.34, 6.5], [0.42, 6.56], [0.42, 6.62], [0.05, 6.72], [0.05, 6.86], [0, 6.88]], PALE, true);
  p.run(RING, [[0, 9.98], [0.08, 10.0], [0.08, 10.1], [0.2, 10.18], [0.26, 10.28], [0.26, 10.34], [0, 10.4]], PALE, true);
  p.run(RING, [[0, 11.46], [0.07, 11.48], [0.12, 11.55], [0.12, 11.6], [0, 11.64]], PALE, true);
  p.run(RING, [[0, 19.38], [0.2, 19.4], [0.2, 19.56], [0.24, 19.58], [0.24, 19.72], [0.34, 19.84], [0.4, 19.94], [0.4, 20.0], [0.08, 20.08], [0, 20.1]], PALE, true);
  p.run(RING, [[0, 25.6], [0.05, 25.62], [0.05, 25.74], [0.09, 25.76], [0, 25.8]], PALE, true);
  p.run(RING, [[0, 26.4], [0.5, 26.42], [0.5, 26.5], [0.6, 26.54], [0.6, 26.78], [0.66, 26.84], [0.75, 27.0], [0.78, 27.12], [0.78, 27.18]], PALE, true);
  p.run(RING, [[0.78, 27.18], [0.74, 27.22], [0, 27.5]], 'metal#8a8d89', true);
}

/** glass strip above the eaves, flat lights, terraces towards the court */
function lid(p: Part): void {
  roof(p, FACES, 26.5, SHEET, 'seam#8f918e', STONE, [RING, COURT]);
  // where the radio tower stood: low flat roof
  p.volume([[-264.4, -864.9], [-258.3, -869.1], [-263, -875.9], [-269.1, -871.7]], 26, 31.2, 'seam#9a9d9b', '#b9b4a8');
  const at = (x: number, z: number) => roofAt(FACES, x, z);
  /** field lying on the slope between two depths behind a front, with metal bars every step */
  const field = (a: Pt2, b: Pt2, s0: number, s1: number, d0: number, d1: number, step: number, blind = false) => {
    const n = Math.max(1, Math.round((s1 - s0) / step));
    const v = (s: number, d: number, up: number): [number, number, number] => { const [x, z] = spot(a, b, s, -d); return [x, at(x, z) + up, z]; };
    for (let i = 0; i < n; i++) {
      const [e, f] = [s0 + ((s1 - s0) * i) / n, s0 + ((s1 - s0) * (i + 1)) / n];
      const m = blind && i % 2 ? '#d9d8cf' : hash(i, s0) < 0.25 ? 'warm#41616e' : 'glass#41616e';
      p.quad(m, v(e, d0, 0.1), v(f, d0, 0.1), v(f, d1, 0.1), v(e, d1, 0.1));
      const [c, g] = [v(e, d0, 0.12), v(e, d1, 0.12)];
      p.limb('metal#4a4d4f', c, g, 0.035, 0.035, 5);
    }
    p.limb('metal#4a4d4f', v(s1, d0, 0.12), v(s1, d1, 0.12), 0.035, 0.035, 5);
    for (const d of [d0, d1]) p.limb('metal#4a4d4f', v(s0, d, 0.1), v(s1, d, 0.1), 0.06, 0.06, 5);
  };
  const [n, w, s, e] = [RING[0], RING[5], RING[10], RING[15]];
  const len = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  field(n, w, 2.6, len(n, w) - 2.6, 0.95, 2.3, 1.15);
  field(w, s, 2.6, len(w, s) - 2.6, 0.95, 2.3, 1.15);
  field(s, e, 2.6, len(s, e) - 2.6, 0.95, 2.3, 2.1, true);
  field(e, RING[16], 2.6, 13.2, 0.95, 2.3, 1.15);
  field(RING[19], n, 1.4, 11.8, 0.95, 2.3, 1.15);
  // roof lights higher up towards the Stock Exchange
  for (const k of [6.4, 11.0, 14.6, 18.2]) field(n, w, k, k + 3.1, 4.0, 5.5, 1.55);
  // timber decks over the foot of the inner slope, with a rail at the edge of the court
  court(p, COURT, (q, l) => {
    if (l < 8) return;
    q.box('#8d7f6d', 0.2, l - 0.2, 27.3, 29.2, -2.3, -0.02, true);
    q.railing('metal#4a4d4f', 0.25, l - 0.25, 29.2, 1.0, -0.12, 0.12, 0.02);
  });
  for (const [x, z, h] of [[-283.5, -889.2, 1.1], [-262.4, -858.2, 1.2], [-289.2, -866.4, 1.0], [-257.0, -884.6, 1.0]]) p.chimney(x, z, at(x, z) - 0.4, at(x, z) + h, 0.7, 0.7, 0.62, '#b5b0a4');
}

/** plastered walls of the court, three round beds */
function yard(p: Part): void {
  court(p, COURT, (q, l) => {
    const n = Math.floor(l / 2.5);
    const row = (lo: number, hi: number): Win[] => evenly(l, n).map(({ x }) => ({ x, w: 1.15, lo, hi }));
    const rows: [number, number, number][] = [[0.1, 1.5, 3.9], [6.2, 7.1, 9.1], [10.6, 11.6, 14], [15.6, 16.6, 18.4], [20, 21.1, 23.6]];
    rows.forEach(([y, lo, hi], i) => {
      const o = n ? row(lo, hi) : [];
      q.wall('#ddd3bd', 0, l, y, rows[i + 1]?.[0] ?? 27.7, o, 0, 0.2);
      o.forEach((v) => { q.pane(v, -0.2, SASH, 2, 0, 0.065, GLASS); q.box('#cfc6b2', v.x - 0.68, v.x + 0.68, v.lo - 0.1, v.lo, 0, 0.1); q.surround('#cfc6b2', v, 0, 0.12, 0.035, 0); });
      if (i) q.box('#cfc6b2', 0, l, y - 0.09, y + 0.09, 0, 0.09);
    });
    q.box('metal#8a8d89', 0, l, 27.5, 27.75, -0.1, 0.25, true);
    if (l > 6) for (const x of [0.4, l - 0.4]) q.limb('metal#8a8d89', [x, 0.2, 0.09], [x, 27.5, 0.09], 0.055, 0.055, 6);
  });
  p.volume(COURT, 0, 0.22, '#9d978b', null);
  for (const [x, z] of [[-278.1, -876.6], [-275.2, -872.0], [-272.0, -867.7]]) {
    p.lathe('#b8b2a5', [[1.95, 0.2], [1.95, 0.62], [1.72, 0.62], [1.72, 0.5]], x, z, 24);
    p.lathe('#5d6b3f', [[1.74, 0.52], [0, 0.6]], x, z, 18);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; const r = 0.35 + (i % 3) * 0.5; shrub(p, i % 2 ? '#4f6638' : '#63783f', [x + Math.cos(a) * r, 0.8, z + Math.sin(a) * r], [0.42, 0.36, 0.42]); }
  }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  walls(p);
  belts(p);
  lid(p);
  yard(p);
  const group = new THREE.Group();
  group.name = 'telegrafenzentrale';
  group.add(...meshes(p, data, 'context-2090'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
