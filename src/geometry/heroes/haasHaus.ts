import type { Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { shrub } from './palaceKit';

/**
 * Haas-Haus, Stock-im-Eisen-Platz 4 (Hans Hollein, 1990).
 * Fronts from the photos in reference/streets/heroes/haas-haus, roof levels from the city's LOD2.1 model and the 2025 orthophoto.
 */
const STONE = 'lozenge#8d9c9e';
const JOINT = '#525d5f';
const SERPENTINE = 'slab#87929b';
const DARK = '#535f63';
const STEEL = 'metal#bcc4c8';
const FRAME = '#59666d';
const GRID = 'metal#cdd4d7';
const ROOF = '#8f9599';

/** curved front, left to right */
const FRONT: Pt2[] = [[91.55, -237.61], [93.88, -236.79], [95.08, -236.33], [97.66, -235.6], [100.54, -235.12], [103.8, -235], [107, -235.23], [109.71, -235.78], [112.38, -236.61], [116.79, -238.86], [120.64, -242.36], [123.26, -245.76]];
const BAY = 3.53;
const TIER = 3.95;
const BASE = 8;
const DECK = 28.4;
const TOWER: Pt2 = [130.4, -250.2];
const LOBE: Pt2 = [125.6, -249];

/** point s metres along a line of points, moved outward by d */
function walk(line: Pt2[], s: number, d = 0): Pt2 {
  for (let i = 0; ; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s > l && i + 2 < line.length) {
      s -= l;
      continue;
    }
    const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return [a[0] + x * s - z * d, a[1] + z * s + x * d];
  }
}
const LENGTH = FRONT.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - FRONT[i][0], p[1] - FRONT[i][1]), 0);
const rand = (a: number, b: number) => {
  const k = Math.sin(a * 91.7 + b * 47.3) * 9301.7;
  return k - Math.floor(k);
};

function mirror(p: Part, w: number, y0: number, rows: number, h: number, key: number, angle = 0) {
  const storey = Math.round(TIER / h);
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * h;
    // A room spans several panes. Align the lights across steps in the wall.
    const floor = Math.floor((y + 0.5 * h - BASE) / TIER);
    const lit = rand(Math.floor(key / 3), floor) < 0.42 ? 'domwarm' : 'dom';
    p.curtain(`${lit}#637481`, w, y, y + h, 0, Math.floor(rand(key, r + 7) * 64), angle, 0.78 + rand(key + 5, r) * 0.26, r % storey, storey);
    p.flat(FRAME, 0, w, y - 0.03, y + 0.03, 0.02);
  }
  p.flat(FRAME, -0.03, 0.03, y0, y0 + rows * h, 0.02);
}

const cols = Math.floor(LENGTH / BAY);

/** shop bays of the curved front between the piers, [left, right] on the wall plane */
export const haasBays: Array<[Pt2, Pt2]> = Array.from({ length: 8 }, (_, c) => [walk(FRONT, c * BAY + 0.66, -0.45), walk(FRONT, (c + 1) * BAY - 0.66, -0.45)]);

