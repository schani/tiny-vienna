import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { leaf, scroll } from '../ornament.ts';
import { works } from '../lib/work.ts';
import { boot, cling, hanger, sash } from './equestrian.ts';
import { D2R, SIDES, TAU, arc, around, breeches, buttons, coat, cord, crease, cuff, jabot, lace, legOf, loop, man, mass, say, shoe, sleeve, stud, vest, type Ctx, type V2 } from './park-lib.ts';
import { moustache } from './park-ring.ts';

/** Marble statues of the Rathausplatz avenue, made for the Elisabethbrücke over the Wien. All stand on the same pedestal. */
const M = '#ebe9e2', K = 1.42, Y = 3.39;
const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
function pedestal(s: Sculpt, lines: Array<[string, number, number?]>) {
  const q = (h: number): V2[] => [[-h, h], [h, h], [h, -h], [-h, -h]];
  let y = -0.1;
  for (const [a, b, h, m] of [[1.0, 1.0, 0.28, '#d3cfc6'], [0.86, 0.86, 0.95, '#dedbd3'], [0.9, 0.9, 0.04], [0.89, 0.84, 0.04], [0.82, 0.76, 0.07], [0.75, 0.63, 1.36], [0.65, 0.65, 0.025], [0.625, 0.625, 0.22], [0.645, 0.65, 0.025], [0.66, 0.79, 0.08], [0.81, 0.82, 0.07], [0.8, 0.56, 0.13], [0.5, 0.49, 0.2]] as Array<[number, number, number, string?]>) { s.frustum(q(a), q(b), y, y + h, m ?? M); y += h; }
  // palmettes between scrolls round the neck
  for (let e = 0; e < 4; e++) s.at({ ry: e * 90, pos: [0, 0, 0] }, () => { for (let i = 0; i < 6; i++) { const x = -0.52 + i * 0.208, z = 0.626; for (const a of [-1.15, -0.72, -0.35, 0, 0.35, 0.72, 1.15]) leaf(s, [x, 2.7, z], [Math.sin(a), Math.cos(a), 0], [0, 0, 1], 0.135 - 0.03 * Math.abs(a), 0.016, { m: M }); if (i < 5) for (const g of SIDES) scroll(s, [x + 0.104 + g * 0.03, 2.72, z], [g, 0, 0], [0, 1, 0], 0.032, g, { m: M, w: 0.009 } as never); } });
  s.at({ pos: [0, 0, 0.8635], rx: -5.04 }, () => lines.forEach(([t, w, h], i) => say(s, t, [0, 2.16 - i * 0.2 + (lines.length > 2 ? 0.08 : 0), 0.012], h ?? 0.085, w, '#c39a4a', { face: 'sans' })));
}
const figure = (lines: Array<[string, number, number?]>, o: HumanOpt, dress: (c: Ctx) => void, more?: (s: Sculpt) => void) => (s: Sculpt) => {
  s.nearTris = 50000; s.farTris = 5000;
  pedestal(s, lines); s.tone = M;
  s.at({ pos: [0, Y, -0.04] }, () => { man(s, K, { ...STAND, ...o }, dress); if (more) s.at({ scale: K }, () => more(s)); });
};
/** cloth in the figure's own cells */
const cl = (c: Ctx, rows: V3[][], o: object = {}) => c.s.detail(() => drape(c.s, rows, { thick: 0.04, clear: 0.006, folds: 6, amp: 0.035, top: 0.6, hem: 0.012, ...o }), 0.0185 * K, 0.8);
/** torso arc between any two bearings, 0 front, 90 own left */
const turn = (c: Ctx, y: number, rx: number, rz: number, a: number, b: number, z = 0, n = 14) => hoop([0, 0, 0], rx, rz, a, b, n).map((q) => c.T(q[0], y, q[2] + z));
/** ground-frame arc */
const low = (x: number, y: number, z: number, rx: number, rz: number, a: number, b: number, n = 14) => hoop([x, y, z], rx, rz, a, b, n);
const roll = (s: Sculpt, a: V3, b: V3, r: number) => { s.drum(a, b, r, { k: 0.004 }); const d = norm(sub(b, a)); for (const [p, e] of [[a, -1], [b, 1]] as const) { s.ring(p, r * 0.92, 0.006, d, { k: 0.003 }); s.drum(p, add(p, mul(d, e * 0.006)), r * 0.45, { k: 0.003, cut: true }); } };
/** long hair to the shoulders in heavy strands */
const mane2 = (c: Ctx, o: { l?: number; w?: number; n?: number; r?: number; curl?: number } = {}) => { const { s, H } = c, l = o.l ?? 0.13, n = o.n ?? 9, r = o.r ?? 0.017, w = o.w ?? 1; for (let i = 0; i < n * 2 + 1; i++) { const a = ((i - n) / n) * 112 * D2R + Math.PI, x = Math.sin(a), z = -Math.cos(a) * -1, e = (o.curl ?? 0.008) * Math.sin(i * 2.7); s.tube(spline([H(x * 0.06, 0.09, -0.02 + z * 0.07), H(x * 0.09 * w, 0.02, -0.022 + z * 0.096), H(x * (0.096 * w + e), -0.06, -0.026 + z * 0.1), H(x * (0.1 * w - e), -0.06 - l * 0.55, -0.03 + z * 0.1), H(x * (0.092 * w + e), -0.06 - l, -0.026 + z * 0.086)], 3), [r * 0.7, r, r * 1.1, r * 1.05, r, r * 0.95, r, r * 1.05, r, r * 0.8, r * 0.7, r * 0.5, r * 0.3], { k: 0.004 }); } };
/** short full beard in tufts */
const tufts = (c: Ctx, l = 0.03, n = 22) => { const { s, H } = c; s.ell(H(0, -0.095, 0.058), [0.049, 0.042, 0.042], { k: 0.012 }); for (const q of SIDES) s.tube([H(q * 0.07, -0.02, 0.012), H(q * 0.064, -0.065, 0.03), H(q * 0.04, -0.1, 0.056)], [0.009, 0.016, 0.02], { k: 0.01 }); for (let r = 0; r < 2; r++) for (let i = 0; i < n - r * 6; i++) { const m = n - r * 6, a = -1.3 + (2.6 * i) / (m - 1), e = 0.004 * Math.sin(i * 2.9); s.tube([H(Math.sin(a) * 0.054, -0.066 - r * 0.02, 0.054 + Math.cos(a) * 0.046), H(Math.sin(a) * 0.052 + e, -0.098 - r * 0.012, 0.056 + Math.cos(a) * 0.05), H(Math.sin(a) * 0.036, -0.12 - l * (0.5 + r * 0.6), 0.05 + Math.cos(a) * 0.043)], [0.006, 0.0085, 0.003], { k: 0.003 }); } moustache(c, { w: 0.034, drop: 0.018, r: 0.0065, n: 4 }); };
/** crown: band and eight fleurons */
const crown = (c: Ctx, r = 0.1, h = 0.05, y = 0.075) => { const { s, H } = c, P = (a: number, k: number, u: number) => H(Math.sin(a) * r * 0.94 * k, y + u - Math.cos(a) * 0.012, -0.014 + Math.cos(a) * r * 1.12 * k); for (const [u, t] of [[0, 0.007], [0.036, 0.0065]] as const) s.tube(Array.from({ length: 33 }, (_, i) => P((i / 32) * TAU, 1.01, u)), t, { k: 0.002 }); s.sheet([0, 0.018, 0.036].map((u) => Array.from({ length: 33 }, (_, i) => P((i / 32) * TAU, 1, u))), 0.012, { k: 0.002 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; if (i % 2) s.ball(P(a, 1.03, 0.052), 0.011, { k: 0.003 }); else { s.tube([P(a, 1.01, 0.036), P(a, 1.05, 0.036 + h * 0.6), P(a, 1.08, 0.036 + h)], [0.011, 0.014, 0.005], { k: 0.003 }); for (const e of SIDES) s.tube([P(a, 1.03, 0.036 + h * 0.3), P(a + e * 0.2, 1.06, 0.036 + h * 0.62)], [0.01, 0.006], { k: 0.003 }); } s.ball(P(a + 0.2, 1.05, 0.018), 0.007, { k: 0.002 }); } };
const hose = (c: Ctx, sg: 1 | -1, r = 0.06) => { const { s } = c, [k, f] = legOf(c.j, sg), P = c.T(sg * 0.088, -0.01, 0); s.limb(lerp(P, k, 0.2), k, r * 1.35, r * 0.95, { k: 0.02 }); s.limb(k, lerp(k, f, 0.35), r * 0.9, r * 0.98, { k: 0.03 }); s.limb(lerp(k, f, 0.35), f, r * 0.98, r * 0.62, { k: 0.02 }); };

// ------------------------------------------------------------------ Leopold VI
const leopold = figure([['HERZOG', 0.34], ['LEOPOLD DER GLORREICHE', 1.08]], {
  side: -1, twist: -4, head: { yaw: 30, pitch: -8 }, age: 0.35, traits: { nose: 1.1, long: 1.04, brow: 1.05 } as never, footL: [0.13, 0.07, -0.06], footR: [-0.2, 0.07, 0.24], kneeR: [-0.35, 0, 1], toes: 20,
  handR: [-0.27, 1.08, 0.25], elbowR: [-1, -0.5, -0.2], holdR: [-0.85, 0.05, 0.5], gripRadius: 0.028, handL: [0.24, 1.24, 0.27], elbowL: [1, -0.4, -0.1], palmL: { palm: [0, -1, 0], dir: [-0.6, -0.1, 0.7], curl: 0.65 },
}, (c) => {
  const { s, j, T } = c;
  for (const q of SIDES) hose(c, q, 0.062);
  shoe(c, -1, { toe: 20, w: 0.044 }); shoe(c, 1, { toe: 20 });
  // tunic bloused over the belt; its skirt parts over the forward leg
  s.detail(() => drape(s, [arc(c, 0.55, 0.1, 0.08), arc(c, 0.42, 0.182, 0.145), arc(c, 0.26, 0.182, 0.165, 0, 0.01), arc(c, 0.15, 0.175, 0.168, 0, 0.01)], { closed: true, folds: 13, amp: 0.02, thick: 0.03, seed: 4, top: 0.3 }), 0.0185 * K * 0.85, 0.8);
  cl(c, [turn(c, 0.12, 0.158, 0.142, -28, 300), turn(c, -0.05, 0.2, 0.178, -24, 296), low(0.04, 0.6, 0.0, 0.25, 0.24, -12, 286), low(0.05, 0.34, 0.0, 0.28, 0.27, -8, 282), low(0.06, 0.14, 0.0, 0.29, 0.29, -5, 280)], { folds: 11, amp: 0.05, top: 0.4, seed: 6 });
  for (const q of SIDES) sleeve(c, q, 0.068, { amp: 0.024, folds: 6, end: 1.7 });
  // mantle: collar round the shoulders knotted at the throat, hanging to the ground behind
  cl(c, [turn(c, 0.565, 0.095, 0.08, -24, 332), turn(c, 0.5, 0.195, 0.135, -24, 328), turn(c, 0.41, 0.25, 0.185, -8, 316), turn(c, 0.33, 0.28, 0.21, 18, 304)], { folds: 11, amp: 0.05, seed: 8, top: 0.9 });
  cl(c, [turn(c, 0.42, 0.24, 0.17, 78, 292), turn(c, 0.1, 0.29, 0.24, 82, 288), low(0, 0.5, -0.05, 0.33, 0.3, 84, 286), low(0, 0.06, -0.06, 0.37, 0.33, 84, 284)], { folds: 9, amp: 0.055, seed: 9 });
  c.p(() => {
    { const o = cling(s, T(-0.075, 0.49, 0.2), 0.012); s.ell(o, [0.022, 0.024, 0.018], { k: 0.005 }); for (const [a, l] of [[2.6, 0.06], [3.5, 0.055], [-0.2, 0.05], [0.5, 0.05], [-1.7, 0.07]] as const) s.tube([o, add(o, [Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.6, 0.012]), add(o, [Math.cos(a) * l, Math.sin(a) * l, 0])], [0.012, 0.018, 0.012], { k: 0.006 }); }
    sash(c, 0.125, 0.165, 3, 0.018, 0); const b = cling(s, T(0.02, 0.125, 0.26), 0.01); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; s.ball(add(b, [Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0]), 0.018, { k: 0.004 }); } s.ball(add(b, [0, 0, 0.012]), 0.012, { k: 0.003 });
    for (const x of [-0.13, -0.085, -0.04, 0.085, 0.13]) stud(s, T(x, 0.125, 0.24), 0.014);
    roll(s, add(j.gripR, [0.13, -0.01, -0.07]), add(j.gripR, [-0.13, 0.01, 0.075]), 0.031);
    // great sword under the left hand
    const p = add(j.handL, [-0.05, -0.035, 0.05]), tip: V3 = [0.05, 0.02, 0.34], d = norm(sub(tip, p)); s.ball(p, 0.03, { k: 0.004 }); s.limb(p, add(p, mul(d, 0.17)), 0.015, 0.015, { k: 0.003 }); const g = add(p, mul(d, 0.18)); s.tube([add(g, [-0.13, -0.025, 0]), add(g, [-0.05, 0, 0]), add(g, [0.05, 0, 0]), add(g, [0.13, -0.025, 0])], [0.013, 0.011, 0.011, 0.013], { k: 0.004 }); s.limb(g, tip, 0.031, 0.014, { k: 0.003, squash: [[0, 0, 1], 0.55] }); s.limb(g, add(g, mul(d, 0.22)), 0.037, 0.034, { k: 0.003, squash: [[0, 0, 1], 0.6] });
  });
  c.f(() => { mass(c, { brow: 0.5, temple: 0.4, thick: () => 0.012, wave: 0.5, nape: -1, burns: -0.4 }); mane2(c, { l: 0.06, w: 0.94, n: 11, r: 0.0145, curl: 0.014 }); tufts(c, 0.02); crown(c, 0.097, 0.045); });
});

