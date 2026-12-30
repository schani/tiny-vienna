import type { Pt2 } from '../../types';
import { archWindow, bays, bend, corinthian, entablature, hoodWindow, joints, lines, pilaster, quoins } from './eastKit';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { shrub } from './palaceKit';
import { mask } from './ringOrnament';

/** Etablissement Ronacher, Seilerstätte 9 */

const WALL = '#9c8371';
const TRIM = '#aa9585';
const LINE = '#7d675a';
const STONE = '#8d786c';
const FRAME = '#6f6a66';
const PANE = '#46525a';
const GLASS = 'sky#9fc0c6';
const STEEL = '#5d6a70';
const ZINC = 'seam#b9c0c2';
const GRAVEL = '#a89a88';
const DOOR = '#4d4038';

/** heights over the pavement */
const FOOT = 0.2;
const F1 = 6.6;
const SILL = 7.9;
const EAVE = 16.4;
const ATTIC = 20.5;
const TOWER = 22.7;
const DECK = 22.6;

const N0: Pt2 = [377.9, 87.8];
const N1: Pt2 = [359.6, 102];
const W0: Pt2 = [359.6, 115.7];
const S0: Pt2 = [407.4, 153.3];
const E0: Pt2 = [427, 126.4];
/** middle of the rotunda and its radius at street level */
const MID: Pt2 = [359.9, 108.8];
const R = 5.5;
/** plan of the glazed storey on the roof */
const HALL: Pt2[] = [[384.1, 92], [362.3, 109.1], [405.5, 143.1], [417.9, 127.3], [419.3, 119.7]];

const along = (a: Pt2, b: Pt2, t: number, out = 0): Pt2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [a[0] + u * t - v * out, a[1] + v * t + u * out];
};

/** cornice over the ground floor and the parapet with balusters under the windows */
function belt(p: Part, x0: number, x1: number, z: number, wins: number[], w: number) {
  p.box(TRIM, x0, x1, F1 - 0.55, F1 - 0.4, z, z + 0.08);
  p.box(TRIM, x0, x1, F1 - 0.22, F1 - 0.1, z, z + 0.22);
  p.box(TRIM, x0, x1, F1 - 0.1, F1 + 0.04, z, z + 0.36);
  p.box(TRIM, x0, x1, SILL - 0.18, SILL, z, z + 0.16);
  for (const x of wins) {
    p.flat(LINE, x - w / 2, x + w / 2, F1 + 0.3, SILL - 0.24, z + 0.02);
    for (const c of bays(x - w / 2, x + w / 2, 5)) p.lathe(TRIM, [[0.05, F1 + 0.3], [0.1, F1 + 0.55], [0.05, SILL - 0.2]], c, z + 0.1, 4, -Math.PI / 2, Math.PI / 2);
  }
}

/** the two upper storeys of a bay: window under a gable, window over a sill on brackets */
function upper(p: Part, x: number, z: number, w = 1.15): Win[] {
  const [a, b]: Win[] = [{ x, w, lo: SILL, hi: 10.6 }, { x, w, lo: 12.15, hi: 14.35 }];
  p.pane(a, z - 0.26, FRAME, 2, 3, 0.07, PANE);
  p.surround(TRIM, a, z, 0.17, 0.08, 0);
  p.hood(TRIM, x, w / 2 + 0.3, 10.84, z, 1, 0.34, 0.42);
  p.pane(b, z - 0.26, FRAME, 2, 3, 0.07, PANE);
  p.surround(TRIM, b, z, 0.17, 0.08, 0);
  p.box(TRIM, x - w / 2 - 0.3, x + w / 2 + 0.3, 11.98, 12.15, z, z + 0.3);
  for (const s of [-1, 1]) p.box(TRIM, x + s * (w / 2 + 0.1) - 0.09, x + s * (w / 2 + 0.1) + 0.09, 11.68, 11.98, z, z + 0.22);
  p.box(TRIM, x - w / 2 - 0.28, x + w / 2 + 0.28, 14.62, 14.74, z, z + 0.2);
  return [a, b];
}

function walls(p: Part, x0: number, x1: number, z: number, y0: number, y1: number, wins: Win[], cut: number) {
  p.wall(WALL, x0, x1, y0, cut, wins.filter((w) => w.lo < cut), z);
  p.wall(WALL, x0, x1, cut, y1, wins.filter((w) => w.lo >= cut), z);
}

function mainCornice(p: Part, x0: number, x1: number, z: number) {
  entablature(p, TRIM, [[x0, z], [x1, z]], 14.95, EAVE, 0.85, false, 0.42);
}

