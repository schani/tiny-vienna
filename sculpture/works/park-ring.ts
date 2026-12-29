import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, TAU, arc, buttons, coat, crease, ctxOf, fruits, man, mass, necktie, pose, rock, saw, say, shawl, shoe, sleeve, trousers, veil, type Ctx, type Pose, type V2 } from './park-lib.ts';
import { beard } from './park-stadtpark-b.ts';

/** Monuments along the Ring. */
const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
void lerp; void mul; void norm; void TAU;

// ------------------------------------------------------------------ Lueger
/** men in high relief on a cylinder of radius R: x along the wall, z out of it */
function frieze(s: Sculpt, R: number, men: Pose[], more: () => void) {
  const dz = (x: number) => Math.sqrt(R * R - x * x) - R, B = (p?: V3): V3 | undefined => p && [p[0], p[1], p[2] + 0.075 + dz(p[0])];
  s.at({ pos: [0, 0, R] }, () => {
    for (const m of men) pose(s, { muscle: 1.5, hair: 'short', k: 0.9, cell: 0.0225, toes: 10, ...m, p: B(m.p)!, handL: B(m.handL), handR: B(m.handR), footL: B(m.footL), footR: B(m.footR) } as Pose, (q) => {
      if (m.dress) return;
      const c = ctxOf(s, q); trousers(c, { r: 0.08, amp: 0.012, hem: 0.066 });
      s.detail(() => drape(s, [arc(c, 0.07, 0.146, 0.12), arc(c, 0.03, 0.153, 0.13), arc(c, -0.03, 0.146, 0.13)], { closed: true, folds: 5, amp: 0.01, thick: 0.03, seed: 2 }), 0.024, 0.8);
    });
    more();
  });
}
function lueger(s: Sculpt) {
  const m = '#eeeae1', w = '#e2dbcc', st = '#cfc6b8', v = '#4f8f82', gold = '#cda547';
  s.nearTris = 45000; s.farTris = 5000;
  const R = 2.12;
  for (const [i, r] of [5.2, 4.72, 4.24].entries()) s.lathe([[r, i * 0.16 - 0.1], [r, i * 0.16 + 0.14], [r - 0.02, i * 0.16 + 0.16], [0, i * 0.16 + 0.16]], st, 96);
  s.lathe([[2.56, 0.48], [2.56, 1.2], [2.53, 1.26], [2.47, 1.29], [0, 1.29]], m, 96);
  // drum: sunk ground of the reliefs, thick rounded blocks between them, rounded rim above
  s.lathe([[R, 1.29], [R, 2.72], [2.2, 2.74], [2.2, 2.86], [2.17, 2.92], [2.1, 2.95], [0, 2.95]], m, 96);
  for (let q = 0; q < 4; q++) for (let i = 0; i < 6; i++) {
    const a = (q * 90 + 31 + (i * 28) / 6) * D2R, b = (q * 90 + 31 + ((i + 1) * 28) / 6) * D2R, seg = (r0: number, r1: number): V2[] => [[Math.sin(a) * r0, Math.cos(a) * r0], [Math.sin(b) * r0, Math.cos(b) * r0], [Math.sin(b) * r1, Math.cos(b) * r1], [Math.sin(a) * r1, Math.cos(a) * r1]];
    s.frustum(seg(2.0, 2.3), seg(2.0, 2.3), 1.29, 2.66, m); s.frustum(seg(2.0, 2.3), seg(2.0, 2.26), 2.66, 2.72, m); s.frustum(seg(2.0, 2.26), seg(2.0, 2.2), 2.72, 2.75, m);
  }
  const oct = (h: number, c: number): V2[] => [[-h + c, h], [h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h], [-h, -h + c], [-h, h - c]].map(([x, z]): V2 => [x, z]);
  s.frustum(oct(1.62, 0.66), oct(1.62, 0.66), 2.95, 3.46, m); s.frustum(oct(1.62, 0.66), oct(1.57, 0.65), 3.46, 3.52, m);
  s.at({ pos: [0, 0, 1.622] }, () => say(s, 'LUEGER', [0, 3.24, 0], 0.27, 1.42, gold, { face: 'roman', track: 0.12 }));
  s.frustum(oct(1.12, 0.46), oct(1.07, 0.44), 3.52, 6.5, w); s.frustum(oct(1.07, 0.44), oct(0.98, 0.4), 6.5, 6.6, w); s.frustum(oct(0.86, 0.34), oct(0.84, 0.33), 6.6, 6.76, w);
  // the mayor
  s.tone = v;
  s.lathe([[0.74, 6.76], [0.74, 6.86], [0.7, 6.89], [0, 6.89]], v, 48);
  s.at({ pos: [0, 6.89, 0] }, () => man(s, 2.25, { ...STAND, lean: -2, twist: 3, girth: 0.98, headScale: 1.05, head: { yaw: 5, pitch: 0 }, age: 0.45, traits: { nose: 1.05, hook: 0.05, jaw: 1.02, brow: 1.05, eyes: 1.0, long: 1.02 } as never,
    footL: [0.14, 0.075, 0.1], kneeL: [0.25, 0, 1], footR: [-0.13, 0.075, 0.0], kneeR: [-0.2, 0, 1], toes: 14,
    handR: [-0.01, 1.35, 0.2], elbowR: [-1, -0.45, 0.05], palmR: { palm: [0, -0.15, -1], dir: [0.95, 0.35, 0], curl: 0.2, spread: 0.3 }, handL: [0.13, 1.25, 0.215], elbowL: [1, -0.5, 0.05], palmL: { palm: [0, -0.15, -1], dir: [-0.8, 0.55, 0], curl: 0.2, spread: 0.3 } }, (c) => {
    trousers(c, { r: 0.072, amp: 0.011, hem: 0.062 });
    for (const q of SIDES) { shoe(c, q, { toe: 14 }); sleeve(c, q, 0.055, { amp: 0.017, folds: 6, end: 1.9 }); }
    const G = coat(c, { w: 0.186, waist: 0.17, front: [32, 14, 0.5, 4], hem: 0.52, flare: 0.225, folds: 7, amp: 0.02, seed: 6 });
    c.p(() => {
      shawl(c, G, { r0: 0.8, r1: 3.9, w: 0.09, notch: 0.36, t: 0.022 }); necktie(c, 'bow');
      buttons(c, 0.045, 0.26, 0.04, 0.0, 3, 0.013); crease(c, [[0.012, 0.28], [0.012, 0.1], [0.012, -0.05]], 0.007, { k: 0.004 });
      for (const [y, r] of [[0.2, 0.012], [0.14, 0.012], [0.08, 0.01]]) crease(c, [[-0.16, y + 0.035], [-0.09, y + 0.008], [-0.02, y + 0.012]], r);
    });
    c.f(() => { mass(c, { brow: 0.62, temple: 0.72, thick: (t, u) => 0.007 + 0.014 * Math.max(0, Math.cos((t - 66) * D2R)) ** 3 + 0.003 * Math.abs(u), strands: 15, fine: 0.002, locks: 6, deep: 0.006, sweep: 0.2, wave: 0.5, nape: -0.85, burns: -0.5, edge: 0.15 }); beard(c, { long: 0.03, wide: 1.05 }); });
  }));
}

