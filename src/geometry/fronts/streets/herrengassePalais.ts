import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { reclining } from '../../heroes/eastKit';
import { caryatid, frame as panel, lattice, scroll } from '../../heroes/palaceKit';
import { festoon, leaf } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { dormer, each, from, ground, letters, opening, way, type Hole } from './herrengassePieces';
import type { Place } from '../plan';

/** The older palaces on the south side of the Herrengasse: Wilczek (no. 5) and Mollard-Clary (no. 9). */
const IRON = 'iron#25272a';

/** white tablet with the red and white flags that mark a monument */
function monument(q: Part, x: number, y: number, z: number, h = 0.8): void {
  q.box('#e9e7e1', x - 0.26, x + 0.26, y, y + h, z, z + 0.05);
  q.detail(0.04, () => { for (let i = 0; i < 4; i++) q.box('#6a6862', x - 0.18, x + 0.18, y + h * 0.28 + i * 0.09, y + h * 0.28 + 0.025 + i * 0.09, z + 0.05, z + 0.053); });
  for (const s of [-1, 1]) for (const [a, b] of [[0.1, 0.36], [0.34, 0.74]]) {
    const top = y + h + 0.95, foot = y + h * 0.75;
    for (let k = 0; k < 3; k++) { const at = (t: number, u: number): V3 => [x + s * (0.06 + (a + (b - a) * t - 0.06) * u), foot + (top - foot) * u - (1 - u) * 0.02, z + 0.1 + u * 0.32 + (t - 0.5) * 0.12]; const c: V3[] = [at(k / 3, 0.02), at((k + 1) / 3, 0.02), at((k + 1) / 3, 1), at(k / 3, 1)]; const m = k === 1 ? '#e9e6e0' : '#a8272c'; q.quad(m, ...(c as [V3, V3, V3, V3])); q.quad(m, ...([...c].reverse() as [V3, V3, V3, V3]), 0.85); }
  }
}

// ---------------------------------------------------------------- Herrengasse 5, Palais Wilczek

export const WIL = { wall: '#cdc8bf', trim: '#c7bca6', low: '#bdb19b', foot: '#a59c8c', sash: 'sash#dedcd2', length: 26.34, axes: [2, 5.4, 9.85, 13.2, 16.55, 21, 24.35] } as const;
const W = WIL, C = 13.2;
/** plan of the front: the piers of the middle part come forward in slants */
const WPATH: Pt2[] = ((h: Pt2[]): Pt2[] => [[0, 0], ...h.map(([x, z]): Pt2 => [C - x, z]), ...[...h].reverse().map(([x, z]): Pt2 => [C + x, z]), [W.length, 0]])([[5.75, 0], [5.65, 0.16], [4.3, 0.34], [4.2, 0.02], [2.72, 0.02], [2.6, 0.2], [1.62, 0.44], [1.36, 0.06]]);
const PIERS: Array<[Pt2, Pt2]> = [[[7.55, 0.16], [8.9, 0.34]], [[10.6, 0.2], [11.58, 0.44]], [[14.82, 0.44], [15.8, 0.2]], [[17.5, 0.34], [18.85, 0.16]]];
/** a body on a pier, in front of it by d */
const onPier = (q: Part, m: Mat, [a, b]: [Pt2, Pt2], y0: number, y1: number, d: number, side = 0.03): void => {
  const p: Pt2[] = [[a[0] - side, -0.02], [a[0] - side, a[1] + d], [b[0] + side, b[1] + d], [b[0] + side, -0.02]];
  q.run(p, [[0, y0], [0, y1]], m); q.run(p, [[0, y1], [-0.25, y1 + 0.004]], m);
};
/** hood that rises in the middle in a soft bow and ends in two level pieces */
function bowed(p: Part, m: Mat, half: number, y: number, rise: number, d: number, sharp = false): void {
  const n = 14, at = (i: number): Pt2 => { const t = (2 * i) / n - 1, u = Math.abs(t); return [t * half, y + (u > 0.62 ? 0 : rise * (sharp ? 1 - u / 0.62 : 0.5 + 0.5 * Math.cos((Math.PI * u) / 0.62)))]; };
  p.curve(() => { for (const [lo, hi, e] of [[0, 0.09, d * 0.6], [0.09, 0.2, d]]) for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(m, [a[0], a[1] + lo, e], [b[0], b[1] + lo, e], [b[0], b[1] + hi, e], [a[0], a[1] + hi, e]);
    p.quad(m, [a[0], a[1] + hi, e], [b[0], b[1] + hi, e], [b[0], b[1] + hi, 0], [a[0], a[1] + hi, 0]);
    p.quad(m, [a[0], a[1] + lo, 0], [b[0], b[1] + lo, 0], [b[0], b[1] + lo, e], [a[0], a[1] + lo, e], 0.8);
  } });
  for (const s of [-1, 1]) p.box(m, s * half - 0.015, s * half + 0.015, y, y + 0.2, 0, d);
}
/** field under a hood: a plate cut out at its lower corners, with drops */
const field = (p: Part, m: Mat, half: number, y0: number, y1: number): void => { p.box(m, -half, half, y0, y1, 0, 0.04); p.prism(m, [[-half * 0.6, y0 + 0.12], [half * 0.6, y0 + 0.12], [half * 0.78, y1 - 0.04], [-half * 0.78, y1 - 0.04]], 0.04, 0.1); p.box(m, -0.12, 0.12, y0 - 0.05, y0 + 0.12, 0, 0.12); };

