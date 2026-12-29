import type { Pt2 } from '../../../types';
import { offset, Part, type V3 } from '../../heroes/iconicKit';
import { rounded, shape, stroke } from '../../heroes/ringOrnament';
import { hall } from './roofs';
import { DRUM, GOLD, LEAD, LINE_OF_WALLS as W, SHADE, WHITE, Y } from './plan';
import { BROAD, crown, greenWreath, type Hole, LINE, lines, mirrored, owls, pierced, ringField, rings, rnd, SLIM, stems, studs, teeth, tuft } from './relief';

/** Walls of the cubes, the aisles and the rear hall, and the four pylons round the dome. */
const FRAME = 'clean#ecebe3';
const CORE = '#2b2d2c';

/** roughcast: short dents in every direction */
function dents(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, holes: Hole[], per = 60) {
  const n = Math.round((x1 - x0) * (y1 - y0) * per);
  q.detail(0.03, () => {
    for (let i = 0; i < n; i++) {
      const [x, y] = [x0 + (x1 - x0) * ((i * 0.754877666) % 1) + 0.09 * (rnd(i, 31) - 0.5), y0 + (y1 - y0) * ((i * 0.569840291) % 1) + 0.07 * (rnd(i, 32) - 0.5)];
      if (holes.some((h) => x > h.x0 - 0.06 && x < h.x1 + 0.06 && y > h.y0 - 0.06 && y < h.y1 + 0.06)) continue;
      const a = rnd(i, x0) * Math.PI;
      const [c, s] = [Math.cos(a) * 0.035, Math.sin(a) * 0.035];
q.quad('#85867f', [x - c, y - s, z + 0.004], [x + s * 0.42, y - c * 0.42, z + 0.004], [x + c, y + s, z + 0.004], [x - s * 0.42, y + c * 0.42, z + 0.004]);
    }
  });
}

/** opening of a window: its wall stays open, glass and bars stand at the back */
const gap = (x0: number, x1: number, y0: number, y1: number, d = 0.3): Hole => ({ x0, x1, y0, y1, d, back: null });
const win = (h: Hole) => ({ x: (h.x0 + h.x1) / 2, w: h.x1 - h.x0, lo: h.y0, hi: h.y1 });
const bar = (q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.06) => q.box(FRAME, x0, x1, y0, y1, z, z + d);

/** tall window: small panes above, large ones below the transom, narrow lights at the sides */
function tall(q: Part, h: Hole) {
  const z = -h.d;
  const [w, t] = [h.x1 - h.x0, h.y0 + (h.y1 - h.y0) * 0.43];
  q.pane(win(h), z, FRAME, 1, 1, 0.05);
  const [a, b] = [h.x0 + w * 0.21, h.x1 - w * 0.21];
  for (const x of [a, b]) bar(q, x - 0.035, x + 0.035, h.y0, h.y1, z);
  bar(q, h.x0, h.x1, t - 0.05, t + 0.05, z, 0.08);
  for (let i = 1; i < 6; i++) { const y = t + ((h.y1 - t) * i) / 6; bar(q, h.x0, h.x1, y - 0.012, y + 0.012, z, 0.04); }
  for (let i = 1; i < 4; i++) { const x = a + ((b - a) * i) / 4; bar(q, x - 0.012, x + 0.012, t, h.y1, z, 0.04); }
  q.box(LEAD, h.x0 - 0.06, h.x1 + 0.06, h.y0 - 0.05, h.y0, z, 0.07);
}
/** window of the basement, three lights and a small-paned one */
function low(q: Part, h: Hole) {
  const z = -h.d;
  q.pane(win(h), z, FRAME, 3, 1, 0.05);
  const y = h.y1 - 0.3;
  bar(q, h.x0, h.x1, y - 0.03, y + 0.03, z);
  const n = Math.round((h.x1 - h.x0) / 0.16);
  for (let i = 1; i < n; i++) { const x = h.x0 + ((h.x1 - h.x0) * i) / n; bar(q, x - 0.01, x + 0.01, h.y0, y, z, 0.03); }
}

