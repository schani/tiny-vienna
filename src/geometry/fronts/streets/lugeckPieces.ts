import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, mask, vase } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { joints, tendril } from '../../landmarks/arkaden/kit';
import type { Place } from '../plan';
import { sitting } from './stephansplatzFigures';
import { glazing } from './stephansplatzPieces';

/** Things that only houses on Lugeck, on Wollzeile and on Bäckerstraße have. They stand on the plane z = 0 of their front, x in metres from its left end. */

export type Draw = (p: Part, at: Place) => void;
type Pt = [number, number];
type Pt2 = Pt;

const GLASS = 'sky#3e4a50', PANE = '#33424a';
/** the same few numbers for the same thing at each start */
const chance = (i: number, k = 1): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** corners of wall that make the straight head of an opening a flat arch: middle, width, top, how far the arch rises */
export const flatArch = (p: Part, m: Mat, x: number, w: number, top: number, rise: number, z0: number, z1: number, n = 5): void => {
  const at = (t: number): number => top - rise * t * t;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * (w / 2), ((i + 1) / n) * (w / 2)], [l, r] = s > 0 ? [a, b] : [-b, -a], [yl, yr] = s > 0 ? [at(i / n), at((i + 1) / n)] : [at((i + 1) / n), at(i / n)];
    p.quad(m, [x + l, yl, z1], [x + r, yr, z1], [x + r, top, z1], [x + l, top, z1]); p.quad(m, [x + l, yl, z0], [x + r, yr, z0], [x + r, yr, z1], [x + l, yl, z1], 0.8);
  }
};
/** moulding that follows a line in the plane of the front, from left to right, `h` thick upwards */
export const coping = (p: Part, m: Mat, pts: Pt[], h: number, z0: number, z1: number, lift = 0): void => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, u], [b, v]] = [pts[i], pts[i + 1]], y = lift;
    p.quad(m, [a, u + y, z1], [b, v + y, z1], [b, v + y + h, z1], [a, u + y + h, z1]); p.quad(m, [a, u + y + h, z1], [b, v + y + h, z1], [b, v + y + h, z0], [a, u + y + h, z0]); p.quad(m, [a, u + y, z0], [b, v + y, z0], [b, v + y, z1], [a, u + y, z1], 0.8);
  }
  const [s, e] = [pts[0], pts[pts.length - 1]];
  p.quad(m, [s[0], s[1] + lift, z0], [s[0], s[1] + lift, z1], [s[0], s[1] + lift + h, z1], [s[0], s[1] + lift + h, z0]); p.quad(m, [e[0], e[1] + lift, z1], [e[0], e[1] + lift, z0], [e[0], e[1] + lift + h, z0], [e[0], e[1] + lift + h, z1]);
};
/** hood swung like a bow, level at its ends: middle, half width, foot, rise */
const bow = (x: number, half: number, y: number, rise: number): Pt[] => Array.from({ length: 13 }, (_, i): Pt => { const t = -1 + i / 6, a = Math.abs(t); return [x + t * half, y + (a > 0.86 ? 0 : a > 0.6 ? rise * 0.5 * (1 - Math.cos(((0.86 - a) / 0.26) * Math.PI)) * 0.62 : rise * (0.62 + 0.38 * (1 - (a / 0.6) ** 2)))]; });

/** garland of leaves along a line, `w` wide: each leaf lies over the one before, to the left and to the right in turn; a flower here and there */
export const garland = (p: Part, m: Mat, pts: Pt[], w: number, z: number, step = w * 0.42): void => p.detail(0.12, () => {
  let left = 0, k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, b], [c, d]] = [pts[i], pts[i + 1]], long = Math.hypot(c - a, d - b), [u, v] = [(c - a) / long, (d - b) / long];
    for (; left < long; left += step, k++) {
      const [x, y] = [a + u * left, b + v * left], s = k % 2 ? 1 : -1, l = w * (0.72 + chance(k, 3) * 0.35), e = 0.75 + chance(k, 7) * 0.4;
      leaf(p, m, [x, y], [x + (u * Math.cos(e) - v * s * Math.sin(e)) * l, y + (v * Math.cos(e) + u * s * Math.sin(e)) * l], w * 0.5, z, 0.07, s * 0.05, true);
      if (k % 5 === 2) p.ball(m, [x, y, z + 0.05], [w * 0.22, w * 0.22, 0.07], 5);
    }
    left -= long;
  }
});

// ---------------------------------------------------------------- Regensburger Hof
const SAND = '#c9bfb1', HOF = '#d9d6d0', HOFT = '#dedbd5', LINE = '#a9a69f', WOOD = 'sash#4a2f27', ZINC = 'metal#8d99a3', GREEN = 'metal#3f7f69', SLATE = 'tile#51413b', STEEL = 'metal#5b6367';

