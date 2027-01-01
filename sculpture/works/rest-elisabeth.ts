import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, leaf, moulding, scroll, turned, type P2 } from '../ornament.ts';
import { SIDES, D2R, TAU, arc, headOf, man, mass, pose, ribbonWall, ring2, rise, say, sleeve, tress, veil, type V2 } from './park-lib.ts';
import { onlyNear, archLine, strip } from './rest-lib.ts';

/** Garden of the Empress Elisabeth in the Volksgarten: statue by Hans Bitterlich, architecture by Friedrich Ohmann, 1907. */
const L = '#d9d0c1', M = 'marble', B = '#8f9aa0', O = { x: -604.6, z: -368.7 }, F = 150;
/** place in the garden: x to the statue's left, z toward the lawn */
const at = (x: number, z: number, turn = 0) => ({ x: O.x + 0.866 * x + 0.5 * z, z: O.z - 0.5 * x + 0.866 * z, facing: (F - turn + 360) % 360 });

/** open rose: petals round a bud, seen along n */
export function rose(s: Sculpt, p: V3, n: V3, r: number, m = M) {
  const N = norm(n), x = norm(sub([0, 1, 0.01], mul(N, N[1]))), y: V3 = [N[1] * x[2] - N[2] * x[1], N[2] * x[0] - N[0] * x[2], N[0] * x[1] - N[1] * x[0]];
  boss(s, p, x, y, N, [r * 0.95, r * 0.95, r * 0.55], { m, n: 9, front: null });
  for (const [k, q, h, w] of [[5, 0.62, 0.3, 0.55], [4, 0.36, 0.55, 0.42], [1, 0, 0.7, 0.3]] as const) for (let i = 0; i < k; i++) { const a = (i / k) * TAU + k, d = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), e = add(mul(x, -Math.sin(a)), mul(y, Math.cos(a))); boss(s, add(p, add(mul(d, r * q), mul(N, r * h * 0.7))), e, norm(add(mul(N, 0.8), mul(d, 0.4))), norm(add(d, mul(N, 0.5))), [r * w, r * 0.32, r * 0.16], { m, n: 7, front: null }); }
}

