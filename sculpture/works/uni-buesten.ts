import type { HumanOpt } from '../lib/figure.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { add, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import type { Work } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { D2R, SIDES, buttons, coat, crease, face, man, mass, necktie, patch, revers, saw, sleeve, stud, tress, vest, type Ctx, type Mass } from './park-lib.ts';
import { swathe } from './park-stadtpark-b.ts';
import { PLACES } from './uni-places.ts';
import { bearing } from './museum-lib.ts';

/** Busts of scholars in the arcades of the University, each after photographs of its own. Who stands before which pillar was not surveyed. */
const BRONZE = '#7d6350', BLACK = '#6e6c64', MARBLE = '#f0ebe0', CREAM = '#e6d9c2', GREY = '#cfcac0';
interface Look { tone: string; o: HumanOpt; hair?: Mass | ((c: Ctx) => void); dress: (c: Ctx) => void; cut: [number, { x: number; y: number; deg: number }?]; wide?: number; oval?: [number, number]; fill?: boolean; foot?: { w: number; h: number; m?: string; round?: boolean }; name: [string, string?]; k?: number; ink?: string }
/** both sides cut in a hollow curve from the arm down to the foot */
function hollow(s: Sculpt, y0: number, o: { x: number; y: number; deg: number }) {
  const b: V3 = [Math.max(0.09, o.x - (o.y - y0) / Math.tan(o.deg * D2R)), y0, 0], dx = o.x - b[0], dy = o.y - y0, L = Math.hypot(dx, dy), R = L * 1.25, h = Math.sqrt(R * R - (L / 2) ** 2);
  const X = (o.x + b[0]) / 2 + (dy / L) * h, Y = (o.y + y0) / 2 - (dx / L) * h;
  for (const q of SIDES) { s.tube([[q * X, Y, -1], [q * X, Y, 1]], R, { cut: true, k: 0.005 }); s.slab([q * (X + 1), Y + R - 1, 0], [2, 2, 2], 0.004, { cut: true, k: 0.005 }); s.slab([q * (X - R + 1), Y - 1, 0], [2, 2, 2], 0.004, { cut: true, k: 0.005 }); }
}
/** lower edge cut as an oval of half width a round the height yc */
function oval(s: Sculpt, y0: number, a: number, yc: number) {
  const b = (yc - y0) * 1.1;
  for (const q of SIDES) for (let i = 0; i < 9; i++) { const u = (4 + i * 9.5) * D2R, n: V3 = [q * Math.cos(u), -Math.sin(u), 0], h = Math.hypot(a * n[0], b * n[1]); s.slab([n[0] * (h + 0.5), yc + n[1] * (h + 0.5), 0], [2, 1, 2], 0.004, { cut: true, k: 0.004, basis: [[-n[1], n[0], 0], n, [0, 0, 1]] }); }
}
let CUT = 0, NECK = 1;
/** point on the shoulders under x, z (torso units), d above them */
function top(c: Ctx, x: number, z: number, d = 0): V3 { let y = 0.595; for (let i = 0; i < 60; i++) { const v = c.s.probe(c.T(x, y, z)); if (v < 0.0015) break; y -= Math.max(0.0015, v * 0.75); if (y < 0.4) break; } return c.T(x, y + d, z); }
/** head, shoulders and dress cut off as on the original, on a low foot with the name */
const bust = (l: Look) => (s: Sculpt) => {
  const f = l.foot ?? { w: 0.27, h: 0.1 }, m = f.m ?? l.tone, K = l.k ?? 1;
  CUT = l.cut[0]; NECK = Math.max(1, l.o.girth ?? 1) ** 1.3; s.nearTris = 46000; s.farTris = 1100;
  s.stack([{ w: 0.42, d: 0.4, h: 0.09, m: f.m ?? GREY }], 0);
  if (f.round) { const r = f.w / 2, h = f.h + 0.02, y = 0.09; s.lathe([[r, y], [r, y + h * 0.16], [r * 0.93, y + h * 0.22], [r * 0.7, y + h * 0.42], [r * 0.62, y + h * 0.6], [r * 0.66, y + h * 0.76], [r * 0.84, y + h * 0.84], [r * 0.86, y + h * 0.93], [r * 0.75, y + h + 0.03], [0, y + h + 0.03]], m, 32); }
  else s.stack([{ w: f.w + 0.05, d: f.w + 0.03, h: 0.02, m }, { w: f.w, d: f.w * 0.92, h: f.h, m }], 0.09);
  letter(s, l.name[0], [0, l.name[1] ? 0.056 : 0.044, 0.2], 0.026, -0.36, l.ink ?? '#4b463e', { face: 'roman', depth: 0.002 });
  if (l.name[1]) letter(s, l.name[1], [0, 0.022, 0.2], 0.018, -0.3, l.ink ?? '#4b463e', { face: 'roman', depth: 0.002 });
  s.tone = l.tone;
  // the kit cuts heads in cells of 7.5 mm; these stand at eye level and get half of that
  const detail = s.detail; s.detail = function <T>(this: Sculpt, fn: () => T, cell: number, ao?: number): T { return detail.call(this, fn, cell > 0.0055 && cell < 0.0095 ? cell * 0.52 : cell, ao) as T; } as typeof s.detail;
  const plain = () => { s.detail = detail; };
  s.at({ pos: [0, 0.1 + f.h - l.cut[0] * K, 0.0] }, () => man(s, K, { muscle: 0, hair: 'none', handL: [0.34, 0.92, -0.02], handR: [-0.34, 0.92, -0.02], ...l.o }, (c0) => {
    plain();
    // eye level: finer than the park's figures
    const hs = l.o.headScale ?? 1, hd = c0.j.head;
    const c: Ctx = { ...c0, f: (fn: () => void) => s.detail(() => s.at({ pos: [hd[0] * (1 - hs), hd[1] * (1 - hs), hd[2] * (1 - hs)], scale: hs }, fn), 0.0046 * s.scale * hs, 0.8), p: (fn: () => void) => s.detail(fn, 0.0086 * s.scale, 0.7) };
    s.limb(c.T(0, 0.12, 0.0), c.T(0, 0.4, -0.005), 0.12, 0.12, { k: 0.03 }); for (const q of SIDES) s.limb(c.T(q * 0.08, 0.15, 0), c.T(q * 0.13, 0.42, -0.01), 0.075, 0.07, { k: 0.03 }); if (l.fill) for (const q of SIDES) s.ell(c.T(q * 0.11, 0.44, 0.02), [0.075, 0.09, 0.085], { k: 0.03 });
    l.dress(c);
    if (typeof l.hair === 'function') c.f(() => (l.hair as (c: Ctx) => void)(c)); else if (l.hair) c.f(() => mass(c, l.hair as Mass));
    saw(s, l.cut[0]); if (l.oval) oval(s, l.cut[0], ...l.oval); else if (l.cut[1]) hollow(s, l.cut[0], l.cut[1]);
    for (const q of SIDES) s.slab([q * ((l.wide ?? 0.24) + 0.5), 1.3, 0], [1.0, 1.6, 1.2], 0.03, { cut: true, k: 0.012 });
  }, 0.0135));
};
/** stand-up collar with a full bow, or a long tie */
const tie = (c: Ctx, kind: 'bow' | 'long' | 'cravat') => {
  const { s, T } = c;
  for (const y of [0.55, 0.566, 0.582]) s.ring(T(0, y, 0.004), 0.0615 * NECK, 0.0155, [0, 1, 0.18], { k: 0.006 });
  if (kind !== 'bow') { necktie(c, kind, 0.3); return; }
  for (const q of SIDES) {
    s.sheet([[T(q * 0.008, 0.592, 0.078), T(q * 0.04, 0.606, 0.062), T(q * 0.066, 0.612, 0.026)], [T(q * 0.026, 0.562, 0.09), T(q * 0.055, 0.572, 0.068), T(q * 0.078, 0.58, 0.028)]], 0.017, { k: 0.004 });
    const z = 0.108; s.tube([T(q * 0.008, 0.546, z), T(q * 0.03, 0.55, z + 0.004), T(q * 0.055, 0.551, z - 0.004), T(q * 0.07, 0.549, z - 0.014)], [0.012, 0.021, 0.026, 0.022], { k: 0.005, squash: [[0, 0, 1], 0.6] });
    s.tube([T(q * 0.012, 0.548, z + 0.012), T(q * 0.055, 0.558, z + 0.013)], [0.0032, 0.0015], { k: 0.004, cut: true }); s.tube([T(q * 0.012, 0.542, z + 0.012), T(q * 0.05, 0.538, z + 0.013)], [0.003, 0.0015], { k: 0.004, cut: true });
    s.tube([T(q * 0.01, 0.535, z), T(q * 0.03, 0.505, z + 0.01), T(q * 0.045, 0.485, z + 0.012)], [0.01, 0.015, 0.017], { k: 0.005, squash: [[0, 0, 1], 0.55] });
  }
  s.ell(T(0, 0.547, 0.114), [0.0145, 0.017, 0.012], { k: 0.003 });
};
/** waistcoat, coat with lapels, tie */
const gent = (o: { tie?: 'bow' | 'long' | 'cravat' | 'none'; lapel?: number; front?: number[]; w?: number; y?: number; sleeves?: boolean; notch?: number; amp?: number; seed?: number; low?: number; plain?: boolean } = {}) => (c: Ctx) => {
  const w = o.w ?? 0.2;
  vest(c, { w: w * 0.89, low: 0.02 });
  if (o.sleeves !== false) for (const q of SIDES) sleeve(c, q, 0.07, { amp: 0.018, folds: 6, end: 1.4 });
  const G = coat(c, { w, waist: w * 0.97, front: o.front ?? [34, 24, 14, 14], hem: 0.8, flare: 0.24, folds: 7, amp: o.amp ?? 0.012, seed: o.seed ?? 4, clear: false });
  c.p(() => {
    if (o.lapel !== 0) revers(c, G, { y: o.y ?? 0.12, w: o.lapel ?? 0.075, notch: o.notch ?? 0.32, t: 0.024 });
    if (o.tie !== 'none') tie(c, o.tie ?? 'bow');
    if (!o.plain) for (let i = 0; i < 3; i++) { const y = 0.42 + ((o.low ?? 0.275) - 0.42) * (i / 2); if (c.T(0, y, 0.1)[1] > CUT + 0.03) buttons(c, 0.004, y, 0.004, y, 1, 0.0105); } crease(c, [[0.0, 0.45], [0.0, 0.28], [0.0, 0.1]], 0.005, { cut: true, k: 0.004 });
  });
};
/** bare chest and neck, collar-bones and neck muscles */
const neckOnly = (c: Ctx) => { c.p(() => { for (const q of SIDES) { c.s.tube(spline([c.T(q * 0.016, 0.495, 0.082), c.T(q * 0.036, 0.56, 0.05), c.T(q * 0.052, 0.63, 0.0)], 4), [0.008, 0.011, 0.013, 0.013, 0.012, 0.011, 0.01, 0.009, 0.008], { k: 0.022 }); c.s.tube([c.T(q * 0.02, 0.486, 0.086), c.T(q * 0.09, 0.496, 0.074), c.T(q * 0.16, 0.515, 0.02)], [0.01, 0.0095, 0.008], { k: 0.022 }); } }); };

