import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { boss, cable, field, leaf, plate } from '../ornament.ts';
import { D2R, SIDES, TAU, around, buttons, cling, coat, crease, legOf, man, mass, necktie, patch, pose, pulls, revers, ribbonWall, saw, shoe, sleeve, softRect, stud, trousers, vest, type Ctx, type V2 } from './park-lib.ts';

const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
/** open book in the plane of the lap: page edges and swelling leaves */
function book(s: Sculpt, w: number, h: number, t = 0.03) {
  const N = 9, pg = (q: number): V3[][] => [0, 1].map((e) => Array.from({ length: N }, (_, i): V3 => { const u = i / (N - 1); return [q * u * w, t * (0.35 + 1.1 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.62)) * (1 - 0.35 * u), (e - 0.5) * h]; }));
  s.piece(() => { for (const q of SIDES) { s.sheet(pg(q), 0.012, { k: 0.003 }); s.sheet(pg(q).map((r) => r.map(([x, y, z]): V3 => [x * 1.03, y * 0.35 - 0.006, z * 1.05])), 0.014, { k: 0.003 }); s.slab([q * w * 0.52, t * 0.35, 0], [w * 0.94, t * 0.8, h * 0.97], 0.004, { k: 0.003 }); } s.tube([[0, t * 0.9, -h / 2], [0, t * 0.9, h / 2]], 0.0075, { k: 0.004, cut: true }); }, 0.011 * s.scale);
}

