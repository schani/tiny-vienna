import { add, cross, dot, lerp, mid, mul, norm, sub, type V3 } from './math.ts';
import type { Sculpt } from './sculpt.ts';

export type B3 = [V3, V3, V3];
export type HF = (x: number, y: number, z: number) => V3;
const D2R = Math.PI / 180;

/** Departures from the standard face. 1 is average unless noted. */
export interface Traits {
  nose?: number;
  /** 0 straight .. 1 aquiline */
  hook?: number;
  /** length of the face below the eyes */
  long?: number;
  jaw?: number;
  chin?: number;
  lips?: number;
  brow?: number;
  /** cheeks: -1 full .. 0 .. 1 hollow */
  hollow?: number;
  /** 0 calm .. 1 brows drawn down and together */
  frown?: number;
  /** corners of the mouth: -1 down .. 1 up */
  smile?: number;
  /** opening of the eyes */
  eyes?: number;
}

/** basis turned about its x axis by deg (+ tips the top toward the face) */
export const tip = ([x, y, z]: B3, deg: number): B3 => {
  const c = Math.cos(deg * D2R);
  const s = Math.sin(deg * D2R);
  return [x, norm(add(mul(y, c), mul(z, s))), norm(sub(mul(z, c), mul(y, s)))];
};
/** basis turned about its z axis by deg (+ leans the top toward own left) */
const roll = ([x, y, z]: B3, deg: number): B3 => {
  const c = Math.cos(deg * D2R);
  const s = Math.sin(deg * D2R);
  return [norm(sub(mul(x, c), mul(y, s))), norm(add(mul(y, c), mul(x, s))), z];
};
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rand = (i: number, k = 0) => {
  const v = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
  return v - Math.floor(v);
};
/** points along a Catmull-Rom curve through pts, `per` steps per span */
export function spline(pts: V3[], per = 4): V3[] {
  if (pts.length < 3) return pts;
  const out: V3[] = [];
  const P = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i + 1 < pts.length; i++)
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as V3);
    }
  out.push(pts[pts.length - 1]);
  return out;
}

