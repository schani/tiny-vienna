import type { Pt2 } from '../../types';
import { bays, corinthian, ionic, joints, lines, pilaster } from './eastKit';
import { Part, type V3, type Win } from './iconicKit';
import { branch, drawnFigure, festoon, mask, rosette, wreath, type Paints } from './ringOrnament';

/** Künstlerhaus: exhibition building towards the Karlsplatz, cinema wing on the Akademiestraße, its twin in the east and the rear wing with the portal Bösendorferstraße 10 */

const STONE = '#ece4d0';
const WALL = '#e8ddc3';
const LINE = '#bfb394';
const SOCLE = '#d8cfba';
const DOOR = '#34312d';
const LEAF = '#46423c';
const PANE = '#4a565c';
const MILK = '#c3cbc0';
const COPPER = 'seam#8dc4b0';
const GUTTER = '#b3b1a8';
const PAVING = 'slab#575a59';
const SHEET = '#4b4f50';
const BLACK = '#26282a';
const PALE = '#cfc6ae';
const RELIEF = '#cda578';
const GLASS = '#3f4a50';
const LAWN = '#7d8a58';

const FOOT = 0.2;

// ---------------------------------------------------------------- cinema wing

/** heights: pedestals, capitals, cornice, parapet */
const P = 1.9;
const K = 8.3;
const C = 9.8;
const TOP = 12.3;

const NW: Pt2 = [95.7, 555.5];
const NE: Pt2 = [109.6, 560.3];
const SW: Pt2 = [85.8, 585.2];
const SE: Pt2 = [99.8, 589.9];

const crown: Pt2[] = [[0.05, K], [0.05, K + 0.24], [0.1, K + 0.26], [0.1, K + 0.46], [0.04, K + 0.5], [0.04, K + 0.86], [0.14, K + 0.9], [0.14, K + 1.02], [0.5, K + 1.1], [0.56, K + 1.38], [0, C]];

function cornice(p: Part, path: Pt2[], x0: number, x1: number, z: number) {
  p.run(path, crown, STONE);
  p.dentils(STONE, x0, x1, K + 0.88, K + 1.08, z, z + 0.4, 0.42, 0.22);
}

/** closed parapet with flat posts */
function parapet(p: Part, x0: number, x1: number, n: number) {
  p.box(STONE, x0, x1, C, TOP - 0.18, -0.6, 0);
  p.box(STONE, x0, x1, TOP - 0.18, TOP, -0.68, 0.1, true);
  p.box(STONE, x0, x1, C, C + 0.35, 0, 0.1);
  for (const x of lines(x0 + 0.35, x1 - 0.35, n)) p.box(STONE, x - 0.35, x + 0.35, C + 0.35, TOP - 0.18, 0, 0.16);
}

/** round relief in a wreath with a mask and festoons over it */
function medallion(p: Part, x: number, y: number, z: number, r: number) {
  p.arc(STONE, x, y, 0, r * 0.78, z, z + 0.06, 0, Math.PI * 2, 24);
  wreath(p, STONE, x, y, z + 0.07, r * 0.9);
  rosette(p, STONE, x, y, z + 0.06, r * 0.62, 0.12);
  mask(p, STONE, x, y + r * 1.62, z + 0.04, r * 0.76);
  for (const s of [-1, 1]) festoon(p, STONE, x + s * r * 0.26, x + s * r * 1.15, y + r * 1.78, z + 0.08, r * 0.36, r * 0.16);
}

/** corner strip of grooved blocks */
const grooved = (p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number) => p.courses(STONE, x0, x1, y0, y1, z, d, 0.42, [], 0, 0.09);

/** blind panel and medallion between two pilasters */
function medallionBay(p: Part, x0: number, x1: number, z: number) {
  const x = (x0 + x1) / 2;
  p.box(SOCLE, x0, x1, FOOT, P - 0.2, 0, z + 0.12);
  p.box(STONE, x0, x1, P - 0.2, P, 0, z + 0.2);
  p.box(WALL, x0, x1, P, K, 0, z - 0.12);
  for (const c of [x0 + 0.4, x1 - 0.4]) pilaster(p, STONE, c, 0.72, P, K, z - 0.12, 0.24, 'corinthian');
  p.surround(STONE, { x, w: x1 - x0 - 2.1, lo: P + 0.5, hi: 5.2 }, z - 0.12, 0.14, 0.08, 0);
  p.box(STONE, x0 + 0.76, x1 - 0.76, 5.45, 5.68, z - 0.12, z + 0.08);
  medallion(p, x, 6.6, z - 0.12, 0.62);
}

/** small opening right under the architrave */
function slot(p: Part, x: number): Win {
  const o: Win = { x, w: 0.95, lo: K - 1.15, hi: K - 0.25 };
  p.pane(o, -0.3, LEAF, 2, 0, 0.07, PANE);
  return o;
}

const SGRAFFITO: Paints = { robe: PALE, cloak: '#bdb49c', skin: PALE, hair: BLACK, line: BLACK };

/** incised figures in black and pale plaster under a striped band */
function sgraffito(p: Part, x0: number, x1: number, y0: number, y1: number) {
  const w = x1 - x0;
  p.flat(BLACK, x0, x1, y0, y1, 0.02);
  for (let i = 0; i < 9; i++) p.flat(PALE, x0 + (i * w) / 9, x0 + ((i + 0.55) * w) / 9, y1 - 0.42, y1, 0.03);
  p.flat(PALE, x0, x0 + w * 0.5, y0 + 0.1, y0 + 0.9, 0.03);
  p.flat(PALE, x0 + w * 0.62, x1, y0 + 2.15, y0 + 2.55, 0.03);
  [[0.2, 2.3, 1.75], [0.52, 2.3, 1.55], [0.83, 2.35, 1.75], [0.28, 0.15, 1.45], [0.76, 0.15, 1.5]].forEach(([x, y, s], i) => drawnFigure(p, SGRAFFITO, x0 + x * w, y0 + y, 0.04, s * 1.48, i % 2 ? 1 : -1, s > 1.6));
}