// ------------------------------------------------------------------ Schubert
/** Kundmann's reliefs: a seated muse with her lyre on the sphinx; for the sides a boy leads instead */
function muse(s: Sculpt, side: 0 | 1 | -1) {
  const M = '#fffcf4', q = side || 1, C = 0.0135, P = (px: number, py: number, z = 0): V3 => [q * ((px - 1087) / 386), (560 - py) / 386, z];
  s.at({}, () => {
    s.block([0, 0.55, -0.03], [1.06, 1.1, 0.06], M);
    s.tone = M;
    if (!side) {
      s.piece(() => {
        // sphinx lying to the left, her tail rolled up on the right
        s.tube(spline([P(1290, 470, 0.0), P(1220, 450, 0.03), P(1120, 430, 0.03), P(1020, 390, 0.045), P(985, 370, 0.05)], 4), [0.03, 0.05, 0.065, 0.075, 0.08, 0.08, 0.078, 0.075, 0.075, 0.072, 0.07, 0.066, 0.06, 0.056, 0.052, 0.05, 0.05], { k: 0.02 });
        for (const [a, b, c] of [[P(1000, 400, 0.05), P(950, 455, 0.05), P(905, 465, 0.04)], [P(985, 385, 0.03), P(935, 405, 0.03), P(890, 408, 0.02)], [P(1240, 455, 0.03), P(1270, 480, 0.03), P(1290, 480, 0.02)]]) { s.tube([a, b, c], [0.045, 0.034, 0.028], { k: 0.012 }); s.ball(c, 0.032, { k: 0.01 }); }
        s.tube(spline([P(1210, 380, 0.01), P(1260, 340, 0.015), P(1285, 290, 0.01), P(1262, 262, 0.01), P(1240, 285, 0.012)], 4), 0.012, { k: 0.006 });
      }, C);
      pose(s, { p: P(985, 392, 0.05), front: [0.35, 0, 0.93], k: 0.45, look: [0.4, 0.2, 0.9], female: true, hair: 'long', handL: P(1045, 400, 0.1), handR: P(930, 400, 0.05), footL: P(1000, 470, -0.1), footR: P(990, 470, -0.1), kneeL: [0, 0, -1], kneeR: [0, 0, -1], cell: C, face: false });
    } else pose(s, { p: P(960, 380, 0.03), front: [0.4 * q, 0, 0.9], k: 0.42, child: true, hair: 'curly', look: [0.6 * q, 0.3, 0.7], handL: P(q > 0 ? 1030 : 930, 330, 0.08), handR: P(q > 0 ? 930 : 1030, 330, 0.08), footL: P(970, 500, 0.02), footR: P(940, 500, 0.02), cell: C, face: false });
    const L = P(1145, 262, 0.1), up = P(1165, 215, 0.09);
    pose(s, { p: P(1112, 345, 0.05), up: [-0.12 * q, 1, 0], front: [0.1 * q, 0, 1], k: 0.5, look: [0.1, 0.12, 1], female: true, hair: 'long', locks: { ends: -0.1, flip: 0.05 }, handL: q > 0 ? up : P(1055, 270, 0.06), elbowL: q > 0 ? [0.5, -0.6, 0.5] : [0.5, -0.6, 0.3], handR: q > 0 ? P(1130, 275, 0.13) : up, elbowR: [-0.5, -0.8, 0.3], footL: P(1175, 505, 0.09), kneeL: [0.3 * q, 0.4, 1], footR: P(1120, 500, 0.11), kneeR: [-0.4 * q, 0.5, 1], cell: C, face: false });
    s.piece(() => {
      drape(s, [[P(1055, 330, 0.02), P(1080, 335, 0.13), P(1150, 335, 0.14), P(1185, 335, 0.03)], [P(1050, 380, 0.02), P(1085, 375, 0.2), P(1165, 380, 0.2), P(1210, 385, 0.02)], [P(1085, 450, 0.02), P(1110, 450, 0.17), P(1185, 455, 0.16), P(1225, 455, 0.02)], [P(1100, 520, 0.01), P(1130, 515, 0.12), P(1190, 520, 0.12), P(1235, 505, 0.01)]], { folds: 9, amp: 0.014, thick: 0.018, seed: 3, top: 0.5, clear: 0.004 });
      drape(s, [[P(960, 455, 0.02), P(990, 450, 0.05)], [P(1010, 500, 0.03), P(1030, 480, 0.05)], [P(1080, 545, 0.02), P(1110, 510, 0.04)]], { folds: 3, amp: 0.01, thick: 0.016, clear: false });
      // lyre and the veil blown round her head
      for (const w of [-1, 1]) s.tube(spline([L, add(L, [w * 0.05, 0.02, 0]), add(L, [w * 0.052, 0.09, 0]), add(L, [w * 0.035, 0.13, 0]), add(L, [w * 0.055, 0.17, 0])], 3), 0.0105, { k: 0.004 });
      s.limb(add(L, [-0.055, 0.145, 0]), add(L, [0.055, 0.145, 0]), 0.009, 0.009, { k: 0.003 });
      for (const w of [-0.018, 0, 0.018]) s.limb(add(L, [w, 0.01, 0]), add(L, [w, 0.145, 0]), 0.0062, 0.0062, { k: 0.001 });
      for (const d of [0, 0.022]) s.tube(spline([P(1050, 235, 0.03), P(1035, 200, 0.04 + d), P(1060, 160 - d * 300, 0.04), P(1110, 165 - d * 200, 0.04), P(1170, 215, 0.02), P(1235, 225, 0.0)], 4), 0.012, { k: 0.008 });
      s.tube(spline([P(1190, 235, 0.02), P(1230, 260, 0.03), P(1215, 320, 0.03), P(1240, 380, 0.01)], 4), 0.011, { k: 0.008 });
    }, 0.0115);
  });
}
function schubert(s: Sculpt) {
  const g = '#d9c3b0', M = '#fffcf4';
  s.nearTris = 80000;
  s.farTris = 7000;
  s.stack([{ w: 3.7, h: 0.34, m: g }, { w: 2.85, h: 0.34, m: g }, { w: 1.93, h: 0.2, m: g }, { w: 1.93, w2: 1.78, d2: 1.78, h: 0.08, m: g }, { w: 1.74, w2: 1.72, d2: 1.72, h: 0.68, m: g }, { w: 1.62, h: 0.2, m: g }, { w: 1.36, h: 1.1, m: g }, { w: 1.62, h: 0.09, m: g }, { w: 1.66, h: 0.06, w2: 1.82, d2: 1.82, m: g }, { w: 1.86, h: 0.08, m: g }], 0);
  for (const x of SIDES) for (const z of SIDES) s.stack([{ w: 0.31, h: 0.06, m: g }, { w: 0.27, h: 0.9, m: g }, { w: 0.29, h: 0.03, m: g }, { w: 0.28, h: 0.04, m: g }, { w: 0.32, h: 0.07, m: g }], 1.84, x * 0.66, z * 0.66);
  const y1 = 3.17;
  s.lathe([[0.68, y1], [0.72, y1 + 0.02], [0.72, y1 + 0.1], [0.68, y1 + 0.13], [0, y1 + 0.13]], g, 40, 0, 0.13);
  s.stack([{ w: 1.42, h: 0.1, m: g }], y1);
  s.stack([{ w: 1.24, h: 0.12, m: M }], y1 + 0.1, 0, -0.05);
  s.lathe([[0.6, y1 + 0.13], [0.6, y1 + 0.22], [0, y1 + 0.22]], M, 40, 0, 0.13);
  ([[0, 0], [90, 1], [-90, -1]] as const).forEach(([ry, k]) => s.at({ ry }, () => s.at({ pos: [0, 1.85, 0.72] }, () => muse(s, k as 0 | 1 | -1))));
  s.at({ pos: [0, 0, 0.868] }, () => { for (const [t, y, h, w] of [['FRANZ SCHUBERT.', 1.4, 0.125, 1.32], ['SEINEM ANDENKEN', 1.245, 0.045, 0], ['DER WIENER MÄNNERGESANG-VEREIN', 1.165, 0.045, 0], ['MDCCCLXXII', 1.085, 0.045, 0]] as const) { try { letter(s, t, [0, y, 0], h, w || undefined, '#d9b04a', { face: 'roman', depth: 0.003, track: 0.06 }); } catch { letter(s, t.replace('Ä', 'AE'), [0, y, 0], h, w || undefined, '#d9b04a', { face: 'roman', depth: 0.003, track: 0.06 }); } } });
  s.tone = M;
  s.at({ pos: [0, y1 + 0.22, -0.06] }, () => {
    // chair: legs with a lion's paw, arm rests, round back
    s.at({ scale: 1.5 }, () => {
      for (const q of SIDES) { s.block([q * 0.36, 0.3, -0.1], [0.09, 0.52, 0.5]); s.block([q * 0.37, 0.64, -0.06], [0.1, 0.07, 0.52]); s.block([q * 0.37, 0.04, -0.1], [0.1, 0.08, 0.52]); }
      s.block([0, 0.4, -0.1], [0.72, 0.1, 0.6]);
      const b = Array.from({ length: 9 }, (_, i): V2 => { const a = (-90 + i * 22.5) * D2R; return [Math.sin(a) * 0.41, -0.2 - Math.cos(a) * 0.24]; });
      for (let i = 0; i < 8; i++) { const t: V2[] = [b[i], b[i + 1], [b[i + 1][0] * 0.86, -0.2 + (b[i + 1][1] + 0.2) * 0.8], [b[i][0] * 0.86, -0.2 + (b[i][1] + 0.2) * 0.8]]; s.frustum(t, t, 0, 0.8); }
      s.piece(() => { for (const q of SIDES) { s.tube(spline([[q * 0.39, 0.66, 0.2], [q * 0.4, 0.58, 0.26], [q * 0.39, 0.4, 0.22], [q * 0.4, 0.2, 0.25], [q * 0.4, 0.06, 0.27]], 3), [0.05, 0.06, 0.066, 0.064, 0.058, 0.05, 0.046, 0.042, 0.04, 0.04, 0.042, 0.046, 0.05], { k: 0.01 }); for (let i = -1; i < 2; i++) s.ell([q * 0.4 + i * 0.026, 0.035, 0.31], [0.018, 0.026, 0.035], { k: 0.005 }); } }, 0.026);
    });
    man(s, 1.5, {
      ...STAND, girth: 1.12, headScale: 1.12, pelvis: [0, 0.6, -0.12], lean: 1, twist: 3, head: { yaw: 14, pitch: -5 }, age: 0.35,
      traits: { nose: 1.04, hook: 0.1, hollow: -0.85, jaw: 1.06, chin: 1.12, lips: 0.95, brow: 0.95, frown: 0.3, long: 0.94, eyes: 1.05 },
      footL: [0.03, 0.09, 0.42], kneeL: [0.12, 0.6, 1], footR: [-0.2, 0.08, 0.22], kneeR: [-0.2, 0.5, 1], toes: 6,
      handR: [-0.33, 0.97, 0.17], elbowR: [-1, -0.7, -0.1], holdR: [0.1, 0.95, 0.3], gripRadius: 0.009, handL: [0.3, 0.855, 0.27], elbowL: [1, -0.3, -0.3], palmL: { palm: [-0.35, -0.85, 0.1], dir: [-0.75, -0.1, 0.5], curl: 0.35, spread: 0.2 },
    }, (c) => {
      const { j, T } = c;
      vest(c, { w: 0.184, low: 0.02 });
      trousers(c, { r: 0.08 });
      for (const sg of SIDES) shoe(c, sg, { toe: 6 });
      sleeve(c, 1, 0.062, { amp: 0.018, folds: 5, end: 1.8 });
      sleeve(c, -1, 0.062, { amp: 0.018, folds: 5, end: 1.78 });
      const G = coat(c, { w: 0.2, waist: 0.19, front: [34, 40, 50, 60], hem: 0.62, at: [0, 0, -0.1], flare: 0.24, folds: 5, amp: 0.015 });
      s.limb(add(j.gripR, [-0.01, -0.07, -0.025]), add(j.gripR, [0.012, 0.11, 0.035]), 0.0085, 0.005, { k: 0.002 });
      c.p(() => {
        revers(c, G, { y: 0.0, w: 0.058, notch: 0.02 });
        necktie(c, 'bow');
        for (const q of SIDES) s.ell(T(q * 0.045, 0.545, 0.115), [0.046, 0.022, 0.018], { k: 0.006, rz: q * -8 });
        // wide lapels of the waistcoat
        for (const q of SIDES) patch(c, [[[q * 0.05, 0.5], [q * 0.1, 0.48]], [[q * 0.035, 0.42], [q * 0.105, 0.4]], [[q * 0.012, 0.33], [q * 0.045, 0.34]]], 0.014, 0.006);
        buttons(c, 0, 0.3, 0, 0.1, 5, 0.0105);
        for (const [y, r] of [[0.24, 0.01], [0.19, 0.011], [0.14, 0.012], [0.09, 0.012]]) crease(c, [[-0.13, y + 0.025], [-0.04, y], [0.05, y + 0.004], [0.13, y + 0.03]], r);
      });
      // the great cloak: over the lap and the legs, and in a long bow from the left shoulder to the ground
      const cl = (rows: V3[][], o: object) => s.detail(() => drape(s, rows, { thick: 0.032, clear: 0.008, ...o }), 0.021 * 1.5, 0.8);
      cl([
        [[-0.34, 0.74, -0.08], [-0.24, 0.77, 0.16], [-0.04, 0.745, 0.17], [0.16, 0.775, 0.2], [0.33, 0.75, -0.02]],
        [[-0.38, 0.58, 0.06], [-0.27, 0.66, 0.38], [-0.04, 0.62, 0.38], [0.14, 0.72, 0.44], [0.34, 0.62, 0.14]],
        [[-0.42, 0.3, 0.12], [-0.3, 0.35, 0.44], [-0.1, 0.34, 0.45], [0.06, 0.46, 0.5], [0.32, 0.36, 0.28]],
        [[-0.45, 0.03, 0.12], [-0.33, 0.02, 0.48], [-0.14, 0.03, 0.47], [0.02, 0.3, 0.48], [0.14, 0.2, 0.42], [0.36, 0.03, 0.32]],
      ], { folds: 7, amp: 0.045, top: 0.3, seed: 12, hem: 0.02, drift: 1.6, thick: 0.045 });
      // left: from the shoulder over the arm; right: slipped to the elbow; between them down the back
      cl([
        [T(0.05, 0.56, -0.09), T(0.13, 0.555, -0.03), T(0.15, 0.51, 0.06)],
        [[0.22, 1.16, -0.2], [0.33, 1.14, -0.02], [0.29, 1.08, 0.1]],
        [[0.36, 0.86, -0.2], [0.5, 0.84, 0.04], [0.42, 0.8, 0.17]],
        [[0.41, 0.45, -0.2], [0.57, 0.45, 0.06], [0.45, 0.45, 0.22]],
        [[0.38, 0.03, -0.2], [0.49, 0.03, 0.05], [0.41, 0.03, 0.28]],
      ], { folds: 4, amp: 0.045, top: 0.35, seed: 5, hem: 0.02, thick: 0.045 });
      cl([
        [[-0.38, 0.93, 0.03], [-0.44, 0.9, -0.08], [-0.34, 1.0, -0.22]],
        [[-0.4, 0.7, 0.08], [-0.47, 0.7, -0.05], [-0.37, 0.75, -0.24]],
        [[-0.41, 0.4, 0.08], [-0.46, 0.4, -0.06], [-0.38, 0.45, -0.24]],
        [[-0.42, 0.03, 0.1], [-0.47, 0.03, -0.06], [-0.38, 0.03, -0.26]],
      ], { folds: 4, amp: 0.035, top: 0.5, seed: 8, hem: 0.02, thick: 0.045 });
      cl([
        [T(-0.17, 0.42, -0.14), T(-0.06, 0.56, -0.12), T(0.06, 0.57, -0.12), T(0.16, 0.5, -0.12)],
        [[-0.36, 0.95, -0.24], [-0.12, 1.0, -0.36], [0.12, 1.0, -0.36], [0.33, 1.0, -0.22]],
        [[-0.42, 0.5, -0.3], [-0.14, 0.5, -0.5], [0.14, 0.5, -0.5], [0.42, 0.5, -0.28]],
        [[-0.42, 0.03, -0.3], [-0.16, 0.03, -0.52], [0.16, 0.03, -0.52], [0.42, 0.03, -0.28]],
      ], { folds: 8, amp: 0.04, top: 0.4, seed: 2, hem: 0.02, thick: 0.045 });
      s.at({ pos: [0.02, 0.8, 0.245], rx: 20, ry: -6, rz: 3 }, () => book(s, 0.29, 0.31, 0.022));
      c.f(() => {
        mass(c, { brow: 0.56, temple: 0.46, nape: -0.8, burns: -0.62, edge: 0.13, thick: (t, u) => 0.024 + 0.02 * Math.abs(u) ** 2, curl: [0.034, 0.018, 0.004] });
      });
    }, 0.0185);
  });
}

