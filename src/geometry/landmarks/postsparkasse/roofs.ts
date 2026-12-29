import type { Pt2 } from '../../../types';
import { area, offset, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { along, court } from '../../heroes/palaceKit';
import { crown } from './crown';
import { RING } from './plan';
import { FRAME, PITCH } from './wall';

/** height of the gravelled roof, floor of the courts */
const TOP = 28.3;
const FLOOR = 0.24;
const GRAVEL = '#a5a196';
const TILE = '#f1f3f1';
const ZINC = '#8b9395';

/** courtyards, from the city's survey */
export const COURTS: Pt2[][] = [
  [[815.74, -460.62], [815.34, -464.01], [813.05, -463.74], [807.26, -476.76], [785.75, -467.13], [786.9, -461.3]],
  [[785.41, -403.91], [784.03, -398.32], [804.45, -387.53], [811.22, -400.39], [813.44, -400], [813.95, -402.92]],
  [[780.99, -445.05], [777.41, -453.16], [775.21, -452.15], [772.35, -458], [774.62, -458.97], [773.59, -461.6], [765.1, -458], [766.66, -454.15], [766.53, -453.11], [765.53, -451.45], [764.67, -450.74], [763.37, -450.43], [761.98, -450.74], [760.42, -451.71], [760.18, -445.95]],
  [[777.45, -415.16], [780.3, -420.3], [759.16, -420.91], [758.81, -412.45], [760.11, -410.18], [764.3, -408.01], [764.57, -409.15], [765.49, -410.43], [766.56, -411.1], [768.11, -411.36], [768.35, -411.85], [771.8, -410.13], [771.57, -409.65], [772.14, -408.2], [772.22, -406.55], [771.32, -404.26], [771.93, -403.94], [774.87, -409.78], [772.53, -410.98], [775.23, -416.3]],
];
/** glass roof over the banking hall and its light well */
const HALL: [number, number, number, number] = [788.7, 816.4, -446.6, -418.7];

/** shining white tiles with a row of windows to each storey */
function wells(p: Part) {
  const rows: Pt2[] = [[1.3, 3.2], [4.6, 7], [8.7, 11.7], [13.1, 16], [17.3, 20.2], [21.5, 24.1]];
  COURTS.forEach((ring, k) => {
    const low = k > 1 ? 3.6 : FLOOR;
    court(p, ring, (q, len) => {
      const n = len > 5 ? Math.floor((len - 0.8) / PITCH) : len > 3 ? 1 : 0;
      const wins = Array.from({ length: n }, (_, i) => len / 2 + (i - (n - 1) / 2) * PITCH);
      const used = rows.filter((r) => r[0] > low);
      const cut = [low, ...used.slice(1).map((r, i) => (used[i][1] + r[0]) / 2), TOP + 0.25];
      used.forEach(([lo, hi], j) => {
        const list = wins.map((x): Win => ({ x, w: len > 5 ? 1.8 : 1.1, lo, hi }));
        q.wall(TILE, 0, len, cut[j], cut[j + 1], list, 0, 0.22);
        for (const w of list) {
          q.pane(w, -0.2, FRAME, w.w > 1.5 ? 3 : 2, 0, 0.08, '#37444b');
          q.box('#9fa4a3', w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, lo - 0.05, lo, -0.02, 0.09);
        }
      });
      // courses of the tiles, drain pipe in the corner
      for (let y = low + 1.2; y < TOP; y += 1.2) if (!used.some(([lo, hi]) => y > lo - 0.05 && y < hi + 0.05)) q.box('#cfd3d1', 0, len, y, y + 0.012, 0, 0.003);
      if (len > 8) q.limb(ZINC, [0.25, low, 0.1], [0.25, TOP, 0.1], 0.06, 0.06, 7);
      q.box(ZINC, 0, len, TOP + 0.23, TOP + 0.3, -0.3, 0.06);
    });
    p.volume(ring, low - 0.02, low, k > 1 ? '#8d8f8c' : '#a29d92', null);
  });
}

/** skylight lying on the roof: x along, y across; barrel vault over the wings, flat elsewhere */
function skylight(p: Part, x: number, z: number, ry: number, w: number, d: number, arched: boolean) {
  const at = (u: number, v: number): Pt2 => [x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry)];
  const corners = [at(-w / 2, d / 2), at(w / 2, d / 2), at(w / 2, -d / 2), at(-w / 2, -d / 2)];
  for (let i = 0; i < 4; i++) p.on(corners[i], corners[(i + 1) % 4], (q, l) => q.box('#c9ccca', 0, l, TOP, TOP + 0.35, -0.08, 0));
  const n = arched ? 6 : 1;
  const h = (t: number) => TOP + 0.35 + (arched ? 0.32 * Math.sin(Math.PI * t) : 0.25 * t);
  for (let i = 0; i < n; i++) {
    const [s, t] = [i / n, (i + 1) / n];
    const q = ([[s, d / 2], [s, -d / 2], [t, -d / 2], [t, d / 2]] as Pt2[]).map(([u, v]): V3 => { const c = at((u - 0.5) * w, v); return [c[0], h(u), c[1]]; });
    p.up('sky#8fa3a6', q[0], q[1], q[2]);
    p.up('sky#8fa3a6', q[0], q[2], q[3]);
  }
  for (const v of [-d / 2, 0, d / 2]) for (let i = 0; i < n; i++) {
    const [a, b] = [at((i / n - 0.5) * w, v), at(((i + 1) / n - 0.5) * w, v)];
    p.limb('#d6d8d6', [a[0], h(i / n) + 0.01, a[1]], [b[0], h((i + 1) / n) + 0.01, b[1]], 0.028, 0.028, 4);
  }
  // closed gable ends
  for (const v of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [at((i / n - 0.5) * w, (v * d) / 2), at(((i + 1) / n - 0.5) * w, (v * d) / 2)];
    const q: V3[] = [[a[0], TOP + 0.35, a[1]], [b[0], TOP + 0.35, b[1]], [b[0], h((i + 1) / n), b[1]], [a[0], h(i / n), a[1]]];
    p.quad('#b9bdbb', q[0], q[1], q[2], q[3]);
    p.quad('#b9bdbb', q[1], q[0], q[3], q[2]);
  }
}

