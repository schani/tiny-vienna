import type { BuildingRecord, Pt2 } from '../../types';
import { offset, Part, type Win } from './iconicKit';
import { plainRows, roof, signs } from './palaceKit';
import { ZACHERL } from './palaceRoofs';

/**
 * Zacherlhaus, Brandstätte 6 (Jože Plečnik 1905).
 * Upper floors, corner, drum, atlantes and archangel from Commons "Brandstätte 6 Vienna Oct. 2006",
 * "Wildpretmarkt 2-4 Ansicht 1", "Erzengel Michael, Wien 1., Brandstätte Nr.6, Zacherlhaus" and
 * "Zacherlhaus wanzenburg atlant franz metzner"; shop floor and Wildpretmarkt side from the photographs at archiweb.cz (viewed, not stored);
 * roof from the city's LOD2.1 model and the 2025 orthophoto.
 */
const DECK = '#a5a294';
const COPPER = 'metal#7fb59a';
const YARD = '#d5cdbd';
const WHITE = '#efece4';
const TIN = 'seam#7c8386';

/** the orthophoto's grid: twenty pixels a metre from (100, -448) */
const px = (u: number, v: number): Pt2 => [100 + u / 20, -448 + v / 20];

function roofs(p: Part, b: BuildingRecord, ry: number) {
  roof(p, ZACHERL, 26, (f) => (f[0][2] > 33 ? TIN : undefined), DECK, YARD, [b.outer]);
  const light = (u: number, v: number, w: number, y = 27.9) => {
    const [x, z] = px(u, v);
    const q = new Part();
    q.box('#d9dcd8', -w / 2, w / 2, 0, 0.3, -w / 2, w / 2, true);
    q.box('sky#c6d3d6', -w / 2 + 0.1, w / 2 - 0.1, 0.3, 0.42, -w / 2 + 0.1, w / 2 - 0.1, true);
    p.add(q, x, y, z, ry);
  };
  for (const [u, v] of [[155, 410], [185, 467], [225, 495], [268, 525], [309, 553], [350, 581], [392, 610], [434, 640], [475, 669], [514, 697], [557, 726], [597, 754]]) light(u, v, 1.2);
  for (const [u, v] of [[280, 180], [269, 201], [245, 270], [233, 295], [222, 317], [210, 338], [198, 358]]) light(u, v, 0.8);

  // round terrace over the corner with a hut on its back half
  const [cx, cz] = px(738, 780);
  // copper drum: ribs, a window between every two of them, a curved hood above
  p.lathe(COPPER, [[4.75, 26.7], [4.78, 28.5], [4.62, 29.2], [4.35, 29.7], [4.2, 29.75], [4.1, 29.7], [4.1, 28.4]], cx, cz, 28);
  for (let i = 0; i < 28; i++) {
    const at = (k: number, d: number, y: number): [number, number, number] => {
      const a = ((i + k) / 28) * Math.PI * 2;
      return [cx + Math.sin(a) * d, y, cz + Math.cos(a) * d];
    };
    p.limb('metal#8fc6a9', at(0, 4.82, 26.9), at(0, 4.84, 28.5), 0.09, 0.09, 4);
    p.limb('metal#8fc6a9', at(0, 4.84, 28.5), at(0, 4.35, 29.8), 0.08, 0.07, 3);
    p.quad('glass#5a666b', at(0.2, 4.8, 27.1), at(0.8, 4.8, 27.1), at(0.8, 4.81, 28), at(0.2, 4.81, 28));
    p.quad('#3a3836', at(0.14, 4.83, 28), at(0.86, 4.83, 28), at(0.86, 4.84, 28.14), at(0.14, 4.84, 28.14));
  }
  p.lathe('#6f6c67', [[4.1, 28.4], [0, 28.4]], cx, cz, 28);
  const [hx, hz] = px(735, 697);
  const hut = new Part();
  hut.box('#8e9294', -2.6, 2.6, 0, 3.1, -2.2, 2.2, true);
  hut.box(TIN, -2.8, 2.8, 3.1, 3.3, -2.4, 2.4, true);
  hut.box('sky#c6d3d6', -0.9, 0.9, 3.3, 3.55, -0.9, 0.9, true);
  hut.pane({ x: 0, w: 3.6, lo: 0.1, hi: 2.5 }, 2.22, '#5f6466', 4, 0, 0.08);
  p.add(hut, hx, 27.9, hz, ry);

  // rows of flue pipes, cooling units
  for (const [u, v, n, side] of [[350, 250, 7, 1], [285, 338, 5, 1], [243, 402, 4, 1], [318, 470, 6, 0], [418, 540, 5, 0], [484, 584, 5, 0], [562, 634, 3, 0], [632, 680, 5, 0]]) {
    const [x, z] = px(u, v);
    const q = new Part();
    for (let i = 0; i < n; i++) q.limb('#77726a', [(i - (n - 1) / 2) * 0.42, 0, 0], [(i - (n - 1) / 2) * 0.42, 1.5, 0], 0.11, 0.13, 5);
    q.box('#b3ab9b', -n * 0.23, n * 0.23, 0, 0.7, -0.28, 0.28, true);
    p.add(q, x, 27.9, z, side ? ry + Math.PI / 2 : ry);
  }
  p.plant(...px(495, 510), 27.9, 2, 1.4, ry, 2, 1);
  p.plant(...px(425, 527), 27.9, 1.8, 1.1, ry, 2, 1, 1);
}

