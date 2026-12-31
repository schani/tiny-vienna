import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Pt } from './laneKit';

/** What the houses share that the city built round the Fischerstiege after 1950: plain plaster, white casements of two leaves in thin moulded frames, ledges of stone, rough walls below them, and streets that fall by a whole storey along one front. */
export const PLASTER = '#cdc8b9', ROUGH = '#a69f91', STONE = '#8d8a82', WHITE: Mat = 'sash#dcdbd5', RIM = '#c4c1b6', LEAD: Mat = 'metal#5f5d58', GLASS = '#46525a', IRON: Mat = 'iron#232426', TILE = '#6e4a3c';

type Row = [number[], number[]];
const fall = (row: number[], t: number): number => { const u = Math.min(Math.max(t, 0), 1) * (row.length - 1), i = Math.min(Math.floor(u), row.length - 2); return row[i] + (row[i + 1] - row[i]) * (u - i); };
/** height at which something must be drawn below 4.3 m to stand at `y` when the terrain has moved it by the slope `d` */
const raised = (y: number, d: number): number => (d < 0 ? (y >= 1 ? y : y - d <= 0.35 ? y - d : (y - d / 0.65) / (1 - d / 0.65)) : y - d <= 0.35 ? y - d : (y - (4.3 * d) / 3.95) / (1 - d / 3.95));
/** Pieces are drawn at the heights they shall have. The terrain lowers whatever lies below 1 m by the slope of the pavement (and lifts what lies below 4.3 m where that is higher): this turns it back. `falls`: ground over the foot of the house at even steps along the front, at the wall and 1.5 m before it. */
export const settle = (q: Part, long: number, falls: Row): Part => {
  const { pos } = q;
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1]; if (y >= 4.3) continue; const [a, b] = falls.map((row) => fall(row, pos[i] / long)); pos[i + 1] = raised(y, a + (b - a) * Math.min(2, Math.max(0, pos[i + 2] / 1.5))); }
  return q;
};
/** The same for what runs round the corners of a house, a ledge or a plinth drawn along `path` ([x, z][], left to right seen from outside): `falls` has one pair of rows for every side of the path. */
export const settleAlong = (q: Part, path: Array<[number, number]>, falls: Row[]): Part => {
  const { pos } = q, sides = falls.map((rows, i) => { const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, l, x: (b[0] - a[0]) / l, z: (b[1] - a[1]) / l, rows }; });
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1]; if (y >= 4.3) continue; let near = Infinity, d = 0;
    for (const { a, l, x, z, rows } of sides) { const u = pos[i] - a[0], v = pos[i + 2] - a[1], t = u * x + v * z, out = v * x - u * z, far = Math.hypot(out, Math.max(0, -t, t - l)); if (far >= near - 1e-6) continue; near = far; const [p, r] = rows.map((row) => fall(row, t / l)); d = p + (r - p) * Math.min(2, Math.max(0, out / 1.5)); }
    pos[i + 1] = raised(y, d);
  }
  return q;
};

