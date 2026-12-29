import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boss, cable, festoon, leaf, moulding, plate, scroll } from '../ornament.ts';
import { SIDES, bodice, buttons, coat, cord, crease, face, man, mass, pulls, revers, rise, say, shoe, sleeve, stud, tress, trousers, vest, type Ctx, type V2 } from './park-lib.ts';
import { inscribe, letter } from '../letters.ts';
import { onlyNear, dotted, throwOver } from './rest-lib.ts';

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
  onlyNear(s, () => { for (let r = 0; r < 4; r++) s.at({ ry: r * 90 }, () => { for (let i = 0; i < 11; i++) boss(s, [(i - 5) * 0.108, 3.15, 0.585], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.042, 0.06, 0.035], { m: STONE, n: 8, front: null }); }); });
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
      onlyNear(s, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, o: V3 = [Math.sin(a), 0, Math.cos(a)]; leaf(s, [o[0] * 0.08, 0.68, o[2] * 0.08], norm([o[0] * 0.5, 1, o[2] * 0.5]), o, 0.13, 0.03, { m: B, front: null, lift: 0.6 }); } });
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
    s.slab([0, y - 1.3, 0], [3, 2.6, 2], 0.003, { cut: true, k: 0.003 });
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
    onlyNear(s, () => { for (const [ry, w, d, k] of [[0, w0, w0 * 0.78, n], [90, w0 * 0.78, w0, Math.round(n * 0.78)], [-90, w0 * 0.78, w0, Math.round(n * 0.78)]] as const) for (let i = 0; i < k; i++) s.at({ pos: [0, 0, zb], ry }, () => { const x = ((i + 0.5) / k - 0.5) * (up ? w : w * 0.93), t = d / 2 + (w1 - w0) * (ry ? 0.5 : 0.39) * 0.5; boss(s, [x, (y0 + y1) / 2 - 0.004, t], [1, 0, 0], [0, 1, 0], [0, 0, 1], [w / k * 0.36, (y1 - y0) * 0.36, 0.014], { m: A, n: 8 }); cable(s, [[x - w / k * 0.44, y1 - 0.012, t + (up ? 0.012 : -0.012)], [x - w / k * 0.38, y0 + 0.022, t], [x, y0 + 0.008, t + 0.006], [x + w / k * 0.38, y0 + 0.022, t], [x + w / k * 0.44, y1 - 0.012, t + (up ? 0.012 : -0.012)]], 0.005, { m: A, n: 4 }); }); });
  }
  onlyNear(s, () => { inscribe(s, [['THEOPHIL HANSEN', 0.058, 1.755, -0.6], ['MDCCCXIII–MDCCCXCI', 0.048, 1.615, -0.54]], 0.301 + zb - 0.0, '#c8a99b', { face: 'roman', bend: undefined, on: (_x, y) => (1.99 - y) * 0.039 + -0.038 }); });
  // frieze with its two narrow gilt bands, cornice slab
  box(0.72, 0.72, 1.985, 2.005, G); box(0.62, 0.62, 2.0, 2.14, G); box(0.64, 0.66, 2.1, 2.13, A); box(0.84, 0.86, 2.13, 2.21, G);
  // block behind the palmettes, stepped foot of the bust
  box(0.6, 0.6, 2.265, 2.5, D); box(0.46, 0.45, 2.5, 2.555, 'graniteGrey'); box(0.41, 0.38, 2.555, 2.59, 'graniteGrey');
  { const pr: V2[] = [[2.59, 0.36], [2.615, 0.31], [2.66, 0.285], [2.7, 0.295], [2.725, 0.33], [2.75, 0.335]]; for (let i = 0; i + 1 < pr.length; i++) box(pr[i][1], pr[i + 1][1], pr[i][0], pr[i + 1][0], 'graniteGrey'); }
  const z1 = 0.6 * 0.39 + zb, y0 = 2.27;
  // acroteria standing over the corners, seen from the side: pointed shell with a rim, palmette in it
  for (const q of SIDES) s.at({ pos: [q * 0.345, y0, zb + 0.13], ry: q * 80 }, () => {
    const out = arcs(0.115, 0.26); plate(s, out, -0.014, 0.012, { m: A, front: null }); moulding(s, out, 0.012, [[0, 0], [0.004, 0.012], [-0.012, 0.014], [-0.018, 0]], { m: A });
    onlyNear(s, () => { for (let i = -4; i <= 4; i++) { const a = i * 0.27, l = 0.165 - Math.abs(i) * 0.012; cable(s, spline([[Math.sin(a) * 0.02, 0.06, 0.016], [Math.sin(a) * l * 0.55, 0.06 + Math.cos(a) * l * 0.6, 0.022], [Math.sin(a) * l * 0.72 + Math.sign(i) * 0.012, 0.06 + Math.cos(a) * l, 0.016]], 4), (t) => 0.005 + 0.006 * t, { m: A, n: 5 }); } for (const e of SIDES) { scroll(s, [e * 0.05, 0.045, 0.014], [e, 0, 0], [0, 1, 0], 0.026, 1, F); leaf(s, [e * 0.02, 0.01, 0.018], [e * 0.6, 0.8, 0.1], [0, 0, 1], 0.075, 0.035, F); } boss(s, [0, 0.215, 0.016], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.013, 0.013, 0.01], F); });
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

/** the kit's head coordinates know nothing of `headScale`: those of a head grown by g, and the same for `mass`, which measures with them instead of placing */
const grown = (c: Ctx, g: number): Ctx => ({ ...c, H: (x, y, z) => c.H(x * g, y * g, z * g) });
const grownMass = (c: Ctx, g: number, o: Parameters<typeof mass>[1]) => mass({ ...c, H: (x, y, z) => c.H(x / g, y / g, z / g) }, o);

/** Josef Labor, blind pianist and organist: bust of sandstone on a tapering pillar with a band of laurel */
function labor(s: Sculpt) {
  s.nearTris = 48000; s.farTris = 1500; const m = '#979083', P = (w: number): V2[] => [[-w / 2, w / 2], [w / 2, w / 2], [w / 2, -w / 2], [-w / 2, -w / 2]];
  for (const [w0, w1, y0, y1] of [[0.86, 0.86, 0, 0.12], [0.82, 0.83, 0.12, 0.31], [0.83, 0.78, 0.31, 0.34], [0.76, 0.68, 0.34, 0.42], [0.6, 0.545, 0.42, 0.79], [0.545, 0.5, 0.79, 0.81]] as const) s.frustum(P(w0), P(w1), y0, y1, m);
  onlyNear(s, () => { for (let r = 0; r < 4; r++) s.at({ ry: r * 90 }, () => { for (let i = 0; i < 40; i++) { const h = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3 + r * 13) * 9973; return v - Math.floor(v); }; boss(s, [(h(1) - 0.5) * 0.72, 0.15 + h(2) * 0.13, 0.412], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.03 + 0.03 * h(3), 0.018 + 0.015 * h(4), 0.007], { m, n: 6, front: null }); } }); });
  const w = (y: number) => 0.5 - (y - 0.81) * 0.103; s.frustum(P(w(0.81)), P(w(2.13)), 0.81, 2.13, m); s.frustum(P(w(2.13) + 0.012), P(w(2.13) + 0.004), 2.105, 2.145, m);
  // laurel with berries round the head of the pillar, hanging from the corners
  onlyNear(s, () => { for (const ry of [0, 90, 180, 270]) s.at({ ry }, () => { const z = w(2.05) / 2 + 0.003, F = { m, front: null };
    for (const q of SIDES) { const p = spline([[q * 0.012, 1.99, z], [q * 0.07, 1.995, z], [q * 0.125, 2.035, z], [q * 0.165, 2.085, z - 0.002]], 5); cable(s, p, 0.006, { ...F, n: 5 }); p.forEach((a, i) => { if (i % 2 === 0) for (const e of SIDES) { const l = Math.min(0.062, (0.186 - Math.abs(a[0])) * 1.5); if (l > 0.02) leaf(s, a, [q * 0.75, 0.35 + e * 0.6, 0.06], [0, 0, 1], l, 0.017, { ...F, lift: 0.006 }); } }); }
    for (let i = 0; i < 9; i++) boss(s, [((i % 3) - 1) * 0.017 + (i > 5 ? 0.007 : 0), 1.98 + Math.floor(i / 3) * 0.015, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.01, 0.01, 0.012], F);
    cable(s, spline([[-0.175, 2.0, z + 0.002], [-0.1, 1.965, z], [0, 1.945, z], [0.1, 1.965, z], [0.175, 2.0, z + 0.002]], 4), 0.004, { ...F, n: 5 }); }); });
  const zf = (y: number) => w(y) / 2 + 0.001; for (const [t, h, y] of [['TONKÜNSTLER', 0.04, 1.71], ['JOSEF', 0.053, 1.645], ['LABOR', 0.075, 1.565], ['1842–1924', 0.045, 1.49]] as const) dotted(s, t, [0, y, zf(y)], h, 0.265, '#3f3a33', { face: 'sans', depth: 0.002 });
  s.tone = m; s.block([0, 2.18, 0], [0.352, 0.09, 0.32], m);
  bust(s, 2.2, 1.07, { muscle: 0, age: 0.75, girth: 1.04, headScale: 1.26, head: { yaw: 0, pitch: -24 }, traits: { nose: 1.1, long: 1.06, jaw: 0.95, chin: 1.0, brow: 1.25, hollow: 0.5, frown: 0.2, eyes: 0.35, smile: -0.4 } }, 0.36, 0.165, 0.163, (c) => {
    vest(c, { w: 0.185, low: 0.02 }); for (const e of SIDES) sleeve(c, e, 0.07, { amp: 0.012, folds: 5, end: 1.2 });
    const G = coat(c, { w: 0.2, waist: 0.2, front: [36, 26, 16, 14], hem: 0.8, folds: 6, amp: 0.02, seed: 3 });
    c.p(() => { revers(c, G, { y: 0.2, w: 0.07 }); });
    c.f(() => {
      const { H, T } = grown(c, 1.26);
      // turned-down shirt collar, broad cravat
      for (const q of SIDES) s.sheet([[T(q * 0.01, 0.575, 0.078), T(q * 0.055, 0.605, 0.055), T(q * 0.075, 0.61, 0.0)], [T(q * 0.045, 0.505, 0.115), T(q * 0.085, 0.545, 0.078), T(q * 0.095, 0.56, 0.01)]], 0.014, { k: 0.004 });
      s.tube([T(0, 0.555, 0.094), T(0.0, 0.5, 0.118), T(0, 0.38, 0.14)], [0.026, 0.045, 0.055], { k: 0.008, squash: [[0, 0, 1], 0.35] });
      // the hair is one bushy body, waves cut into it
      grownMass(c, 1.26, { brow: 0.66, temple: 0.7, thick: (t) => 0.02 + 0.014 * Math.min(1, t / 80), strands: 15, fine: 0.002, locks: 5, deep: 0.008, sweep: 0.35, wave: 0.2, nape: -1.3, burns: -0.35 });
      const lock = (P: V3[], r: number) => { const p = spline(P, 5); s.tube(p, p.map((_, i) => r * Math.sin(0.55 + (i / p.length) * 2.25)), { k: 0.005 }); };
      for (const q of SIDES) {
        for (let k = 0; k < 7; k++) { const u = k / 6, z = 0.028 - 0.1 * u, d = 0.006 * Math.sin(k * 2.3), n = 0.012 * u; lock([H(q * (0.062 - n), 0.098, z + 0.012), H(q * (0.084 + d), 0.07, z), H(q * (0.092 - d), 0.03, z - 0.006), H(q * (0.09 + d), -0.008, z - 0.004)], 0.0125); }
        for (let k = 0; k < 6; k++) { const u = k / 5, z = -0.012 - 0.07 * u, d = 0.006 * Math.sin(k * 1.9 + 1); lock([H(q * (0.088 - 0.014 * u), 0.0, z), H(q * (0.093 - 0.014 * u + d), -0.032, z - 0.004), H(q * (0.083 - 0.014 * u - d), -0.066, z + 0.002), H(q * (0.09 - 0.016 * u + d), -0.096 - 0.006 * (k % 2), z + 0.008)], 0.0135); }
      }
      // the forelock is brushed up and over to the own right
      for (let k = 0; k < 9; k++) { const x = 0.056 - k * 0.0135, h = 0.004 * Math.sin(k * 2.2); lock([H(x, 0.093 - 9 * x * x + h, 0.078), H(x - 0.008, 0.112 - 5 * x * x + h, 0.068), H(x - 0.022, 0.123 - 5 * x * x, 0.036), H(x * 0.9 - 0.026, 0.128 - 5 * x * x, -0.01)], 0.0095); }
      for (const q of SIDES) for (let e = 0; e < 3; e++) lock([H(q * 0.004, -0.046 - e * 0.004, 0.107), H(q * 0.022, -0.052 - e * 0.004, 0.106), H(q * 0.04, -0.066 - e * 0.003, 0.094), H(q * 0.044, -0.077 - e * 0.002, 0.08)], 0.0046);
    });
  }, 0, 1);
}

