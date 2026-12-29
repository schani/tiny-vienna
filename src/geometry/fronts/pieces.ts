import type { Pt2 } from '../../types';
import { statue } from '../heroes/eastKit';
import { type Mat, type Part, type V3 } from '../heroes/iconicKit';
import { shield } from '../landmarks/arkaden/house';
import { bracket } from '../landmarks/palais-ephrussi/kit';

/** Things that only one house has. They stand on the plane z = 0 of its front. */
export interface Place { x0: number; x1: number; y: number; h: number; deep: number; m: Mat }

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

/** baroque niche with a saint under a small copper roof */
function niche(p: Part, { x0: x, y, m }: Place): void {
  const [w, h] = [0.5, 2.5];
  p.box(m, x - w - 0.1, x + w + 0.1, y - 0.25, y, 0, 0.42);
  bracket(p, m, x, y - 0.85, y - 0.25, 0, 0.36, 0.6);
  p.box('#6f675a', x - w, x + w, y, y + h, 0, 0.03);
  for (const s of [-1, 1]) p.box(m, x + s * w - 0.09, x + s * w + 0.09, y, y + h, 0, 0.3);
  statue(p, '#a79c89', x, y + 0.15, 0.24, 1.75, 1);
  p.lathe('metal#6f9484', [[0.66, y + h], [0.62, y + h + 0.1], [0.46, y + h + 0.32], [0.2, y + h + 0.5], [0.06, y + h + 0.56], [0.1, y + h + 0.7], [0, y + h + 0.82]], x, 0.02, 12, -Math.PI / 2, Math.PI / 2);
}

/** the bee of the savings bank */
function bee(p: Part, { x0: x, y, m }: Place): void {
  const z = 0.16;
  p.ball(m, [x, y - 0.22, z], [0.2, 0.34, 0.14], 10);
  for (let i = 0; i < 3; i++) p.box(m, x - 0.21 + i * 0.03, x + 0.21 - i * 0.03, y - 0.16 - i * 0.13, y - 0.11 - i * 0.13, z, z + 0.16);
  p.ball(m, [x, y + 0.2, z], [0.17, 0.17, 0.14], 9);
  p.ball(m, [x, y + 0.44, z], [0.12, 0.11, 0.1], 8);
  for (const s of [-1, 1]) {
    p.ball(m, [x + s * 0.42, y + 0.18, z - 0.03], [0.34, 0.13, 0.04], 10);
    p.ball(m, [x + s * 0.34, y - 0.06, z - 0.03], [0.24, 0.1, 0.04], 9);
    p.limb(m, [x + s * 0.05, y + 0.52, z], [x + s * 0.2, y + 0.68, z], 0.02, 0.015, 5);
    for (const [u, v] of [[0.36, 0.42], [0.44, -0.24], [0.32, -0.5]]) p.limb(m, [x + s * 0.12, y + v * 0.4 + 0.05, z], [x + s * u, y + v, z], 0.025, 0.018, 5);
  }
}

