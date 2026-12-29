import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { boss, cable, field, leaf, plate, scroll } from '../ornament.ts';
import { D2R, SIDES, TAU, buttons, coat, crease, man, mass, necktie, pose, pulls, revers, ribbonWall, shoe, sleeve, softRect, stud, trousers, turnTo, veil, vest, type Ctx, type Posed, type V2 } from './park-lib.ts';

// ------------------------------------------------------------------ the gilded violinist
/** violin at p: axis from the end button to the scroll, n = up out of its belly; 0.6 long */
function violin(s: Sculpt, p: V3, axis: V3, n: V3, k = 1.08) {
  const { rx, ry, rz } = turnTo(axis, n);
  s.at({ pos: p, rx, ry, rz, scale: k }, () => {
    const half = spline([[0.004, 0, 0], [0.05, 0.004, 0], [0.09, 0.03, 0], [0.103, 0.072, 0], [0.092, 0.115, 0], [0.074, 0.14, 0], [0.079, 0.15, 0], [0.062, 0.168, 0], [0.055, 0.19, 0], [0.057, 0.21, 0], [0.071, 0.228, 0], [0.066, 0.238, 0], [0.079, 0.262, 0], [0.083, 0.295, 0], [0.07, 0.33, 0], [0.04, 0.35, 0], [0.012, 0.355, 0]], 2);
    const line: V2[] = [...half.map(([x, y]): V2 => [x, y]), ...half.map(([x, y]): V2 => [-x, y]).reverse()];
    const small = line.map(([x, y]): V2 => [x * 0.95, 0.178 + (y - 0.178) * 0.972]);
    plate(s, small, -0.017, 0.017, { far: true, front: null });
    for (const [a, b] of [[0.015, 0.021], [-0.021, -0.015]]) plate(s, line, a, b, { front: null });
    const dome = (x: number, y: number) => 0.021 + 0.017 * Math.max(0, 1 - (x / 0.09) ** 2) * Math.max(0, 1 - (y / 0.17) ** 2);
    s.at({ pos: [0, 0.178, 0] }, () => { for (const ry of [0, 180]) s.at({ ry }, () => field(s, line.map(([x, y]) => [x, y - 0.178]), dome, { far: true })); });
    // fingerboard, neck, tailpiece, bridge, strings
    s.frustum([[-0.012, 0.028], [0.012, 0.028], [0.012, 0.04], [-0.012, 0.04]], [[-0.012, 0.028], [0.012, 0.028], [0.012, 0.036], [-0.012, 0.036]], 0.225, 0.5);
    s.block([0, 0.07, 0.036], [0.034, 0.1, 0.008]);
    s.block([0, 0.16, 0.044], [0.042, 0.006, 0.03]);
    cable(s, [[0, 0.33, 0.004], [0, 0.4, 0.014], [0, 0.49, 0.02], [0, 0.53, 0.01]], 0.0145, { n: 7, front: null, far: true });
    for (const x of [-0.009, -0.003, 0.003, 0.009]) cable(s, [[x * 1.4, 0.11, 0.041], [x * 1.5, 0.16, 0.06], [x, 0.5, 0.042]], 0.0013, { n: 3, front: null });
    for (const sx of SIDES) cable(s, spline([[sx * 0.026, 0.19, 0.035], [sx * 0.033, 0.178, 0.033], [sx * 0.029, 0.16, 0.035], [sx * 0.042, 0.142, 0.031], [sx * 0.046, 0.128, 0.03]], 3), 0.003, { m: '#6b4a10', n: 4 });
    // peg box, pegs, scroll
    cable(s, [[0, 0.5, 0.012], [0, 0.55, 0.004], [0, 0.6, -0.012]], 0.0145, { n: 6, front: null, far: true });
    for (const [y, q] of [[0.525, 1], [0.54, -1], [0.56, 1], [0.575, -1]]) { cable(s, [[-0.02 * q, y, 0.0], [0.045 * q, y, 0.0]], 0.0042, { n: 5, front: null }); boss(s, [0.045 * q, y, 0], [0, 1, 0], [0, 0, 1], [q, 0, 0], [0.013, 0.009, 0.014], { n: 7, front: null }); boss(s, [0.045 * q, y, 0], [0, 1, 0], [0, 0, 1], [-q, 0, 0], [0.013, 0.009, 0.008], { n: 7, front: null }); }
    const coil = Array.from({ length: 27 }, (_, i): V3 => { const t = i / 26, a = -0.5 + t * TAU * 1.45, r = 0.031 * (1 - 0.75 * t); return [0, 0.612 + Math.sin(a) * r, -0.004 - Math.cos(a) * r * 0.9]; });
    cable(s, coil, (t) => 0.0125 - 0.003 * t, { n: 6, front: null });
    for (const q of SIDES) boss(s, [q * 0.006, 0.612, -0.004], [0, 1, 0], [0, 0, 1], [q, 0, 0], [0.012, 0.012, 0.018], { n: 8, front: null });
  });
}
function strauss(s: Sculpt) {
  s.at({ ry: 0 }, () => {
    const axis = norm([0.72, -0.02, 0.66]), n = norm(add([0, 0.86, 0], mul(norm(cross(axis, [0, 1, 0])), 0.42))), end: V3 = [0.05, 1.475, 0.1];
    const V = (t: number, d = 0): V3 => add(add(end, mul(axis, t)), mul(n, d));
    const heel: V3 = [-0.41, 1.36, 0.4], cross0 = V(0.19, 0.072), tip = add(heel, mul(norm(sub(cross0, heel)), 0.74)), bow = norm(sub(tip, heel));
    man(s, 1, {
      girth: 0.86, pelvis: [0.035, 0.95, -0.01], lean: -2, side: -2, twist: 4, muscle: 0, hair: 'none', beard: undefined, age: 0.6, headScale: 1.1,
      head: { yaw: 24, pitch: 7, tilt: 6 }, traits: { nose: 1.12, hook: 0.35, hollow: 0.75, long: 1.03, jaw: 0.95, chin: 1.05, brow: 1.15, frown: 0.25 },
      footL: [0.055, 0.075, -0.07], footR: [-0.035, 0.075, 0.16], kneeL: [0.1, 0, 1], kneeR: [0.05, 0, 1], toes: 24,
      handL: V(0.47, 0.0), elbowL: [0.15, -1, 0.1], holdL: axis, handR: heel, elbowR: [-0.9, -0.55, -0.1], holdR: bow, gripRadius: 0.013,
    }, (c) => {
      const { j, T, H } = c;
      vest(c, { w: 0.15, low: -0.06, flare: 0.98 });
      trousers(c, { r: 0.063, amp: 0.012, end: 0.03, hem: 0.062 });
      for (const sg of SIDES) shoe(c, sg, { toe: 24 });
      for (const sg of SIDES) sleeve(c, sg, 0.05, { amp: 0.014, folds: 5, end: 1.72 });
      const G = coat(c, { w: 0.18, waist: 0.13, front: [30, 26, 52, 98], hem: 0.44, flare: 0.165, amp: 0.024, folds: 8, back: 0.05, mid: 0 });
      c.p(() => {
        revers(c, G, { y: 0.14, w: 0.062 });
        necktie(c, 'bow');
        pulls(c, 0.16, 0.012);
        crease(c, [[0, 0.44], [0.004, 0.3], [0.002, 0.02]], 0.007, { cut: true, k: 0.006 });
        buttons(c, 0.022, 0.4, 0.022, 0.05, 6, 0.013);
        for (const q of SIDES) s.tube([T(q * 0.004, -0.045, 0.2), T(q * 0.06, -0.07, 0.18), T(q * 0.14, -0.055, 0.12)].map((p) => p), 0.009, { k: 0.006 });
        for (const e of [0, 1]) s.tube(G.slice(3).map((r) => r[e ? r.length - 1 : 0]), 0.0185, { k: 0.004 });
        // tail seam and the two buttons at the back
        for (const q of SIDES) stud(s, T(q * 0.05, 0.06, -0.22), 0.015);
        crease(c, [[0, 0.5], [0, 0.2], [0, 0.02]], 0.006, { cut: true, k: 0.005, f: -1 });
        for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) { const d = norm(sub(A, E)), p = lerp(E, A, 0.7); s.ring(p, 0.046, 0.0095, d, { k: 0.004 }); s.drum(p, lerp(E, A, 0.86), 0.037, { k: 0.004 }); stud(s, add(p, mul(d, -0.03)), 0.012); }
      });
      c.f(() => {
        mass(c, { brow: 0.5, temple: 0.52, nape: -0.86, burns: -0.36, edge: 0.13, thick: (t, u) => 0.03 + 0.012 * Math.sin(Math.max(0, Math.min(180, t - 30)) * D2R) + 0.012 * Math.abs(u) ** 3, curl: [0.036, 0.019, 0.0042] });
        // moustache swept out, its ends curling up
        for (const sx of SIDES) for (const [d, l, r] of [[0, 1, 0.0088], [-0.006, 0.93, 0.0072], [0.0055, 0.88, 0.0066]]) {
          const q = spline([H(sx * 0.003, -0.05 + d * 0.5, 0.102), H(sx * 0.018, -0.054 + d, 0.103), H(sx * 0.036 * l, -0.063 + d, 0.093), H(sx * 0.054 * l, -0.063 + d * 0.7, 0.079), H(sx * 0.067 * l, -0.048 + d * 0.3, 0.075)], 3);
          s.tube(q, q.map((_, k) => r * (0.75 + 0.45 * Math.sin((k / 12) * 2.6)) * (k > 9 ? 0.75 : 1)), { k: 0.003 });
        }
      });
    }, 0.018);
    violin(s, end, axis, n);
    // bow
    cable(s, [0, 0.25, 0.5, 0.75, 1].map((t) => add(lerp(add(heel, mul(bow, -0.05)), tip, t), [0, 0.008 - 0.02 * Math.sin(t * Math.PI), 0])), 0.0058, { n: 6, front: null, far: true });
    const lo = add(heel, add(mul(bow, 0.0), [0, -0.024, 0])), hi = add(tip, [0, -0.02, 0]);
    cable(s, [lo, hi], 0.0042, { n: 5, front: null });
    s.limb(add(heel, mul(bow, -0.02)), add(lo, mul(bow, -0.02)), 0.009, 0.011, { k: 0.004 });
    cable(s, [add(tip, [0, 0.01, 0]), add(hi, mul(bow, 0.006))], 0.0075, { n: 5, front: null });
  });
}

