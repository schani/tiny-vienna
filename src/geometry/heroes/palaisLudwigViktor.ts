import type { Pt2 } from '../../types';
import { bays, bend, corinthian, hoodWindow, joints, lines, quoins, voussoirs } from './eastKit';
import { Part, type Mat, type V3, type Win } from './iconicKit';
import { scroll } from './palaceKit';
import { branch, festoon, mask, palmette, rosette, stroke, wreath } from './ringOrnament';

/** Palais Erzherzog Ludwig Viktor, Schwarzenbergplatz 1 */

const WALL = '#e8e3d6';
const TRIM = '#efebe0';
const SAND = '#d9cfb9';
const LINE = '#bdb5a3';
const FRAME = '#6e3a2a';
const DARK = '#3b3f41';
const PANE = '#46525a';
const DOOR = '#54301f';
const GRILLE = '#20242a';
const GOLD = '#d2a83c';
const SLATE = 'scale#54565b';
const COPPER = 'seam#a9c8b4';
const LEAD = 'seam#aebfc0';

const FOOT = 0.2;
/** heights: string course, balcony, course under the top storey, eaves */
const A = 5;
const B = 9.4;
const C = 17;
const D = 22.4;
const RAIL = 23.5;

const W0: Pt2 = [355.4, 517.1];
const W1: Pt2 = [367.7, 549.4];
const S1: Pt2 = [380.2, 544.7];
const T0: Pt2 = [387.33, 507.66];
const T1: Pt2 = [381.88, 507.05];
const E0: Pt2 = [408.1, 522.1];
/** middle and radius of the round corner */
const TX = 384.55;
const TZ = 508.3;
const TR = 2.88;

/** roof planes [x, z, height] from the city's building model */
const ROOF: V3[][] = [
  [[404.16, 528.07, 27.03], [408.11, 522.09, 22.49], [387.33, 507.66, 22.49], [387.33, 508.68, 23.02], [386.99, 509.61, 23.63], [386.35, 510.38, 24.26], [385.04, 511.00, 25.06], [385.29, 515.42, 27.27]],
  [[385.22, 515.39, 27.25], [385.04, 511.00, 25.06], [383.53, 510.87, 24.76], [382.32, 510.02, 24.15], [381.70, 508.67, 23.39], [381.88, 507.05, 22.62], [362.52, 514.45, 23.17], [365.29, 521.84, 27.25]],
  [[378.55, 529.83, 22.45], [374.47, 518.87, 22.44], [365.29, 521.84, 25.02], [369.55, 533.22, 25.02]],
  [[386.80, 522.32, 24.48], [392.72, 520.41, 27.14], [385.24, 515.40, 27.14], [386.67, 521.98, 24.60]],
  [[388.28, 526.16, 24.49], [392.75, 520.43, 27.15], [386.80, 522.32, 24.48]],
  [[392.75, 520.43, 27.15], [388.28, 526.16, 24.49], [396.62, 523.02, 27.15]],
  [[376.96, 525.51, 24.46], [386.67, 521.98, 24.60], [385.22, 515.39, 27.15], [374.47, 518.87, 27.15]],
  [[374.65, 546.85, 24.93], [379.36, 545.03, 23.58], [374.27, 531.44, 23.58], [369.55, 533.22, 24.93]],
  [[380.80, 535.74, 22.46], [378.55, 529.83, 22.47], [374.27, 531.44, 23.58], [376.50, 537.39, 23.58]],
  [[397.26, 523.45, 27.00], [396.62, 523.02, 26.81], [394.55, 523.80, 25.89], [396.75, 529.63, 25.89]],
  [[404.16, 528.07, 27.13], [397.26, 523.45, 27.00], [396.75, 529.63, 25.89], [402.96, 529.80, 26.68]],
  [[399.74, 530.09, 26.25], [401.80, 531.51, 26.45], [402.96, 529.80, 26.68], [396.75, 529.63, 25.89], [397.93, 532.74, 25.89]],
  [[388.25, 526.17, 24.65], [390.58, 532.33, 24.65], [398.31, 536.58, 25.70], [398.96, 535.62, 25.88], [394.55, 523.80, 25.89]],
  [[379.36, 545.03, 25.88], [397.19, 538.22, 25.88], [398.31, 536.58, 25.70], [390.58, 532.33, 24.65], [380.91, 536.04, 24.65], [380.80, 535.74, 24.60], [376.50, 537.39, 24.60]],
  [[387.58, 532.82, 25.19], [390.37, 531.76, 25.19], [389.39, 529.17, 25.19], [386.60, 530.23, 25.19]],
  // mansard over the square
  [[355.3, 525.2, 22.4], [360.70, 528.12, 27.22], [364.38, 537.95, 27.22], [361.7, 543.6, 22.4]],
  [[355.3, 525.2, 22.4], [360.70, 528.12, 27.22], [364.45, 526.68, 27.22], [358.51, 522.6, 22.4]],
  [[368.13, 536.52, 27.22], [364.38, 537.95, 27.22], [361.7, 543.6, 22.4], [366.4, 543.4, 22.4]],
  [[368.13, 536.52, 27.22], [364.45, 526.68, 27.22], [362.57, 527.40, 27.63], [365.55, 535.36, 27.63]],
  [[365.55, 535.36, 27.63], [362.57, 527.40, 27.63], [360.70, 528.12, 27.22], [364.38, 537.95, 27.22]],
  [[365.55, 535.36, 27.63], [364.38, 537.95, 27.22], [368.13, 536.52, 27.22]],
  [[362.25, 520.83, 27.22], [370.25, 542.18, 27.22], [373.74, 544.40, 24.39], [363.43, 516.87, 24.39]],
  [[374.65, 546.85, 22.15], [373.74, 544.40, 24.39], [370.25, 542.18, 27.22], [368.60, 549.12, 22.15]],
  [[368.60, 549.12, 22.15], [370.25, 542.18, 27.22], [368.13, 536.52, 27.22], [366.49, 543.59, 22.11]],
  [[363.43, 516.87, 24.39], [362.52, 514.45, 22.15], [356.48, 516.75, 22.15], [362.25, 520.83, 27.22]],
  [[364.45, 526.68, 27.22], [362.25, 520.83, 27.22], [356.45, 516.77, 22.11], [358.51, 522.26, 22.11]],
];

