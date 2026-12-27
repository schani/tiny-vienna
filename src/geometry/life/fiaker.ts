import { area, definePanel } from './rideAtlas';
import { HORSE, shapes, type Shapes } from './ride';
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

// ---------- horse ----------
// z, height of the middle, half width, half height, squareness
const TRUNK = [
  [0.83, 1.17, 0.05, 0.08], [0.79, 1.17, 0.13, 0.19], [0.68, 1.18, 0.2, 0.28], [0.52, 1.215, 0.235, 0.335], [0.36, 1.235, 0.255, 0.355], [0.12, 1.195, 0.28, 0.335], [-0.14, 1.18, 0.29, 0.33],
  [-0.38, 1.205, 0.28, 0.325], [-0.6, 1.235, 0.27, 0.325], [-0.8, 1.225, 0.235, 0.29], [-0.95, 1.185, 0.165, 0.22], [-1.03, 1.16, 0.07, 0.11], [-1.05, 1.15, 0.02, 0.03],
];
const ring = (z: number, y: number, rx: number, ry: number, tilt = 0, n = 2.15): Ring => ({ at: [0, y, z], rx, ry, tilt, n });
const trunkAt = (z: number) => { const [y, rx, ry] = curve(TRUNK, z); return ring(z, y, rx, ry); };
/** point on the coat, `out` above it */
function coat(z: number, deg: number, out: number): [P3, P3] {
  const a = (deg * Math.PI) / 180, r = trunkAt(z), p = ringPoint(r, a), n = unit([Math.sin(a) / Math.max(0.05, r.rx), Math.cos(a) / Math.max(0.05, r.ry), z > 0.66 ? (z - 0.6) * 30 : 0]);
  return [add(p, scale(n, out)), n];
}
const strapOn = (b: Solid, list: Array<[number, number]>, width: number, out = 0.008) => {
  const q = list.map(([z, a]) => coat(z, a, out));
  b.strap(q.map((p) => p[0]), q.map((p) => p[1]), width, 0.01);
};
const NECK: Ring[] = [ring(1.2, 1.9, 0.07, 0.115, -0.62), ring(1.09, 1.78, 0.08, 0.145, -0.74), ring(0.95, 1.62, 0.1, 0.185, -0.8), ring(0.78, 1.46, 0.13, 0.235, -0.78), ring(0.58, 1.32, 0.17, 0.28, -0.62), ring(0.4, 1.25, 0.18, 0.29, -0.4)];
const FACE: Ring[] = [
  ring(1.665, 1.545, 0.028, 0.03, 0.86), ring(1.66, 1.57, 0.05, 0.058, 0.86), ring(1.625, 1.605, 0.058, 0.07, 0.86, 2.5), ring(1.56, 1.66, 0.052, 0.07, 0.86, 2.5), ring(1.48, 1.73, 0.056, 0.082, 0.86, 2.6),
  ring(1.39, 1.8, 0.072, 0.11, 0.86, 2.6), ring(1.3, 1.875, 0.088, 0.14, 0.82, 2.6), ring(1.22, 1.94, 0.09, 0.142, 0.7, 2.5), ring(1.14, 1.985, 0.075, 0.11, 0.55), ring(1.08, 2.0, 0.04, 0.06, 0.4),
];
/** hoop round a ring */
const hoop = (b: Solid, r: Ring, width: number, seg: number, grow = 0.007) => {
  const axis: P3 = [0, -Math.sin(r.tilt ?? 0), Math.cos(r.tilt ?? 0)];
  b.grid(seg, 1, (i, j) => add(ringPoint({ ...r, rx: r.rx + grow, ry: r.ry + grow }, (i / seg) * Math.PI * 2), scale(axis, (j ? -0.5 : 0.5) * width)), { closed: true });
};
const between = (rs: Ring[], z: number): Ring => {
  const [y, rx, ry, tilt, n] = curve(rs.map((r) => [r.at[2], r.at[1], r.rx, r.ry, r.tilt ?? 0, r.n ?? 2]), z);
  return ring(z, y, rx, ry, tilt, n);
};
/** limb from below to above: z, y, half width across and along */
const limb = (b: Solid, x: number, keys: number[][], seg: number) => b.loft(keys.map(([z, y, rx, rz]) => ({ at: [x, y, z] as P3, rx, ry: rz, tilt: Math.PI / 2 })), seg);

