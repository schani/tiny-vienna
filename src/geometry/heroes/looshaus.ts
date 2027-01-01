import type { BuildingRecord, Pt2 } from '../../types';
import { offset, Part, type V3, type Win } from './iconicKit';
import { shrub, volute } from './palaceKit';

/**
 * Looshaus, Michaelerplatz 3 (Adolf Loos, 1911).
 * Heights and bays from reference/streets/heroes/looshaus/shop-2.jpg and shop-3.jpg, roof from the city's LOD2.1 model
 * and the 2025 orthophoto.
 */
const MARBLE = 'marble#a2aaa6';
const PLASTER = 'plaster#f6f3e4';
const BRONZE = '#33281f';
const WOOD = '#5d3a2a';
const COPPER = 'seam#9fc4b3';
const DECK = '#ab9a80';

const TOP = 10.35;
const EAVES = 25.75;
const FLOORS = [[10.42, 12.2], [13.9, 15.7], [17.35, 19.15], [20.85, 22.65]];

/** points along a front, pushed out by d */
const along = (a: Pt2, b: Pt2, s: number, d = 0): Pt2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [a[0] + x * s - z * d, a[1] + z * s + x * d];
};

function flowers(p: Part, x: number, y: number) {
  p.box(BRONZE, x - 1.12, x + 1.12, y - 0.42, y - 0.12, 0, 0.42);
  for (let i = 0; i < 7; i++) shrub(p, '#3f6233', [x - 1.05 + i * 0.35, y - 0.03, 0.26], [0.25, 0.17, 0.25]);
  for (let i = 0; i < 9; i++) p.box(i % 3 ? '#a8433a' : '#c0605a', x - 1.12 + i * 0.26, x - 1 + i * 0.26, y + (i % 2) * 0.05, y + 0.12 + (i % 2) * 0.05, 0.2, 0.53);
}

/** plain wall with four rows of windows; `boxes` says which windows of each row carry flowers */
function upper(p: Part, len: number, xs: number[], boxes: number[][]) {
  const wins = FLOORS.flatMap(([lo, hi]) => xs.map((x): Win => ({ x, w: 1.62, lo, hi })));
  FLOORS.forEach(([lo], r) => {
    const y0 = r ? lo - 1 : TOP;
    const y1 = r < 3 ? FLOORS[r + 1][0] - 1 : 24;
    p.wall(PLASTER, 0, len, y0, y1, wins.filter((w) => w.lo === lo), 0, 0.3);
  });
  wins.forEach((w, i) => {
    p.pane(w, -0.28, WOOD, 3, 0, 0.1);
    if ((i * 7) % 5 === 1) p.box('#4b4038', w.x - 0.8, w.x + 0.8, w.hi - 0.9, w.hi, -0.26, -0.2);
  });
  FLOORS.forEach(([lo], r) => boxes[r].forEach((i) => flowers(p, xs[i], lo)));
}

/** window of small panes, folded out in three planes */
function gridBay(p: Part, x: number, w: number, y0: number, y1: number, back: number, out: number) {
  const h = w / 2;
  const c = h * 0.5;
  const plan: Pt2[] = [[x - h, back], [x - c, back + out], [x + c, back + out], [x + h, back]];
  for (let i = 0; i < 3; i++)
    p.on(plan[i], plan[i + 1], (q, l) => q.pane({ x: l / 2, w: l, lo: y0, hi: y1 }, 0, BRONZE, Math.max(2, Math.round(l / 0.24)), Math.round((y1 - y0) / 0.27), 0.05, '#4b5a5c'));
  p.box(BRONZE, x - h, x + h, y0 - 0.02, y0 + 0.1, back, back + 0.06);
}

/** opening in the marble with a folded window between two slim columns */
function mezzanine(p: Part, x: number, w: number, y0: number, y1: number, columns: boolean) {
  gridBay(p, x, columns ? w * 0.6 : w, y0, y1, -0.75, 0.55);
  p.box(BRONZE, x - w / 2, x + w / 2, y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.36 + 0.24, -0.75, -0.5);
  p.flat('#221d19', x - w / 2, x + w / 2, y0, y1, -0.76);
  if (columns) for (const s of [-1, 1]) p.column(MARBLE, x + s * (w / 2 - 0.36), -0.36, y0, y1, 0.27, 9, 0.3);
}

