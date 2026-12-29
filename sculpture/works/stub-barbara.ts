import { works, type Work } from '../lib/work.ts';
import { cable } from '../ornament.ts';
import { add, bearing, crisp, headOf, lerp, mul, norm, spline, spun, stand, strand, sub, toes, woman, TAU, type Fig, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { bows, drops, fold, hang, robe as shell, robeMap, type P2, type Robe } from './alt-robe.ts';

/** Ukrainian church of Saint Barbara, Postgasse: the two white saints on the consoles of the front, after two close photographs of 2025 (reference/photos/barbarakirche). */
const ST = '#e6e3dc';
type HF = ReturnType<typeof headOf>;
/** the kit's robe is hollow; filled, neither its inside nor the body in it costs triangles */
function robe(s: Sculpt, C: number, o: Robe) {
  const m = robeMap(o), y0 = (typeof o.hem === 'number' ? o.hem : Math.max(...(o.hem ?? [[0, m.y0] as P2]).map((h) => h[1]))) + 0.07, y1 = m.y1, c = (m.y0 + y1) / 2;
  const core = (x: number, y: number, z: number) => { const v = Math.max(y0, Math.min(y1 - 0.01, y)), cx = m.at(0, v)[0], cz = m.at(90, v)[2], p = m.at((Math.atan2(x - cx, z - cz) * 180) / Math.PI, v); return Math.max((Math.hypot(x - cx, z - cz) - Math.hypot(p[0] - cx, p[2] - cz) + 0.012) * 0.5, y0 - y, y - y1 + 0.012); };
  s.detail(() => s.shape((x, y, z) => { const a = m.f(x, y, z); return a > 0 || y < y0 ? Math.min(a, a > 0.3 ? a : core(x, y, z)) : a; }, [0, c, 0.01], Math.hypot((y1 - m.y0) / 2 + 0.02, 0.38), { k: o.k ?? 0.012, m: o.m }), C * (o.cell ?? 0.92), 0.8);
  return m.at;
}
/** wide sleeve: over the arm like a tube, its mouth hanging far below the forearm. at = where on the forearm it ends, r = its radii at shoulder and elbow */
function bell(c: Fig, C: number, sg: Side, o: { at: number; drop: number; r?: [number, number]; wide?: number; seed?: number; lean?: number; out?: V3 }) {
  const { s, j } = c, [S, E, W] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR], [r0, r1] = o.r ?? [0.082, 0.082], w = o.wide ?? 0.075, q = o.seed ?? 1;
  const M = lerp(E, W, o.at), d = norm(sub(W, E)), down = norm(sub([0, -1, 0], mul(d, -d[1]))), side = norm([down[1] * d[2] - down[2] * d[1], down[2] * d[0] - down[0] * d[2], down[0] * d[1] - down[1] * d[0]]);
  const ua = norm(sub(E, S)), a0 = norm([0, 0, 1] as V3), u0 = norm(sub(a0, mul(ua, ua[2]))), v0 = norm([ua[1] * u0[2] - ua[2] * u0[1], ua[2] * u0[0] - ua[0] * u0[2], ua[0] * u0[1] - ua[1] * u0[0]]);
  // rings [centre, half axes]; the one at the mouth is a long drop
  const n = 28, ring = (p: V3, x: V3, y: V3, A: number, B: number, f: number, low = 0) => Array.from({ length: n + 1 }, (_, i): V3 => { const a = (i / n) * TAU, k = 1 + f * Math.sin(a * 5 + q) + f * 0.6 * Math.sin(a * 8 + q * 2), sag = low * Math.max(0, -Math.cos(a)) ** 0.8; return add(add(p, mul(x, Math.sin(a) * A * k * (1 - 0.35 * Math.max(0, -Math.cos(a)) * (low ? 1 : 0)))), mul(y, -Math.cos(a) * B * k + sag)); });
  const dn: V3 = add(down, o.out ?? [0, 0, 0]);
  const align = (p: V3, x: V3, y: V3) => [p, x, y] as const, sx = side, flip = (sx[0] * v0[0] + sx[1] * v0[1] + sx[2] * v0[2]) < 0 ? -1 : 1; void align; void flip;
  const back = norm(sub(sub(S, E), mul(ua, 0))), bx = side, by0 = norm(sub(mul(d, -1), mul(ua, -(d[0] * ua[0] + d[1] * ua[1] + d[2] * ua[2])))); void back; void u0;
  const N0: V3 = add(lerp(S, j.neck, 0.55), [0, 0.012, -0.004]), sh: V3 = [0, 0, 1], shy: V3 = norm([sg * 0.45, 1, 0]);
  const R = [ring(add(N0, [0, -0.035, 0]), sh, shy, 0.05, 0.05, 0), ring(add(S, [-sg * 0.03, -0.028, 0]), norm(lerp(sh, mul(bx, (bx[2] < 0 ? -1 : 1)), 0.4)), norm([sg * 0.8, 1, 0]), r0, r0 * 0.98, 0.02), ring(lerp(S, E, 0.5), bx, by0, r0 * 1.03, r0 * 1.03, 0.05), ring(lerp(S, E, 0.88), bx, norm(add(by0, mul(dn, 0.4))), r1, r1, 0.07, o.drop * 0.25), ring(lerp(E, M, 0.45), bx, norm(add(dn, mul(by0, 0.4))), w, r1 * 0.95, 0.05, o.drop * 0.7), ring(M, bx, norm(dn), w * 1.08, r1 * 0.9, 0.035, o.drop)];
  const cols = R[0].map((_, i) => spline(R.map((r) => r[i]), 4)), rows = cols[0].map((_, k) => cols.map((v) => v[k]));
  s.detail(() => { s.sheet(rows, 0.026, { k: 0.004 }); const m = rows[rows.length - 1]; s.tube(m, 0.0125, { k: 0.006 }); }, C * 0.62, 0.8);
}
/** mantle hanging behind, over both shoulders; a, b = its front edges, eR, eL = how far the elbows push it out */
function cloak(c: Fig, C: number, o: { a: number; b: number; eR: number; eL: number; w: number; hemL?: number; hem?: number; seed: number }) {
  const m = (o.a + o.b) / 2, half = (o.b - o.a) / 2, w = o.w, h = o.hem ?? 0.05, hl = o.hemL ?? h, el = (sg: Side, out: number): Array<[number, number, number, number, number]> => [[sg * 86 - m, 1.2, 0.24, 0.32, out], [sg * 88 - m, 0.8, 0.3, 0.6, out * 0.85]];
  shell(c.s, C, { turn: () => m, thick: 0.045, cell: 0.88, prof: [[1.5, 0.095, 0.085, 0, -0.01], [1.475, 0.17, 0.115, 0, -0.015], [1.43, 0.22, 0.135, 0, -0.02], [1.3, 0.24, 0.155, 0, -0.03], [1.1, w * 0.84, 0.155, 0, -0.012], [0.6, w * 0.95, 0.185, 0, -0.018], [Math.min(h, hl) - 0.01, w, 0.205, 0, -0.022]], bumps: [...el(-1, o.eR), ...el(1, o.eL)],
    hem: [[-half - 10, h], [180, h], [100, hl], [half, hl + 0.05]], open: [[1.5, half * 0.72], [1.42, half * 0.88], [1.15, half], [0.6, half * 1.04], [0, half * 1.08]],
    layers: [{ folds: [...[-1, 1].flatMap((g) => [fold([[g * (half + 7), 1.3], [g * (half + 9), 0.75], [g * (half + 13), 0.03]], 0.026, 0.03, [0.3, 1]), fold([[g * (half + 24), 1.18], [g * (half + 28), 0.7], [g * (half + 30), 0.03]], 0.036, 0.042, [0.15, 1])]), ...drops(half + 45, 360 - half - 45, 6, 1.35, h, { h: 0.04, w: 0.055, seed: o.seed })] }] });
}
/** line cut into the stone: a dark cord lying in the surface */
const CUTS = '#a5a096', cut = (s: Sculpt, pts: V3[], r = 0.0042) => cable(s, pts, r, { n: 4, m: CUTS });
/** finer than crisp: jewels, leaves, points of crowns */
const tiny = (s: Sculpt, fn: () => void) => s.detail(fn, 0.0068, 0.8);
/** chain: a cord swelling and narrowing from link to link */
const chain = (s: Sculpt, pts: V3[], r: number) => { const p = spline(pts, 14), n = p.length - 1; let L = 0; for (let i = 1; i <= n; i++) L += Math.hypot(...sub(p[i], p[i - 1])); const k = Math.round(L / (r * 3)), q = Array.from({ length: k * 4 + 1 }, (_, i) => { const u = (i / (k * 4)) * n, a = Math.min(n - 1, Math.floor(u)); return lerp(p[a], p[a + 1], u - a); }); cable(s, q, (u) => r * (0.42 + 0.62 * Math.abs(Math.sin(u * k * Math.PI))), { n: 5, m: '#d3cfc6' }); };
/** point on the front of what is sculpted so far */
const front = (s: Sculpt, x: number, y: number, d = 0.001): V3 => { let z = 0.4; for (let i = 0; i < 60; i++) { const v = s.probe([x, y, z]) - d; if (v < 0.0008 || z < 0.01) break; z -= Math.max(0.0008, Math.min(0.03, v * 0.7)); } return [x, y, Math.max(0.01, z)]; };
/** flat cross: feet of its arms broadened */
const mound = (s: Sculpt, a: number, b: number, h: number) => { const o = (k: number) => Array.from({ length: 12 }, (_, i): [number, number] => { const t = ((i + 0.5) / 12) * TAU, q = Math.max(-0.2, Math.cos(t)); return [Math.sin(t) * a * k, (q < 0 ? q * 1.4 : q) * b * k]; }); s.frustum(o(1), o(0.99), 0, h * 0.55, ST); s.frustum(o(0.99), o(0.86), h * 0.55, h, ST); };
const cross = (s: Sculpt, p: V3, h: number, r: number) => { s.tube([p, add(p, [0, -h, 0])], r, { k: 0.002 }); s.tube([add(p, [-h * 0.33, -h * 0.36, 0]), add(p, [h * 0.33, -h * 0.36, 0])], r, { k: 0.002 }); for (const [x, y] of [[-0.33, -0.36], [0.33, -0.36], [0, 0], [0, -1]]) s.slab(add(p, [x * h, y * h, 0]), [r * 3, r * 3, r * 2], 0.002, { k: 0.002 }); };

