import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { rounded, shape, stroke } from '../../heroes/ringOrnament';
import { shell, visage } from '../../heroes/hofburgOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { bricks, CLAY, parapet, pick, SHEET, teeth } from './skin';

/**
 * Wall with the Minerva fountain between the museum and the school (Ferstel; mosaic by Ferdinand Laufberger, 1873). Measured in the photograph
 * "GuentherZ 2009-07-24 0640": 116 of its pixels are a metre, the middle lies at x = 757 and the pavement at y = 1465.
 */

const BRICK: Mat = '#ad9b7c';
const OLD_CLAY: Mat = '#b0694a';
const DARK_CLAY: Mat = '#8e5a42';
const WHITE: Mat = '#dcd9d0';
const at = (l: Pt2[]): Pt2[] => l.map(([x, y]) => [(x - 757) / 116, 0.2 + (1465 - y) / 116]);

/** the goddess with helmet, spear and aegis, a Victory on her hand, the owl at her feet */
function minerva(q: Part, z: number) {
  const o: Win = { x: 0, w: 3.12, lo: 4.02, hi: 9.02, arch: true };
  const c = o.hi - o.w / 2;
  const gold: Mat = '#dbb95e';
  q.flat(gold, -1.56, 1.56, o.lo, c, z);
  q.arc(gold, 0, c, 0, 1.56, z - 0.03, z, 0, Math.PI, 24);
  q.flat('#5a4c3a', -1.56, 1.56, o.lo, o.lo + 0.26, z + 0.003);
  // the little cubes catch the light differently
  q.detail(0.06, () => {
    for (let i = 0; i < 900; i++) {
      const [x, y] = [(pick(i, 1.3) - 0.5) * 3.04, o.lo + 0.3 + pick(i, 2.7) * 4.6];
      if (y > c && Math.hypot(x, y - c) > 1.5) continue;
      const w = 0.03 + 0.05 * pick(i, 5);
      q.flat(pick(i, 8) < 0.5 ? '#ead07e' : '#c39e45', x - w, x + w, y, y + 0.02, z + 0.004);
    }
  });
  const fill = (m: Mat, k: number, l: number[][], smooth = 3) => shape(q, m, smooth ? rounded(at(l as Pt2[]), true, smooth) : at(l as Pt2[]), z + 0.006 + k * 0.003);
  const line = (m: Mat, k: number, w: number, l: number[][]) => stroke(q, m, at(l as Pt2[]), w, z + 0.006 + k * 0.003, 3);
  const [blue, deep, red, wine, skin, shade, hair] = ['#3f86a6', '#2c5f7a', '#9c2f2f', '#6d1f24', '#d0a182', '#a87a5e', '#3b2a22'];
  // spear, far arm
  line('#4e3a26', 0, 0.06, [[865, 470], [860, 640], [850, 820], [840, 1003]]);
  fill(skin, 1, [[838, 560], [868, 548], [884, 610], [870, 628], [845, 625], [838, 600]]);
  fill(skin, 2, [[860, 512], [882, 520], [890, 560], [886, 612], [866, 626], [862, 590], [868, 556]]);
  // blue dress down to the feet
  fill(blue, 2, [[700, 590], [730, 565], [800, 560], [850, 590], [862, 640], [830, 660], [826, 760], [838, 900], [832, 990], [800, 1003], [760, 992], [708, 996], [716, 930], [740, 860], [700, 760], [690, 660], [668, 640], [676, 610]]);
  for (const l of [[[735, 880], [722, 940], [722, 990]], [[760, 875], [750, 940], [752, 990]], [[785, 870], [782, 930], [790, 996]], [[806, 870], [812, 930], [816, 990]], [[720, 640], [745, 660], [790, 655]], [[700, 620], [716, 640], [712, 670]]]) line(deep, 3, 0.05, l);
  for (const l of [[[748, 890], [738, 950], [738, 985]], [[798, 885], [800, 940], [804, 985]]]) line('#6fb0c6', 3, 0.03, l);
  // red cloak over shoulder and hips
  fill(red, 4, [[790, 562], [830, 566], [858, 584], [874, 640], [876, 720], [858, 800], [846, 860], [836, 900], [800, 880], [770, 860], [738, 890], [714, 908], [700, 860], [690, 790], [672, 720], [700, 700], [760, 690], [802, 678], [804, 620]]);
  for (const l of [[[680, 722], [740, 730], [800, 710], [840, 690]], [[690, 770], [750, 790], [810, 770], [850, 730]], [[700, 830], [760, 830], [820, 810], [850, 780]], [[812, 590], [820, 650], [818, 700]], [[838, 590], [850, 660], [846, 740]], [[712, 880], [750, 860], [800, 850]], [[826, 870], [838, 800], [860, 740]]]) line(wine, 5, 0.055, l);
  for (const l of [[[690, 745], [750, 758], [806, 738]], [[704, 850], [756, 846], [806, 832]]]) line('#c25a4e', 5, 0.03, l);
  // aegis with gilt scales
  fill('#c9a34a', 5, [[706, 572], [740, 584], [775, 584], [800, 566], [796, 600], [766, 618], [736, 616], [702, 604]]);
  q.detail(0.05, () => { for (let i = 0; i < 9; i++) q.arc(i % 2 ? '#7fa8b0' : '#e8d28a', ...(at([[708 + i * 10.5, 592 + 8 * Math.sin(i)]])[0]), 0, 0.055, z + 0.024, z + 0.026, 0, Math.PI * 2, 7); });
  // near arm stretched out
  fill(skin, 6, [[672, 624], [696, 634], [690, 664], [650, 700], [622, 712], [606, 706], [624, 692], [656, 664]]);
  line(shade, 7, 0.03, [[686, 664], [650, 700], [622, 712]]);
  // neck, head, locks, helmet with its crest
  fill(skin, 6, [[738, 530], [770, 530], [776, 566], [756, 582], [736, 566]]);
  fill(hair, 6, [[728, 510], [722, 548], [712, 580], [728, 578], [740, 540], [770, 546], [786, 588], [796, 572], [784, 530], [780, 506]]);
  fill(skin, 7, [[728, 506], [768, 504], [772, 532], [756, 552], [740, 552], [728, 532]]);
  line(hair, 8, 0.02, [[732, 517], [740, 514], [748, 517]]);
  line(hair, 8, 0.02, [[756, 516], [763, 514], [770, 517]]);
  line(shade, 8, 0.02, [[749, 518], [746, 531], [752, 533]]);
  line('#9c4a40', 8, 0.022, [[742, 541], [749, 543], [757, 541]]);
  fill('#d6ad4c', 8, [[722, 508], [726, 484], [744, 466], [760, 456], [784, 470], [798, 490], [790, 510], [776, 502], [748, 498]]);
  line('#8b6a26', 9, 0.03, [[728, 504], [752, 494], [786, 502]]);
  line('#f0dc9a', 9, 0.03, [[740, 480], [760, 470], [782, 482]]);
  // Victory on a globe
  fill('#4a86a8', 6, [[596, 700], [612, 694], [626, 704], [622, 720], [606, 724], [597, 714]]);
  fill('#c9ccc6', 7, [[604, 694], [600, 660], [606, 636], [618, 634], [622, 660], [622, 692]]);
  fill('#c9ccc6', 7, [[606, 644], [594, 616], [598, 600], [610, 630]]);
  fill('#c9ccc6', 7, [[618, 644], [636, 600], [634, 626], [624, 650]]);
  // owl
  fill('#7d776c', 4, [[652, 900], [664, 890], [680, 892], [692, 930], [702, 978], [690, 986], [664, 984], [650, 950], [647, 918]]);
  fill('#8b8579', 5, [[648, 900], [654, 888], [668, 893], [682, 888], [688, 902], [682, 916], [668, 921], [654, 916]]);
  for (const l of [[[658, 930], [664, 956], [674, 976]], [[672, 930], [680, 952], [692, 972]]]) line('#4b463e', 6, 0.025, l);
  for (const x of [660, 676]) q.arc('#e3c46a', ...(at([[x, 906]])[0]), 0, 0.03, z + 0.024, z + 0.026, 0, Math.PI * 2, 7);
  for (const x of [735, 815]) fill(skin, 6, [[x - 14, 992], [x + 6, 984], [x + 16, 996], [x - 8, 1003]]);
}

