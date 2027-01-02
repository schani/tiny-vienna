import type { Kit, Opening, Tint, V2, V3 } from './churchKit';
import { stoneRun } from '../plinth';
import { band, outline } from './churchKit';
import { hollowOut } from './churchPeter';

/**
 * Side of the Schottenkirche toward the Freyung: chapels with their balustrade, and the transept with its monument.
 * After Commons "Schottenkirche 11" and "Schottenkirche 12". Plan points in the axes of churchSchotten.ts.
 * Saints, vases, window ornament and the group in the niche: sculpture/works/schottenSide.ts.
 */
const YELLOW = '#efdca8';
const FIELD = '#c8a672';
const TRIM = '#e2ded3';
const SHADE = '#d3cec1';
const PLINTH = '#c9c6be';
const STONE = 'limestone:#c2bbae';
const LEAD = '#6e6a62';
const GLASS = '#3f474d';

const TURN = (-86.71 * Math.PI) / 180;
const local = ([x, z]: V2): V2 => {
  const [u, v] = [x + 398.9, z + 657];
  return [u * Math.cos(TURN) - v * Math.sin(TURN), u * Math.sin(TURN) + v * Math.cos(TURN)];
};
const CHAPELS: V2[] = [[-389.8, -645], [-368.9, -645.8]];
const TRANSEPT: V2[] = [[-368.9, -645.7], [-356.2, -646.3]];

/** flat plate standing before the wall, optionally with an opening */
function plate(k: Kit, t: Tint, o: V2[], z0: number, z1: number, holes: V2[][] = []) {
  k.sheet(t, o, holes, z1);
  o.forEach((a, i) => { const b = o[(i + 1) % o.length]; k.quad(t, [...a, z1], [...a, z0], [...b, z0], [...b, z1]); });
}
const mirrored = (half: V2[]): V2[] => [...half, ...half.filter(([x]) => x > 0).map(([x, y]): V2 => [-x, y]).reverse()];
/** hollow quarter round, level at its start */
const curve = (x0: number, y0: number, x1: number, y1: number, n = 8): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * (Math.PI / 2); return [x0 + (x1 - x0) * Math.sin(a), y0 + (y1 - y0) * (1 - Math.cos(a))]; });

function chapel(k: Kit, w: number, door: boolean) {
  const arch: Opening = { x: 0, y: 7.1, w: 2.7, h: 2.2, top: 'round', fill: `glass:${GLASS}`, bars: [4, 3], bar: '#5d6468', deep: 0.4 };
  const pair = [-0.72, 0.72].map((x): Opening => ({ x, y: 11.2, w: 1.12, h: 1.6, fill: `glass:${GLASS}`, bars: [2, 3], bar: '#e6e2d6', deep: 0.22 }));
  const way: Opening = { x: 0, y: 0.2, w: 1.7, h: 3.3, fill: '#6f6a55', deep: 0.3 };
  k.wall(YELLOW, -w / 2, w / 2, 0.2, 14, 0, [arch, ...pair, ...(door ? [way] : [])]);
  const shoulder = mirrored([[1.92, 7.1], [1.92, 8.75], [1.8, 8.95], ...curve(1.8, 8.95, 1, 9.75), [1, 10.25]]);
  plate(k, TRIM, shoulder, 0, 0.1, [outline(arch)]);
  k.surround(TRIM, arch, 0.24, 0.1, 0.2, true);
  k.surround(TRIM, arch, 0.08, 0.2, 0.25, true);
  k.slab(TRIM, [[-0.13, 9.2], [0.13, 9.2], [0.22, 10.2], [-0.22, 10.2]], 0.1, 0.34);
  const shelf = (x: number, z = 0.1): V2[] => [[-x, 0], [-x, z], [x, z], [x, 0]];
  k.mould(TRIM, shelf(1), [[0, 10.2], [0.06, 10.24], [0.1, 10.34], [0.24, 10.4], [0.24, 10.5], [-0.05, 10.54]]);
  k.mould(TRIM, shelf(1.9), [[0, 6.82], [0.05, 6.84], [0.12, 6.94], [0.2, 6.97], [0.2, 7.08], [-0.05, 7.12]]);
  plate(k, TRIM, mirrored([[0, 6.2], [0.28, 6.12], [0.5, 5.92], [1.24, 5.92], [1.32, 5.62], [1.86, 5.62], [1.86, 6.85]]), 0, 0.12);
  // upper pair of windows in one frame
  const all: Opening = { x: 0, y: 11.12, w: 2.62, h: 1.76 };
  k.surround(TRIM, all, 0.24, 0, 0.12);
  k.surround(TRIM, all, 0.08, 0.12, 0.17);
  k.box(TRIM, -0.16, 0.16, 11.12, 12.88, 0, 0.14);
  k.mould(TRIM, shelf(1.6, 0.05), [[0, 10.84], [0.05, 10.88], [0.12, 11], [0.16, 11.02], [0.16, 11.12], [-0.05, 11.14]]);
  if (door) {
    k.doorFields(way, '#776d52', '#493f31', 3);
    k.surround(TRIM, way, 0.3, 0, 0.18, true);
    k.surround(TRIM, way, 0.1, 0.18, 0.24, true);
    for (const s of [-1, 1]) k.box(TRIM, s * 1.32 - 0.16, s * 1.32 + 0.16, 3.1, 3.82, 0, 0.18);
    k.box(TRIM, -1.25, 1.25, 3.8, 4.25, 0, 0.2);
    k.pediment(TRIM, SHADE, -1.6, 1.6, 4.25, 0.95, 0.12, 0.6, 0.16, 'seg');
  }
}

