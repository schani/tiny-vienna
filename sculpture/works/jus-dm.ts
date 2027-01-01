import { cuirass } from './jus-dm-lib.ts';
import type { Work } from '../lib/work.ts';
import { TONES } from '../lib/materials.ts';
import { letter } from '../letters.ts';
import { bowCrown, raptor } from './palace-lib.ts';
import { add, cloth, cross, lerp, mul, norm, spline, strand, sub, SIDES, TAU, type Sculpt, type V3 } from './jus-lib.ts';
import { BRONZE, DM, bay, oak } from './jus-dm-lib.ts';

/** Deutschmeister monument: granite steps and pier, the two battle reliefs with the wreath, the trophy with the double eagle at the back. Sizes from the city's laser model and long-lens photographs. */
type P2 = [number, number];
TONES.dmGranit ??= { base: '#a1978e', cav: '#5d5650', top: '#b9b0a6' };
const G = 'dmGranit';

/** outline of the steps, drawn in by d: sides, slanting corners, round bay in front and behind */
const stepped = (d: number): P2[] => {
  const q: P2[] = [[5.2 - d, 2.4 - 0.45 * d], [3.95 - 0.72 * d, 4.0 - 0.95 * d], [2.05 - 0.2 * d, 4.4 - 0.98 * d]];
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, x = Math.cos(a) * (1.95 - 0.2 * d); q.push([x, 4.42 - 0.98 * d + 0.72 * Math.sin(a)]); }
  q.push(...q.slice(0, 3).reverse().map(([x, z]): P2 => [-x, z]));
  const back = q.map(([x, z]): P2 => [-x, -z]);
  return [...back, ...q].map(([x, z]): P2 => [x, z]);
};
const box = (w: number, z0: number, z1: number): P2[] => [[-w, z0], [w, z0], [w, z1], [-w, z1]];
/** middle block with its bays before and behind, g = how far the outline stands out */
const block = (g: number): P2[] => { const f: P2[] = []; for (let i = 0; i <= 14; i++) { const p = bay(1 - (2 * i) / 14, g); f.push([p[0], p[2]]); } return [...f.map(([x, z]): P2 => [-x, -z]), ...f]; };
const sq = (h: number): P2[] => box(h, -h, h);