/** wall on the Akademiestraße; x runs from the corner at the Bösendorferstraße */
function west(p: Part, l: number) {
  const slots = [slot(p, 5.1), slot(p, 6.5)];
  p.wall(WALL, 0, l, FOOT, K, slots, 0, 0.4);
  p.box(SOCLE, 0, l, FOOT, P - 0.2, 0, 0.16);
  p.box(STONE, 0, l, P - 0.2, P, 0, 0.24);
  grooved(p, 0, 1, P, K, 0, 0.22);
  grooved(p, l - 1, l, P, K, 0, 0.22);
  medallionBay(p, 1, 4.2, 0.3);
  medallionBay(p, l - 4.2, l - 1, 0.3);
  p.box(BLACK, 5.9, 7.1, FOOT, 2.6, 0.16, 0.2);
  p.surround(STONE, { x: 6.5, w: 1.2, lo: FOOT, hi: 2.6 }, 0.16, 0.2, 0.08, 0);
  parapet(p, 0, l, 10);

  // foyer of 1949: glazed front, sgraffito on the end wall, lettered canopy
  const [f0, f1, z] = [7.9, 22.9, 2.8];
  p.volume([[f0, 0], [f0, z - 0.4], [f1, z - 0.4], [f1, 0]], FOOT, 6.5, GUTTER, STONE);
  const door: Win = { x: 15.4, w: 2.4, lo: FOOT, hi: 2.7 };
  const glass = [11.1, 19.7].map((x): Win => ({ x, w: 3.6, lo: FOOT + 0.35, hi: 5.3 }));
  p.wall(WALL, f0, f1, FOOT, 6.5, [glass[0], door, glass[1]], z, 0.3);
  for (const o of glass) p.pane(o, z - 0.2, '#7d776a', 6, 5, 0.06, 'warm#5d6a6c');
  p.pane(door, z - 0.25, LEAF, 4, 1, 0.09, 'warm#6b665a');
  p.surround('#efeade', door, z, 0.35, 0.2, 0);
  p.box('#efeade', 14.1, 16.7, 3.35, 4.75, z, z + 0.12);
  p.box('#b84a3c', 14.3, 16.5, 3.5, 4.6, z + 0.12, z + 0.14);
  for (const y of [3.7, 3.98, 4.26]) p.box('#efeade', 14.5, 16.3, y, y + 0.1, z + 0.14, z + 0.15);
  p.on([f0, 0], [f0, z], (q, w) => {
    q.wall(WALL, 0, w, FOOT, 6.6, [], 0);
    sgraffito(q, 0.12, w - 0.05, FOOT + 0.5, 6.3);
  });
  p.box('#efeade', f0 - 0.02, f0 + 0.35, FOOT, 5.7, z, z + 0.35);
  const c1 = f1 + 0.8;
  p.box('#e9e2d1', f0 - 0.9, c1, 5.55, 6.25, z, z + 3, true);
  p.box('#d3ccbb', f0 - 1, c1, 6.25, 6.33, z, z + 3.1, true);
  p.quad('#cfc8b6', [f0 - 0.9, 5.55, z], [c1, 5.55, z], [c1, 5.55, z + 3], [f0 - 0.9, 5.55, z + 3]);
  p.text('#8b8778', 'KINO', 8.9, 5.66, 0.5, z + 3, 0.12, 6.8);
  p.text('#8b8778', 'KÜNSTLERHAUS', 13.6, 5.66, 0.5, z + 3, 0.12, 6.8);
  p.text('#8b8778', 'KINO', 18.4, 5.66, 0.5, z + 3, 0.12, 6.8);
  for (const x of bays(f0, f1, 5)) p.lathe('#5b5e5e', [[0.05, 6.33], [0.05, 6.5], [0.16, 6.55], [0.12, 6.75], [0, 6.78]], x, z + 2.6, 6);
}

