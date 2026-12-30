import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { S } from './ebendorferstrasseA';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, fan, house, passageDoor, run, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { bayWalls, deck, leafCap, parapet, pier, round, type Dress } from './textilKit';

/** Ebendorferstraße 7 with Grillparzerstraße 8: ivory corner house with a half round tower, giant pilasters and a stone balcony round it, green and copper dome; eleven axes with a long bowed iron balcony over the portal. */
const M = { wall: '#cbc7b9', trim: '#cfcbbd', low: '#c5c1b2', join: '#8f8b7e', foot: '#b9b4a6', shade: '#aca899', old: '#7d7669', sash: 'sash#2f2b27', wood: 'sash#2b211b', iron: 'iron#26272a', green: 'metal#4c5648', dome: 'metal#6a483b', lead: 'metal#5b636c', brick: '#6f3f35', slab: '#8b8d8c' };
const LE = 34.51, LG = 22.49, XE = run(2.12, 32.92, 11), XG = run(2.156, 20.45, 7), GATE = XE[5];
const D3: Dress = { h: 0.52, lo: 12.0, hi: 14.45, f: [0.14, 0.07], con: 0.52, fz: 0, top: 15.32, out: 0.42, rise: 0.66, round: true, eave: 1.3, stand: 0.82 };
const D4: Dress = { h: 0.5, lo: 16.62, hi: 18.6, f: [0.14, 0.07], con: 0.3, fz: 0.4, top: 19.62, out: 0.36, eave: 1.2, stand: 0.78 };

