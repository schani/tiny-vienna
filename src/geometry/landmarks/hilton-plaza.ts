import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { balcony, bay, BROWN, cell, CREAM, DARK, face, FLAT, FOOT, fret, GLASS, GOLD, GRANITE, granite, PORT, port, RAIL, ROWS, STONE, stone, strip, TOP, trough, under } from './hilton-plaza/order';
import { rounded } from './juridicum/skin';
import { word } from './hilton-plaza/letters';
import { clearStamps, hash } from './palais-ephrussi/kit';

/**
 * Hilton Vienna Plaza, Schottenring 11. Outline, ribs of the corners, axes of the bays and the roofs: Vienna's building model, whose eaves line has a corner at
 * every bay; things on the roof: orthophoto of 2025 (data.wien.gv.at). Fronts to the Schottenring and the Wipplingerstrasse: "Wien I Hilton Vienna Plaza
 * 2024-07-31" and "Wien 20150820 192018", south corner: "Wien 01 Hohenstaufengasse 19", reliefs: "Hilton Vienna Plaza facade decor elements 01" to "06", all on
 * Wikimedia Commons. The fronts to the Hohenstaufengasse and the north-west are taken to be like the one on the Wipplingerstrasse.
 */
interface Front { a: Pt2; b: Pt2; from: number; first: number; n: number; deep: number[] }
/** the four fronts, left to right from outside: end points, start of the first metre of the attic, middle of the first axis, number of axes, axes whose top storey is a loggia */
const FRONTS: Front[] = [
  { a: [-394.13, -1019.43], b: [-367.77, -1037.59], from: 0, first: 2.04, n: 8, deep: [2, 3, 4, 5] },
  { a: [-367.29, -1044.9], b: [-387.11, -1073.81], from: -0.98, first: 1.05, n: 9, deep: [] },
  { a: [-394.31, -1074.7], b: [-419.86, -1057.13], from: -0.96, first: 1.08, n: 8, deep: [] },
  { a: [-421.41, -1050.25], b: [-400.59, -1020.79], from: 0, first: 2.03, n: 9, deep: [] },
];
/** the corners that follow them: end of the front, step out, first flat face, the saw of the ribs, second flat face, step back */
const CORNERS: Pt2[][] = [
  [[-367.77, -1037.59], [-367.47, -1037.19], [-364.4, -1039.29], [-364.58, -1039.54], [-364.31, -1039.74], [-364.49, -1039.99], [-364.23, -1040.18], [-364.4, -1040.43], [-364.14, -1040.61], [-364.32, -1040.87], [-364.06, -1041.05], [-366.36, -1044.35], [-366.73, -1044.09]],
  [[-387.11, -1073.81], [-386.7, -1074.1], [-389.01, -1077.42], [-389.27, -1077.25], [-389.45, -1077.51], [-389.71, -1077.34], [-389.89, -1077.61], [-390.15, -1077.43], [-390.32, -1077.69], [-390.58, -1077.52], [-390.76, -1077.78], [-393.8, -1075.65], [-393.53, -1075.24]],
  [[-419.86, -1057.13], [-420.16, -1057.5], [-423.81, -1054.99], [-423.65, -1054.73], [-423.92, -1054.54], [-423.74, -1054.29], [-424.0, -1054.12], [-423.8, -1053.85], [-424.07, -1053.67], [-423.89, -1053.41], [-424.17, -1053.24], [-421.81, -1049.95], [-421.41, -1050.25]],
  [[-400.59, -1020.79], [-400.97, -1020.5], [-398.64, -1017.23], [-398.4, -1017.4], [-398.22, -1017.14], [-397.96, -1017.31], [-397.78, -1017.05], [-397.53, -1017.23], [-397.35, -1016.97], [-397.09, -1017.14], [-396.92, -1016.9], [-393.85, -1019.02], [-394.13, -1019.43]],
];
/** the attic on the Ring swells forward over its loggias */
const swell = (s: number): number => { const t = Math.max(0, Math.min(1, s < 16 ? (s - 8.04) / 3.6 : (24.04 - s) / 3.6)); return 0.57 * t * t * (3 - 2 * t); };
/** hall behind the porch on the Ring, metres along the front and outwards */
const HALL: Pt2[] = [[9.2, 0], [9.66, -0.91], [11.24, -2.23], [12.69, -3.02], [13.47, -2.31], [18.58, -2.32], [19.34, -3.04], [20.84, -2.23], [22.8, -0.47], [22.8, 0]];
/** porch roof, left to right */
const PORCH: Pt2[] = [[7.75, 0], [7.75, 3.0], [12.72, 3.0], [12.72, 3.62], [19.3, 3.62], [19.3, 3.0], [24.3, 3.0], [24.3, 0]];
const SOFFIT = 6.2;

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const attic: Pt2[] = [];

  FRONTS.forEach(({ a, b, from, first, n, deep }, f) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const to = L;
    const axes = Array.from({ length: n }, (_, i) => first + 4 * i);
    const ring = f === 0;
    p.on(a, b, (q) => {
      // ---- granite with tall openings
      const doors = axes.filter((_, i) => !(ring && deep.includes(i)));
      const holes: Win[] = doors.map((x) => ({ x, ...PORT }));
      if (ring) { granite(q, from, HALL[0][0] - 0.5, 0.2, STONE, holes.slice(0, 2), 1); granite(q, 23.3, to, 0.2, STONE, holes.slice(2), 2); q.flat(GRANITE, HALL[0][0] - 0.5, 23.3, 5.9, STONE, 0); } else granite(q, from, to, 0.2, STONE, holes, f * 7);
      doors.forEach((x, i) => { port(q, x, ring && i === 3 ? -1 : [1, 2, 3, 0, 2, 1, 0, 3, 2][(i + f * 2) % 9]); if (!ring && i) trough(q, x, i + f); });
      // ---- travertine; the wall behind the bays stays plain
      const lets: Win[] = axes.map((x) => ({ x, w: 2.1, lo: FLAT[0], hi: FLAT[1] }));
      const loggias: Win[] = axes.filter((_, i) => deep.includes(i)).map((x) => ({ x, w: 2.06, lo: 21.2, hi: FOOT }));
      stone(q, from, to, STONE, 10.1, lets, 1.35, f);
      stone(q, from, to, 10.1, FOOT, axes.map((x) => ({ x, w: 2.06, lo: 10.12, hi: FOOT - 0.001 })), 1.35, f);
      axes.forEach((x, i) => {
        q.quad(CREAM, [x - 1.05, FLAT[0], 0], [x + 1.05, FLAT[0], 0], [x + 1.05, FLAT[0], -0.09], [x - 1.05, FLAT[0], -0.09]);
        q.pane({ x, w: 2.1, lo: FLAT[0], hi: FLAT[1] }, -0.08, DARK, 6, 2, 0.05, GLASS);
        q.detail(0.05, () => { for (const k of [-1, 1]) { q.box(DARK, x + k * 0.35 - 0.055, x + k * 0.35 + 0.055, FLAT[0], FLAT[1], -0.08, 0.0); q.box(DARK, x + k * 1.02 - 0.05, x + k * 1.02 + 0.05, FLAT[0] - 0.03, FLAT[1] + 0.03, -0.08, 0.02); } q.box(DARK, x - 1.07, x + 1.07, FLAT[1] - 0.05, FLAT[1] + 0.03, -0.08, 0.02); q.box(DARK, x - 1.09, x + 1.09, FLAT[0] - 0.05, FLAT[0] + 0.03, -0.08, 0.04); });
        const open = deep.includes(i);
        bay(q, x, i + f * 11, open ? ROWS.length - 1 : ROWS.length);
        balcony(q, x, open ? 21.16 : FOOT, open ? 21.2 : 23.98, open ? CREAM : DARK);
      });
      // loggias: cheeks of stone, a French window at the back
      for (const o of loggias) {
        const [l, r, z] = [o.x - o.w / 2, o.x + o.w / 2, -1.15];
        q.quad(CREAM, [l, o.lo, 0], [l, o.lo, z], [l, o.hi, z], [l, o.hi, 0], 0.8); q.quad(CREAM, [r, o.lo, z], [r, o.lo, 0], [r, o.hi, 0], [r, o.hi, z], 0.8);
        q.quad('#8d8577', [l, o.lo, 0], [r, o.lo, 0], [r, o.lo, z], [l, o.lo, z]);
        q.pane({ x: o.x, w: o.w, lo: o.lo, hi: o.hi }, z, DARK, 3, 1, 0.1, GLASS);
        q.flat(DARK, l, r, o.hi - 0.35, o.hi, z + 0.05);
        under(q, '#4a4039', [[l, z], [r, z], [r, 0.02], [l, 0.02]], o.hi - 0.01);
        for (const k of [-1, 1]) q.box(DARK, o.x + k * 0.34 - 0.07, o.x + k * 0.34 + 0.07, o.lo, o.hi, z, z + 0.08);
      }
      // ---- brass lines half-way between the axes, down to the pavement; lanterns on two of them
      const lines = Array.from({ length: n + 1 }, (_, i) => first - 2 + 4 * i).filter((s) => s > from + 0.5 && s < to - 0.5);
      q.detail(0.03, () => { for (const s of lines) { const mid = ring && s > 7 && s < 25; q.box(GOLD, s - 0.013, s + 0.013, mid ? STONE + 0.06 : 0.35, FOOT, 0, 0.03); } });
      if (ring) for (const s of [4.04, 28.04]) {
        q.limb(GOLD, [s - 0.55, 5.32, 0.16], [s + 0.55, 5.32, 0.16], 0.018, 0.018, 6);
        for (const k of [-0.56, 0.56]) q.ball(GOLD, [s + k, 5.32, 0.16], 0.035, 6);
        q.limb(GOLD, [s, 5.32, 0.03], [s, 5.32, 0.16], 0.02, 0.02, 6);
        // brass case with a stack of glass rods
        const [x0, x1, y0, y1, z0, z1] = [s - 0.2, s + 0.2, 6.05, 6.75, 0.1, 0.42];
        for (const y of [y0, y1]) q.box(GOLD, x0, x1, y - 0.03, y + 0.03, 0, z1, true);
        for (const x of [x0, x1 - 0.03]) for (const z of [z0, z1 - 0.03]) q.box(GOLD, x, x + 0.03, y0, y1, z, z + 0.03, true);
        for (let k = 0; k < 5; k++) q.limb('lamp#ffe3b0', [s - 0.13, y0 + 0.13 + k * 0.11, 0.26], [s + 0.13, y0 + 0.13 + k * 0.11, 0.26], 0.03, 0.03, 6);
      }
    });
    // ---- attic, one metre after the other
    const cells = Math.round((to - from) / 1);
    const at = (s: number): Pt2 => spot(a, b, s, ring ? swell(s) : 0);
    for (let i = 0; i < cells; i++) {
      const [s, t] = [from + (i * (to - from)) / cells, from + ((i + 1) * (to - from)) / cells];
      const m = (s + t) / 2;
      const k = axes.findIndex((x) => Math.abs(x - m) < 1);
      attic.push(at(s));
      face(p, at(s), at(t), i + f * 100, (q, l) => cell(q, i + f * 100, l, k < 0 || deep.includes(k)));
    }
    if (ring) under(p, DARK, [...Array.from({ length: 21 }, (_, i) => at(7.9 + i * 0.812)), spot(a, b, 24.14, -0.02), spot(a, b, 7.9, -0.02)], FOOT, 0.8);

    // ---- the corner that follows
    const c = CORNERS[f];
    c.slice(0, -1).forEach((u, i) => {
      const v = c[i + 1];
      const flat = i === 1 || i === c.length - 3;
      face(p, u, v, i * 5 + f * 60, (q, l) => {
        const X = i * 5 + f * 60;
        if (!flat) { stone(q, X, X + l, 0.2, FOOT, [], 1.2, i); return; }
        // stone by the ribs, dark strip, narrow stone by the front
        const [e, d] = [0.95, 0.68];
        const [s0, s1] = i === 1 ? [X + d, X + l - e] : [X + e, X + l - d];
        stone(q, X, s0, 0.2, FOOT, [], 1.2, i); stone(q, s1, X + l, 0.2, FOOT, [], 1.2, i + 1);
        strip(q, s0, s1, f * 2 + (i === 1 ? 0 : 1));
      });
      // attic over it: windows on the flat faces, bare ribs between
      attic.push(u);
      const m = flat ? 4 : 1;
      face(p, u, v, i * 5 + f * 60 + 500, (q, l) => {
        const X = i * 5 + f * 60 + 500;
        if (flat) for (let k = 0; k < m; k++) cell(q, X + (k * l) / m, l / m, true);
        else { q.flat(DARK, X, X + l, 23.9, 26.3, 0); if (l > 0.25) q.detail(0.05, () => q.box(DARK, X + l / 2 - 0.03, X + l / 2 + 0.03, 23.98, 26.2, 0, 0.02)); }
      });
    });
    // low railing round the ribs
    const [r0, r1] = [spot(c[1], c[2], Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) - 0.5, 0.45), spot(c[10], c[11], 0.5, 0.45)];
    const nose: Pt2 = [c[6][0] * 2.2 - (c[2][0] + c[10][0]) * 0.6, c[6][1] * 2.2 - (c[2][1] + c[10][1]) * 0.6];
    const o: Pt2[] = [spot(c[1], c[2], Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) - 0.5, 0.02), r0, nose, r1, spot(c[10], c[11], 0.5, 0.02)];
    o.slice(0, -1).forEach((u, i) => p.on(u, o[i + 1], (q, l) => { const k = Math.max(1, Math.round(l / 0.75)); for (let j = 0; j < k; j++) fret(q, (j * l) / k, ((j + 1) * l) / k, 0.2, 1.1, 0, false); }));
  });

  // ---- bands of the attic: foot, head and coping run round the whole house
  p.run(attic, [[-0.1, FOOT - 0.02], [0.02, FOOT - 0.02], [0.02, FOOT + 0.1], [0.07, FOOT + 0.14], [0.07, FOOT + 0.22], [0.03, FOOT + 0.24], [0.03, 23.9], [0.06, 23.92], [0.06, 23.98], [-0.05, 23.98]], DARK, true);
  p.run(attic, [[-0.05, 26.2], [0.05, 26.2], [0.05, 26.36], [0.1, 26.4], [0.1, 26.52], [0.05, 26.54], [0.05, 26.7], [0.14, 26.72], [0.14, TOP], [-0.3, TOP]], DARK, true);
  p.volume(attic, 26.6, TOP, '#9b9086', null);

  // ---- railing on top, brass frames across it on the lines of the fronts
  FRONTS.forEach(({ a, b, from, first, n }, f) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = (s: number, d = 0): Pt2 => spot(a, b, s, (f === 0 ? swell(s) : 0) - 0.12 + d);
    const steps = Math.round((L - from) / 1);
    for (let i = 0; i < steps; i++) p.on(at(from + (i * (L - from)) / steps), at(from + ((i + 1) * (L - from)) / steps), (q, l) => fret(q, 0, l, TOP, 0.98, 0));
    for (let i = 0; i <= n; i++) {
      const s = Math.max(from + 0.1, Math.min(L - 0.1, first - 2 + 4 * i));
      const [u, v] = [at(s), at(s, -0.62)];
      p.on(v, u, (q, l) => { for (const x of [0, l]) q.box(GOLD, x - 0.025, x + 0.025, TOP, TOP + 1.36, -0.025, 0.025, true); for (const y of [0.55, 0.98, 1.36]) q.box(y > 1 ? GOLD : RAIL, 0, l, TOP + y - 0.025, TOP + y + 0.02, -0.02, 0.02, true); });
    }
    const c = CORNERS[f];
    // the ribs are cut short by a straight stretch
    const o: Pt2[] = [at(L), spot(c[1], c[2], 0.05, -0.12), spot(c[1], c[2], Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) - 0.1, -0.12), spot(c[10], c[11], 0.1, -0.12), spot(c[10], c[11], Math.hypot(c[11][0] - c[10][0], c[11][1] - c[10][1]) - 0.05, -0.12)];
    const g = FRONTS[(f + 1) % 4];
    o.push(spot(g.a, g.b, g.from, -0.12));
    o.slice(0, -1).forEach((u, i) => p.on(u, o[i + 1], (q, l) => { const k = Math.max(1, Math.round(l)); for (let j = 0; j < k; j++) fret(q, (j * l) / k, ((j + 1) * l) / k, TOP, 0.98, 0); }));
  });

  porch(p);
  roofs(p);

  // ---- name of the house on the ribs of both corners on the Ring
  for (const f of [0, 3]) {
    const c = CORNERS[f];
    const [u, v] = [c[2], c[10]];
    const L = Math.hypot(v[0] - u[0], v[1] - u[1]);
    p.on(u, v, (q) => {
      const z = 0.42;
      word(q, '#efede6', 'Hilton', L / 2, 7.55, 0.58, z, 0.05);
      word(q, '#efede6', 'Vienna Plaza', L / 2, 7.08, 0.29, z, 0.04);
      for (const y of [7.02, 7.47]) q.box('metal#8f8a80', L / 2 - 1.0, L / 2 + 1.0, y - 0.02, y + 0.015, z - 0.05, z, true);
      for (const x of [-0.8, -0.27, 0.27, 0.8]) q.box('metal#8f8a80', L / 2 + x - 0.02, L / 2 + x + 0.02, 7.0, 7.48, -0.3, z - 0.02, true);
    });
  }

  const group = new THREE.Group();
  group.name = 'hilton-plaza';
  group.add(...meshes(p, data, 'context-1600'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

/** entrance on the Schottenring: porch roof hung from the wall, piers with gilded tube lamps, hall behind glass */
function porch(p: Part): void {
  const { a, b } = FRONTS[0];
  const [LIP, INK]: Mat[] = ['metal#b58f43', 'metal#34302f'];
  p.on(a, b, (q) => {
    // ---- fascia of dark panels between brass edges
    q.run(PORCH, [[-0.1, SOFFIT], [0, SOFFIT], [0, SOFFIT + 0.06], [-0.03, SOFFIT + 0.06], [-0.03, 6.8], [0, 6.8], [0, 6.86], [0.05, 6.88], [0.05, 6.96], [-0.3, 6.96]], [DARK, LIP, LIP, DARK, INK, DARK, LIP, DARK, DARK]);
    under(q, 'metal#4a3830', PORCH, SOFFIT + 0.005, 0.8);
    q.volume(PORCH, 6.9, 6.94, 'rub#a59d8e', null);
    PORCH.slice(0, -1).forEach((u, i) => q.on(u, PORCH[i + 1], (r, l) => r.detail(0.04, () => {
      const n = Math.max(1, Math.round(l / 1.6));
      for (let k = 0; k <= n; k++) r.box(LIP, (k * l) / n - 0.018, (k * l) / n + 0.018, SOFFIT, 6.86, -0.03, 0.012);
      // the panels next to the corners are finely ribbed
      if (l > 1) for (const [x0, x1] of [[0, l / n], [l - l / n, l]]) for (let x = x0 + 0.05; x < x1 - 0.03; x += 0.055) r.box('metal#4a4442', x, x + 0.025, SOFFIT + 0.09, 6.77, -0.03, -0.012);
      if (i === 2) return;
      if (i === 1) r.text(LIP, 'HILTON VIENNA PLAZA', l / 2, 6.38, 0.26, -0.03, 0.045, 6.6);
    })));
    // seams of the soffit, lamps let into it
    q.detail(0.03, () => { for (const z of [0.75, 1.5, 2.25]) q.quad(INK, [7.8, SOFFIT, z], [24.25, SOFFIT, z], [24.25, SOFFIT, z + 0.02], [7.8, SOFFIT, z + 0.02]); });
    for (let s = 9; s < 24; s += 2.35) for (const z of [1.1, 2.6]) q.quad('lamp#ffe2ae', [s - 0.09, SOFFIT - 0.004, z - 0.09], [s + 0.09, SOFFIT - 0.004, z - 0.09], [s + 0.09, SOFFIT - 0.004, z + 0.09], [s - 0.09, SOFFIT - 0.004, z + 0.09]);
    // struts from the wall to the front edge, floodlights at the ends
    for (const s of [8.04, 12.04, 16.04, 20.04, 24.04]) { const d = s > 12.7 && s < 19.3 ? 3.3 : 2.7; q.limb(DARK, [s, 8.72, 0.05], [s, 6.95, d], 0.055, 0.055, 8); q.box(DARK, s - 0.12, s + 0.12, 8.55, 8.88, 0, 0.09, true); q.box(DARK, s - 0.09, s + 0.09, 6.94, 7.04, d - 0.14, d + 0.12, true); }
    for (const s of [7.4, 24.75]) { q.box('#26282a', s - 0.17, s + 0.17, 6.98, 7.3, 0.12, 0.5, true); q.box(DARK, s - 0.03, s + 0.03, 6.9, 7.0, 0, 0.3, true); }

    // ---- hall: floor, ceiling, walls of granite and glass set back in steps
    const hall = HALL;
    q.volume(hall, 0.1, 0.22, '#8d7f74', null);
    under(q, '#6a4f42', [[8.7, 0], [23.3, 0], ...[...hall].reverse()], 5.9, 0.9);
    hall.slice(0, -1).forEach((u, i) => q.on(u, hall[i + 1], (r, l) => {
      if (l < 1.2) { r.flat(GRANITE, 0, l, 0.2, 5.9, 0, 0.85); return; }
      // glass in brass frames; the middle one holds the doors
      const doors = i === 4;
      const n = doors ? 4 : 1;
      r.flat(GRANITE, 0, l, 4.95, 5.9, 0, 0.9);
      for (let k = 0; k < n; k++) {
        const [x0, w] = [0.12 + (k * (l - 0.24)) / n, (l - 0.24) / n];
        r.flat('warm#7d6a4c', x0, x0 + w, 0.2, 4.95, -0.02);
        r.pane({ x: x0 + w / 2, w, lo: 0.21, hi: doors ? 2.75 : 4.95 }, 0.0, GOLD, doors ? 2 : 1, 1, 0.075, '#7d6a4c');
        if (doors) { r.pane({ x: x0 + w / 2, w, lo: 2.75, hi: 4.95 }, 0.0, GOLD, 1, 1, 0.06, '#7d6a4c'); for (const s of [-0.1, 0.1]) r.limb(GOLD, [x0 + w / 2 + s, 0.9, 0.09], [x0 + w / 2 + s, 1.7, 0.09], 0.018, 0.018, 6); }
      }
      for (const x of [0.06, l - 0.06]) r.box(GRANITE, x - 0.06, x + 0.06, 0.2, 4.95, -0.03, 0.08);
    }));
    // light under the hall's ceiling
    for (const s of [11.2, 14.0, 18.1, 20.9]) q.quad('lamp#ffdc9c', [s - 0.6, 5.89, -1.3], [s + 0.6, 5.89, -1.3], [s + 0.6, 5.89, -1.12], [s - 0.6, 5.89, -1.12]);

    // ---- piers on the line of the front, fluted by one deep step at each edge
    for (const s of [8.95, 12.04, 16.04, 20.04, 23.05]) {
      const w = s === 8.95 || s === 23.05 ? 0.25 : 0.55;
      q.box(GRANITE, s - w, s + w, 0.2, 5.9, -0.62, 0, true); q.box(GRANITE, s - w + 0.12, s + w - 0.12, 0.2, 5.9, 0, 0.1);
      q.box('#5d3b31', s - w - 0.03, s + w + 0.03, 0.2, 0.42, -0.65, 0.14, true);
    }
    for (const s of [8.04, 12.04, 16.04, 20.04, 24.04]) {
      const z = 0.34;
      q.limb('#241f1d', [s, 1.2, z], [s, 5.95, z], 0.035, 0.035, 8);
      for (const [y0, y1] of [[2.9, 3.62], [3.68, 4.42]]) { q.lathe('lamp#e9a94a', [[0.1, y0], [0.1, y1]], s, z, 14); q.lathe(LIP, [[0.0, y1 + 0.03], [0.112, y1 + 0.03], [0.112, y1 - 0.02], [0.1, y1 - 0.02]].reverse() as Pt2[], s, z, 14); }
      q.lathe(LIP, [[0.0, 2.86], [0.112, 2.86], [0.112, 2.91], [0.1, 2.91]], s, z, 14); q.ball(LIP, [s, 2.8, z], 0.05, 8);
      for (const y of [4.75, 5.05, 5.35]) q.lathe(LIP, [[0.05, y], [0.075, y + 0.02], [0.075, y + 0.05], [0.05, y + 0.07]], s, z, 12);
      for (const y of [1.5, 5.6]) q.limb(LIP, [s, y, 0.05], [s, y, z], 0.018, 0.018, 6);
    }

    // ---- brown awning over the door of the brasserie
    const [x0, x1, y0, y1, d] = [28.98, 31.1, 3.0, 3.86, 1.15];
    for (const k of [0, 1]) { const y = k * 0.012; const v: [V3, V3, V3, V3] = [[x0, y0 - y, d], [x1, y0 - y, d], [x1, y1 - y, 0], [x0, y1 - y, 0]]; if (k) q.quad('#4a352e', v[3], v[2], v[1], v[0], 0.8); else q.quad('#5e4439', ...v); }
    q.flat('#5e4439', x0, x1, y0 - 0.16, y0, d + 0.005); q.quad('#4a352e', [x1, y0 - 0.16, d], [x0, y0 - 0.16, d], [x0, y0, d], [x1, y0, d]);
    for (const x of [x0, x1]) for (const k of [0, 1]) { const t: V3[] = [[x, y0, d], [x, y1, 0], [x, y0, 0]]; q.tri('#533b32', t[0], t[k ? 2 : 1], t[k ? 1 : 2]); }
    for (const x of [x0 + 0.05, x1 - 0.05]) q.limb(DARK, [x, 2.92, 0.02], [x, y0 - 0.01, d - 0.04], 0.015, 0.015, 5);
  });
}

/** terrace, set-back storey behind glass, green metal roofs */
function roofs(p: Part): void {
  const [GREEN, EDGE]: Mat[] = ['seam#5f6f66', 'metal#59665f'];
  /** corners of the block on top: south, east, north, west */
  const C: Pt2[] = [[-395.42, -1028.87], [-375.71, -1042.9], [-392.21, -1066.22], [-411.92, -1052.2]];
  const mid = (k: number): [Pt2, Pt2] => { const [o, u, v] = [C[k], C[(k + 3) % 4], C[(k + 1) % 4]]; const n = (q: Pt2): Pt2 => { const l = Math.hypot(q[0] - o[0], q[1] - o[1]); return [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; }; return [n(u), n(v)]; };
  /** the block's outline grown by d */
  const out = (d: number): Pt2[] => C.map((o, k) => { const [u, v] = mid(k); return [o[0] - (u[0] + v[0]) * d, o[1] - (u[1] + v[1]) * d]; });
  const [E0, E1] = [out(6.35), out(4.3)];
  const eave = E0.map((o, k) => rounded([[...E0[(k + 3) % 4], 0], [...o, 2.4], [...E0[(k + 1) % 4], 0]], false, 0.6).slice(1, -1));
  const [Y0, Y1, Y2] = [28.62, 30.71, 31.45];
  // ---- lower slope with rounded corners, then the flat upper one
  const v = (q: Pt2, y: number): V3 => [q[0], y, q[1]];
  eave.forEach((g, k) => {
    p.curve(() => { for (let i = 0; i + 1 < g.length; i++) p.up(GREEN, v(g[i], Y0), v(g[i + 1], Y0), v(E1[k], Y1)); });
    const m = (k + 1) % 4;
    const [s, t] = [g[g.length - 1], eave[m][0]];
    p.up(GREEN, v(s, Y0), v(t, Y0), v(E1[m], Y1)); p.up(GREEN, v(s, Y0), v(E1[m], Y1), v(E1[k], Y1));
    p.up(GREEN, v(E1[k], Y1), v(E1[m], Y1), v(C[m], Y2)); p.up(GREEN, v(E1[k], Y1), v(C[m], Y2), v(C[k], Y2));
  });
  const ring = eave.flat();
  p.run(ring, [[-0.3, Y0 - 0.16], [0.16, Y0 - 0.16], [0.2, Y0 - 0.04], [0.16, Y0 + 0.03], [0, Y0 + 0.03]], EDGE, true);
  // ---- glazed storey below the eaves
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; face(p, a, b, i * 3 + 900, (q, l) => { const n = Math.max(1, Math.round(l / 1.3)); const X = i * 3 + 900; for (let k = 0; k < n; k++) q.pane({ x: X + ((k + 0.5) * l) / n, w: l / n, lo: TOP + 0.06, hi: Y0 - 0.14 }, -0.3, BROWN, 1, 1, 0.07, GLASS); q.box(BROWN, X, X + l, TOP, TOP + 0.08, -0.3, -0.18); }); });
  // pale dashes on the slopes: vents under the seams
  C.forEach((_, k) => { const [a, b] = [E1[k], E1[(k + 1) % 4]]; p.on(a, b, (q, l) => { for (let s = 2.1; s < l - 1; s += 3.95) q.box('metal#c3c8c3', s - 0.28, s + 0.28, Y1 + 0.12, Y1 + 0.24, -0.95, -0.8, true); q.box(EDGE, 0, l, Y1 - 0.03, Y1 + 0.05, -0.05, 0.05); }); });

  // ---- block on top with louvres, low hipped roof
  C.forEach((a, k) => p.on(a, C[(k + 1) % 4], (q, l) => {
    q.flat(EDGE, 0, l, Y2 - 0.1, 34.7, 0); q.box(EDGE, -0.12, l + 0.12, 34.6, 34.8, -0.1, 0.16, true);
    q.detail(0.08, () => { for (let s = 0.5; s < l; s += 1.0) q.box(EDGE, s - 0.03, s + 0.03, Y2, 34.6, 0, 0.05); });
    for (const s of [l * 0.22, l * 0.55, l * 0.8]) { q.box('#3d4642', s - 0.9, s + 0.9, 32.2, 33.9, 0, 0.03); q.detail(0.06, () => { for (let y = 32.28; y < 33.85; y += 0.13) q.box('metal#6d7a73', s - 0.85, s + 0.85, y, y + 0.06, 0.03, 0.08); }); }
  }));
  const [R0, R1]: Pt2[] = [[-391.08, -1043.69], [-396.54, -1051.41]];
  const [YE, YR] = [34.8, 36.89];
  p.up(GREEN, v(C[0], YE), v(C[1], YE), v(R0, YR)); p.up(GREEN, v(C[1], YE), v(C[2], YE), v(R1, YR)); p.up(GREEN, v(C[1], YE), v(R1, YR), v(R0, YR));
  p.up(GREEN, v(C[2], YE), v(C[3], YE), v(R1, YR)); p.up(GREEN, v(C[3], YE), v(C[0], YE), v(R0, YR)); p.up(GREEN, v(C[3], YE), v(R0, YR), v(R1, YR));
  for (const [s, t] of [[C[0], R0], [C[1], R0], [C[2], R1], [C[3], R1]] as Pt2[][]) p.limb(EDGE, v(s, YE + 0.02), v(t, YR + 0.02), 0.06, 0.06, 6);
  p.limb(EDGE, v(R0, YR + 0.02), v(R1, YR + 0.02), 0.07, 0.07, 6);
  /** roof height of the top block: lowest of the four planes */
  const hip = (x: number, z: number): number => Math.min(YR, ...C.map((a, k) => { const b = C[(k + 1) % 4]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const d = ((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l; const o = k % 2 ? R1 : R0; const e = ((o[0] - a[0]) * (b[1] - a[1]) - (o[1] - a[1]) * (b[0] - a[0])) / l; return YE + ((YR - YE) * d) / e; }));
  const ry = Math.atan2(C[0][1] - C[1][1], C[1][0] - C[0][0]);
  const put = (x: number, z: number, y: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); p.add(q, x, y, z, ry); };
  // hatches, vents, coolers and dishes as they lie in the orthophoto [px, py, width, depth, height, kind]
  const px = (x: number, y: number): Pt2 => [-400 + (x - 649) / 17.05, -1050 + (y - 700) / 17.05];
  for (const [u, w, a, b, h, kind] of [[740, 555, 1.7, 1.7, 0.9, 1], [818, 528, 0.9, 0.9, 0.5, 0], [710, 593, 1, 1, 0.5, 0], [842, 595, 1, 1, 0.5, 0], [642, 658, 1.9, 0.9, 0.6, 0], [832, 680, 2.4, 2, 0.9, 0], [870, 737, 1.9, 1.3, 0.7, 0], [818, 740, 0.7, 0.7, 0.5, 0], [925, 768, 1.7, 1.7, 0.9, 1], [832, 806, 1.3, 1.1, 0.6, 0], [716, 772, 2.8, 1.7, 0.8, 0], [625, 750, 3.4, 2.6, 1.2, 0], [546, 720, 0.9, 0.9, 0.5, 0], [634, 872, 1.3, 1.1, 0.6, 0], [672, 852, 0.8, 0.8, 0.5, 0], [716, 845, 0.8, 0.8, 0.5, 0], [716, 910, 1.7, 1.7, 0.9, 1], [740, 900, 1.2, 1.2, 0.6, 0], [725, 970, 1, 0.8, 0.5, 0], [864, 853, 0.8, 0.6, 0.4, 0], [912, 862, 1.1, 0.8, 0.5, 0]]) {
    const [x, z] = px(u, w);
    put(x, z, hip(x, z), (q) => {
      q.box(kind ? '#c9cac2' : '#8a7468', -a / 2, a / 2, -0.4, h, -b / 2, b / 2, true); q.box(EDGE, -a / 2 - 0.05, a / 2 + 0.05, h - 0.06, h, -b / 2 - 0.05, b / 2 + 0.05, true);
      if (kind) { q.lathe('#2e3335', [[0.6, h + 0.02], [0, h + 0.02]], 0, 0, 12); q.lathe('metal#8b9189', [[0.68, h], [0.68, h + 0.12], [0.6, h + 0.12], [0.6, h]], 0, 0, 16); }
      else for (let k = 0; k * 0.5 < b - 0.4; k++) q.box('#3b3230', -a / 2 + 0.12, a / 2 - 0.12, h, h + 0.02, -b / 2 + 0.15 + k * 0.5, -b / 2 + 0.42 + k * 0.5);
    });
  }
  for (const [u, w, a, b] of [[786, 690, 3, 1.9], [790, 716, 1.7, 1.3], [716, 760, 1.2, 0.9]]) { const [x, z] = px(u, w); put(x, z, hip(x, z), (q) => { q.box(EDGE, -a / 2, a / 2, -0.2, 0.26, -b / 2, b / 2, true); q.quad('glass#4d6a7a', [-a / 2 + 0.07, 0.27, b / 2 - 0.07], [a / 2 - 0.07, 0.27, b / 2 - 0.07], [a / 2 - 0.07, 0.27, -b / 2 + 0.07], [-a / 2 + 0.07, 0.27, -b / 2 + 0.07]); }); }
  for (const [u, w, r] of [[600, 742, 0.7], [654, 733, 0.65], [622, 772, 0.45], [612, 668, 0.5]]) { const [x, z] = px(u, w); put(x, z, hip(x, z) + (r > 0.6 ? 1.2 : 0.2), (q) => { q.limb('metal#9aa09b', [0, -0.4, 0], [0, 0.55, 0], 0.04, 0.04, 6); const t = new Part(); t.lathe('#dfe2de', [[0, 0], [r * 0.6, 0.06], [r, 0.2], [r * 0.97, 0.21], [r * 0.58, 0.09], [0, 0.03]], 0, 0, 16); q.add(t, 0, 0.6, 0.1, 0.4); }); }

  // ---- terrace: square white tables with chairs, plants in tubs along the railing
  for (const [u, w] of [[912, 392], [983, 490], [1060, 605], [1098, 660], [1178, 772], [815, 258], [268, 627], [622, 374], [362, 757], [432, 870], [474, 927], [512, 986], [546, 1036], [686, 1225], [935, 1060]]) { const [x, z] = px(u, w); put(x, z, TOP, (q) => {
    q.box('#e9e7e0', -0.55, 0.55, 0.71, 0.75, -0.55, 0.55, true); q.limb('metal#77736c', [0, 0, 0], [0, 0.71, 0], 0.035, 0.035, 8); q.lathe('metal#77736c', [[0.28, 0], [0.28, 0.03], [0.05, 0.05]], 0, 0, 12);
    for (const [u2, v2, t] of [[-0.85, 0, Math.PI / 2], [0.85, 0, -Math.PI / 2], [0, -0.85, 0], [0, 0.85, Math.PI]]) { const c = new Part(); c.box('#6b5b4b', -0.24, 0.24, 0.42, 0.47, -0.22, 0.24, true); c.box('#6b5b4b', -0.24, 0.24, 0.47, 0.86, -0.25, -0.2, true); for (const a of [-0.21, 0.21]) for (const b of [-0.2, 0.21]) c.box('metal#4b4641', a - 0.015, a + 0.015, 0, 0.43, b - 0.015, b + 0.015, true); q.add(c, u2, 0, v2, t + hash(u, w + u2) * 0.5 - 0.25); }
  }); }
  for (const [u, w] of [[873, 350], [958, 466], [1004, 522], [1030, 572], [1126, 690], [1158, 735], [335, 712], [414, 836], [452, 898], [493, 960], [530, 1012], [566, 1066], [450, 485], [510, 445], [568, 405], [655, 345], [708, 310]]) { const [x, z] = px(u, w); const r = 0.42 + 0.16 * hash(u, w); p.lathe('#6d655c', [[0.25, TOP], [0.33, TOP + 0.5], [0.28, TOP + 0.5]], x, z, 12); shrub(p, u % 2 ? '#4c6237' : '#5b7040', [x, TOP + 0.45 + r * 0.8, z], [r, r * 0.95, r]); }
}
