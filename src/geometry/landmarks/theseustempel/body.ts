import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { A, ARCH, AX, AZ, B, CROWN, EAVE, FLOOR, GUTTER, rnd, STONE, W, WALL } from './order';

/** Everything but the order: steps, chamber with its bronze door, ceiling, gables, copper roof with the skylight. */
const ROOF = 'seam#5b5a54';
const BRONZE = 'metal#2b2721';
const MARBLE = 'marble#ead6bb';
/** chamber: half width and half length over its corner piers */
const [CX, CZ] = [4.4, 7.55];
/** half sizes and tops of the three steps */
const STEPS: Array<[number, number, number, number]> = [[7.66, 13.02, 0.89, FLOOR], [8.16, 13.52, 0.56, 0.89], [8.66, 14.02, 0.0, 0.56]];
/** the flights of low steps in front and at the back: every lower one is a little wider */
const FLIGHT = [6.15, 6.2, 6.5, 6.75, 6.85, 7.35];
const SLOPE = (11.25 - EAVE) / (A + 0.62);
export const roofAt = (x: number) => 11.25 - Math.abs(x) * SLOPE;

/** one tread edge as worn stone blocks, from left to right, top at y1; z is its front */
function blocks(p: Part, l: number, y0: number, y1: number, depth: number, len: number, seed: number) {
  const n = Math.max(1, Math.round(l / len));
  let u = 0;
  for (let i = 0; i < n; i++) {
    const v = i === n - 1 ? l : ((i + 1 + (rnd(i, seed) - 0.5) * 0.35) * l) / n;
    const tone = 0.93 + 0.11 * rnd(i * 3.7, seed + 2);
    const [a, b] = [u + (i ? 0.004 : 0), v - (i < n - 1 ? 0.004 : 0)];
    // the edge of every stone is a little rounded off
    const e = 0.018;
    p.quad(STONE, [a, y0, 0], [b, y0, 0], [b, y1 - e, 0], [a, y1 - e, 0], tone);
    p.quad(STONE, [a, y1 - e, 0], [b, y1 - e, 0], [b, y1, -e], [a, y1, -e], tone * 1.06);
    p.quad(STONE, [a, y1, -e], [b, y1, -e], [b, y1, -depth], [a, y1, -depth], tone);
    u = v;
  }
}

export function steps(p: Part) {
  STEPS.forEach(([x, z, y0, y1], i) => {
    // long sides, whole
    for (const s of [1, -1]) p.on([s * x, s * z], [s * x, -s * z], (q, l) => blocks(q, l, y0, y1, 0.75, 1.55, i * 5 + s));
    // ends: big blocks only at the corners
    for (const s of [1, -1]) for (const [a, b] of [[-x, -FLIGHT[i * 2]], [FLIGHT[i * 2], x]]) p.on([s * a, s * z], [s * b, s * z], (q, l) => {
      blocks(q, l, y0, y1, 0.75, 1.6, i * 7 + s + a);
      q.quad(STONE, [a < 0 ? l : 0, y0, a < 0 ? 0 : -1.4], [a < 0 ? l : 0, y0, a < 0 ? -1.4 : 0], [a < 0 ? l : 0, y1, a < 0 ? -1.4 : 0], [a < 0 ? l : 0, y1, a < 0 ? 0 : -1.4], 0.92);
    });
  });
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const y1 = FLOOR - i * 0.17;
    const w = FLIGHT[i];
    p.on([-w * s, s * (13.02 + i * 0.26)], [w * s, s * (13.02 + i * 0.26)], (q, l) => {
      blocks(q, l, i === 5 ? 0 : y1 - 0.17, y1, 0.4, 1.35, i * 3 + s * 2 + 40);
      for (const [u, k] of [[0, 1], [l, -1]]) { const f: V3[] = [[u, 0, 0], [u, 0, -0.4], [u, y1, -0.4], [u, y1, 0]]; q.quad(STONE, ...((k > 0 ? [f[1], f[0], f[3], f[2]] : f) as [V3, V3, V3, V3]), 0.92); }
    });
  }
  // paving between the columns
  p.box(STONE, -7.0, 7.0, FLOOR - 0.03, FLOOR - 0.002, -12.75, 12.75, false, 0.97);
  p.detail(0.03, () => {
    const joint = '#a9a493';
    for (let z = -12; z <= 12; z += 1.2) p.box(joint, -7, 7, FLOOR - 0.002, FLOOR + 0.001, z - 0.008, z + 0.008);
    for (const x of [-6.74, -5.6, -4.19, -2.8, -1.4, 0, 1.4, 2.8, 4.19, 5.6, 6.74]) p.box(joint, x - 0.008, x + 0.008, FLOOR - 0.002, FLOOR + 0.001, -12.4, 12.4);
  });
  // small dark openings in the top step of the long sides
  for (const s of [-1, 1]) for (const z of [5.92, 0.6, -4.76]) p.on([s * 7.66, z + s * 0.1], [s * 7.66, z - s * 0.1], (q, l) => { q.box('#1d1f1f', 0, l, 0.98, 1.12, 0, 0.006); q.box('#5c5f5d', -0.02, l + 0.02, 0.96, 0.98, 0, 0.02); });
}