/** a round tower on its bowl before the corner: axis, and to which side the street turns away (1: to the right) */
const tower = (cx: number, cz: number, s: number): Draw => (p) => {
  const R = 3.3, t = new Part(), cols = [0, 32, 65].map((d) => (d * Math.PI) / 180), A0 = -0.72, A1 = s < 0 ? 2.1 : 2.0; // the left one meets the side wall a little farther round
  // `a`: angle outwards; the parts below are drawn from left to right whichever side the tower is on
  const span = (a: number, b: number): Pt => (s > 0 ? [a, b] : [-b, -a]);
  const turn = (m: Mat, prof: Pt2[], a = A0, b = A1, seg = 16): void => { const [u, v] = span(a, b); t.lathe(m, prof, 0, 0, Math.max(9, seg), u, v); };
  const on = (a: number, r: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); t.add(q, Math.sin(a * s) * r, 0, Math.cos(a * s) * r, a * s); };
  const w = 0.94, half = 0.58, h = Math.asin(half / R), flat = R * Math.cos(h);
  const rows: Array<[number, number, number, number]> = [[8.9, 9.15, 11.0, 11.8], [12.95, 13.2, 15.2, 15.75], [15.75, 17.0, 19.1, 20.0], [20.0, 20.7, 22.5, 23.3]];
  for (const [y0, lo, hi, y1] of rows) {
    for (const a of cols) on(a, flat, (q) => { const o: Win = { x: 0, w, lo, hi }; q.wall(HOF, -half, half, y0, y1, [o], 0, 0.24); q.casement(o, -0.16, WOOD, 2, 2, PANE); q.surround(HOFT, o, 0, 0.09, 0.05, 0.1); });
    const ends = [A0, ...cols.flatMap((a) => [a - h, a + h]), A1]; for (let i = 0; i < ends.length; i += 2) turn(HOF, [[R, y0], [R, y1]], ends[i], ends[i + 1], 9);
  }
  const between = [...cols.slice(0, -1).map((a, i) => (a + cols[i + 1]) / 2), cols[0] - 0.29, cols[2] + 0.3];
  // storey in the bowl: piers with flat columns that end in scrolls; belt; frieze of grooved fields; ledge
  for (const a of between) on(a, R, (q) => { q.box(HOFT, -0.2, 0.2, 9.1, 11.15, 0, 0.07); q.box(HOFT, -0.26, 0.26, 11.15, 11.75, 0, 0.22, true); q.curve(() => { for (const u of [-0.15, 0.15]) q.ball(HOFT, [u, 11.55, 0.22], [0.13, 0.15, 0.13], 7); q.ball(HOFT, [0, 11.22, 0.12], [0.14, 0.24, 0.12], 7); }); q.detail(0.1, () => { for (const u of [-0.08, 0.08]) q.box(LINE, u - 0.012, u + 0.012, 9.5, 10.9, 0.07, 0.073); }); });
  turn(HOFT, [[R, 11.75], [R + 0.14, 11.85], [R + 0.14, 11.95], [R + 0.3, 12.05], [R + 0.3, 12.15], [R + 0.04, 12.24], [R + 0.04, 12.86], [R + 0.16, 12.9], [R + 0.16, 13.02], [R, 13.06]]);
  t.detail(0.12, () => { for (let a = A0 + 0.1; a < A1; a += 0.131) { const k = Math.round((a - A0) / 0.131) % 4; on(a, R + 0.04, (q) => { if (k) { q.box(HOFT, -0.11, 0.11, 12.34, 12.78, 0, 0.05); q.arc(HOFT, 0, 12.4, 0.0, 0.1, 0.03, 0.09, Math.PI, Math.PI * 2, 6); } else q.box(HOFT, -0.05, 0.05, 12.24, 12.86, 0, 0.08); }); } });
  // carved fields under the third storey, a wave of hoods over it, drops under the great cornice
  for (const a of cols) on(a, flat, (q) => {
    q.box(HOFT, -0.6, 0.6, 16.82, 16.95, 0, 0.16, true); q.box(HOFT, -0.55, 0.55, 15.85, 15.95, 0, 0.08); shield(q, HOFT, 0, 16.38, 0.02, 1.0, 0.66);
    q.box(HOFT, -0.5, 0.5, 15.3, 15.42, 0, 0.06); q.box(HOFT, -0.6, 0.6, 20.5, 20.62, 0, 0.1, true); q.curve(() => q.ball(HOFT, [0, 19.62, 0.04], [0.3, 0.2, 0.1], 8));
    const o = bow(0, 0.98, 19.62, 0.55); coping(q, HOFT, o, 0.12, -0.06, 0.2); coping(q, HOFT, o, 0.1, -0.06, 0.34, 0.12);
  });
  for (const a of between) on(a, R, (q) => { q.box(HOFT, -0.2, 0.2, 19.3, 19.62, 0, 0.2, true); q.curve(() => { q.ball(HOFT, [0, 19.28, 0.1], [0.17, 0.2, 0.13], 7); q.ball(HOFT, [0, 18.95, 0.05], [0.09, 0.22, 0.07], 6); }); q.box(HOFT, -0.3, 0.3, 22.75, 23.2, 0, 0.12); q.curve(() => { q.ball(HOFT, [0, 22.72, 0.12], [0.24, 0.2, 0.12], 7); q.ball(HOFT, [0.02, 22.35, 0.07], [0.15, 0.24, 0.08], 6); q.ball(HOFT, [0, 22.0, 0.05], [0.07, 0.2, 0.06], 6); }); });
  turn(HOFT, [[R, 23.2], [R + 0.12, 23.28], [R + 0.12, 23.42], [R + 0.3, 23.6], [R + 0.5, 23.92], [R + 0.72, 24.06], [R + 0.72, 24.34], [R + 0.8, 24.42], [R + 0.8, 24.5]], A0 - 0.12, A1 + 0.12, 20); turn(ZINC, [[R + 0.8, 24.5], [R - 0.05, 24.66]], A0 - 0.12, A1 + 0.12, 20);
  // the bowl: lobes over a ring of leaves
  turn(HOFT, [[1.9, 6.98], [2.45, 7.25], [2.95, 7.65], [3.25, 8.1], [3.38, 8.42], [3.5, 8.46], [3.5, 8.58], [3.42, 8.62], [3.42, 8.74], [3.6, 8.82], [3.6, 8.94], [R, 9.0]], A0 + 0.05, s < 0 ? 2.25 : A1 - 0.05, 18);
  for (let k = 0; k < 25; k++) on(A0 + 0.14 + k * 0.102, 0, (q) => q.curve(() => { q.limb(HOFT, [0, 8.42, 3.3], [0, 7.95, 3.12], 0.1, 0.17, 6); q.limb(HOFT, [0, 7.95, 3.12], [0, 7.5, 2.66], 0.17, 0.11, 6); if (k % 2) { q.ball(HOFT, [0, 7.15, 2.4], [0.24, 0.17, 0.2], 6); q.limb(HOFT, [0, 7.2, 2.3], [0.1, 6.75, 2.0], 0.13, 0.04, 5); } }));
  // ground floor: a pier of large blocks between two tall openings, cut away under the bowl
  const r0 = 3.02, open = 0.97, g = Math.asin((open + 0.06) / r0), mids = [-0.33, 0.83], ends = [A0 - 0.05, mids[0] - g, mids[0] + g, mids[1] - g, mids[1] + g, s < 0 ? 2.32 : A1];
  const block: Pt2[] = [[r0 + 0.03, 0], [r0 + 0.03, 0.62]]; for (let y = 0.62; y < 7.1; y += 0.72) block.push([r0, y], [r0, y + 0.67], [r0 - 0.045, y + 0.67], [r0 - 0.045, y + 0.72]);
  for (let i = 0; i < ends.length; i += 2) turn(HOF, block, ends[i], ends[i + 1], 9);
  mids.forEach((a, i) => on(a, r0 * Math.cos(g), (q) => {
    q.wall(HOF, -open - 0.06, open + 0.06, 0, 7.4, [{ x: 0, w: open * 2, lo: 0, hi: 6.75 }], 0, 0.42); flatArch(q, HOF, 0, open * 2, 6.75, 0.34, -0.42, 0);
    for (const y of [1.29, 2.73, 4.17, 5.61]) for (const e of [-1, 1]) q.box(LINE, e * (open + 0.03) - 0.03, e * (open + 0.03) + 0.03, y, y + 0.05, -0.05, 0.004);
    glazing(q, WOOD, GLASS, -open, open, 4.55, 6.75, -0.3, [0], [], 0.09); q.box('metal#2b2a2b', -open, open, 3.85, 4.55, -0.34, -0.12, true); q.text('#d8d5cc', 'LUGECK', 0, 4.1, 0.2, -0.12, 0.02);
    q.shop('restaurant', -open, open, 0.08, 3.85, -0.3, { frame: 'sash#2b2a2b', unit: [-1.6, 1.6], door: !i }); q.box('metal#2b2a2b', -open, open, 2.72, 2.8, -0.3, -0.24); q.box('#6d6a66', -open, open, 0, 0.08, -0.4, 0.02, true);
  }));
  // roof of zinc: bell, lantern of eight sides with its eaves and spouts, onion, second lantern, small onion, spire with ball and vane
  const zinc = (prof: Pt2[], seg = 24): void => t.lathe(ZINC, prof, 0, 0, seg);
  zinc([[3.42, 24.6], [3.36, 25.1], [3.18, 25.75], [2.86, 26.4], [2.4, 27.0], [1.95, 27.45], [1.66, 27.85], [1.6, 28.15]]);
  t.detail(0.1, () => { for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, P: Pt2[] = [[3.43, 24.62], [3.19, 25.75], [2.41, 27.0], [1.61, 28.1]]; for (let i = 0; i < 3; i++) t.limb('metal#7f8b95', [Math.sin(a) * P[i][0], P[i][1], Math.cos(a) * P[i][0]], [Math.sin(a) * P[i + 1][0], P[i + 1][1], Math.cos(a) * P[i + 1][0]], 0.028, 0.028, 4); } });
  const eight = (r: number, y0: number, y1: number, ow: number, sill: number, head: number, spout: number): void => {
    const side = 2 * r * Math.sin(Math.PI / 8), d = r * Math.cos(Math.PI / 8);
    for (let k = 0; k < 8; k++) { const q = new Part(), a = (k / 8) * Math.PI * 2, o: Win = { x: 0, w: ow, lo: sill, hi: head, arch: true }; q.wall(ZINC, -side / 2, side / 2, y0, y1, [o], 0, 0.14); q.flat('sky#394247', -ow / 2, ow / 2, sill, head, -0.13); q.box(ZINC, -side / 2, side / 2, y0, y0 + 0.14, 0, 0.09); q.box(ZINC, -side / 2 - 0.05, -side / 2 + 0.07, y0, y1, 0, 0.05); t.add(q, Math.sin(a) * d, 0, Math.cos(a) * d, a); }
    const E = (R1: number, y: number): Pt2 => [R1, y]; t.lathe(ZINC, [E(r, y1 - 0.12), E(r + 0.28, y1 + 0.02), E(r + 0.34, y1 + 0.12), E(r + 0.05, y1 + 0.24)], 0, 0, 8, Math.PI / 8, Math.PI * 2 + Math.PI / 8);
    for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * Math.PI * 2, [u, v] = [Math.sin(a), Math.cos(a)]; t.limb(ZINC, [u * (r + 0.2), y1 + 0.05, v * (r + 0.2)], [u * (r + spout), y1 - 0.06, v * (r + spout)], 0.075, 0.045, 5); t.ball(ZINC, [u * (r + spout), y1 - 0.02, v * (r + spout)], 0.075, 5); }
  };
  eight(1.52, 28.1, 30.2, 0.56, 28.5, 29.85, 0.75);
  zinc([[1.5, 30.38], [1.86, 30.75], [2.02, 31.25], [1.93, 31.8], [1.6, 32.3], [1.22, 32.62], [1.02, 32.95], [0.98, 33.15]], 22);
  eight(0.9, 33.1, 34.4, 0.3, 33.4, 34.15, 0.5);
  zinc([[0.86, 34.55], [1.08, 34.8], [1.1, 35.1], [0.86, 35.45], [0.5, 35.66], [0.32, 35.85], [0.13, 37.1], [0.03, 37.55]], 14);
  t.ball(ZINC, [0, 37.65, 0], 0.17, 8); t.limb('iron#3a3d3e', [0, 37.6, 0], [0, 38.9, 0], 0.03, 0.02, 5); t.detail(0.12, () => { t.arc('iron#3a3d3e', 0, 38.35, 0.2, 0.27, -0.02, 0.02, 0.4, Math.PI * 1.7, 9); t.limb('iron#3a3d3e', [-0.35, 38.3, 0], [0.42, 38.42, 0], 0.03, 0.03, 4); });
  p.add(t, cx, 0, cz);
};
/** the front between the towers, about its middle */
export const hofFront: Draw = (p, at) => {
  const C = 6.62, [L, R0] = [-0.35, 13.65];
  tower(-2.2, -2.7, -1)(p, at); tower(15.55, -2.7, 1)(p, at);
  // below: two piers and a flat arch over the whole width, a ledge that swings up in the middle
  const [half, spring, top, z] = [4.75, 8.15, 10.95, 0.18];
  for (const [a, b] of [[L, C - half], [C + half, R0]]) { p.wall(HOF, a, b, 0, 11.85, [], z); p.box('#b3b0aa', a, b, 0, 0.55, z, z + 0.05); p.detail(0.1, () => { for (let y = 1.29; y < 11.6; y += 0.72) p.box(LINE, a, b, y, y + 0.05, z, z + 0.004); }); }
  const n = 28, rim = (i: number, d = 0): Pt => { const a = Math.PI * (1 - i / n), e = 0.78, c = Math.cos(a), v = Math.sin(a); return [C + (half + d) * Math.sign(c) * Math.abs(c) ** e, spring + (top - spring + d) * Math.max(0, v) ** e]; };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d, e, f] = [rim(i), rim(i + 1), rim(i, 0.12), rim(i + 1, 0.12), rim(i, 0.3), rim(i + 1, 0.3)];
    p.quad(HOF, [a[0], a[1], z], [b[0], b[1], z], [b[0], 11.85, z], [a[0], 11.85, z]); p.quad(HOF, [a[0], a[1], -0.5], [b[0], b[1], -0.5], [b[0], b[1], z], [a[0], a[1], z], 0.75);
    p.quad('metal#2e2b2b', [a[0], a[1], z + 0.07], [b[0], b[1], z + 0.07], [d[0], d[1], z + 0.07], [c[0], c[1], z + 0.07]); p.quad('metal#2e2b2b', [c[0], c[1], z + 0.07], [d[0], d[1], z + 0.07], [d[0], d[1], z], [c[0], c[1], z]);
    p.quad(HOFT, [c[0], c[1], z + 0.03], [d[0], d[1], z + 0.03], [f[0], f[1], z + 0.03], [e[0], e[1], z + 0.03]);
  }
  for (const s of [-1, 1]) { const x = C + s * half; p.quad(HOF, ...((s < 0 ? [[x, 0, z], [x, 0, -0.5], [x, spring, -0.5], [x, spring, z]] : [[x, 0, -0.5], [x, 0, z], [x, spring, z], [x, spring, -0.5]]) as [V3, V3, V3, V3]), 0.75); p.box('metal#2e2b2b', x - (s > 0 ? 0 : 0.12), x + (s > 0 ? 0.12 : 0), 0, spring, z, z + 0.07); }
  // the great window: rooms behind glass over a red beam, two steel posts, doors far back in the middle
  const red = 'sash#5c3128';
  for (let i = 0; i < n; i++) { const [a, b] = [rim(i), rim(i + 1)]; p.quad(GLASS, [a[0], spring, -0.42], [b[0], spring, -0.42], [b[0], b[1], -0.42], [a[0], a[1], -0.42]); p.quad(red, [a[0], a[1] - 0.1, -0.34], [b[0], b[1] - 0.1, -0.34], [b[0], b[1], -0.34], [a[0], a[1], -0.34]); }
  for (const u of [-1.42, 1.42]) { p.box(red, C + u - 0.07, C + u + 0.07, spring, 10.75, -0.42, -0.3); p.box(STEEL, C + u - 0.17, C + u + 0.17, 0, 7.75, -0.45, -0.18, true); }
  p.box(red, C - half, C + half, 7.72, spring + 0.12, -0.45, -0.22, true); p.box(STEEL, C - half, C + half, 7.98, 8.06, -0.22, -0.18);
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [C - half, C - 1.59] : [C + 1.59, C + half]; p.shop('restaurant', a, b, 0.45, 7.72, -0.42, { frame: 'sash#5c3128', unit: [C - half, C + half], floor: 0 }); for (const v of [2.55, 5.2]) p.box(red, a, b, v - 0.05, v + 0.05, -0.42, -0.35); p.box(STEEL, a, b, 0, 0.45, -0.5, -0.3); }
  p.shop('restaurant', C - 1.25, C + 1.25, 0.05, 2.75, -0.9, { frame: 'sash#3b4144', unit: [C - half, C + half], door: true }); p.shop('restaurant', C - 1.25, C + 1.25, 2.85, 7.72, -0.9, { frame: 'sash#3b4144', unit: [C - half, C + half], floor: 0 }); p.box(STEEL, C - 1.25, C + 1.25, 2.68, 2.92, -0.95, -0.84); p.box(STEEL, C - 1.25, C + 1.25, 7.6, 8.15, -0.95, -0.84); p.box('metal#33373a', C - 1.25, C + 1.25, 3.5, 4.55, -0.6, -0.42, true); p.text('#e4e2dc', 'LUGECK', C, 3.78, 0.5, -0.42, 0.05);
  for (const s of [-1, 1]) p.quad(STEEL, ...((s < 0 ? [[C - 1.25, 0, -0.45], [C - 1.25, 0, -0.9], [C - 1.25, 7.72, -0.9], [C - 1.25, 7.72, -0.45]] : [[C + 1.25, 0, -0.9], [C + 1.25, 0, -0.45], [C + 1.25, 7.72, -0.45], [C + 1.25, 7.72, -0.9]]) as [V3, V3, V3, V3]), 0.7);
  p.box('#8b8882', C - half, C + half, 0, 0.1, -0.9, z, true);
  const ledge: Pt[] = [[L, 11.85], [C - 1.75, 11.85], [C - 1.5, 11.92], [C - 1.3, 12.12], [C - 1.1, 12.3], [C - 0.8, 12.38], [C + 0.8, 12.38], [C + 1.1, 12.3], [C + 1.3, 12.12], [C + 1.5, 11.92], [C + 1.75, 11.85], [R0, 11.85]];
  p.wall(HOF, C - 1.5, C + 1.5, 11.8, 12.4, [], z); coping(p, HOFT, ledge, 0.12, 0, z + 0.2); coping(p, HOFT, ledge, 0.14, 0, z + 0.42, 0.12);
  p.text('metal#33373a', 'Wüstenrot', C, 11.4, 0.4, z, 0.05);
  // stone posts with balls, a rail of wrought iron between them that rises in the middle
  for (const s of [-1, 1]) { const x = C + s * 5.55; p.box(HOFT, x - 0.42, x + 0.42, 12.1, 13.05, 0, 0.62, true); p.box(HOFT, x - 0.5, x + 0.5, 13.05, 13.2, 0, 0.7, true); p.lathe(HOFT, [[0.16, 13.2], [0.13, 13.3], [0.24, 13.4]], x, 0.32, 9); p.ball(HOFT, [x, 13.78, 0.32], 0.43, 14); }
  const iron = 'iron#2b2c2d', rail = (x: number): number => { const t = Math.abs(x - C); return t < 1.1 ? 13.55 : t < 1.9 ? 13.55 - 0.45 * (0.5 - 0.5 * Math.cos(((t - 1.1) / 0.8) * Math.PI)) : 13.1; }, foot = (x: number): number => (Math.abs(x - C) < 1.4 ? 12.66 : 12.16);
  p.detail(0.14, () => {
    for (let i = 0; i < 44; i++) { const [a, b] = [C - 5.1 + i * 0.2318, C - 5.1 + (i + 1) * 0.2318]; p.limb(iron, [a, rail(a), 0.5], [b, rail(b), 0.5], 0.026, 0.026, 4); if (i % 2 === 0) p.limb(iron, [a, foot(a), 0.5], [a, rail(a), 0.5], 0.014, 0.014, 4); }
    p.limb(iron, [C - 5.1, 12.24, 0.5], [C - 1.45, 12.24, 0.5], 0.016, 0.016, 4); p.limb(iron, [C + 1.45, 12.24, 0.5], [C + 5.1, 12.24, 0.5], 0.016, 0.016, 4);
    for (let i = 0; i < 10; i++) { const x = C - 4.6 + i * 1.022, r = rail(x), f = foot(x), y = (r + f) / 2, k = Math.min(0.3, (r - f) * 0.34); for (const s of [-1, 1]) { p.arc(iron, x + s * 0.22, y + 0.06, k * 0.88, k, 0.48, 0.52, 0, Math.PI * 1.6, 9); p.arc(iron, x + s * 0.22, y + 0.02, k * 0.36, k * 0.48, 0.48, 0.52, 0, Math.PI * 2, 7); } }
  });
  // three storeys with two wide windows each
  const X = [C - 3.05, C + 3.05], w = 2.1, wins = (lo: number, hi: number): Win[] => X.map((x) => ({ x, w, lo, hi }));
  const S: Array<[number, number, number, number, number]> = [[12, 12.2, 15.1, 15.9, 0], [15.9, 16.8, 19.0, 19.9, 0.3], [19.9, 20.45, 22.25, 24.3, 0.3]];
  for (const [y0, lo, hi, y1, rise] of S) {
    p.wall(HOF, L, R0, y0, y1, wins(lo, hi), 0, 0.3); joints(p, LINE, L, R0, y0, y1, 0.42, X.map((x) => ({ x, w: 3.5, lo: y0, hi: y1 })).concat([{ x: C, w: 1.7, lo: y0, hi: y1 }]), 40);
    for (const x of X) {
      if (rise) flatArch(p, HOF, x, w, hi, rise, -0.3, 0);
      p.pane({ x, w, lo, hi }, -0.24, WOOD, 0, 0, 0.09, PANE);
      for (const u of [-0.36, 0.36]) p.box(WOOD, x + u - 0.06, x + u + 0.06, lo, hi, -0.24, -0.13); for (const u of [-w / 2 + 0.05, w / 2 - 0.05]) p.box(WOOD, x + u - 0.05, x + u + 0.05, lo, hi - rise * 0.7, -0.24, -0.14); for (const v of [lo + 0.06, hi - 0.62]) p.box(WOOD, x - w / 2, x + w / 2, v - 0.06, v + 0.06, -0.24, -0.12);
      if (rise) for (let i = 0; i < 8; i++) { const f = (k: number): Pt => { const t = -1 + k / 4; return [x + (t * w) / 2, hi - rise * t * t]; }, [a, b] = [f(i), f(i + 1)]; p.quad(WOOD, [a[0], a[1] - 0.1, -0.14], [b[0], b[1] - 0.1, -0.14], [b[0], b[1], -0.14], [a[0], a[1], -0.14]); }
      else p.box(WOOD, x - w / 2, x + w / 2, hi - 0.09, hi, -0.24, -0.14);
      for (const s of [-1, 1]) p.box(HOFT, x + s * (w / 2 + 0.07) - 0.07, x + s * (w / 2 + 0.07) + 0.07, lo, hi - rise * 0.9, 0, 0.06);
    }
  }
  for (const x of X) {
    // carved field between the first two, with a shell and garlands
    p.box(HOFT, x - 1.35, x + 1.35, 16.62, 16.78, 0, 0.26, true); p.box(HOFT, x - 1.2, x + 1.2, 15.3, 15.42, 0, 0.12); shield(p, HOFT, x, 15.98, 0.03, 1.5, 0.78); for (const s of [-1, 1]) garland(p, HOFT, [[x + s * 0.7, 16.2], [x + s * 1.1, 16.45], [x + s * 1.16, 15.95], [x + s * 1.05, 15.5]], 0.28, 0.03);
    // swung hood on two scrolled consoles, drops of leaves below them
    const o = bow(x, 1.85, 19.45, 0.72); coping(p, HOFT, o, 0.16, 0, 0.26); coping(p, HOFT, o, 0.14, 0, 0.46, 0.16);
    shield(p, HOFT, x, 19.55, 0.04, 1.35, 0.62);
    for (const s of [-1, 1]) { const u = x + s * 1.42; p.box(HOFT, u - 0.17, u + 0.17, 19.05, 19.47, 0, 0.3, true); p.curve(() => { p.ball(HOFT, [u, 18.98, 0.12], [0.17, 0.24, 0.15], 7); p.ball(HOFT, [u, 18.5, 0.05], [0.09, 0.3, 0.07], 6); p.ball(HOFT, [u, 17.95, 0.04], [0.06, 0.28, 0.05], 6); }); p.box(HOFT, u - 0.16, u + 0.16, 16.95, 18.9, 0, 0.03); }
    // wreath of tendrils over the third
    p.box(HOFT, x - 1.4, x + 1.4, 20.28, 20.42, 0, 0.16, true); tendril(p, HOFT, x - 1.6, x + 1.6, 23.05, 0.62, 0.03); shield(p, HOFT, x, 22.72, 0.05, 0.9, 0.6);
    for (const s of [-1, 1]) garland(p, HOFT, [[x + s * 0.95, 22.75], [x + s * 1.45, 22.6], [x + s * 1.36, 21.9], [x + s * 1.44, 21.3], [x + s * 1.38, 20.8]], 0.3, 0.03);
  }
  // great cornice on blocks, two consoles under its ends, green masks upon it
  p.box(HOFT, L, R0, 23.5, 23.62, 0, 0.1, true); p.box(HOFT, L, R0, 24.02, 24.32, 0, 0.12); for (let u = L + 0.35; u < R0 - 0.2; u += 0.62) p.box(HOFT, u, u + 0.34, 24.04, 24.32, 0.12, 0.5, true);
  p.run([[L, 0], [R0, 0]], [[0, 24.32], [0.6, 24.32], [0.6, 24.55], [0.72, 24.62], [0.78, 24.82], [-0.3, 24.98]], [HOFT, HOFT, HOFT, HOFT, ZINC]);
  for (const s of [-1, 1]) { const x = C + s * 5.45; p.box(HOFT, x - 0.24, x + 0.24, 23.45, 24.02, 0, 0.42, true); p.curve(() => { for (const u of [-0.16, 0.16]) p.ball(HOFT, [x + u, 23.72, 0.42], [0.13, 0.17, 0.12], 7); p.ball(HOFT, [x, 23.35, 0.16], [0.2, 0.3, 0.16], 7); p.ball(HOFT, [x, 22.75, 0.06], [0.13, 0.34, 0.09], 6); p.ball(HOFT, [x, 22.1, 0.05], [0.09, 0.34, 0.07], 6); p.ball(HOFT, [x, 21.5, 0.04], [0.05, 0.3, 0.05], 6); }); mask(p, GREEN, x, 25.38, 0.42, 0.86); p.curve(() => { for (const u of [-1, 1]) p.ball(GREEN, [x + u * 0.42, 25.3, 0.4], [0.2, 0.36, 0.2], 7); p.ball(GREEN, [x, 25.32, 0.2], [0.42, 0.46, 0.25], 8); }); }
  niche(p, C); gable(p, C, 24.95); hofRoofs(p, C);
};
/** tablet, console, emperor under a green canopy with a gilt crown, shield above */
const niche = (p: Part, x: number): void => {
  p.box(HOFT, x - 0.62, x + 0.62, 13.75, 15.2, 0, 0.08); p.box('#cfc6b4', x - 0.52, x + 0.52, 13.85, 15.1, 0.08, 0.09); for (const s of [-1, 1]) garland(p, HOFT, [[x + s * 0.12, 15.5], [x + s * 0.6, 15.38], [x + s * 0.8, 14.95], [x + s * 0.68, 14.4], [x + s * 0.76, 13.95], [x + s * 0.56, 13.62], [x + s * 0.2, 13.55]], 0.26, 0.05); shield(p, HOFT, x, 15.52, 0.06, 0.7, 0.5);
  p.lathe(SAND, [[0.1, 16.0], [0.26, 16.12], [0.3, 16.3], [0.46, 16.5], [0.62, 16.62], [0.62, 16.72], [0.72, 16.8], [0.72, 16.98], [0, 17.0]], x, 0.12, 16, -Math.PI / 2, Math.PI / 2); p.curve(() => { for (const s of [-1, 0, 1]) p.ball(SAND, [x + s * 0.3, 16.35, 0.42 - Math.abs(s) * 0.12], [0.14, 0.2, 0.12], 7); });
  p.arc('#c9c5bd', x, 19.3, 0, 0.62, 0, 0.02, 0, Math.PI, 12); p.flat('#c9c5bd', x - 0.62, x + 0.62, 17.0, 19.3, 0.02);
  sitting(p, 'duke', SAND, x, 17.0, 0.34, 1.36);
  // canopy: a bell of bronze over a gilt fringe, leaves at its sides
  p.lathe(GREEN, [[0.92, 19.95], [0.96, 20.1], [0.8, 20.4], [0.62, 20.62], [0.55, 20.85], [0.3, 21.02], [0.0, 21.06]], x, 0.16, 18, -Math.PI / 2, Math.PI / 2);
  p.detail(0.2, () => { for (let k = 0; k < 13; k++) { const a = -1.5 + k * 0.25, [u, v] = [x + Math.sin(a) * 0.93, 0.16 + Math.cos(a) * 0.93]; p.ball('metal#c49a3a', [u, 19.86, v], [0.1, 0.16, 0.07], 6); } });
  for (const s of [-1, 1]) { garland(p, GREEN, [[x + s * 0.1, 21.05], [x + s * 0.55, 20.8], [x + s * 0.92, 20.3], [x + s * 1.06, 19.75], [x + s * 0.92, 19.2]], 0.46, 0.34, 0.15); p.curve(() => { p.ball(GREEN, [x + s * 0.96, 19.95, 0.16], [0.17, 0.42, 0.18], 7); p.ball(GREEN, [x + s * 0.7, 20.62, 0.14], [0.24, 0.24, 0.2], 7); }); }
  p.lathe('metal#c49a3a', [[0.3, 21.05], [0.36, 21.12], [0.32, 21.22], [0.44, 21.5], [0.4, 21.52], [0.2, 21.62], [0, 21.7]], x, 0.2, 10); p.detail(0.12, () => { for (let k = 0; k < 7; k++) { const a = -1.5 + k * 0.5; p.ball('metal#c49a3a', [x + Math.sin(a) * 0.43, 21.58, 0.2 + Math.cos(a) * 0.43], 0.075, 5); } p.ball('metal#c49a3a', [x, 21.78, 0.2], 0.1, 6); });
  shield(p, SAND, x, 22.95, 0.06, 1.45, 1.9); p.curve(() => { p.ball('#a08078', [x, 22.85, 0.12], [0.36, 0.5, 0.2], 12); }); for (const s of [-1, 1]) garland(p, SAND, [[x, 23.95], [x + s * 0.5, 23.75], [x + s * 0.68, 23.3], [x + s * 0.55, 22.8], [x + s * 0.4, 22.35], [x + s * 0.12, 22.05]], 0.34, 0.1);
};
/** gable before the roof with its arched window */
const gable = (p: Part, x: number, y: number): void => {
  const z = -0.2, H = 3.35, side: Pt[] = [[H, 28.3], [2.72, 28.34], [2.35, 28.46], [2.05, 28.72], [1.72, 29.04], [1.25, 29.34], [0.65, 29.55], [0, 29.62]], pts: Pt[] = [...side.map(([u, v]): Pt => [x - u, v]), ...[...side].reverse().slice(1).map(([u, v]): Pt => [x + u, v])];
  const o: Win = { x, w: 2.0, lo: y + 0.05, hi: 27.35, arch: true };
  p.wall(HOF, x - H, x + H, y - 0.2, 28.0, [o], z, 0.35); for (let i = 0; i + 1 < pts.length; i++) p.quad(HOF, [pts[i][0], 28.0, z], [pts[i + 1][0], 28.0, z], [pts[i + 1][0], pts[i + 1][1], z], [pts[i][0], pts[i][1], z]);
  p.pane(o, z - 0.26, WOOD, 3, 2, 0.1, PANE); p.arc(HOFT, x, 26.35, 1.0, 1.2, z, z + 0.1, 0, Math.PI, 18); for (const s of [-1, 1]) p.box(HOFT, x + s * 1.1 - 0.1, x + s * 1.1 + 0.1, y, 26.35, z, z + 0.1);
  coping(p, HOFT, pts, 0.14, -2.6, z + 0.22); coping(p, HOFT, pts, 0.13, -2.6, z + 0.42, 0.14); coping(p, ZINC, pts, 0.03, -3.2, z + 0.44, 0.27);
  for (const s of [-1, 1]) {
    const u = x + s * H, back = -2.6; p.quad(HOF, ...((s < 0 ? [[u, y - 0.2, back], [u, y - 0.2, z], [u, 28.3, z], [u, 28.3, back]] : [[u, y - 0.2, z], [u, y - 0.2, back], [u, 28.3, back], [u, 28.3, z]]) as [V3, V3, V3, V3]), 0.9);
    const v = x + s * 2.98; p.box(HOFT, v - 0.27, v + 0.27, y, 28.2, z, z + 0.14); p.box(HOFT, v - 0.34, v + 0.34, 27.75, 28.3, z, z + 0.26, true); p.curve(() => { p.ball(HOFT, [v, 27.7, z + 0.2], [0.2, 0.24, 0.12], 7); p.ball(HOFT, [v, 27.2, z + 0.15], [0.1, 0.4, 0.07], 6); });
    // shell over a field of leaves
    const c = x + s * 2.05; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.06 + (k * 0.88) / 6); p.limb(HOFT, [c, 26.5, z + 0.05], [c + Math.cos(a) * 0.52, 26.5 + Math.sin(a) * 0.6, z + 0.09], 0.05, 0.1, 5); } p.box(HOFT, c - 0.55, c + 0.55, 26.36, 26.48, z, z + 0.12, true);
    garland(p, HOFT, [[c, 26.3], [c - s * 0.1, 25.7], [c + s * 0.08, 25.15]], 0.42, z + 0.03); garland(p, HOFT, [[x + s * 1.7, 27.05], [x + s * 1.3, 27.55], [x + s * 0.75, 27.85], [x + s * 0.2, 27.75]], 0.36, z + 0.05);
    p.lathe(GREEN, [[0.3, 28.58], [0.44, 28.72], [0.46, 28.9], [0.34, 29.05], [0.2, 29.1], [0.26, 29.18], [0, 29.26]], v, z - 0.1, 12);
  }
  p.curve(() => { p.ball(HOFT, [x, 28.6, z + 0.04], [0.68, 0.46, 0.14], 14); p.ball('#d5c8a4', [x, 28.6, z + 0.14], [0.5, 0.32, 0.07], 12); p.ball(HOFT, [x, 27.92, z + 0.2], [0.24, 0.24, 0.16], 8); });
  for (const s of [-1, 1]) garland(p, HOFT, [[x + s * 0.1, 29.05], [x + s * 0.55, 28.9], [x + s * 0.75, 28.5], [x + s * 0.55, 28.15]], 0.24, z + 0.03);
  p.text('metal#b08c42', '1897', x, 28.5, 0.2, z + 0.2, 0.02);
  p.lathe(GREEN, [[0.3, 29.88], [0.5, 29.95], [0.62, 30.2], [0.52, 30.55], [0.3, 30.78], [0.34, 30.85], [0.12, 30.95], [0.1, 31.1], [0, 31.18]], x, z - 0.15, 14); p.curve(() => { for (const s of [-1, 1]) p.ball(GREEN, [x + s * 0.56, 30.2, z - 0.1], [0.2, 0.32, 0.2], 7); });
};
/** the steep roof over the front, mansards along both streets and the flat top behind them, after the surveyed roof */
const hofRoofs = (p: Part, x: number): void => {
  const top = 37.2, zr = -6.3, a: V3 = [x - 6.4, 24.9, -0.25], b: V3 = [x + 6.4, 24.9, -0.25], c: V3 = [x + 7.0, 29.7, -12.6], d: V3 = [x - 7.2, 29.7, -12.6], e: V3 = [x - 2.15, top, zr], f: V3 = [x + 2.65, top, zr];
  p.quad(SLATE, a, b, f, e); p.quad(SLATE, c, d, e, f); p.quad(SLATE, d, a, e, e); p.quad(SLATE, b, c, f, f);
  p.quad(SLATE, [x - 7.2, 24.9, -4], [a[0], 24.9, a[2]], a, d); p.quad(SLATE, b, [x + 7.0, 24.9, -4], c, c);
  for (const [u, v] of [[a, e], [b, f], [e, f], [c, f], [d, e]]) p.limb(ZINC, u, v, 0.09, 0.09, 5);
  for (const g of [e, f]) { p.lathe(GREEN, [[0.2, top], [0.14, top + 0.15], [0.12, top + 0.5], [0.3, top + 0.72], [0.34, top + 0.9], [0.16, top + 1.02], [0.2, top + 1.12], [0.05, top + 1.35], [0, top + 1.45]], g[0], g[2], 9); }
};
/** slate slopes of the two long sides and the flat roof between them, where the roof of the city's model gives way to that of the front; places as seen from the front */
export const hofBack: Draw = (p) => {
  const [L0, L1, R0, R1, F, B] = [-8.55, -5.5, 18.05, 15.02, -5.6, -29.25];
  p.quad(SLATE, [R0, 25.15, F - 2], [R0, 25.15, B], [R1, 30.32, B], [R1, 30.32, F]); p.quad(SLATE, [L0, 25.5, B], [L0, 25.5, F], [L1, 28.6, F - 1.5], [L1, 28.6, B]);
  p.quad(ZINC, [L1, 28.6, B], [L1, 28.6, F - 1.5], [L1, 30.32, F - 1.5], [L1, 30.32, B]); p.quad(ZINC, [L1, 30.32, F - 1.5], [R1, 30.32, F], [R1, 30.32, B], [L1, 30.32, B]);
  p.quad(HOF, [R0, 24.4, B], [L0, 24.4, B], [L1, 28.6, B], [R1, 30.32, B]); p.tri(HOF, [L1, 28.6, B], [L1, 30.32, B], [R1, 30.32, B]);
  p.limb(ZINC, [R1, 30.34, F], [R1, 30.34, B], 0.09, 0.09, 5); p.limb(ZINC, [L1, 28.62, F - 1.5], [L1, 28.62, B], 0.07, 0.07, 5);
};
export { chance, GLASS, PANE };