/** small round-headed windows of the storey over the main cornice */
function attic(p: Part, x0: number, x1: number, z: number, wins: number[], y1 = ATTIC, w = 0.95) {
  const list = wins.map((x): Win => ({ x, w, lo: 17.35, hi: 19.35, arch: true }));
  p.wall(WALL, x0, x1, EAVE, y1 - 0.4, list, z);
  for (const o of list) archWindow(p, TRIM, o, z, 0.24, FRAME, PANE, 0.16);
  p.box(TRIM, x0, x1, 17.12, 17.3, z, z + 0.12);
  p.run([[x0, z], [x1, z]], [[0.06, y1 - 0.5], [0.16, y1 - 0.42], [0.48, y1 - 0.2], [0.52, y1 - 0.04], [0, y1]], TRIM);
}

/** ground floor of the wings: tall and low windows between flat pilasters */
function shopBays(p: Part, x0: number, x1: number, n: number) {
  const list = bays(x0, x1, n);
  const wins = list.flatMap((x): Win[] => [{ x, w: 1.2, lo: 0.75, hi: 3.3 }, { x, w: 1.2, lo: 4.3, hi: 5.65 }]);
  walls(p, x0, x1, 0, FOOT, F1, wins, 3.8);
  for (const o of wins) {
    p.pane(o, -0.26, FRAME, 2, o.lo > 4 ? 0 : 3, 0.07, PANE);
    p.surround(TRIM, o, 0, 0.12, 0.06, 0.12);
    if (o.lo > 4) p.box(TRIM, o.x - 0.5, o.x + 0.5, 3.86, 4.02, 0, 0.12);
  }
  for (const x of lines(x0, x1, n).slice(1, -1)) p.pilaster(TRIM, x, 0.46, FOOT + 0.5, F1 - 0.55, 0, 0.14, 0.4);
  p.box(STONE, x0, x1, FOOT, FOOT + 0.5, 0, 0.12);
}

/** ground floor of a tower: one arch in blocks */
function archBase(p: Part, x0: number, x1: number, door: boolean) {
  const x = (x0 + x1) / 2;
  const o: Win = { x, w: 1.75, lo: FOOT + (door ? 0 : 0.9), hi: 5.1, arch: true };
  p.wall(WALL, x0, x1, FOOT, F1, [o], 0, 0.5);
  p.courses(WALL, x0, x1, FOOT + 0.7, F1 - 0.6, 0, 0.14, 0.52, [{ ...o, w: 2.7, hi: 5.6 }], 0.95);
  p.box(STONE, x0, x - 1.1, FOOT, FOOT + 0.7, 0, 0.2);
  p.box(STONE, x + 1.1, x1, FOOT, FOOT + 0.7, 0, 0.2);
  p.pane(o, -0.45, FRAME, 2, 3, 0.09, PANE);
  p.arc(TRIM, x, 4.22, 0.9, 1.25, 0, 0.16);
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.1 - 0.22, x + s * 1.1 + 0.22, 4, 4.22, 0, 0.18);
  p.prism(TRIM, [[x - 0.13, 5], [x + 0.13, 5], [x + 0.22, 5.65], [x - 0.22, 5.65]], 0, 0.3);
  if (door) p.box(FRAME, x - 0.86, x + 0.86, 3, 3.16, -0.45, -0.32);
}

/** the storeys of a tower above the main cornice on its four sides; `open` lists the sides with a window */
function towerTop(p: Part, ring: Pt2[], open: number[]) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    p.on(a, b, (q, l) => {
      const o: Win = { x: l / 2, w: 1.2, lo: 17.9, hi: 20.6, arch: true };
      const has = open.includes(i);
      q.wall(WALL, 0, l, EAVE - 0.5, 21.2, has ? [o] : [], 0);
      if (has) {
        archWindow(q, TRIM, o, 0, 0.26, FRAME, PANE, 0.2);
        for (const c of bays(l / 2 - 0.6, l / 2 + 0.6, 4)) q.lathe(TRIM, [[0.05, 17.05], [0.1, 17.3], [0.05, 17.7]], c, 0.06, 4);
      }
      q.box(TRIM, 0, l, 16.75, 16.95, 0, 0.1);
      q.box(TRIM, 0, l, 17.7, 17.86, 0, 0.12);
      pilaster(q, TRIM, 0.38, 0.52, 17.86, 21.1, 0, 0.12, 'corinthian');
      pilaster(q, TRIM, l - 0.38, 0.52, 17.86, 21.1, 0, 0.12, 'corinthian');
    });
  });
  entablature(p, TRIM, ring, 21.1, TOWER, 0.7, true, 0.4);
  p.volume(offset(ring, 0.02, true), 21, TOWER, ZINC, null);
}