/** tower of the house of E. Braun & Co. on its cut corner: arch with an eagle, clock between urns, dark ribbed dome */
function braun(p: Part, { x0: x, y, m }: Place): void {
  const wall = '#e2dbca', half = 2.3, deep = 4.6;
  const rim = (r: number): Pt2[] => [[x - r, r - half], [x + r, r - half], [x + r, -half - r], [x - r, -half - r]];
  const cz = -half;
  // sheet metal closes the roof round its foot
  p.box('metal#8b9290', x - 2.7, x + 2.7, y - 0.3, y + 3.0, -6.4, -1.4, true);
  // stage with the arch
  p.box(wall, x - half, x + half, y, y + 4.2, -deep, 0, true);
  for (const s of [-1, 1]) { p.box(m, x + s * 1.95 - 0.28, x + s * 1.95 + 0.28, y, y + 3.5, 0, 0.12); statue(p, m, x + s * 1.75, y + 0.05, 0.42, 1.9, s + 2); }
  p.arc(m, x, y + 1.9, 1.15, 1.45, 0, 0.16, 0, Math.PI, 16);
  for (const s of [-1, 1]) p.box(m, x + s * 1.3 - 0.15, x + s * 1.3 + 0.15, y, y + 1.9, 0, 0.14);
  shield(p, m, x, y + 2.35, 0.05, 1.6, 0.9);
  const ring = rim(half);
  p.run(ring, [[0, y + 3.5], [0.1, y + 3.52], [0.1, y + 4.0], [0.2, y + 4.05], [0.36, y + 4.2], [0.62, y + 4.32], [0.62, y + 4.5], [-0.8, y + 4.62]], m, true);
  p.text('metal#b08a3a', 'GENERALI', x, y + 3.62, 0.32, 0.1, 0.04, 6.6, true);
  // clock storey, narrower, with cut corners
  const y2 = y + 4.55, r2 = 1.75, c = 0.55;
  const cut: Pt2[] = [[x - r2 + c, cz + r2], [x + r2 - c, cz + r2], [x + r2, cz + r2 - c], [x + r2, cz - r2 + c], [x + r2 - c, cz - r2], [x - r2 + c, cz - r2], [x - r2, cz - r2 + c], [x - r2, cz + r2 - c]];
  p.run(cut, [[0.1, y2], [0.1, y2 + 0.35], [0, y2 + 0.42], [0, y2 + 2.75], [0.12, y2 + 2.85], [0.3, y2 + 3.02], [0.3, y2 + 3.15], [-0.5, y2 + 3.25]], wall, true);
  for (let i = 0; i < 4; i++) {
    p.on([x + (i === 0 ? -1.2 : i === 1 ? r2 : i === 2 ? 1.2 : -r2), cz + (i === 0 ? r2 : i === 1 ? 1.2 : i === 2 ? -r2 : -1.2)], [x + (i === 0 ? 1.2 : i === 1 ? r2 : i === 2 ? -1.2 : -r2), cz + (i === 0 ? r2 : i === 1 ? -1.2 : i === 2 ? -r2 : 1.2)], (q, l) => {
      const [u, v] = [l / 2, y2 + 1.55];
      q.arc(m, u, v, 0.78, 0.98, 0, 0.14, 0, Math.PI * 2, 24);
      q.arc('#5d7a80', u, v, 0, 0.78, 0, 0.05, 0, Math.PI * 2, 24);
      for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; q.box('#efe8d6', u + Math.sin(a) * 0.64 - 0.03, u + Math.sin(a) * 0.64 + 0.03, v + Math.cos(a) * 0.64 - 0.05, v + Math.cos(a) * 0.64 + 0.05, 0.05, 0.06); }
      q.prism('#efe8d6', [[u - 0.03, v], [u + 0.03, v], [u + 0.015, v + 0.6], [u - 0.015, v + 0.6]], 0.06, 0.08);
      q.prism('#efe8d6', [[u, v - 0.04], [u + 0.42, v + 0.12], [u + 0.4, v + 0.16], [u - 0.02, v + 0.04]], 0.06, 0.08);
    });
  }
  for (const s of [-1, 1]) p.urn('#56585a', x + s * 1.95, y2 + 0.05, cz + 1.95, 1.15);
  // dome in eight ribbed segments, eagles at its foot
  const y3 = y2 + 3.2;
  p.lathe('metal#3c4044', [[1.72, y3], [1.72, y3 + 0.5], [1.66, y3 + 1.1], [1.45, y3 + 1.75], [1.1, y3 + 2.3], [0.62, y3 + 2.7], [0.4, y3 + 2.8]], x, cz, 24);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (Math.PI / 4); const o: Pt2[] = [[1.74, 0], [1.74, 0.5], [1.68, 1.1], [1.47, 1.75], [1.12, 2.3], [0.62, 2.72]]; for (let k = 0; k + 1 < o.length; k++) p.limb('metal#9aa0a0', [x + Math.sin(a) * o[k][0], y3 + o[k][1], cz + Math.cos(a) * o[k][0]], [x + Math.sin(a) * o[k + 1][0], y3 + o[k + 1][1], cz + Math.cos(a) * o[k + 1][0]], 0.07, 0.07, 5); }
  p.lathe('metal#4a4e52', [[0.42, y3 + 2.78], [0.42, y3 + 3.0], [0.24, y3 + 3.1], [0.34, y3 + 3.35], [0.2, y3 + 3.55], [0.05, y3 + 3.65], [0.05, y3 + 4.3], [0, y3 + 4.35]], x, cz, 12);
  const gold = 'metal#d8ab3c';
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2), [u, v] = [Math.sin(a), Math.cos(a)], at = (o: number, up: number, out: number): V3 => [x + v * o + u * out, y3 + up, cz - u * o + v * out];
    p.limb(gold, at(0, 0.1, 1.78), at(0, 0.62, 1.92), 0.13, 0.09, 7);
    p.ball(gold, at(0, 0.74, 1.98), 0.08, 7);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.limb(gold, at(s * 0.06, 0.5, 1.84), at(s * (0.62 - k * 0.08), 0.85 - k * 0.2, 1.72), 0.06, 0.02, 5);
  }
}

export const PIECES: Record<string, (p: Part, at: Place) => void> = { crystal, cage, niche, bee, braun };