/** narrow front of a side wing: medallion bays beside two half-columns; on the Karlsplatz they carry a pediment */
function end(p: Part, l: number, middle: 'blind' | 'lattice' | 'glass') {
  const c = l / 2;
  const holes: Win[] = middle === 'glass' ? [{ x: c, w: 3.9, lo: FOOT, hi: K - 0.1 }] : middle === 'lattice' ? [{ x: c, w: 2.7, lo: 0.9, hi: 2.4 }] : [];
  p.wall(WALL, 0, l, FOOT, K, holes, 0, 0.7);
  for (const [a, b] of middle === 'blind' ? [[0, l]] : [[0, c - 1.95], [c + 1.95, l]]) {
    p.box(SOCLE, a, b, FOOT, P - 0.2, 0, 0.16);
    p.box(STONE, a, b, P - 0.2, P, 0, 0.24);
  }
  const m = l / 2;
  for (const s of [-1, 1]) {
    grooved(p, s < 0 ? 0 : l - 1, s < 0 ? 1 : l, P, K, 0, 0.22);
    medallionBay(p, s < 0 ? 1 : l - 4.4, s < 0 ? 4.4 : l - 1, 0.3);
    const x = m + s * 2.55;
    p.box(SOCLE, x - 0.5, x + 0.5, FOOT, P - 0.2, 0, 0.85);
    p.box(STONE, x - 0.55, x + 0.55, P - 0.2, P, 0, 0.92);
    corinthian(p, STONE, x, 0.32, P, K, 0.37, false, 12);
    if (middle === 'blind') continue;
    // pedestal of an artist's statue
    const f = s < 0 ? 2.7 : l - 2.7;
    p.box(STONE, f - 0.62, f + 0.62, FOOT, P - 0.15, 0, 1.4);
    p.box(STONE, f - 0.75, f + 0.75, P - 0.15, P, 0, 1.5);
  }
  if (middle === 'blind') joints(p, LINE, m - 2.1, m + 2.1, P + 0.1, K - 0.1, 0.55, 0);
  if (middle === 'lattice') {
    p.pane(holes[0], -0.3, '#f3f1ea', 6, 3, 0.12, PANE);
    for (const x of [-1.5, 1.5]) p.flat(DOOR, m + x - 0.35, m + x + 0.35, K - 0.7, K - 0.2, 0.02);
  }
  if (middle === 'glass') {
    p.pane({ x: m, w: 3.9, lo: 4.1, hi: K - 0.1 }, -0.6, BLACK, 4, 3, 0.09, GLASS);
    p.pane({ x: m, w: 3.9, lo: FOOT, hi: 3.1 }, -0.6, BLACK, 4, 1, 0.1, 'warm#5a5f60');
    p.box(SHEET, m - 1.95, m + 1.95, 3.1, 3.5, -0.6, 1.5, true);
    p.quad(SHEET, [m - 1.95, 3.1, -0.6], [m + 1.95, 3.1, -0.6], [m + 1.95, 3.1, 1.5], [m - 1.95, 3.1, 1.5]);
    p.railing(SHEET, m - 1.95, m + 1.95, 3.5, 1, 1.45, 0.3);
  }
  const b = 0.55;
  cornice(p, [[m - 3.1, 0.3], [m - 3.1, b], [m + 3.1, b], [m + 3.1, 0.3]], m - 3.1, m + 3.1, b);
  p.box(STONE, m - 3.1, m + 3.1, K, C, 0, b);
  parapet(p, 0, l, 4);
  if (middle === 'blind') return;
  p.prism(WALL, [[m - 2.9, C], [m + 2.9, C], [m, C + 1.5]], 0, b);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[m + s * 3.45, C], [m + s * 3.45, C + 0.24], [m, C + 1.94], [m, C + 1.62]];
    p.prism(STONE, s > 0 ? o : o.reverse(), 0, b + 0.5);
  }
}

