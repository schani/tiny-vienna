import type * as THREE from 'three';
import type { Pt2 } from '../types';
import type { Corners, Frame } from './growing';
import type { Sheet } from './facadeSheets';

/**
 * The corners of houses. No mason ever made a sharp one: plaster is drawn round it, and wear does the rest. Walls stop a hand's
 * breadth before a corner; what is left is a quarter of a column that carries all the mouldings of the walls round it, as solid stone.
 */

export interface Bend {
  /** metres by which both walls are shorter */
  cut: number;
  /** middle of the round, and its radius */
  c: Pt2;
  r: number;
  /** directions the two walls face, and the angle between them */
  n0: Pt2;
  n1: Pt2;
  turn: number;
}

const hash = (x: number, z: number) => Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;

/** Rounds of a clockwise ring by the point they replace; `drawn`: whether an edge has a wall of its own there. */
export function bendsOf(ring: Pt2[], drawn: (edge: number) => boolean, radius = 0.16): Array<Bend | null> {
  const n = ring.length;
  const vec = ring.map((p, i): [number, number, number] => {
    const q = ring[(i + 1) % n], [x, z] = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(x, z) || 1;
    return [x / l, z / l, l];
  });
  return ring.map((p, i) => {
    const e = (i + n - 1) % n;
    const [a, b] = [vec[e], vec[i]];
    if (!drawn(e) || !drawn(i)) return null;
    const cross = a[0] * b[1] - a[1] * b[0], dot = a[0] * b[0] + a[1] * b[1];
    const turn = Math.atan2(cross, dot);
    if (turn < 0.3 || turn > 2.5) return null;
    const r = Math.min(radius * (0.75 + 0.6 * hash(p[0], p[1])), (0.35 * Math.min(a[2], b[2])) / Math.tan(turn / 2));
    if (r < 0.03) return null;
    const [n0, n1]: Pt2[] = [[a[1], -a[0]], [b[1], -b[0]]];
    const k = r / (1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return { cut: r * Math.tan(turn / 2), c: [p[0] - (n0[0] + n1[0]) * k, p[1] - (n0[1] + n1[1]) * k], r, n0, n1, turn };
  });
}

/** direction at the share `t` of the way round */
export function around({ n0, n1, turn }: Bend, t: number): Pt2 {
  const [a, b] = [Math.sin((1 - t) * turn) / Math.sin(turn), Math.sin(t * turn) / Math.sin(turn)];
  return [n0[0] * a + n1[0] * b, n0[1] * a + n1[1] * b];
}
export const stepsOf = (b: Bend, r = b.r) => Math.max(2, Math.min(7, Math.ceil(b.turn / (r > 0.4 ? 0.26 : 0.36))));

/** what a wall shows from `y0` to `y1` */
export interface Zone {
  mb: Corners;
  sheet: Sheet;
  y0: number;
  y1: number;
  /** texture coordinate at `y0`, metres for one more, and the number of the wall's first column */
  v0: number;
  vScale: number;
  u: number;
  col: THREE.Color;
}

/** The round itself, storey by storey. */
export function addRound(b: Bend, zone: Zone, building: number, tongue = false): void {
  const { mb, sheet, y0, vScale, u, col } = zone;
  const y1 = zone.y1;
  if (y1 - y0 < 0.1) return;
  const [cols, rows, perUnit] = sheet.grid;
  const storey = vScale / perUnit;
  const v = (y: number) => zone.v0 + (y - y0) / vScale;
  const uAt = (Math.floor(u * cols + 1e-3) + sheet.pier) / cols;
  // heights and how far the wall stands out there
  const line: Array<[number, number]> = [];
  const first = Math.floor(zone.v0 * perUnit + 1e-4), last = Math.ceil(v(y1) * perUnit - 1e-4);
  for (let s = first; s < last; s++) {
    const row = rows < 2 ? 0 : rows < 3 ? ((s % 2) + 2) % 2 : s < 0 || s > 90 ? 3 : s < 2 ? s : 2 + (s % 2);
    const foot = y0 + (s / perUnit - zone.v0) * vScale;
    const blank = s > 190;
    for (const [at, out] of blank ? ([[0, 0], [1, 0]] as Array<[number, number]>) : sheet.profile[row]) line.push([foot + at * storey, out]);
  }
  const cut: Array<[number, number]> = [];
  line.forEach(([y, out], i) => {
    const before = line[i - 1];
    if (before && before[0] < y0 && y >= y0 && y > before[0]) cut.push([y0, before[1] + ((out - before[1]) * (y0 - before[0])) / (y - before[0])]);
    if (y >= y0 && y <= y1) cut.push([y, out]);
    if (before && before[0] < y1 && y > y1) cut.push([y1, before[1] + ((out - before[1]) * (y1 - before[0])) / (y - before[0])]);
  });
  // plain stretches are cut like the walls beside them
  const steps = stepsOf(b);
  mb.frame = { w: 0, h: storey, x: 0, z: 0, dx: 0, dz: 0, lo: 0, hi: 0 };
  const put = (d: Pt2, out: number, y: number, nx: number, ny: number, nz: number) => mb.add(b.c[0] + d[0] * (b.r + out), y, b.c[1] + d[1] * (b.r + out), nx, ny, nz, uAt, v(y), col.r, col.g, col.b, building + 1);
  for (let i = 0; i + 1 < cut.length; i++) {
    const [[ya, oa], [yb, ob]] = [cut[i], cut[i + 1]];
    const l = Math.hypot(yb - ya, ob - oa);
    if (l < 0.002) continue;
    const [side, up] = [(yb - ya) / l, (oa - ob) / l];
    for (let k = 0; k < steps; k++) {
      const [d, e] = [around(b, k / steps), around(b, (k + 1) / steps)];
      const [n, m]: [number, number, number][] = [[d[0] * side, up, d[1] * side], [e[0] * side, up, e[1] * side]];
      put(d, oa, ya, ...n);
      put(d, ob, yb, ...n);
      put(e, ob, yb, ...m);
      put(d, oa, ya, ...n);
      put(e, ob, yb, ...m);
      put(e, oa, ya, ...m);
    }
    // where mouldings begin, a face towards the wall
    if (Math.max(oa, ob) > 0.012)
      for (const [t, s] of [[0, 1], [1, -1]]) {
        const d = around(b, t), f: [number, number, number] = [d[1] * s, 0, -d[0] * s];
        const q: Array<[number, number]> = s > 0 ? [[0, ya], [0, yb], [ob, yb], [0, ya], [ob, yb], [oa, ya]] : [[0, ya], [ob, yb], [0, yb], [0, ya], [oa, ya], [ob, yb]];
        for (const [o, y] of q) put(d, o, y, ...f);
      }
  }
  // a tongue behind each wall: where one ends a finger's breadth early, beside a shop window, one would see through the joint
  if (tongue) for (const [t, s] of [[0, 1], [1, -1]]) {
    const d = around(b, t), [x, z] = [b.c[0] + d[0] * (b.r - 0.015), b.c[1] + d[1] * (b.r - 0.015)];
    const far: Pt2 = [x + d[1] * s * 0.06, z - d[0] * s * 0.06], [p, q]: Pt2[] = s > 0 ? [far, [x, z]] : [[x, z], far];
    for (const [w, y] of [[p, y0], [p, y1], [q, y1], [p, y0], [q, y1], [q, y0]] as Array<[Pt2, number]>) mb.add(w[0], y, w[1], d[0], 0, d[1], uAt, v(y), col.r, col.g, col.b, building + 1);
  }
  mb.frame = null;
}

/** a stretch of wall hidden behind something that stands before it, between two heights */
export interface Screen { a: number; b: number; y0: number; y1: number }

/** For every edge: how far its plane goes on before its start and after its end. */
export function reachOf(ring: Pt2[]): Array<[number, number]> {
  const n = ring.length;
  const vec = ring.map((p, i) => [ring[(i + 1) % n][0] - p[0], ring[(i + 1) % n][1] - p[1]]);
  const len = vec.map(([x, z]) => Math.hypot(x, z));
  const straight = (i: number, j: number) => {
    const l = len[i] * len[j];
    return l < 1e-6 || (vec[i][0] * vec[j][0] + vec[i][1] * vec[j][1]) / l > 0.9985;
  };
  return ring.map((_, e) => {
    let before = 0, after = 0;
    for (let k = 1, i = e; k < n; k++) {
      const j = (i + n - 1) % n;
      if (!straight(j, i)) break;
      before += len[j];
      i = j;
    }
    for (let k = 1, i = e; k < n; k++) {
      const j = (i + 1) % n;
      if (!straight(i, j)) break;
      after += len[j];
      i = j;
    }
    return [before, after];
  });
}

/** the frame of a wall from `p` to `q`, whose windows may stand from `lo` to `hi` metres along it */
export const frameOf = (p: Pt2, q: Pt2, w: number, h: number, lo: number, hi: number): Frame => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return { w, h, x: p[0], z: p[1], dx: (q[0] - p[0]) / L, dz: (q[1] - p[1]) / L, lo, hi };
};