/** flat pilaster of brick with clay base and capital */
function pier(q: Part, x0: number, x1: number, z: number, y1 = 6.72) {
  q.box(DARK_CLAY, x0 - 0.06, x1 + 0.06, 1.8, 2.02, z, z + 0.2);
  q.box(BRICK, x0, x1, 2.02, y1 - 0.24, z, z + 0.13);
  bricks(q, x0, x1, 2.02, y1 - 0.24, [], 'old', 9, z + 0.13);
  q.run([[x0, z + 0.13], [x1, z + 0.13]], [[0, y1 - 0.26], [0.05, y1 - 0.2], [0.05, y1 - 0.1], [0.12, y1 - 0.06], [0.12, y1], [0, y1]], OLD_CLAY);
  for (const [e, s] of [[x0, -1], [x1, 1]]) q.box(OLD_CLAY, Math.min(e, e + s * 0.06), Math.max(e, e + s * 0.06), y1 - 0.2, y1, z, z + 0.24);
}

/** marble fountain: shell with a laughing mask over its basin, a wide low one on the pavement */
function basin(q: Part) {
  q.box(WHITE, -1.76, 1.76, 0.2, 3.82, -0.2, 0.06);
  q.box(WHITE, -1.8, 1.8, 3.62, 3.84, 0, 0.16);
  // aedicule
  q.box(WHITE, -0.72, 0.72, 1.82, 3.62, 0.04, 0.16);
  for (const s of [-1, 1]) {
    q.box(WHITE, s * 0.58 - 0.1, s * 0.58 + 0.1, 1.82, 3.3, 0.1, 0.24);
    q.box(WHITE, s * 0.58 - 0.13, s * 0.58 + 0.13, 3.2, 3.32, 0.1, 0.28);
    q.box(WHITE, s * 0.58 - 0.13, s * 0.58 + 0.13, 1.82, 1.94, 0.1, 0.28);
    q.detail(0.05, () => { for (let i = 0; i < 6; i++) q.ball('#cfcabd', [s * 0.58, 2.1 + i * 0.19, 0.245], [0.05, 0.07, 0.025], 6); });
    // brackets and fields under the ledge
    q.box(WHITE, s * 0.6 - 0.08, s * 0.6 + 0.08, 1.3, 1.68, 0, 0.26);
    q.box('#d2cec3', s * 1.2 - 0.46, s * 1.2 + 0.46, 0.75, 1.55, 0.05, 0.085);
  }
  q.box(WHITE, -0.76, 0.76, 3.32, 3.6, 0.1, 0.3);
  q.hood(WHITE, 0, 0.78, 3.58, 0, 2, 0.4, 0.34);
  carve(q, WHITE, visage(0, 3.98, 0.2, 0.12), 1);
  q.box(WHITE, -1.8, 1.8, 1.66, 1.8, 0, 0.32);
  q.box('#c4b27e', -0.45, 0.45, 0.7, 1.6, 0.05, 0.08);
  carve(q, WHITE, shell(0, 2.42, 0.2, 0.56, 13), 2);
  carve(q, WHITE, visage(0, 2.62, 0.36, 0.2), 2);
  // bowl under the mask, streaked by the water
  q.curve(() => q.lathe('#d8cda6', [[0.05, 1.78], [0.3, 1.84], [0.45, 2.02], [0.48, 2.12], [0.43, 2.12], [0.36, 2.03]], 0, 0.2, 18, -Math.PI / 2, Math.PI / 2));
  carve(q, WHITE, visage(0, 1.95, 0.62, 0.1), 1);
  // pool with a rounded rim, stained ochre
  const n = 20;
  const r = (k: number, i: number): Pt2 => { const a = Math.PI - (Math.PI * i) / n; return [Math.cos(a) * (2.1 - k), 0.05 + Math.sin(a) * (1.05 - k)]; };
  const ring = (k: number) => Array.from({ length: n + 1 }, (_, i) => r(k, i));
  q.run(ring(0), [[0.05, 0.1], [0.05, 0.3], [0, 0.34], [0.05, 0.4], [0.04, 0.5], [-0.04, 0.54], [-0.2, 0.54], [-0.24, 0.48], [-0.24, 0.3]], WHITE);
  q.volume([...ring(0.2)].reverse(), 0.2, 0.42, '#a98f55', null);
  q.limb('metal#6d5a35', [0, 0.4, 0.35], [0, 0.62, 0.35], 0.03, 0.02, 7);
  q.limb('metal#6d5a35', [0, 0.6, 0.35], [0, 0.6, 0.5], 0.02, 0.02, 6);
}

