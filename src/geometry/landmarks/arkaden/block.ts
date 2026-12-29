import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { roof } from '../../heroes/palaceKit';
import { row, shield } from './house';
import { spot } from './kit';
import { blocks, stamp } from '../palais-ephrussi/kit';

/** What every block of arcade houses needs besides its street fronts: walls to the courts, returns between projections, roofs, dormers, urns. */

/** wall away from the streets: ends, height of the eaves, 1 when it has windows */
export type Rear = number[];
export type Draw = (q: Part, l: number) => void;

/** draws on the front a → b, from x0 to x1 along it and d metres behind its line */
export const face = (p: Part, a: Pt2, b: Pt2, x0: number, x1: number, d: number, draw: Draw): void => p.on(spot(a, b, x0, -d), spot(a, b, x1, -d), draw);

/** return where one part of a front stands before the next */
export function turn(p: Part, a: Pt2, b: Pt2, x: number, d0: number, d1: number, y0: number, y1: number, m: Mat): void {
  const [q, t] = [spot(a, b, x, -d0), spot(a, b, x, -d1)];
  for (const [u, v] of [[q, t], [t, q]]) p.quad(m, [u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], 0.94);
}

/** plain plastered walls to the courts with the windows of the storeys */
export function rears(p: Part, list: Rear[], floors: Pt2[], wall: Mat, trim: Mat, sash: Mat, pitch = 2.7): void {
  for (const [ax, az, bx, bz, eave, open] of list) p.on([ax, az], [bx, bz], (q, l) => {
    const n = open ? Math.floor(l / pitch) : 0;
    if (!n) { q.flat(wall, 0, l, 0, eave, 0); return; }
    const rows = floors.filter(([, hi]) => hi < eave - 0.5);
    rows.forEach(([lo, hi], i) => row(q, 0, l, { y0: i ? (rows[i - 1][1] + lo) / 2 + 0.2 : 0, y1: i + 1 < rows.length ? (hi + rows[i + 1][0]) / 2 + 0.2 : eave, lo, hi, wall, trim, sash, frame: 0.12, bays: Array.from({ length: n }, (_, k) => ({ x: ((k + 0.5) * l) / n, w: 1.1 })) }));
    q.box('metal#8c918d', 0, l, eave - 0.2, eave + 0.04, -0.05, 0.2, true);
    if (l > 7) q.limb('metal#8c918d', [0.35, 0.2, 0.09], [0.35, eave - 0.1, 0.09], 0.055, 0.055, 6);
  });
}

/** bossed wall below the arches where the end of a walk is narrower than its corner bay */
export function cheek(p: Part, wall: Mat, rough: Mat, plinth: Mat, x0: number, x1: number, y1: number, thick = 0.9): void {
  p.box(wall, x0, x1, 0.1, y1, -thick, 0, true);
  p.box(plinth, x0, x1, 0.1, 0.98, 0, 0.08);
  blocks(p, rough, x0 + 0.02, x1 - 0.02, 1.0, y1 - 0.3, 0.42, 0, 0.05, { len: 0.9 });
  p.run([[x0, 0], [x1, 0]], [[0, y1 - 0.32], [0.05, y1 - 0.28], [0.12, y1 - 0.08], [0.12, y1], [0, y1 + 0.01]], plinth);
}

