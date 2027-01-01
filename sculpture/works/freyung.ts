import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { LimbOpt, Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';

type P2 = Array<[number, number]>;
type Pt = (x: number, y: number, z: number) => V3;
const RAD = Math.PI / 180;
const rnd = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 11.3) * 43758.5453; return v - Math.floor(v); };
/** outline of n round lobes of radius r, their centres c from the middle, the first toward the front; `off` moves it out */
const lobed = (n: number, c: number, r: number, off = 0, N = 96, rot = 0): P2 => Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2;
  const w = (Math.PI * 2) / n;
  const d = a - rot * RAD - Math.round((a - rot * RAD) / w) * w;
  const q = c * Math.cos(d) + Math.sqrt(Math.max(0, (r + off) ** 2 - (c * Math.sin(d)) ** 2));
  return [Math.sin(a) * q, Math.cos(a) * q];
});
/** stacked mouldings between outlines at [offset, height] */
const turned = (s: Sculpt, plan: (off: number) => P2, prof: Array<[number, number]>, m: string) => {
  for (let i = 1; i < prof.length; i++) if (prof[i][1] > prof[i - 1][1]) s.frustum(plan(prof[i - 1][0]), plan(prof[i][0]), prof[i - 1][1], prof[i][1], m, i === prof.length - 1);
};
/** wall between two outlines of equal length */
const wall = (s: Sculpt, inner: P2, outer: P2, y0: number, y1: number, m: string) => inner.forEach((_, i) => { const j = (i + 1) % inner.length; const q: P2 = [inner[i], inner[j], outer[j], outer[i]]; s.frustum(q, q, y0, y1, m); });

/** tube whose radii are spread evenly over the points of a finer path */
const run = (s: Sculpt, pts: V3[], r: number[] | number, o: LimbOpt = {}) => s.tube(pts, typeof r === 'number' ? r : pts.map((_, i) => { const u = (i / (pts.length - 1)) * (r.length - 1); const k = Math.min(r.length - 2, Math.floor(u)); return r[k] + (r[k + 1] - r[k]) * (u - k); }), o);

/** a figure with frames to dress it by: H = head at life size (own left, up, front), T = torso from the pelvis */
interface Fig { j: Joints; H: Pt; T: Pt }
function figure(s: Sculpt, cell: number, o: HumanOpt, extra: (f: Fig) => void = () => {}) {
  return s.piece(() => {
    const j = human(s, o);
    const hX = norm(cross(j.headUp, j.look));
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
    const Y = cross(Z, X);
    extra({
      j,
      H: (x, y, z) => add(j.head, add(add(mul(hX, x), mul(j.headUp, y)), mul(j.look, z))),
      T: (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z))),
    });
    return j;
  }, cell);
}
/** hair falling in waves: strands through torso points, from the head down */
const tresses = (s: Sculpt, f: Fig, side: number, len: number, front: boolean) => s.detail(() => {
  for (let i = 0; i < 6; i++) {
    const a = i / 5 - 0.5;
    const z = front ? 0.12 : -0.13;
    const p = (t: number): V3 => f.T(side * (0.09 + 0.05 * Math.sin(t * 9 + i)) + a * 0.13, 0.52 - t * len, z + (front ? 0.02 * Math.sin(t * 3) : -0.02) + 0.012 * Math.sin(t * 11 + i * 2));
    run(s, spline([f.H(side * 0.075, 0.04, front ? 0.03 : -0.06), f.H(side * 0.095, -0.09, front ? 0.02 : -0.06), p(0), p(0.35), p(0.7), p(1)], 3), [0.026, 0.024, 0.026, 0.026, 0.024, 0.02, 0.008], { k: 0.008 });
  }
}, 0.017, 0.8);
/** wreath of leaves lying on the hair */
const garland = (s: Sculpt, f: Fig, big = 1) => s.detail(() => {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const p = f.H(Math.sin(a) * 0.092, 0.062 + 0.022 * Math.cos(a), Math.cos(a) * 0.106 - 0.012);
    const q = f.H(Math.sin(a + 0.35) * 0.104, 0.076 + 0.02 * (i % 2) + 0.02 * Math.cos(a), Math.cos(a + 0.35) * 0.118 - 0.012);
    s.tube([p, lerp(p, q, 0.5), q], [0.01 * big, 0.02 * big, 0.006], { k: 0.004 });
  }
}, 0.012, 0.8);

// ------------------------------------------------------------------ Austriabrunnen
const STONE = '#a39c90';
const WHITE = '#dfd9cb';
const COP = '#7f9a8c';
const BRZ = '#56635c';

