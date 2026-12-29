import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { boss, cable } from '../ornament.ts';
import { letter } from '../letters.ts';
import { around, bodice, cling, legOf, rider, sleeve } from './equestrian.ts';

/** Tailoring and masonry shared by the park-*.ts works. The bake key covers only a work's own file: after a change here delete its cached works. */
export type V2 = [number, number];
export type Side = 1 | -1;
export const SIDES: Side[] = [-1, 1];
export const TAU = Math.PI * 2;
export const D2R = Math.PI / 180;
export type Ctx = ReturnType<typeof rider>;
export const inch = (a: V3, b: V3) => len(sub(a, b));

/** (rider multiplies the cell by the scale twice, which left large bodies coarse: undone here)
 * standing or sitting man in the frame of his own ground: origin between the feet, `scale` times life size; dress him with the Ctx */
export const man = (s: Sculpt, scale: number, o: HumanOpt, dress: (c: Ctx) => void, cell = 0.0185) =>
  rider(s, [0, 0.86 * scale, 0], scale, { footL: [0.12, 0.075, 0.02], footR: [-0.12, 0.075, 0.02], kneeL: [0.15, 0, 1], kneeR: [-0.15, 0, 1], handL: undefined, elbowL: undefined, toes: 14, level: 0.9, ...o }, (c) => dress({ ...c, p: (fn) => s.detail(fn, 0.0112 * s.scale, 0.7) }), cell / Math.max(1, s.scale * scale) ** 0.85);

/** angles for s.at that turn y to `up` and z as near as possible to `face` */
export function turnTo(up: V3, face: V3) {
  const y = norm(up), x = norm(cross(y, face)), z = cross(x, y), D = 180 / Math.PI;
  return { rz: Math.asin(Math.max(-1, Math.min(1, x[1]))) * D, rx: Math.atan2(-z[1], y[1]) * D, ry: Math.atan2(-x[2], x[0]) * D, B: [x, y, z] as [V3, V3, V3] };
}
export interface Pose extends HumanOpt { p: V3; up?: V3; front?: V3; k?: number; look?: V3; cell?: number }
export interface Posed { j: Joints; L: (v: V3) => V3; D: (v: V3) => V3; k: number; T: (x: number, y: number, z: number) => V3 }
/** figure given by points of the surrounding frame as read off a photo: pelvis p, spine `up`, chest `front`, hands and feet, `look` = where the face points. `extra` runs in the figure's own frame; L brings points, D directions into it */
export function pose(s: Sculpt, o: Pose, extra: (c: Posed) => void = () => {}) {
  const { p, up = [0, 1, 0], front = [0, 0, 1], k = 1, look, cell = 0.034, handL, handR, footL, footR, elbowL, elbowR, kneeL, kneeR, holdL, holdR, palmL, palmR, ...r } = o;
  const { B, rx, ry, rz } = turnTo(up, front), D = (v: V3): V3 => [dot(v, B[0]), dot(v, B[1]), dot(v, B[2])], y0 = r.child ? 0.7 : 0.96;
  const L = (v: V3): V3 => add(mul(D(sub(v, p)), 1 / k), [0, y0, 0]), at = (v?: V3) => v && L(v), to = (v?: V3) => v && D(v), pm = (v?: HumanOpt['palmL']) => v && { ...v, palm: to(v.palm), dir: to(v.dir) };
  const head = { ...r.head };
  if (look) { const q = norm(D(look)); head.pitch = -Math.asin(q[1]) / D2R - (r.lean ?? 0) * 0.4; head.yaw = Math.atan2(q[0], q[2]) / D2R - (r.twist ?? 0); }
  s.at({ pos: p, rx, ry, rz, scale: k }, () => s.at({ pos: [0, -y0, 0] }, () => s.piece(() => {
    const j = human(s, { ...r, head, handL: at(handL), handR: at(handR), footL: at(footL), footR: at(footR), elbowL: to(elbowL), elbowR: to(elbowR), kneeL: to(kneeL), kneeR: to(kneeR), holdL: to(holdL), holdR: to(holdR), palmL: pm(palmL), palmR: pm(palmR) });
    extra({ j, L, D, k, T: (x, y, z) => add(j.pelvis, [x, y, z]) });
  }, cell)));
}
/** head frame of any figure's joints: x to its own left, y up, z out of the face */
export const headOf = (j: Joints) => { const X = norm(cross(j.headUp, j.look)); return (x: number, y: number, z: number): V3 => add(j.head, add(add(mul(X, x), mul(j.headUp, y)), mul(j.look, z))); };
/** the Ctx for the tailor's helpers from a posed figure */
export const ctxOf = (s: Sculpt, q: Posed): Ctx => ({ s, j: q.j, H: headOf(q.j), T: q.T, Q: q.D, W: q.L, f: (fn: () => void) => s.piece(fn, 0.0062 * s.scale), p: (fn: () => void) => s.detail(fn, 0.0112 * s.scale, 0.7) }) as unknown as Ctx;
/** cloth through rows of points of the surrounding frame, as folds in finer cells */
export const veil = (s: Sculpt, rows: V3[][], o: DrapeOpt = {}, cell = 0.03) => s.piece(() => drape(s, rows, { thick: 0.045, folds: 6, amp: 0.04, top: 0.6, hem: 0.03, clear: false, ...o }), cell);
/** wall between an inner and an outer line [x, y] of as many points, from depth z0 to z1 */
export function ribbonWall(s: Sculpt, a: V2[], b: V2[], z0: number, z1: number, m?: string) {
  s.at({ rx: 90 }, () => { for (let i = 0; i + 1 < a.length; i++) { const q: V2[] = [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]) => [x, -y]); s.frustum(q, q, z0, z1, m); } });
}
/** arc of torso points round the trunk at height y, from a0 to 360 - a0 degrees (0 = front) */
export const arc = (c: Ctx, y: number, rx: number, rz: number, a0 = 0, z = 0, n = 14) => hoop([0, 0, 0], rx, rz, a0, 360 - a0, n).map((q) => c.T(q[0], y, q[2] + z));
/** the same round a point of the ground frame */
export const loop = (p: V3, rx: number, rz: number, a0 = 0, n = 14) => hoop(p, rx, rz, a0, 360 - a0, n);