// ------------------------------------------------------------------ Niklas Salm
const salm = figure([['NIKLAS', 0.32], ['GRAF SALM', 0.5]], {
  girth: 1.06, side: 1, twist: 2, head: { yaw: -14, pitch: -6 }, age: 0.55, traits: { nose: 1.05, jaw: 1.1, brow: 1.1, frown: 0.4 } as never, footL: [0.19, 0.07, 0.14], kneeL: [0.3, 0, 1], footR: [-0.1, 0.07, 0.0], kneeR: [-0.15, 0, 1], toes: 16,
  handR: [-0.35, 0.86, 0.14], elbowR: [-0.8, 0, -0.6], holdR: [-0.55, -0.25, 0.8], gripRadius: 0.022, handL: [0.31, 0.95, 0.13], elbowL: [1, -0.1, -0.5], palmL: { palm: [-0.7, -0.5, 0.1], dir: [0.1, -0.8, 0.5], curl: 0.6 },
}, (c) => {
  const { s, j, T } = c, sm = (rows: V3[][], o: object = {}) => s.detail(() => drape(s, rows, { closed: true, folds: 3, amp: 0.001, thick: 0.03, clear: 0.006, hem: 0.001, ...o }), 0.0185 * K * 0.8, 0.8);
  for (const q of SIDES) {
    hose(c, q, 0.064); shoe(c, q, { toe: 16, square: true, w: 0.05 });
    const [k, f] = legOf(j, q);
    c.p(() => { s.ell(add(k, [0, 0, 0.028]), [0.066, 0.075, 0.052], { k: 0.01 }); for (const t of [-0.085, -0.055, 0.06, 0.09]) s.ring(add(k, [0, t, 0]), 0.066, 0.008, sub(k, f), { k: 0.004 }); s.sheet([[add(k, [q * 0.06, 0.05, 0.02]), add(k, [q * 0.09, 0.03, -0.03])], [add(k, [q * 0.06, -0.05, 0.02]), add(k, [q * 0.09, -0.03, -0.03])]], 0.014, { k: 0.006 }); s.ring(lerp(k, f, 0.92), 0.047, 0.008, sub(k, f), { k: 0.004 }); });
  }
  // breastplate, fauld, two broad tassets over a mail skirt
  sm([arc(c, 0.52, 0.11, 0.09), arc(c, 0.42, 0.185, 0.155), arc(c, 0.3, 0.186, 0.18, 0, 0.01), arc(c, 0.17, 0.158, 0.148), arc(c, 0.12, 0.156, 0.142)]);
  sm([arc(c, 0.14, 0.166, 0.15), arc(c, 0.06, 0.185, 0.166), arc(c, 0.0, 0.2, 0.178)]);
  s.detail(() => drape(s, [arc(c, 0.02, 0.18, 0.156), arc(c, -0.1, 0.2, 0.178), arc(c, -0.27, 0.225, 0.2)], { closed: true, folds: 12, amp: 0.02, thick: 0.03, seed: 5, hem: 0.02 }), 0.0185 * K * 0.8, 0.8);
  const tas = (q: number, w = 0) => ([[0.075, 1, 0.186, 0.168], [0.035, 9, 0.196, 0.18], [-0.02, 14, 0.206, 0.19], [-0.1, 16, 0.22, 0.204], [-0.165, 20, 0.232, 0.214], [-0.195, 34, 0.236, 0.216]] as const).map(([y, a, rx, rz]) => turn(c, y, rx + w, rz + w, q > 0 ? a : -112, q > 0 ? 112 : -a));
  for (const q of SIDES) s.detail(() => drape(s, tas(q), { folds: 2, amp: 0.001, thick: 0.03, hem: 0.001, clear: 0.006 }), 0.0185 * K * 0.8, 0.8);
  c.p(() => {
    // rows of mail between and below the tassets
    for (let r = 0; r < 13; r++) for (let i = -8; i <= 8; i++) { const y = 0.03 - r * 0.0235; if (r < 9 && Math.abs(i) > (r < 2 ? 1 : 2)) continue; stud(s, T(i * 0.0235 + (r % 2) * 0.0118, y, 0.3), 0.0088, 0.006); }
    for (const q of SIDES) { const g = tas(q, 0.014), e = [...g.map((r) => r[q > 0 ? 0 : r.length - 1]), ...(q > 0 ? g[5].slice(1) : g[5].slice(0, -1).reverse())]; s.tube(e, 0.009, { k: 0.004 }); const h = tas(q, 0.012); for (let i = 1; i < 6; i++) stud(s, h[i][q > 0 ? 2 : h[i].length - 3], 0.008); for (let i = 3; i < 12; i += 2) stud(s, lerp(h[4][q > 0 ? i : h[4].length - 1 - i], h[5][q > 0 ? i : h[5].length - 1 - i], 0.4), 0.008); }
    cord(s, [T(-0.18, 0.17, 0.06), T(-0.09, 0.175, 0.22), T(0, 0.178, 0.24), T(0.09, 0.175, 0.22), T(0.18, 0.17, 0.06)], 0.01); cord(s, [T(-0.09, 0.5, 0.16), T(0, 0.475, 0.2), T(0.09, 0.5, 0.16)], 0.012); stud(s, T(0, 0.175, 0.26), 0.02);
    // the sash from the right shoulder to a rosette at the left hip, the sword belt
    s.sheet(spline([T(-0.12, 0.555, 0.08), T(-0.075, 0.47, 0.16), T(0.02, 0.35, 0.2), T(0.1, 0.24, 0.19), T(0.175, 0.13, 0.12)], 3).map((p, i, A) => { const d = norm(sub(A[Math.min(A.length - 1, i + 1)], A[Math.max(0, i - 1)])), n: V3 = norm([-d[1], d[0], 0]); return [-1, -0.33, 0.33, 1].map((u, k) => cling(s, add(p, mul(n, -u * 0.042)), [0.004, 0.016, 0.01, 0.006][k])); }), 0.018, { k: 0.004 });
    const r = cling(s, T(0.175, 0.12, 0.2), 0.015); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; s.ell(add(r, [Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.004]), [0.02, 0.02, 0.014], { k: 0.004 }); } for (const e of [0, 1]) s.tube([r, add(r, [0.01 + e * 0.02, -0.08, 0.0]), add(r, [0.0 + e * 0.035, -0.17, 0])], [0.014, 0.022, 0.026], { k: 0.005 });
    cord(s, [T(-0.02, 0.14, 0.24), T(0.08, 0.06, 0.25), T(0.2, 0.0, 0.2)], 0.013);
    // pauldrons and lames, couters, gauntlet cuffs
    for (const q of SIDES) { const [S, E, A] = q > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]; s.ell(add(S, [q * 0.012, 0.01, 0]), [0.082, 0.075, 0.09], { k: 0.01 }); for (let i = 0; i < 4; i++) s.drum(lerp(S, E, 0.22 + i * 0.13), lerp(S, E, 0.33 + i * 0.13), 0.066 - i * 0.003, { k: 0.004 }); s.limb(lerp(E, A, 0.1), lerp(E, A, 0.95), 0.054, 0.042, { k: 0.008 }); s.ell(E, [0.062, 0.062, 0.062], { k: 0.006 }); s.limb(lerp(E, A, 0.62), lerp(E, A, 0.98), 0.066, 0.046, { k: 0.003 }); s.ring(lerp(E, A, 0.63), 0.062, 0.009, sub(A, E), { k: 0.003 }); }
    roll(s, add(j.gripR, [0.09, 0.045, -0.13]), add(j.gripR, [-0.075, -0.035, 0.11]), 0.023);
    // sword upright at the left side
    const p: V3 = add(j.handL, [-0.015, 0.06, 0.045]), tip: V3 = [0.33, 0.06, 0.02]; s.ball(add(p, [0, 0.1, 0.01]), 0.028, { k: 0.004 }); s.limb(add(p, [0, 0.09, 0.01]), add(p, [0, -0.06, 0]), 0.017, 0.017, { k: 0.003 }); s.tube([add(p, [-0.11, -0.06, 0.03]), add(p, [0, -0.07, 0]), add(p, [0.11, -0.06, -0.03])], 0.012, { k: 0.003 }); s.limb(add(p, [0, -0.07, 0]), tip, 0.032, 0.017, { k: 0.004, squash: [[1, 0, 0], 0.55] });
    // visored helmet at his right foot
    s.ell([-0.28, 0.17, 0.1], [0.105, 0.13, 0.12], { k: 0.01 }); s.limb([-0.28, 0.02, 0.12], [-0.28, 0.1, 0.12], 0.125, 0.1, { k: 0.02 }); s.sheet([[[-0.38, 0.2, 0.2], [-0.28, 0.23, 0.265], [-0.18, 0.2, 0.2]], [[-0.38, 0.12, 0.2], [-0.28, 0.12, 0.3], [-0.18, 0.12, 0.2]], [[-0.36, 0.05, 0.19], [-0.28, 0.03, 0.25], [-0.2, 0.05, 0.19]]], 0.018, { k: 0.004 }); for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[-0.28 + e * 0.025, 0.09 + i * 0.03, 0.31], [-0.28 + e * 0.07, 0.098 + i * 0.03, 0.27]], 0.005, { cut: true, k: 0.002 });
  });
  // cloak bunched on the right shoulder, down to the ground on that side
  cl(c, [[T(-0.06, 0.57, 0.08), T(-0.1, 0.595, 0.0), T(-0.06, 0.57, -0.1)], [T(-0.17, 0.5, 0.13), T(-0.25, 0.51, 0.0), T(-0.17, 0.48, -0.15)], [T(-0.23, 0.36, 0.15), T(-0.32, 0.36, 0.0), T(-0.2, 0.34, -0.18)], [T(-0.24, 0.26, 0.12), T(-0.33, 0.26, 0.0), T(-0.2, 0.26, -0.2)]], { folds: 5, amp: 0.055, seed: 3, top: 0.8 });
  cl(c, [[T(-0.2, 0.46, -0.09), T(0, 0.48, -0.15), T(0.15, 0.46, -0.13)], [T(-0.3, 0.1, -0.1), T(0, 0.1, -0.22), T(0.2, 0.1, -0.17)], [[-0.36, 0.5, -0.02], [-0.02, 0.5, -0.26], [0.22, 0.5, -0.2]], [[-0.38, 0.03, 0.02], [-0.03, 0.02, -0.28], [0.24, 0.02, -0.22]]], { folds: 7, amp: 0.06, seed: 7, top: 0.5 });
  c.f(() => {
    mass(c, { brow: 0.36, temple: 0.2, thick: (t, u) => 0.02 + 0.008 * Math.abs(u), strands: 14, fine: 0.002, locks: 5, deep: 0.005, wave: 0.15, nape: -1, burns: -0.4, edge: 0.1 }); mane2(c, { l: 0.045, w: 1.02, n: 12, r: 0.0145, curl: 0.007 });
    for (let i = 0; i < 13; i++) { const a = -1.0 + i * 0.167; s.tube([c.H(Math.sin(a) * 0.075, 0.115, 0.03 + Math.cos(a) * 0.045), c.H(Math.sin(a) * 0.084, 0.085, 0.012 + Math.cos(a) * 0.085), c.H(Math.sin(a) * 0.082, 0.05, 0.012 + Math.cos(a) * 0.092)], [0.009, 0.011, 0.006], { k: 0.003 }); }
    tufts(c, 0.05);
  });
});

