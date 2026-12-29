import { works, type Work } from '../lib/work.ts';
import { bearing, figure, lerp, spline, sub, toes, SIDES, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { cling, snood, type P2 } from './hk-lib.ts';

/** Pairs of women under the curved cornices of the Chamber of Commerce, nearly in the round before the wall. Every fold is drawn after "Kariatydy Bundeskammer der gewerbl. Wirtschaft" (pair B) and "Wirtschaftskammer Wien Detail 3" (pair A), both enlarged to 1600 px.
 * Local metres: x from the middle of the pier, y over its ledge, z from the wall. */
const TONE = '#a5988a', G = 1.37, C = 0.0225 * G ** 0.7, Z0 = 0.2;
type Line = [number, ...number[]];
interface Sheet { cx: number; base: number; m: number }
const make = (q: Sheet) => {
  const w = (px: number, py: number): P2 => [(px - q.cx) * q.m, (q.base - py) * q.m];
  /** first number = breadth in pixels, then x, y, x, y … */
  const lines = (L: Line[], o: { ends?: P2; high?: number } = {}) => L.map(([r, ...v]) => ({ r: r * q.m * 1.7, high: 1.05, p: Array.from({ length: v.length / 2 }, (_, i) => w(v[2 * i], v[2 * i + 1])), ...o }));
  const mates = (L: Line[]) => lines(L.filter((l) => l.length > 7).flatMap(([b, ...v], i): Line[] => [[b * 0.55, ...v.map((c, k) => c + (k % 2 ? 0 : (i % 2 ? 1 : -1) * b * 1.9))] as Line]), { ends: [0.1, 0.3], high: 0.7 });
  const rings = (B: Array<[number, number, number, number, number]>) => B.map(([x, y, r, a0, a1]) => ({ r: 11 * q.m, high: 0.6, ends: [0.3, 0.3] as P2, p: Array.from({ length: 9 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180; return w(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.08); }) }));
  return { w, lines, mates, rings };
};
const woman = (s: Sculpt, q: Sheet, ox: number, pose: (U: (px: number, py: number, z: number) => V3) => Pose, more: (c: Fig) => void) => {
  const { w } = make(q), o: V3 = [(ox - q.cx) * q.m, 0, Z0];
  s.at({ pos: o, scale: G }, () => figure(s, C, { female: true, dress: 'nude', hair: 'bun', muscle: 0.15, girth: 1.1, neck: 0.03, ...pose((px, py, z) => { const [x, y] = w(px, py); return [(x - o[0]) / G, y / G, (z - Z0) / G]; }) } as Pose, (c) => {
    const { j, T } = c, P = j.pelvis; toes(c, { toe: 10 });
    // thin gown over the limbs, stretched between the legs
    for (const [K, F, e] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as Array<[V3, V3, number]>) { const h: V3 = [P[0] + e * 0.085, P[1] - 0.03, P[2]]; s.tube([h, lerp(h, K, 0.5), K, lerp(K, F, 0.45), lerp(K, F, 0.86)], [0.118, 0.108, 0.078, 0.076, 0.074], { k: 0.03 }); }
    s.ell([P[0], P[1] + 0.02, P[2]], [0.175, 0.13, 0.125], { k: 0.04 }); s.ell(T(0, 0.05, 0.02), [0.14, 0.16, 0.108], { k: 0.04 });
    const m = lerp(j.kneeL, j.kneeR, 0.5), f = lerp(j.footL, j.footR, 0.5); s.tube([[P[0], P[1] - 0.08, P[2] + 0.02], [m[0], m[1] + 0.12, m[2] - 0.035], [m[0], m[1] - 0.12, m[2] - 0.05], [f[0], f[1] + 0.12, f[2] - 0.03]], [0.09, 0.085, 0.09, 0.1], { k: 0.05 });
    for (const e of SIDES) s.ell(T(e * 0.076, 0.35, 0.088), [0.064, 0.062, 0.05], { k: 0.022 });
    more(c);
  }));
};
/** cloth hanging behind the figures to the ground, outline in pixels */
const back = (s: Sculpt, q: Sheet, panels: Array<[number, number, number, number, number, number]>) => { const { w } = make(q); for (const [x0, y0, r0, x1, y1, r1] of panels) { const a = w(x0, y0), b = w(x1, y1); for (const v of [-0.5, 0.5]) s.tube([[a[0] + v * r0 * q.m, a[1], 0.05], [(a[0] + b[0]) / 2 + v * (r0 + r1) * 0.5 * q.m, (a[1] + b[1]) / 2, 0.06], [b[0] + v * r1 * q.m, b[1] + r1 * 0.5 * q.m, 0.075]], [r0 * 0.5 * q.m, (r0 + r1) * 0.27 * q.m, r1 * 0.6 * q.m], { k: 0.03, squash: [[0, 0, 1], 0.6] }); } };
const start = (s: Sculpt) => { s.tone = TONE; s.nearTris = 100000; s.farTris = 1800; };

const A: Sheet = { cx: 1420, base: 1545, m: 0.001706 }, B: Sheet = { cx: 405, base: 1575, m: 0.001674 };
/** pair to the south of its window: the left one with her arm raised to the slab, the right one looking away, the hand on her breast */
export function pairA(s: Sculpt) {
  start(s); const { lines, mates, rings } = make(A);
  s.piece(() => {
    s.slab([0, 1.25, 0.0], [1.42, 2.5, 0.05], 0.02, { k: 0.02 }); back(s, A, [[1040, 520, 60, 1035, 1500, 70], [1405, 420, 50, 1430, 1000, 70], [1430, 1000, 60, 1450, 1520, 130], [1800, 430, 70, 1835, 1520, 80], [1280, 800, 130, 1300, 1510, 170], [1700, 900, 160, 1720, 1510, 200]]);
    woman(s, A, 1215, (U) => ({ pelvis: U(1225, 768, 0.2), side: 0, twist: 2, headScale: 1.08, head: { yaw: -13, pitch: 7, tilt: 5 }, traits: { nose: 0.95, hollow: -0.6, lips: 1.1, chin: 0.95, jaw: 0.92, brow: -0.2 }, footR: U(1130, 1512, 0.3), kneeR: [-0.3, 0, 1], footL: U(1262, 1512, 0.22), kneeL: [0.05, 0, 1], handR: U(1190, 285, 0.04), elbowR: [-0.6, 1, 0], palmR: { palm: [0.6, -0.4, 0.4], dir: [0.9, 0.1, -0.2], curl: 0.4 }, handL: U(1425, 520, 0.08), elbowL: [0.6, -0.4, -1] }), (c) => snood(c, { fat: 0.05 }));
    woman(s, A, 1610, (U) => ({ pelvis: U(1560, 760, 0.2), side: 7, twist: 4, headScale: 1.08, head: { yaw: 46, pitch: 8, tilt: 3 }, traits: { nose: 0.95, hollow: -0.6, lips: 1.1, chin: 0.95, jaw: 0.92, brow: -0.2 }, footR: U(1570, 1512, 0.2), kneeR: [0, 0, 1], footL: U(1745, 1512, 0.3), kneeL: [-0.15, 0, 1], handR: U(1345, 128, 0.24), elbowR: [0.2, 1, -0.1], palmR: { palm: [0, -0.2, -1], dir: [-0.8, -0.5, 0.1], curl: 0.5 }, handL: U(1690, 378, 0.42), elbowL: [0.7, -1, 0.1], palmL: { palm: [-0.2, -0.3, -0.95], dir: [-0.9, 0.1, 0.1], curl: 0.4 } }), (c) => snood(c, { fat: 0.05 }));
    const FA: Line[] = [
      [13, 1165, 490, 1158, 700, 1168, 900, 1180, 1100, 1190, 1300, 1165, 1480], [9, 1195, 480, 1207, 700, 1204, 900, 1210, 1000], [14, 1110, 500, 1105, 650, 1140, 780, 1160, 900], [13, 1240, 490, 1250, 700, 1260, 950, 1270, 1200, 1240, 1400, 1200, 1510], [9, 1270, 500, 1285, 700, 1300, 900, 1310, 1050], [15, 1300, 520, 1330, 700, 1340, 900, 1345, 1100, 1320, 1300, 1280, 1450, 1230, 1530], [15, 1350, 560, 1370, 800, 1375, 1100, 1370, 1350, 1340, 1510], [11, 1290, 1050, 1280, 1250, 1240, 1430, 1190, 1520],
      [13, 1060, 1190, 1080, 1330, 1130, 1440, 1200, 1500], [12, 1050, 1250, 1075, 1400, 1150, 1500], [13, 1170, 1250, 1165, 1400, 1140, 1530], [15, 1020, 620, 1010, 800, 1000, 1000, 1000, 1200, 1012, 1500], [12, 1050, 520, 1040, 700, 1030, 850, 1030, 1100, 1045, 1400], [10, 1115, 260, 1088, 330, 1072, 400], [9, 1115, 260, 1150, 340, 1185, 430],
      [13, 1580, 500, 1570, 650, 1560, 800, 1580, 1000, 1600, 1200, 1630, 1400, 1662, 1525], [13, 1545, 510, 1505, 640, 1500, 800, 1520, 1000, 1560, 1250, 1590, 1450, 1600, 1530], [8, 1605, 500, 1610, 650, 1600, 800, 1600, 950], [10, 1700, 500, 1750, 650, 1705, 760, 1645, 850, 1602, 950], [11, 1745, 690, 1690, 790, 1630, 880, 1608, 1000], [8, 1640, 500, 1665, 640, 1640, 740, 1600, 830],
      [14, 1618, 1000, 1612, 1150, 1640, 1300, 1700, 1420, 1765, 1510], [13, 1600, 1060, 1620, 1250, 1670, 1400, 1722, 1520], [11, 1650, 1200, 1690, 1330, 1750, 1440, 1800, 1500], [13, 1780, 1060, 1800, 1200, 1810, 1350, 1800, 1490], [14, 1775, 430, 1830, 560, 1848, 700, 1855, 900, 1852, 1200, 1855, 1510], [11, 1790, 680, 1810, 900, 1828, 1200, 1828, 1510], [10, 1755, 700, 1775, 850, 1795, 1050],
      [13, 1392, 500, 1408, 700, 1405, 980], [10, 1420, 500, 1435, 750, 1450, 1010], [14, 1410, 1030, 1420, 1250, 1408, 1530], [13, 1460, 1040, 1482, 1250, 1530, 1530], [10, 1440, 1040, 1450, 1300, 1470, 1530], [12, 1390, 340, 1340, 330, 1290, 370], [10, 1450, 330, 1530, 345, 1560, 400], [10, 1720, 330, 1745, 400, 1740, 480]];
    cling(s, C, [...lines(FA), ...mates(FA),
      ...rings([[1300, 440, 60, -30, 230], [1300, 440, 42, -60, 240], [1105, 415, 50, -30, 220], [1640, 425, 52, 10, 260], [1492, 425, 58, -60, 210], [1492, 425, 40, -60, 230]]),
      ...lines([[11, 1070, 470, 1110, 492, 1180, 470, 1260, 500, 1330, 520, 1365, 505], [11, 1440, 500, 1490, 500, 1560, 470, 1630, 495, 1700, 495]], { ends: [0.8, 0.8] })], { floor: 0.01 });
  }, C);
}
/** pair to the north of its window: the left one in profile, the right one with her arm laid over her head and the legs crossed */
export function pairB(s: Sculpt) {
  start(s); const { lines, mates, rings } = make(B);
  s.piece(() => {
    s.slab([0, 1.25, 0.0], [1.3, 2.5, 0.05], 0.02, { k: 0.02 }); back(s, B, [[60, 620, 50, 75, 1540, 70], [380, 320, 60, 390, 860, 70], [380, 880, 80, 400, 1540, 130], [735, 520, 50, 745, 1550, 90], [130, 1000, 130, 170, 1540, 200], [640, 1050, 150, 660, 1540, 190]]);
    woman(s, B, 205, (U) => ({ pelvis: U(196, 712, 0.2), side: 4, twist: -6, headScale: 1.08, head: { yaw: -72, pitch: 10, tilt: 0 }, traits: { nose: 1.05, hollow: -0.4, chin: 1.0, jaw: 0.95, lips: 1.1, brow: -0.1 }, footR: U(180, 1540, 0.2), kneeR: [0, 0, 1], footL: U(320, 1540, 0.28), kneeL: [0.2, 0, 1], handR: U(112, 335, 0.4), elbowR: [0.2, -1, 0.8], palmR: { palm: [0.25, -0.1, -0.95], dir: [-0.35, 0.9, -0.15], curl: 0.55 }, handL: U(452, 372, 0.36), elbowL: [0.2, -0.3, -1], palmL: { palm: [0, -0.3, -0.95], dir: [0.15, -0.95, 0.2], curl: 0.3 } }), (c) => snood(c, { fat: 0.05 }));
    woman(s, B, 560, (U) => ({ pelvis: U(542, 712, 0.2), side: 4, twist: -4, headScale: 1.08, head: { yaw: -8, pitch: 4, tilt: -3 }, traits: { nose: 0.98, hollow: -0.6, chin: 0.98, jaw: 0.92, lips: 1.1, brow: -0.2 }, footR: U(585, 1530, 0.16), kneeR: [-0.2, 0, 1], footL: U(425, 1540, 0.36), kneeL: [0.6, 0, 1], handL: U(452, 82, 0.24), elbowL: [0.9, 1, 0.1], palmL: { palm: [0, -0.8, -0.4], dir: [-0.9, -0.3, 0.1], curl: 0.6 }, handR: U(100, 598, 0.3), elbowR: [-0.4, -0.7, -1], palmR: { palm: [0.6, 0, -0.8], dir: [-0.3, -0.5, 0.8], curl: 0.5 } }), (c) => snood(c, { fat: 0.045 }));
    // cloth caught in the raised hand, falling in a loop beside the head to the shoulder
    s.detail(() => { for (const [d, e, z, v] of [[0, 0, 0.21, 22], [16, 8, 0.19, 17], [-14, 14, 0.17, 15], [30, 22, 0.2, 13]]) s.tube(spline([[440 + d, 78], [418 + d, 130 + e], [408 + d, 200 + e], [420 + d, 248 + e], [462 + d * 0.6, 262 + e], [506 + d * 0.3, 292 + e * 0.6], [500, 345]].map(([x, y]): V3 => [(x - B.cx) * B.m, (B.base - y) * B.m, z]), 4), v * B.m, { k: 0.01 }); }, C * 0.5, 0.8);
    const FB: Line[] = [
      [13, 240, 480, 235, 600, 225, 700, 206, 800, 214, 1000, 235, 1200, 250, 1400, 268, 1490], [10, 300, 485, 290, 620, 262, 730, 220, 830, 213, 960, 205, 1100], [8, 270, 480, 268, 620, 250, 720, 214, 790], [8, 205, 480, 200, 600, 190, 680], [12, 130, 645, 165, 720, 188, 800, 190, 950, 200, 1150, 230, 1350, 255, 1480], [9, 118, 668, 175, 750, 195, 850, 200, 950], [13, 335, 700, 280, 745, 240, 800, 222, 900, 220, 1050, 236, 1250, 246, 1400], [9, 345, 735, 275, 790, 238, 870, 228, 1000],
      [15, 52, 900, 70, 1100, 110, 1300, 170, 1430, 232, 1490], [13, 45, 1000, 75, 1250, 130, 1400, 200, 1475], [11, 60, 1150, 95, 1330, 150, 1440], [12, 100, 1010, 130, 1170, 165, 1330, 225, 1450], [9, 120, 1000, 150, 1130, 180, 1280, 225, 1400], [14, 42, 700, 38, 900, 48, 1150, 62, 1350, 70, 1540], [16, 95, 1570, 150, 1532, 210, 1510, 262, 1525], [12, 110, 1500, 130, 1540, 140, 1572],
      [12, 345, 930, 338, 1100, 345, 1300, 378, 1450, 392, 1540], [13, 375, 960, 385, 1150, 400, 1350, 412, 1520], [10, 330, 1100, 318, 1300, 312, 1480], [12, 410, 930, 430, 1100, 455, 1200], [13, 372, 300, 385, 500, 378, 850], [11, 398, 320, 412, 500, 400, 860], [10, 355, 300, 362, 450, 360, 700, 368, 850],
      [13, 560, 440, 562, 600, 560, 720, 545, 860, 520, 1000, 492, 1150], [10, 590, 440, 598, 600, 600, 720, 582, 830, 558, 960], [9, 640, 445, 650, 580, 642, 720, 602, 800, 572, 900, 548, 1010], [10, 535, 470, 532, 560, 515, 700, 520, 850, 505, 1000], [14, 680, 445, 700, 600, 720, 800, 712, 950, 692, 1080, 650, 1200, 560, 1320, 492, 1375], [13, 702, 480, 735, 700, 745, 1000, 750, 1300, 750, 1530], [14, 725, 520, 760, 800, 768, 1100, 768, 1400, 762, 1560],
      [13, 715, 900, 702, 1100, 650, 1250, 560, 1360, 500, 1405], [10, 690, 1070, 660, 1200, 590, 1300, 522, 1350], [13, 650, 1220, 645, 1400, 640, 1555], [13, 692, 1150, 700, 1350, 690, 1550], [10, 600, 1390, 640, 1460, 655, 1550], [12, 478, 1150, 498, 1300, 492, 1510], [10, 470, 1150, 462, 1300, 470, 1500], [11, 540, 1400, 560, 1480, 545, 1540], [15, 660, 1560, 710, 1545, 760, 1560],
      [10, 600, 275, 640, 340, 690, 440, 726, 480], [8, 590, 290, 562, 350, 548, 420], [9, 480, 300, 450, 350, 425, 430], [9, 640, 290, 680, 350, 705, 430], [8, 250, 280, 225, 350, 235, 440], [9, 340, 280, 350, 340, 362, 420]];
    cling(s, C, [...lines(FB), ...mates(FB),
      ...rings([[310, 405, 52, -20, 240], [310, 405, 34, -60, 250], [490, 382, 66, -30, 230], [490, 382, 48, -60, 240], [490, 382, 30, -60, 250], [628, 372, 52, -50, 190], [628, 372, 34, -60, 210]]),
      ...lines([[11, 185, 465, 245, 455, 300, 475, 360, 470], [11, 425, 455, 480, 470, 550, 415, 620, 435, 685, 430]], { ends: [0.8, 0.8] })], { floor: 0.01 });
  }, C);
}
type Spot = [number, number, number];
const spot = (R: V3, u: V3, c: number, yaw: number): Spot => [+(R[0] + u[0] * c).toFixed(3), +(R[2] + u[2] * c).toFixed(3), yaw];
const S: V3 = [888.54, 0, -364.93], US: V3 = [0.1749, 0, -0.9846], N: V3 = [894.51, 0, -398.74], UN: V3 = [0.171, 0, -0.9853];
const work = (id: string, name: string, about: string, off: number, build: Work['build']): Work => { const a = spot(S, US, 6.26 + off, 79.9), b = spot(N, UN, 6.255 + off, 80.2); return { id, name, place: 'Stubenring 8-10', artist: 'not established', year: '1907', about, x: a[0], z: a[1], y: 21.75, facing: bearing(a[2]), also: [{ x: b[0], z: b[1], y: 21.75, facing: bearing(b[2]) }], photo: 'handelskammer-figuren', fixed: true, build }; };
void sub;
export default works(
  work('handelskammer-karyatiden-a', 'Two women bearing the cornice', 'Caryatids on the third floor of the Chamber of Commerce, one with her arm raised to the slab, the other looking away. The same pair stands on both bays.', -1.6, pairA),
  work('handelskammer-karyatiden-b', 'Two women bearing the cornice', 'Caryatids on the third floor of the Chamber of Commerce, one in profile, the other with her arm over her head. The same pair stands on both bays.', 1.6, pairB),
);
