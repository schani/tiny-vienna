import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { palmette, rosette } from '../../heroes/ringOrnament';
import { bevel, bracket, capital, hash, stamp } from '../palais-ephrussi/kit';

/**
 * Members that the houses round the City Hall and the Telegraph Office share: moulded arches, fluted pilasters, window frames with
 * hoods on brackets, cornices on corbels. Everything stands on the plane z = 0 of a front, +z towards the street.
 */

/** moulded ring round an arch: list of [inner radius, outer radius, height over the wall] */
export function archivolt(p: Part, m: Mat, x: number, y: number, rings: Array<[number, number, number]>, z = 0, a0 = 0, a1 = Math.PI, n = 14): void {
  for (const [a, b, d] of rings) p.arc(m, x, y, a, b, z, z + d, a0, a1, n);
}

/** pilaster with hollow flutes, moulded foot and leaf capital */
export function fluted(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, cap = w * 1.12, n = 6): void {
  const c = y1 - cap;
  p.run([[x - w / 2, 0], [x + w / 2, 0]], [[d + 0.12, y0], [d + 0.12, y0 + 0.2], [d + 0.09, y0 + 0.22], [d + 0.12, y0 + 0.3], [d + 0.03, y0 + 0.36], [d + 0.06, y0 + 0.43], [d, y0 + 0.5]], m);
  p.box(m, x - w / 2, x + w / 2, y0, y0 + 0.75, 0, d);
  p.box(m, x - w / 2, x + w / 2, c - 0.14, c, 0, d);
  for (const s of [-1, 1]) p.quad(m, [x + (s * w) / 2, y0 + 0.7, s > 0 ? d : 0], [x + (s * w) / 2, y0 + 0.7, s > 0 ? 0 : d], [x + (s * w) / 2, c, s > 0 ? 0 : d], [x + (s * w) / 2, c, s > 0 ? d : 0]);
  p.flat(m, x - w / 2, x + w / 2, y0 + 0.7, c, d - 0.045, 0.82);
  // ribs between the flutes
  const step = w / n;
  for (let i = 0; i <= n; i++) {
    const [a, b] = [Math.max(x - w / 2, x - w / 2 + i * step - step * 0.2), Math.min(x + w / 2, x - w / 2 + i * step + step * 0.2)];
    p.flat(m, a, b, y0 + 0.7, c - 0.1, d);
    p.detail(0.06, () => {
      if (i) p.quad(m, [a, y0 + 0.7, d - 0.045], [a, y0 + 0.7, d], [a, c - 0.1, d], [a, c - 0.1, d - 0.045], 0.9);
      if (i < n) p.quad(m, [b, y0 + 0.7, d], [b, y0 + 0.7, d - 0.045], [b, c - 0.1, d - 0.045], [b, c - 0.1, d], 0.9);
    });
  }
  stamp(p, `cap${m}${w}${cap}${d}`, x, c, 0, (q) => capital(q, m, 0, 0, cap, w, d));
}

/** plain pilaster with a moulded foot and head */
export function lesene(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, foot = 0.3, head = 0.34): void {
  const e: Pt2[] = [[x - w / 2, 0], [x + w / 2, 0]];
  p.box(m, x - w / 2, x + w / 2, y0, y1, 0, d);
  p.run(e, [[0, y0], [d + 0.06, y0], [d + 0.06, y0 + foot * 0.6], [d, y0 + foot]], m);
  p.run(e, [[d, y1 - head], [d + 0.03, y1 - head + 0.03], [d + 0.03, y1 - head * 0.7], [d, y1 - head * 0.65], [d, y1 - head * 0.35], [d + 0.09, y1 - 0.04], [d + 0.09, y1], [0, y1]], m);
}

