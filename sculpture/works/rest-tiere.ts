import { add, applyR, euler, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { SIDES, D2R, TAU } from './park-lib.ts';

/** Animals of the rest-*.ts works. After a change here delete their cached works. */
const hash = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const D = D2R;

/** one flame of the mane: a leaf-shaped bundle of strands along pts, ending in separate points */
/** walks a strand over what is sculpted so far: from p, `dir(p, t)` gives the pull, `lift` the height above the skin */
export function strandPath(s: Sculpt, p0: V3, dir: (p: V3, t: number) => V3, n: number, step: number, lift: (t: number) => number): V3[] {
  const g = (p: V3): V3 => { const e = 0.012; return norm([s.probe([p[0] + e, p[1], p[2]]) - s.probe([p[0] - e, p[1], p[2]]), s.probe([p[0], p[1] + e, p[2]]) - s.probe([p[0], p[1] - e, p[2]]), s.probe([p[0], p[1], p[2] + e]) - s.probe([p[0], p[1], p[2] - e])]); };
  const out: V3[] = []; let p = p0;
  for (let i = 0; i <= n; i++) {
    const t = i / n; let N: V3 = [0, 0, 1];
    for (let k = 0; k < 3; k++) { N = g(p); p = add(p, mul(N, (lift(t) - s.probe(p)) * 0.95)); }
    out.push(p);
    const d = dir(p, t), dn = d[0] * N[0] + d[1] * N[1] + d[2] * N[2];
    p = add(p, mul(norm(sub(d, mul(N, dn))), step));
  }
  return out;
}

/** head of a lion or lioness in its own frame (origin in the skull, nose toward +z, about 0.5 m long at Z = 1) */
export function catFace(s: Sculpt, at: V3, yaw: number, pitch: number, Z: number, o: { male?: boolean; roll?: number; open?: number } = {}) {
  const R = euler(pitch, yaw, o.roll ?? 0), op = o.open ?? 0;
  const H = (x: number, y: number, z: number): V3 => add(at, applyR(R, [x * Z, y * Z, z * Z]));
  const B: [V3, V3, V3] = [applyR(R, [1, 0, 0]), applyR(R, [0, 1, 0]), applyR(R, [0, 0, 1])];
  const ell = (p: V3, r: V3, q: Parameters<Sculpt['ell']>[2] = {}) => s.ell(p, mul(r, Z), { ...q, k: (q?.k ?? 0) * Z, basis: B });
  const tube = (p: V3[], r: number | number[], q: Parameters<Sculpt['tube']>[2] = {}) => s.tube(p, typeof r === 'number' ? r * Z : r.map((v) => v * Z), { ...q, k: (q.k ?? 0) * Z });
  // the lower jaw turns about its joint when the mouth opens
  const J = (x: number, y: number, z: number) => { const a = op * 0.36, dy = y + 0.1, dz = z - 0.05; return H(x, -0.1 + dy * Math.cos(a) - dz * Math.sin(a), 0.05 + dy * Math.sin(a) + dz * Math.cos(a)); };
  s.detail(() => {
    ell(H(0, 0.035, -0.03), [0.2, 0.17, 0.22], { k: 0.04 });
    ell(H(0, 0.09, 0.08), [0.135, 0.085, 0.11], { k: 0.05 });
    // broad flat bridge, widening to the nose
    tube([H(0, 0.1, 0.12), H(0, 0.052, 0.22), H(0, 0.012, 0.31), H(0, -0.012, 0.37)], [0.085, 0.07, 0.068, 0.062], { k: 0.035, squash: [B[1], 0.8] });
    tube([H(0, -0.05, 0.12), H(0, -0.062, 0.24), H(0, -0.066, 0.33)], [0.135, 0.112, 0.092], { k: 0.04 });
    for (const e of SIDES) {
      ell(H(e * 0.125, -0.06, 0.05), [0.078, 0.115, 0.125], { k: 0.06 });
      ell(H(e * 0.112, 0.0, 0.125), [0.052, 0.04, 0.07], { k: 0.045 });
      ell(H(e * 0.056, -0.082, 0.335), [0.074, 0.062, 0.088], { k: 0.022 });
      ell(H(e * 0.082, -0.11, 0.29), [0.05, 0.05, 0.08], { k: 0.025 });
    }
    // jaw and chin
    tube([H(0, -0.13, 0.03), J(0, -0.165, 0.16), J(0, -0.175, 0.285)], [0.125, 0.096, 0.066], { k: op ? 0.022 : 0.03 });
    ell(J(0, -0.182, 0.325), [0.056, 0.042, 0.04], { k: 0.025 });
    if (op) {
      tube([J(0, -0.105, 0.17), J(0, -0.112, 0.28), J(0, -0.118, 0.42)], [0.05, 0.066, 0.075], { k: 0.012, cut: true, squash: [B[1], 0.55] });
      ell(J(0, -0.142, 0.27), [0.042, 0.018, 0.09], { k: 0.008 });
      for (const e of SIDES) { tube([H(e * 0.056, -0.12, 0.375), H(e * 0.054, -0.165, 0.37)], [0.015, 0.006], { k: 0.004 }); tube([J(e * 0.04, -0.15, 0.345), J(e * 0.041, -0.105, 0.352)], [0.013, 0.005], { k: 0.004 }); }
    }
    for (const e of SIDES) {
      // edge of the upper lip hanging over the lower
      tube([H(e * 0.004, -0.118, 0.418), H(e * 0.04, -0.142, 0.405), H(e * 0.085, -0.146, 0.355), H(e * 0.112, -0.135, 0.29), H(e * 0.125, -0.135, 0.22)], [0.008, 0.013, 0.015, 0.014, 0.008], { k: 0.012 });
      if (!op) tube([H(0, -0.128, 0.42), H(e * 0.04, -0.158, 0.402), H(e * 0.088, -0.163, 0.35), H(e * 0.12, -0.152, 0.28), H(e * 0.136, -0.142, 0.21)], [0.006, 0.0085, 0.0095, 0.009, 0.005], { k: 0.009, cut: true });
      // eyes set aslant beside the bridge under a straight heavy lid
      const q = (x: number, y: number, z: number) => H(e * (0.105 + x), 0.052 + y, 0.196 + z);
      ell(q(0.002, 0, 0.026), [0.046, 0.03, 0.034], { k: 0.02, cut: true });
      s.ball(q(0.002, -0.002, -0.008), 0.036 * Z, { k: 0.001 });
      s.ball(q(-0.002, 0.0, 0.031), 0.0095 * Z, { k: 0.004, cut: true });
      tube([q(-0.046, -0.02, 0.036), q(-0.022, 0.02, 0.033), q(0.008, 0.03, 0.022), q(0.04, 0.02, -0.006)], [0.006, 0.0095, 0.01, 0.007], { k: 0.007 });
      tube([q(-0.046, -0.022, 0.036), q(-0.014, -0.029, 0.029), q(0.018, -0.026, 0.014), q(0.042, 0.004, -0.01)], [0.005, 0.008, 0.008, 0.005], { k: 0.007 });
      tube([H(e * 0.05, 0.088, 0.225), H(e * 0.1, 0.104, 0.2), H(e * 0.155, 0.086, 0.13)], [0.02, 0.026, 0.018], { k: 0.035 });
      tube([H(e * 0.058, 0.02, 0.27), H(e * 0.09, -0.02, 0.265), H(e * 0.128, -0.075, 0.23)], [0.005, 0.009, 0.005], { k: 0.025, cut: true });
      tube([H(e * 0.16, 0.02, 0.14), H(e * 0.185, -0.05, 0.11), H(e * 0.165, -0.13, 0.11)], [0.005, 0.01, 0.005], { k: 0.03, cut: true });
    }
    tube([H(0, 0.19, 0.12), H(0, 0.125, 0.2)], [0.002, 0.005], { k: 0.035, cut: true });
    // nose leather: broad above, narrowing to the cleft of the lip
    tube([H(-0.05, -0.018, 0.405), H(0, -0.012, 0.425), H(0.05, -0.018, 0.405)], [0.026, 0.03, 0.026], { k: 0.01 });
    ell(H(0, -0.05, 0.414), [0.036, 0.032, 0.02], { k: 0.012 });
    tube([H(0, -0.06, 0.442), H(0, -0.12, 0.432)], 0.006, { k: 0.008, cut: true });
    for (const e of SIDES) tube([H(e * 0.022, -0.042, 0.442), H(e * 0.042, -0.026, 0.438), H(e * 0.066, -0.03, 0.408)], [0.009, 0.013, 0.007], { k: 0.004, cut: true });
  }, 0.0125, 0.8);
  s.detail(() => {
    // round ears at the corners of the skull
    const [ex, ey, ez] = o.male ? [0.225, 0.15, 0.03] : [0.165, 0.15, -0.04];
    for (const e of SIDES) {
      ell(H(e * ex, ey, ez), [0.056, 0.06, 0.04], { k: 0.03 });
      ell(H(e * (ex + 0.008), ey, ez + 0.036), [0.035, 0.038, 0.034], { k: 0.012, cut: true });
      if (!o.male) for (let i = 0; i < 5; i++) tube([H(e * (0.2 - 0.004 * i), 0.05 - i * 0.045, 0.02), H(e * (0.222 - i * 0.006), -0.01 - i * 0.045, -0.04), H(e * (0.2 - i * 0.008), -0.07 - i * 0.035, -0.09)], [0.006, 0.016, 0.004], { k: 0.022 });
    }
  }, 0.0135, 0.8);
}

/** the mane: a full ruff round the face and a mass down neck and chest, combed into wavy strands */
export function mane(s: Sculpt, at: V3, yaw: number, pitch: number, Z: number) {
  const R = euler(pitch, yaw, 0), H = (x: number, y: number, z: number): V3 => add(at, applyR(R, [x * Z, y * Z, z * Z]));
  const B: [V3, V3, V3] = [applyR(R, [1, 0, 0]), applyR(R, [0, 1, 0]), applyR(R, [0, 0, 1])], fw = B[2];
  s.ell(H(0, 0.03, -0.09), mul([0.3, 0.29, 0.21], Z), { k: 0.06, basis: B });
  s.ell(H(0, -0.12, -0.06), mul([0.3, 0.28, 0.2], Z), { k: 0.06, basis: B });
  s.tube([H(0, -0.02, -0.2), [0, 0.92, 0.5], [0, 0.86, 0.22]], [0.33, 0.33, 0.24], { k: 0.08 });
  s.tube([H(0, -0.3, 0.02), [0, 0.72, 0.72], [0, 0.54, 0.62]], [0.2, 0.2, 0.1], { k: 0.08 });
  s.detail(() => {
    const L: [V3[], number][] = [];
    const run = (p: V3, pull: (p: V3, t: number) => V3, n: number, r: number, i: number, lift = 0.008) => L.push([strandPath(s, p, pull, n, 0.036, (t) => lift + 0.014 * Math.sin(t * 6.2 + i * 1.7) + 0.016 * hash(i, 3)), r]);
    // rows round the neck and shoulders first, the ruff over them last
    for (let k = 4; k >= -1; k--) for (let i = 0; i < 28; i++) { const a = ((i + 0.5 * Math.abs(k % 2)) / 28) * TAU, q = add(lerp(H(0, -0.02, -0.12), [0, 0.88, 0.38], k / 3.6), [Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0]); if (q[1] < 0.5) continue;
      run(q, (p, t) => add(add(mul(fw, -0.7 + 0.5 * t), [0, -0.55 - 0.5 * t, 0]), [0.5 * Math.sin(t * 6 + i * 0.4 + k * 2), 0, 0.3 * Math.sin(t * 6 + i * 0.5 + k)]), 9, 0.032, i + k * 30); }
    for (let k = 4; k >= 0; k--) for (let i = 0; i < 11; i++) { const u = (i - 5 + 0.5 * (k % 2)) / 5.5; run([u * 0.24, 0.9 - k * 0.085, 0.98 - 0.16 * u * u], (p, t) => [0.45 * Math.sin(t * 5.5 + i * 0.5 + k * 2) - p[0] * 0.9, -1, 0.1], 7, 0.031, i + k * 13 + 200); }
    for (let k = 2; k >= 0; k--) for (let i = 0; i < 38; i++) { const a = ((i + 0.5 * (k % 2)) / 38) * TAU, x = Math.sin(a), y = Math.cos(a), r = 0.2 + 0.055 * k;
      run(H(x * r, y * r - 0.03, 0.14 - 0.075 * k), (p, t) => add(add(mul(B[0], x * (1 - 0.8 * t) + 0.42 * Math.sin(t * 5.5 + i * 0.45 + k * 2.2)), mul(B[1], y * (1 - t) - 0.95 * t - 0.25)), mul(fw, -0.5 * t * Math.max(0, y))), y > 0.2 ? 8 : 9, 0.029, i + k * 50 + 300, y > 0.3 ? 0.022 : 0.012); }
    for (const [p, r] of L) { s.tube(p, p.map((_, i) => { const t = i / (p.length - 1); return r * (0.55 + 0.45 * Math.sin(Math.min(1, t * 2.2) * 1.571)) * Math.sqrt(Math.max(0.04, 1 - t * t * t)); }), { k: 0.0045 }); }
  }, 0.0145, 0.8);
}

export interface Cat { male?: boolean; head?: { yaw?: number; pitch?: number; roll?: number; y?: number; x?: number; z?: number }; /** forward swing of the legs: own left and right fore, left and right hind */ step?: [number, number, number, number]; tail?: V3[]; /** heaviness of legs and paws */ bulk?: number; /** size of the head */ Z?: number; open?: number }
/** broad paw with four toes, claws half out */
export function catPaw(s: Sculpt, p: V3, k: number, ry = 0) {
  const R = euler(0, ry, 0), P = (x: number, y: number, z: number): V3 => add(p, applyR(R, [x * k, y * k, z * k]));
  s.ell(P(0, 0.08, 0), [0.1 * k, 0.075 * k, 0.12 * k], { k: 0.03, ry });
  s.detail(() => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.054, z = i === 1 || i === 2 ? 0.02 : 0; s.tube([P(x * 0.7, 0.115, 0.0 + z), P(x * 0.95, 0.095, 0.07 + z), P(x * 1.02, 0.042, 0.105 + z)], [0.03 * k, 0.041 * k, 0.038 * k], { k: 0.014 }); s.tube([P(x * 1.02, 0.05, 0.135 + z), P(x * 1.02, 0.022, 0.15 + z)], [0.011 * k, 0.005 * k], { k: 0.006 }); } }, 0.013);
}
/** walking or standing lion(ess), shoulder about 1 m high, nose toward +z */
export function cat(s: Sculpt, o: Cat = {}) {
  const { male = false, bulk: b = 1.24, step = [0.12, -0.12, -0.15, 0.15] } = o, hd = o.head ?? {}, Z = o.Z ?? (male ? 1.22 : 1.12), A: V3 = [hd.x ?? 0, hd.y ?? (male ? 1.12 : 1.05), hd.z ?? 0.98];
  s.piece(() => {
    // trunk: deep chest, tucked belly, spine dipping behind the shoulders
    s.tube(spline([[0, 0.83, -0.78], [0, 0.85, -0.55], [0, 0.8, -0.2], [0, 0.76, 0.15], [0, 0.78, 0.45], [0, 0.82, 0.62]], 3), [0.13, 0.165, 0.19, 0.2, 0.2, 0.195, 0.19, 0.195, 0.21, 0.225, 0.235, 0.24, 0.235, 0.22, 0.2, 0.18], { k: 0.05, squash: [[1, 0, 0], 0.86] });
    s.tube([[0, 0.98, -0.62], [0, 0.965, -0.3], [0, 0.945, 0.05], [0, 1.0, 0.38]], [0.05, 0.05, 0.05, 0.07], { k: 0.09 });
    const N: V3[] = [[0, 0.86, 0.45], lerp([0, 0.92, 0.55], A, 0.5), lerp([0, 0.92, 0.55], A, 0.88)];
    s.tube(N, [0.255, 0.235, 0.2], { k: 0.06 });
    for (const e of SIDES) {
      const f = step[e > 0 ? 0 : 1], h = step[e > 0 ? 2 : 3];
      for (let i = 0; i < 6; i++) s.tube([[e * 0.13, 0.93, 0.18 - i * 0.075], [e * 0.187, 0.78, 0.2 - i * 0.075], [e * 0.15, 0.62, 0.24 - i * 0.075]], [0.005, 0.0095, 0.005], { k: 0.025, cut: true });
      // shoulder blade, upper arm, elbow, foreleg
      s.ell([e * 0.13, 0.88, 0.42], [0.09, 0.2, 0.15], { k: 0.05, rx: 20 });
      s.ell([e * 0.155, 0.7, 0.46 + f * 0.15], [0.085, 0.15, 0.13], { k: 0.05, rx: -22 });
      s.tube([[e * 0.215, 0.98, 0.36], [e * 0.235, 0.84, 0.3], [e * 0.21, 0.68, 0.28]], [0.006, 0.012, 0.006], { k: 0.03, cut: true });
      s.tube([[e * 0.15, 0.72, 0.44 + f * 0.2], [e * 0.165, 0.56, 0.4 + f * 0.45], [e * 0.165, 0.38, 0.45 + f * 0.75], [e * 0.16, 0.2, 0.49 + f * 0.97], [e * 0.16, 0.09, 0.5 + f]], [0.125 * b, 0.1 * b, 0.082 * b, 0.069 * b, 0.07 * b], { k: 0.04 });
      s.tube([[e * 0.2, 0.5, 0.45 + f * 0.6], [e * 0.205, 0.34, 0.49 + f * 0.8], [e * 0.185, 0.22, 0.53 + f * 0.95]], [0.005, 0.011, 0.005], { k: 0.022, cut: true });
      s.ell([e * 0.165, 0.55, 0.32 + f * 0.4], [0.05, 0.07, 0.05], { k: 0.04 });
      catPaw(s, [e * 0.162, 0, 0.53 + f], 1.0 * b, e * 5);
      // haunch, stifle, hock
      s.ell([e * 0.125, 0.78, -0.56], [0.115, 0.2, 0.2], { k: 0.05, rx: -14 });
      s.ell([e * 0.15, 0.6, -0.46 + h * 0.3], [0.095, 0.17, 0.15], { k: 0.05, rx: -24 });
      s.tube([[e * 0.225, 0.86, -0.5], [e * 0.25, 0.68, -0.52 + h * 0.2], [e * 0.22, 0.5, -0.46 + h * 0.4]], [0.006, 0.013, 0.006], { k: 0.03, cut: true });
      s.tube([[e * 0.15, 0.68, -0.44 + h * 0.2], [e * 0.17, 0.5, -0.4 + h * 0.5], [e * 0.165, 0.36, -0.58 + h * 0.8], [e * 0.16, 0.28, -0.7 + h * 0.95], [e * 0.16, 0.14, -0.66 + h], [e * 0.16, 0.08, -0.62 + h]], [0.13 * b, 0.095 * b, 0.064 * b, 0.056 * b, 0.053 * b, 0.062 * b], { k: 0.035 });
      s.tube([[e * 0.16, 0.44, -0.62 + h * 0.75], [e * 0.16, 0.32, -0.75 + h * 0.95]], [0.02, 0.022], { k: 0.03 });
      catPaw(s, [e * 0.16, 0, -0.58 + h], 0.93 * b, e * 6);
    }
    const tl = spline(o.tail ?? [[0, 0.88, -0.84], [0, 0.7, -1.02], [0, 0.42, -1.08], [0.02, 0.28, -1.2], [0.04, 0.32, -1.32]], 4);
    s.tube(tl, tl.map((_, i) => 0.042 - 0.016 * (i / tl.length)), { k: 0.02 });
    s.detail(() => { const e = tl[tl.length - 1], d = norm(sub(e, tl[tl.length - 3])); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, q: V3 = [Math.cos(a) * 0.03, Math.sin(a) * 0.03, Math.sin(a) * 0.02]; s.tube([add(e, mul(d, -0.08)), add(add(e, q), mul(d, 0.04)), add(add(e, mul(q, 0.5)), mul(d, 0.15))], [0.024, 0.034, 0.008], { k: 0.008 }); } }, 0.013);
    if (male) mane(s, A, hd.yaw ?? 0, hd.pitch ?? 6, Z);
    catFace(s, A, hd.yaw ?? 0, hd.pitch ?? 6, Z, { male, roll: hd.roll, open: o.open });
    s.focus(add(A, [0, 0, 0.2]), 0.3);
  }, 0.03);
}
/** one flight feather: flat, round-ended, with a shaft; from p along d, face n */
export function plume(s: Sculpt, p: V3, d0: V3, n0: V3, l: number, w: number, o: { bend?: V3; t?: number; k?: number } = {}) {
  const d = norm(d0), b = o.bend ?? [0, 0, 0], P = (t: number): V3 => add(add(p, mul(d, l * t)), mul(b, l * t * t)), n = norm(sub(n0, mul(d, n0[0] * d[0] + n0[1] * d[1] + n0[2] * d[2])));
  const ts = [0, 0.15, 0.35, 0.55, 0.75, 0.9, 1], c = ts.map(P);
  s.tube(c, [0.5, 0.85, 1, 1, 0.92, 0.72, 0.36].map((v) => v * w * 0.5), { k: o.k ?? w * 0.05, squash: [n, o.t ?? 0.3] });
  s.tube(c.slice(0, 6).map((q) => add(q, mul(n, w * 0.5 * (o.t ?? 0.3)))), [0.07, 0.07, 0.06, 0.05, 0.04, 0.02].map((v) => v * w), { k: w * 0.04 });
}
/**
 * spread wing seen from its inner side: `lead` = leading edge from the shoulder over elbow and wrist to the root of the last primary (4 points),
 * `tips` = direction of the outermost primary, of the one at the wrist and of the last feather at the body; lengths lp (primaries), ls (secondaries); n = the side that is seen
 */
