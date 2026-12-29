import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { face, gate, lid, rears } from './arkaden/block';
import { spot } from './arkaden/kit';
import { crossArch, groin, lantern, GREY } from './arkaden/passage';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { FACES, REAR } from './planungshaus/plan';
import { corner, memorial } from './planungshaus/corner';
import { base, BRICK, bricks, COPPER, lower, plinth, storeys } from './planungshaus/storeys';
import { backs } from '../heroes/backs';
import { courses, DARK, PALE, pierced, pillar, rays, SMOOTH, TRIM, type Ogive } from './planungshaus/stone';

/**
 * Planungshaus (Felderhaus), office building of the City of Vienna at Felderstraße 6-8, built 1913-18 after plans of the municipal building department.
 * Piers, columns, steps of the fronts, eaves, ridges: city survey and building model (data.wien.gv.at). Heights, windows and stonework: "Felderstraße 04",
 * "Wien 01 Ebendorferstraße a", "Felderstraße 06" and the pictures of the Doppelellipse on Wikimedia Commons, camera fitted to the survey.
 */
/** fronts from left to right: Friedrich-Schmidt-Platz side, Felderstraße, Ebendorferstraße; each line is the plane of the pavilions */
const WB: Pt2 = [-979.79, -646.04];
const WA: Pt2 = [-974.45, -674.78];
const SA: Pt2 = [-969.69, -638.41];
const SB: Pt2 = [-928.79, -630.37];
const EB: Pt2 = [-923.06, -659.46];
const LW = Math.hypot(WB[0] - WA[0], WB[1] - WA[1]);
const LS = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]);
const LE = Math.hypot(EB[0] - SB[0], EB[1] - SB[1]);
/** places on the western front count from its southern corner */
const W = (s: number, out = 0): Pt2 => spot(WA, WB, LW + s, out);
const S = (s: number, out = 0): Pt2 => spot(SA, SB, s, out);
const E = (s: number, out = 0): Pt2 => spot(SB, EB, s, out);
const cross = (a: Pt2, b: Pt2, c: Pt2, d: Pt2): Pt2 => { const [ux, uz, vx, vz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]]; const t = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / (ux * vz - uz * vx); return [a[0] + ux * t, a[1] + uz * t]; };
/** western edge of the pavilion on the Felderstraße, setback of the arcade, depth of the wall behind the walk, northern end */
const P0 = -5.85;
const BACK = 1.1;
const DEEP = 5.46;
const NW = -47.8;
const CUT = 1.12;
const J = cross(S(P0), S(P0, -9), W(0), W(0, -9));
const K = cross(W(-3, -CUT), W(0, -CUT), S(0, -CUT), S(3, -CUT));
const SPRING = 7.0;
const WEST: Pt2[] = [W(NW, -0.9), W(-42.8, -0.9), W(-42.8), W(-29.2), W(-29.2, -0.65), W(-8.55, -0.65), W(-8.55), W(0)];
const EAST: Pt2[] = [S(P0), S(2.75), S(2.75, -BACK), S(33.1, -BACK), S(33.1), SB, E(5.5), E(5.5, 0.4), E(17.1, 0.4), E(17.1), E(LE)];
/** outline over the square corner storey, and the one below with the corner */
const HIGH: Pt2[] = [...WEST, J, ...EAST];
const LOW: Pt2[] = [...WEST, W(0, -CUT), K, S(P0, -CUT), ...EAST];
/** axes of the eight arches */
const AXES = Array.from({ length: 8 }, (_, i) => 5.375 + 3.568 * i);

