import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { battens, column as rich, curl } from '../parlament/order';
import { boss, garland } from '../universitaet/light';
import { arch, ashlar, AWNING, banded, box3, column, corner, CREAM, FIELD, FOOT, GREEN, GREEN_RIB, highCornice, IRON, K, LINE, lights, lowCornice, PALE, parapet, pier, medal, muses, ribbonWreath, SASH, scrolls, SLATE, stamp, TERRA, wrap, GLASS, type Lights, type Post } from './parts';

/** outline of the walls, left to right seen from outside, beginning at the west corner of the street side */
export const LOW: Pt2[] = [
  [-37.24, 9.9], [-36.49, 9.9], [-36.49, 10.8], [-30.99, 10.8], [-30.99, 9.9], [-14.15, 9.9], [-14.15, 11.85], [-12.95, 11.85], [-12.95, 21.97], [-6.25, 21.97], [-6.25, 30.33],
  [5.78, 30.33], [5.78, 21.97], [12.5, 21.97], [12.5, 11.85], [14.26, 11.85], [14.26, 9.9], [30.38, 9.9], [30.38, 10.75], [35.9, 10.75], [35.9, 9.85], [36.75, 9.85],
  [36.75, 4.5], [35.72, 4.5], [35.72, -4.15], [36.72, -4.15], [36.72, -9.5], [35.9, -9.5], [35.9, -10.33], [30.6, -10.33], [30.6, -9.75], [14.2, -9.75], [14.2, -11.4],
  [10.33, -11.4], [10.33, -12.54], [-10.99, -12.54], [-10.99, -11.4], [-14.84, -11.4], [-14.84, -9.5], [-31.4, -9.5], [-31.4, -10.33], [-36.4, -10.33], [-36.4, -9.5], [-37.27, -9.5],
  [-37.27, -4.02], [-36.5, -4.02], [-36.5, 4.61], [-37.24, 4.61]];
/** walls of the hall over them */
export const HIGH: Pt2[] = [
  [-14.84, 9.9], [-14.15, 9.9], [-14.15, 11.84], [-8.6, 11.84], [-6.8, 13.9], [-6.8, 15.8], [6.3, 15.8], [6.3, 13.9], [8.05, 11.84], [14.26, 11.84],
  [14.26, -11.4], [10.33, -11.4], [10.33, -12.54], [-10.99, -12.54], [-10.99, -11.4], [-14.84, -11.4]];
