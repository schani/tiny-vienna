import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { COPPER, GRANITE, IRON, L, STONE, vase } from './members';
import { LINK, P0, P1, WING, Z0, Z3 } from './sides';
import { lid } from './roofs';

/**
 * What stands on the ground: the great steps of both fronts, stairs of the side doors, the open areas behind their balustrades and the two
 * stone porches at the corners. The parts run on below the street, which falls by about two metres from one corner to the other.
 */

const LOW = -2.2;
const TREAD = '#c3b9a8';

/** steps that go round three sides of a landing, x0..x1, front of the landing at z, n risers down to the street */
function flight(p: Part, x0: number, x1: number, z0: number, z: number, top: number, n: number, sides: boolean, run = 0.34) {
  // front of the landing itself
  p.on([x0, z], [x1, z], (q, l) => q.flat(TREAD, 0, l, top - 0.15, top + 0.005, 0.02, 0.86));
  for (let i = 0; i < n + 6; i++) {
    const y = top - 0.15 * (i + 1);
    const e = sides ? run * (i + 1) : 0;
    const f = z + run * (i + 1);
    // the street hides the lowest ones; only the first n are given their full tread
    const ring: Pt2[] = [[x0 - e, z0], [x0 - e, f], [x1 + e, f], [x1 + e, z0]];
    lid(p, i % 3 ? TREAD : '#bfb5a4', ring, y);
    for (const [a, b] of [[ring[0], ring[1]], [ring[1], ring[2]], [ring[2], ring[3]]]) p.on(a, b, (q, l) => {
      q.flat(TREAD, 0, l, y - 0.15, y - 0.04, 0, 0.86);
      q.quad(TREAD, [0, y - 0.04, 0], [l, y - 0.04, 0], [l, y, 0.03], [0, y, 0.03]);
      q.quad(TREAD, [0, y, 0.03], [l, y, 0.03], [l, y, -0.02], [0, y, -0.02]);
    });
  }
}

/** stone balustrade that guards an open area, on a path */
function guard(p: Part, path: Pt2[], y0: number, y1: number, bed = LOW) {
  p.run(path, [[0.2, bed], [0.2, y0 - 0.1], [0.16, y0], [-0.16, y0], [-0.2, y0 - 0.1], [-0.2, bed]], STONE);
  p.run(path, [[0.14, y1 - 0.17], [0.19, y1 - 0.1], [0.19, y1], [-0.19, y1], [-0.19, y1 - 0.1], [-0.14, y1 - 0.17], [0.14, y1 - 0.17]], STONE);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 2.7));
    // the short pieces of a rounded end have posts only at every third corner
    if (l < 1.2) {
      const post = i % 3 === 1;
      if (post) q.box(STONE, -0.2, 0.2, y0, y1 - 0.1, -0.17, 0.17, true);
      for (let k = 0; k < 3; k++) if (k || !post) vase(q, STONE, ((k + 0.25) * l) / 3 + 0.06, 0, y0, y1 - 0.17, 0.095);
      return;
    }
    for (let j = 0; j <= n; j++) {
      const x = (j * l) / n;
      q.box(STONE, x - 0.24, x + 0.24, y0, y1 - 0.1, -0.17, 0.17, true);
      if (j === n) break;
      const c = Math.max(1, Math.round((l / n - 0.5) / 0.27));
      for (let k = 0; k < c; k++) vase(q, STONE, x + 0.25 + ((k + 0.5) * (l / n - 0.5)) / c, 0, y0, y1 - 0.17, 0.095);
    }
  });
  // the far side of the balusters
  for (let i = path.length - 1; i > 0; i--) p.on(path[i], path[i - 1], (q, l) => { const c = Math.round(l / 0.27); for (let k = 0; k < c; k += 1) q.detail(0.1, () => q.flat('#cfc8ba', (k + 0.5) * (l / c) - 0.05, (k + 0.5) * (l / c) + 0.05, y0, y1 - 0.17, 0.0)); });
}

