import { add, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { acanthus, bowCrown, cartouche, drop, festoon, flip, many, oval, place, princeHat, lionRelief, roll, SIDES, TAU, turned, visage, type V2 } from './palace-lib.ts';

/**
 * Coats of arms, masks and vases on palace fronts, after "Palais Harrach" (arms), "Palais Pálffy Portal",
 * "Wien, Haus Rotenturmstraße 2 (Erzbischöfliches Palais), Portal", "Schubladkastenhaus" and "WienPalaisBatthyanySchoenborn" on Commons.
 */

/** arms of the Harrach: three feathers in a ball on a hatched shield like a violin, drawn over the photograph (290 pixels to the unit) */
function harrach(s: Sculpt) {
  s.tone = '#efe8d8';
  s.nearTris = 60000;
  s.farTris = 3200;
  const P = (x: number, y: number, z: number): V3 => [(x - 280) / 290, (760 - y) / 290, z];
  const M = (e: number, x: number, y: number, z: number): V3 => { const p = P(x, y, z); return [e > 0 ? -p[0] : p[0], p[1], p[2]]; };
  s.piece(() => {
    // field
    s.ell(P(280, 380, 0.02), [0.44, 0.34, 0.17], { k: 0.08 });
    s.ell(P(280, 540, 0.02), [0.3, 0.4, 0.17], { k: 0.08 });
    s.ell(P(280, 450, 0), [0.44, 0.52, 0.12], { k: 0.06 });
    s.ell(P(280, 565, 0), [0.35, 0.36, 0.11], { k: 0.06 });
    for (const e of SIDES) {
      const rim = spline([P(280, 262, 0.15), M(e, 215, 280, 0.12), M(e, 158, 330, 0.09), M(e, 146, 410, 0.09), M(e, 170, 490, 0.1), M(e, 190, 580, 0.11), M(e, 215, 640, 0.12), P(280, 662, 0.15)], 4);
      s.tube(rim, 0.035, { k: 0.01 });
      // broad ribbon from the upper scroll round the flank to the lower one
      const band = spline([M(e, 40, 300, 0.12), M(e, 14, 350, 0.08), M(e, 40, 410, 0.05), M(e, 110, 460, 0.05), M(e, 136, 530, 0.06), M(e, 116, 600, 0.08), M(e, 78, 640, 0.1)], 4);
      s.tube(band, band.map((_, i) => 0.09 + 0.05 * Math.sin((i / band.length) * 3)), { k: 0.03, squash: [[0, 0, 1], 0.75] });
      s.tube([M(e, 150, 300, 0.02), M(e, 120, 420, 0), M(e, 160, 560, 0)], [0.1, 0.14, 0.1], { k: 0.03 });
      roll(s, M(e, 105, 302, 0.14), 0.19, e > 0 ? 0.25 : 0.25, -e * 1.4, 0.05);
      roll(s, M(e, 72, 588, 0.1), 0.095, 0.25, e * 1.3, 0.03);
      roll(s, M(e, 177, 726, 0.09), 0.095, 0.75, -e * 1.3, 0.03);
      s.tube(spline([M(e, 160, 600, 0.05), M(e, 180, 670, 0.08), M(e, 226, 700, 0.1), M(e, 214, 744, 0.08)], 3), 0.055, { k: 0.02 });
      // neck
      roll(s, M(e, 190, 176, 0.1), 0.125, e > 0 ? 0.75 : 0.75, e * 1.3, 0.038);
      roll(s, M(e, 184, 240, 0.1), 0.115, 0.6, -e * 1.2, 0.034);
      s.tube([M(e, 212, 140, 0.05), M(e, 236, 200, 0.07), M(e, 226, 262, 0.07)], [0.07, 0.09, 0.06], { k: 0.03 });
      acanthus(s, [M(e, 170, 240, 0.12), M(e, 140, 232, 0.14), M(e, 116, 236, 0.12)], 0.13);
      acanthus(s, [M(e, 176, 500, 0.12), M(e, 176, 560, 0.15), M(e, 186, 620, 0.13)], 0.14);
      acanthus(s, [P(280, 268, 0.16), M(e, 240, 278, 0.17), M(e, 200, 292, 0.14)], 0.1);
      acanthus(s, [P(280, 666, 0.16), M(e, 244, 668, 0.17), M(e, 216, 650, 0.15)], 0.1);
    }
    s.ell(P(280, 200, 0), [0.24, 0.3, 0.1], { k: 0.04 });
    acanthus(s, [P(280, 126, 0.1), P(280, 160, 0.15), P(280, 206, 0.1)], 0.2);
    s.ball(P(280, 216, 0.11), 0.026, { k: 0.004 });
    acanthus(s, [P(280, 668, 0.16), P(280, 690, 0.18), P(280, 712, 0.12)], 0.12);
  }, 0.03);
  s.piece(() => {
    s.ell(P(280, 380, 0.03), [0.41, 0.31, 0.17], { k: 0.08 });
    s.ell(P(280, 540, 0.03), [0.27, 0.37, 0.17], { k: 0.08 });
    s.ball(P(278, 440, 0.2), 0.078, { k: 0.004 });
    for (const [x, y] of [[-0.66, 0.75], [0.66, 0.75], [0, -1]] as V2[]) {
      const at = (t: number, w = 0): V3 => add(P(278, 440, 0.21 - t * t * 0.09), [x * t * 0.48 + y * w, y * t * 0.48 - x * w, 0]);
      s.tube([at(0.12), at(0.5), at(0.95)], [0.014, 0.012, 0.008], { k: 0.003 });
      for (let i = 0; i < 7; i++) for (const e of SIDES) s.tube([at(0.22 + i * 0.1), at(0.3 + i * 0.1, e * 0.055), at(0.4 + i * 0.1, e * (0.085 - i * 0.003))], [0.016, 0.022, 0.012], { k: 0.005 });
      for (let i = -2; i <= 2; i++) s.ball(at(1 - Math.abs(i) * 0.03, i * 0.034), 0.03, { k: 0.005 });
    }
  }, 0.018);
  s.at({ pos: P(280, 122, 0.02) }, () => s.piece(() => princeHat(s, 0.33), 0.022));
}

/** plate with rounded edges between z0 and z1 over a polygon in the xy plane */
export function plaque(s: Sculpt, poly: V3[], z0: number, z1: number, o: { m?: string; k?: number } = {}) {
  const c = [0, 1].map((k) => (Math.min(...poly.map((p) => p[k])) + Math.max(...poly.map((p) => p[k]))) / 2);
  s.shape((x, y, z) => {
    let d = 1e9, into = -1;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ax, ay] = poly[i], ex = poly[j][0] - ax, ey = poly[j][1] - ay, wx = x - ax, wy = y - ay;
      const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
      d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      if (ay > y !== poly[j][1] > y && x < (ex * wy) / ey + ax) into = -into;
    }
    return Math.max(-into * Math.sqrt(d), Math.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2);
  }, [c[0], c[1], (z0 + z1) / 2], Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) + z1 - z0, { k: 0.01, ...o });
}

