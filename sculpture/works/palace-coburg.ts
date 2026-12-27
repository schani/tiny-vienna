import { add, mul, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { bowCrown, collar, lady, lionHead, lionRelief, many, paw, pinion, place, reclining, SIDES, TAU, type Side } from './palace-lib.ts';

/** Attic of the Palais Coburg toward the garden, after "Palais Coburg Vienna June 2006 449" on Commons, where one metre is 163 pixels. */
const STONE = '#dcdad3';

/** lion with a crown, upright beside the shield at its inner side; e = side it stands on */
function rampant(s: Sculpt, e: Side) {
  const O = (x: number, y: number, z: number): V3 => [e * x, y, z];
  const T = (pts: V3[], r: number[], k = 0.04) => { const p = spline(pts, 4); s.tube(p, p.map((_, i) => { const u = (i / (p.length - 1)) * (r.length - 1), n = Math.min(r.length - 2, Math.floor(u)); return r[n] + (r[n + 1] - r[n]) * (u - n); }), { k }); };
  s.piece(() => {
    T([O(1.72, 0.42, 0), O(1.5, 0.6, 0.02), O(1.3, 0.86, 0.04), O(1.2, 1.12, 0.06)], [0.17, 0.17, 0.2, 0.22], 0.06);
    s.detail(() => { for (let i = 0; i < 5; i++) s.tube([O(1.36 + i * 0.05, 0.92 - i * 0.05, 0.19), O(1.44 + i * 0.05, 0.78 - i * 0.05, 0.2), O(1.5 + i * 0.05, 0.62 - i * 0.03, 0.14)], 0.018, { k: 0.03 }); }, 0.03);
    // hind legs: one stretched back, one under the body
    T([O(1.7, 0.46, 0.1), O(1.78, 0.3, 0.16), O(1.9, 0.2, 0.12), O(1.98, 0.07, 0.14)], [0.17, 0.12, 0.065, 0.06]);
    T([O(1.6, 0.44, -0.08), O(1.38, 0.32, 0), O(1.28, 0.24, -0.08), O(1.24, 0.07, 0)], [0.17, 0.12, 0.07, 0.06]);
    paw(s, O(1.98, 0.06, 0.16), [-e * 0.5, 0, 1], [0, 1, 0], 0.075, 0.03);
    paw(s, O(1.24, 0.06, 0.02), [-e * 0.6, 0, 1], [0, 1, 0], 0.075, 0.03);
    // forelegs on the edge of the shield
    T([O(1.18, 1.1, 0.16), O(1.02, 0.98, 0.24), O(0.86, 0.88, 0.24)], [0.11, 0.08, 0.06]);
    T([O(1.24, 0.98, 0.2), O(1.06, 0.78, 0.28), O(0.86, 0.66, 0.25)], [0.11, 0.08, 0.06]);
    paw(s, O(0.84, 0.88, 0.25), [-e, 0, 0.2], [0, 0, 1], 0.07, 0.028);
    paw(s, O(0.84, 0.66, 0.26), [-e, -0.2, 0.2], [0, 0, 1], 0.07, 0.028);
    // tail curling up behind
    T([O(1.84, 0.4, -0.06), O(2.02, 0.42, -0.08), O(2.06, 0.62, -0.08), O(1.92, 0.76, -0.08), O(1.88, 0.92, -0.06)], [0.045, 0.035, 0.032, 0.035, 0.06], 0.015);
    // mane down the chest
    s.detail(() => {
      for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) {
        const a = -1.2 + i * 0.4 + (r % 2) * 0.2, y = 1.42 - r * 0.12, w = 0.19 - r * 0.012;
        const c = O(1.24 + r * 0.02 - e * 0, y, 0.08);
        const d: V3 = [Math.sin(a) * w, 0, Math.cos(a) * w];
        s.tube([add(c, d), add(c, [d[0] * 1.2 + 0.02, -0.08, d[2] * 1.16]), add(c, [d[0] * 1.08 - 0.02, -0.17, d[2] * 1.08])], [0.034, 0.042, 0.012], { k: 0.01 });
      }
    }, 0.026, 0.7);
  }, 0.04);
  s.at({ pos: O(1.24, 1.5, 0.12), scale: 1.32 }, () => s.piece(() => lionHead(s, [0, 0, 0], [e * 0.12, -0.05, 1], [0, 1, 0], 0.45, 0.02), 0.03));
  s.at({ pos: O(1.24, 1.66, 0.06) }, () => s.piece(() => bowCrown(s, 0.13, undefined, STONE), 0.02));
}