/** tree of plaster on a corner pier: crown, stems, a tuft on a side twig, the stepped block with its three flowers, two pairs of rings */
function tree(q: Part, x0: number, x1: number, flip: boolean) {
  const at = (u: number) => (flip ? x1 - (x1 - x0) * u : x0 + (x1 - x0) * u);
  crown(q, x0, x1, Y.crown, 8.78, 0);
  stems(q, BROAD, at(0), at(1), 4.52, Y.crown, 0);
  tuft(q, '#f3f1e8', at(0.76), 6.66, 0.01, 0.23, 7, 1.9);
  for (const [a, b] of [[4.5, 4.52]]) q.box(LEAD, x0, x1, a, b, 0, 0.07);
  // three flowers in a net of tendrils
  const c = (x0 + x1) / 2;
  for (const k of [-1, 0, 1]) {
    const x = c + k * 0.34;
    q.arc(LINE, x, 4.14, 0.085, 0.1, 0.05, 0.075, 0, Math.PI * 2, 12);
    q.arc(WHITE, x, 4.14, 0, 0.085, 0.05, 0.085, 0, Math.PI * 2, 12);
    q.arc(LINE, x, 4.14, 0.03, 0.045, 0.05, 0.095, 0, Math.PI * 2, 10);
    tuft(q, SHADE, x, 4.14, 0.086, 0.09, 6);
  }
  q.detail(0.03, () => {
    for (const s of [-1, 1]) for (const r of [0, 0.03]) {
      const k = 1 - r * 3;
      stroke(q, LINE, [[c, 4.0 + r], [c + s * 0.17, 3.98 + r], [c + s * 0.26, 4.2], [c + s * 0.36, 4.27 - r], [c + s * 0.5 * k, 4.18], [c + s * 0.58 * k, 4.3 - r], [c + s * 0.66 * k, 4.16], [c + s * 0.6 * k, 3.98 + r], [c + s * 0.42, 3.97 + r]], 0.022, 0.066, 3);
    }
  });
  for (const u of [0.1, 0.25, 0.75, 0.9]) {
    const x = x0 + (x1 - x0) * u;
    for (const [r0, r1] of [[0.055, 0.075], [0.018, 0.034]]) q.arc(LINE, x, 3.62, r0, r1, 0.05, 0.075, 0, Math.PI * 2, 12);
  }
}
/** block at the foot of a tree, its ends cut into three steps */
const steps = (x0: number, x1: number, w = 0.3): Hole[] => [x0, x1 - w].flatMap((x, i) => [3.98, 4.17, 4.36].map((y) => ({ x0: i ? x : x - 0.01, x1: i ? x1 + 0.01 : x + w, y0: y, y1: y + 0.07, d: 0.055 })));

/** flowering shrub in low relief between the tall windows, over a panel */
function shrub(q: Part, x0: number, x1: number) {
  const [c, w] = [(x0 + x1) / 2, x1 - x0];
  const at = (u: number, v: number): Pt2 => [c + (u - 528) * (w / 930), 3.74 + (532 - v) * (w / 930)];
  const plate = rounded([[60, 530], [62, 500], [70, 300], [95, 220], [150, 215], [260, 290], [450, 270], [610, 270], [790, 290], [920, 215], [960, 225], [985, 300], [992, 500], [990, 530]].map(([u, v]) => at(u, v)), false, 3);
  shape(q, '#f2f0e8', plate, 0.034);
  for (let i = 0; i + 1 < plate.length; i++) q.quad(SHADE, [...plate[i + 1], 0], [...plate[i], 0], [...plate[i], 0.034], [...plate[i + 1], 0.034]);
  q.detail(0.03, () => {
    const g = (l: number[][], k = 0.014) => { for (const s of [1, -1]) stroke(q, LINE, l.map(([u, v]) => at(528 + s * (u - 528), v)), k, 0.038, 3); };
    for (const r of [0, 1, 2]) {
      g([[505 - r * 6, 372], [460 + r * 9, 400 + r * 4], [458 + r * 11, 455 - r * 5], [505 - r * 2, 490 - r * 12]]);
      g([[455 - r * 4, 392 + r * 13], [390, 372 + r * 18], [340 + r * 14, 392 + r * 14], [330 + r * 16, 430], [370 + r * 8, 465 - r * 6], [418 - r * 8, 440], [425 - r * 12, 462]]);
      g([[318, 312 + r * 16], [262, 316 + r * 18], [235, 332 + r * 14], [190, 362 + r * 10], [135, 350 - r * 6]]);
      g([[280 + r * 5, 500 - r * 22], [330, 522 - r * 16], [390, 520 - r * 18], [430 - r * 5, 480 - r * 5]]);
    }
    g([[300, 295], [225, 268], [160, 245], [100, 255], [98, 275], [150, 278], [215, 300], [250, 300]]);
    g([[130, 330], [175, 325], [215, 345], [160, 352]]); g([[100, 432], [150, 470], [210, 480], [240, 495]]); g([[100, 432], [110, 480], [170, 512], [240, 500]]);
    g([[262, 390], [272, 420], [262, 470]]); g([[515, 532], [515, 500], [470, 495], [430, 520], [428, 532]]); g([[528, 372], [528, 530]]); g([[478, 290], [505, 310], [488, 340], [510, 352]]);
  });
  // five heads of round blossoms
  for (const [u, v] of [[270, 203], [526, 198], [785, 203], [400, 312], [658, 312]]) {
    const [x, y] = at(u, v);
    const r = (76 * w) / 930;
    q.arc(LINE, x, y, 0, r * 1.05, 0, 0.05, 0, Math.PI * 2, 14);
    for (const [a, b, k] of [[0, 0.5, 0.42], [-0.52, -0.28, 0.4], [0.52, -0.28, 0.4], [0, -0.42, 0.44], [0, 0.05, 0.3], [-0.42, 0.32, 0.27], [0.42, 0.32, 0.27], [-0.72, 0.1, 0.24], [0.72, 0.1, 0.24], [-0.3, 0.68, 0.22], [0.3, 0.68, 0.22]]) {
      const [m, n] = [x + a * r, y + b * r];
      q.arc('#f2f0e8', m, n, 0, k * r * 0.9, 0.04, 0.062 + k * 0.02, 0, Math.PI * 2, 9);
      if (k > 0.38 && b !== -0.42) q.arc(LINE, m, n, k * r * 0.4, k * r * 0.56, 0.05, 0.074, 0, Math.PI * 2, 9);
    }
  }
  q.box(WHITE, x0 - 0.02, x1 + 0.02, 3.66, 3.74, 0, 0.05);
  q.box(WHITE, x0 - 0.02, x1 + 0.02, 3.26, 3.36, 0, 0.05);
}

