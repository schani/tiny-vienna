import { works, type Work } from '../lib/work.ts';
import { add, bearing, crisp, figure, headOf, lerp, norm, sub, woman, SIDES, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { atlas, brawn } from './alt-atlas.ts';
import { bows, hang, robe, swath } from './alt-robe.ts';

/** Atlantes and terms on the arcaded blocks round the town hall, after photographs of Ebendorferstraße 4 and Rathausplatz 3 (same model), Universitätsstraße 5 and Friedrich-Schmidt-Platz 8. */
const SAND = '#cfc4ae', OCHRE = '#b5a27f', WARM = '#cdb592', PALE = '#dcd9d0';
type Do = (c: Fig, C: number) => void;
/** wreath of leaves and small fruit in the hair */
const wreath = (c: Fig, n = 13, fruit = true) => { const { s } = c, H = headOf(c), P = (r: number, y: number, q: number): V3 => H(Math.sin(q) * r, y, Math.cos(q) * r * 1.16 - 0.01); crisp(s, 0.01, () => { for (let i = 0; i < n; i++) { const t = -1.9 + (i / (n - 1)) * 3.8, a = t + 0.16 * (i % 2 ? 1 : -1); s.tube([P(0.092, 0.07, t), P(0.11, 0.085 + (i % 2) * 0.02, a + 0.12), P(0.108, 0.1 + (i % 3) * 0.012, a + 0.34)], [0.012, 0.021, 0.005], { k: 0.005 }); if (fruit && i % 2 === 0) for (const d of [0, 1, 2]) s.ball(P(0.107, 0.066 + (d % 2) * 0.018, t + d * 0.1 - 0.1), 0.0125, { k: 0.003 }); } }); };

// ---------------------------------------------------------------- bearded men on tapering shafts, both arms over the head
/** whole herm in metres of a 2.4 m figure: plinth, shaft with a running scroll, apron of long leaves, half figure */
function herm(s: Sculpt, o: { h: number; tone: string; back: number; pose: Pose; seed: number; wreath?: boolean; rope?: boolean; more?: Do }) {
  const m = o.h / 2.4, k = 1.08, C = 0.0225 * (k * m) ** 0.7, L = 0.335; s.tone = o.tone; s.nearTris = 30000; s.farTris = 700;
  s.at({ scale: m }, () => {
    const back = o.back / m, W = (y: number) => 0.112 + 0.052 * Math.max(0, Math.min(1, (y - 0.14) / 1.2));
    s.piece(() => {
      s.slab([0, 0.055, (back + 0.13) / 2], [0.4, 0.11, 0.13 - back], 0.006, { k: 0.004 }); s.slab([0, 0.13, (back + 0.105) / 2], [0.34, 0.05, 0.105 - back], 0.012, { k: 0.01 });
      // shaft: wider upward, sunk panel between two raised rims
      s.shape((x, y, z) => { const w = W(y), f = 0.07 + 0.03 * Math.max(0, (y - 0.14) / 1.2), body = Math.max(Math.abs(x) - w, z - f, back - z, 0.12 - y, y - 1.2), sunk = Math.max(Math.abs(x) - w + 0.032, f - 0.022 - z, 0.2 - y, y - 1.1); return Math.max(body, -sunk) * 0.95; }, [0, 0.74, back / 2 + 0.03], 0.75, { k: 0.004 });
      // side scrolls at the hips
      for (const e of SIDES) { s.drum([e * 0.15, 1.22, -0.04], [e * 0.232, 1.22, -0.04], 0.082, { k: 0.006 }); s.drum([e * 0.15, 0.55, -0.09], [e * 0.2, 0.55, -0.09], 0.05, { k: 0.008 }); s.shape((x, y, z) => Math.max(Math.abs(x - e * 0.18) - 0.028, z - (-0.05 + 0.05 * Math.max(0, (y - 0.5) / 0.7) ** 2), back - z, 0.5 - y, y - 1.2), [e * 0.18, 0.87, back / 2], 0.45, { k: 0.01 }); }
    }, C);
    s.detail(() => {
      for (const e of SIDES) { s.ring([e * 0.234, 1.22, -0.04], 0.062, 0.012, [1, 0, 0], { k: 0.004 }); s.ball([e * 0.234, 1.22, -0.04], 0.024, { k: 0.004 }); }
      // running scroll: overlapping curls one over the other
      const n = 14; for (let i = 0; i < n; i++) { const y = 0.24 + i * 0.056, f = 0.052 + 0.03 * ((y - 0.14) / 1.2), g = 0.9 + 0.012 * i, P = (x: number, q: number, z = 0): V3 => [x * g, y + q, f + z]; s.tube([P(-0.045, -0.03, 0.0), P(-0.02, -0.036, 0.016), P(0.02, -0.012, 0.024), P(0.045, 0.026, 0.012), P(0.04, 0.05, 0.002)], [0.012, 0.02, 0.024, 0.02, 0.012], { k: 0.004 }); s.ball(P(-0.036, 0.004, 0.004), 0.012, { k: 0.003 }); }
    }, C * 0.55);
    s.at({ pos: [0, -L * k + 0.05, 0.0], scale: k }, () => figure(s, C, { dress: 'nude', muscle: 1.6, girth: 1.08, headScale: 1.12, hair: 'curly', locks: { vol: 1.25 }, beard: 'full', age: 0.45, traits: { nose: 1.15, brow: 0.9 }, footL: [0.09, 0.07, -0.05], footR: [-0.09, 0.07, -0.05], ...o.pose, pelvis: [0, 1.36, -0.01] } as Pose, (c) => {
      const { j } = c, p = j.pelvis; brawn(c);
      s.shape((_x, y) => (y - (p[1] - 0.1)) * 0.9, [0, p[1] - 1.1, 0], 1.25, { k: 0.006, cut: true });
      // apron: flutes of a long shell that spread from a point up to the hips and curl over the belt
      s.piece(() => { s.ell(add(p, [0, 0.03, 0.0]), [0.185, 0.1, 0.135], { k: 0.03 }); s.tube([add(p, [0, 0.0, 0.03]), add(p, [0, -0.17, 0.045]), add(p, [0, -0.3, 0.055])], [0.14, 0.095, 0.035], { k: 0.02 }); }, C);
      s.detail(() => {
        const n = 5; for (const e of SIDES) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = t * 1.85, R = (q: number, y: number, z = 0): V3 => add(p, [e * Math.sin(a) * 0.178 * q, y, Math.cos(a) * 0.152 * q + z]), top = 0.075 + 0.05 * t, E: V3 = add(p, [e * (0.012 + 0.05 * t), -0.35 + 0.17 * t * t, 0.105 - 0.03 * t]), M = add(lerp(R(1.0, 0), E, 0.52), [e * 0.022 * Math.sin(t * 3), 0, 0.022 - 0.012 * t]);
          s.tube([R(0.96, top - 0.02), R(1.08, top - 0.03), R(1.05, 0.0), M, E], [0.028, 0.034, 0.036, 0.029, 0.012], { k: 0.004 }); s.ball(R(1.1, top - 0.004), 0.025, { k: 0.01 });
          s.tube([R(1.24, top - 0.05), R(1.23, 0.0), add(M, [e * 0.004, 0, 0.027])], 0.0055, { k: 0.005 }); }
        if (o.rope) for (let i = 0; i < 13; i++) { const y = 0.08 - i * 0.034; s.ell(add(p, [0.004 * Math.sin(i * 2), y, 0.198 - 0.07 * (i / 12) ** 1.5]), [0.026 - i * 0.0006, 0.023, 0.022], { k: 0.004 }); }
        else s.tube([add(p, [0, 0.08, 0.165]), add(p, [0, -0.02, 0.185]), add(p, [0, -0.2, 0.15]), add(p, [0, -0.35, 0.115])], [0.02, 0.026, 0.022, 0.014], { k: 0.004 });
        s.ball(add(p, [0, -0.37, 0.115]), 0.028, { k: 0.008 }); s.ball(add(p, [0, -0.415, 0.105]), 0.017, { k: 0.006 });
      }, C * 0.55);
      if (o.wreath) wreath(c); o.more?.(c, C);
    }));
  });
}
const up = (y: number): number => y + 0.32;
const poseA: Pose = { side: 2, head: { yaw: -8, pitch: 12, tilt: -4 }, handR: [-0.05, up(1.83), 0.13], elbowR: [-1, 0.28, 0.12], palmR: { palm: [0, -0.7, -0.7], dir: [1, 0.05, 0.05], curl: 0.35 }, handL: [0.06, up(1.84), 0.06], elbowL: [1, 0.05, 0.2], palmL: { palm: [-0.7, 0, -0.6], dir: [-0.35, 0.95, 0.1], curl: 0.3 } };
const poseB: Pose = { side: -2, twist: 4, head: { yaw: 24, pitch: 10, tilt: 5 }, handR: [0.02, up(1.87), 0.13], elbowR: [-1, 0.4, 0.05], palmR: { palm: [0, -0.8, -0.5], dir: [1, -0.05, 0.05], curl: 0.8 }, handL: [0.12, up(1.86), 0.05], elbowL: [1, 0.15, 0.25], fistL: true };
const poseC: Pose = { side: 3, twist: -4, head: { yaw: -20, pitch: 16, tilt: -6 }, handR: [-0.1, up(1.86), 0.06], elbowR: [-1, 0.1, 0.2], fistR: true, handL: [0.0, up(1.86), 0.13], elbowL: [1, 0.35, 0.1], palmL: { palm: [0, -0.8, -0.5], dir: [-1, 0, 0.05], curl: 0.4 } };
export const eA = (s: Sculpt) => herm(s, { h: 2.4, tone: SAND, back: -0.24, pose: poseA, seed: 1 });
export const eB = (s: Sculpt) => herm(s, { h: 2.4, tone: SAND, back: -0.24, pose: poseB, seed: 2, wreath: true, rope: true });
export const rA = (s: Sculpt) => herm(s, { h: 2.6, tone: OCHRE, back: -0.3, pose: poseC, seed: 3, rope: true, wreath: true });
export const rB = (s: Sculpt) => herm(s, { h: 2.6, tone: OCHRE, back: -0.3, pose: { ...poseA, head: { yaw: 6, pitch: 16 } }, seed: 4 });

