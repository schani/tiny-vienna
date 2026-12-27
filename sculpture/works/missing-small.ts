import type { V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { human } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter } from '../letters.ts';

/** Kolodko's bronze of Alex DeLarge, 1 unit tall, standing on y = 0 with his back to a wall at z = 0 */
function alex(s: Sculpt) {
  const m = 'bronzeDark';
  const shiny = '#c8a565';
  s.detail(() => {
    const o = { m, k: 0.02 };
    // shoes side by side, turned-up cuffs, legs bound close
    for (const q of [-1, 1]) {
      s.ell([q * 0.066, 0.055, 0.14], [0.064, 0.055, 0.095], { ...o, k: 0.006 });
      s.limb([q * 0.066, 0.13, 0.11], [q * 0.066, 0.25, 0.11], 0.075, 0.09, { ...o, wrinkle: { n: 3, amp: 0.008 } });
      s.ring([q * 0.064, 0.135, 0.112], 0.066, 0.018, [0, 1, 0], { ...o, k: 0.008 });
    }
    s.ell([0, 0.32, 0.115], [0.142, 0.11, 0.108], { ...o, k: 0.05 });
    s.limb([0, 0.34, 0.11], [0, 0.44, 0.11], 0.13, 0.105, { ...o, k: 0.04 });
    // cloth bunched round the hips
    for (const [a, b, c] of [[0.3, 0.25, 0.3], [0.255, 0.215, 0.26], [0.35, 0.31, 0.34]]) s.tube([[-0.135, a, 0.13], [-0.05, b, 0.215], [0.05, b + 0.012, 0.217], [0.135, c, 0.13]], 0.011, { ...o, k: 0.014 });
    // sleeves run down and back, the hands behind him
    for (const q of [-1, 1]) {
      s.ball([q * 0.13, 0.43, 0.1], 0.062, { ...o, k: 0.03 });
      s.limb([q * 0.14, 0.43, 0.095], [q * 0.195, 0.335, 0.075], 0.058, 0.055, { ...o, k: 0.012, wrinkle: { n: 3, amp: 0.006 } });
      s.limb([q * 0.195, 0.335, 0.072], [q * 0.12, 0.29, 0.03], 0.053, 0.042, { ...o, k: 0.012 });
    }
    // bib and braces of the overalls
    s.sheet([[[-0.075, 0.415, 0.218], [0, 0.405, 0.236], [0.075, 0.415, 0.218]], [[-0.088, 0.35, 0.23], [0, 0.345, 0.252], [0.088, 0.35, 0.23]], [[-0.1, 0.29, 0.215], [0, 0.285, 0.24], [0.1, 0.29, 0.215]]], 0.014, { ...o, k: 0.003 });
    s.tube([[-0.092, 0.31, 0.232], [-0.08, 0.41, 0.23], [0, 0.4, 0.248], [0.08, 0.41, 0.23], [0.092, 0.31, 0.232]], 0.0115, { ...o, k: 0.002 });
    for (const q of [-1, 1]) s.tube([[q * 0.07, 0.4, 0.224], [q * 0.085, 0.45, 0.2], [q * 0.09, 0.5, 0.15]], 0.02, { ...o, k: 0.003 });
    // big round head, straight hair hanging either side
    s.ell([0, 0.64, 0.145], [0.2, 0.168, 0.152], { ...o, k: 0.02 });
    for (const q of [-1, 1]) {
      s.tube([[q * 0.17, 0.79, 0.09], [q * 0.215, 0.71, 0.1], [q * 0.232, 0.6, 0.1], [q * 0.228, 0.52, 0.105]], [0.035, 0.045, 0.045, 0.034], { ...o, k: 0.008 });
      for (const d of [-0.026, 0.004, 0.034]) s.tube([[q * 0.195, 0.77, 0.1 + d], [q * 0.252, 0.69, 0.1 + d], [q * 0.27, 0.59, 0.1 + d], [q * 0.262, 0.51, 0.1 + d]], 0.013, { ...o, k: 0.006 });
      // bulging eyes, each a ring round a pupil
      const e: V3 = [q * 0.1, 0.685, 0.268];
      s.ell(e, [0.052, 0.052, 0.03], { ...o, k: 0.006 });
      s.ring([e[0], e[1], e[2] + 0.02], 0.037, 0.0095, [q * 0.25, 0.05, 1], { ...o, k: 0.002 });
      s.ball([e[0], e[1], e[2] + 0.026], 0.013, { ...o, k: 0.002 });
    }
    // lashes round his right eye only
    for (let i = 0; i < 9; i++) { const a = 0.5 + i * 0.5; s.limb([-0.1 + Math.cos(a) * 0.05, 0.685 + Math.sin(a) * 0.05, 0.268], [-0.1 + Math.cos(a) * 0.075, 0.685 + Math.sin(a) * 0.075, 0.25], 0.008, 0.005, { ...o, k: 0.002 }); }
    s.limb([0, 0.645, 0.262], [-0.01, 0.61, 0.335], 0.062, 0.05, { ...o, k: 0.03 });
    s.ell([-0.014, 0.603, 0.362], [0.059, 0.055, 0.058], { m: shiny, k: 0.01 });
    s.tube([[-0.042, 0.527, 0.258], [0, 0.518, 0.275], [0.042, 0.529, 0.258]], 0.011, { ...o, k: 0.004 });
    s.tube([[-0.028, 0.507, 0.25], [0, 0.501, 0.262], [0.028, 0.508, 0.25]], 0.01, { ...o, k: 0.004 });
    // bowler, a little askew, its rim worn bright
    s.at({ pos: [0, 0.795, 0.13], rz: -5, rx: -4 }, () => {
      s.drum([0, -0.006, 0], [0, 0.016, 0], 0.192, { m, k: 0.004 });
      s.ring([0, 0.008, 0], 0.192, 0.0145, [0, 1, 0], { m: '#6f6249', k: 0.003 });
      s.ell([0, 0.075, 0], [0.128, 0.118, 0.128], { m, k: 0.012 });
      s.ring([0, 0.034, 0], 0.127, 0.012, [0, 1, 0], { m, k: 0.004 });
      s.tube(spline([[-0.09, 0.14, 0.06], [-0.03, 0.17, 0.09], [0.04, 0.15, 0.095], [0.09, 0.12, 0.08]], 3), 0.007, { m, k: 0.008 });
    });
  }, 0.0011, 0.06);
}