function cinema(p: Part) {
  p.on(NW, SW, west);
  p.on(NE, NW, (q, l) => end(q, l, 'blind'));
  p.on(SW, SE, (q, l) => end(q, l, 'lattice'));
  p.on(SE, NE, (q, l) => {
    q.wall(WALL, 0, l, FOOT, K, [], 0);
    grooved(q, l - 1, l, P, K, 0, 0.22);
    parapet(q, 0, l, 10);
  });
  p.run([SW, SE, NE, NW], crown, STONE, true);
  for (const [a, b] of [[SE, NE], [NE, NW], [NW, SW], [SW, SE]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => q.dentils(STONE, 0, l, K + 0.88, K + 1.08, 0, 0.4, 0.42, 0.22));
  p.volume([[96.6, 556.6], [108.6, 560.8], [99.3, 588.9], [86.7, 584.7]], FOOT, C, GUTTER, WALL);
  // hipped copper roof inside the parapet
  const hip: V3[] = [[96.4, 556.4, 11.9], [108.8, 560.7, 11.9], [99.5, 589.1, 11.9], [86.6, 584.8, 11.9]];
  const [r0, r1]: V3[] = [[100.46, 564.93, 14.6], [95, 581.1, 14.6]];
  p.faces([[hip[0], hip[1], r0], [hip[1], hip[2], r1, r0], [hip[2], hip[3], r1], [hip[3], hip[0], r0, r1]], () => COPPER, 11.5, GUTTER);
}

// ------------------------------------------------------------------ rear wing

const RE: Pt2 = [154.3, 576.3];
const RW: Pt2 = [109.4, 561];

/** heights: plinth, architrave, cornice, parapet of the low walls; capitals and cornice of the portal */
const Q = 2.1;
const LOW = 7.05;
const RIM = 8.1;
const CAP = 8;
const TIP = 9.5;

/** low wall with blind windows between flat strips */
function lowWall(p: Part, x0: number, x1: number, z: number, axes: number[]) {
  p.wall(WALL, x0, x1, FOOT, RIM - 0.1, [], z);
  p.box(SOCLE, x0, x1, FOOT, Q, z, z + 0.14);
  p.box(STONE, x0, x1, Q, Q + 0.14, z, z + 0.2);
  joints(p, LINE, x0, x1, Q + 0.2, 5.8, 0.4, z, axes.map((x) => ({ x, w: 1.3, lo: 2.5, hi: 5.4 })));
  axes.forEach((x) => {
    const o: Win = { x, w: 0.95, lo: 2.6, hi: 4.75 };
    p.surround(STONE, o, z, 0.2, 0.1, 0.14);
    p.hood(STONE, x, 0.82, 5.2, z, 0, 0.32, 0.3);
    for (const s of [-1, 1]) p.box(STONE, x + s * 0.7 - 0.08, x + s * 0.7 + 0.08, 4.7, 5.2, z, z + 0.22);
  });
  p.run([[x0, z], [x1, z]], [[0.05, 5.85], [0.05, 6.08], [0.1, 6.1], [0.1, 6.24], [0.03, 6.28], [0.03, 6.55], [0.12, 6.6], [0.12, 6.75], [0.34, 6.82], [0.38, LOW - 0.03], [0, LOW]], STONE);
  p.dentils(STONE, x0, x1, 6.58, 6.72, z, z + 0.2, 0.22, 0.12);
  p.box(STONE, x0, x1, RIM - 0.12, RIM, z - 0.5, z + 0.08, true);
}

/** arched door between two pairs of columns; x = 0 is its middle, the wall stands at z = 0 */
function portal(p: Part) {
  const h = 5.35;
  const o: Win = { x: 0, w: 2.85, lo: FOOT, hi: 6.9, arch: true };
  const spring = o.hi - o.w / 2;
  p.wall(WALL, -h, h, FOOT, TIP, [o], 0, 0.55);
  // door: two panelled middle leaves, lattice glass beside them, fanlight in three parts
  const d = -0.45;
  p.flat(DOOR, -1.42, 1.42, FOOT, spring, d);
  for (const s of [-1, 1]) {
    p.flat(MILK, s * 1.02 - 0.28, s * 1.02 + 0.28, 1.9, 4.9, d + 0.03);
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) p.limb(DOOR, [s * 1.02 - 0.28 * k, 1.9 + i * 0.6, d + 0.05], [s * 1.02 + 0.28 * k, 2.5 + i * 0.6, d + 0.05], 0.018, 0.018, 3);
    p.box(LEAF, s * 1.02 - 0.3, s * 1.02 + 0.3, 0.5, 1.6, d, d + 0.06);
    p.box(DOOR, s * 0.62 - 0.07, s * 0.62 + 0.07, FOOT, spring, d, d + 0.12);
  }
  for (const [a, b] of [[0.5, 1.6], [1.8, 3.7], [3.9, 4.9]]) {
    p.box(LEAF, -0.48, 0.48, a, b, d, d + 0.06);
    p.box(DOOR, -0.34, 0.34, a + 0.14, b - 0.14, d + 0.06, d + 0.09);
  }
  p.box(DOOR, -1.42, 1.42, spring - 0.22, spring + 0.06, d, d + 0.18);
  p.arc(MILK, 0, spring, 0, 1.4, d - 0.02, d, 0, Math.PI, 12);
  p.arc(DOOR, 0, spring, 1.28, 1.42, d, d + 0.12, 0, Math.PI, 12);
  for (const s of [-1, 1]) p.box(DOOR, s * 0.6 - 0.06, s * 0.6 + 0.06, spring, spring + 1.22, d, d + 0.12);
  p.box('#f2f0ea', -0.16, 0.16, spring - 0.2, spring + 0.02, d + 0.18, d + 0.2);
  p.text('#8c2f2a', '10', 0, spring - 0.16, 0.14, d + 0.2, 0.01);
  p.box(STONE, -1.6, 1.6, FOOT, FOOT + 0.12, -0.5, 0.75);
  for (const s of [-1, 1]) {
    p.box(STONE, s * 1.62 - 0.17, s * 1.62 + 0.17, FOOT, spring - 0.12, 0, 0.12);
    p.box(STONE, s * 1.64 - 0.26, s * 1.64 + 0.26, spring - 0.12, spring + 0.1, 0, 0.26);
  }
  p.arc(STONE, 0, spring, 1.43, 1.62, 0, 0.12, 0, Math.PI, 16);
  p.arc(STONE, 0, spring, 1.62, 1.92, 0, 0.2, 0, Math.PI, 16);
  mask(p, STONE, 0, o.hi + 0.28, 0.18, 0.58);
  p.box(STONE, -0.22, 0.22, o.hi + 0.52, o.hi + 0.66, 0, 0.34);

  const cols = [-4.05, -2.13, 2.13, 4.05];
  for (const x of cols) {
    p.box(SOCLE, x - 0.5, x + 0.5, FOOT, Q, 0, 0.95);
    p.box(STONE, x - 0.55, x + 0.55, Q, Q + 0.18, 0, 1.02);
    corinthian(p, STONE, x, 0.36, Q + 0.18, CAP, 0.35, false, 12);
    for (let i = 0; i < 6; i++) p.lathe(LINE, [[0.355 - i * 0.006, 3 + i * 0.72], [0.355 - i * 0.006, 3.03 + i * 0.72]], x, 0.36, 12, -Math.PI / 2, Math.PI / 2);
  }
  for (const s of [-1, 1]) {
    const c = s * 3.09;
    p.box(SOCLE, c - 0.46, c + 0.46, FOOT, Q, 0, 0.3);
    p.surround(STONE, { x: c, w: 0.86, lo: Q + 0.3, hi: 5.1 }, 0, 0.12, 0.08, 0);
    p.box(STONE, c - 0.62, c + 0.62, 5.3, 5.62, 0, 0.16);
    p.box(STONE, c - 0.66, c + 0.66, 5.62, 5.72, 0, 0.24);
    medallion(p, c, 6.45, 0, 0.56);
    const e = s * 5;
    p.box(SOCLE, e - 0.4, e + 0.4, FOOT, Q, 0, 0.4);
    grooved(p, e - 0.35, e + 0.35, Q, CAP, 0, 0.26);
  }
  // entablature stepping forward over every column
  const path: Pt2[] = [[-h, -0.5], [-h, 0.3]];
  for (const x of cols) path.push([x - 0.42, 0.3], [x - 0.42, 0.74], [x + 0.42, 0.74], [x + 0.42, 0.3]);
  path.push([h, 0.3], [h, -0.5]);
  p.run(path, [[0, CAP], [0.04, CAP + 0.02], [0.04, CAP + 0.22], [0.09, CAP + 0.24], [0.09, CAP + 0.42], [0, CAP + 0.46], [0, CAP + 0.86], [0.1, CAP + 0.9], [0.1, CAP + 1.05], [0.36, CAP + 1.14], [0.42, CAP + 1.42], [0, TIP]], STONE);
  p.box(STONE, -h, h, CAP, TIP, -0.5, 0.3);
  for (const x of cols) {
    p.box(STONE, x - 0.42, x + 0.42, CAP, TIP, 0.3, 0.74);
    p.dentils(STONE, x - 0.42, x + 0.42, CAP + 0.86, CAP + 1.1, 0.74, 1.02, 0.28, 0.16);
    p.box(STONE, x - 0.55, x + 0.55, TIP, TIP + 0.2, -0.4, 0.9, true);
  }
  for (const [a, b] of [[-h, -4.6], [-3.5, -2.7], [-1.6, 1.6], [2.7, 3.5], [4.6, h]]) p.dentils(STONE, a, b, CAP + 0.86, CAP + 1.1, 0.3, 0.6, 0.28, 0.16);
}

