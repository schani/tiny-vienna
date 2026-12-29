import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { putto } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { raptor, reclining, sitting, visage } from './palace-lib.ts';
import { SIDES, TAU, bearing, bodice, chlamys, cloth, figure, hipCloth, mantle, overfold, plumes, skirt, standing, val, type Fig, type Pose, type Side } from './ringhaus-lib.ts';
import { headFrame, spun } from './ringhaus-tracht.ts';

/** What else stands on the Parliament: griffins at the flag masts and on the gables, palmettes, putti, eagles, Victories, the gable groups of the corner temples. */
const palm = (p: V3, dir: V3, curl = 0.5, spread = 0.2) => ({ palm: p, dir, curl, spread });

/** broad ribbed wing of the marble beasts: long feathers sweep from the breast back and up and curl over at the tip; three stepped rows cover their roots */
function stoneWing(s: Sculpt, cell: number, e: Side, out: number) {
  const X = (z: number, lift: number) => e * (0.165 + out * Math.max(0, -z) + lift);
  const inner = [[0.1, 0.8], [-0.08, 0.86], [-0.22, 0.98], [-0.28, 1.13], [-0.25, 1.24], [-0.17, 1.26], [-0.12, 1.18], [-0.14, 1.12]];
  const outer = [[0.16, 0.4], [-0.1, 0.42], [-0.42, 0.62], [-0.62, 0.94], [-0.56, 1.28], [-0.32, 1.48], [-0.06, 1.4], [-0.05, 1.22]];
  const line = (q: number, lift: number, to = 1) => { const L = spline(inner.map(([z, y], i): V3 => { const zz = z + (outer[i][0] - z) * q; return [X(zz, lift), y + (outer[i][1] - y) * q, zz]; }), 4); return L.slice(0, Math.max(4, Math.round(L.length * to))); };
  s.detail(() => {
    const n = 8;
    s.sheet(Array.from({ length: n }, (_, i) => line(i / (n - 1), 0)), 0.014, { k: 0.003 });
    const row = (m: number, lift: number, to: number, w: number) => { for (let i = 0; i < m; i++) { const l = line((i + 0.5) / m, lift, to), N = l.length; s.tube(l, l.map((_, j) => w * (0.75 + 0.35 * Math.sin((Math.PI * j) / (N - 1))) * (j === N - 1 ? 0.45 : 1)), { k: 0.002, squash: [[e, 0, out], 0.8] }); } };
    row(5, 0.006, 1, 0.037); row(7, 0.034, 0.42, 0.028); row(6, 0.052, 0.24, 0.031);
  }, cell, 0.8);
}
// ------------------------------------------------------------------ griffins
/** seated griffin facing +Z, 1.45 m to the tips of its curled wings; `out` = how far the wings open */
function griffin(s: Sculpt, cell: number, o: { out?: number; turn?: number; raise?: Side; sphinx?: boolean } = {}) {
  const out = o.out ?? 0.2, a = ((o.turn ?? 0) * Math.PI) / 180;
  s.piece(() => {
    // trunk, chest and haunches of a lion
    s.tube([[0, 0.24, -0.42], [0, 0.37, -0.26], [0, 0.5, -0.05], [0, 0.62, 0.08]], [0.13, 0.145, 0.17, 0.15], { k: 0.05 });
    s.ell([0, 0.52, 0.12], [0.15, 0.2, 0.14], { k: 0.06 });
    for (const e of SIDES) {
      s.ell([e * 0.14, 0.2, -0.3], [0.08, 0.17, 0.2], { k: 0.035 }); s.tube([[e * 0.15, 0.36, -0.16], [e * 0.2, 0.26, -0.12], [e * 0.21, 0.14, -0.14]], [0.03, 0.045, 0.03], { k: 0.03 });
      for (let i = 0; i < 4; i++) s.tube([[e * 0.13, 0.5 - i * 0.04, -0.03 - i * 0.05], [e * 0.168, 0.4 - i * 0.03, -0.02 - i * 0.05], [e * 0.13, 0.32 - i * 0.02, 0.0 - i * 0.05]], [0.012, 0.016, 0.01], { k: 0.018 });
      s.tube([[e * 0.09, 0.62, 0.2], [e * 0.07, 0.5, 0.25], [e * 0.03, 0.4, 0.235]], [0.03, 0.05, 0.02], { k: 0.035 });
      s.tube([[e * 0.17, 0.2, -0.2], [e * 0.18, 0.1, -0.3], [e * 0.18, 0.05, -0.16], [e * 0.18, 0.045, -0.04]], [0.085, 0.055, 0.05, 0.055], { k: 0.025 });
      if (o.raise === e) { s.tube([[e * 0.12, 0.52, 0.12], [e * 0.13, 0.37, 0.24], [e * 0.12, 0.33, 0.4], [e * 0.11, 0.4, 0.52]], [0.09, 0.068, 0.043, 0.05], { k: 0.03 }); s.ball([e * 0.11, 0.49, 0.58], 0.07, { k: 0.003 }); for (const q of [-1, 0, 1]) s.tube([[e * 0.11 + q * 0.035, 0.4, 0.55], [e * 0.11 + q * 0.05, 0.44, 0.645], [e * 0.11 + q * 0.04, 0.5, 0.655]], [0.026, 0.022, 0.012], { k: 0.005 }); }
      else s.tube([[e * 0.12, 0.54, 0.12], [e * 0.125, 0.36, 0.13], [e * 0.12, 0.2, 0.17], [e * 0.12, 0.07, 0.18]], [0.09, 0.07, 0.047, 0.045], { k: 0.03 });
      for (const [x, z] of o.raise === e ? [[0.18, -0.02]] : [[0.18, -0.02], [0.12, 0.22]]) for (const q of [-1.5, -0.5, 0.5, 1.5]) s.tube([[e * x + q * 0.026, 0.05, z - 0.02], [e * x + q * 0.031, 0.05, z + 0.045], [e * x + q * 0.032, 0.018, z + 0.085]], [0.026, 0.025, 0.012], { k: 0.007 });
    }
    // tail in an S with a tuft
    s.tube(spline([[0, 0.16, -0.48], [0.05, 0.05, -0.62], [0.16, 0.05, -0.68], [0.2, 0.18, -0.66], [0.14, 0.28, -0.62], [0.12, 0.38, -0.66]], 5), 0.026, { k: 0.01 });
    s.ell([0.12, 0.41, -0.67], [0.04, 0.07, 0.04], { k: 0.015 });
  }, cell);
  // neck and head
  const c: V3 = [0, 1.0, 0.16], P = (x: number, y: number, z: number): V3 => [c[0] + x * Math.cos(a) + z * Math.sin(a), c[1] + y, c[2] - x * Math.sin(a) + z * Math.cos(a)];
  if (o.sphinx) {
    s.piece(() => s.tube([[0, 0.6, 0.06], [0, 0.72, 0.1], [0, 0.8, 0.12]], [0.15, 0.1, 0.07], { k: 0.04 }), cell);
    s.at({ pos: [0, 0.68, 0.12], scale: 1.05 }, () => visage(s, cell, { hair: 'wavy', female: true, traits: { lips: 0.95 } }));
  } else s.detail(() => {
    s.tube([[0, 0.6, 0.06], [0, 0.78, 0.09], [0, 0.92, 0.12], P(0, 0, 0)], [0.17, 0.13, 0.1, 0.088], { k: 0.04, bump: { size: 0.05, amp: 0.008, long: 1.7 } });
    s.ell(P(0, 0.015, 0.05), [0.078, 0.078, 0.1], { k: 0.03 });
    // upper beak hooked over the open lower one, tongue between them
    s.tube([P(0, 0.035, 0.1), P(0, 0.045, 0.19), P(0, 0.028, 0.255), P(0, -0.012, 0.285), P(0, -0.05, 0.276)], [0.058, 0.044, 0.034, 0.02, 0.007], { k: 0.012 });
    s.tube([P(0, -0.035, 0.08), P(0, -0.085, 0.15), P(0, -0.12, 0.205)], [0.045, 0.03, 0.012], { k: 0.012 });
    s.tube(spline([P(0, -0.03, 0.1), P(0, -0.052, 0.17), P(0, -0.058, 0.215), P(0, -0.03, 0.235)], 3), [0.02, 0.02, 0.019, 0.018, 0.016, 0.014, 0.012, 0.01, 0.007, 0.006], { k: 0.004 });
    for (const e of SIDES) {
      s.tube([P(e * 0.03, 0.075, 0.14), P(e * 0.062, 0.08, 0.085), P(e * 0.082, 0.06, 0.02)], [0.014, 0.022, 0.014], { k: 0.012 });
      s.ball(P(e * 0.066, 0.045, 0.1), 0.019, { k: 0.004 }); s.ring(P(e * 0.067, 0.045, 0.1), 0.022, 0.006, [e, 0, 0.3], { k: 0.004 });
      // upright pointed ears, hollow in front
      s.tube([P(e * 0.06, 0.07, 0.0), P(e * 0.078, 0.15, -0.02), P(e * 0.074, 0.24, -0.035)], [0.036, 0.04, 0.01], { k: 0.012, squash: [[0, 0, 1], 0.7] });
      s.ell(P(e * 0.08, 0.145, 0.012), [0.017, 0.055, 0.02], { k: 0.006, cut: true });
      // locks behind the cheek and ruffled breast
      for (let i = 0; i < 5; i++) s.tube([P(e * (0.075 - i * 0.004), 0.03 - i * 0.045, 0.02 - i * 0.012), P(e * 0.1, -0.02 - i * 0.05, -0.035), P(e * 0.1, -0.05 - i * 0.055, -0.075)], [0.021, 0.022, 0.006], { k: 0.007 });
    }
    // crest down the nape
    s.tube(spline([P(0, 0.09, -0.02), P(0, 0.04, -0.09), [0, 0.9, 0.0], [0, 0.76, -0.08]], 4), 0.022, { k: 0.01, bump: { size: 0.03, amp: 0.006 } });
    for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const x = i * 0.04 + (r % 2 ? 0.02 : 0), y = 0.86 - r * 0.065, z = 0.2 + r * 0.018 - x * x * 3.4; s.tube([[x, y, z - 0.03], [x * 1.15, y - 0.045, z + 0.012], [x * 1.2, y - 0.1, z + 0.012]], [0.023, 0.026, 0.006], { k: 0.007 }); }
  }, cell * 0.6, 0.8);
  // wings: covert scales on the shoulder, hanging secondaries, long quills curling forward at their tips
  if (o.raise || o.sphinx) for (const e of SIDES) stoneWing(s, cell * 0.75, e, out); else for (const e of SIDES) s.detail(() => {
    const X = (z: number, lift = 0) => e * (0.15 + out * Math.max(0, -z) * 1.1 + lift);
    const w = (y: number, z: number, l = 0): V3 => [X(z, l), y, z];
    const sq: [V3, number] = [[e, 0, out], 0.55];
    s.tube([w(0.56, 0.08), w(0.72, 0.0), w(0.9, -0.1, 0.02)], [0.085, 0.075, 0.05], { k: 0.03 });
    s.ball(w(0.92, -0.11, 0.025), 0.05, { k: 0.015 });
    // each quill runs out of the wrist, down, up and over; the tips gather in a hook
    const hook = w(1.44, -0.4), line = (k: number) => {
      const q = 0.055 + 0.058 * k, to = (p: V3, f: number) => lerp(p, hook, f);
      return spline([w(0.9 - k * 0.036, -0.12 - k * 0.005), w(0.93 - k * 0.076, -0.32 - k * 0.008), w(1.02 - k * 0.044, -0.5 - q * 0.6), w(1.2, -0.54 - q), w(1.2 + q * 0.75, -0.54 - q * 0.55), to(w(1.2 + q * 0.92, -0.54 + q * 0.12), 0.25), to(w(1.2 + q * 0.6, -0.54 + q * 0.72), 0.72 - k * 0.05)], 4);
    };
    const L = Array.from({ length: 6 }, (_, k) => line(k));
    s.sheet(L, 0.012, { k: 0.003 });
    for (const l of L) s.tube(l, val([0.026, 0.03, 0.033, 0.034, 0.031, 0.026, 0.012], 4), { k: 0.002, squash: [[e, 0, out], 0.9] });
    // secondaries in two fans under the wrist
    for (const [n, l, lift, y0] of [[6, 0.36, 0.012, 0.8], [6, 0.21, 0.034, 0.84]]) for (let i = 0; i < n; i++) {
      const v = i / (n - 1), g = -0.35 + v * 1.25, p = w(y0 - 0.05 - 0.1 * (1 - v), 0.05 - v * 0.3, lift), d: V3 = [e * 0.12, -Math.cos(g), -Math.sin(g)];
      s.tube([p, add(p, mul(d, l * 0.55)), add(p, mul(d, l))], [0.036, 0.046, 0.032], { k: 0.003, squash: sq });
    }
    for (let q = 0; q < 3; q++) for (let i = 0; i < 6; i++) s.ell(w(0.6 + i * 0.05 + (q % 2) * 0.02, 0.07 - i * 0.03 - q * 0.05, 0.035), [0.02, 0.034, 0.03], { k: 0.006 });
  }, cell * 0.7, 0.8);
}
/** three griffins on the corners of the hexagonal mast foot */
const mastGriffins = (s: Sculpt) => { s.tone = 'bronzeGreen'; s.nearTris = 90000; s.farTris = 3600; for (const a of [0, 120, 240]) s.at({ pos: [Math.sin((a * Math.PI) / 180) * 0.84, 0, Math.cos((a * Math.PI) / 180) * 0.84], ry: a, scale: 0.86 }, () => griffin(s, 0.017, { out: 0.24 })); };
const gableGriffin = (m: Side) => (s: Sculpt) => { s.tone = 'marble'; s.nearTris = 13500; s.farTris = 800; s.stack([{ w: 0.4, d: 0.72, h: 0.05 }], 0); s.at({ pos: [0, 0.045, 0.12], scale: 0.64 }, () => griffin(s, 0.02, { out: 0.14, raise: m })); };