/** side of the wall: base, gate in a clay frame, pilasters, entablature and a balustrade with an urn; s = -1 left of the middle */
function wing(q: Part, s: 1 | -1, end: number, gate: 'shut' | 'open') {
  const z = -0.3;
  const x = (a: number, b: number): Pt2 => (s > 0 ? [a, b] : [-b, -a]);
  const g: Win = { x: s * 8.1, w: 4.3, lo: 0.2, hi: 5.02 };
  const [a, b] = x(3.32, end);
  q.wall(BRICK, a, b, 0.2, 7.5, [g], z, 0.5);
  bricks(q, a, b, 1.95, 6.75, [{ ...g, w: 4.95, hi: 5.36, lo: 0 }], 'old', 9, z);
  for (const [u, v] of [[3.32, 5.62], [10.55, end]]) {
    if (v - u < 0.15) continue;
    const [l, r] = x(u, v);
    q.box('#b7b2a6', l, r, 0.1, 0.44, z, z + 0.26);
    q.box(DARK_CLAY, l, r, 0.44, 0.62, z, z + 0.2);
    q.box('#b08059', l, r, 0.62, 1.6, z, z + 0.12);
    bricks(q, l, r, 0.62, 1.6, [], 'old', 9, z + 0.12);
    q.box(OLD_CLAY, l, r, 1.6, 1.74, z, z + 0.2);
    q.box(SHEET, l, r, 1.74, 1.78, z, z + 0.24);
  }
  pier(q, ...x(4.6, 5.28), z);
  // clay frame round the gate
  for (const e of [-1, 1]) { const c = g.x + e * (g.w / 2 + 0.16); q.box(CLAY, c - 0.16, c + 0.16, 0.44, 5.34, z, z + 0.16); q.box(CLAY, c - 0.05, c + 0.05, 0.44, 5.34, z, z + 0.22); }
  q.box(CLAY, g.x - g.w / 2 - 0.32, g.x + g.w / 2 + 0.32, 5.02, 5.34, z, z + 0.16);
  q.box(CLAY, g.x - g.w / 2 - 0.4, g.x + g.w / 2 + 0.4, 5.34, 5.46, z, z + 0.24);
  if (gate === 'shut') {
    const wood: Mat = '#2f2622';
    q.flat(wood, g.x - 2.15, g.x + 2.15, 0.2, 5.02, z - 0.28);
    q.detail(0.1, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) q.box('#3a2f29', g.x - 2.1 + i * 0.7 + 0.08, g.x - 2.1 + i * 0.7 + 0.62, 0.3 + j * 0.67, 0.3 + j * 0.67 + 0.56, z - 0.28, z - 0.24); });
    q.box('#1f1a17', g.x - 0.03, g.x + 0.03, 0.2, 5.02, z - 0.28, z - 0.2);
  }
  // entablature
  const [l, r] = x(3.32, end);
  q.run([[l, z], [r, z]], [[0, 6.72], [0.06, 6.74], [0.06, 6.88], [0.12, 6.94], [0.12, 7.02], [0, 7.04], [0, 7.4], [0.06, 7.44], [0.1, 7.52], [0.3, 7.58], [0.3, 7.7], [0.36, 7.78], [0.36, 7.84], [-0.5, 7.88]], OLD_CLAY);
  bricks(q, l, r, 7.06, 7.4, [], 'old', 9, z);
  teeth(q, OLD_CLAY, l, r, 7.46, 7.56, z + 0.04, z + 0.2, 0.17, 0.1);
  parapet(q, DARK_CLAY, l, r, 7.86, 8.62, z - 0.02, 2.6, 0.42, BRICK);
  // urn over the pilaster
  const u = s * 4.75;
  q.box(BRICK, u - 0.32, u + 0.32, 7.86, 8.55, z - 0.3, z + 0.28, true);
  q.box(DARK_CLAY, u - 0.38, u + 0.38, 8.55, 8.7, z - 0.36, z + 0.34, true);
  q.curve(() => q.lathe(DARK_CLAY, [[0.2, 8.7], [0.2, 8.76], [0.08, 8.86], [0.1, 8.92], [0.25, 9.05], [0.3, 9.2], [0.25, 9.34], [0.24, 9.38], [0.34, 9.42], [0.34, 9.47], [0.2, 9.47]], u, z, 12));
}