/** porch of stone with an arch on three sides, before the door of a pavilion; drawn with the pavilion's wall at z = 0 */
function porch(): Part {
  const p = new Part();
  const [w, d, h] = [3.6, 4.5, 7.1];
  const front: Pt2[] = [[-w, 0], [-w, d], [w, d], [w, 0]];
  const arches: [number, number, number][] = [[1.25, 4.4, 2.6], [1.9, 4.2, 0], [1.25, 4.4, 0]];
  front.slice(0, -1).forEach((a, i) => p.on(a, front[i + 1], (q, l) => {
    const [r, spring] = arches[i];
    const x = l / 2;
    const o: Win = { x, w: 2 * r, lo: LOW, hi: spring + r, arch: true };
    q.wall(STONE, 0, l, LOW, h, [o], 0, 0.55);
    q.box(GRANITE, 0, x - r, LOW, 0.95, 0, 0.12); q.box(GRANITE, x + r, l, LOW, 0.95, 0, 0.12);
    q.arc(STONE, x, spring, r, r + 0.3, 0, 0.08, 0, Math.PI, 16);
    q.arc(STONE, x, spring, r + 0.3, r + 0.4, 0, 0.14, 0, Math.PI, 16);
    q.prism(STONE, [[x - 0.14, spring + r - 0.05], [x + 0.14, spring + r - 0.05], [x + 0.2, spring + r + 0.6], [x - 0.2, spring + r + 0.6]], 0, 0.26);
    for (const s of [-1, 1]) q.box(STONE, s > 0 ? x + r : 0, s > 0 ? l : x - r, spring - 0.18, spring, 0, 0.13);
    // flat strips at the corners
    for (const c of [0.38, l - 0.38]) { q.box(STONE, c - 0.32, c + 0.32, 0.95, 6.1, 0, 0.1); q.box(STONE, c - 0.38, c + 0.38, 5.95, 6.15, 0, 0.17); }
    // inner face
    q.on([l, -0.55], [0, -0.55], (b) => b.wall('#d8d1c3', 0, l, LOW, h, [{ ...o, x: l - x }], 0, 0.001));
  }));
  p.run(front, [[0.02, 6.18], [0.05, 6.2], [0.05, 6.5], [0.1, 6.55], [0.02, 6.6], [0.02, 7.0], [0.12, 7.1], [0.14, 7.2], [0.42, 7.26], [0.44, 7.45], [0.5, 7.6], [-0.1, 7.66]], STONE);
  lid(p, COPPER, [[-w - 0.1, 0], [-w - 0.1, d + 0.1], [w + 0.1, d + 0.1], [w + 0.1, 0]], 7.65);
  p.quad(STONE, [-w, 6.9, 0], [w, 6.9, 0], [w, 6.9, d], [-w, 6.9, d], 0.8);
  p.limb(IRON, [0, 6.9, 2.2], [0, 5.9, 2.2], 0.02, 0.02, 4);
  p.lathe('glow#f1e6cf', [[0, 5.3], [0.2, 5.38], [0.26, 5.6], [0.2, 5.82], [0.05, 5.9]], 0, 2.2, 8);
  // landing with steps in the arch
  lid(p, '#b9ae9b', [[-w + 0.5, 0], [-w + 0.5, 1.6], [w - 0.5, 1.6], [w - 0.5, 0]], L.plinth - 0.1);
  flight(p, -1.9, 1.9, 1.5, 1.6, L.plinth - 0.1, 10, false, 0.3);
  return p;
}

/** stairs between the pedestals of a side door, with a rail */
function doorstep(): Part {
  const p = new Part();
  lid(p, '#b9ae9b', [[-1.95, -0.7], [-1.95, 1.1], [1.95, 1.1], [1.95, -0.7]], L.plinth - 0.1);
  flight(p, -1.95, 1.95, 0, 1.1, L.plinth - 0.1, 10, false, 0.3);
  for (const s of [-1, 1]) {
    p.box(STONE, s * 2.15 - 0.2, s * 2.15 + 0.2, LOW, L.plinth, 0.3, 1.5, true);
    p.limb(IRON, [s * 1.9, 2.7, 1.1], [s * 1.9, 1.1, 4.1], 0.025, 0.025, 5);
    p.limb(IRON, [s * 1.9, 1.7, 1.1], [s * 1.9, 2.7, 1.1], 0.02, 0.02, 4);
    p.limb(IRON, [s * 1.9, 0, 4.1], [s * 1.9, 1.1, 4.1], 0.02, 0.02, 4);
  }
  return p;
}

