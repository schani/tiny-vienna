import type { Mat, Part } from '../../heroes/iconicKit';
import type { Pt } from './laneKit';

/** What two houses on Bauernmarkt share: a ledge that swings up over groups of windows. */

/** a ledge that follows a path in the plane of the wall, `h` high and `d` deep */
export const ledge = (p: Part, m: Mat, path: Pt[], h: number, d: number, z = 0, e0 = 0, e1 = 0): void => { for (let i = 0; i + 1 < path.length; i++) { const [[a, u], [b, v]] = [path[i], path[i + 1]]; if (b - a < 0.005) continue; const A = i ? a : a - e0 * d, B = i + 2 < path.length ? b : b + e1 * d; p.quad(m, [A, u, z + d], [B, v, z + d], [B, v + h, z + d], [A, u + h, z + d]); p.quad(m, [A, u + h, z + d], [B, v + h, z + d], [b, v + h, z], [a, u + h, z]); p.quad(m, [a, u, z], [b, v, z], [B, v, z + d], [A, u, z + d], 0.72); } };
/** over each group the ledge swings up in an arch with short shoulders */
export const wavy = (s: { long: number; w: number; groups: number[] }, y: number, rise: number): Pt[] => {
  const k = s.w / 2 + (s.w > 2.5 ? 0.62 : 0.3), path: Pt[] = [[0, y]];
  for (const x of s.groups) { path.push([Math.max(0, x - k), y]); for (let i = 0; i <= 10; i++) { const t = (i / 10) * 2 - 1; path.push([x + t * (k - 0.28), y + rise * (0.3 + 0.7 * Math.cos((t * Math.PI) / 2))]); } path.push([Math.min(s.long, x + k), y]); }
  path.push([s.long, y]); return path;
};