/** Francis in life size, arms thrown wide, with sun, moon and clouds, wind, dove, water and fire of his canticle about him */
function francis(s: Sculpt, m: string) {
  s.piece(() => {
    const o = { m, k: 0.02 };
    const j = human(s, {
      dress: 'gown', tone: m, girth: 0.84, hair: 'short', beard: 'curly', hem: 0.09, age: 0.35,
      head: { pitch: -46, yaw: 2 }, neck: 0.035, footL: [0.045, 0.07, 0.05], footR: [-0.05, 0.07, 0.02],
      handR: [-0.62, 1.72, 0.12], elbowR: [-0.2, -1, -0.2], palmR: { palm: [0.1, 0.75, 0.6], dir: [-0.8, 0.55, 0.15], curl: 0.2, spread: 0.7 },
      handL: [0.43, 0.93, 0.15], elbowL: [0.6, 0.1, -0.6], palmL: { palm: [-0.2, 0.2, 0.9], dir: [0.55, -0.8, 0.15], curl: 0.35, spread: 0.6 },
    });
    // capelet falling smooth from the neck to the cord
    drape(s, [hoop([0, 1.5, 0], 0.1, 0.09), hoop([0, 1.42, 0], 0.215, 0.13), hoop([0, 1.27, 0.01], 0.225, 0.165), hoop([0, 1.13, 0.01], 0.185, 0.165)], { m, closed: true, folds: 6, amp: 0.012, top: 0.3, thick: 0.03, hem: 0.012, seed: 4 });
    for (const [a, b, c, d] of [[[-0.17, 1.47, 0.1], [-0.15, 1.33, 0.155], [-0.07, 1.22, 0.185], [0.04, 1.17, 0.19]], [[-0.21, 1.47, 0.08], [-0.2, 1.32, 0.13], [-0.13, 1.2, 0.17], [-0.03, 1.145, 0.188]], [[-0.12, 1.48, 0.1], [-0.09, 1.38, 0.165], [-0.01, 1.28, 0.19], [0.08, 1.25, 0.18]]] as V3[][]) s.tube(spline([a, b, c, d], 3), 0.012, { m, k: 0.03 });
    // cowl standing open round head and throat
    const E = j.head;
    const loop = (q: V3[]): V3[] => [...q, ...q.slice(1, -1).reverse().map(([x, y, z]): V3 => [-x, y, z])].map(([x, y, z]): V3 => [E[0] + x, E[1] + y, E[2] + z]);
    const rim = loop([[0, 0.125, -0.045], [0.085, 0.09, -0.03], [0.118, 0, 0], [0.12, -0.09, 0.03], [0.09, -0.17, 0.085], [0, -0.215, 0.135]]);
    drape(s, [rim, loop([[0, 0.12, -0.13], [0.09, 0.08, -0.12], [0.13, -0.01, -0.1], [0.14, -0.11, -0.06], [0.12, -0.2, 0.02], [0, -0.24, 0.1]]), loop([[0, 0.02, -0.185], [0.03, 0, -0.185], [0.05, -0.05, -0.185], [0.06, -0.1, -0.18], [0.05, -0.16, -0.17], [0, -0.2, -0.15]])], { m, closed: true, folds: 4, amp: 0.006, top: 0.6, thick: 0.022, seed: 3, clear: false });
    s.tube(spline([...rim, rim[0]], 3), 0.0145, { m, k: 0.01 });
    s.ell([E[0], E[1] - 0.08, E[2] - 0.165], [0.085, 0.13, 0.03], { m, k: 0.03 });
    // cord, its end hanging
    for (const y of [1.085, 1.105]) s.ring([0, y, 0.005], 0.134, 0.0085, [0, 1, 0], { m, k: 0.004 });
    s.tube([[-0.07, 1.09, 0.135], [-0.08, 0.9, 0.172], [-0.085, 0.62, 0.2]], 0.012, { m, k: 0.004 });
    // wide sleeve of the raised arm: two walls hanging from it, open at the wrist
    const top: V3[] = [[-0.12, 1.5, 0], [-0.3, 1.53, 0.03], [-0.46, 1.62, 0.08], [-0.59, 1.735, 0.115]];
    const low: V3[] = [[-0.13, 1.13, 0.05], [-0.3, 1.17, 0.05], [-0.47, 1.28, 0.08], [-0.6, 1.45, 0.11]];
    for (const q of [-1, 1]) {
      const wall = top.map((a, i): V3[] => {
        const b = low[i];
        const w = q * (0.075 - i * 0.004);
        return [a, [a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2 + 0.005, a[2] + w], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + w], b];
      });
      drape(s, wall[0].map((_, r) => wall.map((c) => c[r])), { m, folds: 3, amp: 0.012, top: 0.2, thick: 0.024, seed: 6 + q, clear: false });
    }
    // sleeve of the lowered arm, its mouth dropping below the wrist
    s.detail(() => {
      s.limb([0.2, 1.42, 0], [0.31, 1.18, 0.03], 0.078, 0.095, { m, k: 0.03 });
      s.limb([0.31, 1.18, 0.03], [0.385, 0.965, 0.09], 0.095, 0.112, { m, k: 0.05, folds: { n: 5, amp: 0.008 } });
      s.tube([[0.24, 1.2, 0.02], [0.27, 1.02, 0.04], [0.315, 0.86, 0.065]], [0.06, 0.06, 0.03], { m, k: 0.06 });
      s.ell([0.425, 0.9, 0.12], [0.085, 0.12, 0.075], { cut: true, k: 0.012, rz: 25 });
    }, 0.0165);
    s.limb(j.elbowL, j.handL, 0.034, 0.028, { m, k: 0.004 });
    // mantle blown back under the raised arm
    drape(s, [
      [[-0.4, 1.36, 0], [-0.3, 1.34, -0.05], [-0.18, 1.4, -0.11], [0, 1.45, -0.13], [0.14, 1.43, -0.11]],
      [[-0.42, 1.08, -0.04], [-0.33, 1.05, -0.12], [-0.2, 1.05, -0.19], [-0.04, 1.08, -0.2], [0.1, 1.1, -0.17]],
      [[-0.5, 0.78, -0.03], [-0.4, 0.74, -0.15], [-0.25, 0.74, -0.22], [-0.08, 0.77, -0.24], [0.08, 0.8, -0.2]],
      [[-0.6, 0.5, 0], [-0.46, 0.42, -0.12], [-0.3, 0.44, -0.22], [-0.13, 0.46, -0.26], [0.04, 0.5, -0.22]],
    ], { m, folds: 7, amp: 0.035, top: 0.3, thick: 0.028, hem: 0.03, seed: 9 });
    // the gust that carries it: a band curling up from the ground
    s.tube(spline([[-0.33, 0.02, 0.03], [-0.42, 0.16, 0], [-0.475, 0.36, -0.02], [-0.45, 0.56, -0.02], [-0.4, 0.72, -0.02]], 4), 0.062, { m, k: 0.03, squash: [[0.2, 0, 1], 0.5] });
    s.tube(spline([[-0.3, 0.02, 0.06], [-0.385, 0.18, 0.035], [-0.43, 0.37, 0.018], [-0.41, 0.55, 0.015]], 4), 0.014, { m, k: 0.012 });
    // crescent moon between two banks of cloud
    const C: V3 = [-0.45, 0.87, 0.03];
    const arc = Array.from({ length: 11 }, (_, i): V3 => { const a = 1.25 + (i / 10) * 3.9; return [C[0] + Math.cos(a) * 0.105, C[1] + Math.sin(a) * 0.135, C[2] + 0.02 * Math.cos(a)]; });
    s.tube(arc, arc.map((_, i) => 0.005 + 0.043 * Math.sin((i / 10) * Math.PI)), { m, k: 0.004, squash: [[0, 0, 1], 0.5] });
    for (const [x, y, w] of [[-0.33, 0.985, 0.1], [-0.45, 0.65, 0.085]]) for (let i = 0; i < 5; i++) s.ell([x + (i - 2) * w * 0.42, y + 0.012 * Math.sin(i * 2.3), 0.005 + 0.012 * Math.cos(i * 1.9)], [0.04, 0.023, 0.03], { m, k: 0.008 });
    // sun on his left shoulder
    s.detail(() => {
      const S: V3 = [0.255, 1.35, 0.13];
      s.ell(S, [0.085, 0.1, 0.045], { m, k: 0.01, ry: 25 });
      for (const [x, y, z] of [[-0.06, 0.22, 0.05], [-0.01, 0.25, 0.09], [0.12, 0.14, 0.09], [0.13, 0.1, 0.02], [0.14, 0.06, 0.12], [0.19, 0.02, 0.06], [0.21, -0.1, 0.1], [0.19, -0.18, 0.05], [0.1, -0.23, 0.11], [-0.05, -0.2, 0.09], [-0.06, -0.13, 0.13], [0.05, 0, 0.2]] as V3[]) s.limb([S[0] + x * 0.12, S[1] + y * 0.2, S[2] + 0.015], [S[0] + x * 1.12, S[1] + y * 1.12, S[2] + z], 0.032, 0.004, { m, k: 0.004 });
    }, 0.008, 0.5);
    // dove against his left thigh
    s.detail(() => s.at({ pos: [0.1, 0.8, 0.185], rz: -18, scale: 1.08 }, () => {
      s.ell([0, 0, 0.01], [0.066, 0.032, 0.034], { ...o, k: 0.012, rz: 8 });
      s.ball([0.066, 0.022, 0.022], 0.02, { ...o, k: 0.014 });
      s.limb([0.08, 0.022, 0.026], [0.102, 0.016, 0.028], 0.007, 0.003, { ...o, k: 0.004 });
      s.sheet([[[-0.04, 0.012, 0.01], [-0.04, -0.014, 0.01]], [[-0.13, 0.026, 0], [-0.135, -0.03, 0]]], 0.012, { ...o, k: 0.01 });
      // one wing raised against the robe, the other half folded
      s.sheet([[[0.045, 0.012, 0], [0.01, 0.015, 0], [-0.035, 0.012, 0]], [[0.05, 0.08, -0.004], [0.0, 0.085, -0.004], [-0.055, 0.07, -0.004]], [[0.01, 0.17, -0.012], [-0.025, 0.155, -0.012], [-0.06, 0.12, -0.012]]], 0.014, { ...o, k: 0.01 });
      s.sheet([[[0.035, 0, 0.04], [0, -0.01, 0.042], [-0.03, -0.01, 0.036]], [[0.01, -0.055, 0.03], [-0.04, -0.06, 0.028], [-0.08, -0.045, 0.02]]], 0.014, { ...o, k: 0.01 });
    }), 0.007, 0.4);
    // water breaking round his feet, tongues of fire on his left
    s.ell([0, 0.0, 0.02], [0.35, 0.085, 0.25], { m, k: 0.03 });
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.2832 + 0.2;
      const [x, z] = [Math.cos(a) * (0.29 + 0.04 * Math.sin(i * 2.6)), 0.03 + Math.sin(a) * (0.21 + 0.03 * Math.cos(i * 1.9))];
      const h = 0.085 + 0.055 * Math.abs(Math.sin(i * 1.7));
      s.tube(spline([[x * 0.72 + 0.05 * Math.sin(a), 0.02, z * 0.72], [x * 0.92, h + 0.02, z * 0.92], [x * 1.1, h, z * 1.12], [x * 1.13, h * 0.45, z * 1.16], [x * 0.98, h * 0.4, z * 1.02]], 3), 0.024, { m, k: 0.01 });
    }
    for (let i = 0; i < 9; i++) {
      const [x, z] = [0.2 + 0.05 * (i % 3), 0.19 - 0.07 * Math.floor(i / 3)];
      const h = [0.24, 0.32, 0.17, 0.2, 0.37, 0.25, 0.17, 0.27, 0.2][i];
      s.tube(spline([[x, 0.02, z], [x + 0.035, h * 0.4, z + 0.012], [x - 0.012, h * 0.72, z + 0.02], [x + 0.022, h + 0.03, z + 0.008]], 3), [0.03, 0.029, 0.027, 0.025, 0.023, 0.02, 0.016, 0.012, 0.008, 0.004], { m, k: 0.007, squash: [[0.3, 0, 1], 0.6] });
    }
  }, 0.0165);
}

