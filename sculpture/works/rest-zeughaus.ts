import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, leaf, plate, scroll } from '../ornament.ts';
import { letter } from '../letters.ts';
import { D2R, SIDES, TAU, turnTo, type Side, type V2 } from './park-lib.ts';
import { crisp, figure, headOf, skirt, strand, sweep as pulls, type Fig } from './museum-lib.ts';
import { throwOver as over } from './rest-lib.ts';
import { catFace, catPaw, mane } from './rest-tiere.ts';

/** Attic of the citizens' armoury (workshop of Lorenzo Mattielli, 1732), in the white and gold of the last restoration; the forms from close photographs taken before it. */
const W = '#f1eee6', G = '#dba92c', IRON = '#2c2e30';
/** cloth given by the lines it falls along: folds run with them */
const throwOver = (s: Sculpt, cols: V3[][], o: Parameters<typeof over>[2], cell: number) => over(s, cols[0].map((_, i) => cols.map((c) => c[i])), o, cell);
/** `fn` in a frame at p whose y runs along d */
const along = (s: Sculpt, p: V3, d: V3, fn: () => void, face: V3 = [0, 0, 1]) => { const t = turnTo(d, face); s.at({ pos: p, rx: t.rx, ry: t.ry, rz: t.rz }, fn); };
const swell = (s: Sculpt, prof: V2[], m?: string, o: Record<string, unknown> = {}) => s.tube(prof.map(([, y]): V3 => [0, y, 0]), prof.map(([r]) => r), { m, k: 0.004, ...o });

