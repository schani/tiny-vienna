import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { crownedShield } from '../../heroes/edgeKit';
import { scroll } from '../../heroes/palaceKit';
import { festoon, mask, wreath } from '../../heroes/ringOrnament';
import { along, mirrored } from '../parlament/order';
import { ARCH, archHoles, archWindow, blocks, CELLAR, cellarWindow, corbel, crossPanes, eaves, FIELD, GILT, GLASS, IRON, JOINT, L, level, LOFT, loftWindow, lowerCornice, MAIN, mainHoles, mainWindow, MEZZ, mezzHole, mezzWindow, middleCornice, once, out, painted, PALE, parapet, pilaster, raise, ROUGH, SHAFT, UPPER, upperCornice, upperHoles, upperWindow, WALL, wedges, WOOD } from './members';

/** The four street fronts without the portico. The building is the same on both sides of its axis, so one half is drawn and mirrored. */

const x0 = 14.1;
/** outline of the upper storeys, from the portico round the corner to the middle of the back */
const FRONT = -2.4;
const SIDE = 54.7;
const BACK = -81.5;
const body: Pt2[] = [[x0, FRONT], [46.95, FRONT], [46.95, -1.33], [55.85, -1.33], [55.85, -10.2], [SIDE, -10.2], [SIDE, -74.5], [55.7, -74.5], [55.7, -82.6], [46.9, -82.6], [46.9, BACK], [9.9, BACK], [9.9, -82.75], [5.95, -82.75], [5.95, -82.95], [0, -82.95]];
/** the same with the balconies that stand on columns or brackets */
const balconies: Pt2[] = [
  [x0, FRONT], [46.95, FRONT], [46.95, -1.33], [48.7, -1.33], [48.7, 0], [54.1, 0], [54.1, -1.33], [55.85, -1.33], [55.85, -3.1], [57.17, -3.1], [57.17, -8.45], [55.85, -8.45], [55.85, -10.2], [SIDE, -10.2],
  [SIDE, -37.8], [56.05, -37.8], [56.05, -46.1], [SIDE, -46.1], [SIDE, -74.5], [55.7, -74.5], [55.7, -75.6], [56.85, -75.6], [56.85, -80.7], [55.7, -80.7], [55.7, -82.6],
  [53.85, -82.6], [53.85, -83.6], [48.55, -83.6], [48.55, -82.6], [46.9, -82.6], [46.9, BACK], [9.9, BACK], [9.9, -82.75], [5.95, -82.75], [5.95, -82.95], [0, -82.95],
];
/** where doors cut the plinth in the back: middle and half width */
const PORTAL = 28.28;

export interface Storeys { arch?: number[]; mezz?: number[]; main?: number[]; upper?: number[]; cellar?: number[]; pil?: number[]; /** openings and what the blocks leave free, for things drawn elsewhere */ low?: Win[]; mid?: Win[]; high?: Win[]; lowFree?: Win[]; midFree?: Win[]; highFree?: Win[]; edge?: number }

/** walls of one stretch from the ground to the painted cove, with its windows */
export function storeys(q: Part, l: number, o: Storeys) {
  const { arch = [], mezz = arch, main = arch, upper = main, cellar = arch, pil = [], low = [], mid = [], high = [], lowFree = [], midFree = [], highFree = [], edge = 0 } = o;
  const doors = low.filter((w) => w.lo < L.ground - 0.3).map((w): Win => ({ ...w, arch: false, hi: L.ground }));
  const cells = [...cellar.map((x): Win => ({ x, ...CELLAR })), ...doors];
  q.wall(PALE, 0, l, L.foot, L.ground, cells, 0, 0.42);
  const plinth = [...cellar.map((x): Win => ({ x, w: CELLAR.w + 0.24, lo: 0, hi: CELLAR.hi + 0.04 })), ...lowFree];
  blocks(q, 0, l, 0.3, 1.18, 0, plinth, { h: 0.44, d: 0.11 });
  blocks(q, 0, l, 2.12, 2.7, 0, lowFree, { h: 0.29, len: 1.9, d: 0.08 });
  for (const x of cellar) cellarWindow(q, x);

  const arches = [...arch.map((x): Win => ({ x, ...ARCH, arch: true })), ...low.map((w) => ({ ...w, lo: Math.max(w.lo, L.ground) }))];
  q.wall(PALE, 0, l, L.ground, L.string, arches, 0, 0.4);
  const rings = [...arch.flatMap(archHoles), ...lowFree];
  // the corners of the pavilions are built of heavier stones
  const zones: Array<[number, number, number, number]> = edge ? [[0, edge, 0.2, 1.4], [edge + 0.05, l - edge - 0.05, 0.09, 1.1], [l - edge, l, 0.2, 1.4]] : [[0, l, 0.08, 1.12]];
  const second = [...mezz.map(mezzHole), ...lowFree];
  for (const [a, b, d, len] of zones) {
    blocks(q, a, b, L.ground + 0.02, L.spring, 0, rings, { h: 0.468, d, len });
    blocks(q, a, b, L.spring, L.string - 0.05, 0, rings, { h: 0.44, d, len });
    blocks(q, a, b, L.mezz + 0.03, L.corbel - 0.26, 0, second, { h: 0.42, d, len });
  }
  for (const x of arch) archWindow(q, x);
  q.wall(PALE, 0, l, L.string, L.corbel, [...mezz.map((x): Win => ({ x, ...MEZZ })), ...low.filter((w) => w.lo > 7)], 0, 0.38);
  for (const x of mezz) mezzWindow(q, x);

  q.flat(PALE, 0, l, L.corbel, L.main, 0);
  const piers = (y0: number, y1: number): Win[] => pil.map((x) => ({ x, w: 0.62, lo: y0, hi: y1 }));
  q.wall(JOINT, 0, l, L.main, L.order, [...main.map((x): Win => ({ x, ...MAIN })), ...mid], 0, 0.36);
  blocks(q, 0, l, L.main + 0.04, L.order - 0.02, 0, [...main.flatMap(mainHoles), ...midFree, ...piers(12, 18)], { h: 0.42, len: 0.92, d: 0.022, m: FIELD, gap: 0.045, flat: true });
  for (const x of main) mainWindow(q, x);
  q.wall(JOINT, 0, l, L.order, L.beam, [...upper.map((x): Win => ({ x, ...UPPER })), ...high], 0, 0.36);
  blocks(q, 0, l, L.upper + 0.04, L.beam - 0.02, 0, [...upper.flatMap(upperHoles), ...highFree, ...piers(19, 23)], { h: 0.42, len: 0.92, d: 0.022, m: FIELD, gap: 0.045, flat: true });
  for (const x of upper) upperWindow(q, x);
  for (const x of pil) {
    pilaster(q, x, 0.56, L.main, L.order);
    pilaster(q, x, 0.5, L.upper, L.beam, 0.1);
    q.box(PALE, x - 0.42, x + 0.42, L.floor, L.main, 0, 0.16);
  }
}

