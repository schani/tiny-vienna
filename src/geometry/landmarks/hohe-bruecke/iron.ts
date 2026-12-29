import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { smooth, spiral, strip } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import { digits } from '../schottentor/digits';
import { DECK, HALF, NC, NE, NF, RAIL_N, RAIL_S, RISE, SC, SF, side, SPRING, SW, UNDER } from './plan';

/** Ironwork of the bridge: edge girders with their rivets, underside of the footways, the two fronts of the arch with marble panels and monograms. */

export const IRON: Mat = '#c5c7a3';
export const DULL: Mat = '#a4a689';
export const DEEP: Mat = '#7f816a';
export const GOLD: Mat = 'metal#d9a93c';
export const MARBLE: Mat = 'clean#dcd9d4';

/** flat-headed rivet on a face towards +z */
export function rivet(p: Part, m: Mat, x: number, y: number, z: number, r = 0.022) {
  p.detail(r * 2, () => p.curve(() => {
    const at = (k: number): V3 => [x + Math.cos((k * Math.PI) / 3) * r, y + Math.sin((k * Math.PI) / 3) * r, z];
    for (let k = 0; k < 6; k++) p.tri(m, at(k), at(k + 1), [x, y, z + r * 0.75]);
  }));
}
export const rivets = (p: Part, m: Mat, a: Pt2, b: Pt2, z: number, step = 0.13, r?: number) => {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  for (let i = 0; i <= n; i++) rivet(p, m, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, z, r);
};