function pedestal(s: Sculpt) {
  s.tone = G; s.nearTris = 9000;
  for (const [i, d] of [0, 0.58, 1.16, 1.74].entries()) { const y = 0.235 * i; s.frustum(stepped(d), stepped(d), y - (i ? 0 : 0.3), y + 0.2, G); s.frustum(stepped(d - 0.025), stepped(d), y + 0.2, y + 0.235, G); }
  const Y = 0.94;
  for (const e of SIDES) {
    const B = (g: number): P2[] => box(0.6 + g, -1.05 - g, 1.05 + g).map(([x, z]): P2 => [x * e < 0 ? e * 0.8 : x + e * 1.78, z]);
    s.frustum(B(0.1), B(0.08), Y, Y + 0.5, G); s.frustum(B(0.08), B(0.0), Y + 0.5, Y + 0.66, G); s.frustum(B(0), B(-0.04), Y + 0.66, 2.8, G);
    for (const [a, b, y0, y1] of [[-0.04, 0.03, 2.8, 2.84], [0.03, 0.03, 2.84, 2.9], [0.03, -0.01, 2.9, 2.94], [-0.01, -0.01, 2.94, 2.97]]) s.frustum(B(a), B(b), y0, y1, G);
  }
  // base of the bays, the drum behind the reliefs, moulded cover
  s.frustum(block(0.2), block(0.18), Y, 1.42, G); s.frustum(block(0.18), block(0.06), 1.42, 1.58, G); s.frustum(block(0.02), block(-0.08), 1.58, 2.86, G);
  for (const [a, b, y0, y1] of [[-0.08, 0.05, 2.86, 2.93], [0.05, 0.09, 2.93, 2.97], [0.09, 0.09, 2.97, 3.05], [0.09, 0.02, 3.05, 3.1], [-0.12, -0.14, 3.1, 3.3]]) s.frustum(block(a), block(b), y0, y1, G);
  // foot of the pier, spreading below; cornice, two set-backs, tapering shaft
  for (const [a, b, y0, y1] of [[1.02, 1.0, 3.05, 3.32], [1.0, 0.9, 3.32, 3.6], [0.9, 0.84, 3.6, 3.95], [0.84, 0.79, 3.95, 4.55], [0.83, 0.83, 4.55, 4.61], [0.83, 0.91, 4.61, 4.72], [0.93, 0.93, 4.72, 4.86], [0.93, 0.86, 4.86, 4.9], [0.78, 0.76, 4.9, 5.14], [0.76, 0.7, 5.14, 5.24], [0.68, 0.51, 5.24, 7.3], [0.52, 0.52, 7.3, 7.34], [0.52, 0.57, 7.34, 7.41], [0.57, 0.57, 7.41, 7.45], [0.51, 0.51, 7.45, 7.68], [0.55, 0.55, 7.68, 7.72], [0.55, 0.46, 7.72, 7.75]]) s.frustum(sq(a), sq(b), y0, y1, G);
  // chiselled lines
  const onShaft = (y: number) => 0.68 - (0.17 * (y - 5.24)) / 2.06 + 0.002, letters = { depth: 0.012, track: 0.08 };
  for (const [t, y] of [['DIE WIENER', 7.02], ['IHREN', 6.88], ['DEVTSCHMEISTERN', 6.74]] as Array<[string, number]>) letter(s, t, [0, y, onShaft(y)], 0.085, -0.92, BRONZE, letters);
  // The rounded granite tablets project over the bottom of the bronze.
  // The narrow bevel follows the segmental arch, including its shoulders.
  const tablet = (inset: number): P2[] => {
    // Quarter-round returns, a little flatter on the exposed upper corners.
    const w = 0.55 - inset, r = 0.019 - inset;
    const edge = (sign: number, upper: boolean): P2[] => Array.from({ length: 5 }, (_, i) => {
      const angle = i * Math.PI / 8;
      const x = w - r + r * Math.cos(angle);
      const crown = 1.72 - inset - 0.145 * (x / w) ** 2;
      const wear = upper ? 0.002 * Math.sin(angle * 2) : 0;
      return [sign * x, upper ? -crown + (1 - Math.sin(angle)) * r + wear : -1.06 - inset - (1 - Math.sin(angle)) * r];
    });
    const arch = Array.from({ length: 23 }, (_, i): P2 => {
      const x = (w - r) * ((i + 1) / 12 - 1);
      return [x, -(1.72 - inset - 0.145 * (x / w) ** 2)];
    });
    return [...edge(-1, false).reverse(), ...edge(-1, true), ...arch, ...edge(1, true).reverse(), ...edge(1, false)];
  };
  for (const [ry, name, place] of [[0, 'FEUERTAUFE', 'BEI ZENTA 1697'], [180, 'GRAF SORO', 'BEI KOLIN 1757']] as const) {
    s.at({ ry }, () => {
      s.at({ rx: 90 }, () => {
        s.frustum(tablet(0), tablet(0), 1.86, 2.225, G);
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 8, b = a + Math.PI / 8;
          s.frustum(tablet(0.017 * (1 - Math.cos(a))), tablet(0.017 * (1 - Math.cos(b))),
            2.225 + 0.017 * Math.sin(a), 2.225 + 0.017 * Math.sin(b), G);
        }
      });
      const cast = { depth: 0.008, fat: 0.012, track: 0.06 };
      letter(s, name, [0, 1.51, 2.243], 0.077, ry ? 0.55 : 0.62, '#433d32', cast);
      letter(s, place, [0, 1.375, 2.243], 0.077, 0.79, '#433d32', cast);
    });
  }
  s.at({ ry: 180 }, () => letter(s, '1696 - 1896', [0, 3.2, bay(0, -0.13)[2] + 0.006], 0.12, -0.95, BRONZE, { ...letters, bend: 1.9 }));
}

