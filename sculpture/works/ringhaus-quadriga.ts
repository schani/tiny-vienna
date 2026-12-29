import { add, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { bridle, forelock, locks, mane, steed, strap } from './equestrian.ts';
import { SIDES, TAU, bearing, bodice, cloth, figure, plumes, skirt, type Side } from './ringhaus-lib.ts';

/** The eight bronze chariots on the corner blocks of the Parliament (Vincenz Pilz). `mir` = -1 gives the mirror image. */
type Horse = Parameters<typeof steed>[1];

/** one horse of the team at x, turned outward by `turn` degrees; `sx` = side its mane falls to */
function horse(s: Sculpt, x: number, z: number, turn: number, o: Horse, mir: Side, open = 0) {
  const flipLeg = <T extends { e?: V3 }>(l: T): T => ({ ...l, ...(l.e ? { e: [-l.e[0], l.e[1], l.e[2]] as V3 } : {}) });
  const on = (l: Horse['fl']) => (l.on ? { ...l, on: [-l.on[0], l.on[1], l.on[2]] as V3 } : l);
  const q: Horse = mir > 0 ? o : {
    ...o, fl: on(flipLeg(o.fr)), fr: on(flipLeg(o.fl)), hl: on(o.hr), hr: on(o.hl),
    neck: { ...o.neck, yaw: -(o.neck.yaw ?? 0) }, head: { ...o.head, yaw: -(o.head.yaw ?? 0), tilt: -(o.head.tilt ?? 0) },
  };
  s.at({ pos: [x * mir, 0, z], ry: turn * mir, scale: 1.05 }, () => s.piece(() => {
    const h = steed(s, { girth: 1.04, cut: 1, stallion: true, ...q, head: { ...q.head, open } });
    s.detail(() => {
      // hogged Greek mane, a short ridge of upright locks, a few falling to one side
      mane(s, h, mir, 17, () => 0.12, { wave: 0.008, r: 0.032, back: 0.5, lift: 0.045 });
      mane(s, h, -mir as Side, 15, (t) => 0.2 - 0.05 * t, { wave: 0.018, r: 0.03, back: 0.5, seed: 4 });
      forelock(s, h, 6, 0.17, { sweep: 0.02 });
      const d = h.dock, e = mir * Math.sign(x);
      locks(s, [add(d, [0, 0.0, 0.07]), add(d, [e * 0.02, 0.07, -0.12]), add(d, [e * 0.07, 0.0, -0.3]), add(d, [e * 0.12, -0.28, -0.38]), add(d, [e * 0.16, -0.6, -0.34]), add(d, [e * 0.2, -0.82, -0.36])], [0.045, 0.06, 0.09, 0.11, 0.09, 0.04], 11, { wave: 1.0, w: 1.5, tip: 0.1 });
    }, 0.034, 0.8);
    bridle(s, h, { hand: h.B(0, 1.75, 0.1), plain: true });
    s.detail(() => {
      // yoke pad, breast band and girth
      strap(s, [h.B(-0.2, 1.45, 0.42), h.B(-0.29, 1.28, 0.62), h.B(-0.2, 1.2, 0.84), h.B(0, 1.17, 0.92), h.B(0.2, 1.2, 0.84), h.B(0.29, 1.28, 0.62), h.B(0.2, 1.45, 0.42)], 0.034, { t: 0.02 });
      strap(s, [h.B(0, 1.64, 0.3), h.B(0.22, 1.5, 0.28), h.B(0.31, 1.2, 0.24), h.B(0.24, 0.92, 0.22), h.B(0, 0.83, 0.22), h.B(-0.24, 0.92, 0.22), h.B(-0.31, 1.2, 0.24), h.B(-0.22, 1.5, 0.28), h.B(0, 1.64, 0.3)], 0.032, { t: 0.02 });
      s.ell(h.B(0, 1.65, 0.34), [0.11, 0.045, 0.1], { k: 0.01 });
      s.ring(h.B(0, 1.72, 0.34), 0.035, 0.013, [0, 0, 1], { k: 0.004 });
    }, 0.026, 0.8);
  }, 0.045));
}

function chariot(s: Sculpt) {
  const zA = -1.22;
  const at = (x: number, y: number, z: number): V3 => [x, y, zA + z];
  for (const e of SIDES) {
    // wheel of eight spokes with lion's-head nave
    s.piece(() => {
      const c = at(e * 0.78, 0.56, 0);
      s.ring(c, 0.52, 0.042, [1, 0, 0], { k: 0.006 });
      s.ring(c, 0.465, 0.026, [1, 0, 0], { k: 0.006 });
      s.drum(add(c, [-0.09, 0, 0]), add(c, [0.09, 0, 0]), 0.09, { k: 0.01 });
      s.ball(add(c, [e * 0.1, 0, 0]), 0.075, { k: 0.01 });
      s.ring(add(c, [e * 0.085, 0, 0]), 0.08, 0.02, [1, 0, 0], { k: 0.004 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2, d: V3 = [0, Math.sin(a), Math.cos(a)];
        s.tube([add(c, mul(d, 0.08)), add(c, mul(d, 0.2)), add(c, mul(d, 0.3)), add(c, mul(d, 0.47))], [0.036, 0.026, 0.04, 0.026], { k: 0.006 });
      }
    }, 0.04);
  }
  s.piece(() => {
    s.limb(at(-0.8, 0.56, 0), at(0.8, 0.56, 0), 0.055, 0.055, { k: 0.01 });
    s.slab(at(0, 0.66, 0), [1.16, 0.09, 1.16], 0.03, { k: 0.01 });
    // pole rising between the middle horses, a ram's head at its end
    s.tube([at(0, 0.6, 0.3), at(0, 0.62, 0.9), at(0, 0.84, 1.7), at(0, 1.02, 2.85)], [0.055, 0.055, 0.05, 0.05], { k: 0.01 });
    const r = at(0, 1.04, 2.95);
    s.tube([add(r, [0, 0.03, -0.12]), add(r, [0, 0.03, 0.02]), add(r, [0, -0.05, 0.2])], [0.1, 0.115, 0.06], { k: 0.02 });
    for (const e of SIDES) {
      s.tube(Array.from({ length: 12 }, (_, i): V3 => { const a = 1.2 - i * 0.48, q = 0.105 - i * 0.004; return add(r, [e * (0.1 + i * 0.008), 0.03 + Math.sin(a) * q, -0.02 + Math.cos(a) * q]); }), [0.05, 0.048, 0.046, 0.044, 0.042, 0.04, 0.037, 0.034, 0.03, 0.026, 0.022, 0.014], { k: 0.006, wrinkle: { n: 9, amp: 0.004 } });
      s.ball(add(r, [e * 0.065, 0.04, 0.09]), 0.022, { k: 0.004 });
    }
    s.limb(at(-0.62, 0.99, 2.45), at(0.62, 0.99, 2.45), 0.034, 0.034, { k: 0.01 });
  }, 0.044);
  s.piece(() => {
    // body: a shell bowed round the front, its rim sweeping down to volutes at the open back
    const n = 24, P = (t: number, v: number, d = 0): V3 => {
      const a = -1.72 + 3.44 * t, c = Math.abs(t - 0.5) * 2;
      const top = 1.62 - 0.2 * c * c - 0.16 * Math.max(0, c - 0.7) * 3.3;
      const r = 1 + 0.07 * v + d;
      return at(Math.sin(a) * 0.62 * r, 0.7 + (top - 0.7) * v, -0.04 + Math.cos(a) * 0.62 * r);
    };
    const T = Array.from({ length: n + 1 }, (_, i) => i / n);
    s.sheet([0, 0.33, 0.66, 1].map((v) => T.map((t) => P(t, v))), 0.05, { k: 0.01 });
    s.tube(T.map((t) => P(t, 1, 0.01)), 0.036, { k: 0.01 });
    s.tube(T.map((t) => P(t, 0.04, 0.03)), 0.034, { k: 0.01 });
    s.tube(T.map((t) => P(t, 0.86, 0.03)), 0.014, { k: 0.006 });
    s.tube(T.map((t) => P(t, 0.18, 0.04)), 0.014, { k: 0.006 });
    for (const e of [0, 1]) {
      const c = P(e, 1);
      s.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = 1.57 + i * 0.5, r = 0.11 * (1 - i / 18); return add(c, [0, 0.0 - 0.11 + Math.sin(a) * r, Math.cos(a) * r]); }), 0.026, { k: 0.006 });
    }
    // relief on the shell: garland, palmettes
    for (let k = 0; k < 5; k++) {
      const t0 = 0.1 + k * 0.16, m = (u: number, y: number) => P(t0 + 0.16 * u, y, 0.05);
      s.tube([m(0, 0.72), m(0.25, 0.54), m(0.5, 0.48), m(0.75, 0.54), m(1, 0.72)], [0.022, 0.034, 0.042, 0.034, 0.022], { k: 0.006, bump: { size: 0.04, amp: 0.008 } });
      s.ball(m(0, 0.74), 0.04, { k: 0.006 });
      for (const q of [-0.3, 0, 0.3]) s.tube([m(0.5, 0.24), m(0.5 + q * 0.5, 0.33), m(0.5 + q, 0.38 + 0.03 * (1 - Math.abs(q)))], [0.02, 0.026, 0.012], { k: 0.005 });
    }
  }, 0.036);
}