// ---------------------------------------------------------------- Lugeck 6
const INK = 'metal#26282a';
/** wall of a ground floor under flat arches: [middle, width, top], with a moulding round each and a ledge where the arches start; the holes stay open */
export const flatArcade = (from: number, to: number, top: number, holes: Array<[number, number, number]>, spring: number, m: Mat, trim: Mat): Draw => (p) => {
  const wins = holes.map(([x, w, hi]): Win => ({ x, w, lo: 0, hi })), rise = 0.32;
  p.wall(m, from, to, 0, top, wins, 0, 0.36);
  for (const [x, w, hi] of holes) {
    flatArch(p, m, x, w, hi, rise, -0.36, 0, 7);
    const line = (grow: number): Pt[] => Array.from({ length: 15 }, (_, i): Pt => { const t = i / 7 - 1; return [x + t * (w / 2 + grow), hi + grow - rise * t * t]; });
    coping(p, trim, line(0.05), 0.1, 0, 0.06); coping(p, trim, line(0.16), 0.07, 0, 0.12);
  }
  const cuts = [...holes.map(([x, w]): Pt => [x - w / 2, x + w / 2]), [to, to] as Pt]; let s = from;
  for (const [a, b] of cuts) { if (a - s > 0.05) { p.box(m, s, a, 0, 0.62, 0, 0.06); p.box(trim, s, a, spring, spring + 0.09, 0, 0.07, true); p.box(trim, s, a, spring + 0.09, spring + 0.16, 0, 0.12, true); } s = b; }
};
/** glass of a restaurant in thin black frames: [middle, width, top], whether there is a door */
export const taverns = (list: Array<[number, number, number, boolean]>, unit: Pt, seed: number): Draw => (p) => list.forEach(([x, w, hi, door]) => {
  const [a, b, z, mid] = [x - w / 2, x + w / 2, -0.3, 3.35], cuts = door ? [a, x - 0.62, x + 0.62, b] : [a, x, b];
  for (let k = 0; k + 1 < cuts.length; k++) p.shop('restaurant', cuts[k], cuts[k + 1], 0.06, mid, z, { frame: 'sash#26282a', unit, door: door && k === 1, seed });
  p.shop('restaurant', a, b, mid, hi, z, { frame: 'sash#26282a', unit, seed });
  p.box('#77736c', a, b, 0, 0.06, z - 0.1, 0.03, true);
  for (const u of [a + 0.05, ...cuts.slice(1, -1), b - 0.05]) p.box(INK, u - 0.05, u + 0.05, 0, u > a + 0.06 && u < b - 0.06 ? mid : hi - 0.3, z, z + 0.08);
  p.box(INK, a, b, mid - 0.06, mid + 0.06, z, z + 0.08, true); if (!door) p.box(INK, a, b, 0.06, 0.34, z, z + 0.06, true);
});
/** passage through a house under a barrel of plaster, with light from the court at its end */
export const passage = (x: number, w: number, hi: number, deep: number, m: Mat): Draw => (p) => {
  const [a, b, y] = [x - w / 2, x + w / 2, hi - 0.32], n = 8, top = (t: number): number => y + 0.32 * (1 - t * t);
  for (let k = 0; k < 3; k++) {
    const [z0, z1, l] = [-0.36 - (k * deep) / 3, -0.36 - ((k + 1) * deep) / 3, 0.86 - k * 0.16];
    p.quad(m, [a, 0, z0], [a, 0, z1], [a, y, z1], [a, y, z0], l); p.quad(m, [b, 0, z1], [b, 0, z0], [b, y, z0], [b, y, z1], l * 0.92); p.quad('#7d7a74', [a, 0.02, z0], [b, 0.02, z0], [b, 0.02, z1], [a, 0.02, z1], l);
    for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1]; p.quad(m, [x + (s * w) / 2, top(s), z1], [x + (t * w) / 2, top(t), z1], [x + (t * w) / 2, top(t), z0], [x + (s * w) / 2, top(s), z0], l * 0.8); }
    p.box(m, a, a + 0.12, 0, y, z1, z1 + 0.35); p.box(m, b - 0.12, b, 0, y, z1, z1 + 0.35);
  }
  const e = -0.3 - deep; p.flat('#9c9a94', a, b, 0, hi, e, 0.9); p.pane({ x, w: w - 0.5, lo: 0.05, hi: hi - 0.5 }, e + 0.05, INK, 2, 3, 0.09, '#9fb0b4');
  p.ball('glow#f2dcae', [x, hi - 0.75, -2.4], 0.16, 7); p.limb(INK, [x, hi - 0.6, -2.4], [x, hi - 0.05, -2.4], 0.012, 0.012, 4);
};
/** panels under the first windows, two rows of ornament, round and square holes to the loft */
export const dress6 = (long: number, axes: number[], m: Mat, dark: Mat): Draw => (p) => {
  p.detail(0.07, () => { for (let u = 0.5, k = 0; u < long - 0.3; u += 0.36, k++) { p.box(m, u - 0.12, u + 0.12, 5.16, 5.36, 0, 0.05); if (k % 2) p.box(m, u - 0.05, u + 0.05, 5.2, 5.32, 0.05, 0.08); } });
  axes.forEach((x, i) => { const y = 20.03; if (i % 4 === 0 || i === 3) p.box('#2a2c2d', x - 0.17, x + 0.17, y - 0.13, y + 0.13, 0, 0.012); else p.arc('#2a2c2d', x, y, 0, 0.17, 0, 0.012, 0, Math.PI * 2, 10); p.arc(m, x, y, 0.2, 0.27, 0, 0.05, 0, Math.PI * 2, 12); });
  p.detail(0.09, () => { for (let u = 0.55; u < long - 0.4; u += 0.42) { if (axes.some((x) => Math.abs(x - u) < 0.42)) continue; p.arc(m, u, 20.03, 0.09, 0.145, 0, 0.035, 0, Math.PI * 2, 8); p.box(m, u + 0.18, u + 0.24, 19.9, 20.16, 0, 0.03); } });
  for (const y of [19.78, 20.26]) p.box(m, 0, long, y, y + 0.06, 0, 0.08, true);
  void dark;
};
/** menu cases and lamps beside doors: [x, y, width, height] */
export const cases = (list: Array<[number, number, number, number]>, m: Mat, paper: Mat): Draw => (p) => { for (const [x, y, w, h] of list) { p.box(m, x - w / 2, x + w / 2, y, y + h, 0, 0.08); p.flat(paper, x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.06, y + h - 0.06, 0.084); } };

