import type { BuildingRecord, Pt2 } from '../../types';
import { offset, Part, type V3, type Win } from './iconicKit';
import { shrub } from './palaceKit';

/**
 * Hochhaus Herrengasse (Theiss & Jaksch, 1932): shop podium, nine-storey tower, three terraced storeys, glazed café.
 * Fronts from reference/streets/heroes/hochhaus-herrengasse, roof edges and heights from the city's LOD2.1 model,
 * terraces and plant from the 2025 orthophoto.
 */
const PLASTER = 'plaster#efece2';
const SLAB = '#d9d6cb';
const FRAME = '#eceae4';
const STEEL = 'metal#aab0af';
const DARK = '#1b1c1c';
const COPPER = 'metal#9cc3b1';
const EDGE = '#6d7674';
const FOOT = 7.9;
const STOREY = 3.2;
const EAVES = 36.7;
const BAY = 3.92;

function rail(p: Part, path: Pt2[], y: number) {
  for (let i = 0; i + 1 < path.length; i++)
    p.on(path[i], path[i + 1], (q, len) => {
      for (const h of [0.4, 0.72, 1.05]) q.box(STEEL, 0, len, y + h - 0.025, y + h + 0.025, -0.03, 0.03, true);
      const n = Math.max(1, Math.round(len / 1.9));
      for (let k = 0; k <= n; k++) q.box(STEEL, (len * k) / n - 0.03, (len * k) / n + 0.03, y, y + 1.05, -0.03, 0.03, true);
    });
}

function green(p: Part, a: Pt2, b: Pt2, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const h = 0.45 + ((i * 7) % 5) * 0.12;
    shrub(p, i % 3 ? '#4d6b3a' : '#6b7d45', [a[0] + (b[0] - a[0]) * t, y + h * 0.7, a[1] + (b[1] - a[1]) * t], [0.65, h, 0.65]);
  }
}

/** French window with its low railing */
function french(p: Part, w: Win, cols = 2) {
  p.pane(w, -0.16, FRAME, cols, 1, 0.09, '#5b6a72');
  p.railing(STEEL, w.x - w.w / 2, w.x + w.w / 2, w.lo + 0.02, 0.85, 0.05, 0.17, 0.035);
}

/** street front; the glazed corner stands at x = 0, or at the right end when `right` */
function front(p: Part, len: number, right: boolean) {
  const at = (s: number) => (right ? len - s : s);
  const xs: number[] = [];
  for (let s = 1.35 + BAY; s < len - 1; s += BAY) xs.push(at(s));
  for (let k = 0; k < 9; k++) {
    const y = FOOT + k * STOREY;
    const wins = xs.map((x): Win => ({ x, w: 1.5, lo: y + 0.15, hi: y + 2.55 }));
    p.wall(PLASTER, 0, len, y, y + STOREY, wins, 0, 0.18);
    wins.forEach((w) => french(p, w));
    const [a, b] = right ? [len - 2.25, len + 0.2] : [-0.2, 2.25];
    p.box(SLAB, a, b, y, y + 0.16, 0, 0.24);
    p.box(SLAB, a, b, y + 2.55, y + 2.7, 0, 0.24);
    p.box(FRAME, a, b, y + 0.16, y + 2.55, 0, 0.17);
    p.pane({ x: (a + b) / 2, w: 2.45, lo: y + 0.16, hi: y + 2.55 }, 0.18, FRAME, 3, 1, 0.09, '#5b6a72');
    p.railing(STEEL, a, b, y + 0.16, 0.85, 0.24, 0.17, 0.035);
  }
}

/** set-back storey with its terrace doors; `doors` as [distance from the corner, width, lights] */
function terraced(p: Part, len: number, right: boolean, y0: number, y1: number, doors: Array<[number, number, number]>) {
  const wins = doors.filter(([s]) => s < len - 1).map(([s, w]): Win => ({ x: right ? len - s : s, w, lo: y0 + 0.1, hi: y0 + 2.3 }));
  p.wall(PLASTER, 0, len, y0, y1, wins, 0, 0.16);
  wins.forEach((w, i) => p.pane(w, -0.14, FRAME, doors[i][2], 1, 0.09, '#6a7b83'));
}

