import type { Work } from '../lib/work.ts';
import { add, bodice, cloth, crisp, cross, figure, headOf, kilt, lap, lerp, mul, norm, roll, spline, strand, sub, SIDES, TAU, type Fig, type Pose, type Sculpt, type V3 } from './jus-lib.ts';
import { BRONZE, DM, fieldCap, harness, jacket, musket, shako } from './jus-dm-lib.ts';

/** The four figure groups of the Deutschmeister monument, heights in metres over the ground of the square. Places measured on the long-lens front view. */
const C = 0.021;
/** point given in the frame of the group, seen from a figure turned by ry and standing at o */
const within = (o: V3, ry: number) => (p: V3): V3 => { const a = (ry * Math.PI) / 180, x = p[0] - o[0], z = p[2] - o[2]; return [x * Math.cos(a) - z * Math.sin(a), p[1] - o[1], x * Math.sin(a) + z * Math.cos(a)]; };
const turned = (d: V3, ry: number): V3 => within([0, 0, 0], ry)(d);
/** bronze plinth with a worked edge */
const plinth = (s: Sculpt, w: number, h: number, d: number) => { s.slab([0, h / 2, 0], [w, h, d], 0.02, { k: 0.006 }); s.slab([0, h * 0.28, 0], [w + 0.05, h * 0.5, d + 0.05], 0.015, { k: 0.006 }); };
/** heap of earth and stones */
const earth = (s: Sculpt, list: Array<[number, number, number, number, number, number]>) => { for (const [x, y, z, a, b, c] of list) s.ell([x, y, z], [a, b, c], { k: 0.05 }); s.slab([0, -0.53, 0], [3, 1, 3], 0.002, { cut: true, k: 0.004 }); };
/** gaiters, shoes and seams below the knee */
const gaiters = ({ s, j }: Fig, buttons = true) => { for (const e of SIDES) { const K = e > 0 ? j.kneeL : j.kneeR, A = e > 0 ? j.footL : j.footR, d = sub(A, K); s.tube([add(K, mul(d, 0.42)), add(K, mul(d, 0.7)), add(A, [0, 0.0, 0.005])], [0.066, 0.06, 0.055], { k: 0.012 }); if (buttons) crisp(s, 0.011, () => { const out = norm(cross(d, [0, 0, 1])); for (let i = 0; i < 6; i++) s.ball(add(add(K, mul(d, 0.46 + i * 0.085)), mul(out, -e * 0.062)), 0.009, { k: 0.003 }); }); } };
const sabre = (s: Sculpt, g: V3, d0: V3, L: number, edge: V3, o: { scabbard?: boolean } = {}) => {
  const d = norm(d0), n = norm(cross(cross(d, edge), d)), p = (t: number, b = 0): V3 => add(g, add(mul(d, t), mul(n, b)));
  crisp(s, 0.012, () => {
    strand(s, [p(0.07), p(L * 0.35, -0.018), p(L * 0.7, -0.012), p(L, 0.03)], o.scabbard ? [0.022, 0.022, 0.021, 0.018] : [0.02, 0.02, 0.018, 0.008], { k: 0.003, squash: [norm(cross(d, n)), o.scabbard ? 0.55 : 0.7] });
    s.tube([p(-0.07, 0.01), p(0.07)], 0.015, { k: 0.004 }); s.ball(p(-0.085, 0.012), 0.022, { k: 0.004 });
    s.tube(spline([p(-0.08, 0.02), p(-0.04, 0.07), p(0.04, 0.075), p(0.085, 0.0)], 4), 0.0085, { k: 0.003 }); s.slab(p(0.085), [0.05, 0.03, 0.05], 0.01, { k: 0.004 });
  });
};