/** smooth column on a carved drum, as under the balconies */
function porchColumn(p: Part, x: number, z: number, y0: number, y1: number, r: number) {
  p.box(PALE, x - r * 1.45, x + r * 1.45, y0, y0 + 0.14, z - r * 1.45, z + r * 1.45, true);
  p.lathe(PALE, [[r * 1.4, y0 + 0.14], [r * 1.42, y0 + 0.24], [r * 1.2, y0 + 0.34], [r * 1.12, y0 + 0.4], [r * 1.12, y0 + 1.72], [r * 1.24, y0 + 1.78], [r * 1.26, y0 + 1.9], [r * 1.1, y0 + 1.96]], x, z, 14);
  // garland and mask round the drum
  for (const a of [0, 1, 2, 3]) {
    const q = new Part();
    q.detail(0.15, () => {
      festoon(q, PALE, -r * 0.75, r * 0.75, y0 + 1.5, r * 1.0, 0.34, 0.075);
      mask(q, PALE, 0, y0 + 1.42, r * 1.08, 0.3);
    });
    p.add(q, x, 0, z, (a * Math.PI) / 2 + Math.PI / 4);
  }
  p.lathe(SHAFT, [[r, y0 + 1.96], [r, y0 + 3.6], [r * 0.95, y0 + 5], [r * 0.87, y1 - 0.62]], x, z, 16);
  p.lathe(PALE, [[r * 0.94, y1 - 0.62], [r * 0.98, y1 - 0.55], [r * 0.88, y1 - 0.5], [r * 0.88, y1 - 0.34], [r * 1.0, y1 - 0.3], [r * 1.22, y1 - 0.18]], x, z, 16);
  p.box(PALE, x - r * 1.35, x + r * 1.35, y1 - 0.18, y1, z - r * 1.35, z + r * 1.35, true);
}

/** porch before a wall at z = 0: high base with a parapet, columns at `cols`, ceiling; `half` is half its width, d its depth */
function porch(q: Part, c: number, half: number, d: number, cols: number[]) {
  const z = d - 0.52;
  const [a, b] = [c - half, c + half];
  const ring: Pt2[] = [[a, 0], [a, d], [b, d], [b, 0]];
  const face = (path: Pt2[], y0: number, y1: number, m: Mat) => along(q, path, (f, l) => f.flat(m, 0, l, y0, y1, 0));
  face(ring, L.foot, 3.02, PALE);
  along(q, ring, (f, l, i) => {
    const mid = i === 1 ? [l / 2 - 0.5, l / 2 + 0.5].map((x): Win => ({ x, w: 0.8, lo: 0.3, hi: 1.08 })) : [];
    blocks(f, 0, l, 0.3, 1.2, 0, mid, { h: 0.45, d: 0.14 });
    for (const w of mid) {
      f.flat('glass#2d3539', w.x - 0.34, w.x + 0.34, 0.34, 1.06, 0.02);
      f.surround(PALE, { x: w.x, w: 0.68, lo: 0.34, hi: 1.06 }, 0, 0.08, 0.06, 0.06);
      f.detail(0.05, () => { for (let k = -2; k < 3; k++) f.box(IRON, w.x + k * 0.12 - 0.013, w.x + k * 0.12 + 0.013, 0.34, 1.06, 0.03, 0.05); });
    }
  });
  q.run(ring, [[0.14, L.foot], [0.14, 0.24], [0, 0.3]], PALE);
  q.run(ring, [[0, 1.18], [0.12, 1.24], [0.14, 1.38], [0.05, 1.46], [0.05, 2.0], [0.12, 2.06], [0.12, 2.16], [0, 2.2]], PALE);
  q.run(ring, [[0, 2.9], [0.08, 2.94], [0.1, 3.02], [0, 3.05]], PALE);
  level(q, PALE, [[a, 0], [b, 0], [b, d], [a, d]], 3.05);
  // pedestals with openwork between them
  const w = 0.62;
  for (const x of cols) q.box(PALE, x - w, x + w, 3.05, 3.86, 0.02, d - 0.02, true);
  const gaps = cols.slice(1).map((x, i): Pt2 => [cols[i] + w, x - w]).filter(([s, e]) => e - s > 0.3);
  for (const [s, e] of gaps) q.balustrade(PALE, s, e, 3.05, 0.81, z, 0.42, 0.3);
  q.run(ring, [[-0.02, 3.86], [0.1, 3.9], [0.12, 4.0], [-0.5, 4.02]], PALE);
  for (const x of cols) {
    porchColumn(q, x, z, 4.0, L.corbel - 0.24, 0.4);
    // answering pilaster on the wall
    q.box(PALE, x - 0.4, x + 0.4, 4.0, L.corbel - 0.26, 0, 0.12);
  }
  // beam and ceiling under the balcony
  q.box(PALE, a + 0.05, b - 0.05, L.corbel - 0.24, L.corbel, z - 0.4, z + 0.42, true);
  for (const x of [a + 0.4, b - 0.4]) q.box(PALE, x - 0.35, x + 0.35, L.corbel - 0.24, L.corbel, 0, z, true);
  level(q, PALE, ring, L.corbel - 0.02, false, 1.5);
  level(q, '#cfc8b8', ring, L.floor, true);
  parapet(q, [[a + 0.2, 0.2], [a + 0.2, d - 0.16], [b - 0.2, d - 0.16], [b - 0.2, 0.2]], L.floor, 0.98, PALE, 0.4, 2.6);
}