function empress(s: Sculpt) {
  const K = 1.76;
  s.tone = M;
  s.at({ pos: [0, 2.55, 0], scale: K }, () => {
    // block throne with rounded back and stumps of arms
    s.block([0, 0.035, -0.3], [0.96, 0.07, 0.5], M);
    s.block([0, 0.4, -0.38], [0.85, 0.66, 0.23], M);
    s.piece(() => s.slab([0, 0.47, -0.38], [0.86, 0.88, 0.24], 0.075, { k: 0.004 }), 0.03);
    s.block([0, 0.3, -0.08], [0.8, 0.5, 0.42], M);
    for (const q of SIDES) { s.block([q * 0.375, 0.56, -0.04], [0.1, 0.08, 0.5], M); s.block([q * 0.375, 0.3, -0.02], [0.08, 0.5, 0.42], M); }
    man(s, 1, {
      female: true, muscle: 0, hair: 'none', headScale: 1.02, pelvis: [0, 0.68, -0.1], lean: 5, twist: 0, girth: 0.88, neck: 0.03, age: 0.12,
      head: { yaw: 8, pitch: 9, tilt: -1 }, traits: { nose: 1.0, long: 1.03, jaw: 0.95, chin: 0.98, lips: 1.0, brow: 0.95 },
      footL: [0.13, 0.09, 0.42], footR: [-0.12, 0.08, 0.56], kneeL: [0.12, 0.5, 1], kneeR: [-0.1, 0.5, 1], toes: 6,
      handL: [0.075, 0.82, 0.32], elbowL: [1, -0.2, -0.3], palmL: { palm: [-0.5, -0.8, 0], dir: [-0.75, -0.25, 0.65], curl: 0.5, spread: 0.1 },
      handR: [-0.1, 0.79, 0.3], elbowR: [-1, -0.2, -0.3], palmR: { palm: [0.2, 0.9, -0.2], dir: [0.8, -0.15, 0.6], curl: 0.45, spread: 0.1 },
    }, (c) => {
      const { j, T, H } = c, kL = j.kneeL, kR = j.kneeR;
      // robe: closed bodice, wide sleeves, skirt falling in long bows to the plinth
      drape(s, [arc(c, 0.585, 0.07, 0.066, 0, -0.008), arc(c, 0.51, 0.168, 0.104), arc(c, 0.4, 0.178, 0.15, 0, 0.012), arc(c, 0.26, 0.158, 0.14, 0, 0.008), arc(c, 0.1, 0.16, 0.14, 0, 0.004), arc(c, -0.02, 0.2, 0.16)], { closed: true, folds: 13, amp: 0.013, top: 0.8, thick: 0.024, seed: 3, drift: 0.8, fall: 0.35 });
      for (const sg of SIDES) sleeve(c, sg, 0.082, { amp: 0.02, folds: 6, end: 1.6 });
      drape(s, [
        [[0.31, 0.62, -0.18], [0.24, 0.79, -0.06], [0.12, 0.83, 0.05], [0, 0.83, 0.07], [-0.12, 0.83, 0.05], [-0.24, 0.79, -0.06], [-0.31, 0.62, -0.18]],
        [[0.34, 0.6, -0.1], [0.27, 0.77, 0.1], [0.13, 0.79, 0.2], [0, 0.72, 0.2], [-0.13, 0.79, 0.2], [-0.27, 0.77, 0.1], [-0.34, 0.6, -0.1]],
        [[0.35, 0.44, 0.1], add(kL, [0.13, 0.01, -0.06]), add(kL, [0.01, 0.085, 0.03]), [0, 0.57, 0.36], add(kR, [-0.01, 0.085, 0.04]), add(kR, [-0.13, 0.0, -0.06]), [-0.35, 0.44, 0.1]],
        [[0.36, 0.22, 0.12], add(kL, [0.12, -0.24, 0.05]), add(kL, [0.02, -0.2, 0.14]), [0, 0.3, 0.52], add(kR, [-0.02, -0.2, 0.16]), add(kR, [-0.14, -0.24, 0.08]), [-0.37, 0.22, 0.14]],
        [[0.42, 0.06, 0.14], [0.36, 0.07, 0.48], [0.2, 0.06, 0.66], [0.02, 0.06, 0.74], [-0.18, 0.06, 0.8], [-0.37, 0.05, 0.7], [-0.44, 0.05, 0.16]],
        [[0.5, 0.012, 0.14], [0.44, 0.015, 0.52], [0.25, 0.012, 0.74], [0.02, 0.012, 0.84], [-0.24, 0.012, 0.94], [-0.45, 0.012, 0.82], [-0.52, 0.012, 0.18]],
      ], { folds: 9, amp: 0.05, top: 0.3, thick: 0.03, seed: 7, drift: 2.2, hem: 0.0, fall: 0.35 });
      drape(s, [arc(c, 0.59, 0.071, 0.067, 0, -0.008), arc(c, 0.55, 0.14, 0.09, 0, -0.004), arc(c, 0.5, 0.222, 0.115, 0, 0.004)], { closed: true, folds: 12, amp: 0.007, top: 0.7, thick: 0.02, k: 0.035, seed: 6, drift: 1, fall: 0.2 });
      c.p(() => {
        // neckline, overlap of the bodice, bows of cloth hanging between the knees and at the side
        s.tube(arc(c, 0.585, 0.069, 0.064, 0, -0.006), 0.009, { k: 0.004 });
      });
      // open ends of the sleeves hanging from the wrists
      for (const q of SIDES) { const [E, A] = q > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], w = lerp(E, A, 0.72); drape(s, [[add(w, [q * 0.04, 0.05, 0.03]), add(w, [q * 0.075, 0, 0.0]), add(E, [q * 0.03, -0.03, 0.02])], [add(w, [q * 0.06, -0.06, 0.04]), add(w, [q * 0.12, -0.1, -0.02]), add(E, [q * 0.06, -0.12, 0.02])], [add(w, [q * 0.09, -0.15, 0.03]), add(w, [q * 0.15, -0.19, -0.03]), add(E, [q * 0.07, -0.22, 0.03])]], { folds: 4, amp: 0.022, top: 0.6, thick: 0.024, seed: 5 + q, clear: 0.002, fall: 0.3 }); }
      // shawl over the arm of the throne on her left, falling in points to the seat
      drape(s, [[[0.2, 0.96, -0.22], [0.29, 0.95, -0.26], [0.36, 0.92, -0.32]], [[0.28, 0.86, -0.14], [0.37, 0.87, -0.18], [0.43, 0.88, -0.28]], [[0.33, 0.66, -0.02], [0.42, 0.66, -0.08], [0.455, 0.68, -0.18]], [[0.34, 0.58, 0.12], [0.44, 0.5, 0.04], [0.462, 0.46, -0.1]], [[0.38, 0.5, 0.2], [0.45, 0.32, 0.08], [0.462, 0.24, -0.03]]], { folds: 4, amp: 0.024, top: 0.7, thick: 0.026, seed: 9, hem: 0.03, clear: 0.002, fall: 0.2 });
      drape(s, [[[-0.2, 0.96, -0.22], [-0.29, 0.95, -0.26], [-0.36, 0.92, -0.32]], [[-0.28, 0.86, -0.14], [-0.37, 0.87, -0.18], [-0.43, 0.88, -0.28]], [[-0.34, 0.64, 0.0], [-0.43, 0.62, -0.08], [-0.46, 0.64, -0.2]], [[-0.37, 0.52, 0.12], [-0.45, 0.46, 0.02], [-0.462, 0.48, -0.14]]], { folds: 3, amp: 0.024, top: 0.7, thick: 0.026, seed: 4, hem: 0.03, clear: 0.002, fall: 0.2 });
      // the famous crown of plaits, hair waved from the brow and open down the back
      c.f(() => {
        mass(c, { brow: 0.5, temple: 0.5, thick: (t, u) => 0.013 + 0.012 * Math.abs(u) + 0.006 * Math.max(0, (t - 100) / 60), strands: 14, fine: 0.0016, locks: 5, deep: 0.004, sweep: 0.5, wave: 1.2, nape: -1.1, burns: -0.3 });
        for (const q of SIDES) for (let i = 0; i < 3; i++) tress(c, [[q * (0.004 + i * 0.012), 0.09 + i * 0.006, 0.074 - i * 0.002], [q * (0.04 + i * 0.008), 0.09 + i * 0.012, 0.066 - i * 0.008], [q * (0.078), 0.062 + i * 0.016, 0.03 - i * 0.012], [q * 0.09, 0.03 + i * 0.012, -0.005 - i * 0.018], [q * 0.08, 0.0 + i * 0.01, -0.045 - i * 0.012]], 0.013, 4, false, 0.6);
        c.s.ell(H(0, 0.125, -0.03), [0.062, 0.03, 0.07], { k: 0.006 });
        for (let i = 0; i < 6; i++) tress(c, [[(i - 2.5) * 0.018, 0.15, 0.03], [(i - 2.5) * 0.02, 0.158, -0.02], [(i - 2.5) * 0.018, 0.142, -0.07]], 0.012, 3);
        // plaits wound round the crown
        for (const [y, r, w] of [[0.094, 0.079, 0.02], [0.12, 0.054, 0.019]]) for (let k = 0; k < 3; k++) c.s.tube(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * TAU, f = a * 9 + (k * TAU) / 3; return H(Math.sin(a) * (r + Math.cos(f) * w * 0.5), y + Math.sin(f) * w * 0.45 - 0.16 * Math.cos(a) * r * 0.6 + 0.012, -0.02 + Math.cos(a) * (r * 1.1 + Math.cos(f) * w * 0.5)); }), w * 0.52, { k: 0.002 });
        for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.022; tress(c, [[x * 0.9, 0.03, -0.115], [x * 1.2, -0.05, -0.115], [x * 1.5, -0.14, -0.12], [x * 1.6, -0.24, -0.14], [x * 1.4, -0.33, -0.15]], 0.021, 4, false, 0.4); }
        for (const q of SIDES) tress(c, [[q * 0.08, 0.02, -0.04], [q * 0.082, -0.04, -0.065], [q * 0.08, -0.12, -0.085], [q * 0.075, -0.2, -0.1]], 0.016, 4, false, 0.4);
      });
    });
  });
}

