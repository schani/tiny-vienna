import type { Pt2 } from '../../types';
import { area, Part, type V3, type Win } from './iconicKit';
import { courtWall } from './looshaus';
import { shrub, volute } from './palaceKit';
import { hang } from '../fronts/signs';

/**
 * Grabenhof, Graben 14–15 (Otto Wagner and Otto Thienemann, 1876), OSM 'r2480159' and 'r2480162'.
 * Fronts from reference/streets/heroes/grabenhof, roof from the city's LOD2.1 model and the 2025 orthophoto.
 */
const CREAM = '#d9d0c1';
const TRIM = '#e0d8ca';
const RUST = '#c6bcaa';
const GREY = 'slab#8b8983';
const MARBLE = '#a87e70';
const WOOD = '#54372c';
const GILT = 'metal#cda63f';
const URN = '#3f4644';
const ZINC = 'seam#a3adae';
const ZINC_DARK = 'seam#8d989a';

const PODIUM = 6.9;
const BAND = 16.7;
const EAVES = 25.9;

const E: Pt2 = [-31.52, -281.23];
const N: Pt2 = [-64.42, -312.38];
const W: Pt2 = [-95.42, -264.72];
const S: Pt2 = [-53.49, -249.89];
const e: Pt2 = [-31.9, -279.94];
const LEN = Math.hypot(N[0] - E[0], N[1] - E[1]);
const west = Math.hypot(W[0] - N[0], W[1] - N[1]);
const east = Math.hypot(e[0] - S[0], e[1] - S[1]);
const on = (a: Pt2, b: Pt2, s: number, d = 0): Pt2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [a[0] + x * s - z * d, a[1] + z * s + x * d];
};
const PAV = 7.8;
const bay = (LEN - 2 * PAV) / 8;
const R = 1.4;

const GRABEN = [3.5, ...Array.from({ length: 8 }, (_, i) => PAV + (i + 0.5) * bay), LEN - 3.9];
const sideArches = (from: number, to: number) => {
  const n = Math.round((to - from - 1) / 4.35);
  return Array.from({ length: n }, (_, i) => from + 0.7 + ((i + 0.5) * (to - from - 1)) / n);
};
const HABSBURG = sideArches(R - 0.1, west);
const BRAEUNER = sideArches(0, east);
/** arches whose heads are closed with a dark panel for the shop's name */
const NAMED = { habsburg: [0, 7], braeuner: [3, 5] };

/** ends of a 3.3 m stretch of wall centred on each named arch, [left, right] */
const around = (a: Pt2, b: Pt2, xs: number[]): Array<[Pt2, Pt2]> => xs.map((x) => [on(a, b, x - 1.65), on(a, b, x + 1.65)]);
export const grabenArches = around(E, N, GRABEN);
export const habsburgArches = around(N, W, NAMED.habsburg.map((i) => HABSBURG[i]));
export const braeunerArches = around(S, e, NAMED.braeuner.map((i) => BRAEUNER[i]));

/** rusticated arcade; the wall stands on the building line */
function arcade(p: Part, len: number, xs: number[], named: number[]) {
  const arches = xs.map((x): Win => ({ x, w: 2.4, lo: 0.2, hi: 4.75, arch: true }));
  p.wall(RUST, 0, len, 0.2, 6.3, arches, 0, 0.5);
  p.courses(RUST, 0, len, 0.75, 5.95, 0, 0.12, 0.47, arches.map((a) => ({ ...a, w: a.w + 0.1, hi: a.hi + 0.05 })), 0, 0.09);
  p.box(RUST, 0, xs[0] - 1.25, 0.2, 0.75, 0, 0.18);
  xs.forEach((x, i) => p.box(RUST, x + 1.25, i + 1 < xs.length ? xs[i + 1] - 1.25 : len, 0.2, 0.75, 0, 0.18));
  for (const i of named) {
    p.box('#1b1b1c', xs[i] - 1.2, xs[i] + 1.2, 3.42, 3.55, -0.4, -0.2);
    p.arc('#1b1b1c', xs[i], 3.55, 0.01, 1.2, -0.4, -0.2, 0, Math.PI, 11);
  }
  for (const a of arches) {
    p.pane(a, -0.46, '#1d1b1a', 2, 0, 0.1, '#5c6464');
    p.arc(RUST, a.x, a.hi - a.w / 2, a.w / 2, a.w / 2 + 0.55, 0, 0.17, 0, Math.PI, 11);
    p.prism(TRIM, [[a.x - 0.2, 4.7], [a.x + 0.2, 4.7], [a.x + 0.3, 5.6], [a.x - 0.3, 5.6]], 0, 0.28);
  }
}

