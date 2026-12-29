import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import { area, type V3 } from '../../heroes/iconicKit';
import { groundHeight, landmarkLift } from '../../terrain';
import { ALONE, GARDEN, HIGH_KERB, LOW_KERB, NORTH, RAMP_FOOT, SHELF_STEPS, SOUTH } from './terracePlan';

/**
 * Lie of the land behind the choir, what is left of the bastion: promenade between two retaining walls, the priory's garden and yard above it. Heights of the model
 * (the street before the church lies at 0.2, that is 12.73 m over the datum of Vienna), from the city's laser ground model and laser scan (data.wien.gv.at, CC BY 4.0);
 * the garden's, which the ground model leaves out, from the scan and photographs. For the model and level.ts; nothing here draws.
 */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** value at t in a table of [t, value], t rising */
const table = (list: Pt2[], t: number): number => {
  const i = list.findIndex((q) => q[0] > t);
  if (i <= 0) return i ? list[list.length - 1][1] : list[0][1];
  const [a, b] = [list[i - 1], list[i]];
  return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
};

/** ground of the app at a place, in heights of the model: the street is drawn 0.2 above it, pavements 0.32 */
export function terrain(x: number, z: number): number {
  const lift = landmarkLift('dominikanerkirche');
  if (lift !== undefined) return groundHeight(x, z) - lift;
  const { rows, step } = ALONE;
  const [u, v] = [(x - ALONE.x) / step, (z - ALONE.z) / step];
  const [i, j] = [Math.max(0, Math.min(rows[0].length - 2, Math.floor(u))), Math.max(0, Math.min(rows.length - 2, Math.floor(v)))];
  return mix(mix(rows[j][i], rows[j][i + 1], u - i), mix(rows[j + 1][i], rows[j + 1][i + 1], u - i), v - j);
}

/** nearest place on a line of points and its distance */
export function nearest(line: Pt2[], x: number, z: number): { at: Pt2; d: number } {
  let [at, d]: [Pt2, number] = [line[0], Infinity];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const q: Pt2 = [ax + dx * t, az + dz * t];
    const e = Math.hypot(x - q[0], z - q[1]);
    if (e < d) [at, d] = [q, e];
  }
  return { at, d };
}

/** promenade and upper street, by z */
const PROM: Pt2[] = [[-381, -0.68], [-372, -0.48], [-366, -0.06], [-360, 0.13], [-354, 0.19], [-348, 0.3], [-342, 0.35], [-336, 0.38], [-324, 0.43], [-318, 0.42], [-312, 0.47], [-306, 0.57], [-292, 0.57], [-284, 0.67], [-276, 0.75], [-268, 0.77], [-262, 0.83], [-250, 0.89], [-244, 0.83], [-240, 0.67], [-236, 0.57], [-232, 0.44], [-228.5, 0.34], [-226.5, 0.27]];
/** promenade; towards the street above it runs out to that street's kerb */
export function upper(x: number, z: number): number {
  const { at, d } = nearest(HIGH_KERB, x, z);
  return mix(table(PROM, z), terrain(...at) + 0.32, smooth(1 - (d - 0.6) / 4));
}
/** pavement below the walls, level across */
export const lower = (x: number, z: number): number => terrain(...nearest(LOW_KERB, x, z).at) + 0.32;

/** metres up the drive along the priory's front */
const RISE: Pt2[] = [[0, -1.98], [2, -1.81], [4, -1.58], [6, -1.17], [8, -1.03], [10, -0.61], [12, -0.14], [14, 0.32], [15.4, 0.55], [16, 0.6]];
const along = (x: number, z: number) => (x - 680.67) * 0.515 - (z + 224.85) * 0.857;
export const drive = (x: number, z: number): number => mix(terrain(x, z) + 0.22, table(RISE, along(x, z)), smooth(nearest(RAMP_FOOT, x, z).d / 3.2));
export const yard = (_x: number, z: number): number => table([[-253, 0.87], [-245, 0.85], [-242, 0.76], [-237, 0.59], [-230, 0.55]], z);
export const BED = 0.22;
export const SHELF_Y = 2.42;
export const garden = (_x: number, z: number): number => table([[-264, 3.05], [-259, 2.88], [-254, 2.86]], z);

/** places on a line by the metre: where, which way out, how long */
export function walk(line: Pt2[]) {
  const s = [0];
  for (let i = 0; i + 1 < line.length; i++) s.push(s[i] + Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]));
  const len = s[s.length - 1];
  const at = (t: number, out = 0): Pt2 => {
    const i = Math.max(0, Math.min(line.length - 2, s.findIndex((v) => v > t) < 0 ? line.length - 2 : s.findIndex((v) => v > t) - 1));
    const [a, b, l] = [line[i], line[i + 1], s[i + 1] - s[i]];
    const k = (t - s[i]) / l;
    return [mix(a[0], b[0], k) - ((b[1] - a[1]) / l) * out, mix(a[1], b[1], k) + ((b[0] - a[0]) / l) * out];
  };
  /** metres at which a place lies */
  const on = (x: number, z: number): number => {
    let [best, d] = [0, Infinity];
    for (let i = 0; i + 1 < line.length; i++) { const { at: q, d: e } = nearest([line[i], line[i + 1]], x, z); if (e < d) [best, d] = [s[i] + Math.hypot(q[0] - line[i][0], q[1] - line[i][1]), e]; }
    return best;
  };
  return { len, s, at, on };
}

// ------------------------------------------------------------ steps