/** courtyard face: [x, width, lights] per storey */
function back(p: Part, len: number, y1: number, cols: Array<[number, number, number]>, sill = 0.85) {
  for (let y = 11.1; y < y1 - 1; y += y < EAVES - 1 ? STOREY : 3.27) {
    const top = y > 42;
    const list = cols.filter((_, i) => !top || i === 0);
    const wins = list.map(([x, w]): Win => ({ x, w, lo: y + sill, hi: y + 2.3 }));
    p.wall(PLASTER, 0, len, y, Math.min(y1, y + (y < EAVES - 1 ? STOREY : 3.27)), wins, 0, 0.16);
    wins.forEach((w, i) => p.pane(w, -0.14, FRAME, list[i][2], 1, 0.09));
  }
  p.flat(PLASTER, 0, len, 0.2, 11.1, 0);
}

function podium(p: Part, ring: Pt2[]) {
  const street: Pt2[] = [ring[0], ring[5], ring[4]];
  for (let i = 0; i < 2; i++)
    p.on(street[i], street[i + 1], (q, len) => {
      const n = Math.round(len / BAY);
      const bay = len / n;
      const shops = Array.from({ length: n }, (_, k): Win => ({ x: (k + 0.5) * bay, w: bay - 0.45, lo: 0.55, hi: 3.7 }));
      q.wall(DARK, 0, len, 0.2, 5.5, shops, 0, 0.45);
      shops.forEach((w) => q.pane(w, -0.42, '#8d9190', 2, 1, 0.08, '#6b7674'));
      q.box('#0f1010', 0, len, 3.72, 5.5, 0, 0.1);
      const lights = Array.from({ length: n * 3 }, (_, k): Win => ({ x: ((k + 0.5) * bay) / 3, w: bay / 3 - 0.16, lo: 5.65, hi: 7.25 }));
      q.wall('#2a2b2a', 0, len, 5.5, 7.4, lights, -0.1, 0.14);
      lights.forEach((w) => q.pane(w, -0.22, '#a9a89f', 1, 1, 0.07, '#7b8684'));
    });
  p.run(street, [[-0.1, 7.36], [0.42, 7.4], [0.46, 7.62], [0.2, 7.9], [0.2, 7.98], [-0.75, 7.98], [-0.75, 7.72]], [EDGE, COPPER, COPPER, COPPER, COPPER, EDGE]);
  p.volume(ring, 7.4, 7.72, '#4c5654', null);
  p.on([-293, -370.6], [-289.7, -361.2], (q, len) => q.box('#8b9089', 0, len, 7.72, 8.02, -2.7, 0, true));
}