// ---------------------------------------------------------------- Lugeck 5
/** rings in a row on a band between two ledges on brackets */
export const ringBand = (from: number, to: number, y: number, m: Mat, axes: number[]): Draw => (p) => {
  p.box(m, from, to, y - 0.36, y - 0.26, 0, 0.12, true); p.box(m, from, to, y + 0.46, y + 0.6, 0, 0.3, true); p.box(m, from, to, y + 0.36, y + 0.46, 0, 0.16, true);
  for (let u = from + 0.3; u < to; u += 0.62) p.box(m, u - 0.08, u + 0.08, y + 0.22, y + 0.46, 0, 0.24);
  for (const x of axes) p.detail(0.08, () => { for (let k = -2; k <= 2; k++) { p.arc(m, x + k * 0.27, y, 0.08, 0.14, 0, 0.05, 0, Math.PI * 2, 9); } p.box(m, x - 0.78, x + 0.78, y - 0.24, y - 0.2, 0, 0.05); p.box(m, x - 0.78, x + 0.78, y + 0.2, y + 0.24, 0, 0.05); });
};
/** round arch of rough stone with the innkeeper over the name board, below it window and door of the tavern */
export const figlArch: Draw = (p, { x0: x }) => {
  const r = 1.12, spring = 3.05, stone = '#a09789', z = -0.42, green = '#1f3b30';
  for (let i = 0; i < 11; i++) { const [a, b] = [Math.PI * (i / 11) + 0.012, Math.PI * ((i + 1) / 11) - 0.012]; p.arc(stone, x, spring, r, r + 0.36 + (i % 2) * 0.05, -0.1, 0.08 + chance(i) * 0.03, a, b, 3); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const w = 0.36 + (k % 2) * 0.08, [u, v] = s > 0 ? [r, r + w] : [-r - w, -r]; p.box(stone, x + u, x + v, k * 0.61, (k + 1) * 0.61 - 0.025, -0.1, 0.08 + chance(k, s + 4) * 0.03); }
  // jambs and vault behind the stones, so that no light comes through their joints
  p.arc('#4b423e', x, spring, r + 0.005, r + 0.24, z - 0.02, -0.005, 0, Math.PI, 16); for (const k of [-1, 1]) p.box('#4b423e', x + (k > 0 ? r + 0.005 : -r - 0.24), x + (k > 0 ? r + 0.24 : -r - 0.005), 0, spring, z - 0.02, -0.005);
  p.arc('#2b2724', x, spring, 0, r + 0.1, z - 0.02, z, 0, Math.PI, 16);
  // cream board of the lunette, cut round at the top, and the name on a green ribbon with folded ends
  p.arc('#d8d1bf', x, spring - 0.12, 0, r * 0.93, z, z + 0.05, 0.12, Math.PI - 0.12, 14); p.box(green, x - r, x + r, 2.7, 2.86, z, -0.1, true);
  for (let i = 0; i < 8; i++) { const [u, v] = [-1 + i / 4, -1 + (i + 1) / 4], at = (t: number): number => 2.8 + 0.05 * (1 - t * t); p.quad(green, [x + u * 0.98, at(u), -0.05], [x + v * 0.98, at(v), -0.05], [x + v * 0.98, at(v) + 0.29, -0.05], [x + u * 0.98, at(u) + 0.29, -0.05]); p.quad('#2c5042', [x + u * 0.98, at(u) + 0.29, -0.05], [x + v * 0.98, at(v) + 0.29, -0.05], [x + v * 0.98, at(v) + 0.29, -0.16], [x + u * 0.98, at(u) + 0.29, -0.16]); }
  for (const s of [-1, 1]) p.box('#173026', x + (s > 0 ? 0.92 : -r), x + (s > 0 ? r : -0.92), 2.86, 3.13, -0.2, -0.09); p.text('#e9e2cc', 'ZUM FIGLM\u00dcLLER', x, 2.9, 0.2, -0.045, 0.012);
  p.shop('restaurant', x - r, x - 0.1, 0.95, 2.72, -0.2, { frame: 'sash#3d2c20', unit: [x - r, x + r], seed: 0.62 }); p.shop('restaurant', x - 0.05, x + r, 0.05, 2.72, -0.2, { frame: 'sash#3d2c20', unit: [x - r, x + r], door: true, seed: 0.62 });
  p.box('sash#3d2c20', x - r, x - 0.1, 0, 0.95, -0.24, -0.1, true); p.box('sash#3d2c20', x - 0.12, x - 0.03, 0, 2.72, -0.22, -0.1);
  // a stout man with hat and glass leans out of a green window, beside him grapes, leaves and the roast on small shelves
  for (const [u, v, h, t] of [[-0.43, 0.43, 3.14, 3.2], [-0.4, 0.4, 3.78, 3.84], [-0.41, -0.35, 3.2, 3.78], [0.35, 0.41, 3.2, 3.78]] as Array<[number, number, number, number]>) p.box('sash#2f6a3c', x + u, x + v, h, t, -0.36, -0.22);
  p.flat('#2a2622', x - 0.36, x + 0.36, 3.19, 3.79, -0.35);
  p.curve(() => {
    p.ball('#6a3a32', [x, 3.42, -0.24], [0.28, 0.27, 0.17], 10); p.ball('#3a4a70', [x, 3.4, -0.1], [0.12, 0.2, 0.05], 7); p.ball('#bd9478', [x, 3.77, -0.18], [0.11, 0.14, 0.11], 8); p.ball('#d9d2c4', [x, 3.6, -0.09], [0.11, 0.07, 0.05], 6);
    p.lathe('#4a4d50', [[0.19, 3.86], [0.2, 3.875], [0.12, 3.9], [0.1, 3.99], [0, 4.01]], x, -0.18, 12);
    p.limb('#6a3a32', [x - 0.24, 3.52, -0.2], [x - 0.27, 3.29, -0.06], 0.085, 0.065, 6); p.limb('#6a3a32', [x - 0.27, 3.29, -0.06], [x - 0.06, 3.24, 0.02], 0.065, 0.05, 6); p.ball('#bd9478', [x - 0.03, 3.23, 0.03], 0.055, 6);
    p.limb('#6a3a32', [x + 0.24, 3.52, -0.2], [x + 0.29, 3.32, -0.05], 0.085, 0.065, 6); p.limb('#6a3a32', [x + 0.29, 3.32, -0.05], [x + 0.1, 3.52, 0.0], 0.065, 0.05, 6); p.ball('#bd9478', [x + 0.09, 3.56, 0.0], 0.055, 6); p.lathe('#c9b98a', [[0.03, 3.58], [0.045, 3.72], [0, 3.72]], x + 0.09, 0.01, 7);
    for (const s of [-1, 1]) {
      p.box('#d8d1bf', x + s * 0.7 - 0.17, x + s * 0.7 + 0.17, 3.2, 3.225, -0.36, -0.18, true); p.ball(s < 0 ? '#a5685a' : '#b08a68', [x + s * 0.7, 3.28, -0.27], [s < 0 ? 0.1 : 0.15, 0.06, 0.07], 7);
      for (let k = 0; k < 9; k++) p.ball(s < 0 ? '#84986a' : '#a87a86', [x + s * 0.52 + ((k % 3) - 1) * 0.045 * (1 - k / 14), 3.62 - Math.floor(k / 3) * 0.06, -0.33 + (k % 2) * 0.02], 0.034, 5);
      for (let k = 0; k < 4; k++) p.ball('#56693f', [x + s * (0.48 + k * 0.035), 3.7 + (k % 2) * 0.07, -0.33], [0.07, 0.05, 0.02], 5);
    }
  });
};

