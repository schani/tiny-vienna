import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { spiral, strip } from '../../heroes/palaceKit';
import { stamp } from '../palais-ephrussi/kit';

/** Bowed balconies and other round things on a front. */

/** half an ellipse in plan before the wall, left to right seen from outside: half width a, depth b */
export const bow = (a: number, b: number, n = 16): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * a, Math.sin(t) * b]; });

/** bowl of half ellipses [half width, depth, height] from the foot up, closed at foot and top */
export function bowl(p: Part, m: Mat, rings: Array<[number, number, number]>, n = 18): void {
  const at = (k: number): V3[] => bow(rings[k][0], rings[k][1], n).map(([x, z]) => [x, rings[k][2], z]);
  p.curve(() => {
    for (let k = 0; k + 1 < rings.length; k++) { const [u, v] = [at(k), at(k + 1)]; for (let i = 0; i < n; i++) p.quad(m, u[i], u[i + 1], v[i + 1], v[i]); }
  });
  const [f, t] = [at(0), at(rings.length - 1)];
  for (let i = 1; i < n; i++) { p.tri(m, f[0], f[i + 1], f[i], 0.8); p.tri(m, t[0], t[i], t[i + 1]); }
}

/** iron rail of curls on a bow: `n` equal pieces, y the floor, h the height */
export function curls(p: Part, m: Mat, a: number, b: number, y: number, h: number, n = 9): void {
  // equal lengths along the ellipse
  const fine = bow(a, b, 120);
  const len = [0];
  for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const all = len[120];
  const on = (s: number): Pt2 => { let i = 1; while (i < 120 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1]); return [fine[i - 1][0] + (fine[i][0] - fine[i - 1][0]) * t, fine[i - 1][1] + (fine[i][1] - fine[i - 1][1]) * t]; };
  for (let i = 0; i < n; i++) {
    const [u, v] = [on((all * i) / n), on((all * (i + 1)) / n)];
    p.limb(m, [u[0], y + h, u[1]], [v[0], y + h, v[1]], 0.028, 0.028, 5);
    p.limb(m, [u[0], y + 0.06, u[1]], [v[0], y + 0.06, v[1]], 0.018, 0.018, 4);
    const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
    stamp(p, `curl${i % 2}${h}${l.toFixed(2)}`, (u[0] + v[0]) / 2, y, (u[1] + v[1]) / 2, (q) => {
      const s = i % 2 ? 1 : -1;
      const line = (o: Pt2[], w = 0.028): void => strip(q, m, o, o.map(() => w), -0.012, 0.03);
      line(spiral(s * l * 0.12, h * 0.6, h * 0.3, s > 0 ? 0.55 : 0.95, s * 1.6)); line(spiral(-s * l * 0.22, h * 0.3, h * 0.2, s > 0 ? 0.1 : 0.4, -s * 1.4));
      line([[-s * l * 0.5, h * 0.9], [-s * l * 0.3, h * 0.55], [s * l * 0.1, h * 0.3], [s * l * 0.5, h * 0.12]]);
      q.box(m, -l / 2 - 0.012, -l / 2 + 0.012, 0.05, h, -0.012, 0.012, true);
    }, Math.atan2(-(v[1] - u[1]), v[0] - u[0]));
  }
}