function chapels(k: Kit, len: number) {
  const w = len / 3;
  for (let i = 0; i < 3; i++) k.at((i - 1) * w, 0, 0, 0, () => chapel(k, w, i === 1));
  const strips = [-len / 2 + 0.45, -w / 2, w / 2, len / 2 - 0.25];
  strips.forEach((x, i) => k.box(TRIM, x - (i % 3 ? 0.85 : 0.45), x + (i % 3 ? 0.85 : 0.45), 0.2, 13.4, 0, 0.14));
  for (const [a, b] of [[-len / 2, -1.15], [1.15, len / 2]]) k.mould(PLINTH, [[a, 0], [b, 0]], [[0.2, 0.2], [0.2, 1.5], [0.14, 1.58], [0, 1.6]]);
  k.mould(TRIM, [[-len / 2, 0], [len / 2, 0]], [[0, 13.05], [0.06, 13.08], [0.06, 13.24], [0.12, 13.3], [0.14, 13.5], [0.36, 13.7], [0.4, 13.88], [0.5, 13.94], [0.54, 14.12], [-0.5, 14.24]]);
  for (let i = 0; i < 3; i++) {
    const c = (i - 1) * w;
    const [a, b] = [i ? c - w / 2 + 0.75 : -len / 2 + 0.2, i < 2 ? c + w / 2 - 0.75 : len / 2 - 0.1];
    for (const [x0, x1] of [[a, c - 0.4], [c + 0.4, b]]) k.balusters(TRIM, x0, x1, 14.2, 15.4, -0.12, 0.36, 0.17);
    k.box(TRIM, c - 0.4, c + 0.4, 14.2, 15.4, -0.44, 0.14);
    k.mould(TRIM, [[c - 0.4, -0.44], [c - 0.4, 0.14], [c + 0.4, 0.14], [c + 0.4, -0.44]], band(0.06, 15.3, 15.46), true);
    k.deck(TRIM, [[c - 0.46, 0.2], [c + 0.46, 0.2], [c + 0.46, -0.5], [c - 0.46, -0.5]], 15.46);
  }
  // piers of the buttresses, carrying the vases
  for (const x of [-w / 2, w / 2]) {
    const pier: V2[] = [[x - 0.72, 0.18], [x + 0.72, 0.18], [x + 0.72, -0.72], [x - 0.72, -0.72]];
    k.mould(TRIM, pier, [[0.04, 14.15], [0.04, 14.4], [0, 14.45], [0, 16.1], [0.1, 16.14], [0.16, 16.28], [0.28, 16.34], [0.28, 16.48], [-0.12, 16.62]], true);
    k.mould(TRIM, pier, [[-0.2, 16.5], [-0.2, 17.05], [-0.12, 17.1], [-0.12, 17.2], [-0.45, 17.22]], true);
  }
}