// ------------------------------------------------------------------ palmette on the gable tops
function palmette(s: Sculpt, h: number) {
  // two S-scrolls below, nine leaves above, the middle one a broad drop
  s.at({ pos: [0, 0, 0], scale: h }, () => {
    s.piece(() => {
      s.slab([0, 0.03, 0], [0.8, 0.07, 0.24], 0.008, { k: 0.004 });
      s.tube([[0, 0.05, 0], [0, 0.2, 0], [0, 0.34, 0]], [0.13, 0.15, 0.09], { k: 0.03, squash: [[0, 0, 1], 0.6] });
      for (const e of SIDES) {
        const C: V3 = [e * 0.29, 0.25, 0.03];
        s.tube(spline([[e * 0.05, 0.38, 0.02], [e * 0.16, 0.43, 0.03], ...Array.from({ length: 11 }, (_, i): V3 => { const t = i / 10, a = Math.PI * 0.62 - t * Math.PI * 2.6, q = 0.135 * (1 - t * 0.78); return [C[0] + e * Math.cos(a) * q, C[1] + Math.sin(a) * q, C[2] + t * 0.03]; })], 3), 0.036, { k: 0.008, squash: [[0, 0, 1], 1.35] });
        s.ball(add(C, [0, 0, 0.04]), 0.034, { k: 0.008 });
        // small scroll at the foot and a leaf outside
        s.tube(spline([[e * 0.3, 0.1, 0.03], [e * 0.2, 0.07, 0.05], [e * 0.12, 0.1, 0.07], [e * 0.13, 0.16, 0.08], [e * 0.18, 0.15, 0.08]], 4), 0.026, { k: 0.008 });
        for (let i = 0; i < 4; i++) { const a = 0.26 + i * 0.33, l = 0.56 - i * 0.085, b: V3 = [e * (0.03 + i * 0.012), 0.37 - i * 0.012, 0.005]; const at = (t: number, bend: number): V3 => add(b, [e * Math.sin(a + bend) * l * t, Math.cos(a + bend) * l * t, 0.035 * Math.sin(t * 3)]); s.tube(spline([at(0.05, -0.12), at(0.45, -0.1), at(0.85, 0.02), at(1.02, 0.16)], 4), val([0.018, 0.036, 0.047, 0.012], 4), { k: 0.005, squash: [[0, 0, 1], 0.6] }); }
      }
      s.tube([[0, 0.38, 0.01], [0, 0.6, 0.012], [0, 0.82, 0.01], [0, 0.985, 0.0]], [0.035, 0.07, 0.1, 0.02], { k: 0.01, squash: [[0, 0, 1], 0.42] });
      s.tube([[0, 0.44, 0.045], [0, 0.66, 0.05], [0, 0.88, 0.045]], [0.012, 0.02, 0.01], { k: 0.008 });
      for (const e of SIDES) s.tube([[e * 0.03, 0.46, 0.035], [e * 0.078, 0.72, 0.045], [e * 0.06, 0.88, 0.035], [0, 0.95, 0.03]], 0.013, { k: 0.006 });
      // little mask over the crossing
      s.ell([0, 0.3, 0.1], [0.055, 0.07, 0.05], { k: 0.015 }); s.ell([0, 0.29, 0.15], [0.014, 0.022, 0.014], { k: 0.01 }); for (const e of SIDES) { s.ball([e * 0.022, 0.318, 0.142], 0.0115, { k: 0.004, cut: true }); s.tube([[0, 0.375, 0.1], [e * 0.055, 0.35, 0.1], [e * 0.075, 0.28, 0.08]], 0.02, { k: 0.008 }); }
      s.ell([0, 0.262, 0.145], [0.017, 0.006, 0.02], { k: 0.003, cut: true });
      s.ell([0, 0.17, 0.09], [0.07, 0.05, 0.04], { k: 0.02 });
    }, 0.016 * Math.sqrt(h));
  });
}
/** closed fan of thirteen leaves over a pair of scrolls and an acanthus foot, between two sphinxes looking at it */
const top = (s: Sculpt) => {
  s.tone = 'marble'; s.nearTris = 34000; s.farTris = 1500;
  s.stack([{ w: 1.84, d: 0.34, h: 0.05 }], 0);
  s.piece(() => {
    // bed with a rolled band between two mouldings, volutes above it
    s.slab([0, 0.12, 0], [0.56, 0.16, 0.24], 0.012, { k: 0.004 }); s.slab([0, 0.29, 0], [0.5, 0.24, 0.2], 0.02, { k: 0.01 });
    for (const y of [0.07, 0.21]) s.slab([0, y, 0], [0.6, 0.035, 0.28], 0.01, { k: 0.003 });
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.062; s.tube([[x, 0.09, 0.115], [x, 0.14, 0.135], [x, 0.19, 0.125]], [0.024, 0.03, 0.022], { k: 0.004 }); }
    for (const e of SIDES) {
      s.tube(spline([[e * 0.045, 0.23, 0.1], [e * 0.05, 0.36, 0.115], [e * 0.1, 0.45, 0.12], [e * 0.2, 0.46, 0.12], [e * 0.265, 0.38, 0.12], [e * 0.235, 0.29, 0.125], [e * 0.16, 0.285, 0.13], [e * 0.125, 0.345, 0.14], [e * 0.165, 0.39, 0.145], [e * 0.195, 0.355, 0.15]], 5), 0.03, { k: 0.004, squash: [[0, 0, 1], 1.2] });
      s.tube([[e * 0.2, 0.22, 0.11], [e * 0.26, 0.24, 0.14], [e * 0.3, 0.29, 0.13]], [0.02, 0.035, 0.012], { k: 0.005 });
    }
    // solid fan, every leaf hollowed between raised round tips
    const leaf = (i: number, q: number): V3 => { const a = (i / 6) * 1.62, l = q * (0.665 - 0.34 * Math.abs(i / 6) ** 1.5); return [Math.sin(a) * l * 0.64, 0.44 + Math.cos(a) * l + 0.05 * q * Math.abs(i / 6), 0]; };
    s.sheet([0.05, 0.4, 0.75, 0.95].map((q) => Array.from({ length: 13 }, (_, i): V3 => leaf(i - 6, q))), 0.07, { k: 0.006 });
    for (let i = -6; i <= 6; i++) s.tube([0.12, 0.4, 0.7, 0.9, 0.97].map((q): V3 => { const p = leaf(i, q); return [p[0], p[1], 0.02 + 0.05 * q * q]; }), [0.012, 0.022, 0.034, 0.04, 0.034], { k: 0.0015, squash: [[0, 0, 1], 0.8] });
    s.tube([[0, 0.25, 0.12], [0, 0.4, 0.13], [0, 0.52, 0.1]], [0.028, 0.045, 0.014], { k: 0.006 });
  }, 0.014);
  for (const e of SIDES) s.at({ pos: [e * 0.51, 0.045, 0], ry: -e * 90, scale: 0.62 }, () => griffin(s, 0.015, { out: 0.1, sphinx: true }));
};
const topFigures = (s: Sculpt) => {
  s.tone = 'marble'; s.nearTris = 38000; s.farTris = 1800; palmette(s, 1.9);
  const C = 0.028, W: Pose['traits'] = { lips: 0.95, nose: 1.1, brow: 0.4, smile: 0 };
  s.at({ pos: [-1.02, -0.26, 0.06], ry: 24, scale: 0.92 }, () => figure(s, C, { ...standing(1), hair: 'bun', traits: W, headScale: 1.1, head: { yaw: 14, pitch: 4 }, handR: [-0.22, 1.12, 0.2], elbowR: [-1, 0, -0.4], palmR: palm([0.5, 0, -1], [0.8, 0.4, 0.2]), handL: [0.26, 0.94, 0.14], elbowL: [1, 0, -0.4] }, (c) => { skirt(c, C, { folds: 15, wide: 0.86, seed: 4 }); bodice(c, C, { sleeves: true }); mantle(c, C, 1, { y0: 0.98, y1: 1.12, h0: 0.3, h1: 0.6, seed: 4 }); }));
  s.at({ pos: [1.02, -0.26, 0.06], ry: -20, scale: 0.92 }, () => figure(s, C, { ...standing(-1), hair: 'wavy', traits: W, headScale: 1.1, head: { yaw: -16, pitch: 6 }, handL: [0.2, 1.06, 0.22], elbowL: [1, -0.1, -0.3], palmL: palm([-0.5, 0, -1], [-0.8, 0.4, 0.2]), handR: [-0.27, 0.92, 0.12], elbowR: [-1, 0, -0.4] }, (c) => { skirt(c, C, { folds: 15, wide: 0.86, seed: 7 }); bodice(c, C, { sleeves: true }); mantle(c, C, -1, { y0: 0.96, y1: 1.12, h0: 0.24, h1: 0.62, seed: 9, up: true }); }));
};