/** line on the plan, run from left to right as seen from outside, on which things are set */
export class Track {
  readonly length: number;
  private readonly at: number[] = [0];
  constructor(readonly pts: Pt2[]) {
    for (let i = 1; i < pts.length; i++) this.at.push(this.at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.length = this.at[pts.length - 1];
  }
  spot(s: number): [number, number, number] {
    let i = 0;
    while (i < this.pts.length - 2 && s > this.at[i + 1]) i++;
    const [a, b] = [this.pts[i], this.pts[i + 1]];
    const t = (s - this.at[i]) / (this.at[i + 1] - this.at[i]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(a[1] - b[1], b[0] - a[0])];
  }
  put(p: Part, q: Part, s: number, y = 0) {
    const [x, z, ry] = this.spot(s);
    p.add(q, x, y, z, ry);
  }
}
/** quarter of an ellipse from the wall to the corner of the deck */
const bow = (corner: Pt2, wall: Pt2): Pt2[] => Array.from({ length: 11 }, (_, i): Pt2 => {
  const a = (i / 10) * (Math.PI / 2);
  // it leaves the railing at a right angle and swells out before it reaches the wall
  return [wall[0] + (corner[0] - wall[0]) * Math.cos(a), corner[1] + (wall[1] - corner[1]) * Math.sin(a)];
});
export const CORNERS = {
  sw: bow([RAIL_S[0], SW], [side(SC, 1), SC]).reverse(),
  se: bow([RAIL_S[1], SW], [side(SC, 2), SC]),
  ne: bow([RAIL_N[1], NE], [side(NC, 2), NC]).reverse(),
  nw: bow([RAIL_N[0], NE], [side(NC, 1), NC]),
};
export const SOUTH = new Track([...CORNERS.sw, ...CORNERS.se]);
export const NORTH = new Track([...CORNERS.ne, ...CORNERS.nw]);
/** masts of the lamps, as x along the bridge */
export const MASTS = { south: [-5.62, 4.6], north: [5.7, -4.5] };

/** edge girder along the deck: web, flanges, two rows of rivets, scalloped lip below */
function girder(p: Part, t: Track) {
  p.curve(() => p.run(t.pts, [[-0.2, UNDER], [0.13, UNDER], [0.13, UNDER + 0.05], [0.055, UNDER + 0.09], [0.055, UNDER + 0.17], [0.04, UNDER + 0.18], [0.04, 0.17], [0.055, 0.18], [0.055, 0.27], [0.1, 0.29], [0.1, DECK + 0.012], [-0.28, DECK + 0.012]], IRON));
  const [a, tooth] = [new Part(), new Part()];
  rivet(a, IRON, 0, UNDER + 0.13, 0.055);
  rivet(a, IRON, 0, 0.225, 0.055);
  tooth.detail(0.07, () => tooth.prism(IRON, [[-0.034, 0], [-0.03, -0.035], [0, -0.052], [0.03, -0.035], [0.034, 0]], -0.015, 0.012));
  const n = Math.round(t.length / 0.135);
  for (let i = 0; i < n; i++) {
    t.put(p, a, ((i + 0.5) * t.length) / n);
    const [x, z, ry] = t.spot(((i + 0.5) * t.length) / n);
    p.add(tooth, x + Math.sin(ry) * 0.115, UNDER + 0.002, z + Math.cos(ry) * 0.115, ry);
  }
}
/** what one sees from the lower street below the footway: plates between ribs, closed towards the arch by a toothed cornice */
function soffit(p: Part, t: Track, front: number, s: 1 | -1) {
  const down = (m: Mat, a: V3, b: V3, c: V3, d: V3, k: number) => (s > 0 ? p.quad(m, a, b, c, d, k) : p.quad(m, a, b, c, d, k));
  const y = UNDER + 0.03;
  const l = t.pts;
  for (let i = 0; i + 1 < l.length; i++) down(DULL, [l[i][0], y, front], [l[i + 1][0], y, front], [l[i + 1][0], y, l[i + 1][1]], [l[i][0], y, l[i][1]], 0.92);
  const edge = s > 0 ? SW : NE;
  const [z0, z1] = [Math.min(front, edge), Math.max(front, edge)];
  for (let x = Math.min(l[0][0], l[l.length - 1][0]) + 1.75; x < Math.max(l[0][0], l[l.length - 1][0]) - 1.2; x += 0.857) {
    p.box(DULL, x - 0.05, x + 0.05, y - 0.045, y, z0, z1, true);
    // brackets under every other one
    const r = new Part();
    r.prism(IRON, [[0, y - 0.045], [0, y - 0.34], [0.08, y - 0.33], [0.5, y - 0.2], [1.1, y - 0.1], [1.75, y - 0.045]], -0.02, 0.02);
    for (let i = 0; i < 6; i++) rivet(r, IRON, 0.12 + i * 0.26, y - 0.13 + i * 0.012, 0.02, 0.016);
    p.add(r, x, 0, front, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
}

/** point of the arch at angle a, `d` outside its inner edge */
export const bend = (a: number, d = 0): Pt2 => [Math.cos(a) * (HALF - 0.42 + d), SPRING + Math.sin(a) * (RISE + d)];
/** curved band of the arch between two distances from its inner edge */
export function band(p: Part, m: Mat, d0: number, d1: number, z0: number, z1: number, a0 = 0, a1 = Math.PI, n = 56) {
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [s, e] = [i, i + 1].map((k) => a0 + ((a1 - a0) * k) / n);
      const [p0, q0, q1, p1] = [bend(s, d0), bend(s, d1), bend(e, d1), bend(e, d0)];
      p.quad(m, [...p0, z1], [...q0, z1], [...q1, z1], [...p1, z1]);
      p.quad(m, [...q0, z1], [...q0, z0], [...q1, z0], [...q1, z1]);
      p.quad(m, [...p1, z1], [...p1, z0], [...p0, z0], [...p0, z1]);
    }
  });
}
/** height of the arch's outer edge over x */
const over = (x: number, d = 0.34) => { const u = x / (HALF - 0.42 + d); return Math.abs(u) < 1 ? SPRING + (RISE + d) * Math.sqrt(1 - u * u) : SPRING; };
const TOP = UNDER - 0.18;

