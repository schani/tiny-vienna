import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, festoon, leaf, moulding, plate, scroll } from '../ornament.ts';
import { SIDES, bodice, buttons, coat, cord, crease, face, man, mass, pulls, revers, rise, say, shoe, sleeve, stud, tress, trousers, vest, type Ctx, type V2 } from './park-lib.ts';
import { inscribe, letter } from '../letters.ts';
import { throwOver } from './rest-lib.ts';

/** Men in bronze on their pedestals. */
const B = 'bronze', STONE = '#a9ab9d';
void bodice; void throwOver;

/** long beard falling over the chest as wavy strands: `long` below the chin, `wide` half width at its middle */
function longBeard(c: Ctx, long: number, wide: number, on: (x: number, y: number) => V3) {
  const { s, H } = c;
  s.tube([H(0, -0.085, 0.07), H(0, -0.13, 0.08), on(0, -0.24), on(0, -0.13 - long * 0.8)], [0.055, 0.058, 0.05, 0.02], { k: 0.012, squash: [[0, 0, 1], 0.7] });
  for (const q of SIDES) for (let i = 0; i < 7; i++) {
    const u = (i + 0.4) / 7, w = Math.sin(i * 2.7) * 0.008;
    const a = [H(q * (0.071 - 0.058 * u), -0.028 - 0.03 * u, 0.012 + 0.078 * u), H(q * (0.068 - 0.05 * u), -0.075 - 0.02 * u, 0.045 + 0.05 * u), on(q * wide * (1 - 0.95 * u) + w, -0.16 - 0.03 * u), on(q * wide * 0.95 * (1 - 0.9 * u) - w, -0.13 - long * 0.45), on(q * wide * 0.6 * (1 - 0.85 * u) + w, -0.13 - long * (0.78 + 0.22 * u))];
    const p = spline(a, 5); s.tube(p, p.map((_, k) => (0.013 - 0.002 * u) * (0.7 + 0.5 * Math.sin((k / p.length) * 3) ) * (1 - 0.6 * (k / p.length) ** 4)), { k: 0.0045 });
  }
  // moustache over the lip
  for (const q of SIDES) for (let e = 0; e < 3; e++) s.tube(spline([H(q * 0.004, -0.046 - e * 0.004, 0.106), H(q * 0.026, -0.054 - e * 0.005, 0.104), H(q * 0.048, -0.075 - e * 0.004, 0.09), H(q * 0.06, -0.105 - e * 0.004, 0.08)], 4), 0.0075, { k: 0.003 });
}