/** dress of an axis below the second belt, and what stands round the windows above */
const axis = (q: Part, x: number, low = true): void => stamp(q, `ebend 7 axis ${low}`, x, 0, 0, (t) => {
  const m = M.trim;
  if (low) {
  // bowed openings of the ground floor under two small brackets
  t.arc(m, 0, 1.16, 0.74, 0.92, 0, 0.08, Math.PI * 0.27, Math.PI * 0.73, 7); t.prism(m, [[-0.12, 1.9], [0.12, 1.9], [0.19, 2.34], [-0.19, 2.34]], 0, 0.18); consoles(t, m, [-0.72, 0.72], { y: [2.24, 2.72], d: 0.2, w: 0.2, bare: true });
  // upper ground floor: strips, wedge, flat hood on brackets
  for (const s of [-1, 1]) { t.box(m, s * 0.64 - 0.1, s * 0.64 + 0.1, 2.95, 5.16, 0, 0.07); consoles(t, m, [s * 0.76], { y: [5.2, 5.66], d: 0.26, w: 0.2, bare: true }); } t.box(m, -0.62, 0.62, 5.12, 5.3, 0, 0.06); fan(t, m, 0, 5.12, 5.64, 0.16); t.run([[-1.04, 0], [1.04, 0]], [[0, 5.62], [0.26, 5.68], [0.36, 5.8], [0.36, 5.88], [0, 5.94]], m);
  }
  // first floor: strips with bosses, head between wedges, blocks under the sill
  for (const s of [-1, 1]) { t.box(m, s * 0.68 - 0.14, s * 0.68 + 0.14, 7.28, 9.72, 0, 0.09); for (let i = 0; i < 5; i++) t.prism(m, [[s * 0.68 - 0.1, 7.44 + i * 0.47], [s * 0.68 + 0.1, 7.44 + i * 0.47], [s * 0.68 + 0.1, 7.74 + i * 0.47], [s * 0.68 - 0.1, 7.74 + i * 0.47]], 0.08, 0.15); t.box(m, s * 0.68 - 0.16, s * 0.68 + 0.16, 6.76, 7.06, 0, 0.16); }
  t.box(m, -0.86, 0.86, 9.68, 9.86, 0, 0.1); fan(t, m, 0, 9.68, 10.36, 0.18); mask(t, m, 0, 10.02, 0.2, 0.46);
  // carved lintel over the second row, sill of the third, kinked hood over the top row
  fan(t, m, 0, 14.5, 15.02, 0.16); t.run([[-1.0, 0], [1.0, 0]], [[0, 16.36], [0.24, 16.42], [0.3, 16.54], [0, 16.6]], m); carve(t, m, 0, 16.2, 0.66, 0.34, 0.04, true); for (const s of [-1, 1]) t.box(m, s * 0.8 - 0.1, s * 0.8 + 0.1, 16.02, 16.4, 0, 0.2);
  for (const s of [-1, 1]) { t.box(m, s * 0.6 - 0.12, s * 0.6 + 0.12, 20.6, 22.5, 0, 0.07); t.box(m, s * 0.68 - 0.09, s * 0.68 + 0.09, 20.02, 20.34, 0, 0.18); const o: Array<[number, number]> = [[s * 0.2, 23.3], [s * 0.62, 23.02], [s * 1.12, 23.0], [s * 1.12, 22.88], [s * 0.6, 22.88], [s * 0.2, 23.12]]; t.prism(m, s > 0 ? o.reverse() : o, 0, 0.26); }
  t.arc(m, 0, 21.8, 0.72, 0.94, 0, 0.08, Math.PI * 0.27, Math.PI * 0.73, 8); t.prism(m, [[-0.13, 22.52], [0.13, 22.52], [0.24, 23.36], [-0.24, 23.36]], 0, 0.3);
});
/** blocks under the main cornice with roses between them */
const eave = (q: Part, a: number, b: number): void => { const m = M.trim, n = Math.round((b - a) / 0.6); for (let i = 0; i < n; i++) { const c = a + ((i + 0.5) * (b - a)) / n; q.box(m, c - 0.13, c + 0.13, 23.66, 23.92, 0, 0.62); q.box(m, c - 0.13, c + 0.13, 23.58, 23.66, 0, 0.5); } };
/** straight arm of the balcony of the tower along a wall */
const arm = (q: Part, a: number, b: number): void => { const m = M.trim; q.run([[a, 0], [a, 0.95], [b, 0.95], [b, 0]], [[-0.2, 11.4], [-0.08, 11.48], [-0.04, 11.6], [0.06, 11.7], [0.06, 11.8], [-0.2, 11.8]], m); deck(q, M.shade, [[a, 0], [a, 0.8], [b, 0.8], [b, 0]], 11.41, false, 0.7); deck(q, m, [[a, 0], [a, 0.95], [b, 0.95], [b, 0]], 11.79, true); parapet(q, M.old, a + 0.2, b - 0.2, 11.8, 12.66, 0.95, 0.23); for (const x of [a + 0.14, b - 0.14]) q.box(M.old, x - 0.14, x + 0.14, 11.8, 12.7, 0.68, 0.97); };
const ROUGH: Band = { h: 0.47, d: 0.05, gap: 0.05, m: M.low, dark: M.join, y: [2.98, 5.95] }, ONE: Band = { h: 0.48, d: 0.05, gap: 0.05, m: M.low, dark: M.join, y: [7.26, 10.3], free: 0.3 }, LOW: Band = { h: 0.42, d: 0.07, gap: 0.05, m: M.low, dark: M.join, y: [0.58, 2.3] };
const G = { top: 6.4, wall: M.low, trim: M.trim, course: 0, split: 2.84, foot: [0.58, 0.09, M.foot] as [number, number, string] };
const win = (x: number): Hole[] => [{ x, w: 1.04, lo: 2.98, hi: 5.12, as: 'sash', m: M.sash, ring: 0 }, { x, w: 0.96, lo: 0.58, hi: 1.98, as: 'sash', m: M.sash, ring: 0, bars: true, rise: 0.12 }];