function monument(s: Sculpt) {
  s.nearTris = 95000; s.farTris = 8000; s.tone = L;
  // terrace: two steps, plateau round the monument
  const R = 6.35, back = (r: number, n = 22): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (-100 + (200 * i) / n) * D2R; return [Math.sin(a) * r, 5.2 - Math.cos(a) * r]; });
  for (const [y0, y1, z, w] of [[0, 0.15, 6.9, 5.9], [0.15, 0.3, 6.5, 5.6], [0.3, 0.45, 2.3, 4.6]] as const) { const p = back(y0 < 0.3 ? R - 0.3 : R - 0.6).filter(([, v]) => v < z - 0.1).map(([x, v]): V2 => [Math.max(-w, Math.min(w, x)), v]); strip(s, p, p.map(([x]): V2 => [x, z]), y0, y1, L); }
  // low wall behind, its frieze of roses
  const wall = back(R - 0.25);
  const band = (d0: number, d1: number, y0: number, y1: number, m = L) => strip(s, back(R - d0), back(R - d1), y0, y1, m);
  band(0, 0.4, 0, 1.75); band(-0.05, 0.47, 1.75, 1.87); band(0.35, 0.46, 0.3, 0.6); band(0.38, 0.43, 1.68, 1.75);
  onlyNear(s, () => { for (let i = 0; i < wall.length - 1; i++) { const a = (-100 + (200 * (i + 0.5)) / 22) * D2R; if (Math.abs(a) < 0.16) continue; s.at({ pos: [Math.sin(a) * (R - 0.41), 0, 5.2 - Math.cos(a) * (R - 0.41)], ry: -a / D2R }, () => { const w = (i * 7) % 3; cable(s, [[-0.45, 1.42 - w * 0.03, 0.01], [-0.15, 1.52, 0.02], [0.15, 1.4 + w * 0.03, 0.02], [0.45, 1.5, 0.01]], 0.012, { m: L, n: 5 }); rose(s, [-0.2 + w * 0.05, 1.47, 0.02], [0.1, 0.1, 1], 0.085, L); rose(s, [0.24, 1.5 - w * 0.03, 0.02], [-0.1, 0, 1], 0.07, L); for (const [x, y, u, v] of [[-0.33, 1.42, -1, -0.7], [-0.05, 1.55, 0.4, 1], [0.05, 1.42, 0.6, -1], [0.38, 1.46, 1, 0.4], [-0.32, 1.52, -0.8, 0.8], [0.36, 1.4, 0.7, -0.9]]) leaf(s, [x, y, 0.015], norm([u, v, 0]), [0, 0, 1], 0.15, 0.042, { m: L }); }); } });
  // pedestal
  s.at({ pos: [0, 0.45, 0] }, () => {
    s.frustum(ring2(1.55, 28).map(([x, z]): V2 => [x, z + 0.35]), ring2(1.55, 28).map(([x, z]): V2 => [x, z + 0.35]), 0, 0.16, L);
    rise(s, (g) => [[-g / 2, -0.86], [g / 2, -0.86], [g / 2, g / 2 + 0.42 - 0.6], [-g / 2, g / 2 + 0.42 - 0.6]].map(([x, z]): V2 => [x, z + 0.18]), [[0.16, 2.3], [0.34, 2.3], [0.46, 1.98], [0.5, 1.92], [1.56, 1.86], [1.6, 1.96], [1.66, 1.96], [1.68, 1.9], [1.78, 1.86], [1.92, 1.8], [2.1, 1.8]], L);
  });
  // tablet in its frame of beads, garland below
  s.at({ pos: [0, 1.55, 1.115] }, () => {
    s.block([0, 0, 0.0], [1.02, 0.44, 0.03], B);
    moulding(s, [[-0.53, -0.24], [0.53, -0.24], [0.53, 0.24], [-0.53, 0.24], [-0.53, -0.24]] as P2[], 0.0, [[0.07, 0], [0.07, 0.03], [0.0, 0.035], [-0.01, 0.015]], { m: L, far: true });
    for (let i = 0; i < 22; i++) for (const q of SIDES) boss(s, [-0.51 + i * 0.0486, q * 0.272, 0.03], [1, 0, 0], [0, 1, 0], [0, 0, 1], i % 2 ? [0.012, 0.018, 0.015] : [0.03, 0.016, 0.015], { m: L, n: 7 });
    for (let i = 0; i < 10; i++) for (const q of SIDES) boss(s, [q * 0.562, -0.22 + i * 0.0486, 0.03], [1, 0, 0], [0, 1, 0], [0, 0, 1], i % 2 ? [0.018, 0.012, 0.015] : [0.016, 0.03, 0.015], { m: L, n: 7 });
    say(s, 'ELISABETH', [0, 0.015, 0.016], 0.135, -0.86, '#b08a35', { depth: 0.012 });
    say(s, 'KAISERIN VON OESTERREICH', [0, -0.125, 0.016], 0.06, -0.94, '#b08a35', { depth: 0.008 });
    s.block([0, -0.37, 0.02], [0.3, 0.13, 0.05], L); for (const q of SIDES) for (let i = 0; i < 6; i++) leaf(s, [q * 0.15, -0.36 + (i % 3) * 0.02, 0.02], norm([q, -0.35 + i * 0.13, 0.1]), [0, 0, 1], 0.24, 0.05, { m: L });
  });
  empress(s);
}