/** members that run along all fronts and round every corner */
function bands(p: Part): void {
  const run = (ring: Pt2[], prof: Pt2[], m: Mat) => p.run(ring, prof, m);
  run(LOW, [[0.02, 11.2], [0.02, 11.72], [0.1, 11.76], [0.16, 11.88], [0.3, 11.96], [0.3, 12.06], [0.05, 12.16]], TRIM);
  run(LOW, [[0, 15.95], [0.08, 16.0], [0.12, 16.1], [0.3, 16.22], [0.3, 16.36], [0.08, 16.46], [0.03, 16.47]], TRIM);
  run(HIGH, [[0.03, 16.45], [0.03, 17.22]], BRICK); run(HIGH, [[0.03, 17.2], [0.12, 17.24], [0.16, 17.36], [0.16, 17.44], [0, 17.5]], TRIM);
  // main cornice on close-set consoles
  run(HIGH, [[0, 25.2], [0.07, 25.24], [0.07, 25.5], [0.12, 25.52], [0.12, 25.95], [0.5, 25.98], [0.5, 26.14], [0.62, 26.3], [0.62, 26.42], [0.1, 26.62], [0.1, 26.94], [0.16, 27.0], [0, 27.04]], TRIM);
  run(HIGH, [[0, 30.95], [0.06, 31.0], [0.08, 31.12], [0.34, 31.18], [0.36, 31.3], [0.52, 31.42], [0.52, 31.52], [0.3, 31.6]], TRIM);
  for (let i = 0; i + 1 < HIGH.length; i++) p.on(HIGH[i], HIGH[i + 1], (q, l) => {
    const n = Math.floor((l + 0.3) / 0.52); if (n < 1) return;
    for (let k = 0; k < n; k++) stamp(q, 'console', ((k + 0.5) * l) / n, 25.52, 0.12, (g) => { g.prism(TRIM, [[-0.1, 0.12], [0.1, 0.12], [0.1, 0.43], [-0.1, 0.43]], 0, 0.34); g.detail(0.08, () => { g.ball(TRIM, [0, 0.12, 0.13], [0.1, 0.1, 0.12], 6); g.box(TRIM, -0.12, 0.12, 0.36, 0.43, 0, 0.37, true); }); });
    q.detail(0.1, () => q.dentils(TRIM, 0.02, l - 0.02, 31.0, 31.17, 0.05, 0.3, 0.27, 0.15));
  });
  // copper gutter and steep roof with its own edge
  run(HIGH, [[0.5, 31.5], [0.56, 31.52], [0.56, 31.62], [0.36, 31.64], [-0.62, 34.95], [-0.52, 34.98], [-0.46, 35.14], [-0.62, 35.2], [-0.72, 35.22]], COPPER);
}

/** returns where parts of the front step forward */
function steps(p: Part): void {
  for (const ring of [LOW, HIGH]) for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > 1.3) continue;
    p.on(a, b, (q) => {
      if (ring === HIGH) { bricks(q, 0, l, 16.4, 31.1, []); return; }
      const foot = Math.abs(a[0] - S(2.75)[0]) < 0.4 || Math.abs(a[0] - S(33.1)[0]) < 0.4 ? SPRING : 0.1;
      q.flat(DARK, 0, l, foot, 16.4, 0); if (l > 0.5) courses(q, 0.02, l - 0.02, Math.max(foot, 2.1), 11.15, { worn: [0, l] }); courses(q, 0.02, l - 0.02, 12.15, 15.68, { worn: [0, l], h: 0.44 });
      if (foot < 1) plinth(q, l, []);
    });
  }
  // brick sides of the cut-back corner
  p.on(W(0), J, (q, l) => bricks(q, 0, l, 16.4, 31.1, [])); p.on(J, S(P0), (q, l) => bricks(q, 0, l, 16.4, 31.1, []));
}