// ---------------------------------------------------------------- four atlantes under the corner window of Universitätsstraße 5
const uni: Record<string, (s: Sculpt) => void> = {
  // arms folded before the breast, leans on his fellow
  u1: (s) => atlas(s, { h: 1.62, tone: WARM, seed: 1, knot: 8, tail: 0.4, z: 0.02, pose: { side: -3, head: { yaw: -16, pitch: 24, tilt: -6 }, beard: 'full', age: 0.4, handR: [0.08, 1.33, 0.22], elbowR: [-0.8, -0.8, 0.3], palmR: { palm: [0.1, 0, -1], dir: [0.95, 0.2, 0], curl: 0.8 }, handL: [-0.1, 1.24, 0.24], elbowL: [0.8, -0.8, 0.3], palmL: { palm: [-0.1, 0, -1], dir: [-0.95, 0.15, 0], curl: 0.8 } } }),
  // left forearm raised slanting to the brow, right arm across the belly
  u2: (s) => atlas(s, { h: 1.62, tone: WARM, seed: 4, knot: -6, tail: 0.44, z: 0.02, pose: { side: 4, twist: 6, head: { yaw: -22, pitch: 20, tilt: -10 }, beard: 'curly', handL: [0.02, 1.76, 0.15], elbowL: [1, -0.35, 0.35], palmL: { palm: [-0.2, -0.3, -0.9], dir: [-0.8, 0.6, 0], curl: 0.35 }, handR: [0.08, 1.12, 0.21], elbowR: [-1, -0.4, 0.1], palmR: { palm: [0.1, 0.1, -1], dir: [0.95, -0.2, 0.05], curl: 0.8 } }, more: (c, C) => swath(s, C, [[0.27, 1.5, -0.06], [0.3, 1.3, -0.08], [0.27, 1.05, -0.05]], [0.3, 0, 1], [0.6, 0, 1], [0.12, 0.18, 0.16], { n: 3, amp: 0.026, seed: 5 }) }),
  // right forearm level over the brow, left arm down, the hand on the hip
  u3: (s) => atlas(s, { h: 1.62, tone: WARM, seed: 7, knot: 4, tail: 0.46, z: 0.02, pose: { side: -4, head: { yaw: 12, pitch: 18, tilt: 6 }, beard: 'full', handR: [0.0, 1.8, 0.13], elbowR: [-1, 0.3, 0.2], palmR: { palm: [0, -0.8, -0.5], dir: [1, 0, 0.05], curl: 0.35 }, handL: [0.23, 1.02, 0.1], elbowL: [1, 0.15, -0.25], fistL: true }, more: (c, C) => hang(s, C, [-0.27, 1.48, -0.1], { len: 0.55, w: 0.14, w1: 0.2, n: 2, amp: 0.034, seed: 4, ry: -25 }) }),
  // left arm over the head, right hand holds the cloth on his belly
  u4: (s) => atlas(s, { h: 1.62, tone: WARM, seed: 10, knot: -14, tail: 0.42, z: 0.02, pose: { side: 3, twist: -6, head: { yaw: 20, pitch: 20, tilt: 8 }, beard: 'curly', age: 0.5, handL: [0.02, 1.81, 0.1], elbowL: [1, 0.3, 0.25], fistL: true, handR: [0.02, 1.08, 0.21], elbowR: [-1, -0.3, 0], palmR: { palm: [0.1, 0.1, -1], dir: [0.9, -0.35, 0.05], curl: 0.55 } }, more: (c, C) => hang(s, C, [0.26, 1.46, -0.1], { len: 0.5, w: 0.14, w1: 0.2, n: 2, amp: 0.034, seed: 8, ry: 25 }) }),
};
export const { u1, u2, u3, u4 } = uni;