const skin = (i: number): Mat => (i < 2 || (i > 14 && i < 18) || i > 20 ? SLATE : i > 17 ? 'glass#e4ebeb' : [2, 7, 8].includes(i) ? LEAD : COPPER);

const belt: Pt2[] = [[0.04, A - 0.4], [0.12, A - 0.36], [0.12, A - 0.1], [0.2, A - 0.04], [0.2, A + 0.06], [0, A + 0.1]];
const balcony: Pt2[] = [[0.06, B - 0.75], [0.06, B - 0.5], [0.16, B - 0.46], [0.18, B - 0.32], [0.5, B - 0.24], [0.56, B - 0.02], [0.16, B + 0.03], [0.16, B + 0.95], [0.24, B + 1], [0.24, B + 1.1], [0, B + 1.14]];
const course: Pt2[] = [[0.05, C - 0.55], [0.05, C - 0.38], [0.12, C - 0.34], [0.14, C - 0.18], [0.34, C - 0.12], [0.36, C], [0, C + 0.06]];
const crown = (y: number): Pt2[] => [[0.06, y - 1.75], [0.06, y - 1.6], [0.14, y - 1.55], [0.14, y - 1.35], [0.06, y - 1.3], [0.1, y - 0.72], [0.9, y - 0.62], [0.95, y - 0.4], [1.08, y - 0.3], [1.15, y], [0, y + 0.03]];

/** brackets and small dentils under the eaves */
function brackets(p: Part, x0: number, x1: number, y: number, z: number, step = 0.8) {
  p.dentils(TRIM, x0, x1, y - 1.22, y - 0.68, z, z + 0.72, step, 0.24);
  p.dentils(TRIM, x0, x1, y - 1.55, y - 1.38, z + 0.06, z + 0.22, 0.24, 0.13);
}

/** sand-coloured bands standing out from pale courses, full at the ends */
function bands(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[], ends: [boolean, boolean] = [true, true]) {
  const n = Math.round((y1 - y0) / 0.84) * 2;
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h;
    if (i % 2 === 0) p.courses(SAND, x0, x1, y, y + h, z, 0.14, h, wins, 0, 0.07);
    else {
      if (ends[0]) p.box(SAND, x0, x0 + 1.05, y, y + h - 0.07, z, z + 0.14);
      if (ends[1]) p.box(SAND, x1 - 1.05, x1, y, y + h - 0.07, z, z + 0.14);
    }
  }
  p.box(SAND, x0, x1, FOOT, 0.95, z, z + 0.24);
}

/** mask and festoons between the scrolled brackets of a window hood */
function garland(p: Part, x: number, y: number, z: number, w: number) {
  mask(p, TRIM, x, y + 0.05, z + 0.02, 0.46);
  for (const s of [-1, 1]) festoon(p, TRIM, x + s * 0.18, x + s * w * 0.48, y + 0.14, z + 0.08, 0.24, 0.08);
}

function lowWindow(p: Part, x: number, z: number, blind = false): Win {
  const o: Win = { x, w: 1.4, lo: 1.45, hi: 4 };
  p.flat(blind ? WALL : PANE, x - 0.7, x + 0.7, o.lo, o.hi, z - 0.35);
  if (!blind) {
    p.railing(DARK, x - 0.7, x + 0.7, o.lo, o.hi - o.lo, z - 0.2, 0.17, 0.035);
    p.box(FRAME, x - 0.7, x + 0.7, 2.95, 3.03, z - 0.33, z - 0.26);
  }
  for (const s of [-1, 1]) for (let y = 1.45; y < 3.9; y += 0.84) p.box(SAND, x + s * 0.86 - 0.17, x + s * 0.86 + 0.17, y, y + 0.36, z, z + 0.18);
  p.box(TRIM, x - 1.25, x + 1.25, A - 0.55, A - 0.4, z, z + 0.36);
  voussoirs(p, SAND, x, 1.4, o.hi, 0.46, z, 0.16);
  p.box(SAND, x - 1, x + 1, 1.25, 1.45, z, z + 0.26);
  return o;
}

function mezzanine(p: Part, x: number, z: number): Win {
  const o: Win = { x, w: 1.4, lo: 5.75, hi: 7.85 };
  p.pane(o, z - 0.3, FRAME, 2, 2, 0.1, PANE);
  for (const s of [-1, 1]) {
    p.box(SAND, x + s * 0.88 - 0.18, x + s * 0.88 + 0.18, o.lo, o.hi + 0.1, z, z + 0.1);
    for (const y of [5.95, 6.75, 7.5]) p.box(SAND, x + s * 0.95 - 0.25, x + s * 0.95 + 0.25, y, y + 0.36, z, z + 0.18);
  }
  voussoirs(p, SAND, x, 1.4, o.hi, 0.62, z, 0.16);
  p.box(SAND, x - 1.1, x + 1.1, o.lo - 0.2, o.lo, z, z + 0.24);
  return o;
}

function mainWindow(p: Part, x: number, z: number): Win {
  const o: Win = { x, w: 1.5, lo: B + 1.1, hi: 13.75 };
  hoodWindow(p, TRIM, o, z, 0.3, FRAME, 1, PANE, 0.95, 2);
  for (const s of [-1, 1]) {
    // scrolled bracket with a tail
    scroll(p, TRIM, x + s * 1.04, 13.2, 14.6, z, 0.34, 0.24);
  }
  garland(p, x, 14.25, z, 1.7);
  return o;
}

function topWindow(p: Part, x: number, z: number, w = 1.35, blind = false): Win {
  const o: Win = { x, w, lo: C + 0.45, hi: 19.6 };
  if (blind) p.flat(WALL, x - w / 2, x + w / 2, o.lo, o.hi, z - 0.2);
  else p.pane(o, z - 0.3, FRAME, 2, 2, 0.09, PANE);
  p.surround(TRIM, o, z, 0.22, 0.09, 0);
  p.box(TRIM, x - w / 2 - 0.42, x + w / 2 + 0.42, o.hi + 0.22, o.hi + 0.32, z, z + 0.14);
  mask(p, TRIM, x, o.hi + 0.42, z + 0.08, 0.56, true);
  palmette(p, TRIM, x, o.hi + 0.64, z, 0.5, 0.34, 0.12);
  return o;
}