/** oak canopy: trunks climbing the column, forking under the crown of leaves */
function oak(s: Sculpt, y0: number, y1: number) {
  const m = '#c2bdae';
  s.lathe([[0.32, 2.5], [0.31, y0 + 0.25], [0.4, y1 - 0.12], [0.62, y1], [0, y1]], m, 28);
  s.piece(() => {
    for (let i = 0; i < 4; i++) {
      const a = (45 + i * 90) * RAD;
      const P = (r: number, y: number, da = 0): V3 => [Math.sin(a + da) * r, y, Math.cos(a + da) * r];
      run(s, spline([P(0.33, 2.5), P(0.35, 3.2, 0.05), P(0.33, 3.9, -0.04), P(0.35, y0 - 0.25), P(0.36, y0)], 3), [0.1, 0.09, 0.085, 0.08, 0.09], { m, k: 0.02, folds: { n: 5, amp: 0.006 } });
      // sawn-off branches
      for (const [y, d] of [[4.05, 0.35], [3.5, -0.3]]) s.limb(P(0.35, y), P(0.5, y + 0.12, d), 0.05, 0.045, { m, k: 0.02 });
      for (const q of [-1, 1]) {
        run(s, spline([P(0.36, y0 - 0.05), P(0.46, y0 + 0.2, q * 0.25), P(0.6, y0 + 0.36, q * 0.62), P(0.78, y0 + 0.4, q * 0.95)], 4), [0.07, 0.06, 0.05, 0.035], { m, k: 0.02 });
        run(s, spline([P(0.55, y0 + 0.33, q * 0.5), P(0.7, y0 + 0.4, q * 0.3), P(0.82, y0 + 0.36, q * 0.18)], 3), [0.04, 0.032, 0.022], { m, k: 0.015 });
      }
    }
  }, 0.032);
  // rosettes of oak leaves, three staggered rows bulging outward
  s.piece(() => {
    s.tube(Array.from({ length: 33 }, (_, i): V3 => [Math.sin((i / 32) * 6.2832) * 0.68, y0 + 0.42, Math.cos((i / 32) * 6.2832) * 0.68]), 0.12, { m, k: 0.03, squash: [[0, 1, 0], 1.45] });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 20; i++) {
      const a = ((i + (r % 2) / 2) / 20) * Math.PI * 2;
      const e = [-0.75, -0.25, 0.25, 0.8][r];
      const n: V3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
      const c: V3 = [Math.sin(a) * (0.7 + 0.12 * Math.cos(e)), y0 + 0.42 + 0.19 * Math.sin(e), Math.cos(a) * (0.7 + 0.12 * Math.cos(e))];
      const u = norm(cross([0, 1, 0], n));
      const v = cross(n, u);
      for (let k = 0; k < 5; k++) {
        const b = (k / 5) * Math.PI * 2 + rnd(i, r) * 1.2;
        const d = add(mul(u, Math.cos(b)), mul(v, Math.sin(b)));
        s.ell(add(c, add(mul(d, 0.058), mul(n, 0.012))), [0.05, 0.034, 0.02], { m, k: 0.006, basis: [d, cross(n, d), n] });
      }
      s.ball(add(c, mul(n, 0.03)), 0.018, { m, k: 0.004 });
    }
  }, 0.026);
}
function austriaFountain(s: Sculpt) {
  s.nearTris = 150000;
  s.farTris = 17000;
  // two octagonal steps on a ramp of setts
  const oct = (w: number, c: number): P2 => [[-w + c, w], [w - c, w], [w, w - c], [w, -w + c], [w - c, -w], [-w + c, -w], [-w, -w + c], [-w, w - c]];
  s.frustum(oct(4.0, 1.4), oct(3.75, 1.3), 0, 0.06, '#8b8478');
  for (const [w, y] of [[3.62, 0.04], [3.12, 0.21]]) { s.frustum(oct(w - 0.04, w * 0.36), oct(w - 0.04, w * 0.36), y, y + 0.05, STONE); s.frustum(oct(w, w * 0.36), oct(w, w * 0.36), y + 0.05, y + 0.15, STONE); s.frustum(oct(w, w * 0.36), oct(w - 0.03, w * 0.36), y + 0.15, y + 0.17, STONE); }
  // four-lobed basin
  const B = (off: number) => lobed(4, 1.32, 1.23, off);
  turned(s, B, [[-0.44, 0.38], [-0.43, 0.46], [-0.47, 0.49], [-0.47, 0.54], [-0.56, 0.63], [-0.62, 0.67], [-0.62, 0.71], [-0.45, 0.76], [-0.2, 0.92], [-0.08, 1.05], [-0.04, 1.13]], STONE);
  wall(s, B(-0.22), B(-0.08), 1.13, 1.15, STONE);
  wall(s, B(-0.24), B(0), 1.15, 1.24, STONE);
  wall(s, B(-0.21), B(-0.03), 1.24, 1.27, STONE);
  s.water(B(-0.2), 1.17);
  // rock of white marble, rust-stained where the water runs down
  s.piece(() => {
    s.shape((x, y, z) => {
      const a = Math.atan2(x, z);
      const r = Math.hypot(x, z);
      const f = Math.floor(a * 9 + 0.7 * Math.sin(y * 3));
      const R = 0.6 + 0.1 * Math.cos(4 * a) + 0.07 * rnd(f, Math.floor(y * 2.6 + rnd(f) * 3)) + 0.03 * Math.sin(a * 23 + y * 2) + 0.06 * Math.max(0, 1.5 - y);
      return Math.max(r - R, y - 2.3, 0.9 - y) * 0.6;
    }, [0, 1.6, 0], 1.3, { m: WHITE, k: 0.01 });
    for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => {
      run(s, spline([[0, 2.2, 0.72], [0.02, 1.95, 0.78], [-0.02, 1.6, 0.8], [0, 1.42, 0.92], [0, 1.1, 0.9]], 3), [0.045, 0.07, 0.08, 0.1, 0.12], { m: '#a68a66', k: 0.03, folds: { n: 5, amp: 0.015 } });
      s.tube([[0.16, 2.24, 0.62], [0.2, 1.7, 0.74], [0.17, 1.1, 0.8]], [0.06, 0.08, 0.1], { m: '#c9c2ab', k: 0.03 });
    });
  }, 0.038);
  // Four short projecting outlets under the copper dish (photo 1).
  for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => {
    s.limb([0, 2.035, 0.7], [0, 2.035, 0.89], 0.05, 0.037, { m: '#786849', k: 0.005 });
    s.limb([0, 2.035, 0.89], [0, 2.035, 0.908], 0.028, 0.028, { m: '#302c22', k: 0.004 });
  });
  // copper-green dish under the rivers
  const L = (off: number) => lobed(4, 0.52, 0.46, off, 256);
  turned(s, L, [[-0.24, 2.12], [-0.16, 2.24], [-0.03, 2.34], [0, 2.36], [0, 2.48], [-0.03, 2.5]], COP);
  ['KAISER FERDINANDS I', 'VON WIENER BÜRGERN', 'ERRICHTET MDCCCXLVI', 'UNTER DER REGIERUNG'].forEach((t, i) => s.at({ ry: i * 90 }, () => letter(s, t, [0, 2.42, 0.982], 0.08, t.length * 0.046, BRZ, { depth: 0.014, fat: 0.014, bend: 0.462 })));
  oak(s, 4.88, 5.46);
  for (const [r, a, b, m] of [[0.56, 5.44, 5.6, WHITE], [0.44, 5.6, 5.72, WHITE], [0.4, 5.72, 5.86, COP], [0.42, 5.86, 5.92, COP]] as Array<[number, number, number, string]>) { const o = Array.from({ length: 8 }, (_, i): [number, number] => [Math.sin((i + 0.5) * 45 * RAD) * r, Math.cos((i + 0.5) * 45 * RAD) * r]); s.frustum(o, o.map(([x, z]) => [x * 0.96, z * 0.96]), a, b, m); }

  s.tone = BRZ;
  const river = (i: number, o: HumanOpt, extra: (f: Fig) => void) => s.at({ ry: i * 90 }, () => s.at({ pos: [0, 2.5, 0.56], scale: 1.1 }, () => figure(s, 0.031, { headScale: 1.05, toes: 14, ...o }, extra)));
  /** paddle standing on its blade */
  const paddle = (p: V3, q: V3, w = 0.1) => { const d = norm(sub(q, p)); s.limb(add(p, mul(d, 0.5)), q, 0.022, 0.02, { k: 0.008 }); s.sheet([[add(p, [-w * 0.6, 0, 0]), p, add(p, [w * 0.6, 0, 0])], [add(add(p, mul(d, 0.3)), [-w, 0, 0]), add(add(p, mul(d, 0.3)), [0, 0, 0.015]), add(add(p, mul(d, 0.3)), [w, 0, 0])], [add(add(p, mul(d, 0.62)), [-0.02, 0, 0]), add(p, mul(d, 0.62)), add(add(p, mul(d, 0.62)), [0.02, 0, 0])]], 0.03, { k: 0.01 }); };
  // under the emperor's name: mantled, the left hand lifting a lock of hair, the right on a rudder
  river(0, { female: true, dress: 'gown', hair: 'long', pelvis: [-0.02, 0.97, 0], side: 3, head: { yaw: 12, pitch: -4 }, footL: [0.13, 0.08, 0.16], footR: [-0.1, 0.08, -0.02], kneeL: [0.2, 0, 1], handL: [0.36, 1.46, 0.16], elbowL: [0.7, -0.6, 0.1], handR: [-0.33, 0.88, 0.14], elbowR: [-0.8, 0, -0.3], cloak: { hem: 0.04, wide: 0.27 } }, (f) => {
    garland(s, f, 1.1);
    for (const q of [-1, 1]) tresses(s, f, q, 0.12, true);
    s.detail(() => run(s, spline([add(f.j.handL, [0, 0.09, 0.03]), add(f.j.handL, [-0.09, 0.05, 0.05]), add(f.j.handL, [-0.1, -0.06, 0.05]), add(f.j.handL, [-0.07, -0.15, 0.04])], 3), [0.03, 0.035, 0.03, 0.012], { k: 0.01, folds: { n: 4, amp: 0.006 } }), 0.015, 0.8);
    s.ring(add(f.j.handL, mul(norm(sub(f.j.elbowL, f.j.handL)), 0.05)), 0.036, 0.012, norm(sub(f.j.elbowL, f.j.handL)), { k: 0.005 });
    // mantle falling in front from both shoulders
    drape(s, [[f.T(0.2, 0.5, 0.0), f.T(0.17, 0.48, 0.1), f.T(0.1, 0.45, 0.14)], [f.T(0.27, 0.1, 0.05), f.T(0.2, 0.08, 0.17), f.T(0.1, 0.1, 0.19)], [f.T(0.24, -0.4, 0.05), f.T(0.14, -0.42, 0.2), f.T(-0.0, -0.35, 0.22)], [f.T(0.26, -0.88, 0.0), f.T(0.12, -0.9, 0.18), f.T(-0.08, -0.86, 0.22)]], { folds: 4, amp: 0.035, thick: 0.03, top: 0.5, hem: 0.03 });
    paddle([-0.42, 0.02, 0.12], [-0.35, 1.06, 0.12]);
  });
  // "von Wiener Bürgern": fur apron, arms crossed at the waist over a reed
  river(1, { female: true, dress: 'gown', hair: 'long', head: { yaw: -6, pitch: 4 }, footL: [0.12, 0.08, 0.02], footR: [-0.13, 0.08, 0.14], kneeR: [-0.2, 0, 1], handL: [-0.06, 1.16, 0.25], elbowL: [0.9, -0.3, 0], handR: [0.1, 1.12, 0.27], elbowR: [-0.9, -0.3, 0], hem: 0.05 }, (f) => {
    for (const q of [-1, 1]) { tresses(s, f, q, 0.5, false); tresses(s, f, q, 0.24, true); }
    drape(s, [0.16, 0.0, -0.22, -0.4].map((y, i) => [-150, -100, -50, 0, 50, 100, 150].map((a): V3 => { const r = [0.17, 0.2, 0.235, 0.25][i]; return f.T(Math.sin(a * RAD) * r, y - 0.05 * Math.sin(a * 0.06 + i), Math.cos(a * RAD) * r * 0.9); })), { folds: 9, amp: 0.022, thick: 0.03, top: 0.2, hem: 0.07 });
    drape(s, [[f.T(0.19, 0.5, 0.02), f.T(0.05, 0.47, 0.12), f.T(-0.15, 0.42, 0.1)], [f.T(0.18, 0.4, 0.08), f.T(0.03, 0.36, 0.15), f.T(-0.17, 0.32, 0.12)], [f.T(0.16, 0.25, 0.1), f.T(0, 0.22, 0.14), f.T(-0.17, 0.2, 0.1)]], { folds: 3, amp: 0.018, thick: 0.022, top: 1 });
    s.limb([-0.2, 1.2, 0.27], [0.3, 1.04, 0.27], 0.018, 0.024, { k: 0.008 });
    paddle([0.36, 0.0, 0.06], [0.32, 0.95, 0.02], 0.09); paddle([-0.36, 0.0, -0.02], [-0.33, 0.9, -0.05], 0.09);
  });
  // wreathed, looking aside, one arm hanging before a paddle
  river(2, { female: true, dress: 'gown', hair: 'long', side: -3, head: { yaw: -42, pitch: 2 }, footL: [0.14, 0.08, 0.13], footR: [-0.1, 0.08, 0], kneeL: [0.25, 0, 1], handL: [0.34, 0.86, 0.17], elbowL: [0.9, 0, -0.2], handR: [-0.2, 1.1, 0.22], elbowR: [-1, -0.2, -0.1] }, (f) => {
    garland(s, f, 1.35);
    for (const q of [-1, 1]) tresses(s, f, q, 0.48, false);
    paddle([0.36, 0.0, 0.14], [0.36, 0.84, 0.17], 0.13);
    drape(s, [0.05, -0.05, -0.16].map((y, i) => [-150, -90, -30, 30, 90, 150].map((a): V3 => f.T(Math.sin(a * RAD) * (0.19 + i * 0.02), y - 0.08 * Math.sin(a * RAD), Math.cos(a * RAD) * (0.17 + i * 0.02)))), { folds: 3, amp: 0.025, thick: 0.03, top: 1 });
  });
  // the bearded river with his hand on the tiller
  river(3, { dress: 'robe', hair: 'long', beard: 'full', age: 0.6, head: { yaw: 8, pitch: 6 }, footL: [0.12, 0.08, 0.0], footR: [-0.12, 0.08, 0.15], handR: [-0.27, 1.05, 0.3], elbowR: [-0.8, -0.4, -0.2], handL: [0.24, 0.82, 0.16], cloak: { hem: 0.05, wide: 0.27 } }, (f) => {
    garland(s, f, 0.9);
    s.limb([-0.33, 0.0, 0.34], [-0.28, 1.08, 0.32], 0.028, 0.024, { k: 0.008 });
    s.limb([-0.36, 1.1, 0.33], [-0.14, 1.07, 0.32], 0.028, 0.026, { k: 0.01 });
  });

  // Austria with mural crown, lance and the shield of the double eagle
  s.at({ pos: [0, 5.92, 0], scale: 1.16 }, () => {
    figure(s, 0.031, { female: true, dress: 'gown', hair: 'bun', headScale: 1.06, twist: -4, head: { yaw: 14, pitch: 6 }, footL: [0.12, 0.08, 0.0], footR: [-0.12, 0.08, 0.16], kneeR: [-0.2, 0, 1], handR: [-0.38, 1.62, 0.16], elbowR: [-0.8, -0.5, -0.1], holdR: [0.02, 1, 0.02], handL: [0.3, 1.16, 0.28], elbowL: [0.9, 0.1, -0.3], cloak: { hem: 0.04, wide: 0.34, clasp: 'cord' } }, (f) => {
      const g = f.j.gripR;
      s.detail(() => {
        s.limb([g[0] + 0.05, 0.0, g[2] - 0.06], [g[0] - 0.015, 2.12, g[2] + 0.02], 0.014, 0.012, { k: 0.004 });
        s.tube([[g[0] - 0.015, 2.1, g[2] + 0.02], [g[0] - 0.018, 2.17, g[2] + 0.02], [g[0] - 0.02, 2.28, g[2] + 0.022]], [0.012, 0.034, 0.004], { k: 0.004 });
      }, 0.0125, 0.6);
      s.detail(() => {
        s.drum(f.H(0, 0.1, -0.015), f.H(0, 0.15, -0.015), 0.085, { k: 0.008 });
        for (let i = 0; i < 6; i++) { const a = i * 60 * RAD; s.drum(f.H(Math.sin(a) * 0.075, 0.1, Math.cos(a) * 0.075 - 0.015), f.H(Math.sin(a) * 0.08, 0.215, Math.cos(a) * 0.08 - 0.015), 0.026, { k: 0.004 }); s.ring(f.H(Math.sin(a) * 0.08, 0.205, Math.cos(a) * 0.08 - 0.015), 0.024, 0.009, f.j.headUp, { k: 0.002 }); }
      }, 0.013, 0.8);
      // mantle gathered across the front to the shield arm
      drape(s, [[f.T(-0.2, 0.06, 0.02), f.T(-0.1, 0.13, 0.16), f.T(0.06, 0.2, 0.18), f.T(0.22, 0.27, 0.08)], [f.T(-0.24, -0.1, 0.05), f.T(-0.1, -0.04, 0.2), f.T(0.08, 0.05, 0.21), f.T(0.25, 0.14, 0.12)], [f.T(-0.25, -0.45, 0.06), f.T(-0.1, -0.4, 0.23), f.T(0.08, -0.32, 0.23), f.T(0.26, -0.2, 0.12)], [f.T(-0.24, -0.8, 0.05), f.T(-0.08, -0.74, 0.24), f.T(0.1, -0.62, 0.23), f.T(0.27, -0.5, 0.12)]], { folds: 6, amp: 0.028, thick: 0.03, top: 0.7, hem: 0.02 });
    });
    s.at({ pos: [0.3, 0.58, 0.27], ry: 38, rx: -4 }, () => s.piece(() => {
      const W = [0.2, 0.235, 0.24, 0.215, 0.14, 0.012];
      const Y = [0.56, 0.3, 0.05, -0.2, -0.42, -0.58];
      s.sheet(Y.map((y, i) => [-1, -0.5, 0, 0.5, 1].map((u): V3 => [u * W[i], y, 0.06 - 0.06 * u * u])), 0.035, { k: 0.01 });
      for (const q of [-1, 1]) s.tube(Y.map((y, i): V3 => [q * W[i], y, 0.01]), 0.016, { k: 0.006 });
      s.tube([[-0.2, 0.56, 0.01], [0, 0.56, 0.07], [0.2, 0.56, 0.01]], 0.016, { k: 0.006 });
      // double eagle and crown, lily below
      const z = 0.085;
      s.ell([0, 0.18, z], [0.07, 0.1, 0.022], { k: 0.006 });
      for (const q of [-1, 1]) {
        s.tube([[q * 0.02, 0.26, z], [q * 0.05, 0.33, z], [q * 0.085, 0.33, z - 0.005]], [0.022, 0.018, 0.008], { k: 0.006 });
        for (let i = 0; i < 6; i++) s.limb([q * 0.06, 0.24 - i * 0.02, z - 0.004], [q * (0.17 - i * 0.008), 0.3 - i * 0.055, z - 0.025], 0.014, 0.009, { k: 0.003 });
        s.limb([q * 0.03, 0.09, z], [q * 0.09, 0.0, z - 0.008], 0.014, 0.008, { k: 0.004 });
        s.tube([[q * 0.01, -0.34, z - 0.01], [q * 0.05, -0.27, z - 0.012], [q * 0.07, -0.31, z - 0.015]], [0.012, 0.012, 0.005], { k: 0.004 });
      }
      s.limb([0, 0.1, z], [0, -0.02, z], 0.03, 0.02, { k: 0.006 });
      s.ell([0, 0.39, z - 0.005], [0.04, 0.028, 0.02], { k: 0.004 });
      s.limb([0, -0.2, z], [0, -0.44, z - 0.01], 0.012, 0.008, { k: 0.004 });
    }, 0.0145));
  });
}