/** bearer of the regiment's colours in field dress on the top of the pier */
function flagBearer(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 46000; s.farTris = 2200;
  s.at({ pos: [0, 7.73, 0] }, () => s.piece(() => plinth(s, 0.98, 0.14, 0.96), 0.03));
  s.at({ pos: [-0.03, 7.85, -0.06], scale: 1.68 }, () => {
    const G: V3 = [0.42, 1.88, 0.2], tip: V3 = [0.06, 2.99, 0.12], foot: V3 = [0.78, 0.34, 0.3], up = norm(sub(tip, foot)), P = (y: number, x = 0, z = 0): V3 => add(add(tip, mul(up, (y - tip[1]) / up[1])), [x, 0, z]);
    s.piece(() => {
      earth(s, [[-0.02, 0.0, 0.0, 0.27, 0.05, 0.25]]); for (const [x, y, z, a, b, d, r] of [[-0.17, 0.1, 0.16, 0.2, 0.26, 0.24, 12], [-0.2, 0.17, 0.0, 0.17, 0.32, 0.18, -20], [-0.08, 0.05, 0.13, 0.2, 0.14, 0.26, 30]]) s.at({ pos: [x, y, z], ry: r, rz: r * 0.5 }, () => s.slab([0, 0, 0], [a, b, d], 0.04, { k: 0.03 })); s.slab([0, -0.53, 0], [3, 1, 3], 0.002, { cut: true, k: 0.004 });
      for (let i = 0; i < 7; i++) strand(s, [[-0.26 + 0.02 * i, 0.12, 0.05 - 0.03 * i], [-0.3 + 0.02 * i, 0.27 + 0.02 * (i % 3), 0.05 - 0.03 * i], [-0.33 + 0.035 * i, 0.36 + 0.03 * (i % 2), 0.08 - 0.03 * i]], [0.022, 0.03, 0.006], { k: 0.01 });
    }, 0.024);
    figure(s, C, { dress: 'trousers', hair: 'short', beard: 'moustache', headScale: 1.03, girth: 1.04, side: -5, twist: 6, lean: -2, pelvis: [0, 0.95, 0], footL: [0.12, 0.07, -0.05], footR: [-0.16, 0.29, 0.25], kneeR: [-0.15, 0.1, 1], toes: 16, handL: G, holdL: up, elbowL: [1, -0.2, -0.3], handR: [-0.38, 0.86, 0.2], elbowR: [-1, 0, -0.5], holdR: [0.42, 0.9, -0.2], gripRadius: 0.022, head: { yaw: -6, pitch: -8, tilt: -3 }, traits: { chin: 1.08, nose: 1.05 } } as Pose, (c) => {
      const { j, F, T } = c;
      // blouse with standing collar, pockets and belt; skirts to the thigh
      jacket(c, { legs: 0.09, end: 0.45, seed: 4 }); kilt(c, C, 1.0, 0.72, 0.235, { folds: 9, amp: 0.026, seed: 2 });
      s.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return add(j.neck, [Math.sin(a) * 0.066, -0.022 - 0.012 * Math.cos(a), 0.01 + Math.cos(a) * 0.07]); }), 0.021, { k: 0.008 });
      harness(c, { double: false, belts: false }); crisp(s, 0.013, () => {
        for (const e of SIDES) { s.slab(F(e * 0.09, 0.36, 0.014), [0.095, 0.045, 0.02], 0.008, { k: 0.006 }); s.ball(F(e * 0.09, 0.345, 0.028), 0.009, { k: 0.003 }); s.slab(T(e * 0.17, 0.06, 0.09), [0.09, 0.075, 0.06], 0.012, { k: 0.006 }); }
        s.slab(T(0, 0.06, 0.152), [0.06, 0.05, 0.02], 0.008, { k: 0.004 });
        // bandolier of the scabbard
        s.tube([F(-0.12, 0.5, 0.022), F(0.02, 0.28, 0.034), F(0.15, 0.08, 0.02)], 0.013, { k: 0.004 });
      });
      // creases of blouse and sleeves
      for (const [a, b, d] of [[[0.12, 0.4, 0.012], [0.04, 0.3, 0.014], [-0.05, 0.24, 0.01]], [[0.13, 0.3, 0.008], [0.05, 0.2, 0.012], [-0.06, 0.15, 0.01]], [[-0.13, 0.26, 0.008], [-0.06, 0.17, 0.012], [0.02, 0.13, 0.01]]] as V3[][]) s.tube(spline([F(...a), F(...b), F(...d)], 4), 0.011, { k: 0.012 });
      for (const e of SIDES) { const S = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR, H = e > 0 ? j.handL : j.handR; s.tube([lerp(E, H, 0.78), lerp(E, H, 0.93)], [0.052, 0.055], { k: 0.006 }); for (let i = 0; i < 5; i++) s.ring(lerp(S, E, 0.3 + i * 0.16), 0.056, 0.011, norm(add(sub(E, S), [0.12 * Math.sin(i * 2), 0.1, 0.1 * Math.cos(i * 3)])), { k: 0.012 }); s.ring(lerp(E, H, 0.25), 0.05, 0.01, norm(sub(H, E)), { k: 0.012 }); }
      gaiters(c);
      // greatcoat falling open behind him to the calf
      cloth(s, C, 1, [[[0.215, 0.99, 0.08], [0.24, 1.0, -0.06], [0.1, 1.02, -0.19], [-0.1, 1.02, -0.19], [-0.22, 1.0, -0.08]], [[0.27, 0.74, 0.12], [0.31, 0.74, -0.08], [0.13, 0.75, -0.27], [-0.12, 0.75, -0.27], [-0.27, 0.77, -0.1]], [[0.31, 0.42, 0.1], [0.37, 0.4, -0.1], [0.17, 0.41, -0.32], [-0.14, 0.42, -0.31], [-0.3, 0.46, -0.13]], [[0.31, 0.24, 0.07], [0.39, 0.18, -0.12], [0.2, 0.17, -0.35], [-0.12, 0.2, -0.34], [-0.3, 0.27, -0.16]]], { folds: 9, amp: 0.045, top: 0.4, seed: 5, hem: 0.03, clear: 0.008 });
      s.tube([[0.27, 0.95, 0.09], [0.36, 0.5, 0.0], [0.4, 0.1, -0.06]], [0.022, 0.021, 0.02], { k: 0.004 }); s.ring([0.385, 0.2, -0.045], 0.022, 0.007, [0.05, -1, -0.15], { k: 0.003 });
      sabre(s, j.gripR, sub(add(j.shoulderR, [-0.02, 0.05, 0.12]), j.gripR), 0.82, [1, 0, 0.2]);
      fieldCap(c);
    });
    // pole with wire winding, spear point and bow
    s.piece(() => {
      s.tube([foot, P(1.2), P(2.88)], [0.021, 0.021, 0.018], { k: 0.003 }); s.tube([foot, add(foot, mul(up, 0.03))], 0.027, { k: 0.004 });
      for (let i = 0; i < 40; i++) { const y = 0.42 + i * 0.034; s.ring(P(y), 0.021, 0.0045, norm(add(up, [0.35, 0, 0.3])), { k: 0.002 }); }
      s.tube([P(2.86), P(2.93), P(3.0), P(3.09)], [0.014, 0.036, 0.034, 0.003], { k: 0.003, squash: [[0, 0, 1], 0.4] }); s.ball(P(2.85), 0.024, { k: 0.004 });
      for (const e of SIDES) { s.sheet([-1, 0, 1].map((w) => spline([P(2.78 + w * 0.012, 0, 0.03), P(2.85 + w * 0.03, e * 0.07, 0.05), P(2.83 + w * 0.045, e * 0.15, 0.04), P(2.76 + w * 0.045, e * 0.155, 0.02), P(2.73 + w * 0.03, e * 0.07, 0.03), P(2.78 + w * 0.012, 0, 0.03)], 4)), 0.016, { k: 0.004 }); }
      s.ball(P(2.78, 0, 0.03), 0.034, { k: 0.01 });
      for (const [e, l] of [[1, 0.24], [0.45, 0.33]]) strand(s, [P(2.77, 0, 0.03), P(2.7, e * 0.12, 0.05), P(2.77 - l, e * 0.13, 0.04)], [0.024, 0.042, 0.04], { k: 0.005, squash: [[0, 0, 1], 0.32] });
    }, 0.0165);
    // furled colours: heavy folds from the point to the fist, zigzag of the fringed edge, the rest thrown over the hand
    s.piece(() => {
      s.tube([P(2.76), P(2.55, -0.035), P(2.3, -0.07), P(2.1, -0.07), P(1.98, -0.02)], [0.03, 0.085, 0.13, 0.13, 0.05], { k: 0.02, folds: { n: 6, amp: 0.018, twist: 2 }, squash: [[0, 0, 1], 0.7] });
      const row = (y: number, a: number, b: number, z: number, dy: number): V3[] => [P(y - dy, a, z * 0.3), P(y - dy * 0.55, a * 0.55 + b * 0.45, z), P(y, b, z * 0.5)];
      for (const [z, sd] of [[0.075, 3], [-0.075, 7]]) cloth(s, 0.02, 1, [row(2.76, -0.03, 0.04, z * 0.5, 0), row(2.52, -0.13, 0.07, z, 0.0), row(2.27, -0.23, 0.075, z * 1.25, 0.02), row(2.07, -0.27, 0.06, z * 1.15, 0.05), row(1.98, -0.27, 0.03, z, 0.1)], { folds: 6, amp: 0.04, top: 0.8, seed: sd, hem: 0.06, clear: false, thick: 0.024 });
      cloth(s, 0.02, 1, [[P(2.0, -0.07, -0.05), P(2.02, 0.02, -0.09), P(1.99, 0.1, -0.04)], [P(1.86, -0.13, -0.07), P(1.86, 0.03, -0.13), P(1.84, 0.13, -0.05)], [P(1.66, -0.15, -0.08), P(1.62, 0.02, -0.14), P(1.66, 0.13, -0.05)], [P(1.55, -0.15, -0.08), P(1.42, 0.01, -0.13), P(1.45, 0.1, -0.04)]], { folds: 6, amp: 0.045, top: 0.7, seed: 9, hem: 0.08, clear: false, thick: 0.026 });
      s.detail(() => { for (let i = 0; i < 26; i++) { const u = i / 25, p = P(1.95 - 0.1 * (1 - u) + 0.035 * Math.sin(i * 1.9), -0.27 + 0.3 * u, 0.09 * Math.sin(u * 3.1) + 0.03 * Math.cos(i * 1.9)); strand(s, [p, add(p, [0.004 * Math.sin(i), -0.045, 0]), add(p, [0.01 * Math.sin(i * 3), -0.075, 0.004])], [0.012, 0.01, 0.004], { k: 0.004 }); } }, 0.013, 0.8);
    }, 0.022);
  });
}