interface Front {
  axes: number[];
  /** ground floor openings; barred windows at the axes by default */
  shops?: boolean;
  /** axes whose top and ground windows are walled up */
  blind?: number[];
  portal?: number;
  quoin?: [boolean, boolean];
}

/** arched door under a bowed balcony; two figures beside the window above carry the long balcony */
function ringPortal(p: Part, x: number): Win {
  const o: Win = { x, w: 2.1, lo: FOOT, hi: 4.3, arch: true };
  p.pane({ ...o, w: 2.08 }, -0.4, DOOR, 2, 3, 0.12, 'warm#6c6a60');
  p.arc(TRIM, x, 3.25, 1.05, 1.25, 0, 0.16, 0, Math.PI, 10);
  p.arc(SAND, x, 3.25, 1.25, 1.6, 0, 0.2, 0, Math.PI, 10);
  mask(p, TRIM, x, 4.55, 0.2, 0.8, true);
  for (const s of [-1, 1]) branch(p, TRIM, [x + s * 0.32, 4.62, 0.25], [x + s * 1.05, 4.4, 0.18], 0.13);
  const bow = (r: number, y0: number, y1: number, r0 = r) => p.lathe(TRIM, [[r0, y0], [r, y1]], x, -0.35, 12, -Math.PI / 2, Math.PI / 2);
  bow(1.45, 4.7, 5, 0.7);
  bow(1.45, 5, 5.12);
  bow(1.35, 5.12, 5.95);
  bow(1.48, 5.95, 6.12);
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    const q = new Part();
    rosette(q, TRIM, 0, 5.54, 1.34, 0.26);
    p.add(q, x, 0, -0.35, a);
  }
  for (let i = 0; i < 8; i++) {
    const at = (k: number): V3 => [x + Math.sin(-Math.PI / 2 + (k * Math.PI) / 8) * 1.4, 5.2, -0.35 + Math.cos(-Math.PI / 2 + (k * Math.PI) / 8) * 1.4];
    p.up(TRIM, [x, 5.2, 0], at(i), at(i + 1));
  }
  for (const s of [-1, 1]) {
    p.lathe(TRIM, [[0.08, 4.75], [0.34, 5.35], [0.38, 5.5], [0.3, 5.55]], x + s * 1.75, 0.35, 14);
    p.box(TRIM, x + s * 1.75 - 0.3, x + s * 1.75 + 0.3, 8.3, 8.65, 0, 0.8);
  }
  return o;
}

/** round corner: closed base, lintels on brackets, wreaths over the outer windows, figures over the middle one */
function corner(p: Part, h: number) {
  const axes = [-2.3, 0, 2.3];
  p.wall(WALL, -h, h, FOOT, A, [], 0);
  bands(p, -h, h, 0.95, A - 0.4, 0, []);
  const mid = axes.map((x) => mezzanine(p, x, 0));
  p.wall(WALL, -h, h, A, B, mid, 0, 0.32);
  bands(p, -h, h, A + 0.1, B - 0.75, 0, mid.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.5 })), [false, false]);
  const high = axes.map((x, i): Win => {
    const o: Win = { x, w: 1.3, lo: B + 0.2, hi: 13.9 };
    hoodWindow(p, TRIM, o, 0, 0.3, FRAME, i === 1 ? 2 : 0, PANE, 0.75, 2);
    for (const s of [-1, 1]) scroll(p, TRIM, x + s * 0.95, 13.4, 14.6, 0, 0.3, 0.22);
    garland(p, x, 14.25, 0, 1.4);
    if (i !== 1)
      for (const s of [-1, 1]) {
        wreath(p, TRIM, x + s * 0.42, 15.9, 0.06, 0.28);
        festoon(p, TRIM, x + s * 0.06, x + s * 0.8, 16.34, 0.06, 0.1, 0.05);
      }
    return o;
  });
  p.wall(WALL, -h, h, B, C, high, 0, 0.32);
  p.box(TRIM, -h, h, 14.95, 15.08, 0, 0.2);
  p.wall(WALL, -h, h, C, D, axes.map((x) => topWindow(p, x, 0, 1.2)), 0, 0.32);
  brackets(p, -h, h, D, 0);
}

/** wall with a rusticated base, gabled windows and a plain top storey */
function front(p: Part, x0: number, x1: number, o: Front) {
  const { axes, shops = false, blind = [], portal = -1, quoin = [true, true] } = o;
  const low = axes.map((x, i): Win => {
    if (!shops) return lowWindow(p, x, 0, blind.includes(i));
    if (i === portal) return ringPortal(p, x);
    const s: Win = { x, w: 1.7, lo: FOOT + 0.1, hi: 4.1 };
    p.pane(s, -0.4, DARK, 2, 2, 0.09, 'warm#6c6a60');
    p.box(DARK, x - 0.85, x + 0.85, FOOT + 0.1, 0.7, -0.4, -0.3);
    voussoirs(p, SAND, x, 1.7, 4.1, 0.42, 0, 0.16);
    p.box(TRIM, x - 1.35, x + 1.35, A - 0.52, A - 0.4, 0, 0.36);
    return s;
  });
  p.wall(WALL, x0, x1, FOOT, A, low, 0, 0.42);
  const mid = axes.map((x) => mezzanine(p, x, 0));
  p.wall(WALL, x0, x1, A, B, mid, 0, 0.32);
  const stops = [x0, ...low.filter((w) => w.lo < 0.9).flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2]), x1];
  if (shops) for (let i = 0; i < stops.length; i += 2) p.box(SAND, stops[i], stops[i + 1], FOOT, 0.95, 0, 0.24);
  bands(p, x0, x1, 0.95, A - 0.4, 0, low.map((w) => ({ ...w, w: w.w + 0.35 })), quoin);
  bands(p, x0, x1, A + 0.1, B - 0.75, 0, mid.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.5 })), quoin);
  const high = axes.map((x) => mainWindow(p, x, 0));
  p.wall(WALL, x0, x1, B, C, high, 0, 0.32);
  joints(p, LINE, x0, x1, B + 1.2, C - 0.5, 0.52, 0, high.map((w) => ({ ...w, w: w.w + 0.9, hi: 15.6 })));
  const top = axes.map((x, i) => topWindow(p, x, 0, 1.35, blind.includes(i)));
  p.wall(WALL, x0, x1, C, D, top, 0, 0.32);
  joints(p, LINE, x0, x1, C + 0.1, D - 1.7, 0.52, 0, top.map((w) => ({ ...w, w: w.w + 0.5, hi: 20 })));
  for (const [x, s, on] of [[x0, 1, quoin[0]], [x1, -1, quoin[1]]] as const) {
    if (!on) continue;
    quoins(p, SAND, x, s, B + 1.2, C - 0.55, 0, 1.05, 0.75, 0.42, 0.1);
    quoins(p, SAND, x, s, C + 0.08, D - 1.75, 0, 1.05, 0.75, 0.42, 0.1);
  }
  brackets(p, x0, x1, D, 0);
}

