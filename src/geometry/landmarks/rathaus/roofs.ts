import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { AXIS } from './frame';
import { crest, IRON, LEAD, noise, parapet, SHADE, SLATE, vane, ZINC } from './gothic';

/** Roofs. All measures from the city's roof model and height map (summer 2024), on the right-hand half: u is the distance from the axis. */
type P3 = [number, number, number];

/** face [u, z, y] on one side of the axis, turned to face up */
export function plane(p: Part, m: Mat, pts: P3[], s: number) {
  const q = pts.map(([u, z, y]): V3 => [AXIS + s * u, y, z]);
  for (let i = 1; i + 1 < q.length; i++) p.up(m, q[0], q[i], q[i + 1]);
}
export const twice = (p: Part, m: Mat, pts: P3[]) => { for (const s of [1, -1]) plane(p, m, pts, s); };
/** lead roll over a hip or in a valley */
export const roll = (p: Part, a: P3, b: P3, r = 0.11, ss = [1, -1]) => { for (const s of ss) p.limb(LEAD, [AXIS + s * a[0], a[2], a[1]], [AXIS + s * b[0], b[2], b[1]], r, r, 5); };
/** iron crest between two points at height y */
export const ironwork = (p: Part, a: Pt2, b: Pt2, y: number, h = 1.15) => {
  for (const s of [1, -1]) {
    const [x0, x1] = [AXIS + s * a[0], AXIS + s * b[0]];
    const q = new Part();
    crest(q, 0, Math.hypot(x1 - x0, b[1] - a[1]), y, h);
    p.add(q, x0, 0, a[1], Math.atan2(a[1] - b[1], x1 - x0));
  }
};

/** stone stack of flues with a corniced head */
function stack(p: Part, x: number, z: number, y0: number, y1: number, w: number, d: number) {
  p.box(SHADE, x - w / 2, x + w / 2, y0, y1, z - d / 2, z + d / 2, true);
  p.box('#c9bda2', x - w / 2 - 0.07, x + w / 2 + 0.07, y1 - 0.18, y1, z - d / 2 - 0.07, z + d / 2 + 0.07, true);
  p.detail(0.16, () => { for (const k of [-0.24, 0.24]) p.box('#4a4038', x + (w > d ? k * w : 0) - 0.13, x + (w > d ? k * w : 0) + 0.13, y1, y1 + 0.04, z + (w > d ? 0 : k * d) - 0.13, z + (w > d ? 0 : k * d) + 0.13); });
}

/** slate slopes round a court, mitred: court edge at y0, upper edge further out at y1 */
function hollow(p: Part, [u0, u1, z0, z1]: number[], [a0, a1, b0, b1]: number[], y0: number, y1: number, ss = [1, -1]) {
  const [A, B, C, D]: P3[] = [[u0, z1, y0], [u1, z1, y0], [u1, z0, y0], [u0, z0, y0]];
  const [E, F, G, H]: P3[] = [[u0 - a0, z1 + b1, y1], [u1 + a1, z1 + b1, y1], [u1 + a1, z0 - b0, y1], [u0 - a0, z0 - b0, y1]];
  for (const s of ss) for (const f of [[A, B, F, E], [B, C, G, F], [C, D, H, G], [D, A, E, H]]) plane(p, SLATE, f, s);
  for (const [a, b] of [[A, E], [B, F], [C, G], [D, H]]) roll(p, a, b, 0.08, ss);
  for (const [a, b] of [[E, F], [F, G], [G, H], [H, E]]) roll(p, a, b, 0.07, ss);
}