/** key pattern along the inside of a frame, one hook a unit */
function key(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, w: number) {
  const run = (a: Pt2, b: Pt2, inX: number, inY: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(l / (w * 1.25)));
    const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const bar = (u0: number, u1: number, v0: number, v1: number) => {
      const [px, qx] = [a[0] + dx * u0 + inX * v0, a[0] + dx * u1 + inX * v1];
      const [py, qy] = [a[1] + dy * u0 + inY * v0, a[1] + dy * u1 + inY * v1];
      p.flat('metal#5a5140', Math.min(px, qx), Math.max(px, qx), Math.min(py, qy), Math.max(py, qy), z);
    };
    const t = w * 0.17;
    for (let i = 0; i < n; i++) {
      const [u, s] = [(i * l) / n, l / n];
      bar(u, u + t, 0, w);
      bar(u, u + s * 0.8, w - t, w);
      bar(u + s * 0.8 - t, u + s * 0.8, w * 0.36, w);
      bar(u + s * 0.4, u + s * 0.8, w * 0.36, w * 0.36 + t);
      bar(u, u + s, 0, t);
    }
  };
  p.detail(0.03, () => { run([x0, y0], [x1, y0], 0, 1); run([x0, y1], [x1, y1], 0, -1); run([x0, y0], [x0, y1], 1, 0); run([x1, y0], [x1, y1], -1, 0); });
}

/** bronze leaves with three panels each in a frame of yellowish marble */
function door(p: Part) {
  const [h, lo, hi] = [1.0, FLOOR + 0.03, 5.58];
  const z = -0.32;
  p.box(BRONZE, -h, h, lo, hi, z - 0.05, z);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-h, -0.012] : [0.012, h];
    p.box(BRONZE, a, b, lo + 0.01, hi, z, z + 0.05);
    for (const [y0, y1] of [[0.02, 0.36], [0.405, 0.605], [0.645, 0.985]].map((r) => r.map((t) => lo + t * (hi - lo)))) {
      const [c, d] = [a + 0.12, b - 0.12];
      p.box('metal#1d1a16', c, d, y0, y1, z + 0.05, z + 0.053);
      for (const [e, f, g, i] of [[c, d, y0, y0 + 0.035], [c, d, y1 - 0.035, y1], [c, c + 0.035, y0, y1], [d - 0.035, d, y0, y1]]) p.box(BRONZE, e, f, g, i, z + 0.05, z + 0.078);
      key(p, c + 0.045, d - 0.045, y0 + 0.045, y1 - 0.045, z + 0.056, 0.075);
      p.box(BRONZE, c + 0.15, d - 0.15, y0 + 0.15, y1 - 0.15, z + 0.05, z + 0.068);
    }
    p.detail(0.04, () => { for (let i = 0; i < 12; i++) for (const x of [a + 0.055, b - 0.055]) p.ball('metal#5a5140', [x, lo + 0.18 + i * 0.36, z + 0.05], 0.018, 6); });
  }
  p.box(BRONZE, -0.045, 0.045, lo + 0.01, hi, z + 0.05, z + 0.085);
  p.box('metal#8a7748', 0.07, 0.115, 2.1, 2.42, z + 0.05, z + 0.062);
  p.limb('metal#8a7748', [0.093, 2.3, z + 0.06], [0.093, 2.3, z + 0.13], 0.014, 0.014, 8);
  p.limb('metal#8a7748', [0.093, 2.3, z + 0.13], [0.21, 2.3, z + 0.13], 0.013, 0.011, 8);
  // marble: jambs, lintel, crown
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-h - 0.4, -h] : [h, h + 0.4];
    p.box(MARBLE, a, b, FLOOR, hi + 0.36, z, 0.06);
    p.box(MARBLE, s < 0 ? b - 0.09 : a, s < 0 ? b : a + 0.09, FLOOR, hi + 0.09, 0.06, 0.09);
  }
  p.box(MARBLE, -h, h, hi, hi + 0.36, z, 0.06, true);
  p.box(MARBLE, -h, h, hi, hi + 0.09, 0.06, 0.09);
  p.run([[-h - 0.42, 0], [-h - 0.42, 0.06], [h + 0.42, 0.06], [h + 0.42, 0]], [[0, hi + 0.34], [0.03, hi + 0.36], [0.03, hi + 0.4], [0.1, hi + 0.47], [0.1, hi + 0.52], [0, hi + 0.53]], MARBLE);
  p.box(MARBLE, -h - 0.3, h + 0.3, FLOOR, FLOOR + 0.035, z, 0.14);
}