const parapet = (p: Part, x0: number, x1: number, n: number, z: number, y = D) => {
  const w = 0.45;
  for (const x of lines(x0 + w, x1 - w, n)) p.box(TRIM, x - w, x + w, y, y + 1.15, z - 0.3, z + 0.3, true);
  for (let i = 0; i < n; i++) {
    const d = (x1 - x0 - 2 * w) / n;
    p.balustrade(TRIM, x0 + 2 * w + i * d, x0 + (i + 1) * d, y, 1.08, z, 0.42, 0.3);
  }
};

/** column with alternating wide and narrow drums on a tall pedestal */
function drumColumn(p: Part, x: number, z: number) {
  const r = 0.4;
  p.box(SAND, x - 0.6, x + 0.6, FOOT, 0.6, z - 0.6, z + 0.6, true);
  p.box(SAND, x - 0.52, x + 0.52, 0.6, 1.95, z - 0.52, z + 0.52, true);
  p.box(TRIM, x - 0.6, x + 0.6, 1.95, 2.2, z - 0.6, z + 0.6, true);
  p.lathe(TRIM, [[0.56, 2.2], [0.56, 2.32], [0.46, 2.42], [r, 2.5], [r, 7.2], [r + 0.06, 7.22], [r + 0.06, 7.3], [r, 7.32], [r, 7.45], [0.55, 7.58]], x, z, 12);
  p.box(TRIM, x - 0.58, x + 0.58, 7.58, 7.75, z - 0.58, z + 0.58, true);
  for (let i = 0; i < 6; i++) p.lathe(SAND, [[r, 2.62 + i * 0.76], [r + 0.07, 2.66 + i * 0.76], [r + 0.07, 3 + i * 0.76], [r, 3.04 + i * 0.76]], x, z, 12);
}

/** gilded tracery in the half-round over a ground floor opening */
function lunette(p: Part, x: number, y: number, r: number, z: number, eagle: boolean) {
  p.arc(GRILLE, x, y, 0, r, z - 0.32, z - 0.3, 0, Math.PI, 10);
  const g = z - 0.26;
  for (const s of [-1, 1]) {
    p.limb(GOLD, [x + s * 0.08, y + 0.08, g], [x + s * r * 0.85, y + 0.12, g], 0.03, 0.02, 3);
    for (const [a, b] of [[0.35, 0.3], [0.68, 0.22]]) p.arc(GOLD, x + s * r * a, y + 0.14 + r * b, r * 0.12, r * 0.18, g - 0.02, g + 0.02, 0, Math.PI * 2, 14);
    if (eagle) {
      for (const k of [0, 1, 2, 3, 4]) stroke(p, GOLD, [[x + s * r * 0.05, y + r * (0.5 - k * 0.06)], [x + s * r * (0.28 - k * 0.02), y + r * (0.62 - k * 0.09)], [x + s * r * (0.4 - k * 0.03), y + r * (0.8 - k * 0.14)]], r * 0.09, g + 0.03 + k * 0.002);
      p.limb(GOLD, [x, y + r * 0.55, g + 0.04], [x + s * r * 0.12, y + r * 0.8, g + 0.05], 0.05, 0.05, 4);
    }
  }
  p.limb(GOLD, [x, y + 0.05, g + 0.03], [x, y + r * (eagle ? 0.6 : 0.88), g + 0.03], eagle ? 0.12 : 0.04, 0.05, 5);
  p.arc(TRIM, x, y, r, r + 0.14, z, z + 0.12, 0, Math.PI, 10);
  for (const a of lines(0, Math.PI, 7).slice(0, 7)) p.arc(SAND, x, y, r + 0.14, r + 0.5, z, z + 0.1, a + 0.03, a + Math.PI / 7 - 0.03, 2);
}

/** ground floor opening of the middle part: door or barred window under a lunette */
function groundBay(p: Part, x: number, kind: 'gate' | 'door' | 'window', z: number): Win[] {
  const w = kind === 'gate' ? 2.4 : 1.5;
  const o: Win = { x, w, lo: kind === 'window' ? 2.05 : FOOT, hi: 4.6 };
  if (kind === 'window') {
    p.flat(PANE, x - w / 2, x + w / 2, o.lo, o.hi, z - 0.4);
    p.railing(DARK, x - w / 2, x + w / 2, o.lo, o.hi - o.lo, z - 0.2, 0.18, 0.045);
    p.flat(GRILLE, x - 0.75, x + 0.75, 0.75, 1.55, z + 0.022);
    for (const s of [-1, 1]) for (const k of [-0.5, 0, 0.5]) p.limb('#6c6a62', [x + k - 0.25, s > 0 ? 0.8 : 1.5, z + 0.05], [x + k + 0.25, s > 0 ? 1.5 : 0.8, z + 0.05], 0.025, 0.025, 3);
    p.box(TRIM, x - 1.05, x + 1.05, 1.8, 2.05, z, z + 0.3);
  } else {
    p.flat(DOOR, x - w / 2, x + w / 2, FOOT, o.hi, z - 0.4);
    const n = kind === 'gate' ? 2 : 1;
    for (const c of bays(x - w / 2, x + w / 2, n)) {
      const h = w / n / 2 - 0.12;
      for (const [a, b] of [[0.4, 1.3], [1.45, 3.05]]) {
        p.box('#613a27', c - h, c + h, a, b, z - 0.4, z - 0.34);
        p.box(DOOR, c - h + 0.14, c + h - 0.14, a + 0.14, b - 0.14, z - 0.34, z - 0.3);
      }
      p.flat(kind === 'gate' ? '#2f2119' : PANE, c - h, c + h, 3.4, 4.45, z - 0.38);
      for (const s of [-1, 1]) p.limb('#7a4c33', [c - s * h * 0.8, 3.5, z - 0.34], [c + s * h * 0.8, 4.35, z - 0.34], 0.03, 0.03, 3);
    }
    p.box('#613a27', x - w / 2, x + w / 2, 3.12, 3.34, z - 0.4, z - 0.26);
    p.box(TRIM, x - w / 2 - 0.5, x + w / 2 + 0.5, FOOT, FOOT + 0.14, z, z + 0.7);
  }
  p.surround(TRIM, o, z, 0.2, 0.12, 0);
  for (const s of [-1, 1]) p.box(SAND, x + s * (w / 2 + 0.33) - 0.12, x + s * (w / 2 + 0.33) + 0.12, 4.4, 4.95, z, z + 0.28);
  p.hood(TRIM, x, w / 2 + 0.52, 5, z, kind === 'gate' ? 2 : kind === 'door' ? 1 : 0, 0.42, kind === 'gate' ? 0.42 : 0.5);
  const r = kind === 'gate' ? 1.22 : 1.05;
  lunette(p, x, 5.95, r, z, kind !== 'door');
  p.box(TRIM, x - 1.75, x + 1.75, 5.72, 5.9, z, z + 0.12);
  return [o, { x, w: 2 * r, lo: 5.95 - r, hi: 5.95 + r, arch: true }];
}