/** ground floor of Lugeck 5 from 0 to `long`, `top` high: broad courses with dark joints round the arch at x, smooth field with scrolls above, dark green lamp shop between two showcases */
export const figlGround = (long: number, top: number, x: number): Draw => (p) => {
  const plate = '#7c6c64', joint = '#4b423e', green = 'sash#1d4238', r = 1.3, spring = 3.05, n = 12, h = top / n, half = (y: number): number => (y <= spring ? r : Math.sqrt(Math.max(0, r * r - (y - spring) ** 2)));
  const [s0, s1, high] = [5.7, 7.75, 2.86], field = [3.35, long - 0.12, n * h - 2.12 * h, top - 0.12];
  // wall behind the joints: beside the arch, over it, and round the shop
  p.flat(joint, 0, x - r, 0, top, 0); p.wall(joint, x + r, long, 0, top, [{ x: (s0 + s1) / 2, w: s1 - s0, lo: 0, hi: high }], 0, 0.3);
  for (let i = 0; i < 12; i++) { const [c, d] = [Math.cos(Math.PI * (1 - i / 12)), Math.cos(Math.PI * (1 - (i + 1) / 12))], y = (t: number): number => spring + r * Math.sqrt(Math.max(0, 1 - t * t)); p.quad(joint, [x + c * r, y(c), 0], [x + d * r, y(d), 0], [x + d * r, top, 0], [x + c * r, top, 0]); }
  const course = (a: number, b: number, y0: number, y1: number): void => { if (b - a > 0.03) p.box(plate, a, b, y0, y1, 0, 0.028); };
  for (let k = 0; k < n; k++) {
    const [y0, y1] = [k * h, (k + 1) * h - 0.022], over = y0 >= spring + r;
    if (over) { course(0, field[0] - 0.04, y0, y1); continue; }
    for (const s of [-1, 1]) {
      const m = 4; for (let i = 0; i < m && y1 > spring; i++) { const [u, v] = [y0 + ((y1 - y0) * i) / m, y0 + ((y1 - y0) * (i + 1)) / m], [hu, hv] = [half(u), half(v)]; if (s < 0) p.quad(plate, [x - r, u, 0.028], [x - hu, u, 0.028], [x - hv, v, 0.028], [x - r, v, 0.028]); else p.quad(plate, [x + hu, u, 0.028], [x + r, u, 0.028], [x + r, v, 0.028], [x + hv, v, 0.028]); }
      if (s < 0) course(0, x - r, y0, y1); else if (y1 > field[2] + 0.05) course(x + r, field[0] - 0.04, y0, y1); else if (y0 < high) { course(x + r, s0 - 0.06, y0, y1); course(s1 + 0.06, long, y0, y1); if (y1 > high) course(s0 - 0.06, s1 + 0.06, high + 0.1, y1); } else course(x + r, long, y0, y1);
    }
  }
  // smooth field with a frame that rolls up in its corners
  p.box(plate, field[0], long, field[2] + 0.02, top, 0, 0.02); { const [a, b, c, d] = field, m = '#6c5f58'; for (const [u, v, s, t] of [[a + 0.25, b - 0.25, c + 0.06, c + 0.1], [a + 0.25, b - 0.25, d - 0.04, d], [a, a + 0.04, c + 0.28, d - 0.22], [b - 0.04, b, c + 0.28, d - 0.22]]) p.box(m, u, v, s, t, 0.02, 0.05); for (const [u, v] of [[a + 0.13, c + 0.17], [b - 0.13, c + 0.17], [a + 0.13, d - 0.12], [b - 0.13, d - 0.12]]) p.arc(m, u, v, 0.07, 0.12, 0.02, 0.055, 0, Math.PI * 2, 10); }
  // number plate; showcases of painted wood, light inside
  p.box('#1f3470', x - 1.52, x - 1.2, 4.18, 4.46, 0.02, 0.05); p.text('#e8e8e4', '5', x - 1.36, 4.27, 0.14, 0.053, 0.005); p.text('#e8e8e4', 'Lugeck', x - 1.36, 4.2, 0.05, 0.053, 0.004);
  for (const [a, b, pic] of [[x + 1.62, x + 2.95, 0.55], [long - 1.45, long - 0.12, 0.3]]) {
    p.flat('#d9d5ca', a, b, 0.75, 2.62, 0.04); p.box('glow#efe6d0', a + 0.12, b - 0.12, 2.5, 2.54, 0.05, 0.09);
    p.box('#4b5148', a + 0.24, a + 0.24 + (b - a - 0.4) * 0.8, 1.15, 1.95, 0.045, 0.06); p.box('#8a7d6c', a + 0.3, a + 0.3 + (b - a) * pic, 1.2, 1.55, 0.06, 0.066); p.arc('metal#a9adad', b - 0.42, 1.42, 0.13, 0.17, 0.05, 0.1, 0, Math.PI * 2, 14);
    for (const [u, v, s, t] of [[a - 0.09, a, 0.55, 2.74], [b, b + 0.09, 0.55, 2.74], [a, b, 2.62, 2.74], [a, b, 0.55, 0.75]]) p.box(green, u, v, s, t, 0, 0.17);
    p.text('#4a3c30', 'www.boschek.at', (a + b) / 2, 2.3, 0.1, 0.045, 0.004);
    p.box(green, a - 0.12, b + 0.12, 2.74, 2.79, 0, 0.21, true);
  }
  // shop with its door on the right
  p.box(green, s0 - 0.06, s1 + 0.06, high - 0.42, high + 0.08, -0.22, 0.09, true); p.shop('home', s0, s1 - 0.98, 0.5, high - 0.42, -0.18, { frame: green, unit: [s0, s1], seed: 0.31 }); p.shop('home', s1 - 0.92, s1, 0.05, high - 0.42, -0.18, { frame: green, unit: [s0, s1], door: true, seed: 0.31 });
  p.text('#e2dcc4', 'BOSCHEK', (s0 + s1) / 2, high - 0.3, 0.24, 0.092, 0.01);
  p.box(green, s0, s1 - 0.98, 0, 0.5, -0.24, -0.1, true); p.box(green, s1 - 1.0, s1 - 0.9, 0, high - 0.42, -0.22, -0.08); for (const u of [s0 - 0.06, s1 - 0.04]) p.box(green, u, u + 0.1, 0, high - 0.42, -0.22, 0.07);
};