// ------------------------------------------------------------------ Cardinal Kollonitsch
const kollonitsch = figure([['LEOPOLD', 0.36], ['GRAF KOLLONITS', 0.7]], {
  side: 1, head: { yaw: 6, pitch: -9 }, age: 0.45, traits: { nose: 1.1, long: 1.03, brow: 1.05 } as never, footL: [0.13, 0.07, 0.02], footR: [-0.21, 0.07, 0.2], kneeR: [-0.3, 0, 1], toes: 18,
  handR: [-0.4, 1.2, 0.24], elbowR: [-0.8, -0.8, -0.1], holdR: [0.12, 0.98, 0.1], gripRadius: 0.016, handL: [0.36, 0.86, 0.1], elbowL: [0.8, 0, -0.5], palmL: { palm: [-0.7, 0, -0.4], dir: [0, -1, 0.1], curl: 0.6 },
}, (c) => {
  const { s, j, T } = c;
  shoe(c, -1, { toe: 18 }); shoe(c, 1, { toe: 18 });
  // cassock to the ground, the rochet over it, a tasselled mantle wound across the hips
  cl(c, [arc(c, 0.02, 0.17, 0.155), arc(c, -0.25, 0.225, 0.2), low(-0.03, 0.4, 0.02, 0.25, 0.23, 0, 360), low(-0.03, 0.03, 0.03, 0.3, 0.28, 0, 360)], { closed: true, folds: 17, amp: 0.04, seed: 4, top: 0.3 });
  cl(c, [arc(c, 0.55, 0.1, 0.082), arc(c, 0.42, 0.184, 0.145), arc(c, 0.2, 0.175, 0.16), arc(c, 0.05, 0.185, 0.17), arc(c, -0.2, 0.238, 0.215), low(-0.03, 0.4, 0.03, 0.275, 0.255, 0, 360)], { closed: true, folds: 9, amp: 0.022, seed: 6, top: 0.3 });
  cl(c, [[T(-0.2, 0.34, 0.02), T(-0.22, 0.22, 0.05), T(-0.23, 0.08, 0.06)], [T(-0.08, 0.32, 0.19), T(-0.1, 0.15, 0.215), T(-0.14, -0.06, 0.24)], [T(0.07, 0.29, 0.19), T(0.04, 0.06, 0.235), T(-0.02, -0.2, 0.27)], [T(0.19, 0.24, 0.08), T(0.2, -0.02, 0.14), T(0.13, -0.32, 0.22)], [T(0.24, 0.18, -0.06), T(0.28, -0.06, -0.02), T(0.26, -0.38, 0.05)]], { folds: 6, amp: 0.045, seed: 8, top: 1 });
  for (const q of SIDES) sleeve(c, q, 0.085, { amp: 0.028, folds: 5, end: 1.72 });
  // cape on the shoulders and the great cloak behind
  cl(c, [turn(c, 0.57, 0.085, 0.075, 14, 346), turn(c, 0.5, 0.195, 0.13, 20, 340), turn(c, 0.39, 0.255, 0.185, 32, 328), turn(c, 0.31, 0.275, 0.21, 46, 314)], { folds: 5, amp: 0.022, seed: 3, top: 0.7 });
  cl(c, [turn(c, 0.4, 0.245, 0.17, 66, 292), turn(c, 0.1, 0.32, 0.24, 70, 284), low(0, 0.5, -0.04, 0.37, 0.3, 72, 282), low(0, 0.05, -0.05, 0.36, 0.32, 76, 280)], { folds: 10, amp: 0.05, seed: 9 });
  c.p(() => {
    cord(s, [T(-0.1, 0.53, 0.14), T(-0.06, 0.44, 0.22), T(0.0, 0.365, 0.26), T(0.06, 0.44, 0.22), T(0.1, 0.53, 0.14)], 0.009);
    const p = cling(s, T(0.0, 0.32, 0.28), 0.01); s.slab(p, [0.02, 0.105, 0.016], 0.004, { k: 0.003 }); s.slab(add(p, [0, 0.014, 0]), [0.07, 0.02, 0.016], 0.004, { k: 0.003 });
    const g = j.gripR, d: V3 = norm([0.12, 0.98, 0.1]), X = add(g, mul(d, 0.19)); s.limb(add(g, mul(d, -0.09)), add(g, mul(d, 0.27)), 0.017, 0.015, { k: 0.003 }); s.limb(add(X, [-0.085, 0.01, 0]), add(X, [0.085, -0.01, 0]), 0.015, 0.015, { k: 0.003 }); for (const e of [add(X, [-0.09, 0.01, 0]), add(X, [0.09, -0.01, 0]), add(g, mul(d, 0.28))]) s.ball(e, 0.021, { k: 0.004 });
  });
  c.f(() => {
    mass(c, { brow: 0.55, temple: 0.45, thick: () => 0.012, wave: 0.5, nape: -1, burns: -0.35 }); mane2(c, { l: 0.085, w: 0.95, n: 11, r: 0.015, curl: 0.014 }); moustache(c, { w: 0.036, drop: 0.01, r: 0.0055, up: 0.008 }); for (let i = 0; i < 5; i++) s.tube([c.H((i - 2) * 0.007, -0.085, 0.103), c.H((i - 2) * 0.006, -0.11, 0.105), c.H((i - 2) * 0.002, -0.135, 0.098)], [0.006, 0.006, 0.002], { k: 0.003 });
    // cardinal's flat hat
    s.sheet(Array.from({ length: 4 }, (_, r) => Array.from({ length: 41 }, (_, i): V3 => { const a = (i / 40) * TAU, R = 0.085 + 0.034 * r; return c.H(Math.sin(a) * R, 0.09 + 0.012 * Math.sin(r * 1.05) + 0.006 * Math.sin(a * 3), -0.02 + Math.cos(a) * R * 1.04); })), 0.014, { k: 0.004 });
    s.ell(c.H(0, 0.105, -0.02), [0.092, 0.06, 0.104], { k: 0.01 }); s.ring(c.H(0, 0.104, -0.02), 0.095, 0.008, sub(c.H(0, 1, 0), c.H(0, 0, 0)), { k: 0.004 });
  });
});