/** carved block between column and cornice */
function block(p: Part, x: number, z: number, y0: number, y1: number) {
  p.box(TRIM, x - 0.42, x + 0.42, y0, y1, z - 0.42, z + 0.42, true);
  p.arc(TRIM, x, (y0 + y1) / 2, 0.2, 0.28, z + 0.42, z + 0.5, 0, Math.PI * 2, 18);
  for (const s of [-1, 1]) p.arc(TRIM, x + s * 0.36, y1 - 0.2, 0.07, 0.17, z + 0.42, z + 0.56, 0, Math.PI * 2, 12);
}

/** arched window of the hall behind the columns */
function hallWindow(p: Part, x: number, z: number, w: number): Win {
  const o: Win = { x, w, lo: B + 0.25, hi: 15.75, arch: true };
  p.pane(o, z - 0.42, FRAME, w > 2 ? 4 : 2, 4, 0.12, '#5b6a72');
  const y = o.hi - w / 2;
  for (const s of [-1, 1]) {
    p.box(FRAME, x + s * w * 0.21 - 0.07, x + s * w * 0.21 + 0.07, o.lo, y + w * 0.4, z - 0.42, z - 0.3);
    p.box(TRIM, x + s * (w / 2 + 0.2) - 0.18, x + s * (w / 2 + 0.2) + 0.18, o.lo, y - 0.2, z, z + 0.12);
    p.box(TRIM, x + s * (w / 2 + 0.2) - 0.24, x + s * (w / 2 + 0.2) + 0.24, y - 0.2, y + 0.06, z, z + 0.22);
    branch(p, TRIM, [x + s * w * 0.66, y + w * 0.36, z + 0.05], [x + s * w * 0.4, o.hi + 0.2, z + 0.05], 0.11, 0.05);
  }
  p.box(FRAME, x - w / 2, x + w / 2, y - 0.1, y + 0.08, z - 0.42, z - 0.28);
  p.arc(TRIM, x, y + 0.02, w / 2 + 0.02, w / 2 + 0.18, z, z + 0.1, 0, Math.PI, 12);
  p.arc(TRIM, x, y + 0.02, w / 2 + 0.18, w / 2 + 0.36, z, z + 0.18, 0, Math.PI, 12);
  p.prism(TRIM, [[x - 0.13, o.hi], [x + 0.13, o.hi], [x + 0.2, o.hi + 0.5], [x - 0.2, o.hi + 0.5]], z, z + 0.32);
  return o;
}