function schmidt(s: Sculpt) {
  s.nearTris = 58000; s.farTris = 4200; s.tone = STONE;
  const sq = (g: number): V2[] => [[-g / 2, g / 2], [g / 2, g / 2], [g / 2, -g / 2], [-g / 2, -g / 2]];
  s.stack([{ w: 4.1, d: 4.1, h: 0.26, m: STONE }, { w: 3.1, d: 3.1, h: 0.28, m: STONE }], 0);
  rise(s, sq, [[0.54, 1.98], [0.86, 1.98], [0.9, 2.08], [0.98, 2.08], [1.0, 1.98], [1.1, 1.86], [1.16, 1.86], [1.24, 1.68], [1.42, 1.5], [1.46, 1.42], [2.98, 1.14], [3.0, 1.2], [3.06, 1.2], [3.08, 1.14], [3.2, 1.16], [3.24, 1.28], [3.36, 1.3], [3.4, 1.2]], STONE);
  s.nearOnly(() => { for (let r = 0; r < 4; r++) s.at({ ry: r * 90 }, () => { for (let i = 0; i < 11; i++) boss(s, [(i - 5) * 0.108, 3.15, 0.585], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.042, 0.06, 0.035], { m: STONE, n: 8, front: null }); }); });
  // dark tablet, slanting with the pedestal
  s.at({ pos: [0, 2.24, 0.655], rx: -5.3 }, () => {
    s.block([0, 0, 0], [0.86, 1.12, 0.05], STONE); s.block([0, 0, 0.02], [0.72, 0.98, 0.03], '#3a3128');
    say(s, 'Friedrich', [0, 0.2, 0.037], 0.15, -0.56, 'gold', { face: 'textura', depth: 0.008 });
    say(s, 'Freiherr von', [0, 0.0, 0.037], 0.085, -0.46, 'gold', { face: 'textura', depth: 0.006 });
    say(s, 'Schmidt.', [0, -0.27, 0.037], 0.17, -0.58, 'gold', { face: 'textura', depth: 0.008 });
  });
  s.tone = B;
  s.block([0, 3.46, 0], [1.08, 0.13, 1.08], B);
  s.at({ pos: [-0.06, 3.52, -0.02], scale: 1.66 }, () => {
    // gothic pier under his left hand, foliage on its capital
    s.at({ pos: [0.36, 0, -0.16] }, () => {
      rise(s, (g) => [[-g, g * 0.5], [-g * 0.5, g], [g * 0.5, g], [g, g * 0.5], [g, -g * 0.5], [g * 0.5, -g], [-g * 0.5, -g], [-g, -g * 0.5]], [[0, 0.1], [0.08, 0.1], [0.12, 0.07], [0.62, 0.062], [0.66, 0.08], [0.69, 0.065], [0.78, 0.095], [0.8, 0.115], [0.86, 0.12]], B);
      s.nearOnly(() => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, o: V3 = [Math.sin(a), 0, Math.cos(a)]; leaf(s, [o[0] * 0.08, 0.68, o[2] * 0.08], norm([o[0] * 0.5, 1, o[2] * 0.5]), o, 0.13, 0.03, { m: B, front: null, lift: 0.6 }); } });
    });
    man(s, 1, {
      muscle: 0, hair: 'none', headScale: 1.04, pelvis: [-0.02, 0.95, -0.02], lean: -1, twist: 4, age: 0.75, girth: 1.02,
      head: { yaw: 2, pitch: 6, tilt: 2 }, traits: { nose: 1.12, long: 1.02, brow: 1.15, hollow: 0.35, frown: 0.3, eyes: 0.95 },
      footL: [0.11, 0.075, 0.2], kneeL: [0.15, 0, 1], footR: [-0.15, 0.075, -0.06], kneeR: [-0.25, 0, 1], toes: 16,
      handR: [-0.4, 1.02, 0.28], elbowR: [-0.6, -0.8, -0.35], palmR: { palm: [0.25, 0.9, 0.35], dir: [-0.55, -0.2, 0.8], curl: 0.3, spread: 0.3 },
      handL: [0.32, 0.98, 0.0], elbowL: [0.9, 0.2, -0.3], palmL: { palm: [-0.7, -0.3, -0.4], dir: [0.1, -0.9, 0.35], curl: 0.45, spread: 0.15 },
    }, (c) => {
      const { T, j } = c;
      vest(c, { w: 0.2, low: -0.05, amp: 0.006 });
      trousers(c, { r: 0.09, amp: 0.018, hem: 0.08 });
      for (const sg of SIDES) shoe(c, sg, { toe: 16 });
      for (const sg of SIDES) sleeve(c, sg, 0.07, { amp: 0.017, folds: 6, end: 1.86 });
      const inner = coat(c, { w: 0.208, waist: 0.2, hem: 0.72, flare: 0.225, front: [32, 26, 24, 42], amp: 0.012, folds: 6, seed: 9, thick: 0.024 });
      const G = coat(c, { w: 0.225, waist: 0.222, hem: 0.33, flare: 0.28, front: [40, 36, 38, 40], amp: 0.026, folds: 9, seed: 4, thick: 0.028 });
      void inner;
      c.p(() => {
        revers(c, G, { y: 0.1, w: 0.075, notch: 0.24, t: 0.02 });
        buttons(c, 0.0, 0.28, 0.0, -0.02, 5, 0.012); pulls(c, 0.1);
        // watch chain, buttons of the coat
        for (const q of SIDES) cord(s, spline([[0.01, 0.12], [q * 0.05, 0.085], [q * 0.1, 0.11]] as V2[] as unknown as V3[], 1).length ? [face(c, 0.01, 0.12), face(c, q * 0.045, 0.085), face(c, q * 0.09, 0.1)] : [], 0.006);
        for (const y of [0.34, 0.22, 0.1]) stud(s, face(c, 0.175, y), 0.015);
        for (const q of SIDES) crease(c, [[q * 0.17, 0.42], [q * 0.19, 0.25], [q * 0.18, 0.05]], 0.012);
        // compasses hanging from the fingers
        const g = add(j.handL, [0.0, -0.09, 0.05]); s.ball(g, 0.018, { k: 0.003 }); for (const e of SIDES) s.tube([g, add(g, [0.02 * e, -0.12, 0.03 + 0.02 * e]), add(g, [0.035 * e, -0.21, 0.04 + 0.03 * e])], [0.011, 0.008, 0.0035], { k: 0.003 });
      });
      c.f(() => {
        mass(c, { brow: 0.78, temple: 0.72, thick: (t, u) => 0.003 + 0.01 * Math.abs(u) ** 2 + 0.005 * Math.max(0, (t - 110) / 90), strands: 12, fine: 0.0018, locks: 5, deep: 0.003, sweep: 0.3, nape: -0.9, burns: -0.4 });
        for (let i = 0; i < 3; i++) tress(c, [[0.07, 0.07 - i * 0.02, 0.03 - i * 0.024], [0.084, 0.05 - i * 0.02, 0.008 - i * 0.026], [0.083, 0.02 - i * 0.018, -0.016 - i * 0.024]], 0.013, 4, true, 0.6);
        longBeard(c, 0.31, 0.092, (x, y) => { const h = c.H(x, y, 0.09), p: V3 = [h[0], h[1], h[2]]; return add(face(c, p[0] - j.pelvis[0], p[1] - j.pelvis[1], 0.022), [0, 0, 0]); });
        // knitted brows
        for (const q of SIDES) for (let i = 0; i < 3; i++) s.tube([c.H(q * (0.012 + i * 0.004), 0.028 + i * 0.003, 0.099), c.H(q * 0.034, 0.036 + i * 0.002, 0.094), c.H(q * 0.052, 0.027 + i * 0.002, 0.078)], [0.004, 0.006, 0.003], { k: 0.002 });
      });
    });
  });
}
void cable; void scroll; void lerp; void mul; void sub;