/** Vindobona on the round step before the pier, holding the laurel wreath up to the soldier */
function vindobona(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 44000; s.farTris = 2200;
  s.at({ pos: [0, 3.28, 1.18], scale: 1.28 }, () => {
    s.piece(() => {
      s.drum([0, -0.02, -0.06], [0, 0.07, -0.06], 0.62, { k: 0.01 }); s.drum([0, 0.06, -0.06], [0, 0.1, -0.06], 0.57, { k: 0.02 });
      s.slab([0.0, 0.3, -0.1], [0.5, 0.52, 0.5], 0.09, { k: 0.05 }); s.slab([0.22, 0.17, 0.05], [0.4, 0.3, 0.4], 0.07, { k: 0.05 }); s.slab([-0.24, 0.13, -0.12], [0.26, 0.22, 0.4], 0.06, { k: 0.05 });
    }, 0.03);
    figure(s, C, { female: true, dress: 'nude', hair: 'bun', headScale: 1.03, pelvis: [-0.02, 0.6, -0.06], lean: -5, side: 4, twist: -4, footL: [0.36, 0.16, 0.5], kneeL: [0.25, 0.4, 1], footR: [0.12, 0.17, 0.44], kneeR: [-0.5, 0.35, 1], toes: 18, handR: [-0.15, 1.62, 0.1], elbowR: [-1, 0.1, -0.2], holdR: [1, 0.15, 0.2], gripRadius: 0.014, handL: [0.42, 0.93, 0.28], elbowL: [1, 0.1, -0.6], palmL: { palm: [0.1, -1, 0.1], dir: [0.5, -0.2, 0.8], curl: 0.45 }, head: { yaw: -42, pitch: -24, tilt: -4 }, traits: { nose: 1.05, chin: 1.05 } } as Pose, (c) => {
      const { j, F, T } = c, H = headOf(c);
      bodice(c, C, { waist: 0.13, sleeves: true, seed: 6 });
      lap(c, C, { hem: 0.1, seed: 5, folds: 15, amp: 0.055, wide: 1.1 });
      // mantle across the knees, its edge falling from the right knee to the left foot
      const K = j.kneeR, L = j.kneeL;
      cloth(s, C, 1, [[T(-0.21, 0.05, 0.0), T(-0.08, 0.05, 0.16), T(0.08, 0.05, 0.16), T(0.21, 0.04, 0.03)], [add(K, [-0.12, 0.05, -0.14]), add(K, [0.03, 0.085, -0.05]), add(L, [-0.1, 0.07, -0.05]), add(L, [0.12, 0.05, -0.16])], [add(K, [-0.15, -0.02, 0.02]), add(K, [0.02, 0.0, 0.1]), add(L, [-0.08, -0.03, 0.1]), add(L, [0.12, -0.03, 0.02])], [add(K, [-0.18, -0.2, 0.02]), add(K, [0.0, -0.17, 0.14]), add(L, [-0.06, -0.19, 0.14]), add(L, [0.13, -0.18, 0.08])], [add(K, [-0.21, -0.3, 0.0]), add(K, [-0.02, -0.24, 0.16]), add(L, [-0.03, -0.38, 0.2]), add(L, [0.13, -0.43, 0.12])]], { folds: 9, amp: 0.05, top: 0.5, seed: 8, hem: 0.045, clear: 0.01 });
      // the rest of the mantle falls over the seat beside and behind her
      cloth(s, C, 1, [[T(-0.18, 0.06, 0.06), T(-0.21, 0.06, -0.08), T(-0.1, 0.07, -0.17), T(0.1, 0.07, -0.17), T(0.2, 0.06, -0.06)], [[-0.31, 0.5, 0.12], [-0.33, 0.5, -0.12], [-0.17, 0.5, -0.38], [0.16, 0.5, -0.38], [0.31, 0.5, -0.1]], [[-0.34, 0.3, 0.14], [-0.38, 0.28, -0.14], [-0.2, 0.26, -0.44], [0.18, 0.26, -0.43], [0.36, 0.3, -0.12]], [[-0.36, 0.14, 0.12], [-0.41, 0.12, -0.16], [-0.23, 0.11, -0.47], [0.2, 0.11, -0.46], [0.38, 0.15, -0.14]]], { folds: 11, amp: 0.05, top: 0.4, seed: 12, hem: 0.03, clear: 0.01 });
      for (let i = 0; i < 5; i++) s.tube(spline([add(K, [-0.05 + i * 0.03, -0.02 - i * 0.05, 0.1]), add(lerp(K, L, 0.55), [0, -0.16 - i * 0.045, 0.14]), add(L, [0.05, -0.24 - i * 0.03, 0.13])], 5), 0.014, { k: 0.016 });
      // broad edge lying about the waist, girdle beneath the breast
      roll(s, 1, [T(-0.2, 0.05, -0.04), T(-0.13, 0.06, 0.13), T(0.02, 0.035, 0.175), T(0.15, 0.05, 0.12), T(0.21, 0.07, -0.02)], 0.034, 4);
      s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.138, 0.2, Math.cos(a) * 0.118); }), 0.018, { k: 0.006 });
      // wide open sleeves slipping from both arms
      const wide = (sg: 1 | -1, S: V3, E: V3, d: V3, len: number, sd: number) => { const p = (t: number, a: number, b: number): V3 => add(lerp(S, E, t), add(mul(d, a), [0, -b, 0])); cloth(s, C, sg, ([[p(-0.05, -0.02, -0.06), p(0.4, 0.05, -0.05), p(0.92, 0.04, -0.03)], [p(-0.05, 0.02, 0.09), p(0.42, 0.13, 0.1), p(0.9, 0.1, 0.1)], [p(-0.02, 0.05, len * 0.55), p(0.4, 0.2, len * 0.6), p(0.7, 0.18, len * 0.55)], [p(0, 0.04, len), p(0.34, 0.17, len * 1.05), p(0.56, 0.2, len * 0.9)]] as V3[][]).map((r) => r.map(([x, y, z]): V3 => [x * sg, y, z])), { folds: 6, amp: 0.045, top: 0.5, seed: sd, hem: 0.045, clear: false, thick: 0.022 }); };
      wide(-1, j.shoulderR, j.elbowR, [-0.7, 0, -0.25], 0.38, 3); wide(-1, j.shoulderR, j.elbowR, [-0.75, 0, 0.35], 0.36, 5);
      wide(1, j.shoulderL, j.elbowL, [0.2, 0, -0.4], 0.34, 4); wide(1, j.shoulderL, j.elbowL, [0.25, 0, 0.45], 0.3, 7);
      s.tube([lerp(j.shoulderR, j.elbowR, 0.4), j.elbowR, lerp(j.elbowR, j.handR, 0.7)], [0.052, 0.045, 0.036], { k: 0.02, folds: { n: 6, amp: 0.006, twist: 4 } });
      // mural crown over plaited hair
      s.detail(() => {
        const A = (a: number, y: number, r: number): V3 => { const q = H(Math.sin(a) * r * 0.96, 0, Math.cos(a) * r * 1.06 - 0.03); return add(q, add(mul(H.u, y - 0.28 * Math.cos(a) * -0.1), mul(H.f, -0.25 * (y - 0.07)))); };
        for (const [y, r] of [[0.068, 0.012], [0.088, 0.009], [0.128, 0.008]]) s.tube(Array.from({ length: 37 }, (_, i) => A((i / 36) * TAU, y, 0.092)), r, { k: 0.003 });
        s.sheet([0.066, 0.095, 0.126].map((y) => Array.from({ length: 33 }, (_, i) => A((i / 32) * TAU, y, 0.09))), 0.012, { k: 0.003 });
        for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; s.tube([A(a, 0.08, 0.094), A(a, 0.155, 0.095)], [0.017, 0.0185], { k: 0.003 }); for (const q of [-0.17, 0, 0.17]) s.tube([A(a + q, 0.15, 0.1), A(a + q, 0.172, 0.1)], 0.0065, { k: 0.002 }); }
        s.ell(H(0, 0.085, -0.03), [0.082, 0.045, 0.09], { k: 0.01 });
        const braid = spline([H(0.085, 0.02, -0.03), H(0.12, -0.08, 0.0), add(j.shoulderL, [-0.05, 0.06, 0.07]), F(0.1, 0.36, 0.05), F(0.095, 0.2, 0.05)], 6);
        for (const q of [0, 1, 2]) s.tube(braid.map((p, i) => add(p, [Math.sin(i * 1.25 + (q * TAU) / 3) * 0.015, 0, Math.cos(i * 2.5 + (q * TAU) / 3) * 0.009])), braid.map((_, i) => 0.0155 * (1 - 0.35 * (i / braid.length))), { k: 0.003 });
      }, 0.0115, 0.8);
      // laurel wreath
      s.detail(() => { const c0 = add(j.gripR, [0.02, 0.145, 0.02]), W = (a: number, r = 0): V3 => add(c0, [Math.sin(a) * (0.135 + r), Math.cos(a) * (0.135 + r), 0.05 * Math.sin(a)]); s.tube(Array.from({ length: 33 }, (_, i) => W((i / 32) * TAU)), 0.0095, { k: 0.003 }); for (let i = 0; i < 40; i++) { const e = i % 2 ? 1 : -1, u = (Math.floor(i / 2) + 0.5) / 20, a = e * (Math.PI - u * Math.PI * 0.95), q = [0.035, -0.03, 0.004][i % 3], z = i % 3 === 2 ? 0.03 : -0.005; s.tube([W(a), add(W(a - e * 0.18, q * 0.75), [0, 0, z]), add(W(a - e * 0.4, q * 1.35), [0, 0, z * 1.4])], [0.006, 0.0165, 0.003], { k: 0.003, squash: [[0, 0, 1], 0.5] }); } }, 0.0105, 0.8);
    });
    // oval shield with the eagle of Vienna, set upright at her left
    s.at({ pos: [0.43, 0.51, 0.36], ry: 14, rx: -9, rz: 4 }, () => s.piece(() => {
      const a0 = 0.29, b0 = 0.43, dome = (x: number, y: number) => 0.075 * (1 - (x / a0) ** 2 - (y / b0) ** 2);
      s.ell([0, 0, -0.012], [a0, b0, 0.09], { k: 0.004 }); s.slab([0, 0, -0.52], [2, 2, 1], 0.002, { cut: true, k: 0.004 }); s.ell([0, 0, -0.05], [a0 * 0.9, b0 * 0.92, 0.07], { cut: true, k: 0.004 });
      s.tube(Array.from({ length: 41 }, (_, i): V3 => { const a = (i / 40) * TAU; return [Math.cos(a) * a0, Math.sin(a) * b0, 0.006]; }), 0.016, { k: 0.004 });
      s.detail(() => {
        const D = (x: number, y: number): V3 => [x, y, dome(x, y) + 0.013], ln = (r: number[], ...q: Array<[number, number]>) => strand(s, q.map(([x, y]) => D(x, y)), r, { k: 0.004 });
        ln([0.035, 0.05, 0.035, 0.014], [0, 0.13], [0, 0.0], [0, -0.13], [0, -0.22]); ln([0.022, 0.024, 0.02], [0, 0.13], [0.005, 0.2], [-0.02, 0.245]); ln([0.014, 0.005], [-0.02, 0.245], [-0.06, 0.225]); ln([0.02, 0.012], [-0.02, 0.27], [0.015, 0.31]);
        for (const e of SIDES) { ln([0.026, 0.022, 0.012], [e * 0.03, 0.12], [e * 0.13, 0.19], [e * 0.17, 0.26]); for (let i = 0; i < 6; i++) ln([0.013, 0.014, 0.005], [e * (0.06 + i * 0.022), 0.14 + i * 0.016], [e * (0.09 + i * 0.022), 0.03 + i * 0.018], [e * (0.085 + i * 0.024), -0.09 + i * 0.03]); ln([0.017, 0.013], [e * 0.03, -0.12], [e * 0.1, -0.17]); for (const q of [-0.03, 0.0, 0.03]) ln([0.008, 0.003], [e * 0.1, -0.17], [e * 0.13 + q * 0.6, -0.21 - Math.abs(q) * 0.2]); ln([0.012, 0.01, 0.004], [0, -0.2], [e * 0.045, -0.26], [e * 0.05, -0.32]); }
        s.slab([0, 0.0, 0.127], [0.1, 0.12, 0.012], 0.01, { k: 0.004 }); s.slab([0, 0.0, 0.135], [0.022, 0.115, 0.012], 0.003, { k: 0.003 }); s.slab([0, 0.01, 0.135], [0.095, 0.022, 0.012], 0.003, { k: 0.003 });
      }, 0.0115, 0.8);
    }, 0.018));
  });
}