const GRANITE = ['granite#8d8781', 'granite#847e79', 'granite#968f87', 'granite#8a827c'];
const DARK = '#312c2d';
const BRONZE = 'metal#625852';
const GLAZE = '#4a3f3c';
const STRIP = '#75706b';
const FRAME = '#eeece6';
const PANE = '#454c52';

/** office floors: sill heights; windows 2.4 high */
const SILLS = [9, 12.95, 16.85];
const HIGH = 2.4;
const BASE = 7.7;
const ATTIC = 21.9;
const PIER = '#1d1c1e';

/** window axis and its width: two metres in three parts, or one narrow light */
type Col = [number, number];

function office(p: Part, x: number, w: number, lo: number, bow: boolean) {
  const hi = lo + HIGH;
  const half = w / 2;
  if (w < 1.2) p.pane({ x, w, lo, hi }, -0.1, FRAME, 1, 2, 0.1, PANE);
  else if (!bow) {
    p.pane({ x, w, lo, hi }, -0.1, FRAME, 1, 2, 0.1, PANE);
    for (const s of [-1, 1]) p.box(FRAME, x + s * 0.2 - 0.05, x + s * 0.2 + 0.05, lo, hi, -0.1, -0.04);
  } else {
    // the lowest floor bows out in three facets
    const o: Pt2[] = [[-half, 0], [-0.24, 0.28], [0.24, 0.28], [half, 0]];
    for (let i = 0; i < 3; i++) {
      const [[a, c], [b, d]] = [o[i], o[i + 1]];
      p.quad(`glass${PANE}`, [x + a, lo, c], [x + b, lo, d], [x + b, hi, d], [x + a, hi, c]);
      for (const [y0, y1] of [[lo, lo + 0.1], [lo + 1.35, lo + 1.45], [hi - 0.1, hi]]) p.quad(FRAME, [x + a, y0, c + 0.03], [x + b, y0, d + 0.03], [x + b, y1, d + 0.03], [x + a, y1, c + 0.03]);
      p.box(FRAME, x + a - 0.05, x + a + 0.05, lo, hi, c - 0.04, c + 0.05);
    }
    for (const y of [lo, hi]) {
      const [a, b, c, d] = o.map(([u, v]): [number, number, number] => [x + u, y, v]);
      p.quad(FRAME, a, b, c, d);
      p.quad(FRAME, d, c, b, a);
    }
  }
  for (const s of [-1, 1]) p.box(FRAME, x + s * (half + 0.03) - 0.05, x + s * (half + 0.03) + 0.05, lo - 0.05, hi + 0.05, -0.1, 0.04);
  for (const y of [lo - 0.05, hi - 0.05]) p.box(FRAME, x - half - 0.08, x + half + 0.08, y, y + 0.1, -0.1, 0.04);
}