/** bust with bare or dressed shoulders on its own foot at y0: figure of scale K, cut at torso height `cut`, the sides sawn off aslant */
function bust(s: Sculpt, y0: number, K: number, o: Parameters<typeof man>[2], cut: number, half: number, foot: number, dress: (c: Ctx) => void, z = 0, slope = 0.9) {
  const detail = s.detail; s.detail = function <T>(this: Sculpt, fn: () => T, cell: number, ao?: number): T { return detail.call(this, fn, cell > 0.0055 && cell < 0.0095 ? cell * 0.6 : cell, ao) as T; } as typeof s.detail;
  s.at({ pos: [0, y0 - (0.96 + cut) * K, z] }, () => man(s, K, { hair: 'none', handL: [0.36, 0.92, -0.04], handR: [-0.36, 0.92, -0.04], ...o }, (c0) => {
    s.detail = detail;
    // these heads stand near the eye: finer cells than the kit's
    const c: Ctx = { ...c0, f: (fn: () => void) => s.detail(fn, 0.0048 * s.scale, 0.8), p: (fn: () => void) => s.detail(fn, 0.0088 * s.scale, 0.7) };
    dress(c);
    const a = Math.atan2(half - foot, (half - foot) * slope), L = 0.8, d: V3 = [Math.sin(a), Math.cos(a), 0], n: V3 = [Math.cos(a), -Math.sin(a), 0], y = 0.96 + cut;
    s.slab([0, y - 0.5, 0], [3, 1, 2], 0.003, { cut: true, k: 0.003 });
    for (const q of SIDES) {
      const c0: V3 = [q * (foot + d[0] * (L / 2 - 0.1) + n[0] * 0.5), y + d[1] * (L / 2 - 0.1) + n[1] * 0.5, 0];
      s.slab(c0, [1, L, 2], 0.004, { cut: true, k: 0.004, basis: [[n[0] * q, n[1], 0], [d[0] * q, d[1], 0], [0, 0, 1]] });
      s.slab([q * (half + 0.5), y + 0.35, 0], [1, 1.4, 2], 0.02, { cut: true, k: 0.012 });
    }
  }, 0.0145));
}