/** ground floor and mezzanine of a pavilion: twin arched lights in one arch, coupled lights over them */
export function twinBay(q: Part, c: number) {
  const twin = [c - 0.5, c + 0.5];
  // twin arched lights in one arch, a wreath in the field over them
  for (const x of twin) {
    q.pane({ x, w: 0.8, lo: L.ground, hi: 5.62, arch: true }, -0.34, WOOD, 1, 3, 0.08, GLASS);
    q.arc(PALE, x, 5.22, 0.4, 0.49, 0, 0.08);
    q.pane({ x, w: 0.72, lo: 8.1, hi: 9.8 }, -0.32, WOOD, 1, 2, 0.08, GLASS);
  }
  for (const x of [c - 0.99, c, c + 0.99]) {
    q.box(PALE, x - 0.1, x + 0.1, L.ground, 5.12, 0, 0.09);
    q.box(PALE, x - 0.14, x + 0.14, 5.12, 5.26, 0, 0.13);
  }
  q.arc(PALE, c, L.spring, 1.05, 1.22, 0, 0.1);
  q.detail(0.1, () => wreath(q, PALE, c, 6.0, 0.05, 0.2));
  wedges(q, ROUGH, c, L.spring, 1.28, 1.92, 0.01, 0.12, 11);
  q.surround(PALE, { x: c, w: 1.72, lo: 8.1, hi: 9.8 }, 0, 0.2, 0.08, 0.1);
  corbel(q, PALE, c, 9.1, 9.8, 0, 0.14, 0.2);
  q.box(PALE, c - 0.09, c + 0.09, 8.1, 9.1, -0.02, 0.08);
}
export const twinHoles = (c: number): { low: Win[]; free: Win[] } => ({
  low: [-0.5, 0.5].flatMap((d): Win[] => [{ x: c + d, w: 0.8, lo: L.ground, hi: 5.62, arch: true }, { x: c + d, w: 0.72, lo: 8.1, hi: 9.8 }]),
  free: [{ x: c, w: 2.1, lo: L.ground, hi: L.spring }, { x: c, w: 3.9, lo: 0, hi: L.spring + 1.95, arch: true }, { x: c, w: 2.2, lo: 7.9, hi: 10.2 }],
});