/** open coat from the collar to the hem: `front` opening in degrees at the collar, breast, waist and hem. Returns the cloth's grid; its first and last columns are the edges */
export function coat(c: Ctx, o: DrapeOpt & { w?: number; waist?: number; front?: number[]; hem?: number; flare?: number; back?: number; at?: V3; mid?: number } = {}) {
  const { s, j } = c;
  const w = o.w ?? 0.2, wa = o.waist ?? 0.178, [f0, f1, f2, f3] = o.front ?? [38, 22, 20, 26], hem = o.hem ?? 0.46, fl = o.flare ?? 0.28;
  const at = o.at ?? [(j.footL[0] + j.footR[0]) / 2, 0, (j.footL[2] + j.footR[2]) / 2 - 0.02];
  const hip = lerp(j.pelvis, [at[0], hem, at[2]], 0.45);
  return drape(s, [
    arc(c, 0.605, 0.066, 0.06, f0 + 8, -0.012), arc(c, 0.555, 0.095, 0.08, f0, -0.01), arc(c, 0.5, w * 0.95, w * 0.6, f1), arc(c, 0.4, w, w * 0.79, f1, 0.008), arc(c, 0.25, (w + wa) / 2 + 0.006, ((w + wa) / 2) * 0.83, f2, 0.006), arc(c, 0.1, wa, wa * 0.9, f2),
    arc(c, -0.03, wa + 0.035, wa + 0.012, f2), loop([hip[0], hip[1], hip[2] - (o.back ?? 0) * 0.4], (wa + fl) / 2 + 0.02, (wa + fl) / 2, f3), loop([at[0], hem, at[2] - (o.back ?? 0)], fl, fl * 0.9, f3),
  ], { folds: 9, amp: 0.035, top: 0.08, thick: 0.03, seed: 4, fall: 0.5, ...o, hem: 0.012 });
}
/** waistcoat to the thigh, closed in front down to `open` and cut away below */
export function vest(c: Ctx, o: { w?: number; low?: number; amp?: number; flare?: number } = {}) {
  const w = o.w ?? 0.18, low = o.low ?? -0.2;
  return drape(c.s, [arc(c, 0.52, 0.12, 0.09), arc(c, 0.42, w, w * 0.78), arc(c, 0.25, w * 0.96, w * 0.86, 0, 0.012), arc(c, 0.08, w * 0.94, w * 0.86, 0, 0.012), ...(low < 0.05 ? [arc(c, low, w * (o.flare ?? 1.1), w * (o.flare ?? 1.1) * 0.95, 0, 0.012)] : [])], { closed: true, folds: 5, amp: o.amp ?? 0.006, thick: 0.026, seed: 7, fall: 0.35 });
}
/** turned-back facing that lies along the coat's own edges, from row r0 to r1 (of the coat's nine: 1 collar, 5 waist, 8 hem), `w` wide: unlike revers it is not thrown off by hands in front of the chest */
export function shawl(c: Ctx, G: V3[][], o: { r0?: number; r1?: number; w?: number; notch?: number; t?: number } = {}) {
  const q8 = (G.length - 1) / 8, r0 = (o.r0 ?? 1) * q8, r1 = (o.r1 ?? 5) * q8, w = o.w ?? 0.06, nt = o.notch ?? 0.3, O = c.j.pelvis, n = 12;
  for (const e of [0, 1]) {
    const at = (t: number, k: number): V3 => { const f = Math.min(G.length - 1.001, r0 + (r1 - r0) * t), i = Math.floor(f), g = (r: V3[]) => { const N = r.length - 1, L = inch(r[0], r[N]) || 1, m = Math.min(N, Math.floor(k)), a = e ? r[N - m] : r[m], b = e ? r[Math.max(0, N - m - 1)] : r[Math.min(N, m + 1)]; void L; return lerp(a, b, k - m); }; return lerp(g(G[i]), g(G[i + 1]), f - i); };
    const rows = Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1), wd = w * (t < nt ? 0.72 + 0.12 * (t / nt) : 1.15 * (1 - ((t - nt) / (1 - nt)) ** 2) + 0.06), p = at(t, 0);
      let k = 0.2; while (k < 12 && inch(at(t, k), p) < wd) k += 0.2;
      const q = at(t, k), m = at(t, k / 2), up = norm(sub(at(Math.min(1, t + 0.05), 0), at(Math.max(0, t - 0.05), 0))), h: V3 = [m[0] - O[0], 0, m[2] - O[2]];
      let nn = norm(cross(up, sub(q, p))); if (dot(nn, h) < 0) nn = mul(nn, -1);
      return [add(p, mul(nn, 0.004)), add(lerp(p, m, 0.8), mul(nn, 0.02)), add(lerp(m, q, 0.7), mul(nn, 0.021)), add(q, mul(nn, 0.007))];
    });
    c.s.sheet(rows, o.t ?? 0.014, { k: 0.004 });
  }
}
/** embroidery along an edge of a draped grid: two cords with a running scroll between them. `end` 0 first column, 1 last; `wide` columns in */
export function lace(c: Ctx, G: V3[][], end: 0 | 1, o: { wide?: number; from?: number; to?: number; r?: number; wave?: number } = {}) {
  const N = G[0].length - 1, k = o.wide ?? 5, r = o.r ?? 0.0085;
  const col = (row: V3[], u: number) => { const f = end ? N - u * k : u * k; const i = Math.min(N - 1, Math.floor(f)); return lerp(row[i], row[i + 1], f - i); };
  const R = G.slice(o.from ?? 0, o.to ?? G.length);
  running(c.s, R.map((q) => col(q, 0.12)), R.map((q) => col(q, 0.95)), { r, wave: o.wave });
}
/** the same along the hem */
export function laceHem(c: Ctx, G: V3[][], o: { wide?: number; r?: number; wave?: number; from?: number; to?: number } = {}) {
  const k = o.wide ?? 3, R = G.length - 1;
  running(c.s, G[R].slice(o.from ?? 0, o.to), G[R - k].slice(o.from ?? 0, o.to), o);
}
/** outward normal of what is sculpted so far */
export function out(s: Sculpt, p: V3): V3 {
  const e = 0.012, d = (x: number, y: number, z: number) => s.probe([p[0] + x, p[1] + y, p[2] + z]) - s.probe([p[0] - x, p[1] - y, p[2] - z]);
  return norm([d(e, 0, 0), d(0, e, 0), d(0, 0, e)]);
}
/** crisp cord lying on the surface through pts, near mesh only */
export const cord = (s: Sculpt, pts: V3[], r = 0.009, per = 2) => cable(s, (per > 1 ? spline(pts, per) : pts).map((p) => cling(s, p, r * 0.6)), r, { n: 5, front: null });
/** crisp button or bead on the surface */
export function stud(s: Sculpt, p0: V3, r = 0.013, h = r * 0.8) {
  const p = cling(s, p0, r * 0.12), n = out(s, p), x = norm(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  boss(s, p, x, cross(n, x), n, [r, r, h], { n: 7, front: null });
}
/** two cords lying on the cloth and the scroll running between them */
export function running(s: Sculpt, a0: V3[], b0: V3[], o: { r?: number; wave?: number } = {}) {
  const r = o.r ?? 0.0085, a = spline(a0, 2), b = spline(b0, 2);
  cord(s, a, r, 1);
  cord(s, b, r * 0.8, 1);
  let L = 0;
  const w = inch(a[a.length >> 1], b[b.length >> 1]);
  const pts: V3[] = [];
  let nx = 0;
  for (let i = 1; i < a.length; i++) {
    const d = inch(a[i], a[i - 1]);
    while (nx <= L + d && d > 1e-6) {
      const f = (nx - L) / d, p = lerp(a[i - 1], a[i], f), q = lerp(b[i - 1], b[i], f), ph = nx / (o.wave ?? w * 1.1);
      pts.push(lerp(p, q, 0.5 + 0.3 * Math.sin(ph * Math.PI)));
      if (pts.length % 6 === 3) stud(s, lerp(p, q, Math.floor(ph) % 2 ? 0.76 : 0.24), r * 1.7, r * 1.4);
      nx += w * 0.18;
    }
    L += d;
  }
  if (pts.length > 2) cord(s, pts, r * 0.95, 1);
}
/** row of buttons through torso points (x, y) */
export function buttons(c: Ctx, x0: number, y0: number, x1: number, y1: number, n: number, r = 0.0125) {
  for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1); stud(c.s, c.T(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.22), r); }
}
/** raised fold or seam over the trunk through torso points (x, y); f = -1 at the back */
export function crease(c: Ctx, pts: V2[], r = 0.012, o: { cut?: boolean; k?: number; f?: number; flat?: boolean } = {}) {
  const p = spline(pts.map(([x, y]): V3 => [x, y, 0]), 4).map(([x, y]) => face(c, x, y, -r * 0.6, o.f ?? 1));
  c.s.tube(p, p.map((_, i) => (o.flat ? r : r * (0.4 + 0.6 * Math.sin((0.1 + 0.8 * (i / (p.length - 1))) * Math.PI)))), { k: o.k ?? 0.022, cut: o.cut });
}
/** cloth lying on the front: rows of torso points (x, y), d above it */
export const patch = (c: Ctx, rows: V2[][], t = 0.018, d = 0.004, k = 0.004) =>
  c.s.sheet(rows.map((r) => spline(r.map(([x, y]): V3 => [x, y, 0]), 3).map(([x, y]) => face(c, x, y, d))), t, { k });
