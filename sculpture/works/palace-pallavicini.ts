import { add, mul, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { figure, flip, lady, oval, place, raptor, reclining, SIDES, TAU, tuba, turned, type Side } from './palace-lib.ts';

/** Zauner's figures on the Palais Pallavicini, after "Karyatiden Palais Pallavicini Wien 2019 a", "Karyatiden Josefsplatz Wien01" and "175L03000588" on Commons. */
const F = place([-189.2, -78.9], [-174.1, -31.2]);
const MID = 25.02;
const STONE = '#eeeae0';
const O = (sg: Side) => (x: number, y: number, z: number): V3 => [sg * x, y, z];

/** round capital with eggs, rosette and slab that the women carry; foot on the origin, for a body 1.8 m high */
function basket(s: Sculpt, y: number, x: number, z: number) {
  s.piece(() => {
    turned(s, [[0.13, y - 0.05], [0.145, y], [0.135, y + 0.02], [0.135, y + 0.075], [0.155, y + 0.085], [0.165, y + 0.11], [0.195, y + 0.17], [0.2, y + 0.19]], {}, x, z);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.ell([x + Math.sin(a) * 0.182, y + 0.14, z + Math.cos(a) * 0.182], [0.024, 0.032, 0.024], { k: 0.003 }); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; s.ball([x + Math.cos(a) * 0.022, y + 0.045 + Math.sin(a) * 0.022, z + 0.145], 0.015, { k: 0.002 }); }
  }, 0.018);
  s.block([x, y + 0.215, z], [0.43, 0.05, 0.43]);
}