export function roofs(p: Part) {
  // side wings and west wing: slate outside, seamed metal above
  for (const [z0, z1] of [[-14, -58], [-82, -127]]) {
    twice(p, SLATE, [[76.05, z0, 29], [76.05, z1, 29], [72.7, z1, 35.5], [72.7, z0, 35.5]]);
    roll(p, [72.7, z0, 35.5], [72.7, z1, 35.5], 0.09);
    ironwork(p, [72.75, z0], [72.75, z1], 35.55);
  }
  twice(p, SLATE, [[69, -131.4, 29], [18, -131.4, 29], [18, -128.05, 35.5], [69, -128.05, 35.5]]);
  roll(p, [69, -128.05, 35.5], [18, -128.05, 35.5], 0.09);
  ironwork(p, [68, -128.1], [18.5, -128.1], 35.55);
  twice(p, SLATE, [[66, -8.65, 29], [36, -8.65, 29], [36, -11.95, 35.5], [66, -11.95, 35.5]]);
  roll(p, [66, -11.95, 35.5], [36.3, -11.95, 35.5], 0.09);
  ironwork(p, [67.5, -12], [36.6, -12], 35.55);
  // metal roofs, nearly flat, with their low ridges
  const [E, W] = [-16.6, -123.4];
  twice(p, ZINC, [[72.7, -11.95, 35.5], [72.7, -128.05, 35.5], [67.8, W, 36.5], [67.8, E, 36.5]]);
  twice(p, ZINC, [[67.8, E, 36.5], [67.8, W, 36.5], [62.75, -118.9, 35.4], [62.75, -26.1, 35.4]]);
  twice(p, ZINC, [[72.7, -11.95, 35.5], [67.8, E, 36.5], [36.3, E, 36.5], [36.3, -11.95, 35.5]]);
  twice(p, ZINC, [[67.8, E, 36.5], [62.75, -26.1, 35.4], [33.5, -26.1, 35.4], [33.5, E, 36.5]]);
  twice(p, ZINC, [[72.7, -128.05, 35.5], [18, -128.05, 35.5], [18, W, 36.5], [67.8, W, 36.5]]);
  twice(p, ZINC, [[67.8, W, 36.5], [27.5, W, 36.5], [33.5, -118.9, 35.4], [62.75, -118.9, 35.4]]);
  twice(p, ZINC, [[27.5, W, 36.5], [18, W, 36.5], [18, -118.9, 35.4], [21.5, -118.9, 35.4]]);
  twice(p, ZINC, [[27.5, W, 36.5], [33.5, -118.9, 35.4], [33.5, -25, 35.4], [27.5, -25, 36.5]]);
  twice(p, ZINC, [[27.5, W, 36.5], [21.5, -118.9, 35.4], [21.5, -25, 35.4], [27.5, -25, 36.5]]);
  twice(p, ZINC, [[21.5, -113.4, 35.4], [0, -113.4, 35.2], [0, -118.9, 36.1], [21.5, -118.9, 35.5]]);
  for (const [a, b] of [[[67.8, E, 36.55], [67.8, W, 36.55]], [[67.8, W, 36.55], [18, W, 36.55]], [[27.5, W, 36.55], [27.5, -25.2, 36.55]], [[67.8, E, 36.55], [36.4, E, 36.55]]] as Array<[P3, P3]>) roll(p, a, b, 0.07);
  // wings between the small courts
  for (const [z, a, b] of [[-56.7, -51.1 - 3.1, -62 + 2.9], [-83.3, -78 - 2.9, -88.9 + 3]]) {
    twice(p, ZINC, [[62.75, a, 35.4], [33.5, a, 35.4], [28.6, z, 36.3], [66.9, z, 36.3]]);
    twice(p, ZINC, [[62.75, b, 35.4], [33.5, b, 35.4], [28.6, z, 36.3], [66.9, z, 36.3]]);
    roll(p, [28.6, z, 36.32], [66.9, z, 36.32], 0.07);
  }
  // slopes to the courts
  const side = [3.3, 3.9];
  hollow(p, [36.8, 58.85, -51.1, -29.3], [...side, 3.1, 3.2], 29, 35.4);
  hollow(p, [36.8, 58.85, -78, -62], [...side, 2.9, 2.9], 29, 35.4);
  hollow(p, [36.8, 58.85, -114.4, -88.9], [...side, 4.5, 3], 29, 35.4);
  // Arkadenhof: the east end rises to the hall
  const [c, z0, z1] = [17.15, -110.1, -30];
  twice(p, SLATE, [[c, z0, 29], [c, z1, 29], [21.5, z1 + 4.6, 35.4], [21.5, z0 - 3.3, 35.4]]);
  twice(p, SLATE, [[0, z0, 29], [c, z0, 29], [21.5, z0 - 3.3, 35.4], [0, z0 - 3.3, 35.4]]);
  twice(p, SLATE, [[0, z1, 29], [c, z1, 29], [21.5, z1 + 4.6, 35.4], [0, z1 + 4.6, 35.6]]);
  roll(p, [c, z0, 29], [21.5, z0 - 3.3, 35.4]); roll(p, [21.5, z0 - 3.3, 35.45], [21.5, z1 + 4.6, 35.45], 0.07);
  roll(p, [c, z1, 29], [21.5, z1 + 4.6, 35.4]); roll(p, [21.5, z0 - 3.3, 35.45], [0, z0 - 3.3, 35.45], 0.07);

  corner(p, 65.9, 76.65, -18.85, -8.15, 69.2, 73.35, -15.2, -11.1);
  corner(p, 65.9, 76.65, -131.85, -121.1, 69, 73, -128.6, -124.8);
  hall(p);
  things(p);
}