/** stock wound round the neck and a frill hanging from it to torso height y */
export function jabot(c: Ctx, y = 0.36, w = 0.04) {
  const { s, T } = c;
  for (const h of [0.555, 0.585, 0.615]) s.ring(T(0, h, 0.006), 0.06, 0.017, sub(T(0, 1, 0.12), T(0, 0, 0)), { k: 0.007 });
  s.sheet([0.585, 0.55, 0.51, 0.47, y + 0.03, y].map((h, r) => Array.from({ length: 13 }, (_, i) => { const q = i / 6 - 1; return cling(s, T(q * w * (0.5 + 0.13 * r), h - 0.012 * Math.abs(q), r ? 0.24 : 0.16), 0.008 + 0.011 * (1 + Math.cos(i * Math.PI * 0.66)) * Math.min(1, r * 0.5)); })), 0.014, { k: 0.003 });
}
/** frill at the wrist */
export function frill(c: Ctx, sg: Side, t = 1.98, r = 0.05, l = 0.05) {
  const { s, j } = c, [E, A] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], d = norm(sub(A, E)), x = norm(cross(d, [0.13, 0.99, 0])), y = cross(x, d), p = lerp(E, A, t - 1);
  for (const [u, k, ph] of [[0.25, 1, 0], [0.75, 1.14, 1.5]]) s.tube(Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * TAU, e = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); return add(p, add(mul(e, r * k * (1 + 0.1 * Math.sin(a * 7 + ph))), mul(d, l * u + 0.007 * Math.cos(a * 7 + ph)))); }), 0.0125, { k: 0.004 });
}
/** broad turned-back cuff from arm points t0 to t1 (1 elbow, 2 wrist), with its scrolls and buttons when `lace` */
export function cuff(c: Ctx, sg: Side, t0: number, t1: number, r: number, o: { lace?: boolean; n?: number } = {}) {
  const { s, j } = c, [E, A] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], a = lerp(E, A, t0 - 1), b = lerp(E, A, t1 - 1), d = norm(sub(b, a));
  const x = norm(cross(d, Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), y = cross(x, d), P = (t: number, g: number, q = 1): V3 => add(lerp(a, b, t), add(mul(x, Math.cos(g) * r * q), mul(y, Math.sin(g) * r * q)));
  s.drum(a, b, r, { k: 0.004 });
  s.ring(a, r * 0.95, 0.013, d, { k: 0.004 });
  s.ring(b, r * 0.95, 0.013, d, { k: 0.004 });
  s.drum(lerp(a, b, 0.8), lerp(a, b, 1.2), r * 0.82, { k: 0.004, cut: true });
  if (o.lace !== false) {
    const wave = (t: number, h: number, k: number) => Array.from({ length: 41 }, (_, i) => P(t + h * Math.sin((i / 40) * TAU * k), (i / 40) * TAU, 1.05));
    cord(s, wave(0.18, 0, 1), 0.008, 1); cord(s, wave(0.82, 0, 1), 0.008, 1); cord(s, wave(0.5, 0.2, 6), 0.0085, 1);
  }
  for (let i = 0; i < (o.n ?? 3); i++) stud(s, P(0.2 + (0.6 * i) / Math.max(1, (o.n ?? 3) - 1), sg > 0 ? 0.5 : Math.PI - 0.5, 1.15), 0.015);
}
/** cocked hat; `point` = degrees of its first corner from the front (0 = over the nose, 60 = flat front), `trim` feathered edge, up = height of the flaps */
export function tricorne(c: Ctx, o: { point?: number; trim?: boolean; up?: number; wide?: number; tilt?: number; button?: boolean } = {}) {
  const { s, H } = c, p0 = (o.point ?? 0) * D2R, up = o.up ?? 0.095, wd = o.wide ?? 0.195, y0 = 0.066, tl = Math.tan((o.tilt ?? -4) * D2R);
  c.f(() => {
    const at = (x: number, y: number, z: number) => H(x, y + z * -tl, z - 0.014);
    s.ell(at(0, y0 + 0.02, 0), [0.092, 0.07, 0.106], { k: 0.006 });
    const N = 48, rim: V3[] = [];
    const G = [0, 0.33, 0.66, 1].map((t) => Array.from({ length: N + 1 }, (_, i): V3 => {
      const a = (i / N) * TAU, u = Math.abs(Math.cos(1.5 * (a - p0))) ** 1.5, r0x = 0.088, r0z = 0.102;
      const reach = 0.026 + (wd - 0.1) * u, h = up * (1 - 0.62 * u) * t ** (1 + 0.8 * u), e = reach * Math.sin(t * (Math.PI / 2) * (1 - 0.25 * (1 - u)));
      return at(Math.sin(a) * (r0x + e), y0 + h - 0.01 * u * Math.sin(t * Math.PI), Math.cos(a) * (r0z + e));
    }));
    s.sheet(G, 0.017, { k: 0.004 });
    G[3].forEach((p) => rim.push(p));
    if (o.trim) for (let i = 0; i < N; i += 1) { const a = (i / N) * TAU; s.ell(add(rim[i], [Math.sin(a) * 0.004, 0.006, Math.cos(a) * 0.004]), [0.017, 0.014 + 0.004 * (i % 3), 0.017], { k: 0.004 }); }
    else s.tube(rim, 0.0115, { k: 0.004 });
    if (o.button !== false) { const a = p0 + Math.PI / 3, b = at(Math.sin(a) * 0.13, y0 + up * 0.62, Math.cos(a) * 0.145); s.ball(b, 0.016, { k: 0.003 }); for (const q of [-1, 1]) s.tube([b, add(b, [q * 0.02 * Math.cos(a), 0.02, -q * 0.02 * Math.sin(a)]), add(b, [q * 0.03 * Math.cos(a), -0.008, -q * 0.03 * Math.sin(a)])], 0.009, { k: 0.004 }); }
  });
}
/** foot frame: along, up, out; ankle at the origin */
const footOf = (c: Ctx, sg: Side, toe = 14) => {
  const [K, F] = legOf(c.j, sg), sh = norm(sub(K, F)), a = sg * toe * D2R, d0: V3 = [Math.sin(a), 0, Math.cos(a)], d = norm(sub(d0, mul(sh, dot(d0, sh) * 0.12))), x = norm(cross([0, 1, 0], d)), u = cross(d, x);
  return { K, F, x, u, d, P: (p: number, q: number, e = 0): V3 => add(F, add(add(mul(d, p), mul(u, q)), mul(x, e))) };
};
/** leather shoe with sole and heel; `buckle` for the 18th century */
export function shoe(c: Ctx, sg: Side, o: { toe?: number; buckle?: boolean; w?: number; square?: boolean } = {}) {
  const { s } = c, { P, x, u, d } = footOf(c, sg, o.toe), w = o.w ?? 0.045;
  s.tube([P(-0.035, -0.02), P(0.03, -0.012), P(0.1, -0.03), P(0.165, -0.044), P(0.205, -0.05)], [w * 0.95, w * 1.05, w * 0.92, w * 0.82, w * (o.square ? 0.72 : 0.55)], { k: 0.012 });
  s.slab(P(0.075, -0.068), [w * 2.05, 0.014, 0.29], 0.006, { k: 0.004, basis: [x, u, d] });
  s.slab(P(-0.045, -0.074), [w * 1.7, 0.03, 0.065], 0.008, { k: 0.004, basis: [x, u, d] });
  if (o.buckle) { s.slab(P(0.085, 0.016), [0.062, 0.018, 0.05], 0.006, { k: 0.003, basis: [x, norm(add(u, mul(d, 0.35))), norm(add(d, mul(u, -0.35)))] }); s.sheet([[P(0.055, 0.02, -0.03), P(0.055, 0.032, 0), P(0.055, 0.02, 0.03)], [P(0.03, 0.045, -0.03), P(0.03, 0.058, 0), P(0.03, 0.045, 0.03)]], 0.012, { k: 0.004 }); }
  else for (let i = 0; i < 3; i++) s.limb(P(0.05 + i * 0.025, 0.03 - i * 0.008, -0.014), P(0.05 + i * 0.025, 0.03 - i * 0.008, 0.014), 0.005, 0.005, { k: 0.003 });
}
/** trouser legs of the 19th century breaking over the shoes */
export function trousers(c: Ctx, o: { r?: number; end?: number; amp?: number; hem?: number } = {}) {
  const { s, T, j } = c, r = o.r ?? 0.092, am = o.amp ?? 0.014;
  for (const sg of SIDES) {
    const [K, F] = legOf(j, sg), P = T(sg * 0.088, -0.01, 0);
    around(s, [P, lerp(P, K, 0.5), K, lerp(K, F, 0.35), lerp(K, F, 0.72), add(F, [0, o.end ?? 0.0, 0.012])], [[r * 1.28, r * 1.22], r * 1.12, r * 0.92, r * 0.88, r * 0.84, [o.hem ?? r * 0.86, (o.hem ?? r * 0.86) * 1.15]], { folds: 5, amp: am, top: 0.35, seed: 5 + sg, drift: 1.1, hem: 0.01, fall: 0.6 }, [0, 0.2, 1]);
    s.limb(lerp(P, K, 0.75), lerp(K, F, 0.3), r * 0.95, r * 0.9, { k: 0.02, wrinkle: { n: 4, amp: am * 0.55, phase: sg } });
    s.limb(lerp(K, F, 0.62), lerp(K, F, 0.98), r * 0.84, r * 0.86, { k: 0.02, wrinkle: { n: 4, amp: am * 0.6, phase: sg + 2 } });
    // pulls from the crotch over the thigh
    for (let i = 0; i < 3; i++) s.tube([T(sg * 0.02, -0.06 - i * 0.025, 0.12), T(sg * 0.09, -0.075 - i * 0.05, 0.15), T(sg * 0.17, -0.06 - i * 0.07, 0.08)].map((p) => cling(s, p, -0.003)), [0.004, 0.009, 0.004], { k: 0.014 });
  }
}
/** knee breeches, stocking calves and the band below the knee */
export function breeches(c: Ctx, r = 0.082) {
  const { s, T, j } = c;
  for (const sg of SIDES) {
    const [K, F] = legOf(j, sg), P = T(sg * 0.088, -0.01, 0), sh = norm(sub(K, F));
    around(s, [P, lerp(P, K, 0.5), K, lerp(K, F, 0.16)], [r * 1.4, r * 1.2, r * 0.92, r * 0.8], { folds: 4, amp: 0.01, top: 0.4, seed: 4 + sg, fall: 0.5 });
    s.limb(lerp(P, K, 0.7), lerp(K, F, 0.12), r * 0.94, r * 0.84, { k: 0.02, wrinkle: { n: 4, amp: 0.007, phase: sg } });
    s.ring(lerp(K, F, 0.17), r * 0.76, 0.0105, sh, { k: 0.004 });
    for (let i = 0; i < 3; i++) stud(s, add(lerp(K, F, -0.04 + i * 0.075), [sg * 0.12, 0, 0.02]), 0.0115);
  }
}
/** turned-down collar and lapels of a 19th-century coat along its opening; `x` half width of the opening at the button, y where the lapels end */
function lapels(c: Ctx, o: { y?: number; w?: number; x?: number; h?: number; t?: number } = {}) {
  const { s, T } = c, y = o.y ?? 0.25, w = o.w ?? 0.055, x = o.x ?? 0.012, h = o.h ?? 0.6, t = o.t ?? 0.018;
  const on = (u: number, v: number, d: number) => cling(s, T(u, v, 0.24), d);
  for (const q of SIDES) {
    // collar standing round the neck, falling outward
    s.sheet([
      [T(0, h + 0.01, -0.082), T(q * 0.058, h + 0.003, -0.05), T(q * 0.08, h - 0.02, 0.015), T(q * 0.062, 0.53, 0.095)],
      [T(0, h - 0.005, -0.112), T(q * 0.082, h - 0.01, -0.068), T(q * 0.108, h - 0.035, 0.02), T(q * 0.095, 0.51, 0.115)],
      [T(0, h - 0.055, -0.118), T(q * 0.098, h - 0.06, -0.07), T(q * 0.128, h - 0.075, 0.03), T(q * 0.118, 0.465, 0.128)],
    ], t, { k: 0.004 });
    // lapel with its notch
    s.sheet([[0.062, 0.52, 0.112, 0.47], [0.05, 0.45, 0.05 + w * 1.5, 0.452], [0.035, 0.37, 0.035 + w * 1.25, 0.385], [x, y, x + 0.012, y - 0.005]].map(([a, b, e, f]) => [on(q * a, b, 0.012), on(q * (a + e) * 0.5, (b + f) / 2, 0.018), on(q * e, f, 0.01)]), t, { k: 0.004 });
  }
}
/** point of the front (f = -1: of the back) seen at torso height y and x, d above whatever is sculpted there */
export function face(c: Ctx, x: number, y: number, d = 0, f = 1): V3 {
  let z = 0.45;
  for (let i = 0; i < 60; i++) { const v = c.s.probe(c.T(x, y, f * z)); if (v < 0.0015) break; z -= Math.max(0.0015, v * 0.75); if (z < -0.1) return c.T(x, y, f * 0.12); }
  return c.T(x, y, f * (z + d));
}
/** lapels turned back along the edges of a coat's grid from its neck down to torso height y; `w` widest part in metres, `notch` 0..1 where the collar meets the lapel */
export function revers(c: Ctx, G: V3[][], o: { y?: number; w?: number; notch?: number; t?: number; collar?: boolean } = {}) {
  const { s, T } = c, O = c.j.pelvis, Y = sub(T(0, 1, 0), O), X = sub(T(1, 0, 0), O), y1 = o.y ?? 0.22, w = o.w ?? 0.06, nt = o.notch ?? 0.34, y0 = 0.535;
  for (const e of [0, 1]) {
    const E = G.map((r) => r[e ? r.length - 1 : 0]).map((p): V2 => [dot(sub(p, O), X), dot(sub(p, O), Y)]).sort((a, b) => b[1] - a[1]), q = E[Math.floor(E.length / 2)][0] < 0 ? -1 : 1;
    const xe = (h: number) => { for (let i = 1; i < E.length; i++) if (E[i][1] <= h) { const [a, b] = [E[i - 1], E[i]], t = (h - a[1]) / (b[1] - a[1] || 1); return Math.abs(a[0] + (b[0] - a[0]) * Math.max(0, t)); } return Math.abs(E[E.length - 1][0]); };
    const rows = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10, h = y0 + (y1 - y0) * t, x = Math.max(0.004, xe(h) - 0.006), wd = w * (t < nt ? 0.7 + 0.15 * (t / nt) : 1.12 * (1 - ((t - nt) / (1 - nt)) ** 1.7) + 0.05), rise = 0.35 * wd * (1 - t);
      return [0, 0.4, 0.8, 1].map((u, k) => face(c, q * (x + wd * u), h + rise * u, [0.004, 0.013, 0.012, 0.004][k]));
    });
    // one hollow or button under the cloth must not dent it
    for (let n = 0; n < 3; n++) { const was = rows.map((r) => r.map((p) => [...p] as V3)); for (let i = 1; i + 1 < rows.length; i++) for (let k = 0; k < 4; k++) rows[i][k] = lerp(was[i][k], mul(add(was[i - 1][k], was[i + 1][k]), 0.5), 0.5); }
    s.sheet(rows, o.t ?? 0.016, { k: 0.003 });
    if (o.collar !== false) s.sheet([
      [T(0, 0.605, -0.078), T(q * 0.055, 0.6, -0.05), T(q * 0.076, 0.575, 0.012), lerp(T(q * 0.062, 0.54, 0.085), rows[0][0], 0.5)],
      [T(0, 0.595, -0.106), T(q * 0.08, 0.585, -0.064), T(q * 0.104, 0.555, 0.014), lerp(T(q * 0.09, 0.53, 0.1), rows[0][2], 0.6)],
      [T(0, 0.545, -0.116), T(q * 0.092, 0.54, -0.07), T(q * 0.12, 0.52, 0.02), rows[0][3]],
    ], (o.t ?? 0.016) * 1.1, { k: 0.004 });
  }
}
/** shirt collar with a tie: 'bow' | 'long' | 'cravat' */
export function necktie(c: Ctx, kind: 'bow' | 'long' | 'cravat' = 'bow', y = 0.4) {
  const { s, T } = c;
  s.ring(T(0, 0.575, 0.004), 0.058, 0.02, sub(T(0, 1, 0.18), T(0, 0, 0)), { k: 0.004 });
  for (const q of SIDES) s.sheet([[T(q * 0.012, 0.6, 0.082), T(q * 0.05, 0.615, 0.05)], [T(q * 0.03, 0.555, 0.098), T(q * 0.07, 0.57, 0.06)]], 0.01, { k: 0.003 });
  if (kind === 'bow') for (const q of SIDES) { s.ell(T(q * 0.032, 0.553, 0.105), [0.032, 0.02, 0.014], { k: 0.006 }); s.tube([T(q * 0.01, 0.55, 0.11), T(q * 0.03, 0.51, 0.12)], [0.008, 0.014], { k: 0.004 }); }
  s.ball(T(0, 0.55, 0.11), 0.016, { k: 0.004 });
  if (kind !== 'bow') { const p = [0.545, 0.5, 0.45, y].map((h) => cling(s, T(0, h, 0.24), 0.004)); s.tube(p, kind === 'long' ? [0.012, 0.018, 0.021, 0.018] : [0.014, 0.034, 0.045, 0.03], { k: 0.004, squash: [[0, 0, 1], 0.5] }); if (kind === 'cravat') for (const u of [-0.018, 0.0, 0.018]) s.tube([T(u * 0.4, 0.54, 0.13), cling(s, T(u, 0.48, 0.24), 0.002), cling(s, T(u * 1.2, y + 0.01, 0.24), 0.002)], [0.003, 0.006, 0.003], { k: 0.005, cut: true }); }
}
/** creases across trunk and at the closing button */
export function pulls(c: Ctx, y = 0.24, r = 0.011) {
  for (const q of SIDES) {
    crease(c, [[q * 0.015, y], [q * 0.08, y + 0.05], [q * 0.155, y + 0.12]], r);
    crease(c, [[q * 0.015, y - 0.01], [q * 0.09, y + 0.0], [q * 0.17, y + 0.03]], r * 0.9);
    crease(c, [[q * 0.02, y - 0.02], [q * 0.08, y - 0.06], [q * 0.15, y - 0.1]], r * 0.8);
    crease(c, [[q * 0.03, 0.42], [q * 0.1, 0.36], [q * 0.17, 0.28]], r, { f: -1 });
    crease(c, [[q * 0.02, 0.14], [q * 0.09, 0.2], [q * 0.17, 0.22]], r, { f: -1 });
  }
}
/** gentleman's suit of the 19th century on a posed man */
export function suit(c: Ctx, o: { hem?: number; flare?: number; front?: number[]; y?: number; tie?: 'bow' | 'long' | 'cravat'; w?: number; waist?: number; lapel?: number; amp?: number; vest?: boolean; r?: number; closed?: boolean; seed?: number } = {}) {
  const { s } = c, w = o.w ?? 0.196;
  vest(c, { w: (o.w ?? 0.196) * 0.93, low: -0.02 });
  trousers(c, { r: o.r });
  for (const sg of SIDES) shoe(c, sg);
  for (const sg of SIDES) sleeve(c, sg, 0.064, { amp: 0.015, folds: 5, end: 1.9 });
  const G = coat(c, { w, waist: o.waist, hem: o.hem ?? 0.5, flare: o.flare ?? 0.235, front: o.front ?? [34, 24, 6, 14], amp: o.amp ?? 0.022, folds: 7, seed: o.seed ?? 4 });
  c.p(() => {
    revers(c, G, { y: o.y ?? 0.22, w: o.lapel });
    necktie(c, o.tie ?? 'bow');
    pulls(c, o.y ?? 0.22);
    buttons(c, 0, 0.44, 0, o.y ?? 0.22, 4, 0.009);
    buttons(c, 0.035, o.y ?? 0.22, 0.035, (o.y ?? 0.22) - 0.14, 3, 0.012);
    cord(s, G.map((r) => r[1]).slice(6), 0.006);
    cord(s, G.map((r) => r[r.length - 2]).slice(6), 0.006);
  });
  return G;
}