/** one side of a corner pavilion; c is the middle of its window, `on` what carries the balcony */
function pavilion(q: Part, l: number, c: number, on: 'columns' | 'brackets', d: number) {
  const { low, free } = twinHoles(c);
  const door: Win = { x: c, w: 1.3, lo: 11.52, hi: 15.45 };
  const four: Win = { x: c, w: 1.5, lo: UPPER.lo, hi: UPPER.hi };
  const wide = on === 'brackets' ? [c] : [];
  storeys(q, l, {
    cellar: wide, low, mid: [{ ...door, lo: L.main }], high: [four], edge: 1.5,
    lowFree: free,
    midFree: [{ x: c, w: 3.0, lo: 12, hi: 16.4 }, { x: c, w: 2.4, lo: 16.4, hi: 17.7 }], highFree: upperHoles(c),
  });
  twinBay(q, c);
  // door to the balcony between two small columns, shield in the gable
  q.flat(WOOD, c - 0.65, c + 0.65, L.floor, door.lo, -0.02);
  crossPanes(q, c, door.w, L.main + 0.02, 14.4, door.hi);
  q.box(PALE, c - 0.65, c + 0.65, 14.3, 14.5, -0.3, 0);
  corbel(q, PALE, c, 14.5, 15.45, -0.25, 0.2, 0.18);
  q.surround(PALE, { ...door, lo: L.floor }, 0, 0.2, 0.09, 0);
  for (const s of [-1, 1]) {
    const x = c + s * 1.14;
    q.box(PALE, x - 0.24, x + 0.24, L.floor, 12.42, 0, 0.5);
    q.column(PALE, x, 0.25, 12.42, 15.5, 0.15, 10, 0.36);
    q.box(PALE, x - 0.24, x + 0.24, 15.5, 16.05, 0, 0.46);
    q.box(PALE, x - 0.29, x + 0.29, 15.95, 16.05, 0, 0.52);
  }
  q.box(PALE, c - 0.9, c + 0.9, 15.62, 16.75, 0, 0.12);
  const crest: Pt2[] = [[-1.5, 16.05], [-1.5, 16.24], [0, 17.22], [1.5, 16.24], [1.5, 16.05], [0.86, 16.05], [0, 16.62], [-0.86, 16.05]];
  // gable open at its foot: two sloping beams
  q.prism(PALE, [crest[0], crest[7], crest[6], crest[2], crest[1]].map(([x, y]): Pt2 => [x + c, y]), 0, 0.5);
  q.prism(PALE, [crest[5], crest[4], crest[3], crest[2], crest[6]].map(([x, y]): Pt2 => [x + c, y]), 0, 0.5);
  q.detail(0.12, () => {
    wreath(q, PALE, c, 16.02, 0.14, 0.4, 0.08);
    crownedShield(q, GILT, c, 15.7, 0.13, 0.62);
  });
  // four lights in a stone cross
  crossPanes(q, c, four.w, four.lo, 20.66, four.hi);
  q.add(once('cross', (p) => {
    p.box(PALE, -0.75, 0.75, 20.56, 20.76, -0.3, -0.03);
    p.box(PALE, -0.09, 0.09, UPPER.lo, UPPER.hi, -0.3, -0.02);
    corbel(p, PALE, 0, 20.76, UPPER.hi, -0.05, 0.12, 0.17);
    p.surround(PALE, { x: 0, w: 1.5, lo: UPPER.lo, hi: UPPER.hi }, 0, 0.26, 0.1, 0);
    p.box(PALE, -1.12, 1.12, 19.27, 19.44, 0, 0.22);
    for (const s of [-1, 1]) {
      p.box(PALE, s * 0.88 - 0.1, s * 0.88 + 0.1, 19.12, 19.27, 0, 0.16);
      corbel(p, PALE, s * 0.92, 21.82, 22.05, 0, 0.2, 0.14);
    }
    p.hood(PALE, 0, 1.06, 22.05, 0, 0, 0.32);
  }), c, 0, 0);
  // two broad pilasters at the corners, two slim ones by the window
  for (const [x, w] of [[0.44, 0.86], [c - 2.02, 0.56], [c + 2.02, 0.56], [l - 0.44, 0.86]]) {
    pilaster(q, x, w, L.main, L.order, 0.14);
    pilaster(q, x, w - 0.06, L.upper, L.beam, 0.12);
    q.box(PALE, x - w * 0.62, x + w * 0.62, L.floor, L.main, 0, 0.2);
  }
  if (on === 'columns') porch(q, c, 2.68, d, [c - 2.05, c + 2.05]);
  else {
    for (const s of [-1, 1]) scroll(q, PALE, c + s * 1.85, 9.35, L.corbel + 0.3, 0, d + 0.1, 0.62);
    level(q, PALE, [[c - 2.65, 0], [c + 2.65, 0], [c + 2.65, d], [c - 2.65, d]], L.corbel - 0.02, false, 1.5);
    level(q, '#cfc8b8', [[c - 2.65, 0], [c + 2.65, 0], [c + 2.65, d], [c - 2.65, d]], L.floor);
    parapet(q, [[c - 2.45, 0.2], [c - 2.45, d - 0.16], [c + 2.45, d - 0.16], [c + 2.45, 0.2]], L.floor, 0.98, PALE, 0.4, 2.5);
  }
}

