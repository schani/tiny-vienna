import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3 } from '../../heroes/iconicKit';
import { roof, roofAt } from '../../heroes/palaceKit';
import { rears } from '../arkaden/block';
import type { Skin, Survey } from './kit';

/**
 * walls to neighbours and courts that follow the roof: the survey gives one height for a whole wall, so that a fire wall stands as a fin over a sloping roof or a
 * court wall ends below it. Here each wall is drawn to its lowest point and filled up from there; what looks over a lower roof has a back as well.
 */
export function follow(p: Part, walls: number[][], faces: V3[][], floors: Pt2[], k: Pick<Skin, 'wall' | 'trim' | 'sash'>, base: number): void {
  const high = Math.min(...walls.map((w) => w[4]).filter((v) => v > 5), 60);
  const fill: Array<{ a: Pt2; b: Pt2; from: number; tops: Pt2[]; deep: number }> = [];
  const list = walls.map(([ax, az, bx, bz, h, open]) => {
    const l = Math.hypot(bx - ax, bz - az);
    const eave = h || high;
    const [u, v] = [(bx - ax) / l, (bz - az) / l];
    const n = Math.max(1, Math.ceil(l / 0.7));
    // the roof just inside the wall
    const tops = Array.from({ length: n + 1 }, (_, i): Pt2 => {
      const s = (l * i) / n;
      const t = Math.max(Math.min(0.12, l / 3), Math.min(l - Math.min(0.12, l / 3), s));
      const y = roofAt(faces, ax + u * t + v * 0.14, az + v * t - u * 0.14);
      return [s, y < 3 ? eave : open ? Math.max(eave, y - 0.03) : y + 0.1];
    });
    const low = Math.min(eave, ...tops.map((t) => t[1]));
    // the back lies behind the panes of the windows
    fill.push({ a: [ax, az], b: [bx, bz], from: low, tops, deep: open ? Math.min(0.3, l / 3) : 0.02 });
    return [ax, az, bx, bz, low, open];
  });
  rears(p, list, floors, k.wall, k.trim, k.sash);
  for (const { a, b, from, tops, deep } of fill) p.on(a, b, (q) => {
    const foot = Math.min(from, base) - 1;
    // ends of a thick wall that stands higher than what it meets
    const [t0, t1] = [tops[0], tops[tops.length - 1]];
    if (deep > 0.02) for (const [s, y] of [t0, t1]) for (const [u, v] of [[0, -deep], [-deep, 0]]) q.quad(k.wall, [s, foot, u], [s, foot, v], [s, y, v], [s, y, u], 0.9);
    for (let i = 0; i + 1 < tops.length; i++) {
      const [[s, y], [t, z]] = [tops[i], tops[i + 1]];
      if (y > from + 0.02 || z > from + 0.02) q.quad(k.wall, [s, from - 0.02, 0], [t, from - 0.02, 0], [t, z, 0], [s, y, 0]);
      q.quad(k.wall, [t, foot, -deep], [s, foot, -deep], [s, y, -deep], [t, z, -deep], 0.9);
      if (deep > 0.02) q.quad(k.trim, [s, y, 0], [t, z, 0], [t, z, -deep], [s, y, -deep]);
    }
  });
}
/** where one plane of the roof ends above the next, or above a strip that no plane covers, the step is closed with a sheet seen from both sides */
export function risers(p: Part, own: V3[][], all: V3[][], rings: Pt2[][], side: Mat, base: number): void {
  const near = (x: number, z: number): number => Math.min(...rings.flatMap((r) => r.map((a, i) => { const b = r[(i + 1) % r.length]; const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); })));
  const inside = (r: Pt2[], x: number, z: number): boolean => r.reduce((o, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !o : o; }, false);
  for (const f of own) {
    const turn = f.reduce((s, a, i) => { const b = f[(i + 1) % f.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.05) return;
      const [u, v] = [((b[0] - a[0]) / l) * turn, ((b[1] - a[1]) / l) * turn];
      const n = Math.max(1, Math.ceil(l / 0.8));
      const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      for (let k = 0; k < n; k++) {
        const [c, d, m] = [at(k / n), at((k + 1) / n), at((k + 0.5) / n)];
        const low = [c, m, d].map((q, j) => { const e = j === 0 ? 0.04 : j === 2 ? -0.04 : 0; return roofAt(all, q[0] + v * 0.06 + u * e * turn, q[1] - u * 0.06 + v * e * turn); });
        let foot = Math.min(...low);
        if (foot < 3) { if (!inside(rings[0], m[0], m[1]) || rings.slice(1).some((r) => inside(r, m[0], m[1])) || near(m[0], m[1]) < 0.3) continue; foot = Math.min(base, m[2]) - 1; }
        if (Math.max(c[2], d[2]) < foot + 0.06) continue;
        // a hair inside the edge so that it does not fight with the sides the roof draws itself
        const q = (o: V3, y: number): V3 => [o[0] - v * 0.012, y, o[1] + u * 0.012];
        const [y, w] = [Math.min(foot - 0.05, c[2]), Math.min(foot - 0.05, d[2])];
        p.quad(side, q(c, y), q(d, w), q(d, d[2] - 0.004), q(c, c[2] - 0.004), 0.92);
        p.quad(side, q(d, w), q(c, y), q(c, c[2] - 0.004), q(d, d[2] - 0.004), 0.92);
      }
    });
  }
}
/** like `body` of the kit, with walls that follow the roof; `over` are more roof faces, drawn elsewhere, that the walls have to reach */
export function snug(p: Part, s: Survey, fronts: number[], floors: Pt2[], k: Skin, base: number, over: V3[][] = []): void {
  follow(p, s.WALLS.filter((_, i) => !fronts.includes(i)), [...s.FACES, ...over], floors, k, base);
  roof(p, s.FACES, base, k.tile, k.flat, k.side, [s.RING, ...s.COURTS]);
  risers(p, s.FACES, [...s.FACES, ...over], [s.RING, ...s.COURTS], k.side, base);
}
/** level sheet over the whole house below its roof, seen from both sides: closes strips along the walls that no plane of the roof covers; rings[1…] are courts */
export function plug(p: Part, rings: Pt2[][], y: number, m: Mat): void {
  const all = rings.flat();
  const holes: number[] = [];
  rings.slice(0, -1).reduce((n, r) => { holes.push(n + r.length); return n + r.length; }, 0);
  const t = earcut(all.flat(), holes);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [all[t[i]], all[t[i + 1]], all[t[i + 2]]].map(([x, z]): V3 => [x, y, z]);
    p.tri(m, a, b, c, 0.9);
    p.tri(m, a, c, b, 0.9);
  }
}