// ------------------------------------------------------------------ hair by hand
export type HF = (x: number, y: number, z: number) => V3;
/** broad lock of n strands side by side through head points, w = half its width, running together at the tip; `mirror` adds its image */
export function tress(c: Ctx, pts: V3[], w: number, n = 4, mirror = false, tip = 0.2) {
  const q = spline(pts, 4), N = q.length - 1;
  for (const sx of mirror ? [-1, 1] : [1]) for (let j = 0; j < n; j++) {
    const v = (2 * j + 1) / n - 1;
    c.s.tube(q.map((p, i) => {
      const t = i / N, out = norm(sub(p, [0, 0.035, -0.018])), side = norm(cross(sub(q[Math.min(N, i + 1)], q[Math.max(0, i - 1)]), out));
      const e = add(add(p, mul(side, v * w * Math.min(1, 0.6 + t * 1.6) * (1 - (1 - tip) * t ** 3))), mul(out, w * (0.12 * Math.sin(j * 2.3 + w * 900) - 0.32 * v * v)));
      return c.H(e[0] * sx, e[1], e[2]);
    }), q.map((_, i) => ((1.3 * w) / n) * (1 - 0.45 * (i / N) ** 3)), { k: 0.0025 });
  }
}
/** head point over the skull in the plane at u (-1 own right .. 1 own left), t degrees from the face over the crown to the nape, lifted by off */
export const comb = (u: number, t: number, off = 0.01): V3 => {
  const q = Math.sqrt(Math.max(0, 1 - u * u)), a = t * D2R;
  return [u * (0.074 + off), 0.035 + Math.sin(a) * (0.088 + off) * q, -0.018 + Math.cos(a) * (0.094 + off) * q];
};
/** full head of hair swept from the brow over the crown: `up` height over the brow, `side` thickness at the ears, `wave`, `nape` lower end */
export function shock(c: Ctx, o: { front?: number; up?: number; side?: number; back?: number; wave?: number; nape?: number; part?: number; seed?: number; n?: number } = {}) {
  const f = o.front ?? 58, up = o.up ?? 0.018, sd = o.side ?? 0.014, bk = o.back ?? 0.014, wv = o.wave ?? 0.006, S = o.seed ?? 1, n = o.n ?? 7, np = o.nape ?? 205;
  c.s.ell(c.H(0, 0.044, -0.03), [0.078 + sd * 0.4, 0.088, 0.09 + bk * 0.4], { k: 0.01 });
  for (let i = 0; i < n; i++) {
    const u = -0.78 + (1.56 * i) / (n - 1), p = u - (o.part ?? 0), a = (t: number, off: number): V3 => { const q = comb(Math.max(-0.97, Math.min(0.97, u + (p > 0 ? 1 : -1) * 0.12 * (t / 100 - 0.6))), t, off); return [q[0] + wv * Math.sin(t * 0.07 + i * 1.9 + S), q[1], q[2]]; };
    tress(c, [a(f + 12 * u * u, 0.0), a(f + 14 + 8 * u * u, up * (1 - 0.5 * u * u)), a(95, up * 0.8), a(128, bk), a(165, bk), a(np - 20 * Math.abs(u), bk * 0.7)], 0.0165, 5, false, 0.6);
  }
  for (let i = 0; i < 4; i++) tress(c, [comb(0.9, 72 + i * 26, 0.004), [0.079 + sd, 0.062 - i * 0.008, 0.012 - i * 0.022], [0.079 + sd + wv, 0.022 - i * 0.01, -0.006 - i * 0.022], [0.072 + sd * 0.6, -0.022 - i * 0.012, -0.022 - i * 0.02]], 0.013, 4, true, 0.5);
}