// ------------------------------------------------------------------ Sonnenfels
const sonnenfels = figure([['JOSEF', 0.28], ['VON', 0.13, 0.055], ['SONNENFELS', 0.62]], {
  side: -2, twist: 4, head: { yaw: -5, pitch: 0 }, age: 0.6, traits: { nose: 1.08, long: 1.06, hollow: 0.3, brow: 0.95, jaw: 0.96 } as never, footL: [0.06, 0.07, 0.03], kneeL: [0.15, 0, 1], footR: [-0.25, 0.17, 0.24], kneeR: [-0.3, 0.1, 1], toes: 16,
  handR: [-0.34, 0.86, 0.1], elbowR: [-0.9, 0, -0.5], palmR: { palm: [0, -0.9, 0.3], dir: [0.1, -0.35, 0.9], curl: 0.6 }, handL: [-0.02, 1.2, 0.235], elbowL: [1, -0.75, 0.05], palmL: { palm: [0, -0.3, -1], dir: [-0.95, -0.15, 0], curl: 0.35 },
}, (c) => {
  const { s, j, T } = c;
  breeches(c, 0.076); for (const q of SIDES) shoe(c, q, { toe: 16, buckle: true });
  // long waistcoat cut away in two points
  s.detail(() => drape(s, [arc(c, 0.52, 0.12, 0.09, 2), arc(c, 0.42, 0.172, 0.135, 2), arc(c, 0.25, 0.165, 0.142, 1.5, 0.012), arc(c, 0.08, 0.162, 0.145, 2, 0.012), arc(c, -0.04, 0.182, 0.165, 9, 0.012), arc(c, -0.13, 0.195, 0.18, 26, 0.012)], { folds: 5, amp: 0.006, thick: 0.028, seed: 7 }), 0.0185 * K * 0.8, 0.8);
  for (const q of SIDES) sleeve(c, q, 0.064, { amp: 0.018, folds: 5, end: 1.75 });
  const G = coat(c, { w: 0.196, waist: 0.19, front: [30, 32, 52, 78], hem: 0.42, flare: 0.25, folds: 6, amp: 0.03, seed: 4 });
  // cloak over the left shoulder and arm, to the ground behind
  cl(c, [[T(0.04, 0.57, -0.1), T(0.1, 0.59, -0.02), T(0.1, 0.55, 0.07)], [T(0.14, 0.5, -0.17), T(0.25, 0.51, -0.02), T(0.19, 0.44, 0.12)], [T(0.2, 0.3, -0.18), T(0.35, 0.3, 0.0), T(0.26, 0.26, 0.17)], [T(0.2, 0.02, -0.2), T(0.34, 0.04, -0.02), T(0.27, 0.05, 0.14)], [[0.14, 0.45, -0.24], [0.33, 0.45, -0.06], [0.28, 0.5, 0.1]], [[0.1, 0.02, -0.28], [0.33, 0.12, -0.1], [0.29, 0.22, 0.06]]], { folds: 6, amp: 0.06, seed: 5, top: 0.8 });
  cl(c, [[T(-0.12, 0.45, -0.14), T(0.02, 0.5, -0.14), T(0.15, 0.48, -0.15)], [[-0.18, 0.75, -0.2], [0, 0.75, -0.25], [0.2, 0.75, -0.24]], [[-0.24, 0.03, -0.2], [-0.05, 0.02, -0.3], [0.14, 0.02, -0.28]]], { folds: 6, amp: 0.05, seed: 8, top: 0.5 });
  c.p(() => {
    jabot(c, 0.4, 0.028); buttons(c, 0, 0.36, 0, 0.0, 7, 0.0105);
    for (const e of [0, 1] as const) { const n = G[0].length; s.tube(G.slice(2).map((r) => r[e ? n - 1 : 0]), 0.014, { k: 0.004 }); for (let i = 0; i < 6; i++) { const r = G[4 + i * 2]; if (r) stud(s, r[e ? n - 5 : 4], 0.012); } }
    cuff(c, -1, 1.5, 1.8, 0.07, { lace: false, n: 3 }); cuff(c, 1, 1.5, 1.8, 0.07, { lace: false, n: 3 });
    roll(s, add(j.handR, [0.05, -0.01, 0.0]), add(j.handR, [-0.07, -0.01, 0.17]), 0.032);
    hanger(s, T(0.23, 0.02, 0.02), [0.25, -0.9, -0.35], 0.5, [0, 0.4, 1]);
  });
  c.f(() => { mass(c, { brow: 0.62, temple: 0.66, thick: (t, u) => 0.008 + 0.006 * Math.abs(u), strands: 14, fine: 0.0018, locks: 4, deep: 0.003, nape: -0.95, burns: -0.05, edge: 0.14 }); for (const q of SIDES) for (const y of [0.012, -0.018]) { s.tube([c.H(q * 0.083, y, 0.022), c.H(q * 0.09, y, -0.02), c.H(q * 0.08, y, -0.06)], [0.011, 0.014, 0.01], { k: 0.003 }); } s.tube(spline([c.H(0, -0.03, -0.115), c.H(0, -0.1, -0.125), c.H(0, -0.2, -0.12)], 3), [0.022, 0.018, 0.016, 0.016, 0.015, 0.013, 0.01], { k: 0.004 }); s.ball(c.H(0, -0.05, -0.128), 0.024, { k: 0.005 }); });
}, (s) => {
  // fluted stump of a column under the scroll, a cloth over it; shackles and rack under his foot
  s.lathe([[0.125, 0.0], [0.125, 0.04], [0.105, 0.06], [0.1, 0.74], [0.115, 0.77], [0.115, 0.8], [0, 0.8]], M, 24, -0.34, 0.03);
  s.piece(() => { s.sheet([[[-0.46, 0.6, 0.06], [-0.4, 0.62, 0.14], [-0.3, 0.56, 0.155], [-0.23, 0.62, 0.09]], [[-0.45, 0.76, 0.05], [-0.4, 0.78, 0.13], [-0.3, 0.77, 0.14], [-0.23, 0.77, 0.08]], [[-0.44, 0.815, 0.02], [-0.38, 0.82, 0.05], [-0.3, 0.82, 0.05], [-0.24, 0.815, 0.02]]], 0.03, { k: 0.01 }); s.slab([-0.24, 0.045, 0.24], [0.42, 0.09, 0.16], 0.01, { k: 0.01, ry: -20 } as never); for (let i = 0; i < 9; i++) s.limb([-0.42 + i * 0.045, 0.06, 0.32 - i * 0.012], [-0.41 + i * 0.045, 0.1, 0.33 - i * 0.012], 0.013, 0.007, { k: 0.004 }); s.limb([-0.42, 0.11, 0.3], [-0.12, 0.1, 0.18], 0.025, 0.02, { k: 0.006 }); }, 0.026);
});

