import { add, cross, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { forelock, locks, mane, steed } from './equestrian.ts';
import { headOf, pose, rock, veil } from './park-lib.ts';

/** The horse tamers at the Museumsplatz end of the Maria-Theresien-Platz: white marble on limestone plinths. */
const M = '#e9e6de', P = '#d6d0c0';
function plinth(s: Sculpt) {
  s.stack([{ w: 1.66, d: 2.72, h: 0.3, m: '#cbc4b3' }, { w: 1.62, d: 2.68, h: 0.05, m: P }, { w: 1.5, d: 2.56, h: 0.05, m: P }, { w: 1.42, d: 2.46, h: 0.68, m: P }, { w: 1.5, d: 2.54, h: 0.05, m: P }, { w: 1.66, d: 2.7, h: 0.07, m: '#bdb6a5' }] as never);
  s.block([0, 1.27, 0], [1.46, 0.16, 2.5], M);
}
const ribbons = (s: Sculpt, n: number, at: (i: number, t: number) => V3, r: number) => { for (let i = 0; i < n; i++) { const p = spline([0, 0.25, 0.5, 0.75, 1].map((t) => at(i, t)), 3), N = p.length - 1; s.tube(p, p.map((_, k) => r * (0.55 + 0.75 * Math.sin(((k / N) * 0.8 + 0.12) * Math.PI)) * (k > N - 2 ? 0.5 : 1)), { k: 0.004 }); } };

/** the one with the shield: the man hangs on to the long mane */
function shield(s: Sculpt) {
  plinth(s);
}
/** the one whose man flings up his arm: clipped mane, the horse's head turned away */
function cloak(s: Sculpt) {
  s.nearTris = 132000; s.farTris = 12000; s.headFocus = 2.4 as never; plinth(s); s.tone = M;
  s.at({ pos: [0, 1.36, 0], scale: 1.2 }, () => {
    s.piece(() => { s.slab([0, 0.0, 0], [1.16, 0.12, 2.0], 0.05, { k: 0.05, bump: { size: 0.16, amp: 0.012 } } as never); rock(s, [0.08, -0.06, 0.25], [0.48, 0.22, 0.62], { seed: 8, rough: 0.008, k: 0.08 }); }, 0.045);
    s.piece(() => {
      const h = steed(s, { pitch: 48, hip: [-0.06, 1.0, -0.42], girth: 1.02, long: 1.0, cut: 1.2, stallion: true,
        fr: { arm: 112, can: 62, past: 30, hoof: 14, out: 0.55 }, fl: { arm: 92, can: 4, past: -10, hoof: -22, out: 0.02 }, hl: { on: [0.16, 0.05, -0.34], can: 66, past: 62 }, hr: { on: [-0.26, 0.05, 0.02], can: 78, past: 68 },
        neck: { a0: 106, a1: 24, w: 1.14, len: 1.0, yaw: -40 }, head: { nose: 68, yaw: -14, size: 1.06, open: 0.5 } });
      s.detail(() => {
        // clipped mane standing up in tufts
        for (let i = 0; i < 25; i++) { const t = 0.18 + 0.8 * (i / 24), a = h.N(t, 0, 0.94), b = h.N(t, 0.08 * Math.sin(i * 2.4), 1.5 + 0.35 * t), c = h.N(Math.max(0, t - 0.03), 0.2 * Math.sin(i * 1.7), 1.72 + 0.6 * t); s.tube([a, b, c], [0.036, 0.034, 0.013], { k: 0.006 }); }
        forelock(s, h, 7, 0.24, { sweep: -0.07 });
        const d = h.dock; locks(s, [d, add(d, [0.02, 0.0, -0.12]), add(d, [0.04, -0.2, -0.22]), add(d, [0.08, -0.45, -0.22]), add(d, [0.1, -0.7, -0.26]), add(d, [0.12, -0.86, -0.32])], [0.05, 0.09, 0.11, 0.1, 0.07, 0.03], 13, { wave: 0.8, w: 1.5 });
        // strap from the bit to his hand
        s.tube(spline([h.H(0.5, 0.05, -0.03), h.N(0.8, 1.25, -0.6), h.N(0.5, 1.2, 0.1), [0.24, 1.9, 0.12]], 5), 0.011, { k: 0.003 });
      }, 0.0155, 0.8);
    }, 0.027);
    s.piece(() => { s.tube([[-0.02, -0.02, 0.12], [-0.02, 0.35, 0.1], [-0.02, 0.8, 0.06], [-0.04, 1.1, 0.04]], [0.16, 0.12, 0.1, 0.13], { k: 0.04 }); }, 0.035);
    pose(s, { p: [0.56, 0.86, 0.1], up: [0.16, 0.97, -0.1], front: [0.12, 0.1, 1], look: [0.66, 0.72, 0.3], k: 1.06, cell: 0.0165, muscle: 1.6, girth: 1.03, age: 0.3, hair: 'curly', shout: true,
      handR: [0.2, 1.88, 0.14], elbowR: [-0.3, 0.2, -0.5], fistR: true, handL: [1.0, 1.72, 0.1], elbowL: [1, -0.5, 0.1], palmL: { palm: [-0.3, 0.2, 1], dir: [0.1, 1, 0.1], curl: 0.3, spread: 0.5 },
      footR: [0.48, 0.12, 0.42], kneeR: [-0.05, 0, 1], footL: [0.74, 0.12, -0.34], kneeL: [0.5, 0, 1], toes: 14 } as never, ({ j, D }) => {
      const H = headOf(j); s.piece(() => ribbons(s, 11, (i, t) => add(H((i / 10 - 0.5) * 0.16, 0.05 - 0.035 * (i % 4), -0.085), mul(norm(D([-0.45 + 0.1 * (i % 3), -0.25, -0.8])), t * (0.13 + 0.03 * (i % 3)) + 0.012 * Math.sin(t * 7 + i))), 0.017), 0.0095);
      // leaves at the loins
      s.piece(() => { for (let i = 0; i < 9; i++) { const a = add(j.pelvis, [(i / 8 - 0.5) * 0.13, -0.045 - 0.02 * (i % 3), 0.145]); s.tube([a, add(a, [0.02 * Math.sin(i * 2), -0.05, 0.03]), add(a, [0.03 * Math.sin(i * 2), -0.11, 0.015])], [0.022, 0.033, 0.008], { k: 0.005 }); } }, 0.0095);
    });
    // his cloak: from the lifted arm down behind him, across the horse's flank and to the ground
    veil(s, [[[0.18, 1.78, 0.16], [0.28, 1.72, 0.12], [0.36, 1.62, 0.02]], [[0.13, 1.56, 0.36], [0.29, 1.5, 0.26], [0.36, 1.46, 0.1]], [[0.2, 1.28, 0.32], [0.33, 1.24, 0.38], [0.4, 1.2, 0.18]], [[0.08, 1.02, 0.46], [0.24, 0.96, 0.42], [0.4, 1.0, 0.24]], [[0.04, 0.72, 0.4], [0.2, 0.7, 0.5], [0.38, 0.74, 0.28]]], { folds: 7, amp: 0.1, seed: 4, top: 1.2, drift: 0.5 }, 0.024);
    veil(s, [[[0.34, 1.06, 0.34], [0.26, 0.96, 0.44], [0.16, 0.8, 0.42]], [[0.12, 0.94, 0.44], [0.08, 0.82, 0.56], [0.02, 0.64, 0.46]], [[-0.16, 0.88, 0.36], [-0.16, 0.7, 0.5], [-0.14, 0.54, 0.42]], [[-0.34, 0.92, 0.36], [-0.34, 0.74, 0.44], [-0.22, 0.52, 0.42]], [[-0.44, 0.84, 0.52], [-0.4, 0.72, 0.5], [-0.32, 0.6, 0.48]]], { folds: 5, amp: 0.11, seed: 7, top: 1.2, drift: 0.6, hem: 0.08 }, 0.024);
    veil(s, [[[-0.16, 0.86, 0.32], [0.1, 0.94, 0.4], [0.36, 0.9, 0.32]], [[-0.1, 0.6, 0.38], [0.14, 0.6, 0.48], [0.36, 0.6, 0.32]], [[-0.16, 0.3, 0.36], [0.12, 0.3, 0.46], [0.34, 0.32, 0.42]], [[-0.2, 0.05, 0.42], [0.1, 0.04, 0.6], [0.4, 0.05, 0.5]]], { folds: 7, amp: 0.11, seed: 3, top: 0.9, drift: 0.5 }, 0.024);
    veil(s, [[[0.44, 0.9, -0.12], [0.6, 0.9, -0.14], [0.76, 0.84, -0.04]], [[0.42, 0.5, -0.2], [0.6, 0.5, -0.3], [0.8, 0.5, -0.24]], [[0.4, 0.05, -0.2], [0.62, 0.05, -0.42], [0.86, 0.06, -0.4]]], { folds: 7, amp: 0.07, seed: 8, top: 0.7 }, 0.026);
    s.piece(() => { rock(s, [0.62, 0.14, 0.1], [0.24, 0.18, 0.24], { seed: 3, rough: 0.012 }); }, 0.03);
  });
}
void sub;
const w = { place: 'Maria-Theresien-Platz', fixed: false, clear: 2.6, year: '1893', photo: 'rossebaendiger' };
export default works(
  { ...w, id: 'mt-ross-shield', name: 'Horse Tamer', artist: 'Theodor Friedl, Georg Jahn', x: -748.6, z: 226.3, facing: 131, about: 'One of two groups flanking the entrance to the Maria-Theresien-Platz opposite the former imperial stables: a Roman and a Germanic man, each taming a rearing horse.', build: shield },
  { ...w, id: 'mt-ross-cloak', name: 'Horse Tamer', artist: 'Theodor Friedl, Georg Jahn', x: -738.0, z: 235.8, facing: 311, about: 'One of two groups flanking the entrance to the Maria-Theresien-Platz opposite the former imperial stables: a Roman and a Germanic man, each taming a rearing horse.', build: cloak },
);