/** arms of the Pálffy, drawn over the photograph (465 pixels to the unit): stag springing from a wheel and looking back, garlands at the sides, princely hat */
function palffy(s: Sculpt) {
  s.tone = '#b39d6a';
  s.nearTris = 60000;
  s.farTris = 2600;
  const P = (x: number, y: number, z: number): V3 => [(x - 385) / 465, (1085 - y) / 465, z];
  const M = (e: number, x: number, y: number, z: number): V3 => { const p = P(x, y, z); return [e * p[0], p[1], p[2]]; };
  const round = (half: V2[], z: number) => {
    const r = spline(half.map(([x, y]) => P(x, y, z)), 5);
    return [...r, ...r.slice(1, -1).reverse().map(([x, y, q]): V3 => [-x, y, q])];
  };
  const edge: V2[] = [[385, 330], [500, 335], [590, 420], [668, 540], [680, 680], [630, 830], [540, 930], [440, 970], [385, 1000]];
  const field: V2[] = [[385, 452], [470, 475], [545, 555], [580, 680], [550, 820], [480, 915], [420, 950], [385, 984]];
  s.piece(() => {
    plaque(s, round(edge, 0), -0.08, 0.07);
    for (const [line, r, z] of [[edge, 0.036, 0.05], [field, 0.026, 0.085]] as const) { const o = round([...line], z); s.tube([...o, o[0]], r, { k: 0.008 }); }
    s.tube(round(field.map(([x, y]): V2 => [385 + (x - 385) * 1.17, 700 + (y - 700) * 1.12]), 0.07), 0.05, { k: 0.05 });
    for (const e of SIDES) {
      // hood ending in small scrolls
      const h = spline([M(e, 462, 372, 0.14), M(e, 478, 326, 0.16), M(e, 535, 330, 0.15), M(e, 590, 392, 0.12), M(e, 650, 430, 0.08), M(e, 700, 470, 0.05)], 4);
      s.tube(h, h.map((_, i) => 0.075 - 0.03 * (i / h.length)), { k: 0.012, squash: [[0, 0, 1], 1.3] });
      roll(s, M(e, 482, 372, 0.14), 0.075, e > 0 ? 0.4 : 0.1, e * 1.2, 0.026);
      acanthus(s, [M(e, 540, 372, 0.12), M(e, 520, 392, 0.15), M(e, 545, 420, 0.1)], 0.08);
      // clump of leaves and garland
      for (const [x, y] of [[640, 640], [672, 610], [735, 590]]) acanthus(s, [M(e, 690, 480, 0.06), M(e, (690 + x) / 2 + 8, 520, 0.14), M(e, x, y, 0.1)], 0.13);
      s.ell(M(e, 690, 505, 0.05), [0.12, 0.08, 0.09], { k: 0.02 });
      drop(s, M(e, 708, 600, 0.06), 0.98, 0.1);
      s.slab(M(e, 448, 1035, 0.03), [0.24, 0.15, 0.12], 0.012, { k: 0.006, rz: -e * 8 });
    }
    acanthus(s, [P(385, 372, 0.12), P(385, 330, 0.2), P(385, 270, 0.12)], 0.2);
  }, 0.02);
  s.piece(() => {
    const z = 0.1;
    plaque(s, round(field, 0), 0.02, 0.072);
    s.ring(P(385, 815, z), 0.215, 0.022, [0, 0, 1], { k: 0.003 });
    s.ring(P(385, 815, z), 0.038, 0.016, [0, 0, 1], { k: 0.003 });
    for (let i = 0; i < 6; i++) { const a = (i / 6 + 0.25) * TAU, q = (r: number): V3 => add(P(385, 815, z), [Math.cos(a) * r, Math.sin(a) * r, 0]); s.tube([q(0.05), q(0.13), q(0.2)], [0.012, 0.012, 0.022], { k: 0.003 }); }
    for (const [x, y, r] of [[350, 915, 0.075], [420, 912, 0.075], [385, 935, 0.09]]) s.ell(P(x, y, 0.08), [r, r * 0.8, 0.05], { k: 0.006 });
    const t = (p: V3[], r: number[], k = 0.006) => s.tube(spline(p, 3), spline(r.map((q): V3 => [q, 0, 0]), 3).map((q) => q[0]), { k });
    t([P(452, 728, z), P(425, 690, z), P(385, 655, z + 0.012), P(368, 612, z + 0.012), P(385, 572, z), P(396, 540, z)], [0.034, 0.066, 0.07, 0.072, 0.046, 0.034], 0.01);
    t([P(392, 532, z), P(425, 512, z + 0.008), P(462, 510, z), P(484, 520, z)], [0.034, 0.034, 0.02, 0.013]);
    for (const [a, b, c] of [[[352, 640], [292, 622], [252, 668]], [[362, 684], [302, 664], [264, 722]]] as V2[][]) t([P(...a, z), P(...b, z + 0.006), P(...c, z - 0.004)], [0.034, 0.019, 0.012]);
    // ears and antlers
    t([P(392, 520, z), P(372, 508, z), P(352, 512, z - 0.01)], [0.012, 0.014, 0.004]);
    for (const [k, d] of [[0, 0.012], [1, -0.004]]) {
      const w = k * 14;
      t([P(404, 512, z + d), P(398 + w, 484, z + d), P(424 + w, 470 - w * 0.4, z + d), P(462 + w, 474 - w, z + d - 0.01)], [0.011, 0.011, 0.009, 0.005], 0.003);
      for (const [x, y, u, v] of [[402, 486, 384, 468], [426, 470, 430, 492], [446, 471, 454, 490]]) s.tube([P(x + w, y - w * 0.4, z + d), P(u + w, v - w * 0.4, z + d - 0.008)], [0.008, 0.004], { k: 0.002 });
    }
  }, 0.0105);
  s.at({ pos: P(385, 276, 0.05) }, () => s.piece(() => princeHat(s, 0.43), 0.022));
}