const [E, S, W, N]: Pt2[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

const DOOR: Lights = { w: 2.14, lo: K.floor, sq: 5.5, arc: 6.1, hi: 7.36 };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** middle of the garden side: five doors behind free columns, above them five arches on columns between broad pilasters */
export function garden(p: Part): void {
  p.on([10.33, -12.54], [-10.99, -12.54], (q, l) => {
    const c = l / 2;
    const xs = [-2, -1, 0, 1, 2].map((i) => c + i * 3.48);
    const cols = [-1.5, -0.5, 0.5, 1.5].map((i) => c + i * 3.48);
    const [a, b] = [c - 8.72, c + 8.72];
    // ground floor: a niche a metre deep
    const back = -1.02;
    lights(q, CREAM, a, b, 1.6, K.arch + 0.05, xs, DOOR, back, 0.24, () => 'door');
    for (const [x0, x1] of [[0, a], [b, l]]) q.wall(CREAM, x0, x1, 1.6, K.arch + 0.05, [], 0);
    q.quad(CREAM, [a, 1.6, 0], [a, 1.6, back], [a, K.arch, back], [a, K.arch, 0], 0.85);
    q.quad(CREAM, [b, 1.6, back], [b, 1.6, 0], [b, K.arch, 0], [b, K.arch, back], 0.85);
    q.quad(CREAM, [a, K.arch, back], [b, K.arch, back], [b, K.arch, 0], [a, K.arch, 0], 0.75);
    for (const x of xs) {
      arch(q, { x, w: 2.14, lo: 0, hi: 7.36, arch: true }, 0.3, back, PALE, 0.26);
      scrolls(q, x, 6.29, back, 1.36);
      // jambs with caps under the arch
      for (const s of [-1, 1]) {
        q.box(PALE, x + s * 1.24 - 0.17, x + s * 1.24 + 0.17, 1.6, 6.0, back, back + 0.12);
        q.box(PALE, x + s * 1.24 - 0.21, x + s * 1.24 + 0.21, 5.98, 6.24, back, back + 0.17);
        q.box(FOOT, x + s * 1.24 - 0.2, x + s * 1.24 + 0.2, 1.6, 2.2, back, back + 0.16);
      }
    }
    for (const x of cols) stamp(q, 'tall', x, 0, -0.45, (r) => column(r, 0, 0, K.floor - 0.1, K.arch, 0.4, 1.3));
    for (const s of [-1, 1]) {
      column(q, c + s * 8.72, 0, K.floor - 0.1, K.arch, 0.3, 1.3, true);
    }
    // hall: arcade in front, windows in a second wall behind it
    const open: Win[] = xs.map((x) => ({ x, w: 2.62, lo: K.stand + 0.02, hi: 14.62, arch: true }));
    q.wall(FIELD, 0, l, K.top, K.stand + 0.01, [], 0);
    q.wall(FIELD, 0, l, K.stand + 0.01, K.beam + 0.05, open, 0, 0.5);
    lights(q, CREAM, a, b, K.stand, 15, xs, { w: 2.14, lo: 10.72, sq: 12.66, arc: 13.0, hi: 14.1 }, -0.5, 0.2);
    for (const [i, x] of xs.entries()) {
      arch(q, open[i], 0.36, 0, PALE, 0.3, true);
      arch(q, { x, w: 2.14, lo: 0, hi: 14.1, arch: true }, 0.18, -0.52, PALE, 0);
      // festoon with ribbons on the sill's panel
      q.box(PALE, x - 1.31, x + 1.31, 10.56, 10.64, -0.5, -0.38);
      garland(q, PALE, x - 0.7, x, 10.5, -0.42, 0.26, 0.1, 6);
      garland(q, PALE, x, x + 0.7, 10.5, -0.42, 0.26, 0.1, 6);
      boss(q, PALE, x, 12.83, -0.5, 0.12, 0.12, 0.07, 7);
    }
    for (const x of [...cols, a, b]) stamp(q, 'arcade', x, 0, 0, (r) => {
      // console-like pedestal on the great cornice, half column, slab for both arches
      r.box(PALE, -0.52, 0.52, K.top, K.stand - 0.04, 0, 0.56, true);
      r.box(PALE, -0.58, 0.58, K.stand - 0.06, K.stand + 0.05, 0, 0.62, true);
      column(r, 0, 0.1, K.stand + 0.05, K.up, 0.25, 0.3, true);
      for (const s of [-1, 1] as const) { curl(r, PALE, s * 0.27, K.up - 0.17, 0.3, 0.13, s === 1 ? -1 : 1, 0.12, 1.2, 9); leaf(r, PALE, [s * 0.06, K.up - 0.42], [s * 0.14, K.up - 0.1], 0.17, 0.32, 0.07); }
      r.box(PALE, -0.42, 0.42, K.up - 0.02, K.up + 0.06, 0, 0.36);
    });
    for (const x of cols) ribbonWreath(q, x, 14.98, 0, 0.36);
    for (const s of [-1, 1]) ribbonWreath(q, c + s * 8.45, 14.98, 0, 0.3);
    // broad pilasters at both ends, turned round the corner of the projection
  });
  for (const [k, u, v, w0, w1] of [[[10.33, -12.54], N, W, 1.1, 1.55], [[-10.99, -12.54], W, S, 1.55, 1.1]] as Array<[Pt2, Pt2, Pt2, number, number]>) {
    pier(p, corner(k, u, v, w0, w1, 0.16), K.floor - 0.1, K.arch, 1.15);
    pier(p, corner(k, u, v, w0, w1, 0.16), K.top, K.beam, 1.7);
  }
  // set-back fields beside it
  for (const [a, b, s] of [[[14.2, -11.4], [10.33, -11.4], 1], [[-10.99, -11.4], [-14.84, -11.4], -1]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => {
    q.wall(FIELD, 0, l, 1.6, K.arch + 0.05, [], 0);
    q.wall(FIELD, 0, l, K.top, K.beam + 0.05, [], 0);
    const [x0, x1] = s > 0 ? [1.36, l] : [0, l - 1.36];
    q.courses(CREAM, x0, x1, 3.0, K.arch - 0.1, 0, 0.05, 0.55, [], 1.25, 0.06);
    q.run([[x0, 0], [x1, 0]], [[0.12, 1.6], [0.12, 2.75], [0.06, 2.85], [0, 2.95]], CREAM);
    q.run([[x0, 0], [x1, 0]], [[0.14, K.top], [0.14, 11.3], [0.08, 11.4], [0, 11.46]], CREAM);
    ashlar(q, x0, x1, 11.5, K.beam, 0, [], 0.43, 0.95);
  });
  for (const [k, u, v] of [[[14.2, -11.4], N, W], [[-14.84, -11.4], W, S]] as Array<[Pt2, Pt2, Pt2]>) {
    pier(p, corner(k, u, v, 1.3, 1.3, 0.1), K.floor - 0.1, K.arch, 1.15);
    pier(p, corner(k, u, v, 1.3, 1.3, 0.1), K.top, K.beam, 1.7);
  }
  // awning rolled out a little over the doors, arms folded against the pilasters
  p.on([14.7, -12.54], [-15.3, -12.54], (q, l) => {
    q.box('#2c5148', 0, l, 8.66, 8.86, 0.02, 0.3, true);
    q.quad(q.canvas(AWNING), [0, 8.36, 1.25], [l, 8.36, 1.25], [l, 8.78, 0.28], [0, 8.78, 0.28]);
    q.quad(q.canvas(AWNING), [l, 8.355, 1.25], [0, 8.355, 1.25], [0, 8.775, 0.28], [l, 8.775, 0.28], 0.7);
    q.box('#d9ddd6', 0, l, 8.31, 8.38, 1.22, 1.29, true);
    const n = 150;
    for (let i = 0; i < n; i++) { const [a, b] = [(i * l) / n, ((i + 1) * l) / n]; const d = 0.02 * Math.sin(i * 1.3); q.quad(q.canvas(AWNING), [a, 8.06, 1.26 + d], [b, 8.06, 1.26 - d], [b, 8.32, 1.26], [a, 8.32, 1.26], 0.95 + d * 3); q.quad(q.canvas(AWNING), [b, 8.06, 1.25 - d], [a, 8.06, 1.25 + d], [a, 8.32, 1.25], [b, 8.32, 1.25], 0.8); }
    for (let i = 0; i < 6; i++) { const x = 1.2 + (i * (l - 2.4)) / 5; q.limb('#2c5148', [x, 8.7, 0.25], [x + 0.5, 8.5, 0.8], 0.025, 0.025, 5); q.limb('#2c5148', [x + 0.5, 8.5, 0.8], [x, 8.36, 1.22], 0.022, 0.022, 5); }
  });
}

/** one storey of a wing: five arches on fluted half columns between the hall and the corner pavilion; `dark` lunettes are walled up */
function wing(p: Part, l: number, o: { street: boolean; blind?: boolean; door: number }): void {
  const g = l / 5;
  const xs = range(5).map((i) => (i + 0.5) * g);
  const lo = o.street ? K.ledge + 0.06 : 2.3;
  const w = 2.4;
  const spring = 6.22;
  const back = -0.36;
  // arcade wall in front, a second wall with the lights behind it
  const open: Win[] = xs.map((x) => ({ x, w: 2.56, lo: K.floor, hi: spring + 1.28, arch: true }));
  p.wall(CREAM, 0, l, 0.1, K.floor, [], 0);
  p.wall(CREAM, 0, l, K.floor, K.arch + 0.05, open, 0, 0.36);
  const low = xs.map((x, i): Win => ({ x, w: i === o.door ? 1.9 : w, lo: i === o.door ? K.floor : lo, hi: 5.42 }));
  const high = xs.map((x): Win => ({ x, w, lo: spring - 0.22, hi: spring + 1.2, arch: true }));
  p.wall(CREAM, 0, l, K.floor, 5.7, low, back, 0.2);
  p.wall(CREAM, 0, l, 5.7, 7.9, o.blind ? [] : high, back, 0.2);
  for (const [i, x] of xs.entries()) {
    const z = back - 0.2 - (i % 3) * 0.0023;
    arch(p, open[i], 0.33, 0, PALE, 0.26);
    // mouldings of the band between both lights
    p.box(PALE, x - 1.28, x + 1.28, 5.44, 5.52, back, back + 0.05);
    p.box(PALE, x - 1.28, x + 1.28, 5.86, 5.98, back, back + 0.07);
    if (i === o.door) {
      p.pane({ ...low[i], hi: 4.4 }, z, SASH, 2, 1, 0.16, GLASS);
      p.pane({ ...low[i], lo: 4.42 }, z, SASH, 2, 1, 0.1, GLASS);
    } else {
      p.pane({ ...low[i], hi: o.street && !o.blind ? 4.56 : 5.42 }, z, SASH, o.street ? 1 : 2, 1, 0.12, GLASS);
      if (o.street && !o.blind) { p.box(SASH, x - w / 2, x + w / 2, 4.54, 5.42, z, z + 0.05); p.flat('#a78b7e', x - w / 2 + 0.1, x + w / 2 - 0.1, 4.62, 5.36, z + 0.055); }
      p.box(PALE, x - w / 2 - 0.04, x + w / 2 + 0.04, lo - 0.08, lo, back, back + 0.08);
    }
    if (o.blind) p.box(LINE, x - 1.24, x + 1.24, spring - 0.1, spring - 0.04, back, back + 0.03);
    else {
      p.pane(high[i], z, SASH, 4, 1, 0.07, GLASS);
      p.limb('#c9ccc6', [x - 1.1, spring + 0.12, back + 0.1], [x + 1.1, spring + 0.12, back + 0.1], 0.016, 0.016, 5);
    }
    if (o.street) p.box(PALE, x - 1.28, x + 1.28, K.floor, i === o.door ? K.floor + 0.02 : K.ledge, back, 0.02);
  }
  for (let i = 0; i <= 5; i++) {
    const x = i * g;
    if (i && i < 5) {
      stamp(p, `low${o.street}`, x, 0, 0, (q) => {
        const f = o.street ? K.ledge : K.floor - 0.1;
        // flat strip behind the column, which stands on a low pedestal and carries a square block with both arches
        q.box(CREAM, -0.4, 0.4, f, 5.6, 0, 0.07);
        q.run([[-0.38, 0], [-0.38, 0.42], [0.38, 0.42], [0.38, 0]], [[0.05, f], [0.05, f + 0.1], [0, f + 0.14], [0, f + 0.36], [0.05, f + 0.42], [0.05, f + 0.48], [-0.3, f + 0.49]], CREAM);
        rich(q, 0, 0.1, f + 0.48, 5.62, 0.27, { half: true, shaft: CREAM, cap: PALE });
        q.run([[-0.37, 0], [-0.37, 0.4], [0.37, 0.4], [0.37, 0]], [[0, 5.6], [0, 5.98], [0.03, 6.0], [0.03, 6.06], [0.1, 6.14], [0.1, 6.22], [-0.3, 6.23]], PALE);
      });
      medal(p, x, 7.5, 0, 0.21);
    } else {
      const u = i ? l - 0.32 : 0.32;
      pier(p, box3(u, 0.6, 0.12), o.street ? K.ledge : K.floor - 0.1, spring, o.street ? 0 : 0.6);
      medal(p, i ? l - 0.26 : 0.26, 7.5, 0, 0.19);
    }
  }
  if (o.street) plinth(p, 0, l);
  else p.run([[0, 0], [l, 0]], [[0.06, 1.6], [0.06, 1.98], [0, 2.04]], FOOT);
}
/** tall plinth of the street side: panels between two mouldings under the ledge of the windows */
function plinth(p: Part, x0: number, x1: number): void {
  p.run([[x0, 0], [x1, 0]], [[0.16, 0.1], [0.16, 0.5], [0.1, 0.58], [0.04, 0.62]], FOOT);
  p.run([[x0, 0], [x1, 0]], [[0.04, 1.72], [0.08, 1.76], [0.08, 1.84], [0.18, 1.94], [0.22, 2.04], [0.22, K.ledge], [-0.1, K.ledge + 0.03]], PALE);
  ashlar(p, x0, x1, 0.62, 1.72, 0.0, [], 1.1, 1.3);
}

/** striped awning over the arches of the garden side */
function stripes(p: Part, x0: number, x1: number): void {
  const n = Math.round((x1 - x0) / 0.17);
  p.box('#3a4541', x0, x1, 5.94, 6.06, 0.36, 0.5, true);
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + (i * (x1 - x0)) / n, x0 + ((i + 1) * (x1 - x0)) / n];
    const m = i % 2 ? '#dfe3d6' : AWNING;
    p.quad(p.canvas(m), [a, 5.56, 1.55], [b, 5.56, 1.55], [b, 6.0, 0.48], [a, 6.0, 0.48]);
    p.quad(p.canvas(m), [b, 5.55, 1.55], [a, 5.55, 1.55], [a, 5.99, 0.48], [b, 5.99, 0.48], 0.7);
    for (const s of [0, 1]) { const o: V3[] = [[a, 5.34, 1.56], [b, 5.34, 1.56], [b, 5.57, 1.55], [a, 5.57, 1.55]]; const [e, f, g, h] = s ? [o[1], o[0], o[3], o[2]] : o; p.quad(p.canvas(m), e, f, g, h, s ? 0.78 : 1); p.detail(0.05, () => p.tri(p.canvas(m), ...(s ? [f, [(a + b) / 2, 5.27, 1.56] as V3, e] : [e, [(a + b) / 2, 5.27, 1.56] as V3, f]) as [V3, V3, V3], s ? 0.78 : 1)); }
  }
}

