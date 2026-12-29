import { spline } from '../lib/head.ts';
import { add, lerp, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, TAU, arc, buttons, coat, crease, man, mass, necktie, revers, saw, say, shawl, shoe, sleeve, trousers, vest, type Ctx, type V2 } from './park-lib.ts';
import { beard } from './park-stadtpark-b.ts';
import { moustache } from './park-ring.ts';

/** Mayors, chancellors and presidents in the Rathauspark. */
const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
const box = (c: Ctx, x: number, y0: number, z0: number, z1: number) => { const { s } = c; for (const q of SIDES) s.slab([q * (x + 1), 1.2, 0], [2, 3, 3], 0.004, { cut: true, k: 0.01 }); s.slab([0, 1.2, z1 + 1], [3, 3, 2], 0.004, { cut: true, k: 0.01 }); s.slab([0, 1.2, z0 - 1], [3, 3, 2], 0.004, { cut: true, k: 0.01 }); s.slab([0, y0 - 1, 0], [3, 2, 3], 0.004, { cut: true, k: 0.006 }); };

/** close beard as a smooth coat over jaw and chin with a clipped moustache */
const stubble = (c: Ctx) => { const { s, H } = c; s.ell(H(0, -0.094, 0.058), [0.05, 0.043, 0.043], { k: 0.012 }); for (const q of SIDES) s.tube([H(q * 0.069, -0.02, 0.012), H(q * 0.063, -0.06, 0.03), H(q * 0.042, -0.092, 0.056)], [0.009, 0.015, 0.02], { k: 0.012 }); for (let i = 0; i < 22; i++) { const a = -1.3 + (2.6 * i) / 21; s.tube([H(Math.sin(a) * 0.055, -0.072, 0.052 + Math.cos(a) * 0.045), H(Math.sin(a) * 0.046, -0.12, 0.052 + Math.cos(a) * 0.04)], [0.005, 0.003], { k: 0.004 }); } moustache(c, { w: 0.026, drop: 0.012, r: 0.0062, n: 3 }); };