function curvedFront(p: Part) {
  // base: dark wall, paired half-round piers with a grey block on top, slit windows over the shops
  for (let i = 0; i < 28; i++) p.on(walk(FRONT, (i * LENGTH) / 28, -0.45), walk(FRONT, ((i + 1) * LENGTH) / 28, -0.45), (q, len) => {
    q.flat('#252c30', 0, len, 0.2, 3.7, 0); // backing behind the fitted ZARA displays
    q.flat('#8f979c', 0, len, 3.7, 5.2, 0.02);
    q.flat('#4b5653', 0, len, 5.2, 5.6, 0);
    q.flat(SERPENTINE, 0, len, 5.6, BASE, 0);
  });
  for (let c = 0; c <= cols; c++) p.on(walk(FRONT, c * BAY, -0.45), walk(FRONT, c * BAY + 0.1, -0.45), (q) => {
    for (const s of [-1, 1]) q.lathe(DARK, [[0.3, 0.2], [0.3, 7.2]], s * 0.34, 0.12, 8, -Math.PI / 2, Math.PI / 2);
    q.box('slab#a5aeb6', -0.66, 0.66, 6.3, 7.3, 0, 0.55);
    q.box(SERPENTINE, -0.8, 0.8, 0.2, 0.6, 0, 0.5);
  });
  // projecting fascias with a light strip of awning below
  for (const [a, b] of haasBays) p.on(a, b, (q, len) => {
    q.box('#8b949b', 0, len, 3.75, 5.15, 0, 0.45);
    q.box('#c9cccb', 0, len, 3.55, 3.75, 0, 0.62);
  });
  for (let c = 0; c < cols; c++) p.on(walk(FRONT, (c + 0.5) * BAY - 0.6, -0.45), walk(FRONT, (c + 0.5) * BAY + 0.6, -0.45), (q, len) => {
    // front-haas-49: two narrow leaves between dark reveals, with a
    // single floor behind them. The upper floor continues over the shop.
    const x = len / 2;
    q.on([x - 0.54, 0.06], [x + 0.54, 0.06], (pane, w) =>
      pane.curtain(c % 4 === 1 ? 'dom#50616a' : 'domwarm#50616a', w, 5.62, 7.86, 0, c + 11));
    for (const d of [-0.54, 0, 0.54]) q.box(STEEL, x + d - 0.035, x + d + 0.035, 5.62, 7.86, 0.06, 0.12);
  });
  const ends = Array.from({ length: 41 }, (_, i) => walk(FRONT, (i * LENGTH) / 40));
  p.run(ends, [[-0.45, 7.9], [0.12, BASE], [0.12, BASE + 0.12], [-0.45, BASE + 0.14]], '#919d9f');

  // stone slabs stepping down to the right, glass behind them
  for (let t = 0; t < 5; t++) {
    const y0 = BASE + 0.1 + t * TIER;
    for (let c = 0; c < cols - 1 - t; c++) p.on(walk(FRONT, c * BAY), walk(FRONT, (c + 1) * BAY), (q, len) => {
      const m = len / 2;
      const w: Win = { x: m, w: 1.55, lo: y0 + 1.2, hi: y0 + 2.75 };
      q.wall(STONE, 0, len, y0, y0 + TIER, [w], 0, 0.22);
      // The square openings reflect the same skyline as the curtain wall.
      q.on([m - w.w / 2, -0.2], [m + w.w / 2, -0.2], (s, width) => {
        const lit = rand(c, t) < 0.42 ? 'domwarm' : 'dom';
        s.curtain(`${lit}#465152`, width, w.lo, w.hi, 0, 5 * c + t);
        for (const x of [0, width - 0.08]) s.box(STEEL, x, x + 0.08, w.lo, w.hi, 0, 0.045);
        for (const y of [w.lo, w.hi - 0.08]) s.box(STEEL, 0.08, width - 0.08, y, y + 0.08, 0, 0.045);
      });
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const [a, b]: Pt2[] = [[m + sx * 0.78, sy < 0 ? w.lo : w.hi], [m + sx * m, sy < 0 ? y0 : y0 + TIER]];
        const o: V3[] = [[a[0], a[1] - 0.026, 0.015], [b[0], b[1] - 0.026, 0.015], [b[0], b[1] + 0.026, 0.015], [a[0], a[1] + 0.026, 0.015]];
        if (sx > 0) q.quad(JOINT, o[0], o[1], o[2], o[3]);
        else q.quad(JOINT, o[1], o[0], o[3], o[2]);
      }
    });
    // coping and edge of the step
    const s = (cols - 1 - t) * BAY;
    p.on(walk(FRONT, s), walk(FRONT, s, -0.35), (q, len) => q.flat('#a7b2b3', 0, len, y0, y0 + TIER, 0));
    if (t < 4) p.run([walk(FRONT, s - BAY), walk(FRONT, s)], [[0.03, y0 + TIER - 0.06], [0.03, y0 + TIER], [-0.35, y0 + TIER]], '#cfd8da');
  }
  const w = BAY / 3;
  for (let i = 0; i * w < LENGTH - 0.2; i++) {
    const s = i * w;
    const tier = Math.max(0, cols - 1 - Math.floor(s / BAY + 1e-6));
    if (tier > 5) continue;
    const y0 = BASE + 0.1 + Math.min(5, tier) * TIER;
    p.on(walk(FRONT, s, -0.3), walk(FRONT, Math.min(LENGTH, s + w), -0.3), (q, len) => {
      const rows = Math.round((DECK - 0.2 - y0) / (TIER / 3));
      if (rows > 0) mirror(q, len, y0, rows, TIER / 3, i);
    });
  }
  p.run(ends, [[-0.4, 28], [0.1, 28.1], [0.1, 28.45], [-0.5, 28.45], [-0.5, DECK]], STEEL);
  // glazed slot beside the neighbour
  p.on([90.9, -238.4], [92.4, -238.4], (q, len) => {
    for (let y = 5.8; y < 27.6; y += 0.5) q.box(DARK, 0, len, y, y + 0.28, 0, 0.12);
  });
}