/** arrow or spear head, barbed when `b`, from y */
const point = (s: Sculpt, y: number, l: number, w: number, b = 0) => plate(s, [[0, y + l], [-w, y + b], [-w * 0.3, y + b * 0.4 + 0.015], [-0.012, y], [0.012, y], [w * 0.3, y + b * 0.4 + 0.015], [w, y + b]], -0.012, 0.012, { m: G, front: null, far: true });
/** round shield in a scrolled frame, as the end of a staff */
function cartouche(s: Sculpt, r: number) {
  s.ell([0, r, 0], [r * 0.8, r * 0.84, 0.03], { k: 0.004 });
  s.tube(Array.from({ length: 25 }, (_, i): V3 => [Math.sin((i / 24) * TAU) * r * 0.86, r + Math.cos((i / 24) * TAU) * r * 0.9, 0.012]), 0.016, { m: G, k: 0.003 });
  for (const e of SIDES) { s.tube(spline([[e * r * 0.3, -0.03, 0], [e * r * 0.95, 0.0, 0.01], [e * r * 1.15, r * 0.6, 0], [e * r * 0.95, r * 1.0, 0]], 4), 0.022, { k: 0.006 }); s.ball([e * r * 0.35, -0.03, 0.01], 0.03, { k: 0.006 }); s.tube(spline([[e * r * 0.2, r * 1.95, 0], [e * r * 0.75, r * 1.8, 0.02], [e * r * 1.0, r * 1.45, 0]], 4), 0.02, { k: 0.006 }); }
  s.ell([0, r * 2.02, 0.01], [0.035, 0.045, 0.03], { m: G, k: 0.006 });
}
/** long carved shield leaning outwards against the armour on the side e */
function pavise(s: Sculpt, e: Side, oval: boolean) {
  s.at({ pos: [e * 0.565, 0.0, 0.1], rz: e * 32 }, () => s.at({ ry: e * 90 }, () => {
    const w = 0.2, h = 0.76, P: V2[] = oval
      ? Array.from({ length: 30 }, (_, i): V2 => { const a = (i / 30) * TAU, y = Math.cos(a); return [Math.sin(a) * w * (1 - 0.12 * y), h / 2 - 0.02 - (y * h) / 2]; }).reverse()
      : [[-w, 0], [-w * 1.02, h * 0.5], [-w * 0.94, h * 0.86], [-w * 0.6, h * 0.96], [0, h], [w * 0.6, h * 0.96], [w * 0.94, h * 0.86], [w * 1.02, h * 0.5], [w, 0]];
    plate(s, P, -0.03, 0.022, { front: null, far: true });
    const C = (k: number): V3[] => [...P, P[0]].map(([x, y]): V3 => [x * k, h / 2 - 0.02 + (y - h / 2 + 0.02) * k, 0.024]);
    cable(s, C(0.93), 0.014, { front: null, n: 6 }); cable(s, C(0.74), 0.007, { front: null, n: 5 });
    // foliage running up the middle and round the rim
    for (let i = 0; i < 5; i++) for (const q of SIDES) scroll(s, [q * 0.055, 0.12 + i * 0.125, 0.02], [1, 0, 0], [0, 1, 0], 0.042, i % 2 ? q : -q, { w: 0.014, turns: 1.2 });
    for (let i = 0; i < 6; i++) for (const q of SIDES) leaf(s, [q * 0.012, 0.07 + i * 0.105, 0.024], [q * 0.8, 0.7, 0], [0, 0, 1], 0.1, 0.045, { lift: 0.02 });
    for (let i = 0; i < 9; i++) for (const q of SIDES) { const y = 0.07 + i * 0.075, k = oval ? Math.sqrt(Math.max(0, 1 - ((y - h / 2) / (h / 2)) ** 2)) : 1; if (k > 0.35) leaf(s, [q * w * k * 0.83, y, 0.024], [q * 0.3, 0.9, 0], [0, 0, 1], 0.06, 0.03, { lift: 0.012 }); }
  }));
}
/** empty muscle cuirass standing on its skirt, y from the plinth */
function cuirass(s: Sculpt, q: number, dress: (c: Fig) => void, arms: [V3, V3]) {
  const later: (() => void)[] = [];
  s.at({ pos: [0, -0.665, -0.01], scale: 1.13 }, () => { figure(s, q, { dress: 'nude', muscle: 1.55, girth: 1.12, hair: 'none', head: {}, handL: arms[0], elbowL: [0.6, 0.6, -0.4], handR: arms[1], elbowR: [-0.6, 0.6, -0.4] }, (c) => {
    const { j, T, F } = c;
    for (const [S, E, H] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]] as [V3, V3, V3][]) {
      const d = norm(sub(E, S)), at = (t: number) => add(S, mul(d, t));
      s.limb(at(0.0), at(0.225), 0.078, 0.082, { k: 0.03 });
      s.tube([at(0.09), at(0.36)], [0.06, 0.075], { cut: true, k: 0.003 }); s.tube([at(0.36), H, add(H, mul(norm(sub(H, E)), 0.22))], [0.085, 0.1, 0.12], { cut: true, k: 0.003 });
    }
    // the beaten muscles: a broad trunk, its breast and belly drawn by grooves
    s.ell(T(0, 0.15, 0.014), [0.168, 0.19, 0.132], { k: 0.05 }); s.ell(T(0, 0.0, 0.012), [0.172, 0.12, 0.142], { k: 0.03 }); s.ell(T(0, 0.35, 0.0), [0.19, 0.15, 0.138], { k: 0.05 });
    for (const e of SIDES) { s.ell(F(e * 0.082, 0.375, -0.042), [0.1, 0.075, 0.056], { k: 0.03 }); s.ell(F(e * 0.04, 0.11, -0.034), [0.045, 0.05, 0.042], { k: 0.03 }); }
    const cutLine = (p: V3[], w = 0.0095, k = 0.016) => { const l = spline(p, 3); s.tube(l, l.map((_, i) => w * (0.4 + 0.6 * Math.sin((i / (l.length - 1)) * Math.PI))), { cut: true, k }); };
    cutLine([F(0, 0.44, 0.003), F(0, 0.36, 0.003), F(0, 0.2, 0.003), F(0, 0.05, 0.003)], 0.012);
    for (const e of SIDES) {
      cutLine([F(e * 0.004, 0.33, 0.002), F(e * 0.045, 0.3, 0.002), F(e * 0.1, 0.3, 0.002), F(e * 0.15, 0.34, 0.002)], 0.012);
      cutLine([F(e * 0.085, 0.29, 0.002), F(e * 0.092, 0.2, 0.002), F(e * 0.08, 0.1, 0.002), F(e * 0.045, 0.03, 0.002)], 0.011);
      for (const y of [0.245, 0.185, 0.125]) cutLine([F(e * 0.004, y - 0.006, 0.002), F(e * 0.045, y - 0.002, 0.002), F(e * 0.085, y + 0.012, 0.002)], 0.0095);
      for (let i = 0; i < 4; i++) cutLine([F(e * 0.1, 0.265 - i * 0.045, 0.002), F(e * 0.125, 0.28 - i * 0.045, 0.002), F(e * 0.152, 0.3 - i * 0.045, 0.002)], 0.009);
    }
    s.ball(F(0, 0.085, 0.003), 0.011, { cut: true, k: 0.008 });
    s.ball(add(j.head, [0, 0.0, 0]), 0.19, { cut: true, k: 0.004 });
    s.slab([0, 0.14, 0], [1.2, 0.98, 1.2], 0, { cut: true, k: 0.004 });
    for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]] as [V3, V3][]) { const d = norm(sub(E, S)); later.push(() => s.detail(() => { for (const [t, R, w] of [[0.24, 0.077, 0.017], [0.2, 0.083, 0.011], [0.16, 0.084, 0.012], [0.115, 0.084, 0.013]]) s.ring(add(S, mul(d, t)), R, w, d, { k: 0.004 }); }, 0.0085 * s.scale, 0.8)); }
    // rims at the neck and the hips, plates on the shoulders
    crisp(s, 0.012, () => {
      strand(s, [T(-0.1, 0.55, -0.02), F(-0.07, 0.49, 0.006), F(0, 0.455, 0.008), F(0.07, 0.49, 0.006), T(0.1, 0.55, -0.02)], 0.013, { k: 0.004 });
      for (const y of [0.035, 0.0]) s.tube(Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.178, y - 0.07 * Math.max(0, Math.cos(a)) ** 2, Math.cos(a) * 0.148 + 0.012); }), y ? 0.011 : 0.022, { k: 0.004 });
    });
    dress(c);
  }); for (const f of later) f(); });
}
/** strip of the skirt hanging about the bearing a: a sheet with ribs like a feather */
function tab(s: Sculpt, a: number, w: number, y0: number, y1: number, o: { ribs?: number; r0?: number; r1?: number; tip?: number; lift?: number; twist?: number } = {}) {
  const { ribs = 5, r0 = 0.2, r1 = 0.3, tip = 0.35, lift = 0, twist = 0 } = o;
  const at = (u: number, t: number, d = 0): V3 => { const n = t > 0.7 ? 1 - tip * ((t - 0.7) / 0.3) ** 2 : 0.86 + 0.14 * (t / 0.7), b = a + (u * w * n) / 0.24 + twist * t, r = r0 + (r1 - r0) * t + lift * Math.sin(t * 3) + d - 0.012 * u * u; return [Math.sin(b) * r, y0 + (y1 - y0) * t, Math.cos(b) * r * 0.8]; };
  s.sheet([-1, -0.5, 0, 0.5, 1].map((u) => [0, 0.25, 0.5, 0.75, 0.9, 1].map((t) => at(u, t))), 0.024, { k: 0.004 });
  s.tube([0, 0.3, 0.6, 0.92].map((t) => at(0, t, 0.014)), 0.009, { k: 0.005 });
  for (let i = 0; i < ribs; i++) for (const e of SIDES) { const t = 0.12 + (i / ribs) * 0.72; s.tube([at(e * 0.08, t + 0.05, 0.013), at(e * 0.45, t + 0.02, 0.015), at(e * 0.88, t + 0.07, 0.01)], [0.011, 0.016, 0.009], { k: 0.005 }); }
}
const K = 1.9;
function trophy(s: Sculpt, right: boolean) {
  s.tone = W; s.nearTris = 32000; s.farTris = 1200;
  s.stack([{ w: 2.1, d: 1.15, h: 0.08 }], 0);
  s.at({ pos: [0, 0.08, 0], scale: K }, () => {
    const D = (fn: () => void, c = 0.0095) => s.detail(fn, c * K, 0.8);
    cuirass(s, 0.0115 * K, ({ F, T, j }) => {
      if (!right) {
        // baldric over the right shoulder
        s.sheet([-1, 0, 1].map((e) => Array.from({ length: 13 }, (_, i): V3 => { const t = i / 12; return F(-0.115 + 0.265 * t + e * 0.013, 0.48 - 0.43 * t + e * 0.011, 0.007); })), 0.016, { k: 0.003 });
        for (const e of SIDES) for (let i = 0; i < 4; i++) { const S = e > 0 ? j.shoulderL : j.shoulderR; s.slab(add(S, [e * (-0.085 + i * 0.026), 0.082 - i * 0.006, 0.035]), [0.021, 0.016, 0.09], 0.005, { k: 0.003, rx: 28 }); }
        for (const x of [-0.03, 0, 0.03]) s.ball(F(x, 0.415 - Math.abs(x) * 0.2, 0.004), 0.013, { k: 0.004 });
      } else {
        for (const e of SIDES) { const S = e > 0 ? j.shoulderL : j.shoulderR; for (let i = 0; i < 9; i++) s.ell(add(S, [e * (-0.05 + 0.034 * (i % 3)), 0.07 - 0.03 * Math.floor(i / 3), 0.03 + 0.028 * Math.floor(i / 3)]), [0.016, 0.014, 0.014], { k: 0.005 }); scroll(s, F(e * 0.06, 0.445, 0.012), [1, 0, 0], [0, 1, 0], 0.035, e, { w: 0.014, turns: 1.1 }); }
        // cloak drawn round the left arm hole
        strand(s, [F(0.1, 0.48, 0.0), F(0.13, 0.36, 0.004), F(0.145, 0.2, 0.002), T(0.17, 0.08, 0.08)], [0.012, 0.016, 0.014, 0.01], { k: 0.01 });
        for (let i = 0; i < 9; i++) scroll(s, T((i - 4) * 0.032, -0.062 + Math.abs(i - 4) * 0.012, 0.166 - Math.abs(i - 4) * 0.008), [1, 0, 0], [0, 1, 0], 0.014, i % 2 ? 1 : -1, { w: 0.008, turns: 1 });
      }
    }, right ? [[0.5, 0.95, 0.2], [-0.5, 0.98, 0.26]] : [[0.36, 0.85, 0.12], [-0.42, 0.88, 0.2]]);
    // skirt: pleats of the tunic below, feathered lappets over them
    s.detail(() => {
      const hp = (y: number, r: number): V3[] => Array.from({ length: 13 }, (_, i): V3 => { const a = (-165 + (i * 330) / 12) * D2R; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.8 + 0.01]; });
      drape(s, [hp(0.37, 0.18), hp(0.22, 0.225), hp(0.0, right ? 0.3 : 0.27)], { closed: true, folds: right ? 13 : 9, amp: right ? 0.034 : 0.02, top: 0.35, seed: right ? 5 : 2, thick: 0.03, k: 0.006 });
      if (right) { for (let i = -5; i <= 5; i++) tab(s, i * 0.43 + 0.1, 0.05, 0.375 - (Math.abs(i) < 2 ? 0.045 : 0), 0.13 + 0.03 * Math.abs(Math.sin(i * 2)), { ribs: 4, r0: 0.185, r1: 0.285, tip: 0.12, lift: 0.01, twist: 0.05 * Math.sin(i * 3) }); }
      else for (const [a, w, y1, r1, tw] of [[-2.2, 0.075, 0.05, 0.31, -0.1], [2.2, 0.075, 0.05, 0.31, 0.1], [0.0, 0.026, 0.035, 0.31, 0], [-0.27, 0.026, 0.015, 0.29, -0.06], [0.26, 0.027, 0.015, 0.29, 0.06], [-1.45, 0.072, 0.04, 0.33, -0.1], [1.5, 0.07, 0.04, 0.33, 0.1], [-0.72, 0.1, 0.015, 0.36, -0.14], [0.7, 0.1, 0.015, 0.36, 0.16]]) tab(s, a, w, 0.385 - 0.05 * Math.cos(a), y1, { ribs: w > 0.05 ? 6 : 0, r1, twist: tw, lift: 0.012 });
    }, 0.0125 * K, 0.8);
    s.nearOnly(() => { for (const e of SIDES) pavise(s, e, !right && e < 0); });
    for (const e of SIDES) s.at({ pos: [e * 0.38, 0.27, 0.1], rz: e * 32 }, () => s.slab([0, 0, 0], [0.05, 0.6, 0.3], 0.01, {}));
    // post in the neck and the helmet on it
    D(() => {
      s.tube([[0, 0.84, -0.01], [0, 0.98, 0], [0, 1.1, 0], [0, 1.29, 0]], right ? [0.085, 0.064, 0.07, 0.1] : [0.095, 0.074, 0.078, 0.085], { k: 0.02, bump: { size: 0.05, amp: 0.002 } });
    }, 0.013);
    s.at({ pos: [0, 0.075, -0.01], scale: 1.0 }, () => D(() => { right ? dragon(s) : morion(s); }, 0.007));
    right ? armsRight(s, D) : armsLeft(s, D);
  });
}
/** ridged helmet with a peak, a socket and three curling feathers */
function morion(s: Sculpt) {
  const A: V3 = [0, 1.335, -0.02], rim = (a: number, k = 1): V3 => [Math.sin(a) * 0.145 * k, 1.125 + 0.03 * Math.cos(a), Math.cos(a) * 0.165 * k];
  s.tube([[0, 1.1, 0], [0, 1.18, -0.005], [0, 1.26, -0.012], A], [0.145, 0.14, 0.095, 0.03], { k: 0.01, squash: [[0, 0, 1], 1.12] });
  s.tube([[0, 0.9, 0.02], [0, 1.05, 0.02], [0, 1.13, 0.0]], [0.11, 0.115, 0.1], { cut: true, k: 0.004 });
  // nape guard
  s.sheet([-1, -0.5, 0, 0.5, 1].map((u) => [0, 0.5, 1].map((t): V3 => { const a = Math.PI + u * 1.1; return [Math.sin(a) * (0.145 + 0.02 * t * t), 1.12 - 0.17 * t * (1 - 0.35 * u * u), Math.cos(a) * (0.16 + 0.035 * t * t)]; })), 0.018, { k: 0.008 });
  s.tube(spline([[0, 1.15, 0.185], [0, 1.23, 0.15], [0, 1.31, 0.07], A, [0, 1.3, -0.1], [0, 1.18, -0.17]], 4), 0.015, { k: 0.008 });
  for (const e of SIDES) for (let i = 1; i < 5; i++) { const b = rim(e * i * 0.52, 0.99); strand(s, [b, [b[0] * 0.86, 1.21, b[2] * 0.86 - 0.01], lerp([b[0] * 0.45, 1.29, b[2] * 0.45 - 0.01], A, 0.2)], [0.008, 0.013, 0.006], { k: 0.008 }); }
  // peak, turned up at the sides into volutes
  s.sheet([0, 0.5, 1].map((t) => [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((u): V3 => { const a = u * 1.5; return [Math.sin(a) * (0.14 + 0.055 * t), 1.13 + 0.035 * Math.cos(a) - 0.035 * t + 0.02 * t * Math.abs(u) + 0.012 * Math.cos(u * 9) * t, Math.cos(a) * (0.155 + 0.085 * t) + 0.005]; })), 0.02, { k: 0.008 });
  for (const e of SIDES) { s.tube(Array.from({ length: 12 }, (_, i): V3 => { const g = i * 0.55, r = 0.036 * (1 - i / 16); return [e * (0.17 + Math.cos(g) * r * 0.7), 1.09 + Math.sin(g) * r, 0.02 + Math.cos(g) * r]; }), 0.014, { k: 0.004 }); }
  s.sheet([-1, 0, 1].map((u) => [0, 0.5, 1].map((t): V3 => [-0.135 + 0.018 * t, 1.09 - 0.19 * t, 0.07 + u * 0.045 * (1 - 0.55 * t * t) + 0.02 * t])), 0.017, { k: 0.006 });
  s.slab([0, 1.37, -0.02], [0.06, 0.085, 0.06], 0.004, { k: 0.004 }); s.slab([0, 1.415, -0.02], [0.074, 0.016, 0.074], 0.004, { k: 0.003 });
  for (const [x, z, h, c] of [[-1, 0.2, 0.1, 0.1], [1, 0.1, 0.13, 0.1], [0.1, 1, 0.12, 0.09], [0, -1, 0.12, 0.1]]) { const d = (a: number, y: number): V3 => [x * a, 1.41 + y, -0.02 + z * a]; for (const q of [-1, 0, 1]) { const w: V3 = [z * q * 0.018, 0, -x * q * 0.018]; strand(s, [d(0.0, 0), add(d(0.02, h * 0.6), w), add(d(c * 0.6, h), mul(w, 1.6)), add(d(c * 1.1, h * 0.95), mul(w, 1.5)), add(d(c * 1.15, h * 0.62), w), d(c * 0.85, h * 0.55)], [0.012, 0.02, 0.026, 0.024, 0.018, 0.01], { k: 0.007 }); } }
}
/** helmet beaten into the mask of a beast, feathered cheek pieces, a bird with raised wings on it */
function dragon(s: Sculpt) {
  s.tube([[0, 1.12, 0], [0, 1.2, -0.005], [0, 1.27, -0.01], [0, 1.315, -0.01]], [0.15, 0.148, 0.115, 0.06], { k: 0.01, squash: [[0, 0, 1], 1.1] });
  s.tube([[0, 0.9, 0.03], [0, 1.06, 0.03], [0, 1.15, 0.0]], [0.125, 0.13, 0.105], { cut: true, k: 0.004 });
  s.sheet([-1, -0.5, 0, 0.5, 1].map((u) => [0, 0.5, 1].map((t): V3 => { const a = Math.PI + u * 1.25; return [Math.sin(a) * (0.15 + 0.012 * t), 1.13 - 0.2 * t * (1 - 0.3 * u * u), Math.cos(a) * (0.165 + 0.015 * t)]; })), 0.018, { k: 0.008 });
  // upper lip and brows of the mask as a wavy peak, bosses and locks above it
  s.tube(Array.from({ length: 25 }, (_, i): V3 => { const u = i / 12 - 1, a = u * 1.75; return [Math.sin(a) * 0.182, 1.12 + 0.045 * Math.cos(a) + 0.013 * Math.cos(u * 13), Math.cos(a) * 0.205]; }), 0.026, { k: 0.01, squash: [[0, 1, 0], 0.75] });
  for (const e of SIDES) { s.ell([e * 0.06, 1.215, 0.15], [0.034, 0.024, 0.03], { k: 0.008 }); s.ball([e * 0.06, 1.2, 0.172], 0.014, { k: 0.003 }); strand(s, [[e * 0.02, 1.225, 0.17], [e * 0.07, 1.25, 0.15], [e * 0.12, 1.225, 0.1]], [0.012, 0.018, 0.01], { k: 0.006 }); for (let i = 0; i < 6; i++) { const a = e * (0.5 + i * 0.34), y = 1.24 - 0.01 * i; strand(s, [[Math.sin(a) * 0.12, y + 0.03, Math.cos(a) * 0.135], [Math.sin(a) * 0.158, y, Math.cos(a) * 0.17], [Math.sin(a + e * 0.15) * 0.165, y - 0.05, Math.cos(a + e * 0.15) * 0.178]], [0.014, 0.02, 0.01], { k: 0.007 }); } s.ball([e * 0.19, 1.11, -0.02], 0.026, { k: 0.008 }); }
  s.ell([0, 1.2, 0.185], [0.034, 0.024, 0.035], { k: 0.01 }); for (const e of SIDES) s.ball([e * 0.014, 1.195, 0.215], 0.007, { cut: true, k: 0.004 });
  for (let i = 0; i < 7; i++) s.ell([Math.sin(i * 0.9) * 0.075, 1.3, Math.cos(i * 0.9) * 0.08], [0.03, 0.02, 0.03], { k: 0.008 });
  for (const e of SIDES) for (let i = 0; i < 5; i++) { const y = 1.09 - i * 0.03; strand(s, [[e * 0.15, y + 0.02, 0.05 - i * 0.004], [e * 0.145, y - 0.04, 0.09], [e * (0.12 - i * 0.004), y - 0.085, 0.125 - i * 0.004]], [0.014, 0.02, 0.006], { k: 0.006, squash: [[1, 0, 0], 0.6] }); }
  // bird
  const B: V3 = [0, 1.385, 0.0];
  s.tube(spline([[0, 1.31, -0.02], B, [0, 1.42, 0.015], [0.004, 1.47, 0.005], [0.012, 1.51, 0.01]], 4), [0.03, 0.036, 0.04, 0.044, 0.043, 0.04, 0.035, 0.028, 0.022, 0.018, 0.015, 0.013, 0.013, 0.014, 0.017, 0.017, 0.015], { k: 0.006 }); s.tube([[0.012, 1.51, 0.02], [0.012, 1.5, 0.05]], [0.012, 0.004], { k: 0.004 });
  for (const e of SIDES) { s.tube([[e * 0.02, 1.33, 0.03], [e * 0.022, 1.305, 0.05]], 0.012, { k: 0.005 }); for (let i = 0; i < 6; i++) { const t = i / 5; strand(s, [[e * 0.03, 1.4, -0.01], [e * (0.075 + 0.035 * t), 1.435 - 0.008 * i, -0.018], [e * (0.19 - 0.075 * (1 - t) * 0.4 - 0.05 * t), 1.455 - 0.075 * t, -0.03]], [0.014, 0.016, 0.006], { k: 0.004 }); } }
}
function armsLeft(s: Sculpt, D: (fn: () => void, c?: number) => void) {
  D(() => {
    // vexillum: pole, crossbar, crescent
    s.tube([[-0.18, 0.2, -0.2], [-0.33, 1.05, -0.16]], 0.013, { k: 0.003 }); s.tube([[-0.45, 0.97, -0.14], [-0.2, 0.99, -0.14]], 0.02, { k: 0.003 }); for (const x of [-0.46, -0.2]) s.ball([x, 0.98, -0.14], 0.03, { k: 0.003 });
    s.ball([-0.34, 1.05, -0.15], 0.028, { k: 0.004 }); s.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = (-105 + i * 21) * D2R; return [-0.36 + Math.sin(a) * 0.032, 1.115 - Math.cos(a) * 0.032, -0.15]; }), Array.from({ length: 11 }, (_, i) => 0.003 + 0.009 * Math.sin((i / 10) * Math.PI)), { m: G, k: 0.002 });
    // halberd with a crescent below the gilded point
    along(s, [-0.2, 0.32, -0.12], [-0.68, 0.62, 0.05], () => { swell(s, [[0.022, 0], [0.022, 0.34], [0.03, 0.36], [0.022, 0.38], [0.02, 0.44]]); s.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = (-80 + i * 16) * D2R; return [Math.sin(a) * 0.1, 0.5 - Math.cos(a) * 0.1, 0]; }), Array.from({ length: 11 }, (_, i) => 0.006 + 0.018 * Math.sin((i / 10) * Math.PI)), { k: 0.003, squash: [[0, 0, 1], 0.6] }); });
    // broad axe behind the shield
    s.at({ pos: [-0.42, 0.42, -0.12], rz: 35 }, () => { s.slab([0, 0, 0], [0.13, 0.17, 0.05], 0.008, { k: 0.004 }); s.slab([-0.08, 0, 0], [0.05, 0.22, 0.03], 0.006, { k: 0.01 }); });
    // mace with a ribbed, gilded head
    along(s, [-0.45, 0.02, -0.05], [-0.9, 0.38, 0.1], () => { swell(s, [[0.034, 0], [0.034, 0.13], [0.05, 0.145], [0.05, 0.165], [0.036, 0.18]]); swell(s, [[0.04, 0.18], [0.07, 0.23], [0.066, 0.29], [0.02, 0.34]], undefined, { folds: { n: 9, amp: 0.009 } }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.tube([0.19, 0.23, 0.29, 0.335].map((y, k): V3 => [Math.sin(a) * [0.045, 0.076, 0.072, 0.025][k], y, Math.cos(a) * [0.045, 0.076, 0.072, 0.025][k]]), 0.009, { m: G, k: 0.002 }); } s.ell([0, 0.36, 0], [0.02, 0.035, 0.02], { m: G, k: 0.004 }); });
    // rods with the gilded axe
    along(s, [0.18, 0.72, -0.12], [0.96, 0.3, 0.02], () => { for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, r = i ? 0.042 : 0; s.tube([[Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * r, 0.36, Math.cos(a) * r]], 0.021, { k: 0.002 }); } for (const y of [0.17, 0.27]) s.ring([0, y, 0], 0.062, 0.014, [0, 1, 0], { k: 0.003 }); s.tube([[0, 0.3, 0], [0, 0.52, 0]], 0.026, { k: 0.003 }); });
    along(s, [0.26, 0.6, -0.14], [0.15, 1, 0], () => swell(s, [[0.02, 0], [0.02, 0.32], [0.034, 0.345], [0.018, 0.365], [0.034, 0.395], [0.02, 0.42]]));
    along(s, [0.42, 0.66, -0.1], [0.45, -0.9, 0], () => swell(s, [[0.018, 0], [0.034, 0.05], [0.02, 0.07], [0.036, 0.1], [0.018, 0.13]]));
    // cartouche, halberd and spear behind the right shield
    along(s, [0.42, 0.42, -0.1], [0.55, 0.8, 0], () => cartouche(s, 0.105));
    along(s, [0.36, 0.08, -0.08], [0.88, 0.42, 0], () => { swell(s, [[0.02, 0], [0.02, 0.3], [0.036, 0.32], [0.022, 0.35]]); s.tube([[0, 0.34, 0], [0, 0.4, 0], [0, 0.46, 0]], [0.034, 0.055, 0.03], { m: G, k: 0.003, folds: { n: 7, amp: 0.008 } }); });
  }, 0.0095);
  along(s, [-0.2, 0.32, -0.12], [-0.68, 0.62, 0.05], () => point(s, 0.43, 0.13, 0.034));
  along(s, [0.36, 0.08, -0.08], [0.88, 0.42, 0], () => point(s, 0.44, 0.12, 0.05, 0.04));
  along(s, [0.18, 0.72, -0.12], [0.96, 0.3, 0.02], () => { plate(s, [[0.02, 0.43], [-0.06, 0.4], [-0.115, 0.36], [-0.125, 0.45], [-0.105, 0.55], [-0.05, 0.5], [0.02, 0.48]].map(([x, y]): V2 => [-x, y]).reverse(), -0.012, 0.012, { m: G, front: null, far: true }); point(s, 0.5, 0.08, 0.025); });
  along(s, [0.55, -0.02, 0], [0.92, -0.05, 0.1], () => { s.tube([[0, 0, 0], [0, 0.12, 0]], 0.02, { k: 0.003 }); point(s, 0.12, 0.12, 0.035); });
  throwOver(s, [[[-0.44, 0.97, -0.13], [-0.435, 0.82, -0.09], [-0.4, 0.66, -0.07], [-0.375, 0.5, -0.05]], [[-0.36, 0.975, -0.1], [-0.35, 0.8, -0.03], [-0.32, 0.64, -0.03], [-0.29, 0.44, -0.03]], [[-0.27, 0.98, -0.11], [-0.26, 0.82, -0.07], [-0.24, 0.66, -0.05], [-0.2, 0.48, -0.06]], [[-0.21, 0.985, -0.14], [-0.2, 0.84, -0.13], [-0.18, 0.7, -0.11], [-0.14, 0.55, -0.12]]], { folds: 5, amp: 0.024, thick: 0.03, seed: 4 }, 0.0125);
}
function armsRight(s: Sculpt, D: (fn: () => void, c?: number) => void) {
  D(() => {
    // morning star
    along(s, [-0.1, 0.6, -0.16], [-0.42, 0.62, 0], () => { swell(s, [[0.02, 0], [0.022, 0.56]]); s.ball([0, 0.6, 0], 0.044, { k: 0.004 }); for (const [x, y, z] of [[-1, 0.35, 0], [1, 0.35, 0], [0, 1, 0.1], [0.1, 0.2, 1], [-0.7, -0.6, 0.2], [0.8, -0.5, 0.2]] as V3[]) { const d = norm([x, y, z]); s.tube([add([0, 0.6, 0], mul(d, 0.035)), add([0, 0.6, 0], mul(d, 0.085))], [0.014, 0.002], { k: 0.003 }); } });
    // quiver
    along(s, [-0.24, 0.72, -0.12], [-0.6, 0.75, 0.05], () => { s.slab([0, 0.05, 0], [0.13, 0.3, 0.09], 0.02, { k: 0.004 }); s.slab([0, 0.21, 0], [0.155, 0.02, 0.115], 0.006, { k: 0.004 }); s.slab([0, 0.11, 0], [0.145, 0.014, 0.105], 0.004, { k: 0.004 }); for (let i = 0; i < 4; i++) for (const z of [-0.026, 0.026]) s.slab([-0.051 + i * 0.034, 0.27, z], [0.026, 0.11, 0.036], 0.008, { k: 0.002 }); scroll(s, [0.02, 0.155, 0.05], [1, 0, 0], [0, 1, 0], 0.03, 1, { w: 0.012, turns: 1.2 }); });
    // sceptre ending in gilded flames, club, cartouche
    along(s, [-0.3, 0.4, -0.12], [-0.5, 0.7, 0.05], () => { swell(s, [[0.024, 0], [0.026, 0.16], [0.045, 0.17], [0.045, 0.2], [0.03, 0.22]]); s.ring([0, 0.185, 0], 0.045, 0.012, [0, 1, 0], { m: G, k: 0.003 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, P = (r: number, y: number, t = 0): V3 => [Math.sin(a + t) * r, y, Math.cos(a + t) * r]; strand(s, [P(0.025, 0.2), P(0.075, 0.26, 0.2), P(0.07, 0.33, 0.4), P(0.03, 0.38, 0.5)], [0.018, 0.024, 0.018, 0.005], { m: i % 2 ? undefined : G, k: 0.004 }); } });
    along(s, [-0.28, 0.24, -0.08], [-0.62, 0.7, 0.1], () => { swell(s, [[0.034, 0], [0.045, 0.12], [0.058, 0.3], [0.05, 0.37], [0.03, 0.39]], undefined, { bump: { size: 0.045, amp: 0.006 } }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.04 + i * 0.0016; s.ell([Math.sin(a) * r, 0.03 + i * 0.03, Math.cos(a) * r], [0.018, 0.018, 0.018], { k: 0.008 }); } });
    along(s, [-0.4, 0.13, -0.05], [-0.85, 0.35, 0.05], () => { s.tube([[0, 0, 0], [0, 0.08, 0]], 0.022, { k: 0.003 }); s.at({ pos: [0, 0.08, 0] }, () => cartouche(s, 0.095)); });
    // two spears, grip of a sword with a leafy guard
    along(s, [0.05, 0.6, -0.16], [0.62, 0.66, 0], () => swell(s, [[0.024, 0], [0.024, 0.52], [0.012, 0.54]]));
    along(s, [0.2, 0.6, -0.14], [0.86, 0.5, 0], () => { swell(s, [[0.016, 0], [0.016, 0.3]]); s.ball([0, 0.31, 0], 0.036, { k: 0.003 }); });
    along(s, [0.38, 0.3, -0.08], [0.88, 0.42, 0.05], () => { swell(s, [[0.03, 0], [0.026, 0.1], [0.034, 0.17], [0.024, 0.2]]); s.ball([0, 0.22, 0], 0.045, { m: G, k: 0.003 }); for (const e of SIDES) strand(s, [[0, 0.08, 0.01], [e * 0.055, 0.09, 0.015], [e * 0.1, 0.13, 0.01], [e * 0.085, 0.19, 0.0]], [0.025, 0.034, 0.028, 0.008], { k: 0.006, squash: [[0, 0, 1], 0.55] }); });
  }, 0.0095);
  along(s, [0.05, 0.6, -0.16], [0.62, 0.66, 0], () => point(s, 0.52, 0.13, 0.055, -0.035));
  along(s, [0.2, 0.6, -0.14], [0.86, 0.5, 0], () => point(s, 0.33, 0.12, 0.034));
  // long spear lying behind the plinth
  along(s, [-0.4, -0.02, -0.2], [-1, 0.03, 0], () => { s.tube([[0, 0, 0], [0, 0.35, 0]], 0.018, { k: 0.003 }); point(s, 0.35, 0.18, 0.026); });
  throwOver(s, [[[0.2, 0.86, -0.13], [0.3, 0.7, -0.16], [0.24, 0.5, -0.14], [0.2, 0.36, -0.1]], [[0.28, 0.9, -0.12], [0.37, 0.68, -0.1], [0.3, 0.46, -0.05], [0.22, 0.38, 0.02]], [[0.35, 0.86, -0.14], [0.41, 0.68, -0.14], [0.37, 0.46, -0.12], [0.3, 0.35, -0.06]]], { folds: 4, amp: 0.024, thick: 0.03, seed: 8 }, 0.0125);
}

/* ---------------------------------------------------------------- globe */
const O: V3 = [0.03, 2.95, -0.04], RG = 0.62;
const on = (x: number, y: number, d = 0): V3 => { const n = norm([x, y, Math.sqrt(Math.max(0.02, 1 - x * x - y * y))]); return add(O, mul(n, RG + d)); };
function globe(s: Sculpt) {
  s.piece(() => s.ball(O, RG, { m: G, k: 0.004 }), 0.05);
  s.detail(() => {
    // the C of Charles and its mirror round the VI
    for (const e of SIDES) {
      const c = (a: number): V2 => [Math.sin(a) * 0.52 * e, 0.12 + Math.cos(a) * 0.58];
      s.tube(Array.from({ length: 20 }, (_, i) => { const a = 0.12 + (i / 19) * 2.45, p = c(a); return on(p[0], p[1], 0.006); }), Array.from({ length: 20 }, (_, i) => 0.012 + 0.012 * Math.sin((i / 19) * Math.PI)), { m: G, k: 0.004 });
      for (let i = 0; i < 7; i++) { const p = c(1.0 + i * 0.17); s.ball(on(p[0], p[1], 0.018), i === 3 ? 0.036 : 0.021, { m: G, k: 0.006 }); }
      s.tube(spline([on(0, -0.53, 0.008), on(e * 0.3, -0.5, 0.008), on(e * 0.52, -0.56, 0.008), on(e * 0.55, -0.46, 0.008)], 4), 0.017, { m: G, k: 0.004 });
    }
  }, 0.014);
  letter(s, 'VI', add(O, [-0.015, -0.03, RG - 0.055]), 0.24, 0.32, G, { face: 'roman', depth: 0.06 });
  // sunlit clouds and flames all round, their tail hanging behind
  s.detail(() => {
    const h = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const puff = (a: number, r: number, l: number, w: number, z: number, i: number) => {
      const d: V3 = [Math.sin(a), Math.cos(a), 0], t: V3 = [Math.cos(a), -Math.sin(a), 0], P = (u: number, v: number, q = 0): V3 => add(add(add([O[0], O[1], z + q], mul(d, r + u * l)), mul(t, v * w)), [0, 0, 0]);
      // three or four rounded lobes, each with a rolled edge
      const L: number[][] = [[0.0, 0, 0.62, 0.7], [0.42, 0.55 + 0.2 * h(i, 5), 0.46 + 0.14 * h(i, 6), 0.52], [0.38 + 0.2 * h(i, 7), -0.55, 0.42 + 0.16 * h(i, 8), 0.5], [0.78, 0.2 * Math.sin(i * 2.3), 0.44, l > 0.4 ? 1.0 : 0.62]];
      for (const [u, v, g, q] of L) {
        const c = P(u, v), rz = (-a * 180) / Math.PI + v * -40; s.ell(c, [w * g, w * q, w * 0.24], { m: G, k: 0.016, rz });
        s.tube(Array.from({ length: 9 }, (_, n): V3 => { const b = -0.5 + n * 0.55 + i, e = 0.72 - n * 0.055; return add(c, [Math.cos(b) * w * g * e, Math.sin(b) * w * g * e, w * 0.2 * Math.sqrt(1 - (e * 0.8) ** 2) + 0.004]); }), 0.011, { m: G, k: 0.01, cut: true });
      }
    };
    const N = 13; for (let i = 0; i < N; i++) { const a = (-128 + (i * 256) / (N - 1)) * D2R, tip = i === 6; puff(a + 0.12 * (h(i, 9) - 0.5), 0.66, (tip ? 0.42 : 0.2 + 0.15 * h(i, 1)), 0.16 + 0.05 * h(i, 2), -0.24 + 0.06 * (i % 2), i); }
    for (const [x, y, r, w] of [[-0.12, 2.28, 0.2, 0.15], [0.12, 2.12, 0.2, 0.17], [-0.05, 1.92, 0.2, 0.16], [-0.2, 1.72, 0.17, 0.12]]) { s.ell([x, y, -0.28], [w, r, 0.09], { m: G, k: 0.03, rz: x * 120 }); s.tube(spline([[x - w * 0.6, y + r * 0.3, -0.19], [x, y + r * 0.5, -0.185], [x + w * 0.5, y, -0.19], [x, y - r * 0.4, -0.185]], 3), 0.012, { m: G, k: 0.008, cut: true }); }
  }, 0.019);
  s.piece(() => { for (const [a, b] of [[[-0.42, 0, -0.42], [-0.1, 2.5, -0.25]], [[0.42, 0, -0.42], [0.2, 2.5, -0.25]], [[-0.3, 1.3, -0.35], [0.36, 0.1, -0.42]], [[-0.36, 0.9, -0.38], [0.33, 0.9, -0.38]]] as [V3, V3][]) s.tube([a, b], 0.026, { m: IRON, k: 0.002 }); }, 0.028);
}
/** point p of the group in the frame of a figure standing at o, turned by ry, k times life size */
const into = (o: V3, ry: number, k: number) => { const c = Math.cos(ry * D2R), e = Math.sin(ry * D2R); return (p: V3): V3 => { const [x, y, z] = sub(p, o); return [(x * c - z * e) / k, y / k, (x * e + z * c) / k]; }; };
const S = 1.5;
function constancy(s: Sculpt) {
  const o: V3 = [-0.78, 0.08, 0.1], ry = 58, I = into(o, ry, S);
  s.piece(() => { s.tube([[-0.2, 0.25, 0.02], [-0.2, 0.3, 0.02], [-0.2, 1.24, 0.02]], [0.18, 0.17, 0.15], { k: 0.01 }); }, 0.03);
  s.at({ pos: o, ry, scale: S }, () => figure(s, 0.026, {
    dress: 'nude', female: true, muscle: 0, hair: 'bun', headScale: 1.05, lean: 7, side: -2, twist: 20, pelvis: [0, 0.95, 0], head: { yaw: -20, pitch: -8, tilt: 0 },
    footL: [0.1, 0.07, 0.2], footR: [-0.12, 0.07, 0.0], kneeL: [0.15, 0, 1], toes: 14, level: 0.9,
    handR: I([-0.04, 2.7, 0.62]), elbowR: [-1, -0.6, 0.2], palmR: { palm: [0.8, 0.1, -0.7], dir: [0.3, 1, -0.1], curl: 0.08, spread: 0.3 },
    handL: I([-0.14, 1.36, 0.12]), elbowL: [0.6, -0.3, -1], palmL: { palm: [0, -1, 0], dir: [0.5, -0.4, 0.8], curl: 0.6, spread: 0.25 },
    traits: { nose: 1.05, jaw: 0.98, lips: 1 },
  }, (c) => {
    const { j } = c, H = headOf(c);
    skirt(c, 0.026, { folds: 15, amp: 0.034, seed: 6, hem: 0.13, wide: 0.86 });
    // close bodice: neckline, hem over the hips, a few drawn folds
    s.tube([c.T(0, 0.2, 0.01), c.T(0, 0.36, 0.005)], [0.128, 0.142], { k: 0.04, squash: [[0, 0, 1], 0.86] }); crisp(s, 0.011, () => { strand(s, [c.T(-0.11, 0.53, -0.01), c.F(-0.075, 0.46, 0.006), c.F(0, 0.415, 0.008), c.F(0.075, 0.46, 0.006), c.T(0.11, 0.53, -0.01)], 0.011, { k: 0.005 }); for (const [x0, y0, x1, y1] of [[-0.09, 0.3, 0.03, 0.17], [-0.12, 0.2, 0.02, 0.1], [-0.05, 0.36, 0.05, 0.36]]) strand(s, [c.F(x0, y0, 0), c.F((x0 + x1) / 2, (y0 + y1) / 2 - 0.02, 0.003), c.F(x1, y1, 0)], [0.006, 0.011, 0.006], { k: 0.018 }); });
    pulls(c, -1, 1.0, 0.24, 9, 0.02); pulls(c, 1, 0.98, 0.3, 5, 0.017);
    // mantle: rolled edge round the hips, gathered in a knot before her left hip, its end falling from there
    { const { T } = c; for (const [y, w, r] of [[-0.02, 0.0, 0.026], [-0.065, 0.008, 0.02]]) strand(s, [T(-0.12, y + 0.05, -0.12), T(-0.175 - w, y + 0.04, 0.0), T(-0.12, y + 0.015, 0.125 + w), T(0, y, 0.15 + w), T(0.1, y - 0.005, 0.14 + w), T(0.165 + w, y + 0.01, 0.03)], [r * 0.7, r, r, r * 1.1, r, r * 0.7], { k: 0.02, folds: { n: 4, amp: 0.004, twist: 3 } });
      s.ell(T(0.1, -0.05, 0.15), [0.045, 0.038, 0.035], { k: 0.016 }); throwOver(s, [[T(0.06, -0.05, 0.17), T(0.07, -0.2, 0.19), T(0.06, -0.36, 0.2)], [T(0.12, -0.04, 0.17), T(0.14, -0.2, 0.18), T(0.15, -0.42, 0.19)], [T(0.17, -0.04, 0.11), T(0.2, -0.2, 0.12), T(0.21, -0.34, 0.13)]], { folds: 4, amp: 0.022, thick: 0.026, seed: 5 }, 0.013); }
    // full sleeves pushed up to the shoulder
    for (const [A, B] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) { s.limb(lerp(A, B, 0.02), lerp(A, B, 0.42), 0.078, 0.092, { k: 0.02, folds: { n: 8, amp: 0.014, twist: 0.6 } }); s.ring(lerp(A, B, 0.47), 0.07, 0.013, norm(sub(B, A)), { k: 0.008 }); }
    // crown with pearls and points
    s.detail(() => {
      const ring = (a: number, r: number, y: number) => H(Math.sin(a) * r, y, Math.cos(a) * r * 1.12 - 0.012);
      s.tube([H(0, 0.075, -0.012), H(0, 0.15, -0.016)], [0.102, 0.12], { k: 0.004, squash: [H.f, 1.12] }); s.tube([H(0, 0.12, -0.015), H(0, 0.2, -0.016)], [0.1, 0.108], { cut: true, k: 0.002, squash: [H.f, 1.12] });
      for (const [y, r] of [[0.082, 0.106], [0.145, 0.121]]) s.tube(Array.from({ length: 29 }, (_, i) => ring((i / 28) * TAU, r, y)), 0.0085, { k: 0.003 });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.ball(ring(a, 0.119, 0.113), 0.0105, { k: 0.004 }); s.tube([ring(a, 0.12, 0.145), ring(a, 0.126, 0.172)], [0.013, 0.005], { k: 0.003 }); }
      for (const e of SIDES) for (let i = 0; i < 4; i++) strand(s, [H(e * 0.085, 0.07 - i * 0.02, 0.055 - i * 0.02), H(e * 0.105, 0.035 - i * 0.025, 0.03 - i * 0.022), H(e * 0.09, 0.0 - i * 0.025, 0.0 - i * 0.02)], [0.012, 0.018, 0.012], { k: 0.006 });
    }, 0.0082 * S, 0.8);
  }));
  // cloak blowing behind her back
  throwOver(s, [[[-0.5, 2.14, -0.2], [-0.6, 1.6, -0.36], [-0.75, 0.95, -0.34], [-0.7, 0.14, -0.26]], [[-0.74, 2.2, -0.14], [-0.92, 1.65, -0.34], [-1.08, 1.05, -0.34], [-0.98, 0.14, -0.2]], [[-0.92, 2.1, 0.0], [-1.14, 1.62, -0.18], [-1.4, 1.24, -0.2], [-1.28, 0.5, -0.12]]], { folds: 6, amp: 0.035, thick: 0.045, seed: 9 }, 0.019);
  // cloth on the pillar, hanging down at its side
  over(s, [[[-0.38, 1.12, 0.06], [-0.26, 1.34, 0.04], [-0.12, 1.36, 0.05], [0.02, 1.14, 0.06]], [[-0.4, 1.04, 0.18], [-0.24, 1.24, 0.2], [-0.08, 1.24, 0.2], [0.06, 1.0, 0.18]], [[-0.38, 0.86, 0.2], [-0.24, 0.94, 0.26], [-0.08, 0.9, 0.26], [0.07, 0.72, 0.2]]], { folds: 5, amp: 0.03, thick: 0.045, seed: 3 }, 0.018);
  throwOver(s, [[[-0.04, 1.2, 0.12], [0.02, 0.85, 0.16], [0.0, 0.52, 0.14], [-0.02, 0.2, 0.12]], [[0.05, 1.12, 0.04], [0.11, 0.84, 0.08], [0.13, 0.5, 0.08], [0.1, 0.26, 0.06]], [[0.0, 1.06, -0.08], [0.04, 0.8, -0.06], [0.05, 0.5, -0.06], [0.02, 0.3, -0.06]]], { folds: 5, amp: 0.034, thick: 0.045, seed: 12 }, 0.018);
}
function strength(s: Sculpt) {
  const o: V3 = [0.84, 0.08, 0.05], ry = -8, I = into(o, ry, S);
  s.at({ pos: o, ry, scale: S }, () => figure(s, 0.024, {
    dress: 'nude', female: true, muscle: 0.1, hair: 'none', headScale: 1.05, side: 4, twist: 3, lean: -2, head: { yaw: 6, pitch: 4, tilt: 5 },
    footR: [-0.12, 0.07, 0.02], footL: [0.15, 0.07, 0.13], kneeL: [0.35, 0, 1], toes: 18, level: 0.9,
    handR: I([-0.1, 2.12, 0.3]), elbowR: [-0.5, -1, 0.1], palmR: { palm: [0.1, 1, 0.15], dir: [-1, 0.15, 0.25], curl: 0.3, spread: 0.3 },
    handL: I([1.2, 1.33, 0.38]), elbowL: [1, 0.1, -0.35], palmL: { palm: [-0.1, -0.9, 0], dir: [0.1, -0.7, 0.8], curl: 0.75, spread: 0.2 },
    traits: { nose: 1.05, jaw: 1, lips: 1 },
  }, (c) => {
    const { j, T, F } = c, H = headOf(c);
    // short skirt, tabs over it, broad belt set aslant with a mask on it
    s.detail(() => {
      const hp = (y: number, r: number): V3[] => Array.from({ length: 13 }, (_, i): V3 => { const a = (-165 + (i * 330) / 12) * D2R; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.86 + 0.01]; });
      drape(s, [hp(1.0, 0.165), hp(0.82, 0.21), hp(0.56, 0.245)], { closed: true, folds: 13, amp: 0.026, top: 0.3, seed: 5, thick: 0.03, k: 0.006 });
      for (let i = -4; i <= 4; i++) { const a = i * 0.42, P = (t: number, w: number): V3 => [Math.sin(a + w) * (0.2 + 0.055 * t), 0.98 - 0.2 * t, Math.cos(a + w) * (0.18 + 0.05 * t) + 0.012]; s.sheet([-1, 0, 1].map((u) => [0, 0.5, 1].map((t) => P(t, u * 0.13))), 0.02, { k: 0.004 }); s.tube([P(0.98, -0.12), P(1, 0), P(0.98, 0.12)], 0.011, { k: 0.004 }); }
      const belt = (dy: number, r = 0): V3[] => Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * TAU; return T(Math.sin(a) * (0.166 + r), 0.07 + dy + 0.045 * Math.sin(-a) - 0.03 * Math.cos(a), Math.cos(a) * (0.142 + r) + 0.012); });
      s.sheet([-0.055, 0, 0.055].map((d) => belt(d)), 0.022, { k: 0.004 }); for (const d of [-0.055, 0.055]) s.tube(belt(d, 0.006), 0.01, { k: 0.003 });
      const M = F(-0.02, 0.035, 0.03); s.ell(M, [0.05, 0.036, 0.02], { k: 0.006 }); for (const e of SIDES) { s.ball(add(M, [e * 0.018, 0.01, 0.016]), 0.007, { k: 0.003 }); scroll(s, add(M, [e * 0.075, 0.0, -0.004]), [1, 0, 0], [0, 1, 0], 0.026, e, { w: 0.011, turns: 1.2 }); } s.ell(add(M, [0, -0.004, 0.02]), [0.009, 0.014, 0.01], { k: 0.004 }); s.tube([add(M, [-0.018, -0.02, 0.014]), add(M, [0.018, -0.02, 0.014])], 0.005, { k: 0.003 });
    }, 0.0125 * S, 0.8);
    // cuirass: hem at the neck, clasps on the shoulders, puffed sleeves in rows
    crisp(s, 0.01, () => { strand(s, [T(-0.1, 0.53, 0.0), F(-0.085, 0.47, 0.007), F(-0.045, 0.43, 0.008), F(0, 0.415, 0.009), F(0.045, 0.43, 0.008), F(0.085, 0.47, 0.007), T(0.1, 0.53, 0.0)], 0.01, { k: 0.006 }); });
    for (const [A, B, e] of [[j.shoulderL, j.elbowL, 1], [j.shoulderR, j.elbowR, -1]] as [V3, V3, Side][]) { const n = e > 0 ? 0.62 : 0.72; s.limb(lerp(A, B, 0.02), lerp(A, B, n - 0.04), 0.08, e > 0 ? 0.09 : 0.105, { k: 0.02, folds: { n: 9, amp: 0.016, twist: 0.5 } }); s.tube([lerp(A, B, n * 0.52), lerp(A, B, n * 0.6)], 0.092, { k: 0.006, folds: { n: 9, amp: 0.012 } }); s.tube([lerp(A, B, n - 0.1), lerp(A, B, n - 0.03), lerp(A, B, n)], [0.092, 0.108, 0.098], { k: 0.006, folds: { n: 11, amp: 0.014 } }); s.ball(add(A, [-e * 0.05, 0.075, 0.03]), 0.022, { k: 0.008 }); }
    // greaves with leaves below the knee
    for (const [A, Q, e] of [[j.footL, j.kneeL, 1], [j.footR, j.kneeR, -1]] as [V3, V3, Side][]) { const n = norm(sub(Q, A)), at = (t: number, x = 0, z = 0): V3 => add(add(A, mul(n, t)), [x, 0, z]); s.limb(at(0.02), at(0.33), 0.049, 0.064, { k: 0.015 }); s.ring(at(0.34), 0.063, 0.011, n, { k: 0.006 }); s.ring(at(0.06), 0.05, 0.009, n, { k: 0.006 }); s.tube([at(0.06, 0, 0.055), at(0.2, 0, 0.066), at(0.33, 0, 0.066)], 0.008, { k: 0.006 }); for (let i = 0; i < 3; i++) for (const q of SIDES) strand(s, [at(0.14 + i * 0.06, 0, 0.062), at(0.18 + i * 0.06, q * 0.025, 0.06), at(0.19 + i * 0.06, q * 0.042, 0.045)], [0.006, 0.009, 0.004], { k: 0.005 }); void e; }
    // sword set on the ground
    s.detail(() => { const g = add(j.handL, [0.0, -0.03, 0.045]), t: V3 = [g[0] + 0.03, 0.02, g[2] + 0.02], u = norm(sub(g, t)), P = (y: number): V3 => add(g, mul(u, y)); s.tube([P(-0.12), t], [0.05, 0.036], { k: 0.003, squash: [[0, 0, 1], 0.45] }); s.tube([P(-0.12), P(0.1)], 0.017, { k: 0.003 }); s.ball(P(0.12), 0.03, { k: 0.004 }); s.ball(P(0.155), 0.016, { k: 0.004 }); strand(s, [add(P(-0.1), [-0.1, 0.02, 0]), P(-0.115), add(P(-0.1), [0.1, 0.02, 0])], [0.02, 0.016, 0.02], { k: 0.004 }); }, 0.0105 * S, 0.8);
    // helmet: chased bowl, brim over the brow, three feathers in a socket; locks at the cheeks
    s.detail(() => {
      const B: [V3, V3, V3] = [H.x, H.u, H.f]; s.ell(H(0, 0.075, -0.015), [0.11, 0.095, 0.128], { k: 0.005, basis: B }); s.ell(H(0, -0.035, 0.1), [0.08, 0.095, 0.08], { k: 0.006, basis: B, cut: true });
      s.tube(Array.from({ length: 23 }, (_, i) => { const a = (i / 11 - 1) * 1.9; return H(Math.sin(a) * 0.122, 0.055 + 0.032 * Math.cos(a), Math.cos(a) * 0.148 - 0.01); }), 0.014, { k: 0.005, squash: [H.u, 0.7] });
      for (let i = 0; i < 11; i++) { const a = (i / 5 - 1) * 2.4; s.ball(H(Math.sin(a) * 0.112, 0.105, Math.cos(a) * 0.128 - 0.015), 0.011, { k: 0.004 }); } s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.105, 0.128, Math.cos(a) * 0.12 - 0.015); }), 0.007, { k: 0.004 });
      s.slab(H(0, 0.195, -0.01), [0.07, 0.07, 0.06], 0.006, { k: 0.006, basis: B }); s.slab(H(0, 0.235, -0.01), [0.095, 0.016, 0.075], 0.004, { k: 0.004, basis: B });
      for (const [x, z] of [[-0.05, 0.02], [0.05, 0.02], [0, -0.04]]) { strand(s, [H(x * 0.4, 0.23, -0.01), H(x * 0.9, 0.27, z), H(x * 1.3, 0.295, z)], [0.015, 0.02, 0.03], { k: 0.006 }); s.ball(H(x * 1.35, 0.305, z + 0.008), 0.034, { k: 0.008, bump: { size: 0.03, amp: 0.003 } }); }
      for (const e of SIDES) for (let i = 0; i < 9; i++) { const y = 0.045 - Math.floor(i / 2) * 0.034, z = 0.045 - (i % 2) * 0.045 - Math.floor(i / 2) * 0.006; s.tube(Array.from({ length: 9 }, (_, q) => { const a = q * 0.75 + i, r = 0.024 * (1 - q / 14); return H(e * (0.1 + 0.006 * Math.sin(i)), y + Math.sin(a) * r, z + Math.cos(a) * r); }), 0.0125, { k: 0.004 }); }
    }, 0.008 * S, 0.8);
  }));
  // lion at her side, only its forepart shows
  s.at({ pos: [0.52, 0.08, -0.22], ry: -20, scale: 0.68 }, () => s.at({ pos: [0, 0, -0.62] }, () => s.piece(() => {
    s.tube([[0.1, 0.25, 0.1], [0.05, 0.5, 0.35], [0, 0.8, 0.55]], [0.26, 0.28, 0.22], { k: 0.06 });
    for (const e of SIDES) { s.tube([[e * 0.14, 0.66, 0.6], [e * 0.16, 0.34, 0.66], [e * 0.16, 0.08, 0.68]], [0.13, 0.1, 0.09], { k: 0.04 }); catPaw(s, [e * 0.16, 0, 0.7], 1.25, e * 6); }
    mane(s, [0, 1.12, 0.92], -4, 12, 1.2); catFace(s, [0, 1.12, 0.92], -4, 12, 1.2, { male: true });
  }, 0.034)));
  // cloak from her left shoulder to the edge of the pedestal
  throwOver(s, [[[0.72, 2.14, -0.2], [0.7, 1.45, -0.3], [0.7, 0.8, -0.28], [0.74, 0.12, -0.24]], [[0.98, 2.16, -0.18], [1.06, 1.45, -0.26], [1.1, 0.8, -0.22], [1.12, 0.12, -0.14]], [[1.16, 2.06, -0.1], [1.28, 1.3, -0.14], [1.38, 0.72, -0.06], [1.46, 0.1, 0.02]]], { folds: 6, amp: 0.035, thick: 0.045, seed: 14 }, 0.019);
}
function group(s: Sculpt) {
  s.tone = W; s.nearTris = 64000; s.farTris = 3600;
  s.stack([{ w: 2.95, d: 1.35, h: 0.08 }], 0);
  s.piece(() => { for (const [x, z, a] of [[-0.8, 0.05, 0.45], [0.85, 0.05, 0.5], [0.35, -0.05, 0.4]]) s.ell([x, 0.08, z], [a, 0.07, 0.4], { k: 0.05, bump: { size: 0.12, amp: 0.012 } }); }, 0.05);
  globe(s); constancy(s); strength(s);
}

const Z = { place: 'Am Hof 10', artist: 'Lorenzo Mattielli', year: '1732', facing: 222, fixed: true, photo: 'zeughausattika' };
export default works(
  { ...Z, id: 'zeughaus-weltkugel', name: 'Constancy and Strength with the globe', about: 'Constancia et Fortitudo was the motto of Charles VI, whose name stands on the globe.', x: -134.01, z: -633.59, y: 20.84, build: group },
  { ...Z, id: 'zeughaus-trophaee-links', name: 'Trophy of arms', about: 'Empty armour with captured weapons on the front of the citizens’ armoury.', x: -138.09, z: -636.98, y: 18.7, build: (s) => trophy(s, false) },
  { ...Z, id: 'zeughaus-trophaee-rechts', name: 'Trophy of arms', about: 'Empty armour with captured weapons on the front of the citizens’ armoury.', x: -130.15, z: -629.88, y: 18.7, build: (s) => trophy(s, true) },
);