/** long coat of a kneeling or sitting soldier, hung over what lies beneath */
const hang = (c: Fig, rows: V3[][], seed: number, folds = 7, amp = 0.045) => cloth(c.s, C, 1, rows, { folds, amp, top: 0.5, seed, hem: 0.04, clear: 0.01, thick: 0.036 });
const cuffs = ({ s, j }: Fig, at = 0.86) => { for (const e of SIDES) { const S = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR, H = e > 0 ? j.handL : j.handR; s.tube([lerp(E, H, at - 0.2), lerp(E, H, at)], [0.053, 0.06], { k: 0.004 }); s.ring(lerp(E, H, at - 0.2), 0.054, 0.009, norm(sub(H, E)), { k: 0.004 }); for (let i = 0; i < 5; i++) s.ring(lerp(S, E, 0.35 + i * 0.17), 0.056, 0.011, norm(add(sub(E, S), [0.12 * Math.sin(i * 2), 0.08, 0.14 * Math.cos(i * 3)])), { k: 0.012 }); s.ring(lerp(E, H, 0.2), 0.05, 0.01, norm(sub(H, E)), { k: 0.012 }); } };
const collar = ({ s, j, F }: Fig, r = 0.024) => { for (const e of SIDES) strand(s, [add(j.neck, [0, 0.01, -0.075]), add(j.neck, [e * 0.085, 0.0, -0.01]), add(F(e * 0.07, 0.5, 0.01), [0, 0.02, 0.02]), F(e * 0.02, 0.44, 0.035)], [r, r * 1.15, r * 1.1, r * 0.5], { k: 0.008 }); };
/** knapsack of calf skin with the rolled coat on top */
const knapsack = (s: Sculpt, w = 0.34, h = 0.36, d = 0.17, rolled = true) => { s.slab([0, 0, 0], [w, h, d], 0.035, { k: 0.01 }); s.slab([0, h * 0.12, -d * 0.5], [w * 0.96, h * 0.72, 0.03], 0.012, { k: 0.006 }); for (const x of [-0.3, 0.3]) s.slab([x * w, 0, -d * 0.5 - 0.012], [0.025, h * 0.98, 0.02], 0.004, { k: 0.003 }); if (rolled) { s.tube([[-w * 0.6, h * 0.62, -0.01], [0, h * 0.64, -0.01], [w * 0.6, h * 0.62, -0.01]], 0.075, { k: 0.012, folds: { n: 7, amp: 0.008, twist: 3 } }); for (const x of [-0.33, 0.33]) s.ring([x * w, h * 0.63, -0.01], 0.078, 0.011, [1, 0, 0], { k: 0.004 }); } };