function transept(k: Kit, len: number) {
  const recess: Opening = { x: 0, y: 1.9, w: len - 4.6, h: 18.3, fill: null, deep: 0.07 };
  k.wall(YELLOW, -len / 2, len / 2, 0.2, 22.2, 0, [recess]);
  k.sheet(FIELD, outline(recess), [outline(NICHE)], -0.07);
  for (const s of [-1, 1]) k.box(TRIM, s * (len / 2 - 0.92) - 0.86, s * (len / 2 - 0.92) + 0.86, 1.6, 21.2, 0, 0.18);
  k.mould(PLINTH, [[-len / 2, 0], [len / 2, 0]], [[0.28, 0.2], [0.28, 1.45], [0.2, 1.58], [0, 1.6]]);
  k.mould(TRIM, [[-len / 2, 0], [len / 2, 0]], [[0, 20.95], [0.05, 21], [0.05, 21.35], [0.14, 21.42], [0.16, 21.6], [0.42, 21.82], [0.46, 22.02], [0.62, 22.1], [0.68, 22.32], [-0.1, 22.4]]);

  const light: Opening = { x: 0, y: 15.9, w: 4.7, h: 2.85, top: 'round' };
  const rim = outline(light);
  k.sheet(`glass:${GLASS}`, rim, [], -0.04);
  const arc = (y: number) => (y > 16.4 ? Math.sqrt(Math.max(0, 2.35 ** 2 - (y - 16.4) ** 2)) : 2.35);
  for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) k.box('#5d6468', x - 0.03, x + 0.03, 15.9, 16.4 + Math.sqrt(2.35 ** 2 - x * x), -0.04, 0.01);
  for (const y of [16.5, 17.15, 17.8, 18.4]) k.box('#5d6468', -arc(y), arc(y), y - 0.03, y + 0.03, -0.04, 0.01);
  k.surround(TRIM, light, 0.36, -0.07, 0.14, true);
  k.surround(TRIM, light, 0.1, 0.14, 0.2, true);
  k.slab(TRIM, [[-0.22, 18.62], [0.22, 18.62], [0.32, 19.3], [-0.32, 19.3]], -0.07, 0.34);
  k.box(TRIM, -0.4, 0.4, 19.3, 19.4, -0.07, 0.42);
  k.mould(TRIM, [[-2.75, -0.07], [-2.75, 0.1], [2.75, 0.1], [2.75, -0.07]], [[0, 15.4], [0.05, 15.44], [0.12, 15.6], [0.26, 15.7], [0.26, 15.86], [-0.17, 15.92]]);
  for (const x of [-2.5, -0.85, 0.85, 2.5]) k.at(x, 0, -0.07, -Math.PI / 2, () => k.smooth(() => k.slab(TRIM, [[0, 14.55], [0.1, 14.6], [0.14, 14.85], [0.28, 15.1], [0.3, 15.42], [0, 15.42]], -0.17, 0.17, true), 40));
  for (const c of [-1.67, 0, 1.67]) for (const d of [-0.36, 0, 0.36]) k.slab(TRIM, [[c + d - 0.15, 15.42], [c + d - 0.15, 15.12], [c + d, 14.98], [c + d + 0.15, 15.12], [c + d + 0.15, 15.42]], -0.07, 0.08);

  monument(k);
}