/** white casement of two leaves, `n` panes one over the other in each */
export const leaf = (q: Part, w: number, h: number, n = 3, z = -0.14): void => {
  q.pane({ x: 0, w, lo: 0, hi: h }, z, WHITE, 2, 0, 0.075, GLASS); q.box(WHITE, -0.06, 0.06, 0, h, z, z + 0.055, true);
  q.detail(0.03, () => { for (let k = 1; k < n; k++) for (const s of [-1, 1]) q.box(WHITE, Math.min(s * 0.06, (s * w) / 2), Math.max(s * 0.06, (s * w) / 2), (h * k) / n - 0.014, (h * k) / n + 0.014, z, z + 0.03); });
};
/** frame of two mouldings and a sill of sheet metal */
export const rim = (q: Part, w: number, h: number, b = 0.17, m: Mat = RIM): void => {
  const e = w / 2; for (const [f, d] of [[1, 0.035], [0.5, 0.065]]) { const g = b * f; for (const s of [-1, 1]) q.box(m, s < 0 ? -e - g : e, s < 0 ? -e : e + g, 0, h, 0, d, true); q.box(m, -e - g, e + g, h, h + g, 0, d, true); }
  q.box(LEAD, -e - b - 0.02, e + b + 0.02, -0.055, 0.005, -0.12, 0.09, true);
};
/** rows of windows: middle axes, sill heights */
export const rows = (p: Part, key: string, xs: number[], los: number[], w: number, h: number, draw?: (q: Part) => void): Win[] => {
  for (const x of xs) for (const y of los) stamp(p, key, x, y, 0, draw ?? ((q) => { leaf(q, w, h); rim(q, w, h); }));
  return xs.flatMap((x) => los.map((lo): Win => ({ x, w, lo, hi: lo + h })));
};
/** small window of the rough storey, a single slab under it */
export const low = (q: Part, w: number, h: number, slab = true): void => { leaf(q, w, h, 3, -0.16); if (slab) q.box(LEAD, -w / 2 - 0.05, w / 2 + 0.05, -0.06, 0, -0.14, 0.09, true); };
export const ledge = (y: number, h: number, d: number): Pt[] => [[0, y], [d * 0.35, y + h * 0.08], [d * 0.42, y + h * 0.4], [d * 0.9, y + h * 0.55], [d, y + h * 0.62], [d, y + h * 0.94], [0, y + h]];
export const eaves = (y: number, d = 0.55): Pt[] => [[0, y - 0.5], [0.05, y - 0.49], [0.08, y - 0.36], [0.2, y - 0.3], [d * 0.8, y - 0.17], [d * 0.92, y - 0.14], [d, y], [0, y + 0.05]];
/** iron railing along a line of points [x, y, z], y the ground */
export const fence = (q: Part, pts: Array<[number, number, number]>, h = 0.95, step = 0.13): void => {
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step)); q.limb(IRON, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.024, 0.024, 5); q.limb(IRON, [a[0], a[1] + 0.1, a[2]], [b[0], b[1] + 0.1, b[2]], 0.014, 0.014, 4); q.detail(0.03, () => { for (let k = 0; k <= n; k++) { const t = k / n, at = (d: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d, a[2] + (b[2] - a[2]) * t]; q.limb(IRON, at(0.02), at(h), 0.009, 0.009, 4); } }); }
};
/** small dormer behind the eaves at height `y`: white front, tiled lid */
export const dormer = (q: Part, y: number): void => {
  const h = 0.62, z = -0.75; q.box(PLASTER, -h, h, y - 0.5, y + 1.15, z - 2.0, z, true); { const g = new Part(); leaf(g, 0.9, 0.85, 1, 0.02); q.add(g, 0, y + 0.18, z); }
  const [e, u, v]: number[] = [0.88, y + 1.13, y + 1.5]; q.box(LEAD, -e, e, u - 0.05, u + 0.02, z - 2.2, z + 0.28, true); q.quad(TILE, [-e, u + 0.02, z + 0.28], [e, u + 0.02, z + 0.28], [0.35, v, z - 0.5], [-0.35, v, z - 0.5]); q.quad(TILE, [e, u + 0.02, z + 0.28], [e, u + 0.02, z - 2.2], [0.35, v, z - 2.2], [0.35, v, z - 0.5]); q.quad(TILE, [-e, u + 0.02, z - 2.2], [-e, u + 0.02, z + 0.28], [-0.35, v, z - 0.5], [-0.35, v, z - 2.2]); q.quad(TILE, [-0.35, v, z - 0.5], [0.35, v, z - 0.5], [0.35, v, z - 2.2], [-0.35, v, z - 2.2]);
};
/** standing figure of a relief, feet at (x, y), `h` tall; `turn` leans it, `arm` lifts one */
export const figure = (q: Part, m: Mat, x: number, y: number, h: number, skirt: boolean, arm: number, turn = 0): void => {
  const u = (a: number, b: number): [number, number] => [x + a * h + turn * b * h, y + b * h], z = 0.05, r = h * 0.1;
  const [hx, hy] = u(0, 0.9), [sx, sy] = u(0, 0.72), [bx, by] = u(0, 0.45); q.ball(m, [hx, hy, z + 0.02], [r * 0.62, r * 0.85, r * 0.6], 7); q.limb(m, [sx, sy, z], [bx, by, z], r * 1.05, r * 0.85, 6); q.ball(m, [sx, sy, z], [r * 1.45, r * 0.7, r * 0.7], 6);
  if (skirt) q.limb(m, [bx, by, z], [...u(0.02, 0.08), z], r * 0.85, r * 1.35, 7); else for (const s of [-1, 1]) q.limb(m, [bx + s * r * 0.4, by, z], [...u(s * 0.09, 0.02), z], r * 0.6, r * 0.42, 5);
  for (const s of [-1, 1]) { const e = u(s * 0.17, s * arm > 0 ? 0.6 : 0.52), f = u(s * (s * arm > 0 ? 0.27 : 0.1), s * arm > 0 ? 0.6 + Math.abs(arm) * 0.2 : 0.42); q.limb(m, [sx + s * r * 1.2, sy, z], [...e, z + 0.02], r * 0.4, r * 0.34, 5); q.limb(m, [...e, z + 0.02], [...f, z + 0.05], r * 0.34, r * 0.28, 5); }
};
