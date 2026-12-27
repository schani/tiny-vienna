import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, wing, type HumanOpt, type Joints } from '../lib/figure.ts';
import { crag, horse, rocks, type HorseJoints } from '../lib/animals.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';

// ------------------------------------------------------------------ helpers
const R = Math.PI / 180;
const rotY = (p: V3, deg: number): V3 => {
  const c = Math.cos(deg * R), s = Math.sin(deg * R);
  return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]];
};

/** human() placed at `pos` turned `ry` and enlarged by `scale`, with every target (pelvis, hands, feet, elbows, knees) given in the surrounding frame. */
function fig(s: Sculpt, pos: V3, ry: number, o: HumanOpt, scale = 1): Joints {
  const P = (p?: V3) => (p ? mul(rotY(sub(p, pos), -ry), 1 / scale) : undefined);
  const D = (d?: V3) => (d ? rotY(d, -ry) : undefined);
  const j = s.at({ pos, ry, scale }, () =>
    human(s, {
      ...o,
      pelvis: P(o.pelvis), handL: P(o.handL), handR: P(o.handR), footL: P(o.footL), footR: P(o.footR),
      elbowL: D(o.elbowL), elbowR: D(o.elbowR), kneeL: D(o.kneeL), kneeR: D(o.kneeR), holdL: D(o.holdL), holdR: D(o.holdR),
    })
  );
  const G = (p: V3) => add(mul(rotY(p, ry), scale), pos);
  const out = {} as Joints;
  for (const k of Object.keys(j) as Array<keyof Joints>) out[k] = k === 'look' || k === 'headUp' ? rotY(j[k], ry) : G(j[k]);
  return out;
}

/** Local head frame: skull at p, muzzle along f, crown along u. */
function frame(p: V3, f: V3, u: V3) {
  const F = norm(f);
  const X = norm(cross(u, F));
  const U = cross(F, X);
  return (x: number, y: number, z: number): V3 => add(p, add(add(mul(X, x), mul(U, y)), mul(F, z)));
}

function bullHead(s: Sculpt, p: V3, f: V3, u: V3, m?: string, open = 0.5) {
  const H = frame(p, f, u);
  const F = norm(f), X = norm(cross(u, F)), U = cross(F, X);
  const basis: [V3, V3, V3] = [X, U, F];
  s.detail(() => {
    // broad skull narrowing to a square muzzle
    s.ell(H(0, 0.01, 0), [0.145, 0.13, 0.14], { m, k: 0.05, basis });
    s.limb(H(0, 0.005, 0.06), H(0, -0.03, 0.27), 0.115, 0.088, { m, k: 0.05, squash: [X, 0.92] });
    s.ell(H(0, -0.03, 0.3), [0.098, 0.072, 0.062], { m, k: 0.03, basis });
    s.tube([H(0, -0.11, 0.04), H(0, -0.12 - open * 0.04, 0.16), H(0, -0.125 - open * 0.07, 0.28)], [0.085, 0.062, 0.052], { m, k: 0.03, squash: [U, 0.75] });
    s.ell(H(0, -0.09 - open * 0.028, 0.29), [0.09, 0.006 + open * 0.024, 0.09], { m, k: 0.008, cut: true, basis });
    for (const x of [-1, 1]) {
      s.ell(H(x * 0.048, -0.01, 0.352), [0.03, 0.021, 0.022], { m, k: 0.008, cut: true, basis });
      s.tube([H(x * 0.02, 0.012, 0.345), H(x * 0.055, 0.022, 0.345), H(x * 0.082, -0.005, 0.33)], 0.012, { m, k: 0.008 });
      // eye bulging under a heavy lid, cheekbone below
      s.ball(H(x * 0.118, 0.045, 0.1), 0.03, { m, k: 0.012, cut: true });
      s.ball(H(x * 0.108, 0.043, 0.095), 0.026, { m, k: 0.003 });
      s.tube([H(x * 0.108, 0.085, 0.04), H(x * 0.126, 0.082, 0.1), H(x * 0.1, 0.066, 0.145)], [0.014, 0.018, 0.012], { m, k: 0.01 });
      s.tube([H(x * 0.115, -0.005, 0.06), H(x * 0.105, -0.015, 0.14), H(x * 0.085, -0.02, 0.22)], [0.016, 0.02, 0.012], { m, k: 0.02 });
      s.ell(H(x * 0.09, -0.07, 0.04), [0.05, 0.075, 0.09], { m, k: 0.03, basis });
      // horn sweeping out, then up
      s.tube(spline([H(x * 0.1, 0.1, -0.03), H(x * 0.21, 0.13, -0.03), H(x * 0.29, 0.22, 0.0), H(x * 0.3, 0.35, 0.04)], 8), [0.054, 0.052, 0.049, 0.045, 0.041, 0.036, 0.03, 0.022, 0.011], { m, k: 0.015 });
      s.ring(H(x * 0.115, 0.105, -0.03), 0.05, 0.015, sub(H(x, 0.3, 0), H(0, 0, 0)), { m, k: 0.01 });
      // ear below it
      const e = norm(sub(H(x * 0.9, 0.1, -0.35), H(0, 0, 0)));
      const n = norm(cross(cross(e, F), e));
      const c = add(H(x * 0.13, 0.03, -0.06), mul(e, 0.09));
      const eb: [V3, V3, V3] = [e, norm(cross(n, e)), n];
      s.ell(c, [0.1, 0.045, 0.026], { m, k: 0.015, basis: eb });
      s.ell(add(c, mul(n, 0.022)), [0.07, 0.025, 0.018], { m, k: 0.006, cut: true, basis: eb });
    }
    // curls over the brow
    for (let i = 0; i < 18; i++) {
      const c = H(((i % 5) - 2) * 0.042 + (Math.floor(i / 5) % 2) * 0.02, 0.135 - Math.floor(i / 5) * 0.006, -0.03 + Math.floor(i / 5) * 0.042);
      s.tube([0, 1, 2, 3, 4, 5].map((q) => add(c, add(mul(X, Math.cos(q * 1.1 + i) * (0.024 - q * 0.003)), add(mul(F, Math.sin(q * 1.1 + i) * (0.024 - q * 0.003)), mul(U, q * 0.003))))), 0.0115, { m, k: 0.003 });
    }
  }, 0.024, 0.7);
}

function lionHead(s: Sculpt, p: V3, f: V3, u: V3, m?: string, o: { open?: number; mane?: number } = {}) {
  const H = frame(p, f, u);
  const F = norm(f);
  const U = norm(cross(F, norm(cross(u, F))));
  const B: [V3, V3, V3] = [norm(cross(u, F)), U, F];
  const open = o.open ?? 0.6;
  const mane = o.mane ?? 1;
  s.detail(() => {
    s.ell(H(0, 0.0, 0), [0.125, 0.12, 0.14], { m, k: 0.04, basis: B });
    if (mane > 0) s.ell(H(0, -0.03, -0.08), [0.17, 0.17, 0.14], { m, k: 0.05, basis: B });
    // short heavy muzzle, flat nose, whisker pads split below it
    s.limb(H(0, -0.02, 0.1), H(0, -0.028, 0.2), 0.074, 0.07, { m, k: 0.025, squash: [U, 0.85] });
    s.limb(H(0, 0.074, 0.07), H(0, 0.036, 0.22), 0.036, 0.034, { m, k: 0.03 });
    s.ell(H(0, 0.03, 0.248), [0.043, 0.024, 0.02], { m, k: 0.006, basis: B });
    s.limb(H(0, -0.085, 0.05), H(0, -0.085 - open * 0.09, 0.185), 0.062, 0.045, { m, k: 0.02, squash: [U, 0.75] });
    s.ell(H(0, -0.062 - open * 0.045, 0.17), [0.05, 0.008 + 0.034 * open, 0.08], { m, k: 0.006, cut: true, basis: B });
    s.ell(H(0, -0.075 - open * 0.062, 0.15), [0.03, 0.013, 0.06], { m, k: 0.006, basis: B });
    s.ell(H(0, -0.105 - open * 0.09, 0.18), [0.038, 0.024, 0.032], { m, k: 0.025, basis: B });
    for (const x of [-1, 1]) {
      s.ell(H(x * 0.037, -0.022, 0.212), [0.042, 0.036, 0.042], { m, k: 0.008, basis: B });
      s.ball(H(x * 0.021, 0.022, 0.266), 0.0125, { m, k: 0.003, cut: true });
      s.ell(H(x * 0.082, -0.03, 0.05), [0.04, 0.062, 0.06], { m, k: 0.025, basis: B });
      // brow bearing down on a deep-set eye
      s.ball(H(x * 0.08, 0.042, 0.128), 0.026, { m, k: 0.014, cut: true });
      s.ball(H(x * 0.07, 0.042, 0.104), 0.0185, { m, k: 0.003 });
      s.tube([H(x * 0.118, 0.055, 0.062), H(x * 0.086, 0.075, 0.108), H(x * 0.036, 0.07, 0.14)], [0.012, 0.018, 0.014], { m, k: 0.012 });
      s.tube([H(x * 0.108, 0.024, 0.075), H(x * 0.084, 0.012, 0.115), H(x * 0.05, 0.022, 0.14)], [0.007, 0.01, 0.007], { m, k: 0.007 });
      for (const q of [0, 1]) s.tube([H(x * 0.012, 0.115 - q * 0.012, 0.04 + q * 0.04), H(x * 0.05, 0.122 - q * 0.018, 0.045 + q * 0.035), H(x * 0.09, 0.105 - q * 0.014, 0.03 + q * 0.03)], [0.006, 0.009, 0.004], { m, k: 0.012, cut: true });
      s.tube([H(x * 0.05, 0.012, 0.215), H(x * 0.068, -0.02, 0.18), H(x * 0.074, -0.06, 0.13)], [0.004, 0.0075, 0.005], { m, k: 0.008, cut: true });
      s.limb(H(x * 0.04, -0.04, 0.215), H(x * 0.038, -0.088, 0.208), 0.0135, 0.004, { m, k: 0.004 });
      s.limb(H(x * 0.032, -0.082 - open * 0.075, 0.195), H(x * 0.032, -0.05 - open * 0.065, 0.2), 0.012, 0.004, { m, k: 0.004 });
      s.ell(H(x * 0.112, 0.105, -0.03), [0.036, 0.046, 0.024], { m, k: 0.01, basis: B });
      s.ell(H(x * 0.112, 0.103, -0.006), [0.02, 0.028, 0.014], { m, k: 0.004, cut: true, basis: B });
    }
    if (mane <= 0) return;
    // mane: wavy locks in four rows, swept back from the face and sinking under their weight
    const back = mul(F, -1);
    for (let L = 0; L < 4; L++)
      for (let i = 0; i < 17; i++) {
        const a = ((i + L * 0.5) / 17) * Math.PI * 2;
        const r0 = 0.118 + L * 0.022;
        const a0 = H(Math.cos(a) * r0, Math.sin(a) * r0 - 0.01, 0.03 - L * 0.055);
        const out = norm(sub(a0, H(0, 0, 0.03 - L * 0.055)));
        const len = (0.12 + L * 0.03 + (i % 3) * 0.02) * mane;
        const side = cross(out, F);
        const w = (i % 2 ? 0.024 : -0.018) * mane;
        const at = (t: number, q: number) => add(add(a0, add(mul(out, len * 0.42 * Math.sin(t * 2.2)), mul(back, len * t))), add(mul(side, w * q), [0, -len * 0.5 * t * t, 0]));
        const q = spline([a0, at(0.33, 1), at(0.66, -0.8), at(1, 0.7)], 9);
        s.tube(q, q.map((_, k) => mane * (0.017 + 0.011 * Math.sin((k / 9) * 2.6)) * (k === 9 ? 0.35 : 1)), { m, k: 0.006 });
      }
  }, 0.022, 0.7);
}

/** Mastiff head of Cerberus: heavy brows, wrinkled muzzle, gaping jaws with fangs and tongue, broad ears folded back. */
function houndHead(s: Sculpt, p: V3, f: V3, u: V3, m?: string, open = 0.8, sc = 1) {
  const H0 = frame(p, f, u);
  const H = (x: number, y: number, z: number) => H0(x * sc, y * sc, z * sc);
  const F = norm(f);
  const X = norm(cross(u, F));
  const U = cross(F, X);
  const basis: [V3, V3, V3] = [X, U, F];
  const K = (k: number) => ({ m, k: k * sc });
  const B = (k: number) => ({ m, k: k * sc, basis });
  const r = (x: number, y: number, z: number): V3 => [x * sc, y * sc, z * sc];
  const drop = open * 0.75;
  s.detail(() => {
    s.ell(H(0, 0.03, -0.02), r(0.118, 0.1, 0.13), B(0.04));
    // muzzle, flat on top, with loose lips hanging at its sides
    s.limb(H(0, 0.025, 0.07), H(0, 0.018, 0.235), 0.078 * sc, 0.064 * sc, { ...K(0.03), squash: [U, 0.8] });
    s.ell(H(0, 0.045, 0.285), r(0.042, 0.032, 0.026), B(0.008));
    // lower jaw swinging open from below the ear
    const jaw = (z: number, y = 0): V3 => H(0, -0.055 - drop * z * 0.95 + y, z * (1 - 0.18 * open) + 0.01);
    s.tube([jaw(0.0), jaw(0.12), jaw(0.235)], [0.075 * sc, 0.056 * sc, 0.047 * sc], { ...K(0.025), squash: [U, 0.62] });
    s.tube([add(jaw(0.09, 0.05), mul(U, 0)), add(lerp(jaw(0.18), H(0, 0.02, 0.18), 0.45), mul(F, 0.01)), add(lerp(jaw(0.26), H(0, 0.0, 0.26), 0.5), mul(F, 0.02))], [0.018 * sc, (0.03 + 0.03 * open) * sc, (0.03 + 0.055 * open) * sc], { m, k: 0.008 * sc, cut: true });
    s.tube([jaw(0.08, 0.035), jaw(0.15, 0.05), jaw(0.215, 0.045)], [0.028 * sc, 0.03 * sc, 0.022 * sc], { ...K(0.008), squash: [U, 0.55] });
    for (const x of [-1, 1]) {
      s.ell(H(x * 0.082, -0.02, 0.03), r(0.042, 0.065, 0.075), B(0.03));
      s.ell(H(x * 0.047, -0.006, 0.2), r(0.03, 0.042, 0.075), B(0.012));
      s.ball(H(x * 0.02, 0.05, 0.306), 0.013 * sc, { m, k: 0.004 * sc, cut: true });
      // eye deep under a frowning brow
      s.ball(H(x * 0.068, 0.062, 0.092), 0.028 * sc, { m, k: 0.012 * sc, cut: true });
      s.ball(H(x * 0.06, 0.058, 0.082), 0.02 * sc, K(0.003));
      s.tube([H(x * 0.115, 0.082, 0.04), H(x * 0.078, 0.1, 0.082), H(x * 0.022, 0.075, 0.125)], [0.016, 0.026, 0.02].map((v) => v * sc), K(0.012));
      // folds of the snarl across the bridge and round the corner of the mouth
      for (let i = 0; i < 3; i++) s.tube([H(x * 0.006, 0.084 - i * 0.006, 0.15 + i * 0.036), H(x * 0.04, 0.07 - i * 0.006, 0.143 + i * 0.036), H(x * 0.07, 0.03, 0.128 + i * 0.034)], [0.01, 0.013, 0.008].map((v) => v * sc), K(0.007));
      s.tube([H(x * 0.07, -0.02, 0.17), H(x * 0.088, -0.05, 0.09), lerp(jaw(0.16), H(x * 0.1, -0.09, 0.12), 0.55)], [0.012, 0.017, 0.012].map((v) => v * sc), K(0.01));
      s.limb(H(x * 0.04, -0.02, 0.245), H(x * 0.038, -0.092, 0.24), 0.018 * sc, 0.007 * sc, K(0.004));
      s.limb(add(jaw(0.235, 0.015), mul(X, x * 0.034 * sc)), add(jaw(0.24, 0.085), mul(X, x * 0.034 * sc)), 0.017 * sc, 0.007 * sc, K(0.004));
      for (const z of [0.15, 0.195]) s.limb(H(x * 0.052, -0.025, z), H(x * 0.05, -0.06, z), 0.013 * sc, 0.007 * sc, K(0.004));
      // ear: broad leaf, hollow toward the front
      const e = norm(add(mul(X, x), add(mul(U, 0.5), mul(F, -0.35))));
      const n = norm(sub(add(mul(F, 0.8), mul(U, 0.35)), mul(e, e[0] * (F[0] * 0.8 + U[0] * 0.35) + e[1] * (F[1] * 0.8 + U[1] * 0.35) + e[2] * (F[2] * 0.8 + U[2] * 0.35))));
      const c = H(x * 0.155, 0.125, -0.055);
      const eb: [V3, V3, V3] = [e, norm(cross(n, e)), n];
      s.ell(c, r(0.088, 0.046, 0.024), { m, k: 0.016 * sc, basis: eb });
      s.ell(add(c, add(mul(n, 0.022 * sc), mul(e, 0.006 * sc))), r(0.06, 0.026, 0.018), { m, k: 0.006 * sc, cut: true, basis: eb });
    }
  }, 0.024, 0.7);
}

/** Paw at the end of a beast's leg: pads along f, back of the paw toward u, four knuckled toes with claws. */
function beastPaw(s: Sculpt, p: V3, f: V3, u: V3, m?: string, sc = 1) {
  const H0 = frame(p, f, u);
  const H = (x: number, y: number, z: number) => H0(x * sc, y * sc, z * sc);
  const F = norm(f);
  const X = norm(cross(u, F));
  const basis: [V3, V3, V3] = [X, cross(F, X), F];
  s.ell(H(0, 0, 0.02), [0.07 * sc, 0.047 * sc, 0.075 * sc], { m, k: 0.03 * sc, basis });
  s.detail(() => {
    for (const q of [-1.5, -0.5, 0.5, 1.5]) {
      const z = 0.07 - Math.abs(q) * 0.012;
      s.tube([H(q * 0.034, 0.018, z - 0.05), H(q * 0.037, 0.024, z), H(q * 0.038, -0.004, z + 0.038)], [0.02, 0.025, 0.021].map((v) => v * sc), { m, k: 0.005 * sc });
      s.limb(H(q * 0.038, 0.0, z + 0.045), H(q * 0.038, -0.035, z + 0.068), 0.012 * sc, 0.006 * sc, { m, k: 0.004 * sc });
    }
  }, 0.026, 0.8);
}

/** Chain hanging through pts, links alternately flat and on edge. */
function chain(s: Sculpt, pts: V3[], m?: string, r = 0.03) {
  const L = pts.slice(1).reduce((v, p, i) => v + Math.hypot(...sub(p, pts[i])), 0);
  const n = Math.max(2, Math.round(L / (r * 1.45)));
  const c = spline(pts, n);
  s.detail(() => {
    for (let i = 0; i < n; i++) {
      const a = c[i], b = c[i + 1];
      const d = norm(sub(b, a));
      const x = norm(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0]));
      const w = i % 2 ? x : cross(d, x);
      const at = (t: number, q: number): V3 => add(lerp(a, b, t), mul(w, q * r * 0.62));
      s.tube([at(-0.3, 0), at(-0.05, 1), at(1.05, 1), at(1.3, 0), at(1.05, -1), at(-0.05, -1), at(-0.3, 0)], r * 0.33, { m, k: 0.002 });
    }
  }, 0.02, 0.7);
}

/** Shaggy locks hanging from points along a hide's edge: each a wavy strand from a, falling along d for about l. */
function shag(s: Sculpt, roots: V3[], d: V3, l: number, r: number, m?: string, seed = 1) {
  s.detail(() => {
    roots.forEach((a, i) => {
      const q = (Math.sin(i * 127.1 + seed * 311.7) * 43758.5) % 1;
      const w = norm(cross(d, [0.3, 0.1, 1]));
      const k = l * (0.8 + 0.4 * Math.abs(q));
      const e = r * 0.55 * (i % 2 ? 1 : -1);
      s.tube([a, add(a, add(mul(d, k * 0.35), mul(w, e))), add(a, add(mul(d, k * 0.7), mul(w, -e * 0.7))), add(a, add(mul(d, k), mul(w, e * 0.8)))], [r, r * 1.1, r * 0.8, r * 0.3], { m, k: r * 0.4 });
    });
  }, 0.024, 0.7);
}

