import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { high } from './kaerntnerPieces';

/** Bay windows of the houses round Krugerstraße, Walfischgasse and Seilerstätte. */
export interface Oriel {
  /** axis, half its width at the front, how far it stands out, width of its slanting sides (0: square) */
  c: number; half: number; out: number; slant?: number;
  y0: number; y1: number;
  /** foot and top of its windows, storey by storey */
  floors: Pt2[];
  wall: Mat; trim: Mat; sash: Mat;
  /** windows side by side at the front, width of one, half circles above them, panes across and up */
  n?: number; w?: number; arch?: boolean[]; cols?: number; rows?: number;
  /** width of the windows in the sides, 0: none */
  side?: number;
  /** ledges under and over every storey */
  ledges?: boolean;
  /** drawn on every face of the front: storey by storey */
  more?: (p: Part, l: number) => void;
}

/** a bay of square or slanting plan over several storeys; closed at foot and head */
export function oriel(q: Part, o: Oriel): void {
  const { c, half, out, slant = 0, y0, y1, floors, wall, trim, sash, n = 1, arch = [], cols = 2, rows = 2, side = 0.5, ledges = true } = o;
  const plan: Pt2[] = [[c - half - slant, 0], [c - half, out], [c + half, out], [c + half + slant, 0]];
  plan.slice(1).forEach((b, i) => q.on(plan[i], b, (p, l) => {
    const front = i === 1, w = front ? (o.w ?? Math.min(1.2, (l - 0.3) / n - 0.3)) : side, k = front ? n : side ? 1 : 0;
    const wins = floors.flatMap(([lo, hi], f) => Array.from({ length: k }, (_, j) => ({ x: (l * (j + 0.5)) / k, w, lo, hi, arch: arch[f] ?? false })));
    high(p, wall, 0, l, y0, y1, wins, 0.14);
    for (const v of wins) { p.pane(v, -0.12, sash, front ? cols : 1, rows, 0.06); if (ledges) p.box(trim, v.x - v.w / 2 - 0.1, v.x + v.w / 2 + 0.1, v.lo - 0.12, v.lo, 0, 0.1); }
    if (ledges) for (const [f, [lo]] of floors.entries()) if (f) p.box(trim, -0.04, l + 0.04, lo - 0.42, lo - 0.28, 0, 0.09);
    if (front) o.more?.(p, l);
  }));
  const lid = (y: number, h: number, e: number): void => { const s = plan.map(([x, z], i): Pt2 => [x + (i < 2 ? -e : e), z ? z + e : 0]); for (let i = 0; i < 3; i++) q.on(s[i], s[i + 1], (p, l) => p.box(trim, 0, l, y, y + h, -0.3, 0)); q.quad(trim, [s[3][0], y, 0], [s[2][0], y, s[2][1]], [s[1][0], y, s[1][1]], [s[0][0], y, 0]); q.quad(trim, [s[0][0], y + h, 0], [s[1][0], y + h, s[1][1]], [s[2][0], y + h, s[2][1]], [s[3][0], y + h, 0]); };
  lid(y0 - 0.22, 0.24, 0.1); lid(y1, 0.28, 0.16);
}

/** a slab of a balcony with its rails or balusters */
export function balcony(q: Part, m: Mat, x0: number, x1: number, y: number, d: number, how: 'iron' | 'stone', iron: Mat = 'iron#26282b'): void {
  q.box(m, x0, x1, y - 0.28, y, 0, d, true); q.box(m, x0 - 0.06, x1 + 0.06, y - 0.1, y, 0, d + 0.06, true);
  const runs: Array<[Pt2, Pt2]> = [[[x0, 0], [x0, d - 0.06]], [[x0, d - 0.06], [x1, d - 0.06]], [[x1, d - 0.06], [x1, 0]]];
  for (const [a, b] of runs) q.on(a, b, (p, l) => {
    if (how === 'iron') { for (const h of [0.08, 0.98]) p.box(iron, 0, l, y + h - 0.02, y + h + 0.02, -0.02, 0.02); p.detail(0.06, () => { for (let v = 0.1; v < l; v += 0.13) p.box(iron, v - 0.01, v + 0.01, y + 0.08, y + 0.98, -0.01, 0.01); for (let v = 0.3; v < l - 0.1; v += 0.52) p.arc(iron, v, y + 0.55, 0.1, 0.13, -0.01, 0.015, 0, Math.PI * 2, 9); }); return; }
    p.box(m, 0, l, y, y + 0.14, -0.12, 0.02, true); p.box(m, 0, l, y + 0.8, y + 0.96, -0.14, 0.04, true); for (const x of [0.12, l - 0.12]) p.box(m, x - 0.12, x + 0.12, y, y + 0.95, -0.12, 0.05, true);
    p.detail(0.1, () => { for (let v = 0.38; v < l - 0.26; v += 0.27) p.lathe(m, [[0.05, y + 0.14], [0.09, y + 0.32], [0.045, y + 0.58], [0.07, y + 0.8]], v, -0.05, 6); });
  });
}