/** steep slate stump over a corner pavilion with a railed platform and a flagpole */
function corner(p: Part, u0: number, u1: number, z0: number, z1: number, a0: number, a1: number, b0: number, b1: number) {
  const [y0, y1] = [29, 41.5];
  const base: P3[] = [[u0, z1, y0], [u1, z1, y0], [u1, z0, y0], [u0, z0, y0]];
  const top: P3[] = [[a0, b1, y1], [a1, b1, y1], [a1, b0, y1], [a0, b0, y1]];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    twice(p, SLATE, [base[i], base[k], top[k], top[i]]);
    // broad ribbed lead hips
    roll(p, base[i], top[i], 0.2);
    for (const s of [1, -1]) p.detail(0.16, () => { for (let j = 1; j < 14; j++) { const t = j / 14; p.box(LEAD, AXIS + s * (base[i][0] + (top[i][0] - base[i][0]) * t) - 0.23, AXIS + s * (base[i][0] + (top[i][0] - base[i][0]) * t) + 0.23, y0 + (y1 - y0) * t - 0.05, y0 + (y1 - y0) * t + 0.05, base[i][1] + (top[i][1] - base[i][1]) * t - 0.23, base[i][1] + (top[i][1] - base[i][1]) * t + 0.23); } });
  }
  for (const s of [1, -1]) {
    const [l, r] = s > 0 ? [a0, a1] : [-a1, -a0];
    const ring: Pt2[] = [[AXIS + l, b1], [AXIS + r, b1], [AXIS + r, b0], [AXIS + l, b0]];
    p.run(ring, [[0.1, 41.35], [0.24, 41.5], [0.12, 41.65], [-0.05, 41.8], [-0.08, 42.35], [0.12, 42.55], [0.3, 42.65], [0.3, 42.9], [0.18, 43]], LEAD, true);
    p.volume([[AXIS + l - 0.2, b0 - 0.2], [AXIS + r + 0.2, b0 - 0.2], [AXIS + r + 0.2, b1 + 0.2], [AXIS + l - 0.2, b1 + 0.2]], 42.99, 43, ZINC, ZINC);
    for (let i = 0; i < 4; i++) p.on(ring[i], ring[(i + 1) % 4], (q, len) => {
      parapet(q, LEAD, 0.05, len - 0.05, 43, 1, 0.05, 0.36, true, 0.14);
      q.box(LEAD, -0.2, 0.14, 43, 44.2, -0.12, 0.22, true);
      q.lathe(LEAD, [[0.06, 44.2], [0.14, 44.35], [0.04, 44.5], [0, 44.8]], -0.03, 0.05, 6);
    });
    const [cx, cz] = [AXIS + s * (a0 + a1) / 2, (b0 + b1) / 2];
    p.lathe('#d9d6cc', [[0.09, 43], [0.08, 46], [0.05, 51.4], [0.12, 51.45], [0.12, 51.6], [0, 51.7]], cx, cz, 8);
    flag(p, cx, 49.1, cz, 3.2, 2.1, s);
  }
}

/** red, white and red flag in a light wind */
function flag(p: Part, x: number, y: number, z: number, w: number, h: number, seed: number) {
  p.curve(() => {
    for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
      const at = (a: number, b: number): V3 => { const t = a / 10; return [x + 0.06 + t * w * 0.82, y + (b * h) / 3 - t * t * 0.75, z + Math.sin(t * 6.5 + seed) * 0.22 * t - t * w * 0.35]; };
      const c = j === 1 ? '#efece6' : '#b9262b';
      const [a, b, d, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      p.quad(c, a, b, d, e);
      p.quad(c, e, d, b, a, 0.92);
    }
  });
}