/** Knotty Hercules club from grip a to head b. */
function club(s: Sculpt, a: V3, b: V3, m?: string, r = 1) {
  s.limb(a, b, 0.035 * r, 0.075 * r, { m, k: 0.01 });
  const d = sub(b, a);
  for (let i = 0; i < 5; i++) {
    const t = 0.3 + i * 0.15;
    const n = norm(cross(d, [Math.sin(i * 2.4), Math.cos(i * 2.4), 0.3]));
    s.ball(add(lerp(a, b, t), mul(n, (0.035 + t * 0.04) * r)), 0.025 * r, { m, k: 0.01 });
  }
}

/** Loincloth: band round the pelvis and a fold hanging over one thigh. */
function loin(s: Sculpt, j: Joints, side: 1 | -1, m?: string, drop = 0.3) {
  const up = norm(sub(j.chest, j.pelvis));
  const p = add(j.pelvis, mul(up, 0.05));
  s.ring(p, 0.17, 0.03, up, { m, k: 0.02 });
  const k = side > 0 ? j.kneeL : j.kneeR;
  const hip = add(p, mul(norm(sub(k, j.pelvis)), 0.02));
  const a = lerp(hip, k, 0.2);
  const b = lerp(hip, k, 0.7);
  const fw = norm(cross(up, cross(sub(k, hip), up)));
  s.tube([add(p, [0, 0.02, 0]), add(a, mul(fw, 0.07)), add(lerp(a, b, 0.6), mul(fw, 0.09)), add(b, [0, -drop * 0.3, 0])], [0.06, 0.09, 0.1, 0.06], { m, k: 0.03, folds: { n: 6, amp: 0.012 } });
}

/** Lion pelt: a sheet over the given grid with tufts and paws along its free edge. */
function pelt(s: Sculpt, grid: V3[][], m?: string, paws = true) {
  s.sheet(grid, 0.05, { m, k: 0.03 });
  const last = grid[grid.length - 1];
  for (let i = 0; i < last.length; i++) {
    const p = last[i];
    const q = grid[grid.length - 2][i];
    const d = norm(sub(p, q));
    s.limb(p, add(p, mul(d, 0.08)), 0.035, 0.015, { m, k: 0.02 });
  }
  if (paws)
    for (const i of [0, last.length - 1]) {
      const p = last[i];
      const d = norm(sub(p, grid[grid.length - 2][i]));
      s.limb(p, add(p, mul(d, 0.28)), 0.05, 0.04, { m, k: 0.02 });
      s.ell(add(p, mul(d, 0.32)), [0.06, 0.05, 0.06], { m, k: 0.02 });
    }
}

/** Baroque Hofburg pedestal: square plinth, concave bell, panelled die, cornice. Returns top y. */
function hofPedestal(s: Sculpt, m: string, big = false): number {
  const k = big ? 1.08 : 1;
  // Michaelertrakt pedestals have canted corners all the way up
  const ch = big ? 0.16 : 0;
  const plan = (w: number, d: number): Array<[number, number]> => {
    const c = ch * Math.min(1, w / 1.95);
    return c ? [[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]] : [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  };
  const stack = (cs: Array<{ w: number; d: number; w2?: number; d2?: number; h: number }>, y: number) => {
    for (const c of cs) {
      s.frustum(plan(c.w, c.d), plan(c.w2 ?? c.w, c.d2 ?? c.d), y, y + c.h, m);
      y += c.h;
    }
    return y;
  };
  let y = stack([{ w: 2.6, d: 2.4, h: 0.5 * k }, { w: 2.5, d: 2.3, h: 0.08 }], 0);
  const n = big ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const w = (t: number) => 1.95 + 0.48 * (1 - t) ** 2;
    y = stack([{ w: w(t0), d: w(t0) - 0.2, w2: w(t1), d2: w(t1) - 0.2, h: (0.55 * k) / n }], y);
  }
  const y0 = y;
  y = stack([{ w: 1.95, d: 1.75, h: 0.75 * k }], y);
  for (const [cx, cz, w, d] of [[0, 0.885, 1.55, 0.04], [0, -0.885, 1.55, 0.04], [0.985, 0, 0.04, 1.35], [-0.985, 0, 0.04, 1.35]]) {
    const fw = w > 0.5 ? w - ch * 2 : 0.04, fd = d > 0.5 ? d - ch * 2 : 0.04;
    for (const [a, b, c, e] of [[0, 0.32 * k, fw, 0.04], [0, -0.32 * k, fw, 0.04]]) s.block([cx + (w > 0.5 ? a : 0), y0 + 0.375 * k + b, cz + (w > 0.5 ? 0 : a)], [w > 0.5 ? c : 0.04, e, w > 0.5 ? 0.04 : fd], m);
    for (const sx of [-1, 1]) s.block([cx + (w > 0.5 ? (sx * fw) / 2 : 0), y0 + 0.375 * k, cz + (w > 0.5 ? 0 : (sx * fd) / 2)], [0.04, 0.68 * k, 0.04], m);
  }
  y = stack([{ w: 1.95, d: 1.75, w2: 2.25, d2: 2.05, h: 0.16 }, { w: 2.3, d: 2.1, h: 0.1 }, { w: 2.2, d: 2.0, h: 0.05 }], y);
  return y;
}

/** Hofburg Hercules group: pedestal, statue plinth, one melted marble piece in 1.8 m figure units, enlarged by `grow` above the plinth. */
function hofGroup(s: Sculpt, big: boolean, fn: () => void, slab: V3 = [1.2, 0.12, 1.05], grow = 1, cell = 0.04) {
  s.nearTris = 76000;
  s.farTris = 14000;
  s.headFocus = 2;
  s.tone = 'marble';
  const top = hofPedestal(s, big ? 'marbleWarm' : 'limestone', big);
  const sc = big ? 2.1 : 1.75;
  s.at({ pos: [0, top, 0], scale: sc }, () =>
    s.piece(() => {
      s.slab([0, slab[1] / 2, 0], slab, 0.02);
      if (big) for (const x of [-1, 1]) s.slab([(x * slab[0]) / 2, slab[1] / 2, slab[2] / 2], [0.17, slab[1] * 2, 0.17], 0.01, { cut: true, ry: 45 });
      s.at({ pos: [0, slab[1] * (1 - grow), 0], scale: grow }, fn);
    }, cell)
  );
}

/** Serpent / hydra neck through pts, tapering from r0 to r1. */
function serpent(s: Sculpt, pts: V3[], r0: number, r1: number, m?: string) {
  s.tube(pts, pts.map((_, i) => r0 + ((r1 - r0) * i) / (pts.length - 1)), { m, k: 0.03 });
}

/** Smooth Catmull-Rom resampling of a control polyline into n+1 points. */
function spline(c: V3[], n: number): V3[] {
  const out: V3[] = [];
  const P = (i: number) => c[Math.max(0, Math.min(c.length - 1, i))];
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * (c.length - 1);
    const i = Math.min(c.length - 2, Math.floor(u));
    const t = u - i;
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    out.push([0, 1, 2].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t * t * t)) as V3);
  }
  return out;
}

/** Scaly serpent body along smoothed control points: tapering tube with belly scutes as raised bands. */
function scaly(s: Sculpt, c: V3[], r0: number, r1: number, m?: string, bands = true) {
  const pts = spline(c, Math.max(6, c.length * 4));
  const r = (i: number) => r0 + ((r1 - r0) * i) / (pts.length - 1);
  s.tube(pts, pts.map((_, i) => r(i)), { m, k: 0.03 });
  if (bands)
    for (let i = 1; i < pts.length - 1; i += 1) {
      const d = norm(sub(pts[i + 1], pts[i - 1]));
      if (i % 2 === 0) s.ring(pts[i], r(i) * 0.95, Math.max(0.011, r(i) * 0.1), d, { m, k: 0.008 });
    }
}

/** Dragon head of the hydra: broad wedge of a skull running out into a blunt snout, leaf-shaped ears, folds down the nape. */
function serpentHead(s: Sculpt, p: V3, f: V3, u: V3, m?: string, open = 0.8, sc = 1) {
  const H0 = frame(p, f, u);
  const H = (x: number, y: number, z: number) => H0(x * sc, y * sc, z * sc);
  const R = (r: number) => r * sc;
  const F = norm(f);
  const X = norm(cross(u, F));
  const U = cross(F, X);
  const basis: [V3, V3, V3] = [X, U, F];
  const lift = (z: number) => open * 0.32 * Math.max(0, z - 0.06);
  s.detail(() => {
    s.tube([H(0, 0, -0.05), H(0, 0.01, 0.04), H(0, 0.02 + lift(0.13), 0.13), H(0, 0.018 + lift(0.21), 0.21), H(0, 0.026 + lift(0.27), 0.27)], [0.078, 0.09, 0.068, 0.05, 0.046].map(R), { m, k: R(0.02), squash: [U, 0.72] });
    s.limb(H(0, -0.03, 0.02), H(0, -0.045 - open * 0.14, 0.225), R(0.06), R(0.038), { m, k: R(0.015), squash: [U, 0.65] });
    s.tube([H(0, -0.02 - open * 0.01, 0.08), H(0, -0.012 - open * 0.03, 0.17), H(0, -0.01 - open * 0.04, 0.3)], [R(0.006), R(0.005 + 0.036 * open), R(0.008 + 0.06 * open)], { m, k: R(0.006), cut: true });
    if (open > 0.6) s.limb(H(0, -0.03, 0.06), H(0, -0.035 - open * 0.05, 0.18), R(0.024), R(0.018), { m, k: R(0.012) });
    for (const x of [-1, 1]) {
      // cheek, brow and deep-set eye, ridge along the snout, nostril
      s.ell(H(x * 0.062, -0.018, 0.02), [R(0.034), R(0.045), R(0.06)], { m, k: R(0.02), basis });
      s.ball(H(x * 0.076, 0.042 + lift(0.1), 0.1), R(0.02), { m, k: R(0.012), cut: true });
      s.ball(H(x * 0.063, 0.036 + lift(0.1), 0.092), R(0.0155), { m, k: R(0.003) });
      s.tube([H(x * 0.082, 0.042, 0.035), H(x * 0.068, 0.066 + lift(0.08), 0.08), H(x * 0.038, 0.062 + lift(0.13), 0.13), H(x * 0.02, 0.052 + lift(0.21), 0.21)], [0.014, 0.019, 0.014, 0.01].map(R), { m, k: R(0.012) });
      s.ball(H(x * 0.024, 0.05 + lift(0.29), 0.292), R(0.0125), { m, k: R(0.008), cut: true });
      // ear, hollowed toward the front
      const e = norm(add(mul(X, x), add(mul(U, 0.5), mul(F, -0.75))));
      const n = norm(cross(cross(e, add(mul(U, 0.8), mul(F, 0.6))), e));
      const c = H(x * 0.1, 0.046, -0.045);
      s.ell(c, [R(0.062), R(0.036), R(0.024)], { m, k: R(0.012), basis: [e, norm(cross(n, e)), n] });
      s.ell(add(c, add(mul(n, R(0.016) ), mul(e, R(0.008)))), [R(0.045), R(0.024), R(0.014)], { m, k: R(0.006), cut: true, basis: [e, norm(cross(n, e)), n] });
      if (open > 0.6)
        for (const z of [0.15, 0.19, 0.23]) {
          s.limb(H(x * 0.03, -0.004 + lift(z), z), H(x * 0.03, -0.036 + lift(z) * 0.9, z), R(0.0105), R(0.004), { m, k: R(0.003) });
          s.limb(H(x * 0.026, -0.022 - open * 0.6 * z, z - 0.03), H(x * 0.026, 0.01 - open * 0.6 * z, z - 0.03), R(0.0105), R(0.004), { m, k: R(0.003) });
        }
    }
    for (let i = 0; i < 4; i++) s.tube([H(-0.062, 0.03, -0.06 - i * 0.042), H(0, 0.07, -0.05 - i * 0.042), H(0.062, 0.03, -0.06 - i * 0.042)], [0.008, 0.015, 0.008].map(R), { m, k: R(0.016) });
  }, 0.022, 0.7);
}

/** Furry tuft strand (lion pelt edges and manes). */
function tuft(s: Sculpt, a: V3, b: V3, r: number, m?: string) {
  const mm = lerp(a, b, 0.55);
  s.tube([a, add(mm, [0, -0.01, 0]), b], [r, r * 0.8, r * 0.25], { m, k: r * 0.6 });
}

/** Theatre mask facing f, sc times 0.2 m high: tragic (gaping mouth, brows drawn up, ringlets) or comic (grin, beard, vine leaves). */
function mask(s: Sculpt, p: V3, f: V3, m: string, tragic: boolean, sc = 1) {
  const F = frame(p, f, [0, 1, 0]);
  const H = (x: number, y: number, z: number) => F(x * sc, y * sc, z * sc);
  const b = (r: V3) => mul(r, sc);
  s.detail(() => {
    s.ell(H(0, 0, 0), b([0.082, 0.108, 0.06]), { m, k: 0.02 });
    for (const x of [-1, 1]) {
      s.ball(H(x * 0.034, 0.03, 0.056), 0.02 * sc, { m, k: 0.008, cut: true });
      s.ball(H(x * 0.034, 0.03, 0.042), 0.013 * sc, { m, k: 0.003 });
      s.tube(tragic ? [H(x * 0.066, 0.04, 0.03), H(x * 0.04, 0.062, 0.052), H(x * 0.012, 0.075, 0.056)] : [H(x * 0.07, 0.055, 0.03), H(x * 0.04, 0.066, 0.054), H(x * 0.012, 0.045, 0.062)], 0.011 * sc, { m, k: 0.006 });
      s.ell(H(x * 0.048, -0.015, 0.042), b([0.022, 0.018, 0.018]), { m, k: 0.012 });
    }
    s.limb(H(0, 0.045, 0.056), H(0, -0.012, 0.078), 0.01 * sc, 0.016 * sc, { m, k: 0.008 });
    s.ell(H(0, -0.058, 0.05), b(tragic ? [0.034, 0.034, 0.02] : [0.046, 0.02, 0.022]), { m, k: 0.008 });
    s.ell(H(0, tragic ? -0.058 : -0.052, 0.064), b(tragic ? [0.022, 0.024, 0.03] : [0.036, 0.011, 0.03]), { m, k: 0.004, cut: true });
    for (let i = 0; i < 13; i++) {
      const a = (-0.08 + (i / 12) * 1.16) * Math.PI;
      s.ball(H(Math.cos(a) * 0.088, Math.sin(a) * 0.105 + 0.012, 0.014 + 0.012 * (i % 2)), 0.024 * sc, { m, k: 0.006 });
    }
    if (tragic) for (const x of [-1, 1]) for (let i = 0; i < 6; i++) for (const q of [0, 1]) s.ball(H(x * (0.088 + q * 0.022 + 0.005 * (i % 2)), 0.05 - i * 0.026, 0.014 - q * 0.02), 0.018 * sc, { m, k: 0.005 });
    else {
      for (let i = 0; i < 9; i++) s.tube([H((i - 4) * 0.018, -0.075 + Math.abs(i - 4) * 0.012, 0.045), H((i - 4) * 0.019, -0.11 + Math.abs(i - 4) * 0.013, 0.045), H((i - 4) * 0.015, -0.14 + Math.abs(i - 4) * 0.015, 0.03)], [0.012 * sc, 0.012 * sc, 0.006 * sc], { m, k: 0.004 });
      for (let i = 0; i < 7; i++) {
        const a = (0.02 + i * 0.16) * Math.PI;
        s.tube([H(Math.cos(a) * 0.08, Math.sin(a) * 0.11, 0.02), H(Math.cos(a) * 0.115, Math.sin(a) * 0.145, 0.03), H(Math.cos(a) * 0.14, Math.sin(a) * 0.175, 0.015)], [0.01 * sc, 0.02 * sc, 0.004 * sc], { m, k: 0.003 });
      }
    }
  }, 0.016, 0.6);
}

/** Opera loggia: stone cap of the pier, bronze base, figure in 1.8 m units. */
function loggiaMuse(s: Sculpt, fn: () => void) {
  s.tone = OPERA_BRONZE;
  const ls = 'limestone';
  const y = s.stack([{ w: 1.2, d: 1.05, h: 0.3, m: ls }, { w: 1.2, d: 1.05, w2: 1.42, d2: 1.27, h: 0.14, m: ls }, { w: 1.48, d: 1.33, h: 0.1, m: ls }, { w: 0.95, d: 0.85, h: 0.12, m: OPERA_BRONZE }], 0);
  for (let i = 0; i < 9; i++) s.block([-0.48 + i * 0.12, 0.37, 0.56], [0.05, 0.08, 0.04], ls);
  s.nearTris = 56000;
  s.at({ pos: [0, y, 0], scale: 1.65 }, () => s.piece(fn, 0.028));
}

/** Bronze drapery laid over the figure in a finer piece. */
const mantle = (s: Sculpt, rails: V3[][], o: DrapeOpt) => s.detail(() => drape(s, rails, { m: OPERA_BRONZE, thick: 0.03, top: 0.4, hem: 0.02, ...o }), 0.021, 0.75);

/** Wreath of pointed leaves round the crown of the head, lying along it and standing off alternately. */
function leafWreath(s: Sculpt, j: Joints, m: string, l = 0.06, n = 22) {
  const H = frame(j.head, j.look, j.headUp);
  s.detail(() => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const back = a > Math.PI ? 1 : -1;
      const q = (i % 3) - 1;
      const at = (b: number, r: number, y: number) => H(Math.sin(b) * (0.088 + r), 0.07 + y - Math.cos(b) * 0.012, Math.cos(b) * (0.105 + r) - 0.015);
      s.tube([at(a, 0, 0), at(a + back * l * 3, l * 0.3, l * (0.35 + 0.35 * q)), at(a + back * l * 5, l * 0.7, l * (0.75 + 0.6 * q))], [0.01, 0.017, 0.003], { m, k: 0.003, squash: [H(0, 1, 0).map((v, k) => v - j.head[k]) as V3, 0.75] });
    }
  }, 0.016, 0.7);
}