// ------------------------------------------------------------------ Starhemberg
const starhemberg = figure([['RÜDIGER', 0.36], ['GRAF STARHEMBERG', 0.8]], {
  side: 2, twist: -6, head: { yaw: -48, pitch: -3 }, hair: 'allonge', age: 0.4, traits: { nose: 1.15, hook: 0.2, long: 1.02 } as never, footL: [0.16, 0.07, 0.2], kneeL: [0.25, 0, 1], footR: [-0.12, 0.07, -0.04], kneeR: [-0.35, 0, 1], toes: 20,
  handR: [-0.25, 1.02, -0.05], elbowR: [-1, 0, -0.25], fistR: true, handL: [0.36, 0.89, 0.12], elbowL: [0.9, 0, -0.4], palmL: { palm: [0, -1, 0], dir: [0.1, -0.1, 1], curl: 0.35 },
}, (c) => {
  const { s, j, T } = c;
  for (const q of SIDES) { hose(c, q, 0.068); boot(c, q, 0.97, 0.056, 0.082, { wrinkle: 0.007, top: 0.016 }); const [k] = legOf(j, q); c.p(() => { s.ell(add(k, [0, 0.03, 0.02]), [0.074, 0.085, 0.066], { k: 0.012 }); s.ring(add(k, [0, 0.1, 0]), 0.078, 0.011, [0, 1, 0], { k: 0.004 }); }); }
  // buff coat with a pleated skirt under the cuirass
  s.detail(() => drape(s, [arc(c, 0.1, 0.166, 0.148, 3), arc(c, -0.06, 0.205, 0.185, 5), arc(c, -0.22, 0.24, 0.22, 7), arc(c, -0.34, 0.262, 0.24, 9)], { folds: 13, amp: 0.035, thick: 0.034, seed: 5, top: 0.3 }), 0.0185 * K * 0.85, 0.8);
  s.detail(() => drape(s, [arc(c, 0.53, 0.115, 0.09), arc(c, 0.42, 0.184, 0.15), arc(c, 0.3, 0.182, 0.17, 0, 0.012), arc(c, 0.16, 0.166, 0.155, 0, 0.012), arc(c, 0.1, 0.17, 0.155, 0, 0.008)], { closed: true, folds: 3, amp: 0.001, thick: 0.03, hem: 0.001 }), 0.0185 * K * 0.8, 0.8);
  sleeve(c, -1, 0.066, { amp: 0.02, folds: 5, end: 1.85 });
  c.p(() => {
    jabot(c, 0.38, 0.036); sash(c, 0.125, 0.172, 5, 0.021, 0.006);
    cord(s, [T(-0.16, 0.47, 0.12), T(-0.08, 0.4, 0.2), T(0, 0.375, 0.24), T(0.08, 0.4, 0.2), T(0.16, 0.47, 0.12)], 0.009);
    const r = cling(s, T(0.12, 0.12, 0.24), 0.012); for (const e of SIDES) s.tube([r, add(r, [e * 0.05, 0.02, 0.02]), add(r, [e * 0.075, -0.02, 0.015]), add(r, [e * 0.03, -0.02, 0.005])], [0.014, 0.024, 0.022, 0.012], { k: 0.005 }); for (const e of [0, 1]) s.tube([r, add(r, [0.01 + e * 0.035, -0.14, 0.02]), add(r, [0.02 + e * 0.05, -0.33 + e * 0.05, 0.015])], [0.016, 0.026, 0.032], { k: 0.005, folds: { n: 4, amp: 0.004 } });
    const [S, E, A] = [j.shoulderL, j.elbowL, j.handL]; for (let i = 0; i < 5; i++) s.drum(lerp(S, E, 0.12 + i * 0.15), lerp(S, E, 0.25 + i * 0.15), 0.069 - i * 0.003, { k: 0.004 }); s.ell(E, [0.066, 0.066, 0.066], { k: 0.006 }); s.limb(lerp(E, A, 0.12), lerp(E, A, 0.9), 0.056, 0.044, { k: 0.008 }); s.limb(lerp(E, A, 0.58), lerp(E, A, 0.95), 0.072, 0.048, { k: 0.003 });
  });
  c.f(() => { for (const q of SIDES) for (let i = 0; i < 6; i++) { const y = -0.05 - i * 0.045; s.tube(spline([c.H(q * 0.09, y + 0.04, 0.03), c.H(q * 0.115, y + 0.01, 0.045 + 0.012 * (i % 2)), c.H(q * 0.095, y - 0.02, 0.06), c.H(q * 0.075, y, 0.04)], 2), [0.012, 0.017, 0.018, 0.017, 0.016, 0.013, 0.008], { k: 0.003 }); } moustache(c, { w: 0.026, drop: 0.006, r: 0.004, n: 2 }); });
}, (s) => {
  s.stack([{ w: 0.27, h: 0.08, m: M }, { w: 0.22, h: 0.03, m: M }, { w: 0.2, h: 0.62, m: M }, { w: 0.23, h: 0.03, m: M }, { w: 0.25, h: 0.05, m: M }] as never, 0, 0.37, 0.04);
  s.piece(() => drape(s, [[[0.3, 0.83, 0.12], [0.36, 0.84, 0.0], [0.3, 0.82, -0.08]], [[0.23, 0.72, 0.19], [0.25, 0.74, 0.02], [0.22, 0.7, -0.12]], [[0.21, 0.4, 0.22], [0.2, 0.4, 0.02], [0.19, 0.4, -0.18]], [[0.22, 0.04, 0.24], [0.17, 0.02, 0.0], [0.16, 0.02, -0.22]]], { folds: 6, amp: 0.05, top: 0.7, thick: 0.04, seed: 3, clear: false, hem: 0.01 }), 0.0185);
  s.piece(() => s.sheet([[[0.3, 0.82, 0.16], [0.46, 0.82, 0.14]], [[0.3, 0.7, 0.185], [0.46, 0.7, 0.165]], [[0.31, 0.56, 0.17], [0.45, 0.58, 0.16]]], 0.03, { k: 0.004 }), 0.018);
});