/** wall fountain at the ends of the terrace: two children lean from its corners with their jars */
function wallFountain(s: Sculpt) {
  s.nearTris = 82000; s.farTris = 6000; s.tone = L;
  const W = 1.75;
  s.block([0, 0.16, 0.65], [4.4, 0.32, 1.9], L); s.block([0, 0.42, -0.25], [4.3, 0.84, 0.5], L);
  s.water([[-1.95, 0.02], [1.95, 0.02], [1.95, 1.38], [-1.95, 1.38]], 0.55);
  for (const [x, z, w, d] of [[0, 1.5, 4.4, 0.26], [2.08, 0.75, 0.26, 1.5], [-2.08, 0.75, 0.26, 1.5]]) { s.block([x, 0.42, z], [w, 0.44, d], L); s.block([x, 0.68, z], [w + 0.08, 0.1, d + 0.1], L); }
  s.block([0, 1.45, -0.28], [3.6, 1.6, 0.4], L);
  for (const [x, w] of [[-0.8, 1.0], [0.8, 1.0], [0, 0.42]]) s.block([x, 1.42, -0.06], [w, 1.3, 0.05], B);
  s.block([0, 2.42, -0.28], [3.7, 0.5, 0.46], L); s.block([0, 2.7, -0.28], [3.84, 0.08, 0.58], L); s.block([0, 2.15, -0.26], [3.7, 0.06, 0.54], L);
  for (const q of SIDES) {
    s.block([q * W, 1.45, 0.02], [0.86, 1.6, 0.9], B); s.block([q * W, 2.27, 0.02], [0.96, 0.14, 1.0], L);
    // pilaster strip with the vase and the hanging branch
    s.block([q * 0.36, 1.42, -0.03], [0.22, 1.36, 0.06], L);
    turned(s, [q * 0.36, 0.86, 0.01], [[0.02, 0], [0.06, 0.05], [0.07, 0.13], [0.045, 0.2], [0.06, 0.23]], 14, { m: L }, 0.5);
    cable(s, spline([[q * 0.36, 1.08, 0.01], [q * 0.33, 1.35, 0.015], [q * 0.39, 1.6, 0.015], [q * 0.35, 1.85, 0.015], [q * 0.4, 2.02, 0.015]], 4), 0.008, { m: L, n: 5 });
    for (let i = 0; i < 9; i++) leaf(s, [q * 0.36 + 0.02 * Math.sin(i * 2), 1.2 + i * 0.09, 0.01], norm([i % 2 ? 1 : -1, -0.8, 0]), [0, 0, 1], 0.1, 0.03, { m: L });
    rose(s, [q * 0.36, 1.98, 0.01], [0, 0, 1], 0.06, L);
    // roses on the wall beside the child
    for (const [x, y, r] of [[1.05, 2.42, 0.1], [0.86, 2.5, 0.075], [0.95, 2.32, 0.07]]) rose(s, [q * x, y, -0.04], [0, 0, 1], r, L);
    for (let i = 0; i < 8; i++) leaf(s, [q * (0.8 + i * 0.05), 2.4 + 0.08 * Math.sin(i * 2.2), -0.045], norm([Math.cos(i * 1.7), Math.sin(i * 1.7), 0]), [0, 0, 1], 0.14, 0.045, { m: L });
  }
  // water lily bowl on the middle
  turned(s, [0, 2.3, -0.02], [[0.1, 0], [0.32, 0.06], [0.4, 0.16], [0.36, 0.18]], 20, { m: L, far: true });
  child(s, 1); child(s, -1);
}
/** q = 1, right corner: the girl under her veil, cheek at the jar; q = -1: the boy embraces it, his bare back to the pool */
function child(s: Sculpt, q: 1 | -1) {
  const boy = q < 0;
  s.tone = M;
  s.at({ pos: [q * 1.76, 2.34, 0.05], ry: -q * 24 }, () => {
    s.block([0, 0.05, 0], [0.7, 0.1, 0.66], M);
    const mouth: V3 = boy ? [0.44, 0.66, 0.4] : [-0.34, 0.8, 0.46], belly: V3 = boy ? [0.27, 0.95, 0.12] : [-0.24, 1.02, 0.1], ax = norm(sub(belly, mouth));
    s.piece(() => {
      const end = add(belly, mul(ax, 0.26)), P = (t: number) => lerp(mouth, end, t);
      s.tube([P(0.06), P(0.16), P(0.24), P(0.42), P(0.62), P(0.8), P(0.94)], [0.08, 0.068, 0.1, 0.195, 0.235, 0.205, 0.12], { k: 0.01 });
      s.ring(P(0.03), 0.072, 0.026, ax, { k: 0.006 }); s.limb(add(mouth, mul(ax, -0.1)), P(0.1), 0.036, 0.036, { k: 0.004, cut: true });
      // ivy on the shoulder of the jar
      for (let i = 0; i < 7; i++) { const u = norm([Math.sin(i * 1.1) * 0.7, 0.8, Math.cos(i * 1.9) * 0.7]), b = add(P(0.6 + 0.05 * (i % 3)), mul(u, 0.225)); s.ell(b, [0.055, 0.013, 0.036], { k: 0.01, rz: -u[0] * 60, rx: u[2] * 60 }); }
    }, 0.019);
    const face = { child: true, headScale: 1.3, neck: -0.035, hair: 'none', tone: M, cell: 0.024, k: 0.92 } as const;
    pose(s, boy ? {
      ...face, p: [-0.12, 0.64, 0], up: [0.08, 1, 0.03], front: [0.95, 0, -0.05], girth: 0.8, look: [0.9, 0.12, 0.42],
      handR: [0.36, 0.66, 0.36], elbowR: [-0.2, -1, 0.5], palmR: { palm: [0.1, 1, -0.2], dir: [0.95, 0.15, 0], curl: 0.4 }, handL: [0.42, 1.0, -0.12], elbowL: [0, -0.3, -1], footL: [-0.06, 0.12, -0.08], footR: [-0.1, 0.12, 0.08],
    } : {
      ...face, p: [0.1, 0.62, 0], up: [-0.04, 1, 0], front: [-0.45, 0, 0.9], girth: 0.78, look: [-0.42, -0.42, 0.8],
      handL: [-0.14, 1.0, 0.4], elbowL: [0.7, -1, 0.5], palmL: { palm: [-0.7, 0.1, -0.7], dir: [-0.6, 0.75, 0.1], curl: 0.3, spread: 0.2 }, handR: [-0.3, 1.26, 0.12], elbowR: [-0.4, 0.2, -0.9], palmR: { palm: [0, -1, 0], dir: [0.1, -0.1, 1], curl: 0.4, spread: 0.2 }, footL: [0.16, 0.12, 0.05], footR: [0.02, 0.12, 0.05],
    }, (c) => {
      const H = headOf(c.j);
      s.piece(() => {
        s.ell(H(0, 0.055, -0.035), [0.108, 0.108, 0.128], { k: 0.01 });
        // thick curls of the boy; the girl's hair falls beside her face
        for (let i = 0; i < (boy ? 30 : 16); i++) { const u = ((i * 0.618) % 1) * 2 - 1, t = (boy ? 38 + (i / 30) * 170 : 40 + (i / 16) * 60) * D2R, w = Math.sqrt(1 - u * u * 0.9), p = H(u * 0.122, 0.055 + Math.sin(t) * 0.124 * w, -0.035 + Math.cos(t) * 0.142 * w), g = H(u * 0.138, 0.035 + Math.sin(t + 0.35) * 0.13 * w, -0.035 + Math.cos(t + 0.35) * 0.148 * w); s.tube([p, lerp(p, g, 0.5), add(g, [0.012 * Math.sin(i), 0, 0.012 * Math.cos(i)])], [0.022, 0.032, 0.014], { k: 0.008 }); }
        if (!boy) for (const e of SIDES) for (let i = 0; i < 3; i++) s.tube([H(e * (0.05 + i * 0.02), 0.14 - i * 0.02, 0.06), H(e * (0.1 + i * 0.008), 0.06, 0.07 - i * 0.03), H(e * 0.115, -0.05, 0.05 - i * 0.03), H(e * 0.12, -0.17, 0.05 - i * 0.03)], [0.018, 0.024, 0.024, 0.014], { k: 0.008 });
      }, 0.0105);
      if (!boy) { s.detail(() => drape(s, [[H(-0.115, 0.05, 0.08), H(-0.06, 0.155, 0.075), H(0.06, 0.155, 0.075), H(0.115, 0.05, 0.08)], [H(-0.15, 0.0, 0.02), H(-0.085, 0.19, 0.0), H(0.085, 0.19, 0.0), H(0.15, 0.0, 0.02)], [H(-0.15, -0.08, -0.03), H(-0.08, 0.08, -0.17), H(0.08, 0.08, -0.17), H(0.15, -0.08, -0.03)], [H(-0.17, -0.22, -0.03), H(-0.08, -0.14, -0.18), H(0.08, -0.14, -0.18), H(0.19, -0.22, -0.03)], [H(-0.2, -0.44, 0.0), H(-0.1, -0.4, -0.2), H(0.1, -0.4, -0.2), H(0.27, -0.42, 0.0)]], { folds: 6, amp: 0.014, thick: 0.024, seed: 2, clear: false }), 0.0115); rose(s, H(0.03, 0.18, 0.04), [0, 1, 0.5], 0.035); }
    });
    veil(s, boy ? [
      [[-0.1, 1.2, -0.22], [-0.3, 1.02, -0.06], [-0.24, 0.84, 0.17], [0.04, 0.78, 0.22]],
      [[-0.18, 0.8, -0.26], [-0.33, 0.74, -0.04], [-0.24, 0.66, 0.2], [0.08, 0.64, 0.25]],
      [[-0.2, 0.44, -0.27], [-0.35, 0.42, -0.02], [-0.24, 0.38, 0.23], [0.1, 0.38, 0.27]],
      [[-0.2, 0.09, -0.28], [-0.37, 0.09, 0.0], [-0.25, 0.09, 0.26], [0.13, 0.09, 0.3]],
    ] : [
      [[0.28, 1.0, -0.1], [0.24, 0.98, 0.13], [0.06, 0.92, 0.2], [-0.1, 0.9, 0.14]],
      [[0.29, 0.74, -0.14], [0.24, 0.72, 0.16], [0.05, 0.68, 0.24], [-0.14, 0.66, 0.18]],
      [[0.31, 0.42, -0.16], [0.26, 0.38, 0.19], [0.04, 0.38, 0.27], [-0.16, 0.38, 0.21]],
      [[0.33, 0.09, -0.18], [0.28, 0.09, 0.22], [0.04, 0.09, 0.3], [-0.18, 0.09, 0.24]],
    ], { folds: 8, amp: 0.032, top: 0.55, thick: 0.03, seed: boy ? 3 : 6, drift: boy ? 1.6 : 0.3 }, 0.0165);
    const z = boy ? -1 : 1;
    if (boy) veil(s, [[[-0.32, 0.92, -0.04], [-0.2, 0.84, 0.18], [0.04, 0.74, 0.27], [0.16, 0.66, 0.24]], [[-0.35, 0.74, -0.04], [-0.22, 0.62, 0.22], [0.02, 0.54, 0.31], [0.16, 0.48, 0.27]], [[-0.35, 0.62, -0.02], [-0.26, 0.42, 0.22], [-0.04, 0.36, 0.31], [0.12, 0.36, 0.28]]], { folds: 5, amp: 0.034, top: 0.8, thick: 0.03, seed: 12, drift: 0.6 }, 0.0165);
    veil(s, [[[-0.12 * z, 0.86, 0.22], [-0.3 * z, 0.84, 0.18], [-0.38 * z, 0.92, 0.0]], [[-0.16 * z, 0.54, 0.24], [-0.3 * z, 0.5, 0.2], [-0.37 * z, 0.56, -0.02]], [[-0.2 * z, 0.26, 0.24], [-0.29 * z, 0.18, 0.2], [-0.36 * z, 0.32, -0.04]]], { folds: 5, amp: 0.032, top: 0.7, thick: 0.03, seed: 8 }, 0.0165);
    s.piece(() => s.tube([[boy ? -0.06 : 0.05, 0.08, 0.0], [boy ? -0.08 : 0.06, 0.4, 0], [boy ? -0.1 : 0.08, 0.66, 0.0]], [0.24, 0.2, 0.17], { k: 0.02 }), 0.03);
  });
  s.tone = L;
}