/** bearded mask on the keystone of the gate */
function keystone(s: Sculpt) {
  s.tone = '#a08c5e';
  s.nearTris = 16000;
  s.farTris = 700;
  s.at({ scale: 2.1 }, () => visage(s, 0.03, { hair: 'curly', beard: 'full', age: 0.5, head: { pitch: 4 } }));
}

/** monogram in scrolls on the curved gable of the Schubladkasten */
function monogram(s: Sculpt) {
  s.tone = '#d6cbb4';
  s.nearTris = 30000;
  s.farTris = 1500;
  s.at({ pos: [0, 0.16, 0] }, () => {
    s.at({ scale: 1.12 }, () => cartouche(s, 0.028, () => {
      for (const e of SIDES) s.tube(oval([e * 0.05, 0.5, 0.155], 0.1, 0.15, e > 0 ? 0.12 : 0.38, e > 0 ? 0.88 : -0.38, 16), 0.014, { k: 0.004 });
      s.tube([[0, 0.7, 0.16], [0, 0.3, 0.16]], 0.013, { k: 0.004 });
    }));
    s.piece(() => {
      for (const e of SIDES) {
        s.tube(spline([[e * 0.56, 0.72, 0.03], [e * 0.72, 0.46, 0.04], [e * 0.98, 0.2, 0.04], [e * 1.2, 0.06, 0.04]], 4), 0.045, { k: 0.01 });
        roll(s, [e * 1.16, 0.12, 0.06], 0.12, e > 0 ? 0.3 : 0.2, -e * 1.2, 0.034);
        acanthus(s, [[e * 0.6, 0.2, 0.02], [e * 0.78, 0.12, 0.05], [e * 0.98, 0.04, 0.02]], 0.18);
      }
      s.ell([0, 1.2, 0.03], [0.3, 0.1, 0.09], { k: 0.03 });
    }, 0.028);
  });
}