const wilczek = from((q) => {
  const L = W.length, X = [...W.axes], m = W.trim, low = W.low;
  // it stands 1.1 m before the house on its left: the end of its wall
  q.box(W.wall, 0, 0.04, -1, 20.9, -1.2, -0.02, true);
  // ---- ground floor
  const small = (x: number): Hole[] => [{ x, w: 1.62, lo: 3.25, hi: 4.75, as: 'sash', m: 'sash#4a4438', ring: 0.1, out: 0.05 }, { x, w: 1.5, lo: 1.1, hi: 2.85, as: 'shop', kind: 'cafe', m: 'sash#d8d6cd', ring: 0.08, out: 0.05, sill: true }];
  const holes: Hole[] = [
    ...small(X[0]), { x: X[1], w: 1.5, lo: 0, hi: 2.9, as: 'glazed', kind: 'cafe', m: 'sash#cfcdc2', ring: 0.24, out: 0.1 }, ...small(X[2]),
    { x: C, w: 2.62, lo: -1, hi: 4.9, as: 'none', ring: 0 },
    { x: X[4], w: 1.7, lo: 0.02, hi: 3.9, as: 'none', ring: 0 }, ...small(X[5]), { x: X[6], w: 1.3, lo: 0, hi: 2.6, as: 'glazed', kind: 'fashion', m: 'sash#cfcdc2', ring: 0.12 }, { x: X[6], w: 1.62, lo: 3.25, hi: 4.75, as: 'sash', m: 'sash#4a4438', ring: 0.1, out: 0.05 },
  ];
  // two rows of openings lie over each other: a wall for each
  const lower = holes.filter((h) => h.lo < 3), upper = holes.filter((h) => h.lo >= 3);
  const cutTall = (h: Hole): Win => ({ x: h.x, w: h.w, lo: h.lo, hi: h.hi });
  q.wall(low, 0, L, -1, 3.05, lower.map(cutTall), 0, 0.34); q.wall(low, 0, L, 3.05, 7.1, [...upper, ...holes.filter((h) => h.lo < 3 && h.hi > 3.05)].map(cutTall), 0, 0.34);
  for (const h of holes) if (h.as !== 'none') opening(q, h, m);
  for (const h of holes) if (h.lo === 3.25) { q.detail(0.03, () => { for (let i = 0; i < 4; i++) lattice(q, IRON, h.x - 0.86, h.x + 0.86, 3.12 + i * 0.435, 3.12 + (i + 1) * 0.435, 0.16, 5); }); for (const s of [-1, 1]) q.box(IRON, h.x + s * 0.86 - 0.02, h.x + s * 0.86 + 0.02, 3.1, 4.88, 0.05, 0.2); for (const y of [3.1, 4.86]) q.box(IRON, h.x - 0.88, h.x + 0.88, y, y + 0.03, 0.1, 0.2); }
  // the café's black board and frame, letters of light
  q.box('#24261f', X[1] - 0.95, X[1] + 0.95, 3.0, 4.6, 0, 0.12); q.text('glow#eceae0', 'freshii', X[1], 3.62, 0.44, 0.13, 0.05, 6.6); q.box('sash#22211e', X[1] - 0.99, X[1] - 0.72, -1, 3.0, 0, 0.14); q.box('sash#22211e', X[1] + 0.72, X[1] + 0.99, -1, 3.0, 0, 0.14); q.box('sash#22211e', X[1] - 0.99, X[1] + 0.99, 2.86, 3.02, 0, 0.14);
  // pale strips between the axes and blank fields over the windows
  for (const [a, b] of [[0, 0.9], [3.0, 4.3], [6.5, 7.45], [18.95, 19.9], [22.1, 23.3], [25.5, L]]) q.box(W.wall, a, b, 0.75, 6.1, 0, 0.07);
  for (const x of X) if (x !== C) { const w = Math.abs(x - C) < 4 ? 0.62 : 0.85; panel(q, m, x - w, x + w, 5.35, 6.0, 0, 0.07, 0.06); q.box(m, x - w * 0.55, x + w * 0.55, 5.24, 5.36, 0, 0.05); }
  q.box('#8f8168', 3.12, 4.18, 3.7, 4.55, 0.07, 0.11); q.detail(0.05, () => { for (const [i, s] of ['IN DIESEM PALAIS WOHNTEN', 'FRANZ GRILLPARZER', 'JOSEPH V. EICHENDORFF'].entries()) letters(q, '#3b3329', s, 3.65, 4.36 - i * 0.24, 0.12, 0.112, 0.95, 0); });
  monument(q, 3.65, 4.68, 0.08);
  for (const [a, b] of [[0, X[1] - 1], [X[1] + 1, 7.45], [18.95, X[6] - 0.8], [X[6] + 0.8, L]]) q.box(W.foot, a, b, -1, 0.72, 0, 0.12);
  // piers with foot and cap
  for (const p of PIERS) { onPier(q, low, p, -1, 6.35, -0.02); onPier(q, W.foot, p, -1, 0.9, 0.12, 0.1); onPier(q, W.foot, p, 0.9, 1.25, 0.05, 0.05); onPier(q, m, p, 5.62, 5.74, 0.05, 0.06); onPier(q, m, p, 5.74, 5.86, 0.1, 0.1); }
  // triglyphs under the ledge between the piers
  q.detail(0.08, () => { for (const x of [9.3, 10.35, 16.05, 17.1]) for (const s of [-0.14, 0, 0.14]) q.box(m, x + s - 0.05, x + s + 0.05, 6.0, 6.4, 0, 0.1); });
  q.run(WPATH, [[0, 5.9], [0.05, 5.92], [0.05, 6.0], [0, 6.02]], m);
  q.run(WPATH, [[0, 6.42], [0.08, 6.45], [0.1, 6.6], [0.26, 6.74], [0.34, 6.88], [0.34, 6.98], [0, 7.06]], m); q.run(WPATH, [[0.34, 6.97], [0.37, 6.98], [0.37, 7.01], [0, 7.1]], 'metal#8a8a80');
  // showcase of glass beside the gate, a shop runs behind it
  q.shop('fashion', X[4] - 0.85, X[4] + 0.85, 0.02, 3.9, -0.1, { frame: 'sash#8d9290', unit: [15.6, 17.6] });
  q.box('metal#9aa09e', X[4] - 0.92, X[4] + 0.92, 3.86, 3.96, 0, 0.5); for (const s of [-1, 1]) q.box('metal#9aa09e', X[4] + s * 0.9 - 0.02, X[4] + s * 0.9 + 0.02, 0.05, 3.86, 0, 0.05);
  // ---- gate: columns, two men who carry the balcony, wood over the way
  way(q, C, 2.62, 3.5, -0.3, -10, { rise: 1.3, m: '#a89d88' });
  const red = 'sash#5e3324'; q.box(red, C - 1.31, C + 1.31, 3.72, 4.9, -0.36, -0.24); q.box(red, C - 1.31, C + 1.31, 3.6, 3.78, -0.36, -0.12); for (const s of [-1, 1]) { panel(q, red, C + s * 0.75 - 0.42, C + s * 0.75 + 0.42, 3.92, 4.72, -0.24, 0.08, 0.05); q.box('#ece8da', C + s * 0.72 - 0.17, C + s * 0.72 + 0.17, 4.2, 4.44, -0.23, -0.19); q.text('#2b2a27', s < 0 ? 'No' : '5', C + s * 0.72, 4.24, 0.17, -0.188, 0, 6.4, true); }
  scroll(q, red, C, 3.86, 4.86, -0.24, 0.24, 0.4);
  q.box(red, C + 1.19, C + 1.31, 0.04, 3.6, -1.7, -0.3);
  for (const s of [-1, 1] as const) {
    const u = C + s * 1.42, v = C + s * 1.98;
    q.box(W.foot, C + (s < 0 ? -2.3 : 1.31), C + (s < 0 ? -1.31 : 2.3), -1, 1.42, 0, 0.72); q.run([[Math.min(C + s * 1.28, C + s * 2.33), 0], [Math.min(C + s * 1.28, C + s * 2.33), 0.74], [Math.max(C + s * 1.28, C + s * 2.33), 0.74], [Math.max(C + s * 1.28, C + s * 2.33), 0]], [[0, 1.38], [0.05, 1.4], [0.05, 1.5], [0, 1.54]], m);
    q.lathe(m, [[0.3, 1.5], [0.3, 1.6], [0.25, 1.68], [0.235, 4.7], [0.27, 4.74], [0.25, 4.8], [0.33, 4.92], [0.33, 5.04]], v, 0.42, 14);
    // the man grows out of a tapering post
    q.prism(m, s < 0 ? [[u - 0.16, 1.5], [u + 0.16, 1.5], [u + 0.24, 3.4], [u - 0.24, 3.4]] : [[u - 0.16, 1.5], [u + 0.16, 1.5], [u + 0.24, 3.4], [u - 0.24, 3.4]], 0, 0.42);
    caryatid(q, m, u, 3.02, 0.46, 1.95, 0, s as 1 | -1); q.ball(m, [u - s * 0.12, 4.42, 0.7], [0.2, 0.26, 0.22], 8); q.limb(m, [u + s * 0.22, 4.3, 0.6], [u + s * 0.08, 4.96, 0.72], 0.11, 0.08, 6); q.limb(m, [u - s * 0.3, 4.2, 0.62], [u - s * 0.4, 4.9, 0.78], 0.1, 0.07, 6);
    q.lathe(W.foot, [[0.2, 0], [0.2, 0.42], [0.14, 0.56], [0, 0.62]], C + s * 1.2, 0.86, 8);
  }
  // slab bent like a bow, basket of wrought iron on it
  const slab: Pt2[] = Array.from({ length: 17 }, (_, i): Pt2 => { const t = i / 8 - 1; return [C + t * 2.42, 1.0 - 0.32 * t * t * t * t - 0.06 * Math.cos(t * 6)]; });
  const rim: Pt2[] = [[C - 2.42, 0], ...slab, [C + 2.42, 0]];
  q.run(rim, [[-0.9, 5.02], [-0.08, 5.04], [0, 5.12], [0.04, 5.24], [0.04, 5.34], [-1.0, 5.4]], m);
  for (let i = 0; i < 16; i++) q.quad(m, [slab[i][0], 5.38, slab[i][1]], [slab[i + 1][0], 5.38, slab[i + 1][1]], [slab[i + 1][0], 5.38, 0], [slab[i][0], 5.38, 0]);
  const b: Pt2[] = Array.from({ length: 15 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / 14); return [C + Math.cos(a) * 1.85, 0.12 + Math.sin(a) ** 0.6 * 0.66]; });
  q.detail(0.03, () => { for (let i = 0; i < 14; i++) { const [u, v] = [b[i], b[i + 1]], w: V3 = [v[0], 5.45, v[1]]; q.limb(IRON, [u[0], 6.5, u[1]], [v[0], 6.5, v[1]], 0.028, 0.028, 4); q.limb(IRON, [u[0], 5.5, u[1]], w, 0.018, 0.018, 4); q.limb(IRON, [u[0], 5.42, u[1]], [u[0], 6.5, u[1]], 0.013, 0.013, 4); q.limb(IRON, [u[0], 5.52, u[1]], [v[0], 6.44, v[1]], 0.011, 0.011, 4); q.limb(IRON, [u[0], 6.44, u[1]], [v[0], 5.52, v[1]], 0.011, 0.011, 4); } });
  q.detail(0.08, () => { for (let i = 3; i < 12; i += 2) q.ball('#a83440', [b[i][0], 6.6, b[i][1] - 0.05], [0.13, 0.09, 0.09], 5); for (let i = 2; i < 13; i += 2) q.ball('#4d6a3c', [b[i][0], 6.54, b[i][1] - 0.05], [0.18, 0.1, 0.1], 5); });
  // ---- upper floors: shafts of the piers, block capitals with slits
  for (const p of PIERS) {
    onPier(q, m, p, 7.08, 7.26, 0.17, 0.12); onPier(q, m, p, 7.26, 7.74, 0.11, 0.08); onPier(q, m, p, 7.74, 7.88, 0.17, 0.13); onPier(q, m, p, 7.88, 7.98, 0.1, 0.08); onPier(q, m, p, 7.98, 8.1, 0.13, 0.1); onPier(q, m, p, 8.1, 8.18, 0.05, 0.05); onPier(q, W.wall, p, 8.1, 18.35, 0);
    onPier(q, m, p, 18.3, 18.46, 0.07, 0.07); onPier(q, m, p, 18.46, 19.42, 0.03, 0.03);
    q.detail(0.08, () => { const [a, c] = p; for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t + 0.03; q.box(m, x - 0.045, x + 0.045, 18.56, 19.36, z - 0.08, z + 0.06); } });
  }
  // plaster in the yellow of the trim round the windows of the piers' bays, medallions with heads
  for (const x of [X[2], C, X[4]]) q.box(m, x - (x === C ? 1.34 : 0.72), x + (x === C ? 1.34 : 0.72), 7.08, 19.5, -0.3, -0.29);
  for (const x of [X[2], X[4]]) stamp(q, 'wil head', x, 0, 0, (p) => {
    p.arc('#a5532f', 0, 12.25, 0, 0.56, 0, 0.03, 0, Math.PI * 2, 20); p.arc(m, 0, 12.25, 0.55, 0.65, 0, 0.09, 0, Math.PI * 2, 20); p.arc(m, 0, 12.25, 0.68, 0.78, 0, 0.14, 0.15, Math.PI - 0.15, 14);
    p.ball('#cbbd9e', [0, 12.36, 0.04], [0.17, 0.22, 0.05], 8); p.ball('#cbbd9e', [0, 11.95, 0.04], [0.34, 0.16, 0.05], 8); p.ball('#cbbd9e', [0.05, 12.12, 0.04], [0.1, 0.14, 0.05], 6);
  });
  const wide = [X[0], X[1], X[5], X[6]], slim = [X[2], X[4]];
  each(q, 'wil 1', wide, (p) => { bowed(p, m, 1.12, 12.35, 0.42, 0.42); field(p, m, 0.72, 11.65, 12.34); for (const s of [-1, 1]) { p.box(m, s * 0.95 - 0.13, s * 0.95 + 0.13, 7.4, 12.3, 0, 0.09); p.box(m, s * 0.98 - 0.1, s * 0.98 + 0.1, 10.4, 10.7, 0, 0.17); p.box(m, s * 0.95 - 0.17, s * 0.95 + 0.17, 7.1, 7.45, 0, 0.13); } });
  each(q, 'wil 2', wide, (p) => { bowed(p, m, 1.0, 16.75, 0.32, 0.36, true); field(p, m, 0.7, 16.18, 16.74); p.run([[-0.98, 0], [0.98, 0]], [[0, 13.14], [0.14, 13.17], [0.18, 13.28], [0, 13.34]], m); });
  each(q, 'wil 2n', slim, (p) => { bowed(p, m, 0.72, 16.85, 0.3, 0.3, true); field(p, m, 0.52, 16.2, 16.84); p.run([[-0.72, 0], [0.72, 0]], [[0, 13.14], [0.12, 13.17], [0.15, 13.28], [0, 13.34]], m); });
  stamp(q, 'wil mid', C, 0, 0, (p) => {
    p.box(m, -0.7, 0.7, 11.3, 12.6, 0, 0.05); shield(p, m, 0, 12.1, 0.06, 0.9, 0.86); bowed(p, m, 1.3, 12.6, 0.46, 0.5); for (const s of [-1, 1]) scroll(p, m, s * 0.98, 11.6, 12.6, 0, 0.34, 0.24);
    bowed(p, m, 0.95, 16.95, 0.2, 0.42); p.box(m, -0.72, 0.72, 16.2, 16.95, 0, 0.05); p.detail(0.1, () => { for (let i = 0; i < 5; i++) { const a = Math.PI * (0.1 + i * 0.2); leaf(p, m, [Math.cos(a) * 0.05, 16.5], [Math.cos(a) * 0.3, 16.5 + Math.sin(a) * 0.3], 0.14, 0.05, 0.08, 0, true); } }); for (const s of [-1, 1]) scroll(p, m, s * 0.8, 16.2, 16.95, 0, 0.28, 0.18);
  });
  // ---- main ledge with a broken gable over the middle and a dormer of stone in it
  q.run(WPATH, [[0, 19.42], [0.08, 19.46], [0.08, 19.66], [0.16, 19.74], [0.16, 19.9], [0, 19.92]], m);
  q.box(m, 0, L, 19.9, 20.3, 0, 0.05);
  q.run(WPATH, [[0, 20.28], [0.14, 20.32], [0.2, 20.46], [0.46, 20.62], [0.5, 20.8], [0.62, 20.94], [0.62, 21.08], [-0.4, 21.14]], m); q.run(WPATH, [[0.62, 21.07], [0.68, 21.08], [0.68, 21.13], [-0.6, 21.2]], 'metal#5d5a55');
  for (const s of [-1, 1]) {
    const o = (d: number, z0: number, z1: number, lift: number) => { const pts: Pt2[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = 4.9 - t * 3.7, y = 21.1 + 1.5 * (t * t * (3 - 2 * t)); pts.push([C + s * x, y + lift + d]); } for (let i = 8; i >= 0; i--) { const t = i / 8, x = 4.9 - t * 3.7, y = 21.1 + 1.5 * (t * t * (3 - 2 * t)); pts.push([C + s * x, y + lift]); }
      for (let i = 0; i < 8; i++) { const [a, b, c, e] = [pts[i], pts[i + 1], pts[16 - i], pts[17 - i]], P: Pt2[] = s > 0 ? [c, e, a, b] : [e, c, b, a]; q.prism(m, P, z0, z1); } };
    q.prism(m, s > 0 ? [[C + 0.8, 21.05], [C + 4.6, 21.05], [C + 0.8, 22.5]] : [[C - 4.6, 21.05], [C - 0.8, 21.05], [C - 0.8, 22.5]], -0.3, 0.4);
    o(0.12, -0.4, 0.66, -0.08); o(0.12, -0.45, 0.86, 0.04);
  }
  stamp(q, 'wil dormer', C, 21.15, 0.45, (p) => dormer(p, { w: 1.7, h: 1.45, back: 3.2, wall: m, roof: 'metal#4a4744', sash: W.sash, gable: 0.42, rows: 2 }));
  for (const x of [1.7, 5.3, 8.6, 17.8, 21.1, 24.6]) stamp(q, 'wil box', x, 21.25, -0.55, (p) => { const k = 'metal#403b38'; p.box(k, -0.92, 0.92, -0.4, 1.12, -2.4, 0); p.pane({ x: 0, w: 1.4, lo: 0.25, hi: 0.95 }, 0.015, W.sash, 2, 0, 0.06); p.box(k, -1.02, 1.02, 1.1, 1.2, -2.5, 0.16); });
});
const pipe = (m: Mat, y0: number, y1: number) => (p: Part, { x0 }: Place): void => { p.limb(m, [x0, y0, 0.1], [x0, y1, 0.1], 0.055, 0.055, 7); };