function arms(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 130000;
  s.farTris = 6500;
  // mantle hung from two knots under the crown
  s.piece(() => {
    s.slab([0, 0.8, -0.08], [1.5, 1.5, 0.1], 0.04, { k: 0.03 });
    drape(s, [
      [[-0.74, 1.78, 0], [-0.4, 1.86, 0.02], [0, 2.02, 0.04], [0.4, 1.86, 0.02], [0.74, 1.78, 0]],
      [[-0.68, 1.6, 0.06], [-0.4, 1.6, 0.14], [0, 1.88, 0.1], [0.4, 1.6, 0.14], [0.68, 1.6, 0.06]],
      [[-0.66, 1.5, 0.02], [-0.42, 1.46, 0.08], [0, 1.74, 0.02], [0.42, 1.46, 0.08], [0.66, 1.5, 0.02]],
    ], { folds: 13, amp: 0.05, top: 0.8, seed: 4, clear: false, thick: 0.035 });
    for (const e of SIDES) {
      s.ell([e * 0.76, 1.78, 0.02], [0.2, 0.15, 0.13], { k: 0.02 });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.tube([[e * 0.76, 1.78, 0.14], [e * 0.76 + Math.cos(a) * 0.1, 1.78 + Math.sin(a) * 0.08, 0.14], [e * 0.76 + Math.cos(a) * 0.18, 1.78 + Math.sin(a) * 0.13, 0.05]], [0.014, 0.022, 0.02], { k: 0.01 }); }
      drape(s, [
        [[e * 0.66, 1.68, 0.04], [e * 0.76, 1.68, 0.08], [e * 0.86, 1.68, 0.02]],
        [[e * 0.68, 1.0, 0.04], [e * 0.8, 1.0, 0.1], [e * 0.92, 1.0, 0]],
        [[e * 0.62, 0.3, 0.06], [e * 0.82, 0.24, 0.12], [e * 0.98, 0.34, 0]],
        [[e * 0.4, -0.02, 0.04], [e * 0.7, -0.02, 0.1], [e * 0.86, 0.02, 0]],
      ], { folds: 6, amp: 0.05, top: 0.8, seed: 6 + e, clear: false, thick: 0.035 });
    }
  }, 0.04);
  s.piece(() => {
    s.slab([0, 0.92, 0.04], [0.82, 0.92, 0.18], 0.08, { k: 0.01 });
    s.ell([0, 0.5, 0.05], [0.4, 0.16, 0.09], { k: 0.03 });
    const z = 0.135;
    for (const x of [-0.14, 0.14]) s.slab([x, 0.9, z], [0.012, 0.86, 0.02], 0.002, { k: 0.002 });
    for (const y of [0.64, 0.92, 1.2]) s.slab([0, y, z], [0.8, 0.012, 0.02], 0.002, { k: 0.002 });
    // quarters: lions, bars and the crancelin in the middle
    for (const [i, x] of [-0.27, 0, 0.27].entries()) for (const [k, y] of [0.52, 0.78, 1.06, 1.28].entries()) {
      if ((i + k) % 3 === 1) for (let n = -1; n <= 1; n++) s.slab([x, y + n * 0.05, z], [0.22, 0.02, 0.022], 0.004, { k: 0.002 });
      else s.at({ pos: [x, y - 0.2, z], scale: 0.4 }, () => s.detail(() => lionRelief(s, (x, y, d) => [x, y, d]), 0.007));
    }
    const ring: V3[] = [[0, 0.24, 0.16], [0.34, 0.32, 0.14], [0.5, 0.56, 0.12], [0.53, 0.95, 0.1], [0.5, 1.3, 0.1], [0.3, 1.5, 0.1], [0, 1.54, 0.1], [-0.3, 1.5, 0.1], [-0.5, 1.3, 0.1], [-0.53, 0.95, 0.1], [-0.5, 0.56, 0.12], [-0.34, 0.32, 0.14], [0, 0.24, 0.16]];
    collar(s, ring, 0.105, STONE);
  }, 0.02);
  s.at({ pos: [0, 2.02, 0.02] }, () => s.piece(() => bowCrown(s, 0.32, STONE, STONE), 0.026));
  for (const e of SIDES) rampant(s, e);
}

