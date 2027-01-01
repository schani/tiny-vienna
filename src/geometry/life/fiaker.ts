import { area, definePanel } from './rideAtlas';
import { shapes, type Shapes } from './ride';
import { add, curve, HUE, JOINT, ringPoint, scale, Solid, unit, type P3, type Ring } from './solid';

/**
 * Fiaker after the photographs in reference/streets/fiaker: warmblood horses in breast collar harness with ear bonnets, and an open landau
 * whose front wheels turn with the pole. Horse: z forward, the origin on the ground between fore and hind legs. Coach: the origin on the
 * ground below the rear axle.
 */

/** from the rear axle to the front axle, and from there to the middle of the horses */
export const COACH_BASE = 1.85, POLE = 2.65;
/** sideways place of each horse */
export const PAIR = 0.5;
/** coachman and guests: height of the floor under their feet and of the hip above it, how far ahead the feet stand */
export const SEATS = [
  { drives: true, x: 0, z: COACH_BASE - 0.16, floor: 0.965, hip: 0.62, feet: 0.55 },
  { drives: false, x: 0.25, z: -0.02, floor: 0.51, hip: 0.61, feet: 0.52 },
  { drives: false, x: -0.25, z: -0.02, floor: 0.51, hip: 0.61, feet: 0.52 },
];
/** ahead of the middle of the horses, and behind the rear axle */
export const FIAKER_NOSE = 1.75, FIAKER_TAIL = 0.75;

const make = (fn: (b: Solid, lod: number) => void): Shapes => shapes((lod) => { const b = new Solid(); fn(b, lod); return b.build(); });

/** ring on the pad of a horse that the reins run through, as scripts/vehicles/horse.py lays it */
const TERRET: P3 = [0.187, 1.5, 0.233];

// ---------- coach ----------
const WOOD = { hue: HUE.A, rough: 0.22 };
const TRIM = { hue: HUE.B, rough: 0.35 };
const PLUSH = { hue: HUE.C, rough: 0.7 };
const IRON = { color: '#1b1b1d', rough: 0.5 };
const BRASS = { color: '#ba9051', rough: 0.28 };
const LEATHER = { color: '#38241d', rough: 0.53 };
const FRONT_R = 0.47, REAR_R = 0.61, TRACK = 0.66;

function spoked(b: Solid, side: number, r: number, z: number, turning: boolean, lod: number): void {
  const x = side * TRACK, seg = [36, 16, 10][lod], n = turning ? 12 : 14;
  b.with({ joint: turning ? 27 : JOINT.WHEEL, pivot: [x, r, z] }, () => {
    const hoopAt = (r0: number, r1: number, w: number) => {
      const p: Array<[number, number]> = [[r0, -w], [r1, -w], [r1, w], [r0, w], [r0, -w]];
      b.lathe(p, seg, [x, r, z]);
    };
    b.with(TRIM, () => {
      hoopAt(r - 0.055, r - 0.018, 0.02);
      const step = lod === 2 ? 3 : lod ? 2 : 1;
      for (let k = 0; k < n; k += step) {
        const a = (k / n) * Math.PI * 2, d: P3 = [0, Math.cos(a), Math.sin(a)];
        b.bar([add([x, r, z], scale(d, 0.05)), add([x + side * 0.012, r, z], scale(d, r * 0.45)), add([x, r, z], scale(d, r - 0.05))], lod ? 0.018 : [0.021, 0.016, 0.018], lod ? 3 : 6, false);
      }
      b.lathe([[0.02, -0.09], [0.055, -0.08], [0.075, -0.02], [0.075, 0.02], [0.05, 0.07], [0.02, 0.09]], lod ? 6 : 12, [x, r, z]);
    });
    b.with({ color: '#1f1f21', rough: 0.85 }, () => hoopAt(r - 0.02, r, 0.022));
    if (!lod) b.with(BRASS, () => hoopAt(r - 0.042, r - 0.037, 0.021));
    if (!lod) b.with({ color: '#c9b375', rough: 0.25 }, () => b.ball([0.03, 0.035, 0.035], x + side * 0.09, r, z, 8));
  });
}