function portico(p: Part) {
  // t runs along the Seilerstätte from the north-east; the porch stands 1.05 m forward
  const [x0, x1, z] = [4.6, 18.5, 1.05];
  const cols = [5.3, 6.4, 9.83, 13.27, 16.7, 17.8];
  const arches = [8.1, 11.55, 15];
  const doors = arches.map((x): Win => ({ x, w: 1.9, lo: FOOT, hi: 4.9, arch: true }));
  p.wall(WALL, x0, x1, FOOT, F1, doors, z, 0.6);
  p.courses(WALL, x0, x1, FOOT + 0.7, F1 - 0.6, z, 0.15, 0.52, doors.map((o) => ({ ...o, w: 2.5, hi: 5.2 })), 1.05);
  for (const o of doors) {
    p.pane(o, z - 0.55, DOOR, 2, 3, 0.12, PANE);
    p.arc(TRIM, o.x, 3.95, 0.96, 1.3, z, z + 0.17);
    p.prism(TRIM, [[o.x - 0.13, 4.8], [o.x + 0.13, 4.8], [o.x + 0.22, 5.5], [o.x - 0.22, 5.5]], z, z + 0.32);
  }
  for (const [a, b] of [[x0, 7.1], [9.1, 10.55], [12.55, 14], [16, x1]]) p.box(STONE, a, b, FOOT, FOOT + 0.7, z, z + 0.2);
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
    const side: V3[] = [[x, FOOT, z], [x, FOOT, 0], [x, F1, 0], [x, F1, z]];
    p.quad(WALL, ...((s > 0 ? side : [...side].reverse()) as [V3, V3, V3, V3]));
  }
  // glass canopy over the doors
  p.box('glass#a9bcc0', 6.6, 16.5, 3.42, 3.5, z, z + 2.3);
  p.box('#dfe2e1', 6.5, 16.6, 3.4, 3.62, z + 2.3, z + 2.38, true);
  for (const x of lines(6.6, 16.5, 6)) p.box(STEEL, x - 0.04, x + 0.04, 3.3, 3.42, z, z + 2.3);
  for (const x of [6.8, 16.3]) p.limb(STEEL, [x, 5.2, z + 0.1], [x, 3.6, z + 2.1], 0.03, 0.03, 4);

  const path: Pt2[] = [[x0, 0], [x0, z], [x1, z], [x1, 0]];
  p.run(path, [[0.02, F1 - 0.55], [0.1, F1 - 0.5], [0.12, F1 - 0.25], [0.36, F1 - 0.1], [0.38, F1 + 0.04], [0, F1 + 0.06]], TRIM);
  p.volume([[x0, 0], [x1, 0], [x1, z], [x0, z]], F1 - 0.1, F1 + 0.05, STONE, null);
  for (const [a, b] of [[4.75, 6.95], [9.4, 10.26], [12.84, 13.7], [16.15, 18.35]]) p.box(TRIM, a, b, F1, SILL - 0.05, 0.1, z + 0.02);
  for (const [a, b] of [[6.95, 9.4], [10.26, 12.84], [13.7, 16.15]]) p.balustrade(TRIM, a, b, F1 + 0.02, 1.25, z - 0.25, 0.32, 0.24);
  for (const x of cols) corinthian(p, TRIM, x, z - 0.42, SILL - 0.05, 14.95, 0.4, false, 12);

  // wall behind the columns
  const tall = arches.map((x): Win => ({ x, w: 1.9, lo: SILL - 0.9, hi: 12.3, arch: true }));
  p.wall(WALL, x0, x1, F1, 15, tall, -0.35);
  for (const o of tall) {
    archWindow(p, TRIM, o, -0.35, 0.3, FRAME, PANE, 0.34, 3);
    p.box(LINE, o.x - 1.15, o.x + 1.15, 12.95, 14.45, -0.35, -0.3);
    p.surround(TRIM, { x: o.x, w: 2.2, lo: 13, hi: 14.4 }, -0.35, 0.12, 0.12, 0.1);
  }
  for (const x of cols) pilaster(p, TRIM, x, 0.7, SILL, 14.95, -0.35, 0.1, 'corinthian');
  p.flat(WALL, x0, x1, 14.9, 15, z - 0.8);
  p.volume([[x0, -0.35], [x1, -0.35], [x1, z - 0.05], [x0, z - 0.05]], 14.9, 15, WALL, null);
  p.quad(TRIM, [x0, 14.95, -0.35], [x1, 14.95, -0.35], [x1, 14.95, z], [x0, 14.95, z], 0.75);
  p.box(TRIM, x0 + 0.04, x1 - 0.04, 14.95, 16.1, 0, z - 0.02);
  entablature(p, TRIM, path, 14.95, EAVE, 0.75, false, 0.42);

  // gable with its group
  const m = (x0 + x1) / 2;
  const h = 1.75;
  p.prism(LINE, [[x0, EAVE], [x1, EAVE], [m, EAVE + h]], -0.4, z - 0.05);
  for (const s of [-1, 1]) {
    const e = s < 0 ? x0 - 0.75 : x1 + 0.75;
    const o: Pt2[] = [[e, EAVE], [e, EAVE + 0.3], [m, EAVE + h + 0.42], [m, EAVE + h + 0.05]];
    p.prism(TRIM, s > 0 ? o : [...o].reverse(), -0.4, z + 0.75);
    const i: Pt2[] = [[e, EAVE - 0.05], [e, EAVE + 0.1], [m, EAVE + h + 0.05], [m, EAVE + h - 0.18]];
    p.prism(TRIM, s > 0 ? i : [...i].reverse(), -0.4, z + 0.35);
    p.quad(ZINC, ...((s > 0 ? [[m, EAVE + h + 0.43, z + 0.75], [e, EAVE + 0.31, z + 0.75], [e, EAVE + 0.31, -1.5], [m, EAVE + h + 0.43, -1.5]] : [[e, EAVE + 0.31, z + 0.75], [m, EAVE + h + 0.43, z + 0.75], [m, EAVE + h + 0.43, -1.5], [e, EAVE + 0.31, -1.5]]) as [V3, V3, V3, V3]));
  }
}