const NICHE: Opening = { x: 0, y: 3.75, w: 2, h: 4.55, top: 'round' };
/** aedicule with a shell niche on a high base */
function monument(k: Kit) {
  const Z = -0.07;
  const block = (w: number, z: number, y0: number, y1: number, x = 0, back = Z) => {
    const corners: V3[] = [[x - w, y0, z], [x + w, y0, z], [x + w, y0, back], [x - w, y0, back]];
    const up = (p: V3): V3 => [p[0], y1, p[2]];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 4];
      stoneRun(a, b, up(a), up(b), [x, y1, (back + z) / 2], ([p, q, r, s], light) => {
        k.tri(STONE, p, q, r, light);
        if (s) k.tri(STONE, p, r, s, light);
      });
    });
    k.quad(STONE, corners[3], corners[2], corners[1], corners[0]);
  };
  block(2.3, 0.95, 0.2, 0.65);
  block(2.05, 0.72, 0.65, 2.75);
  for (const s of [-1, 1]) block(0.36, 0.86, 0.65, 2.75, s * 1.7, 0);
  const foot: V2[] = [[-2.05, Z], [-2.05, 0.86], [-1.34, 0.86], [-1.34, 0.72], [1.34, 0.72], [1.34, 0.86], [2.05, 0.86], [2.05, Z]];
  k.mould(STONE, foot, [[0, 2.7], [0.05, 2.74], [0.08, 2.86], [0.2, 2.94], [0.2, 3.06], [-0.4, 3.12]]);
  k.surround(STONE, { x: 0, y: 0.95, w: 1.5, h: 1.05 }, 0.12, 0.72, 0.82);
  block(0.87, 0.82, 0.83, 0.95, 0, 0.72);
  k.box('#6f7478', -0.75, 0.75, 0.95, 2, 0.72, 0.75);
  k.lathe(STONE, [[0.3, 3.06], [0.62, 3.14], [0.72, 3.26], [0.7, 3.34], [0.96, 3.52], [1.04, 3.66], [1.04, 3.74], [0, 3.76]], 0, 0.2, 24, [1, 0.72]);

  k.sheet(STONE, [[-1.75, 3.06], [1.75, 3.06], [1.75, 8.8], [-1.75, 8.8]], [outline(NICHE)], 0.32);
  for (const s of [-1, 1]) k.at(s * 1.75, 0, 0, (s * Math.PI) / 2, () => k.sheet(STONE, [[-0.32, 3.06], [0.1, 3.06], [0.1, 8.8], [-0.32, 8.8]], [], 0));
  hollowOut(k, STONE, NICHE, 0.32, 0.95, 11);
  k.surround(STONE, NICHE, 0.16, 0.32, 0.4, true);
  k.surround(STONE, NICHE, 0.05, 0.4, 0.45, true);
  for (const s of [-1, 1]) {
    block(0.27, 0.62, 3.1, 3.5, s * 1.5, 0.32);
    block(0.22, 0.54, 3.5, 8.5, s * 1.5, 0.32);
    // drafted blocks at the head of the pilasters
    for (const y of [6.9, 7.42, 7.94]) block(0.27, 0.62, y, y + 0.38, s * 1.5, 0.32);
    k.scroll(STONE, s * 2.05, 3.62, 0.36, 0, 0.42);
    k.smooth(() => k.slab(STONE, [[1.75, 3.1], [2.3, 3.4], [2.2, 3.9], ...curve(2.2, 3.9, 1.75, 5)].map(([x, y]): V2 => [s * x, y]), 0, 0.3), 40);
  }
  const top: V2[] = [[-1.77, Z], [-1.77, 0.54], [-1.2, 0.54], [-1.2, 0.4], [1.2, 0.4], [1.2, 0.54], [1.77, 0.54], [1.77, Z]];
  k.mould(STONE, top, [[0, 8.45], [0.05, 8.48], [0.05, 8.62], [0.1, 8.66], [0.1, 8.74], [0, 8.78], [0, 9.02], [0.1, 9.08], [0.14, 9.18]]);
  k.pediment(STONE, SHADE, -2.2, 2.2, 9.14, 1.35, 0.3, 0.96, 0.17);
  for (const s of [-1, 1]) k.slab(LEAD, [[0, 10.5], [s * 2.25, 9.34], [s * 2.25, 9.38], [0, 10.55]], -0.05, 1, true);
}

export function buildSchottenSide(k: Kit) {
  k.edges(CHAPELS.map(local), false, (len) => chapels(k, len));
  k.edges(TRANSEPT.map(local), false, (len) => transept(k, len));
}