/** Zenta and Kolin are cast on the two curved faces of the drum.
 * Both use the centre and taper of bay() in jus-dm-lib. */
function reliefs(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 25000; s.farTris = 850;
  s.reliefScan = true;
  // wreath of 1931 leaning on the steps
  s.at({ pos: [0, 0.5, 4.86], rx: -38 }, () => {
    s.piece(() => {
      const E = (a: number, r = 0, z = 0): V3 => [Math.sin(a) * (0.66 + r), 0.06 + Math.cos(a) * (0.42 + r), z];
      s.tube(Array.from({ length: 41 }, (_, i) => E((i / 40) * TAU)), 0.082, { k: 0.02 });
      s.detail(() => { for (let i = 0; i < 124; i++) { const side = i % 2 ? 1 : -1, a = side * (Math.floor(i / 2) / 62) * Math.PI * 0.97 + Math.PI, w = ((i * 7) % 10) / 9 - 0.5; oak(s, E(a, w * 0.19, 0.1 - 0.2 * w * w), norm(sub(E(a + side * 0.12, w * 0.24), E(a))), norm([Math.sin(a) * w * 1.7, Math.cos(a) * w * 1.7, 1]), 0.17, 0.095); } }, 0.014, 0.8);
      s.sheet([[[-0.52, 0.3, -0.05], [0, 0.42, -0.05], [0.52, 0.3, -0.05]], [[-0.62, 0.05, -0.05], [0, 0.05, -0.05], [0.62, 0.05, -0.05]], [[-0.5, -0.2, -0.05], [0, -0.32, -0.05], [0.5, -0.2, -0.05]]], 0.03, { k: 0.006 });
      // ribbon wound round its foot, two broad ends lying down over the step
      s.ell([0, -0.38, 0.05], [0.13, 0.14, 0.1], { k: 0.02 });
      for (const e of SIDES) cloth(s, 0.02, 1, [[[e * 0.02, -0.42, 0.06], [e * 0.1, -0.4, 0.08], [e * 0.2, -0.36, 0.05]], [[e * 0.16, -0.56, 0.05], [e * 0.3, -0.52, 0.1], [e * 0.44, -0.44, 0.04]], [[e * 0.26, -0.78, 0.0], [e * 0.42, -0.74, 0.06], [e * 0.6, -0.62, 0.0]]].map((r) => (e > 0 ? r : [...r].reverse())) as V3[][], { folds: 4, amp: 0.05, top: 0.6, seed: 5 + e, hem: 0.03, clear: false, thick: 0.02 });
    }, 0.024);
    for (const [t, y, h] of [['IM WELTKRIEGE', 0.19, 0.046], ['1914-1918 FVR DAS', 0.125, 0.034], ['VATERLAND', 0.058, 0.052], ['GEFALLENEN', -0.008, 0.034], ['DEVTSCHMEISTERN', -0.07, 0.044], ['1931', -0.14, 0.044]] as Array<[string, number, number]>) letter(s, t, [0, y, -0.03], h, -0.7, BRONZE, { depth: 0.012 });
  });
}

