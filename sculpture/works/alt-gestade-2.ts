import { works, type Work } from '../lib/work.ts';
import { add, bearing, book, crisp, figure, frame, headOf, lerp, mul, norm, openBook, pinions, sub, toes, woman, SIDES, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './alt-lib.ts';
import { arm, front, HEM, lilies, PALE, saint, type Do } from './alt-gestade.ts';
import { apron, arms, bows, crossed, drops, fold, gownL, hang, headcloth, MAN, openCope, ribbon, ring, robe, WOMAN, type P2 } from './alt-robe.ts';

/** Maria am Gestade: reliefs of the porch door, saints of the west gable and of the hall at the south portal. */
/** figure cut off below at height y0, its lower edge standing on the origin; h = height from there to the crown */
export function half(s: Sculpt, o: Pose, f: Do, q: { y0: number; h: number; tris?: number; back?: number; tone?: string; at?: V3; ry?: number; rz?: number; rx?: number; cell?: number; low?: (x: number) => number; far?: number }) {
  const k = q.h / (1.82 - q.y0), cell = q.cell ?? 0.0225 * k ** 0.7; s.tone = q.tone ?? PALE; s.nearTris = q.tris ?? 9000; s.farTris = q.far ?? 350;
  s.at({ pos: q.at, ry: q.ry, rz: q.rz, rx: q.rx }, () => s.at({ pos: [0, -q.y0 * k, q.back ?? 0], scale: k }, () => figure(s, cell, { dress: 'nude', muscle: 0.6, headScale: 1.12, footL: [0.12, 0.07, -0.02], footR: [-0.13, 0.07, 0.1], ...o }, (c) => {
    f(c, cell); s.shape((x, y) => (y - q.y0 - (q.low?.(x) ?? 0)) * 0.9, [0, q.y0 - 1.9, 0], 2.02, { k: 0.006, cut: true });
  })));
}
/** the free knee pushes the cloth forward */
const KNEE: [number, number, number, number, number] = [-28, 0.5, 0.14, 0.32, 0.06];
const wavy = (a: number, n: number, p = 0) => (x: number) => a * Math.sin(x * n + p);
// ---------------------------------------------------------------- the two Saints John over the door
const evangelist = (s: Sculpt) => half(s, {
  hair: 'curly', locks: { vol: 1.5 }, head: { yaw: -6, pitch: 6, tilt: 16 }, traits: { hollow: -0.4, lips: 1.1 }, side: -3, shoulder: 0,
  handL: [0.3, 1.3, 0.2], elbowL: [0.9, -0.9, 0.1], palmL: { palm: [-0.2, 0.9, 0.3], dir: [-0.2, 0.2, 1], curl: 0.6 }, handR: [-0.42, 1.1, 0.2], elbowR: [-0.8, -0.6, -0.4], palmR: { palm: [0, 0.95, 0.25], dir: [-0.75, 0.1, 0.65], curl: 0.45 },
} as Pose, (c, C) => {
  const { j } = c; arms(c, C, 1, { seed: 3 }); arms(c, C, -1, { seed: 5 });
  robe(s, C, { prof: MAN, bumps: [arm(1, 0.04), arm(-1, 0.04)], layers: [gownL({ seed: 5 }), { edge: [[-120, 1.6], [120, 1.6], [120, 0.7], [-120, 0.7]], lift: 0.012, folds: [...bows([-62, 1.46], [66, 1.46], 7, { sag: 0.05, gap: 0.052, h: 0.034, w: 0.032, slipA: [-4, -0.05], slipB: [3, -0.045], seed: 4 })] }] });
  hang(s, C, add(j.handR, [-0.03, -0.01, 0.03]), { len: 0.56, w: 0.13, w1: 0.2, n: 2.6, amp: 0.036, seed: 3, ry: -20 }); hang(s, C, add(j.handL, [0.06, -0.03, -0.02]), { len: 0.42, w: 0.15, w1: 0.22, n: 2.6, amp: 0.034, seed: 6, ry: 25 });
  crisp(s, 0.014, () => book(s, add(j.handL, [-0.04, 0.12, 0.07]), 0.17, 0.2, 0.05, frame([0.1, 0.35, 1], [0.12, 1, -0.3])));
}, { y0: 0.86, h: 0.68, tris: 15000, back: -0.02, low: (x) => 0.5 * x * x + 0.03 * Math.sin(x * 14) - (Math.abs(x) > 0.34 ? 0.4 : 0) });
const baptistDoor = (s: Sculpt) => half(s, {
  hair: 'long', locks: { vol: 1.25 }, beard: 'long', age: 0.5, head: { yaw: -14, pitch: 6, tilt: -4 }, traits: { hollow: 0.5, nose: 1.1 }, side: 3,
  handR: [-0.28, 1.16, 0.22], elbowR: [-1, -0.7, -0.1], palmR: { palm: [0.1, 0.9, 0.2], dir: [-0.1, 0.2, 1], curl: 0.4 }, handL: [0.2, 1.17, 0.27], elbowL: [1, -0.6, -0.1], palmL: { palm: [-0.2, 0.95, 0.2], dir: [-0.75, 0.05, 0.65], curl: 0.2 },
}, (c, C) => {
  const { j } = c; arms(c, C, 1, { seed: 7 }); arms(c, C, -1, { seed: 9 });
  robe(s, C, { prof: MAN, bumps: [arm(1, 0.05), arm(-1, 0.05)], layers: [gownL({ seed: 8 }), { ...openCope(-20, 24, { seed: 5, a1: -60, b1: 60, hem: 0.1 }) }, { edge: [[-110, 1.12], [-30, 1.13], [50, 1.13], [110, 1.12], [110, 0.6], [-110, 0.6]], lift: 0.02, folds: bows([-70, 1.12], [74, 1.12], 5, { sag: 0.06, gap: 0.05, h: 0.036, w: 0.034, slipA: [-2, -0.035], slipB: [2, -0.035], seed: 4 }) }] });
  hang(s, C, add(j.handR, [-0.08, -0.02, 0.0]), { len: 0.4, w: 0.13, w1: 0.2, n: 2.6, amp: 0.034, seed: 2, ry: -20 }); hang(s, C, add(j.handL, [0.13, -0.02, -0.03]), { len: 0.66, w: 0.14, w1: 0.2, n: 2.6, amp: 0.036, seed: 8, ry: 20 });
  // the lamb lies on his arm and looks up to him
  const p = add(j.handR, [0.02, 0.075, 0.02]); crisp(s, 0.012, () => {
    s.tube([add(p, [0.1, 0.0, 0.03]), add(p, [0, 0.02, 0.04]), add(p, [-0.09, 0.04, 0.03])], [0.06, 0.066, 0.058], { k: 0.02, bump: { size: 0.024, amp: 0.006 } }); s.tube([add(p, [-0.08, 0.06, 0.03]), add(p, [-0.1, 0.14, 0.03]), add(p, [-0.1, 0.19, 0.03])], [0.048, 0.036, 0.032], { k: 0.015, bump: { size: 0.02, amp: 0.004 } });
    s.tube([add(p, [-0.1, 0.2, 0.03]), add(p, [-0.07, 0.21, 0.05]), add(p, [-0.035, 0.195, 0.066])], [0.034, 0.027, 0.018], { k: 0.01 }); for (const e of SIDES) s.tube([add(p, [-0.105, 0.215, 0.03 + e * 0.028]), add(p, [-0.13, 0.205, 0.03 + e * 0.06])], [0.013, 0.007], { k: 0.005 });
    for (const [x, z] of [[0.09, 0.07], [0.06, 0.09], [-0.07, 0.08], [-0.1, 0.06]]) s.tube([add(p, [x, -0.02, z]), add(p, [x + 0.02, -0.09, z + 0.01]), add(p, [x + 0.005, -0.14, z])], [0.018, 0.012, 0.014], { k: 0.008 });
  });
}, { y0: 0.86, h: 0.68, tris: 15000, back: -0.02, low: (x) => 0.5 * x * x + 0.03 * Math.sin(x * 14 + 2) - (Math.abs(x) > 0.33 ? 0.4 : 0) });
// ---------------------------------------------------------------- prophets crouching in the cusps of the arch
const prophet = (i: number) => (s: Sculpt) => {
  const sg: Side = i % 2 ? -1 : 1, up = i < 2;
  half(s, { hair: i === 1 ? 'tonsure' : i === 2 ? 'none' : 'long', beard: i === 3 ? 'long' : 'curly', age: 0.7, headScale: 1.3, lean: up ? 16 : 30, head: { yaw: sg * 24, pitch: up ? 8 : -6 }, traits: { nose: 1.15, brow: 0.9 },
    ...(up ? { handR: [-0.02 - sg * 0.02, 1.22, 0.36], handL: [0.12, 1.08, 0.36] } : { handR: [-0.12, 1.12, 0.46], handL: [0.12, 1.2, 0.46] }), elbowR: [-1, -0.5, 0], elbowL: [1, -0.5, 0], palmL: { palm: [-0.6, 0.2, -0.6], dir: [-0.6, 0.4, 0.4], curl: 0.5 }, palmR: { palm: [0.6, 0.2, -0.6], dir: [0.6, 0.4, 0.4], curl: 0.5 },
  } as Pose, (c, C) => {
    arms(c, C, 1, { seed: 2 + i, r: [0.1, 0.095, 0.085], amp: 0.02 }); arms(c, C, -1, { seed: 6 + i, r: [0.1, 0.095, 0.085], amp: 0.02 });
    const n = Math.sin(((up ? 16 : 30) * Math.PI) / 180);
    robe(s, C, { prof: MAN.map(([y, a, b, , z]) => [y, a, b, 0, (z ?? 0) + Math.max(0, y - 0.96) * n * 1.05]), bumps: [[sg * -18, 0.78, 0.17, 0.2, 0.16], [sg * 34, 0.7, 0.16, 0.2, 0.1]], layers: [gownL({ seed: i + 3, h: 0.045, belt: 1.12 }), i % 3 ? crossed(-sg as Side, { seed: i + 2, h: 0.055, low: 0.5, sag: 0.1 }) : openCope(-50, 46, { seed: i, h: 0.05 })] });
    if (i === 2) headcloth(c, C, { coif: false, veil: 1.36, seed: 3 });
    if (i === 2) crisp(s, 0.014, () => openBook(s, add(lerp(c.j.handL, c.j.handR, 0.5), [0, 0.03, 0.05]), 0.32, 0.22, frame([0, 0.7, -0.5], [0, 0.5, 1])));
    if (i === 0) ribbon(s, C, [[-0.16, 1.02, 0.36], [-0.05, 1.05, 0.44], [0.1, 1.04, 0.42], [0.2, 1.12, 0.36], [0.17, 1.2, 0.33]], [0, 1, 0.2], 0.1, 0.01);
  }, { y0: 0.56, h: up ? 0.34 : 0.33, tris: 8000, far: 200, rz: sg * (up ? -40 : -58), ry: sg * 22, at: [0, 0.03, 0.02], low: wavy(0.03, 13, i) });
};
// ---------------------------------------------------------------- saints on the brackets of the west gable
const gable: Record<string, [Pose, Do]> = {
  // 1: bearded, broad mantle, hands before the breast
  g1: [front({ hair: 'wavy', beard: 'full', age: 0.4, head: { yaw: 10, pitch: 8 }, handR: [-0.03, 1.26, 0.24], elbowR: [-1, -0.6, 0], palmR: { palm: [0.1, 0.2, -1], dir: [0.9, 0.3, 0.1], curl: 0.4 }, handL: [0.06, 1.14, 0.25], elbowL: [1, -0.6, 0], palmL: { palm: [-0.1, 0.3, -1], dir: [-0.9, 0.3, 0.1], curl: 0.5 } }), (c, C) => {
    const { s, j } = c; toes(c); arms(c, C, 1, { seed: 3 }); arms(c, C, -1, { seed: 5 }); robe(s, C, { prof: MAN, hem: HEM, bumps: [arm(-1), arm(1), [-28, 0.52, 0.13, 0.3, 0.04]], layers: [gownL({ seed: 21 }), openCope(-54, 52, { seed: 3 }), apron(1, { seed: 6, y: 1.1, low: 0.36, point: 0.2, h: 0.05 })] });
    hang(s, C, add(j.elbowL, [-0.02, -0.03, 0.06]), { len: 0.8, w: 0.13, ry: 35, seed: 3, amp: 0.034 }); crisp(s, 0.014, () => book(s, add(j.handL, [-0.1, 0.06, 0.02]), 0.15, 0.19, 0.05, frame([-0.3, 0.2, 1], [0.1, 1, 0])));
  }],
  // 2: slender, long hair, hands folded
  g2: [front({ hair: 'long', female: true, locks: { vol: 1.2 }, head: { yaw: -8, pitch: 10 }, handR: [-0.03, 1.3, 0.22], elbowR: [-0.8, -1, 0], palmR: { palm: [1, 0, -0.1], dir: [0.15, 1, 0.3], curl: 0.05 }, handL: [0.03, 1.3, 0.22], elbowL: [0.8, -1, 0], palmL: { palm: [-1, 0, -0.1], dir: [-0.15, 1, 0.3], curl: 0.05 } }), (c, C) => {
    const { s, j } = c; arms(c, C, 1, { seed: 6 }); arms(c, C, -1, { seed: 8 }); robe(s, C, { prof: WOMAN, bumps: [arm(-1, 0.04), arm(1, 0.04), [24, 0.52, 0.12, 0.3, 0.045]], layers: [gownL({ seed: 23, n: 19, belt: 1.16, h: 0.042 }), openCope(-64, 60, { seed: 5, a1: -50, b1: 44, h: 0.05 })] }); hang(s, C, add(j.elbowR, [0.03, -0.03, 0.05]), { len: 0.9, w: 0.1, ry: -40, seed: 7, amp: 0.03 });
  }],
  // 3: long hair, both hands raised with a banderole
  g3: [front({ hair: 'long', locks: { vol: 1.2, wave: 0.015 }, beard: 'short', head: { yaw: 16, pitch: -4 }, traits: { nose: 1.15 }, handR: [-0.06, 1.46, 0.26], elbowR: [-1, -0.2, 0.3], fineHands: true, holdR: [-0.7, 1, 0], gripRadius: 0.014, handL: [0.24, 1.2, 0.25], elbowL: [1, -0.6, 0], holdL: [-0.48, 1, 0] }), (c, C) => {
    const { s, j } = c; toes(c); for (const side of SIDES) arms(c, C * 0.55, side, { seed: side > 0 ? 4 : 7, r: [0.09, 0.085, 0.08], drop: 0.035, cuffDepth: 0.009, amp: 0.009 }); robe(s, C, { prof: MAN, hem: HEM, bumps: [arm(-1), arm(1, 0.03), [28, 0.52, 0.13, 0.3, 0.04]], layers: [gownL({ seed: 25, belt: 1.13, h: 0.04 }), crossed(-1, { seed: 7, low: 0.34, h: 0.05 })] });
    // Gather the strip in each fist and open it again between them.
    const g = j.gripR, h = j.gripL;
    const strip = [
      add(g, [-0.13, 0.02, -0.05]), add(g, [-0.11, 0.1, 0.02]), add(g, [-0.044, 0.063, 0]),
      g, add(g, [0.044, -0.063, 0]), add(lerp(g, h, 0.5), [0, -0.03, 0.025]),
      add(h, [-0.032, 0.067, 0]), h, add(h, [0.032, -0.067, 0]),
      add(h, [0.035, -0.135, 0.04]), add(h, [-0.03, -0.24, 0.06]), add(h, [0.05, -0.36, 0.03]),
    ];
    s.detail(() => s.sheet([-1, 0, 1].map(side => strip.map((p, i) => {
      const w = [0.045, 0.042, 0.018, 0.01, 0.018, 0.055, 0.018, 0.01, 0.018, 0.046, 0.06, 0.055][i];
      const d = norm(sub(strip[Math.min(i + 1, strip.length - 1)], strip[Math.max(0, i - 1)]));
      return add(p, [side * w * d[1], -side * w * d[0], side * side * w * 0.21]);
    })), 0.019, { k: 0.003 }), C * 0.34);
  }],
  // 4: head bowed to the side, arms laid across the breast
  g4: [front({ hair: 'long', locks: { vol: 1.15 }, beard: 'curly', head: { yaw: 14, pitch: 16, tilt: 8 }, handR: [0.08, 1.33, 0.2], elbowR: [-1, -0.4, 0.1], palmR: { palm: [0.1, 0, -1], dir: [0.9, 0.35, 0], curl: 0.2 }, handL: [-0.06, 1.24, 0.22], elbowL: [1, -0.4, 0.1], palmL: { palm: [-0.1, 0, -1], dir: [-0.9, 0.35, 0], curl: 0.2 } }), (c, C) => {
    const { s, j } = c; toes(c); arms(c, C, 1, { seed: 8 }); arms(c, C, -1, { seed: 2 }); robe(s, C, { prof: MAN, hem: HEM.map(([d, y]) => [-d, y] as P2).reverse(), bumps: [arm(-1), arm(1), [24, 0.5, 0.13, 0.3, 0.05]], layers: [gownL({ seed: 27 }), crossed(1, { seed: 4, low: 0.4, h: 0.052, sag: 0.11 })] }); hang(s, C, add(j.elbowR, [0.03, -0.03, 0.05]), { len: 0.6, w: 0.12, ry: -30, seed: 4, amp: 0.034 });
  }],
  // 5: a king with a horn
  g5: [front({ hair: 'curly', locks: { vol: 1.3 }, beard: 'curly', age: 0.4, head: { yaw: 4, pitch: 0 }, handR: [-0.12, 1.42, 0.27], elbowR: [-1, -0.3, 0.2], holdR: [0.9, 0.35, 0.2], gripRadius: 0.025, handL: [0.1, 1.16, 0.26], elbowL: [1, -0.6, 0], palmL: { palm: [-0.1, 0.4, -1], dir: [-0.9, 0.2, 0.2], curl: 0.5 } }), (c, C) => {
    const { s, j } = c, H = headOf(c); arms(c, C, 1, { seed: 5 }); arms(c, C, -1, { seed: 9 }); robe(s, C, { prof: MAN, bumps: [arm(-1), arm(1), KNEE], layers: [gownL({ seed: 29, h: 0.04 }), openCope(-40, 30, { seed: 8, a1: -52, b1: 50, h: 0.05 }), apron(-1, { seed: 9, y: 1.06, low: 0.5, point: 0.3, far: 60 })] });
    crisp(s, 0.013, () => { const p = H(0, 0.09, -0.005), u = norm(sub(H(0, 0.2, 0), p)); s.ring(p, 0.106, 0.016, u, { k: 0.004 }); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; s.tube([H(Math.sin(a) * 0.106, 0.1, Math.cos(a) * 0.106), H(Math.sin(a) * 0.12, 0.15, Math.cos(a) * 0.12)], [0.024, 0.012], { k: 0.006 }); s.ball(H(Math.sin(a) * 0.122, 0.165, Math.cos(a) * 0.122), 0.014, { k: 0.004 }); } });
    const g = j.gripR; crisp(s, 0.013, () => { s.tube([add(g, [-0.12, -0.05, -0.05]), g, add(g, [0.1, 0.06, 0.02]), add(g, [0.16, 0.15, 0.03])], [0.018, 0.028, 0.04, 0.062], { k: 0.004 }); s.ring(add(g, [0.165, 0.165, 0.03]), 0.056, 0.01, [0.45, 1, 0], { k: 0.003 }); s.limb(add(g, [0.2, 0.24, 0.035]), add(g, [0.14, 0.12, 0.028]), 0.06, 0.03, { k: 0.004, cut: true }); });
  }],
  // 6: bearded, a book in his hands
  g6: [front({ hair: 'balding', beard: 'long', age: 0.7, head: { yaw: -10, pitch: 6 }, footR: [-0.1, 0.07, 0], footL: [0.13, 0.07, 0.12], handR: [-0.02, 1.2, 0.27], elbowR: [-1, -0.7, 0], palmR: { palm: [0.3, 0.5, -0.8], dir: [0.9, 0.1, 0.3], curl: 0.5 }, handL: [0.16, 1.18, 0.26], elbowL: [1, -0.7, 0], palmL: { palm: [-0.7, 0.4, 0.1], dir: [-0.3, 0.8, 0.4], curl: 0.4 } }), (c, C) => {
    const { s, j } = c; toes(c); arms(c, C, 1, { seed: 11 }); arms(c, C, -1, { seed: 3 }); robe(s, C, { prof: MAN.map(([y, a, b, x, z]) => [y, a * 1.06, b * 1.03, x, z]), hem: HEM.map(([d, y]) => [-d, y] as P2).reverse(), bumps: [arm(-1), arm(1)], layers: [gownL({ seed: 31 }), openCope(-58, 60, { seed: 11 }), apron(-1, { seed: 12, y: 1.05, low: 0.3, point: 0.16, h: 0.052 })] });
    crisp(s, 0.014, () => book(s, add(lerp(j.handR, j.handL, 0.45), [0, 0.09, 0.05]), 0.19, 0.24, 0.06, frame([0, 0.35, 1], [0.05, 1, -0.3])));
  }],
};
// ---------------------------------------------------------------- angels in the niches of the corner piers
const pierAngel = (sg: Side) => (s: Sculpt) => half(s, {
  hair: 'curly', locks: { vol: 1.75 }, headScale: 1.2, traits: { hollow: -0.3, lips: 1.1, nose: 1.05 }, head: { yaw: sg * 8, pitch: 10, tilt: sg * 7 },
  ...(sg > 0 ? { handR: [-0.24, 1.42, 0.24], elbowR: [-1, -0.6, 0.1], palmR: { palm: [0.3, -0.5, 0.7], dir: [0.6, 0.6, 0.5], curl: 0.8 }, handL: [0.26, 1.04, 0.24], elbowL: [1, -0.4, -0.2], palmL: { palm: [-0.2, -0.9, 0.2], dir: [0.2, -0.2, 1], curl: 0.5 } } : { handL: [0.16, 1.22, 0.26], elbowL: [1, -0.6, 0.1], palmL: { palm: [-0.3, -0.5, 0.7], dir: [-0.6, 0.3, 0.5], curl: 0.8 }, handR: [-0.24, 1.1, 0.24], elbowR: [-1, -0.4, -0.2], palmR: { palm: [0.2, -0.9, 0.2], dir: [-0.2, -0.2, 1], curl: 0.5 } }),
} as Pose, (c, C) => {
  const { j } = c; arms(c, C, 1, { seed: 5, r: [0.1, 0.095, 0.09], drop: 0.05, amp: 0.016 }); arms(c, C, -1, { seed: 8, r: [0.1, 0.095, 0.09], drop: 0.05, amp: 0.016 });
  // kneeling: the gown spreads over the thighs
  robe(s, C, { prof: [...MAN.slice(0, 5), [1.08, 0.235, 0.165, 0, 0.01], [0.96, 0.26, 0.2, 0, 0.03], [0.8, 0.33, 0.29, 0, 0.09], [0.66, 0.37, 0.34, 0, 0.12]], layers: [gownL({ seed: 6 + sg, h: 0.03, y1: 0.7, belt: 1.12 }), { folds: [...bows([-60, 1.44], [66, 1.4], 5, { sag: 0.07, gap: 0.05, h: 0.026, w: 0.026, seed: 5 })] }, { folds: [...bows([-60, 1.0], [30, 0.92], 5, { sag: 0.05, gap: 0.035, h: 0.032, w: 0.032, seed: 3 }), ...bows([20, 1.02], [80, 0.9], 4, { sag: 0.04, gap: 0.04, h: 0.03, w: 0.032, seed: 8 })] }] });
  for (const e of SIDES) { const v = (x: number, y: number, z: number): V3 => [e * x, y, z]; pinions(s, [v(0.09, 1.36, -0.15), v(0.24, 1.6, -0.17), v(0.38, 1.7, -0.13), v(0.44, 1.62, -0.1)], [v(0.2, 0.72, -0.13), v(0.36, 0.68, -0.12), v(0.47, 0.86, -0.1), v(0.52, 1.24, -0.09)], C * 0.7, { n: 8 }); s.detail(() => s.sheet([[v(0.1, 1.36, -0.16), v(0.24, 1.6, -0.18), v(0.38, 1.69, -0.14), v(0.44, 1.61, -0.11)], [v(0.2, 0.76, -0.14), v(0.35, 0.72, -0.13), v(0.45, 0.9, -0.11), v(0.5, 1.26, -0.1)]], 0.03, { k: 0.01 }), C * 0.7); }
  const a = sg > 0 ? j.handR : j.handL, b = sg > 0 ? j.handL : j.handR, X = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  ribbon(s, C, [add(a, X(0.05, -0.2, 0.0)), add(a, X(0.08, -0.15, 0.05)), add(a, X(0.02, -0.12, 0.06)), add(a, X(0.0, -0.19, 0.05)), add(a, X(0.06, -0.26, 0.05)), add(a, X(-0.06, -0.24, 0.07)), add(a, X(-0.13, -0.1, 0.07)), add(a, X(-0.08, 0.05, 0.06)), add(a, X(0.08, 0.06, 0.06)), add(a, X(0.18, -0.06, 0.05)), add(a, X(0.26, -0.24, 0.03)), add(b, X(-0.06, -0.02, 0.05)), add(b, X(0.1, 0.0, 0.05))], [0.15 * sg, 0.25, 1], 0.12, 0.011);
}, { y0: 0.66, h: 0.8, tris: 17000, back: 0 });
// ---------------------------------------------------------------- hall before the south portal
const hall: Record<string, [Pose, Do]> = {
  h1: [front({ hair: 'tonsure', head: { yaw: 10, pitch: 14 }, traits: { hollow: -0.2 }, handR: [-0.06, 1.24, 0.25], elbowR: [-1, -0.6, 0], holdR: [0.75, 0.7, 0.1], gripRadius: 0.014, handL: [0.12, 1.16, 0.25], elbowL: [1, -0.6, 0], palmL: { palm: [-0.2, 0.7, -0.5], dir: [-0.8, 0.2, 0.4], curl: 0.4 } }), (c, C) => {
    const { s, j } = c; arms(c, C, 1, { seed: 3, r: [0.09, 0.09, 0.09], drop: 0.06 }); arms(c, C, -1, { seed: 6, r: [0.09, 0.09, 0.09], drop: 0.06 }); robe(s, C, { prof: MAN, bumps: [arm(-1, 0.03), arm(1, 0.03), KNEE], layers: [gownL({ seed: 41, belt: 1.04 }), { edge: [[-30, 1.6], [30, 1.6], [28, 0.2], [-28, 0.2]], lift: 0.012, folds: drops(-24, 24, 3, 1.0, 0.2, { h: 0.024 }) }, openCope(-48, 46, { seed: 5, hem: 0.16 }), { edge: ring(1.6, (d) => 1.32 + 0.03 * Math.cos(d * 0.03)), lift: 0.022, folds: bows([-60, 1.46], [60, 1.46], 3, { sag: 0.04, gap: 0.04, h: 0.018, w: 0.02 }) }] });
    lilies(s, j.gripR, [0.75, 0.7, 0.1], 0.26, 0.22, 6);
  }],
  h2: [front({ hair: 'short', head: { yaw: -4, pitch: -20 }, age: 0.5, traits: { nose: 1.15 }, handR: [-0.022, 1.42, 0.25], elbowR: [-0.8, -1, 0], palmR: { palm: [1, 0, 0], dir: [0.05, 1, 0.3], curl: 0.02 }, handL: [0.022, 1.42, 0.25], elbowL: [0.8, -1, 0], palmL: { palm: [-1, 0, 0], dir: [-0.05, 1, 0.3], curl: 0.02 } }), (c, C) => {
    const { s } = c; arms(c, C, 1, { seed: 3, r: [0.09, 0.1, 0.11], drop: 0.1, amp: 0.016, to: 0.8 }); arms(c, C, -1, { seed: 6, r: [0.09, 0.1, 0.11], drop: 0.1, amp: 0.016, to: 0.8 });
    // cassock, surplice with lace, stole with fringes
    robe(s, C, { prof: MAN, bumps: [KNEE], layers: [gownL({ seed: 43, belt: 1.2, h: 0.03 }), { edge: ring(1.6, (d) => 0.55 + 0.02 * Math.sin(d * 0.07)), lift: 0.024, flare: 0.012, trim: { w: 0.08, size: 0.045, h: 0.012 }, folds: drops(-180, 180, 21, 1.36, 0.56, { h: 0.034, w: 0.032, seed: 5, out: 0.1 }) }, ...([-1, 1] as Side[]).map((e) => ({ edge: [[e * 11, 1.56], [e * 24, 1.56], [e * 25, 1.2], [e * 27, 0.62], [e * 8, 0.62], [e * 9, 1.2]] as P2[], lift: 0.016, flare: 0.004, thru: 0.3, folds: [fold([[e * 17, 0.68], [e * 17, 0.82]], 0.012, 0.01, [1, 1]), fold([[e * 13, 0.76], [e * 21, 0.76]], 0.012, 0.01, [1, 1])] }))] });
    crisp(s, 0.01, () => { for (const e of SIDES) for (let i = 0; i < 5; i++) { const x = e * (0.045 + i * 0.012); s.tube([[x, 0.63, 0.232], [x, 0.56, 0.238]], 0.006, { k: 0.002 }); } });
  }],
  h3: [front(woman({ hair: 'wavy', head: { yaw: 10, pitch: 8, tilt: 5 }, handR: [-0.05, 1.15, 0.25], elbowR: [-1, -0.6, 0], palmR: { palm: [0.1, 0.95, 0.1], dir: [0.8, 0.1, 0.5], curl: 0.5 }, handL: [0.03, 1.27, 0.25], elbowL: [1, -0.6, 0], palmL: { palm: [-0.2, -0.8, -0.4], dir: [-0.9, 0.0, 0.3], curl: 0.5 } })), (c, C) => {
    const { s, j } = c; arms(c, C, 1, { seed: 13 }); arms(c, C, -1, { seed: 16 }); robe(s, C, { prof: WOMAN, bumps: [arm(-1), arm(1), [-24, 0.52, 0.12, 0.3, 0.04]], layers: [gownL({ seed: 45, h: 0.036, n: 19 }), openCope(-50, 42, { seed: 7, a1: -64, b1: 26, hem: 0.08 }), apron(1, { seed: 8, y: 1.02, low: 0.54, point: 0.3, far: 50 })] }); headcloth(c, C, { coif: false, veil: 1.2, seed: 5, open: 50 }); hang(s, C, add(j.elbowL, [-0.03, -0.03, 0.06]), { len: 0.85, w: 0.13, ry: 30, seed: 6, amp: 0.034 });
    // vessel of ointment between her hands
    const p = add(lerp(j.handR, j.handL, 0.5), [0.0, 0.0, 0.05]); crisp(s, 0.012, () => { s.tube([add(p, [0, -0.05, 0]), add(p, [0, -0.02, 0]), add(p, [0, 0.03, 0])], [0.036, 0.056, 0.05], { k: 0.004 }); s.ring(add(p, [0, 0.045, 0]), 0.045, 0.011, [0, 1, 0], { k: 0.003 }); s.limb(add(p, [0, 0.045, 0]), add(p, [0, 0.075, 0]), 0.042, 0.016, { k: 0.004 }); });
  }],
  h4: [front({ hair: 'short', head: { yaw: -6, pitch: 6 }, age: 0.5, traits: { nose: 1.1, chin: 1.05 }, handR: [-0.2, 1.44, 0.24], elbowR: [-0.8, -1, 0], palmR: { palm: [0.15, 0, 1], dir: [0.1, 1, 0.05], curl: 0.35 }, handL: [0.13, 1.24, 0.26], elbowL: [1, -0.7, 0], palmL: { palm: [-0.1, 0.5, -0.8], dir: [-0.9, 0.3, 0.2], curl: 0.5 } }), (c, C) => {
    const { s, j } = c, H = headOf(c); arms(c, C, 1, { seed: 23 }); arms(c, C, -1, { seed: 26 });
    robe(s, C, { prof: MAN, bumps: [arm(-1), arm(1), KNEE], layers: [gownL({ seed: 47, h: 0.036, belt: 1.16 }), openCope(-44, 40, { seed: 9, a1: -40, b1: 42, hem: 0.08, trim: { w: 0.08, size: 0.055, h: 0.013 } })] });
    // morse of the cope, mitre with its lappets, book
    crisp(s, 0.012, () => { s.slab(c.F(0, 0.42, 0.05), [0.13, 0.08, 0.03], 0.01, { k: 0.004 }); s.ball(c.F(0, 0.42, 0.068), 0.022, { k: 0.004 }); });
    s.detail(() => { const o = H(0, 0.075, 0), x = sub(H(1, 0, 0), H(0, 0, 0)), y = sub(H(0, 1, 0), H(0, 0, 0)), z = sub(H(0, 0, 1), H(0, 0, 0)), d = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; s.shape((X, Y, Z) => { const v: V3 = [X - o[0], Y - o[1], Z - o[2]], a = d(v, x), b = d(v, y), q = d(v, z), top = 0.25 - 1.5 * Math.max(0, Math.abs(a) - 0.012) ** 1.15, w = 0.03 + 0.085 * Math.max(0, 1 - b / 0.26), r = Math.hypot(a / 0.106, q / w) - 1; return Math.max(r * 0.05, (b - top) * 0.5, -b, -Math.max((Math.abs(q) - w * 0.45) * 0.8, 0.09 - b)); }, add(o, mul(y, 0.12)), 0.19, { k: 0.004 }); s.ring(add(o, mul(y, 0.016)), 0.107, 0.013, y, { k: 0.004 }); s.tube([add(o, add(mul(y, 0.03), mul(z, 0.112))), add(o, add(mul(y, 0.2), mul(z, 0.05)))], 0.01, { k: 0.004 }); for (const e of SIDES) s.tube([H(e * 0.04, 0.07, -0.1), H(e * 0.05, -0.06, -0.12), H(e * 0.06, -0.2, -0.13)], [0.02, 0.02, 0.026], { k: 0.004, squash: [z, 0.4] }); }, C * 0.5, 0.8);
    crisp(s, 0.014, () => book(s, add(j.handL, [-0.08, 0.12, 0.05]), 0.18, 0.23, 0.06, frame([-0.35, 0.3, 1], [0.15, 1, -0.2])));
  }],
};
// three seated figures joining their hands, on the ledge above
const trio = (s: Sculpt) => { s.tone = PALE; s.nearTris = 34000; s.farTris = 800; const k = 0.62;
  ([[-0.5, 26, 0], [0, 0, 1], [0.5, -26, 2]] as const).forEach(([x, ry, i]) => s.at({ pos: [x, 0, 0.02], ry, scale: k }, () => figure(s, 0.0225 * k ** 0.7, { dress: 'nude', muscle: 0.4, headScale: 1.15, pelvis: [0, 0.5, -0.02], footL: [0.12, 0.07, 0.36], footR: [-0.12, 0.07, 0.3], ...(i === 1 ? { hair: 'long', beard: 'curly', age: 0.6, head: { yaw: 6, pitch: 8 }, handL: [0.42, 0.98, 0.3], handR: [-0.42, 0.98, 0.3], elbowL: [0.5, -1, 0], elbowR: [-0.5, -1, 0] } : i ? { hair: 'curly', beard: 'short', head: { yaw: -26, pitch: -6 }, handR: [-0.3, 0.98, 0.3], handL: [0.12, 0.78, 0.36], elbowL: [1, -0.4, 0], elbowR: [-0.6, -1, 0] } : { hair: 'long', female: true, head: { yaw: 26, pitch: -4 }, handL: [0.3, 0.98, 0.3], handR: [-0.12, 0.8, 0.36], elbowR: [-1, -0.4, 0], elbowL: [0.6, -1, 0] }) } as Pose, (c) => {
    const C = 0.0225 * k ** 0.7; arms(c, C, 1, { seed: 3 + i, amp: 0.016 }); arms(c, C, -1, { seed: 7 + i, amp: 0.016 });
    robe(s, C, { prof: [...(i ? MAN : WOMAN).slice(0, 5).map(([y, a, b, x2, z]) => [y - 0.46, a, b, x2, z] as [number, number, number, number?, number?]), [0.62, 0.25, 0.19, 0, 0.01], [0.5, 0.27, 0.26, 0, 0.06], [0.3, 0.28, 0.32, 0, 0.12], [0.03, 0.31, 0.36, 0, 0.14]], bumps: [[18, 0.5, 0.15, 0.2, 0.13], [-18, 0.5, 0.15, 0.2, 0.11]], layers: [{ folds: [...drops(-90, 90, 9, 0.52, 0.04, { h: 0.045, seed: 3 + i }), ...bows([-26, 0.5], [26, 0.5], 4, { sag: 0.06, gap: 0.07, h: 0.03, seed: i + 1 }), ...bows([-60, 1.0], [60, 1.0], 5, { sag: 0.06, gap: 0.05, h: 0.022, w: 0.026, seed: i + 5 })] }, i % 2 ? openCope(-60, 60, { hem: 0.1 }) : { edge: [[-100, 0.72], [0, 0.66], [100, 0.74], [100, 0.2], [20, 0.12], [-60, 0.24], [-100, 0.3]], lift: 0.02, folds: [...bows([-80, 0.66], [80, 0.62], 4, { sag: 0.02, gap: 0.05, h: 0.034, seed: i + 2 }), ...drops(-50, 60, 5, 0.42, 0.16, { h: 0.045, seed: i })] }] });
  })));
};
// ---------------------------------------------------------------- white half figure beside the stairs, wings held out before it
const white = (s: Sculpt) => half(s, { female: true, hair: 'long', head: { pitch: 6 }, lean: 8, handR: [-0.17, 1.3, 0.42], elbowR: [-1, -0.3, 0.1], fistR: true, handL: [0.17, 1.3, 0.42], elbowL: [1, -0.3, 0.1], fistL: true } as Pose, (c, C) => {
  robe(s, C, { prof: WOMAN.map(([y, a, b, x, z]) => [y, a, b, x, (z ?? 0) + Math.max(0, y - 0.96) * 0.14]), layers: [gownL({ seed: 3, h: 0.012 })] });
  for (const e of SIDES) { const v = (x: number, y: number, z: number): V3 => [e * x, y, z]; pinions(s, [v(0.1, 1.24, 0.38), v(0.2, 1.42, 0.62), v(0.3, 1.62, 0.95), v(0.36, 1.72, 1.2)], [v(0.16, 1.06, 0.5), v(0.3, 1.16, 0.8), v(0.4, 1.38, 1.12), v(0.42, 1.62, 1.36)], C * 0.7, { n: 9 }); s.detail(() => s.sheet([[v(0.1, 1.24, 0.37), v(0.2, 1.42, 0.61), v(0.3, 1.62, 0.94), v(0.36, 1.71, 1.18)], [v(0.16, 1.08, 0.5), v(0.29, 1.18, 0.79), v(0.39, 1.4, 1.1), v(0.41, 1.62, 1.33)]], 0.03, { k: 0.01 }), C * 0.7); }
}, { y0: 0.9, h: 1.05, tris: 12000, tone: '#e9e8e4', far: 500 });