/** the four designs of the six standing women: crowned with sword and lion, helmeted, two in mantles */
function standing(s: Sculpt, k: number) {
  s.tone = STONE;
  s.nearTris = 28000;
  s.farTris = 1500;
  s.at({ pos: [0, 0.12, 0], scale: 1.14 }, () => {
    s.block([0, -0.05, 0.02], [0.6, 0.1, 0.54]);
    const o: HumanOpt[] = [
      { hair: 'long', hat: 'crown', head: { yaw: 6, pitch: 4 }, handR: [0.08, 1.12, 0.2], elbowR: [-1, 0, 0.2], handL: [-0.08, 1.2, 0.24], elbowL: [1, 0, 0.2] },
      { hair: 'long', hat: 'helmet', head: { yaw: -8, pitch: 4 }, handR: [-0.02, 1.36, 0.2], elbowR: [-1, 0, 0.1], handL: [0.26, 1.0, 0.1], elbowL: [1, 0, -0.2], cloak: { hem: 0.3, wide: 0.36 } },
      { hair: 'bun', head: { yaw: 18, pitch: 6 }, handR: [-0.24, 1.0, 0.16], elbowR: [-1, 0, -0.1], handL: [0.12, 1.26, 0.24], elbowL: [1, -0.5, 0] },
      { hair: 'long', hat: 'laurel', head: { yaw: -16, pitch: 4 }, handR: [-0.2, 1.24, 0.2], elbowR: [-1, -0.5, 0], handL: [0.26, 0.98, 0.1], elbowL: [1, 0, -0.2] },
    ];
    lady(s, 0.044, k % 2 ? 1 : -1, o[k], { seed: 4 + k }, ({ j }) => {
      if (k === 0) {
        const g = lerp3(j.handL, j.handR);
        s.tube([add(g, [0, 0.26, 0.04]), add(g, [0, 0.06, 0.05])], 0.022, { k: 0.004 });
        s.slab(add(g, [0, 0.05, 0.05]), [0.2, 0.03, 0.03], 0.01, { k: 0.004 });
        s.tube([add(g, [0, 0.04, 0.05]), add(g, [-0.02, -0.98, 0.14])], [0.035, 0.022], { k: 0.004, squash: [[0, 0, 1], 0.4] });
      }
      if (k === 2) s.slab(add(j.handL, [-0.02, 0.05, 0.03]), [0.2, 0.27, 0.05], 0.01, { k: 0.006, rz: -14 });
      if (k === 3) s.tube([add(j.handR, [0, -0.02, 0.02]), add(j.handR, [-0.03, 0.26, 0.06])], [0.026, 0.03], { k: 0.006 });
      if (k === 1) { s.ell([0.36, 0.42, 0.02], [0.06, 0.34, 0.24], { k: 0.01 }); s.ring([0.41, 0.42, 0.02], 0.16, 0.014, [1, 0, 0], { k: 0.006 }); }
    });
    if (k === 0) s.at({ pos: [-0.26, 0, 0.14], scale: 0.62 }, () => s.piece(() => {
      s.ell([0, 0.16, -0.12], [0.2, 0.18, 0.3], { k: 0.05 });
      for (const e of SIDES) { s.tube([[e * 0.12, 0.2, 0], [e * 0.13, 0.08, 0.12], [e * 0.13, 0.05, 0.3]], [0.09, 0.06, 0.06], { k: 0.03 }); paw(s, [e * 0.13, 0.05, 0.28], [0, 0, 1], [0, 1, 0], 0.06, 0.03); }
      lionHead(s, [0, 0.42, 0.06], [0.2, -0.1, 1], [0, 1, 0], 0.2, 0.026);
    }, 0.04));
  });
}
const lerp3 = (a: V3, b: V3): V3 => mul(add(a, b), 0.5);

