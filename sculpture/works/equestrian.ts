import { add, applyR, bend, cross, dot, euler, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, wing, type HumanOpt, type Joints } from '../lib/figure.ts';
import { sculptHead, spline } from '../lib/head.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter, spread } from '../letters.ts';
import { boss, cable, closedCrown, cloth, curve, ellipse, festoon, field, flat, foils, leaf, moulding, net, plate, scroll, strew, turned, twin, type P2 } from '../ornament.ts';

type O2 = Array<[number, number]>;
type Side = 1 | -1;
const D2R = Math.PI / 180;
const X1: V3 = [1, 0, 0];
const val = (a: number[], n = 4) => spline(a.map((v) => [v, 0, 0] as V3), n).map((v) => v[0]);

// ------------------------------------------------------------------ solids and straps
/** section of a loft: centre p, `u` = up side, half width w, reach t toward u and b away from it; e > 0 widens the b side */
interface Rib { p: V3; u: V3; w: number; t: number; b: number; e?: number }
/** solid swept through oval sections: trunks, necks, heads, legs, hooves; flat at both ends */
function loft(s: Sculpt, ribs: Rib[], o: { m?: string; k?: number; per?: number; cut?: boolean } = {}) {
  const n = o.per ?? 5;
  const P = spline(ribs.map((r) => r.p), n);
  const U = spline(ribs.map((r) => r.u), n);
  const [W, T, B, E] = [ribs.map((r) => r.w), ribs.map((r) => r.t), ribs.map((r) => r.b), ribs.map((r) => r.e ?? 0)].map((a) => val(a, n));
  const N = P.length - 1;
  const seg = P.slice(1).map((q, i) => {
    const d = sub(q, P[i]);
    const L = len(d);
    const u = mul(d, 1 / L);
    const up = norm(sub(U[i], mul(u, dot(U[i], u))));
    const slope = Math.max(Math.abs(W[i + 1] - W[i]), Math.abs(T[i + 1] - T[i]), Math.abs(B[i + 1] - B[i])) / L;
    return { a: P[i], d: u, L, up, x: cross(up, u), f: 1 / Math.sqrt(1 + Math.min(4, slope * slope)) };
  });
  const c = mul(P.reduce(add, [0, 0, 0] as V3), 1 / P.length);
  const R = Math.max(...P.map((p, i) => len(sub(p, c)) + Math.max(W[i], T[i], B[i])));
  s.shape((x, y, z) => {
    let best = 1e9;
    let bi = 0;
    let bh = 0;
    for (let i = 0; i < N; i++) {
      const g = seg[i];
      const px = x - g.a[0], py = y - g.a[1], pz = z - g.a[2];
      const h = Math.max(0, Math.min(g.L, px * g.d[0] + py * g.d[1] + pz * g.d[2]));
      const q = (px - g.d[0] * h) ** 2 + (py - g.d[1] * h) ** 2 + (pz - g.d[2] * h) ** 2;
      if (q < best) { best = q; bi = i; bh = h; }
    }
    const g = seg[bi];
    const px = x - g.a[0], py = y - g.a[1], pz = z - g.a[2];
    const al = px * g.d[0] + py * g.d[1] + pz * g.d[2];
    const v = bh / g.L;
    const w = W[bi] + (W[bi + 1] - W[bi]) * v;
    const t = T[bi] + (T[bi + 1] - T[bi]) * v;
    const b = B[bi] + (B[bi + 1] - B[bi]) * v;
    const e = E[bi] + (E[bi + 1] - E[bi]) * v;
    const hh = (t + b) / 2;
    const yy = (px * g.up[0] + py * g.up[1] + pz * g.up[2] - (t - b) / 2) / hh;
    const ww = w * Math.max(0.35, 1 - e * Math.max(-1, Math.min(1, yy)));
    const xx = (px * g.x[0] + py * g.x[1] + pz * g.x[2]) / ww;
    const k0 = Math.hypot(xx, yy);
    const k1 = Math.hypot(xx / ww, yy / hh);
    const D = (k1 < 1e-9 ? -Math.min(ww, hh) : (k0 * (k0 - 1)) / k1) * g.f;
    const over = bi === 0 && al < 0 ? -al : bi === N - 1 && al > g.L ? al - g.L : 0;
    return over ? Math.hypot(Math.max(D, 0), over) : D;
  }, c, R, o);
}
/** p moved onto the surface sculpted so far, lifted by d */
export function cling(s: Sculpt, p: V3, d = 0): V3 {
  for (let i = 0; i < 7; i++) {
    const v = s.probe(p) - d;
    if (Math.abs(v) < 0.0015) break;
    const e = 0.01;
    const g: V3 = [
      s.probe([p[0] + e, p[1], p[2]]) - s.probe([p[0] - e, p[1], p[2]]),
      s.probe([p[0], p[1] + e, p[2]]) - s.probe([p[0], p[1] - e, p[2]]),
      s.probe([p[0], p[1], p[2] + e]) - s.probe([p[0], p[1], p[2] - e]),
    ];
    p = sub(p, mul(norm(g), v * 0.9));
  }
  return p;
}
/** outward normal of what has been sculpted so far */
function out(s: Sculpt, p: V3): V3 {
  const e = 0.012;
  return norm([
    s.probe([p[0] + e, p[1], p[2]]) - s.probe([p[0] - e, p[1], p[2]]),
    s.probe([p[0], p[1] + e, p[2]]) - s.probe([p[0], p[1] - e, p[2]]),
    s.probe([p[0], p[1], p[2] + e]) - s.probe([p[0], p[1], p[2] - e]),
  ]);
}
/** leather strap of half width w lying on the body along pts */
export function strap(s: Sculpt, pts: V3[], w = 0.018, o: { t?: number; m?: string; per?: number; d?: number } = {}): V3[] {
  const p = spline(pts, o.per ?? 5).map((q) => cling(s, q, o.d ?? 0.004));
  const n = p.map((q) => out(s, q));
  s.sheet([-1, 1].map((e) => p.map((v, i): V3 => {
    const d = norm(sub(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]));
    return add(v, mul(norm(cross(d, n[i])), e * w));
  })), o.t ?? 0.016, { k: 0.003, m: o.m });
  return p;
}
/** strands of hair along a curve: n locks spread by `r` (per point) round it, waving by `wave` */
export function locks(s: Sculpt, pts: V3[], r: number[], n: number, o: { m?: string; w?: number; wave?: number; seed?: number; flat?: number; tip?: number } = {}) {
  const c = spline(pts, 5);
  const R = val(r, 5);
  const N = c.length - 1;
  const sd = o.seed ?? 1;
  s.tube(c, c.map((_, i) => Math.max(0.006, R[i] * 0.8)), { m: o.m, k: 0.02 });
  for (let j = 0; j < n; j++) {
    const a0 = (j / n) * 6.2832 + sd;
    const q = c.map((p, i): V3 => {
      const t = i / N;
      const d = norm(sub(c[Math.min(N, i + 1)], c[Math.max(0, i - 1)]));
      const x = norm(cross(d, Math.abs(d[0]) > 0.9 ? [0, 1, 0] : X1));
      const y = cross(d, x);
      const a = a0 + (o.wave ?? 0.5) * Math.sin(t * 5 + j * 1.7 + sd) * t;
      const rr = R[i] * (0.92 + 0.16 * Math.sin(j * 2.3 + t * 7));
      return add(p, add(mul(y, Math.cos(a) * rr * (o.flat ?? 1)), mul(x, Math.sin(a) * rr)));
    });
    const L = 0.86 + 0.14 * Math.sin(j * 4.1 + sd) + (o.tip ?? 0);
    const m = Math.max(4, Math.round(N * Math.min(1, L)));
    s.tube(q.slice(0, m + 1), q.slice(0, m + 1).map((_, i) => Math.max(0.007, (R[i] * 2.6 + 0.02) / n * (o.w ?? 1.5) * (i > m - 4 ? (m - i) / 4 + 0.12 : 1))), { m: o.m, k: 0.006 });
  }
}

// ------------------------------------------------------------------ the horse
/**
 * angles in degrees in the horse's vertical plane, measured from straight down, + forward.
 * Standing leg: `on` = centre of the sole; can / past = cannon and pastern. Lifted leg: arm (thigh), gas (gaskin, hind only), can, past, hoof.
 */
interface Leg { on?: V3; arm?: number; gas?: number; can: number; past: number; hoof?: number; out?: number; e?: V3 }
interface SteedOpt {
  fl: Leg; fr: Leg; hl: Leg; hr: Leg;
  /** nose-up pitch about the hips, and where the hip centre stands */
  pitch?: number; hip?: V3;
  /** neck: slope at its base and at the poll (degrees above level), length, sideways turn at the poll, thickness */
  neck: { a0: number; a1: number; len?: number; yaw?: number; w?: number };
  /** slope of the face below level, extra turn and tilt of the head, size */
  head: { nose: number; yaw?: number; tilt?: number; size?: number; open?: number };
  girth?: number;
  /** trunk length against the usual */
  long?: number;
  stallion?: boolean;
  /** how far muscles stand out */
  cut?: number;
}
interface Steed {
  /** trunk frame: x own left, y height, z forward of the standing horse */
  B: (x: number, y: number, z: number) => V3;
  /** neck frame: t 0 chest .. 1 poll, x own left, y toward the crest in units of the neck's reach */
  N: (t: number, x: number, y: number) => V3;
  /** head frame in metres: a down the face from the poll, x own left, c out of the bridge */
  H: (a: number, x: number, c: number) => V3;
  up: V3; fwd: V3; dock: V3;
  legs: { fl: V3[]; fr: V3[]; hl: V3[]; hr: V3[] };
}
const swing = (a: number, x = 0): V3 => norm([x, -Math.cos(a * D2R), Math.sin(a * D2R)]);

/** Riding horse, 1.62 m at the withers, facing +Z, with bone, sinew and muscle. */
export function steed(s: Sculpt, o: SteedOpt): Steed {
  const g = o.girth ?? 1;
  const cu = o.cut ?? 1;
  const R = euler(-(o.pitch ?? 0), 0, 0);
  const hip = o.hip ?? [0, 1.2, -0.6];
  const B = (x: number, y: number, z: number): V3 => add(hip, applyR(R, [x, y - 1.2, (z + 0.6) * (o.long ?? 1)]));
  const up = applyR(R, [0, 1, 0]);
  const fwd = applyR(R, [0, 0, 1]);

  // trunk: [z, half width, back, belly]
  const T: number[][] = [
    [-0.93, 0.07, 1.3, 1.1], [-0.88, 0.17, 1.42, 0.99], [-0.76, 0.245, 1.53, 0.93], [-0.56, 0.285, 1.605, 0.93], [-0.36, 0.28, 1.59, 0.945], [-0.14, 0.295, 1.535, 0.895],
    [0.08, 0.31, 1.505, 0.85], [0.26, 0.295, 1.545, 0.83], [0.4, 0.262, 1.6, 0.835], [0.54, 0.25, 1.56, 0.87], [0.68, 0.225, 1.45, 0.93], [0.8, 0.165, 1.36, 1.02], [0.87, 0.07, 1.27, 1.12],
  ];
  loft(s, T.map(([z, w, t, b]) => ({ p: B(0, 1.22, z), u: up, w: w * g, t: t - 1.22, b: (1.22 - b) * (0.6 + 0.4 * g), e: z > 0.1 ? 0.16 : 0.05 })), { k: 0.01 });

  // neck
  const nl = (o.neck.len ?? 0.95) / 8;
  const nw = o.neck.w ?? 1;
  const yawN = o.neck.yaw ?? 0;
  const path: Array<{ p: V3; u: V3; x: V3 }> = [];
  let q: V3 = B(0, 1.2, 0.5);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const a = (o.neck.a0 + (o.neck.a1 - o.neck.a0) * t ** 1.35) * D2R;
    const y = yawN * D2R * t ** 0.9;
    const d: V3 = [Math.sin(y) * Math.cos(a), Math.sin(a), Math.cos(y) * Math.cos(a)];
    if (i) q = add(q, mul(d, nl));
    const x: V3 = [Math.cos(y), 0, -Math.sin(y)];
    path.push({ p: q, u: cross(d, x), x });
  }
  const NW = [0.2, 0.182, 0.158, 0.134, 0.115, 0.102, 0.094, 0.088, 0.078].map((v) => v * nw);
  const NT = [0.3, 0.27, 0.235, 0.205, 0.182, 0.164, 0.148, 0.13, 0.1].map((v) => v * (0.5 + 0.5 * nw));
  const NB = [0.36, 0.33, 0.275, 0.225, 0.185, 0.158, 0.14, 0.128, 0.11].map((v) => v * (0.4 + 0.6 * nw));
  loft(s, path.map((c, i) => ({ p: c.p, u: c.u, w: NW[i], t: NT[i], b: NB[i], e: 0.3 })), { k: 0.09 });
  const N = (t: number, x: number, y: number): V3 => {
    const f = Math.max(0, Math.min(7.999, t * 8));
    const i = Math.floor(f);
    const v = f - i;
    const L = (a: number[]) => a[i] + (a[i + 1] - a[i]) * v;
    return add(add(lerp(path[i].p, path[i + 1].p, v), mul(lerp(path[i].x, path[i + 1].x, v), x * L(NW))), mul(lerp(path[i].u, path[i + 1].u, v), y > 0 ? y * L(NT) : y * L(NB)));
  };
  // muscle bands of the neck: the long one from the jaw to the arm, groove of the windpipe below it, crest line
  for (const sx of [-1, 1]) {
    s.tube([N(0.9, sx * 0.7, -0.35), N(0.62, sx * 0.86, -0.3), N(0.34, sx * 0.9, -0.28), B(sx * 0.17 * g, 1.2, 0.74)], [0.045, 0.055, 0.07, 0.08], { k: 0.035 });
    s.tube([N(0.88, sx * 0.5, -0.72), N(0.6, sx * 0.72, -0.66), N(0.32, sx * 0.7, -0.62)], [0.012, 0.02, 0.012], { k: 0.035, cut: true });
    s.tube([N(0.86, sx * 0.62, 0.42), N(0.5, sx * 0.86, 0.42), N(0.2, sx * 0.9, 0.3)], [0.01, 0.014 * cu, 0.012], { k: 0.04, cut: true });
  }

  // shoulders and breast
  const legs: Steed['legs'] = { fl: [], fr: [], hl: [], hr: [] };
  const fore = (sx: number, l: Leg): V3[] => {
    const E = B(sx * 0.165 * g + (l.e?.[0] ?? 0), 0.98 + (l.e?.[1] ?? 0), 0.53 + (l.e?.[2] ?? 0));
    const x = (l.out ?? 0) * sx;
    let K: V3, F: V3, C: V3;
    if (l.on) {
      C = add(l.on, [0, 0.085, -0.018]);
      F = sub(C, mul(swing(l.past, x * 0.3), 0.115));
      K = sub(F, mul(swing(l.can, x * 0.3), 0.29));
    } else {
      K = add(E, mul(swing(l.arm ?? 0, x), 0.47));
      F = add(K, mul(swing(l.can, x * 0.4), 0.29));
      C = add(F, mul(swing(l.past, x * 0.2), 0.115));
    }
    const sh = B(sx * 0.185 * g, 1.17, 0.78);
    // blade, upper arm, triceps
    s.tube([B(sx * 0.1 * g, 1.48, 0.4), B(sx * 0.165 * g, 1.33, 0.58), sh], [0.07, 0.105, 0.1], { k: 0.09 });
    s.limb(sh, E, 0.1, 0.1, { k: 0.05 });
    s.ell(lerp(B(sx * 0.19 * g, 1.2, 0.47), E, 0.35), [0.085, 0.17, 0.15], { k: 0.04, rx: -(o.pitch ?? 0) + 18 });
    s.tube([B(sx * 0.215 * g, 1.43, 0.4), B(sx * 0.29 * g, 1.24, 0.53), B(sx * 0.29 * g, 1.08, 0.6)], [0.008, 0.017 * cu, 0.01], { k: 0.03, cut: true });
    s.tube([B(sx * 0.27 * g, 1.3, 0.27), B(sx * 0.31 * g, 1.13, 0.31), B(sx * 0.29 * g, 0.98, 0.36)], [0.008, 0.016 * cu, 0.012], { k: 0.035, cut: true });
    foreleg(s, E, K, F, C, l, sx);
    return [E, K, F, C];
  };
  const hind = (sx: number, l: Leg): V3[] => {
    const P = B(sx * 0.14 * g, 1.2, -0.6);
    const x = (l.out ?? 0) * sx;
    let S: V3, K: V3, F: V3, C: V3;
    if (l.on) {
      C = add(l.on, [0, 0.085, -0.018]);
      F = sub(C, mul(swing(l.past, x * 0.3), 0.115));
      K = sub(F, mul(swing(l.can, x * 0.3), 0.4));
      const r = bend(P, K, 0.4, 0.48, [sx * 0.3 + x, 0.35, 1]);
      S = r.joint;
      K = lerp(K, r.end, 0.5);
    } else {
      S = add(P, mul(swing(l.arm ?? 0, x + sx * 0.12), 0.4));
      K = add(S, mul(swing(l.gas ?? 0, x * 0.5), 0.48));
      F = add(K, mul(swing(l.can, x * 0.3), 0.4));
      C = add(F, mul(swing(l.past), 0.115));
    }
    hindleg(s, B, g, cu, P, S, K, F, C, l, sx);
    return [P, S, K, F, C];
  };
  legs.hl = hind(1, o.hl);
  legs.hr = hind(-1, o.hr);
  legs.fl = fore(1, o.fl);
  legs.fr = fore(-1, o.fr);
  for (const sx of [-1, 1]) {
    s.ell(B(sx * 0.085 * g, 1.13, 0.81), [0.095 * g, 0.15, 0.09], { k: 0.04, rx: -(o.pitch ?? 0) - 12 });
    s.limb(B(sx * 0.06 * g, 1.02, 0.76), B(sx * 0.12 * g, 0.93, 0.6), 0.075, 0.06, { k: 0.05 });
  }
  s.tube([B(0, 1.27, 0.9), B(0, 1.13, 0.915), B(0, 0.98, 0.83)], [0.01, 0.018, 0.012], { k: 0.035, cut: true });
  // groove down the back over the croup
  s.tube([B(0, 1.64, -0.36), B(0, 1.635, -0.56), B(0, 1.56, -0.76), B(0, 1.44, -0.9)], [0.01, 0.022, 0.024, 0.02], { k: 0.05, cut: true });
  if (o.stallion !== false) {
    s.limb(B(0, 0.92, -0.42), B(0, 0.885, -0.2), 0.06, 0.05, { k: 0.05 });
    for (const sx of [-1, 1]) s.ell(B(sx * 0.045, 0.9, -0.56), [0.05, 0.06, 0.07], { k: 0.03 });
  }

  // head
  const hy = (yawN + (o.head.yaw ?? 0)) * D2R;
  const na = o.head.nose * D2R;
  const F: V3 = [Math.sin(hy) * Math.cos(na), -Math.sin(na), Math.cos(hy) * Math.cos(na)];
  let hx: V3 = [Math.cos(hy), 0, -Math.sin(hy)];
  let hu = cross(F, hx);
  const tl = (o.head.tilt ?? 0) * D2R;
  [hx, hu] = [add(mul(hx, Math.cos(tl)), mul(hu, Math.sin(tl))), sub(mul(hu, Math.cos(tl)), mul(hx, Math.sin(tl)))];
  const hs = o.head.size ?? 1.06;
  const HO = add(path[8].p, add(mul(path[8].u, 0.055), mul(F, -0.02)));
  const H = (a: number, x: number, c: number): V3 => add(HO, add(add(mul(F, a * hs), mul(hx, x * hs)), mul(hu, c * hs)));
  s.detail(() => horseHead(s, H, hx, hu, F, hs, o.head.open ?? 0), Math.min(0.022, (s.cell ?? 0.04) * 0.55), 0.8);
  s.limb(N(0.82, 0, 0), H(0.04, 0, -0.02), 0.1 * nw, 0.088, { k: 0.04 });
  return { B, N, H, up, fwd, dock: B(0, 1.45, -0.9), legs };
}

/** thickness of the legs; bronze horses stand on stouter bones than live ones */
const BONE = 1.16;
const across = (d: V3, z: V3): V3 => norm(sub(z, mul(d, dot(z, d))));
/** rib builder along a bone from a to b, `u` = its front */
const ribs = (a: V3, b: V3, front: V3, list: number[][]): Rib[] => {
  const u = across(norm(sub(b, a)), front);
  return list.map(([t, w, f, k]) => ({ p: lerp(a, b, t), u, w: w * BONE, t: f * BONE, b: k * BONE }));
};
function hoofAt(s: Sculpt, C: V3, d: V3, front: V3, flat: boolean) {
  const ax: V3 = flat ? [0, -1, 0] : norm(add(d, mul(across(d, front), -0.12)));
  const u = across(ax, front);
  // coronet, horn wall widening to a flat sole
  s.ring(C, 0.047, 0.013, ax, { k: 0.012 });
  loft(s, [[-0.006, 0.052, 0.05, 0.052], [0.03, 0.058, 0.062, 0.055], [0.06, 0.062, 0.074, 0.057], [0.088, 0.066, 0.086, 0.058]].map(([t, w, f, k]) => ({ p: add(C, mul(ax, t)), u, w, t: f, b: k })), { k: 0.006, per: 3 });
}
function foreleg(s: Sculpt, E: V3, K: V3, F: V3, C: V3, l: Leg, sx: number) {
  const front: V3 = [0, 0.25, 1];
  const fa = across(norm(sub(K, E)), Math.abs(l.arm ?? 0) > 55 ? [0, 1, 0.2] : front);
  loft(s, ribs(E, K, fa, [[-0.18, 0.09, 0.1, 0.12], [0.06, 0.084, 0.094, 0.108], [0.3, 0.068, 0.078, 0.082], [0.6, 0.05, 0.055, 0.056], [0.86, 0.045, 0.045, 0.047], [1.0, 0.046, 0.047, 0.045]]), { k: 0.05 });
  // extensor in front, flexor behind
  s.limb(add(lerp(E, K, 0.02), add(mul(fa, 0.045), [sx * 0.03, 0, 0])), add(lerp(E, K, 0.55), add(mul(fa, 0.028), [sx * 0.02, 0, 0])), 0.055, 0.026, { k: 0.018 });
  const dn = norm(sub(F, K));
  const fc = across(dn, Math.abs(l.can) > 100 ? [0, 0, -1] : Math.abs(l.can) > 60 ? [0, 1, 0.3] : front);
  // knee: flat front, bony back
  s.ell(K, [0.06, 0.068, 0.057], { k: 0.012, basis: [norm(cross(dn, fc)), dn, norm(cross(norm(cross(dn, fc)), dn))] });
  s.ball(add(K, mul(fc, -0.045)), 0.03, { k: 0.02 });
  loft(s, ribs(K, F, fc, [[0, 0.046, 0.04, 0.05], [0.2, 0.036, 0.033, 0.047], [0.5, 0.031, 0.029, 0.043], [0.8, 0.033, 0.03, 0.045], [1, 0.041, 0.036, 0.047]]), { k: 0.012 });
  shank(s, K, F, C, fc, l);
}
/** sinew groove, fetlock, pastern and hoof below a cannon bone */
function shank(s: Sculpt, K: V3, F: V3, C: V3, fc: V3, l: Leg) {
  const dn = norm(sub(F, K));
  const x = norm(cross(dn, fc));
  for (const q of [-1, 1]) s.tube([0.24, 0.5, 0.78].map((t) => add(lerp(K, F, t), add(mul(x, q * 0.042), mul(fc, -0.013)))), 0.008, { k: 0.012, cut: true });
  s.ball(add(F, mul(fc, -0.012)), 0.052, { k: 0.015 });
  s.ball(add(F, add(mul(fc, -0.057), mul(dn, 0.012))), 0.025, { k: 0.02 });
  const pd = norm(sub(C, F));
  const fp = across(pd, l.on ? [0, 0.3, 1] : fc);
  loft(s, ribs(F, C, fp, [[0, 0.04, 0.036, 0.04], [0.5, 0.034, 0.034, 0.034], [1, 0.043, 0.042, 0.042]]), { k: 0.012, per: 3 });
  const hd = l.on ? pd : swing(l.hoof ?? l.past);
  hoofAt(s, C, hd, l.on ? [0, 0, 1] : fp, !!l.on);
}
function hindleg(s: Sculpt, B: Steed['B'], g: number, cu: number, P: V3, S: V3, K: V3, F: V3, C: V3, l: Leg, sx: number) {
  const front: V3 = [0, 0.2, 1];
  // haunch: quadriceps down to the stifle, buttock muscle running into the gaskin
  s.limb(add(P, [sx * 0.02, 0.06, 0.02]), lerp(P, S, 0.62), 0.2 * g, 0.165, { k: 0.08 });
  s.limb(lerp(P, S, 0.4), S, 0.17, 0.112, { k: 0.06 });
  s.limb(lerp(B(sx * 0.17 * g, 1.42, -0.36), S, 0.15), lerp(P, S, 0.92), 0.09, 0.085, { k: 0.06 });
  const ga = norm(sub(K, S));
  const fg = across(ga, front);
  const but = B(sx * 0.115 * g, 1.27, -0.83);
  s.tube([but, lerp(lerp(but, K, 0.42), S, 0.12), add(lerp(S, K, 0.45), mul(fg, -0.05))], [0.095, 0.095, 0.05], { k: 0.06 });
  s.ball(add(S, mul(fg, 0.03)), 0.075, { k: 0.04 });
  // furrow between the two muscles of the thigh, fold of the flank
  s.tube([add(lerp(P, but, 0.35), [sx * 0.21 * g, 0.03, 0]), add(lerp(lerp(P, S, 0.55), but, 0.3), [sx * 0.165, -0.04, 0]), add(lerp(S, K, 0.22), add(mul(fg, -0.055), [sx * 0.1, 0, 0]))], [0.004, 0.012 * cu, 0.007], { k: 0.045, cut: true });
  s.limb(add(S, [sx * 0.01, 0.06, 0.02]), B(sx * 0.2 * g, 1.1, -0.16), 0.065, 0.03, { k: 0.08 });
  loft(s, ribs(S, K, fg, [[0.0, 0.094, 0.095, 0.115], [0.25, 0.082, 0.078, 0.108], [0.5, 0.062, 0.057, 0.082], [0.75, 0.046, 0.043, 0.056], [0.95, 0.045, 0.045, 0.05], [1.04, 0.045, 0.045, 0.05]]), { k: 0.04 });
  s.limb(add(lerp(S, K, 0.1), add(mul(fg, 0.04), [sx * 0.045, 0, 0])), add(lerp(S, K, 0.62), add(mul(fg, 0.02), [sx * 0.022, 0, 0])), 0.05, 0.022, { k: 0.018 });
  const dn = norm(sub(F, K));
  const fc = across(dn, front);
  // hock with its point and the tendon running up from it
  const pt = add(K, add(mul(fc, -0.066), mul(dn, -0.05)));
  s.ell(K, [0.057, 0.08, 0.063], { k: 0.014, basis: [norm(cross(dn, fc)), dn, norm(cross(norm(cross(dn, fc)), dn))] });
  s.limb(add(K, mul(fc, -0.02)), pt, 0.036, 0.029, { k: 0.018 });
  s.tube([pt, add(lerp(K, S, 0.28), mul(fg, -0.072)), add(lerp(K, S, 0.52), mul(fg, -0.06))], [0.022, 0.017, 0.03], { k: 0.014 });
  s.limb(pt, add(lerp(K, F, 0.4), mul(fc, -0.03)), 0.026, 0.022, { k: 0.02 });
  loft(s, ribs(K, F, fc, [[0, 0.046, 0.045, 0.05], [0.2, 0.038, 0.036, 0.048], [0.5, 0.033, 0.031, 0.046], [0.8, 0.035, 0.032, 0.048], [1, 0.043, 0.038, 0.05]]), { k: 0.012 });
  shank(s, K, F, C, fc, l);
}
function horseHead(s: Sculpt, H: Steed['H'], x: V3, u: V3, f: V3, hs: number, open: number) {
  const bs: [V3, V3, V3] = [x, u, cross(x, u)];
  const r = (v: number) => v * hs;
  // skull and face: [down the face, half width, bridge, jaw]
  loft(s, [[-0.05, 0.05, 0.03, 0.06], [0.0, 0.08, 0.07, 0.11], [0.08, 0.1, 0.092, 0.155], [0.17, 0.106, 0.096, 0.185], [0.26, 0.094, 0.09, 0.175], [0.35, 0.074, 0.082, 0.13], [0.44, 0.06, 0.074, 0.098], [0.52, 0.056, 0.068, 0.086], [0.58, 0.06, 0.06, 0.08], [0.63, 0.053, 0.042, 0.07], [0.66, 0.03, 0.015, 0.05]]
    .map(([a, w, t, b]) => ({ p: H(a, 0, 0), u, w: r(w), t: r(t), b: r(b), e: a > 0.05 && a < 0.5 ? 0.12 : 0 })), { k: 0.02 });
  for (const q of [-1, 1]) {
    // round cheek plate with its rim, bar of the jaw
    s.ell(H(0.17, q * 0.062, -0.095), [r(0.045), r(0.1), r(0.115)], { k: 0.015, basis: bs });
    s.tube([H(0.31, q * 0.045, -0.13), H(0.42, q * 0.036, -0.082), H(0.53, q * 0.034, -0.068)], r(0.022), { k: 0.015 });
    // cheekbone ridge running down from the eye
    s.tube([H(0.1, q * 0.1, 0.012), H(0.24, q * 0.098, 0.004), H(0.38, q * 0.066, 0.006), H(0.46, q * 0.056, 0.012)], [r(0.012), r(0.016), r(0.012), r(0.006)], { k: 0.012 });
    s.tube([H(0.3, q * 0.09, 0.045), H(0.4, q * 0.074, 0.04), H(0.49, q * 0.066, 0.036)], [r(0.008), r(0.016), r(0.008)], { k: 0.02, cut: true });
    // eye: socket, ball, lids; hollow above it
    s.ball(H(0.185, q * 0.112, 0.045), r(0.03), { k: 0.012, cut: true });
    s.ell(H(0.188, q * 0.092, 0.043), [r(0.022), r(0.024), r(0.03)], { k: 0.003, basis: bs });
    s.tube([H(0.142, q * 0.092, 0.05), H(0.172, q * 0.102, 0.072), H(0.212, q * 0.096, 0.068), H(0.235, q * 0.09, 0.05)], [r(0.01), r(0.015), r(0.013), r(0.007)], { k: 0.005 });
    s.tube([H(0.145, q * 0.095, 0.036), H(0.19, q * 0.105, 0.018), H(0.23, q * 0.093, 0.034)], r(0.008), { k: 0.005 });
    s.ball(H(0.1, q * 0.085, 0.085), r(0.022), { k: 0.025, cut: true });
    // flaring nostril
    s.tube([H(0.545, q * 0.05, 0.038), H(0.585, q * 0.068, 0.036), H(0.622, q * 0.062, 0.012), H(0.6, q * 0.056, -0.016)], [r(0.012), r(0.017), r(0.015), r(0.01)], { k: 0.01 });
    s.ell(H(0.592, q * 0.066, 0.008), [r(0.018), r(0.02), r(0.026)], { k: 0.005, cut: true, basis: bs });
    // mouth line
    s.tube([H(0.665, q * 0.0, -0.03), H(0.63, q * 0.05, -0.034), H(0.56, q * 0.062, -0.036), H(0.5, q * 0.06, -0.034)], r(0.007 + open * 0.01), { k: 0.004, cut: true });
    // ear: cupped, pricked
    const base = H(-0.012, q * 0.058, 0.062);
    const tip = H(-0.145, q * 0.078, 0.11);
    s.tube([base, lerp(base, tip, 0.35), lerp(base, tip, 0.7), tip], [r(0.03), r(0.034), r(0.024), r(0.006)], { k: 0.01 });
    const inn = norm(add(u, mul(x, q * 0.55)));
    s.tube([0.22, 0.5, 0.82].map((t) => add(lerp(base, tip, t), mul(inn, r(0.028)))), [r(0.015), r(0.019), r(0.007)], { k: 0.004, cut: true });
  }
  s.ell(H(0.61, 0, -0.062), [r(0.036), r(0.024), r(0.04)], { k: 0.012, basis: bs });
  s.ball(H(0.575, 0, -0.088), r(0.024), { k: 0.012 });
  if (open) s.limb(H(0.66, 0, -0.036), H(0.52, 0, -0.03), r(0.018 * open + 0.012), r(0.01), { k: 0.006, cut: true });
}