// ------------------------------------------------------------------ the marble arch
/** point of the arch from a pixel of the frontal photograph, z metres before the wall */
const A = (px: number, py: number, z = 0): V3 => [(px - 476) / 160, (985 - py) / 160, z];
const RI = 1.37, YI = 3.72, XO = 2.52, YS = 5.2;
const OPEN = Array.from({ length: 41 }, (_, i): V2 => { const a = (i / 40) * Math.PI; return [-Math.cos(a) * RI, YI + Math.sin(a) * RI]; });
/** upper edge of the wall: shoulders, a sweep, the flat arc */
const top = (x: number) => { const u = Math.abs(x); return u > 1.95 ? YS + 0.1 * Math.max(0, 1 - (u - 1.95) / 0.35) ** 2 : 5.3 + 0.62 * (1 - (u / 1.95) ** 2); };
const RIM: V2[] = [...[0, 1.3, 2.6, 3.9].map((y): V2 => [-XO, 1 + y]), [-XO, YS], ...Array.from({ length: 29 }, (_, i): V2 => { const x = -2.3 + (4.6 * i) / 28; return [x, top(x)]; }), [XO, YS], ...[3.9, 2.6, 1.3, 0].map((y): V2 => [XO, 1 + y])];
const DEEP = 0.92;
function wall(s: Sculpt) {
  // outer line shared out evenly by angle to the points of the opening
  const outer = OPEN.map(([x, y]): V2 => {
    const dx = x, dy = y - YI + 0.0001; let t = 10;
    for (let k = 1; k < 10; k += 0.002) { const X = dx * k, Y = YI + dy * k; if (Math.abs(X) >= XO || Y >= (Math.abs(X) > 2.3 ? YS : top(X))) { t = k; break; } }
    return [dx * t, YI + dy * t];
  });
  ribbonWall(s, OPEN, outer, -DEEP, 0);
  for (const q of SIDES) s.block([q * (RI + XO) / 2, YI / 2, -DEEP / 2], [XO - RI, YI, DEEP]);
  // rebated outer frame behind the front
  for (const q of SIDES) s.block([q * (XO + 0.05), 2.55, -DEEP / 2 - 0.1], [0.16, 5.0, DEEP - 0.22]);
  s.block([0, 0.75, -DEEP / 2], [2 * RI + 0.1, 1.5, DEEP]);
  // stepped foot with its sweeping ends
  s.block([0, 0.42, -0.42], [5.5, 0.84, 1.1]);
  for (const q of SIDES) s.block([q * 2.1, 0.36, -0.3], [1.3, 0.72, 1.06]);
  for (const q of SIDES) {
    s.block([q * 2.8, 0.6, -0.42], [0.5, 1.2, 1.02]);
    const pr = Array.from({ length: 13 }, (_, i): V2 => { const t = i / 12; return [q * (3.04 + 0.62 * t), 0.34 + 0.66 * (1 - Math.sin(t * Math.PI / 2)) ** 1.0]; });
    ribbonWall(s, pr.map(([x]) => [x, 0]), pr, -0.9, 0.06);
  }
}
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** crust of little leaves over the sides and the back, beaded leaf edge round front and opening, plant panels in the soffit */
function leafage(s: Sculpt) {
  let i = 0;
  const tuft = (p: V3, x: V3, y: V3, n: V3, r: number) => { const a = rnd(i++) * TAU, u = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), v = cross(n, u); boss(s, add(p, mul(n, -0.01)), u, v, n, [r * (0.9 + 0.3 * rnd(i++)), r * 0.72, r * (0.45 + 0.3 * rnd(i++))], { n: 5, front: null }); };
  const edge = (path: V3[], n: (i: number) => V3, r: number) => {
    let L = 0;
    for (let k = 1; k < path.length; k++) { const a = path[k - 1], b = path[k], d = sub(b, a), l = Math.hypot(...d); for (; L < l; L += r * 1.3) { const p = lerp(a, b, L / l), o = n(k), w = (rnd(i++) - 0.5) * r * 0.8; tuft(add(p, mul(o, -r * 0.35 + w)), norm(d), o, [0, 0, 1], r); tuft(add(p, [0, 0, -0.03 + w]), norm(d), [0, 0, 1], o, r * 0.85); } L -= l; }
  };
  const out = (path: V2[]) => (k: number): V3 => { const [a, b] = [path[k - 1], path[k]]; return norm([-(b[1] - a[1]), b[0] - a[0], 0]); };
  edge(RIM.map(([x, y]): V3 => [x, y, 0]), out(RIM), 0.052);
  const gate: V2[] = [[-RI, 1.7], [-RI, 2.7], ...OPEN, [RI, 2.7], [RI, 1.7]];
  edge(gate.map(([x, y]): V3 => [x, y, 0]), (k) => mul(out(gate)(k), -1), 0.044);
  s.at({ pos: [0, 0, -DEEP], ry: 180 }, () => edge(gate.map(([x, y]): V3 => [x, y, 0]), (k) => mul(out(gate)(k), -1), 0.044));
  // sides and back
  for (const q of SIDES) for (let y = 1.25; y < YS; y += 0.2) for (let z = -DEEP + 0.05; z < -0.16; z += 0.2) tuft([q * (XO + 0.12), y + 0.08 * rnd(i++), z + 0.08 * rnd(i++)], [0, 1, 0], [0, 0, 1], [q, 0, 0], 0.125);
  for (let y = 1.0; y < 5.95; y += 0.23) for (let x = -2.5; x <= 2.5; x += 0.23) { if (y > (Math.abs(x) > 2.3 ? YS : top(x)) - 0.05) continue; if (Math.abs(x) < RI + 0.12 && (y < YI || Math.hypot(x, y - YI) < RI + 0.12)) continue; tuft([x + 0.07 * rnd(i++), y + 0.07 * rnd(i++), -DEEP], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.145); }
  // soffit: mouldings and panels with a plant in each
  const D: Array<{ p: V3; t: V3; n: V3 }> = [];
  const line: V2[] = [...Array.from({ length: 12 }, (_, k): V2 => [-RI, 1.7 + (k * (YI - 1.7)) / 12]), ...OPEN, ...Array.from({ length: 12 }, (_, k): V2 => [RI, YI - ((k + 1) * (YI - 1.7)) / 12])];
  for (const z of [0.1, 0.19, 0.73, 0.82]) cable(s, line.map(([x, y]): V3 => { const n: V3 = y <= YI ? [-Math.sign(x), 0, 0] : norm([-x, YI - y, 0]); return add([x, y, -z], mul(n, 0.012)); }), z === 0.1 || z === 0.82 ? 0.024 : 0.013, { n: 5, front: null });
  let L = 0, last: V2 = line[0];
  for (const p of line) { const l = Math.hypot(p[0] - last[0], p[1] - last[1]); L += l; if (L >= 0.33) { const n: V3 = p[1] <= YI ? [-Math.sign(p[0]), 0, 0] : norm([-p[0], YI - p[1], 0]); D.push({ p: [p[0], p[1], -DEEP / 2], t: norm([p[0] - last[0], p[1] - last[1], 0]), n }); L = 0; } last = p; }
  D.forEach(({ p, t, n }, k) => {
    if (k % 2) { cable(s, [add(p, [0, 0, 0.25]), add(p, [0, 0, -0.25])], 0.018, { n: 4, front: null }); return; }
    const up = p[0] < 0 ? t : mul(t, -1);
    cable(s, [add(p, mul(up, -0.28)), add(p, mul(up, 0.2))], 0.011, { n: 4, front: null });
    for (let m = 0; m < 4; m++) for (const q of SIDES) leaf(s, add(add(p, mul(up, -0.25 + m * 0.13)), mul(n, 0.008)), norm(add(mul(up, 0.75), [0, 0, q])), n, 0.16 - m * 0.015, 0.035, { front: null });
    leaf(s, add(p, mul(up, 0.17)), up, n, 0.12, 0.04, { front: null });
  });
}
/** drapery thrown over the shin and hip: rows of [px, py, z] */
const P = (q: number[][]): V3[] => q.map(([x, y, z]) => A(x, y, z));
/** hair streaming from the head toward d (surrounding frame), l long in figure metres */
const flow = (d0: V3, l: number) => ({ j, D }: Posed) => s0.detail(() => {
  const d = norm(D(d0)), up = norm(sub(j.headUp, mul(d, j.headUp[0] * d[0] + j.headUp[1] * d[1] + j.headUp[2] * d[2]))), sd = cross(d, up), at = (t: number, u: number, v: number) => add(j.head, add(mul(d, t), add(mul(up, u), mul(sd, v))));
  for (let i = 0; i < 9; i++) {
    const g = (i % 5) / 2 - 1, e = i < 5 ? 0 : 0.03, L = l * (0.75 + 0.25 * Math.sin(i * 2.1));
    s0.tube(spline([at(0.02, 0.085 - e * 2 - 0.02 * Math.abs(g), g * 0.05), at(0.1, 0.06 + g * 0.03 - e, g * 0.06), at(0.1 + L * 0.35, 0.03 + g * 0.04 + 0.02 * Math.sin(i), g * 0.04), at(0.1 + L * 0.7, 0.05 + g * 0.05, g * 0.035), at(0.1 + L, 0.02 + g * 0.06, g * 0.02)], 3), Array.from({ length: 13 }, (_, k) => 0.024 * (1 - 0.065 * k)), { k: 0.008 });
  }
}, 0.018 * s0.scale, 0.7);
let s0: Sculpt;
function sea(s: Sculpt) {
  const n2 = (x: number, y: number) => Math.sin(x * 2.1 + 0.7) * Math.cos(y * 1.7 + x) + 0.5 * Math.sin(x * 4.3 - y * 3.1);
  // swelling water and cloth as one ground whose folds stream from the groups to the middle
  s.piece(() => {
    s.shape((x, y, z) => {
      const u = Math.abs(x), side = Math.min(1, Math.max(0, (u - 0.75) / 1.0)), sill = 1.55 - 0.03 * Math.cos(x * 5) + 0.9 * side * side * (3 - 2 * side) + 0.05 * Math.sin(x * 11);
      // folds: level swell in the middle, climbing round the groups toward the sides
      const flow = y * 36 + (x > 0 ? 9 : 7) * (u - 0.2) ** 2 * (1 + 0.6 * side) - 5 * u + 2.2 * n2(x, y) + 1.2 * n2(x * 2.3 + 4, y * 2.6);
      const f = Math.sin(flow), rid = 1 - Math.abs(Math.sin(flow / 2 + 0.4 * Math.sin(x * 5 + y * 3))), bulge = 0.17 + 0.2 * Math.exp(-(((u - 1.75) / 0.7) ** 2) - ((y - 1.15) / 0.55) ** 2) + 0.02 * n2(x * 1.4, y * 2);
      const am = 0.05 * (0.85 + 0.15 * Math.sin(x * 2.4 + y * 3)), h = bulge + am * (1.4 * rid * rid - 0.3) + 0.014 * Math.sin(flow * 0.5 + 1);
      const lo = 0.06 + 0.52 * Math.min(1, Math.max(0, (u - 1.15) / 0.5)) ** 2, edge = Math.min(sill - y, y - lo, 2.62 - u);
      const soft = Math.max(0, 0.12 - edge);
      return Math.max(z - h + soft * soft * 6, -0.5 - z, -edge) * 0.55;
    }, [0, 1.3, 0], 3.1);
    // curling crests
    for (const [x, y, r, q] of [[-0.78, 0.86, 0.17, 1], [-0.55, 1.05, 0.11, -1], [0.95, 0.62, 0.13, -1]]) for (let k = 0; k < 3; k++) s.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = 0.6 + (i / 14) * 4.6, w = r * (1.15 - 0.055 * i) * (1 - k * 0.24); return [x + q * Math.cos(a) * w * 1.25, y + Math.sin(a) * w, 0.26 + 0.05 * (1 - i / 14)]; }), [0.02, ...Array(13).fill(0.034 - k * 0.006), 0.012], { k: 0.03 });
  }, 0.036);
}
function reliefs(s: Sculpt) {
  s0 = s;
  const C = 0.033;
  // ---- right: seated woman seen from the back, legs streaming down to the left
  pose(s, { p: A(803, 778, 0.42), up: [0.24, 0.97, 0.06], front: [-0.45, -0.05, -0.9], k: 1.2, look: [-0.8, -0.55, 0.1], female: true, hair: 'bun', girth: 1.04, handR: A(912, 632, 0.34), elbowR: [0.3, -0.7, 0.4], handL: A(800, 742, 0.12), elbowL: [-0.8, -0.6, 0.6], footL: A(668, 905, 0.4), footR: A(690, 900, 0.52), kneeL: [-0.4, 0.7, 0.5], kneeR: [-0.3, 0.7, 0.7], toes: 4, cell: C, headScale: 1.05 }, ({ j }) => {
    s.limb(add(j.neck, [0, -0.1, -0.12]), [0, 1.03, -0.125], 0.012, 0.012, { k: 0.04, cut: true });
  });
  veil(s, [P([[842, 800, 0.66], [812, 760, 0.66], [775, 762, 0.5], [760, 790, 0.35]]), P([[800, 850, 0.72], [765, 815, 0.72], [740, 805, 0.62], [720, 815, 0.42]]), P([[740, 895, 0.66], [712, 865, 0.7], [700, 850, 0.62], [685, 860, 0.42]]), P([[668, 925, 0.5], [655, 905, 0.5], [650, 895, 0.46], [640, 890, 0.36]])], { folds: 6, amp: 0.045, top: 0.5, seed: 3 });
  veil(s, [P([[900, 640, 0.35], [915, 690, 0.3], [900, 740, 0.3]]), P([[880, 700, 0.42], [890, 760, 0.42], [870, 800, 0.42]]), P([[845, 775, 0.5], [850, 820, 0.55], [830, 860, 0.5]]), P([[790, 820, 0.55], [780, 880, 0.55], [740, 920, 0.45]])], { folds: 5, amp: 0.05, seed: 6 });
  // ---- right: the couple above her
  pose(s, { p: A(822, 690, 0.2), up: [-0.12, 1, 0.05], front: [-0.15, 0, 1], k: 1.2, look: [-0.72, -0.55, 0.55], head: { tilt: -14 }, muscle: 0.6, girth: 0.86, hair: 'wavy', traits: { nose: 1, brow: 0.7 }, handL: A(868, 612, 0.36), elbowL: [0.7, 0.7, 0.1], palmL: { palm: [-0.4, -0.2, -0.8], curl: 0.4 }, handR: A(740, 590, 0.05), elbowR: [-0.6, -0.6, -0.4], footL: A(840, 850, 0.1), footR: A(790, 850, 0.1), cell: C });
  pose(s, { p: A(728, 695, 0.2), up: [0.02, 1, 0], front: [0.45, 0, 0.9], k: 1.14, look: [0.55, 0.45, 0.7], head: { tilt: 18 }, female: true, hair: 'long', locks: { ends: -0.2, wave: 0.012 }, handR: A(775, 600, 0.42), elbowR: [-0.2, -0.9, 0.5], palmR: { palm: [0, 0, -1], dir: [0.5, 0.75, 0.2], curl: 0.3 }, handL: A(768, 612, 0.36), elbowL: [0.5, -0.8, 0.3], footL: A(715, 860, 0.05), footR: A(690, 860, 0.05), cell: C }, ({ j }) => {
    drape(s, [[add(j.shoulderR, [-0.05, 0.05, -0.02]), add(j.neck, [-0.05, -0.1, 0.13]), add(j.neck, [0.05, -0.1, 0.13]), add(j.shoulderL, [0.05, 0.02, 0])], [[-0.2, 1.2, 0.05], [-0.06, 1.22, 0.17], [0.08, 1.2, 0.16], [0.2, 1.2, 0.02]], [[-0.2, 0.92, 0.06], [-0.06, 0.9, 0.18], [0.08, 0.9, 0.17], [0.22, 0.95, 0]], [[-0.3, 0.45, 0.12], [-0.1, 0.45, 0.26], [0.08, 0.5, 0.22], [0.22, 0.55, 0.05]]], { folds: 8, amp: 0.03, top: 0.3, thick: 0.03, seed: 5 });
  });
  veil(s, [P([[696, 625, 0.16], [705, 640, 0.34], [735, 645, 0.36]]), P([[690, 690, 0.18], [712, 690, 0.36], [745, 690, 0.38]]), P([[660, 760, 0.2], [700, 765, 0.38], [760, 755, 0.45]])], { folds: 7, amp: 0.035, seed: 8 });
  // ---- right: swimmer reaching up to them
  pose(s, { p: A(682, 845, 0.24), up: [-0.16, 1, 0.12], front: [0.55, 0.05, -0.83], k: 1.14, look: [0.85, 0.4, -0.1], female: true, hair: 'bun', handL: A(572, 752, 0.22), elbowL: [-0.2, -0.5, 0.6], handR: A(770, 698, 0.5), elbowR: [0.2, -0.8, 0.4], footL: A(700, 930, -0.7), footR: A(720, 930, -0.7), kneeL: [0, -1, 0], kneeR: [0, -1, 0], cell: C, headScale: 1.05 });
  // ---- left: seated youth holding the hand of the swimmer
  pose(s, { p: A(128, 800, 0.42), up: [-0.02, 1, 0.04], front: [0.6, -0.05, 0.8], side: -4, lean: 10, k: 1.2, look: [0.85, -0.42, 0.4], muscle: 0.7, girth: 0.92, hair: 'short', traits: { brow: 0.8 }, handL: A(226, 742, 0.72), elbowL: [0.1, -1, 0.1], handR: A(42, 678, 0.24), elbowR: [-0.7, 0.1, -0.5], footL: A(180, 915, 0.62), kneeL: [1, 0.3, 0.5], footR: A(152, 885, 0.42), kneeR: [0.7, 0.2, 0.9], toes: 6, cell: C });
  veil(s, [P([[38, 690, 0.25], [70, 760, 0.3], [90, 800, 0.45]]), P([[35, 760, 0.35], [70, 830, 0.42], [140, 850, 0.6]]), P([[60, 840, 0.4], [120, 880, 0.45], [200, 870, 0.55]]), P([[140, 900, 0.36], [200, 930, 0.38], [270, 915, 0.4]])], { folds: 6, amp: 0.05, seed: 4 });
  // ---- left: the two women above him
  pose(s, { p: A(128, 700, 0.24), up: [-0.03, 1, 0.02], front: [0.25, 0, 1], k: 1.16, look: [0.85, 0.35, 0.45], female: true, hair: 'long', locks: { ends: -0.12, wave: 0.016 }, handR: A(74, 652, 0.3), elbowR: [-1, 0.2, 0.1], handL: A(175, 660, 0.3), elbowL: [0.4, -0.8, -0.2], footL: A(140, 860, 0.1), footR: A(115, 860, 0.1), cell: C }, flow([-1, -0.35, -0.4], 0.22));
  pose(s, { p: A(208, 695, 0.24), up: [-0.02, 1, 0], front: [0.15, 0, 1], k: 1.16, look: [0.9, -0.08, 0.5], female: true, hair: 'bun', handL: A(222, 662, 0.4), elbowL: [0.8, -0.3, 0], handR: A(170, 640, 0.3), elbowR: [-0.5, -0.8, 0], footL: A(225, 860, 0.1), footR: A(200, 860, 0.1), cell: C });
  veil(s, [P([[98, 640, 0.24], [130, 655, 0.42], [175, 665, 0.42], [205, 650, 0.42], [238, 640, 0.3]]), P([[90, 700, 0.24], [130, 720, 0.45], [185, 720, 0.46], [225, 715, 0.46], [262, 700, 0.28]]), P([[100, 780, 0.2], [160, 780, 0.42], [205, 775, 0.44], [250, 765, 0.42], [290, 745, 0.24]]), P([[150, 840, 0.2], [195, 830, 0.36], [235, 815, 0.38], [275, 790, 0.34], [310, 765, 0.2]])], { folds: 11, amp: 0.04, top: 0.7, seed: 9 });
  // ---- left: swimmer with streaming hair
  pose(s, { p: A(318, 858, 0.26), up: [-0.06, 1, 0.14], front: [-0.1, 0, 1], k: 1.14, look: [-0.12, 0.06, 1], female: true, hair: 'wavy', traits: { smile: 0.8 }, handR: A(236, 758, 0.66), elbowR: [-0.3, -0.9, 0.1], handL: A(385, 760, 0.22), elbowL: [0.3, 0.2, 0.6], footL: A(330, 930, -0.7), footR: A(310, 930, -0.7), kneeL: [0, -1, 0], kneeR: [0, -1, 0], cell: C, headScale: 1.05 }, flow([1, 0.12, -0.35], 0.28));

  s.at({ pos: [0, 0, -0.035] }, () => {
  // ---- shallow figures of the upper field
  pose(s, { p: A(172, 300, 0.0), up: [0.14, 1, 0.05], side: 10, front: [0.2, 0, 1], k: 1.13, look: [0.75, -0.6, 0.45], female: true, hair: 'wavy', handR: A(176, 162, 0.05), elbowR: [-1, 0.2, 0], handL: A(238, 262, 0.14), elbowL: [0.9, -0.2, 0.2], footL: A(208, 470, 0.0), footR: A(176, 465, -0.02), cell: C });
  pose(s, { p: A(196, 432, 0.02), front: [-0.35, 0, 0.95], k: 0.88, look: [-0.5, 0.3, 0.8], child: true, hair: 'curly', handL: A(212, 385, 0.1), handR: A(178, 395, 0.12), footL: A(200, 500, 0), footR: A(180, 500, 0), cell: C });
  pose(s, { p: A(112, 462, 0.02), up: [-0.12, 1, 0], front: [0.5, 0, 0.85], k: 0.88, look: [0.7, 0.2, 0.6], child: true, hair: 'curly', handL: A(160, 425, 0.12), handR: A(140, 440, 0.14), footL: A(130, 530, 0), footR: A(110, 530, 0), cell: C });
  pose(s, { p: A(800, 330, 0.0), up: [-0.24, 1, 0.05], front: [-0.1, 0, 1], k: 1.13, look: [-0.75, -0.35, 0.6], head: { tilt: -12 }, female: true, hair: 'long', locks: { ends: -0.14 }, handL: A(712, 150, 0.04), elbowL: [0.8, 0.6, 0], handR: A(690, 205, 0.12), elbowR: [-0.6, 0.6, 0.2], footL: A(808, 505, 0), footR: A(782, 500, 0.02), cell: C });
  pose(s, { p: A(850, 440, 0.04), up: [0.1, 1, 0], front: [-0.6, 0, 0.8], k: 0.86, look: [0.4, 0.3, 0.8], child: true, hair: 'curly', handL: A(858, 425, 0.16), handR: A(828, 412, 0.14), footL: A(832, 500, 0.08), footR: A(822, 490, 0.1), cell: C });
  pose(s, { p: A(838, 300, -0.12), front: [-0.3, 0, 1], k: 1.0, look: [-0.75, -0.3, 0.6], female: true, hair: 'long', locks: { ends: -0.12 }, footL: A(840, 440, -0.12), footR: A(830, 440, -0.12), cell: C });
  // the pair meeting at the crown
  pose(s, { p: A(368, 112, 0.0), up: [0.88, 0.48, 0.05], front: [0.15, -0.4, 0.9], k: 1.1, look: [0.8, 0.1, 0.6], female: true, hair: 'long', locks: { ends: -0.12 }, handL: A(512, 72, 0.2), elbowL: [0.3, 0.8, 0.2], handR: A(470, 98, 0.14), elbowR: [-0.2, -0.9, 0.2], footL: A(300, 170, 0.0), footR: A(312, 182, 0.02), toes: 60, cell: C });
  pose(s, { p: A(592, 112, 0.0), up: [-0.87, 0.5, 0.05], front: [-0.1, -0.35, 0.92], k: 1.12, look: [-0.8, 0.05, 0.6], muscle: 0.5, girth: 0.9, hair: 'curly', handR: A(420, 62, 0.18), elbowR: [-0.2, -0.4, 0.6], handL: A(455, 95, 0.2), elbowL: [0.1, -0.9, 0.3], footL: A(672, 160, 0.0), footR: A(660, 172, 0.02), toes: 60, cell: C });
  });
  // veils
  const wisp = (pts: number[][], r: number, n = 3) => s.piece(() => { const q = spline(P(pts), 5); for (let i = 0; i < n; i++) s.tube(q.map((p, k) => add(p, [0.02 * (i - (n - 1) / 2) * (1 + Math.sin(k * 0.4)), (i - (n - 1) / 2) * r * 1.5, 0])), q.map((_, k) => r * (0.4 + 0.6 * Math.sin(((k + 1) / (q.length + 1)) * Math.PI))), { k: 0.02 }); }, 0.036);
  wisp([[735, 345, 0.03], [745, 385, 0.06], [790, 362, 0.16], [828, 365, 0.05], [815, 330, 0.02]], 0.035);
  wisp([[770, 355, 0.05], [762, 420, 0.04], [778, 480, 0.03]], 0.03, 4);
  wisp([[830, 372, 0.05], [820, 430, 0.03], [835, 490, 0.02]], 0.026);
  wisp([[690, 170, 0.0], [675, 215, 0.02], [700, 250, 0.04]], 0.028);
  wisp([[128, 200, 0.02], [118, 290, 0.02], [140, 380, 0.02], [150, 470, 0.0]], 0.026);
  wisp([[440, 40, 0.0], [380, 70, 0.0], [330, 120, 0.0], [300, 180, 0.0]], 0.026);
  wisp([[540, 45, 0.0], [600, 75, 0.0], [660, 110, 0.0], [690, 150, 0.0]], 0.026);
}