function koerner(s: Sculpt) {
  s.nearTris = 38000; s.farTris = 3500;
  s.block([0, 0.35, 0], [1.05, 0.9, 0.95], '#b9b2a4'); s.block([0, 0.83, 0], [0.98, 0.06, 0.88], '#b9b2a4');
  s.at({ pos: [0, 0, 0.476] }, () => say(s, 'THEODOR KÖRNER', [0, 0.45, 0], 0.075, 0.8, '#5c564c', { face: 'sans' }));
  s.tone = '#6f8f86';
  s.at({ pos: [0, 0.86, 0] }, () => man(s, 1.36, { ...STAND, headScale: 1.02, girth: 1.02, head: { yaw: 2, pitch: -3 }, age: 0.7, traits: { nose: 1.05, jaw: 1.0, brow: 1.15, eyes: 0.95, lips: 0.9, hollow: 0.1 } as never,
    footL: [0.11, 0.075, 0.04], footR: [-0.11, 0.075, 0.02], toes: 8, handL: [0.1, 0.95, -0.24], elbowL: [1, 0, -0.1], handR: [-0.1, 0.97, -0.25], elbowR: [-1, 0, -0.1] }, (c) => {
    const { T } = c;
    c.f(() => stubble(c));
    trousers(c, { r: 0.066, amp: 0.004 });
    for (const q of SIDES) shoe(c, q, { toe: 8 });
    // the long coat falls like a block, the arms beside it, one front laid far over the other
    c.s.detail(() => { drape(c.s, [arc(c, 0.585, 0.07, 0.066, 0, -0.01), arc(c, 0.54, 0.105, 0.08, 0, -0.008), arc(c, 0.505, 0.205, 0.1, 0, -0.005), arc(c, 0.44, 0.21, 0.128), arc(c, 0.36, 0.196, 0.15, 0, 0.005), arc(c, 0.18, 0.172, 0.15), arc(c, 0.0, 0.19, 0.165), arc(c, -0.3, 0.198, 0.172), arc(c, -0.53, 0.2, 0.175)], { closed: true, clear: false, folds: 4, amp: 0.003, thick: 0.035, seed: 3 } as never); const S = c.s;
      for (const q of SIDES) { const a = T(q * 0.215, 0.462, -0.01), e = T(q * 0.262, 0.17, -0.045), h = T(q * 0.13, 0.0, -0.2); S.limb(a, e, 0.066, 0.056, { k: 0.03 }); S.limb(e, h, 0.055, 0.047, { k: 0.02 }); S.limb(T(q * 0.12, 0.51, -0.015), T(q * 0.215, 0.48, -0.01), 0.05, 0.052, { k: 0.05 }); }
    }, 0.0185 * 1.36, 0.8);
    c.p(() => {
      const S = c.s;
      const on = (x: number, y: number, d: number): V3 => { let z = 0.3; while (z > 0 && S.probe(T(x, y, z)) > 0.001) z -= 0.002; return T(x, y, z + d); };
      const I = spline([[0.066, 0.56, 0], [0.076, 0.5, 0], [0.036, 0.37, 0], [-0.026, 0.24, 0], [-0.054, 0.155, 0]] as V3[], 4), O = spline([[0.1, 0.565, 0], [0.15, 0.46, 0], [0.135, 0.33, 0], [0.058, 0.215, 0], [-0.046, 0.15, 0]] as V3[], 4), n = I.length - 1;
      const panel = [0.15, 0.05, -0.1, -0.25, -0.4, -0.52].map((y) => [-0.055, 0.0, 0.05, 0.1, 0.14].map((x, k) => on(x, y, [0.008, 0.008, 0.006, 0.002, -0.006][k])));
      const lap = I.map((a, k) => [0, 0.3, 0.65, 1].map((u, m) => { const q = lerp(a, O[k], u); return on(q[0], q[1], [0.016, 0.018, 0.014, 0.008][m] * (k === n ? 0.6 : 1)); }));
      const edge = spline([[-0.078, 0.56, 0], [-0.045, 0.47, 0], [0.036, 0.365, 0]] as V3[], 4).map((q) => on(q[0], q[1], 0.004));
      S.sheet(panel, 0.018, { k: 0.008 }); S.sheet(lap, 0.02, { k: 0.004 }); S.tube(edge, 0.011, { k: 0.005 });
      crease(c, [[-0.17, 0.165], [-0.1, 0.16], [-0.06, 0.158]], 0.009);
      S.tube(hoop([0, 0, 0], 0.074, 0.07, 62, 298, 12).map((q) => T(q[0], 0.575, q[2] - 0.012)), 0.017, { k: 0.01 });
    });
  }));
}
function seitz(s: Sculpt) {
  const m = '#cfc8b8';
  s.nearTris = 46000; s.farTris = 4000;
  s.block([0, 0.36, 0.05], [1.12, 0.92, 1.05], m); s.block([0.02, 0.5, 0.578], [0.78, 0.42, 0.02], '#dcd8cd');
  s.at({ pos: [0.02, 0, 0.589] }, () => { say(s, 'KARL SEITZ', [0, 0.56, 0], 0.095, 0.62, '#6b655a', { face: 'sans' }); say(s, '1869-1950', [0, 0.42, 0], 0.06, 0.34, '#6b655a', { face: 'sans' }); });
  s.tone = '#5d6d68';
  s.at({ pos: [0, 0.82, 0] }, () => man(s, 1.3, { ...STAND, headScale: 1.02, girth: 0.97, side: 1, twist: 3, head: { yaw: 12, pitch: 1 }, beard: 'short', age: 0.55, traits: { nose: 1.12, hook: 0.1, jaw: 0.98, brow: 1.05, eyes: 0.98, long: 1.06, hollow: 0.2 } as never,
    pelvis: [-0.02, 0.945, 0.03], footL: [0.23, 0.075, 0.24], kneeL: [0.35, 0, 1], footR: [-0.08, 0.075, -0.02], kneeR: [-0.1, 0, 1], toes: 14, handR: [-0.14, 1.09, 0.38], elbowR: [-1, -0.6, -0.4], palmR: { palm: [0.3, 0.9, 0.1], dir: [0.6, -0.25, 0.75], curl: 0.3 }, handL: [0.3, 0.86, 0.06], elbowL: [0.7, 0, -0.7], palmL: { palm: [-0.9, 0, 0.1], dir: [0, -1, 0.1], curl: 0.4 } }, (c) => {
    s.slab([0.03, 0.0, 0.09], [0.62, 0.05, 0.62], 0.02, { k: 0.02, ry: 8 } as never);
    trousers(c, { r: 0.074, amp: 0.009 });
    // jacket buttoned once, the long overcoat open above it
    const J = drape(c.s, [arc(c, 0.52, 0.13, 0.09, 14), arc(c, 0.42, 0.176, 0.135, 10, 0.004), arc(c, 0.25, 0.168, 0.145, 2, 0.01), arc(c, 0.1, 0.166, 0.148, 1.5, 0.01), arc(c, -0.06, 0.185, 0.165, 7, 0.01), arc(c, -0.15, 0.19, 0.17, 20, 0.01)], { folds: 5, amp: 0.007, thick: 0.026, seed: 5 });
    for (const q of SIDES) { shoe(c, q, { toe: 14 }); sleeve(c, q, 0.062, { amp: 0.01, folds: 4, end: 1.9 }); }
    const G = coat(c, { w: 0.2, waist: 0.196, front: [36, 38, 42, 50], hem: 0.5, flare: 0.225, folds: 5, amp: 0.012, seed: 3 });
    c.p(() => { shawl(c, G, { r0: 0.7, r1: 6, w: 0.075, notch: 0.12, t: 0.022 }); revers(c, J, { y: 0.24, w: 0.05, notch: 0.4, t: 0.024 }); necktie(c, 'long'); buttons(c, 0, 0.22, 0, 0.12, 2, 0.011); });
    c.f(() => { mass(c, { brow: 0.72, temple: 0.76, thick: () => 0.005, strands: 18, fine: 0.0012, deep: 0.0014, nape: -0.85, burns: -0.5, edge: 0.14 }); });
  }));
}
function popper(s: Sculpt) {
  const m = '#dcdbd2';
  s.nearTris = 34000; s.farTris = 3000;
  s.stack([{ w: 1.0, d: 0.86, h: 0.36, m }, { w: 0.78, d: 0.64, h: 1.12, m }, { w: 0.86, d: 0.7, h: 0.08, m }, { w: 0.8, d: 0.62, h: 0.24, m }, { w: 0.84, d: 0.66, h: 0.035, m }] as never, -0.1);
  s.at({ pos: [0, 1.58, 0.312] }, () => { s.block([0, 0, 0.0], [0.72, 0.19, 0.012], '#d2d0c6'); say(s, 'POPPER-LYNKEUS', [0, 0, 0.007], 0.115, 0.66, '#94803f', { face: 'sans', depth: 0.008 }); });
  s.tone = m;
  const K = 1.68, y0 = 1.15;
  s.at({ pos: [0, 1.735 - y0 * K, 0.0] }, () => man(s, K, { ...STAND, dress: 'nude', muscle: 0.7, girth: 1.08, headScale: 1.06, head: { yaw: 6, pitch: -2 }, age: 1, traits: { nose: 1.12, jaw: 1.1, chin: 0.95, brow: 1.2, frown: 0.8, hollow: 0.2, lips: 0.9, eyes: 0.92 } as never, handL: [0.3, 0.9, 0], handR: [-0.3, 0.9, 0] }, (c) => {
    c.s.slab(c.T(0, 0.2, 0.0), [0.46, 0.36, 0.3], 0.02, { k: 0.05 }); c.s.slab(c.T(0, 0.33, 0.0), [0.44, 0.22, 0.25], 0.05, { k: 0.07 });
    box(c, 0.22, y0, -0.14, 0.17);
    c.f(() => {
      mass(c, { brow: 0.7, temple: 0.62, thick: (t, u) => 0.014 + 0.03 * Math.abs(u) ** 1.5 + 0.012 * Math.max(0, Math.sin((t - 70) * D2R)), strands: 11, fine: 0.0026, locks: 5, deep: 0.007, sweep: 0.2, wave: 0.8, nape: -0.85, burns: -0.35, edge: 0.13 });
      moustache(c, { w: 0.044, drop: 0.032, r: 0.0085, n: 5 });
    });
  }, 0.0165));
}
function schaerf(s: Sculpt) {
  const v = '#59666a';
  s.nearTris = 38000; s.farTris = 3000;
  s.block([0, 0.18, 0], [0.92, 0.56, 0.92], 'graniteGrey');
  s.tone = v;
  // rough bronze stele, as if wrapped in cloth
  s.piece(() => {
    s.shape((x, y, z) => {
      const t = (y - 0.46) / 1.62, w = 0.27 + 0.035 * t, d = 0.25 + 0.03 * t, q = [Math.abs(x) - w, Math.abs(y - 1.26) - 0.8, Math.abs(z) - d], o = Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - 0.03;
      return (o + 0.009 * Math.sin(y * 21 + 5 * Math.sin(x * 6 + z * 5)) * Math.sin(x * 9 - z * 11 + y * 3) + 0.006 * Math.sin(x * 37 + 3 * Math.sin(y * 19)) * Math.sin(y * 43 + z * 31) + 0.014 * Math.sin(x * 4 + z * 7 + y * 2.4)) * 0.7;
    }, [0, 1.26, 0], 0.98, { k: 0.02 });
    // threads and folds pressed into the skin
    for (let i = 0; i < 16; i++) { const y = 1.05 + i * 0.058, z = 0.29 + 0.02 * ((y - 0.46) / 1.62); s.tube([-1, -0.6, -0.2, 0.2, 0.6, 1].map((u, k): V3 => [u * 0.27, y - 0.09 * (1 - u * u) + 0.025 * Math.sin(k * 2.1 + i), z + 0.004]), 0.006, { k: 0.008 }); }
    for (let i = 0; i < 12; i++) { const y = 0.6 + i * 0.12; s.tube([-1, -0.4, 0.3, 1].map((u, k): V3 => [0.305 + 0.02 * ((y - 0.46) / 1.62), y + 0.08 * u + 0.03 * Math.sin(k * 3 + i), u * 0.23]), 0.008, { k: 0.01 }); }
  }, 0.024);
  s.at({ pos: [0.02, 0.62, 0.3], rx: -8 }, () => { s.block([0, 0, 0], [0.5, 0.2, 0.03], '#6b797b'); say(s, 'DR. ADOLF SCHÄRF', [0, 0.04, 0.016], 0.055, 0.44, '#93a09f', { face: 'sans', depth: 0.006 }); say(s, '1890 - 1965', [0, -0.045, 0.016], 0.055, 0.32, '#93a09f', { face: 'sans', depth: 0.006 }); });
  const K = 1.45;
  s.at({ pos: [0, 2.02 - 1.52 * K, 0.0] }, () => man(s, K, { ...STAND, dress: 'nude', muscle: 0.3, girth: 1.02, headScale: 1.05, head: { yaw: 0, pitch: -6 }, age: 0.8, traits: { nose: 1.15, hook: 0.15, jaw: 1.02, chin: 1.06, brow: 1.05, hollow: 0.45, lips: 1.0 } as never }, (c) => {
    box(c, 0.1, 1.5, -0.13, 0.13);
    c.f(() => { mass(c, { brow: 0.8, temple: 0.82, thick: () => 0.004, strands: 20, fine: 0.0012, deep: 0.0012, nape: -0.85, burns: -0.4, edge: 0.14 }); });
  }, 0.0165));
}
function renner(s: Sculpt) {
  const g = '#77766f', d = '#4d4f52', st = '#b7bbb9', N = 12, R = 2.75, H = 4.6;
  s.nearTris = 30000; s.farTris = 3500;
  const ring = (r: number): V2[] => Array.from({ length: N }, (_, i): V2 => { const a = ((i + 0.5) / N) * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; });
  s.frustum(ring(3.15), ring(3.15), -0.1, 0.3, g); s.frustum(ring(3.12), ring(3.12), 0.3, 0.34, '#8c8b83');
  s.block([0, 0.07, 3.25], [1.6, 0.14, 0.5], g);
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * 360; s.at({ ry: a }, () => {
    // each post and its arm of two steel sections with a gap between them
    for (const q of SIDES) { s.block([q * 0.062, 0.34 + (H - 0.34) / 2, R], [0.05, H - 0.34, 0.1], st); s.block([q * 0.062, H - 0.05, (R + 0.78) / 2], [0.05, 0.1, R - 0.78], st); }
    s.block([0, 0.36, R], [0.24, 0.03, 0.2], st);
  }); }
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, b = ((i + 1) / 48) * TAU, f = (r: number, t: number): V2 => [Math.sin(t) * r, Math.cos(t) * r], q: V2[] = [f(0.8, a), f(0.8, b), f(0.75, b), f(0.75, a)]; s.frustum(q, q, H - 0.08, H - 0.02, st); }
  s.block([0, 0.78, 0], [0.98, 0.88, 0.98], d); s.block([0, 1.27, 0], [0.96, 0.13, 0.96], '#5a5c5f');
  s.at({ pos: [0, 0, 0.481] }, () => say(s, 'DR. KARL RENNER', [0, 1.27, 0], 0.1, 0.92, '#2f3133', { face: 'sans', depth: 0.012 }));
  for (const [ry, t] of [[-90, '14.12.1870'], [90, '31.12.1950']] as const) s.at({ ry }, () => s.at({ pos: [0, 0, 0.481] }, () => say(s, t, [0, 1.27, 0], 0.1, 0.7, '#2f3133', { face: 'sans', depth: 0.012 })));
  s.drum([0, 1.3, 0], [0, 1.52, 0], 0.13, { m: '#8f9391' });
  s.tone = '#c6cac9';
  const K = 1.75;
  s.at({ pos: [0, 1.46 - 1.565 * K, 0.0] }, () => man(s, K, { ...STAND, dress: 'nude', muscle: 0.2, girth: 1.05, headScale: 1.08, head: { yaw: 0, pitch: -4 }, age: 0.9, traits: { nose: 1.12, jaw: 1.05, chin: 1.1, brow: 1.12, hollow: 0.1, lips: 0.95, ears: 1.1 } as never }, (c) => {
    box(c, 0.075, 1.565, -0.1, 0.1);
    c.f(() => { mass(c, { brow: 0.97, temple: 0.92, thick: (t, u) => 0.003 + 0.004 * Math.abs(u), strands: 16, fine: 0.0016, deep: 0.0018, nape: -0.8, burns: -0.3, edge: 0.18 }); beard(c, { long: 0.035, wide: 0.86, point: 0.7 }); });
  }, 0.0165));
}
void add; void vest;

