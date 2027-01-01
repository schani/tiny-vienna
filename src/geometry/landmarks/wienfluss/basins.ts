import { boulders } from './channel';
import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Vine } from '../water/creepers';
import type { Shrub } from '../water/shrubs';
import { flat3, noise, type Plan } from '../water/plan';
import { BACK, POOL, SILL } from './ground';
import { arcade } from './promenade';

/**
 * Along the promenades below the portal: the fountain with three spouts on the left bank and the planted basin across from it, the arcade
 * with its trellis, creepers over the river wall, rocks in the bed. From photographs in reference/landmarks/wienfluss (portal-a, portal-bed4).
 */
const GRANITE: Mat = '#c4bbab', BRONZE: Mat = '#5f8f80', WET: Mat = '#4a463c';
/** round bollard with a flat dome, as big as a table */
function bollard(p: Part, x: number, y: number, z: number, r: number, foot: number) {
  p.lathe(GRANITE, [[r * 0.72, foot], [r * 0.86, foot + 0.12], [r * 0.86, y - 0.34], [r, y - 0.28], [r, y], [r * 0.92, y + 0.06], [r * 0.84, y + 0.08], [r * 0.7, y + 0.24], [r * 0.4, y + 0.36], [0, y + 0.4]], x, z, 16);
}

export function basins(p: Part, green: Shrub[], vines: Vine[]) {
  // water between the curved back wall and the sill over the river
  const [y, top] = [POOL, -2.05];
  const ring: Pt2[] = [SILL[0], ...BACK, SILL[1]];
  p.curve(() => { for (let i = 1; i + 1 < ring.length; i++) p.up('#3d4433', [ring[0][0], y, ring[0][1]], [ring[i][0], y, ring[i][1]], [ring[i + 1][0], y, ring[i + 1][1]]); });
  const long = [0];
  BACK.forEach((a, i) => { if (i) long.push(long[i - 1] + Math.hypot(a[0] - BACK[i - 1][0], a[1] - BACK[i - 1][1])); });
  const L = long[long.length - 1];
  for (let i = 0; i + 1 < BACK.length; i++) p.on(BACK[i], BACK[i + 1], (q, l) => {
    q.quad('ashlar#c4bbab', [0, y - 0.3, 0], [l, y - 0.3, 0], [l, top, 0], [0, top, 0]);
    q.box(GRANITE, -0.02, l + 0.02, top, top + 0.2, -0.55, 0.08, true);
    q.box(GRANITE, -0.02, l + 0.02, top - 0.34, top - 0.27, 0, 0.035);
  });
  const at = (s: number): [Pt2, Pt2] => {
    const i = Math.max(1, long.findIndex((v) => v >= s));
    const k = (s - long[i - 1]) / (long[i] - long[i - 1]);
    const [a, b] = [BACK[i - 1], BACK[i]];
    const l = long[i] - long[i - 1];
    return [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]];
  };
  // three spouts under a crust of lime, dark and wet, a thread of water before each
  for (const s of [0.33, 0.52, 0.71]) {
    const [[x, z], [u, v]] = at(L * s);
    const q = new Part();
    for (let k = 0; k < 13; k++) {
      const t = k / 12;
      q.ball(k % 3 ? WET : '#6f695b', [(noise(k, s) - 0.5) * 0.2, top - 0.02 - t * 1.6, 0.06 + 0.05 * Math.sin(t * 3)], [0.14 + 0.1 * t + 0.05 * noise(s, k), 0.13, 0.13 + 0.1 * t], 5);
    }
    q.quad('#cfdcdb', [-0.05, y, 0.42], [0.05, y, 0.42], [0.03, top - 0.16, 0.26], [-0.03, top - 0.16, 0.26]);
    p.add(q, x, 0, z, Math.atan2(u, v));
  }
  for (const s of [0.13, 0.92]) {
    const [[x, z], [u, v]] = at(L * s);
    bollard(p, x + u * 0.12, top + 0.28, z + v * 0.12, 0.52, -3.4);
  }
  // sill over the river wall with five ornaments of bronze below it
  p.on(...SILL, (q, l) => {
    q.box(GRANITE, 0, l, -3.95, -3.42, -0.55, 0.1, true);
    q.box(GRANITE, -0.05, l + 0.05, -3.42, -3.24, -0.62, 0.22, true);
    for (let i = 0; i < 5; i++) {
      const x = (l * (i + 0.5)) / 5;
      const o = new Part();
      o.ball(BRONZE, [0, -3.62, 0.2], [0.17, 0.15, 0.12], 7);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++) o.limb(BRONZE, [s * (0.1 + k * 0.15), -3.58 - 0.02 * k, 0.17], [s * (0.27 + k * 0.15), -3.74 + 0.05 * (k % 2), 0.13], 0.07 - k * 0.01, 0.03, 5);
        o.limb(BRONZE, [s * 0.1, -3.66, 0.16], [s * 0.72, -3.52, 0.12], 0.05, 0.025, 5);
      }
      q.add(o, x, 0, 0);
    }
    for (const x of [-0.45, l + 0.45]) q.box(GRANITE, x - 0.45, x + 0.45, -4.4, -2.5, -0.7, 0.12, true);
  });
  // across the river: a low basin full of creepers between two bollards
  const [a, b]: Pt2[] = [[688.6, 359.2], [679.7, 370]];
  bollard(p, a[0] + 0.7, -1.75, a[1] - 1, 0.82, -3.2);
  bollard(p, b[0] - 0.9, -1.75, b[1] + 1, 0.82, -3.2);
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15;
    green.push({ x: a[0] + (b[0] - a[0]) * t + 1.1 * Math.sin(Math.PI * t) * noise(i, 1), y: -2.75, z: a[1] + (b[1] - a[1]) * t + 0.7 * Math.sin(Math.PI * t) * noise(i, 1), r: 0.62 + 0.25 * noise(i, 3), h: 0.75 });
  }
  vines.push({ a: [678.9, -2.5, 370.1], b: [688.6, -2.5, 358.1], out: [-0.77, -0.63], drop: 1.5, top: true });
}