/** window in the steep roof, lying in its slope */
const slope = (p: Part, x: number, w = 1.35): void => stamp(p, `roof window${w}`, x, 32.35, 0.36 - (0.98 * 0.71) / 3.31, (q) => {
  const c = Math.hypot(0.98, 3.31); const [n, y] = [0.98 / c, 3.31 / c];
  const at = (u: number, v: number, o: number): V3 => [u, v * y + o * n, -v * n + o * y];
  const slab = (m: Mat, u0: number, u1: number, v0: number, v1: number, o0: number, o1: number) => { q.quad(m, at(u0, v0, o1), at(u1, v0, o1), at(u1, v1, o1), at(u0, v1, o1)); q.quad(m, at(u0, v1, o1), at(u1, v1, o1), at(u1, v1, o0), at(u0, v1, o0)); q.quad(m, at(u1, v0, o1), at(u1, v0, o0), at(u1, v1, o0), at(u1, v1, o1)); q.quad(m, at(u0, v0, o0), at(u0, v0, o1), at(u0, v1, o1), at(u0, v1, o0)); q.quad(m, at(u0, v0, o0), at(u1, v0, o0), at(u1, v0, o1), at(u0, v0, o1)); };
  const h = w / 2; const wood = '#9a6a48';
  slab(COPPER, -h - 0.12, h + 0.12, -0.1, 1.85, 0, 0.05); slab('warm#48565c', -h, h, 0, 1.75, 0.05, 0.06);
  q.detail(0.08, () => { for (const [a, b] of [[-h, -h + 0.08], [h - 0.08, h], [-0.06, 0.06]]) slab(wood, a, b, 0, 1.75, 0.05, 0.12); for (const [a, b] of [[0, 0.08], [1.67, 1.75], [0.86, 0.94]]) slab(wood, -h, h, a, b, 0.05, 0.11); for (const s of [-1, 1]) slab(wood, s * h * 0.5 - 0.02, s * h * 0.5 + 0.02, 0, 1.75, 0.05, 0.09); });
});

