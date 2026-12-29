import type { Pt2 } from '../../types';
import type { Part, V3 } from '../heroes/iconicKit';
import type { Pieces, Place } from './plan';
import { STREETS } from './streets';

/** Things that several houses may have; what only one has lies with its street. */


/** glass roof of small panes in a steel lattice: a hipped body that leans back from the street */
function crystal(p: Part, { x0, x1, y, h, deep, m }: Place): void {
  const [z1, z0] = [-0.9, -0.9 - deep];
  const w = Math.min((x1 - x0) * 0.3, deep * 0.5);
  const [a, b, c, d]: V3[] = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  const [r, s]: V3[] = [[x0 + w, y + h, (z0 + z1) / 2], [x1 - w, y + h, (z0 + z1) / 2]];
  const mix = (u: V3, v: V3, t: number): V3 => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t];
  const face = (q0: V3, q1: V3, t1: V3, t0: V3) => {
    p.quad('sky#5c8d8c', q0, q1, t1, t0);
    const at = (u: number, v: number): V3 => mix(mix(q0, q1, u), mix(t0, t1, u), v);
    const long = Math.hypot(q1[0] - q0[0], q1[2] - q0[2]);
    // the lattice crosses in lozenges
    const n = Math.max(2, Math.round(h / 1.3)), k = Math.max(2, Math.round(long / 1.1));
    for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) for (const [u0, u1] of [[i, i + 1], [i + 1, i]]) p.limb(m, at(u0 / k, j / n), at(u1 / k, (j + 1) / n), 0.035, 0.035, 4);
    for (const v of [0, 1]) p.limb(m, at(0, v), at(1, v), 0.05, 0.05, 4);
    p.limb(m, q0, t0, 0.05, 0.05, 4);
  };
  face(a, b, s, r);
  face(b, c, s, s);
  face(c, d, r, s);
  face(d, a, r, r);
}

/** storey of dark glass on the roof behind a cage of steel bars, which cross in tall lozenges, lean inwards and end in points */
export function cage(p: Part, { x0, x1, y, h, deep, m }: Place): void {
  p.box('sky#33494b', x0, x1, y, y + h, -deep, 0.02, true);
  const [low, high] = [0.34, 0.12];
  const ring = (o: number): Pt2[] => [[x0 - o, -deep], [x0 - o, o], [x1 + o, o], [x1 + o, -deep]];
  const [foot, head] = [ring(low), ring(high)];
  for (let e = 0; e < 3; e++) {
    const long = Math.hypot(foot[e + 1][0] - foot[e][0], foot[e + 1][1] - foot[e][1]), n = Math.max(3, Math.round(long / 0.72)), rows = 5;
    const at = (i: number, j: number): V3 => {
      const [u, v] = [i / n, j / rows], x = (r: Pt2[], k: 0 | 1) => r[e][k] + (r[e + 1][k] - r[e][k]) * u;
      return [x(foot, 0) + (x(head, 0) - x(foot, 0)) * v, y - 0.3 + (h + 0.55) * v, x(foot, 1) + (x(head, 1) - x(foot, 1)) * v];
    };
    // each bar runs from the foot to the top; at the corners it goes on round the edge
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) for (const [a, b] of [[i, i + 1], [i + 1, i]]) p.limb(m, at(a, j), at(b, j + 1), 0.055, 0.055, 4);
    p.limb(m, at(0, 0), at(0, rows), 0.07, 0.07, 4);
    if (e === 2) p.limb(m, at(n, 0), at(n, rows), 0.07, 0.07, 4);
  }
}

export const PIECES: Pieces = Object.assign({ crystal, cage }, ...Object.values(STREETS).map((s) => s.pieces));