function victory(s: Sculpt, mir: Side) {
  const M = (x: number, y: number, z: number): V3 => [x * mir, y, z];
  const [R, L] = mir > 0 ? ['R', 'L'] : ['L', 'R'];
  const cell = 0.036;
  s.at({ pos: [0, 0.7, -1.24], ry: mir * 6, scale: 1.46 }, () => figure(s, cell, {
    female: true, hair: 'curly', hat: 'laurel', headScale: 1.1, locks: { vol: 1.25 }, pelvis: [0, 0.94, 0.03], lean: 9, side: mir * -3, twist: mir * 10, head: { yaw: mir * -8, pitch: 4 }, toes: 8, girth: 1.05, traits: { brow: 0.6, nose: 1.05 },
    [`foot${L}`]: M(0.1, 0.07, 0.24), [`foot${R}`]: M(-0.12, 0.11, -0.2), [`knee${L}`]: M(0.1, 0, 1), [`knee${R}`]: M(-0.1, 0, 1),
    // wreath held high before the brow, the other arm stretched out over the team
    [`hand${R}`]: M(-0.27, 1.76, 0.34), [`elbow${R}`]: M(-1, -0.2, 0), [`hold${R}`]: M(0.95, 0.25, 0.2),
    [`hand${L}`]: M(0.54, 1.33, 0.44), [`elbow${L}`]: M(0.5, -1, 0), [`palm${L}`]: { palm: [0, -1, 0.1], dir: M(0.6, -0.1, 0.9), curl: 0.6 },
  } as Parameters<typeof figure>[2], (c) => {
    const { j } = c, g = mir > 0 ? j.gripR : j.gripL;
    skirt(c, cell, { hem: 0.05, wide: 1.3, folds: 17, amp: 0.066, seed: 4, top: 0.25 });
    bodice(c, cell, { sleeves: false, waist: 0.16 });
    // the skirt streams back
    cloth(s, cell, 1, [
      [[-0.2, 1.0, 0.02], [-0.12, 1.0, -0.12], [0, 1.0, -0.15], [0.12, 1.0, -0.12], [0.2, 1.0, 0.02]],
      [[-0.29, 0.62, -0.08], [-0.2, 0.6, -0.27], [0, 0.6, -0.33], [0.2, 0.6, -0.27], [0.29, 0.62, -0.08]],
      [[-0.4, 0.14, -0.2], [-0.24, 0.1, -0.46], [0, 0.08, -0.54], [0.24, 0.1, -0.46], [0.4, 0.14, -0.2]],
    ], { folds: 11, amp: 0.06, top: 0.25, seed: 13, hem: 0.03, clear: 0.01 });
    // overfold of the peplos lifted by the wind
    s.detail(() => drape(s, [hoop([0, 1.13, 0.02], 0.155, 0.125, 0, 330, 12), hoop([0, 0.96, 0], 0.22, 0.19, 0, 330, 12), hoop([0, 0.75, -0.03], 0.3, 0.27, 0, 330, 12)], { closed: true, folds: 14, amp: 0.05, top: 0.3, seed: 6, hem: 0.035, thick: 0.028 }), cell * 0.78, 0.8);
    // mantle over the lowered shoulder, its end blown out behind
    cloth(s, cell, mir, [
      [[-0.1, 1.5, 0.05], [-0.2, 1.44, -0.02], [-0.16, 1.36, -0.12]],
      [[-0.24, 1.22, 0.12], [-0.34, 1.16, -0.06], [-0.26, 1.12, -0.22]],
      [[-0.32, 0.98, 0.1], [-0.52, 0.94, -0.14], [-0.4, 0.92, -0.38]],
      [[-0.4, 0.8, 0.0], [-0.66, 0.84, -0.3], [-0.52, 0.72, -0.56]],
    ], { folds: 6, amp: 0.055, top: 0.4, seed: 3, hem: 0.05, clear: 0.006 });
    // wreath of laurel
    const n = norm(M(0.95, 0.25, 0.2)), ctr = add(g, add(mul(n, 0.13), [0, 0.02, 0]));
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU, d: V3 = add(mul(n, -Math.cos(a) * 0.14), mul([0, 0.35, 0.94], Math.sin(a) * 0.12)), t: V3 = add(mul(n, Math.sin(a)), mul([0, 0.35, 0.94], Math.cos(a)));
      const p = add(ctr, d), w = norm(add(t, mul(norm(d), i % 2 ? 0.55 : -0.45)));
      s.tube([sub(p, mul(w, 0.01)), add(p, mul(w, 0.035)), add(p, mul(w, 0.075))], [0.022, 0.026, 0.007], { k: 0.005 });
    }
    for (const e of SIDES) plumes(s, add(j.chest, [e * 0.06, 0.08, -0.12]), [e * 0.66, 0.92, -0.36], [e * 0.74, -0.6, -0.36], 1.22, cell, { long: 0.68, n: 12, lift: 0.14, face: [0, 0, -1] });
  }));
}

