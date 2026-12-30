import { BONE, MUG, TINT, WEAR, type Shapes } from './bodyMesh';
import { Loft, type Part, type Ring } from './loft';
import { wool } from './wool';

/** Heights and half widths in metres, upright, arms hanging. */
interface Build {
  hip: number; hipX: number; knee: number; ankle: number;
  shoulder: number; shoulderX: number; elbow: number; wrist: number;
  neck: number; chin: number; top: number;
  /** half widths of the trunk at the hips, waist, chest and shoulders; depth against an average man's */
  hips: number; waist: number; chest: number; yoke: number; depth: number;
  bust: number;
  /** thickness of legs and arms against an average man's */
  leg: number; arm: number; foot: number;
}

const MAN: Build = {
  hip: 0.915, hipX: 0.092, knee: 0.5, ankle: 0.085, shoulder: 1.435, shoulderX: 0.18, elbow: 1.125, wrist: 0.865, neck: 1.5, chin: 1.535, top: 1.77,
  hips: 0.162, waist: 0.144, chest: 0.168, yoke: 0.176, depth: 1, bust: 0, leg: 1, arm: 1, foot: 1,
};
const WOMAN: Build = {
  hip: 0.865, hipX: 0.088, knee: 0.475, ankle: 0.08, shoulder: 1.335, shoulderX: 0.153, elbow: 1.05, wrist: 0.815, neck: 1.405, chin: 1.435, top: 1.655,
  hips: 0.17, waist: 0.122, chest: 0.142, yoke: 0.15, depth: 0.9, bust: 0.034, leg: 0.93, arm: 0.8, foot: 0.88,
};
/** seven years old, six heads tall */
const CHILD: Build = {
  hip: 0.6, hipX: 0.066, knee: 0.325, ankle: 0.06, shoulder: 0.955, shoulderX: 0.128, elbow: 0.755, wrist: 0.585, neck: 1.0, chin: 1.022, top: 1.222,
  hips: 0.115, waist: 0.106, chest: 0.116, yoke: 0.114, depth: 0.74, bust: 0, leg: 0.7, arm: 0.68, foot: 0.68,
};

const SIDES = [[-1, BONE.LEG_L, BONE.ARM_L], [1, BONE.LEG_R, BONE.ARM_R]] as const;

function legs(l: Loft, b: Build): void {
  const t = b.leg;
  const span = b.hip - b.knee, shank = b.knee - b.ankle;
  for (const [s, bone] of SIDES) {
    const x = s * b.hipX;
    const part: Part = { bone, chain: [x, b.hip, b.knee, b.ankle], n: 12, tint: TINT.THIGH };
    const at = (y: number, r: number, u: number, o: Partial<Ring> = {}): Ring => ({ y, w: r * t, f: r * t, b: r * t, x, u, ...o });
    l.tube(part, [
      at(b.hip + 0.02 * t, 0.076, 0, { lod: 1 }),
      at(b.hip - 0.1 * span, 0.083, 0.35, { f: 0.092 * t }),
      at(b.hip - 0.24 * span, 0.085, 0.85, { f: 0.091 * t, b: 0.09 * t, lod: 1 }),
      at(b.hip - 0.36 * span, 0.081, 1, { lod: 0 }),
      at(b.hip - 0.65 * span, 0.07, 1, { lod: 1 }),
      at(b.knee + 0.07 * t, 0.063, 1.2, { lod: 0 }),
      at(b.knee, 0.059, 1.5, { f: 0.063 * t, tint: TINT.SHIN }),
      at(b.knee - 0.07 * t, 0.057, 1.8, { lod: 0 }),
      at(b.knee - 0.3 * shank, 0.058, 2, { b: 0.066 * t, lod: 1 }),
      at(b.knee - 0.62 * shank, 0.051, 2, { lod: 0 }),
      at(b.ankle + 0.1 * shank, 0.046, 2.05, { lod: 1 }),
      at(b.ankle + 0.005, 0.047, 2.2, { shade: 0.85 }),
    ]);
    // the bare ankle above a shoe
    if (l.lod === 0) l.tube({ ...part, n: 8, tint: TINT.SKIN, open: true }, [at(b.ankle + 0.05 * t, 0.034, 2.6), at(b.ankle - 0.02 * t, 0.036, 3)]);
    // shoe: sole flat on the ground, round toe, low instep
    const k = b.foot;
    const shoe = (z: number, w: number, h: number, o: Partial<Ring> = {}): Ring => ({ y: z * k, w: w * k, f: (h / 2) * k, b: (h / 2) * k, z: (h / 2) * k, e: 2.6, u: 3, ...o });
    l.tube({ bone, chain: [x, b.hip, b.knee, b.ankle], n: 10, tint: TINT.SHOES, axis: 'z', at: [x + s * 0.008, 0, 0] }, [
      shoe(-0.082, 0.02, 0.05, { lod: 0 }),
      shoe(-0.07, 0.034, 0.085),
      shoe(-0.02, 0.038, 0.105, { lod: 1 }),
      shoe(0.04, 0.041, 0.088, { lod: 0 }),
      shoe(0.11, 0.049, 0.06, { lod: 1 }),
      shoe(0.16, 0.041, 0.046, { lod: 0 }),
      shoe(0.186, 0.024, 0.034),
      shoe(0.194, 0.003, 0.02, { lod: 0 }),
    ]);
  }
}