function pilaster(p: Part, x: number, y0: number, y1: number, z: number, w = 0.7) {
  p.box(TRIM, x - w / 2 - 0.06, x + w / 2 + 0.06, y0, y0 + 0.25, z, z + 0.24);
  p.box(TRIM, x - w / 2, x + w / 2, y0 + 0.25, y1 - 0.6, z, z + 0.17);
  for (const d of [-0.18, 0, 0.18]) p.box(CREAM, x + d - 0.05, x + d + 0.05, y0 + 0.45, y1 - 0.7, z + 0.17, z + 0.2);
  p.box(CREAM, x - w / 2 - 0.02, x + w / 2 + 0.02, y1 - 0.6, y1 - 0.25, z, z + 0.24);
  p.box(TRIM, x - w / 2 - 0.12, x + w / 2 + 0.12, y1 - 0.25, y1, z, z + 0.32);
}

/** the two upper storeys: framed window with a hood, small window over it */
function top(p: Part, x: number, z: number) {
  const [a, b]: Win[] = [{ x, w: 1.35, lo: 17.75, hi: 19.5 }, { x, w: 1.15, lo: 20.8, hi: 22.35 }];
  for (const w of [a, b]) p.pane(w, z - 0.26, WOOD, 2, 0, 0.1, '#5b6468');
  p.surround(TRIM, a, z, 0.26, 0.12, 0);
  p.box(TRIM, x - 1.08, x + 1.08, 19.8, 20.1, z, z + 0.18);
  p.hood(TRIM, x, 1.15, 20.05, z, 0, 0.42);
  p.surround(TRIM, b, z, 0.24, 0.12, 0.14);
  return [a, b];
}

/** bay of the corner pavilions and side fronts: grey rusticated wall, windows between paired pilasters */
function grand(p: Part, x: number, z: number) {
  const [a, b]: Win[] = [{ x, w: 1.45, lo: 8, hi: 11 }, { x, w: 1.15, lo: 13.05, hi: 14.85 }];
  for (const w of [a, b]) p.pane(w, z - 0.26, WOOD, 2, 0, 0.1, '#5b6468');
  p.surround(TRIM, a, z, 0.28, 0.14, 0);
  p.box(CREAM, x - 0.95, x + 0.95, 11.28, 11.75, z, z + 0.16);
  p.hood(TRIM, x, 1.2, 11.7, z, 1, 0.45, 0.62);
  p.surround(TRIM, b, z, 0.24, 0.12, 0.14);
  p.balustrade(TRIM, x - 0.95, x + 0.95, PODIUM + 0.1, 0.95, z + 0.18, 0.26, 0.2);
  p.balustrade(TRIM, x - 0.95, x + 0.95, BAND + 0.1, 0.85, z + 0.18, 0.26, 0.2);
  return [a, b];
}

function pairs(p: Part, x: number, z: number) {
  p.box(CREAM, x - 1, x + 1, PODIUM, 9.3, z, z + 0.3);
  p.box(TRIM, x - 1.06, x + 1.06, 9.05, 9.3, z, z + 0.38);
  p.box(CREAM, x - 1, x + 1, BAND, 17.75, z, z + 0.26);
  for (const s of [-0.48, 0.48]) {
    pilaster(p, x + s, 9.3, 15.6, z);
    pilaster(p, x + s, 17.75, 23.1, z, 0.64);
  }
}