function drum(p: Part, [x, z]: Pt2, r: number, y0: number, y1: number, rows: number, n: number, from: number, to: number, frame: string) {
  for (let i = 0; i < n; i++) {
    const a = [i, i + 1].map((k): Pt2 => {
      const t = from + ((to - from) * k) / n;
      return [x + Math.sin(t) * r, z + Math.cos(t) * r];
    });
    p.on(a[0], a[1], (q, len) => {
      const h = (y1 - y0) / rows;
      mirror(q, len, y0, rows, h, i + r * 7, (to - from) / n);
      if (frame) {
        q.box(frame, -0.06, 0.06, y0, y1, 0, 0.1);
        for (const y of [y0, (y0 + y1) / 2 - 0.05]) q.box(frame, 0, len, y, y + 0.1, 0, 0.1);
      }
    });
  }
}
const circle = ([x, z]: Pt2, r: number, from: number, to: number, n = 30): Pt2[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = from + ((to - from) * i) / n;
  return [x + Math.sin(t) * r, z + Math.cos(t) * r];
});

function tower(p: Part) {
  const [a0, a1] = [-0.95, 2.55];
  const [b0, b1] = [-1.5, 0.75];
  // stone blocks hanging over the entrance
  const solid = (ring: Pt2[], y0: number, y1: number) => {
    p.volume(ring, y0, y1, 'slab#a3aaad', SERPENTINE);
    for (let i = 1; i + 1 < ring.length; i++) {
      const v = (k: number): V3 => [ring[k][0], y0, ring[k][1]];
      p.tri('#5e6a65', v(0), v(i), v(i + 1), 0.8);
      p.tri('#5e6a65', v(0), v(i + 1), v(i), 0.8);
    }
  };
  solid([[131.41, -256.98], [134.7, -253], [133.4, -246.9], [128, -245.8], [124.6, -249.6], [126.9, -257]], 4.9, 10.6);
  solid([[126.6, -247.4], [126.9, -243.8], [122.8, -242.6], [120.8, -243.6], [122.2, -248]], 7.9, 11.9);
  solid([[128.2, -256.9], [131.41, -256.98], [131.3, -254.5], [130, -250], [124.6, -249.6], [124, -254]], 0.2, 14.6);
  // The recessed entrance beside the drum has a stone return and a
  // glazed lobby. See reference/streets/heroes/haas-haus/front-haas-49.jpg.
  p.on([123.26, -245.76], [126.4, -249.8], (q, len) => {
    q.flat(SERPENTINE, 0, len, 4.75, 8, 0);
    q.box(STEEL, 0, len, 4.57, 4.75, -0.09, 0.07);
    q.box('slab#b7b5ac', len - 1.13, len, 0.2, 4.57, -0.19, 0.12);
    q.vestibule({ x: (len - 1.13) / 2, w: len - 1.13, lo: 0.2, hi: 4.57 }, -0.19, DARK, 1);
  });
  p.lathe(STEEL, [[1.15, 0.2], [1.15, 5], [1.3, 5.05]], 124.6, -245.9, 18);
  p.on([125.6, -246.6], [131.6, -250.6], (q, len) => {
    q.flat('#2a3032', 0, len, 0.2, 5, 0.02);
    for (let i = 0; i < 5; i++) q.pane({ x: 0.75 + i * 1.4, w: 1.2, lo: 0.4, hi: 3.6 }, 0.05, STEEL, 1, 1);
    q.box('#33383a', 0, len, 3.7, 4.6, 0, 0.3);
    q.box(STEEL, 0.9, 4.4, 3.95, 4.7, 0.3, 1.6);
  });
  p.lathe(DARK, [[0.35, 0.2], [0.35, 5]], 132.6, -249, 8);

  // corbel ring, open balcony, two glass drums with a moulded collar between them
  const ring = (c: Pt2, r: number, from: number, to: number, profile: Pt2[], m = STEEL) => p.run(circle(c, r, from, to), profile, m);
  ring(TOWER, 5.1, a0, a1, [[-1.6, 10.3], [-0.3, 10.7], [-0.3, 11.1], [0.35, 11.25], [0.35, 11.95], [-5, 12]]);
  for (let i = 0; i < 11; i++) {
    const [x, z] = circle(TOWER, 4.95, a0 + 0.1, a1 - 0.1, 10)[i];
    p.limb(STEEL, [x, 12, z], [x, 14.6, z], 0.1, 0.1, 6);
  }
  const rail = (line: Pt2[], y: number, h: number, m = STEEL) => {
    for (let i = 0; i + 1 < line.length; i++) p.on(line[i], line[i + 1], (q, len) => q.railing(m, 0, len, y, h, 0, 0.18));
  };
  rail(circle(TOWER, 5.2, a0, a1, 22), 12, 1.05);
  rail([[120.8, -243.6], [122.8, -242.6], [126.9, -243.8]], 11.9, 1.05);
  p.lathe('#3a4240', [[3.9, 12], [3.9, 14.6]], ...TOWER, 20);
  drum(p, TOWER, 4.95, 14.5, 22.4, 4, 17, a0, a1, '');
  drum(p, LOBE, 3.4, 13.9, 21.6, 4, 9, b0, b1, '');
  ring(TOWER, 4.95, a0, a1, [[-4, 14.45], [0.06, 14.5], [0.06, 14.7]], '#7f8886');
  ring(LOBE, 3.4, b0, b1, [[-3, 13.85], [0.06, 13.9], [0.06, 14.1]], '#7f8886');
  ring(TOWER, 5, a0, 3.1, [[0, 22.3], [0.3, 22.6], [0.3, 23], [0.62, 23.2], [0.62, 23.7], [0.45, 24], [0.3, 24.5]]);
  ring(LOBE, 3.4, b0, b1, [[0, 21.5], [0.25, 21.8], [0.25, 22.4], [0.1, 22.9], [0.1, 23.3]]);
  drum(p, TOWER, 5.25, 24.4, 32.1, 2, 13, a0, 2.5, STEEL);
  drum(p, LOBE, 3.4, 23.2, 26.2, 1, 5, b0, b1, STEEL);
  ring(TOWER, 5.25, a0, 2.5, [[0, 32], [0.12, 32.1], [0.12, 33.2], [-0.3, 33.3], [-5.2, 33.3]]);
  ring(LOBE, 3.4, b0, b1, [[0, 26.1], [0.12, 26.2], [0.12, 27.2], [-3.3, 27.25]]);
  rail(circle(TOWER, 5.1, a0, 2.5, 22), 33.3, 0.9);
  // flat glazed flank of the upper drum over the side street
  const [end] = circle(TOWER, 5.25, 2.5, 2.6, 1);
  p.on(end, [126.2, -258.2], (q, len) => {
    for (let i = 0; i < 5; i++) {
      const s = new Part();
      mirror(s, len / 5, 24.4, 2, 3.85, i + 40);
      q.add(s, (i * len) / 5, 0, 0);
      q.box(STEEL, (i * len) / 5 - 0.06, (i * len) / 5 + 0.06, 24.4, 32.1, 0, 0.1);
    }
    q.box(STEEL, 0, len, 32.1, 33.2, -0.2, 0.12);
    q.box(STEEL, 0, len, 22.4, 24.4, -0.3, 0.5);
    q.railing(STEEL, 0, len, 24.4, 1, 0.45);
  });

  // little bay under the balcony
  p.on([133.4, -246.9], [134.7, -253], (q, len) => {
    for (let i = 0; i < 3; i++) q.pane({ x: len / 2 + (i - 1) * 0.8, w: 0.74, lo: 8.7, hi: 10.4 }, 0.5 + (i === 1 ? 0.15 : 0), STEEL, 1, 1);
    q.box(STEEL, len / 2 - 1.35, len / 2 + 1.35, 8.1, 8.7, 0, 0.75);
    q.pane({ x: len / 2, w: 0.8, lo: 5.8, hi: 8 }, 0.12, STEEL, 2, 1);
    q.box(STEEL, len / 2 - 0.55, len / 2 + 0.55, 5.6, 5.85, 0, 0.3);
  });

  // roof wing rising towards the square, dark folded underside
  const wing: Array<[number, number, number]> = [[116.5, -261.1, 33.6], [113.3, -254.7, 33.4], [133.2, -246.6, 37.2], [135.6, -251, 37.2]];
  const top = wing.map(([x, z, y]): V3 => [x, y, z]);
  p.up('#cfd0ca', top[0], top[1], top[2]);
  p.up('#cfd0ca', top[0], top[2], top[3]);
  const keel: V3[] = [[115.5, 33.3, -257.8], [132.4, 35.4, -249.6]];
  const under: V3[][] = [[top[1], keel[0], keel[1], top[2]], [keel[0], top[0], top[3], keel[1]], [top[2], keel[1], top[3]], [top[0], keel[0], top[1]]];
  for (const f of under) for (let i = 1; i + 1 < f.length; i++) {
    p.tri('metal#4d5659', f[0], f[i], f[i + 1]);
    p.tri('metal#4d5659', f[0], f[i + 1], f[i]);
  }
  p.limb(STEEL, [130.6, 33.3, -249], [130.6, 35, -249], 0.12, 0.12);
  p.limb(STEEL, [127, 33.3, -251.4], [127, 34.6, -251.4], 0.12, 0.12);
}