/** Ernst Mach, bust of white marble on polished red granite */
function mach(s: Sculpt) {
  s.nearTris = 42000; s.farTris = 1100; const m = '#7c443a'; s.block([0, 0.18, 0], [0.64, 0.36, 0.6], m); s.block([0, 0.9, 0], [0.55, 1.08, 0.5], m);
  for (const [t, h, y] of [['ERNST', 0.088, 1.225], ['MACH', 0.088, 1.115], ['1838–1916', 0.075, 1.015]] as const) letter(s, t, [-0.02, y, 0.251], h, 0.215, '#d8c9bf', { face: 'sans', depth: 0.002, fat: 0.02 });
  s.tone = '#f1ede4';
  bust(s, 1.44, 1.24, { muscle: 0, age: 0.5, girth: 1.04, headScale: 1.24, head: { yaw: 0, pitch: 5 }, traits: { nose: 1.15, long: 1.0, jaw: 1.05, brow: 1.35, frown: 0.7, hollow: 0.05, eyes: 0.8 } }, 0.31, 0.206, 0.203, (c) => {
    vest(c, { w: 0.19, low: 0.02 }); for (const e of SIDES) sleeve(c, e, 0.08, { amp: 0.004, folds: 4, end: 1.2 });
    const G = coat(c, { w: 0.205, waist: 0.21, front: [30, 20, 9, 8], hem: 0.8, folds: 5, amp: 0.004, thick: 0.018, seed: 3 });
    c.p(() => { revers(c, G, { y: 0.12, w: 0.09, notch: 0.2, thick: 0.004 }); });
    c.f(() => {
      const { H } = grown(c, 1.24), lock = (P: V3[], r: number, k: number) => { const p = spline(P, 5); s.tube(p, p.map((_, i) => r * Math.sin(0.6 + (i / p.length) * 2.2)), { k }); };
      grownMass(c, 1.24, { brow: 0.72, temple: 0.6, thick: (t) => 0.004 + 0.005 * Math.min(1, t / 70), strands: 20, fine: 0.0006, locks: 5, deep: 0.0012, sweep: 1, nape: -1.05, burns: -0.7, edge: 0.3 });
      // full smooth beard, square below, softly parted into locks
      s.tube([H(0, -0.09, 0.072), H(0, -0.125, 0.086), H(0, -0.165, 0.084), H(0, -0.188, 0.074)], [0.04, 0.043, 0.036, 0.018], { k: 0.012 });
      for (const q of SIDES) {
        s.tube([H(q * 0.07, -0.02, 0.012), H(q * 0.066, -0.066, 0.032), H(q * 0.047, -0.11, 0.06), H(q * 0.026, -0.16, 0.074)], [0.01, 0.021, 0.034, 0.028], { k: 0.014 });
        for (let i = 0; i < 9; i++) { const u = (i + 0.3) / 9, d = 0.004 * Math.sin(i * 2.6); lock([H(q * (0.079 - 0.05 * u), -0.03 - 0.05 * u, 0.02 + 0.075 * u), H(q * (0.08 - 0.055 * u) + d, -0.075 - 0.035 * u, 0.045 + 0.065 * u), H(q * (0.066 - 0.05 * u) - d, -0.12 - 0.025 * u, 0.078 + 0.045 * u), H(q * (0.046 - 0.04 * u) + d, -0.168 - 0.018 * u, 0.084 + 0.012 * u)], 0.0085, 0.0045); }
        for (let e = 0; e < 5; e++) lock([H(q * 0.002, -0.04 - e * 0.004, 0.112 - e * 0.001), H(q * 0.026, -0.047 - e * 0.006, 0.119), H(q * 0.048, -0.07 - e * 0.006, 0.107), H(q * (0.058 - e * 0.003), -0.1 - e * 0.005, 0.093), H(q * (0.052 - e * 0.004), -0.128 - e * 0.002, 0.088)], 0.0108, 0.0045);
        s.tube(spline([H(q * 0.014, 0.019, 0.097), H(q * 0.035, 0.028, 0.094), H(q * 0.057, 0.018, 0.075)], 4), 0.007, { k: 0.006 });
      }
    });
  }, 0, 1);
}
/** Ivan Franko, bronze bust with embroidered shirt on a round column of red granite with a cartouche */
function franko(s: Sculpt) {
  s.nearTris = 50000; s.farTris = 1500; const B = '#474238', m = '#80483f', Y = 2.0, R = 0.15, on = (a: number, y: number, r = R): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
  s.lathe([[0.17, 0], [0.17, 0.06], [R, 0.07], [R, Y]], m, 40); s.lathe([[R + 0.003, Y], [R + 0.003, Y + 0.13], [0.1, Y + 0.13]], B, 40);
  s.tone = B;
  // IBAH ФРАНКО round the ring: the bar of the Ф stands across an O
  letter(s, 'IBAH', [-0.077, Y + 0.063, R + 0.003], 0.075, 0.105, B, { face: 'sans', depth: 0.004, bend: R + 0.003 }); letter(s, 'OPAHKO', [0.062, Y + 0.063, R + 0.003], 0.075, 0.15, B, { face: 'sans', depth: 0.004, bend: R + 0.003 }); onlyNear(s, () => cable(s, [on(-0.02, Y + 0.02, R + 0.005), on(-0.02, Y + 0.108, R + 0.005)], 0.0045, { m: B, n: 5, front: null }));
  // cartouche: shield bent round the column, laurel up both sides
  const yc = 1.52, half = (v: number) => (v > 0.13 ? 0.72 - (v - 0.13) * 1.4 : v < -0.1 ? 0.78 * Math.sqrt(Math.max(0.02, 1 - ((-0.1 - v) / 0.1) ** 2)) : 0.78 - 0.4 * Math.abs(v));
  s.detail(() => {
    s.sheet(Array.from({ length: 13 }, (_, k) => { const v = 0.17 - k * 0.0305; return Array.from({ length: 11 }, (_, i) => on(((i - 5) / 5) * half(v), yc + v, R + 0.006 + 0.004 * Math.cos((i - 5) / 3.2))); }), 0.02, { k: 0.004 });
    for (const q of SIDES) { s.tube(spline([on(q * 0.1, yc - 0.185, R + 0.018), on(q * 0.5, yc - 0.15, R + 0.018), on(q * 0.78, yc - 0.06, R + 0.016), on(q * 0.74, yc + 0.06, R + 0.016), on(q * 0.66, yc + 0.15, R + 0.018)], 5), 0.0055, { k: 0.004 }); s.ball(on(q * 0.68, yc + 0.18, R + 0.014), 0.017, { k: 0.008 }); }
  }, 0.0055, 0.85);
  onlyNear(s, () => { const F = { m: B, front: null, lift: 0.007 }; for (const q of SIDES) for (let i = 0; i < 7; i++) { const v = -0.17 + i * 0.045, a = q * (half(v) * 0.93), t: V3 = [Math.cos(a) * q * 0.25, 1, -Math.sin(a) * q * 0.25], n: V3 = [Math.sin(a), 0, Math.cos(a)]; leaf(s, on(a, yc + v, R + 0.02), t, n, 0.062, 0.017, F); leaf(s, on(a, yc + v, R + 0.02), [-t[0] * 2.4, 0.7, 0], n, 0.04, 0.012, F); } for (const e of [-1, 0, 1]) leaf(s, [0, yc - 0.18, R + 0.02], [e * 0.8, e ? -0.3 : -1, 0], [0, 0, 1], 0.06, 0.018, F); });
  ([['IWAN', 0.027, 0.09, 0.145], ['FRANKO', 0.029, 0.13, 0.105], ['UKRAINISCHER', 0.018, 0.15, 0.06], ['SCHRIFTSTELLER', 0.018, 0.155, 0.03], ['UND PHILOSOPH', 0.018, 0.15, 0.0], ['1856–1916', 0.018, 0.11, -0.03]] as const).forEach(([t, h, w, v]) => letter(s, t, [0, yc + v, R + 0.02], h, w, '#77746a', { face: 'sans', depth: 0.005, bend: R + 0.02 }));
  bust(s, Y + 0.13, 1.36, { muscle: 0, age: 0.22, girth: 1.06, headScale: 1.27, neck: -0.004, head: { yaw: 0, pitch: -5 }, traits: { nose: 1.05, long: 1.02, jaw: 1.02, chin: 1.0, brow: 1.1, hollow: 0.1, frown: 0.3, eyes: 1.05, smile: -0.3 } }, 0.325, 0.212, 0.108, (c) => {
    const { T } = c; vest(c, { w: 0.185, low: 0.02 }); for (const e of SIDES) sleeve(c, e, 0.082, { amp: 0.004, folds: 4, end: 1.2 });
    const g = (x: number, y: number, d = 0): V3 => { let p = T(x, y, 0.32); for (let i = 0; i < 16; i++) { const v = s.probe(p); if (v < 0.0015) break; p = add(p, [0, 0, -v * 0.85]); } return add(p, [0, 0, d]); };
    c.f(() => {
      const { H } = grown(c, 1.27);
      // high collar, open in front, stitched with zigzags
      for (const q of SIDES) { const row = (y: number, r: number) => Array.from({ length: 8 }, (_, i) => { const a = q * (0.16 + (i / 7) * 2.95); return T(Math.sin(a) * r, y - 0.012 * Math.cos(a), Math.cos(a) * r * 0.95 + 0.012); }); s.sheet([row(0.605, 0.071), row(0.58, 0.072), row(0.545, 0.08)], 0.011, { k: 0.003 }); for (let i = 0; i < 9; i++) { const a = q * (0.24 + i * 0.13), b = q * (0.305 + i * 0.13), P = (a: number, y: number, r: number) => T(Math.sin(a) * r, y - 0.012 * Math.cos(a), Math.cos(a) * r * 0.95 + 0.012); s.tube([P(a, 0.557, 0.083), P(b, 0.592, 0.077)], 0.0035, { k: 0.002 }); s.tube([P(b, 0.592, 0.077), P(a + q * 0.13, 0.557, 0.083)], 0.0035, { k: 0.002 }); } }
      // edges of the coat and the embroidered breast between them, a rough texture of stitches
      for (const q of SIDES) { s.tube([0.53, 0.47, 0.4, 0.33, 0.27].map((y, i) => g(q * (0.082 - i * 0.001), y)), 0.0075, { k: 0.004 }); s.tube([0.52, 0.45, 0.38, 0.3].map((y) => g(q * 0.058, y)), 0.004, { k: 0.003 }); }
      for (let i = 0; i < 74; i++) { const h = (k: number) => { const v = Math.sin(i * 73.3 + k * 19.7) * 7351; return v - Math.floor(v); }, x = (h(1) - 0.5) * 0.14, y = 0.28 + h(2) * 0.24, a = (h(3) > 0.5 ? 1 : -1) * 0.8 + h(4) * 0.5, l = 0.009 + 0.008 * h(5); s.tube([g(x - Math.cos(a) * l, y - Math.sin(a) * l, -0.001), g(x, y, 0.002), g(x + Math.cos(a) * l, y + Math.sin(a) * l, -0.001)], [0.0025, 0.0055, 0.0025], { k: 0.003 }); }
      // cord tied in a bow, two tassels
      for (const q of SIDES) { s.tube(spline([g(q * 0.004, 0.515, 0.01), g(q * 0.03, 0.527, 0.013), g(q * 0.056, 0.52, 0.01), g(q * 0.05, 0.502, 0.01), g(q * 0.022, 0.505, 0.012), g(q * 0.004, 0.514, 0.01)], 4), 0.0048, { k: 0.002 }); const p = spline([g(q * 0.004, 0.512, 0.01), g(q * 0.013, 0.48, 0.012), g(q * 0.009, 0.44, 0.012), g(q * 0.016, 0.4, 0.013)], 4); s.tube(p, 0.0046, { k: 0.002 }); s.tube([p[p.length - 1], g(q * 0.019, 0.375, 0.012), g(q * 0.02, 0.352, 0.01)], [0.0055, 0.0085, 0.007], { k: 0.002 }); }
      s.ball(g(0, 0.514, 0.012), 0.009, { k: 0.003 });
      const lock = (P: V3[], r: number, k = 0.003) => { const p = spline(P, 5); s.tube(p, p.map((_, i) => r * Math.sin(0.5 + (i / p.length) * 2.35)), { k }); };
      grownMass(c, 1.27, { brow: 0.86, temple: 0.72, thick: (t) => 0.007 + 0.006 * Math.min(1, t / 80), strands: 26, fine: 0.0014, locks: 6, deep: 0.002, sweep: 0.7, nape: -0.85, burns: -0.35 });
      // hair brushed up like flames
      s.tube([H(-0.045, 0.118, 0.03), H(0, 0.13, 0.036), H(0.045, 0.118, 0.03)], 0.02, { k: 0.012 }); s.tube([H(-0.04, 0.122, -0.02), H(0, 0.135, -0.02), H(0.04, 0.122, -0.02)], 0.02, { k: 0.012 });
      for (let r = 0; r < 4; r++) for (let k = 0; k < 10 - r; k++) { const u = (k + 0.5 + (r % 2) * 0.3) / (10 - r) - 0.5, x = u * 0.125, w = Math.sin(k * 2.4 + r) * 0.006, y = 0.108 - 11 * x * x - r * 0.0, z = 0.068 - r * 0.026 - 5 * x * x; lock([H(x, y + r * 0.008, z), H(x * 1.12 + w, y + 0.026 + r * 0.006, z + 0.004), H(x * 1.25 + w * 1.6, y + 0.044 + r * 0.004 + w * 0.6, z - 0.012), H(x * 1.32 + w * 0.6, y + 0.048 + r * 0.002, z - 0.034)], 0.0105, 0.0045); }
      // moustache brushed down and out, ends turned a little
      for (const q of SIDES) for (let i = 0; i < 9; i++) { const u = i / 8; lock([H(q * (0.003 + 0.028 * u), -0.043 - 0.009 * u, 0.101 - 0.013 * u), H(q * (0.009 + 0.03 * u), -0.049 - 0.01 * u, 0.103 - 0.018 * u), H(q * (0.014 + 0.032 * u), -0.058 - 0.013 * u, 0.098 - 0.023 * u)], 0.0056 - 0.001 * u, 0.003); }
      for (const q of SIDES) for (let i = 0; i < 5; i++) lock([H(q * (0.013 + i * 0.01), 0.021 + i * 0.002 - (i > 2 ? 0.004 * (i - 2) : 0), 0.094 - i * 0.005), H(q * (0.028 + i * 0.008), 0.026 - (i > 2 ? 0.006 * (i - 2) : 0), 0.09 - i * 0.007)], 0.0045, 0.004);
    });
  }, 0, 1.85);
}
export default works({
  id: 'schmidt-denkmal', name: 'Friedrich-von-Schmidt-Denkmal', place: 'Friedrich-Schmidt-Platz', artist: 'Edmund Hofmann von Aspernburg, Julius Deininger', year: '1896',
  about: 'The architect of the City Hall stands behind his building, compasses in his hand on a gothic pier.',
  x: -1043.66, z: -616.01, facing: 78.9, photo: 'schmidt', clear: 4, build: schmidt,
}, {
  id: 'hansen-denkmal', name: 'Theophil-Hansen-Denkmal', place: 'Parliament', artist: 'Hugo Haerdtl', year: '1902',
  about: 'The Danish architect of the Parliament, in bronze on red granite with gilt ornaments, stands at the portico of his building.',
  x: -796.49, z: -221.48, y: 4.72, facing: 100, photo: 'hansen', clear: 0.5, build: hansen,
}, {
  id: 'labor-denkmal', name: 'Josef-Labor-Denkmal', place: 'Park at the Konzerthaus', artist: 'Fritz Hänlein', year: '1928',
  about: 'The blind pianist, organist and composer taught Alma Mahler and Paul Wittgenstein.', x: 493.73, z: 580.23, facing: 0, photo: 'labor', clear: 1.5, build: labor,
}, {
  id: 'mach-denkmal', name: 'Ernst-Mach-Denkmal', place: 'Rathauspark', artist: 'Heinz Peteri', year: '1926',
  about: 'The physicist and philosopher after whom the speed of sound is counted.', x: -745.98, z: -648.97, facing: 0, photo: 'mach', clear: 1.5, build: mach,
}, {
  id: 'franko-denkmal', name: 'Iwan-Franko-Denkmal', place: 'Postgasse, beside St. Barbara', artist: 'Liubomyr Yaremchuk', year: '1999',
  about: 'The Ukrainian writer took his doctorate at the University of Vienna in 1893.', x: 667.63, z: -385.38, facing: 260, photo: 'franko', clear: 1, build: franko,
});