/** front of a corner pavilion: arch with a window between two broad pilasters, reliefs over the arch, solid attic with a rose */
function pavilion(p: Part, l: number, street: boolean): void {
  const c = l / 2;
  const f = street ? K.ledge : K.floor - 0.1;
  const spring = 6.3;
  const w = Math.min(1.9, l - 3.1);
  const o: Win = { x: c, w, lo: 2.3, hi: spring + w / 2, arch: true };
  p.wall(CREAM, 0, l, 0.1, K.floor, [], 0);
  lights(p, CREAM, 0, l, K.floor, K.arch + 0.05, [c], { w, lo: street ? K.ledge + 0.06 : 2.3, sq: 5.45, arc: spring - 0.2, hi: spring + w / 2 }, 0, 0.3);
  arch(p, o, 0.3, 0, PALE, 0.28, true);
  muses(p, c, spring, 0.05, w / 2 + 0.32);
  p.box(PALE, c - w / 2, c + w / 2, 5.62, 5.7, 0, 0.05);
  // small panelled piers carry the arch, broad ones the entablature
  for (const s of [-1, 1]) {
    pier(p, box3(c + s * (w / 2 + 0.17), 0.34, 0.14), f, spring, street ? 0 : 0.6);
    pier(p, box3(s < 0 ? (c - w / 2 - 0.36) / 2 : l - (c - w / 2 - 0.36) / 2, Math.min(1.0, c - w / 2 - 0.5), 0.2), f, K.arch, street ? 0 : 0.6);
  }
  if (street) plinth(p, 0, l);
  else p.run([[0, 0], [l, 0]], [[0.1, 1.6], [0.1, 2.02], [0, 2.1]], FOOT);
}

