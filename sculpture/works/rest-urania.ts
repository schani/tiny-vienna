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

/** The crouching figure in the hollow corner; q = 1 with its head to the viewer's left, −1 the other way round. */
function crouching(t: Sculpt, q: 1 | -1) {
  const m = (v: V3): V3 => [v[0] * q, v[1], v[2]], M = (r: V3[][]) => { const c = r.map((x) => x.map(m)); return q > 0 ? c : c.reverse(); };
  const near = { hand: m([-0.4, 1.08, 0.86]), elbow: m([-0.75, -1, 0.5]), knee: m([-1, q > 0 ? -0.1 : 0.25, 0.7]), foot: m([1.1, 0.36, 0.42]) };
  const far = { hand: m([-0.42, 1.3, 0.4]), elbow: m([-1, -0.6, 0]), knee: m([-1, -0.2, 0.2]), foot: m([1.3, 0.36, 0.1]) };
  // chest turned to the viewer: the arm on the lower side hangs in front
  const [L, R] = q > 0 ? [far, near] : [near, far];
  pose(t, { ...LADY, p: m([1.16, 0.78, 0.4]), up: m([-1, 0.66, 0.06]), front: m([-0.45, -0.62, 0.66]), k: 2.42, look: m([-0.55, -0.7, 0.45]), handR: R.hand, elbowR: R.elbow, fistR: true, handL: L.hand, elbowL: L.elbow, fistL: true, kneeR: R.knee, footR: R.foot, kneeL: L.knee, footL: L.foot });
  // cloth from the hip down along the hollow edge
  drop(t, M([[[0.94, 1.34, 0.5], [1.02, 1.0, 0.86], [1.0, 0.5, 0.94], [0.92, 0.0, 0.86]], [[1.12, 1.4, 0.5], [1.26, 1.04, 0.84], [1.3, 0.5, 0.9], [1.28, 0.0, 0.82]], [[1.24, 1.36, 0.3], [1.48, 1.0, 0.56], [1.6, 0.5, 0.64], [1.66, 0.0, 0.6]], [[1.26, 1.28, 0.05], [1.56, 0.94, 0.16], [1.74, 0.5, 0.22], [1.86, 0.0, 0.22]]]), { seed: 9 + q, folds: 9, amp: 0.07 });
  // the end of it spread under the knees, folds running aslant
  drop(t, M([[[-0.62, 0.34, 0.3], [-0.64, 0.24, 0.62], [-0.64, 0.12, 0.74], [-0.64, 0.0, 0.74]], [[-0.06, q > 0 ? 0.52 : 0.36, 0.4], [-0.14, 0.3, 0.8], [-0.24, 0.13, 0.86], [-0.3, 0.0, 0.86]], [[0.46, q > 0 ? 0.74 : 0.3, 0.5], [0.4, q > 0 ? 0.5 : 0.24, 1.0], [0.3, 0.17, 0.96], [0.18, 0.0, 0.96]], [[1.04, q > 0 ? 0.8 : 0.56, 0.6], [1.0, 0.4, 1.0], [0.92, 0.2, 1.0], [0.8, 0.0, 1.0]]]), { seed: 21 + q, folds: 11, amp: 0.05 });
}
function north(t: Sculpt) {
  pose(t, { ...LADY, girth: 1.24, p: [-0.06, 2.08, 0.2], up: [0.0, 1, 0.02], front: [0.16, 0, 1], k: 2.14, look: [0.9, 0.08, 0.42], handR: [0.12, 2.74, 0.6], elbowR: [-1.4, -0.5, -0.1], palmR: { palm: [0, 0, -1], dir: [1, 0.3, 0.1], curl: 0.4, spread: 0.2 }, handL: [0.42, 2.0, 0.1], elbowL: [0.8, 0, -0.6], footL: [0.14, 0.36, 0.02], footR: [-0.16, 0.36, 0.02] });
  // cloth slung from the elbow round the hips
  drop(t, [[[-0.58, 2.3, 0.2], [-0.6, 1.8, 0.36], [-0.6, 1.2, 0.3], [-0.6, 0.5, 0.2]], [[-0.24, 1.98, 0.58], [-0.24, 1.6, 0.68], [-0.2, 1.1, 0.5], [-0.2, 0.5, 0.35]], [[0.08, 1.88, 0.6], [0.12, 1.5, 0.68], [0.14, 1.1, 0.5], [0.14, 0.5, 0.35]], [[0.4, 2.02, 0.3], [0.44, 1.6, 0.34], [0.44, 1.1, 0.3], [0.44, 0.5, 0.2]]], { seed: 4 });
  t.piece(() => { for (let i = 0; i < 7; i++) strand(t, [[-0.6 + 0.035 * i, 2.62 - i * 0.03, 0.3 + i * 0.01], [-0.52 + 0.05 * i, 2.26 - i * 0.045, 0.5], [-0.24 + 0.04 * i, 1.98 - i * 0.05, 0.68], [0.12 + 0.01 * i, 1.9 - i * 0.05, 0.68], [0.4, 2.04 - i * 0.05, 0.42]], [0.02, 0.036, 0.04, 0.038, 0.02], { k: 0.012 }); }, 0.024);
  hair(t, [[[-0.28, 3.68, 0.16], [-0.42, 3.52, 0.2], [-0.44, 3.32, 0.24], [-0.54, 3.14, 0.16]], [[-0.3, 3.56, 0.1], [-0.52, 3.42, 0.1], [-0.6, 3.2, 0.12], [-0.64, 2.96, 0.08]], [[0.12, 3.62, 0.2], [0.3, 3.5, 0.24], [0.42, 3.54, 0.2], [0.5, 3.4, 0.14]]]);
  // the panel of leaves and fruit behind her
  t.piece(() => fruits(t, [[0.5, 3.5, 0.08], [0.56, 3.0, 0.12], [0.56, 2.5, 0.12], [0.54, 1.86, 0.2]], () => 0.15, { n: 70, seed: 3 }), 0.024);
  crouching(t, 1);
}
function south(t: Sculpt) {
  pose(t, { ...LADY, girth: 1.18, p: [0.04, 2.08, 0.2], up: [-0.02, 1, 0.02], front: [-0.3, 0, 0.95], k: 2.12, look: [-0.75, 0.42, 0.5], handL: [0.5, 3.52, 0.34], elbowL: [1, -0.1, 0.1], palmL: { palm: [0.2, -1, 0], dir: [0.9, 0.1, 0.3], curl: 0.5, spread: 0.2 }, handR: [-0.2, 2.44, 0.62], elbowR: [-1, -0.5, 0], palmR: { palm: [0.3, 0, -1], dir: [1, -0.4, 0.1], curl: 0.4, spread: 0.2 }, footL: [0.16, 0.36, 0.02], footR: [-0.12, 0.36, 0.02] });
  // the post her hand rests on, a wreath of fruit on its foot
  t.piece(() => { t.slab([0.52, 2.9, 0.06], [0.26, 1.02, 0.3], 0.02, { k: 0.01 }); t.slab([0.52, 3.44, 0.08], [0.33, 0.08, 0.38], 0.02, { k: 0.01 }); t.slab([0.52, 2.4, 0.1], [0.36, 0.08, 0.44], 0.02, { k: 0.01 }); fruits(t, [[0.36, 2.28, 0.4], [0.52, 2.24, 0.42], [0.64, 2.28, 0.3]], () => 0.1, { n: 26, seed: 8 }); }, 0.024);
  drop(t, [[[-0.42, 2.14, 0.3], [-0.46, 1.7, 0.36], [-0.44, 1.1, 0.3], [-0.42, 0.5, 0.2]], [[-0.14, 1.96, 0.56], [-0.14, 1.6, 0.66], [-0.12, 1.1, 0.5], [-0.12, 0.5, 0.35]], [[0.18, 1.94, 0.56], [0.2, 1.6, 0.66], [0.2, 1.1, 0.5], [0.2, 0.5, 0.35]], [[0.6, 2.14, 0.3], [0.62, 1.7, 0.36], [0.6, 1.1, 0.3], [0.58, 0.5, 0.2]]], { seed: 14 });
  // two heavy rolls of cloth about the hips, one end drawn up across the body
  t.piece(() => { for (let i = 0; i < 6; i++) { strand(t, [[-0.42, 2.24 - i * 0.05, 0.38], [-0.24, 1.98 - i * 0.03, 0.62 + i * 0.02], [0.04, 1.96 - i * 0.03, 0.72], [0.2, 2.16 - i * 0.05, 0.62]], [0.03, 0.045, 0.045, 0.03], { k: 0.012 }); strand(t, [[0.14, 2.2 - i * 0.05, 0.62], [0.34, 1.88 - i * 0.04, 0.68], [0.54, 1.86 - i * 0.04, 0.6], [0.7, 2.14 - i * 0.06, 0.4]], [0.03, 0.045, 0.045, 0.03], { k: 0.012 }); } for (let i = 0; i < 3; i++) strand(t, [[-0.34 + 0.05 * i, 2.66 + 0.03 * i, 0.46], [-0.08 + 0.05 * i, 2.4 + 0.03 * i, 0.56], [0.16 + 0.03 * i, 2.14, 0.62]], [0.02, 0.034, 0.03], { k: 0.012 }); }, 0.024);
  hair(t, [[[0.2, 3.62, 0.16], [0.28, 3.46, 0.18], [0.27, 3.28, 0.2], [0.34, 3.1, 0.14]], [[-0.16, 3.52, 0.14], [-0.36, 3.42, 0.14], [-0.42, 3.22, 0.14], [-0.5, 3.0, 0.08]]]);
  crouching(t, -1);
}
void SIDES;
const wall = (fn: (t: Sculpt) => void) => (s: Sculpt) => { s.tone = '#ece6d8'; s.nearTris = 17000; s.farTris = 900; pressedAt(s, [0, 0, 0], 0, 0.5, fn, { R: -7.2 }); };
const Z = { place: 'Uraniastraße 1', year: '1910', fixed: true, photo: 'urania-reliefs', about: 'Relief beside the inscription on the round front of the Urania.', y: 17.6 };
export default works(
  { ...Z, id: 'urania-relief-nord', name: 'Relief left of the inscription', x: 1007.69, z: -608.76, facing: 312.5, build: wall(north) },
  { ...Z, id: 'urania-relief-sued', name: 'Relief right of the inscription', x: 1006.56, z: -600.69, facing: 243.5, build: wall(south) },
);