// ------------------------------------------------------------------ gilt and bronze
const eagles = (s: Sculpt) => {
  s.tone = 'gold'; s.nearTris = 24000; s.farTris = 1400;
  s.stack([], 0);
  s.at({ pos: [0, 0.3, 0] }, () => raptor(s, 0.03, { heads: 2, span: 0.95, rise: 1.0 }));
  s.piece(() => { s.ball([0, 0.16, 0], 0.17, { k: 0.02 }); s.ring([0, 0.16, 0], 0.172, 0.016, [0, 1, 0], { k: 0.004 }); }, 0.026);
  // crown over both heads
  s.piece(() => { s.ring([0, 1.46, 0.08], 0.125, 0.026, [0, 1, 0], { k: 0.006 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([[Math.sin(a) * 0.12, 1.47, 0.08 + Math.cos(a) * 0.12], [Math.sin(a) * 0.13, 1.57, 0.08 + Math.cos(a) * 0.13], [Math.sin(a) * 0.06, 1.66, 0.08 + Math.cos(a) * 0.06], [0, 1.69, 0.08]], 0.018, { k: 0.006 }); } s.ball([0, 1.73, 0.08], 0.035, { k: 0.006 }); s.tube([[0, 1.36, 0.08], [0, 1.45, 0.08]], [0.05, 0.11], { k: 0.02 }); }, 0.022);
};
/** four winged boys on the corners of the chimney capital, wreaths of fruit slung between them */
const putti = (s: Sculpt) => {
  s.tone = 'gold'; s.nearTris = 70000; s.farTris = 2800;
  for (let i = 0; i < 4; i++) {
    const a = 45 + i * 90, r = (a * Math.PI) / 180, m = i % 2 ? 1 : -1;
    // each lifts the outer arm to the rim above and holds the festoon with the other
    s.at({ pos: [Math.sin(r) * 1.14, 0, Math.cos(r) * 1.14], ry: a, scale: 1.42 }, () => s.piece(() => putto(s, { head: { yaw: -m * 22, pitch: -4, tilt: m * 6 }, side: m * 7, twist: m * 6, footL: [0.09, 0.05, m > 0 ? -0.02 : 0.1], footR: [-0.09, 0.05, m > 0 ? 0.1 : -0.02],
      ...(m > 0 ? { handR: [-0.22, 1.62, 0.06], elbowR: [-1, 0.2, 0], fistR: true, handL: [0.34, 1.2, 0.1], elbowL: [1, -0.6, -0.2], fistL: true } : { handL: [0.22, 1.62, 0.06], elbowL: [1, 0.2, 0], fistL: true, handR: [-0.34, 1.2, 0.1], elbowR: [-1, -0.6, -0.2], fistR: true }) }), 0.03));
    // festoon to the next one
    const b = r + Math.PI / 2, [out, y0, z0] = m > 0 ? [0.49, 1.7, 1.28] : [0.31, 2.27, 1.23], A: V3 = [Math.sin(r) * z0 + Math.cos(r) * out, y0, Math.cos(r) * z0 - Math.sin(r) * out], B: V3 = [Math.sin(b) * z0 - Math.cos(b) * out, y0, Math.cos(b) * z0 + Math.sin(b) * out];
    s.piece(() => { for (let q = 0; q <= 14; q++) { const t = q / 14, p = lerp(A, B, t), y = p[1] - 0.55 * Math.sin(t * Math.PI), R = 0.05 + 0.05 * Math.sin(t * Math.PI), n = 5; for (let k = 0; k < n; k++) { const g = (k / n) * TAU + q; s.ball([p[0] * 1.0 + Math.cos(g) * R * 0.6, y + Math.sin(g) * R * 0.7, p[2] + Math.cos(g) * R * 0.4], R * 0.62, { k: 0.008 }); } } }, 0.03);
  }
};
/** small bronze Victory on the console beside the door, wreath held up on the outer side */
const victory = (m: Side) => (s: Sculpt) => {
  s.tone = 'bronze'; s.nearTris = 26000; s.farTris = 1300;
  const X = (x: number, y: number, z: number): V3 => [x * m, y, z], [R, L] = m > 0 ? ['R', 'L'] : ['L', 'R'], C = 0.012;
  s.piece(() => s.drum([0, 0, 0], [0, 0.03, 0], 0.15, { k: 0.004 }), 0.012);
  s.at({ pos: [0, 0.025, 0], scale: 0.415 }, () => figure(s, C, {
    ...standing(m), hair: 'bun', headScale: 1.08, traits: { lips: 0.95, brow: 0.4, smile: 0 }, head: { yaw: m * 12, pitch: 8 },
    [`hand${R}`]: X(-0.3, 1.86, 0.1), [`elbow${R}`]: X(-1, 0.1, 0), [`fist${R}`]: true, [`hand${L}`]: X(0.3, 1.0, 0.16), [`elbow${L}`]: X(1, 0, -0.5), [`palm${L}`]: palm(X(-0.4, 0.6, 0.4), X(0.4, 0, 1), 0.5),
  } as Parameters<typeof figure>[2], (c) => {
    skirt(c, C, { folds: 17, wide: 1.12, hem: 0.03, amp: 0.05, seed: 4 }); bodice(c, C, { sleeves: false }); overfold(c, C, { y: 0.8, slant: 0.03 });
    for (const e of SIDES) plumes(s, add(c.j.chest, [e * 0.06, 0.06, -0.1]), [e * 0.26, 0.6, -0.6], [e * 0.06, -1, -0.16], 0.38, C, { long: 3.2, n: 7, face: [e, 0, -0.4] });
    const g = m > 0 ? c.j.gripR : c.j.gripL, w = add(g, [0, 0.13, 0.02]);
    s.detail(() => { s.ring(w, 0.115, 0.016, [0, 0, 1], { k: 0.004 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, q = i % 2 ? 1 : -1; s.tube([add(w, [Math.sin(a) * 0.115, Math.cos(a) * 0.115, 0]), add(w, [Math.sin(a + 0.22) * (0.115 + q * 0.03), Math.cos(a + 0.22) * (0.115 + q * 0.03), 0.01]), add(w, [Math.sin(a + 0.42) * (0.115 + q * 0.036), Math.cos(a + 0.42) * (0.115 + q * 0.036), 0.012])], [0.017, 0.02, 0.006], { k: 0.003 }); } }, C * 0.7, 0.8);
  }));
};

// ------------------------------------------------------------------ gables of the corner temples
/** after a photograph: enthroned woman, her hands on two nude youths; seated women, a woman with a jug, a man with a hat before a ship's stem, men lying in the corners */
function cornerGable(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 135000; s.farTris = 4200;
  const C = 0.03, N = 0.019, at = (x: number, ry: number, scale: number, fn: () => void, y = 0, z = 0) => s.at({ pos: [x, y, z], ry, scale }, fn), nude: Pose = { dress: 'nude', headScale: 1.1 };
  s.stack([{ w: 0.86, d: 0.62, h: 0.1 }], 0);
  s.piece(() => { s.slab([0, 0.62, -0.24], [0.56, 1.04, 0.09], 0.012, { k: 0.004 }); for (const e of SIDES) s.slab([e * 0.3, 0.38, -0.04], [0.08, 0.56, 0.36], 0.012, { k: 0.004 }); s.slab([0.0, 0.14, 0.34], [0.34, 0.08, 0.2], 0.01, { k: 0.004 }); }, 0.03);
  at(0, 0, 0.99, () => sitting(s, 0.0235, 1, { hair: 'wavy', headScale: 1.08, head: { yaw: 12, pitch: -2 }, handR: [-0.42, 1.14, 0.12], elbowR: [-0.8, 0.2, -0.6], palmR: palm([0, -1, 0], [-0.8, -0.3, 0.4], 0.5), handL: [0.42, 1.14, 0.12], elbowL: [0.8, 0.2, -0.6], palmL: palm([0, -1, 0], [0.8, -0.3, 0.4], 0.5) }, (c) => { const H = headFrame(c, 1.08); s.detail(() => { s.ring(H(0, 0.09, -0.012), 0.092, 0.018, H.B[1], { k: 0.005 }); for (let i = -3; i <= 3; i++) s.slab(H(Math.sin(i * 0.42) * 0.095, 0.125, Math.cos(i * 0.42) * 0.095 - 0.012), [0.03, 0.045, 0.03], 0.004, { k: 0.004 }); }, C * 0.6, 0.8); }), 0.1);
  // youth with a mace on her right, his cloth over the outstretched arm
  at(-0.62, -6, 0.75, () => figure(s, N, { ...nude, muscle: 1.6, hair: 'long', side: 5, head: { yaw: -28, pitch: 4 }, footL: [0.09, 0.07, -0.02], footR: [-0.13, 0.07, 0.12], kneeR: [-0.3, 0, 1], handR: [-0.52, 1.2, 0.16], elbowR: [-0.6, -1, 0], palmR: palm([0, 1, 0.2], [-0.9, 0.1, 0.4], 0.3), handL: [0.22, 1.32, 0.16], elbowL: [1, -0.8, 0], fistL: true, holdL: [0, 1, 0.1] }, (c) => {
    const e = lerp(c.j.elbowR, c.j.handR, 0.35), g = c.j.gripL; cloth(s, C, 1, [[add(e, [-0.12, 0.05, 0.02]), add(e, [0, 0.05, 0]), add(e, [0.1, 0.04, -0.05])], [add(e, [-0.1, -0.3, 0.02]), add(e, [0.02, -0.34, -0.02]), add(e, [0.12, -0.34, -0.07])], [add(e, [-0.04, -0.72, 0]), add(e, [0.04, -0.95, -0.03]), add(e, [0.14, -1.02, -0.08])]], { folds: 5, amp: 0.045, top: 0.5, seed: 5, hem: 0.05 });
    s.detail(() => { s.tube([add(g, [0, -0.2, -0.02]), add(g, [0, 0.12, 0.01])], 0.018, { k: 0.003 }); s.ell(add(g, [0, 0.18, 0.02]), [0.05, 0.075, 0.05], { k: 0.006 }); }, C * 0.7, 0.8);
  }), 0, 0.12);
  // youth with winged head on her left, a bunch of fruit and ears in his hand
  at(0.62, 8, 0.75, () => figure(s, N, { ...nude, muscle: 1.6, hair: 'curly', side: -5, head: { yaw: 22, pitch: 0 }, footR: [-0.09, 0.07, -0.02], footL: [0.13, 0.07, 0.12], kneeL: [0.3, 0, 1], handL: [0.44, 1.1, 0.2], elbowL: [0.8, -1, 0], fistL: true, holdL: [0.6, 0.8, 0.1], handR: [-0.25, 0.92, 0.08], elbowR: [-1, 0, -0.4] }, (c) => {
    const g = c.j.gripL, H = headFrame(c, 1.1); chlamys(c, C, 1, { hem: 0.2, wide: 0.22, seed: 4 });
    s.detail(() => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 * Math.sqrt(i / 4); s.tube([add(g, [0, 0.0, 0]), add(g, [0.1 + Math.cos(a) * r * 0.6, 0.12 + Math.sin(a) * r * 0.5, 0.03]), add(g, [0.18 + Math.cos(a) * r * 1.4, 0.2 + Math.sin(a) * r, 0.03 + Math.cos(a) * 0.03])], [0.016, 0.022, 0.03], { k: 0.008 }); } for (const e of SIDES) for (let i = 0; i < 3; i++) s.tube([H(e * 0.09, 0.07 + i * 0.012, 0.0), H(e * 0.15, 0.1 + i * 0.03, -0.03), H(e * 0.2, 0.1 + i * 0.045, -0.06)], [0.02, 0.022, 0.008], { k: 0.005 }); }, C * 0.7, 0.8);
  }), 0, 0.12);
  // seated women turned to the middle, the left one with a shell on her knee
  at(-1.42, 34, 0.81, () => sitting(s, 0.0235, -1, { hair: 'bun', head: { yaw: 6, pitch: 18 }, lean: 6, handL: [0.12, 0.82, 0.44], elbowL: [1, -0.2, 0], palmL: palm([0, 1, 0.1], [0.3, 0.1, 1], 0.4), handR: [-0.1, 0.84, 0.4], elbowR: [-1, 0, 0] }, (c) => { s.detail(() => s.tube(spline([add(c.j.gripL, [-0.2, 0.0, 0.0]), add(c.j.gripL, [-0.06, -0.015, 0.05]), add(c.j.gripL, [0.08, 0.02, 0.07]), add(c.j.gripL, [0.17, 0.13, 0.05])], 4), val([0.008, 0.085, 0.08, 0.008], 4), { k: 0.004, squash: [[0, 0.5, 1], 0.4] }), C * 0.7, 0.8); }));
  at(1.46, -30, 0.8, () => sitting(s, 0.0235, 1, { hair: 'bun', head: { yaw: -8, pitch: 4 }, handR: [-0.18, 0.92, 0.4], elbowR: [-1, -0.2, 0], fistR: true, holdR: [0.1, 1, 0.1], handL: [0.36, 1.02, 0.0], elbowL: [1, 0, -0.3] }, (c) => { s.detail(() => s.tube([add(c.j.gripR, [-0.02, -0.34, -0.04]), add(c.j.gripR, [0.02, 0.24, 0.03])], 0.018, { k: 0.003 }), C * 0.7, 0.8); }));
  // woman half bare leaning on her lap, a jug in the stretched right hand
  at(-2.06, 6, 0.84, () => reclining(s, 0.022, -1, { dress: 'nude', hair: 'bun', pelvis: [0, 0.15, 0.04], side: 8, head: { yaw: 40, pitch: 0 }, footL: [-0.78, 0.03, 0.28], footR: [-0.98, 0.03, 0.12], handR: [-0.6, 0.76, 0.2], elbowR: [-0.6, -0.4, -0.4], fistR: true, handL: [0.36, 0.5, 0.1], elbowL: [1, -0.2, -0.3] }, (c) => { const g = c.j.gripR; s.detail(() => { spun(s, add(g, [-0.07, -0.26, 0.02]), [0, 1, 0], [[0, 0.04], [0.04, 0.06], [0.12, 0.08], [0.2, 0.04], [0.25, 0.035], [0.28, 0.055]]); s.tube(spline([add(g, [-0.03, 0.02, 0.02]), add(g, [0.03, -0.03, 0.02]), add(g, [0.02, -0.14, 0.02])], 4), 0.013, { k: 0.004 }); }, C * 0.7, 0.8); }, true));
  // man with a brimmed hat on the ground, a ball on his knee; ship's stem behind his feet
  at(2.12, -8, 0.82, () => figure(s, N, { ...nude, muscle: 1.7, hair: 'short', pelvis: [0, 0.15, 0], side: 6, lean: -4, head: { yaw: -34, pitch: -4 }, footL: [0.42, 0.05, 0.2], kneeL: [0.2, 1, 0.5], footR: [0.86, 0.04, 0.3], kneeR: [0.2, 1, 0.6], handR: [-0.32, 0.1, 0.14], elbowR: [-1, 0, -0.4], palmR: palm([0, -1, 0], [-0.4, 0, 1], 0.2), handL: [0.44, 0.62, 0.3], elbowL: [1, -0.2, -0.2], palmL: palm([0, 1, 0], [0.4, 0, 1], 0.7) }, (c) => {
    const H = headFrame(c, 1.1); s.detail(() => { spun(s, H(0, 0.075, -0.01), H.B[1], [[-0.012, 0.15], [0.006, 0.152], [0.02, 0.1], [0.06, 0.092], [0.09, 0.05]]); s.ball(add(c.j.gripL, [0, 0.06, 0]), 0.055, { k: 0.004 }); }, C * 0.7, 0.8);
    cloth(s, C, 1, [[[-0.3, 0.06, -0.1], [0, 0.08, -0.16], [0.26, 0.06, -0.1]], [[-0.38, 0.03, 0.1], [0, 0.05, 0.16], [0.3, 0.03, 0.12]], [[-0.4, 0.02, 0.26], [0, 0.02, 0.32], [0.3, 0.02, 0.28]]], { folds: 6, amp: 0.04, top: 0.8, seed: 3, clear: false });
  }));
  s.piece(() => { s.tube(spline([[2.72, 0.02, -0.08], [2.96, 0.14, -0.08], [3.02, 0.36, -0.06], [2.9, 0.52, -0.05], [2.77, 0.46, -0.04], [2.81, 0.37, -0.03]], 5), val([0.1, 0.085, 0.065, 0.055, 0.045, 0.034], 5), { k: 0.008, squash: [[0, 0, 1], 1.3] }); }, 0.026);
  // lying in the corners: a man on his belly beside an amphora, a man with cap and oar
  at(-3.86, 80, 0.9, () => figure(s, N, { ...nude, muscle: 1.7, hair: 'short', beard: 'short', pelvis: [0, 0.16, -0.1], lean: 62, head: { yaw: -14, pitch: -50 }, toes: 8, footL: [0.12, 0.06, -0.97], footR: [-0.08, 0.05, -0.99], kneeL: [0.1, -1, 0.1], kneeR: [-0.1, -1, 0.1], handL: [0.06, 0.05, 0.56], elbowL: [0.5, -1, -0.3], palmL: palm([0, -1, 0], [-0.4, 0, 1], 0.2), handR: [-0.2, 0.05, 0.5], elbowR: [-0.5, -1, -0.4], palmR: palm([0, -1, 0], [0.4, 0, 1], 0.2) }, () => {}), 0, 0.06);
  s.piece(() => { spun(s, [-3.12, 0, -0.02], [0, 1, 0], [[0, 0.05], [0.03, 0.045], [0.12, 0.09], [0.22, 0.115], [0.3, 0.07], [0.35, 0.042], [0.4, 0.05], [0.43, 0.07]]); for (const e of SIDES) s.tube(spline([[-3.12 + e * 0.045, 0.41, -0.02], [-3.12 + e * 0.13, 0.44, -0.02], [-3.12 + e * 0.13, 0.33, -0.02], [-3.12 + e * 0.1, 0.26, -0.02]], 4), 0.014, { k: 0.004 }); }, 0.022);
  at(3.82, -4, 0.78, () => figure(s, N, { ...nude, muscle: 1.7, hair: 'curly', pelvis: [0, 0.14, 0], side: 34, lean: 2, head: { yaw: -46, pitch: -2, tilt: -10 }, footL: [0.98, 0.04, 0.08], footR: [0.86, 0.05, 0.24], kneeL: [0, 1, 0.5], kneeR: [0, 1, 0.6], handR: [-0.62, 0.08, 0.3], elbowR: [-0.4, -1, 0], handL: [0.24, 0.42, 0.24], elbowL: [1, 0.4, -0.2], fistL: true, holdL: [1, -0.35, 0.05] }, (c) => {
    const H = headFrame(c, 1.1), g = c.j.gripL; s.detail(() => { s.ell(H(0, 0.085, -0.02), [0.102, 0.075, 0.11], { k: 0.008, basis: H.B }); s.ring(H(0, 0.05, -0.015), 0.1, 0.014, H.B[1], { k: 0.005 }); s.tube([add(g, [-0.42, 0.147, -0.02]), add(g, [0.6, -0.21, 0.03])], 0.018, { k: 0.003 }); s.tube([add(g, [0.5, -0.175, 0.025]), add(g, [0.66, -0.23, 0.03]), add(g, [0.86, -0.3, 0.04])], [0.022, 0.05, 0.03], { k: 0.005, squash: [[0, 0, 1], 0.45] }); }, C * 0.7, 0.8);
    cloth(s, C, 1, [[[-0.18, 0.25, 0.02], [0.02, 0.28, 0.1], [0.2, 0.26, 0.1]], [[-0.18, 0.12, 0.18], [0.04, 0.12, 0.24], [0.34, 0.16, 0.2]], [[-0.16, 0.02, 0.24], [0.08, 0.02, 0.3], [0.4, 0.03, 0.27]]], { folds: 5, amp: 0.035, top: 0.6, seed: 6 });
  }), 0, 0.05);
}
/** urn on its axis, h high */
const spun3 = (s: Sculpt, h: number) => s.piece(() => spun(s, [0, 0, 0], [0, 1, 0], ([[0, 0.18], [0.08, 0.2], [0.35, 0.36], [0.6, 0.38], [0.8, 0.18], [0.9, 0.15], [1, 0.25]] as Array<[number, number]>).map(([t, r]) => [t * h, r * h] as [number, number])), 0.026);
void norm; void headFrame; void (0 as unknown as Fig);