/** ornament and openings by wall of the plan; x runs along the wall */
const T: Hole[] = [gap(2.15, 3.38, 3.23, 5.76), gap(4.98, 6.21, 3.23, 5.76)];
const HIGH = gap(2.17, 6.3, 7.22, 8.36);
const SLITS = [gap(0.35, 0.78, 3.4, 5.65), gap(1.3, 1.73, 3.4, 5.65)];
const BLIND = [5.15, 9.77, 14.4].map((x) => ({ x0: x - 1.33, x1: x + 1.33, y0: 4.57, y1: 8.36, d: 0.16 }));
const VENT: Hole = { x0: 1.6, x1: 2.05, y0: 5.9, y1: 6.9, d: 0.08, back: '#8d938f' };
const holes: Hole[][] = [
  [], [...lines(1.38, 9.3, 3.42, 3.76, 3, 0.06)],
  [...T, HIGH, ...Array.from({ length: 13 }, (_, i) => ({ x0: 2.02 + i * 0.355, x1: 2.11 + i * 0.355, y0: 6.92, y1: 7.01, d: 0.04, back: LINE }))],
  [], SLITS, [],
  [...BLIND, ...BLIND.flatMap((b) => lines(b.x0, b.x1, 3.78, 4.22)), ...lines(1.65, 1.98, 5.03, 5.3), ...lines(17.57, 17.9, 5.03, 5.3), ...[0.09, 0.91].flatMap((k) => [2.5, 7.46, 12.08, 17.05].map((x) => ({ x0: x - 0.5 + k - 0.035, x1: x - 0.5 + k + 0.035, y0: 7.45, y1: 7.85, d: 0.05 })))],
  [VENT],
  [{ x0: 0.55, x1: 2.2, y0: 2.95, y1: 6.7, d: 0.1 }, { x0: 2.9, x1: 4.6, y0: 2.95, y1: 8.9, d: 0.1 }], [],
];
const under: Hole[][] = [[], [], [gap(1.9, 3.65, -0.5, 1.66), gap(4.87, 6.58, -0.5, 1.66)], [], [gap(0.4, 1.4, 0.7, 1.6)], [], BLIND.map((b) => gap(b.x0 + 0.1, b.x1 - 0.1, 0.5, 1.5)), [{ x0: 0.95, x1: 1.95, y0: -0.6, y1: 2.08, d: 0.4, back: '#1f3a2e' }], [], [{ x0: 8.99, x1: 10.7, y0: 0.8, y1: 2.3, d: 0.5, back: null }]];
const tops = [Y.eaves, Y.eaves, Y.eaves, 9.9, 9.9, Y.aisle, Y.aisle, Y.aisle, 9.75, 9.75];

/** rolled cushion of sheet on a parapet: profile x, y with its round end outside, white caps */
function cushion(p: Part, x: number, y: number, z0: number, z1: number, s = 1, w = 1) {
  const o = rounded([[0, 0], [0, 0.42], [-0.1, 0.56], [-0.3, 0.58], [-0.46, 0.46], [-0.6, 0.28], [-0.95, 0.13], [-1.5, 0]].map(([a, b]): Pt2 => [x + a * s * w, y + b]), false, 3);
  for (const [z, f] of [[z1, 1], [z0, -1]]) {
    const t = new Part();
    shape(t, WHITE, o.map(([a, b]): Pt2 => [a * f, b]), 0);
    p.add(t, 0, 0, z, f > 0 ? 0 : Math.PI);
  }
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = s > 0 ? [o[i], o[i + 1]] : [o[i + 1], o[i]];
    p.quad(i < 2 ? WHITE : LEAD, [a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]);
  }
}