// ---------------------------------------------------------------- terms beside the corner windows of Friedrich-Schmidt-Platz 8
/** woman ending in a scroll of leaves and a string of fruit; sg = side of the raised arm */
function term(s: Sculpt, sg: Side, v: number) {
  const X = (x: number, y: number, z: number): V3 => [x * sg, y, z], C = 0.0205, D = 1.0 - 0.13; s.tone = PALE; s.nearTris = 24000; s.farTris = 600;
  const raised = { hand: X(0.16, 1.72 - v * 0.04, 0.02), elbow: X(1, 0.1 + v * 0.1, 0.3), palm: { palm: X(-0.7, 0, -0.5), dir: X(-0.3, 1, 0), curl: 0.4 } }, bent = { hand: X(0.06 - v * 0.1, 1.4 - v * 0.12, 0.2), elbow: X(-0.7, -0.8, 0.3), palm: { palm: X(0.1, 0, -1), dir: X(0.9, 0.35, 0), curl: 0.35 } }, [L, R] = sg > 0 ? [raised, bent] : [bent, raised];
  s.at({ pos: [0, -D, 0.13] }, () => figure(s, C, woman({ dress: 'nude', muscle: 0.4, headScale: 1.1, hair: 'curly', locks: { vol: 1.15 }, side: sg * 5, twist: sg * 4, head: { yaw: sg * -(18 - v * 30), pitch: 12, tilt: sg * -6 }, handL: L.hand, elbowL: L.elbow, palmL: L.palm, handR: R.hand, elbowR: R.elbow, palmR: R.palm }), (c) => {
    const { j } = c, p = j.pelvis;
    s.shape((_x, y) => (y - (p[1] - 0.08)) * 0.9, [0, p[1] - 1.08, 0], 1.25, { k: 0.006, cut: true });
    // roll of cloth round the hips, one end drawn up behind her back
    robe(s, C, { cell: 0.55, prof: [[p[1] + 0.13, 0.14, 0.11], [p[1] + 0.09, 0.185, 0.145], [p[1] + 0.0, 0.212, 0.168, 0, 0.01], [p[1] - 0.1, 0.19, 0.15, 0, 0.01], [p[1] - 0.17, 0.12, 0.1]], layers: [{ folds: [...bows([-100, p[1] + (sg > 0 ? -0.02 : 0.12)], [100, p[1] + (sg > 0 ? 0.12 : -0.02)], 5, { sag: 0.06, gap: 0.036, h: 0.03, w: 0.026, low: 0.5, seed: 3 + v }), ...bows([100, p[1] + 0.06], [260, p[1] + 0.06], 3, { sag: 0.03, gap: 0.05, h: 0.03, seed: 5 })] }] });
    hang(s, C, add(p, X(0.2, 0.42, -0.1)), { len: 0.62, w: 0.1, w1: 0.16, n: 2, amp: 0.03, seed: 4, ry: sg * 35 });
    s.piece(() => s.tube([add(p, [0, -0.02, -0.02]), add(p, [0, -0.2, 0.0]), add(p, [0, -0.45, -0.02]), add(p, [0, -0.66, -0.06])], [0.16, 0.14, 0.09, 0.035], { k: 0.02 }), C);
    s.detail(() => {
      const Q = (e: number, x: number, y: number, z: number): V3 => add(p, [e * x, y, z]);
      for (const e of SIDES) {
        // broad scroll with an eye
        const P: V3[] = Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = 1.9 - t * 9, r = 0.105 * (1 - t * 0.8); return Q(e, 0.17 + Math.cos(a) * r, -0.24 + Math.sin(a) * r, 0.05 + 0.045 * t); });
        s.tube([Q(e, 0.08, -0.06, 0.13), Q(e, 0.13, -0.1, 0.1), P[0]], [0.03, 0.036, 0.034], { k: 0.008 }); s.tube(P, P.map((_, i) => 0.034 - i * 0.0008), { k: 0.003 }); s.ball(Q(e, 0.17, -0.24, 0.1), 0.03, { k: 0.004 }); s.ell(Q(e, 0.17, -0.24, 0.03), [0.105, 0.105, 0.035], { k: 0.01 });
        // acanthus: three tiers of lobed leaves that turn outward
        for (let i = 0; i < 3; i++) { const y = -0.2 - i * 0.15, w = 1 - i * 0.24, z = 0.135 - i * 0.04; for (let q = 0; q < 4; q++) { const f = q / 3, A = Q(e, 0.02, y + 0.05 - f * 0.05, z + 0.01), B = Q(e, (0.075 + 0.02 * f) * w, y + 0.035 - f * 0.085, z + 0.028), D = Q(e, (0.15 - 0.05 * f) * w, y + 0.0 - f * 0.12, z), E = Q(e, (0.175 - 0.07 * f) * w, y - 0.035 - f * 0.13, z + 0.012); s.tube([A, B, D, E], [0.022, 0.033, 0.028, 0.01], { k: 0.005 }); } }
      }
      // thick string of fruit in the middle, down to a tip
      for (let i = 0; i < 44; i++) { const t = i / 43, y = -0.03 - t * 0.68, w = 0.052 * Math.sin(Math.PI * (0.2 + 0.78 * t)) + 0.004, a = i * 2.4; s.ball(add(p, [Math.sin(a) * w, y, 0.178 - t * 0.15 + 0.024 * Math.cos(a)]), 0.032 - 0.013 * t + 0.004 * Math.sin(i * 5), { k: 0.003 }); }
      s.tube([add(p, [0, -0.7, 0.03]), add(p, [0.01, -0.75, 0.03]), add(p, [0, -0.8, 0.02])], [0.018, 0.02, 0.005], { k: 0.006 });
    }, C * 0.6);
    wreath(c, 11);
  }));
}
export const t1 = (s: Sculpt) => term(s, 1, 0), t2 = (s: Sculpt) => term(s, -1, 0), t3 = (s: Sculpt) => term(s, 1, 1), t4 = (s: Sculpt) => term(s, -1, 1);
void lerp; void norm; void sub; void TAU;
type At = [number, number, number, number];
const W = (id: string, name: string, place: string, year: string, about: string, photo: string, build: Work['build'], at: At[], artist = 'not established'): Work => ({ id, name, place, artist, year, about, x: at[0][0], z: at[0][1], y: at[0][2], facing: bearing(at[0][3]), photo, fixed: true, build, ...(at.length > 1 ? { also: at.slice(1).map(([x, z, y, a]) => ({ x, z, y, facing: bearing(a) })) } : {}) });
// the front of Rathausplatz 3 stands 0.55 m before the line used for the list: the figures are moved out by that
const ox = 0.54, oz = -0.106, R3 = (x: number, z: number): At => [x + ox, z + oz, 9.84, 78.9], E4 = (x: number, z: number): At => [x, z, 10.14, -101];
// foot of each pillar under the bay of Universitätsstraße 5, turned as the pillar is
const U5 = (along: number, out: number, turn: number): At => [-833.6 - 0.9783 * along + 0.2069 * out, -882.9 - 0.2069 * along - 0.9783 * out, 4.95, 168.1 + turn];
const F8 = (x: number, z: number, a: number): At => [x, z, 10.6, a];
const carry = 'Four bearded men on tapering shafts carry the long balcony with their arms over their heads.', un = 'One of the four different men who carry the bay window at the corner.', te = 'Figures ending in scrolls and fruit carry the balcony round the corner tower.';
export default works(
  W('ebendorfer-atlas-1', 'Atlas', 'Ebendorferstraße 4', '1880s', carry, 'haus-ebendorferstrasse-4', eA, [E4(-903.04, -672.08), E4(-904.15, -666.39)]), W('ebendorfer-atlas-2', 'Atlas with a wreath', 'Ebendorferstraße 4', '1880s', carry, 'haus-ebendorferstrasse-4', eB, [E4(-903.6, -669.23), E4(-904.71, -663.54)]),
  W('rathausplatz3-atlas-1', 'Atlas with a wreath', 'Rathausplatz 3', '1880s', carry, 'arkadenhaus-rathausplatz-3', rA, [R3(-852.24, -648.52), R3(-850.0, -659.9)]), W('rathausplatz3-atlas-2', 'Atlas', 'Rathausplatz 3', '1880s', carry, 'arkadenhaus-rathausplatz-3', rB, [R3(-851.08, -654.4), R3(-848.73, -666.38)]),
  W('universitaetsstrasse5-atlas-1', 'Atlas with folded arms', 'Universitätsstraße 5', '1880s', un, 'haus-universitaetsstrasse-5', u1, [U5(20.55, 0.62, -28.6)]), W('universitaetsstrasse5-atlas-2', 'Atlas, hand to his brow', 'Universitätsstraße 5', '1880s', un, 'haus-universitaetsstrasse-5', u2, [U5(21.58, 1.0, -6.9)]), W('universitaetsstrasse5-atlas-3', 'Atlas, hand on his hip', 'Universitätsstraße 5', '1880s', un, 'haus-universitaetsstrasse-5', u3, [U5(23.56, 1.0, 6.9)]), W('universitaetsstrasse5-atlas-4', 'Atlas holding his cloth', 'Universitätsstraße 5', '1880s', un, 'haus-universitaetsstrasse-5', u4, [U5(24.59, 0.62, 28.6)]),
  W('schmidtplatz8-term-1', 'Term with a raised arm', 'Friedrich-Schmidt-Platz 8', '1880s', te, 'arkadenhaus-friedrich-schmidt-platz-8', t1, [F8(-1035.1, -651.84, -11.1), F8(-996.45, -650.77, 80.2)]), W('schmidtplatz8-term-2', 'Term with a raised arm', 'Friedrich-Schmidt-Platz 8', '1880s', te, 'arkadenhaus-friedrich-schmidt-platz-8', t2, [F8(-1037.16, -652.24, -11.1), F8(-996.81, -648.7, 80.2)]),
  W('schmidtplatz8-term-3', 'Term with a raised arm', 'Friedrich-Schmidt-Platz 8', '1880s', te, 'arkadenhaus-friedrich-schmidt-platz-8', t3, [F8(-1001.15, -645.17, -11.1), F8(-1040.21, -657.28, -99.8)]), W('schmidtplatz8-term-4', 'Term with a raised arm', 'Friedrich-Schmidt-Platz 8', '1880s', te, 'arkadenhaus-friedrich-schmidt-platz-8', t4, [F8(-1003.21, -645.58, -11.1), F8(-1039.85, -659.35, -99.8)]),
);