// ---------------------------------------------------------------- B\u00e4ckerstra\u00dfe 2
const ZELT = '#d3cfc4', LIME = '#c8bc9f', LIMED = '#b9ab8a', TAUPE = 'sash#8d7a69';
/** corner strips of diamond blocks from y0 to y1: [from, to] */
export const diamonds = (strips: Pt[], y0: number, y1: number, m: Mat, edge: Mat, step = 0.56): Draw => (p) => {
  const n = Math.round((y1 - y0) / step), h = (y1 - y0) / n;
  for (const [a, b] of strips) for (let k = 0; k < n; k++) {
    const y = y0 + k * h, [l, r, u, v] = [a + 0.02, b - 0.02, y + 0.03, y + h - 0.03], [L, R, U, V] = [l + 0.12, r - 0.12, u + 0.12, v - 0.12];
    p.box(m, l, r, u, v, 0, 0.05); p.detail(0.1, () => { const e = 0.053, f = 0.1; p.quad(edge, [l + 0.05, u + 0.05, e], [r - 0.05, u + 0.05, e], [R, U, f], [L, U, f], 0.85); p.quad(m, [r - 0.05, u + 0.05, e], [r - 0.05, v - 0.05, e], [R, V, f], [R, U, f]); p.quad(m, [r - 0.05, v - 0.05, e], [l + 0.05, v - 0.05, e], [L, V, f], [R, V, f]); p.quad(edge, [l + 0.05, v - 0.05, e], [l + 0.05, u + 0.05, e], [L, U, f], [L, V, f]); p.flat(m, L, R, U, V, f); });
  }
};
/** a scroll that rolls up at the end of a hood: middle, radius, side */
const curl = (p: Part, m: Mat, x: number, y: number, r: number, s: number, z = 0.07): void => { p.arc(m, x, y, r * 0.72, r, 0, z, 0, Math.PI * 1.9, 9); p.arc(m, x + s * r * 0.1, y, 0, r * 0.4, 0, z + 0.02, 0, Math.PI * 2, 7); };
/** stucco of the storeys: scrolls over the first windows, oval medallions over the second, garlands under the third, tendrils and masks below the cornice. [middle, half width] of each opening */
export const zeltStucco = (list: Pt[], long: number): Draw => (p) => {
  list.forEach(([x, h], i) => {
    tendril(p, LIMED, x - h * 0.8, x + h * 0.8, 7.36, 0.36, 0.02);
    for (const s of [-1, 1]) { curl(p, LIME, x + s * (h + 0.12), 7.55, 0.17, -s); p.limb(LIME, [x + s * (h + 0.24), 7.42, 0.04], [x + s * (h + 0.22), 6.98, 0.04], 0.05, 0.035, 5); p.detail(0.1, () => { for (let k = 0; k < 4; k++) p.ball(LIME, [x + s * (h + 0.26), 6.55 - k * 0.17, 0.03], [0.06 - k * 0.008, 0.08, 0.05], 5); }); }
    // medallion
    p.curve(() => { p.ball('#cfc19c', [x, 11.27, 0.02], [0.3, 0.33, 0.08], 12); }); p.arc(LIME, x, 11.27, 0.31, 0.41, 0, 0.13, 0, Math.PI * 2, 18);
    for (const s of [-1, 1]) { if (h > 1) tendril(p, LIMED, x + (s < 0 ? -h * 0.92 : 0.5), x + (s < 0 ? -0.5 : h * 0.92), 11.05, 0.3, 0.02); curl(p, LIME, x + s * (h + 0.1), 11.05, 0.18, -s); p.detail(0.1, () => { for (let k = 0; k < 4; k++) p.ball(LIME, [x + s * (h + 0.26), 10.3 - k * 0.17, 0.03], [0.06 - k * 0.008, 0.08, 0.05], 5); }); }
    // garlands: chains from three nails, tassels at the ends
    p.detail(0.09, () => { const n = h > 1 ? 3 : 2, w = (h * 2.1) / n; for (let k = 0; k < n; k++) { const a = x - h * 1.05 + k * w; for (let j = 0; j < 6; j++) { const g = (t: number): V3 => [a + w * t, 12.08 - 0.3 * 4 * t * (1 - t), 0.05]; p.limb(LIMED, g(j / 6), g((j + 1) / 6), 0.028 + 0.012 * (j % 2), 0.028 + 0.012 * ((j + 1) % 2), 5); } } for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.ball(LIMED, [x + s * h * 1.05, 12.02 - k * 0.13, 0.04], [0.045, 0.07, 0.04], 5); });
    mask(p, LIME, x, 14.42, 0.04, 0.62); for (const s of [-1, 1]) curl(p, LIME, x + s * 0.3, 14.55, 0.14, -s, 0.12);
    const next = list[i + 1]; if (next) { const [a, b] = [x + 0.5, next[0] - 0.5], n = Math.max(1, Math.round((b - a) / 1.3)); for (let k = 0; k < n; k++) tendril(p, LIMED, a + ((b - a) * k) / n + 0.04, a + ((b - a) * (k + 1)) / n - 0.04, 14.3, 0.34, 0.02); }
  });
  // hollow cornice of plaster
  p.run([[0, 0], [long, 0]], [[0.0, 14.62], [0.1, 14.66], [0.1, 14.76], [0.18, 14.82], [0.26, 14.98], [0.42, 15.18], [0.62, 15.32], [0.62, 15.42], [0.76, 15.5], [0.76, 15.62], [0, 15.72]], LIME);
};
/** the Virgin on clouds in an oval field with a gilt frame */
export const madonna: Draw = (p, { x0: x, y }) => {
  const n = 28, at = (k: number, a: number, b: number): Pt => [x + Math.cos((k / n) * Math.PI * 2) * a, y + Math.sin((k / n) * Math.PI * 2) * b];
  p.curve(() => { for (let k = 0; k < n; k++) for (const [a0, b0, z0, a1, b1, z1, m] of [[0.46, 0.86, 0.05, 0.51, 0.92, 0.11, 'metal#c79a3e'], [0.51, 0.92, 0.11, 0.57, 0.98, 0.1, 'metal#c79a3e'], [0.57, 0.98, 0.1, 0.59, 1.0, 0, 'metal#a87f32'], [0, 0, 0.01, 0.46, 0.86, 0.05, '#b9b5ae']] as Array<[number, number, number, number, number, number, Mat]>) { const [a, b, c, d] = [at(k, a0, b0), at(k, a1, b1), at(k + 1, a1, b1), at(k + 1, a0, b0)]; p.quad(m, [...a, z0], [...b, z1], [...c, z1], [...d, z0]); } });
  sitting(p, 'madonna', '#d2cec6', x + 0.06, y - 0.72, 0.05, 0.64); p.curve(() => { for (let k = 0; k < 9; k++) p.ball('#c6c2ba', [x + (chance(k) - 0.5) * 0.62, y - 0.66 + (k > 5 ? 1.05 : 0) + chance(k, 3) * 0.22, 0.05], [0.15, 0.11, 0.08], 6); p.ball('#cdc9c1', [x - 0.24, y + 0.5, 0.07], [0.09, 0.1, 0.07], 6); });
};
/** wooden shutters of four fields, folded over a shop: [from, to, height] */
const shutter = (p: Part, a: number, b: number, h: number): void => {
  p.box('#6f665b', a - 0.1, b + 0.1, 0, h + 0.1, -0.12, -0.1, true); const n = 4, w = (b - a) / n;
  for (let k = 0; k < n; k++) { const u = a + k * w; p.box(TAUPE, u + 0.015, u + w - 0.015, 0.1, h, -0.1, -0.03); for (const [c, d] of [[0.2, 0.95], [1.05, 1.75], [1.85, h - 0.12]]) { p.box(TAUPE, u + 0.09, u + w - 0.09, c, d, -0.03, -0.012); p.box('sash#7b695a', u + 0.13, u + w - 0.13, c + 0.05, d - 0.05, -0.012, -0.008); } }
};
/** the whole ground floor of the Zeltschneider house */
export const zeltGround = (long: number, top: number): Draw => (p, at) => {
  const wall = '#c7c1b3', holes: Array<[number, number, number]> = [[1.7, 1.9, 3.0], [5.95, 2.6, 3.2], [10.7, 2.3, 3.2], [14.8, 2.2, 3.12], [18.95, 1.8, 3.15], [22.15, 1.9, 3.15]], wins = holes.map(([x, w, hi]): Win => ({ x, w, lo: 0, hi, arch: x === 14.8 }));
  p.wall(wall, 0, long, 0, top, wins, 0, 0.3); let s = 0;
  for (const [x, w] of [...holes, [long, 0]] as Pt[]) { if (x - w / 2 - s > 0.1) p.box('#a8a294', s, x - w / 2, 0, 0.45, 0, 0.05); s = x + w / 2; }
  p.box(LIME, 0, long, top - 0.14, top - 0.02, 0, 0.09, true);
  // hairdresser: dark red leaves beside the door, board above
  p.box('sash#5d2323', 0.75, 2.65, 2.62, 3.0, -0.2, 0.04, true); p.text('#e6dcc8', 'Herrenfriseur', 1.7, 2.73, 0.17, 0.045, 0.01); p.shop('beauty', 0.75, 1.45, 0.5, 2.62, -0.2, { frame: 'sash#5d2323', unit: [0.75, 2.65] }); p.shop('beauty', 1.45, 2.65, 0.05, 2.62, -0.2, { frame: 'sash#5d2323', unit: [0.75, 2.65], door: true }); p.box('sash#5d2323', 0.75, 1.45, 0, 0.5, -0.24, -0.14, true); p.box('sash#5d2323', 1.4, 1.5, 0, 2.62, -0.22, -0.12);
  p.box('sash#6a2a28', 1.0, 2.4, 3.25, 3.55, 0, 0.05); p.text('#e6dcc8', 'HERRENFRISEUR', 1.7, 3.33, 0.13, 0.055, 0.01);
  shutter(p, 4.68, 7.22, 3.1); 
  // wine bar: shutters open to the sides, name over the door
  p.shop('bar', 9.55, 11.85, 0.05, 2.65, -0.24, { frame: 'sash#2d2622', door: true }); p.box('sash#2b2523', 9.55, 11.85, 2.65, 3.2, -0.28, -0.1, true); p.text('#e8e2d4', 'weinorgel', 10.7, 2.82, 0.22, -0.095, 0.012);
  for (const [a, b] of [[8.85, 9.5], [11.9, 12.5]]) { p.box(TAUPE, a, b, 0.2, 3.15, 0.03, 0.09); for (const [c, d] of [[0.3, 1.1], [1.2, 2.0], [2.1, 3.05]]) p.box('sash#7b695a', a + 0.08, b - 0.08, c, d, 0.09, 0.098); }
  cases([[8.4, 1.3, 0.55, 0.95], [12.75, 1.5, 0.4, 0.6]], INK, '#3b3a36')(p, at);
  for (const u of [3.2, 8.1, 12.2]) { p.box(INK, u - 0.03, u + 0.03, 2.75, 2.8, 0, 0.3); p.lathe('glow#e8d2a0', [[0.06, 2.35], [0.11, 2.65], [0.11, 2.68]], u, 0.3, 6); p.lathe(INK, [[0.13, 2.68], [0.03, 2.82], [0, 2.84]], u, 0.3, 6); }
  // portal
  const x = 14.8, spring = 2.02, stone = '#a99f8a';
  for (const s2 of [-1, 1]) { p.box(stone, x + (s2 > 0 ? 1.1 : -1.45), x + (s2 > 0 ? 1.45 : -1.1), 0, spring, -0.3, 0.12); p.box(stone, x + (s2 > 0 ? 1.0 : -1.75), x + (s2 > 0 ? 1.75 : -1.0), 0, 0.5, 0, 0.32, true); p.box(stone, x + (s2 > 0 ? 1.45 : -2.0), x + (s2 > 0 ? 2.0 : -1.45), 0.5, 3.35, 0, 0.1); p.curve(() => { p.ball(stone, [x + s2 * 1.72, 3.55, 0.2], [0.24, 0.34, 0.24], 9); p.ball(stone, [x + s2 * 1.7, 3.1, 0.12], [0.14, 0.3, 0.13], 7); }); }
  p.arc(stone, x, spring, 1.1, 1.28, -0.3, 0.08, 0, Math.PI, 18); p.arc(stone, x, spring, 1.28, 1.48, 0, 0.16, 0, Math.PI, 18);
  shield(p, stone, x, 3.62, 0.14, 0.72, 0.95); p.curve(() => { p.ball(stone, [x, 3.62, 0.28], [0.2, 0.3, 0.14], 9); });
  coping(p, stone, [[x - 2.1, 3.85], [x - 1.2, 3.85], [x - 0.75, 4.0], [x - 0.35, 4.16], [x + 0.35, 4.16], [x + 0.75, 4.0], [x + 1.2, 3.85], [x + 2.1, 3.85]], 0.13, 0, 0.42); coping(p, stone, [[x - 2.0, 3.72], [x - 1.2, 3.72], [x - 0.75, 3.87], [x - 0.35, 4.03], [x + 0.35, 4.03], [x + 0.75, 3.87], [x + 1.2, 3.72], [x + 2.0, 3.72]], 0.13, 0, 0.26);
  p.flat('sash#6b5a49', x - 1.1, x + 1.1, 0, spring + 0.02, -0.26); for (let k = 0; k < 4; k++) { const u = x - 1.05 + k * 0.53; for (const [c, d] of [[0.2, 0.85], [0.95, 1.9]]) { p.box('sash#75634f', u, u + 0.46, c, d, -0.26, -0.2); p.box('sash#5f4f40', u + 0.07, u + 0.39, c + 0.08, d - 0.08, -0.2, -0.19); } } p.box('sash#5f4f40', x - 0.02, x + 0.02, 0, spring, -0.26, -0.16);
  p.arc('#2c2a27', x, spring, 0, 1.1, -0.28, -0.26, 0, Math.PI, 16); p.box('sash#6b5a49', x - 1.1, x + 1.1, spring - 0.05, spring + 0.08, -0.26, -0.14, true); p.detail(0.08, () => { for (let k = 1; k < 8; k++) { const a = (k * Math.PI) / 8; p.limb('metal#8a7a4a', [x + Math.cos(a) * 0.2, spring + 0.08 + Math.sin(a) * 0.2, -0.22], [x + Math.cos(a) * 1.02, spring + 0.04 + Math.sin(a) * 1.02, -0.22], 0.018, 0.018, 4); curl(p, 'metal#8a7a4a', x + Math.cos(a + 0.19) * 0.72, spring + Math.sin(a + 0.19) * 0.72, 0.1, 1, -0.2); } });
  // two shops of one name: grey lintels on brackets, black grilles, cases with small roofs between them
  for (const c of [18.95, 22.15]) {
    const w = 0.95; p.box('#8d8578', c - w - 0.2, c + w + 0.2, 3.1, 3.62, 0, 0.42, true); p.box('#7f776b', c - w - 0.28, c + w + 0.28, 3.62, 3.72, 0, 0.55, true); p.text('#d9cfb8', 'BANDOLERA', c, 3.25, 0.2, 0.425, 0.012);
    for (const e of [-1, 1]) { p.box('#8d8578', c + e * (w + 0.09) - 0.09, c + e * (w + 0.09) + 0.09, 2.6, 3.1, 0, 0.26); p.box('#958d80', c + e * (w + 0.08) - 0.08, c + e * (w + 0.08) + 0.08, 0, 2.6, 0, 0.08); }
    p.shop('fashion', c - w + 0.05, c - 0.1, 0.05, 3.1, -0.24, { frame: 'sash#24211f', unit: [18, 23.2], seed: 0.3 }); p.shop('fashion', c - 0.1, c + w - 0.05, 0.05, 3.1, -0.24, { frame: 'sash#24211f', unit: [18, 23.2], door: true, seed: 0.3 });
    p.detail(0.06, () => { for (let k = 0; k < 7; k++) p.limb(INK, [c - w + 0.12 + k * 0.14, 1.0, -0.18], [c - w + 0.12 + k * 0.14, 3.05, -0.18], 0.012, 0.012, 4); });
  }
  for (const c of [17.35, 20.55, 23.45]) { p.box('#4a443c', c - 0.26, c + 0.26, 1.0, 2.05, 0, 0.16); p.flat('glow#d8c7a0', c - 0.21, c + 0.21, 1.06, 2.0, 0.165); p.quad('metal#b7b6b0', [c - 0.36, 2.1, 0.42], [c + 0.36, 2.1, 0.42], [c + 0.2, 2.42, 0.02], [c - 0.2, 2.42, 0.02]); for (const e of [-1, 1]) p.tri('metal#a5a49e', ...((e > 0 ? [[c + 0.36, 2.1, 0.42], [c + 0.3, 2.1, 0], [c + 0.2, 2.42, 0.02]] : [[c - 0.3, 2.1, 0], [c - 0.36, 2.1, 0.42], [c - 0.2, 2.42, 0.02]]) as [V3, V3, V3])); p.detail(0.1, () => { for (let k = 0; k < 5; k++) p.box(['#5d2f28', '#2f3b46', '#a58a5a'][k % 3], c - 0.17 + (k % 2) * 0.18, c - 0.03 + (k % 2) * 0.18, 1.12 + Math.floor(k / 2) * 0.28, 1.32 + Math.floor(k / 2) * 0.28, 0.165, 0.2); }); }
};
/** posts of the wall between the two halves of a pair: [middle, sill, head], `w` wide */
export const mullions = (list: Array<[number, number, number]>, w: number, m: Mat, trim: Mat): Draw => (p) => { for (const [x, lo, hi] of list) { p.box(m, x - w / 2, x + w / 2, lo, hi, -0.26, 0.0); p.box(trim, x - w / 2, x + w / 2, lo, hi, 0, 0.05); p.box(trim, x - w / 2 - 0.03, x + w / 2 + 0.03, hi - 0.1, hi, 0, 0.08); } };