/** frame of a window in three steps, `b` broad, up both sides and across the top */
export function frame(p: Part, m: Mat, w: Win, b: number, d = 0.12, z = 0, sill = true): void {
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  for (const [a, c, h] of [[0, 0.42, 0.5], [0.42, 0.76, 0.78], [0.76, 1, 1]]) {
    p.box(m, l - b * c, l - b * a, w.lo, w.hi + b * c, z, z + d * h);
    p.box(m, r + b * a, r + b * c, w.lo, w.hi + b * c, z, z + d * h);
    p.box(m, l - b * a, r + b * a, w.hi + b * a, w.hi + b * c, z, z + d * h);
  }
  if (sill) p.run([[l - b - 0.05, z], [r + b + 0.05, z]], [[0, w.lo - 0.2], [d * 0.6, w.lo - 0.18], [d * 0.8, w.lo - 0.08], [d + 0.12, w.lo - 0.05], [d + 0.12, w.lo + 0.01], [0, w.lo + 0.03]], m);
}

/** tendrils on a frieze: waving stem with leaves and flowers */
export function tendril(p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number): void {
  const n = Math.max(2, 2 * Math.round((x1 - x0) / h / 1.6));
  const w = (x1 - x0) / n;
  p.detail(0.07, () => {
    rosette(p, m, (x0 + x1) / 2, y, z, h * 0.42);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      const up = i % 2 ? 1 : -1;
      p.arc(m, c, y - up * h * 0.18, w * 0.4, w * 0.5, z, z + 0.035, up > 0 ? 0.1 : Math.PI + 0.1, up > 0 ? Math.PI - 0.1 : 2 * Math.PI - 0.1, 5);
      if (Math.abs(c - (x0 + x1) / 2) > w * 0.6) rosette(p, m, c, y - up * h * 0.12, z, h * 0.26);
    }
  });
}

/** straight hood or gable over a window: frieze, slab on two brackets; `hw` half width of the slab */
export function hooded(p: Part, m: Mat, x: number, y: number, hw: number, half: number, o: { frieze?: number; drop?: number; gable?: number; out?: number; z?: number } = {}): void {
  const { frieze = 0.5, drop = 1.0, gable = 0, out = 0.42, z = 0 } = o;
  const t = y + frieze;
  if (frieze > 0.3) tendril(p, m, x - half * 0.8, x + half * 0.8, y + frieze * 0.52, frieze * 0.6, z + 0.03);
  for (const s of [-1, 1]) {
    const c = x + s * (hw - 0.17);
    stamp(p, `br${m}${drop}${out}`, c, t - drop, z, (q) => { bracket(q, m, 0, 0, drop, 0, out * 0.72, 0.2); q.detail(0.06, () => palmette(q, m, 0, drop * 0.02, out * 0.24, 0.17, drop * 0.3, 0.05, 5)); });
    p.box(m, c - 0.13, c + 0.13, t - 0.02, t + 0.06, z, z + out * 0.8);
  }
  p.run([[x - hw, z], [x + hw, z]], [[0, t], [0.1, t], [0.13, t + 0.06], [out * 0.8, t + 0.08], [out * 0.8, t + 0.17], [out, t + 0.22], [out, t + 0.26], [0, t + 0.28]], m);
  if (!gable) return;
  const [b, e] = [t + 0.27, hw];
  p.prism(m, [[x - e + 0.2, b], [x + e - 0.2, b], [x, b + gable - 0.14]], z, z + 0.08);
  for (const s of [-1, 1]) for (const [lift, thick, d] of [[0, 0.1, out * 0.8], [0.1, 0.07, out]]) {
    const q: Pt2[] = [[x + s * e, b + lift - 0.02], [x + s * e, b + lift + thick], [x, b + gable + lift + thick], [x, b + gable + lift - 0.02]];
    p.prism(m, s > 0 ? q : q.reverse(), z, z + d);
  }
}

