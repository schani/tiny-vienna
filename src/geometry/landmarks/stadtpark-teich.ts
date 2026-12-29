import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, offset, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { duck, jet, reeds } from './stadtpark-teich/life';
import json from './stadtpark-teich/plan.json';
import info from './stadtpark-teich.json';
import { barField, fence, sloped } from './water/banks';
import { blob, bush } from './water/green';
import { liftOf, settle, settled } from './water/lift';
import { along, between, noise, within } from './water/plan';
import { sheet } from './water/sheet';

/**
 * Pond of the Stadtpark with its island, and the brook that leaves it to the north under two footbridges. Shore, island and bridges from the
 * city's survey (data.wien.gv.at, CC BY 4.0), the edge of flat stones, grasses, colours and fountains from photographs and the air photograph.
 */
const PLAN = json as unknown as { axis: Pt2[]; edge: Pt2[][]; level: number[]; ring: Pt2[]; island: Pt2[]; decks: Pt2[][] };
const [MULCH, GRASS, STONE, IRON]: Mat[] = ['#7d5f4b', '#7b8f52', '#b3ada2', '#6b8a5a'];
const level = (x: number, z: number) => between(PLAN.level, along(PLAN.axis, x, z));
const TROUGH: Mat = '#9b968a';
const BROOK = 58;
/** the shore runs from the water up to the lawn, which the app draws from here on */
const EDGE = 1.0;