/** round basin with gadroons on a six-sided shaft, standing in the pool */
function bowl(s: Sculpt) {
  const m = '#9a948a', y = 1.32, n = 24;
  s.stack([{ w: 0.95, d: 0.95, h: 0.22, m }, { w: 0.8, d: 0.8, h: 0.12, m }, { w: 0.66, d: 0.66, h: 0.1, m }], 0.0);
  rise(s, (g) => ring2(g, 8), [[0.44, 0.24], [0.52, 0.19], [1.2, 0.165], [1.26, 0.24], [1.32, 0.24]], m);
  s.lathe([[0.2, y], [0.46, y + 0.05], [0.7, y + 0.18], [0.8, y + 0.32], [0.82, y + 0.4], [0.87, y + 0.41], [0.88, y + 0.47], [0.84, y + 0.48], [0.8, y + 0.42]], m, 40);
  onlyNear(s, () => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, P = (r: number, h: number, e: number): V3 => [Math.sin(a + e / r) * r, y + h, Math.cos(a + e / r) * r]; const o = norm([Math.sin(a) * 0.8, -0.6, Math.cos(a) * 0.8]); for (const [r, h, w, l] of [[0.79, 0.27, 0.072, 0.1], [0.66, 0.14, 0.06, 0.11], [0.46, 0.045, 0.042, 0.13]]) boss(s, P(r, h, 0), [Math.cos(a), 0, -Math.sin(a)], norm([Math.sin(a) * 0.6, 0.8, Math.cos(a) * 0.6]), o, [w, l, 0.028], { m, n: 8, front: null }); } });
  s.water(0.81, y + 0.44);
  s.lathe([[0.02, y + 0.4], [0.025, y + 0.6], [0.012, y + 0.66]], '#4a4338', 8);
}