/** skull, brow, eyes, nose, mouth, jaw, ears in the head frame (x own left, y up, z forward; origin between the ears at eye level) */
export function sculptHead(s: Sculpt, H0: HF, HB: B3, hh: number, m: string, o: { fem: boolean; child: boolean; age: number; shout: boolean; ears: boolean; traits?: Traits }) {
  const r = (v: number) => v * hh;
  const soft = o.fem || o.child;
  const t = o.traits ?? {};
  const long = (t.long ?? 1) * (o.child ? 0.92 : 1);
  const jaw = (t.jaw ?? 1) * (soft ? 0.84 : 0.93);
  const hollow = Math.min(0.9, (t.hollow ?? 0) * 0.8 + (soft ? -0.4 : 0) + o.age * 0.45);
  const H: HF = (x, y, z) => H0(x, y < 0 ? y * long : y, z);
  const b = { basis: HB };
  const E = 0.0325;
  const sides = [-1, 1];
  /** the face's surface at (x, y), sunk by d */
  const skin = (x: number, y: number, d = 0): V3 => {
    let z = 0.13;
    for (let i = 0; i < 24; i++) {
      const v = s.probe(H(x, y, z)) / hh;
      if (v < 0.0005) break;
      z -= v * 0.9;
    }
    return H(x, y, z - d);
  };

  // cranium, forehead, face block
  s.ell(H(0, 0.035, -0.018), [r(0.074), r(0.088), r(0.094)], { m, k: r(0.02), ...b });
  s.ell(H(0, 0.044, 0.03), [r(0.061), r(0.05), r(0.0525)], { m, k: r(0.03), ...b });
  s.ell(H(0, -0.03, 0.028), [r(0.05), r(0.068 * long), r(0.05)], { m, k: r(0.03), ...b });
  s.ell(H(0, -0.078, 0.012), [r(0.05 * jaw), r(0.032), r(0.052)], { m, k: r(0.03), ...b });
  // muzzle, chin
  s.ell(H(0, -0.064, 0.056), [r(0.0385), r(0.036), r(0.031)], { m, k: r(0.022), ...b });
  s.ell(H(0, -0.106, 0.064), [r(0.021 * jaw), r(0.017), r((soft ? 0.018 : 0.0215) * (t.chin ?? 1))], { m, k: r(0.018), ...b });
  for (const sx of sides) {
    // jawbone from the ear round the angle to the chin
    s.tube([H(sx * 0.064, -0.03, -0.01), H(sx * 0.056 * jaw, -0.074, 0.006), H(sx * 0.037 * jaw, -0.1, 0.04), H(sx * 0.012, -0.111, 0.062)], [r(0.012), r(0.0145 * jaw), r(0.014 * jaw), r(0.013)], { m, k: r(0.02) });
    // cheekbone, cheek
    s.tube([H(sx * 0.067, -0.005, -0.002), H(sx * 0.06, -0.012, 0.034), H(sx * 0.041, -0.02, 0.0605)], [r(0.008), r(0.0115), r(0.0125)], { m, k: r(0.02) });
    s.ell(H(sx * 0.036, -0.04, 0.042), [r(0.026 - 0.004 * hollow), r(0.036), r(0.031 - 0.005 * hollow)], { m, k: r(0.018), ...b });
    if (hollow > 0) s.ell(H(sx * 0.062, -0.05, 0.058), [r(0.012), r(0.024), r(0.014 + 0.005 * hollow)], { m, k: r(0.024), cut: true, ...b });
    s.ell(H(sx * 0.083, 0.03, 0.05), [r(0.0165), r(0.024), r(0.028)], { m, k: r(0.026), cut: true, ...b });
  }
  // brow ridge
  const fr = t.frown ?? 0;
  const br = (soft ? 0.006 : 0.0088) * (t.brow ?? 1) * (1 + o.age * 0.15);
  for (const sx of sides) s.tube([H(sx * 0.005, 0.0185 - 0.0035 * fr, 0.081 + 0.0025 * fr), H(sx * 0.02, 0.0225 - 0.0035 * fr, 0.082 + 0.001 * fr), H(sx * 0.038, 0.024, 0.0765), H(sx * 0.0565, 0.0135, 0.0585)], [r(br * 0.8), r(br), r(br), r(br * 0.75)], { m, k: r(0.01) });
  if (fr > 0.3) for (const sx of sides) s.tube([H(sx * 0.0065, 0.036, 0.0835), H(sx * 0.0055, 0.0225, 0.0895)], r(0.0022), { m, k: r(0.006), cut: true });
  // sockets, eyeballs, lids
  const op = (t.eyes ?? 1) - 0.25 * fr;
  for (const sx of sides) {
    s.ell(H(sx * 0.0315, 0.0035, 0.0945), [r(0.0225), r(0.0165), r(0.0255)], { m, k: r(0.013), cut: true, basis: roll(HB, sx * 4) });
    s.ball(H(sx * 0.0155, 0.004, 0.0865), r(0.0065), { m, k: r(0.01), cut: true });
    s.ball(H(sx * E, 0.0005, 0.0615), r(0.0158), { m, k: r(0.0025) });
    // upper lid: a hood reaching out over the ball, the lower one a thin edge melting into the cheek
    s.tube(spline([H(sx * 0.0175, -0.0015, 0.0735), H(sx * 0.0235, 0.0035 + 0.0062 * op, 0.0785), H(sx * 0.0355, 0.0045 + 0.0062 * op, 0.078), H(sx * 0.0505, -0.001, 0.0655)], 3), r(0.0041), { m, k: r(0.0035) });
    s.tube(spline([H(sx * 0.0195, -0.0055, 0.0735), H(sx * 0.0265, -0.0095, 0.0742), H(sx * 0.037, -0.0095, 0.0726), H(sx * 0.047, -0.0045, 0.066)], 3), r(0.0026), { m, k: r(0.0075) });
    s.ball(H(sx * (E - 0.001), 0.0015, 0.081), r(0.0058), { m, k: r(0.001), cut: true });
    if (o.age > 0.5) s.tube(spline([H(sx * 0.021, -0.0175, 0.081), H(sx * 0.033, -0.0225, 0.0785), H(sx * 0.044, -0.0185, 0.072)], 3), r(0.0016 + 0.0014 * o.age), { m, k: r(0.009), cut: true });
  }
  if (o.age > 0.5) for (const y of [0.042, 0.054]) s.tube([-0.036, -0.024, -0.012, 0, 0.012, 0.024, 0.036].map((x) => skin(x, y - 1.6 * x * x, -0.0004)), r(0.0024), { m, k: r(0.005), cut: true });
  // nose: wedge, wings, flat base
  const n = (t.nose ?? 1) * (o.child ? 0.68 : soft ? 0.86 : 1);
  const hook = t.hook ?? 0;
  s.tube([H(0, 0.0125, 0.0775), H(0, -0.01, 0.0865 + 0.004 * hook + 0.004 * (n - 1)), H(0, -0.0335 - 0.003 * hook, 0.092 + 0.0125 * n)], [r(0.0068), r(0.0074), r(0.0098 * Math.min(1.1, n))], { m, k: r(0.008) });
  for (const sx of sides) s.ell(H(sx * 0.0125 * n, -0.0375, 0.0895 + 0.003 * n), [r(0.0075), r(0.0072), r(0.0105 * n)], { m, k: r(0.005), ...b });
  s.ell(H(0, -0.0525, 0.106), [r(0.02), r(0.0078), r(0.016)], { m, k: r(0.004), cut: true, ...b });
  // folds from the nose to the corners of the mouth
  if (!o.child) for (const sx of sides) s.tube([skin(sx * 0.021, -0.036), skin(sx * 0.0265, -0.046), skin(sx * 0.031, -0.057), skin(sx * 0.0335, -0.07)], r(soft ? 0.0016 : 0.0024 + 0.0018 * o.age), { m, k: r(0.008), cut: true });
  // lips parted by the mouth line, groove above the chin
  const lp = (t.lips ?? 1) * (soft ? 1.12 : 1) * (1 - 0.2 * o.age);
  const lip = (pts: Array<[number, number, number]>, sink: number) => [...pts.slice(1).reverse().map(([x, y, w]): [number, number, number] => [-x, y, w]), ...pts].map(([x, y, w]) => ({ p: skin(x, y, w * sink), w }));
  const sm = (t.smile ?? 0) * 0.005;
  const upper = lip([[0, -0.0645, 0.0044], [0.0075, -0.063, 0.0052], [0.0175, -0.0665 + sm * 0.4, 0.0042], [0.028, -0.0715 + sm, 0.0024]], 0.25);
  const lower = lip([[0, -0.0765, 0.0062], [0.009, -0.0762, 0.006], [0.0185, -0.0745 + sm * 0.4, 0.0044], [0.027, -0.0725 + sm, 0.0024]], 0.3);
  const line = lip([[0, -0.0705, 0.0028], [0.01, -0.0697, 0.0028], [0.02, -0.0708 + sm * 0.5, 0.0028], [0.0305, -0.0735 + sm * 1.2, 0.0026]], -0.75);
  for (const q of [upper, lower]) s.tube(q.map((v) => v.p), q.map((v) => r(v.w * lp)), { m, k: r(0.004) });
  s.tube(line.map((v) => v.p), line.map((v) => r(v.w)), { m, k: r(0.0025), cut: true });
  s.ell(H(0, -0.0885, 0.096), [r(0.018), r(0.0062), r(0.0105)], { m, k: r(0.008), cut: true, ...b });
  if (o.shout) {
    s.ell(H(0, -0.074, 0.094), [r(0.0165), r(0.0155), r(0.026)], { m, k: r(0.003), cut: true, ...b });
    s.tube([H(-0.017, -0.079, 0.082), H(0, -0.0925, 0.088), H(0.017, -0.079, 0.082)], r(0.0055), { m, k: r(0.004) });
  }
  if (o.ears)
    for (const sx of sides) {
      const eb = tip(roll(HB, sx * 14), -10);
      s.ell(H(sx * 0.0765, -0.002, -0.014), [r(0.0095), r(0.0305), r(0.0195)], { m, k: r(0.004), basis: eb });
      s.ell(H(sx * 0.0865, 0.002, -0.0125), [r(0.0075), r(0.0185), r(0.0105)], { m, k: r(0.003), cut: true, basis: eb });
      s.ball(H(sx * 0.074, -0.027, -0.004), r(0.0085), { m, k: r(0.005) });
    }
}