/** trophy at the back: double eagle over helmet and round shield, two portrait medallions among oak leaves, furled flags and gun barrels */
function trophy(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 60000; s.farTris = 3000;
  s.at({ ry: 180, pos: [0, 3.3, -1.32] }, () => {
    const Z = 0.02;
    s.at({ pos: [0, 1.03, -0.12], scale: 0.86 }, () => raptor(s, 0.034, { heads: 2, span: 1.22, rise: 1.15 }));
    s.piece(() => {
      s.slab([0, 0.3, -0.08], [1.9, 0.6, 0.4], 0.06, { k: 0.04 }); s.slab([0, 0.75, -0.16], [1.5, 0.6, 0.3], 0.1, { k: 0.05 }); s.slab([0, 0.0, 0.1], [2.0, 0.06, 0.62], 0.02, { k: 0.01 });
      // furled flags lying across, their folds and spear points
      for (const [a, b, r, i] of [[[0.2, 0.86, 0.1], [1.06, 1.0, 0.02], 0.13, 1], [[-0.2, 0.86, 0.1], [-1.06, 1.02, 0.02], 0.13, 2], [[0.25, 0.72, 0.16], [1.0, 0.72, 0.08], 0.12, 3], [[-0.25, 0.72, 0.16], [-1.05, 0.68, 0.1], 0.12, 4]] as Array<[V3, V3, number, number]>) { const m = add(lerp(a, b, 0.5), [0, 0.05, 0.04]); s.tube(spline([a, m, b], 5), Array.from({ length: 11 }, (_, k) => r * (0.75 + 0.4 * Math.sin(k * 0.9 + i))), { k: 0.02, folds: { n: 7, amp: 0.02, twist: 5 } }); const d = norm(sub(b, a)); s.tube([b, add(b, mul(d, 0.12)), add(b, mul(d, 0.2))], [0.03, 0.045, 0.005], { k: 0.004, squash: [[0, 0, 1], 0.4] }); }
      for (const e of SIDES) { s.tube([[e * 0.2, 0.62, 0.2], [e * 0.95, 0.5, 0.12], [e * 1.12, 0.46, 0.1]], [0.06, 0.05, 0.058], { k: 0.01 }); s.ring([e * 0.95, 0.5, 0.12], 0.055, 0.014, [e, -0.15, -0.1], { k: 0.004 }); s.tube([[e * 0.25, 0.7, 0.28], [e * 1.15, 0.55, 0.2]], 0.022, { k: 0.004 }); cloth(s, 0.024, 1, [[[e * 0.66, 1.06, 0.1], [e * 0.8, 1.08, 0.12], [e * 0.92, 1.02, 0.06]], [[e * 0.66, 0.8, 0.2], [e * 0.82, 0.78, 0.22], [e * 0.98, 0.76, 0.12]], [[e * 0.7, 0.52, 0.14], [e * 0.86, 0.46, 0.18], [e * 1.0, 0.5, 0.08]]].map((r) => (e > 0 ? r : [...r].reverse())) as V3[][], { folds: 5, amp: 0.045, top: 0.7, seed: 5, hem: 0.05, clear: false, thick: 0.026 }); }
    }, 0.036);
    // round shield of the Teutonic Order with the eagle in the middle of its cross
    s.at({ pos: [0, 0.44, 0.34], rx: -8 }, () => s.piece(() => {
      const R = 0.43, dome = (x: number, y: number) => 0.09 * (1 - (x * x + y * y) / (R * R));
      s.sheet(Array.from({ length: 9 }, (_, i) => Array.from({ length: 25 }, (_, k): V3 => { const r = (0.02 + (i / 8) * 0.98) * R, a = (k / 24) * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; return [x, y, dome(x, y)]; })), 0.035, { k: 0.006 });
      s.ring([0, 0, 0.012], R, 0.024, [0, 0, 1], { k: 0.006 });
      s.detail(() => {
        for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; s.ball([Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93, dome(R * 0.93, 0) + 0.02], 0.012, { k: 0.002 }); }
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = (r: number, w: number): V3 => [x * r + y * w, y * r + x * w, dome(x * r, y * r) + 0.028]; s.tube([p(0.1, 0), p(0.24, 0), p(0.33, 0)], [0.042, 0.042, 0.045], { k: 0.004, squash: [[0, 0, 1], 0.35] }); for (const q of SIDES) s.tube([p(0.27, 0), p(0.33, q * 0.045), p(0.29, q * 0.09)], [0.02, 0.022, 0.01], { k: 0.004, squash: [[0, 0, 1], 0.6] }); s.tube([p(0.3, 0), p(0.39, 0)], [0.026, 0.01], { k: 0.004 }); }
        s.slab([0, 0, 0.11], [0.24, 0.22, 0.035], 0.02, { k: 0.006 });
        s.ell([0, -0.01, 0.13], [0.025, 0.06, 0.014], { k: 0.006 }); s.ball([0, 0.065, 0.132], 0.017, { k: 0.004 }); for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[e * 0.02, 0.03, 0.13], [e * (0.05 + 0.012 * i), 0.05 - i * 0.022, 0.134], [e * (0.095 - 0.008 * i), 0.035 - i * 0.032, 0.13]], [0.008, 0.01, 0.005], { k: 0.003 });
      }, 0.012, 0.8);
    }, 0.02));
    // closed helmet with bars, crown above it
    s.at({ pos: [0, 0.94, 0.3] }, () => s.piece(() => {
      s.ell([0, 0.1, 0], [0.125, 0.15, 0.145], { k: 0.02 }); s.tube([[0, 0.02, 0.01], [0, -0.07, 0.02]], [0.1, 0.13], { k: 0.02 }); s.ring([0, -0.09, 0.02], 0.13, 0.022, [0, 1, 0], { k: 0.008 });
      s.detail(() => { s.ell([0, 0.09, 0.14], [0.085, 0.05, 0.07], { k: 0.01, cut: true }); for (let i = -3; i <= 3; i++) s.tube([[i * 0.024, 0.145, 0.125], [i * 0.028, 0.09, 0.165], [i * 0.026, 0.035, 0.13]], 0.0085, { k: 0.002 }); s.tube([[-0.1, 0.15, 0.09], [0, 0.16, 0.145], [0.1, 0.15, 0.09]], 0.014, { k: 0.004 }); s.tube([[-0.1, 0.03, 0.09], [0, 0.02, 0.15], [0.1, 0.03, 0.09]], 0.014, { k: 0.004 }); s.tube([[0, 0.16, 0.13], [0, 0.26, 0.02], [0, 0.18, -0.12]], 0.013, { k: 0.006 }); }, 0.0105, 0.8);
      s.at({ pos: [0, 0.25, 0], scale: 1 }, () => s.detail(() => bowCrown(s, 0.125, undefined, BRONZE), 0.0105, 0.8));
      cuirass(s);
    }, 0.02));
    // medallions of the first and the last master of the regiment
    for (const e of SIDES) s.at({ pos: [e * 0.78, 0.44, 0.12], ry: e * 38, rz: e * 9 }, () => s.piece(() => {
      const R = 0.42; s.drum([0, 0, -0.03], [0, 0, 0.012], R, { k: 0.006 }); s.ring([0, 0, 0.01], R, 0.028, [0, 0, 1], { k: 0.006 });
      s.detail(() => {
        for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU; s.ball([Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, 0.016], 0.0115, { k: 0.002 }); }
        const f = -e; // both look toward the shield; bust in low relief, seen from the side
        s.ell([0, 0.06, 0.012], [0.115, 0.145, 0.05], { k: 0.02 }); s.tube([[f * 0.095, 0.1, 0.035], [f * 0.14, 0.045, 0.035], [f * 0.105, 0.03, 0.035]], [0.016, 0.02, 0.012], { k: 0.012 });
        s.tube([[f * 0.085, 0.005, 0.03], [f * 0.112, -0.01, 0.034], [f * 0.09, -0.03, 0.03], [f * 0.105, -0.055, 0.03], [f * 0.06, -0.08, 0.03]], [0.014, 0.014, 0.012, 0.02, 0.02], { k: 0.012 }); s.ell([f * 0.07, 0.075, 0.055], [0.016, 0.008, 0.008], { k: 0.004 }); s.tube([[f * 0.05, 0.105, 0.05], [f * 0.1, 0.1, 0.045]], 0.009, { k: 0.006 });
        s.tube([[-f * 0.02, -0.02, 0.012], [-f * 0.04, -0.16, 0.014]], [0.075, 0.09], { k: 0.03 }); s.tube([[-f * 0.24, -0.27, 0.0], [-f * 0.05, -0.18, 0.02], [f * 0.18, -0.25, 0.0]], [0.09, 0.12, 0.08], { k: 0.04 });
        if (e > 0) for (let i = 0; i < 26; i++) { const u = (i % 13) / 12, w = Math.floor(i / 13), p: V3 = [-f * (0.015 + 0.06 * w + 0.03 * Math.sin(i * 2)) + f * 0.07 * (1 - u) * (1 - w), 0.19 - 0.36 * u, 0.045]; s.ring(p, 0.026, 0.012, norm([0.2 * Math.sin(i), 0.2, 1]), { k: 0.004 }); } // long wig of Franz Ludwig
        else { s.ring([-f * 0.035, 0.05, 0.055], 0.026, 0.009, [0, 0, 1], { k: 0.004 }); s.tube([[f * 0.115, -0.012, 0.045], [f * 0.075, -0.02, 0.055], [f * 0.03, -0.045, 0.05]], [0.013, 0.017, 0.008], { k: 0.004 }); for (let i = 0; i < 9; i++) s.tube([[f * (0.05 - i * 0.018), 0.19 - i * 0.004, 0.035], [-f * (0.03 + i * 0.012), 0.17 - i * 0.02, 0.05], [-f * (0.075 + i * 0.005), 0.12 - i * 0.02, 0.035]], 0.009, { k: 0.004 }); } // archduke Eugen: moustache, short hair
        for (let i = 0; i < 6; i++) s.tube([[-f * (0.16 - i * 0.05), -0.24 + 0.02 * i, 0.085], [-f * (0.12 - i * 0.06), -0.33, 0.07]], 0.01, { k: 0.006 });
      }, 0.0115, 0.8);
    }, 0.022));
    // oak leaves between them
    s.piece(() => { for (let i = 0; i < 64; i++) { const e = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 31, a = i * 2.4, p: V3 = [e * (0.36 + 0.13 * Math.sin(u * 7) + 0.05 * Math.sin(a)), 0.06 + u * 0.95, 0.3 - 0.14 * u + 0.03 * Math.cos(a)]; oak(s, p, norm([e * (0.4 + 0.6 * Math.sin(a)), Math.cos(a * 1.3), 0.35]), norm([0.3 * Math.sin(a), 0.3, 1]), 0.17, 0.09); } }, 0.016);
    void Z;
  });
  // frieze of oak leaves round the head of the pier
  s.piece(() => { for (let k = 0; k < 4; k++) s.at({ ry: k * 90 }, () => { for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22 - 0.5, q = i % 2; oak(s, [u * 1.02, 7.52 + q * 0.09, 0.525], norm([u < 0 ? 1 : -1, q ? -0.55 : 0.55, 0.15]), [0, 0, 1], 0.14, 0.075); } s.tube([[-0.5, 7.565, 0.52], [0, 7.565, 0.525], [0.5, 7.565, 0.52]], 0.02, { k: 0.004 }); }); }, 0.017);
}
void cross; void strand;

export default [
  { ...DM, id: 'jus-dm-sockel', name: 'Deutschmeister Monument', about: 'Raised by Viennese citizens for the 200 years of their house regiment, the Hoch- und Deutschmeister No. 4. In 1906 it was unveiled before the barracks.', clear: 5.4, build: pedestal },
  { ...DM, id: 'jus-dm-reliefs', name: 'Reliefs of the Deutschmeister Monument', about: 'The regiment at Zenta in 1697 and at Kolin in 1757; before them the wreath of 1931 for the dead of the First World War.', fixed: true, build: reliefs },
  { ...DM, id: 'jus-dm-adler', name: 'Imperial Eagle of the Deutschmeister Monument', about: 'Double eagle over the shield of the Teutonic Order with portraits of Franz Ludwig of Palatinate-Neuburg and Archduke Eugen, first and last master of the regiment.', fixed: true, build: trophy },
] satisfies Work[];