/** end bay beside the porch: window with a hood, medallion above */
function medallionBay(p: Part, x0: number, x1: number) {
  const x = (x0 + x1) / 2;
  archBase(p, x0, x1, true);
  belt(p, x0, x1, 0, [x], 1.3);
  const o: Win = { x, w: 1.25, lo: SILL, hi: 10.7 };
  p.wall(WALL, x0, x1, F1, 15, [o], 0);
  joints(p, LINE, x0, x1, SILL, 14.95, 0.5, 0, [{ ...o, w: 1.9, hi: 11.8 }, { x, w: 1.7, lo: 12.2, hi: 14 }]);
  hoodWindow(p, TRIM, o, 0, 0.26, FRAME, 1, PANE, 0.42, 3);
  p.box(LINE, x - 0.7, x + 0.7, 10.92, 11.1, 0, 0.1);
  p.arc(LINE, x, 13.1, 0, 0.62, 0, 0.05, 0, Math.PI * 2, 14);
  p.arc(TRIM, x, 13.1, 0.56, 0.76, 0, 0.14, 0, Math.PI * 2, 14);
  mask(p, TRIM, x, 13.12, 0.05, 0.82);
  mainCornice(p, x0, x1, 0);
}

/** end bay of the long fronts: quoins and two windows */
function quoinBay(p: Part, x0: number, x1: number, axes: number[]) {
  const wins = axes.flatMap((x) => upper(p, x, 0));
  walls(p, x0, x1, 0, F1, 15, wins, 11.6);
  joints(p, LINE, x0, x1, SILL, 14.95, 0.5, 0, wins.map((o) => ({ ...o, w: o.w + 0.4, hi: o.hi + (o.lo < 9 ? 0.9 : 0.4), lo: o.lo - 0.5 })));
  quoins(p, TRIM, x0, 1, SILL, 14.95, 0);
  quoins(p, TRIM, x1, -1, SILL, 14.95, 0);
  belt(p, x0, x1, 0, axes, 1.25);
  mainCornice(p, x0, x1, 0);
}

function wing(p: Part, x0: number, x1: number, n: number) {
  const list = bays(x0, x1, n);
  shopBays(p, x0, x1, n);
  belt(p, x0, x1, 0, list, 1.25);
  walls(p, x0, x1, 0, F1, 15, list.flatMap((x) => upper(p, x, 0)), 11.6);
  for (const x of lines(x0, x1, n).slice(1, -1)) p.box(TRIM, x - 0.3, x + 0.3, SILL, 14.95, 0, 0.07);
  p.box(TRIM, x0, x1, 14.78, 14.95, 0, 0.1);
  mainCornice(p, x0, x1, 0);
  attic(p, x0, x1, -0.35, list);
}

