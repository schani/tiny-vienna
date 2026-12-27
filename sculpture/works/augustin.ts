import type { V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { flower } from './minorit.ts';

const DARK = '#5f5446';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** cross-flower of a pinnacle; origin at the tip of its spirelet */
function small(s: Sculpt) {
  s.tone = DARK;
  s.nearTris = 3500;
  s.farTris = 120;
  s.piece(() => {
    s.ell([0, 0.02, 0], [0.13, 0.05, 0.13], { k: 0.02 });
    flower(s, 0.22, 0, 0.95);
  }, 0.036);
}
/** cross-flower of the spire: four pierced leaves about the shaft; origin on the ring below it */
function large(s: Sculpt) {
  s.tone = DARK;
  s.nearTris = 14000;
  s.farTris = 500;
  s.piece(() => {
    s.limb([0, -0.1, 0], [0, 1.35, 0], 0.2, 0.13, { k: 0.02 });
    s.ell([0, 1.42, 0], [0.24, 0.12, 0.24], { k: 0.04 });
    for (const i of range(4)) {
      const a = i * 1.571, p = (u: number, v: number, e = 0): V3 => [Math.sin(a) * u + Math.cos(a) * e, v, Math.cos(a) * u - Math.sin(a) * e];
      // two stems frame the opening, lobes along the upper edge
      s.tube([p(0.15, 0.1), p(0.45, 0.18), p(0.78, 0.42), p(1.0, 0.72)], [0.1, 0.12, 0.15, 0.1], { k: 0.04 });
      s.tube([p(0.12, 1.2), p(0.4, 1.0), p(0.72, 0.85), p(1.02, 0.7)], [0.12, 0.15, 0.15, 0.11], { k: 0.04 });
      s.tube([p(0.42, 0.24), p(0.47, 0.6), p(0.4, 0.98)], [0.1, 0.09, 0.1], { k: 0.04 });
      for (const [u, v] of [[0.35, 1.12], [0.6, 1.0], [0.84, 0.88], [1.04, 0.72], [0.86, 0.46], [0.56, 0.2]]) s.ell(p(u, v), [0.13, 0.14, 0.13], { k: 0.03 });
      for (const f of [-1, 1]) for (const [u, v] of [[0.55, 0.92], [0.85, 0.78], [0.7, 0.42]]) s.tube([p(u - 0.1, v), p(u, v + 0.05, f * 0.14), p(u + 0.08, v - 0.03, f * 0.22)], [0.07, 0.11, 0.05], { k: 0.025 });
    }
  }, 0.044);
}
const place = 'Augustinerkirche';
const at = (x: number, y: number, z: number, ry = 0) => inChurch('augustin', x, y, z, ry);
const part = (id: string, name: string, about: string, p: ReturnType<typeof at>, build: Work['build'], also?: Array<ReturnType<typeof at>>): Work => ({ id: `augustin-${id}`, name, about, place, series: place, photo: 'augustin', artist: '', year: '', fixed: true, ...p, build, ...(also ? { also } : {}) });
const [A, D] = [2.85, 2.45];
const tips = [...[-1, 1].flatMap((u) => [-1, 1].map((v) => at(u * A, 48.42, v * D, 45))), ...[-1, 1].flatMap((u) => [at(u * A, 47.97, 0, 45), at(0, 47.97, u * D, 45)])];

export default works(
  part('blumen', 'Kreuzblumen der Fialen', 'Leaf finials on the pinnacles of the tower gallery.', tips[0], small, tips.slice(1)),
  part('kreuzblume', 'Kreuzblume', 'Finial of the spire.', at(0, 55.0, 0, 45), large),
);