// ------------------------------------------------------------------ places
const B = { place: 'Parlament', artist: 'not established', year: 'about 1883', wall: 'context-1131', fixed: true };
const put = (l: number[][]) => { const [first, ...also] = l.map(([x, z, y, yaw, scale]) => ({ x, z, y, facing: bearing(yaw), ...(scale ? { scale } : {}) })); return { ...first, also }; };
const G = 1.4 / 0.95;
export default works(
  { ...B, id: 'parlament-mastgreifen', name: 'Griffins at the flag mast', artist: 'not established', about: 'Bronze griffins with curled wings sit round the foot of each of the two flag masts.', photo: 'parlament-greif', ...put([[-779.04, -227.6, 2.12, 78.8 + 11.5], [-787.23, -186.2, 2.12, 78.8 - 11.5]]), build: mastGriffins },
  { ...B, id: 'parlament-mastadler', name: 'Double eagle on the flag mast', about: 'Gilt double eagles crown the two masts in front of the Parliament.', photo: 'parlament-saeule', ...put([[-779.04, -227.6, 25.75, 78.8], [-787.23, -186.2, 25.75, 78.8]]), build: eagles },
  { ...B, id: 'parlament-saeulenputten', name: 'Gilt putti on the chimney column', about: 'The two chimneys of the Parliament are columns; gilt putti with garlands dance round their capitals.', photo: 'parlament-saeule', ...put([[-879.2, -249.45, 28.9, 78.8], [-888.17, -204.13, 28.9, 78.8]]), build: putti },
  { ...B, id: 'parlament-tuer-victoria-1', name: 'Victory beside the main door', about: 'Small bronze Victory on a marble console, holding up a wreath.', photo: 'parlament-saeule', ...put([[-810.15, -209.57, 12.5, 78.8]]), build: victory(1) },
  { ...B, id: 'parlament-tuer-victoria-2', name: 'Victory beside the main door', about: 'Small bronze Victory on a marble console, holding up a wreath.', photo: 'parlament-saeule', ...put([[-809.13, -214.71, 12.5, 78.8]]), build: victory(-1) },
  { ...B, id: 'parlament-eckgiebel', name: 'Gable group of the corner temple', about: 'Marble figures on a gilt ground in the gables of the two corner temples towards the Ring.', photo: 'parlament-eckgiebel', ...put([[-792.62, -274.37, 15.43, 78.8], [-817.6, -148.12, 15.43, 78.8]]), build: cornerGable },
  { ...B, id: 'parlament-palmette', name: 'Palmette between sphinxes', about: 'Marble palmette flanked by two winged sphinxes on the top of a corner temple.', photo: 'parlament-eckgiebel', ...put([[-792.32, -274.31, 17.77, 78.8], [-817.3, -148.06, 17.77, 78.8], [-895.03, -294.63, 17.77, 258.8], [-920.01, -168.38, 17.77, 258.8]]), build: top },
  { ...B, id: 'parlament-firstpalmette', name: 'Palmette between two women', about: 'Marble palmette flanked by two standing women on the top of the main gable.', photo: 'parlament-eckgiebel', ...put([[-801.13, -210.46, 25.6, 78.8], [-908.26, -231.65, 25.6, 258.8]]), build: topFigures },
  { ...B, id: 'parlament-greif-1', name: 'Winged griffin', about: 'Marble griffins with a ball in the raised paw sit on the corners of the gables.', photo: 'parlament-eckgiebel', ...put([
    [-793.74, -267.15, 15.9, 348.8], [-818.72, -140.9, 15.9, 348.8], [-893.62, -301.8, 15.9, 168.8], [-918.6, -175.54, 15.9, 168.8], [-803.6, -198.0, 22.22, 348.8, G], [-905.79, -244.11, 22.22, 168.8, G]]), build: gableGriffin(-1) },
  { ...B, id: 'parlament-greif-2', name: 'Winged griffin', about: 'Marble griffins with a ball in the raised paw sit on the corners of the gables.', photo: 'parlament-eckgiebel', ...put([
    [-790.91, -281.47, 15.9, 168.8], [-815.89, -155.22, 15.9, 168.8], [-896.45, -287.47, 15.9, 348.8], [-921.43, -161.22, 15.9, 348.8], [-798.67, -222.92, 22.22, 168.8, G], [-910.72, -219.19, 22.22, 348.8, G]]), build: gableGriffin(1) },
);