/** marble slab between x0 and x1 above the arch, with a scalloped iron edge, a thin gold line and gilded bricks at both sides */
function slab(p: Part, x0: number, x1: number, gold = true) {
  const n = Math.max(3, Math.round((x1 - x0) / 0.16));
  const at = (i: number) => x0 + ((x1 - x0) * i) / n;
  for (let i = 0; i < n; i++) p.quad(MARBLE, [at(i), over(at(i)), 0], [at(i + 1), over(at(i + 1)), 0], [at(i + 1), TOP, 0], [at(i), TOP, 0]);
  for (const [x, s] of [[x0, 1], [x1, -1]]) {
    const y0 = Math.max(over(x), over(x + s * 0.3)) + 0.06;
    const k = Math.floor((TOP - 0.06 - y0) / 0.085);
    p.detail(0.05, () => {
      for (let i = 0; i < k; i++) {
        const y = TOP - 0.1 - i * 0.085;
        p.prism(IRON, [[x, y - 0.04], [x + s * 0.03, y], [x, y + 0.04]].sort((a, b) => (s > 0 ? 0 : b[1] - a[1])) as Pt2[], 0, 0.012);
        if (gold && i % 2 === 0 && i + 1 < k) p.box(GOLD, x + s * 0.105 - 0.032, x + s * 0.105 + 0.032, y - 0.1, y + 0.03, 0, 0.012);
      }
      if (gold && k > 2) p.box(GOLD, x + s * 0.19 - 0.006, x + s * 0.19 + 0.006, y0 + 0.08, TOP - 0.07, 0, 0.006);
    });
  }
  if (gold) p.box(GOLD, x0 + 0.19, x1 - 0.19, TOP - 0.076, TOP - 0.064, 0, 0.006);
}
/** upright of three ribs between two slabs */
function upright(p: Part, x: number, w = 0.15) {
  const y = over(x) - 0.03;
  p.box(DEEP, x - w / 2, x + w / 2, y, TOP + 0.02, -0.05, 0.03);
  for (const k of [-0.38, 0, 0.38]) p.box(IRON, x + (k - 0.1) * w, x + (k + 0.1) * w, y, TOP + 0.02, 0, 0.075);
  rivets(p, IRON, [x - w * 0.19, y + 0.12], [x - w * 0.19, TOP - 0.05], 0.03, 0.14, 0.013);
  rivets(p, IRON, [x + w * 0.19, y + 0.12], [x + w * 0.19, TOP - 0.05], 0.03, 0.14, 0.013);
}
/** letters W and G over a V, gilded, in a riveted wheel; two pendants of leaves hang from it over the arch */
function monogram(p: Part, x: number, y: number) {
  const z = 0.1;
  p.arc(DEEP, x, y, 0, 0.5, 0, z, 0, Math.PI * 2, 30);
  p.arc(IRON, x, y, 0.47, 0.585, 0, z + 0.085, 0, Math.PI * 2, 36);
  p.arc(IRON, x, y, 0.33, 0.36, z, z + 0.03, 0, Math.PI * 2, 30);
  for (let k = 0; k < 28; k++) rivet(p, IRON, x + Math.cos((k / 14) * Math.PI) * 0.528, y + Math.sin((k / 14) * Math.PI) * 0.528, z + 0.085, 0.016);
  for (let k = 0; k < 18; k++) {
    const a = (k / 9) * Math.PI;
    leaf(p, IRON, [x + Math.cos(a) * 0.35, y + Math.sin(a) * 0.35], [x + Math.cos(a) * 0.475, y + Math.sin(a) * 0.475], 0.7, z, 0.03, 0, true);
  }
  const g = (pts: Pt2[], w: number) => strip(p, GOLD, smooth(pts.map(([u, v]): Pt2 => [x + u, y + v]), 4), Array((pts.length - 1) * 4 + 1).fill(w), z + 0.02, 0.06);
  g([[-0.3, 0.3], [-0.2, 0.08], [-0.04, -0.12], [0.1, -0.3]], 0.085);
  g([[0.36, 0.33], [0.2, 0.2], [0.06, -0.02], [-0.06, -0.18], [-0.13, -0.4]], 0.085);
  g([[-0.2, 0.22], [-0.05, 0.29], [0.1, 0.28], [0.21, 0.21]], 0.05);
  g([[-0.24, 0.14], [0.21, 0.14]], 0.03);
  g([[-0.33, 0.26], [-0.39, 0.02], [-0.31, -0.22], [-0.16, -0.33], [0.06, -0.35]], 0.07);
  g([[0.27, 0.1], [0.32, -0.02], [0.3, -0.16]], 0.05);
  g([[0.14, -0.08], [0.31, -0.08]], 0.05);
  g([[0.16, -0.08], [0.15, -0.28], [0.17, -0.41]], 0.06);
  g([[0.17, -0.31], [0.27, -0.27], [0.31, -0.16]], 0.045);
  for (const s of [-1, 1]) {
    const u = x + s * 0.27;
    p.box(IRON, u - 0.07, u + 0.07, y + 0.42, TOP + 0.04, 0, 0.16);
    p.box(IRON, u - 0.075, u + 0.075, y - 0.98, y - 0.44, 0.1, 0.2);
    for (let k = 0; k < 4; k++) for (const e of [-1, 1]) leaf(p, IRON, [u, y - 0.5 - k * 0.16], [u + e * 0.13, y - 0.62 - k * 0.16], 0.5, 0.21, 0.035, e * 0.2, true);
    p.ball(IRON, [u, y - 1.02, 0.18], [0.05, 0.07, 0.05], 7);
    for (const e of [-1, 0, 1]) leaf(p, IRON, [u + e * 0.03, y - 0.98], [u + e * 0.09, y - 1.2], 0.45, 0.19, 0.03, 0, true);
  }
}
/** engraved view under a ribbon with the years of the bridge shown (the right one, only its end legible on the photograph): a street of houses closed by an arch */
function view(p: Part, x: number, years: string, tower: boolean) {
  const [y0, y1] = [-2.35, TOP - 0.42];
  const G: Mat = '#9d9a92';
  const line = (a: Pt2, b: Pt2) => strip(p, G, [a, b], [0.012, 0.012], 0.002, 0.006);
  const w = 0.46;
  // ribbon
  strip(p, '#cfc6b0', smooth([[x - 0.5, y1 + 0.12], [x - 0.25, y1 + 0.2], [x, y1 + 0.225], [x + 0.25, y1 + 0.2], [x + 0.5, y1 + 0.12]], 5), Array(21).fill(0.17), 0.002, 0.018);
  for (const s of [-1, 1]) strip(p, '#b9b09a', [[x + s * 0.48, y1 + 0.13], [x + s * 0.6, y1 + 0.2]], [0.14, 0.14], 0.001, 0.012);
  digits(p, GOLD, years, x, y1 + 0.155, 0.1, 0.024);
  if (years.includes('-')) p.box(GOLD, x - 0.025, x + 0.025, y1 + 0.2, y1 + 0.212, 0.02, 0.026);
  // sky, houses at both sides, the old bridge between them
  p.flat('#b7b2a6', x - w, x + w, y0, y1, 0.002);
  for (const s of [-1, 1]) {
    const e = (u: number) => x + s * u;
    const house: Pt2[] = [[e(w), y0], [e(0.2), y0 + 0.18], [e(0.2), y1 - 0.3], [e(w), y1]];
    p.prism(MARBLE, s > 0 ? [...house].reverse() : house, 0.001, 0.012);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) {
      const [u, v] = [w - 0.07 - k * 0.11, y0 + 0.2 + i * 0.25 * (1 - k * 0.12)];
      p.box(G, Math.min(e(u), e(u - 0.045)), Math.max(e(u), e(u - 0.045)), v, v + 0.12, 0.012, 0.016);
    }
    line([e(w + 0.03), y0], [e(w + 0.03), y1 + 0.02]);
  }
  p.box(MARBLE, x - 0.24, x + 0.24, y0, y0 + 0.62, 0.002, 0.014);
  p.arc(G, x, y0 + 0.2, 0, 0.17, 0.004, 0.02, 0, Math.PI, 12);
  p.box(G, x - 0.17, x + 0.17, y0, y0 + 0.2, 0.004, 0.02);
  line([x - 0.24, y0 + 0.62], [x + 0.24, y0 + 0.62]);
  if (tower) {
    p.box(MARBLE, x - 0.1, x + 0.1, y0 + 0.62, y0 + 0.86, 0.002, 0.02);
    p.arc(MARBLE, x, y0 + 0.86, 0, 0.12, 0.002, 0.02, 0, Math.PI, 10);
    p.box(MARBLE, x - 0.012, x + 0.012, y0 + 0.95, y0 + 1.08, 0.002, 0.012);
  } else for (let i = -3; i <= 3; i++) p.box(MARBLE, x + i * 0.07 - 0.008, x + i * 0.07 + 0.008, y0 + 0.62, y0 + 0.72, 0.002, 0.014);
  line([x - w - 0.03, y0 - 0.01], [x + w + 0.03, y0 - 0.01]);
}