/** stone wall over Goldschmiedgasse, s from the tower */
function sideWall(p: Part) {
  p.on([131.41, -256.98], [114.58, -267.27], (q, len) => {
    const small: Win[] = [];
    for (const y of [14.4, 18.6, 22.8]) for (const x of [15, 16.8, 18.6]) small.push({ x, w: 1.1, lo: y, hi: y + 1.6 });
    for (const y of [14.8, 19]) small.push({ x: 7.6, w: 1, lo: y, hi: y + 1.5 });
    small.push({ x: 14.6, w: 0.9, lo: 26.6, hi: 29 }, { x: 16.4, w: 0.7, lo: 26.8, hi: 28.4 });
    const doors: Win[] = [{ x: 7.6, w: 2.4, lo: 0.3, hi: 3.4 }, { x: 11.6, w: 2.4, lo: 0.3, hi: 3.4 }, { x: 15.6, w: 2.4, lo: 0.3, hi: 3.4 }];
    q.wall(SERPENTINE, 0, len, 0.2, 14.3, doors, 0, 0.3);
    for (const [y0, y1] of [[14.3, 18.5], [18.5, 22.7], [22.7, 26.5], [26.5, 32.4]]) q.wall(SERPENTINE, 0, len, y0, y1, small.filter((w) => w.lo > y0 && w.lo < y1), 0, 0.2);
    small.forEach((w) => q.pane(w, -0.18, 'metal#8d989a', 1, 1, 0.07, '#53656f'));
    doors.forEach((w) => q.pane(w, -0.28, STEEL, 2, 1, 0.08));
    q.box(STEEL, 0, len, 32.4, 32.6, -0.3, 0.08);
    // tall fins of light under the edge of the roof
    for (let i = 0; i < 8; i++) {
      const x = 7.2 + i * 0.86;
      const lo = 24.2 + i * 0.35;
      q.box('sky#7f97a4', x, x + 0.42, lo, 30.8, 0, 0.12);
      q.box(STEEL, x + 0.42, x + 0.55, lo - 0.1, 30.9, 0, 0.35);
    }
    // dark stair climbing across the wall
    for (let i = 0; i < 9; i++) q.box(DARK, 8.9 + i * 0.58, 9.5 + i * 0.58, 6.4 + i * 0.6, 8.3 + i * 0.6, 0, 0.3);
    // projecting lower block, glazed corner above it, tilted dish
    q.box(SERPENTINE, 0, 4.6, 0.2, 13.4, 0, 1.3);
    q.railing(STEEL, 0.3, 4.4, 13.4, 1, 1.2);
    q.box('sky#8aa2ab', 1, 4.4, 13.4, 23.8, 0, 0.9);
    for (let y = 13.4; y <= 23.9; y += 2.1) q.box(STEEL, 0.95, 4.45, y - 0.05, y + 0.05, 0, 0.96);
    for (const x of [1, 2.7, 4.4]) q.box(STEEL, x - 0.05, x + 0.05, 13.4, 23.8, 0, 0.96);
    q.box(SERPENTINE, 2.8, 5.8, 23.8, 28.8, 0, 0.7);
    q.box('#2a3234', 5.4, 7, 5.2, 8.6, 0, 0.35);
    q.box('warm#50616a', 5.65, 6.75, 5.5, 8.3, 0, 0.4);
    q.box(DARK, 5, 11.4, 31, 31.6, -0.1, 0.1);
  });
  p.on([130.6, -251.8], [131.41, -256.98], (q, len) => q.flat(SERPENTINE, 0, len, 10, 24, 0.02));
}