function half(p: Part) {
  const wall = (i: number, draw: (q: Part, l: number) => void) => p.on(W[i], W[i + 1], draw);
  // plinth of roughcast with its flat border, two ledges over it
  const P = offset(W, 0.14, false);
  P[P.length - 1][0] = 0;
  for (let i = 0; i < 10; i++) p.on(P[i], P[i + 1], (q, l) => {
    const top = Y.plinth;
    pierced(q, WHITE, 0, l, Y.ground, top, 0, under[i]);
    dents(q, 0.05, l - 0.05, i < 3 ? -0.3 : 0.15, i === 2 ? 1.64 : 2.14, 0, under[i], i < 5 ? 105 : 42);
    for (const h of under[i]) if (h.back === null && i < 9) {
      low(q, h);
      // lintel with three sunk lines
      const [a, b] = [h.x0 - 0.22, h.x1 + 0.22];
      pierced(q, WHITE, a, b, h.y1 + 0.04, Y.plinth - 0.03, 0.05, lines(a + 0.08, b - 0.08, h.y1 + 0.12, h.y1 + 0.42));
    }
  });
  p.run([...W.slice(0, 10), [1.6, W[10][1]]], [[0.14, Y.plinth], [0.14, Y.plinth + 0.04], [0.09, Y.plinth + 0.07], [0.09, 2.62], [0.05, 2.66], [0.05, Y.ledge], [0, Y.ledge + 0.03]], WHITE);

  for (let i = 0; i < 9; i++) wall(i, (q, l) => pierced(q, WHITE, 0, l, Y.plinth, tops[i], 0, holes[i]));

  // front of the cube: band under the crowns, trees at both ends, pier at the entrance
  wall(1, (q, l) => {
    for (const [y0, y1, d] of [[7.6, 7.72, 0.08], [7.72, 7.92, 0.17], [7.92, 8.0, 0.1]]) q.box(WHITE, 0.66, l - 1.3, y0, y1, 0, d);
    q.box(LEAD, 0.64, l - 1.28, 8.0, 8.03, 0, 0.19);
    crown(q, 0.03, 1.98, 8.04, 8.8, 0, true);
    crown(q, 0.03, 0.6, Y.crown, 8.04, 0, true);
    stems(q, SLIM, 0.1, 0.52, 4.52, Y.crown, 0, '#a89a62');
    crown(q, l - 1.32, l, 8.04, 8.8, 0);
    crown(q, l - 0.5, l, Y.crown, 8.04, 0);
    stems(q, SLIM, l - 0.44, l - 0.06, 4.52, Y.crown, 0);
    for (const [a, b] of [[0, 0.56], [l - 0.56, l]]) { pierced(q, WHITE, a, b, 3.9, 4.5, 0.06, steps(a, b, 0.56)); q.box(LEAD, a, b, 4.5, 4.52, 0, 0.07); }
    for (const [a, b] of [[0, 1.28], [l - 0.7, l]]) { q.box(WHITE, a, b, Y.ledge, 3.9, 0, 0.07); }
    q.box(LEAD, 1.3, l - 0.72, 3.78, 3.81, 0, 0.05);
  });
  // side of the cube
  wall(2, (q, l) => {
    for (const [a, b, f] of [[0.02, 1.92, false], [l - 1.68, l - 0.02, true]] as const) {
      pierced(q, WHITE, a, b, 3.9, 4.5, 0.06, steps(a, b));
      q.box(WHITE, a, b, Y.ledge, 3.9, 0, 0.055);
      tree(q, a, b, f);
    }
    for (const h of T) tall(q, h);
    q.pane(win(HIGH), -0.3, FRAME, 5, 1, 0.07);
    for (let i = 1; i < 15; i++) { const x = HIGH.x0 + ((HIGH.x1 - HIGH.x0) * i) / 15; bar(q, x - 0.012, x + 0.012, HIGH.y0, HIGH.y1, -0.12, 0.024); }
    bar(q, HIGH.x0, HIGH.x1, 7.5, 7.524, -0.12, 0.024);
    q.box(LEAD, HIGH.x0 - 0.05, HIGH.x1 + 0.05, 7.17, 7.22, -0.3, 0.06);
    for (const [y0, y1, d] of [[5.86, 5.95, 0.05], [5.95, 6.04, 0.1], [6.04, 6.14, 0.05], [6.14, 6.2, 0.1]]) q.box(WHITE, 2.0, l - 1.72, y0, y1, 0, d);
    shrub(q, 3.44, 4.92);
    for (const x of [2.45, 4.24, 6.0]) q.box(WHITE, x - 0.4, x + 0.4, 8.86, 8.97, 0, 0.34);
  });
  // wall beside it: two narrow windows, over them the long looped line
  wall(4, (q, l) => {
    for (const h of SLITS) {
      q.pane(win(h), -0.3, FRAME, 1, 1, 0.05);
      bar(q, h.x0, h.x1, 4.62, 4.72, -0.3, 0.08);
    }
    q.box(LEAD, 0.25, 1.83, 3.34, 3.4, 0, 0.07);
    const at = ([u, v]: number[]): Pt2 => [0.2 + ((u - 20) / 110) * 1.75, 2.3 + (802 - v) / 102];
    for (const l of [
      [[128, 188], [70, 185], [28, 190], [22, 205], [40, 255], [70, 300], [100, 318], [122, 335], [118, 372], [80, 380], [40, 378], [20, 360], [30, 340], [60, 338], [95, 350], [120, 395], [128, 440], [122, 490]],
      [[128, 200], [70, 197], [34, 203], [48, 250], [80, 292], [112, 300], [120, 318], [100, 340], [70, 318], [45, 300], [48, 288], [80, 292]],
      [[22, 500], [16, 450], [35, 415], [65, 405], [95, 425], [100, 460], [80, 488], [55, 485], [45, 465], [55, 448], [70, 452], [72, 466], [64, 468]],
      [[128, 512], [90, 510], [50, 505], [22, 480]],
    ]) stroke(q, LINE, l.map(at), 0.028, 0.006, 3);
    // roll of sheet on top
    void l;
  });
  // aisle: studs, wreaths, owls, consoles between the blind windows
  wall(5, (q, l) => {
    studs(q, 0.1, l - 0.05, 8.18, 0);
    const h: Hole = { x0: l * 0.42, x1: l * 0.42 + 0.6, y0: 3.6, y1: 4.95, d: 0.2 };
    q.flat('#262d30', h.x0, h.x1, h.y0, h.y1, 0.006);
    q.pane(win(h), 0.01, FRAME, 1, 2, 0.04);
    q.surround(WHITE, win(h), 0, 0.12, 0.1, 0.08);
    q.prism(WHITE, [[h.x0 - 0.12, 5.07], [h.x1 + 0.12, 5.07], [h.x1 + 0.02, 5.16], [h.x0 - 0.02, 5.16]], 0, 0.08);
  });
  wall(6, (q, l) => {
    for (const [a, b] of [[0.05, 3.7], [6.55, 8.36], [11.18, 12.99], [15.8, l - 0.05]]) studs(q, a, b, 8.18, 0);
    for (const [x, end] of [[2.5, 1], [7.46, 0], [12.08, 0], [17.05, -1]]) {
      const [a, b] = [x + (end > 0 ? -0.04 : end < 0 ? -1.26 : -0.9), x + (end > 0 ? 1.26 : end < 0 ? 0.04 : 0.9)];
      const c = (a + b) / 2;
      pierced(q, WHITE, a, b, 4.62, 5.6, 0.07, [ringField(c - 0.5, c + 0.5, 4.98, 5.2)]);
      q.quad(WHITE, [a, 4.4, 0], [b, 4.4, 0], [b, 4.62, 0.07], [a, 4.62, 0.07]);
      for (const e of [a, b]) { q.quad(WHITE, [e, 4.4, 0], [e, 4.62, 0.07], [e, 5.6, 0.07], [e, 5.6, 0]); q.quad(WHITE, [e, 5.6, 0], [e, 5.6, 0.07], [e, 4.62, 0.07], [e, 4.4, 0]); }
      rings(q, c - 0.5, c + 0.5, 4.98, 5.2, 0.07);
      // rounded shelf under sheet
      q.run([[a, 0], [b, 0]], [[0.07, 5.5], [0.11, 5.6], [0.19, 5.68], [0.22, 5.78], [0.2, 5.84]], WHITE);
      q.box('#5f6f7a', a - 0.02, b + 0.02, 5.84, 5.88, 0, 0.23);
      if (!end) continue;
      owls(q, c, 5.88, 0.02);
      greenWreath(q, c - end * 0.86, 6.98, 0, 0.45, end > 0 ? 1 : -1);
    }
  });
  wall(7, (q, l) => {
    studs(q, 0.05, l - 0.05, 8.18, 0);
    for (let i = 0; i < 9; i++) q.quad('#5f6562', [VENT.x0, 5.92 + i * 0.108, -0.02], [VENT.x1, 5.92 + i * 0.108, -0.02], [VENT.x1, 6.0 + i * 0.108, -0.075], [VENT.x0, 6.0 + i * 0.108, -0.075]);
    for (const x of [1.02, 1.48]) q.box('#29493b', x, x + 0.4, 0.1, 1.98, -0.26, -0.21);
  });
  // side of the rear hall: tall sunk fields, its corner pier with a roll on top
  const pier = (q: Part, a: number, b: number) => {
    pierced(q, WHITE, a, b, Y.ledge, 10.02, 0.12, lines(a + 0.1, b - 0.05, 8.15, 8.85, 3, 0.09));
    for (const [y, x] of [[8.15, 0.3], [8.42, 0.62], [8.69, 0.95]]) for (let k = 0; k < 2; k++) q.ball(WHITE, [a + x + k * 0.13, y + 0.08, 0.09], 0.055, 10);
  };
  wall(8, (q, l) => {
    pier(q, l - 1.35, l + 0.12);
    q.flat(WHITE, 0, l, 9.75, 10.02, 0);
    q.box(LEAD, 0, l - 1.35, 10.0, 10.06, -0.3, 0.05);
    q.box(WHITE, 0, l - 1.35, 9.4, 9.5, 0, 0.05);
    q.box(LEAD, 0.55, 2.2, 6.7, 6.74, 0, 0.06);
  });
  wall(9, (q) => pier(q, -0.12, 1.45));
}