function quadriga(s: Sculpt, mir: Side) {
  s.tone = 'bronze';
  s.nearTris = 118000;
  s.farTris = 6500;
  s.at({ pos: [0, 0, 0] }, () => {
    chariot(s);
    victory(s, mir);
    const z = 1.3;
    // outer horse on her right: head high, mouth open, near foreleg raised
    horse(s, -1.34, z, -15, { fl: { on: [0.17, 0, 0.44], can: 0, past: 20 }, fr: { arm: 62, can: -18, past: -48, hoof: -62, e: [0, 0.04, 0.05] }, hl: { on: [0.17, 0, -0.48], can: 6, past: 22 }, hr: { on: [-0.17, 0, -0.86], can: 2, past: 24 }, neck: { a0: 84, a1: 40, len: 0.92, yaw: -10 }, head: { nose: 38, yaw: -8, size: 1.06 } }, mir, 1);
    // the middle pair, necks bent
    horse(s, -0.46, z + 0.06, -3, { fl: { arm: 56, can: -12, past: -40, hoof: -55, e: [0, 0.03, 0.05] }, fr: { on: [-0.17, 0, 0.42], can: 0, past: 20 }, hl: { on: [0.17, 0, -0.88], can: 2, past: 24 }, hr: { on: [-0.17, 0, -0.5], can: 6, past: 22 }, neck: { a0: 84, a1: 8, len: 0.96, yaw: 8, w: 1.06 }, head: { nose: 80, yaw: 8, size: 1.06 } }, mir);
    horse(s, 0.46, z + 0.02, 4, { fl: { on: [0.17, 0, 0.46], can: 0, past: 20 }, fr: { arm: 48, can: -26, past: -52, hoof: -66, e: [0, 0.03, 0.04] }, hl: { on: [0.17, 0, -0.54], can: 6, past: 22 }, hr: { on: [-0.17, 0, -0.9], can: 2, past: 24 }, neck: { a0: 92, a1: 4, len: 0.98, yaw: 14, w: 1.12 }, head: { nose: 84, yaw: 12, size: 1.06 } }, mir);
    // outer horse on her left, turned away, foreleg high
    horse(s, 1.36, z - 0.02, 20, { fl: { arm: 76, can: -2, past: -34, hoof: -50, e: [0, 0.05, 0.06], out: 0.1 }, fr: { on: [-0.17, 0, 0.44], can: 0, past: 20 }, hl: { on: [0.17, 0, -0.9], can: 2, past: 24 }, hr: { on: [-0.17, 0, -0.5], can: 6, past: 22 }, neck: { a0: 88, a1: 42, len: 0.94, yaw: 18 }, head: { nose: 34, yaw: 16, size: 1.06 } }, mir, 0.7);
  });
}

const places: Array<[number, number, number, Side]> = [[-823.68, -288.8, 168.8, 1], [-830.77, -252.94, 348.8, 1], [-860.62, -296.11, 168.8, 1], [-867.72, -260.25, 348.8, 1], [-851.81, -146.6, 348.8, 1], [-844.72, -182.47, 168.8, 1], [-888.76, -153.91, 348.8, 1], [-881.66, -189.77, 168.8, 1]];
const of = (m: Side) => { const [first, ...also] = places.filter((p) => p[3] === m).map(([x, z, yaw]) => ({ x, z, y: 27.25, facing: bearing(yaw) })); return { ...first, also }; };
const w = { place: 'Parlament', artist: 'Vincenz Pilz', year: '1883', photo: 'parlament-quadriga', fixed: true, wall: 'context-1131', name: 'Quadriga', about: 'Bronze Victory driving a chariot with four horses, one of eight on the corners of the two chamber blocks.' };
export default works(
  { ...w, id: 'parlament-quadriga', ...of(1), build: (s: Sculpt) => quadriga(s, 1) },
);