/** the four reliefs of the drum */
function luegerFrieze(s: Sculpt) {
  const m = '#eeeae1', R = 2.12;
  s.nearTris = 90000; s.farTris = 4500;
  // front relief: a tree is planted for the belt of woods and meadows
  s.tone = m;
  s.at({ pos: [0, 1.3, 0] }, () => {
    frieze(s, R, [
      { p: [-0.85, 0.82, 0.02], front: [0.65, 0, 0.75], look: [0.8, -0.35, 0.5], locks: undefined, handR: [-0.97, 0.76, 0.16], handL: [-0.86, 0.74, 0.2], elbowL: [0.6, -0.6, 0.4], elbowR: [-0.5, -0.4, 0.3], footL: [-0.72, 0.1, 0.06], footR: [-0.98, 0.1, 0.0], beard: 'short' } as Pose,
      { p: [-0.08, 0.76, 0.06], up: [-0.62, 0.72, 0.25], front: [-0.45, -0.55, 0.6], look: [-0.2, -0.85, 0.5], handR: [-0.32, 0.45, 0.3], handL: [0.12, 0.8, 0.28], elbowR: [-0.8, 0, 0.4], elbowL: [0.4, 0.5, 0.6], footL: [0.12, 0.1, 0.1], footR: [-0.4, 0.12, 0.04], kneeL: [0, 0.2, 1], kneeR: [-0.7, 0.2, 0.6] },
      { p: [-0.02, 0.84, -0.12], front: [0.25, 0, 1], look: [0.1, -0.35, 1], handL: [0.2, 1.28, 0.1], elbowL: [0.7, -0.5, 0.3], handR: [-0.2, 0.9, 0.0], footL: [0.1, 0.1, -0.08], footR: [-0.12, 0.1, -0.1], beard: 'short' } as Pose,
      { p: [0.66, 0.3, 0.06], up: [-0.2, 0.95, 0.12], front: [-0.8, 0.1, 0.6], look: [-0.7, 0.55, 0.4], handR: [0.24, 0.5, 0.2], handL: [0.26, 0.36, 0.24], elbowL: [0.2, -0.6, 0.8], elbowR: [-0.2, -1, 0], footL: [0.9, 0.1, 0.12], footR: [0.42, 0.1, 0.1], kneeL: [-0.6, -0.8, 0.5], kneeR: [-0.4, 0.9, 0.3] },
      { p: [0.86, 0.84, 0.0], front: [-0.7, 0, 0.35], look: [-1, 0.1, 0.2], handR: [0.4, 1.36, 0.14], handL: [0.5, 1.28, 0.2], elbowR: [0, -0.8, 0.2], elbowL: [0.3, -0.7, 0.7], footL: [0.92, 0.1, 0.05], footR: [0.8, 0.1, -0.02] },
    ], () => {
      s.piece(() => {
        s.tube([[0.2, 0.05, 0.1], [0.19, 0.6, 0.12], [0.21, 1.1, 0.1], [0.24, 1.4, 0.06]], [0.045, 0.028, 0.024, 0.016], { k: 0.01 });
        for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.35, y = 1.1 + (i % 3) * 0.13; s.tube([[0.21, y, 0.08], [0.21 + 0.09 * Math.cos(a), y + 0.09, 0.1], [0.21 + 0.2 * Math.cos(a), y + 0.1 + 0.08 * Math.sin(a), 0.07]], [0.01, 0.03, 0.006], { k: 0.008 }); }
        // sapling with its roots on the shoulder of the man at the left; spade; ground
        s.tube([[-0.99, 0.7, 0.05], [-1.0, 1.1, 0.0], [-1.0, 1.35, -0.06]], [0.05, 0.03, 0.04], { k: 0.02 });
        for (let i = 0; i < 12; i++) s.ball([-1.02 + 0.09 * Math.sin(i * 2.4), 1.42 + 0.1 * Math.cos(i * 1.7), -0.1 + 0.03 * Math.sin(i)], 0.05, { k: 0.02 });
        s.ell([-0.96, 0.62, 0.06], [0.09, 0.12, 0.08], { k: 0.03 });
        s.limb([0.12, 0.82, 0.3], [-0.42, 0.34, 0.28], 0.018, 0.018, { k: 0.005 }); s.slab([-0.52, 0.22, 0.24], [0.2, 0.3, 0.03], 0.01, { k: 0.01, rz: -46 });
        for (let i = 0; i < 9; i++) s.ell([-0.95 + i * 0.24, 0.04, Math.sqrt(R * R - (-0.95 + i * 0.24) ** 2) - R + 0.06], [0.2, 0.07 + 0.03 * Math.sin(i * 2), 0.14], { k: 0.04 });
      }, 0.024);
    });
    // to the right: masons, one with a tub on the head, two bent under a stone
    s.at({ ry: 90 }, () => frieze(s, R, [
      { p: [-0.84, 0.84, 0.04], front: [0.35, 0, 1], look: [0.75, -0.12, 0.7], handR: [-1.0, 1.52, 0.02], handL: [-0.66, 1.52, 0.08], elbowR: [-1, 0.2, 0.2], elbowL: [1, 0.2, 0.3], footL: [-0.76, 0.1, 0.08], footR: [-0.94, 0.1, 0.02] },
      { p: [-0.34, 0.84, -0.14], front: [0.1, 0, 1], look: [0.35, -0.12, 1], handR: [-0.3, 1.14, 0.12], elbowR: [-0.8, -0.8, 0.4], handL: [-0.12, 0.9, 0], footL: [-0.24, 0.1, -0.1], footR: [-0.44, 0.1, -0.1], beard: 'short' } as Pose,
      { p: [-0.12, 0.7, 0.08], up: [0.62, 0.78, 0.12], front: [0.55, -0.6, -0.7], look: [0.6, -0.7, 0.2], handL: [0.4, 0.62, 0.14], handR: [0.42, 0.72, 0.22], elbowR: [0.2, -0.6, 0.9], footL: [-0.3, 0.12, 0.0], footR: [0.12, 0.1, 0.14], kneeR: [0.8, 0.3, 0.3], kneeL: [0.6, 0.3, 0] },
      { p: [0.36, 0.6, 0.1], up: [0.2, 0.95, 0.12], front: [0.3, -0.25, -0.9], look: [-0.5, -0.5, -0.4], handL: [0.1, 0.72, 0.18], handR: [0.62, 0.62, 0.2], elbowL: [-0.8, 0, 0.8], elbowR: [0.9, 0, 0.5], footL: [0.2, 0.1, 0.1], footR: [0.54, 0.1, 0.12], kneeL: [-0.4, 0.4, -0.3], kneeR: [0.6, 0.4, -0.3] },
      { p: [0.88, 0.8, 0.0], front: [-0.45, 0, 1], look: [-0.7, -0.1, 0.8], handR: [0.68, 0.98, 0.16], handL: [0.86, 1.0, 0.2], elbowL: [0.9, -0.5, 0.3], elbowR: [-0.3, -0.9, 0.2], footL: [0.96, 0.1, 0.03], footR: [0.8, 0.1, 0.04] },
    ], () => {
      s.at({ pos: [-0.84, 1.6, 0] }, () => { s.drum([0, -0.03, 0.02], [0, 0.13, 0.02], 0.155, { k: 0.01, m }); });
      s.piece(() => { s.slab([-0.2, 0.52, 0.0], [0.8, 0.86, 0.12], 0.01, { k: 0.01 }); for (let i = 1; i < 7; i++) s.slab([-0.2, 0.1 + i * 0.125, 0.06], [0.82, 0.012, 0.02], 0.002, { cut: true, k: 0.002 });
        s.slab([0.74, 0.62, 0.14], [0.34, 0.62, 0.12], 0.02, { k: 0.012, rz: -14 }); s.slab([0.2, 1.36, -0.12], [0.42, 0.3, 0.12], 0.01, { k: 0.01 }); s.drum([0.34, 1.4, -0.1], [0.34, 1.62, -0.1], 0.08, { k: 0.008 }); s.ball([0.08, 1.5, -0.04], 0.095, { k: 0.02 });
        for (let i = 0; i < 9; i++) s.ell([-0.95 + i * 0.24, 0.03, Math.sqrt(R * R - (-0.95 + i * 0.24) ** 2) - R + 0.06], [0.2, 0.06, 0.13], { k: 0.04 }); }, 0.024);
    }));
    // no photographs of the other two: pipe layers and the old and their nurse
    s.at({ ry: -90 }, () => frieze(s, R, [
      { p: [-0.7, 0.78, 0.02], up: [0.3, 0.95, 0.1], front: [0.8, -0.2, 0.5], look: [0.8, -0.5, 0.4], handR: [-0.28, 0.82, 0.24], handL: [-0.24, 0.9, 0.06], elbowR: [0, -0.8, 0.6], elbowL: [0, -1, 0], footL: [-0.44, 0.1, 0.02], footR: [-0.92, 0.1, 0.1], kneeL: [1, 0.2, 0.3] },
      { p: [0.05, 0.84, -0.12], front: [0, 0, 1], look: [-0.3, -0.3, 1], handR: [-0.2, 1.1, 0.06], handL: [0.26, 1.14, 0.06], footL: [0.14, 0.1, -0.08], footR: [-0.08, 0.1, -0.08], beard: 'short' } as Pose,
      { p: [0.72, 0.78, 0.02], up: [-0.3, 0.95, 0.1], front: [-0.8, -0.2, 0.5], look: [-0.8, -0.5, 0.4], handL: [0.3, 0.82, 0.24], handR: [0.26, 0.9, 0.06], elbowL: [0, -0.8, 0.6], elbowR: [0, -1, 0], footR: [0.46, 0.1, 0.02], footL: [0.94, 0.1, 0.1], kneeR: [-1, 0.2, 0.3] },
    ], () => s.piece(() => { s.drum([-0.9, 0.62, 0.14], [0.9, 0.62, 0.14], 0.15, { k: 0.01 }); for (const x of [-0.45, 0.45]) s.ring([x, 0.62, 0.14], 0.15, 0.03, [1, 0, 0], { k: 0.008 }); for (let i = 0; i < 9; i++) s.ell([-0.95 + i * 0.24, 0.03, Math.sqrt(R * R - (-0.95 + i * 0.24) ** 2) - R + 0.06], [0.2, 0.06, 0.13], { k: 0.04 }); }, 0.026)));
    s.at({ ry: 180 }, () => frieze(s, R, [
      { p: [-0.62, 0.56, 0.04], up: [0.1, 1, 0.05], front: [0.6, 0, 0.8], look: [0.7, -0.3, 0.6], handR: [-0.4, 0.78, 0.26], handL: [-0.3, 0.8, 0.2], footL: [-0.28, 0.1, 0.16], footR: [-0.46, 0.1, 0.2], kneeL: [0.6, 0.6, 0.6], kneeR: [0.6, 0.6, 0.6], beard: 'long', age: 0.9, muscle: 0.3 } as Pose,
      { p: [0.06, 0.84, 0.0], front: [-0.4, 0, 0.9], look: [-0.7, -0.4, 0.6], female: true, hair: 'bun', muscle: 0, dress: 'gown', handR: [-0.3, 1.05, 0.16], handL: [0.1, 1.0, 0.18], footL: [0.12, 0.1, 0.0], footR: [-0.04, 0.1, 0.04] } as Pose,
      { p: [0.66, 0.8, 0.02], up: [-0.12, 1, 0.08], front: [-0.6, 0, 0.8], look: [-0.7, -0.4, 0.5], handR: [0.4, 0.86, 0.22], handL: [0.44, 0.92, 0.22], footL: [0.72, 0.1, 0.02], footR: [0.56, 0.1, 0.06], beard: 'long', age: 0.9, muscle: 0.3 } as Pose,
    ], () => s.piece(() => { s.slab([-0.66, 0.24, 0.0], [0.4, 0.5, 0.3], 0.02, { k: 0.01 }); s.limb([0.4, 0.98, 0.24], [0.34, 0.06, 0.18], 0.016, 0.014, { k: 0.004 }); for (let i = 0; i < 9; i++) s.ell([-0.95 + i * 0.24, 0.03, Math.sqrt(R * R - (-0.95 + i * 0.24) ** 2) - R + 0.06], [0.2, 0.06, 0.13], { k: 0.04 }); }, 0.026)));
  });
}
/** the four stone figures at the corners of the pedestal */
function luegerMen(s: Sculpt) {
  const m = '#eeeae1';
  s.nearTris = 115000; s.farTris = 6000; s.tone = m;
  const Y = 3.52, K = 1.6;
  // roughly hewn block behind each of the four figures
  s.piece(() => { for (const q of SIDES) for (const e of SIDES) s.shape((x, y, z) => { const d = Math.max(Math.hypot(x - q * 0.86, z - e * 0.86) - 0.17, y - Y - 2.2, Y - 0.02 - y); return (d + 0.012 * Math.sin(x * 31 + y * 17) * Math.sin(y * 41 + z * 27)) * 0.8; }, [q * 0.86, Y + 1.15, e * 0.86], 1.25, { m, k: 0.02 }); }, 0.06);
  const bare: HumanOpt = { ...STAND, dress: 'nude', muscle: 1.35, girth: 1.06, headScale: 1.04 };
  const belt = (c: Parameters<typeof trousers>[0]) => { s.detail(() => drape(s, [arc(c, 0.07, 0.15, 0.122), arc(c, 0.03, 0.156, 0.13), arc(c, -0.03, 0.15, 0.132)], { closed: true, folds: 6, amp: 0.006, thick: 0.026, seed: 2 }), 0.028, 0.8); };
  // gas worker, hands crossed on the shaft of his hammer
  s.at({ pos: [-1.0, Y, 1.0], ry: -4 }, () => man(s, K, { ...bare, side: 1, head: { yaw: 4, pitch: 2 }, hair: 'cropped', age: 0.35, traits: { jaw: 1.12, chin: 1.05, brow: 1.1, lips: 0.92 } as never,
    footL: [0.2, 0.07, 0.16], kneeL: [0.2, 0, 1], footR: [-0.14, 0.07, -0.1], kneeR: [-0.2, 0, 1], toes: 16, handR: [-0.15, 1.27, 0.24], elbowR: [-1, -0.5, 0], palmR: { palm: [0.1, -1, 0.1], dir: [0.75, -0.25, 0.4], curl: 0.6 }, handL: [-0.06, 1.3, 0.255], elbowL: [1, -0.7, 0.1], palmL: { palm: [0, -1, 0.1], dir: [-0.9, -0.3, 0.15], curl: 0.6 } }, (c) => {
    trousers(c, { r: 0.09, amp: 0.02, hem: 0.075 }); belt(c); for (const q of SIDES) shoe(c, q, { toe: 16 });
    s.limb([-0.13, 1.24, 0.3], [-0.11, 0.4, 0.3], 0.03, 0.032, { k: 0.004 }); s.slab([-0.11, 0.36, 0.3], [0.24, 0.105, 0.13], 0.008, { k: 0.004 });
    s.drum([-0.1, 0.175, 0.16], [-0.1, 0.175, 0.4], 0.185, { k: 0.006 }); s.drum([-0.1, 0.175, 0.37], [-0.1, 0.175, 0.42], 0.2, { k: 0.006 }); s.drum([-0.1, 0.175, 0.1], [-0.1, 0.175, 0.5], 0.135, { k: 0.006, cut: true });
  }, 0.0185));
  // farm hand with spade and an armful of flowers
  s.at({ pos: [1.02, Y, 1.0], ry: 4 }, () => man(s, K, { ...bare, side: -1, head: { yaw: 3, pitch: -6 }, hair: 'wavy', age: 0.1, traits: { jaw: 1.06, chin: 1.05, long: 1.02, lips: 1.05 } as never,
    footL: [0.14, 0.07, 0.14], kneeL: [0.25, 0, 1], footR: [-0.1, 0.07, -0.04], kneeR: [-0.2, 0, 1], toes: 16, handR: [-0.27, 0.83, 0.14], elbowR: [-0.7, 0, -0.7], holdR: [0.02, 1, 0], gripRadius: 0.022, handL: [0.3, 0.92, 0.16], elbowL: [0.7, -0.3, -0.6], palmL: { palm: [-0.9, 0, 0.1], dir: [0, -1, 0.15], curl: 0.75 } }, (c) => {
    trousers(c, { r: 0.088, amp: 0.02, hem: 0.066 }); belt(c); for (const q of SIDES) shoe(c, q, { toe: 16 });
    s.limb([-0.27, 0.86, 0.14], [-0.28, 0.24, 0.2], 0.022, 0.024, { k: 0.004 });
    s.sheet([[[-0.38, 0.27, 0.2], [-0.28, 0.285, 0.215], [-0.18, 0.27, 0.2]], [[-0.385, 0.15, 0.2], [-0.28, 0.15, 0.225], [-0.175, 0.15, 0.2]], [[-0.32, 0.02, 0.21], [-0.28, 0.0, 0.225], [-0.24, 0.02, 0.21]]], 0.03, { k: 0.006 });
    s.ell([0.24, 1.06, 0.12], [0.1, 0.15, 0.13], { k: 0.02 });
    fruits(s, [[0.2, 1.24, 0.18], [0.29, 1.14, 0.22], [0.33, 1.0, 0.2], [0.31, 0.86, 0.12]], () => 0.085, { n: 44, seed: 5 });
  }, 0.0185));
  // mother with an infant and a boy, turned to the side
  s.at({ pos: [1.04, Y, -0.98], ry: 98, scale: K }, () => {
    pose(s, { female: true, hair: 'none', muscle: 0.4, p: [0, 0.95, 0], look: [0.4, -0.65, 0.8], head: { tilt: 8 }, handL: [0.1, 1.24, 0.22], elbowL: [1, -0.6, 0.1], palmL: { palm: [-0.2, 0.5, -0.8], dir: [-0.9, 0.3, 0.1], curl: 0.35 }, handR: [-0.27, 0.86, 0.06], elbowR: [-0.8, 0, -0.5], footL: [0.12, 0.07, 0.14], footR: [-0.12, 0.07, 0.02], toes: 14, cell: 0.0185 }, (q) => {
      const c = ctxOf(s, q), { T, H } = c;
      // gown over one shoulder, tied under the breast
      s.detail(() => drape(s, [arc(c, 0.44, 0.165, 0.125), arc(c, 0.33, 0.175, 0.15), arc(c, 0.2, 0.15, 0.13), arc(c, 0.12, 0.145, 0.125)], { closed: true, folds: 9, amp: 0.02, thick: 0.03, seed: 4, top: 0.6 }), 0.0185 * K * 0.9, 0.8);
      s.detail(() => drape(s, [arc(c, 0.13, 0.15, 0.13), arc(c, -0.05, 0.2, 0.17), arc(c, -0.4, 0.23, 0.21), arc(c, -0.75, 0.25, 0.24), arc(c, -0.93, 0.27, 0.27)], { closed: true, folds: 13, amp: 0.045, thick: 0.045, seed: 9, top: 0.35, drift: 0.5 }), 0.0185 * K, 0.8);
      s.ring(T(0, 0.13, 0.0), 0.142, 0.014, [0, 1, 0], { k: 0.006 });
      s.tube([T(0.13, 0.5, 0.08), T(0.14, 0.545, 0.0), T(0.12, 0.5, -0.09)], [0.03, 0.026, 0.03], { k: 0.015 });
      c.f(() => { mass(c, { brow: 0.52, temple: 0.42, thick: (t, u) => 0.012 + 0.016 * Math.abs(u) + 0.03 * Math.max(0, Math.sin((t - 110) * D2R)), strands: 12, fine: 0.002, locks: 5, deep: 0.004, wave: 0.6, nape: -0.7, burns: -0.05, edge: 0.14 }); s.ell(H(0, 0.0, -0.13), [0.05, 0.045, 0.045], { k: 0.012 }); s.tube([H(-0.08, 0.06, 0.02), H(-0.05, 0.11, 0.055), H(0, 0.122, 0.06), H(0.05, 0.11, 0.055), H(0.08, 0.06, 0.02)], 0.009, { k: 0.005 }); });
    });
    pose(s, { child: true, hair: 'short', p: [0.15, 1.27, 0.15], up: [0.05, 0.95, 0.1], front: [-0.8, 0, -0.35], look: [-0.7, 0.1, 0.5], k: 0.5, cell: 0.0135, handL: [0.02, 1.4, 0.12], handR: [0.04, 1.42, 0.24], elbowL: [0, -1, 0], elbowR: [0, -0.5, 1], footL: [0.08, 1.12, 0.12], footR: [0.12, 1.1, 0.24], kneeL: [-1, 0.2, 0], kneeR: [-1, 0.2, 0.3] });
    pose(s, { child: true, hair: 'curly', p: [-0.25, 0.64, 0.2], front: [0.1, 0, 1], look: [0.6, 0.45, 0.7], k: 0.86, cell: 0.0165, muscle: 0.4, handR: [-0.29, 0.6, 0.32], elbowR: [-0.8, -0.2, -0.3], handL: [-0.1, 0.56, 0.24], elbowL: [0.6, 0, -0.4], footL: [-0.19, 0.06, 0.2], footR: [-0.31, 0.06, 0.2] });
  });
  // old man in a long cloak, leaning on a stick
  s.at({ pos: [-1.04, Y, -0.98], ry: -92 }, () => man(s, K * 0.97, { ...STAND, lean: 9, head: { yaw: -4, pitch: 16 }, hair: 'balding', age: 1, girth: 0.95, footL: [0.12, 0.07, 0.04], footR: [-0.12, 0.07, 0.08], handR: [-0.05, 0.98, 0.32], elbowR: [-1, -0.5, 0], palmR: { palm: [0, -1, 0], dir: [0.5, -0.2, 0.8], curl: 0.6 }, handL: [0.03, 1.02, 0.33], elbowL: [1, -0.5, 0], palmL: { palm: [0, -1, 0], dir: [-0.6, -0.2, 0.7], curl: 0.6 } }, (c) => {
    const G = coat(c, { w: 0.2, waist: 0.21, front: [26, 14, 10, 14], hem: 0.05, flare: 0.27, folds: 9, amp: 0.04, thick: 0.045 }); void G;
    for (const q of SIDES) { sleeve(c, q, 0.07, { amp: 0.02, folds: 5, end: 1.85 }); shoe(c, q); }
    s.limb([-0.01, 0.98, 0.36], [-0.01, 0.02, 0.38], 0.018, 0.014, { k: 0.003 });
    c.f(() => beard(c, { long: 0.07 }));
  }, 0.0195));
}
void rock; void veil; void add;