/** corbels under the main cornice, `n` over the length, each with a leaf, and coffers with flowers between them */
export function corbels(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, step: number, w = 0.26, flowers = true): void {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    stamp(p, `cb${m}${y1 - y0}${d}${w}`, x, y0, 0, (q) => { bracket(q, m, 0, 0, y1 - y0, 0, d, w); q.box(m, -w / 2 - 0.03, w / 2 + 0.03, y1 - y0 - 0.05, y1 - y0, 0, d + 0.03); });
    if (flowers && i + 1 < n) stamp(p, `fl${m}`, x + (x1 - x0) / n / 2, (y0 + y1) / 2 - 0.02, 0.01, (q) => q.detail(0.08, () => rosette(q, m, 0, 0, 0, 0.15)));
  }
}

/** carved keystone: wedge with a leaf bent over its front, two scrolls at its head */
export function keystone(p: Part, m: Mat, x: number, y0: number, y1: number, w0: number, w1: number, z: number, d: number): void {
  bevel(p, m, [[x - w0 / 2, y0], [x + w0 / 2, y0], [x + w1 / 2, y1], [x - w1 / 2, y1]], z, d, 0.03);
  p.detail(0.08, () => {
    palmette(p, m, x, y0 + (y1 - y0) * 0.2, z + d, w0 * 0.8, (y1 - y0) * 0.55, 0.07, 5);
    for (const s of [-1, 1]) p.arc(m, x + s * w1 * 0.28, y1 - w1 * 0.24, 0.0, w1 * 0.2, z + d, z + d + 0.05, 0, Math.PI * 2, 8);
    p.box(m, x - w1 / 2 - 0.03, x + w1 / 2 + 0.03, y1 - 0.05, y1, z, z + d + 0.06);
  });
}

/** flat courses with fine joints, drawn as thin grooves so that the wall behind stays one piece */
export function joints(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, wins: Win[] = [], len = 1.5, z = 0): void {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  p.detail(0.025, () => {
    for (let r = 0; r <= rows; r++) {
      const y = y0 + ((y1 - y0) * r) / rows;
      let runs: Pt2[] = [[x0, x1]];
      for (const o of wins) if (y > o.lo - 0.02 && y < o.hi + 0.02) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.08);
      for (const [a, b] of runs) {
        p.box(m, a, b, y - 0.009, y + 0.009, z - 0.01, z + 0.004);
        if (r === rows || !len) continue;
        const n = Math.round((b - a) / len);
        for (let k = 1; k < n + (r % 2); k++) {
          const x = a + ((b - a) * (k - (r % 2) / 2)) / n;
          const t = y + (y1 - y0) / rows;
          if (!wins.some((o) => t > o.lo && y < o.hi && Math.abs(x - o.x) < o.w / 2 + 0.05)) p.box(m, x - 0.008, x + 0.008, y, t, z - 0.01, z + 0.004);
        }
      }
    }
  });
}

/** two or more casement windows side by side with stone or wooden posts between */
export function lights(p: Part, w: Win, z: number, sash: Mat, glass: string, parts = 1, post = 0.22, stone: Mat | null = null): Win[] {
  const v = (w.w - post * (parts - 1)) / parts;
  return Array.from({ length: parts }, (_, i) => {
    const o: Win = { x: w.x - w.w / 2 + v / 2 + i * (v + post), w: v, lo: w.lo, hi: w.hi };
    p.pane(o, z, sash, 2, 0, 0.06, glass);
    if (i) { const c = o.x - v / 2 - post / 2; p.box(stone ?? sash, c - post / 2, c + post / 2, w.lo, w.hi, z, z + (stone ? 0.2 : 0.1)); }
    // curtains or a blind behind some of them
    if (hash(o.x, w.lo) < 0.3) p.flat('#d9d3c4', o.x - v / 2 + 0.07, o.x + v / 2 - 0.07, w.hi - (w.hi - w.lo) * (0.2 + 0.4 * hash(w.lo, o.x)), w.hi - 0.06, z + 0.01, 0.9);
    return o;
  });
}

/** point on the outline a → b, s metres along and d metres out */
export const spot = (a: Pt2, b: Pt2, s: number, d = 0): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u * s - v * d, a[1] + v * s + u * d]; };
export type { V3 };