/** painted arms of the Schönborn: lion on red in a frame of trophies; the small photograph shows no more */
function schoenborn(s: Sculpt) {
  s.tone = '#ddd3bd';
  s.nearTris = 45000;
  s.farTris = 2600;
  s.at({ pos: [0, 0.18, 0], scale: 1.5 }, () => {
    cartouche(s, 0.03);
    s.piece(() => {
      s.ell([0, 0.5, 0.055], [0.33, 0.41, 0.11], { m: '#a53a2b', k: 0 });
      lionRelief(s, (x, y, d) => [x, y, 0.055 + 0.11 * Math.sqrt(Math.max(0, 1 - (x / 0.33) ** 2 - ((y - 0.5) / 0.41) ** 2)) + d], 'gold', '#a53a2b');
    }, 0.009);
  });
  s.at({ pos: [0, 1.66, 0.06] }, () => s.piece(() => bowCrown(s, 0.26, undefined, '#ddd3bd'), 0.024));
  s.piece(() => {
    for (const e of SIDES) {
      festoon(s, [e * 0.72, 1.36, 0.06], [e * 1.12, 0.96, 0.04], 0.12, 0.1);
      drop(s, [e * 1.12, 0.96, 0.05], 0.7, 0.1);
      for (let i = 0; i < 3; i++) s.tube([[e * 0.5, 1.3 + i * 0.05, 0], [e * (0.9 + i * 0.02), 1.6 + i * 0.12, 0], [e * (1.1 - i * 0.12), 1.72 + i * 0.13, 0.02]], [0.05, 0.075, 0.03], { k: 0.01, squash: [[0, 0, 1], 0.5] });
    }
  }, 0.032);
}