definePanel('fiaker-plate', 0.26, 0.2, 200, (pen) => {
  pen.rect(-1, -1, 3, 3, '#e8c51a', 'gloss').rect(0.012, 0.012, 0.236, 0.176, '#141414', 'gloss', 0.012).text('F38', 0.13, 0.1, 0.11, '#e8c51a', 'gloss', { mid: true });
});

const T = COACH_BASE;
/** edge of the body from the side: z, foot, rim, half width at the rim */
const TUB = [[1.42, 0.86, 1.18, 0.5], [1.3, 0.66, 1.17, 0.54], [1.05, 0.52, 1.1, 0.57], [0.75, 0.47, 1.04, 0.585], [0.45, 0.47, 1.04, 0.59], [0.15, 0.55, 1.12, 0.59], [-0.1, 0.72, 1.26, 0.585], [-0.32, 0.95, 1.4, 0.57], [-0.45, 1.15, 1.46, 0.55]];

export const coachShapes = (): Shapes => make((b, lod) => {
  const n = [22, 8, 4][lod], m = [14, 8, 5][lod];
  const tub = (k: number) => (i: number, j: number): P3 => {
    const z = 1.42 - (1.87 * j) / n, [foot, rim, half] = curve(TUB, z);
    const u = (i / m) * 2 - 1, a = Math.min(1, Math.abs(u) * 1.7), c = Math.max(0, Math.abs(u) * 1.7 - 0.7);
    // floor, rounded chine, side
    const x = Math.sign(u) * (half - 0.1 + 0.1 * Math.min(1, c * 1.4) ** 0.7) * Math.min(1, a) * k, h = Math.min(1, c) ** 1.4;
    return [x, foot + (1 - k) * 0.6 + (rim - foot - (1 - k) * 0.6) * h, z];
  };
  b.with(WOOD, () => b.grid(m, n, (i, j) => tub(1)(m - i, j)));
  b.with(PLUSH, () => b.grid(m, n, tub(0.95)));
  b.with(WOOD, () => {
    // front and back wall
    const wall = (j: number) => Array.from({ length: m + 1 }, (_, i) => tub(1)(i, j));
    b.face(wall(0).reverse()).face(wall(n));
    // boot under the coachman
    b.loft([{ at: [0, 1.0, T + 0.16], rx: 0.38, ry: 0.15, n: 5 }, { at: [0, 1.08, T + 0.08], rx: 0.42, ry: 0.23, n: 5 }, { at: [0, 1.1, T - 0.2], rx: 0.43, ry: 0.26, n: 5 }, { at: [0, 1.0, 1.4], rx: 0.45, ry: 0.2, n: 5 }], lod ? 6 : 16);
    // dashboard
    b.with({}, () => b.strap([[0, 0.93, T + 0.1], [0, 0.94, T + 0.5], [0, 1.06, T + 0.72], [0, 1.26, T + 0.82]], [[0, 1, 0], [0, 1, -0.2], [0, 0.6, -0.8], [0, 0.1, -1]], 0.8, 0.03));
    // mudguards
    const guard = (z: number, r: number, from: number, to: number) => {
      const k = lod ? 5 : 12;
      for (const s of [1, -1]) {
        const pts = Array.from({ length: k + 1 }, (_, i) => { const a = from + ((to - from) * i) / k; return [[s * (TRACK + 0.01), r + 0.03 + Math.sin(a) * (r + 0.1), z + Math.cos(a) * (r + 0.1)], [0, Math.sin(a), Math.cos(a)]] as [P3, P3]; });
        b.strap(pts.map((p) => p[0]), pts.map((p) => p[1]), 0.2, 0.014);
        b.strap([...pts].reverse().map((p) => p[0]), [...pts].reverse().map((p) => scale(p[1], -1)), 0.2, 0.002);
      }
    };
    guard(0, REAR_R, 0.45, 2.75);
    guard(T, FRONT_R + 0.06, 0.9, 2.5);
  });
  // moulding along the rim, door
  b.with(TRIM, () => { for (const s of [1, -1]) b.bar(Array.from({ length: n + 1 }, (_, j) => { const p = tub(1)(s > 0 ? m : 0, j); return [p[0], p[1] + 0.005, p[2]] as P3; }), 0.018, lod ? 3 : 6); });
  if (!lod) b.with({ ...IRON }, () => { for (const s of [1, -1]) for (const z of [0.42, 0.88]) b.bar([[s * 0.602, 1.02, z], [s * 0.603, 0.8, z], [s * 0.57, 0.56, z]], 0.005, 4); });
  b.with({ color: '#c9b375', rough: 0.25 }, () => { if (!lod) for (const s of [1, -1]) b.bar([[s * 0.61, 0.93, 0.5], [s * 0.625, 0.93, 0.56], [s * 0.61, 0.93, 0.62]], 0.01, 5); });
  if (!lod) b.with(BRASS, () => {
    // Narrow double lining follows the rolled edge of the door.
    for (const side of [-1, 1]) for (const below of [0.035, 0.048]) {
      b.bar(Array.from({ length: n + 1 }, (_, j): P3 => {
        const [x, y, z] = tub(1)(side > 0 ? m : 0, j);
        return [x + side * 0.002, y - below, z];
      }), 0.0025, 4);
    }
  });
  // seats with buttons
  b.with(PLUSH, () => {
    const tuft = (w: number, h: number, at: P3, tilt: number) => {
      const [p, q] = lod ? [2, 2] : [16, 8];
      b.grid(p, q, (i, j) => {
        const u = i / p - 0.5, v = j / q - 0.5, edge = Math.min(1, 6 * (0.5 - Math.abs(u)), 5 * (0.5 - Math.abs(v)));
        const d = 0.05 * Math.sqrt(Math.max(0, edge)) - (lod ? 0 : 0.016 * (0.5 - 0.5 * Math.cos(u * p * Math.PI)) * (0.5 - 0.5 * Math.cos(v * q * Math.PI)));
        return [at[0] - u * w * Math.sign(Math.cos(tilt) || 1) * (Math.cos(tilt) >= 0 ? -1 : 1), at[1] + v * h * Math.cos(tilt) + d * Math.sin(tilt) * 1, at[2] - v * h * Math.sin(tilt) + d * Math.cos(tilt)];
      });
    };
    b.block(1.02, 0.2, 0.5, 0, 0.92, 0.02, lod ? 0 : 0.05).block(0.98, 0.18, 0.4, 0, 0.9, 1.18, lod ? 0 : 0.05);
    tuft(1.06, 0.55, [0, 1.24, -0.27], 0.28);
    b.with({}, () => b.block(1.0, 0.34, 0.07, 0, 1.14, 1.37, lod ? 0 : 0.03));
    b.block(0.8, 0.13, 0.42, 0, 1.42, T - 0.14, lod ? 0 : 0.05);
  });
  b.with(IRON, () => { b.block(0.78, 0.09, 0.4, 0, 1.33, T - 0.14); if (lod < 2) b.bar([[-0.4, 1.42, T - 0.36], [-0.4, 1.62, T - 0.38], [0.4, 1.62, T - 0.38], [0.4, 1.42, T - 0.36]], 0.012, 5); });
  // folded hood
  b.with({ color: '#17171a', rough: 0.6 }, () => {
    const folds = lod ? 2 : 5;
    for (let k = 0; k < folds; k++) {
      const t = k / Math.max(1, folds - 1);
      b.loft([{ at: [0, 1.5 + t * 0.16, -0.24 - t * 0.02], rx: 0.6, ry: 0.035, n: 5 }, { at: [0, 1.49 + t * 0.17, -0.45], rx: 0.64, ry: 0.05, n: 5 }, { at: [0, 1.46 + t * 0.17, -0.66 - t * 0.04], rx: 0.63, ry: 0.035, n: 5 }], lod ? 6 : 16);
    }
    if (!lod) for (const s of [1, -1]) b.bar([[s * 0.6, 1.2, 0.02], [s * 0.64, 1.46, -0.2], [s * 0.65, 1.62, -0.42]], 0.014, 6);
  });
  // undercarriage: perch, springs, axles, turntable
  b.with(TRIM, () => {
    if (lod < 2) {
      b.bar([[0, 0.6, 0.02], [0, 0.42, 0.3], [0, 0.42, 1.2], [0, 0.68, T]], 0.03, lod ? 4 : 8);
      for (const s of [1, -1]) {
        const arc = (up: number) => Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [s * 0.46, REAR_R + 0.13 + up * (0.1 * (1 - t * t)), t * 0.32 - 0.1] as P3; });
        b.bar(arc(1), 0.018, lod ? 3 : 6).bar(arc(-1), 0.018, lod ? 3 : 6);
        b.bar([[s * 0.46, REAR_R + 0.23, 0], [s * 0.5, 1.0, -0.25]], 0.02, 5);
      }
    }
    b.bar([[-TRACK, REAR_R, 0], [TRACK, REAR_R, 0]], 0.028, lod ? 4 : 8);
  });
  b.with({ ...TRIM, joint: JOINT.FORK, pivot: [0, FRONT_R, T] }, () => {
    b.bar([[-TRACK, FRONT_R, T], [TRACK, FRONT_R, T]], 0.028, lod ? 4 : 8);
    if (lod < 2) {
      b.post([[0.24, 0.68], [0.26, 0.7], [0.24, 0.73]], lod ? 8 : 20, 0, T);
      for (const s of [1, -1]) {
        const arc = (up: number) => Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [s * 0.42, FRONT_R + 0.12 + up * (0.08 * (1 - t * t)), T + t * 0.36] as P3; });
        b.bar(arc(1), 0.017, lod ? 3 : 6).bar(arc(-1), 0.017, lod ? 3 : 6);
        b.bar([[s * 0.36, FRONT_R + 0.02, T], [s * 0.36, 0.66, T + 0.45], [s * 0.3, 0.7, T + 0.68]], 0.02, 5);
      }
    }
    // splinter bar and pole
    b.bar([[-0.8, 0.7, T + 0.7], [0.8, 0.7, T + 0.7]], 0.026, lod ? 4 : 8);
    const end = T + POLE + 1.02;
    b.with({ hue: HUE.OWN, color: '#30231e', rough: 0.38 }, () =>
      b.bar([[0, 0.6, T], [0, 0.7, T + 0.7], [0, 0.86, T + 2.2], [0, 0.98, end]], lod ? 0.03 : [0.04, 0.038, 0.034, 0.024], lod ? 6 : 12));
    b.with({ ...BRASS, hue: HUE.OWN }, () => {
      b.bar([[0, 0.972, end - 0.1], [0, 0.98, end], [0, 0.981, end + 0.012]], [0.031, 0.03, 0.022], lod ? 6 : 14);
      if (lod) return;
      for (const s of [-1, 1]) {
        // Pole chain, from the ferrule to a buckle on the inner breast
        // collar. Keep its sag forward of the chest (photo 8).
        const link = (x: number, y: number, z: number, tilted: boolean, long: number, wide: number) => {
          b.bar(Array.from({ length: 13 }, (_, i): P3 => {
            const a = i * Math.PI / 6, u = long * Math.cos(a), v = wide * Math.sin(a);
            return [s * (x + u), y + (tilted ? v : 0), z - 0.55 * u + (tilted ? 0 : v)];
          }), 0.0038, 5, false);
        };
        link(0.038, 0.98, end - 0.05, true, 0.024, 0.017);
        for (let i = 0; i < 10; i++) {
          const t = i / 9;
          link(0.067 + t * 0.276, 0.98 + 0.071 * t - 0.041 * Math.sin(Math.PI * t), end - 0.064 - 0.152 * t, i % 2 === 1, 0.021, 0.01);
        }
        const z = T + POLE;
        b.with(LEATHER, () => b.strap([[s * 0.34, 1.05, z + 0.805], [s * 0.39, 1.077, z + 0.746], [s * 0.46, 1.099, z + 0.735]], [[0, 0, 1], [0, 0, 1], [0, 0, 1]], 0.037, 0.008));
        b.ball([0.016, 0.016, 0.009], s * 0.46, 1.1, z + 0.746, 8);
      }
    });
  });
  if (!lod) b.with({ ...LEATHER, joint: 28, pivot: [0, FRONT_R, T] }, () => {
    for (const s of [1, -1]) for (const k of [1, -1]) {
      const [x, y, z] = TERRET;
      // Pass above the croup before falling towards the dashboard.
      b.bar([[s * PAIR + k * x, y, T + POLE + z], [s * PAIR + k * 0.17, 1.59, T + 2.15], [s * 0.32 + k * 0.07, 1.62, T + 1.6], [s * 0.075, 1.8, T + 0.36]], 0.007, 5);
    }
  });
  for (const s of [1, -1]) {
    spoked(b, s, REAR_R, 0, false, lod);
    spoked(b, s, FRONT_R, T, true, lod);
  }
  // lanterns, steps, plate
  if (lod < 2)
    for (const s of [1, -1]) {
      const [x, z] = [s * 0.56, 1.52];
      b.with({ color: '#b9bcc0', rough: 0.2 }, () => { b.bar([[s * 0.44, 1.1, z], [x, 1.16, z], [x, 1.28, z]], 0.012, 5).block(0.13, 0.03, 0.13, x, 1.3, z).block(0.14, 0.03, 0.14, x, 1.5, z).post([[0.06, 1.51], [0.05, 1.56], [0.02, 1.6], [0.001, 1.62]], lod ? 6 : 10, x, z); });
      if (!lod) b.with(BRASS, () => {
        for (const a of [-0.055, 0.055]) for (const c of [-0.055, 0.055])
          b.bar([[x + a, 1.31, z + c], [x + a, 1.49, z + c]], 0.006, 6);
        b.post([[0.071, 1.51], [0.072, 1.52], [0.055, 1.532]], 12, x, z);
      });
      b.with({ hue: HUE.SIGN, color: '#e8d9a8', rough: 0.15 }, () => b.block(0.105, 0.17, 0.105, x, 1.4, z));
      b.with(IRON, () => b.bar([[s * 0.5, 0.5, 0.65], [s * 0.66, 0.36, 0.65]], 0.012, 5).block(0.16, 0.02, 0.26, s * 0.68, 0.36, 0.65));
      b.with({ hue: HUE.TAIL, color: '#c0140f', rough: 0.3 }, () => b.ball([0.05, 0.05, 0.015], s * 0.36, 0.86, -0.38, lod ? 5 : 10));
    }
  if (!lod) b.with(IRON, () => {
    for (const x of [-0.085, 0.085]) b.bar([[x, REAR_R, 0], [x, 0.42, -0.04]], 0.009, 5);
    b.block(0.27, 0.21, 0.016, 0, 0.42, -0.05, 0.006);
  });
  if (!lod) b.with({ hue: HUE.MAP }, () => b.decal([0, 0.42, -0.06], [-0.13, 0, 0], [0, 0.1, 0], area('fiaker-plate')));
});

