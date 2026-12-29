import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { GILT, folds, PATINA, SIDES, TAU, bodice, cloth, core, figure, land, fixed, laurel, palm, pinions, plumes, roll, skirt, torch, val, wreath, type Fig, type Side } from './museum-lib.ts';

/** The bronzes on the domes and lamp columns of the two museums and the stone figures round the drums. */
const KHM = 'Kunsthistorisches Museum', NHM = 'Naturhistorisches Museum';

/** hoop round the hips whose height changes with the angle */
const wave = (c: Fig, y: (a: number) => number, rx: number, rz: number): V3[] => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [c.j.pelvis[0] * 0.6 + Math.sin(a) * rx, y(a), Math.cos(a) * rz + 0.012]; });
/** apron of a peplos: closed cloth over such hoops, solid behind */
const overfold = (c: Fig, R: V3[][], folds: number, amp: number, seed: number) => { core(c.s, R, 0.03, 0, 0.16); drape(c.s, R, { closed: true, folds, amp, top: 0.25, seed, thick: 0.03, hem: 0.035, drift: 1.4, fall: 0.6, k: 0.006 }); };

/** gilt cape of scales with snakes for its hem, lying on the back */
function aegis(c: Fig, cell: number) {
  const { s, j, F, T } = c, A = j.shoulderR, B = j.shoulderL, N = j.neck;
  s.detail(() => {
    const back = drape(s, [
      [add(A, [0.03, 0.075, 0.02]), add(N, [-0.075, 0.02, -0.075]), add(N, [0, 0.02, -0.1]), add(N, [0.075, 0.02, -0.075]), add(B, [-0.03, 0.075, 0.02])],
      [add(A, [-0.05, 0.02, -0.02]), T(-0.12, 0.43, -0.13), T(0, 0.42, -0.15), T(0.12, 0.43, -0.13), add(B, [0.05, 0.02, -0.02])],
      [add(A, [-0.055, -0.12, -0.03]), T(-0.12, 0.27, -0.15), T(0, 0.3, -0.16), T(0.12, 0.27, -0.15), add(B, [0.055, -0.12, -0.03])],
    ], { folds: 4, amp: 0.02, top: 0.3, thick: 0.024, seed: 5, cols: 41, rows: 16 });
    const front = drape(s, [
      [add(A, [0.03, 0.075, 0.02]), F(-0.08, 0.52, 0.01), F(0, 0.47, 0.01), F(0.08, 0.52, 0.01), add(B, [-0.03, 0.075, 0.02])],
      [add(A, [-0.04, 0.0, 0.05]), F(-0.1, 0.4, 0.012), F(0, 0.38, 0.012), F(0.1, 0.4, 0.012), add(B, [0.04, 0.0, 0.05])],
      [add(A, [-0.035, -0.09, 0.06]), F(-0.1, 0.3, 0.014), F(0, 0.27, 0.014), F(0.1, 0.3, 0.014), add(B, [0.035, -0.09, 0.06])],
    ], { folds: 3, amp: 0.006, thick: 0.022, seed: 2, cols: 41, rows: 14 });
    // snakes along the hems, rearing up in loops
    for (const [g, z] of [[back, -1], [front, 1]] as Array<[V3[][], number]>) for (const r of [0, g.length - 1]) {
      const p = spline(g[r].filter((_, i) => i % 4 === 0).map((q, i): V3 => add(q, [0, 0.012 * Math.sin(i * 2.1), z * 0.014])), 6);
      s.tube(p, 0.0155, { m: GILT, k: 0.004, folds: { n: 3, amp: 0.004, twist: 26 } });
      if (r) for (let i = 1; i < 6; i++) { const q = p[Math.round((i / 6) * (p.length - 1))], e = i % 2 ? 1 : -1; s.tube(spline([add(q, [0, 0, z * 0.01]), add(q, [e * 0.035, -0.035, z * 0.025]), add(q, [e * 0.05, 0.005, z * 0.03]), add(q, [e * 0.015, 0.03, z * 0.035]), add(q, [e * 0.03, 0.06, z * 0.045])], 4), val([0.011, 0.012, 0.011, 0.01, 0.015], 4), { m: GILT, k: 0.003 }); }
    }
    // head of Medusa on the breast
    const G = F(0, 0.34, 0.016);
    s.ell(G, [0.05, 0.058, 0.026], { m: GILT, k: 0.004 });
    s.tube([add(G, [0, 0.02, 0.024]), add(G, [0, -0.012, 0.036])], [0.008, 0.012], { m: GILT, k: 0.006 });
    for (const e of SIDES) s.ball(add(G, [e * 0.019, 0.014, 0.025]), 0.009, { m: GILT, k: 0.002, cut: true });
    for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; s.tube([add(G, [Math.sin(a) * 0.045, Math.cos(a) * 0.052, 0.01]), add(G, [Math.sin(a + 0.3) * 0.07, Math.cos(a + 0.3) * 0.077, 0.018]), add(G, [Math.sin(a) * 0.085, Math.cos(a) * 0.092, 0.01])], [0.012, 0.011, 0.005], { m: GILT, k: 0.003 }); }
  }, cell * 0.6, 0.8);
}