// ------------------------------------------------------------------ steps, pedestal, planters, bed
function ground(s: Sculpt) {
  const g = 'graniteGrey';
  s.block([0, 0.17, -0.3], [8.7, 0.34, 4.7], g);
  s.block([0, 0.51, -0.4], [7.7, 0.34, 4.1], g);
  s.block([0, 0.85, -0.55], [6.9, 0.34, 3.4], g);
  for (const q of SIDES) {
    s.block([q * 3.72, 0.52, 0.55], [1.32, 1.04, 2.3], g);
    s.block([q * 3.72, 1.09, 0.65], [1.24, 0.1, 1.5], 'limestone');
    s.block([q * 3.72, 1.24, 0.65], [1.16, 0.2, 1.42], 'limestone');
    s.block([q * 3.72, 1.38, 0.65], [1.24, 0.08, 1.5], 'limestone');
    bed(s, (u, v) => [q * 3.72 + (u - 0.5) * 1.06, 1.4, 0.65 + (v - 0.5) * 1.3], 9, 10, 0.06, ['hedge', 'flowerPink', '#b04a8a']);
  }
  // round the front: a low hedge and the flower bed inside it
  const oval = (k: number, n = 40): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [Math.sin(a) * 4.75 * k, 1.75 + 3.0 * Math.max(0.0, Math.cos(a)) ** 0.62 * k]; });
  cable(s, oval(1, 28).map(([x, z]): V3 => [x, 0.2, z]), 0.26, { n: 7, front: null, far: true, m: 'hedge' });
  { const o = oval(1, 90); o.forEach(([x, z], k) => { for (let q = 0; q < 3; q++) boss(s, [x + (rnd(k * 3 + q) - 0.5) * 0.3, 0.36 + 0.08 * rnd(k + q * 9), z + (rnd(k * 5 + q) - 0.5) * 0.3], [1, 0, 0], [0, 0, 1], [0, 1, 0], [0.11, 0.1, 0.09], { n: 4, front: null, m: 'hedge' }); }); }
  const inner = oval(0.95);
  s.frustum(inner, inner, 0, 0.2, 'hedge');
  bed(s, (u, v) => { const x = (u - 0.5) * 8.6, m = 3.0 * Math.max(0, 1 - (x / 4.75) ** 2) ** 0.31 * 0.9 - 0.15; return [x, 0.2, 2.15 + v * Math.max(0, m - 0.4)]; }, 46, 12, 0.075, ['flowerRed', 'marble', 'flowerRed', '#7c2a2c', 'marble']);
}
function bed(s: Sculpt, at: (u: number, v: number) => V3, n: number, m: number, r: number, tones: string[]) {
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = i * 31 + k * 17, p = at((i + 0.2 + 0.6 * rnd(q)) / n, (k + 0.2 + 0.6 * rnd(q + 1)) / m); boss(s, p, [1, 0, 0], [0, 0, 1], [0, 1, 0], [r, r, r * (0.8 + 0.9 * rnd(q + 2))], { n: 4, front: null, m: tones[Math.floor(rnd(q + 3) * tones.length)] }); }
}
function pedestal(s: Sculpt) {
  const m = '#dfe5dc', r = 0.425;
  s.stack([{ w: 1.13, h: 0.25, m }, { w: 1.02, h: 0.23, m }], 0);
  s.lathe([[0.49, 0.48], [0.51, 0.5], [0.51, 0.54], [0.485, 0.57], [0.455, 0.6], [r, 0.64], [r, 1.24], [r + 0.018, 1.26], [r + 0.02, 1.31], [0, 1.31]], m, 40);
  s.lathe([[r - 0.03, 1.31], [r - 0.03, 1.335], [0, 1.335]], 'gold', 32);
  const on = (a: number, y: number, d = 0): V3 => [Math.sin(a) * (r + d), y, Math.cos(a) * (r + d)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 12;
    s.piece(() => {
      s.tube(Array.from({ length: 11 }, (_, k) => on(a + (k / 10) * (TAU / 6), 1.2 - 0.05 * Math.sin((k / 10) * Math.PI), 0.004)), Array.from({ length: 11 }, (_, k) => 0.016 + 0.007 * Math.sin((k / 10) * Math.PI)), { k: 0.008, m });
      s.ball(on(a, 1.205, 0.012), 0.032, { k: 0.01, m });
      for (const q of [-0.03, 0.03]) s.tube([on(a, 1.2, 0.008), on(a + q, 1.1, 0.01), on(a + q * 0.8, 0.97, 0.004)], [0.013, 0.02, 0.01], { k: 0.008, m });
    }, 0.018);
  }
  for (const [t, y] of [['JOHANN', 1.045], ['STRAUSS', 0.945]] as const) s.at({ pos: [0, y, r + 0.001] }, () => letter(s, t, [0, 0, 0], 0.075, undefined, '#a89a72', { face: 'sans', depth: 0.004, track: 0.12, bend: r }));
}