export function wings(p: Part): void {
  const seg = (i: number, draw: (q: Part, l: number) => void): void => p.on(LOW[i], LOW[(i + 1) % LOW.length], draw);
  // street side, garden side
  seg(4, (q, l) => wing(q, l, { street: true, door: 4 }));
  seg(16, (q, l) => wing(q, l, { street: true, blind: true, door: -1 }));
  seg(30, (q, l) => { wing(q, l, { street: false, blind: true, door: 2 }); stripes(q, 0.4, l - 0.1); });
  seg(38, (q, l) => { wing(q, l, { street: false, door: 2 }); stripes(q, 0.1, l - 0.4); });
  for (const i of [2, 18]) seg(i, (q, l) => pavilion(q, l, true));
  for (const i of [28, 40]) seg(i, (q, l) => pavilion(q, l, false));
  // ends: two pavilion fronts and three windows between them
  for (const i of [21, 25, 43, 47]) seg(i, (q, l) => pavilion(q, l, i === 21 || i === 47));
  for (const i of [23, 45]) seg(i, (q, l) => {
    const xs = [0.18, 0.5, 0.82].map((k) => k * l);
    q.wall(CREAM, 0, l, 0.1, K.floor, [], 0);
    lights(q, CREAM, 0, l, K.floor, K.arch + 0.05, xs, { w: 1.75, lo: 2.35, sq: 5.35, arc: 6.1, hi: 7.3 }, 0, 0.3, (j) => (j === 1 ? 'door' : 'window'));
    for (const x of xs) {
      arch(q, { x, w: 1.75, lo: 0, hi: 7.3, arch: true }, 0.32, 0, PALE, 0.28);
      for (const s of [-1, 1]) { q.box(PALE, x + s * 1.08 - 0.18, x + s * 1.08 + 0.18, 1.6, 6.0, 0, 0.1); q.box(PALE, x + s * 1.08 - 0.23, x + s * 1.08 + 0.23, 6.0, 6.22, 0, 0.15); }
    }
    ashlar(q, 0, l, 2.4, K.arch - 0.2, 0, xs.map((x) => ({ x, w: 2.6, lo: 0, hi: 7.7 })), 0.52, 1.3);
    q.run([[0, 0], [l, 0]], [[0.1, 1.6], [0.1, 2.02], [0, 2.1]], FOOT);
  });
  // short returns at the corners
  const RETURN = [0, 1, 3, 5, 6, 14, 15, 17, 19, 20, 22, 24, 26, 27, 29, 31, 37, 39, 41, 42, 44, 46];
  for (const i of RETURN) seg(i, (q, l) => {
    q.wall(CREAM, 0, l, 0.1, K.arch + 0.05, [], 0);
    if (i < 22 || i === 46) plinth(q, 0, l);
  });
  // rusticated strips where the porch block meets the wings
  for (const [c, u, v, a, b] of [[[-14.15, 11.85], S, E, 1.9, 1.1], [[14.26, 11.85], E, N, 1.6, 1.9]] as Array<[Pt2, Pt2, Pt2, number, number]>) {
    banded(p, corner(c, u, v, a, b, 0.06), 2.5, 7.4);
    wrap(p, corner(c, u, v, a, b, 0.1), [[0.02, K.ledge], [0.02, 2.44], [-0.04, 2.5]], CREAM);
    wrap(p, corner(c, u, v, a, b, 0.06), [[0, 7.4], [0.05, 7.44], [0.05, 7.52], [0, 7.56], [0, 7.8], [0.06, 7.86], [0.1, 7.98], [-0.1, K.arch]], PALE);
  }
}