/** laughing satyr as a keystone, 1 unit tall from curls to beard, centred on the eyes, looking to +Z */
function satyr(s: Sculpt, m: string) {
  const o = { m, k: 0.03 };
  s.ell([0, 0, -0.02], [0.27, 0.36, 0.24], o);
  s.ell([0, -0.17, 0.1], [0.2, 0.18, 0.16], { m, k: 0.06 });
  for (const q of [-1, 1]) {
    s.ell([q * 0.09, 0.085, 0.2], [0.105, 0.04, 0.05], { ...o, rz: q * 14 });
    s.ell([q * 0.095, 0.01, 0.225], [0.05, 0.032, 0.03], { m, k: 0.05, cut: true });
    s.ball([q * 0.095, 0.008, 0.188], 0.034, { m, k: 0.004 });
    s.tube([[q * 0.15, 0.03, 0.2], [q * 0.095, 0.047, 0.232], [q * 0.045, 0.012, 0.225]], 0.011, { m, k: 0.006 });
    s.ell([q * 0.13, -0.1, 0.2], [0.07, 0.06, 0.055], { m, k: 0.03 });
    s.tube([[q * 0.05, -0.06, 0.265], [q * 0.12, -0.14, 0.235], [q * 0.145, -0.22, 0.19]], 0.014, { m, k: 0.012, cut: true });
    // pointed ears and stub horns in the curls
    s.limb([q * 0.25, 0.02, 0.02], [q * 0.37, 0.12, 0.04], 0.06, 0.015, { ...o, squash: [[0, 0, 1], 0.6] });
    s.limb([q * 0.12, 0.27, 0.16], [q * 0.17, 0.37, 0.18], 0.045, 0.02, { m, k: 0.01 });
    s.tube(spline([[q * 0.01, -0.13, 0.295], [q * 0.08, -0.155, 0.285], [q * 0.15, -0.13, 0.24], [q * 0.19, -0.18, 0.2]], 3), [0.024, 0.028, 0.028, 0.026, 0.025, 0.024, 0.022, 0.02, 0.016, 0.01], { m, k: 0.01 });
  }
  s.limb([0, 0.07, 0.225], [0, -0.05, 0.31], 0.034, 0.05, { m, k: 0.03 });
  for (const q of [-1, 1]) s.ball([q * 0.045, -0.06, 0.27], 0.032, { m, k: 0.015 });
  s.ell([0, -0.195, 0.27], [0.085, 0.028, 0.05], { m, k: 0.01, cut: true });
  s.tube([[-0.08, -0.215, 0.24], [0, -0.24, 0.27], [0.08, -0.215, 0.24]], 0.02, { m, k: 0.008 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 25) * Math.PI;
    const r = 1 + 0.09 * Math.sin(i * 2.4);
    s.ball([Math.cos(a) * 0.27 * r, 0.12 + Math.sin(a) * 0.25 * r, 0.09 + 0.06 * Math.cos(i * 1.7)], 0.056, { m, k: 0.008 });
    if (i < 13) s.ball([(i - 6) * 0.038, 0.33 + 0.03 * Math.sin(i * 2), 0.18 + 0.02 * Math.cos(i * 3)], 0.047, { m, k: 0.008 });
  }
  // beard in long wavy strands
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) / 5;
    const e = 1 - 0.45 * x * x;
    s.tube(spline([[x * 0.21, -0.17 - 0.06 * (1 - x * x), 0.2 - 0.09 * x * x], [x * 0.2 + 0.018 * Math.sin(i * 2), -0.36 * e - 0.03, 0.2 - 0.08 * x * x], [x * 0.13 - 0.018 * Math.sin(i * 2), -0.52 * e, 0.15 - 0.05 * x * x], [x * 0.1, -0.66 * e, 0.09]], 3), [0.036, 0.04, 0.042, 0.042, 0.04, 0.038, 0.034, 0.028, 0.02, 0.01], { m, k: 0.007 });
  }
}