/** walls of drafted blocks between broad corner piers; over the piers' caps all is one smooth plane */
export function chamber(p: Part) {
  const top = 7.98;
  const ledge = 7.08;
  const side = (l: number, front: boolean) => (q: Part) => {
    const c = l / 2;
    const w = front ? 1.38 : 1.3;
    const gate: Win[] = front ? [{ x: c, w: 2.0, lo: FLOOR, hi: 5.58 }] : [];
    q.flat(WALL, 0, l, ledge, top, 0);
    q.wall(WALL, w, l - w, FLOOR, ledge, gate, -0.07, 0.3);
    // shadow joints of the courses
    q.detail(0.03, () => {
      const joint = '#d3cbb9';
      const n = 10;
      const h = (ledge - 0.42 - FLOOR - 0.32) / n;
      const cut = front ? 1.44 : 0;
      for (let i = 0; i <= n; i++) {
        const y = FLOOR + 0.32 + i * h;
        const open = front && y < 6.1;
        for (const [a, b] of open ? [[w, c - cut], [c + cut, l - w]] : [[w, l - w]]) {
          q.box(joint, a, b, y - 0.007, y + 0.007, -0.07, -0.067);
          const m = Math.max(1, Math.round((b - a) / 1.45));
          if (i < n) for (let k = 0; k < m; k++) { const x = a + ((k + (i % 2 ? 0.5 : m > 1 ? 0.98 : 0.36)) * (b - a)) / m; if (x < b - 0.1) q.box(joint, x - 0.006, x + 0.006, y, y + h, -0.07, -0.067); }
        }
      }
    });
    for (const s of [0, 1]) {
      const [a, b] = s ? [l - w, l] : [0, w];
      q.flat(WALL, a, b, FLOOR, ledge, 0);
      const e = s ? a : b;
      q.quad(WALL, ...((s ? [[e, FLOOR, -0.07], [e, FLOOR, 0], [e, ledge, 0], [e, ledge, -0.07]] : [[e, FLOOR, 0], [e, FLOOR, -0.07], [e, ledge, -0.07], [e, ledge, 0]]) as [V3, V3, V3, V3]), 0.95);
    }
    // the wall's own foot, broken by the door
    for (const [a, b] of front ? [[w, c - 1.44], [c + 1.44, l - w]] : [[w, l - w]]) q.run([[a, -0.07], [b, -0.07]], [[0.045, FLOOR], [0.045, FLOOR + 0.16], [0.02, FLOOR + 0.2], [0.02, FLOOR + 0.25], [0, FLOOR + 0.28]], WALL);
    if (front) { const d = new Part(); door(d); q.add(d, c, 0, -0.07); }
  };
  p.on([-CX, CZ], [CX, CZ], side(2 * CX, true));
  p.on([CX, CZ], [CX, -CZ], side(2 * CZ, false));
  p.on([CX, -CZ], [-CX, -CZ], side(2 * CX, false));
  p.on([-CX, -CZ], [-CX, CZ], side(2 * CZ, false));
  // cap and foot of the corner piers, each in one piece round the corner and back to the wall
  const [f, g, d] = [CX - 1.38, CZ - 1.3, 0.07];
  const front: Pt2[] = [[f, CZ - d], [f, CZ], [CX, CZ], [CX, g], [CX - d, g]];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const path = front.map(([x, z]): Pt2 => [sx * x, sz * z]);
    if (sx * sz < 0) path.reverse();
    p.run(path, [[0, ledge - 0.2], [0.015, ledge - 0.19], [0.015, ledge - 0.13], [0.05, ledge - 0.09], [0.05, ledge - 0.05], [0.07, ledge - 0.03], [0.07, ledge + 0.02], [0, ledge + 0.04]], WALL);
    p.run(path, [[0.05, FLOOR], [0.05, FLOOR + 0.17], [0.03, FLOOR + 0.2], [0.035, FLOOR + 0.25], [0.012, FLOOR + 0.3], [0, FLOOR + 0.33]], WALL);
  }
}