/** block before the hall and the porch over the drive */
export function porch(p: Part): void {
  const small: Lights = { w: 1.42, lo: K.ledge + 0.06, sq: 4.0, arc: 4.85, hi: 6.12 };
  const face = (q: Part, x0: number, x1: number, xs: number[], jambs: number[]): void => {
    q.wall(CREAM, x0, x1, 0.1, K.floor, [], 0);
    lights(q, FIELD, x0, x1, K.floor, K.arch + 0.05, xs, small, 0, 0.32);
    plinth(q, x0, x1);
    for (const x of xs) arch(q, { x, w: 1.42, lo: 0, hi: 6.12, arch: true }, 0.33, 0, PALE, 0.28, true);
    for (const x of jambs) {
      pier(q, box3(x, 0.4, 0.13), K.ledge, 5.38);
    }
    ashlar(q, x0, x1, K.ledge + 0.1, 7.5, 0, xs.map((x) => ({ x, w: 2.16, lo: 0, hi: 6.5 })), 0.52, 1.25);
    // mouldings under the entablature
    q.run([[x0, 0], [x1, 0]], [[0, 7.42], [0.04, 7.45], [0.04, 7.52], [0, 7.56]], PALE);
  };
  // both long sides with three windows, both fronts with a coupled window
  p.on([-12.95, 11.85], [-12.95, 21.97], (q, l) => face(q, 0, l, [l - 8.4, l - 5.6, l - 2.75], [8.4, 5.6, 2.75].flatMap((x) => [l - x - 0.93, l - x + 0.93])));
  p.on([12.5, 21.97], [12.5, 11.85], (q, l) => face(q, 0, l, [2.75, 5.6, 8.4], [2.75, 5.6, 8.4].flatMap((x) => [x - 0.93, x + 0.93])));
  p.on([-12.95, 21.97], [-6.25, 21.97], (q, l) => face(q, 0, l, [2.7, 4.56], [1.77, 3.43, 3.83, 5.49]));
  p.on([5.78, 21.97], [12.5, 21.97], (q, l) => face(q, 0, l, [l - 4.56, l - 2.7], [l - 5.49, l - 3.83, l - 3.43, l - 1.77]));
  // corner stones and panelled feet
  for (const [c, u, v] of [[[-12.95, 21.97], S, E], [[12.5, 21.97], E, N]] as Array<[Pt2, Pt2, Pt2]>) {
    for (let i = 0; i < 11; i++) {
      const w = i % 2 ? 0.62 : 0.95;
      wrap(p, corner(c, u, v, w, w, 0), [[0, 2.3 + i * 0.46], [0.05, 2.33 + i * 0.46], [0.07, 2.36 + i * 0.46], [0.07, 2.68 + i * 0.46], [0.05, 2.71 + i * 0.46], [0, 2.74 + i * 0.46]], CREAM);
    }
    wrap(p, corner(c, u, v, 1.05, 1.05, 0.05), [[-0.05, 0.75], [0, 0.8], [0, 1.6], [-0.05, 1.65]], PALE);
  }
  // wall behind the drive: three tall doors under half-round lights
  p.on([-6.25, 21.97], [5.78, 21.97], (q, l) => {
    const xs = [2.05, l / 2, l - 2.05];
    lights(q, FIELD, 0, l, 1.6, K.arch + 0.1, xs, { w: 1.95, lo: K.floor, sq: 3.95, arc: 4.95, hi: 7.05 }, 0, 0.3, () => 'door');
    for (const x of xs) {
      arch(q, { x, w: 1.95, lo: 0, hi: 7.05, arch: true }, 0.36, 0, PALE, 0.32, true);
      for (const s of [-1, 1]) { q.box(PALE, x + s * 1.16 - 0.18, x + s * 1.16 + 0.18, 1.6, 5.86, 0, 0.1); q.box(PALE, x + s * 1.16 - 0.23, x + s * 1.16 + 0.23, 5.86, 6.08, 0, 0.16); }
    }
    for (const x of [(xs[0] + xs[1]) / 2, (xs[1] + xs[2]) / 2]) pier(q, box3(x, 0.85, 0.2), K.floor - 0.1, K.arch + 0.1, 1.1);
    q.run([[0, 0], [l, 0]], [[0.08, 1.7], [0.08, 2.05], [0, 2.12]], FOOT);
    ashlar(q, 0, l, 2.2, 7.6, 0, [...xs.map((x) => ({ x, w: 2.8, lo: 0, hi: 7.45 })), { x: (xs[0] + xs[1]) / 2, w: 1, lo: 0, hi: 9 }, { x: (xs[1] + xs[2]) / 2, w: 1, lo: 0, hi: 9 }], 0.52, 1.2);
  });
  // floor of the porch at the height of the hall, base wall round it with a roll moulding
  const deck: Pt2[] = [[-6.25, 21.97], [-6.25, 30.33], [5.78, 30.33], [5.78, 21.97]];
  p.volume([[-6.25, 22], [5.78, 22], [5.78, 30.33], [-6.25, 30.33]], 0, K.floor, '#a9a49a', CREAM);
  p.on([-6.25, 30.33], [5.78, 30.33], (q, l) => {
    q.run([[0, 0], [l, 0]], [[0.3, 0], [0.3, 0.42], [0.22, 0.5], [0.12, 0.56], [0.12, 1.14], [0.17, 1.16], [0.2, 1.22], [0.17, 1.28], [0.12, 1.3], [0.06, 1.5], [0, 1.6]], CREAM);
    for (const x of [0.62, 4.18, 7.85, l - 0.62]) for (const s of x < 1 || x > l - 1 ? [-0.32, 0.32] : [0]) q.box(CREAM, x + s - 0.2, x + s + 0.2, 0, 1.62, 0, 0.36);
  });
  // corner pillars, side pillars, two fluted columns with leaf capitals
  const beam = K.arch;
  const block = (x0: number, x1: number, z0: number, z1: number): void => {
    const o: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0], [x0, z1]];
    pier(p, o, K.floor, beam, 1.15);
  };
  for (const s of [0, 1]) {
    const x = s ? 5.78 - 1.32 : -6.25 + 0.12;
    block(x, x + 1.2, 30.33 - 1.32, 30.33 - 0.12);
    block(x + 0.1, x + 1.1, 24.45, 25.45);
  }
  for (const x of [-2.07, 1.6]) {
    p.run([[x - 0.56, 30.21], [x + 0.56, 30.21], [x + 0.56, 29.09], [x - 0.56, 29.09]], [[0.06, K.floor], [0.06, 1.98], [0, 2.04], [0, 2.72], [0.05, 2.78], [0.07, 2.84], [0.07, 2.9], [-0.4, 2.91]], CREAM, true);
    rich(p, x, 29.65, 2.9, beam, 0.4, { shaft: CREAM, cap: PALE, plinth: true });
  }
  for (const [a, b] of [[-4.75, -2.65], [-1.48, 1.02], [2.18, 4.4]]) p.railing(IRON, a, b, K.floor, 0.95, 29.7, 0.13, 0.025);
  // beams on the pillars, coffered ceiling
  const [i0, i1, j0, j1] = [-6.25 + 1.44, 5.78 - 1.44, 22, 30.33 - 1.44];
  p.volume(deck, beam - 0.02, beam + 0.02, CREAM, CREAM, [[[i0, j0], [i0, j1], [i1, j1], [i1, j0]]]);
  const under = (x0: number, x1: number, z0: number, z1: number, y: number, m = PALE, l = 0.85): void => p.quad(m, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], l);
  under(-6.25, i0, 22, 30.33, beam); under(i1, 5.78, 22, 30.33, beam); under(i0, i1, j1, 30.33, beam);
  under(i0, i1, j0, j1, 8.7, PALE, 0.95);
  const inner: Pt2[] = [[i0, j1], [i0, j0], [i1, j0], [i1, j1]];
  p.run(inner, [[0, beam], [0, 8.4], [0.06, 8.44], [0.16, 8.6], [0.18, 8.7]], PALE, true);
  for (const k of [1 / 3, 2 / 3]) p.box(PALE, i0 + (i1 - i0) * k - 0.2, i0 + (i1 - i0) * k + 0.2, 8.5, 8.7, j0, j1, true);
  p.box(PALE, i0, i1, 8.5, 8.7, (j0 + j1) / 2 - 0.2, (j0 + j1) / 2 + 0.2, true);
  // lantern on its rod
  const q = new Part();
  q.limb(IRON, [0, 0.9, 0], [0, 2.25, 0], 0.015, 0.015, 5);
  q.lathe('glow#f0e2bd', [[0.12, 0.1], [0.22, 0.62]], 0, 0, 6);
  for (const i of range(6)) { const [c, s] = [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]; q.limb(IRON, [c * 0.13, 0.08, s * 0.13], [c * 0.23, 0.62, s * 0.23], 0.012, 0.012, 4); }
  q.lathe(IRON, [[0.02, 0], [0.13, 0.08], [0.13, 0.11]], 0, 0, 6);
  q.lathe(IRON, [[0.26, 0.6], [0.26, 0.64], [0.1, 0.8], [0.03, 0.95]], 0, 0, 6);
  p.add(q, -0.23, 6.4, 26);
  // roof terrace
  p.volume([[-12.6, 11.9], [12.2, 11.9], [12.2, 21.6], [5.4, 21.6], [5.4, 29.95], [-5.9, 29.95], [-5.9, 21.6], [-12.6, 21.6]], 9.5, K.top + 0.1, '#b7b0a3', null);
}