export function fountain(p: Part) {
  // the wall runs from the school to the museum; its middle lies a little off the middle of the line
  p.on([888.05, -229.99], [875.68, -211.82], (q, len) => {
    const f = new Part();
    const [y0, y1, w] = [0.2, 10.2, 3.3];
    const o: Win = { x: 0, w: 3.12, lo: 3.8, hi: 9.02, arch: true };
    f.wall(BRICK, -w, w, 7.86, y1, [o], 0, 0.3);
    f.wall(BRICK, -w, w, y0, 7.86, [{ ...o, arch: false, hi: 7.86 }], 0, 0.3);
    bricks(f, -w, w, 7.95, y1, [{ x: 0, w: 4.24, lo: 0, hi: 9.6, arch: true }, { x: -2.48, w: 0.9, lo: 8.85, hi: 9.75, arch: true }, { x: 2.48, w: 0.9, lo: 8.85, hi: 9.75, arch: true }], 'old', 9);
    for (const s of [-1, 1]) {
      const [l, r] = s > 0 ? [1.56, w] : [-w, -1.56];
      bricks(f, l, r, 1.8, 6.72, [], 'old', 9);
      f.box('#b08059', s > 0 ? 1.8 : -w - 0.05, s > 0 ? w + 0.05 : -1.8, 0.62, 1.6, 0, 0.12);
      bricks(f, s > 0 ? 1.8 : -w, s > 0 ? w : -1.8, 0.62, 1.6, [], 'old', 9, 0.12);
      const [u, v] = s > 0 ? [1.78, w + 0.08] : [-w - 0.08, -1.78];
      f.box('#b7b2a6', u, v, 0.1, 0.44, 0, 0.28);
      f.box(DARK_CLAY, u, v, 0.44, 0.62, 0, 0.22);
      f.box(OLD_CLAY, u, v, 1.6, 1.74, 0, 0.24);
      f.box(SHEET, u, v, 1.74, 1.78, 0, 0.28);
      for (const [a, b] of [[1.74, 2.42], [2.74, 3.42]]) pier(f, ...((s > 0 ? [a, b] : [-b, -a]) as Pt2), 0);
      // clay mouldings carry the arch
      const [m, n] = s > 0 ? [1.56, w + 0.12] : [-w - 0.12, -1.56];
      f.run([[m, 0], [n, 0]], [[0, 6.72], [0.22, 6.74], [0.22, 6.88], [0.28, 6.94], [0.28, 7.02], [0.1, 7.04], [0.1, 7.4], [0.16, 7.44], [0.2, 7.52], [0.4, 7.58], [0.4, 7.7], [0.46, 7.78], [0.46, 7.84], [0, 7.92]], OLD_CLAY);
      teeth(f, OLD_CLAY, m, n, 7.46, 7.56, 0.1, 0.3, 0.17, 0.1);
      // round clay discs in wreaths
      f.arc('#bf6a4c', s * 2.48, 9.3, 0, 0.32, 0, 0.02, 0, Math.PI * 2, 18);
      f.arc(DARK_CLAY, s * 2.48, 9.3, 0.31, 0.43, 0, 0.08, 0, Math.PI * 2, 18);
      f.detail(0.06, () => { for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; f.ball('#9d6146', [s * 2.48 + Math.cos(a) * 0.37, 9.3 + Math.sin(a) * 0.37, 0.08], [0.05, 0.05, 0.035], 5); } });
      f.box(OLD_CLAY, s * 1.61 - 0.07, s * 1.61 + 0.07, 3.84, 7.86, 0, 0.06);
    }
    f.box(OLD_CLAY, -1.7, 1.7, 3.84, 4, -0.2, 0.08);
    const c = o.hi - o.w / 2;
    f.arc(OLD_CLAY, 0, c, 1.56, 1.76, 0, 0.1, 0, Math.PI, 26);
    f.arc(CLAY, 0, c, 1.76, 1.98, 0, 0.16, 0, Math.PI, 26);
    f.arc(DARK_CLAY, 0, c, 1.98, 2.12, 0, 0.24, 0, Math.PI, 26);
    f.prism(DARK_CLAY, [[-0.2, 9], [0.2, 9], [0.27, 9.82], [-0.27, 9.82]], 0, 0.34);
    f.box(DARK_CLAY, -0.32, 0.32, 9.8, 9.9, 0, 0.42);
    minerva(f, -0.26);
    basin(f);
    // gable with a carved shield between leaves
    const cornice: Pt2[] = [[0, 9.98], [0.06, 10], [0.06, 10.08], [0, 10.12], [0, 10.24], [0.1, 10.3], [0.1, 10.4], [0.16, 10.46], [0.2, 10.64], [0.56, 10.68], [0.56, 10.82], [0.64, 10.92], [0, 10.95]];
    f.run([[-w, -2.4], [-w, 0], [w, 0], [w, -2.4]], cornice, DARK_CLAY);
    teeth(f, OLD_CLAY, -w - 0.1, w + 0.1, 10.46, 10.66, 0.16, 0.5, 0.42, 0.18);
    teeth(f, OLD_CLAY, -w, w, 10.31, 10.39, 0.06, 0.18, 0.15, 0.08);
    const out = w + 0.64;
    const rise = 1.3;
    f.prism(BRICK, [[-w, 10.9], [w, 10.9], [0, 10.9 + rise - 0.2]], -2.4, 0.02);
    for (const s of [-1, 1]) for (const [d, h, z] of [[0, 0.12, 0.5], [0.12, 0.14, 0.64]]) {
      const l: Pt2[] = [[s * out, 10.9 + d], [0, 10.9 + rise + d], [0, 10.9 + rise + d + h], [s * out, 10.9 + d + h]];
      f.prism(d ? DARK_CLAY : OLD_CLAY, s < 0 ? l : l.reverse(), -2.6, z);
    }
    carve(f, DARK_CLAY, visage(0, 11.72, 0.1, 0.16), 1);
    f.arc(OLD_CLAY, 0, 11.3, 0, 0.27, 0.02, 0.12, 0, Math.PI * 2, 14);
    f.detail(0.09, () => { for (const s of [-1, 1]) for (let i = 0; i < 8; i++) stroke(f, DARK_CLAY, [[s * (0.3 + i * 0.16), 11.05], [s * (0.42 + i * 0.17), 11.42 - i * 0.045], [s * (0.6 + i * 0.17), 11.3 - i * 0.035]], 0.1, 0.05 + 0.02 * (i % 2), 2); });
    // faces of the block over the side walls, and its back
    for (const s of [-1, 1]) f.quad(BRICK, [s * w, 0.2, s > 0 ? 0 : -2.4], [s * w, 0.2, s > 0 ? -2.4 : 0], [s * w, 10.95, s > 0 ? -2.4 : 0], [s * w, 10.95, s > 0 ? 0 : -2.4], 0.95);
    f.quad(BRICK, [w, 0.2, -2.4], [-w, 0.2, -2.4], [-w, 10.95, -2.4], [w, 10.95, -2.4], 0.95);
    wing(f, -1, len / 2 - 0.15, 'shut');
    wing(f, 1, len / 2 - 0.05, 'open');
    // terrace behind the balustrades
    for (const s of [-1, 1]) f.box('#9a9488', Math.min(s * w, s * (len / 2 + 0.05)), Math.max(s * w, s * (len / 2 + 0.05)), 7.4, 7.72, -4.7, -0.34, true);
    // open passage: glazed foyer with a stair further back
    f.pane({ x: 8.1, w: 4.3, lo: 0.2, hi: 5 }, -4, 'metal#33383a', 4, 2, 0.08, '#4d5557');
    for (const e of [5.95, 10.25]) f.quad('#8a7d62', [e, 0.2, e < 8 ? -0.8 : -4], [e, 0.2, e < 8 ? -4 : -0.8], [e, 5.02, e < 8 ? -4 : -0.8], [e, 5.02, e < 8 ? -0.8 : -4], 0.8);
    f.quad('#6b6558', [5.95, 5.02, -4], [10.25, 5.02, -4], [10.25, 5.02, -0.8], [5.95, 5.02, -0.8], 0.6);
    // rear wall towards the garden
    f.quad(BRICK, [len / 2, 0.2, -4.7], [w, 0.2, -4.7], [w, 7.7, -4.7], [len / 2, 7.7, -4.7], 0.95);
    f.quad(BRICK, [-w, 0.2, -4.7], [-len / 2, 0.2, -4.7], [-len / 2, 7.7, -4.7], [-w, 7.7, -4.7], 0.95);
    for (const s of [-1, 1]) f.quad(BRICK, [s * w, 0.2, s > 0 ? -4.7 : -2.4], [s * w, 0.2, s > 0 ? -2.4 : -4.7], [s * w, 7.7, s > 0 ? -2.4 : -4.7], [s * w, 7.7, s > 0 ? -4.7 : -2.4], 0.9);
    q.add(f, len / 2, 0, -0.1, 0);
  });
}