/** scallop on a wall, hinge down, fan up, radius 1 */
function scallop(s: Sculpt, m: string) {
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) / 4) * 1.15;
    const L = 1 - 0.06 * Math.abs(i - 4) * 0.6;
    s.tube([[0, 0.02, 0.06], [Math.sin(a) * L * 0.55, Math.cos(a) * L * 0.55, 0.3], [Math.sin(a) * L, Math.cos(a) * L, 0.1]], [0.05, 0.115, 0.15], { m, k: 0.02 });
  }
  s.limb([-0.22, 0.02, 0.05], [0.22, 0.02, 0.05], 0.09, 0.09, { m, k: 0.03 });
}

/** black basin of the two Rotenturmstraße fountains: drum on a recessed foot, round step of curved slabs */
function jetBasin(s: Sculpt) {
  const m = '#2b2c2e';
  const ring = (r0: number, r1: number, y0: number, y1: number, n: number, off: number, c: (i: number) => string) => {
    for (let i = 0; i < n; i++) {
      const arc = (r: number) => Array.from({ length: 7 }, (_, k): [number, number] => { const a = ((i + off + 0.004 + (k / 6) * 0.992) / n) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; });
      const o = [...arc(r1), ...arc(r0).reverse()];
      s.frustum(o, o, y0, y1, c(i));
    }
  };
  s.lathe([[2.08, -0.1], [2.08, 0.115], [0, 0.115]], '#1d1e20', 72);
  ring(1.62, 2.1, -0.1, 0.13, 8, 0, (i) => ['#3a3b3d', '#404143', '#363739'][i % 3]);
  ring(1.0, 1.6, 0, 0.13, 8, 0.5, (i) => ['#37383a', '#3d3e40'][i % 2]);
  s.lathe([[1.03, 0.12], [1.03, 0.24]], '#1f2022', 72);
  s.lathe([[1.03, 0.24], [1.13, 0.27], [1.155, 0.31], [1.155, 0.35], [1.09, 0.71], [1.075, 0.725]], m, 72);
  s.lathe([[1.075, 0.725], [0.94, 0.725]], '#4b4c4e', 72);
  s.lathe([[0.94, 0.725], [0.92, 0.7], [0.9, 0.4]], '#232426', 72);
  s.water(0.93, 0.6);
  s.lathe([[0.035, 0.58], [0.035, 0.66], [0.018, 0.68], [0, 0.68]], 'bronzeDark', 12);
}
const ROTENTURM_JETS = [
  { from: [0, 0.68, 0] as V3, v: [0, 5.6, 0] as V3, n: 40 },
  ...Array.from({ length: 6 }, (_, i) => ({ from: [0, 0.68, 0] as V3, v: [Math.sin(i * 1.047) * 0.3, 5.1, Math.cos(i * 1.047) * 0.3] as V3, n: 12 })),
];

/** top face of a level of the stepped X: convex tiles of one quarter, x right, z to the front */
type Tile = Array<[number, number]>;
const LEVELS: Tile[][] = [
  [[[0, 0], [2.34, 0], [3.1, 1.3], [3.55, 1.6], [0, 1.6]], [[0, 1.6], [4.45, 1.6], [4.45, 4.95], [0, 4.95]]],
  [[[0, 0], [1.65, 0], [2.77, 1.9], [3.22, 2.2], [0, 2.2]], [[0, 2.2], [3.85, 2.2], [3.85, 3.95], [0, 3.95]], [[0, 3.95], [3.85, 3.95], [3.85, 4.35], [0.2, 4.35]]],
  [[[0, 0], [0.95, 0], [2.42, 2.5], [2.87, 2.8], [1.06, 2.8], [0, 1]], [[0.72, 2.8], [3.25, 2.8], [3.25, 3.75], [0.72, 3.75]], [[1.06, 2.8], [0.88, 2.5], [0.84, 2.8]]],
];