/** middle of the Himmelpfortgasse front: one, three and one axes between fluted pilasters, porches at both ends */
function risalit(p: Part, x0: number, x1: number) {
  const z = 0.35;
  const c = (x0 + x1) / 2;
  const axes = [x0 + 2.3, c - 2.3, c, c + 2.3, x1 - 2.3];
  const giants = [x0 + 0.5, x0 + 4.1, x1 - 4.1, x1 - 0.5];
  const top = 21.3;
  const low = axes.map((x, i): Win => ({ x, w: i % 4 ? 1.2 : 1.7, lo: i % 4 ? 0.75 : FOOT, hi: 3.3 }));
  const small = axes.map((x): Win => ({ x, w: 1.2, lo: 4.3, hi: 5.65 }));
  walls(p, x0, x1, z, FOOT, F1, [...low, ...small], 3.8);
  for (const [i, o] of [...low, ...small].entries()) {
    p.pane(o, z - 0.26, i % 5 % 4 || i > 4 ? FRAME : DOOR, 2, i > 4 ? 0 : 3, 0.07, PANE);
    p.surround(TRIM, o, z, 0.12, 0.06, i % 5 % 4 || i > 4 ? 0.12 : 0);
  }
  for (const x of [c - 1.15, c + 1.15]) p.pilaster(TRIM, x, 0.46, FOOT + 0.5, F1 - 0.55, z, 0.14, 0.4);
  for (const [a, b] of [[x0 + 4.6, x1 - 4.6]]) p.box(STONE, a, b, FOOT, FOOT + 0.5, z, z + 0.12);
  belt(p, x0, x1, z, axes, 1.25);
  walls(p, x0, x1, z, F1, 15, axes.flatMap((x) => upper(p, x, z)), 11.6);
  for (const x of giants) {
    pilaster(p, TRIM, x, 0.86, SILL - 0.05, 14.95, z, 0.2, 'corinthian');
    for (let i = 0; i < 5; i++) p.flat(LINE, x - 0.33 + i * 0.14, x - 0.25 + i * 0.14, SILL + 0.6, 13.7, z + 0.21);
  }
  for (const x of [c - 1.15, c + 1.15]) p.box(TRIM, x - 0.3, x + 0.3, SILL, 14.95, z, z + 0.07);
  const path: Pt2[] = [[x0, 0], [x0, z], [x1, z], [x1, 0]];
  entablature(p, TRIM, path, 14.95, EAVE, 0.85, false, 0.42);
  attic(p, x0, x1, 0, axes, top, 1.05);
  for (const x of [...giants, c - 1.15, c + 1.15]) pilaster(p, TRIM, x, 0.42, 17.3, top - 0.45, 0, 0.1, 'corinthian');
  // porches on square and round supports with a balustrade
  for (const m of [x0 + 2.3, x1 - 2.3]) {
    for (const s of [-1, 1]) {
      p.box(STONE, m + s * 1.8 - 0.42, m + s * 1.8 + 0.42, FOOT, 1.1, z + 0.1, z + 1.25);
      p.column(TRIM, m + s * 1.8, z + 0.78, 1.1, 5.55, 0.33, 10, 0.5);
      p.pilaster(TRIM, m + s * 1.8, 0.6, 1.1, 5.55, z, 0.12, 0.4);
    }
    p.box(TRIM, m - 2.3, m + 2.3, 5.55, 6.2, z, z + 1.22);
    p.box(TRIM, m - 2.42, m + 2.42, 6.2, F1 + 0.05, z, z + 1.42);
    p.balustrade(TRIM, m - 2.2, m + 2.2, F1 + 0.05, 1.05, z + 1.1, 0.3, 0.2);
    p.box('#3c3d3d', m - 1.5, m + 1.5, 3.5, 3.62, z + 0.2, z + 2.6);
  }
}