function arms(l: Loft, b: Build): void {
  const t = b.arm;
  for (const [s, , bone] of SIDES) {
    const x = s * b.shoulderX;
    const part: Part = { bone, chain: [x, b.shoulder, b.elbow, b.wrist], n: 9, tint: TINT.SLEEVE };
    const at = (y: number, r: number, u: number, o: Partial<Ring> = {}): Ring => ({ y, w: r * t, f: r * t * 1.08, x: x + s * 0.012 * t, u, ...o });
    const upper = b.shoulder - b.elbow, fore = b.elbow - b.wrist;
    l.tube(part, [
      at(b.shoulder + 0.026 * t, 0.012, 0.1, { x: x - s * 0.034 * t }),
      at(b.shoulder + 0.016 * t, 0.036, 0.25, { x: x - s * 0.018 * t, lod: 0 }),
      at(b.shoulder - 0.02 * t, 0.05, 0.5, { x: x - s * 0.004 }),
      at(b.shoulder - 0.065 * t, 0.053, 0.85, { x: x + s * 0.002, lod: 0 }),
      at(b.shoulder - 0.35 * upper, 0.05, 1, { x: x + s * 0.004, lod: 1 }),
      at(b.shoulder - 0.6 * upper, 0.046, 1, { lod: 0, tint: TINT.FOREARM }),
      at(b.elbow + 0.045 * t, 0.043, 1.2, { lod: 1 }),
      at(b.elbow, 0.042, 1.5),
      at(b.elbow - 0.045 * t, 0.042, 1.8, { lod: 0 }),
      at(b.elbow - 0.4 * fore, 0.04, 2, { lod: 1 }),
      at(b.wrist + 0.012, 0.035, 2, { shade: 0.85 }),
    ]);
    // hand: palm, loosely bent fingers, thumb to the front
    const hx = x + s * 0.012 * t;
    const hand = (d: number, w: number, f: number, z = 0, o: Partial<Ring> = {}): Ring => ({ y: b.wrist - d * t, w: w * t, f: f * t, z: z * t, x: hx - s * d * 0.12 * t, u: 3, tint: TINT.SKIN, ...o });
    l.tube({ ...part, n: 8 }, [hand(-0.03, 0.022, 0.026), hand(0.02, 0.018, 0.032, 0.004, { lod: 0 }), hand(0.07, 0.019, 0.044, 0.006), hand(0.115, 0.017, 0.038, 0.01, { lod: 0 }), hand(0.165, 0.011, 0.024, 0.022)]);
    if (l.lod === 0) {
      l.tube({ ...part, n: 5 }, [
        { y: b.wrist - 0.02 * t, w: 0.012 * t, f: 0.013 * t, x: hx - s * 0.006, z: 0.036 * t, u: 3, tint: TINT.SKIN },
        { y: b.wrist - 0.065 * t, w: 0.011 * t, f: 0.011 * t, x: hx - s * 0.018, z: 0.058 * t, u: 3 },
        { y: b.wrist - 0.095 * t, w: 0.006 * t, f: 0.006 * t, x: hx - s * 0.024, z: 0.062 * t, u: 3 },
      ]);
    }
  }
}

/** trunk by height: 0 at the hip, 1 at the shoulder */
const trunkAt = (b: Build, k: number) => b.hip + (b.shoulder - b.hip) * k;

/** `wider` shells go over it */
function trunkRings(b: Build, wider = 0): Ring[] {
  const d = b.depth;
  const bust = (h: number) => (a: number): [number] => [b.bust * h * Math.max(0, Math.cos((Math.abs(a) - 0.5) * 1.9)) ** 2 * (Math.abs(a) < 1.4 ? 1 : 0)];
  const r = (k: number, w: number, f: number, back: number, u: number, o: Partial<Ring> = {}): Ring => ({
    y: trunkAt(b, k), w: w + wider, f: f * d + wider, b: back * d + wider, u, ...o,
  });
  return [
    r(0.0, b.hips + 0.008, 0.108, 0.122, 0, { shade: 0.9 }),
    r(0.12, b.hips - 0.002, 0.108, 0.114, 0.1, { lod: 0 }),
    r(0.36, b.waist, 0.106, 0.096, 0.45),
    r(0.56, (b.waist + b.chest) / 2, 0.112, 0.104, 0.75, { lod: 1, form: b.bust ? bust(0.45) : undefined }),
    r(0.72, b.chest, 0.116, 0.114, 1, { form: b.bust ? bust(1) : undefined }),
    r(0.86, b.chest + 0.003, 0.11, 0.115, 1, { lod: 0, form: b.bust ? bust(0.55) : undefined }),
    r(0.965, b.yoke, 0.088, 0.104, 1, { lod: 1 }),
    r(1.03, b.yoke * 0.78, 0.068, 0.086, 1, { z: -0.006 }),
    r(1.075, b.yoke * 0.5, 0.055, 0.07, 1, { z: -0.008, lod: 0 }),
    r(1.12, b.yoke * 0.33, 0.05, 0.062, 1, { z: -0.008, lod: 0 }),
  ];
}

function trunk(l: Loft, b: Build): void {
  const d = b.depth;
  // seat of the trousers
  l.tube({ bone: BONE.TORSO, chain: [b.hip, 0, 0, 0], tint: TINT.THIGH }, [
    { y: b.hip - 0.1 * d, w: b.hips * 0.35, f: 0.045 * d, b: 0.07 * d },
    { y: b.hip - 0.075 * d, w: b.hips * 0.72, f: 0.072 * d, b: 0.1 * d, lod: 0 },
    { y: b.hip - 0.02, w: b.hips * 0.98, f: 0.09 * d, b: 0.12 * d, lod: 1 },
    { y: b.hip + 0.06, w: b.hips - 0.006, f: 0.1 * d, b: 0.106 * d, u: 0.1 },
  ]);
  l.tube({ bone: BONE.TORSO, chain: [b.hip, 0, 0, 0], n: 15, tint: TINT.TOP }, trunkRings(b));
}

