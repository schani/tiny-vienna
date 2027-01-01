import { add, applyR, cross, dot, euler, len, lerp, mid, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter, measure, spread } from '../letters.ts';

type Body = Joints & { W: (x: number, y: number, z: number) => V3 };
/**
 * human() with its pelvis at p, spine along `up`, chest turned to `front`; every target (hands, feet) and direction
 * (elbows, knees, holds, palms) is given in the surrounding frame. W maps figure coordinates to that frame.
 */
export function pose(s: Sculpt, p: V3, up: V3, front: V3, scale: number, o: HumanOpt): Body {
  const Y = norm(up);
  const X = norm(cross(Y, front));
  const Z = cross(X, Y);
  const D = 180 / Math.PI;
  const rz = Math.asin(Math.max(-1, Math.min(1, X[1]))) * D;
  const ry = Math.atan2(-X[2], X[0]) * D;
  const rx = Math.atan2(-Z[1], Y[1]) * D;
  const R = euler(rx, ry, rz);
  const c: V3 = o.pelvis ?? [0, o.child ? 0.7 : 0.96, 0];
  const pos = sub(p, mul(applyR(R, c), scale));
  const back = (v: V3): V3 => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
  const P = (q?: V3) => (q ? mul(back(sub(q, pos)), 1 / scale) : undefined);
  const V = (q?: V3) => (q ? back(q) : undefined);
  const hand = (h?: HumanOpt['palmL']) => (h ? { ...h, palm: V(h.palm), dir: V(h.dir) } : undefined);
  const j = s.at({ pos, rx, ry, rz, scale }, () =>
    human(s, {
      ...o, handL: P(o.handL), handR: P(o.handR), footL: P(o.footL), footR: P(o.footR), elbowL: V(o.elbowL), elbowR: V(o.elbowR), kneeL: V(o.kneeL), kneeR: V(o.kneeR),
      holdL: V(o.holdL), holdR: V(o.holdR), palmL: hand(o.palmL), palmR: hand(o.palmR),
    })
  );
  const W = (x: number, y: number, z: number): V3 => add(pos, mul(applyR(R, [x, y, z]), scale));
  const out = { W } as Body;
  for (const k of Object.keys(j) as Array<keyof Joints>) out[k] = k === 'look' || k === 'headUp' ? applyR(R, j[k]) : W(...j[k]);
  return out;
}

/** Closed skirt from rails of hoops in the figure's own coordinates: [y, rx, rz, dx, dz] each. */
export function skirt(s: Sculpt, b: Body, rows: Array<[number, number, number, number?, number?]>, o: DrapeOpt = {}) {
  return drape(s, rows.map(([y, rx, rz, dx = 0, dz = 0]) => hoop([dx, y, dz], rx, rz).map((q) => b.W(...q))), { closed: true, folds: 13, amp: 0.03, top: 0.3, thick: 0.04, ...o });
}

/**
 * Feathered wing. `arm` = leading edge from the shoulder over the wrist to the tip, b0 / b1 = where the feathers point at the shoulder and at the tip,
 * L = length of the longest feathers. Three overlapping rows on both faces.
 */
export function plumes(s: Sculpt, arm: V3[], b0: V3, b1: V3, L: number, o: { m?: string; n?: number; r?: number; bow?: number } = {}) {
  const c = spline(arm, 8);
  const at = (t: number) => { const u = Math.max(0, Math.min(1, t)) * (c.length - 1); const i = Math.min(c.length - 2, Math.floor(u)); return lerp(c[i], c[i + 1], u - i); };
  const n = o.n ?? 12;
  const nf = Math.round(n * 1.25);
  const span = c.slice(1).reduce((v, p, i) => v + len(sub(p, c[i])), 0);
  const r = o.r ?? (span / n) * 0.66;
  const N = norm(cross(sub(at(0.6), at(0)), norm(b0)));
  s.tube(Array.from({ length: 9 }, (_, i) => at(i / 8.6)), [1.25, 1.2, 1.1, 1.0, 0.9, 0.78, 0.62, 0.45, 0.3].map((v) => v * r), { m: o.m, k: r * 0.5 });
  const feather = (t: number, l: number, w: number, off: number, z = 0) => {
    const a = add(at(t), mul(N, off));
    const e = norm(lerp(norm(b0), norm(b1), Math.max(0, Math.min(1, (t - 0.15) / 0.85)) ** 1.25));
    const side = norm(cross(N, e));
    // tips of the short feathers curl off the wing
    const q = (u: number): V3 => add(add(a, mul(e, l * u)), mul(N, (o.bow ?? 0) * l * u * u + (off ? Math.sign(off) * r * 0.42 * u ** 3 - off * 0.35 * u : z)));
    // each feather lies with one edge under its neighbour
    s.tube([q(0), q(0.4), q(0.8), q(1)], [w * 0.8, w, w * 0.95, w * 0.42], { m: o.m, k: r * 0.03, squash: [norm(add(N, mul(side, 0.42))), 0.34] });
    if (l > r * 4) for (const f of off ? [Math.sign(off)] : [-1, 1]) s.tube([0.1, 0.5, 0.92].map((u) => add(q(u), mul(N, f * w * 0.32))), [w * 0.14, w * 0.13, w * 0.07], { m: o.m, k: r * 0.03 });
  };
  for (let i = 0; i < nf; i++) {
    const t = (i + 0.4) / nf;
    feather(t, L * (0.62 + 0.38 * Math.sin((0.1 + t * 0.75) * Math.PI)) * (t > 0.9 ? 0.85 : 1), r * 0.9, 0, (i % 2 ? 1 : -1) * r * 0.12);
  }
  for (const f of [-1, 1])
    for (const [k, l, w] of [[n, 0.46, 0.82], [n + 1, 0.25, 0.72], [n + 3, 0.12, 0.6]])
      for (let i = 0; i < k; i++) {
        const t = (i + 0.5) / (k + 0.5);
        feather(t, L * l * (0.75 + 0.3 * Math.sin((0.1 + t * 0.8) * Math.PI)), r * w, f * r * (0.62 - l * 0.55) * (1 - 0.45 * t));
      }
}

/** Relief: what `fn` sculpts in the round, pressed to `depth` of its thickness (z) round z = 0 and laid on the ground at `p`; `swell` thickens cloth that would get too thin. Not to be used inside s.at. */
export function pressed(s: Sculpt, p: V3, depth: number, fn: (t: Sculpt) => void, swell = 0) {
  const t = new Sculpt();
  t.tone = s.tone;
  fn(t);
  for (const f of t['pending'].splice(0)) f();
  const flat = (c: V3): V3 => [c[0] + p[0], c[1] + p[1], c[2] * depth + p[2]];
  const done = new Set<object>();
  for (const q of t['pieces'])
    q.prims = q.prims.map((e) => {
      if (done.has(e)) return e;
      const s0 = e.cut ? 0 : swell;
      const n = { ...e, c: flat(e.c), k: e.k * depth, f: (x: number, y: number, z: number, max = 1e6) => e.f(x - p[0], y - p[1], (z - p[2]) / depth, (max + s0) / depth) * depth - s0 };
      done.add(n);
      return n;
    });
  s['pieces'].push(...t['pieces']);
  s['foci'].push(...t['foci'].map((f) => ({ ...f, c: flat(f.c) })));
}

/** Masonry band between the heights lo(x) and hi(x), cut into straight pieces at xs, from z0 to z1. */
export function strip(s: Sculpt, xs: number[], lo: (x: number) => number, hi: (x: number) => number, z0: number, z1: number, m?: string) {
  s.at({ rx: 90 }, () => {
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      const o: Array<[number, number]> = [[a, -lo(a)], [b, -lo(b)], [b, -hi(b)], [a, -hi(a)]];
      s.frustum(o, o, z0, z1, m);
    }
  });
}
/** n + 1 evenly spaced values from a to b */
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Lobed leaf lying on the plane z, pointing along `deg` (0 = up). */
export function lobedLeaf(s: Sculpt, p: V3, L: number, deg: number, m?: string, lift = 0.25) {
  const a = (deg * Math.PI) / 180, d: V3 = [Math.sin(a), Math.cos(a), 0], x: V3 = [d[1], -d[0], 0];
  const at = (u: number, v: number, w: number): V3 => add(p, add(add(mul(d, u * L), mul(x, v * L)), [0, 0, w * L]));
  s.tube([at(0, 0, 0), at(0.5, 0, lift), at(1, 0, lift * 0.4)], [L * 0.09, L * 0.13, L * 0.05], { m, k: L * 0.05, squash: [[0, 0, 1], 0.6] });
  for (const [u, l] of [[0.22, 0.42], [0.52, 0.46]]) for (const f of [-1, 1]) s.tube([at(u, 0, lift * 0.7), at(u + 0.16, f * l * 0.6, lift), at(u + 0.3, f * l, lift * 0.2)], [L * 0.09, L * 0.13, L * 0.06], { m, k: L * 0.04, squash: [[0, 0, 1], 0.6] });
}
/** Five-petalled rose on the plane z. */
export function rosette(s: Sculpt, p: V3, r: number, m?: string, heart = m) {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832; s.ell(add(p, [Math.sin(a) * r * 0.58, Math.cos(a) * r * 0.58, r * 0.1]), [r * 0.42, r * 0.42, r * 0.28], { m, k: r * 0.08 }); }
  s.ball(add(p, [0, 0, r * 0.22]), r * 0.3, { m: heart, k: r * 0.04 });
}
/** Points of a pointed arch, w wide, springing at y = 0, standing on straight legs of height leg. */
const ogive = (w: number, leg = 0, n = 7): Array<[number, number]> => {
  const half = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = ((60 * i) / n) * Math.PI / 180; return [w / 2 - w * Math.cos(a), leg + w * Math.sin(a)]; });
  return [...(leg ? [[-w / 2, 0] as [number, number]] : []), ...half, ...half.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y]), ...(leg ? [[w / 2, 0] as [number, number]] : [])];
};

/** Tracery light in the plane z: pointed arch with two cusps, r = bar radius. */
function light(s: Sculpt, x: number, y: number, w: number, leg: number, z: number, r: number, m?: string) {
  const P = (q: [number, number]): V3 => [x + q[0], y + q[1], z];
  s.tube(ogive(w, leg).map(P), r, { m, k: r * 0.4 });
  for (const f of [-1, 1]) {
    s.tube([[f * w * 0.5, leg * 0.96], [f * w * 0.3, leg + w * 0.1], [f * w * 0.22, leg + w * 0.24], [f * w * 0.3, leg + w * 0.42]].map((q) => P(q as [number, number])), r * 0.72, { m, k: r * 0.4 });
    s.ball(P([f * w * 0.2, leg + w * 0.2]), r * 0.95, { m, k: r * 0.4 });
  }
}

/** Heap of rounded clouds filling the ellipsoid r round c. */
export function clouds(s: Sculpt, c: V3, r: V3, n: number, size: number, seed = 1, m?: string) {
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + seed, w = Math.sqrt(1 - y * y);
    const q = 0.75 + 0.5 * Math.abs(Math.sin(i * 12.9898 + seed * 4.1));
    s.ell(add(c, [Math.cos(a) * w * r[0], y * r[1], Math.sin(a) * w * r[2]]), [size * q * 1.15, size * q * 0.85, size * q], { m, k: size * 0.12 });
  }
  s.ell(c, mul(r, 0.95), { m, k: size * 0.2 });
}

/** Cherub's head between two small wings, looking along `look`; h = height of the head. */
export function cherubHead(s: Sculpt, p: V3, look: V3, h: number, m?: string, spread = 1, coarse = 1) {
  const Z = norm(look), X = norm(cross([0, 1, 0], Z)), Y = cross(Z, X), k = h / 0.24;
  const H = (x: number, y: number, z: number): V3 => add(p, add(add(mul(X, x * k), mul(Y, y * k)), mul(Z, z * k)));
  const basis: [V3, V3, V3] = [X, Y, Z];
  const e = (q: V3, r: V3, o = {}) => s.ell(H(...q), mul(r, k), { m, k: 0.012 * k, basis, ...o });
  s.detail(() => {
    e([0, 0.02, -0.01], [0.092, 0.105, 0.1]);
    for (const x of [-1, 1]) {
      e([x * 0.045, -0.035, 0.05], [0.042, 0.04, 0.04]);
      e([x * 0.034, 0.018, 0.09], [0.02, 0.012, 0.014], { cut: true, k: 0.008 * k });
      s.ball(H(x * 0.034, 0.016, 0.078), 0.014 * k, { m, k: 0.002 * k });
      s.tube([H(x * 0.012, 0.036, 0.094), H(x * 0.034, 0.044, 0.09), H(x * 0.058, 0.032, 0.076)], 0.007 * k, { m, k: 0.008 * k });
    }
    e([0, -0.005, 0.095], [0.015, 0.016, 0.018]);
    e([0, -0.048, 0.09], [0.024, 0.008, 0.012], { k: 0.004 * k });
    e([0, -0.082, 0.065], [0.026, 0.018, 0.022]);
    for (let i = 0; i < 26; i++) {
      const y = 1 - ((i + 0.5) / 26) * 1.35, a = i * 2.39996, w = Math.sqrt(1 - y * y);
      const d: V3 = [Math.cos(a) * w, y, Math.sin(a) * w];
      if (d[2] > 0.45 && d[1] < 0.62) continue;
      const c: V3 = [d[0] * 0.1, 0.03 + d[1] * 0.108, -0.01 + d[2] * 0.105];
      const u = norm(cross(d, [0.3, 1, 0.2])), v = cross(d, u);
      s.tube([0, 1, 2, 3, 4].map((q) => add(H(...c), mul(add(add(mul(X, u[0]), mul(Y, u[1])), mul(Z, u[2])), Math.cos(q * 1.25) * 0.022 * k))).map((pp, q) => add(pp, mul(add(add(mul(X, v[0]), mul(Y, v[1])), mul(Z, v[2])), Math.sin(q * 1.25) * 0.022 * k))), 0.0115 * k, { m, k: 0.004 * k });
    }
  }, Math.max(0.009, 0.012 * k) * coarse);
  if (spread) s.detail(() => {
    for (const x of [-1, 1])
      for (const [n, L, r, z] of [[7, 0.27, 0.036, -0.05], [5, 0.16, 0.034, -0.015]])
        for (let i = 0; i < n; i++) {
          const a = (12 - (i / (n - 1)) * 100) * Math.PI / 180;
          const d: V3 = [x * Math.cos(a), Math.sin(a), 0];
          const at = (t: number, o = 0): V3 => H(x * 0.06 + d[0] * L * spread * t, -0.075 + d[1] * L * spread * t * 0.8, z + o);
          s.tube([at(0.1), at(0.6, 0.012), at(1, 0.03)], [r * 0.7 * k, r * k, r * 0.5 * k], { m, k: 0.004 * k, squash: [Z, 0.45] });
        }
  }, Math.max(0.012, 0.018 * k) * coarse);
}

/** Wavy strand bundle hanging from `a` to `b`: horse tails, tassels, long hair. */
export function strands(s: Sculpt, a: V3, b: V3, w: number, n: number, r: number, m?: string, wave = 0.5) {
  const d = sub(b, a);
  const x = norm(cross(d, [0, 0.1, 1])), z = norm(cross(x, d));
  for (let i = 0; i < n; i++) {
    const g = i * 2.39996, q = Math.sqrt((i + 0.5) / n) * w;
    const cx = Math.cos(g) * q, cz = Math.sin(g) * q * 0.7;
    const l = 0.82 + 0.18 * Math.abs(Math.sin(i * 5.3));
    s.tube(Array.from({ length: 9 }, (_, k): V3 => {
      const t = k / 8, f = Math.min(1, 0.25 + 1.6 * t) * (1 - 0.35 * t * t);
      const sw = w * wave * Math.sin(t * 9 + i * 0.35) * t;
      return add(add(a, mul(d, t * l)), add(mul(x, cx * f + sw), mul(z, cz * f + sw * 0.4)));
    }), Array.from({ length: 9 }, (_, k) => r * (k === 8 ? 0.35 : 1 - 0.3 * (k / 8))), { m, k: r * 0.25 });
  }
}

/** Flat masonry bar w wide following the points (x, y), from z0 to z1. */
export function bars(s: Sculpt, pts: Array<[number, number]>, w: number, z0: number, z1: number, m?: string) {
  const n = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [((b[1] - a[1]) / l) * (w / 2), (-(b[0] - a[0]) / l) * (w / 2)]; });
  s.at({ rx: 90 }, () => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b, p, q] = [pts[i], pts[i + 1], n[i], n[i + 1]];
      const o: Array<[number, number]> = [[a[0] + p[0], -a[1] - p[1]], [a[0] - p[0], -a[1] + p[1]], [b[0] - q[0], -b[1] + q[1]], [b[0] + q[0], -b[1] - q[1]]];
      s.frustum(o, o, z0, z1, m);
    }
  });
}

/** The point where a ray toward `p` along -d meets what has been sculpted so far, lifted by `up`. */
export function onto(s: Sculpt, p: V3, d: V3, up = 0, reach = 0.4): V3 {
  const n = norm(d);
  let t = reach;
  for (let i = 0; i < 40 && t > -reach; i++) { const q = s.probe(add(p, mul(n, t))); if (q < 0.004) break; t -= Math.max(0.004, q * 0.7); }
  return add(p, mul(n, t + up));
}

/**
 * Plate cut to the outline `out` (points u, v) with holes: half its thickness is thick(v), its middle runs at off(u, v).
 * u = x and thickness along z; with `turn` u = z and thickness along x. ry turns the plate about its foot.
 */
function flat2(s: Sculpt, out: Array<[number, number]>, holes: Array<Array<[number, number]>>, thick: (v: number) => number, off: (u: number, v: number) => number, o: { pos: V3; m?: string; turn?: boolean; ry?: number; rough?: number; crisp?: boolean; dressed?: boolean }) {
  const smooth = (p: Array<[number, number]>) => o.crisp ? p : p.flatMap((b, i) => {
    const [a, c, d] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length], p[(i + 2) % p.length]];
    return [0, 0.25, 0.5, 0.75].map((t): [number, number] => [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) as [number, number]);
  });
  const dist = (p: Array<[number, number]>) => (x: number, y: number) => {
    let d = 1e9, inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[j], [bx, by] = p[i], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
      const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
      d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * ex) inside = !inside;
    }
    return Math.sqrt(d) * (inside ? -1 : 1);
  };
  // distances are looked up in a grid of 1.5 cm
  const grid = (g: (x: number, y: number) => number) => {
    const m = new Map<number, number>(), e = 0.015;
    const at = (i: number, j: number) => { const k = i * 65536 + j; let v = m.get(k); if (v === undefined) m.set(k, (v = g(i * e, j * e))); return v; };
    return (x: number, y: number) => { const i = Math.floor(x / e), j = Math.floor(y / e), a = x / e - i, b = y / e - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
  };
  const f = grid(dist(smooth(out))), h = holes.map((q) => grid(dist(smooth(q))));
  const us = out.map((p) => p[0]), vs = out.map((p) => p[1]);
  const c = [(Math.min(...us) + Math.max(...us)) / 2, (Math.min(...vs) + Math.max(...vs)) / 2], r = Math.hypot(Math.max(...us) - c[0], Math.max(...vs) - c[1]) + 0.3;
  const mid = off(c[0], c[1]);
  s.at({ pos: o.pos, ry: o.ry ?? 0 }, () => s.shape((x, y, z) => {
    const u = o.turn ? z : x, w = o.turn ? x : z;
    let e = f(u, y);
    for (const g of h) e = Math.max(e, -g(u, y));
    const g0 = o.rough ? o.rough * grain(u, y, w) : 0;
    const a = e + g0 + 0.02, b = (Math.abs(w - off(u, y)) - thick(y)) * 0.93 + (o.dressed ? 0 : g0) + 0.02;
    return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 0.02;
  }, o.turn ? [mid, c[1], c[0]] : [c[0], c[1], mid], r, { m: o.m, k: 0.01 }));
}

/** Uneven surface of split or bush-hammered stone, about -1..1. */
const grain = (x: number, y: number, z: number) =>
  0.5 * Math.sin(x * 5.1 + 2.1 * Math.sin(y * 3.7 + z)) * Math.sin(y * 4.3 + 1.7 * Math.sin(z * 4.9)) + 0.3 * Math.sin(z * 11 + 2 * Math.sin(x * 9.1)) * Math.sin(y * 12.7 + x * 6) + 0.2 * Math.sin(x * 27 + y * 9) * Math.sin(y * 23 - z * 19);

/** Boulder with broken faces: half-axes r round c, cut flat at y = 0. */
function boulder(s: Sculpt, c: V3, r: V3, seed: number, m?: string) {
  const h = (n: number) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  const planes = Array.from({ length: 18 }, (_, i): [V3, number] => { const y = 1 - ((i + 0.5) / 18) * 1.6, a = i * 2.39996 + h(i) * 0.8, w = Math.sqrt(Math.max(0, 1 - y * y)); return [[Math.cos(a) * w, y, Math.sin(a) * w], 0.78 + 0.2 * h(i + 50)]; });
  const k = Math.min(...r);
  s.shape((x, y, z) => {
    const q: V3 = [(x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]];
    return Math.max(...planes.map(([n, d]) => dot(n, q) - d)) * k + 0.035 * k * grain(x, y, z);
  }, c, Math.max(...r) * 1.25, { m, k: 0.02 });
}

type P2 = [number, number];
const RAD = Math.PI / 180;
/** unit vector [x,z] for a bearing in the local frame (0 = +Z front, 90 = +X) */
const dir2 = (deg: number): P2 => [Math.sin(deg * RAD), Math.cos(deg * RAD)];
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Triangle with truncated corners: faces at 0/120/240 deg (distance rf), corner cuts at 60/180/300 (distance rc). */
function triPlan(rf: number, rc: number): P2[] {
  const L = Array.from({ length: 6 }, (_, i) => ({ n: dir2(i * 60), d: i % 2 ? rc : rf }));
  return L.map((a, i) => {
    const b = L[(i + 1) % 6];
    const det = a.n[0] * b.n[1] - a.n[1] * b.n[0];
    return [(a.d * b.n[1] - b.d * a.n[1]) / det, (a.n[0] * b.d - b.n[0] * a.d) / det] as P2;
  });
}
/** Same, but the three faces bow inward: corner faces of half-width w at distance rc, face middles pulled in to rmid. */
function concavePlan(rc: number, w: number, rmid: number, n = 10): P2[] {
  const out: P2[] = [];
  for (let k = 0; k < 3; k++) {
    const a = 60 + k * 120;
    const [nx, nz] = dir2(a);
    const t: P2 = [nz, -nx];
    const c: P2 = [nx * rc, nz * rc];
    const p0: P2 = [c[0] - t[0] * w, c[1] - t[1] * w];
    const p1: P2 = [c[0] + t[0] * w, c[1] + t[1] * w];
    out.push(p0, p1);
    const a2 = a + 120;
    const [mx, mz] = dir2(a + 60);
    const [n2x, n2z] = dir2(a2);
    const q0: P2 = [n2x * rc - n2z * w, n2z * rc + n2x * w];
    const mid: P2 = [mx * rmid, mz * rmid];
    const C: P2 = [(mid[0] - 0.25 * (p1[0] + q0[0])) / 0.5, (mid[1] - 0.25 * (p1[1] + q0[1])) / 0.5];
    for (let i = 1; i < n; i++) {
      const u = i / n;
      out.push([(1 - u) ** 2 * p1[0] + 2 * u * (1 - u) * C[0] + u * u * q0[0], (1 - u) ** 2 * p1[1] + 2 * u * (1 - u) * C[1] + u * u * q0[1]]);
    }
  }
  // reverse so that consecutive points run clockwise like triPlan (frustum handles either)
  return out;
}
const scalePlan = (p: P2[], f: number, g = f): P2[] => p.map(([x, z]) => [x * f, z * g]);

/** Box between two points on the ground plane (y = centre height), used for rails, chains, cornices. */
function beam(s: Sculpt, a: V3, b: V3, w: number, h: number, m: string) {
  const d = sub(b, a);
  const L = Math.hypot(d[0], d[2]);
  const ry = (Math.atan2(-d[2], d[0]) * 180) / Math.PI;
  const rz = (Math.atan2(d[1], L) * 180) / Math.PI;
  s.block(lerp(a, b, 0.5), [Math.hypot(L, d[1]), h, w], m, { ry, rz });
}

/** Hard tapered bar from a to b (w0 -> w1 wide, t thick): far-LOD-proof rays, crosses, sceptres. */
function spoke(s: Sculpt, a: V3, b: V3, w0: number, w1: number, t: number, m: string) {
  const d = sub(b, a);
  const L = Math.hypot(...d);
  const rz = (Math.acos(Math.max(-1, Math.min(1, d[1] / L))) * 180) / Math.PI;
  const ry = (Math.atan2(d[2], -d[0]) * 180) / Math.PI;
  const r = (w: number, h: number): P2[] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  s.at({ pos: a, ry, rz }, () => s.frustum(r(w0, t), r(w1, t), 0, L, m));
}

/** Stone S-volute console on a wall facing +Z: from y0 up to y1 at x, a big curl at the foot and a small one at the head. */
function volute(s: Sculpt, x: number, y0: number, y1: number, z: number, r: number, m: string) {
  s.piece(() => {
    const curl = (cy: number, R: number, dir: number): V3[] =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 8) * Math.PI * 1.6;
        const rr = R * (1 - i * 0.075);
        return [x, cy + dir * Math.cos(a) * rr, z + R * 0.2 + Math.sin(a) * rr] as V3;
      });
    s.slab([x, (y0 + y1) / 2, z + r * 0.15], [r * 1.2, y1 - y0 - r * 1.5, r * 0.5], r * 0.2, { m, k: r * 0.2 });
    s.tube(curl(y0 + r, r, 1).reverse(), r * 0.42, { m, k: r * 0.2 });
    s.tube(curl(y1 - r * 0.6, r * 0.6, -1).reverse(), r * 0.32, { m, k: r * 0.2 });
    for (const sx of [-1, 1]) s.ring([x + sx * r * 0.45, y0 + r, z + r * 0.2], r * 0.55, r * 0.14, [1, 0, 0], { m, k: r * 0.1 });
    for (let i = 0; i < 3; i++) s.ell([x, y0 + r * 2.4 + i * r * 0.7, z + r * 0.5], [r * 0.35, r * 0.4, r * 0.12], { m, k: r * 0.1 });
  }, Math.max(0.075, r * 0.3));
}

/** Point and outward facing (deg) on the concave wall of face 0 (see concavePlan), u in 0..1 from right to left corner. */
function wallAt(rc: number, w: number, rmid: number, u: number): { p: P2; ry: number } {
  const p1: P2 = [-rc * Math.sin(60 * RAD) + w * 0.5, rc * 0.5 + w * Math.sin(60 * RAD)];
  const q0: P2 = [-p1[0], p1[1]];
  const C: P2 = [0, (rmid - 0.5 * p1[1]) / 0.5];
  const B = (t: number): P2 => [(1 - t) ** 2 * p1[0] + 2 * t * (1 - t) * C[0] + t * t * q0[0], (1 - t) ** 2 * p1[1] + 2 * t * (1 - t) * C[1] + t * t * q0[1]];
  const d: P2 = [2 * (1 - u) * (C[0] - p1[0]) + 2 * u * (q0[0] - C[0]), 2 * (1 - u) * (C[1] - p1[1]) + 2 * u * (q0[1] - C[1])];
  return { p: B(u), ry: (Math.atan2(-d[1], d[0]) * 180) / Math.PI };
}