/** back of the architrave, the ceiling with its beams, floodlights at the foot of the walls */
export function ceiling(p: Part) {
  const [a, b, top] = [A - 1.1, B - 1.1, 7.98];
  const under = (x0: number, x1: number, z0: number, z1: number, y: number, light = 0.86) => p.quad(W, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], light);
  // underside of the architrave
  under(-A, A, b, B, ARCH);
  under(-A, A, -B, -b, ARCH);
  under(-A, -a, -b, b, ARCH);
  under(a, A, -b, b, ARCH);
  // its inner faces
  const inner = (x0: number, z0: number, x1: number, z1: number) => p.quad(W, [x0, ARCH, z0], [x1, ARCH, z1], [x1, top, z1], [x0, top, z0], 0.92);
  inner(a, b, -a, b);
  inner(-a, -b, a, -b);
  inner(-a, b, -a, -b);
  inner(a, -b, a, b);
  under(-a, a, -b, b, top, 0.88);
  // a plain moulding where walls and architrave meet the ceiling
  const rim = (x: number, z: number, d: number) => { for (const [p0, p1] of [[[-x, z], [x, z]], [[x, z], [x, -z]], [[x, -z], [-x, -z]], [[-x, -z], [-x, z]]] as Array<[Pt2, Pt2]>) p.on(p0, p1, (q, l) => q.box(W, 0, l, top - 0.12, top, d < 0 ? d : 0, d < 0 ? 0 : d, true)); };
  p.run([[-CX, CZ], [CX, CZ], [CX, -CZ], [-CX, -CZ]], [[0, top - 0.14], [0.03, top - 0.12], [0.08, top - 0.05], [0.08, top]], W, true);
  rim(a, b, -0.08);
  // floodlights standing close to the chamber, throwing their light up its walls
  const lamp = (x: number, z: number, ry: number) => {
    const q = new Part();
    q.box('#3b3e3d', -0.16, 0.16, FLOOR, FLOOR + 0.1, -0.09, 0.09, true);
    q.quad('glow#ffe3b0', [-0.14, FLOOR + 0.104, 0.07], [0.14, FLOOR + 0.104, 0.07], [0.14, FLOOR + 0.104, -0.07], [-0.14, FLOOR + 0.104, -0.07]);
    p.add(q, x, 0, z, ry);
  };
  for (const s of [-1, 1]) {
    for (let i = 1; i + 2 < AZ.length; i++) lamp(s * (CX + 0.35), (AZ[i] + AZ[i + 1]) / 2, Math.PI / 2);
    for (const x of [-2.8, 2.8, ...(s < 0 ? [0] : [])]) lamp(x, s * (CZ + 0.35), 0);
  }
}

/** a gable seen from outside; x from -A to A, z = 0 is the plane of the architrave */
export function gable(p: Part) {
  const X = A;
  const line = (out: number, dv: number): V3[] => [[-(X + out), EAVE + (0.62 - out) * SLOPE + dv, out], [0, 11.25 + dv, out], [X + out, EAVE + (0.62 - out) * SLOPE + dv, out]];
  // field, set back behind the crown of the cornice
  const foot = CROWN - 0.06;
  p.tri(W, [-7.4, foot, 0.0], [7.4, foot, 0.0], [0, roofAt(0) - 0.4, 0.0], 0.97);
  // face of the slanting cornice, cut off where it runs into the level one
  const [face, t, u] = [0.47, 0.31, 0.6];
  const x = (y: number) => (11.25 - y) / SLOPE;
  const [xa, xb] = [x(CROWN + t), x(CROWN + u)];
  for (const s of [-1, 1]) {
    const f = (list: V3[], k = 1) => p.quad(W, ...((s < 0 ? list : [...list].reverse()) as [V3, V3, V3, V3]), k);
    const top = (v: number) => roofAt(v) - t;
    const low = (v: number) => roofAt(v) - u;
    f([[s * xb, CROWN, face], [0, low(0), face], [0, top(0), face], [s * xb, top(xb), face]]);
    if (s < 0) p.tri(W, [-xa, CROWN, face], [-xb, CROWN, face], [-xb, top(xb), face]); else p.tri(W, [xb, CROWN, face], [xa, CROWN, face], [xb, top(xb), face]);
    // its underside back to the field
    f([[s * xb, CROWN, 0], [0, low(0), 0], [0, low(0), face], [s * xb, CROWN, face]], 0.86);
    // small step under the gutter moulding
    f([[s * xa, CROWN, face], [0, top(0), face], [0, top(0), face + 0.045], [s * xa, CROWN, face + 0.045]], 0.88);
    f([[s * xa, CROWN, face + 0.045], [0, top(0), face + 0.045], [0, top(0) + 0.05, face + 0.045], [s * (xa + 0.02), CROWN + 0.05, face + 0.045]]);
  }
  // the gutter moulding of the long sides goes on up the slope
  const rows = GUTTER.map(([out, y]) => line(out, y - EAVE - (0.62 - out) * SLOPE));
  p.curve(() => { for (let j = 0; j + 1 < rows.length; j++) for (let k = 0; k < 2; k++) p.quad(W, rows[j][k], rows[j][k + 1], rows[j + 1][k + 1], rows[j + 1][k]); });
}