// ------------------------------------------------------------------ Bruckner
function bruckner(s: Sculpt) {
  const m = '#f7f7f4';
  s.nearTris = 60000;
  s.farTris = 5000;
  s.block([0, 0.13, 0.25], [1.72, 0.26, 2.3], '#c9c5bb');
  const pillow = (x: number, y: number, z: number, w: number, h: number, d: number) => s.piece(() => s.slab([x, y, z], [w, h, d], h * 0.46, { m, k: 0.01 }), 0.045);
  // the slab between rows of stone rolls
  for (const y of [0.33, 0.47]) for (let i = 0; i < 4; i++) pillow(-0.465 + i * 0.31, y, 0, 0.325, 0.155, 0.5);
  s.stack([{ w: 1.23, d: 0.44, h: 1.52, w2: 1.2, d2: 0.42, m }], 0.53);
  for (const x of [-1, 1]) { pillow(x * 0.47, 2.11, 0, 0.33, 0.16, 0.48); s.piece(() => s.limb([x * 0.47, 2.15, 0], [x * 0.47, 2.4, 0], 0.115, 0.098, { m, k: 0.03, squash: [[0, 0, 1], 0.95] }), 0.04); pillow(x * 0.47, 2.41, 0, 0.33, 0.165, 0.46); }
  pillow(0, 2.09, 0, 0.64, 0.15, 0.46);
  s.block([0, 2.26, 0.02], [0.62, 0.225, 0.52], m);
  letter(s, 'BRUCKNER', [0, 2.26, 0.281], 0.115, 0.55, '#4b4a45', { face: 'roman' });
  s.block([0, 2.41, -0.02], [0.6, 0.075, 0.44], 'bronzeDark');
  s.tone = '#7f8681';
  const K = 1.24;
  s.at({ pos: [0.0, 2.45 - 1.06 * K, -0.03] }, () => man(s, K, {
    ...STAND, headScale: 1.16, girth: 1.02, twist: 6, head: { yaw: -46, pitch: -17, tilt: -3 }, age: 1, traits: { nose: 1.32, hook: 0.55, hollow: 0.3, long: 1.02, jaw: 0.95, chin: 0.95, brow: 1.1, lips: 0.8, smile: -0.4, eyes: 1.1 },
    handL: [0.05, 1.12, 0.25], elbowL: [1, -0.4, -0.1], palmL: { palm: [-0.2, -0.3, -1], dir: [-0.8, 0.15, 0.15], curl: 0.5 }, handR: [-0.36, 0.95, 0.1], elbowR: [-1, -0.3, -0.3],
  }, (c) => {
    const { T, j } = c;
    vest(c, { w: 0.178, low: -0.02 });
    for (const sg of SIDES) sleeve(c, sg, 0.07, { amp: 0.026, folds: 6, end: 1.82 });
    const G = coat(c, { w: 0.2, waist: 0.195, front: [30, 20, 16, 24], hem: 0.7, flare: 0.25, folds: 8, amp: 0.018, seed: 9, clear: false });
    // the coat's right half blown forward in a rolled edge across the lower part
    s.detail(() => drape(s, [
      [T(-0.26, 0.3, 0.05), T(-0.17, 0.3, 0.16), T(-0.08, 0.24, 0.19), T(0.0, 0.19, 0.19)],
      [T(-0.29, 0.2, 0.05), T(-0.18, 0.2, 0.18), T(-0.05, 0.15, 0.23), T(0.09, 0.1, 0.23)],
      [T(-0.3, 0.08, 0.04), T(-0.18, 0.08, 0.19), T(-0.02, 0.05, 0.24), T(0.16, 0.02, 0.24)],
    ], { folds: 4, amp: 0.035, top: 1, seed: 5, thick: 0.03, clear: false }), 0.02 * K, 0.8);
    s.detail(() => { s.tube(spline([T(-0.27, 0.31, 0.06), T(-0.17, 0.33, 0.17), T(-0.1, 0.25, 0.21), T(-0.02, 0.22, 0.21), T(0.04, 0.12, 0.25), T(0.14, 0.05, 0.26), T(0.24, 0.05, 0.22)], 4), 0.016, { k: 0.014, wrinkle: { n: 9, amp: 0.005, phase: 1 } } as never); }, 0.018 * K, 0.8);
    c.p(() => {
      revers(c, G, { y: 0.22, w: 0.074 });
      // loose flowing bow tie
      necktie(c, 'bow');
      for (const [a, b, e, f] of [[0.05, 0.56, 0.12, 0.018], [-0.05, 0.545, 0.12, 0.02], [0.03, 0.5, 0.135, 0.017], [-0.025, 0.495, 0.135, 0.016], [0.07, 0.52, 0.12, 0.014]]) s.ell(T(a, b, e), [0.034, f, 0.02], { k: 0.006, rz: a * 300 });
      pulls(c, 0.26, 0.016);
      crease(c, [[-0.14, 0.44], [-0.06, 0.36], [-0.02, 0.27]], 0.014);
      crease(c, [[0.15, 0.42], [0.08, 0.33], [0.03, 0.25]], 0.014);
      s.sheet([[cling(s, T(0.09, 0.415, 0.24), 0.006), cling(s, T(0.155, 0.425, 0.24), 0.006)], [cling(s, T(0.09, 0.385, 0.24), 0.008), cling(s, T(0.155, 0.395, 0.24), 0.008)]], 0.014, { k: 0.003 });
      buttons(c, 0.02, 0.2, 0.02, 0.1, 2, 0.014);
    });
    c.f(() => {
      // close-cropped fringe, veins and folds of the old face
      mass(c, { brow: 0.99, temple: 0.95, thick: () => 0.0022, strands: 22, fine: 0.0009, deep: 0.0008, nape: -0.7, burns: -0.25, edge: 0.25 });
    });
    saw(s, 1.06);
  }, 0.0165));
}