// ------------------------------------------------------------------ Rudolf IV
const rudolf = figure([['HERZOG', 0.34], ['RUDOLF DER STIFTER', 0.92]], {
  side: 1, twist: -3, head: { yaw: -22, pitch: -6 }, age: 0.3, traits: { nose: 1.08, long: 1.04 } as never, footL: [0.08, 0.07, 0.16], kneeL: [0.15, 0, 1], footR: [-0.24, 0.07, 0.08], kneeR: [-0.35, 0, 1], toes: 20,
  handR: [-0.3, 0.98, 0.06], elbowR: [-1, 0, -0.4], palmR: { palm: [0.7, 0, 0.4], dir: [0.2, -0.95, 0.2], curl: 0.5 }, handL: [0.27, 0.9, 0.17], elbowL: [1, -0.1, -0.5], palmL: { palm: [-0.8, 0, -0.35], dir: [-0.25, -0.85, 0.35], curl: 0.6 },
}, (c) => {
  const { s, j, T } = c;
  for (const q of SIDES) { hose(c, q, 0.064); shoe(c, q, { toe: 20, w: 0.04 }); }
  s.detail(() => drape(s, [arc(c, 0.55, 0.1, 0.08), arc(c, 0.42, 0.184, 0.148), arc(c, 0.26, 0.176, 0.158, 0, 0.01), arc(c, 0.1, 0.166, 0.15), arc(c, 0.0, 0.18, 0.165), arc(c, -0.14, 0.205, 0.187), arc(c, -0.29, 0.222, 0.202)], { closed: true, folds: 9, amp: 0.013, thick: 0.032, seed: 4, top: 0.3 }), 0.0185 * K * 0.85, 0.8);
  for (const q of SIDES) sleeve(c, q, 0.056, { amp: 0.012, folds: 5, end: 1.9 });
  // mantle with a broad collar, held open by the arms
  cl(c, [turn(c, 0.46, 0.2, 0.14, 46, 312), turn(c, 0.3, 0.285, 0.21, 56, 300), turn(c, 0.05, 0.32, 0.25, 62, 290), low(0, 0.5, -0.06, 0.34, 0.27, 64, 284), low(0, 0.03, -0.07, 0.36, 0.3, 66, 280)], { folds: 10, amp: 0.055, seed: 9 });
  c.s.detail(() => drape(s, [turn(c, 0.58, 0.075, 0.068, 10, 350), turn(c, 0.53, 0.15, 0.115, 12, 348), turn(c, 0.46, 0.225, 0.165, 18, 342), turn(c, 0.4, 0.255, 0.19, 24, 336)], { folds: 2, amp: 0.004, thick: 0.045, clear: 0.01 }), 0.0185 * K * 0.8, 0.8);
  c.p(() => {
    // dagged hem, buttons, belt of square plaques low on the hips
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, e = 0.012 * (i % 2), x = Math.sin(a), z = Math.cos(a); s.tube([T(x * 0.22, -0.275, z * 0.2), T(x * 0.228, -0.315 - e, z * 0.208), T(x * 0.23, -0.345 - e, z * 0.21)], [0.036, 0.031, 0.01], { k: 0.005, squash: [[x, 0, z], 0.5] } as never); }
    buttons(c, 0, 0.38, 0, 0.06, 11, 0.0105);
    s.tube(arc(c, 0.0, 0.196, 0.18, 0, 0, 24), 0.024, { k: 0.004, squash: [[0, 1, 0], 1.3] } as never);
    for (let i = -4; i <= 4; i++) { const a = i * 0.27, p = cling(s, T(Math.sin(a) * 0.24, 0.0, Math.cos(a) * 0.22), 0.004); s.slab(p, [0.042, 0.05, 0.02], 0.004, { k: 0.003, ry: a / D2R } as never); s.ball(add(p, [Math.sin(a) * 0.012, 0, Math.cos(a) * 0.012]), 0.01, { k: 0.002 }); }
    // sword at the left hip, dagger at the right, gloves in the left hand
    const g = T(0.16, 0.07, 0.2); s.ball(add(g, [0, 0.12, 0.02]), 0.024, { k: 0.004 }); s.limb(add(g, [0, 0.11, 0.02]), g, 0.014, 0.015, { k: 0.003 }); s.tube([add(g, [-0.07, -0.01, 0.05]), g, add(g, [0.07, -0.01, -0.05])], 0.012, { k: 0.003 }); s.limb(g, [0.29, 0.2, 0.0], 0.028, 0.014, { k: 0.003 });
    const h = T(-0.2, 0.02, 0.08); s.limb(add(h, [0, 0.08, 0.01]), h, 0.014, 0.014, { k: 0.003 }); s.limb(h, add(h, [-0.03, -0.3, -0.02]), 0.02, 0.01, { k: 0.003 });
    for (let i = 0; i < 5; i++) s.tube([add(j.handL, [-0.03, -0.03, 0.03]), add(j.handL, [-0.09 + i * 0.012, -0.05 - i * 0.012, 0.065]), add(j.handL, [-0.16 + i * 0.035, -0.09 - i * 0.022, 0.05])], [0.026, 0.026, 0.011], { k: 0.006 });
  });
  c.f(() => {
    // linen coif falling to the nape under the closed crown with its bow
    s.ell(c.H(0, 0.04, -0.03), [0.087, 0.09, 0.105], { k: 0.01 }); s.sheet([[0.05, 0.02, 0.092], [0.0, 0.0, 0.1], [-0.07, -0.01, 0.104], [-0.14, -0.02, 0.112]].map(([y, z, w]) => Array.from({ length: 13 }, (_, i): V3 => { const a = (62 + (236 * i) / 12) * D2R; return c.H(Math.sin(a) * w, y, -0.02 + z + Math.cos(a) * w * 1.05); })), 0.016, { k: 0.006 });
    crown(c, 0.102, 0.045, 0.07); s.tube(spline([c.H(0, 0.11, 0.09), c.H(0, 0.17, 0.05), c.H(0, 0.185, -0.015), c.H(0, 0.17, -0.08), c.H(0, 0.11, -0.12)], 3), 0.012, { k: 0.004 }); s.ball(c.H(0, 0.2, -0.015), 0.015, { k: 0.003 }); s.ell(c.H(0, 0.12, -0.015), [0.08, 0.055, 0.09], { k: 0.006 });
    tufts(c, 0.018, 18);
  });
}, (s) => {
  // carved stone with the drawing of his church
  s.piece(() => { s.slab([0.3, 0.3, 0.07], [0.23, 0.5, 0.2], 0.012, { k: 0.01, ry: 14 } as never); s.slab([0.29, 0.05, 0.08], [0.27, 0.11, 0.27], 0.01, { k: 0.01, ry: 14 } as never); s.drum([0.17, 0.56, 0.13], [0.42, 0.56, 0.06], 0.04, { k: 0.006 }); s.sheet([[[0.19, 0.56, 0.19], [0.42, 0.56, 0.13]], [[0.19, 0.38, 0.2], [0.43, 0.38, 0.14]], [[0.19, 0.24, 0.205], [0.42, 0.21, 0.15]], [[0.2, 0.17, 0.235], [0.42, 0.14, 0.18]]], 0.022, { k: 0.005 }); }, 0.019);
});