/** arcade below the balustrade of the left bank, where the wall is straight */
export const arcadeLine = (p: Part) => arcade(p, [675.45, 326.8], [707.35, 286.9], -3.25, 0.22);

/** planted boxes on the river wall: their creepers hang down to the bed */
export function boxes(plan: Plan, green: Shrub[], vines: Vine[]) {
  for (const [kind, ring, ...holes] of plan.floors) {
    if (kind !== 2 || holes.length) continue;
    const r = flat3(ring);
    const c: V3 = [0, 1, 2].map((k) => r.reduce((s, q) => s + q[k] / r.length, 0)) as V3;
    const wide = Math.max(...r.map((q) => Math.hypot(q[0] - c[0], q[2] - c[2])));
    if (wide > 2.6 || wide < 0.7 || c[0] < 690) continue;
    // the river is where the axis is
    let [x, z, best] = [0, 0, 1e9];
    for (const q of plan.axis) { const d = Math.hypot(q[0] - c[0], q[1] - c[2]); if (d < best) [x, z, best] = [q[0], q[1], d]; }
    const i = plan.axis.findIndex((q) => q[0] === x && q[1] === z);
    const [s, e] = [plan.axis[Math.max(0, i - 1)], plan.axis[Math.min(plan.axis.length - 1, i + 1)]];
    const l = Math.hypot(e[0] - s[0], e[1] - s[1]);
    const d: Pt2 = [(e[0] - s[0]) / l, (e[1] - s[1]) / l];
    const side = Math.sign((x - c[0]) * -d[1] + (z - c[2]) * d[0]) || 1;
    const o: Pt2 = [-d[1] * side, d[0] * side];
    // the wall's edge: the corner of the box that lies farthest towards the river
    const far = Math.max(...r.map((q) => (q[0] - c[0]) * o[0] + (q[2] - c[2]) * o[1]));
    const y = Math.max(...r.map((q) => q[1]));
    const m: Pt2 = [c[0] + o[0] * (far + 0.12), c[2] + o[1] * (far + 0.12)];
    vines.push({ a: [m[0] - d[0] * 1.2, y + 0.15, m[1] - d[1] * 1.2], b: [m[0] + d[0] * 1.2, y + 0.15, m[1] + d[1] * 1.2], out: o, drop: 1.6 + 2.4 * noise(c[0], c[2]) });
    for (const k of [-0.6, 0.6]) green.push({ x: c[0] + d[0] * k, y: y - 0.1, z: c[2] + d[1] * k, r: 0.6, h: 0.6 });
  }
}

/** rocks that break the current where the bed was made natural again */
export function rocks(p: Part, water: (x: number, z: number) => number) {
  for (const { x, z, r, seed } of boulders) {
    const y = water(x, z), n = 11, lean = noise(seed, 52) - 0.5;
    const h = r * (0.36 + 0.29 * noise(seed, 51));
    const stone = ['#776e5d', '#696357', '#807868', '#696a5e'][seed % 4];
    const row = (width: number, high: number): V3[] => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI + seed;
      const s = r * width * (0.81 + 0.27 * noise(seed, i));
      const t = Math.max(0, high);
      return [x + Math.cos(a) * s + lean * r * t * 0.6,
        y + h * high + t * r * (0.1 * Math.sin(a) + 0.08 * (noise(seed, i + 23) - 0.5)),
        z + Math.sin(a) * s * 0.82 - t * r * 0.08];
    });
    const top: V3 = [x + lean * r * 0.6, y + h, z - 0.08 * r];
    p.curve(() => {
      let a = row(0.78, -1.4);
      for (const [width, high, paint, light] of [
        [1, 0.04, '#35382a', 0.7], [0.98, 0.24, '#464736', 0.85],
        [0.91, 0.53, stone, 0.68], [0.69, 0.83, stone, 0.92], [0.34, 0.96, stone, 1],
      ] as const) {
        const b = row(width, high);
        a.forEach((q, i) => { const j = (i + 1) % n; p.quad(paint, a[j], q, b[i], b[j], light * (0.93 + 0.12 * noise(i, seed))); });
        a = b;
      }
      a.forEach((q, i) => p.up(stone, q, a[(i + 1) % n], top));
    });
  }
}