// ------------------------------------------------------------------ Donaunixenbrunnen
const DARK = '#5e574a';
const RED = '#79594d';

function nixieFountain(s: Sculpt) {
  s.nearTris = 145000;
  s.farTris = 15000;
  s.lathe([[1.86, 0], [1.86, 0.1], [1.83, 0.13], [0, 0.13]], '#6f6d69', 56);
  // basin of Adnet marble: three lobes between three angular corners
  const plan = (off: number): P2 => {
    const R = lobed(3, 0.72, 0.74, off);
    return R.map(([x, z], i) => {
      const a = (i / R.length) * Math.PI * 2;
      const d = a - Math.PI - Math.round((a - Math.PI) / (Math.PI * 2 / 3)) * (Math.PI * 2 / 3);
      // straight-fronted corner, 0.5 m broad
      const c = Math.abs(Math.tan(d)) * (1.44 + off) < 0.27 + off * 0.5 ? (1.44 + off) / Math.cos(d) : 0;
      const q = Math.max(Math.hypot(x, z), c);
      return [Math.sin(a) * q, Math.cos(a) * q];
    });
  };
  turned(s, plan, [[-0.22, 0.13], [-0.21, 0.24], [-0.26, 0.27], [-0.32, 0.36], [-0.33, 0.42], [-0.24, 0.46], [-0.13, 0.55], [-0.06, 0.65], [-0.06, 0.72], [-0.09, 0.76], [-0.02, 0.82]], RED);
  wall(s, plan(-0.24), plan(0.02), 0.82, 0.92, RED);
  wall(s, plan(-0.2), plan(-0.02), 0.92, 0.94, '#93695b');
  s.water(plan(-0.2), 0.86);
  // pale veins of the marble
  s.nearOnly(() => { for (let i = 0; i < 150; i++) { const o = plan(-0.04), k = Math.floor(rnd(i, 3) * o.length), [x, z] = o[k], y = 0.6 + rnd(i, 5) * 0.12; s.block([x, y, z], [0.02 + 0.08 * rnd(i, 1), 0.008, 0.02], '#a88b7d', { ry: (k / o.length) * 360, rz: rnd(i, 2) * 180 }); } });
  s.tone = DARK;
  // fluted stem and its two leaf capitals
  s.lathe([[0.3, 0.8], [0.3, 0.92], [0.25, 0.98], [0.21, 1.02], [0.2, 1.62], [0.25, 1.65], [0.25, 1.69], [0.2, 1.72], [0.28, 1.95], [0.2, 2.06], [0, 2.06]], DARK, 32);
  for (let i = 0; i < 16; i++) s.lathe([[0.022, 1.02], [0.022, 1.58], [0, 1.6]], DARK, 6, Math.sin((i / 16) * 6.2832) * 0.205, Math.cos((i / 16) * 6.2832) * 0.205);
  const leaf = (r0: number, y0: number, r1: number, y1: number, w: number) => run(s, spline([[0, y0, r0], [0, lerp([0, y0, 0], [0, y1, 0], 0.55)[1], (r0 * 2 + r1) / 3], [0, y1, r1], [0, y1 - 0.03, r1 + 0.03]], 3), [w * 0.7, w, w * 1.05, w, w * 0.9, w * 0.8, w * 0.6, w * 0.45, w * 0.3], { k: 0.006, squash: [[0, 0.3, 1], 0.4], folds: { n: 5, amp: w * 0.16 } });
  s.piece(() => {
    for (let i = 0; i < 12; i++) s.at({ ry: i * 30 }, () => leaf(0.2, 1.7, i % 2 ? 0.36 : 0.42, i % 2 ? 1.86 : 1.96, 0.06));
    for (let i = 0; i < 12; i++) s.at({ ry: 15 + i * 30 }, () => leaf(0.2, 1.52, 0.26, 1.63, 0.035));
    // little monsters spouting between the shells
    for (let i = 0; i < 3; i++) s.at({ ry: i * 120 }, () => {
      run(s, spline([[0, 1.86, 0.34], [0, 1.93, 0.46], [0, 1.9, 0.58], [0, 1.92, 0.66]], 3), [0.05, 0.05, 0.045, 0.05], { k: 0.012 });
      for (const q of [-1, 1]) { s.tube([[q * 0.03, 1.94, 0.5], [q * 0.14, 2.0, 0.44], [q * 0.2, 1.94, 0.34]], [0.03, 0.03, 0.01], { k: 0.01, squash: [[0, 1, 0], 0.5] }); s.limb([q * 0.03, 1.96, 0.64], [q * 0.05, 2.02, 0.62], 0.014, 0.005, { k: 0.004 }); }
      s.limb([0, 1.9, 0.68], [0, 1.87, 0.74], 0.03, 0.022, { k: 0.008 });
    });
  }, 0.02);
  // bowl of three shells, a row of leaf bosses under the lip
  const B = (off: number) => lobed(3, 0.46, 0.57, off, 96, 60);
  turned(s, B, [[-0.34, 1.86], [-0.2, 1.92], [-0.08, 1.99], [-0.03, 2.05], [-0.05, 2.06], [-0.03, 2.08], [0, 2.13]], DARK);
  wall(s, B(-0.09), B(0.02), 2.13, 2.165, '#5d594c');
  s.water(B(-0.08), 2.14);
  s.piece(() => { const o = B(-0.015); for (let i = 2; i < 96; i += 4) { const a = (i / 96) * Math.PI * 2; for (const q of [-1, 0, 1]) s.ell([o[i][0] + Math.cos(a) * q * 0.016, 2.095 + (q ? 0.008 : -0.006), o[i][1] - Math.sin(a) * q * 0.016], [0.015, 0.024, 0.014], { k: 0.004 }); } }, 0.013);
  // the three nixies round the stem, hands joined, their tails crossed
  for (let i = 0; i < 3; i++) s.at({ ry: i * 120 }, () => {
    s.at({ pos: [0, 0.84, 0.32], scale: 0.72 }, () => figure(s, 0.021, { female: true, dress: 'nude', hair: 'long', headScale: 1.04, pelvis: [0, 0.38, 0.02], lean: 4, footL: [0.12, 0.1, 0.02], footR: [-0.12, 0.1, 0.02], head: { yaw: i * 14 - 14, pitch: 6 }, handL: [0.5, 1.02, -0.32], elbowL: [0.8, -0.2, 0.6], handR: [-0.5, 1.02, -0.32], elbowR: [-0.8, -0.2, 0.6], palmL: { palm: [0, 0, 1], curl: 0.3 }, palmR: { palm: [0, 0, 1], curl: 0.3 } }, (f) => {
      garland(s, f, 0.8);
      for (const q of [-1, 1]) {
        tresses(s, f, q, 0.18, true);
        // scaly tail for each leg, curling up beside the stem
        run(s, spline([f.T(q * 0.07, 0.02, 0.0), [q * 0.13, 0.12, 0.12], [q * 0.3, -0.02, 0.06], [q * 0.44, 0.02, -0.12], [q * 0.44, 0.2, -0.24], [q * 0.36, 0.34, -0.3]], 4), Array.from({ length: 21 }, (_, k) => 0.115 - 0.078 * (k / 20)), { k: 0.02, bump: { size: 0.035, amp: 0.005 } });
        for (const e of [-1, 1]) run(s, spline([[q * 0.36, 0.33, -0.3], [q * (0.36 + e * 0.08), 0.42, -0.29], [q * (0.36 + e * 0.17), 0.46, -0.26]], 2), [0.035, 0.05, 0.04, 0.02, 0.006], { k: 0.008, squash: [[0, 0, 1], 0.4] });
        s.ring(lerp(q > 0 ? f.j.elbowL : f.j.elbowR, q > 0 ? f.j.shoulderL : f.j.shoulderR, 0.3), 0.042, 0.009, norm(sub(q > 0 ? f.j.elbowL : f.j.elbowR, q > 0 ? f.j.shoulderL : f.j.shoulderR)), { k: 0.003 });
      }
      // leaves and shells round the hips
      s.detail(() => { for (let k = 0; k < 18; k++) { const a = (-170 + k * 20) * RAD; const r = 0.155 + 0.012 * (k % 2); s.tube([f.T(Math.sin(a) * r, 0.06, Math.cos(a) * r * 0.82), f.T(Math.sin(a) * r * 1.16, -0.03, Math.cos(a) * r), f.T(Math.sin(a) * r * 1.2, -0.13 - 0.04 * (k % 3), Math.cos(a) * r * 1.02)], [0.02, 0.036, 0.008], { k: 0.006 }); } }, 0.015, 0.8);
    }));
    // spray basin at her feet
    s.piece(() => { s.ell([0, 0.86, 0.44], [0.13, 0.05, 0.09], { k: 0.02 }); for (let k = 0; k < 7; k++) s.ell([Math.sin((k - 3) * 0.5) * 0.12, 0.89, 0.44 + Math.cos((k - 3) * 0.5) * 0.08], [0.022, 0.045, 0.018], { k: 0.008 }); }, 0.02);
  });
  // cup of leaves, then a bundle of three shafts with the three men before it
  s.lathe([[0.18, 2.06], [0.18, 2.16], [0.24, 2.2], [0.3, 2.36], [0.34, 2.42], [0.34, 2.46], [0, 2.46]], DARK, 32);
  for (let i = 0; i < 3; i++) { const a = i * 120 * RAD; s.lathe([[0.075, 2.46], [0.075, 2.56], [0.055, 2.58], [0.055, 3.36], [0.075, 3.4], [0.08, 3.48], [0, 3.48]], DARK, 14, Math.sin(a) * 0.12, Math.cos(a) * 0.12); }
  s.lathe([[0.1, 3.3], [0.12, 3.44], [0.2, 3.48], [0.32, 3.62], [0.36, 3.68], [0.375, 3.7], [0.37, 3.74], [0.3, 3.76], [0.2, 3.77], [0.2, 3.8], [0, 3.82]], DARK, 36);
  s.piece(() => {
    for (let i = 0; i < 12; i++) s.at({ ry: i * 30 }, () => leaf(0.19, 2.18, 0.34, 2.38, 0.05));
    for (let i = 0; i < 12; i++) s.at({ ry: 15 + i * 30 }, () => leaf(0.17, 3.44, 0.33, 3.62, 0.045));
    // heads of fish spouting from the upper capital
    for (let i = 0; i < 6; i++) s.at({ ry: 30 + i * 60 }, () => { s.tube([[0, 3.62, 0.24], [0, 3.58, 0.36], [0, 3.53, 0.42]], [0.03, 0.03, 0.016], { k: 0.01 }); s.limb([0, 3.6, 0.3], [0, 3.5, 0.34], 0.02, 0.006, { k: 0.008 }); });
    // wreath and shells under the crowning figure
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832; s.ball([Math.sin(a) * 0.25, 3.8 + 0.012 * Math.sin(i * 5), Math.cos(a) * 0.25], 0.03, { k: 0.008 }); }
    for (let i = 0; i < 6; i++) s.at({ ry: i * 60 }, () => { for (let k = -3; k <= 3; k++) s.limb([0, 3.82, 0.2], [Math.sin(k * 0.32) * 0.11, 3.82 + Math.cos(k * 0.32) * 0.12, 0.17], 0.012, 0.018, { k: 0.005 }); });
  }, 0.018);
  s.lathe([[0.2, 3.78], [0.17, 3.94], [0.19, 3.96], [0.19, 4.0], [0.15, 4.03], [0, 4.03]], DARK, 28);
  const man = (i: number, o: HumanOpt, extra: (f: Fig) => void) => s.at({ ry: 60 + i * 120 }, () => s.at({ pos: [0, 2.46, 0.2], scale: 0.56 }, () => figure(s, 0.0175, { headScale: 1.06, ...o }, extra)));
  // merchant: cloak, purse and staff
  man(0, { dress: 'tunic', hem: 0.72, hair: 'short', beard: 'short', hat: 'cap', head: { yaw: 6 }, footL: [0.13, 0.08, 0.02], footR: [-0.12, 0.08, 0.14], handL: [0.24, 1.0, 0.18], elbowL: [0.9, 0, -0.3], handR: [-0.42, 0.98, 0.16], elbowR: [-0.8, 0.1, -0.2], cloak: { hem: 0.35, wide: 0.42, clasp: 'cord' } }, (f) => {
    s.limb([-0.46, 0.02, 0.2], [-0.42, 1.0, 0.18], 0.018, 0.02, { k: 0.006 });
    s.ell(add(f.j.handL, [0.02, -0.12, 0.04]), [0.06, 0.09, 0.05], { k: 0.01 });
  });
  // fisherman: open shirt, oar
  man(1, { dress: 'trousers', hair: 'curly', twist: 6, head: { yaw: -10, pitch: 4 }, footL: [0.13, 0.08, 0.16], footR: [-0.12, 0.08, 0], kneeL: [0.2, 0, 1], handL: [0.4, 0.92, 0.2], elbowL: [0.9, 0.1, -0.2], handR: [-0.32, 0.86, 0.1], elbowR: [-0.9, 0, -0.3] }, (f) => {
    drape(s, [[f.T(0.17, 0.5, 0.05), f.T(0.06, 0.4, 0.13)], [f.T(0.21, 0.25, 0.06), f.T(0.08, 0.2, 0.15)], [f.T(0.2, 0.02, 0.06), f.T(0.05, 0, 0.16)]], { folds: 3, amp: 0.02, thick: 0.02 });
    s.limb([0.44, 0.5, 0.2], [0.4, 1.0, 0.2], 0.018, 0.018, { k: 0.006 });
    s.sheet([[[0.42, 0.02, 0.22], [0.52, 0.02, 0.22]], [[0.38, 0.3, 0.21], [0.54, 0.3, 0.21]], [[0.42, 0.56, 0.2], [0.46, 0.56, 0.2]]], 0.03, { k: 0.01 });
  });
  // shipwright: hand at his chin, axe on the ground
  man(2, { dress: 'tunic', hem: 0.62, hair: 'long', beard: 'full', head: { yaw: 14, pitch: 10 }, footL: [0.13, 0.08, 0], footR: [-0.12, 0.08, 0.15], handR: [-0.06, 1.5, 0.2], elbowR: [-0.6, -0.8, 0.3], handL: [0.12, 1.12, 0.22], elbowL: [0.9, -0.2, 0] }, () => {
    s.limb([-0.36, 0.04, 0.2], [-0.3, 0.85, 0.16], 0.018, 0.018, { k: 0.006 });
    s.slab([-0.4, 0.1, 0.2], [0.16, 0.14, 0.03], 0.01, { k: 0.008 });
  });
  // the Danube nixie: fish on her raised right hand, net and hair in the left
  s.at({ pos: [0, 4.03, 0], scale: 0.64 }, () => figure(s, 0.0165, { female: true, dress: 'nude', hair: 'long', headScale: 1.04, pelvis: [0.03, 0.96, 0], side: 5, twist: -6, head: { yaw: -12, pitch: 14, tilt: -6 }, footL: [0.05, 0.08, -0.02], footR: [-0.09, 0.08, 0.1], kneeR: [0.1, 0, 1], handR: [-0.32, 1.44, 0.24], elbowR: [-0.5, -1, -0.1], palmR: { palm: [0, 1, 0.2], dir: [-0.7, 0.2, 0.5], curl: 0.2 }, handL: [0.24, 1.3, 0.16], elbowL: [0.9, -0.4, -0.3] }, (f) => {
    garland(s, f, 0.9);
    for (const q of [-1, 1]) tresses(s, f, q, 0.4, false);
    tresses(s, f, 1, 0.28, true);
    const h = add(f.j.handR, [-0.05, 0.06, 0.05]);
    s.tube([add(h, [-0.13, 0.03, 0.05]), add(h, [-0.05, 0.0, 0.02]), h, add(h, [0.07, 0.02, -0.04]), add(h, [0.13, 0.06, -0.07])], [0.012, 0.03, 0.034, 0.018, 0.026], { k: 0.006 });
    // cloth wound low on the hips, falling to the ground
    drape(s, [0.03, -0.12, -0.38, -0.66, -0.86].map((y, i) => [-165, -120, -75, -30, 15, 60, 105, 150].map((a): V3 => { const r = [0.185, 0.21, 0.2, 0.165, 0.18][i]; return [f.j.pelvis[0] * (1 - i * 0.2) + Math.sin(a * RAD) * r, f.j.pelvis[1] + y - (i < 2 ? 0.06 * Math.sin(a * RAD) : 0), Math.cos(a * RAD) * r * 0.92 + 0.02]; })), { folds: 8, amp: 0.026, thick: 0.026, top: 0.6, hem: 0.02 });
    run(s, spline([f.T(-0.17, 0.0, 0.1), f.T(0, -0.02, 0.19), f.T(0.17, 0.1, 0.12), f.T(0.22, 0.24, 0.12)], 4), 0.03, { k: 0.012, folds: { n: 4, amp: 0.008, twist: 1 } });
    run(s, spline([f.T(0.24, 0.28, 0.13), f.T(0.27, 0.0, 0.1), f.T(0.24, -0.3, 0.08), f.T(0.26, -0.5, 0.08)], 3), [0.03, 0.045, 0.05, 0.04, 0.02], { k: 0.012, folds: { n: 5, amp: 0.01 } });
  }));
}