/** lidded vase with shells, festoons and a flame; `rich` as on the archbishop's gate, plain as in the niches of the Schönborn */
function vase(s: Sculpt, rich: boolean) {
  s.tone = rich ? '#e9e8e4' : '#ddd3bd';
  s.nearTris = rich ? 42000 : 22000;
  s.farTris = rich ? 1900 : 900;
  s.piece(() => {
    turned(s, rich
      ? [[0.3, 0], [0.3, 0.06], [0.2, 0.1], [0.11, 0.2], [0.1, 0.34], [0.15, 0.4], [0.26, 0.5], [0.36, 0.72], [0.34, 0.92], [0.3, 1.0], [0.36, 1.06], [0.36, 1.12], [0.24, 1.2], [0.26, 1.28], [0.18, 1.4], [0.08, 1.46]]
      : [[0.3, 0], [0.3, 0.1], [0.14, 0.18], [0.1, 0.34], [0.2, 0.44], [0.4, 0.74], [0.44, 1.02], [0.38, 1.2], [0.24, 1.32], [0.22, 1.4], [0.32, 1.48], [0.22, 1.56], [0.1, 1.66]]);
    const n = 18, [y0, y1, r0, r1] = rich ? [0.42, 0.66, 0.17, 0.35] : [0.46, 0.72, 0.22, 0.4];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; s.tube([q(r0, y0), q((r0 + r1) / 2 + 0.03, (y0 + y1) / 2 - 0.02), q(r1, y1)], [0.025, 0.04, 0.022], { k: 0.005 }); }
    // flame or knob
    if (rich) for (let i = 0; i < 6; i++) { const a = i * 1.05; s.tube([[Math.sin(a) * 0.06, 1.42, Math.cos(a) * 0.06], [Math.sin(a + 0.5) * 0.12, 1.55, Math.cos(a + 0.5) * 0.12], [Math.sin(a + 1) * 0.05, 1.72, Math.cos(a + 1) * 0.05]], [0.05, 0.055, 0.02], { k: 0.012 }); }
    else s.ell([0, 1.76, 0], [0.12, 0.15, 0.12], { k: 0.01 });
    if (!rich) { for (const e of SIDES) s.tube(spline([[e * 0.38, 1.2, 0], [e * 0.56, 1.24, 0], [e * 0.6, 1.02, 0], [e * 0.44, 0.84, 0]], 4), 0.035, { k: 0.01 }); return; }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU, x: V3 = [Math.cos(a), 0, -Math.sin(a)], o: V3 = [Math.sin(a), 0, Math.cos(a)];
      const q = (u: number, y: number, d: number): V3 => [x[0] * u + o[0] * d, y, x[2] * u + o[2] * d];
      for (let k = -4; k <= 4; k++) s.tube([q(k * 0.01, 0.88, 0.36), q(k * 0.03, 0.99, 0.4), q(k * 0.041, 1.08 - k * k * 0.0055, 0.4 - Math.abs(k) * 0.008)], [0.022, 0.034, 0.03], { k: 0.022 });
      s.ball(q(0, 0.87, 0.38), 0.035, { k: 0.006 });
      const b = a + TAU / 4, w = (t: number, y: number): V3 => [Math.sin(a + (b - a) * t) * 0.41, y, Math.cos(a + (b - a) * t) * 0.41];
      const f = Array.from({ length: 9 }, (_, k) => w(k / 8, 0.86 - 0.17 * Math.sin((k / 8) * Math.PI)));
      s.tube(f, f.map((_, k) => 0.03 + 0.025 * Math.sin((k / 8) * Math.PI)), { k: 0.01, wrinkle: { n: 9, amp: 0.012 } });
      for (const e of [-1, 1]) s.tube([q(e * 0.1, 0.84, 0.38), q(e * 0.14, 0.72, 0.37), q(e * 0.11, 0.6, 0.34)], [0.03, 0.026, 0.012], { k: 0.006 });
    }
  }, 0.026);
}