// ------------------------------------------------------------------ Lehar
function lehar(s: Sculpt) {
  const m = '#fbfaf6', v = '#eeeeec';
  s.nearTris = 45000;
  s.farTris = 4000;
  // frame like a tall A, thicker toward the ground: its two legs, the head piece and the sill
  const Z = -0.72, wall = (o: V2[], z0: number, z1: number, t = m) => s.at({ rx: 90 }, () => { const q = o.map(([x, y]): V2 => [x, -y]); s.frustum(q, q, z0, z1, t); });
  wall([[-0.93, 0], [-0.55, 0], [-0.17, 1.98], [-0.46, 2.4]], Z - 0.42, Z);
  wall([[0.6, 0], [0.98, 0], [0.42, 2.62], [0.12, 1.98]], Z - 0.42, Z);
  wall([[-0.46, 2.4], [-0.17, 1.98], [0.12, 1.98], [0.42, 2.62]], Z - 0.42, Z);
  wall([[-1.03, 0], [-0.62, 0], [-0.68, 0.62], [-0.9, 0.66]], Z - 0.46, Z + 0.09, v);
  wall([[0.5, 0], [1.05, 0], [0.86, 0.92], [0.4, 0.98]], Z - 0.46, Z + 0.1, v);
  wall([[0.2, 1.98], [0.35, 2.61], [0.42, 2.62], [0.86, 0.92], [0.66, 0.95]], Z - 0.1, Z + 0.1, v);
  s.block([-0.1, 0.32, Z - 0.2], [1.1, 0.64, 0.36], v);
  // pedestal widening upward, cut off obliquely
  const lo: V2[] = [[-0.23, -0.2], [0.23, -0.2], [0.23, 0.17], [-0.17, 0.2]], hi: V2[] = [[-0.29, -0.22], [0.27, -0.22], [0.25, 0.2], [-0.2, 0.24]];
  s.frustum(lo, lo.map(([x, z], i): V2 => [x + (hi[i][0] - x) * 0.35, z + (hi[i][1] - z) * 0.35]), 0, 0.98, m);
  s.frustum(lo.map(([x, z], i): V2 => [x + (hi[i][0] - x) * 0.35, z + (hi[i][1] - z) * 0.35]), hi, 0.98, 1.16, m);
  // his signature in gold, traced from the photograph
  const Q = (x: number, y: number): V3 => [((x - 1640) / 390) * 0.44 + 0.03, 0.72 + ((860 - y) / 390) * 0.44, 0.2115];
  const pen = (p: number[][]) => cable(s, spline(p.map(([x, y]) => Q(x, y)), 5), 0.0042, { n: 4, front: null, m: 'gold' });
  pen([[1562, 812], [1545, 815], [1508, 850], [1515, 872], [1555, 866], [1590, 845], [1570, 880], [1535, 895], [1528, 905], [1560, 918], [1580, 905], [1575, 930], [1552, 962], [1550, 940], [1575, 900], [1605, 885], [1620, 868], [1605, 862], [1600, 885], [1625, 885], [1650, 850], [1655, 838], [1640, 862], [1637, 880], [1655, 862], [1662, 872], [1690, 850], [1690, 838], [1672, 845], [1675, 860], [1695, 848], [1712, 828], [1716, 806]]);
  pen([[1712, 828], [1722, 800], [1728, 780], [1722, 812], [1765, 765], [1735, 770], [1700, 750], [1676, 745], [1690, 756], [1750, 775], [1756, 800], [1748, 818], [1772, 800], [1764, 830], [1785, 820], [1778, 845], [1787, 850]]);
  pen([[1692, 822], [1702, 810]]);
  s.tone = '#fffef8';
  const K = 1.32;
  s.at({ pos: [0.0, 1.16 - 1.16 * K, -0.03] }, () => man(s, K, {
    ...STAND, headScale: 1.12, girth: 1.03, head: { yaw: 14, pitch: 7 }, age: 0.5, traits: { nose: 1.12, hook: 0.1, hollow: -0.3, jaw: 1.14, chin: 1.12, brow: 1.05, frown: 0.6, lips: 0.85, long: 1.0, eyes: 0.85, smile: 0.1 },
  }, (c) => {
    const { T } = c;
    vest(c, { w: 0.18, low: 0.05 });
    const G = coat(c, { w: 0.2, waist: 0.2, front: [30, 15, 7, 8], hem: 0.85, flare: 0.21, folds: 4, amp: 0.006, clear: false });
    c.p(() => { revers(c, G, { y: 0.16, w: 0.092, notch: 0.36 }); necktie(c, 'long', 0.24); });
    c.f(() => mass(c, { brow: 0.7, temple: 0.78, thick: (t) => 0.004 + 0.003 * Math.max(0, Math.sin((t - 60) * D2R)), strands: 20, fine: 0.0011, deep: 0.0012, nape: -0.8, burns: -0.3, edge: 0.12 }));
    saw(s, 1.16);
    // roughly broken at the arms and the flank
    for (const q of SIDES) { s.slab([q * 0.86, 1.3, 0], [1.2, 1.3, 1], 0.03, { cut: true, k: 0.012, rz: q * -14 }); for (let i = 0; i < 30; i++) { const a = Math.sin(i * 12.99) * 43758.5, r = a - Math.floor(a), t = i / 29; s.ball(T(q * (0.262 - 0.075 * (1 - t) + 0.012 * r), 0.18 + 0.31 * t, -0.09 + 0.2 * ((i * 7) % 11) / 11), 0.022 + 0.014 * r, { k: 0.006, cut: true }); } }
  }, 0.0165));
}