function rotunda(p: Part) {
  const WEST = -Math.PI / 2;
  const deg = (d: number, r: number) => (d * Math.PI * r) / 180;
  const base = new Part();
  const half = deg(90, R);
  const shop: Win = { x: 0, w: 4.1, lo: 1.25, hi: 5.35 };
  const side = [-1, 1].map((s): Win => ({ x: s * 4.75, w: 1.15, lo: FOOT, hi: 3.7 }));
  base.wall(WALL, -half, half, FOOT, 5.5, [side[0], shop, side[1]], 0, 0.3);
  joints(base, LINE, -half, half, 1.1, 5.4, 0.5, 0, [side[0], { ...shop, w: 6.4 }, side[1]]);
  base.flat('glass#2f3a44', -2.05, 2.05, 1.25, 4.7, -0.28);
  base.flat('#c9ccca', -2.05, 2.05, 4.7, 5.35, -0.1);
  base.text('#8d9294', 'RONACHER', 0, 4.84, 0.36, -0.1, 0.03);
  for (const x of [-2.05, 2.05]) base.box('#3b4148', x - 0.05, x + 0.05, 1.25, 4.7, -0.28, -0.2);
  base.box(STONE, -2.05, 2.05, FOOT, 1.05, 0, 0.12);
  base.box(TRIM, -2.15, 2.15, 1.05, 1.25, 0, 0.18);
  for (const s of [-1, 1]) {
    base.courses(TRIM, s * 2.65 - 0.52, s * 2.65 + 0.52, 1.35, 5.2, 0, 0.2, 0.48);
    base.box(STONE, s * 2.65 - 0.62, s * 2.65 + 0.62, FOOT, 1.35, 0, 0.28);
    base.pane({ x: s * 4.75, w: 1.15, lo: FOOT, hi: 3.7 }, -0.28, DOOR, 1, 3, 0.14, '#54463d');
    base.surround(TRIM, side[s < 0 ? 0 : 1], 0, 0.2, 0.1, 0);
    base.box(TRIM, s * 4.75 - 0.9, s * 4.75 + 0.9, 3.95, 4.15, 0, 0.3);
    base.box('#2c2e30', s * 2.65 - 0.12, s * 2.65 + 0.12, 4.1, 4.5, 0.2, 0.3);
    base.limb('#2c2e30', [s * 2.65, 4.2, 0.3], [s * 2.65, 4.4, 0.75], 0.03, 0.03, 4);
    base.lathe('glow#d9d2bb', [[0.09, 4.45], [0.17, 4.9]], s * 2.65, 0.75, 6);
    base.lathe('#2c2e30', [[0.2, 4.9], [0.06, 5.12], [0, 5.25]], s * 2.65, 0.75, 6);
  }
  // frieze of discs
  base.flat(WALL, -half, half, 5.4, 6.4, 0);
  for (const x of bays(-half, half, 26)) {
    base.arc(TRIM, x, 5.86, 0.11, 0.22, 0, 0.07, 0, Math.PI * 2, 8);
    base.box(TRIM, x + 0.29, x + 0.37, 5.6, 6.12, 0, 0.08);
  }
  base.run([[-half, 0], [half, 0]], [[0, 5.36], [0.12, 5.4], [0.12, 5.52], [0.02, 5.56]], TRIM);
  base.run([[-half, 0], [half, 0]], [[0.04, 6.14], [0.12, 6.2], [0.4, 6.42], [0.46, 6.58], [-0.95, 6.66]], TRIM);
  bend(p, base, ...MID, R, WEST);

  const rw = 4.55;
  const drum = new Part();
  const w = deg(90, rw);
  const wins = [-66, 0, 66].map((d): Win => ({ x: deg(d, rw), w: 2.2, lo: SILL, hi: 12.6, arch: true }));
  drum.wall(WALL, -w, w, F1, 14.5, wins, 0, 0.35);
  for (const o of wins) {
    drum.pane(o, -0.33, FRAME, 3, 4, 0.08, PANE);
    drum.arc(TRIM, o.x, 11.5, 1.12, 1.32, 0, 0.12, 0, Math.PI, 10);
    drum.arc(TRIM, o.x, 11.5, 1.32, 1.55, 0, 0.2, 0, Math.PI, 10);
    drum.prism(TRIM, [[o.x - 0.12, 12.55], [o.x + 0.12, 12.55], [o.x + 0.2, 13.2], [o.x - 0.2, 13.2]], 0, 0.3);
    for (const s of [-1, 1]) {
      drum.box(TRIM, o.x + s * 1.45 - 0.4, o.x + s * 1.45 + 0.4, F1, SILL, 0, 0.6);
      for (const d of [1.27, 1.66]) drum.column(TRIM, o.x + s * d, 0.24, SILL, 11.15, 0.14, 7, 0.3);
      drum.box(TRIM, o.x + s * 1.46 - 0.42, o.x + s * 1.46 + 0.42, 11.15, 11.5, 0, 0.45);
    }
    drum.balustrade(TRIM, o.x - 1.02, o.x + 1.02, F1 + 0.05, 1.2, 0.5, 0.3, 0.2);
  }
  drum.box(TRIM, -w, w, 13.72, 13.8, 0, 0.1);
  bend(p, drum, ...MID, rw, WEST, 0.9);

  for (const d of [-90, -33, 33, 90]) {
    const a = WEST + (d * Math.PI) / 180;
    const q = new Part();
    q.box(TRIM, -0.62, 0.62, F1, SILL - 0.1, -0.5, 0.58);
    q.box(TRIM, -0.7, 0.7, SILL - 0.1, SILL, -0.5, 0.64);
    corinthian(q, TRIM, 0, 0, SILL, 14.35, 0.42, false, 12);
    for (let i = -3; i <= 3; i++) {
      const [s, c] = [Math.sin(i * 0.42), Math.cos(i * 0.42)];
      const at = (r: number, y: number, k: number): V3 => [s * r + c * k, y, c * r - s * k];
      q.quad(LINE, at(0.425, 8.6, -0.035), at(0.425, 8.6, 0.035), at(0.375, 13.3, 0.03), at(0.375, 13.3, -0.03));
    }
    p.add(q, MID[0] + Math.sin(a) * 4.92, 0, MID[1] + Math.cos(a) * 4.92, a);
  }

  const crown = new Part();
  const h = deg(94, 5.35);
  crown.quad(TRIM, [-h, 14.35, -0.9], [h, 14.35, -0.9], [h, 14.35, 0], [-h, 14.35, 0], 0.72);
  crown.run([[-h, 0], [h, 0]], [[0, 14.35], [0, 14.5], [0.06, 14.52], [0.06, 14.68], [0.12, 14.74], [0, 14.8], [0, 15.6], [0.12, 15.7], [0.3, 15.78], [0.95, 15.95], [1, 16.2], [1.08, 16.38], [-0.5, 16.55]], TRIM);
  crown.dentils(TRIM, -h, h, 15.72, 15.94, 0.1, 0.62, 0.36, 0.2);
  crown.text('metal#e0b04a', 'ETABLISSEMENT  RONACHER', 0, 14.95, 0.52, 0, 0.05, 6.9);
  crown.balustrade(TRIM, -h, h, 16.5, 0.85, -0.4, 0.36, 0.22);
  crown.text('glow#f2f1ec', 'RONACHER', 0, 16.95, 1.35, 0.35, 0.16, 6.6);
  crown.box(STEEL, -4.3, 4.3, 16.82, 16.92, 0.38, 0.46, true);
  crown.box(STEEL, -4.3, 4.3, 17.6, 17.66, 0.28, 0.34, true);
  for (const x of lines(-4.2, 4.2, 8)) crown.box(STEEL, x - 0.03, x + 0.03, 16.4, 17.7, 0.28, 0.34, true);
  bend(p, crown, ...MID, 5.35, WEST);
  p.lathe(ZINC, [[5.2, 16.5], [0, 18.15]], ...MID, 28);
}