function rear(p: Part) {
  p.on(RE, RW, (q, l) => {
    const m = 23.62;
    lowWall(q, 0, 14, 0, bays(0.3, 13.9, 4));
    lowWall(q, 14, m - 5.2, 0.5, [m - 6.7]);
    lowWall(q, m + 5.2, 33.2, 0.5, [m + 6.7]);
    lowWall(q, 33.2, l, 0, bays(33.3, l - 0.3, 4));
    for (const x of [14.35, m - 8.1, m + 8.1, 32.85]) {
      q.box(STONE, x - 0.33, x + 0.33, Q + 0.14, 5.85, 0.5, 0.62);
      q.box(STONE, x - 0.33, x + 0.33, LOW, RIM - 0.12, 0.5, 0.6);
    }
    const g = new Part();
    portal(g);
    q.add(g, m, 0, 0.95);
    q.box(WALL, m - 5.35, m + 5.35, FOOT, TIP, -0.3, 0.3);

    // flat roofs behind: rim at the ends, main hall, raised middle
    q.volume([[0, -0.6], [l, -0.6], [l, -9.6], [0, -9.6]], FOOT, 7.4, PAVING, WALL);
    q.box(SHEET, 7.6, 41.4, 7.4, 10.9, -22, -1.3, true);
    q.volume([[7.9, -1.6], [41.1, -1.6], [41.1, -22], [7.9, -22]], 10.8, 10.95, PAVING, SHEET);
    q.box(SHEET, 12.8, 34.2, 10.95, 13.6, -19.4, -5.4, true);
    q.volume([[13, -5.6], [34, -5.6], [34, -19.4], [13, -19.4]], 13.5, 13.65, PAVING, SHEET);
  });
  p.plant(114.9, 572.5, 10.95, 2.2, 5.4, -0.33, 2, 4, 1.7);
  // low roofs between the wings, two of them planted
  p.volume([[109.4, 561], [154.4, 576.3], [145, 604.4], [138.7, 602.1], [141.3, 594.4], [106.8, 591.5], [100, 589.2]], FOOT, 7.4, COPPER, WALL);
  p.volume([[106.1, 570.3], [110.5, 571.7], [106.9, 582.1], [102.5, 580.7]], 7.4, 7.55, LAWN, WALL);
  p.volume([[146.9, 583], [151.4, 584.5], [147.4, 596.5], [142.9, 595]], 7.4, 7.55, LAWN, WALL);
  p.volume([[107.4, 571.7], [109.2, 572.3], [108.5, 574.4], [106.7, 573.8]], 7.4, 8.4, '#c9cac4', '#c9cac4');
}

// -------------------------------------------------------------- eastern wing

function eastWing(p: Part) {
  const [nw, ne, se, sw]: Pt2[] = [[154.8, 575.4], [168.9, 580.2], [159, 610.2], [144.7, 605.3]];
  p.on(ne, nw, (q, l) => end(q, l, 'blind'));
  p.on(sw, se, (q, l) => end(q, l, 'glass'));
  p.on(se, ne, (q, l) => {
    const at = lines(1.4, l - 1.4, 11);
    const mids = bays(1.4, l - 1.4, 11);
    const doors = [1, 5, 9].map((i): Win => ({ x: mids[i], w: 1.15, lo: FOOT, hi: 2.7 }));
    q.wall(WALL, 0, l, FOOT, K, doors, 0, 0.35);
    let x = 0;
    for (const d of [...doors, null]) {
      const to = d ? d.x - 0.8 : l;
      q.box(SOCLE, x, to, FOOT, P - 0.2, 0, 0.3);
      q.box(STONE, x, to, P - 0.2, P, 0, 0.38);
      if (d) {
        q.pane(d, -0.3, LEAF, 2, 1, 0.08, PANE);
        q.surround(STONE, d, 0, 0.2, 0.12, 0);
        x = d.x + 0.8;
      }
    }
    grooved(q, 0, 1, P, K, 0, 0.22);
    grooved(q, l - 1, l, P, K, 0, 0.22);
    for (const c of at) pilaster(q, STONE, c, 0.62, P, K, 0, 0.26, 'corinthian');
    mids.forEach((c, i) => {
      if (i % 4 !== 1) q.surround(STONE, { x: c, w: 1.1, lo: P + 0.5, hi: 5.3 }, 0, 0.12, 0.07, 0);
      medallion(q, c, 6.7, 0, 0.45);
    });
    parapet(q, 0, l, 11);
  });
  p.on(nw, sw, (q, l) => {
    q.wall(WALL, 0, l, FOOT, K, [], 0);
    parapet(q, 0, l, 10);
  });
  p.run([sw, se, ne, nw], crown, STONE, true);
  for (const [a, b] of [[sw, se], [se, ne], [ne, nw], [nw, sw]]) p.on(a, b, (q, l) => q.dentils(STONE, 0, l, K + 0.88, K + 1.08, 0, 0.4, 0.42, 0.22));
  const hip: V3[] = [[155.6, 576.6, 11.9], [167.8, 580.7, 11.9], [158.3, 609.2, 11.9], [145.9, 605, 11.9]];
  const [r0, r1]: V3[] = [[159.78, 584.47, 14.6], [153.99, 601.65, 14.6]];
  p.volume(hip.map(([x, z]): Pt2 => [x, z]), FOOT, C, GUTTER, WALL);
  p.faces([[hip[0], hip[1], r0], [hip[1], hip[2], r1, r0], [hip[2], hip[3], r1], [hip[3], hip[0], r0, r1]], () => COPPER, 11.5, GUTTER);
}