function head(l: Loft, b: Build): void {
  const k = (b.top - b.chin) / 0.235;
  const small = b === CHILD;
  const part: Part = { bone: BONE.HEAD, chain: [b.hip, b.neck, 0, 0], tint: TINT.SKIN };
  const nw = small ? 0.037 : b.bust ? 0.044 : 0.056;
  l.tube({ ...part, n: 10, open: true }, [
    { y: b.neck - 0.06, w: nw * 1.35, f: nw * 1.1, b: nw * 1.2, z: -0.012, u: 0, shade: 0.85 },
    { y: b.neck, w: nw, f: nw, b: nw * 1.1, z: -0.004, u: 0.3, shade: 0.8 },
    { y: b.chin + 0.035 * k, w: nw * 0.98, f: nw * 0.95, b: nw * 1.1, z: 0.004, u: 1, shade: 0.72 },
  ]);
  const at = (h: number, w: number, f: number, back: number, o: Partial<Ring> = {}): Ring => ({ y: b.chin + h * k, w: w * k * (small ? 1.03 : 1), f: f * k, b: back * k, z: 0.012 * k, u: 1, ...o });
  // corners at the front and beside it make the nose and the eye sockets
  const face = (nose: number, eye: number, dark = 1, brow = 1) => (a: number): [number, number] => {
    const s = Math.abs(a);
    if (s < 0.1) return [nose * k * (small ? 0.65 : 1), 1];
    return s < 0.75 ? [eye * k, s > 0.3 ? dark : brow] : [0, 1];
  };
  l.tube({ ...part, n: 17 }, [
    at(0, 0.022, 0.074, -0.02),
    at(0.008, 0.037, 0.083, 0.0, { lod: 0 }),
    at(0.032, 0.053, 0.087, 0.046, { lod: 1, e: 2.2 }),
    at(0.05, 0.059, 0.089, 0.062, { lod: 0, tint: TINT.SKIN, form: (a) => (Math.abs(a) < 0.45 ? [0.002, 0.7] : [0, 1]) }),
    at(0.066, 0.062, 0.087, 0.072, { lod: 0 }),
    at(0.078, 0.064, 0.087, 0.078, { form: face(0.02, 0) }),
    at(0.1, 0.067, 0.086, 0.086, { lod: 0, form: face(0.013, 0) }),
    at(0.119, 0.069, 0.085, 0.091, { lod: 0, form: face(0.006, -0.005, 0.66, 0.85) }),
    at(0.136, 0.071, 0.09, 0.094, { lod: 0, form: face(0.001, 0, 0.8, 0.92) }),
    at(0.165, 0.072, 0.089, 0.096),
    at(0.196, 0.064, 0.075, 0.088, { lod: 0 }),
    at(0.22, 0.045, 0.05, 0.064, { lod: 1 }),
    at(0.235, 0.012, 0.012, 0.02),
  ]);
  if (l.lod === 0) {
    const dot = (tint: number, w: number, h: number, d: number, x: number, y: number, z: number, shade = 1) =>
      l.ball({ ...part, tint, n: 6 }, w * k, h * k, d * k, x * k, b.chin + y * k, z * k, 1, shade);
    const wide = small ? 1.15 : 1;
    for (const s of [-1, 1]) {
      dot(TINT.WHITE, 0.0125 * wide, 0.0062 * wide, 0.008, s * 0.03, 0.118, 0.0785, 0.8);
      dot(TINT.BLACK, 0.0052 * wide, 0.0058 * wide, 0.0045, s * 0.0295, 0.118, 0.0835);
      dot(TINT.HAIR, 0.02, 0.0034, 0.007, s * 0.032, 0.1335, 0.085);
    }
    dot(TINT.SKIN, 0.021, 0.0042, 0.007, 0, 0.0525, 0.0965, 0.62);
  }
  if (l.lod === 0) for (const s of [-1, 1]) l.ball({ ...part, n: 6 }, 0.009 * k, 0.03 * k, 0.017 * k, s * 0.071 * k, b.chin + 0.11 * k, -0.002 * k, 1, 0.9);
}

/** hair and hats sit on the skull; `h` counts from the chin */
function headwear(l: Loft, b: Build): void {
  const k = (b.top - b.chin) / 0.235;
  const part = (wear: number, tint: number = TINT.HAIR, n = 13): Part => ({ bone: BONE.HEAD, chain: [b.hip, b.neck, 0, 0], wear, tint, n });
  const at = (h: number, w: number, f: number, back: number, o: Partial<Ring> = {}): Ring => ({ y: b.chin + h * k, w: w * k, f: f * k, b: back * k, z: 0.012 * k, u: 1, ...o });
  const lock = (d: number) => (a: number): [number, number] => [Math.sin(a * 5 + 1) * 0.002 * k, d * (0.94 + 0.06 * Math.sin(a * 7))];
  const crown = [
    at(0.168, 0.081, 0.083, 0.109, { form: lock(0.95) }), at(0.192, 0.077, 0.09, 0.103, { lod: 0, form: lock(1) }),
    at(0.222, 0.058, 0.066, 0.08, { lod: 1, form: lock(1) }), at(0.247, 0.014, 0.018, 0.024),
  ];
  // short: ears free, hairline over the forehead
  if (l.lod === 2) return;
  l.tube(part(WEAR.SHORT_HAIR), [at(0.035, 0.045, -0.035, 0.072, { shade: 0.8 }), at(0.075, 0.064, -0.02, 0.094, { lod: 0 }), at(0.115, 0.075, 0.004, 0.104, { lod: 1 }), at(0.142, 0.078, 0.04, 0.108, { lod: 0 }), ...crown]);
  const side = [at(0.05, 0.078, 0.0, 0.106, { lod: 0, form: lock(0.95) }), at(0.12, 0.081, 0.018, 0.109, { form: lock(1) }), at(0.148, 0.081, 0.052, 0.11, { lod: 0, form: lock(1) })];
  l.tube(part(WEAR.LONG_HAIR), [
    at(-0.19, 0.05, -0.052, 0.088, { u: 0.5, shade: 0.85, form: lock(0.9) }), at(-0.12, 0.076, -0.034, 0.108, { u: 0.65, lod: 1, form: lock(0.9) }), at(-0.03, 0.08, -0.012, 0.104, { u: 0.9, lod: 0, form: lock(0.9) }), ...side, ...crown,
  ]);
  l.tube(part(WEAR.BOB), [at(-0.012, 0.068, -0.02, 0.092, { shade: 0.8, form: lock(0.9) }), at(0.015, 0.081, 0.0, 0.106, { lod: 0, form: lock(0.95) }), ...side.slice(1), ...crown]);
  l.tube(part(WEAR.BUN), [at(0.03, 0.045, -0.035, 0.07, { shade: 0.8 }), at(0.1, 0.074, -0.004, 0.1), at(0.142, 0.077, 0.045, 0.105, { lod: 0 }), ...crown]);
  l.ball(part(WEAR.BUN, TINT.HAIR, 10), 0.038 * k, 0.036 * k, 0.034 * k, 0, b.chin + 0.17 * k, -0.118 * k, 1);
  if (l.lod === 0) l.tube(part(WEAR.BEARD, TINT.HAIR, 14), [at(-0.012, 0.024, 0.08, -0.03), at(0.012, 0.047, 0.094, -0.005), at(0.036, 0.058, 0.0935, 0.0), at(0.052, 0.063, 0.082, -0.005), at(0.1, 0.071, 0.012, 0.0)]);
  // cap with its peak
  l.tube(part(WEAR.CAP, TINT.ACCENT), [at(0.142, 0.084, 0.099, 0.112), at(0.19, 0.084, 0.098, 0.111, { lod: 0 }), at(0.226, 0.068, 0.077, 0.089), at(0.25, 0.03, 0.034, 0.04, { lod: 0 }), at(0.256, 0.008, 0.008, 0.008)]);
  l.tube(part(WEAR.CAP, TINT.ACCENT, 12), [at(0.142, 0.066, 0.168, -0.02), at(0.15, 0.07, 0.172, -0.02, { lod: 0 }), at(0.158, 0.064, 0.13, -0.02)]);
  l.tube(part(WEAR.BEANIE, TINT.ACCENT), [at(0.128, 0.087, 0.099, 0.114), at(0.165, 0.091, 0.105, 0.118, { lod: 0, shade: 0.92 }), at(0.172, 0.087, 0.101, 0.115, { shade: 0.8 }), at(0.205, 0.081, 0.093, 0.108, { lod: 0 }), at(0.235, 0.063, 0.072, 0.085), at(0.268, 0.02, 0.022, 0.028)]);
  l.tube(part(WEAR.SUNHAT, TINT.ACCENT, 18), [at(0.146, 0.175, 0.185, 0.19), at(0.158, 0.13, 0.14, 0.145, { lod: 0 }), at(0.164, 0.083, 0.098, 0.11, { shade: 0.7 }), at(0.225, 0.078, 0.09, 0.1), at(0.25, 0.04, 0.05, 0.055)]);
  l.tube(part(WEAR.BOWLER, TINT.BLACK, 18), [at(0.156, 0.118, 0.15, 0.156), at(0.15, 0.1, 0.13, 0.138, { lod: 0 }), at(0.164, 0.083, 0.1, 0.112), at(0.235, 0.08, 0.093, 0.105), at(0.268, 0.052, 0.062, 0.072, { lod: 0 }), at(0.278, 0.015, 0.02, 0.02)]);
}