/** short waving tufts on the cheeks from the ear to the corner of the mouth, under the longer locks */
function tufts(c: Ctx, hi = 0) {
  const { s, H } = c;
  for (const q of SIDES) for (let r = 0; r < 6; r++) for (let i = 0; i < 7; i++) {
    const v = r / 5, u = (i + (r % 2) * 0.5) / 7, y = -0.012 + hi * 0.6 - 0.082 * v - 0.034 * u * (1 - 0.6 * v), z = -0.004 + 0.012 * v + (0.066 + 0.014 * v) * u, dir = 0.5 + 0.5 * u, sw = 0.003 * Math.sin(i * 2.7 + r * 1.9 + q);
    const on = (y0: number, z0: number): V3 | null => { let x = 0.1; for (let k = 0; k < 40; k++) { const d = s.probe(H(q * x, y0, z0)); if (d < 0.0012) return H(q * x, y0, z0); x -= Math.max(0.001, d * 0.7); if (x < 0.018) return null; } return null; };
    const L = 0.021, P = [on(y, z), on(y - L * 0.5, z + L * 0.22 * dir + sw), on(y - L, z + L * 0.3 * dir - sw)]; if (P.some((g) => !g)) continue;
    s.tube(spline(P as V3[], 3), [0.0045, 0.0056, 0.0056, 0.0052, 0.0044, 0.0032, 0.0018], { k: 0.0022 });
  }
}
/** locks of a beard hanging from the jaw. len below the chin, wide 1 = as the jaw, point 0..1, curl = side swing of the locks */
function beard(c: Ctx, o: { len?: number; wide?: number; point?: number; curl?: number; n?: number; rows?: number; vol?: number; high?: number } = {}) {
  const { s, H } = c, L = o.len ?? 0.09, W = o.wide ?? 1, P = o.point ?? 0.4, cu = o.curl ?? 0.005, n = o.n ?? 9, V = o.vol ?? 1, hi = o.high ?? 0;
  s.ell(H(0, -0.092 - L * 0.34, 0.046), [0.056 * W, 0.04 + L * 0.42, 0.045 * V], { k: 0.012 });
  for (const q of SIDES) s.tube([H(q * 0.066 * Math.min(1, W), -0.03 + hi, 0.012), H(q * 0.054 * Math.min(1.05, W), -0.085, 0.03)], [0.014, 0.02], { k: 0.012 });
  if (W > 0.8) tufts(c, hi);
  for (let r = 0; r < (o.rows ?? 3); r++) for (let i = 0; i < n; i++) {
    const a = ((i + (r % 2) * 0.5) / (n - 1) - 0.5) * 2; if (Math.abs(a) > (r ? 0.95 : 0.84)) continue;
    const e = Math.abs(a), top: V3 = [a * 0.066, -0.096 + 0.052 * e ** 2.2 + hi * e - r * L * 0.24, 0.05 + 0.044 * V * Math.sqrt(1 - 0.9 * e * e) - 0.02 * e ** 3 + r * 0.004], end = 1 - P * (1 - 0.0 * e), l = L * (0.72 + 0.2 * r) * (1 - 0.35 * e ** 2);
    const wob = (t: number) => cu * Math.sin(t * 5.5 + i * 2.1 + r * 1.3);
    const p = spline([[top[0] * W, top[1], top[2]], [top[0] * W * (1 - 0.1 * P) + wob(0.4), top[1] - l * 0.4, top[2] + 0.008 * V], [top[0] * W * (1 - 0.45 * P) + wob(0.8), top[1] - l * 0.78, top[2] + 0.004 * V], [top[0] * W * end + wob(1.2), top[1] - l * 1.08, top[2] - 0.014]] as V3[], 4);
    if (e > 0.5) { // close to the cheek: the whole lock moves in, less towards its tip
      let u = 1, w = 0; for (let i = 0; i < 18 && s.probe(H(p[1][0] * u, p[1][1], p[1][2] - w)) > 0.002; i++) { u *= 0.98; w += 0.0004; }
      p.forEach((q, k) => { const f = 1 - 0.8 * (k / p.length); q[0] *= 1 - (1 - u) * f; q[2] -= w * f; });
    }
    for (const d of [-1, 0, 1]) s.tube(p.map((q, k) => H(q[0] + d * 0.0052 * (1 - 0.5 * (k / p.length)), q[1], q[2] - Math.abs(d) * 0.002)), p.map((_, k) => 0.0058 * (0.4 + 0.6 * Math.min(1, k / 3)) * (1 - 0.62 * (k / (p.length - 1)) ** 2)), { k: 0.0022 });
  }
}
/** moustache of strands from the philtrum outwards. w half width, drop of its ends, up = ends turned up, thick */
function tache(c: Ctx, o: { w?: number; drop?: number; up?: number; thick?: number; n?: number } = {}) {
  const { s, H } = c, w = o.w ?? 0.04, d = o.drop ?? 0.018, u = o.up ?? 0, T = o.thick ?? 1;
  for (const q of SIDES) for (let i = 0; i < (o.n ?? 5); i++) {
    const t = i / ((o.n ?? 5) - 1), y = -0.0495 - 0.012 * t * T;
    const p = spline([H(q * 0.003, y + 0.002, 0.1), H(q * w * 0.42, y - 0.004 - d * 0.1, 0.101 - 0.004 * t), H(q * w * 0.8, y - d * (0.35 + 0.4 * t), 0.09 - 0.004 * t), H(q * w * (1.02 - 0.1 * t), y - d * (0.6 + 0.5 * t) + u * 0.012, 0.078), H(q * w * (1.12 - 0.12 * t), y - d * (0.7 + 0.6 * t) + u * 0.024, 0.07)], 3);
    s.tube(p, p.map((_, k) => 0.0048 * T * (0.75 + 0.5 * Math.sin((k / p.length) * 2.6)) * (1 - 0.75 * (k / (p.length - 1)) ** 3)), { k: 0.002 });
  }
}
/** close-cropped beard: short tufts all over jaw, chin and lip */
function crop(c: Ctx, r = 0.0045, low = 0.0) {
  const { s, H } = c;
  s.ell(H(0, -0.103, 0.05), [0.046, 0.03, 0.043], { k: 0.012 });
  for (let i = 0; i < 90; i++) {
    const a = (((i * 0.618) % 1) - 0.5) * 2, v = ((i * 0.377) % 1), e = Math.abs(a), y = -0.058 + 0.055 * e ** 2 - v * (0.062 - 0.012 * e) - low, z = 0.094 - 0.088 * e ** 1.9 - 0.03 * v ** 2;
    if (e < 0.33 && v < 0.42 && v > 0.12) continue; // lips
    let p: V3 = [a * (0.071 - 0.012 * v), y, z]; const h = H(p[0], p[1], p[2]), d = s.probe(h); if (Math.abs(d) > 0.02) continue;
    const g = H(p[0] * 0.98, p[1] - 0.012, p[2] + 0.002); s.tube([h, g], [r, r * 0.5], { k: 0.003 }); p = g as V3;
  }
}
/** bushy eyebrows */
const brows = (c: Ctx, r = 0.0045, up = 0) => { for (const q of SIDES) for (let i = 0; i < 6; i++) { const t = i / 5; c.s.tube([c.H(q * (0.012 + 0.04 * t), 0.0235 + 0.006 * Math.sin(t * 2.6) + up * (1 - t) * 0.0, 0.091 - 0.02 * t * t), c.H(q * (0.022 + 0.042 * t), 0.0275 + 0.005 * Math.sin(t * 2.6 + 0.4) - 0.004 * t, 0.0885 - 0.026 * t * t)], [r, r * 0.45], { k: 0.0025 }); } };
/** side hair only: brushed back over the ears from the temples, bald above */
const wings = (c: Ctx, o: { high?: number; vol?: number; low?: number } = {}) => { const v = o.vol ?? 0.012, h = o.high ?? 0.055, l = o.low ?? -0.055; for (let i = 0; i < 6; i++) { const y = h - (h - l) * (i / 5); tress(c, [[0.066, y - 0.004, 0.042 - 0.006 * i], [0.075 + v * 0.3, y + 0.004, 0.012 - 0.004 * i], [0.071 + v * 0.7, y - 0.002, -0.035], [0.05 + v * 0.6, y - 0.01, -0.078], [0.02, y - 0.016, -0.1 - v * 0.4]], 0.0115, 4, true, 0.75); } for (const q of SIDES) c.s.tube([c.H(q * 0.066, h - 0.01, 0.004), c.H(q * 0.06, (h + l) / 2, -0.045), c.H(q * 0.035, l + 0.02, -0.08)], [0.014, 0.022, 0.024], { k: 0.012 }); };
/** hair falling beside the face to the height `low`: a solid body with waving locks on it, `out` = thickness at the ear, `curl` = ends rolled */
const fall = (c: Ctx, o: { low?: number; out?: number; curl?: number; wave?: number; seed?: number } = {}) => {
  const { s, H } = c, l = o.low ?? -0.1, u = o.out ?? 0.012, S = o.seed ?? 1, w = o.wave ?? 0.004;
  for (const q of SIDES) {
    s.tube(spline([H(q * 0.066, 0.05, 0.0), H(q * (0.072 + u * 0.4), 0.0, -0.022), H(q * (0.07 + u * 0.4), l * 0.55, -0.034), H(q * 0.066, l * 0.92, -0.04)], 4), [0.022, 0.024, 0.026, 0.027, 0.028, 0.028, 0.028, 0.027, 0.026, 0.025, 0.024, 0.022, 0.02], { k: 0.012 });
    s.tube([H(q * 0.05, 0.02, -0.075), H(q * 0.052, l * 0.5, -0.078), H(q * 0.046, l * 0.95, -0.07)], [0.03, 0.03, 0.024], { k: 0.014 });
    for (let i = 0; i < 9; i++) {
      const e = i / 8, z = 0.026 - 0.125 * e, x = 0.074 + u - 0.04 * e * e, end = l * (1 - 0.1 * Math.abs(Math.sin(i * 1.7 + S))), v = (k: number) => w * Math.sin(k * 2.4 + i * 1.9 + S);
      const p = spline([H(q * (x - 0.012), 0.062 - 0.012 * e, z - 0.004), H(q * (x + 0.004), 0.02, z + v(1)), H(q * (x + 0.006 + v(2)), end * 0.4, z - 0.004 + v(2)), H(q * (x + 0.004 + v(3)), end * 0.8, z - 0.006 + v(3)), H(q * (x - 0.004 + (o.curl ?? 0)), end * 1.04, z - 0.002), ...(o.curl ? [H(q * (x + o.curl), end * 0.98, z + 0.008), H(q * (x + 0.002), end * 0.92, z + 0.01)] : [])], 4);
      for (const d of [-1, 0, 1]) s.tube(p.map((g): V3 => add(g, [0, 0, d * 0.0048])), p.map((_, k) => 0.0062 * (1 - 0.35 * (k / p.length) ** 2) * (0.92 + 0.12 * Math.sin(k + d))), { k: 0.0025 });
    }
  }
  for (let i = 0; i < 6; i++) tress(c, [[-0.05 + i * 0.02, 0.03, -0.108], [-0.05 + i * 0.02, l * 0.5, -0.112], [-0.045 + i * 0.018, l * 0.98, -0.1]], 0.0125, 3, false, 0.5);
};
/** curls bunched beside the ears */
const bunches = (c: Ctx, o: { y0?: number; y1?: number; r?: number; n?: number; x?: number } = {}) => { const n = o.n ?? 6, r = o.r ?? 0.016; for (const q of SIDES) c.s.tube([c.H(q * 0.07, o.y0 ?? 0.035, -0.006), c.H(q * 0.075, ((o.y0 ?? 0.035) + (o.y1 ?? -0.08)) / 2, -0.012), c.H(q * 0.07, o.y1 ?? -0.08, -0.022)], [0.018, 0.022, 0.017], { k: 0.012 }); for (const q of SIDES) for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const y = 0.005 * Math.sin(i * 3.1 + k * 2 + q) + (o.y0 ?? 0.035) + ((o.y1 ?? -0.08) - (o.y0 ?? 0.035)) * (i / (n - 1)), z = 0.012 - k * 0.032 - 0.004 * i, x = (o.x ?? 0.088) + 0.004 * Math.sin(i * 2.3 + k); c.s.ell(c.H(q * (x - 0.004), y, z), [0.011, r * 0.85, r * 0.85], { k: 0.003 }); c.s.tube(Array.from({ length: 13 }, (_, j): V3 => { const a = j * 0.62 + i * 1.3 + k * 2, R = r * (1 - 0.055 * j); return c.H(q * (x + 0.0012 * j), y + Math.sin(a) * R, z + Math.cos(a) * R); }), 0.0062, { k: 0.003 }); } };