/** projecting middle part with its two orders of columns; the side walls stand at z = 0 */
function centre(p: Part, l: number) {
  const [x0, x1] = [6.5, l - 6.4];
  const z = 3.5;
  const zc = 4.08;
  const cols = lines(7.6, l - 7.5, 5);
  const axes = cols.slice(0, 5).map((c, i) => (c + cols[i + 1]) / 2);
  const mid = axes[2];

  // ground floor
  const wins = axes.map((x, i) => groundBay(p, x, i === 2 ? 'gate' : i % 2 ? 'door' : 'window', z));
  p.wall(WALL, x0, x1, FOOT, 5.2, wins.map((w) => w[0]), z, 0.5);
  p.wall(WALL, x0, x1, 5.2, B, wins.map((w) => ({ ...w[1], lo: 5.93 })), z, 0.34);
  const holes = wins.flatMap(([a, b]) => [{ ...a, w: a.w + 0.5 }, { ...b, x: b.x, w: b.w + 1, hi: b.hi + 0.5, lo: 5.93 }]);
  p.courses(SAND, x0, x1, 2.2, 5.7, z, 0.1, 0.5, holes, 0, 0.16);
  p.courses(SAND, x0, x1, 5.92, 7.6, z, 0.1, 0.5, holes, 0, 0.16);
  for (const [i, x] of cols.entries()) {
    drumColumn(p, x, zc);
    if (i === 0 || i === 5) block(p, x, zc, 7.75, B - 0.6);
    else if (i === 1 || i === 4) {
      p.box(TRIM, x - 0.34, x + 0.34, 7.95, B - 0.7, zc + 0.4, zc + 0.6);
      mask(p, TRIM, x, 8.45, zc + 0.58, 0.6);
    }
  }
  p.run([[x0 - 0.5, z], [x0 - 0.5, zc + 0.35], [x1 + 0.5, zc + 0.35], [x1 + 0.5, z]], [[0, 7.75], [0.04, 7.75], [0.04, 8], [0.1, 8.02], [0.1, 8.12], [0, 8.15], [0, B - 0.75], [0.12, B - 0.7], [0.12, B - 0.5], [0.42, B - 0.4], [0.48, B - 0.1], [0, B - 0.05]], TRIM);
  p.up(TRIM, [x0 - 0.5, 7.75, zc + 0.35], [x1 + 0.5, 7.75, zc + 0.35], [x0 - 0.5, 7.75, z]);
  p.quad('#c9c0ae', [x0 - 0.5, 7.75, z], [x1 + 0.5, 7.75, z], [x1 + 0.5, 7.75, zc + 0.35], [x0 - 0.5, 7.75, zc + 0.35]);
  p.dentils(TRIM, x0 - 0.5, x1 + 0.5, B - 0.7, B - 0.55, zc + 0.4, zc + 0.62, 0.26, 0.14);
  p.text('#6e6652', 'BURGTHEATER IM', mid - 1.45, 8.24, 0.25, zc + 0.36, 0.03);
  p.text('#6e6652', 'KASINO', mid + 1.75, 8.22, 0.4, zc + 0.36, 0.03, 7);

  // hall
  p.box(TRIM, x0 - 0.5, x1 + 0.5, B - 0.1, B, z - 0.2, zc + 0.5);
  const hall = axes.map((x) => hallWindow(p, x, z, 2.25));
  p.wall(WALL, x0, x1, B, C, hall, z, 0.45);
  for (const [i, x] of cols.entries()) {
    p.box(TRIM, x - 0.55, x + 0.55, B, B + 1.12, zc - 0.55, zc + 0.52, true);
    p.box(TRIM, x - 0.62, x + 0.62, B + 1.12, B + 1.28, zc - 0.6, zc + 0.58, true);
    corinthian(p, TRIM, x, zc, B + 1.28, 16.35, 0.36, false, 12);
    for (const a of lines(0, Math.PI, 7)) p.limb(LINE, [x + Math.cos(a) * 0.35, B + 1.9, zc + Math.sin(a) * 0.35], [x + Math.cos(a) * 0.31, 15.3, zc + Math.sin(a) * 0.31], 0.018, 0.018, 3);
    p.box(WALL, x - 0.4, x + 0.4, B, 16.35, z, z + 0.1);
    block(p, x, zc, 16.35, C + 0.35);
    p.run([[x - 0.45, z], [x - 0.45, zc + 0.42], [x + 0.45, zc + 0.42], [x + 0.45, z]], [[0, C + 0.3], [0.1, C + 0.35], [0.12, C + 0.5], [0.36, C + 0.56], [0.4, C + 0.75], [0, C + 0.8]], TRIM);
    p.up(TRIM, [x - 0.45, C + 0.8, z], [x + 0.45, C + 0.8, z], [x + 0.45, C + 0.8, zc + 0.42]);
    p.up(TRIM, [x - 0.45, C + 0.8, z], [x + 0.45, C + 0.8, zc + 0.42], [x - 0.45, C + 0.8, zc + 0.42]);
    if (i < 5) p.balustrade(TRIM, x + 0.58, cols[i + 1] - 0.58, B, 1.2, zc + 0.12, 0.36, 0.34);
  }
  p.run([[x0, 0], [x0, z], [x1, z], [x1, 0]], [[0.04, 16.35], [0.04, 16.6], [0.1, 16.62], [0.1, 16.85], [0.04, 16.88], [0.04, C + 0.3], [0.14, C + 0.36], [0.14, C + 0.5], [0.4, C + 0.56], [0.44, C + 0.75], [0, C + 0.8]], TRIM);
  p.dentils(TRIM, x0, x1, C + 0.34, C + 0.5, z, z + 0.24, 0.26, 0.14);

  // top storey with the statues
  const top = [0, 1, 3, 4].map((i) => topWindow(p, axes[i], z, 1.4));
  p.wall(WALL, x0, x1, C, D + 0.5, top, z, 0.32);
  joints(p, LINE, x0, x1, C + 0.9, D - 1.3, 0.52, z, [...top.map((w) => ({ ...w, w: w.w + 0.5, hi: 20 })), { x: mid, w: 4.8, lo: C, hi: D }]);
  for (const [i, x] of cols.entries()) {
    p.box(TRIM, x - 0.42, x + 0.42, C + 0.8, C + 1.35, zc - 0.5, zc + 0.36, true);
    p.box(TRIM, x - 0.48, x + 0.48, C + 1.35, C + 1.45, zc - 0.5, zc + 0.42, true);
    const inner = i === 2 || i === 3;
    if (!inner) continue;
    p.box(TRIM, x - 0.4, x + 0.4, C + 1.45, D - 1.2, z, zc - 0.32);
    p.box(TRIM, x - 0.46, x + 0.46, C + 3.86, D - 1.2, z, zc + 0.4);
  }
  p.box(WALL, mid - 1.45, mid + 1.45, C + 0.8, C + 1.2, z, z + 0.3);
  p.surround(TRIM, { x: mid, w: 2.5, lo: C + 1.15, hi: C + 3.75 }, z, 0.14, 0.14, 0);
  const [g0, g1] = [cols[2] - 0.5, cols[3] + 0.5];
  const u = D + 0.5;
  p.run([[x0, 0], [x0, z], [g0, z], [g0, zc + 0.3], [g1, zc + 0.3], [g1, z], [x1, z], [x1, 0]], crown(u), TRIM);
  p.box(WALL, g0, g1, u - 1.75, u, z, zc + 0.3);
  brackets(p, x0, g0 - 0.3, u, z);
  brackets(p, g1 + 0.3, x1, u, z);
  brackets(p, g0, g1, u, zc + 0.3);
  // gable over the arms
  const f = zc + 0.3;
  p.prism(WALL, [[g0, u], [g1, u], [mid, u + 1.35]], z - 0.6, f);
  for (const s of [-1, 1]) {
    const e = s > 0 ? g1 + 1.1 : g0 - 1.1;
    const r: Pt2[] = [[e, u], [e, u + 0.3], [mid, u + 1.95], [mid, u + 1.5]];
    p.prism(TRIM, s > 0 ? r : r.reverse(), z - 0.6, f + 1.05);
  }
  parapet(p, x0 - 0.1, g0 - 0.2, 2, z + 0.2, u);
  parapet(p, g1 + 0.2, x1 + 0.1, 2, z + 0.2, u);
  p.volume([[x0 + 0.7, -0.9], [x0 + 0.7, z - 0.7], [x1 - 0.7, z - 0.7], [x1 - 0.7, -0.9]], FOOT, u - 0.1, LEAD, WALL);
  p.volume([[x0, -0.9], [x0, z], [x1, z], [x1, -0.9]], u - 0.05, u, LEAD, null);

  // sides of the projection: one bay with a column at the corner
  for (const s of [-1, 1]) {
    const [a, b]: Pt2[] = s < 0 ? [[x0, 0], [x0, z]] : [[x1, z], [x1, 0]];
    p.on(a, b, (q, w) => {
      const x = s < 0 ? 1.45 : w - 1.45;
      const c = s < 0 ? w - 0.45 : 0.45;
      const [o, h] = groundBay(q, x, 'window', 0);
      q.wall(WALL, 0, w, FOOT, 5.2, [o], 0, 0.5);
      q.wall(WALL, 0, w, 5.2, B, [{ ...h, lo: 5.93 }], 0, 0.34);
      drumColumn(q, c, 0.35);
      block(q, c, 0.35, 7.75, B - 0.6);
      q.run([[0, 0], [w, 0]], [[0.04, 7.75], [0.1, 8.02], [0.1, 8.12], [0.04, 8.15], [0.04, B - 0.75], [0.12, B - 0.5], [0.42, B - 0.4], [0.48, B - 0.1], [0, B - 0.05]], TRIM);
      const g = hallWindow(q, x, 0, 1.7);
      q.wall(WALL, 0, w, B, C, [g], 0, 0.45);
      q.balustrade(TRIM, x - 1.1, x + 1, B, 1.2, 0.3, 0.36, 0.3);
      q.box(TRIM, c - 0.55, c + 0.55, B, B + 1.28, 0, 0.9);
      corinthian(q, TRIM, c, 0.35, B + 1.28, 16.35, 0.36, false, 10);
      block(q, c, 0.35, 16.35, C + 0.35);
      q.box(TRIM, c - 0.8, c + 0.8, C + 0.4, C + 0.8, 0, 1.15);
      q.box(TRIM, c - 0.45, c + 0.45, C + 0.8, C + 1.45, 0, 0.75);
      const t = topWindow(q, x, 0, 1.1);
      q.wall(WALL, 0, w, C, u, [t], 0, 0.3);
      brackets(q, 0, w, u, 0);
      parapet(q, 0, w - 0.2, 1, -0.2, u);
    });
  }
}