// ------------------------------------------------------- exhibition building

/** heights: threshold, string course, foot and capitals of the order, cornice, parapet */
const DOORS = 1.45;
const BELT = 6.55;
const BASE = 8.3;
const HEAD = 12.6;
const EAVE = 15.4;
const TIPS = 17;

const cap = (y0: number, y1: number): Pt2[] => {
  const h = y1 - y0;
  return [[0.05, y0], [0.05, y0 + h * 0.14], [0.1, y0 + h * 0.15], [0.1, y0 + h * 0.27], [0.03, y0 + h * 0.3], [0.03, y0 + h * 0.6], [0.14, y0 + h * 0.64], [0.14, y0 + h * 0.74], [0.75, y0 + h * 0.8], [0.8, y0 + h * 0.92], [0.92, y1], [-0.6, y1 + 0.02]];
};

/** ground storey of channelled blocks with arched openings under stepped voussoirs */
function rustic(p: Part, l: number, wins: Win[]) {
  p.wall(WALL, 0, l, FOOT, BELT, wins, 0, 0.5);
  p.courses(STONE, 0, l, 1.9, BELT - 0.1, 0, 0.12, 0.42, wins.map((w) => ({ ...w, w: w.w + 0.9, hi: w.hi + 0.45, lo: 0 })), 1.5, 0.07);
  let x = 0;
  for (const w of [...wins.filter((o) => o.lo < 1.8), null]) {
    const to = w ? w.x - w.w / 2 : l;
    p.box(SOCLE, x, to, FOOT, 1.75, 0, 0.2);
    p.box(STONE, x, to, 1.75, 1.92, 0, 0.28);
    if (w) x = w.x + w.w / 2;
  }
  for (const w of wins) {
    const [r, y] = [w.w / 2, w.hi - w.w / 2];
    for (const s of [-1, 1]) for (let i = 0; i < Math.floor((y - Math.max(1.9, w.lo)) / 0.42); i++) p.box(STONE, w.x + s * (r + 0.24) - 0.22, w.x + s * (r + 0.24) + 0.22, y - (i + 1) * 0.42 + 0.07, y - i * 0.42, 0, 0.12);
    for (let i = 0; i < 11; i++) p.arc(STONE, w.x, y, r + 0.04, r + (i % 2 ? 0.6 : 0.78), 0, i === 5 ? 0.26 : 0.16, (i * Math.PI) / 11 + 0.02, ((i + 1) * Math.PI) / 11 - 0.02, 2);
  }
  p.run([[0, 0], [l, 0]], [[0.04, BELT - 0.05], [0.16, BELT], [0.16, BELT + 0.12], [0.34, BELT + 0.2], [0.38, BELT + 0.4], [0, BELT + 0.45]], STONE);
  p.dentils(STONE, 0, l, BELT - 0.02, BELT + 0.12, 0.1, 0.28, 0.24, 0.13);
}

/** blind niche with a shell under a pediment */
function shrine(p: Part, x: number, y: number) {
  p.flat(LINE, x - 0.5, x + 0.5, y, y + 2, 0.02);
  p.arc(STONE, x, y + 2, 0, 0.5, 0, 0.06, 0, Math.PI, 8);
  for (let i = 0; i < 5; i++) p.limb(LINE, [x, y + 2, 0.08], [x + Math.cos((i + 0.5) * 0.628) * 0.46, y + 2 + Math.sin((i + 0.5) * 0.628) * 0.46, 0.08], 0.02, 0.04, 3);
  for (const s of [-1, 1]) pilaster(p, STONE, x + s * 0.68, 0.22, y, y + 2.45, 0, 0.12, 'plain');
  p.hood(STONE, x, 1, y + 2.5, 0, 1, 0.35, 0.6);
}

/** recessed wing, front or side: n axes with an arched window below and a shrine above */
function sideFront(p: Part, l: number, n: number, x0 = 0) {
  const at = bays(x0, l, n);
  const wins = at.map((x): Win => ({ x, w: 1.35, lo: 2.6, hi: 5.3, arch: true }));
  rustic(p, l, wins);
  for (const w of wins) p.pane(w, -0.35, BLACK, 2, 3, 0.08, GLASS);
  p.wall(WALL, 0, l, BELT, 13.4, [], 0);
  joints(p, LINE, 0.4, l - 0.4, 7.9, 11.1, 0.5, 0);
  p.box(STONE, 0, l, 7.55, 7.75, 0, 0.16);
  const posts = n === 1 ? [0.45, 1.7, l - 1.7, l - 0.45] : lines(0.45, l - 0.45, n).flatMap((x, i) => (i && i < n ? [x - 0.6, x + 0.6] : [x]));
  for (const x of posts) {
    p.box(STONE, x - 0.36, x + 0.36, BELT + 0.45, 7.55, 0, 0.16);
    pilaster(p, STONE, x, 0.58, 7.75, 11.3, 0, 0.18, 'ionic');
  }
  at.forEach((x) => shrine(p, x, 7.85));
  p.dentils(STONE, 0, l, 12.42, 12.62, 0, 0.5, 0.42, 0.22);
  p.balustrade(STONE, 0, l, 13.6, 1.35, -0.2, 0.36, 0.3);
  for (const x of lines(0.3, l - 0.3, n + 1)) p.box(STONE, x - 0.3, x + 0.3, 13.6, 14.95, -0.4, 0, true);
}

