import { drape } from '../lib/drape.ts';
import { lerp } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { figure, flip, place, SIDES } from './palace-lib.ts';

/** Relief on the Domus Universitatis after "Alte Universität Wien Domus" on Commons. */

/** scholar in hood and gown reading in a book, in a terracotta niche over an inscription */
function scholar(s: Sculpt) {
  s.tone = '#9a6844';
  s.nearTris = 34000;
  s.farTris = 1500;
  s.piece(() => {
    s.slab([0, 1.18, -0.05], [0.7, 1.52, 0.05], 0.008, { k: 0.004 });
    for (const e of SIDES) s.slab([e * 0.33, 1.18, 0.02], [0.045, 1.52, 0.13], 0.006, { k: 0.004 });
    s.slab([0, 1.92, 0.02], [0.7, 0.045, 0.13], 0.006, { k: 0.004 });
    s.slab([0, 0.42, 0.02], [0.7, 0.06, 0.14], 0.006, { k: 0.004 });
    s.slab([0, 0.2, 0], [0.7, 0.38, 0.09], 0.006, { k: 0.004 });
  }, 0.02);
  s.at({ pos: [0, 0.44, 0.02], scale: 0.78 }, () => figure(s, 0.026, {
    dress: 'tunic', hem: 0.56, hat: 'hood', hair: 'short', beard: 'short', headScale: 1.12, head: { yaw: 22, pitch: 14 }, side: 4,
    footL: [0.2, 0.07, 0.04], footR: [-0.15, 0.07, 0.08], toes: 24, handL: [0.12, 1.1, 0.24], elbowL: [1, -0.4, 0], handR: [-0.16, 1.1, 0.24], elbowR: [-1, -0.4, 0],
  }, ({ j }) => {
    // long coat, open in front, with wide cuffs and a hanging pouch
    for (const e of SIDES) {
      const S = e > 0 ? j.shoulderL : j.shoulderR, [E, H] = e > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR];
      s.detail(() => drape(s, flip(e, [
        [[0.05, S[1] + 0.09, 0.05], [0.1, S[1] + 0.09, 0.03], [0.17, S[1] + 0.05, -0.03]],
        [[0.06, 1.28, 0.16], [0.13, 1.26, 0.13], [0.2, 1.24, 0.02]],
        [[0.05, 0.98, 0.17], [0.15, 0.98, 0.14], [0.22, 0.98, 0]],
        [[0.08, 0.42, 0.2], [0.2, 0.4, 0.17], [0.31, 0.42, 0.02]],
      ]), { folds: 5, amp: 0.034, top: 0.4, seed: 5 + e, hem: 0.02, thick: 0.03 }), 0.018, 0.8);
      s.limb(S, E, 0.075, 0.08, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 0.6 } });
      s.limb(E, lerp(E, H, 0.72), 0.075, 0.095, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 0.5 } });
    }
    s.piece(() => s.tube([[0.27, 0.92, 0.1], [0.29, 0.78, 0.12], [0.28, 0.68, 0.11]], [0.03, 0.065, 0.03], { k: 0.01 }));
    // the open book
    s.detail(() => {
      for (const e of SIDES) {
        s.slab([-0.02 + e * 0.105, 1.17, 0.31], [0.21, 0.27, 0.03], 0.004, { k: 0.002, rz: e * 3, ry: -e * 12, rx: -42 });
        s.slab([-0.02 + e * 0.1, 1.155, 0.295], [0.23, 0.29, 0.012], 0.003, { k: 0.002, rz: e * 3, ry: -e * 12, rx: -42 });
      }
    }, 0.011);
  }));
}

const domus = place([537.77, -328.44], [543.6, -324.11]);

export default works(
  { id: 'universitaet-scholar', name: 'Scholar with a book', place: 'Sonnenfelsgasse 19', artist: 'Unknown', year: 'Unknown', about: 'Terracotta relief at the corner of the old university.', photo: 'alte-universitaet', fixed: true, ...domus(6, 1, 0.05), build: scholar },
);