/** walls of the hall over wings and porch */
export function hall(p: Part): void {
  const [y0, y1] = [K.top, K.beam + 0.05];
  const foot = (q: Part, x0: number, x1: number): void => q.run([[x0, 0], [x1, 0]], [[0.12, y0], [0.12, 10.3], [0.06, 10.38], [0, 10.44]], CREAM);
  const win: Lights = { w: 1.7, lo: 10.75, sq: 12.66, arc: 13.0, hi: 14.1 };
  const dress = (q: Part, x: number): void => {
    arch(q, { x, w: 1.7, lo: 0, hi: 14.1, arch: true }, 0.34, 0, PALE, 0.3, true);
    for (const s of [-1, 1]) { q.box(PALE, x + s * 1.03 - 0.18, x + s * 1.03 + 0.18, 10.4, 13.05, 0, 0.1); q.box(PALE, x + s * 1.03 - 0.22, x + s * 1.03 + 0.22, 13.05, 13.26, 0, 0.16); }
  };
  // bay to the street: three windows between pilasters, a rose beside every arch
  p.on([-6.8, 15.8], [6.3, 15.8], (q, l) => {
    const g = (l - 0.9) / 3;
    const posts = range(4).map((i) => 0.45 + i * g);
    const xs = range(3).map((i) => 0.45 + (i + 0.5) * g);
    lights(q, FIELD, 0, l, y0, y1, xs, { ...win, w: 1.9, hi: 14.2 }, 0, 0.3);
    foot(q, 0, l);
    for (const x of xs) {
      arch(q, { x, w: 1.9, lo: 0, hi: 14.2, arch: true }, 0.36, 0, PALE, 0.32, true);
      for (const s of [-1, 1]) { q.box(PALE, x + s * 1.15 - 0.2, x + s * 1.15 + 0.2, 10.4, 13.05, 0, 0.1); q.box(PALE, x + s * 1.15 - 0.24, x + s * 1.15 + 0.24, 13.05, 13.25, 0, 0.16); ribbonWreath(q, x + s * 1.38, 14.95, 0, 0.17); }
    }
    for (const x of posts.slice(1, 3)) pier(q, box3(x, 0.72, 0.14), y0, K.beam, 0.7);
  });
  for (const [c, u, v] of [[[-6.8, 15.8], S, E], [[6.3, 15.8], E, N]] as Array<[Pt2, Pt2, Pt2]>) pier(p, corner(c, u, v, 0.8, 0.85, 0.14), y0, K.beam, 0.7);
  for (const [a, b] of [[[-6.8, 13.9], [-6.8, 15.8]], [[6.3, 15.8], [6.3, 13.9]]] as Pt2[][]) p.on(a, b, (q, l) => { q.wall(FIELD, 0, l, y0, y1, [], 0); foot(q, 0, l); ashlar(q, 0, l, 10.5, K.beam, 0, [], 0.52, 1.1); });
  // slanting walls with one window each
  for (const [a, b] of [[[-8.6, 11.84], [-6.8, 13.9]], [[6.3, 13.9], [8.05, 11.84]]] as Pt2[][]) p.on(a, b, (q, l) => {
    lights(q, FIELD, 0, l, y0, y1, [l / 2], { ...win, w: 1.45, hi: 14.0 }, 0, 0.3);
    arch(q, { x: l / 2, w: 1.45, lo: 0, hi: 14.0, arch: true }, 0.33, 0, PALE, 0.28, true);
    for (const s of [-1, 1]) { q.box(PALE, l / 2 + s * 0.9 - 0.17, l / 2 + s * 0.9 + 0.17, 10.4, 13.05, 0, 0.1); q.box(PALE, l / 2 + s * 0.9 - 0.2, l / 2 + s * 0.9 + 0.2, 13.05, 13.25, 0, 0.16); ribbonWreath(q, l / 2 + s * 1.08, 14.95, 0, 0.13); }
    foot(q, 0, l);
  });
  // fields beside the bay
  for (const [a, b] of [[[-14.15, 11.84], [-8.6, 11.84]], [[8.05, 11.84], [14.26, 11.84]]] as Pt2[][]) p.on(a, b, (q, l) => {
    q.wall(FIELD, 0, l, y0, y1, [], 0);
    ashlar(q, 0, l, 10.45, K.beam, 0, [], 0.52, 1.5);
    foot(q, 0, l);
    const x = a[0] < 0 ? l - 0.42 : 0.42;
    pier(q, box3(x, 0.7, 0.12), y0, K.beam, 0.7);
  });
  pier(p, corner([-14.15, 11.84], S, E, 1.6, 1.3, 0.12), y0, K.beam, 0.7);
  pier(p, corner([14.26, 11.84], E, N, 1.3, 1.3, 0.12), y0, K.beam, 0.7);
  p.on([-14.84, 9.9], [-14.15, 9.9], (q, l) => q.wall(FIELD, 0, l, y0, y1, [], 0));
  p.on([-14.15, 9.9], [-14.15, 11.84], (q, l) => q.wall(FIELD, 0, l, y0, y1, [], 0));
  // ends over the wings: four windows between flat pilasters which stand under the vases of the attic
  for (const [a, b] of [[[-14.84, -11.4], [-14.84, 9.9]], [[14.26, 11.84], [14.26, -11.4]]] as Pt2[][]) p.on(a, b, (q, l) => {
    const u = (z: number): number => (a[0] < 0 ? z + 11.4 : 11.84 - z);
    const xs = [6.4, 2.2, -2.1, -6.2].map(u).sort((m, n) => m - n);
    lights(q, FIELD, 0, l, y0, y1, xs, win, 0, 0.3);
    foot(q, 0, l);
    for (const x of xs) {
      dress(q, x);
      for (const s of [-1, 1]) medal(q, x + s * 1.32, 14.85, 0, 0.19);
    }
    for (const z of [8.4, 4.3, 0, -4.25, -8.2]) pier(q, box3(u(z), 0.66, 0.13), y0, K.beam, 0.7);
    ashlar(q, 0, l, 10.45, K.beam, 0, [...xs.map((x) => ({ x, w: 3.4, lo: 0, hi: 20 })), ...[8.4, -8.2].map((z) => ({ x: u(z), w: 0.8, lo: 0, hi: 20 }))], 0.52, 1.2);
  });
}