/** gilt Attic helmet with raised cheek pieces, sphinx-borne crest and horse tail */
function helmet(c: Fig) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm(cross(u, f)), k = 1.12;
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a * k), mul(u, b * k)), mul(f, d * k)));
  const B: [V3, V3, V3] = [x, u, f];
  s.detail(() => {
    const g = { m: GILT, k: 0.004 };
    s.ell(H(0, 0.05, -0.02), [0.1 * k, 0.108 * k, 0.116 * k], { ...g, basis: B });
    s.ell(H(0, -0.035, -0.085), [0.08 * k, 0.07 * k, 0.05 * k], { ...g, k: 0.02, basis: B });
    s.ell(H(0, -0.02, 0.09), [0.069 * k, 0.09 * k, 0.09 * k], { m: GILT, k: 0.006, basis: B, cut: true });
    // stephane over the brow
    s.tube(spline([H(-0.1, 0.03, 0.03), H(-0.07, 0.07, 0.09), H(0, 0.1, 0.118), H(0.07, 0.07, 0.09), H(0.1, 0.03, 0.03)], 4), 0.013, { ...g, squash: [f, 0.6] });
    for (const e of SIDES) {
      s.tube(spline([H(e * 0.088, 0.055, 0.03), H(e * 0.112, 0.08, 0.05), H(e * 0.122, 0.105, 0.05), H(e * 0.13, 0.118, 0.035)], 3), val([0.03, 0.034, 0.026, 0.01], 3), { ...g, squash: [x, 0.45] });
      s.tube(spline([H(e * 0.095, 0.03, -0.02), H(e * 0.112, 0.0, -0.015), H(e * 0.106, -0.03, 0.0), H(e * 0.098, -0.015, 0.02), H(e * 0.104, 0.01, 0.005)], 3), 0.0105, g);
    }
    // crest: ridge, comb of hair, tail down the neck
    const ridge = spline([H(0, 0.16, 0.09), H(0, 0.205, 0.02), H(0, 0.2, -0.06), H(0, 0.13, -0.135), H(0, 0.03, -0.165)], 5);
    s.tube(ridge, 0.016, g);
    const comb = [0, 0.33, 0.66, 1].map((t) => ridge.map((p, i): V3 => { const q = i / (ridge.length - 1), d = norm(sub(p, H(0, 0.04, -0.03))); return add(p, mul(d, t * (0.075 + 0.035 * Math.sin(q * 3)) * k)); }));
    s.sheet(comb, 0.036, { ...g, k: 0.003 });
    for (let i = 0; i < ridge.length; i++) for (const e of SIDES) s.tube([add(comb[0][i], mul(x, e * 0.018)), add(comb[3][i], mul(x, e * 0.014))], [0.007, 0.009], { m: GILT, k: 0.003, cut: i % 2 === 1 });
    for (let i = 0; i < 7; i++) { const e = i - 3; s.tube(spline([H(e * 0.008, 0.05, -0.2), H(e * 0.016, -0.04, -0.215), H(e * 0.02, -0.13, -0.19), H(e * 0.024 + 0.01 * Math.sin(i * 2), -0.23, -0.2)], 4), val([0.017, 0.02, 0.018, 0.007], 4), { ...g, k: 0.005 }); }
  }, 0.017, 0.8);
  // locks at the temples and falling on the neck
  s.detail(() => { for (const e of SIDES) for (let i = 0; i < 3; i++) s.tube(spline([H(e * 0.07, -0.02 - i * 0.01, 0.045 - i * 0.03), H(e * 0.088, -0.05, 0.03 - i * 0.035), H(e * 0.078, -0.09, 0.02 - i * 0.03), H(e * 0.09, -0.13 - i * 0.02, 0.0 - i * 0.03)], 4), val([0.012, 0.016, 0.015, 0.006], 4), { k: 0.004 }); }, 0.017, 0.8);
}

function smallVictory(s: Sculpt, cell: number) {
  figure(s, cell, { female: true, hair: 'bun', headScale: 1.1, footL: [0.08, 0.07, -0.1], footR: [-0.06, 0.07, 0.1], handR: [-0.3, 1.5, 0.3], elbowR: [-1, 0, 0], handL: [0.3, 1.3, 0.32], elbowL: [1, -0.2, 0] }, (c) => {
    skirt(c, cell, { hem: 0.02, folds: 11, amp: 0.05 });
    bodice(c, cell, { sleeves: false });
    wreath(s, add(c.j.gripR, [0, 0.12, 0.05]), 0.13, [1, 0, 0], [0, 1, 0], { n: 9, t: 0.4 });
    for (const e of SIDES) plumes(s, add(c.j.chest, [e * 0.06, 0.08, -0.1]), [e * 0.75, 0.75, -0.25], [e * 0.6, -0.55, -0.2], 1.05, cell, { long: 1.05, n: 7, m: GILT });
  });
}

