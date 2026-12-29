import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { crag } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { forelock, locks, steed } from './equestrian.ts';
import { bearing, cloth, figure, type Pose, type Side } from './ringhaus-lib.ts';

/** Horse tamers at the foot of the ramps of the Parliament (Josef Lax, 1897 and 1900). The horse rears toward +z, the man strides beside it on side m. */
type Horse = Parameters<typeof steed>[1];
const SH = 1.3, SM = 1.52, HX = -0.36;
interface Tamer { horse: Horse; tail: V3[]; man: Pose; pos: V3; ry: number; /** horse moved along the plinth */ hz: number; cape?: boolean }

/** mirrors a pose written for the own left side */
const turn = (o: Pose, m: Side): Pose => {
  if (m > 0) return o;
  const f = (p?: V3): V3 | undefined => (p ? [-p[0], p[1], p[2]] : undefined);
  const h = (p: Pose['palmL']) => (p ? { ...p, palm: f(p.palm), dir: f(p.dir) } : undefined);
  return {
    ...o, side: -(o.side ?? 0), twist: -(o.twist ?? 0), head: { yaw: -(o.head?.yaw ?? 0), pitch: o.head?.pitch, tilt: -(o.head?.tilt ?? 0) }, pelvis: f(o.pelvis),
    footL: f(o.footR), footR: f(o.footL), kneeL: f(o.kneeR), kneeR: f(o.kneeL), handL: f(o.handR), handR: f(o.handL), elbowL: f(o.elbowR), elbowR: f(o.elbowL),
    holdL: f(o.holdR), holdR: f(o.holdL), palmL: h(o.palmR), palmR: h(o.palmL), fistL: o.fistR, fistR: o.fistL,
  };
};
const swap = (o: Horse, m: Side): Horse => {
  if (m > 0) return o;
  const l = (q: Horse['fl']): Horse['fl'] => ({ ...q, ...(q.on ? { on: [-q.on[0], q.on[1], q.on[2]] as V3 } : {}), ...(q.e ? { e: [-q.e[0], q.e[1], q.e[2]] as V3 } : {}) });
  return { ...o, fl: l(o.fr), fr: l(o.fl), hl: l(o.hr), hr: l(o.hl), neck: { ...o.neck, yaw: -(o.neck.yaw ?? 0) }, head: { ...o.head, yaw: -(o.head.yaw ?? 0), tilt: -(o.head.tilt ?? 0) } };
};