/** Pegasus wing: a thick arched arm and one broad blade behind it, coverts in low relief, the long feathers free at the rear edge and the tip. */
function pwing(s: Sculpt, root: V3, dir: V3, back: V3, span: number, m: string) {
  const d = norm(dir);
  const b = norm(back);
  const up = norm(cross(b, d)).map((v, _, a) => (a[1] < 0 ? -v : v)) as V3;
  const arm = (t: number) => add(add(root, mul(d, span * t)), add(mul(up, span * (0.17 * Math.sin(Math.min(1, t * 1.1) * Math.PI) - 0.02 * t)), mul(b, span * 0.12 * t * t)));
  const chord = (t: number) => span * (0.36 * Math.sqrt(Math.max(0, 1 - t ** 2.2)) + 0.05);
  const on = (t: number, u: number, lift = 0) => add(add(arm(t), mul(b, chord(t) * u)), mul(up, lift - 0.16 * chord(t) * u * u));
  s.detail(() => {
    s.tube([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(arm), [0.14, 0.12, 0.1, 0.085, 0.07, 0.055, 0.04, 0.02], { m, k: 0.03, squash: [up, 0.75] });
    s.sheet([0, 0.35, 0.7, 0.92].map((u) => [0.02, 0.2, 0.4, 0.6, 0.8, 0.96].map((t) => on(t, u))), 0.05, { m, k: 0.02 });
    // [feathers, start and end over the blade, radius, lift]
    for (const [n, u0, u1, r, lift] of [[15, 0.5, 1.12, 0.062, 0.012], [13, 0.2, 0.66, 0.056, 0.03], [12, 0.04, 0.36, 0.05, 0.036]])
      for (let i = 0; i < n; i++) {
        const t = 0.05 + (0.93 * i) / (n - 1);
        const fan = 0.16 * t * t;
        const p = (u: number) => on(Math.min(1, t + fan * (u - u0)), u, lift * (1 - (u - u0) / (u1 - u0)));
        s.tube([p(u0), p(u0 + (u1 - u0) * 0.4), p(u0 + (u1 - u0) * 0.8), p(u1)], [r * 0.8, r, r * 0.9, r * 0.35], { m, k: 0.01, squash: [up, 0.34] });
      }
    for (const [i, l] of [0.3, 0.36, 0.34, 0.26].entries()) { const a = arm(0.86 + i * 0.045); const e = norm(add(mul(d, 0.5 + i * 0.28), mul(b, 1 - i * 0.26))); s.tube([a, add(a, mul(e, l * 0.5)), add(add(a, mul(e, l)), mul(up, -0.05))], [0.05, 0.05, 0.016], { m, k: 0.01, squash: [up, 0.36] }); }
  }, 0.03, 0.8);
}

/** Long head with eyes, nostrils, cheeks and forelock, arched neck and a mane of waving locks laid over a horse(). */
function horseDetail(s: Sculpt, h: HorseJoints, m: string) {
  const f = norm(sub(h.muzzle, h.poll));
  const x = norm(cross([0, 1, 0], sub(h.muzzle, h.withers)));
  const u = cross(f, x);
  const poll = add(h.poll, add([0, 0.07, 0], mul(u, 0.05)));
  // along the face, sideways, out of the bridge of the nose
  const H = (a: number, b: number, c: number): V3 => add(poll, add(add(mul(f, a * 0.66), mul(x, b * 1.2)), mul(u, c * 1.2)));
  s.tube([add(h.withers, [0, -0.16, 0.12]), add(lerp(h.withers, poll, 0.6), [0, 0.04, 0.02]), H(0.08, 0, -0.04)], [0.22, 0.165, 0.125], { m, k: 0.08, squash: [x, 0.78] });
  s.detail(() => {
    s.limb(H(0.02, 0, -0.01), H(0.5, 0, 0), 0.13, 0.102, { m, k: 0.04, squash: [x, 0.8] });
    s.limb(H(0.45, 0, 0), H(0.95, 0, 0), 0.1, 0.07, { m, k: 0.03, squash: [x, 0.88] });
    for (const sx of [-1, 1]) {
      s.ell(H(0.3, sx * 0.085, 0.045), [0.032, 0.032, 0.032], { m, k: 0.012 });
      s.ball(H(0.32, sx * 0.102, 0.04), 0.026, { m, k: 0.003 });
      s.tube([H(0.24, sx * 0.09, 0.05), H(0.3, sx * 0.108, 0.066), H(0.38, sx * 0.095, 0.05)], 0.015, { m, k: 0.006 });
      s.tube([H(0.45, sx * 0.075, 0.02), H(0.68, sx * 0.066, 0.02), H(0.86, sx * 0.06, 0.03)], 0.014, { m, k: 0.014 });
      s.ell(H(0.95, sx * 0.05, 0.035), [0.04, 0.044, 0.04], { m, k: 0.012 });
      s.ball(H(0.99, sx * 0.068, 0.04), 0.022, { m, k: 0.006, cut: true });
      s.ell(H(0.24, sx * 0.055, -0.07), [0.055, 0.125, 0.105], { m, k: 0.03 });
      s.limb(H(1.08, sx * 0.06, -0.02), H(0.9, sx * 0.074, -0.03), 0.008, 0.006, { m, k: 0.005, cut: true });
      // ears pricked forward
      s.tube([H(-0.08, sx * 0.055, 0.02), H(-0.2, sx * 0.075, 0.035), H(-0.36, sx * 0.06, 0.055)], [0.038, 0.042, 0.007], { m, k: 0.01 });
    }
    s.ell(H(1.0, 0, -0.045), [0.06, 0.045, 0.055], { m, k: 0.015 });
    // forelock
    for (let i = 0; i < 6; i++) {
      const q = (i - 2.5) / 2.5;
      s.tube([H(-0.1, q * 0.025, 0.05), H(0.12, q * 0.055, 0.105), H(0.36, q * 0.07 + 0.012 * (i % 2), 0.1), H(0.6, q * 0.05, 0.085)], [0.022, 0.024, 0.018, 0.005], { m, k: 0.006 });
    }
    // mane falling to both sides of the crest
    const c = add(lerp(h.withers, poll, 0.55), [0, 0.13, -0.05]);
    const crest = spline([h.withers, lerp(h.withers, c, 0.55), c, add(poll, [0, 0.07, -0.03])], 15);
    for (const sx of [-1, 1])
      for (let i = 0; i < 15; i++) {
        const p = add(crest[i], [0, 0.06, -0.03]);
        const l = 0.3 + 0.1 * Math.abs(Math.sin(i * 2.3)) - (i > 11 ? 0.08 : 0);
        const w = 0.03 * Math.sin(i * 1.9 + sx);
        s.tube([p, add(p, [sx * 0.1, -0.03, -0.02]), add(p, [sx * 0.165, -l * 0.5, -0.05 + w]), add(p, [sx * 0.17, -l * 0.85, -0.04 - w]), add(p, [sx * 0.165, -l * 1.15, -0.09 + w])], [0.032, 0.034, 0.031, 0.022, 0.006], { m, k: 0.008 });
      }
  }, 0.022, 0.8);
}

/** Opera roof group: winged horse pawing the air, the muse riding side-saddle on its near flank. */
function pegasus(s: Sculpt, side: 1 | -1) {
  const m = 'bronze';
  s.tone = m;
  s.nearTris = 90000;
  s.stack([{ w: 3.8, d: 2.0, h: 0.14, m }], 0);
  s.at({ pos: [0, 0.14, 0.1], ry: side * 90, scale: 1.53 }, () => {
    const h = s.piece(() => {
      const h = horse(s, {
        pose: 'walk', neck: 1, nose: 88, girth: 1.2, tail: 'down', tone: m, turn: side * -14,
        ...(side < 0 ? { hoofFL: [0.17, 0.72, 0.78] as V3, hoofFR: [-0.17, 0, 0.4] as V3 } : { hoofFR: [-0.17, 0.72, 0.78] as V3, hoofFL: [0.17, 0, 0.4] as V3 }),
      });
      horseDetail(s, h, m);
      // full tail reaching the plinth
      s.detail(() => {
        const dock = add(h.croup, [0, 0.02, -0.3]);
        for (let i = 0; i < 17; i++) {
          const a = i * 2.4, q = 0.02 * Math.sqrt(i), w = 0.035 * Math.sin(i * 1.7);
          const c = Math.cos(a) * q, e = Math.sin(a) * q;
          s.tube([add(dock, [c * 0.3, 0, 0.04]), add(dock, [c, 0.03 + e * 0.4, -0.13]), add(dock, [c * 1.5 + w * 0.5, -0.34, -0.25 + e]), add(dock, [c * 1.7 - w, -0.75, -0.22 + e * 1.4]), [c * 1.1 + w, 0.06 + 0.07 * (i % 5), dock[2] - 0.16 + e * 1.3]], [0.03, 0.038, 0.04, 0.034, 0.006], { m, k: 0.01 });
        }
      }, 0.028, 0.8);
      for (const sx of [-1, 1]) pwing(s, add(h.withers, [sx * 0.24, -0.26, 0.02]), [sx, 0.16, -0.24], [sx * 0.1, -0.12, -1], 1.45, m);
      return h;
    }, 0.04);
    // rider faces the street side of the horse, legs and skirt hanging down its flank
    s.at({ pos: add(h.seat, [0, -0.48, -0.02]), ry: side > 0 ? -90 : 90, scale: 1.02 }, () =>
      s.piece(() => {
        const j = human(s, {
          female: true, dress: 'gown', hem: -0.16, hair: side > 0 ? 'long' : 'curly', tone: m, pelvis: [0, 0.55, -0.02], twist: side * 24, headScale: 1.08, locks: side > 0 ? { ends: -0.26, wave: 0.016 } : { vol: 1.2 },
          head: { yaw: side * 34, pitch: side > 0 ? -8 : 0 },
          footL: [0.1, 0.02, 0.44], footR: [-0.1, 0.0, 0.42], kneeL: [0, 0.3, 1], kneeR: [0, 0.3, 1],
          ...(side > 0
            ? { handR: [-0.24, 1.72, 0.14] as V3, elbowR: [-1, 0, 0] as V3, fistR: true, handL: [0.34, 0.75, 0.08] as V3, elbowL: [1, 0, -0.4] as V3 }
            : { handL: [0.46, 1.5, 0.02] as V3, elbowL: [1, -0.4, 0] as V3, handR: [-0.32, 0.75, 0.06] as V3, elbowR: [-1, 0, -0.4] as V3 }),
        });
        leafWreath(s, j, m, 0.06);
        if (side > 0) s.detail(() => s.tube([add(j.gripR, [0.0, 0.02, 0.0]), add(j.gripR, [0.0, 0.08, 0.01]), add(j.gripR, [0.01, 0.14, 0.0])], [0.014, 0.012, 0.009], { m, k: 0.005 }), 0.014, 0.7);
        const cloth = (rails: V3[][], o: DrapeOpt) => s.detail(() => drape(s, rails, { m, thick: 0.034, top: 0.4, hem: 0.03, ...o }), 0.027, 0.8);
        s.ring(add(j.chest, [0, -0.22, 0.0]), 0.14, 0.022, [0, 1, 0], { m, k: 0.01 });
        // gathered bodice
        const T = (q: V3): V3 => add(j.chest, sub(rotY(q, side * 24), rotY([0, 1.3, 0], side * 24)));
        cloth([
          [[-0.17, 1.47, 0.05], [-0.07, 1.42, 0.13], [0.07, 1.42, 0.13], [0.17, 1.47, 0.05]].map((q) => T(q as V3)),
          [[-0.19, 1.3, 0.08], [-0.08, 1.31, 0.18], [0.08, 1.31, 0.18], [0.19, 1.3, 0.08]].map((q) => T(q as V3)),
          [[-0.15, 1.1, 0.06], [-0.07, 1.1, 0.13], [0.07, 1.1, 0.13], [0.15, 1.1, 0.06]].map((q) => T(q as V3)),
        ], { folds: 8, amp: 0.018, top: 0.6, seed: 4, hem: 0, thick: 0.028 });
        // skirt falling from her lap down the flank, fringed at the hem
        const g = cloth([
          [[-0.2, 0.68, 0.06], [-0.08, 0.7, 0.14], [0.08, 0.7, 0.14], [0.2, 0.68, 0.06]],
          [[-0.26, 0.56, 0.3], [-0.1, 0.58, 0.43], [0.1, 0.58, 0.43], [0.26, 0.56, 0.3]],
          [[-0.32, 0.25, 0.36], [-0.12, 0.25, 0.5], [0.12, 0.25, 0.5], [0.32, 0.25, 0.36]],
          [[-0.38, -0.32, 0.34], [-0.13, -0.34, 0.47], [0.13, -0.34, 0.47], [0.38, -0.32, 0.34]],
        ], { folds: 8, amp: 0.05, seed: 4, hem: 0, fall: 0.5 });
        s.detail(() => {
          const e = g[g.length - 1];
          for (let i = 1; i + 1 < e.length; i += 2) s.limb(e[i], add(e[i], [0, -0.055, 0]), 0.016, 0.008, { m, k: 0.004 });
        }, 0.024, 0.8);
        if (side > 0) {
          // mantle blowing back from the shoulders, its long end hanging over the near flank
          cloth([
            [[-0.02, 1.13, 0.1], [-0.15, 1.13, 0.05], [-0.2, 1.08, -0.05], [0.02, 1.1, -0.12]],
            [[-0.24, 0.98, 0.12], [-0.38, 1.0, 0.04], [-0.38, 0.95, -0.12], [-0.12, 0.88, -0.2]],
            [[-0.38, 0.76, 0.1], [-0.58, 0.8, 0.02], [-0.56, 0.72, -0.16], [-0.24, 0.6, -0.22]],
          ], { folds: 6, amp: 0.045, seed: 6, hem: 0.08 });
          cloth([
            [[-0.22, 0.74, 0.14], [-0.3, 0.74, 0.1], [-0.36, 0.72, 0.02]].reverse() as V3[],
            [[-0.24, 0.4, 0.5], [-0.34, 0.4, 0.48], [-0.42, 0.42, 0.4]].reverse() as V3[],
            [[-0.24, -0.1, 0.54], [-0.33, -0.04, 0.52], [-0.42, 0.04, 0.44]].reverse() as V3[],
          ], { folds: 4, amp: 0.04, seed: 3, hem: 0.06 });
        } else {
          // mantle drawn across the breast and over the raised left arm, its end hanging behind
          cloth([
            [add(j.handL, [-0.02, 0.14, 0.05]), add(j.handL, [0.04, 0.02, 0.09]), add(j.handL, [0.02, -0.12, 0.06])],
            [add(j.elbowL, [0.0, 0.14, 0.03]), add(j.elbowL, [0.0, 0.03, 0.12]), add(j.elbowL, [0.02, -0.14, 0.08])],
            [[0.1, 1.16, 0.1], [0.07, 1.04, 0.2], [0.08, 0.86, 0.17]],
            [[-0.14, 1.12, 0.1], [-0.17, 1.0, 0.15], [-0.17, 0.84, 0.12]],
            [[-0.22, 1.08, -0.02], [-0.24, 0.95, -0.02], [-0.23, 0.8, -0.02]],
          ], { folds: 4, amp: 0.04, seed: 5, hem: 0, top: 0.8 });
          cloth([
            [add(j.handL, [0.04, 0.1, 0.05]), add(j.handL, [0.02, 0.15, -0.02]), add(j.elbowL, [-0.05, 0.12, -0.08]), add(j.shoulderL, [-0.1, 0.1, -0.12])],
            [[0.44, 1.14, 0.06], [0.44, 1.14, -0.08], [0.32, 1.02, -0.2], [0.06, 0.96, -0.2]],
            [[0.42, 0.74, 0.08], [0.42, 0.72, -0.08], [0.3, 0.68, -0.2], [0.06, 0.7, -0.22]],
          ], { folds: 6, amp: 0.045, seed: 2, hem: 0.08 });
        }
      }, 0.032)
    );
  });
}

const HOF = 'Innerer Burghof, Reichskanzleitrakt';
const MICH = 'Michaelerplatz, Michaelertor';
const MATT_FACING = 229;
const DEEDS = 'Deeds of Hercules';
const LOGGIA = 'Loggia of the State Opera';
const OPERA_BRONZE = '#4a5156';

// ------------------------------------------------------------------ works
export default works(
  {
    id: 'herakles-stier',
    name: 'Hercules and the Cretan Bull',
    place: HOF,
    artist: 'Lorenzo Mattielli',
    year: '1728–1729',
    about: 'One of four Hercules groups flanking the Reichskanzleitrakt gates: the hero wrestles the rearing bull down by its horns.',
    x: -374.6,
    z: -217.4,
    facing: MATT_FACING,
    photo: 'herakles-stier',
    series: DEEDS,
    clear: 3,
    build: (s) =>
      hofGroup(s, false, () => {
        const m = 'marble';
        // rock under the bull's hindquarters, vine leaves at its left, a leafy branch at the right
        crag(s, [-0.33, 0.36, -0.12], [0.3, 0.26, 0.24], { m, n: 5, seed: 3, cell: 0.03 });
        s.ell([-0.02, 0.14, 0.04], [0.48, 0.07, 0.34], { m, k: 0.04 });
        s.detail(() => {
          const leaf = (c: V3, r: number, a: number) => {
            for (const q of [-70, -35, 0, 35, 70]) s.ell(add(c, [Math.sin((q + a) * R) * r * 0.6, Math.cos((q + a) * R) * r * 0.6, 0]), [r * 0.3, r * 0.62, 0.017], { m, k: 0.006, rz: -(q + a) });
          };
          for (const [x, y, z, r, a] of [[-0.66, 0.28, 0.1, 0.09, -60], [-0.7, 0.42, 0.06, 0.08, -20], [-0.6, 0.18, 0.16, 0.08, -110], [0.3, 0.86, 0.0, 0.09, 30], [0.38, 0.74, -0.02, 0.09, 90], [0.27, 0.74, 0.04, 0.08, 160]]) leaf([x, y, z], r, a);
          s.tube([[0.12, 0.2, -0.1], [0.2, 0.5, -0.08], [0.3, 0.8, -0.03]], [0.03, 0.022, 0.014], { m, k: 0.01 });
        }, 0.026, 0.7);
        // the bull rears with its back along the wall: croup low at the left, chest and withers filling the upper right
        const trunk = spline([[-0.56, 0.78, -0.18], [-0.26, 1.02, -0.24], [0.06, 1.38, -0.24], [0.26, 1.78, -0.2]], 10);
        s.tube(trunk, trunk.map((_, i) => 0.255 + 0.075 * Math.sin((i / 10) * 2.7)), { m, k: 0.08 });
        s.ell([0.2, 1.62, -0.1], [0.24, 0.3, 0.24], { m, k: 0.08, rz: -20 });
        s.ell([0.24, 1.95, -0.16], [0.24, 0.19, 0.2], { m, k: 0.08, rz: 20 });
        // neck bowed round to the front, skin of the dewlap in folds
        s.tube(spline([[0.24, 1.9, -0.14], [0.1, 2.06, -0.04], [-0.06, 2.14, 0.02]], 6), [0.26, 0.25, 0.235, 0.215, 0.195, 0.175, 0.16], { m, k: 0.07 });
        for (let i = 0; i < 4; i++) s.tube([[-0.04 + i * 0.05, 2.0 - i * 0.05, 0.16 - i * 0.01], [0.04 + i * 0.05, 1.84 - i * 0.06, 0.18 - i * 0.015], [0.1 + i * 0.05, 1.68 - i * 0.05, 0.15]], [0.018, 0.026, 0.016], { m, k: 0.025 });
        const hp: V3 = [-0.1, 2.15, 0.12], hf: V3 = [0.42, -0.45, 0.79], hu: V3 = [-0.69, 0.42, 0.58];
        s.at({ pos: hp, scale: 1.06 }, () => bullHead(s, [0, 0, 0], hf, hu, m, 0.6));
        // forelegs: the near one doubled up in front of the chest, the far one striking out to the right
        const hoof = (p: V3, d: V3) => {
          const D = norm(d);
          s.detail(() => {
            for (const q of [-1, 1]) s.limb(add(p, mul(norm(cross(D, [0, 0, 1])), q * 0.026)), add(add(p, mul(D, 0.085)), mul(norm(cross(D, [0, 0, 1])), q * 0.031)), 0.036, 0.044, { m, k: 0.004 });
            s.ring(p, 0.05, 0.016, D, { m, k: 0.01 });
          }, 0.028, 0.8);
        };
        s.tube([[0.16, 1.46, 0.04], [0.14, 1.6, 0.17], [0.19, 1.71, 0.25], [0.33, 1.6, 0.29], [0.44, 1.5, 0.3]], [0.16, 0.12, 0.086, 0.06, 0.056], { m, k: 0.04 });
        s.ball([0.19, 1.72, 0.27], 0.076, { m, k: 0.03 });
        hoof([0.47, 1.47, 0.31], [0.75, -0.62, 0.15]);
        s.tube([[0.38, 1.6, -0.12], [0.54, 1.78, -0.08], [0.69, 1.97, -0.04], [0.82, 1.92, -0.01], [0.91, 1.86, 0.0]], [0.17, 0.12, 0.084, 0.06, 0.054], { m, k: 0.04 });
        s.ball([0.7, 1.98, -0.03], 0.076, { m, k: 0.03 });
        hoof([0.94, 1.84, 0.01], [0.9, -0.42, 0.12]);
        // hind legs gathered under it on the rock
        s.ell([-0.56, 0.74, -0.04], [0.17, 0.24, 0.17], { m, k: 0.06, rz: -20 });
        s.tube([[-0.52, 0.66, 0.0], [-0.4, 0.5, 0.06], [-0.58, 0.44, -0.02], [-0.5, 0.32, 0.06]], [0.16, 0.1, 0.062, 0.055], { m, k: 0.04 });
        s.tube([[-0.2, 0.86, -0.24], [0.02, 0.62, -0.22], [0.0, 0.36, -0.24], [0.06, 0.18, -0.2]], [0.2, 0.12, 0.075, 0.06], { m, k: 0.05 });
        // tail thrown up in a loop, its tuft falling on the flank
        s.tube(spline([[-0.72, 0.8, -0.2], [-0.9, 0.78, -0.14], [-1.02, 0.92, -0.06], [-0.94, 1.12, 0.0], [-0.84, 1.12, 0.03], [-0.76, 0.98, 0.06], [-0.66, 0.96, 0.08]], 22), 0.036, { m, k: 0.015 });
        shag(s, [[-0.68, 0.99, 0.08], [-0.67, 0.96, 0.1], [-0.68, 0.93, 0.08]], [0.95, -0.15, 0.1], 0.17, 0.03, m, 2);
        // garland down the edge of the belly
        s.detail(() => {
          const c = spline(trunk.slice(4, 9), 26);
          for (let i = 0; i <= 26; i++) s.ball(add(c[i], add(mul(norm([0.75, -0.4, 0.6]), 0.33), [Math.cos(i * 2.4) * 0.026, Math.sin(i * 2.4) * 0.02, Math.sin(i * 1.7) * 0.015])), 0.027, { m, k: 0.004 });
        }, 0.024, 0.7);

        // Hercules braced against it, right leg bent and left thrust out, twisting up to wrench the head round by jaw and horn
        const h = fig(s, [-0.2, 0, 0.14], 8, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: -4, side: -24, twist: 14, head: { yaw: 34, pitch: -18, tilt: 0 }, headScale: 1.1, neck: 0.01, locks: { vol: 1.4 }, level: 0.8,
          pelvis: [-0.22, 1.05, 0.15],
          footR: [-0.45, 0.24, 0.3], kneeR: [-0.4, 0, 1], footL: [0.31, 0.21, 0.24], kneeL: [0.35, 0, 1],
          handR: [-0.24, 1.86, 0.3], elbowR: [1, -0.5, 0.9], palmR: { palm: [0.1, 0.5, -0.8], dir: [-0.35, 1, 0.1], curl: 0.5 },
          handL: [-0.2, 1.95, -0.02], elbowL: [0.6, 0.2, -0.9],
        }, 1.06);
        // loincloth knotted at the hip, its end falling over the left thigh
        const b = spline([add(h.pelvis, [-0.17, 0.1, 0.04]), add(h.pelvis, [-0.08, 0.05, 0.16]), add(h.pelvis, [0.06, 0.02, 0.18]), add(h.pelvis, [0.17, 0.0, 0.08])], 8);
        s.tube(b, 0.036, { m, k: 0.015, folds: { n: 5, amp: 0.009 } });
        s.detail(() => drape(s, [
          [add(b[2], [0, 0.01, 0.01]), add(b[5], [0, 0.02, 0.02]), add(b[8], [0, 0.02, 0.0])],
          [[-0.16, 0.86, 0.3], [-0.02, 0.86, 0.34], [0.12, 0.9, 0.26]],
          [[-0.08, 0.66, 0.31], [0.02, 0.62, 0.35], [0.13, 0.74, 0.29]],
        ], { m, folds: 4, amp: 0.034, top: 0.6, seed: 3, hem: 0.06, drift: 0.5, thick: 0.034 }), 0.026, 0.8);
      }, undefined, 1.14, 0.034),
  },
  {
    id: 'herakles-loewe',
    name: 'Hercules and the Nemean Lion',
    place: HOF,
    artist: 'Lorenzo Mattielli',
    year: '1728–1729',
    about: 'Group at the Reichskanzleitrakt: Hercules kneels on the rock and forces back the jaws of the rearing Nemean lion, his club cast aside.',
    x: -368.0,
    z: -209.6,
    facing: MATT_FACING,
    photo: 'herakles-loewe',
    series: DEEDS,
    clear: 3,
    build: (s) =>
      hofGroup(s, false, () => {
        const m = 'marble';
        // stump-like rock flaring to the plinth, its lip overhanging at the left, a step up behind; oak leaves in the crevices
        const stump = { m, k: 0.07, squash: [[0, 0, 1], 0.72] as [V3, number], bump: { size: 0.2, amp: 0.017, long: 2.6 } };
        s.limb([-0.14, 0.1, -0.08], [-0.22, 0.68, -0.08], 0.38, 0.33, stump);
        s.limb([-0.17, 0.7, -0.14], [-0.13, 1.02, -0.16], 0.24, 0.13, stump);
        s.limb([0.05, 0.4, -0.2], [0.08, 0.9, -0.2], 0.2, 0.12, stump);
        crag(s, [-0.2, 0.66, -0.14], [0.42, 0.24, 0.24], { m, n: 2, seed: 21, cell: 0.03 });
        for (const [x, y, z, a, b, c, q] of [[-0.42, 0.66, 0.05, 0.2, 0.15, 0.17, -28], [-0.2, 0.72, 0.1, 0.2, 0.11, 0.13, 8], [-0.34, 0.42, 0.08, 0.1, 0.22, 0.14, 12], [-0.1, 0.44, 0.13, 0.09, 0.26, 0.11, -8], [0.06, 0.34, 0.06, 0.12, 0.24, 0.14, -14], [-0.24, 0.24, 0.14, 0.12, 0.14, 0.12, 20]]) s.ell([x, y, z], [a, b, c], { m, k: 0.035, rz: q });
        crag(s, [-0.3, 0.32, 0.1], [0.2, 0.2, 0.13], { m, n: 3, seed: 8, cell: 0.03 });
        crag(s, [0.02, 0.3, 0.1], [0.17, 0.18, 0.12], { m, n: 3, seed: 15, cell: 0.03 });
        s.ell([-0.42, 0.83, 0.0], [0.27, 0.075, 0.21], { m, k: 0.05, rz: -12 });
        s.ell([-0.08, 1.06, -0.04], [0.17, 0.055, 0.15], { m, k: 0.05, rz: 8 });
        s.ell([0.2, 0.17, 0.02], [0.24, 0.1, 0.22], { m, k: 0.06 });
        for (let i = 0; i < 9; i++) {
          const c: V3 = i < 6 ? [-0.42 + (i % 3) * 0.09, 0.93 + Math.floor(i / 3) * 0.07 + (i % 2) * 0.03, -0.08] : [0.06 + (i - 6) * 0.05, 0.78 + (i % 2) * 0.06, -0.09];
          for (const q of [-40, 0, 40]) s.ell(add(c, [Math.sin((q + i * 50) * R) * 0.035, Math.cos((q + i * 50) * R) * 0.035, 0.01]), [0.022, 0.045, 0.014], { m, k: 0.006, rz: -(q + i * 50) });
        }
        // the lion rears off the ledge and arches over him
        const paw = (p: V3, a: number) => {
          const d: V3 = [Math.sin(a * R), 0, Math.cos(a * R)];
          const x: V3 = [d[2], 0, -d[0]];
          s.ell(add(p, mul(d, 0.02)), [0.075, 0.05, 0.075], { m, k: 0.03 });
          for (const q of [-1.5, -0.5, 0.5, 1.5]) {
            const e = add(p, add(mul(x, q * 0.038), mul(d, 0.085 - Math.abs(q) * 0.012)));
            s.ell(add(e, [0, -0.008, 0]), [0.024, 0.03, 0.036], { m, k: 0.006, ry: a });
            s.limb(add(e, add(mul(d, 0.025), [0, -0.008, 0])), add(e, add(mul(d, 0.055), [0, -0.036, 0])), 0.01, 0.003, { m, k: 0.004 });
          }
        };
        const spine: V3[] = [[-0.43, 1.5, -0.06], [-0.36, 1.7, -0.07], [-0.22, 1.84, -0.06], [-0.04, 1.88, -0.03]];
        const trunk = (d: number) => Math.sqrt(Math.max(0.0016, 0.03 - d * d));
        s.tube(spline(spine, 9), [0.18, 0.178, 0.172, 0.17, 0.174, 0.182, 0.188, 0.188, 0.18, 0.16], { m, k: 0.08 });
        for (let i = 0; i < 4; i++) s.tube([[-0.37 + i * 0.045, 1.77 + i * 0.03, 0.07], [-0.31 + i * 0.05, 1.69 + i * 0.02, 0.095], [-0.25 + i * 0.05, 1.6 + i * 0.02, 0.06]], 0.013, { m, k: 0.03 });
        // near hind leg straight down to the edge of the rock, far one drawn up under the belly
        s.ell([-0.43, 1.45, 0.02], [0.125, 0.2, 0.11], { m, k: 0.05, rz: -8 });
        s.tube([[-0.42, 1.4, 0.05], [-0.46, 1.25, 0.07], [-0.575, 1.13, 0.05], [-0.59, 1.0, 0.06], [-0.585, 0.94, 0.09]], [0.105, 0.085, 0.062, 0.055, 0.06], { m, k: 0.03 });
        s.ball([-0.605, 1.15, 0.03], 0.05, { m, k: 0.02 });
        paw([-0.585, 0.915, 0.12], -15);
        s.ell([-0.2, 1.4, -0.16], [0.12, 0.13, 0.1], { m, k: 0.05 });
        s.tube([[-0.22, 1.42, -0.16], [-0.13, 1.35, -0.1], [-0.25, 1.24, -0.12], [-0.16, 1.18, -0.04], [-0.1, 1.17, 0.0]], [0.11, 0.085, 0.06, 0.055, 0.055], { m, k: 0.03 });
        paw([-0.06, 1.16, 0.02], 55);
        // forepaws clawing at his ribs and shoulder
        s.ell([-0.02, 1.64, 0.06], [0.1, 0.14, 0.09], { m, k: 0.05 });
        s.tube([[0.0, 1.66, 0.07], [0.04, 1.52, 0.12], [0.13, 1.45, 0.17], [0.19, 1.45, 0.2]], [0.095, 0.07, 0.056, 0.056], { m, k: 0.03 });
        s.at({ pos: [0.2, 1.45, 0.2], rz: 10 }, () => paw([0, 0, 0], 75));
        s.tube([[0.1, 1.72, -0.12], [0.24, 1.7, -0.1], [0.36, 1.68, -0.04]], [0.09, 0.07, 0.055], { m, k: 0.03 });
        s.at({ pos: [0.37, 1.67, -0.02], rz: -15 }, () => paw([0, 0, 0], 75));
        // head wrenched back, seen in profile
        s.at({ pos: [-0.05, 1.95, 0.09], scale: 1.15 }, () => lionHead(s, [0, 0, 0], [0.6, 0.79, 0.12], [-0.79, 0.6, 0.12], m, { open: 0.7, mane: 0 }));
        // mane: a mass over neck and shoulder in clumps of three wavy strands, blown back along the flank, one long lock at the breast
        s.ell([-0.16, 1.87, -0.02], [0.17, 0.17, 0.15], { m, k: 0.05, rz: -35 });
        s.detail(() => {
          for (let L = 0; L < 3; L++)
            for (let i = 0; i < 4 + L * 2; i++) {
              const t = (i + 0.3) / (4 + L * 2);
              const a = (150 + 125 * t) * R;
              const o: V3 = [-0.06 + Math.cos(a) * (0.07 + L * 0.075), 1.92 + Math.sin(a) * (0.1 + L * 0.05), 0];
              const b = (172 + 88 * t) * R;
              const d: V3 = [Math.cos(b), Math.sin(b), 0];
              const n: V3 = [-d[1], d[0], 0];
              const l = 0.15 + 0.05 * ((i * 0.618 + L * 0.3) % 1) + (t > 0.8 ? 0.07 : 0);
              for (const q of [-1, 0, 1]) {
                const c = Array.from({ length: 8 }, (_, k): V3 => {
                  const u = k / 7;
                  const w = q * 0.026 * (1 - 0.7 * u) + 0.02 * Math.sin(u * 5.2 + i * 1.9 + L) * Math.min(1, u * 3);
                  const p = add(o, add(mul(d, l * u), mul(n, w)));
                  let e = 9;
                  for (let j = 0; j < 3; j++) {
                    const A = spine[j], v = sub(spine[j + 1], A), f = Math.max(0, Math.min(1, ((p[0] - A[0]) * v[0] + (p[1] - A[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2)));
                    e = Math.min(e, Math.hypot(p[0] - A[0] - v[0] * f, p[1] - A[1] - v[1] * f));
                  }
                  return [p[0], p[1], -0.018 + trunk(e * 0.8) + 0.024 * Math.sin(u * 2.8) + (2 - L) * 0.016 - 0.008 * Math.abs(q)];
                });
                s.tube(c, c.map((_, k) => (0.0125 + 0.004 * Math.sin((k / 7) * 2.6)) * (k === 7 ? 0.4 : 1)), { m, k: 0.003 });
              }
            }
          // ringlets between ear and brow
          for (const [x, y, z] of [[-0.1, 2.05, 0.2], [-0.135, 1.99, 0.215], [-0.09, 1.96, 0.235], [-0.13, 1.92, 0.21], [-0.075, 1.89, 0.23]]) s.tube(Array.from({ length: 9 }, (_, q): V3 => [x + Math.cos(q * 0.95 + x * 40) * (0.03 - q * 0.0026), y + Math.sin(q * 0.95 + x * 40) * (0.03 - q * 0.0026), z - 0.03 + q * 0.006]), 0.0115, { m, k: 0.003 });
        }, 0.018, 0.6);
        // tail looping out behind, its tuft against the thigh
        s.tube(spline([[-0.45, 1.44, -0.1], [-0.6, 1.33, -0.1], [-0.76, 1.33, -0.02], [-0.85, 1.47, 0.02], [-0.8, 1.63, 0.03], [-0.7, 1.62, 0.04], [-0.67, 1.49, 0.06], [-0.57, 1.47, 0.1], [-0.47, 1.51, 0.13]], 32), 0.0285, { m, k: 0.015 });
        s.detail(() => {
          for (let i = 0; i < 6; i++) s.tube([[-0.52, 1.49, 0.13], [-0.46, 1.52 + (i - 2.5) * 0.02, 0.155], [-0.41, 1.51 + (i - 2.5) * 0.036, 0.16], [-0.36, 1.53 + (i - 2.5) * 0.032, 0.145]], [0.018, 0.017, 0.015, 0.005], { m, k: 0.004 });
        }, 0.02, 0.6);
        // Hercules leans back from it, knee braced on the rock, both hands wrenching the jaws apart
        fig(s, [0.3, 0, 0.18], -88, {
          girth: 1.28, muscle: 2.3, hair: 'curly', beard: 'curly', lean: -31, side: 0, twist: -8, head: { pitch: 14, yaw: 22 }, headScale: 1.08, neck: -0.015, toes: 5,
          pelvis: [0.3, 1.06, 0.18],
          footL: [0.16, 0.6, 0.36], kneeL: [-1, 0.3, 0.25], footR: [0.45, 0.2, 0.14], kneeR: [-0.6, 0, 0.5],
          handR: [0.22, 1.98, -0.02], handL: [0.17, 2.05, 0.2], elbowR: [0.3, -0.8, -0.4], elbowL: [0.4, -0.8, 0.4],
        });
        // his club propped against the plinth behind his right leg
        club(s, [0.62, 1.05, -0.08], [0.32, 0.2, -0.05], m, 1.1);
      }, undefined, 1.2, 0.03),
  },
  {
    id: 'herakles-antaeus',
    name: 'Hercules and Antaeus',
    place: HOF,
    artist: 'Lorenzo Mattielli',
    year: '1728–1729',
    about: 'Group at the Reichskanzleitrakt: Hercules lifts the giant Antaeus off his mother Earth, from whom he drew his strength, and crushes him in the air.',
    x: -319.6,
    z: -154.3,
    facing: MATT_FACING,
    photo: 'herakles-antaeus',
    series: DEEDS,
    clear: 3,
    build: (s) =>
      hofGroup(s, false, () => {
        const m = 'marble';
        // broken rock between his feet, a thistle spreading its leaves over the front
        crag(s, [0.0, 0.36, -0.12], [0.33, 0.4, 0.2], { m, n: 6, seed: 6, cell: 0.03 });
        s.ell([0.0, 0.15, -0.02], [0.44, 0.07, 0.3], { m, k: 0.04 });
        s.detail(() => {
          for (let i = 0; i < 8; i++) {
            const a = (-172 + i * 23.5) * R;
            const d: V3 = [Math.cos(a), Math.sin(a), 0];
            const l = 0.17 + 0.05 * (i % 2);
            s.tube([add([-0.05, 0.4, 0.05], mul(d, 0.02)), add([-0.05, 0.4, 0.11], mul(d, l * 0.5)), add([-0.05, 0.39, 0.11], mul(d, l * 0.8)), add([-0.05, 0.38, 0.09], mul(d, l))], [0.01, 0.024, 0.016, 0.005], { m, k: 0.002, squash: [[0, 0, 1], 0.5] });
          }
          for (let i = 0; i < 12; i++) s.ball([-0.05 + Math.sin(i * 2.4) * 0.011 * Math.sqrt(i), 0.44 + Math.cos(i * 2.4) * 0.011 * Math.sqrt(i), 0.115 - 0.0025 * i], 0.017, { m, k: 0.005 });
        }, 0.024, 0.7);
        // Hercules, legs planted wide, his head against Antaeus' side, arms locked round his thighs
        const h = fig(s, [-0.12, 0, 0.0], 32, {
          girth: 1.3, muscle: 2.3, hair: 'curly', beard: 'curly', lean: 14, side: -20, twist: 8, head: { yaw: -4, pitch: 30, tilt: 2 }, headScale: 1.12, neck: -0.01, toes: 14, level: 0.8, locks: { vol: 1.4 },
          pelvis: [-0.17, 1.05, 0.0],
          footR: [-0.42, 0.2, 0.2], kneeR: [-0.6, 0, 0.8], footL: [0.36, 0.2, 0.04], kneeL: [0.5, 0, 0.8],
          handR: [0.31, 1.55, 0.3], elbowR: [-0.1, -0.8, 1], handL: [0.36, 1.42, 0.0], elbowL: [0.5, -0.4, -0.6],
        });
        // Antaeus lifted off the ground, crying out, pushing down on Hercules' head, his left arm flung out
        const a = fig(s, [0.19, 0.2, 0.12], -8, {
          girth: 1.2, muscle: 2.2, hair: 'curly', beard: 'curly', shout: true, age: 0.5, lean: -4, side: 25, twist: 4, head: { pitch: -22, yaw: 34, tilt: 10 }, neck: 0.01, headScale: 1.12, locks: { vol: 1.7 }, traits: { frown: 1.2 },
          pelvis: [0.1, 1.42, 0.12],
          footR: [0.34, 0.9, 0.42], kneeR: [-1, 0.1, 0.7], footL: [0.4, 0.5, 0.0], kneeL: [0.2, 0, 1],
          handR: add(h.head, [0.07, 0.19, 0.0]), elbowR: [-0.9, 0.7, -0.4], palmR: { palm: [-0.35, -1, 0.0], dir: [-0.9, 0.1, 0.45], curl: 0.55, spread: 0.6 }, handL: [1.0, 2.1, 0.1], elbowL: [0, -1, -0.2],
        });
        // Hercules' cloak streaming out behind him to the left
        s.detail(() => drape(s, [
          [add(h.shoulderR, [-0.02, 0.06, -0.06]), add(h.neck, [0.0, 0.02, -0.12]), add(h.shoulderL, [0.0, 0.04, -0.12])],
          [[-0.45, 1.24, -0.02], [-0.28, 1.2, -0.2], [0.02, 1.2, -0.22]],
          [[-0.56, 0.96, 0.04], [-0.4, 0.88, -0.18], [-0.08, 0.86, -0.24]],
          [[-0.68, 0.68, 0.1], [-0.48, 0.56, -0.08], [-0.2, 0.6, -0.2]],
        ], { m, folds: 5, amp: 0.085, top: 0.5, seed: 4, hem: 0.14, drift: 1, thick: 0.034 }), 0.022, 0.8);
        // drapery slipping off Antaeus' hips, billowing at the right and hanging between them
        s.detail(() => drape(s, [
          [add(a.pelvis, [0.14, 0.14, 0.04]), add(a.pelvis, [0.18, 0.12, -0.04]), add(a.pelvis, [0.08, 0.1, -0.14])],
          [[0.42, 1.36, 0.06], [0.5, 1.32, -0.06], [0.34, 1.3, -0.18]],
          [[0.46, 1.12, 0.04], [0.56, 1.12, -0.08], [0.38, 1.08, -0.2]],
          [[0.34, 0.98, 0.0], [0.42, 0.96, -0.1], [0.3, 0.92, -0.18]],
        ], { m, folds: 5, amp: 0.065, top: 0.7, seed: 2, hem: 0.1, drift: 1, thick: 0.034 }), 0.022, 0.8);
        s.detail(() => drape(s, [
          [[-0.06, 0.98, 0.1], [0.06, 1.02, 0.16], [0.3, 1.06, 0.06]],
          [[-0.05, 0.84, 0.13], [0.06, 0.88, 0.16], [0.26, 0.96, 0.05]],
          [[-0.02, 0.66, 0.14], [0.04, 0.74, 0.14], [0.2, 0.88, 0.04]],
        ], { m, folds: 4, amp: 0.05, top: 0.6, seed: 7, hem: 0.1, drift: 1, thick: 0.03 }), 0.022, 0.8);
      }, undefined, 1.2, 0.03),
  },
  {
    id: 'herakles-busiris',
    name: 'Hercules and Busiris',
    place: HOF,
    artist: 'Lorenzo Mattielli',
    year: '1728–1729',
    about: 'Group at the Reichskanzleitrakt: Hercules, the lion skin over his shoulder, raises his club against the Egyptian king Busiris, who had meant to sacrifice him.',
    x: -312.9,
    z: -146.6,
    facing: MATT_FACING,
    photo: 'herakles-busiris',
    series: DEEDS,
    clear: 3,
    build: (s) =>
      hofGroup(s, false, () => {
        const m = 'marble';
        s.ell([0.04, 0.17, 0.06], [0.5, 0.13, 0.36], { m, k: 0.05 });
        crag(s, [0.22, 0.32, -0.14], [0.3, 0.3, 0.22], { m, n: 5, seed: 11, cell: 0.03 });
        // Busiris thrown down on his side, propped on his right fist, head back, left hand clawing at Hercules' thigh, both legs sliding off the front
        fig(s, [0.0, 0, 0.16], 26, {
          girth: 1.15, muscle: 1.9, hair: 'curly', shout: true, lean: -30, side: -34, twist: 0, head: { pitch: -8, yaw: 30, tilt: -10 }, headScale: 1.08, neck: 0.012, locks: { vol: 1.5 }, traits: { frown: 1.3 }, level: 0,
          pelvis: [0.04, 0.37, 0.18],
          footR: [0.44, 0.09, 0.62], kneeR: [-0.1, 1, 0.5], footL: [0.68, 0.12, 0.42], kneeL: [0.1, 1, 0.3],
          handR: [-0.52, 0.2, 0.28], elbowR: [-0.8, 0.5, 0.2], fistR: true,
          handL: [0.13, 0.95, 0.3], elbowL: [0.5, -0.6, 0.5], palmL: { palm: [0.2, 0, -1], dir: [0.35, 0.9, 0.1], curl: 0.35, spread: 0.7 },
        }, 1.02);
        // Hercules, right foot planted against his side, bent over him, both fists on the club
        const ca: V3 = [0.42, 1.5, 0.16], cb: V3 = [-0.17, 2.4, 0.1];
        const ax = norm(sub(cb, ca));
        const h = fig(s, [0.06, 0, 0.0], -10, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: 6, side: -20, twist: 14, head: { yaw: -44, pitch: 24, tilt: -4 }, headScale: 1.1, locks: { vol: 1.4 }, traits: { frown: 1.3 }, level: 0.8,
          pelvis: [0.13, 1.06, -0.02],
          footR: [-0.12, 0.27, 0.3], kneeR: [-0.2, 0, 1], footL: [0.3, 0.46, -0.06], kneeL: [0.3, 0, 1],
          handR: lerp(ca, cb, 0.29), holdR: ax, elbowR: [0.1, -0.25, 1], handL: lerp(ca, cb, 0.5), holdL: ax, elbowL: [1, 0.2, -0.3], gripRadius: 0.042,
        });
        // club: a lopped bough, thick and knotted, sawn flat at the end
        s.tube([ca, lerp(ca, cb, 0.1), lerp(ca, cb, 0.5), lerp(ca, cb, 0.8), cb], [0.042, 0.038, 0.052, 0.076, 0.088], { m, k: 0.008 });
        s.detail(() => {
          s.ring(cb, 0.05, 0.012, ax, { m, k: 0.004 });
          for (const [t, x, z] of [[0.04, 0.6, 0.6], [0.66, 0.1, 1], [0.84, 0.9, 0.5]]) {
            const o = norm(sub([x, 0, z], mul(ax, x * ax[0] + z * ax[2])));
            const c = add(lerp(ca, cb, t), mul(o, 0.04 + 0.042 * t));
            s.ring(c, 0.026, 0.012, o, { m, k: 0.01 });
            s.ball(add(c, mul(o, 0.002)), 0.014, { m, k: 0.006 });
          }
        }, 0.024, 0.7);
        // scrap of hide over the groin
        const belt = spline([add(h.pelvis, [-0.18, 0.06, 0.05]), add(h.pelvis, [-0.09, 0.0, 0.16]), add(h.pelvis, [0.03, -0.01, 0.19]), add(h.pelvis, [0.14, 0.05, 0.14])], 8);
        s.tube(belt, 0.03, { m, k: 0.016, folds: { n: 4, amp: 0.008 } });
        shag(s, [...belt.slice(1, 8).map((p): V3 => add(p, [0, 0, 0.012])), ...belt.slice(2, 7).map((p): V3 => add(p, [0.01, -0.06, 0.022]))], [0.12, -0.98, 0.1], 0.12, 0.024, m, 3);
        // lion skin over his shoulders and left arm, streaming out behind to the right with ragged edges
        s.detail(() => drape(s, [
          [add(h.neck, [-0.12, 0.05, -0.06]), add(h.neck, [0.06, 0.1, -0.1]), add(h.shoulderL, [0.1, 0.12, -0.08])],
          [[-0.16, 1.4, -0.2], [0.12, 1.42, -0.24], [0.5, 1.46, -0.12]],
          [[-0.12, 1.08, -0.2], [0.2, 1.08, -0.26], [0.56, 1.14, -0.08]],
          [[-0.06, 0.74, -0.18], [0.24, 0.72, -0.24], [0.6, 0.76, -0.02]],
        ], { m, folds: 6, amp: 0.06, top: 0.45, seed: 6, hem: 0.1, drift: 1, thick: 0.036 }), 0.026, 0.8);
        for (const r of [0, 1]) shag(s, Array.from({ length: 9 }, (_, i): V3 => [0.44 + 0.012 * i - r * 0.07 + 0.03 * Math.sin(i * 2.3), 1.44 - i * 0.075 - r * 0.03, -0.09 + i * 0.008 + r * 0.03]), [0.42, -0.9, 0.12], 0.25, 0.03, m, 6 + r);
        shag(s, Array.from({ length: 6 }, (_, i): V3 => [0.32 + 0.05 * i, 0.78 - (i % 2) * 0.05, -0.12 + i * 0.02]), [0.35, -0.92, 0.1], 0.17, 0.034, m, 2);
        // mane and forepaws hanging down behind his right flank
        for (const [x, z, l] of [[-0.26, -0.02, 0.0], [-0.21, -0.1, 0.1]]) {
          s.tube([[x + 0.03, 1.52, z - 0.04], [x, 1.34, z], [x - 0.01, 1.14 - l, z + 0.01]], [0.05, 0.045, 0.036], { m, k: 0.02 });
          beastPaw(s, [x - 0.01, 1.1 - l, z + 0.01], [-0.05, -1, 0.1], [-0.4, 0, 1], m, 0.8);
        }
        shag(s, [[-0.3, 1.56, 0.0], [-0.27, 1.5, 0.03], [-0.31, 1.46, -0.02], [-0.25, 1.42, 0.02]], [-0.12, -1, 0], 0.14, 0.026, m, 4);
        // the lion's face hanging on his chest below the left shoulder
        s.at({ pos: add(h.chest, [0.17, 0.05, 0.1]), scale: 0.72 }, () => lionHead(s, [0, 0, 0], [0.25, -0.62, 0.74], [0.3, 0.75, 0.55], m, { open: 0.25, mane: 0.55 }));
      }, undefined, 1.12, 0.034),
  },
  {
    id: 'herakles-cerberus',
    name: 'Hercules and Cerberus',
    place: MICH,
    artist: 'Anton Paul Wagner',
    year: '1893',
    about: 'Colossal group in Zogelsdorf stone on the Michaelertrakt facade: Hercules drags the three-headed hound of the underworld up on a chain, the twelfth and last of his labours.',
    x: -287.0,
    z: -195.1,
    facing: 46,
    photo: 'herakles-cerberus',
    series: DEEDS,
    clear: 3.5,
    build: (s) =>
      hofGroup(s, true, () => {
        const m = 'marble';
        // rocky mound rising behind his feet
        s.ell([-0.02, 0.16, -0.1], [0.5, 0.14, 0.34], { m, k: 0.05 });
        crag(s, [-0.02, 0.34, -0.2], [0.34, 0.34, 0.22], { m, n: 5, seed: 4, cell: 0.032 });
        // Cerberus dragged along behind Hercules: chest at the left, back and rump at the right
        s.tube(spline([[-0.37, 1.0, -0.12], [-0.12, 0.98, -0.26], [0.16, 0.9, -0.29], [0.4, 0.85, -0.2]], 9), [0.2, 0.2, 0.195, 0.185, 0.175, 0.165, 0.16, 0.165, 0.17, 0.17], { m, k: 0.08 });
        s.ell([-0.36, 0.95, -0.02], [0.16, 0.2, 0.17], { m, k: 0.07 });
        s.ell([0.42, 0.83, -0.16], [0.16, 0.17, 0.17], { m, k: 0.06 });
        for (let i = 0; i < 4; i++) s.tube([[0.2 + i * 0.03, 1.04 - i * 0.05, -0.18], [0.26 + i * 0.025, 0.95 - i * 0.04, -0.1], [0.27 + i * 0.02, 0.84 - i * 0.02, -0.08]], 0.014, { m, k: 0.025 });
        // near hind leg stretched out past the edge of the plinth, its paw hanging in the air
        s.ell([0.45, 0.77, 0.0], [0.115, 0.15, 0.13], { m, k: 0.05, rz: 40 });
        s.tube([[0.45, 0.78, -0.02], [0.53, 0.68, 0.14], [0.63, 0.6, 0.2], [0.67, 0.5, 0.28], [0.7, 0.41, 0.35]], [0.125, 0.09, 0.055, 0.046, 0.048], { m, k: 0.03 });
        s.tube([[0.5, 0.76, 0.15], [0.57, 0.67, 0.21], [0.65, 0.61, 0.17]], [0.026, 0.024, 0.03], { m, k: 0.02 });
        beastPaw(s, [0.715, 0.375, 0.375], [0.25, -0.8, 0.55], [0.5, 0.5, 0.7], m, 1.1);
        // the far one tucked up behind his calf
        s.tube([[0.38, 0.72, -0.24], [0.44, 0.58, -0.2], [0.5, 0.52, -0.2], [0.42, 0.46, -0.13]], [0.12, 0.075, 0.05, 0.045], { m, k: 0.03 });
        beastPaw(s, [0.39, 0.44, -0.11], [-0.5, -0.5, 0.7], [-0.2, 0.8, 0.5], m, 0.9);
        // tail gripped in his left fist
        s.tube(spline([[0.52, 0.92, -0.26], [0.66, 0.98, -0.24], [0.72, 1.1, -0.16], [0.63, 1.12, -0.09], [0.52, 0.98, -0.03], [0.46, 0.87, 0.0], [0.44, 0.76, 0.02]], 12), Array.from({ length: 13 }, (_, i) => 0.048 - 0.0019 * i), { m, k: 0.02 });
        // near foreleg hanging over his thigh, the other below the necks
        s.tube([[-0.34, 1.02, 0.02], [-0.33, 0.9, 0.17], [-0.39, 0.82, 0.27], [-0.48, 0.7, 0.33]], [0.13, 0.092, 0.068, 0.058], { m, k: 0.04 });
        beastPaw(s, [-0.5, 0.66, 0.34], [-0.3, -0.9, 0.3], [-0.45, 0.3, 0.84], m, 1.1);
        s.tube([[-0.38, 0.88, -0.04], [-0.42, 0.68, -0.02], [-0.4, 0.54, 0.05]], [0.11, 0.07, 0.055], { m, k: 0.04 });
        beastPaw(s, [-0.4, 0.5, 0.08], [-0.15, -0.8, 0.55], [-0.2, 0.5, 0.8], m, 1.05);
        // three necks fanning out of the chest; loose skin gathers in rolls behind each jaw
        const dogs: Array<[V3[], V3, V3, V3, number]> = [
          [[[-0.32, 1.02, -0.06], [-0.27, 1.2, 0.02], [-0.3, 1.33, 0.1]], [-0.36, 1.42, 0.14], [-0.8, 0.58, 0.16], [0.6, 0.78, 0.25], 0.95],
          [[[-0.4, 1.0, -0.06], [-0.52, 1.07, -0.02], [-0.57, 1.09, 0.06]], [-0.58, 1.11, 0.14], [-0.12, -0.12, 1], [-0.05, 1, 0.1], 1],
          [[[-0.42, 0.92, -0.08], [-0.52, 0.86, -0.06], [-0.57, 0.83, 0.0]], [-0.62, 0.81, 0.06], [-0.86, -0.16, 0.46], [-0.1, 1, 0.12], 0.9],
        ];
        for (const [neck, p, f, u, o] of dogs) {
          const c = spline([...neck, sub(p, mul(norm(f), 0.05))], 9);
          s.tube(c, c.map((_, i) => 0.175 - 0.006 * i), { m, k: 0.05 });
          for (const i of [5, 6, 7, 8]) s.ring(c[i], 0.168 - 0.006 * i, 0.014, sub(c[Math.min(9, i + 1)], c[i - 1]), { m, k: 0.016 });
          houndHead(s, p, f, u, m, o, 1.02);
        }
        for (const i of [0, 1, 2, 3, 4]) s.ball([-0.47 + i * 0.028, 0.98 + Math.sin(i * 0.8) * 0.02, 0.115 + i * 0.008], 0.014, { m, k: 0.004 });

        // Hercules, frontal, legs planted wide, glaring down at the heads, the chain in his right fist, the tail in his left
        const h = fig(s, [0, 0, 0.12], -4, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: 2, side: 3, twist: -4, head: { yaw: -26, pitch: 17, tilt: 2 }, headScale: 1.1, neck: 0.012, level: 0.8, locks: { vol: 1.3 }, traits: { frown: 1.2 },
          pelvis: [0.02, 1.02, 0.12],
          footR: [-0.33, 0.24, 0.26], footL: [0.35, 0.21, 0.16], kneeR: [-0.45, 0, 1], kneeL: [0.25, 0, 1],
          handR: [-0.43, 1.31, 0.34], holdR: [0.25, 0.95, 0.1], elbowR: [-0.5, -0.7, -0.3], handL: [0.46, 0.89, 0.0], holdL: [0.35, 0.8, -0.3], elbowL: [0.8, 0, -0.4], gripRadius: 0.03,
        });
        chain(s, [[-0.33, 1.44, 0.3], [-0.42, 1.38, 0.35], [-0.43, 1.28, 0.36], [-0.42, 1.15, 0.33], [-0.38, 1.05, 0.24]], m, 0.036);
        // baldric over the left shoulder, the lion pelt slung low round the hips
        s.tube(spline([add(h.chest, [-0.08, 0.17, 0.12]), add(h.chest, [0.0, 0.06, 0.185]), add(h.chest, [0.09, -0.06, 0.185]), add(h.chest, [0.17, -0.16, 0.13])], 8), 0.021, { m, k: 0.005 });
        const belt = spline([[-0.2, 1.17, 0.14], [-0.17, 1.1, 0.26], [-0.04, 1.02, 0.3], [0.05, 0.96, 0.29], [0.07, 0.9, 0.29]], 10);
        s.tube(belt, belt.map((_, i) => 0.03 + 0.012 * Math.sin((i / 10) * 3)), { m, k: 0.02, folds: { n: 4, amp: 0.008 } });
        s.detail(() => drape(s, [
          [[-0.23, 1.14, 0.1], [-0.17, 1.09, 0.25], [-0.03, 1.01, 0.29], [0.05, 0.95, 0.27]],
          [[-0.33, 1.0, 0.16], [-0.26, 0.93, 0.29], [-0.1, 0.87, 0.31], [0.03, 0.84, 0.26]],
          [[-0.38, 0.88, 0.2], [-0.29, 0.79, 0.3], [-0.12, 0.72, 0.3], [0.02, 0.68, 0.25]],
        ], { m, folds: 4, amp: 0.022, top: 0.5, seed: 6, hem: 0.05, drift: 0.5, thick: 0.034 }), 0.026, 0.8);
        shag(s, [[-0.3, 0.92, 0.28], [-0.24, 0.98, 0.3], [-0.18, 0.92, 0.32], [-0.12, 0.98, 0.33], [-0.08, 0.86, 0.32], [-0.02, 0.92, 0.32], [-0.22, 0.84, 0.32], [-0.14, 0.8, 0.32], [-0.05, 0.78, 0.31], [-0.3, 0.82, 0.29], [0.0, 0.76, 0.28]], [0.12, -1, 0.05], 0.13, 0.021, m, 2);
        shag(s, Array.from({ length: 7 }, (_, i): V3 => add(belt[1 + i], [0.02, 0.02, 0.03])), [0.75, -0.6, 0.1], 0.1, 0.018, m, 5);
        // hanging hind paw of the hide at the groin
        beastPaw(s, [0.08, 0.89, 0.3], [0.3, -0.95, 0.1], [0.1, 0.1, 1], m, 0.62);
        // cloth falling behind the thighs to the rock
        s.detail(() => drape(s, [
          [[-0.18, 0.78, 0.12], [-0.06, 0.8, 0.16], [0.1, 0.8, 0.1]],
          [[-0.16, 0.6, 0.14], [-0.04, 0.6, 0.2], [0.12, 0.62, 0.12]],
          [[-0.14, 0.38, 0.17], [0.02, 0.36, 0.23], [0.18, 0.44, 0.17]],
          [[-0.13, 0.22, 0.22], [0.04, 0.24, 0.26], [0.22, 0.38, 0.22]],
        ], { m, folds: 4, amp: 0.026, top: 0.7, seed: 3, hem: 0.06, drift: 0.9, thick: 0.034 }), 0.026, 0.8);
        s.detail(() => drape(s, [
          [[-0.34, 0.66, -0.02], [-0.28, 0.66, 0.06], [-0.2, 0.68, 0.06]],
          [[-0.38, 0.5, 0.0], [-0.3, 0.48, 0.09], [-0.2, 0.52, 0.08]],
          [[-0.42, 0.34, 0.03], [-0.32, 0.3, 0.1], [-0.22, 0.38, 0.08]],
        ], { m, folds: 3, amp: 0.04, top: 0.5, seed: 8, hem: 0.05, thick: 0.034 }), 0.026, 0.8);
        // the hide's mane and a loop of cloth at his left hip
        shag(s, [[0.2, 1.2, 0.12], [0.23, 1.17, 0.07], [0.25, 1.12, 0.1], [0.22, 1.08, 0.15], [0.26, 1.03, 0.08], [0.25, 0.98, 0.12], [0.28, 1.1, 0.02]], [0.25, -0.95, 0.05], 0.16, 0.027, m, 9);
        s.tube(spline([[0.22, 1.24, -0.04], [0.33, 1.13, -0.04], [0.37, 1.0, 0.0], [0.32, 0.94, 0.03], [0.26, 0.99, 0.0]], 10), 0.04, { m, k: 0.02, folds: { n: 5, amp: 0.01 } });
      }, undefined, 1.25, 0.036),
  },
  {
    id: 'herakles-prometheus',
    name: 'Hercules frees Prometheus',
    place: MICH,
    artist: 'Josef Lax',
    year: '1893',
    about: 'Colossal group in Zogelsdorf stone on the Michaelertrakt facade: Hercules holds up the broken chain over the slain eagle, while the freed Prometheus looks up from his rock.',
    x: -282.2,
    z: -190.1,
    facing: 46,
    photo: 'herakles-prometheus',
    series: DEEDS,
    clear: 3.5,
    build: (s) =>
      hofGroup(s, true, () => {
        const m = 'marble';
        // broken rock: the seat behind, a block at the left for the chained hand, slabs under the feet
        crag(s, [-0.3, 0.36, -0.14], [0.36, 0.36, 0.26], { m, n: 5, seed: 9, cell: 0.032 });
        crag(s, [-0.56, 0.52, 0.0], [0.15, 0.3, 0.17], { m, n: 3, seed: 3, cell: 0.03, rz: 14 });
        s.ell([0.02, 0.15, 0.08], [0.5, 0.09, 0.4], { m, k: 0.04 });
        s.ell([-0.24, 0.19, 0.3], [0.2, 0.06, 0.14], { m, k: 0.03 });
        s.ell([0.26, 0.18, -0.1], [0.22, 0.1, 0.2], { m, k: 0.03 });
        // Prometheus seated, twisting back to look up at his rescuer, one hand slack on the rock, left leg stretched out past the plinth
        const p = fig(s, [-0.3, 0, 0.0], 8, {
          girth: 1.2, muscle: 2, hair: 'curly', beard: 'curly', age: 0.4, lean: -3, side: -13, twist: -4, head: { pitch: -30, yaw: 48, tilt: 4 }, headScale: 1.1, neck: 0.012, locks: { vol: 1.7 }, level: 0,
          pelvis: [-0.22, 0.66, 0.02],
          footL: [0.56, 0.25, 0.42], kneeL: [0.1, 1, 0.5], footR: [0.16, 0.26, -0.1], kneeR: [0.3, 1, -0.2],
          handR: [-0.47, 0.8, 0.26], elbowR: [-0.7, -0.3, -0.8], palmR: { palm: [0.1, -1, -0.1], dir: [0.45, -0.35, 0.6], curl: 0.45 }, handL: [0.1, 0.95, -0.12], elbowL: [0.6, -0.5, -0.6],
        });
        // shackle on his wrist and the chain falling over the block
        s.ring(lerp(p.elbowR, p.handR, 0.93), 0.044, 0.014, norm(sub(p.handR, p.elbowR)), { m, k: 0.004 });
        chain(s, [[-0.52, 0.8, 0.22], [-0.61, 0.77, 0.22], [-0.65, 0.66, 0.2], [-0.64, 0.54, 0.17]], m, 0.036);
        // a roll of cloth over his left thigh
        s.tube(spline([[-0.08, 0.78, 0.14], [0.02, 0.8, 0.2], [0.06, 0.74, 0.27], [0.03, 0.66, 0.28], [-0.02, 0.68, 0.26]], 10), 0.038, { m, k: 0.012, folds: { n: 5, amp: 0.008 } });
        s.detail(() => drape(s, [
          [[-0.02, 0.76, 0.06], [0.08, 0.78, 0.0], [0.18, 0.76, -0.1]],
          [[0.06, 0.6, 0.08], [0.16, 0.6, 0.0], [0.26, 0.6, -0.1]],
          [[0.06, 0.44, 0.08], [0.18, 0.42, 0.0], [0.28, 0.44, -0.1]],
        ], { m, folds: 4, amp: 0.04, top: 0.5, seed: 5, thick: 0.034 }), 0.028, 0.8);

        // the slain eagle: hunched back, one shoulder curled over at the right, head hanging down the face of the plinth
        const back = spline([[0.08, 0.36, 0.08], [0.06, 0.4, 0.24], [0.04, 0.36, 0.38], [0.02, 0.26, 0.47]], 9);
        const br = back.map((_, i) => 0.115 + 0.035 * Math.sin((i / 9) * 2.6));
        s.tube(back, br, { m, k: 0.03 });
        const curl = spline([[0.1, 0.35, 0.28], [0.22, 0.3, 0.34], [0.32, 0.22, 0.36], [0.33, 0.14, 0.38], [0.24, 0.13, 0.4]], 10);
        const cr = curl.map((_, i) => 0.11 - 0.005 * i);
        s.tube(curl, cr, { m, k: 0.02 });
        const neck = spline([[0.03, 0.32, 0.42], [0.0, 0.22, 0.52], [-0.02, 0.1, 0.56], [-0.02, 0.02, 0.56]], 7);
        const nr = neck.map((_, i) => 0.1 - 0.0045 * i);
        s.tube(neck, nr, { m, k: 0.03 });
        // overlapping feathers along back, shoulder and neck
        s.detail(() => {
          const plume = (c: V3[], r: number[], w: number, up: V3, n: number) => {
            for (let i = 0; i < c.length; i++) {
              const d = norm(sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)]));
              const x = norm(cross(up, d)), y = cross(d, x);
              for (let j = 0; j < n; j++) {
                const a = ((j + (i % 2) * 0.5) / (n - 1) - 0.5) * 3.1;
                const o = add(mul(y, Math.cos(a)), mul(x, Math.sin(a)));
                const t = norm(add(d, mul(o, -0.12)));
                s.ell(add(c[i], mul(o, r[i] * 1.0)), [w, 0.014, w * 1.35], { m, k: 0.004, basis: [norm(cross(o, t)), cross(t, norm(cross(o, t))), t] });
              }
            }
          };
          plume(back, br, 0.034, [0, 0.8, 0.6], 8);
          plume(curl, cr, 0.026, [0, 0.8, 0.6], 7);
          plume(neck.slice(0, 5), nr, 0.026, [0, 0.3, 1], 7);
          // head: flat crown, brow ridge, hooked beak
          s.ell([-0.02, 0.0, 0.575], [0.068, 0.075, 0.066], { m, k: 0.015 });
          for (const x of [-1, 1]) {
            s.tube([[-0.02 + x * 0.06, 0.03, 0.6], [-0.02 + x * 0.052, -0.01, 0.625], [-0.02 + x * 0.03, -0.035, 0.635]], [0.012, 0.016, 0.01], { m, k: 0.006 });
            s.ball([-0.02 + x * 0.058, -0.015, 0.6], 0.015, { m, k: 0.004, cut: true });
          }
          s.tube([[-0.02, -0.03, 0.6], [-0.02, -0.085, 0.635], [-0.02, -0.135, 0.63], [-0.02, -0.17, 0.6]], [0.046, 0.036, 0.024, 0.009], { m, k: 0.008 });
        }, 0.022, 0.7);
        // the wing trodden under Hercules' right foot, long quills raking down to the left; the other wing's tips behind the leg
        s.detail(() => {
          for (let r = 0; r < 2; r++)
            for (let i = 0; i < 7; i++) {
              const a: V3 = [-0.1 - i * 0.01, 0.5 - i * 0.035, 0.12 + i * 0.024 + r * 0.03];
              const b: V3 = [-0.58 + i * 0.022 + r * 0.15, 0.24 - i * 0.012 + r * 0.07, 0.12 + i * 0.034 + r * 0.03];
              s.tube([a, add(lerp(a, b, 0.55), [0, 0.03, 0.01]), b], [0.032, 0.036, 0.024], { m, k: 0.004, squash: [[0.35, 0.5, 0.8], 0.55] });
            }
          for (let i = 0; i < 4; i++) s.tube([[0.16 + i * 0.02, 0.26, 0.02], [0.22 + i * 0.035, 0.4, 0.0], [0.25 + i * 0.05, 0.5 - i * 0.025, 0.0]], [0.034, 0.034, 0.012], { m, k: 0.004, squash: [[0, 0, 1], 0.5] });
        }, 0.024, 0.7);

        // Hercules striding over them, right foot on the rock by the eagle, the broken shackle held high in his left fist
        const h = fig(s, [0.06, 0, 0.08], -6, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: -3, side: -10, twist: -10, head: { yaw: -14, pitch: -6 }, headScale: 1.08, neck: 0.012, locks: { vol: 1.2 }, level: 0.7,
          pelvis: [0.13, 1.1, 0.02],
          footR: [-0.25, 0.32, 0.32], kneeR: [-0.3, 0.2, 1], footL: [0.27, 0.27, -0.06], kneeL: [0.35, 0, 1],
          handL: [0.38, 2.1, 0.12], holdL: [-0.85, -0.25, 0.4], elbowL: [1, 0.1, 0.1], gripRadius: 0.028,
          handR: [-0.02, 1.0, 0.13], elbowR: [-0.7, -0.2, -0.7], palmR: { palm: [0, 0.1, 1], dir: [-0.95, 0.1, 0.3], curl: 0.35 },
        });
        // jagged spike of the shackle through the fist, two links hanging down the forearm
        const g = h.gripL;
        s.limb(add(g, [0.1, 0.03, -0.05]), add(g, [-0.17, -0.05, 0.08]), 0.03, 0.022, { m, k: 0.004, squash: [[0, 1, 0], 0.65] });
        chain(s, [add(g, [0.09, 0.03, -0.03]), add(g, [0.13, -0.05, 0.0]), add(g, [0.1, -0.17, 0.05]), add(g, [0.06, -0.26, 0.05])], m, 0.034);
        // lion skin: a hood of hide round the right shoulder, sweeping under the ribs to the paw spread over his groin
        s.detail(() => drape(s, [
          [add(h.neck, [0.02, 0.02, -0.1]), add(h.shoulderR, [0.06, 0.07, -0.02]), add(h.shoulderR, [0.1, 0.0, 0.1])],
          [add(h.neck, [-0.14, -0.08, -0.16]), add(h.shoulderR, [-0.09, -0.06, -0.04]), add(h.shoulderR, [-0.02, -0.1, 0.12])],
          [[-0.24, 1.36, -0.16], [-0.3, 1.32, 0.0], [-0.17, 1.33, 0.14]],
          [[-0.18, 1.12, -0.14], [-0.21, 1.12, 0.06], [-0.05, 1.15, 0.19]],
        ], { m, folds: 4, amp: 0.045, top: 0.4, seed: 4, drift: 0.6, thick: 0.036 }), 0.026, 0.8);
        const sling = spline([[-0.2, 1.24, 0.08], [-0.1, 1.16, 0.18], [0.02, 1.13, 0.2], [0.14, 1.12, 0.2]], 9);
        s.tube(sling, sling.map((_, i) => 0.06 - 0.002 * i), { m, k: 0.02, folds: { n: 5, amp: 0.013 } });
        shag(s, [[-0.04, 1.13, 0.23], [0.0, 1.16, 0.24], [0.04, 1.1, 0.25], [0.08, 1.1, 0.25]], [0.35, -0.93, 0.1], 0.085, 0.02, m, 3);
        shag(s, [[0.08, 1.16, 0.23]], [0.8, 0.35, 0.1], 0.07, 0.018, m, 4);
        beastPaw(s, [0.18, 1.1, 0.2], [0.85, -0.45, 0.15], [0.1, 0.5, 0.9], m, 0.85);
        // the rest of it blown out behind his left arm: mane in long locks, hind paw dangling at the knee
        s.detail(() => drape(s, [
          [add(h.shoulderL, [-0.04, 0.05, -0.12]), add(h.shoulderL, [0.06, 0.02, -0.14]), add(h.shoulderL, [0.16, -0.02, -0.1])],
          [[0.32, 1.4, -0.1], [0.46, 1.42, -0.18], [0.6, 1.44, -0.06]],
          [[0.36, 1.16, -0.08], [0.5, 1.14, -0.16], [0.64, 1.16, -0.02]],
          [[0.36, 0.92, -0.08], [0.5, 0.86, -0.12], [0.68, 0.96, 0.02]],
        ], { m, folds: 4, amp: 0.05, top: 0.5, seed: 6, hem: 0.08, drift: 0.8, thick: 0.036 }), 0.026, 0.8);
        shag(s, Array.from({ length: 9 }, (_, i): V3 => [0.4 + i * 0.026 + 0.02 * Math.sin(i * 3), 1.5 - i * 0.055, 0.02 - 0.01 * i]), [0.3, -0.93, 0.15], 0.22, 0.032, m, 7);
        shag(s, Array.from({ length: 6 }, (_, i): V3 => [0.44 + i * 0.042, 1.03 - (i % 2) * 0.05, 0.0]), [0.25, -0.95, 0.1], 0.2, 0.032, m, 8);
        s.tube([[0.42, 0.98, -0.1], [0.46, 0.84, -0.08], [0.47, 0.72, -0.04]], [0.07, 0.05, 0.045], { m, k: 0.02 });
        beastPaw(s, [0.47, 0.69, -0.03], [0.1, -0.95, 0.2], [0.1, 0.2, 1], m, 1);
      }, undefined, 1.2, 0.036),
  },
  {
    id: 'herakles-hippolyta',
    name: 'Hercules frees Hesione',
    place: MICH,
    artist: 'Johann Scherpe',
    year: '1893',
    about: 'Colossal group in Zogelsdorf stone on the Michaelertrakt facade: Hercules, club in hand, frees the Trojan princess Hesione from the sea monster to which she was to be sacrificed.',
    x: -275.2,
    z: -182.8,
    facing: 46,
    photo: 'herakles-hippolyta',
    series: DEEDS,
    clear: 3.5,
    build: (s) =>
      hofGroup(s, true, () => {
        const m = 'marble';
        // boulder she sits on, chipped blocks under the fish
        crag(s, [0.38, 0.34, -0.2], [0.32, 0.36, 0.24], { m, n: 5, seed: 6, cell: 0.032 });
        s.ell([0.0, 0.14, 0.05], [0.52, 0.07, 0.42], { m, k: 0.04 });
        crag(s, [0.2, 0.17, 0.4], [0.18, 0.1, 0.12], { m, n: 3, seed: 2, cell: 0.03 });
        for (const [x, z, a] of [[0.52, -0.16, 20], [0.6, -0.2, 38], [0.45, -0.22, 4]]) s.ell([x, 0.72 - a * 0.002, z], [0.04, 0.13, 0.022], { m, k: 0.015, rz: -a });
        // sea monster: fat scaled body across the plinth, tail scrolling up at the left, huge head thrust out at the right corner
        const body = spline([[0.46, 0.27, 0.24], [0.26, 0.3, 0.17], [0.04, 0.29, 0.17], [-0.17, 0.25, 0.11], [-0.33, 0.25, 0.0], [-0.45, 0.3, -0.08]], 24);
        const br = (i: number) => (i < 13 ? 0.165 : 0.165 - (i - 13) * 0.0075);
        s.tube(body, body.map((_, i) => br(i)), { m, k: 0.04 });
        s.detail(() => {
          for (let i = 6; i < 23; i++) {
            const d = norm(sub(body[Math.min(24, i + 1)], body[i - 1]));
            const sd = norm(cross(d, [0, 1, 0])), up = cross(sd, d);
            for (let j = -3; j <= 3; j++) {
              const a = (j + (i % 2) * 0.5) * 0.44 - 0.35;
              const n = norm(add(mul(up, Math.cos(a)), mul(sd, Math.sin(a))));
              const t = norm(add(d, mul(n, 0.16)));
              const x = norm(cross(n, t));
              s.ell(add(body[i], mul(n, br(i) - 0.004)), [br(i) * 0.24, 0.016, 0.046], { m, k: 0.004, basis: [x, cross(t, x), t] });
            }
          }
        }, 0.024, 0.7);
        // tail fluke: a broad blade rising, curling over toward the front
        s.detail(() => {
          const g = Array.from({ length: 12 }, (_, i): V3[] => {
            const t = i / 11;
            const a = (-75 - 245 * t) * R;
            const r = 0.155 - 0.035 * t;
            const c: V3 = [-0.42 + Math.cos(a) * r, 0.44 + Math.sin(a) * r * 1.1, -0.04 + 0.08 * t];
            const w = 0.05 + 0.12 * Math.sin((0.06 + 0.88 * t) * Math.PI);
            return [-1, -0.5, 0, 0.5, 1].map((q): V3 => add(c, [Math.cos(a) * 0.035 * q * q, Math.sin(a) * 0.035 * q * q, q * w]));
          });
          s.sheet(g, 0.045, { m, k: 0.02 });
          s.sheet([[[-0.36, 0.24, 0.06], [-0.42, 0.26, 0.04], [-0.48, 0.3, 0.02]], [[-0.4, 0.18, 0.16], [-0.5, 0.2, 0.12], [-0.58, 0.27, 0.06]]], 0.035, { m, k: 0.02 });
        }, 0.028, 0.8);
        // ribbed pectoral fin beside her foot, a smaller one on the belly
        s.detail(() => {
          for (const [o, a, b, n] of [[[0.2, 0.36, 0.33], [-0.02, 0.33, 0.44], [0.22, 0.2, 0.54], 7], [[-0.12, 0.26, 0.26], [-0.16, 0.2, 0.36], [0.0, 0.16, 0.38], 4]] as Array<[V3, V3, V3, number]>)
            for (let i = 0; i < n; i++) {
              const e = add(lerp(a, b, i / (n - 1)), mul(sub(lerp(a, b, 0.5), o), 0.3 * Math.sin((i / (n - 1)) * Math.PI)));
              s.tube([o, add(lerp(o, e, 0.55), [0, 0.03, 0]), e], [0.024, 0.026, 0.02], { m, k: 0.012 });
            }
        }, 0.024, 0.7);
        // head: high bulging skull, gill cover, lips drawn back from rows of teeth round a cavernous mouth
        const f = norm([0.8, -0.02, 0.6]);
        const F = frame([0.55, 0.29, 0.28], f, [-0.05, 1, 0]);
        const X = norm(cross([-0.05, 1, 0], f));
        const fb: [V3, V3, V3] = [X, cross(f, X), f];
        s.detail(() => {
          s.ell(F(0, 0.01, 0.0), [0.185, 0.19, 0.22], { m, k: 0.05, basis: fb });
          s.ell(F(0, 0.05, 0.15), [0.155, 0.105, 0.13], { m, k: 0.05, basis: fb });
          s.ell(F(0, -0.1, 0.13), [0.155, 0.075, 0.15], { m, k: 0.05, basis: fb });
          s.ell(F(0, -0.022, 0.225), [0.128, 0.078, 0.17], { m, k: 0.016, cut: true, basis: fb });
          const rim = (a: number, y: number): V3 => F(Math.sin(a) * 0.142, y, 0.125 + Math.cos(a) * 0.145);
          const arc = Array.from({ length: 11 }, (_, i) => (i / 10 - 0.5) * 3.1);
          s.tube(arc.map((a) => rim(a, 0.02 + 0.045 * Math.cos(a))), 0.021, { m, k: 0.014 });
          s.tube(arc.map((a) => rim(a, -0.05 - 0.05 * Math.cos(a))), 0.021, { m, k: 0.014 });
          for (let i = 0; i < 9; i++) {
            const a = (i / 8 - 0.5) * 2.5;
            const q = (y: number): V3 => F(Math.sin(a) * 0.132, y, 0.12 + Math.cos(a) * 0.132);
            s.limb(q(0.045 * Math.cos(a) + 0.008), q(0.045 * Math.cos(a) - 0.036), 0.0165, 0.007, { m, k: 0.003 });
            if (i % 2) s.limb(q(-0.05 - 0.05 * Math.cos(a) + 0.01), q(-0.05 - 0.05 * Math.cos(a) + 0.045), 0.015, 0.007, { m, k: 0.003 });
          }
          for (const x of [-1, 1]) {
            s.ring(F(x * 0.1, 0.135, 0.12), 0.034, 0.013, norm(sub(F(x * 0.7, 0.8, 0.3), F(0, 0, 0))), { m, k: 0.008 });
            s.ball(F(x * 0.1, 0.128, 0.12), 0.024, { m, k: 0.004 });
            s.ball(F(x * 0.045, 0.125, 0.225), 0.014, { m, k: 0.004, cut: true });
            s.tube([F(x * 0.09, 0.17, -0.06), F(x * 0.185, 0.07, -0.045), F(x * 0.19, -0.06, -0.03), F(x * 0.1, -0.16, 0.0)], [0.012, 0.024, 0.024, 0.012], { m, k: 0.012 });
          }
        }, 0.024, 0.7);

        // Hesione, right leg down past the edge, left foot on the monster's head, bent forward over the raised knee:
        // right arm across her lap with the shackle at the wrist, left arm lifted over her head to clutch at Hercules
        const w = fig(s, [0.36, 0, 0.0], 0, {
          female: true, girth: 1.12, hair: 'curly', shout: true, lean: 50, side: 4, twist: 40, head: { yaw: -18, pitch: -14, tilt: 24 }, headScale: 1.08, neck: 0.02, locks: { vol: 1.5 }, level: 0,
          pelvis: [0.33, 0.56, -0.02],
          footL: [0.47, 0.52, 0.32], kneeL: [-0.7, 1, 0.6], footR: [0.37, 0.16, 0.56], kneeR: [-0.7, 0.4, 0.7],
          handR: [-0.02, 0.82, 0.44], elbowR: [1, -0.3, 0.6], palmR: { palm: [-0.2, -1, 0.1], dir: [-0.85, -0.5, 0.15], curl: 0.5 },
          handL: [0.24, 1.12, 0.2], elbowL: [0.6, 1, -0.2], palmL: { palm: [-0.6, 0, -0.6], dir: [-0.2, -0.9, 0.3], curl: 0.5 },
        }, 1.08);
        s.ring(lerp(w.elbowR, w.handR, 0.86), 0.04, 0.014, norm(sub(w.handR, w.elbowR)), { m, k: 0.004 });
        // band and bow in her hair, a loose lock down the neck
        const E = frame(w.head, w.look, w.headUp);
        s.detail(() => {
          s.tube(spline([E(0.05, 0.08, -0.09), E(0.085, 0.13, -0.13), E(0.05, 0.15, -0.18), E(0.0, 0.1, -0.16), E(0.03, 0.05, -0.11)], 10), 0.022, { m, k: 0.006 });
          s.ell(E(0, 0.05, -0.12), [0.055, 0.06, 0.05], { m, k: 0.01 });
          for (const x of [-1, 1]) s.tube([E(x * 0.075, -0.03, -0.06), E(x * 0.095, -0.12, -0.05), E(x * 0.07, -0.19, -0.02), E(x * 0.09, -0.25, 0.0)], [0.026, 0.024, 0.02, 0.009], { m, k: 0.008 });
        }, 0.022, 0.7);
        // garment bunched round her waist, falling between the knees to the scales
        s.detail(() => drape(s, [
          [[0.06, 0.86, 0.04], [0.06, 0.9, 0.18], [0.16, 0.88, 0.28]],
          [[0.0, 0.76, 0.1], [0.02, 0.78, 0.28], [0.13, 0.78, 0.38]],
          [[0.02, 0.6, 0.2], [0.06, 0.6, 0.35], [0.15, 0.62, 0.41]],
          [[0.07, 0.44, 0.28], [0.1, 0.43, 0.39], [0.17, 0.45, 0.42]],
        ], { m, folds: 5, amp: 0.034, top: 0.7, seed: 4, hem: 0.05, drift: 0.6, thick: 0.034 }), 0.026, 0.8);

        // Hercules, right foot on the plinth, left on the monster's back, looking down at her over the shoulder, club lowered
        const h = fig(s, [-0.1, 0, 0.0], 4, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: 10, side: 12, twist: 4, head: { yaw: 24, pitch: 18, tilt: 4 }, headScale: 1.1, neck: 0.012, locks: { vol: 1.2 }, traits: { frown: 1.2 }, level: 0.8,
          pelvis: [-0.13, 1.03, -0.03],
          footR: [-0.36, 0.2, 0.12], kneeR: [-0.3, 0, 1], footL: [0.0, 0.5, 0.14], kneeL: [0.1, 0, 1],
          handR: [-0.55, 1.0, 0.1], holdR: [-0.32, 0.93, -0.2], elbowR: [-0.8, 0, -0.6], handL: [0.4, 0.96, -0.12], elbowL: [0.8, 0, -0.5], gripRadius: 0.036,
        });
        const ax = norm([0.36, -0.93, 0.24]);
        const ca = add(h.gripR, mul(ax, -0.14)), cb = add(h.gripR, mul(ax, 0.56));
        s.limb(ca, cb, 0.036, 0.082, { m, k: 0.008 });
        s.detail(() => {
          for (let i = 0; i < 26; i++) {
            const t = 0.28 + (i / 26) * 0.7, a = i * 2.4;
            const x = norm(cross(ax, [0, 0, 1])), y = cross(ax, x);
            const o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
            const c = add(lerp(ca, cb, t), mul(o, 0.036 + 0.046 * t));
            s.tube([add(c, mul(ax, -0.06)), add(c, add(mul(o, 0.004), mul(cross(ax, o), 0.014))), add(c, mul(ax, 0.07))], [0.006, 0.0125, 0.006], { m, k: 0.006 });
          }
        }, 0.022, 0.7);
        // mantle blown out behind his right hip
        s.detail(() => drape(s, [
          [[0.0, 1.16, -0.2], [-0.14, 1.16, -0.2], [-0.26, 1.12, -0.14]],
          [[-0.08, 0.96, -0.2], [-0.27, 0.98, -0.2], [-0.42, 0.98, -0.1]],
          [[-0.12, 0.74, -0.18], [-0.32, 0.74, -0.18], [-0.48, 0.8, -0.04]],
          [[-0.14, 0.5, -0.14], [-0.3, 0.5, -0.12], [-0.42, 0.62, -0.02]],
        ], { m, folds: 4, amp: 0.05, top: 0.4, seed: 5, hem: 0.1, drift: 0.9, thick: 0.036 }), 0.028, 0.8);
      }, undefined, 1.15, 0.036),
  },
  {
    id: 'herakles-hydra',
    name: 'Hercules and the Lernaean Hydra',
    place: MICH,
    artist: 'Edmund Hofmann von Aspernburg',
    year: '1893',
    about: 'Colossal group in Zogelsdorf stone on the Michaelertrakt facade: Hercules, foot planted on the coils, swings his club at the many-headed water serpent among the reeds.',
    x: -270.3,
    z: -177.7,
    facing: 46,
    photo: 'herakles-hydra',
    series: DEEDS,
    clear: 3.5,
    build: (s) =>
      hofGroup(s, true, () => {
        const m = 'marble';
        // the body bent like a sickle under his raised foot, belly up, its tail drawn along the front edge
        const body = spline([[-0.08, 0.58, 0.3], [-0.09, 0.42, 0.34], [-0.01, 0.28, 0.34], [0.14, 0.23, 0.32], [0.3, 0.27, 0.26], [0.43, 0.36, 0.16], [0.48, 0.5, 0.06]], 28);
        s.tube(body, body.map((_, i) => 0.085 + 0.055 * Math.sin((i / 28) * 2.6)), { m, k: 0.03 });
        for (let i = 2; i < 26; i += 2) {
          const d = norm(sub(body[i + 1], body[i - 1]));
          if (i < 15) s.ring(body[i], (0.085 + 0.055 * Math.sin((i / 28) * 2.6)) * 0.985, 0.013, d, { m, k: 0.012 });
        }
        s.ell([0.26, 0.3, 0.1], [0.24, 0.16, 0.2], { m, k: 0.08 });
        scaly(s, [[-0.26, 0.15, 0.4], [-0.06, 0.13, 0.42], [0.18, 0.14, 0.42], [0.38, 0.2, 0.36], [0.5, 0.32, 0.22], [0.52, 0.45, 0.1]], 0.02, 0.08, m, false);
        // four necks: one at his shin, one across the thigh, two rearing behind it as high as his ribs
        const necks: Array<[V3[], V3, V3, number, number]> = [
          [[[0.3, 0.5, 0.0], [0.24, 0.7, 0.0], [0.08, 0.66, 0.08], [-0.05, 0.6, 0.2], [-0.075, 0.68, 0.24]], [0.12, 1, 0.12], [-0.85, 0.1, 0.5], 0.8, 0.35],
          [[[0.44, 0.42, 0.1], [0.55, 0.6, 0.14], [0.53, 0.8, 0.22], [0.38, 0.87, 0.32], [0.25, 0.93, 0.36], [0.215, 1.05, 0.33]], [0.25, 1, -0.05], [-0.25, 0.1, 1], 0.86, 0.3],
          [[[0.4, 0.42, -0.06], [0.44, 0.66, -0.08], [0.46, 0.92, -0.02], [0.45, 1.1, 0.04]], [-0.3, 0.95, 0.12], [0.95, 0.3, 0.15], 0.92, 1],
          [[[0.3, 0.4, -0.12], [0.3, 0.72, -0.14], [0.22, 0.98, -0.02], [0.15, 1.1, 0.12]], [-0.32, 0.95, 0.15], [-0.3, 0.0, 1], 0.72, 0.25],
        ];
        for (const [pts, f, u, sc, open] of necks) {
          scaly(s, pts, 0.1, 0.066 * Math.sqrt(sc), m, false);
          serpentHead(s, add(pts[pts.length - 1], mul(norm(f), 0.05 * sc)), f, u, m, open, sc);
        }
        // broad water leaves behind his right leg
        s.detail(() => {
          for (const [x, y, z, dx, L] of [[-0.42, 0.16, 0.02, -0.5, 0.36], [-0.46, 0.14, 0.12, -0.8, 0.28], [-0.36, 0.2, -0.08, -0.35, 0.55], [-0.4, 0.45, -0.06, -0.7, 0.34], [-0.36, 0.62, -0.1, -0.5, 0.36], [-0.34, 0.5, -0.12, -0.15, 0.42], [-0.32, 0.14, 0.0, -0.2, 0.3]]) {
            const d = norm([dx, 1, 0.1]);
            const w = norm(cross(d, [0, 0, 1]));
            s.sheet(Array.from({ length: 8 }, (_, i) => {
              const t = i / 7;
              const c = add(add([x, y, z], mul(d, L * t)), [-0.12 * L * t * t * 2, -0.25 * L * t ** 3, 0.12 * L * Math.sin(t * 2.6)]);
              const h = 0.062 * Math.max(0.1, Math.sin(Math.PI * (0.1 + 0.88 * t)));
              return [-1, -0.5, 0, 0.5, 1].map((q): V3 => add(c, add(mul(w, q * h), [0, 0, 0.35 * h * q * q])));
            }), 0.024, { m, k: 0.006 });
          }
          for (let i = 0; i < 12; i++) s.ell(add([-0.38, 0.66, 0.0], [Math.cos(i * 2.4) * 0.05, Math.sin(i * 2.4) * 0.05, 0.02 + 0.012 * (i % 3)]), [0.034, 0.024, 0.016], { m, k: 0.004, rz: i * 137 });
        }, 0.03, 0.7);
        // Hercules: right leg braced, left foot on the coils, the club raised over his right shoulder in both fists
        const ca: V3 = [-0.5, 1.72, 0.24], cb: V3 = [0.04, 2.0, -0.08];
        const h = fig(s, [-0.06, 0, 0.0], 0, {
          girth: 1.3, muscle: 2.2, hair: 'curly', beard: 'curly', lean: 4, side: 0, twist: -16, head: { yaw: 30, pitch: 10, tilt: 2 }, headScale: 1.1, toes: 14, level: 0.6, locks: { vol: 1.3 },
          pelvis: [-0.11, 1.03, 0.0],
          footR: [-0.36, 0.2, 0.12], kneeR: [-0.3, 0, 1], footL: [0.27, 0.46, 0.34], kneeL: [-0.6, 0.6, 0.9],
          handR: lerp(ca, cb, 0.27), holdR: norm(sub(cb, ca)), elbowR: [-1, 0.2, -0.3], handL: lerp(ca, cb, 0.08), holdL: norm(sub(cb, ca)), elbowL: [-0.1, -1, 0.6], gripRadius: 0.045,
        });
        club(s, ca, cb, m, 1.15);
        // lion pelt slung from the left shoulder round the left hip, its mane bunched over the groin; the right flank stays bare
        const sling = spline([[0.17, 1.3, 0.05], [0.13, 1.16, 0.17], [0.05, 1.06, 0.21], [-0.05, 0.99, 0.2], [-0.1, 0.92, 0.16]], 12);
        s.tube(sling, sling.map((_, i) => 0.07 + 0.02 * Math.sin((i / 12) * 3)), { m, k: 0.05 });
        s.detail(() => {
          for (let L = 0; L < 3; L++)
            for (let i = 0; i <= 12; i++) {
              const c = add(sling[i], [0.035 - L * 0.03, 0.05 - L * 0.045, 0.045 + 0.012 * L]);
              const d = norm([-0.55 + 0.25 * Math.sin(i * 2.1 + L), -0.85, 0.05]);
              const w: V3 = [-d[1], d[0], 0];
              const l = 0.1 + 0.05 * ((i * 0.618 + L * 0.37) % 1);
              const e = 0.02 * (i % 2 ? 1 : -1);
              s.tube([c, add(c, add(mul(d, l * 0.4), add(mul(w, e), [0, 0, 0.02]))), add(c, add(mul(d, l * 0.75), mul(w, -e * 0.6))), add(c, add(mul(d, l), add(mul(w, e * 0.5), [0, 0, -0.02])))], [0.016, 0.024, 0.018, 0.005], { m, k: 0.005 });
            }
        }, 0.03, 0.7);
        drape(s, [
          [add(h.shoulderL, [0.02, 0.05, -0.08]), add(h.neck, [0, 0.0, -0.14]), add(h.shoulderR, [-0.02, 0.04, -0.09])],
          [add(h.chest, [0.22, -0.08, -0.14]), add(h.chest, [0, -0.08, -0.22]), add(h.chest, [-0.25, -0.1, -0.14])],
          [[0.2, 1.05, -0.2], [-0.12, 1.02, -0.27], [-0.36, 1.1, -0.1]],
          [[0.18, 0.8, -0.24], [-0.14, 0.78, -0.28], [-0.38, 0.9, -0.06]],
        ], { m, folds: 5, amp: 0.06, top: 0.35, seed: 3, hem: 0.06, drift: 0.8, thick: 0.034 });
      }, undefined, 1.32, 0.036),
  },
  {
    id: 'muse-heroismus',
    name: 'Heroism',
    place: 'Staatsoper, loggia',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'First of five bronze allegories in the arches of the opera loggia: a youth in a mantle, hand on his heart, gazing upward.',
    x: -93.8,
    z: 370.6,
    y: 8.95,
    facing: 198.5,
    photo: 'muse-heroismus',
    series: LOGGIA,
    clear: 1.2,
    build: (s) =>
      loggiaMuse(s, () => {
        const m = OPERA_BRONZE;
        // tree stump behind the right leg
        s.limb([-0.17, 0.0, -0.13], [-0.18, 0.62, -0.13], 0.085, 0.07, { m, k: 0.02 });
        const j = human(s, {
          hair: 'curly', girth: 0.94, muscle: 0.8, toes: 18, side: -4, head: { yaw: 14, pitch: -12, tilt: -5 }, headScale: 1.06, locks: { vol: 1.35 }, traits: { jaw: 0.9 }, level: 1,
          footR: [-0.1, 0.07, -0.04], footL: [0.15, 0.07, 0.1], kneeL: [0.25, 0, 1],
          handR: [-0.38, 0.86, 0.12], elbowR: [-0.5, 0, -0.7], fistR: true, handL: [-0.02, 1.36, 0.17], elbowL: [0.8, -0.7, 0.1], palmL: { palm: [-0.1, -0.1, -1], dir: [-1, 0.3, 0], curl: 0.3, spread: 0.3 },
        });
        // mantle hanging behind him from the left shoulder to the calves
        mantle(s, [
          [[0.25, 1.46, 0.06], [0.2, 1.5, -0.06], [0.02, 1.48, -0.12], [-0.14, 1.36, -0.12]],
          [[0.32, 1.12, 0.08], [0.28, 1.12, -0.12], [0.02, 1.12, -0.17], [-0.22, 1.1, -0.08]],
          [[0.3, 0.7, 0.05], [0.24, 0.7, -0.14], [0.0, 0.7, -0.2], [-0.26, 0.7, -0.06]],
          [[0.26, 0.4, 0.0], [0.2, 0.36, -0.14], [-0.02, 0.36, -0.2], [-0.29, 0.3, -0.06]],
        ], { folds: 7, amp: 0.034, seed: 3, hem: 0.04 });
        // its front edge drawn across the body, folds fanning out from the left shoulder to a corner by the right knee
        mantle(s, [
          [[0.03, 1.5, 0.1], [0.12, 1.54, 0.05], [0.21, 1.49, 0.02]],
          [[-0.16, 1.28, 0.13], [0.02, 1.28, 0.18], [0.22, 1.22, 0.14]],
          [[-0.23, 1.02, 0.05], [-0.03, 0.98, 0.19], [0.22, 0.95, 0.12]],
          [[-0.24, 0.72, 0.06], [-0.05, 0.78, 0.2], [0.22, 0.82, 0.11]],
          [[-0.23, 0.4, 0.07], [-0.09, 0.52, 0.2], [0.05, 0.72, 0.21], [0.22, 0.76, 0.1]],
        ], { folds: 7, amp: 0.034, seed: 6, hem: 0.03 });
        // folds over the left forearm
        mantle(s, [
          [add(j.shoulderL, [-0.05, 0.07, 0.05]), add(j.shoulderL, [0.02, 0.08, 0.0]), add(j.shoulderL, [0.02, 0.04, -0.07])],
          [add(j.elbowL, [-0.09, 0.07, 0.08]), add(j.elbowL, [0.03, 0.06, 0.05]), add(j.elbowL, [0.06, 0.04, -0.05])],
          [[0.21, 0.98, 0.18], [0.3, 1.0, 0.13], [0.34, 1.0, 0.0]],
          [[0.22, 0.72, 0.14], [0.29, 0.66, 0.1], [0.32, 0.6, 0.0]],
        ], { folds: 4, amp: 0.032, seed: 2 });
        // the small object in his lowered fist
        s.limb(add(j.gripR, [0.0, 0.0, -0.05]), add(j.gripR, [0.0, 0.0, 0.05]), 0.018, 0.018, { m, k: 0.006 });
        // sandal straps
        for (const f of [j.footL, j.footR]) s.ring(f, 0.043, 0.008, [0, 1, 0], { m, k: 0.004 });
      }),
  },
  {
    id: 'muse-drama',
    name: 'Tragedy',
    place: 'Staatsoper, loggia',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Second of the five loggia bronzes: Tragedy, crowned with vine, holds a dagger in her lowered right hand and a tragic mask in her left.',
    x: -89.4,
    z: 372.0,
    y: 8.95,
    facing: 198.5,
    photo: 'muse-drama',
    series: LOGGIA,
    clear: 1.2,
    build: (s) =>
      loggiaMuse(s, () => {
        const m = OPERA_BRONZE;
        const j = human(s, {
          female: true, dress: 'gown', hem: 0, hair: 'long', hat: 'laurel', toes: 16, headScale: 1.08, girth: 1.0, locks: { ends: -0.22, wave: 0.014, fringe: true }, traits: { frown: 0.5 },
          footR: [-0.12, 0.07, 0.11], footL: [0.08, 0.07, 0.04], kneeR: [-0.2, 0, 1],
          handR: [-0.36, 0.9, 0.08], elbowR: [-0.7, 0, -0.5], holdR: [0, 1, -0.15], gripRadius: 0.016, handL: [0.16, 1.08, 0.24], elbowL: [0.9, -0.4, -0.2], palmL: { palm: [0.1, 0.5, 1], dir: [-0.6, 0.6, 0.2], curl: 0.6 },
        });
        // mantle wound round the hips, its lower edge rising from the right foot to the left hip
        mantle(s, [
          [[-0.21, 0.92, -0.06], [-0.2, 0.92, 0.1], [-0.02, 0.94, 0.18], [0.2, 0.98, 0.12]],
          [[-0.25, 0.6, -0.06], [-0.23, 0.6, 0.12], [-0.04, 0.66, 0.22], [0.24, 0.76, 0.14]],
          [[-0.26, 0.1, -0.06], [-0.23, 0.12, 0.14], [-0.04, 0.26, 0.24], [0.12, 0.44, 0.22], [0.27, 0.52, 0.14]],
        ], { folds: 12, amp: 0.02, seed: 5, drift: 1.2, hem: 0.02 });
        // overfold of the gown hanging in curves from shoulder to shoulder
        mantle(s, [
          [[0.09, 1.52, 0.05], [0.2, 1.46, 0.04], [0.25, 1.3, 0.05], [0.24, 1.0, 0.06]],
          [[0.06, 1.46, 0.11], [0.12, 1.32, 0.17], [0.14, 1.14, 0.18], [0.13, 0.9, 0.18]],
          [[-0.01, 1.42, 0.13], [-0.01, 1.26, 0.19], [-0.02, 1.04, 0.2], [-0.03, 0.78, 0.21]],
          [[-0.08, 1.46, 0.11], [-0.14, 1.32, 0.17], [-0.17, 1.08, 0.17], [-0.18, 0.76, 0.16]],
          [[-0.1, 1.52, 0.05], [-0.22, 1.46, 0.04], [-0.27, 1.25, 0.05], [-0.26, 0.72, 0.03]],
        ], { folds: 13, amp: 0.008, top: 0.6, seed: 9, hem: 0 });
        // sleeve over the right upper arm, cloth hanging from it behind the hand
        mantle(s, [
          [add(j.shoulderR, [-0.04, 0.05, 0.07]), add(j.shoulderR, [-0.08, 0.04, -0.01]), add(j.shoulderR, [-0.02, 0.05, -0.09])].reverse(),
          [add(j.elbowR, [0.05, 0.02, 0.08]), add(j.elbowR, [-0.07, 0.04, 0.0]), add(j.elbowR, [0.04, 0.02, -0.09])].reverse(),
        ], { folds: 3, amp: 0.018, seed: 2, top: 0.3 });
        mantle(s, [
          [[-0.2, 1.1, -0.12], [-0.25, 1.1, -0.04], [-0.23, 1.08, 0.06]],
          [[-0.24, 0.85, -0.12], [-0.3, 0.85, -0.04], [-0.27, 0.85, 0.06]],
          [[-0.26, 0.6, -0.12], [-0.31, 0.56, -0.05], [-0.28, 0.6, 0.05]],
        ], { folds: 3, amp: 0.034, seed: 4, top: 0.6 });
        // long fall down the left side from the forearm
        mantle(s, [
          [[0.2, 1.12, 0.14], [0.3, 1.14, 0.08], [0.3, 1.2, -0.08], [0.18, 1.4, -0.12]],
          [[0.24, 0.7, 0.14], [0.32, 0.7, 0.05], [0.3, 0.7, -0.1], [0.14, 0.75, -0.18]],
          [[0.24, 0.24, 0.12], [0.32, 0.22, 0.04], [0.3, 0.16, -0.1], [0.12, 0.12, -0.2]],
        ], { folds: 5, amp: 0.036, seed: 8, hem: 0.05 });
        // grapes in the wreath
        s.detail(() => { for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) s.ball(add(j.head, [sx * (0.1 + 0.012 * (i % 2)), 0.06 - i * 0.012, 0.03 - 0.015 * (i % 3)]), 0.015, { m, k: 0.004 }); }, 0.016, 0.7);
        // dagger pointing down from the right hand
        s.limb(add(j.gripR, [0, 0.07, -0.01]), add(j.gripR, [0, -0.06, 0.01]), 0.015, 0.015, { m, k: 0.004 });
        s.limb(add(j.gripR, [-0.045, -0.06, 0.01]), add(j.gripR, [0.045, -0.06, 0.01]), 0.013, 0.013, { m, k: 0.004 });
        s.limb(add(j.gripR, [0, -0.06, 0.01]), add(j.gripR, [0, -0.28, 0.045]), 0.018, 0.008, { m, k: 0.004 });
        mask(s, add(j.handL, [0.08, 0.1, 0.03]), [0.22, -0.05, 1], m, true, 1.35);
      }),
  },
  {
    id: 'muse-phantasie',
    name: 'Fantasy',
    place: 'Staatsoper, loggia',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Third of the five loggia bronzes: Fantasy, laurel-crowned and gazing upward, strides forward with a lyre, her cloak blown out behind her.',
    x: -84.9,
    z: 373.6,
    y: 8.95,
    facing: 198.5,
    photo: 'muse-phantasie',
    series: LOGGIA,
    clear: 1.2,
    build: (s) =>
      loggiaMuse(s, () => {
        const m = OPERA_BRONZE;
        s.detail(() => crag(s, [0.17, 0.1, 0.16], [0.14, 0.11, 0.16], { m, n: 3, seed: 4, cell: 0.024 }), 0.024);
        const j = human(s, {
          female: true, dress: 'gown', hem: 0, hair: 'long', lean: -3, side: 3, headScale: 1.06, girth: 1.04, head: { pitch: -12, yaw: 4, tilt: 3 }, locks: { ends: -0.27, wave: 0.016 },
          footR: [-0.08, 0.07, -0.05], footL: [0.14, 0.25, 0.17], kneeL: [0.05, 0.3, 1], level: 1,
          handR: [0.24, 1.4, 0.27], elbowR: [-0.7, -0.6, 0.5], palmR: { palm: [0.5, -0.2, -0.8], dir: [0.8, 0.5, 0], curl: 0.5, spread: 0.6 },
          handL: [0.43, 1.22, 0.14], elbowL: [0.7, -0.8, -0.2], holdL: [0.3, 1, 0], gripRadius: 0.02,
        });
        leafWreath(s, j, m, 0.075);
        // gathered bodice
        mantle(s, [
          [[-0.17, 1.47, 0.05], [-0.07, 1.44, 0.13], [0.07, 1.44, 0.13], [0.17, 1.47, 0.05]],
          [[-0.19, 1.3, 0.08], [-0.08, 1.31, 0.17], [0.08, 1.31, 0.17], [0.19, 1.3, 0.08]],
          [[-0.17, 1.02, 0.06], [-0.07, 1.02, 0.15], [0.07, 1.04, 0.15], [0.17, 1.06, 0.06]],
        ], { folds: 9, amp: 0.018, top: 0.6, seed: 4, hem: 0, thick: 0.026 });
        // skirt drawn over the raised knee, folds falling from it
        mantle(s, [
          [[-0.2, 0.9, 0.08], [-0.05, 0.86, 0.19], [0.12, 0.84, 0.28], [0.23, 0.86, 0.12]],
          [[-0.22, 0.55, 0.08], [-0.06, 0.56, 0.2], [0.13, 0.62, 0.36], [0.26, 0.58, 0.16]],
          [[-0.24, 0.08, 0.06], [-0.05, 0.1, 0.18], [0.1, 0.3, 0.31], [0.27, 0.22, 0.14]],
        ], { folds: 8, amp: 0.034, seed: 3, drift: -0.8, hem: 0.03 });
        // mantle rolled across the hips from the left waist down to the right thigh
        mantle(s, [
          [[0.18, 1.08, 0.02], [0.21, 1.0, 0.03], [0.23, 0.86, 0.04]],
          [[0.08, 1.05, 0.16], [0.09, 0.96, 0.21], [0.1, 0.84, 0.24]],
          [[-0.08, 0.98, 0.17], [-0.08, 0.86, 0.22], [-0.08, 0.7, 0.22]],
          [[-0.2, 0.94, 0.07], [-0.24, 0.78, 0.09], [-0.24, 0.55, 0.08]],
          [[-0.18, 0.94, -0.1], [-0.22, 0.75, -0.1], [-0.22, 0.5, -0.1]],
        ], { folds: 4, amp: 0.034, top: 0.8, seed: 7, hem: 0 });
        // sleeve gathered on the right upper arm
        mantle(s, [
          [add(j.shoulderR, [0.03, 0.05, -0.07]), add(j.shoulderR, [-0.06, 0.04, -0.01]), add(j.shoulderR, [0.02, 0.03, 0.08])],
          [add(lerp(j.shoulderR, j.elbowR, 0.7), [0.02, 0.0, -0.09]), add(lerp(j.shoulderR, j.elbowR, 0.7), [-0.1, -0.02, -0.01]), add(lerp(j.shoulderR, j.elbowR, 0.7), [0.02, -0.02, 0.08])],
        ], { folds: 3, amp: 0.018, seed: 2 });
        // cloak blown out to her right and hanging behind her
        mantle(s, [
          [[0.18, 1.48, -0.08], [0.0, 1.5, -0.13], [-0.14, 1.5, -0.09], [-0.2, 1.44, 0.0]],
          [[0.26, 1.1, -0.14], [0.0, 1.1, -0.22], [-0.24, 1.14, -0.16], [-0.32, 1.16, -0.02]],
          [[0.3, 0.75, -0.14], [0.02, 0.75, -0.24], [-0.32, 0.88, -0.2], [-0.44, 0.92, -0.02]],
          [[0.3, 0.36, -0.1], [0.05, 0.4, -0.24], [-0.34, 0.68, -0.22], [-0.54, 0.76, -0.02]],
        ], { folds: 7, amp: 0.042, seed: 5, hem: 0.05 });
        // slender harp-lyre at her left, scroll at the top
        s.detail(() => {
          s.tube(spline([[0.22, 0.98, 0.2], [0.33, 0.95, 0.19], [0.43, 1.2, 0.17], [0.51, 1.5, 0.15], [0.54, 1.7, 0.14], [0.5, 1.79, 0.14], [0.455, 1.765, 0.15], [0.475, 1.73, 0.15]], 40), 0.021, { m, k: 0.006 });
          s.tube(spline([[0.22, 0.98, 0.2], [0.19, 1.28, 0.2], [0.17, 1.56, 0.19], [0.28, 1.57, 0.18], [0.4, 1.64, 0.16], [0.48, 1.75, 0.145]], 30), 0.018, { m, k: 0.006 });
        }, 0.016, 0.7);
        for (let i = 0; i < 7; i++) {
          const a: V3 = [0.24 + i * 0.022, 1.0 + i * 0.03, 0.19], b: V3 = [0.24 + i * 0.034, 1.57 + i * i * 0.0035, 0.175];
          s.at({ pos: lerp(a, b, 0.5), rz: Math.atan2(a[0] - b[0], b[1] - a[1]) / R }, () => s.block([0, 0, 0], [0.008, b[1] - a[1], 0.008], m));
        }
      }),
  },
  {
    id: 'muse-komoedie',
    name: 'Comedy',
    place: 'Staatsoper, loggia',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Fourth of the five loggia bronzes: Comedy, vine leaves in her hair, rests her chin on her hand and holds a laughing mask against her shoulder.',
    x: -80.6,
    z: 374.9,
    y: 8.95,
    facing: 198.5,
    photo: 'muse-komoedie',
    series: LOGGIA,
    clear: 1.2,
    build: (s) =>
      loggiaMuse(s, () => {
        const m = OPERA_BRONZE;
        const j = human(s, {
          female: true, dress: 'gown', hem: 0, hair: 'bun', hat: 'laurel', side: -4, twist: 14, headScale: 1.08, girth: 1.0, head: { yaw: 50, pitch: 2, tilt: 0 }, traits: { smile: 0.5 },
          footR: [-0.07, 0.07, -0.02], footL: [0.13, 0.07, 0.12], kneeL: [0.2, 0, 1],
          handL: [0.12, 1.47, 0.16], elbowL: [0.8, -1, 0.1], palmL: { palm: [-0.6, 0.2, -0.5], dir: [-0.3, 1, 0], curl: 0.7 }, handR: [-0.12, 1.16, 0.23], elbowR: [-0.9, -0.5, -0.1], palmR: { palm: [0.1, 1, 0.3], dir: [0.8, 0.1, 0.3], curl: 0.4 },
        });
        // bodice
        mantle(s, [
          [[-0.05, 1.46, 0.12], [0.07, 1.45, 0.12], [0.18, 1.48, 0.03]],
          [[-0.05, 1.32, 0.18], [0.1, 1.32, 0.17], [0.2, 1.32, 0.05]],
          [[-0.03, 1.1, 0.16], [0.08, 1.1, 0.15], [0.18, 1.1, 0.04]],
        ], { folds: 6, amp: 0.016, top: 0.6, seed: 4, hem: 0, thick: 0.026 });
        // mantle wound from the right shoulder to the left hip, its bordered edge running from the right knee to the left foot
        const w = mantle(s, [
          [[0.16, 1.1, -0.1], [0.23, 0.9, -0.1], [0.25, 0.56, -0.1], [0.25, 0.08, -0.1]],
          [[0.2, 1.12, 0.07], [0.25, 0.9, 0.09], [0.27, 0.56, 0.12], [0.28, 0.1, 0.14]],
          [[0.03, 1.36, 0.19], [0.05, 1.08, 0.2], [0.08, 0.76, 0.24], [0.12, 0.36, 0.28]],
          [[-0.1, 1.53, 0.08], [-0.19, 1.24, 0.15], [-0.2, 0.98, 0.15], [-0.17, 0.62, 0.17]],
          [[-0.18, 1.5, -0.01], [-0.26, 1.22, 0.0], [-0.26, 1.0, 0.0], [-0.24, 0.7, 0.0]],
        ], { folds: 9, amp: 0.03, top: 0.5, seed: 6, hem: 0, drift: 0.8 });
        s.detail(() => s.tube(w.map((row) => add(row[row.length - 1], [0, 0.035, 0.012])), 0.014, { m, k: 0.005 }), 0.016, 0.7);
        // its end hanging from the right forearm
        mantle(s, [
          [[-0.18, 1.2, -0.12], [-0.29, 1.2, -0.02], [-0.24, 1.14, 0.12]],
          [[-0.23, 0.8, -0.14], [-0.33, 0.8, -0.03], [-0.27, 0.78, 0.12]],
          [[-0.24, 0.36, -0.14], [-0.33, 0.32, -0.04], [-0.27, 0.42, 0.1]],
        ], { folds: 4, amp: 0.036, seed: 3, hem: 0.05, top: 0.5 });
        // curls falling behind the ears
        const H = frame(j.head, j.look, j.headUp);
        s.detail(() => {
          for (const sx of [-1, 1]) for (const q of [0, 1]) for (let i = 0; i < 8; i++) s.ball(H(sx * (0.07 - q * 0.025 + 0.007 * Math.sin(i * 2)), 0.0 - i * 0.026, -0.05 - q * 0.03 + 0.007 * Math.cos(i * 2)), 0.019, { m, k: 0.006 });
        }, 0.016, 0.7);
        mask(s, add(j.handR, [0.0, 0.17, 0.06]), [-0.35, 0.05, 1], m, false, 1.05);
      }),
  },
  {
    id: 'muse-liebe',
    name: 'Love',
    place: 'Staatsoper, loggia',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Last of the five loggia bronzes: Love, wreathed in roses, offers a rose with her outstretched right hand while gathering her mantle with the left.',
    x: -76.2,
    z: 376.4,
    y: 8.95,
    facing: 198.5,
    photo: 'muse-liebe',
    series: LOGGIA,
    clear: 1.2,
    build: (s) =>
      loggiaMuse(s, () => {
        const m = OPERA_BRONZE;
        const j = human(s, {
          female: true, dress: 'gown', hem: 0.1, hair: 'bun', side: -3, headScale: 1.06, head: { yaw: 8, pitch: 2, tilt: 3 }, traits: { smile: 0.2 }, level: 1,
          footR: [-0.12, 0.07, 0.1], footL: [0.1, 0.07, 0.04], kneeR: [-0.1, 0, 1],
          handR: [-0.33, 1.28, 0.36], elbowR: [-0.8, -0.7, -0.2], fistR: true, handL: [0.07, 1.16, 0.2], elbowL: [0.9, -0.5, -0.1], palmL: { palm: [0, -0.2, -1], dir: [-1, 0.1, 0], curl: 0.5 },
        });
        // bodice gathered above a high belt
        mantle(s, [
          [[0.08, 1.52, 0.05], [0.18, 1.46, 0.05], [0.18, 1.3, 0.08]],
          [[0.05, 1.46, 0.12], [0.08, 1.34, 0.17], [0.08, 1.21, 0.16]],
          [[-0.05, 1.46, 0.12], [-0.08, 1.34, 0.17], [-0.08, 1.21, 0.16]],
          [[-0.08, 1.52, 0.05], [-0.18, 1.46, 0.05], [-0.18, 1.3, 0.08]],
        ], { folds: 4, amp: 0.016, top: 0.7, seed: 3, hem: 0, thick: 0.026 });
        s.ring(add(j.chest, [0, -0.14, 0.01]), 0.135, 0.02, [0, 1, 0], { m, k: 0.01 });
        // sleeve on the right upper arm, the mantle's end hanging behind the forearm
        mantle(s, [
          [add(j.shoulderR, [0.02, 0.05, -0.08]), add(j.shoulderR, [-0.07, 0.04, 0.0]), add(j.shoulderR, [0.02, 0.03, 0.08])],
          [add(j.elbowR, [0.04, 0.02, -0.08]), add(j.elbowR, [-0.08, 0.02, 0.0]), add(j.elbowR, [0.05, 0.02, 0.08])],
        ], { folds: 3, amp: 0.018, seed: 2 });
        mantle(s, [
          [[-0.13, 1.4, -0.14], [-0.22, 1.36, -0.1], [-0.25, 1.24, 0.0]],
          [[-0.18, 1.0, -0.16], [-0.27, 1.0, -0.08], [-0.27, 1.0, 0.05]],
          [[-0.2, 0.62, -0.16], [-0.28, 0.6, -0.08], [-0.26, 0.66, 0.06]],
        ], { folds: 4, amp: 0.03, seed: 4, top: 0.4, hem: 0.03 });
        // mantle gathered under the left hand, folds fanning down across the right leg
        mantle(s, [
          [[-0.17, 1.06, 0.06], [-0.06, 1.12, 0.16], [0.03, 1.16, 0.18], [0.1, 1.15, 0.17]],
          [[-0.24, 0.85, 0.02], [-0.18, 0.84, 0.15], [0.0, 0.88, 0.21], [0.16, 0.9, 0.16]],
          [[-0.26, 0.5, 0.0], [-0.22, 0.48, 0.17], [-0.02, 0.6, 0.24], [0.17, 0.74, 0.17]],
          [[-0.26, 0.2, 0.0], [-0.22, 0.2, 0.18], [-0.06, 0.36, 0.25], [0.08, 0.6, 0.23], [0.19, 0.68, 0.16]],
        ], { folds: 8, amp: 0.04, seed: 7, drift: 1.6, hem: 0.03 });
        // over the left shoulder and forearm, falling to the ankles
        mantle(s, [
          [[0.13, 1.52, 0.09], [0.21, 1.48, 0.05], [0.23, 1.44, -0.05], [0.12, 1.46, -0.13]],
          [[0.2, 1.14, 0.18], [0.3, 1.16, 0.08], [0.31, 1.14, -0.08], [0.12, 1.14, -0.17]],
          [[0.2, 0.7, 0.19], [0.29, 0.7, 0.08], [0.29, 0.7, -0.1], [0.12, 0.7, -0.19]],
          [[0.18, 0.3, 0.18], [0.28, 0.24, 0.08], [0.28, 0.2, -0.1], [0.1, 0.2, -0.2]],
        ], { folds: 6, amp: 0.034, seed: 5, hem: 0.04 });
        // rose wreath
        const H = frame(j.head, j.look, j.headUp);
        s.detail(() => {
          for (let i = 0; i < 13; i++) {
            const a = (i / 13) * 6.283;
            const c = H(Math.sin(a) * 0.1, 0.078 - Math.cos(a) * 0.012, Math.cos(a) * 0.112 - 0.015);
            s.ball(c, 0.027, { m, k: 0.004 });
            for (const q of [0, 2.1, 4.2]) s.ball(add(c, [Math.cos(q + i) * 0.017, Math.sin(q + i) * 0.017, Math.cos(a) * 0.014]), 0.014, { m, k: 0.003 });
          }
        }, 0.016, 0.7);
        // the rose
        s.detail(() => {
          const c = add(j.gripR, [-0.01, 0.06, 0.05]);
          s.ball(c, 0.034, { m, k: 0.004 });
          for (let i = 0; i < 6; i++) s.ell(add(c, [Math.sin(i * 1.05) * 0.027, 0.004, Math.cos(i * 1.05) * 0.027]), [0.02, 0.024, 0.02], { m, k: 0.003 });
          s.limb(c, add(j.gripR, [0.0, -0.1, -0.02]), 0.01, 0.008, { m, k: 0.003 });
        }, 0.016, 0.7);
      }),
  },
  {
    id: 'pegasus-l',
    name: 'Harmony on Pegasus',
    place: 'Staatsoper, roof',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Bronze group on the west corner of the opera roof: Harmony, laurel-crowned, rides the winged horse Pegasus, which paws the air.',
    x: -96.56,
    z: 366.65,
    y: 23.1,
    facing: 108.5,
    photo: 'pegasus-l',
    clear: 3,
    build: (s) => pegasus(s, -1),
  },
  {
    id: 'pegasus-r',
    name: 'Erato on Pegasus',
    place: 'Staatsoper, roof',
    artist: 'Ernst Julius Hähnel',
    year: '1876',
    about: 'Bronze group on the east corner of the opera roof: Erato, the muse of love poetry, raises her arm as she rides the winged horse Pegasus.',
    x: -71.34,
    z: 375.09,
    y: 23.1,
    facing: 288.5,
    photo: 'pegasus-r',
    clear: 3,
    build: (s) => pegasus(s, 1),
  },
);