export interface Locks {
  /** 0..1 receding temples */
  recede?: number;
  /** -1..1, parting toward own left + */
  part?: number;
  /** height of long hair's ends in the head frame */
  ends?: number;
  /** how far long hair turns outward at its ends, metres */
  flip?: number;
  /** over the forehead */
  fringe?: boolean;
  /** fullness of curls */
  vol?: number;
  /** undulation of long hair, metres */
  wave?: number;
  /** ends of the moustache curled up, 0..1 */
  twirl?: number;
  /** length of a drooping moustache, 1 = below the chin */
  droop?: number;
  /** width of the moustache, 1 = past the corners of the mouth */
  span?: number;
  /** 0..1, hood standing off the face and running up to a point */
  roomy?: number;
}

/** Hair and beard as locks laid over the skull. */
export function sculptHair(s: Sculpt, H: HF, HB: B3, hh: number, m: string, hair: string, beard: string | undefined, child: boolean, o: Locks = {}) {
  const r = (v: number) => v * hh;
  const b = { basis: HB };
  const c0: V3 = [0, 0.035, -0.018];
  const R0: V3 = [0.074, 0.088, 0.094];
  /** point over the skull in unit direction u, lifted by off */
  const at = (u: V3, off: number): V3 => H(c0[0] + u[0] * (R0[0] + off), c0[1] + u[1] * (R0[1] + off), c0[2] + u[2] * (R0[2] + off));
  const dir = (az: number, uy: number): V3 => {
    const w = Math.sqrt(Math.max(0, 1 - uy * uy));
    return [Math.sin(az * D2R) * w, uy, Math.cos(az * D2R) * w];
  };
  const rc = o.recede ?? 0;
  // hairline: height of the edge over the azimuth from the face to the nape
  const edge: Array<[number, number]> = [[0, 0.46 + rc * 0.25], [16, 0.5 + rc * 0.35], [34, 0.56 + rc * 0.35], [50, 0.3 + rc * 0.2], [62, -0.12], [70, -0.5], [79, -0.5], [86, 0.02], [106, 0.02], [118, -0.72], [140, -0.96], [180, -0.99]];
  /** how far inside the hair u lies (> 0 = hair) */
  const M = (u: V3) => {
    const az = Math.abs(Math.atan2(u[0], u[2])) / D2R;
    let i = 0;
    while (i + 2 < edge.length && edge[i + 1][0] < az) i++;
    const [a0, y0] = edge[i];
    const [a1, y1] = edge[i + 1];
    return u[1] - (y0 + ((y1 - y0) * Math.max(0, Math.min(1, (az - a0) / (a1 - a0)))));
  };
  /** close layer over the scalp, running out to nothing at the hairline */
  const scalp = (th: number, soft = 0.22, ok: (u: V3) => number = M) =>
    s.shape((x, y, z) => {
      const p = sub([x, y, z], hc);
      const l: V3 = [dot(p, HB[0]) / hh, dot(p, HB[1]) / hh, dot(p, HB[2]) / hh];
      const q: V3 = [l[0] / R0[0], l[1] / R0[1], l[2] / R0[2]];
      const k0 = Math.sqrt(dot(q, q)) || 1e-6;
      const k1 = Math.sqrt((q[0] / R0[0]) ** 2 + (q[1] / R0[1]) ** 2 + (q[2] / R0[2]) ** 2) || 1e-6;
      const in_ = ok(norm(q));
      return hh * ((k0 * (k0 - 1)) / k1 - (in_ < 0 ? Math.max(-0.02, in_ * 0.12) : th * smooth(0, soft, in_)));
    }, hc, r(0.12), { m, k: r(0.004) });
  const hc = H(...c0);
  const nape = (w = 0.05) => s.ell(H(0, -0.03, -0.052), [r(w), r(0.042), r(0.045)], { m, k: r(0.012), ...b });
  const lock = (pts: V3[], w: number, k = 0.0025, ends = 0.35) => {
    const c = spline(pts, 3);
    const N = c.length - 1;
    s.tube(c, c.map((_, i) => {
      const t = i / N;
      return r(w * Math.min(1, 0.55 + t * 1.8) * (t > 0.6 ? 1 - (1 - ends) * ((t - 0.6) / 0.4) ** 1.3 : 1));
    }), { m, k: r(k) });
  };
  /** n seeds spread evenly over the sphere, thinned to those inside the hair */
  const seeds = (n: number, min: number, ok: (u: V3) => number = M) => {
    const out: Array<{ u: V3; i: number }> = [];
    for (let i = 0; i < n; i++) {
      const u = dir(i * 137.508 + 40, 1 - (i + 0.5) / n * 1.85);
      if (ok(u) > min) out.push({ u, i });
    }
    return out;
  };
  /** locks combed over the skull along `flow` */
  const combed = (n: number, L: number, w: number, lift: number, flow: (u: V3) => V3, ok: (u: V3) => number = M, wave = 0.25, over = -0.06) => {
    for (const { u: u0, i } of seeds(n, 0.02, ok)) {
      let u = u0;
      const pts: V3[] = [];
      const steps = 5;
      const l = L * (0.8 + 0.45 * rand(i));
      const ph = rand(i, 2) * 6.28;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps;
        if (j > 1 && ok(u) < over) break;
        pts.push(at(u, (lift + (rand(i, 5) - 0.4) * 0.004) * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.6) * 1.57)) * (0.15 + 0.85 * smooth(-0.05, 0.3, ok(u)))));
        const f = flow(u);
        const ft = sub(f, mul(u, dot(f, u)));
        const side = cross(u, norm(ft));
        u = norm(add(u, mul(add(norm(ft), mul(side, wave * Math.sin(t * 5 + ph))), l / steps / 0.086)));
      }
      if (pts.length > 3) lock(pts, w * (0.85 + 0.35 * rand(i, 7)));
    }
  };
  const curl = (p: V3, n: V3, i: number, R: number) => {
    const a: V3 = norm(add(n, [rand(i, 1) * 1.3 - 0.65, rand(i, 2) * 1.3 - 0.65, rand(i, 3) * 1.3 - 0.65]));
    s.ring(p, r(R), r(R * 0.62), a, { m, k: r(0.002) });
  };
  const crown = norm([0.12, 0.8, -0.58]);
  const forward = (u: V3): V3 => {
    const away = sub(u, mul(crown, dot(u, crown)));
    const f = u[2] > 0.1 && u[1] > 0.2 ? 1 : 0;
    return add(norm(away), [f * (o.part ?? -0.7), 0, f * 0.15]);
  };
  const back = (u: V3): V3 => add(add([0, 0.1, -1], [u[0] * 0.5, 0, 0]), [0, -1.1 * smooth(0.15, -0.75, u[2]) - 0.35 * Math.abs(u[0]), 0]);
  const aside = (u: V3): V3 => [((o.part ?? 0) * 0.3 < u[0] ? 1 : -1) * (1.1 - Math.abs(u[0])), -0.9 * Math.abs(u[0]), -0.75 + 0.3 * Math.abs(u[0])];
  /**
   * locks falling from a parting over the sides and back to height yE, leaving the skull between azimuths a0 (beside the face) and 180.
   * flare = drift outward of the ends, wave = amplitude of the undulation
   */
  const hanging = (n: number, yE: number, w: number, h: { a0?: number; flare?: number; wave?: number; lift?: number; ends?: number; swept?: boolean; leave?: number } = {}) => {
    const a0 = h.a0 ?? 80;
    for (const sx of [-1, 1])
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const az = a0 + (178 - a0) * f;
        // from under the combed top, or straight from the parting
        const p0 = h.swept ? dir(sx * (az * 0.92 - 4 + 8 * rand(i, 12)), 0.62) : norm([sx * 0.05 + (o.part ?? 0) * 0.25, 0.6 + 0.35 * Math.min(1, f * 5), 0.8 - 1.55 * f]);
        const e = dir(sx * az, h.leave ?? -0.1);
        const L = (h.lift ?? 0.012) + (rand(i, sx + 3) - 0.5) * 0.011;
        const pts: V3[] = [];
        for (let j = 0; j <= 4; j++) {
          const t = j / 4;
          const u = norm(add(lerp(p0, e, t), mul([sx, 0.25, 0], Math.sin(t * Math.PI) * (h.swept ? 0.1 : 0.35))));
          pts.push(at(u, L * (0.15 + 0.85 * Math.min(1, t * 1.8))));
        }
        const yl = c0[1] + e[1] * R0[1];
        const out: V3 = [Math.sin(sx * az * D2R), 0, Math.cos(az * D2R)];
        const ye = yE * (0.9 + 0.2 * rand(i, 11));
        const steps = Math.max(2, Math.round((yl - ye) / 0.035));
        const ph = rand(i, 4) * 6.28;
        for (let j = 1; j <= steps; j++) {
          const t = j / steps;
          const wv = (h.wave ?? 0) * Math.sin(t * steps * 1.25 + ph);
          const rad = 1 + ((h.flare ?? 0) * t * t + (o.flip ?? 0) * t ** 4 + wv * 0.6 - 0.006 * Math.sin(t * 3.1)) / 0.085;
          pts.push(H(out[0] * (R0[0] + L) * rad + wv * out[2], yl + (ye - yl) * t, c0[2] + out[2] * (R0[2] + L) * rad - wv * out[0]));
        }
        lock(pts, w * (0.85 + 0.35 * rand(i, 8 + sx)), 0.003, h.ends ?? 0.45);
      }
  };

  switch (hair) {
    case 'bald':
    case 'none':
      break;
    case 'short':
      scalp(0.009);
      combed(150, 0.045, 0.0088, 0.013, forward);
      break;
    case 'cropped':
      scalp(0.0055, 0.16);
      combed(230, 0.024, 0.006, 0.0045, forward, M, 0.35);
      break;
    case 'curly': {
      const vol = o.vol ?? 1;
      scalp(0.016 * vol);
      nape(0.045);
      const R = child ? 0.0125 : 0.0105;
      for (const { u, i } of seeds(child ? 130 : 190, -0.02)) curl(at(u, (0.014 + rand(i, 6) * 0.007) * vol), norm(sub(at(u, 1), hc)), i, R * (0.8 + 0.4 * rand(i, 9)));
      for (let i = 0; i < 12; i++) curl(H(-0.045 + (i % 6) * 0.018, -0.035 - Math.floor(i / 6) * 0.018, -0.088 + Math.abs((i % 6) - 2.5) * 0.007), mul(HB[2], -1), i + 300, R);
      break;
    }
    case 'wavy':
      scalp(0.014);
      nape(0.056);
      combed(130, 0.085, 0.0105, 0.017, back, (u) => M(u) + (Math.abs(u[0]) > 0.6 && u[1] < 0.1 && u[2] < 0.25 ? 0.25 : 0), 0.45);
      for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
        const x = 0.066 - i * 0.0095;
        const z = -0.045 - i * 0.007;
        lock([H(sx * (x + 0.012), 0.0, z + 0.03), H(sx * (x + 0.012), -0.03, z), H(sx * x, -0.055, z - 0.012), H(sx * (x + 0.012), -0.075 - 0.01 * rand(i), z - 0.012 - 0.012 * rand(i, 2))], 0.011);
      }
      break;
    case 'long':
      scalp(0.01);
      combed(150, 0.075, 0.0105, 0.016, aside, (u) => Math.min(M(u), u[1] + 0.2), 0.3);
      s.limb(H(0, 0.0, -0.055), H(0, -0.13, -0.075), r(0.07), r(0.05), { m, k: r(0.01) });
      hanging(12, o.ends ?? -0.17, 0.0125, { wave: o.wave ?? 0.008, flare: 0.012, a0: 80, swept: true });
      hanging(8, (o.ends ?? -0.17) * 0.85, 0.011, { wave: (o.wave ?? 0.008) * 1.25, flare: 0.02, a0: 84, lift: 0.021, swept: true });
      break;
    case 'allonge':
      scalp(0.02);
      combed(130, 0.08, 0.0145, 0.028, aside, (u) => Math.min(M(u), u[1] + 0.2), 0.45);
      for (const sx of [-1, 1]) s.ell(H(sx * 0.03, 0.115, 0.0), [r(0.036), r(0.026), r(0.062)], { m, k: r(0.012), ...b });
      s.limb(H(0, 0.0, -0.06), H(0, -0.24, -0.08), r(0.08), r(0.085), { m, k: r(0.012) });
      for (const sx of [-1, 1]) s.tube([H(sx * 0.084, 0.02, -0.02), H(sx * 0.1, -0.1, -0.01), H(sx * 0.1, -0.24, 0.03)], [r(0.03), r(0.034), r(0.026)], { m, k: r(0.01) });
      hanging(14, -0.29, 0.016, { wave: 0.014, flare: 0.03, a0: 74, lift: 0.024, ends: 0.6, swept: true });
      hanging(12, -0.24, 0.0145, { wave: 0.017, flare: 0.045, a0: 78, lift: 0.036, ends: 0.6, swept: true });
      break;
    case 'bob':
      scalp(0.011);
      s.limb(H(0, 0.02, -0.045), H(0, -0.055, -0.052), r(0.075), r(0.07), { m, k: r(0.01) });
      hanging(13, o.ends ?? -0.085, 0.0098, { flare: 0.012, a0: 72, lift: 0.011, ends: 0.85 });
      hanging(9, (o.ends ?? -0.085) * 0.93, 0.0095, { flare: 0.018, a0: 78, lift: 0.0165, ends: 0.85 });
      break;
    case 'bun':
      scalp(0.012);
      combed(130, 0.08, 0.0095, 0.013, back, M, 0.2);
      s.ball(H(0, 0.05, -0.135), r(0.036), { m, k: r(0.01) });
      for (let i = 0; i < 9; i++) curl(H(Math.sin(i * 0.7) * 0.03, 0.05 + Math.cos(i * 0.7) * 0.03, -0.148 + (i % 2) * 0.006), mul(HB[2], -1), i, 0.014);
      break;
    case 'wig':
    case 'queue':
      scalp(0.016, 0.14);
      combed(120, 0.075, 0.0095, 0.017, back, M, 0.12);
      for (const sx of [-1, 1]) for (const [i, y] of [0.024, -0.008].entries()) {
        s.tube([H(sx * 0.081, y + 0.004, -0.055), H(sx * 0.0885, y, -0.018), H(sx * 0.0835, y - 0.003, 0.018)], r(0.0165), { m, k: r(0.004) });
        s.ball(H(sx * 0.0835, y - 0.003, 0.034 - i * 0.002), r(0.008), { m, k: r(0.002), cut: true });
      }
      s.limb(H(0, -0.01, -0.105), H(0, -0.2, -0.125), r(0.026), r(0.016), { m, k: r(0.01), folds: { n: 5, amp: r(0.003), twist: 3 } });
      for (const sx of [-1, 1]) s.ell(H(sx * 0.03, -0.045, -0.12), [r(0.03), r(0.02), r(0.011)], { m, k: r(0.004), basis: tip(HB, 10) });
      break;
    case 'balding': {
      const fringe = (u: V3) => Math.min(M(u), 0.42 - u[1] - 0.25 * smooth(0.2, 0.9, u[2]));
      scalp(0.011, 0.2, fringe);
      nape(0.045);
      combed(170, 0.045, 0.009, 0.012, (u) => add(back(u), [0, -0.3, 0]), fringe, 0.5);
      break;
    }
    case 'tonsure': {
      const ringOf = (u: V3) => Math.min(M(u), 0.72 - u[1]);
      scalp(0.011, 0.16, ringOf);
      combed(170, 0.03, 0.008, 0.011, forward, ringOf);
      break;
    }
    default:
      throw new Error(`Unknown hair "${hair}"`);
  }
  if (o.fringe)
    for (let i = 0; i < 13; i++) {
      const x = -1 + i / 6;
      lock([at(norm([x * 0.35, 0.95, 0.15]), 0.012), at(norm([x * 0.62, 0.72, 0.62]), 0.014), at(norm([x * 0.75, 0.36, 0.85 - 0.25 * x * x]), 0.012), at(norm([x * 0.78, 0.17 + 0.03 * rand(i), 0.9 - 0.25 * x * x]), 0.009)], 0.0092, 0.0025, 0.8);
    }
  if (!beard) return;

  // ---- beards
  const jawAt = (a: number, off = 0): V3 => {
    const w = Math.abs(a);
    const pts: V3[] = [[0, -0.098, 0.082], [0.026, -0.092, 0.074], [0.05, -0.073, 0.044], [0.064, -0.045, 0.016], [0.07, -0.008, -0.002]];
    const i = Math.min(3, Math.floor(w * 4));
    const p = lerp(pts[i], pts[i + 1], w * 4 - i);
    const n = norm([p[0], (p[1] + 0.05) * 0.6, p[2] + 0.005]);
    return [Math.sign(a) * (p[0] + n[0] * off), p[1] + n[1] * off, p[2] + n[2] * off];
  };
  const tw = o.twirl ?? 0;
  const sp = o.span ?? 1;
  const moustache = (droop: number, w = 1, ends = 0.35) => {
    for (const sx of [-1, 1]) for (const d of [0, 1]) {
      const y = d * 0.0055 * w;
      lock([H(sx * 0.0015, -0.0525 - y * 0.5, 0.0945), H(sx * 0.014, -0.057 - y, 0.0955), H(sx * 0.029 * sp, -0.064 - y - droop * 0.35, 0.0865), H(sx * (0.043 + 0.008 * tw) * sp, -0.0725 - y - droop + 0.012 * tw, 0.0735 + 0.03 * (1 - sp)), ...(tw ? [H(sx * 0.0555 * sp, -0.0505 - y, 0.07 + 0.04 * (1 - sp))] : [])], (d ? 0.0075 : 0.0068) * w, 0.002, ends);
    }
  };
  /** locks growing from the jaw line: a0..a1 = span from chin (0) to ear (1) */
  const grown = (rows: number, L: number, w: number, a0 = 0, a1 = 1, point = 0.5, base = 0.013) => {
    for (const sx of [-1, 1]) {
      const seg = 8;
      s.joined(() => {
        for (let i = 0; i < seg; i++) {
          const [p, q] = [a0 + ((a1 - a0) * i) / seg, a0 + ((a1 - a0) * (i + 1)) / seg];
          s.limb(H(...jawAt(sx * p, 0.0)), H(...jawAt(sx * q, 0.0)), r(base * (1.25 - 0.75 * p)), r(base * (1.25 - 0.75 * q)), { m, k: r(0.008) });
        }
      });
      for (let j = 0; j < rows; j++) for (let i = 0; i < 9; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5 * (j & 1) + 0.15)) / 9;
        if (a > a1) continue;
        const len = L * (1 - 0.72 * a) * (0.75 + 0.5 * rand(i, j + 20 + sx));
        const p = jawAt(sx * a, 0.008);
        const y0 = p[1] + 0.024 - (j * (0.03 + L * 0.35)) / rows;
        const inn = point * len;
        const sw = (rand(i, j + sx * 9) - 0.5) * 0.014;
        lock([H(p[0], y0, p[2]), H(p[0] * 1.04 + sw, y0 - len * 0.4, p[2] + 0.005), H(p[0] - sx * inn * 0.35 * Math.min(1, w * 200) - sw, y0 - len * 0.75, p[2] + 0.002), H(p[0] - sx * Math.min(Math.abs(p[0]), inn * 0.6), y0 - len, p[2] - 0.004)], w * (0.8 + 0.4 * rand(i, j + 5)));
      }
    }
  };
  const tuft = () => s.ell(H(0, -0.0875, 0.0895), [r(0.0095), r(0.008), r(0.0065)], { m, k: r(0.004), ...b });
  switch (beard) {
    case 'full':
      grown(3, 0.055, 0.0085);
      moustache(0.009);
      tuft();
      break;
    case 'long':
      s.limb(H(0, -0.105, 0.066), H(0, -0.21, 0.074), r(0.036), r(0.02), { m, k: r(0.012) });
      grown(4, 0.14, 0.0095);
      for (let i = 0; i < 13; i++) {
        const x = ((i % 7) - 3) * 0.0125 + (i > 6 ? 0.006 : 0);
        const z = i > 6 ? 0.008 : 0;
        const e = -0.23 - 0.05 * rand(i, 31) - 0.03 * (1 - Math.abs(x) / 0.04);
        lock([H(x * 0.9, -0.092 - 0.012 * rand(i, 33), 0.074), H(x * 1.2 + 0.006, -0.135, 0.092 + z - x * x * 6), H(x * 1.05 - 0.006, -0.19, 0.092 + z - x * x * 6), H(x * 0.6 + 0.004, e, 0.085 + z)], 0.0088);
      }
      moustache(0.02, 1.1);
      tuft();
      break;
    case 'curly':
      for (const sx of [-1, 1]) s.tube([0, 0.25, 0.5, 0.75, 1].map((a) => H(...jawAt(sx * a, 0.002))), [r(0.022), r(0.02), r(0.017), r(0.012), r(0.008)], { m, k: r(0.008) });
      for (let j = 0; j < 4; j++) for (let i = -8; i <= 8; i++) {
        const a = (i + (j & 1) * 0.5) / 8.5;
        if (Math.abs(a) > 1 || (j === 3 && Math.abs(a) > 0.5) || (j === 0 && Math.abs(a) < 0.36)) continue;
        const p = jawAt(a, 0.014);
        const q: V3 = [p[0], p[1] + 0.024 - j * 0.0165, p[2] - (j > 2 ? 0.01 : 0)];
        curl(H(...q), norm(sub(H(...q), H(0, -0.06, 0.02))), i * 7 + j * 31, 0.0098 * (0.8 + 0.4 * rand(i + 20, j)));
      }
      moustache(0.004, 1.1, 0.9);
      for (const sx of [-1, 1]) curl(H(sx * 0.047, -0.073, 0.074), HB[2], sx + 60, 0.009);
      tuft();
      break;
    case 'short':
      grown(3, 0.026, 0.0065, 0, 1, 0.4, 0.0085);
      moustache(0.004, 0.85);
      tuft();
      break;
    case 'moustache':
      moustache(0.002);
      break;
    case 'drooping':
      moustache(0.012, 1.1, 0.95);
      for (const sx of [-1, 1]) for (const d of [0, 1]) {
        const y = (v: number) => -0.079 + v * (o.droop ?? 1);
        lock([H(sx * 0.041 * sp, -0.079 - d * 0.004, 0.0765), H(sx * (0.048 + d * 0.003) * sp, y(-0.021), 0.073), H(sx * 0.051 * sp, y(-0.046 + d * 0.006), 0.07), H(sx * 0.049 * sp, y(-0.067 + d * 0.012), 0.068)], 0.0078, 0.002, 0.3);
      }
      break;
    case 'sideburns':
      grown(3, 0.045, 0.0085, 0.4, 1, 0.1, 0.018);
      moustache(0.005, 1.15);
      for (const sx of [-1, 1]) lock([H(sx * 0.036, -0.066, 0.082), H(sx * 0.05, -0.08, 0.064), H(sx * 0.062, -0.09, 0.038)], 0.012, 0.004, 0.8);
      break;
    case 'mutton':
      grown(3, 0.035, 0.0085, 0.45, 1, 0.1, 0.016);
      break;
    case 'goatee':
    case 'vandyke':
      moustache(0.003);
      tuft();
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.0075;
        lock([H(x, -0.098, 0.084), H(x * 1.1, -0.115, 0.09), H(x * 0.6, -0.132, 0.09), H(x * 0.2, -0.149 + Math.abs(x), 0.088)], 0.0085);
      }
      break;
    default:
      throw new Error(`Unknown beard "${beard}"`);
  }
}