function athena(s: Sculpt) {
  s.tone = PATINA; s.nearTris = 60000; s.farTris = 4200;
  s.lathe([[0, 0], [0.62, 0], [0.62, 0.1], [0.56, 0.14], [0, 0.14]], PATINA, 20);
  let palmAt: V3 = [0, 0, 0];
  s.at({ pos: [0, 0.12, 0], scale: 2.42 }, () => {
    const cell = 0.046, fine = 0.04;
    figure(s, cell, {
      female: true, hair: 'none', headScale: 1.12, girth: 0.98, side: 5, head: { yaw: -8, pitch: 6 }, toes: 12, traits: { nose: 1.05, brow: 0.4, chin: 1.05, long: 1.05 },
      footL: [0.1, 0.07, -0.02], footR: [-0.17, 0.07, 0.15], kneeR: [-0.2, 0, 1],
      handR: [-0.5, 1.83, 0.3], elbowR: [-1, -0.3, 0.1], palmR: { palm: [0.2, 0.1, 1], dir: [-0.25, 1, 0.25], curl: 0.35, spread: 0.45 },
      handL: [0.4, 1.17, 0.26], elbowL: [0.8, -1, -0.3], palmL: { palm: [0, 1, 0], dir: [0.35, 0.05, 1], curl: 0.25, spread: 0.3 },
    }, (c) => {
      const { j, T } = c;
      palmAt = add(j.gripL, [0.01, 0.0, -0.01]);
      skirt(c, fine, { folds: 27, amp: 0.05, top: 0.4, seed: 5, wide: 1.02 });
      // overfold in two uneven lengths, its hem rising and falling round the body
      const wavy = (y: (a: number) => number, rx: number, rz: number) => wave(c, y, rx, rz), over = (R: V3[][], folds: number, amp: number, seed: number) => overfold(c, R, folds, amp, seed);
      over([wavy(() => 1.02, 0.17, 0.14), wavy(() => 0.7, 0.205, 0.175), wavy((a) => 0.23 + 0.07 * Math.sin(a * 2 + 2.4) + 0.03 * Math.sin(a * 5), 0.262, 0.23)], 17, 0.062, 4);
      bodice(c, cell, { waist: 0.19 });
      over([wavy(() => 1.12, 0.15, 0.125), wavy(() => 0.9, 0.2, 0.172), wavy((a) => 0.56 + 0.13 * Math.sin(a * 2 + 0.5) + 0.05 * Math.sin(a * 3 + 1), 0.243, 0.218)], 13, 0.05, 9);
      // cloth caught up at the girdle: loops hanging from hip to hip, before and behind
      for (const z of [1, -1]) for (const [q, y0, y1, r] of [[-1, 1.05, 0.93, 0.02], [1, 1.04, 0.84, 0.024], [-1, 1.03, 0.74, 0.026], [1, 0.98, 0.63, 0.024]]) folds(s, [Array.from({ length: 7 }, (_, i): V3 => { const u = i / 6, x = (u - 0.5) * 2; return [q * z * (x * 0.165), y0 - (y0 - y1) * Math.sin(Math.PI * Math.pow(u, 0.72)) - (u > 0.6 ? (u - 0.6) * 0.2 : 0), z * (0.19 - 0.1 * x * x)]; })], r);
      // gathered swags on both hips
      for (const sg of SIDES) cloth(s, cell, sg, [
        [[0.14, 1.06, 0.09], [0.17, 1.07, 0], [0.14, 1.06, -0.1]], [[0.18, 0.84, 0.13], [0.215, 0.82, 0.0], [0.18, 0.84, -0.13]], [[0.18, 0.56, 0.15], [0.25, 0.46 + sg * 0.06, 0.02], [0.19, 0.58, -0.15]],
      ], { folds: 5, amp: 0.05, top: 0.6, seed: 6 + sg, hem: 0.05, clear: 0.01 });
      for (const [a, b, q] of [[j.shoulderR, j.elbowR, 1], [j.shoulderL, j.elbowL, 1.1]] as Array<[V3, V3, number]>) s.limb(lerp(a, b, 0), lerp(a, b, 0.62), 0.066, 0.078 * q, { k: 0.02, folds: { n: 9, amp: 0.013, twist: 0.6 } });
      s.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.162, 0.185, Math.cos(a) * 0.14 + 0.004); }), 0.017, { m: GILT, k: 0.004, folds: { n: 3, amp: 0.005, twist: 30 } });
      s.ell(T(0, 0.185, 0.155), [0.032, 0.026, 0.016], { m: GILT, k: 0.004 });
      // dark runs where the rain does not wash the copper
      for (const [a, y0, y1, r] of [[2.9, 1.0, 0.1, 0.013], [3.5, 0.78, 0.25, 0.01], [2.45, 0.6, 0.06, 0.011], [4.1, 0.95, 0.4, 0.009], [0.3, 0.9, 0.3, 0.01], [5.7, 0.7, 0.08, 0.012], [1.1, 0.62, 0.1, 0.01], [3.15, 0.5, 0.04, 0.012]]) {
        const p = Array.from({ length: 9 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / 8, w = 0.2 + (1 - y) * 0.06, b = a + 0.05 * Math.sin(i * 1.7 + a); return land(s, [Math.sin(b) * w, y, Math.cos(b) * w * 0.88], -r * 0.7); });
        s.tube(p, p.map((_, i) => r * (0.5 + 0.7 * Math.sin((Math.PI * (i + 0.6)) / 9))), { m: '#36443f', k: 0.012 });
      }
      aegis(c, cell);
      helmet(c);
    });
  });
  // the small Victory on her palm
  const P: V3 = [palmAt[0] * 2.42, palmAt[1] * 2.42 + 0.12, palmAt[2] * 2.42];
  s.at({ pos: add(P, [0, 0.03, 0]), scale: 0.62 }, () => { s.piece(() => s.ball([0, -0.02, 0], 0.13, { k: 0.004 }), 0.026); smallVictory(s, 0.024); });
}

