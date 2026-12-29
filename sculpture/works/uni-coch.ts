import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { cable, leaf } from '../ornament.ts';
import { SIDES as Q, man, mass, saw, type Ctx } from './park-lib.ts';
import { SIDES, TAU, add, cloth, figure, lerp, norm, spline, type Sculpt, type Side, type V3 } from './uni-lib.ts';

/** Monument of Georg Coch before the Postsparkasse: herm on a tapering pillar between two boys. The relief on its back could not be found on a photograph. */
const M = '#e9e2d2', DARK = '#ddd5c3';
const front = (y: number) => 0.375 - 0.03 * ((y - 2.36) / 2.69);

/** boy standing in profile, facing outwards; a bundle of ribbon and flowers in both hands. sg = -1: the viewer's left */
function boy(s: Sculpt, sg: Side) {
  s.at({ pos: [sg * 0.6, 2.31, 0.06], ry: sg * 82, scale: 1.24 }, () => {
    figure(s, 0.02, {
      child: true, dress: 'nude', hair: 'curly', headScale: 1.2, girth: 1.12, toes: 10, head: { pitch: 12, yaw: -sg * 4 }, side: sg * 3, traits: { hollow: -0.6 }, footL: [0.07, 0.05, sg > 0 ? 0.04 : -0.02], footR: [-0.07, 0.05, sg > 0 ? -0.02 : 0.05],
      handR: [-0.045, 0.79, 0.2], elbowR: [-1, -0.5, -0.4], holdR: [0, 1, 0.04], handL: [0.045, 0.72, 0.2], elbowL: [1, -0.5, -0.4], holdL: [0, 1, 0.04], gripRadius: 0.026,
    }, (c) => {
      const { j } = c, P = j.pelvis;
      // cloth slung round the hips, one end hanging behind the thigh
      cloth(s, 0.02, sg, [
        [add(P, [0.14, 0.03, -0.07]), add(P, [0.13, 0.05, 0.05]), add(P, [0.0, 0.0, 0.13]), add(P, [-0.13, -0.03, 0.06]), add(P, [-0.15, -0.02, -0.06]), add(P, [0, 0.03, -0.13])],
        [add(P, [0.15, -0.24, -0.07]), add(P, [0.14, -0.14, 0.06]), add(P, [0.0, -0.13, 0.135]), add(P, [-0.135, -0.2, 0.06]), add(P, [-0.155, -0.27, -0.06]), add(P, [0, -0.27, -0.14])],
      ], { folds: 7, amp: 0.026, top: 0.7, seed: 3 + sg, drift: 2.2, hem: 0.03, fall: 0.3 });
      cloth(s, 0.02, sg, [[add(P, [0.13, 0.03, 0.06]), add(P, [0.16, 0.03, -0.02]), add(P, [0.13, 0.04, -0.09])], [add(P, [0.15, -0.18, 0.06]), add(P, [0.18, -0.2, -0.03]), add(P, [0.13, -0.18, -0.11])], [add(P, [0.13, -0.38, 0.05]), add(P, [0.17, -0.44, -0.04]), add(P, [0.12, -0.36, -0.12])]], { folds: 4, amp: 0.035, top: 0.6, seed: 5, hem: 0.03 });
      if (sg > 0) for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.limb(lerp(a, b, -0.05), lerp(a, b, 0.55), 0.058, 0.06, { k: 0.02, folds: { n: 6, amp: 0.006, twist: 1 } });
    });
    s.piece(() => { // staff wound with ribbon, flowers bunched at its top, ends falling to the feet
      const at = (t: number): V3 => [0, 0.03 + t * 0.93, 0.225 + 0.02 * t];
      s.tube([at(0), at(0.5), at(0.98)], [0.026, 0.03, 0.03], { k: 0.006, folds: { n: 5, amp: 0.005, twist: 6 } });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, t = i / 25; s.ball(add(at(0.94 + 0.15 * t), [Math.sin(a) * 0.043 * (1 - t * 0.55), 0, Math.cos(a) * 0.043 * (1 - t * 0.55)]), 0.02, { k: 0.004 }); }
      for (const e of SIDES) { const p = spline([add(at(0.7), [e * 0.03, 0, 0.0]), add(at(0.5), [e * 0.05, 0, -0.01]), add(at(0.28), [e * 0.035, 0, 0.012]), add(at(0.06), [e * 0.055, 0, -0.01])], 5); s.tube(p, p.map((_, i) => 0.02 + 0.007 * Math.sin(i * 0.9 + e)), { k: 0.005, folds: { n: 4, amp: 0.004, twist: 2 } }); }
    }, 0.016);
  });
}