/** onion-shaped cap with gilded ribs over the round corner */
function dome(p: Part) {
  const y = D;
  p.lathe(TRIM, [[2.75, y], [2.75, y + 0.35], [2.5, y + 0.4], [2.5, y + 1.75], [2.75, y + 1.85], [2.8, y + 2.05], [2.1, y + 2.1]], TX, TZ, 20);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const q = new Part();
    q.surround(TRIM, { x: 0, w: 0.6, lo: y + 0.7, hi: y + 1.35 }, 2.47, 0.12, 0.08, 0);
    q.flat(PANE, -0.3, 0.3, y + 0.7, y + 1.35, 2.5);
    p.add(q, TX, 0, TZ, a);
    // palmettes round the foot of the dome
    const f = new Part();
    palmette(f, TRIM, 0, y + 1.98, 2.46, 1.35, 0.85, 0.16);
    p.add(f, TX, 0, TZ, a + 0.314);
  }
  const shell: Pt2[] = [[2.05, y + 2.1], [2.2, y + 2.6], [2.15, y + 3.2], [1.85, y + 3.8], [1.3, y + 4.3], [0.6, y + 4.6], [0.2, y + 4.7]];
  p.lathe('#2e3233', shell, TX, TZ, 20);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const at = ([r, h]: Pt2, t = 0): V3 => [TX + Math.sin(a + t) * (r + 0.03), h + 0.02, TZ + Math.cos(a + t) * (r + 0.03)];
    for (let k = 0; k + 1 < shell.length; k++) p.limb(GOLD, at(shell[k]), at(shell[k + 1]), 0.05, 0.05, 6);
    // swags between the ribs
    p.limb(GOLD, at(shell[3]), at([2.08, y + 3.4], 0.31), 0.035, 0.035, 3);
    p.limb(GOLD, at([2.08, y + 3.4], 0.31), at(shell[3], 0.63), 0.035, 0.035, 3);
  }
  p.lathe(GOLD, [[0.3, y + 4.65], [0.14, y + 4.9], [0.2, y + 5.1], [0.06, y + 5.3], [0.05, y + 5.9], [0.16, y + 6.05], [0.04, y + 6.2], [0.02, y + 7.4]], TX, TZ, 6);
}

/** half of a cresting panel: arch round the palmette, scroll towards the post, scroll at the foot */
const CREST: Pt2[][] = [
  [[0, 0.46], [0.15, 0.45], [0.27, 0.34], [0.27, 0.2], [0.18, 0.12], [0.12, 0.18], [0.17, 0.22]],
  [[0.27, 0.2], [0.29, 0.38], [0.4, 0.47], [0.49, 0.4], [0.46, 0.3], [0.38, 0.31], [0.4, 0.37]],
  [[0.24, 0.1], [0.34, 0.2], [0.46, 0.2], [0.5, 0.12], [0.42, 0.09]],
];

/** gilt iron cresting between posts */
function crest(p: Part, a: Pt2, b: Pt2, y: number) {
  p.on(a, b, (q, l) => {
    q.box(GOLD, 0, l, y + 0.02, y + 0.07, -0.03, 0.03, true);
    const n = Math.max(1, Math.round(l / 1.1));
    const w = l / n;
    const c = new Part();
    palmette(c, GOLD, 0, y + 0.09, 0, 0.4, 0.3, 0.05, 5);
    for (const s of [-1, 1]) for (const line of CREST) stroke(c, GOLD, line.map(([u, v]): Pt2 => [s * u * w, y + v]), 0.055, 0, 2);
    for (const x of bays(0, l, n)) for (const turn of [0, Math.PI]) q.add(c, x, 0, 0, turn);
    for (let i = 1; i < n; i++) q.lathe(GOLD, [[0.025, y], [0.02, y + 0.5], [0.05, y + 0.56], [0.015, y + 0.62], [0, y + 0.72]], i * w, 0, 6);
    for (const x of [0, l]) q.lathe(GOLD, [[0.07, y], [0.05, y + 1], [0.12, y + 1.15], [0.02, y + 1.3], [0.02, y + 2]], x, 0, 10);
  });
}