/** tall column with an Ionic capital and covered vase */
function pillar(s: Sculpt) {
  const m = '#cfcac0';
  s.stack([{ w: 1.0, d: 1.0, h: 0.3, m: L }, { w: 0.9, d: 0.9, h: 0.75, m: L }, { w: 1.0, d: 1.0, h: 0.1, m: L }, { w: 0.86, d: 0.86, h: 0.12, m: L }], 0);
  s.lathe([[0.42, 1.27], [0.43, 1.34], [0.36, 1.4], [0.35, 1.46], [0.38, 1.52], [0.33, 1.58], [0.325, 3.2], [0.28, 6.55], [0.32, 6.58], [0.32, 6.64]], m, 28);
  // turned veins of the shaft
  s.at({ pos: [0, 6.64, 0] }, () => {
    s.block([0, 0.13, 0], [0.62, 0.16, 0.56], m); s.block([0, 0.27, 0], [0.76, 0.08, 0.72], m);
    for (const z of SIDES) for (const q of SIDES) scroll(s, [q * 0.33, 0.06, z * 0.3], [q, 0, 0], [0, 1, 0], 0.14, 1, { m, w: 0.045, far: true, front: null });
    for (const q of SIDES) s.at({ pos: [q * 0.33, 0.06, 0], rx: 90 }, () => s.lathe([[0.11, -0.3], [0.08, 0], [0.11, 0.3]], m, 14));
    const v = (o: P2[]) => turned(s, [0, 0.31, 0], o, 28, { m, far: true, front: null });
    s.block([0, 0.36, 0], [0.5, 0.1, 0.5], m);
    v([[0.2, 0.08], [0.22, 0.14], [0.13, 0.2], [0.14, 0.26], [0.25, 0.42], [0.34, 0.72], [0.37, 1.02], [0.33, 1.2], [0.24, 1.3], [0.27, 1.34], [0.27, 1.38], [0.16, 1.46], [0.13, 1.5], [0.05, 1.56], [0.06, 1.62], [0.02, 1.7]]);
    onlyNear(s, () => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, o: V3 = [Math.sin(a), 0, Math.cos(a)]; leaf(s, [o[0] * 0.15, 0.57, o[2] * 0.15], norm([o[0] * 0.5, 1, o[2] * 0.5]), o, 0.42, 0.055, { m, front: null, lift: 0.05 }); } for (const q of SIDES) cable(s, spline([[q * 0.33, 1.5, 0], [q * 0.45, 1.45, 0], [q * 0.44, 1.3, 0], [q * 0.36, 1.22, 0]], 4), 0.022, { m, n: 6, front: null }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rose(s, [Math.sin(a) * 0.35, 1.44, Math.cos(a) * 0.35], [Math.sin(a), 0, Math.cos(a)], 0.055, m); } });
  });
}