/** archbishop's arms: shield before a double cross, broad hat with ten tassels on each side */
function prelate(s: Sculpt) {
  s.tone = '#b9b5aa';
  s.nearTris = 32000;
  s.farTris = 1600;
  s.at({ pos: [0, 0.12, 0], scale: 1.12 }, () => cartouche(s, 0.03));
  s.piece(() => {
    s.slab([0, 1.36, 0.02], [0.05, 0.42, 0.05], 0.01, { k: 0.004 });
    for (const [w, y] of [[0.24, 1.44], [0.36, 1.33]]) s.slab([0, y, 0.02], [w, 0.05, 0.05], 0.01, { k: 0.004 });
    turned(s, [[0.78, 1.6], [0.8, 1.63], [0.42, 1.7], [0.36, 1.84], [0.22, 1.95]], {}, 0, 0.02);
    s.slab([0, 1.7, -0.62], [2, 0.8, 1.2], 0, { cut: true });
    for (const e of SIDES) {
      s.tube(spline([[e * 0.4, 1.6, 0.12], [e * 0.72, 1.46, 0.1], [e * 0.66, 1.3, 0.1], [e * 0.86, 1.22, 0.1]], 4), 0.02, { k: 0.004 });
      for (let i = 0; i < 4; i++) for (let k = 0; k <= i; k++) {
        const c: V3 = [e * (0.86 + (k - i / 2) * 0.17), 1.16 - i * 0.26, 0.09];
        s.ball(c, 0.036, { k: 0.004 });
        s.tube([c, add(c, [0, -0.07, 0.01]), add(c, [0, -0.15, 0])], [0.024, 0.04, 0.05], { k: 0.004, folds: { n: 6, amp: 0.006 } });
        if (i < 3) for (const q of SIDES) s.tube([add(c, [0, -0.14, -0.02]), [e * (0.86 + (k - i / 2) * 0.17) + q * 0.085, 1.16 - (i + 1) * 0.26, 0.07]], 0.009, { k: 0.002 });
      }
    }
  }, 0.026);
}

/** keystone cartouche with a shell and falling leaves */
function keyCartouche(s: Sculpt) {
  s.tone = '#ddd0cf';
  s.nearTris = 16000;
  s.farTris = 700;
  cartouche(s, 0.028);
  s.piece(() => {
    for (let i = -3; i <= 3; i++) s.tube([[i * 0.02, 0.98, 0.09], [i * 0.07, 1.12 - i * i * 0.004, 0.13], [i * 0.1, 1.24 - i * i * 0.014, 0.08]], [0.025, 0.045, 0.02], { k: 0.006 });
    for (const e of SIDES) drape(s, flip(e, [[[0.4, 0.72, 0.03], [0.56, 0.74, 0.05], [0.72, 0.7, 0.02]], [[0.46, 0.44, 0.04], [0.6, 0.42, 0.08], [0.78, 0.44, 0.03]], [[0.56, 0.2, 0.03], [0.66, 0.14, 0.06], [0.76, 0.2, 0.03]]]), { folds: 4, amp: 0.03, seed: 3 + e, clear: false, thick: 0.03 });
  }, 0.026);
}