/** wall with grand bays at xs and paired pilasters at ps */
function greyFront(p: Part, x0: number, x1: number, z: number, xs: number[], ps: number[]) {
  const wins = xs.flatMap((x) => [...grand(p, x, z), ...top(p, x, z)]);
  for (const [y0, y1] of [[PODIUM, 12], [12, 15.6], [BAND, 20], [20, 23.2]]) p.wall(GREY, x0, x1, y0, y1, wins.filter((w) => w.lo > y0 && w.hi < y1), z, 0.28);
  p.box(CREAM, x0, x1, 15.6, BAND, z - 0.2, z);
  ps.forEach((x) => pairs(p, x, z));
}

/** eight bays of giant marble columns before a glazed two-storey front */
function colonnade(p: Part, x0: number, n: number, bay: number) {
  const x1 = x0 + n * bay;
  const back = -0.75;
  const xs = Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * bay);
  const big = xs.map((x): Win => ({ x, w: 2.6, lo: 7.5, hi: 10.75 }));
  const small = xs.flatMap((x) => [-0.72, 0.72].map((d): Win => ({ x: x + d, w: 1.1, lo: 12.1, hi: 14.55 })));
  p.wall(CREAM, x0, x1, PODIUM, 11.4, big, back, 0.25);
  p.wall(CREAM, x0, x1, 11.4, 15.3, small, back, 0.25);
  big.forEach((w) => p.pane(w, back - 0.22, WOOD, 4, 3, 0.09, '#77787a'));
  small.forEach((w) => {
    p.pane(w, back - 0.22, WOOD, 2, 0, 0.09, '#5b6468');
    p.box(GILT, w.x - 0.52, w.x + 0.52, 12.12, 12.6, back - 0.12, back - 0.02);
  });
  p.box(TRIM, x0, x1, 11.05, 11.35, back, back + 0.2);
  for (const x of xs) {
    p.box(TRIM, x - 0.14, x + 0.14, 12, 14.9, back, back + 0.16);
    p.balustrade(TRIM, x - 1.25, x + 1.25, PODIUM, 1, -0.05, 0.28, 0.24);
  }
  for (let i = 1; i < n; i++) {
    const x = x0 + i * bay;
    p.box(CREAM, x - 0.6, x + 0.6, PODIUM, 8.95, back, 0.22);
    p.box(TRIM, x - 0.66, x + 0.66, 8.95, 9.2, back, 0.3);
    p.lathe(CREAM, [[0.56, 9.2], [0.56, 9.35], [0.46, 9.5]], x, -0.3, 10);
    p.lathe(MARBLE, [[0.44, 9.5], [0.44, 11.4], [0.37, 14.85]], x, -0.3, 10);
    p.box(TRIM, x - 0.52, x + 0.52, 14.85, 15.05, -0.8, 0.2);
    for (const s of [-1, 1] as const) volute(p, TRIM, x + s * 0.42, 14.9, 0.06, 0.21, s, 0.2, 1.8);
    p.box(TRIM, x - 0.56, x + 0.56, 15.05, 15.3, -0.8, 0.24);
  }
  p.box(CREAM, x0, x1, 15.3, BAND, back, 0.02);
  p.box(TRIM, x0, x1, 15.75, 15.85, 0, 0.1);
  const wins = xs.flatMap((x) => top(p, x, -0.08));
  p.wall(GREY, x0, x1, BAND, 20, wins.filter((w) => w.hi < 20), -0.08, 0.28);
  p.wall(GREY, x0, x1, 20, 23.2, wins.filter((w) => w.lo > 20), -0.08, 0.28);
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * bay;
    p.box(CREAM, x - 0.42, x + 0.42, BAND, 17.75, -0.08, 0.2);
    pilaster(p, x, 17.75, 23.1, -0.08, 0.62);
  }
  for (const x of xs) {
    p.box(GILT, x - 1.38, x + 1.38, BAND + 0.12, BAND + 0.2, 0.05, 0.5);
    p.flat(GILT, x - 1.38, x + 1.38, BAND + 0.95, BAND + 1.07, 0.5);
    p.flat(GILT, x - 1.38, x + 1.38, BAND + 0.12, BAND + 0.26, 0.5);
    for (let k = 0; k < 11; k++) {
      const c = x - 1.25 + k * 0.25;
      p.arc(GILT, c, BAND + 0.6, 0.07, 0.17, 0.42, 0.5, 0, Math.PI * 2, 6);
    }
    for (const s of [-1, 1]) p.box(GILT, x + s * 1.38 - 0.03, x + s * 1.38 + 0.03, BAND + 0.12, BAND + 1.07, 0.02, 0.5);
  }
  p.box(TRIM, (x0 + x1) / 2 - 3.1, (x0 + x1) / 2 + 3.1, 15.35, 16.25, 0, 0.62);
  p.text('#4a4038', 'GRABEN · HOF', (x0 + x1) / 2, 15.55, 0.52, 0.62, 0.06, 7.6);
}

