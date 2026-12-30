import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed, plateOf } from './ringKit';
import { eaves, ionicCap, pier, round } from './textilKit';

/**
 * Salzgries 10, Gölsdorfgasse 1: cream house with arches between beaded blocks, windows under gables, an arched axis in the middle; its corner is a broad bay between fluted piers, one storey higher than the rest.
 * The photograph ends in the third storey of the corner bay: what is over that is drawn plain after the rest of the house.
 */
const S = 'salzgriesG', M = { wall: '#c8c0ad', trim: '#cec7b6', low: '#c2baa7', foot: '#a39a87', shade: '#938a77', dark: 'sash#3b2f29', white: 'sash#c9c5ba', glass: '#444a4b', iron: 'iron#2b2b2c' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
const sash = (t: Part, w: number, lo: number, hi: number, arch = false): void => { const bar = lo + (hi - lo) * 0.63; t.pane({ x: 0, w, lo, hi, arch }, -0.24, M.dark, w > 0.8 ? 2 : 1, 1, 0.085, M.glass); t.box(M.dark, -w / 2, w / 2, bar - 0.045, bar + 0.045, -0.24, -0.14); };
/** gable over a window: foot at y */
const gable = (t: Part, half: number, y: number, rise: number, out: number): void => { const m = M.trim; t.prism(M.wall, [[-half + 0.08, y + 0.1], [half - 0.08, y + 0.1], [0, y + rise - 0.06]], 0, 0.08); t.run([[-half, 0], [-half, 0.02], [half, 0.02], [half, 0]], [[0.02, y - 0.06], [out * 0.7, y], [out, y + 0.1], [0, y + 0.13]], m); for (const s of [-1, 1]) for (const [r0, r1, d] of [[0, 0.09, out * 0.8], [0.09, 0.19, out]]) { const o: Pt2[] = [[s * (half + r0), y + 0.1 + r0 * 0.4], [s * (half + r1), y + 0.1 + r1 * 0.4], [0, y + rise + r1 * 1.1], [0, y + rise + r0 * 1.1]]; t.prism(m, s > 0 ? o : [...o].reverse(), 0, d); } };
/** iron rail of scrolls before a window */
const rail = (t: Part, half: number, y: number): void => { t.box(M.iron, -half, half, y + 0.86, y + 0.9, -0.03, 0.03); t.box(M.iron, -half, half, y + 0.03, y + 0.07, -0.02, 0.02); t.detail(0.03, () => { const n = Math.max(2, Math.round((half * 2) / 0.36)); for (let k = 0; k < n; k++) { const x = -half + ((k + 0.5) * half * 2) / n; for (const v of [0.26, 0.64]) t.arc(M.iron, x, y + v, 0.12, 0.15, -0.015, 0.015, 0, Math.PI * 2, 10); t.box(M.iron, x - 0.19, x - 0.17, y, y + 0.88, -0.012, 0.012); } }); };

const X = [1.55, 4.0, 6.5, 9.5, 12.65, 15.65, 18.75], MID = 3, LM = 21.15, P1: [number, number] = [21.15, 23.3], WS: [number, number] = [23.3, 26.9], P2: [number, number] = [26.9, 29.16], Z = 0.27, ZS = -0.1, EAVES = 25.5, HIGH = 29.74;
const main = (q: Part): void => {
  const m = M.trim, two = [9.02, 9.98], open2 = [...X.filter((_, i) => i !== MID).map((x) => H(x, 1.02, 7.8, 10.4)), ...two.map((x) => H(x, 0.62, 7.8, 10.4))], open3 = X.map((x, i) => H(x, 1.1, 12.7, i === MID ? 15.9 : 15.6, i === MID)), open4 = X.map((x, i) => H(x, 1.08, 18.28, i === MID ? 21.3 : 21.0, i === MID)), open5 = X.map((x) => H(x, 1.0, 22.95, 24.55));
  for (const [y0, y1, hs] of [[7.0, 12.2, open2], [12.2, 17.7, open3], [17.7, 22.6, open4], [22.6, EAVES, open5]] as [number, number, Hole[]][]) { q.wall(M.wall, 0, LM, y0, y1, hs, 0, 0.28); for (const h of hs) at(q, h.x, 0, (t) => sash(t, h.w, h.lo, h.hi, h.arch)); }
  for (const h of open2) at(q, h.x, 0, (t) => { const e = h.w / 2; for (const s of [-1, 1]) { t.box(m, s * (e + 0.14) - 0.12, s * (e + 0.14) + 0.12, 7.75, 10.3, 0, 0.1); t.box(m, s * (e + 0.14) - 0.16, s * (e + 0.14) + 0.16, 10.3, 10.45, 0, 0.14); } t.box(m, -e, e, 10.4, 10.48, 0, 0.07); });
  X.forEach((x, i) => {
    if (i === MID) {
      stamp(q, 'gz1 arch', x, 0, 0, (t) => { for (const [lo, hi] of [[12.7, 15.9], [18.28, 21.3]]) { const y = hi - 0.55; t.arc(m, 0, y, 0.56, 0.74, 0, 0.12, 0, Math.PI, 12); t.prism(m, [[-0.1, hi - 0.02], [0.1, hi - 0.02], [0.16, hi + 0.36], [-0.16, hi + 0.36]], 0, 0.2); for (const s of [-1, 1]) { t.box(m, s * 0.66 - 0.09, s * 0.66 + 0.09, lo, y, 0, 0.09); pier(t, m, s * 1.0, 0.32, lo - 0.05, hi + 0.42, 0.16, 'ionic'); } at(t, 0, 0.02, (u) => rail(u, 0.6, lo)); t.run([[-1.24, 0], [-1.24, 0.14], [1.24, 0.14], [1.24, 0]], [[0, hi + 0.42], [0.06, hi + 0.45], [0.08, hi + 0.6], [0.2, hi + 0.64], [0.22, hi + 0.74], [0, hi + 0.8]], m); } }); return;
    }
    stamp(q, 'gz1 third', x, 0, 0, (t) => { for (const s of [-1, 1]) { t.box(m, s * 0.76 - 0.15, s * 0.76 + 0.15, 12.55, 15.72, 0, 0.13); t.box(m, s * 0.76 - 0.19, s * 0.76 + 0.19, 12.55, 12.72, 0, 0.18); t.box(m, s * 0.76 - 0.17, s * 0.76 + 0.17, 13.5, 13.58, 0, 0.16); ionicCap(t, m, s * 0.76, 15.88, 0.3, 0.13); } t.box(m, -0.95, 0.95, 15.88, 16.12, 0, 0.15); gable(t, 1.02, 16.14, 0.78, 0.36); });
    stamp(q, 'gz1 fourth', x, 0, 0, (t) => { panel(t, m, -0.72, 0.72, 18.24, 21.18, 0, 0.18, 0.08); t.run([[-0.86, 0], [-0.86, 0.02], [0.86, 0.02], [0.86, 0]], [[0, 17.96], [0.1, 18.0], [0.2, 18.1], [0.2, 18.2], [0, 18.24]], m); for (const s of [-1, 1]) scroll(t, m, s * 0.86, 20.75, 21.42, 0, 0.3, 0.2); gable(t, 1.04, 21.44, 0.68, 0.38); });
    stamp(q, 'gz1 fifth', x, 0, 0, (t) => { panel(t, m, -0.62, 0.62, 22.9, 24.66, 0, 0.12, 0.05); });
  });
  stamp(q, 'gz1 fifth', X[MID], 0, 0, (t) => { panel(t, m, -0.62, 0.62, 22.9, 24.66, 0, 0.12, 0.05); });
  round(q, m, [[0, -0.4], [0, 0], [LM, 0]], 22.36, 22.76, 0.3); eaves(q, m, [[0, -0.4], [0, 0], [LM, 0], [LM, -0.3]], { teeth: [24.92, 25.02], con: [25.08, 25.16], top: EAVES }, 0.72, 0.5);
};
/** corner bay on one street: piers a and b wide, a wall with two windows between them standing back */
interface Bay { p: [number, number]; r: [number, number]; q: [number, number]; z: number; zr: number; zq: number; left?: boolean }
const tower = (b: Bay) => (q: Part): void => {
  const m = M.trim, [a0, a1] = b.p, [w0, w1] = b.r, [c0, c1] = b.q, c = (w0 + w1) / 2, d = 0.93;
  const h2 = [-0.6, 0.6].map((v) => H(c + v, 0.66, 7.8, 10.4)), h3 = [-d, d].map((v) => H(c + v, 1.14, 13.2, 16.3)), h4 = [-d, d].map((v) => H(c + v, 1.14, 17.75, 21.5, true)), h5 = [-d, d].map((v) => H(c + v, 1.1, 22.95, 24.55)), h6 = [-d, d].map((v) => H(c + v, 1.1, 26.4, 28.4));
  for (const [y0, y1, hs] of [[7.0, 12.2, h2], [12.2, 17.2, h3], [17.2, 22.6, h4], [22.6, 25.6, h5], [25.6, HIGH, h6]] as [number, number, Hole[]][]) { q.wall(M.wall, w0, w1, y0, y1, hs, b.zr, 0.28); for (const h of hs) at(q, h.x, b.zr, (t) => sash(t, h.w, h.lo, h.hi, h.arch)); }
  at(q, c, b.zr, (t) => {
    const e = (w1 - w0) / 2; for (const x of [-1.18, 0, 1.18]) { const w = x ? 0.36 : 0.44; t.box(m, x - w / 2, x + w / 2, 7.75, 10.32, 0, 0.1); t.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, 10.32, 10.46, 0, 0.14); }
    for (const x of [-d - 0.93, 0, d + 0.93]) pier(t, m, x > e ? e - 0.16 : x < -e ? -e + 0.16 : x, x ? 0.28 : 0.44, 13.1, 16.45, 0.13, 'ionic', { flutes: x ? 0 : 3 }); t.box(m, -e, e, 12.98, 13.12, 0, 0.16); t.box(m, -e, e, 16.45, 16.75, 0, 0.12); t.run([[-e, 0.1], [e, 0.1]], [[0, 16.75], [0.05, 16.8], [0.06, 17.0], [0.24, 17.08], [0.3, 17.28], [0, 17.36]], m);
    for (const s of [-1, 1]) at(t, s * d, 0, (u) => { u.arc(m, 0, 20.93, 0.58, 0.78, 0, 0.12, 0, Math.PI, 12); for (const v of [-1, 1]) { u.box(m, v * 0.68 - 0.09, v * 0.68 + 0.09, 17.6, 20.85, 0, 0.1); u.box(m, v * 0.68 - 0.13, v * 0.68 + 0.13, 20.8, 20.95, 0, 0.14); } at(u, 0, 0.03, (v) => rail(v, 0.62, 17.62)); panel(u, m, -0.66, 0.66, 22.9, 24.64, 0, 0.11, 0.05); panel(u, m, -0.68, 0.68, 26.32, 28.52, 0, 0.13, 0.05); });
  });
  for (const [x0, x1, z] of [[a0, a1, b.z], [c0, c1, b.zq]]) {
    q.wall(M.wall, x0, x1, 6.9, HIGH, [], z, 0.3); const w = x1 - x0, x = (x0 + x1) / 2, n = w > 1.5 ? 2 : 1, half = n > 1 ? w / 4 : 0; blocks(q, M.wall, x0, x1, 7.75, 10.62, 0.41, z, 0.07, { len: 9 });
    at(q, x, z, (t) => { t.run([[-w / 2, 0], [-w / 2, 0.02], [w / 2, 0.02], [w / 2, 0]], [[0, 13.62], [0.05, 13.66], [0.09, 13.8], [0.12, 13.9], [0, 13.96]], m); for (const u of n > 1 ? [-half, half] : [0]) { const e = (n > 1 ? half : w / 2) - 0.12; panel(t, m, u - e, u + e, 14.05, 17.5, 0, 0.12, 0.06); pier(t, m, u, 2 * e, 17.75, 22.3, 0.12, 'leaves', { flutes: Math.max(4, Math.round(e / 0.09)) }); panel(t, m, u - e, u + e, 25.9, 28.7, 0, 0.12, 0.06); } t.run([[-w / 2, 0], [-w / 2, 0.02], [w / 2, 0.02], [w / 2, 0]], [[0, 17.5], [0.1, 17.55], [0.14, 17.68], [0.14, 17.78], [0, 17.82]], m); });
  }
  // cheeks of the wall that stands back
  for (const [x, z] of [[w0, b.z], [w1, b.zq]]) q.quad(M.wall, ...((x === w0 ? [[x, HIGH, b.zr], [x, HIGH, z], [x, -1.2, z], [x, -1.2, b.zr]] : [[x, HIGH, z], [x, HIGH, b.zr], [x, -1.2, b.zr], [x, -1.2, z]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]), 0.85);
  // outer cheeks: the bay stands out from the wall beside it and rises over the main cornice
  if (b.left) { q.quad(M.wall, [a0, -1.2, -0.4], [a0, -1.2, b.z], [a0, HIGH, b.z], [a0, HIGH, -0.4], 0.85); q.quad(M.wall, [a0, EAVES - 1, -4.6], [a0, EAVES - 1, -0.4], [a0, HIGH, -0.4], [a0, HIGH, -4.6], 0.85); } else { q.quad(M.wall, [c1, -1.2, b.zq], [c1, -1.2, -0.4], [c1, HIGH, -0.4], [c1, HIGH, b.zq], 0.85); q.quad(M.wall, [c1, EAVES - 1, -0.4], [c1, EAVES - 1, -4.6], [c1, HIGH, -4.6], [c1, HIGH, -0.4], 0.85); }
  // ground floor: one wide arch with a fan light over the shop window
  const g = H(c, 2.92, 0.36, 5.5, true), sp = 5.5 - 1.46; q.wall(M.low, w0, w1, -1.4, 7.0, [g], b.zr, 0.36); at(q, c, b.zr, (t) => {
    t.arc(m, 0, sp, 1.47, 1.66, 0, 0.14, 0, Math.PI, 20); t.arc(M.low, 0, sp, 1.66, 1.8, 0, 0.07, 0, Math.PI, 20); for (const s of [-1, 1]) t.box(m, s * 1.565 - 0.095, s * 1.565 + 0.095, 0.1, sp, 0, 0.14); t.prism(m, [[-0.24, 5.44], [0.24, 5.44], [0.44, 6.6], [-0.44, 6.6]], 0, 0.3); for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.28, 5.44], [s * 0.5, 5.4], [s * 0.86, 6.42], [s * 0.5, 6.5]]; t.prism(m, s > 0 ? o : [...o].reverse(), 0, 0.2); }
    t.box(M.low, -1.46, 1.46, 2.52, 3.72, -0.34, -0.1); t.box(M.white, -1.46, 1.46, 3.72, 3.84, -0.34, -0.05); t.pane({ x: 0, w: 2.92, lo: 3.84, hi: 5.5, arch: true }, -0.3, M.white, 1, 1, 0.09, M.glass); t.arc(M.white, 0, 3.84, 0.42, 0.5, -0.3, -0.22, 0, Math.PI, 12); for (let k = 1; k < 6; k++) { const v = (Math.PI * k) / 6; t.limb(M.white, [Math.cos(v) * 0.46, 3.84 + Math.sin(v) * 0.46, -0.26], [Math.cos(v) * 1.42, 3.84 + Math.sin(v) * 1.56, -0.26], 0.03, 0.03, 4); }
    t.shop('home', -1.46, 1.46, 0.36, 2.52, -0.28, { frame: M.white, seed: b.left ? 81 : 82 }); t.box(M.white, -0.04, 0.04, 0.36, 2.52, -0.28, -0.2); if (b.left) { t.text('#3a3734', 'ROLF BENZ + FUHRMANN', 0, 3.0, 0.15, -0.1, 0.012, 7); }
  });
  for (const [x0, x1, z] of [[a0, a1, b.z], [c0, c1, b.zq]]) { q.wall(M.low, x0, x1, -1.4, 7.0, [], z, 0.3); blocks(q, M.low, x0, x1, 1.2, 6.55, 0.446, z, 0.09, { len: 9 }); q.box(M.foot, x0, x1 + (x1 === b.q[1] && !b.left ? 0.1 : 0), -1.4, 1.18, z, z + 0.12); } q.box(M.foot, w0, w1, -1.4, 0.34, b.zr, b.zr + 0.1);
};
/** ledges of the bay; far: the direction the corner turns to */
const ledges = (path: Pt2[], end: Pt2[]) => (q: Part): void => {
  const m = M.trim; for (const p of [path]) { q.run(p, [[0, 6.55], [0.05, 6.57], [0.07, 6.78], [0.1, 6.8], [0.1, 6.95], [0, 6.98]], m); round(q, m, p, 7.0, 7.72, 0.45); q.run(p, [[0, 10.66], [0.06, 10.69], [0.06, 10.84], [0.1, 10.87], [0.1, 11.06], [0, 11.1]], m); round(q, m, p, 11.9, 12.42, 0.5); }
  if (end.length) { round(q, m, end, 22.3, 22.76, 0.3); eaves(q, m, end, { teeth: [24.92, 25.02], con: [25.08, 25.16], top: EAVES }, 0.6, 0.5); eaves(q, m, end, { teeth: [29.0, 29.1], con: [29.2, 29.32], top: HIGH }, 0.72, 0.5); }
};
const low = (q: Part): void => {
  const m = M.low, hs = X.map((x, i) => H(x, i === MID ? 2.2 : 1.7, -0.6, i === MID ? 5.4 : 5.0, true)); q.wall(m, 0, LM, -1.4, 7.0, hs, 0, 0.55); const sp = 4.15, wins = hs.map((h) => ({ x: h.x, w: h.w, lo: -1, hi: 7 }));
  blocks(q, m, 0, LM, 1.2, sp, 0.42, 0, 0.1, { len: 5, wins }); blocks(q, m, 0, LM, sp, 6.5, 0.47, 0, 0.1, { len: 0.75, arches: hs.map((h) => ({ ...h, y: h.hi - h.w / 2, r: h.w / 2 + 0.52 })) });
  hs.forEach((h, i) => at(q, h.x, 0, (t) => {
    const r = h.w / 2, y = h.hi - r, zb = -0.5; voussoirs(t, m, 0, y, r, r + 0.5, 5, 0, 0.13, 1.3); t.prism(M.trim, [[-0.17, h.hi - 0.04], [0.17, h.hi - 0.04], [0.3, 6.5], [-0.3, 6.5]], 0, 0.3); for (const s of [-1, 1]) t.box(M.trim, s * (r + 0.24) - 0.24, s * (r + 0.24) + 0.24, 3.62, 3.76, 0, 0.17); t.box(M.foot, -r, r, -1.4, 0.03, zb, 0.02);
    if (i === MID) { t.box('#5a4334', -r, r, -0.5, 3.3, zb - 0.05, zb); t.box('#5a4334', -0.05, 0.05, 0, 3.3, zb, zb + 0.07); t.box('#5a4334', -r, r, 3.3, 3.44, zb, zb + 0.1); for (const s of [-1, 1]) for (const [u, v] of [[0.2, 1.0], [1.15, 3.1]]) panel(t, '#5a4334', s * r * 0.52 - 0.42, s * r * 0.52 + 0.42, u, v, zb, 0.09, 0.05); t.pane({ x: 0, w: h.w, lo: 3.44, hi: h.hi, arch: true }, zb, '#5a4334', 2, 1, 0.08, M.glass); return; }
    // plastered fields with a window in them, some with a door
    const door = i === 1 || i === 5; t.box(m, -r, r, 2.95, 3.7, zb, zb + 0.14); t.pane({ x: 0, w: h.w, lo: 3.7, hi: h.hi, arch: true }, zb, M.white, 1, 1, 0.07, M.glass); if (!door) { t.box(m, -r, r, 0, 0.8, zb, zb + 0.14); for (const s of [-1, 1]) t.box(m, s * (r - 0.1) - 0.1, s * (r - 0.1) + 0.1, 0.8, 2.95, zb, zb + 0.14); } t.shop('home', door ? -r : -r + 0.2, door ? r : r - 0.2, door ? 0.03 : 0.8, 2.95, zb + 0.03, { frame: M.white, seed: 90 + i, door });
  }));
  const c = [0, ...hs.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]), LM]; for (let i = 0; i < c.length; i += 2) q.box(M.foot, c[i], c[i + 1], -1.4, 1.18, 0, 0.13);
};
// Gölsdorfgasse: the piece stands on the edge of the wall that stands back
const Sb: Bay = { p: P1, r: WS, q: P2, z: Z, zr: ZS, zq: Z + 0.02, left: true }, Gb: Bay = { p: [-2.02, -0.75], r: [-0.75, 3.38], q: [3.38, 4.63], z: 0.6, zr: 0.06, zq: 0.54 }, T = Math.PI / 2;
const Sp: Pt2[] = [[0, -0.4], [0, 0], [P1[0], 0], [P1[0], Z], [P1[1], Z], [WS[0], ZS], [WS[1], ZS], [P2[0], Z + 0.02], [P2[1], Z + 0.02], [P2[1] + Math.cos(T) * 0.02, Z + 0.02 - Math.sin(T) * 0.02]], Se: Pt2[] = [[P1[0], -0.4], [P1[0], Z], ...Sp.slice(4)];
const Gp: Pt2[] = [[-2.02, 0.58], [-2.02, 0.6], [-0.75, 0.6], [-0.74, 0.06], [3.37, 0.06], [3.38, 0.54], [4.63, 0.54], [4.63, 0]];
export const frontsG: FrontPlan[] = [{ house: 'context-2270', photos: ['commons:Wien 01 Salzgries a.jpg'], shop: -1, open: true, top: HIGH, wall: M.wall, trim: M.trim, sashes: M.dark, lines: Array.from({ length: 16 }, (_, i) => ({ edges: [i + 4], at: [] })), rows: [none], members: placed(S, [['M', 0], ['L', 0], ['T', 0], ['R', 0], ['U', 11], ['V', 11], ['W', 11]]) }];
export const salzgriesG: Pieces = { [`${S}M`]: main, [`${S}L`]: low, [`${S}T`]: tower(Sb), [`${S}R`]: ledges(Sp, Se), [`${S}U`]: tower(Gb), [`${S}V`]: ledges(Gp, Gp), [`${S}W`]: (q) => plateOf(q, 0.0, 5.75, 0.07, '1., Gölsdorfgasse', 0.95) };