const w = (id: string, name: string, place_: string, artist: string, year: string, about: string, photo: string, at: object, build: (s: Sculpt) => void): Work =>
  ({ id, name, place: place_, artist, year, about, photo, fixed: true, ...at, build } as Work);
const HA = place([-325.17, -581.63], [-369.18, -611.04]);
const PA = place([-174.05, -31.18], [-156.85, 12.3]);
const SQ = place([-331.17, -642.96], [-304.88, -643.24]);
const SB = place([-247.98, -674.38], [-276.25, -639]);
const EB = place([259.39, -386.81], [222.55, -337.33]);
const DO = place([-85.73, -57.57], [-106.44, -27.23]), DS = place([-85.71, 26.96], [-50.25, -28.31]);
const EM = (27.55 + 33.05) / 2;

export default works(
  w('harrach-arms', 'Arms of the Harrach', 'Freyung 3', 'Unknown', 'about 1702', 'Coat of arms of the Counts of Harrach over the gate of their palace.', 'palais-harrach', HA(26.15, 11.1, 0.14), harrach),
  w('palffy-arms', 'Arms of the Pálffy', 'Josefsplatz 6', 'Unknown', '16th–18th century', 'The stag springing from a wheel is the badge of the Pálffy.', 'palais-palffy', PA(13.1, 5.31, 0.14), palffy),
  w('palffy-mask', 'Mask on the gate', 'Josefsplatz 6', 'Unknown', '16th–18th century', 'Keystone of the gate.', 'palais-palffy', PA(13.1, 3.9, 0.1), keystone),
  w('schubladkasten-arms', 'Cartouche over the door', 'Freyung 7', 'Unknown', '1774', 'Monogram on the portal of the priory house that Viennese call the chest of drawers.', 'schubladkasten', SQ(13.3, 6.2, 0.31), monogram),
  w('schoenborn-arms', 'Arms of the Schönborn', 'Renngasse 4', 'Unknown', '1698–1706', 'Painted arms on the palace that Johann Bernhard Fischer von Erlach built for the Batthyány.', 'palais-schoenborn', SB(22.6, 13.35, 0.5), schoenborn),
  w('schoenborn-vases', 'Vases beside the gate', 'Renngasse 4', 'Unknown', '1698–1706', 'Vases in the oval niches of the front by Johann Bernhard Fischer von Erlach.', 'palais-schoenborn', many([-4.05, 4.05].map((d) => SB(22.6 + d, 4.3, 0.62))), (s) => vase(s, false)),
  w('erzbischof-vases', 'Vases on the gate', 'Rotenturmstraße 2', 'Unknown', '17th century', 'Vases on the gate of the Archbishop’s Palace.', 'erzbischoefliches-palais', many([-2.32, 2.32].map((d) => EB(EM + d, 7.25, 0.5))), (s) => vase(s, true)),
  w('erzbischof-arms', 'Arms of the archbishop', 'Rotenturmstraße 2', 'Unknown', '17th century', 'Arms under a prelate’s hat over the gate of the Archbishop’s Palace.', 'erzbischoefliches-palais', EB(EM, 10.56, 0.12), prelate),
  w('dorotheum-cartouche', 'Cartouche over the gate', 'Dorotheergasse 17', 'Unknown', '1898–1901', 'Keystone of the auction house that Emil von Förster built.', 'dorotheum', many([[0.44, 6.12, 0.62], [0.72, 18.15, 1.05]].flatMap(([v, y, scale]) => [DO(Math.hypot(20.71, 30.34) - 5.75, y, v), DS(Math.hypot(35.46, 55.27) - 27.5, y, v)].map((q) => ({ ...q, scale })))), keyCartouche),
);