/** brown copper in standing seams, ridge, snow rail, hooks and the skylight over the chamber */
export function roof(p: Part) {
  const [x, z] = [A + 0.62, B + 0.62];
  for (const s of [-1, 1]) {
    const f: V3[] = [[0, 11.25, z], [s * x, EAVE, z], [s * x, EAVE, -z], [0, 11.25, -z]];
    p.quad(ROOF, ...((s > 0 ? f : [f[3], f[2], f[1], f[0]]) as [V3, V3, V3, V3]));
    // turned-down edge
    p.on(s > 0 ? [x, z] : [-x, -z], s > 0 ? [x, -z] : [-x, z], (q, l) => q.box(ROOF, 0, l, EAVE - 0.055, EAVE, -0.03, 0, true));
    for (const e of [-1, 1]) {
      const g: V3[] = [[0, 11.25, e * z], [s * x, EAVE, e * z], [s * x, EAVE - 0.055, e * z], [0, 11.195, e * z]];
      p.quad(ROOF, ...((s * e > 0 ? [g[3], g[2], g[1], g[0]] : g) as [V3, V3, V3, V3]));
      const h: V3[] = [[0, 11.195, e * z], [s * x, EAVE - 0.055, e * z], [s * x, EAVE - 0.055, e * (z - 0.05)], [0, 11.195, e * (z - 0.05)]];
      p.quad(ROOF, ...((s * e > 0 ? [h[3], h[2], h[1], h[0]] : h) as [V3, V3, V3, V3]), 0.85);
    }
    // standing seams run down the slope
    const n = 48;
    p.detail(0.09, () => {
      for (let i = 0; i <= n; i++) {
        const c = -z + 0.02 + (i * (2 * z - 0.04)) / n;
        const [a, b] = [Math.abs(c - 0.25) < 1.62 ? 2.22 : 0.05, x];
        const w = 0.014;
        const [y0, y1] = [roofAt(a), roofAt(b)];
        const h = 0.042;
        const top: V3[] = [[s * a, y0 + h, c - w], [s * a, y0 + h, c + w], [s * b, y1 + h, c + w], [s * b, y1 + h, c - w]];
        p.quad(ROOF, ...((s > 0 ? top : [...top].reverse()) as [V3, V3, V3, V3]), 1.12);
        for (const e of [-1, 1]) {
          const q: V3[] = [[s * a, y0, c + e * w], [s * b, y1, c + e * w], [s * b, y1 + h, c + e * w], [s * a, y0 + h, c + e * w]];
          p.quad(ROOF, ...((s * e > 0 ? q : [...q].reverse()) as [V3, V3, V3, V3]), 0.8);
        }
        p.quad(ROOF, ...((s > 0 ? [[s * b, y1, c + w], [s * b, y1, c - w], [s * b, y1 + h, c - w], [s * b, y1 + h, c + w]] : [[s * b, y1, c - w], [s * b, y1, c + w], [s * b, y1 + h, c + w], [s * b, y1 + h, c - w]]) as [V3, V3, V3, V3]));
      }
    });
    // snow rail near the edge on small brackets, a few roof hooks
    const r = 6.75;
    p.limb('#4a4944', [s * r, roofAt(r) + 0.13, -z + 0.4], [s * r, roofAt(r) + 0.13, z - 0.4], 0.018, 0.018, 6);
    p.limb('#4a4944', [s * (r - 0.05), roofAt(r) + 0.2, -z + 0.4], [s * (r - 0.05), roofAt(r) + 0.2, z - 0.4], 0.018, 0.018, 6);
    p.detail(0.06, () => {
      for (let i = 0; i <= 24; i++) { const c = -z + 0.4 + (i * (2 * z - 0.8)) / 24; p.limb('#4a4944', [s * (r + 0.02), roofAt(r) + 0.01, c], [s * (r - 0.07), roofAt(r) + 0.24, c], 0.014, 0.014, 5); }
      for (const c of [-10.6, -5.2, 5.6, 10.4]) { const u = 2.0; p.box('#4a4944', s * u - 0.14, s * u + 0.14, roofAt(u) - 0.02, roofAt(u) + 0.09, c - 0.05, c + 0.05, true); }
    });
  }
  // ridge covering, left out under the skylight; lightning rods at its ends
  const [k0, k1] = [-1.42, 1.92];
  for (const [a, b] of [[-z - 0.01, k0], [k1, z + 0.01]]) p.on([0, b], [0, a], (q, l) => q.run([[0, 0], [l, 0]], [[0.17, roofAt(0.17) + 0.02], [0.16, roofAt(0.16) + 0.055], [0.05, 11.25 + 0.085], [-0.05, 11.25 + 0.085], [-0.16, roofAt(0.16) + 0.055], [-0.17, roofAt(0.17) + 0.02]], ROOF));
  for (const c of [-z + 0.25, z - 0.25]) p.limb('#6b6a66', [0, 11.3, c], [0, 11.75, c], 0.012, 0.007, 6);
  // skylight astride the ridge: five panes to a slope in a raised frame
  const [w, h] = [2.2, 0.17];
  const at = (x: number, d: number): number => roofAt(x) + d;
  for (const s of [-1, 1]) {
    const strip = (m: string, x0: number, x1: number, c0: number, c1: number, d: number, light = 1) => {
      const f: V3[] = [[s * x0, at(x0, d), c1], [s * x1, at(x1, d), c1], [s * x1, at(x1, d), c0], [s * x0, at(x0, d), c0]];
      p.quad(m, ...((s > 0 ? f : [f[3], f[2], f[1], f[0]]) as [V3, V3, V3, V3]), light);
    };
    strip('sky#42565c', 0, w, k0, k1, h);
    const FRAME = '#77796f';
    p.on(s > 0 ? [w, k1] : [-w, k0], s > 0 ? [w, k0] : [-w, k1], (q, l) => { q.box(FRAME, 0, l, at(w, -0.05), at(w, h + 0.03), -0.09, 0.02, true); q.box('#a7a99f', 0, l, at(w, -0.01), at(w, 0.02), 0.02, 0.2); });
    for (let i = 0; i <= 5; i++) {
      const c = k0 + (i * (k1 - k0)) / 5;
      const e = i % 5 ? 0.028 : 0.05;
      strip(i % 5 ? '#59635f' : FRAME, 0, w, c - e, c + e, h + 0.045);
      for (const t of [-1, 1]) {
        const low = i % 5 ? h : -0.02;
        const f: V3[] = [[0, at(0, low), c + t * e], [s * w, at(w, low), c + t * e], [s * w, at(w, h + 0.045), c + t * e], [0, at(0, h + 0.045), c + t * e]];
        p.quad(i % 5 ? '#59635f' : FRAME, ...((s * t > 0 ? f : [...f].reverse()) as [V3, V3, V3, V3]), 0.9);
      }
    }
    // flashing round the frame
    strip('#a7a99f', 0, w, k0 - 0.17, k0 - 0.04, 0.05);
    strip('#a7a99f', 0, w, k1 + 0.04, k1 + 0.17, 0.05);
  }
  p.limb('#59635f', [0, 11.25 + h + 0.03, k0], [0, 11.25 + h + 0.03, k1], 0.035, 0.035, 8);
}