/** Theophil Hansen, bust on a pillar of red granite with gilt ornaments, against the wall of the Parliament ramp (gilding renewed) */
function hansen(s: Sculpt) {
  s.nearTris = 56000; s.farTris = 1800;
  const G = '#4d302b', D = 'graniteDark', A = 'gold', zb = -0.05, F = { m: A, front: [0, 0, 1] as V3 };
  const box = (w0: number, w1: number, y0: number, y1: number, m: string) => { const q = (w: number): V2[] => { const d = w * 0.78; return [[-w / 2, d / 2 + zb], [w / 2, d / 2 + zb], [w / 2, -d / 2 + zb], [-w / 2, -d / 2 + zb]]; }; s.frustum(q(w0), q(w1), y0, y1, m); };
  s.block([0, 0.225, -0.05], [1.54, 0.45, 1.1], D);
  box(0.97, 0.97, 0.45, 0.62, G); box(0.91, 0.91, 0.62, 0.83, G); box(0.77, 0.67, 0.93, 1.99, G);
  // gilt moulding of eggs above the base
  for (const [w0, w1, y0, y1, n] of [[0.9, 0.79, 0.83, 0.93, 17], [0.86, 0.9, 2.21, 2.265, 28]] as const) {
    box(w0, w1, y0, y1, A); const up = w1 > w0;
    s.nearOnly(() => { for (const [ry, w, d, k] of [[0, w0, w0 * 0.78, n], [90, w0 * 0.78, w0, Math.round(n * 0.78)], [-90, w0 * 0.78, w0, Math.round(n * 0.78)]] as const) for (let i = 0; i < k; i++) s.at({ pos: [0, 0, zb], ry }, () => { const x = ((i + 0.5) / k - 0.5) * (up ? w : w * 0.93), t = d / 2 + (w1 - w0) * (ry ? 0.5 : 0.39) * 0.5; boss(s, [x, (y0 + y1) / 2 - 0.004, t], [1, 0, 0], [0, 1, 0], [0, 0, 1], [w / k * 0.36, (y1 - y0) * 0.36, 0.014], { m: A, n: 8 }); cable(s, [[x - w / k * 0.44, y1 - 0.012, t + (up ? 0.012 : -0.012)], [x - w / k * 0.38, y0 + 0.022, t], [x, y0 + 0.008, t + 0.006], [x + w / k * 0.38, y0 + 0.022, t], [x + w / k * 0.44, y1 - 0.012, t + (up ? 0.012 : -0.012)]], 0.005, { m: A, n: 4 }); }); });
  }
  s.nearOnly(() => { inscribe(s, [['THEOPHIL HANSEN', 0.058, 1.755, -0.6], ['MDCCCXIII–MDCCCXCI', 0.048, 1.615, -0.54]], 0.301 + zb - 0.0, '#c8a99b', { face: 'roman', bend: undefined, on: (_x, y) => (1.99 - y) * 0.039 + -0.038 }); });
  // frieze with its two narrow gilt bands, cornice slab
  box(0.72, 0.72, 1.985, 2.005, G); box(0.62, 0.62, 2.0, 2.14, G); box(0.64, 0.66, 2.1, 2.13, A); box(0.84, 0.86, 2.13, 2.21, G);
  // block behind the palmettes, stepped foot of the bust
  box(0.6, 0.6, 2.265, 2.5, D); box(0.46, 0.45, 2.5, 2.555, 'graniteGrey'); box(0.41, 0.38, 2.555, 2.59, 'graniteGrey');
  { const pr: V2[] = [[2.59, 0.36], [2.615, 0.31], [2.66, 0.285], [2.7, 0.295], [2.725, 0.33], [2.75, 0.335]]; for (let i = 0; i + 1 < pr.length; i++) box(pr[i][1], pr[i + 1][1], pr[i][0], pr[i + 1][0], 'graniteGrey'); }
  const z1 = 0.6 * 0.39 + zb, y0 = 2.27;
  // acroteria standing over the corners, seen from the side: pointed shell with a rim, palmette in it
  for (const q of SIDES) s.at({ pos: [q * 0.345, y0, zb + 0.13], ry: q * 80 }, () => {
    const out = arcs(0.115, 0.26); plate(s, out, -0.014, 0.012, { m: A, front: null }); moulding(s, out, 0.012, [[0, 0], [0.004, 0.012], [-0.012, 0.014], [-0.018, 0]], { m: A });
    s.nearOnly(() => { for (let i = -4; i <= 4; i++) { const a = i * 0.27, l = 0.165 - Math.abs(i) * 0.012; cable(s, spline([[Math.sin(a) * 0.02, 0.06, 0.016], [Math.sin(a) * l * 0.55, 0.06 + Math.cos(a) * l * 0.6, 0.022], [Math.sin(a) * l * 0.72 + Math.sign(i) * 0.012, 0.06 + Math.cos(a) * l, 0.016]], 4), (t) => 0.005 + 0.006 * t, { m: A, n: 5 }); } for (const e of SIDES) { scroll(s, [e * 0.05, 0.045, 0.014], [e, 0, 0], [0, 1, 0], 0.026, 1, F); leaf(s, [e * 0.02, 0.01, 0.018], [e * 0.6, 0.8, 0.1], [0, 0, 1], 0.075, 0.035, F); } boss(s, [0, 0.215, 0.016], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.013, 0.013, 0.01], F); });
  });
  // fan leaves on the corners, flower with tendrils between
  for (const q of SIDES) for (let i = 0; i < 9; i++) { const a = (-62 + i * 15.5) * Math.PI / 180; leaf(s, [q * 0.225, y0 + 0.02, z1 + 0.03], [Math.sin(a) * 0.9 - q * 0.05, Math.cos(a), 0.28], [0, 0, 1], 0.2 - Math.abs(i - 4) * 0.012, 0.027, { ...F, front: null, far: true, lift: 0.02 }); }
  for (let i = 0; i < 7; i++) { const a = (-66 + i * 22) * Math.PI / 180; leaf(s, [0, y0 + 0.01, z1 + 0.015], [Math.sin(a), Math.cos(a) * 0.8, 0.2], [0, 0, 1], 0.1 - Math.abs(i - 3) * 0.006, 0.026, { ...F, far: true }); }
  cable(s, [[0, y0 + 0.05, z1 + 0.012], [0, y0 + 0.2, z1 + 0.014]], 0.006, { ...F, n: 5 });
  for (const q of SIDES) for (const [x, y, r, a] of [[0.06, 0.12, 0.034, 1], [0.1, 0.19, 0.028, 1], [0.045, 0.215, 0.018, -1]] as const) { cable(s, spline([[0, y0 + 0.05, z1 + 0.012], [q * x * 0.35, y0 + y * 0.75, z1 + 0.014], [q * (x - r * 0.6), y0 + y + r * 0.7, z1 + 0.014]], 5), 0.005, { ...F, n: 4 }); scroll(s, [q * x, y0 + y, z1 + 0.012], [-q, 0, 0], [0, a, 0], r, 1, { ...F, w: 0.011 }); leaf(s, [q * x * 0.7, y0 + y * 0.6, z1 + 0.012], [q, 0.5, 0.2], [0, 0, 1], 0.05, 0.016, F); }
  for (let i = 0; i < 10; i++) { const a = i * 0.628; leaf(s, [0, y0 + 0.225, z1 + 0.02], [Math.cos(a), Math.sin(a), 0.15], [0, 0, 1], 0.036, 0.013, F); } boss(s, [0, y0 + 0.225, z1 + 0.024], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.013, 0.013, 0.012], F);
  // laurel garland slung over the cornice, its ribbons fluttering, torches at the sides
  const zf = 0.36 + zb, U: V3[] = spline([[-0.29, 2.37, zf - 0.1], [-0.275, 2.28, zf + 0.0], [-0.21, 2.14, zf + 0.015], [-0.1, 2.06, zf - 0.02], [0, 2.035, zf - 0.03], [0.1, 2.06, zf - 0.02], [0.21, 2.14, zf + 0.015], [0.275, 2.28, zf + 0.0], [0.29, 2.37, zf - 0.1]], 5);
  festoon(s, U, (t) => 0.036 + 0.03 * Math.sin(t * Math.PI), { m: A, leaf: 0.06, wide: 0.3, front: null });
  for (const q of SIDES) {
    for (const t of [0.02, 0.05]) s.ring([q * (0.268 - t * 0.2), 2.24 - t * 1.4, zf + 0.002], 0.046, 0.007, [q * 0.35, 1, 0], { m: A });
    s.piece(() => { for (const [a, b, c1, d] of [[[0.25, 2.2, 0.0], [0.3, 2.12, 0.02], [0.25, 2.06, 0.0], [0.31, 2.0, 0.015]], [[0.19, 2.2, -0.02], [0.13, 2.16, 0.01], [0.16, 2.11, 0.0], [0.09, 2.2, 0.0]], [[0.22, 2.1, -0.03], [0.2, 2.03, 0.0], [0.26, 2.0, 0.01], [0.2, 1.985, 0.0]]] as V3[][]) { const p = spline([a, b, c1, d].map(([x, y, z]): V3 => [q * x, y, zf - 0.03 + z]), 6); s.tube(p, p.map((_, i) => 0.019 * Math.sin(0.35 + (i / p.length) * 2.5)), { k: 0.003, m: A, squash: [[0.3 * q, 0.2, 1], 0.4] }); } }, 0.008);
    s.piece(() => { s.tube([[q * 0.33, 2.06, zb + 0.16], [q * 0.4, 2.06, zb + 0.16], [q * 0.45, 2.07, zb + 0.16], [q * 0.47, 2.095, zb + 0.16]], [0.018, 0.026, 0.017, 0.006], { m: A, k: 0.006 }); s.ring([q * 0.36, 2.06, zb + 0.16], 0.022, 0.007, [1, 0, 0], { m: A }); }, 0.0085);
  }
  s.tone = 'bronzeDark';
  bust(s, 2.75, 1.21, {
    muscle: 0.5, girth: 1.12, age: 0.4, headScale: 1.15, head: { yaw: -5, pitch: -4 }, traits: { nose: 1.18, hook: 0.2, long: 1.02, jaw: 1.05, brow: 1.2, hollow: 0.1, eyes: 0.95, frown: 0.12 },
  }, 0.335, 0.285, 0.135, (c) => {
    s.limb(c.T(0, 0.3, 0), c.T(0, 0.46, 0), 0.13, 0.13, { k: 0.03 });
    c.f(() => {
      // hair combed back from the high forehead, falling in waves over ears and nape
      mass(c, { brow: 0.72, temple: 0.9, thick: (t) => 0.012 + 0.006 * Math.min(1, t / 100), strands: 22, fine: 0.0016, locks: 8, deep: 0.004, sweep: 0.35, wave: 0.01, nape: -1.3, burns: -0.5 });
      const { H } = c; let n = 0;
      for (const q of SIDES) for (let k = 0; k < 11; k++) { const u = k / 10, z = -0.115 * u, w = Math.sin(k * 2.3) * 0.007, e = 0.018 * Math.cos(k * 1.9); const p = spline([H(q * (0.05 - 0.02 * u), 0.105 + 0.01 * u, 0.058 + z), H(q * 0.08, 0.078, 0.028 + z), H(q * (0.094 + w), 0.03, -0.002 + z), H(q * (0.087 + w), -0.012, 0.006 + z * 0.95), H(q * (0.104 - w), -0.05, -0.006 + z * 0.9), H(q * (0.098 + w), -0.082 - 0.01 * (n++ % 3), -0.03 + z * 0.75), H(q * (0.106 + w), -0.1, -0.015 + e + z * 0.7), H(q * 0.1, -0.09, 0.002 + e + z * 0.7)], 4); s.tube(p, p.map((_, i) => 0.0125 * Math.sin(0.5 + (i / p.length) * 2.45)), { k: 0.0032 }); }
      for (let k = 0; k < 7; k++) { const x = (k - 3) * 0.017, h = 0.008 * Math.sin(k * 2); const p = spline([H(x * 0.9, 0.082 + h * 0.3, 0.083), H(x * 1.1 + 0.004, 0.107 + h * 0.5, 0.066), H(x * 1.35 + 0.008, 0.123 + h * 0.5, 0.025), H(x * 1.5, 0.122, -0.035)], 5); s.tube(p, p.map((_, i) => 0.0115 * Math.sin(0.4 + (i / p.length) * 2.4)), { k: 0.0035 }); }
      for (let k = 0; k < 8; k++) { const x = (k - 3.5) * 0.02, p = spline([H(x, 0.08, -0.085), H(x * 1.15, 0.0, -0.112), H(x * 1.2, -0.06, -0.105), H(x * 1.1, -0.115, -0.1)], 5); s.tube(p, p.map((_, i) => 0.016 * Math.sin(0.5 + (i / p.length) * 2.3)), { k: 0.004 }); }
      fullBeard(c, 0.035);
    });
  }, -0.04, 0.55);
}
/** pointed-arch outline, half width w, height h, from below left round to below right */
const arcs = (w: number, h: number): V2[] => { const r: V2[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; r.push([-w * Math.cos(t * 1.5707) ** 0.8, h * (0.12 + 0.88 * Math.sin(t * 1.5707) ** 1.2)]); } return [[-w * 0.72, 0], ...r, ...r.slice(0, -1).reverse().map(([x, y]): V2 => [-x, y]), [w * 0.72, 0]]; };
/** full beard close to jaw and chin with curling ends, heavy moustache swept down to both sides; len = below the chin */
function fullBeard(c: Ctx, len: number, o: { wide?: number; curl?: number; stache?: number } = {}) {
  const { s, H } = c, { wide = 1, curl = 1, stache = 1 } = o;
  s.tube([H(0, -0.092, 0.07), H(0, -0.112 - len * 0.35, 0.08), H(0, -0.112 - len * 0.75, 0.074)], [0.038, 0.034, 0.024], { k: 0.014 });
  for (const q of SIDES) {
    s.tube([H(q * 0.066 * wide, -0.035, 0.012), H(q * 0.06 * wide, -0.075, 0.034), H(q * 0.036, -0.112, 0.062)], [0.012, 0.021, 0.028], { k: 0.012 });
    for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) {
      const u = (i + 0.5 * (r % 2)) / 8.6, w = Math.sin(i * 2.9 + r * 1.7), x = q * (0.073 - 0.062 * u) * wide, y = -0.026 - r * (0.01 + len * 0.15) - 0.042 * u, z = 0.022 + 0.078 * Math.sqrt(u) - r * 0.004, l = 0.02 + len * 0.3 * u;
      s.tube(spline([H(x, y, z), H(x * 1.05 + w * 0.003, y - l * 0.5, z + 0.007), H(x * 0.98 + w * 0.006 * curl, y - l, z + 0.004), H(x * 0.94 + w * 0.012 * curl, y - l * 1.25, z - 0.006)], 3), [0.0045, 0.006, 0.007, 0.0075, 0.0075, 0.007, 0.006, 0.005, 0.004, 0.0025], { k: 0.0035 });
    }
    if (stache) for (let e = 0; e < 4; e++) { const p = spline([H(q * 0.004, -0.044 - e * 0.0035, 0.108 - e * 0.001), H(q * 0.024, -0.051 - e * 0.005, 0.107), H(q * 0.045, -0.07 - e * 0.004, 0.093), H(q * (0.06 - e * 0.004), -0.096 - e * 0.003 * stache, 0.076)], 4); s.tube(p, p.map((_, i) => 0.0082 * Math.sin(0.6 + (i / p.length) * 2.35)), { k: 0.003 }); }
  }
}