// ------------------------------------------------------------------ Stolz
function stolz(s: Sculpt) {
  const m = '#d3c4bc', gold = '#d6a83e';
  s.nearTris = 45000;
  s.farTris = 3500;
  s.block([0, 0.1, -0.1], [2.5, 0.2, 0.7], 'graniteLight');
  // screen of polished granite: a flat field, then a field curving forward to a square post
  const Y0 = 0.2, Y1 = 1.52, T = 0.16;
  const line: V3[] = [[-1.08, 0, -0.12], ...Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8; return [0.06 + 0.86 * t, 0, -0.12 + 0.17 * t * t]; })];
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], q: V2[] = [[a[0], a[2]], [b[0], b[2]], [b[0], b[2] - T], [a[0], a[2] - T]]; s.frustum(q, q, Y0, Y1 - 0.02, m); }
  s.block([1.0, (Y0 + Y1) / 2 + 0.02, 0.0], [0.16, Y1 - Y0 + 0.06, 0.24], m);
  for (const [x, z] of [[-0.94, -0.118], [0.04, -0.118]]) s.block([x, (Y0 + Y1) / 2, z], [0.004, Y1 - Y0 - 0.03, 0.004], '#5c514c');
  // gilt twigs with pairs of leaves and berries
  const twig = (x: number, z: number, y0: number, y1: number) => s.at({ pos: [x, 0, z] }, () => {
    cable(s, [[0, y0, 0], [0.004, (y0 + y1) / 2, 0], [0, y1 - 0.12, 0]], 0.005, { n: 4, m: gold });
    leaf(s, [0, y1 - 0.13, 0.002], [0.08, 1, 0], [0, 0, 1], 0.13, 0.013, { m: gold });
    for (let i = 0, y = y0 + 0.08; y < y1 - 0.2; y += 0.205, i++) for (const q of SIDES) {
      const p = spline([[0, y, 0.003], [q * 0.035, y + 0.055, 0.005], [q * 0.05, y + 0.12, 0.005], [q * 0.034, y + 0.19, 0.003]], 4);
      cable(s, p, (t) => 0.002 + 0.011 * Math.sin(t * Math.PI) ** 1.3, { n: 5, m: gold, flat: 0.35, up: [0, 0, 1] });
      s.at({ pos: [q * 0.018, y + 0.17 + 0.03 * q, 0.002] }, () => cable(s, Array.from({ length: 9 }, (_, k): V3 => [Math.cos((k / 8) * TAU) * 0.011, Math.sin((k / 8) * TAU) * 0.011, 0]), 0.0022, { n: 3, m: gold }));
    }
  });
  twig(-1.01, -0.119, 0.32, 1.44); twig(0.0, -0.119, 0.32, 1.44); twig(1.0, 0.121, 0.28, 1.54);
  const L = { face: 'humanist', depth: 0.004 } as const;
  letter(s, 'ROBERT', [-0.49, 1.31, -0.119], 0.09, 0.5, gold, L);
  letter(s, 'STOLZ', [-0.49, 1.17, -0.119], 0.115, 0.5, gold, L);
  letter(s, '1880–1975', [-0.49, 0.7, -0.119], 0.07, 0.5, gold, L);
  const wallZ = (x: number) => -0.119 + 0.17 * Math.max(0, (x - 0.06) / 0.86) ** 2;
  const verse = (x: number, t: string[]) => t.forEach((l, i) => s.at({ pos: [x, 1.0 - i * 0.052, wallZ(x)], ry: -Math.atan(0.34 * ((x - 0.06) / 0.86) / 0.86) / D2R }, () => letter(s, l, [0, 0, 0], 0.03, undefined, gold, { face: 'sans', depth: 0.002 })));
  verse(0.27, ['WENN MEINE', 'MELODIEN', 'IN DEINEM HERZEN', 'EIN KLEINES', 'PLATZERL', 'GEFUNDEN', 'HABEN']);
  verse(0.71, ['DANN WEISS', 'ICH DASS ICH', 'NICHT ALLE', 'MEINE LIEDER', 'UMSONST', 'GESCHRIEBEN', 'HAB']);
  // bracket and the bronze head
  s.block([0.49, 1.1, 0.02], [0.26, 0.05, 0.28], m);
  s.block([0.49, 1.02, 0.0], [0.24, 0.12, 0.2], m);
  s.block([0.46, 1.155, 0.04], [0.075, 0.07, 0.09], 'graniteBlack');
  s.tone = '#77827c';
  const K = 1.62;
  s.at({ pos: [0.46, 1.17 - 1.54 * K, 0.04], ry: -14 }, () => man(s, K, {
    ...STAND, face: false, headScale: 1, girth: 0.95, head: { yaw: -4, pitch: -2 }, age: 0.45, traits: { nose: 1.3, hook: 0.3, hollow: 0.2, long: 1.0, jaw: 1.02, chin: 1.0, brow: 0.85, lips: 1.35, eyes: 1.1, frown: 0.3, smile: 0 },
  }, (c) => {
    s.at({}, () => {
      mass(c, { brow: 0.9, temple: 0.86, thick: (t, u) => 0.003 + 0.012 * Math.max(0, Math.abs(u) - 0.35), strands: 24, fine: 0.0012, deep: 0.0012, nape: -0.86, burns: -0.4, edge: 0.14 });
    });
    // neck cut to a wedge
    saw(s, 1.535);
    s.slab([0, 1.35, 0.4], [1, 0.6, 0.6], 0.02, { cut: true, k: 0.01, rx: -24 });
    for (const q of SIDES) s.slab([q * 0.4, 1.35, 0], [0.6, 0.6, 1], 0.02, { cut: true, k: 0.01, rz: q * -14 });
  }, 0.0078));
}