function helios(s: Sculpt) {
  s.tone = PATINA; s.nearTris = 60000; s.farTris = 4200;
  s.lathe([[0, 0], [0.62, 0], [0.62, 0.1], [0.56, 0.14], [0, 0.14]], PATINA, 20);
  s.at({ pos: [0, 0.12, 0], scale: 2.42 }, () => {
    figure(s, 0.038, {
      dress: 'nude', muscle: 1.3, girth: 1.07, hair: 'curly', headScale: 1.04, traits: { nose: 1.05, brow: 0.8, lips: 1.1 }, side: 15, twist: 14, pelvis: [-0.1, 0.95, 0.01],
      footR: [-0.05, 0.07, 0.05], footL: [0.12, 0.1, -0.1], kneeL: [0.05, 0, 1], toes: 14, head: { yaw: 20, pitch: 10, tilt: -10 },
      handR: [-0.21, 2.03, 0.12], elbowR: [-1, 0.1, 0.3], holdR: [0.03, 1, 0.02], gripRadius: 0.021,
      handL: [0.42, 0.93, 0.22], elbowL: [1, -0.1, -0.4], palmL: { palm: [-0.3, -0.5, 1], dir: [0.5, -0.75, 0.45], curl: 0.3, spread: 0.45 },
    }, (c) => {
      const { j } = c, g = j.gripR, d = norm([0.03, 1, 0.02] as V3);
      s.ell(add(j.pelvis, [0, -0.09, 0.115]), [0.026, 0.036, 0.026], { k: 0.012 });
      // cloak over the left forearm, falling behind the leg to the ground
      const E = j.elbowL, A = j.handL;
      const L = (t: number, q: V3): V3 => add(lerp(E, A, t), q);
      cloth(s, 0.036, 1, [
        [add(E, [-0.06, 0.02, -0.05]), add(E, [-0.01, 0.055, -0.03]), L(0.4, [0.01, 0.055, 0]), L(0.85, [0.02, 0.05, 0.01])],
        [[0.13, 0.86, -0.14], [0.2, 0.82, -0.13], [0.29, 0.8, -0.05], [0.37, 0.78, 0.09]],
        [[0.08, 0.52, -0.18], [0.16, 0.48, -0.19], [0.25, 0.46, -0.12], [0.3, 0.5, 0.0]],
        [[-0.04, 0.03, -0.17], [0.06, 0.02, -0.23], [0.17, 0.03, -0.22], [0.24, 0.2, -0.1]],
      ], { folds: 9, amp: 0.06, top: 0.45, seed: 6, hem: 0.05, clear: 0.006, drift: 1.5 });
      cloth(s, 0.036, 1, [
        [L(0.05, [0.0, 0.06, -0.03]), L(0.35, [0.04, 0.05, 0]), L(0.75, [0.05, 0.03, 0])],
        [L(0.05, [0.05, -0.16, -0.07]), L(0.35, [0.075, -0.2, -0.01]), L(0.75, [0.05, -0.18, 0.02])],
        [[0.3, 0.58, -0.11], [0.35, 0.5, -0.04], [0.37, 0.6, 0.07]],
      ], { folds: 5, amp: 0.05, top: 0.6, seed: 8, hem: 0.07, clear: false });
      // bracelet, sandals
      s.ring(lerp(E, A, 0.86), 0.034, 0.01, norm(sub(A, E)), { m: GILT, k: 0.003 });
      for (const [F, K] of [[j.footL, j.kneeL], [j.footR, j.kneeR]]) { const n = norm(sub(K, F)); for (const t of [0.04, 0.1, 0.17]) s.ring(add(F, mul(n, t)), 0.043 + t * 0.05, 0.0085, n, { m: GILT, k: 0.003 }); }
      // rays: long spikes round the back of the head
      const u = norm(add(j.headUp, mul(j.look, -0.35))), x = norm(cross(j.headUp, j.look)), f = cross(x, u);
      s.detail(() => {
        s.ring(add(j.head, mul(u, 0.075)), 0.098, 0.011, u, { m: GILT, k: 0.003 });
        for (let i = 0; i < 9; i++) { const a = ((i - 4) / 4) * 1.75, q = norm(add(add(mul(x, Math.sin(a)), mul(f, Math.cos(a) * 0.7)), mul(u, 0.3))), o = add(j.head, mul(u, 0.05)); s.limb(add(o, mul(q, 0.1)), add(o, mul(q, 0.27)), 0.0115, 0.0055, { m: GILT, k: 0.002 }); }
      }, 0.016, 0.8);
      torch(s, add(g, mul(d, -0.38)), add(g, mul(d, 0.16)), 0.0165, { m: GILT, h: 0.15 });
    });
  });
}