/** strips of wall in raised bands: [from, to] over the heights [from, to] */
export const banded = (strips: Pt[], spans: Pt[], h: number, m: Mat, d = 0.06): Draw => (p) => { for (const [a, b] of strips) for (const [u, v] of spans) p.courses(m, a, b, u, v, 0, d, h, [], 0, 0.09); };

// ---------------------------------------------------------------- B\u00e4ckerstra\u00dfe 3
/** ground floor in wide flat courses: [middle, width, foot, head, what]; round the portal nothing */
export const flatCourses = (long: number, top: number, holes: Array<[number, number, number, number, 'door' | 'shop']>, m: Mat, dark: Mat): Draw => (p) => {
  const wins = holes.map(([x, w, lo, hi]): Win => ({ x, w, lo, hi }));
  p.wall(m, 0, long, 0, top, wins, 0, 0.3); p.courses(m, 0, long, 0.62, top - 0.1, 0, 0.03, 0.62, wins, 0, 0.035);
  for (const [x, w, lo, hi, what] of holes) {
    const [a, b] = [x - w / 2, x + w / 2]; if (w > 2.4) continue;
    if (what === 'door') { p.flat('#8e9490', a, b, 0, hi, -0.75); for (const [u, i, o] of [[a, 0, -0.75], [b, -0.75, 0]]) p.quad('#a9aca6', [u, 0, i], [u, 0, o], [u, hi, o], [u, hi, i]); p.box('sash#33302d', a + 0.3, b - 0.1, 0, hi - 0.15, -0.74, -0.68); continue; }
    p.shop('fashion', a + 0.05, b - 0.05, lo + 0.05, hi - 0.05, -0.12, { frame: 'sash#25211f', unit: [a, b] });
    for (const [c, d, e, g] of [[a, a + 0.07, lo, hi], [b - 0.07, b, lo, hi], [a, b, lo, lo + 0.07], [a, b, hi - 0.07, hi]]) p.box('sash#25211f', c, d, e, g, -0.16, 0.05, true);
    // the stones over an opening fan out
    for (const [u, t] of [[-0.42, -0.62], [0.42, 0.62]]) { const [c, d] = [x + u * w, x + t * w]; p.quad(dark, [Math.min(c, c + 0.03), hi + 0.02, 0.032], [Math.max(c, c + 0.03), hi + 0.02, 0.032], [d + 0.03, Math.min(top - 0.12, hi + 0.62), 0.032], [d, Math.min(top - 0.12, hi + 0.62), 0.032]); }
  }
};
/** gate between two pilasters set at an angle, each with a vase; between them a bowed balcony with a rail of scrolls */
export const vaseGate = (m: Mat, wood: Mat): Draw => (p, { x0: x }) => {
  const r = 1.45, spring = 3.05, rise = 0.82, top = 4.72, n = 12, z = 0.2, arch = (t: number): number => spring + rise * Math.sqrt(Math.max(0, 1 - t * t));
  for (let i = 0; i < n; i++) { const [a, b] = [-Math.cos((Math.PI * i) / n), -Math.cos((Math.PI * (i + 1)) / n)]; p.quad(m, [x + a * r, arch(a), z], [x + b * r, arch(b), z], [x + b * r, top, z], [x + a * r, top, z]); p.quad(m, [x + a * r, arch(a), -0.35], [x + b * r, arch(b), -0.35], [x + b * r, arch(b), z], [x + a * r, arch(a), z], 0.8); }
  for (const s of [-1, 1]) { p.quad(m, ...((s < 0 ? [[x - r, 0, z], [x - r, 0, -0.35], [x - r, spring, -0.35], [x - r, spring, z]] : [[x + r, 0, -0.35], [x + r, 0, z], [x + r, spring, z], [x + r, spring, -0.35]]) as [V3, V3, V3, V3]), 0.9); p.box(m, Math.min(x + s * r, x + s * 1.75), Math.max(x + s * r, x + s * 1.75), 0, top, 0, z); }
  coping(p, m, Array.from({ length: 13 }, (_, i): Pt => { const t = -Math.cos((Math.PI * i) / 12); return [x + t * (r + 0.06), arch(t) + 0.05]; }), 0.12, z, z + 0.07); p.box(m, x - 0.17, x + 0.17, spring + rise - 0.02, top, z, z + 0.12);
  // leaves of the gate with pyramids in their fields
  p.flat(wood, x - r, x + r, 0, spring + rise, -0.33); p.box(wood, x - r, x + r, spring - 0.08, spring + 0.06, -0.33, -0.2, true); p.box(wood, x - 0.05, x + 0.05, 0, spring, -0.33, -0.2); p.box('metal#b39a55', x + 0.12, x + 0.32, 1.35, 1.41, -0.27, -0.2);
  for (const s of [-1, 1]) for (const [c, d] of [[0.2, 0.85], [1.0, 2.1], [2.22, 2.88]]) { const [a, b] = [x + s * 0.74 - 0.56, x + s * 0.74 + 0.56], [u, v] = [(a + b) / 2, (c + d) / 2]; p.box(wood, a, b, c, d, -0.33, -0.28); for (const [e, g] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]] as Array<[Pt, Pt]>) p.tri(wood, [e[0], e[1], -0.28], [g[0], g[1], -0.28], [u, v, -0.17]); }
  for (const s of [-1, 1]) {
    const q = new Part();
    q.box(m, -0.36, 0.36, 0, 0.72, -0.4, 0.4); q.box(m, -0.3, 0.3, 0.72, 0.84, -0.4, 0.34, true); q.box(m, -0.24, 0.24, 0.84, 4.2, -0.4, 0.24); q.box(m, -0.17, 0.17, 1.05, 4.0, 0.24, 0.27); q.box(m, -0.3, 0.3, 4.2, 4.42, -0.4, 0.32, true);
    q.box(m, -0.25, 0.25, 4.42, 5.2, -0.4, 0.26); q.detail(0.08, () => { for (const u of [-0.14, 0, 0.14]) q.box('#aaa69c', u - 0.035, u + 0.035, 4.6, 5.05, 0.26, 0.263); });
    q.run([[-0.25, 0.26], [0.25, 0.26]], [[0, 5.2], [0.12, 5.28], [0.12, 5.36], [0.34, 5.52], [0.4, 5.62], [0.4, 5.72], [0, 5.78]], m); q.box(m, -0.62, 0.62, 5.5, 5.72, -0.4, 0.34, true);
    q.curve(() => vase(q, '#dedcd4', 0, 5.72, 0.12, 1.25)); p.add(q, x + s * 2.02, 0, 0.12, s * 0.5);
    p.run(s < 0 ? [[x - 2.0, 0.2], [x - 1.2, 0.34]] : [[x + 1.2, 0.34], [x + 2.0, 0.2]], [[0, 5.2], [0.1, 5.3], [0.26, 5.5], [0.3, 5.7], [0, 5.76]], m);
  }
  // balcony
  const g = 20, bow = (i: number, grow = 0): Pt => { const a = Math.PI * (1 - i / g); return [x + Math.cos(a) * (1.52 + grow), 0.18 + Math.sin(a) * (0.92 + grow)]; }, shape: Pt[] = [[-1.3, 4.45], [-0.75, 4.5], [-0.12, 4.66], [0, 4.76], [0.06, 4.8], [0.06, 4.94], [0, 4.97]];
  p.curve(() => { for (let k = 0; k + 1 < shape.length; k++) for (let i = 0; i < g; i++) { const w = (j: number, e: number): Pt => { const [u, v] = bow(j); const t = 1 + e / 1.52; return [x + (u - x) * t, v * t]; }, [a, b, c, d] = [w(i, shape[k][0]), w(i + 1, shape[k][0]), w(i + 1, shape[k + 1][0]), w(i, shape[k + 1][0])]; p.quad(m, [a[0], shape[k][1], a[1]], [b[0], shape[k][1], b[1]], [c[0], shape[k + 1][1], c[1]], [d[0], shape[k + 1][1], d[1]]); } });
  for (let i = 0; i < g; i++) p.quad(m, [bow(i)[0], 4.97, 0], [bow(i)[0], 4.97, bow(i)[1]], [bow(i + 1)[0], 4.97, bow(i + 1)[1]], [bow(i + 1)[0], 4.97, 0]);
  const iron = 'iron#1f2123';
  for (let i = 0; i < g; i += 2) p.on(bow(i, -0.06), bow(i + 2, -0.06), (q, long) => {
    for (const y of [5.02, 5.92]) q.box(iron, 0, long, y, y + 0.045, -0.02, 0.025, true); q.box(iron, -0.012, 0.012, 5.02, 5.95, -0.012, 0.012);
    q.detail(0.05, () => { for (const [u, y, e] of [[0.27, 5.25, 0.13], [0.73, 5.68, 0.13], [0.73, 5.25, 0.1], [0.27, 5.68, 0.1]]) { q.arc(iron, long * u, y, e - 0.022, e, -0.008, 0.012, 0, Math.PI * 1.7, 8); q.arc(iron, long * u + 0.02, y, e * 0.45, e * 0.45 + 0.02, -0.008, 0.012, 0.5, Math.PI * 1.9, 6); } q.limb(iron, [long * 0.5, 5.06, 0], [long * 0.5, 5.92, 0], 0.012, 0.012, 4); });
  });
  p.curve(() => p.ball('metal#c49a3a', [bow(5)[0], 5.62, bow(5)[1] + 0.03], [0.1, 0.12, 0.05], 7));
  for (const [s, t] of [[-1, 'N\u00ba'], [1, '3']] as Array<[number, string]>) { p.box('sash#e6e3da', x + s * 2.0 - 0.15, x + s * 2.0 + 0.15, 3.78, 4.1, 0.38, 0.42); p.text('#26282a', t, x + s * 2.0, 3.85, 0.19, 0.421, 0.004); }
};