/** hair of the crest falling on side `sx`: n locks, `l` = length at t (0 withers .. 1 poll) */
export function mane(s: Sculpt, h: Steed, sx: Side, n: number, l: (t: number) => number, o: { wave?: number; r?: number; t0?: number; back?: number; seed?: number; m?: string; lift?: number } = {}) {
  const r = o.r ?? 0.03;
  const sd = o.seed ?? 1;
  s.tube([0.14, 0.34, 0.55, 0.76, 0.97].map((t) => h.N(t, 0, 1.0)), 0.026, { k: 0.02, m: o.m });
  for (let i = 0; i < n; i++) {
    const t = (o.t0 ?? 0.16) + (0.99 - (o.t0 ?? 0.16)) * (i / (n - 1));
    const L = l(t) * (0.88 + 0.24 * Math.abs(Math.sin(i * 2.7 + sd)));
    const p0 = h.N(t, 0, 1.08);
    const side = norm(sub(h.N(t, sx, 0), h.N(t, 0, 0)));
    const fall = norm(add([0, -1, 0], add(mul(norm(sub(h.N(t, 0, -1), h.N(t, 0, 1))), 0.35), mul(norm(sub(h.N(Math.max(0, t - 0.1), 0, 0), h.N(Math.min(1, t + 0.1), 0, 0))), o.back ?? 0.35))));
    const m = 6;
    const pts: V3[] = [p0];
    const along = norm(sub(h.N(Math.min(1, t + 0.1), 0, 0), h.N(Math.max(0, t - 0.1), 0, 0)));
    let p = add(p0, add(mul(side, 0.045), [0, 0.012 + (o.lift ?? 0), 0]));
    for (let k = 1; k <= m; k++) {
      const c = add(p, mul(along, (o.wave ?? 0.03) * Math.sin(k * 1.35 + i * 0.9 + sd)));
      const v = s.probe(c);
      // resting on the neck, never pulled in from far
      const e = v < 0.06 ? cling(s, add(c, mul(side, v < 0 ? 0.05 : 0)), 0.01) : c;
      pts.push(len(sub(e, c)) < 0.12 ? e : c);
      p = add(k > 1 ? lerp(p, pts[k], 0.8) : p, add(mul(fall, L / m), mul(side, k < 3 ? 0.02 : 0)));
    }
    s.tube(spline(pts, 2), val([r * 0.8, r * 1.05, r * 1.1, r, r * 0.85, r * 0.6, r * 0.2], 2), { k: 0.006, m: o.m });
  }
}
/** tuft falling over the brow */
export function forelock(s: Sculpt, h: Steed, n = 6, l = 0.24, o: { m?: string; sweep?: number } = {}) {
  for (let i = 0; i < n; i++) {
    const q = (i - (n - 1) / 2) / ((n - 1) / 2);
    const L = l * (0.8 + 0.3 * Math.abs(Math.sin(i * 2.1)));
    s.tube(spline([h.H(-0.05, q * 0.02, 0.07), h.H(0.0, q * 0.035, 0.112), h.H(L * 0.5, q * 0.05 + (o.sweep ?? 0) * 0.4, 0.112), h.H(L, q * 0.055 + (o.sweep ?? 0), 0.1)], 3), val([0.016, 0.022, 0.019, 0.005], 3), { k: 0.006, m: o.m });
  }
}

// ------------------------------------------------------------------ harness
interface TackOpt {
  /** points in the horse's frame the two reins run to */
  hand: V3; m?: string;
  /** double bridle: curb shanks with a chain and a second pair of reins */
  curb?: boolean; single?: boolean; plain?: boolean; sag?: number; r?: number;
}
/** headstall, bit and reins */
export function bridle(s: Sculpt, h: Steed, o: TackOpt) {
  const { H } = h;
  const m = o.m;
  s.detail(() => {
    const w = 0.014;
    for (const q of [-1, 1]) {
      strap(s, [H(-0.03, q * 0.04, 0.085), H(0.03, q * 0.1, 0.03), H(0.16, q * 0.12, -0.03), H(0.34, q * 0.09, -0.03), H(0.5, q * 0.07, -0.03)], w, { m });
      strap(s, [H(0.03, q * 0.1, 0.03), H(0.06, q * 0.11, -0.08), H(0.09, q * 0.06, -0.19), H(0.09, 0, -0.21)], w * 0.8, { m });
      s.ring(H(0.52, q * 0.068, -0.032), 0.024, 0.0095, sub(H(0, 1, 0), H(0, 0, 0)), { k: 0.004, m });
      s.ell(H(0.045, q * 0.112, 0.03), [0.022, 0.022, 0.022], { k: 0.004, m });
      if (o.curb) {
        s.tube([H(0.52, q * 0.074, -0.03), H(0.58, q * 0.08, -0.085), H(0.68, q * 0.076, -0.13)], 0.011, { k: 0.004, m });
        s.ball(H(0.52, q * 0.08, -0.03), 0.023, { k: 0.004, m });
      }
    }
    strap(s, [H(0.045, -0.11, 0.03), H(0.055, -0.06, 0.1), H(0.055, 0, 0.115), H(0.055, 0.06, 0.1), H(0.045, 0.11, 0.03)], w, { m });
    strap(s, [H(0.36, 0, -0.14), H(0.37, 0.07, -0.06), H(0.375, 0.07, 0.04), H(0.375, 0, 0.09), H(0.375, -0.07, 0.04), H(0.37, -0.07, -0.06), H(0.36, 0, -0.14)], w * 1.1, { m });
    if (o.curb) s.tube([H(0.68, 0.076, -0.13), H(0.7, 0, -0.15), H(0.68, -0.076, -0.13)], 0.009, { k: 0.004, m });
    if (o.plain) return;
    for (const q of [-1, 1]) for (const c of o.curb && !o.single ? [0, 1] : [0]) {
      const a = c ? H(0.68, q * 0.076, -0.13) : H(0.525, q * 0.075, -0.05);
      const b = add(o.hand, [q * 0.03, c * 0.02, 0]);
      const side = norm(sub(H(0, q, 0), H(0, 0, 0)));
      const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => add(lerp(a, b, t), add([0, -(o.sag ?? 0.08) * (1 + c * 0.5) * Math.sin(t * Math.PI), 0], mul(side, 0.12 * Math.sin(t * Math.PI)))));
      const p = spline(pts, 5).map((v) => (s.probe(v) < 0.012 ? cling(s, v, 0.012) : v));
      s.tube(p, o.r ?? 0.0115, { k: 0.004, m });
    }
  }, Math.min(0.02, (s.cell ?? 0.04) * 0.5), 0.8);
}
/** cloth over the back between z0 (rear) and z1 (front), its lower edge at height y; returns each side's grid, rows from the spine down */
export function saddleCloth(s: Sculpt, h: Steed, z0: number, z1: number, y: number, o: DrapeOpt & { round?: number; drop?: number } = {}): V3[][][] {
  return [-1, 1].map((sx) => {
    const zs = Array.from({ length: 9 }, (_, i) => z0 + ((z1 - z0) * i) / 8);
    const row = (x: number, yy: number, e = 0) => zs.map((z, i) => h.B(sx * x, yy + e * ((o.round ?? 0) * Math.abs(i / 4 - 1) ** 3 - (o.drop ?? 0) * (1 - i / 8)), z));
    const r = [row(0, 1.66), row(0.16, 1.6), row(0.31, 1.38), row(0.36, (1.38 + y) / 2 - 0.02, 0.5), row(0.36, y, 1)];
    return drape(s, r, { folds: 4, amp: 0.008, top: 0.1, thick: 0.03, fall: 0.35, cols: 25, rows: 16, seed: 2, ...o });
  });
}
/** tassels or a cut fringe along the points `e`, hanging `l` along d */
const fringe = (s: Sculpt, e: V3[], d: V3, l: number, r = 0.012, step = 1) => e.forEach((p, i) => i % step === 0 && s.limb(add(p, mul(d, -0.012)), add(p, mul(d, l * (0.94 + 0.12 * Math.sin(i * 3.1)))), r, r * 0.85, { k: 0.003 }));
/** raised border along pts */
export const piping = (s: Sculpt, pts: V3[], r = 0.012, m?: string) => s.tube(pts, r, { k: 0.004, m });
/** stirrup iron under the boot at F, foot direction d */
export function stirrup(s: Sculpt, F: V3, d: V3, top: V3 | null) {
  const x = norm(cross([0, 1, 0], d));
  const c = add(F, add(mul(d, 0.075), [0, -0.09, 0]));
  s.slab(c, [0.13, 0.018, 0.055], 0.007, { k: 0.004, basis: [x, norm(cross(d, x)), d] });
  s.tube(spline([add(c, mul(x, 0.062)), add(c, add(mul(x, 0.066), [0, 0.09, 0])), add(c, [0, 0.175, 0]), add(c, add(mul(x, -0.066), [0, 0.09, 0])), add(c, mul(x, -0.062))], 3), 0.0105, { k: 0.004 });
  if (top) s.limb(add(c, [0, 0.175, 0]), top, 0.012, 0.014, { k: 0.004 });
}

// ------------------------------------------------------------------ the rider
/** H head frame, T torso frame from the pelvis (own left, up, front), Q horse frame to rider frame, f on the head, p small props */
interface Ctx { s: Sculpt; j: Joints; H: Pt; T: Pt; Q: (v: V3) => V3; f: (fn: () => void) => void; p: (fn: () => void) => void; W: (v: V3) => V3 }
type Pt = (x: number, y: number, z: number) => V3;
/** human astride: `seat` in the horse's frame under the pelvis; `cell` and all joints in the rider's own scale */
export function rider(s: Sculpt, seat: V3, scale: number, o: HumanOpt, dress: (c: Ctx) => void, cell = 0.0185): Ctx {
  const pos = add(seat, [0, -0.86 * scale, 0]);
  let c!: Ctx;
  s.at({ pos, scale }, () => s.detail(() => {
    const hs = o.headScale ?? 1.06;
    const j = human(s, {
      pelvis: [0, 0.96, 0], footL: [0.33, 0.2, 0.2], footR: [-0.33, 0.2, 0.2], kneeL: [0.55, 0.1, 1], kneeR: [-0.55, 0.1, 1], toes: 16, level: 0.7,
      handL: [0.05, 1.16, 0.32], elbowL: [0.8, -0.5, -0.35], dress: 'nude', muscle: 0, ...o, headScale: hs,
    });
    const HX = norm(cross(j.headUp, j.look));
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
    const Y = cross(Z, X);
    c = {
      s, j,
      H: (x, y, z) => add(j.head, add(add(mul(HX, x), mul(j.headUp, y)), mul(j.look, z))),
      T: (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z))),
      Q: (v) => mul(sub(v, pos), 1 / scale), W: (v) => add(mul(v, scale), pos),
      f: (fn) => s.detail(() => s.at({ pos: mul(j.head, 1 - hs), scale: hs }, fn), 0.0105 * s.scale, 0.6),
      p: (fn) => s.detail(fn, 0.014 * s.scale, 0.7),
    };
    dress(c);
  }, cell * scale * s.scale));
  return c;
}
/** closed cloth round a path of centres: sleeves, trouser legs, coat bodies */
export function around(s: Sculpt, path: V3[], radii: Array<number | [number, number]>, o: DrapeOpt = {}, front: V3 = [0, 0, 1]) {
  const rails = path.map((p, i) => {
    const d = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const f0 = sub(front, mul(d, dot(front, d)));
    const F = norm(len(f0) < 0.1 ? sub(X1, mul(d, d[0])) : f0);
    const S = cross(d, F);
    const R = radii[i];
    const [rx, rz] = typeof R === 'number' ? [R, R] : R;
    return Array.from({ length: 12 }, (_, k): V3 => add(p, add(mul(S, -Math.sin((k / 6) * Math.PI) * rx), mul(F, Math.cos((k / 6) * Math.PI) * rz))));
  });
  return drape(s, rails, { closed: true, folds: 7, amp: 0.01, thick: 0.03, ...o });
}
const armOf = (j: Joints, sg: Side): [V3, V3, V3] => (sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]);
export const legOf = (j: Joints, sg: Side): [V3, V3] => (sg > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR]);
/** 0 shoulder .. 1 elbow .. 2 wrist */
const onArm = (j: Joints, sg: Side, t: number): V3 => {
  const [S, E, A] = armOf(j, sg);
  return t < 1 ? lerp(S, E, t) : lerp(E, A, t - 1);
};
/** sleeve to the wrist, creased at the elbow, with a turned-back cuff of depth `cuff` (0 none) and radius rc */
export function sleeve(c: Ctx, sg: Side, r: number, o: { cuff?: number; rc?: number; end?: number; folds?: number; amp?: number } = {}) {
  const { s, j } = c;
  const e = o.end ?? 1.9;
  around(s, [0.02, 0.35, 0.72, 1, 1.25, e].map((t) => onArm(j, sg, t)), [r * 1.05, r * 1.02, r * 0.98, r, r * 0.92, r * 0.8], { folds: o.folds ?? 6, amp: o.amp ?? 0.011, top: 0.6, seed: 3 + sg, fall: 0.3 });
  const [S, E, A] = armOf(j, sg);
  // cloth creased across the arm
  const am = o.amp ?? 0.011;
  s.limb(onArm(j, sg, 0.3), onArm(j, sg, 0.92), r * 1.04, r * 0.98, { k: 0.02, wrinkle: { n: 5, amp: am * 0.9, phase: sg } });
  s.limb(onArm(j, sg, 1.08), onArm(j, sg, e - 0.12), r * 0.97, r * 0.84, { k: 0.02, wrinkle: { n: 5, amp: am * 0.8, phase: sg + 2 } });
  const ax = norm(sub(A, E));
  const inn = norm(sub(lerp(S, A, 0.5), E));
  // creases gathered in the bend of the arm
  for (let i = 0; i < 3; i++) s.ring(add(lerp(E, lerp(S, A, 0.5), 0.12 + 0.05 * i), mul(ax, (i - 1) * 0.03)), r * 0.86, 0.012, norm(add(ax, mul(norm(sub(E, S)), 0.8 - i * 0.6))), { k: 0.012 });
  s.ball(add(E, mul(inn, -0.012)), r * 0.86, { k: 0.02 });
  if (o.cuff) {
    const a = onArm(j, sg, e - o.cuff);
    const b = onArm(j, sg, e);
    const rc = o.rc ?? r * 1.25;
    s.limb(a, b, rc * 0.94, rc, { k: 0.004 });
    s.ring(a, rc * 0.95, 0.009, ax, { k: 0.004 });
    s.ring(b, rc * 0.97, 0.01, ax, { k: 0.004 });
    s.drum(add(b, mul(ax, rc * 0.45)), add(b, mul(ax, rc * 1.3)), rc * 1.3, { k: 0.004, cut: true });
  }
}
/** body of a coat or tunic from the collar to the waist */
export function bodice(c: Ctx, w: number, waist: number, o: DrapeOpt & { deep?: number; y?: number } = {}) {
  const ring = (y: number, rx: number, rz: number, z = 0) => hoop([0, 0, 0], rx, rz).map((q) => c.T(q[0], y, q[2] + z));
  const d = o.deep ?? 0.76;
  return drape(c.s, [ring(0.565, 0.07, 0.066, -0.01), ring(0.5, w * 0.94, w * 0.56), ring(0.4, w, w * d, 0.008), ring(0.26, (w + waist) / 2 + 0.006, ((w + waist) / 2) * d * 1.04, 0.004), ring(o.y ?? 0.1, waist, waist * 0.88)], { closed: true, folds: 9, amp: 0.006, top: 0.3, thick: 0.03, seed: 4, fall: 0.4, ...o });
}
/** one half of a coat's skirts: off the waist, over the thigh, down the horse's side and back over its loins */
/** pulls in the cloth of the trunk, slanting from the arm holes and bunching above the belt */
export function creases(c: Ctx, y: number, r = 0.013) {
  const { s, T } = c;
  for (const q of [-1, 1]) for (const [x0, y0, x1, y1] of [[0.04, 0.16, 0.17, 0.27], [0.03, 0.09, 0.18, 0.17], [0.08, 0.05, 0.19, 0.09], [0.1, 0.46, 0.19, 0.36]]) for (const f of [1, -1]) {
    const P = (u: number): V3 => { const x = x0 + (x1 - x0) * u; return cling(s, T(q * x, y + y0 + (y1 - y0) * u - 0.02 * Math.sin(u * 3), f * Math.sqrt(Math.max(0, 0.047 - x * x))), -0.001); };
    s.tube([P(0), P(0.33), P(0.66), P(1)], [r * 0.5, r, r, r * 0.4], { k: 0.02 });
  }
}
export function skirt(c: Ctx, sg: Side, o: DrapeOpt & { y?: number; knee?: number; side?: number; back?: number; w?: number; a0?: number; behind?: number } = {}) {
  const { s, j, T } = c;
  const [K] = legOf(j, sg);
  const P = T(sg * 0.09, 0, 0);
  const kn = o.knee ?? 0.8;
  const sd = o.side ?? 0.3;
  const bk = o.back ?? 0.35;
  const w = o.w ?? 0.15;
  const arc = (y: number, r: number, rz: number) => [o.a0 ?? 12, 60, 110, 178].map((a) => T(sg * Math.sin(a * D2R) * r, y, Math.cos(a * D2R) * rz));
  const th = (t: number, x: number, y: number, z = 0) => add(lerp(P, K, t), [sg * x, y, z]);
  const y = o.y ?? 0.11;
  return drape(s, [
    arc(y, w, w * 0.88), arc(y - 0.1, w + 0.05, w + 0.04),
    [th(kn * 0.55, -0.02, 0.12), th(kn * 0.5, 0.14, 0.0), add(P, [sg * 0.22, -sd * 0.45, -0.14]), T(sg * 0.02, -0.02, -bk * 0.7)],
    [th(kn, -0.03, 0.1), th(kn * 0.92, 0.13, -0.1), add(P, [sg * 0.26, -sd, -0.17 - (o.behind ?? 0) * 0.5]), T(sg * 0.02, -0.05, -bk)],
  ], { folds: 6, amp: 0.026, top: 0.2, thick: 0.032, fall: 0.55, hem: 0.012, seed: 3 + sg, ...o });
}
/** riding boot to fraction t of the shin with a stiff top flaring to r1, heel, sole and spur */
export function boot(c: Ctx, sg: Side, t: number, r0: number, r1: number, o: { wrinkle?: number; spur?: boolean; top?: number } = {}) {
  const { s, j } = c;
  const [K, F] = legOf(j, sg);
  const sh = norm(sub(K, F));
  const at = (u: number) => lerp(F, K, u);
  s.limb(at(0.02), at(0.5), r0, (r0 + r1) / 2 + 0.008, { k: 0.012, wrinkle: { n: 5, amp: o.wrinkle ?? 0.004, phase: sg } });
  s.limb(at(0.45), at(t), (r0 + r1) / 2 + 0.006, r1, { k: 0.012, wrinkle: { n: 3, amp: (o.wrinkle ?? 0.004) * 0.6, phase: sg + 1 } });
  s.ring(at(t), r1 * 0.98, o.top ?? 0.011, sh, { k: 0.006 });
  // foot
  const d0: V3 = [sg * 0.27, 0, 0.963];
  const d = norm(sub(d0, mul(sh, dot(d0, sh) * 0.3)));
  const x = norm(cross([0, 1, 0], d));
  const u = cross(d, x);
  const P = (a: number, b: number, e = 0): V3 => add(F, add(add(mul(d, a), mul(u, b)), mul(x, e)));
  loft(s, [[-0.055, 0.03, 0.035, 0.05], [-0.01, 0.045, 0.06, 0.068], [0.06, 0.05, 0.035, 0.068], [0.13, 0.052, 0.005, 0.068], [0.19, 0.04, -0.018, 0.066], [0.215, 0.022, -0.035, 0.062]].map(([a, w, tt, b]) => ({ p: P(a, 0), u, w, t: tt, b })), { k: 0.014, per: 3 });
  s.slab(P(0.075, -0.076), [0.088, 0.013, 0.28], 0.005, { k: 0.004, basis: [x, u, d] });
  s.slab(P(-0.035, -0.09), [0.066, 0.034, 0.06], 0.008, { k: 0.004, basis: [x, u, d] });
  if (o.spur !== false) {
    s.tube([P(0.0, 0.0, 0.05), P(-0.055, -0.004, 0.034), P(-0.068, -0.004, 0), P(-0.055, -0.004, -0.034), P(0.0, 0.0, -0.05)], 0.0095, { k: 0.004 });
    s.limb(P(-0.068, -0.004), P(-0.115, 0.004), 0.0095, 0.009, { k: 0.003 });
    s.drum(P(-0.118, 0.004, 0.006), P(-0.118, 0.004, -0.006), 0.026, { k: 0.002 });
  }
  return { d, P };
}
/** sash or belt wound round the waist in `n` strands */
export function sash(c: Ctx, y: number, r: number, n = 3, w = 0.026, tilt = 0) {
  for (let i = 0; i < n; i++) c.s.tube(spline(Array.from({ length: 17 }, (_, k): V3 => {
    const a = (k / 16) * 6.2832;
    return c.T(Math.sin(a) * r, y + (i - (n - 1) / 2) * w * 1.35 + tilt * Math.sin(a) + 0.008 * Math.sin(a * 3 + i * 2), Math.cos(a) * r * 0.9);
  }), 2), w, { k: 0.008, folds: { n: 4, amp: 0.004, twist: 1 } });
}
/** straight-sided blade or scabbard, w wide, between a and b */
function bar(s: Sculpt, a: V3, b: V3, w: number, t: number, side: V3) {
  const d = norm(sub(b, a));
  const S = across(d, side);
  s.slab(lerp(a, b, 0.5), [w, len(sub(b, a)), t], t * 0.4, { k: 0.003, basis: [S, d, cross(S, d)] });
}
/** sword at the hip: grip g, scabbard along d */
export function hanger(s: Sculpt, g: V3, d0: V3, L: number, side: V3, o: { basket?: boolean; w?: number } = {}) {
  const d = norm(d0);
  const S = across(d, side);
  s.ball(add(g, mul(d, -0.09)), 0.021, { k: 0.004 });
  s.limb(add(g, mul(d, -0.08)), add(g, mul(d, 0.05)), 0.0155, 0.0165, { k: 0.004 });
  s.tube([add(g, add(mul(d, 0.045), mul(S, -0.07))), add(g, mul(d, 0.055)), add(g, add(mul(d, 0.045), mul(S, 0.07)))], [0.013, 0.018, 0.013], { k: 0.004 });
  if (o.basket) s.tube(spline([add(g, add(mul(d, 0.045), mul(S, 0.07))), add(g, add(mul(d, -0.02), mul(S, 0.075))), add(g, mul(d, -0.088))], 3), 0.0095, { k: 0.004 });
  bar(s, add(g, mul(d, 0.06)), add(g, mul(d, L)), o.w ?? 0.042, 0.026, S);
  s.ball(add(g, mul(d, L)), 0.02, { k: 0.006 });
}
/** ostrich feather curling along pts */
function plume(s: Sculpt, pts: V3[], w = 0.03) {
  const c = spline(pts, 5);
  s.tube(c, c.map((_, i) => w * (0.45 + 0.6 * Math.sin(Math.min(1, (i / (c.length - 1)) * 1.15) * 2.7))), { k: 0.004, folds: { n: 3, amp: w * 0.12, twist: 1 } });
  c.forEach((p, i) => {
    if (i % 2 || i < 1) return;
    const d = norm(sub(c[Math.min(c.length - 1, i + 1)], c[i - 1]));
    const q = norm(cross(d, [0.3, 0.2, 1]));
    for (const sg of [-1, 1]) s.tube([add(p, mul(q, sg * w * 0.4)), add(p, add(mul(q, sg * w * 0.95), mul(d, w * 0.55))), add(p, add(mul(q, sg * w), mul(d, w * 1.15)))], [w * 0.42, w * 0.36, w * 0.22], { k: 0.007 });
  });
}