function clothes(l: Loft, b: Build): void {
  const chest = b.shoulder - b.hip;
  const torso = (wear: number, tint: number, n = 14): Part => ({ bone: BONE.TORSO, chain: [b.hip, 0, 0, 0], wear, tint, n });
  const skirtPart = (wear: number, tint: number, n = 16): Part => ({ bone: BONE.SKIRT, chain: [b.hipX, b.hip, b.knee, b.ankle], wear, tint, n });

  if (l.lod < 2) {
    // jacket: hem over the hips, open collar
    const gaps = [0.09, 0.09, 0.1, 0.13, 0.2, 0.32, 0.46, 0.66, 0.9, 1.1];
    const shell = trunkRings(b, 0.013).slice(0, 9).map((r, i): Ring => ({ ...r, w: r.w + (i < 3 ? 0.016 : 0), f: r.f + (i < 3 ? 0.014 : 0.004), b: (r.b ?? r.f) + (i < 3 ? 0.012 : 0), gap: gaps[i] }));
    l.tube({ ...torso(WEAR.JACKET, TINT.COAT, 18), lined: true }, [{ ...shell[0], y: b.hip - 0.08 * b.depth, w: shell[0].w + 0.012, f: shell[0].f + 0.01, b: shell[0].b! + 0.01, lod: 2, shade: 0.85 }, ...shell]);
    if (l.lod === 0) {
      const collar = (y: number, k: number, gap: number, shade = 1): Ring => ({ y: b.neck + y, w: 0.075 * k * b.depth, f: 0.068 * k * b.depth, b: 0.08 * k * b.depth, u: 1, z: -0.006, gap, shade });
      l.tube({ ...torso(WEAR.JACKET, TINT.COAT, 14), lined: true }, [collar(-0.07, 1.4, 0.75), collar(-0.04, 1.28, 0.7), collar(-0.008, 0.95, 0.6), collar(-0.03, 0.85, 0.6, 0.7)]);
    }
  }
  const wide = b.hips;
  // the coat goes on below the jacket's hem
  l.tube({ ...skirtPart(WEAR.COAT, TINT.COAT, 17), lined: l.lod === 0 }, [
    { y: b.hip + 0.14 * chest, w: wide + 0.03, f: 0.134 * b.depth, b: 0.142 * b.depth, u: 0.1, gap: 0.09 },
    { y: b.hip - 0.06, w: wide + 0.038, f: 0.138 * b.depth, b: 0.15 * b.depth, u: 0.6, lod: 1, gap: 0.1 },
    { y: (b.hip + b.knee) / 2, w: wide + 0.046, f: 0.14 * b.depth, b: 0.155 * b.depth, u: 0.95, lod: 0, gap: 0.13 },
    { y: b.knee + 0.02, w: wide + 0.055, f: 0.15 * b.depth, b: 0.165 * b.depth, u: 1, shade: 0.88, gap: 0.18 },
  ]);
  const fold = (d: number) => (a: number): [number, number] => [Math.cos(a * 6) * d, 0.93 + 0.07 * Math.cos(a * 6)];
  l.tube({ ...skirtPart(WEAR.SKIRT, TINT.BOTTOM, 19), open: true, lined: l.lod === 0 }, [
    { y: b.hip + 0.36 * chest, w: b.waist + 0.01, f: 0.116 * b.depth, b: 0.106 * b.depth, u: 0 },
    { y: b.hip + 0.12 * chest, w: wide + 0.012, f: 0.12 * b.depth, b: 0.126 * b.depth, u: 0.05, lod: 0 },
    { y: b.hip, w: wide + 0.022, f: 0.122 * b.depth, b: 0.136 * b.depth, u: 0.35, lod: 1 },
    { y: (b.hip + b.knee) / 2, w: wide + 0.034, f: 0.136 * b.depth, b: 0.15 * b.depth, u: 0.95, lod: 0, form: fold(0.004) },
    { y: b.knee + 0.05, w: wide + 0.052, f: 0.155 * b.depth, b: 0.168 * b.depth, u: 1, form: fold(0.009) },
  ]);
  if (l.lod === 2) return;

  const back: Part = torso(WEAR.BACKPACK, TINT.ACCENT);
  const [bw, bh] = [b.chest * 0.8, chest * 0.84];
  const z = -0.108 * b.depth - 0.075;
  const mid = b.shoulder - bh * 0.45;
  // slack cloth: soft folds that run down the sides
  const slack = (d: number, c: number) => (a: number): [number, number] => { const v = Math.sin(a * 5 + c) * 0.6 + Math.sin(a * 11 + c * 2.7) * 0.4; return [v * d, 0.94 + 0.06 * v]; };
  const pack: Ring[] = [
    { y: mid - bh / 2, w: bw * 0.84, f: 0.055, b: 0.055, z, u: 0.8, e: 3, shade: 0.62 }, { y: mid - bh * 0.475, w: bw * 0.95, f: 0.072, b: 0.078, z, u: 0.8, e: 3.2, lod: 0, shade: 0.8, form: slack(0.001, 1) },
    { y: mid - bh * 0.4, w: bw, f: 0.08, b: 0.09, z, u: 0.8, e: 3.2, lod: 1, form: slack(0.0025, 1.4) }, { y: mid - bh * 0.22, w: bw * 1.01, f: 0.08, b: 0.093, z, u: 0.84, e: 3.1, lod: 0, form: slack(0.0035, 2) },
    { y: mid - bh * 0.02, w: bw, f: 0.079, b: 0.088, z, u: 0.89, e: 3, lod: 0, form: slack(0.004, 2.9) }, { y: mid + bh * 0.16, w: bw * 0.985, f: 0.078, b: 0.08, z, u: 0.94, e: 2.9, form: slack(0.0035, 3.6) },
    { y: mid + bh * 0.3, w: bw * 0.93, f: 0.074, b: 0.069, z, u: 0.97, e: 2.7, lod: 0, form: slack(0.0025, 4) }, { y: mid + bh * 0.4, w: bw * 0.81, f: 0.067, b: 0.055, z, u: 1, e: 2.5 }, { y: mid + bh * 0.47, w: bw * 0.6, f: 0.05, b: 0.038, z, u: 1, e: 2.3, lod: 0 }, { y: mid + bh / 2, w: bw * 0.36, f: 0.03, b: 0.02, z, u: 1 },
  ];
  l.tube({ ...back, n: 26 }, pack);
  if (l.lod === 0) {
    const like = (h: number): Ring => { const i = Math.min(pack.length - 2, Math.max(0, pack.findIndex((r) => r.y > h) - 1)), [p, q] = [pack[i], pack[i + 1]], t = Math.min(1, Math.max(0, (h - p.y) / (q.y - p.y))), m = (x: number, y: number) => x + (y - x) * t; return { y: h, w: m(p.w, q.w), f: m(p.f, q.f), b: m(p.b!, q.b!), e: m(p.e ?? 2, q.e ?? 2), u: m(p.u!, q.u!) }; };
    /** a point of the outer side, `out` over the cloth */
    const on = (x: number, h: number, out: number): [number, number, number] => { const r = like(h); return [x, h, z - r.b! * Math.max(0, 1 - Math.min(1, Math.abs(x) / r.w) ** r.e!) ** (1 / r.e!) - out]; };
    // pocket in front with its own fold-over top
    const [pw, p0, p1, deep] = [bw * 0.74, mid - bh * 0.42, mid + bh * 0.02, 0.034], at = (h: number, w: number, d: number, shade: number, e = 3): Ring => ({ y: p0 + (p1 - p0) * h, w, f: 0.03, b: d, z: on(0, p0 + (p1 - p0) * h, 0)[2], u: 0.84, e, shade, form: slack(0.0016, h * 7) });
    l.tube({ ...back, n: 22 }, [at(0, pw * 0.9, 0.006, 0.7), at(0.05, pw * 0.97, deep * 0.8, 0.86), at(0.2, pw, deep, 1), at(0.6, pw, deep * 0.96, 0.98), at(0.86, pw * 0.97, deep * 0.72, 0.96, 2.8), at(0.97, pw * 0.88, deep * 0.3, 0.9, 2.6), at(1, pw * 0.8, 0.002, 0.7, 2.4)]);
    // zips: a dark band with a bright line of teeth, tabs to pull
    const zip = (p: Array<[number, number, number]>, w = 0.011) => { l.strap({ ...back, tint: TINT.BLACK }, p, w, 0.004, 0.9); l.strap({ ...back, tint: TINT.STEEL }, p.map(([x, y, q]): [number, number, number] => [x, y, q - 0.0022]), 0.0028, 0.003, 0.9); };
    zip(Array.from({ length: 23 }, (_, i) => { const t = (i / 22) * 2 - 1, x = t * bw * 0.86; return on(x, mid + bh * (0.36 - 0.34 * Math.abs(t) ** 3.2), 0.0015); }));
    zip(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 2 - 1, q = on(0, p0 + (p1 - p0) * 0.8, deep * 0.86); return [t * pw * 0.84, q[1] - 0.012 * t ** 4, q[2] + 0.02 * Math.abs(t) ** 5]; }));
    for (const [x, h, o] of [[bw * 0.4, mid + bh * 0.345, 0.004], [-pw * 0.55, p0 + (p1 - p0) * 0.8, deep * 0.9]]) { const q = on(x, h, o); l.box({ ...back, tint: TINT.STEEL }, 0.007, 0.012, 0.004, x, q[1] - 0.005, q[2], 4, 0.9); l.strap({ ...back, tint: TINT.BLACK }, [[x, q[1] - 0.01, q[2]], [x + 0.002, q[1] - 0.026, q[2] - 0.003], [x + 0.003, q[1] - 0.042, q[2] - 0.001]], 0.006, 0.003, 0.9); }
    // label, loop to carry it by, straps that hold the load together
    { const q = on(0, mid + bh * 0.16, 0.003); l.box({ ...back, tint: TINT.BLACK }, 0.052, 0.026, 0.004, 0, q[1], q[2], 8, 0.92); l.box({ ...back, tint: TINT.STEEL }, 0.036, 0.0035, 0.004, 0, q[1] + 0.002, q[2] - 0.0012, 8, 0.92); }
    l.strap({ ...back, tint: TINT.BLACK }, [-1, -0.7, 0, 0.7, 1].map((t): [number, number, number] => [t * 0.036, mid + bh * 0.47 + 0.036 * (1 - t ** 4), z + 0.045]), 0.018, 0.005, 1);
    for (const s of [-1, 1]) {
      for (const h of [mid - bh * 0.24, mid + bh * 0.13]) { l.strap({ ...back, tint: TINT.BLACK }, [[s * bw * 0.99, h, z + 0.07], [s * bw * 1.035, h, z + 0.02], [s * bw * 1.035, h, z - 0.03], ...[0.985, 0.93, 0.84].map((t) => on(s * bw * t, h, 0.004))], 0.014, 0.004, 0.88); const q = on(s * bw * 0.84, h, 0.007); l.box({ ...back, tint: TINT.BLACK }, 0.024, 0.021, 0.008, q[0], q[1], q[2], 5, 0.88); }
      // net at the side, with a bottle on the right
      l.tube({ ...back, tint: TINT.BLACK, n: 12, open: true, lined: true, at: [s * (bw + 0.012), 0, z + 0.01] }, [{ y: mid - bh * 0.46, w: 0.024, f: 0.045, u: 0.8, shade: 0.8 }, { y: mid - bh * 0.36, w: 0.03, f: 0.05, u: 0.8 }, { y: mid - bh * 0.18, w: 0.031, f: 0.05, u: 0.85 }, { y: mid - bh * 0.165, w: 0.029, f: 0.047, u: 0.85, shade: 0.7 }]);
      if (s > 0) l.tube({ ...back, tint: TINT.STEEL, n: 14, at: [bw + 0.014, 0, z + 0.01] }, [{ y: mid - bh * 0.44, w: 0.026, f: 0.026, u: 0.84 }, { y: mid - bh * 0.02, w: 0.027, f: 0.027, u: 0.84 }, { y: mid + bh * 0.03, w: 0.019, f: 0.019, u: 0.84 }, { y: mid + bh * 0.04, w: 0.016, f: 0.016, u: 0.84 }, { y: mid + bh * 0.041, w: 0.0185, f: 0.0185, u: 0.84, tint: TINT.BLACK }, { y: mid + bh * 0.1, w: 0.0185, f: 0.0185, u: 0.84 }, { y: mid + bh * 0.105, w: 0.014, f: 0.014, u: 0.84 }]);
      const x = s * b.yoke * 0.58;
      const way = [[x * 0.8, mid + bh * 0.4, -0.115 * b.depth], [x * 0.92, b.shoulder + 0.045 * b.depth, -0.075 * b.depth], [x, b.shoulder + 0.066 * b.depth, -0.02], [x * 1.02, b.shoulder + 0.03, 0.05 * b.depth], [x * 1.04, b.shoulder - 0.05, 0.1 * b.depth + 0.01], [x * 1.08, b.shoulder - chest * 0.2, (0.118 + b.bust * 0.8) * b.depth + 0.014], [x * 1.18, b.shoulder - chest * 0.34, (0.118 + b.bust) * b.depth + 0.012], [x * 1.5, b.shoulder - chest * 0.5, 0.07]] as Array<[number, number, number]>;
      l.strap(back, way, 0.056, 0.014, 1);
      // seams of the padded strap
      l.strap({ ...back, tint: TINT.BLACK }, [way[7], [x * 1.62, b.shoulder - chest * 0.58, 0.01], [x * 1.65, mid - bh * 0.34, -0.06]], 0.018, 0.005, 0.95);
      { const q = way[6]; l.box({ ...back, tint: TINT.BLACK }, 0.034, 0.02, 0.012, q[0], q[1], q[2] + 0.006, 5, 0.95); }
    }
  } else if (l.lod === 1) l.box(back, bw * 1.4, bh * 0.4, 0.05, 0, mid - bh * 0.2, z - 0.09, 3.6, 0.84);
  // bag on a strap across the chest
  const bag = torso(WEAR.CROSSBODY, TINT.ACCENT);
  const [sx, sy, sh, sl] = [-(wide + 0.06), b.hip + 0.02, 0.2 * b.depth, 0.26 * b.depth];
  if (l.lod) l.box(bag, 0.075, sh, sl, sx, sy, 0.02, 4.5, 0.05);
  else {
    // a leather satchel: body, flap that folds over its outer side, edge, buckle
    const at = (h: number, w: number, f: number, shade = 1): Ring => ({ y: sy + sh * h, w, f: sl * f, x: sx, z: 0.02, e: 4.2, u: 0.05, shade });
    l.tube({ ...bag, n: 20 }, [at(-0.5, 0.026, 0.45, 0.7), at(-0.46, 0.034, 0.49, 0.85), at(-0.2, 0.038, 0.505), at(0.2, 0.035, 0.5), at(0.42, 0.03, 0.485), at(0.5, 0.022, 0.46, 0.85)]);
    l.tube({ ...bag, n: 20 }, [at(-0.12, 0.0415, 0.46, 0.75), at(-0.1, 0.0425, 0.49, 0.95), at(0.2, 0.0415, 0.512), at(0.42, 0.037, 0.5), at(0.53, 0.026, 0.47, 0.95), at(0.55, 0.012, 0.44, 0.9)]);
    l.box({ ...bag, tint: TINT.STEEL }, 0.006, 0.026, 0.034, sx - 0.0425, sy - sh * 0.06, 0.02, 5, 0.05);
    l.box({ ...bag, tint: TINT.BLACK }, 0.0065, 0.014, 0.02, sx - 0.0435, sy - sh * 0.06, 0.02, 5, 0.05);
    for (const s of [-1, 1]) l.strap(bag, [[sx - 0.042, sy + sh * 0.3, 0.02 + s * sl * 0.3], [sx - 0.0455, sy + sh * 0.05, 0.02 + s * sl * 0.3], [sx - 0.046, sy - sh * 0.24, 0.02 + s * sl * 0.3]], 0.015, 0.004, 0.05);
  }
  l.strap(bag, [
    [-(wide + 0.05), b.hip + 0.1, 0.05], [-b.waist * 0.75, b.hip + chest * 0.38, 0.098 * b.depth + 0.014], [0.0, b.hip + chest * 0.7, (0.12 + b.bust * 0.6) * b.depth + 0.018], [b.yoke * 0.52, b.shoulder + 0.012, 0.066 * b.depth + 0.012],
    [b.yoke * 0.6, b.shoulder + 0.06 * b.depth, -0.02], [b.yoke * 0.3, b.shoulder - 0.06, -0.115 * b.depth - 0.012], [-b.waist * 0.6, b.hip + chest * 0.4, -0.105 * b.depth - 0.012], [-(wide + 0.05), b.hip + 0.1, -0.02],
  ], 0.032, 0.01, [0.05, 0.4, 1, 1, 1, 1, 0.45, 0.05]);

  // paper bag at the end of the arm
  const hand = (wear: number, tint: number): Part => ({ bone: BONE.HANGS_R, chain: [b.shoulderX, b.shoulder, b.elbow, b.wrist], wear, tint });
  const [hx, hy] = [b.shoulderX + 0.01, b.wrist - 0.09 * b.arm];
  const [cx, cy, ch, cl] = [hx + 0.002, hy - 0.3 * b.depth, 0.32 * b.depth, 0.27 * b.depth];
  if (l.lod) l.box(hand(WEAR.CARRIER, TINT.ACCENT), 0.11, ch, cl, cx, cy, 0.01, 8);
  else {
    // open at the top, its narrow sides folded in
    const wall = (h: number, k: number, shade = 1): Ring => ({ y: cy + ch * h, w: 0.055 * k, f: cl * 0.5, x: cx, z: 0.01, e: 14, shade, form: (a) => [-0.012 * Math.max(0, h + 0.35) * Math.max(0, Math.cos(a * 2)) ** 24, 1 - 0.2 * Math.max(0, Math.cos(a * 2)) ** 60] });
    l.tube({ ...hand(WEAR.CARRIER, TINT.ACCENT), n: 36, open: true, lined: true }, [wall(-0.5, 0.98, 0.8), wall(-0.47, 1), wall(-0.1, 1.02), wall(0.25, 0.98), wall(0.47, 0.94), wall(0.5, 0.93, 0.9)]);
    l.box(hand(WEAR.CARRIER, TINT.ACCENT), 0.106, 0.006, cl * 0.96, cx, cy - ch * 0.49, 0.01, 8);
    l.box(hand(WEAR.CARRIER, TINT.WHITE), 0.002, ch * 0.2, cl * 0.42, cx + 0.0565, cy + ch * 0.05, 0.01, 8);
    // tissue that looks out
    l.tube({ ...hand(WEAR.CARRIER, TINT.WHITE), n: 18, open: true, lined: true }, [{ y: cy + ch * 0.38, w: 0.035, f: cl * 0.38, x: cx, z: 0.01, shade: 0.8 }, { y: cy + ch * 0.56, w: 0.04, f: cl * 0.4, x: cx, z: 0.01, form: (a) => [Math.sin(a * 5) * 0.012, 0.9 + 0.1 * Math.sin(a * 5)] }]);
    for (const s of [-1, 1]) l.strap(hand(WEAR.CARRIER, TINT.WHITE), Array.from({ length: 9 }, (_, i): [number, number, number] => { const t = i / 4 - 1; return [cx + s * 0.05 * (0.25 + 0.75 * t * t), hy - 0.005 - (ch * 0.44 + 0.02) * Math.abs(t) ** 1.7, 0.01 + t * cl * 0.24]; }), 0.006, 0.006);
  }
  if (l.lod < 2) {
    // round about where the hand holds it, see MUG in bodyMesh.ts: glazed outside, white within, a handle away from whoever drinks
    const part: Part = { ...hand(MUG, TINT.MUG), n: 22 }, at = (y: number, r: number, o: Partial<Ring> = {}): Ring => ({ y, w: r, f: r, ...o });
    l.tube(part, [
      at(-0.042, 0.029, { shade: 0.6 }), at(-0.04, 0.0315, { lod: 0, shade: 0.85 }), at(-0.032, 0.033), at(0.029, 0.0335, { tint: TINT.GOLD, lod: 0 }), at(0.0315, 0.0336, { tint: TINT.MUG, lod: 0 }), at(0.04, 0.0335), at(0.0425, 0.0325, { lod: 0, tint: TINT.WHITE }),
      at(0.041, 0.031, { shade: 0.9 }), at(0.026, 0.03, { shade: 0.55, tint: TINT.RED }), at(0.0259, 0.003, { shade: 0.35 }),
    ]);
    if (l.lod === 0) l.strap(part, [[0.026, 0.032], [0.03, 0.047], [0.02, 0.058], [-0.002, 0.059], [-0.02, 0.05], [-0.026, 0.031]].map(([y, r]): [number, number, number] => [-r * 0.77, y, r * 0.64]), 0.012, 0.007);
  }
  // umbrella, held upright over the head
  const [ux, uy, uz] = [b.shoulderX - 0.1, b.wrist, 0.0];
  const reach = b.top - b.elbow - 0.02;
  l.strap(hand(WEAR.UMBRELLA, TINT.STEEL), [[b.shoulderX, uy - 0.1, 0.02], [ux + 0.05, uy + reach * 0.5, 0.01], [ux, uy + reach, uz]], 0.012, 0.012);
  const canopy = (k: number, y: number, o: Partial<Ring> = {}): Ring => ({ y: uy + reach + y, w: 0.52 * k, f: 0.52 * k, x: ux, z: uz, form: (a) => [Math.abs(Math.cos(a * 4)) * -0.05 * k * k, 0.9 + 0.1 * Math.abs(Math.sin(a * 4))], ...o });
  l.tube({ ...hand(WEAR.UMBRELLA, TINT.ACCENT), n: l.lod ? 24 : 48, open: true }, [canopy(0.06, -0.03, { shade: 0.5 }), canopy(0.5, -0.045, { shade: 0.5, lod: 0 }), canopy(0.97, -0.2, { shade: 0.5 }), canopy(1, -0.19), canopy(0.93, -0.142, { lod: 0 }), canopy(0.8, -0.085, { lod: 0 }), canopy(0.63, -0.042, { lod: 0 }), canopy(0.45, -0.015), canopy(0.24, 0.007, { lod: 0 }), canopy(0.03, 0.02)]);
  if (l.lod === 0) {
    // ribs, their stretchers, the ferrule on top, a crooked handle
    const rib = (a: number, r: number, y: number): [number, number, number] => [ux + Math.sin(a) * 0.52 * r, uy + reach + y, uz + Math.cos(a) * 0.52 * r], steel = hand(WEAR.UMBRELLA, TINT.STEEL);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * Math.PI) / 4;
      l.strap(steel, [rib(a, 0.04, -0.035), rib(a, 0.5, -0.05), rib(a, 0.8, -0.115), rib(a, 1.005, -0.196)], 0.005, 0.004);
      l.strap(steel, [rib(a, 0.03, -0.2), rib(a, 0.5, -0.055)], 0.004, 0.004);
    }
    l.strap(steel, [[ux, uy + reach, uz], [ux, uy + reach + 0.075, uz]], 0.009, 0.009);
    l.strap(hand(WEAR.UMBRELLA, TINT.WOOD), [[b.shoulderX - 0.005, uy + 0.0, 0.021], [b.shoulderX, uy - 0.1, 0.02], [b.shoulderX + 0.004, uy - 0.16, 0.022], [b.shoulderX + 0.006, uy - 0.19, 0.045], [b.shoulderX + 0.006, uy - 0.175, 0.075], [b.shoulderX + 0.005, uy - 0.145, 0.08]], 0.02, 0.02);
  }

  l.box({ bone: BONE.ARM_R, chain: [b.shoulderX, b.shoulder, b.elbow, b.wrist], wear: WEAR.PHONE, tint: TINT.BLACK }, 0.012, 0.075, 0.15, b.shoulderX - 0.02, b.wrist - 0.1, 0.03, 8, 3);

  if (l.lod === 0) {
    l.tube({ ...torso(WEAR.SCARF, TINT.ACCENT, 14), open: true }, [
      { y: b.neck - 0.085, w: 0.1 * b.depth, f: 0.105 * b.depth, b: 0.1 * b.depth, u: 1 }, { y: b.neck - 0.05, w: 0.108 * b.depth, f: 0.112 * b.depth, b: 0.108 * b.depth, u: 1 },
      { y: b.neck - 0.005, w: 0.088 * b.depth, f: 0.094 * b.depth, b: 0.09 * b.depth, u: 1 }, { y: b.neck - 0.01, w: 0.06 * b.depth, f: 0.06 * b.depth, u: 1, shade: 0.6 },
    ]);
    l.box(torso(WEAR.SCARF, TINT.ACCENT), 0.062, 0.19 * b.depth, 0.024, 0.045, b.neck - 0.165 * b.depth, (0.118 + b.bust * 0.35) * b.depth + 0.004, 3, 1);
  }
}