/** winged Victory of the lamp columns: nude to the hips, a wreath in the lifted left hand */
function nike(s: Sculpt) {
  s.tone = PATINA; s.nearTris = 42000; s.farTris = 2600;
  s.lathe([[0, 0], [0.26, 0], [0.27, 0.03], [0.22, 0.07], [0, 0.08]], PATINA, 22);
  s.at({ pos: [0, 0.07, 0], scale: 1.04 }, () => {
    const cell = 0.021;
    figure(s, cell, {
      female: true, dress: 'nude', hair: 'wavy', headScale: 1.04, traits: { nose: 1.05, brow: 0.5 }, side: -7, twist: -6, lean: 3, pelvis: [0.02, 0.95, 0.04], head: { yaw: -10, pitch: 3, tilt: -4 },
      footL: [0.03, 0.07, 0.04], footR: [-0.09, 0.1, -0.14], kneeR: [-0.15, 0, 1], toes: 8,
      handL: [0.38, 1.86, 0.22], elbowL: [1, -0.1, 0.2], holdL: [0.2, 0.5, 1], gripRadius: 0.014,
      handR: [-0.6, 1.03, 0.36], elbowR: [-0.6, -0.4, -1], palmR: { palm: [0.25, 1, 0.2], dir: [-0.8, -0.1, 0.5], curl: 0.2, spread: 0.6 },
    }, (c) => {
      const { j, T } = c;
      // gown slipped to the hips: clings to the thighs, long folds between the legs, trailing behind
      cloth(s, cell, 1, [
        [[0.03, 0.99, -0.13], [-0.13, 0.97, -0.1], [-0.165, 0.95, 0.03], [-0.07, 0.93, 0.14], [0.08, 0.98, 0.15], [0.17, 1.03, 0.05], [0.15, 1.02, -0.09], [0.02, 0.99, -0.13]],
        [[0.02, 0.7, -0.15], [-0.13, 0.7, -0.12], [-0.17, 0.66, 0.0], [-0.1, 0.64, 0.12], [0.06, 0.68, 0.16], [0.16, 0.7, 0.08], [0.15, 0.7, -0.08], [0.02, 0.7, -0.15]],
        [[-0.02, 0.35, -0.2], [-0.13, 0.35, -0.2], [-0.15, 0.36, -0.08], [-0.07, 0.36, 0.05], [0.04, 0.36, 0.11], [0.12, 0.37, 0.04], [0.1, 0.35, -0.11], [-0.02, 0.35, -0.2]],
        [[-0.03, 0.05, -0.2], [-0.13, 0.12, -0.2], [-0.13, 0.17, -0.09], [-0.05, 0.15, 0.04], [0.05, 0.05, 0.1], [0.12, 0.02, 0.02], [0.09, 0.02, -0.12], [-0.03, 0.05, -0.2]],
      ], { folds: 10, amp: 0.05, top: 0.55, seed: 7, drift: 4.5, fall: 0.3 });
      roll(s, 1, [[-0.16, 0.95, -0.08], [-0.16, 0.93, 0.07], [-0.03, 0.92, 0.17], [0.1, 0.99, 0.16], [0.18, 1.04, 0.03], [0.13, 1.02, -0.11]], 0.026, 2);
      folds(s, [[[0.17, 1.0, 0.06], [0.06, 0.86, 0.17], [-0.06, 0.66, 0.17], [-0.12, 0.42, 0.06]], [[0.16, 0.94, 0.08], [0.08, 0.76, 0.18], [-0.02, 0.54, 0.16], [-0.06, 0.3, 0.06]], [[0.17, 0.88, 0.07], [0.13, 0.66, 0.14], [0.05, 0.42, 0.14], [0.0, 0.18, 0.08]], [[-0.16, 0.93, 0.03], [-0.06, 0.87, 0.16], [0.06, 0.93, 0.17]], [[-0.17, 0.86, 0.02], [-0.07, 0.79, 0.15], [0.05, 0.87, 0.18]], [[0.16, 0.7, 0.05], [0.14, 0.44, 0.09], [0.08, 0.2, 0.1], [0.05, 0.06, 0.1]], [[-0.15, 0.7, -0.06], [-0.16, 0.45, -0.1], [-0.12, 0.2, -0.12]], [[0.1, 0.96, -0.13], [0.0, 0.7, -0.17], [-0.07, 0.35, -0.21], [-0.1, 0.08, -0.22]], [[-0.02, 0.97, -0.14], [-0.08, 0.65, -0.16], [-0.12, 0.3, -0.2]]], 0.017);
      // the end blowing out behind on her left
      cloth(s, cell, 1, [
        [[0.16, 1.08, 0.1], [0.2, 1.07, 0.0], [0.17, 1.06, -0.12], [0.08, 1.05, -0.16]],
        [[0.31, 0.92, 0.02], [0.35, 1.02, -0.12], [0.31, 1.12, -0.24], [0.2, 1.1, -0.27]],
        [[0.42, 0.78, -0.05], [0.52, 0.9, -0.2], [0.46, 1.08, -0.33], [0.32, 1.1, -0.36]],
        [[0.55, 0.58, -0.08], [0.66, 0.74, -0.24], [0.58, 0.95, -0.38], [0.42, 1.0, -0.42]],
      ], { folds: 6, amp: 0.05, top: 0.5, seed: 3, hem: 0.06, clear: false });
      // fringed belt under the breast
      s.detail(() => {
        s.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.128, 0.225, Math.cos(a) * 0.106); }), 0.012, { k: 0.003 });
        for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; s.tube([T(Math.sin(a) * 0.13, 0.22, Math.cos(a) * 0.108), T(Math.sin(a) * 0.132, 0.196, Math.cos(a) * 0.11)], [0.009, 0.007], { k: 0.002 }); }
      }, 0.013, 0.8);
      laurel(c);
      wreath(s, add(j.gripL, [0.0, 0.14, 0.05]), 0.12, [0.7, 0, 0.7], [0, 1, 0], { n: 11, t: 0.3 });
      pinions(s, [[0.07, 1.44, -0.12], [0.22, 1.62, -0.22], [0.38, 1.84, -0.3], [0.54, 1.98, -0.35]], [[0.28, 1.16, -0.26], [0.56, 1.36, -0.37], [0.74, 1.58, -0.44], [0.88, 1.88, -0.46], [0.9, 2.22, -0.43]], cell, { n: 15, w: 0.05, r: 0.05, face: [0.5, 0, 0.87] });
      pinions(s, [[-0.07, 1.44, -0.12], [-0.18, 1.6, -0.26], [-0.29, 1.78, -0.41], [-0.4, 1.9, -0.54]], [[-0.23, 1.14, -0.32], [-0.46, 1.3, -0.52], [-0.6, 1.5, -0.66], [-0.7, 1.78, -0.78], [-0.66, 2.1, -0.8]], cell, { n: 15, w: 0.05, r: 0.05, face: [-0.78, 0, 0.62] });
    });
  });
}