/** flat-roofed house on the roof */
function hut(p: Part, ring: Pt2[], y: number, wall = '#b9b7ad', top = '#6d7375', base = TOP) {
  const r = area(ring) > 0 ? ring : [...ring].reverse();
  p.volume(r, base, y, top, wall);
  p.run(r, [[0, y - 0.12], [0.1, y - 0.1], [0.1, y + 0.12], [-0.16, y + 0.12], [-0.16, y]], ZINC, true);
}
const rect = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

function hall(p: Part) {
  const [x0, x1, z0, z1] = HALL;
  const [eave, ridge, mid] = [29.8, 32.3, (z0 + z1) / 2];
  const wall = '#dfe1df';
  const r = rect(x0, x1, z0, z1);
  p.volume(r, TOP, eave, wall, wall);
  for (const x of [x0, x1]) {
    const q: V3[] = [[x, eave, z1], [x, eave, z0], [x, ridge, mid]];
    if (x === x1) p.tri('sky#667f85', q[0], q[1], q[2]);
    else p.tri('sky#667f85', q[1], q[0], q[2]);
  }
  for (const [e, s] of [[z1, 1], [z0, -1]]) {
    const zz = e + s * 0.25;
    p.up('sky#667f85', [x0, eave - 0.05, zz], [x1, eave - 0.05, zz], [x1, ridge, mid]);
    p.up('sky#667f85', [x0, eave - 0.05, zz], [x1, ridge, mid], [x0, ridge, mid]);
    const at = (t: number): [number, number] => [eave + (ridge - eave) * t + 0.03, e + (mid - e) * t];
    for (let i = 0; i <= 26; i++) {
      const x = x0 + ((x1 - x0) * i) / 26;
      p.limb('#dfe3e1', [x, at(0)[0] - 0.03, zz], [x, ridge + 0.03, mid], i % 5 ? 0.03 : 0.055, i % 5 ? 0.03 : 0.055, 4);
    }
    for (const t of [0.02, 0.2, 0.4, 0.6, 0.8]) p.limb('#cfd4d2', [x0, ...at(t)] as V3, [x1, ...at(t)] as V3, 0.028, 0.028, 4);
  }
  p.box('#cdd1cf', x0, x1, ridge - 0.02, ridge + 0.08, mid - 0.14, mid + 0.14, true);
}