/** middle of a side front: porch on two pairs of columns, three windows between columns over it */
function sideMiddle(q: Part, c: number) {
  porch(q, c, 4.12, 1.35, [c - 3.35, c - 2.05, c + 2.05, c + 3.35]);
  for (const x of [c - 1.35, c, c + 1.35]) {
    const o = { x, w: 0.86, lo: L.main, hi: 15.5 };
    q.pane({ ...o, hi: 14.5 }, -0.32, WOOD, 2, 1, 0.07, GLASS);
    q.pane({ ...o, lo: 14.7 }, -0.32, WOOD, 1, 1, 0.07, GLASS);
    q.box(PALE, x - 0.43, x + 0.43, 14.5, 14.7, -0.3, 0);
    q.surround(PALE, o, 0, 0.12, 0.07, 0);
    // window of the storey above
    const u = { x, w: 0.86, lo: UPPER.lo, hi: UPPER.hi };
    q.pane({ ...u, hi: 20.66 }, -0.32, WOOD, 1, 1, 0.07, GLASS);
    q.pane({ ...u, lo: 20.86 }, -0.32, WOOD, 1, 1, 0.07, GLASS);
    q.box(PALE, x - 0.43, x + 0.43, 20.66, 20.86, -0.3, 0);
  }
  for (const s of [-1.5, -0.5, 0.5, 1.5]) {
    const x = c + s * 1.35;
    q.box(PALE, x - 0.24, x + 0.24, L.floor, 12.5, 0, 0.52);
    q.column(PALE, x, 0.26, 12.5, 15.7, 0.17, 10, 0.4);
    q.box(PALE, x - 0.25, x + 0.25, 15.7, 16.3, 0, 0.5);
    corbel(q, PALE, x, 20.86, UPPER.hi, -0.02, 0.12, 0.17);
    q.box(PALE, x - 0.1, x + 0.1, UPPER.lo, 20.86, -0.02, 0.06);
  }
  q.box(PALE, c - 2.2, c + 2.2, 15.7, 16.3, 0, 0.16);
  q.run([[c - 2.3, 0], [c - 2.3, 0.5], [c + 2.3, 0.5], [c + 2.3, 0]], [[0, 16.24], [0.06, 16.3], [0.2, 16.4], [0.22, 16.52], [-0.5, 16.56]], PALE);
  q.surround(PALE, { x: c, w: 3.72, lo: UPPER.lo, hi: UPPER.hi }, 0, 0.24, 0.1, 0);
  q.box(PALE, c - 2.2, c + 2.2, 19.27, 19.44, 0, 0.22);
  q.hood(PALE, c, 2.15, 22.05, 0, 0, 0.32);
  // ground floor and mezzanine behind the columns
  for (const x of [c - 1.35, c, c + 1.35]) {
    q.pane({ x, w: 0.95, lo: L.ground, hi: 5.9, arch: true }, -0.34, WOOD, 2, 2, 0.07, GLASS);
    q.surround(PALE, { x, w: 0.95, lo: L.ground, hi: 5.9, arch: true }, 0, 0.14, 0.07, 0);
    q.pane({ x, w: 0.95, lo: 8.1, hi: 9.75 }, -0.32, WOOD, 2, 1, 0.07, GLASS);
    q.surround(PALE, { x, w: 0.95, lo: 8.1, hi: 9.75 }, 0, 0.14, 0.07, 0.08);
  }
}

/** two leaves with panels and handles; y0 to y1, w wide about x */
export function leaves(p: Part, x: number, w: number, y0: number, y1: number, z: number, m: Mat = '#5a3120') {
  p.flat(m, x - w / 2, x + w / 2, y0, y1, z);
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4;
    const k = w / 4 - 0.1;
    for (const [a, b] of [[0.06, 0.3], [0.35, 0.66], [0.71, 0.95]]) {
      const [u, v] = [y0 + (y1 - y0) * a, y0 + (y1 - y0) * b];
      p.box(m, c - k, c + k, u, v, z, z + 0.03);
      p.box('#6b3c28', c - k + 0.08, c + k - 0.08, u + 0.08, v - 0.08, z + 0.03, z + 0.06);
    }
    p.ball(GILT, [x + s * 0.09, y0 + 1.05, z + 0.08], 0.04, 6);
  }
  p.box(m, x - 0.03, x + 0.03, y0, y1, z, z + 0.05);
}

/** jambs and vault of a deep arched doorway from z1 back to z0: the wall itself is not so thick */
function jambs(q: Part, x: number, r: number, lo: number, spring: number, z0: number, z1: number) {
  for (const s of [-1, 1]) q.quad(PALE, ...([[x + s * r, lo, s < 0 ? z1 : z0], [x + s * r, lo, s < 0 ? z0 : z1], [x + s * r, spring, s < 0 ? z0 : z1], [x + s * r, spring, s < 0 ? z1 : z0]] as [V3, V3, V3, V3]), 0.8);
  q.arc(PALE, x, spring, r - 0.012, r + 0.1, z0, z1);
}

/** arched door of the back; r is half its width */
function gate(q: Part, x: number, r: number, crown: number, y0: number) {
  const s = crown - r;
  leaves(q, x, r * 2, y0, 3.5, -0.5);
  q.box(WOOD, x - r, x + r, 3.4, 3.7, -0.56, -0.4);
  q.pane({ x, w: r * 2, lo: 3.7, hi: crown, arch: true }, -0.52, WOOD, 3, 2, 0.08, GLASS);
  jambs(q, x, r, y0, s, -0.56, -0.2);
  q.arc(PALE, x, s, r, r + 0.2, 0, 0.12);
  for (const e of [-1, 1]) q.box(PALE, x + e * (r + 0.1) - 0.1, x + e * (r + 0.1) + 0.1, L.foot, s, 0, 0.12);
}

/** doorway in the long back wings: an arch between piers under a cornice */
function sideDoor(q: Part, x: number) {
  gate(q, x, 0.95, 5.95, -0.1);
  for (const s of [-1, 1]) {
    const [a, b] = [x + s * 1.2, x + s * 1.95].sort((u, v) => u - v);
    q.box(PALE, a, b, L.foot, 0.5, 0, 0.32);
    q.box(PALE, a + 0.06, b - 0.06, 0.5, 6.5, 0, 0.24);
    blocks(q, a + 0.06, b - 0.06, 0.6, 6.2, 0.24, [], { h: 0.5, d: 0.07, len: 2 });
    q.box(PALE, a, b, 6.3, 6.5, 0, 0.32);
    corbel(q, PALE, (a + b) / 2, 6.5, 7.15, 0.02, 0.4, 0.34);
  }
  q.box(PALE, x - 1.95, x + 1.95, 6.5, 7.15, 0, 0.14);
  q.hood(PALE, x, 2.0, 7.1, 0, 0, 0.62);
  corbel(q, PALE, x, 5.85, 6.55, 0.05, 0.22, 0.34);
}