const PODIUM_LINE: Pt2[] = [[0, 6.2], [0.14, 6.25], [0.2, 6.5], [0.42, 6.6], [0.48, 6.82], [0, PODIUM]];
const BAND_LINE: Pt2[] = [[0, 16], [0.12, 16.05], [0.16, 16.3], [0.5, 16.42], [0.58, 16.62], [0, BAND + 0.02]];
const CORNICE: Pt2[] = [[0, 23.05], [0.12, 23.1], [0.14, 23.6], [0.26, 23.7], [0.3, 24.3], [0.45, 24.45], [0.5, 24.75], [1.2, 24.85], [1.28, 25.25], [1.42, 25.6], [1.42, 25.75], [-0.6, EAVES]];

function urn(p: Part, x: number, z: number, y: number) {
  p.lathe(URN, [[0.24, y], [0.2, y + 0.12], [0.44, y + 0.3], [0.5, y + 0.55], [0.4, y + 0.68], [0, y + 0.72]], x, z, 8);
}

export function buildGrabenhof(): Part {
  const p = new Part();
  // Graben
  p.on(E, N, (q) => {
    arcade(q, LEN - R, GRABEN, GRABEN.map((_, i) => i));
    // square boards on the piers
    for (const [i, col] of [[1, '#19191a'], [2, '#19191a'], [3, '#3a1c1e'], [4, '#a3272b'], [6, '#26382c'], [7, '#26382c']] as const) {
      const x = (GRABEN[i] + GRABEN[i + 1]) / 2;
      q.box(col, x - 0.05, x + 0.05, 4.2, 5.1, 0.3, 1.15);
      q.box('#19191a', x - 0.03, x + 0.03, 5.1, 5.16, 0, 1.15);
    }
    hang(q, { w: 1.7, h: 1.4, s: ['', 'MaxMara'], m: '#1f1e20', ink: '#e8e4da', fill: 0.42, gap: 0.2 }, (GRABEN[0] + GRABEN[1]) / 2, 6.05, 0.3);
    hang(q, { w: 1.75, h: 1.55, s: ['BB', 'BIJOU BRIGITTE'], m: '#24272b', ink: '#e8e8e4', fill: 0.62, gap: 0.2 }, (GRABEN[2] + GRABEN[3]) / 2, 6.3, 0.3);
    colonnade(q, PAV, 8, bay);
    greyFront(q, 0, PAV, 0.35, [3.75], [1.1, 6.5]);
    greyFront(q, LEN - PAV, LEN - R + 0.1, 0.35, [LEN - 4.1], [LEN - 6.6, LEN - 1.6]);
    for (const [x, a, b] of [[PAV, 0.35, -0.8], [LEN - PAV, -0.8, 0.35]]) q.on([x, a], [x, b], (w, l) => w.flat(CREAM, 0, l, PODIUM, 24, 0));
    // carved ends of the pavilions over the colonnade
    q.box(TRIM, PAV - 0.02, PAV + 0.5, PODIUM, 15.3, -0.75, 0.05);
    q.box(TRIM, LEN - PAV - 0.5, LEN - PAV + 0.02, PODIUM, 15.3, -0.75, 0.05);
  });

  // side streets: the bay of the corner carried on
  const sideFront = (a: Pt2, b: Pt2, from: number, to: number, xs: number[], named: number[]) => p.on(a, b, (q) => {
    const step = xs[1] - xs[0];
    const wall = new Part();
    arcade(wall, to - from, xs.map((x) => x - from), named);
    q.add(wall, from, 0, 0);
    greyFront(q, from, to, 0.35, xs, xs.slice(0, -1).map((x) => x + step / 2));
  });
  sideFront(N, W, R - 0.1, west, HABSBURG, NAMED.habsburg);
  sideFront(S, e, 0, east, BRAEUNER, NAMED.braeuner);

  // rounded corner to the west, blunt one to the east
  const bend: Pt2[] = [];
  const [c0, c1] = [on(E, N, LEN - R), on(N, W, R)];
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const mix = (k: 0 | 1) => (1 - t) ** 2 * c0[k] + 2 * t * (1 - t) * N[k] + t * t * c1[k];
    bend.push([mix(0), mix(1)]);
  }
  const corner = (pts: Pt2[]) => {
    p.run(pts, [[0, 0.2], [0, 6.3]], RUST);
    for (let y = 0.75; y < 5.8; y += 0.473) p.run(pts, [[0, y], [0.12, y], [0.12, y + 0.38], [0, y + 0.38]], RUST);
    p.run(pts, [[0.35, PODIUM], [0.65, PODIUM], [0.65, 9.05], [0.72, 9.1], [0.72, 9.3], [0.35, 9.32]], CREAM);
    p.run(pts, [[0.35, 9.3], [0.35, 15.6]], GREY);
    p.run(pts, [[0.35, 15.6], [0.35, BAND], [0.6, BAND], [0.6, 17.75], [0.35, 17.78]], CREAM);
    p.run(pts, [[0.35, 17.75], [0.35, 23.2]], GREY);
  };
  corner(bend);
  corner([e, E]);

  // mouldings follow the pavilions
  const line = (z: number): Pt2[] => [on(S, e, 0, 0.35), on(S, e, east, 0.35), on(E, N, 0, 0.35), on(E, N, PAV, 0.35), on(E, N, PAV, z), on(E, N, LEN - PAV, z), on(E, N, LEN - PAV, 0.35),
    ...bend.map(([x, z2], i): Pt2 => {
      const [a, b] = [bend[Math.max(0, i - 1)], bend[Math.min(5, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [x - ((b[1] - a[1]) / l) * 0.35, z2 + ((b[0] - a[0]) / l) * 0.35];
    }), on(N, W, west, 0.35)];
  p.run(line(0).map((q) => q), PODIUM_LINE, TRIM);
  p.run(line(0), BAND_LINE, TRIM);
  p.run(line(-0.08), CORNICE, TRIM);
  for (const [a, b, s0, s1, z] of [[E, N, 0, PAV, 0.35], [E, N, PAV, LEN - PAV, -0.08], [E, N, LEN - PAV, LEN - R, 0.35], [N, W, R, west, 0.35], [S, e, 0, east, 0.35]] as Array<[Pt2, Pt2, number, number, number]>)
    p.on(a, b, (q) => {
      q.dentils(TRIM, s0 + 0.1, s1 - 0.1, 24.42, 24.84, z + 0.3, z + 1.1, 0.62, 0.26);
      q.dentils(CREAM, s0, s1, 24.05, 24.25, z + 0.2, z + 0.4, 0.3, 0.16);
      q.dentils(TRIM, s0, s1, 16.18, 16.38, z + 0.1, z + 0.36, 0.3, 0.16);
    });

  // balustrade with bowls, solid blocks over the pavilions
  const attic = (q: Part, x0: number, x1: number, n: number, z: number) => {
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) q.balustrade(TRIM, x0 + i * step + 0.4, x0 + (i + 1) * step - 0.4, EAVES, 1, z, 0.36, 0.3);
    for (let i = 0; i <= n; i++) {
      q.box(TRIM, x0 + i * step - 0.4, x0 + i * step + 0.4, EAVES, EAVES + 1.12, z - 0.3, z + 0.3, true);
      urn(q, x0 + i * step, z, EAVES + 1.12);
    }
  };
  p.on(E, N, (q) => {
    attic(q, PAV + bay / 2, LEN - PAV - bay / 2, 7, 0.2);
    for (const [a, b] of [[PAV, PAV + bay / 2], [LEN - PAV - bay / 2, LEN - PAV]]) q.balustrade(TRIM, a + 0.1, b - 0.4, EAVES, 1, 0.2, 0.36, 0.3);
    for (const [a, b] of [[0, 2.3], [PAV - 2.2, PAV + 0.1], [LEN - PAV - 0.1, LEN - PAV + 2.2], [LEN - 2.4, LEN - 0.6]]) {
      q.box(TRIM, a, b, EAVES, EAVES + 1.45, 0, 0.75, true);
      q.box(TRIM, a - 0.08, b + 0.08, EAVES + 1.45, EAVES + 1.6, -0.08, 0.83, true);
      urn(q, (a + b) / 2, 0.38, EAVES + 1.6);
    }
    for (const [a, b] of [[2.3, PAV - 2.2], [LEN - PAV + 2.2, LEN - 2.4]]) q.balustrade(TRIM, a, b, EAVES, 1, 0.5, 0.34, 0.3);
  });
  p.on(N, W, (q) => attic(q, 3.4, west - 0.5, 13, 0.5));
  p.on(S, e, (q) => attic(q, 0.5, east - 2.4, 8, 0.5));
  p.run(bend, [[0.7, EAVES], [0.7, EAVES + 1.45], [0.78, EAVES + 1.46], [0.78, EAVES + 1.6], [-0.4, EAVES + 1.6], [-0.4, EAVES]], TRIM);

  // terraces behind the balustrade, metal roofs over them
  const out: Pt2[] = [on(E, N, 0), on(E, N, LEN - R), on(N, W, R), W, [-85.61, -256.64], [-78.92, -250.84], [-76.08, -254.18], [-80.95, -258.16], [-77.1, -264.69], [-73.79, -262.8], [-67.9, -259.45], [-65.64, -262.89], [-61.83, -260.02], [-63.84, -256.95], S, e];
  const yard: Pt2[] = [[-61.71, -279.86], [-67, -283.34], [-71.88, -275.43], [-66.81, -272.24], [-62.49, -269.26], [-57.41, -277.23]];
  const shafts: Pt2[][] = [[[-64.09, -294.14], [-61.25, -291.73], [-62.58, -290.07], [-65.59, -291.85]], [[-58.91, -263.43], [-56.19, -267.34], [-54.72, -266.19], [-57.55, -262.43]], [[-43.92, -276.52], [-42.97, -277.94], [-45.75, -280.9], [-47.16, -279.44]], [[-57.7, -289.08], [-56.26, -290.73], [-51.79, -286.44], [-53.39, -284.81]]];
  p.volume(out, 20, EAVES, '#b9ae98', null, [yard, ...shafts]);
  const roofs: V3[][] = [
    // Graben and its two corners
    [[-39.84, -279.31, 30.95], [-34.93, -280.24, 27.21], [-49.7, -294.45, 27.6], [-52.25, -291.78, 31.1]],
    [[-52.25, -291.78, 31.1], [-49.7, -294.45, 27.6], [-64.75, -308.94, 28.01], [-63.84, -302.93, 31.18]],
    [[-63.84, -302.93, 31.18], [-64.75, -308.94, 28.01], [-80.04, -285.34, 28.01], [-76.66, -283.14, 31.18]],
    [[-54.95, -251.01, 27.21], [-34.93, -280.24, 27.21], [-39.84, -279.31, 30.95], [-57.84, -253.03, 30.95]],
    // Habsburgergasse, higher towards the back
    [[-94.9, -264.4, 26.3], [-92.19, -262.01, 30.31], [-77.95, -283.99, 30.31], [-80.6, -285.7, 26.3]],
    [[-92.19, -262.01, 30.31], [-89.79, -259.96, 31.16], [-75.34, -282.28, 31.16], [-77.95, -283.99, 30.31]],
    [[-89.79, -259.96, 31.16], [-87.4, -257.91, 30.31], [-72.73, -280.58, 30.31], [-75.34, -282.28, 31.16]],
    [[-73.8, -287.57, 31.18], [-76.66, -283.14, 31.18], [-69.93, -278.75, 29.02], [-67.06, -283.18, 29.01], [-73.02, -287.06, 30.93]],
    // courtyard slopes
    [[-76.68, -274.46, 30.31], [-69.02, -269.47, 30.31], [-67, -272.31, 25.06], [-71.93, -275.66, 24.9]],
    [[-72.73, -280.58, 30.31], [-76.68, -274.46, 30.31], [-71.93, -275.66, 24.9], [-69.93, -278.75, 24.91]],
    [[-59.59, -282.81, 28.86], [-53.75, -279.01, 28.86], [-57.49, -277.15, 24.2], [-61.68, -279.86, 24.2]],
    [[-57.84, -253.03, 30.95], [-63.42, -256.96, 27.28], [-61.55, -259.73, 27.27], [-55.95, -255.79, 30.95]],
    [[-78.92, -250.73, 29.67], [-76.24, -254.37, 26.32], [-82.33, -259.5, 26.34], [-84.79, -255.69, 29.69]],
  ];
  p.faces(roofs, (_, s) => (s > 0.3 ? ZINC : ZINC_DARK), EAVES, '#cbc6b8');
  const flats: V3[][] = [
    [[-39.84, -279.31, 30.95], [-52.52, -291.51, 30.95], [-54.75, -289.17, 30.95], [-51.92, -286.45, 30.95], [-53.46, -284.85, 30.95], [-56.24, -287.53, 30.95], [-59.59, -282.81, 30.95], [-53.75, -279.01, 30.95], [-60.66, -268.19, 30.95], [-67, -272.31, 30.95], [-71.79, -265.56, 30.95], [-69.39, -263.84, 30.95], [-70.67, -262.04, 30.95], [-67.55, -259.87, 30.95], [-65.65, -262.67, 30.95], [-61.52, -259.77, 30.95], [-55.95, -255.79, 30.95]],
    [[-73.02, -287.06, 30.93], [-61.68, -279.86, 30.93], [-56.24, -287.53, 30.93], [-57.7, -288.94, 30.93], [-56.17, -290.54, 30.93], [-54.75, -289.17, 30.93], [-52.25, -291.78, 30.93], [-63.84, -302.93, 30.93]],
    [[-77.38, -267.14, 30.31], [-71.59, -265.42, 30.31], [-69.02, -269.47, 30.31], [-76.68, -274.46, 30.31], [-80.23, -268.99, 30.31]],
    [[-87.4, -257.91, 28.21], [-84.79, -255.69, 28.21], [-82.33, -259.5, 28.21], [-78.77, -266.03, 28.21], [-73.83, -262.28, 28.21], [-70.67, -262.04, 28.21], [-71.59, -265.42, 28.21], [-77.38, -267.14, 28.21], [-80.23, -268.99, 28.21]],
  ];
  p.faces(flats, () => 'slab#a9b1ae', EAVES, '#cbc6b8');
  for (const s of shafts.slice(0, 3)) {
    const ring = area(s) > 0 ? s : [...s].reverse();
    p.volume(ring, 30.9, 31.12, '#2c3233', '#8a9190');
  }

  // plant, chimneys and terrace furniture
  const ry = Math.atan2(E[1] - N[1], N[0] - E[0]);
  p.plant(-62.5, -297.9, 31, 2.9, 2.9, ry, 2, 2, 1.6);
  p.plant(-59.3, -292.7, 31, 2.7, 1.5, ry, 2, 1, 1.3);
  p.plant(-60.9, -288.8, 31, 2.7, 1.5, ry, 2, 1, 1.3);
  p.plant(-51, -285.4, 31, 2.2, 1.6, ry, 2, 1, 1.2);
  const vents: Pt2[] = [[-60.4, -295.2], [-57.4, -293.7], [-55, -291.7], [-54.2, -290.7], [-53, -289.5]];
  for (const [x, z] of vents) p.chimney(x, z, 30.9, 31.9, 0.8, 0.9, ry, '#c9cdca');
  for (const [x, z, w] of [[-58.1, -299.6, 1.2], [-55.1, -294.9, 1.2], [-51.1, -291.4, 1.1], [-46.2, -286, 1.9], [-42.6, -282.5, 1.7]]) p.chimney(x, z, 30.4, 32.6, w, 0.7, ry, '#a99a88');
  const rw = Math.atan2(W[0] - N[0], W[1] - N[1]);
  const re = Math.atan2(S[0] - e[0], S[1] - e[1]);
  for (const [x, z, l] of [[-65.3, -300.1, 2.4], [-70.9, -291.2, 1.5], [-73.4, -286.9, 1.4], [-76.3, -280.4, 1.6], [-80.6, -272.4, 2.6], [-86, -265.8, 2.8]]) p.chimney(x, z, 30.2, 32.5, 0.8, l, rw, '#a99a88');
  for (const [x, z, l] of [[-45.4, -276.2, 1.5], [-47.7, -271.4, 1.6], [-50.7, -265.6, 1.7], [-56.4, -258.6, 1.5]]) p.chimney(x, z, 30.6, 32.5, 0.8, l, re, '#a99a88');
  p.volume([[-50.4, -280.8], [-45.4, -277.8], [-44.3, -279.4], [-49, -283.2]], 30.9, 31.5, '#b9c0bd', '#9aa3a1');
  p.on(on(E, N, 24, -2.2), on(E, N, 31, -2.2), (q, l) => {
    for (const x of [0, 4.2]) q.quad('#dcdad2', [x, 27.9, 0.6], [x + 3.2, 27.9, 0.6], [x + 3.2, 28.6, -0.9], [x, 28.6, -0.9]);
    q.flat('warm#5d6a6e', 0, l, 26.2, 27.8, -0.85);
  });
  p.parasol(-43.4, -267.1, EAVES, 2.9, 2.9, re, '#e4dcc8');
  p.parasol(-49.6, -258.2, EAVES, 1.8, 1.8, re, '#ecebe5');
  p.parasol(-52, -254.6, EAVES, 1.8, 1.8, re, '#ecebe5');
  for (const [x, z] of [[-41.5, -269.4], [-46.9, -261.5], [-45.9, -262.8], [-40, -271.9], [-47.8, -260.2], [-39.1, -273]]) shrub(p, '#5a7347', [x, 26.6, z], [0.65, 0.8, 0.65]);

  // courtyard and party walls
  const walls = (ring: Pt2[], inner: boolean, skip = 0) => {
    const o = area(ring) > 0 === inner ? [...ring].reverse() : ring;
    o.forEach((a, i) => i >= skip && p.on(a, o[(i + 1) % o.length], (q, l) => (l > 4 ? courtWall(q, l, 0.2, inner ? 30.9 : EAVES, 4, '#d9d3c3') : q.flat('#d9d3c3', 0, l, 0.2, inner ? 30.9 : EAVES, 0))));
  };
  walls(yard, true);
  for (let i = 3; i < 14; i++) p.on(out[i], out[i + 1], (q, l) => (l > 5 ? courtWall(q, l, 0.2, EAVES, 4, '#d9d3c3') : q.flat('#d9d3c3', 0, l, 0.2, EAVES, 0)));
  return p;
}