/** shop glass between black piers, a projecting fascia, and the low mezzanine windows under a fringed ledge */
function base(p: Part, len: number, posts: number[], bands: Pt2[]) {
  p.flat('#1a1b1d', 0, len, 0.2, 4.6, -0.6);
  posts.slice(1).forEach((b, i) => {
    const a = posts[i];
    p.pane({ x: (a + b) / 2, w: b - a - 0.4, lo: 0.6, hi: 4.35 }, -0.25, '#2b2a2c', Math.max(1, Math.round((b - a) / 1.7)), 0, 0.06, '#4d5254');
    p.box(PIER, a, b, 0.2, 0.6, -0.3, -0.12);
  });
  for (const x of posts) p.box(PIER, Math.max(0, x - 0.22), Math.min(len, x + 0.22), 0.2, 4.4, -0.3, 0.02);
  p.box(PIER, 0, len, 4.35, 4.85, -0.3, 0.12);
  p.box(DARK, 0, len, 4.85, 5.02, -0.3, 0.42);
  const wins = bands.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: 5.35, hi: 6.9 }));
  p.wall(GRANITE[1], 0, len, 5.02, BASE, wins, 0, 0.2);
  for (const w of wins) {
    p.pane(w, -0.18, STRIP, Math.max(1, Math.round(w.w / 0.62)), 1, 0.06, '#5d625f');
    p.box(DARK, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, 6.9, 7.05, 0, 0.2);
    for (let i = 0, n = Math.round(w.w / 0.3); i < n; i++) p.box(DARK, w.x - w.w / 2 + ((i + 0.2) * w.w) / n, w.x - w.w / 2 + ((i + 0.8) * w.w) / n, 6.75, 6.9, 0.02, 0.18);
    if (w.w > 2) for (const s of [-1, 1]) {
      // a pair of small bronze beasts
      p.limb(BRONZE, [w.x + s * 0.18, 7.1, 0.08], [w.x + s * 0.2, 7.45, 0.12], 0.1, 0.08, 4);
      p.ball(BRONZE, [w.x + s * 0.24, 7.52, 0.16], 0.1, 4);
    }
  }
}

/** copper bracket under the archangel */
function bracket(p: Part, x: number) {
  p.box('metal#4c5f55', x - 0.3, x + 0.3, 5.1, 7.4, 0, 0.24);
  for (const d of [-0.18, 0, 0.18]) p.box('metal#6fa588', x + d - 0.04, x + d + 0.04, 5.15, 7.2, 0.24, 0.28);
  p.lathe('metal#4c5f55', [[0.1, 7.2], [0.2, 7.4], [0.24, 7.7], [0.18, 8.1], [0, 8.2]], x, 0.3, 16);
}

/** blocks over a giant's head */
function abacus(p: Part, x: number) {
  const y = ATTIC + 0.15;
  p.box(DARK, x - 0.24, x + 0.24, y + 2.58, y + 2.8, 0, 0.66);
  p.box(DARK, x - 0.66, x + 0.66, y + 2.8, y + 3.05, 0, 0.74);
}

/** polished slabs held by thin rods; `cols` are the window axes, `rods` where the rods run, `men` where the giants of sculpture/works/palace-zacherl.ts stand */
function skin(p: Part, len: number, cols: Col[], rods: number[], men: number[], lights: number[]) {
  const wins = SILLS.flatMap((lo) => cols.map(([x, w]): Win => ({ x, w, lo, hi: lo + HIGH })));
  SILLS.forEach((lo, r) => p.wall(GRANITE[0], 0, len, r ? lo - 0.7 : BASE, r < 2 ? SILLS[r + 1] - 0.7 : ATTIC, wins, 0, 0.12));
  const n = Math.max(1, Math.round(len / 1.25));
  const step = (ATTIC - BASE) / 11;
  for (let y = 0; y < 11; y++) for (let i = 0; i < n; i++) {
    const [a, b] = [(i * len) / n, ((i + 1) * len) / n];
    const [c, d] = [BASE + y * step, BASE + (y + 1) * step];
    const k = Math.floor(Math.abs(Math.sin(i * 12.9 + y * 78.2) * 43758)) % 4;
    if (k && !wins.some((w) => w.x + w.w / 2 > a && w.x - w.w / 2 < b && w.hi > c && w.lo < d)) p.flat(GRANITE[k], a, b, c, d, 0.012);
  }
  for (const x of rods) {
    let y = BASE;
    for (const lo of SILLS) {
      if (!cols.some(([v, w]) => Math.abs(v - x) < w / 2 + 0.02)) continue;
      p.box(STRIP, x - 0.035, x + 0.035, y, lo, 0, 0.07);
      y = lo + HIGH;
    }
    p.box(STRIP, x - 0.035, x + 0.035, y, ATTIC, 0, 0.07);
  }
  for (const w of wins) office(p, w.x, w.w, w.lo, w.lo === SILLS[0] && w.w > 1.5);

  const small = lights.map((x): Win => ({ x, w: 1.5, lo: ATTIC + 0.25, hi: ATTIC + 2.45 }));
  p.wall(DARK, 0, len, ATTIC, 25, small, -0.15, 0.2);
  p.box('#c9c5bd', 0, len, ATTIC - 0.06, ATTIC + 0.06, -0.1, 0.08);
  small.forEach((w) => {
    p.pane(w, -0.3, FRAME, 2, 0, 0.09, PANE);
    p.box(FRAME, w.x - 0.75, w.x + 0.75, w.hi - 0.85, w.hi - 0.75, -0.3, -0.24);
    p.arc(FRAME, w.x, w.hi - 1.42, 1.32, 1.42, -0.3, -0.24, 1.02, Math.PI - 1.02, 6);
    for (const s of [-1, 1]) p.prism(DARK, s < 0 ? [[w.x - 0.76, w.hi + 0.02], [w.x - 0.76, w.hi - 0.24], [w.x - 0.12, w.hi + 0.02]] : [[w.x + 0.76, w.hi - 0.24], [w.x + 0.76, w.hi + 0.02], [w.x + 0.12, w.hi + 0.02]], -0.25, -0.14);
  });
  men.forEach((x) => abacus(p, x));
}