function roofs(p: Part) {
  const back: Pt2[] = [[114.58, -267.27], [104.94, -254.38], [100.04, -257.69], [99.72, -257.27], [94.15, -250.13], [91.55, -237.61]];
  for (let i = 0; i + 1 < back.length; i++) p.on(back[i], back[i + 1], (q, len) => q.flat('#c3c3bb', 0, len, 0.2, i === 4 ? DECK : 33, 0));
  p.volume([...FRONT, [123.3, -249], [94.2, -249]], 27.8, DECK, '#a5a69c', null);
  // glazed storey under the lens-shaped roof, the main roof stepping up behind
  p.volume([[103.9, -238.6], [106, -238.5], [108.8, -238.7], [111.5, -239.4], [114, -240.6], [116.2, -242.2], [118.2, -244.2], [119.8, -246.5], [120.8, -248.5], [123.8, -249.2], [123.3, -251.8], [104, -251.8]], DECK, 30.6, '#7f8b8b', 'warm#5d7078');
  p.volume([[92.4, -240.7], [93.5, -240], [95.7, -239], [98, -238.4], [100.4, -238.2], [102.8, -238.4], [103.9, -238.6], [104.7, -242.4], [106.8, -244.3], [109.3, -245.9], [111.9, -247], [115.3, -247.8], [115.3, -250.4], [118.5, -250.5], [120.8, -252.5], [113.3, -254.7], [109.5, -256.1], [106.8, -252.2], [101.6, -255.9], [94, -250]], DECK, 32.8, ROOF, '#93a0a2');
  for (let i = 0; i < 14; i++) p.box('#a7b1b0', 104.9 + i * 0.9, 105 + i * 0.9, 32.8, 32.88, -252 + i * 0.1, -243.6 - i * 0.3, true);
  p.volume([[114.58, -267.27], [131.4, -257], [130.9, -255.8], [127.3, -253.9], [116.5, -261.1], [113.3, -254.7], [109.5, -256.1], [105.6, -254.3]], 28, 32.4, '#8a9a9c', '#8f9d9c');
  p.volume([[117.5, -264.6], [130.6, -256.9], [129.6, -254.9], [116.6, -262]], 32.4, 33.2, '#6f8790', '#7d8f96');
  // lift tower, glass cylinder, slatted shaft with a slanted top
  p.volume([[112.2, -257.9], [115.4, -262.4], [112.9, -264.2], [109.7, -259.6]], 32.4, 39.9, '#4b5254', SERPENTINE);
  p.lathe('sky#8fb4c4', [[1.25, 28], [1.25, 39.3]], 115.3, -265.2, 14);
  p.lathe(STEEL, [[1.32, 39.2], [1.32, 39.6], [0, 39.65]], 115.3, -265.2, 14);
  for (let y = 29.5; y < 39; y += 1.6) p.lathe(STEEL, [[1.3, y], [1.3, y + 0.12]], 115.3, -265.2, 14);
  p.on([98, -238.9], [101.2, -238.9], (q, len) => {
    const side = (z: number): V3[] => [[0, DECK, z], [len, DECK, z], [len, 32.6, z], [len * 0.45, 35.6, z], [0, 34.6, z]];
    const [f, b] = [side(0), side(-4.9)];
    for (let i = 1; i + 1 < f.length; i++) q.tri('#b9bebb', f[0], f[i], f[i + 1]);
    f.forEach((v, i) => q.quad('#a7adaa', f[(i + 1) % 5], v, b[i], b[(i + 1) % 5]));
    for (let i = 0; i < 9; i++) q.limb('#7f8885', [i * 0.38, 33 + i * 0.05, 0.04], [Math.min(len, i * 0.38 + 0.9), 30.2, 0.04], 0.05, 0.05, 4);
  });
  const ry = -0.2;
  p.plant(101.8, -249.6, 32.8, 4.8, 3.6, ry, 4, 2);
  p.plant(101.2, -246, 32.8, 4.8, 3.6, ry, 4, 2);
  // terrace edge: open metal grid, posts under two curved rails
  const n = 40;
  const [outer, inner] = [-0.1, -1.5].map((d) => Array.from({ length: n + 1 }, (_, i) => walk(FRONT, (i * LENGTH) / n, d)));
  for (let i = 0; i <= n; i++) {
    const [[x, z], [u, v]] = [outer[i], inner[i]];
    p.limb(GRID, [x, DECK, z], [x, DECK + 1.75, z], 0.05, 0.05, 4);
    p.limb(GRID, [x, DECK + 1.75, z], [u, DECK + 2.05, v], 0.04, 0.04, 4);
    if (i % 4 === 0) p.limb(GRID, [u, DECK, v], [u, DECK + 2.05, v], 0.05, 0.05, 4);
    if (i === n) break;
    const [[x1, z1], [u1, v1]] = [outer[i + 1], inner[i + 1]];
    for (const [y, t] of [[0.95, 0.04], [1.75, 0.09]]) p.limb(GRID, [x, DECK + y, z], [x1, DECK + y, z1], t, t, 4);
    p.limb(GRID, [u, DECK + 2.05, v], [u1, DECK + 2.05, v1], 0.06, 0.06, 4);
    p.on(outer[i], outer[i + 1], (q, len) => q.flat('sky#b3c2c6', 0.05, len - 0.05, DECK + 0.1, DECK + 0.9, -0.02));
  }
  for (let i = 0; i < 9; i++) shrub(p, '#4f6b41', [...((): V3 => {
    const [x, z] = walk(FRONT, 2 + i * 3.6, -2.6);
    return [x, DECK + 0.6, z];
  })()], [0.8, 0.5, 0.4]);
}

export function buildHaasHaus(): Part {
  const p = new Part();
  curvedFront(p);
  tower(p);
  sideWall(p);
  roofs(p);
  return p;
}