/** headgear, its own piece so domes can be cut open above the brow */
export function sculptHat(s: Sculpt, H: HF, HB: B3, hh: number, hat: string, m: string, skin: string, neck: V3, look: V3, hUp: V3, roomy = 0) {
  const r = (v: number) => v * hh;
  const hm = { m, k: r(0.008) };
  const b = { basis: HB };
  /** cut everything below the rim plane: front edge at yF (just above the brows), back edge at yB */
  const rim = (yF: number, yB: number) => {
    const n = norm(add(mul(hUp, 0.2), mul(look, -(yF - yB))));
    const p = H(0, (yF + yB) / 2, -0.01);
    s.ball(sub(p, mul(n, r(1.5))), r(1.5), { m, k: r(0.004), cut: true });
  };
  switch (hat) {
    case 'bicorne':
      s.ell(H(0, 0.09, -0.012), [r(0.09), r(0.06), r(0.1)], { ...hm, ...b });
      rim(0.06, 0.0);
      s.sheet([[H(-0.19, 0.08, 0.0), H(0, 0.06, 0.1), H(0.19, 0.08, 0.0)], [H(-0.12, 0.16, 0.0), H(0, 0.24, 0.05), H(0.12, 0.16, 0.0)]], r(0.03), hm);
      s.sheet([[H(-0.19, 0.08, 0.0), H(0, 0.06, -0.11), H(0.19, 0.08, 0.0)], [H(-0.12, 0.16, 0.0), H(0, 0.26, -0.04), H(0.12, 0.16, 0.0)]], r(0.03), hm);
      break;
    case 'tricorne':
      s.ell(H(0, 0.1, -0.012), [r(0.09), r(0.07), r(0.1)], { ...hm, ...b });
      rim(0.07, 0.01);
      for (const a of [60, 180, 300]) {
        const [x, z] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
        s.limb(H(x * 0.1 + z * 0.15, 0.1, z * 0.1 - x * 0.15), H(x * 0.1 - z * 0.15, 0.1, z * 0.1 + x * 0.15), r(0.028), r(0.028), hm);
      }
      break;
    case 'widehat':
      s.drum(H(0, 0.085, -0.01), H(0, 0.103, -0.01), r(0.19), hm);
      s.limb(H(0, 0.1, -0.01), H(0, 0.17, -0.01), r(0.088), r(0.075), hm);
      break;
    case 'tophat':
      s.drum(H(0, 0.085, -0.01), H(0, 0.1, -0.01), r(0.125), hm);
      s.drum(H(0, 0.06, -0.01), H(0, 0.27, -0.01), r(0.088), hm);
      rim(0.065, 0.03);
      break;
    case 'laurel':
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283;
        s.ell(H(Math.sin(a) * 0.09, 0.075 - Math.cos(a) * 0.014, Math.cos(a) * 0.105 - 0.017), [r(0.026), r(0.017), r(0.016)], { ...hm, basis: [norm(sub(H(Math.cos(a), 0, -Math.sin(a)), H(0, 0, 0))), hUp, norm(sub(H(Math.sin(a), 0, Math.cos(a)), H(0, 0, 0)))] });
      }
      break;
    case 'crown':
      s.ring(H(0, 0.1, -0.01), r(0.088), r(0.016), hUp, hm);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        s.limb(H(Math.sin(a) * 0.09, 0.1, Math.cos(a) * 0.09 - 0.01), H(Math.sin(a) * 0.102, 0.18, Math.cos(a) * 0.102 - 0.01), r(0.016), r(0.012), hm);
      }
      break;
    case 'helmet':
      s.ell(H(0, 0.04, -0.016), [r(0.092), r(0.105), r(0.108)], { ...hm, ...b });
      s.ell(H(0, 0.0, -0.085), [r(0.085), r(0.05), r(0.05)], { ...hm, ...b });
      rim(0.058, -0.06);
      s.tube([H(0, 0.13, 0.11), H(0, 0.22, 0.06), H(0, 0.23, -0.04), H(0, 0.16, -0.14), H(0, 0.02, -0.17)], [r(0.02), r(0.034), r(0.038), r(0.034), r(0.018)], hm);
      s.tube([H(-0.085, 0.045, 0.03), H(0, 0.07, 0.1), H(0.085, 0.045, 0.03)], r(0.012), hm);
      break;
    case 'morion':
      s.ell(H(0, 0.06, -0.012), [r(0.092), r(0.11), r(0.104)], { ...hm, ...b });
      rim(0.06, 0.03);
      s.tube([H(0, 0.1, 0.12), H(0, 0.21, 0), H(0, 0.1, -0.14)], r(0.016), hm);
      s.tube([H(0, 0.11, 0.2), H(-0.1, 0.05, 0.05), H(-0.1, 0.05, -0.06), H(0, 0.11, -0.2), H(0.1, 0.05, -0.06), H(0.1, 0.05, 0.05), H(0, 0.11, 0.2)], r(0.02), hm);
      break;
    case 'cap':
      s.ell(H(0, 0.11, -0.02), [r(0.125), r(0.045), r(0.125)], { ...hm, ...b });
      s.limb(H(0, 0.065, -0.015), H(0, 0.1, -0.015), r(0.088), r(0.09), hm);
      rim(0.07, 0.04);
      break;
    case 'furcap':
      s.limb(H(0, 0.04, -0.015), H(0, 0.15, -0.015), r(0.1), r(0.098), { ...hm, folds: { n: 12, amp: 0.004 } });
      s.ball(H(0, 0.17, -0.015), r(0.07), hm);
      rim(0.06, 0.02);
      break;
    case 'kepi':
      s.limb(H(0, 0.04, -0.012), H(0, 0.16, -0.012), r(0.09), r(0.085), hm);
      rim(0.065, 0.03);
      s.ell(H(0, 0.068, 0.1), [r(0.07), r(0.01), r(0.05)], { ...hm, basis: tip(HB, 15) });
      break;
    case 'mitre':
      s.sheet([[H(-0.085, 0.07, 0.05), H(0.085, 0.07, 0.05)], [H(-0.1, 0.18, 0.03), H(0.1, 0.18, 0.03)], [H(-0.01, 0.31, 0), H(0.01, 0.31, 0)]], r(0.05), hm);
      s.sheet([[H(-0.085, 0.07, -0.08), H(0.085, 0.07, -0.08)], [H(-0.1, 0.18, -0.05), H(0.1, 0.18, -0.05)], [H(-0.01, 0.31, -0.02), H(0.01, 0.31, -0.02)]], r(0.05), hm);
      break;
    case 'hood': {
      const q = 1 + 0.24 * roomy;
      const f = 0.036 * roomy;
      s.ell(H(0, 0.03 + 0.012 * roomy, -0.03), [r(0.106 * q), r(0.122 * (1 + 0.1 * roomy)), r(0.115)], { ...hm, ...b });
      s.limb(H(0, 0.1, -0.05), H(0, 0.155 + 0.03 * roomy, -0.075 + f), r(0.06 + 0.02 * roomy), r(0.022), { m, k: r(0.03) });
      s.limb(H(0, -0.06, -0.05 + f * 0.4), add(neck, [0, -0.03, -0.035]), r(0.098 * q), r(0.125 * q), { m, k: r(0.03), folds: { n: 7, amp: r(0.006), phase: 1 } });
      s.ell(H(0, -0.012, 0.085), [r(0.073 * q), r(0.118 + 0.012 * roomy), r(0.112 + f * 0.6)], { m: skin, k: r(0.006), cut: true, basis: tip(HB, -6) });
      const E = (x: number, y: number, z: number) => H(x * q, y + (x === 0 && y > 0 ? 0.036 : y > 0.05 ? 0.012 : 0) * roomy, z + f);
      const edge: V3[] = [E(0, 0.118, 0.052), E(0.048, 0.095, 0.05), E(0.082, 0.035, 0.036), E(0.084, -0.04, 0.03), E(0.062, -0.105, 0.045), E(0, -0.145, 0.07)];
      const rim = spline([...edge, E(-0.062, -0.105, 0.045), E(-0.084, -0.04, 0.03), E(-0.082, 0.035, 0.036), E(-0.048, 0.095, 0.05), edge[0]], 4);
      s.tube(rim, r(0.0125 - 0.004 * roomy), { m, k: r(0.01) });
      if (roomy) s.sheet([1, 0.5, 0].map((t) => rim.map((p) => add(p, mul(look, -r(0.075) * t)))), r(0.022), { m, k: r(0.008) });
      break;
    }
    case 'halo':
      s.ring(H(0, 0.06, -0.12), r(0.17), r(0.016), look, { m, k: r(0.004) });
      break;
    default:
      throw new Error(`Unknown hat "${hat}"`);
  }
}