// ------------------------------------------------------------------ monument of the Republic
/** moustache as strands from the middle outwards: `w` half width, `drop` of its ends, `up` for twirled tips; run inside c.f */
export function moustache(c: Ctx, o: { w?: number; drop?: number; r?: number; up?: number; n?: number } = {}) {
  const { s, H } = c, w = o.w ?? 0.036, d = o.drop ?? 0.016, r = o.r ?? 0.0065, n = o.n ?? 4;
  for (const q of SIDES) for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), y = -0.047 - 0.011 * t; s.tube([H(q * 0.003, y, 0.106 - 0.002 * t), H(q * w * 0.5, y - 0.003 - d * 0.25, 0.104 - 0.003 * t), H(q * w * (1 - 0.12 * t), y - d + (o.up ?? 0) * 0.4, 0.092 - 0.003 * t), H(q * w * (1.18 - 0.2 * t), y - d * 1.3 + (o.up ?? 0), 0.083)], [r * 0.8, r * 1.1, r * 0.85, r * 0.3], { k: 0.003 }); }
}
function republik(s: Sculpt) {
  const g = 'graniteGrey', d = '#77797a', v = '#54615b';
  s.nearTris = 78000; s.farTris = 6000;
  for (const [i, w, z] of [[0, 4.7, 2.5], [1, 4.7, 2.15], [2, 4.7, 1.8]] as const) s.block([0, i * 0.2 + 0.0, z / 2 - 0.9], [w, 0.2, z], g);
  s.block([0, 0.55, -0.35], [3.9, 0.3, 1.5], g);
  for (const q of SIDES) s.block([q * 3.05, 0.42, 0.35], [1.4, 1.04, 1.9], g);
  for (const x of [-1.2, 0, 1.2]) { const f = (h: number, z0: number, z1: number, l: number): V2[] => [[x - h - (x < 0 ? l : 0), z1], [x + h + (x > 0 ? l : 0), z1], [x + h + (x > 0 ? l : 0), z0], [x - h - (x < 0 ? l : 0), z0]]; s.frustum(f(0.45, -0.85, -0.25, 0.05), f(0.43, -0.85, -0.27, 0), 0.7, 3.85, g); }
  s.block([0, 4.2, -0.53], [2.5, 0.7, 0.86], g);
  for (const [t, y, h, w] of [['DER ERINNERUNG AN DIE', 4.38, 0.07, 1.45], ['ERRICHTUNG DER REPUBLIK', 4.19, 0.105, 1.9], ['AM 12. NOVEMBER 1918', 4.03, 0.07, 1.45]] as const) s.at({ pos: [0, 0, -0.098] }, () => say(s, t, [0, y, 0], h, w, '#4b4b49', { face: 'sans' }));
  for (const x of [-1.2, 0, 1.2]) s.block([x, 1.67, 0.13], [0.56, 1.98, 0.5], d);
  ([['JAKOB', 'REUMANN', 0.36], ['VICTOR', 'ADLER', 0.36], ['FERDINAND', 'HANUSCH', 0.4]] as const).forEach(([a, b, w], i) => s.at({ pos: [(i - 1) * 1.2, 0, 0.382] }, () => { say(s, a, [0, 2.4, 0], 0.062, w * 0.93, '#c9c9c4', { face: 'sans' }); say(s, b, [0, 2.31, 0], 0.062, w, '#c9c9c4', { face: 'sans' }); }));
  s.tone = v;
  const K = 1.5, bust = (x: number, ry: number, o: HumanOpt, dress: (c: Ctx) => void) => s.at({ pos: [x, 2.66 - 1.28 * K, 0.1], ry }, () => man(s, K, { ...STAND, dress: 'nude', muscle: 0.8, handL: [0.36, 0.9, 0], handR: [-0.36, 0.9, 0], ...o }, (c) => { dress(c); saw(s, 1.28 * K / K); }, 0.0165));
  const off = (c: Ctx, w = 0.2) => { for (const q of SIDES) c.s.slab(c.T(q * (w + 0.5), 0.3, 0), [1, 1.2, 1], 0.02, { cut: true, k: 0.01, rz: q * -10 }); };
  const fold = (c: Ctx, rows: V3[][], o: object) => c.s.detail(() => drape(c.s, rows, { thick: 0.03, clear: 0.002, folds: 3, amp: 0.028, top: 0.8, hem: 0.004, ...o }), 0.0165 * K * 0.75, 0.8);
  // Reumann: hair brushed straight back, clipped moustache
  bust(-1.2, 6, { girth: 1.08, head: { yaw: 14, pitch: -3 }, age: 0.6, traits: { jaw: 1.14, chin: 1.08, nose: 1.02, lips: 0.95, brow: 1.0, hollow: -0.2, smile: 0.4, eyes: 0.92 } as never }, (c) => {
    const { T } = c; off(c, 0.21);
    fold(c, [[T(-0.09, 0.56, -0.08), T(-0.19, 0.48, -0.1), T(-0.24, 0.3, -0.06)], [T(-0.1, 0.565, 0.01), T(-0.215, 0.5, 0.0), T(-0.25, 0.3, 0.02)], [T(-0.09, 0.52, 0.09), T(-0.19, 0.42, 0.11), T(-0.21, 0.28, 0.1)], [T(-0.05, 0.4, 0.15), T(-0.12, 0.33, 0.165), T(-0.14, 0.24, 0.15)]], { seed: 3 });
    fold(c, [[T(0.09, 0.56, -0.08), T(0.19, 0.48, -0.1), T(0.24, 0.3, -0.06)], [T(0.1, 0.565, 0.01), T(0.215, 0.5, 0.0), T(0.25, 0.3, 0.02)], [T(0.09, 0.5, 0.1), T(0.18, 0.4, 0.13), T(0.2, 0.25, 0.12)], [T(0.04, 0.36, 0.165), T(0.1, 0.28, 0.18), T(0.12, 0.2, 0.16)]], { seed: 6 });
    c.f(() => { mass(c, { brow: 0.66, temple: 0.72, thick: (t, u) => 0.01 + 0.014 * Math.max(0, Math.cos((t - 70) * D2R)) ** 2 - 0.004 * Math.abs(u), strands: 17, fine: 0.0018, locks: 5, deep: 0.004, sweep: 0.05, wave: 0.12, nape: -0.86, burns: -0.35, edge: 0.13 }); moustache(c, { w: 0.03, drop: 0.007, r: 0.0055 }); });
  });
  // Adler: tousled curls over the brow, heavy drooping moustache, a scarf blown back
  bust(0, 0, { girth: 1.0, head: { yaw: 3, pitch: -1 }, age: 0.95, traits: { nose: 1.12, hook: 0.1, hollow: 0.5, jaw: 0.94, chin: 0.92, brow: 1.18, frown: 0.7, eyes: 0.95, long: 1.05 } as never }, (c) => {
    const { T } = c; off(c, 0.22);
    fold(c, [[T(-0.08, 0.55, 0.06), T(-0.09, 0.5, 0.09), T(-0.1, 0.44, 0.12)], [T(-0.17, 0.6, 0.03), T(-0.19, 0.53, 0.07), T(-0.2, 0.45, 0.08)], [T(-0.3, 0.64, -0.01), T(-0.3, 0.55, 0.05), T(-0.3, 0.46, 0.04)], [T(-0.4, 0.66, -0.03), T(-0.4, 0.57, 0.03), T(-0.38, 0.49, 0.02)]], { seed: 4, folds: 3, amp: 0.045 });
    fold(c, [[T(0.08, 0.55, -0.02), T(0.09, 0.52, 0.06), T(0.11, 0.42, 0.12)], [T(0.19, 0.56, -0.05), T(0.2, 0.49, 0.05), T(0.19, 0.36, 0.11)], [T(0.31, 0.5, -0.04), T(0.32, 0.42, 0.05), T(0.27, 0.28, 0.08)], [T(0.4, 0.42, 0.0), T(0.4, 0.34, 0.04), T(0.35, 0.26, 0.05)]], { seed: 8, folds: 3, amp: 0.045 });
    c.f(() => {
      mass(c, { brow: 0.6, temple: 0.5, thick: (t, u) => 0.02 + 0.03 * Math.max(0, Math.cos((t - 62) * D2R)) ** 3 + 0.012 * Math.abs(u), curl: [0.04, 0.018, 0.0048], nape: -0.92, burns: -0.4, edge: 0.13 });
      for (const [x, a] of [[-0.032, 0], [-0.012, 0.6], [0.012, 1.2]] as const) s.tube([c.H(x + 0.05, 0.13, 0.05), c.H(x + 0.02, 0.125, 0.09), c.H(x - 0.012, 0.1, 0.1), c.H(x - 0.02 + 0.01 * a, 0.082, 0.096)], [0.014, 0.016, 0.012, 0.005], { k: 0.004 });
      moustache(c, { w: 0.045, drop: 0.026, r: 0.0088, n: 5 });
    });
  });
  // Hanusch: high forehead, moustache with turned tips and a pointed chin beard
  bust(1.2, -6, { girth: 0.98, head: { yaw: 0, pitch: 0 }, age: 0.6, traits: { nose: 1.05, hollow: 0.35, jaw: 0.92, chin: 1.0, brow: 0.95, eyes: 1.0, long: 1.05 } as never }, (c) => {
    const { T, H } = c; off(c, 0.21);
    fold(c, [[T(-0.08, 0.58, -0.08), T(-0.18, 0.5, -0.1), T(-0.24, 0.3, -0.06)], [T(-0.095, 0.585, 0.01), T(-0.215, 0.5, 0.0), T(-0.25, 0.28, 0.02)], [T(-0.07, 0.5, 0.11), T(-0.17, 0.4, 0.13), T(-0.21, 0.24, 0.11)], [T(-0.01, 0.38, 0.165), T(-0.07, 0.28, 0.18), T(-0.1, 0.18, 0.16)]], { seed: 5 });
    fold(c, [[T(0.08, 0.58, -0.08), T(0.2, 0.52, -0.1), T(0.32, 0.38, -0.04)], [T(0.095, 0.585, 0.01), T(0.23, 0.52, 0.0), T(0.35, 0.36, 0.03)], [T(0.08, 0.5, 0.11), T(0.19, 0.42, 0.13), T(0.29, 0.28, 0.09)], [T(0.02, 0.36, 0.17), T(0.11, 0.28, 0.18), T(0.18, 0.18, 0.13)]], { seed: 9 });
    c.f(() => {
      mass(c, { brow: 0.86, temple: 0.84, thick: (t, u) => 0.008 + 0.014 * Math.abs(u), strands: 14, fine: 0.002, locks: 5, deep: 0.005, sweep: 0.1, wave: 0.4, nape: -0.9, burns: -0.35, edge: 0.14 });
      moustache(c, { w: 0.04, drop: 0.008, r: 0.0065, up: 0.012 });
      for (let i = 0; i < 9; i++) { const x = (i - 4) / 4; s.tube([H(x * 0.02, -0.083, 0.098 - 0.006 * Math.abs(x)), H(x * 0.02, -0.108, 0.1 - 0.012 * Math.abs(x)), H(x * 0.007, -0.146, 0.09)], [0.007, 0.008, 0.003], { k: 0.003 }); }
    });
  });
}

