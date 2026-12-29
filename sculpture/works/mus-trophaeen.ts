import type { Work } from '../lib/work.ts';
import { add, cloth, crisp, folds, garland, lames, mul, norm, RING, shield, spearhead, spots, strand, sub, SIDES, TAU, type Sculpt, type Side, type V3 } from './mus-lib.ts';

/** Trophies of arms on the posts of the roof parapet of the palace of Archduke Wilhelm, after the photographs in reference/landmarks/parkring: an empty armour with its helmet, lances and colours behind it, a shield at its foot. */
interface Trophy { visor: 'shut' | 'open' | 'plume'; shield: 'oval' | 'heater'; flags: Side[]; charge: 'cross' | 'eagle' | 'lion'; seed: number; swag: boolean }
const trophy = (o: Trophy) => (s: Sculpt) => {
  s.tone = RING; s.nearTris = 14000; s.farTris = 420;
  const C = 0.024, sd = o.seed, ring = (y: number, rx: number, rz: number, n = 33, z = 0): V3[] => Array.from({ length: n }, (_, i): V3 => { const a = (i / (n - 1)) * TAU; return [Math.sin(a) * rx, y, Math.cos(a) * rz + z]; });
  s.stack([{ w: 0.72, d: 0.56, h: 0.07 }], 0);
  s.piece(() => {
    // stump under the armour, hidden by cloth
    s.tube([[0, 0.24, -0.02], [0, 0.4, -0.02], [0, 0.6, 0]], [0.18, 0.17, 0.15], { k: 0.03 });
    // breast and back plate, keel, rolled edges
    s.ell([0, 1.0, 0.01], [0.235, 0.27, 0.2], { k: 0.02 }); s.limb([0, 0.92, 0], [0, 0.73, 0], 0.2, 0.165, { k: 0.03, squash: [[0, 0, 1], 0.86] });
    s.tube([[0, 1.2, 0.15], [0, 1.08, 0.206], [0, 0.95, 0.218], [0, 0.8, 0.17]], [0.012, 0.02, 0.022, 0.012], { k: 0.03 });
    s.detail(() => {
      for (const [y, r, t] of [[0.755, 0.178, 0.018], [0.725, 0.188, 0.022], [0.69, 0.194, 0.014]]) s.tube(ring(y, r, r * 0.88), t, { k: 0.005 });
      s.slab([0, 0.727, 0.178], [0.07, 0.055, 0.02], 0.008, { k: 0.003 }); s.tube([[0.04, 0.72, 0.185], [0.075, 0.65, 0.195], [0.08, 0.58, 0.21]], [0.014, 0.016, 0.018], { k: 0.005, squash: [[0, 0, 1], 0.5] });
      for (const e of SIDES) strand(s, [[e * 0.095, 1.215, 0.115], [e * 0.135, 1.13, 0.165], [e * 0.165, 1.0, 0.156], [e * 0.17, 0.9, 0.142]], 0.017, { k: 0.008 });
      if (o.charge === 'cross') { s.tube([[0.0, 1.13, 0.2], [0, 0.93, 0.236]], [0.022, 0.026], { k: 0.004 }); s.tube([[-0.075, 1.06, 0.195], [0, 1.06, 0.216], [0.075, 1.06, 0.195]], 0.022, { k: 0.004 }); }
      // two rows of tassets
      for (const [y0, y1, r0, r1, n, z] of [[0.7, 0.49, 0.2, 0.275, 13, 0], [0.7, 0.58, 0.205, 0.255, 15, 0.012]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + z * 20, d: V3 = [Math.sin(a), 0, Math.cos(a) * 0.88], p = (t: number): V3 => { const r = r0 + (r1 - r0) * t; return [d[0] * r, y0 + (y1 - y0) * t, d[2] * r]; }; s.tube([p(0), p(0.5), p(1)], [0.035, 0.044, 0.04], { k: 0.004, squash: [norm(d), 0.45] }); }
      lames(s, [0, 1.32, 0], [0, 1.22, 0.01], 0.09, 0.13, 3);
      for (const e of SIDES) {
        // pauldron, lames and the dark opening of the sleeve
        s.ell([e * 0.245, 1.12, 0], [0.115, 0.105, 0.12], { k: 0.01 }); strand(s, [[e * 0.17, 1.19, 0.08], [e * 0.25, 1.22, 0.03], [e * 0.26, 1.2, -0.06]], 0.013, { k: 0.006 });
        const n = norm([e * 0.28, -1, 0.06] as V3), q = (t: number): V3 => add([e * 0.262, 1.09, 0.0], mul(n, t)); s.tube([q(0), q(0.13)], [0.104, 0.088], { k: 0.01 }); for (let i = 0; i < 4; i++) s.ring(q(0.02 + i * 0.045), 0.101 - i * 0.006, 0.0165, n, { k: 0.004 }); s.drum(q(0.16), q(0.4), 0.13, { k: 0.004, cut: true }); s.ring(q(0.158), 0.084, 0.015, n, { k: 0.004 }); s.limb(q(0.13), q(0.3), 0.062, 0.062, { k: 0.004, cut: true });
      }
    }, 0.018, 0.8);
  }, C);
  // helmet
  s.piece(() => {
    const y = 1.45;
    s.ell([0, y, 0], [0.115, 0.135, 0.135], { k: 0.01 }); s.limb([0, y - 0.05, 0.0], [0, y - 0.12, 0.0], 0.108, 0.095, { k: 0.012 });
    s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = -1.0 + (i / 12) * 2.6; return [0, y + Math.cos(a) * 0.14, -Math.sin(a) * 0.142]; }), 0.018, { k: 0.008, squash: [[1, 0, 0], 0.7] });
    s.ring([0, y - 0.135, 0], 0.105, 0.016, [0, 1, 0], { k: 0.005 });
    if (o.visor === 'open') { s.ell([0, y - 0.03, 0.13], [0.07, 0.065, 0.09], { k: 0.006, cut: true }); s.tube([[-0.105, y + 0.02, 0.06], [-0.07, y + 0.08, 0.14], [0, y + 0.1, 0.175], [0.07, y + 0.08, 0.14], [0.105, y + 0.02, 0.06]], [0.02, 0.034, 0.038, 0.034, 0.02], { k: 0.006 }); s.tube([[-0.095, y - 0.07, 0.07], [0, y - 0.085, 0.135], [0.095, y - 0.07, 0.07]], 0.026, { k: 0.008 }); }
    else { s.tube([[0, y + 0.03, 0.1], [0, y - 0.03, 0.155], [0, y - 0.1, 0.115]], [0.075, 0.06, 0.055], { k: 0.03 }); for (const e of SIDES) { s.slab([e * 0.05, y + 0.035, 0.145], [0.07, 0.014, 0.08], 0.004, { k: 0.003, ry: e * 24, cut: true }); for (let i = 0; i < 4; i++) s.slab([e * (0.03 + i * 0.012), y - 0.045 - i * 0.016, 0.19 - i * 0.012], [0.03, 0.009, 0.07], 0.002, { k: 0.002, ry: e * 30, cut: true }); s.drum([e * 0.105, y + 0.02, 0.02], [e * 0.128, y + 0.02, 0.02], 0.028, { k: 0.004 }); } }
    if (o.visor === 'plume') for (let i = 0; i < 4; i++) strand(s, [[0, y + 0.13, -0.05 - i * 0.02], [(i % 2 ? 1 : -1) * 0.02, y + 0.23 - i * 0.02, -0.08 - i * 0.02], [(i % 2 ? 1 : -1) * 0.035, y + 0.19 - i * 0.04, -0.17 - i * 0.015], [0.0, y + 0.05 - i * 0.05, -0.2]], [0.02, 0.036, 0.036, 0.012], { k: 0.008, bump: { size: 0.03, amp: 0.005, long: 1.6 } });
  }, 0.016);
  // lances and colours
  for (const e of o.flags) {
    const foot = (i: number): V3 => [e * (0.1 + i * 0.035), 0.1, -0.16 - (i % 2) * 0.05], tip = (i: number): V3 => [e * (0.3 + i * 0.085), 1.74 - i * 0.07 - (i === 1 ? 0.12 : 0), -0.17 - (i % 2) * 0.03];
    s.piece(() => { for (let i = 0; i < 3; i++) { const a = foot(i), b = tip(i), d = norm(sub(b, a)); s.tube([a, add(b, mul(d, -0.12))], 0.02, { k: 0.004 }); if (i === 1) { s.tube([add(b, mul(d, -0.16)), add(b, mul(d, -0.02)), add(b, mul(d, 0.08))], [0.024, 0.055, 0.008], { k: 0.004, squash: [[0, 0, 1], 0.5] }); strand(s, [add(b, mul(d, -0.14)), add(b, [e * 0.07, -0.12, 0]), add(b, [e * 0.1, -0.02, 0])], [0.02, 0.026, 0.008], { k: 0.005 }); } else spearhead(s, add(b, mul(d, 0.06)), d, 0.2); } }, 0.02);
    // the cloth hangs round the shafts and out over the hip
    s.piece(() => { const p = (t: number, i: number): V3 => { const a = foot(i), b = tip(i); return add(a, mul(sub(b, a), t)); };
      cloth(s, C, 1, [[p(0.9, 0), p(0.76, 0), p(0.6, 0), p(0.45, 0)], [add(p(0.88, 2), [e * 0.03, -0.02, 0.06]), add(p(0.72, 2), [e * 0.05, 0, 0.06]), add(p(0.56, 2), [e * 0.05, 0, 0.07]), add(p(0.4, 2), [e * 0.05, 0, 0.06])], [add(p(0.72, 2), [e * 0.1, -0.05, 0.03]), add(p(0.55, 2), [e * 0.13, -0.05, 0.08]), add(p(0.38, 2), [e * 0.14, -0.05, 0.05]), add(p(0.22, 2), [e * 0.14, -0.05, 0.04])], [add(p(0.5, 2), [e * 0.1, -0.1, 0.04]), add(p(0.34, 2), [e * 0.14, -0.1, 0.05]), add(p(0.2, 2), [e * 0.15, -0.08, 0.02]), add(p(0.07, 2), [e * 0.15, -0.04, 0.04])]], { folds: 6, amp: 0.05, top: 0.6, seed: sd + (e > 0 ? 3 : 0), hem: 0.04, clear: false });
    }, 0.022);
  }
  // cloth slung before the skirts and lying on the plinth
  s.piece(() => {
    if (o.swag) {
      const rows = [0, 0.33, 0.67, 1].map((u): V3[] => [[-0.29, 0.6 - 0.1 * u, 0.02], [-0.2, 0.5 - 0.16 * u, 0.2 + 0.02 * u], [0, 0.42 - 0.24 * u, 0.27 + 0.02 * u], [0.2, 0.5 - 0.16 * u, 0.2 + 0.02 * u], [0.29, 0.6 - 0.1 * u, 0.02]]);
      cloth(s, C, 1, [0, 1, 2, 3, 4].map((k) => rows.map((r) => r[k])), { folds: 5, amp: 0.055, top: 0.9, seed: sd, fall: 0, hem: 0, clear: 0.01 });
      for (const e of SIDES) cloth(s, C, 1, [[[e * 0.24, 0.62, 0.1], [e * 0.29, 0.64, 0.04], [e * 0.3, 0.62, -0.04]], [[e * 0.24, 0.38, 0.14], [e * 0.31, 0.36, 0.06], [e * 0.31, 0.38, -0.05]], [[e * 0.23, 0.12, 0.17], [e * 0.31, 0.08, 0.08], [e * 0.31, 0.14, -0.05]]], { folds: 4, amp: 0.045, top: 0.7, seed: sd + e, hem: 0.05, clear: false });
    }
    cloth(s, C, 1, [[[-0.27, 0.52, 0.03], [-0.17, 0.5, 0.18], [0, 0.49, 0.23], [0.17, 0.5, 0.18], [0.27, 0.52, 0.03]], [[-0.28, 0.3, 0.03], [-0.19, 0.3, 0.2], [0, 0.3, 0.25], [0.19, 0.3, 0.2], [0.28, 0.3, 0.03]], [[-0.31, 0.08, 0.03], [-0.21, 0.08, 0.22], [0, 0.08, 0.26], [0.21, 0.08, 0.22], [0.31, 0.08, 0.03]]], { folds: 11, amp: 0.05, top: 0.3, seed: sd, hem: 0.03, clear: 0.01 });
    // greaves lying at the foot, a gauntlet
    strand(s, [[-0.3, 0.12, 0.2], [-0.16, 0.12, 0.25], [-0.03, 0.11, 0.23]], [0.05, 0.062, 0.045], { k: 0.01 }); s.ring([-0.17, 0.12, 0.25], 0.058, 0.012, [1, 0, 0.2], { k: 0.005 }); s.ring([-0.29, 0.12, 0.2], 0.05, 0.012, [1, 0, 0.2], { k: 0.005 });
  }, C);
  s.piece(() => shield(s, C, o.shield === 'oval' ? [0.21, 0.33, 0.24] : [0.13, 0.36, 0.29], [0.35, 0.16, 1], [-0.12, 1, -0.16], o.shield === 'oval' ? 0.36 : 0.36, o.shield === 'oval' ? 0.52 : 0.58, o.charge, o.shield), 0.022);
};
void crisp; void folds; void garland;
const W = 55.7, y = 25.8, base = { place: 'Palais Erzherzog Wilhelm (Deutschmeister palace), roof parapet', artist: 'not established', year: 'about 1867', photo: 'palais-wilhelm-trophaeen', wall: 'context-2524', fixed: true }, about = 'Trophy of arms: an empty armour with lances, colours and a shield.';
export default [
  { ...base, id: 'mus-trophaee-oval', name: 'Trophy with an oval shield', about, ...spots([[659.13, 3.49, y, W], [666.06 + 2.31, -10.05, y, W]]), build: trophy({ visor: 'shut', shield: 'oval', flags: [-1], charge: 'eagle', seed: 3, swag: true }) },
  { ...base, id: 'mus-trophaee-helmbusch', name: 'Trophy with a plumed helmet', about, ...spots([[661.44, 0.1, y, W], [670.68, -13.44, y, W]]), build: trophy({ visor: 'plume', shield: 'oval', flags: [-1], charge: 'lion', seed: 6, swag: true }) },
  { ...base, id: 'mus-trophaee-schild', name: 'Trophy with the shield of the order', about, ...spots([[663.75, -3.28, y, W], [666.06, -6.67, y, W]]), build: trophy({ visor: 'open', shield: 'heater', flags: [-1], charge: 'cross', seed: 5, swag: false }) },
  { ...base, id: 'mus-trophaee-fahnen', name: 'Trophy with colours on both sides', about, ...spots([[657.09, 2.47, y, -34.3], [668.99, -14.97, y, 145.7]]), build: trophy({ visor: 'shut', shield: 'oval', flags: [-1, 1], charge: 'cross', seed: 8, swag: true }) },
] as Work[];