// ---------------------------------------------------------------- Saint Barbara
const SLIM: Robe['prof'] = [[1.515, 0.062, 0.06, 0, -0.005], [1.49, 0.1, 0.085], [1.45, 0.165, 0.103], [1.36, 0.172, 0.142, 0, 0.012], [1.27, 0.162, 0.142, 0, 0.012], [1.13, 0.142, 0.118], [1.0, 0.18, 0.142, 0, 0.004], [0.85, 0.208, 0.168, 0, 0.012], [0.5, 0.222, 0.182, 0, 0.018], [0.2, 0.236, 0.198, 0, 0.02], [0, 0.262, 0.215, 0, 0.02]];
function barbara(s: Sculpt) {
  s.tone = ST; mound(s, 0.33, 0.3, 0.075);
  stand(s, { tone: ST, h: 2.0, slab: [0.4, 0.36, 0.07], tris: 34000, far: 520 }, woman({
    hair: 'long', locks: { vol: 1.1, wave: 0.014 }, headScale: 1.12, neck: 0.02, head: { yaw: -5, pitch: -9, tilt: 5 }, traits: { nose: 0.96, chin: 1.0, lips: 1.2, hollow: -0.8, long: 0.93, jaw: 1.08 }, side: -4, footR: [-0.12, 0.07, 0.04], footL: [0.06, 0.08, 0.14], kneeL: [0.1, 0, 1],
    handR: [-0.13, 1.3, 0.225], elbowR: [-0.42, -1, -0.25], palmR: { palm: [0.15, -0.35, -1], dir: [0.85, 0.42, 0.12], curl: 0.75 }, handL: [0.135, 1.385, 0.265], elbowL: [0.42, -1, -0.25], holdL: [-0.06, 1, 0.1], gripRadius: 0.014,
  }), (c, C) => {
    const { j } = c; toes(c, { sides: [1, -1] });
    for (const sg of [-1, 1] as Side[]) { const [E, W] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR]; crisp(s, 0.014, () => { s.tube([lerp(E, W, 0.1), lerp(E, W, 0.55), lerp(E, W, 0.92)], [0.055, 0.046, 0.036], { k: 0.006, wrinkle: { n: 7, amp: 0.004 } }); s.tube([lerp(E, W, 0.9), lerp(E, W, 0.955)], 0.041, { k: 0.004 }); }); }
    robe(s, C, { cell: 0.75, prof: SLIM, hem: [[-60, 0.02], [0, 0.045], [24, 0.05], [60, 0.02], [180, 0.02]], bumps: [[-30, 1.33, 0.08, 0.08, 0.036], [30, 1.33, 0.08, 0.08, 0.036], [22, 0.5, 0.14, 0.34, 0.05], [-34, 0.55, 0.14, 0.3, 0.03]], layers: [
      // bodice close to the body, long pleats at the feet
      { folds: [...drops(-60, 80, 9, 0.75, 0.03, { h: 0.045, w: 0.032, seed: 4, ends: [0.6, 1] }), ...drops(90, 290, 8, 1.1, 0.03, { h: 0.035, seed: 4 }), ...bows([-60, 1.15], [60, 1.16], 3, { sag: 0.02, gap: 0.03, h: 0.008, w: 0.014, slipA: [0, -0.02], slipB: [0, -0.02], seed: 2 }), fold([[-75, 1.46], [-34, 1.45], [0, 1.418], [34, 1.45], [75, 1.46]], 0.012, 0.012, [1, 1]), fold([[-75, 1.445], [-34, 1.43], [0, 1.396], [34, 1.43], [75, 1.445]], 0.009, 0.009, [1, 1])] },
      // mantle from the right hip up under the left arm; its hem climbs from the right foot to the left knee
      { edge: [[-104, 0.93], [-70, 0.94], [-30, 1.02], [10, 1.1], [44, 1.17], [90, 1.2], [100, 0.56], [72, 0.55], [48, 0.5], [24, 0.45], [2, 0.36], [-20, 0.25], [-44, 0.11], [-64, 0.03], [-104, 0.02]], lift: 0.036, flare: 0.026, thru: 0.03, folds: [
        // bunched upper edge with its deep eyes
        fold([[-96, 0.9], [-50, 0.94], [0, 1.045], [56, 1.15]], 0.032, 0.05, [0.7, 0.4]), fold([[-92, 0.945], [-56, 0.985], [-20, 1.045], [24, 1.115]], 0.02, 0.034, [0.8, 0.3]), fold([[-40, 0.915], [-6, 0.945], [26, 1.03], [58, 1.115]], 0.024, 0.04, [0.3, 0.5]),
        // second roll below it
        fold([[-98, 0.8], [-62, 0.835], [-18, 0.855], [28, 0.95], [64, 1.06]], 0.024, 0.044, [0.8, 0.5]), fold([[-96, 0.765], [-70, 0.79], [-40, 0.8]], 0.018, 0.024, [0.9, 0.2]),
        // long pulls from under the arm to the right foot
        fold([[66, 1.0], [30, 0.82], [-14, 0.55], [-46, 0.2], [-54, 0.08]], 0.034, 0.052, [0.4, 0.8]), fold([[50, 0.9], [10, 0.7], [-34, 0.44], [-66, 0.12]], 0.022, 0.026, [0.3, 0.6]), fold([[78, 1.0], [58, 0.8], [30, 0.6], [6, 0.4]], 0.034, 0.036, [0.4, 0.6]), fold([[88, 1.05], [80, 0.8], [66, 0.57]], 0.03, 0.036, [0.4, 0.9]), fold([[-10, 0.83], [-44, 0.66], [-78, 0.36]], 0.03, 0.022, [0.2, 0.4])] }] });
    cloak(c, C, { a: -118, b: 80, eR: 0.0, eL: 0.07, w: 0.27, hemL: 0.06, seed: 8 });
    // its left edge and the corner of the mantle fall in waves
    const cascade = (p: V3[], up: V3, th = 0.024) => { const q = spline(p, 6); s.detail(() => s.sheet(q.map((o) => [0, 0.16, 0.4, 0.7, 1].map((u) => add(o, mul(up, u)))), th, { k: 0.006 }), C * 0.55, 0.8); };
    cascade([[0.3, 1.08, 0.05], [0.345, 0.92, 0.05], [0.35, 0.79, 0.055], [0.315, 0.72, 0.085], [0.262, 0.67, 0.1], [0.3, 0.645, 0.06], [0.33, 0.61, 0.02]], [-0.08, 0.1, -0.09]);
    cascade([[0.137, 0.5, 0.2], [0.2, 0.54, 0.19], [0.25, 0.563, 0.165], [0.265, 0.52, 0.165], [0.215, 0.462, 0.185], [0.162, 0.447, 0.19], [0.235, 0.468, 0.15], [0.3, 0.435, 0.11], [0.325, 0.38, 0.09], [0.302, 0.305, 0.105], [0.24, 0.255, 0.135], [0.194, 0.228, 0.15], [0.19, 0.165, 0.15], [0.215, 0.13, 0.14], [0.262, 0.118, 0.105], [0.272, 0.06, 0.07], [0.268, 0.01, 0.05]], [-0.045, 0.19, -0.1], 0.026);
    bell(c, C, -1, { at: 0.4, drop: 0.13, wide: 0.08, seed: 2 }); bell(c, C, 1, { at: 0.3, drop: 0.3, wide: 0.085, seed: 5 });
    for (const y of [1.438, 1.422]) cut(s, Array.from({ length: 21 }, (_, i) => { const u = (i - 10) / 10; return front(s, u * 0.105, y + 0.05 * u * u); }), 0.0035);
    const H = headOf(c); band(s, H);
    // plait over the right shoulder
    crisp(s, 0.011, () => { const p = spline([H(-0.085, -0.02, -0.05), H(-0.1, -0.12, -0.02), [-0.125, 1.475, 0.085], [-0.165, 1.415, 0.13], [-0.19, 1.35, 0.15]], 4); p.forEach((q, i) => { const u = i / (p.length - 1), g = i % 2 ? 1 : -1; s.ell(add(q, [g * 0.01, 0, 0.004]), [0.025 - 0.011 * u, 0.02, 0.018 - 0.007 * u], { k: 0.007, rz: g * 35 }); }); for (const e of [-1, 1]) for (const [d, w] of [[0, 1], [1, 0.8]]) strand(s, [H(e * 0.05, 0.1 - d * 0.01, 0.045 - d * 0.03), H(e * 0.087, 0.05, 0.03 - d * 0.035), H(e * 0.102, -0.01, 0.012 - d * 0.04), H(e * 0.094, -0.07, -0.02 - d * 0.03), H(e * 0.09, -0.13, -0.035 - d * 0.02)], [0.012, 0.024 * w, 0.029 * w, 0.026 * w, 0.014], { k: 0.008, folds: { n: 5, amp: 0.0035, twist: 4 } }); strand(s, [H(0.085, -0.02, -0.05), H(0.1, -0.13, -0.03), [0.12, 1.47, 0.08], [0.13, 1.44, 0.105]], [0.026, 0.027, 0.022, 0.008], { k: 0.006, folds: { n: 4, amp: 0.004, twist: 5 } }); });
    // cross on a chain, held to the breast
    const k: V3 = [-0.035, 1.352, 0.182]; for (const [x0, x1] of [[-0.082, -0.062], [0.088, 0.05]]) for (const o of [0, 0.011]) cable(s, Array.from({ length: 17 }, (_, i) => { const u = i / 16, y = 1.47 + (k[1] - 1.47) * u, x = (x0 * (1 - u) ** 2 + 2 * x1 * u * (1 - u) + k[0] * u * u) + o * Math.sign(-x0) * (1 - u * 0.7); return front(s, x, y, 0.002); }), 0.0046, { n: 5, m: '#d3cfc6' }); crisp(s, 0.009, () => cross(s, add(k, [0, 0.022, 0.006]), 0.075, 0.0075));
    // spray of palm, its leaves partly lost
    const g = j.gripL; tiny(s, () => { s.tube([add(g, [0, -0.06, -0.005]), add(g, [-0.005, 0.07, 0.01])], 0.01, { k: 0.003 }); for (const [a, l, z] of [[-9, 0.115, 0.01], [36, 0.13, 0.03], [-74, 0.13, 0.035]]) { const t = (a * Math.PI) / 180, d: V3 = [Math.sin(t), Math.cos(t), z * 2], b = add(g, [-0.004, 0.055, 0.008]); const n: V3 = norm([d[1], -d[0], 0]); s.sheet(Array.from({ length: 9 }, (_, i) => { const u = i / 8, w = 0.024 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)) ** 0.8 + 0.001; return [-1, 0, 1].map((v) => add(add(b, mul(d, l * u)), add(mul(n, v * w), [0, 0, 0.006 * Math.abs(v) + 0.012 * Math.sin(u * 3)]))); }), 0.011, { k: 0.003 }); } });
  });
}
/** coronet: chased band and plain points */
function band(s: Sculpt, H: HF) { tiny(s, () => {
  const at = (a: number, q: number, v: number): V3 => H(Math.sin(a) * q, v - 0.006 + 0.012 * Math.cos(a), Math.cos(a) * (q + 0.01) - 0.01), N = 36, line = (q: number, v: number, t: number) => s.tube(Array.from({ length: N + 1 }, (_, i) => at((i / N) * TAU, q, v)), t, { k: 0.003 });
  s.sheet([0, 0.5, 1].map((v) => Array.from({ length: N + 1 }, (_, i) => at((i / N) * TAU, 0.1 + 0.006 * v, 0.1 + v * 0.036))), 0.012, { k: 0.002 }); line(0.103, 0.1, 0.0075); line(0.109, 0.136, 0.0065);
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * TAU, w = Math.PI / 9; s.sheet([[at(a - w, 0.106, 0.135), at(a, 0.106, 0.135), at(a + w, 0.106, 0.135)], [at(a - w * 0.5, 0.108, 0.15), at(a, 0.108, 0.15), at(a + w * 0.5, 0.108, 0.15)], [at(a - w * 0.06, 0.11, 0.164), at(a, 0.11, 0.164), at(a + w * 0.06, 0.11, 0.164)]], 0.012, { k: 0.002 }); s.ell(at(a, 0.107, 0.118), [0.012, 0.009, 0.012], { k: 0.002 }); for (const e of [-1, 1]) s.ball(at(a + e * w * 0.62, 0.106, 0.118), 0.0065, { k: 0.002 }); }
}); }