export interface Mass {
  /** height of the hairline over the brow and at the temples, 0 = eye level .. 1 = crown */
  brow?: number;
  temple?: number;
  /** thickness of the hair: t = degrees from the face over the crown (90) to the nape, u = -1 own right .. 1 own left */
  thick?: (t: number, u: number) => number;
  /** strands and heavier locks over half the head, with the depth of the grooves between them */
  strands?: number; fine?: number; locks?: number; deep?: number;
  sweep?: number; wave?: number; edge?: number;
  /** curls instead of combed strands: size of one in metres, how far it swells and how deep its spiral is cut */
  curl?: [number, number, number];
  /** lower end at the nape, -1 .. 0 */
  nape?: number;
  /** hair down in front of the ear */
  burns?: number;
}
const jit = (a: number, b: number, d: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + d * 74.7) * 43758.5453; return v - Math.floor(v); };
/** a head of hair as one mass over the skull, combed or curled; run inside c.f */
export function mass(c: Ctx, o: Mass = {}) {
  const { brow = 0.46, temple = 0.54, strands = 13, fine = 0.0016, locks = 4.5, deep = 0.003, sweep = 0, wave = 0.12, edge = 0.16, nape = -0.96, burns = -0.46 } = o;
  const thick = o.thick ?? (() => 0.012), O = c.H(0, 0, 0), [X, Y, Z] = [c.H(1, 0, 0), c.H(0, 1, 0), c.H(0, 0, 1)].map((p) => sub(p, O));
  const line: V2[] = [[0, brow], [16, brow + 0.02], [34, temple], [50, temple - 0.24], [62, -0.12], [69, burns], [79, burns], [86, -0.12], [106, -0.12], [118, nape * 0.75], [140, nape], [180, nape - 0.03]];
  const ease = (v: number) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };
  const oval = (x: number, y: number, z: number, [p, q, w]: V3) => { const k0 = Math.hypot(x / p, y / q, z / w) || 1e-6; return (k0 * (k0 - 1)) / (Math.hypot(x / (p * p), y / (q * q), z / (w * w)) || 1e-6); };
  c.s.shape((px, py, pz) => {
    const p = sub([px, py, pz], O), [x, y, z] = [dot(p, X), dot(p, Y) - 0.035, dot(p, Z) + 0.018];
    const skull = Math.min(oval(x, y, z, [0.074, 0.088, 0.094]), oval(x, y - 0.009, z - 0.048, [0.061, 0.05, 0.0525])) - 0.001;
    if (skull > 0.095) return skull - 0.07;
    const n = norm([x / 0.074, y / 0.088, z / 0.094]), az = (Math.abs(Math.atan2(n[0], n[2])) * 180) / Math.PI;
    let i = 0;
    while (i + 2 < line.length && line[i + 1][0] < az) i++;
    const inside = n[1] - (line[i][1] + ((line[i + 1][1] - line[i][1]) * (az - line[i][0])) / (line[i + 1][0] - line[i][0]));
    const t = (((Math.atan2(n[1], n[2]) * 180) / Math.PI + 450) % 360) - 90, e = ease(inside / edge);
    let relief: number, soft = 0.85;
    if (o.curl) {
      // nearest jittered centre: every cell a swollen ringlet with its spiral groove
      const [cs, swell, cut] = o.curl, q: V3 = [n[0] * 0.088, n[1] * 0.095, n[2] * 0.1], g = q.map((v) => Math.floor(v / cs));
      let d1 = 1e9, d2 = 1e9, b: V3 = q, id = 0;
      for (let a = -1; a < 2; a++) for (let f = -1; f < 2; f++) for (let h = -1; h < 2; h++) {
        const G = [g[0] + a, g[1] + f, g[2] + h], w: V3 = [(G[0] + 0.15 + 0.7 * jit(G[0], G[1], G[2])) * cs, (G[1] + 0.15 + 0.7 * jit(G[1], G[2], G[0] + 5)) * cs, (G[2] + 0.15 + 0.7 * jit(G[2], G[0], G[1] + 9)) * cs], d = inch(q, w);
        if (d < d1) { d2 = d1; d1 = d; b = w; id = G[0] * 7 + G[1] * 13 + G[2] * 29; } else if (d < d2) d2 = d;
      }
      const v = sub(q, b), side = norm(cross([0, 1, 0.01], n)), up = cross(n, side), hand = id % 2 ? 1 : -1, an = Math.atan2(dot(v, up), dot(v, side));
      const rad = Math.min(1, (d2 - d1) / (cs * 0.55));
      relief = swell * (Math.sqrt(rad) - 0.5) + cut * Math.sin(hand * an + (d1 / cs) * 9 + id) * Math.min(1, d1 / (cs * 0.2)) * rad;
      soft = 0.55;
    } else {
      const lat = Math.asin(Math.max(-1, Math.min(1, n[0]))), v = lat / 1.571 + sweep * ((t - 60) / 100) * Math.cos(lat) + wave * 0.12 * Math.sin(t * 0.075 + lat * 4);
      relief = deep * (1 - 2 * (0.5 - 0.5 * Math.cos(v * locks * Math.PI + 0.6)) ** 3) + fine * Math.cos(v * strands * Math.PI + 1.1 * Math.sin(v * 7 + t * 0.03));
    }
    return (skull - (inside < 0 ? Math.max(-0.02, inside * 0.12) : (thick(t, n[0]) + relief) * e)) * soft;
  }, c.H(0, 0.035, -0.018), 0.19, { k: 0.003 });
}
// ------------------------------------------------------------------ masonry
/** ngon outline with every second corner optional */
export const ring2 = (r: number, n: number, sx = 1, sz = 1): V2[] => Array.from({ length: n }, (_, i) => [Math.sin((i / n) * TAU) * r * sx, Math.cos((i / n) * TAU) * r * sz]);
/** rectangle outline w x d with cut corners c */
export const cutRect = (w: number, d: number, c: number): V2[] => [[w / 2 - c, d / 2], [w / 2, d / 2 - c], [w / 2, c - d / 2], [w / 2 - c, -d / 2], [c - w / 2, -d / 2], [-w / 2, c - d / 2], [-w / 2, d / 2 - c], [c - w / 2, d / 2]];
/** rounded rectangle outline */
export const softRect = (w: number, d: number, r: number, n = 5): V2[] => ([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]] as number[][]).flatMap(([a, b, t]) => Array.from({ length: n + 1 }, (_, i): V2 => { const q = (t + (90 * i) / n) * D2R; return [a * (w / 2 - r) + Math.cos(q) * r, b * (d / 2 - r) + Math.sin(q) * r]; }));
/** courses [y, grow] of one outline maker, bottom to top */
export const rise = (s: Sculpt, plan: (g: number) => V2[], prof: V2[], m?: string) => { for (let i = 0; i + 1 < prof.length; i++) if (prof[i + 1][0] - prof[i][0] > 1e-5) s.frustum(plan(prof[i][1]), plan(prof[i + 1][1]), prof[i][0], prof[i + 1][0], m, i === prof.length - 2 || prof[i + 2]?.[1] !== prof[i + 1][1] || true); };
/** bust cut off below y, and outside oblique planes from (x, y) */
export function saw(s: Sculpt, y: number, side?: { x: number; y: number; deg: number }) {
  s.slab([0, y - 1, 0], [3, 2, 3], 0.004, { cut: true, k: 0.005 });
  if (side) for (const sx of SIDES) { const a = side.deg * D2R, n: V3 = [sx * Math.sin(a), -Math.cos(a), 0]; s.slab(add([sx * side.x, side.y, 0], n), [3, 2, 3], 0.004, { cut: true, k: 0.005, basis: [cross(n, [0, 0, 1]), n, [0, 0, 1]] }); }
}
/** hewn rock: an ellipsoid with planes struck off and a rough skin */
export function rock(s: Sculpt, p: V3, r: V3, o: { seed?: number; rough?: number; k?: number; m?: string; planes?: number } = {}) {
  const S = o.seed ?? 1, q = o.rough ?? 0.02, P = Array.from({ length: o.planes ?? 14 }, (_, i): [V3, number] => { const y = 1 - (2 * (i + 0.5)) / (o.planes ?? 14), a = i * 2.4 + S, h = Math.sqrt(1 - y * y), n: V3 = [Math.cos(a) * h, y, Math.sin(a) * h]; return [n, 0.8 + 0.16 * (Math.sin(i * 5.3 + S * 2.1) * 0.5 + 0.5)]; });
  const m = Math.min(...r);
  s.shape((X, Y, Z) => {
    const x = X - p[0], y = Y - p[1], z = Z - p[2], u: V3 = [x / r[0], y / r[1], z / r[2]], l = Math.hypot(...u) || 1e-6;
    let d = (l - 1) * m;
    for (const [n, e] of P) d = Math.max(d, (dot(u, n) - e) * m);
    const f = 9 / m / 4;
    return (d + q * (Math.sin(x * f * 3.1 + S + 2 * Math.sin(y * f * 1.7)) * Math.sin(y * f * 2.7 + 1.3 * Math.sin(z * f * 2.3)) + 0.5 * Math.sin(z * f * 6.1 + x * f * 4 + S) * Math.sin(y * f * 5.3))) * 0.7;
  }, p, Math.max(...r) * 1.08 + q * 2, { k: o.k ?? 0.03, m: o.m } as never);
}