/** everything that rests on the ground */
export function base(): Part {
  const p = new Part();
  // steps of the Ring front and of the one on the Börseplatz
  for (const [z, ry] of [[0, 0], [-96.3, Math.PI]]) {
    const q = new Part();
    lid(q, '#b9ae9b', [[-14.1, -0.6], [-14.1, 0.12], [14.1, 0.12], [14.1, -0.6]], L.plinth);
    if (z < 0) {
      // Börseplatz: the upper steps lie between two blocks, the lower ones run on before them
      flight(q, -11.9, 11.9, 0.02, 0.5, L.plinth, 10, false, 0.34);
      for (const s of [-1, 1]) {
        q.box(STONE, Math.min(s * 11.9, s * 14.3), Math.max(s * 11.9, s * 14.3), LOW, L.plinth - 0.06, 0.1, 2.9, true);
        q.box(STONE, Math.min(s * 11.84, s * 14.36), Math.max(s * 11.84, s * 14.36), L.plinth - 0.06, L.plinth + 0.04, 0.1, 2.96, true);
        q.box(STONE, Math.min(s * 11.84, s * 14.36), Math.max(s * 11.84, s * 14.36), 0.72, 0.8, 0.1, 2.95, true);
        q.on(s < 0 ? [-14.6, 2.9] : [11.8, 2.9], s < 0 ? [-11.8, 2.9] : [14.6, 2.9], (k, l) => { for (let i = 0; i < 9; i++) k.box(TREAD, 0, l, 0.15 - 0.15 * i, 0.3 - 0.15 * i, 0, 0.36 * (i + 1.45)); });
        for (const x of [12.1, 7.2]) {
          q.limb('#c9cbc8', [s * x, L.plinth + 0.95, 0.9], [s * x, 1.05, 4.1], 0.024, 0.024, 5);
          for (const [u, v] of [[0.9, L.plinth + 0.95], [2.5, 1.9], [4.1, 1.05]]) q.limb('#c9cbc8', [s * x, v - 0.98, u], [s * x, v, u], 0.018, 0.018, 4);
        }
      }
    } else flight(q, -14.14, 14.14, 0.02, 0.1, L.plinth, 10, false, 0.36);
    // the lower steps turn round the last pedestals
    if (!z) for (const s of [-1, 1]) {
      const [a, b] = [s * 14.14, s * 15.6];
      for (let i = 0; i < 12; i++) {
        const y = 0.9 - 0.15 * i;
        const [x, f] = [Math.abs(b) + 0.34 * i, 1.9 + 0.36 * i];
        const r: Pt2[] = [[Math.abs(a), 0.2], [Math.abs(a), f], [x, f], [x, 0.2]];
        const m = new Part();
        lid(m, TREAD, r, y);
        for (const [u, v] of [[r[1], r[2]], [r[2], r[3]]]) m.on(u, v, (k, l) => k.flat(TREAD, 0, l, y - 0.15, y, 0, 0.88));
        for (let t = 0; t < m.tint.length; t++) { const v = [0, 3, 6].map((k): V3 => [s * m.pos[t * 9 + k], m.pos[t * 9 + k + 1], m.pos[t * 9 + k + 2]]); if (s > 0) q.tri(m.tint[t], v[0], v[1], v[2], m.light[t]); else q.tri(m.tint[t], v[0], v[2], v[1], m.light[t]); }
      }
    }
    if (!z) for (const x of [-5.35, 5.35]) {
      q.limb(IRON, [x, 2.75, 0.3], [x, 1.1, 4], 0.026, 0.026, 5);
      for (const [u, v] of [[0.3, 2.75], [4, 1.1], [2.15, 1.92]]) q.limb(IRON, [x, v - 1.05, u], [x, v, u], 0.02, 0.02, 4);
    }
    p.add(q, 0, 0, z, ry);
  }
  // side doors of the pavilions: two behind porches, two with open stairs
  const side = (Z0 - 19.1) / 2;
  const rear = Z3 + (Z0 - side);
  p.add(doorstep(), P1, 0, side, Math.PI / 2);
  p.add(porch(), P1, 0, rear, Math.PI / 2);
  p.add(porch(), -P1, 0, side, -Math.PI / 2);
  p.add(doorstep(), -P1, 0, rear, -Math.PI / 2);
  // open areas before the links
  for (const s of [-1, 1]) {
    const f: Pt2[] = [[s * 21.6, -0.35], [s * 33.2, -0.35], [s * 33.2, LINK]];
    guard(p, s > 0 ? f : [...f].reverse(), 0.62, 1.55);
    const b: Pt2[] = [[s * 21.6, -95.7], [s * 41.8, -95.7], [s * 41.8, Z3]];
    // Börseplatz drops to the east. Both laser epochs show the light
    // wells behind these walls. Only the Ring side has a raised cover.
    const pavement = (u: number) => s < 0 ? -1.02 - (u - 21.6) * 0.038 : -0.14 + (u - 21.6) * 0.014;
    const rail = new Part();
    guard(rail, s > 0 ? [...b].reverse() : b, 0.32, 1.25, -4);
    const v = rail.pos;
    for (let i = 0; i < v.length; i += 3) v[i + 1] += pavement(Math.abs(v[i]));
    p.add(rail, 0, 0, 0);
    // Continue the pavement across the rounded shoulder of the ground
    // grid. The apron falls back into the street beyond the kerb.
    for (let i = 0; i < 10; i++) {
      const a = 21.6 + 2.02 * i, b = a + 2.02;
      const edge = (u: number, d: number, drop: number): V3 => [s * u, pavement(u) - drop, -95.7 - d];
      const [l, r] = s > 0 ? [a, b] : [b, a];
      for (const [d0, d1, y0, y1] of [[0, 2.85, 0, 0.055], [2.85, 3.05, 0.055, 0.065], [3.05, 3.08, 0.065, 0.18], [3.08, 7, 0.18, 0.7]]) {
        p.quad(d0 >= 3.08 ? '#686965' : 'slab#a49f94', edge(l, d0, y0), edge(r, d0, y0), edge(r, d1, y1), edge(l, d1, y1));
        for (const u of [l, r]) {
          if (u !== 21.6 && u < 41.79) continue;
          const [m, n] = [edge(u, d0, y0), edge(u, d1, y1)];
          const [f, g] = u === l ? [m, n] : [n, m];
          p.quad(STONE, f, g, [g[0], -4, g[2]], [f[0], -4, f[2]]);
        }
      }
    }
    const [l, r] = s > 0 ? [21.2, 33.2] : [-33.2, -21.2];
    lid(p, '#8d8a80', [[l, -0.35], [r, -0.35], [r, LINK], [l, LINK]], 0.24);
  }
  // long area on the Wipplingerstraße: rounded ends, sloping lights over the cellar
  const o = 45.2;
  const bow = (z: number, s: number): Pt2[] => Array.from({ length: 7 }, (_, i) => { const a = (Math.PI / 2) * (s < 0 ? 1 - i / 6 : i / 6); return [o - 2.6 + Math.cos(a) * 2.6, z + s * (Math.sin(a) * 2.6 - 2.6)]; });
  guard(p, [[WING + 0.3, -24.1], ...bow(-24.1, 1).reverse(), ...bow(-72, -1).reverse(), [WING + 0.3, -72]].map(([x, z]): Pt2 => [x, z]), 0.62, 1.55);
  lid(p, '#77766f', [[WING, -72], [WING, -24.1], [o - 1.2, -24.6], [o - 0.1, -26.5], [o - 0.1, -69.6], [o - 1.2, -71.5]], 0.22);
  const pit: Mat = 'sky#8d9ea3';
  for (let i = 0; i < 10; i++) {
    const z = -26.6 - i * 5.06;
    for (let k = 0; k < 5; k++) p.quad(pit, [WING + 0.35 + k * 0.52, 0.34, z], [WING + 0.8 + k * 0.52, 0.34, z], [WING + 0.8 + k * 0.52, 0.7, z - 2.6], [WING + 0.35 + k * 0.52, 0.7, z - 2.6], 0.9 + 0.05 * k);
    p.box('#d7d5cd', WING + 0.25, WING + 3, 0.2, 0.34, z - 0.02, z + 0.1, true);
    p.box('#d7d5cd', WING + 0.25, WING + 3, 0.2, 0.72, z - 2.75, z - 2.6, true);
  }
  void P0;
  return p;
}