/** Josef Labor, blind pianist and organist: bust of sandstone on a tapering pillar with a band of laurel */
function labor(s: Sculpt) {
  s.nearTris = 46000; s.farTris = 1500; const m = '#a89f90', P = (w: number, d: number): V2[] => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
  s.stack([{ w: 0.86, d: 0.86, h: 0.28, m: 'conglomerate' }, { w: 0.68, d: 0.68, h: 0.07, m }, { w: 0.6, d: 0.6, h: 0.2, m }], 0);
  const w = (y: number) => 0.52 - (y - 0.55) * 0.085; s.frustum(P(w(0.55), w(0.55)), P(w(2.3), w(2.3)), 0.55, 2.3, m);
  // laurel with berries round the head of the pillar
  s.nearOnly(() => { for (const ry of [0, 90, 180, 270]) s.at({ ry }, () => { const z = w(2.2) / 2 + 0.004, F = { m, front: null };
    for (const q of SIDES) { const p = spline([[q * 0.005, 2.115, z], [q * 0.08, 2.13, z], [q * 0.15, 2.19, z], [q * 0.185, 2.25, z]], 5); cable(s, p, 0.007, { ...F, n: 5 }); p.forEach((a, i) => { if (i % 2 === 0) for (const e of SIDES) leaf(s, a, [q * 0.8, 0.45 + e * 0.75, 0.12], [0, 0, 1], 0.075, 0.021, { ...F, lift: 0.008 }); }); }
    for (let i = 0; i < 9; i++) boss(s, [((i % 3) - 1) * 0.02 + (i > 5 ? 0.008 : 0), 2.1 + Math.floor(i / 3) * 0.017, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.011, 0.011, 0.014], F);
    cable(s, spline([[-0.12, 2.12, z], [-0.06, 2.075, z], [0, 2.06, z], [0.06, 2.075, z], [0.12, 2.12, z]], 4), 0.006, { ...F, n: 5 }); }); });
  const zf = (y: number) => w(y) / 2 + 0.001; for (const [t, h, y, l] of [['TONKÜNSTLER', 0.04, 1.72, 0.31], ['JOSEF', 0.055, 1.645, 0.31], ['LABOR', 0.082, 1.555, 0.31], ['1842—1924', 0.045, 1.475, 0.31]] as const) letter(s, t, [0, y, zf(y)], h, l, '#3f3a33', { face: 'sans', depth: 0.002 });
  s.tone = m; s.block([0, 2.37, 0], [0.345, 0.15, 0.3], m);
  bust(s, 2.42, 1.07, { muscle: 0, age: 0.75, girth: 1.0, headScale: 1.12, head: { yaw: 0, pitch: -14 }, traits: { nose: 1.1, long: 1.04, jaw: 1.05, chin: 1.05, brow: 1.25, hollow: 0.35, frown: 0.2, eyes: 0.35, smile: -0.4 } }, 0.38, 0.162, 0.16, (c) => {
    vest(c, { w: 0.185, low: 0.02 }); for (const e of SIDES) sleeve(c, e, 0.07, { amp: 0.012, folds: 5, end: 1.2 });
    const G = coat(c, { w: 0.2, waist: 0.2, front: [36, 26, 16, 14], hem: 0.8, folds: 6, amp: 0.012, seed: 3 });
    c.p(() => { revers(c, G, { y: 0.2, w: 0.08 }); });
    c.f(() => {
      const { H, T } = c;
      // wing collar and a broad bow
      for (const q of SIDES) s.sheet([[T(q * 0.012, 0.57, 0.082), T(q * 0.055, 0.6, 0.055), T(q * 0.075, 0.6, 0.0)], [T(q * 0.03, 0.525, 0.112), T(q * 0.075, 0.545, 0.075), T(q * 0.09, 0.55, 0.01)]], 0.016, { k: 0.004 });
      s.ell(T(0, 0.52, 0.112), [0.045, 0.034, 0.02], { k: 0.01 }); s.tube([T(0, 0.52, 0.12), T(0.0, 0.45, 0.142), T(0, 0.38, 0.15)], [0.028, 0.045, 0.05], { k: 0.01, squash: [[0, 0, 1], 0.4] });
      mass(c, { brow: 0.7, temple: 0.72, thick: (t) => 0.014 + 0.01 * Math.min(1, t / 90), strands: 20, fine: 0.0018, locks: 7, deep: 0.005, sweep: 0.3, wave: 0.012, nape: -1.2, burns: -0.6 });
      let n = 0;
      // shock of hair standing back from brow and temples, thick waves over the ears
      for (const q of SIDES) for (let k = 0; k < 10; k++) { const u = k / 9, z = -0.1 * u, w = Math.sin(k * 2.1) * 0.008; const p = spline([H(q * (0.045 - 0.015 * u), 0.095 + 0.008 * u, 0.06 + z), H(q * 0.082, 0.082, 0.038 + z), H(q * (0.104 + w), 0.035, 0.005 + z), H(q * (0.1 - w), -0.015, 0.0 + z * 0.95), H(q * (0.112 + w), -0.055, -0.01 + z * 0.9), H(q * (0.098 - w), -0.095 - 0.01 * (n++ % 3), -0.02 + z * 0.75)], 4); s.tube(p, p.map((_, i) => 0.0145 * Math.sin(0.5 + (i / p.length) * 2.35)), { k: 0.0035 }); }
      for (let k = 0; k < 8; k++) { const x = (k - 3.5) * 0.016, h = 0.01 * Math.sin(k * 2.2); const p = spline([H(x * 0.9, 0.078, 0.086), H(x * 1.15 + 0.004, 0.114 + h, 0.074), H(x * 1.5 + 0.008, 0.138 + h, 0.03), H(x * 1.7, 0.13, -0.04)], 5); s.tube(p, p.map((_, i) => 0.0135 * Math.sin(0.4 + (i / p.length) * 2.4)), { k: 0.004 }); }
      for (const q of SIDES) for (let e = 0; e < 3; e++) { const p = spline([H(q * 0.004, -0.046 - e * 0.004, 0.107), H(q * 0.022, -0.052 - e * 0.004, 0.106), H(q * 0.04, -0.068 - e * 0.003, 0.094), H(q * 0.048, -0.085 - e * 0.002, 0.082)], 4); s.tube(p, p.map((_, i) => 0.0068 * Math.sin(0.6 + (i / p.length) * 2.35)), { k: 0.003 }); }
    });
  }, 0, 1);
}