/** grenadier who held Landshut in 1809, kneeling before the ammunition cart */
function landshut(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 50000; s.farTris = 2400;
  s.at({ pos: [-1.74, 2.96, 0] }, () => s.piece(() => plinth(s, 1.16, 0.11, 1.86), 0.032));
  s.at({ pos: [-1.82, 3.06, 0.1], scale: 1.22 }, () => {
    s.piece(() => earth(s, [[0.1, 0.0, 0.1, 0.42, 0.07, 0.5], [0.3, 0.02, -0.2, 0.3, 0.12, 0.4], [-0.1, 0.0, -0.3, 0.35, 0.08, 0.3]]), 0.03);
    figure(s, C, { dress: 'trousers', hair: 'short', headScale: 1.03, girth: 1.08, pelvis: [0, 0.46, -0.02], lean: 7, side: -3, twist: -8, footL: [0.16, 0.09, -0.16], kneeL: [0.25, -0.18, 1], footR: [-0.5, -0.24, 0.36], kneeR: [-0.7, 0.2, 1], toes: 12, handR: [-0.34, 0.4, 0.38], elbowR: [-1, 0, -0.3], holdR: [0.8, 0.54, 0.05], gripRadius: 0.026, handL: [0.66, 0.99, 0.16], elbowL: [0.2, -0.35, -1], holdL: [-0.42, 0.88, 0.1], head: { yaw: -8, pitch: 4 }, traits: { nose: 1.1, chin: 1.12, hollow: 0.4 }, age: 0.35 } as Pose, (c) => {
      const { j, F, T } = c;
      crisp(s, 0.013, () => { s.tube([F(0.13, 0.5, 0.024), F(0.0, 0.3, 0.036), F(-0.15, 0.06, 0.024)], 0.02, { k: 0.004, squash: [[0, 0, 1], 0.4] }); });
      jacket(c, { w: 1.02, belt: 0.1, seed: 6, legs: 0.092, end: 0.5 }); collar(c); harness(c, { waist: false, belts: false }); cuffs(c);
      // skirts of the long coat: over the bent knee, between the legs to the ground, and over the thigh hanging outward
      const K = j.kneeL, R = j.kneeR;
      hang(c, [[T(0.0, 0.08, 0.15), T(0.13, 0.06, 0.12), T(0.2, 0.05, -0.04), T(0.12, 0.05, -0.17)], [add(K, [-0.12, 0.05, -0.12]), add(K, [0.0, 0.1, -0.17]), add(K, [0.14, 0.03, -0.24]), [0.24, 0.24, -0.26]], [add(K, [-0.13, -0.05, -0.02]), add(K, [-0.02, 0.09, -0.1]), add(K, [0.15, -0.02, -0.18]), [0.3, 0.12, -0.32]], [add(K, [-0.15, -0.13, 0.05]), add(K, [-0.1, -0.06, 0.02]), add(K, [0.17, -0.12, -0.13]), [0.33, 0.04, -0.36]]], 4);
      hang(c, [[T(-0.2, 0.06, 0.0), T(-0.12, 0.07, 0.14), T(0.02, 0.08, 0.165), T(0.1, 0.07, 0.14)], [lerp(j.pelvis, R, 0.55).map((v, i) => v + [-0.1, 0.07, -0.04][i]) as V3, lerp(j.pelvis, R, 0.55).map((v, i) => v + [0.02, 0.09, 0.07][i]) as V3, [0.0, 0.3, 0.24], [0.1, 0.32, 0.24]], [add(R, [-0.08, 0.07, -0.12]), add(R, [0.08, 0.05, 0.06]), [-0.04, 0.16, 0.36], [0.09, 0.18, 0.36]], [add(R, [-0.02, -0.06, -0.14]), add(R, [0.14, -0.09, 0.06]), [-0.06, 0.07, 0.44], [0.09, 0.08, 0.44]]], 6, 9);
      hang(c, [[T(0.18, 0.05, -0.06), T(0.06, 0.06, -0.17), T(-0.08, 0.06, -0.17), T(-0.19, 0.05, -0.05)], [[0.26, 0.26, -0.22], [0.09, 0.27, -0.34], [-0.13, 0.26, -0.33], [-0.29, 0.28, -0.12]], [[0.3, 0.05, -0.36], [0.1, 0.05, -0.46], [-0.18, 0.05, -0.44], [-0.38, 0.08, -0.18]]], 8, 8);
      gaiters(c, false);
      s.at({ pos: T(-0.02, 0.34, -0.24), rx: 8, ry: -8 }, () => s.detail(() => knapsack(s, 0.36, 0.34, 0.16), 0.018, 0.8));
      for (const e of SIDES) s.tube(spline([F(e * 0.14, 0.3, 0.0), F(e * 0.135, 0.46, 0.02), add(e > 0 ? j.shoulderL : j.shoulderR, [-e * 0.04, 0.07, -0.02]), T(e * 0.13, 0.42, -0.15)], 4), 0.017, { k: 0.004, squash: [[0, 0, 1], 0.5] });
      shako(c, { h: 0.2, flare: 1.08, crest: true });
      const g = j.gripR, d = norm([0.83, 0.55, 0.0]); musket(s, add(g, mul(d, -0.55)), add(g, mul(d, 0.8)), 1.1);
      // tool from the cart in the left hand
      const h = j.gripL, q = norm([-0.42, 0.88, 0.1]); crisp(s, 0.014, () => { s.tube([add(h, mul(q, -0.2)), add(h, mul(q, 0.17))], 0.017, { k: 0.004 }); s.tube([add(h, mul(q, 0.15)), add(h, mul(q, 0.27))], [0.03, 0.022], { k: 0.006 }); });
    });
    // two-wheeled cart: wheel, wicker body, chain, tools and cartridges
    s.piece(() => {
      s.at({ pos: [0.42, 0.33, 0.16], ry: 68 }, () => { s.ring([0, 0, 0], 0.3, 0.03, [0, 0, 1], { k: 0.004 }); s.ring([0, 0, 0], 0.27, 0.026, [0, 0, 1], { k: 0.004 }); s.drum([0, 0, -0.05], [0, 0, 0.07], 0.055, { k: 0.008 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.limb([0, 0, 0], [Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0], 0.024, 0.019, { k: 0.004 }); } });
      s.slab([0.72, 0.44, 0.02], [0.5, 0.36, 0.42], 0.03, { k: 0.01 }); s.slab([0.72, 0.63, 0.02], [0.54, 0.04, 0.46], 0.012, { k: 0.006 }); s.slab([0.72, 0.27, 0.02], [0.52, 0.04, 0.44], 0.012, { k: 0.006 });
      s.detail(() => { for (let i = 0; i < 9; i++) s.tube([[0.49 + i * 0.056, 0.62, 0.235], [0.49 + i * 0.056, 0.27, 0.235]], 0.0135, { k: 0.004 }); for (let i = 0; i < 6; i++) s.tube(Array.from({ length: 19 }, (_, k): V3 => [0.47 + k * 0.0275, 0.31 + i * 0.054, 0.237 + 0.012 * Math.cos(k * Math.PI * 0.5 + i * Math.PI)]), 0.0125, { k: 0.004 }); }, 0.0135, 0.8);
      for (const [x, y, z, a] of [[0.58, 0.72, 0.1, 20], [0.72, 0.75, 0.04, -30], [0.84, 0.72, 0.12, 60], [0.66, 0.7, -0.08, 80], [0.8, 0.83, 0.0, 10]]) s.at({ pos: [x, y, z], ry: a, rz: a * 0.5 }, () => s.slab([0, 0, 0], [0.19, 0.1, 0.13], 0.02, { k: 0.01 }));
      for (let i = 0; i < 8; i++) s.tube([[0.56 + i * 0.04, 0.68, 0.17 - 0.02 * (i % 3)], [0.54 + i * 0.045, 0.79 + 0.03 * (i % 2), 0.19]], 0.018, { k: 0.004 });
      s.tube([[0.6, 0.66, 0.2], [0.88, 0.9, 0.05]], 0.016, { k: 0.004 }); s.tube([[0.8, 0.32, 0.26], [0.95, 0.38, 0.4]], 0.03, { k: 0.006 });
      s.detail(() => { for (let i = 0; i < 9; i++) { const u = i / 8, p: V3 = [0.9 - 0.12 * u, 0.36 - 0.26 * u + 0.05 * Math.sin(u * 3), 0.36 + 0.04 * Math.sin(u * 5)]; s.ring(p, 0.021, 0.0085, i % 2 ? [1, 0.2, 0] : [0.1, 0.2, 1], { k: 0.002 }); } }, 0.0115, 0.8);
    }, 0.022);
  });
}

/** faithful comrade: a soldier supports the wounded one sinking against his pack */
function kamerad(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 58000; s.farTris = 2600;
  s.at({ pos: [1.74, 2.96, 0] }, () => s.piece(() => plinth(s, 1.16, 0.11, 1.86), 0.032));
  s.at({ pos: [1.78, 3.06, 0.12], scale: 1.22 }, () => {
    s.piece(() => {
      earth(s, [[-0.26, 0.06, 0.12, 0.34, 0.14, 0.34], [0.02, 0.06, 0.1, 0.3, 0.13, 0.32], [0.2, 0.0, 0.05, 0.3, 0.09, 0.4], [-0.1, 0.05, -0.3, 0.5, 0.12, 0.4]]);
      // his pack with the shaggy side out, a second one above it
      s.at({ pos: [-0.62, 0.33, 0.14], ry: -8 }, () => { s.slab([0, 0, 0], [0.3, 0.44, 0.34], 0.06, { k: 0.02 }); for (let i = 0; i < 40; i++) { const x = -0.13 + 0.26 * ((i * 7) % 10) / 9, y = 0.18 - 0.36 * (Math.floor(i / 10) / 3.4); strand(s, [[x, y, 0.165], [x + 0.015 * Math.sin(i), y - 0.05, 0.185], [x + 0.025 * Math.sin(i * 2), y - 0.11, 0.172]], [0.017, 0.017, 0.004], { k: 0.006 }); } });
      s.at({ pos: [-0.68, 0.66, -0.08], rz: 10 }, () => s.slab([0, 0, 0], [0.24, 0.28, 0.26], 0.04, { k: 0.01 }));
    }, 0.024);
    const O: V3 = [-0.28, 0, 0.08], ry = 48, W = within(O, ry), D = (x: number, y: number, z: number) => turned([x, y, z], ry);
    s.at({ pos: O, ry }, () => figure(s, C, { dress: 'trousers', hair: 'curly', headScale: 1.04, girth: 0.98, pelvis: [0, 0.32, 0], lean: 14, side: -6, twist: -44, footL: W([0.4, 0.1, 0.34]), kneeL: D(0.2, 1, 0.1), footR: W([0.56, -0.02, 0.44]), kneeR: D(0.2, 0.5, 0.5), toes: 8, level: 0, handR: W([-0.5, 0.58, 0.4]), elbowR: D(-1, 0.1, 0.1), palmR: { palm: D(0, -0.6, -0.6), dir: D(0.6, -0.7, 0.3), curl: 0.5 }, handL: W([0.13, 0.5, 0.28]), elbowL: D(0.1, 0.2, -1), palmL: { palm: D(-0.3, -0.9, 0), dir: D(0.6, -0.8, 0.2), curl: 0.4 }, head: { yaw: 8, pitch: 22, tilt: 6 }, traits: { nose: 1.05, hollow: 0.3 } } as Pose, (c) => {
      const { j, F, T } = c, K = j.kneeL, R = j.kneeR;
      jacket(c, { w: 0.96, belt: 0.08, seed: 7, legs: 0.082, end: 0.2 }); collar(c, 0.03); harness(c, { waist: false, belts: false }); cuffs(c, 0.9);
      for (const e of SIDES) strand(s, [F(e * 0.06, 0.48, 0.03), F(e * 0.1, 0.36, 0.035), F(e * 0.035, 0.22, 0.03)], [0.012, 0.028, 0.01], { k: 0.008, squash: [[0, 0, 1], 0.6] });
      // coat fallen open: one skirt over the thigh, one spread to the front edge of the plinth
      const q = (x: number, y: number, z: number) => W([x, y, z]);
      hang(c, [[q(-0.46, 0.4, 0.12), q(-0.4, 0.42, 0.24), q(-0.26, 0.44, 0.26), q(-0.14, 0.44, 0.2)], [q(-0.5, 0.25, 0.24), q(-0.4, 0.27, 0.38), q(-0.22, 0.3, 0.38), q(-0.04, 0.32, 0.32)], [q(-0.52, 0.1, 0.34), q(-0.38, 0.13, 0.5), q(-0.2, 0.14, 0.5), q(-0.02, 0.18, 0.42)], [q(-0.5, 0.0, 0.42), q(-0.36, -0.01, 0.6), q(-0.18, -0.01, 0.6), q(0.0, 0.04, 0.5)]], 5, 8, 0.055);
      hang(c, [[T(0.0, 0.06, 0.15), T(0.14, 0.05, 0.08), T(0.18, 0.04, -0.08)], [add(lerp(j.pelvis, K, 0.55), [-0.09, 0.05, 0.02]), add(lerp(j.pelvis, K, 0.55), [0.02, 0.1, 0]), add(lerp(j.pelvis, K, 0.55), [0.12, 0.0, -0.02])], [add(lerp(j.pelvis, K, 0.78), [-0.11, -0.05, 0.02]), add(lerp(j.pelvis, K, 0.78), [0.02, 0.085, 0.0]), add(lerp(j.pelvis, K, 0.78), [0.13, -0.09, -0.02])]], 3, 6);
      // knee boots
      for (const [k, f] of [[K, j.footL], [R, j.footR]] as Array<[V3, V3]>) { const d = sub(f, k); s.tube([add(k, mul(d, 0.12)), add(k, mul(d, 0.4)), add(k, mul(d, 0.8))], [0.072, 0.066, 0.05], { k: 0.008 }); s.ring(add(k, mul(d, 0.12)), 0.07, 0.013, norm(d), { k: 0.005 }); for (const t of [0.7, 0.8, 0.88]) s.ring(add(k, mul(d, t)), 0.052, 0.008, norm(add(d, [0.1, 0, 0.05])), { k: 0.01 }); }
      // bandage about the brow, belt and sabre across the lap
      const H = headOf(c); crisp(s, 0.012, () => s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.09, 0.055 + 0.012 * Math.cos(a), Math.cos(a) * 0.104 - 0.012); }), 0.016, { k: 0.006 }));
      s.tube(spline([T(-0.17, 0.09, 0.02), T(-0.06, 0.07, 0.15), T(0.1, 0.09, 0.14)], 4), 0.02, { k: 0.005 });
      const a = q(-0.44, 0.47, 0.34), b = q(0.12, 0.0, 0.56); sabre(s, a, sub(b, a), 0.72, turned([0.3, 1, 0], ry), { scabbard: true });
      s.tube(spline([q(-0.4, 0.46, 0.33), q(-0.3, 0.36, 0.42), q(-0.14, 0.3, 0.44), q(-0.06, 0.38, 0.32)], 4), 0.011, { k: 0.004 });
    }));
    // the comrade kneels behind him, laying a hand to his temple
    const O2: V3 = [0.16, 0, -0.3], r2 = -22, V = within(O2, r2), D2 = (x: number, y: number, z: number) => turned([x, y, z], r2);
    s.at({ pos: O2, ry: r2 }, () => figure(s, C, { dress: 'trousers', hair: 'short', beard: 'moustache', headScale: 1.03, girth: 1.08, pelvis: [0, 0.53, 0], lean: 26, side: -10, twist: 6, footL: [0.16, 0.1, -0.2], kneeL: [0.3, 0.0, 1], footR: [-0.14, 0.1, -0.36], kneeR: [-0.1, -0.3, 1], handL: V([-0.12, 0.83, 0.16]), elbowL: D2(0.3, -1, 0.6), palmL: { palm: D2(-0.8, 0, -0.3), dir: D2(-0.6, 0.7, 0.1), curl: 0.45 }, handR: V([-0.42, 0.58, -0.12]), elbowR: D2(-0.6, -0.4, -1), head: { yaw: -12, pitch: 14, tilt: -12 }, age: 0.3, traits: { nose: 1.1, chin: 1.1 } } as Pose, (c) => {
      const { j, F, T } = c;
      jacket(c, { w: 1.02, belt: 0.08, seed: 8 }); collar(c); harness(c, { belts: true, waist: true, double: false }); cuffs(c);
      hang(c, [[T(-0.18, 0.05, 0.0), T(-0.05, 0.05, 0.16), T(0.1, 0.05, 0.15), T(0.2, 0.05, -0.04)], [[-0.26, 0.3, 0.08], [-0.06, 0.3, 0.3], [0.16, 0.32, 0.32], [0.3, 0.3, 0.0]], [[-0.32, 0.06, 0.1], [-0.08, 0.08, 0.4], [0.2, 0.08, 0.42], [0.38, 0.06, 0.0]]], 4, 9);
      hang(c, [[T(0.19, 0.05, -0.05), T(0.05, 0.06, -0.17), T(-0.08, 0.06, -0.17), T(-0.19, 0.05, -0.04)], [[0.3, 0.3, -0.12], [0.1, 0.3, -0.32], [-0.14, 0.3, -0.32], [-0.28, 0.3, -0.05]], [[0.36, 0.05, -0.2], [0.12, 0.05, -0.5], [-0.18, 0.05, -0.5], [-0.34, 0.05, -0.12]]], 7, 9);
      // rolled cloak over the shoulder, knapsack, cartridge pouch
      s.at({ pos: T(0.0, 0.34, -0.23), rx: 14 }, () => s.detail(() => knapsack(s, 0.36, 0.34, 0.15), 0.018, 0.8));
      s.slab(T(0.21, -0.02, -0.03), [0.07, 0.14, 0.18], 0.02, { k: 0.008 });
      shako(c, { h: 0.2, flare: 1.24, sprig: true, back: 0.16 });
    }));
    // rifle standing against the pier
    s.piece(() => musket(s, [-0.42, 0.16, -0.34], [-0.72, 1.36, -0.24], 1.1), 0.0165);
  });
}

const base = { ...DM, fixed: true };
export default [
  { ...base, id: 'jus-dm-fahne', name: 'Flag Bearer of the Deutschmeister Regiment', about: 'A soldier in field dress swings the colours of the regiment high over the square, his sabre in the other hand. Johannes Benk modelled the figures.', build: flagBearer },
  { ...base, id: 'jus-dm-vindobona', name: 'Vindobona', about: 'The city of Vienna under her mural crown, one hand on the shield, lifts the laurel wreath toward her regiment.', build: vindobona },
  { ...base, id: 'jus-dm-landshut', name: 'The Man of Landshut', about: 'A grenadier of 1809 holds out alone beside his ammunition cart on the bridge of Landshut.', build: landshut },
  { ...base, id: 'jus-dm-kamerad', name: 'The Faithful Comrade', about: 'A Deutschmeister supports a wounded soldier who sinks back against his pack.', build: kamerad },
] satisfies Work[];