export default works(
  {
    id: 'papstkreuz',
    name: 'Papal Cross',
    place: 'Heldenplatz, beside the Burgtor',
    artist: 'Gustav Peichl',
    year: '1983',
    about: 'Put up for the vespers John Paul II held on the square on 10 September 1983. The cross, a bundle of dark metal bars on a stone drum, rises from a round sunk into the paving.',
    x: -506.1,
    z: 79.1,
    y: 0.045,
    facing: 138,
    photo: 'papstkreuz',
    clear: 3,
    build: (s) => {
      // round of three steps leading down into the pit cut by scripts/ramps.py
      const stone = ['#d2c6ad', '#c8bba1', '#d8cdb6'];
      const step = 0.075;
      const ring = (r0: number, r1: number, r2: number, y: number, n: number, shift: number) => {
        for (let i = 0; i < n; i++) {
          const sect = (R: number, r: number): Array<[number, number]> => {
            const [a, b] = [i + shift, i + shift + 1].map((q) => (q / n) * Math.PI * 2);
            const arc = (q: number, back: boolean) => [0, 1, 2, 3].map((k): [number, number] => { const t = back ? b - ((b - a) * k) / 3 : a + ((b - a) * k) / 3; return [Math.sin(t) * q, Math.cos(t) * q]; });
            return [...arc(r, false), ...arc(R, true)];
          };
          s.frustum(sect(r1, r0), sect(r2, r0), -0.06, y - 0.012, stone[1]);
          s.frustum(sect(r2, r0), sect(r2 - 0.01, r0 + 0.01), y - 0.012, y, stone[(i * 2 + n) % 3]);
        }
      };
      ring(2.42, 2.82, 2.74, step * 3, 14, 0);
      ring(2.12, 2.43, 2.43, step * 2, 14, 0.4);
      ring(1.82, 2.13, 2.13, step, 12, 0.2);
      ring(0.95, 1.83, 1.83, 0.012, 12, 0.5);
      ring(0.4, 0.94, 0.94, 0.012, 8, 0);
      // bronze foot and granite drum with the inscription round it
      const B = '#4c6051';
      s.stack([0.5, 0.435, 0.37].map((r) => ({ r, n: 96, h: 0.095, m: B })), 0);
      const y0 = s.stack([{ r: 0.325, n: 96, h: 0.05, m: B }, { r: 0.285, n: 96, h: 1.13, m: 'graniteGrey' }, { r: 0.3, n: 96, h: 0.09, m: B }], 0.285);
      ['IM KREUZ IST HOFFNUNG - JOHANNES PAUL II', 'ÖSTERREICHISCHER KATHOLIKENTAG 1983', 'KOMM SCHÖPFER GEIST - JOHANNES PAUL II', '3. PASTORALBESUCH ÖSTERREICH 1998', 'CHRISTUS HOFFNUNG EUROPAS', 'MITTELEUROPÄISCHER KATHOLIKENTAG 2004'].forEach((l, i) =>
        letter(s, l, [0, 1.3 - i * 0.1 - (i >> 1) * 0.05, 0.2865], 0.052, -l.length * 0.0425, '#4b4a44', { face: 'sans', track: 0.06, bend: 0.2865 })
      );
      // four bars to each beam, a slit between them
      const m = '#3a3f3b';
      const top = 9.4;
      const arm = 7.15;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          s.block([a * 0.077, (y0 + top) / 2, b * 0.077], [0.13, top - y0, 0.13], m);
          s.block([0, arm + a * 0.077, b * 0.077], [2.55, 0.126, 0.126], m);
          // braces under the arms
          s.block([a * 0.36, arm - 0.4, b * 0.083], [0.055, 0.82, 0.055], m, { rz: -a * 45 });
        }
      for (let y = y0 + 0.9; y < arm - 0.6; y += 1.15) s.block([0, y, 0], [0.13, 0.05, 0.13], m);
      for (const q of [-1, 1]) s.block([q * 0.75, arm, 0], [0.05, 0.13, 0.13], m);
      s.stack([{ w: 0.36, h: 0.05, m: B }], y0);
    },
  },
  {
    id: 'vier-elemente',
    name: 'Earth Water Fire Air',
    place: 'Minoritenplatz, corner of Bruno-Kreisky-Gasse',
    artist: 'Helmut Margreiter',
    year: '1994',
    about: 'Two slender columns, one of black and golden stone ending in a horn, one of steel, blue marble and layered glass, on a slate disc crossed by a river. Made for the Graben, moved here in 2009 or 2010.',
    x: -417.5,
    z: -322,
    y: 0.32,
    facing: 340,
    photo: 'vier-elemente',
    build: (s) => {
      type P2 = [number, number];
      const blue: P2 = [0.97, -1.1];
      const dir: P2 = [0.6614, -0.75];
      /** slice of a round shaft, cut off where it reaches less than f along dir (or more, with side -1) */
      const slice = (c: P2, r: number, y0: number, y1: number, m: string, f = -9, side = 1, r2 = r, c2 = c) => {
        const o = (q: number, k: P2) => Array.from({ length: 22 }, (_, i): P2 => {
          const a = (i / 22) * Math.PI * 2;
          const [x, z] = [Math.cos(a) * q, Math.sin(a) * q];
          const u = (x * dir[0] + z * dir[1]) * side;
          if (u >= f) return [k[0] + x, k[1] + z];
          // on the cut: no further out than the chord reaches
          const g = Math.min(q, f);
          const h = Math.sqrt(Math.max(0, q * q - g * g));
          const v = Math.max(-h, Math.min(h, z * dir[0] - x * dir[1]));
          return [k[0] + g * side * dir[0] - v * dir[1], k[1] + g * side * dir[1] + v * dir[0]];
        });
        s.frustum(o(r, c), o(r2, c2), y0, y1, m);
      };
      // slate disc, rings of light metal and radial joints
      s.stack([{ r: 1.72, n: 48, h: 0.1, m: '#55585a' }], -0.06);
      for (const r of [1.6, 1.1, 0.56])
        for (let i = 0; i < 48; i++) {
          const [a, b] = [i, i + 1].map((q) => (q / 48) * Math.PI * 2);
          const o = [[a, r], [b, r], [b, r - 0.022], [a, r - 0.022]].map(([q, w]): P2 => [Math.sin(q) * w, Math.cos(q) * w]);
          s.frustum(o, o, 0.03, 0.044, '#b9b8b0');
        }
      for (let i = 0; i < 12; i++) s.at({ ry: i * 30 + 8 }, () => s.block([0, 0.0385, 1.13], [0.008, 0.006, 1.1], '#3c3f41'));
      // the river let into it
      const run = spline([[-0.95, 0, -1.33], [-0.74, 0, -0.62], [-0.7, 0, -0.1], [-0.42, 0, 0.46], [-0.08, 0, 0.74], [0.12, 0, 1.12], [0.3, 0, 1.61]], 5);
      for (let i = 1; i < run.length; i++) {
        const w = (k: number) => 0.13 + 0.05 * Math.sin(k * 0.9);
        const side = (k: number): [P2, P2] => {
          const [a, b] = [run[Math.max(0, k - 1)], run[Math.min(run.length - 1, k + 1)]];
          const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
          const n: P2 = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
          return [[run[k][0] + n[0] * w(k), run[k][2] + n[1] * w(k)], [run[k][0] - n[0] * w(k), run[k][2] - n[1] * w(k)]];
        };
        const [A, B] = [side(i - 1), side(i)];
        const o = [A[0], B[0], B[1], A[1]];
        s.frustum(o, o, 0.03, 0.047, ['#7f9fc0', '#93aeca', '#6f91b6', '#cfd3cf'][((i * 3) % 7) % 4]);
      }
      // earth and fire: black stone, a golden band, a horn bending toward its neighbour
      const O: P2 = [0, 0];
      const R = 0.178;
      slice(O, R, 0.04, 3.7, '#2b2b2d');
      slice(O, R + 0.002, 0.04, 0.09, '#6e7072');
      const lean = (y: number): P2 => { const u = Math.max(0, (y - 3.6) / 2.9) ** 1.6 * 0.34; return [dir[0] * u, dir[1] * u]; };
      const rad = (y: number) => { const u = Math.max(0, (y - 3.6) / 2.9); return Math.max(0.004, R * (1 - 0.1 * u - 0.9 * u ** 3.4)); };
      const n = 34;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map((k) => 3.7 + (2.8 * k) / n);
        slice(lean(a), rad(a), a, b, a < 3.93 ? '#2f2f30' : a < 4.72 ? '#a3894c' : a < 5.1 ? '#8a8883' : '#73716d', -9, 1, rad(b), lean(b));
      }
      // slanting joints of the band
      for (let i = 0; i < 9; i++) {
        slice(lean(3.85), R + 0.002, 3.78 + i * 0.022, 3.802 + i * 0.022, '#a3894c', R - (i / 8) * 2 * R, -1);
        slice(lean(4.82), rad(4.75) + 0.002, 4.74 + i * 0.02, 4.76 + i * 0.02, '#a3894c', -R + (i / 8) * 2 * R);
        slice(lean(5.2), rad(5.16) + 0.002, 5.1 + i * 0.024, 5.124 + i * 0.024, '#8a8883', -R + (i / 8) * 2 * R, -1);
      }
      s.nearOnly(() => {
        for (let i = 0; i < 60; i++) {
          const y = 3.98 + 0.72 * (0.5 + 0.5 * Math.sin(i * i * 2.9 + i));
          const [x, z] = lean(y);
          s.at({ pos: [x, y, z], ry: i * i * 97 }, () => s.block([0, 0, rad(y) - 0.0045], [0.045, 0.03 + 0.02 * Math.sin(i), 0.008], i % 3 ? '#b89c5b' : '#85703f', { rz: i * 40 }));
        }
      });
      // water and air: steel shoe, blue-veined marble, sheets of green glass
      const r = 0.168;
      slice(blue, r - 0.004, 0.04, 4.05, '#a9b6c4');
      slice(blue, r, 0.02, 0.5, '#a4a8a8');
      for (let i = 0; i < 12; i++) slice(blue, r, 0.5 + i * 0.022, 0.522 + i * 0.022, '#a4a8a8', -r + (i / 11) * 2 * r);
      s.nearOnly(() => {
        for (let i = 0; i < 40; i++) {
          const a = i * 2.4;
          const y = 0.85 + ((i * 0.618) % 1) * 3;
          s.at({ pos: [blue[0], y, blue[1]], ry: (a * 180) / Math.PI }, () => s.block([0, 0, r - 0.0065], [0.11, 0.02 + 0.014 * Math.sin(i), 0.01], i % 3 ? '#95a5b8' : '#bac5cf', { rz: 28 + 12 * Math.sin(i * 2) }));
        }
      });
      const H = 6.1;
      for (let i = 0; i < 34; i++) {
        const y = 4.05 + i * 0.0603;
        const u = Math.max(0, (y - (H - 0.26)) / 0.26);
        const f = u ? -r + 2 * r * u : -9;
        if (u < 1) {
          slice(blue, r + 0.004, y, y + 0.044, i % 8 === 5 ? '#3f7568' : ['#86b3a5', '#7aa899', '#a9c4a8'][(i * i) % 3], f);
          slice(blue, r - 0.012, y + 0.044, y + 0.0603, '#5b877b', f);
        }
      }
      for (let i = 0; i < 8; i++) slice(blue, r - 0.002, 4.05 + i * 0.03, 4.08 + i * 0.03, '#a9b6c4', -r + (i / 7) * 2 * r);
    },
  },
  {
    id: 'deserteursdenkmal',
    name: 'Memorial for the Victims of Nazi Military Justice',
    place: 'Ballhausplatz',
    artist: 'Olaf Nicolai',
    year: '2014',
    about: 'A lying X in three steps of blue-tinted concrete. Read from above, steel letters say “alone” once, at the crossing, and “all” thirty-two times around it.',
    x: -493.2,
    z: -219.5,
    facing: 142,
    photo: 'deserteursdenkmal',
    build: (s) => {
      const h = 1.67 / 3;
      const side = '#848b8f';
      const top = '#8d9dab';
      LEVELS.forEach((tiles, i) => {
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            for (const t of tiles) {
              const o = t.map(([x, z]): [number, number] => [x * sx, z * sz]);
              s.frustum(o, o, i ? i * h : -0.04, (i + 1) * h - 0.012, side);
              s.frustum(o, o, (i + 1) * h - 0.012, (i + 1) * h, top);
            }
      });
      // clouds in the washed-out blue
      const y = 3 * h;
      const cloud = (cx: number, cz: number, r: number, y0: number, seed: number) => {
        const o = Array.from({ length: 11 }, (_, i): [number, number] => {
          const a = (i / 11) * Math.PI * 2;
          const q = r * (0.72 + 0.28 * Math.sin(a * 2 + seed) + 0.16 * Math.sin(a * 3 - seed * 2.1));
          return [cx + Math.cos(a) * q * 1.25, cz + Math.sin(a) * q];
        });
        s.frustum(o, o, y0 - 0.01, y0 + 0.003, seed % 2 < 1 ? '#76899a' : '#9babb7', true);
      };
      s.nearOnly(() => {
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            for (let i = 0; i < 4; i++) cloud(sx * (0.35 + i * 0.52), sz * (0.45 + i * 0.86), 0.27 + 0.08 * Math.sin(i * 5 + sx + sz * 2), y, i * 1.3 + sx * 0.7 + sz * 2.4 + 4);
        for (const [x, z, sd] of [[2.2, 3.4, 1.2], [-2.3, 3.3, 2.7], [2.4, -3.3, 3.3], [-2.2, -3.35, 4.6]]) cloud(x, z, 0.3, y, sd);
      });
      const steel = '#c9ccca';
      const word = (w: string, x: number, z: number, f: number) => s.at({ pos: [x, y + 0.002, z], rx: -90 }, () => letter(s, w, [0, 0, 0], f, undefined, steel, { face: 'sans', depth: 0.018 }));
      word('alone', 0, 0, 0.19);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 1; i < 9; i++) word('all', sx * (0.2 + 0.235 * i), sz * 0.405 * i, 0.175);
    },
  },
  {
    id: 'francesco-minoriten',
    name: 'San Francesco d’Assisi',
    place: 'Minoritenplatz, beside the Minoritenkirche',
    artist: 'Unknown',
    year: 'Date unknown',
    about: 'Bronze of Saint Francis with his arms flung wide, among the creatures his canticle praises: sun, moon and clouds, wind, water and fire.',
    x: -462.7,
    z: -403.5,
    facing: 23,
    photo: 'francesco-minoriten',
    build: (s) => {
      s.nearTris = 58000;
      const g = 'conglomerate';
      s.block([0, 0.12, 0], [1.1, 0.28, 0.92], g);
      s.stack([{ w: 0.87, d: 0.72, h: 0.42, m: g }], 0.26);
      s.block([0.02, 0.705, 0], [0.76, 0.05, 0.6], '#434b48');
      s.block([0, 0.47, 0.365], [0.32, 0.2, 0.014], '#34393a');
      for (const x of [-0.16, 0.16]) s.at({ pos: [x, 0.47, 0.368] }, () => s.lathe([[0, -0.112], [0.017, -0.112], [0.015, 0], [0.017, 0.112], [0, 0.112]], '#5b4d3f', 8));
      inscribe(s, [['San Francesco', 0.032, 0.514, 0.24], ["D' Assisi", 0.032, 0.457, 0.16], ['1182 - 1226', 0.02, 0.411, 0.126]], 0.3735, '#14181a', { face: 'textura' });
      s.at({ pos: [0.02, 0.735, -0.02], scale: 1.06 }, () => francis(s, '#5f6d6c'));
    },
  },
  {
    id: 'palmenhaus-brunnen',
    name: 'Shell Fountain',
    place: 'Burggarten, foot of the Palm House terrace',
    artist: 'Unknown',
    year: 'Date unknown',
    about: 'Wall fountain under the terrace balcony: a laughing satyr with a garland of fruit, scallops between the arch stones and a gadrooned basin over a half-round pool.',
    x: -252.22,
    z: 127.88,
    facing: 231.21,
    photo: 'palmenhaus-brunnen',
    jets: Array.from({ length: 11 }, (_, i) => { const a = Math.PI * ((i + 1.5) / 13); return { from: [Math.cos(a) * 1.6, 0.86, 0.2 + Math.sin(a) * 1.03] as V3, v: [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12] as V3, n: 5 }; }),
    build: (s) => {
      s.nearTris = 78000;
      const stone = '#a99d80';
      const rough = '#9c8f72';
      const pale = '#d6cfbf';
      const gran = '#a3a29c';
      const top = 2.88;
      const R = 1.17;
      const spring = 1.2;
      // wall round the arch, cut into its opening
      const N = 20;
      for (let i = 0; i < N; i++) {
        const [a, b] = [i, i + 1].map((q) => Math.PI * (q / N));
        const o: Array<[number, number]> = [[Math.cos(a) * R, spring + Math.sin(a) * R], [Math.cos(b) * R, spring + Math.sin(b) * R], [Math.cos(b) * R, top], [Math.cos(a) * R, top]];
        s.at({ rx: -90 }, () => s.frustum(o, o, -0.12, 0.62, stone));
      }
      for (const q of [-1, 1]) s.block([q * 1.41, 1.44, -0.25], [0.48, 2.88, 0.74], stone);
      s.block([0, 1.45, -0.72], [6.1, 2.86, 0.28], '#8d7c60');
      // fan of slabs at the back of the niche
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 5 + r * 2; i++) {
          const n = 5 + r * 2;
          const [a, b] = [i + 0.03, i + 0.97].map((q) => Math.PI * (q / n));
          const [r0, r1] = r ? [0.66, 1.16] : [0.08, 0.63];
          const o = [[a, r0], [(a + b) / 2, r0], [b, r0], [b, r1], [(a + b) / 2, r1], [a, r1]].map(([t, q]): [number, number] => [Math.cos(t) * q, spring + Math.sin(t) * q]);
          s.at({ rx: -90 }, () => s.frustum(o, o, 0.55, 0.6, ['#8f7e62', '#857458', '#9a8a6c'][(i * 2 + r) % 3]));
        }
      // arch stones: long wedges, and short ones that carry the scallops
      for (let i = 0; i < 13; i++) {
        const long = i % 2 === 1 || i === 6;
        const [a, b] = [i + 0.04, i + 0.96].map((q) => Math.PI * (q / 13));
        const r1 = long ? 1.68 : 1.42;
        const o = [[a, R - 0.01], [(a + b) / 2, R - 0.01], [b, R - 0.01], [b, r1], [a, r1]].map(([t, q]): [number, number] => [Math.max(-1.63, Math.min(1.63, Math.cos(t) * q)), Math.min(top - 0.02, spring + Math.sin(t) * q)]);
        s.at({ rx: -90 }, () => s.frustum(o, o, long ? -0.19 : -0.15, 0.2, i % 3 ? stone : '#a99676'));
      }
      s.piece(() => {
        for (const i of [0, 2, 4, 8, 10, 12]) {
          const a = Math.PI * ((i + 0.5) / 13);
          s.at({ pos: [Math.cos(a) * 1.21, spring + Math.sin(a) * 1.21, 0.165], rz: (a * 180) / Math.PI - 90, scale: 0.2 }, () => scallop(s, '#a89677'));
        }
      }, 0.013);
      // rusticated piers on granite feet
      for (const q of [-1, 1]) {
        s.block([q * 2.33, 0.3, -0.18], [1.5, 0.66, 1.0], gran);
        s.stack([{ w: 1.5, d: 1, w2: 1.4, d2: 0.9, h: 0.07, m: gran }], 0.63, q * 2.33, -0.18);
        s.block([q * 2.33, 1.78, -0.25], [1.32, 2.2, 0.98], stone);
        for (let i = 0; i < 4; i++) {
          const y = 0.94 + i * 0.555;
          s.block([q * 2.33, y, -0.22], [1.4, 0.27, 1.02], rough);
          s.nearOnly(() => { for (let k = 0; k < 15; k++) s.block([q * 2.33 - 0.65 + k * 0.093, y - 0.05 + 0.035 * Math.sin(k * 2.3 + i), 0.29], [0.045, 0.13 + 0.05 * Math.sin(k * 1.7 + i * 2), 0.02], '#a89b7d'); });
        }
      }
      // garland, its ends hanging, and the satyr on the keystone
      s.piece(() => {
        for (const q of [-1, 1]) {
          const line = spline([[q * 0.28, 2.72, 0.22], [q * 0.6, 2.56, 0.27], [q * 1.0, 2.58, 0.27], [q * 1.4, 2.74, 0.24], [q * 1.56, 2.6, 0.24], [q * 1.57, 2.28, 0.22]], 7);
          s.tube(line, 0.055, { m: rough, k: 0.02 });
          line.forEach((c, i) => {
            const fat = 0.7 + 0.5 * Math.sin((i / (line.length - 1)) * Math.PI * 1.7);
            for (let k = 0; k < 3; k++) {
              const a = k * 2.1 + i * 1.3;
              const p: V3 = [c[0] + 0.03 * Math.sin(i * 3 + k), c[1] + Math.sin(a) * 0.075 * fat, c[2] + 0.03 + Math.abs(Math.cos(a)) * 0.055 * fat];
              if ((i + k) % 3) s.ball(p, 0.036 + 0.018 * Math.abs(Math.sin(i * 1.9 + k)), { m: stone, k: 0.008 });
              else s.limb(p, [p[0] + 0.09 * Math.cos(a), p[1] + 0.08 * Math.sin(a * 1.7), p[2] + 0.02], 0.032, 0.008, { m: stone, k: 0.008, squash: [[0, 0, 1], 0.5] });
            }
          });
        }
      }, 0.014);
      s.piece(() => s.at({ pos: [0, 2.56, 0.29], scale: 0.86 }, () => satyr(s, '#a5926f')), 0.0125);
      // rubble heaped in the niche behind a zinc trough
      s.block([0, 1.11, -0.2], [2.4, 0.16, 0.86], '#6d7a80');
      s.piece(() => {
        for (let i = 0; i < 260; i++) {
          const x = Math.sin(i * 12.9) * 1.06;
          const u = 0.5 + 0.5 * Math.sin(i * 7.7 + 1);
          s.ell([x, 1.19 + u * 0.3 * (1 - (x / 1.1) ** 2), 0.12 - u * 0.52], [0.055 + 0.02 * Math.sin(i), 0.036, 0.045], { m: ['#a99373', '#8f7d66', '#bfae92'][i % 3], k: 0.002, ry: i * 37, rz: i * 23 });
        }
      }, 0.017);
      // gadrooned basin on its foot
      const half = (r: number, y: number, z0 = 0.2, d = 0.62): V3[] => Array.from({ length: 25 }, (_, i): V3 => { const a = Math.PI * (i / 24); return [Math.cos(a) * r, y, z0 + Math.sin(a) * r * d]; });
      const flat = (pts: V3[]): Array<[number, number]> => pts.map((p) => [p[0], p[2]]);
      s.frustum(flat(half(1.12, 0)), flat(half(1.08, 0)), 0.0, 0.42, '#5f5e5a');
      s.frustum(flat(half(1.1, 0)), flat(half(1.42, 0)), 0.42, 0.62, '#66655f');
      s.frustum(flat(half(1.42, 0)), flat(half(1.47, 0)), 0.62, 0.8, '#6e6c66');
      s.piece(() => {
        const rim = Array.from({ length: 19 }, (_, i) => Math.PI * ((i + 0.5) / 19));
        for (const a of rim) {
          const c: V3 = [Math.cos(a) * 1.47, 0.86, 0.2 + Math.sin(a) * 0.92];
          s.limb([c[0] * 0.9, 0.91, 0.2 + (c[2] - 0.2) * 0.87], c, 0.07, 0.135, { m: gran, k: 0.012, squash: [[0, 1, 0], 0.5] });
          s.limb([c[0] * 0.98, 0.8, 0.2 + (c[2] - 0.2) * 0.96], [c[0] * 0.93, 0.7, 0.2 + (c[2] - 0.2) * 0.92], 0.09, 0.09, { m: '#74726b', k: 0.1 });
        }
      }, 0.022);
      s.water(flat(half(1.32, 0)), 0.9);
      // half-round pool: rolled kerb inside a low step
      const kerb = (r0: number, r1: number, y0: number, y1: number, m: string, r2 = r1) => {
        const [A, B, C] = [half(r0, 0, 0.15, 0.93), half(r1, 0, 0.15, 0.93), half(r2, 0, 0.15, 0.93)];
        for (let i = 0; i < 24; i++) s.frustum(flat([A[i], B[i], B[i + 1], A[i + 1]]), flat([A[i], C[i], C[i + 1], A[i + 1]]), y0, y1, m);
      };
      kerb(2.6, 3.45, -0.04, 0.09, '#b5b3ac');
      kerb(2.6, 3.12, 0.09, 0.3, gran, 3.06);
      kerb(2.6, 3.06, 0.3, 0.4, '#aeada6', 2.9);
      s.water(flat(half(2.62, 0, 0.15, 0.93)), 0.2);
      // bowed cornice and balustrade of the balcony
      const bow = (r: number): Array<[number, number]> => [[-3.08, -0.86], [3.08, -0.86], [3.08, r - 0.12], [1.75, r - 0.12], ...Array.from({ length: 13 }, (_, i): [number, number] => [1.75 - (3.5 * i) / 12, r + 0.42 * Math.sin((i / 12) * Math.PI)]), [-1.75, r - 0.12], [-3.08, r - 0.12]];
      s.frustum(bow(0.42), bow(0.5), top, top + 0.1, pale);
      s.frustum(bow(0.5), bow(0.5), top + 0.1, top + 0.22, pale);
      const y0 = top + 0.22;
      const at = (x: number): V3 => [x, 0, 0.32 + (Math.abs(x) < 1.75 ? 0.42 * Math.sin(((1.75 - x) / 3.5) * Math.PI) : -0.05)];
      for (const q of [-1, 1]) {
        s.block([q * 2.4, y0 + 0.42, 0.18], [1.28, 0.84, 0.32], pale);
        s.block([q * 2.4, y0 + 0.88, 0.18], [1.36, 0.1, 0.42], pale);
      }
      for (let i = 0; i < 12; i++) {
        const [a, b] = [at(-1.78 + (3.56 * i) / 12), at(-1.78 + (3.56 * (i + 1)) / 12)];
        const ry = (-Math.atan2(b[2] - a[2], b[0] - a[0]) * 180) / Math.PI;
        const c: V3 = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2 - 0.14];
        for (const [y, h, d] of [[0.07, 0.14, 0.28], [0.88, 0.12, 0.32]]) s.block([c[0], y0 + y, c[2]], [0.34, h, d], pale, { ry });
        if (i === 0 || i === 6 || i === 11) continue;
        s.lathe([[0.075, y0 + 0.14], [0.075, y0 + 0.18], [0.045, y0 + 0.22], [0.105, y0 + 0.36], [0.09, y0 + 0.48], [0.042, y0 + 0.68], [0.075, y0 + 0.74], [0.075, y0 + 0.82]], pale, 10, c[0], c[2]);
      }
    },
  },
  {
    id: 'ertlgasse-brunnen',
    name: 'Ertlgasse Fountain',
    place: 'Rotenturmstraße, corner of Ertlgasse',
    artist: 'Unknown',
    year: '2019',
    about: 'One of two black stone basins with a tall jet, set up when Büro Katzberger redesigned Rotenturmstraße.',
    x: 263.6,
    z: -416.3,
    y: 0.27,
    facing: 115,
    photo: 'ertlgasse-brunnen',
    clear: 2.4,
    jets: ROTENTURM_JETS,
    build: jetBasin,
  },
  {
    id: 'fleischmarkt-brunnen',
    name: 'Fleischmarkt Fountain',
    place: 'Rotenturmstraße, corner of Fleischmarkt',
    artist: 'Unknown',
    year: '2019',
    about: 'One of two black stone basins with a tall jet, set up when Büro Katzberger redesigned Rotenturmstraße.',
    x: 376,
    z: -538,
    y: 0.27,
    facing: 115,
    photo: 'fleischmarkt-brunnen',
    clear: 2.4,
    jets: ROTENTURM_JETS,
    build: jetBasin,
  },
  {
    id: 'alex-delarge',
    name: 'Alex DeLarge',
    place: 'Beethovenplatz, end block of the steps to the Beethoven monument',
    artist: 'Mykhailo Kolodko',
    year: '2023',
    about: 'Bronze about nine centimetres tall of the hero of “A Clockwork Orange”, in bowler hat and dungarees, his hands behind his back. Passers-by keep his long nose polished.',
    x: 524.3,
    z: 475.7,
    facing: 214,
    photo: 'alex-delarge',
    clear: 1.6,
    close: [0.2, 0.3],
    build: (s) => {
      // stone block closing the steps on the left
      const g = '#aaa398';
      s.block([-0.51, 0.29, -0.28], [1.44, 0.58, 0.56], g);
      s.stack([{ w: 1.44, d: 0.56, w2: 1.39, d2: 0.51, h: 0.025, m: g }], 0.58, -0.51, -0.28);
      s.at({ pos: [0, 0.15, -0.0006], scale: 0.088 }, () => alex(s));
    },
  },
);