const w = { place: 'Rathauspark' };
export default works(
  { ...w, id: 'koerner', name: 'Theodor Körner', artist: 'Hilde Uray', year: '1963', photo: 'koerner', x: -737.3, z: -457.4, facing: 58, clear: 1.8, about: 'General, mayor of Vienna and from 1951 the first Austrian president elected by the people..', build: koerner },
  { ...w, id: 'seitz', name: 'Karl Seitz', artist: 'Gottfried Buchberger', year: '1962', photo: 'seitz', x: -725.1, z: -514.8, facing: 149, clear: 1.8, about: 'Mayor of Red Vienna from 1923 until he was arrested in the town hall in February 1934.', build: seitz },
  { ...w, id: 'popper-lynkeus', name: 'Josef Popper-Lynkeus', artist: 'Hugo Taglang', year: '1926, made anew 1951', photo: 'popper', x: -796.7, z: -406.4, facing: 46, clear: 1.6, about: 'Engineer and social reformer who asked that everyone be guaranteed food and shelter. His bust was removed in 1938 and made anew in 1951.', build: popper },
  { ...w, id: 'schaerf', name: 'Adolf Schärf', artist: 'Alfred Hrdlicka', year: '1985', photo: 'schaerf', x: -698.5, z: -634.1, facing: 52, clear: 1.6, about: 'President of Austria from 1957 to 1965, a head on a rough bronze pillar.', build: schaerf },
  { ...w, id: 'renner', name: 'Karl Renner', artist: 'Alfred Hrdlicka', year: '1967', photo: 'renner', x: -764.8, z: -318.7, facing: 101, clear: 4, about: 'State chancellor at the founding of both republics. His steel head stands inside a cage of steel posts by the architect Josef Krawina.', build: renner },
);