/** Crowned gilt cartouche of the Habsburg arms with its three small shields, on a wall facing +Z: centre p, height h. */
function arms(s: Sculpt, p: V3, h: number, small = false) {
  const m = 'gold', u = h / 715;
  const P = (x: number, y: number, z = 0): V3 => add(p, [x * u, -y * u, z * u]);
  const T = (pts: V3[], r: number[], k = 6) => s.tube(pts, r.map((v) => v * u), { m, k: k * u });
  s.piece(() => {
    s.ell(P(0, 40, 0), [165 * u, 185 * u, 26 * u], { m, k: 10 * u });
    s.ell(P(0, 170, 0), [95 * u, 75 * u, 24 * u], { m, k: 20 * u });
    for (const f of [-1, 1]) {
      const q = (x: number, y: number, z = 0) => P(f * x, y, z);
      // rolled rim, C-scrolls and the acanthus climbing beside the crown
      T([q(60, -165, 20), q(140, -140, 25), q(172, -60, 30), q(176, 10, 34), q(135, 85, 32), q(98, 135, 30), q(100, 178, 30)], [14, 20, 20, 24, 18, 15, 12]);
      T([q(120, -75, 34), q(152, -92, 44), q(182, -66, 46), q(176, -34, 44), q(152, -36, 48), q(150, -56, 50)], [16, 19, 18, 15, 12, 8]);
      T([q(105, 100, 30), q(140, 108, 40), q(150, 138, 40), q(126, 146, 42), q(116, 130, 44)], [13, 15, 14, 11, 7]);
      T([q(14, 190, 34), q(40, 168, 40), q(76, 180, 42), q(70, 212, 42), q(40, 214, 42), q(34, 194, 44)], [15, 18, 18, 15, 11, 7]);
      T([q(20, -120, 28), q(56, -146, 36), q(80, -128, 38), q(62, -108, 38)], [9, 12, 11, 6]);
      for (const [x, y, L, d] of [[120, -165, 90, 25], [150, -215, 78, 40], [178, -232, 60, 95], [95, -190, 70, 5], [160, -130, 60, 60]]) lobedLeaf(s, q(x, y, 22), L * u, f * d, m, 0.35);
      T([q(100, -130, 20), q(140, -200, 26), q(182, -238, 34), q(202, -222, 40)], [12, 15, 12, 8]);
      // double eagle
      for (let i = 0; i < 7; i++) T([q(34, -5 + i * 6, 30), q(76 + 3 * i, -48 + i * 20, 36), q(124 - Math.abs(i - 2) * 5, -92 + i * 30, 30)], [9, 12, 5], 2);
      T([q(12, -40, 30), q(26, -66, 40), q(24, -86, 44), q(44, -92, 44), q(62, -82, 40)], [12, 10, 10, 10, 4], 3);
      for (let i = 0; i < 4; i++) T([q(24, 70, 32), q(30 + i * 8, 92, 38), q(20 + i * 12, 118 - i * 4, 34)], [7, 8, 4], 2);
      if (!small) {
        // laurel hung round the side shield
        const g = [q(160, 142, 24), q(178, 180, 26), q(172, 226, 28), q(140, 262, 30), q(98, 262, 30), q(66, 236, 28)];
        T(g, [8, 9, 9, 10, 9, 8]);
        g.forEach((c, i) => { if (i) for (let e = 0; e < 3; e++) lobedLeaf(s, add(lerp(g[i - 1], c, e / 3), [0, 0, 6 * u]), 26 * u, f * (170 + i * 28 + (e % 2 ? 35 : -35)), m, 0.4); });
      }
    }
    s.ring(P(0, 10, 32), 42 * u, 9 * u, [0, 0, 1], { m, k: 3 * u });
    s.ell(P(0, 10, 30), [38 * u, 44 * u, 14 * u], { m, k: 3 * u });
    s.slab(P(0, 10, 44), [66 * u, 7 * u, 8 * u], 2 * u, { m, k: 2 * u });
    for (let i = 0; i < 5; i++) T([P(0, 80, 30), P((i - 2) * 9, 108, 38), P((i - 2) * 15, 138 - Math.abs(i - 2) * 8, 32)], [8, 9, 4], 2);
    if (small) return;
    // small shields under their own crowns
    for (const [x, y] of [[-126, 200], [126, 200], [0, 292]]) {
      s.slab(P(x, y - 6, 22), [58 * u, 56 * u, 24 * u], 8 * u, { m, k: 6 * u });
      s.ell(P(x, y + 20, 22), [28 * u, 30 * u, 13 * u], { m, k: 8 * u });
      s.ell(P(x, y + 2, 34), [14 * u, 24 * u, 9 * u], { m, k: 4 * u });
      s.slab(P(x, y - 42, 26), [64 * u, 12 * u, 26 * u], 4 * u, { m, k: 3 * u });
      for (let i = -2; i <= 2; i++) s.ball(P(x + i * 13, y - 54, 30), 7 * u, { m, k: 3 * u });
    }
    const g = [P(-64, 240, 28), P(-62, 300, 30), P(-34, 345, 32), P(0, 358, 34), P(34, 345, 32), P(62, 300, 30), P(64, 240, 28)];
    T(g, [8, 9, 10, 11, 10, 9, 8]);
    g.forEach((c, i) => { if (i) for (let e = 0; e < 3; e++) lobedLeaf(s, add(lerp(g[i - 1], c, e / 3), [0, 0, 6 * u]), 26 * u, 200 - i * 40 + (e % 2 ? 35 : -35), m, 0.4); });
  }, Math.max(0.026, 11.5 * u));
  crown(s, P(0, -168, 28), 92 * u);
}
/** Imperial crown at p, base radius r: jewelled band, two bulging mitre halves, high arch, orb and cross. */
function crown(s: Sculpt, p: V3, r: number, m = 'gold') {
  const q = (x: number, y: number, z: number): V3 => add(p, [x * r, y * r, z * r]);
  s.piece(() => {
    s.drum(q(0, 0, 0), q(0, 0.36, 0), r * 0.98, { m, k: r * 0.02 });
    s.ring(q(0, 0.03, 0), r * 1.0, r * 0.07, [0, 1, 0], { m, k: r * 0.02 });
    s.ring(q(0, 0.36, 0), r * 1.0, r * 0.06, [0, 1, 0], { m, k: r * 0.02 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; s.ell(q(Math.sin(a) * 1.0, 0.5, Math.cos(a) * 1.0), [r * 0.13, r * 0.2, r * 0.07], { m, k: r * 0.03, ry: (a * 180) / Math.PI }); s.ball(q(Math.sin(a + 0.26) * 1.01, 0.2, Math.cos(a + 0.26) * 1.01), r * 0.08, { m, k: r * 0.02 }); }
    for (const f of [-1, 1]) {
      s.ell(q(f * 0.55, 0.75, 0), [r * 0.52, r * 0.78, r * 0.95], { m, k: r * 0.05, rz: f * 6 });
      for (const y of [0.35, 0.72]) s.tube([-0.8, -0.4, 0, 0.4, 0.8].map((z) => q(f * (0.55 + y * 0.5) * 1.02 * Math.cos(z), 0.75 + y * 0.72 * Math.cos(z), Math.sin(z) * 0.95)), r * 0.045, { m, k: r * 0.02 });
    }
    s.tube([q(0, 0.4, 1.0), q(0, 1.0, 0.86), q(0, 1.5, 0.5), q(0, 1.68, 0), q(0, 1.5, -0.5), q(0, 1.0, -0.86), q(0, 0.4, -1.0)], r * 0.13, { m, k: r * 0.02 });
    s.ball(q(0, 1.92, 0), r * 0.18, { m, k: r * 0.02 });
    s.limb(q(0, 2.05, 0), q(0, 2.5, 0), r * 0.05, r * 0.05, { m, k: r * 0.01 });
    s.limb(q(-0.17, 2.32, 0), q(0.17, 2.32, 0), r * 0.05, r * 0.05, { m, k: r * 0.01 });
  }, Math.max(0.018, r * 0.075));
}

type Cupid = 'climb' | 'sit' | 'fly' | 'dive' | 'twist';
/** Winged child of the cloud, 1.3 m tall at k = 1, with its back to the axis: bearing a, radius r, height y. */
function cupid(s: Sculpt, a: number, r: number, y: number, kind: Cupid, k: number, seed: number, m: string) {
  const [dx, dz] = dir2(a), f = seed % 2 ? 1 : -1, q = 0.15 * Math.sin(seed * 2.4);
  const X = (v: V3): V3 => [v[0] * f, v[1], v[2]];
  const poses: Record<Cupid, [V3, V3, V3, HumanOpt]> = {
    climb: [[0, 0.5, 0.16], X([0.2, 1, -0.2]), [0, 0, -1], { handL: [-0.36, 1.28 + q, -0.1], handR: [0.34, 1.12 - q, 0.0], footL: [-0.24, 0.12, 0.06], footR: [0.16, -0.1, 0.18], kneeL: [-0.8, 0.3, -0.5], kneeR: [0.3, 0, -1], head: { yaw: 40 * f, pitch: -12 } }],
    sit: [[0, 0.3, 0.04], X([0.15, 1, 0.08]), X([0.2, 0, 1]), { handL: [0.46, 1.0 + q, 0.34], handR: [-0.4, 0.42 - q, 0.16], footL: [0.22, -0.14, 0.42], footR: [-0.12, -0.3, 0.3], kneeL: [0.4, 0.5, 1], kneeR: [-0.3, 0.3, 1], head: { yaw: 25 * f, pitch: 10 } }],
    fly: [[0, 0.5, 0.22], X([0.25, 0.55, 0.9]), X([0.2, -0.8, 0.5]), { handL: [0.5, 0.86 + q, 0.8], handR: [-0.36, 0.5, 0.98], footL: [0.22, 0.2, -0.24], footR: [-0.12, 0.46, -0.32], head: { pitch: -30, yaw: 12 * f } }],
    dive: [[0, 0.62, 0.24], X([0.2, -0.75, 0.62]), X([0.1, 0.6, 0.7]), { handL: [0.34, -0.06, 0.72], handR: [-0.34, 0.1 + q, 0.84], footL: [0.18, 1.1, -0.06], footR: [-0.2, 1.0, 0.2], kneeR: [-0.4, 0.4, 1], head: { pitch: -34 } }],
    twist: [[0, 0.5, 0.12], X([0.55, 0.85, 0.1]), X([0.5, 0, 0.9]), { handL: [0.72, 1.02 + q, 0.12], handR: [0.12, 1.2, 0.36], footL: [0.02, -0.02, 0.24], footR: [-0.34, 0.14, 0.08], kneeR: [-0.5, 0.4, 0.8], head: { yaw: -25 * f, pitch: 12 } }],
  };
  const [p, up, front, o] = poses[kind];
  s.at({ pos: [dx * r, y, dz * r], ry: a, scale: k }, () => s.piece(() => {
    const j = pose(s, p, up, front, 1, { child: true, dress: 'nude', hair: 'short', girth: 1.15, headScale: 1.08, face: false, tone: m, ...o });
    const w = j.W;
    for (const x of [-1, 1]) plumes(s, [w(x * 0.04, 0.98, -0.1), w(x * 0.2, 1.12, -0.22), w(x * 0.34, 1.08, -0.3), w(x * 0.4, 0.9, -0.32)], norm(sub(w(-x * 0.05, 0, 0), w(0, 1, 0))), norm(sub(w(x * 0.35, 0, 0), w(0, 1, 0))), 0.24, { n: 5, m });
    // scrap of cloth fluttering off the hips
    drape(s, [[w(-0.14, 0.76, 0.08), w(0.02, 0.7, 0.15), w(0.16, 0.76, 0.06)], [w(-0.16, 0.62, 0.12), w(0.04, 0.56, 0.19), w(0.24, 0.66, 0.06)], [w(0.04, 0.5, 0.16), w(0.2, 0.52, 0.16), w(0.42, 0.62, 0.0)]], { m, folds: 4, amp: 0.03, thick: 0.04 });
  }, 0.027));
}

interface Seraph extends HumanOpt { bare?: boolean; seated?: boolean; flip?: number; spread?: number; props?: (j: ReturnType<typeof pose>) => void }
/** Great angel, 1.8 m at scale 1, standing or seated: long wings, robe girt at the hips and blown to the side `flip`. */
function seraph(s: Sculpt, a: number, r: number, y: number, yaw: number, k: number, m: string, { bare, seated, flip = 1, spread = 1, props, ...o }: Seraph) {
  const [dx, dz] = dir2(a);
  s.at({ pos: [dx * r, y, dz * r], ry: a + yaw, scale: k }, () => {
    s.piece(() => {
      const c = (rails: V3[][], q: Parameters<typeof drape>[2] = {}) => drape(s, rails, { m, thick: 0.038, amp: 0.045, top: 0.4, hem: 0.03, ...q });
      const j = pose(s, seated ? [0, 0.5, -0.05] : [0.02 * flip, 0.96, 0], [0.06 * flip, 1, seated ? 0.05 : 0.02], [0, 0, 1], 1, {
        dress: bare || seated ? 'nude' : 'robe', female: !bare, muscle: bare ? 0.9 : undefined, hair: 'curly', locks: { vol: 1.25 }, headScale: 1.05, tone: m, toes: 14,
        footL: seated ? [0.22, 0.02, 0.44] : [0.14, 0.09, 0.14], footR: seated ? [-0.16, -0.2, 0.42] : [-0.13, 0.09, -0.06], kneeL: seated ? [0.35, 0.6, 1] : [0.15, 0, 1], kneeR: seated ? [-0.3, 0.5, 1] : undefined, ...o,
      });
      const w = j.W;
      if (!bare && !seated) skirt(s, j, [[1.5, 0.13, 0.1], [1.38, 0.19, 0.15], [1.22, 0.18, 0.16], [1.08, 0.165, 0.14]], { m, folds: 11, amp: 0.022, thick: 0.034 });
      if (seated) {
        c([[w(-0.2, 1.16, -0.02), w(-0.1, 1.12, 0.16), w(0.08, 1.12, 0.16), w(0.2, 1.16, -0.02)], [[-0.28, 0.62, 0.36], [-0.12, 0.64, 0.56], [0.14, 0.64, 0.56], [0.36, 0.6, 0.36]], [[-0.36, 0.26, 0.32], [-0.14, 0.2, 0.56], [0.16, 0.28, 0.62], [0.42, 0.24, 0.34]], [[-0.4, -0.14, 0.24], [-0.14, -0.14, 0.52], [0.14, 0.02, 0.6], [0.5, 0.0, 0.28]]], { folds: 10, amp: 0.06 });
        c([[w(-0.17 * flip, 1.46, 0.0), w(-0.08 * flip, 1.43, 0.12), w(0.02 * flip, 1.36, 0.15)], [w(-0.2 * flip, 1.24, 0.06), w(-0.05 * flip, 1.2, 0.18), w(0.1 * flip, 1.2, 0.16)], [w(-0.22 * flip, 1.05, 0.04), w(0, 1.04, 0.2), w(0.2 * flip, 1.06, 0.1)]], { folds: 6, amp: 0.03 });
      } else {
        skirt(s, j, [[1.08, 0.16, 0.14], [0.9, 0.2, 0.18], [0.55, 0.235, 0.22, -0.04 * flip, 0.02], [bare ? 0.3 : 0.08, 0.3, 0.26, -0.1 * flip, -0.03]], { m, folds: 13, amp: 0.05, thick: 0.038, hem: 0.04 });
        // overfall gathered to one hip
        c([[w(-0.2 * flip, 1.16, 0.04), w(-0.04 * flip, 1.1, 0.18), w(0.13 * flip, 1.02, 0.19), w(0.24 * flip, 0.98, 0.02)], [w(-0.24 * flip, 0.92, 0.08), w(-0.05 * flip, 0.8, 0.26), w(0.15 * flip, 0.78, 0.26), w(0.32 * flip, 0.84, 0.02)], [w(-0.26 * flip, 0.8, 0.08), w(-0.08 * flip, 0.62, 0.28), w(0.14 * flip, 0.48, 0.28), w(0.4 * flip, 0.6, -0.02)]], { folds: 7, amp: 0.05 });
      }
      // mantle flying off the hip
      const h = seated ? -0.4 : 0;
      c([[[0.16 * flip, 1.12 + h, 0.1], [0.22 * flip, 1.14 + h, 0], [0.16 * flip, 1.16 + h, -0.12]], [[0.36 * flip, 0.92 + h, 0.12], [0.44 * flip, 0.98 + h, -0.02], [0.36 * flip, 1.02 + h, -0.16]], [[0.52 * flip, 0.62 + h, 0.06], [0.66 * flip, 0.74 + h, -0.06], [0.58 * flip, 0.84 + h, -0.22]]], { folds: 5, amp: 0.05 });
      s.detail(() => {
        for (const x of [-1, 1]) plumes(s, [w(x * 0.06, 1.4, -0.12), w(x * 0.28 * spread, 1.68, -0.26), w(x * 0.46 * spread, 1.76, -0.36), w(x * 0.64 * spread, 1.5, -0.42), w(x * 0.66 * spread, 1.02, -0.42)], [x * -0.15, -1, -0.05], [x * 0.05, -1, 0], 0.6, { n: 9, m });
      }, 0.03, 0.8);
      props?.(j);
    }, 0.034);
  });
}

export default works(
  {
    id: 'capistran',
    name: 'Capistran-Kanzel',
    place: 'Stephansdom, north choir wall',
    artist: 'François Roettiers, Johann Joseph Resler',
    year: '1737–1738',
    about: 'St John of Capistrano, who preached from this late-Gothic open-air pulpit in 1451 and later called for a crusade against the Ottomans, stands over a fallen Turk among captured banners and weapons, under a gilt sunburst.',
    x: 280.8,
    z: -255.2,
    facing: 55,
    photo: 'capistran',
    clear: 4,
    build: (s) => {
      const st = 'limestone';
      const fig = '#cbc5b8';
      const G = 'gold';
      s.tone = st;
      s.nearTris = 150000;
      s.farTris = 26000;
      s.headFocus = 2;
      const cloth = (rails: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, rails, { thick: 0.045, amp: 0.045, top: 0.4, hem: 0.03, ...o });
      // pier against the choir wall with framed panels
      s.stack([{ w: 2.36, d: 1.36, h: 0.34 }, { w: 2.3, d: 1.3, w2: 2.12, d2: 1.16, h: 0.1 }, { w: 2.05, d: 1.1, h: 2.45 }, { w: 2.1, d: 1.14, w2: 2.32, d2: 1.34, h: 0.14 }, { w: 2.36, d: 1.38, h: 0.09 }, { w: 2.2, d: 1.24, h: 0.08 }], 0, 0, -0.55);
      for (const x of [-0.68, 0.68]) {
        s.block([x, 1.68, 0.0], [0.56, 2.1, 0.05]);
        s.block([x, 1.68, 0.025], [0.44, 1.98, 0.02], 'sandstone');
      }
      // Gothic pulpit: moulded foot, ribbed stem flaring into the traceried basket
      const cz = 0.62;
      const hex = (r: number): Array<[number, number]> => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [Math.sin(a) * r, cz + Math.cos(a) * r]; });
      for (const [r0, r1, y0, y1] of [[0.4, 0.4, 0, 0.42], [0.4, 0.3, 0.42, 0.6], [0.3, 0.3, 0.6, 0.66], [0.26, 0.2, 0.66, 0.74], [0.19, 0.19, 0.74, 1.3], [0.19, 0.24, 1.3, 1.5], [0.24, 0.38, 1.5, 1.74], [0.38, 0.6, 1.74, 1.9], [0.66, 0.66, 1.9, 1.97], [0.58, 0.58, 1.97, 3.0], [0.62, 0.7, 2.98, 3.06], [0.72, 0.72, 3.06, 3.14]]) s.frustum(hex(r0), hex(r1), y0, y1, st);
      s.piece(() => {
        const at = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, cz + Math.cos(a) * r];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          s.tube([at(a, 0.27, 0.7), at(a, 0.21, 0.8), at(a, 0.21, 1.3), at(a, 0.27, 1.52), at(a, 0.42, 1.76), at(a, 0.63, 1.92)], 0.032, { k: 0.008 });
          s.limb(at(a, 0.62, 1.95), at(a, 0.62, 3.0), 0.032, 0.032, { k: 0.008 });
        }
      }, 0.02);
      for (let i = 0; i < 4; i++)
        s.at({ pos: [0, 0, cz], ry: -90 + i * 60 }, () => {
          for (const x of [-0.135, 0.135]) s.block([x, 2.4, 0.505], [0.2, 0.8, 0.02], '#a5977f');
          s.piece(() => {
            for (const x of [-0.137, 0.137]) light(s, x, 1.98, 0.24, 0.66, 0.53, 0.017);
            s.limb([0, 1.97, 0.53], [0, 2.98, 0.53], 0.018, 0.018, { k: 0.006 });
            // quatrefoil between the arches
            for (let q = 0; q < 4; q++) s.ring([Math.cos(q * 1.5708) * 0.032, 2.89 + Math.sin(q * 1.5708) * 0.032, 0.53], 0.03, 0.009, [0, 0, 1], { k: 0.004 });
            // stem: blind tracery
            light(s, 0, 0.78, 0.15, 0.34, 0.185, 0.012);
          }, 0.014);
        });
      // cartouche storey: waisted block under an arched cornice
      const yc = 3.2;
      const cap = (x: number) => 4.62 + 0.36 * Math.sqrt(Math.max(0, 1 - (x / 1.02) ** 2)) - (Math.abs(x) > 1.02 ? 0.04 * (Math.abs(x) - 1.02) * 5 : 0);
      const span = range(-1.02, 1.02, 18), wide = [-1.32, ...span, 1.32];
      strip(s, span, () => yc, (x) => cap(x) - 0.2, -1.0, 0.0);
      strip(s, wide, (x) => cap(x) - 0.21, (x) => cap(x) - 0.13, -1.03, 0.08);
      strip(s, wide, (x) => cap(x) - 0.13, (x) => cap(x) - 0.06, -1.05, 0.14);
      strip(s, wide, (x) => cap(x) - 0.06, (x) => cap(x), -1.07, 0.24);
      strip(s, wide, (x) => cap(x), (x) => cap(x) + 0.02, -1.07, 0.2);
      s.piece(() => {
        const c: V3 = [0, 3.98, 0.02];
        const oval = (rx: number, ry: number, z: number, a0 = 0, a1 = 360, n = 40): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, z]; });
        s.ell(c, [0.68, 0.6, 0.05], { m: '#c6bfb0', k: 0.004 });
        s.tube(oval(0.7, 0.62, 0.05), 0.045, { k: 0.01 });
        s.tube(oval(0.76, 0.68, 0.03), 0.025, { k: 0.01 });
        // garland of blossoms over the oval
        for (let i = 0; i < 26; i++) {
          const a = ((20 + (140 * i) / 25) * Math.PI) / 180;
          if (Math.abs(Math.cos(a)) < 0.2) continue;
          const p: V3 = [Math.cos(a) * 0.83, c[1] + Math.sin(a) * 0.75, 0.05];
          s.ball(p, 0.036 + 0.012 * (i % 2), { k: 0.01 });
          s.ell(add(p, [0.03, 0.035 * (i % 2 ? 1 : -1), 0.01]), [0.035, 0.016, 0.016], { rz: i * 50, k: 0.006 });
        }
        // shell breaking into the cornice
        for (let i = 0; i < 9; i++) {
          const a = ((i - 4) / 4) * 1.15, r = 0.36 - 0.02 * Math.abs(i - 4);
          s.tube([[0, 4.5, 0.1], [Math.sin(a) * r * 0.55, 4.5 + Math.cos(a) * r * 0.6, 0.2], [Math.sin(a) * r, 4.5 + Math.cos(a) * r * 1.05, 0.26]], [0.03, 0.045, 0.06], { k: 0.012 });
        }
        for (const f of [-1, 1]) {
          s.ring([f * 0.09, 4.47, 0.14], 0.05, 0.026, [0, 0, 1], { k: 0.01 });
          s.ring([f * 0.12, 3.36, 0.08], 0.055, 0.024, [0, 0, 1], { k: 0.01 });
          s.tube([[f * 0.12, 3.42, 0.08], [f * 0.3, 3.42, 0.06], [f * 0.42, 3.36, 0.05]], [0.03, 0.03, 0.012], { k: 0.01 });
          // side scrolls overlaid with acanthus
          const v = spline([[f * 1.0, 4.42, 0.0], [f * 1.14, 4.42, 0.0], [f * 1.18, 4.24, 0.0], [f * 1.06, 4.08, 0.0], [f * 1.0, 3.86, 0.0], [f * 1.0, 3.6, 0.0], [f * 1.1, 3.4, 0.0]], 4);
          s.tube(v, 0.06, { k: 0.02, squash: [[0, 0, 1], 2.4] });
          s.ring([f * 1.1, 4.34, 0.06], 0.075, 0.034, [0, 0, 1], { k: 0.012 });
          for (let i = 0; i < 7; i++) {
            const p = v[Math.min(v.length - 1, 5 + i * 3)];
            for (const g of [-1, 1]) s.tube([add(p, [0, 0.05, 0.13]), add(p, [g * 0.075, -0.02, 0.18]), add(p, [g * 0.11, -0.11, 0.14])], [0.03, 0.036, 0.012], { k: 0.01 });
          }
        }
      }, 0.024);
      ['S. JOANNI DE CAPISTRANO', 'ORD. MIN. S. FRANCISCI REG. OBSERV', 'PRODIGIOSO E CAPIDEO SUGGESTU A. 1451 ECCLESIASTI', 'ORTHODOXAE FIDEI LUMINI HAERETICORUM VINDICI', 'IN VIRTUTE SS. NOMINIS IHS TURCARUM FULMINI', 'PROVINCIAE FRANCISCANO AUSTRIACAE SUOQUE FUNDATORI', 'IN HONORIS TESSERAM', 'VETUS HOC MONUMENTUM QUASI COLLAPSUM', 'CONVENTUS FF. MINORUM AD. S. HIERONYMUM', 'BENEFICORUM ADJUTUS SUBSIDIIS', 'MAIORUM TEMPLI ET URBIS PERMISSU', 'RESTITVIT INOVAVIT', 'ET APPOSITA NOVA TANTI CONTRA OTTOMANOS', 'HEROIS STATUA DECORAVIT'].forEach((l, i) => letter(s, l, [0, 4.36 - i * 0.056, 0.058 + 0.012 * Math.sqrt(Math.max(0, 1 - ((i - 6.5) / 9) ** 2))], 0.036, -1.0, '#9a9180', { fat: 0.02 }));

      s.tone = fig;
      s.piece(() => {
        // mound of earth and arms behind the fallen Turk, carrying the saint
        s.ell([0, 4.95, -0.2], [0.95, 0.42, 0.42], { k: 0.1 });
        s.ell([0.05, 5.22, -0.12], [0.5, 0.26, 0.32], { k: 0.1 });
        s.drum([0.02, 4.92, 0.3], [0.02, 5.0, 0.86], 0.1, { k: 0.01 });
        s.ring([0.02, 5.0, 0.84], 0.1, 0.025, [0, 0.14, 1], { k: 0.008 });
        s.drum([0.02, 4.98, 0.7], [0.02, 5.02, 0.95], 0.055, { cut: true, k: 0.004 });
        s.tube([[-0.75, 4.75, 0.5], [-0.62, 5.1, 0.38], [-0.4, 5.4, 0.2]], [0.12, 0.12, 0.1], { k: 0.01 });

        const T = pose(s, [0.42, 5.18, 0.36], [-1, 0.05, 0.12], [0.02, 0.84, 0.54], 1.36, {
          dress: 'nude', muscle: 1.35, girth: 1.02, hair: 'bald', beard: 'drooping', shout: true, age: 0.4, traits: { hook: 0.7, frown: 0.8, nose: 1.15 },
          lean: -10, head: { pitch: -42, yaw: -30, tilt: -10 },
          handR: [-1.32, 4.86, 0.62], elbowR: [0.2, -0.6, 1], palmR: { palm: [0.1, 0.7, 0.7], dir: [-1, -0.05, 0.1], curl: 0.5, spread: 0.6 },
          handL: [-0.94, 5.06, 0.32], elbowL: [-0.5, 1, 0], palmL: { palm: [0.6, 0, 0.5], dir: [0.15, -1, 0.2], curl: 0.6, spread: 0.3 },
          footL: [1.02, 4.9, 0.1], kneeL: [0.6, 1, 0], footR: [1.22, 4.36, 0.5], kneeR: [0.9, 0.8, 0.5], toes: 4,
        });
        // scalp lock
        s.detail(() => strands(s, T.W(0, 1.8, -0.02), add(T.W(0, 1.84, -0.08), [-0.02, -0.4, 0.05]), 0.05, 9, 0.018, fig, 0.6), 0.018, 0.7);
        // cloth over his loins, hanging far down in front of the cornice
        cloth([
          [T.W(0.12, 1.12, 0.1), T.W(-0.02, 1.06, 0.16), T.W(-0.16, 1.04, 0.08), T.W(-0.22, 1.0, -0.02)],
          [T.W(0.18, 0.94, 0.12), T.W(0.0, 0.88, 0.22), T.W(-0.18, 0.86, 0.14), T.W(-0.28, 0.86, 0.0)],
          [[0.86, 5.4, 0.3], [0.74, 5.2, 0.66], [0.66, 4.98, 0.78], [0.5, 4.85, 0.74]],
          [[1.0, 5.2, 0.42], [0.86, 4.92, 0.68], [0.7, 4.68, 0.76], [0.54, 4.56, 0.7]],
        ], { folds: 6, amp: 0.06, hem: 0.08 });
      }, 0.034);

      // captured standards with crescents, the cloth furled round the staves
      s.piece(() => {
        for (const [f, x, h] of [[-1, -0.66, 7.12], [1, 0.82, 7.2]] as const) {
          s.limb([x * 0.92, 4.9, -0.3], [x, h, -0.38], 0.03, 0.026);
          s.ball([x, h + 0.05, -0.38], 0.055, { k: 0.01 });
          s.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = Math.PI + (i / 8) * Math.PI; return [x + Math.cos(a) * 0.12, h + 0.2 + Math.sin(a) * 0.1, -0.38]; }), [0.008, 0.018, 0.026, 0.032, 0.034, 0.032, 0.026, 0.018, 0.008], { k: 0.006 });
          cloth([
            [[x - 0.06, h - 0.02, -0.36], [x, h - 0.02, -0.3], [x + 0.06, h - 0.02, -0.38]],
            [[x - 0.2 - 0.06 * (1 - f), h - 0.7, -0.32], [x, h - 0.7, -0.14], [x + 0.2 + 0.06 * f, h - 0.7, -0.36]],
            [[x - 0.34 - 0.12 * (1 - f), h - 1.5, -0.24], [x, h - 1.5, 0.02], [x + 0.34 + 0.08 * f, h - 1.5, -0.3]],
            [[x - 0.42 - 0.12 * (1 - f), h - 2.15, -0.16], [x, h - 2.2, 0.08], [x + 0.36 + 0.08 * f, h - 2.1, -0.24]],
          ], { folds: 6, amp: 0.07, top: 0.25, seed: 3 + f, clear: false });
        }
        // horse-tail standards leaning out to both sides
        for (const [a, b] of [[[-1.4, 6.2, 0.3], [-0.35, 5.3, 0.2]], [[1.5, 6.25, 0.25], [0.7, 5.15, 0.2]]] as V3[][]) {
          s.limb(a, b, 0.036, 0.036);
          s.ball(add(a, mul(norm(sub(a, b)), 0.06)), 0.085, { k: 0.01 });
          s.ring(lerp(a, b, 0.08), 0.05, 0.022, sub(b, a), { k: 0.008 });
          s.ring(lerp(a, b, 0.2), 0.05, 0.022, sub(b, a), { k: 0.008 });
        }
        s.detail(() => {
          strands(s, [-1.3, 6.1, 0.34], [-1.18, 4.82, 0.42], 0.15, 20, 0.04, fig, 0.5);
          strands(s, [1.42, 6.12, 0.3], [1.42, 4.95, 0.34], 0.13, 18, 0.038, fig, -0.6);
          for (const [x, y] of [[-1.24, 6.06], [1.34, 6.02]]) for (let i = 0; i < 7; i++) s.ball([x + 0.03 * Math.sin(i * 2), y - i * 0.07, 0.48], 0.034, { k: 0.01 });
        }, 0.026, 0.8);
        // turban, quiver and tasselled spear at the right, bow and quiver at the left
        for (let i = 0; i < 7; i++) {
          const v = i / 6, r = 0.17 + 0.07 * Math.sin(v * 3) - 0.05 * v, tl = 0.32 * Math.sin(i * 2.4), c: V3 = [0.98 + v * 0.1, 5.6 + v * 0.27, 0.22];
          s.tube(range(0, 360, 14).map((g): V3 => { const q = (g * Math.PI) / 180; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q + i) * r * tl, c[2] + Math.sin(q) * r]; }), 0.042, { k: 0.004 });
        }
        s.ell([1.03, 5.72, 0.22], [0.15, 0.16, 0.15], { k: 0.01 });
        s.tube([[1.12, 5.7, 0.4], [1.2, 5.5, 0.42], [1.16, 5.3, 0.4]], [0.03, 0.05, 0.03], { k: 0.01 });
        s.limb([0.9, 5.0, 0.18], [1.16, 6.5, 0.05], 0.022, 0.02);
        s.limb([1.16, 6.5, 0.05], [1.2, 6.74, 0.03], 0.045, 0.008, { squash: [[0, 0, 1], 0.4], k: 0.006 });
        strands(s, [1.13, 6.34, 0.08], [1.16, 6.05, 0.12], 0.05, 7, 0.022, fig, 0.3);
        s.tube([[0.78, 5.62, 0.24], [0.95, 5.35, 0.3], [1.15, 5.05, 0.25]], [0.09, 0.1, 0.06], { k: 0.01 });
        s.tube(spline([[-1.18, 6.72, 0.0], [-1.0, 6.42, 0.05], [-0.78, 6.25, 0.08], [-0.62, 6.22, 0.05]], 4), [0.01, 0.02, 0.035, 0.05, 0.06, 0.065, 0.07, 0.07, 0.065, 0.06, 0.055, 0.045, 0.03], { squash: [[0, 0, 1], 0.35] });
        s.tube([[-0.95, 5.0, 0.2], [-0.88, 5.35, 0.12]], 0.13, { k: 0.01 });
      }, 0.034);

      s.piece(() => {
        // St John of Capistrano looking up, banner staff in his right hand, the left held out
        const C = pose(s, [0.03, 6.68, 0.02], [-0.02, 1, 0.02], [0.05, 0, 1], 1.3, {
          dress: 'robe', hair: 'tonsure', headScale: 1.05, age: 0.25, traits: { long: 0.4, hollow: 0.5, smile: 0.2 }, side: -4, twist: -4, head: { pitch: -24, yaw: 12, tilt: 14 },
          footL: [0.2, 5.55, 0.06], footR: [-0.14, 5.6, 0.2], kneeR: [-0.2, 0, 1], level: 0.6,
          handR: [-0.62, 7.22, 0.38], elbowR: [-0.6, -1, -0.1], holdR: [-0.32, 1, -0.02],
          handL: [0.78, 6.78, 0.46], elbowL: [0.5, -1, -0.2], palmL: { palm: [0.1, 0.8, 0.6], dir: [0.75, -0.35, 0.5], curl: 0.35, spread: 0.6 },
        });
        const w = C.W;
        const ring = (y: number, rx: number, rz: number, dz = 0) => hoop([0, 0, 0], rx, rz).map((q) => w(q[0], y, q[2] + dz));
        // hood lying round the neck, short cape over it
        cloth([ring(1.56, 0.085, 0.08, -0.01), ring(1.5, 0.17, 0.13), ring(1.36, 0.25, 0.19, 0.0), ring(1.22, 0.27, 0.22, 0.01)], { closed: true, folds: 10, amp: 0.028, hem: 0.03, top: 0.2 });
        s.tube([w(-0.06, 1.5, 0.14), w(-0.105, 1.56, 0.03), w(-0.07, 1.6, -0.08), w(0.07, 1.6, -0.08), w(0.105, 1.56, 0.03), w(0.06, 1.5, 0.14), w(0, 1.46, 0.17), w(-0.06, 1.5, 0.14)], 0.042, { k: 0.015 });
        s.ell(w(0, 1.5, -0.14), [0.17, 0.16, 0.1], { k: 0.03 });
        const f = (x: number, y: number, up: number) => onto(s, w(x, y, 0.12), sub(w(0, 1, 1), w(0, 1, 0)), up);
        s.tube([f(0, 1.42, 0.012), f(0, 1.34, 0.012), f(0, 1.24, 0.012)], 0.022, { k: 0.002 });
        s.tube([f(-0.05, 1.36, 0.012), f(0, 1.36, 0.014), f(0.05, 1.36, 0.012)], 0.02, { k: 0.002 });
        // rope girdle with its knotted end, rosary
        s.tube(range(0, 360, 20).map((g) => { const q = (g * Math.PI) / 180, d = sub(w(Math.sin(q), 1, Math.cos(q)), w(0, 1, 0)); return onto(s, w(0, 1.07, 0), d, 0.012); }), 0.024, { k: 0.004 });
        s.tube([1.07, 0.95, 0.8, 0.65, 0.5, 0.38].map((y) => f(0.09, y, 0.016)), 0.02, { k: 0.003 });
        for (const y of [0.8, 0.62, 0.4]) s.ball(f(0.09, y, 0.01), 0.034, { k: 0.003 });
        for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; s.ball(f(-0.09 - Math.cos(a) * 0.045, 1.04 - Math.sin(a) * 0.3, 0.01), 0.019, { k: 0.002 }); }
        // deep folds of the habit
        for (const [x0, x1, y0, y1] of [[-0.12, -0.2, 0.98, 0.1], [-0.04, -0.1, 0.95, 0.08], [0.02, 0.02, 0.9, 0.12], [0.13, 0.12, 0.98, 0.1], [0.17, 0.2, 0.9, 0.2]]) s.tube([0, 0.25, 0.5, 0.75, 1].map((q) => f(x0 + (x1 - x0) * q + 0.015 * Math.sin(q * 6), y0 + (y1 - y0) * q, 0.004)), [0.012, 0.03, 0.038, 0.042, 0.03], { k: 0.03 });
        // wide cloak falling behind and blown out in a hollow roll at his left
        cloth([
          [w(-0.2, 1.42, -0.02), w(-0.16, 1.48, -0.12), w(0.0, 1.5, -0.16), w(0.16, 1.48, -0.12), w(0.2, 1.42, -0.02)],
          [w(-0.42, 1.22, 0.06), w(-0.32, 1.12, -0.16), w(0.0, 1.1, -0.24), w(0.32, 1.12, -0.18), w(0.46, 1.16, 0.04)],
          [w(-0.38, 0.78, 0.04), w(-0.32, 0.72, -0.18), w(0.0, 0.7, -0.26), w(0.34, 0.76, -0.22), w(0.56, 0.86, 0.02)],
          [w(-0.28, 0.12, 0.04), w(-0.26, 0.08, -0.16), w(0.0, 0.1, -0.24), w(0.3, 0.36, -0.2), w(0.5, 0.62, 0.0)],
        ], { folds: 9, amp: 0.05 });
        cloth([
          [w(0.3, 1.26, 0.08), w(0.42, 1.2, 0.12), w(0.46, 1.14, 0.0)],
          [w(0.24, 0.96, 0.1), w(0.46, 0.9, 0.2), w(0.56, 0.92, 0.04)],
          [w(0.2, 0.74, 0.1), w(0.46, 0.68, 0.26), w(0.66, 0.78, 0.1)],
          [w(0.22, 0.58, 0.06), w(0.46, 0.56, 0.24), w(0.68, 0.68, 0.12)],
        ], { folds: 4, amp: 0.05, top: 0.7 });
        s.tube(spline([w(0.2, 0.6, 0.08), w(0.42, 0.56, 0.27), w(0.62, 0.64, 0.24), w(0.68, 0.72, 0.08), w(0.52, 0.64, -0.06), w(0.3, 0.56, -0.08)], 4), 0.042, { k: 0.02 });
      }, 0.031);
      // halo and a small glory behind the head
      s.piece(() => {
        const c: V3 = [0.02, 7.7, -0.1];
        s.ring(c, 0.27, 0.022, [0, 0, 1], { m: G, k: 0.004 });
        s.ring(c, 0.235, 0.018, [0, 0, 1], { m: G, k: 0.004 });
        for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832; s.limb(add(c, [Math.cos(a) * 0.25, Math.sin(a) * 0.25, -0.1]), add(c, [Math.cos(a) * (i % 3 ? 0.5 : 0.62), Math.sin(a) * (i % 3 ? 0.5 : 0.62), -0.14]), 0.02, 0.02, { m: G, k: 0.003 }); }
      }, 0.016);
      // banner of the cross
      const p0: V3 = [-0.22, 5.52, 0.38], p1: V3 = [-1.08, 8.12, 0.36];
      s.piece(() => {
        s.limb(p0, p1, 0.026, 0.024, { m: '#8a6b4d' });
        s.limb(p1, add(p1, [-0.05, 0.16, 0]), 0.045, 0.006, { m: G, k: 0.004 });
        const d = norm(sub(p1, p0));
        const F = (u: number, v: number): V3 => add(add(p1, mul(d, -0.06 - v * 1.12)), [-u * 0.74 + 0.16 * u * v, -u * 0.34 - v * u * 0.24 - 0.1 * Math.sin(u * 3) * v, 0.13 * Math.sin(u * 5 + v * 1.2) * (0.3 + u) + 0.05 * u]);
        const N = 9;
        s.sheet(Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => F(j / (N - 1), i / (N - 1)))), 0.03, { m: '#f1eee4' });
        const red = (u0: number, u1: number, v0: number, v1: number) => s.sheet([0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => add(F(u0 + ((u1 - u0) * j) / 4, v0 + ((v1 - v0) * i) / 4), [0, 0, 0.0]))), 0.054, { m: '#a8322a', k: 0.001 });
        red(0.42, 0.58, 0.1, 0.7);
        red(0.18, 0.84, 0.32, 0.46);
        // lower edge turned up in a roll that shows the back of the cloth
        s.sheet([0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2, 3, 4, 5, 6].map((j): V3 => { const e = F(0.12 + j * 0.147, 1), a = i * 0.62, r = 0.05 + j * 0.02; return add(e, [-0.05 * (1 - Math.cos(a)) , -Math.sin(a) * r * 1.6, -r * (1 - Math.cos(a))]); })), 0.03, { m: '#d5cfc0' });
      }, 0.022);
      // clouds with winged cherub heads, the putto on them holding up the sun
      s.piece(() => {
        clouds(s, [-0.42, 8.38, -0.24], [0.3, 0.24, 0.2], 11, 0.17, 1);
        clouds(s, [0.42, 8.22, -0.2], [0.42, 0.2, 0.2], 13, 0.16, 5);
        clouds(s, [0.05, 8.5, -0.3], [0.4, 0.2, 0.16], 9, 0.17, 3);
        s.limb([0, 7.2, -0.5], [0, 9.3, -0.52], 0.09, 0.09, { k: 0.05 });
        cherubHead(s, [-0.42, 8.32, 0.08], [0.55, 0.05, 0.8], 0.31, fig, 1.15);
        cherubHead(s, [0.5, 8.42, 0.08], [-0.45, -0.05, 0.85], 0.31, fig, 1.15);
        const P = pose(s, [0.06, 8.78, 0.04], [0.1, 1, 0], [-0.1, 0, 1], 0.98, {
          child: true, dress: 'nude', hair: 'curly', side: 6, head: { pitch: -18, yaw: -12 },
          handR: [-0.17, 9.52, 0.02], elbowR: [-1, 0, 0.3], handL: [0.27, 9.5, 0.02], elbowL: [1, 0, 0.3],
          footL: [0.16, 8.2, 0.16], kneeL: [0.4, 0, 1], footR: [-0.12, 8.42, 0.3], kneeR: [-0.6, 0, 1],
        });
        cloth([
          [P.W(-0.18, 0.74, 0.08), P.W(-0.04, 0.72, 0.16), P.W(0.14, 0.8, 0.12), P.W(0.2, 0.84, -0.04)],
          [P.W(-0.28, 0.58, 0.1), P.W(-0.08, 0.5, 0.2), P.W(0.12, 0.66, 0.18), P.W(0.24, 0.74, -0.02)],
          [[-0.42, 8.7, 0.02], [-0.26, 8.52, 0.2], [-0.06, 8.58, 0.2], [0.1, 8.66, 0.1]],
        ], { folds: 5, amp: 0.04 });
      }, 0.029);
      // gilt sunburst with the monogram of Christ
      s.piece(() => {
        const c: V3 = [0.04, 9.6, -0.45];
        s.drum([c[0], c[1], c[2] - 0.04], [c[0], c[1], c[2] + 0.05], 0.32, { m: G, k: 0.01 });
        s.ring(add(c, [0, 0, 0.05]), 0.31, 0.03, [0, 0, 1], { m: G, k: 0.01 });
        s.ring(add(c, [0, 0, 0.05]), 0.23, 0.014, [0, 0, 1], { m: G, k: 0.005 });
        for (let i = 0; i < 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const L = [1.24, 0.98, 1.12, 0.86, 1.18, 0.94][i % 6] + 0.04 * Math.sin(i * 1.7);
          s.limb(add(c, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0]), add(c, [Math.cos(a) * L, Math.sin(a) * L, i % 2 ? -0.05 : 0.03]), 0.017, 0.019, { m: G, k: 0.003 });
        }
      }, 0.019);
      letter(s, 'IHS', [0.04, 9.58, -0.4], 0.2, undefined, '#b98a22', { depth: 0.04, fat: 0.02 });
      s.block([0.04, 9.74, -0.38], [0.02, 0.14, 0.04], '#b98a22');
      s.block([0.04, 9.75, -0.38], [0.09, 0.02, 0.04], '#b98a22');
    },
  },
  {
    id: 'ernst-epitaph',
    name: 'Leopold-Ernst-Epitaph',
    place: 'Stephansdom, west side of the south tower',
    artist: 'Carl Kundmann',
    year: '1894',
    about: 'Neo-Gothic memorial to cathedral architect Leopold Ernst (master builder of St Stephen’s 1852–1862), with his relief portrait and compass and square, set up by the Wiener Dombauverein.',
    x: 213.75,
    z: -236.89,
    facing: 305,
    photo: 'ernst-epitaph',
    clear: 1.5,
    build: (s) => {
      const st = 'sandstone';
      const grime = '#5b5348';
      const lit = '#d3bf9b';
      s.tone = st;
      s.nearTris = 90000;
      s.farTris = 14000;
      s.headFocus = 3;
      s.at({ pos: [0, 1.6, -0.25] }, () => {
        const box = (x: number, y0: number, y1: number, w: number, z0: number, z1: number, m = st) => s.block([x, (y0 + y1) / 2, (z0 + z1) / 2], [w, y1 - y0, z1 - z0], m);
        const slope = (y0: number, y1: number, w0: number, w1: number, d0: number, d1: number, m = st) => s.frustum([[-w0 / 2, -0.1], [w0 / 2, -0.1], [w0 / 2, d0], [-w0 / 2, d0]], [[-w1 / 2, -0.1], [w1 / 2, -0.1], [w1 / 2, d1], [-w1 / 2, d1]], y0, y1, m);
        // console: foot, hollow with oak leaves, mouldings
        slope(0.03, 0.12, 1.0, 1.08, 0.12, 0.16);
        slope(0.12, 0.28, 1.08, 1.3, 0.1, 0.18, grime);
        slope(0.28, 0.31, 1.38, 1.4, 0.27, 0.28);
        slope(0.31, 0.36, 1.34, 1.34, 0.25, 0.25);
        slope(0.36, 0.39, 1.36, 1.46, 0.26, 0.31);
        slope(0.39, 0.425, 1.46, 1.46, 0.31, 0.31);
        slope(0.425, 0.6, 1.42, 1.34, 0.29, 0.22);
        s.at({ pos: [0, 0.51, 0.257], rx: -21.8 }, () => letter(s, 'anno · domini · 1894', [0, 0, 0.002], 0.07, -1.0, '#ab9772', { face: 'textura' }));
        s.piece(() => {
          for (const f of [-1, 1]) for (const [x, y, L, d] of [[0.2, 0.17, 0.13, 70], [0.3, 0.24, 0.14, 130], [0.4, 0.15, 0.13, 50], [0.47, 0.25, 0.15, 115], [0.56, 0.16, 0.12, 60], [0.6, 0.25, 0.12, 125]]) lobedLeaf(s, [f * x, y, 0.19], L, f * d, lit, 0.5);
          // shield of the masons with three small shields
          const sh = (x: number, y: number, w: number, h: number, z: number, m: string) => {
            s.slab([x, y + h * 0.2, z], [w, h * 0.6, 0.05], 0.008, { m, k: 0.002 });
            s.drum([x, y - h * 0.1, z - 0.025], [x, y - h * 0.1, z + 0.025], w / 2, { m, k: 0.002 });
          };
          sh(0, 0.17, 0.3, 0.3, 0.27, st);
          for (const [x, y] of [[-0.065, 0.235], [0.065, 0.235], [0, 0.1]]) sh(x, y, 0.095, 0.11, 0.295, lit);
        }, 0.014);
        // body in the pier; frame standing out round the sunk field
        box(0, 0.6, 2.6, 1.3, -0.4, 0.06);
        box(0, 0.6, 2.26, 1.12, 0.04, 0.1, grime);
        for (const f of [-1, 1]) {
          strip(s, [f * 0.59, f * 0.69], () => 0.58, (x) => (Math.abs(x) > 0.6 ? 2.26 : 2.26), 0, 0.2);
          box(f * 0.595, 0.6, 2.24, 0.03, 0.1, 0.225, lit);
          box(f * 0.475, 0.6, 2.2, 0.03, 0.08, 0.17, lit);
        }
        box(0, 2.24, 2.27, 1.2, 0.08, 0.21, lit);
        // field: round-arched panel with its archivolt, spandrels above
        const R = 0.455, cy = 1.62;
        const arch = (r: number) => (x: number) => cy + Math.sqrt(Math.max(0, r * r - x * x));
        const ring = (r: number, from = 0, to = 180): Array<[number, number]> => range(from, to, 30).map((d) => [Math.cos((d * Math.PI) / 180) * r, cy + Math.sin((d * Math.PI) / 180) * r]);
        box(0, 0.62, 1.22, 0.92, 0.06, 0.13);
        box(0, 1.2, 1.75, 0.92, 0.0, 0.074, '#85775f');
        strip(s, range(-R, R, 24), () => cy - 0.001, arch(R), 0.0, 0.07, grime);
        bars(s, ring(R + 0.012), 0.036, 0.06, 0.18, lit);
        bars(s, ring(R - 0.024), 0.024, 0.06, 0.16);
        for (const f of [-1, 1]) box(f * (R + 0.002), 0.62, cy, 0.03, 0.06, 0.16, lit);
        // rose and leaf trail up both sides and across the top
        s.piece(() => {
          const leafy = (x: number, y: number, d: number) => { for (const [g, l] of [[-34, 0.085], [30, 0.085], [0, 0.075]]) lobedLeaf(s, [x - Math.sin((d * Math.PI) / 180) * 0.036, y - Math.cos((d * Math.PI) / 180) * 0.036, 0.125], l, d + g, lit, 0.28); };
          for (const f of [-1, 1]) {
            for (let i = 0; i < 9; i++) { rosette(s, [f * 0.535, 0.7 + i * 0.184, 0.13], 0.042, '#8d7b5f', grime); if (i < 8) leafy(f * 0.535, 0.792 + i * 0.184, f * 8); }
            rosette(s, [f * 0.4, 2.05, 0.14], 0.075, '#8d7b5f', grime);
            for (let i = 0; i < 5; i++) lobedLeaf(s, [f * 0.4, 2.05, 0.12], 0.1, 36 + i * 72, st, 0.12);
            // acanthus sprigs under the medallion
            for (const [d, L] of [[-8, 0.17], [16, 0.2], [40, 0.2], [64, 0.17], [88, 0.12]]) lobedLeaf(s, [f * 0.21, 1.215, 0.135], L, f * d, st, 0.1);
          }
          for (let i = 0; i < 5; i++) rosette(s, [-0.357 + i * 0.1785, 2.185, 0.13], 0.04, '#8d7b5f', grime);
          for (let i = 0; i < 6; i++) leafy(-0.446 + i * 0.1785, 2.185, 90);
        }, 0.0095);
        // medallion of four lobes, sunk deep
        s.piece(() => {
          s.slab([0, 1.41, 0.105], [0.89, 0.44, 0.08], 0.003, { m: st, k: 0.002 });
          s.drum([0, cy, 0.065], [0, cy, 0.145], R - 0.012, { m: st, k: 0.002 });
          for (const [x, y, r] of [[0, 1.83, 0.2], [-0.195, 1.65, 0.205], [0.195, 1.65, 0.205], [0, 1.5, 0.255]]) s.drum([x, y, 0.0], [x, y, 0.2], r, { cut: true, k: 0.002 });
          s.slab([0, 0.94, 0.1], [1.2, 0.5, 0.3], 0.003, { cut: true, k: 0.002 });
        }, 0.014);
        // Leopold Ernst: high forehead, hair brushed over the ears, full moustache, coat with a broad turned collar
        s.tone = '#a89a7e';
        s.at({ pos: [0, -0.2, 0.08], scale: 1.2 }, () =>
          s.piece(() => {
            human(s, {
              dress: 'coat', hair: 'long', beard: 'moustache', age: 0.7, girth: 1.02, head: { yaw: 14, pitch: 2 }, headScale: 1.02,
              locks: { recede: 1, part: -0.6, ends: -0.075, flip: 0.012, wave: 0.02, droop: 0.3, span: 0.9 }, traits: { brow: 1.1, frown: 0.5, jaw: 1.1, nose: 1.1, hollow: 0.1 },
              handL: [0.32, 0.8, 0.02], handR: [-0.32, 0.8, 0.02],
            });
            const T = (x: number, y: number, z: number): V3 => [x, y, z];
            // collar falling in one broad roll from the nape to the breast, crossing left over right
            for (const f of [-1, 1]) drape(s, [
              [T(f * 0.055, 1.6, -0.03), T(f * 0.1, 1.55, 0.04), T(f * 0.075, 1.46, 0.13), T(-f * 0.01, 1.34, 0.165)],
              [T(f * 0.1, 1.59, -0.05), T(f * 0.155, 1.53, 0.05), T(f * 0.13, 1.42, 0.16), T(-f * 0.0, 1.28, 0.19)],
              [T(f * 0.12, 1.54, -0.06), T(f * 0.2, 1.47, 0.06), T(f * 0.17, 1.36, 0.155), T(f * 0.03, 1.22, 0.175)],
            ], { folds: 3, amp: 0.02, thick: 0.03, top: 0.8, seed: 2 + f });
            // shirt collar, neckcloth and waistcoat buttons
            for (const f of [-1, 1]) s.tube([T(f * 0.06, 1.55, 0.03), T(f * 0.045, 1.525, 0.085), T(f * 0.012, 1.49, 0.115)], [0.02, 0.022, 0.012], { k: 0.004 });
            s.ell([0, 1.485, 0.12], [0.03, 0.022, 0.02], { k: 0.004 });
            for (const y of [1.43, 1.38]) s.ball(T(0.0, y, 0.148), 0.0095, { k: 0.002 });
            s.slab([0, -0.13, 0], [3, 2.4, 3], 0.01, { cut: true, k: 0.01 });
            // cut to a point below, rounded at the shoulders
            for (const f of [-1, 1]) { s.slab([f * 0.47, 0.875, 0], [1.4, 1, 3], 0.02, { cut: true, k: 0.02, rz: f * 38 }); s.slab([f * 1.245, 1.2, 0], [2, 3, 3], 0.01, { cut: true, k: 0.05 }); }
          }, 0.02)
        );
        s.tone = st;
        // four lines of raised letters on dark bands
        ['Leop. Ernst Dombaumeister', 'zu St. Stephan 1852-1862', 'seinem Andenken gewidmet', 'vom Wiener Dombauverein'].forEach((l, i) => {
          const y = 1.13 - i * 0.119;
          box(0, y - 0.045, y + 0.045, 0.84, 0.12, 0.134, grime);
          letter(s, l, [0, y + 0.004, 0.134], 0.056, -0.8, lit, { face: 'textura', depth: 0.012 });
          box(0, y - 0.058, y - 0.05, 0.84, 0.12, 0.142, lit);
        });
        // crown: three lights with roses between, dividers and square in the middle, scrolls at the sides
        box(0, 2.26, 2.56, 1.24, -0.3, 0.06, grime);
        for (const x of [-0.39, 0, 0.39]) {
          const o = (w: number, y: number): Array<[number, number]> => ogive(w, 0.02, 9).map(([a, b]) => [x + a, y + b]);
          bars(s, o(0.352, 2.265), 0.034, 0.05, 0.16, lit);
          bars(s, o(0.3, 2.265), 0.02, 0.05, 0.135);
          bars(s, o(0.268, 2.265), 0.014, 0.05, 0.11, lit);
        }
        for (const x of [-0.6, 0.6]) box(x, 2.26, 2.575, 0.04, 0.05, 0.16);
        box(0, 2.545, 2.575, 1.24, 0.05, 0.17);
        for (const [y0, y1, z] of [[2.262, 2.28, 0.15]]) box(0, y0, y1, 1.2, 0.05, z);
        // square and dividers
        const ink = '#45403a';
        bars(s, [[-0.15, 2.415], [0.15, 2.415]], 0.03, 0.05, 0.13, lit);
        for (const f of [-1, 1]) bars(s, [[f * 0.15, 2.415], [0, 2.285]], 0.036, 0.05, 0.13, lit);
        bars(s, [[0, 2.5], [-0.05, 2.42], [-0.135, 2.28]], 0.026, 0.05, 0.145, ink);
        bars(s, [[0, 2.5], [0.055, 2.42], [0.14, 2.28]], 0.034, 0.05, 0.16, ink);
        s.at({ pos: [0, 2.5, 0], rx: 90 }, () => s.lathe([[0.034, 0.05], [0.034, 0.17], [0.018, 0.175], [0, 0.175]], ink, 14));
        s.piece(() => {
          for (const x of [-0.565, -0.195, 0.195, 0.565]) { const r = Math.abs(x) > 0.5 ? 0.036 : 0.05; rosette(s, [x, 2.488, 0.14], r, '#8d7b5f', grime); for (const d of [-60, 60, 180]) lobedLeaf(s, [x, 2.488, 0.125], r * 1.35, d, lit, 0.1); }
          // scrolls with rolled ends
          for (const f of [-1, 1]) {
            const x = f * 0.39;
            const row = (y: number): V3[] => [[-0.13, 0.03, 0.09], [-0.07, 0.012, 0.13], [0, 0, 0.14], [0.07, -0.006, 0.13], [0.13, -0.012, 0.1]].map(([u, v, z]) => [x + f * u, y + v, z]);
            s.sheet([row(2.405), row(2.335)], 0.014, { m: ink, k: 0.002 });
            s.limb([x + f * 0.135, 2.32, 0.115], [x + f * 0.135, 2.4, 0.115], 0.018, 0.018, { m: lit, k: 0.002 });
            s.sheet([[[x - 0.09, 2.45, 0.075], [x, 2.425, 0.09], [x + 0.07, 2.44, 0.075]], [[x - 0.08, 2.41, 0.075], [x, 2.4, 0.09], [x + 0.09, 2.42, 0.075]]], 0.012, { m: st, k: 0.002 });
            s.tube([[x - 0.1, 2.3, 0.09], [x - 0.03, 2.315, 0.12], [x + 0.03, 2.295, 0.12], [x + 0.09, 2.305, 0.09]], [0.012, 0.018, 0.018, 0.01], { m: st, k: 0.004 });
          }
        }, 0.0095);
        slope(2.575, 2.6, 1.24, 1.3, 0.16, 0.2);
        slope(2.6, 2.635, 1.32, 1.32, 0.21, 0.21);
        slope(2.635, 2.665, 1.34, 1.4, 0.22, 0.26);
        slope(2.665, 2.69, 1.4, 1.4, 0.26, 0.26);
        slope(2.69, 2.82, 1.4, 1.16, 0.26, 0.02, '#b8a27c');
      });
    },
  },
  {
    id: 'stock-im-eisen',
    name: 'Stock im Eisen',
    place: 'Stock-im-Eisen-Platz, corner of the Palais Equitable',
    artist: '',
    year: 'c. 1440',
    about: 'A spruce trunk felled around 1440 and densely studded with nails, from the 18th century on by travelling journeymen. The lock on its iron band is a dummy. It stands in a glazed case on a column at the corner of the Palais Equitable.',
    x: 123.2,
    z: -202.3,
    facing: 55,
    photo: 'stock-im-eisen',
    clear: 1.5,
    build: (s) => {
      const g = '#6e6a63';
      const dark = '#57534c';
      const bark = '#5d4a3c';
      s.nearTris = 80000;
      s.farTris = 12000;
      // granite column: base, shaft with a net of ribs and bosses, cushion capital
      s.lathe([[0.43, 0], [0.43, 0.2], [0.4, 0.22], [0.4, 0.28], [0.34, 0.32], [0.36, 0.37], [0.33, 0.42], [0.285, 0.45], [0.285, 1.42], [0.33, 1.45], [0.35, 1.49], [0.33, 1.53], [0.31, 1.55], [0.36, 1.6], [0.385, 1.66], [0.36, 1.72], [0.34, 1.75], [0.44, 1.78], [0.44, 1.82], [0, 1.82]], g, 28, 0, 0.05);
      s.piece(() => {
        const at = (a: number, y: number, r = 0.29): V3 => [Math.sin(a) * r, y, 0.05 + Math.cos(a) * r];
        const n = 12;
        for (let i = 0; i < n; i++) for (const f of [-1, 1]) s.tube([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => at((i / n + (f * k) / 48) * 6.2832, 0.46 + k * 0.08)), 0.017, { m: g, k: 0.004 });
        for (let r = 0; r < 6; r++) for (let i = 0; i < n; i++) s.ball(at(((i + (r % 2) * 0.5) / n) * 6.2832 + 0.2618 * 0, 0.54 + r * 0.16, 0.288), 0.036, { m: g, k: 0.006 });
      }, 0.018);
      // glazed case: bronze rims with a beaded edge, white floor, streaks of light on the glass
      s.lathe([[0.4, 1.82], [0.43, 1.84], [0.445, 1.87], [0.445, 1.93], [0.42, 1.95], [0.41, 1.95]], '#3c4744', 32, 0, 0.05);
      s.lathe([[0.41, 1.93], [0, 1.93]], '#cfcdc4', 32, 0, 0.05);
      s.lathe([[0.41, 4.1], [0.445, 4.11], [0.445, 4.18], [0.42, 4.21], [0.3, 4.23], [0, 4.23]], '#3c4744', 32, 0, 0.05);
      for (const y of [1.9, 4.145]) for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; s.at({ pos: [Math.sin(a) * 0.447, y, 0.05 + Math.cos(a) * 0.447], ry: (a * 180) / Math.PI }, () => s.block([0, 0, 0], [0.032, 0.036, 0.014], '#6c7a75', { rz: 45 })); }
      for (const [a, w] of [[-86, 0.05], [-74, 0.014], [-40, 0.008], [58, 0.012], [76, 0.02], [87, 0.05]]) s.at({ pos: [0, 0, 0.05], ry: a }, () => s.block([0, 3.03, 0.415], [w, 2.14, 0.006], '#c9d9de'));
      // the trunk, crusted with nail heads, waisted at the iron band, leaning and thinning toward the top
      const ax: Array<[number, number, number, number]> = [[0, 1.94, 0.05, 0.165], [0.0, 2.05, 0.05, 0.17], [-0.01, 2.2, 0.05, 0.182], [0.0, 2.35, 0.055, 0.172], [-0.01, 2.5, 0.05, 0.15], [-0.01, 2.6, 0.045, 0.128], [-0.025, 2.72, 0.04, 0.124], [-0.03, 2.84, 0.04, 0.15], [-0.03, 2.94, 0.04, 0.142], [-0.035, 3.05, 0.04, 0.1], [-0.035, 3.2, 0.03, 0.09], [-0.035, 3.32, 0.03, 0.108], [-0.015, 3.45, 0.03, 0.122], [-0.005, 3.58, 0.025, 0.112], [0.0, 3.7, 0.02, 0.098], [0.0, 3.84, 0.015, 0.082], [0.005, 3.94, 0.01, 0.09], [0.01, 4.0, 0.01, 0.07]];
      const P = (i: number): V3 => [ax[i][0], ax[i][1], ax[i][2]];
      s.piece(() => {
        for (let i = 0; i + 1 < ax.length; i++) s.limb(P(i), P(i + 1), ax[i][3] * 0.93, ax[i + 1][3] * 0.93, { m: bark, k: 0.03 });
        const heads = ['#6a625b', '#7d736a', '#585049', '#958a7e', '#6b564a'];
        let q = 7;
        const rnd = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
        // rows of heads close together, irregular in size and height
        for (let y = 2.03, r = 0; y < 4.02; y += 0.034, r++) {
          let i = 0;
          while (i + 2 < ax.length && ax[i + 1][1] < y) i++;
          const t = Math.min(1, (y - ax[i][1]) / (ax[i + 1][1] - ax[i][1]));
          const c = lerp(P(i), P(i + 1), t), R = ax[i][3] + (ax[i + 1][3] - ax[i][3]) * t;
          const n = Math.max(7, Math.round((6.2832 * R) / 0.04));
          for (let k = 0; k < n; k++) {
            if (rnd() < 0.13) continue;
            const a = ((k + (r % 2) * 0.5 + (rnd() - 0.5) * 0.5) / n) * 6.2832;
            // torn wood shows between the nails low down
            const o = R * (0.985 + 0.07 * rnd());
            s.ell([c[0] + Math.sin(a) * o, y + (rnd() - 0.5) * 0.016, c[2] + Math.cos(a) * o], [0.0185, 0.0175, 0.0185].map((v) => v * (0.85 + 0.5 * rnd())) as V3, { m: heads[Math.floor(rnd() * 5)], k: 0.003 });
          }
        }
        for (let i = 0; i < 46; i++) {
          const a = i * 2.39996, y = 2.0 + 0.55 * rnd(), R = 0.172;
          s.tube([[Math.sin(a) * R, y + 0.07, 0.05 + Math.cos(a) * R], [Math.sin(a + 0.1) * (R + 0.012), y, 0.05 + Math.cos(a + 0.1) * (R + 0.012)], [Math.sin(a) * (R + 0.004), y - 0.06, 0.05 + Math.cos(a) * (R + 0.004)]], [0.008, 0.016, 0.005], { m: '#a08d78', k: 0.006 });
        }
        // plain wooden collar at the foot
        s.drum([0, 1.93, 0.05], [0, 2.03, 0.05], 0.185, { m: '#4a2c26', k: 0.004 });
        // iron straps nailed on above the band, flaring at their ends
        for (const [a, o] of [[-62, 0], [-30, 0.01], [-4, 0.0], [24, 0.01], [52, 0], [150, 0], [210, 0]]) {
          const b = (a * Math.PI) / 180;
          const at = (r: number, y: number, w: number): V3 => [-0.035 + Math.sin(b) * r + Math.cos(b) * w, y, 0.035 + Math.cos(b) * r - Math.sin(b) * w];
          s.sheet([[3.32, 0.118], [3.2, 0.108], [3.08, 0.118], [2.98, 0.145], [2.92, 0.178 + o]].map(([y, r]) => [-0.021, 0.021].map((w) => at(r + 0.006, y, w))), 0.014, { m: '#6f5547', k: 0.002 });
          for (const y of [3.27, 3.02]) s.ball(at(y > 3.1 ? 0.124 : 0.145, y, 0), 0.0095, { m: '#4b4541', k: 0.002 });
        }
      }, 0.0125);
      // broad iron band standing off the trunk, run back to the wall, with the lock
      s.piece(() => {
        const o = spline([[-0.35, 0, -0.1], [-0.345, 0, 0.1], [-0.24, 0, 0.29], [0, 0, 0.365], [0.24, 0, 0.29], [0.345, 0, 0.1], [0.35, 0, -0.1]], 5);
        s.sheet([2.73, 2.68, 2.63].map((y) => o.map(([x, , z]): V3 => [x, y, z])), 0.018, { m: '#4a4a48' });
        for (const y of [2.735, 2.625]) s.tube(o.map(([x, , z]): V3 => [x, y, z]), 0.011, { m: '#5d5d59', k: 0.004 });
        for (let i = 2; i + 3 < o.length; i += 2) s.limb(add(o[i], [0, 2.64, 0]).map((v, k) => (k === 1 ? 2.645 : v)) as V3, add(o[i + 1], [0, 2.715, 0]).map((v, k) => (k === 1 ? 2.715 : v)) as V3, 0.011, 0.011, { m: '#5d5d59', k: 0.004 });
        s.slab([0.265, 2.62, 0.3], [0.09, 0.11, 0.045], 0.012, { m: '#6b6158', ry: 45, k: 0.002 });
        s.tube([[0.24, 2.67, 0.325], [0.245, 2.73, 0.32], [0.285, 2.73, 0.28], [0.29, 2.67, 0.275]], 0.01, { m: '#6b6158', k: 0.002 });
      }, 0.0125);
      // wrought ivy twining up from the left
      s.piece(() => {
        const iv = '#8a6a4c';
        const v = spline([[-0.12, 1.96, 0.22], [-0.25, 2.06, 0.22], [-0.22, 2.2, 0.24], [-0.3, 2.34, 0.18], [-0.27, 2.46, 0.2]], 4);
        s.tube(v, 0.009, { m: iv });
        s.tube([[-0.16, 2.0, 0.23], [-0.05, 2.08, 0.27], [0.04, 2.02, 0.27]], 0.008, { m: iv });
        const leaf = (p: V3, d: V3) => { const e = norm(d), x = norm(cross(e, [0, 0.2, 1])); for (const [u, w, L] of [[0, 0, 0.075], [0.4, 1, 0.055], [0.4, -1, 0.055]]) s.limb(p, add(p, mul(norm(add(e, mul(x, w * 1.1 + u * 0))), L)), 0.02, 0.006, { m: iv, k: 0.004, squash: [norm(cross(e, x)), 0.5] }); };
        v.forEach((p, i) => { if (i % 2 === 0) leaf(p, [i % 4 ? 1 : -1, 0.5, 0.3]); });
        leaf([0.04, 2.02, 0.27], [1, 0.2, 0]); leaf([-0.05, 2.08, 0.27], [0, 1, 0.3]);
      }, 0.0125);
      // granite pilasters, consoles and the stepped double gable on the two façades meeting at the corner
      for (const sg of [-1, 1])
        s.at({ ry: sg * 46.8 }, () => {
          s.block([sg * 0.56, 1.86, -0.28], [0.36, 0.22, 0.4], g);
          s.block([sg * 0.56, 2.68, -0.3], [0.22, 1.5, 0.3], g);
          for (const [y, w] of [[3.46, 0.26], [3.52, 0.32], [3.57, 0.28]]) s.block([sg * 0.56, y, -0.28], [w, 0.05, w + 0.06], g);
          s.piece(() => {
            const c = spline([[sg * 0.56, 3.62, -0.24], [sg * 0.56, 3.8, -0.22], [sg * 0.56, 3.98, -0.14], [sg * 0.56, 4.14, 0.0]], 4);
            s.tube(c, [0.07, 0.07, 0.072, 0.075, 0.08, 0.085, 0.09, 0.095, 0.1, 0.1, 0.1, 0.1, 0.1], { m: g, k: 0.01, squash: [[1, 0, 0], 1.1] });
            for (const f of [-1, 1]) { s.ring([sg * 0.56 + f * 0.1, 4.08, 0.0], 0.07, 0.026, [1, 0, 0], { m: g, k: 0.006 }); s.ball([sg * 0.56 + f * 0.11, 4.08, 0.0], 0.03, { m: g, k: 0.004 }); s.ring([sg * 0.56 + f * 0.09, 3.62, -0.16], 0.05, 0.02, [1, 0, 0], { m: g, k: 0.006 }); }
          }, 0.02);
          const gable = (x0: number, x1: number, y: number, h: number) => (x: number) => y + h * (1 - Math.abs((x * sg - (x0 + x1) / 2) / ((x1 - x0) / 2)));
          const tier = (x0: number, x1: number, y: number, h: number, zf: number) => {
            const xs = [x0, (x0 + x1) / 2, x1].map((v) => v * sg);
            const a = gable(x0, x1, y, h);
            for (const [lo, hi, z, m] of [[0, 0.07, zf - 0.09, dark], [0.07, 0.13, zf - 0.04, g], [0.13, 0.19, zf, g], [0.19, 0.24, zf + 0.04, g]] as Array<[number, number, number, string]>) strip(s, xs, (x) => a(x) + lo, (x) => a(x) + hi, -0.5, z, m);
            strip(s, xs, () => y - 0.02, (x) => a(x) + 0.02, -0.5, zf - 0.16, dark);
          };
          for (const [y, z] of [[4.22, 0.02], [4.27, 0.08], [4.32, 0.13]]) s.block([sg * 0.36, y + 0.025, (z - 0.5) / 2], [0.96, 0.05, 0.5 + z], g);
          tier(-0.14, 0.92, 4.4, 0.42, 0.06);
          tier(0.4, 0.92, 4.34, 0.2, 0.17);
        });
    },
  },
  {
    id: 'oelberg',
    preserveFar: true, // The small heads are closed components below the speck threshold.
    name: 'Ölberg an der Michaelerkirche',
    place: 'Michaelerkirche, south wall in the passage to the Habsburgergasse',
    artist: '',
    year: '1494',
    about: 'A late-Gothic polychrome Mount of Olives behind glass in a round-arched niche: Christ praying, the angel with the cup, the sleeping apostles and Judas leading the soldiers in, with a Crucifixion of 1732 above.',
    x: -211.2,
    z: -196.28,
    facing: 195.1,
    photo: 'oelberg',
    clear: 2.5,
    wall: 'w1023577652',
    build: (s) => {
      const wall = '#e6dcc0', cream = '#eee0bd', iron = '#25262a', stone = '#b9b2a2';
      s.nearTris = 105000;
      s.farTris = 20000;
      s.headFocus = 3;
      // the wall round the glazed arch; z = 0 is its front
      const W = 1.65, sp = 3.6, rise = 1.6;
      const arch = (w: number, h: number, y: number) => (x: number) => y + h * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
      const oval = (w: number, h: number, y: number, n = 24): Array<[number, number]> => range(180, 0, n).map((d) => [Math.cos((d * Math.PI) / 180) * w, y + Math.sin((d * Math.PI) / 180) * h]);
      const xs = oval(W, 0, 0).map(([x]) => x);
      for (const f of [-1, 1]) s.block([f * 1.825, 2.65, -0.8], [0.35, 5.3, 1.6], wall);
      strip(s, xs, arch(W, rise, sp), () => 5.3, -1.6, 0, wall);
      s.block([0, 0.275, -0.8], [3.3, 0.55, 1.6], wall);
      bars(s, [[-1.72, 0.1], [-1.72, sp], ...oval(1.72, 1.65, sp).slice(1, -1), [1.72, sp], [1.72, 0.1]], 0.11, -0.04, 0.03, cream);
      for (const f of [-1, 1]) { s.block([f * 1.86, sp + 0.02, 0.03], [0.26, 0.07, 0.07], cream); s.block([f * 1.86, sp - 0.05, 0.02], [0.24, 0.07, 0.05], cream); }
      s.block([0, 5.25, 0.03], [4.0, 0.1, 0.08], '#8f979b');
      // painted back wall with its own lower arch, the relief standing in it
      const zb = -0.62, w2 = 1.2, s2 = 3.2, h2 = 1.2;
      for (const f of [-1, 1]) s.block([f * (W + w2) / 2, 2.1, zb - 0.1], [W - w2, 3.1, 0.2], cream);
      strip(s, oval(W, 0, 0).map(([x]) => x), (x) => (Math.abs(x) >= w2 ? s2 - 0.01 : arch(w2, h2, s2)(x)), arch(W, rise, sp), zb - 0.2, zb, cream);
      bars(s, [[-w2 - 0.06, s2], ...oval(w2 + 0.06, h2 + 0.06, s2).slice(1, -1), [w2 + 0.06, s2]], 0.12, zb - 0.05, zb + 0.03, '#dcc792');
      for (const f of [-1, 1]) s.block([f * (w2 + 0.09), s2 - 0.03, zb], [0.2, 0.08, 0.1], '#dcc792');
      s.block([0, 2.6, -1.25], [3.3, 4.5, 0.06], '#efe2c0');
      // stone shields in the spandrels, a scroll of leafwork on each
      for (const f of [-1, 1]) {
        const c: V3 = [f * 1.72, 4.88, 0];
        const o = [[-0.2, 0.22], [-0.06, 0.25], [0.06, 0.25], [0.2, 0.22], [0.21, 0.02], [0.15, -0.16], [0, -0.28], [-0.15, -0.16], [-0.21, 0.02]].map(([x, y]): [number, number] => [x, -y]);
        s.at({ pos: c, rx: 90 }, () => s.frustum(o, o.map(([x, y]) => [x * 0.9, y * 0.9]), 0, 0.06, stone));
        s.piece(() => {
          s.tube([[-0.02, -0.16, 0.06], [0.07, -0.04, 0.075], [0.0, 0.05, 0.075], [-0.07, 0.12, 0.07], [0.0, 0.18, 0.06]].map(([x, y, z]) => add(c, [x * f, y, z])), [0.02, 0.034, 0.036, 0.03, 0.016], { m: '#a9a190', k: 0.01 });
          for (const [x, y, r] of [[0.1, 0.1, 40], [-0.1, -0.02, -40], [0.06, -0.1, 20]]) s.ell(add(c, [x * f, y, 0.06]), [0.05, 0.024, 0.02], { m: '#a9a190', rz: r * f, k: 0.01 });
        }, 0.016);
      }

      // positions read off the photo in pixels
      const P = (px: number, py: number, z: number): V3 => [(px - 825) * 0.00208, 5.2 - (py - 80) * 0.0022, z];
      const skin = '#c39670', rock = '#6d5a45', dark = '#4b3f33', hill = '#74745f';
      const zr = -1.02;
      const h = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      s.piece(() => {
        // ground of the relief under its round top, then hills and ledges
        s.drum([0.1, 3.15, -1.24], [0.1, 3.15, zr], 1.08, { m: '#7d8570', k: 0.01 });
        const strata = (x: number, y: number) => Math.abs(Math.sin(y * 13 + 1.6 * Math.sin(x * 2.7 + y) + x * 1.5)) * 0.07 + 0.03 * grain(x * 2.2, y * 2.2, 1);
        for (const [y0, y1, out, m] of [[2.75, 3.42, 0.02, hill], [1.95, 2.85, 0.05, '#66634f'], [0.5, 2.05, 0.1, rock]] as Array<[number, number, number, string]>)
          s.shape((x, y, z) => Math.max(Math.abs(x - 0.1) - 1.08 + 0.03 * grain(x, y * 3, 0), y - y1 + 0.05 * Math.sin(x * 5) + 0.04 * grain(x * 3, y, 0), y0 - y, -1.24 - z, (z - zr - out - strata(x, y) - Math.max(0, 1.9 - y) * 0.26) * 0.6), [0.1, (y0 + y1) / 2, zr], 1.45, { m, k: 0.02 });
        const bank = (pts: Array<[number, number]>, z: number, r: number, m: string, seed: number) => pts.forEach(([a, b], i) => {
          const p = P(a, b, z);
          s.ell(p, [r * (1.5 + h(seed + i)), r * (0.62 + 0.4 * h(seed + i * 3)), r * (1 + 0.5 * h(seed + i * 7))].map((v) => v * 0.8) as V3, { m, k: r * 0.3, rz: 40 * (h(seed + i * 5) - 0.5) });
          s.slab(add(p, [r * (h(i + seed) - 0.5) * 2, -r * 0.2, r * 0.6]), [r * 1.5, r * 0.5, r * 0.8], r * 0.12, { m, k: r * 0.12, rz: 60 * (h(seed + i * 11) - 0.5), ry: 40 * (h(i * 3 + seed) - 0.5) });
        });
        bank([[480, 860], [580, 850], [680, 880], [780, 905], [880, 900], [980, 890], [1080, 880], [1180, 890], [1290, 880]], zr + 0.02, 0.1, hill, 1);
        bank([[430, 1010], [540, 1040], [800, 1020], [870, 1100], [840, 1240], [900, 1330], [800, 1130]], zr + 0.04, 0.12, '#66634f', 20);
        bank([[1010, 1330], [1090, 1270], [1160, 1260], [1240, 1262], [1320, 1255], [1360, 1290]], zr + 0.22, 0.1, rock, 40);
        bank([[1100, 1370], [1200, 1400], [1300, 1390], [1360, 1430], [980, 1450], [900, 1440], [1040, 1470]], zr + 0.18, 0.13, dark, 60);
        bank([[400, 1190], [470, 1180], [400, 1360], [480, 1385], [400, 1530], [480, 1540]], zr + 0.14, 0.09, rock, 80);
        bank([[640, 1640], [760, 1660], [880, 1650], [960, 1700], [560, 1690]], zr + 0.38, 0.12, rock, 100);
        bank([[420, 1900], [560, 1880], [700, 1870], [840, 1900], [980, 1880], [1120, 1920], [1260, 1930], [1360, 1900], [460, 1760], [900, 1790], [620, 1780], [760, 1770], [420, 2060], [640, 2060], [860, 2060], [1080, 2060], [1300, 2060]], zr + 0.36, 0.17, dark, 120);
        // tufts of grass and small beasts among the rocks
        for (const [a, b, m] of [[1260, 1370, '#5d6a45'], [1200, 1420, '#5d6a45'], [1310, 1430, '#5d6a45'], [470, 1475, '#6a5a44'], [390, 1510, '#8a8069']] as Array<[number, number, string]>) {
          s.ell(P(a, b, zr + 0.3), [0.09, 0.06, 0.05], { m, k: 0.01 });
          for (let i = 0; i < 6; i++) s.tube([P(a, b, zr + 0.32), add(P(a, b, zr + 0.36), [0.08 * Math.sin(i), 0.05 + 0.03 * Math.cos(i * 2), 0]), add(P(a, b, zr + 0.36), [0.13 * Math.sin(i), 0.02, 0])], [0.012, 0.014, 0.006], { m, k: 0.004 });
        }
      }, 0.024);
      type O = Parameters<typeof pose>[5];
      const fig = (p: V3, up: V3, dir: V3, k: number, cloth: string, o: O) => {
        const go = () => pose(s, p, up, dir, k, { dress: 'robe', skin, cloth, ...o });
        return k < 0.5 ? s.piece(go, 0.03 * k + 0.002) : go();
      };
      // small bystander with his arms in motion
      const by = (p: V3, dir: V3, k: number, cloth: string, i: number, o: O = {}) => {
        const g = norm(cross([0, 1, 0], dir)), at = (x: number, y: number, z: number): V3 => add(p, mul(add(add(mul(g, x), [0, y, 0]), mul(norm(dir), z)), k));
        return fig(p, [0.12 * Math.sin(i * 3), 1, 0.05], dir, k, cloth, { dress: i % 2 ? 'tunic' : 'gown', head: { pitch: 10 * Math.sin(i), yaw: 25 * Math.sin(i * 2) }, handL: at(0.16 + 0.12 * h(i), 0.18 + 0.35 * h(i + 2), 0.32), handR: at(-0.14 - 0.14 * h(i + 4), 0.1 + 0.4 * h(i + 5), 0.3), footL: at(0.14, -0.9, 0.12), footR: at(-0.12, -0.9, -0.08), ...o });
      };
      const veil = (m: string, rails: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, rails, { m, thick: 0.04, amp: 0.04, folds: 7, top: 0.4, hem: 0.03, ...o });

      // Christ kneeling in prayer, turned to the left
      const red = '#74423a';
      s.piece(() => {
        const z = -0.56;
        const C = fig(P(745, 1385, z), [-0.05, 1, 0.02], [-1, 0, 0.3], 0.95, red, {
          hair: 'long', hairTone: '#4c382b', beard: 'full', head: { pitch: -8 }, handL: P(572, 1205, z + 0.1), handR: P(566, 1215, z - 0.02), elbowL: [0.5, -1, 0.3], elbowR: [0.2, -1, -0.2],
          palmL: { palm: [0, 0, -1], dir: [-0.35, 1, 0], curl: 0.1 }, palmR: { palm: [0, 0, 1], dir: [-0.35, 1, 0], curl: 0.1 },
          kneeL: [-1, -0.4, 0.2], kneeR: [-1, -0.4, -0.1], footL: P(900, 1600, z + 0.14), footR: P(890, 1620, z - 0.1),
        });
        strands(s, add(C.head, [0.06, 0.06, 0.06]), add(C.head, [0.16, -0.36, 0.05]), 0.08, 12, 0.02, '#4c382b', 0.4);
        // robe spreading over the rock
        veil(red, [
          [C.W(-0.2, 1.4, 0.0), C.W(0.0, 1.45, -0.12), C.W(0.2, 1.42, -0.02), C.W(0.22, 1.36, 0.1)],
          [C.W(-0.24, 1.05, -0.05), C.W(0.0, 1.02, -0.22), C.W(0.24, 1.02, -0.08), C.W(0.28, 1.0, 0.12)],
          [P(850, 1500, z - 0.25), P(900, 1500, z), P(850, 1510, z + 0.22), P(720, 1500, z + 0.3)],
          [P(880, 1600, z - 0.25), P(985, 1560, z), P(880, 1590, z + 0.24), P(690, 1640, z + 0.34)],
        ], { folds: 11, amp: 0.05 });
        for (const f of [0.12, -0.1]) s.ell(P(915, 1600, z + f + 0.03), [0.12, 0.045, 0.05], { m: skin, k: 0.02, rz: -12 });
        // cup on the rock before him
        s.limb(P(548, 1110, z), P(548, 1085, z), 0.012, 0.045, { m: '#c9a24a', k: 0.004 });
        s.limb(P(548, 1190, z - 0.1), P(548, 1112, z), 0.014, 0.012, { m: '#c9a24a', k: 0.004 });
      }, 0.024);
      s.piece(() => {
        const z = -0.53;
        // Peter asleep on his hand, sword in the other
        const A = fig(P(425, 1905, z - 0.06), [0.05, 1, 0.08], [0.5, 0, 1], 0.86, '#8a5a3c', {
          hair: 'balding', hairTone: '#6d5b4a', beard: 'curly', head: { pitch: 16, tilt: -14 }, handL: P(425, 1700, z + 0.16), elbowL: [0.6, -1, 0.7], palmL: { palm: [0, 0.8, -0.5], dir: [-0.1, 1, 0], curl: 0.5 }, handR: P(395, 1935, z + 0.3),
          footL: P(585, 2090, z + 0.3), footR: P(500, 2100, z + 0.35), kneeL: [0.4, 1, 0.5], kneeR: [0, 1, 0.8],
        });
        veil('#5a626a', [[A.W(-0.2, 1.42, 0.08), A.W(-0.22, 1.45, -0.05), A.W(0.0, 1.46, -0.12)], [A.W(-0.3, 1.1, 0.16), A.W(-0.32, 1.05, 0), A.W(-0.1, 1.0, -0.2)], [P(370, 2010, z + 0.3), P(360, 2010, z + 0.05), P(380, 2010, z - 0.15)]], { folds: 5 });
        veil('#94705f', [[P(500, 1690, z - 0.1), P(560, 1700, z + 0.05), P(600, 1740, z - 0.05)], [P(500, 1820, z + 0.1), P(580, 1830, z + 0.24), P(640, 1840, z + 0.05)], [P(480, 1990, z + 0.22), P(590, 1990, z + 0.36), P(680, 1980, z + 0.12)]], { folds: 6 });
        // nothing reaches through the glass
        s.slab([0, 1.5, 0.85], [5, 5, 2], 0.01, { cut: true, k: 0.004 });
      }, 0.024);
      s.piece(() => {
        // sleeper lying across the back, head on his arm
        const B = fig(P(1120, 1580, zr + 0.4), [1, 0.22, 0.1], [0.1, -0.55, 1], 0.86, '#454c40', { hair: 'long', hairTone: '#6b5236', beard: 'full', head: { pitch: 10, yaw: -10 }, handL: P(1330, 1620, zr + 0.62), handR: P(1230, 1600, zr + 0.62), elbowL: [0.6, -0.4, 0.6], elbowR: [0, -1, 0.5], footL: P(880, 1700, zr + 0.45), footR: P(920, 1720, zr + 0.6), kneeL: [0, 1, 0.5], kneeR: [0, 1, 0.6] });
        veil('#454c40', [[B.W(0.2, 1.42, 0.0), B.W(0.05, 1.45, -0.14), B.W(-0.15, 1.42, -0.1)], [B.W(0.3, 1.1, 0.06), B.W(0.05, 1.08, -0.2), B.W(-0.24, 1.1, -0.12)], [B.W(0.3, 0.7, 0.1), B.W(0.05, 0.7, -0.24), B.W(-0.26, 0.7, -0.12)]], { folds: 7, amp: 0.05 });
      }, 0.024);
      s.piece(() => {
        const z = -0.53;
        // John, long hair falling over his shoulders
        const J = fig(P(1235, 1905, z), [-0.22, 1, 0.12], [-0.85, 0, 0.7], 0.92, '#857b82', { hair: 'long', hairTone: '#54402f', beard: 'long', head: { pitch: 22 }, handR: P(1085, 1790, z + 0.3), handL: P(1160, 1860, z + 0.36), elbowR: [-0.6, -1, 0.3], elbowL: [0.4, -1, 0.6], footR: P(1010, 2060, z + 0.3), footL: P(1080, 2080, z + 0.36), kneeR: [-0.6, 1, 0.3], kneeL: [-0.5, 1, 0.7] });
        strands(s, add(J.head, [0.04, 0.08, 0.05]), add(J.head, [0.12, -0.42, 0.1]), 0.1, 14, 0.022, '#54402f', 0.4);
        veil('#857b82', [
          [J.W(-0.18, 1.42, 0.1), J.W(0.1, 1.46, 0.08), J.W(0.22, 1.4, -0.04), J.W(0.1, 1.45, -0.14)],
          [J.W(-0.26, 1.08, 0.2), J.W(0.1, 1.05, 0.26), J.W(0.36, 1.02, 0.04), J.W(0.2, 1.05, -0.2)],
          [P(1080, 1960, z + 0.42), P(1230, 1970, z + 0.45), P(1370, 1960, z + 0.2), P(1390, 1950, z - 0.1)],
          [P(1060, 2080, z + 0.45), P(1230, 2090, z + 0.48), P(1390, 2080, z + 0.24), P(1400, 2070, z - 0.1)],
        ], { folds: 9, amp: 0.05 });
        for (const [a, b, c] of [[975, 1615, 0.45], [905, 1930, 0.5]]) s.ell(P(a, b, zr + c), [0.07, 0.05, 0.04], { m: skin, k: 0.02, rz: 25 });
        s.slab([0, 1.5, 0.85], [5, 5, 2], 0.01, { cut: true, k: 0.004 });
      }, 0.024);
      // Judas and the soldiers share a row of painted portrait casts.
      s.castHeads = true;
      {
        const z = zr + 0.34, k = 0.39;
        const steel = '#6d7468', olive = '#6f7052';
        const m = (px: number, py: number, dz: number, dir: V3, cloth: string, o: O) => fig(P(px, py, z + dz), [0, 1, 0], dir, k, cloth, o);
        const K = m(1238, 1095, 0.03, [-0.4, 0, 1], steel, { dress: 'plate', hat: 'helmet', hatTone: steel, skin: '#a98a6c', footL: P(1290, 1222, z + 0.06), footR: P(1195, 1222, z + 0.1), handL: P(1275, 1060, z + 0.12), elbowL: [1, 0, 0], handR: P(1245, 1080, z + 0.14), elbowR: [-1, 0, 0.3] });
        m(1137, 1100, 0.05, [-0.3, 0, 1], '#a88c58', { hair: 'curly', hairTone: '#8c5a35', beard: 'full', handL: P(1130, 1050, z + 0.14), handR: P(1118, 1045, z + 0.14) });
        const bearer = m(945, 1105, -0.02, [-0.6, 0, 0.8], olive, { fineHands: true, holdR: [-0.15, 1, 0], gripRadius: 0.023, dress: 'tunic', hat: 'cap', hatTone: '#a8925a', beard: 'full', footR: P(935, 1200, z + 0.05), footL: P(985, 1200, z - 0.04), handR: P(890, 1100, z + 0.1), handL: P(905, 1085, z + 0.14) });
        fig(P(1020, 1290, z - 0.03), [0.0, 1, 0.1], [-0.8, 0, 0.7], 0.42, '#4d5b62', { dress: 'tunic', hat: 'cap', hatTone: '#8a7f55', footL: P(985, 1385, z + 0.04), footR: P(960, 1370, z - 0.03), kneeL: [-1, 0.3, 0.3], kneeR: [-1, 0.3, 0], handL: P(985, 1255, z + 0.12), handR: P(975, 1240, z + 0.05) });
        for (const [px, py, hat, c] of [[1025, 1085, 'cap', '#5b6250'], [1190, 1080, 'morion', steel], [1300, 1085, 'morion', '#5a6058'], [1095, 1070, 'cap', '#7a5a45'], [1125, 1035, 'cap', '#8d5b3e'], [1330, 1090, undefined, olive]] as Array<[number, number, string | undefined, string]>) by(P(px, py, z - 0.12), [-0.5, 0, 1], k * 1.04, c, px, { hat, hatTone: c, beard: px % 2 ? 'full' : undefined, hair: 'short', skin: '#a98a6c' });
        s.castHeads = false;
        for (const [px, py, c] of [[455, 1130, '#c9bb96'], [430, 1070, '#7b5a40'], [480, 1075, '#6b6a4c'], [435, 1285, '#8f9890'], [470, 1300, '#8a5545'], [410, 1330, '#6a7a58']] as Array<[number, number, string]>) by(P(px, py, zr + 0.24), [px % 2 ? 0.7 : -0.5, 0, 1], 0.23, c, px + py, { hair: 'long' });
        by(P(700, 840, zr + 0.2), [0.5, 0, 1], 0.34, '#86463d', 4, { hair: 'long' });
        by(P(750, 850, zr + 0.18), [-0.8, 0, 1], 0.3, '#50563f', 7, { hair: 'short' });
        for (const [px, c] of [[570, '#8b8a72'], [610, '#6f7c78'], [650, '#93654c']] as Array<[number, string]>) by(P(px, 855, zr + 0.14), [0.6, 0, 1], 0.27, c, px / 10, { hair: 'short' });
        s.piece(() => {
          s.limb(K.W(0.05, 0.95, 0.2), P(1322, 1210, z + 0.14), 0.013, 0.008, { m: '#a7663f', k: 0.003 });
          s.detail(() => s.limb(add(bearer.gripR, [-0.02, 0.135, 0]), add(bearer.gripR, [0.007, -0.046, 0]), 0.012, 0.009, { m: '#8a4f35', k: 0.003 }), 0.004);
          for (let i = 0; i < 9; i++) s.limb(P(1110 + i * 22, 1000, z - 0.2), P(1105 + i * 23, 870 + 18 * h(i), z - 0.22), 0.007, 0.006, { m: '#5d4c3b', k: 0.002 });
          // garden gate
          for (const a of [1268, 1345]) s.limb(P(a, 1220, z - 0.16), P(a, 860, z - 0.16), 0.024, 0.024, { m: '#8a6a4a', k: 0.004 });
          s.limb(P(1255, 865, z - 0.14), P(1365, 850, z - 0.14), 0.03, 0.03, { m: '#8a6a4a', k: 0.004 });
          // small scenes along the left edge and an angel coming down in red
        }, 0.014);
      }
      // three crosses with their mourners
      {
        const z = zr + 0.08, wood = '#4e3a2c';
        for (const [px, py, top] of [[840, 600, 560], [1000, 610, 545], [1165, 590, 560]]) {
          s.piece(() => {
            s.limb(P(px, 880, z), P(px, top, z), 0.024, 0.02, { m: wood, k: 0.004 });
            s.limb(P(px - 78, py + (px === 1000 ? -28 : 0), z), P(px + 78, py, z), 0.018, 0.018, { m: wood, k: 0.004 });
          }, 0.0125);
          fig(P(px, py + 100, z + 0.05), [0, 1, 0], [px > 1000 ? -0.2 : 0.1, 0, 1], 0.29, skin, { dress: 'nude', hair: 'long', hairTone: '#4c382b', beard: 'full', head: { pitch: 18, tilt: 12 }, handL: P(px + 66, py + 6, z + 0.03), handR: P(px - 66, py + 2, z + 0.03), footL: P(px + 3, py + 210, z + 0.04), footR: P(px - 3, py + 210, z + 0.05), kneeL: [0.4, 0, 1], kneeR: [0.4, 0, 1] });
        }
        for (const [px, py, c] of [[920, 800, '#594640'], [1090, 770, '#8b7a74'], [945, 850, '#535c62'], [885, 880, '#8f7650']] as Array<[number, number, string]>) by(P(px, py, z + 0.07), [0.3, 0, 1], 0.27, c, px, { hair: 'long', hat: 'hood', hatTone: c });
      }
      // Jerusalem on the hill
      for (let i = 0; i < 20; i++) {
        const x = 590 + i * 13.5 + 5 * h(i), y = 985 - 22 * Math.sin((i / 19) * 3) + 12 * h(i + 9), w = 0.03 + 0.02 * h(i + 3), t = 0.05 + 0.05 * h(i + 5), p = P(x, y, zr + 0.13 + 0.05 * h(i + 7));
        s.block(p, [w, t, 0.05], '#cbb684');
        s.frustum([[p[0] - w * 0.6, p[2] - 0.03], [p[0] + w * 0.6, p[2] - 0.03], [p[0] + w * 0.6, p[2] + 0.03], [p[0] - w * 0.6, p[2] + 0.03]], [[p[0] - 0.003, p[2] - 0.02], [p[0] + 0.003, p[2] - 0.02], [p[0] + 0.003, p[2] + 0.02], [p[0] - 0.003, p[2] + 0.02]], p[1] + t / 2, p[1] + t / 2 + 0.035, i % 3 ? '#a4553c' : '#5f7077');
      }

      // stone steps under the glass
      s.block([0, 0.17, 0.2], [3.9, 0.34, 0.4], '#b7ad98');
      s.block([0, 0.08, 0.5], [3.95, 0.16, 0.3], '#a89f8c');
      // iron glazing bars and glints on the panes
      const gz = -0.12;
      bars(s, [[-W + 0.035, 0.55], [-W + 0.035, sp], ...oval(W - 0.035, rise - 0.035, sp).slice(1, -1), [W - 0.035, sp], [W - 0.035, 0.55]], 0.07, gz, gz + 0.06, iron);
      for (const x of [-0.55, 0.55]) { const t = arch(W, rise, sp)(x); s.block([x, (0.55 + t) / 2, gz + 0.03], [0.055, t - 0.55, 0.05], iron); }
      for (const [y, t] of [[0.58, 0.08], [1.95, 0.06], [sp, 0.055]]) s.block([0, y, gz + 0.03], [W * 2 - 0.05, t, 0.05], iron);
      s.block([-1.1, 1.9, gz + 0.035], [1.06, 0.06, 0.06], iron);
      // cast-iron fence: lancets, a band of quatrefoils and cross-shaped spear heads
      const panel = (n: number, w: number) => {
        const st = w / n;
        for (const [y, t] of [[0.1, 0.035], [0.86, 0.03], [1.04, 0.035]]) s.block([0, y, 0], [w, t, 0.035], iron);
        for (let i = 0; i <= n; i++) {
          const x = -w / 2 + i * st;
          s.block([x, 0.57, 0], [0.02, 1.0, 0.02], iron);
          s.frustum([[x - 0.012, -0.008], [x + 0.012, -0.008], [x + 0.012, 0.008], [x - 0.012, 0.008]], [[x - 0.002, -0.002], [x + 0.002, -0.002], [x + 0.002, 0.002], [x - 0.002, 0.002]], 1.17, 1.3, iron);
          s.block([x, 1.17, 0], [0.075, 0.018, 0.018], iron);
          s.block([x, 1.11, 0], [0.016, 0.12, 0.016], iron);
          if (i === n) continue;
          bars(s, ogive(st, 0, 3).map(([a, b]): [number, number] => [x + st / 2 + a, 0.7 + b]), 0.012, -0.006, 0.006, iron);
          s.nearOnly(() => { for (let q = 0; q < 4; q++) bars(s, [0, 1, 2, 3, 4, 5, 6].map((e): [number, number] => [x + st / 2 + Math.cos(q * 1.5708) * 0.026 + Math.cos(e * 1.0472) * 0.026, 0.95 + Math.sin(q * 1.5708) * 0.026 + Math.sin(e * 1.0472) * 0.026]), 0.01, -0.006, 0.006, iron); });
        }
      };
      s.at({ pos: [0, 0, 1.3] }, () => panel(28, 3.96));
      for (const f of [-1, 1]) s.at({ pos: [f * 1.98, 0, 0.65], ry: 90 }, () => panel(9, 1.3));
      for (const x of [-1.98, -0.66, 0.66, 1.98]) s.block([x, 0.6, 1.3], [0.045, 1.2, 0.045], iron);
    },
  },
  {
    id: 'engelsturz',
    name: 'Engelsturz',
    place: 'Michaelerkirche, on the portico',
    artist: 'Lorenzo Mattielli',
    year: '1725',
    about: 'The archangel Michael, flaming sword raised and gilt shield in hand, casts Lucifer down head first; the archangels Raphael and Gabriel stand at the corners of the portico.',
    x: -224.73,
    z: -220.23,
    y: 5.0,
    facing: 285.1,
    photo: 'engelsturz',
    build: (s) => {
      const W = '#e8e5dd';
      s.tone = W;
      s.nearTris = 150000;
      s.farTris = 22000;
      s.headFocus = 2;
      const G = 'gold';
      const cloth = (rails: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, rails, { thick: 0.05, amp: 0.045, top: 0.4, hem: 0.04, ...o });
      // on the ridge of the pediment (y = 1.25): rough block, stepped stone, folded cloth falling to the left slope
      s.at({ pos: [0, -0.175, 0], scale: 0.838 }, () => {
        s.piece(() => {
          s.slab([0.02, 1.6, 0.25], [0.85, 0.66, 0.85], 0.04, { k: 0.03 });
          s.slab([-0.02, 1.96, 0.3], [0.56, 0.2, 0.6], 0.015, { k: 0.01 });
          s.slab([0.4, 1.78, 0.02], [0.6, 0.6, 0.6], 0.1, { k: 0.06 });
          s.slab([-0.28, 1.62, 0.0], [0.7, 0.66, 0.5], 0.1, { k: 0.06 });
          s.slab([0, 2.05, -0.1], [0.9, 0.5, 0.4], 0.12, { k: 0.08 });
        }, 0.05);
        s.piece(() => {
          // Lucifer on his back across the block, head hanging to the right
          const L = pose(s, [-0.24, 2.4, 0.16], [1, -0.3, 0.16], [0.24, 0.72, 0.66], 1.5, {
            dress: 'nude', muscle: 1.45, girth: 1.06, hair: 'curly', locks: { vol: 1.3 }, shout: true, traits: { frown: 1, hook: 0.5 }, headScale: 1.05,
            head: { pitch: -24, yaw: 44, tilt: 14 },
            footL: [-1.5, 2.86, 0.62], kneeL: [0.1, 0.6, 0.6], footR: [-1.04, 3.1, 0.02], kneeR: [-0.4, 1, 0.1], toes: 6,
            handR: [1.42, 2.96, -0.02], elbowR: [0.5, -1, 0.2], palmR: { palm: [0.1, 0.75, 0.65], dir: [0.85, 0.5, 0.1], curl: 0.35, spread: 0.7 },
            handL: [-0.16, 2.3, 0.98], elbowL: [0.25, -1, 0.3], palmL: { palm: [0.5, 0.1, 0.8], dir: [-0.3, 0.9, 0.15], curl: 0.6, spread: 0.6 },
          });
          // cloth over his loins, and falling under the thigh over the block to the roof
          cloth([
            [L.W(-0.17, 1.05, 0.02), L.W(-0.06, 1.0, 0.16), L.W(0.08, 1.0, 0.16), L.W(0.17, 1.02, 0.04)],
            [L.W(-0.14, 0.86, 0.05), L.W(-0.05, 0.84, 0.18), L.W(0.08, 0.84, 0.18), L.W(0.2, 0.86, 0.06)],
            [L.W(-0.06, 0.74, 0.08), L.W(-0.01, 0.7, 0.16), L.W(0.1, 0.66, 0.17), L.W(0.24, 0.7, 0.1)],
          ], { folds: 5, amp: 0.035 });
          cloth([
            [[-0.78, 2.36, 0.1], [-0.68, 2.34, 0.36], [-0.46, 2.28, 0.54], [-0.12, 2.24, 0.6]],
            [[-0.82, 2.08, 0.08], [-0.72, 2.04, 0.36], [-0.5, 1.98, 0.52], [-0.3, 2.0, 0.56]],
            [[-0.92, 1.72, 0.02], [-0.8, 1.66, 0.34], [-0.62, 1.66, 0.48], [-0.42, 1.74, 0.5]],
            [[-1.22, 1.3, -0.06], [-1.08, 1.2, 0.34], [-0.84, 1.28, 0.5], [-0.56, 1.42, 0.5]],
          ], { folds: 6, amp: 0.085, hem: 0.08 });
          s.tube([[-0.6, 2.2, 0.0], [-0.62, 1.85, 0.0], [-0.72, 1.4, 0.05]], [0.14, 0.2, 0.18], { k: 0.06, folds: { n: 6, amp: 0.03 } });

          // St Michael, right foot on Lucifer's belly
          const M = pose(s, [0.1, 3.62, -0.02], [-0.17, 1, 0.12], [0.16, 0, 1], 1.5, {
            dress: 'nude', muscle: 1.05, hair: 'curly', locks: { vol: 1.35 }, headScale: 1.06, side: -5, twist: 4,
            head: { pitch: 24, yaw: 22, tilt: 10 }, traits: { smile: 0.1, lips: 0.6 },
            footR: [-0.1, 2.62, 0.34], kneeR: [-0.2, 0.1, 1], footL: [0.44, 2.72, 0.02], kneeL: [0.35, 0, 1], toes: 12,
            handR: [-0.8, 5.2, 0.16], elbowR: [-1, -0.4, 0.3], holdR: [-0.82, -0.2, 0.5],
            handL: [0.1, 3.98, 0.42], elbowL: [1, -0.5, 0.1], fistL: true,
          });
          const w = M.W;
          // fitted cuirass: trimmed neckline, hem at the waist, cap sleeves with a frill
          s.tube(spline([w(-0.1, 1.52, 0.03), w(-0.085, 1.44, 0.13), w(0, 1.425, 0.155), w(0.085, 1.44, 0.13), w(0.1, 1.52, 0.03)], 4), 0.02, { k: 0.006 });
          for (const [x, y] of [[0, 1.4], [-0.035, 1.41], [0.035, 1.41], [0, 1.37], [-0.06, 1.425], [0.06, 1.425]]) s.ball(w(x, y, 0.15), 0.024, { k: 0.008 });
          const sl = (S: V3, E: V3, t: number, a: number) => {
            const d = norm(sub(E, S)), x = norm(cross(d, [0.1, 0.2, 1])), z = cross(d, x);
            const ring = (u: number, r: number) => Array.from({ length: 12 }, (_, i): V3 => add(lerp(S, E, u), add(mul(x, Math.cos(i * 0.5236) * r), mul(z, Math.sin(i * 0.5236) * r))));
            cloth([ring(0.05, 0.11), ring(t * 0.6, 0.115), ring(t, 0.15)], { closed: true, folds: 8, amp: a, thick: 0.04 });
          };
          sl(M.shoulderL, M.elbowL, 0.75, 0.035);
          sl(M.shoulderR, M.elbowR, 0.5, 0.03);
          // kilt, longer over a second layer
          skirt(s, M, [[1.09, 0.15, 0.13], [0.98, 0.185, 0.165], [0.82, 0.21, 0.2, 0, 0.02], [0.66, 0.245, 0.23, -0.01, 0.03]], { folds: 12, amp: 0.05, hem: 0.03, thick: 0.045 });
          s.ring(w(0, 1.085, 0), 0.215, 0.025, sub(M.chest, M.pelvis), { k: 0.01 });
          // sandals laced to a mask below the knee
          for (const [K, F] of [[M.kneeR, M.footR], [M.kneeL, M.footL]]) {
            const d = norm(sub(F, K)), f = norm(cross(cross(d, [0.15, 0, 1]), d));
            const q = (t: number, o: number, x = 0): V3 => add(add(lerp(K, F, t), mul(f, o)), mul(cross(d, f), x));
            s.ring(q(0.14, 0), 0.098, 0.026, d, { k: 0.01 });
            s.ell(q(0.14, 0.105), [0.05, 0.06, 0.04], { k: 0.01 });
            for (const x of [-1, 1]) { s.ball(q(0.12, 0.14, x * 0.02), 0.012, { k: 0.004, cut: true }); s.ball(q(0.13, 0.085, x * 0.065), 0.03, { k: 0.01 }); }
            s.tube([q(0.22, 0.095), q(0.55, 0.09), q(0.95, 0.075)], [0.02, 0.026, 0.02], { k: 0.01 });
            for (const t of [0.4, 0.62, 0.84]) s.ring(q(t, 0), 0.088 - t * 0.028, 0.014, d, { k: 0.006 });
          }
          // mantle: wound round the raised arm and blown out behind the shoulder
          cloth([
            [w(0.05, 1.53, -0.1), add(M.shoulderR, [0.02, 0.15, -0.05]), add(lerp(M.shoulderR, M.elbowR, 0.75), [-0.06, 0.12, -0.05]), [-0.92, 4.62, -0.05], [-1.12, 4.56, 0.08]],
            [w(-0.02, 1.47, 0.12), add(M.shoulderR, [-0.02, 0.0, 0.16]), add(lerp(M.shoulderR, M.elbowR, 0.6), [-0.08, -0.05, 0.14]), [-0.88, 4.38, 0.2], [-1.16, 4.36, 0.02]],
            [w(-0.1, 1.33, 0.13), add(M.shoulderR, [-0.07, -0.18, 0.14]), [-0.56, 4.18, 0.18], [-0.84, 4.16, 0.08], [-1.06, 4.26, -0.06]],
            [w(-0.2, 1.24, -0.02), add(M.shoulderR, [-0.1, -0.26, -0.05]), [-0.5, 4.08, -0.04], [-0.72, 4.12, -0.08], [-0.9, 4.28, -0.1]],
          ], { folds: 6, amp: 0.05, top: 0.8, seed: 4 });
          // its long end swirling out on the other side
          cloth([
            [w(0.1, 1.4, -0.14), [0.5, 4.2, -0.16], [0.72, 4.12, -0.04], [0.92, 4.2, -0.1], [1.12, 4.22, 0.04]],
            [w(0.12, 1.2, -0.16), [0.48, 3.92, -0.08], [0.72, 3.86, -0.2], [0.92, 3.9, -0.02], [1.12, 3.88, -0.06]],
            [w(0.12, 1.02, -0.16), [0.44, 3.64, -0.12], [0.64, 3.58, -0.02], [0.84, 3.6, -0.14], [0.98, 3.62, -0.04]],
            [w(0.12, 0.85, -0.14), [0.4, 3.36, -0.1], [0.55, 3.34, -0.14], [0.7, 3.38, -0.04], [0.82, 3.42, -0.1]],
          ], { folds: 7, amp: 0.07, top: 1, seed: 9 });
          // and falling behind the legs onto Lucifer, a corner flung out at the bottom
          cloth([
            [[-0.22, 3.75, -0.08], [-0.1, 3.72, -0.24], [0.15, 3.7, -0.28], [0.36, 3.68, -0.12]],
            [[-0.42, 3.2, -0.04], [-0.2, 3.2, -0.22], [0.1, 3.15, -0.26], [0.36, 3.12, -0.16]],
            [[-0.36, 2.85, 0.0], [-0.16, 2.86, -0.16], [0.16, 2.86, -0.22], [0.5, 2.9, -0.1]],
            [[-0.2, 2.52, 0.02], [0.04, 2.5, -0.16], [0.4, 2.62, -0.2], [0.8, 2.92, 0.02]],
          ], { folds: 7, amp: 0.07, seed: 6 });
          cloth([
            [[0.3, 3.08, -0.1], [0.56, 3.12, 0.04], [0.76, 3.04, -0.08], [0.92, 3.14, 0.06]],
            [[0.32, 2.74, -0.12], [0.54, 2.76, 0.0], [0.72, 2.74, -0.1], [0.92, 2.82, 0.06]],
          ], { folds: 4, amp: 0.05, top: 1 });
          // wings
          s.detail(() => {
            plumes(s, [w(-0.07, 1.42, -0.12), [-0.24, 4.95, -0.34], [-0.42, 5.36, -0.46], [-0.72, 5.32, -0.66], [-1.02, 5.02, -0.86]], [-0.3, -1, -0.1], [-0.45, -0.85, -0.35], 0.74, { n: 11 });
            plumes(s, [w(0.1, 1.42, -0.12), [0.5, 4.8, -0.3], [0.86, 5.0, -0.4], [1.2, 4.76, -0.42], [1.58, 4.24, -0.4]], [-0.12, -1, 0.05], [0.72, -0.7, 0], 0.74, { n: 12 });
          }, 0.021, 0.8);
          // flaming sword
          s.detail(() => {
            const g = M.gripR;
            const d = norm([-0.82, -0.2, 0.5]);
            const u: V3 = norm(cross(d, [0.5, 0, 0.8]));
            const at = (t: number, x: number): V3 => add(g, add(mul(d, t), mul(u, x)));
            s.limb(at(-0.13, 0), at(0.13, 0), 0.02, 0.022, { m: G });
            s.ball(at(-0.16, 0), 0.035, { m: G });
            s.tube([at(0.12, -0.17), at(0.14, 0), at(0.12, 0.17)], [0.018, 0.028, 0.018], { m: G });
            s.tube(Array.from({ length: 13 }, (_, i) => at(0.15 + i * 0.058, (i % 2 ? 1 : -1) * 0.012)), Array.from({ length: 13 }, (_, i) => 0.05 - i * 0.0035), { m: G, k: 0.01 });
            for (let i = 0; i < 9; i++) { const x = i % 2 ? 1 : -1; s.tube([at(0.18 + i * 0.07, x * 0.03), at(0.24 + i * 0.07, x * (0.085 - i * 0.005)), at(0.31 + i * 0.07, x * (0.07 - i * 0.004))], [0.026, 0.02, 0.006], { m: G, k: 0.008 }); }
          }, 0.016, 0.7);
        }, 0.032);
        // round gilt shield, fluted, held slanting down toward the fallen angel
        s.piece(() => {
          const c: V3 = [-0.14, 3.84, 0.68], n = norm([0.46, -0.6, 0.6]);
          const x = norm(cross([0, 1, 0], n)), y = cross(n, x);
          const at = (r: number, a: number, h: number): V3 => add(c, add(add(mul(x, Math.cos(a) * r), mul(y, Math.sin(a) * r)), mul(n, h)));
          s.ell(c, [0.4, 0.4, 0.05], { m: G, basis: [x, y, n] });
          s.ring(c, 0.39, 0.02, n, { m: G, k: 0.01 });
          for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832; s.tube([at(0.17, a, 0.05), at(0.27, a, 0.045), at(0.37, a, 0.018)], [0.012, 0.02, 0.024], { m: G, k: 0.006 }); }
          // QUIS UT DEUS as raised strokes
          for (const [v, k] of [[0.09, 4], [0, 2], [-0.09, 4]]) for (let i = 0; i < k; i++) {
            const u = (i - (k - 1) / 2) * 0.062;
            const q = (a: number, b: number): V3 => add(c, add(add(mul(x, u + a), mul(y, v + b)), mul(n, 0.056)));
            s.limb(q(-0.016, -0.026), q(-0.016, 0.026), 0.008, 0.008, { m: G, k: 0.002 });
            s.limb(q(-0.016, i % 2 ? 0.026 : -0.026), q(0.018, i % 2 ? 0.026 : -0.026), 0.008, 0.008, { m: G, k: 0.002 });
          }
        }, 0.018);
        // Lucifer's scalloped bat wings, one flat on the ridge, one fanned out below his head
        const fan = (root: V3, tips: V3[], n: V3) => s.piece(() => {
          const e = spline(tips, 3);
          const mid = e.map((t, i) => add(lerp(root, t, 0.55), mul(n, 0.03 * Math.sin((i / (e.length - 1)) * Math.PI))));
          const edge = e.map((t, i) => (i % 3 ? add(lerp(root, t, i % 3 ? 0.9 : 1), mul(n, 0.012)) : t));
          s.sheet([e.map((t) => lerp(root, t, 0.12)), mid, edge], 0.035);
          for (let i = 0; i < e.length; i += 3) s.tube([root, add(mid[i], mul(n, 0.02)), e[i]], [0.045, 0.034, 0.016], { k: 0.012 });
          for (let i = 1; i < e.length; i += 3) s.tube([lerp(root, e[i], 0.4), add(mid[i], mul(n, 0.012)), lerp(root, e[i], 0.88)], [0.008, 0.016, 0.008], { k: 0.012 });
          s.ball(root, 0.08, { k: 0.04 });
        }, 0.024);
        fan([0.5, 1.84, 0.12], [[1.0, 2.06, -0.2], [1.26, 2.02, -0.1], [1.46, 1.9, 0.02], [1.5, 1.72, 0.14], [1.42, 1.56, 0.24], [1.26, 1.42, 0.32], [1.05, 1.4, 0.36]], norm([0.1, 0.5, 0.85]));
        fan([0.35, 1.92, 0.62], [[-1.1, 1.84, 0.62], [-0.98, 1.8, 0.8], [-0.75, 1.78, 0.96], [-0.46, 1.77, 1.08], [-0.12, 1.78, 1.14], [0.22, 1.8, 1.12]], [0, 1, 0.12]);
        s.piece(() => s.tube([[0.35, 1.92, 0.62], [0.52, 1.95, 0.4], [0.5, 1.84, 0.12]], 0.09), 0.03);
      });
      // iron stay from the roof to the back of the group
      s.piece(() => s.limb([0.05, 2.85, -0.3], [0.05, 1.1, -1.35], 0.022, 0.022, { m: 'iron', k: 0.002 }), 0.02);

      // the archangels on their plinths at the corners
      for (const x of [-3.5, 3.5]) s.stack([{ w: 0.98, d: 0.98, h: 0.08 }, { w: 0.9, d: 0.9, h: 0.37 }], 0, x, -0.7);
      const y0 = 0.45;
      s.at({ pos: [-3.5, y0, -0.7], ry: 12, scale: 1.06 }, () => s.piece(() => {
        s.slab([0, 0.03, 0], [0.6, 0.06, 0.52], 0.02);
        const j = pose(s, [0.02, 1.0, 0], [0.06, 1, 0], [0, 0, 1], 1, {
          female: true, dress: 'nude', hair: 'wavy', locks: { part: 0.4 }, headScale: 1.04, side: 5, head: { yaw: -14, pitch: 18, tilt: -6 },
          footL: [0.13, 0.13, 0.1], footR: [-0.12, 0.14, -0.06], kneeR: [-0.05, 0, 1], toes: 16,
          handR: [-0.27, 0.86, 0.2], elbowR: [-1, -0.2, -0.2], fistR: true,
          handL: [0.6, 1.24, 0.22], elbowL: [0.4, -1, -0.1], palmL: { palm: [0, 1, 0.3], dir: [0.95, 0.1, 0.25], curl: 0.3, spread: 0.5 },
        });
        const c = (r: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, r, { thick: 0.034, amp: 0.03, top: 0.4, hem: 0.02, ...o });
        // skirt clinging to the forward leg, trailing at the right
        skirt(s, j, [[1.2, 0.15, 0.12], [1.02, 0.175, 0.15], [0.72, 0.19, 0.18, -0.01, 0.02], [0.4, 0.2, 0.19, -0.03, 0.01], [0.09, 0.29, 0.24, -0.08, -0.02]], { folds: 14, amp: 0.035, top: 0.25, thick: 0.036, hem: 0.03, fall: 0.4 });
        // bodice slipped off the right shoulder, gathered in a knot, and a pointed overfall
        c([[[0.18, 1.5, 0.02], [0.1, 1.45, 0.12], [0.0, 1.34, 0.17], [-0.1, 1.27, 0.14], [-0.17, 1.24, 0.03]], [[0.2, 1.32, 0.06], [0.1, 1.3, 0.18], [0.0, 1.25, 0.18], [-0.1, 1.2, 0.14], [-0.17, 1.18, 0.02]], [[0.17, 1.14, 0.05], [0.08, 1.14, 0.15], [0, 1.14, 0.16], [-0.1, 1.13, 0.13], [-0.16, 1.13, 0.02]]], { folds: 6, amp: 0.025, top: 0.8 });
        for (let i = 0; i < 9; i++) s.ell([-0.02 + Math.cos(i * 0.7) * 0.05, 1.27 + Math.sin(i * 0.7) * 0.04, 0.195], [0.032, 0.018, 0.02], { rz: i * 40, k: 0.008 });
        c([[[-0.17, 1.16, 0.06], [-0.05, 1.18, 0.16], [0.08, 1.18, 0.16], [0.19, 1.16, 0.05]], [[-0.19, 1.06, 0.08], [-0.05, 1.0, 0.18], [0.08, 0.98, 0.18], [0.21, 1.06, 0.06]], [[-0.2, 1.0, 0.08], [-0.03, 0.88, 0.2], [0.1, 0.84, 0.2], [0.23, 1.0, 0.06]]], { folds: 5, amp: 0.02 });
        // mantle hanging from the right hand
        c([[[-0.24, 0.96, 0.24], [-0.31, 0.9, 0.18], [-0.27, 0.95, 0.04], [-0.16, 1.05, -0.12]], [[-0.24, 0.7, 0.18], [-0.36, 0.66, 0.12], [-0.34, 0.68, -0.04], [-0.18, 0.7, -0.16]], [[-0.22, 0.36, 0.14], [-0.36, 0.3, 0.1], [-0.38, 0.28, -0.08], [-0.2, 0.3, -0.2]], [[-0.24, 0.1, 0.1], [-0.36, 0.1, 0.05], [-0.4, 0.08, -0.12], [-0.22, 0.08, -0.22]]], { folds: 6, amp: 0.04 });
        s.detail(() => {
          plumes(s, [[-0.05, 1.42, -0.12], [-0.34, 1.6, -0.22], [-0.56, 1.66, -0.3], [-0.7, 1.4, -0.34], [-0.66, 0.92, -0.34]], [0.25, -1, 0], [0.2, -1, 0], 0.44, { n: 11 });
          plumes(s, [[0.07, 1.42, -0.12], [0.24, 1.62, -0.26], [0.36, 1.72, -0.36], [0.5, 1.5, -0.46], [0.5, 1.08, -0.5]], [-0.15, -1, 0], [-0.1, -1, 0], 0.44, { n: 10 });
        }, 0.021, 0.8);
      }, 0.027));
      s.at({ pos: [3.5, y0, -0.7], ry: -8, scale: 1.06 }, () => s.piece(() => {
        s.slab([0.08, 0.03, 0.02], [0.72, 0.06, 0.56], 0.02);
        const j = pose(s, [-0.06, 1.0, 0], [0.02, 1, 0.03], [0.12, 0, 1], 1, {
          female: true, girth: 1.02, dress: 'nude', hair: 'wavy', headScale: 1.05, side: 3, head: { yaw: 26, pitch: 16, tilt: 6 },
          footL: [0.1, 0.13, 0.12], footR: [-0.16, 0.14, 0.0], kneeL: [0.1, 0, 1], toes: 14,
          handR: [-0.46, 1.68, 0.16], elbowR: [-0.6, -1, 0.2], palmR: { palm: [0.4, 0.1, 1], dir: [0, 1, 0.05], curl: 0.75, spread: 0.2 },
          handL: [0.44, 1.1, 0.24], elbowL: [1, 0.2, -0.1], palmL: { palm: [0.05, -1, 0], dir: [0.8, -0.25, 0.3], curl: 0.5, spread: 0.5 },
        });
        // forefinger pointing up
        s.detail(() => s.tube([add(j.handR, [-0.01, 0.08, 0.0]), add(j.handR, [-0.012, 0.14, 0.005]), add(j.handR, [-0.012, 0.19, 0.0])], [0.014, 0.012, 0.009], { k: 0.004 }), 0.014);
        const c = (r: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, r, { thick: 0.034, amp: 0.03, top: 0.4, hem: 0.02, ...o });
        skirt(s, j, [[1.12, 0.15, 0.13], [0.98, 0.18, 0.16], [0.66, 0.21, 0.2, 0, 0.03], [0.36, 0.23, 0.22, 0, 0.04], [0.1, 0.26, 0.25, 0, 0.03]], { folds: 13, amp: 0.045, thick: 0.036, hem: 0.03, fall: 0.5 });
        // short girt tunic with crossed neckline and its overfall
        skirt(s, j, [[1.48, 0.12, 0.09], [1.4, 0.18, 0.13], [1.28, 0.175, 0.155], [1.15, 0.155, 0.13]], { folds: 12, amp: 0.02, top: 0.4 });
        skirt(s, j, [[1.16, 0.15, 0.125], [1.08, 0.185, 0.165], [0.96, 0.2, 0.19, 0, 0.01], [0.86, 0.205, 0.195, 0, 0.02]], { folds: 13, amp: 0.04, hem: 0.035 });
        s.ring(j.W(0, 1.155, 0), 0.146, 0.018, [0, 1, 0], { k: 0.006 });
        for (const sx of [-1, 1]) s.tube([j.W(sx * 0.12, 1.5, 0.02), j.W(sx * 0.07, 1.42, 0.13), j.W(-sx * 0.02, 1.28, 0.185), j.W(-sx * 0.1, 1.19, 0.15)], [0.024, 0.026, 0.024, 0.018], { k: 0.01, folds: { n: 4, amp: 0.004 } });
        // mantle blown back at the right hip and hanging behind
        c([[[-0.14, 1.44, -0.12], [-0.24, 1.36, -0.12], [-0.3, 1.24, -0.06]], [[-0.18, 1.1, -0.16], [-0.32, 1.06, -0.12], [-0.42, 1.0, -0.04]], [[-0.2, 0.78, -0.16], [-0.36, 0.78, -0.1], [-0.5, 0.8, 0.0]]], { folds: 5, amp: 0.045 });
        c([[[0.2, 1.4, -0.1], [0.08, 1.44, -0.16], [-0.12, 1.42, -0.15]], [[0.28, 0.9, -0.12], [0.08, 0.9, -0.2], [-0.16, 0.9, -0.2]], [[0.28, 0.12, -0.16], [0.08, 0.1, -0.26], [-0.2, 0.12, -0.24]]], { folds: 6, amp: 0.04 });
        s.detail(() => {
          plumes(s, [[-0.1, 1.42, -0.12], [-0.38, 1.62, -0.24], [-0.6, 1.66, -0.3], [-0.76, 1.32, -0.34], [-0.72, 0.8, -0.34]], [0.2, -1, 0], [0.16, -1, 0], 0.44, { n: 11 });
          plumes(s, [[0.05, 1.42, -0.12], [0.24, 1.6, -0.26], [0.4, 1.7, -0.34], [0.52, 1.46, -0.4], [0.5, 1.1, -0.42]], [-0.15, -1, 0], [-0.1, -1, 0], 0.44, { n: 10 });
        }, 0.021, 0.8);
        // Tobias at his side, looking up
        const b = pose(s, [0.44, 0.56, 0.18], [-0.05, 1, 0], [-0.75, 0, 0.75], 0.72, {
          child: true, dress: 'nude', hair: 'curly', head: { pitch: -28, yaw: 10 }, footL: [0.5, 0.11, 0.26], footR: [0.4, 0.11, 0.12],
          handR: [0.14, 0.88, 0.28], elbowR: [0, -1, 0.4], handL: [0.2, 0.74, 0.36], elbowL: [0.6, -1, 0.6],
        });
        c([[b.W(-0.17, 0.78, 0.05), b.W(0, 0.76, 0.16), b.W(0.17, 0.78, 0.05), b.W(0.12, 0.78, -0.14)], [b.W(-0.2, 0.6, 0.06), b.W(0, 0.55, 0.2), b.W(0.2, 0.62, 0.06), b.W(0.2, 0.66, -0.2)]], { folds: 5, amp: 0.03 });
      }, 0.027));
    },
  },
  {
    id: 'gutenberg',
    name: 'Gutenberg-Denkmal',
    place: 'Lugeck',
    artist: 'Hans Bitterlich, Max Fabiani',
    year: '1900',
    about: 'The printer rests his hand on part of his press. The relief below, with its crouching man and rising sun, is an allegory of dawn: “Post nubila Phoebus”.',
    x: 366.6,
    z: -410.6,
    facing: 302,
    photo: 'gutenberg',
    clear: 4,
    build: (s) => {
      const st = '#cbc8b6', gr = '#a89c86', cut = '#99957f';
      s.nearTris = 95000;
      s.farTris = 13000;
      s.headFocus = 3;
      // plan with a gently bowed front
      const plan = (w: number, d: number, b: number): Array<[number, number]> => [[-w / 2, -d / 2], [w / 2, -d / 2], ...range(1, -1, 10).map((t): [number, number] => [(t * w) / 2, d / 2 + b * (1 - t * t)])];
      let y = 0;
      const lay = (rows: Array<[number, number, number, string, number?, number?]>) => { for (const [w, d, h, m, w2, d2] of rows) { const b = w > 3 ? 0.12 : 0.035; s.frustum(plan(w, d, b), plan(w2 ?? w, d2 ?? d, b), y, y + h, m); y += h; } };
      lay([
        [5.0, 4.7, 0.14, gr], [4.5, 4.25, 0.24, gr], [4.5, 4.25, 0.04, gr, 4.43, 4.18], [4.0, 3.75, 0.56, gr], [4.0, 3.75, 0.06, gr, 3.85, 3.6],
        [2.1, 1.94, 0.26, st], [2.1, 1.94, 0.03, st, 2.04, 1.88], [2.0, 1.84, 0.04, st, 1.93, 1.77], [1.93, 1.77, 0.05, st, 1.84, 1.68], [1.84, 1.68, 0.08, st, 1.77, 1.61], [1.77, 1.61, 0.12, st, 1.73, 1.58], [1.73, 1.58, 0.08, st, 1.8, 1.65],
        [1.88, 1.74, 0.03, st, 1.96, 1.82], [1.96, 1.82, 0.08, st], [1.96, 1.82, 0.04, st, 1.86, 1.72], [1.72, 1.58, 0.1, st],
        [1.7, 1.56, 0.05, st, 1.62, 1.48], [1.62, 1.48, 0.07, st, 1.55, 1.41], [1.55, 1.41, 0.14, st, 1.5, 1.36], [1.5, 1.36, 1.24, st, 1.38, 1.24], [1.38, 1.24, 0.02, st, 1.33, 1.2],
        [1.2, 1.1, 0.1, st], [1.2, 1.1, 0.03, st, 1.12, 1.03], [1.06, 1.0, 0.4, st, 1.02, 0.97], [1.0, 0.98, 0.15, 'bronzeGreen', 0.97, 0.95],
      ]);
      const top = y, by = top - 0.15 - 0.53 - 1.26, ty = top - 0.15 - 0.23;
      // name tablet bulging under an oak garland
      const tab = (w: number, z: number): Array<[number, number]> => [[-w, 0.4], [w, 0.4], ...range(1, -1, 10).map((t): [number, number] => [t * w, z - 0.09 * t * t])];
      s.frustum(tab(0.42, 0.62), tab(0.41, 0.61), ty - 0.17, ty + 0.11, st);
      letter(s, 'GUTENBERG', [0, ty - 0.035, 0.617], 0.105, 0.62, cut, { face: 'sans', depth: 0.018, bend: 0.98, fat: -0.02 });
      s.piece(() => {
        const zz = (x: number) => 0.615 - 0.5 * x * x;
        const leaf = (x: number, yy: number, L: number, d: number, i: number) => lobedLeaf(s, [x, yy, zz(x) + 0.01 + 0.012 * (i % 2)], L, d, '#d2cfbe', 0.3);
        for (let i = 0; i < 17; i++) { const t = i / 8 - 1, x = t * 0.43; leaf(x, ty + 0.15 - 0.1 * t ** 4, 0.115, (t < 0 ? -1 : 1) * 85 + (i % 2 ? 48 : -48), i); }
        for (const f of [-1, 1]) for (let i = 0; i < 8; i++) leaf(f * (0.47 - 0.012 * i), ty + 0.09 - i * 0.034, 0.12, f * (i % 2 ? 105 : 195) , i);
        for (let i = 0; i < 9; i++) { const t = i / 4 - 1; s.ell([t * 0.4, ty + 0.13 - 0.07 * t ** 4, zz(t * 0.4) + 0.04], [0.016, 0.022, 0.016], { m: '#d2cfbe', k: 0.004 }); }
      }, 0.0125);

      // relief on the shaft: man bent on the ground before the rising sun, his wing-shaped torch behind him
      const R = '#d3d0bf';
      const zf = (yy: number) => 0.715 - (0.06 * (yy - by)) / 1.24;
      letter(s, 'POST NVBILA PHOEBVS', [0.27, by + 1.15, zf(by + 1.15) + 0.018], 0.062, -0.82, cut, { face: 'sans', depth: 0.012 });
      s.tone = R;
      const P = (px: number, py: number, z: number): V3 => [(px - 872) * 0.0039, by + (926 - py) * 0.0045, z];
      pressed(s, [0, 0, 0.7], 0.25, (t) => {
        t.piece(() => {
          pose(t, P(770, 885, 0.05), [0.12, 1, 0.1], [1, 0, 0.35], 1.12, { dress: 'nude', hair: 'curly', muscle: 1.2, lean: 34, head: { pitch: 26 }, handR: P(850, 838, 0.28), elbowR: [0.2, -1, 0.5], handL: P(935, 846, 0.1), elbowL: [0.4, -0.6, 0], footR: P(1030, 912, 0.2), kneeR: [0.2, 1, 0.4], footL: P(1040, 915, 0.02), kneeL: [0, 1, 0] });
          drape(t, [
            [P(738, 876, 0.18), P(790, 884, 0.3), P(850, 872, 0.32), P(910, 872, 0.28), P(965, 888, 0.2)],
            [P(715, 900, 0.22), P(790, 902, 0.42), P(860, 895, 0.44), P(930, 893, 0.38), P(990, 905, 0.26)],
            [P(705, 925, 0.16), P(780, 930, 0.36), P(860, 928, 0.4), P(940, 924, 0.34), P(1010, 924, 0.2)],
          ], { folds: 8, amp: 0.09, thick: 0.06, top: 0.7 });
          t.tube([P(780, 880, 0.3), P(880, 846, 0.42), P(945, 866, 0.36), P(1015, 903, 0.26)], [0.13, 0.12, 0.09, 0.055], { k: 0.05, folds: { n: 5, amp: 0.016 } });
          t.tube([P(1010, 906, 0.26), P(1030, 908, 0.28), P(1046, 890, 0.28)], [0.05, 0.05, 0.03], { k: 0.02 });
          t.tube([P(745, 688, 0), P(790, 716, 0.02), P(900, 800, 0.05), P(985, 868, 0.12)], [0.02, 0.022, 0.024, 0.03], { k: 0.004 });
          for (let i = 0; i < 4; i++) t.tube([P(790 - i * 6, 716, 0.01), P(766 - i * 7, 700 - i * 3, 0.01), P(742 - i * 4, 682 + i * 7, 0)], [0.012, 0.018, 0.005], { k: 0.004 });
        }, 0.018);
        t.piece(() => {
          // sun with its rays, earth below
          t.ell(P(965, 868, 0), [0.12, 0.11, 0.1], { k: 0.01 });
          for (let i = 0; i < 13; i++) { const a = 0.05 + i * 0.25; t.limb(add(P(965, 868, 0), [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0]), add(P(965, 868, 0), [Math.cos(a) * (0.27 + 0.08 * (i % 2)), Math.sin(a) * (0.27 + 0.08 * (i % 2)), 0]), 0.022, 0.012, { k: 0.004 }); }
          t.tube([P(700, 930, 0), P(800, 936, 0.05), P(930, 934, 0.05), P(1070, 928, 0)], [0.05, 0.07, 0.07, 0.05], { k: 0.02 });
          for (let i = 0; i < 9; i++) t.tube([P(925 + i * 11, 895, 0.1), P(920 + i * 12, 862 - 10 * (i % 3), 0.14), P(908 + i * 16, 838 - 10 * (i % 2), 0.1)], [0.012, 0.022, 0.006], { k: 0.004 });
        }, 0.016);
      }, 0.004);

      // Gutenberg in his long furred coat, one hand on his hip, the other on a part of his press
      s.tone = 'bronze';
      const K = 1.45, at = (x: number, yy: number, z: number): V3 => [x * K, top + yy * K, z * K];
      const face = (b: ReturnType<typeof pose>, x: number, yy: number, up: number) => onto(s, b.W(x, yy, 0.12), sub(b.W(0, 1, 1), b.W(0, 1, 0)), up);
      s.piece(() => {
        const j = pose(s, at(-0.03, 0.96, -0.02), [0.02, 1, -0.02], [-0.05, 0, 1], K, {
          dress: 'robe', hem: 0.24, hair: 'long', beard: 'long', girth: 1.12, age: 0.6, side: -3, headScale: 1.04, head: { pitch: 8, yaw: -4 }, locks: { ends: -0.12 },
          footL: at(0.05, 0.08, 0.21), footR: at(-0.13, 0.08, -0.02), toes: 14,
          handR: at(-0.24, 1.1, 0.14), elbowR: [-1, 0.2, -0.25], palmR: { palm: [1, 0, -0.2], dir: [0.5, -0.3, 0.6], curl: 0.8 }, handL: at(0.32, 0.93, 0.24), elbowL: [1, -0.1, -0.35], palmL: { palm: [0, -1, 0], dir: [0, -0.35, 1], curl: 0.55, spread: 0.4 },
        });
        const w = j.W;
        // coat: back and sides, then the left front, the right front lapping over it
        const o = { thick: 0.038, amp: 0.034, top: 0.3, hem: 0.03 };
        drape(s, [
          [w(-0.16, 1.44, 0.04), w(-0.12, 1.5, -0.09), w(0.0, 1.52, -0.12), w(0.12, 1.5, -0.09), w(0.17, 1.44, 0.04)],
          [w(-0.23, 1.1, 0.05), w(-0.18, 1.08, -0.16), w(0.0, 1.08, -0.2), w(0.18, 1.08, -0.16), w(0.24, 1.1, 0.05)],
          [w(-0.28, 0.65, 0.06), w(-0.22, 0.62, -0.19), w(0.0, 0.62, -0.24), w(0.22, 0.62, -0.19), w(0.28, 0.65, 0.06)],
          [w(-0.34, 0.2, 0.05), w(-0.26, 0.18, -0.22), w(0.0, 0.18, -0.28), w(0.24, 0.2, -0.2), w(0.29, 0.22, 0.05)],
        ], { ...o, folds: 11 });
        drape(s, [
          [w(0.17, 1.45, 0.05), w(0.12, 1.44, 0.12), w(0.05, 1.36, 0.17)],
          [w(0.24, 1.08, 0.08), w(0.14, 1.04, 0.2), w(0.02, 1.02, 0.21)],
          [w(0.28, 0.62, 0.08), w(0.16, 0.6, 0.23), w(0.03, 0.6, 0.25)],
          [w(0.29, 0.22, 0.06), w(0.18, 0.24, 0.23), w(0.05, 0.27, 0.27)],
        ], { ...o, folds: 6, seed: 3 });
        drape(s, [
          [w(-0.17, 1.45, 0.05), w(-0.1, 1.45, 0.13), w(0.0, 1.32, 0.185)],
          [w(-0.23, 1.08, 0.08), w(-0.12, 1.04, 0.2), w(0.05, 1.0, 0.225)],
          [w(-0.28, 0.62, 0.08), w(-0.13, 0.6, 0.24), w(0.05, 0.6, 0.265)],
          [w(-0.34, 0.18, 0.06), w(-0.16, 0.2, 0.25), w(0.03, 0.24, 0.29)],
        ], { ...o, folds: 7, seed: 5 });
        // wide sleeves: the right one hanging from the bent arm
        const sleeve = (a: V3, e: V3, hd: V3, drop: V3) => {
          s.limb(lerpV(a, e, 0.1), e, 0.12 * K * 0.8, 0.13 * K * 0.8, { k: 0.05, folds: { n: 6, amp: 0.016 } });
          const c = lerpV(e, hd, 0.6);
          drape(s, [[add(e, [0, 0.12, -0.08]), add(e, [0, 0.13, 0.08]), add(c, [0, 0.09, 0.06])], [add(e, mul(drop, 0.5)), add(e, add(mul(drop, 0.5), [0, 0, 0.14])), add(c, add(mul(drop, 0.45), [0, 0.02, 0.06]))], [add(e, add(drop, [0, 0, 0.02])), add(e, add(drop, [0, -0.02, 0.1])), add(lerpV(e, c, 0.5), add(drop, [0, 0.12, 0.08]))]], { folds: 5, amp: 0.05, thick: 0.07, top: 0.5 });
        };
        const lerpV = (a: V3, b: V3, t: number): V3 => add(mul(a, 1 - t), mul(b, t));
        sleeve(j.shoulderR, j.elbowR, j.handR, [-0.02, -0.46, -0.04]);
        sleeve(j.shoulderL, j.elbowL, j.handL, [0.05, -0.42, -0.1]);
        // fur collar running down the lapped edge
        const edge = (l: Array<[number, number]>, r: number) => s.tube(l.map(([x, yy]) => face(j, x, yy, 0.012)), l.map((_, i) => r * (1 - 0.5 * (i / l.length))), { k: 0.012, squash: [[0, 0, 1], 0.6] });
        edge([[-0.1, 1.5], [-0.09, 1.42], [-0.02, 1.28], [0.05, 1.12], [0.07, 0.95], [0.06, 0.75], [0.05, 0.5], [0.04, 0.3]], 0.062);
        edge([[0.11, 1.5], [0.11, 1.42], [0.07, 1.3], [0.05, 1.22]], 0.058);
        // beard parting into long strands
        for (const f of [-1, 0, 1]) strands(s, add(j.head, [f * 0.045, -0.12 * K, 0.08 * K]), face(j, f * 0.05 + 0.005, 1.27 - 0.03 * (f === 0 ? 1 : 0), 0.02), 0.05, 7, 0.017, undefined, 0.35);
        // beret drawn into a pleated band
        const H = (x: number, yy: number, z: number): V3 => add(j.head, [x * K, yy * K, z * K]);
        s.ell(H(-0.005, 0.135, -0.005), [0.165 * K * 0.86, 0.05 * K, 0.17 * K * 0.86], { k: 0.01, rz: 5, rx: -4 });
        for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832; s.limb(H(Math.sin(a) * 0.1, 0.088, Math.cos(a) * 0.115), H(Math.sin(a) * 0.128, 0.128, Math.cos(a) * 0.137), 0.02, 0.022, { k: 0.008 }); }
        for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832; s.limb(H(Math.sin(a) * 0.03, 0.182, Math.cos(a) * 0.03), H(Math.sin(a) * 0.11, 0.165, Math.cos(a) * 0.115), 0.01, 0.016, { k: 0.02 }); }
        // boots
        for (const [f, d] of [[j.footL, [0.1, 0, 1]], [j.footR, [-0.35, 0, 1]]] as Array<[V3, V3]>) { const n = norm(d); s.ell(add(f, add(mul(n, 0.1), [0, -0.045, 0])), [0.075, 0.055, 0.15], { k: 0.02, ry: (Math.atan2(n[0], n[2]) * 180) / Math.PI }); s.tube([add(f, [0, 0.0, 0]), add(f, [0, 0.16, -0.02]), add(f, [0, 0.34, -0.03])], [0.085, 0.09, 0.1], { k: 0.02, folds: { n: 5, amp: 0.01 } }); }
      }, 0.029);
      s.piece(() => {
        // press: timber cheek leaning back, crosspiece and the bent bar under his hand
        s.slab(at(0.3, 0.24, -0.02), [0.26, 0.7, 0.62], 0.025, { rx: -3 });
        s.slab(at(0.31, 0.06, -0.04), [0.36, 0.18, 0.78], 0.02, { k: 0.01 });
        s.slab(at(0.3, 0.485, 0.02), [0.3, 0.06, 0.5], 0.02, { k: 0.01 });
        s.slab(at(0.28, 0.53, 0.08), [0.09, 0.09, 0.24], 0.012, { k: 0.008 });
        s.tube([at(0.31, 0.52, 0.0), at(0.36, 0.62, 0.05), at(0.35, 0.74, 0.12), at(0.32, 0.86, 0.2)], [0.055, 0.06, 0.055, 0.05], { k: 0.01, squash: [[1, 0, 0], 0.8] });
        s.slab(at(0.31, 0.76, 0.24), [0.13, 0.4, 0.07], 0.015, { rx: 14, k: 0.01 });
        s.at({ pos: at(0.392, 0.28, -0.02), ry: 90 }, () => { for (const yy of [-0.16, 0.0, 0.16]) s.slab([0, yy, 0.0], [0.5, 0.012, 0.03], 0.004, { cut: true, k: 0.004 }); });
      }, 0.026);
    },
  },
  {
    id: 'pestsaeule',
    preserveFar: true, // The small heads are closed components below the speck threshold.
    name: 'Pestsäule (Dreifaltigkeitssäule)',
    place: 'Graben',
    artist: 'Matthias Rauchmiller, Johann Bernhard Fischer von Erlach, Paul Strudel',
    year: '1687–1693',
    about: 'Vowed by Leopold I during the plague of 1679. Above the triangular base, where the emperor kneels in prayer and Faith casts the Plague into the abyss, nine angels and a swarm of putti climb a cloud pyramid to the gilded Holy Trinity.',
    x: -15.5,
    z: -290.4,
    // the Leopold side is the south-west face, parallel to the Graben
    facing: 224,
    photo: 'pestsaeule',
    clear: 9,
    build: (s) => {
      const ST = '#cfc5b4';
      const ST2 = '#c1b6a4';
      const STEP = '#b7b1a5';
      const DARK = '#2a2622';
      const G = 'gold';
      s.tone = ST;
      // The scanned necks overlap the shoulders. Keep Leopold’s own face, wig and crown.
      s.castHeads = true;
      s.nearTris = 182000;
      s.farTris = 38000;
      s.headFocus = 2;
      const FACES = [0, 120, 240];
      const CORNERS = [60, 180, 300];
      // ------------------------------------------------ steps, balustrade, bollards
      // Stadt Wien, FMZK 35_4, objects 4003635953/57/61 and 4006283605.
      // Three surveyed treads, then the recessed arc inside the parapet.
      // Coordinates in the local frame facing Leopold, relative to the core.
      const treads: P2[][] = [
        [[3.24,-5.25],[3.35,-2.83],[3.61,-2.1],[4.12,-1.49],[6.21,-0.21],[2.92,5.41],[0.87,4.16],[0.33,4.03],[0.06,4.01],[-0.5,4.05],[-0.77,4.11],[-2.82,5.33],[-6.30,-0.23],[-4.2,-1.51],[-3.65,-2.1],[-3.36,-2.85],[-3.25,-5.23]],
        [[2.97,-4.92],[3.05,-2.8],[3.19,-2.32],[3.41,-1.9],[3.70,-1.50],[3.99,-1.24],[5.79,-0.10],[2.79,5],[1.01,3.93],[0.54,3.79],[0.06,3.73],[-0.43,3.76],[-0.91,3.87],[-2.69,4.91],[-5.86,-0.09],[-4.11,-1.26],[-3.76,-1.57],[-3.46,-1.94],[-3.25,-2.37],[-3.13,-2.83],[-3.01,-4.91]],
        [[2.59,-4.63],[2.59,-3.43],[2.76,-2.55],[3.14,-1.76],[3.65,-1.14],[4.36,-0.61],[5.35,0.03],[2.68,4.56],[1.33,3.75],[0.86,3.58],[0.09,3.45],[-0.78,3.55],[-1.25,3.74],[-2.63,4.46],[-5.42,-0.01],[-4.43,-0.63],[-3.8,-1.1],[-3.23,-1.76],[-2.84,-2.55],[-2.66,-3.4],[-2.66,-4.59]],
      ];
      treads.forEach((step, i) => s.frustum(step, step, i * 0.16, (i + 1) * 0.16, STEP));
      const Y0 = 0.48;
      const bal = concavePlan(4.3, 2.3, 3.14, 12);
      for (let i = 0; i < bal.length; i++) {
        const [ax, az] = bal[i], [bx, bz] = bal[(i + 1) % bal.length];
        const angle = Math.atan2(az - bz, bx - ax) / RAD;
        const straight = i % 13 === 0;
        const pier = (x: number, z: number) => s.at({ pos: [x, Y0, z], ry: angle }, () => {
          s.stack([{ w: 0.54, d: 0.48, h: 0.19 }, { w: 0.44, d: 0.42, h: 0.89 }, { w: 0.55, d: 0.54, h: 0.14 }], 0);
        });
        for (const [h, w, d] of [[0.09, 0.47, 0.18], [1.03, 0.39, 0.12], [1.14, 0.5, 0.12]]) {
          beam(s, [ax, Y0 + h, az], [bx, Y0 + h, bz], w, d, h < 1 ? ST2 : ST);
        }
        if (straight) {
          pier(ax, az);
          pier((ax + bx) / 2, (az + bz) / 2);
          pier(bx, bz);
        } else if (i % 13 === 7) pier(ax, az);
        const count = straight ? 14 : 1;
        for (let k = 0; k < count; k++) {
          const t = straight ? (k + (k < 7 ? 1 : 2)) / 16 : 0.5;
          if (!straight && [1, 6, 7, 12].includes(i % 13)) continue;
          // A square plinth and abacus enclose each vase. The bulb sits
          // below the midpoint, with a projecting lip above the long neck.
          s.at({ pos: [ax + t * (bx - ax), 0, az + t * (bz - az)], ry: angle }, () => {
            for (const y of [0.713, 1.397]) s.block([0, y, 0], [0.228, 0.134, 0.228], ST);
            s.turned([
              [0.112, 0.777, -20], [0.115, 0.798, 20], [0.075, 0.818, 55],
              [0.064, 0.84, 0], [0.075, 0.859, -44], [0.114, 0.898, -39],
              [0.127, 0.939, 0], [0.121, 0.974, 25], [0.082, 1.041, 23],
              [0.061, 1.112, 8], [0.056, 1.179, -5], [0.067, 1.214, -36],
              [0.102, 1.237, -60], [0.108, 1.25, 0], [0.102, 1.263, 60],
              [0.083, 1.269, 50], [0.082, 1.282, -32], [0.113, 1.307, -38],
              [0.115, 1.335, 0],
            ], [
              [0.09, 0.777, 0], [0.066, 0.84, 0], [0.126, 0.938, 0],
              [0.065, 1.086, 18], [0.057, 1.19, -8], [0.107, 1.25, -22], [0.11, 1.334, 0],
            ]);
          });
        }
      }
      const posts: P2[] = [];
      for (const ca of CORNERS) {
        const [x, z] = dir2(ca);
        for (const [side, r] of [[-3.39, 5.52], [-1.13, 5.52], [1.13, 5.52], [3.39, 5.52], [3.47, 3.05], [4.37, 1.49]]) {
          posts.push([x * r + z * side, z * r - x * side]);
        }
      }
      posts.forEach(([x, z], i) => {
        s.at({ pos: [x, 0, z], ry: CORNERS[Math.floor(i / 6)] }, () => {
          const section = (w: number, c: number): P2[] => [
            [-w, -c], [-c, -w], [c, -w], [w, -c], [w, c], [c, w], [-c, w], [-w, c],
          ];
          const foot = section(0.158, 0.132), stem = section(0.146, 0.088);
          s.frustum(foot, foot, 0, 0.32, ST2);
          s.frustum(foot, stem, 0.32, 0.378, ST2);
          s.frustum(stem, stem, 0.378, 0.706, ST);
          s.turned([
            [0.11, 0.697, -70], [0.171, 0.706, -70], [0.181, 0.727, 0],
            [0.173, 0.743, 52], [0.104, 0.758, 60], [0.09, 0.777, 0],
            [0.107, 0.796, -55], [0.157, 0.835, -41], [0.185, 0.903, -8],
            [0.183, 0.982, 12], [0.144, 1.075, 33], [0.087, 1.136, 53], [0, 1.163, 90],
          ], [
            [0.171, 0.697, 0], [0.171, 0.737, 35], [0.097, 0.78, 0], [0.183, 0.9, -11],
            [0.159, 1.05, 24], [0.09, 1.135, 54], [0, 1.16, 90],
          ], ST, 20);
        });
        const [nx, nz] = posts[(i + 1) % posts.length];
        let prev: V3 = [x, 0.6, z];
        for (let k = 1; k <= 6; k++) {
          const t = k / 6;
          const cur: V3 = [x + (nx - x) * t, 0.6 - Math.sin(t * Math.PI) * 0.28, z + (nz - z) * t];
          beam(s, prev, cur, 0.04, 0.04, 'iron');
          prev = cur;
        }
      });

      // ------------------------------------------------ lower pedestal
      // FMZK 4003635975. A flat return under each coat of arms and a
      // recessed bay on each side. The mouldings follow the same curves.
      const lower = [2.71, 0.79, 1.53] as const;
      const base = concavePlan(...lower);
      for (const [lo, hi, bottom, top] of [
        [1.07, 1.07, Y0, 1.56], [1.07, 1.04, 1.56, 1.74], [1.04, 1, 1.74, 1.87],
        [1, 1, 1.87, 4.23], [1, 1.025, 4.23, 4.33], [1.025, 1.04, 4.33, 4.39],
        [1.04, 1.04, 4.39, 4.52], [1.04, 1.1, 4.52, 4.61], [1.1, 1.1, 4.61, 4.7],
      ]) s.frustum(scalePlan(base, lo), scalePlan(base, hi), bottom, top, ST);
      // ------------------------------------------------ reliefs: small figures crowding a ledge, a vision above
      const scene = (x: number, y: number, z: number, w: number, h: number, seed: number, kind: number) => {
        const R = rng(seed);
        for (const [a, b, ww, hh] of [[0, h / 2, w + 0.1, 0.07], [0, -h / 2, w + 0.1, 0.07], [-w / 2, 0, 0.07, h], [w / 2, 0, 0.07, h]]) s.block([x + a, y + b, z + 0.03], [ww, hh, 0.07], ST);
        const o = { m: ST2, k: 0.012 };
        s.piece(() => {
          const man = (px: number, py: number, k: number, lean: number) => {
            const p = (a: number, b: number, c = 0.03): V3 => [px + (a + b * lean) * k, py + b * k, z + c];
            const g = R() < 0.5 ? -1 : 1;
            s.limb(p(0, 0.62), p(0, 0.36), 0.068 * k, 0.075 * k, o);
            if (R() < 0.6) s.limb(p(0, 0.36), p(0.02 * g, 0), 0.08 * k, 0.12 * k, o);
            else for (const f of [-1, 1]) s.tube([p(f * 0.03, 0.36), p(f * 0.07 + 0.05 * g, 0.2, 0.045), p(f * 0.08, 0)], [0.05 * k, 0.04 * k, 0.03 * k], o);
            s.ball(p(0.01 * g, 0.78, 0.045), 0.07 * k, o);
            s.tube([p(0.08 * g, 0.6), p(0.17 * g, 0.5 + 0.2 * R(), 0.05), p(0.28 * g, 0.42 + 0.4 * R(), 0.05)], [0.034 * k, 0.03 * k, 0.024 * k], o);
            s.tube([p(-0.08 * g, 0.6), p(-0.12 * g, 0.42, 0.055), p(0.06 * g, 0.4 + 0.25 * R(), 0.07)], [0.034 * k, 0.03 * k, 0.024 * k], o);
          };
          const base = y - h / 2 + 0.06;
          s.limb([x - w * 0.42, base + 0.05, z], [x + w * 0.42, base + 0.03, z], 0.06, 0.07, { ...o, k: 0.03 });
          if (h > 1.6) {
            const n = 9;
            for (let i = 0; i < n; i++) man(x + (i / (n - 1) - 0.5) * w * 0.8, base + 0.08 + 0.12 * (i % 2) * R(), 0.62 + 0.2 * R(), (R() - 0.5) * 0.7);
            for (let i = 0; i < 6; i++) s.ell([x - w * 0.3 + i * w * 0.12, y + h * 0.27 + 0.05 * Math.sin(i * 2), z + 0.01], [0.1, 0.05, 0.03], { ...o, k: 0.02 });
          }
          const cy = h > 1.6 ? y + h * 0.33 : y + h * 0.05;
          if (kind === 0) {
            // dove in rays
            for (let i = 0; i < 12; i++) { const a = i * 0.5236; s.limb([x + Math.cos(a) * 0.08, cy + Math.sin(a) * 0.08, z], [x + Math.cos(a) * 0.3, cy + Math.sin(a) * 0.3, z - 0.01], 0.014, 0.01, o); }
            s.ell([x, cy, z + 0.03], [0.04, 0.09, 0.03], o);
            for (const f of [-1, 1]) s.ell([x + f * 0.1, cy + 0.03, z + 0.03], [0.1, 0.035, 0.02], { ...o, rz: f * 25 });
          } else if (kind === 1) {
            // lamb on the mount
            s.ell([x, y - h * 0.28, z], [w * 0.36, h * 0.14, 0.05], o); s.ell([x + 0.05, y - h * 0.18, z], [w * 0.24, h * 0.1, 0.05], o);
            s.ell([x, y + h * 0.04, z + 0.03], [0.15, 0.08, 0.05], o); s.tube([[x + 0.12, y + h * 0.06, z + 0.03], [x + 0.17, y + h * 0.14, z + 0.04], [x + 0.23, y + h * 0.16, z + 0.04]], [0.05, 0.04, 0.03], o);
            for (const a of [-0.1, -0.05, 0.07, 0.11]) s.limb([x + a, y, z + 0.03], [x + a, y - h * 0.13, z + 0.03], 0.02, 0.014, o);
            s.limb([x - 0.05, y, z + 0.02], [x - 0.12, y + h * 0.4, z + 0.02], 0.012, 0.01, o); s.ell([x - 0.02, y + h * 0.33, z + 0.02], [0.09, 0.05, 0.015], o);
          } else if (kind === 2) {
            // globe with the winds
            const c: V3 = [x, cy, z];
            s.ell(c, [0.24, 0.22, 0.05], o); s.ring(add(c, [0, 0, 0.03]), 0.2, 0.012, [0, 0, 1], o);
            for (let i = 0; i < 5; i++) s.ell(add(c, [-0.12 + 0.07 * i, 0.07 * Math.sin(i * 2), 0.045]), [0.05, 0.035, 0.02], o);
            for (const [a, b] of [[-0.36, 0.42], [0.36, 0.42], [-0.36, -0.42], [0.36, -0.42]]) if (h < 1.6) { s.ball([x + a * w, y + b * h, z + 0.03], 0.055, o); s.ell([x + a * w * 0.86, y + b * h * 0.9, z + 0.02], [0.06, 0.03, 0.02], o); }
          } else {
            // figure enthroned on clouds
            for (let i = 0; i < 6; i++) s.ell([x - 0.28 + i * 0.11, cy - 0.16 + 0.04 * Math.sin(i * 2.2), z + 0.01], [0.1, 0.07, 0.04], o);
            man(x, cy - 0.16, 0.6, 0.2); man(x + 0.25, cy - 0.14, 0.4, -0.4); man(x - 0.26, cy - 0.12, 0.4, 0.4);
          }
        }, 0.026);
      };
      // Three votive inscriptions. Lowercase makes the smaller capitals.
      // The taller numerals in the last four lines of the petition total 1679.
      const LINES: string[][] = [
        ['Tibi Regi Soeculorum Immortali:', 'Uni In Essentia Et Trino In Personis,', 'DEO:', 'Infinite Bono, Aeterno Et Immenso,', 'Cuius Dexterae Omnia Sunt Possibilia,', 'Cuius Sapientiae Nihil Est Absconditum,', 'Cuius Providentia In Sua Dispositione', 'Non Fallitur,', 'Cuius Maiestate Impletur Universum,', 'Cuius Misericordia Supra Omnia Opera.'],
        ['Suscipe', 'Clementissime Deus,', 'Servi Tui', 'Demisse Te Adorantis', 'Vota:', 'Et Me,', 'Coniugem, Liberos,', 'Domumque Meam:', 'Populos Et Exercitus', 'Meos:', 'Regna Ac Provincias:', 'Continua', 'Misericordiae Tuae', 'Protectione Guberna', 'Custodi, Defende!', 'Ita VoVI:', 'anno DoMInI', 'saLVatorIs nostrI', 'IesU ChrIstI.'],
        ['Tibi, Inquam,', 'Sanctissimae ac Individuae', 'Trinitati:', 'Ego Leopoldus', 'Humilis Servus Tuus', 'Gratias ago,', 'Quas Possum, Maximas', 'Pro Aversa', 'Anno. MDCLXXIX.', 'Per Summam Benignitatem', 'Tuam', 'Ab Hac Vrbe', 'Et Avstriae Provincia,', 'Dirae Pestis Lue:', 'Atque In Perpetuam', 'Debitae Gratitudinis', 'Tesseram,', 'Praesens Monumentum', 'Demississime Consecro'],
      ];
      FACES.forEach((fa, fi) => {
        s.at({ ry: fa }, () => {
          const z = lower[2], w = fi ? 0.55 : 0.7, top = fi ? 4.13 : 4.68;
          // Dark tablets, tucked over at the cornice, with just the gilded
          // underside showing at the two turned corners and along the foot.
          const face = z + (fi ? 0.12 : 0.19);
          s.block([0, (top + 1.89) / 2, (face + z) / 2], [2 * w, top - 1.89, face - z], DARK);
          for (const side of [-1, 1]) {
            s.piece(() => {
              s.sheet([0, 0.3, 0.65, 1].map((t) => [0, 0.5, 1].map((a): V3 => [
                side * (w - 0.35 * t), top - (1 - t) * (0.04 + 0.1 * a), face + Math.sin(a * Math.PI) * (1 - t) * 0.07,
              ])), 0.012, { m: G, k: 0.003 });
            }, 0.009);
          }
          inscribe(s, spread(LINES[fi].map((l) => [l, l === 'DEO:' ? 1.45 : 1, 0.05 - w * 2]), top - (fi ? 0.15 : 0.19), fi ? 2.04 : 3.23, 1.14), face + 0.004, G, { small: 0.77, fat: 0.014 });
          for (const sx of [-1, 1]) {
            const { p, ry } = wallAt(...lower, 0.5 + sx * 0.305);
            s.at({ pos: [p[0], 0, p[1]], ry }, () => scene(0, 3.04, 0, 1, 2, fi * 10 + sx + 5, fi === 0 ? (sx < 0 ? 3 : 0) : (fi + (sx < 0 ? 0 : 1)) % 4));
          }
        });
      });
      // corner piers: volutes and the gilded arms of the hereditary lands
      CORNERS.forEach((ca) =>
        s.at({ ry: ca }, () => {
          const z = lower[0];
          for (const sx of [-1, 1]) volute(s, sx * 0.65, 1.89, 4.23, z, 0.19, ST);
          arms(s, [0, 3.07, z + 0.08], 2.22);
        })
      );

      // ------------------------------------------------ upper stage with concave faces
      s.at({ pos: [0, 0.21, 0] }, () => {
        const UR = [2.46, 0.58, 1.08] as const;
        const up = concavePlan(...UR);
        s.frustum(scalePlan(up, 1.06), scalePlan(up, 1.04), 4.5, 4.7, ST);
        s.frustum(up, up, 4.7, 6.3, ST);
        s.frustum(scalePlan(up, 1.03), scalePlan(up, 1.06), 6.3, 6.42, ST);
        s.frustum(scalePlan(up, 1.08), scalePlan(up, 1.08), 6.42, 6.6, ST);
        s.frustum(scalePlan(up, 1.05), scalePlan(up, 1.0), 6.6, 6.72, ST);
        FACES.forEach((fa, fi) =>
          s.at({ ry: fa }, () => {
            for (const u of [0.2, 0.8]) {
              const { p, ry } = wallAt(...UR, u);
              s.at({ pos: [p[0], 0, p[1]], ry }, () => scene(0, 5.5, 0, 0.85, 1.25, fi * 7 + u * 10, fi === 0 ? (u < 0.5 ? 2 : 1) : (fi * 2 + (u < 0.5 ? 0 : 1)) % 4));
            }
            if (fi !== 0) arms(s, [0, 5.62, UR[2] + 0.04], 1.54, true);
          })
        );
        // great parchments rolling off the upper corners, with the dedications to the three divine persons
        const DEDIC: Record<number, string[]> = { 300: ['DEO', 'PATRI', 'CREATORI'], 60: ['DEO', 'FILIO', 'REDEMPTORI'], 180: ['DEO', 'SPIRITVI', 'SANCTIFICATORI'] };
        CORNERS.forEach((ca, i) => {
          s.at({ ry: ca }, () => {
            const z = 2.48, lean = (y: number) => z + 0.02 + 0.2 * ((y - 5.75) / 0.85) ** 2 + (y < 5.4 ? 0.22 * (5.4 - y) : 0);
            s.piece(() => {
              const ys = [6.55, 6.25, 5.9, 5.5, 5.1, 4.75];
              s.sheet(ys.map((y, e): V3[] => { const w = [0.62, 0.56, 0.52, 0.55, 0.64, 0.7][e]; return [-1, -0.6, 0, 0.6, 1].map((x): V3 => [x * w, y, lean(y) + (Math.abs(x) === 1 ? 0.07 : 0)]); }), 0.1, { m: ST, k: 0.02 });
              // rolled head, curling foot and side edges
              for (const [y, w, r] of [[6.6, 0.68, 0.15], [4.68, 0.74, 0.12]]) { s.tube([[-w, y, lean(y) + 0.02], [0, y + 0.03, lean(y) + 0.04], [w, y, lean(y) + 0.02]], r, { m: ST, k: 0.03 }); for (const f of [-1, 1]) { s.ring([f * w, y, lean(y) + 0.02], r * 0.8, r * 0.34, [1, 0, 0], { m: ST, k: 0.01 }); s.ball([f * (w + 0.03), y, lean(y) + 0.02], r * 0.3, { m: ST, k: 0.01 }); } }
              for (const f of [-1, 1]) s.tube(ys.map((y, e): V3 => [f * [0.62, 0.56, 0.52, 0.55, 0.64, 0.7][e], y, lean(y) + 0.09]), 0.05, { m: ST, k: 0.02 });
            }, 0.045);
            DEDIC[ca].forEach((t, e) => letter(s, t, [0, 6.18 - e * 0.33, 0], 0.2, -0.72, '#7a6a4c', { depth: 0.036, fat: 0.02, on: (_, y) => lean(y) + 0.062 }));
          });
          cupid(s, ca - 8, 2.54, 6.62, i % 2 ? 'twist' : 'sit', 0.78, i, ST);
        });
      });

      // ------------------------------------------------ Leopold I kneeling on the ledge, looking up to the Trinity
      s.castHeads = false;
      s.at({ pos: [0.1, 4.7, 1.41], scale: 1.11 }, () => {
        s.piece(() => {
          s.slab([-0.05, 0.08, 0.1], [0.78, 0.16, 0.72], 0.07, { k: 0.02 });
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.ell([-0.05 + sx * 0.4, 0.07, 0.1 + sz * 0.34], [0.05, 0.07, 0.05], { k: 0.01 });
          const j = pose(s, [0.02, 0.66, -0.06], [0.02, 1, -0.04], [-0.35, 0, 1], 1, {
            tone: ST, dress: 'plate', hair: 'allonge', hat: 'laurel', hatTone: G, girth: 1.08, headScale: 1.06, head: { yaw: -16, pitch: -20, tilt: 6 }, traits: { nose: 1.2, lips: 1.3 },
            footR: [-0.2, 0.18, 0.3], kneeR: [-0.3, 0.3, 1], footL: [0.2, 0.12, -0.56], kneeL: [0.15, -1, 0.25],
            handR: [-0.06, 1.12, 0.24], elbowR: [-1, -0.5, 0.2], palmR: { palm: [0.2, 0, -1], dir: [1, 0.2, 0], curl: 0.2 }, handL: [0.6, 0.72, 0.34], elbowL: [0.7, -0.7, -0.4], palmL: { palm: [0, 0.8, 0.6], dir: [0.5, -0.5, 0.7], curl: 0.2, spread: 0.5 },
          });
          const w = j.W;
          // ermine cape on the shoulders, mantle falling behind him over the ledge
          drape(s, [[w(-0.12, 1.54, 0.08), w(-0.18, 1.5, -0.04), w(0, 1.54, -0.14), w(0.18, 1.5, -0.04), w(0.12, 1.54, 0.08)], [w(-0.27, 1.34, 0.15), w(-0.32, 1.3, -0.06), w(0, 1.28, -0.24), w(0.32, 1.3, -0.06), w(0.22, 1.32, 0.17)], [w(-0.3, 1.16, 0.12), w(-0.38, 1.1, -0.08), w(0, 1.06, -0.3), w(0.38, 1.1, -0.08), w(0.28, 1.12, 0.14)]], { folds: 6, amp: 0.02, thick: 0.05 });
          drape(s, [[w(-0.28, 1.2, 0.02), w(-0.12, 1.2, -0.2), w(0.14, 1.2, -0.2), w(0.32, 1.2, 0.0), w(0.36, 1.1, 0.12)], [w(-0.38, 0.9, 0.0), w(-0.2, 0.86, -0.3), w(0.16, 0.86, -0.32), w(0.42, 0.86, -0.04), w(0.5, 0.84, 0.16)], [[-0.5, 0.14, 0.0], [-0.2, 0.12, -0.34], [0.2, 0.12, -0.36], [0.56, 0.12, -0.1], [0.62, 0.16, 0.24]], [[-0.6, 0.03, 0.1], [-0.2, 0.03, -0.36], [0.2, 0.03, -0.38], [0.66, 0.03, 0.0], [0.72, 0.03, 0.34]]], { folds: 12, amp: 0.05, thick: 0.045 });
          s.ell(w(0, 1.4, 0.15), [0.06, 0.11, 0.04], { k: 0.01 });
          s.tube([w(-0.18, 1.4, 0.13), w(0.0, 1.2, 0.2), w(0.17, 1.06, 0.15)], 0.03, { k: 0.01 });
        }, 0.034);
        s.piece(() => {
          s.limb([-0.24, 0.94, 0.42], [0.58, 0.14, 0.52], 0.026, 0.014, { m: G, k: 0.004 });
          s.limb([-0.24, 0.94, 0.42], [-0.36, 1.05, 0.4], 0.024, 0.026, { m: G, k: 0.004 });
          s.ball([-0.39, 1.08, 0.4], 0.034, { m: G, k: 0.004 });
          s.limb([-0.3, 0.86, 0.43], [-0.18, 1.0, 0.42], 0.018, 0.018, { m: G, k: 0.004 });
        }, 0.018);
        s.castHeads = true;
        // putto bearing the imperial crown
        s.at({ pos: [-0.72, 0, 0.16], ry: 14, scale: 0.6 }, () => {
          s.piece(() => {
            const j = pose(s, [0, 0.7, 0], [0.04, 1, 0], [0.2, 0, 1], 1, { child: true, dress: 'nude', tone: ST, hair: 'curly', girth: 1.15, handL: [0.24, 1.36, 0.08], handR: [-0.26, 1.36, 0.06], elbowL: [1, 0, 0.2], elbowR: [-1, 0, 0.2], footL: [0.16, 0.08, 0.12], footR: [-0.12, 0.08, -0.08] });
            for (const x of [-1, 1]) plumes(s, [j.W(x * 0.05, 1.0, -0.1), j.W(x * 0.26, 1.16, -0.2), j.W(x * 0.44, 1.12, -0.26), j.W(x * 0.5, 0.94, -0.28)], [0, -1, 0], [x * 0.3, -1, 0], 0.26, { n: 5, m: ST });
          }, 0.026);
          crown(s, [0, 1.38, 0.02], 0.27);
        });
      });

      // ------------------------------------------------ Faith and a putto casting the Plague down
      s.at({ pos: [0, 0.28, -1.34] }, () => {
        const K = (px: number, py: number, z: number): V3 => [(px - 370) / 166, 4.42 - (py - 385) / 166, z];
        s.piece(() => {
          for (let i = 0; i < 26; i++) { const t = i / 25, h = Math.sin(i * 12.9) * 0.5 + 0.5; s.ell([-1.0 + 2.3 * t, 0.86 + 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * h, 3.05 + 0.75 * (((i * 7) % 10) / 10)], [0.2 + 0.12 * h, 0.16 + 0.1 * h, 0.2 + 0.1 * (1 - h)], { k: 0.03, rz: 50 * Math.sin(i * 3), ry: i * 40 }); }
          s.slab([0.1, 1.0, 3.2], [1.7, 0.7, 0.6], 0.1, { k: 0.05 });
        }, 0.05);
        s.piece(() => {
          const j = pose(s, K(300, 742, 3.35), [0.16, 1, 0.08], [0.75, 0, 0.7], 1.24, {
            tone: ST, female: true, dress: 'robe', hair: 'wavy', headScale: 1.05, head: { pitch: -16, yaw: 6 },
            footL: K(345, 890, 3.65), footR: K(262, 905, 3.2), kneeL: [0.6, 0, 0.8], handR: K(400, 712, 3.75), elbowR: [-0.3, -1, 0.6], palmR: { palm: [0.2, -1, 0], dir: [1, -0.4, 0.2], curl: 0.3 }, handL: K(352, 655, 3.45), elbowL: [0.4, -0.8, -0.8], holdL: [0.42, 0.9, 0],
          });
          const w = j.W;
          skirt(s, j, [[1.08, 0.165, 0.14], [0.86, 0.21, 0.19], [0.45, 0.26, 0.25, 0, 0.0], [0.07, 0.3, 0.33, 0, -0.06]], { folds: 14, amp: 0.055, thick: 0.045 });
          skirt(s, j, [[1.5, 0.13, 0.1], [1.36, 0.19, 0.15], [1.2, 0.185, 0.17], [1.06, 0.17, 0.15]], { folds: 10, amp: 0.022, thick: 0.04 });
          // cloth over her hair and a mantle blown out behind
          drape(s, [[w(-0.06, 1.8, 0.06), w(0, 1.83, 0), w(0.06, 1.8, 0.06)], [w(-0.115, 1.7, 0.0), w(0, 1.74, -0.12), w(0.115, 1.7, 0.0)], [w(-0.1, 1.6, -0.06), w(0, 1.6, -0.13), w(0.1, 1.6, -0.06)]], { folds: 5, amp: 0.02, thick: 0.035 });
          drape(s, [[w(-0.16, 1.5, 0.06), w(-0.1, 1.5, -0.13), w(0.1, 1.5, -0.13)], [w(-0.28, 1.15, 0.1), w(-0.2, 1.1, -0.34), w(0.16, 1.1, -0.26)], [w(-0.3, 0.75, 0.2), w(-0.24, 0.7, -0.44), w(0.18, 0.75, -0.34)], [w(-0.26, 0.4, 0.24), w(-0.2, 0.3, -0.5), w(0.2, 0.35, -0.36)]], { folds: 9, amp: 0.07, thick: 0.045 });
          drape(s, [[w(-0.22, 1.06, 0.1), w(0, 1.02, 0.2), w(0.2, 1.06, 0.08)], [w(-0.24, 0.8, 0.16), w(0, 0.7, 0.3), w(0.26, 0.86, 0.1)], [w(-0.2, 0.5, 0.2), w(0.04, 0.4, 0.33), w(0.3, 0.7, 0.08)]], { folds: 7, amp: 0.055, thick: 0.045 });
        }, 0.037);
        {
          const a = K(338, 672, 3.44), b = K(402, 528, 3.4), d = norm(sub(b, a)), c = lerp(a, b, 0.72), x: V3 = [d[1] * 0.27, -d[0] * 0.27, 0];
          spoke(s, add(a, mul(d, -0.25)), b, 0.09, 0.09, 0.08, ST); spoke(s, sub(c, x), add(c, x), 0.09, 0.09, 0.08, ST);
        }
        s.piece(() => {
          // the Plague: a wasted hag falling backward, head down, hair and breasts hanging
          const j = pose(s, K(432, 745, 3.4), [0.62, -0.72, 0.3], [0.3, 0.55, 0.8], 1.22, {
            tone: ST, female: true, girth: 0.88, muscle: 1.6, age: 1, dress: 'nude', hair: 'long', shout: true, traits: { hollow: 1, frown: 1, hook: 0.7 }, headScale: 1.08, head: { pitch: -24 },
            footL: K(345, 850, 3.6), footR: K(420, 850, 3.55), kneeL: [-0.3, 1, 0.4], kneeR: [0.3, 1, 0.6], handL: K(425, 945, 3.85), elbowL: [-0.6, -0.2, 0.7], handR: K(520, 780, 3.5), elbowR: [0.8, 0.6, 0],
          });
          const w = j.W;
          for (let i = 0; i < 5; i++) for (const f of [-1, 1]) s.tube([w(f * 0.02, 1.36 - i * 0.045, 0.135), w(f * 0.1, 1.34 - i * 0.045, 0.11), w(f * 0.15, 1.33 - i * 0.045, 0.02)], 0.012, { k: 0.012 });
          for (const f of [-1, 1]) s.tube([w(f * 0.08, 1.32, 0.11), w(f * 0.09, 1.38, 0.17), w(f * 0.09, 1.46, 0.17)], [0.04, 0.045, 0.03], { k: 0.015 });
          strands(s, j.head, add(j.head, [0.18, -0.42, 0.16]), 0.16, 16, 0.026, undefined, 0.5);
          drape(s, [[w(-0.16, 1.0, 0.05), w(0, 0.95, 0.17), w(0.16, 1.0, 0.05)], [w(-0.2, 0.8, 0.1), w(0, 0.78, 0.22), w(0.2, 0.8, 0.08)], [K(355, 800, 3.65), K(400, 810, 3.75), K(440, 800, 3.6)]], { folds: 6, amp: 0.045, thick: 0.045 });
        }, 0.034);
        s.at({ pos: K(462, 785, 3.35), scale: 0.72 }, () => {
          s.piece(() => {
            const j = pose(s, [0, 0.66, 0], [0.1, 1, 0.06], [-0.6, 0, 0.8], 1, { child: true, tone: ST, dress: 'nude', hair: 'curly', girth: 1.15, handR: [-0.3, 0.86, 0.32], handL: [-0.22, 1.08, 0.3], elbowL: [1, 0, 0.4], footL: [0.14, 0.08, -0.05], footR: [-0.14, 0.12, 0.2], kneeR: [-0.4, 0, 1], head: { pitch: 16 } });
            for (const x of [-1, 1]) plumes(s, [j.W(x * 0.05, 1.0, -0.1), j.W(x * 0.26, 1.16, -0.2), j.W(x * 0.46, 1.14, -0.26), j.W(x * 0.54, 0.96, -0.28)], [0, -1, 0], [x * 0.3, -1, 0], 0.28, { n: 5, m: ST });
          }, 0.028);
          s.piece(() => {
            s.limb([-0.3, 0.05, 0.4], [-0.24, 1.55, 0.3], 0.036, 0.03, { m: ST, k: 0.005 });
            for (let i = 0; i < 6; i++) s.tube([[-0.3, 0.1, 0.4], [-0.3 + 0.06 * Math.cos(i), 0.0, 0.4 + 0.06 * Math.sin(i)], [-0.31 + 0.03 * Math.cos(i * 2), -0.14, 0.41]], [0.05, 0.04, 0.01], { m: G, k: 0.01 });
          }, 0.024);
        });
      });

      // ------------------------------------------------ pyramid of clouds
      const puff = (c: V3, r: V3, n: number, size: number, seed: number) => {
        s.ell(c, mul(r, 0.8), { k: 0.03 });
        for (let i = 0; i < n; i++) {
          const v = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + seed, w = Math.sqrt(1 - v * v), q = size * (0.72 + 0.5 * Math.abs(Math.sin(i * 12.9 + seed * 4.1)));
          s.ell(add(c, [Math.cos(a) * w * r[0], v * r[1], Math.sin(a) * w * r[2]]), [q * 1.1, q * 0.82, q], { k: 0.012 });
        }
      };
      const C1 = 15.77;
      s.frustum(triPlan(0.81, 1.04), triPlan(0.3, 0.36), 6.91, C1, ST2);
      // spilling over the cornice, swelling under the angels
      for (const a of [...FACES, ...CORNERS]) {
        const [dx, dz] = dir2(a), corner = CORNERS.includes(a);
        s.piece(() => {
          if (corner) {
            puff([dx * 1.94, 7.15, dz * 1.94], [0.55, 0.24, 0.52], 11, 0.3, a);
            for (const [r, y, w, h, q] of [[1.38, 7.61, 0.55, 0.45, 0.31], [1.08, 8.37, 0.44, 0.5, 0.31], [1.1, 9.14, 0.46, 0.42, 0.29]]) puff([dx * r, y, dz * r], [w, h, w], 12, q, a + y);
            for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 11, [ex, ez] = dir2(b); const rr = 2.32 - Math.abs(i - 2) * 0.13; s.ell([ex * rr, 6.96 - (i % 2) * 0.12, ez * rr], [0.2, 0.26, 0.2], { k: 0.04 }); }
          } else {
            puff([dx * 1.06, 7.05, dz * 1.06], [0.85, 0.36, 0.5], 12, 0.32, a);
            puff([dx * 1.02, 7.8, dz * 1.02], [0.66, 0.5, 0.5], 12, 0.36, a + 3);
            puff([dx * 1.05, 8.45, dz * 1.05], [0.46, 0.28, 0.42], 9, 0.28, a + 5);
          }
        }, 0.07);
      }
      // the narrow upper part winds upward with gaps between its banks
      const axis = (y: number): P2 => [0.24 * Math.sin(y * 1.5), 0.24 * Math.cos(y * 1.5)];
      for (let t = 0; t < 4; t++) s.piece(() => {
        for (let i = 0; i < 4; i++) {
          const y = 9.7 + (t * 4 + i) * 0.4, u = (y - 9.7) / 6, [ax, az] = axis(y), g = 0.85 - 0.3 * u, b = dir2((t * 4 + i) * 137);
          puff([ax + b[0] * 0.22, y, az + b[1] * 0.22], [g * 0.72, 0.3, g * 0.72], 9, 0.36 - 0.08 * u, i + t * 9);
        }
      }, 0.062);
      for (const [a, r, y, h] of [[20, 2.35, 7.3, 0.27], [98, 2.2, 7.35, 0.27], [140, 2.35, 7.25, 0.27], [218, 2.2, 7.4, 0.27], [262, 2.35, 7.3, 0.27], [338, 2.2, 7.4, 0.27], [8, 1.55, 10.3, 0.24], [250, 1.2, 10.7, 0.24], [130, 1.2, 10.9, 0.24], [305, 0.85, 14.5, 0.25], [75, 0.8, 14.3, 0.25]]) { const [dx, dz] = dir2(a); cherubHead(s, [dx * r * 0.77, y + (y > 13 ? 1 : 0.2), dz * r * 0.77], [dx, 0.1, dz], h, ST, 1, 1.7); }

      // ------------------------------------------------ the nine angels
      const lance = (grip: V3, direction: V3, below: number, above: number) => {
        const d = norm(direction), b = add(grip, mul(d, above));
        s.detail(() => s.drum(sub(grip, mul(d, below)), b, 0.016, { m: G, k: 0.002 }), 0.009);
        spoke(s, b, add(b, mul(d, 0.24)), 0.09, 0.006, 0.03, G);
      };
      const S = 1.12;
      seraph(s, 300, 1.99, 7.36, 14, S, ST, { seated: true, flip: -1, handR: [-0.42, 1.06, 0.3], holdR: [-0.065, 1, -0.05], fineHands: true, gripRadius: 0.016, handL: [0.32, 0.72, 0.42], head: { yaw: -24, pitch: -8 }, props: (j) => lance(j.gripR, [-0.065, 1, -0.05], 0.8, 1.2) });
      seraph(s, 60, 1.99, 7.36, -14, S, ST, { seated: true, flip: 1, handL: [0.42, 1.12, 0.42], elbowL: [1, -0.3, 0], handR: [-0.08, 0.98, 0.34], head: { yaw: 22, pitch: -22 } });
      seraph(s, 180, 1.99, 7.36, 8, S, ST, { seated: true, flip: 1, handL: [0.14, 0.86, 0.44], handR: [-0.16, 0.84, 0.46], head: { pitch: 22 }, props: (j) => s.detail(() => { for (const f of [-1, 1]) s.slab(add(mid(j.handL, j.handR), [f * 0.12, 0.05, 0.06]), [0.24, 0.05, 0.3], 0.01, { m: ST, rx: 30, rz: f * 12, k: 0.01 }); }, 0.024) });
      seraph(s, 0, 1.1, 8.74, 6, S, ST, { bare: true, flip: 1, handR: [-0.34, 1.12, 0.3], handL: [0.12, 1.16, 0.32], head: { yaw: -14, pitch: 6 }, props: (j) => s.detail(() => { s.limb(add(j.handR, [0.0, 0.06, 0.03]), add(j.handR, [-0.22, 0.5, 0.0]), 0.02, 0.016, { m: G, k: 0.003 }); s.ball(add(j.handR, [0.02, 0.04, 0.05]), 0.055, { m: G, k: 0.003 }); s.limb(add(j.handR, [0, 0, 0.03]), add(j.handR, [0.3, -0.62, 0.12]), 0.022, 0.008, { m: G, k: 0.003 }); }, 0.02) });
      seraph(s, 120, 1.1, 8.74, -6, S, ST, { flip: -1, handL: [0.05, 1.32, 0.28], handR: [-0.05, 1.32, 0.28], elbowL: [1, -0.6, 0], elbowR: [-1, -0.6, 0], head: { pitch: -20 } });
      seraph(s, 240, 1.1, 8.74, 0, S, ST, { bare: true, flip: 1, handR: [-0.38, 0.98, 0.3], handL: [0.36, 1.6, 0.22], elbowL: [1, -0.2, -0.2], holdL: [-0.025, 1, 0], fineHands: true, gripRadius: 0.016, head: { yaw: 20, pitch: -14 }, props: (j) => lance(j.gripL, [-0.025, 1, 0], 1.3, 0.7) });
      seraph(s, 300, 1.21, 9.83, 10, S, ST, { hat: 'helmet', flip: 1, handR: [-0.46, 1.16, 0.26], holdR: [0, 1, 0], fineHands: true, gripRadius: 0.016, handL: [0.2, 1.12, 0.3], head: { yaw: -26, pitch: -12 }, props: (j) => lance(j.gripR, [0, 1, 0], 1.1, 1.15) });
      seraph(s, 60, 1.21, 9.83, 0, S, ST, { bare: true, flip: -1, handL: [0.36, 1.2, 0.26], handR: [-0.06, 1.08, 0.32], elbowR: [-1, -0.4, 0], footL: [0.18, 0.3, 0.22], kneeL: [0.4, 0.2, 1], head: { yaw: 18, pitch: 12 }, props: (j) => s.detail(() => { s.ell(j.W(-0.12, 1.02, 0.25), [0.19, 0.14, 0.09], { m: ST, rz: 28, k: 0.005 }); s.limb(j.W(0.0, 1.1, 0.28), j.W(0.4, 1.28, 0.27), 0.026, 0.02, { m: ST, k: 0.005 }); s.limb(j.W(0.4, 1.28, 0.27), j.W(0.42, 1.28, 0.16), 0.026, 0.02, { m: ST, k: 0.005 }); }, 0.022) });
      seraph(s, 180, 1.21, 9.83, 0, S, ST, { hat: 'laurel', flip: 1, handR: [-0.3, 0.88, 0.18], fistR: true, handL: [0.3, 1.0, 0.22], head: { yaw: 14, pitch: -8 }, props: (j) => s.detail(() => { s.limb(add(j.handR, [0, 0.1, 0]), add(j.handR, [-0.1, -0.62, 0.1]), 0.026, 0.01, { m: G, k: 0.003 }); s.limb(add(j.handR, [-0.12, 0.06, 0]), add(j.handR, [0.12, 0.04, 0]), 0.016, 0.016, { m: G, k: 0.003 }); }, 0.02) });

      // ------------------------------------------------ putti tumbling up the column
      for (const [i, [a, y, kind, r]] of ([[330, 10.9, 'climb', 0.85], [35, 11.15, 'sit', 0.85], [95, 10.8, 'climb', 0.85], [160, 11.3, 'fly', 0.8], [222, 11.0, 'twist', 0.85], [282, 11.55, 'dive', 0.85], [345, 11.85, 'fly', 0.8], [55, 12.2, 'climb', 0.7], [115, 11.9, 'dive', 0.75], [190, 12.4, 'climb', 0.7], [250, 12.5, 'twist', 0.7], [318, 12.75, 'climb', 0.65], [20, 13.0, 'dive', 0.65], [85, 13.1, 'fly', 0.65], [150, 13.35, 'twist', 0.6], [215, 13.5, 'fly', 0.6], [290, 13.75, 'sit', 0.6], [355, 13.9, 'climb', 0.55], [70, 14.0, 'climb', 0.55], [135, 14.2, 'sit', 0.55]] as Array<[number, number, Cupid, number]>).entries()) {
        const [ax, az] = axis(y), [dx, dz] = dir2(a);
        s.at({ pos: [ax, 0, az] }, () => cupid(s, a, r - 0.14 + 0.04 * Math.abs(dx * dz), y - 0.19 + (y - 10.9) * 0.27, kind, 0.74, i, ST));
      }
      // three more playing on the ledge below
      cupid(s, 14, 1.47, 7.02, 'climb', 0.78, 2, ST); cupid(s, 338, 1.47, 7.02, 'twist', 0.78, 5, ST); cupid(s, 128, 1.47, 7.02, 'sit', 0.78, 3, ST); cupid(s, 232, 1.47, 7.02, 'climb', 0.78, 4, ST);

      // ------------------------------------------------ gilt clouds and the Holy Trinity
      s.at({ pos: [0, 1.22, 0] }, () => {
        s.tone = G;
        const CL = '#c08f2c';
        s.piece(() => {
          s.limb([0, 14.5, 0], [0, 15.3, 0], 0.4, 0.8, { m: CL, k: 0.05 });
          // big burnished balls with a whorl on each, wider toward the top
          for (let i = 0; i < 28; i++) {
            const lv = Math.floor(i / 7), a = i * 51.4 + lv * 24, [dx, dz] = dir2(a), y = 14.76 + lv * 0.4 + 0.08 * Math.sin(i * 3), r = [0.52, 0.82, 1.0, 0.92][lv], q = [0.29, 0.35, 0.37, 0.33][lv] + 0.07 * Math.sin(i * 2.3), c: V3 = [dx * r * 1.12, y, dz * r * 0.92];
            s.ell(c, [q * 1.08, q * 0.92, q], { m: i % 3 ? G : CL, k: 0.02 });
            const n: V3 = [dx, 0.1, dz], x: V3 = [dz, 0, -dx];
            s.tube(Array.from({ length: 11 }, (_, e): V3 => { const g = e * 0.95 + i, w = q * (0.66 - e * 0.055); return add(c, add(mul(n, Math.sqrt(q * q - w * w) * 1.02), add(mul(x, Math.cos(g) * w), [0, Math.sin(g) * w * 0.9, 0]))); }), 0.042, { m: G, k: 0.008 });
          }
          s.ell([0, 15.85, 0], [1.05, 0.24, 0.62], { m: CL, k: 0.05 });
        }, 0.045);
        for (const [i, [a, y, r, kind]] of ([[285, 14.95, 0.95, 'fly'], [75, 14.85, 0.95, 'sit'], [255, 15.3, 1.0, 'twist'], [105, 15.35, 1.0, 'fly'], [180, 15.1, 0.9, 'climb'], [150, 14.75, 0.75, 'dive'], [215, 14.8, 0.75, 'sit'], [18, 15.35, 0.85, 'dive'], [325, 15.4, 0.85, 'twist']] as Array<[number, number, number, Cupid]>).entries()) cupid(s, a, r + 0.22, y - 0.25, kind, 0.7, i, G);
        for (const [a, y] of [[0, 15.05], [40, 15.5], [320, 14.75], [165, 15.55], [230, 15.55]]) { const [dx, dz] = dir2(a); cherubHead(s, [dx * 1.32, y, dz * 1.2], [dx, 0, dz], 0.27, G, 1, 1.7); }
        // Christ with the cross, bare to the waist, his mantle flying out to the side
        s.at({ pos: [-0.62, 15.95, 0.14], scale: 1.2 }, () => {
          const top: V3 = [-0.86, 2.85, 0.1], foot: V3 = [-0.12, 0.3, 0.44];
          s.piece(() => {
            const j = pose(s, [0, 0.42, 0], [0.12, 1, 0.02], [0.35, 0, 1], 1, { tone: G, dress: 'nude', muscle: 1.1, hair: 'long', beard: 'full', head: { yaw: 14, pitch: -10, tilt: -8 }, footL: [0.24, -0.02, 0.5], footR: [-0.14, -0.2, 0.42], kneeL: [0.3, 0.6, 1], kneeR: [-0.3, 0.4, 1], handR: lerp(foot, top, 0.44), holdR: norm(sub(top, foot)), gripRadius: 0.038, fineHands: true, elbowR: [-1, 0.2, 0], handL: [0.36, 0.72, 0.34], elbowL: [1, -0.5, 0] });
            const w = j.W;
            drape(s, [[w(-0.2, 1.06, 0.02), w(0, 1.02, 0.17), w(0.2, 1.06, 0.02)], [[-0.26, 0.5, 0.38], [0.04, 0.5, 0.54], [0.34, 0.5, 0.4]], [[-0.34, 0.16, 0.4], [0.02, 0.14, 0.62], [0.44, 0.18, 0.44]], [[-0.4, -0.2, 0.3], [0.0, -0.18, 0.56], [0.46, -0.08, 0.4]]], { folds: 8, amp: 0.1, top: 0.5, thick: 0.045 });
            drape(s, [[w(-0.04, 1.5, -0.1), w(-0.18, 1.42, -0.1), w(-0.22, 1.2, -0.08)], [[-0.4, 1.0, -0.16], [-0.5, 0.8, -0.04], [-0.4, 0.55, -0.1]], [[-0.72, 0.86, -0.06], [-0.78, 0.6, 0.1], [-0.6, 0.34, 0.0]], [[-0.94, 0.7, -0.2], [-0.92, 0.42, 0.0], [-0.7, 0.16, 0.06]]], { folds: 6, amp: 0.1, thick: 0.045 });
          }, 0.024);
          spoke(s, foot, top, 0.085, 0.085, 0.06, G);
          const c = lerp(foot, top, 0.8), d = norm(sub(top, foot)), q: V3 = [d[1] * 0.42, -d[0] * 0.42, 0];
          spoke(s, sub(c, q), add(c, q), 0.085, 0.085, 0.06, G);
        });
        // God the Father with globe and sceptre
        s.at({ pos: [0.62, 15.95, 0.04], scale: 1.24 }, () => {
          s.piece(() => {
            const j = pose(s, [0, 0.42, 0], [-0.02, 1, 0.02], [-0.3, 0, 1], 1, { tone: G, dress: 'robe', girth: 1.12, hair: 'long', beard: 'long', age: 0.7, head: { yaw: -16, pitch: 6 }, locks: { vol: 1.3 }, footL: [0.22, -0.18, 0.4], footR: [-0.2, -0.04, 0.48], kneeL: [0.3, 0.4, 1], kneeR: [-0.3, 0.5, 1], handL: [0.42, 0.86, 0.32], elbowL: [1, -0.5, 0], palmL: { palm: [-0.2, 0.6, 0.6], dir: [0.8, 0.2, 0.4], curl: 0.4 }, handR: [-0.266, 0.66, 0.42], elbowR: [-1, -0.4, 0], holdR: [0.13, 1.14, 0], gripRadius: 0.015, fineHands: true });
            const w = j.W;
            s.ball([0.46, 1.0, 0.36], 0.18, { m: G, k: 0.006 }); s.ring([0.46, 1.0, 0.36], 0.18, 0.014, [0.2, 1, 0.2], { m: G, k: 0.004 });
            drape(s, [[w(-0.18, 1.5, 0.04), w(-0.06, 1.44, 0.15), w(0.08, 1.44, 0.15), w(0.19, 1.5, 0.02)], [w(-0.26, 1.15, 0.1), w(-0.08, 1.1, 0.23), w(0.1, 1.1, 0.23), w(0.24, 1.15, 0.08)], [[-0.32, 0.48, 0.42], [-0.08, 0.5, 0.55], [0.12, 0.48, 0.55], [0.34, 0.46, 0.4]], [[-0.36, -0.14, 0.42], [-0.08, -0.16, 0.62], [0.14, -0.18, 0.58], [0.4, -0.18, 0.38]]], { folds: 9, amp: 0.1, top: 0.45, thick: 0.045 });
            drape(s, [[w(0.04, 1.5, -0.1), w(0.2, 1.42, -0.1), w(0.24, 1.2, -0.08)], [[0.42, 0.8, -0.16], [0.52, 0.6, -0.04], [0.42, 0.4, -0.06]], [[0.7, 0.72, -0.1], [0.78, 0.5, 0.06], [0.62, 0.26, 0.0]], [[0.94, 0.5, -0.16], [0.92, 0.26, 0.0], [0.72, 0.1, 0.06]]], { folds: 6, amp: 0.1, thick: 0.045 });
          }, 0.024);
          spoke(s, [-0.33, 0.1, 0.42], [-0.2, 1.24, 0.42], 0.03, 0.025, 0.03, G);
        });
        // glory behind them with the dove of the Holy Spirit
        {
          const c: V3 = [0.05, 17.82, -0.36];
          s.at({ pos: c, rx: 90 }, () => s.lathe([[0, -0.02], [0.5, -0.02], [0.5, 0.02], [0, 0.03]], '#d9b45e', 28));
          for (let i = 0; i < 8; i++) for (let e = -2; e <= 2; e++) {
            const a = (i * 45 + 90 + e * 7.6) * RAD, d: V3 = [Math.cos(a), Math.sin(a), 0], L = [1.42, 1.3, 1.12][Math.abs(e)] * (i === 0 ? 1.38 : i % 2 ? 1.05 : 1.15);
            spoke(s, add(c, mul(d, 0.45)), add(c, mul(d, L)), 0.055, 0.165, 0.03, G);
          }
          s.piece(() => {
            s.ring(c, 0.66, 0.026, [0, 0, 1], { m: G, k: 0.004 });
            const D = (x: number, y: number, z = 0.12): V3 => add(c, [x, y, z]), o = { m: '#9a6a22', k: 0.01 };
            s.tube([D(0, 0.24, 0.14), D(0, 0.14, 0.14), D(0, 0.0, 0.14), D(0, -0.14)], [0.045, 0.05, 0.085, 0.05], o);
            s.limb(D(0, 0.26, 0.16), D(0.0, 0.28, 0.24), 0.026, 0.006, o);
            for (let i = 0; i < 5; i++) s.tube([D(0, -0.1), D((i - 2) * 0.03, -0.22), D((i - 2) * 0.055, -0.36)], [0.03, 0.032, 0.014], o);
            for (const f of [-1, 1]) for (let i = 0; i < 7; i++) s.tube([D(f * (0.05 + i * 0.03), 0.08 + i * 0.01), D(f * (0.12 + i * 0.045), 0.06 + i * 0.022), D(f * (0.15 + i * 0.055), -0.08 + i * 0.045)], [0.03, 0.036, 0.012], o);
          }, 0.022);
        }
      });

    },
  },
  {
    id: 'aviano',
    name: 'Marco-d’Aviano-Denkmal',
    place: 'Kapuzinerkirche, Neuer Markt',
    artist: 'Hans Mauer',
    year: '1935',
    about: 'The Capuchin preacher who rallied the relief army in 1683 raises his crucifix inside a gated, top-lit niche. Stone reliefs show the army descending from the Kahlenberg and the fortified city during the siege.',
    x: 3.35,
    z: 58.17,
    // the niche opens in the wall of the Kapuzinergruft wing beside the church front, toward Neuer Markt
    facing: 124.7,
    photo: 'aviano',
    clear: 3,
    build: (s) => {
      const W = '#e4ddcf', W2 = '#d8d0c0', WALL = '#ecebe6', GR = '#98a094', IR = '#4c5157', dark = '#35322e';
      s.nearTris = 90000;
      s.farTris = 14000;
      s.headFocus = 3;
      // z = 0 is the face of the wall; everything stands behind it
      const O = 1.45, SP = 3.9, F = 0.35, B = -1.29;
      const ring = (r: number, n = 24): Array<[number, number]> => range(180, 0, n).map((d) => [Math.cos((d * Math.PI) / 180) * r, SP + Math.sin((d * Math.PI) / 180) * r]);
      const round = (r: number) => (x: number) => SP + Math.sqrt(Math.max(0, r * r - x * x));
      for (const f of [-1, 1]) {
        s.block([f * 2.0, 3.1, -0.2], [0.4, 6.2, 0.4], WALL);
        s.block([f * (O + F / 2), SP / 2, -0.19], [F, SP, 0.4], W);
        // joints of the frame stones
        for (let i = 1; i < 6; i++) s.block([f * (O + F / 2), i * 0.65, 0.011], [F, 0.012, 0.004], '#b9b1a2');
      }
      strip(s, ring(O + F).map(([x]) => x), round(O + F), () => 6.2, -0.4, 0, WALL);
      bars(s, ring(O + F / 2), F, -0.39, 0.01, W);
      // ashlar room with the dark cornice and the light falling in from above
      s.block([0, 0.1, B / 2], [3.8, 0.2, -B], W2);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) s.block([-1.32 + c * 0.88 + (r % 2) * 0.18 - 0.09, 0.5 + r * 0.6, B + 0.03], [0.868, 0.588, 0.08 + 0.008 * ((r + c) % 2)], (r * 3 + c) % 4 ? W : W2);
      s.block([0, 3.1, B + 0.01], [3.8, 6.2, 0.06], '#bdb5a6');
      for (const f of [-1, 1]) {
        for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) s.block([f * 1.66, 0.5 + r * 0.6, -0.68 - c * 0.54], [0.2, 0.588, 0.53], (r + c) % 3 ? W : W2);
        s.block([f * 1.6, 2.8, B / 2 - 0.2], [0.14, 5.2, 0.02], '#bdb5a6');
        s.block([f * 1.53, 4.72, -0.92], [0.14, 0.2, 1.1], dark);
        s.block([f * 1.38, 2.4, B + 0.12], [0.2, 4.5, 0.12], W);
        s.block([f * 1.38, 4.68, B + 0.14], [0.24, 0.14, 0.18], dark);
      }
      s.block([0, 4.75, B + 0.12], [3.0, 0.14, 0.16], dark);
      s.block([0, 5.5, -0.95], [3.8, 0.1, 1.1], '#cfc7b8');
      s.block([0, 5.44, -0.92], [1.9, 0.04, 0.8], '#eef5f7');

      // reliefs on the side walls: Vienna besieged in 1683 (right), the army coming down from the Kahlenberg (left)
      for (const f of [-1, 1])
        s.at({ pos: [f * 1.555, 0, -0.93], ry: -f * 90 }, () => {
          const h = (n: number) => { const v = Math.sin(n * 127.1 + 31.7 * f) * 43758.5453; return v - Math.floor(v); };
          s.block([0, 2.75, 0], [1.04, 0.92, 0.05], '#aaa294');
          s.block([0, 2.75, 0.012], [0.96, 0.84, 0.05], W2);
          const z = 0.037, ink = '#c2b9a8';
          if (f > 0) {
            const wall: Array<[number, number]> = [[-0.44, 2.72], [-0.36, 2.86], [-0.26, 2.84], [-0.18, 2.96], [-0.04, 2.93], [0.06, 3.0], [0.2, 2.94], [0.3, 2.96], [0.38, 2.84], [0.34, 2.72], [0.42, 2.62], [0.3, 2.54], [0.16, 2.58], [0.04, 2.52], [-0.1, 2.58], [-0.24, 2.52], [-0.36, 2.6], [-0.44, 2.72]];
            bars(s, wall, 0.022, z, z + 0.03, W);
            bars(s, wall.map(([x, y]) => [x * 1.08, 2.74 + (y - 2.74) * 1.18]), 0.008, z, z + 0.012, ink);
            s.nearOnly(() => { for (let i = 0; i < 110; i++) { const a = h(i) * 6.28, r = Math.sqrt(h(i + 200)), x = Math.cos(a) * r * 0.33, y = 2.745 + Math.sin(a) * r * 0.16; s.block([x, y, z + 0.01], [0.022 + 0.026 * h(i + 1), 0.016 + 0.02 * h(i + 2), 0.02 + 0.02 * h(i + 3)], i % 3 ? W : ink); } });
            s.frustum([[-0.03, z], [0, z], [0, z + 0.035], [-0.03, z + 0.035]], [[-0.016, z], [-0.014, z], [-0.014, z + 0.02], [-0.016, z + 0.02]], 2.76, 2.98, W);
            for (const y of [2.47, 2.45]) bars(s, range(-0.46, 0.46, 12).map((x) => [x, y + 0.012 * Math.sin(x * 14)]), 0.006, z, z + 0.012, ink);
            for (let i = 0; i < 16; i++) { const x = -0.45 + i * 0.06; s.block([x, 2.375, z + 0.01], [0.045, 0.05, 0.03], i % 2 ? W : ink); s.block([x, 2.41, z + 0.01], [0.03, 0.03, 0.028], W, { rz: 45 }); }
            bars(s, [[-0.3, 2.4], [-0.22, 2.55]], 0.018, z, z + 0.02, W); bars(s, [[0.2, 2.42], [0.16, 2.57]], 0.018, z, z + 0.02, W);
          } else {
            for (const [y, a, b] of [[3.02, 0.05, 5], [2.92, 0.07, 3], [2.78, 0.06, 6], [2.64, 0.05, 4], [2.5, 0.04, 7]]) bars(s, range(-0.46, 0.46, 14).map((x) => [x, y + a * Math.sin(x * b + y * 9)]), 0.012, z, z + 0.015, ink);
            s.block([0.2, 3.07, z + 0.01], [0.09, 0.06, 0.03], W); s.block([0.23, 3.12, z + 0.01], [0.02, 0.08, 0.03], W);
            s.nearOnly(() => { for (let i = 0; i < 90; i++) { const x = -0.45 + 0.9 * h(i), y = 2.4 + 0.42 * h(i + 60) * (0.6 + 0.4 * Math.abs(x)); s.block([x, y, z + 0.012], [0.012, 0.035, 0.024], i % 3 ? W : ink); if (i % 4 === 0) s.block([x + 0.008, y + 0.035, z + 0.012], [0.004, 0.06, 0.01], ink); } });
          }
          inscribe(s, f > 0 ? [['DAS BEFESTIGTE WIEN ZUR', 0.045, 2.2, -0.9], ['ZEIT DER BELAGERUNG 1683', 0.045, 2.11, -0.9], ['GEWIDMET VON DEN INNUNGEN OESTERREICHS 1936', 0.03, 2.03, -0.9]] : [['ABSTIEG DES ENTSATZHEERES', 0.045, 2.2, -0.9], ['VOM KAHLENBERG 1683', 0.045, 2.11, -0.9]], 0.02, '#2e2a25', { face: 'sans', depth: 0.008 });
        });

      // granite pedestal and bronze plinth
      const zc = -0.8;
      s.frustum([[-0.7, zc - 0.5], [0.7, zc - 0.5], [0.7, zc + 0.5], [-0.7, zc + 0.5]], [[-0.69, zc - 0.49], [0.69, zc - 0.49], [0.69, zc + 0.49], [-0.69, zc + 0.49]], 0.2, 0.36, GR);
      s.frustum([[-0.66, zc - 0.46], [0.66, zc - 0.46], [0.66, zc + 0.46], [-0.66, zc + 0.46]], [[-0.6, zc - 0.42], [0.6, zc - 0.42], [0.6, zc + 0.42], [-0.6, zc + 0.42]], 0.36, 1.34, GR);
      s.at({ pos: [0, 0.36, zc + 0.46], rx: -2.3 }, () => inscribe(s, [['P. MARKUS VON AVIANO', 0.078, 0.74, -1.12], ['DIE SEELE DER BEFREIUNG WIENS', 0.055, 0.62, -1.12], ['XII. SEPTEMBER MDCLXXXIII', 0.055, 0.5, -1.12]], 0, '#23282a', { depth: 0.008, fat: 0.014 }));
      s.block([0, 1.41, zc], [1.06, 0.14, 0.76], 'bronzeDark');

      // the friar lifting his crucifix, the left hand spread before his breast
      s.tone = '#5b6057';
      const G = 1.48, K = 1.36;
      const at = (x: number, y: number, z: number): V3 => [x * K, G + y * K, zc + z * K];
      s.piece(() => {
        const j = pose(s, at(0.0, 0.96, -0.02), [-0.02, 1, 0], [0.05, 0, 1], K, {
          dress: 'robe', hair: 'tonsure', beard: 'long', girth: 1.14, age: 0.6, headScale: 1.12, side: -3, traits: { nose: 1.1, brow: 1.1 }, head: { yaw: 8, pitch: -10, tilt: 4 },
          footL: at(0.13, 0.06, 0.02), footR: at(-0.1, 0.06, 0.16), toes: 14,
          handR: at(-0.29, 1.86, 0.16), elbowR: [-1, -0.2, -0.2], holdR: [0, 1, 0], handL: at(-0.06, 1.33, 0.27), elbowL: [1, -0.8, -0.1], palmL: { palm: [-0.5, 0, 0.85], dir: [-0.35, 1, 0.1], curl: 0.25, spread: 0.7 },
        });
        // habit falling in heavy pipes from the girdle to the feet
        skirt(s, j, [[1.06, 0.185, 0.15], [0.8, 0.215, 0.18, 0, 0.01], [0.4, 0.26, 0.225, 0, 0.03], [0.05, 0.3, 0.265, 0.01, 0.05]], { folds: 12, amp: 0.04, thick: 0.04, hem: 0.02, seed: 4 });
        // short mantle open in front, hanging to the knees at the back and sides
        const w = j.W, cl = { thick: 0.036, amp: 0.045, top: 0.25, hem: 0.03 };
        drape(s, [
          [w(-0.1, 1.5, 0.09), w(-0.17, 1.5, 0.0), w(-0.1, 1.53, -0.1), w(0, 1.54, -0.12), w(0.1, 1.53, -0.1), w(0.17, 1.5, 0.0), w(0.12, 1.49, 0.09)],
          [w(-0.27, 1.32, 0.1), w(-0.31, 1.3, -0.05), w(-0.17, 1.26, -0.2), w(0, 1.26, -0.23), w(0.17, 1.26, -0.2), w(0.29, 1.3, -0.05), w(0.24, 1.3, 0.11)],
          [w(-0.35, 1.02, 0.06), w(-0.38, 1.0, -0.1), w(-0.2, 0.98, -0.25), w(0, 0.98, -0.28), w(0.2, 0.98, -0.25), w(0.33, 1.0, -0.08), w(0.3, 1.0, 0.09)],
          [w(-0.42, 0.74, 0.03), w(-0.42, 0.72, -0.14), w(-0.22, 0.7, -0.3), w(0, 0.7, -0.33), w(0.22, 0.7, -0.3), w(0.37, 0.72, -0.1), w(0.34, 0.72, 0.08)],
        ], { ...cl, folds: 13 });
        // cowl rolled round the neck, its point on the back
        s.tube([w(-0.03, 1.45, 0.16), w(-0.095, 1.51, 0.11), w(-0.125, 1.56, 0.0), w(-0.07, 1.6, -0.09), w(0.07, 1.6, -0.09), w(0.125, 1.56, 0.0), w(0.095, 1.51, 0.11), w(0.03, 1.45, 0.16)], 0.045, { k: 0.02 });
        s.ell(w(0, 1.42, -0.19), [0.17, 0.2, 0.09], { k: 0.04 });
        for (const e of [[j.elbowR, j.handR], [j.elbowL, j.handL]] as Array<[V3, V3]>) { const d = norm(sub(e[1], e[0])); const c = add(e[1], mul(d, -0.12)); s.ring(c, 0.075, 0.022, d, { k: 0.01 }); s.limb(e[0], c, 0.105, 0.085, { k: 0.03, folds: { n: 5, amp: 0.012 } }); }
        const f = (x: number, y: number, up: number) => onto(s, w(x, y, 0.1), sub(w(0, 1, 1), w(0, 1, 0)), up);
        // knotted cord and rosary
        s.tube(range(0, 360, 20).map((g) => { const q = (g * Math.PI) / 180; return onto(s, w(0, 1.07, 0), sub(w(Math.sin(q), 1, Math.cos(q)), w(0, 1, 0)), 0.012); }), 0.022, { k: 0.004 });
        s.tube([1.07, 0.95, 0.8, 0.65, 0.5].map((y) => f(-0.12 - (1.07 - y) * 0.05, y, 0.016)), 0.019, { k: 0.003 });
        for (const y of [0.78, 0.64, 0.5]) s.ball(f(-0.12 - (1.07 - y) * 0.05, y, 0.012), 0.034, { k: 0.003 });
        for (let i = 0; i < 17; i++) { const a = (i / 16) * Math.PI; s.ball(f(0.12 - Math.cos(a) * 0.035, 1.05 - Math.sin(a) * 0.36, 0.01), 0.02, { k: 0.002 }); }
        for (const q of [j.footL, j.footR]) s.slab(add(q, [0, -0.055, 0.05]), [0.14, 0.04, 0.34], 0.015, { k: 0.01 });
      }, 0.028);
      // crucifix
      s.piece(() => {
        s.at({ pos: [-0.13 * K, -0.02 * K, -0.04 * K] }, () => {
        s.limb(at(-0.165, 1.76, 0.235), at(-0.14, 2.3, 0.225), 0.026, 0.024, { squash: [[0, 0, 1], 0.7] });
        s.limb(at(-0.245, 2.17, 0.225), at(-0.05, 2.165, 0.225), 0.022, 0.022, { k: 0.004, squash: [[0, 0, 1], 0.7] });
        s.tube([at(-0.146, 2.15, 0.245), at(-0.142, 2.08, 0.25), at(-0.15, 1.99, 0.245)], [0.02, 0.024, 0.01], { k: 0.004 });
        for (const x of [-1, 1]) s.limb(at(-0.147, 2.13, 0.242), at(-0.147 + x * 0.075, 2.17, 0.242), 0.011, 0.008, { k: 0.004 });
        s.ball(at(-0.144, 2.18, 0.25), 0.024, { k: 0.003 });
        });
      }, 0.014);

      // wrought-iron gate: two leaves of turned bars between panels of scrollwork with a Turk or a cuirassier in each
      const GZ = -0.12;
      s.block([0, 0.24, GZ], [2 * O, 0.12, 0.07], IR);
      s.block([0, 1.62, GZ], [2 * O, 0.05, 0.08], IR);
      s.block([0, 1.57, GZ], [2 * O, 0.025, 0.05], IR);
      for (const x of [-O + 0.04, -0.74, 0, 0.74, O - 0.04]) {
        s.block([x, 0.93, GZ], [0.075, 1.4, 0.07], IR);
        for (let i = 0; i < 5; i++) s.at({ pos: [x, 0.42 + i * 0.26, GZ + 0.035], rx: 90 }, () => s.lathe([[0.03, 0], [0.026, 0.012], [0.01, 0.018], [0, 0.018]], '#6a7077', 10));
      }
      for (const f of [-1, 1])
        for (let i = 1; i < 6; i++) {
          const x = f * (0.02 + i * 0.12);
          s.lathe([[0.012, 0.3], [0.012, 0.52], [0.026, 0.58], [0.012, 0.64], [0.014, 0.8], [0.03, 0.9], [0.014, 1.0], [0.012, 1.18], [0.026, 1.24], [0.012, 1.3], [0.012, 1.56]], IR, 6, x, GZ);
          s.nearOnly(() => { for (const g of [-1, 1]) for (const [y, q] of [[1.48, 1], [0.36, -1]]) bars(s, range(0, 5, 7).map((a) => [x + g * (0.034 - 0.02 * (a / 5)) + Math.cos(a) * 0.022 * g, y + q * Math.sin(a) * 0.028]), 0.009, GZ - 0.006, GZ + 0.006, IR); });
        }
      for (const f of [-1, 1]) s.block([f * 0.17, 1.12, GZ + 0.045], [0.26, 0.06, 0.02], '#6a7077');
      s.piece(() => {
        for (const f of [-1, 1]) {
          const c0 = f * 1.09;
          for (const [cy, r, d] of [[1.2, 0.27, 1], [0.6, 0.27, -1]]) {
            const spiral = range(0, 1, 26).map((t): V3 => { const a = (0.2 + t * 7.6) * d * f, q = r * (1 - 0.42 * t); return [c0 + Math.cos(a) * q, cy + Math.sin(a) * q, GZ + 0.014 * Math.sin(t * 9)]; });
            s.tube(spiral, spiral.map((_, i) => 0.017 - 0.006 * (i / 26)), { m: IR, k: 0.004 });
            // acanthus wrapped on the scroll
            for (let i = 2; i < 24; i += 3) { const p = spiral[i], n = norm(sub(spiral[i + 1], p)); s.tube([p, add(p, add(mul(n, 0.045), [n[1] * 0.026, -n[0] * 0.026, 0.012])), add(p, add(mul(n, 0.085), [n[1] * 0.05, -n[0] * 0.05, 0.004]))], [0.012, 0.018, 0.005], { m: IR, k: 0.004 }); }
            // half figure growing out of the leafwork
            const H = (x: number, y: number, z = 0): V3 => [c0 + x * f, cy + 0.0 + y, GZ + z];
            s.ball(H(0, 0.115, 0.012), 0.026, { m: IR, k: 0.004 });
            s.limb(H(0, 0.145, 0.01), H(0, 0.17, 0.01), 0.026, 0.016, { m: IR, k: 0.004 });
            s.limb(H(0, 0.07, 0.01), H(0, 0.0, 0.01), 0.038, 0.026, { m: IR, k: 0.008 });
            s.tube([H(0.03, 0.07, 0.015), H(-0.02, 0.045, 0.04), H(-0.075, 0.06, 0.02)], [0.016, 0.014, 0.011], { m: IR, k: 0.004 });
            s.tube([H(-0.02, 0.0), H(0.01, -0.06), H(0.055, -0.1), H(0.1, -0.08)], [0.034, 0.026, 0.016, 0.008], { m: IR, k: 0.006 });
            if (cy > 1) { s.tube([H(-0.1, 0.13), H(-0.13, 0.06), H(-0.09, -0.01)], 0.007, { m: IR, k: 0.002 }); s.limb(H(-0.16, 0.06), H(0.01, 0.06), 0.006, 0.006, { m: IR, k: 0.002 }); } else s.limb(H(-0.09, 0.17), H(-0.075, -0.06), 0.007, 0.007, { m: IR, k: 0.002 });
          }
          // small volutes filling the corners
          for (const [x, y] of [[-0.27, 0.9], [0.27, 0.9], [-0.27, 1.48], [0.27, 0.34]]) { const v = spline(range(0, 5.5, 8).map((a): V3 => [c0 + f * x + Math.cos(a) * (0.055 - 0.007 * a), y + Math.sin(a) * (0.055 - 0.007 * a), GZ]), 2); s.tube(v, 0.01, { m: IR, k: 0.003 }); }
        }
      }, 0.0125);
    },
  },
  {
    id: 'mahnmal',
    name: 'Monument against War and Fascism',
    place: 'Albertinaplatz (Helmut-Zilk-Platz)',
    artist: 'Alfred Hrdlicka',
    year: '1988',
    about: 'Built where the Philipphof was bombed in 1945, burying hundreds in its cellar. The Gate of Violence in Mauthausen granite and marble, the bronze Jew forced to scrub the street, Orpheus entering Hades, and the 8.4 m Stone of the Republic inscribed with the declaration of 27 April 1945.',
    x: -75.6,
    z: 162.0,
    facing: 200,
    photo: 'mahnmal',
    clear: 13,
    build: (s) => {
      const gr = '#8f9397', mb = '#e4e1d8', warm = '#cfc5ae', bz = '#4a4f47';
      s.nearTris = 150000;
      s.farTris = 30000;
      s.headFocus = 2;
      type O = Parameters<typeof pose>[5];
      const h = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      const cloth = (rails: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, rails, { thick: 0.05, amp: 0.05, folds: 6, top: 0.5, hem: 0.03, ...o });

      // ---- Gate of Violence: two blocks of Mauthausen granite, sloping off outward, z 7.6 = its middle
      const Z = 7.6;
      s.piece(() => {
        flat2(s, [[-0.42, 0], [-0.4, 2.42], [-0.7, 2.42], [-1.42, 2.4], [-1.75, 2.12], [-2.5, 1.25], [-2.6, 1.0], [-2.62, 0.5], [-2.62, 0]], [], () => 0.85, () => 0, { pos: [0, 0, Z], m: gr, rough: 0.03, crisp: true });
        flat2(s, [[0.44, 0], [0.42, 2.42], [0.8, 2.42], [1.7, 2.4], [1.95, 2.3], [2.48, 1.8], [2.58, 1.55], [2.6, 0.8], [2.6, 0]], [], () => 0.85, () => 0, { pos: [0, 0, Z], m: gr, rough: 0.03, crisp: true });
      }, 0.06);
      // x and y as in the photo from the front, d = distance before (+) or behind the middle of the gate
      const P = (px: number, py: number, d: number): V3 => [(px - 457) * 0.0067, 2.4 + (620 - py) * 0.00615, Z + d];
      const out = (l: Array<[number, number]>) => l.map(([a, b]): [number, number] => { const p = P(a, b, 0); return [p[0], p[1]]; });
      s.tone = mb;
      const body = (p: V3, up: V3, dir: V3, k: number, o: O) => pose(s, p, up, dir, k, { dress: 'nude', muscle: 1.25, ...o });
      // rubble of unfinished stone
      const chips = (pts: V3[], r: number, seed: number) => pts.forEach((p, i) => s.ell(p, [r * (0.8 + h(seed + i)), r * (0.6 + 0.6 * h(seed + i * 3)), r * (0.7 + 0.6 * h(seed + i * 5))], { k: r * 0.5, rz: 90 * h(i + seed), ry: 60 * h(i * 2 + seed) }));

      // left: a slab polished on its broad faces, men hanged and beaten along its outer edge
      s.piece(() => {
        flat2(s, out([[330, 150], [385, 172], [428, 205], [436, 300], [428, 420], [402, 560], [372, 622], [268, 622], [282, 500], [276, 400], [282, 290], [302, 215]]), [], (y) => 0.72 - 0.03 * (y - 2.4), () => 0, { pos: [0, 0, Z], rough: 0.004 });
        flat2(s, out([[300, 170], [335, 150], [330, 620], [246, 622], [250, 400], [280, 250]]), [], () => 0.6, () => 0, { pos: [0, 0, Z], rough: 0.13 });
      }, 0.04);
      s.piece(() => {
        body(P(282, 455, 0.56), [0.06, 1, 0], [-0.75, 0, 0.6], 1.02, { head: { pitch: 34, tilt: 14 }, handR: P(250, 395, 0.72), handL: P(296, 395, 0.76), elbowL: [0.5, -1, 0.6], elbowR: [-1, -0.5, 0], footL: P(290, 604, 0.62), footR: P(268, 604, 0.5) });
        cloth([[P(262, 425, 0.66), P(280, 430, 0.78), P(304, 425, 0.74)], [P(262, 500, 0.66), P(284, 510, 0.82), P(312, 500, 0.72)], [P(266, 600, 0.64), P(290, 606, 0.8), P(316, 600, 0.7)]], { folds: 6 });
      }, 0.034);
      s.piece(() => {
        body(P(246, 440, 0.1), [0.02, 1, 0.05], [1, 0, 0.35], 1.0, { head: { pitch: 20 }, handR: P(238, 330, 0.35), handL: P(270, 345, -0.1), footL: P(252, 604, 0.0), footR: P(256, 590, 0.24), kneeR: [1, 0, 0.3] });
        body(P(256, 430, -0.42), [-0.05, 1, 0], [-0.3, 0, -1], 1.0, { head: { pitch: 30, tilt: -20 }, handL: P(272, 300, -0.6), handR: P(258, 285, -0.3), elbowL: [0, 0, -1], elbowR: [0, 1, 0], footL: P(262, 604, -0.5), footR: P(250, 600, -0.3) });
      }, 0.034);
      s.piece(() => {
        // two more strung up above them from a beam
        body(P(278, 300, 0.34), [0.12, 1, 0.1], [-1, 0, 0.5], 0.85, { head: { pitch: 40, tilt: 20 }, handL: P(306, 185, 0.4), handR: P(292, 180, 0.2), footL: P(262, 420, 0.42), footR: P(258, 400, 0.26), kneeL: [-1, 0, 0.3], kneeR: [-1, 0, 0] });
        body(P(280, 305, -0.3), [0.1, 1, -0.1], [-1, 0, -0.4], 0.85, { head: { pitch: 35, tilt: -20 }, handL: P(300, 190, -0.2), handR: P(304, 188, -0.45), footL: P(262, 415, -0.3), footR: P(262, 420, -0.45), kneeL: [-1, 0, 0], kneeR: [-1, 0, -0.3] });
        s.limb(P(296, 182, 0.68), P(300, 186, -0.62), 0.05, 0.05, { k: 0.03 });
        s.limb(P(262, 520, 0.62), P(262, 420, -0.6), 0.035, 0.035, { k: 0.02 });
        chips(range(0, 1, 9).map((t) => P(250 + 12 * h(t * 9), 612, 0.62 - 1.2 * t)), 0.09, 3);
      }, 0.034);

      // right: the taller block, on its front the woman in labour over a man bent double
      s.piece(() => {
        flat2(s, out([[478, 82], [520, 70], [560, 58], [600, 78], [640, 130], [668, 200], [690, 290], [700, 400], [704, 520], [735, 590], [735, 622], [536, 622], [524, 480], [508, 330], [488, 220], [480, 140]]), [], (y) => 0.6 - 0.05 * (y - 2.4), () => -0.05, { pos: [0, 0, Z], rough: 0.16 });
        chips(range(0, 1, 13).map((t) => P(545 + t * 185, 606 + 8 * h(t * 7), 0.56 + 0.12 * h(t * 5))), 0.11, 20);
        chips(range(0, 1, 7).map((t) => P(722, 610 - 90 * h(t * 9), 0.5 - 1.0 * t)), 0.12, 40);
      }, 0.045);
      s.piece(() => {
        const W = body(P(655, 268, 0.62), [-0.2, 1, -0.02], [0.3, 0.1, 1], 1.18, {
          female: true, hair: 'long', muscle: 1.05, head: { pitch: -40, tilt: 18 }, handL: P(605, 78, 0.5), handR: P(582, 62, 0.52), elbowL: [1, 0.3, 0.2], elbowR: [-1, 0, 0.4],
          footL: P(712, 470, 0.42), kneeL: [1, 0.2, 0.7], footR: P(545, 548, 0.72), kneeR: [0.7, 0.1, 1],
        });
        s.ell(W.W(0, 1.1, 0.12), [0.2, 0.21, 0.19], { k: 0.06 });
        strands(s, add(W.head, [0, 0.05, -0.05]), P(690, 190, 0.45), 0.1, 10, 0.03, undefined, 0.4);
        // cloth held up over the raw stone
        cloth([[P(482, 84, 0.58), P(532, 100, 0.72), P(584, 58, 0.62)], [P(496, 112, 0.64), P(545, 128, 0.8), P(596, 82, 0.68)], [P(512, 125, 0.6), P(548, 140, 0.7), P(590, 108, 0.62)]], { folds: 4, amp: 0.06 });
      }, 0.034);
      s.piece(() => {
        body(P(556, 285, 0.66), [0.14, -1, 0.34], [0.1, -0.3, -1], 1.12, { head: { pitch: 20, tilt: 16 }, hair: 'short', handL: P(602, 480, 0.78), handR: P(552, 470, 0.84), elbowL: [1, 0, 0.5], elbowR: [-1, 0, 0.4], footL: P(562, 560, 0.62), footR: P(526, 556, 0.6), kneeL: [0.2, -0.6, 1], kneeR: [-1, -0.4, 0.8] });
      }, 0.034);
      // its back: soldier's head in helmet and gas mask above a kneeling torso and a booted figure
      s.piece(() => {
        const c: V3 = [0.72, 5.25, Z - 0.62];
        const H = (x: number, y: number, z: number): V3 => add(c, [-x, y, -z]);
        s.ell(H(0, -0.05, 0), [0.23, 0.34, 0.26], { k: 0.05 });
        s.ell(H(0, 0.16, -0.02), [0.29, 0.25, 0.31], { k: 0.01 });
        s.ring(H(0, 0.09, 0.0), 0.29, 0.03, [0, 1, 0.12], { k: 0.01 });
        for (const f of [-1, 1]) { s.drum(H(f * 0.1, -0.03, 0.16), H(f * 0.11, -0.03, 0.27), 0.075, { k: 0.01 }); s.ring(H(f * 0.11, -0.03, 0.27), 0.072, 0.018, [f * 0.1, 0, 1], { k: 0.004 }); s.drum(H(f * 0.11, -0.03, 0.262), H(f * 0.12, -0.03, 0.32), 0.056, { cut: true, k: 0.004 }); }
        s.limb(H(0, -0.18, 0.16), H(0.04, -0.26, 0.4), 0.11, 0.1, { k: 0.02 });
        s.ring(H(0.04, -0.27, 0.42), 0.1, 0.025, [0.1, -0.2, 1], { k: 0.004 });
        for (let i = 0; i < 5; i++) s.ball(H(0.04 + 0.045 * Math.sin(i * 1.257), -0.27 + 0.045 * Math.cos(i * 1.257), 0.425), 0.016, { cut: true, k: 0.002 });
      }, 0.028);
      s.piece(() => {
        const at = (x: number, y: number, d: number): V3 => [x, y, Z - d];
        body(at(1.35, 3.2, 0.6), [0.06, 1, -0.12], [-0.25, 0, -1], 1.35, { hair: 'long', beard: 'full', head: { pitch: 24, tilt: -12, yaw: 20 }, handR: at(0.95, 4.35, 0.9), elbowR: [1, 0.2, -1], handL: at(1.02, 4.05, 0.86), elbowL: [-0.4, -0.8, -1], footL: at(0.95, 2.52, 0.5), footR: at(1.75, 2.52, 0.5), kneeL: [-0.5, -0.5, -1], kneeR: [0.5, -0.5, -1] });
        const B = body(at(0.68, 3.35, 0.62), [0.03, 1, 0], [-0.8, 0, -0.8], 0.98, { hat: 'morion', head: { pitch: 10 }, handR: at(0.6, 3.95, 0.98), handL: at(0.95, 3.8, 0.86), footL: at(0.7, 2.46, 0.62), footR: at(0.52, 2.46, 0.56) });
        for (const f of [B.kneeL, B.kneeR]) s.ring(add(f, [0, -0.08, 0]), 0.075, 0.02, [0, 1, 0], { k: 0.01 });
        s.ring(B.W(0, 1.02, 0), 0.165, 0.025, [0, 1, 0], { k: 0.01 });
        chips(range(0, 1, 9).map((t) => at(0.55 + 1.2 * t, 2.47, 0.66 + 0.1 * h(t * 9))), 0.11, 60);
      }, 0.034);
      s.piece(() => {
        // man crushed against the outer side
        body([1.62, 3.5, Z + 0.05], [-0.1, 1, 0.1], [-1, 0, 0.1], 1.12, { head: { pitch: -20, yaw: 30 }, handL: [1.35, 5.0, Z - 0.4], handR: [1.32, 4.9, Z + 0.42], elbowL: [1, 0, -1], elbowR: [1, 0, 1], footL: [1.66, 2.5, Z - 0.25], footR: [1.76, 2.62, Z + 0.32], kneeR: [1, 0, 0.6], kneeL: [0.6, 0, -0.6] });
      }, 0.034);

      // ---- the Jew forced to scrub the street, bronze, his face to the gate
      s.tone = bz;
      s.at({ pos: [0.05, 0, 5.4] }, () => {
        s.piece(() => {
          // hacked mass: half-axes r round c, squared by the power n
          const hewn = (c: V3, r: V3, amp: number, n = 2.6, k = 0.04) => s.shape((x, y, z) => {
            const q = (Math.abs((x - c[0]) / r[0]) ** n + Math.abs((y - c[1]) / r[1]) ** n + Math.abs((z - c[2]) / r[2]) ** n) ** (1 / n) - 1;
            return q * Math.min(...r) * 0.8 + amp * (0.75 * grain(x * 2.2, y * 2.2, z * 2.2) + 0.25 * grain(z * 6, x * 6, y * 6));
          }, c, Math.max(...r) * 1.6, { k });
          hewn([0.02, 0.24, -0.42], [0.5, 0.44, 0.58], 0.035);
          hewn([0.02, 0.1, -0.95], [0.42, 0.24, 0.32], 0.03);
          // shoulders up to his ears, forearms and fists on the ground
          for (const f of [-1, 1]) {
            hewn([f * 0.4 + 0.02, 0.36, -0.02], [0.18, 0.3, 0.24], 0.03);
            hewn([f * 0.4 + 0.02, 0.15, 0.2], [0.17, 0.15, 0.24], 0.025);
            const c: V3 = f < 0 ? [-0.33, 0.21, 0.42] : [0.37, 0.13, 0.42];
            s.ell(c, [0.145, 0.12, 0.13], { k: 0.03 });
            for (let i = 0; i < 4; i++) { const x = c[0] - 0.09 + i * 0.06; s.tube([[x, c[1] + 0.09, 0.4], [x * 1.02, c[1] + 0.075, 0.52], [x, c[1] - 0.02, 0.575], [x, c[1] - 0.075, 0.54]], [0.034, 0.038, 0.036, 0.03], { k: 0.006 }); }
          }
          hewn([-0.32, 0.05, 0.42], [0.25, 0.06, 0.19], 0.012, 5);
          // his head, larger than life, the beard reaching the pavement
          const J = pose(s, [0.04, -1.04, 0.1], [0, 1, 0.08], [0, 0.1, 1], 2.1, { dress: 'nude', hair: 'balding', beard: 'full', age: 0.9, traits: { brow: 1.2, hollow: 0.5 }, head: { pitch: -2 }, handL: [0.3, -1.6, 0.1], handR: [-0.25, -1.6, 0.1] });
          const Q = (x: number, y: number, z: number): V3 => add(J.head, [x, y, z]);
          for (const f of [-1, 1]) for (let i = 0; i < 4; i++) s.tube([Q(f * 0.13, 0.13 - i * 0.05, 0.0 - i * 0.02), Q(f * 0.185, 0.02 - i * 0.04, 0.05 - i * 0.035), Q(f * 0.2, -0.12 - i * 0.03, 0.06 - i * 0.03), Q(f * 0.175, -0.26, 0.08 - i * 0.03)], [0.03, 0.045, 0.045, 0.025], { k: 0.02 });
          s.ell(Q(0, -0.37, 0.12), [0.195, 0.3, 0.17], { k: 0.02 });
          for (let i = 0; i < 10; i++) { const u = (i / 9) * 2 - 1, on = (y: number, x: number) => Q(x, y, 0.127 + 0.17 * Math.sqrt(Math.max(0, 1 - (x / 0.195) ** 2 - ((y + 0.37) / 0.3) ** 2))); s.tube([-0.14, -0.24, -0.34, -0.44, -0.54].map((y, j) => on(y, u * [0.1, 0.155, 0.175, 0.17, 0.14][j] + 0.006 * Math.sin(i * 5 + j * 2))), [0.01, 0.016, 0.018, 0.018, 0.014], { k: 0.003 }); }
          for (const f of [-1, 1]) for (let i = 0; i < 4; i++) s.tube([Q(f * 0.012, -0.092 - i * 0.014, 0.25), Q(f * 0.08, -0.105 - i * 0.02, 0.245), Q(f * 0.17, -0.16 - i * 0.02, 0.17)], [0.018, 0.02, 0.01], { k: 0.01 });
          s.slab([0, -3, 0], [8, 6, 8], 0.01, { cut: true, k: 0.002 });
        }, 0.024);
        s.piece(() => {
          // barbed wire over his back
          const w1 = range(0, 1, 18).map((t): V3 => [-0.6 + 1.2 * t, 0.48 + 0.27 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 0.018 * Math.sin(t * 25), -0.02 + 0.05 * Math.sin(t * 9)]);
          const w2 = range(0, 1, 16).map((t): V3 => [-0.45 + 0.85 * t, 0.74 - 0.5 * Math.abs(t - 0.45) ** 1.6, -0.08 - 0.22 * t]);
          const w3 = range(0, 1, 9).map((t): V3 => [-0.6 - 0.1 * t, 0.48 - 0.46 * t, -0.02 + 0.12 * t]);
          const w4 = range(0, 1, 10).map((t): V3 => lerp([-0.38, 0.7, -0.15], [0.38, 0.45, -1.0], t));
          for (const w of [w1, w2, w3, w4]) {
            s.tube(w, 0.012, { m: '#3b3a37', k: 0.004 });
            w.forEach((p, i) => { for (let e = 0; e < (i % 3 ? 3 : 1); e++) { const g = i * 1.9 + e * 2.1; s.limb(p, add(p, [0.045 * Math.cos(g), 0.05 * Math.sin(g), 0.03 * Math.sin(g * 1.7)]), 0.012, 0.003, { m: '#3b3a37', k: 0.003 }); } });
          }
        }, 0.013);
      });

      // ---- Orpheus walking into the stone, on a granite boulder
      s.at({ pos: [-1.6, 0, -3.6], ry: 8 }, () => {
        s.piece(() => {
          boulder(s, [0.25, 0.72, -0.05], [1.95, 1.0, 1.3], 5, '#a49e92');
          s.slab([0, -1, 0], [6, 2, 6], 0.01, { cut: true, k: 0.004 });
          s.slab([-0.35, 2.56, 0], [2.4, 2, 4], 0.01, { cut: true, k: 0.02 });
        }, 0.055);
        s.tone = warm;
        s.piece(() => {
          s.shape((x, y, z) => {
            const g = grain(x * 1.6, y * 1.6, z * 1.6);
            const deep = 0.16 * Math.exp(-(((x - 0.05) / 0.42) ** 2) - ((y - 2.2) / 0.7) ** 2);
            return Math.max(-0.9 - x, x - 0.22 + 0.03 * g, 1.5 - y, y - 3.12 - 0.05 * g, -0.42 - z, z - 0.32 + deep + 0.05 * g) * 0.8;
          }, [-0.35, 2.3, -0.05], 1.2, { k: 0.03 });
          chips([[0.1, 1.62, 0.3], [0.2, 1.65, 0.1], [0.24, 1.7, -0.1], [-0.55, 1.6, 0.32], [-0.2, 1.6, 0.36], [0.05, 2.95, 0.15], [0.16, 2.8, 0.05], [0.0, 3.05, 0.0]], 0.12, 80);
          body([-0.02, 2.4, 0.34], [-0.3, 1, -0.25], [-0.75, 0, -0.65], 0.95, { muscle: 1.35, head: { pitch: 40 }, handL: [-0.35, 2.95, 0.2], handR: [0.05, 3.0, 0.22], elbowL: [-0.4, 0, 0.6], elbowR: [0.8, 0.2, 0.6], footR: [0.07, 1.62, 0.38], kneeR: [-0.4, 0, 0.6], footL: [-0.62, 1.62, 0.4], kneeL: [-0.7, 0, 0.6] });
        }, 0.034);
      });

      // ---- Stone of the Republic: 8.4 m of rough granite with the declaration of 1945
      s.at({ pos: [-4.4, 0, -10.6], ry: 12 }, () => {
        const e = (l: Array<[number, number]>) => l.map(([a, b]): [number, number] => [(a - 1190) * 0.0118, ((515 - b) / 510) * 8.4]);
        const L: Array<[number, number]> = [[1105, 515], [1108, 430], [1114, 340], [1125, 210], [1132, 130], [1141, 60], [1156, 6]], Rr: Array<[number, number]> = [[1205, 15], [1224, 58], [1240, 120], [1252, 200], [1270, 262], [1274, 310], [1264, 350], [1270, 380], [1282, 410], [1280, 515]];
        s.piece(() => flat2(s, e([...L, ...Rr]), [], (y) => 0.62 - 0.028 * y, () => 0, { pos: [0, 0, 0], m: gr, rough: 0.035, crisp: true, dressed: true }), 0.06);
        const edge = (l: Array<[number, number]>, y: number) => { const p = e(l).sort((a, b) => a[1] - b[1]); const i = Math.max(1, p.findIndex((q) => q[1] >= y)); const [a, b] = [p[i - 1], p[i]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); };
        const ink = '#6d6b66';
        // the stone shows no dots on A, O, U; words run on over the line ends
        const text = [
          'FRAUEN UND MANNER|VON OSTERREICH|IN DEN TAGEN GROSSTER|BEDRANGNIS DURCH KRIEG|UND KRIEGSFOLGEN RICH|TEN WIR AN EUCH ALLE UNS|ER WORT NUR IM RAHMEN|',
          'EINES GEEINIGTEN STAATES|UND MIT HILFE EINER GEOR|DNETEN STAATSREGIERUNG|IST RETTUNG MOGLICH DER EI|NZELNE STAATSBURGER WIE|DIE VEREINZELTE GEMEINDE|',
          'KANN NICHT SCHUTZ UND RET|TUNG BRINGEN OHNE WIEDER|AUFBAU EURES STAATES GIBT|ES KEIN HEIL FUR EUCH DIE NAZI|FASCHISTEN HABEN ZUERST AL|',
          'LE STAATLICHEN BEHORDEN UND|AMTER MIT IHREN STELLENHUN|GRIGEN PARTEIGENOSSEN BESET|ZT HABEN JETZT IN DER STUNDE DER|NOT IHRE POSTEN FEIGE IM STICHE|',
          'GELASSEN UND DAMIT LAND UND|VOLK DEM CHAOS PREISGEGEBEN DIE|STUNDE IST GEKOMMEN WO IHR SE|LBST ALLE EURE OFFENTLICHEN EIN|RICHTUNGEN AUF DEMOKRATISC|',
          'HEM WEGE WIEDER AUFBAUEN MU|SST NUNMEHR HABEN SICH AUSNA|HMSLOS ALLE ANTIFASCHISTISCH|EN PARTEIEINRICHTUNGEN DIE SOZI|ALDEMOKRATEN DIE SOZIALREVOL|',
          'UTIONARE DIE CHRISTLICHSOZIALE|N DIE KOMMUNISTISCHE PARTEI DER AN|TIFASCHISTISCHE TEIL DES LANDBUND|ES DAMIT ALLE KLASSEN UND BERU|',
          'FSSTANDE ARBEITER BAUERN UND BURG|ER ZUSAMMENGEFUNDEN UM EINE PRO|VISORISCHE REGIERUNG EINZUSETZEN|IHR ALLE ABER DIE IHR VATERLAND UND|',
          'FREIHEIT LIEBT NEHMT TEIL AN DEM WIE|DERAUFBAU DER REPUBLIK OSTERREICH|KEINE DER DREI BETEILIGTEN WELTMACH|TE WILL ANDERES ODER MEHR ALS DIE SE|',
          'LBSTANDIGKEIT UND UNABHANGIGK|EIT OSTERREICHS ALS DIE BEFREIUNG V|ON DER HITLERTYRANNEI VON AUSSEN|UND VON DEM TERROR DES FASCHISM|',
          'US IM INNEREN KEINE WILL IRGENDEI|NE GEBIETSABTRETUNG KEINE EINEN|EINGRIFF IN DIE UBERLIEFERTE INNERE STA|ATSBURGERLICHE UND WIRTSCHAFTLIC|',
          'HE ORDNUNG OSTERREICH SOLL SICH INN|ERHALB SEINER GRENZEN FREI SELBST|REGIEREN UND SELBST VERWALTEN FEIE|RLICHE ERKLARUNGEN ALLER DREI VER|',
          'BUNDETEN WELTMACHTE VERBURGEN|UNS DIESE SELBSTBESTIMMUNG DIE UNV|ERLETZLICHKEIT DES EIGENTUMS DIE FR|EIHEIT ALLER RELIGIOSEN BEKENNTNISSE|',
          'DIE STAATSBURGERLICHEN GRUNDRECH|TE UND VOR ALLEM DIE GLEICHHEIT VOR|DEM GESETZE ZUR VERWIRKLICHUNG DIE|SER BURGSCHAFTEN WERDEN DIE SOGENA|',
          'NNTEN NURNBERGER GESETZE HITLERS|SEINE RASSENGESETZE ABER AUCH ALLE|SEINE SONSTIGEN ANORDNUNGEN DIE DEN|GRUNDSATZEN UNSERER VERFASSUNG|',
          'VON 1920 WIDERSPRECHEN FUR ALLE ZE|ITEN AUFGEHOBEN UND DIE STAATSBU|RGERLICHEN GRUNDRECHTE WIEDER IN|KRAFT GESETZT WERDEN|OSTERREICHER|',
          'VERZAGT NICHT FASSET WIEDER MUT|SCHLIESST EUCH ZUSAMMEN ZUR WIEDER|AUFRICHTUNG EURES FREIEN GEMEINWE|SENS UND ZUM WIEDERAUFBAU EURER|',
          'WIRTSCHAFT VERTAGT ALLEN STREIT DER|WELTANSCHAUUNGEN BIS DAS GROSSE|WERK GELUNGEN IST UND FOLGT IN DIE|SEM GEISTE WILLIG EURER REGIERUNG ES|',
          'LEBE DAS OSTERREICHISCHE VOLK ES LEBE DIE|REPUBLIK OSTERREICH RENNER SCHARF FIGL KO|PLENIG HONNER FISCHER GERO ZIMMERMANN|',
          'BUCHINGER HEINL KORP BOHM RAAB|AUS DER REGIERUNGSERKLARUNG DER|PROVISORISCHEN STAATSREGIERUNG|WIEN 27 APRIL 1945',
        ].join('').split('|');
        let y = 7.42;
        text.forEach((t, i) => {
          const at = (part: number) => { const x0 = edge(L, y) + 0.1; return x0 + (edge(Rr, y) - 0.1 - x0) * part; };
          // title, end of the first part, call, names and date do not fill the line
          const [a, b] = i === 0 ? [0.03, 0.95] : i === 1 ? [0.16, 0.82] : t === 'KRAFT GESETZT WERDEN' ? [0, 0.6] : t === 'OSTERREICHER' ? [0.34, 0.7] : t.startsWith('BUCHINGER') ? [0, 0.82] : i === text.length - 1 ? [0.1, 0.52] : i > text.length - 4 ? [0.1, 0.95] : [0, 1];
          letter(s, t, [(at(a) + at(b)) / 2, y, 0.623 - 0.028 * y], 0.056, at(b) - at(a), ink, { face: 'humanist', fat: -0.012 });
          y -= t === 'KRAFT GESETZT WERDEN' || t === 'OSTERREICHER' ? 0.095 : t.startsWith('BUCHINGER') ? 0.11 : 0.0735;
        });
      });
    },
  },
  {
    id: 'alban-berg',
    name: 'Alban Berg Memorial',
    place: 'Herbert-von-Karajan-Platz, Staatsoper',
    artist: 'Coop Himmelb(l)au (Wolf D. Prix, Sophie Grell)',
    year: '2016',
    about: 'Aluminium loops rising from a ribbed oval plinth, given by the Alban Berg Foundation; the plinth names Schönberg, Berg and Webern, and Gustav Mahler as director of the Court Opera.',
    x: -27.7,
    z: 383.1,
    facing: 108,
    photo: 'alban-berg',
    clear: 4,
    build: (s) => {
      const al = '#b9c1c9', ink = '#7f868c';
      s.nearTris = 60000;
      s.farTris = 6000;
      // oval drum of eleven cast ribs, dented in front, its foot flaring to the right
      const H = 1.3;
      const R = (a: number, y: number) => {
        const v = Math.min(1, Math.max(0, y / H)), c = Math.cos(a), si = Math.sin(a);
        const oval = 1 / Math.hypot(si / (1.68 + 0.14 * (1 - v)), c / (1.2 + 0.1 * (1 - v)));
        const g = (m: number, w: number) => { let d = a - m; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.exp(-((d / w) ** 2)); };
        return oval - 0.17 * g(0.12, 0.42) * (0.35 + 0.65 * v) + 0.1 * g(-0.75, 0.4) * v + 0.24 * g(1.15, 0.55) * (1 - v) ** 1.6;
      };
      const wave = (a: number) => 0.045 * Math.cos(a) * Math.sin(a * 2.4 + 0.5);
      const N = 180, turn = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2);
      const row = (y: number, o: number) => turn.map((a): V3 => { const r = R(a, y) + o; return [Math.sin(a) * r, y + wave(a) * Math.min(1, (H - y) * 5, y * 6), Math.cos(a) * r]; });
      const rows = [row(0, 0.0)];
      for (let i = 0; i < 11; i++) for (const [t, o] of [[0.0, -0.02], [0.2, 0.022], [0.5, 0.036], [0.8, 0.02]]) rows.push(row(0.02 + ((i + t) / 11) * 1.1, o));
      rows.push(row(1.12, -0.016), row(1.14, 0), row(1.28, 0), row(1.3, -0.025));
      for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N; s['quad'](rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i], al); }
      const top = rows[rows.length - 1];
      for (let i = 0; i < N; i++) s['tri'](top[i], top[(i + 1) % N], [0, H, 0], al);
      for (const [x, z] of [[-1.25, -0.35], [-0.72, 0.62], [0.35, -0.3], [1.15, 0.35]]) s.lathe([[0.14, H - 0.01], [0.14, H + 0.012], [0.11, H + 0.014], [0.11, H + 0.006], [0, H + 0.006]], ink, 16, x, z);
      // cast letters running round the rim
      const write = (t: string, a0: number, y: number, h: number, out = 0.012, depth = 0.012) => {
        const hand = { face: 'sans', depth, track: 0.08 } as const;
        let a = a0, done = 0;
        [...t].forEach((ch, i) => {
          if (ch === ' ') return;
          const mid = measure(t.slice(0, i + 1), h, hand) - measure(ch, h, hand) / 2;
          for (let k = 0; k < 4; k++) a += (mid - done) / 4 / Math.hypot(R(a, y), (R(a + 0.01, y) - R(a, y)) / 0.01);
          done = mid;
          const r = R(a, y), d = 0.004;
          const p = [Math.sin(a) * r, y, Math.cos(a) * r], q = [Math.sin(a + d) * R(a + d, y), y, Math.cos(a + d) * R(a + d, y)];
          s.at({ pos: [p[0], y + wave(a) * Math.min(1, (H - y) * 5), p[2]], ry: (Math.atan2(-(q[2] - p[2]), q[0] - p[0]) * 180) / Math.PI }, () => letter(s, ch, [0, 0, out], h, undefined, ink, hand));
        });
      };
      write('ARNOLD SCHÖNBERG (1874-1951)', -1.62, 1.21, 0.07);
      write('ALBAN BERG (1885-1935)', -0.32, 1.21, 0.07);
      write('ANTON WEBERN (1883-1945)', 0.72, 1.21, 0.07);
      write('HOFOPERNDIREKTOR GUSTAV MAHLER (1860-1911)', 2.18, 1.21, 0.075);
      write('IM GEDENKJAHR 2015 VON DER ALBAN BERG STIFTUNG GEWIDMET', 2.45, 0.77, 0.045, 0.024, 0.02);
      write('ENTWURF UND REALISIERUNG: WOLF D. PRIX - SOPHIE GRELL, COOP HIMMELB(L)AU', 2.3, 0.67, 0.045, 0.024, 0.02);

      const px = (p: number) => (p - 914) / 143, py = (p: number) => H + (770 - p) / 143;
      // tall narrow loop, seen edge-on from the front, leaning in at its foot
      s.piece(() => {
        const out: Array<[number, number]> = [[-0.02, 5.1], [0.09, 4.98], [0.19, 4.65], [0.25, 4.2], [0.31, 3.4], [0.42, 2.3], [0.56, 1.2], [0.6, 0.75], [0.56, 0.35], [0.56, -0.02], [0.2, -0.02], [0.16, 0.5], [0.04, 1.2], [-0.12, 2.1], [-0.24, 3.1], [-0.29, 4.0], [-0.23, 4.6], [-0.12, 5.0]];
        const hole: Array<[number, number]> = [[-0.05, 3.85], [0.03, 3.65], [0.11, 3.1], [0.23, 2.2], [0.4, 1.2], [0.46, 0.82], [0.38, 0.66], [0.27, 0.74], [0.13, 1.3], [-0.01, 2.1], [-0.14, 3.0], [-0.14, 3.6]];
        flat2(s, out, [hole], (v) => 0.155 - 0.02 * (v < 1 ? 1 - v : 0), (_, v) => -1.47 + 0.36 * (1 - Math.min(1, v / 3.6)) ** 1.3, { pos: [0, H, -0.72], m: al, turn: true });
      }, 0.03);
      // round-headed loop, its legs drawing together
      s.piece(() => {
        const u = (p: number) => ((p - 825) / 143) * 0.96, v = (p: number) => (775 - p) / 143;
        const g = (l: Array<[number, number]>) => l.map(([a, b]): [number, number] => [u(a), v(b)]);
        flat2(s, g([[835, 205], [868, 222], [895, 265], [912, 330], [914, 400], [903, 500], [878, 610], [848, 720], [832, 778], [803, 778], [815, 720], [838, 620], [862, 520], [876, 430], [874, 360], [860, 310], [842, 292], [822, 300], [802, 335], [786, 400], [775, 500], [770, 620], [771, 778], [737, 778], [737, 620], [741, 480], [752, 380], [772, 295], [803, 225]]), [], (y) => 0.17 - 0.03 * (y < 1 ? 1 - y : 0), () => 0, { pos: [px(825), H, 0.2], ry: 22, m: al });
      }, 0.03);
      // sail: a horn, a deep curve and the long blade coming down to a point
      s.piece(() => {
        const g = (l: Array<[number, number]>) => l.map(([a, b]): [number, number] => [px(a), (770 - b) / 143]);
        flat2(s, g([[768, 552], [786, 602], [815, 634], [856, 642], [893, 618], [950, 545], [1020, 455], [1072, 392], [1104, 372], [1108, 398], [1090, 440], [1078, 490], [1082, 560], [1103, 680], [1122, 772], [1104, 772], [1062, 700], [1022, 648], [985, 616], [945, 625], [908, 662], [884, 710], [866, 772], [818, 772], [802, 700], [780, 630]]), [], (y) => 0.075 + 0.03 * Math.min(1, y), (a) => -0.15 - 0.3 * a, { pos: [0, H, 0], m: al });
        const Q = (a: number, b: number, z: number): V3 => [px(a), py(b), z - 0.15 - 0.3 * px(a)];
        s.sheet([
          [Q(768, 552, -0.1), Q(815, 632, -0.12), Q(856, 640, -0.14), Q(893, 616, -0.16), Q(950, 543, -0.18), Q(1020, 453, -0.18), Q(1072, 390, -0.14), Q(1104, 370, -0.05)],
          [Q(775, 575, 0.08), Q(812, 668, 0.14), Q(860, 684, 0.18), Q(903, 655, 0.22), Q(960, 588, 0.24), Q(1024, 512, 0.22), Q(1072, 446, 0.14), Q(1107, 380, 0.05)],
        ], 0.06, { m: al, k: 0.03 });
      }, 0.03);
    },
  },
  {
    id: 'operngasse-relief',
    name: 'Muses of Music and Theatre',
    place: 'Operngasse 8 / Opernring 4',
    artist: 'Ernst Wenzelis',
    year: '1956',
    about: 'Stone group set into the corner of the rebuilt house at Operngasse 8 facing the opera: a muse with a lyre and a second holding a bearded theatre mask, above a bronze plaque.',
    x: -150.3,
    z: 346.1,
    y: 3.8,
    facing: 155,
    photo: 'operngasse-relief',
    clear: 1,
    build: (s) => {
      const st = '#bdb29b', slab = '#ded8cb';
      s.tone = st;
      s.nearTris = 75000;
      s.farTris = 9000;
      // marble console with the slanting bronze plaque
      s.frustum([[-0.42, -0.4], [0.5, -0.4], [0.5, 0.16], [-0.42, 0.16]], [[-0.55, -0.4], [0.53, -0.4], [0.53, 0.5], [-0.55, 0.5]], 0, 0.8, slab);
      s.frustum([[-0.58, -0.4], [0.55, -0.4], [0.55, 0.38], [0.36, 0.6], [-0.58, 0.6]], [[-0.58, -0.4], [0.55, -0.4], [0.55, 0.38], [0.36, 0.6], [-0.58, 0.6]], 0.8, 1.12, slab);
      const tilt = (Math.atan2(0.34, 0.8) * 180) / Math.PI;
      s.at({ pos: [-0.02, 0.4, 0.335], rx: tilt }, () => {
        s.block([0, 0.01, 0.012], [0.86, 0.62, 0.03], 'bronzeDark');
        for (const x of [-0.4, 0.4]) for (const y of [-0.27, 0.29]) s.lathe([[0.014, 0.0], [0.012, 0.01], [0, 0.012]], '#5d6a5c', 8, x, y);
        inscribe(s, [['BUNDESTHEATER', 0.036, 0.17], ['WIEDERAUFBAU', 0.036, 0.07], ['MUSIK UND THEATER', 0.036, -0.03], ['ERNST WENZELIS 1956', 0.036, -0.13]], 0.027, '#5d6a5c', { face: 'sans', depth: 0.004 });
      });
      const P = (px: number, py: number, z: number): V3 => [(px - 205) * 0.00389, 1.12 + (790 - py) * 0.00389, z];
      // block left standing behind the group and the chiselled steps under their feet
      s.piece(() => {
        s.shape((x, y, z) => {
          const w = Math.max(-0.42 - x, x - (0.49 - 0.02 * y), z + 0.12, -0.4 - z, 1.1 - y, y - (x > 0.28 ? 2.95 : 3.1));
          return w + 0.012 * grain(x * 2, y * 2, z * 2);
        }, [0, 2.0, -0.2], 1.4, { m: st, k: 0.02 });
        for (const [x0, x1, top, z] of [[100, 150, 690, 0.12], [140, 186, 668, 0.36], [184, 215, 645, 0.28], [212, 240, 628, 0.25], [236, 262, 640, 0.2], [258, 290, 690, 0.26], [286, 322, 700, 0.12]]) {
          const [a, b] = [P(x0, top, 0), P(x1, 790, 0)];
          s.slab([(a[0] + b[0]) / 2, (a[1] + 1.1) / 2, (z - 0.35) / 2], [b[0] - a[0], a[1] - 1.1, z + 0.35], 0.012, { rz: (x0 - 200) * 0.02, k: 0.008 });
          for (const t of [0.3, 0.7]) s.limb([a[0] + (b[0] - a[0]) * t, 1.12, z + 0.03], [a[0] + (b[0] - a[0]) * t, a[1] - 0.05, z + 0.012], 0.007, 0.005, { cut: true, k: 0.01 });
        }
      }, 0.024);
      type O = Parameters<typeof pose>[5];
      const cloth = (rails: V3[][], o: Parameters<typeof drape>[2] = {}) => drape(s, rails, { thick: 0.035, amp: 0.02, folds: 5, top: 0.5, hem: 0.01, ...o });
      const veil = (b: ReturnType<typeof pose>, l: number) => cloth([
        [b.W(-0.07, 1.8, 0.075), b.W(0, 1.835, 0.06), b.W(0.07, 1.8, 0.075)],
        [b.W(-0.115, 1.66, 0.06), b.W(-0.09, 1.76, -0.08), b.W(0, 1.78, -0.11), b.W(0.09, 1.76, -0.08), b.W(0.115, 1.66, 0.06)],
        [b.W(-0.135, 1.5, 0.05), b.W(-0.13, 1.55, -0.09), b.W(0, 1.55, -0.14), b.W(0.13, 1.55, -0.09), b.W(0.135, 1.5, 0.05)],
        [b.W(-0.15, l, 0.02), b.W(-0.16, l - 0.05, -0.1), b.W(0, l - 0.05, -0.16), b.W(0.16, l - 0.05, -0.1), b.W(0.15, l, 0.02)],
      ], { folds: 3, amp: 0.012 });
      const fem: O = { female: true, dress: 'nude', hair: 'none', headScale: 1.16, age: 0.05, girth: 1.0 };
      // Music, head bent, holding her lyre before her thigh
      s.piece(() => {
        const A = pose(s, P(130, 385, -0.02), [0.06, 1, 0], [-0.15, 0, 1], 1.27, { ...fem, side: -4, head: { pitch: 16, yaw: 14 }, handR: P(88, 392, 0.3), elbowR: [-1, -0.2, -0.4], palmR: { palm: [0.8, 0.2, -0.4], dir: [0.1, -1, 0.1], curl: 0.4 }, handL: P(152, 358, 0.34), elbowL: [0.7, 0, 0.2], palmL: { palm: [0, 0, -1], dir: [-0.1, -1, 0], curl: 0.25 }, footR: P(160, 640, 0.12), kneeR: [-0.7, 0, 0.8], footL: P(195, 640, 0.02), kneeL: [0, 0, 1] });
        veil(A, 1.4);
        // skirt knotted low on the hips
        cloth([
          [P(82, 412, 0.14), P(130, 420, 0.26), P(178, 410, 0.24)], [P(82, 470, 0.2), P(130, 480, 0.34), P(180, 470, 0.28)], [P(108, 560, 0.18), P(145, 560, 0.29), P(185, 560, 0.22)], [P(130, 625, 0.13), P(150, 628, 0.2), P(180, 625, 0.16)],
        ], { folds: 5, amp: 0.022 });
        // lyre
        const z = 0.31;
        s.tube([P(84, 298, z), P(76, 330, z), P(86, 372, z + 0.01), P(100, 402, z + 0.01), P(128, 412, z + 0.02), P(152, 400, z + 0.02), P(158, 380, z + 0.02)], [0.05, 0.04, 0.035, 0.035, 0.04, 0.035, 0.03], { k: 0.015, squash: [[0, 0, 1], 0.8] });
        s.ball(P(88, 300, z), 0.055, { k: 0.01 });
        s.slab(P(118, 358, z - 0.03), [0.26, 0.34, 0.05], 0.02, { rz: -14, k: 0.01 });
        for (let i = 0; i < 6; i++) s.limb(P(94 + i * 9, 308 + i * 6, z + 0.03), P(104 + i * 9, 400 - i * 1.5, z + 0.035), 0.009, 0.009, { k: 0.003 });
        s.limb(P(88, 302, z + 0.02), P(150, 338, z + 0.02), 0.028, 0.022, { k: 0.008 });
      }, 0.024);
      // Theatre in a clinging dress, both arms round the mask
      s.piece(() => {
        const m0 = P(286, 176, 0.36);
        const B = pose(s, P(218, 372, 0.2), [-0.02, 1, 0.02], [0.06, 0, 1], 1.25, { ...fem, side: 3, head: { yaw: -6, pitch: 2, tilt: -4 }, handR: P(288, 243, 0.52), elbowR: [-0.7, -0.7, 0.5], palmR: { palm: [0, 0.6, -0.7], dir: [1, 0.25, 0], curl: 0.45 }, handL: P(300, 252, 0.34), elbowL: [0.8, -1, 0], footR: P(172, 648, 0.42), kneeR: [-0.35, 0, 1], footL: P(262, 652, 0.24), kneeL: [0.25, 0, 1] });
        veil(B, 1.46);
        // dress: neckline, sleeve, skirt drawn tight over the forward knee
        s.tube([B.W(-0.09, 1.46, 0.07), B.W(-0.03, 1.43, 0.11), B.W(0.04, 1.43, 0.11), B.W(0.09, 1.46, 0.07)], 0.014, { k: 0.01 });
        for (const e of [B.elbowR]) s.ball(e, 0.075, { k: 0.05 });
        cloth([
          [P(180, 285, 0.24), P(205, 272, 0.35), P(240, 272, 0.36), P(272, 285, 0.24), P(282, 285, 0.0)],
          [P(176, 372, 0.24), P(202, 372, 0.35), P(240, 372, 0.35), P(276, 372, 0.24), P(286, 372, 0.0)],
          [P(166, 470, 0.24), P(190, 465, 0.42), P(236, 475, 0.37), P(279, 480, 0.24), P(288, 480, 0.0)],
          [P(164, 560, 0.24), P(187, 565, 0.42), P(236, 565, 0.38), P(279, 565, 0.26), P(290, 565, 0.0)],
          [P(160, 612, 0.22), P(186, 606, 0.41), P(236, 622, 0.4), P(281, 612, 0.27), P(292, 608, 0.0)],
        ], { folds: 5, amp: 0.012, hem: 0.015, thick: 0.05 });
        // cloak falling straight from her shoulder to the ground on the right
        cloth([[P(268, 290, 0.14), P(292, 290, 0.1), P(304, 290, -0.1)], [P(272, 450, 0.16), P(298, 450, 0.12), P(312, 450, -0.1)], [P(280, 690, 0.18), P(306, 690, 0.12), P(320, 690, -0.1)]], { folds: 4, amp: 0.02 });
        // bearded mask with hollow eyes and open mouth
        s.detail(() => {
          const H = (x: number, y: number, z: number): V3 => add(m0, [x * 0.86 + z * 0.18, y * 0.92, z * 0.92]);
          s.ell(H(0, 0.03, 0), [0.112, 0.17, 0.115]);
          for (const f of [-1, 1]) {
            s.ell(H(f * 0.052, 0.05, 0.115), [0.034, 0.026, 0.05], { cut: true, k: 0.015 });
            s.ball(H(f * 0.05, 0.05, 0.075), 0.026, { k: 0.002 });
            s.ball(H(f * 0.05, 0.05, 0.1), 0.011, { cut: true, k: 0.002 });
            s.tube([H(f * 0.1, 0.075, 0.075), H(f * 0.06, 0.1, 0.115), H(f * 0.018, 0.078, 0.128)], 0.016, { k: 0.012 });
            s.ell(H(f * 0.07, -0.01, 0.09), [0.03, 0.028, 0.03], { k: 0.02 });
            s.tube([H(f * 0.008, -0.045, 0.135), H(f * 0.045, -0.06, 0.125), H(f * 0.085, -0.1, 0.09)], [0.014, 0.02, 0.012], { k: 0.006 });
          }
          s.tube([H(0, 0.08, 0.125), H(0, 0.02, 0.15), H(0, -0.015, 0.158)], [0.018, 0.02, 0.03], { k: 0.012 });
          s.ell(H(0, -0.075, 0.12), [0.045, 0.026, 0.05], { cut: true, k: 0.006 });
          s.tube([H(-0.045, -0.092, 0.115), H(0, -0.108, 0.125), H(0.045, -0.092, 0.115)], 0.013, { k: 0.006 });
          // locks over the forehead and down the sides
          for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.36; s.tube([H(Math.sin(a) * 0.06, 0.225, 0.02 + Math.cos(a) * 0.03), H(Math.sin(a) * 0.12, 0.2, Math.cos(a) * 0.11), H(Math.sin(a + 0.12) * 0.135, 0.13, Math.cos(a + 0.12) * 0.135)], [0.03, 0.034, 0.018], { k: 0.006 }); }
          for (const f of [-1, 1]) for (let i = 0; i < 4; i++) s.tube([H(f * 0.12, 0.13 - i * 0.055, 0.05 - i * 0.004), H(f * 0.155, 0.09 - i * 0.055, 0.055), H(f * 0.135, 0.045 - i * 0.055, 0.07)], [0.026, 0.028, 0.014], { k: 0.005 });
          for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.33; s.tube([H(Math.sin(a) * 0.1, -0.1 - r * 0.05, 0.02 + Math.cos(a) * 0.09), H(Math.sin(a + 0.1) * 0.13, -0.15 - r * 0.045, 0.02 + Math.cos(a) * 0.105), H(Math.sin(a - 0.1) * 0.115, -0.2 - r * 0.05, 0.02 + Math.cos(a) * 0.1)], [0.026, 0.028, 0.01], { k: 0.005 }); }
        }, 0.013);
      }, 0.024);
    },
  },
);