// ------------------------------------------------------------------ Fischer von Erlach
const fischer = figure([['JOHANN BERNHARD', 0.8], ['FISCHER V. ERLACH', 0.84]], {
  side: -1, twist: 6, head: { yaw: 18, pitch: 2 }, hair: 'allonge', age: 0.4, traits: { nose: 1.12, hook: 0.1, long: 1.0, jaw: 1.02 } as never, footL: [0.22, 0.07, 0.27], kneeL: [0.35, 0, 1], footR: [-0.1, 0.07, -0.02], kneeR: [-0.15, 0, 1], toes: 18,
  handR: [0.08, 1.2, 0.32], elbowR: [-1, -0.75, 0.1], holdR: [0.75, 0.5, 0.3], gripRadius: 0.009, handL: [0.3, 0.96, 0.2], elbowL: [0.9, -0.1, -0.5], palmL: { palm: [-0.9, 0, 0], dir: [0, -0.7, 0.7], curl: 0.55 },
}, (c) => {
  const { s, j, T } = c;
  breeches(c, 0.074); for (const q of SIDES) shoe(c, q, { toe: 18, buckle: true });
  vest(c, { w: 0.176, low: -0.17, flare: 1.18 });
  for (const q of SIDES) sleeve(c, q, 0.066, { amp: 0.02, folds: 5, end: 1.6 });
  const G = coat(c, { w: 0.2, waist: 0.19, front: [30, 30, 44, 62], hem: 0.44, flare: 0.29, folds: 9, amp: 0.045, seed: 6 });
  cl(c, [[T(-0.16, 0.47, -0.12), T(0, 0.5, -0.15), T(0.16, 0.47, -0.12)], [[-0.24, 0.8, -0.22], [0, 0.8, -0.29], [0.22, 0.8, -0.22]], [[-0.3, 0.4, -0.2], [-0.04, 0.4, -0.32], [0.2, 0.4, -0.24]], [[-0.36, 0.02, -0.14], [-0.08, 0.02, -0.33], [0.18, 0.02, -0.26]]], { folds: 8, amp: 0.055, seed: 7, top: 0.5 });
  c.p(() => {
    jabot(c, 0.37, 0.036); buttons(c, 0, 0.33, 0, -0.1, 9, 0.011);
    for (const e of [0, 1] as const) { const n = G[0].length; s.tube(G.slice(2).map((r) => r[e ? n - 1 : 0]), 0.016, { k: 0.004 }); for (let i = 0; i < 8; i++) { const r = G[4 + i * 2]; if (r) stud(s, r[e ? n - 5 : 4], 0.0135); } }
    for (const q of SIDES) cuff(c, q, 1.34, 1.72, 0.086, { lace: false, n: 4 });
    s.limb(add(j.gripR, [-0.07, -0.05, -0.03]), add(j.gripR, [0.1, 0.07, 0.04]), 0.0075, 0.005, { k: 0.002 });
    // plan with a curled lower edge in the left hand
    const o = j.handL; s.sheet([0, 0.33, 0.66, 1].map((v) => [0, 0.5, 1].map((u): V3 => add(o, [-0.04 + 0.16 * u + 0.03 * v, 0.02 - 0.34 * v + 0.04 * u, 0.07 - 0.05 * u + 0.05 * Math.sin(v * 3)]))), 0.018, { k: 0.004 });
  });
  c.f(() => { for (const q of SIDES) for (let i = 0; i < 6; i++) { const y = -0.05 - i * 0.045; s.tube(spline([c.H(q * 0.09, y + 0.04, 0.03), c.H(q * 0.115, y + 0.01, 0.045 + 0.012 * (i % 2)), c.H(q * 0.095, y - 0.02, 0.06), c.H(q * 0.075, y, 0.04)], 2), [0.012, 0.017, 0.018, 0.017, 0.016, 0.013, 0.008], { k: 0.003 }); } });
}, (s) => { s.piece(() => s.slab([-0.12, 0.22, -0.14], [0.2, 0.44, 0.18], 0.03, { k: 0.02 }), 0.03); });
void lace; void loop; void around; void crease;