/** great roof over the festival hall */
function hall(p: Part) {
  const [y0, y1, U, u, a, b, c, d] = [37.05, 46.1, 36.1, 31.6, -9.6, -14, -19.95, -24.5];
  twice(p, SLATE, [[0, a, y0], [U, a, y0], [u, b, y1], [0, b, y1]]);
  twice(p, SLATE, [[0, d, y0], [U, d, y0], [u, c, y1], [0, c, y1]]);
  twice(p, SLATE, [[U, a, y0], [U, d, y0], [u, c, y1], [u, b, y1]]);
  twice(p, ZINC, [[0, b, y1], [u, b, y1], [28.6, -17, 46.9], [0, -17, 46.9]]);
  twice(p, ZINC, [[0, c, y1], [u, c, y1], [28.6, -17, 46.9], [0, -17, 46.9]]);
  twice(p, ZINC, [[u, b, y1], [u, c, y1], [28.6, -17, 46.9]]);
  roll(p, [U, a, y0], [u, b, y1], 0.13); roll(p, [U, d, y0], [u, c, y1], 0.13);
  for (const [e, f] of [[[0, b], [u, b]], [[0, c], [u, c]], [[u, b], [u, c]]] as Array<[Pt2, Pt2]>) {
    roll(p, [...e, y1], [...f, y1], 0.13);
    ironwork(p, e, f, y1 + 0.1, 1.5);
  }
  for (const s of [1, -1]) for (const z of [b, c]) vane(p, AXIS + s * u, y1 + 0.1, z, 3.6, IRON);
  // deck of the gutter round the foot, with its stone edge towards the wings and the court
  twice(p, ZINC, [[0, a, 37], [U + 0.6, a, 37], [U + 0.6, -7.9, 36.95], [0, -7.9, 36.95]]);
  twice(p, ZINC, [[0, d, 37], [0, -25.4, 36.95], [U + 0.6, -25.4, 36.95], [U + 0.6, d, 37]]);
  twice(p, ZINC, [[U, a, 37], [U, d, 37], [U + 0.6, d, 36.95], [U + 0.6, a, 36.95]]);
  const R = U + 0.6;
  p.run([[AXIS - R, -7.9], [AXIS - R, -25.4], [AXIS + R, -25.4], [AXIS + R, -7.9]].reverse() as Pt2[], [[0, 35], [0, 36.2], [0.12, 36.3], [0.24, 36.55], [0.24, 36.95], [0, 37]], SHADE);
  // cross roofs behind the great and the two inner small towers
  for (const [x, w, top, back, front] of [[AXIS, 4.6, 45.6, -14.2, -5.2], [AXIS + 20.4, 2.9, 41.4, -11.75, -8.6], [AXIS - 20.4, 2.9, 41.4, -11.75, -8.6]]) {
    const [l, r, t, t2]: V3[] = [[x - w, y0, front], [x + w, y0, front], [x, top, front], [x, top, back]];
    p.up(SLATE, l, t, t2); p.up(SLATE, l, t2, [x - w, y0, a]);
    p.up(SLATE, r, t, t2); p.up(SLATE, r, t2, [x + w, y0, a]);
    p.limb(LEAD, t, t2, 0.1, 0.1, 5);
    for (const s of [-1, 1]) p.limb(LEAD, [x + s * w, y0, a], t2, 0.1, 0.1, 5);
  }
  // two rows of small vents with steep hoods
  const vent = (x: number, z: number, ry: number, y: number) => {
    const q = new Part();
    const k = 0.485;
    const [w, h] = [0.42, 1.25];
    q.prism('#262a30', [[-w * 0.6, 0.05], [w * 0.6, 0.05], [0, h * 0.72]], -0.02, 0);
    for (const s of [-1, 1]) {
      const o: Pt2[] = [[s * (w + 0.1), 0], [0, h + 0.2], [0, h - 0.18], [s * (w - 0.12), 0]];
      q.prism(LEAD, s > 0 ? o : [...o].reverse(), 0, 0.12);
      const [e, t, f, g]: V3[] = [[s * w, 0, 0.05], [0, h, 0.05], [0, h, -h * k], [s * w, 0, 0]];
      q.up(LEAD, e, t, f); q.up(LEAD, e, f, g);
    }
    q.lathe(LEAD, [[0.05, h], [0.03, h + 0.3], [0.09, h + 0.4], [0.02, h + 0.55], [0, h + 0.75]], 0, 0.05, 5);
    p.add(q, x, y, z, ry);
  };
  const at = (y: number, near: number, far: number) => near + ((far - near) * (y - y0)) / (y1 - y0);
  for (let i = -9; i <= 9; i++) {
    const [lo, hi] = [i * 3.78, (i + 0.5) * 3.78];
    const free = (x: number, y: number, front: boolean) => !front || (Math.abs(x) > 4.9 && Math.abs(Math.abs(x) - 20.4) > (y > 40 ? 1.4 : 3.2));
    for (const [z, zz, ry, f] of [[a, b, 0, true], [d, c, Math.PI, false]] as Array<[number, number, number, boolean]>) {
      if (Math.abs(lo) < 34.5 && free(lo, 38, f)) vent(AXIS + lo, at(38, z, zz), ry, 38);
      if (Math.abs(hi) < 32.6 && free(hi, 42, f)) vent(AXIS + hi, at(42.4, z, zz), ry, 42.4);
    }
  }
  for (const s of [1, -1]) {
    for (const z of [-12, -17, -22]) vent(AXIS + s * at(38, U, u), z, (s * Math.PI) / 2, 38);
    for (const z of [-15.2, -18.8]) vent(AXIS + s * at(42.4, U, u), z, (s * Math.PI) / 2, 42.4);
  }
}