// ---------------------------------------------------------------- Wollzeile 6-8
/** dress of the first floor over the shops: flat arches in the windows, frames with a head, pilaster strips with carved capitals and triglyphs under the ledge. `strips`: where strips stand */
export const mezzanine = (axes: number[], strips: number[], w: number, m: Mat, wall: Mat): Draw => (p) => {
  axes.forEach((x) => {
    flatArch(p, wall, x, w, 6.7, 0.3, -0.28, 0, 6);
    const line = (g: number): Pt[] => [[x - w / 2 - g, 5.7], ...Array.from({ length: 9 }, (_, i): Pt => { const t = i / 4 - 1; return [x + t * (w / 2 + g), 6.7 + g - 0.3 * t * t]; }), [x + w / 2 + g, 5.7]];
    coping(p, m, line(0.06).slice(1, -1), 0.1, 0, 0.07); coping(p, m, line(0.2).slice(1, -1), 0.08, 0, 0.13); for (const s of [-1, 1]) { p.box(m, x + s * (w / 2 + 0.11) - 0.05, x + s * (w / 2 + 0.11) + 0.05, 5.0, 6.46, 0, 0.07); p.box(m, x + s * (w / 2 + 0.24) - 0.05, x + s * (w / 2 + 0.24) + 0.05, 5.0, 6.56, 0, 0.12); }
    mask(p, m, x, 7.12, 0.08, 0.39); p.box(m, x - w / 2 - 0.45, x + w / 2 + 0.45, 4.84, 5.0, 0, 0.16, true); p.box(m, x - w / 2 - 0.38, x + w / 2 + 0.38, 4.7, 4.84, 0, 0.09);
  });
  for (const x of strips) {
    p.box(m, x - 0.27, x + 0.27, 3.85, 6.2, 0, 0.1); p.box(m, x - 0.33, x + 0.33, 6.62, 6.74, 0, 0.24, true); p.box(m, x - 0.29, x + 0.29, 6.2, 6.27, 0, 0.15); p.curve(() => { p.ball(m, [x, 6.44, 0.1], [0.27, 0.17, 0.12], 6); for (const s of [-1, 1]) p.ball(m, [x + s * 0.21, 6.52, 0.14], [0.1, 0.09, 0.09], 5); });
    p.box(m, x - 0.25, x + 0.25, 6.74, 7.5, 0, 0.12); p.detail(0.09, () => { for (const u of [-0.14, 0, 0.14]) p.box(wall, x + u - 0.02, x + u + 0.02, 6.86, 7.42, 0.12, 0.15); });
  }
};
/** pairs of fluted brackets that carry the great cornice between the small windows */
export const bracketPairs = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) for (const s of [-1, 1]) { const [a, b] = [x + s * 0.24 - 0.15, x + s * 0.24 + 0.15], h = y1 - y0; p.box(m, a, b, y0, y0 + h * 0.55, 0, 0.12); p.quad(m, [a, y0 + h * 0.4, 0.12], [b, y0 + h * 0.4, 0.12], [b, y0 + h * 0.85, 0.38], [a, y0 + h * 0.85, 0.38]); p.box(m, a, b, y0 + h * 0.85, y1, 0, 0.4); for (const [u, e] of [[a, -1], [b, 1]]) p.tri(m, ...((e < 0 ? [[u, y0 + h * 0.4, 0], [u, y0 + h * 0.4, 0.12], [u, y0 + h * 0.85, 0.38]] : [[u, y0 + h * 0.4, 0.12], [u, y0 + h * 0.4, 0], [u, y0 + h * 0.85, 0.38]]) as [V3, V3, V3])); p.detail(0.09, () => { for (const u of [-0.05, 0.05]) p.box(m, (a + b) / 2 + u - 0.018, (a + b) / 2 + u + 0.018, y0 + 0.1, y0 + h * 0.5, 0.12, 0.145); }); } };
/** round balcony of stone with a closed parapet over a bell, `half` wide, the floor at y */
export const stoneBow = (half: number, d: number, m: Mat): Draw => (p, { x0: x, y }) => {
  const n = 20, at = (t: number, i: number): Pt => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * half * t, Math.sin(a) * d * t]; };
  const shape: Pt[] = [[0.3, -1.35], [0.42, -1.1], [0.72, -0.72], [0.95, -0.46], [1.1, -0.36], [1.1, -0.16], [1.0, -0.1], [0.96, -0.04], [0.96, 0.78], [1.06, 0.84], [1.06, 0.98], [0.88, 1.0]];
  p.curve(() => { for (let k = 0; k + 1 < shape.length; k++) for (let i = 0; i < n; i++) { const [[s, a], [t, b]] = [shape[k], shape[k + 1]], [e, f, g, h] = [at(s, i), at(s, i + 1), at(t, i + 1), at(t, i)]; p.quad(m, [e[0], y + a, e[1]], [f[0], y + a, f[1]], [g[0], y + b, g[1]], [h[0], y + b, h[1]]); } });
  for (const s of [-1, 1]) { const u = x + s * (half + 0.12); p.box(m, u - 0.26, u + 0.26, y - 0.16, y + 1.0, 0, 0.42, true); p.box(m, u - 0.32, u + 0.32, y - 0.4, y - 0.14, 0, 0.5, true); p.curve(() => { p.ball(m, [u, y - 0.62, 0.2], [0.2, 0.3, 0.24], 8); p.ball(m, [u, y - 1.05, 0.12], [0.16, 0.3, 0.14], 7); }); }
};
/** the watchmaker's clock on its arrow, standing out over the street */
export const watchSign = (name: string): Draw => (p, { x0: x, y }) => {
  const red = '#7f2a30', gilt = 'metal#c8a55c';
  for (const s of [-1, 1]) {
    const q = new Part(), e = s > 0 ? 1 : -1, at = (u: number): number => e * u; // u: metres from the wall
    const line = (m: Mat, pts: Pt[], z: number): void => { const c = pts.map(([u, v]): V3 => [at(u), v, z]), o = e > 0 ? c : [...c].reverse(); for (let i = 1; i + 1 < o.length; i++) q.tri(m, o[0], o[i], o[i + 1]); };
    line(red, [[0.15, -0.35], [2.35, -0.35], [2.75, 0.0], [2.35, 0.4], [0.15, 0.4]], 0.14); line(red, [[0.75, -0.95], [2.15, -0.95], [2.15, -0.35], [0.75, -0.35]], 0.12);
    q.text(gilt, name, at(1.25), -0.16, 0.36, 0.141, 0.03); q.text(gilt, 'UHREN', at(1.45), -0.84, 0.36, 0.121, 0.03);
    q.arc('#e4e4df', at(1.9), 1.05, 0, 0.62, 0.0, 0.2, 0, Math.PI * 2, 22); q.arc(red, at(1.9), 1.05, 0.62, 0.7, 0.0, 0.24, 0, Math.PI * 2, 22);
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; q.limb(red, [at(1.9) + Math.sin(a) * 0.45, 1.05 + Math.cos(a) * 0.45, 0.205], [at(1.9) + Math.sin(a) * 0.58, 1.05 + Math.cos(a) * 0.58, 0.205], 0.02, 0.035, 4); }
    q.limb(red, [at(1.9), 1.05, 0.215], [at(1.9) + 0.3, 1.0, 0.215], 0.04, 0.03, 4); q.limb(red, [at(1.9), 1.05, 0.215], [at(1.9) + 0.16, 0.58, 0.215], 0.035, 0.025, 4);
    p.add(q, x, y, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
  // edges
  p.box(red, x - 0.14, x + 0.14, y + 0.38, y + 0.4, 0.15, 2.35, true); p.box(red, x - 0.14, x + 0.14, y - 0.36, y - 0.34, 0.15, 2.35, true); p.box(red, x - 0.12, x + 0.12, y - 0.95, y - 0.35, 0.75, 2.15, true); for (const [v, w] of [[-0.35, 0.0], [0.0, 0.4]]) p.quad(red, [x - 0.14, y + v, v < 0 ? 2.35 : 2.75], [x + 0.14, y + v, v < 0 ? 2.35 : 2.75], [x + 0.14, y + w, v < 0 ? 2.75 : 2.35], [x - 0.14, y + w, v < 0 ? 2.75 : 2.35]);
  for (const v of [-0.2, 0.25]) p.box('iron#2b2c2e', x - 0.05, x + 0.05, y + v, y + v + 0.08, 0, 0.3);
};