// ------------------------------------------------------------------ Makart
function makart(s: Sculpt) {
  const M = '#fffbf2';
  s.nearTris = 90000;
  s.farTris = 6000;
  s.stack([{ w: 1.9, d: 1.7, h: 0.16, m: '#d9d5ca' }, { w: 1.62, d: 1.42, w2: 1.52, d2: 1.32, h: 1.72, m: '#e6e5e0' }], 0);
  s.block([0, 1.94, 0], [1.4, 0.12, 1.2], M);
  letter(s, 'HANS MAKART'.replace('ANS', 'ans').replace('AKART', 'akart').replace('Hans', 'HANS').replace('Makart', 'MAKART'), [-0.02, 1.5, 0.672], 0.09, 0.74, '#9a3b2f', { face: 'roman' });
  letter(s, '1840-1884', [-0.02, 1.34, 0.6755], 0.055, 0.28, '#9a3b2f', { face: 'roman' });
  s.tone = M;
  const K = 1.24;
  s.at({ pos: [0.02, 2.0, -0.02] }, () => {
    // carpet over the edge of the plinth with its netted fringe
    s.piece(() => {
      drape(s, [[[-0.62, 0.02, -0.1], [-0.2, 0.02, -0.1], [0.3, 0.02, 0.0], [0.66, 0.02, 0.1]], [[-0.64, 0.02, 0.4], [-0.3, 0.02, 0.5], [0.2, 0.02, 0.56], [0.62, 0.02, 0.45]], [[-0.58, 0.0, 0.62], [-0.3, 0.0, 0.64], [0.1, 0.0, 0.63], [0.5, 0.01, 0.6]], [[-0.56, -0.13, 0.67], [-0.34, -0.16, 0.69], [0.02, -0.08, 0.68], [0.34, -0.02, 0.63]], [[-0.46, -0.27, 0.69], [-0.36, -0.25, 0.71], [-0.1, -0.13, 0.7], [0.2, -0.05, 0.65]]], { folds: 5, amp: 0.02, thick: 0.03, seed: 2, clear: false });
      const f = spline([[-0.46, -0.27, 0.69], [-0.36, -0.25, 0.71], [-0.1, -0.13, 0.7], [0.2, -0.05, 0.65], [0.42, 0.0, 0.62], [0.6, 0.02, 0.52]], 6);
      f.forEach((p, i) => { s.ball(add(p, [0.01, -0.02, 0.005]), 0.024, { k: 0.008 }); s.ball(add(p, [0.02, -0.06, 0.0]), 0.019 + 0.006 * (i % 2), { k: 0.008 }); s.limb(p, add(p, [0.02, -0.06, 0]), 0.012, 0.012, { k: 0.006 }); });
      // palette lying against the drapery, its brushes under it
      s.ell([0.5, 0.19, 0.02], [0.27, 0.18, 0.05], { k: 0.006, rx: -30, rz: -6 });
      s.ball([0.63, 0.25, 0.03], 0.034, { cut: true, k: 0.004 });
      for (const [a, r] of [[0.36, 0.035], [0.44, 0.03], [0.53, 0.028]]) s.ell([a, 0.25, -0.03], [r, r * 0.7, 0.02], { k: 0.006 });
      for (let i = 0; i < 4; i++) s.limb([0.3, 0.05 + i * 0.012, 0.15 + i * 0.03], [0.72, 0.04 + i * 0.01, 0.05 + i * 0.06], 0.014, 0.011, { k: 0.003 });
    }, 0.026);
    // folding chair of crossed curved legs under his right hand
    const cx = -0.5;
    s.at({ pos: [-0.05, 0, 0.03], scale: 1.13 }, () => s.piece(() => {
      for (const z of [-0.26, 0.06]) for (const q of SIDES) {
        s.tube(spline([[cx + q * 0.28, 0.04, z], [cx + q * 0.2, 0.24, z], [cx - q * 0.02, 0.44, z], [cx - q * 0.22, 0.62, z], [cx - q * 0.27, 0.86, z], [cx - q * 0.25, 1.02, z]], 4), 0.036, { k: 0.01, squash: [[0, 0, 1], 0.9] });
        s.ell([cx + q * 0.29, 0.035, z], [0.06, 0.036, 0.045], { k: 0.012 });
      }
      for (const q of SIDES) { s.tube(spline([[cx - q * 0.25, 1.06, -0.36], [cx - q * 0.26, 1.09, -0.12], [cx - q * 0.26, 1.06, 0.1], [cx - q * 0.26, 1.0, 0.2]], 4), 0.042, { k: 0.01 }); s.ell([cx - q * 0.26, 0.99, 0.2], [0.05, 0.062, 0.045], { k: 0.01 }); s.ring([cx - q * 0.31, 0.99, 0.2], 0.032, 0.012, [1, 0, 0], { k: 0.004 }); }
      // seat and its fringe, a rosette on the crossing
      drape(s, [[[cx - 0.27, 0.68, 0.08], [cx, 0.62, 0.1], [cx + 0.27, 0.68, 0.08]], [[cx - 0.27, 0.66, -0.3], [cx, 0.6, -0.3], [cx + 0.27, 0.66, -0.3]]], { folds: 2, amp: 0.01, thick: 0.04, clear: false });
      for (let i = 0; i < 15; i++) { const x = cx - 0.27 + i * 0.0386; s.limb([x, 0.65, 0.12], [x + 0.004, 0.52 + 0.012 * (i % 2), 0.125], 0.018, 0.014, { k: 0.004 }); }
      for (let i = 0; i < 9; i++) { const a = (i / 8) * TAU; s.ball([cx + 0.2 + Math.cos(a) * 0.055 * (i ? 1 : 0), 0.7 + Math.sin(a) * 0.055 * (i ? 1 : 0), 0.14], 0.032, { k: 0.008 }); }
    }, 0.024));
    man(s, K, {
      ...STAND, headScale: 1.08, pelvis: [0.02, 0.95, 0], side: 2, twist: -6, lean: -3, head: { yaw: 30, pitch: 2, tilt: -3 }, age: 0.45, traits: { nose: 1.15, hook: 0.2, hollow: 0.2, brow: 1.15, eyes: 0.9 },
      footL: [0.14, 0.075, -0.02], footR: [-0.15, 0.075, 0.14], kneeL: [0.12, 0, 1], kneeR: [-0.3, 0, 1], toes: 24,
      handL: [0.03, 1.3, 0.19], elbowL: [0.9, -0.6, 0.1], palmL: { palm: [0.05, -0.1, -1], dir: [-0.9, 0.25, 0.1], curl: 0.2, spread: 0.15 },
      handR: [-0.55, 0.985, 0.05], elbowR: [-0.8, 0.1, -0.5], palmR: { palm: [0, -1, 0.1], dir: [-0.7, -0.15, 0.6], curl: 0.3, spread: 0.25 },
    }, (c) => {
      const { j, T } = c;
      // hose in hanging folds gathered below the knee, stockings and shoes with rosettes
      for (const sg of SIDES) {
        const [KN, F] = legOf(j, sg), P = T(sg * 0.09, -0.01, 0);
        around(s, [P, lerp(P, KN, 0.45), lerp(P, KN, 0.85), lerp(KN, F, 0.14), lerp(KN, F, 0.22)], [[0.125, 0.12], 0.112, 0.1, 0.09, 0.07], { folds: 7, amp: 0.026, top: 0.3, seed: 5 + sg, drift: 0.8, fall: 0.5 });
        s.limb(lerp(KN, F, 0.2), lerp(KN, F, 0.6), 0.05, 0.05, { k: 0.02 });
        s.ring(lerp(KN, F, 0.235), 0.053, 0.014, norm(sub(KN, F)), { k: 0.006, folds: { n: 9, amp: 0.004 } } as never);
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, p = lerp(KN, F, 0.27); s.ell(add(p, [Math.sin(a) * 0.056, 0.004 * (i % 2), Math.cos(a) * 0.056]), [0.017, 0.022, 0.017], { k: 0.006 }); }
        shoe(c, sg, { toe: 24, square: true, w: 0.05 });
        const a = sg * 24 * D2R, fr = add(F, [Math.sin(a) * 0.075, 0.018, Math.cos(a) * 0.075]);
        for (let i = 0; i < 8; i++) { const b = (i / 7) * TAU; s.ball(add(fr, [Math.cos(b) * 0.034 * (i ? 1 : 0), 0.014 + Math.sin(b) * 0.02 * (i ? 1 : 0), 0.012]), 0.017, { k: 0.005 }); }
      }
      // doublet with a ruffled sash
      vest(c, { w: 0.172, low: 0.0 });
      for (const sg of SIDES) sleeve(c, sg, 0.066, { amp: 0.02, folds: 7, end: 1.72 });
      const G = coat(c, { w: 0.195, waist: 0.185, front: [30, 32, 44, 58], hem: 0.6, flare: 0.3, folds: 7, amp: 0.03, back: 0.02 });
      c.p(() => {
        for (const e of [0, 1]) s.tube(G.slice(1).map((r) => r[e ? r.length - 1 : 0]), 0.018, { k: 0.004 });
        for (let i = 0; i < 9; i++) for (const r of [0, 1]) { const x = -0.15 + i * 0.0375, p = cling(s, T(x, 0.12 - r * 0.05 + 0.012 * Math.sin(i * 1.9), 0.24), 0.012); s.ell(p, [0.021, 0.034, 0.02], { k: 0.007, rz: 20 * Math.sin(i * 3) }); }
        for (const [x, l] of [[-0.03, 0.15], [0.03, 0.12], [-0.1, 0.13]]) s.tube([cling(s, T(x, 0.1, 0.24), 0.015), cling(s, T(x - 0.01, 0.1 - l * 0.6, 0.26), 0.02), cling(s, T(x, 0.1 - l, 0.27), 0.022)], [0.014, 0.022, 0.026], { k: 0.005, folds: { n: 5, amp: 0.004 } });
        for (let i = 0; i < 7; i++) s.ell(cling(s, T(0.01 + 0.008 * (i % 2), 0.45 - i * 0.045, 0.24), 0.004), [0.017, 0.012, 0.012], { k: 0.004 });
        for (const q of [-0.03, 0.045]) crease(c, [[q, 0.48], [q * 1.05, 0.3], [q, 0.15]], 0.007, { flat: true, k: 0.006 });
        // flat collar with lace edge, cuffs turned back
        for (const q of SIDES) { s.sheet([[T(q * 0.012, 0.6, 0.08), T(q * 0.06, 0.61, 0.04)], [T(q * 0.03, 0.545, 0.12), T(q * 0.105, 0.55, 0.07)]], 0.014, { k: 0.004 }); }
        for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) for (let i = 0; i < 9; i++) { const d = norm(sub(A, E)), x = norm(cross(d, [0.1, 0.3, 1])), y = cross(x, d), a = (i / 9) * TAU; s.ell(add(lerp(E, A, 0.84), add(mul(x, Math.cos(a) * 0.05), mul(y, Math.sin(a) * 0.05))), [0.017, 0.017, 0.017], { k: 0.007 }); }
      });
      // short cloak heaped on the left shoulder, hanging behind
      const cl = (rows: V3[][], o: object) => s.detail(() => drape(s, rows, { thick: 0.032, clear: 0.01, ...o }), 0.021 * K, 0.8);
      cl([
        [T(-0.02, 0.6, -0.12), T(0.1, 0.62, -0.08), T(0.21, 0.6, 0.0), T(0.16, 0.54, 0.12)],
        [T(-0.08, 0.4, -0.17), T(0.1, 0.45, -0.2), T(0.3, 0.42, -0.06), T(0.29, 0.4, 0.09)],
        [T(-0.12, 0.05, -0.2), T(0.1, 0.05, -0.25), T(0.33, 0.05, -0.1), T(0.33, 0.06, 0.05)],
        [T(-0.14, -0.42, -0.24), T(0.12, -0.44, -0.34), T(0.42, -0.4, -0.18), T(0.46, -0.32, 0.0)],
      ], { folds: 7, amp: 0.055, top: 0.25, seed: 11, hem: 0.03, thick: 0.045 });
      s.detail(() => { for (const k of [0, 1]) s.tube(spline([T(-0.04, 0.61 - k * 0.04, -0.12), T(0.1, 0.65 - k * 0.05, -0.06), T(0.2 + k * 0.04, 0.62 - k * 0.06, 0.02), T(0.16 + k * 0.03, 0.55 - k * 0.06, 0.13)], 4), [0.02, 0.026, 0.03, 0.034, 0.038, 0.04, 0.042, 0.042, 0.04, 0.038, 0.034, 0.028, 0.02], { k: 0.012, folds: { n: 4, amp: 0.006 } }); }, 0.021 * K, 0.8);
      c.f(() => {
        mass(c, { brow: 0.52, temple: 0.5, nape: -0.8, burns: -0.5, edge: 0.13, thick: (t) => 0.02 + 0.014 * Math.max(0, Math.sin((t - 20) * D2R)), curl: [0.034, 0.016, 0.0036] });
        // full curled beard and moustache
        const B = (x: number, y: number, z: number) => c.H(x, y, z);
        s.ell(B(0, -0.098, 0.062), [0.055, 0.05, 0.043], { k: 0.01 });
        for (const q of SIDES) { s.tube([B(q * 0.071, -0.03, 0.01), B(q * 0.063, -0.07, 0.03), B(q * 0.04, -0.105, 0.055)], [0.012, 0.018, 0.022], { k: 0.008 }); s.tube(spline([B(q * 0.004, -0.052, 0.104), B(q * 0.025, -0.06, 0.101), B(q * 0.048, -0.075, 0.082)], 3), [0.0085, 0.01, 0.0105, 0.01, 0.009, 0.007, 0.004], { k: 0.003 }); }
        for (let i = 0; i < 26; i++) { const a = -1.35 + (2.7 * ((i * 7) % 13)) / 12, r = Math.floor(i / 9), y = -0.085 - r * 0.026 - 0.006 * Math.cos(a * 2), w = 0.058 - r * 0.009, p: V3 = [Math.sin(a) * w, y, 0.05 + Math.cos(a) * 0.052], o = norm([Math.sin(a), -0.25, Math.cos(a)]); s.tube([add(p, mul(o, -0.004)), add(p, add(mul(o, 0.009), [0.007, -0.006, 0])), add(p, add(mul(o, 0.007), [0.002, -0.02, 0])), add(p, add(mul(o, 0.004), [-0.009, -0.014, 0]))].map((v) => B(...v)), [0.006, 0.0085, 0.0075, 0.005], { k: 0.003 }); }
      });
    }, 0.0165);
  });
}