const jasomirgott = figure([['HERZOG', 0.34], ['HEINRICH JASOMIRGOTT', 1.06]], {
  side: 1, twist: -3, head: { yaw: -40, pitch: -9 }, age: 0.28, traits: { nose: 1.12, long: 1.05, brow: 1.05 } as never, footL: [0.17, 0.05, 0.24], kneeL: [0.2, 0, 1], footR: [-0.15, 0.07, -0.02], kneeR: [-0.3, 0, 1], toes: 18,
  handR: [-0.19, 1.13, 0.13], elbowR: [-1, 0.05, -0.1], palmR: { palm: [0.3, 0, -0.9], dir: [0.75, -0.55, 0.1], curl: 0.4 }, handL: [0.31, 0.95, 0.2], elbowL: [1, -0.05, -0.5], palmL: { palm: [-0.7, -0.2, 0.2], dir: [-0.05, -0.95, 0.25], curl: 0.6 },
}, (c) => {
  const { s, j, T } = c;
  for (const q of SIDES) hose(c, q, 0.063);
  shoe(c, -1, { toe: 18, w: 0.04 }); shoe(c, 1, { toe: 18, w: 0.043 });
  // tunic gathered at the neck and pleated below the belt, slit over the forward leg
  s.detail(() => drape(s, [arc(c, 0.55, 0.095, 0.08), arc(c, 0.42, 0.18, 0.145), arc(c, 0.28, 0.174, 0.158, 0, 0.01), arc(c, 0.17, 0.162, 0.148)], { closed: true, folds: 15, amp: 0.022, thick: 0.03, seed: 4, top: 0.7 }), 0.0185 * K * 0.8, 0.8);
  cl(c, [turn(c, 0.17, 0.16, 0.145, 30, 354, 0, 22), turn(c, 0.0, 0.196, 0.178, 32, 366, 0, 22), low(0.0, 0.72, 0.01, 0.232, 0.222, 34, 376, 22), low(0.0, 0.5, 0.01, 0.25, 0.24, 34, 380, 22)], { folds: 17, amp: 0.038, top: 0.55, seed: 6 });
  for (const q of SIDES) sleeve(c, q, 0.058, { amp: 0.016, folds: 6, end: 1.8 });
  cuff(c, 1, 1.45, 1.8, 0.058, { lace: false, n: 3 });
  // mantle: off the right shoulder behind the arm, across the breast to the left shoulder and over that arm, to the ground on both sides
  cl(c, [turn(c, 0.57, 0.1, 0.085, -50, 326, 0, 20), turn(c, 0.52, 0.175, 0.13, -46, 320, 0, 20), turn(c, 0.45, 0.235, 0.17, -20, 312, 0, 20), turn(c, 0.36, 0.268, 0.195, 40, 300, 0, 20)], { folds: 6, amp: 0.022, seed: 8, top: 0.6 });
  cl(c, [[T(-0.19, 0.5, 0.04), T(-0.08, 0.545, 0.085), T(0.08, 0.57, 0.04)], [T(-0.12, 0.46, 0.15), T(0.03, 0.475, 0.165), T(0.19, 0.51, 0.04)], [T(-0.03, 0.4, 0.185), T(0.13, 0.385, 0.18), T(0.28, 0.41, 0.0)], [T(0.07, 0.29, 0.19), T(0.21, 0.25, 0.19), T(0.335, 0.27, 0.0)], [T(0.17, 0.16, 0.2), T(0.28, 0.12, 0.2), T(0.37, 0.12, 0.02)]], { folds: 5, amp: 0.026, seed: 3, top: 1 });
  cl(c, [turn(c, 0.47, 0.235, 0.16, 70, 300), turn(c, 0.36, 0.285, 0.2, 76, 300), turn(c, 0.16, 0.325, 0.235, 82, 300), turn(c, 0.0, 0.34, 0.25, 86, 300), low(0, 0.5, -0.04, 0.375, 0.28, 84, 302), low(0.01, 0.24, -0.05, 0.4, 0.3, 76, 304), low(0.01, 0.03, -0.06, 0.375, 0.3, 74, 300)], { folds: 13, amp: 0.05, seed: 9, top: 0.9 });
  c.p(() => {
    // plaited hem edge, upper belt and the broad slanting one with plaques
    s.tube(arc(c, 0.17, 0.176, 0.16, 0, 0, 24), 0.021, { k: 0.004, squash: [[0, 1, 0], 1.7] } as never);
    const B = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.19, 0.09 - 0.055 * Math.sin(a), Math.cos(a) * 0.176 + 0.004); }); s.sheet([0.036, 0, -0.036].map((h) => B.map((p) => add(p, [0, h, 0]))), 0.017, { k: 0.004 }); for (const h of [0.036, -0.036]) s.tube(B.map((p) => add(p, [0, h, 0])), 0.0065, { k: 0.002 });
    for (let i = -6; i <= 6; i++) { const a = i * 0.2, p = cling(s, T(Math.sin(a) * 0.25, 0.09 - 0.055 * Math.sin(a), Math.cos(a) * 0.23), 0.003); if (i % 2) s.ball(p, 0.0135, { k: 0.002 }); else for (const e of SIDES) s.tube([add(p, [-0.016, e * 0.016, 0]), add(p, [0.016, -e * 0.016, 0])], 0.0055, { k: 0.002 }); }
    // sword at the hip, roll in the gauntlet with the charter hanging from it
    const g = T(0.2, 0.0, 0.17); s.ball(add(g, [-0.005, 0.15, 0.015]), 0.021, { k: 0.004 }); s.limb(add(g, [-0.005, 0.14, 0.015]), g, 0.015, 0.016, { k: 0.003 }); s.tube([add(g, [-0.06, -0.012, 0.04]), g, add(g, [0.06, -0.012, -0.03])], 0.012, { k: 0.003 }); s.limb(g, [0.3, 0.3, -0.12], 0.026, 0.014, { k: 0.003 });
    const h = add(j.handL, [-0.02, -0.03, 0.035]); roll(s, add(h, [-0.125, -0.028, 0.05]), add(h, [0.115, 0.03, -0.02]), 0.026);
    s.sheet([[0, 0.0], [-0.12, 0.018], [-0.26, 0.008], [-0.4, 0.024], [-0.43, 0.045]].map(([y, z], r) => [-0.105, -0.05, 0.01, 0.06, 0.12].map((x, i): V3 => add(h, [x * (1 + r * 0.06) + 0.012 * r, y + x * 0.22, 0.015 - x * 0.3 + z + 0.008 * Math.sin(i * 2 + r)]))), 0.014, { k: 0.004 });
    s.drum(add(h, [-0.09, -0.455, 0.09]), add(h, [0.18, -0.4, 0.01]), 0.017, { k: 0.004 });
  });
  c.f(() => { mass(c, { brow: 0.5, temple: 0.4, thick: () => 0.012, wave: 0.5, nape: -1, burns: -0.4 }); mane2(c, { l: 0.12, w: 0.98, n: 11, r: 0.0155, curl: 0.014 }); s.ell(c.H(0, 0.1, -0.015), [0.082, 0.05, 0.096], { k: 0.006 });
    crown(c, 0.1, 0.012, 0.07); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.ball(c.H(Math.sin(a) * 0.098, 0.115 - Math.cos(a) * 0.012, -0.014 + Math.cos(a) * 0.117), 0.0135, { k: 0.004 }); } });
});
const w = { place: 'Rathauspark', year: '1867', fixed: false, clear: 1.6 };
export default works(
  { ...w, id: 'rp-leopold', name: 'Duke Leopold VI', artist: 'Johann Preleuthner', photo: 'rp-leopold', x: -743.9, z: -507.6, facing: 191, about: 'Leopold the Glorious, the Babenberg duke under whom Vienna received its town charter in 1221. Like its neighbours the statue stood on the Elisabethbrücke over the Wien until 1897.', build: leopold },
  { ...w, id: 'rp-salm', name: 'Niklas Graf Salm', artist: 'Matthias Purkartshofer', photo: 'rp-salm', x: -759.5, z: -510.7, facing: 191, about: 'He was seventy when he led the defence of Vienna against the Ottoman army in 1529. A falling stone wounded him in the last assault, and he died of it the next year.', build: salm },
  { ...w, id: 'rp-kollonitsch', name: 'Bishop Leopold Kollonitsch', artist: 'Vincenz Pilz', photo: 'rp-kollonitsch', x: -775.3, z: -513.9, facing: 191, about: 'During the siege of 1683 he cared for the wounded, and after it for some five hundred orphans found in the Ottoman camp.', build: kollonitsch },
  { ...w, id: 'rp-sonnenfels', name: 'Joseph von Sonnenfels', artist: 'Hanns Gasser', photo: 'rp-sonnenfels', x: -790.8, z: -517.0, facing: 191, about: 'The jurist who brought about the end of torture in Austria in 1776 sets his foot on its instruments. The statue was taken away in 1938 because of his Jewish descent and came back after the war.', build: sonnenfels },
  { ...w, id: 'rp-starhemberg', name: 'Ernst Rüdiger von Starhemberg', artist: 'Johann Fessler', photo: 'rp-starhemberg', x: -782.4, z: -476.8, facing: 11, about: 'Commander of Vienna during the Ottoman siege of 1683.', build: starhemberg },
  { ...w, id: 'rp-rudolf', name: 'Duke Rudolf IV', artist: 'Josef Gasser', photo: 'rp-rudolf', x: -766.6, z: -473.7, facing: 11, about: 'Rudolf the Founder, who in his seven years as duke founded the university and laid the stone for the new St. Stephen’s.', build: rudolf },
  { ...w, id: 'rp-fischer', name: 'Johann Bernhard Fischer von Erlach', artist: 'Josef Cesar', photo: 'rp-fischer', x: -797.8, z: -479.9, facing: 11, about: 'The architect of the Karlskirche and the court library, with pencil and plan.', build: fischer },
  { ...w, id: 'rp-jasomirgott', name: 'Duke Heinrich II Jasomirgott', artist: 'Franz Melnitzky', photo: 'rp-jasomirgott', x: -751.2, z: -470.7, facing: 11, about: 'The first duke of Austria, who moved his court to Vienna around 1145 and founded the Schottenstift.', build: jasomirgott },
);