/** two women arm in arm under their capitals; the outer one, on side sg, steadies hers with a raised hand and shows a bare leg */
function pair(s: Sculpt, sg: Side) {
  s.tone = STONE;
  s.nearTris = 110000;
  s.farTris = 6500;
  s.block([0, 0.03, 0.02], [1.24, 0.06, 0.8]);
  s.at({ pos: [0, 0.06, 0], scale: 1.36 }, () => {
    const o = O(sg);
    const base: HumanOpt = { female: true, headScale: 1.04, traits: { brow: 0.3 }, hair: 'long' };
    // inner woman
    s.at({ pos: [-sg * 0.21, 0, 0.05], ry: sg * 6 }, () => {
      const near = { hand: o(-0.06, 1.0, 0.23), elbow: o(-1, -0.2, -0.1) }, far = { hand: o(0.34, 1.12, -0.12), elbow: o(0.7, -0.4, -0.5) };
      const [l, r] = sg > 0 ? [far, near] : [near, far];
      lady(s, 0.034, sg > 0 ? -1 : 1, { ...base, side: 0, head: { yaw: sg * 34, pitch: 4 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, { seed: 5 }, ({ j }) => {
        // knotted end of the mantle in her hand
        const g = sg > 0 ? j.handR : j.handL;
        s.detail(() => {
          const k = add(g, o(0.09, 0.03, 0.03));
          s.ring(k, 0.055, 0.034, [sg * 0.3, 0.3, 1], { k: 0.012 });
          s.ell(add(k, o(0.06, 0.02, 0)), [0.07, 0.05, 0.045], { k: 0.012 });
          drape(s, [
            [add(k, [-0.05, -0.02, 0.02]), add(k, [0, -0.03, 0.05]), add(k, [0.05, -0.02, 0.02])],
            [add(k, [-0.07, -0.2, 0.02]), add(k, [0, -0.2, 0.06]), add(k, [0.07, -0.2, 0.02])],
            [add(k, [-0.08, -0.4, 0.0]), add(k, [0, -0.44, 0.04]), add(k, [0.08, -0.37, 0.0])],
          ], { folds: 4, amp: 0.035, top: 0.6, seed: 3, hem: 0.05, thick: 0.024 });
        }, 0.024);
        basket(s, j.head[1] + 0.13, j.head[0], j.head[2] - 0.01);
      });
    });
    // outer woman
    s.at({ pos: [sg * 0.2, 0, 0], ry: sg * 10 }, () => {
      const up = { hand: o(0.27, 1.98, 0.06), elbow: o(1, 0.1, 0.25) }, in_ = { hand: o(-0.3, 1.14, -0.12), elbow: o(-0.7, -0.4, -0.5) };
      const [l, r] = sg > 0 ? [up, in_] : [in_, up];
      const f1 = o(0.14, 0.07, 0.16), f2 = o(-0.06, 0.07, -0.02);
      figure(s, 0.034, {
        ...base, side: -sg * 5, head: { yaw: -sg * 34, pitch: 4 }, toes: 12, footL: sg > 0 ? f1 : f2, footR: sg > 0 ? f2 : f1, kneeL: [0.15, 0, 1], kneeR: [-0.15, 0, 1],
        handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
      }, ({ j, F: on }) => {
        const cl = (g: V3[][], q: Parameters<typeof drape>[2]) => s.detail(() => drape(s, flip(sg, g), { thick: 0.028, hem: 0.03, ...q }), 0.026, 0.8);
        // skirt parted over the free leg
        const slit = (y: number, rx: number, rz: number, a: number, b: number, z = 0): V3[] => hoop([0, y, z], rx, rz, a, b, 16);
        cl([slit(1.05, 0.165, 0.13, 62, 385), slit(0.92, 0.2, 0.165, 66, 385), slit(0.5, 0.21, 0.2, 92, 385, 0.02), slit(0.03, 0.25, 0.24, 108, 380, 0.01)], { folds: 15, amp: 0.045, top: 0.3, seed: 6, drift: 0.8 });
        // overfold falling from the hip in a slant
        cl([
          [[-0.18, 1.1, 0.1], [0, 1.08, 0.17], [0.18, 1.06, 0.1], [0.2, 1.05, -0.08]],
          [[-0.22, 0.92, 0.13], [0, 0.88, 0.21], [0.2, 0.86, 0.14], [0.24, 0.86, -0.08]],
          [[-0.23, 0.64, 0.14], [0.01, 0.72, 0.22], [0.2, 0.78, 0.15], [0.26, 0.6, -0.1]],
        ], { folds: 10, amp: 0.04, top: 0.5, seed: 4, drift: 1.4, hem: 0.05 });
        cl([
          [add(sg > 0 ? j.shoulderR : [-j.shoulderL[0], j.shoulderL[1], j.shoulderL[2]], [0, 0.07, 0.02]), [0, 1.36, 0.16], [0.14, 1.36, 0.1]],
          [[-0.17, 1.26, 0.12], [0, 1.24, 0.19], [0.17, 1.24, 0.12]],
          [[-0.16, 1.06, 0.12], [0, 1.05, 0.18], [0.17, 1.05, 0.12]],
        ], { folds: 10, amp: 0.02, top: 0.7, seed: 4 });
        s.tube(Array.from({ length: 9 }, (_, i) => on(-0.13 + i * 0.0325, 0.17, 0.004)), 0.016, { k: 0.006 });
        s.ring([j.neck[0], j.neck[1] + 0.02, j.neck[2] + 0.005], 0.062, 0.008, [0, 1, 0.3], { k: 0.003 });
        basket(s, j.head[1] + 0.13, j.head[0], j.head[2] - 0.01);
      });
    });
  });
}

/** Apollo with the lyre, left, and Fame with the trumpet, right, leaning on the block under the eagle */
function resting(s: Sculpt, sg: Side) {
  s.tone = '#b3aa96';
  s.nearTris = 60000;
  s.farTris = 4000;
  const o = O(sg);
  const lean = { hand: o(-0.52, 0.5, 0.12), elbow: o(-0.5, 0.2, -1) }, out = sg > 0 ? { hand: o(0.62, 1.12, 0.22), elbow: o(0.3, -1, 0.1) } : { hand: o(0.4, 0.98, 0.26), elbow: o(0.6, -1, 0) };
  const [l, r] = sg > 0 ? [out, lean] : [lean, out];
  const man: HumanOpt = sg < 0 ? { female: false, muscle: 0.8, hair: 'curly', hat: 'laurel' } : { hair: 'bun' };
  s.at({ scale: 1.6 }, () => {
    s.piece(() => { s.ell([sg * 0.05, 0.04, -0.02], [0.42, 0.2, 0.26], { k: 0.04 }); s.ell([sg * 0.5, -0.04, 0], [0.5, 0.12, 0.24], { k: 0.04 }); }, 0.06);
    reclining(s, 0.045, sg, {
      ...man, side: sg * 14, lean: -2, head: { yaw: -sg * 48, pitch: -4 }, footL: sg > 0 ? o(1.1, -0.06, 0.16) : o(0.84, 0, 0.3), footR: sg > 0 ? o(0.84, 0, 0.3) : o(1.1, -0.06, 0.16),
      handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
    }, ({ j }) => {
      if (sg > 0) {
        const g = j.gripL;
        s.detail(() => tuba(s, add(g, [-0.16, -0.05, 0.02]), add(g, [0.3, 0.3, 0.04]), 0.026), 0.022);
      } else s.detail(() => {
        const c = add(j.gripR, [0, 0.06, 0.05]);
        s.ell(add(c, [0, -0.2, 0]), [0.14, 0.08, 0.05], { m: 'gold', k: 0.006 });
        for (const e of SIDES) s.tube([add(c, [e * 0.1, -0.17, 0]), add(c, [e * 0.16, 0, 0]), add(c, [e * 0.1, 0.16, 0]), add(c, [e * 0.15, 0.24, 0])], [0.03, 0.026, 0.022, 0.03], { m: 'gold', k: 0.006 });
        s.tube([add(c, [-0.13, 0.17, 0]), add(c, [0.13, 0.17, 0])], 0.02, { m: 'gold', k: 0.004 });
        for (const x of [-0.05, 0, 0.05]) s.tube([add(c, [x, -0.18, 0.02]), add(c, [x, 0.17, 0.02])], 0.013, { m: 'gold', k: 0.002 });
      }, 0.022);
    }, sg < 0);
  });
}

/** crowned double eagle of copper with the gilded arms on its breast and the Golden Fleece */
function eagle(s: Sculpt) {
  const c = '#3f7266';
  s.tone = c;
  s.nearTris = 110000;
  s.farTris = 7000;
  s.block([0, 0.13, -0.05], [1.95, 0.26, 0.95], '#7f9a90');
  s.block([0, 0.34, -0.05], [1.7, 0.18, 0.8], '#7f9a90');
  s.at({ pos: [0, 0.5, -0.02], scale: 1.95 }, () => raptor(s, 0.045, { heads: 2, span: 0.72, rise: 1.25, m: c }));
  s.piece(() => {
    s.ell([0, 1.62, 0.42], [0.46, 0.56, 0.17], { m: 'gold', k: 0.01 });
    s.tube(oval([0, 1.62, 0.46], 0.47, 0.57), 0.045, { m: 'gold', k: 0.006 });
    // chief with three joined crosses over nine squares, dark ones between the gold
    const plate = (x: number, y: number, w: number, h: number, up: number, m: string) => s.shape((px, py, pz) =>
      Math.max((Math.hypot(px / 0.46, (py - 1.62) / 0.56, (pz - 0.42) / 0.17) - 1) * 0.17 - up, Math.abs(px - x) - w / 2, Math.abs(py - y) - h / 2, 0.44 - pz), [x, y, 0.55], Math.hypot(w, h) / 2 + 0.08, { m, k: 0.002 });
    for (let i = 0; i < 9; i++) plate(((i % 3) - 1) * 0.285, 1.77 - Math.floor(i / 3) * 0.25, 0.27, 0.235, 0.012, i % 2 ? '#6f5a25' : i === 4 ? '#8a6a4a' : 'gold');
    plate(0, 2.02, 0.5, 0.2, 0.008, '#7d6528');
    plate(0, 2.015, 0.36, 0.035, 0.022, 'gold');
    for (const x of [-0.11, 0, 0.11]) plate(x, 2.015, 0.04, 0.14, 0.022, 'gold');
  }, 0.018);
  s.at({ pos: [0, 2.2, 0.36] }, () => s.piece(() => {
    for (const [y, t] of [[0, 0.034], [0.09, 0.024]]) s.ring([0, y, 0], 0.33 + y * 0.15, t, [0, 1, 0], { m: 'gold', k: 0.004 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, p = (r: number, y: number, d = 0): V3 => [Math.sin(a + d) * r, y, Math.cos(a + d) * r];
      s.ball(p(0.345, 0.045), 0.026, { m: 'gold', k: 0.003 });
      s.tube([p(0.345, 0.1), p(0.37, 0.2), p(0.4, 0.27)], [0.022, 0.016, 0.014], { m: 'gold', k: 0.003 });
      s.ball(p(0.405, 0.3), i % 2 ? 0.026 : 0.04, { m: 'gold', k: 0.004 });
      s.tube([p(0.36, 0.17, 0.02), p(0.36, 0.12, 0.26), p(0.36, 0.17, 0.5)], 0.013, { m: 'gold', k: 0.003 });
    }
  }, 0.018));
  for (const e of SIDES) s.at({ pos: [e * 0.33, 2.78, 0.16] }, () => s.piece(() => {
    s.ring([0, 0, 0], 0.13, 0.022, [0, 1, 0], { m: 'gold', k: 0.004 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.tube([[Math.sin(a) * 0.13, 0, Math.cos(a) * 0.13], [Math.sin(a) * 0.16, 0.13, Math.cos(a) * 0.16]], [0.035, 0.012], { m: 'gold', k: 0.004 }); s.ball([Math.sin(a) * 0.162, 0.15, Math.cos(a) * 0.162], 0.022, { m: 'gold', k: 0.002 }); }
  }, 0.022));
  // tail spread below the arms
  s.piece(() => { for (let i = -4; i <= 4; i++) { const a = i * 0.27, r = 0.78 - Math.abs(i) * 0.02; s.tube([[Math.sin(a) * 0.12, 1.1, 0.2], [Math.sin(a) * r * 0.6, 1.1 - Math.cos(a) * r * 0.6, 0.36 - Math.abs(i) * 0.012], [Math.sin(a) * r, 1.1 - Math.cos(a) * r, 0.42 - Math.abs(i) * 0.02]], [0.05, 0.085, 0.045], { m: c, k: 0.008, squash: [[0, 0.3, 1], 0.4] }); } }, 0.024);
  s.piece(() => {
    const chain = oval([0, 1.62, 0.44], 0.56, 0.7, 0.44, 1.06, 26).map(([x, y, z]): V3 => [x, y, z + 0.11 * (1 - Math.abs(x) / 0.56)]);
    s.tube(chain, 0.013, { m: 'gold', k: 0.004 });
    chain.forEach((p, i) => (i % 2 ? s.ring(p, 0.042, 0.016, [0, 0, 1], { m: 'gold', k: 0.004 }) : s.ell(p, i % 4 ? [0.03, 0.03, 0.026] : [0.046, 0.054, 0.034], { m: 'gold', k: 0.004 })));
    // the ram's skin
    s.tube([[0, 0.86, 0.56], [0, 0.74, 0.58]], 0.04, { m: 'gold', k: 0.006 });
    s.tube([[-0.13, 0.52, 0.55], [-0.08, 0.7, 0.58], [0.06, 0.72, 0.58], [0.14, 0.52, 0.55]], [0.03, 0.06, 0.06, 0.03], { m: 'gold', k: 0.012 });
    s.tube([[0.05, 0.72, 0.58], [0.13, 0.68, 0.6]], [0.045, 0.03], { m: 'gold', k: 0.008 });
  }, 0.026);
}

const work = (w: Omit<Work, 'place' | 'artist' | 'year' | 'photo' | 'fixed'>): Work => ({ place: 'Josefsplatz 5', artist: 'Franz Anton Zauner', year: '1786', photo: 'palais-pallavicini', fixed: true, ...w });
const about = 'Zauner carved the women at the gate and the figures on the attic for the palace that Johann Ferdinand Hetzendorf von Hohenberg built for Count Fries.';
export default works(
  work({ id: 'pallavicini-caryatids-left', name: 'Caryatids at the gate, left', about, ...F(MID - 2.05, 1.36, 0.92, -14), build: (s) => pair(s, -1) }),
  work({ id: 'pallavicini-caryatids-right', name: 'Caryatids at the gate, right', about, ...F(MID + 2.05, 1.36, 0.92, 14), build: (s) => pair(s, 1) }),
  work({ id: 'pallavicini-apollo', name: 'Resting youth with lyre', about, ...F(MID - 2.45, 20.6, -0.1), build: (s) => resting(s, -1) }),
  work({ id: 'pallavicini-fame', name: 'Fame with her trumpet', about, ...F(MID + 2.45, 20.6, -0.1), build: (s) => resting(s, 1) }),
  work({ id: 'pallavicini-eagle', name: 'Double eagle with the arms', about, ...F(MID, 21.5, -0.1), build: eagle }),
);