/** short bristling mane: tufts standing up along the crest */
function crest(s: Sculpt, h: ReturnType<typeof steed>) {
  for (let i = 0; i < 30; i++) {
    const t = 0.12 + 0.87 * (i / 29), e = i % 2 ? 1 : -1, L = 0.105 * (0.8 + 0.4 * Math.abs(Math.sin(i * 2.3))) * (t < 0.3 ? 0.6 + t : 1);
    const p = h.N(t, e * 0.12, 0.9), up = norm(sub(h.N(t, 0, 1.4), h.N(t, 0, 0.6))), al = norm(sub(h.N(Math.max(0, t - 0.1), 0, 1), h.N(Math.min(1, t + 0.1), 0, 1)));
    const side = norm(sub(h.N(t, e, 0.8), h.N(t, 0, 0.8)));
    s.tube([p, add(p, add(mul(up, L * 0.65), mul(side, 0.012))), add(p, add(mul(up, L), add(mul(al, 0.05), mul(side, 0.03 + 0.012 * Math.sin(i * 1.7)))))], [0.034, 0.029, 0.01], { k: 0.007 });
  }
}
function tamer(s: Sculpt, t: Tamer, m: Side) {
  s.tone = 'bronze'; s.nearTris = 60000; s.farTris = 4200;
  const q = (x: number, y: number, z: number): V3 => [m * x, y, z];
  s.stack([{ w: 2.05, d: 3.1, h: 0.2 }], 0);
  crag(s, [0, 0.14, -0.1], [0.92, 0.17, 1.4], { n: 8, seed: m > 0 ? 3 : 5, cell: 0.05 });
  crag(s, [m * -0.42, 0.2, 0.3], [0.36, 0.26, 0.5], { n: 5, seed: 8, cell: 0.05 });
  let jaw: V3 = [0, 0, 0];
  s.at({ pos: [m * HX, 0.14, t.hz], scale: SH }, () => s.piece(() => {
    const h = steed(s, swap(t.horse, m)), d = h.dock, J = h.H(0.42, m * 0.05, -0.14);
    jaw = [J[0] * SH + m * HX, J[1] * SH + 0.14, J[2] * SH + t.hz];
    s.detail(() => {
      crest(s, h);
      forelock(s, h, 7, 0.15, { sweep: m * 0.02 });
      locks(s, [add(d, [0, 0, 0.07]), ...t.tail.map(([x, y, z]) => add(d, q(x, y, z)))], [0.055, 0.07, 0.095, 0.12, 0.1, 0.07, 0.02], 13, { wave: 0.05, seed: 2 });
    }, 0.03, 0.8);
  }, 0.046));
  const man = turn(t.man, m);
  if (t.cape) {
    // his hand at the horse's jaw
    const a = (m * t.ry * Math.PI) / 180, [x, y, z] = [jaw[0] - m * t.pos[0], jaw[1] - t.pos[1], jaw[2] - t.pos[2]].map((v) => v / SM);
    const g: V3 = [x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a)];
    if (m > 0) man.handR = g; else man.handL = g;
  }
  s.at({ pos: [m * t.pos[0], t.pos[1], t.pos[2]], ry: m * t.ry, scale: SM }, () => figure(s, 0.04, {
    dress: 'nude', muscle: 1.6, girth: 1.08, headScale: 1.02, ...man,
  }, (c) => {
    const { j } = c, cell = 0.04, F = (x: number, y: number, z: number): V3 => add(j.pelvis, q(x, y, z));
    // o = outer arm (own left when m = 1), i = arm at the horse
    const I = m > 0 ? j.shoulderR : j.shoulderL, K = m > 0 ? j.kneeR : j.kneeL;
    // cloth slung round the loins, tightly drawn over the thigh towards the horse
    cloth(s, cell * 0.8, 1, [
      [F(-0.17, 0.06, -0.1), F(-0.17, 0.05, 0.07), F(-0.02, 0.0, 0.15), F(0.13, 0.06, 0.09), F(0.17, 0.1, -0.03)],
      [F(-0.21, -0.05, -0.1), F(-0.2, -0.07, 0.11), F(-0.03, -0.11, 0.17), F(0.13, -0.02, 0.12), F(0.18, 0.05, -0.02)],
      [add(lerp(F(-0.1, 0, 0), K, 0.42), q(-0.1, 0, -0.08)), add(lerp(F(-0.1, 0, 0), K, 0.42), q(-0.06, 0, 0.1)), F(0.0, -0.23, 0.15), F(0.1, -0.12, 0.13), F(0.18, 0.0, -0.01)],
    ], { folds: 6, amp: 0.026, top: 1, seed: 8, hem: 0.02, drift: 2 });
    s.detail(() => {
      for (let k = 0; k < 3; k++) s.tube([F(-0.18, 0.08 - k * 0.022, -0.08), F(-0.17, 0.07 - k * 0.025, 0.085), F(-0.02, 0.02 - k * 0.028, 0.17), F(0.13, 0.08 - k * 0.018, 0.105), F(0.18, 0.12 - k * 0.015, -0.03), F(0.08, 0.1, -0.14)], 0.017, { k: 0.009 });
    }, cell * 0.6, 0.8);
    if (t.cape) {
      // cloak from the shoulder at the horse down his back, its end blown across between the two
      cloth(s, cell * 0.85, 1, [
        [add(I, q(0.09, 0.04, 0.07)), add(I, q(0.02, 0.09, 0.0)), add(I, q(0.04, 0.05, -0.1))],
        [c.T(m * -0.1, 0.22, 0.14), add(I, q(-0.11, -0.08, 0.02)), c.T(m * -0.08, 0.24, -0.16)],
        [c.T(m * -0.2, 0.0, 0.08), c.T(m * -0.27, 0.0, -0.05), c.T(m * -0.1, 0.0, -0.2)],
        [F(-0.22, -0.02, 0.1), F(-0.36, -0.06, -0.02), F(-0.16, -0.1, -0.22)],
        [F(-0.1, -0.32, 0.2), F(-0.42, -0.36, 0.06), F(-0.24, -0.5, -0.24)],
        [F(-0.2, -0.5, 0.2), F(-0.58, -0.4, 0.14), F(-0.42, -0.66, -0.16)],
      ], { folds: 7, amp: 0.045, top: 0.8, seed: 5, hem: 0.03 });
    } else {
      // loose end hanging behind the thigh, another swinging back to the flank of the horse
      cloth(s, cell * 0.85, 1, [
        [F(-0.16, 0.05, -0.06), F(-0.06, 0.04, -0.13), F(0.08, 0.06, -0.12)],
        [F(-0.2, -0.16, -0.12), F(-0.06, -0.18, -0.2), F(0.08, -0.14, -0.17)],
        [F(-0.17, -0.38, -0.08), F(-0.05, -0.42, -0.17), F(0.07, -0.33, -0.15)],
      ], { folds: 5, amp: 0.045, top: 0.7, seed: 5, hem: 0.03 });
      cloth(s, cell * 0.85, 1, [
        [F(0.1, 0.12, -0.11), F(0.17, 0.12, -0.05)], [F(0.17, 0.14, -0.24), F(0.27, 0.1, -0.18)], [F(0.26, 0.05, -0.36), F(0.38, -0.02, -0.28)], [F(0.36, -0.12, -0.42), F(0.44, -0.2, -0.34)],
      ], { folds: 3, amp: 0.04, top: 0.6, seed: 6, hem: 0.03 });
      cloth(s, cell * 0.85, 1, [[F(-0.17, 0.08, -0.04), F(-0.13, 0.08, -0.12)], [F(-0.26, 0.2, -0.1), F(-0.2, 0.18, -0.22)], [F(-0.3, 0.34, -0.16), F(-0.22, 0.34, -0.3)]], { folds: 2, amp: 0.03, top: 0.6, seed: 9 });
    }
  }));
}