/** bent duct of bright sheet along a line at height y */
function duct(p: Part, pts: Pt2[], y: number, r = 0.42) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    p.limb('metal#c9ccca', [a[0], y, a[1]], [b[0], y, b[1]], r, r, 10);
    const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4);
    for (let k = 1; k < n; k++) {
      const c = along(a, b, k * 1.4 - 0.03);
      const d = along(a, b, k * 1.4 + 0.03);
      p.limb('metal#b4b8b6', [c[0], y, c[1]], [d[0], y, d[1]], r + 0.03, r + 0.03, 10);
    }
    p.ball('metal#c9ccca', [b[0], y, b[1]], r, 10);
    p.box('#7c807e', b[0] - 0.05, b[0] + 0.05, TOP, y, b[1] - 0.05, b[1] + 0.05, true);
  }
}

export function roofs(p: Part) {
  const rim = offset(RING, -1.25, true);
  p.volume(rim, TOP - 0.05, TOP, GRAVEL, null, [...COURTS, rect(...HALL)]);
  // strip between the attic and the gravel
  p.run(offset(RING, -0.9, true), [[-0.35, TOP], [-0.33, TOP + 0.22], [0, TOP + 0.24]], ZINC, true);
  wells(p);
  hall(p);
  crown(p);

  hut(p, rect(790.2, 811, -456.2, -448.7), 32.8);
  hut(p, rect(789.2, 810, -416, -408.5), 32.8);
  hut(p, rect(759.4, 780.6, -439.6, -426.5), 34.5, '#a9acab', '#5f6668');
  hut(p, rect(780.6, 785.6, -438.7, -426.6), 30.6, '#a9acab');
  hut(p, rect(760, 784.7, -445.6, -439.6), 29.1);
  for (const [x0, x1, z0, z1] of [[798.3, 803.2, -454.2, -452], [798, 806, -412.3, -410.4]]) {
    p.box('#55605f', x0, x1, 32.8, 32.95, z0, z1, true);
    for (let i = 0; i < 7; i++) p.box('#d9dbd7', x0 + 0.3 + i * 0.32, x0 + 0.5 + i * 0.32, 32.95, 33.05, z0 + 0.4, z1 - 0.4, true);
  }
  // windows under the eaves of the three long huts
  for (const [a, b, y] of [[[811, -448.7], [811, -456.2], 32.8], [[790.2, -456.2], [790.2, -448.7], 32.8], [[810, -408.5], [810, -416], 32.8], [[789.2, -408.5], [810, -408.5], 32.8], [[811, -456.2], [790.2, -456.2], 32.8]] as [Pt2, Pt2, number][]) p.on(a, b, (q, len) => {
    const n = Math.floor(len / 2.6);
    for (let i = 0; i < n; i++) {
      const w: Win = { x: ((i + 0.5) * len) / n, w: 1.7, lo: y - 2.6, hi: y - 0.9 };
      q.pane(w, 0.02, FRAME, 2, 1, 0.08, '#37444b');
      q.surround('#cfd1cd', w, 0, 0.08, 0.1, 0.08);
    }
  });

  // stair towers: a half round towards the court and a lower block beside it
  const arc = (x: number, z: number, r: number, a0: number, a1: number, n = 14): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  hut(p, [[785.9, -457.6], ...arc(780.6, -466.6, 5.6, 0.72, 2.65).filter(([x]) => x < 785.8), [776, -464.2], [784.2, -470.9]], 31.4, TILE);
  hut(p, [[775.3, -404.2], [780.6, -407.4], [784.6, -407.4], [783.8, -400.2], [781.6, -396.4], [775.6, -398.6]], 31.3, TILE);
  hut(p, [[773.2, -460.4], [777.2, -452.6], [779.8, -453.8], [780.8, -457.4], [779.2, -460.8]], 32.4, TILE);
  hut(p, [[772.8, -411], [775.3, -416.1], [780.8, -414.6], [780.8, -407], [775, -409.6]], 32.4, TILE);
  hut(p, arc(767.8, -407.2, 3.9, 0, Math.PI * 1.93, 26), 31.1, TILE);
  hut(p, [[754.4, -459.6], [756, -455.1], [761.2, -454.2], [762, -458.4], [757.4, -461]], 30.4, '#a9acab');
  p.lathe('#c9c4b6', [[1, 32.4], [1, 34.6], [1.12, 34.62], [1.12, 34.9], [0.75, 34.9], [0.72, 33.5], [0, 33.5]], 779.9, -409.2, 16);
  p.lathe('#c9c4b6', [[0.9, 31.4], [0.9, 33.2], [1, 33.2], [1, 33.45], [0.65, 33.45], [0.6, 32.4], [0, 32.4]], 781.4, -458.8, 16);
  // cooling fins of the plant beside the stairs
  for (const [x, z, a] of [[775.6, -456.4, 0.45], [775.4, -413.2, -0.45]]) for (let i = 0; i < 5; i++) {
    const [u, v] = [x + Math.sin(a) * i * 0.75, z + Math.cos(a) * i * 0.75 - 1.5];
    p.limb('metal#d8dbd9', [u, TOP + 4.55, v], [u + Math.cos(a) * 2.6, TOP + 4.55, v - Math.sin(a) * 2.6], 0.26, 0.26, 9);
  }

  // corners raised a little over the street front, the south-west one under a glass dome
  const corner = (pts: Pt2[], y: number) => hut(p, pts, y, '#d6d3ca', GRAVEL);
  corner([[815.8, -493.6], [820.7, -495.2], [823.4, -493.4], [823.2, -488], [817.2, -488]], 29.75);
  corner([[812.2, -374.6], [813.2, -370], [816.7, -368.6], [819.9, -370.2], [820.6, -375.8], [815.6, -377]], 29.75);
  corner([[749, -458.2], [749.3, -463.2], [754.6, -465.6], [756.6, -461.6], [754.2, -458]], 29.75);
  corner([[747.6, -410.2], [747.4, -404.1], [752.4, -401.7], [754.4, -405], [752.6, -410.2]], 29.4);
  const dome: Pt2[] = [[2.72, 29.4], [2.72, 29.6], [2.5, 29.95], [2, 30.4], [1.35, 30.72], [0.62, 30.88]];
  p.lathe('sky#d9dfd9', dome, 750.6, -406.4, 24);
  p.lathe('#e4e6e0', [[0.62, 30.86], [0.66, 30.98], [0.3, 31.12], [0, 31.14]], 750.6, -406.4, 16);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    for (let j = 1; j + 1 < dome.length; j++) p.limb('#c9cdc8', [750.6 + Math.sin(a) * dome[j][0], dome[j][1] + 0.01, -406.4 + Math.cos(a) * dome[j][0]], [750.6 + Math.sin(a) * dome[j + 1][0], dome[j + 1][1] + 0.01, -406.4 + Math.cos(a) * dome[j + 1][0]], 0.03, 0.03, 4);
  }

  // rows of skylights as they lie in the aerial picture
  const line = (a: Pt2, b: Pt2, n: number, arched: boolean) => {
    const ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      skylight(p, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ry + (arched ? Math.PI / 2 : 0), arched ? 1.75 : 2.1, arched ? 2.5 : 1.7, arched);
    }
  };
  line([818.5, -482], [822.2, -448.2], 11, true);
  line([820.8, -413.2], [815.5, -382.8], 11, true);
  line([792.7, -477], [812.3, -485.7], 8, false);
  line([760.7, -462.3], [772, -467.3], 5, false);
  line([759.2, -405.5], [770, -399.5], 5, false);
  line([790.2, -389.4], [795.7, -386.5], 3, false);
  line([801, -384], [809.2, -379.7], 4, false);
  line([753.7, -421.2], [753.7, -415.2], 3, false);

  // ventilation: long ducts beside the glass roof and on the west wing, boxes with fans
  duct(p, [[786.6, -458], [786.6, -441], [785.2, -441], [785.2, -424], [786.4, -424], [786.4, -409.5]], 29.6, 0.5);
  duct(p, [[787.6, -455], [787.6, -447]], 29.4, 0.3);
  duct(p, [[752.6, -457], [752.6, -447], [755, -447], [755, -441]], 29, 0.3);
  duct(p, [[753.8, -440], [753.8, -433]], 29, 0.35);
  p.plant(757.3, -443.4, TOP, 5, 2.2, Math.PI / 2, 3, 1, 1.4);
  p.plant(756.6, -424.4, TOP, 2.4, 2.4, 0, 1, 1, 1.2);
  p.plant(813, -457.4, TOP, 3.4, 1.8, Math.PI / 2, 2, 1, 1.3);
  p.box('#959a99', 820.8, 822.9, TOP, 31.6, -423.3, -420.3, true);
  for (const [x, z] of [[824.6, -438.7], [817.6, -454], [817.6, -451.5], [816.4, -414.5], [816.4, -411.6]]) {
    p.box('#d3d5d1', x - 0.7, x + 0.7, TOP, TOP + 0.35, z - 0.7, z + 0.7, true);
    p.box('#e8ebe6', x - 0.6, x + 0.6, TOP + 0.35, TOP + 0.5, z - 0.6, z + 0.6, true);
  }
}