// ---------------------------------------------------------------- Herrengasse 9, Palais Mollard-Clary

export const MOL = { wall: '#dad7d0', trim: '#dcd9d2', rough: '#d7d3cc', foot: '#cbc6bc', sash: 'sash#aeb8bc', length: 17.95, axes: [0.107, 0.298, 0.5, 0.704, 0.9] } as const;
const M = MOL;
const mollard = from((q) => {
  const L = M.length, X = M.axes.map((t) => t * L), m = M.trim, c = X[2];
  ground(q, {
    length: L, top: 5.0, wall: M.wall, rough: M.rough, trim: m, foot: [0.56, 0.1, M.foot], course: 0.47, len: 99, deep: 0.045, from: 0.98, to: 4.85,
    holes: [...[0, 1, 3, 4].flatMap((k): Hole[] => [{ x: X[k], w: 1.5, lo: 1.66, hi: 3.55, rise: 0.26, as: 'sash', m: M.sash, rows: 3, bars: true, ring: 0.12, out: 0.03 }, { x: X[k], w: 1.1, lo: 0.62, hi: 1.0, as: 'slot' }]), { x: c, w: 2.94, lo: -1, hi: 4.8, arch: true, as: 'way', ring: 0.2, out: 0.1, light: 'glass', m: 'sash#2b2725', deep: 9 }],
  });
  // wedges over the windows, a tablet with the number
  for (const k of [0, 1, 3, 4]) stamp(q, 'mol wedge', X[k], 0, 0, (p) => { for (const [a, b, u, v, y0, y1] of [[-0.16, 0.16, -0.24, 0.24, 3.66, 4.75], [-0.62, -0.2, -0.86, -0.3, 3.58, 4.52], [0.2, 0.62, 0.3, 0.86, 3.58, 4.52], [-0.98, -0.66, -1.42, -0.92, 3.42, 4.3], [0.66, 0.98, 0.92, 1.42, 3.42, 4.3]]) bevel(p, m, [[a, y0], [b, y0], [v, y1], [u, y1]], 0.03, 0.05, 0.02); });
  q.box('#eceae4', X[3] - 0.17, X[3] + 0.17, 4.28, 4.54, 0.09, 0.12); q.text('#2a2a2a', '9', X[3], 4.33, 0.17, 0.122, 0, 6.4, true);
  monument(q, (X[0] + X[1]) / 2 - 0.45, 2.9, 0.06, 0.7);
  q.run([[0, 0], [c - 2.5, 0]], [[0, 4.96], [0.06, 4.98], [0.1, 5.1], [0.24, 5.22], [0.24, 5.32], [0, 5.38]], m); q.run([[c + 2.5, 0], [L, 0]], [[0, 4.96], [0.06, 4.98], [0.1, 5.1], [0.24, 5.22], [0.24, 5.32], [0, 5.38]], m);
  // ---- portal: banded pillars with small scrolled capitals, two women lying on the arch, a rounded balcony
  for (const s of [-1, 1] as const) {
    const x = c + s * 2.05; stamp(q, `mol pillar`, x, 0, 0, (p) => { p.box(M.foot, -0.44, 0.44, -1, 0.62, 0, 0.42); p.box(m, -0.33, 0.33, 0.6, 4.2, 0, 0.26); for (let i = 0; i < 6; i++) bevel(p, m, [[-0.4, 0.74 + i * 0.58], [0.4, 0.74 + i * 0.58], [0.4, 1.06 + i * 0.58], [-0.4, 1.06 + i * 0.58]], 0, 0.36, 0.03); for (const e of [-1, 1]) scroll(p, m, e * 0.3, 4.18, 4.6, 0.1, 0.34, 0.22); p.box(m, -0.34, 0.34, 4.2, 4.6, 0, 0.3); p.detail(0.08, () => festoon(p, m, -0.24, 0.24, 4.48, 0.3, 0.16, 0.05)); });
    q.run([[x - 0.5, 0], [x - 0.5, 0.36], [x + 0.5, 0.36], [x + 0.5, 0]], [[0, 4.6], [0.06, 4.64], [0.06, 4.9], [0.1, 4.94], [0.26, 5.12], [0.32, 5.24], [0.32, 5.32], [-0.36, 5.38]], m);
    // post over it with an ornament
    q.box(m, x - 0.44, x + 0.44, 5.34, 6.4, 0, 0.42); q.run([[x - 0.44, 0], [x - 0.44, 0.42], [x + 0.44, 0.42], [x + 0.44, 0]], [[0, 6.36], [0.08, 6.4], [0.1, 6.5], [-0.42, 6.54]], m); panel(q, m, x - 0.3, x + 0.3, 5.5, 6.25, 0.42, 0.05, 0.03); q.detail(0.08, () => { for (let i = 0; i < 6; i++) q.ball(m, [x + (i % 2 ? 0.12 : -0.12), 5.62 + i * 0.1, 0.43], [0.09, 0.07, 0.04], 5); });
    reclining(q, m, c + s * 1.08, 4.42, 0.26, 0.95, s);
  }
  scroll(q, m, c, 4.55, 5.56, 0.05, 0.85, 0.5);
  const r = 1.6, arc = (n: number, R: number): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI * (0.94 - (0.88 * i) / n); return [c + Math.cos(a) * R, 0.1 + Math.sin(a) * R * 0.74]; });
  const rim = arc(18, r); q.run([[rim[0][0], 0], ...rim, [rim[18][0], 0]], [[-1.0, 5.3], [-0.2, 5.36], [-0.04, 5.5], [0.06, 5.56], [0.06, 5.66], [-0.1, 5.7], [-0.1, 5.8], [-0.3, 5.8]], m);
  for (let i = 0; i < 18; i++) q.quad(m, [rim[i][0], 5.7, rim[i][1]], [rim[i + 1][0], 5.7, rim[i + 1][1]], [rim[i + 1][0], 5.7, 0], [rim[i][0], 5.7, 0]);
  const at = arc(16, r - 0.12); at.forEach(([x, z], i) => { if (i < 7 || i > 9) q.baluster(m, x, z, 5.76, 6.62, 0.095); }); q.box(m, c - 0.26, c + 0.26, 5.74, 6.66, at[8][1] - 0.14, at[8][1] + 0.06);
  q.run([[at[0][0], 0], ...at, [at[16][0], 0]], [[-0.14, 6.6], [0.1, 6.6], [0.14, 6.68], [0.12, 6.78], [-0.14, 6.8], [-0.14, 6.6]], m);
  q.box('sash#2c2a28', c - 2.5, c - 2.14, 1.15, 2.1, 0.36, 0.42); q.flat('#dedcd4', c - 2.46, c - 2.18, 1.2, 2.05, 0.423); q.box('#8b3a30', c + 2.14, c + 2.5, 1.15, 2.1, 0.36, 0.42);
  // ---- first floor: gilt grilles under the outer windows, fields under the others
  for (const k of [0, 4]) { q.box('#2a2822', X[k] - 0.75, X[k] + 0.75, 5.5, 6.06, 0.13, 0.16); q.detail(0.05, () => { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) q.arc('metal#a8873c', X[k] + s * (0.14 + i * 0.17), 5.78 + (i % 2 ? 0.08 : -0.08), 0.06, 0.1, 0.16, 0.18, 0, Math.PI * 2, 8); }); panel(q, m, X[k] - 0.82, X[k] + 0.82, 5.44, 6.12, 0.13, 0.07, 0.07); }
  for (const k of [1, 3]) panel(q, m, X[k] - 0.72, X[k] + 0.72, 5.5, 5.98, 0, 0.06, 0.04);
  for (const x of X) q.run([[x - 0.98, 0], [x + 0.98, 0]], [[0.13, 6.06], [0.22, 6.08], [0.26, 6.18], [0, 6.24]], m);
  // niche with a small figure over the middle window
  q.arc('#b9b5ab', c, 11.35, 0, 0.26, 0, 0.01, 0, Math.PI, 12); q.flat('#b9b5ab', c - 0.26, c + 0.26, 10.72, 11.35, 0.01); q.arc(m, c, 11.35, 0.26, 0.36, 0, 0.09, 0, Math.PI, 12); for (const s of [-1, 1]) q.box(m, c + s * 0.31 - 0.05, c + s * 0.31 + 0.05, 10.7, 11.35, 0, 0.09); q.box(m, c - 0.42, c + 0.42, 10.6, 10.72, 0, 0.16); q.figure(m, c, 10.72, 0.08, 0.66);
  // blocks at the edges of the outer parts, on two floors
  for (const [a, b, z] of [[0.02, 0.62, 0.13], [3.62, 4.22, 0.13], [14.16, 14.76, 0.13], [17.3, L - 0.02, 0.13]]) for (const [y0, y1] of [[5.45, 10.62], [10.98, 14.85]]) { const n = Math.round((y1 - y0) / 0.52), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const d = i % 2 ? 0.13 : 0; const left = (a + b) / 2 < 2 || Math.abs(a - 14.16) < 0.1; bevel(q, M.rough, [[a + (left ? 0 : d), y0 + i * h + 0.02], [b - (left ? d : 0), y0 + i * h + 0.02], [b - (left ? d : 0), y0 + (i + 1) * h - 0.02], [a + (left ? 0 : d), y0 + (i + 1) * h - 0.02]], z, 0.05, 0.02); } }
  // capitals get their garland
  for (const t of [0.402, 0.604]) stamp(q, 'mol cap', t * L, 0, 0.2, (p) => p.detail(0.1, () => { festoon(p, m, -0.4, 0.4, 14.35, 0.04, 0.34, 0.08); for (const s of [-1, 0, 1]) leaf(p, m, [s * 0.28, 13.95], [s * 0.34, 14.3], 0.2, 0.02, 0.09, 0, true); }));
  // ---- top floor: framed fields between the windows, cartouches over the outer ones
  for (const t of [0.225, 0.402, 0.604, 0.775]) panel(q, m, t * L - 0.36, t * L + 0.36, 16.6, 18.9, t < 0.23 || t > 0.77 ? 0.0 : 0, 0.06, 0.05);
  for (const k of [0, 4]) { q.arc(m, X[k], 18.5, 0.3, 0.36, 0.13, 0.17, 0, Math.PI, 10); q.box(m, X[k] - 0.62, X[k] + 0.62, 18.42, 18.48, 0.13, 0.17); }
  for (const x of X) stamp(q, 'mol roof', x, 20.0, -0.28, (p) => dormer(p, { w: 1.16, h: 1.12, back: 2.4, wall: '#d5d1c8', roof: 'metal#53504c', sash: M.sash, gable: 0.5, rows: 2 }));
  // rail that holds the snow
  q.detail(0.03, () => { for (let i = 0; i <= 36; i++) q.box(IRON, (i * L) / 36 - 0.01, (i * L) / 36 + 0.01, 19.75, 20.05, 0.42, 0.44); for (const y of [19.88, 20.03]) q.box(IRON, 0, L, y, y + 0.02, 0.42, 0.44); });
});

export const palais = { herrengasseWilczek: wilczek, herrengasseMollard: mollard, herrengassePipe5: pipe('metal#4a4540', 0.2, 20.4), herrengassePipe9: pipe('metal#d2cfc8', 0.2, 19.2) };