// ------------------------------------------------------------------ Amerling
function amerling(s: Sculpt) {
  const m = '#f6f2e7';
  s.nearTris = 56000;
  s.farTris = 4500;
  s.stack([{ w: 1.45, d: 1.35, h: 0.3, m }, { w: 0.95, d: 0.95, h: 0.3, m }], 0);
  // shaft with sweeping feet on either side, plinth block in front
  s.stack([{ w: 0.43, d: 0.5, h: 0.11, m }], 0.6, 0, 0.05);
  s.stack([{ w: 0.41, d: 0.4, w2: 0.4, d2: 0.38, h: 1.02, m }], 0.6);
  for (const q of SIDES) for (const z of [0]) {
    const pr = Array.from({ length: 11 }, (_, i): V2 => { const t = i / 10; return [q * (0.2 + 0.2 * (1 - Math.cos(t * Math.PI / 2)) ** 1.0 * 1.0), 1.3 - 0.58 * Math.sin((t * Math.PI) / 2)]; });
    ribbonWall(s, pr.map(([, y]) => [q * 0.19, y]), pr, -0.17 + z, 0.1 + z, m);
    s.block([q * 0.3, 0.66, -0.035], [0.22, 0.12, 0.27], m);
  }
  s.block([0, 1.66, 0], [0.47, 0.03, 0.45], m);
  s.block([0, 1.79, 0], [0.54, 0.24, 0.5], m);
  s.frustum([[-0.27, -0.25], [0.27, -0.25], [0.27, 0.25], [-0.27, 0.25]], [[-0.19, -0.17], [0.19, -0.17], [0.19, 0.17], [-0.19, 0.17]], 1.91, 1.98, m);
  for (const [y, w, h] of [[1.875, 0.46, 0.016], [1.705, 0.46, 0.016]] as const) s.block([0, y, 0.255], [w, h, 0.014], m);
  for (const x of [-0.222, 0.222]) s.block([x, 1.79, 0.255], [0.016, 0.17, 0.014], m);
  letter(s, 'AMERLING', [0, 1.79, 0.251], 0.085, 0.39, m, { face: 'roman', depth: 0.008 });
  letter(s, 'J.BENK'.replace('.', ' '), [0.3, 0.52, 0.476], 0.035, 0.13, '#8a8676', { face: 'roman' });
  // palette with brushes and a branch of laurel in flat relief
  s.at({ pos: [0.0, 1.28, 0.194] }, () => {
    s.piece(() => {
      const rim: V3[] = [[-0.1, 0.05, 0], [-0.13, -0.03, 0], [-0.09, -0.13, 0], [0.0, -0.18, 0], [0.09, -0.14, 0], [0.12, -0.04, 0], [0.09, 0.0, 0], [0.04, -0.01, 0], [0.01, 0.03, 0], [-0.04, 0.07, 0]];
      s.ell([0, -0.06, -0.004], [0.115, 0.115, 0.018], { k: 0.01 });
      s.tube(spline([...rim, rim[0]], 3), 0.009, { k: 0.006 });
      s.ell([0.055, -0.05, 0.01], [0.022, 0.014, 0.02], { k: 0.003, cut: true });
      for (let i = 0; i < 5; i++) { const x = 0.0 + i * 0.022; s.limb([x - 0.02, -0.03, 0.012], [x + 0.03, 0.12 - i * 0.012, 0.01], 0.0065, 0.0075, { k: 0.002 }); }
      for (let i = 0; i < 3; i++) s.limb([-0.1 + i * 0.015, -0.13, 0.004], [-0.13 + i * 0.02, -0.21, 0.002], 0.006, 0.007, { k: 0.002 });
    }, 0.0105);
    for (let i = 0; i < 9; i++) leaf(s, [-0.06 + 0.014 * i, 0.06 + 0.02 * Math.sin(i * 0.9) + i * 0.007, 0.008], norm([Math.sin(i * 1.7), 0.8, 0]), [0, 0, 1], 0.075, 0.016, { m });
  });
  s.stack([{ w: 0.24, d: 0.22, h: 0.13, m }], 1.98);
  s.tone = m;
  const K = 1.3;
  s.at({ pos: [0, 2.1 - 1.1 * K, 0.0] }, () => man(s, K, {
    ...STAND, headScale: 1.08, girth: 1.0, twist: 2, head: { yaw: 50, pitch: 4 }, age: 0.85, traits: { nose: 1.2, hook: 0.15, hollow: 0.7, brow: 1.4, frown: 0.8, eyes: 0.8, long: 1.04 },
  }, (c) => {
    const { T } = c;
    vest(c, { w: 0.176, low: 0.05 });
    // coat hung open over the shoulders, sleeves empty
    const G = coat(c, { w: 0.24, waist: 0.235, front: [40, 42, 40, 40], hem: 0.85, flare: 0.26, folds: 7, amp: 0.02, seed: 6, clear: false, thick: 0.04 });
    c.p(() => {
      revers(c, G, { y: 0.1, w: 0.085, notch: 0.24 });
      necktie(c, 'bow');
      for (const [a, b, r, w] of [[0.05, 0.53, 24, 0.045], [-0.045, 0.545, -20, 0.045], [-0.03, 0.46, 55, 0.05], [0.0, 0.5, 80, 0.03]]) s.ell(T(a, b, 0.125), [w, 0.02, 0.019], { k: 0.006, rz: r });
      buttons(c, 0.012, 0.4, 0.012, 0.1, 6, 0.0125);
      crease(c, [[0.002, 0.44], [0.0, 0.25], [0.002, 0.08]], 0.006, { cut: true, k: 0.005 });
      // watch chain
      const ch = spline([[-0.12, 0.36, 0], [-0.05, 0.27, 0], [0.03, 0.19, 0], [0.1, 0.17, 0], [0.135, 0.19, 0]] as V3[], 5).map(([x, y]) => cling(s, T(x, y, 0.24), 0.002));
      ch.forEach((p, i) => i % 1 === 0 && s.ball(p, 0.0085, { k: 0.001 }));
      crease(c, [[-0.13, 0.2], [-0.04, 0.17], [0.05, 0.17], [0.13, 0.21]], 0.011);
      crease(c, [[-0.13, 0.12], [0, 0.1], [0.13, 0.13]], 0.011);
      for (const q of [0.3, 0.18]) stud(s, T(-0.17, q, 0.24), 0.013);
    });
    c.f(() => {
      mass(c, { brow: 0.6, temple: 0.62, thick: (t, u) => 0.013 + 0.02 * Math.max(0, Math.min(1, (t - 80) / 80)) + 0.012 * Math.abs(u), strands: 12, fine: 0.0026, locks: 6, deep: 0.009, sweep: 0.2, wave: 1.0, nape: -0.95, burns: -0.6, edge: 0.14 });
      // long pointed beard, moustache falling into it
      const B = c.H;
      s.ell(B(0, -0.1, 0.064), [0.046, 0.05, 0.04], { k: 0.012 });
      for (const q of SIDES) for (let i = 0; i < 5; i++) s.tube(spline([B(q * (0.066 - i * 0.012), -0.045 - i * 0.008, 0.03 + i * 0.014), B(q * (0.054 - i * 0.01), -0.09, 0.054 + i * 0.008), B(q * (0.032 - i * 0.006), -0.132, 0.074 + i * 0.004), B(q * (0.012 - i * 0.003), -0.168 - 0.004 * i, 0.082)], 3), [0.008, 0.0095, 0.0105, 0.011, 0.0115, 0.011, 0.01, 0.0085, 0.006, 0.0035], { k: 0.004 });
      for (const q of SIDES) for (const d of [0, 0.007]) s.tube(spline([B(q * 0.004, -0.051 - d, 0.103), B(q * 0.025, -0.06 - d, 0.1), B(q * 0.042, -0.082 - d, 0.086), B(q * 0.046, -0.105, 0.078)], 3), [0.006, 0.008, 0.009, 0.009, 0.0085, 0.008, 0.007, 0.006, 0.005, 0.003], { k: 0.003 });
    });
    saw(s, 1.1, { x: 0.3, y: 1.32, deg: 62 });
    for (const q of SIDES) s.slab([q * 0.8, 1.3, 0], [1.0, 1.4, 1], 0.03, { cut: true, k: 0.01 });
  }, 0.0165));
}