function shield(p: Part, x: number, y: number, h: number, z = 0) {
  p.prism(BRONZE, [[x, y - h / 2], [x + h * 0.36, y - h * 0.2], [x + h * 0.4, y + h * 0.3], [x, y + h * 0.42], [x - h * 0.4, y + h * 0.3], [x - h * 0.36, y - h * 0.2]], z, z + 0.12);
  for (const s of [-1, 1] as const) volute(p, BRONZE, x + s * h * 0.17, y + h * 0.46, z, h * 0.13, s, 0.13, 1.5);
}

function lamp(p: Part, x: number, s: number) {
  p.lathe(BRONZE, [[0.42, 7.35], [0.42, 8.05]], x, -0.3, 12, -0.9, 0.9);
  // curved arm, bell of bronze round a glass bowl
  const o = Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * Math.PI * 0.92; return [x + s * (0.2 + 0.16 * (1 - Math.cos(a)) / 2), 7.75 + Math.sin(a) * 0.62, 0.08 + (1 - Math.cos(a)) * 0.47]; });
  p.curve(() => { for (let i = 0; i < 8; i++) p.limb(BRONZE, o[i], o[i + 1], 0.09 - i * 0.005, 0.085 - i * 0.005, 8); });
  const [c, z] = [x + s * 0.36, 1];
  p.lathe(BRONZE, [[0.04, 7.95], [0.1, 7.9], [0.11, 7.82], [0.07, 7.8], [0.07, 7.62], [0.24, 7.56], [0.27, 7.5], [0.26, 7.45], [0.22, 7.45]], c, z, 14);
  p.lathe('glow#f0e2cf', [[0, 7.2], [0.1, 7.22], [0.19, 7.3], [0.23, 7.42], [0.23, 7.46]], c, z, 14);
}

/** entrance hall behind four monolithic columns */
function portico(p: Part, len: number) {
  const c = len / 2;
  const half = 6.95;
  const back = -3.2;
  const cols = [-5.33, -1.8, 1.8, 5.33].map((x) => c + x);
  p.box(MARBLE, 0, c - half, 0.9, 8.75, -0.9, 0);
  p.box(MARBLE, c + half, len, 0.9, 8.75, -0.9, 0);
  p.box('#4b514d', -0.04, c - half + 0.04, 0.2, 0.9, -0.9, 0.05);
  p.box('#4b514d', c + half - 0.04, len + 0.04, 0.2, 0.9, -0.9, 0.05);
  p.box(MARBLE, 0, len, 8.75, 9.9, -0.9, 0);
  // hall: floor, side walls, glazed back with the door in the middle
  p.box('#6d706b', c - half, c + half, 0.2, 0.42, back, 0.1);
  p.flat('#2a2420', c - half, c + half, 0.4, 6.2, back);
  for (const s of [-1, 1]) {
    p.box('#3a3029', c + s * half - (s < 0 ? 0.1 : 0), c + s * half + (s < 0 ? 0 : 0.1), 0.4, 6.2, back, -0.9);
    p.pane({ x: c + s * 4.4, w: 4.6, lo: 1.5, hi: 4 }, back + 0.05, BRONZE, 4, 1, 0.09);
    p.box('#6b4430', c + s * 4.4 - 2.3, c + s * 4.4 + 2.3, 0.42, 1.5, back, back + 0.12);
  }
  p.pane({ x: c, w: 2.6, lo: 0.42, hi: 3.7 }, back + 0.06, BRONZE, 4, 1, 0.12);
  p.pane({ x: c, w: 13.6, lo: 4.1, hi: 6 }, back + 0.05, BRONZE, 44, 7, 0.05);
  p.quad('#4a443d', [c - half, 6.2, back], [c + half, 6.2, back], [c + half, 6.2, 0], [c - half, 6.2, 0]);
  for (const x of cols) {
    p.box('#4b514d', x - 0.56, x + 0.56, 0.2, 0.5, -0.98, 0.12, true);
    p.lathe(MARBLE, [[0.52, 0.5], [0.52, 0.66], [0.44, 0.78], [0.43, 3], [0.37, 5.7], [0.43, 5.76], [0.4, 5.86], [0.52, 5.98]], x, -0.43, 14);
    p.box(MARBLE, x - 0.55, x + 0.55, 5.98, 6.08, -0.98, 0.1, true);
    p.box(MARBLE, x - 0.4, x + 0.4, 6.5, 8.75, -0.6, 0);
    shield(p, x, 7.65, 0.72);
  }
  // iron beam, folded windows of small panes above it
  p.box('metal#2d2c2a', c - 7.5, c + 7.5, 6.08, 6.42, -0.9, 0.3);
  p.box('metal#3b3a37', c - 7.56, c + 7.56, 6.42, 6.52, -0.9, 0.38);
  p.flat('#221d19', c - half, c + half, 6.5, 8.75, -0.88);
  for (const x of [-3.56, 0, 3.56]) gridBay(p, c + x, 2.72, 6.55, 8.7, -0.85, 0.6);
  for (const s of [-1, 1]) p.pane({ x: c + s * 6.34, w: 1.2, lo: 6.55, hi: 8.7 }, -0.4, BRONZE, 5, 8, 0.05, '#4b5a5c');
  for (const s of [-1, 1]) {
    shield(p, c + s * 7.8, 4.6, 0.95);
    lamp(p, c + s * 7.95, -s * 0.2);
  }
  // lettering over the bank's floors
  p.text('metal#c9a445', 'RAIFFEISENBANK', c, 16.1, 0.72, 0, 0.06, 8.4);
  p.text('metal#c9a445', 'WIEN', c, 12.65, 0.72, 0, 0.06, 8.4);
}