// ---- Victories beside the shields, 3 m with the wreath
const STEIN = '#d9cfbd';
const VS = 1.42;
function victory(s: Sculpt, kind: 0 | 1 | 2 | 3) {
  s.tone = STEIN; s.nearTris = 30000; s.farTris = 1300;
  // the listed place lies in the plane of the wall; the pedestal stands 0.55 m before it
  s.piece(() => s.slab([0, 0.08, 0.26], [0.95, 0.16, 0.58], 0.012, { k: 0.004 }), 0.03);
  const up = kind === 0 || kind === 2, sg: Side = kind < 2 ? -1 : 1;
  const M = (x: number, y: number, z: number): V3 => [sg * -x, y, z];
  // kind 0: right arm up with the wreath, palm branch in the left; the poses of 2 and 3 are mirrored
  const hi = { hand: M(-0.36, 1.93, 0.17), elbow: M(-1, 0, 0.2) }, lo = { hand: M(0.26, 0.93, 0.27), elbow: M(1, -0.1, -0.5) };
  const st = { hand: M(-0.37, 1.32, 0.1), elbow: M(-1, -0.7, -0.4) }, wr = { hand: M(0.56, 1.03, 0.36), elbow: M(0.8, -0.4, -1) };
  const [a, b] = up ? [hi, lo] : [st, wr];
  const right = sg < 0;
  s.at({ pos: [0, 0.14, 0.3], scale: VS }, () => {
    const cell = 0.034;
    figure(s, cell, {
      female: true, hair: up ? 'bun' : 'wavy', headScale: 1.1, side: sg * -4, head: { yaw: up ? sg * 8 : sg * -30, pitch: up ? 6 : 12 }, toes: 14, traits: { brow: 0.4, nose: 1.05 },
      footL: right ? [0.1, 0.07, 0.0] : [0.17, 0.07, 0.16], footR: right ? [-0.17, 0.07, 0.16] : [-0.1, 0.07, 0.0],
      ...(right ? { handR: a.hand, elbowR: a.elbow, handL: b.hand, elbowL: b.elbow, holdR: up ? [0.15, 0.4, 1] as V3 : [-0.08, 1, 0.05] as V3, holdL: up ? [0.12, 1, 0.1] as V3 : [0.3, 0.2, 1] as V3 }
        : { handL: a.hand, elbowL: a.elbow, handR: b.hand, elbowR: b.elbow, holdL: up ? [-0.15, 0.4, 1] as V3 : [0.08, 1, 0.05] as V3, holdR: up ? [-0.12, 1, 0.1] as V3 : [-0.3, 0.2, 1] as V3 }),
    }, (c) => {
      const { j } = c, [ga, gb] = right ? [j.gripR, j.gripL] : [j.gripL, j.gripR], e: Side = right ? 1 : -1;
      skirt(c, cell, { folds: 19, amp: 0.05, seed: 5 + kind, wide: 0.86, hem: 0.055 });
      bodice(c, cell, { waist: 0.2, seed: 3 + kind, sleeves: !up });
      if (up) {
        // mantle drawn from the shoulder of the palm under the breast and round the body, caught up at the hand with the palm:
        // all its folds fan out from there to the other hip
        const f = (x: number, y: number, z: number): V3 => { const q = c.F(e * x, y, z); return [e * q[0], q[1], q[2]]; };
        const S: V3 = e > 0 ? j.shoulderL : [-j.shoulderR[0], j.shoulderR[1], j.shoulderR[2]];
        const R: V3[][] = [
          [[-0.14, 1.2, -0.11], [-0.165, 1.19, 0.02], f(-0.08, 0.21, 0.02), f(0.07, 0.24, 0.02), [0.17, 1.22, 0.03], [0.14, 1.2, -0.11]],
          [[-0.18, 0.86, -0.13], [-0.215, 0.84, 0.03], [-0.09, 0.84, 0.18], [0.07, 0.9, 0.185], [0.2, 0.98, 0.07], [0.18, 0.98, -0.1]],
          [[-0.22, 0.4, -0.14], [-0.275, 0.36, 0.05], [-0.14, 0.44, 0.225], [0.06, 0.6, 0.215], [0.215, 0.74, 0.1], [0.2, 0.74, -0.1]],
        ];
        core(s, e > 0 ? R : R.map((r) => r.map((q): V3 => [-q[0], q[1], q[2]])), 0.03, 0, 0.3);
        cloth(s, cell, e, R, { folds: 7, amp: 0.016, top: 0.3, seed: 4 + kind, hem: 0.03, thick: 0.034 });
        const P: V3 = [0.2, 1.0, 0.13];
        ([[-0.17, 1.17, 0.05, 0.03, 0.019], [-0.2, 1.05, 0.06, 0.045, 0.024], [-0.215, 0.92, 0.07, 0.05, 0.021], [-0.225, 0.8, 0.08, 0.055, 0.027], [-0.23, 0.67, 0.09, 0.05, 0.022], [-0.225, 0.54, 0.11, 0.045, 0.027], [-0.18, 0.47, 0.18, 0.03, 0.022], [-0.07, 0.51, 0.23, 0.02, 0.025], [0.05, 0.61, 0.22, 0.01, 0.02]] as const).forEach(([x, y, z, sag, r], i) => {
          const o = add(P, [-0.012 * i * 0.6, 0.06 - i * 0.022, 0.012]), A: V3[] = [0, 0.2, 0.42, 0.64, 0.84, 1].slice(i % 3 === 1 ? 1 : 0).map((u) => { const q = lerp(o, [x, y, z], u); return [q[0], q[1] - sag * Math.sin(Math.PI * u), q[2] + 0.07 * Math.sin(Math.PI * u)]; });
          folds(s, [A], r, { sg: e, k: 0.012 });
        });
        // the part over the shoulder and breast, its edge falling in small folds under the breast
        cloth(s, cell, e, [
          [add(S, [-0.03, 0.075, -0.03]), f(0.08, 0.43, 0.02), f(-0.03, 0.32, 0.02), [-0.165, 1.24, 0.04]],
          [add(S, [0.04, 0.055, 0.02]), f(0.13, 0.35, 0.025), f(0.0, 0.25, 0.03), [-0.175, 1.18, 0.05]],
          [add(S, [0.07, -0.03, 0.045]), f(0.16, 0.25, 0.03), f(0.03, 0.18, 0.03), [-0.18, 1.12, 0.06]],
        ], { folds: 3, amp: 0.008, top: 0.9, seed: 6, fall: 0.3, thick: 0.036 });
        for (let i = 0; i < 4; i++) folds(s, [[add(S, [0.0 + i * 0.022, 0.075 - i * 0.02, 0.02]), f(0.095 + i * 0.022, 0.42 - i * 0.055, 0.03), f(-0.015 + i * 0.014, 0.31 - i * 0.045, 0.03), [-0.16, 1.24 - i * 0.04, 0.06]]], 0.017, { sg: e, k: 0.01 });
        // end hanging free at the side of the raised arm, and the one from the hand with the palm
        cloth(s, cell, e, [[[-0.13, 1.34, -0.06], [-0.16, 1.32, -0.1], [-0.12, 1.32, -0.15]], [[-0.21, 1.1, -0.02], [-0.25, 1.08, -0.08], [-0.2, 1.08, -0.15]], [[-0.26, 0.92, 0.0], [-0.34, 0.86, -0.08], [-0.25, 0.8, -0.15]]], { folds: 4, amp: 0.035, top: 0.5, seed: 5, hem: 0.04 });
        cloth(s, cell, e, [[[0.17, 0.99, 0.17], [0.23, 1.0, 0.12], [0.24, 0.98, 0.04]], [[0.17, 0.76, 0.17], [0.24, 0.72, 0.12], [0.25, 0.74, 0.02]], [[0.14, 0.62, 0.18], [0.22, 0.5, 0.13], [0.25, 0.58, 0.02]]], { folds: 4, amp: 0.035, top: 0.6, seed: 8, hem: 0.04 });
        wreath(s, add(ga, [0, 0.17, 0.02]), 0.155, [1, 0, 0], [0, 1, 0], { n: 13, t: 0.28 });
        palm(s, [add(gb, [-e * 0.03, -0.12, 0.02]), add(gb, [0, 0.12, 0.05]), add(gb, [e * 0.0, 0.38, 0.06]), add(gb, [e * 0.05, 0.62, 0.02])], 0.1);
      } else {
        // overfold with a sash, wide sleeves, torch reversed, small wreath held out
        overfold(c, [wave(c, () => 1.12, 0.15, 0.125), wave(c, () => 0.88, 0.192, 0.165), wave(c, (a) => 0.6 - e * 0.09 * Math.sin(a) + 0.03 * Math.sin(a * 3 + 1), 0.222, 0.195)], 11, 0.012, 8);
        // folds from the girdle on the side of the torch across to the other hip, and those gathered above the girdle
        ([[-0.12, 1.1, 0.19, 0.99, 0.018], [-0.165, 1.06, 0.2, 0.89, 0.023], [-0.185, 0.99, 0.2, 0.8, 0.019], [-0.195, 0.91, 0.16, 0.71, 0.025], [-0.2, 0.83, 0.08, 0.64, 0.021], [-0.205, 0.75, -0.02, 0.62, 0.023]] as const).forEach(([x0, y0, x1, y1, r], i) => folds(s, [[0, 0.2, 0.4, 0.6, 0.8, 1].slice(i % 3 === 1 ? 1 : 0).map((u): V3 => { const X = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 0.045 * Math.sin(Math.PI * u); return [X, y, Math.sqrt(Math.max(0.0004, 1 - (X / 0.225) ** 2)) * (0.14 + 0.06 * (1.1 - y)) + 0.015]; })], r, { sg: e, k: 0.012 }));
        for (const q of SIDES) for (let i = 0; i < 4; i++) folds(s, [[c.F(q * (0.15 - i * 0.026), 0.44 - i * 0.012, 0.012), c.F(q * (0.115 - i * 0.026), 0.33, 0.016), c.F(q * (0.075 - i * 0.02), 0.215, 0.012)]], 0.0135, { k: 0.009 });
        s.tube(Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * TAU; return c.T(Math.sin(q) * 0.158, 0.2 - 0.02 * Math.cos(q), Math.cos(q) * 0.137 + 0.006); }), 0.02, { k: 0.005 });
        s.tube([c.F(0, 0.18, 0.012), c.F(0.03, 0.08, 0.03), c.F(0.035, -0.03, 0.035)], [0.02, 0.016, 0.02], { k: 0.005 });
        for (const [S, E, A, q] of [[j.shoulderL, j.elbowL, j.handL, 1], [j.shoulderR, j.elbowR, j.handR, -1]] as Array<[V3, V3, V3, number]>) cloth(s, cell, 1, [
          [add(lerp(S, E, 0.4), [0, 0.04, 0.05]), add(E, [q * 0.05, 0.02, 0]), add(lerp(E, A, 0.3), [0, 0.03, -0.05])],
          [add(lerp(S, E, 0.6), [0, -0.2, 0.05]), add(E, [q * 0.06, -0.24, 0]), add(lerp(E, A, 0.3), [0, -0.24, -0.06])],
          [add(E, [-q * 0.03, -0.45, 0.04]), add(E, [q * 0.06, -0.55, -0.02]), add(E, [q * 0.03, -0.42, -0.1])],
        ], { folds: 4, amp: 0.045, top: 0.5, seed: 9 + q, hem: 0.05, clear: false });
        torch(s, add(ga, [0, 0.16, 0]), add(ga, [e * -0.03, -0.62, -0.02]), 0.022, { h: 0.16 });
        wreath(s, add(gb, [e * 0.08, -0.03, 0.05]), 0.1, [0.8, -0.3, 0.3], [0, 0.35, 0.9], { n: 9, t: 0.36 });
      }
      laurel(c);
      if (!up) for (const q of [-0.05, 0.06]) s.tube(spline([add(j.head, [e * 0.07 + q, -0.03, -0.05]), add(j.neck, [e * 0.08 + q, 0.0, 0.03]), add(j.chest, [e * 0.07 + q, 0.05, 0.15])], 5), 0.018, { k: 0.006, wrinkle: { n: 9, amp: 0.005 } });
      // wings after the photograph: the one behind the lifted arm spread, the other a little lower
      for (const [q, A, E] of [
        [-e, [[0.07, 1.42], [0.2, 1.55], [0.36, 1.71], [0.5, 1.8], [0.6, 1.83]], [[0.97, 1.89], [0.87, 1.63], [0.67, 1.38], [0.48, 1.22], [0.27, 1.1]]],
        [e, [[0.07, 1.42], [0.19, 1.54], [0.34, 1.67], [0.47, 1.73], [0.56, 1.75]], [[0.91, 1.77], [0.79, 1.53], [0.6, 1.32], [0.44, 1.17], [0.27, 1.07]]],
      ] as Array<[number, number[][], number[][]]>) {
        const z = (x: number) => -0.13 - 0.05 * Math.sin(Math.min(1, x) * 3), m = ([x, y]: number[]): V3 => [q * x, y, z(x)];
        pinions(s, A.map(m), E.map(m).reverse(), cell * 0.8, { n: 13, w: 0.045, r: 0.052 });
      }
    });
  });
}