const w = { place: 'Stadtpark' };
export default works(
  { ...w, id: 'schubert', name: 'Franz Schubert monument', artist: 'Carl Kundmann, Theophil Hansen', year: '1872', photo: 'schubert', x: 717.3, z: 42.2, facing: 124,
    about: 'Schubert pauses while composing, pencil in hand and an open score on his lap. The Vienna Men’s Choral Society gave the monument; the marble reliefs stand for musical fantasy and for instrumental and vocal music.', build: schubert },
  { ...w, id: 'bruckner', name: 'Anton Bruckner monument', artist: 'Viktor Tilgner, Fritz Zerritsch', year: '1899', photo: 'bruckner', x: 724.3, z: 176.0, facing: 41,
    about: 'Bronze bust of the composer Anton Bruckner, modelled from life by Viktor Tilgner. The marble pedestal is new; a muse who once held out a laurel branch to him was taken away.', build: bruckner },
  { ...w, id: 'lehar', name: 'Franz Lehár monument', artist: 'Franz Coufal', year: '1980', photo: 'lehar', x: 588.7, z: 228.0, facing: 80,
    about: 'Marble bust of the operetta composer Franz Lehár, whose signature is set in gold on the pedestal.', build: lehar },
  { ...w, id: 'stolz', name: 'Robert Stolz monument', artist: 'Rudolf Friedl', year: '1980', photo: 'stolz', x: 681.1, z: 160.0, facing: 79,
    about: 'Bronze head of the operetta and film composer Robert Stolz before a screen of polished granite.', build: stolz },
  { ...w, id: 'makart', name: 'Hans Makart monument', artist: 'Viktor Tilgner, Fritz Zerritsch', year: '1898', photo: 'makart', x: 684.4, z: 128.0, facing: 124,
    about: 'The painter Hans Makart in the old Dutch costume he wore in the great pageant of 1879, his palette at his feet.', build: makart },
  { ...w, id: 'amerling', name: 'Friedrich von Amerling monument', artist: 'Johannes Benk', year: '1902', photo: 'amerling', x: 735.8, z: 67.2, facing: 74,
    about: 'Marble bust of the portrait painter Friedrich von Amerling; a palette with brushes and laurel adorns the shaft.', build: amerling },
);