export function wing(s: Sculpt, lead: V3[], tips: [V3, V3, V3], n: V3, o: { lp: number; ls: number; np?: number; nsec?: number; r: number; bend?: V3; w?: number }) {
  const { np = 8, nsec = 11, lp, ls, r } = o, [S, E, W, T] = lead, mix = (a: V3, b: V3, t: number) => norm(lerp(norm(a), norm(b), t)), w = o.w ?? 1;
  // flight feathers, the outer over the inner; three rows of coverts on them
  const root = (t: number): V3 => (t < 0.5 ? lerp(S, E, t * 2) : lerp(E, W, t * 2 - 1));
  for (let i = 0; i < nsec; i++) { const t = (i + 0.3) / nsec, d = mix(tips[2], tips[1], t ** 1.2), l = ls * (0.82 + 0.3 * t); plume(s, add(root(t), mul(n, -r * 0.25 + 0.02 * r * (i % 2))), d, n, l, (Math.hypot(...sub(W, S)) / nsec) * 1.75 * w, { bend: o.bend }); }
  for (let i = 0; i < np; i++) { const t = i / (np - 1), d = mix(tips[1], tips[0], t), l = lp * (0.78 + 0.22 * Math.sin(0.5 + t * 1.6)); plume(s, add(lerp(W, T, t), mul(n, -r * 0.2 + r * 0.05 * i)), d, n, l, lp * 0.135 * w, { bend: mul(d, 0), t: 0.34 }); }
  for (const [q, f, z] of [[0, 0.6, 0.12], [1, 0.4, 0.42], [2, 0.23, 0.68]] as const) {
    const m = nsec + 3 + q * 3; for (let i = 0; i < m; i++) { const t = (i + 0.5 * (q % 2)) / m; plume(s, add(root(t), mul(n, r * z)), mix(tips[2], tips[1], t ** 1.2), n, ls * f * (0.85 + 0.25 * t), (Math.hypot(...sub(W, S)) / m) * 1.7, { bend: o.bend, t: 0.34 }); }
    for (let i = 0; i < np; i++) { const t = i / (np - 1); plume(s, add(lerp(W, T, t), mul(n, r * z)), mix(tips[1], tips[0], t), n, lp * f * 0.72, lp * 0.12, { t: 0.36 }); }
  }
  // arm with its small scales
  s.tube(spline([S, E, W, T], 4), [1.5, 1.4, 1.25, 1.1, 1, 0.95, 0.92, 0.9, 0.95, 0.85, 0.65, 0.45, 0.25].map((v) => v * r), { k: r * 0.4 });
}
/** eagle's head on its neck: a = root of the neck, b = skull, f = where the beak points; R = radius of the skull */
export function raptor(s: Sculpt, a: V3, b: V3, f0: V3, R: number, o: { open?: boolean; crown?: boolean; shag?: number } = {}) {
  const f = norm(f0), u0: V3 = [0, 1, 0], x = norm([u0[1] * f[2] - u0[2] * f[1], u0[2] * f[0] - u0[0] * f[2], u0[0] * f[1] - u0[1] * f[0]]), u: V3 = [f[1] * x[2] - f[2] * x[1], f[2] * x[0] - f[0] * x[2], f[0] * x[1] - f[1] * x[0]];
  const H = (p: number, q: number, r: number): V3 => add(b, add(mul(x, p * R), add(mul(u, q * R), mul(f, r * R)))), B: [V3, V3, V3] = [x, u, f];
  s.tube(spline([a, add(lerp(a, b, 0.55), mul(f, -R * 0.25)), H(0, -0.25, -0.35), H(0, 0, 0)], 3), [1.6, 1.5, 1.36, 1.22, 1.1, 1.0, 0.94, 0.9, 0.88, 0.86].map((v) => v * R), { k: R * 0.2 });
  s.ell(H(0, 0.1, 0.12), [0.8 * R, 0.68 * R, 1.15 * R], { k: R * 0.2, basis: B });
  s.detail(() => {
    // beak: strong ridge hooked over the lower half
    s.tube([H(0, 0.22, 0.8), H(0, 0.24, 1.35), H(0, 0.08, 1.85), H(0, -0.32, 2.08), H(0, -0.62, 2.02)], [0.5, 0.42, 0.31, 0.16, 0.04].map((v) => v * R), { k: R * 0.1, squash: [x, 0.72] });
    s.tube(o.open ? [H(0, -0.3, 0.75), H(0, -0.62, 1.25), H(0, -0.78, 1.62)] : [H(0, -0.25, 0.8), H(0, -0.33, 1.35), H(0, -0.36, 1.75)], [0.38, 0.24, 0.07].map((v) => v * R), { k: R * 0.08, squash: [x, 0.8] });
    if (o.open) s.tube([H(0, -0.25, 1.0), H(0, -0.38, 1.5)], [0.12 * R, 0.05 * R], { k: 0.02 * R });
    for (const e of SIDES) {
      s.tube([H(e * 0.34, 0.0, 0.7), H(e * 0.36, -0.12, 1.15), H(e * 0.24, -0.16, 1.7)], [0.03, 0.05, 0.03].map((v) => v * R), { k: 0.05 * R, cut: true });
      s.ball(H(e * 0.3, 0.18, 1.32), 0.07 * R, { k: 0.04 * R, cut: true });
      // eye under its angry ledge
      s.ell(H(e * 0.72, 0.2, 0.62), [0.2 * R, 0.24 * R, 0.3 * R], { k: 0.12 * R, basis: B, cut: true }); s.ball(H(e * 0.62, 0.18, 0.62), 0.2 * R, { k: 0.02 * R });
      s.tube([H(e * 0.4, 0.42, 1.12), H(e * 0.74, 0.5, 0.72), H(e * 0.82, 0.42, 0.2)], [0.1, 0.15, 0.08].map((v) => v * R), { k: 0.1 * R });
    }
  }, R * 0.085, 0.8);
  // ragged feathers down the neck
  const m = o.shag ?? 4; s.detail(() => {
    for (let k = m; k >= 0; k--) { const c = lerp(H(0, -0.05, -0.2), a, (k + 0.2) / (m + 0.6)), rr = R * (0.9 + 0.66 * (k / m)), n = 9 + (k % 2); for (let i = 0; i < n; i++) { const g = ((i + 0.5 * (k % 2)) / n) * TAU, e = add(mul(x, Math.cos(g)), mul(norm(sub(f, mul(norm(sub(b, a)), 0.2))), Math.sin(g))), p = add(c, mul(e, rr * 0.98)), d = norm(add(norm(sub(a, b)), mul(e, 0.2))); plume(s, p, d, e, Math.hypot(...sub(a, b)) * 0.42 + R * 0.4, rr * 0.56, { t: 0.42 }); } }
  }, R * 0.095, 0.8);
  if (o.crown) s.detail(() => {
    s.ring(H(0, 0.92, 0.05), 0.55 * R, 0.13 * R, u, { k: 0.02 * R }); s.ell(H(0, 1.35, 0.05), [0.66 * R, 0.6 * R, 0.66 * R], { k: 0.04 * R, basis: B }); s.tube([H(0, 1.9, 0.05), H(0, 2.4, 0.05)], 0.06 * R, { k: 0.02 * R }); s.tube([H(-0.16, 2.2, 0.05), H(0.16, 2.2, 0.05)], 0.05 * R, { k: 0.02 * R }); s.ring(H(0, 1.32, 0.05), 0.65 * R, 0.07 * R, x, { k: 0.03 * R }); s.ring(H(0, 1.35, 0.05), 0.65 * R, 0.07 * R, f, { k: 0.03 * R });
  }, R * 0.1);
}
/** foot of a bird of prey: p = heel, f = where the toes point, r = length of a toe */
export function talon(s: Sculpt, p: V3, f0: V3, r: number, drop = 0.35) {
  const f = norm(f0), x: V3 = norm([f[2], 0, -f[0]]);
  for (const [a, l] of [[-0.6, 0.9], [0, 1], [0.6, 0.9], [Math.PI, 0.6]]) { const d = add(mul(f, Math.cos(a)), mul(x, Math.sin(a))), q = (t: number, y: number): V3 => add(p, add(mul(d, t * l * r), [0, y * r, 0])); s.tube([q(0, 0.1), q(0.35, 0.24), q(0.75, 0.1), q(0.98, -0.02)], [0.17, 0.15, 0.14, 0.12].map((v) => v * r), { k: 0.05 * r }); s.tube([q(0.92, 0.06), q(1.2, 0.0), q(1.3, -drop)], [0.1, 0.08, 0.015].map((v) => v * r), { k: 0.02 * r }); }
}
export default [];