const w = { place: 'Stadtpark', artist: 'Edmund Hellmer', year: '1921', photo: 'strauss', x: 678.7, z: 255.0, facing: 309 };
export default works({
  ...w, id: 'strauss', name: 'Johann Strauss monument',
  about: 'The Waltz King plays his violin before a marble arch on which couples rise from the waves of the Danube. The bronze figure is gilded.',
  build: (s) => {
    s.nearTris = 62000;
    s.farTris = 6000;
    s.tone = '#fbf7ec';
    s.at({ pos: [0, 1.02, 0.3] }, () => {
      pedestal(s);
      s.tone = 'gold';
      s.at({ pos: [0, 1.335, 0], scale: 1.3 }, () => s.at({ pos: [0, -0.0, 0] }, () => strauss(s)));
      s.focus([0, 3.5, 0.1], 0.35);
    });
  },
}, {
  ...w, id: 'strauss-bogen', name: 'Arch of the Johann Strauss monument', fixed: true,
  about: 'Couples dance and embrace in the marble arch behind Johann Strauss, rising from the waves of the Danube.',
  build: (s) => {
    s.nearTris = 118000;
    s.farTris = 9000;
    s.tone = '#fbf7ec';
    ground(s);
    s.at({ pos: [0, 1.02, -0.95] }, () => { wall(s); leafage(s); sea(s); reliefs(s); });
  },
});