/** step-free way in at the south-west corner, measured in the aerial photograph and in "Volksgarten Theseustempel Ansicht 3": a steel slope, a little askew, up to a landing beside the third column */
export function ramp(p: Part) {
  const [DECK, DARK, EDGE, TUBE] = ['#aeb1af', '#33383b', '#24282a', 'metal#8d9496'];
  const [foot, half, high] = [0.23, 0.575, 0.65];
  p.on([-10.48, 15.95], [-9.72, 6.0], (q, l) => {
    const y = (u: number) => foot + (u / l) * (FLOOR - foot);
    const beam = (m: string, u0: number, u1: number, d0: number, d1: number, v0: number, v1: number) => {
      const [a, b] = [y(u0), y(u1)];
      q.quad(m, [u0, a + d0, v1], [u1, b + d0, v1], [u1, b + d1, v1], [u0, a + d1, v1]);
      q.quad(m, [u1, b + d0, v0], [u0, a + d0, v0], [u0, a + d1, v0], [u1, b + d1, v0]);
      q.quad(m, [u0, a + d1, v1], [u1, b + d1, v1], [u1, b + d1, v0], [u0, a + d1, v0]);
      q.quad(m, [u0, a + d0, v0], [u0, a + d0, v1], [u0, a + d1, v1], [u0, a + d1, v0]);
      q.quad(m, [u1, b + d0, v1], [u1, b + d0, v0], [u1, b + d1, v0], [u1, b + d1, v1]);
    };
    // deck in two tracks with a groove between them
    q.quad(EDGE, [0, foot - 0.012, half], [l, FLOOR - 0.012, half], [l, FLOOR - 0.012, -half], [0, foot - 0.012, -half]);
    for (const [v0, v1] of [[-half, -0.035], [0.035, half]]) q.quad(DECK, [0, foot, v1], [l, FLOOR, v1], [l, FLOOR, v0], [0, foot, v0]);
    q.detail(0.03, () => {
      const n = Math.round(l / 0.062);
      for (let i = 0; i < n; i++) for (const [v0, v1] of [[-half, -0.035], [0.035, half]]) { const [u0, u1] = [((i + 0.12) * l) / n, ((i + 0.5) * l) / n]; q.quad(DECK, [u0, y(u0) + 0.004, v1], [u1, y(u1) + 0.004, v1], [u1, y(u1) + 0.004, v0], [u0, y(u0) + 0.004, v0], 0.62); }
    });
    // cheeks of dark sheet in panels, a flat bar along their top, a tube above it
    const n = 10;
    for (const s of [-1, 1]) {
      const [v0, v1] = s < 0 ? [-half - 0.05, -half] : [half, half + 0.05];
      for (let i = 0; i < n; i++) {
        const [u0, u1] = [(i * l) / n, ((i + 1) * l) / n];
        const f = (v: number): V3[] => [[u0, -0.15, v], [u1, -0.15, v], [u1, y(u1) + high, v], [u0, y(u0) + high, v]];
        const [g, h] = [f(v1), f(v0)];
        const k = 0.95 + 0.1 * rnd(i, s + 3);
        q.quad(DARK, g[0], g[1], g[2], g[3], k);
        q.quad(DARK, h[1], h[0], h[3], h[2], k);
        if (i) q.detail(0.012, () => { for (const [v, t] of [[v1 + 0.001, 1], [v0 - 0.001, -1]]) { const j: V3[] = [[u0 - t * 0.003, -0.15, v], [u0 + t * 0.003, -0.15, v], [u0 + t * 0.003, y(u0) + high, v], [u0 - t * 0.003, y(u0) + high, v]]; q.quad('#15181a', j[0], j[1], j[2], j[3]); } });
        if (!i) q.quad(DARK, h[0], g[0], g[3], h[3]);
        q.detail(0.02, () => { for (const e of [0.12, 0.38, 0.62]) for (const [v, t] of [[v1, 1], [v0, -1]]) q.ball('metal#8f9698', [u0 + 0.05, y(u0) + e, v + t * 0.001], 0.008, 6); });
      }
      beam(EDGE, 0, l, high, high + 0.02, v0 - 0.01, v1 + 0.01);
      const mid = (v0 + v1) / 2;
      q.detail(0.045, () => {
        q.limb(TUBE, [0.12, y(0.12) + high + 0.19, mid], [l, FLOOR + high + 0.19, mid], 0.021, 0.021, 10);
        q.limb(TUBE, [0.12, y(0.12) + high + 0.19, mid], [0.12, y(0.12) + high, mid], 0.012, 0.012, 8);
        q.ball(TUBE, [0.12, y(0.12) + high + 0.19, mid], 0.021, 8);
        for (let i = 1; i < n * 1.5; i++) { const u = (i * l) / (n * 1.5); q.limb(TUBE, [u, y(u) + high, mid], [u, y(u) + high + 0.18, mid], 0.008, 0.008, 6); }
      });
    }
  });
  // landing between the slope and the floor of the temple
  const [w, e, n, s] = [-10.35, -7.62, 4.35, 6.0];
  p.box(DECK, w, e, FLOOR - 0.06, FLOOR + 0.004, n, s, true, 0.8);
  p.detail(0.03, () => { for (let x = w + 0.05; x < e; x += 0.062) p.box(DECK, x, x + 0.024, FLOOR + 0.004, FLOOR + 0.008, n + 0.02, s - 0.02, false, 0.55); });
  p.box(DARK, w + 0.02, -8.7, -0.15, FLOOR - 0.06, n + 0.04, s, true);
  // rails of the landing: posts and frames filled with thin bars
  const rail = (a: Pt2, b: Pt2) => p.on(a, b, (q, l) => {
    const k = Math.max(2, Math.round(l / 0.75));
    q.detail(0.045, () => {
      for (let i = 0; i <= k; i++) { const u = 0.02 + (i * (l - 0.04)) / k; q.box(EDGE, u - 0.02, u + 0.02, FLOOR, FLOOR + 0.84, -0.01, 0.01, true); }
      for (const [d0, d1] of [[0.06, 0.09], [high, high + 0.03]]) q.box(EDGE, 0, l, FLOOR + d0, FLOOR + d1, -0.012, 0.012, true);
      q.limb(TUBE, [0, FLOOR + 0.85, 0], [l, FLOOR + 0.85, 0], 0.021, 0.021, 10);
    });
    q.detail(0.012, () => { const c = Math.round(l / 0.036); for (let i = 1; i < c; i++) q.box(EDGE, (i * l) / c - 0.005, (i * l) / c + 0.005, FLOOR + 0.09, FLOOR + high, -0.004, 0.004, true); });
  });
  rail([w, n], [w, s]);
  rail([-7.36, n], [w, n]);
  rail([-9.1, s], [-7.36, s]);
}