function fronts(p: Part): void {
  const west = (a: number, b: number, d: number, draw: (q: Part, l: number) => void) => face(p, WA, WB, LW + a, LW + b, d, draw);
  const four = (l: number) => [0.17, 0.39, 0.61, 0.83].map((t) => t * l);
  west(NW, -42.8, 0.9, (q, l) => { lower(q, l, [l * 0.5], -1, [0]); storeys(q, l, [l * 0.5], { rough: false }); slope(q, l * 0.5); });
  west(-42.8, -29.2, 0, (q, l) => { base(q, l, [[l * 0.28, false], [l * 0.72, false]], [0, l]); storeys(q, l, four(l), { rough: true, w: 1.6 }); for (const t of [0.28, 0.72]) slope(q, l * t); });
  west(-29.2, -8.55, 0.65, (q, l) => { const xs = [0, 1, 2, 3, 4].map((i) => 2.1 + 3.98 * i); lower(q, l, xs, 0, []); storeys(q, l, xs, { rough: false, worn: [] }); for (const x of xs) slope(q, x); });
  west(-8.55, 0, 0, (q, l) => { base(q, l, [[l * 0.47, true]], [0, l]); storeys(q, l, [l / 2 - 1.75, l / 2 + 1.75], { rough: true }); slope(q, l / 2); });
  const south = (a: number, b: number, d: number, draw: (q: Part, l: number) => void) => face(p, SA, SB, a, b, d, draw);
  for (const [a, b, r0, r1] of [[P0, 2.75, -3.1, 0], [33.1, LS, 35.9, 39.05]]) south(a, b, 0, (q, l) => {
    const o: Ogive = { x: (r0 + r1) / 2 - a, r: (r1 - r0) / 2, s: SPRING, h: 2.75 };
    pierced(q, DARK, 0, l, 0.1, 11.25, [o], 0, 2.5, '#a3988a', true, 10);
    for (const t of [-1, 1]) { const e = o.x + t * o.r; q.box(PALE, Math.min(e, e - t * 0.12), Math.max(e, e - t * 0.12), 6.8, 7.0, -2.5, 0.1, true); }
    rays(q, o, 7, 1.45, 2.9, 11.1, false); courses(q, 0.02, l - 0.02, 2.1, 11.15, { worn: [0, l], arches: [{ ...o, ring: 1.15 }] });
    plinth(q, l, [], [[o.x - o.r, o.x + o.r]]);
    storeys(q, l, [l / 2 - 1.72, l / 2 + 1.72], { rough: true }); slope(q, l / 2);
  });
  south(2.75, 33.1, BACK, (q, l) => {
    const list = AXES.map((x): Ogive => ({ x: x - 2.75, r: 1.29, s: SPRING, h: 2.85 }));
    pierced(q, '#5f574b', 0, l, SPRING, 11.25, list, 0, 1.1, '#8a8171', true, 10);
    q.box(SMOOTH, 0, l, 10.98, 11.22, 0, 0.09); for (const u of [0, l - 0.27]) q.box(SMOOTH, u, u + 0.27, SPRING, 10.98, 0, 0.06);
    for (const o of list) rays(q, o, 7, 1.15, 1.784, 10.96, true);
    storeys(q, l, list.map((o) => o.x), { rough: false, worn: [] });
    for (const o of list) slope(q, o.x);
  });
  AXES.slice(0, -1).forEach((x) => { const [a, b] = S(x + 1.784, -BACK - 0.55); pillar(p, a, b, SPRING, Math.atan2(SA[1] - SB[1], SB[0] - SA[0])); });
  for (const [a, b] of [[2.75, 4.085], [31.64, 33.1]]) p.on(S(a, 0), S(b, 0), (q, l) => {
    const west = a < 10;
    q.box(SMOOTH, 0, l, 0.1, SPRING, -BACK - 1.1, -BACK, true); q.box(PALE, 0, l, 0.1, 1.95, -BACK - 1.1, -BACK + 0.08, true); q.box(TRIM, west ? 0 : -0.08, west ? l + 0.08 : l, SPRING - 0.28, SPRING, -BACK - 1.18, -BACK + 0.1, true);
    for (let y = 2.5; y < 6.7; y += 0.5) q.flat('#5f574b', 0, l, y, y + 0.018, -BACK + 0.004);
  });
  const east = (a: number, b: number, d: number, draw: (q: Part, l: number) => void) => face(p, SB, EB, a, b, d, draw);
  east(0, 5.5, 0, (q, l) => {
    const o: Ogive = { x: 3.85, r: 1.25, s: SPRING, h: 2.5 };
    pierced(q, DARK, 0, l, 0.1, 11.25, [o], 0, 1.1, '#a3988a', true, 10);
    rays(q, o, 7, 1.4, 2.6, 11.1, false); courses(q, 0.02, l - 0.02, 2.1, 11.15, { worn: [0], arches: [{ ...o, ring: 1.1 }] }); plinth(q, l, [], [[o.x - o.r, o.x + o.r]]);
    storeys(q, l, [l / 2], { rough: true }); slope(q, l / 2);
  });
  east(5.5, 17.1, -0.4, (q, l) => { base(q, l, [[l * 0.26, false], [l * 0.74, false]], [0, l]); storeys(q, l, [0.14, 0.38, 0.62, 0.86].map((t) => t * l), { rough: true, w: 1.5 }); for (const t of [0.26, 0.74]) slope(q, l * t); });
  east(17.1, LE, 0, (q, l) => { const xs = [0, 1, 2, 3, 4].map((i) => 1.5 + 2.4 * i); lower(q, l, xs, 0, []); storeys(q, l, xs, { rough: false, w: 1.4, n: 2, worn: [] }); for (const x of xs) slope(q, x, 1.1); });
}