const w = { place: 'Schmerlingplatz' };
export default works(
  { ...w, id: 'republik', name: 'Monument of the Republic', artist: 'Franz Seifert, Anton Hanak, Carl Wollek and Mario Petrucci', year: '1928', photo: 'republik', x: -797.4, z: -100.2, facing: 90, clear: 4,
    about: 'Three granite piers for the republic proclaimed on 12 November 1918, with the Social Democrats Jakob Reumann, Victor Adler and Ferdinand Hanusch. Taken down in 1934 and put up again in 1948.', build: republik },
  { place: 'Dr.-Karl-Lueger-Platz', id: 'lueger', name: 'Karl Lueger', artist: 'Josef Müllner', year: '1916, unveiled 1926', photo: 'lueger', x: 723.6, z: -160.4, facing: 120, clear: 7,
    about: 'Mayor of Vienna from 1897 to 1910, builder of waterworks, gasworks and parks, and an open antisemite who made hatred of Jews a political tool. Because of that the monument has been disputed for years.', build: lueger },
  { place: 'Dr.-Karl-Lueger-Platz', id: 'lueger-figuren', name: 'Figures of the Lueger Monument', artist: 'Josef Müllner', year: '1916', photo: 'lueger', x: 723.6, z: -160.4, facing: 120, fixed: true,
    about: 'A gas worker, a farm hand, a mother with her children and an old man stand for what the city did for them.', build: luegerMen },
  { place: 'Dr.-Karl-Lueger-Platz', id: 'lueger-reliefs', name: 'Reliefs of the Lueger Monument', artist: 'Josef Müllner', year: '1916', photo: 'lueger', x: 723.6, z: -160.4, facing: 120, fixed: true,
    about: 'Workers plant trees for the belt of woods and meadows around Vienna and build its waterworks.', build: luegerFrieze },
);