/** four pylons that lean inward, low walls with bowed tops between them, the floor under the dome */
function drum(p: Part) {
  const { x0, x1, z0, z1, top } = DRUM;
  const y0 = 9.2;
  const w = 2.45;
  const lean = 0.15;
  for (const [cx, sx] of [[x0, 1], [x1, -1]]) for (const [cz, sz] of [[z0, 1], [z1, -1]]) {
    const at = (y: number): Pt2[] => {
      const k = (lean * (y - y0)) / (top - y0);
      const [a, b, c, d] = [cx - sx * (0.12 - k), cx + sx * (w - k), cz - sz * (0.12 - k), cz + sz * (w - k)];
      const [xa, xb, za, zb] = [Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d)];
      return [[xa, zb], [xb, zb], [xb, za], [xa, za]];
    };
    const [lo, hi] = [at(y0), at(top)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const v = (r: Pt2[], n: number, y: number): V3 => [r[n][0], y, r[n][1]];
      // outer faces carry the ornament
      const out = i === (sz > 0 ? 2 : 0) || i === (sx > 0 ? 3 : 1);
      p.quad(WHITE, v(lo, i, y0), v(lo, j, y0), v(hi, j, top), v(hi, i, top));
      const front = i === 0 && sz < 0;
      p.on(lo[i], lo[j], (q, l) => {
        const zAt = (y: number) => -(lean * (y - y0)) / (top - y0);
        // gilt squares on white cords in a blue field, on all sides
        const c = l / 2;
        const t = new Part();
        t.box('#3b3f78', c - 0.72, c + 0.72, 15.33, 15.78, 0, 0.014);
        for (let r = 0; r < 3; r++) {
          const y = 15.4 + r * 0.155;
          for (const e of [-0.026, 0.026]) t.box('#efeee8', c - 0.72, c + 0.72, y + e - 0.012, y + e + 0.012, 0.012, 0.03);
          for (let k = 0; k < (r % 2 ? 6 : 5); k++) { const x = c - 0.72 + (k + (r % 2 ? 0 : 0.5)) * 0.288; t.box(GOLD, Math.max(c - 0.72, x - 0.052), Math.min(c + 0.72, x + 0.052), y - 0.052, y + 0.052, 0.02, 0.055); }
        }
        // six flutes with round heads at the outer corners
        if (out) {
          const [a, h0, h1] = [c - 0.6, front ? 12.35 : 12.2, 13.35];
          t.box(LEAD, a - 0.03, a + 1.23, h0 - 0.03, h0, 0, 0.05);
          for (let k = 0; k < 6; k++) {
            const x = a + k * 0.2;
            t.flat('#c9c6bb', x + 0.02, x + 0.1, h0, h1, 0.012);
            t.flat('#fbfaf5', x + 0.1, x + 0.18, h0, h1, 0.02);
            t.arc('#b3b0a4', x + 0.1, h1, 0, 0.08, 0, 0.013, 0, Math.PI, 6);
          }
        }
        q.add(moveZ(t, zAt), 0, 0, 0);
      });
    }
    p.volume(hi, top, top + 0.05, LEAD, LEAD);
    const cap = offset(hi, 0.05, true);
    p.volume(cap, top - 0.03, top + 0.04, LEAD, LEAD);
  }
  // walls between, their tops a shallow bow under sheet
  const bow = (len: number, x: number) => 13.42 + 0.62 * (1 - ((2 * x) / len - 1) ** 2);
  const sides: Array<[Pt2, Pt2]> = [[[x0 + w - 0.2, z1 - 0.05], [x1 - w + 0.2, z1 - 0.05]], [[x1 - 0.02, z1 - w + 0.2], [x1 - 0.02, z0 + w - 0.2]], [[x1 - w + 0.2, z0 + 0.05], [x0 + w - 0.2, z0 + 0.05]], [[x0 + 0.02, z0 + w - 0.2], [x0 + 0.02, z1 - w + 0.2]]];
  for (const [a, b] of sides) p.on(a, b, (q, l) => {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const [s, t] = [(l * i) / n, (l * (i + 1)) / n];
      const [u, v] = [bow(l, s), bow(l, t)];
      q.quad(WHITE, [s, 9.2, 0], [t, 9.2, 0], [t, v, 0], [s, u, 0]);
      q.quad(WHITE, [t, 12, -0.34], [s, 12, -0.34], [s, u, -0.34], [t, v, -0.34]);
      q.quad(LEAD, [s, u, 0.05], [t, v, 0.05], [t, v + 0.05, 0.05], [s, u + 0.05, 0.05]);
      q.quad(LEAD, [s, u + 0.05, 0.05], [t, v + 0.05, 0.05], [t, v + 0.05, -0.38], [s, u + 0.05, -0.38]);
      q.quad(LEAD, [t, v, -0.38], [s, u, -0.38], [s, u + 0.05, -0.38], [t, v + 0.05, -0.38]);
    }
  });
  p.volume([[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x1 - 0.2, z1 - 0.2], [x0 + 0.2, z1 - 0.2]], 12.3, 12.4, '#7f8886', null);
  // ledge that runs on round the drum from the block over the entrance
  const r: Pt2[] = [[x0 - 0.12, z1 + 0.12], [x0 - 0.12, z0 - 0.12], [x1 + 0.12, z0 - 0.12], [x1 + 0.12, z1 + 0.12]].map(([x, z]) => [x, z] as Pt2).reverse();
  p.run(r, [[0, 11.32], [0.06, 11.36], [0.06, 11.46], [0.11, 11.5], [0.11, 11.6], [0, 11.66]], WHITE);
}
function moveZ(t: Part, z: (y: number) => number) {
  for (let i = 0; i < t.pos.length; i += 3) t.pos[i + 2] += z(t.pos[i + 1]);
  return t;
}