/** front on the Karlsplatz, 21.8 m */
function main(p: Part, l: number) {
  const c = l / 2;
  const doors = [-3.87, 0, 3.87].map((d): Win => ({ x: c + d, w: 1.9, lo: DOORS, hi: 5.6, arch: true }));
  rustic(p, l, doors);
  for (const w of doors) {
    p.pane({ ...w, hi: 4.65, arch: false }, -0.42, BLACK, 2, 1, 0.1, '#1f2224');
    p.arc('#1f2224', w.x, 4.65, 0, 0.95, -0.5, -0.42, 0, Math.PI, 10);
    p.arc(BLACK, w.x, 4.65, 0.86, 0.95, -0.42, -0.34, 0, Math.PI, 10);
    p.box(BLACK, w.x - 0.95, w.x + 0.95, 4.58, 4.7, -0.42, -0.32);
    for (const [u, v, r] of [[0, 0.42, 0.2], [-0.45, 0.24, 0.17], [0.45, 0.24, 0.17], [0, 0.72, 0.1]]) p.arc('#6b6e6c', w.x + u, 4.65 + v, r - 0.035, r, -0.42, -0.38, 0, Math.PI * 2, 8);
  }
  // steps between the pedestals of the four statues
  for (let i = 0; i < 6; i++) p.box(SOCLE, c - 5.6, c + 5.6, FOOT, DOORS - i * 0.21, 0, 1.2 + i * 0.36);
  for (const d of [-6.1, -2.1, 2.1, 6.1]) {
    p.box(SOCLE, c + d - 0.85, c + d + 0.85, FOOT, 0.75, 0, 1.75);
    p.box(STONE, c + d - 0.62, c + d + 0.62, 0.75, 2.1, 0, 1.5);
    p.box(STONE, c + d - 0.76, c + d + 0.76, 2.1, 2.3, 0, 1.62);
  }
  for (const s of [-1, 1]) {
    p.box('#f4f2ee', c + s * 8.6 - 1.05, c + s * 8.6 + 1.05, 2.5, 5.6, 0.12, 0.18);
    p.box(s < 0 ? '#d7c36a' : '#26282a', c + s * 8.6 - 0.7, c + s * 8.6 + 0.7, 3.3, 4.8, 0.18, 0.2);
  }
  p.text('#c0312b', 'ALBERTINA MODERN', c, 6, 0.42, 0.3, 0.05);

  // piano nobile
  const wins = [-3.87, 0, 3.87].map((d): Win => ({ x: c + d, w: 1.55, lo: BASE - 0.1, hi: 12.05, arch: true }));
  p.wall(WALL, 0, l, BELT, EAVE - 0.4, wins, 0, 0.5);
  p.box(STONE, 0, c - 5.5, BASE - 0.18, BASE, 0, 0.3);
  p.box(STONE, c + 5.5, l, BASE - 0.18, BASE, 0, 0.3);
  for (const w of wins) {
    const y = w.hi - w.w / 2;
    p.pane(w, -0.4, '#3b2a22', 2, 3, 0.09, GLASS);
    p.arc(STONE, w.x, y, 0.82, 1.14, 0, 0.16, 0, Math.PI, 12);
    p.arc(LINE, w.x, y, 1.14, 1.2, 0, 0.06, 0, Math.PI, 12);
    for (const s of [-1, 1]) {
      ionic(p, STONE, w.x + s * 1.0, 0.12, BASE, y, 0.15, false, 7);
      p.box(STONE, w.x + s * 1.28 - 0.42, w.x + s * 1.28 + 0.42, y - 0.02, y + 0.1, 0, 0.14);
      branch(p, RELIEF, [w.x + s * 1.5, 11.5, 0.06], [w.x + s * 0.85, 12.42, 0.06], 0.15, -0.12);
      rosette(p, RELIEF, w.x + s * 1.42, 12.3, 0, 0.2);
    }
    p.balustrade(STONE, w.x - 0.9, w.x + 0.9, 7.05, 1.2, 0.35, 0.3, 0.24);
  }
  p.box(STONE, 0, l, BELT + 0.45, 7.15, 0, 0.5, true);
  for (const s of [-1, 1]) {
    for (const d of [6.95, 10.3]) {
      p.box(STONE, c + s * d - 0.55, c + s * d + 0.55, 7.15, BASE - 0.18, 0, 0.42);
      pilaster(p, STONE, c + s * d, 0.82, BASE, HEAD, 0, 0.3, 'ionic');
    }
    const x = c + s * 8.62;
    joints(p, LINE, x - 1.1, x + 1.1, BASE + 0.3, 11.3, 0.42, 0);
    p.box(STONE, x - 1.15, x + 1.15, 11.4, 11.55, 0, 0.1);
    p.box(LINE, x - 1.05, x + 1.05, 11.62, 12.5, 0, 0.03);
    festoon(p, RELIEF, x - 0.9, x + 0.9, 12.35, 0.1, 0.5, 0.18);
    mask(p, RELIEF, x, 12.2, 0.05, 0.5);
  }
  for (const d of [-5.8, -1.93, 1.93, 5.8]) {
    p.box(STONE, c + d - 0.55, c + d + 0.55, 7.15, BASE, 0, 0.7);
    ionic(p, STONE, c + d, 0.34, BASE, HEAD, 0.34, false, 12);
  }
  p.dentils(STONE, 0, l, HEAD + 1.85, HEAD + 2.1, 0, 0.6, 0.5, 0.26);
  p.text('#a5823f', 'KÜNSTLERHAUS', c, 13.55, 0.62, 0.06, 0.05, 8.5);

  // parapet, open in the middle
  for (const [a, b] of [[0, c - 5.5], [c + 5.5, l]]) p.box(STONE, a, b, EAVE, TIPS - 0.14, -0.6, -0.1, true);
  for (const x of [-3.7, 0, 3.7]) p.balustrade(STONE, c + x - 1.6, c + x + 1.6, EAVE, TIPS - EAVE - 0.14, -0.35, 0.36, 0.3);
  for (const x of [-10.5, -6.6, -5.55, -1.85, 1.85, 5.55, 6.6, 10.5]) p.box(STONE, c + x - 0.35, c + x + 0.35, EAVE, TIPS - 0.14, -0.65, 0, true);
  p.box(STONE, 0, l, TIPS - 0.14, TIPS, -0.7, 0.08, true);
}

