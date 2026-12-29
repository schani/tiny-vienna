import { add, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, fruits, pose } from './park-lib.ts';
import { strand } from './museum-lib.ts';
import { pressedAt, throwOver as over } from './rest-lib.ts';

/** High reliefs beside the inscription tablet on the round front of the Urania (1910): a woman standing, a crouching figure under her that fills the hollow corner of the tablet. From one photograph, the features kept soft. */
const LADY = { female: true, muscle: 0, girth: 1.06, headScale: 1.08, hair: 'bun', cell: 0.03 } as const;
const drop = (s: Sculpt, cols: V3[][], o: Parameters<typeof over>[2] = {}) => over(s, cols[0].map((_, i) => cols.map((c) => c[i])), { folds: 7, amp: 0.05, thick: 0.06, top: 0.4, ...o }, 0.024);
/** loose tresses blown out behind her */
const hair = (s: Sculpt, runs: V3[][]) => s.piece(() => { for (const r of runs) for (const q of [-1, 0, 1]) strand(s, r.map((p, i): V3 => add(p, [q * 0.028 * (1 + i * 0.3), q * 0.012 * i, -Math.abs(q) * 0.02])), [0.03, 0.036, 0.032, 0.012], { k: 0.012 }); }, 0.022);

function north(t: Sculpt) {
  pose(t, { ...LADY, p: [-0.06, 1.78, 0.2], up: [0.0, 1, 0.02], front: [0.42, 0, 0.9], k: 1.88, look: [1, 0.02, 0.32], handR: [-0.02, 2.5, 0.62], elbowR: [-1, -0.35, 0.1], palmR: { palm: [0, 0, -1], dir: [1, 0.15, 0.1], curl: 0.4, spread: 0.2 }, handL: [0.33, 1.95, 0.3], elbowL: [0.7, -0.4, -0.5], footL: [0.12, 0.1, 0.05], footR: [-0.14, 0.1, 0.05] }, () => {});
  // cloth slung round the hips, over the forearm and down
  drop(t, [[[-0.42, 2.0, 0.3], [-0.44, 1.6, 0.36], [-0.42, 1.1, 0.3], [-0.42, 0.5, 0.2]], [[-0.18, 1.95, 0.52], [-0.16, 1.55, 0.6], [-0.12, 1.1, 0.5], [-0.12, 0.5, 0.35]], [[0.08, 1.88, 0.52], [0.12, 1.5, 0.6], [0.14, 1.1, 0.5], [0.14, 0.5, 0.35]], [[0.32, 1.92, 0.3], [0.4, 1.5, 0.34], [0.42, 1.1, 0.3], [0.42, 0.5, 0.2]]], { seed: 4 });
  t.piece(() => { for (let i = 0; i < 6; i++) strand(t, [[-0.45 + 0.02 * i, 2.28 - i * 0.05, 0.38], [-0.3 + 0.03 * i, 2.0 - i * 0.06, 0.56], [-0.02 + 0.02 * i, 1.9 - i * 0.05, 0.6], [0.24, 1.98 - i * 0.03, 0.5]], [0.02, 0.034, 0.034, 0.018], { k: 0.014 }); }, 0.024);
  hair(t, [[[-0.22, 3.3, 0.1], [-0.36, 3.12, 0.1], [-0.42, 2.9, 0.12], [-0.5, 2.72, 0.08]], [[-0.24, 3.4, 0.1], [-0.42, 3.3, 0.08], [-0.5, 3.1, 0.08], [-0.54, 2.96, 0.06]], [[0.16, 3.2, 0.1], [0.32, 3.22, 0.12], [0.4, 3.08, 0.12], [0.42, 2.92, 0.08]]]);
  t.piece(() => fruits(t, [[0.36, 3.1, 0.1], [0.46, 2.7, 0.14], [0.42, 2.3, 0.18], [0.46, 1.9, 0.16]], () => 0.1, { n: 34, seed: 3 }), 0.024);
  // the crouching one hides the face behind its arms
  pose(t, { ...LADY, female: false, muscle: 0.7, hair: 'short', p: [0.8, 0.92, 0.34], up: [-1, 0.42, 0.1], front: [-0.3, -0.75, 0.6], k: 1.72, look: [-0.5, -0.6, 0.6], handR: [-0.42, 0.98, 0.72], elbowR: [-0.3, -1, 0.6], fistR: true, handL: [-0.38, 1.22, 0.4], elbowL: [-1, -0.4, 0.2], kneeR: [-1, -0.2, 0.7], footR: [1.05, 0.16, 0.5], kneeL: [-1, -0.3, 0.2], footL: [1.3, 0.16, 0.2] });
  drop(t, [[[0.35, 1.02, 0.62], [0.22, 0.7, 0.72], [0.1, 0.35, 0.7], [-0.05, 0.0, 0.6]], [[0.72, 1.12, 0.72], [0.66, 0.75, 0.84], [0.6, 0.36, 0.8], [0.5, 0.0, 0.7]], [[1.08, 1.18, 0.6], [1.18, 0.8, 0.7], [1.2, 0.4, 0.7], [1.15, 0.0, 0.62]], [[1.28, 1.16, 0.3], [1.52, 0.8, 0.4], [1.68, 0.4, 0.42], [1.78, 0.0, 0.4]]], { seed: 9, folds: 9 });
  t.piece(() => { for (let i = 0; i < 6; i++) t.tube([[-0.55, 0.05 + i * 0.04, 0.2 + i * 0.04], [0.0, 0.1 + 0.05 * i, 0.4 + 0.03 * i], [0.6, 0.06 + 0.03 * i, 0.45]], [0.05, 0.07, 0.04], { k: 0.03 }); }, 0.034);
}
function south(t: Sculpt) {
  pose(t, { ...LADY, p: [0.0, 1.78, 0.2], up: [-0.04, 1, 0.02], front: [-0.45, 0, 0.9], k: 1.86, look: [-0.8, 0.42, 0.45], handL: [0.44, 2.98, 0.42], elbowL: [1, -0.5, 0.2], palmL: { palm: [0.5, 0, -0.8], dir: [0.2, 1, 0], curl: 0.5, spread: 0.2 }, handR: [-0.12, 2.18, 0.6], elbowR: [-1, -0.3, 0], palmR: { palm: [0.3, 0, -1], dir: [1, -0.3, 0.1], curl: 0.4, spread: 0.2 }, footL: [0.16, 0.1, 0.05], footR: [-0.12, 0.1, 0.05] });
  // post at her side with a wreath of fruit below her arm
  t.piece(() => { t.slab([0.48, 2.55, 0.1], [0.2, 1.5, 0.3], 0.02, { k: 0.01 }); t.slab([0.48, 3.32, 0.12], [0.27, 0.09, 0.36], 0.02, { k: 0.01 }); fruits(t, [[0.12, 2.04, 0.55], [0.3, 1.86, 0.52], [0.5, 1.98, 0.36], [0.56, 2.2, 0.26]], () => 0.12, { n: 34, seed: 8 }); }, 0.024);
  drop(t, [[[-0.38, 1.98, 0.3], [-0.42, 1.6, 0.36], [-0.42, 1.1, 0.3], [-0.42, 0.5, 0.2]], [[-0.12, 1.86, 0.52], [-0.14, 1.5, 0.6], [-0.12, 1.1, 0.5], [-0.12, 0.5, 0.35]], [[0.14, 1.9, 0.52], [0.18, 1.5, 0.58], [0.2, 1.1, 0.5], [0.2, 0.5, 0.35]], [[0.36, 1.98, 0.3], [0.42, 1.5, 0.34], [0.46, 1.1, 0.3], [0.46, 0.5, 0.2]]], { seed: 14 });
  hair(t, [[[0.18, 3.3, 0.1], [0.28, 3.16, 0.12], [0.27, 2.98, 0.14], [0.32, 2.8, 0.1]], [[-0.2, 3.2, 0.1], [-0.34, 3.06, 0.12], [-0.36, 2.86, 0.12], [-0.44, 2.7, 0.08]]]);
  // the seated one bows its head over its knees
  pose(t, { ...LADY, female: false, muscle: 0.7, hair: 'short', p: [0.12, 0.62, 0.36], up: [-0.55, 0.85, 0.14], front: [-0.6, -0.4, 0.7], k: 1.68, look: [-0.7, -0.7, 0.3], handR: [-0.95, 0.72, 0.6], elbowR: [-0.8, -0.6, 0.4], handL: [-0.36, 0.5, 0.86], elbowL: [0.6, -0.6, 0.6], kneeR: [-1, 0.35, 0.3], footR: [-1.12, 0.14, 0.4], kneeL: [-0.9, 0.2, 0.7], footL: [-0.8, 0.14, 0.7] });
  drop(t, [[[-1.75, 0.0, 0.36], [-1.4, 0.0, 0.45], [-1.0, 0.0, 0.5], [-0.6, 0.0, 0.5]].map((p): V3 => [p[0], p[1] + 0.5 - (p[0] + 1.75) * 0.05, p[2]]), [[-1.78, 0.22, 0.42], [-1.4, 0.24, 0.52], [-1.0, 0.24, 0.58], [-0.6, 0.24, 0.6]], [[-1.8, 0.0, 0.4], [-1.4, 0.0, 0.5], [-1.0, 0.0, 0.6], [-0.5, 0.0, 0.6]]], { seed: 19 });
  drop(t, [[[-0.3, 0.6, 0.72], [-0.36, 0.4, 0.82], [-0.42, 0.2, 0.84], [-0.5, 0.0, 0.8]], [[0.05, 0.66, 0.74], [0.05, 0.42, 0.84], [0.05, 0.2, 0.84], [0.0, 0.0, 0.8]], [[0.42, 0.62, 0.55], [0.5, 0.42, 0.6], [0.54, 0.2, 0.6], [0.54, 0.0, 0.55]]], { seed: 23 });
}
void SIDES;
const wall = (fn: (t: Sculpt) => void) => (s: Sculpt) => { s.tone = '#ece6d8'; s.nearTris = 17000; s.farTris = 900; pressedAt(s, [0, 0, 0], 0, 0.5, fn, { R: -7.2 }); };
const Z = { place: 'Uraniastraße 1', year: '1910', fixed: true, photo: 'urania-reliefs', about: 'Relief beside the inscription on the round front of the Urania.', y: 17.55 };
export default works(
  { ...Z, id: 'urania-relief-nord', name: 'Relief left of the inscription', x: 1007.69, z: -608.76, facing: 312.5, build: wall(north) },
  { ...Z, id: 'urania-relief-sued', name: 'Relief right of the inscription', x: 1006.56, z: -600.69, facing: 243.5, build: wall(south) },
);
