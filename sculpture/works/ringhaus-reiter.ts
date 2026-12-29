import { add, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { forelock, locks, mane, steed, strap } from './equestrian.ts';
import { SIDES, TAU, bearing, chainOf, chlamys, cloth, figure, lay, type Fig, type Pose, type Side } from './ringhaus-lib.ts';
import { diadem, eagle, harness, headFrame, sword } from './ringhaus-tracht.ts';

/**
 * Three mounted rulers in high relief over the portal of the City Hall tower. The photographs at hand show them only from afar:
 * a rider on a walking horse fills each field, 4.3 m by 2.7 m; dress and attributes are freely made up.
 */
const C = 0.03;
type Kind = 'emperor' | 'knight' | 'duke';
/** m = 1: riding to the viewer's right */
function relief(s: Sculpt, kind: Kind, m: Side) {
  s.tone = 'limestone'; s.nearTris = 58000; s.farTris = 2600;
  // ground, and a scroll of foliage behind the legs
  s.piece(() => {
    s.tube(Array.from({ length: 15 }, (_, i): V3 => [-1.9 + i * 0.27, 0.05 + 0.025 * Math.sin(i * 1.7), 0.2]), 0.11, { k: 0.05, bump: { size: 0.09, amp: 0.014 } });
    for (const e of SIDES) {
      const X = (x: number) => e * x;
      s.tube(spline([[X(1.98), 0.1, 0.08], [X(1.86), 0.9, 0.09], [X(1.96), 1.7, 0.08], [X(1.8), 2.3, 0.09], [X(1.55), 2.42, 0.1], [X(1.5), 2.2, 0.1], [X(1.66), 2.16, 0.1]], 5), 0.045, { k: 0.014 });
      for (let i = 0; i < 7; i++) { const y = 0.35 + i * 0.3, q = i % 2 ? 1 : -1; for (const g of [-0.5, 0, 0.5]) s.tube([[X(1.9), y, 0.09], [X(1.9 - q * 0.12), y + 0.09 + g * 0.1, 0.13], [X(1.9 - q * 0.22), y + 0.1 + g * 0.22, 0.09]], [0.03, 0.052, 0.014], { k: 0.012 }); }
    }
  }, 0.034);
  s.at({ pos: [m * -0.1, 0.1, 0.26], ry: m * 82 }, () => s.piece(() => {
    const near: Side = m > 0 ? -1 : 1; // the side of the horse turned to the viewer
    const legs = near > 0 ? ['fl', 'fr', 'hl', 'hr'] : ['fr', 'fl', 'hr', 'hl'], x = near * 0.16;
    const h = steed(s, {
      [legs[0]]: { arm: 66, can: -20, past: -46, hoof: -60, e: [0, 0.03, 0.05] }, [legs[1]]: { on: [-x, 0, 0.42], can: 0, past: 20 }, [legs[2]]: { on: [x, 0, -0.42], can: 14, past: 26 }, [legs[3]]: { on: [-x, 0, -0.92], can: 0, past: 24 },
      girth: 1.0, neck: { a0: 88, a1: 34, len: 0.94, yaw: near * 16, w: 1.06 }, head: { nose: 72, yaw: near * 8 },
    } as unknown as Parameters<typeof steed>[1]);
    s.detail(() => {
      mane(s, h, near, 20, (t) => 0.42 - 0.1 * t, { wave: 0.03, r: 0.03, back: 0.35 }); forelock(s, h, 5, 0.2, {});
      const d = h.dock; locks(s, [add(d, [0, 0, 0.07]), add(d, [0, 0.03, -0.1]), add(d, [near * 0.03, -0.12, -0.2]), add(d, [near * 0.06, -0.5, -0.24]), add(d, [near * 0.05, -0.9, -0.14])], [0.05, 0.065, 0.095, 0.11, 0.05], 12, { wave: 0.8, w: 1.4, tip: 0.05 });
      // headstall and rein
      const H = h.H;
      for (const e of SIDES) { strap(s, [H(0.06, e * 0.06, 0.02), H(0.2, e * 0.1, -0.05), H(0.44, e * 0.055, -0.05)], 0.02); s.ring(H(0.46, e * 0.06, -0.06), 0.035, 0.009, [1, 0, 0], { k: 0.003 }); }
      strap(s, [H(0.36, -0.07, -0.03), H(0.36, 0, 0.04), H(0.36, 0.07, -0.03)], 0.018);
      strap(s, [H(0.46, near * 0.07, -0.06), h.N(0.6, near * 1.05, 0), h.N(0.3, near * 1.0, 0.4), h.B(near * 0.12, 1.86, 0.36)], 0.018);
      // breast strap with bosses
      const br: V3[] = [h.B(near * 0.27, 1.42, 0.12), h.B(near * 0.27, 1.3, 0.45), h.B(near * 0.18, 1.2, 0.74), h.B(0, 1.16, 0.86)];
      strap(s, br, 0.028); for (const p of spline(br, 3)) s.ball(p, 0.026, { k: 0.004 });
      if (kind !== 'emperor') { const cr: V3[] = [h.B(near * 0.27, 1.45, -0.25), h.B(near * 0.29, 1.34, -0.55), h.B(near * 0.2, 1.3, -0.86)]; strap(s, cr, 0.028); for (const p of spline(cr, 3)) s.ball(p, 0.026, { k: 0.004 }); }
    }, 0.02, 0.8);
    // saddle cloth
    const y1 = kind === 'emperor' ? 0.82 : 1.06;
    cloth(s, C, 1, [[h.B(near * 0.06, 1.62, 0.26), h.B(near * 0.06, 1.62, -0.1), h.B(near * 0.06, 1.62, -0.5)], [h.B(near * 0.32, 1.32, 0.3), h.B(near * 0.33, 1.3, -0.1), h.B(near * 0.32, 1.32, -0.56)], [h.B(near * 0.36, y1, 0.32), h.B(near * 0.37, y1 - 0.03, -0.1), h.B(near * 0.36, y1, -0.62)]], { folds: 5, amp: 0.022, top: 0.3, seed: 4, hem: 0.045 });
    // the rider
    const seat = h.B(0, 1.6, 0.02), L = near > 0 ? 'L' : 'R', R = near > 0 ? 'R' : 'L';
    const X = (a: number, y: number, z: number): V3 => [near * a, y, z];
    const armed = kind !== 'emperor';
    s.at({ pos: add(seat, [0, -0.9, 0]) }, () => figure(s, C, {
      pelvis: [0, 0.96, 0], footL: [0.35, 0.2, 0.22], footR: [-0.35, 0.2, 0.22], kneeL: [0.55, 0.1, 1], kneeR: [-0.55, 0.1, 1], toes: 12, level: 0.7, dress: armed ? 'trousers' : 'breeches', headScale: 1.1, hair: kind === 'duke' ? 'bob' : 'wavy', beard: kind === 'emperor' ? 'sideburns' : kind === 'knight' ? 'full' : undefined,
      head: { yaw: near * 42, pitch: 4 }, twist: near * 14, traits: { nose: 1.15, smile: 0, brow: 1 },
      [`hand${R}`]: X(-0.02, 1.16, 0.34), [`elbow${R}`]: X(-1, -0.4, -0.3), [`fist${R}`]: true,
      ...(kind === 'emperor' ? { [`hand${L}`]: X(0.36, 1.24, 0.34) } : kind === 'knight' ? { [`hand${L}`]: X(0.4, 1.3, 0.24) } : { [`hand${L}`]: X(0.42, 1.36, 0.3) }), [`elbow${L}`]: X(1, -0.5, -0.2), [`fist${L}`]: true, [`hold${L}`]: kind === 'emperor' ? [0.1, 1, 0.3] : [0, 1, 0.12],
    } as Pose, (c) => dress(c, kind, near)));
  }, C));
}
function dress(c: Fig, kind: Kind, near: Side) {
  const { s, j, T } = c, H = headFrame(c, 1.1), g = near > 0 ? j.gripL : j.gripR;
  const X = (a: number, y: number, z: number): V3 => [near * a, y, z];
  if (kind === 'emperor') {
    // coat, sash of an order, ermine-collared mantle over the croup, imperial crown, sceptre
    s.limb(T(0, 0.36, 0), T(0, 0.02, 0), 0.165, 0.17, { k: 0.03, squash: [[0, 0, 1], 0.86] });
    cloth(s, C, 1, [[T(-0.17, 0.06, 0.02), T(-0.08, 0.05, 0.14), T(0.08, 0.05, 0.14), T(0.17, 0.06, 0.02)], [T(-0.3, -0.1, 0.1), T(-0.12, -0.02, 0.24), T(0.12, -0.02, 0.24), T(0.3, -0.1, 0.1)], [T(-0.4, -0.34, 0.14), T(-0.2, -0.1, 0.34), T(0.2, -0.1, 0.34), T(0.4, -0.34, 0.14)]], { folds: 6, amp: 0.03, top: 0.4, seed: 3 });
    chlamys(c, C, near, { hem: 0.36, wide: 0.36, seed: 6, broad: true });
    s.detail(() => {
      const col = Array.from({ length: 13 }, (_, i): V3 => { const a = -2.4 + (i / 12) * 4.8; return T(Math.sin(a) * 0.17, 0.5 - 0.06 * Math.cos(a), Math.cos(a) * 0.14 - 0.01); }); s.tube(col, 0.045, { k: 0.01, bump: { size: 0.05, amp: 0.008 } });
      chainOf(s, spline([lay(c, -0.12, 0.44, 0.01), lay(c, -0.06, 0.32, 0.012), lay(c, 0, 0.27, 0.014), lay(c, 0.06, 0.32, 0.012), lay(c, 0.12, 0.44, 0.01)], 5), 0.014); s.ball(lay(c, 0, 0.23, 0.016), 0.026, { k: 0.004 });
      s.tube([add(g, [0, -0.16, -0.04]), add(g, [0, 0.36, 0.09])], 0.015, { k: 0.003 }); s.ell(add(g, [0, 0.42, 0.105]), [0.035, 0.055, 0.035], { k: 0.006 });
      // crown with its high arch between two shells
      s.ring(H(0, 0.085, -0.012), 0.098, 0.02, H.B[1], { k: 0.006 }); for (const e of SIDES) s.ell(H(e * 0.055, 0.14, -0.012), [0.05, 0.07, 0.08], { k: 0.01, basis: H.B });
      s.tube(spline([H(0, 0.1, 0.095), H(0, 0.2, 0.06), H(0, 0.235, -0.01), H(0, 0.2, -0.08), H(0, 0.1, -0.11)], 4), 0.017, { k: 0.004 }); s.ball(H(0, 0.262, -0.01), 0.022, { k: 0.004 });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.ball(H(Math.sin(a) * 0.112, 0.115, -0.012 + Math.cos(a) * 0.112), 0.02, { k: 0.004 }); }
    }, C * 0.62, 0.8);
    return;
  }
  harness(c, C, { skirt: kind === 'knight' ? 'mail' : 'ribs', hem: 0.72, pauldron: 'round', legs: 'full' });
  chlamys(c, C, near, { broad: true, hem: 0.5, wide: 0.34, seed: 9 });
  if (kind === 'knight') {
    // surcoat eagle on the breast, crown, bared sword
    s.detail(() => eagle(s, (x, y, d) => lay(c, x * 0.26, 0.3 + y * 0.28, 0.008 + d * 0.3), false, 0.9, 0.42), C * 0.45, 0.8);
    diadem(c, H, 0.085); sword(s, add(g, [0, -0.1, -0.02]), [near * 0.05, 1, -0.16], 0.98, [0, 0, 1], { w: 0.036 });
  } else {
    // ducal hat; lance with a long pennon
    s.detail(() => {
      s.ell(H(0, 0.12, -0.012), [0.098, 0.085, 0.1], { k: 0.01, basis: H.B }); s.ring(H(0, 0.078, -0.012), 0.1, 0.026, H.B[1], { k: 0.006 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([H(Math.sin(a) * 0.112, 0.09, -0.012 + Math.cos(a) * 0.112), H(Math.sin(a) * 0.125, 0.155, -0.012 + Math.cos(a) * 0.125)], [0.026, 0.008], { k: 0.005 }); } s.ball(H(0, 0.215, -0.012), 0.022, { k: 0.004 });
      s.tube([add(g, [0, -0.62, -0.07]), add(g, [0, 0.62, 0.07])], 0.017, { k: 0.003 }); s.tube([add(g, [0, 0.62, 0.07]), add(g, [0, 0.76, 0.085])], [0.03, 0.006], { k: 0.004 });
    }, C * 0.62, 0.8);
    cloth(s, C, 1, [[add(g, [0, 0.58, 0.06]), add(g, [0, 0.44, 0.05]), add(g, [0, 0.3, 0.03])], [add(g, X(0.05, 0.6, 0.26)), add(g, X(0.02, 0.45, 0.26)), add(g, X(0.05, 0.31, 0.26))], [add(g, X(0.0, 0.52, 0.55)), add(g, X(0.04, 0.4, 0.53)), add(g, X(0.0, 0.3, 0.51))], [add(g, X(0.05, 0.56, 0.84)), add(g, X(0.0, 0.42, 0.72)), add(g, X(0.05, 0.3, 0.82))]], { folds: 4, amp: 0.03, top: 0.3, seed: 5, hem: 0.03, clear: 0.01 });
  }
}
const base = { place: 'Rathaus, tower', artist: 'unknown', year: 'about 1882', wall: 'context-1190', fixed: true, photo: 'rathaus-figuren', about: 'High relief over an arch at the foot of the City Hall tower.' };
export default works(
  { ...base, id: 'rathaus-reiter-1', name: 'Mounted emperor', x: -866.55, z: -512.77, y: 10.7, facing: bearing(78.9), build: (s: Sculpt) => relief(s, 'emperor', 1) },
  { ...base, id: 'rathaus-reiter-2', name: 'Mounted ruler in armour', x: -870.18, z: -518.17, y: 10.7, facing: bearing(168.9), build: (s: Sculpt) => relief(s, 'knight', 1) },
  { ...base, id: 'rathaus-reiter-3', name: 'Mounted duke with pennon', x: -871.95, z: -509.14, y: 10.7, facing: bearing(348.9), build: (s: Sculpt) => relief(s, 'duke', -1) },
);