// ------------------------------------------------------------------ masonry and ornament
/** profile [z, y] pulled along x from x0 to x1 */
function extrude(s: Sculpt, poly: O2, x0: number, x1: number, m?: string) {
  s.at({ rz: 90 }, () => { const o = poly.map(([z, y]): [number, number] => [y, z]); s.frustum(o, o, -x1, -x0, m); });
}
/** courses of a moulding round an outline: [grow at the bottom, y0, grow at the top, y1] */
export const courses = (s: Sculpt, out: (g: number) => O2, list: number[][], m?: string) => list.forEach(([g0, y0, g1, y1]) => s.frustum(out(g0), out(g1), y0, y1, m));
export const rect = (w: number, d: number, cz = 0) => (g: number): O2 => [[-w - g, cz - d - g], [w + g, cz - d - g], [w + g, cz + d + g], [-w - g, cz + d + g]];
const cut = (w: number, d: number, c: number) => (g: number): O2 => {
  const [W, Q, C] = [w + g, d + g, c + g * 0.59];
  return [[-W + C, -Q], [W - C, -Q], [W, -Q + C], [W, Q - C], [W - C, Q], [-W + C, Q], [-W, Q - C], [-W, -Q + C]];
};
/** rectangle with round corners of radius r */
const rounded = (w: number, d: number, r: number, n = 6) => (g: number): O2 => {
  const o: O2 = [];
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= n; i++) {
    const a = (a0 + (90 * i) / n) * D2R;
    o.push([sx * (w - r) + Math.cos(a) * (r + g), sz * (d - r) + Math.sin(a) * (r + g)]);
  }
  return o;
};
/** closed path at height y along an outline, cut into pieces of about `step` */
export function along(o: O2, y: number, step: number): Array<{ p: V3; n: V3; t: V3 }> {
  const res: Array<{ p: V3; n: V3; t: V3 }> = [];
  let area = 0;
  o.forEach(([x, z], i) => { const [X, Z] = o[(i + 1) % o.length]; area += x * Z - X * z; });
  let left = 0;
  o.forEach(([x, z], i) => {
    const [X, Z] = o[(i + 1) % o.length];
    const L = Math.hypot(X - x, Z - z);
    const t: V3 = [(X - x) / L, 0, (Z - z) / L];
    const n: V3 = area > 0 ? [t[2], 0, -t[0]] : [-t[2], 0, t[0]];
    let u = left;
    for (; u < L; u += step) res.push({ p: [x + t[0] * u, y, z + t[2] * u], n, t });
    left = u - L;
  });
  return res;
}
/** garland of overlapping leaves with fruit, radius r, along pts */
export function garland(s: Sculpt, pts: V3[], r: number, o: { m?: string; per?: number; ends?: number; ribbon?: boolean } = {}) {
  const c = spline(pts, o.per ?? 4);
  const N = c.length - 1;
  const R = (i: number) => r * ((o.ends ?? 0.55) + (1 - (o.ends ?? 0.55)) * Math.sin((i / N) * Math.PI));
  s.tube(c, c.map((_, i) => R(i) * 0.82), { m: o.m, k: r * 0.1 });
  for (let i = 0; i < N; i++) {
    const d = norm(sub(c[i + 1], c[i]));
    const x = norm(cross(d, Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]));
    const y = cross(d, x);
    const L = len(sub(c[i + 1], c[i]));
    for (let k = 0; k < 5; k++) {
      const a = (k + (i % 2) * 0.5) * 1.2566;
      const n = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
      const q = norm(add(d, mul(n, 0.35)));
      s.ell(add(lerp(c[i], c[i + 1], 0.5), mul(n, R(i) * 0.84)), [R(i) * 0.42, Math.max(L * 0.75, r * 0.55), r * 0.2], { m: o.m, k: r * 0.04, basis: [cross(q, n), q, norm(cross(cross(q, n), q))] });
    }
  }
}
/** scroll: a band winding in on itself in the plane (x, y) at p, radius r, turning `t` ways */
export function volute(s: Sculpt, p: V3, x: V3, y: V3, r: number, sg: number, w = 0.02, o: { m?: string; turns?: number; a0?: number } = {}) {
  const n = 18;
  s.tube(Array.from({ length: n }, (_, i): V3 => {
    const t = i / (n - 1);
    const a = (o.a0 ?? 0) + sg * t * (o.turns ?? 1.5) * 6.2832;
    const q = r * (1 - t * 0.85);
    return add(p, add(mul(x, Math.cos(a) * q), mul(y, Math.sin(a) * q)));
  }), Array.from({ length: n }, (_, i) => w * (1 - 0.45 * (i / n))), { m: o.m, k: w * 0.3 });
}
/** arched royal crown, foot at p, width 2r */
function crown(s: Sculpt, p: V3, r: number, m?: string) {
  s.ring(p, r * 0.8, r * 0.16, [0, 1, 0], { m, k: r * 0.05 });
  s.ring(add(p, [0, r * 0.24, 0]), r * 0.84, r * 0.09, [0, 1, 0], { m, k: r * 0.05 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.2832;
    const e = (R: number, y: number): V3 => add(p, [Math.sin(a) * R * r, y * r, Math.cos(a) * R * r]);
    s.tube([e(0.84, 0.25), e(1.15, 0.65), e(0.95, 1.1), e(0.35, 1.3), e(0, 1.22)], [r * 0.09, r * 0.12, r * 0.12, r * 0.1, r * 0.1], { m, k: r * 0.03 });
    s.ball(e(0.95, 0.42), r * 0.13, { m, k: r * 0.03 });
  }
  s.ball(add(p, [0, r * 1.42, 0]), r * 0.2, { m, k: r * 0.04 });
}
/** crescent on a stub, horns pointing along y, spanning 2r */
function crescent(s: Sculpt, p: V3, y: V3, x: V3, r: number, m?: string) {
  s.tube(Array.from({ length: 9 }, (_, i): V3 => {
    const a = (-120 + (240 * i) / 8) * D2R;
    return add(p, add(mul(x, Math.sin(a) * r), mul(y, (1 - Math.cos(a)) * r)));
  }), Array.from({ length: 9 }, (_, i) => r * (0.06 + 0.22 * Math.sin((i / 8) * Math.PI))), { m, k: r * 0.05 });
}
/** ellipse of points round c in the plane x, y */
const oval = (c: V3, x: V3, y: V3, a: number, b: number, n = 24): V3[] => Array.from({ length: n + 1 }, (_, i) => add(c, add(mul(x, Math.cos((i / n) * 6.2832) * a), mul(y, Math.sin((i / n) * 6.2832) * b))));
const Y1: V3 = [0, 1, 0];
const Z1: V3 = [0, 0, 1];
/** small draped woman of a relief group; `seat` = height of the pelvis when she sits */
function nymph(s: Sculpt, pos: V3, ry: number, scale: number, o: HumanOpt) {
  s.at({ pos, ry, scale }, () => s.piece(() => {
    const j = human(s, { female: true, dress: 'gown', hair: 'bun', girth: 1.05, headScale: 1.1, ...o });
    // mantle rolled round the hips
    s.tube([add(j.pelvis, [-0.17, 0.06, 0.06]), add(j.pelvis, [0, 0.0, 0.18]), add(j.pelvis, [0.18, 0.08, 0.05]), add(j.pelvis, [0.12, 0.1, -0.14])], 0.045, { k: 0.02, folds: { n: 4, amp: 0.01, twist: 2 } });
  }, 0.02));
}
/** raised letters on Fernkorn's bronze */
const GOTHIC = { face: 'textura', depth: 0.012 } as const, CAPS = { depth: 0.014, fat: 0.014 }, INK = '#7d9a8c';
/** Fernkorn's battle cartouche on the socle: broken pediment with an urn and a crown, women at its sides, name on a tablet */
function battle(s: Sculpt, corner: boolean, lines: Array<[string, number, number, number?]>) {
  const g = corner ? 0.72 : 1;
  const tab = foils(corner ? [[-0.11, 0.04, 0.17], [0.11, 0.04, 0.17], [0, 0.08, 0.17], [0, -0.05, 0.21]] : [[-0.2, 0.02, 0.18], [0.2, 0.02, 0.18], [0, 0.05, 0.19], [0, -0.03, 0.22], [-0.1, 0, 0.2], [0.1, 0, 0.2]]);
  s.at({ pos: [0, 0.64, 0] }, () => {
    plate(s, tab.map(([x, y]): P2 => [x * 1.22, y * 1.2]), 0, 0.17, { far: true });
    moulding(s, tab, 0.17, [[0.045, 0], [0.045, 0.03], [0.034, 0.042], [0.02, 0.04], [0.012, 0.026], [0, 0.024], [-0.008, 0.012], [-0.014, 0]]);
    inscribe(s, lines, 0.17, INK, GOTHIC);
  });
  for (const q of [-1, 1]) {
    const arch = curve([[0.46, 0.66], [0.6, 0.76], [0.69, 0.92], [0.61, 1.1], [0.4, 1.22], [0.13, 1.27]].map(([x, y]): V3 => [q * x * g, y, 0]), 6).map(([x, y]): P2 => [x, y]);
    moulding(s, arch, 0.02, [[0.075, 0], [0.075, 0.12], [0.062, 0.15], [0.034, 0.152], [0.026, 0.13], [-0.012, 0.13], [-0.018, 0.158], [-0.05, 0.158], [-0.06, 0.13], [-0.075, 0.1], [-0.075, 0]]);
    scroll(s, [q * 0.45 * g, 0.77, 0.1], X1, Y1, 0.11, q, { w: 0.06, a0: q > 0 ? -1.2 : Math.PI + 1.2, deep: 1.6 });
    // capitals and tapering pilasters
    for (const [w, y, h, d] of [[0.44, 0.58, 0.035, 0.32], [0.4, 0.55, 0.03, 0.28], [0.34, 0.52, 0.04, 0.24]]) s.block([q * 0.66 * g, y, 0.1], [w * g, h, d]);
    s.at({ pos: [q * 0.66 * g, 0, 0.1] }, () => {
      s.frustum([[-0.06, -0.1], [0.06, -0.1], [0.06, 0.05], [-0.06, 0.05]], [[-0.12, -0.1], [0.12, -0.1], [0.12, 0.1], [-0.12, 0.1]], 0.06, 0.5);
      for (const x of [-0.06, 0, 0.06]) cable(s, [[x * 0.5, 0.08, 0.056], [x, 0.48, 0.104]], (t) => 0.008 + 0.01 * t, { n: 6 });
      boss(s, [0, 0.06, 0.05], X1, Y1, Z1, [0.07, 0.05, 0.05]);
    });
    if (corner)
      nymph(s, [q * 0.52, 0.6, 0.14], q * 38, 0.5, {
        footL: [0.08, 0.07, q > 0 ? 0.08 : -0.02], footR: [-0.08, 0.07, q > 0 ? -0.02 : 0.08], twist: -q * 16, side: -q * 4, head: { yaw: -q * 24, tilt: q * 6 },
        ...(q > 0 ? { handR: [-0.42, 1.44, 0.16] as V3, elbowR: [-0.6, 0.2, -0.6] as V3, handL: [0.24, 0.96, 0.08] as V3, elbowL: [1, 0, -0.6] as V3 } : { handL: [0.42, 1.44, 0.16] as V3, elbowL: [0.6, 0.2, -0.6] as V3, handR: [-0.24, 0.96, 0.08] as V3, elbowR: [-1, 0, -0.6] as V3 }),
      });
    else
      nymph(s, [q * 0.6, 0.6, 0.16], q * 48, 0.54, {
        pelvis: [0, 0.88, -0.06], footL: [0.12, 0.12, 0.34], footR: [-0.12, 0.1, 0.24], kneeL: [0.1, 0.4, 1], kneeR: [-0.1, 0.4, 1], lean: 12, head: { yaw: -q * 10, pitch: 10 },
        ...(q > 0 ? { handL: [0.12, 0.88, 0.42] as V3, handR: [-0.36, 0.98, 0.1] as V3 } : { handR: [-0.12, 0.88, 0.42] as V3, handL: [0.36, 0.98, 0.1] as V3 }),
      });
  }
  // urn between handles of scrollwork, crown on its bracket
  turned(s, [0, 0.9, 0.13], [[0, 0], [0.05, 0.02], [0.035, 0.07], [0.09, 0.14], [0.14, 0.26], [0.145, 0.36], [0.11, 0.45], [0.06, 0.5], [0.075, 0.53], [0.05, 0.55]], 20, {}, 0.8);
  for (let i = -2; i <= 2; i++) leaf(s, [Math.sin(i * 0.5) * 0.06, 0.99, 0.13 + Math.cos(i * 0.5) * 0.05], norm([Math.sin(i * 0.5) * 0.4, 1, Math.cos(i * 0.5) * 0.36]), norm([Math.sin(i * 0.5), -0.3, Math.cos(i * 0.5)]), 0.2, 0.034, { fine: true, lift: -0.18 });
  for (const q of [-1, 1]) {
    cable(s, curve([[q * 0.05, 0.86, 0.16], [q * 0.13, 0.95, 0.18], [q * 0.2, 1.14, 0.17], [q * 0.18, 1.34, 0.17]], 6), (t) => 0.03 - 0.008 * t, { up: Z1 });
    scroll(s, [q * 0.115, 1.35, 0.17], X1, Y1, 0.065, q, { w: 0.032, a0: q > 0 ? 0 : Math.PI });
  }
  turned(s, [0, 1.44, 0.09], [[0.05, 0], [0.07, 0.04], [0.13, 0.08], [0.15, 0.09], [0.15, 0.12], [0, 0.12]], 20);
  turned(s, [0, 0.9, 0.12], [[0.05, 0], [0.12, 0.3], [0.05, 0.5], [0.12, 0.66]], 6, { far: true }, 0.8);
  closedCrown(s, [0, 1.56, 0.12], 0.15);
  // foot of the cartouche
  plate(s, twin([[0, 0.5], [0.24, 0.46], [0.2, 0.3], [0.26, 0.16], [0.16, 0.03], [0, 0.0]]), 0, 0.17, { far: true });
  for (const q of [-1, 1]) {
    scroll(s, [q * 0.2, 0.4, 0.19], X1, Y1, 0.075, -q, { w: 0.036, a0: q > 0 ? 1.6 : 1.55, lead: curve([[q * 0.02, 0.04, 0.17], [q * 0.12, 0.12, 0.19], [q * 0.13, 0.26, 0.19]], 5) });
    leaf(s, [0, 0.12, 0.18], norm([q * 0.6, 1, 0]), Z1, 0.2, 0.035, { fine: true });
  }
  for (const a of [-0.35, 0, 0.35]) leaf(s, [0, 0.1, 0.19], [Math.sin(a), Math.cos(a), 0], Z1, 0.26, 0.04, { fine: true });
  boss(s, [0, 0.1, 0.18], X1, Y1, Z1, [0.05, 0.05, 0.05]);
  if (!corner) for (const q of [-1, 1]) {
    // captured flags gathered to both sides, lances sticking out
    for (const [x, y] of [[1.4, 0.52], [1.32, 0.34], [1.45, 0.24]]) {
      const d = norm([q * (x - 0.2), y - 0.28, -0.02]);
      cable(s, [[q * 0.2, 0.28, 0.16], [q * x, y, 0.14]], 0.02);
      cable(s, [0, 0.4, 0.75, 1].map((t): V3 => add([q * (x - 0.02), y, 0.14], mul(d, t * 0.2))), (t) => 0.04 * Math.sin(Math.PI * (0.25 + 0.72 * t)), { up: Z1, flat: 0.4 });
      boss(s, [q * (x - 0.03), y, 0.14], X1, Y1, Z1, [0.035, 0.035, 0.03]);
    }
    cable(s, Array.from({ length: 17 }, (_, i): V3 => { const a = (-120 + 15 * i) * D2R; return add([q * 1.28, 0.44, 0.17], add(mul(norm([-0.2 * q, 1, 0]), Math.sin(a) * 0.09), mul(norm([q, 0.2, 0]), (1 - Math.cos(a)) * 0.09))); }), (t) => 0.004 + 0.022 * Math.sin(t * Math.PI), { up: Z1 });
    const flags: V3[][] = [
      [[0.14, 0.42, 0.18], [0.45, 0.48, 0.24], [0.78, 0.51, 0.2], [1.0, 0.5, 0.12]],
      [[0.12, 0.22, 0.24], [0.4, 0.22, 0.34], [0.76, 0.28, 0.3], [1.04, 0.34, 0.16]],
      [[0.14, 0.02, 0.24], [0.4, 0.0, 0.34], [0.72, 0.04, 0.32], [1.02, 0.13, 0.18]],
    ];
    cloth(s, flags.map((r) => (q > 0 ? r : r.map(([x, y, z]): V3 => [-x, y, z]).reverse())), { folds: 7, amp: 0.04, seed: 3 + q });
    cable(s, curve(flags[2].map(([x, y, z]): V3 => [q * x, y + 0.01, z]), 8), 0.02, { n: 6 });
  } else for (const q of [-1, 1]) {
    // barrels crossed under the tablet, a round shield before them
    for (const [x, y] of [[0.56, 0.3], [0.48, 0.12]]) {
      const [a, d] = [[q * 0.06, 0.16, 0.17] as V3, norm([q * (x - 0.06), y - 0.16, 0.0])], L = Math.hypot(x - 0.06, y - 0.16);
      cable(s, [0, 0.08, 0.3, 0.86, 0.88, 0.95, 1].map((t) => add(a, mul(d, t * L))), (t) => 0.036 + (t > 0.6 ? 0.012 : 0), { n: 10 });
      boss(s, add(a, mul(d, L)), norm(cross(d, Z1)), Z1, d, [0.026, 0.026, 0.004], { ao: 0.2 });
    }
    boss(s, [q * 0.38, 0.23, 0.2], X1, Y1, norm([q * 0.3, 0, 1]), [0.1, 0.12, 0.05], { n: 20 });
    boss(s, [q * 0.395, 0.23, 0.24], X1, Y1, norm([q * 0.3, 0, 1]), [0.03, 0.036, 0.03]);
  }
}
/** bronze shield of arms between lions, crown above */
function lionArms(s: Sculpt) {
  strapwork(s);
  closedCrown(s, [0, 0.76, 0.16], 0.17);
  for (let i = -4; i <= 4; i++) leaf(s, [0, 0.5, 0.1], [Math.sin(i * 0.28), Math.cos(i * 0.28), 0.12], Z1, 0.22, 0.03, { fine: true });
  festoon(s, curve([[-0.19, 0.6, 0.12], [0, 0.49, 0.16], [0.19, 0.6, 0.12]], 8), 0.036, { cuffs: true, ribbon: 3 });
  for (const q of [-1, 1]) {
    const L = (x: number, y: number, z: number): V3 => [q * x, y, z];
    s.piece(() => {
      s.tube([L(0.37, 0.46, 0.17), L(0.41, 0.28, 0.17), L(0.4, 0.1, 0.16), L(0.42, -0.07, 0.15)], [0.075, 0.1, 0.07, 0.085], { k: 0.03 });
      // head, muzzle, jaw, crown
      s.ball(L(0.35, 0.53, 0.2), 0.062, { k: 0.02 });
      s.limb(L(0.32, 0.525, 0.21), L(0.28, 0.515, 0.215), 0.04, 0.032, { k: 0.012 });
      s.limb(L(0.32, 0.49, 0.2), L(0.285, 0.475, 0.205), 0.025, 0.018, { k: 0.008 });
      s.ball(L(0.262, 0.53, 0.215), 0.013, { k: 0.006 });
      for (const z of [0.18, 0.245]) s.ball(L(0.31, 0.56, z), 0.014, { k: 0.006 });
      // forelegs on the shield
      s.tube([L(0.39, 0.34, 0.2), L(0.3, 0.38, 0.22), L(0.22, 0.44, 0.22), L(0.17, 0.46, 0.215)], [0.06, 0.045, 0.032, 0.036], { k: 0.02 });
      s.tube([L(0.4, 0.27, 0.22), L(0.32, 0.24, 0.25), L(0.23, 0.19, 0.25), L(0.17, 0.17, 0.235)], [0.065, 0.048, 0.034, 0.038], { k: 0.02 });
      // hind legs
      s.tube([L(0.43, -0.08, 0.18), L(0.49, -0.17, 0.21), L(0.45, -0.28, 0.18), L(0.48, -0.38, 0.17), L(0.45, -0.405, 0.19)], [0.09, 0.065, 0.035, 0.032, 0.036], { k: 0.025 });
      s.tube([L(0.4, -0.08, 0.13), L(0.32, -0.16, 0.16), L(0.32, -0.26, 0.13), L(0.24, -0.33, 0.13), L(0.19, -0.325, 0.15)], [0.08, 0.06, 0.036, 0.032, 0.036], { k: 0.025 });
      for (const [x, y, z] of [[0.155, 0.45, 0.23], [0.15, 0.155, 0.25], [0.43, -0.41, 0.2], [0.17, -0.33, 0.165]]) for (const u of [-0.022, 0, 0.022]) s.ell(L(x, y, z + u * 0.6), [0.018, 0.013, 0.012], { k: 0.004, rz: u * 900 });
    }, 0.0125);
    // mane, tail with its tuft
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, u = i / 26, p = L(0.385 + 0.055 * Math.cos(a) + 0.02 * u, 0.6 - 0.3 * u + 0.02 * Math.sin(a), 0.2 + 0.055 * Math.sin(a) * (1 - u * 0.3) + 0.02), w = 0.02 * Math.sin(i * 5);
      cable(s, curve([p, add(p, L(0.03, -0.03, 0.02)), add(p, L(0.015 + w, -0.08, 0.018)), add(p, L(0.035, -0.13, 0.0))], 3), (t) => 0.017 * (1 - t) + 0.003, { n: 6 });
    }
    cable(s, curve([L(0.47, -0.09, 0.1), L(0.58, -0.09, 0.1), L(0.61, 0.02, 0.1), L(0.52, 0.17, 0.1), L(0.545, 0.28, 0.1), L(0.6, 0.26, 0.11), L(0.6, 0.2, 0.12)], 6), 0.013, { n: 7 });
    for (let i = -2; i <= 2; i++) cable(s, curve([L(0.6, 0.22, 0.12), L(0.6 + i * 0.014, 0.17, 0.135), L(0.6 + i * 0.006, 0.09, 0.12)], 4), (t) => 0.004 + 0.014 * Math.sin(Math.PI * t), { n: 6 });
    turned(s, L(0.355, 0.59, 0.2), [[0.034, 0], [0.036, 0.01], [0.032, 0.015], [0.042, 0.04], [0.03, 0.055], [0, 0.06]], 12);
    for (let i = 0; i < 5; i++) leaf(s, [q * 0.03, -0.72, 0.09], norm([q * (0.25 + i * 0.16), 1 - i * 0.1, 0.12]), Z1, 0.3 - i * 0.02, 0.028, { fine: true });
  }
  // shield of the empire, the collar round it
  const rim = twin([[0, 0.45], [-0.2, 0.445], [-0.21, 0.36], ...curve([[-0.21, 0.36, 0], [-0.165, 0.33, 0], [-0.145, 0.25, 0], [-0.17, 0.18, 0], [-0.215, 0.1, 0], [-0.21, 0, 0], [-0.13, -0.11, 0], [0, -0.15, 0]], 4).slice(1).map(([x, y]): P2 => [x, y])]);
  plate(s, rim, 0.05, 0.19);
  moulding(s, [...rim, rim[0]], 0.19, [[0, 0], [0.003, 0.008], [-0.004, 0.012], [-0.012, 0.01], [-0.016, 0]]);
  for (const [a, b] of [[[-0.075, 0.43], [-0.075, -0.13]], [[0.075, 0.43], [0.075, -0.13]], [[-0.15, 0.26], [0.15, 0.26]], [[-0.2, 0.08], [0.2, 0.08]], [[0, 0.08], [0, -0.14]]]) cable(s, [[...a, 0.19] as V3, [...b, 0.19] as V3], 0.0035, { n: 4 });
  for (let i = 0; i < 3; i++) s.block([0.14, 0.05 - i * 0.045, 0.191], [0.1, 0.02, 0.008]);
  for (const [w, h] of [[0.08, 0.016], [0.016, 0.08]]) s.block([-0.135, 0.36, 0.192], [w, h, 0.012]);
  for (const [x, y] of [[-0.03, 0.03], [0.03, 0.03], [0.03, -0.03], [-0.03, -0.03]]) s.block([x - 0.135, y + 0.36, 0.192], [0.018, 0.018, 0.01]);
  for (const [x, y, h] of [[0, 0.35, 0.13], [-0.12, 0.17, 0.11], [0.12, 0.17, 0.11], [0.14, 0.35, 0.11], [-0.13, 0.01, 0.11], [-0.035, -0.02, 0.12]]) lion(s, [x, y, 0.186], h);
  plate(s, twin([[0, 0.24], [0.05, 0.24], [0.05, 0.14], [0.03, 0.115], [0, 0.105]]), 0.19, 0.206);
  for (const x of [-0.016, 0.016]) cable(s, [[x, 0.235, 0.206], [x, 0.12, 0.206]], 0.003, { n: 4 });
  collar(s, [[-0.25, 0.42, 0.11], [-0.265, 0.22, 0.12], [-0.27, 0.02, 0.13], [-0.2, -0.14, 0.14], [-0.09, -0.21, 0.15], [0, -0.225, 0.15], [0.09, -0.21, 0.15], [0.2, -0.14, 0.14], [0.27, 0.02, 0.13], [0.265, 0.22, 0.12], [0.25, 0.42, 0.11]]);
  s.at({ pos: [0, -0.33, 0.16] }, () => fleece(s));
  // clasp of the palms
  for (const q of [-1, 1]) { cable(s, [[q * 0.05, -0.62, 0.13], [q * 0.17, -0.58, 0.12]], 0.036, { n: 12, crease: 40 }); scroll(s, [q * 0.05, -0.78, 0.08], X1, Y1, 0.055, q, { w: 0.026, a0: Math.PI / 2 }); }
  plate(s, twin([[0, -0.72], [0.1, -0.74], [0.09, -0.82], [0, -0.9]]), 0.05, 0.08);
}
/** Fernkorn's bronze plate of strapwork, 1.5 m wide, hung with laurel */
function strapwork(s: Sculpt) {
  const rim = twin(curve(([[0, 1.0], [0.3, 1.02], [0.52, 0.98], [0.6, 1.03], [0.75, 1.03], [0.75, 0.84], [0.7, 0.74], [0.75, 0.5], [0.73, 0.32], [0.66, 0.12], [0.7, 0.0], [0.66, -0.12], [0.74, -0.3], [0.7, -0.44], [0.58, -0.6], [0.68, -0.78], [0.6, -0.94], [0.44, -0.92], [0.3, -1.0], [0, -1.03]] as P2[]).map(([x, y]): V3 => [x, y, 0]), 3).map(([x, y]): P2 => [x, y]));
  plate(s, rim, -0.02, 0.05, { far: true });
  moulding(s, [...rim, rim[0]], 0.05, [[0, 0], [0, 0.014], [-0.012, 0.02], [-0.024, 0.014], [-0.026, 0]]);
  for (const q of [-1, 1]) {
    const P = (...p: V3[]) => curve(p.map(([x, y, z]): V3 => [q * x, y, z]), 8);
    festoon(s, P([0.2, 0.82, 0.1], [0.34, 0.72, 0.13], [0.5, 0.74, 0.13], [0.64, 0.88, 0.1]), (t) => 0.036 + 0.02 * Math.sin(t * Math.PI), { ribbon: 4, cuffs: true, leaf: 0.08 });
    festoon(s, P([0.66, 0.84, 0.11], [0.68, 0.62, 0.13], [0.73, 0.4, 0.11]), (t) => 0.036 + 0.02 * t, { ribbon: 3, cuffs: true, leaf: 0.08 });
    festoon(s, P([0.75, -0.36, 0.1], [0.72, -0.58, 0.13], [0.58, -0.78, 0.14], [0.36, -0.9, 0.12]), (t) => 0.04 + 0.022 * Math.sin(t * Math.PI), { ribbon: 5, cuffs: true, leaf: 0.085 });
    scroll(s, [q * 0.68, 0.94, 0.06], X1, Y1, 0.07, q, { w: 0.032, a0: q > 0 ? 2 : 1.1 });
    scroll(s, [q * 0.64, 0.2, 0.06], X1, Y1, 0.085, -q, { w: 0.032, a0: q > 0 ? 0 : Math.PI });
    scroll(s, [q * 0.64, -0.26, 0.06], X1, Y1, 0.085, q, { w: 0.032, a0: q > 0 ? 0 : Math.PI });
    scroll(s, [q * 0.24, 0.95, 0.07], X1, Y1, 0.055, -q, { w: 0.026, a0: Math.PI / 2, lead: P([0.52, 0.93, 0.06], [0.38, 0.99, 0.07], [0.27, 1.0, 0.07]) });
    boss(s, [q * 0.66, -0.03, 0.05], X1, Y1, Z1, [0.045, 0.045, 0.02], { n: 14 });
    for (let i = 0; i < 8; i++) leaf(s, [q * 0.66, -0.03, 0.065], [Math.cos(i * 0.785), Math.sin(i * 0.785), 0], Z1, 0.042, 0.013);
  }
}
/** small rampant lion in relief, 1 high, facing -X */
function lion(s: Sculpt, p: V3, h: number, m?: string) {
  s.at({ pos: p, scale: h }, () => {
    const c = (r: number[], ...q: number[][]) => { const w = val(r, 4); cable(s, curve(q.map(([x, y, z = 0.05]): V3 => [x, y, z]), 4), (t) => w[Math.round(t * (w.length - 1))], { n: 8, m, flat: 0.8, up: Z1 }); };
    c([0.07, 0.13, 0.09, 0.08, 0.03], [-0.02, 0.38], [-0.06, 0.2], [0.02, 0.0], [0.08, -0.14], [0.05, -0.24]);
    c([0.06, 0.1, 0.06, 0.03], [-0.06, 0.32, 0.1], [-0.14, 0.4, 0.12], [-0.22, 0.38, 0.11], [-0.28, 0.35, 0.09]);
    for (let i = 0; i < 6; i++) c([0.035, 0.03, 0.006], [-0.02 - i * 0.012, 0.44 - i * 0.05, 0.12], [0.07 - i * 0.012, 0.4 - i * 0.055, 0.1], [0.12 - i * 0.02, 0.28 - i * 0.055, 0.06]);
    c([0.06, 0.045, 0.03, 0.035], [-0.1, 0.18], [-0.24, 0.2], [-0.3, 0.12], [-0.38, 0.14]);
    c([0.06, 0.045, 0.03, 0.035], [-0.08, 0.1], [-0.2, 0.06], [-0.24, -0.04], [-0.33, -0.04]);
    c([0.08, 0.07, 0.035, 0.03, 0.035], [0.04, -0.14], [-0.06, -0.26], [-0.02, -0.38], [-0.08, -0.47], [-0.17, -0.47]);
    c([0.08, 0.07, 0.035, 0.03, 0.035], [0.08, -0.14], [0.18, -0.24], [0.14, -0.36], [0.2, -0.47], [0.11, -0.48]);
    c([0.025, 0.018, 0.018, 0.02, 0.045, 0.01], [0.1, -0.18, 0.03], [0.26, -0.14, 0.03], [0.24, 0.06, 0.03], [0.16, 0.18, 0.03], [0.24, 0.32, 0.03], [0.32, 0.4, 0.03]);
  });
}
/** collar of steels and flints along a path */
function collar(s: Sculpt, path: V3[]) {
  const way = curve(path, 6);
  strew(way, 0.0675).forEach(({ p, t }, i) => s.at({ pos: p, rz: Math.atan2(t[1], t[0]) / D2R }, () => {
    if (i % 2) { boss(s, [0, 0, 0], X1, Y1, Z1, [0.024, 0.034, 0.03], { n: 8 }); return; }
    plate(s, [[-0.04, -0.042], [0.04, -0.042], [0.04, 0.042], [-0.04, 0.042]], -0.02, 0.012);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cable(s, Array.from({ length: 8 }, (_, j): V3 => [a * 0.02 + Math.cos(j * 0.9) * 0.012, b * 0.021 + Math.sin(j * 0.9) * 0.012, 0.014]), 0.004, { n: 4, up: Z1 });
  }));
}
/** its jewel with the ram's fleece */
function fleece(s: Sculpt) {
  for (const q of [-1, 1]) scroll(s, [q * 0.055, 0, 0], X1, Y1, 0.05, q, { w: 0.026, a0: q > 0 ? 2.6 : 0.54 });
  boss(s, [0, -0.08, -0.02], X1, Y1, Z1, [0.05, 0.045, 0.045], { n: 14 });
  for (const q of [-1, 1]) for (const a of [0.3, -0.2]) leaf(s, [q * 0.03, -0.08, -0.02], norm([q, a, 0.1]), Z1, 0.09, 0.022, { fine: true });
  for (const q of [-1, 1]) cable(s, curve([[q * -0.01, -0.14, -0.01], [q * 0.045, -0.16, 0], [q * 0.062, -0.22, -0.01], [q * 0.045, -0.28, -0.02], [q * 0.05, -0.32, -0.03]], 8), (t) => 0.012 + 0.03 * Math.sin(Math.PI * t) ** 0.7, { n: 12, ridge: { n: 6, amp: 0.2, turn: 24 }, up: Z1 });
}
/** arms of the house in relief: Hungary, Bohemia and the others round Habsburg, Austria and Lorraine, hung with the collar of the Fleece */
function arms(s: Sculpt) {
  const half = curve([[0, 0.585, 0], [-0.13, 0.555, 0], [-0.3, 0.55, 0], [-0.45, 0.515, 0]], 4).map(([x, y]): P2 => [x, y]);
  const rim = twin([...half, ...curve([[-0.45, 0.515, 0], [-0.4, 0.43, 0], [-0.385, 0.25, 0], [-0.415, 0.06, 0], [-0.445, -0.09, 0], [-0.41, -0.2, 0], [-0.2, -0.25, 0], [0, -0.32, 0]], 4).slice(1).map(([x, y]): P2 => [x, y])]);
  const z = (x: number) => 0.235 - 0.2 * x * x;
  s.at({ pos: [0, 0.12, 0] }, () => field(s, rim.map(([x, y]) => [x, y - 0.12]), (x) => z(x), {}, 3));
  plate(s, rim, 0.09, 0.19);
  const edge = [...rim, rim[0]].map(([x, y]): V3 => [x, y, z(x) - 0.004]);
  cable(s, edge, 0.018, { n: 6, up: Z1, crease: 75 });
  const line = (x0: number, y0: number, x1: number, y1: number, r = 0.0035) => cable(s, [0, 0.25, 0.5, 0.75, 1].slice(0, x0 === x1 ? 2 : 5).map((t, i): V3 => { const u = x0 === x1 ? i : t, x = x0 + (x1 - x0) * u; return [x, y0 + (y1 - y0) * u, z(x)]; }), r, { n: 4, up: Z1 });
  for (const q of [-1, 1]) line(q * 0.193, 0.55, q * 0.193, -0.25, 0.006);
  line(0, -0.05, 0, -0.31, 0.006); line(-0.385, 0.17, -0.19, 0.17, 0.006); line(0.19, 0.17, 0.39, 0.17, 0.006); line(-0.193, -0.05, 0.193, -0.05, 0.006);
  for (let i = 0; i < 22; i++) if (Math.abs(i - 4.5) > 2.6) line(-0.183 + i * 0.0174, 0.55, -0.183 + i * 0.0174, 0.36);
  for (let i = 0; i < 10; i++) line(0.21 + i * 0.0185, 0.535 - i * 0.002, 0.21 + i * 0.0185, 0.18);
  for (let i = 0; i < 17; i++) line(0.2, 0.155 - i * 0.022, 0.4 + 0.04 * Math.sin(i * 0.2), 0.155 - i * 0.022);
  for (let i = 0; i < 9; i++) line(0.01, -0.07 - i * 0.02, 0.18, -0.07 - i * 0.02);
  // bars, patriarchal cross, serpent, lions, little crowns
  for (let i = 0; i < 4; i++) plate(s, [[-0.385, 0.452], [-0.202, 0.452], [-0.202, 0.492], [-0.385, 0.492]].map(([x, y]): P2 => [x, y - i * 0.077]), 0.19, 0.236);
  plate(s, [[-0.105, 0.36], [-0.085, 0.36], [-0.085, 0.42], [-0.045, 0.42], [-0.045, 0.44], [-0.085, 0.44], [-0.085, 0.475], [-0.06, 0.475], [-0.06, 0.495], [-0.085, 0.495], [-0.085, 0.53], [-0.105, 0.53], [-0.105, 0.495], [-0.13, 0.495], [-0.13, 0.475], [-0.105, 0.475], [-0.105, 0.44], [-0.145, 0.44], [-0.145, 0.42], [-0.105, 0.42]], 0.22, 0.254);
  cable(s, curve([[-0.3, 0.13], [-0.33, 0.11], [-0.3, 0.085], [-0.25, 0.09], [-0.24, 0.05], [-0.31, 0.03], [-0.33, -0.01], [-0.26, -0.03], [-0.25, -0.07], [-0.32, -0.09], [-0.3, -0.13], [-0.28, -0.17]].map(([x, y]): V3 => [x, y, z(x) + 0.008]), 5), (t) => 0.016 - 0.012 * t, { n: 7, up: Z1 });
  lion(s, [0.29, 0.36, z(0.29)], 0.27);
  for (const [x, y] of [[0.05, -0.215], [0.13, -0.21], [0.085, -0.255]]) plate(s, [[-0.022, 0], [0.022, 0], [0.03, 0.028], [0.012, 0.014], [0, 0.034], [-0.012, 0.014], [-0.03, 0.028]].map(([u, v]): P2 => [x + u, y + v]), 0.2, z(x) + 0.012);
  // the small shield with rolled shoulders
  const small = twin(curve([[0, 0.35, 0], [-0.1, 0.33, 0], [-0.165, 0.27, 0], [-0.13, 0.2, 0], [-0.185, 0.13, 0], [-0.19, 0.03, 0], [-0.12, -0.04, 0], [-0.03, -0.03, 0], [0, -0.05, 0]], 4).map(([x, y]): P2 => [x, y]));
  plate(s, small, 0.2, 0.262);
  moulding(s, [...small, small[0]], 0.262, [[0.003, 0], [0.002, 0.006], [-0.006, 0.007], [-0.012, 0]]);
  for (const q of [-1, 1]) scroll(s, [q * 0.158, 0.262, 0.262], X1, Y1, 0.042, -q, { w: 0.022, a0: q > 0 ? 1.6 : 1.54, deep: 1.5 });
  for (const x of [-0.045, 0.045]) cable(s, [[x, 0.325, 0.262], [x, -0.03, 0.262]], 0.004, { n: 4 });
  s.block([0, 0.16, 0.262], [0.09, 0.075, 0.016]);
  lion(s, [-0.105, 0.09, 0.262], 0.16);
  collar(s, [[-0.545, 0.55, 0.14], [-0.575, 0.3, 0.15], [-0.56, 0.02, 0.16], [-0.49, -0.24, 0.17], [-0.33, -0.42, 0.18], [-0.16, -0.5, 0.19], [0, -0.52, 0.19], [0.16, -0.5, 0.19], [0.33, -0.42, 0.18], [0.49, -0.24, 0.17], [0.56, 0.02, 0.16], [0.575, 0.3, 0.15], [0.545, 0.55, 0.14]]);
  for (const q of [-1, 1]) cable(s, curve([[q * 0.33, -0.23, 0.15], [q * 0.2, -0.36, 0.18], [0, -0.4, 0.19]], 5), 0.034, { n: 6, up: Z1, flat: 0.35 });
  for (let i = 0; i < 4; i++) s.at({ pos: [0, -0.385, 0.2], rz: i * 90 }, () => plate(s, [[-0.016, 0], [0.016, 0], [0.04, 0.068], [-0.04, 0.068]], 0, 0.022));
  boss(s, [0, -0.385, 0.22], X1, Y1, Z1, [0.034, 0.034, 0.016], { n: 16 });
  s.at({ pos: [0, -0.6, 0.19] }, () => fleece(s));
}
/** Austria's double eagle holding a ring in its claws */
function doubleEagle(s: Sculpt) {
  s.piece(() => {
    s.tube([[0, 0.6, 0.11], [0, 0.5, 0.13], [0, 0.38, 0.12], [0, 0.3, 0.09]], [0.05, 0.085, 0.07, 0.03], { k: 0.02 });
    for (const q of [-1, 1]) {
      s.tube([[q * 0.015, 0.56, 0.12], [q * 0.05, 0.63, 0.13], [q * 0.045, 0.69, 0.14], [q * 0.06, 0.72, 0.145]], [0.045, 0.033, 0.027, 0.028], { k: 0.012 });
      s.limb([q * 0.06, 0.722, 0.145], [q * 0.1, 0.716, 0.145], 0.03, 0.013, { k: 0.008 });
      s.tube([[q * 0.095, 0.725, 0.145], [q * 0.13, 0.722, 0.145], [q * 0.142, 0.7, 0.145]], [0.013, 0.009, 0.003], { k: 0.004 });
      s.tube([[q * 0.09, 0.704, 0.145], [q * 0.122, 0.695, 0.145]], [0.009, 0.003], { k: 0.004 });
      s.tube([[q * 0.03, 0.55, 0.11], [q * 0.11, 0.57, 0.1], [q * 0.18, 0.615, 0.1], [q * 0.21, 0.6, 0.09]], [0.04, 0.034, 0.026, 0.012], { k: 0.015 });
      s.tube([[q * 0.035, 0.42, 0.13], [q * 0.06, 0.34, 0.15], [q * 0.075, 0.26, 0.145]], [0.055, 0.04, 0.018], { k: 0.015 });
      for (const a of [-0.03, 0, 0.03]) s.tube([[q * 0.075, 0.255, 0.15], [q * 0.08 + a, 0.225, 0.17], [q * 0.08 + a * 1.4, 0.195, 0.16]], [0.012, 0.011, 0.004], { k: 0.004 });
    }
  }, 0.0125);
  for (const q of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const u = i / 9, a: V3 = [q * (0.05 + 0.15 * u), 0.5 + 0.1 * u, 0.085 - 0.01 * u], b: V3 = [q * (0.075 + 0.205 * u ** 0.8), 0.25 + 0.1 * u ** 3, 0.07];
      leaf(s, a, norm(sub(b, a)), Z1, len(sub(b, a)), 0.021, { fine: true, lift: 0.04 });
    }
    for (let i = 0; i < 4; i++) leaf(s, [q * 0.19, 0.61 - i * 0.02, 0.09], norm([q * (0.55 + i * 0.16), -0.42 - i * 0.05, 0]), Z1, 0.1 + 0.025 * i, 0.016, { fine: true, lift: 0.06 });
    for (const [n, l, z] of [[8, 0.13, 0.1], [7, 0.08, 0.112]]) for (let i = 0; i < n; i++) { const u = i / (n - 1); leaf(s, [q * (0.055 + 0.13 * u), 0.52 + 0.08 * u, z], norm([q * (0.15 + 0.3 * u), -1, 0]), Z1, l, 0.016, { lift: 0.08 }); }
    turned(s, [q * 0.06, 0.742, 0.145], [[0.022, 0], [0.024, 0.008], [0.021, 0.012], [0.028, 0.03], [0.02, 0.042], [0, 0.046]], 10);
  }
  const shield = twin([[0, 0.545], [0.055, 0.55], [0.05, 0.47], [0.052, 0.44], [0.03, 0.41], [0, 0.4]]);
  plate(s, shield, 0.16, 0.215);
  moulding(s, [...shield, shield[0]], 0.215, [[0.003, 0], [0.002, 0.004], [-0.004, 0.004], [-0.006, 0]]);
  for (const x of [-0.015, 0.015]) cable(s, [[x, 0.54, 0.215], [x, 0.41, 0.215]], 0.002, { n: 4 });
  const ring = oval([0, 0.17, 0.15], norm([0.6, 0, 0.8]), Y1, 0.07, 0.1, 28);
  cable(s, ring, 0.026, { n: 10, up: norm([0.8, 0, -0.6]), flat: 0.6 });
  for (const { p } of strew(ring, 0.017)) boss(s, add(p, [-0.012, 0, 0.018]), X1, Y1, Z1, [0.006, 0.006, 0.007], { n: 6 });
}
/** thin chased scroll in relief, wound round p, with two leaves; a = where its stem comes from, degrees */
function tendril(s: Sculpt, p: V3, r: number, sg: number, a: number) {
  const P = (u: number, q: number): V3 => add(p, [Math.cos(u) * q, Math.sin(u) * q, 0]);
  cable(s, Array.from({ length: 13 }, (_, i) => P(a * D2R + sg * (i / 12) * 8.5, r * (1.25 - 1.1 * (i / 12) ** 0.8))), (t) => r * (0.13 - 0.05 * t), { n: 4, up: Z1 });
  for (const [u, q] of [[1.6, 1.05], [3.6, 0.85]]) leaf(s, P(a * D2R + sg * u, r * q), norm([Math.cos(a * D2R + sg * (u + 0.9)), Math.sin(a * D2R + sg * (u + 0.9)), 0]), Z1, r * 0.75, r * 0.2);
  boss(s, P(0, 0), X1, Y1, Z1, [r * 0.2, r * 0.2, r * 0.16], { n: 6 });
}
/** shield with the name of a battle on its bend: [name, day, year] */
function battleShield(s: Sculpt, kind: number, name?: [string, string, string]) {
  const rim = ([
    // lobed foot; notched shoulders and a pointed round foot; plain round foot
    [[-0.27, 0.38], ...curve([[-0.27, 0.38, 0], [-0.13, 0.345, 0], [0, 0.34, 0], [0.13, 0.355, 0], [0.28, 0.4, 0]], 3).slice(1, -1), [0.28, 0.4], [0.265, 0.1], [0.27, -0.28], [0.285, -0.34], ...curve([[0.285, -0.34, 0], [0.2, -0.36, 0], [0.14, -0.33, 0], [0, -0.39, 0], [-0.14, -0.35, 0], [-0.2, -0.38, 0], [-0.28, -0.35, 0]], 4).slice(1), [-0.265, 0]],
    [[-0.22, 0.4], ...curve([[-0.22, 0.4, 0], [0, 0.375, 0], [0.2, 0.4, 0]], 4).slice(1), [0.26, 0.33], ...curve([[0.26, 0.33, 0], [0.235, 0.16, 0], [0.27, -0.04, 0], [0.3, -0.18, 0], [0.24, -0.32, 0], [0.1, -0.39, 0], [0, -0.415, 0], [-0.1, -0.39, 0], [-0.22, -0.32, 0], [-0.27, -0.18, 0], [-0.255, 0.1, 0], [-0.285, 0.33, 0]], 3).slice(1)],
    [[-0.27, 0.39], ...curve([[-0.27, 0.39, 0], [-0.1, 0.36, 0], [0.08, 0.35, 0], [0.25, 0.375, 0]], 3).slice(1), ...curve([[0.25, 0.375, 0], [0.275, 0.2, 0], [0.295, 0, 0], [0.28, -0.18, 0], [0.2, -0.32, 0], [0.06, -0.4, 0], [-0.08, -0.4, 0], [-0.2, -0.32, 0], [-0.27, -0.18, 0], [-0.265, 0.02, 0], [-0.265, 0.18, 0], [-0.3, 0.34, 0]], 3).slice(1)],
  ] as number[][][])[kind].map(([x, y]): P2 => [x, y]);
  const at = 0.095, dir: P2 = [0.66, 0.751], out: P2 = [-dir[1], dir[0]];
  s.at({ pos: [0, 0, 0.02] }, () => {
    plate(s, rim, -0.03, 0.05, { far: true });
    moulding(s, [...rim, rim[0]], 0.05, [[0, -0.004], [0.004, 0.012], [-0.006, 0.02], [-0.018, 0.018], [-0.026, 0]]);
    for (const q of [-1, 1]) {
      // edge of the bend, from rim to rim
      const o: P2 = [out[0] * at * q, out[1] * at * q], hit = rim.flatMap((a, i) => {
        const b = rim[(i + 1) % rim.length], [u, v] = [a, b].map((p) => (p[0] - o[0]) * out[0] + (p[1] - o[1]) * out[1]);
        if (u > 0 === v > 0) return [];
        const p = [0, 1].map((k) => a[k] + ((b[k] - a[k]) * u) / (u - v));
        return [(p[0] - o[0]) * dir[0] + (p[1] - o[1]) * dir[1]];
      });
      const [a, b] = [Math.min(...hit), Math.max(...hit)];
      cable(s, [a, b].map((d): V3 => [o[0] + dir[0] * d, o[1] + dir[1] * d, 0.05]), 0.005, { n: 4, up: Z1 });
      for (const [d, e, r, g] of [[0.03, 0.1, 0.055, 1], [-0.1, 0.075, 0.042, -1], [0.02, 0.21, 0.036, -1]]) tendril(s, [q * out[0] * (at + e) + dir[0] * d * q, q * out[1] * (at + e) + dir[1] * d * q, 0.052], r, g, q * 40 + 90);
    }
    if (name) s.at({ rz: Math.atan2(dir[1], dir[0]) / D2R }, () => {
      letter(s, name[0], [-0.1, 0, 0.05], 0.1, -0.42, INK, { ...GOTHIC, depth: 0.008 });
      day(s, name, 0.215, 0.05);
    });
  });
}
/** day over year, a line between */
function day(s: Sculpt, [, d, y]: string[], x: number, z: number) {
  letter(s, d, [x, 0.034, z], 0.036, -0.15, INK, { ...GOTHIC, depth: 0.005 });
  letter(s, y, [x, -0.034, z], 0.04, -0.12, INK, { ...GOTHIC, depth: 0.005 });
  cable(s, [[x - 0.07, 0, z], [x + 0.07, 0, z]], 0.0025, { n: 4, m: INK });
}
/** the name of a battle on a fluttering ribbon stuck with laurel */
function battleRibbon(s: Sculpt, kind: number, name?: [string, string, string]) {
  const band = (rows: V3[][]) => {
    const g = rows.map((r) => curve(r, 4));
    net(s, g, { crease: 70, front: null });
    for (const e of [g[0], g[g.length - 1]]) cable(s, e, 0.006, { n: 4, up: Z1 });
  };
  s.at({ pos: [0, kind * 0.01 - 0.01, 0.015] }, () => {
    // folds behind, name band, tail below
    band([[[-0.3, 0.1, 0.04], [-0.24, 0.2, 0.02], [-0.18, 0.14, 0.05], [-0.1, 0.17, 0.02], [-0.02, 0.14, 0.05], [0.08, 0.17, 0.05], [0.16, 0.2, 0.03]], [[-0.3, 0.24, 0.05], [-0.22, 0.34, 0.04], [-0.16, 0.29, 0.08], [-0.08, 0.33, 0.03], [0.0, 0.32, 0.08], [0.1, 0.38, 0.07], [0.2, 0.33, 0.04]]]);
    band([[[0.32, -0.32, 0.05], [0.22, -0.4, 0.03], [0.14, -0.33, 0.07], [0.06, -0.41, 0.03], [-0.04, -0.37, 0.07], [-0.16, -0.4, 0.03], [-0.28, -0.32, 0.05]].reverse() as V3[], [[0.34, -0.16, 0.06], [0.24, -0.24, 0.05], [0.16, -0.18, 0.09], [0.07, -0.25, 0.05], [-0.03, -0.21, 0.08], [-0.14, -0.24, 0.04], [-0.31, -0.2, 0.05]].reverse() as V3[]]);
    s.at({ rz: -27 }, () => {
      const w = 0.095, x = [-0.37, -0.355, -0.3, -0.15, 0.1, 0.28, 0.345, 0.37], z = [0.02, 0.07, 0.092, 0.1, 0.1, 0.09, 0.065, 0.02];
      band([x.map((u, i): V3 => [u + (i > 5 ? -0.02 : 0.02), -w, z[i]]), x.map((u, i): V3 => [u, w, z[i]])]);
      if (name) { letter(s, name[0], [-0.09, 0, 0.099], 0.1, -0.36, INK, { ...GOTHIC, depth: 0.008 }); day(s, name, 0.19, 0.096); }
    });
    for (const [a, b, c] of [[[0.06, 0.02, 0.05], [0.2, 0.16, 0.08], [0.26, 0.33, 0.08]], [[0.1, 0.02, 0.05], [0.26, 0.08, 0.08], [0.36, 0.02, 0.07]], [[0.1, -0.12, 0.05], [-0.14, -0.05, 0.08], [-0.34, 0.03, 0.07]], [[0, -0.12, 0.08], [-0.16, -0.2, 0.1], [-0.3, -0.31, 0.08]], [[0, -0.15, 0.08], [0.18, -0.27, 0.1], [0.36, -0.36, 0.06]]] as V3[][]) {
      const stem = curve([a, b, c], 4);
      cable(s, stem, 0.007, { n: 4 });
      strew(stem, 0.05).forEach(({ p, t, n }, i) => { const q = i % 2 ? 1 : -1; leaf(s, p, norm(add(t, add(mul(n, q * 0.8), [0, 0, 0.25]))), Z1, 0.1, 0.024, { lift: 0.1 }); if (i % 3 === 1) boss(s, add(p, mul(n, -q * 0.02)), X1, Y1, Z1, [0.013, 0.013, 0.02], { n: 6 }); });
    }
  });
}
/** laurel wreath lying round the head; `lift` raises it over a wig */
function wreath(c: Ctx, lift = 0) {
  const { s, H } = c;
  for (const q of [-1, 1]) for (let i = 0; i < 11; i++) {
    const a = (10 + i * 15.5) * D2R;
    const P = (e: number, y: number): V3 => H(q * Math.sin(a + e) * 0.1, 0.05 + lift + 0.03 * Math.cos(a + e) + y, Math.cos(a + e) * 0.115 - 0.012);
    for (const u of [-1, 1]) s.tube([cling(s, P(0.02, u * 0.003), 0), cling(s, P(-0.13, u * 0.017), 0.005), cling(s, P(-0.27, u * 0.021), 0.007)], [0.008, 0.0135, 0.004], { k: 0.003 });
  }
}
/** captured flag thrown over a heap: arches [x, z, half width, height, lean] from its front end to its tail, folds running along it */
function thrown(s: Sculpt, y: number, arches: number[][], o: DrapeOpt = {}) {
  const g = drape(s, arches.map(([x, z, w, h, l = 0]) => [-1, -0.55, 0, 0.55, 1].map((u): V3 => [x + u * w, y + h * (1 - Math.abs(u) ** 2.2) + 0.03, z + l * u])), { folds: 6, amp: 0.085, top: 0.8, thick: 0.05, clear: false, hem: 0.08, drift: 0.7, ...o });
  const R = g.length - 1;
  piping(s, [...g.map((r) => r[0]), ...g[R], ...g.map((r) => r[r.length - 1]).reverse()], 0.032);
}
/** running leaf ornament along an outline: `up` tilts the band with its moulding */
export function leaves(s: Sculpt, o: O2, y: number, step: number, h: number, r: number, slope = 0) {
  const pts = along(o, y, step);
  pts.forEach(({ p, n, t }, i) => {
    const u = norm(add(Y1, mul(n, slope)));
    const f = norm(cross(t, u));
    const w = dot(f, n) < 0 ? mul(f, -1) : f;
    for (const q of [-1, 0, 1]) {
      const d = norm(add(u, mul(t, q * 0.75)));
      s.ell(add(p, add(mul(d, h * (q ? 0.36 : 0.48)), mul(w, r * 0.3))), [step * 0.15, h * (q ? 0.4 : 0.5), r], { k: r * 0.25, basis: [norm(cross(d, w)), d, w] });
    }
    if (i % 2) s.ball(add(p, mul(w, r * 0.4)), step * 0.16, { k: r * 0.3 });
  });
}