export interface Tread { ring: Pt2[]; y: number; rise: number }
type Edge = [left: Pt2, right: Pt2];
/** treads from one edge to another, y0 before the first and y1 on the last */
function flight([a, b]: Edge, [c, d]: Edge, n: number, y: (i: number) => number): Tread[] {
  const q = (u: Pt2, v: Pt2, t: number): Pt2 => [mix(u[0], v[0], t), mix(u[1], v[1], t)];
  return Array.from({ length: n }, (_, i) => ({ ring: [q(a, c, i / n), q(b, d, i / n), q(b, d, (i + 1) / n), q(a, c, (i + 1) / n)], y: y(i + 1), rise: y(i + 1) - y(i) }));
}
const S0: Edge = [[690.9, -222.19], [692.98, -220.8]], S1: Edge = [[692.61, -224.21], [694.5, -222.87]], S2: Edge = [[694.1, -226.24], [695.97, -224.9]], S3: Edge = [[695.44, -228.06], [697.32, -226.72]];
const N0: Edge = [[726.25, -272.17], [724.99, -272.62]], N1: Edge = [[724.53, -267.9], [723.29, -268.42]];
/** sixteen steps up from the south with a landing in the middle */
export function southStairs(): Tread[] {
  const [low, top] = [lower(692.9, -220.6), upper(696.6, -227.6)];
  const y = (i: number) => mix(low, top, i / 16);
  return [...flight(S0, S1, 8, y), { ring: [S1[0], S1[1], S2[1], S2[0]], y: y(9), rise: y(9) - y(8) }, ...flight(S2, S3, 7, (i) => y(i + 9))];
}
/** fourteen treads between the two walls in the north */
export function northStairs(): Tread[] {
  const [low, top] = [lower(725.9, -272.9), upper(723.9, -267.6)];
  return flight(N0, N1, 14, (i) => mix(low, top, i / 15));
}
/** the three steps from the shelf to the garden */
export function gardenSteps(): Tread[] {
  const [, b, c] = SHELF_STEPS;
  const l = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const [nx, nz] = [-(c[1] - b[1]) / l, (c[0] - b[0]) / l];
  const p = (q: Pt2, d: number): Pt2 => [q[0] + nx * d, q[1] + nz * d];
  return flight([p(b, 0.66), p(c, 0.66)], [b, c], 2, (i) => mix(SHELF_Y, garden(...b), i / 3));
}

// ------------------------------------------------------------ tops of the walls

/** upper edge of the concrete beam on the retaining wall, by metres from its south end; it follows the steps at both ends */
export function southTop(): (t: number) => number {
  const w = walk(SOUTH);
  const [a, b, c] = [w.on(694.6, -222.7), w.on(696.05, -224.8), w.on(697.4, -226.6)];
  const d = w.on(724.7, -267.5);
  const [low, end] = [lower(...w.at(0)), lower(...w.at(w.len))];
  const up = (t: number) => upper(...w.at(t, -0.5));
  const [ta, tc] = [w.on(693.18, -220.46), up(c)];
  const mid = mix(low, tc, 0.53);
  return (t) => 0.2 + (t < a ? mix(low, mid, (t - ta) / (a - ta)) : t < b ? mid : t < c ? mix(mid, tc, (t - b) / (c - b)) : t < d ? up(t) : mix(up(d), end, (t - d) / (w.len - d)));
}
export const northTop = (): ((t: number) => number) => { const w = walk(NORTH); return (t) => 0.2 + upper(...w.at(t, -0.3)); };
/** the garden wall and its piers, by metres from its south end */
export const GARDEN_CAP = 4.1, PIER_CAP = 5.25;
export function piers(): number[] {
  const w = walk(GARDEN);
  const s0 = w.on(715.7, -255.8);
  return [0.3, ...Array.from({ length: 13 }, (_, i) => s0 + (i - 1) * 3.11).filter((s) => s > 1.6 && s < w.len - 1.2), w.len - 0.32];
}

// ------------------------------------------------------------ paving

function half(ring: Pt2[], axis: 0 | 1, at: number, above: boolean): Pt2[] {
  const cut: Pt2[] = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const [ia, ib] = above ? [a[axis] >= at, b[axis] >= at] : [a[axis] <= at, b[axis] <= at];
    if (ia) cut.push(a);
    if (ia !== ib) { const t = (at - a[axis]) / (b[axis] - a[axis]); cut.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); }
  });
  return cut;
}
const TILE = 2;
/** three corners after three: a paving cut into squares, at the height h of each corner; only squares that begin within `box` */
export function tiles(rings: Pt2[][], h: (x: number, z: number) => number, [bx0, bz0, bx1, bz1]: number[] = [-Infinity, -Infinity, Infinity, Infinity]): V3[] {
  const t: V3[] = [];
  for (const ring of rings) {
    const xs = ring.map((q) => q[0]);
    for (let x = TILE * Math.floor(Math.min(...xs) / TILE); x < Math.max(...xs); x += TILE) {
      if (x < bx0 || x >= bx1) continue;
      const strip = half(half(ring, 0, x, true), 0, x + TILE, false);
      if (strip.length < 3) continue;
      const zs = strip.map((q) => q[1]);
      for (let z = TILE * Math.floor(Math.min(...zs) / TILE); z < Math.max(...zs); z += TILE) {
        if (z < bz0 || z >= bz1) continue;
        const cell = half(half(strip, 1, z, true), 1, z + TILE, false).filter((q, i, all) => { const o = all[(i + 1) % all.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.004; });
        if (cell.length < 3 || Math.abs(area(cell)) < 0.003) continue;
        const pts = area(cell) > 0 ? cell : [...cell].reverse();
        for (const i of earcut(pts.flat())) t.push([pts[i][0], h(...pts[i]), pts[i][1]]);
      }
    }
  }
  return t;
}