function coch(s: Sculpt) {
  s.tone = M; s.nearTris = 58000; s.farTris = 3600;
  // round step with a low wall on either side that rolls up at its end
  s.stack([{ r: 1.95, n: 40, h: 0.12, m: DARK }, { w: 2.7, d: 2.05, h: 0.14 }], 0);
  for (const q of SIDES) {
    for (let i = 0; i < 12; i++) { const at = (n: number): V3 => [1.25 + 0.066 * n, 0, 0.5 + 0.0033 * n * n], p = at(i), n = at(i + 1); s.block([q * (p[0] + n[0]) / 2, 0.17, (p[2] + n[2]) / 2], [0.078, 0.34, 0.34], M, { ry: (-q * Math.atan2(n[2] - p[2], n[0] - p[0]) * 180) / Math.PI }); }
    s.piece(() => { s.drum([q * 2.14, 0.25, 0.68], [q * 2.14, 0.25, 1.1], 0.17, { k: 0.01 }); s.slab([q * 2.14, 0.1, 0.89], [0.34, 0.3, 0.42], 0.02, { k: 0.01 }); s.ring([q * 2.14, 0.25, 1.1], 0.1, 0.016, [0, 0, 1], { k: 0.006 }); }, 0.026);
  }
  // block with a pier in front
  s.stack([{ w: 2.15, d: 1.55, h: 0.78 }], 0.26); s.stack([{ w: 1.16, d: 1.72, h: 0.84 }], 0.26); s.stack([{ w: 1.16, d: 1.72, w2: 1.08, d2: 1.62, h: 0.03 }], 1.1);
  // body narrowing in a hollow curve
  let y = 1.04; for (let i = 0; i < 7; i++) { const w = (t: number) => 1.6 + 0.27 * (1 - t) ** 2.4, d = (t: number) => 1.02 + 0.34 * (1 - t) ** 2.4, h = 1.18 / 7; s.stack([{ w: w(i / 7), d: d(i / 7), w2: w((i + 1) / 7), d2: d((i + 1) / 7), h }], y); y += h; }
  s.stack([{ w: 1.64, d: 1.06, h: 0.09 }], 2.22);
  y = 1.13; for (let i = 0; i < 7; i++) { const w = (t: number) => 0.92 + 0.13 * (1 - t) ** 2.4, d = (t: number) => 1.18 + 0.36 * (1 - t) ** 2.4, h = 0.99 / 7; s.stack([{ w: w(i / 7), d: d(i / 7), w2: w((i + 1) / 7), d2: d((i + 1) / 7), h }], y); y += h; }
  s.block([0, 1.96, 0.6], [0.86, 0.24, 0.05], M); s.block([0, 1.85, 0.612], [0.52, 0.05, 0.05], M);
  for (const q of SIDES) for (let i = 0; i < 5; i++) s.block([q * 0.34 + (i - 2) * 0.036, 1.77, 0.628], [0.02, 0.12, 0.03], M);
  // plaited band
  s.stack([{ w: 1.08, d: 1.3, h: 0.2 }], 2.12); s.stack([{ w: 1.12, d: 1.34, h: 0.03 }], 2.32);
  for (const z of [1, -1]) for (const p of [0, 1, 2]) cable(s, Array.from({ length: 49 }, (_, i): V3 => { const t = i / 48, a = t * TAU * 4 + (p * TAU) / 3; return [(-0.5 + t) * 1.02, 2.22 + 0.056 * Math.sin(a), z * (0.655 + 0.012 * Math.cos(a * 2))]; }), 0.02, { n: 5, m: M });
  // pillar, with a broader slab at its back up to the inscription
  const T = (yy: number) => 0.86 - 0.14 * ((yy - 2.35) / 2.7);
  s.stack([{ w: T(2.35), d: 0.75, w2: T(5.05), d2: 0.69, h: 2.7 }], 2.35); s.stack([{ w: 0.98, d: 0.5, w2: 0.88, d2: 0.48, h: 1.92 }], 2.35);
  s.stack([{ w: 0.52, d: 0.75, h: 0.06 }], 5.05);
  // two branches of laurel growing up its foot
  for (const q of SIDES) {
    const X = q * 0.255; cable(s, [[X, 2.4, front(2.4)], [X - q * 0.005, 2.9, front(2.9)], [X - q * 0.02, 3.34, front(3.34)]], (t) => 0.01 * (1 - 0.6 * t), { n: 5, m: M });
    for (let i = 0; i < 13; i++) { const yy = 2.47 + i * 0.066, w = 1 - 0.45 * (i / 13) ** 2; for (const e of SIDES) leaf(s, [X - q * 0.02 * (i / 13), yy, front(yy) + 0.004], norm([e * 0.42, 1, 0.12]), [0, 0, 1], 0.15 * w, 0.034 * w, { m: M, lift: 0.12 }); }
    leaf(s, [X - q * 0.02, 3.33, front(3.33) + 0.004], [0, 1, 0.05], [0, 0, 1], 0.13, 0.024, { m: M });
  }
  const say = (str: string, x: number, yy: number, h: number, w: number) => s.at({ pos: [0, 0, 0] }, () => letter(s, str, [x, yy, front(yy) - 0.002], h, w, M, { face: 'antiqua', depth: 0.018, fat: 0.02 }));
  say('D', -0.185, 4.13, 0.075, 0.055); say('R', -0.14, 4.15, 0.038, 0.028); say('GEORG', 0.05, 4.13, 0.075, 0.31); say('COCH', 0, 4.02, 0.115, 0.41); say('1842', -0.13, 3.915, 0.055, 0.155); say('1890', 0.13, 3.915, 0.055, 0.155); s.block([0, 3.915, front(3.915) + 0.006], [0.05, 0.009, 0.018], M);
  // wreath with the winged torch wound by a serpent
  const W: V3 = [0, 4.62, front(4.62)];
  for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, d = i / 34 < 0.5 ? 1 : -1, r = 0.262; for (const o of [-0.026, 0, 0.026]) leaf(s, [W[0] - Math.sin(a) * (r + o), W[1] - Math.cos(a) * (r + o), W[2] + 0.012], norm([-Math.cos(a) * d - Math.sin(a) * o * 9, Math.sin(a) * d - Math.cos(a) * o * 9, 0.16]), [0, 0, 1], 0.085, 0.021, { m: M, lift: 0.18 }); }
  s.at({ pos: W }, () => {
    s.piece(() => {
      s.tube([[0, -0.36, 0.0], [0, -0.05, 0.006], [0, 0.12, 0.006]], [0.012, 0.017, 0.022], { k: 0.004 });
      s.ell([0, 0.155, 0.01], [0.036, 0.03, 0.026], { k: 0.004 }); s.ring([0, 0.128, 0.008], 0.03, 0.008, [0, 1, 0], { k: 0.003 }); for (let i = -1; i < 2; i++) s.tube([[i * 0.014, 0.17, 0.01], [i * 0.022, 0.2, 0.012], [i * 0.012, 0.225 - 0.01 * Math.abs(i), 0.01]], [0.013, 0.014, 0.004], { k: 0.004 });
      const p = spline([[-0.13, -0.06, 0.008], [-0.15, -0.1, 0.012], [-0.09, -0.125, 0.016], [0.0, -0.06, 0.03], [0.09, -0.055, 0.016], [0.1, -0.11, 0.012], [0.03, -0.14, 0.022], [-0.05, -0.165, 0.012], [-0.03, -0.2, 0.012], [0.04, -0.2, 0.022], [0.03, -0.25, 0.01]], 5); s.tube(p, p.map((_, i) => 0.017 - 0.009 * (i / p.length)), { k: 0.003 }); s.ell([-0.115, -0.045, 0.012], [0.026, 0.015, 0.014], { k: 0.004 });
      for (const q of SIDES) for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const t = i / 5, a: V3 = [q * (0.03 + 0.025 * i), 0.055 + 0.03 * Math.sin(t * 2) + r * 0.028, 0.006 + r * 0.008], b = add(a, [q * (0.035 + 0.055 * t) * (1 - r * 0.45), (-0.09 + 0.075 * t) * (1 - r * 0.45), -0.004]); s.tube([a, lerp(a, b, 0.6), b], [0.013, 0.013, 0.006], { k: 0.003 }); }
    }, 0.0115);
  });
  for (const q of SIDES) cable(s, spline([[q * 0.01, 4.33, front(4.33) + 0.01], [q * 0.05, 4.3, front(4.3) + 0.01], [q * 0.03, 4.24, front(4.24) + 0.01], [q * 0.012, 4.2, front(4.2) + 0.008]], 5), 0.0065, { n: 5, m: M });
  // the herm: bare chest cut square
  const K = 1.94, Y = 5.02;
  s.at({ pos: [0, Y - 1.3 * K, -0.02] }, () => man(s, K, {
    muscle: 0.35, hair: 'none', handL: [0.34, 0.92, -0.02], handR: [-0.34, 0.92, -0.02], headScale: 1.05, girth: 0.98, head: { yaw: -3, pitch: -2 }, age: 0.45, traits: { nose: 1.1, hook: 0.2, long: 1.05, jaw: 0.95, chin: 1.05, hollow: 0.45, brow: 1.2, frown: 0.25, eyes: 0.95 },
  }, (c0) => {
    const c: Ctx = { ...c0, f: (fn: () => void) => s.detail(() => s.at({ pos: [c0.j.head[0] * -0.05, c0.j.head[1] * -0.05, c0.j.head[2] * -0.05], scale: 1.05 }, fn), 0.0052 * s.scale, 0.8), p: (fn: () => void) => s.detail(fn, 0.0095 * s.scale, 0.7) }, H = c.H;
    s.slab(c.T(0, 0.33, 0.0), [0.36, 0.22, 0.34], 0.03, { k: 0.05 }); for (const q of Q) { s.tube([c.T(q * 0.016, 0.492, 0.086), c.T(q * 0.036, 0.56, 0.052), c.T(q * 0.052, 0.63, 0.0)], [0.01, 0.014, 0.01], { k: 0.022 }); s.tube([c.T(q * 0.02, 0.484, 0.09), c.T(q * 0.09, 0.496, 0.08), c.T(q * 0.17, 0.51, 0.03)], [0.011, 0.011, 0.009], { k: 0.022 }); }
    c.f(() => {
      mass(c, { brow: 0.62, temple: 0.74, thick: (t) => 0.006 + 0.014 * Math.max(0, Math.sin((t - 35) * Math.PI / 180)), strands: 13, fine: 0.002, locks: 5, deep: 0.005, sweep: 0.25, wave: 1.1, nape: -0.92, burns: -0.95 });
      for (const q of Q) for (let i = 0; i < 6; i++) { const t = i / 5, y0 = -0.05 - 0.012 * t; const p = spline([H(q * 0.003, y0 + 0.002, 0.1), H(q * 0.02, y0 - 0.005, 0.1), H(q * 0.037, y0 - 0.014 - 0.006 * t, 0.088), H(q * 0.047, y0 - 0.017 - 0.008 * t + 0.004, 0.077), H(q * 0.054, y0 - 0.012 - 0.01 * t, 0.069)], 3); s.tube(p, p.map((_, k) => 0.0054 * (0.75 + 0.5 * Math.sin((k / p.length) * 2.6)) * (1 - 0.75 * (k / (p.length - 1)) ** 3)), { k: 0.002 }); }
      for (let i = -2; i <= 2; i++) s.tube([H(i * 0.0035, -0.082, 0.092), H(i * 0.0035, -0.094, 0.094), H(i * 0.002, -0.106, 0.09)], [0.0035, 0.0045, 0.002], { k: 0.002 });
    });
    saw(s, 1.3);
    for (const q of Q) s.slab([q * (0.182 + 0.5), 1.35, 0], [1.0, 1.2, 1.2], 0.006, { cut: true, k: 0.004 });
    s.slab([0, 1.35, 0.17 + 0.5], [1.4, 0.36, 1], 0.006, { cut: true, k: 0.01 }); s.slab([0, 1.35, -0.18 - 0.5], [1.4, 0.36, 1], 0.006, { cut: true, k: 0.01 });
  }, 0.0145));
  boy(s, -1); boy(s, 1);
}
export default works({ id: 'uni-coch', name: 'Georg Coch monument', place: 'Georg-Coch-Platz', artist: 'Johann Scherpe, Rudolf Bernt', year: '1913', about: 'Bust of Georg Coch, founder of the Austrian postal savings bank, on a pillar between two boys, before Otto Wagner’s Postsparkasse.', x: 894.1, z: -428.8, facing: 91.7, photo: 'uni-coch', build: coch });