/** middle block of the back, right half: z = 0 is the wall between x = 5.95 and the axis */
function backMiddle(p: Part) {
  p.on([9.9, -82.75], [5.95, -82.75], (q, l) => {
    storeys(q, l, { arch: [2.6], pil: [0.62], lowFree: [{ x: 0.6, w: 1.1, lo: -1, hi: 11 }] });
    blocks(q, 0.08, 1.12, 0.3, L.corbel - 0.3, 0, [], { h: 0.46, d: 0.17, len: 2 });
  });
  p.on([5.95, -82.95], [0, -82.95], (q, l) => {
    // x runs towards the axis: door at 3.6 from it, half of the great portal at the end
    const at = (x: number) => l - x;
    const r = 1.0;
    storeys(q, l, {
      cellar: [], arch: [], mezz: [at(3.6)], main: [at(3.6)], upper: [at(3.6)], pil: [at(5.45), at(1.95)],
      low: [{ x: at(3.6), w: 1.7, lo: -0.3, hi: 6.3, arch: true }, { x: at(0), w: r * 2, lo: -0.3, hi: 6.55, arch: true }, { x: at(0) - 0.5, w: 0.75, lo: 8.1, hi: 9.8 }],
      lowFree: [{ x: at(3.6), w: 2.1, lo: -1, hi: 5.45 }, { x: at(3.6), w: 3.1, lo: 0, hi: 5.45 + 1.55, arch: true }, { x: at(0), w: 3.2, lo: -1, hi: 7.9 }, { x: at(0), w: 2.6, lo: 7.9, hi: 10.2 }, { x: at(5.45), w: 1.0, lo: -1, hi: 11 }, { x: at(1.95), w: 0.95, lo: -1, hi: 11 }],
      mid: [{ x: at(0), w: 2.1, lo: MAIN.lo, hi: MAIN.hi }], midFree: [{ x: at(0), w: 3.0, lo: 12, hi: 18 }],
      high: [{ x: at(0), w: 1.6, lo: UPPER.lo, hi: UPPER.hi }], highFree: [{ x: at(0), w: 2.4, lo: 19, hi: 22.4 }],
    });
    for (const x of [5.45, 1.95]) blocks(q, at(x) - 0.45, at(x) + 0.45, 0.3, L.corbel - 0.3, 0, [], { h: 0.46, d: 0.17, len: 2 });
    gate(q, at(3.6), 0.85, 6.3, -0.1);
    wedges(q, ROUGH, at(3.6), 5.45, 1.08, 1.52, 0.01, 0.1, 9);
    for (const x of [5.05]) {
      // lantern beside the door
      q.box(IRON, at(x) - 0.03, at(x) + 0.03, 4.0, 4.08, 0.1, 0.5);
      q.lathe('glow#efe6cf', [[0.1, 3.62], [0.17, 4.0], [0.1, 4.05]], at(x), 0.5, 6);
      for (let i = 0; i < 6; i++) { const [c, n] = [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]; q.limb(IRON, [at(x) + c * 0.1, 3.6, 0.5 + n * 0.1], [at(x) + c * 0.175, 4.0, 0.5 + n * 0.175], 0.012, 0.012, 4); }
      q.lathe(IRON, [[0.2, 4.0], [0.07, 4.18], [0, 4.3]], at(x), 0.5, 6);
    }
    // downpipe in the corner
    q.limb('#5b5e5c', [0.1, 0.3, 0.12], [0.1, L.beam + 1.4, 0.12], 0.07, 0.07, 8);
  });
}