// ---------------------------------------------------------------- bishop of the Eastern rite
const BROAD: Robe['prof'] = [[1.53, 0.075, 0.07, 0, -0.005], [1.5, 0.13, 0.095], [1.46, 0.205, 0.115], [1.38, 0.228, 0.142, 0, 0.004], [1.24, 0.228, 0.16, 0, 0.008], [1.08, 0.222, 0.166, 0, 0.012], [0.88, 0.236, 0.176, 0, 0.012], [0.5, 0.272, 0.196, 0, 0.014], [0.05, 0.312, 0.224, 0, 0.018]];
/** ornament cut into the vestment: P = point of its surface at bearing, height */
function incised(s: Sculpt, P: (d: number, y: number) => V3) {
  const L = (p: P2[], close = false, n = 5) => { const q = close ? [...p, p[0]] : p; cut(s, q.slice(1).flatMap((b, i) => Array.from({ length: n }, (_, k) => P(q[i][0] + ((b[0] - q[i][0]) * k) / n, q[i][1] + ((b[1] - q[i][1]) * k) / n))).concat([P(...q[q.length - 1])])); };
  // front panel: borders, broad-footed cross, four bars
  const X = (x: number, y: number): P2 => [-7.5 + (x / (0.215 + 0.06 * Math.max(0, 1 - y))) * 57.3, y];
  for (const e of [-1, 1]) L([X(e * 0.081, 1.1), X(e * 0.081, 0.7), X(e * 0.081, 0.29)]); L([X(-0.081, 0.29), X(0.081, 0.29)]);
  L(([[-0.03, 0.985], [0.036, 0.985], [0.018, 0.9], [0.066, 0.92], [0.066, 0.862], [0.018, 0.878], [0.03, 0.735], [-0.034, 0.735], [-0.018, 0.878], [-0.066, 0.862], [-0.066, 0.92], [-0.018, 0.9]] as P2[]).map(([x, y]) => X(x, y)), true, 3);
  for (const y of [0.465, 0.42, 0.375, 0.33]) L([X(-0.066, y), X(0.062, y), X(0.062, y - 0.027), X(-0.066, y - 0.027)], true, 3);
  // double line above the hem, a single one along it
  for (const [a, b, u, v] of [[-98, -30, 0.262, 0.262], [15, 100, 0.285, 0.25]]) for (const dy of [0, 0.022]) L([[a, u - dy], [a + (b - a) * 0.3, u - dy + 0.012], [a + (b - a) * 0.62, v - dy - 0.01], [b, v - dy]], false, 8);
  L([[-98, 0.1], [-70, 0.1], [-52, 0.128], [-32, 0.135]], false, 6); L([[16, 0.18], [30, 0.188], [44, 0.155], [58, 0.13], [70, 0.133], [86, 0.096], [100, 0.095]], false, 5);
  // tulips, five-petalled flowers and long leaves
  const G = (d: number, y: number) => (x: number, h: number): V3 => P(d + (x / (0.2 + 0.075 * Math.max(0, 1 - y))) * 57.3, y + h), run = (g: (x: number, h: number) => V3, p: P2[], rad = 0.0036) => cut(s, spline(p.map(([x, h]): V3 => [x, h, 0]), 4).map(([x, h]) => g(x, h)), rad);
  const flower = (d: number, y: number, R: number, a0: number) => { const g = G(d, y); run(g, Array.from({ length: 9 }, (_, i): P2 => [Math.sin((i / 8) * TAU) * R * 0.2, Math.cos((i / 8) * TAU) * R * 0.2])); for (let i = 0; i < 5; i++) { const a = a0 + (i / 5) * TAU, q = (w: number, l: number): P2 => [Math.sin(a + w) * R * l, Math.cos(a + w) * R * l]; run(g, [q(-0.35, 0.24), q(-0.5, 0.62), q(-0.22, 0.92), q(0, 1.06), q(0.22, 0.92), q(0.5, 0.62), q(0.35, 0.24)]); } };
  const tulip = (d: number, y: number, h: number, t0: number) => { const g0 = G(d, y), g = (x: number, v: number) => g0(x * Math.cos(t0) + v * Math.sin(t0), v * Math.cos(t0) - x * Math.sin(t0)); run(g, [[0, 0], [-0.3 * h, 0.16 * h], [-0.36 * h, 0.5 * h], [-0.42 * h, h]]); run(g, [[0, 0], [0.3 * h, 0.16 * h], [0.36 * h, 0.5 * h], [0.42 * h, h]]); run(g, [[-0.42 * h, h], [-0.2 * h, 0.8 * h], [-0.12 * h, 0.55 * h]]); run(g, [[0.42 * h, h], [0.2 * h, 0.8 * h], [0.12 * h, 0.55 * h]]); run(g, [[-0.2 * h, 0.72 * h], [0, 1.05 * h], [0.2 * h, 0.72 * h]]); run(g, [[0, 0], [0.04 * h, -0.4 * h], [0.0, -0.9 * h]]); };
  const leaf = (d: number, y: number, l: number, a: number, bend: number) => { const g = G(d, y), q = (u: number, w: number): P2 => { const b = a + bend * u; return [Math.sin(b) * l * u + Math.cos(b) * w, Math.cos(b) * l * u - Math.sin(b) * w]; }; for (const e of [-1, 1]) run(g, [q(0, 0), q(0.3, e * l * 0.13), q(0.65, e * l * 0.12), q(1, 0)]); };
  flower(36, 0.49, 0.05, 0.2); flower(57, 0.72, 0.048, 0.5); tulip(31, 0.7, 0.075, 0.1); tulip(62, 0.45, 0.07, -0.1); flower(82, 0.5, 0.046, 0.1); tulip(84, 0.74, 0.07, 0.2); flower(72, 0.92, 0.04, 0); flower(98, 0.86, 0.045, 0.6);
  for (const [q, d] of [[[[40, 0.33], [30, 0.38], [33, 0.43]], 36], [[[34, 0.55], [42, 0.61], [55, 0.62], [59, 0.665]], 40], [[[62, 0.34], [70, 0.46], [69, 0.62], [72, 0.87]], 60], [[[80, 0.33], [88, 0.4], [83, 0.45]], 80], [[[84, 0.55], [90, 0.68], [94, 0.81]], 84], [[[-50, 0.31], [-44, 0.42], [-55, 0.52], [-50, 0.6]], -50], [[[-66, 0.33], [-72, 0.38], [-69, 0.4]], -68], [[[-68, 0.5], [-78, 0.58], [-72, 0.66]], -70], [[[-50, 0.79], [-56, 0.83], [-53, 0.86]], -50]] as Array<[P2[], number]>) { void d; const c = spline(q.map(([u, v]): V3 => [u, v, 0]), 5); cut(s, c.map(([u, v]) => P(u, v)), 0.0036); }
  leaf(27, 0.6, 0.09, 1.2, 0.5); leaf(50, 0.58, 0.09, 1.3, 0.6); leaf(38, 0.34, 0.075, 1.4, -0.9); leaf(40, 0.33, 0.06, -0.5, -0.6); leaf(63, 0.33, 0.06, 0.7, 0.4); leaf(60, 0.33, 0.07, -1.2, 0.7); leaf(38, 0.86, 0.07, 0.5, 0.5); leaf(80, 0.34, 0.07, 1.1, -0.6); leaf(46, 0.9, 0.06, -0.6, 0.4); leaf(75, 0.63, 0.07, -0.9, 0.6);
  tulip(-50, 0.68, 0.085, -0.1); flower(-68, 0.45, 0.048, 0.4); tulip(-72, 0.72, 0.075, 0.2); flower(-52, 0.9, 0.04, 0.1); flower(-90, 0.62, 0.045, 0.1); tulip(-92, 0.36, 0.07, 0.1);
  leaf(-50, 0.52, 0.1, -0.2, 0.9); leaf(-46, 0.4, 0.09, -0.5, 0.7); leaf(-72, 0.32, 0.07, 1.2, -0.8); leaf(-64, 0.33, 0.06, -0.9, 0.5); leaf(-62, 0.8, 0.07, 0.8, -0.5); leaf(-84, 0.8, 0.08, 0.3, 0.6); leaf(-78, 0.56, 0.06, -0.5, 0.6); leaf(-88, 0.95, 0.06, 0.8, 0.4);
}
function bishop(s: Sculpt) {
  s.tone = ST; mound(s, 0.37, 0.31, 0.075);
  stand(s, { tone: ST, h: 2.0, slab: [0.4, 0.36, 0.07], tris: 42000, far: 560 }, {
    dress: 'nude', hair: 'long', beard: 'full', age: 0.35, locks: { vol: 1.15, wave: 0.02 }, headScale: 1.2, head: { yaw: -7, pitch: 3, tilt: 3 }, traits: { nose: 1.12, hollow: 0.25, long: 1.04, frown: 0.2 }, footL: [0.13, 0.07, 0.0], footR: [-0.12, 0.07, 0.01],
    handR: [-0.165, 1.335, 0.27], elbowR: [-0.55, -1, -0.25], holdR: [0.03, 1, 0.06], gripRadius: 0.016, handL: [0.215, 0.965, 0.345], elbowL: [0.8, -0.5, -0.6], palmL: { palm: [-0.35, -0.25, -0.9], dir: [-0.72, -0.68, 0.1], curl: 0.5, spread: 0.2 },
  }, (c, C) => {
    const { j } = c;
    crisp(s, 0.013, () => { for (const [F, e] of [[j.footL, 1], [j.footR, -1]] as const) s.tube([add(F, [0, -0.02, 0]), add(F, [e * 0.014, -0.03, 0.12]), add(F, [e * 0.032, -0.044, 0.2]), add(F, [e * 0.042, -0.052, 0.255])], [0.05, 0.05, 0.04, 0.022], { k: 0.02, squash: [[0, 1, 0], 0.8] }); });
    for (const sg of [-1, 1] as Side[]) { const [E, W] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR]; crisp(s, 0.014, () => { s.tube([lerp(E, W, 0.1), lerp(E, W, 0.55), lerp(E, W, 0.93)], [0.058, 0.05, 0.042], { k: 0.006, wrinkle: { n: 6, amp: 0.004 } }); for (const t of [0.84, 0.94]) s.tube([lerp(E, W, t - 0.02), lerp(E, W, t + 0.02)], 0.0455, { k: 0.004 }); }); }
    // undergown with straight pleats
    robe(s, C, { prof: [[0.32, 0.235, 0.16, 0, 0.0], [0.2, 0.24, 0.165, 0, 0.0], [0, 0.25, 0.172, 0, 0.0]], hem: [[-60, 0.01], [-26, 0.055], [0, 0.03], [26, 0.055], [60, 0.01], [180, 0.01]], layers: [{ folds: drops(-180, 180, 22, 0.32, 0.01, { h: 0.036, w: 0.026, seed: 3, ends: [0.9, 1] }) }] });
    const P = robe(s, C, { cell: 0.72, k: 0.004, prof: BROAD, hem: [[-100, 0.075], [-72, 0.07], [-52, 0.1], [-34, 0.105], [-8, 0.115], [14, 0.15], [30, 0.16], [44, 0.125], [58, 0.1], [70, 0.105], [84, 0.065], [180, 0.07]], layers: [
      { folds: [fold([[-62, 0.95], [-60, 0.5], [-64, 0.08]], 0.05, 0.02, [0.1, 1]), fold([[34, 0.9], [36, 0.5], [36, 0.12]], 0.06, 0.018, [0.1, 1]), fold([[60, 1.0], [66, 0.5], [70, 0.08]], 0.05, 0.034, [0.1, 1]), ...drops(95, 265, 6, 1.3, 0.08, { h: 0.034, w: 0.05, seed: 6 })] },
      { edge: [[-34, 1.16], [22, 1.16], [22, 0.95], [17, 0.6], [13.6, 0.27], [-26.4, 0.27], [-30, 0.6], [-34, 0.95]], lift: 0.022, flare: 0, thru: 0.1 },
      // the omophorion crossed over the breast
      { edge: [[-100, 1.56], [100, 1.56], [100, 1.3], [62, 1.2], [44, 1.155], [22, 1.17], [-4, 1.12], [-26, 1.13], [-46, 1.165], [-64, 1.22], [-100, 1.32]], lift: 0.02, flare: 0.012, thru: 0.1 },
      { edge: [[-100, 1.56], [-34, 1.53], [-22, 1.42], [2, 1.235], [30, 1.42], [44, 1.53], [100, 1.56], [100, 1.28], [62, 1.2], [44, 1.153], [22, 1.17], [-4, 1.12], [-26, 1.13], [-46, 1.165], [-64, 1.22], [-100, 1.3]], lift: 0.014, flare: 0.004, thru: 0.2 }] });
    bell(c, C, -1, { at: 0.5, drop: 0.23, wide: 0.08, r: [0.092, 0.095], seed: 3 }); bell(c, C, 1, { at: 0.72, drop: 0.3, wide: 0.085, r: [0.094, 0.1], seed: 7 });
    // edges of the crossed bands, pleats of the shirt between them
    { const B = (x: number, y: number) => front(s, x, y), ln = (a: P2, b: P2) => cut(s, Array.from({ length: 11 }, (_, i) => B(a[0] + ((b[0] - a[0]) * i) / 10, a[1] + ((b[1] - a[1]) * i) / 10)), 0.0052);
      ln([-0.115, 1.45], [0.012, 1.2]); ln([0.012, 1.2], [0.075, 1.172]); ln([0.13, 1.45], [0.0, 1.2]); ln([0.0, 1.2], [-0.115, 1.165]); ln([-0.13, 1.43], [-0.04, 1.255]); ln([0.148, 1.43], [0.055, 1.255]); for (const x of [-0.03, 0.008, 0.045]) ln([x, 1.44], [x * 0.5 + 0.004, 1.31 - 0.02 * Math.abs(x) * 20]); }
    incised(s, (d, y) => P(d, y, 0.0005));
    // tassels below the panel
    s.detail(() => { const m = robeMap({ prof: BROAD, layers: [] }); for (let i = 0; i < 6; i++) { const d = -25 + i * 8.6, p = m.at(d, 0.262, 0.036); s.ball(p, 0.0135, { k: 0.002 }); spun(s, add(p, [0, -0.012, 0]), [0, -1, 0.05], [[0, 0.007], [0.012, 0.0125], [0.06, 0.0145], [0.125, 0.0155], [0.132, 0.012]]); } }, 0.0075, 0.8);
    const H = headOf(c); mitre(s, H);
    crisp(s, 0.0095, () => { const G = H, H1 = (x: number, y: number, z: number) => G(x * 1.16, y * 1.16, z * 1.16); s.ell(H1(0, -0.09, 0.036), [0.054, 0.046, 0.042], { k: 0.02, basis: [H.x, H.u, H.f] }); for (let i = 0; i < 17; i++) { const row = i < 9 ? 0 : 1, u = row ? (i - 12.5) / 4 : (i - 4) / 4, a = u * (row ? 0.7 : 1.02), y0 = row ? -0.07 : -0.034 - 0.045 * (1 - Math.abs(u)), g = i % 2 ? 1 : -1, R = 0.074, p = (h: number, o: number, w = 0): V3 => H1(Math.sin(a) * (R * (1 - 0.12 * Math.abs(u)) + o) + w, h, Math.cos(a) * (R + 0.02 + o) - 0.004); strand(s, [p(y0, -0.006), p(y0 - 0.022, 0.01, g * 0.008), p(y0 - 0.042, 0.012, -g * 0.007), p(y0 - 0.062 - 0.008 * (1 - Math.abs(u)), 0.002, g * 0.004), p(y0 - 0.048, -0.004, g * 0.012)], [0.013, 0.018, 0.0175, 0.013, 0.006], { k: 0.004, folds: { n: 3, amp: 0.002, twist: 8 } }); } });
    crisp(s, 0.01, () => { // two locks down on the left shoulder
      for (const e of [-1, 1]) strand(s, [H(e * 0.085, 0.0, -0.03), H(e * 0.1, -0.07, -0.015), H(e * 0.094, -0.13, 0.005), H(e * 0.112, -0.185, 0.0)], [0.026, 0.03, 0.028, 0.01], { k: 0.006, folds: { n: 4, amp: 0.005, twist: 6 } }); });
    // chain with the cross on the breast
    const k: V3 = [-0.02, 1.2, 0.226]; chain(s, [[-0.105, 1.485, 0.1], [-0.082, 1.34, 0.188], [-0.055, 1.25, 0.215], k], 0.0085); chain(s, [[0.1, 1.485, 0.1], [0.075, 1.34, 0.19], [0.03, 1.25, 0.218], k], 0.0085);
    crisp(s, 0.01, () => { const p = add(k, [0, -0.012, 0.004]); s.slab(add(p, [0, -0.05, 0]), [0.026, 0.115, 0.02], 0.003, { k: 0.002 }); s.slab(add(p, [0, -0.036, 0]), [0.088, 0.028, 0.02], 0.003, { k: 0.002 }); for (const [x, y] of [[-0.04, -0.036], [0.04, -0.036], [0, -0.1]]) s.slab(add(p, [x, y, 0]), x ? [0.016, 0.042, 0.023] : [0.042, 0.016, 0.023], 0.003, { k: 0.002 }); });
    // cross with three bars in the raised hand
    crisp(s, 0.01, () => { const g = j.gripR, q = (x: number, y: number): V3 => add(g, [x + y * 0.03, y - x * 0.03, y * 0.06 + 0.004]); s.tube([q(0, -0.085), q(0, 0.2)], 0.0145, { k: 0.002 }); for (const [y, w] of [[0.085, 0.082], [0.14, 0.052], [-0.07, 0.024]] as P2[]) { s.tube([q(-w, y), q(w, y)], 0.0125, { k: 0.002 }); for (const e of [-1, 1]) { s.ball(q(e * (w + 0.007), y), 0.0135, { k: 0.002 }); for (const f of [-1, 1]) s.ball(q(e * w, y + f * 0.013), 0.0095, { k: 0.002 }); } } s.ball(q(0, 0.21), 0.0135, { k: 0.002 }); for (const f of [-1, 1]) s.ball(q(f * 0.013, 0.197), 0.0095, { k: 0.002 }); });
    // staff with the two serpents
    crisp(s, 0.011, () => { const a: V3 = [-0.045, 0.0, 0.34], b: V3 = [0.215, 1.46, 0.335], u = norm(sub(b, a)), L = Math.hypot(...sub(b, a)), P = (t: number): V3 => add(a, mul(u, t));
      spun(s, a, u, [[0.0, 0.019], [0.6, 0.021], [0.98, 0.022], [1.0, 0.031], [1.02, 0.031], [1.035, 0.024], [1.2, 0.025], [1.22, 0.04], [1.245, 0.043], [1.265, 0.036], [1.28, 0.022], [1.34, 0.021], [1.37, 0.028], [1.4, 0.022], [L - 0.05, 0.026], [L, 0.03]]);
      const t = P(L), X = (x: number, y: number, z = 0): V3 => add(t, [x + y * 0.17, y - x * 0.17, z]);
      s.ell(X(0, 0.03), [0.034, 0.026, 0.03], { k: 0.004 }); s.tube([X(0, 0.04), X(0, 0.1)], [0.015, 0.012], { k: 0.003 }); s.ball(X(0, 0.108), 0.017, { k: 0.002 });
      s.tube(spline([X(-0.02, -0.12, 0.024), X(0.022, -0.075, 0.028), X(-0.022, -0.03, 0.03), X(0.02, 0.0, 0.02), X(0.07, 0.0, 0.01), X(0.115, 0.02, 0.005), X(0.118, 0.065, 0.005), X(0.085, 0.082, 0.008)], 5), 0.0125, { k: 0.003 }); s.ell(X(0.08, 0.083, 0.008), [0.019, 0.014, 0.014], { k: 0.003 });
      s.tube(spline([X(0.02, -0.12, 0.02), X(-0.022, -0.075, 0.024), X(0.02, -0.02, 0.03), X(-0.02, 0.0, 0.02), X(-0.07, 0.015, 0.01), X(-0.105, 0.05, 0.005), X(-0.09, 0.09, 0.005), X(-0.056, 0.082, 0.008)], 5), 0.0125, { k: 0.003 }); s.ell(X(-0.05, 0.078, 0.008), [0.019, 0.014, 0.014], { k: 0.003 }); });
  });
}
/** crown of the Eastern bishops: band, ring of stones, dome, cross */
function mitre(s: Sculpt, H: HF) { tiny(s, () => {
  const o = H(0, 0.085, -0.012), u = norm(sub(H(0, 1, 0), H(0, 0, 0))), B: [V3, V3, V3] = [H.x, H.u, H.f], at = (a: number, r: number, y: number): V3 => H(Math.sin(a) * r, 0.085 + y, Math.cos(a) * r - 0.012);
  spun(s, o, u, [[0, 0.104], [0.004, 0.109], [0.014, 0.109], [0.017, 0.105], [0.021, 0.11], [0.031, 0.112], [0.035, 0.107], [0.045, 0.111], [0.1, 0.122], [0.122, 0.121], [0.15, 0.113], [0.178, 0.095], [0.2, 0.068], [0.213, 0.035], [0.217, 0.004]]);
  const N = 11, arch = (a: number, x: number, y: number, d = 0): V3 => at(a + x, 0.124 + 0.18 * Math.max(0, y - 0.045) + d, y), w = Math.PI / N;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU, n = norm(sub(at(a, 0.2, 0.05), at(a, 0, 0.05))), bs: [V3, V3, V3] = [norm(sub(at(a + 0.1, 0.12, 0), at(a - 0.1, 0.12, 0))), B[1], n];
    // pointed arches standing round the dome, a cut stone in each
    s.sheet([[-1, 0.045], [-1, 0.075], [-0.72, 0.098], [-0.1, 0.12]].map(([x, y]) => [-1, -0.4, 0.4, 1].map((v) => arch(a, w * 0.94 * Math.abs(x) * v, y, -0.006))), 0.014, { k: 0.002 });
    s.tube(spline([arch(a, -w * 0.95, 0.045), arch(a, -w * 0.95, 0.078), arch(a, -w * 0.6, 0.106), arch(a, 0, 0.124), arch(a, w * 0.6, 0.106), arch(a, w * 0.95, 0.078), arch(a, w * 0.95, 0.045)], 3), 0.0072, { k: 0.002 });
    const g = arch(a, 0, 0.078, 0.002); s.at({}, () => s.shape((x, y, z) => { const v: V3 = [x - g[0], y - g[1], z - g[2]], p = bs.map((b) => Math.abs(v[0] * b[0] + v[1] * b[1] + v[2] * b[2])); return (p[0] / 0.0125 + p[1] / 0.021 + p[2] / 0.013 - 1) * 0.0085; }, g, 0.024, { k: 0.001 })); }
  // ribs over the dome, stones between them
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.16, n = norm(sub(at(a, 0.2, 0.05), at(a, 0, 0.05))); for (const [y, R, z] of [[0.13, 0.121, 0.012], [0.152, 0.115, 0.0125], [0.173, 0.1, 0.012], [0.192, 0.08, 0.011]]) s.ball(at(a, R, y), z, { k: 0.002 }); const b = a + Math.PI / 4; s.ell(at(b, 0.108, 0.162), [0.02, 0.022, 0.012], { k: 0.002, basis: [norm(sub(at(b + 0.1, 0.12, 0), at(b - 0.1, 0.12, 0))), B[1], norm(sub(at(b, 0.2, 0.05), at(b, 0, 0.05)))] }); void n; }
  const T = (x: number, y: number): V3 => H(x, 0.302 + y, -0.012); s.ball(T(0, 0.004), 0.017, { k: 0.002 }); s.tube([T(0, 0), T(0, 0.055)], 0.0085, { k: 0.002 }); s.tube([T(-0.02, 0.036), T(0.02, 0.036)], 0.0085, { k: 0.002 });
}); }

const PH = 'barbarakirche', W = (key: string, name: string, about: string, x: number, z: number, build: (s: Sculpt) => void): Work => ({ id: `barbarakirche-${key}`, name, place: 'Ukrainian Church of Saint Barbara', artist: 'unknown', year: '19th century', about, x, z, y: 19.7, facing: bearing(276), photo: PH, fixed: true, wall: PH, build });
export default works(
  W('barbara', 'Saint Barbara', 'The patron of the church wears a crown; she holds the cross on her chain to her breast and carries a palm.', 665.07, -395.65, barbara),
  W('bischof', 'Bishop of the Eastern rite', 'He wears the crown and the long sakkos of the Eastern Church and holds a cross with three bars and a staff with two serpents.', 665.96, -387.58, bishop),
);