/** Ernst Mach, bust of white marble on polished red granite */
function mach(s: Sculpt) {
  s.nearTris = 42000; s.farTris = 1100; const m = '#7c443a'; s.block([0, 0.18, 0], [0.64, 0.36, 0.6], m); s.block([0, 0.9, 0], [0.55, 1.08, 0.5], m);
  for (const [t, h, y] of [['ERNST', 0.075, 1.21], ['MACH', 0.085, 1.12], ['1838–1916', 0.055, 1.04]] as const) letter(s, t, [0, y, 0.251], h, 0.215, '#c9b7ac', { face: 'sans', depth: 0.002 });
  s.tone = '#f1ede4';
  bust(s, 1.44, 1.3, { muscle: 0, age: 0.6, girth: 1.12, headScale: 1.1, head: { yaw: 0, pitch: 4 }, traits: { nose: 1.15, long: 1.0, jaw: 1.02, brow: 1.3, frown: 0.6, hollow: 0.1, eyes: 0.8 } }, 0.3, 0.205, 0.2, (c) => {
    vest(c, { w: 0.19, low: 0.02 }); for (const e of SIDES) sleeve(c, e, 0.085, { amp: 0.004, folds: 4, end: 1.2 });
    const G = coat(c, { w: 0.21, waist: 0.21, front: [30, 20, 9, 8], hem: 0.8, folds: 5, amp: 0.004, seed: 3 });
    c.p(() => { revers(c, G, { y: 0.12, w: 0.075, notch: 0.2 }); const { T } = c; for (const q of SIDES) s.sheet([[T(q * 0.005, 0.56, 0.085), T(q * 0.05, 0.58, 0.06), T(q * 0.074, 0.585, 0.0)], [T(q * 0.012, 0.53, 0.098), T(q * 0.055, 0.55, 0.07), T(q * 0.08, 0.558, 0.0)]], 0.015, { k: 0.004 }); });
    c.f(() => {
      mass(c, { brow: 0.78, temple: 0.86, thick: () => 0.006, strands: 24, fine: 0.0012, locks: 9, deep: 0.002, sweep: 0.5, nape: -0.9, burns: -0.6 });
      fullBeard(c, 0.055, { wide: 1.02, curl: 0.4, stache: 0 });
      const { H } = c;
      // walrus moustache falling over the mouth into the beard
      for (const q of SIDES) for (let e = 0; e < 5; e++) { const p = spline([H(q * 0.003, -0.041 - e * 0.004, 0.11 - e * 0.001), H(q * 0.026, -0.05 - e * 0.005, 0.114), H(q * 0.047, -0.075 - e * 0.004, 0.1), H(q * (0.056 - e * 0.003), -0.108 - e * 0.003, 0.084), H(q * (0.052 - e * 0.003), -0.132, 0.076)], 4); s.tube(p, p.map((_, i) => 0.011 * Math.sin(0.6 + (i / p.length) * 2.35)), { k: 0.0035 }); }
      for (const q of SIDES) s.tube(spline([H(q * 0.012, 0.021, 0.105), H(q * 0.035, 0.031, 0.102), H(q * 0.062, 0.02, 0.08)], 4), 0.0065, { k: 0.004 });
    });
  }, 0, 1);
}
export default works({
  id: 'schmidt-denkmal', name: 'Friedrich-von-Schmidt-Denkmal', place: 'Friedrich-Schmidt-Platz', artist: 'Edmund Hofmann von Aspernburg, Julius Deininger', year: '1896',
  about: 'The architect of the City Hall stands behind his building, compasses in his hand on a gothic pier.',
  x: -1043.66, z: -616.01, facing: 78.9, photo: 'schmidt', clear: 4, build: schmidt,
}, {
  id: 'hansen-denkmal', name: 'Theophil-Hansen-Denkmal', place: 'Parliament', artist: 'Hugo Haerdtl', year: '1902',
  about: 'The Danish architect of the Parliament, in bronze on red granite with gilt ornaments, stands at the portico of his building.',
  x: -797.57, z: -221.67, y: 3.0, facing: 100, photo: 'hansen', clear: 0.5, build: hansen,
}, {
  id: 'labor-denkmal', name: 'Josef-Labor-Denkmal', place: 'Park at the Konzerthaus', artist: 'Fritz Hänlein', year: '1928',
  about: 'The blind pianist, organist and composer taught Alma Mahler and Paul Wittgenstein.', x: 493.73, z: 580.23, facing: 0, photo: 'labor', clear: 1.5, build: labor,
}, {
  id: 'mach-denkmal', name: 'Ernst-Mach-Denkmal', place: 'Rathauspark', artist: 'Heinz Peteri', year: '1926',
  about: 'The physicist and philosopher after whom the speed of sound is counted.', x: -745.98, z: -648.97, facing: 0, photo: 'mach', clear: 1.5, build: mach,
});