function shore(p: Part) {
  const r = PLAN.ring;
  const n = r.length;
  const turn = r.reduce((s, a, i) => { const b = r[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? -1 : 1;
  const [out, low] = [offset(r, turn * (EDGE + 0.12), true), offset(r, turn * -0.5, true)];
  r.forEach((a, i) => {
    const j = (i + 1) % n;
    const [b, c, d, e, f] = [r[j], out[j], out[i], low[i], low[j]];
    const [ya, yb] = [level(...a) + 0.07, level(...b) + 0.07];
    const m = noise(Math.round(a[0] / 9), Math.round(a[1] / 9)) > 0.42 && a[1] > 55 ? MULCH : GRASS;
    p.up(m, [a[0], ya, a[1]], [b[0], yb, b[1]], [c[0], 0.2, c[1]]);
    p.up(m, [a[0], ya, a[1]], [c[0], 0.2, c[1]], [d[0], 0.2, d[1]]);
    // bed, seen as a dark rim through the water's edge
    p.up('#4b4a35', [a[0], ya, a[1]], [b[0], yb, b[1]], [f[0], yb - 0.5, f[1]]);
    p.up('#4b4a35', [a[0], ya, a[1]], [f[0], yb - 0.5, f[1]], [e[0], ya - 0.5, e[1]]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // the brook runs in a trough of concrete
    if (a[1] < BROOK && b[1] < BROOK) {
      const k = (o: Pt2, q: Pt2, s: number): Pt2 => [o[0] + (q[0] - o[0]) * s, o[1] + (q[1] - o[1]) * s];
      const [u, v] = [k(a, d, 0.55), k(b, c, 0.55)];
      p.up(TROUGH, [e[0], ya - 0.3, e[1]], [f[0], yb - 0.3, f[1]], [v[0], 0.18, v[1]]);
      p.up(TROUGH, [e[0], ya - 0.3, e[1]], [v[0], 0.18, v[1]], [u[0], 0.18, u[1]]);
      return;
    }
    // flat stones set side by side, some missing
    for (let t = 0; t < l - 0.3;) {
      const w = Math.min(l - t, 0.5 + 0.7 * noise(a[0] + t, a[1]));
      if (noise(a[1] + t, a[0]) > (a[1] > 60 ? 0.16 : 0.5)) {
        const at = (s: number, o: number): Pt2 => [a[0] + ((b[0] - a[0]) * s) / l + ((d[0] - a[0]) * o) / EDGE, a[1] + ((b[1] - a[1]) * s) / l + ((d[1] - a[1]) * o) / EDGE];
        const k = 0.34 + 0.22 * noise(t, a[0]);
        const o = [at(t + 0.03, -0.12 - 0.08 * noise(t, 1)), at(t + w - 0.03, -0.1), at(t + w - 0.06, k), at(t + 0.05, k * 0.9)];
        p.volume(o, ya - 0.14, ya + 0.03 + 0.05 * noise(t, 2), STONE, STONE);
      }
      t += w;
    }
  });
}
function island(p: Part) {
  const r = PLAN.island;
  const y = PLAN.level[0];
  const c: Pt2 = [r.reduce((s, q) => s + q[0] / r.length, 0), r.reduce((s, q) => s + q[1] / r.length, 0)];
  const ring = (k: number, h: number): V3[] => r.map(([x, z], i) => [c[0] + (x - c[0]) * k, h + 0.06 * noise(i, k), c[1] + (z - c[1]) * k]);
  const rows = [ring(1.06, y - 0.4), ring(0.97, y + 0.14), ring(0.72, y + 0.42), ring(0.35, y + 0.58)];
  for (let j = 0; j < 3; j++) r.forEach((_, i) => {
    const k = (i + 1) % r.length;
    p.up(j ? GRASS : MULCH, rows[j][i], rows[j][k], rows[j + 1][k]);
    p.up(j ? GRASS : MULCH, rows[j][i], rows[j + 1][k], rows[j + 1][i]);
  });
  sloped(p, [rows[3]], GRASS);
  r.forEach(([x, z], i) => {
    if (noise(i, 3) > 0.45) p.ball(STONE, [x, y + 0.03, z], [0.3 + 0.2 * noise(i, 4), 0.16, 0.26], 6);
    if (noise(i, 5) > 0.3) bush(p, c[0] + (x - c[0]) * (0.72 + 0.2 * noise(i, 8)), y + 0.15, c[1] + (z - c[1]) * (0.72 + 0.2 * noise(i, 8)), 0.75 + 0.7 * noise(i, 6), 1 + 1.3 * noise(i, 7), 300, undefined, 0.27);
  });
}
/** slim bars with a knob and a collar on each, as on the Elfriede-Gerstl-Steg */
const beadField: typeof barField = (iron, solid, a, b, m, last) => {
  barField(iron, solid, a, b, m, last, 1.05, 0.15);
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.15));
  for (let i = 1; i < n; i++) {
    const at = (y: number): V3 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n + y, a[2] + ((b[2] - a[2]) * i) / n];
    for (const y of [0.34, 0.8]) solid.limb(m, at(y), at(y + 0.07), 0.026, 0.026, 4);
  }
};
/** slabs across the brook on green plate girders, between iron railings */
function steg(p: Part, iron: Part, ring: Pt2[]) {
  const [a, b, c] = ring;
  const [u, v] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])];
  // the longer side of each survey rectangle runs along the path, except where the bridge is wider than long
  const mid: Pt2 = [(ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2];
  const [q, thin] = [new Part(), new Part()];
  const [L, W] = [Math.max(u, v) + 0.6, Math.min(u, v)];
  const dir: Pt2 = u > v ? [(b[0] - a[0]) / u, (b[1] - a[1]) / u] : [(c[0] - b[0]) / v, (c[1] - b[1]) / v];
  const n = Math.round(L / 0.16);
  for (let i = 0; i < n; i++) q.box(i % 3 ? '#b5aea1' : '#aaa396', -L / 2 + (i * L) / n, -L / 2 + ((i + 1) * L) / n - 0.012, 0.19, 0.26, -W / 2, W / 2, true, 0.94 + 0.1 * noise(i, W));
  for (const s of [-1, 0, 1]) q.box(IRON, -L / 2, L / 2, -0.16, 0.19, s * (W / 2 - 0.14) - 0.07, s * (W / 2 - 0.14) + 0.07, true);
  // flange and stiffeners of the plate girders
  for (const s of [-1, 1]) {
    for (const y of [-0.17, 0.14]) q.box(IRON, -L / 2, L / 2, y, y + 0.03, s * (W / 2 - 0.07) - 0.08, s * (W / 2 - 0.07) + 0.08, true);
    for (let x = -L / 2 + 0.6; x < L / 2; x += 0.9) q.box(IRON, x - 0.02, x + 0.02, -0.14, 0.14, s * (W / 2 - 0.04) - 0.04, s * (W / 2 - 0.04) + 0.04, true);
  }
  for (const s of [-1, 1]) q.box('#a39c8f', s * (L / 2 - 0.2) - 0.35, s * (L / 2 - 0.2) + 0.35, -1.6, 0.16, -W / 2, W / 2, true);
  for (const s of [-1, 1]) fence(q, thin, [[-L / 2, 0.26, s * (W / 2 - 0.08)], [L / 2, 0.26, s * (W / 2 - 0.08)]], { pace: 20, field: 1.9, kerb: 0, stone: IRON, metal: '#6d7f6a', draw: beadField, piers: false });
  const ry = Math.atan2(-dir[1], dir[0]);
  p.add(q, mid[0], 0, mid[1], ry);
  iron.add(thin, mid[0], 0, mid[1], ry);
}

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge, 0.2);
  const [solid, iron] = [new Part(), new Part()];
  shore(solid);
  island(solid);
  for (const d of PLAN.decks) steg(solid, iron, d);
  const y = PLAN.level[0];
  // tall grasses on the west shore, lower ones here and there
  const r = PLAN.ring;
  const bank = offset(r, (r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? -1 : 1) * 1.15, true);
  r.forEach(([x, z], i) => {
    const b = r[(i + 1) % r.length];
    // beside the trough of the brook, at the pond's very edge
    if (z < 62 ? noise(i, 11) > 0.6 : noise(i, 11) > 0.86) z < 62 ? PLAN.decks.some((d) => d.some((q) => Math.hypot(q[0] - bank[i][0], q[1] - bank[i][1]) < 2.2) || within(bank[i][0], bank[i][1], d)) || reeds(iron, bank[i][0], 0.12, bank[i][1], 0.55, 0.85, 60, i) : reeds(iron, (x + b[0]) / 2, level(x, z) - 0.05, (z + b[1]) / 2, 0.75, 1.5, 70, i);
  });
  for (const [x, z, h] of [[724.2, 128.8, 2], [725.6, 126.8, 2.2], [727.2, 124.9, 2.3], [729.1, 123.1, 2.4], [731.1, 121.7, 2.3], [733.2, 120.4, 2.1], [735.2, 119.2, 1.9], [771.2, 152, 1.8], [749.8, 91, 1.7]]) {
    blob(solid, '#5f6f42', [x, y + h * 0.26, z], [0.95, h * 0.36, 0.95]);
    reeds(iron, x, y + 0.02, z, 1.3, h, 420, x);
  };
  // where the bed is steep a little cascade of rocks feeds the pond from the east
  for (let i = 0; i < 11; i++) solid.ball(STONE, [769.6 + i * 0.68, 0 + 0.05 * i, 140.6 + 0.9 * (noise(i, 1) - 0.5)], [0.42 + 0.3 * noise(i, 2), 0.24 + 0.14 * noise(i, 3), 0.36], 6);
  const [drake, hen] = [duck(true), duck(false)];
  const pond = r.filter((q) => q[1] > 70);
  for (let i = 0, k = 0; k < 17 && i < 200; i++) {
    const [x, z] = [722 + 58 * noise(i, 21), 74 + 92 * noise(i, 22)];
    if (!within(x, z, pond) || within(x, z, offset(PLAN.island, 2, true)) || r.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.4)) continue;
    // they keep in pairs
    solid.add(k % 2 ? drake : hen, x, y, z, noise(i, 23) * 6.3);
    solid.add(k % 3 ? hen : drake, x + 0.8, y, z + 0.5, noise(i, 23) * 6.3 + 0.4);
    k++;
  }
  for (let k = 0; k < 4; k++) jet(solid, [741, y, 152], [Math.cos(0.7 + (k * Math.PI) / 2), Math.sin(0.7 + (k * Math.PI) / 2)], 1.9, 3.4, k);
  jet(solid, [757.4, y, 121], [-0.45, 0.9], 2.6, 9.5, 9);
  jet(solid, [757.4, y, 121], [-0.45, 0.9], 2.1, 7.5, 12);
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true));
  group.add(settle(sheet({ rings: [r, PLAN.island], y: level, deep: '#40552f', shore: '#59653c', reach: 2.5, lively: 0.12, cell: 9 }), lift));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