export const horseShapes = (): Shapes => make((b, lod) => {
  const seg = [20, 9, 5][lod], leg = [12, 6, 4][lod];
  const thin = <T,>(list: T[]) => (lod ? list.filter((_, i) => i % (lod + 1) === 0 || i === list.length - 1) : list);
  const LEATHER = { color: '#141214', rough: 0.45 };
  b.with({ hue: HUE.A, rough: 0.5, joint: JOINT.BODY }, () => {
    const zs = lod ? thin(TRUNK.map((t) => t[0])) : TRUNK.flatMap((t, i) => (i + 1 < TRUNK.length ? [t[0], (t[0] + TRUNK[i + 1][0]) / 2] : [t[0]]));
    b.loft(zs.map(trunkAt), seg);
  });
  const head = { joint: JOINT.HEAD, pivot: [0, 1.32, 0.6] as P3 };
  b.with({ hue: HUE.A, rough: 0.5, ...head }, () => {
    b.loft(thin(NECK), seg);
    b.loft(thin(FACE), seg);
  });
  // mane on the right side of the neck, forelock
  b.with({ hue: HUE.B, rough: 0.75, ...head }, () => {
    const crest = [[1.13, 2.03], [1.02, 1.98], [0.9, 1.865], [0.76, 1.73], [0.6, 1.62], [0.46, 1.575]];
    const n = lod ? 5 : 15;
    b.grid(3, n, (i, j) => {
      const [y] = curve(crest, 1.13 - (0.67 * j) / n), z = 1.13 - (0.67 * j) / n;
      const wave = lod ? 0 : Math.sin(j * 2.1) * 0.012;
      return ([[0.025, y - 0.03, z], [0.0, y + 0.035, z - 0.01], [-0.05 - 0.02 * (j / n), y - 0.05, z + 0.01], [-0.085 - 0.06 * (j / n), y - 0.2 + wave * 2, z + 0.05 + wave]] as P3[])[i];
    });
    if (lod < 2) b.loft([ring(1.39, 1.93, 0.012, 0.01, 0.8), ring(1.32, 1.995, 0.035, 0.018, 0.75), ring(1.2, 2.07, 0.03, 0.02, 0.5)], 6);
  });
  b.with({ hue: HUE.B, rough: 0.75, joint: JOINT.TAIL, pivot: [0, 1.36, -0.96] }, () =>
    limb(b, 0, [[-1.1, 0.36, 0.012, 0.02], [-1.14, 0.5, 0.055, 0.06], [-1.16, 0.75, 0.08, 0.085], [-1.15, 1.02, 0.072, 0.075], [-1.09, 1.24, 0.05, 0.052], [-0.98, 1.38, 0.035, 0.035]], lod ? 5 : 10)
  );
  for (const side of [0, 1]) {
    const x = side ? -1 : 1;
    const joint = (hind: number, part: number) => ({ joint: JOINT.LEG + 3 * (hind * 2 + side) + part, rough: 0.5 });
    const { fore, hind } = HORSE;
    b.with({ hue: HUE.A, ...joint(0, 0) }, () => limb(b, x * 0.135, [[fore.knee[0], 0.455, 0.036, 0.04], [fore.knee[0] + 0.004, 0.5, 0.05, 0.056], [0.498, 0.56, 0.047, 0.052], [0.495, 0.68, 0.052, 0.064], [0.49, 0.84, 0.07, 0.092], [0.5, 1.0, 0.09, 0.13], [0.52, 1.18, 0.09, 0.15], [0.52, 1.34, 0.05, 0.09]], leg));
    b.with({ hue: HUE.A, ...joint(1, 0) }, () => limb(b, x * 0.145, [[-0.775, 0.545, 0.034, 0.046], [-0.785, 0.6, 0.045, 0.068], [-0.765, 0.68, 0.042, 0.062], [-0.7, 0.8, 0.055, 0.085], [-0.63, 0.92, 0.085, 0.14], [-0.6, 1.06, 0.115, 0.2], [-0.6, 1.24, 0.12, 0.225], [-0.6, 1.38, 0.07, 0.14]], leg));
    for (const [h, l, dx] of [[0, fore, 0.135], [1, hind, 0.145]] as const) {
      const [k, f, t] = [l.knee, l.fetlock, l.toe];
      const at = (s: number, out = 0) => [k[0] + (f[0] - k[0]) * s + out, k[1] + (f[1] - k[1]) * s];
      b.with({ hue: HUE.B, ...joint(h, 1) }, () => limb(b, x * dx, [[...at(1.06), 0.03, 0.034], [...at(1), 0.041, 0.05], [...at(0.9), 0.037, 0.046], [...at(0.72), 0.028, 0.039], [...at(0.35), 0.03, 0.042], [...at(0.08), 0.04, 0.05], [...at(-0.05), 0.036, 0.042]], leg));
      const c = t[0] - 0.045;
      b.with({ hue: HUE.B, ...joint(h, 2) }, () => limb(b, x * dx, [[c - 0.012, 0.075, 0.05, 0.055], [c - 0.03, 0.1, 0.04, 0.045], [f[0] + 0.012, 0.14, 0.034, 0.038], [f[0], 0.18, 0.036, 0.042]], leg));
      b.with({ color: '#3a322c', ...joint(h, 2) }, () => limb(b, x * dx, [[c, 0, 0.062, 0.072], [c - 0.004, 0.02, 0.061, 0.07], [c - 0.014, 0.08, 0.05, 0.056], [c - 0.016, 0.086, 0.03, 0.03]], leg));
    }
  }
  if (lod === 2) return;
  // ear bonnet, bridle with blinkers
  b.with({ hue: HUE.C, rough: 0.85, ...head }, () => {
    for (const s of [1, -1]) b.loft(([{ at: [s * 0.078, 2.215, 1.235], rx: 0.004, ry: 0.004, tilt: Math.PI / 2 }, { at: [s * 0.07, 2.13, 1.215], rx: 0.026, ry: 0.02, tilt: Math.PI / 2 }, { at: [s * 0.06, 2.04, 1.18], rx: 0.03, ry: 0.03, tilt: Math.PI / 2 }] as Ring[]).reverse(), lod ? 5 : 10);
    if (!lod) for (const z of [1.31, 1.27, 1.23, 1.19]) { const r = between(FACE, z); b.grid(8, 1, (i, j) => ringPoint({ ...between(FACE, z - j * 0.045), rx: r.rx + 0.007, ry: between(FACE, z - j * 0.045).ry + 0.007 }, (i / 8 - 0.5) * 2.2)); }
  });
  b.with({ ...LEATHER, ...head }, () => {
    if (!lod) {
      hoop(b, between(FACE, 1.5), 0.022, 16);
      hoop(b, between(FACE, 1.33), 0.02, 16);
      hoop(b, between(NECK, 1.13), 0.024, 16);
    }
    for (const s of [1, -1]) {
      b.with({}, () => b.block(0.012, 0.12, 0.11, s * 0.112, 1.87, 1.38, 0.004, 1));
      if (!lod) b.strap([[s * 0.06, 1.63, 1.6], [s * 0.08, 1.75, 1.49], [s * 0.1, 1.9, 1.33], [s * 0.09, 2.02, 1.2]], [[s, 0, 0], [s, 0, 0], [s, 0, 0], [s, 0.4, 0]], 0.02, 0.008);
    }
  });
  if (!lod) {
    b.with({ color: '#0b0a0a', rough: 0.1, ...head }, () => { for (const s of [1, -1]) b.ball([0.016, 0.02, 0.024], s * 0.083, 1.9, 1.345, 8); });
    b.with({ color: '#17100e', rough: 0.8, ...head }, () => { for (const s of [1, -1]) b.ball([0.008, 0.014, 0.012], s * 0.044, 1.6, 1.655, 6); });
    b.with({ color: '#c9b375', rough: 0.25, ...head }, () => { for (const s of [1, -1]) b.ball([0.01, 0.028, 0.028], s * 0.064, 1.6, 1.59, 8); });
  }
  const B = { joint: JOINT.BODY };
  b.with({ hue: HUE.C, rough: 0.8, ...B }, () => b.grid(lod ? 4 : 10, lod ? 1 : 3, (i, j) => coat(0.42 - (j * 0.32) / (lod ? 1 : 3), (i / (lod ? 4 : 10) - 0.5) * 110, 0.012)[0]));
  b.with({ ...LEATHER, ...B }, () => {
    const loop = (n: number, z: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => [z, (i / n) * 360]);
    strapOn(b, loop(lod ? 8 : 24, 0.26), 0.075, 0.016);
    const breast: Array<[number, number]> = [[0.0, 100], [0.2, 101], [0.4, 102], [0.56, 103], [0.68, 104], [0.765, 108], [0.8, 130]];
    for (const s of [1, -1]) {
      const pts = breast.map(([z, a]) => coat(z, s * a, 0.014));
      const front: [P3, P3] = [[0, 1.05, 0.842], [0, -0.2, 1]];
      const all = [...pts.slice(0, -1), front];
      b.strap(all.map((q) => q[0]), all.map((q) => q[1]), 0.07, 0.014);
      strapOn(b, [[0.62, s * 100], [0.55, s * 70], [0.46, s * 40], [0.4, 0]], 0.026);
      // trace to the splinter bar
      b.bar([coat(0.0, s * 100, 0.02)[0], [s * 0.315, 1.07, -0.4], [s * 0.3, 0.92, -1.2], [s * 0.27, 0.72, -1.95]], 0.013, lod ? 3 : 5);
      strapOn(b, [[-0.55, 0], [-0.58, s * 40], [-0.62, s * 80], [-0.6, s * 97]], 0.024);
      if (!lod) strapOn(b, [[0.1, s * 101], [-0.2, s * 97], [-0.5, s * 95], [-0.75, s * 95], [-0.92, s * 95], [-1.0, s * 88]], 0.03);
    }
    strapOn(b, [[0.24, 0], [0, 0], [-0.3, 0], [-0.6, 0], [-0.85, 0]], 0.026);
  });
  if (!lod) {
    b.with({ color: '#c9b375', rough: 0.25, ...B }, () => { for (const s of [1, -1]) b.ball(0.02, ...add(coat(0.26, s * 24, 0.045)[0], [0, 0, 0]), 8).ball(0.022, ...coat(0.24, s * 100, 0.035)[0], 8); });
    // reins, on to the coachman's hands from the coach
    b.with({ ...LEATHER, ...B }, () => { for (const s of [1, -1]) b.bar([[s * 0.07, 1.6, 1.58], [s * 0.2, 1.68, 0.9], add(coat(0.26, s * 24, 0.05)[0], [0, 0, 0])], 0.008, 4); });
  }
});