/** winged genius writing on a tablet, left; veiled woman with torch and book, right */
function lying(s: Sculpt, sg: Side) {
  s.tone = STONE;
  s.nearTris = 52000;
  s.farTris = 2800;
  s.at({ scale: 1.42 }, () => {
    s.piece(() => { s.slab([sg * 0.2, 0.0, -0.02], [1.6, 0.24, 0.42], 0.05, { k: 0.03 }); }, 0.05);
    if (sg < 0) {
      reclining(s, 0.042, -1, { female: false, hair: 'curly', muscle: 0.8, head: { yaw: 40, pitch: -6 }, handR: [-0.44, 0.78, 0.28], elbowR: [-1, -0.4, 0], handL: [0.24, 0.86, 0.22], elbowL: [1, 0, -0.1] }, ({ j }) => {
        s.slab([0.2, 0.62, 0.3], [0.3, 0.5, 0.05], 0.012, { k: 0.004, rz: -4 });
        s.tube([add(j.handR, [0, -0.02, 0]), add(j.handR, [-0.08, 0.1, 0.06])], 0.01, { k: 0.003 });
      }, true);
      for (const e of SIDES) s.piece(() => pinion(s, [e * 0.1, 0.86, -0.14], [e * 0.55, 0.75, -0.1], [e * 0.3, -1, -0.1], 0.42, 0.034), 0.036);
    } else {
      reclining(s, 0.042, 1, { hat: 'hood', head: { yaw: -10, pitch: 4 }, handR: [-0.34, 0.64, 0.24], elbowR: [-1, 0, 0], handL: [0.32, 0.78, 0.28], elbowL: [1, 0, 0] }, ({ j }) => {
        const g = j.handR;
        s.tube([add(g, [0, -0.36, 0]), add(g, [0, 0.12, 0]), add(g, [0, 0.2, 0])], [0.018, 0.026, 0.05], { k: 0.005 });
        for (let i = 0; i < 4; i++) s.tube([add(g, [0, 0.2, 0]), add(g, [Math.sin(i * 1.6) * 0.04, 0.28, Math.cos(i * 1.6) * 0.04]), add(g, [Math.sin(i * 1.6 + 1) * 0.015, 0.38, 0])], [0.03, 0.03, 0.008], { k: 0.01 });
        for (const e of SIDES) s.slab([0.36 + e * 0.12, 0.84, 0.3 - e * 0.01], [0.24, 0.3, 0.035], 0.008, { k: 0.003, ry: e * 14, rz: -5 });
      });
    }
  });
}

const LEN = Math.hypot(20.78, 17.36), P = place([490.51, 47.57], [511.29, 30.21]);
const at = (i: number) => 0.7 + (i * (LEN - 1.4)) / 7;
const co = (w: Omit<Work, 'artist' | 'year' | 'photo' | 'fixed' | 'about' | 'place'>): Work => ({ place: 'Coburgbastei 4', artist: 'Unknown', year: '1864', photo: 'palais-coburg', fixed: true, about: 'On the attic of the palace built for Ferdinand of Saxe-Coburg-Gotha-Koháry, over the year MDCCCLXIV.', ...w });

export default works(
  co({ id: 'coburg-arms', name: 'Arms of Saxe-Coburg-Gotha', ...P(LEN / 2, 26.6, -0.5), build: arms }),
  ...([[2], [5], [0, 6], [1, 7]].map((n, k) => co({ id: `coburg-figure-${k + 1}`, name: 'Figure on the attic', ...many(n.map((i) => P(at(i), 25.62, -0.55))), build: (s: Sculpt) => standing(s, k) }))),
  co({ id: 'coburg-lying-left', name: 'Genius with a tablet', ...P(LEN / 2 - 2.85, 26.2, -0.5), build: (s) => lying(s, -1) }),
  co({ id: 'coburg-lying-right', name: 'Woman with book and torch', ...P(LEN / 2 + 2.85, 26.2, -0.5), build: (s) => lying(s, 1) }),
);