/** what lies on the axis of the back, drawn whole */
function backAxis(): Part {
  const q = new Part();
  const m = PALE;
  // door under a small gable inside the arch, glass above it
  leaves(q, 0, 1.6, -0.1, 3.9, -0.62);
  for (const s of [-1, 1]) q.box(m, s * 0.9 - 0.1, s * 0.9 + 0.1, L.foot, 4.35, -0.62, -0.2);
  q.box(m, -1, 1, 3.9, 4.35, -0.62, -0.22);
  q.prism(m, [[-0.95, 4.35], [0.95, 4.35], [0, 4.98]], -0.5, -0.14);
  q.pane({ x: 0, w: 2, lo: 4.35, hi: 6.55, arch: true }, -0.6, WOOD, 4, 2, 0.07, GLASS);
  jambs(q, 0, 1, -0.1, 5.55, -0.66, -0.2);
  q.arc(m, 0, 5.55, 1, 1.18, 0, 0.12);
  q.arc(m, 0, 5.55, 1.18, 1.42, 0, 0.22);
  for (const s of [-1, 1]) {
    q.box(m, s * 1.24 - 0.2, s * 1.24 + 0.2, L.foot, 0.6, 0, 0.3);
    q.box(m, s * 1.24 - 0.17, s * 1.24 + 0.17, 0.6, 5.35, 0, 0.2);
    q.box(m, s * 1.24 - 0.22, s * 1.24 + 0.22, 5.35, 5.56, 0, 0.28);
  }
  corbel(q, m, 0, 6.5, 7.3, 0.05, 0.3, 0.36);
  // coupled lights of the mezzanine
  for (const s of [-1, 1]) q.pane({ x: s * 0.5, w: 0.75, lo: 8.1, hi: 9.8 }, -0.32, WOOD, 1, 2, 0.08, GLASS);
  q.surround(m, { x: 0, w: 1.75, lo: 8.1, hi: 9.8 }, 0, 0.24, 0.08, 0.1);
  corbel(q, m, 0, 9.0, 9.8, 0, 0.16, 0.2);
  q.box(m, -0.09, 0.09, 8.1, 9.0, -0.02, 0.09);
  // three lights with a stone cross, the arms of the empire over them
  for (const x of [-0.7, 0, 0.7]) {
    const w = x ? 0.56 : 0.62;
    q.pane({ x, w, lo: MAIN.lo, hi: 14.5 }, -0.32, WOOD, 1, 1, 0.07, GLASS);
    q.pane({ x, w, lo: 14.72, hi: MAIN.hi }, -0.32, WOOD, 1, 1, 0.07, GLASS);
  }
  for (const x of [-0.37, 0.37]) q.box(m, x - 0.07, x + 0.07, MAIN.lo, MAIN.hi, -0.3, 0.02);
  q.box(m, -1.05, 1.05, 14.5, 14.72, -0.3, -0.03);
  q.surround(m, { x: 0, w: 2.1, lo: MAIN.lo, hi: MAIN.hi }, 0, 0.24, 0.1, 0.14);
  q.hood(m, 0, 1.42, 15.95, 0, 0, 0.4);
  for (const s of [-1, 1]) corbel(q, m, s * 1.2, 15.4, 15.95, 0.05, 0.3, 0.24);
  crownedShield(q, GILT, 0, 16.24, 0.1, 1.25);
  for (const s of [-1, 1]) q.detail(0.14, () => { q.limb(m, [s * 0.95, 16.25, 0.12], [s * 0.6, 16.85, 0.16], 0.14, 0.11, 7); q.ball(m, [s * 0.55, 17.05, 0.18], 0.12, 7); q.limb(m, [s * 0.95, 16.25, 0.12], [s * 1.2, 16.62, 0.1], 0.05, 0.03, 6); });
  // four lights of the top storey
  crossPanes(q, 0, 1.6, UPPER.lo, 20.66, UPPER.hi);
  q.box(m, -0.8, 0.8, 20.56, 20.76, -0.3, -0.02);
  q.box(m, -0.09, 0.09, UPPER.lo, UPPER.hi, -0.3, -0.01);
  q.surround(m, { x: 0, w: 1.6, lo: UPPER.lo, hi: UPPER.hi }, 0, 0.26, 0.1, 0);
  q.box(m, -1.2, 1.2, 19.27, 19.44, 0, 0.22);
  q.hood(m, 0, 1.12, 22.05, 0, 0, 0.32);
  const p = new Part();
  p.add(q, 0, 0, -82.95, Math.PI);
  return p;
}

const wing = Array.from({ length: 9 }, (_, i) => 1.2 + i * 3.66);
const sideWing = [...Array.from({ length: 8 }, (_, i) => 1.4 + i * 3.5), ...Array.from({ length: 8 }, (_, i) => 37.65 + i * 3.6)];
const SIDE_MID = 31.75;
const backWing = Array.from({ length: 11 }, (_, i) => 1.7 + i * 3.364);
const pairs = (list: number[], d: number) => list.flatMap((x) => [x - d, x + d]);

/** arcade under the eaves on a straight wall */
function loft(q: Part, l: number, axes: number[]) {
  q.wall(WALL, 0, l, L.ledge - 0.4, L.eaves + 0.02, axes.map((x): Win => ({ x, ...LOFT, arch: true })), 0, 0.34);
  for (const x of axes) loftWindow(q, x);
  painted(q, 0, l, L.eaves - 0.15, 0.17, 0);
  // the lower band runs from light to light
  let from = 0;
  for (const x of [...axes, l + 0.74]) {
    painted(q, from, x - 0.74, L.arc - 0.02, 0.15, 0);
    from = x + 0.74;
  }
}