/** cornices of cubes and aisles with their toothed sheet, rolls on the parapets */
function cornices(p: Part) {
  const c = W.slice(0, 5);
  p.run(c, [[0, Y.eaves], [0.32, Y.eaves + 0.02], [0.32, 9.12], [0.4, 9.14], [0.4, 9.5], [0.44, 9.52], [0.44, 9.58], [0, Y.cornice], [-0.4, Y.cornice], [-0.4, 9.28]], WHITE);
  const o = offset(c, 0.44, false);
  for (let i = 0; i < 4; i++) p.on(o[i], o[i + 1], (q, l) => teeth(q, 0, l, Y.cornice, 0.02));
  // set-back parapet on it, dying into a curve towards the entrance
  p.on([5.2, -0.42], [12.74, -0.42], (q, l) => {
    const n = 16;
    const h = (x: number) => 9.6 + 0.3 * Math.min(1, x / 5.8) ** 0.5;
    for (let i = 0; i < n; i++) { const [a, b] = [(l * i) / n, (l * (i + 1)) / n]; q.quad(WHITE, [a, 9.58, 0], [b, 9.58, 0], [b, h(b), 0], [a, h(a), 0]); q.quad(LEAD, [a, h(a), 0], [b, h(b), 0], [b, h(b), -0.35], [a, h(a), -0.35]); q.quad(WHITE, [b, 9.28, -0.35], [a, 9.28, -0.35], [a, h(a), -0.35], [b, h(b), -0.35]); }
  });
  p.box(WHITE, 12.42, 12.74, 9.28, 9.86, -8.4, -0.42, true);
  p.box(LEAD, 12.38, 12.8, 9.86, 9.9, -8.42, -0.38, true);
  cushion(p, 12.78, 9.86, -2.6, -0.4);
  cushion(p, 12.78, 9.86, -8.45, -6.4);
  // wall beside the cube with its own small roll
  p.box(LEAD, 12.1, 12.5, 9.9, 9.94, -10.6, -8.5, true);
  p.box(WHITE, 12.1, 12.44, 8.6, 9.9, -10.58, -8.5, true);
  cushion(p, 12.5, 9.92, -10.6, -9.7, 1, 0.7);

  const a = W.slice(5, 9);
  p.run(a, [[0, Y.aisle], [0.2, Y.aisle + 0.02], [0.2, 8.42], [0.27, 8.44], [0.27, 8.82], [0.3, 8.84], [0.3, 8.9], [0, Y.aisleTop], [-0.3, Y.aisleTop], [-0.3, 9.2], [-0.62, 9.2], [-0.62, 8.62]], WHITE);
  p.run(a, [[-0.27, 9.2], [-0.27, 9.24], [-0.66, 9.24], [-0.66, 9.2]], LEAD);
  const e = offset(a, 0.3, false);
  for (let i = 0; i < 3; i++) p.on(e[i], e[i + 1], (q, l) => teeth(q, 0, l, Y.aisleTop, 0.02));
  cushion(p, 14.74, 9.2, -11.9, -10.9, 1, 0.6);
}