export function buildPalaisLudwigViktor(): Part {
  const p = new Part();
  p.on(W0, W1, (q, l) => {
    front(q, 0, 6.5, { axes: [2.95], quoin: [true, true] });
    front(q, l - 6.4, l, { axes: [l - 2.95], quoin: [true, true] });
    centre(q, l);
  });
  p.on(W1, S1, (q, l) => {
    front(q, 0, l, { axes: [2.3, 5], blind: [1], quoin: [true, false] });
  });
  const seven = (l: number, n: number) => bays(0.9, l - 0.9, n);
  p.on(T1, W0, (q, l) => {
    front(q, 0, l, { axes: seven(l, 7), shops: true, portal: 3 });
  });
  p.on(E0, T0, (q, l) => {
    front(q, 0, l, { axes: seven(l, 6), shops: true });
  });

  // round corner
  const turret = new Part();
  const half = 3.6;
  corner(turret, half);
  bend(p, turret, TX, TZ, TR, (173.9 * Math.PI) / 180);

  for (const [a, b] of [[W1, S1]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => parapet(q, 0, l, 4, -0.1));
  p.on(T1, W0, (q, l) => parapet(q, 1.6, l, 7, -0.1));
  p.on(E0, T0, (q, l) => parapet(q, 0, l - 1.6, 6, -0.1));
  p.on(W0, W1, (q, l) => {
    parapet(q, 0, 6.4, 1, -0.1);
    parapet(q, l - 6.3, l, 1, -0.1);
  });

  // mouldings carried round the whole street side
  const arc = Array.from({ length: 11 }, (_, i): Pt2 => {
    const a = ((102 + (143.8 * i) / 10) * Math.PI) / 180;
    return [TX + Math.sin(a) * TR, TZ + Math.cos(a) * TR];
  });
  const at = (t: number): Pt2 => {
    const k = Math.hypot(W1[0] - W0[0], W1[1] - W0[1]);
    return [W0[0] + ((W1[0] - W0[0]) * t) / k, W0[1] + ((W1[1] - W0[1]) * t) / k];
  };
  const len = Math.hypot(W1[0] - W0[0], W1[1] - W0[1]);
  for (const path of [[E0, ...arc, W0, at(6.5)], [at(len - 6.4), W1, S1]])
    for (const profile of [belt, balcony, course, crown(D)]) p.run(path, profile, TRIM);

  // balcony over the portal on the ring, bowed one at the corner
  p.on(T1, W0, (q, l) => {
    const ax = seven(l, 7);
    const [x0, x1] = [ax[2] - 1.75, ax[4] + 1.75];
    q.box(TRIM, x0, x1, B - 0.28, B, 0, 1.25, true);
    for (const x of [x0 + 0.35, ax[3] - 1.75, ax[3] + 1.75, x1 - 0.35]) {
      q.limb(TRIM, [x, B - 0.45, 0.95], [x, B - 0.95, 0.12], 0.2, 0.14, 6);
      q.box(TRIM, x - 0.35, x + 0.35, B, B + 1.14, 0.85, 1.27, true);
    }
    for (const [a, b] of [[x0 + 0.7, ax[3] - 2.1], [ax[3] - 1.4, ax[3] + 1.4], [ax[3] + 2.1, x1 - 0.7]]) q.balustrade(TRIM, a, b, B, 1.05, 1.05, 0.36, 0.26);
    for (const x of [x0 + 0.12, x1 - 0.12]) q.box(TRIM, x - 0.12, x + 0.12, B, B + 1.05, 0, 1.2, true);
    for (const x of bays(0, l, 5)) q.parasol(x, 3.4, FOOT, 3.4, 3.4, 0, '#e4d9c3');
  });
  const rail = new Part();
  rail.box(TRIM, -half, half, B - 0.3, B, 0, 1.25, true);
  for (const x of lines(-half + 0.3, half - 0.3, 3)) rail.box(TRIM, x - 0.3, x + 0.3, B, B + 1.12, 0.85, 1.25, true);
  for (const x of bays(-half + 0.3, half - 0.3, 3)) rail.balustrade(TRIM, x - 0.8, x + 0.8, B, 1.05, 1.05, 0.4, 0.26);
  bend(p, rail, TX, TZ, TR, (173.9 * Math.PI) / 180);
  dome(p);

  // walls behind the windows, party walls and court
  const back: Pt2[] = [[356.4, 517.7], [368.3, 548.3], [379.3, 544.2], [397.2, 538.2], [399, 535.6], [397.9, 532.8], [399.7, 530.1], [401.8, 531.5], [407.4, 522.7], [386.6, 508.5], [384.6, 506.5], [382.4, 507.8]];
  p.volume(back, FOOT, 22, LEAD, WALL, [[[377, 525.7], [386.7, 522], [390.6, 532.3], [380.9, 536]]]);
  p.faces(ROOF, (f) => skin(ROOF.indexOf(f)), 22, WALL);

  for (const [a, b] of [[[360.7, 528.12], [364.38, 537.95]], [[362.25, 520.83], [364.45, 526.68]], [[368.13, 536.52], [370.25, 542.18]], [[364.45, 526.68], [360.7, 528.12]], [[364.38, 537.95], [368.13, 536.52]]] as Array<[Pt2, Pt2]>) crest(p, a, b, 27.25);
  // oval dormers in the mansard over the square
  for (const [x, z] of [[359.2, 529.9], [360.6, 533.7], [362, 537.5]] as Pt2[]) {
    const q = new Part();
    q.box(TRIM, -0.5, 0.5, 24, 24.9, -1.2, 0.35);
    q.arc(TRIM, 0, 24.9, 0, 0.62, -1.2, 0.4, 0, Math.PI, 16);
    q.arc(PANE, 0, 24.75, 0, 0.34, 0.4, 0.43, 0, Math.PI * 2, 24);
    p.add(q, x, 0, z, Math.atan2(-32.3, 12.3));
  }
  for (const [x, z] of [[371.5, 517.6], [383.5, 512.7]] as Pt2[]) p.chimney(x, z, 24, 28.2, 2.4, 0.8, 0.37, '#dcd6c8');
  return p;
}
