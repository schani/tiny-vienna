import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, offset, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { dryBank, EDGE, islandRows } from './stadtpark-teich/ground';
import { reeds } from './stadtpark-teich/life';
import json from './stadtpark-teich/plan.json';
import info from './stadtpark-teich.json';
import { barField, fence, sloped } from './water/banks';
import { Coat, furnished } from './water/coat';
import { blob } from './water/green';
import { shrubs, type Shrub } from './water/shrubs';
import { liftOf, settle, settled } from './water/lift';
import { along, between, noise, within } from './water/plan';
import { sheet } from './water/sheet';

/**
 * Pond of the Stadtpark with its island, and the brook that leaves it to the north under two footbridges. Shore, island and bridges from the
 * city's survey (data.wien.gv.at, CC BY 4.0), the edge of flat stones, grasses, colours and fountains from photographs and the air photograph.
 */
const PLAN = json as unknown as { axis: Pt2[]; edge: Pt2[][]; level: number[]; ring: Pt2[]; island: Pt2[]; decks: Pt2[][]; rim?: number[][] };
const [STONE, IRON]: Mat[] = ['#b3ada2', '#6b8a5a'];
const level = (x: number, z: number) => between(PLAN.level, along(PLAN.axis, x, z));
const TROUGH: Mat = '#9b968a';
const BROOK = 58;

function shore(p: Part, coat: Coat) {
  const r = PLAN.ring;
  const n = r.length;
  const turn = r.reduce((s, a, i) => { const b = r[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? -1 : 1;
  const [out, low] = [dryBank(r), offset(r, turn * -0.5, true)];
  r.forEach((a, i) => {
    const j = (i + 1) % n;
    const [b, c, d, e, f] = [r[j], out[j], out[i], low[i], low[j]];
    const [ya, yb] = [level(...a) + 0.07, level(...b) + 0.07];
    // Under the footbridges the bank receives little light. The
    // unshaded stretches have the same turf as the surrounding park.
    const shade = PLAN.decks.some((deck) => within((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, deck));
    const m = shade || (a[1] > 55 && noise(Math.round(a[0] / 9), Math.round(a[1] / 9)) > 0.42) ? 'soil' : 'grass';
    coat.up(m, [a[0], ya, a[1]], [b[0], yb, b[1]], [c[0], 0.2, c[1]]);
    coat.up(m, [a[0], ya, a[1]], [c[0], 0.2, c[1]], [d[0], 0.2, d[1]]);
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
      // Loose stones embedded in the exposed bank beyond the trough.
      // Barycentric points on a-c-d keep them seated even at tight turns.
      for (let t = 0.1 + 0.54 * noise(i, 31); t < l; t += 0.24 + 0.64 * noise(i, t)) {
        const s = 0.64 + 0.24 * noise(t, i), w = 0.035 + 0.065 * noise(i + t, 32);
        const [x, z] = k(a, k(d, c, t / l), s);
        p.ball(noise(i, t) > 0.55 ? '#8d8475' : '#aaa08d', [x, ya + (0.2 - ya) * s, z], [w, w * 0.62, w * 0.78], 5);
      }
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
function island(p: Part, coat: Coat): Shrub[] {
  const green: Shrub[] = [];
  const r = PLAN.island;
  const { y, c, rows } = islandRows(r, PLAN.level[0]);
  for (let j = 0; j < 3; j++) r.forEach((_, i) => {
    const k = (i + 1) % r.length;
    coat.up(j ? 'grass' : 'soil', rows[j][i], rows[j][k], rows[j + 1][k]);
    coat.up(j ? 'grass' : 'soil', rows[j][i], rows[j + 1][k], rows[j + 1][i]);
  });
  sloped(coat, [rows[3]], 'grass');
  r.forEach(([x, z], i) => {
    if (noise(i, 3) > 0.45) p.ball(STONE, [x, y + 0.03, z], [0.3 + 0.2 * noise(i, 4), 0.16, 0.26], 6);
    if (noise(i, 5) > 0.3) green.push({ x: c[0] + (x - c[0]) * (0.72 + 0.2 * noise(i, 8)), y: y + 0.15, z: c[1] + (z - c[1]) * (0.72 + 0.2 * noise(i, 8)), r: 0.75 + 0.7 * noise(i, 6), h: 1 + 1.3 * noise(i, 7) });
  });
  return green;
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

/** Leaves trapped against the stones and reeds. A folded blade dips
 * into the surface at the stem and curves back down at its tip. */
function wrack(p: Part, ring: Pt2[], bank: Pt2[]) {
  const colours = ['#958039', '#68502b', '#919235', '#674323', '#7a692e'];
  p.detail(0.04, () => ring.forEach(([x, z], i) => {
    if (z < 63 || noise(i, 33) > 0.46) return;
    const [nx, nz] = ring[(i + 1) % ring.length];
    const length = Math.hypot(nx - x, nz - z);
    for (let j = 0; j < Math.min(6, Math.floor(length / 0.19)); j++) {
      const seed = 13 * i + j, t = 0.27 + 0.17 * j / length;
      const d = 0.14 + 0.56 * noise(seed, 77) ** 2;
      const u = x + (nx - x) * t + (x - bank[i][0]) * d;
      const v = z + (nz - z) * t + (z - bank[i][1]) * d;
      if (!within(u, v, ring)) continue;
      const a = noise(seed, 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const r = 0.036 + 0.035 * noise(seed, 49), y = level(u, v);
      const at = (f: number, w: number, h: number): V3 =>
        [u + r * (c * f - s * w), y + h, v + r * (s * f + c * w)];
      const stem = at(-1, 0, -0.001), tip = at(1, 0, 0.002), mid = at(-0.2, 0, 0.008);
      const tone = colours[seed % colours.length];
      for (const side of [-1, 1]) {
        const a = at(-0.48, side * 0.37, 0.003), b = at(0.18, side * 0.43, 0.004);
        p.tri(tone, stem, mid, a, 0.64);
        p.tri(tone, a, mid, b, side > 0 ? 0.91 : 0.72);
        p.tri(tone, mid, tip, b);
      }
    }
  }));
}

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge, 0.2);
  const [solid, iron] = [new Part(), new Part()];
  const [stones, coat] = [new Part(), new Coat(lift, PLAN.axis, () => false)];
  shore(solid, coat);
  // Ground cut by the brook ends above the sloping bank. Close the
  // exposed soil down past the lowest waterline at every street height.
  for (const [x, z, u, v, h] of PLAN.rim ?? []) {
    const a: V3 = [x, h, z], b: V3 = [u, h, v], c: V3 = [u, -1.4, v], d: V3 = [x, -1.4, z];
    solid.quad('#77624a', a, b, c, d);
    solid.quad('#77624a', d, c, b, a);
  }
  const green = island(solid, coat);
  for (const d of PLAN.decks) steg(solid, iron, d);
  const y = PLAN.level[0];
  // tall grasses on the west shore, lower ones here and there
  const r = PLAN.ring;
  const bank = offset(r, (r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? -1 : 1) * 1.15, true);
  wrack(iron, r, bank);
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
  group.add(...coat.finish(stones, furnished(data)));
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true), ...shrubs(green, lift));
  group.add(settle(sheet({ rings: [r, PLAN.island], y: level, cell: 9 }), lift));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