export const T = { evangelist, baptistDoor, prophet0: prophet(0), prophet1: prophet(1), prophet2: prophet(2), prophet3: prophet(3), angelL: pierAngel(1), angelR: pierAngel(-1), trio, white };
export const { baptistDoor: b1, prophet0, prophet1, prophet2, prophet3, angelL, angelR } = T; export { evangelist, trio, white };
const S = (p: [Pose, Do]) => (s: Sculpt) => saint(s, ...p, 1.3, 14000);
export const [g1, g2, g3, g4, g5, g6] = Object.values(gable).map(S), [h1, h2, h3, h4] = Object.values(hall).map(S);
const [L, M] = [[0.164, -0.986], [11.92, -759.02]], on = (d: number) => ({ x: M[0] + L[0] * d, z: M[1] + L[1] * d });
const part = (id: string, name: string, about: string, x: number, z: number, y: number, yaw: number, build: Work['build'], artist = 'unknown', year = 'about 1410'): Work => ({ id: `gestade-${id}`, name, place: 'Maria am Gestade', artist, year, about, x, z, y, facing: bearing(yaw), photo: 'maria-am-gestade', fixed: true, build });
export default works(
  part('evangelist', 'Saint John the Evangelist', 'Half figure over the door, a book on his covered hand.', 11.99, -759.44, 4.62, -100, evangelist),
  part('taeufer', 'Saint John the Baptist', 'Half figure over the door, the lamb on his arm.', 11.85, -758.61, 4.62, -100, baptistDoor),
  ...[0, 1, 2, 3].map((i) => { const p = on([0.23, -0.23, 0.64, -0.64][i]); return part(`prophet-${i + 1}`, 'Crouching prophet', `Small figure in the scalloped arch of the west door (${['upper left', 'upper right', 'lower left', 'lower right'][i]}).`, p.x, p.z, i < 2 ? 4.25 : 4.03, -100, prophet(i)); }),
  ...([['g1', 10.96, -759.63, 24.5], ['g2', 10.81, -758.76, 24.5], ['g3', 11.11, -760.54, 22.95], ['g4', 10.66, -757.86, 22.95], ['g5', 11.25, -761.37, 21.55], ['g6', 10.52, -757.03, 21.55]] as const).map(([k, x, z, y]) => part(`giebel-${k[1]}`, k === 'g5' ? 'King with a horn' : 'Saint of the west gable', 'One of the six statues on brackets of the west gable.', x, z, y, -100, S(gable[k]), 'unknown', '19th century')),
  part('engel-links', 'Angel with a scroll', 'Kneeling angel in the niche of the left corner pier.', 11.54, -763.24, 20.9, -100, pierAngel(1)),
  part('engel-rechts', 'Angel with a scroll', 'Kneeling angel in the niche of the right corner pier.', 10.18, -755.16, 20.9, -100, pierAngel(-1)),
  ...([['h1', 'Saint with a branch of lilies', 42.81, -743.91], ['h2', 'Priest in surplice and stole', 43.29, -744.34], ['h3', 'Veiled woman with a vessel', 43.77, -744.77], ['h4', 'Bishop with a book', 44.25, -745.2]] as const).map(([k, n, x, z]) => part(`halle-${k[1]}`, n, 'One of the four statues in the hall before the south portal.', x, z, 2.67, 41.8, (s: Sculpt) => saint(s, ...hall[k], 1.55, 18000), 'unknown', 'about 1900')),
  part('halle-relief', 'Three figures joining hands', 'Relief over the four saints of the south hall.', 43.42, -744.69, 5.29, 41.8, trio, 'unknown', 'about 1900'),
  { ...part('weisse-figur', 'White winged figure', 'White half figure holding out two wings, on the garden wall beside the stairs.', -14.25, -771.35, -0.09, 200, white, 'unknown', ''), wall: 'maria-am-gestade' },
);
