import { letter, measure, type Hand } from '../letters.ts';
import { add, cross, dot, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { boss, cable, leaf, plate } from '../ornament.ts';
import { cling } from './equestrian.ts';
import { D2R, TAU, type Ctx, type V2 } from './park-lib.ts';

/** Helpers of the rest-*.ts works. The bake key covers only a work's own file: after a change here delete their cached works. */

/**
 * Relief: what `fn` sculpts in the round about z = 0, pressed to `depth` of its thickness and laid on the plane through `p` that faces `ry` degrees
 * toward +X. Like `pressed` of saints.ts, but for walls that stand at an angle. `R` bends it round a hollow (R > 0) or bulging (R < 0) wall of that radius.
 */
export function pressedAt(s: Sculpt, p: V3, ry: number, depth: number, fn: (t: Sculpt) => void, o: { swell?: number; R?: number; scale?: number } = {}) {
  const t = new Sculpt(), xf = s['xf'], k0 = (o.scale ?? 1) * xf.s;
  t.tone = s.tone;
  t.at({ scale: k0 }, () => fn(t));
  for (const f of t['pending'].splice(0)) f();
  const P = add(mul([xf.r[0] * p[0] + xf.r[1] * p[1] + xf.r[2] * p[2], xf.r[3] * p[0] + xf.r[4] * p[1] + xf.r[5] * p[2], xf.r[6] * p[0] + xf.r[7] * p[1] + xf.r[8] * p[2]], xf.s), xf.t);
  // bearing of the frame it is called in, about the upright axis
  const a = ry * D2R + Math.atan2(xf.r[2], xf.r[8]), c = Math.cos(a), e = Math.sin(a), R = o.R ? o.R * xf.s : 0, swell = (o.swell ?? 0) * xf.s;
  const put = (v: V3): V3 => { let [x, y, z] = [v[0], v[1], v[2] * depth]; if (R) { const u = x / R; [x, z] = [(R - z) * Math.sin(u), R - (R - z) * Math.cos(u)]; } return [P[0] + x * c + z * e, P[1] + y, P[2] - x * e + z * c]; };
  const seen = new Map<object, object>();
  for (const q of t['pieces'])
    q.prims = q.prims.map((m) => {
      if (!seen.has(m)) {
        const sw = m.cut ? 0 : swell;
        seen.set(m, { ...m, c: put(m.c), k: m.k * Math.max(depth, 0.45), f: (X: number, Y: number, Z: number, max = 1e6) => {
          const dx = X - P[0], dz = Z - P[2];
          let x = dx * c - dz * e, z = dx * e + dz * c;
          if (R) { const g = Math.sign(R), w = R - z, r = g * Math.hypot(x, w); x = Math.atan2(g * x, g * w) * R; z = R - r; }
          return m.f(x, Y - P[1], z / depth, (max + sw) / depth) * depth - sw;
        } });
      }
      return seen.get(m) as typeof m;
    });
  s['pieces'].push(...t['pieces']);
  s['foci'].push(...t['foci'].map((f) => ({ ...f, c: put(f.c) })));
}

/**
 * Panel in relief: the scenes in `layers` are sculpted in the round in front of z = 0, seen from the front as a height map and flattened, each to its own `deep` (greatest height)
 * and `soft` (depth in the scene at which two thirds of it are reached). The panel spans x0..x1, y0..y1 at p, facing ry; R bends it like a hollow wall of that radius.
 */
export function relief(s: Sculpt, box: [number, number, number, number], layers: Array<{ fn: (t: Sculpt) => void; deep: number; soft: number; z0?: number }>, o: { p?: V3; ry?: number; R?: number; cell?: number; px?: number; back?: number; m?: string; crisp?: number } = {}) {
  const [x0, x1, y0, y1] = box, px = o.px ?? 0.004, W = Math.ceil((x1 - x0) / px) + 1, H = Math.ceil((y1 - y0) / px) + 1, back = o.back ?? 0.03, R = o.R ?? 0;
  let map = new Float32Array(W * H);
  for (const { fn, deep, soft, z0 = 0 } of layers) {
    const t = new Sculpt(), Z = new Float32Array(W * H).fill(-1e3);
    t.tone = s.tone;
    fn(t);
    const { pos, idx } = t.bake(1), n = pos.length / 3, P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { P[i * 3] = (pos[i * 3] - x0) / px; P[i * 3 + 1] = (pos[i * 3 + 1] - y0) / px; P[i * 3 + 2] = pos[i * 3 + 2]; }
    for (let k = 0; k < idx.length; k += 3) {
      const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], [ax, ay, bx, by, cx, cy] = [P[a], P[a + 1], P[b], P[b + 1], P[c], P[c + 1]], A = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(A) < 1e-9) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= Math.min(H - 1, Math.max(ay, by, cy)); y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= Math.min(W - 1, Math.max(ax, bx, cx)); x++) {
        const u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / A, v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / A, w = 1 - u - v;
        if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
        const z = u * P[a + 2] + v * P[b + 2] + w * P[c + 2], q = y * W + x;
        if (z > Z[q]) Z[q] = z;
      }
    }
    // folds and features, flattened with the rest, are raised again: what stands out from its own surroundings within 3 cm
    const r = Math.round(0.028 / px), sum = new Float64Array((W + 1) * (H + 1)), num = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * W + x, on = Z[q] > z0 ? 1 : 0, k = (y + 1) * (W + 1) + x + 1; sum[k] = (on ? Z[q] : 0) + sum[k - 1] + sum[k - W - 1] - sum[k - W - 2]; num[k] = on + num[k - 1] + num[k - W - 1] - num[k - W - 2]; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = y * W + x;
      if (Z[q] <= z0) continue;
      const [a, b, c, d] = [Math.max(0, x - r), Math.min(W, x + r + 1), Math.max(0, y - r) * (W + 1), Math.min(H, y + r + 1) * (W + 1)], mean = (sum[d + b] - sum[d + a] - sum[c + b] + sum[c + a]) / (num[d + b] - num[d + a] - num[c + b] + num[c + a]);
      map[q] = Math.max(map[q], deep * (1 - Math.exp(-(Z[q] - z0) / soft)) + deep * 0.17 * Math.tanh((Z[q] - mean) / (deep * 0.17)) * (o.crisp ?? 0.8));
    }
  }
  for (let k = 0; k < 1; k++) { const was = map; map = new Float32Array(was); for (let y = 1; y + 1 < H; y++) for (let x = 1; x + 1 < W; x++) { const q = y * W + x; map[q] = was[q] * 0.4 + (was[q - 1] + was[q + 1] + was[q - W] + was[q + W]) * 0.15; } }
  const at = (x: number, y: number) => { const u = Math.max(0, Math.min(W - 1.001, (x - x0) / px)), v = Math.max(0, Math.min(H - 1.001, (y - y0) / px)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * W + i; return (map[q] * (1 - a) + map[q + 1] * a) * (1 - b) + (map[q + W] * (1 - a) + map[q + W + 1] * a) * b; };
  const top = Math.max(...layers.map((l) => l.deep * 1.2)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, mid: V3 = R ? [R * Math.sin(cx / R), cy, R - R * Math.cos(cx / R)] : [cx, cy, 0];
  s.at({ pos: o.p ?? [0, 0, 0], ry: o.ry ?? 0 }, () => s.detail(() => s.shape((X, Y, Q) => {
    let x = X, z = Q;
    if (R) { const w = R - Q, r = Math.hypot(X, w); x = Math.atan2(X, w) * R; z = R - r; }
    const side = Math.max(x0 - x, x - x1, y0 - Y, Y - y1, -back - z);
    if (side > 0.03 || z > top + 0.03) return Math.max(side, z - top);
    return Math.max(side, (z - at(x, Y)) * 0.6);
  }, mid, Math.hypot(x1 - x0, y1 - y0) / 2 + 0.1 + top, { m: o.m }), o.cell ?? 0.012, 0.6));
}

/** masonry along a plan curve: `path` points [x, z] with their outward normals; bands [y0, y1, d0, d1] from the back line (d = back) to d0 at the foot and d1 at the top */
export function sweep(s: Sculpt, path: Array<{ p: V2; n: V2 }>, back: number, bands: Array<[number, number, number, number, string?]>, m?: string) {
  const at = (i: number, d: number): V2 => [path[i].p[0] + path[i].n[0] * d, path[i].p[1] + path[i].n[1] * d];
  for (const [y0, y1, d0, d1, tone] of bands) for (let i = 0; i + 1 < path.length; i++) s.frustum([at(i, back), at(i + 1, back), at(i + 1, d0), at(i, d0)], [at(i, back), at(i + 1, back), at(i + 1, d1), at(i, d1)], y0, y1, tone ?? m);
}
/** cloth over a seated or standing figure through rows of points, in finer cells */
export const throwOver = (s: Sculpt, rows: V3[][], o: DrapeOpt = {}, cell = 0.016) => s.detail(() => drape(s, rows, { folds: 7, amp: 0.035, top: 0.5, thick: 0.034, clear: 0.004, fall: 0.3, ...o }), cell * s.scale, 0.8);
/** ridges of cloth pulled between points a and b, each a run of its own sag */
export function ridges(s: Sculpt, runs: V3[][], r = 0.018, k = 0.02) {
  for (const q of runs) { const p = spline(q, 5), N = p.length - 1; s.tube(p, p.map((_, i) => r * (0.35 + 0.65 * Math.sin((0.08 + 0.84 * (i / N)) * Math.PI))), { k }); }
}
/** soft ridges lying on what is sculpted so far: folds pulled across cloth */
export function bows(s: Sculpt, runs: V3[][], r = 0.018, k = 0.028) {
  for (const q of runs) { const p = spline(q, 5).map((v) => cling(s, v, -r * 0.35)), N = p.length - 1; s.tube(p, p.map((_, i) => r * (0.3 + 0.7 * Math.sin((i / N) * Math.PI))), { k }); }
}
/** curly locks strewn over the skull by hand: n little spirals of radius r, from `front` degrees back to `nape` */
export function curls(c: Ctx, o: { n?: number; r?: number; front?: number; nape?: number; lift?: number; seed?: number; side?: number } = {}) {
  const n = o.n ?? 60, r0 = o.r ?? 0.016, f = (o.front ?? 52) * D2R, b = (o.nape ?? 205) * D2R, S = o.seed ?? 1;
  for (let i = 0; i < n; i++) {
    const u = ((i * 0.618034 + S * 0.13) % 1) * 2 - 1, t = f + ((i + 0.5) / n) * (b - f), q = Math.sqrt(1 - Math.min(0.96, u * u)), lf = o.lift ?? 0.006;
    const N = norm([u, Math.sin(t) * q, Math.cos(t) * q]), p: V3 = [N[0] * (0.076 + lf + (o.side ?? 0)), 0.035 + N[1] * (0.09 + lf), -0.018 + N[2] * (0.096 + lf)];
    if (N[1] < -0.12 && N[2] > -0.35) continue;
    const x = norm(cross([0.3, 1, 0.2], N)), y = cross(N, x), sg = i % 2 ? 1 : -1, r = r0 * (0.8 + 0.4 * (((i * 37) % 17) / 17));
    c.s.tube(Array.from({ length: 9 }, (_, k): V3 => { const w = k / 8, a = sg * w * TAU * 1.15 + i, R = r * (1 - 0.72 * w), e = add(add(p, mul(x, Math.cos(a) * R)), add(mul(y, Math.sin(a) * R), mul(N, 0.006 * w))); return c.H(...e); }), Array.from({ length: 9 }, (_, k) => r * (0.42 - 0.02 * k)), { k: 0.0025 });
  }
}
/** round-headed or straight outline points of an arch: from the right springing over the top to the left */
export const archLine = (r: number, y: number, n = 16): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, y + Math.sin(a) * r]; });
/** nearest point on the segment a-b */
export const onto = (p: V3, a: V3, b: V3): V3 => { const d = sub(b, a); return lerp(a, b, Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1)))); };
/** leaf of acanthus standing against a face that looks to +z */
export function acanthus(s: Sculpt, p: V3, h: number, w: number, out = 0.35) {
  s.tube(spline([p, add(p, [0, h * 0.45, h * 0.05]), add(p, [0, h * 0.85, h * out * 0.5]), add(p, [0, h * 0.9, h * out])], 3), [w * 0.2, w * 0.2, w * 0.2, w * 0.2, w * 0.2, w * 0.18, w * 0.16, w * 0.14, w * 0.1, w * 0.06], { k: 0.004 });
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const t = 0.1 + i * 0.2; s.tube([add(p, [0, h * t, h * 0.02]), add(p, [q * w * 0.3, h * (t + 0.12), h * 0.05]), add(p, [q * w * (0.55 - 0.05 * i), h * (t + 0.18), h * (0.03 + out * 0.3 * t)])], [w * 0.12, w * 0.13, w * 0.05], { k: 0.004 }); }
}
/** Corinthian capital for a shaft of radius r between y0 and y1 at (x, z) */
export function corinthian(s: Sculpt, x: number, z: number, r: number, y0: number, y1: number, m?: string) {
  const h = y1 - y0, w = r * 1.42, Z = [0, 0, 1] as V3;
  s.lathe([[r, y0], [r * 1.08, y0 + h * 0.03], [r * 0.93, y0 + h * 0.07], [r * 0.96, y0 + h * 0.6], [r * 1.2, y0 + h * 0.86]], m, 14, x, z);
  s.block([x, y1 - h * 0.06, z], [w * 2, h * 0.12, w * 2], m);
  s.at({ pos: [x, 0, z] }, () => {
    for (const [n, a0, y, l, wd] of [[8, 0, 0.05, 0.42, 0.36], [8, 22.5, 0.08, 0.68, 0.34]] as const) for (let i = 0; i < n; i++) { const a = (a0 + i * 45) * D2R, o: V3 = [Math.sin(a), 0, Math.cos(a)]; if (o[2] < -0.75) continue; leaf(s, [o[0] * r * 0.95, y0 + h * y, o[2] * r * 0.95], norm([o[0] * 0.13, 1, o[2] * 0.13]), o, h * l, r * wd, { m, lift: 0.42, front: null }); }
    for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * D2R, o: V3 = [Math.sin(a), 0, Math.cos(a)]; if (o[2] < 0) continue; for (const q of [-1, 1]) { const sd: V3 = [Math.cos(a) * q, 0, -Math.sin(a) * q]; cable(s, Array.from({ length: 12 }, (_, k): V3 => { const t = k / 11, g = r * (0.98 + 0.55 * Math.min(1, t * 1.7)), c = t < 0.6 ? 0 : (t - 0.6) * 9, e = r * 0.16 * (1 - (t - 0.6) * 1.4); return t < 0.6 ? [o[0] * g + sd[0] * r * (0.5 - 0.7 * t), y0 + h * (0.5 + 0.34 * (t / 0.6) ** 0.7), o[2] * g + sd[2] * r * (0.5 - 0.7 * t)] : [o[0] * (r * 1.42 + Math.sin(c) * e) + sd[0] * r * 0.08, y0 + h * 0.84 - r * 0.16 + Math.cos(c) * e, o[2] * (r * 1.42 + Math.sin(c) * e) + sd[2] * r * 0.08]; }), r * 0.075, { m, n: 5, front: null }); } }
    boss(s, [0, y1 - h * 0.07, w], [1, 0, 0], [0, 1, 0], Z, [r * 0.2, r * 0.17, r * 0.12], { m });
  });
}
/** column with an Attic base, smooth shaft and Corinthian capital */
export function column(s: Sculpt, x: number, z: number, r: number, y0: number, y1: number, m?: string, cap = r * 2.1, seg = 20) {
  s.block([x, y0 + r * 0.17, z], [r * 2.7, r * 0.34, r * 2.7], m);
  s.lathe([[r * 1.32, y0 + r * 0.34], [r * 1.38, y0 + r * 0.47], [r * 1.3, y0 + r * 0.6], [r * 1.12, y0 + r * 0.66], [r * 1.12, y0 + r * 0.76], [r * 1.2, y0 + r * 0.86], [r * 1.12, y0 + r * 0.96], [r, y0 + r * 1.08], [r, y0 + (y1 - y0) * 0.35], [r * 0.88, y1 - cap]], m, seg, x, z);
  corinthian(s, x, z, r * 0.88, y1 - cap, y1, m);
}
/** wing of a wall made of quads: strip between two lines of points on the ground plan, from y0 to y1 */
export const strip = (s: Sculpt, a: V2[], b: V2[], y0: number, y1: number, m?: string) => { for (let i = 0; i + 1 < a.length; i++) s.frustum([a[i], a[i + 1], b[i + 1], b[i]], [a[i], a[i + 1], b[i + 1], b[i]], y0, y1, m); };
/** ribbon fluttering along points, w wide, in the plane that faces `n` */
export const ribbon = (s: Sculpt, pts: V3[], w: number, n: V3 = [0, 0, 1], t = 0.02) => { const q = spline(pts, 5); s.sheet([-1, 0, 1].map((e) => q.map((p, i) => { const d = norm(sub(q[Math.min(q.length - 1, i + 1)], q[Math.max(0, i - 1)])), x = cross(d, n); return add(add(p, mul(x, (e * w) / 2)), mul(n, 0.35 * w * Math.sin(i * 0.9) * e)); })), t, { k: 0.004 }); };
/** a line of letters like `letter`, the dots of the umlauts set by hand over faces that lack them */
export function dotted(s: Sculpt, text: string, [x, y, z]: V3, h: number, w: number | undefined, m: string, o: Hand = {}) {
  const plain = text.replace(/[ÄÖÜ]/g, (c) => ({ Ä: 'A', Ö: 'O', Ü: 'U' })[c]!), all = measure(plain, h, o);
  const f = w === undefined ? 1 : w > 0 ? w / all : Math.min(1, -w / all), W = all * f;
  letter(s, plain, [x, y, z], h, w === undefined ? undefined : W, m, o);
  [...text].forEach((c, i) => {
    if (!'ÄÖÜ'.includes(c)) return;
    const at = x - W / 2 + (measure(plain.slice(0, i + 1), h, o) - measure(plain[i], h, o) / 2) * f, r = h * 0.075;
    for (const e of [-1, 1]) plate(s, Array.from({ length: 10 }, (_, k): [number, number] => [at + e * h * 0.17 * Math.min(1, f) + Math.cos((k / 10) * Math.PI * 2) * r, y + h * 0.66 + Math.sin((k / 10) * Math.PI * 2) * r]), z - 0.004, z + Math.max(0.0015, o.depth ?? 0), { m });
  });
}
export default [];

/** Like `s.nearOnly`, but ornaments inside, which are near only by themselves, stay so too (there they would change over to the far mesh). */
export function onlyNear(s: Sculpt, fn: () => void) {
  const far = s['hard'];
  s['hard'] = s['hardFine'];
  try { fn(); } finally { s['hard'] = far; }
}