const vict = (id: string, name: string, about: string, artist: string, ids: string[], kind: 0 | 1 | 2 | 3, photo = 'nhm-victories') => fixed(ids, { id, name, about, artist, year: 'um 1880', photo, series: NHM }, (s) => victory(s, kind));
export default works(
  fixed(['khm-athena'], { id: 'khm-athena', name: 'Pallas Athene', about: 'Pallas Athena, protector of the arts, on the lantern of the dome: gilt helmet and aegis, a small Victory on her left hand. The free photographs show her from behind.', artist: 'Johannes Benk', year: '1880s', photo: 'khm-athena', series: KHM }, athena),
  fixed(['nhm-helios'], { id: 'nhm-helios', name: 'Helios', about: 'Helios, the sun god, on the lantern of the dome, lifting a torch with a gilt flame: light as the source of life.', artist: 'Johannes Benk', year: '1880s', photo: 'nhm-helios', series: NHM }, helios),
  fixed(['khm-nike-left', 'khm-nike-right', 'nhm-nike-left', 'nhm-nike-right'], { id: 'museum-nike', name: 'Nike', about: 'Winged Victory holding up a wreath, one of four on the lamp columns beside the ramps of the two museums.', artist: 'Carl Kundmann', year: 'um 1890', photo: 'khm-nike', series: 'Maria-Theresien-Platz', wall: 'none' }, nike),
  vict('nhm-victoria-kranz', 'Viktoria mit Kranz und Palme', 'Winged Victory with a wreath held high and a palm branch, beside the shield on the attic.', 'Johannes Benk, Carl Kundmann', ['nhm-victory-3', 'khm-victory-1'], 0),
  vict('nhm-victoria-fackel', 'Viktoria mit Fackel', 'Winged Victory with a lowered torch and a small wreath, beside the shield on the attic.', 'Johannes Benk, Carl Kundmann', ['nhm-victory-4', 'khm-victory-4'], 1),
  vict('nhm-victoria-kranz-2', 'Viktoria mit Kranz und Palme', 'Winged Victory with a wreath held high and a palm branch, beside the shield on the attic.', 'Johannes Benk, Carl Kundmann', ['nhm-victory-2', 'khm-victory-3'], 2),
  vict('nhm-victoria-fackel-2', 'Viktoria mit Fackel', 'Winged Victory with a lowered torch and a small wreath, beside the shield on the attic.', 'Johannes Benk, Carl Kundmann', ['nhm-victory-1', 'khm-victory-2'], 3),
);