function exhibition(p: Part) {
  const [a, b, c, d]: Pt2[] = [[102.8, 621.4], [123.5, 628.3], [135.8, 592.2], [115, 585.3]];
  p.on(a, b, main);
  p.run([d, a, b, c], cap(HEAD, EAVE), STONE);
  for (const [u, v] of [[d, a], [b, c]] as Array<[Pt2, Pt2]>) p.on(u, v, (q, l) => {
    q.wall(WALL, 0, l, FOOT, EAVE - 0.4, [], 0);
    q.dentils(STONE, 0, l, HEAD + 1.85, HEAD + 2.1, 0, 0.6, 0.5, 0.26);
    q.box(STONE, 0, l, EAVE, TIPS, -0.6, -0.1, true);
  });
  p.on(c, d, (q, l) => q.flat(WALL, 0, l, 7, EAVE, 0));
  // returns of the front beside the lower wings
  p.on([105.1, 614.9], a, (q, l) => {
    rustic(q, l, []);
    pilaster(q, STONE, l - 0.6, 0.82, BASE, HEAD, 0, 0.3, 'ionic');
    q.box(STONE, 0, l, BASE - 0.18, BASE, 0, 0.3);
  });
  p.on(b, [125.5, 622.3], (q, l) => {
    rustic(q, l, []);
    pilaster(q, STONE, 0.6, 0.82, BASE, HEAD, 0, 0.3, 'ionic');
    q.box(STONE, 0, l, BASE - 0.18, BASE, 0, 0.3);
  });
  const eaves: V3[] = [[103.4, 621], [123.2, 627.6], [135.2, 592.7], [115.4, 586]].map(([x, z]): V3 => [x, z, EAVE + 0.05]);
  const [r0, r1]: V3[] = [[115.9, 616.17, 20.67], [122.27, 597.31, 20.67]];
  p.faces([[eaves[0], eaves[1], r0], [eaves[1], eaves[2], r1, r0], [eaves[2], eaves[3], r1], [eaves[3], eaves[0], r0, r1]], () => COPPER, EAVE - 0.4, GUTTER);
  // glazing at the foot of the front hip, rooflight on the ridge
  p.on(a, b, (q, l) => {
    const slope = (20.67 - EAVE) / 8.9;
    for (const x of bays(3.6, l - 3.6, 9)) q.quad('glass#3b464a', [x - 0.65, EAVE + 0.1 + slope * 0.9, -1.5], [x + 0.65, EAVE + 0.1 + slope * 0.9, -1.5], [x + 0.65, EAVE + 0.1 + slope * 2.7, -3.3], [x - 0.65, EAVE + 0.1 + slope * 2.7, -3.3]);
    for (const s of [-1, 1]) q.up('glass#77857f', [l / 2, 21.3, -11], [l / 2, 21.3, -18], [l / 2 + s * 2.4, 19.75, -18]);
    for (const s of [-1, 1]) q.up('glass#77857f', [l / 2, 21.3, -11], [l / 2 + s * 2.4, 19.75, -11], [l / 2 + s * 2.4, 19.75, -18]);
  });

  const west: Pt2[] = [[106.8, 591.5], [98.8, 612.8], [105.4, 615]];
  const east: Pt2[] = [[125.3, 622.1], [132.2, 624.5], [141.4, 594.4]];
  p.on(west[0], west[1], (q, l) => sideFront(q, l, 3));
  p.on(west[1], west[2], (q, l) => sideFront(q, l, 1));
  p.on(east[0], east[1], (q, l) => sideFront(q, l, 1));
  p.on(east[1], east[2], (q, l) => sideFront(q, l, 3));
  p.run(west, cap(11.3, 13.6), STONE);
  p.run(east, cap(11.3, 13.6), STONE);
  p.volume([[104.9, 614.6], [99.2, 612.5], [109.3, 583.5], [115.1, 585.4]], 7, 13.65, COPPER, WALL);
  p.volume([[126, 622], [131.9, 624], [141.2, 594.6], [135.7, 592.4]], 7, 13.65, COPPER, WALL);
  p.on(west[1], west[2], (q, l) => {
    for (let i = 0; i < 6; i++) q.box(SOCLE, 0.6, l, FOOT, DOORS - i * 0.21, 0, 1.4 + i * 0.36);
  });
  p.on(east[0], east[1], (q, l) => {
    for (let i = 0; i < 6; i++) q.box(SOCLE, 0, l - 0.6, FOOT, DOORS - i * 0.21, 0, 1.4 + i * 0.36);
  });
}

export function buildKuenstlerhaus(): Part {
  const p = new Part();
  cinema(p);
  rear(p);
  eastWing(p);
  exhibition(p);
  return p;
}