/** cornices, parapets, vases */
export function tops(p: Part): void {
  lowCornice(p, LOW);
  highCornice(p, HIGH);
  const o = { y0: K.top + 0.03, y1: K.rail };
  const at = (i: number, draw: (q: Part, l: number) => void): void => p.on(LOW[i], LOW[(i + 1) % LOW.length], draw);
    // wings: a vase over every pier
  for (const i of [4, 16, 30, 38]) at(i, (q, l) => parapet(q, l, range(4).map((k): Post => [((k + 1) * l) / 5, 0.5, true]), o));
  // corner pavilions: closed attic with a rose, vases at its ends
  for (const i of [2, 18, 28, 40, 21, 25, 43, 47]) at(i, (q, l) => {
    parapet(q, l, [[0.42, 0.84, i !== 25 && i !== 47], [l - 0.42, 0.84, i !== 21 && i !== 43]], { ...o, solid: [1] });
    boss(q, TERRA, l / 2, 10.38, -0.3, 0.17, 0.17, 0.12, 9);
    for (let k = 0; k < 7; k++) boss(q, TERRA, l / 2 + Math.cos(k * 0.9) * 0.19, 10.38 + Math.sin(k * 0.9) * 0.19, -0.3, 0.09, 0.09, 0.06, 5);
  });
  for (const i of [23, 45]) at(i, (q, l) => parapet(q, l, [[l * 0.34, 0.5, true], [l * 0.66, 0.5, true]], o));
  // porch and its block
  at(7, (q, l) => parapet(q, l, [[3.2, 0.5, true], [6.35, 0.5, true], [l - 0.42, 0.84, false]], o));
  at(13, (q, l) => parapet(q, l, [[0.42, 0.84, false], [l - 6.35, 0.5, true], [l - 3.2, 0.5, true]], o));
  at(8, (q, l) => parapet(q, l, [[0.42, 0.84, true], [3.45, 0.5, true], [l + 0.05, 0.6, true]], o));
  at(12, (q, l) => parapet(q, l, [[-0.05, 0.6, true], [l - 3.45, 0.5, true], [l - 0.42, 0.84, true]], o));
  at(9, (q, l) => parapet(q, l, [[3.55, 0.6, true], [l - 0.45, 0.9, false]], o));
  at(11, (q, l) => parapet(q, l, [[0.45, 0.9, false], [l - 3.55, 0.6, true]], o));
  at(10, (q, l) => parapet(q, l, [[0.45, 0.9, true], [4.18, 0.55, true], [7.85, 0.55, true], [l - 0.45, 0.9, true]], o));
  // attic of the hall
  const t = { y0: K.top2 + 0.05, y1: K.rail2, turned: true };
  p.on([10.33, -12.54], [-10.99, -12.54], (q, l) => parapet(q, l, [[0.75, 1.3, false], ...[-1.5, -0.5, 0.5, 1.5].map((i): Post => [l / 2 + i * 3.48, 0.74, false]), [l - 0.75, 1.3, false]], { ...t, high: 0.12 }));
  for (const [i, k] of [[10, 0], [13, 1]]) p.on(HIGH[i], HIGH[i + 1], (q, l) => parapet(q, l, [[k ? l - 0.6 : 0.6, 1.2, false]], { ...t, solid: [0, 1] }));
  for (const [a, b] of [[HIGH[11], HIGH[12]], [HIGH[13], HIGH[14]]]) p.on(a, b, (q, l) => parapet(q, l, [], { ...t, solid: [0] }));
  for (const [a, b] of [[[14.26, 11.84], [14.26, -11.4]], [[-14.84, -11.4], [-14.84, 11.84]]] as Pt2[][]) p.on(a, b, (q, l) => {
    const u = (z: number): number => (a[0] < 0 ? z + 11.4 : 11.84 - z);
    parapet(q, l, [[u(11.24), 1.2, false], ...[8.4, 4.3, 0, -4.25, -8.2].map((z): Post => [u(z), 0.6, true]), [u(-10.8), 1.2, false]], { ...t, solid: a[0] < 0 ? [0, 1, 7] : [0, 6, 7] });
  });
  p.on([-14.84, 11.84], [-8.6, 11.84], (q, l) => parapet(q, l, [[l - 0.35, 0.6, true]], { ...t, solid: [0] }));
  p.on([8.05, 11.84], [14.26, 11.84], (q, l) => parapet(q, l, [[0.35, 0.6, true]], { ...t, solid: [1] }));
  p.on(HIGH[3], HIGH[4], (q, l) => parapet(q, l, [[l - 0.25, 0.5, true]], t));
  p.on(HIGH[7], HIGH[8], (q, l) => parapet(q, l, [[0.25, 0.5, true]], t));
  p.on(HIGH[4], HIGH[5], (q, l) => parapet(q, l, [], { ...t, solid: [0] }));
  p.on(HIGH[6], HIGH[7], (q, l) => parapet(q, l, [], { ...t, solid: [0] }));
  p.on(HIGH[5], HIGH[6], (q, l) => parapet(q, l, range(4).map((i): Post => [0.45 + (i * (l - 0.9)) / 3, 0.8, false]), { ...t, high: 0.12 }));
}