export const middle = (f: V3[]): Pt2 => [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
export const top = (f: V3[]): number => Math.max(...f.map((v) => v[2]));

/** roof faces of the model that `keep` lets through */
export const lid = (p: Part, faces: V3[][], base: number, tile: Mat, flat: Mat, side: Mat, rings: Pt2[][], keep: (f: V3[]) => boolean = () => true): void => {
  // faces that begin above the eaves are set-back storeys and dormers: their edges have walls right down to the roof below
  const high = (f: V3[]) => Math.min(...f.map((v) => v[2])) > base + 2.6;
  const mine = faces.filter(keep);
  roof(p, mine.filter((f) => !high(f)), base, tile, flat, side, rings);
  roof(p, mine.filter(high), base, tile, flat, side);
};

/** pyramid or steep hipped roof over a corner on the square x0..x1, z0..z1 of the current frame, with ribs and a finial */
export function tent(p: Part, tile: Mat, rib: Mat, x0: number, x1: number, z0: number, z1: number, y: number, h: number, flat = 0): void {
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const t = (x: number, z: number): V3 => [cx + (x - cx) * flat, y + h, cz + (z - cz) * flat];
  const c: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  c.forEach((a, i) => { const b = c[(i + 1) % 4]; p.quad(tile, [a[0], y, a[1]], [b[0], y, b[1]], t(...b), t(...a)); p.limb(rib, [a[0], y, a[1]], t(...a), 0.09, 0.07, 6); });
  if (flat) { p.up(rib, t(...c[0]), t(...c[1]), t(...c[2])); p.up(rib, t(...c[0]), t(...c[2]), t(...c[3])); }
}

/** stone urn on a small post */
export const urn = (p: Part, m: Mat, x: number, y: number, z: number, h: number): void => stamp(p, `urn${m}${h}`, x, y, z, (q) => { const s = h / 1.5; q.box(m, -0.2 * s, 0.2 * s, 0, 0.3 * s, -0.2 * s, 0.2 * s, true); q.lathe(m, [[0.17, 0.3], [0.08, 0.42], [0.1, 0.5], [0.2, 0.66], [0.21, 0.82], [0.12, 0.98], [0.15, 1.04], [0.05, 1.14], [0.1, 1.28], [0.02, 1.48]].map(([r, y]): Pt2 => [r * s, y * s]), 0, 0, 10); });

/** stone dormer with a scrolled gable, 2.8 m high, its front at z = 0 */
export const dormer = (p: Part, m: Mat, sash: Mat, sheet: Mat, x: number, y: number, z: number, w = 1.7, deep = 2.6): void => stamp(p, `dormer${m}${w}${deep}`, x, y, z, (q) => {
  const h = w / 2;
  q.box(m, -h, h, 0, 2.05, -deep, 0);
  q.pane({ x: 0, w: w * 0.54, lo: 0.55, hi: 1.82 }, 0.02, sash, 2, 0, 0.06, '#3c4a52');
  for (const s of [-1, 1]) { q.box(m, s * w * 0.4 - 0.12, s * w * 0.4 + 0.12, 0.3, 2.0, 0, 0.14); q.arc(m, s * (h + 0.14), 0.6, 0.07, 0.27, -0.2, 0.06, 0, Math.PI * 2, 12); }
  q.run([[-h - 0.05, 0], [h + 0.05, 0]], [[0, 1.98], [0.14, 2.02], [0.26, 2.14], [0.26, 2.22], [0, 2.26]], m);
  q.prism(m, [[-h, 2.24], [h, 2.24], [h * 0.35, 2.75], [-h * 0.35, 2.75]], -0.25, 0.16);
  shield(q, m, 0, 2.6, 0.18, 0.6, 0.55);
  q.quad(sheet, [-h - 0.05, 2.1, 0], [h + 0.05, 2.1, 0], [h + 0.05, 2.6, -deep], [-h - 0.05, 2.6, -deep]);
});

/** back row of windows at street level of the side streets: shop fronts below, small windows with sills above */
export function street(p: Part, l: number, xs: number[], o: { y1: number; wall: Mat; rough: Mat; trim: Mat; sash: Mat; plinth: Mat; lo?: number; hi?: number; mez?: Pt2; w?: number; gable?: boolean; gate?: number }): void {
  const { lo = 1.15, hi = 3.9, w = 1.3, mez } = o;
  p.box(o.plinth, 0, l, 0.1, 0.98, 0, 0.12);
  const cut = mez ? (hi + mez[0]) / 2 + (o.gable ? 0.35 : 0.1) : o.y1;
  row(p, 0, l, { y0: 0.98, y1: cut, lo, hi, wall: o.wall, rough: o.rough, trim: o.trim, sash: o.sash, face: 'rough', course: 0.41, frame: 0.2, head: o.gable ? 'gable' : 'key', frieze: 0.2, gable: 0.42, out: 0.28, bays: xs.map((x, i) => ({ x, w: i === o.gate ? 2.1 : w, open: i === o.gate, hi: i === o.gate ? hi + 0.3 : hi, lo: i === o.gate ? 0.98 : lo })) });
  if (mez) row(p, 0, l, { y0: cut, y1: o.y1, lo: mez[0], hi: mez[1], wall: o.wall, rough: o.rough, trim: o.trim, sash: o.sash, face: 'rough', course: 0.41, frame: 0.16, bays: xs.map((x) => ({ x, w: w * 0.86 })) });
  if (o.gate !== undefined) {
    const x = xs[o.gate];
    p.wall(o.plinth, x - 1.051, x + 1.051, 0.1, 0.985, [{ x, w: 2.1, lo: 0.1, hi: 0.985 }], 0.125, 0.45);
    gate(p, x, 2.1, 0.1, hi + 0.3, -0.3);
    for (const s of [-1, 1]) p.box(o.trim, x + s * 1.2 - 0.15, x + s * 1.2 + 0.15, 0.1, hi + 0.45, 0, 0.2);
    p.box(o.trim, x - 1.4, x + 1.4, hi + 0.3, hi + 0.62, 0, 0.26);
    shield(p, o.trim, x, hi + 0.75, 0.2, 0.9, 0.95);
  }
  // grilles of the cellar
  xs.forEach((x, i) => { if (i === o.gate) return; p.box('#26282a', x - 0.45, x + 0.45, 0.35, 0.8, 0.1, 0.125); p.detail(0.04, () => { for (let k = -3; k <= 3; k++) p.box('#55585a', x + k * 0.12 - 0.012, x + k * 0.12 + 0.012, 0.35, 0.8, 0.12, 0.145); }); });
}

/** two-winged oak door with panels and a glazed top light */
export function gate(p: Part, x: number, w: number, y0: number, y1: number, z: number, oak: Mat = '#4a392b', lit: Mat = '#5a4636'): void {
  const t = y0 + (y1 - y0) * 0.72;
  p.box(oak, x - w / 2, x + w / 2, y0, t, z - 0.1, z);
  p.pane({ x, w, lo: t + 0.08, hi: y1 }, z - 0.03, oak, 3, 1, 0.07, '#2e3a40');
  p.box(lit, x - w / 2, x + w / 2, t - 0.04, t + 0.12, z - 0.05, z + 0.09);
  p.box(lit, x - 0.05, x + 0.05, y0, t, z, z + 0.05);
  p.detail(0.05, () => {
    for (const s of [-1, 1]) for (const [a, b] of [[0.06, 0.24], [0.3, 0.68], [0.74, 0.95]]) { const [u, v] = [y0 + (t - y0) * a, y0 + (t - y0) * b]; const c = x + s * w * 0.255; p.box(lit, c - w * 0.19, c + w * 0.19, u, v, z, z + 0.03); p.box(oak, c - w * 0.14, c + w * 0.14, u + 0.06, v - 0.06, z + 0.03, z + 0.045); }
    p.box('metal#b59a5c', x + 0.08, x + 0.13, y0 + 1.0, y0 + 1.35, z, z + 0.1);
  });
}