// ---------- coach ----------
const WOOD = { hue: HUE.A, rough: 0.22 };
const TRIM = { hue: HUE.B, rough: 0.35 };
const PLUSH = { hue: HUE.C, rough: 0.7 };
const IRON = { color: '#1b1b1d', rough: 0.5 };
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
    b.bar([[0, 0.6, T], [0, 0.7, T + 0.7], [0, 0.86, T + 2.2], [0, 0.98, T + POLE + 0.95]], lod ? 0.03 : [0.04, 0.038, 0.034, 0.024], lod ? 4 : 8);
  });
  b.with({ ...IRON, joint: JOINT.FORK, pivot: [0, FRONT_R, T] }, () => { if (!lod) for (const s of [1, -1]) b.bar([[0, 0.98, T + POLE + 0.92], [s * 0.2, 0.96, T + POLE + 0.9], [s * PAIR, 1.05, T + POLE + 0.84]], 0.012, 5); });
  // the pads over the horses' backs to the hands
  if (!lod) b.with({ ...IRON, joint: JOINT.FORK, pivot: [0, FRONT_R, T] }, () => {
    for (const s of [1, -1]) for (const k of [1, -1]) {
      const [x, y, z] = coat(0.26, k * 24, 0.05)[0];
      b.bar([[s * PAIR + x, y, T + POLE + z], [s * 0.32 + k * 0.07, y + 0.02, T + 1.6], [s * 0.075, 1.8, T + 0.42]], 0.008, 4);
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
      b.with({ hue: HUE.SIGN, color: '#e8d9a8', rough: 0.15 }, () => b.block(0.105, 0.17, 0.105, x, 1.4, z));
      b.with(IRON, () => b.bar([[s * 0.5, 0.5, 0.65], [s * 0.66, 0.36, 0.65]], 0.012, 5).block(0.16, 0.02, 0.26, s * 0.68, 0.36, 0.65));
      b.with({ hue: HUE.TAIL, color: '#c0140f', rough: 0.3 }, () => b.ball([0.05, 0.05, 0.015], s * 0.36, 0.86, -0.38, lod ? 5 : 10));
    }
  if (!lod) b.with({ hue: HUE.MAP }, () => b.decal([0, 0.42, -0.06], [-0.13, 0, 0], [0, 0.1, 0], area('fiaker-plate')));
});