/** glazed storey with a pointed bow towards the corner, zinc roof above */
function hall(p: Part) {
  const n = HALL.length;
  HALL.forEach((a, i) =>
    p.on(a, HALL[(i + 1) % n], (q, l) => {
      const k = Math.max(1, Math.round(l / 2.1));
      // the bow reaches down between the towers
      const low = (x: number) => (i === 0 && l - x < 7.5) || (i === 1 && x < 7.5);
      for (const x of bays(0, l, k)) for (let r = low(x) ? -4 : 0; r < 4; r++) q.flat(GLASS, x - l / k / 2, x + l / k / 2, DECK + r * 1.2, DECK + (r + 1) * 1.2, 0, 0.86 + ((r * 7 + Math.round(x)) % 5) * 0.05);
      for (const x of lines(0, l, k)) q.box(STEEL, x - 0.04, x + 0.04, low(x) ? 17.8 : DECK, 27.4, 0, 0.07);
      for (let r = 1; r < 4; r++) q.box(STEEL, 0, l, DECK + r * 1.2 - 0.03, DECK + r * 1.2 + 0.03, 0, 0.05);
    }),
  );
  p.run(HALL, [[0, 27.3], [0.18, 27.35], [0.18, 27.58], [0, 27.6]], '#c9cdcc', true);
  p.volume(HALL, 27.4, 27.58, GRAVEL, null);
  const eave: Pt2[] = [[384.1, 96], [367.3, 109], [404.8, 138.4], [417.4, 122.1]];
  const ridge: Pt2[] = [[384.2, 106], [381.4, 109.4], [403.5, 128], [407, 123.4]];
  p.volume(eave, 27.55, 28.4, ZINC, '#c3c8c8');
  eave.forEach((a, i) => {
    const [b, c, d] = [eave[(i + 1) % 4], ridge[(i + 1) % 4], ridge[i]];
    p.quad(ZINC, [a[0], 28.4, a[1]], [b[0], 28.4, b[1]], [c[0], 29.6, c[1]], [d[0], 29.6, d[1]]);
  });
  p.volume([[384.5, 105.7], [381, 110.2], [403.5, 128], [407, 123.5]], 29.4, 31.05, GRAVEL, '#c3c8c8');
  p.volume([[401.6, 121.8], [399.9, 124], [403.5, 126.9], [405.3, 124.7]], 31, 31.4, 'glass#8fa3a8', '#c3c8c8');
  // rows of skylights in the slopes
  for (const [a, b, up] of [[[382, 119.6], [389.3, 125.3], 1], [[391.5, 105], [398.8, 110.7], -1]] as Array<[Pt2, Pt2, number]>)
    for (let i = 0; i < 4; i++) {
      const [q, r] = [along(a, b, 0.2 + i * 2.3), along(a, b, 2.2 + i * 2.3)];
      const [u, v] = [0.62 * up, -0.79 * up];
      const at = ([x, z]: Pt2, d: number): V3 => [x + u * d, 28.85 + d * 0.13, z + v * d];
      const f: V3[] = [at(q, -0.7), at(r, -0.7), at(r, 0.7), at(q, 0.7)];
      p.up('glass#5e7176', f[0], f[1], f[2]);
      p.up('glass#5e7176', f[0], f[2], f[3]);
    }
}