/** chimneys, solar panels and hatches after the aerial photograph */
function things(p: Part) {
  const pairs = (u: number, z: number, along: boolean, y: number) => { for (const s of [1, -1]) for (const k of [-0.42, 0.42]) stack(p, AXIS + s * (u + (along ? k : 0)), z + (along ? 0 : k), y - 0.4, y + 1.35 + 0.2 * noise(u, z), along ? 0.72 : 0.95, along ? 0.95 : 0.72); };
  for (const z of [-114, -110.4, -106.8, -103.3, -99.4, -95.9, -92.4, -89, -75, -71, -66, -50, -46.4, -42.6, -39, -35.4, -31.6]) pairs(63.3, z, false, 35.6);
  for (const u of [58, 55.6, 54, 50.4, 47, 45, 43, 39.6, 36, 25, 22]) pairs(u, -119.5, true, 35.6);
  for (const z of [-109.6, -107.6, -73, -69, -40, -36.5]) pairs(31.6, z, false, 35.9);
  for (const u of [58, 54.4, 48.5, 44, 40]) pairs(u, -25, true, 35.6);
  const panels = (u0: number, u1: number, z0: number, z1: number, y: (u: number, z: number) => number, nu: number, nz: number) => {
    for (const s of [1, -1]) for (let i = 0; i < nu; i++) for (let j = 0; j < nz; j++) {
      const [a, b] = [u0 + ((u1 - u0) * i) / nu + 0.03, u0 + ((u1 - u0) * (i + 1)) / nu - 0.03];
      const [c, d] = [z0 + ((z1 - z0) * j) / nz + 0.03, z0 + ((z1 - z0) * (j + 1)) / nz - 0.03];
      const v = (u: number, z: number): V3 => [AXIS + s * u, y(u, z) + 0.12, z];
      const [e, f, g, h] = [v(a, c), v(b, c), v(b, d), v(a, d)];
      p.up('#1d2733', e, f, g); p.up('#1d2733', e, g, h);
    }
  };
  panels(69.2, 70.8, -119.6, -86.5, (u) => 36.5 - ((u - 67.8) / 4.9), 1, 28);
  panels(20.4, 63.2, -127, -125.4, (_, z) => 36.5 + (z + 123.4) / 4.65, 36, 1);
  panels(22.6, 25.8, -115.2, -33, (u) => 35.4 + (u - 21.5) * 0.183, 2, 66);
  panels(28.8, 32, -98, -86.5, (u) => 36.5 - (u - 27.5) * 0.183, 2, 9);
  // raised skylight on the inner wings
  for (const s of [1, -1]) {
    const x = AXIS + s * 30.4;
    p.box(ZINC, x - 1, x + 1, 35.8, 36.9, -104.6, -100.4, true);
    p.quad('glass#5b6b72', [x - 1, 36.9, -100.4], [x + 1, 36.9, -100.4], [x, 37.5, -100.9], [x, 37.5, -100.9]);
    for (const t of [-1, 1]) { p.up('glass#5b6b72', [x + t, 36.92, -100.4], [x, 37.5, -100.9], [x, 37.5, -104.1]); p.up('glass#5b6b72', [x + t, 36.92, -100.4], [x, 37.5, -104.1], [x + t, 36.92, -104.6]); }
  }
}