/** the walk behind the columns, open at both ends */
function passage(p: Part): void {
  const paint = { ...GREY, field: '#b9ae9b', edge: '#a99d89', line: '#b3a793', rib: '#aea28e', arch: '#a69a86' };
  p.on(S(-10.2), S(LS), (q) => {
    const x = (s: number) => s + 10.2;
    // floor
    q.box('#a49b8c', x(P0 + 0.1), x(LS - 0.1), 0, 0.29, -DEEP, -2.2, true); q.box('#a49b8c', 0.2, x(P0 + 0.2), 0, 0.29, -DEEP, -CUT - 0.1, true); q.box('#a49b8c', x(2.75), x(33.1), 0, 0.29, -2.3, -BACK - 0.05, true);
    for (const [a, b] of [[-3.1, 0], [35.9, 39.05]]) q.box('#a49b8c', x(a), x(b), 0, 0.29, -2.3, -0.05, true);
    q.detail(0.02, () => { for (let s = 0.9; s < x(LS); s += 0.9) q.quad('#857c6e', [s, 0.294, -2.25], [s + 0.012, 0.294, -2.25], [s + 0.012, 0.294, -DEEP], [s, 0.294, -DEEP]); for (let d = 2.9; d < DEEP; d += 0.75) q.quad('#857c6e', [0.3, 0.294, -d], [x(LS - 0.2), 0.294, -d], [x(LS - 0.2), 0.294, -d - 0.012], [0.3, 0.294, -d - 0.012]); });
    // vaults
    const beam = (s: number, z0: number, w: number) => { q.on([x(s), z0], [x(s), -DEEP], (g, len) => { const m = new Part(); crossArch(m, paint.arch, len / 2 - 0.12, SPRING, 2.2, 0.75, -w, w, null, null); g.add(m, len / 2, 0, 0); }); };
    AXES.forEach((a, i) => { groin(q, paint, x(a - 1.784 + (i ? 0.2 : 0)), x(a + 1.784 - (i < 7 ? 0.2 : 0)), -DEEP, -2.2, SPRING, 3.02); if (i % 2) lantern(q, x(a), SPRING + 2.9, -3.8); });
    AXES.slice(0, -1).forEach((a) => beam(a + 1.784, -2.2, 0.26)); beam(3.2, -2.2, 0.55); beam(32.6, -2.2, 0.55); beam(P0 + 0.3, -2.2, 0.5);
    groin(q, paint, x(P0 + 0.6), x(2.75), -DEEP, -2.5, SPRING, 2.98); groin(q, paint, x(33.1), x(LS - 1.1), -DEEP, -2.5, SPRING, 2.98); groin(q, paint, 1.1, x(P0 - 0.1), -DEEP, -2.2, SPRING, 2.98);
    lantern(q, x(-1.55), SPRING + 2.9, -4); lantern(q, x(37.4), SPRING + 2.9, -4); lantern(q, 2.6, SPRING + 2.9, -3.8);
  });
  // wall at the back: broad three-light windows in dark stone between flat strips
  p.on(S(-10.2, -DEEP), S(LS, -DEEP), (q, l) => {
    const x = (s: number) => s + 10.2;
    const wins = AXES.map((a) => ({ x: x(a), w: 2.1, lo: 2.05, hi: 4.9 }));
    const doors = [-1.55, 37.4].map((s) => ({ x: x(s), w: 2.2, lo: 0.22, hi: 5.2 }));
    q.wall(SMOOTH, x(P0), l, 0.1, 10.0, [...wins, ...doors], 0, 0.3); q.flat('#b7ad99', 0, x(P0), 0.1, 10.0, 0);
    for (const w of wins) {
      q.pane(w, -0.24, WOODEN, 3, 0, 0.1, '#46545a'); q.surround(TRIM, w, 0, 0.16, 0.07, 0.14); q.box('#6a6256', w.x - 1.05, w.x + 1.05, 1.2, 1.85, 0, 0.05);
      q.box('#23272a', w.x - 0.4, w.x + 0.4, 0.55, 0.95, 0.09, 0.1); q.box('#6a6256', w.x - 1.05, w.x + 1.05, 5.3, 6.5, 0, 0.05); q.detail(0.05, () => q.box(TRIM, w.x - 0.9, w.x + 0.9, 5.45, 6.35, 0.05, 0.07));
    }
    for (const d of doors) { gate(q, d.x, 2.2, 0.22, 5.2, -0.26, '#6b4a2b', '#7d5835'); q.surround(TRIM, d, 0, 0.24, 0.12, 0); }
    let a = x(P0); for (const d of [...doors, { x: l + 1.1, w: 2.2 }].sort((u, v) => u.x - v.x)) { q.box(PALE, a, d.x - d.w / 2 - 0.24, 0.1, 1.05, 0, 0.09); a = d.x + d.w / 2 + 0.24; }
    for (const s of [3.2, ...AXES.slice(0, -1).map((v) => v + 1.784), 32.6]) { q.box(TRIM, x(s) - 0.3, x(s) + 0.3, 0.1, SPRING, 0, 0.16); q.box(PALE, x(s) - 0.34, x(s) + 0.34, 0.1, 1.05, 0, 0.22); q.box(TRIM, x(s) - 0.36, x(s) + 0.36, SPRING - 0.26, SPRING, 0, 0.24, true); }
    q.detail(0.02, () => { for (let y = 1.6; y < 7; y += 0.62) for (let i = 0; i <= 8; i++) { const [u, v] = [i ? x(AXES[i - 1]) + 1.25 : x(3.5), i < 8 ? x(AXES[i]) - 1.25 : x(32.3)]; q.flat('#5f574b', u, v, y, y + 0.014, 0.004); } });
    // corner: pale ashlar with the memorial
    q.box(PALE, 0, x(P0), 0.1, 1.05, 0, 0.12); q.detail(0.02, () => { for (let y = 1.5; y < 7; y += 0.55) q.flat('#958b78', 0.1, x(P0), y, y + 0.014, 0.004); });
    memorial(q, x(-7.56));
  });
  // inner side of the pavilion towards the corner, and its end towards the Ebendorferstraße
  p.on(S(P0, -2.5), S(P0), (q, l) => { q.flat('#a3988a', 0, l, 0.1, 9.9, 0); q.box(PALE, 0, l, 0.1, 1.05, 0, 0.1); q.box(PALE, 0, l, 6.8, 7.0, 0, 0.12); });
}
const WOODEN = '#a06d35';