export default works(
  {
    id: 'austriabrunnen',
    name: 'Austriabrunnen',
    place: 'Freyung',
    artist: 'Ludwig Schwanthaler',
    year: '1846',
    about: 'Given by the citizens of Vienna under Ferdinand I. Austria, with mural crown, lance and shield, stands on an oak above the rivers Danube, Elbe, Vistula and Po.',
    x: -319.8,
    z: -616.5,
    facing: 180,
    photo: 'austriabrunnen',
    clear: 5,
    jets: [0, 90, 180, 270].map((a) => ({ from: [Math.sin(a * RAD) * 0.95, 1.5, Math.cos(a * RAD) * 0.95] as V3, v: [Math.sin(a * RAD) * 0.9, 0.6, Math.cos(a * RAD) * 0.9] as V3, n: 6 })),
    build: austriaFountain,
  },
  {
    id: 'donaunixenbrunnen',
    name: 'Donaunixenbrunnen',
    place: 'Palais Ferstel, passage court',
    artist: 'Anton Dominik Fernkorn',
    year: '1861',
    about: 'The Danube nixie with a fish in her hand, above a merchant, a fisherman and a shipwright; three mermaids circle the stem below. It stands in the glass-roofed court of the passage.',
    x: -353.7,
    z: -524.4,
    facing: 150,
    photo: 'donaunixenbrunnen',
    // stands free in the court: the tour may flatten the palace round it
    wall: 'none',
    clear: 2,
    jets: [0, 120, 240].map((a) => ({ from: [Math.sin(a * RAD) * 0.76, 1.87, Math.cos(a * RAD) * 0.76] as V3, v: [Math.sin(a * RAD) * 0.15, -0.1, Math.cos(a * RAD) * 0.15] as V3, n: 6 })),
    build: nixieFountain,
  }
);