function person(b: Build, extra?: (l: Loft, b: Build) => void): Shapes {
  const shape = (lod: 0 | 1 | 2) => {
    const l = new Loft(lod);
    if (lod === 2) distant(l, b);
    else {
      legs(l, b);
      trunk(l, b);
      arms(l, b);
      head(l, b);
    }
    headwear(l, b);
    clothes(l, b);
    wool(l, b.top > 1.7 ? 'man' : b.top > 1.4 ? 'woman' : 'child', b.hip);
    extra?.(l, b);
    return l.build();
  };
  return { near: shape(0), mid: shape(1), far: shape(2) };
}

/** a dozen pixels tall */
function distant(l: Loft, b: Build): void {
  for (const [s, bone] of SIDES) {
    const x = s * b.hipX;
    l.tube({ bone, chain: [x, b.hip, b.knee, b.ankle], n: 10, tint: TINT.THIGH, open: true }, [
      { y: b.hip, w: 0.085, f: 0.09, x, u: 0.4 }, { y: b.knee, w: 0.065, f: 0.07, x, u: 1.5, tint: TINT.SHIN }, { y: 0, w: 0.05, f: 0.09, b: 0.06, x, u: 2 },
    ]);
  }
  l.tube({ bone: BONE.TORSO, chain: [b.hip, 0, 0, 0], n: 16, tint: TINT.SLEEVE, open: true }, [
    { y: b.hip - 0.08, w: b.hips + 0.03, f: 0.11, u: 0 }, { y: b.shoulder - 0.06, w: b.shoulderX + 0.045, f: 0.11, u: 1 }, { y: b.neck, w: 0.05, f: 0.05, u: 1 },
  ]);
  const h = b.top - b.chin;
  l.tube({ bone: BONE.HEAD, chain: [b.hip, b.neck, 0, 0], n: 14, tint: TINT.SKIN }, [{ y: b.chin - 0.03, w: 0.04, f: 0.06, u: 1 }, { y: b.chin + h * 0.5, w: 0.07, f: 0.09, u: 1, tint: TINT.HAIR }, { y: b.top, w: 0.045, f: 0.05, u: 1 }]);
}

export const BUILDS = { man: MAN, woman: WOMAN, child: CHILD };
export type { Build };
export { person };