/** inscription in the first of the faces that has all its letters */
export function say(s: Sculpt, str: string, p: V3, h: number, w: number | undefined, tone: string, o: { face?: string; depth?: number; track?: number; bend?: number } = {}) {
  for (const face of [o.face ?? 'roman', 'roman', 'humanist', 'sans', 'antiqua']) try { return letter(s, str, p, h, w, tone, { depth: 0.003, ...o, face } as never); } catch (e) { if (!String(e).includes('in the face')) throw e; }
  letter(s, str.replace(/[ÄÖÜ]/g, (c) => ({ Ä: 'AE', Ö: 'OE', Ü: 'UE' })[c]!).replace(/[^A-Z0-9. ]/g, ' '), p, h, w, tone, { depth: 0.003, ...o, face: 'roman' } as never);
}
/** rope of leaves, blossoms and fruit through pts, r(t) thick; run in a piece */
export function fruits(s: Sculpt, pts: V3[], r: (t: number) => number, o: { n?: number; seed?: number; m?: string } = {}) {
  const p = spline(pts, 6), N = p.length - 1, n = o.n ?? 40, S = o.seed ?? 1;
  s.tube(p, p.map((_, i) => r(i / N) * 0.72), { k: 0.012, m: o.m });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, f = t * N, a = i * 2.4 + S, k = Math.min(N - 1, Math.floor(f)), c = lerp(p[k], p[k + 1], f - k), d = norm(sub(p[k + 1], p[k])), x = norm(cross(d, Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), y = cross(x, d), R = r(t), e = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), q = add(c, mul(e, R * 0.75)), kind = (i * 7 + S) % 5;
    if (kind < 2) s.ball(q, R * (0.36 + 0.1 * kind), { k: 0.006, m: o.m });
    else if (kind === 2) for (let h = 0; h < 5; h++) s.ball(add(q, add(mul(d, Math.cos(h * 1.257) * R * 0.3), mul(cross(e, d), Math.sin(h * 1.257) * R * 0.3))), R * 0.2, { k: 0.005, m: o.m });
    else s.tube([q, add(q, add(mul(e, R * 0.25), mul(d, R * 0.5))), add(q, add(mul(e, R * 0.35), mul(d, R * 1.0)))], [R * 0.2, R * 0.27, R * 0.08], { k: 0.005, squash: [e, 0.45], m: o.m });
  }
}
/** face of a lion or a mask of foliage: looks to +z, r half its width */
export function lionMask(s: Sculpt, p: V3, r: number, m?: string) {
  const P = (x: number, y: number, z: number): V3 => add(p, [x * r, y * r, z * r]), o = { k: r * 0.12, m };
  s.ell(P(0, 0, 0.1), [r * 0.62, r * 0.7, r * 0.42], o);
  s.ell(P(0, -0.22, 0.42), [r * 0.3, r * 0.24, r * 0.26], o);
  s.ell(P(0, -0.08, 0.6), [r * 0.13, r * 0.1, r * 0.1], o);
  for (const q of SIDES) { s.ball(P(q * 0.26, 0.12, 0.44), r * 0.09, { k: r * 0.03, m }); s.tube([P(q * 0.06, 0.2, 0.5), P(q * 0.26, 0.3, 0.46), P(q * 0.46, 0.2, 0.34)], [r * 0.08, r * 0.1, r * 0.06], o); s.tube([P(0, -0.24, 0.62), P(q * 0.2, -0.34, 0.54), P(q * 0.34, -0.3, 0.4)], [r * 0.06, r * 0.08, r * 0.05], o); s.ell(P(q * 0.52, 0.5, 0.1), [r * 0.16, r * 0.16, r * 0.12], o); }
  s.ell(P(0, -0.42, 0.5), [r * 0.16, r * 0.08, r * 0.16], { k: r * 0.04, m, cut: true });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, u = Math.sin(a), v = Math.cos(a); s.tube([P(u * 0.5, v * 0.55, 0.12), P(u * 0.85 + 0.1 * v, v * 0.9 - 0.1 * u, 0.1), P(u * 1.05 + 0.22 * v, v * 1.12 - 0.22 * u, 0.0)], [r * 0.16, r * 0.14, r * 0.04], { k: r * 0.06, m }); }
}

export { around, bodice, cling, legOf, rider, sleeve };
export type { Joints };
export default [];