/** points on a smooth line through the corner */
function curve(pts: Pt2[], n: number): Pt2[] {
  const out: Pt2[] = [];
  for (let i = 1; i + 2 < pts.length; i++) for (let k = 0; k < n; k++) {
    const t = k / n;
    out.push([0, 1].map((j) => {
      const [a, b, c, d] = [pts[i - 1][j], pts[i][j], pts[i + 1][j], pts[i + 2][j]];
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
    }) as Pt2);
  }
  return [...out, pts[pts.length - 2]];
}

/** the line cut into facets with the given shares of its length */
function facets(line: Pt2[], shares: number[]): Pt2[] {
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const sum = shares.reduce((a, b) => a + b);
  let s = 0;
  return [0, ...shares].map((d): Pt2 => {
    s += (d / sum) * at[at.length - 1];
    const i = Math.min(line.length - 2, Math.max(0, at.findIndex((v) => v > s + 1e-6) - 1 + (s >= at[at.length - 1] - 1e-6 ? line.length : 0)));
    const k = (s - at[i]) / (at[i + 1] - at[i]);
    return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k];
  });
}

export function buildZacherl(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const ry = Math.atan2(-(o[2][1] - o[0][1]), o[2][0] - o[0][0]);
  const bend = facets(curve([o[1], o[2], o[3], o[4], o[5], o[6]], 6), [1.5, 1.25, 2.4, 1.25, 1.5]);

  const straight = (q: Part, len: number, n: number) => {
    const bay = len / n;
    const xs = Array.from({ length: n }, (_, i) => (i + 0.5) * bay);
    const rods = xs.flatMap((x) => [-0.2, 0.2, -1.2, 1.2, -1.65, 1.65, -2.2, 2.2].map((d) => x + d)).filter((x) => x > 0.05 && x < len - 0.05);
    const half = Array.from({ length: n * 2 }, (_, i) => ((i + 0.5) * bay) / 2);
    skin(q, len, xs.map((x): Col => [x, 2]), rods, half.map((x) => x + bay / 4).slice(0, -1), half);
    base(q, len, [0.22, ...xs.slice(1).map((x) => x - bay / 2), len - 0.22], xs.map((x): Pt2 => [x - bay / 2 + 0.75, x + bay / 2 - 0.75]));
  };
  p.on(o[0], o[2], (q, len) => {
    straight(q, len, 7);
    bracket(q, (len * 6) / 7);
  });
  // Wildpretmarkt: a row of five lights between two single windows, an open gallery above it
  p.on(o[24], o[0], (q, len) => {
    const c = len / 2;
    const cols: Col[] = [[3.6, 2], ...[-2, -1, 0, 1, 2].map((i): Col => [c + i * 1.12, 0.85]), [len - 3.6, 2]];
    const rods = cols.flatMap(([x, w]) => (w > 1 ? [-1.65, -1.2, -0.2, 0.2, 1.2, 1.65].map((d) => x + d) : [x - 0.56, x + 0.56]));
    skin(q, len, cols, [0.5, 1, ...rods, len - 1, len - 0.5], [2.4, 5.1, len - 5.1, len - 2.4], [1.2, 3.75, len - 3.75, len - 1.2]);
    q.box('#1b191a', 5.7, len - 5.7, ATTIC + 0.9, ATTIC + 2.9, -0.13, -0.1);
    q.railing(DARK, 5.7, len - 5.7, ATTIC, 0.95, -0.05, 0.3, 0.05);
    base(q, len, [0.22, 5.4, 10.8, 16.2, len - 0.22], [[1.2, 5.2], [7.9, 13.7], [len - 5.2, len - 1.2]]);
  });
  // rounded corner: a wide window between two narrow ones on every floor
  bend.slice(1).forEach((v, i) => p.on(bend[i], v, (q, len) => {
    const side = i % 2 === 1;
    const c = len / 2;
    skin(q, len, side ? [[c, 0.8]] : i === 2 ? [[c, 2]] : [], i === 2 ? [0.03, c - 0.2, c + 0.2] : [0.03, c], side ? [c] : [], side ? [] : [c]);
    base(q, len, [0, len], i === 0 || i === 4 ? [] : [[0.12, len - 0.12]]);
  }));
  p.on(o[5], o[6], (q, len) => straight(q, len, 1));
  const names: Array<[number, number, string, string]> = [[0, 0.78, 'HYPO VORARLBERG', 'glow#dfe6ee'], [1, 0.6, 'REPLAY', 'glow#d8433a'], [24, 0.3, 'PAUL MITCHELL', 'glow#e4a0b4']];
  for (const [u, v] of [[o[0], o[2]], [o[24], o[0]]]) signs(p, u, v, o, names, 3.75, 0.42, 0.03);

  // glazed cornice in shingled rows, copper terrace rail behind it
  const line = [o[24], o[0], ...bend, o[6]];
  p.run(line, [[-0.15, 24.95], [0.7, 25.05], [0.75, 25.5], [1.1, 25.8], [1.05, 26.1], [0.85, 26.15], [0.8, 26.45], [0.5, 26.5], [0.4, 26.85], [-0.9, 26.95]], [DARK, DARK, GLAZE, GLAZE, DARK, GLAZE, DARK, GLAZE, GLAZE]);
  line.slice(1).forEach((v, i) => p.on(line[i], v, (q, len) => {
    const n = Math.max(1, Math.round(len / 1.05));
    for (let k = 0; k < n; k++) for (const [y, z, a] of [[25.52, 1.08, 0.5], [25.72, 1.16, 0.25], [25.92, 1.2, 0]]) q.box(GLAZE, ((k + a) * len) / n, ((k + 0.96) * len) / n, y, y + 0.14, 0.7, z);
  }));
  const rail = offset(line, -0.75, false);
  p.run(rail, [[0, 26.8], [0, 28.1], [0.12, 28.15], [0.12, 28.3], [-0.12, 28.3], [-0.12, 26.8]], [DARK, COPPER, COPPER, COPPER, DARK]);
  rail.slice(1).forEach((v, i) => p.on(rail[i], v, (q, len) => {
    const n = Math.max(1, Math.round(len / 1.25));
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) * len) / n;
      q.box(COPPER, x - 0.05, x + 0.05, 26.9, 28.55, 0, 0.12);
      if (len / n > 0.9) q.box(COPPER, x + 0.25, x + len / n - 0.25, 27.2, 27.85, 0, 0.05);
    }
  }));

  for (let i = 6; i < 24; i++) p.on(o[i], o[i + 1], (q, len) =>
    plainRows(q, len, { wall: YARD, sash: WHITE, rows: [[1.2, 3.4, 1.3], [5.2, 7.4, 1.2], [9, 11.2, 1.2], [12.8, 15, 1.2], [16.6, 18.8, 1.2], [20.4, 22.6, 1.2], [23.9, 25.6, 1.2]], top: i > 8 && i < 20 ? 31 : 27.4, bay: 3 }));
  roofs(p, b, ry);
  return p;
}