/** round-headed slab with a rose in its medallion */
function stele(s: Sculpt) {
  s.reliefScan = true;
  const w = 0.42, y = 1.02, arch = (r: number) => archLine(r, y, 48);
  // The two narrow sunken panels terminate the legs of the arch. Leave
  // their floors in the core and cut sloping reveals in the facing.
  const top = arch(w);
  ribbonWall(s, top.map(([x]) => [x, 0.75]), top, -0.13, 0.13, L);
  s.block([0, 0.375, 0], [2 * w, 0.75, 0.21], L);
  for (const f of [0, 180]) s.at({ ry: f }, () => {
    const face = (x: number, width: number, a: number, b: number) =>
      s.block([x, (a + b) / 2, 0.1175], [width, b - a, 0.025], L);
    face(0, 2 * w, 0, 0.48);
    face(0, 0.5, 0.48, 0.75);
    for (const q of SIDES) {
      face(q * 0.37, 0.1, 0.48, 0.75);
      const x = q * 0.285;
      moulding(s, [[x - 0.035, 0.48], [x + 0.035, 0.48], [x + 0.035, 0.75], [x - 0.035, 0.75], [x - 0.035, 0.48]],
        0.13, [[0, 0], [-0.004, -0.002], [-0.017, -0.025]], { m: L, front: null });
    }
    moulding(s, [[0.36, 0.45], ...arch(0.36), [-0.36, 0.45], [-0.21, 0.45],
      [-0.21, 0.74], [0.21, 0.74], [0.21, 0.45], [0.36, 0.45]], 0.13,
      [[0.011, 0], [0.008, 0.014], [0.004, 0.018], [-0.004, 0.018], [-0.012, 0.01], [-0.024, 0]],
      { m: L, front: null });
    // The photographed medallion is on the front. Keep the reverse.
    if (f === 180) {
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; cable(s, Array.from({ length: 5 }, (_, k): V3 => [Math.cos(a + k * 0.09) * 0.245, y + 0.02 + Math.sin(a + k * 0.09) * 0.245, 0.135]), 0.017, { m: L, n: 5, front: null }); }
      rose(s, [0.02, y + 0.09, 0.135], [0, 0.1, 1], 0.1, L);
      cable(s, spline([[0, y, 0.14], [0.0, y - 0.09, 0.145], [-0.09, y - 0.15, 0.14], [-0.2, y - 0.11, 0.135]], 4), 0.013, { m: L, n: 5, front: null });
      for (const [x, v, u, e] of [[-0.04, 0.02, -1, 0.5], [0.06, 0.0, 1, 0.3], [0.03, -0.07, 1, -0.5], [0.0, -0.1, 0.4, -1]]) leaf(s, [x, y + v, 0.135], norm([u, e, 0]), [0, 0, 1], 0.17, 0.06, { m: L, front: null });
    }
  });
}