export function fronts(): Part {
  const p = new Part();
  const edges = body.slice(1).map((b, i): [Pt2, Pt2] => [body[i], b]);
  const on = (i: number, draw: (q: Part, l: number) => void) => p.on(...edges[i], draw);
  on(0, (q, l) => storeys(q, l, { arch: wing, pil: [...wing.slice(1).map((x) => x - 1.83), wing[8] + 1.72] }));
  on(2, (q, l) => pavilion(q, l, 4.45, 'columns', 1.33));
  on(3, (q, l) => pavilion(q, l, 4.43, 'columns', 1.32));
  on(5, (q, l) => {
    const three = (lo: number, hi: number, w: number, arch = false) => [-1.35, 0, 1.35].map((d): Win => ({ x: SIDE_MID + d, w, lo, hi, arch }));
    storeys(q, l, {
      arch: sideWing, low: [...three(L.ground, 5.9, 0.95, true), ...three(8.1, 9.75, 0.95)], mid: three(L.main, 15.5, 0.86), high: three(UPPER.lo, UPPER.hi, 0.86),
      lowFree: [{ x: SIDE_MID, w: 4.1, lo: L.ground, hi: 6.2 }, { x: SIDE_MID, w: 4.1, lo: 7.9, hi: 10.2 }], midFree: [{ x: SIDE_MID, w: 4.9, lo: 12, hi: 16.6 }], highFree: [{ x: SIDE_MID, w: 4.4, lo: 19, hi: 22.4 }],
    });
    sideMiddle(q, SIDE_MID);
  });
  on(7, (q, l) => pavilion(q, l, 3.65, 'columns', 1.15));
  on(8, (q, l) => pavilion(q, l, 4.5, 'brackets', 1.0));
  on(10, (q, l) => {
    const c = 46.9 - PORTAL;
    storeys(q, l, {
      arch: backWing.filter((_, i) => i !== 5), mezz: backWing, main: backWing,
      low: [{ x: c, w: 1.9, lo: -0.3, hi: 5.95, arch: true }], lowFree: [{ x: c, w: 4.1, lo: -1, hi: 7.5 }],
    });
    sideDoor(q, c);
  });
  backMiddle(p);
  // narrow returns beside the blocks that stand forward
  for (const i of [1, 4, 6, 9, 11, 13]) on(i, (q, l) => {
    for (const [y0, y1, m] of [[L.foot, L.main, PALE], [L.main, L.beam, JOINT]] as const) q.flat(m, 0, l, y0, y1, 0);
    if (l < 0.6) return;
    blocks(q, 0, l, 0.3, 1.18, 0, [], { h: 0.44, d: 0.11 });
    blocks(q, 0, l, L.ground + 0.02, L.string - 0.05, 0, [], { h: 0.46, d: 0.1 });
    blocks(q, 0, l, L.mezz + 0.03, L.corbel - 0.26, 0, [], { h: 0.42, d: 0.1 });
  });

  // plinth and strings; the doors at the back cut them
  const cut = (x: number, z: number, r: number): [Pt2, Pt2] => [[x + r, z], [x - r, z]];
  const [a, b] = cut(PORTAL, BACK, 1.15);
  const [c, d] = cut(3.6, -82.95, 1.05);
  const low: Pt2[][] = [[...body.slice(0, 11), a], [b, ...body.slice(11, 15), c], [d, [1.4, -82.95]]];
  for (const path of low) {
    p.run(path, [[0.13, L.foot], [0.13, 0.2], [0.05, 0.27], [0, 0.28]], PALE);
    p.run(path, [[0, 1.2], [0.08, 1.24], [0.1, 1.36], [0.04, 1.42], [0.04, 2.0], [0.09, 2.04], [0, 2.1]], PALE);
    p.run(path, [[0, L.sill], [0.09, L.sill + 0.04], [0.14, L.sill + 0.14], [0.14, L.sill + 0.24], [0, L.ground]], PALE);
  }
  p.run(body, [[0, L.string - 0.03], [0.08, L.string], [0.1, L.string + 0.12], [0.05, L.string + 0.16], [0.05, L.string + 0.26], [0.13, L.string + 0.3], [0.13, L.mezz], [0, L.mezz + 0.02]], PALE);
  p.run(body, [[0, L.main - 0.2], [0.09, L.main - 0.15], [0.1, L.main - 0.02], [0, L.main + 0.02]], PALE);
  lowerCornice(p, balconies);
  middleCornice(p, body);
  upperCornice(p, body);
  // ledges over what stands before the wall of the arcade
  for (const [u0, u1, w0, w1] of [[46.95, 55.85, -2.4, -1.33], [SIDE, 55.85, -10.2, -2.4], [SIDE, 55.7, BACK, -74.5], [46.9, 55.7, -82.6, BACK], [5.95, 9.9, -82.75, BACK], [0, 5.95, -82.95, BACK]]) level(p, '#6f7a75', [[u0, w0], [u1, w0], [u1, w1], [u0, w1]], L.ledge);
  const top: Pt2[] = [[x0, FRONT], [SIDE, FRONT], [SIDE, BACK], [0, BACK]];
  const back = 46.9;
  p.on(top[0], top[1], (q, l) => loft(q, l, [...pairs(wing, 0.915), 51.4 - x0 - 0.95, 51.4 - x0 + 0.95]));
  p.on(top[1], top[2], (q, l) => loft(q, l, [2.4, 4.3, ...pairs(sideWing, 0.89).map((x) => x + 7.8), ...[-1.5, 0, 1.5].map((d) => SIDE_MID + 7.8 + d), 74.8, 76.7]));
  p.on(top[2], top[3], (q, l) => loft(q, l, [SIDE - 51.2 - 0.95, SIDE - 51.2 + 0.95, ...pairs(backWing, 0.841).map((x) => x + SIDE - back), ...[6.7, 3.3, 1.98, 0.66].map((x) => SIDE - x)]));
  eaves(p, top);
  // bars that hold the snow on the eaves
  p.detail(0.05, () => along(p, out(top, 0.2), (q, l) => {
    q.box(IRON, 0, l, L.top + 0.34, L.top + 0.37, -0.015, 0.015, true);
    for (let x = 0.6; x < l; x += 1.2) q.box(IRON, x - 0.012, x + 0.012, L.top, L.top + 0.36, -0.012, 0.012, true);
  }));

  const whole = new Part();
  whole.add(p, 0, 0, 0);
  whole.add(mirrored(p), 0, 0, 0);
  whole.add(backAxis(), 0, 0, 0);
  return raise(whole);
}