/** one front, middle at x 0, outside towards +z */
export function front(p: Part, floor: number) {
  // marble and uprights
  const X = [0.87, 2.6, 4.12, 5.9];
  slab(p, -X[0] + 0.08, X[0] - 0.08);
  for (const s of [-1, 1]) {
    const piece = (a: number, b: number, gold = true) => (s > 0 ? slab(p, a + 0.08, b - 0.08, gold) : slab(p, -b + 0.08, -a - 0.08, gold));
    piece(X[0], X[1]);
    piece(X[1], X[2]);
    piece(X[2], X[3]);
    piece(X[3], HALF - 0.02, false);
    for (const x of X) upright(p, s * x);
    monogram(p, s * 5.01, TOP - 0.62);
    view(p, s * 6.68, s < 0 ? '1857-1903' : '1857', s > 0);
    // openwork of slats in the corner above the springing
    for (let i = 0; i < 5; i++) p.box(IRON, s * (6.9 + i * 0.1) - 0.02, s * (6.9 + i * 0.1) + 0.02, over(6.9 + i * 0.09) - 0.02, -2.85 + i * 0.05, 0, 0.05);
    p.box(IRON, Math.min(s * 6.8, s * HALF), Math.max(s * 6.8, s * HALF), -2.66, -2.58, 0, 0.07);
    strip(p, IRON, smooth(spiral(s * 6.72, -2.86, 0.16, s > 0 ? 0 : 0.5, s * 1.4, 18), 2), Array(37).fill(0.045), 0.02, 0.05);
    p.ball(GOLD, [s * 6.72, -2.86, 0.06], 0.035, 7);
    p.box(IRON, Math.min(s * (HALF - 0.05), s * HALF), Math.max(s * (HALF - 0.05), s * HALF), SPRING, TOP, 0, 0.07);
  }
  // cornice under the deck: rolls, beads and a line of small arches
  p.box(DULL, -HALF, HALF, TOP, UNDER + 0.05, -0.1, 0.05);
  p.box(IRON, -HALF, HALF, TOP - 0.03, TOP + 0.02, 0, 0.09);
  const k = Math.round((HALF * 2) / 0.15);
  for (let i = 0; i < k; i++) {
    const x = -HALF + (i + 0.5) * ((HALF * 2) / k);
    p.ball(IRON, [x, TOP + 0.1, 0.05], [0.058, 0.058, 0.05], 7);
    if (i % 2) p.box(IRON, x - 0.1, x + 0.1, TOP + 0.03, TOP + 0.045, 0.05, 0.1);
  }
  // the arch: broad riveted band, beads along its inner edge, small rings standing on the outer one
  band(p, IRON, 0.05, 0.27, -0.3, 0.1);
  band(p, DULL, -0.02, 0.05, -0.3, 0.13);
  band(p, IRON, 0.27, 0.34, -0.1, 0.16);
  const N = 116;
  for (let i = 0; i <= N; i++) {
    // even steps along the ellipse, near enough
    const u = i / N;
    const a = Math.PI * (u + 0.052 * Math.sin(4 * Math.PI * u) * -1);
    const [x, y] = bend(a, 0.16);
    rivet(p, IRON, x, y, 0.1, 0.02);
    const [bx, by] = bend(a, 0.012);
    p.ball(IRON, [bx, by, 0.13], 0.022, 6);
    if (y < -3.1) continue;
    const [rx, ry] = bend(a, 0.4);
    p.arc(IRON, rx, ry, 0.035, 0.066, 0.06, 0.11, 0, Math.PI * 2, 9);
  }
  // piers with a moulded head and a lobed plate hanging inwards
  for (const s of [-1, 1]) {
    const [a, b] = [s * (HALF - 0.46), s * HALF].sort((u, v) => u - v);
    p.box(IRON, a, b, floor, SPRING - 0.3, -0.3, 0.06, true);
    p.box(IRON, a + 0.07, b - 0.07, floor + 0.5, SPRING - 0.5, 0.06, 0.085);
    p.box(DULL, a - 0.02, b, floor, floor + 0.34, -0.32, 0.1, true);
    rivets(p, IRON, [a + 0.035, floor + 0.5], [a + 0.035, SPRING - 0.4], 0.06, 0.18, 0.014);
    rivets(p, IRON, [b - 0.035, floor + 0.5], [b - 0.035, SPRING - 0.4], 0.06, 0.18, 0.014);
    [[0.1, -0.3, -0.22], [0.16, -0.22, -0.16], [0.13, -0.16, -0.08], [0.22, -0.08, 0]].forEach(([d, u, v]) => p.box(IRON, a - (s > 0 ? d : 0), b + (s < 0 ? d : 0), SPRING + u, SPRING + v, -0.32, d, true));
    const e = (u: number) => s * (HALF - 0.46 - u);
    p.box(IRON, Math.min(e(0.5), e(0.45)), Math.max(e(0.5), e(0.45)), SPRING - 0.62, over(HALF - 0.92, 0), -0.06, 0.04, true);
    p.box(IRON, Math.min(e(0), e(0.48)), Math.max(e(0), e(0.48)), SPRING - 0.66, SPRING - 0.61, -0.06, 0.04, true);
    p.box(IRON, Math.min(e(0), e(0.48)), Math.max(e(0), e(0.48)), SPRING + 0.56, SPRING + 0.6, -0.04, 0.02, true);
    for (const [u, v, r] of [[0.12, 0.47, 0.085], [0.27, 0.42, 0.075], [0.37, 0.27, 0.06]]) p.arc(IRON, e(u), SPRING - 0.62 + 0.55 - v, r * 0.66, r, -0.03, 0.03, 0, Math.PI * 2, 12);
  }
}

export function iron(p: Part) {
  girder(p, SOUTH);
  girder(p, NORTH);
  soffit(p, SOUTH, SF, 1);
  soffit(p, NORTH, NF, -1);
}