export function buildHochhaus(b: BuildingRecord[]): Part {
  const p = new Part();
  const [base, tower, first, second, third] = b.map((r) => r.outer);
  podium(p, base);

  const nw = tower[20];
  const ne: Pt2 = tower[0];
  const sw = tower[18];
  const se = tower[17];
  p.on(ne, nw, (q, len) => front(q, len, true));
  p.on(nw, sw, (q, len) => front(q, len, false));
  p.on(sw, se, (q, len) => back(q, len, EAVES, [[len / 2, 1.4, 2]]));
  p.on(se, [-274.35, -350.95], (q, len) => back(q, len, EAVES, [[len / 2, 1.3, 2]]));
  p.on([-263.4, -376.15], tower[1], (q, len) => back(q, len, EAVES, [[len / 2, 1.3, 2]]));
  p.on(tower[1], ne, (q, len) => back(q, len, EAVES, []));

  // far-projecting slab over the ninth storey
  const eaves: Pt2[] = [[-263.2, -384.24], [-288.16, -370.32], [-278.7, -342.26], [-271.67, -344.64], [-273.73, -350.76], [-265.49, -374.37], [-259.46, -378.03]];
  p.volume(eaves, 36.35, EAVES, '#a9aba2', SLAB);
  p.run([eaves[0], eaves[1], eaves[2], eaves[3]], [[-1.4, 36.34], [0, 36.34]], '#d4d1c6');
  p.run([eaves[0], eaves[1], eaves[2], eaves[3]], [[0.02, 36.58], [0.06, 36.6], [0.06, 36.78], [-0.1, 36.8]], EDGE);
  const rim = (d: number) => offset([eaves[0], eaves[1], eaves[2], eaves[3]], d, false);
  rail(p, rim(-0.35), EAVES);
  // cream paving west and south, planting along the edge
  p.volume([[-284.2, -360.5], [-283.2, -361], [-277.2, -343.7], [-278.7, -343.2]], EAVES, 36.76, '#cbbf9f', null);
  green(p, [-283.6, -360.2], [-279.5, -347.5], EAVES, 8);
  green(p, [-278.2, -343.6], [-272.9, -345.3], EAVES, 6);
  green(p, [-275.5, -376], [-283.2, -371.6], EAVES, 6);
  p.on([-285.6, -366.8], [-283.9, -361.8], (q, len) => q.box('#dcdcd6', 0, len, 38.9, 39, -1.5, 0, true));

  // three storeys stepping back
  const tiers: Array<{ r: Pt2[]; n: [number, number, number]; y0: number; y1: number; doors: Array<[number, number, number]>; deck: string }> = [
    { r: first, n: [0, 17, 16], y0: EAVES, y1: 40, doors: [[1.6, 1.7, 2], [5.3, 2.4, 3], [9.4, 2.4, 3], [13.4, 2.4, 3], [17.4, 2.4, 3], [20.8, 1.5, 2]], deck: 'tile#a8a394' },
    { r: second, n: [0, 15, 14], y0: 40, y1: 43.3, doors: [[2.6, 2.6, 3], [6.8, 2.4, 3], [11, 2.6, 3], [15.2, 1.4, 2]], deck: '#8e9187' },
    { r: third, n: [2, 3, 4], y0: 43.3, y1: 46.5, doors: [[1.7, 1.5, 2], [4.9, 3.1, 4], [8.8, 3, 4], [12.6, 3, 4]], deck: '#e4dcc6' },
  ];
  for (const { r, n: [i, j, k], y0, y1, doors, deck } of tiers) {
    p.on(r[i], r[j], (q, len) => terraced(q, len, true, y0, y1, doors));
    p.on(r[j], r[k], (q, len) => terraced(q, len, false, y0, y1, doors));
    const run = [r[i], r[j], r[k]];
    const lip = offset(run, 0.38, false);
    p.run(run, [[0, y1 - 0.28], [0.38, y1 - 0.26], [0.38, y1 + 0.04], [-0.05, y1 + 0.06]], [SLAB, SLAB, EDGE]);
    p.volume(r, y1 - 0.1, y1 + 0.02, deck, null);
    rail(p, lip, y1);
  }
  const ends: Array<[Pt2, Pt2, number, number]> = [
    [first[16], first[15], EAVES, 40], [first[15], first[14], EAVES, 40], [first[2], first[1], EAVES, 40], [first[1], first[0], EAVES, 40],
    [second[14], second[13], 40, 43.3], [second[1], second[0], 40, 43.3],
    [third[4], third[5], 43.3, 46.5], [third[5], third[6], 43.3, 46.5], [third[0], third[1], 43.3, 46.5], [third[1], third[2], 43.3, 46.5],
  ];
  for (const [a, c, y0, y1] of ends) p.on(a, c, (q, len) => q.flat(PLASTER, 0, len, y0, y1, 0));
  green(p, [-281.3, -364.5], [-277.8, -354], 40, 5);
  green(p, [-278.7, -359.6], [-275.9, -351.6], 43.3, 7);
  p.volume([[-281.4, -366.9], [-279.6, -367.4], [-278.1, -360.4], [-279.4, -360]], 43.3, 43.4, '#9a9c98', null);
  // tilted awning at the corner under the café
  const awn: V3[] = [[-282.4, 45.9, -367.6], [-279.9, 45.9, -369.2], [-278.2, 46.9, -366.6], [-280.7, 46.9, -365]];
  p.quad('seam#8d6f58', awn[0], awn[1], awn[2], awn[3]);
  p.quad('seam#8d6f58', awn[3], awn[2], awn[1], awn[0]);
  for (const a of awn.slice(0, 2)) p.limb(STEEL, [a[0], 43.3, a[2]], a, 0.04, 0.04, 4);
  // joints of the café deck
  p.on([-279.6, -366.2], [-275.1, -352.8], (q, len) => {
    for (let i = 1; i < 5; i++) q.box('#b3a98f', (len * i) / 5, (len * i) / 5 + 0.07, 46.5, 46.55, -4, 0);
  });

  // courtyard side with the glazed stair in its rounded prow
  const prow: Pt2[] = [[-264.03, -357.47], [-262.45, -358.05], [-261.25, -358.72], [-260.8, -359.4], [-260.72, -360.3], [-261.17, -361.2], [-262.17, -362.85]];
  p.on([-274.35, -350.95], second[11], (q, len) => back(q, len, 46.5, [[2.6, 2, 3], [5.6, 0.75, 1], [6.8, 0.75, 1]]));
  p.on(second[11], prow[0], (q, len) => back(q, len, 46.5, [[len / 2, 2, 3]]));
  p.on(prow[6], second[3], (q, len) => back(q, len, 46.5, [[len / 2, 2, 3]]));
  p.on(second[3], [-265.6, -374.2], (q, len) => back(q, len, 46.5, [[2.4, 0.75, 1], [3.6, 0.75, 1], [6.8, 2, 3]]));
  const rear: Pt2[] = [[-274.35, -350.95], second[11], prow[0]];
  const rear2: Pt2[] = [prow[6], second[3], [-265.6, -374.2]];
  for (const r of [rear, rear2]) {
    p.run(r, [[0, 46.3], [0.1, 46.32], [0.1, 46.55], [-0.1, 46.57]], EDGE);
    rail(p, r, 46.5);
  }
  for (let i = 0; i < 6; i++)
    p.on(prow[i], prow[i + 1], (q, len) => {
      for (let y = 0.2; y < 52.8; y += STOREY) {
        const hi = Math.min(52.9, y + STOREY);
        q.pane({ x: len / 2, w: len, lo: y, hi }, 0, '#7e8685', 2, 4, 0.07, '#5d7078');
        q.box('metal#8f9695', 0, len, y - 0.14, y + 0.14, 0, 0.07);
      }
    });

  // café: two glazed storeys, sheet-metal corners, copper rim
  const cafe: Pt2[] = [[-271.42, -355.01], [-272.29, -355.59], [-275.04, -364.09], [-274.48, -365.29], [-266.82, -369.93], [-265.83, -369.6]];
  const glazed = (a: Pt2, c: Pt2, n: number) => p.on(a, c, (q, len) => {
    const w = len / n;
    for (let i = 0; i < n; i++) {
      q.pane({ x: (i + 0.5) * w, w: w - 0.14, lo: 46.6, hi: 49.3 }, 0, '#d4d6d2', 2, 0, 0.1, '#6d7f88');
      q.pane({ x: (i + 0.5) * w, w: w - 0.14, lo: 50.75, hi: 52.85 }, 0.06, '#8f9490', 2, 1, 0.08, '#a7a99c');
      q.box('#b9bdbb', i * w - 0.07, i * w + 0.07, 46.5, 52.9, 0, 0.12);
    }
    q.box('#d9dad6', 0, len, 49.3, 49.75, 0, 0.14);
    q.box('metal#a3a9a9', 0, len, 49.75, 50.75, 0, 0.08);
    q.box('#7f8583', 0, len, 50.68, 50.76, 0.08, 0.16);
  });
  glazed(cafe[2], cafe[1], 5);
  glazed(cafe[0], prow[0], 4);
  glazed(cafe[4], cafe[3], 5);
  glazed(prow[6], cafe[5], 4);
  const corners: Array<[Pt2, Pt2, Pt2]> = [
    [cafe[1], [-272.04, -355.26], cafe[0]], [cafe[3], [-274.99, -364.55], cafe[2]], [cafe[5], [-266.2, -369.93], cafe[4]],
  ];
  corners.forEach(([a, m, c], i) => {
    for (const [s, e] of [[a, m], [m, c]]) p.on(s, e, (q, len) => {
      q.flat('metal#c3c8c8', 0, len, 46.5, 49.75, 0.06);
      q.flat('metal#a3a9a9', 0, len, 49.75, 50.75, 0.09);
      q.flat(i === 1 ? 'metal#a38f7e' : 'metal#b4baba', 0, len, 50.75, 52.9, 0.06);
      q.box('#7f8583', 0, len, 50.68, 50.76, 0, 0.16);
    });
  });
  const roof: Pt2[] = [cafe[2], cafe[1], [-272.04, -355.26], cafe[0], ...prow, cafe[5], [-266.2, -369.93], cafe[4], cafe[3], [-274.99, -364.55]];
  p.run(roof, [[0, 52.85], [0.2, 52.87], [0.24, 53.1], [0.2, 53.45], [0, 53.55], [-0.4, 53.5]], COPPER, true);
  p.volume(offset(roof, -0.3, true), 53, 53.48, 'seam#6f7f77', null);
  const at = (x: number, z: number): Pt2 => [-300 + x / 30.1, -388 + z / 30.1];
  const dome = [at(930, 675), at(1040, 712), at(1052, 742), at(1000, 880), at(960, 868), at(880, 830), at(885, 748)];
  const mid = at(965, 780);
  dome.forEach((a, i) => {
    const c = dome[(i + 1) % dome.length];
    p.up('seam#566660', [a[0], 53.62, a[1]], [c[0], 53.62, c[1]], [mid[0], 54.4, mid[1]]);
    p.quad('#37413e', [a[0], 53.45, a[1]], [c[0], 53.45, c[1]], [c[0], 53.62, c[1]], [a[0], 53.62, a[1]]);
    p.quad('#37413e', [c[0], 53.45, c[1]], [a[0], 53.45, a[1]], [a[0], 53.62, a[1]], [c[0], 53.62, c[1]]);
  });
  const ry = 0.35;
  const [plant, hatch] = [at(1040, 822), at(1120, 815)];
  const boxes: Array<[Pt2, number, number, number, string]> = [
    [plant, 0.95, 4.5, 0.75, '#c3c6c3'], [hatch, 1.7, 1.7, 0.55, '#aeb4b1'], [at(920, 868), 0.9, 0.5, 0.8, '#dadad5'], [at(960, 882), 0.9, 0.5, 0.8, '#dadad5'],
  ];
  for (const [[x, z], w, d, h, m] of boxes) {
    const q = new Part();
    q.box(m, -w / 2, w / 2, 0, h, -d / 2, d / 2, true);
    p.add(q, x, 53.5, z, -ry);
  }
  for (const [x, z] of [at(765, 705), at(1133, 755), at(1080, 908)]) {
    p.lathe('metal#c2c6c4', [[0.2, 53.4], [0.2, 54.3], [0.26, 54.35], [0, 54.5]], x, z, 7);
  }
  p.limb('metal#8d9292', [-266.8, 53.5, -361.4], [-266.8, 57, -361.4], 0.05, 0.02, 4);
  return p;
}