/** flat upper roof of copper behind the steep one, ridges over the pavilions */
function roof(p: Part): void {
  const y0 = 35.2; const y1 = 36.52;
  const v = ([x, z]: Pt2, y: number): V3 => [x, y, z];
  const quad = (a: Pt2, b: Pt2, c: Pt2, d: Pt2, ya = y0, yb = y0, yc = y1, yd = y1) => { p.up(COPPER, v(a, ya), v(b, yb), v(c, yc)); p.up(COPPER, v(a, ya), v(c, yc), v(d, yd)); };
  const e = 0.72;
  const R1 = S(-2.4, -9.72); const R2 = S(LS - 8.45, -9.72);
  const [w0, w1, wr] = [W(NW, -0.9 - e), W(0 - e, -0.9 - e), W(NW, -9.45)];
  quad(w0, w1, R1, wr);
  const Ji = cross(S(P0 + e), S(P0 + e, -9), W(-e), W(-e, -9));
  quad(w1, Ji, R1, R1); quad(Ji, S(P0 + e, -BACK - e), R1, R1);
  quad(S(P0 + e, -BACK - e), S(LS - e, -BACK - e), R2, R1);
  quad(E(e + BACK, -e), E(LE, -e), E(LE, -8.45), R2);
  quad(R1, [-969.04, -648.17], [-967.24, -655.84], W(-10.5, -8.97), y1, y1, y1, y1);
  // strips over the projecting parts and low cross ridges
  const wing = (at: (s: number, o?: number) => Pt2, a: number, b: number, out: number, main: number, ridge: number) => {
    const [l, r] = [a + e, b - e]; const m = (l + r) / 2;
    quad(at(l, out - e), at(r, out - e), at(r, main), at(l, main), y0, y0, y0, y0);
    const top = at(m, ridge); const tip = at(m, out - e - 1.6);
    p.up(COPPER, v(at(l, out - e), y0), v(at(r, out - e), y0), v(tip, y1 - 0.1)); quad(at(l, out - e), tip, top, top, y0, y1 - 0.1, y1, y1); quad(at(r, out - e), tip, top, top, y0, y1 - 0.1, y1, y1);
    p.detail(0.08, () => p.limb(COPPER, v(tip, y1 - 0.08), v(top, y1 + 0.02), 0.06, 0.06, 5));
  };
  wing(W, -42.8, -29.2, 0, -0.9 - e, -8.97); wing(W, -8.55, 0, 0, -0.9 - e, -8.5); wing(S, P0, 2.75, 0, -BACK - e, -9.4); wing(S, 33.1, LS, 0, -BACK - e, -9.4); wing(E, 5.5, 17.1, 0.4, -e, -8.3);
  // standing seams on the slopes
  p.detail(0.05, () => {
    const seams = (at: (s: number, o?: number) => Pt2, a: number, b: number, o0: number, o1: number) => { for (let s = a; s < b; s += 0.62) p.limb(COPPER, v(at(s, o0), y0 + 0.02), v(at(s, o1), y1 + 0.02), 0.025, 0.025, 4); };
    seams(W, NW + 0.4, -43, -0.9 - e, -8.97); seams(W, -28.8, -9, -0.9 - e, -8.97); seams(S, 3.4, 32.6, -BACK - e, -9.72); seams(E, 17.4, LE - 0.2, -e, -8.45);
    for (let i = 0; i + 1 < HIGH.length; i++) p.on(HIGH[i], HIGH[i + 1], (q, l) => { for (let x = 0.75; x < l - 0.7; x += 0.62) q.limb(COPPER, [x, 31.66, 0.37], [x, 34.9, -0.6], 0.022, 0.022, 4); });
  });
  // stainless flues over the western wing
  for (const [s, r, h] of [[-13.5, 0.22, 3.2], [-14.3, 0.22, 3.2], [-11.2, 0.4, 2.2]]) { const c = W(s, -7.4); p.lathe('metal#a9adac', [[r, y1 - 0.4], [r, y1 + h], [r * 1.8, y1 + h + 0.15], [r * 1.8, y1 + h + 0.35], [0, y1 + h + 0.6]], c[0], c[1], 12); }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  passage(p);
  fronts(p);
  corner(p, W(0, -CUT), K, S(P0, -CUT));
  steps(p);
  bands(p);
  roof(p);
  lid(p, [0, 1, 2, 8, 16, 17, 18, 30, 32, 33].map((i) => FACES[i]), 35.6, '#6c6f6c', '#74746f', '#8d8f8a', []);
  // party walls end under the slopes
  const end = (a: Pt2, b: Pt2, front: boolean, ridge: number) => p.on(a, b, (q, l) => { const o: Pt2[] = [[0, 0], [l, 0], [l, 31.6], [l - 1.0, 35.1], [l - ridge, 36.5], [0, 36.5]]; q.prism('#a89c88', front ? o : o.map(([x, y]): Pt2 => [l - x, y]).reverse(), -0.3, 0); });
  end([-954.79, -689.95], W(NW, -0.9), true, 8.5); end(EB, [-939.56, -662.72], false, 8.4);
  rears(p, REAR.slice(2, 9).map((r) => [...r.slice(0, 4), Math.min(r[4], 36.5), 1]), [[1.6, 4.2], [7.4, 9.9], [12.3, 15.0], [17.5, 20.0], [22.2, 24.7], [27.2, 29.6], [32.4, 34.4]], '#c9bfac', '#beb39f', '#8a6238');
  const group = new THREE.Group();
  group.name = 'planungshaus';
  group.add(...backs(meshes(p, data, 'context-1336')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