export function buildRonacher(): Part {
  const p = new Part();
  const hw = (t: number, out = 0) => along(W0, S0, t, out);
  const len = Math.hypot(S0[0] - W0[0], S0[1] - W0[1]);
  const se = (t: number, out = 0) => along(S0, E0, t, out);
  const seLen = Math.hypot(E0[0] - S0[0], E0[1] - S0[1]);
  const nw = (t: number, out = 0) => along(N0, N1, t, out);

  // solid behind the fronts
  p.volume(offset(HALL, -0.02, true), 0.2, DECK, GRAVEL, WALL);
  p.volume([nw(0, -0.8), nw(18.6, -0.8), [368.4, 104.2], HALL[0]], 0.2, 19.4, GRAVEL, WALL);
  p.volume([[360.4, 103.2], [360.6, 114.9], HALL[1]], 0.2, 16.7, ZINC, WALL);
  p.volume([nw(18.6, -0.8), nw(23, -0.8), HALL[1], [368.4, 104.2]], 0.2, 16.5, ZINC, WALL);
  p.volume([hw(0.2, -0.7), hw(4.9, -0.7), [367.7, 113.4], HALL[1]], 0.2, 16.5, ZINC, WALL);
  p.volume([hw(4.9, -0.7), hw(len - 0.7, -0.7), HALL[2], [367.7, 113.4]], 0.2, 20.35, GRAVEL, WALL);
  p.volume([hw(8.5, -4), hw(53.5, -4), HALL[2], [367.7, 113.4]], 20, DECK - 0.1, GRAVEL, WALL);
  p.volume([se(0.7, -0.7), se(seLen, -0.7), [422.1, 121.8], HALL[4], HALL[3], HALL[2]], 0.2, 19.6, GRAVEL, WALL);

  p.on(N0, N1, (q, l) => {
    medallionBay(q, 0, 4.6);
    portico(q);
    medallionBay(q, 18.5, l);
    q.wall(WALL, 4.6, 18.5, EAVE, 19.4, [], -0.4);
    q.box(TRIM, 4.6, 18.5, 19.2, 19.55, -0.7, -0.2, true);
  });
  rotunda(p);

  p.on(W0, S0, (q, l) => {
    archBase(q, 0, 4.9, true);
    quoinBay(q, 0, 4.9, [2.45]);
    wing(q, 4.9, 22.2, 7);
    risalit(q, 22.2, 38.4);
    wing(q, 38.4, 55.7, 7);
    archBase(q, 55.7, l, true);
    quoinBay(q, 55.7, l, [(55.7 + l) / 2]);
  });
  p.on(S0, E0, (q, l) => {
    shopBays(q, 0, 7.9, 3);
    quoinBay(q, 0, 7.9, bays(0.6, 7.3, 2));
    wing(q, 7.9, 29, 8);
    shopBays(q, 29, l, 1);
    quoinBay(q, 29, l, [(29 + l) / 2]);
    attic(q, 29, l, -0.35, [(29 + l) / 2]);
  });

  towerTop(p, [nw(0), nw(4.6), [377.5, 97], [382.2, 93.4]], [0]);
  towerTop(p, [nw(18.5), N1, [364, 107.7], [368.5, 104.2]], [0]);
  towerTop(p, [W0, hw(4.9), [367.7, 113.4], [364, 110.5]], [0]);
  towerTop(p, [hw(55.7), S0, se(7.9), [408.1, 144]], [0, 1]);

  // zinc roofs over the Schellinggasse
  const roof = (t0: number, t1: number, y0: number, y1: number, back: number) => {
    const [a, b, c, d] = [se(t0, 0.1), se(t1, 0.1), se(t1, -back), se(t0, -back)];
    p.quad(ZINC, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]);
    p.quad(WALL, [d[0], 19, d[1]], [a[0], 19, a[1]], [a[0], y0, a[1]], [d[0], y1, d[1]]);
    p.quad(WALL, [b[0], 19, b[1]], [c[0], 19, c[1]], [c[0], y1, c[1]], [b[0], y0, b[1]]);
  };
  roof(7.9, 11.7, 20.5, 22.4, 4.9);
  roof(11.7, 29, 20.5, 25.3, 7);
  roof(29, seLen, 20.5, 22.4, 6);

  // terraces: glass parapet, planted troughs
  p.on(hw(5), hw(55.6), (q, l) => {
    q.box('sky#b7d0d2', 0, l, 20.5, 21.45, -1.02, -1, true);
    for (const x of lines(0, l, 24)) q.box(STEEL, x - 0.03, x + 0.03, 20.4, 21.5, -1.05, -0.98, true);
    for (const x of bays(4, l - 4, 15)) {
      q.box('#7b736a', x - 0.7, x + 0.7, DECK - 0.1, DECK + 0.4, -5.6, -5.1, true);
      for (const s of [-1, 1]) shrub(q, '#5f7646', [x + s * 0.32, DECK + 0.62, -5.35], [0.4, 0.38 + s * 0.06, 0.36]);
    }
  });
  hall(p);
  return p;
}