/** green domes on the corner pavilions, sheet roofs of wings and hall */
export function roofs(p: Part): void {
  for (const [x, z] of [[33.0, -6.8], [33.0, 7.4], [-33.6, -6.8], [-33.6, 7.4]]) stamp(p, 'dome', x, 0, z, dome);
  const lay = (a: V3, b: V3, c: V3, d: V3, sheet = GREEN, rib = GREEN_RIB, step = 0.62): void => battens(p, a, b, c, d, { sheet, rib, step });
  // wings: ridge along the middle, hipped towards the ends with seams running up from the gutter
  const hip = (x: number, r: number, h: number, z: number, f: number, b: number): void => {
    const [s, e] = [Math.sign(x), 10.0];
    p.tri(GREEN, ...((s > 0 ? [[x, e, f], [x, e, b], [r, h, z]] : [[x, e, b], [x, e, f], [r, h, z]]) as [V3, V3, V3]));
    for (let v = b + 0.62; v < f - 0.3; v += 0.62) { const t = v < z ? (v - b) / (z - b) : (f - v) / (f - z); p.limb(GREEN_RIB, [x, e + 0.03, v], [x + (r - x) * t, e + (h - e) * t + 0.03, v], 0.026, 0.026, 4); }
  };
  for (const s of [-1, 1]) {
    const [x0, x1, r] = s > 0 ? [14.2, 35.6, 26.2] : [-14.8, -36.5, -26.7];
    const [e, h, z] = [10.02, 11.45, 0.2];
    const [f, b] = [9.3, -9.1];
    const eave = 10.0;
    if (s > 0) {
      lay([x0, e, f], [x1, eave, f], [r, h, z], [x0, h, z]);
      lay([x1, eave, b], [x0, e, b], [x0, h, z], [r, h, z]);
      hip(x1, r, h, z, f, b);
    } else {
      lay([x1, eave, f], [x0, e, f], [x0, h, z], [r, h, z]);
      lay([x0, e, b], [x1, eave, b], [r, h, z], [x0, h, z]);
      hip(x1, r, h, z, f, b);
    }
    p.limb(GREEN_RIB, [x0, h + 0.04, z], [r, h + 0.04, z], 0.07, 0.07, 6);
    for (const v of [f, b]) p.limb(GREEN_RIB, [r, h + 0.04, z], [x1, eave + 0.05, v], 0.06, 0.06, 6);
    // vents
    for (const [u, v, w] of [[19.5, 0.9, 0.55], [23, -5.2, 0.3], [18, 5.5, 0.28], [27.5, 3.8, 0.28]]) { const X = s * u + (s < 0 ? -0.4 : 0); const Y = h - Math.abs(v - z) * 0.155; p.box(GREEN_RIB, X - w / 2, X + w / 2, Y - 0.2, Y + 0.5, v - w / 2, v + w / 2, true); p.box('#7f9f7d', X - w / 2 - 0.06, X + w / 2 + 0.06, Y + 0.5, Y + 0.57, v - w / 2 - 0.06, v + w / 2 + 0.06, true); }
  }
  // hall: gutter behind the attic, four slopes of slate
  const g = K.top2 + 0.1;
  p.volume(HIGH.map(([x, z]): Pt2 => [x * 0.985, z * 0.985]), 17.5, g, '#9da7a6', null);
  const [l, r, f, b, y] = [-13.4, 12.85, 10.9, -10.6, 22.5];
  const [m, n, z] = [-2.8, 2.2, -0.3];
  const PR = '#a4a9aa';
  p.quad(SLATE, [l, g, f], [r, g, f], [n, y, z], [m, y, z]);
  p.quad(SLATE, [r, g, b], [l, g, b], [m, y, z], [n, y, z]);
  p.tri(SLATE, [r, g, f], [r, g, b], [n, y, z]);
  p.tri(SLATE, [l, g, b], [l, g, f], [m, y, z]);
  p.limb(PR, [m, y + 0.03, z], [n, y + 0.03, z], 0.08, 0.08, 6);
  for (const [a, c] of [[[l, f], m], [[l, b], m], [[r, f], n], [[r, b], n]] as Array<[Pt2, number]>) p.limb(PR, [c, y + 0.03, z], [a[0], g + 0.04, a[1]], 0.07, 0.07, 6);
  // little green pyramids that let the attic breathe, hatches
  for (const [x, v] of [[3.1, -5], [-9.6, -2]]) {
    const Y = v < -4 ? y - ((z - v) / (z - b)) * (y - g) : y - ((m - x) / (m - l)) * (y - g);
    const w = 0.85;
    p.box(GREEN_RIB, x - w, x + w, Y - 1, Y + 0.45, v - w, v + w, true);
    for (const [c, d] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) p.tri(GREEN, [x + c[0] * (w + 0.12), Y + 0.45, v + c[1] * (w + 0.12)], [x + d[0] * (w + 0.12), Y + 0.45, v + d[1] * (w + 0.12)], [x, Y + 1.35, v]);
  }
  const slope = (v: number): number => (v < z ? y - ((z - v) / (z - b)) * (y - g) : y - ((v - z) / (f - z)) * (y - g));
  for (const [x, v, w, d] of [[1, -2.1, 1.2, 0.9], [-4.1, -8.7, 0.7, 0.9], [3.5, -8.7, 0.7, 0.9]]) { p.box('#5f676b', x - w / 2, x + w / 2, slope(v) - 0.5, slope(v) + 0.28, v - d / 2, v + d / 2, true); p.quad('sky#7d95a5', [x - w / 2 + 0.08, slope(v) + 0.29, v + d / 2 - 0.08], [x + w / 2 - 0.08, slope(v) + 0.29, v + d / 2 - 0.08], [x + w / 2 - 0.08, slope(v) + 0.29, v - d / 2 + 0.08], [x - w / 2 + 0.08, slope(v) + 0.29, v - d / 2 + 0.08]); }
  // machines in the bay to the street, seen on the aerial photograph
  p.box('#8f979a', -5.6, 5.4, g, g + 0.18, 11.2, 14.6, true);
  p.plant(-0.6, 12.9, g + 0.2, 4.1, 2.2, 0, 3, 2, 1.7);
  p.plant(-4.1, 12.6, g + 0.2, 2.2, 1.1, 0, 2, 1, 1.4);
  p.plant(3.5, 12.6, g + 0.2, 0.95, 1.9, 0, 1, 2, 1.4);
  p.plant(4.8, 12.6, g + 0.2, 0.95, 1.9, 0, 1, 2, 1.4);
  p.box('#d9dad6', -3.1, -0.6, slope(8) - 0.6, slope(8) + 0.75, 6.6, 8.9, true);
  p.box('#c3c7c6', 0.8, 1.8, slope(9.6) - 0.5, slope(9.6) + 0.7, 8.9, 10.2, true);
  p.limb('#aab2b3', [6.9, slope(7.6) - 0.3, 7.6], [6.9, slope(7.6) + 1.2, 7.6], 0.34, 0.34, 10);
  p.limb('#aab2b3', [6.9, slope(7.6) + 0.9, 7.6], [7.0, slope(9.4) + 0.9, 9.6], 0.3, 0.3, 10);
}

/** octagonal dome with ribs, a waisted lantern hood, ball and spike */
function dome(q: Part): void {
  const line: Pt2[] = [[2.92, 10.0], [2.92, 11.0], [2.82, 11.35], [2.9, 11.38], [2.9, 11.55], [2.72, 11.62], [2.66, 11.95], [2.58, 12.4], [2.42, 12.85], [2.16, 13.28], [1.82, 13.63], [1.42, 13.9], [1.46, 13.94], [1.46, 14.02], [1.18, 14.12], [0.92, 14.4], [0.76, 14.8], [0.74, 15.05], [1.0, 15.1], [1.0, 15.2], [0.66, 15.32], [0.62, 15.42], [0.66, 15.46], [0.66, 15.54], [0.3, 15.72], [0.12, 15.95], [0.06, 16.1]];
  const k = Math.tan(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const s = new Part();
    s.curve(() => { for (let j = 0; j + 1 < line.length; j++) { const [[a, u], [b, v]] = [line[j], line[j + 1]]; s.quad(j < 2 ? '#87ac84' : '#93ba8f', [-a * k, u, a], [a * k, u, a], [b * k, v, b], [-b * k, v, b]); } });
    // seams running up every face, a stronger one along the edge
    s.detail(0.07, () => { for (const t of [-0.96, -0.33, 0.33]) for (let j = 5; j < 11; j++) {
      const [[a, u], [b, v]] = [line[j], line[j + 1]];
      const w = t < -0.9 ? 0.05 : 0.022;
      s.quad(GREEN_RIB, [t * a * k - w, u, a + 0.035], [t * a * k + w, u, a + 0.035], [t * b * k + w, v, b + 0.035], [t * b * k - w, v, b + 0.035], 1.06);
      s.quad(GREEN_RIB, [t * a * k + w, u, a + 0.035], [t * a * k + w, u, a - 0.01], [t * b * k + w, v, b - 0.01], [t * b * k + w, v, b + 0.035], 0.8);
      s.quad(GREEN_RIB, [t * a * k - w, u, a - 0.01], [t * a * k - w, u, a + 0.035], [t * b * k - w, v, b + 0.035], [t * b * k - w, v, b - 0.01], 0.8);
    } });
    q.add(s, 0, 0, 0, (i * Math.PI) / 4);
  }
  q.ball('#93ba8f', [0, 16.2, 0], 0.17, 10);
  q.lathe('#93ba8f', [[0.07, 16.3], [0.09, 16.42], [0.035, 16.5], [0.02, 17.0], [0, 17.75]], 0, 0, 6);
}