/** standing or wing collar and wound neckcloth */
const stock = (c: Ctx, o: { h?: number; knot?: boolean } = {}) => { const { s, T } = c, h = o.h ?? 0.06; for (let i = 0; i < 6; i++) { const y = 0.545 + (h * i) / 5; s.ring(T(0, y, 0.004 - 0.0 * i), (0.068 - 0.0012 * i) * NECK, 0.0115, [0.06 * Math.sin(i * 2), 1, 0.16], { k: 0.003 }); } if (o.knot) { s.ball(T(0, 0.535, 0.108), 0.02, { k: 0.004 }); for (const [a, b] of [[-0.05, 0.42], [0.035, 0.4], [-0.012, 0.38], [0.012, 0.36]]) { const p = [T(a * 0.2, 0.53, 0.115), face(c, a * 0.7, 0.47, 0.014), face(c, a, b, 0.008)]; s.tube(p, [0.012, 0.018, 0.021], { k: 0.005, folds: { n: 4, amp: 0.003, twist: 2 } }); } } };

const W = (r: number) => (t: number) => 0.005 + r * Math.max(0, Math.sin((t - 40) * D2R));
const LOOKS: Record<string, Look> = {
  billroth: { tone: CREAM, name: ['THEODOR BILLROTH', '1829 - 1894'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.25, h: 0.1, round: true },
    o: { girth: 1.15, headScale: 1.13, head: { yaw: 6, pitch: 9 }, age: 0.6, traits: { nose: 1.08, hook: 0.2, brow: 1.25, frown: 0.45, eyes: 0.8, hollow: -0.8, long: 1.0 } },
    hair: (c) => { mass(c, { brow: 0.82, temple: 0.84, thick: W(0.005), strands: 24, fine: 0.0012, locks: 8, deep: 0.002, sweep: 0.2, nape: -0.9, burns: -0.4, edge: 0.14 }); brows(c, 0.005); beard(c, { len: 0.125, wide: 1.18, point: 0.3, curl: 0.012, n: 13, rows: 5, vol: 1.25, high: 0.02 }); tache(c, { w: 0.044, drop: 0.026, thick: 1.15, n: 6 }); },
    dress: (c) => { gent({ tie: 'none', lapel: 0, front: [22, 6, 3, 3], w: 0.215, y: 0.44 })(c); c.p(() => { const { T } = c; for (const q of SIDES) c.s.sheet([[T(q * 0.075, 0.6, -0.03), T(q * 0.085, 0.585, 0.03), T(q * 0.05, 0.56, 0.085)], [T(q * 0.115, 0.545, -0.02), T(q * 0.125, 0.53, 0.05), T(q * 0.07, 0.49, 0.12)]], 0.015, { k: 0.004 }); stud(c.s, face(c, -0.05, 0.47, 0.004), 0.013); stud(c.s, face(c, -0.045, 0.3, 0.004), 0.013); }); } },
  freud: { tone: BLACK, name: ['SIGMUND FREUD', '1856 - 1939'], cut: [1.36, { x: 0.215, y: 1.4, deg: 60 }], wide: 0.225, foot: { w: 0.24, h: 0.16, m: '#a9a69f' }, k: 1.08,
    o: { girth: 1.02, headScale: 1.15, head: { yaw: 3, pitch: 2 }, age: 0.85, traits: { nose: 1.1, hook: 0.15, brow: 1.45, frown: 0.9, eyes: 0.75, hollow: 0.25, long: 1.03, lips: 1.0, smile: -0.7, jaw: 1.02 } },
    hair: (c) => { mass(c, { brow: 0.8, temple: 0.82, thick: () => 0.0025, strands: 26, fine: 0.0008, locks: 7, deep: 0.0006, nape: -0.8, burns: -0.3, edge: 0.1 }); crop(c, 0.0042); tache(c, { w: 0.034, drop: 0.022, thick: 0.75, n: 5 }); },
    dress: neckOnly },
  swieten: { tone: '#747769', oval: [0.25, 1.4], name: ['GERARD VAN SWIETEN', '1700 - 1772'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.19, h: 0.13, m: '#747769' },
    o: { girth: 1.2, headScale: 1.11, head: { yaw: -24, pitch: -6 }, age: 0.5, traits: { nose: 1.2, hook: 0.6, chin: 1.1, jaw: 1.12, hollow: -1.6, brow: 1.1, eyes: 0.95 } },
    hair: (c) => { mass(c, { brow: 0.58, temple: 0.62, thick: W(0.02), strands: 14, fine: 0.002, locks: 6, deep: 0.004, sweep: 0.1, nape: -0.95, burns: -0.6 }); fall(c, { low: -0.13, out: 0.014, wave: 0.006 }); bunches(c, { y0: 0.05, y1: -0.13, r: 0.018, n: 9, x: 0.1 }); for (const q of SIDES) for (let i = 0; i < 3; i++) c.s.tube(Array.from({ length: 30 }, (_, k): V3 => { const a = k * 0.62 + i * 2, t = k / 29; return add(c.H(q * (0.085 - i * 0.03), -0.1, -0.05 - i * 0.012), [q * 0.02 * t + Math.cos(a) * 0.014, -0.16 * t, -0.015 * t + Math.sin(a) * 0.014]); }), 0.0085, { k: 0.003 }); },
    dress: (c) => { const { s, T } = c; vest(c, { w: 0.185, low: 0.02 }); for (const q of SIDES) sleeve(c, q, 0.085, { amp: 0.025, folds: 6, end: 1.2 });
      const G = coat(c, { w: 0.225, waist: 0.22, front: [30, 20, 20, 20], hem: 0.8, flare: 0.25, folds: 9, amp: 0.022, seed: 6, clear: false });
      const at = SIDES.map((q) => ({ // all points on the coat before anything is laid on it
        q, a: [T(q * 0.02, 0.58, -0.09), top(c, q * 0.075, -0.02, 0.01), face(c, q * 0.055, 0.5, 0.014), face(c, q * 0.032, 0.38, 0.013), face(c, q * 0.006, 0.24, 0.013)], b: [T(q * 0.08, 0.545, -0.125), top(c, q * 0.17, -0.03, 0.012), face(c, q * 0.145, 0.45, 0.018), face(c, q * 0.09, 0.34, 0.017), face(c, q * 0.02, 0.21, 0.014)], rib: [face(c, q * 0.052, 0.48, 0.024), face(c, q * 0.042, 0.42, 0.024), face(c, q * 0.02, 0.31, 0.024), face(c, q * 0.004, 0.225, 0.024)],
        fur: Array.from({ length: 15 }, (_, i) => { const u = (2 + i * 6.4) * D2R; return face(c, q * 0.205 * Math.cos(u), 0.385 - 0.165 * Math.sin(u), 0.004); }),
      })), o = face(c, 0, 0.165, 0.03);
      c.p(() => { // broad collar of the mantle, fur along its oval edge, the cross of the order on its ribbon
        for (const q of SIDES) for (let i = 0; i < 3; i++) crease(c, [[q * (0.15 - i * 0.035), 0.33 - i * 0.03], [q * (0.12 - i * 0.03), 0.27 - i * 0.02], [q * (0.06 - i * 0.01), 0.235 - i * 0.01]], 0.0085);
        for (const { q, a, b, rib, fur } of at) {
          s.sheet([a, b], 0.017, { k: 0.004 });
          s.tube(fur, fur.map((_, i) => 0.02 + 0.003 * Math.sin(i * 2.3)), { k: 0.005, bump: { size: 0.011, amp: 0.0045 } });
          s.tube([T(q * 0.05, 0.56, 0.07), ...rib], 0.0095, { k: 0.003, squash: [[0, 0, 1], 0.5] });
        }
        stock(c, { h: 0.045 });
        s.ball(add(o, [0, 0.045, 0]), 0.0115, { k: 0.002 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; s.tube([o, add(o, [Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0])], [0.005, 0.0135], { k: 0.002, squash: [[0, 0, 1], 0.5] }); }
      }); void G; } },
  schroedinger: { tone: MARBLE, name: ['ERWIN SCHRÖDINGER', '1887 - 1961'], cut: [1.3, { x: 0.225, y: 1.44, deg: 58 }], wide: 0.26, foot: { w: 0.24, h: 0.14 }, k: 1.05,
    o: { girth: 0.96, headScale: 1.14, head: { yaw: -4, pitch: 0 }, age: 0.4, traits: { nose: 1.34, hook: 0.3, long: 1.05, chin: 1.05, jaw: 0.96, hollow: 0.2, brow: 1.1, lips: 0.9, smile: 0.4 } },
    hair: { brow: 0.6, temple: 0.72, thick: (t) => 0.007 + 0.012 * Math.max(0, Math.sin((t - 40) * D2R)), strands: 15, fine: 0.0014, locks: 5, deep: 0.004, sweep: 0.15, wave: 0.9, nape: -0.95, burns: -0.42 },
    dress: gent({ tie: 'none', lapel: 0.07, front: [34, 26, 16, 14], w: 0.2, y: 0.2 }) },
  ingenhousz: { tone: BLACK, oval: [0.262, 1.4], name: ['JOHANNES INGEN-HOUSZ', '1730 - 1799'], cut: [1.15, { x: 0.25, y: 1.4, deg: 60 }], wide: 0.27, foot: { w: 0.23, h: 0.03 },
    o: { girth: 1.05, headScale: 1.11, head: { yaw: 10, pitch: 5 }, age: 0.45, traits: { nose: 1.08, long: 1.03, chin: 1.05, jaw: 1.02, smile: 0.7, hollow: -1.0, brow: 1.05, eyes: 0.9 } },
    hair: (c) => { mass(c, { brow: 0.56, temple: 0.66, thick: W(0.014), strands: 18, fine: 0.0014, locks: 6, deep: 0.003, sweep: 0.0, nape: -0.95, burns: -0.35 }); for (const q of SIDES) for (const y of [0.006, -0.026]) c.s.tube(Array.from({ length: 24 }, (_, i): V3 => { const a = i * 0.72, t = i / 23; return c.H(q * (0.086 + 0.004 * Math.cos(a)), y + Math.sin(a) * 0.0135, 0.024 - 0.052 * t + 0.0 * Math.cos(a)); }), 0.0062, { k: 0.004 }); c.s.tube([c.H(0.0, -0.06, -0.105), c.H(0.02, -0.12, -0.12), c.H(0.035, -0.2, -0.115)], [0.024, 0.03, 0.02], { k: 0.006, folds: { n: 7, amp: 0.004, twist: 2 } }); c.s.ball(c.H(0.008, -0.085, -0.118), 0.027, { k: 0.004 }); },
    dress: (c) => { const { s, T } = c; vest(c, { w: 0.175, low: 0.02 }); for (const q of SIDES) sleeve(c, q, 0.078, { amp: 0.025, folds: 7, end: 1.2 }); coat(c, { w: 0.208, waist: 0.2, front: [40, 34, 24, 20], hem: 0.8, flare: 0.24, folds: 11, amp: 0.02, seed: 8, clear: false });
      c.p(() => {
        for (const q of SIDES) {
          s.sheet([[T(q * 0.03, 0.6, -0.075), T(q * 0.078, 0.605, 0.0), T(q * 0.06, 0.55, 0.085), face(c, q * 0.03, 0.44, 0.012)], [T(q * 0.05, 0.55, -0.1), T(q * 0.125, 0.55, 0.0), T(q * 0.125, 0.5, 0.1), face(c, q * 0.05, 0.42, 0.02)]], 0.014, { k: 0.004 });
          // coat edge standing off the shirt, two buttonholes on each side
          for (const y of [0.33, 0.25]) crease(c, [[q * 0.115, y], [q * 0.135, y - 0.002], [q * 0.155, y]], 0.005, { k: 0.003 });
          crease(c, [[q * 0.012, 0.455], [q * 0.03, 0.5], [q * 0.045, 0.54]], 0.012, { cut: true, k: 0.01 });
        }
        // frill of the open shirt running down in soft waves, folds to both sides
        for (const [x, r, z] of [[0.012, 0.013, 1], [-0.012, 0.011, 2.4], [0.03, 0.009, 4]]) s.tube(spline([0, 1, 2, 3, 4, 5, 6, 7].map((i) => face(c, x + 0.012 * Math.sin(i * 1.5 + z), 0.44 - i * 0.036, 0.006)), 3), r, { k: 0.006, squash: [[1, 0, 0], 0.75] });
        for (const [a, y, b, e] of [[-0.02, 0.4, -0.075, 0.31], [-0.01, 0.32, -0.08, 0.24], [0.03, 0.37, 0.08, 0.29], [0.02, 0.28, 0.075, 0.21], [-0.02, 0.25, -0.05, 0.18]]) crease(c, [[a, y], [(a + b) / 2, (y + e) / 2 + 0.012], [b, e]], 0.009);
      }); } },
  popper: { tone: BRONZE, name: ['KARL POPPER', '1902 - 1994'], cut: [1.42, { x: 0.13, y: 1.47, deg: 62 }], wide: 0.17, foot: { w: 0.2, h: 0.2, m: '#b8b3a8' }, k: 1.14,
    o: { girth: 0.94, headScale: 1.15, head: { yaw: -5, pitch: 0 }, age: 1, traits: { nose: 1.36, hook: 0.55, long: 1.05, chin: 1.1, hollow: 0.55, brow: 1.2, smile: 0.7, eyes: 0.85, lips: 1.05 } },
    hair: (c) => { mass(c, { brow: 0.8, temple: 0.8, thick: () => 0.0035, strands: 20, fine: 0.0011, locks: 7, deep: 0.001, sweep: 0.3, nape: -0.85, burns: -0.4, edge: 0.1 }); brows(c, 0.0052); },
    dress: neckOnly },
  doppler: { tone: MARBLE, name: ['CHRISTIAN DOPPLER', '1803 - 1853'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.26, h: 0.08 },
    o: { girth: 0.95, headScale: 1.09, head: { yaw: 0, pitch: 0 }, age: 0.55, traits: { nose: 1.02, long: 1.05, jaw: 0.92, hollow: 0.65, chin: 1.0, brow: 1.1, eyes: 0.95, smile: -0.1 } },
    hair: { brow: 0.72, temple: 0.8, thick: W(0.007), strands: 20, fine: 0.0012, locks: 7, deep: 0.0022, sweep: 0.45, nape: -0.9, burns: -0.55, edge: 0.12 },
    dress: gent({ tie: 'bow', lapel: 0.1, front: [40, 34, 28, 24], w: 0.215, y: 0.1, notch: 0.36, amp: 0.018 }) },
  skoda: { tone: BLACK, oval: [0.262, 1.41], name: ['JOSEF VON SKODA', '1805 - 1881'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.23, h: 0.09, round: true }, k: 1.0,
    o: { girth: 1.22, headScale: 1.14, head: { yaw: -8, pitch: 0 }, age: 0.45, traits: { nose: 1.02, hook: -0.1, long: 0.98, jaw: 1.22, chin: 1.05, hollow: -1.7, brow: 0.95, eyes: 0.85, smile: 0.2 } },
    hair: (c) => { mass(c, { brow: 0.5, temple: 0.48, thick: W(0.018), strands: 15, fine: 0.002, locks: 6, deep: 0.004, sweep: 0.35, nape: -0.98, burns: -0.75 }); fall(c, { low: -0.1, out: 0.02, curl: 0.012, seed: 2 }); },
    dress: gent({ tie: 'bow', lapel: 0.1, front: [32, 18, 10, 10], w: 0.225, y: 0.12, notch: 0.4, amp: 0.02 }) },
  hyrtl: { tone: MARBLE, name: ['JOSEPH HYRTL', '1810 - 1894'], cut: [1.16, { x: 0.255, y: 1.42, deg: 62 }], wide: 0.28, foot: { w: 0.25, h: 0.12, round: true },
    o: { girth: 1.12, headScale: 1.16, head: { yaw: 0, pitch: -2 }, age: 0.75, traits: { nose: 1.1, long: 1.0, jaw: 1.14, chin: 1.08, hollow: -0.6, brow: 1.2, frown: 0.3, lips: 1.05, smile: -0.2 } },
    hair: (c) => { mass(c, { brow: 0.62, temple: 0.74, thick: W(0.02), strands: 13, fine: 0.002, locks: 5, deep: 0.006, sweep: 0.4, wave: 1.1, nape: -0.95, burns: -0.5 }); bunches(c, { y0: 0.02, y1: -0.09, r: 0.019, n: 6, x: 0.092 }); },
    dress: (c) => { gent({ tie: 'none', lapel: 0.105, front: [44, 38, 28, 24], w: 0.225, y: 0.1, notch: 0.42, amp: 0.02 })(c); swathe(c, { drop: 0.1, folds: 5, amp: 0.05, seed: 5 }); c.p(() => { stock(c, { h: 0.055, knot: true }); const { s } = c, o = face(c, 0.0, 0.3, 0.012); s.ball(o, 0.013, { k: 0.002 }); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; s.tube([o, add(o, [Math.cos(a) * 0.027, -0.02 + Math.sin(a) * 0.027, 0.002])], [0.005, 0.009], { k: 0.002 }); } }); } },
  masaryk: { tone: BRONZE, name: ['THOMAS G. MASARYK', '1850 - 1937'], cut: [1.42, { x: 0.12, y: 1.47, deg: 64 }], wide: 0.17, foot: { w: 0.2, h: 0.2, m: '#8f3f36' }, k: 1.14,
    o: { girth: 0.95, headScale: 1.16, head: { yaw: -4, pitch: 7 }, age: 1, traits: { nose: 1.18, hook: 0.1, long: 1.08, jaw: 0.95, chin: 1.0, hollow: 0.8, brow: 1.5, frown: 1, eyes: 0.8 } },
    hair: (c) => { mass(c, { brow: 0.86, temple: 0.86, thick: () => 0.003, strands: 22, fine: 0.001, locks: 8, deep: 0.0008, nape: -0.8, burns: -0.35, edge: 0.1 }); brows(c, 0.0055); tache(c, { w: 0.046, drop: 0.05, thick: 1.5, n: 7 }); beard(c, { len: 0.062, wide: 0.42, point: 0.45, n: 5, rows: 2, vol: 1.1 }); },
    dress: neckOnly },
  politzer: { tone: BRONZE, oval: [0.255, 1.42], name: ['ADAM POLITZER', '1835 - 1920'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.23, h: 0.1, round: true }, k: 1.0,
    o: { girth: 1.12, headScale: 1.13, head: { yaw: 8, pitch: 2 }, age: 0.45, traits: { nose: 1.12, hook: 0.35, long: 0.97, jaw: 1.05, hollow: -1.0, brow: 1.1, eyes: 1.12, smile: 0.4 } },
    hair: (c) => { mass(c, { brow: 0.5, temple: 0.6, thick: W(0.009), strands: 18, fine: 0.0013, locks: 6, deep: 0.003, sweep: 0.5, nape: -0.9, burns: -0.7 }); brows(c, 0.0042); beard(c, { len: 0.045, wide: 1.14, point: 0.08, curl: 0.006, n: 13, rows: 3, vol: 1.15, high: 0.012 }); tache(c, { w: 0.05, drop: 0.012, up: 0.7, thick: 1.1, n: 5 }); },
    dress: gent({ tie: 'bow', lapel: 0.085, front: [32, 22, 12, 12], w: 0.212, y: 0.12 }) },
  quarin: { tone: '#d9d6cf', name: ['JOSEPH VON QUARIN', '1733 - 1814'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.23, h: 0.1, round: true },
    o: { girth: 1.08, headScale: 1.13, head: { yaw: 0, pitch: -1 }, age: 0.7, traits: { nose: 1.26, hook: 0.3, long: 1.08, jaw: 1.05, chin: 1.05, hollow: -0.8, brow: 1.0, eyes: 0.8, lips: 1.1, smile: 0.1 } },
    hair: (c) => { mass(c, { brow: 0.62, temple: 0.7, thick: W(0.014), strands: 15, fine: 0.0018, locks: 6, deep: 0.003, nape: -0.95, burns: -0.2 }); for (const q of SIDES) for (const y of [0.01, -0.022]) { c.s.tube([c.H(q * 0.089, y, 0.024), c.H(q * 0.092, y, -0.03)], 0.0155, { k: 0.004 }); c.s.ring(c.H(q * 0.089, y, 0.034), 0.0085, 0.0042, [0, 0, 1], { k: 0.002 }); } c.s.tube([c.H(0, -0.06, -0.105), c.H(0, -0.13, -0.12), c.H(0, -0.2, -0.12)], [0.026, 0.028, 0.02], { k: 0.006, folds: { n: 7, amp: 0.004, twist: 1 } }); },
    dress: (c) => { gent({ tie: 'none', lapel: 0.06, front: [32, 26, 20, 18], w: 0.21, y: 0.12, notch: 0.2 })(c); c.p(() => { stock(c, { h: 0.06 }); const { s, T } = c; for (const q of SIDES) s.sheet([[T(q * 0.08, 0.615, -0.04), T(q * 0.095, 0.605, 0.02), T(q * 0.07, 0.565, 0.09)], [T(q * 0.105, 0.55, -0.04), T(q * 0.12, 0.54, 0.03), T(q * 0.085, 0.5, 0.12)]], 0.017, { k: 0.004 }); for (const y of [0.42, 0.34, 0.26]) s.tube([face(c, -0.06, y + 0.03, 0.006), face(c, 0, y, 0.012), face(c, 0.06, y + 0.03, 0.006)], 0.011, { k: 0.006 }); }); } },
  kelsen: { tone: BRONZE, name: ['HANS KELSEN', '1881 - 1973'], cut: [1.44, { x: 0.12, y: 1.5, deg: 70 }], wide: 0.15, foot: { w: 0.2, h: 0.2, m: '#c98f7e' }, k: 1.14,
    o: { girth: 1.0, headScale: 1.15, head: { yaw: -2, pitch: 1 }, age: 0.75, traits: { nose: 1.05, hook: 0.1, long: 1.0, jaw: 0.96, chin: 1.0, hollow: 0.2, brow: 1.3, frown: 0.35, lips: 1.12, smile: -0.35 } },
    hair: (c) => { wings(c, { high: 0.072, vol: 0.012, low: -0.045 }); mass(c, { brow: 0.95, temple: 0.9, thick: () => 0.003, strands: 18, fine: 0.0012, locks: 7, deep: 0.001, nape: -0.85, burns: -0.2, edge: 0.1 }); brows(c, 0.006); },
    dress: (c) => { neckOnly(c); c.p(() => { const { s, T } = c; for (const q of SIDES) s.sheet([[T(0, 0.59, -0.075), T(q * 0.068, 0.58, -0.02), T(q * 0.055, 0.545, 0.07), T(q * 0.03, 0.5, 0.11)], [T(0, 0.5, -0.1), T(q * 0.1, 0.5, -0.03), T(q * 0.09, 0.48, 0.09), T(q * 0.05, 0.44, 0.14)]], 0.018, { k: 0.008 }); }); } },
  nothnagel: { tone: '#c3bfb3', name: ['HERMANN NOTHNAGEL', '1841 - 1905'], cut: [1.12], wide: 0.225, foot: { w: 0.36, h: 0.06, m: '#c3bfb3' },
    o: { girth: 1.14, headScale: 1.14, head: { yaw: 14, pitch: 4 }, age: 0.55, traits: { nose: 1.06, long: 1.0, jaw: 1.05, brow: 1.35, frown: 0.7, eyes: 0.85, hollow: 0.05 } },
    hair: (c) => { mass(c, { brow: 0.6, temple: 0.7, thick: (t) => 0.006 + 0.012 * Math.exp(-(((t - 70) / 25) ** 2)), strands: 19, fine: 0.0014, locks: 6, deep: 0.003, sweep: 0.3, nape: -0.85, burns: -0.6 }); brows(c, 0.0052); beard(c, { len: 0.1, wide: 1.05, point: 0.35, curl: 0.009, n: 12, rows: 4, vol: 1.15, high: 0.01 }); tache(c, { w: 0.056, drop: 0.02, up: 0.5, thick: 1.35, n: 6 }); },
    dress: gent({ tie: 'none', lapel: 0.11, front: [36, 26, 14, 10], w: 0.222, y: 0.06, notch: 0.36 }) },
  radon: { tone: BLACK, name: ['JOHANN RADON', '1887 - 1956'], cut: [1.24, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.26, h: 0.1 }, k: 1.04,
    o: { girth: 1.05, headScale: 1.13, head: { yaw: -6, pitch: 0 }, age: 0.45, traits: { nose: 1.14, hook: 0.45, long: 1.0, jaw: 1.02, chin: 1.08, hollow: 0.05, brow: 1.2, eyes: 0.95 } },
    hair: (c) => { mass(c, { brow: 0.74, temple: 0.8, thick: W(0.009), strands: 16, fine: 0.0015, locks: 6, deep: 0.003, sweep: 0.1, wave: 0.5, nape: -0.9, burns: -0.4 }); brows(c, 0.0045); tache(c, { w: 0.03, drop: 0.012, thick: 1.0, n: 6 }); },
    dress: gent({ tie: 'long', low: 0.33, lapel: 0.085, front: [34, 26, 14, 10], w: 0.21, y: 0.16 }) },
  rokitansky: { tone: CREAM, oval: [0.262, 1.41], name: ['CARL VON ROKITANSKY', '1804 - 1878'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.25, h: 0.1, round: true },
    o: { girth: 1.12, headScale: 1.16, head: { yaw: 0, pitch: -1 }, age: 0.9, traits: { nose: 1.08, long: 1.0, jaw: 1.18, chin: 1.0, hollow: -0.9, brow: 1.35, lips: 0.7, smile: -0.5, eyes: 0.95 } },
    hair: (c) => { mass(c, { brow: 0.84, temple: 0.86, thick: W(0.006), strands: 20, fine: 0.0014, locks: 7, deep: 0.002, nape: -0.9, burns: -0.7, edge: 0.12 }); wings(c, { high: 0.06, vol: 0.012, low: -0.02 }); brows(c, 0.0062);
      for (const q of SIDES) for (let i = 0; i < 9; i++) { const e = i / 8, x = 0.078 - 0.034 * e, y = -0.04 - 0.05 * e, z = 0.02 + 0.045 * e; c.s.tube(spline([c.H(q * x, y + 0.02, z), c.H(q * (x + 0.002), y - 0.004, z + 0.005), c.H(q * (x - 0.009 + 0.004 * Math.sin(i * 2)), y - 0.022, z + 0.002)], 3), [0.0075, 0.009, 0.0085, 0.008, 0.007, 0.005, 0.003], { k: 0.0025 }); } },
    dress: gent({ tie: 'bow', lapel: 0.105, front: [38, 30, 20, 16], w: 0.222, y: 0.08, notch: 0.4, amp: 0.018 }) },
  sonnenfels: { tone: CREAM, oval: [0.25, 1.4], name: ['JOSEPH VON SONNENFELS', '1732 - 1817'], cut: [1.19, { x: 0.235, y: 1.43, deg: 64 }], wide: 0.26, foot: { w: 0.24, h: 0.11, round: true },
    o: { girth: 0.98, headScale: 1.12, neck: 0.015, head: { yaw: -28, pitch: -10, tilt: 4 }, age: 0.25, traits: { nose: 1.04, long: 1.02, jaw: 1.0, chin: 1.12, hollow: -0.8, brow: 1.05, lips: 1.05, smile: 0.1 } },
    hair: (c) => { mass(c, { brow: 0.6, temple: 0.68, thick: W(0.02), strands: 13, fine: 0.002, locks: 5, deep: 0.005, sweep: 0.15, wave: 0.8, nape: -0.95, burns: -0.4 }); fall(c, { low: -0.115, out: 0.014, curl: 0.008, wave: 0.008, seed: 4 }); },
    dress: (c) => { neckOnly(c); c.s.ell(c.T(0, 0.36, -0.06), [0.23, 0.22, 0.14], { k: 0.03 }); swathe(c, { drop: 0.02, folds: 6, amp: 0.055, seed: 4 }); swathe(c, { drop: -0.05, folds: 5, amp: 0.05, seed: 8 }); } },
  tandler: { tone: '#b0776a', fill: true, name: ['JULIUS TANDLER', '1869 - 1936'], cut: [1.12], wide: 0.215, foot: { w: 0.36, h: 0.05, m: '#b0776a' }, ink: '#4a2a24',
    o: { girth: 1.08, headScale: 1.14, head: { yaw: 0, pitch: 3 }, age: 0.75, traits: { nose: 1.02, hook: 0.1, long: 0.98, jaw: 1.04, chin: 1.0, hollow: 0.0, brow: 1.5, frown: 0.4, eyes: 0.85 } },
    hair: (c) => { mass(c, { brow: 0.84, temple: 0.85, thick: W(0.007), strands: 16, fine: 0.0016, locks: 5, deep: 0.004, wave: 1.2, nape: -0.97, burns: -0.4, edge: 0.12 }); wings(c, { high: 0.05, vol: 0.015, low: -0.06 }); brows(c, 0.007); tache(c, { w: 0.05, drop: 0.034, thick: 1.5, n: 7 }); },
    dress: (c) => { gent({ tie: 'bow', plain: true, lapel: 0.12, front: [38, 30, 22, 18], w: 0.21, y: 0.02, notch: 0.15 })(c); const L = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => [0.45, 0.38, 0.3, 0.22, 0.14].map((y) => face(c, i * 0.021, y, 0.0))); c.s.detail(() => { for (const l of L) c.s.tube(spline(l, 4), 0.0092, { k: 0.002 }); }, 0.0052 * c.s.scale, 0.8); } },
};
void patch; void drape;