/** black posts with chains in front of the steps; the last chain on the left is hooked to the slope */
export function chains(p: Part) {
  const [z, top, IRON] = [15.55, 1.0, '#2b3033'];
  const xs = [-8.7, -5.98, -4.57, -2.75, 0.25, 3.25, 6.2, 9.2];
  for (const x of xs) p.detail(0.1, () => {
    p.box(IRON, x - 0.038, x + 0.038, -0.15, 0.8, z - 0.038, z + 0.038, true);
    p.box(IRON, x - 0.025, x + 0.025, 0.8, top, z - 0.025, z + 0.025, true);
    p.box(IRON, x - 0.09, x + 0.09, 0.19, 0.212, z - 0.09, z + 0.09, true);
    p.limb('metal#5c6265', [x - 0.04, top - 0.05, z], [x + 0.04, top - 0.05, z], 0.009, 0.009, 6);
  });
  const hang = (a: V3, b: V3) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.round(l / 0.046);
    const at = (i: number): V3 => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.13 * l * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; };
    // links stand and lie by turns
    p.detail(0.02, () => { for (let i = 0; i < n; i++) { const [u, v] = [at(i - 0.12), at(i + 1.12)]; for (const s of [-0.011, 0.011]) { const [dy, dz] = i % 2 ? [s, 0] : [0, s]; p.limb(IRON, [u[0], u[1] + dy, u[2] + dz], [v[0], v[1] + dy, v[2] + dz], 0.0045, 0.0045, 4); } } });
  };
  const hook = (x: number, s: number): V3 => [x + s * 0.035, top - 0.05, z];
  hang([-9.86, 0.84, 15.8], hook(xs[0], -1));
  // none between the two posts beside the athlete: the pedestal closes the gap
  xs.slice(1).forEach((x, i) => { if (i !== 1) hang(hook(xs[i], 1), hook(x, -1)); });
}

/** grey granite block of the bronze athlete in front of the left corner column */
export function pedestal(p: Part) {
  const q = new Part();
  const m = '#8f908b';
  const [low, top, w, r] = [0.4, 1.18, 0.52, 0.012];
  // both blocks with their edges taken off a little
  for (const [h, y0, y1] of [[w + 0.075, -0.15, low], [w, low, top]]) {
    q.run([[-h + r, h], [h - r, h], [h, h - r], [h, -h + r], [h - r, -h], [-h + r, -h], [-h, -h + r], [-h, h - r]], [[0, y0], [0, y1 - r], [-r, y1]], m, true);
    q.box(m, -h + r, h - r, y0, y1, -h + r, h - r, true);
  }
  q.detail(0.02, () => {
    ['DER KRAFT', 'UND', 'SCHONHEIT', 'UNSERER', 'JUGEND'].forEach((t, i) => q.text('#6b6c68', t, 0, top - 0.215 - i * 0.088, 0.06, w, 0.003));
    // the letters have no umlaut on the O: its two dots
    for (const x of [-0.042, -0.024]) q.box('#6b6c68', x - 0.003, x + 0.003, top - 0.325, top - 0.317, w, w + 0.003);
  });
  p.add(q, -5.2, 0, 15.25);
}
