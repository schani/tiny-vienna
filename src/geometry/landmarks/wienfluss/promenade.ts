import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { paced, span } from '../water/banks';
import type { Shrub } from '../water/shrubs';

/** Balustrades and the arcade with its trellis along the promenades of the Stadtpark, 1903-06; from photographs. */
const PALE: Mat = '#d5cfc1', TUB: Mat = '#d6d4c6', GREEN: Mat = '#5c8f83', TRELLIS: Mat = '#7f9a83';

/** vase of four sides: hundreds stand along the promenades */
const BALUSTER = (() => {
  const p = new Part();
  p.detail(0.16, () => p.curve(() => {
    const rows = [[0.075, 0.14], [0.13, 0.42], [0.06, 0.84]];
    const at = (r: number, y: number, i: number): V3 => [Math.sin(Math.PI / 4 + (i * Math.PI) / 2) * r, y, Math.cos(Math.PI / 4 + (i * Math.PI) / 2) * r];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) p.quad(PALE, at(rows[j][0], rows[j][1], i), at(rows[j][0], rows[j][1], i + 1), at(rows[j + 1][0], rows[j + 1][1], i + 1), at(rows[j + 1][0], rows[j + 1][1], i));
  }));
  return p;
})();

/** turned balusters between pedestals; every third pedestal carries a tub with flowers */
export function balustrade(p: Part, line: V3[], green: Shrub[]) {
  const at = paced(line, 4.4);
  at.forEach((a, i) => {
    const b = at[i + 1];
    const t = b ?? at[i - 1];
    if (!t) return;
    const ry = Math.atan2(a[2] - t[2], t[0] - a[0]);
    const q = new Part();
    q.box(PALE, -0.42, 0.42, -0.4, 0.9, -0.24, 0.24, true);
    q.box(PALE, -0.48, 0.48, 0.9, 1.06, -0.3, 0.3, true);
    if (i % 3 === 1) {
      q.box(TUB, -0.42, 0.42, 1.14, 1.72, -0.27, 0.27, true);
      for (const x of [-0.42, 0.42]) for (const z of [-0.27, 0.27]) q.box(GREEN, x - 0.045, x + 0.045, 1.08, 1.82, z - 0.045, z + 0.045, true);
      for (const y of [1.2, 1.62]) q.box(GREEN, -0.43, 0.43, y, y + 0.03, -0.28, 0.28, true);
      green.push({ x: a[0], y: a[1] + 1.6, z: a[2], r: 0.45, h: 0.6, bloom: true });
    }
    p.add(q, a[0], a[1], a[2], ry);
    if (!b) return;
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 1.6) return;
    const r = new Part();
    r.box(PALE, 0.4, l - 0.4, -0.3, 0.14, -0.16, 0.16, true);
    r.box(PALE, 0.4, l - 0.4, 0.84, 1.02, -0.2, 0.2, true);
    const n = Math.round((l - 0.8) / 0.5);
    for (let k = 0; k < n; k++) r.add(BALUSTER, 0.4 + ((k + 0.5) * (l - 0.8)) / n, 0, 0);
    span(p, r, a, b);
  });
}

/** blind arches with trellis along the retaining wall; `line` is its foot, a to b left to right seen from the river */
export function arcade(p: Part, a: Pt2, b: Pt2, foot: number, top: number) {
  p.on(a, b, (q, l) => {
    const n = Math.round(l / 2.75);
    const w = l / n;
    const [spring, r] = [top - 1.55, w * 0.31];
    q.box(PALE, 0, l, top - 0.3, top, 0, 0.42, true);
    q.box(PALE, 0, l, foot - 0.3, foot + 0.35, 0, 0.36, true);
    for (let i = 0; i <= n; i++) {
      const x = i * w;
      q.pilaster(PALE, x, 0.52, foot + 0.35, top - 0.3, 0, 0.28, 0.3);
      // the pier runs on above the balustrade and ends in a ball
      if (i % 3 === 0) {
        q.box(PALE, x - 0.3, x + 0.3, top, top + 1.35, -0.12, 0.42, true);
        q.ball(PALE, [x, top + 1.58, 0.15], 0.24, 9);
      }
      if (i === n) break;
      const m = x + w / 2;
      const o = { x: m, w: r * 2, lo: foot + 0.35, hi: spring + r, arch: true };
      q.wall(PALE, x + 0.26, x + w - 0.26, foot + 0.35, top - 0.3, [o], 0.16, 0.14);
      q.flat('#8f8a7a', m - r, m + r, foot + 0.35, spring + r, 0.025);
      q.arc(PALE, m, spring, r, r + 0.14, 0.16, 0.22, 0, Math.PI, 10);
      q.detail(0.03, () => {
        for (let k = -3; k <= 3; k++) {
          const u = (k / 3.5) * r;
          q.flat(TRELLIS, m + u - 0.02, m + u + 0.02, foot + 0.35, spring + Math.sqrt(r * r - u * u), 0.09);
        }
        for (let y = foot + 0.6; y < spring + r * 0.7; y += 0.3) {
          const u = y > spring ? Math.sqrt(r * r - (y - spring) ** 2) : r;
          q.flat(TRELLIS, m - u, m + u, y - 0.02, y + 0.02, 0.1);
        }
      });
    }
  });
}
