import type { Work } from '../lib/work.ts';
import { forelock, mane, steed } from './equestrian.ts';
import { add, bearing, cloth, crisp, cross, figure, lerp, mul, norm, nude, roll, spline, strand, sub, SIDES, TAU, headOf, type Pose, type Sculpt, type V3 } from './jus-lib.ts';

/** Bearded sea god with four sea-horses on the podium of the stock exchange, after "Börse Wien 02/03" (Schottenring). Everything below the podium's top is cut away. */
const T = '#ecd09a';
type Horse = Parameters<typeof steed>[1];

/** rows of scales on a body part along c with radii r, turned to `up` */
function scales(s: Sculpt, c0: V3[], r0: number[], up: V3, size: number) {
  const c = spline(c0, 6), N = c.length - 1, rr = (i: number) => { const t = (i / N) * (r0.length - 1), k = Math.min(r0.length - 2, Math.floor(t)); return r0[k] + (r0[k + 1] - r0[k]) * (t - k); };
  let run = 0;
  for (let i = 1, row = 0; i < N; i++) {
    run += Math.hypot(...sub(c[i], c[i - 1])); if (run < size * 0.85) continue; run = 0; row++;
    const d = norm(sub(c[i + 1], c[i - 1])), x = norm(cross(up, d)), y = cross(d, x), r = rr(i), n = Math.max(5, Math.round((r * TAU) / (size * 1.25)));
    for (let k = 0; k < n; k++) { const a = ((k + (row % 2) * 0.5) / n) * TAU, q = add(mul(y, Math.cos(a)), mul(x, Math.sin(a))), p = add(c[i], mul(q, r * 0.97)); if (p[1] < -0.05) continue; s.limb(add(p, mul(d, -size * 0.5)), add(p, add(mul(d, size * 0.45), mul(q, size * 0.16))), size * 0.3, size * 0.42, { k: 0.006, squash: [q, 0.4] }); }
  }
}
/** forepart of a horse breaking out of the podium: x, z = its hip, ry = heading, pitch = how steeply it rears */
function seahorse(s: Sculpt, at: V3, ry: number, k: number, o: Partial<Horse> & Pick<Horse, 'neck' | 'head' | 'fl' | 'fr'>, side: 1 | -1, seed: number) {
  s.at({ pos: at, ry, scale: k }, () => s.piece(() => {
    const back = { arm: -20, gas: -30, can: -30, past: -20 };
    const h = steed(s, { hl: back, hr: back, girth: 1.04, cut: 1.25, stallion: false, hip: [0, 0, 0], ...o } as Horse);
    s.detail(() => { mane(s, h, side, 13, () => 0.15, { wave: 0.014, r: 0.036, back: 0.55, lift: 0.055, seed }); mane(s, h, -side as 1 | -1, 12, (t) => 0.2 - 0.05 * t, { wave: 0.02, r: 0.034, back: 0.5, seed: seed + 3 }); forelock(s, h, 5, 0.15, { sweep: 0.03 }); }, 0.03, 0.8);
    s.detail(() => scales(s, [h.B(0, 1.2, 0.34), h.B(0, 1.2, 0.1), h.B(0, 1.22, -0.2)], [0.33, 0.345, 0.32], h.up, 0.1), 0.026, 0.8);
    s.slab([0, -at[1] / k - 2, 0], [8, 4, 8], 0.001, { cut: true, k: 0.001 });
  }, 0.042));
}
/** coil of a fish tail rising behind the team, with its forked fin */
function coil(s: Sculpt, pts: V3[], r: number, up: V3) {
  s.piece(() => {
    const c = spline(pts, 5), n = c.length - 1, R = c.map((_, i) => r * (1 - 0.72 * (i / n)));
    s.tube(c, R, { k: 0.04 });
    s.detail(() => scales(s, pts, [r, r * 0.66, r * 0.3], up, 0.085), 0.026, 0.8);
    const e = c[n], d = norm(sub(e, c[n - 2])), x = norm(cross(up, d));
    for (const q of SIDES) for (let i = 0; i < 3; i++) { const v = norm(add(mul(d, 1 - i * 0.2), mul(x, q * (0.35 + i * 0.4)))); s.tube([e, add(e, mul(v, 0.17)), add(e, add(mul(v, 0.32), [0, 0.03, 0]))], [0.05, 0.055, 0.014], { k: 0.012 }); }
    s.slab([0, -1.02, 0], [6, 2, 4], 0.001, { cut: true, k: 0.001 });
  }, 0.04);
}
function god(s: Sculpt) {
  const C = 0.034;
  s.at({ pos: [0.03, -0.72, -0.06], scale: 1.5 }, () => figure(s, C, {
    dress: 'nude', muscle: 1.6, girth: 1.2, headScale: 1.14, hair: 'wavy', beard: 'long', age: 0.45, locks: { vol: 1.35 }, traits: { nose: 1.12, brow: 1.25, frown: 0.5 }, pelvis: [0, 0.96, 0], lean: 3, side: 3, twist: 5, head: { yaw: -5, pitch: 9 },
    footL: [0.34, 0.1, 0.2], footR: [-0.34, 0.1, 0.2], kneeL: [0.7, 0, 1], kneeR: [-0.7, 0, 1],
    handL: [0.36, 1.86, 0.18], elbowL: [1, -0.4, 0.3], fistL: true, handR: [-0.4, 1.68, 0.2], elbowR: [-1, -0.5, 0.2], fistR: true,
  } as Pose, (c) => {
    nude(c, { sex: false });
    // flowing hair and long parted beard
    const H = headOf(c);
    crisp(s, 0.0115, () => { for (const e of SIDES) for (let i = 0; i < 9; i++) { const u = i / 8; strand(s, [H(e * (0.05 + 0.04 * u), 0.1 - 0.03 * u, 0.05 - 0.15 * u), H(e * 0.115, 0.02, 0.03 - 0.14 * u), H(e * (0.125 + 0.02 * Math.sin(i * 2)), -0.09, 0.03 - 0.13 * u), H(e * (0.105 + 0.03 * Math.sin(i * 2 + 1)), -0.2 - 0.013 * i, 0.02 - 0.11 * u), H(e * (0.13 + 0.03 * Math.sin(i * 3)), -0.27 - 0.01 * i, 0.03 - 0.12 * u)], [0.01, 0.0145, 0.016, 0.014, 0.005], { k: 0.003 }); }
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; strand(s, [H(u * 0.05, -0.075, 0.085 - 0.03 * u * u), H(u * 0.062, -0.14, 0.11 - 0.03 * u * u), H(u * 0.05 + 0.012 * Math.sin(i * 2), -0.2, 0.1), H(u * 0.06, -0.255 + 0.03 * u * u, 0.095)], [0.018, 0.02, 0.018, 0.006], { k: 0.005 }); } });
    // cloth bunched like a rope round the loins, falling over the thighs
    const y = 1.05;
    roll(s, 1, Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * TAU; return [Math.sin(a) * 0.225, y + 0.012 * Math.sin(a * 3), Math.cos(a) * 0.19 + 0.01]; }), 0.045, 3);
    roll(s, 1, Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * TAU; return [Math.sin(a) * 0.235, y - 0.055 + 0.015 * Math.sin(a * 2 + 1), Math.cos(a) * 0.205 + 0.01]; }), 0.038, 7);
    const ringOf = (rx: number, rz: number, h: number, w = 0): V3[] => Array.from({ length: 15 }, (_, i): V3 => { const a = (-1 + (2 * i) / 14) * Math.PI * 0.98, q = 1 + w * Math.cos(a * 2 + Math.PI); return [Math.sin(a) * rx * q, h - 0.05 * Math.cos(a), Math.cos(a) * rz * q]; });
    cloth(s, C, 1, [ringOf(0.215, 0.19, y - 0.04), ringOf(0.3, 0.27, y - 0.2, 0.12), ringOf(0.36, 0.3, y - 0.38, 0.16), ringOf(0.4, 0.31, 0.4, 0.18)], { folds: 13, amp: 0.075, top: 0.5, seed: 5, hem: 0, drift: 1.2 });
    // its end hanging down in front
    cloth(s, C, 1, [[[-0.03, y, 0.22], [0.05, y + 0.01, 0.225], [0.12, y, 0.2]], [[-0.04, y - 0.22, 0.29], [0.05, y - 0.24, 0.31], [0.14, y - 0.2, 0.27]], [[-0.06, y - 0.42, 0.33], [0.04, y - 0.5, 0.35], [0.15, y - 0.38, 0.31]]], { folds: 5, amp: 0.06, top: 0.7, seed: 8, hem: 0.06, clear: 0.01 });
    // sunk below the knees
    s.slab([0, -0.52, 0], [4, 2, 4], 0.001, { cut: true, k: 0.001 });
  }));
}
function team(s: Sculpt) {
  s.tone = T; s.nearTris = 120000; s.farTris = 5200;
  // low sea swell on the podium out of which they break
  s.piece(() => { s.slab([0, 0.0, 0], [3.8, 0.1, 1.4], 0.03, { k: 0.03 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, x = Math.sin(a * 1.3) * 1.75, z = Math.cos(a) * 0.58, l = 0.2 + 0.1 * Math.sin(i * 5); s.tube([[x - l, 0.05, z + 0.05], [x, 0.11 + 0.05 * Math.sin(i * 3), z], [x + l, 0.05, z + 0.04]], [0.02, 0.07, 0.02], { k: 0.05 }); } }, 0.045);
  // outer horse on the viewer's left: springs away to the side, head level, mouth open
  seahorse(s, [-0.74, -0.55, -0.36], -66, 1.03, { pitch: 57, fl: { arm: 96, can: 2, past: -36, hoof: -52 }, fr: { arm: 124, can: 26, past: -22, hoof: -40 }, neck: { a0: 90, a1: 62, len: 0.82, yaw: -10, w: 1.1 }, head: { nose: 14, yaw: -14, size: 1.06, open: 1 } }, 1, 2);
  // the second upright, its head thrown up toward the god, one hoof lifted
  seahorse(s, [-0.62, -0.62, -0.36], -8, 1.0, { pitch: 62, fl: { arm: 52, can: 6, past: -14, hoof: -20, out: 0.35 }, fr: { arm: 128, can: 12, past: -40, hoof: -55, out: 0.3 }, neck: { a0: 96, a1: 84, len: 0.86, yaw: 8, w: 1.0 }, head: { nose: -26, yaw: 34, size: 1.04, open: 0.4 } }, -1, 4);
  god(s);
  // the third arches its neck beside him and turns its head back
  seahorse(s, [0.76, -0.62, -0.32], 12, 1.02, { pitch: 62, fl: { arm: 40, can: 2, past: -18, hoof: -24, out: 0.2 }, fr: { arm: 96, can: -20, past: -55, hoof: -70, out: 0.1 }, neck: { a0: 112, a1: 12, len: 1.0, yaw: -26, w: 1.12 }, head: { nose: 72, yaw: -30, size: 1.04 } }, 1, 6);
  // outer horse on the viewer's right, leaning back, nose in the air
  seahorse(s, [0.86, -0.52, -0.4], 62, 1.0, { pitch: 52, fl: { arm: 100, can: 34, past: 0, hoof: -20 }, fr: { arm: 44, can: -8, past: -34, hoof: -45 }, neck: { a0: 100, a1: 66, len: 0.86, yaw: 10, w: 1.08 }, head: { nose: -14, yaw: 12, size: 1.04, open: 0.7 } }, -1, 8);
  coil(s, [[-1.0, 0.1, -0.5], [-1.35, 0.42, -0.62], [-1.66, 0.5, -0.36], [-1.72, 0.2, -0.2]], 0.2, [0, 0, -1]);
  coil(s, [[-0.45, 0.1, -0.56], [-0.35, 0.5, -0.72], [-0.7, 0.78, -0.62], [-0.86, 0.62, -0.62]], 0.19, [0, 0, -1]);
  coil(s, [[0.5, 0.1, -0.56], [0.42, 0.5, -0.72], [0.78, 0.8, -0.64], [0.96, 0.66, -0.66]], 0.19, [0, 0, -1]);
  coil(s, [[1.1, 0.1, -0.5], [1.4, 0.44, -0.6], [1.7, 0.5, -0.34], [1.74, 0.22, -0.2]], 0.2, [0, 0, -1]);
}
void lerp;
export default [{ id: 'jus-boerse-neptun', name: 'Sea god with four sea-horses', about: 'A bearded sea god drives four rearing sea-horses out over the edge of the podium in the middle of the attic.', place: 'Alte Börse, attic', artist: '', year: 'about 1877', photo: 'jus-boerse-neptun', wall: 'context-1925', fixed: true, x: -271.48, z: -1034.58, y: 27.6, facing: bearing(214.5), also: [{ x: -218.37, z: -957.39, y: 27.6, facing: bearing(34.5) }], build: team }] satisfies Work[];