/** gable of the rear hall with the back door, its canopy, the ramp and two masts with wreaths */
function rear(p: Part) {
  const z = -36.7;
  const [xe, half] = [9.0, 10.45];
  const top = (x: number) => Math.min(12.75, hall(x) + 0.32);
  p.on([half, z], [-half, z], (q, l) => {
    const c = half;
    pierced(q, WHITE, 0, l, Y.plinth, 9.75, 0, [{ x0: c - 1.6, x1: c + 1.6, y0: Y.plinth, y1: 7.05, d: 0.32 }, ...lines(c - 1.75, c + 1.75, 8.3, 9.4, 4, 0.09)]);
    const o: Pt2[] = [[half - xe, 9.75], [half + xe, 9.75], [half + xe, top(xe)], [half, top(0)], [half - xe, top(xe)]];
    q.prism(WHITE, o, -0.34, 0);
    for (const s of [-1, 1]) q.limb(LEAD, [c + s * xe, top(xe) + 0.02, -0.17], [c, top(0) + 0.02, -0.17], 0.2, 0.2, 4);
    // pairs of white balls in the four lines
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) q.ball(WHITE, [c - 1.55 + (k >> 1) * 0.62 + (k % 2) * 0.13 + (r % 2) * 0.31, 8.39 + r * 0.305, -0.03], 0.055, 10);
    // string course on both sides of the canopy
    for (const [a, b] of [[1.45, c - 2.25], [c + 2.25, l - 1.45]]) { q.box(WHITE, a, b, 6.6, 6.7, 0, 0.05); q.box(WHITE, a, b, 6.7, 6.86, 0, 0.1); q.box(LEAD, a, b, 6.86, 6.89, 0, 0.12); }
    // portal: stepped jambs, toothed canopy
    for (const s of [-1, 1]) { const x = c + s * 1.92; q.box(WHITE, x - 0.36, x + 0.36, 0, 7.05, 0, 0.2); q.box(WHITE, x - 0.16, x + 0.16, 0, 6.5, 0.2, 0.3); for (const [y0, y1, d] of [[6.5, 6.7, 0.34], [6.7, 6.88, 0.42], [6.88, 7.05, 0.52]]) q.box(WHITE, x - 0.16, x + 0.16, y0, y1, 0.2, d); }
    q.box(WHITE, c - 2.45, c + 2.45, 7.05, 7.25, 0, 0.62, true);
    q.box(WHITE, c - 2.55, c + 2.55, 7.25, 7.55, 0, 0.72, true);
    q.box(LEAD, c - 2.6, c + 2.6, 7.55, 7.6, 0, 0.78, true);
    teeth(q, c - 2.6, c + 2.6, 7.57, 0.79);
    q.box(WHITE, c - 1.6, c - 1.1, 0.8, 7.05, -0.32, -0.12); q.box(WHITE, c + 1.1, c + 1.6, 0.8, 7.05, -0.32, -0.12); q.box(WHITE, c - 1.1, c + 1.1, 4.2, 4.9, -0.32, -0.2); q.box(WHITE, c - 1.1, c + 1.1, 6.7, 7.05, -0.32, -0.2);
    // green door of glass
    q.flat('#1a2a22', c - 1.12, c + 1.12, 0.8, 4.2, -0.318);
    q.pane({ x: c, w: 2.0, lo: 0.95, hi: 4.12 }, -0.3, '#2c5a35', 3, 1, 0.11, '#26352f');
    q.limb('metal#c9ccc8', [c + 0.42, 1.8, -0.2], [c + 0.42, 2.3, -0.2], 0.018, 0.018, 6);
    q.lathe('lamp#fff3d8', [[0.09, 4.48], [0.11, 4.56], [0, 4.64]], c, -0.08, 10);
    // platform with ramp and white railing
    q.box('#c9c5b9', c - 2.4, c + 6.6, -0.9, 0.85, 0.14, 1.7, true);
    q.railing('#e8e8e4', c - 2.4, c + 6.6, 0.85, 1.05, 1.64, 0.13, 0.022);
    for (let i = 0; i < 4; i++) q.box('#c9c5b9', c - 2.4 - 0.32 * (i + 1), c - 2.4, -0.9, 0.85 - 0.17 * (i + 1), 0.15, 1.68, true);
  });
  for (const s of [-1, 1]) {
    const x = s * 8.1;
    // rolls on the corner piers with their dark drops
    p.box(WHITE, Math.min(s * 9.0, s * 10.57), Math.max(s * 9.0, s * 10.57), 9.7, 10.02, -36.82, -35.35, true);
    const t = new Part();
    cushion(t, 10.57, 10.02, -36.82, -35.35, 1, 1.0);
    p.add(s > 0 ? t : mirrored(t), 0, 0, 0);
    for (let i = 0; i < 5; i++) { const zz = -36.65 + i * 0.29; p.limb('#4d5250', [s * 10.6, 10.5, zz], [s * 10.6, 9.98 - 0.1 * (i % 2), zz], 0.05, 0.035, 6); p.ball('#4d5250', [s * 10.6, 9.94 - 0.1 * (i % 2), zz], 0.06, 7); }
    // mast
    const m = -37.45;
    p.box('#dcd9ce', x - 0.35, x + 0.35, -0.9, 0.45, m - 0.35, m + 0.35, true);
    const ringed: Pt2[] = [[0.17, 0.45], [0.17, 0.7], [0.12, 0.76]];
    for (const [y, r] of [[2.2, 0.115], [7.2, 0.11], [9.9, 0.1]]) for (let i = 0; i < 4; i++) ringed.push([r, y + i * 0.1], [r + 0.05, y + 0.02 + i * 0.1], [r + 0.05, y + 0.05 + i * 0.1], [r, y + 0.07 + i * 0.1]);
    p.lathe('#ecebe5', [...ringed, [0.09, 12.1], [0.13, 12.14], [0.13, 12.2], [0.09, 12.24], [0.13, 12.3], [0.13, 12.42], [0, 12.46]], x, m, 14);
    // wreath of green leaves bound with white ribbons
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 2 * Math.PI;
      for (const [r, d] of [[0.3, 0.06], [0.38, 0.1], [0.46, 0.05]]) {
        const c: V3 = [x + Math.cos(a) * r, 11.2 + Math.sin(a) * r, m - 0.06 - d];
        p.limb(i % 2 ? '#4c6a5a' : '#5d7a68', c, [c[0] - Math.sin(a) * 0.09, c[1] + Math.cos(a) * 0.09, c[2] - 0.02], 0.034, 0.012, 4);
      }
    }
    for (const u of [-0.1, -0.04, 0.05, 0.11]) p.box('#f1f0ea', x + u - 0.018, x + u + 0.018, u > 0 ? 9.6 : 10.0, 11.75, m - 0.24, m - 0.225, true);
    for (const u of [-0.12, 0.12]) p.ball(GOLD, [x + u, 11.76, m - 0.2], 0.06, 9);
    p.limb('#ecebe5', [x, 10.3, m], [x, 10.3, -36.7], 0.05, 0.05, 6);
  }
}

export function body(p: Part) {
  const h = new Part();
  half(h);
  cornices(h);
  p.add(h, 0, 0, 0);
  p.add(mirrored(h), 0, 0, 0);
  drum(p);
  rear(p);
  // dark cores, so that no sun shines through the hollow walls
  for (const s of [-1, 1]) p.box(CORE, Math.min(s * 3.3, s * 12.0), Math.max(s * 3.3, s * 12.0), -0.6, 9.1, -8, -0.9, true);
  p.box(CORE, -14.4, 14.4, -0.6, 8.3, -29.6, -11.2, true);
  for (const [w, h, a, b] of [[9.8, 9.3, -36.1, -28.2], [7.8, 9.9, -28.2, -10.4], [9.8, 8.6, -10.4, -2.4]]) p.box(CORE, -w, w, -0.6, h, a, b, true);
}