/** the wild one: neck arched, forelegs beating; the curly-headed man strides out and thrusts his fist along its breast */
const FIST: Tamer = {
  horse: {
    pitch: 40, hip: [0, 0.9, -0.76], girth: 1.02, long: 0.98, cut: 1.25, stallion: true,
    fl: { arm: 96, can: -10, past: -28, hoof: -38 }, fr: { arm: 70, can: 10, past: -6, hoof: -18, out: 0.08 },
    hl: { on: [0.2, 0.04, -0.34], can: 68, past: 46, hoof: 10 }, hr: { on: [-0.17, 0.12, 0.08], can: 76, past: 50, hoof: 10 },
    neck: { a0: 94, a1: 22, len: 0.98, yaw: 6, w: 1.04 }, head: { nose: 52, yaw: 4, open: 1.8, tilt: 4 },
  },
  tail: [[-0.02, 0.05, -0.17], [-0.03, -0.03, -0.38], [-0.05, -0.25, -0.38], [-0.07, -0.42, -0.24], [-0.07, -0.52, -0.06], [-0.06, -0.6, 0.06]],
  man: {
    pelvis: [-0.02, 0.86, 0], lean: 3, side: 5, twist: -6, head: { yaw: -58, pitch: 2 }, hair: 'curly', locks: { vol: 1.35 }, traits: { brow: 1.1, nose: 1.1, frown: 0.5, lips: 1.05, hollow: -0.2 },
    footR: [-0.5, 0.09, 0.14], footL: [0.36, 0.07, -0.14], kneeR: [-0.75, 0, 0.9], kneeL: [0.4, 0, 1], toes: 24,
    handR: [-0.72, 1.55, 0.16], elbowR: [-0.2, -1, -0.2], fistR: true,
    handL: [0.17, 1.1, 0.27], elbowL: [1, -0.4, -0.3], fistL: true,
  },
  pos: [0.5, 0.15, 0.12], ry: 74, hz: 0.2,
};
/** the one that throws itself up: he hangs on its jaw with one arm and gropes for balance with the other hand */
const JAW: Tamer = {
  horse: {
    pitch: 50, hip: [0, 0.82, -0.72], girth: 1.02, long: 0.98, cut: 1.25, stallion: true,
    fl: { arm: 82, can: -14, past: -30, hoof: -34 }, fr: { arm: 104, can: 40, past: 14, hoof: 4, out: 0.08 },
    hl: { on: [0.19, 0.04, -0.32], can: 60, past: 36, hoof: 10 }, hr: { on: [-0.18, 0.08, -0.06], can: 70, past: 44, hoof: 10 },
    neck: { a0: 96, a1: 48, len: 0.86, yaw: 46, w: 1.04 }, head: { nose: -8, yaw: 30, open: 1.6 },
  },
  tail: [[-0.02, 0.0, -0.13], [-0.03, -0.12, -0.27], [-0.05, -0.36, -0.3], [-0.07, -0.6, -0.2], [-0.07, -0.78, -0.08], [-0.06, -0.92, -0.02]],
  man: {
    pelvis: [0, 0.87, 0], lean: -4, side: 10, twist: -12, head: { yaw: -48, pitch: -24 }, hair: 'short', traits: { brow: 1, nose: 1.1, frown: 0.3, hollow: 0.1 },
    footL: [0.27, 0.07, 0.24], footR: [-0.16, 0.07, -0.2], kneeL: [0.4, 0, 1], kneeR: [-0.1, 0, 1], toes: 20,
    handR: [-0.42, 1.98, 0.1], elbowR: [-0.5, -0.6, 0.6], fistR: true,
    handL: [0.44, 1.08, 0.24], elbowL: [0.6, -0.4, -1], palmL: { palm: [-0.2, 0.5, 1], dir: [0.8, 0.25, 0.5], curl: 0.25, spread: 0.9 },
  },
  pos: [0.33, 0.16, 0.42], ry: 20, hz: 0.12, cape: true,
};

const B = 'context-1131';
const w = { artist: 'Josef Lax', place: 'Parlament', wall: B, fixed: true, photo: 'parlament-rosse', about: 'Rearing horse and its tamer at the foot of the ramp, in bronze: a reminder to curb one’s passions before entering Parliament.' };
export default works(
  { ...w, id: 'parlament-ross-1', name: 'Horse tamer', year: '1900', x: -786.73, z: -144.41, y: 2.6, facing: bearing(-11.2), build: (s: Sculpt) => tamer(s, FIST, 1) },
  { ...w, id: 'parlament-ross-2', name: 'Horse tamer', year: '1897', x: -779.55, z: -179.17, y: 2.7, facing: bearing(168.8), build: (s: Sculpt) => tamer(s, JAW, -1) },
  { ...w, id: 'parlament-ross-3', name: 'Horse tamer', year: '1897', x: -769.26, z: -231.17, y: 2.7, facing: bearing(-11.2), build: (s: Sculpt) => tamer(s, JAW, 1) },
  { ...w, id: 'parlament-ross-4', name: 'Horse tamer', year: '1900', x: -762.66, z: -266.05, y: 2.6, facing: bearing(168.8), build: (s: Sculpt) => tamer(s, FIST, -1) },
);