/** flower basin with garlands, on its step of the ramp */
function planter(s: Sculpt) {
  s.block([0, 0.24, 0], [0.75, 0.48, 0.75], L); s.block([0, 0.51, 0], [0.82, 0.06, 0.82], L);
  // A continuous rolled lip with a rounded return into the hollow.
  turned(s, [0, 0, 0], [[0.25, 0.54], [0.26, 0.6], [0.2, 0.64], [0.3, 0.74], [0.37, 0.92],
    [0.38, 1.02], [0.448, 1.07], [0.466, 1.09], [0.472, 1.117], [0.468, 1.132],
    [0.451, 1.142], [0.41, 1.142], [0.395, 1.134], [0.38, 1.08]], 72, { m: L, far: true, front: null });
  // Low bedding inside the lip in reference/photos/elisabeth/2.jpg.
  // Dense overlapping crowns, trailing stems at the sunny edge.
  s.lathe([[0.385, 1.09], [0.2, 1.096], [0, 1.10]], '#392b24', 32);
  const green = ['#334328', '#45542d', '#54592e', '#2e4025'];
  for (let i = 0; i < 65; i++) {
    const a = i * 2.39996, r = 0.35 * Math.sqrt(i / 65);
    const root: V3 = [r * Math.sin(a), 1.09, r * Math.cos(a)];
    const height = 0.105 - 0.14 * r + 0.023 * Math.sin(i * 1.9);
    const crown = add(root, [0.021 * Math.sin(a), height, 0.021 * Math.cos(a)]);
    cable(s, [root, crown], 0.004, { m: green[0], n: 4, front: null });
    for (let j = 0; j < 8; j++) {
      const t = a + j * 2.4, rise = 0.32 + 0.08 * j;
      const d: V3 = [Math.sin(t), rise, Math.cos(t)];
      const n = norm([-rise * d[0], 1, -rise * d[2]]);
      leaf(s, lerp(root, crown, 0.16 + j * 0.112), d, n, 0.102 - j * 0.006, 0.033,
        { m: green[(i + j * 3) % 4], front: null, lift: -0.27, far: j === 1 });
    }
    if (i % 5 === 0) continue;
    const normal = norm([Math.sin(1.6 * a), 0.62 + 0.5 * Math.cos(a), Math.cos(a)]);
    const x = norm(cross(normal, [0, 0, 1])), y = cross(normal, x);
    const bud = add(crown, mul(normal, 0.018 + 0.014 * Math.sin(a * 2.7)));
    const m = ['#b87572', '#d5bfaa', '#99565a', '#d7a28c'][i % 4];
    const size = 0.024 + 0.009 * Math.cos(i * 0.7);
    cable(s, [crown, bud], 0.0035, { m: green[2], n: 4, front: null });
    if (i % 4 === 2) {
      boss(s, bud, x, y, normal, [0.009, 0.009, 0.015], { m, n: 6, front: null });
      continue;
    }
    boss(s, bud, x, y, normal, [0.008, 0.008, 0.009], { m: '#b4904c', n: 5, front: null });
    for (let j = 0; j < 5; j++) {
      const t = a + j * TAU / 5;
      const d = add(mul(x, Math.cos(t)), mul(y, Math.sin(t)));
      leaf(s, bud, add(d, mul(normal, 0.46)), normal, size, size * 0.57,
        { m, front: null, lift: -0.25 });
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + Math.sin(i * 1.8) * 0.21, d: V3 = [Math.sin(a), 0, Math.cos(a)];
    const path = spline([[0.31, 1.09], [0.4, 1.176], [0.48, 1.164], [0.5, 1.084 + 0.052 * Math.cos(i * 1.83)]]
      .map(([r, y]) => add(mul(d, r), [0, y, 0])), 3);
    cable(s, path, 0.0035, { m: green[1], n: 4, front: null });
    for (let j = 2; j < path.length; j++) {
      const side = (j % 2 ? 1 : -1) * 0.7;
      const axis = add(mul(d, 0.42), [side * d[2], 0.5 - j * 0.12, -side * d[0]]);
      leaf(s, path[j], axis, norm(add(d, [0, 1, 0])), 0.061 + 0.014 * Math.sin(i + j), 0.022, { m: green[(i + j) % 4], front: null });
    }
  }
  onlyNear(s, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; cable(s, Array.from({ length: 9 }, (_, k): V3 => { const t = k / 8, b = a + (t * TAU) / 4, r = 0.39 - 0.03 * Math.sin(t * Math.PI); return [Math.sin(b) * r, 1.0 - 0.13 * Math.sin(t * Math.PI), Math.cos(b) * r]; }), (t) => 0.014 + 0.022 * Math.sin(t * Math.PI), { m: L, n: 6, front: null, ridge: { n: 4, amp: 0.3, turn: 20 } }); rose(s, [Math.sin(a) * 0.38, 1.0, Math.cos(a) * 0.38], [Math.sin(a), 0, Math.cos(a)], 0.045, L); } });
}

const all = { place: 'Volksgarten', artist: 'Hans Bitterlich, Friedrich Ohmann', year: '1907', photo: 'elisabeth' };
export default works({
  id: 'elisabeth', name: 'Kaiserin-Elisabeth-Denkmal', ...all, ...at(0, 0), clear: 7, build: monument,
  about: 'Empress Elisabeth, called Sisi, sits in marble above her own garden with pool, fountains and flower beds.',
}, {
  id: 'elisabeth-brunnen', name: 'Wandbrunnen im Elisabeth-Garten', ...all, about: 'Two children lean from the corners of the wall, each with a jar from which the water springs.',
  ...at(-13.6, 15, 90), also: [at(13.6, 15, -90)], fixed: true, build: wallFountain,
  jets: [{ from: [1.26, 3.13, 0.6], v: [-0.7, 0.3, 0.5], n: 6 }, { from: [-1.2, 3.0, 0.56], v: [0.7, 0.3, 0.5], n: 6 }],
}, {
  id: 'elisabeth-schale', name: 'Brunnenschale im Elisabeth-Garten', ...all, about: 'One of the two basins that stand in the pool.', ...at(4.55, 15), also: [at(-4.55, 15)], fixed: true, build: bowl,
  jets: [{ from: [0, 1.98, 0], v: [0.05, 2.6, 0.05], n: 8 }],
}, {
  id: 'elisabeth-saeule', name: 'Säule im Elisabeth-Garten', ...all, about: 'One of the two columns with vases at the entrance of the garden.', ...at(8.2, 25.2), also: [at(-8.2, 25.2)], fixed: true, build: pillar,
}, {
  id: 'elisabeth-stele', name: 'Rosenstele im Elisabeth-Garten', ...all, about: 'Marble slab with a rose, Elisabeth\'s favourite flower.', ...at(5.4, 25.4), also: [at(-5.4, 25.4)], fixed: true, build: stele,
}, {
  id: 'elisabeth-blumenschale', name: 'Blumenschale im Elisabeth-Garten', ...all, about: 'One of the flower basins on the steps to the lawn.', ...at(4.9, 26.6), also: [at(-4.9, 26.6), at(4.9, 28), at(-4.9, 28), at(4.9, 29.4), at(-4.9, 29.4)], fixed: true, build: planter,
});