/** half round tower on the cut corner: x along the cut, the middle in the line of the wall */
const LT = 5.33, R = 2.76;
const tower = (q: Part): void => {
  const m = M.trim, cx = LT / 2, ang = [-90, -72.5, -47.5, -35.8, -24.2, -12.5, 12.5, 24.2, 35.8, 47.5, 72.5, 90], ring = (r: number): Array<[number, number]> => ang.map((a) => [cx + Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r]), pts = ring(R), WIN = [1, 5, 9];
  const wall = (y0: number, y1: number, lo: number, hi: number, w: number, mat: string, arch = false): void => bayWalls(q, pts, { y0, y1, wall: mat, trim: m, holes: (i, l) => (w && WIN.includes(i) ? [{ x: l / 2, w, lo, hi, as: 'sash', m: M.sash, ring: 0, cols: 2, rows: 1, rise: arch ? 0.12 : undefined }] : []) });
  wall(-1.6, 0.6, 0.7, 0.8, 0, M.foot); wall(0.6, 2.3, 0.62, 1.98, 0.9, M.join, true); wall(2.3, 2.86, 9, 9, 0, M.low); wall(6.0, 7.3, 9, 9, 0, M.low); wall(7.3, 10.3, 7.32, 9.66, 1.04, M.join); wall(10.3, 11.0, 20, 20, 0, M.low); wall(11.0, 15.8, 12.0, 14.45, 1.06, M.wall); wall(15.8, 20.2, 16.62, 18.7, 1.02, M.wall); wall(20.2, 24.6, 20.95, 22.95, 1.0, M.wall, true);
  // upper ground floor: a slab with the inscription between walls of brick in front, windows only at the sides
  for (const side of [pts.slice(0, 3), pts.slice(8)]) bayWalls(q, side, { y0: 2.86, y1: 6.0, wall: M.low, trim: m, holes: (i, l) => (i === 1 ? [{ x: l / 2, w: 0.86, lo: 2.98, hi: 5.3, as: 'sash', m: M.sash, ring: 0, rows: 1 }] : []) });
  const f = 2.03, zf = 2.24; deck(q, m, pts, 2.97, true); deck(q, M.shade, pts, 5.94, false, 0.6); q.box(M.brick, cx - f, cx + f, 2.96, 5.96, 0.4, zf - 0.03); q.detail(0.05, () => { for (const u of [-1, 1]) for (let i = 0; i < 36; i++) q.box('#59332b', cx + u * 1.63 - 0.39, cx + u * 1.63 + 0.39, 3.02 + i * 0.081, 3.03 + i * 0.081, zf - 0.03, zf - 0.026); });
  q.box(M.slab, cx - 1.24, cx + 1.24, 2.96, 5.96, zf - 0.03, zf + 0.03); q.box('#a5a6a3', cx - 0.46, cx + 0.46, 3.5, 4.86, zf + 0.03, zf + 0.05); q.detail(0.05, () => { for (const u of [-1, 1]) for (let i = 0; i < 9; i++) q.box('#6e706f', cx + u * 0.86 - 0.3, cx + u * 0.86 + 0.3 - (i % 3) * 0.06, 3.62 + i * 0.13, 3.66 + i * 0.13, zf + 0.03, zf + 0.034); for (const u of [-1, 1]) q.arc('#d9d9d4', cx + u * 1.63, 4.0, 0, 0.17, zf - 0.03, zf + 0.0, 0, Math.PI * 2, 12); });
  // courses of the lower storeys, joints above
  pts.slice(0, -1).forEach((p, i) => q.on(p, pts[i + 1], (t, l) => {
    const open = WIN.includes(i), row = (y0: number, y1: number, h: number, mat: string, d: number, hi = 99): void => { const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; for (let k = 0; k < n; k++) { const [a, b] = [y0 + k * s + 0.03, y0 + (k + 1) * s - 0.03], parts: Array<[number, number]> = open && a < hi ? [[-0.02, l / 2 - 0.56], [l / 2 + 0.56, l + 0.02]] : [[-0.02, l + 0.02]]; for (const [u, v] of parts) if (v - u > 0.04) t.box(mat, u, v, a, b, 0, d); } };
    row(0.6, 2.3, 0.42, M.low, 0.07, 1.86); row(7.3, 10.3, 0.48, M.low, 0.05, 9.6); if (i < 2 || i > 8) row(2.98, 5.9, 0.47, M.low, 0.05);
    if (!open) t.detail(0.05, () => { for (const [y0, y1] of [[12.4, 19.6], [20.9, 23.6]]) for (let y = y0; y < y1; y += 0.42) t.flat(M.shade, 0, l, y, y + 0.02, 0.006, 0.9); });
  }));
  // windows of the tower: the dress of the other axes, with sills, hoods and heads
  for (const i of WIN) q.on(pts[i], pts[i + 1], (t, l) => at(t, 0, (u) => {
    fan(u, m, 0, 9.68, 10.36, 0.18); mask(u, m, 0, 10.02, 0.2, 0.46); for (const s of [-1, 1]) { u.box(m, s * 0.6 - 0.09, s * 0.6 + 0.09, 7.26, 9.7, 0, 0.1); u.box(m, s * 0.6 - 0.09, s * 0.6 + 0.09, 12.0, 14.6, 0, 0.08); u.box(m, s * 0.6 - 0.09, s * 0.6 + 0.09, 16.6, 18.9, 0, 0.08); u.box(m, s * 0.6 - 0.1, s * 0.6 + 0.1, 20.9, 22.9, 0, 0.07); consoles(u, m, [s * 0.74], { y: [14.4, 15.06], d: 0.32, w: 0.18 }); }
    fan(u, m, 0, 14.5, 15.02, 0.16); u.run([[-1.08, 0], [1.08, 0]], [[0, 15.02], [0.24, 15.1], [0.38, 15.24], [0.42, 15.34], [0, 15.38]], m); u.arc(m, 0, 14.24, 1.42, 1.58, 0, 0.44, Math.PI * 0.27, Math.PI * 0.73, 10); u.arc(M.shade, 0, 14.24, 1.1, 1.42, 0, 0.1, Math.PI * 0.29, Math.PI * 0.71, 10);
    u.run([[-0.98, 0], [0.98, 0]], [[0, 16.36], [0.24, 16.42], [0.3, 16.54], [0, 16.6]], m); carve(u, m, 0, 16.2, 0.62, 0.34, 0.05, true); u.box(m, -0.7, 0.7, 18.72, 18.9, 0, 0.1); carve(u, m, 0, 19.2, 0.66, 0.5, 0.06, true);
    u.box(m, -0.76, 0.76, 22.96, 23.14, 0, 0.12); fan(u, m, 0, 22.96, 23.56, 0.2); carve(u, m, 0, 23.72, 0.8, 0.36, 0.06, false);
  }, l / 2));
  // fluted pilasters over two storeys between the windows, drops of leaves over them
  for (const i of [3, 7]) q.on(pts[i], pts[i + 1], (t, l) => { pier(t, m, l / 2, 0.86, 12.7, 19.86, 0.14, 'leaves', { flutes: 6, foot: 0.3, dark: M.shade }); t.box(m, l / 2 - 0.56, l / 2 + 0.56, 11.8, 12.7, 0, 0.22); t.detail(0.09, () => { for (const y of [21.4, 21.9, 22.4]) for (const s of [-1, 1]) leaf(t, m, [l / 2 + s * 0.02, y + 0.4], [l / 2 + s * 0.16, y], 0.2, 0.04, 0.08, 0, true); mask(t, m, l / 2, 23.0, 0.06, 0.4); }); });
  // mouldings round the tower
  for (const [y0, y1, d, teeth] of [[2.7, 2.98, 0.16], [5.9, 6.36, 0.5], [6.98, 7.24, 0.2], [10.3, 10.46, 0.12], [19.86, 20.06, 0.12], [20.12, 20.74, 0.6, true], [24.0, 24.24, 0.2, true], [24.6, 25.2, 1.0]] as Array<[number, number, number, boolean?]>) round(q, m, pts, y0, y1, d, teeth);
  for (let i = 0; i < 16; i++) { const g = ((-84 + i * 11.2) * Math.PI) / 180, v = (r: number): [number, number] => [cx + Math.sin(g) * r, Math.cos(g) * r], u: [number, number] = [Math.cos(g) * 0.13, -Math.sin(g) * 0.13], [a, b] = [v(R), v(R)]; q.on([a[0] - u[0], a[1] - u[1]], [b[0] + u[0], b[1] + u[1]], (t, l) => t.box(m, 0, l, 24.34, 24.62, 0, 0.66)); }
  // stone balcony round the tower on scrolls
  const out = ring(R + 1.35); round(q, m, out, 11.36, 11.8, 0.1); deck(q, M.shade, out, 11.37, false, 0.7); deck(q, m, out, 11.79, true); for (let i = 0; i + 1 < out.length; i++) q.on(out[i], out[i + 1], (t, l) => { parapet(t, M.old, 0.12, l - 0.12, 11.8, 12.66, 0, 0.23); t.box(M.old, -0.13, 0.13, 11.8, 12.72, -0.28, 0.03); });
  for (const a of [-80, -40, -20, 20, 40, 80]) { const g = (a * Math.PI) / 180, p: [number, number] = [cx + Math.sin(g) * (R - 0.02), Math.cos(g) * (R - 0.02)], u: [number, number] = [Math.cos(g) * 0.3, -Math.sin(g) * 0.3]; q.on([p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], (t, l) => consoles(t, m, [l / 2], { y: [10.5, 11.4], d: 1.15, w: 0.36, foot: 0.5 })); }
  // skirt of lead, drum of green sheet with round windows, copper dome in ribs, knob
  const top = 26.1; q.curve(() => { q.lathe(M.lead, [[3.76, top - 0.92], [3.5, top - 0.5], [3.0, top], [2.3, top + 0.62]], cx, 0, 28); q.lathe(M.green, [[2.3, top + 0.5], [2.34, top + 0.7], [2.16, top + 0.8], [2.1, top + 2.2], [2.3, top + 2.32], [2.42, top + 2.5], [2.42, top + 2.62], [2.1, top + 2.72]], cx, 0, 28); q.lathe(M.dome, [[2.12, top + 2.7], [2.16, top + 3.1], [2.02, top + 3.7], [1.66, top + 4.3], [1.08, top + 4.78], [0.4, top + 5.04], [0.18, top + 5.1]], cx, 0, 28); q.lathe(M.green, [[0.3, top + 5.02], [0.34, top + 5.16], [0.12, top + 5.26], [0.12, top + 5.44], [0.24, top + 5.62], [0.2, top + 5.82], [0.04, top + 5.96], [0.0, top + 6.3]], cx, 0, 10); });
  for (let i = 0; i < 8; i++) { const t = new Part(), prof: Array<[number, number]> = [[2.15, 2.7], [2.19, 3.1], [2.05, 3.7], [1.69, 4.3], [1.1, 4.8], [0.42, 5.06]]; for (let k = 0; k + 1 < prof.length; k++) t.limb(M.dome, [0, top + prof[k][1], prof[k][0]], [0, top + prof[k + 1][1], prof[k + 1][0]], 0.07, 0.07, 5); for (const s of [-1, 1]) t.box(M.green, s * 0.34 - 0.1, s * 0.34 + 0.1, top + 0.8, top + 2.26, 1.9, 2.2); t.ball(M.green, [0, top + 2.72, 2.28], [0.2, 0.26, 0.16], 7); q.add(t, cx, 0, 0, ((i + 0.5) * Math.PI) / 4); const o = new Part(); o.arc(M.green, 0, top + 1.5, 0.36, 0.52, 2.0, 2.24, 0, Math.PI * 2, 14); o.arc('#23282a', 0, top + 1.5, 0, 0.36, 2.0, 2.12, 0, Math.PI * 2, 14); o.prism(M.green, [[-0.12, top + 1.96], [0.12, top + 1.96], [0.18, top + 2.3], [-0.18, top + 2.3]], 2.0, 2.3); q.add(o, cx, 0, 0, (i * Math.PI) / 4); }
};
/** portal under the long bowed balcony of iron */
const portal = (q: Part): void => {
  const m = M.trim, x = GATE, w = 1.9, hi = 4.5, y = hi - w / 2, z = 0.16; at(q, z, (t) => { t.wall(m, x - 1.5, x + 1.5, -1.6, 6.1, [{ x, w, lo: -1.6, hi, arch: true }], 0, 0.2); passageDoor(t, { x, w, hi, z: 0, back: -0.8, wall: m, wood: M.wood, lo: -0.6 }); archFrame(t, m, x, w / 2, 0.6, hi, { w: 0.2, d: 0.1 }); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) t.box(m, x + s * 1.3 - (i % 2 ? 0.22 : 0.16), x + s * 1.3 + (i % 2 ? 0.22 : 0.16), 0.6 + i * 0.46, 1.0 + i * 0.46, 0, i % 2 ? 0.16 : 0.1); leaf(t, m, [x + s * 0.3, 4.9], [x + s * 1.1, 4.5], 0.4, 0.05, 0.1, s * 0.1, true); } consoles(t, m, [x], { y: [hi - 0.05, 5.4], d: 0.6, w: 0.44 }); mask(t, m, x, 4.9, 0.5, 0.5); q.box(M.foot, x - 1.5, x - w / 2, -1.6, 0.5, 0, 0.26); q.box(M.foot, x + w / 2, x + 1.5, -1.6, 0.5, 0, 0.26); });
  consoles(q, m, [x - 3.0, x - 1.4, x + 1.4, x + 3.0], { y: [5.2, 6.1], d: 0.95, w: 0.32 });
  const p: Array<[number, number]> = [[x - 4.3, 0], [x - 4.3, 0.85], [x - 3.2, 0.9], [x - 2.2, 1.14], [x - 1.1, 1.3], [x, 1.35], [x + 1.1, 1.3], [x + 2.2, 1.14], [x + 3.2, 0.9], [x + 4.3, 0.85], [x + 4.3, 0]];
  round(q, m, p, 6.08, 6.5, 0.12); deck(q, M.shade, p, 6.09, false, 0.7); deck(q, m, p, 6.5, true);
  for (let i = 0; i + 1 < p.length; i++) q.on(p[i], p[i + 1], (t, l) => { t.box(M.iron, 0, l, 7.44, 7.49, -0.05, 0.01); t.box(M.iron, 0, l, 6.6, 6.63, -0.035, -0.005); t.detail(0.04, () => { const n = Math.max(1, Math.round(l / 0.56)); for (let k = 0; k < n; k++) { const c = ((k + 0.5) * l) / n; for (const s of [-1, 1] as const) { curl(t, c + s * 0.12, 7.18, 0.02, 0.15, s, 0.025, 1.3, M.iron); curl(t, c + s * 0.12, 6.86, 0.05, 0.13, -s as 1 | -1, 0.025, 1.3, M.iron); } t.box(M.iron, (k * l) / n - 0.012, (k * l) / n + 0.012, 6.5, 7.46, -0.03, -0.006); } }); });
  bluePlate(q, x + 1.7, 2.1, 0.12, 'Ebendorferstr.', '7', 0.42);
};
const E: Side = {
  edges: Array.from({ length: 17 }, (_, i) => 19 + i), L: LE, xs: XE, band: [LOW, ROUGH], rows: { 1: { band: ONE } },
  base: [{ ...G, a: 0, b: LE, holes: [...XE.filter((x) => x !== GATE).flatMap(win), { x: GATE, w: 2.9, lo: -1.6, hi: 6.0, as: 'none', open: true, ring: 0 }] }],
  more: (q) => { for (const x of XE) axis(q, x, x !== GATE); eave(q, 0.4, LE); arm(q, 0.6, 3.9); consoles(q, M.trim, [3.2], { y: [10.5, 11.4], d: 0.85, w: 0.34, foot: 0.4 }); portal(q); bluePlate(q, 0.75, 3.5, 0.1, 'Ebendorferstraße', '', 0.96); },
};
const T: Side = {
  edges: [12, 13, 14, 15, 16, 17, 18], L: LT, xs: [LT / 2], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { own: { 0: { win: null, dress: null } } }])),
  base: [{ ...G, a: 0, b: LT, holes: [] }], more: (q) => tower(q),
};
const N: Side = {
  edges: [11], L: LG, xs: XG, band: [LOW, ROUGH], rows: { 1: { band: ONE } }, base: [{ ...G, a: 0, b: LG, holes: XG.flatMap(win) }],
  more: (q) => { for (const x of XG) axis(q, x); eave(q, 0, LG - 0.4); arm(q, 18.6, LG - 0.6); consoles(q, M.trim, [19.3], { y: [10.5, 11.4], d: 0.85, w: 0.34, foot: 0.4 }); bluePlate(q, LG - 0.8, 3.5, 0.1, 'Grillparzerstraße', '', 0.96); },
};
const storeys: Storey[] = [
  { y: [6.4, 11.1], w: 1.04, lo: 7.3, hi: 9.66 }, { y: [11.1, 15.8], w: 1.04, lo: 12.0, hi: 14.45, dress: D3 },
  { y: [15.8, 20.3], w: 1.0, lo: 16.62, hi: 18.6, dress: D4 }, { y: [20.3, 24.4], w: 0.96, lo: 20.7, hi: 22.5 },
];
const members: FrontMember[] = [
  { line: [0, 2], is: 'belt', y: [2.72, 2.96], d: 0.14 }, { line: [0, 2], is: 'belt', y: [7.06, 7.26], d: 0.18 }, { line: [0, 2], is: 'belt', y: [10.36, 10.5], d: 0.1 }, { line: [0, 2], is: 'belt', y: [10.72, 11.1], d: 0.36 }, { line: [0, 2], is: 'belt', y: [11.76, 11.94], d: 0.16 }, { line: [0, 2], is: 'belt', y: [20.34, 20.58], d: 0.2 }, { line: [0, 2], is: 'belt', y: [23.32, 23.56], d: 0.16, teeth: true }, { line: [0, 2], is: 'cornice', y: [23.9, 24.4], d: 0.96, under: 'none' }];
export const e7 = house(S, 'N7', { id: 'context-1322', photos: ['commons:Ebendorferstrasse 7.jpg', 'commons:Ebendorferstraße 08.JPG', 'commons:Ebendorferstraße 09.JPG'], up: 0.8, top: 24.4, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N, T, E] });