export default works(
  {
    id: 'prinz-eugen',
    name: 'Prinz-Eugen-Denkmal',
    place: 'Heldenplatz',
    artist: 'Anton Dominik Fernkorn',
    year: '1865',
    about: 'Prince Eugene of Savoy, victor over the Ottomans, on a rearing charger that also leans on its tail, unlike Archduke Karl’s horse opposite.',
    x: -422.7,
    z: 25.0,
    facing: 318,
    photo: 'prinz-eugen',
    clear: 9,
    build: (s) => {
      const st = '#d9d2c2';
      const B = '#506e64';
      s.tone = st;
      s.nearTris = 95000;
      s.farTris = 24000;
      // terrace with cut corners and squat bollards, then the pedestal: body, middle bays and diagonal corner piers under one moulding
      const terrace = cut(5.3, 6.4, 1.9);
      courses(s, terrace, [[0, 0, 0, 0.58], [0.07, 0.58, 0.07, 0.72]], 'graniteLight');
      for (const x of [-1, 1]) for (const z of [-1, 1]) for (const [a, b] of [[5.42, 4.35], [3.3, 6.52]]) s.lathe([[0.36, 0], [0.33, 0.4], [0.36, 0.44], [0.32, 0.54], [0.12, 0.6], [0, 0.6]], 'graniteLight', 14, x * a, z * b);
      const M = [[0.72, 0.72, 0.68, 0.98], [0.5, 0.98, 0.5, 1.55], [0.5, 1.55, 0.36, 1.66], [0.36, 1.66, 0.36, 1.78], [0.3, 1.78, 0.1, 1.98], [0, 1.98, 0, 4.48], [0.06, 4.48, 0.06, 4.58], [0.08, 4.6, 0.3, 4.84], [0.42, 4.84, 0.42, 5.08], [0.42, 5.08, 0.3, 5.18], [0.18, 5.18, 0.18, 5.32]];
      courses(s, cut(2.2, 3.5, 0.98), M);
      courses(s, rect(2.3, 0.95), M);
      courses(s, rect(0.95, 3.6), M);
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.at({ pos: [x * 1.71, 0, z * 3.01], ry: z > 0 ? x * 45 : x * 135 }, () => {
        courses(s, rect(0.46, 0.12), M);
        // fluted console sweeping out at its foot
        for (let i = 0; i < 4; i++) {
          const q = -0.3 + i * 0.2;
          extrude(s, [[0.1, 4.42], [0.34, 4.42], [0.38, 4.3], [0.3, 4.14], [0.2, 4.02], [0.2, 3.1], [0.24, 2.7], [0.36, 2.4], [0.52, 2.24], [0.52, 1.98], [0.1, 1.98]], q - 0.078, q + 0.078);
        }
        s.block([0, 4.46, 0.2], [0.86, 0.07, 0.36]);
        s.block([0, 2.06, 0.3], [0.86, 0.16, 0.36]);
      });
      // sunk panels beside the tablets
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.at({ pos: [sx * 2.21, 3.22, sz * 1.74], ry: sx * 90 }, () => {
        for (const q of [-1, 1]) { s.block([0, q * 1.0, 0], [0.86, 0.05, 0.05]); s.block([q * 0.5, 0, 0], [0.05, 1.64, 0.05]); s.block([q * 0.44, 0.85, 0], [0.1, 0.05, 0.05]); s.block([q * 0.44, -0.85, 0], [0.1, 0.05, 0.05]); }
      });
      s.tone = B;
      // inscription tablets on the flanks: arched field in an egg moulding, laurel hung over it from the crown
      const D = '#3c4a44';
      const tablet = (lines: Array<[string, number, number, number?]>) => {
        s.block([0, 0, 0.03], [1.36, 2.0, 0.07], D);
        s.tone = D;
        const arc = (a: number, y: number, b: number, from: number, to: number) => Array.from({ length: 17 }, (_, i): P2 => { const u = (from + ((to - from) * i) / 16) * D2R; return [Math.cos(u) * a, y + Math.sin(u) * b]; });
        const rim: P2[] = [[0.595, -0.4], [0.595, 0.475], ...arc(0.44, 0.475, 0.29, 0, 180), [-0.595, 0.475], [-0.595, -0.4], ...arc(0.45, -0.4, 0.335, 180, 360), [0.595, -0.4]];
        moulding(s, rim, 0.065, [[0.05, 0], [0.05, 0.035], [0.04, 0.045], [0.03, 0.04], [0.026, 0.022], [-0.024, 0.022], [-0.028, 0.036], [-0.036, 0.04], [-0.046, 0.03], [-0.052, 0]]);
        for (const { p, t, n } of strew(flat(rim, 0.087), 0.066)) boss(s, p, n, t, Z1, [0.021, 0.027, 0.02], { n: 9 });
        for (const q of [-1, 1]) for (const c of [[[0.6, 0.93], [0.24, 0.93], [0.24, 0.86], [0.42, 0.76], [0.52, 0.62], [0.6, 0.58]], [[0.6, -0.93], [0.24, -0.93], [0.24, -0.86], [0.44, -0.72], [0.53, -0.54], [0.6, -0.52]]] as P2[][]) moulding(s, [...c, c[0]].map(([x, y]): P2 => [q * x, y]), 0.065, [[0.012, 0], [0.009, 0.012], [-0.009, 0.012], [-0.012, 0]]);
        s.tone = B;
        for (const q of [-1, 1]) {
          festoon(s, curve(([[0.05, 0.86, 0.1], [0.24, 0.81, 0.13], [0.4, 0.69, 0.14], [0.49, 0.56, 0.14], [0.6, 0.52, 0.14], [0.655, 0.44, 0.13], [0.66, 0.25, 0.12], [0.665, 0.06, 0.11]] as V3[]).map(([x, y, z]): V3 => [q * x, y, z]), 7), (t) => 0.034 + 0.012 * Math.sin(t * Math.PI), { ribbon: 9, leaf: 0.075 });
          turned(s, [q * 0.665, -0.05, 0.11], [[0, 0], [0.018, 0.015], [0.014, 0.035], [0.04, 0.06], [0.044, 0.09], [0.03, 0.1], [0.03, 0.12]], 14, { m: D });
        }
        closedCrown(s, [0, 0.83, 0.12], 0.115);
        inscribe(s, lines, 0.066, INK, { ...GOTHIC, depth: 0.018 });
      };
      s.at({ pos: [2.31, 3.22, 0], ry: 90 }, () => tablet([['Dem', 0.15, 0.355, 0.3], ['weisen Rathgeber', 0.15, 0.05, 1.0], ['dreier Kaiser', 0.15, -0.24, 0.82]]));
      s.at({ pos: [-2.31, 3.22, 0], ry: -90 }, () => tablet([['Dem', 0.13, 0.44, 0.26], ['ruhmreichen Sieger', 0.13, 0.21, 1.0], ['über', 0.13, -0.015, 0.26], ['Österreichs Feinde', 0.13, -0.24, 1.0]]));
      // front: dedication on a swelling oval in strapwork; back: arms between lions
      s.at({ pos: [0, 3.22, 3.61] }, () => {
        s.tone = D;
        strapwork(s);
        const R = 1.33, z = 0.13, slope = 0.19;
        field(s, ellipse(0.39, 0.54, 56), (x, y) => z + Math.sqrt(R * R - x * x) - R - slope * y * y, { m: B }, 5);
        moulding(s, ellipse(0.42, 0.57, 64), 0.05, [[0.02, 0], [0.02, 0.05], [0, 0.07], [-0.02, 0.066], [-0.036, 0.03]]);
        for (const { p, t, n } of strew(flat(ellipse(0.485, 0.64, 64), 0.07), 0.05)) leaf(s, add(p, mul(t, -0.03)), t, n[2] ? n : Z1, 0.075, 0.018);
        moulding(s, ellipse(0.485, 0.64, 64), 0.05, [[0.045, 0], [0.04, 0.02], [0, 0.026], [-0.04, 0.02], [-0.045, 0]]);
        cable(s, flat(ellipse(0.555, 0.725, 150), 0.07), 0.028, { up: Z1, n: 8, ridge: { n: 4, amp: 0.2, turn: 200 } });
        for (const [t, h, y, w] of [['Von', 0.1, 0.335, 0.2], ['Kaiser', 0.1, 0.165, 0.34], ['Franz Joseph I.', 0.1, -0.005, 0.68], ['errichtet', 0.1, -0.165, 0.37], ['1865.', 0.095, -0.33, 0.28]] as Array<[string, number, number, number]>)
          s.at({ pos: [0, y, z - slope * y * y], rx: (-Math.atan(2 * slope * y) * 180) / Math.PI }, () => letter(s, t, [0, 0, 0], h, w, INK, { ...GOTHIC, bend: R }));
        for (const q of [-1, 1]) for (const a of [0.5, 0.1, -0.3]) leaf(s, [q * 0.04, -0.75, 0.09], norm([q, a, 0.1]), Z1, 0.17, 0.035, { fine: true });
        boss(s, [0, -0.75, 0.09], X1, Y1, Z1, [0.05, 0.045, 0.04]);
        closedCrown(s, [0, 0.67, 0.13], 0.17);
        s.tone = B;
      });
      s.at({ pos: [0, 3.22, -3.61], ry: 180 }, () => { s.tone = D; lionArms(s); s.tone = B; });

      // bronze socle with hollowed flanks
      const y0 = 5.32;
      const sole = cut(1.6, 3.1, 0.55);
      courses(s, sole, [[0.5, y0, 0.5, y0 + 0.08], [0.42, y0 + 0.08, 0.4, y0 + 0.42], [0.34, y0 + 0.42, 0.18, y0 + 0.68], [0.18, y0 + 0.68, 0.07, y0 + 1.0], [0.07, y0 + 1.0, 0.02, y0 + 1.5], [0.06, y0 + 1.5, 0.14, y0 + 1.58], [0.14, y0 + 1.58, 0.14, y0 + 1.72], [0.14, y0 + 1.72, 0.02, y0 + 1.78]], B);
      for (const { p, n, t } of along(sole(0.14), y0 + 1.65, 0.2)) {
        boss(s, p, t, Y1, n, [0.066, 0.058, 0.045], { n: 12, front: n });
        cable(s, Array.from({ length: 10 }, (_, i): V3 => { const a = (-200 + 24.4 * i) * D2R; return add(p, add(mul(t, Math.cos(a) * 0.084), [0, 0.004 + Math.sin(a) * 0.066, 0])); }), 0.012, { n: 4, up: n, front: n });
      }
      const top = y0 + 1.78;
      const g = { fruit: 0.25, ribbon: 5, leaf: 0.21, wide: 0.27, fine: true };
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) festoon(s, curve([[sx * 2.08, y0 + 0.27, sz * 0.95], [sx * 2.12, y0 + 0.27, sz * 1.7], [sx * 2.08, y0 + 0.27, sz * 3.0]], 8), 0.155, { ...g, front: [sx, 0.3, 0], back: sz < 0 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) festoon(s, curve([[0, y0 + 0.27, sz * 3.58], [sx * 0.6, y0 + 0.27, sz * 3.6], [sx * 1.45, y0 + 0.27, sz * 3.56]], 8), 0.155, { ...g, front: [0, 0.3, sz] });
      for (const sx of [-1, 1]) s.at({ pos: [sx * 1.86, y0 + 0.04, 0], ry: sx * 90, rx: -9 }, () => battle(s, false, sx > 0 ? [['Peterwardein', 0.105, 0.075, 0.58], ['1716', 0.095, -0.08, 0.2]] : []));
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.at({ pos: [x * 1.63, y0 + 0.04, z * 3.13], ry: z > 0 ? x * 45 : x * 135, rx: -11 }, () => battle(s, true, x > 0 && z > 0 ? [['Belgrad', 0.1, 0.075, 0.37], ['1717', 0.09, -0.08, 0.2]] : []));
      s.at({ pos: [0, y0 + 0.98, 3.24], rx: -13, scale: 0.86 }, () => {
        const shield = foils([[0, 0.13, 0.36], [0.17, 0, 0.36], [-0.17, 0, 0.36], [0, -0.14, 0.34]]);
        plate(s, twin([[0, 0.72], [0.2, 0.7], [0.26, 0.56], [0.44, 0.48], [0.62, 0.44], [0.72, 0.24], [0.7, -0.06], [0.6, -0.4], [0.49, -0.86], [0.42, -0.62], [0.3, -0.52], [0.16, -0.62], [0, -0.7]]), 0, 0.075, { far: true });
        plate(s, shield, 0, 0.1);
        moulding(s, shield, 0.075, [[0.05, 0], [0.05, 0.03], [0.038, 0.046], [0.02, 0.044], [0.014, 0.026], [-0.006, 0.032], [-0.012, 0.025]]);
        inscribe(s, [['Prinz Eugen', 0.18, 0.15, 0.86], ['der edle Ritter', 0.18, -0.14, 0.88]], 0.1, INK, { ...GOTHIC, depth: 0.02 });
        for (const q of [-1, 1]) {
          scroll(s, [q * 0.55, 0.36, 0.1], X1, Y1, 0.11, q, { w: 0.06, a0: q > 0 ? 0 : Math.PI, deep: 1.4, lead: curve([[q * 0.5, -0.84, 0.05], [q * 0.63, -0.45, 0.08], [q * 0.74, -0.08, 0.09], [q * 0.75, 0.18, 0.1], [q * 0.69, 0.3, 0.1]], 7) });
          festoon(s, curve([[q * 0.58, 0.24, 0.13], [q * 0.62, -0.05, 0.15], [q * 0.7, -0.4, 0.14], [q * 0.8, -0.72, 0.14]], 8), (t) => 0.03 + 0.03 * t, { leaf: 0.1 });
          scroll(s, [q * 0.24, -0.6, 0.1], X1, Y1, 0.1, -q, { w: 0.04, a0: q > 0 ? 1.2 : 1.94 });
          scroll(s, [q * 0.3, 0.66, 0.08], X1, Y1, 0.075, q, { w: 0.04, a0: q > 0 ? 2.6 : 0.54 });
          for (const [a, l] of [[0.5, 0.2], [0.05, 0.24], [-0.4, 0.18]]) leaf(s, [q * 0.36, 0.6, 0.07], norm([q, a, 0.15]), Z1, l, 0.045, { fine: true, lift: 0.3 });
        }
        for (let i = -3; i <= 3; i++) {
          leaf(s, [0, 0.6, 0.08], [Math.sin(i * 0.42), Math.cos(i * 0.42), 0.05], Z1, 0.26 - Math.abs(i) * 0.025, 0.036, { fine: true, lift: 0.3 });
          leaf(s, [0, -0.62, 0.12], [Math.sin(i * 0.36), Math.cos(i * 0.36), 0.05], Z1, 0.24 - Math.abs(i) * 0.02, 0.036, { fine: true, lift: 0.2 });
        }
        s.at({ pos: [0, -0.5, 0.17], rx: 13, scale: 1.05 }, () => {
          s.piece(() => sculptHead(s, (x, y, z) => [x, y, z], [X1, Y1, Z1], 1, B, { fem: true, child: false, age: 0.2, shout: false, ears: false }), 0.009);
          s.piece(() => s.ell([0, 0.078, -0.035], [0.088, 0.085, 0.09], { m: B }), 0.009);
          for (const q of [-1, 1]) for (let i = 0; i < 6; i++) {
            const u = i / 5, w = 0.012 * Math.sin(i * 2.3);
            cable(s, curve([[0, 0.14 + 0.025 * u, 0.075 - 0.09 * u], [q * (0.045 + 0.01 * u), 0.125 + 0.025 * u, 0.075 - 0.09 * u], [q * (0.074 + 0.014 * u), 0.085 + 0.01 * u, 0.06 - 0.08 * u], [q * (0.082 + 0.03 * u) + w, 0.05, 0.04 - 0.06 * u], [q * (0.075 + 0.05 * u), -0.01 + w, 0.05 - 0.05 * u], [q * (0.1 + 0.05 * u), -0.05, 0.04 - 0.04 * u]], 4), (t) => 0.018 - 0.01 * t, { n: 6 });
          }
        });
        for (const q of [-1, 1]) cloth(s, (([[0.1, -0.62, 0.12], [0.2, -0.64, 0.12]] as V3[]).map((a, i): V3[] => [a, [0.12 + i * 0.12, -0.8, 0.14], [0.1 + i * 0.14, -0.98, 0.14]]).reduce((g, col, i) => (col.forEach((p, k) => (g[k] ??= [])[q > 0 ? i : 1 - i] = [q * p[0], p[1], p[2]]), g), [] as V3[][])), { folds: 2, amp: 0.012 });
      });

      // trophies the horse leaps over: a fallen tent, turban, standards with crescents
      s.piece(() => {
        s.ell([0, top - 0.02, 0.1], [1.35, 0.16, 2.7], { k: 0.1 });
        s.ell([0, top + 0.02, 1.7], [0.72, 0.5, 0.75], { k: 0.15 });
        s.ell([0.1, top + 0.05, 0.75], [0.6, 0.24, 0.8], { k: 0.15 });
        const pole = (a: V3, b: V3) => { s.limb(a, b, 0.045, 0.04, { k: 0.01 }); const d = norm(sub(b, a)); s.ball(add(b, mul(d, -0.12)), 0.075, { k: 0.02 }); crescent(s, add(b, mul(d, 0.05)), d, norm(cross(d, X1)), 0.17); };
        pole([0.0, top + 0.3, 1.2], [0.08, top + 1.12, 2.25]);
        pole([0.35, top + 0.15, 1.6], [0.5, top + 0.4, 2.95]);
        s.limb([-0.2, top + 0.6, 1.5], [-0.4, top + 1.0, 1.95], 0.05, 0.012, { k: 0.01 });
        thrown(s, top, [[0.1, 2.55, 0.35, 0.16, 0.1], [0.05, 2.1, 0.7, 0.62, 0.15], [0, 1.6, 0.85, 0.72, 0.1], [0.1, 1.05, 0.8, 0.42, -0.1], [0.2, 0.5, 0.6, 0.3, -0.2], [0.3, 0.0, 0.4, 0.1, -0.2]], { folds: 7, seed: 4 });
        thrown(s, top, [[-0.95, 2.3, 0.18, 0.1, 0.3], [-0.72, 1.85, 0.36, 0.42, 0.25], [-0.62, 1.3, 0.42, 0.5, 0.1], [-0.72, 0.75, 0.42, 0.3, -0.1], [-0.85, 0.2, 0.25, 0.1, -0.1]], { folds: 5, amp: 0.07, seed: 7 });
        thrown(s, top, [[0.8, 2.5, 0.2, 0.1, -0.2], [0.78, 1.95, 0.32, 0.36, -0.2], [0.85, 1.4, 0.32, 0.36, -0.1], [0.92, 0.85, 0.28, 0.22, 0.1]], { folds: 4, amp: 0.06, seed: 9 });
        for (const q of [-1, 1]) {
          // domed helmet and its turban roll, tassels of the flags
          s.ball([q * 1.0, top + 0.18, 0.3 - q * 0.2], 0.19, { k: 0.02 });
          s.ring([q * 1.0, top + 0.13, 0.3 - q * 0.2], 0.19, 0.06, norm([q * 0.4, 1, 0]), { k: 0.02 });
          s.tube(spline([[q * 0.7, top + 0.42, 1.9], [q * 1.0, top + 0.22, 2.0], [q * 1.1, top + 0.08, 1.7]], 4), [0.03, 0.03, 0.03, 0.03, 0.03, 0.04, 0.05, 0.06, 0.05], { k: 0.02, folds: { n: 4, amp: 0.01, twist: 2 } });
        }
        s.tube(spline([[-0.95, top + 0.1, 1.5], [-0.35, top + 0.66, 1.7], [0.45, top + 0.66, 1.8], [0.95, top + 0.12, 2.15]], 4), 0.055, { k: 0.02, folds: { n: 4, amp: 0.014, twist: 3 } });
      }, 0.055);

      s.at({ pos: [0, top + 0.02, 0], scale: 2.2 }, () => s.piece(() => {
        const h = steed(s, {
          pitch: 25, hip: [0, 0.92, -0.66], girth: 1.1, long: 1.1, cut: 1.15,
          fl: { arm: 117, can: 20, past: -24, hoof: -38, e: [0, 0.08, 0.04], out: 0.06 }, fr: { arm: 97, can: 26, past: -12, hoof: -22, e: [0, 0.04, 0.04], out: 0.1 },
          hl: { on: [0.17, 0.05, -0.06], can: 76, past: 74 }, hr: { on: [-0.17, 0.05, 0.08], can: 78, past: 74 },
          neck: { a0: 104, a1: 14, w: 1.4, len: 1.04, yaw: -5 }, head: { nose: 62, yaw: -6, size: 1.1 },
        });
        s.detail(() => {
          mane(s, h, -1, 19, (t) => 0.36 - 0.1 * t, { wave: 0.016, r: 0.029, back: 0.15 });
          mane(s, h, 1, 12, () => 0.09, { wave: 0.01, r: 0.027 });
          forelock(s, h, 8, 0.22, { sweep: 0.05 });
          // two plaits with bows hanging from the mane
          for (const t of [0.42, 0.6]) {
            const a = cling(s, h.N(t, -1.1, 0.2), 0.03);
            for (let i = 0; i < 9; i++) s.ell(add(a, [(i % 2 ? 0.01 : -0.01) - 0.012 * i, -0.045 * i, 0.012 * i]), [0.03, 0.034, 0.03], { k: 0.004 });
            for (const q of [-1, 1]) s.ell(add(a, [-0.11, -0.41, 0.1 + q * 0.04]), [0.02, 0.03, 0.045], { k: 0.006, rx: q * 25 });
          }
        }, 0.045, 0.8);
        s.detail(() => {
          const d = h.dock;
          s.ball(add(d, [0, 0.03, -0.03]), 0.085, { k: 0.02 });
          for (const q of [-1, 1]) s.ell(add(d, [q * 0.07, 0.07, -0.02]), [0.055, 0.045, 0.05], { k: 0.01 });
          locks(s, [add(d, [0, -0.02, 0.06]), add(d, [0, 0.04, -0.12]), add(d, [0.01, -0.12, -0.34]), add(d, [0.02, -0.42, -0.36]), [0.02, 0.38, d[2] - 0.14], [0.02, 0.12, d[2] - 0.02], [0.02, 0.0, d[2] + 0.04]], [0.06, 0.08, 0.14, 0.17, 0.16, 0.15, 0.14], 15, { wave: 0.9, w: 1.7, tip: 0.12 });
        }, 0.05, 0.8);
        // housing with an embroidered border, holsters, girth, breast strap
        const cl = saddleCloth(s, h, -0.42, 0.42, 1.12, { drop: 0.04, amp: 0.005 });
        s.detail(() => {
          for (const g of cl) {
            const R = g.length - 1;
            piping(s, [...g.map((r) => r[0]).slice(4), ...g[R], ...g.map((r) => r[r.length - 1]).slice(4).reverse()], 0.013);
            piping(s, [...g.map((r) => r[3]).slice(5, R - 2), ...g[R - 3].slice(3, -3), ...g.map((r) => r[r.length - 4]).slice(5, R - 2).reverse()], 0.009);
            for (let i = 1; i < 12; i++) s.ell(cling(s, lerp(g[R - 1][i * 2], g[R - 2][i * 2], 0.4), 0.004), [0.02, 0.02, 0.02], { k: 0.006 });
          }
          for (const sx of [-1, 1]) {
            const a = h.B(sx * 0.26, 1.6, 0.47), b = h.B(sx * 0.4, 1.22, 0.72);
            s.limb(a, b, 0.066, 0.046, { k: 0.01 });
            s.limb(b, add(b, mul(norm(sub(b, a)), 0.07)), 0.032, 0.038, { k: 0.006 });
            s.limb(add(a, [sx * 0.01, 0.02, 0]), lerp(a, b, 0.5), 0.078, 0.082, { k: 0.008, folds: { n: 7, amp: 0.008 } });
            for (let i = 0; i < 4; i++) s.tube([lerp(a, b, 0.55), add(lerp(a, b, 0.6), [sx * 0.05, -0.1, -0.05 + i * 0.045]), add(lerp(a, b, 0.62), [sx * 0.04, -0.24 - 0.03 * (i % 2), -0.07 + i * 0.05])], [0.045, 0.04, 0.02], { k: 0.01 });
          }
          strap(s, [h.B(0.34, 1.3, 0.3), h.B(0.33, 1.25, 0.55), h.B(0.24, 1.23, 0.82), h.B(0, 1.2, 0.98), h.B(-0.24, 1.23, 0.82), h.B(-0.33, 1.25, 0.55), h.B(-0.34, 1.3, 0.3)], 0.03);
          strap(s, [h.B(0, 1.18, 0.97), h.B(0, 1.05, 0.95), h.B(0, 0.92, 0.82)], 0.02);
          const ro = cling(s, h.B(0, 1.2, 1.0), 0.006);
          for (let i = 0; i < 8; i++) s.ball(add(ro, mul(add(mul(X1, Math.cos(i * 0.785)), mul(h.up, Math.sin(i * 0.785))), 0.04)), 0.02, { k: 0.006 });
          s.ball(ro, 0.026, { k: 0.004 });
          for (const z of [0.12, 0.2]) strap(s, [h.B(0.4, 1.15, z), h.B(0.33, 0.93, z), h.B(0, 0.8, z), h.B(-0.33, 0.93, z), h.B(-0.4, 1.15, z)], 0.025);
          s.tube(spline([h.B(0.2, 1.52, 0.36), h.B(0.1, 1.7, 0.39), h.B(0, 1.74, 0.4), h.B(-0.1, 1.7, 0.39), h.B(-0.2, 1.52, 0.36)], 3), 0.035, { k: 0.02 });
        }, 0.044, 0.8);
        const c = rider(s, h.B(0, 1.62, 0.04), 0.89, {
          hair: 'allonge', girth: 1.0, lean: -5, twist: 6, head: { yaw: 22, pitch: 2 }, headScale: 1.1, age: 0.55, traits: { nose: 1.2, hook: 0.7, long: 1.12, hollow: 0.7 },
          locks: { wave: 0.02 },
          handL: [0.08, 1.24, 0.27], elbowL: [1, -0.15, -0.3], handR: [-0.33, 1.3, 0.4], elbowR: [-0.9, -0.6, -0.2], holdR: [-0.2, 0.66, 0.72], gripRadius: 0.022,
          footL: [0.43, 0.34, 0.32], footR: [-0.43, 0.34, 0.32], kneeL: [0.55, 0.5, 1], kneeR: [-0.55, 0.5, 1],
        }, (c) => {
          const { s, j, T, H } = c;
          bodice(c, 0.195, 0.162, { folds: 11, amp: 0.014 });
          creases(c, 0.06, 0.021);
          for (const sg of [-1, 1] as Side[]) {
            const [K, F] = legOf(j, sg);
            around(s, [T(sg * 0.09, 0.02, 0), lerp(T(sg * 0.09, 0, 0), K, 0.5), K, lerp(K, F, 0.2)], [0.13, 0.115, 0.092, 0.08], { folds: 6, amp: 0.016 });
            sleeve(c, sg, 0.07, { amp: 0.032 });
            // cuff of embroidered cloth folded back wide
            around(s, [onArm(j, sg, 1.42), onArm(j, sg, 1.6), onArm(j, sg, 1.86)], [0.08, 0.096, 0.1], { folds: 7, amp: 0.012, top: 0.7, seed: 6 });
            skirt(c, sg, { knee: 0.62, side: 0.42, back: 0.46, amp: 0.045, folds: 9 });
            const b = boot(c, sg, 1.02, 0.056, 0.098, { wrinkle: 0.012, top: 0.016 });
            s.limb(lerp(K, F, -0.05), lerp(K, F, 0.14), 0.1, 0.094, { k: 0.012 });
            c.p(() => {
              stirrup(s, F, b.d, null);
              // spur leather across the instep
              s.limb(b.P(0.03, 0.03, 0.04), b.P(0.03, 0.03, -0.04), 0.03, 0.03, { k: 0.008 });
            });
            // steel shoulder cape: plate over the shoulder with a raised rim
            s.sheet([
              [T(sg * 0.06, 0.55, 0.08), T(sg * 0.1, 0.585, 0.0), T(sg * 0.06, 0.55, -0.09)],
              [T(sg * 0.13, 0.48, 0.135), T(sg * 0.2, 0.55, 0.0), T(sg * 0.13, 0.48, -0.13)],
              [T(sg * 0.17, 0.38, 0.13), T(sg * 0.265, 0.43, 0.0), T(sg * 0.17, 0.38, -0.13)],
            ], 0.026, { k: 0.008 });
            c.p(() => s.tube(spline([T(sg * 0.02, 0.36, 0.17), T(sg * 0.17, 0.37, 0.137), T(sg * 0.272, 0.42, 0.0), T(sg * 0.17, 0.37, -0.137), T(sg * 0.02, 0.36, -0.16)], 4).map((p) => cling(s, p, 0.004)), 0.0115, { k: 0.004 }));
          }
          s.sheet([[T(-0.07, 0.54, 0.09), T(0, 0.53, 0.105), T(0.07, 0.54, 0.09)], [T(-0.14, 0.46, 0.14), T(0, 0.44, 0.165), T(0.14, 0.46, 0.14)], [T(-0.13, 0.36, 0.155), T(0, 0.33, 0.18), T(0.13, 0.36, 0.155)]], 0.026, { k: 0.008 });
          sash(c, 0.1, 0.172, 4, 0.025, 0.012);
          c.p(() => {
            for (let i = 0; i < 5; i++) s.ball(cling(s, T(0.0, 0.3 - i * 0.036, 0.19), 0.003), 0.0115, { k: 0.003 });
            // lace cravat, Fleece on its ribbon
            for (let i = 0; i < 5; i++) s.tube([T((i - 2) * 0.014, 0.57, 0.08), T((i - 2) * 0.022, 0.51, 0.135), T((i - 2) * 0.026, 0.42 - 0.01 * (i % 2), 0.165)], [0.016, 0.02, 0.016], { k: 0.006 });
            s.ring(T(0, 0.585, 0), 0.066, 0.02, [0, 1, 0.1], { k: 0.01, });
            hanger(s, T(0.23, 0.05, -0.02), norm([0.1, -0.62, 0.62]), 0.98, [0.2, 0.6, 0.7], { basket: true });
            const d = norm([-0.2, 0.66, 0.72]);
            const g = j.gripR;
            s.limb(add(g, mul(d, -0.09)), add(g, mul(d, 0.34)), 0.022, 0.022, { k: 0.003 });
            for (const t of [-0.09, 0.31, 0.34]) s.ball(add(g, mul(d, t)), 0.031, { k: 0.004 });
          });
          // cocked hat edged with feathers
          c.f(() => {
            const R = (a: number, q: number): V3 => {
              const k = Math.max(0, Math.cos(1.5 * ((((a + 180) % 360) - 180) * D2R))) ** 2;
              const r = 0.096 + (0.03 + 0.075 * k) * q;
              return H(Math.sin(a * D2R) * r, 0.082 + q ** 1.4 * (0.12 - 0.05 * k), Math.cos(a * D2R) * r * 1.05 - 0.012);
            };
            const as = Array.from({ length: 37 }, (_, i) => i * 10);
            s.sheet([0, 0.35, 0.7, 1].map((q) => as.map((a) => R(a, q))), 0.017, { k: 0.004 });
            s.limb(H(0, 0.1, -0.012), H(0, 0.145, -0.012), 0.096, 0.082, { k: 0.015 });
            // ribbon rosettes at the corners
            for (const a0 of [0, 120, 240]) for (let i = 0; i < 14; i++) { const p = R((a0 + (((i * 0.382) % 1) - 0.5) * 62 + 360) % 360, 0.72 + 0.36 * ((i * 0.618) % 1)); s.ell(add(p, [0, -0.012 + (i % 4) * 0.007, 0]), [0.034, 0.018, 0.024], { k: 0.006, ry: i * 50, rx: i * 35 }); }
          });
        }, 0.02);
        bridle(s, h, { hand: c.W(c.j.gripL), curb: true, sag: 0.03, r: 0.017 });
      }, 0.05));
    },
  },
  {
    id: 'erzherzog-karl',
    name: 'Erzherzog-Karl-Denkmal',
    place: 'Heldenplatz',
    artist: 'Anton Dominik Fernkorn',
    year: '1860',
    about: 'Archduke Charles, victor of Aspern (1809), turns in the saddle with the regimental flag. The horse rears on its hind legs alone, a feat of casting; it faces Prince Eugene across the Heldenplatz.',
    x: -502.3,
    z: -64.4,
    facing: 138,
    photo: 'erzherzog-karl',
    clear: 10,
    build: (s) => {
      const st = '#e2dccd';
      const B = '#50695f';
      const D = '#3c4a44';
      s.tone = st;
      s.nearTris = 92000;
      s.farTris = 18000;
      // terrace with bollards, pedestal with projecting middle bays
      const terrace = cut(5.3, 6.7, 1.3);
      courses(s, terrace, [[0, 0, 0, 0.36], [0.08, 0.36, 0.08, 0.46]], 'graniteLight');
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.lathe([[0.4, 0], [0.36, 0.5], [0.4, 0.55], [0.36, 0.66], [0.14, 0.74], [0, 0.74]], 'graniteLight', 16, x * 4.98, z * 6.38);
      const M = [[0.62, 0.46, 0.62, 0.64], [0.44, 0.64, 0.44, 1.0], [0.44, 1.0, 0.3, 1.1], [0.3, 1.1, 0.3, 1.5], [0.3, 1.5, 0.1, 1.66], [0.05, 1.66, 0, 1.74], [0, 1.74, 0, 3.86], [0.06, 3.86, 0.06, 3.94], [0.08, 3.96, 0.24, 4.12], [0.38, 4.12, 0.38, 4.36], [0.38, 4.36, 0.26, 4.46], [0.16, 4.46, 0.16, 4.55]];
      courses(s, cut(2.7, 4.0, 0.78), M);
      courses(s, rect(2.78, 1.15), M);
      courses(s, rect(1.12, 4.08), M);
      s.tone = D;
      for (const sx of [-1, 1]) s.at({ pos: [sx * 2.78, 2.8, 0], ry: sx * 90 }, () => {
        s.block([0, 0, 0.025], [1.38, 1.95, 0.05], D);
        const box = (a: number, b: number): P2[] => [[a, -b], [a, b], [-a, b], [-a, -b], [a, -b]];
        moulding(s, box(0.6, 0.885), 0.05, [[0.09, 0], [0.09, 0.012], [0.06, 0.045], [0.044, 0.045], [0.04, 0.03], [-0.056, 0.03], [-0.062, 0.045], [-0.074, 0.045], [-0.08, 0.026], [-0.095, 0.022], [-0.1, 0]]);
        for (const q of [-1, 1]) {
          cable(s, Array.from({ length: 151 }, (_, i): V3 => [q * 0.594, -0.8 + (1.6 * i) / 150, 0.084]), 0.034, { n: 8, up: Z1, flat: 0.8, ridge: { n: 3, amp: 0.45, turn: q * 60 } });
          cable(s, Array.from({ length: 95 }, (_, i): V3 => [-0.51 + (1.02 * i) / 94, q * 0.88, 0.084]), 0.034, { n: 8, up: Z1, flat: 0.8, ridge: { n: 3, amp: 0.45, turn: q * 38 } });
          for (const y of [-0.88, 0.88]) {
            s.block([q * 0.594, y, 0.09], [0.09, 0.09, 0.02], D);
            for (let i = 0; i < 12; i++) { const a = i * 30 * D2R; boss(s, [q * 0.594 + Math.cos(a) * 0.03, y + Math.sin(a) * 0.03, 0.098], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], Z1, [0.012, 0.0075, 0.01], { n: 6 }); }
            boss(s, [q * 0.594, y, 0.1], X1, Y1, Z1, [0.016, 0.016, 0.018], { n: 10 });
          }
        }
        if (sx < 0) inscribe(s, [['Dem', 0.135, 0.5, 0.28], ['beharrlichen', 0.135, 0.255, 0.705], ['Kämpfer', 0.135, 0.015, 0.56], ['für', 0.135, -0.23, 0.195], ['Deutſchlands Ehre', 0.135, -0.47, 0.97]], 0.05, INK, { ...GOTHIC, depth: 0.018 });
      });
      // arms of the house on crossed cannon, crown above, collar of the Fleece below
      for (const sz of [-1, 1]) s.at({ pos: [0, 2.76, sz * 4.09], ry: sz > 0 ? 0 : 180 }, () => {
        const box = (a: number, b: number): P2[] => [[a, -0.06 - b], [a, b - 0.06], [-a, b - 0.06], [-a, -0.06 - b], [a, -0.06 - b]];
        s.block([0, -0.06, 0.015], [1.62, 1.72, 0.05], D);
        moulding(s, box(0.7, 0.75), 0.04, [[0.11, 0], [0.11, 0.012], [0.08, 0.034], [0.065, 0.034], [0.06, 0.02], [-0.065, 0.02], [-0.07, 0.036], [-0.082, 0.036], [-0.09, 0]]);
        for (const [a, b, n] of [[0, 0.75, 8], [0.7, 0, 9]]) for (const q of [-1, 1]) for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * 0.148, p: V3 = a ? [q * a, u - 0.06, 0.062] : [u, q * b - 0.06, 0.062];
          tendril(s, p, 0.05, i % 2 ? 1 : -1, a ? 90 : 0);
        }
        for (const [x, y] of [[-0.7, 0.75], [0.7, 0.75], [-0.7, -0.75], [0.7, -0.75], [-0.7, 0], [0.7, 0]]) for (const [r, h] of [[0.058, 0.03], [0.036, 0.06]]) boss(s, [x, y - 0.06, 0.058], X1, Y1, Z1, [r, r, h], { n: 14 });
        // plate behind the shield, cannon
        plate(s, twin([[0, 0.7], [0.2, 0.7], [0.27, 0.64], [0.22, 0.52], [0.52, 0.42], [0.6, 0.3], [0.56, -0.1], [0.6, -0.2], [0.48, -0.42], [0.28, -0.56], [0, -0.6]]), 0.04, 0.09);
        for (const q of [-1, 1]) {
          const [a, d] = [[q * -0.585, -0.36, 0.12] as V3, norm([q * 1.1, 1.0, 0])], L = 1.5;
          const bore = [[0, 0.02], [0.02, 0.045], [0.05, 0.045], [0.06, 0.03], [0.075, 0.05], [0.08, 0.1], [0.11, 0.1], [0.115, 0.085], [0.6, 0.075], [0.84, 0.068], [0.845, 0.084], [0.86, 0.084], [0.865, 0.072], [0.93, 0.08], [0.935, 0.1], [0.95, 0.1], [0.955, 0.088], [0.985, 0.096], [0.99, 0.08]];
          cable(s, bore.map(([u]) => add(a, mul(d, u * L))), (u) => bore[Math.round(u * (bore.length - 1))][1], { n: 16, crease: 40 });
          boss(s, add(a, mul(d, 0.991 * L)), norm(cross(d, Z1)), Z1, d, [0.055, 0.055, 0.004], { n: 14, ao: 0.2 });
        }
        arms(s);
        closedCrown(s, [0, 0.66, 0.2], 0.27);
      });
      // chamfers: double eagle on a laurel wreath
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.at({ pos: [x * 2.31, 2.62, z * 3.61], ry: z > 0 ? x * 45 : x * 135 }, () => {
        const box = (a: number, b: number, c: number): P2[] => [[a - c, -b], [a, c - b], [a, b - c], [a - c, b], [c - a, b], [-a, b - c], [-a, c - b], [c - a, -b], [a - c, -b]].map(([u, v]): P2 => [u, v - 0.18]);
        s.block([0, -0.18, 0.015], [0.7, 1.36, 0.05], D);
        moulding(s, box(0.335, 0.665, 0.001), 0.04, [[0.015, 0], [0.012, 0.016], [-0.012, 0.016], [-0.018, 0]]);
        moulding(s, box(0.255, 0.575, 0.1), 0.04, [[0.032, 0], [0.03, 0.022], [0.018, 0.026], [0.012, 0.014], [-0.012, 0.014], [-0.018, 0.026], [-0.028, 0.022], [-0.032, 0]]);
        for (const [q, y] of [[-1, 0.4], [1, 0.4], [-1, -0.76], [1, -0.76]]) for (const [r, h] of [[0.052, 0.02], [0.038, 0.036], [0.02, 0.06]]) boss(s, [q * 0.283, y, 0.04], X1, Y1, Z1, [r, r, h], { n: 14 });
        // laurel wreath round the emperor's cipher FJ
        const ring = oval([0, -0.11, 0.1], X1, Y1, 0.245, 0.27, 48);
        for (const half of [ring.slice(12, 37), [...ring.slice(36, 48), ...ring.slice(0, 13)].reverse()]) festoon(s, half, 0.045, { leaf: 0.12, wide: 0.24, fine: true, fruit: 0.07, back: true });
        doubleEagle(s);
        moulding(s, ellipse(0.17, 0.195, 40).map(([u, v]): P2 => [u, v - 0.11]), 0.04, [[0.006, 0], [0.004, 0.01], [-0.004, 0.01], [-0.006, 0]]);
        const sign = (r: number, ...p: number[][]) => cable(s, curve(p.map(([u, v]): V3 => [u, v - 0.11, 0.05]), 5), (a) => r * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, a * 1.1))), { n: 6, up: Z1, flat: 0.8 });
        sign(0.011, [-0.075, 0.075], [-0.1, 0.055], [-0.085, 0.035], [-0.062, 0.055], [-0.07, 0.1], [-0.02, 0.12], [0.05, 0.1], [0.095, 0.115], [0.1, 0.09], [0.08, 0.085]);
        sign(0.015, [-0.01, 0.105], [-0.03, 0.02], [-0.02, -0.06], [-0.055, -0.115], [-0.1, -0.09], [-0.1, -0.05], [-0.07, -0.045]);
        sign(0.009, [-0.03, 0.01], [0.0, 0.03], [0.03, 0.01], [0.035, 0.035]);
        sign(0.01, [-0.02, 0.055], [0.02, 0.07], [0.06, 0.045], [0.11, 0.055], [0.12, 0.035]);
        sign(0.015, [0.075, 0.05], [0.055, -0.02], [0.065, -0.08], [0.03, -0.135], [-0.015, -0.125], [-0.015, -0.09], [0.01, -0.085]);
        for (const q of [-1, 1]) { tendril(s, [q * 0.1, -0.56, 0.042], 0.06, q, 90); tendril(s, [q * 0.05, -0.66, 0.042], 0.045, -q, 90); }
      });
      // stone drum: bronze laurel below, lattice above, shields and ribbons with his battles between them
      const y0 = 4.55;
      const drum = rounded(2.05, 3.35, 1.45, 8);
      courses(s, drum, [[0.28, y0, 0.28, y0 + 0.07], [0.12, y0 + 0.3, 0.12, y0 + 0.35], [0.05, y0 + 0.35, -0.05, y0 + 1.24], [0.0, y0 + 1.24, 0.08, y0 + 1.33], [0.08, y0 + 1.33, 0.08, y0 + 1.38], [0.06, y0 + 1.48, -0.12, y0 + 1.6]], '#c9cdbd');
      s.tone = B;
      const run = (g: number, y: number, step: number) => { const o = drum(g), l = along(o, y, 0.01).length * 0.01, at = along(o, y, 0.01); return Array.from({ length: Math.round(l / step) }, (_, i) => at[Math.floor((i * at.length) / Math.round(l / step))]); };
      const low = run(0.14, y0 + 0.19, 0.12).map(({ p }) => p);
      for (let i = 0; i < 12; i++) {
        const a = Math.round((i * low.length) / 12), b = Math.round(((i + 1) * low.length) / 12), m = low[(a + b) >> 1];
        festoon(s, Array.from({ length: b - a + 1 }, (_, j) => low[(a + j) % low.length]), 0.125, { leaf: 0.22, wide: 0.2, fine: true, fruit: 0.08, front: norm([m[0], 0.8, Math.sign(m[2]) * Math.max(0, Math.abs(m[2]) - 1.9)]) });
      }
      const rail = run(0.06, y0 + 1.43, 0.225);
      cable(s, [...rail, rail[0]].map(({ p }) => p), 0.07, { n: 8, far: true, front: null, ao: 0.7 });
      rail.forEach(({ p, n }, i) => {
        const q = rail[(i + 1) % rail.length].p, on = (u: number, a: number, r = 0.074): V3 => add(lerp(p, q, u), add(mul(n, Math.cos(a) * r), [0, Math.sin(a) * r, 0]));
        for (const g of [-1, 1]) cable(s, [0, 1, 2, 3, 4].map((j) => on(0.5 + g * (j / 4 - 0.5), 1.35 - j * 0.675)), 0.011, { n: 4, front: n });
        const m = on(0, 0.1), f = norm(add(n, [0, 0.1, 0]));
        for (const [r, h] of [[0.045, 0.012], [0.03, 0.028]]) boss(s, m, norm(cross(Y1, n)), Y1, f, [r, r, h], { n: 8, front: n });
        boss(s, on(0.5, -0.75), norm(cross(Y1, n)), norm([-n[0], 1, -n[2]]), norm(add(n, [0, -1, 0])), [0.03, 0.03, 0.022], { n: 8, front: n });
      });
      const names: Record<number, [string, string, string]> = {
        [-5]: ['Amberg', '24 Aug.', '1796'], [-4]: ['Würzburg', '3 Sept.', '1796'], [-3]: ['Limburg', '16 Sept.', '1796'], [-2]: ['Emmendingen', '19 Octob.', '1796'], [-1]: ['Schliengen', '24 Octob.', '1796'],
        0: ['Kehl', 'Jänn.', '1797'], 1: ['Oſtrach', '21 März', '1799'], 2: ['Stockach', '26 März', '1799'], 3: ['Zürich', 'Juni', '1799'],
      };
      const ring = along(drum(0), y0 + 0.8, 0.01), from = ring.reduce((b, { p }, i) => (p[0] < 0 && Math.abs(p[2]) < Math.abs(ring[b].p[2]) ? i : b), ring.findIndex(({ p }) => p[0] < 0)), sense = ring[from].t[2] > 0 ? 1 : -1;
      for (let i = -14; i < 14; i++) {
        const { p, n } = ring[(((from + sense * Math.round((i * ring.length) / 28)) % ring.length) + ring.length) % ring.length];
        s.at({ pos: p, ry: Math.atan2(n[0], n[2]) / D2R, rx: -6.4 }, () => (i % 2 ? battleRibbon : battleShield)(s, Math.abs(i >> 1) % 3, names[i]));
      }
      const top = y0 + 1.6;
      // trampled standards and arms under the forelegs
      s.piece(() => {
        s.ell([0, top - 0.06, -0.1], [1.35, 0.14, 2.6], { k: 0.1 });
        s.ell([0, top, 1.75], [0.95, 0.3, 0.95], { k: 0.2 });
        for (const [a, b] of [[[0.8, top + 0.12, 0.6], [0.35, top + 0.62, 2.5]], [[-0.6, top + 0.12, 0.8], [-0.2, top + 0.68, 2.45]], [[0.3, top + 0.35, 1.2], [0.9, top + 0.42, 0.55]]] as V3[][]) { s.limb(a, b, 0.04, 0.035, { k: 0.01 }); const d = norm(sub(b, a)); s.limb(b, add(b, mul(d, 0.26)), 0.075, 0.012, { k: 0.01 }); }
        s.drum([-0.75, top + 0.16, 1.5], [-0.5, top + 0.24, 1.72], 0.22, { k: 0.01 });
        thrown(s, top, [[0, 2.65, 0.3, 0.12, 0.1], [0.05, 2.25, 0.62, 0.48, 0.15], [0, 1.75, 0.78, 0.55, 0.1], [0, 1.2, 0.72, 0.36, -0.1], [0.1, 0.7, 0.5, 0.18, -0.2], [0.15, 0.35, 0.3, 0.06, -0.1]], { folds: 7, amp: 0.075, seed: 5 });
        thrown(s, top, [[-0.85, 2.3, 0.18, 0.08, 0.2], [-0.72, 1.85, 0.34, 0.32, 0.2], [-0.7, 1.3, 0.36, 0.34, 0.1], [-0.8, 0.8, 0.25, 0.12, -0.1]], { folds: 4, amp: 0.06, seed: 8 });
      }, 0.055);
      s.at({ pos: [0, top + 0.04, -0.45], scale: 2.14 }, () => s.piece(() => {
        const h = steed(s, {
          pitch: 23, hip: [0, 1.08, -0.62], girth: 1.08, long: 1.08, cut: 1.15,
          fl: { arm: 78, can: 50, past: 44, hoof: 34, e: [0, 0.05, 0.08], out: 0.02 }, fr: { arm: 92, can: 42, past: 30, hoof: 16, e: [0, 0.07, 0.08], out: 0.16 },
          hl: { on: [0.17, 0, -0.3], can: 52, past: 48 }, hr: { on: [-0.17, 0, 0.26], can: 68, past: 60 },
          neck: { a0: 88, a1: 22, w: 1.24, len: 0.98, yaw: 6 }, head: { nose: 58, yaw: 6, size: 1.08, open: 0.7 },
        });
        s.detail(() => {
          mane(s, h, 1, 17, (t) => 0.42 - 0.2 * t, { wave: 0.03, r: 0.029, back: 0.9, lift: 0.01 });
          mane(s, h, -1, 15, (t) => 0.4 - 0.14 * t, { wave: 0.03, r: 0.029, back: 0.8 });
          forelock(s, h, 7, 0.2, { sweep: 0.03 });
          const d = h.dock;
          locks(s, [add(d, [0, -0.03, 0.07]), add(d, [0, 0.09, -0.12]), add(d, [0, 0.12, -0.32]), add(d, [0.02, -0.02, -0.5]), add(d, [0.05, -0.32, -0.62]), add(d, [0.09, -0.62, -0.72]), add(d, [0.12, -0.84, -0.8])], [0.05, 0.07, 0.115, 0.14, 0.135, 0.1, 0.04], 14, { wave: 0.8, w: 1.6 });
        }, 0.04, 0.8);
        const cl = saddleCloth(s, h, -0.5, 0.46, 1.06, { drop: 0.1, amp: 0.012, folds: 5 });
        s.detail(() => {
          for (const g of cl) {
            const R = g.length - 1;
            piping(s, [...g.map((r) => r[0]).slice(4), ...g[R], ...g.map((r) => r[r.length - 1]).slice(4).reverse()], 0.013);
            piping(s, [...g.map((r) => r[3]).slice(5, R - 1), ...g[R - 2].slice(3, -3), ...g.map((r) => r[r.length - 4]).slice(5, R - 1).reverse()], 0.01);
          }
          // rolled cloak and holsters before the saddle
          for (const sx of [-1, 1]) s.limb(h.B(sx * 0.2, 1.6, 0.44), h.B(sx * 0.36, 1.32, 0.5), 0.07, 0.062, { k: 0.02, folds: { n: 5, amp: 0.008 } });
          strap(s, [h.B(0.34, 1.32, 0.4), h.B(0.32, 1.27, 0.6), h.B(0.22, 1.25, 0.85), h.B(0, 1.22, 0.98), h.B(-0.22, 1.25, 0.85), h.B(-0.32, 1.27, 0.6), h.B(-0.34, 1.32, 0.4)], 0.022);
          strap(s, [h.B(0, 1.2, 0.97), h.B(0, 1.05, 0.95), h.B(0, 0.92, 0.82)], 0.018);
          for (const z of [0.12, 0.19]) strap(s, [h.B(0.4, 1.1, z), h.B(0.33, 0.92, z), h.B(0, 0.8, z), h.B(-0.33, 0.92, z), h.B(-0.4, 1.1, z)], 0.022);
          s.tube(spline([h.B(0.24, 1.5, -0.28), h.B(0.12, 1.66, -0.31), h.B(0, 1.7, -0.32), h.B(-0.12, 1.66, -0.31), h.B(-0.24, 1.5, -0.28)], 3), 0.035, { k: 0.02 });
        }, 0.038, 0.8);
        const pd: V3 = norm([0.3, 0.64, 0.7]);
        const c = rider(s, h.B(0, 1.62, 0.0), 0.95, {
          hair: 'short', girth: 0.96, lean: -4, twist: 30, side: 3, head: { yaw: 58, pitch: 2 }, headScale: 1.08, traits: { long: 1.12, nose: 1.1, hollow: 0.5 }, beard: 'mutton',
          handR: [-0.2, 1.62, 0.22], elbowR: [-1, -0.1, 0.1], holdR: pd, gripRadius: 0.02,
          handL: [0.14, 1.1, 0.3], elbowL: [1, -0.2, -0.4], footL: [0.41, 0.3, 0.26], footR: [-0.41, 0.3, 0.26], kneeL: [0.6, 0.4, 1], kneeR: [-0.6, 0.4, 1],
        }, (c) => {
          const { s, j, T, H } = c;
          // waistcoat, then the tailcoat thrown open over it
          bodice(c, 0.168, 0.143, { folds: 6, amp: 0.005 });
          creases(c, 0.02, 0.014);
          for (const sg of [-1, 1] as Side[]) {
            const [K, F] = legOf(j, sg);
            around(s, [T(sg * 0.09, 0.02, 0), lerp(T(sg * 0.09, 0, 0), K, 0.5), K, lerp(K, F, 0.3)], [0.122, 0.106, 0.08, 0.068], { folds: 5, amp: 0.008 });
            boot(c, sg, 0.92, 0.054, 0.076, { wrinkle: 0.005 });
            const b = boot(c, sg, 0.92, 0.054, 0.076, { wrinkle: 0.005 });
            c.p(() => stirrup(s, F, b.d, null));
            sleeve(c, sg, 0.064, { cuff: 0.22, rc: 0.066, amp: 0.028 });
            s.detail(() => drape(s, [
              [T(sg * 0.075, 0.55, 0.045), T(sg * 0.13, 0.535, 0.0), T(sg * 0.065, 0.55, -0.07), T(0, 0.555, -0.09)],
              [T(sg * 0.12, 0.42, 0.15), T(sg * 0.225, 0.42, 0.0), T(sg * 0.12, 0.42, -0.15), T(0, 0.42, -0.16)],
              [T(sg * 0.14, 0.24, 0.16), T(sg * 0.2, 0.24, 0.0), T(sg * 0.1, 0.24, -0.15), T(0, 0.24, -0.155)],
              [T(sg * 0.17, 0.1, 0.14), T(sg * 0.2, 0.09, -0.02), T(sg * 0.1, 0.08, -0.16), T(0, 0.08, -0.165)],
            ], { folds: 3, amp: 0.018, thick: 0.03, seed: 6 }), 0.0185 * 0.95 * 2.14, 0.8);
            // lapel with buttons
            s.sheet([[T(sg * 0.055, 0.545, 0.09), T(sg * 0.11, 0.55, 0.055)], [T(sg * 0.07, 0.42, 0.172), T(sg * 0.17, 0.44, 0.13)], [T(sg * 0.1, 0.2, 0.175), T(sg * 0.165, 0.22, 0.14)]], 0.026, { k: 0.006 });
            c.p(() => { for (let i = 0; i < 5; i++) s.ball(cling(s, T(sg * (0.125 + 0.006 * i), 0.44 - i * 0.055, 0.2), 0.003), 0.0115, { k: 0.003 }); });
            // tails flying back over the crupper
            skirt(c, sg, { a0: 78, knee: 0.12, side: 0.24, back: 0.72, behind: 0.62, amp: 0.045, folds: 7, y: 0.1, w: 0.18, seed: 5 + sg });
          }
          c.p(() => {
            s.tube(spline([T(-0.07, 0.56, 0.045), T(-0.075, 0.6, -0.02), T(0, 0.6, -0.075), T(0.075, 0.6, -0.02), T(0.07, 0.56, 0.045)], 3), 0.028, { k: 0.01 });
            s.ring(T(0, 0.585, 0.005), 0.06, 0.02, [0, 1, 0.12], { k: 0.01 });
            for (let i = 0; i < 6; i++) s.ball(cling(s, T(0.0, 0.42 - i * 0.05, 0.17), 0.003), 0.0105, { k: 0.003 });
            // cross and star
            s.ball(cling(s, T(0.06, 0.4, 0.19), 0.004), 0.022, { k: 0.004 });
            sash(c, 0.08, 0.158, 2, 0.022, 0.015);
            hanger(s, T(0.23, 0.06, -0.06), norm([0.08, -1, -0.06]), 0.98, [0, 0.1, 1], { basket: true });
            for (const t of [0.12, 0.34]) s.tube([T(0.17, 0.08, 0.02), T(0.23, -0.06 - t * 0.3, -0.02), T(0.25, 0.0 - t, -0.09)], 0.0115, { k: 0.004 });
            // sword knot
            s.tube([T(0.23, 0.1, 0.02), T(0.25, -0.02, 0.07), T(0.25, -0.1, 0.07)], [0.01, 0.012, 0.022], { k: 0.004 });
          });
          // the flag: staff through the raised right hand, cloth wound at the tip and billowing over the arm
          const g = j.gripR;
          const at = (t: number) => add(g, mul(pd, t));
          c.p(() => {
            s.limb(at(-0.86), at(0.92), 0.0205, 0.0185, { k: 0.004 });
            s.limb(at(0.92), at(1.05), 0.034, 0.008, { k: 0.004 });
            s.ball(at(0.92), 0.027, { k: 0.004 });
          });
          const ub: V3 = norm(cross(norm(cross(pd, Y1)), pd));
          const rt: V3 = norm(cross(ub, pd));
          s.detail(() => {
            const grid: V3[][] = [];
            for (let i = 0; i <= 22; i++) {
              const u = i / 22;
              const row: V3[] = [];
              for (let k = 0; k <= 16; k++) {
                const v = k / 16;
                const reach = 0.1 + 0.5 * Math.sin(Math.min(1, u * 1.35) * Math.PI * 0.62) ** 1.2;
                const sag = v * v * (0.1 + 0.28 * u);
                const wave = 0.055 * Math.sin(v * 9 + u * 5) * v + 0.05 * Math.sin(u * 13 + v * 3) * v;
                row.push(add(at(0.9 - 0.84 * u - 0.12 * v * u), add(add(mul(ub, reach * (v - 0.55 * v * v * u)), mul(rt, 0.3 * Math.sin(v * 2.4) * (0.3 + u * 0.7) + wave)), [0, -sag * 0.55, -0.16 * v * u])));
              }
              grid.push(row);
            }
            s.sheet(grid, 0.026, { k: 0.01 });
            piping(s, grid.map((r) => r[16]), 0.017);
            piping(s, grid[22], 0.016);
            // double eagle in low relief
            for (const [u, v] of [[9, 7], [10, 9], [12, 6], [12, 10], [14, 8]]) s.ball(grid[u][v], 0.04, { k: 0.02 });
            s.tube(Array.from({ length: 9 }, (_, i) => add(at(0.86 - i * 0.085), mul(add(mul(ub, Math.cos(i * 1.7)), mul(rt, Math.sin(i * 1.7))), 0.02))), 0.034, { k: 0.01, folds: { n: 3, amp: 0.008, twist: 4 } });
          }, 0.0175 * s.scale, 0.8);
          // bicorne worn fore and aft, with a fall of feathers
          c.f(() => {
            for (const q of [-1, 1]) {
              const e = (x: number, y: number, z: number): V3 => H(q * z, y - 0.012 + 0.03 * (x / 0.235) ** 2 * (x > 0 ? -1 : 1), x - 0.005);
              s.sheet([
                [e(-0.235, 0.035, 0.01), e(-0.12, 0.062, 0.1), e(0, 0.075, 0.125), e(0.12, 0.062, 0.1), e(0.235, 0.035, 0.01)],
                [e(-0.2, 0.09, 0.008), e(-0.11, 0.14, 0.075), e(0, 0.165, 0.09), e(0.11, 0.14, 0.075), e(0.2, 0.09, 0.008)],
                [e(-0.13, 0.15, 0.004), e(-0.07, 0.205, 0.03), e(0, 0.23, 0.035), e(0.07, 0.205, 0.03), e(0.13, 0.15, 0.004)],
              ], 0.018, { k: 0.004 });
            }
            s.ell(H(0, 0.11, -0.005), [0.088, 0.1, 0.13], { k: 0.02 });
            for (let i = 0; i < 14; i++) {
              const u = ((i * 0.618) % 1) * 2 - 1;
              const q = i % 2 ? 1 : -1;
              const l = 0.6 + 0.4 * ((i * 0.382) % 1);
              plume(s, [H(q * 0.008, 0.215, u * 0.06 + 0.03), H(q * 0.03, 0.225 - 0.02 * Math.abs(u), u * 0.09 - 0.01), H(q * 0.062, 0.17 - 0.02 * Math.abs(u), u * 0.11 - 0.05 * l), H(q * 0.092, 0.1, u * 0.11 - 0.09 * l)], 0.026);
            }
          });
        }, 0.0185);
        bridle(s, h, { hand: c.W(c.j.gripL), curb: true, sag: 0.06, r: 0.017 });
      }, 0.046));
    },
  },
  {
    id: 'joseph-ii',
    name: 'Reiterdenkmal Kaiser Joseph II.',
    place: 'Josefsplatz',
    artist: 'Franz Anton Zauner',
    year: '1807',
    about: 'Joseph II as a Roman general, arm outstretched like Marcus Aurelius on the Capitol. Reliefs on the pedestal show him as patron of trade and agriculture; corner posts with bronze medallions carry chains around it.',
    x: -208.6,
    z: -38.4,
    facing: 53,
    photo: 'joseph-ii',
    clear: 9,
    build: (s) => {
      const gr = '#66686b';
      const grL = '#858380';
      const B = '#5c9080';
      const D = '#38423f';
      s.tone = gr;
      s.nearTris = 130000;
      s.farTris = 26000;
      const O = rect(1.5, 2.6);
      for (const [g, y] of [[1.2, 0], [0.9, 0.2], [0.6, 0.4]]) courses(s, O, [[g, y, g, y + 0.15], [g + 0.025, y + 0.15, g + 0.025, y + 0.2]], grL);
      courses(s, O, [[0.25, 0.6, 0.22, 1.18], [0.26, 1.18, 0.26, 1.24], [0.24, 1.24, 0.12, 1.32], [0.12, 1.32, 0.06, 1.46], [0.02, 1.46, 0.02, 1.52]]);
      // plain corner pylons and lintel round the sunk panels
      courses(s, rect(1.38, 2.48), [[0, 1.52, 0, 3.5]], D);
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.at({ pos: [x * 1.12, 0, z * 2.03] }, () => courses(s, rect(0.38, 0.57), [[0.02, 1.52, 0, 3.4]]));
      for (const x of [-1, 1]) { s.block([x * 1.42, 1.59, 0], [0.16, 0.2, 3.0]); s.block([x * 1.42, 3.33, 0], [0.16, 0.16, 3.0]); }
      for (const z of [-1, 1]) { s.block([0, 1.59, z * 2.52], [1.6, 0.2, 0.16]); s.block([0, 3.33, z * 2.52], [1.6, 0.16, 0.16]); }
      courses(s, O, [[0.05, 3.4, 0.05, 3.46], [0, 3.46, 0, 3.6], [0.0, 3.6, 0.12, 3.86], [0.3, 3.88, 0.34, 4.02], [0.34, 4.02, 0.34, 4.08], [0, 4.08, 0, 4.24], [-0.2, 4.24, -0.2, 4.43]]);
      s.tone = '#4b7166';
      courses(s, O, [[0.25, 1.243, 0.13, 1.325], [0.13, 1.325, 0.08, 1.42]]);
      s.piece(() => leaves(s, O(0.235), 1.26, 0.19, 0.17, 0.034, -0.9), 0.034);
      courses(s, O, [[0.01, 3.61, 0.125, 3.855]]);
      s.piece(() => {
        leaves(s, O(0.03), 3.63, 0.22, 0.22, 0.034, 0.46);
        for (const { p, n } of along(O(0.35), 4.05, 0.13)) s.ball(add(p, mul(n, -0.01)), 0.036, { k: 0.02 });
      }, 0.038);

      s.tone = D;
      const fig = (x: number, ry: number, k: number, o: HumanOpt, z = 0.04) => s.at({ pos: [x, 0.02, z], ry, scale: k }, () => human(s, { headScale: 1.08, ...o }));
      const panel = (sx: number, fn: () => void) => s.at({ pos: [sx * 1.39, 1.69, 0], ry: sx * 90 }, () => s.piece(() => {
        s.slab([0, 0.78, 0.0], [2.92, 1.56, 0.07], 0.01);
        s.slab([0, 0.015, 0.08], [2.9, 0.05, 0.16], 0.01, { k: 0.01 });
        fn();
      }, 0.026));
      // own right: Fame with her trumpet, a citizen, Joseph pointing to the ships, Mercury before a seated woman
      panel(-1, () => {
        for (let i = 0; i < 6; i++) s.slab([-1.3, 0.35 + i * 0.2, 0.05], [0.24, 0.17, 0.05], 0.01, { k: 0.008 });
        s.at({ pos: [-0.98, 0.02, 0.0], ry: 74, scale: 0.68 }, () => {
          const j = human(s, { female: true, dress: 'gown', hair: 'bun', headScale: 1.08, handR: [-0.05, 1.56, 0.34], elbowR: [-1, 0.2, 0], handL: [0.12, 1.5, 0.46], elbowL: [1, -0.3, 0], footL: [0.1, 0.08, 0.16], footR: [-0.1, 0.08, -0.12] });
          for (const q of [-1, 1]) wing(s, add(j.chest, [q * 0.06, 0.08, -0.1]), [q * 0.55, 0.35, -0.8], 0.6, { droop: 0.9 });
          s.limb([0, 1.58, 0.16], [0.1, 1.7, 0.78], 0.016, 0.022, { k: 0.006 });
          s.limb([0.1, 1.7, 0.78], [0.115, 1.73, 0.9], 0.024, 0.07, { k: 0.006 });
        });
        fig(-0.56, 22, 0.7, { dress: 'robe', hair: 'curly', handR: [0.0, 1.5, 0.17], elbowR: [-0.5, -0.8, 0.2], handL: [0.06, 1.16, 0.22], cloak: { wide: 0.3, hem: 0.3, side: 'left' } });
        fig(-0.16, 18, 0.74, { dress: 'cuirass', hat: 'laurel', hair: 'short', head: { yaw: 25 }, handL: [0.68, 1.3, 0.12], elbowL: [0.6, -0.6, -0.2], handR: [-0.27, 0.94, 0.1], footL: [0.17, 0.08, 0.14], footR: [-0.12, 0.08, -0.04], cloak: { wide: 0.36, hem: 0.45, side: 'both' } });
        s.limb([0.45, 0.2, 0.05], [0.45, 1.5, 0.05], 0.022, 0.018, { k: 0.006 });
        s.limb([0.12, 1.36, 0.05], [0.78, 1.42, 0.05], 0.016, 0.016, { k: 0.006 });
        s.tube([[0.14, 1.33, 0.06], [0.3, 1.26, 0.09], [0.45, 1.34, 0.08], [0.62, 1.29, 0.09], [0.76, 1.38, 0.06]], 0.034, { k: 0.01, folds: { n: 3, amp: 0.008, twist: 2 } });
        for (const x of [0.22, 0.32, 0.58, 0.7]) s.limb([0.45, 1.44, 0.045], [x, 0.36, 0.045], 0.008, 0.008, { k: 0.004 });
        s.sheet([[[0.12, 0.34, 0.05], [0.36, 0.26, 0.11], [0.62, 0.3, 0.1], [0.84, 0.44, 0.05]], [[0.18, 0.05, 0.05], [0.36, 0.05, 0.1], [0.58, 0.05, 0.09], [0.76, 0.08, 0.05]]], 0.04, { k: 0.01 });
        fig(0.82, 58, 0.7, { dress: 'nude', muscle: 1, hair: 'short', hat: 'cap', lean: 26, head: { pitch: 12 }, handL: [0.16, 0.9, 0.42], handR: [-0.1, 0.9, 0.44], footL: [0.13, 0.08, 0.16], footR: [-0.12, 0.08, -0.16], cloak: { wide: 0.3, hem: 0.72, sway: [-0.1, -0.2] } });
        fig(1.22, -58, 0.68, { female: true, dress: 'gown', hair: 'bun', pelvis: [0, 0.58, -0.08], footL: [0.12, 0.08, 0.42], footR: [-0.1, 0.08, 0.3], lean: 6, handL: [0.12, 0.74, 0.42], handR: [-0.16, 0.8, 0.4] });
        s.slab([1.28, 0.16, 0.08], [0.3, 0.3, 0.18], 0.04, { k: 0.02 });
      });
      // own left: seated woman, crouching girl, a youth pointing, Joseph, a woman with crossed arms, two men at the plough under a tree
      panel(1, () => {
        fig(-1.2, 52, 0.7, { female: true, dress: 'gown', hair: 'bun', pelvis: [0, 0.58, -0.08], footL: [0.12, 0.08, 0.42], footR: [-0.1, 0.08, 0.32], lean: 10, handL: [0.12, 0.72, 0.42], handR: [-0.12, 0.7, 0.44] });
        s.slab([-1.28, 0.16, 0.08], [0.3, 0.3, 0.18], 0.04, { k: 0.02 });
        s.slab([-0.98, 0.56, 0.05], [0.2, 0.36, 0.05], 0.01, { k: 0.01, rz: -6 });
        fig(-0.78, 40, 0.6, { female: true, dress: 'gown', hair: 'long', pelvis: [0, 0.36, -0.1], footL: [0.14, 0.08, 0.3], footR: [-0.1, 0.08, 0.05], lean: 24, handL: [0.14, 0.46, 0.4], handR: [-0.12, 0.5, 0.38] });
        fig(-0.44, -6, 0.7, { dress: 'nude', muscle: 1, hair: 'curly', handR: [-0.62, 1.32, 0.12], elbowR: [-0.6, -0.4, -0.2], handL: [0.2, 1.06, 0.16], elbowL: [1, 0, -0.4], footL: [0.12, 0.08, 0.02], footR: [-0.12, 0.08, 0.12], cloak: { wide: 0.3, hem: 0.4 } });
        fig(0.0, 0, 0.77, { dress: 'cuirass', hat: 'laurel', hair: 'short', handR: [-0.14, 1.36, 0.2], elbowR: [-1, -0.4, 0], handL: [0.18, 1.1, 0.2], footL: [0.14, 0.08, 0.1], footR: [-0.12, 0.08, -0.02], cloak: { wide: 0.38, hem: 0.3 } });
        fig(0.4, -14, 0.7, { female: true, dress: 'gown', hair: 'bun', handR: [0.12, 1.3, 0.18], handL: [-0.1, 1.36, 0.2], head: { yaw: -20, pitch: 8 } });
        fig(0.8, -62, 0.66, { dress: 'tunic', hair: 'curly', pelvis: [0, 0.86, -0.1], lean: 48, handL: [0.12, 0.66, 0.5], handR: [-0.1, 0.9, 0.6], footL: [0.13, 0.08, 0.3], footR: [-0.12, 0.08, -0.3] });
        fig(1.14, -58, 0.7, { dress: 'tunic', hair: 'short', pelvis: [0, 0.9, -0.1], lean: 30, handL: [0.12, 0.92, 0.46], handR: [-0.1, 0.94, 0.48], footL: [0.13, 0.08, 0.24], footR: [-0.12, 0.08, -0.34] });
        s.tube([[1.0, 0.66, 0.12], [0.82, 0.36, 0.12], [0.66, 0.14, 0.12], [0.5, 0.08, 0.12]], [0.022, 0.024, 0.034, 0.012], { k: 0.01 });
        s.limb([0.74, 0.24, 0.12], [0.42, 0.42, 0.1], 0.02, 0.018, { k: 0.01 });
        s.tube([[1.34, 0.04, 0.05], [1.36, 0.6, 0.06], [1.28, 1.1, 0.06], [1.1, 1.34, 0.05]], [0.04, 0.034, 0.028, 0.016], { k: 0.01 });
        for (let i = 0; i < 26; i++) s.ell([0.72 + ((i * 0.382) % 1) * 0.66, 1.18 + ((i * 0.618) % 1) * 0.3, 0.05], [0.055, 0.035, 0.03], { k: 0.012, rz: i * 47 });
      });
      // tablets: the dedication in front, the donor's inscription at the back
      s.at({ pos: [0, 0, -2.49], ry: 180 }, () => {
        inscribe(s, [['FRANCISCVS', 0.13, 3.06], ['ROM. ET AVST. IMP.', 0.13, 2.825], ['EX FRATRE NEPOS', 0.13, 2.59], ['ALTERI PARENTI', 0.13, 2.355], ['POSVIT', 0.13, 2.12], ['MDCCCVI', 0.13, 1.885]].map(([t, h, y]) => [t, h, y, -1.3] as [string, number, number, number]), 0, '#6f8f86', CAPS);
      });
      s.at({ pos: [0, 0, 2.49] }, () => {
        inscribe(s, [['IOSEPHO II. AVG.', 0.15, 3.0, -1.3], ['QVI', 0.13, 2.76], ['SALVTI PVBLICAE VIXIT', 0.13, 2.52, -1.3], ['NON DIV', 0.13, 2.28], ['SED TOTVS', 0.13, 2.04]], 0, '#6f8f86', CAPS);
      });

      // corner posts with wreathed medallions and domed bronze caps, bollards and chains
      const ex = 3.4, ez = 4.7;
      for (const x of [-ex, ex]) for (const z of [-ez, ez]) {
        s.lathe([[0.42, 0], [0.42, 0.24], [0.37, 0.27], [0.36, 0.6], [0.365, 0.62], [0.355, 1.1], [0.36, 1.12], [0.34, 1.42], [0.35, 1.44], [0.35, 1.52], [0, 1.52]], grL, 20, x, z);
        s.tone = B;
        s.piece(() => {
          s.ell([x, 1.52, z], [0.31, 0.22, 0.31], { k: 0.01 });
          s.ring([x, 1.54, z], 0.315, 0.03, Y1, { k: 0.01 });
          for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) {
            const a = (i + (r % 2) / 2) * 0.3927, e = [0.35, 0.7, 1.05][r];
            s.ball([x + Math.sin(a) * Math.cos(e) * 0.3, 1.52 + Math.sin(e) * 0.215, z + Math.cos(a) * Math.cos(e) * 0.3], 0.034 * (1 - r * 0.2), { k: 0.01 });
          }
          s.limb([x, 1.72, z], [x, 1.78, z], 0.07, 0.04, { k: 0.02 });
          s.ell([x, 1.86, z], [0.06, 0.1, 0.06], { k: 0.01 });
        }, 0.034);
        s.tone = D;
        s.piece(() => {
          for (let i = 0; i < 4; i++) {
            const a = i * 1.5708, f: V3 = [Math.sin(a), 0, Math.cos(a)], r: V3 = [Math.cos(a), 0, -Math.sin(a)];
            const c: V3 = add([x, 0.86, z], mul(f, 0.345));
            s.drum(add(c, mul(f, -0.05)), add(c, mul(f, 0.03)), 0.2, { k: 0.01 });
            garland(s, oval(add(c, mul(f, 0.03)), r, Y1, 0.205, 0.205, 16), 0.034, { per: 1, ends: 1 });
            s.ell(add(c, mul(f, 0.035)), [0.09, 0.12, 0.09], { k: 0.02 });
          }
        }, 0.03);
      }
      const bx = [-ex, -ex * 0.33, ex * 0.33, ex], bz = [-ez, -ez * 0.5, 0, ez * 0.5, ez];
      const chain = (a: V3, b: V3) => {
        const n = 13;
        const p = Array.from({ length: n + 1 }, (_, i) => add(lerp(a, b, i / n), [0, -Math.sin((i / n) * Math.PI) * 0.2, 0]));
        for (let i = 0; i < n; i++) { const d = norm(sub(p[i + 1], p[i])); s.ell(lerp(p[i], p[i + 1], 0.5), [i % 2 ? 0.045 : 0.026, i % 2 ? 0.026 : 0.045, len(sub(p[i + 1], p[i])) * 0.62], { m: 'iron', k: 0.004, basis: [norm(cross(Y1, d)), cross(d, norm(cross(Y1, d))), d] }); }
      };
      for (const z of [-ez, ez]) bx.forEach((x, i) => { if (i && i < 3) s.lathe([[0.17, 0], [0.17, 0.5], [0.12, 0.58], [0, 0.6]], grL, 12, x, z); });
      for (const x of [-ex, ex]) bz.forEach((z, i) => { if (i && i < 4) s.lathe([[0.17, 0], [0.17, 0.5], [0.12, 0.58], [0, 0.6]], grL, 12, x, z); });
      for (const z of [-ez, ez]) for (let i = 0; i < 3; i++) s.piece(() => { chain([bx[i], 0.52, z], [bx[i + 1], 0.52, z]); if (i < 2) s.ball([bx[i + 1], 0.63, z], 0.07, { m: 'iron', k: 0.01 }); }, 0.034);
      for (const x of [-ex, ex]) for (let i = 0; i < 4; i++) s.piece(() => { chain([x, 0.52, bz[i]], [x, 0.52, bz[i + 1]]); if (i < 3) s.ball([x, 0.63, bz[i + 1]], 0.07, { m: 'iron', k: 0.01 }); }, 0.034);

      s.tone = B;
      s.at({ pos: [0, 4.43, 0.05], scale: 1.5 }, () => s.piece(() => {
        const h = steed(s, {
          girth: 1.08, cut: 0.8,
          fl: { on: [0.16, 0, 0.56], can: 0, past: 22 }, fr: { arm: 70, can: -4, past: -38, hoof: -52, e: [0, 0.04, 0.06], out: 0.04 },
          hl: { arm: 36, gas: -52, can: 50, past: 25, hoof: 20 }, hr: { on: [-0.16, 0, -0.8], can: 4, past: 25 },
          neck: { a0: 90, a1: 14, w: 1.34, len: 0.98, yaw: -4 }, head: { nose: 78, yaw: -4, size: 1.08 },
        });
        s.limb(add(h.legs.hl[4], [0, -0.02, 0]), [h.legs.hl[4][0], 0, h.legs.hl[4][2]], 0.026, 0.026, { k: 0.01 });
        s.detail(() => {
          mane(s, h, -1, 18, (t) => 0.44 - 0.12 * t, { wave: 0.03, r: 0.03, back: 0.35 });
          mane(s, h, 1, 14, () => 0.15, { wave: 0.02, r: 0.03, back: 0.9, seed: 5 });
          forelock(s, h, 6, 0.2, { sweep: 0.03 });
          const d = h.dock;
          locks(s, [add(d, [0, 0.0, 0.07]), add(d, [0, 0.03, -0.1]), add(d, [0, -0.1, -0.2]), add(d, [0.01, -0.42, -0.22]), add(d, [0, -0.78, -0.15]), [0.01, 0.2, d[2] - 0.17]], [0.045, 0.06, 0.085, 0.105, 0.1, 0.05], 12, { wave: 1.1, w: 1.5, tip: 0.1 });
        }, 0.032, 0.8);
        // rounded saddle cloth, deep fringe under an embroidered border
        const cl = saddleCloth(s, h, -0.52, 0.34, 0.99, { round: 0.2, drop: 0.0, folds: 4, amp: 0.014 });
        s.detail(() => {
          for (const g of cl) {
            const R = g.length - 1;
            piping(s, g[R], 0.013);
            piping(s, g[R - 2], 0.012);
            fringe(s, g[R], [0, -1, 0], 0.09, 0.0135);
          }
          strap(s, [h.B(0.36, 1.05, 0.16), h.B(0.3, 0.9, 0.16), h.B(0, 0.8, 0.16), h.B(-0.3, 0.9, 0.16), h.B(-0.36, 1.05, 0.16)], 0.03);
        }, 0.027, 0.8);
        const c = rider(s, h.B(0, 1.6, 0.0), 1.16, {
          hair: 'cropped', girth: 1.06, muscle: 1, lean: -2, twist: -6, head: { yaw: -6, pitch: 2 }, headScale: 1.08, traits: { nose: 1.15, hook: 0.6, long: 1.05, chin: 1.1 },
          handR: [-0.3, 1.5, 0.62], elbowR: [-0.7, -0.8, 0], handL: [0.09, 1.16, 0.34], elbowL: [1, -0.3, -0.3],
          footL: [0.35, 0.18, 0.24], footR: [-0.35, 0.18, 0.24],
        }, (c) => {
          const { s, j, T } = c;
          // muscled cuirass with its scalloped lower edge and the knotted belt
          const ring = (y: number, rx: number, rz: number, z = 0) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], y, q[2] + z));
          drape(s, [ring(0.52, 0.13, 0.1), ring(0.42, 0.2, 0.145, 0.008), ring(0.28, 0.182, 0.138, 0.01), ring(0.12, 0.168, 0.14, 0.01)], { closed: true, folds: 1, amp: 0, thick: 0.024 });
          for (const q of [-1, 1]) {
            s.ell(T(q * 0.085, 0.4, 0.118), [0.088, 0.066, 0.05], { k: 0.022 });
            for (const y of [0.3, 0.235, 0.17]) s.ell(T(q * 0.04, y, 0.142), [0.038, 0.029, 0.022], { k: 0.012 });
            s.tube([T(q * 0.02, 0.33, 0.16), T(q * 0.1, 0.27, 0.148), T(q * 0.15, 0.2, 0.1)], 0.01, { k: 0.014, cut: true });
          }
          sash(c, 0.13, 0.17, 3, 0.02);
          s.tube([T(0.0, 0.14, 0.185), T(0.05, 0.05, 0.2), T(0.07, -0.02, 0.2)], [0.018, 0.024, 0.02], { k: 0.006 });
          s.tube([T(-0.02, 0.14, 0.185), T(-0.06, 0.06, 0.2)], [0.018, 0.022], { k: 0.006 });
          s.ball(T(-0.01, 0.135, 0.19), 0.03, { k: 0.008 });
          for (const sg of [-1, 1] as Side[]) {
            skirt(c, sg, { knee: 0.66, side: 0.3, back: 0.32, amp: 0.032, folds: 8, y: 0.09, w: 0.165 });
            // two rows of leather tabs over the tunic
            const [K, F] = legOf(j, sg);
            const P = T(sg * 0.09, 0, 0);
            c.p(() => {
              for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
                const a = (8 + i * 27) * D2R;
                const top = T(sg * Math.sin(a) * 0.185, 0.1 - r * 0.04, Math.cos(a) * 0.17);
                const low = add(lerp(P, K, 0.2 + r * 0.17 + 0.1 * Math.max(0, Math.cos(a))), [sg * Math.sin(a) * 0.19, Math.cos(a) * 0.12 - 0.02, i > 3 ? -0.09 * (i - 3) : 0]);
                const e = cling(s, low, 0.004);
                s.tube([cling(s, top, 0.004), cling(s, lerp(top, low, 0.55), 0.008), e], [0.02, 0.022, 0.024], { k: 0.005, squash: [out(s, e), 0.45] });
                s.ball(e, 0.021, { k: 0.004 });
              }
            });
            // laced half-boots with the toes bare
            const b = boot(c, sg, 0.44, 0.05, 0.062, { spur: false, wrinkle: 0.002, top: 0.016 });
            c.p(() => {
              for (const t of [0.12, 0.2, 0.28, 0.36]) s.ring(lerp(F, K, t), 0.056 + t * 0.012, 0.0095, norm(add(norm(sub(K, F)), [0, 0, t > 0.2 ? 0.2 : -0.2])), { k: 0.004 });
              for (const a of [0.05, 0.1]) s.limb(b.P(a, 0.012 - a * 0.3, 0.05), b.P(a, 0.012 - a * 0.3, -0.05), 0.0125, 0.0125, { k: 0.006 });
              for (let i = 0; i < 4; i++) s.limb(b.P(0.17, -0.02, (i - 1.5) * 0.02), b.P(0.225, -0.045, (i - 1.5) * 0.021), 0.006, 0.006, { k: 0.006, cut: true });
            });
          }
          // short sleeve with its fringe of tabs on the bare right arm
          around(s, [onArm(j, -1, -0.02), onArm(j, -1, 0.3), onArm(j, -1, 0.62)], [0.086, 0.084, 0.09], { folds: 7, amp: 0.012 });
          // mantle: roll across the breast, front half hanging over the left arm, back falling to the croup
          s.detail(() => {
            drape(s, [
              [T(-0.19, 0.51, 0.05), T(-0.12, 0.575, -0.05), T(0, 0.585, -0.09), T(0.13, 0.575, -0.05), T(0.24, 0.5, 0.0)],
              [T(-0.27, 0.36, -0.07), T(-0.14, 0.38, -0.17), T(0, 0.38, -0.19), T(0.17, 0.38, -0.17), T(0.29, 0.33, -0.08)],
              [T(-0.31, 0.1, -0.15), T(-0.15, 0.1, -0.23), T(0, 0.1, -0.26), T(0.18, 0.1, -0.24), T(0.33, 0.08, -0.15)],
              [T(-0.33, -0.17, -0.2), T(-0.17, -0.06, -0.33), T(0, -0.03, -0.38), T(0.2, -0.08, -0.34), T(0.36, -0.2, -0.24)],
            ], { folds: 7, amp: 0.05, top: 0.45, thick: 0.03, hem: 0.03, seed: 8 });
            drape(s, [
              [T(-0.02, 0.5, 0.13), T(0.09, 0.56, 0.06), T(0.2, 0.545, 0.0), T(0.25, 0.48, -0.06)],
              [T(0.12, 0.38, 0.17), T(0.22, 0.38, 0.12), T(0.3, 0.34, 0.02), T(0.3, 0.3, -0.1)],
              [T(0.22, 0.2, 0.2), T(0.3, 0.15, 0.13), T(0.34, 0.1, 0.02), T(0.33, 0.05, -0.15)],
              [T(0.22, 0.02, 0.15), T(0.29, -0.08, 0.09), T(0.34, -0.2, -0.03), T(0.35, -0.3, -0.18)],
            ], { folds: 5, amp: 0.05, top: 0.55, thick: 0.03, hem: 0.05, seed: 3 });
            // bunched end lying on the cloth behind the rider
            drape(s, [
              [T(-0.3, -0.05, -0.28), T(0, 0.03, -0.32), T(0.3, -0.05, -0.28)],
              [T(-0.35, -0.12, -0.42), T(0, 0.0, -0.47), T(0.35, -0.12, -0.42)],
              [T(-0.38, -0.28, -0.5), T(0, -0.05, -0.56), T(0.38, -0.28, -0.5)],
            ], { folds: 8, amp: 0.034, thick: 0.034, top: 0.8, seed: 12 });
          }, 0.024 * 1.5, 0.8);
          for (let i = 0; i < 4; i++) s.tube(spline([T(-0.2, 0.52 - i * 0.012, 0.05 + i * 0.012), T(-0.1, 0.5 - i * 0.034, 0.14 + i * 0.008), T(0.05, 0.47 - i * 0.036, 0.175), T(0.17, 0.5 - i * 0.034, 0.12 + i * 0.012), T(0.24, 0.52 - i * 0.02, 0.03 + i * 0.012)], 4), [0.022, 0.024, 0.026, 0.026, 0.022].flatMap((v) => [v, v, v, v]).slice(0, 17), { k: 0.012 });
          // laurel wreath over cropped curls
          c.f(() => wreath(c));
        });
        bridle(s, h, { hand: c.W(c.j.gripL), curb: true, single: true, sag: 0.05, r: 0.018 });
      }, 0.038));
    },
  },
  {
    id: 'albrecht',
    name: 'Erzherzog-Albrecht-Denkmal',
    place: 'Albertina, Augustinerbastei',
    artist: 'Kaspar von Zumbusch, Carl König',
    year: '1899',
    about: 'Field Marshal Archduke Albrecht, victor of Custoza (1866), rides out over Albertinaplatz from the bastion in front of his palace. Winged genii carry the cartouche on the oval granite pedestal.',
    x: -113.8,
    z: 197.3,
    y: 8.0,
    facing: 144,
    photo: 'albrecht',
    clear: 7,
    build: (s) => {
      const gr = '#8b8580';
      const B = '#4e7469';
      s.tone = gr;
      s.nearTris = 130000;
      s.farTris = 18000;
      // oval plan; the rounded ends stand a little before the flanks
      const plan = (a: number, b: number, step = 0) => (g: number): O2 => {
        const o: O2 = [];
        const at = (t: number, e: number) => { const c = Math.cos(t), q = Math.sin(t); const u = 2 / 2.5; o.push([Math.sign(q) * Math.abs(q) ** u * (a + g + e), Math.sign(c) * Math.abs(c) ** u * (b + g + e)]); };
        const n = 15;
        for (const [t0, t1, e] of [[-40, 40, step], [40, 140, 0], [140, 220, step], [220, 320, 0]]) for (let i = 0; i <= n; i++) at((t0 + ((t1 - t0) * i) / n) * D2R, e);
        return o;
      };
      const steps = plan(2.35, 3.25);
      for (const [g, y] of [[0.95, 0], [0.48, 0.25], [0, 0.5]]) courses(s, steps, [[g, y, g, y + 0.2], [g + 0.02, y + 0.2, g + 0.02, y + 0.25]], '#a0968b');
      const O = plan(1.42, 2.3, 0.15);
      courses(s, O, [
        [0.36, 0.75, 0.33, 1.4], [0.33, 1.4, 0.24, 1.5], [0.12, 1.5, 0.12, 1.66], [0.16, 1.68, 0.09, 1.84], [0.09, 1.84, 0, 3.46], [0.02, 3.46, 0.02, 3.64], [0.0, 3.64, 0.04, 3.7],
        [0.04, 3.7, 0.2, 3.92], [0.3, 3.94, 0.34, 4.02], [0.38, 4.03, 0.4, 4.18], [0.4, 4.18, 0.26, 4.26], [0.14, 4.26, 0.12, 4.52],
      ]);
      s.tone = B;
      // oak-leaf torus, leaf frieze under the cornice, key pattern on the flanks
      s.piece(() => {
        const pts = along(O(0.17), 1.58, 0.17);
        pts.forEach(({ p, n, t }, i) => {
          s.limb(p, pts[(i + 1) % pts.length].p, 0.082, 0.082, { k: 0.02 });
          for (const q of [-1, 0, 1]) {
            const a = q * 0.95 + 0.25;
            const u = add(mul(n, Math.cos(a)), mul(Y1, Math.sin(a)));
            const d = norm(add(t, mul(cross(u, t), 0.45 * ((i + q) % 2 ? 1 : -1))));
            s.ell(add(p, mul(u, 0.08)), [0.042, 0.095, 0.02], { k: 0.006, basis: [cross(d, u), d, u] });
          }
        });
      }, 0.036);
      courses(s, O, [[0.055, 3.705, 0.205, 3.91]]);
      s.piece(() => leaves(s, O(0.08), 3.725, 0.21, 0.23, 0.034, 0.72), 0.034);
      s.nearOnly(() => along(O(0.03), 3.55, 0.15).forEach(({ p, n, t }) => {
        if (Math.abs(p[0]) < 1.05) return;
        const ry = Math.atan2(n[0], n[2]) / D2R;
        s.at({ pos: p, ry }, () => { for (const [x, y, w, h] of [[0, 0.055, 0.15, 0.018], [0, -0.055, 0.15, 0.018], [-0.055, 0, 0.018, 0.1], [0.01, 0.022, 0.1, 0.016], [0.045, -0.006, 0.016, 0.05]]) s.block([x, y, 0.0], [w, h, 0.03], B); });
      }));
      // cartouche: board between scrolls under a bearded head, shell at its foot, a winged genius to either side
      const front = () => {
        s.piece(() => {
          s.slab([0, 3.0, 0.06], [1.12, 0.82, 0.1], 0.03);
          for (const q of [-1, 1]) {
            s.tube([[q * 0.57, 3.42, 0.05], [q * 0.575, 3.0, 0.045], [q * 0.57, 2.6, 0.05]], 0.055, { k: 0.008, folds: { n: 4, amp: 0.012 } });
            s.tube(spline([[q * 0.6, 3.3, -0.02], [q * 0.64, 3.5, 0.04], [q * 0.44, 3.62, 0.08], [q * 0.22, 3.56, 0.1]], 4), [0.05, 0.06, 0.07, 0.05].flatMap((v) => [v, v, v, v]).slice(0, 13), { k: 0.01, folds: { n: 3, amp: 0.012 } });
            volute(s, [q * 0.25, 3.5, 0.12], X1, Y1, 0.11, q, 0.036);
            s.tube(spline([[q * 0.62, 2.72, -0.06], [q * 0.72, 2.5, -0.04], [q * 0.5, 2.5, 0.02], [q * 0.22, 2.44, 0.08], [q * 0.12, 2.3, 0.1]], 4), 0.05, { k: 0.01, folds: { n: 3, amp: 0.01 } });
            volute(s, [q * 0.17, 2.36, 0.12], X1, Y1, 0.06, -q, 0.026);
            s.tube([[q * 0.66, 3.2, -0.08], [q * 0.74, 2.95, -0.1], [q * 0.64, 2.7, -0.08]], 0.05, { k: 0.01 });
          }
          // head
          s.ell([0, 3.7, 0.16], [0.1, 0.135, 0.11], { k: 0.02 });
          s.limb([0, 3.6, 0.1], [0, 3.46, 0.07], 0.07, 0.12, { k: 0.03 });
          s.limb([0, 3.71, 0.26], [0, 3.66, 0.28], 0.018, 0.024, { k: 0.012 });
          for (const q of [-1, 1]) { s.ball([q * 0.04, 3.715, 0.262], 0.017, { k: 0.01, cut: true }); s.limb([q * 0.015, 3.742, 0.262], [q * 0.07, 3.742, 0.245], 0.014, 0.012, { k: 0.008 }); }
          for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36; s.tube([[Math.sin(a) * 0.08, 3.64, 0.17 + Math.cos(a) * 0.08], [Math.sin(a) * 0.1, 3.57, 0.17 + Math.cos(a) * 0.09], [Math.sin(a) * 0.05, 3.5, 0.16 + Math.cos(a) * 0.08]], [0.026, 0.026, 0.012], { k: 0.008 }); }
          for (let i = 0; i < 12; i++) { const a = i * 0.5236; s.limb([Math.cos(a) * 0.05, 3.82, 0.14 + Math.sin(a) * 0.05], [Math.cos(a) * 0.105, 3.74, 0.14 + Math.sin(a) * 0.1], 0.026, 0.02, { k: 0.008 }); }
          for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; s.limb([0, 2.36, 0.12], [Math.sin(a) * 0.12, 2.3 - Math.cos(a) * 0.14, 0.12], 0.03, 0.024, { k: 0.01 }); }
          for (const q of [-1, 1]) s.at({ pos: [q * 0.92, 2.34, -0.2], ry: q * 24, rz: q * -8, scale: 0.7 }, () => {
            const j = human(s, {
              female: true, dress: 'gown', hem: 0.42, hair: 'bun', headScale: 1.1, lean: 8, side: q * 6, pelvis: [q * 0.02, 0.94, 0.06], head: { yaw: -q * 14, pitch: 10 },
              footL: [0.08 + q * 0.2, 0.2, -0.24], footR: [-0.08 + q * 0.24, 0.1, -0.12],
              ...(q > 0 ? { handR: [-0.46, 1.46, 0.2] as V3, elbowR: [-0.4, -0.4, 0.6] as V3, handL: [0.3, 1.02, 0.24] as V3, elbowL: [1, 0, -0.5] as V3 } : { handL: [0.46, 1.46, 0.2] as V3, elbowL: [0.4, -0.4, 0.6] as V3, handR: [-0.3, 1.02, 0.24] as V3, elbowR: [-1, 0, -0.5] as V3 }),
            });
            for (const e of [-1, 1]) wing(s, add(j.chest, [e * 0.06, 0.06, -0.08]), [e * 0.7, 0.7, -0.05], 0.62);
            // palm branch
            const g = q > 0 ? j.gripL : j.gripR;
            s.tube([add(g, [0, -0.12, 0]), add(g, [q * 0.08, 0.3, 0]), add(g, [q * 0.02, 0.62, 0])], [0.016, 0.014, 0.008], { k: 0.006 });
            for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const b = add(g, [q * 0.07 * Math.sin((i / 9) * 3), 0.05 + i * 0.062, 0]); s.limb(b, add(b, [e * 0.1, 0.07, 0.01]), 0.018, 0.008, { k: 0.006 }); }
          });
        }, 0.027);
      };
      s.at({ pos: [0, -0.4, 2.46], scale: 1.13 }, () => {
        front();
        inscribe(s, [['FELDMARSCHALL', 0.078, 3.24, -0.9], ['ERZHERZOG ALBRECHT', 0.074, 3.11, -0.9], ['VON', 0.05, 2.98], ['OESTERREICH', 0.085, 2.85, -0.9], ['1817–1895', 0.075, 2.72]], 0.108, '#a5cabc', CAPS);
      });
      // flank tablets between scrolls, laurel and palm
      for (const sx of [-1, 1]) s.at({ pos: [sx * 1.4, 2.95, 0], ry: sx * 90 }, () => {
        s.piece(() => {
          s.slab([0, 0, 0.09], [1.0, 0.86, 0.1], 0.03);
          for (const q of [-1, 1]) {
            s.tube([[q * 0.5, 0.42, 0.09], [q * 0.5, -0.42, 0.09]], 0.045, { k: 0.008, folds: { n: 4, amp: 0.01 } });
            s.tube(spline([[q * 0.54, 0.3, 0.05], [q * 0.56, 0.52, 0.08], [q * 0.36, 0.6, 0.1], [q * 0.14, 0.54, 0.11]], 4), 0.05, { k: 0.01, folds: { n: 3, amp: 0.01 } });
            volute(s, [q * 0.14, 0.5, 0.13], X1, Y1, 0.06, q, 0.026);
          }
          s.ell([0, 0.6, 0.1], [0.1, 0.13, 0.07], { k: 0.02 });
          // fronds rising on one side, laurel gathered below
          const f = -sx;
          for (let i = 0; i < 11; i++) {
            const t = i / 10;
            const b: V3 = [f * (0.3 + 0.36 * Math.sin(t * 1.6)), -0.52 + t * 0.98, 0.07];
            for (const e of [-1, 1]) s.tube([b, add(b, [f * e * 0.05 + f * 0.05, 0.08, 0.05]), add(b, [f * e * 0.1 + f * 0.05, 0.17, 0.02])], [0.024, 0.032, 0.01], { k: 0.008 });
          }
          s.tube(spline([[f * 0.28, -0.56, 0.06], [f * 0.6, -0.2, 0.06], [f * 0.66, 0.42, 0.06]], 5), 0.024, { k: 0.01 });
          garland(s, [[-f * 0.46, -0.5, 0.07], [-f * 0.1, -0.6, 0.11], [f * 0.34, -0.52, 0.08]], 0.1);
          for (const [x, y] of [[-0.12, -0.54], [0.1, -0.62], [0.24, -0.5]]) s.ball([f * x, y, 0.17], 0.055, { k: 0.01 });
        }, 0.03);
        inscribe(s, spread(sx > 0 ? [['IN DANKBARER ERINNERUNG', 1, 0.84], ['AN DEN SIEGREICHEN FELDHERRN', 1, 0.86], ['UND VAETERLICHEN FUEHRER', 1, 0.82]] : [['DEM ALLERHOECHSTEN KRIEGSHERRN', 1, 0.84], ['SEINER MAJESTAET', 1, 0.5], ['DEM KAISER UND KOENIG', 1, 0.66], ['FRANZ JOSEPH I.', 1.8, 0.7], ['ZUM 2. DECEMBER 1898', 1, 0.6], ['OESTERREICH-UNGARNS', 1, 0.62], ['BEWAFFNETE MACHT.', 1, 0.54]], sx > 0 ? 0.26 : 0.36, sx > 0 ? -0.2 : -0.37, sx > 0 ? 2.1 : 1.6), 0.141, '#a5cabc', { depth: 0.008, fat: 0.012 });
      });

      s.at({ pos: [0, 4.52, -0.05], scale: 1.74 }, () => s.piece(() => {
        const h = steed(s, {
          girth: 1.02, cut: 1.25,
          fl: { on: [0.15, 0, 0.52], can: 0, past: 22 }, fr: { arm: 82, can: -8, past: -40, hoof: -60, e: [0, 0.05, 0.06], out: 0.05 },
          hl: { on: [0.15, 0, -0.42], can: 26, past: 34 }, hr: { on: [-0.15, 0, -1.02], can: -4, past: 26 },
          neck: { a0: 94, a1: 56, w: 1.1, len: 1.14, yaw: -14 }, head: { nose: 62, yaw: -20, size: 1.06, tilt: 3 },
        });
        s.detail(() => {
          mane(s, h, 1, 17, (t) => 0.36 - 0.1 * t, { wave: 0.022, r: 0.028, back: 0.3 });
          mane(s, h, -1, 12, () => 0.09, { wave: 0.012, r: 0.026, back: 0.5 });
          forelock(s, h, 5, 0.18);
          const d = h.dock;
          locks(s, [add(d, [0, 0.0, 0.07]), add(d, [0, 0.03, -0.1]), add(d, [0.02, -0.12, -0.2]), add(d, [0.05, -0.45, -0.23]), add(d, [0.08, -0.82, -0.24])], [0.05, 0.065, 0.09, 0.1, 0.05], 12, { wave: 0.5, w: 1.4, tip: 0.04 });
        }, 0.034, 0.8);
        const cl = saddleCloth(s, h, -0.4, 0.3, 1.16, { round: 0.1, drop: 0.04, folds: 4, amp: 0.01 });
        s.detail(() => {
          for (const g of cl) {
            const R = g.length - 1;
            piping(s, [...g.map((r) => r[0]).slice(4), ...g[R], ...g.map((r) => r[r.length - 1]).slice(4).reverse()], 0.012);
            piping(s, [...g.map((r) => r[2]).slice(5, R - 1), ...g[R - 2].slice(2, -2), ...g.map((r) => r[r.length - 3]).slice(5, R - 1).reverse()], 0.01);
          }
          for (const sx of [-1, 1]) s.limb(h.B(sx * 0.22, 1.6, 0.42), h.B(sx * 0.36, 1.3, 0.47), 0.08, 0.07, { k: 0.02, folds: { n: 5, amp: 0.006 } });
          strap(s, [h.B(0.34, 1.3, 0.3), h.B(0.32, 1.25, 0.52), h.B(0.23, 1.22, 0.82), h.B(0, 1.2, 0.98), h.B(-0.23, 1.22, 0.82), h.B(-0.32, 1.25, 0.52), h.B(-0.34, 1.3, 0.3)], 0.021);
          strap(s, [h.B(0, 1.18, 0.97), h.B(0, 1.02, 0.95), h.B(0, 0.9, 0.8)], 0.018);
          s.ball(cling(s, h.B(0, 1.2, 1.0), 0.006), 0.034, { k: 0.006 });
          for (const z of [0.12, 0.19]) strap(s, [h.B(0.38, 1.06, z), h.B(0.32, 0.92, z), h.B(0, 0.8, z), h.B(-0.32, 0.92, z), h.B(-0.38, 1.06, z)], 0.022);
          s.tube(spline([h.B(0.2, 1.52, 0.31), h.B(0.1, 1.66, 0.34), h.B(0, 1.7, 0.35), h.B(-0.1, 1.66, 0.34), h.B(-0.2, 1.52, 0.31)], 3), 0.032, { k: 0.02 });
        }, 0.034, 0.8);
        const c = rider(s, h.B(0, 1.61, 0.02), 1.0, {
          hair: 'short', beard: 'full', girth: 1.04, lean: -2, twist: -6, head: { yaw: 4, pitch: 0 }, headScale: 1.06, age: 0.7, traits: { nose: 1.08, long: 1.04 },
          handR: [-0.5, 1.06, 0.0], elbowR: [-0.5, -0.1, -1], holdR: [-0.82, -0.2, -0.5], gripRadius: 0.02,
          handL: [0.07, 1.14, 0.32], elbowL: [1, -0.3, -0.35], footL: [0.4, 0.25, 0.17], footR: [-0.4, 0.25, 0.17], kneeL: [0.45, 0.3, 1], kneeR: [-0.45, 0.3, 1],
        }, (c) => {
          const { s, j, T, H } = c;
          bodice(c, 0.198, 0.172, { folds: 8, amp: 0.009, y: 0.06 });
          creases(c, 0.06, 0.02);
          for (const sg of [-1, 1] as Side[]) {
            const [K, F] = legOf(j, sg);
            sleeve(c, sg, 0.066, { cuff: 0.2, rc: 0.062, amp: 0.028 });
            // trousers creased over the thigh and strapped under the boot
            around(s, [T(sg * 0.09, 0.04, 0), lerp(T(sg * 0.09, 0, 0), K, 0.5), K, lerp(K, F, 0.4), lerp(K, F, 0.93)], [0.132, 0.114, 0.09, 0.08, 0.068], { folds: 5, amp: 0.013 });
            for (let i = 0; i < 4; i++) s.tube([add(lerp(T(sg * 0.09, 0, 0), K, 0.12 + i * 0.1), [sg * 0.02, 0.12, 0.02]), add(lerp(T(sg * 0.09, 0, 0), K, 0.2 + i * 0.14), [sg * 0.12, 0.0, 0.0])].map((p) => cling(s, p, -0.002)), 0.012, { k: 0.02 });
            s.limb(add(T(sg * 0.12, 0, 0), [sg * 0.1, 0, 0]), add(lerp(K, F, 0.9), [sg * 0.066, 0, 0]), 0.009, 0.009, { k: 0.006 });
            const b = boot(c, sg, 0.16, 0.056, 0.06, { wrinkle: 0.004 });
            c.p(() => stirrup(s, F, b.d, null));
            // short tunic skirts
            skirt(c, sg, { knee: 0.34, side: 0.16, back: 0.24, amp: 0.026, folds: 5, y: 0.09, w: 0.176 });
            c.p(() => { const q = T(sg * 0.19, 0.535, 0); s.limb(T(sg * 0.1, 0.575, 0), q, 0.022, 0.03, { k: 0.006, folds: { n: 6, amp: 0.004 } }); });
          }
          sash(c, 0.1, 0.182, 4, 0.024, 0.01);
          c.p(() => {
            s.ring(T(0, 0.585, 0.004), 0.066, 0.026, [0, 1, 0.12], { k: 0.01 });
            for (let i = 0; i < 7; i++) s.ball(cling(s, T(0.0, 0.52 - i * 0.055, 0.2), 0.003), 0.0115, { k: 0.003 });
            s.tube([T(0.03, 0.53, 0.13), T(0.035, 0.34, 0.2), T(0.03, 0.14, 0.2)].map((p) => cling(s, p, 0.001)), 0.008, { k: 0.006 });
            // orders at the neck and on the breast
            s.ell(cling(s, T(0, 0.5, 0.18), 0.008), [0.018, 0.03, 0.012], { k: 0.004 });
            const o0 = cling(s, T(0.1, 0.38, 0.2), 0.006);
            for (let i = 0; i < 4; i++) s.limb(o0, add(o0, [Math.sin(i * 1.571) * 0.036, Math.cos(i * 1.571) * 0.036, 0]), 0.009, 0.014, { k: 0.003 });
            // sash ends and knot on the left hip, sabre
            for (const q of [0, 1]) { s.tube([T(0.17, 0.1, 0.07), T(0.23, 0.0, 0.08 - q * 0.04), T(0.25, -0.14 - q * 0.05, 0.07 - q * 0.06)].map((p) => cling(s, p, 0.01)), [0.02, 0.022, 0.03], { k: 0.006, folds: { n: 4, amp: 0.004 } }); }
            hanger(s, T(0.24, 0.02, -0.06), norm([0.1, -0.85, -0.45]), 0.94, [0, 0.4, 0.9], { basket: true });
            // baton with its cord
            const d = norm([-0.82, -0.2, -0.5]);
            const g = j.gripR;
            s.limb(add(g, mul(d, -0.12)), add(g, mul(d, 0.3)), 0.019, 0.019, { k: 0.003 });
            for (const t of [-0.12, 0.26, 0.3]) s.ball(add(g, mul(d, t)), 0.024, { k: 0.004 });
            s.tube([add(g, [0.02, -0.02, 0.05]), add(g, [0.02, -0.1, 0.06]), add(g, [0.02, -0.16, 0.05])], [0.008, 0.01, 0.026], { k: 0.004 });
          });
          // peaked cap under drooping cock feathers
          c.f(() => {
            s.limb(H(0, 0.062, -0.012), H(0, 0.09, -0.018), 0.106, 0.092, { k: 0.012 });
            s.sheet([-1, -0.5, 0, 0.5, 1].map((u) => [H(u * 0.095, 0.082, 0.045 + 0.055 * (1 - u * u)), H(u * 0.1, 0.066, 0.075 + 0.1 * (1 - u * u))]), 0.014, { k: 0.004 });
            s.ring(H(0, 0.085, -0.012), 0.106, 0.009, j.headUp, { k: 0.004 });
            for (let i = 0; i < 15; i++) {
              const u = ((i * 0.618) % 1) * 2 - 1;
              const l = 0.55 + 0.45 * ((i * 0.382) % 1);
              plume(s, [H(u * 0.04, 0.165, 0.07 - 0.03 * l), H(u * 0.09, 0.2 - 0.03 * Math.abs(u), 0.0), H(u * 0.125, 0.165 - 0.04 * Math.abs(u), -0.09 * l), H(u * 0.135, 0.08 - 0.03 * Math.abs(u), -0.155 * l), H(u * 0.13, 0.04 - 0.03 * l, -0.16 * l)], 0.022);
            }
          });
        });
        bridle(s, h, { hand: c.W(c.j.gripL), curb: true, sag: 0.06, r: 0.014 });
      }, 0.044));
    },
  },
  {
    id: 'franz-stephan',
    name: 'Reiterstandbild Kaiser Franz I. Stephan',
    place: 'Burggarten',
    artist: 'Balthasar Ferdinand Moll',
    year: '1781',
    about: 'Lead equestrian statue of Maria Theresa’s husband, Emperor Francis I Stephen of Lorraine, with the Golden Fleece and marshal’s baton. Set up in the Burggarten in 1819.',
    y: 0.1,
    x: -359.2,
    z: 177.8,
    facing: 83,
    photo: 'franz-stephan',
    clear: 6,
    build: (s) => {
      const st = 'limestone';
      s.tone = st;
      s.nearTris = 58000;
      let y = s.stack([
        { w: 2.8, d: 4.9, h: 0.17 }, { w: 2.3, d: 4.3, h: 0.17 }, { w: 1.98, d: 3.72, h: 0.38 },
        { w: 1.98, d: 3.72, w2: 1.86, d2: 3.6, h: 0.05 }, { w: 1.86, d: 3.6, w2: 1.76, d2: 3.5, h: 0.06 }, { w: 1.72, d: 3.46, h: 0.92 },
        { w: 1.76, d: 3.5, h: 0.05 }, { w: 1.78, d: 3.52, w2: 1.96, d2: 3.7, h: 0.1 }, { w: 2.0, d: 3.74, h: 0.09 },
      ], 0);
      // sunk panels, shown by their raised frames
      const frame = (w: number, h: number) => {
        for (const q of [-1, 1]) { s.block([0, q * h / 2, 0], [w + 0.05, 0.035, 0.04]); s.block([q * w / 2, 0, 0], [0.035, h, 0.04]); }
      };
      for (const sx of [-1, 1]) s.at({ pos: [sx * 0.86, 1.29, 0], ry: sx * 90 }, () => frame(2.85, 0.66));
      for (const sz of [-1, 1]) s.at({ pos: [0, 1.29, sz * 1.73], ry: sz > 0 ? 0 : 180 }, () => frame(1.42, 0.7));
      inscribe(s, [['DIVI . FRANCISCI . I . ROM . IMP .', 1.0], ['STATVAE .', 0.3], ['FRANCISCVS . I . AVST . IMP .', 0.92], ['AVI . OPTI . MAXIMI . MEMORIAM . VENERATVS .', 1.26], ['HVNC . LOCVM . OPTAVIT .', 0.76], ['VT . IN . SVORVM . CONSPECTV . SEMPER . ESSET .', 1.26], ['CIƆ . IƆ . CCC . XIX .', 0.55]].map(([t, w], i) => [t, 0.05, 1.54 - i * 0.083, -w] as [string, number, number, number]), 1.7315, 'graniteDark', { fat: 0.012 });
      const lead = '#565c5f';
      s.tone = lead;
      s.block([0, y + 0.03, -0.12], [0.86, 0.06, 2.62], '#3f4446');
      y += 0.06;
      s.at({ pos: [0, y, -0.02], scale: 1.22 }, () => s.piece(() => {
        const h = steed(s, {
          girth: 1.03, cut: 0.7,
          fl: { on: [0.15, 0, 0.5], can: -5, past: 24 }, fr: { arm: 82, can: -14, past: -42, hoof: -62, e: [0, 0.05, 0.06], out: 0.05 },
          hl: { arm: 34, gas: -50, can: 44, past: 22, hoof: 14 }, hr: { on: [-0.15, 0, -0.86], can: -6, past: 24 },
          neck: { a0: 74, a1: 22, w: 1.2, len: 0.96, yaw: -5 }, head: { nose: 78, yaw: -5, size: 1.06 },
        });
        s.limb(add(h.legs.hl[4], [0, -0.02, 0]), [h.legs.hl[4][0], 0, h.legs.hl[4][2] - 0.02], 0.028, 0.028, { k: 0.01 });
        // hogged crest, thin tail with a ragged end
        s.detail(() => {
          s.tube(spline([0.2, 0.4, 0.6, 0.8, 0.98].map((t) => h.N(t, 0, 0.97)), 3), 0.03, { k: 0.03, folds: { n: 2, amp: 0.004 } });
          mane(s, h, 1, 15, (t) => 0.3 - 0.08 * t, { wave: 0.012, r: 0.03 });
          forelock(s, h, 5, 0.2);
          locks(s, [add(h.dock, [0, 0.02, 0.06]), add(h.dock, [0, 0.0, -0.045]), add(h.dock, [0, -0.3, -0.06]), add(h.dock, [0, -0.72, -0.01]), add(h.dock, [0, -1.06, 0.02])], [0.035, 0.04, 0.045, 0.055, 0.05], 8, { wave: 0.15, tip: 0.04 });
        }, 0.026, 0.8);
        const cl = saddleCloth(s, h, -0.42, 0.34, 1.0, { drop: 0.05, amp: 0.006 });
        s.detail(() => {
          for (const g of cl) {
            const e = g[g.length - 1];
            piping(s, [...g.map((r) => r[0]).slice(4), ...e, ...g.map((r) => r[r.length - 1]).slice(4).reverse()], 0.013);
            piping(s, [...g.map((r) => r[2]).slice(5, -2), ...g[g.length - 3].slice(2, -2), ...g.map((r) => r[r.length - 3]).slice(5, -2).reverse()], 0.009);
            fringe(s, e, [0, -1, 0], 0.05, 0.0125);
          }
          // breast strap and girth
          strap(s, [h.B(0.33, 1.28, 0.2), h.B(0.32, 1.22, 0.5), h.B(0.24, 1.2, 0.8), h.B(0, 1.18, 0.98), h.B(-0.24, 1.2, 0.8), h.B(-0.32, 1.22, 0.5), h.B(-0.33, 1.28, 0.2)], 0.022);
          strap(s, [h.B(0.36, 1.1, 0.2), h.B(0.3, 0.9, 0.2), h.B(0, 0.8, 0.2), h.B(-0.3, 0.9, 0.2), h.B(-0.36, 1.1, 0.2)], 0.035);
          // pistol holsters with scalloped caps
          for (const sx of [-1, 1]) {
            const a = h.B(sx * 0.27, 1.56, 0.4), b = h.B(sx * 0.37, 1.18, 0.46);
            s.limb(a, b, 0.075, 0.055, { k: 0.01 });
            s.limb(add(a, [0, 0.02, 0]), lerp(a, b, 0.5), 0.088, 0.092, { k: 0.006, folds: { n: 8, amp: 0.005 } });
            for (const t of [0.5, 0.36]) s.ring(lerp(a, b, t), 0.09, 0.009, norm(sub(b, a)), { k: 0.004 });
          }
          // high saddle, pommel and cantle
          s.tube(spline([h.B(0.2, 1.5, 0.3), h.B(0.1, 1.66, 0.33), h.B(0, 1.7, 0.34), h.B(-0.1, 1.66, 0.33), h.B(-0.2, 1.5, 0.3)], 3), 0.032, { k: 0.02 });
        }, 0.024, 0.8);
        const c = rider(s, h.B(0, 1.6, 0.04), 1.08, {
          hair: 'wig', girth: 1.14, lean: -3, twist: -4, head: { yaw: -8, pitch: -4 }, headScale: 1.1, age: 0.35, traits: { hollow: -0.8, chin: 1.1, nose: 1.05, hook: 0.3 },
          fineHands: true, holdR: [-0.2, 0.92, -0.32], handR: [-0.3, 1.14, 0.24], elbowR: [-0.9, -0.3, -0.35], gripRadius: 0.026,
          handL: [0.1, 1.12, 0.3], footL: [0.34, 0.2, 0.17], footR: [-0.34, 0.2, 0.17],
        }, (c) => {
          const { s, j, T } = c;
          // breastplate over a sleeved coat, open and falling behind
          s.ell(T(0, 0.36, 0.02), [0.2, 0.21, 0.15], { k: 0.02, rx: -3 });
          s.limb(T(0, 0.26, 0.03), T(0, 0.12, 0.02), 0.165, 0.15, { k: 0.04, squash: [[0, 0, 1], 0.9] });
          s.limb(T(0, 0.48, 0.155), T(0, 0.14, 0.18), 0.012, 0.018, { k: 0.05 });
          for (const sg of [-1, 1] as Side[]) {
            // Isolate the cut at the end of the cuff so it cannot carve through the wrist.
            s.detail(() => sleeve(c, sg, 0.066, { cuff: 0.28, rc: 0.073, end: 1.84 }), 0.012);
            // turned-back front of the coat running from the collar round to the hip
            s.detail(() => drape(s, [
              [T(sg * 0.075, 0.55, 0.05), T(sg * 0.12, 0.53, 0.0), T(sg * 0.06, 0.55, -0.075)],
              [T(sg * 0.165, 0.4, 0.12), T(sg * 0.235, 0.42, 0.0), T(sg * 0.1, 0.42, -0.16)],
              [T(sg * 0.165, 0.18, 0.12), T(sg * 0.2, 0.18, -0.02), T(sg * 0.07, 0.18, -0.16)],
              [T(sg * 0.2, 0.02, 0.1), T(sg * 0.23, 0.0, -0.06), T(sg * 0.05, 0.0, -0.2)],
            ], { folds: 3, amp: 0.012, thick: 0.03, seed: 5 }), 0.021 * 1.22, 0.8);
            skirt(c, sg, { a0: 50, knee: 0.4, side: 0.62, back: 0.5, behind: 0.3, amp: 0.034, y: 0.08, w: 0.175 });
            around(s, [T(sg * 0.09, 0.02, 0), lerp(T(sg * 0.09, 0, 0), legOf(j, sg)[0], 0.5), legOf(j, sg)[0], lerp(legOf(j, sg)[0], legOf(j, sg)[1], 0.2)], [0.125, 0.11, 0.085, 0.07], { folds: 6, amp: 0.008 });
            boot(c, sg, 0.98, 0.052, 0.078, { wrinkle: 0.003 });
            const b = boot(c, sg, 0.98, 0.052, 0.078, { spur: false });
            c.p(() => stirrup(s, legOf(j, sg)[1], b.d, null));
          }
          c.p(() => {
            for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) s.ball(T(sg * 0.17, 0.44 - i * 0.075, 0.135), 0.011, { k: 0.003 });
            // waistcoat sash, baldric with a braided edge from the left shoulder, order cross
            sash(c, 0.075, 0.178, 4, 0.024, 0.02);
            const bal = [T(0.13, 0.5, 0.12), T(0.03, 0.36, 0.2), T(-0.08, 0.22, 0.195), T(-0.175, 0.1, 0.11)];
            strap(s, bal, 0.026, { t: 0.018 });
            for (const p of spline(bal, 5)) s.ball(cling(s, p, 0.004), 0.012, { k: 0.003 });
            const o0 = cling(s, T(0.1, 0.44, 0.19), 0.01);
            for (let i = 0; i < 8; i++) s.limb(o0, add(o0, [Math.sin(i * 0.785) * 0.05, Math.cos(i * 0.785) * 0.05, -0.006]), 0.012, 0.009, { k: 0.003 });
            s.ball(add(o0, [0, 0, 0.008]), 0.02, { k: 0.004 });
            // cravat, collar ribbon and the Fleece
            s.ring(T(0, 0.585, 0), 0.066, 0.02, [0, 1, 0.12], { k: 0.01 });
            s.tube([T(-0.06, 0.55, 0.07), T(0, 0.46, 0.145), T(0.06, 0.55, 0.07)], 0.011, { k: 0.004 });
            s.ell(T(0, 0.42, 0.18), [0.02, 0.034, 0.014], { k: 0.004 });
            // baton with banded ends
            const d: V3 = norm([-0.2, 0.92, -0.32]);
            const g0 = j.gripR;
            s.detail(() => {
              s.drum(add(g0, mul(d, -0.37)), add(g0, mul(d, 0.21)), 0.026, { k: 0.002 });
              for (const t of [-0.37, -0.31, 0.15, 0.21]) s.drum(add(g0, mul(d, t - 0.008)), add(g0, mul(d, t + 0.008)), 0.032, { k: 0.003 });
            }, 0.008);
          });
          // laurel lying on the curls
          c.f(() => wreath(c, 0.02));
        });
        bridle(s, h, { hand: c.W(c.j.gripL), curb: true, single: true, sag: 0.05, r: 0.017 });
      }, 0.034));
    },
  }
);
