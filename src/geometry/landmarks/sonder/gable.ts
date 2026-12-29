import type { Pt2 } from '../../../types';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { stamp } from '../palais-ephrussi/kit';

/** Upright walls with a curved top: gables, frontispieces, little lucarnes. */

/** height of the outline at x: the points run from the middle outwards for one side, the other mirrors it; `k` rounds them */
export const profile = (o: Pt2[]): ((x: number) => number) => (x) => {
  const u = Math.abs(x);
  for (let i = 0; i + 1 < o.length; i++) if (u <= o[i + 1][0]) { const [a, b] = [o[i], o[i + 1]]; const t = b[0] - a[0] < 1e-6 ? 1 : (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }
  return o[o.length - 1][1];
};
/** quarter of an ellipse between two points as steps: `out` bulges, otherwise hollow */
export const curve = (a: Pt2, b: Pt2, out: boolean, n = 8): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (Math.PI / 2); return out ? [a[0] + (b[0] - a[0]) * Math.sin(t), b[1] + (a[1] - b[1]) * Math.cos(t)] : [a[0] + (b[0] - a[0]) * (1 - Math.cos(t)), a[1] + (b[1] - a[1]) * Math.sin(t)]; });

/** wall about x = c from y0 to the outline, with windows, a moulded coping `lip` wide and a back `deep` metres behind */
export function crownWall(p: Part, m: Mat, c: number, half: number, y0: number, top: (x: number) => number, o: { wins?: Win[]; deep?: number; lip?: number; cope?: Mat; rim?: number; n?: number; back?: Mat } = {}): void {
  const { wins = [], deep = 0.5, lip = 0.18, cope = m, rim = 0.2, n = 48, back = m } = o;
  const xs = [...new Set([...Array.from({ length: n + 1 }, (_, i) => -half + (2 * half * i) / n), ...wins.flatMap((w) => { const k = w.arch ? 12 : 1; return Array.from({ length: k + 1 }, (_, i) => w.x - c - w.w / 2 + (w.w * i) / k); })])].sort((a, b) => a - b);
  const head = (w: Win, x: number): number => (w.arch ? w.hi - w.w / 2 + Math.sqrt(Math.max(0, (w.w / 2) ** 2 - (x + c - w.x) ** 2)) : w.hi);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [u, v] = [xs[i], xs[i + 1]]; if (v - u < 1e-4) continue; const mid = (u + v) / 2 + c;
    const [tu, tv] = [top(u + 1e-5), top(v - 1e-5)];
    const part = (a: number, b: number, d: number, e: number, z = 0): void => { if (d > a || e > b) p.quad(m, [c + u, a, z], [c + v, b, z], [c + v, Math.max(b, e), z], [c + u, Math.max(a, d), z]); };
    let [a, b] = [y0, y0];
    for (const w of wins.filter((k) => mid > k.x - k.w / 2 && mid < k.x + k.w / 2).sort((k, l) => k.lo - l.lo)) {
      part(a, b, w.lo, w.lo); a = head(w, u); b = head(w, v);
      p.quad(m, [c + u, a, -0.22], [c + v, b, -0.22], [c + v, b, 0], [c + u, a, 0], 0.82); p.quad(m, [c + u, w.lo, 0], [c + v, w.lo, 0], [c + v, w.lo, -0.22], [c + u, w.lo, -0.22]);
    }
    part(a, b, tu, tv);
    p.quad(back, [c + v, y0, -deep], [c + u, y0, -deep], [c + u, tu, -deep], [c + v, tv, -deep]);
    // coping: under side, face, top
    p.quad(cope, [c + u, tu - rim, lip * 0.6], [c + v, tv - rim, lip * 0.6], [c + v, tv - 0.05, lip], [c + u, tu - 0.05, lip]);
    p.quad(cope, [c + u, tu - rim - 0.05, 0], [c + v, tv - rim - 0.05, 0], [c + v, tv - rim, lip * 0.6], [c + u, tu - rim, lip * 0.6], 0.85);
    p.quad(cope, [c + u, tu - 0.05, lip], [c + v, tv - 0.05, lip], [c + v, tv + 0.02, -deep], [c + u, tu + 0.02, -deep]);
  }
  for (const w of wins) { const s = w.arch ? w.hi - w.w / 2 : w.hi; for (const k of [-1, 1]) { const x = w.x + (k * w.w) / 2; if (k < 0) p.quad(m, [x, w.lo, 0], [x, w.lo, -0.22], [x, s, -0.22], [x, s, 0], 0.88); else p.quad(m, [x, w.lo, -0.22], [x, w.lo, 0], [x, s, 0], [x, s, -0.22], 0.88); } }
  for (const s of [-1, 1]) { const x = c + s * half; const t = top(s * (half - 1e-5)); const [z0, z1] = [-deep, lip * 0.6]; if (s > 0) p.quad(m, [x, y0, z1], [x, y0, z0], [x, t, z0], [x, t, z1], 0.9); else p.quad(m, [x, y0, z0], [x, y0, z1], [x, t, z1], [x, t, z0], 0.9); }
}
/** zinc urn with a fat belly */
export const fatUrn = (p: Part, m: Mat, x: number, y: number, z: number, h: number): void => stamp(p, `fat${m}${h}`, x, y, z, (q) => { q.box(m, -h * 0.24, h * 0.24, 0, h * 0.08, -h * 0.24, h * 0.24, true); q.curve(() => q.lathe(m, ([[0.2, 0.08], [0.12, 0.16], [0.14, 0.24], [0.34, 0.42], [0.42, 0.58], [0.4, 0.66], [0.43, 0.68], [0.43, 0.73], [0.36, 0.78], [0.22, 0.86], [0.12, 0.92], [0.12, 0.98], [0.01, 1.04]] as Pt2[]).map(([a, b]): Pt2 => [a * h, b * h]), 0, 0, 18)); });