const ABOUT: Record<string, [string, string, string, string]> = { // name, sculptor, year of the monument, line
  billroth: ['Theodor Billroth', 'Caspar von Zumbusch', '1897', 'Surgeon; the first to remove a stomach cancer with success, and a friend of Brahms.'],
  freud: ['Sigmund Freud', 'Paul Königsberger', '1955', 'Founder of psychoanalysis.'], swieten: ['Gerard van Swieten', 'Franz Xaver Messerschmidt', '1929', 'Physician to Maria Theresia, who reformed the faculty of medicine.'],
  schroedinger: ['Erwin Schrödinger', 'Ferdinand Welz', '1984', 'Physicist; found the wave equation of quantum mechanics.'], ingenhousz: ['Johannes Ingen-Housz', 'Franz Seifert', '1905', 'Physician; discovered how plants live on light.'],
  popper: ['Karl Popper', 'Christine Pillhofer', '2002', 'Philosopher of science and of the open society.'], doppler: ['Christian Doppler', 'Georg Leisek', '1901', 'Physicist, after whom the Doppler effect is named.'], skoda: ['Josef von Škoda', 'Carl Kundmann', '1898', 'Physician; taught medicine to listen to heart and lungs.'],
  hyrtl: ['Joseph Hyrtl', 'Johann Kalmsteiner', '1889', 'Anatomist.'], masaryk: ['Tomáš Garrigue Masaryk', 'Vincenc Makovský', '1996', 'Philosopher; first president of Czechoslovakia.'], politzer: ['Adam Politzer', 'József Kampfl', '1983', 'Founder of the first clinic for ear diseases.'],
  quarin: ['Joseph von Quarin', 'Johann Martin Fischer', '1889', 'Physician; first director of the General Hospital.'], kelsen: ['Hans Kelsen', 'Ferdinand Welz', '1984', 'Jurist; author of the Austrian constitution of 1920.'], nothnagel: ['Hermann Nothnagel', 'Richard Kauffungen', '1910', 'Physician.'], radon: ['Johann Radon', 'Ferdinand Welz', '1987', 'Mathematician; his transform made computer tomography possible.'],
  rokitansky: ['Carl von Rokitansky', 'Alexius von Swoboda', '1898', 'Founder of modern pathological anatomy in Vienna.'], sonnenfels: ['Joseph von Sonnenfels', 'Alois Düll', '1891', 'Man of the Enlightenment, who fought for the end of torture in Austria.'],
  tandler: ['Julius Tandler', 'Josef Riedl', '1956', 'Anatomist, who built the social welfare of Red Vienna.'],
};
const SPOTS = Object.keys(PLACES).filter((k) => k.startsWith('bust-'));
export default Object.entries(LOOKS).map(([id, look], i): Work => {
  const [x, z, y, yaw] = PLACES[SPOTS[i]], [name, artist, year, about] = ABOUT[id];
  return { id: `uni-${id}`, name, place: 'University, arcaded court', artist, year, about, photo: `uni-${id}`, series: 'Arcades of the University', fixed: true, x, z, y, facing: bearing(yaw), build: bust(look) };
});