export function buildLooshaus(b: BuildingRecord): Part {
  const p = new Part();
  const r = b.outer;
  const [north, corner, east, kohl] = [r[0], r[1], r[2], r[5]];

  // Michaelerplatz
  p.on(corner, east, (q, len) => {
    portico(q, len);
    const c = len / 2;
    upper(q, len, [-6.4, -3.2, 0, 3.2, 6.4].map((x) => c + x), [[], [0, 1, 2, 3, 4], [0, 2, 4], [0, 4]]);
  });

  // Kohlmarkt
  p.on(east, kohl, (q, len) => {
    const holes: Win[] = [{ x: 3.4, w: 3.7, lo: 4.7, hi: 8.6 }, { x: 8.7, w: 3.7, lo: 4.7, hi: 8.6 }];
    q.wall(MARBLE, 0, len, 4.2, 9.9, holes, 0, 0.78);
    holes.forEach((h) => mezzanine(q, h.x, h.w, h.lo, h.hi, true));
    for (const x of [1, 6.05, 11.3]) shield(q, x, 6.6, 0.8);
    const shops: Win[] = holes.map((h) => ({ ...h, w: 4.1, lo: 0.7, hi: 3.5 }));
    q.wall(MARBLE, 0, len, 0.2, 4.2, shops, 0, 0.3);
    shops.forEach((w) => q.pane(w, -0.28, BRONZE, 3, 1, 0.1));
    upper(q, len, [2.6, 6, 9.4], [[], [0, 1, 2], [], []]);
  });

  // Herrengasse: corner block, set-back middle with the pillared window band, end block; s counts from the corner
  const L = Math.hypot(corner[0] - north[0], corner[1] - north[1]);
  const at = (s: number, d = 0) => along(north, corner, L - s, d);
  const back = -0.22;
  p.on(at(12.4), at(0), (q, len) => {
    const holes: Win[] = [3.1, 8.6].map((s) => ({ x: len - s, w: 3.8, lo: 4.7, hi: 8.6 }));
    q.wall(MARBLE, 0, len, 4.2, 9.9, holes, 0, 0.78);
    holes.forEach((h) => mezzanine(q, h.x, h.w, h.lo, h.hi, true));
    for (const s of [0.6, 5.85, 11.4]) shield(q, len - s, 6.6, 0.85);
    const shops: Win[] = [3.3, 9].map((s) => ({ x: len - s, w: 4.1, lo: 0.7, hi: 3.4 }));
    q.wall(MARBLE, 0, len, 0.2, 4.2, shops, 0, 0.3);
    shops.forEach((w) => q.pane(w, -0.28, BRONZE, 3, 1, 0.1));
    q.box('#4b514d', 0, len, 0.2, 0.68, 0, 0.05);
    upper(q, len, [8.8, 5.6, 2.45].map((s) => len - s), [[], [0, 1, 2], [], []]);
  });
  p.on(at(27.2, back), at(12.4, back), (q, len) => {
    const xs = [24.7, 21.1, 17.5, 13.9].map((s) => 27.2 - s);
    const holes = xs.map((x): Win => ({ x, w: 2.3, lo: 5, hi: 8.6 }));
    q.wall(MARBLE, 0, len, 5, 9.9, holes, 0, 0.78);
    holes.forEach((h) => mezzanine(q, h.x, h.w, h.lo, h.hi, false));
    q.box('metal#1f1f1e', 0, len, 3.9, 5, -0.3, 0.1);
    q.wall('#2b2826', 0, len, 0.2, 3.9, xs.map((x): Win => ({ x, w: 3.2, lo: 0.5, hi: 3.8 })), 0, 0.3);
    xs.forEach((x) => q.pane({ x, w: 3.2, lo: 0.5, hi: 3.8 }, -0.28, BRONZE, 3, 1, 0.1));
    upper(q, len, xs.map((x) => x + 0.35), [[], [0, 1, 2, 3], [], []]);
  });
  p.on(north, at(27.2), (q, len) => {
    const x = len - 3.55;
    const hole: Win = { x, w: 3.7, lo: 4.7, hi: 8.6 };
    q.wall(MARBLE, 0, len, 4.2, 9.9, [hole], 0, 0.78);
    mezzanine(q, x, hole.w, hole.lo, hole.hi, true);
    for (const s of [0.75, len - 0.75]) shield(q, s, 6.4, 0.8);
    const shop: Win = { x, w: 4.6, lo: 0.5, hi: 3.7 };
    q.wall(MARBLE, 0, len, 0.2, 4.2, [shop], 0, 0.3);
    q.pane(shop, -0.28, BRONZE, 3, 1, 0.1);
    upper(q, len, [x], [[], [0], [], []]);
  });
  for (const s of [12.4, 27.2]) p.on(at(s, s < 20 ? back : 0), at(s, s < 20 ? 0 : back), (q, len) => {
    q.flat(MARBLE, 0, len, 0.2, TOP, 0);
    q.flat(PLASTER, 0, len, TOP, 24, 0);
  });

  // cornices follow the set-back
  const street = [north, at(27.2), at(27.2, back), at(12.4, back), at(12.4), corner, east, kohl];
  p.run(street, [[0, 9.8], [0.1, 9.86], [0.14, 10], [0.4, 10.12], [0.44, 10.3], [0, 10.4]], 'marble#8f968f');
  p.run(street, [[0, 23.3], [0.1, 23.36], [0.1, 24.1], [0.22, 24.2], [0.26, 24.6], [0.7, 25.05], [0.8, 25.25], [0.8, 25.5], [0.9, 25.55], [0.9, EAVES], [0.05, 26.1]],
    [...Array(8).fill('#eae5d6'), 'metal#59534b', 'metal#7e8a82']);

  // copper slope behind a gutter, terrace behind its coping
  const plan: Pt2[] = [north, corner, east, kohl];
  p.run(plan, [[0.05, 26.1], [-2.65, 29.95], [-2.95, 29.95], [-2.95, 28.4]], [COPPER, '#a7c2b5', '#cfcabd']);
  p.on(corner, east, (q, len) => q.quad('metal#6a675f', [len / 2 - 1.1, 26.12, 0.02], [len / 2 + 0.8, 26.12, 0.02], [len / 2 + 0.8, 29.99, -2.67], [len / 2 - 1.1, 29.99, -2.67]));
  const inner = offset(plan, -2.8, false);
  p.volume([...inner, r[7], r[8], r[14], r[15], r[18], r[21]], 27, 28.4, DECK, '#d8d2c2');
  p.volume([r[15], r[16], r[17], r[18]], 0.2, 27.6, '#7d8279', '#ddd8c9');
  p.volume([[-237.2, -250.6], [-247.9, -253], [-256.9, -280.4], [-260.7, -279.5], [-250.5, -248.3], [-235.8, -245.3], [-228.4, -253.3], [-231.1, -255.9]], 28.4, 29.1, DECK, '#cfcabd');
  p.volume([[-251.1, -268.6], [-249.8, -264.6], [-248.1, -265.2], [-248.8, -267.4], [-247.1, -267.9], [-247.7, -269.7], [-248.9, -269.3]], 0.2, 31, '#e6e3da', '#d9d5c9');

  // glazed strips where the terrace steps down
  p.on([-256.6, -280.2], [-247.9, -253], (q, len) => {
    for (let i = 0; i < 24; i++) q.quad(i % 3 ? 'warm#a9c4cc' : '#e4e6e2', [(i * len) / 24 + 0.05, 29.15, 0.05], [((i + 1) * len) / 24 - 0.05, 29.15, 0.05], [((i + 1) * len) / 24 - 0.05, 29.5, -0.95], [(i * len) / 24 + 0.05, 29.5, -0.95]);
  });
  p.on([-247.9, -253], [-237.2, -250.6], (q, len) => {
    for (let i = 0; i < 9; i++) q.quad('warm#51677a', [(i * len) / 9 + 0.05, 29.15, 0.1], [((i + 1) * len) / 9 - 0.05, 29.15, 0.1], [((i + 1) * len) / 9 - 0.05, 29.5, -1], [(i * len) / 9 + 0.05, 29.5, -1]);
  });
  const ry = Math.atan2(north[1] - corner[1], corner[0] - north[0]);
  p.plant(-252.3, -273, 28.4, 6.4, 3.1, ry, 4, 2);
  p.plant(-240.2, -257.6, 28.4, 6, 2.7, -0.2, 5, 2);
  for (const [x, z] of [[-245.7, -255.4], [-241.6, -254.6], [-237.5, -253.7]]) p.parasol(x, z, 28.4, 3.1, 2.6, -0.2, '#eceae4');
  p.parasol(-250.1, -252.3, 29.1, 2, 1.4, -0.2, '#eceae4');
  for (const [x, z] of [[-258.5, -278.3], [-256.2, -271.4], [-253.6, -263.3], [-250.6, -255.5], [-246.3, -249.5], [-236.6, -247.7]])
    for (const [dx, dz, s, y] of [[0, 0, 0.55, 0.75], [0.85, 0, 0.24, 0.45], [-0.85, 0, 0.24, 0.45], [0, 0.85, 0.24, 0.45], [0, -0.85, 0.24, 0.45]])
      p.box('#e4e2da', x + dx - s, x + dx + s, 29.1, 29.1 + y, z + dz - s, z + dz + s, true);

  // courtyard and party walls
  const rear: Pt2[] = [r[5], r[7], r[8], r[11], r[14], r[15]];
  for (let i = 0; i + 1 < rear.length; i++) p.on(rear[i], rear[i + 1], (q, len) => courtWall(q, len, 0.2, 28.4, 3.47));
  p.on(r[18], north, (q, len) => q.flat('#d9d4c6', 0, len, 0.2, 28.4, 0));
  return p;
}

/** plain rendered wall with rows of small windows */
export function courtWall(p: Part, len: number, y0: number, y1: number, storey: number, m = '#ddd8c9', first = 1.2, bay = 3.2) {
  p.flat(m, 0, len, y0, y1, 0);
  const n = Math.floor((len - 0.8) / bay);
  for (let y = y0 + first; y + 1.9 < y1; y += storey)
    for (let i = 0; i < n; i++) p.pane({ x: len / 2 + (i - (n - 1) / 2) * bay, w: 1.2, lo: y, hi: y + 1.8 }, 0.03, '#e9e6dc', 2, 0, 0.1);
}
